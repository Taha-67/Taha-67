#!/usr/bin/env node
/**
 * Validate generated README activity SVGs, hero SVG, README local asset links,
 * theme variants, and (optionally) case-sensitive GitHub Pages paths in site/dist.
 *
 * Usage:
 *   node scripts/validate-assets.mjs
 *   node scripts/validate-assets.mjs --assets-only --snapshot path/to/contributions.json --assets path/to/assets
 *   node scripts/validate-assets.mjs --dist-only --dist site/dist --snapshot site/data/contributions.json
 *   node scripts/validate-assets.mjs --dist site/dist --snapshot site/data/contributions.json
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateSnapshot } from './fetch-contributions.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PAGES_BASE = '/Taha-67/';
const ACTIVITY_FILES = [
  { name: 'activity-dark.svg', theme: 'dark', animated: true, bg: '#050304' },
  { name: 'activity-dark-static.svg', theme: 'dark', animated: false, bg: '#050304' },
  { name: 'activity-light.svg', theme: 'light', animated: true, bg: '#FAF7F2' },
  { name: 'activity-light-static.svg', theme: 'light', animated: false, bg: '#FAF7F2' },
];

const args = process.argv.slice(2);
function getFlagValue(flag) {
  const idx = args.indexOf(flag);
  return idx === -1 ? undefined : args[idx + 1];
}

const preview = join(REPO_ROOT, 'assets/preview-contributions.json');
const snapshotPath = resolve(getFlagValue('--snapshot') ??
  (!args.includes('--dist-only') && existsSync(preview) ? preview : join(REPO_ROOT, 'site/data/contributions.json')));
const assetsDir = resolve(getFlagValue('--assets') ?? join(REPO_ROOT, 'assets'));
const assetsOnly = args.includes('--assets-only');
const distOnly = args.includes('--dist-only');
const distArg = getFlagValue('--dist');
const distDir = distArg ? resolve(distArg) : null;

if (distOnly && !distDir) {
  console.error('--dist-only requires --dist <dir>.');
  process.exit(1);
}

const errors = [];
const checks = [];

function fail(message) {
  errors.push(message);
}

/**
 * Verify a relative path exists under baseDir with EXACT case-sensitive matching
 * on every path segment (important on Windows when deploying to Linux/GitHub Pages).
 */
function existsCaseSensitive(baseDir, relPath) {
  const cleaned = relPath.split(/[?#]/)[0].replace(/^\.\//, '').replace(/^\/+/, '');
  if (!cleaned) return existsSync(baseDir);
  const parts = cleaned.split('/').filter(Boolean);
  let current = baseDir;
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..') {
      current = dirname(current);
      continue;
    }
    if (!existsSync(current)) return false;
    const entries = readdirSync(current);
    if (!entries.includes(part)) return false;
    current = join(current, part);
  }
  return existsSync(current);
}

function validateSvgBasic(label, svg) {
  const trimmed = svg.trim();
  if (!trimmed.startsWith('<svg') || !trimmed.endsWith('</svg>')) {
    fail(`${label}: missing outer <svg>...</svg> structure.`);
  }
  if (!/role="img"/.test(trimmed)) {
    fail(`${label}: missing role="img".`);
  }
  if (!/<title[^>]*>[^<]+<\/title>/.test(trimmed)) {
    fail(`${label}: missing non-empty <title>.`);
  }
  if (/<script\b|@import\b|<link\b|<foreignObject\b/i.test(trimmed)) {
    fail(`${label}: README images must be standalone SVGs.`);
  }
  if (/\b(NaN|undefined|Infinity)\b/.test(trimmed)) {
    fail(`${label}: contains invalid token (NaN, undefined, or Infinity).`);
  }
}

function checkActivitySvgs(snapshot) {
  const year = snapshot.ranges['1Y'];
  const expectedTitle = `Public activity · ${year.contributions} contributions from ${year.startDate} to ${year.endDate}`;
  const expectedFooter = `${year.startDate} – ${year.endDate} · UTC`;
  const expectedStats = [
    year.contributions,
    year.activeDays,
    year.longestStreak,
    year.busiestDay?.count ?? 0,
  ];

  for (const spec of ACTIVITY_FILES.flatMap(s => [s, {...s, name:s.name.replace('.svg','-mobile.svg')}])) {
    if (!existsCaseSensitive(assetsDir, spec.name)) {
      fail(`Missing activity SVG (case-sensitive): ${join(assetsDir, spec.name)}`);
      continue;
    }
    const full = join(assetsDir, spec.name);
    const svg = readFileSync(full, 'utf8');
    validateSvgBasic(spec.name, svg);

    if (!svg.includes(`fill="${spec.bg}"`)) {
      fail(`${spec.name}: expected ${spec.theme} background fill="${spec.bg}".`);
    }
    if (!svg.includes(expectedTitle)) {
      fail(`${spec.name}: <title> does not match snapshot metrics/dates (${expectedTitle}).`);
    }
    if (!svg.includes(expectedFooter)) {
      fail(`${spec.name}: footer date range does not match snapshot (${expectedFooter}).`);
    }
    // Compare values in order, including repeated counts. Display size is fluid.
    const stats = [...svg.matchAll(/<text\b[^>]*>(\d+)<\/text>/g)].map(match => Number(match[1]));
    if (stats.length !== expectedStats.length || expectedStats.some((n, i) => stats[i] !== n)) {
      fail(`${spec.name}: expected stats ${expectedStats.join(', ')}, found ${stats.join(', ')}.`);
    }

    if (spec.animated) {
      if (!svg.includes('@media (prefers-reduced-motion:no-preference)')) {
        fail(`${spec.name}: missing prefers-reduced-motion media query.`);
      }
      if (!svg.includes('@keyframes travel') || (svg.match(/class="segment"/g) ?? []).length !== 9) {
        fail(`${spec.name}: expected travel keyframes and nine segments.`);
      }
    } else {
      if (/<style[\s>]|@keyframes|class="segment"/.test(svg)) {
        fail(`${spec.name}: static variant must not contain animation markup.`);
      }
    }
    checks.push(`${spec.name} (${Buffer.byteLength(svg)} bytes, ${spec.theme}/${spec.animated ? 'animated' : 'static'})`);
  }
}

function checkProfilePictures(readme) {
  const pictures = readme.match(/<picture>[\s\S]*?<\/picture>/g) ?? [];
  const names = ['hero-mt', 'title-01', 'about-intro', 'title-02', 'project-gymstack',
    'project-threadhub', 'project-gymmane', 'title-03', 'activity', 'title-04',
    'tech-constellation', 'title-05', 'education', 'title-06', 'footer-mt'];
  for (const [index, name] of names.entries()) {
    const picture = pictures[index] ?? '';
    if (!/<img\b[^>]*alt="[^"]+"/.test(picture)) fail(name + ': missing alt text.');
    if (name === 'activity') {
      for (const spec of ACTIVITY_FILES) {
        const mobile = spec.name.replace('.svg', '-mobile.svg');
        for (const file of [mobile, spec.name]) {
          const media = [file === mobile && '(max-width: 600px)',
            !spec.animated && '(prefers-reduced-motion: reduce)',
            '(prefers-color-scheme: ' + spec.theme + ')'].filter(Boolean).join(' and ');
          // Review branches use their own snapshot until the approved workflow is published.
          const url = (readme.includes('src="./assets/activity-dark-static.svg') ? './assets/' :
            'https://raw.githubusercontent.com/Taha-67/Taha-67/generated-assets/assets/') + file;
          const escaped = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          if (!new RegExp(`media="${media.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}" srcset="${escaped}(?:\\?v=[A-Za-z0-9._-]+)?"`).test(picture)) fail(file + ': missing activity source.');
          if (!existsCaseSensitive(assetsDir, file)) fail('Missing ' + file);
          else validateSvgBasic(file, readFileSync(join(assetsDir, file), 'utf8'));
        }
      }
      continue;
    }
    for (const suffix of ['', '-mobile']) {
      const file = name + suffix + '.svg';
      const attr = suffix ? 'media="\\(max-width: 600px\\)" srcset' : 'src';
      if (!new RegExp(`${attr}="\\./assets/${file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:\\?v=[A-Za-z0-9._-]+)?"`).test(picture)) fail(file + ': missing responsive source.');
      if (!existsCaseSensitive(assetsDir, file)) {
        fail('Missing ' + file);
        continue;
      }
      const svg = readFileSync(join(assetsDir, file), 'utf8');
      validateSvgBasic(file, svg);
      if (!svg.includes('prefers-reduced-motion')) fail(file + ': missing reduced-motion handling.');
    }
  }
  checks.push('Responsive profile pictures, activity variants and alt text');
}

function checkReadme() {
  const readmePath = join(REPO_ROOT, 'README.md');
  if (!existsSync(readmePath)) {
    fail('Missing README.md at repository root.');
    return;
  }
  const readme = readFileSync(readmePath, 'utf8');

  const forbidden = [
    { pattern: /ThreadHub-Community-Forum/i, label: 'outdated ThreadHub-Community-Forum link' },
    { pattern: /<table\b/i, label: 'table layout instead of responsive pictures' },
    { pattern: /07mdtaha07/i, label: 'obsolete account username' },
  ];
  for (const rule of forbidden) {
    if (rule.pattern.test(readme)) {
      fail(`README.md contains ${rule.label}.`);
    }
  }

  checkProfilePictures(readme);

  // Verify every local ./ relative asset/link with exact case sensitivity
  const attrMatches = [...readme.matchAll(/\b(?:src|srcset|href)="(\.\/[^"]+)"/g)];
  const mdMatches = [...readme.matchAll(/\]\((\.\/[^)#]+)(?:#[^)]*)?\)/g)];
  const relPaths = new Set([...attrMatches, ...mdMatches].map((m) => m[1]));
  for (const rel of relPaths) {
    if (!existsCaseSensitive(REPO_ROOT, rel)) {
      fail(`README.md broken or wrong-case local path: ${rel}`);
    }
  }
  checks.push(`README.md (${relPaths.size} unique local paths verified case-sensitively)`);
}

function listFilesRecursive(dir, exts) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      results.push(...listFilesRecursive(full, exts));
    } else if (exts.some((ext) => entry.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

function checkDist(dir) {
  if (!existsSync(dir)) {
    fail(`dist directory not found: ${dir}`);
    return;
  }
  const files = listFilesRecursive(dir, ['.html', '.css']);
  let checkedRefs = 0;

  for (const file of files) {
    const content = readFileSync(file, 'utf8');
    const relFile = file.slice(dir.length + 1);

    if (file.endsWith('.html')) {
      for (const m of content.matchAll(/\b(?:href|src|content)="(\/Taha-67\/[^"#?]*)"/g)) {
        const ref = m[1].slice(PAGES_BASE.length);
        checkedRefs += 1;
        if (!ref) continue;
        const target = ref.endsWith('/') ? `${ref}index.html` : ref;
        if (!existsCaseSensitive(dir, target)) {
          fail(`${relFile}: missing or wrong-case base path target: ${m[1]}`);
        }
      }
      for (const m of content.matchAll(/https:\/\/taha-67\.github\.io\/Taha-67\/([^"#?]*)/g)) {
        const ref = m[1];
        if (!ref || ref.endsWith('/')) {
          const target = `${ref}index.html`;
          if (!existsCaseSensitive(dir, target)) {
            fail(`${relFile}: missing absolute Pages route: ${m[0]}`);
          }
        } else {
          if (!existsCaseSensitive(dir, ref)) {
            fail(`${relFile}: missing or wrong-case absolute Pages asset: ${m[0]}`);
          }
        }
        checkedRefs += 1;
      }
    }

    if (file.endsWith('.css')) {
      for (const m of content.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
        const raw = m[2].trim();
        if (!raw || raw.startsWith('data:') || raw.startsWith('http://') || raw.startsWith('https://')) continue;
        checkedRefs += 1;
        if (raw.startsWith(PAGES_BASE)) {
          const target = raw.slice(PAGES_BASE.length);
          if (!existsCaseSensitive(dir, target)) {
            fail(`${relFile}: missing or wrong-case CSS url(): ${raw}`);
          }
        } else {
          const resolvedTarget = resolve(dirname(file), raw);
          const relFromDist = resolvedTarget.slice(dir.length + 1).replaceAll('\\', '/');
          if (!existsCaseSensitive(dir, relFromDist)) {
            fail(`${relFile}: missing or wrong-case relative CSS url(): ${raw}`);
          }
        }
      }
    }
  }

  checks.push(`dist (${files.length} HTML/CSS files, ${checkedRefs} case-sensitive path refs checked)`);
}

// Run requested checks
const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8'));
validateSnapshot(snapshot);
checks.push(`snapshot (${snapshot.login}, ${snapshot.days.length} days, 1Y=${snapshot.ranges['1Y'].contributions}, stale=${Boolean(snapshot.stale)})`);

if (!distOnly) {
  checkActivitySvgs(snapshot);
}

if (!assetsOnly && !distOnly) {
  checkReadme();
}
if (distDir) {
  checkDist(distDir);
}

if (errors.length) {
  console.error('Asset validation FAILED:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log('Asset validation PASSED:');
for (const item of checks) console.log(`  - ${item}`);
