import { INDEXNOW_KEY } from '../config';
/** IndexNow ownership file: https://SITE/<key>.txt must contain the key. Key is [a-z0-9-], 8-128 chars. */
export function getStaticPaths() {
  return [{ params: { key: INDEXNOW_KEY }, props: { key: INDEXNOW_KEY } }];
}
export function GET({ props }: { props: { key: string } }) {
  return new Response(props.key, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
