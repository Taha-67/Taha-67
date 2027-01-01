import marks from '../../../../scripts/profile-marks.json';

// Monochrome dark marks rendered directly in site light ink (#F3ECEE) so they stay crisp
// on dark burgundy without a white backing box (and remain immune to browser auto-darkening).
const LIGHT_INK_SLUGS = new Set(['github', 'openai', 'mcp', 'opencode', 'notebooklm', 'elevenlabs', 'framer']);

function toLightInkSvg(raw: string): string {
  let svg = raw.replace(/^\uFEFF/, '');
  if (/fill="#181616"/i.test(svg)) return svg.replace(/fill="#181616"/gi, 'fill="#F3ECEE"');
  if (/fill="#000000"/i.test(svg)) return svg.replace(/fill="#000000"/gi, 'fill="#F3ECEE"');
  if (/fill="currentColor"/.test(svg)) return svg.replace(/fill="currentColor"/g, 'fill="#F3ECEE"');
  return svg.replace(/<svg\b/, '<svg fill="#F3ECEE"');
}

// Emit cacheable files from the same native artwork embedded in GitHub SVGs.
export function getStaticPaths() {
  return Object.entries(marks.files).map(([slug, data]) => {
    const ext = data.startsWith('data:image/png') ? '.png' : '.svg';
    return { params: { file: slug.endsWith(ext) ? slug : slug + ext }, props: { slug, data } };
  });
}
export function GET({ props }: { props: { slug: string; data: string } }) {
  const buf = Buffer.from(props.data.split(',')[1], 'base64');
  if (LIGHT_INK_SLUGS.has(props.slug)) {
    return new Response(toLightInkSvg(buf.toString('utf8')), {
      headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' },
    });
  }
  return new Response(buf, {
    headers: { 'Content-Type': props.data.startsWith('data:image/png') ? 'image/png' : 'image/svg+xml; charset=utf-8' },
  });
}
