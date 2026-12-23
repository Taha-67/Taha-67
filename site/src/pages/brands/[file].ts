import marks from '../../../../scripts/profile-marks.json';

// Emit cacheable files from the same native artwork embedded in GitHub SVGs.
export function getStaticPaths() {
  return Object.entries(marks.files).map(([slug, data]) => {
    const ext = data.startsWith('data:image/png') ? '.png' : '.svg';
    return { params: { file: slug.endsWith(ext) ? slug : slug + ext }, props: { data } };
  });
}
export function GET({props}: {props: {data: string}}) {
  return new Response(Buffer.from(props.data.split(',')[1], 'base64'));
}
