import { searchRows } from '../sections/site/machine';
export const prerender = true;
export function GET() {
  return new Response(JSON.stringify(searchRows()), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
