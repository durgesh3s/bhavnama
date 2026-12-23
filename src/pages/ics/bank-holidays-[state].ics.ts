import type { APIRoute } from 'astro';
import { allStates, bankData } from '../../sections/holidays/data';
import { bankIcs } from '../../sections/holidays/ics';

/** One static ICS calendar per state: /ics/bank-holidays-{state}.ics */
export function getStaticPaths() {
  return allStates().map((s) => ({ params: { state: s.slug }, props: { name: s.name } }));
}

export const GET: APIRoute = ({ params, props }) => {
  const name = (props as { name: string }).name;
  const body = bankIcs(bankData().holidays, params.state as string, name);
  return new Response(body, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
