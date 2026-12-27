/* Follow modal: opens once, after ~35 seconds of active time on the site (counted across pages in this tab session).
   Never opens while the visitor is typing, while another dialog is open, or when they dismissed it recently. */
const dlg = document.querySelector<HTMLDialogElement>('[data-follow]');
const KEY = 'bn_follow_until', SECS = 'bn_active_secs';
const DAY = 86400000, THRESHOLD = 35;
const store = (() => { try { return window.localStorage; } catch { return null; } })();
const sess = (() => { try { return window.sessionStorage; } catch { return null; } })();
const snoozed = () => Number(store?.getItem(KEY) ?? 0) > Date.now();
const snooze = (days: number) => { try { store?.setItem(KEY, String(Date.now() + days * DAY)); } catch { /* private mode */ } };

if (dlg && !snoozed()) {
  let secs = Number(sess?.getItem(SECS) ?? 0);
  const busy = () => {
    const a = document.activeElement as HTMLElement | null;
    const typing = !!a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable);
    return typing || !!document.querySelector('dialog[open]');
  };
  const timer = window.setInterval(() => {
    if (document.visibilityState !== 'visible') return; // only count time the page is actually on screen
    secs += 1; try { sess?.setItem(SECS, String(secs)); } catch { /* ignore */ }
    if (secs >= THRESHOLD && !busy()) { window.clearInterval(timer); dlg.showModal(); }
  }, 1000);
  dlg.querySelectorAll('[data-follow-close]').forEach((b) => b.addEventListener('click', () => dlg.close()));
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.querySelectorAll('[data-follow-link]').forEach((a) => a.addEventListener('click', () => { snooze(180); dlg.close(); }));
  dlg.addEventListener('close', () => { if (!snoozed()) snooze(14); }); // Esc, backdrop, Close and Not now all land here
}
