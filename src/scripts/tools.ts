/* Browser-only file tools: image compress / resize / convert, PDF merge / split, photos to PDF, CSV <-> XLSX.
 * Files never leave the device. pdf-lib and fflate are loaded only when a tool needs them. */
const root = document.getElementById('tool');
if (root) {
  const kind = root.dataset.kind || '';
  const hi = root.dataset.lang === 'hi';
  const L = (en: string, h: string) => (hi ? h : en);
  const $ = <T extends HTMLElement = HTMLElement>(sel: string) => root.querySelector(sel) as T;
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
  const kb = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
  const base = (name: string) => name.replace(/\.[^.]+$/, '');

  let files: File[] = [];
  const list = $('#t-list'), out = $('#t-out'), msg = $('#t-msg'), go = $<HTMLButtonElement>('#t-go');
  const input = $<HTMLInputElement>('#t-file');
  const say = (t: string, err = false) => { msg.textContent = t; msg.className = 'small' + (err ? ' err' : ''); };
  const urls: string[] = [];
  const blobUrl = (b: Blob) => { const u = URL.createObjectURL(b); urls.push(u); return u; };

  /* ---------- file list (with order buttons for merge / photos to PDF) ---------- */
  const ordered = kind === 'pdf-merge' || kind === 'img-to-pdf';
  function renderList() {
    list.innerHTML = '';
    files.forEach((f, i) => {
      const li = document.createElement('li');
      const n = document.createElement('span'); n.className = 'tl-n'; n.textContent = `${f.name} · ${kb(f.size)}`;
      li.append(n);
      const btn = (label: string, fn: () => void, aria: string) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'linkish'; b.textContent = label; b.setAttribute('aria-label', aria); b.addEventListener('click', fn); li.append(b); };
      if (ordered) {
        if (i > 0) btn('↑', () => { [files[i - 1], files[i]] = [files[i], files[i - 1]]; renderList(); }, L('Move up', 'ऊपर करें'));
        if (i < files.length - 1) btn('↓', () => { [files[i + 1], files[i]] = [files[i], files[i + 1]]; renderList(); }, L('Move down', 'नीचे करें'));
      }
      btn(L('Remove', 'हटाएं'), () => { files.splice(i, 1); renderList(); afterFiles(); }, `${L('Remove', 'हटाएं')} ${f.name}`);
      list.append(li);
    });
    go.disabled = files.length === 0 || (kind === 'pdf-merge' && files.length < 2);
  }
  const single = kind === 'pdf-split' || kind === 'csv-to-xlsx' || kind === 'xlsx-to-csv';
  const MAX_FILES = 40, MAX_BYTES = 250 * 1048576;
  input.addEventListener('change', async () => {
    const add = Array.from(input.files ?? []); input.value = '';
    files = single ? add.slice(0, 1) : [...files, ...add].slice(0, MAX_FILES);
    if (files.reduce((s, f) => s + f.size, 0) > MAX_BYTES) { files = []; say(L('These files are too large for the browser (over 250 MB in total).', 'ये फ़ाइलें ब्राउज़र के लिए बहुत बड़ी हैं (कुल 250 MB से ज़्यादा)।'), true); }
    else say('');
    out.innerHTML = ''; renderList(); afterFiles();
  });
  const drop = $('#t-drop');
  ['dragover', 'dragenter'].forEach((e) => drop.addEventListener(e, (ev) => { ev.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((e) => drop.addEventListener(e, () => drop.classList.remove('over')));
  drop.addEventListener('drop', (ev) => { ev.preventDefault(); const dt = (ev as DragEvent).dataTransfer; if (dt?.files.length) { const d = new DataTransfer(); Array.from(dt.files).forEach((f) => d.items.add(f)); input.files = d.files; input.dispatchEvent(new Event('change')); } });

  /* ---------- results ---------- */
  function addResult(name: string, blob: Blob, note = '') {
    const li = document.createElement('li');
    const a = document.createElement('a'); a.href = blobUrl(blob); a.download = name; a.className = 'btn sm'; a.textContent = `${L('Download', 'डाउनलोड')} ${name}`;
    const s = document.createElement('span'); s.className = 'small muted'; s.textContent = ` ${kb(blob.size)}${note ? ' · ' + note : ''}`;
    li.append(a, s); out.append(li);
  }
  const results: { name: string; blob: Blob }[] = [];
  async function zipAll() {
    const { zipSync } = await import('fflate');
    const data: Record<string, Uint8Array> = {};
    for (const r of results) { let n = r.name, k = 1; while (data[n]) n = r.name.replace(/(\.[^.]+)$/, `-${k++}$1`); data[n] = new Uint8Array(await r.blob.arrayBuffer()); }
    return new Blob([zipSync(data, { level: 0 })], { type: 'application/zip' });
  }
  async function finish() {
    if (results.length > 1) {
      const z = document.createElement('button'); z.type = 'button'; z.className = 'btn sec sm'; z.textContent = L('Download all as zip', 'सब zip में डाउनलोड करें');
      z.addEventListener('click', async () => { z.disabled = true; const b = await zipAll(); const a = document.createElement('a'); a.href = blobUrl(b); a.download = 'bhavnama-files.zip'; a.click(); z.disabled = false; });
      const li = document.createElement('li'); li.append(z); out.append(li);
    }
  }
  const run = async (fn: () => Promise<void>) => {
    go.disabled = true; out.innerHTML = ''; results.length = 0; urls.splice(0).forEach((u) => URL.revokeObjectURL(u));
    say(L('Working…', 'काम हो रहा है…'));
    try { await fn(); await finish(); say(results.length ? L('Done. Your files are ready below.', 'हो गया। आपकी फ़ाइलें नीचे तैयार हैं।') : ''); }
    catch (e) { console.error(e); say(L('Something went wrong with this file. Check that it is a valid, unprotected file and try again.', 'इस फ़ाइल में कुछ गड़बड़ हुई। देखें कि फ़ाइल सही और बिना पासवर्ड की है, फिर दोबारा कोशिश करें।'), true); }
    finally { go.disabled = files.length === 0; }
  };
  const push = (name: string, blob: Blob, note = '') => { results.push({ name, blob }); addResult(name, blob, note); };

  /* ---------- image helpers ---------- */
  const MIME: Record<string, string> = { jpeg: 'image/jpeg', jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  async function decode(f: File): Promise<ImageBitmap | HTMLImageElement> {
    try { return await createImageBitmap(f); } catch { /* fall back to <img> */ }
    return await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('decode')); i.src = blobUrl(f); });
  }
  async function encode(f: File, w: number | null, h: number | null, mime: string, q: number): Promise<{ blob: Blob; w: number; h: number }> {
    const img = await decode(f);
    const sw = (img as any).width as number, sh = (img as any).height as number;
    const tw = Math.max(1, Math.round(w ?? sw)), th = Math.max(1, Math.round(h ?? sh));
    const c = document.createElement('canvas'); c.width = tw; c.height = th;
    const ctx = c.getContext('2d')!;
    if (mime === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, tw, th); }
    ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img as CanvasImageSource, 0, 0, tw, th);
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, mime, q));
    if (!blob) throw new Error('encode');
    if (blob.type !== mime) throw new Error('format not supported by this browser');
    return { blob, w: tw, h: th };
  }
  const val = (id: string) => ($<HTMLInputElement | HTMLSelectElement>(id)).value;
  const num = (id: string) => { const v = parseFloat(val(id)); return isFinite(v) && v > 0 ? v : null; };

  /* ---------- tool wiring ---------- */
  function afterFiles() { /* split tool reads the page count */
    if (kind === 'pdf-split' && files[0]) {
      import('pdf-lib').then(async ({ PDFDocument }) => {
        try { const d = await PDFDocument.load(await files[0].arrayBuffer(), { ignoreEncryption: false }); $('#t-pages').textContent = L(`This PDF has ${d.getPageCount()} pages.`, `इस PDF में ${d.getPageCount()} पेज हैं।`); }
        catch { $('#t-pages').textContent = L('Could not read this PDF. It may be password protected.', 'यह PDF पढ़ी नहीं जा सकी। हो सकता है उस पर पासवर्ड हो।'); }
      });
    }
    if ((kind === 'csv-to-xlsx' || kind === 'xlsx-to-csv') && files[0]) preview();
  }
  const slider = root.querySelector<HTMLInputElement>('#t-q'); const qv = root.querySelector('#t-qv');
  slider?.addEventListener('input', () => { if (qv) qv.textContent = slider.value; });
  root.querySelector<HTMLSelectElement>('#t-mode')?.addEventListener('change', () => {
    const m = val('#t-mode'); root.querySelectorAll<HTMLElement>('[data-mode]').forEach((e) => { e.hidden = e.dataset.mode !== m; });
  });
  root.querySelector('#t-w')?.addEventListener('input', () => keepRatio('w'));
  root.querySelector('#t-h')?.addEventListener('input', () => keepRatio('h'));
  let ratio: number | null = null;
  async function keepRatio(from: 'w' | 'h') {
    if (kind !== 'img-resize' || !$<HTMLInputElement>('#t-lock')?.checked || !files[0]) return;
    if (ratio == null) { try { const i = await decode(files[0]); ratio = (i as any).width / (i as any).height; } catch { return; } }
    const w = $<HTMLInputElement>('#t-w'), h = $<HTMLInputElement>('#t-h');
    if (from === 'w' && w.value) h.value = String(Math.round(parseFloat(w.value) / ratio!)); if (from === 'h' && h.value) w.value = String(Math.round(parseFloat(h.value) * ratio!));
  }
  input.addEventListener('change', () => { ratio = null; });

  go.addEventListener('click', () => run(async () => {
    if (kind === 'img-compress') {
      const q = parseInt(val('#t-q'), 10) / 100, mw = num('#t-maxw'); const mime = MIME[val('#t-fmt')];
      for (const f of files) {
        const img = await decode(f); const sw = (img as any).width as number, sh = (img as any).height as number;
        const k = mw && sw > mw ? mw / sw : 1;
        const r = await encode(f, sw * k, sh * k, mime, q);
        push(`${base(f.name)}-compressed.${EXT[mime]}`, r.blob, `${kb(f.size)} → ${kb(r.blob.size)}${r.blob.size >= f.size ? ' · ' + L('not smaller: lower the quality', 'छोटी नहीं हुई: क्वालिटी घटाएं') : ''}`);
      }
    } else if (kind === 'img-resize') {
      const mode = val('#t-mode'); const mime = val('#t-fmt') === 'same' ? null : MIME[val('#t-fmt')];
      for (const f of files) {
        const img = await decode(f); const sw = (img as any).width as number, sh = (img as any).height as number;
        let w: number, h: number;
        if (mode === 'pct') { const p = (num('#t-pct') ?? 100) / 100; w = sw * p; h = sh * p; }
        else {
          const iw = num('#t-w'), ih = num('#t-h'); if (!iw && !ih) throw new Error('size');
          if ($<HTMLInputElement>('#t-lock').checked) { const k = iw ? iw / sw : ih! / sh; w = sw * k; h = sh * k; } else { w = iw ?? sw; h = ih ?? sh; }
        }
        const m = mime ?? (MIME[(f.type.split('/')[1] || '').toLowerCase()] ?? 'image/jpeg');
        const r = await encode(f, w, h, m, 0.92);
        push(`${base(f.name)}-${r.w}x${r.h}.${EXT[m]}`, r.blob, `${sw}×${sh} → ${r.w}×${r.h}`);
      }
    } else if (kind === 'img-convert') {
      const mime = MIME[val('#t-fmt')], q = parseInt(val('#t-q'), 10) / 100;
      for (const f of files) { const r = await encode(f, null, null, mime, q); push(`${base(f.name)}.${EXT[mime]}`, r.blob, `${kb(f.size)} → ${kb(r.blob.size)}`); }
    } else if (kind === 'pdf-merge') {
      const { PDFDocument } = await import('pdf-lib'); const merged = await PDFDocument.create();
      for (const f of files) { const d = await PDFDocument.load(await f.arrayBuffer()); (await merged.copyPages(d, d.getPageIndices())).forEach((p) => merged.addPage(p)); }
      push('merged.pdf', new Blob([await merged.save()], { type: 'application/pdf' }), L(`${merged.getPageCount()} pages`, `${merged.getPageCount()} पेज`));
    } else if (kind === 'pdf-split') {
      const { PDFDocument } = await import('pdf-lib'); const src = await PDFDocument.load(await files[0].arrayBuffer()); const n = src.getPageCount();
      const name = base(files[0].name);
      if (val('#t-mode') === 'each') {
        for (let i = 0; i < n; i++) { const d = await PDFDocument.create(); (await d.copyPages(src, [i])).forEach((p) => d.addPage(p)); push(`${name}-page-${i + 1}.pdf`, new Blob([await d.save()], { type: 'application/pdf' })); }
      } else {
        const idx: number[] = [];
        for (const part of val('#t-range').split(',')) {
          const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/); if (!m) throw new Error('range');
          const a = +m[1], b = m[2] ? +m[2] : a; if (a < 1 || b > n || a > b) throw new Error('range');
          for (let p = a; p <= b; p++) idx.push(p - 1);
        }
        if (!idx.length) throw new Error('range');
        const d = await PDFDocument.create(); (await d.copyPages(src, idx)).forEach((p) => d.addPage(p));
        push(`${name}-selected.pdf`, new Blob([await d.save()], { type: 'application/pdf' }), L(`${idx.length} pages`, `${idx.length} पेज`));
      }
    } else if (kind === 'img-to-pdf') {
      const { PDFDocument } = await import('pdf-lib'); const doc = await PDFDocument.create(); const a4 = val('#t-page') === 'a4';
      for (const f of files) {
        let bytes: Uint8Array; let png = false;
        if (f.type === 'image/jpeg') bytes = new Uint8Array(await f.arrayBuffer());
        else { const r = await encode(f, null, null, 'image/png', 1); bytes = new Uint8Array(await r.blob.arrayBuffer()); png = true; }
        const im = png ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        if (a4) {
          const W = 595.28, H = 841.89, M = 28; const k = Math.min((W - 2 * M) / im.width, (H - 2 * M) / im.height, 1 * 10);
          const w = im.width * k, h = im.height * k; const pg = doc.addPage([W, H]); pg.drawImage(im, { x: (W - w) / 2, y: (H - h) / 2, width: w, height: h });
        } else { const pg = doc.addPage([im.width, im.height]); pg.drawImage(im, { x: 0, y: 0, width: im.width, height: im.height }); }
      }
      push('photos.pdf', new Blob([await doc.save()], { type: 'application/pdf' }), L(`${doc.getPageCount()} pages`, `${doc.getPageCount()} पेज`));
    } else if (kind === 'csv-to-xlsx') {
      const rows = parseCsv(await readText(files[0]), val('#t-sep'));
      push(`${base(files[0].name)}.xlsx`, await toXlsx(rows), L(`${rows.length} rows`, `${rows.length} पंक्तियां`));
    } else if (kind === 'xlsx-to-csv') {
      const rows = await fromXlsx(files[0]); const sep = val('#t-sep') === 'tab' ? '\t' : val('#t-sep') === 'semi' ? ';' : ',';
      const csv = '\ufeff' + rows.map((r) => r.map((c) => (/[",;\t\r\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c)).join(sep)).join('\r\n');
      push(`${base(files[0].name)}.csv`, new Blob([csv], { type: 'text/csv;charset=utf-8' }), L(`${rows.length} rows`, `${rows.length} पंक्तियां`));
    }
  }));

  /* ---------- CSV / XLSX ---------- */
  async function readText(f: File) { const b = new Uint8Array(await f.arrayBuffer()); return new TextDecoder('utf-8').decode(b).replace(/^\ufeff/, ''); }
  function detectSep(t: string) { const head = t.split(/\r?\n/).slice(0, 5).join('\n'); const c = (ch: string) => (head.match(new RegExp(ch === '\t' ? '\t' : `\\${ch}`, 'g')) || []).length; const m = { ',': c(','), ';': c(';'), '\t': c('\t') }; return (Object.keys(m) as (keyof typeof m)[]).sort((a, b) => m[b] - m[a])[0]; }
  function parseCsv(t: string, sepSel: string): string[][] {
    const sep = sepSel === 'tab' ? '\t' : sepSel === 'semi' ? ';' : sepSel === 'comma' ? ',' : detectSep(t);
    const rows: string[][] = []; let row: string[] = [], cell = '', q = false;
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (q) { if (ch === '"') { if (t[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
      else if (ch === '"' && cell === '') q = true;
      else if (ch === sep) { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cell); cell = ''; rows.push(row); row = []; }
      else cell += ch;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((c) => c !== ''));
  }
  const colName = (i: number) => { let s = ''; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + ((i - 1) % 26)) + s; return s; };
  const xesc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  async function toXlsx(rows: string[][]): Promise<Blob> {
    const { zipSync, strToU8 } = await import('fflate');
    const isNum = (c: string) => /^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(c.trim()) && c.trim() !== '' && c.trim().replace(/[-.]/g, '').length <= 15;
    const sheet = rows.map((r, ri) => `<row r="${ri + 1}">` + r.map((c, ci) => {
      const ref = colName(ci) + (ri + 1);
      return c === '' ? '' : isNum(c) ? `<c r="${ref}"><v>${c.trim()}</v></c>` : `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xesc(c)}</t></is></c>`;
    }).join('') + '</row>').join('');
    const files: Record<string, Uint8Array> = {
      '[Content_Types].xml': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'),
      '_rels/.rels': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'),
      'xl/workbook.xml': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>'),
      'xl/_rels/workbook.xml.rels': strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'),
      'xl/worksheets/sheet1.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${sheet}</sheetData></worksheet>`),
    };
    return new Blob([zipSync(files, { level: 6 })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  async function fromXlsx(f: File): Promise<string[][]> {
    const { unzipSync, strFromU8 } = await import('fflate');
    const z = unzipSync(new Uint8Array(await f.arrayBuffer()));
    const dom = (n: string) => new DOMParser().parseFromString(strFromU8(z[n]), 'application/xml');
    if (!z['xl/workbook.xml']) throw new Error('not xlsx');
    const wb = dom('xl/workbook.xml'); const rels = z['xl/_rels/workbook.xml.rels'] ? dom('xl/_rels/workbook.xml.rels') : null;
    const first = wb.getElementsByTagName('sheet')[0]; const rid = first?.getAttribute('r:id') ?? first?.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
    let target = 'worksheets/sheet1.xml';
    if (rels && rid) for (const r of Array.from(rels.getElementsByTagName('Relationship'))) if (r.getAttribute('Id') === rid) target = r.getAttribute('Target') || target;
    const path = target.startsWith('/') ? target.slice(1) : 'xl/' + target.replace(/^\.\//, '');
    if (!z[path]) throw new Error('sheet');
    const shared: string[] = [];
    if (z['xl/sharedStrings.xml']) for (const si of Array.from(dom('xl/sharedStrings.xml').getElementsByTagName('si'))) shared.push(Array.from(si.getElementsByTagName('t')).map((t) => t.textContent ?? '').join(''));
    const rows: string[][] = [];
    for (const r of Array.from(dom(path).getElementsByTagName('row'))) {
      const row: string[] = [];
      for (const c of Array.from(r.getElementsByTagName('c'))) {
        const ref = c.getAttribute('r') || ''; const col = (ref.match(/^[A-Z]+/) || [''])[0]; let ci = 0; for (const ch of col) ci = ci * 26 + ch.charCodeAt(0) - 64; ci--;
        const t = c.getAttribute('t'); const v = c.getElementsByTagName('v')[0]?.textContent ?? '';
        let txt = v;
        if (t === 's') txt = shared[+v] ?? ''; else if (t === 'inlineStr') txt = Array.from(c.getElementsByTagName('t')).map((x) => x.textContent ?? '').join(''); else if (t === 'b') txt = v === '1' ? 'TRUE' : 'FALSE';
        if (ci >= 0) { while (row.length < ci) row.push(''); row[ci] = txt; }
      }
      rows.push(row);
    }
    while (rows.length && rows[rows.length - 1].every((c) => c === '')) rows.pop();
    return rows;
  }
  async function preview() {
    const box = $('#t-prev'); box.innerHTML = '';
    try {
      const rows = kind === 'csv-to-xlsx' ? parseCsv(await readText(files[0]), val('#t-sep')) : await fromXlsx(files[0]);
      if (kind === 'csv-to-xlsx' && val('#t-sep') === 'auto') { const t = await readText(files[0]); $<HTMLElement>('#t-sepnote').textContent = L('Detected separator: ', 'पहचाना गया चिह्न: ') + ({ ',': L('comma', 'कॉमा'), ';': L('semicolon', 'सेमीकोलन'), '\t': L('tab', 'टैब') } as any)[detectSep(t)]; }
      const t = document.createElement('table'); t.className = 'tl-prev';
      rows.slice(0, 6).forEach((r) => { const tr = document.createElement('tr'); r.slice(0, 8).forEach((c) => { const td = document.createElement('td'); td.textContent = c; tr.append(td); }); t.append(tr); });
      box.append(t); const p = document.createElement('p'); p.className = 'small muted'; p.textContent = L(`${rows.length} rows found. First rows shown.`, `${rows.length} पंक्तियां मिलीं। पहली कुछ पंक्तियां दिख रही हैं।`); box.append(p);
    } catch { box.textContent = L('Could not read this file.', 'यह फ़ाइल पढ़ी नहीं जा सकी।'); }
  }
  root.querySelector('#t-sep')?.addEventListener('change', () => { if (files[0]) preview(); });
  renderList();
}
