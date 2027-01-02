import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeXml, formatCount, renderCounterSvg } from '../src/svg.ts';

test('escapeXml escapes special XML characters', () => {
  assert.equal(escapeXml('<a&b>"c\''), '&lt;a&amp;b&gt;&quot;c&#39;');
});

test('formatCount formats non-negative integers and returns em-dash on null/invalid', () => {
  assert.equal(formatCount(0), '0');
  assert.equal(formatCount(42), '42');
  assert.equal(formatCount(1284), '1,284');
  assert.equal(formatCount(102491.9), '102,491');
  assert.equal(formatCount(null), '—');
  assert.equal(formatCount(-5), '—');
  assert.equal(formatCount(Number.NaN), '—');
});

test('pill variant produces valid accessible SVG matching Bordeaux palette', () => {
  const svg = renderCounterSvg({ label: 'PROFILE VIEWS', count: 1284, variant: 'pill' });
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="PROFILE VIEWS: 1,284"/);
  assert.match(svg, /#8E1F36/);
  assert.match(svg, /#D45B72/);
  assert.match(svg, /#12050A/);
  assert.match(svg, /prefers-reduced-motion:reduce/);
  assert.match(svg, /1,284/);
  assert.ok(svg.trim().endsWith('</svg>'));
});

test('card variant scales width cleanly for large counts', () => {
  const small = renderCounterSvg({ label: 'VIEWS', count: 7, variant: 'card' });
  const large = renderCounterSvg({ label: 'PROFILE VIEWS', count: 1234567, variant: 'card' });
  const wSmall = Number(small.match(/width="(\d+)"/)?.[1]);
  const wLarge = Number(large.match(/width="(\d+)"/)?.[1]);
  assert.ok(wSmall >= 256);
  assert.ok(wLarge > wSmall);
  assert.match(large, /1,234,567/);
});

test('animated=0 omits SMIL animate tags', () => {
  const svg = renderCounterSvg({ label: 'PROFILE VIEWS', count: 12, variant: 'pill', animated: false });
  assert.doesNotMatch(svg, /<animate\b/);
});

test('fallback null count renders gracefully and escapes unsafe labels', () => {
  const svg = renderCounterSvg({ label: '<script>&views', count: null, variant: 'pill' });
  assert.doesNotMatch(svg, /<script>/);
  assert.match(svg, /&lt;SCRIPT&gt;&amp;VIEWS/);
  assert.match(svg, /—/);
});

test('pill width grows monotonically with longer counts', () => {
  const widths = [0, 42, 1284, 102491, 9876543].map((n) => {
    const svg = renderCounterSvg({ count: n, variant: 'pill' });
    return Number(svg.match(/width="(\d+)"/)?.[1]);
  });
  for (let i = 1; i < widths.length; i += 1) {
    assert.ok(widths[i] > widths[i - 1], `expected ${widths[i]} > ${widths[i - 1]}`);
  }
});
