import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderCounterSvg } from '../src/svg.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'out');
mkdirSync(outDir, { recursive: true });

const samples = [
  ['pill-42.svg', { label: 'PROFILE VIEWS', count: 42, variant: 'pill' }],
  ['pill-1284.svg', { label: 'PROFILE VIEWS', count: 1284, variant: 'pill' }],
  ['pill-102491.svg', { label: 'PROFILE VIEWS', count: 102491, variant: 'pill' }],
  ['pill-fallback.svg', { label: 'PROFILE VIEWS', count: null, variant: 'pill' }],
  ['card-1284.svg', { label: 'PROFILE VIEWS', count: 1284, variant: 'card' }],
];

for (const [name, opts] of samples) {
  writeFileSync(join(outDir, name), renderCounterSvg(opts));
}

// Inline the real footer SVGs as data URIs so preview/out/index.html is 100% self-contained.
const footerDesktop = readFileSync(join(here, '../../../assets/footer-mt.svg'), 'base64');
const footerMobile = readFileSync(join(here, '../../../assets/footer-mt-mobile.svg'), 'base64');
const pillPreview = Buffer.from(renderCounterSvg({ label: 'PROFILE VIEWS', count: 1284, variant: 'pill' })).toString('base64');
const cardPreview = Buffer.from(renderCounterSvg({ label: 'PROFILE VIEWS', count: 1284, variant: 'card' })).toString('base64');

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Taha-67 Profile Views Counter Preview</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #0d1117; color: #e6edf3; padding: 28px 18px 48px; }
    h1 { font-size: 18px; margin: 0 0 6px; }
    p.sub { color: #8b949e; font-size: 13px; margin: 0 0 24px; }
    .grid { display: grid; gap: 22px; max-width: 960px; margin: 0 auto; }
    .panel { border: 1px solid #30363d; border-radius: 12px; padding: 18px; background: #0d1117; }
    .panel.light { background: #ffffff; border-color: #d0d7de; color: #1f2328; }
    .tag { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; opacity: .72; margin-bottom: 12px; font-family: ui-monospace, monospace; }
    .readme { max-width: 890px; margin: 0 auto; text-align: center; }
    .readme img.footer { width: 100%; display: block; border-radius: 0; }
    .pill-row { margin-top: 14px; display: flex; justify-content: center; }
    .pill-row img { display: block; height: auto; }
    .samples { display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: center; }
    .mobile-wrap { width: 390px; max-width: 100%; margin: 0 auto; border: 1px solid #30363d; border-radius: 18px; padding: 16px 12px 20px; background: #0d1117; text-align: center; }
  </style>
</head>
<body>
  <div class="grid">
    <div>
      <h1>Taha-67 Profile Views Counter — Visual Preview</h1>
      <p class="sub">Rendered against your actual footer-mt.svg on GitHub dark (#0d1117), GitHub light (#ffffff), and 390px mobile.</p>
    </div>

    <div class="panel">
      <div class="tag">GitHub Dark — Desktop (pill under footer, recommended)</div>
      <div class="readme">
        <img class="footer" src="data:image/svg+xml;base64,${footerDesktop}" alt="Footer" />
        <div class="pill-row">
          <img src="data:image/svg+xml;base64,${pillPreview}" alt="PROFILE VIEWS: 1,284" />
        </div>
      </div>
    </div>

    <div class="panel light">
      <div class="tag">GitHub Light — Desktop (pill under footer)</div>
      <div class="readme">
        <img class="footer" src="data:image/svg+xml;base64,${footerDesktop}" alt="Footer" />
        <div class="pill-row">
          <img src="data:image/svg+xml;base64,${pillPreview}" alt="PROFILE VIEWS: 1,284" />
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="tag">Mobile 390px — pill under footer-mt-mobile.svg</div>
      <div class="mobile-wrap">
        <img class="footer" src="data:image/svg+xml;base64,${footerMobile}" alt="Footer mobile" style="width:100%;display:block;" />
        <div class="pill-row">
          <img src="data:image/svg+xml;base64,${pillPreview}" alt="PROFILE VIEWS: 1,284" style="max-width:100%;" />
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="tag">All sizes &amp; states (pill: 42 / 1,284 / 102,491 / fallback + card variant)</div>
      <div class="samples">
        <img src="./pill-42.svg" alt="42" />
        <img src="./pill-1284.svg" alt="1,284" />
        <img src="./pill-102491.svg" alt="102,491" />
        <img src="./pill-fallback.svg" alt="Fallback" />
      </div>
      <div class="pill-row" style="margin-top:20px;">
        <img src="data:image/svg+xml;base64,${cardPreview}" width="168" alt="Card variant" />
      </div>
    </div>
  </div>
</body>
</html>
`;

writeFileSync(join(outDir, 'index.html'), html);
console.log('Generated preview in', outDir);
