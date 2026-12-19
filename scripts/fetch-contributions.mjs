#!/usr/bin/env node
/**
 * Fetch and validate real public GitHub contribution data for Taha-67.
 *
 * - Never fabricates activity counts or fills missing data with mock totals.
 * - Reads GITHUB_TOKEN from the environment only (never hardcoded or shipped client-side).
 * - Preserves the last valid snapshot with stale: true if a refresh fails.
 * - Supports `--validate <path>` to verify an existing snapshot file offline.
 *
 * Usage:
 *   GITHUB_TOKEN=... node scripts/fetch-contributions.mjs [--out site/data/contributions.json]
 *   node scripts/fetch-contributions.mjs --validate site/data/contributions.json
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const DEFAULT_LOGIN = 'Taha-67';
const DEFAULT_OUT = 'site/data/contributions.json';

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

export function validateSnapshot(data) {
  if (!data || typeof data !== 'object') throw new Error('Snapshot must be a JSON object.');
  if (typeof data.login !== 'string' || !data.login) throw new Error('Missing login.');
  if (typeof data.fetchedAt !== 'string' || Number.isNaN(Date.parse(data.fetchedAt))) {
    throw new Error('Missing or invalid fetchedAt timestamp.');
  }
  if (!Array.isArray(data.days)) throw new Error('days must be an array.');

  let prevDate = '';
  for (const day of data.days) {
    if (typeof day.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day.date)) {
      throw new Error(`Invalid date entry: ${String(day.date)}`);
    }
    if (prevDate && day.date <= prevDate) {
      throw new Error(`Dates must be strictly ascending: ${prevDate} -> ${day.date}`);
    }
    if (!Number.isInteger(day.count) || day.count < 0) {
      throw new Error(`Invalid count for ${day.date}: ${String(day.count)}`);
    }
    prevDate = day.date;
  }

  if (!data.ranges || typeof data.ranges !== 'object') {
    throw new Error('Missing ranges summary.');
  }
  for (const key of ['1Y', '6M', '90D']) {
    if (!data.ranges[key] || typeof data.ranges[key].contributions !== 'number') {
      throw new Error(`Missing range metrics for ${key}.`);
    }
  }
  return true;
}

function buildRanges(days) {
  const sliceLast = (count) => days.slice(Math.max(0, days.length - count));
  return {
    '1Y': computeRangeMetrics(days),
    '6M': computeRangeMetrics(sliceLast(183)),
    '90D': computeRangeMetrics(sliceLast(90)),
  };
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
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL HTTP ${response.status}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(`GitHub GraphQL error: ${payload.errors.map((e) => e.message).join('; ')}`);
  }

  const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;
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

  const snapshot = {
    schemaVersion: 1,
    login,
    source: 'github-graphql-public-calendar',
    fetchedAt: new Date().toISOString(),
    stale: false,
    tieRule: 'latest-date-wins',
    ranges: buildRanges(days),
    days,
  };

  validateSnapshot(snapshot);
  return snapshot;
}

async function main() {
  const args = process.argv.slice(2);
  const validateIdx = args.indexOf('--validate');
  if (validateIdx !== -1) {
    const target = resolve(args[validateIdx + 1] ?? DEFAULT_OUT);
    const data = JSON.parse(readFileSync(target, 'utf8'));
    validateSnapshot(data);
    console.log(`Valid snapshot: ${target} (${data.days.length} days, stale=${Boolean(data.stale)})`);
    return;
  }

  const outIdx = args.indexOf('--out');
  const outPath = resolve(outIdx !== -1 ? args[outIdx + 1] : DEFAULT_OUT);
  const login = process.env.GITHUB_LOGIN || DEFAULT_LOGIN;
  const token = process.env.GITHUB_TOKEN || '';

  if (!token) {
    console.log('No GITHUB_TOKEN provided; skipping live fetch so no activity is fabricated.');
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
      `Wrote verified contribution snapshot: ${outPath} (${snapshot.days.length} days, 1Y=${snapshot.ranges['1Y'].contributions})`,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Contribution fetch failed: ${message}`);
    if (markExistingStale(outPath, message)) {
      console.error(`Preserved last valid snapshot as stale: ${outPath}`);
      return;
    }
    process.exitCode = 1;
  }
}

const isEntrypoint = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isEntrypoint) {
  main();
}
