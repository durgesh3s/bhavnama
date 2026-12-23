# Holidays section: decisions (p2-holidays)

Checked on 24 Dec 2026. Scope: bank and stock-market holidays, ICS files, working-days calculator.

## Data
- **Bank holidays** (`data/manual/bank-holidays-2027.json`, provisional: true). RBI's holiday matrix (rbi.org.in) shows December 2026 entries, including Christmas on 25 Dec 2026, and offers a 2027 year selector but shows no 2027 entries. So the 2027 list stays provisional. 2027 dates come from goodreturns.in (not RBI-sourced) and agree with calendarlabs NSE/BSE pages where both list a date.
- **Christmas 25 Dec 2026** added as national (RBI matrix). This is the only 2026 entry; December 2026 is the rest-of-year window for "today" answers.
- **Muharram** kept at 16 Jun 2027 (NSE and BSE calendarlabs). goodreturns says 15 Jun; not used.
- **States are not mapped.** No source maps any regional holiday to a state, so every regional entry has `states: []`. The code treats `states: []` as "check with your branch", never open or closed. Only national entries use `["all"]`.
- **Computed, not stored:** Sundays and 2nd/4th Saturdays (`logic.ts`). 1st/3rd/5th Saturdays are open.
- **Market holidays** (`data/manual/market-holidays-2027.json`, provisional: true). No NSE or BSE 2027 circular was found. Dates come from the calendarlabs NSE and BSE 2027 pages (fetched 24 Dec 2026). NSE lists Diwali Laxmi Pujan (29 Oct 2027); the BSE calendarlabs page does not, so BSE omits it. Christmas 2026 is listed for both exchanges. Muhurat: null (not announced in any source checked).

## Rules in code (`src/sections/holidays/logic.ts`)
- `statusOn()` precedence: national holiday, weekly closure, state-mapped regional, unmapped regional (check with branch), open. Dates outside Dec 2026 to Dec 2027 give "unknown" unless they are weekly closures.
- Browser recompute: `client.ts` runs the same `statusOn()` on the embedded holiday list (`#hol-data`) at page load, in IST (`Asia/Kolkata`). Build time renders the same answer for crawlers.
- Long weekends: runs of 3+ closed days using national and weekly closures only.

## URLs and entries (`src/sections/holidays/entries.ts`)
- 104 pages, each in English and Hindi (`/hi/...`), alternates reciprocal:
  - `/bank-holidays/` (hub), `/bank-holidays/{month}/` ×12 (no year in the path, per spec; year is in title and H1), `/bank-holidays/{state}/` ×36, `/is-bank-open-today/`, `/stock-market-holidays/`, `/working-days-calculator/` (calc, section `calc`).
- Keyword ownership: hub owns "bank holidays 2027"; months own "bank holidays {month} 2027"; states own "bank holidays 2027 {state}" with "is bank open today in {state}" as a secondary; today page owns "is bank open today"; calculator owns "bank working days calculator".
- ICS: `/ics/bank-holidays-{state}.ics` (36 static files from `src/pages/ics/bank-holidays-[state].ics.ts`). Covers Dec 2026 to Dec 2027. DTSTAMP is pinned so the output is reproducible. Google Calendar links point at the same ICS URL.

## Content
- Prose is data-driven, with `pick()` variants per paragraph. No claim about a branch's opening hours or a city's offices beyond what the data says.
- Hindi is written in everyday words; capitals are shown in Latin script inside Hindi text.

## Calculator
- `calc/working-days.logic.ts`: validates missing, bad, reversed, and over-10-year inputs. Result counts total, closed, working, listed. A regional date inside the range triggers a branch-check note when a state is chosen.
- Island: `calc/WorkingDays.tsx` (Preact, `client:visible`), date inputs and state select, `aria-live` result.

## Tests
- `tests/holidays/logic.test.ts`, `ics.test.ts`, `calc.test.ts`, `entries.test.ts`: 46 tests, all passing.

## Build
- `npx astro build` passes: 104 pages + 36 ICS files.
- `scripts/seo-lint.ts` is not on this branch yet, so `npm run build` cannot run the full lint. Similarity was checked by a local script, see OPEN_ITEMS.
