export type CounterVariant = 'pill' | 'card';

export interface RenderOptions {
  label?: string;
  count: number | null;
  variant?: CounterVariant;
  animated?: boolean;
  phase?: number;
}

const DEFAULT_LABEL = 'PROFILE VIEWS';

const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ESCAPE_MAP[ch]);
}

export function formatCount(count: number | null): string {
  if (count === null || !Number.isFinite(count) || count < 0) return '—';
  return Math.floor(count).toLocaleString('en-US');
}

function sanitizeLabel(raw?: string): string {
  const cleaned = (raw ?? DEFAULT_LABEL).trim().replace(/\s+/g, ' ').toUpperCase();
  return cleaned.length > 0 ? cleaned.slice(0, 24) : DEFAULT_LABEL;
}

function buildTraceTrail(
  x: number,
  y: number,
  width: number,
  height: number,
  rx: number,
  phase: number,
  durationSeconds: number,
): string {
  const arcs: Array<[number, string, number, number]> = [
    [180, '#5E1225', 0.24, 1.6],
    [148, '#8E1F36', 0.32, 1.75],
    [116, '#8E1F36', 0.4, 1.9],
    [83, '#B8334E', 0.48, 2.05],
    [54, '#B8334E', 0.56, 2.2],
    [30, '#D45B72', 0.64, 2.35],
    [15, '#F3ECEE', 0.72, 2.5],
    [6, '#FFFFFF', 0.8, 2.65],
  ];
  return arcs
    .map(([arc, stroke, opacity, strokeWidth]) => {
      const tail = arc - 180;
      return (
        `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" ` +
        `fill="none" stroke-linecap="round" pathLength="1000" ` +
        `stroke="${stroke}" stroke-opacity="${opacity.toFixed(2)}" stroke-width="${strokeWidth.toFixed(2)}" ` +
        `stroke-dasharray="${arc} ${1000 - arc}" stroke-dashoffset="${tail}">` +
        `<animate attributeName="stroke-dashoffset" from="${tail}" to="${tail - 1000}" ` +
        `dur="${durationSeconds}s" begin="-${phase}s" repeatCount="indefinite"/>` +
        `</rect>`
      );
    })
    .join('');
}

// Menlo/DejaVu Sans Mono advance width is ~0.60em; Consolas is ~0.55em.
function measureMono(text: string, fontSize: number, letterSpacing = 0.08): number {
  return Math.ceil(text.length * fontSize * (0.6 + letterSpacing));
}

function measureCount(text: string, fontSize: number): number {
  let units = 0;
  for (const ch of text) {
    if (ch === ',') units += 0.34;
    else if (ch === '—') units += 0.88;
    else units += 0.64;
  }
  return Math.ceil(units * fontSize);
}

const EYE_ICON_SMALL = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M2 10C4.2 6.2 7.2 4.4 10 4.4C12.8 4.4 15.8 6.2 18 10C15.8 13.8 12.8 15.6 10 15.6C7.2 15.6 4.2 13.8 2 10Z" stroke="#D45B72" stroke-width="1.6"/>
  <circle cx="10" cy="10" r="2.6" stroke="#F3ECEE" stroke-width="1.4"/>
  <circle cx="10" cy="10" r="1.05" fill="#FFFFFF" stroke="none"/>
</g>`;

const SHARED_STYLE = `<style>
.mono{font-family:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.08em}
.count{font-family:"Space Grotesk",Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:.01em}
.card-count{font-family:Georgia,"Iowan Old Style","Palatino Linotype","Times New Roman",serif;font-variant-numeric:tabular-nums;letter-spacing:-.02em}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.moving{display:none}}
</style>`;

const SHARED_DEFS_BASE = `<linearGradient id="m2-bg" x1="0" y1="0" x2="1" y2="1">
  <stop offset="0" stop-color="#12050A"/>
  <stop offset=".55" stop-color="#070305"/>
  <stop offset="1" stop-color="#020102"/>
</linearGradient>
<radialGradient id="m2-glow" cx="82%" cy="28%" r="58%">
  <stop offset="0" stop-color="#8E1F36" stop-opacity=".54"/>
  <stop offset="1" stop-color="#3A0B17" stop-opacity="0"/>
</radialGradient>
<radialGradient id="h-glow-b" cx="50%" cy="50%" r="50%">
  <stop offset="0" stop-color="#B8334E" stop-opacity=".28"/>
  <stop offset="1" stop-color="#8E1F36" stop-opacity="0"/>
</radialGradient>
<radialGradient id="pulse">
  <stop stop-color="#FFFFFF"/>
  <stop offset=".28" stop-color="#D45B72"/>
  <stop offset="1" stop-color="#8E1F36" stop-opacity="0"/>
</radialGradient>`;

export function renderCounterSvg(options: RenderOptions): string {
  const variant = options.variant === 'card' ? 'card' : 'pill';
  const label = sanitizeLabel(options.label);
  const countText = formatCount(options.count);
  const animated = options.animated !== false;
  const phase = Number.isFinite(options.phase) ? Math.max(0, options.phase as number) : 1.1;
  const safeLabel = escapeXml(label);
  const safeCount = escapeXml(countText);
  const titleText = escapeXml(`${label}: ${countText}`);

  if (variant === 'card') {
    const height = 112;
    const labelFont = 20;
    const countFont = 30;
    const textX = 88;
    const labelW = measureMono(label, labelFont, 0.05);
    const countW = measureCount(countText, countFont);
    const width = Math.max(256, textX + Math.max(labelW, countW) + 34);
    const rx = 22;
    const trace = animated ? `<g class="moving">${buildTraceTrail(2, 2, width - 4, height - 4, 21, phase, 4.2)}</g>` : '';

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${titleText}">
<title>${titleText}</title>
<defs>
${SHARED_DEFS_BASE}
<clipPath id="c-clip"><rect width="${width}" height="${height}" rx="${rx}"/></clipPath>
</defs>
${SHARED_STYLE}
<g clip-path="url(#c-clip)">
  <rect width="${width}" height="${height}" rx="${rx}" fill="url(#m2-bg)"/>
  <ellipse cx="${(width * 0.68).toFixed(1)}" cy="42" rx="${(width * 0.78).toFixed(1)}" ry="118" opacity=".72" fill="url(#m2-glow)"/>
  <ellipse cx="${(width * 0.16).toFixed(1)}" cy="86" rx="${(width * 0.65).toFixed(1)}" ry="96" opacity=".5" fill="url(#h-glow-b)"/>
  <g transform="translate(22 32)">
    <rect width="48" height="48" rx="12" fill="#16050B" stroke="#D45B72" stroke-width="1.6"/>
    <rect x="2.6" y="2.6" width="42.8" height="42.8" rx="9.4" fill="none" stroke="#8E1F36" stroke-opacity=".55" stroke-width="1"/>
    <g transform="translate(14 14)">${EYE_ICON_SMALL}</g>
  </g>
  <text x="${textX}" y="40" class="mono" font-size="${labelFont}" fill="#B9ADB1">${safeLabel}</text>
  <text x="${textX}" y="81" class="card-count" font-size="${countFont}" fill="#FFFFFF">${safeCount}</text>
</g>
<rect x="2" y="2" width="${width - 4}" height="${height - 4}" rx="21" fill="none" stroke="#8E1F36" stroke-opacity=".58" stroke-width="1.6"/>
${trace}
</svg>
`;
  }

  // Default: sleek footer capsule ("pill") styled to sit directly under footer-mt.svg.
  const height = 46;
  const rx = 23;
  const padX = 18;
  const iconSize = 20;
  const gapAfterIcon = 11;
  const labelFont = 11.5;
  const countFont = 15;
  const dividerGap = 13;

  const labelW = measureMono(label, labelFont, 0.08);
  const countW = measureCount(countText, countFont);
  const labelX = padX + iconSize + gapAfterIcon;
  const dividerX = labelX + labelW + dividerGap;
  const countX = dividerX + dividerGap;
  const pulseX = countX + countW + 14;
  const width = pulseX + 18;
  const trace = animated ? `<g class="moving">${buildTraceTrail(1.5, 1.5, width - 3, height - 3, rx - 1.5, phase, 4.6)}</g>` : '';
  const liveDot = animated
    ? `<circle cx="${pulseX}" cy="${height / 2}" r="7" fill="url(#pulse)">` +
      `<animate attributeName="opacity" values="0.35;0.95;0.35" dur="2.6s" repeatCount="indefinite"/>` +
      `</circle><circle cx="${pulseX}" cy="${height / 2}" r="2.2" fill="#FFFFFF"/>`
    : `<circle cx="${pulseX}" cy="${height / 2}" r="2.2" fill="#D45B72"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${titleText}">
<title>${titleText}</title>
<defs>
${SHARED_DEFS_BASE}
<clipPath id="p-clip"><rect width="${width}" height="${height}" rx="${rx}"/></clipPath>
</defs>
${SHARED_STYLE}
<g clip-path="url(#p-clip)">
  <rect width="${width}" height="${height}" rx="${rx}" fill="url(#m2-bg)"/>
  <ellipse cx="${(width * 0.78).toFixed(1)}" cy="14" rx="${(width * 0.62).toFixed(1)}" ry="46" opacity=".76" fill="url(#m2-glow)"/>
  <ellipse cx="${(width * 0.14).toFixed(1)}" cy="40" rx="${(width * 0.45).toFixed(1)}" ry="42" opacity=".48" fill="url(#h-glow-b)"/>
  <g transform="translate(${padX} ${(height - iconSize) / 2})">${EYE_ICON_SMALL}</g>
  <text x="${labelX}" y="27" class="mono" font-size="${labelFont}" fill="#B9ADB1">${safeLabel}</text>
  <line x1="${dividerX}" y1="14" x2="${dividerX}" y2="32" stroke="#8E1F36" stroke-opacity=".85" stroke-width="1.2"/>
  <text x="${countX}" y="28.3" class="count" font-size="${countFont}" fill="#FFFFFF">${safeCount}</text>
  ${liveDot}
</g>
<rect x="1.5" y="1.5" width="${width - 3}" height="${height - 3}" rx="${rx - 1.5}" fill="none" stroke="#8E1F36" stroke-opacity=".62" stroke-width="1.3"/>
${trace}
</svg>
`;
}
