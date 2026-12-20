#!/usr/bin/env node
/**
 * Fetch and validate real public GitHub contribution data for Taha-67.
 *
 * - Never fabricates activity counts or fills missing data with mock totals.
 * - Reads GITHUB_TOKEN from the environment only (never hardcoded or shipped client-side).
 * - Preserves the last valid snapshot if a refresh fails.
 * - By default marks an existing snapshot `stale: true` on failure; pass `--no-stale-write`
 *   in CI workflows so transient failures never trigger noisy bot commits.
 *
 * Usage:
 *   GITHUB_TOKEN=... node scripts/fetch-contributions.mjs [--out site/data/contributions.json] [--no-stale-write] [--expected-login Taha-67]
 *   node scripts/fetch-contributions.mjs --validate site/data/contributions.json [--expected-login Taha-67]
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_LOGIN = 'Taha-67';
const DEFAULT_OUT = 'site/data/contributions.json';
const REQUEST_TIMEOUT_MS = 15_000;

const GRAPHQL_QUERY = `
query ($login: String!, $from: DateTime!, $to: DateTime!) {
  user(login: $login) {
    login
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            weekday
            color
          }
        }
      }
    }
  }
}
`;

/**
 * Parse YYYY-MM-DD strictly as a real UTC calendar date.
 * Rejects impossible dates such as 2026-02-30.
 */
function parseIsoDateUtc(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

/**
 * Compute metrics for a slice of sorted UTC contribution days.
 * Tie-breaking rule for busiestDay: latest ISO date wins on equal count; null if all zero.
 */
export function computeRangeMetrics(days) {
  let contributions = 0;
  let activeDays = 0;
  let longestStreak = 0;
  let currentStreak = 0;
  let busiestDay = null;

  for (const day of days) {
    const count = day.count;
    contributions += count;
    if (count > 0) {
      activeDays += 1;
      currentStreak += 1;
      if (currentStreak > longestStreak) longestStreak = currentStreak;
      if (!busiestDay || count >= busiestDay.count) {
        busiestDay = { date: day.date, count };
      }
    } else {
      currentStreak = 0;
    }
  }

  return {
    daysCount: days.length,
    startDate: days[0]?.date ?? null,
    endDate: days[days.length - 1]?.date ?? null,
    contributions,
    activeDays,
    longestStreak,
    busiestDay,
  };
}

export function buildRanges(days) {
  const sliceLast = (count) => days.slice(Math.max(0, days.length - count));
  return {
    '1Y': computeRangeMetrics(days),
    '6M': computeRangeMetrics(sliceLast(183)),
    '90D': computeRangeMetrics(sliceLast(90)),
  };
}

function sameBusiestDay(a, b) {
  if (a === null && b === null) return true;
  if (!a || !b) return false;
  return a.date === b.date && a.count === b.count;
}

export function validateSnapshot(data, options = {}) {
  const { expectedLogin } = options;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Snapshot must be a JSON object.');
  }
  if (data.schemaVersion !== undefined && data.schemaVersion !== 1) {
    throw new Error(`Unsupported schemaVersion: ${String(data.schemaVersion)}`);
  }
  if (typeof data.login !== 'string' || !data.login) {
    throw new Error('Missing login.');
  }
  if (expectedLogin && data.login.toLowerCase() !== expectedLogin.toLowerCase()) {
    throw new Error(`Snapshot login mismatch: expected ${expectedLogin}, got ${data.login}`);
  }
  if (typeof data.fetchedAt !== 'string' || Number.isNaN(Date.parse(data.fetchedAt))) {
    throw new Error('Missing or invalid fetchedAt timestamp.');
  }
  if (!Array.isArray(data.days) || data.days.length === 0) {
    throw new Error('days must be a non-empty array.');
  }

  let prevDate = '';
  let prevTime = null;
  for (const day of data.days) {
    const dt = parseIsoDateUtc(day?.date);
    if (!dt) {
      throw new Error(`Invalid calendar date entry: ${String(day?.date)}`);
    }
    if (prevDate && day.date <= prevDate) {
      throw new Error(`Dates must be strictly ascending: ${prevDate} -> ${day.date}`);
    }
    const ms = dt.getTime();
    if (prevTime !== null && ms - prevTime !== 86_400_000) {
      throw new Error(`Non-contiguous date gap detected: ${prevDate} -> ${day.date}`);
    }
    if (!Number.isInteger(day.count) || day.count < 0) {
      throw new Error(`Invalid count for ${day.date}: ${String(day.count)}`);
    }
    if (day.weekday !== undefined) {
      if (!Number.isInteger(day.weekday) || day.weekday < 0 || day.weekday > 6) {
        throw new Error(`Invalid weekday for ${day.date}: ${String(day.weekday)}`);
      }
      if (day.weekday !== dt.getUTCDay()) {
        throw new Error(
          `Weekday mismatch for ${day.date}: got ${day.weekday}, expected UTC ${dt.getUTCDay()}`,
        );
      }
    }
    prevDate = day.date;
    prevTime = ms;
  }

  if (!data.ranges || typeof data.ranges !== 'object') {
    throw new Error('Missing ranges summary.');
  }

  const expectedRanges = buildRanges(data.days);
  for (const key of ['1Y', '6M', '90D']) {
    const actual = data.ranges[key];
    const expected = expectedRanges[key];
    if (!actual || typeof actual !== 'object') {
      throw new Error(`Missing range metrics for ${key}.`);
    }
    for (const field of ['daysCount', 'startDate', 'endDate', 'contributions', 'activeDays', 'longestStreak']) {
      if (actual[field] !== expected[field]) {
        throw new Error(
          `Range ${key}.${field} mismatch: got ${String(actual[field])}, expected ${String(expected[field])}`,
        );
      }
    }
    if (!sameBusiestDay(actual.busiestDay ?? null, expected.busiestDay)) {
      throw new Error(
        `Range ${key}.busiestDay mismatch: got ${JSON.stringify(actual.busiestDay)}, expected ${JSON.stringify(expected.busiestDay)}`,
      );
    }
  }
  return true;
}

function markExistingStale(outPath, reason) {
  if (!existsSync(outPath)) return false;
  const existing = JSON.parse(readFileSync(outPath, 'utf8'));
  validateSnapshot(existing);
  const updated = {
    ...existing,
    stale: true,
    staleReason: reason,
    lastAttemptAt: new Date().toISOString(),
  };
  writeFileSync(outPath, `${JSON.stringify(updated, null, 2)}\n`, 'utf8');
  return true;
}

async function fetchFromGitHub(login, token) {
  const to = new Date();
  to.setUTCHours(23, 59, 59, 999);
  const from = new Date(to);
  from.setUTCDate(from.getUTCDate() - 364);
  from.setUTCHours(0, 0, 0, 0);

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'Taha-67-contribution-snapshot',
    },
    body: JSON.stringify({
      query: GRAPHQL_QUERY,
      variables: { login, from: from.toISOString(), to: to.toISOString() },
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL HTTP ${response.status}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(`GitHub GraphQL error: ${payload.errors.map((e) => e.message).join('; ')}`);
  }

  const user = payload.data?.user;
  if (!user || typeof user.login !== 'string') {
    throw new Error('Unexpected GitHub GraphQL user payload.');
  }
  if (user.login.toLowerCase() !== login.toLowerCase()) {
    throw new Error(`GitHub GraphQL returned unexpected login: ${user.login}`);
  }

  const calendar = user.contributionsCollection?.contributionCalendar;
  if (!calendar || !Array.isArray(calendar.weeks)) {
    throw new Error('Unexpected GitHub contribution calendar payload.');
  }

  const days = calendar.weeks
    .flatMap((week) => week.contributionDays ?? [])
    .map((day) => ({
      date: day.date,
      count: day.contributionCount,
      weekday: day.weekday,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const summedTotal = days.reduce((sum, day) => sum + day.count, 0);
  if (
    Number.isInteger(calendar.totalContributions) &&
    calendar.totalContributions !== summedTotal
  ) {
    throw new Error(
      `Contribution total mismatch: calendar reports ${calendar.totalContributions}, daily sum is ${summedTotal}`,
    );
  }

  const snapshot = {
    schemaVersion: 1,
    login: user.login,
    source: 'github-graphql-public-calendar',
    fetchedAt: new Date().toISOString(),
    stale: false,
    tieRule: 'latest-date-wins',
    ranges: buildRanges(days),
    days,
  };

  validateSnapshot(snapshot, { expectedLogin: login });
  return snapshot;
}

function getFlagValue(args, flag) {
  const idx = args.indexOf(flag);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

async function main() {
  const args = process.argv.slice(2);
  const expectedLogin = getFlagValue(args, '--expected-login');
  const noStaleWrite = args.includes('--no-stale-write');

  if (args.includes('--validate')) {
    const target = resolve(getFlagValue(args, '--validate') ?? DEFAULT_OUT);
    const data = JSON.parse(readFileSync(target, 'utf8'));
    validateSnapshot(data, { expectedLogin });
    console.log(
      `Valid snapshot: ${target} (login=${data.login}, days=${data.days.length}, 1Y=${data.ranges['1Y'].contributions}, stale=${Boolean(data.stale)})`,
    );
    return;
  }

  const outPath = resolve(getFlagValue(args, '--out') ?? DEFAULT_OUT);
  const login = process.env.GITHUB_LOGIN || expectedLogin || DEFAULT_LOGIN;
  const token = process.env.GITHUB_TOKEN || '';

  if (!token) {
    console.log('No GITHUB_TOKEN provided; skipping live fetch so no activity is fabricated.');
    if (noStaleWrite) {
      process.exitCode = 1;
      return;
    }
    if (markExistingStale(outPath, 'missing-token')) {
      console.log(`Preserved existing snapshot as stale: ${outPath}`);
    }
    return;
  }

  try {
    const snapshot = await fetchFromGitHub(login, token);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    console.log(
      `Wrote verified contribution snapshot: ${outPath} (login=${snapshot.login}, days=${snapshot.days.length}, 1Y=${snapshot.ranges['1Y'].contributions})`,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Contribution fetch failed: ${message}`);
    if (noStaleWrite) {
      console.error('Leaving existing snapshot untouched (--no-stale-write).');
      process.exitCode = 1;
      return;
    }
    if (markExistingStale(outPath, message)) {
      console.error(`Preserved last valid snapshot as stale: ${outPath}`);
      return;
    }
    process.exitCode = 1;
  }
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isEntrypoint) {
  main();
}
