/* Shared helper: save a pending alert on the Worker, then send the visitor to Telegram to confirm with Start. */
export async function createAlert(root: HTMLElement, payload: Record<string, unknown>, msg: HTMLElement, hi: boolean, btn?: HTMLButtonElement): Promise<void> {
  const L = (en: string, h: string) => (hi ? h : en);
  const api = root.dataset.api || '', bot = root.dataset.bot || '';
  const arr = new Uint8Array(12); crypto.getRandomValues(arr);
  const code = Array.from(arr, (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 20);
  if (btn) btn.disabled = true; msg.textContent = L('Saving…', 'सेव हो रहा है…');
  try {
    const r = await fetch(`${api}/api/alert`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, ...payload }) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error('save failed');
    const link = `https://t.me/${bot}?start=${code}`;
    msg.innerHTML = '';
    const a = document.createElement('a'); a.href = link; a.target = '_blank'; a.rel = 'noopener'; a.className = 'btn sm'; a.textContent = L('Open Telegram and press Start', 'Telegram खोलें और Start दबाएं');
    msg.append(document.createTextNode(L('Almost done. ', 'बस एक कदम बाकी। ')), a);
    window.open(link, '_blank', 'noopener');
  } catch { msg.textContent = L('Could not save the alert. Please try again in a minute.', 'अलर्ट सेव नहीं हो पाया। एक मिनट बाद दोबारा कोशिश करें।'); }
  finally { if (btn) btn.disabled = false; }
}
