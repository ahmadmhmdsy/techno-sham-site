/* Techno-Sham app kit: language, money, WhatsApp links and accessible sheets. */
window.Kit = (() => {
  const qs = new URLSearchParams(location.search);
  let L = qs.get('lang') || (() => { try { return localStorage.getItem('kit-lang'); } catch (e) { return null; } })() || 'ar';
  const subs = [];
  const t = o => (o && typeof o === 'object') ? (o[L] ?? o.ar) : (o ?? '');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = (n, cur) => { const s = Math.round(n).toLocaleString('en-US'); return L === 'ar' ? `${s} ${cur?.ar || 'د.ع'}` : `${cur?.en || 'IQD'} ${s}`; };
  const wa = (num, text) => `https://wa.me/${String(num || '').replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
  function setLang(l) { L = l; try { localStorage.setItem('kit-lang', l); } catch (e) {} document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; subs.forEach(f => f(l)); }
  /* a sheet is a modal dialog: focus moves in, Escape and the backdrop close it, focus goes back */
  let last = null;
  function open(sheet) { last = document.activeElement; sheet.hidden = false;
    sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('role', 'dialog'); document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => { sheet.classList.add('on'); (sheet.querySelector('[autofocus]') || sheet.querySelector('button,input,select,textarea,a'))?.focus({ preventScroll: true }); }); }
  /* back: where focus goes after closing; by default the control that opened the sheet, if it is still on the page */
  function close(sheet, back) { sheet.classList.remove('on'); document.body.style.overflow = ''; setTimeout(() => { if (!sheet.classList.contains('on')) sheet.hidden = true; }, 220);
    const to = back || (last && last.isConnected ? last : null); to && to.focus && to.focus({ preventScroll: true }); }
  /* Arabic counts: 1 طلب واحد, 2 طلبان, 3-10 طلبات, 11+ طلباً */
  const count = (n, w) => L === 'ar' ? (n === 1 ? `${w.one}` : n === 2 ? w.two : n <= 10 ? `${n} ${w.few}` : `${n} ${w.many}`) : `${n} ${n === 1 ? w.en1 : w.en}`;
  document.addEventListener('keydown', e => { const s = document.querySelector('.sheet.on'); if (!s) return;
    if (e.key === 'Escape') { e.preventDefault(); close(s); }
    if (e.key === 'Tab') { const f = [...s.querySelectorAll('button:not([disabled]),input,select,textarea,a[href]')].filter(x => x.offsetParent); if (!f.length) return;
      const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  document.addEventListener('click', e => { if (e.target.classList?.contains('sheet')) close(e.target); const c = e.target.closest('[data-close]'); if (c) close(c.closest('.sheet')); });
  const phoneOk = p => /^(\+?964|0)?7\d{9}$/.test(String(p).replace(/[\s-]/g, ''));
  return { get L() { return L; }, t, esc, money, wa, setLang, onLang: f => subs.push(f), open, close, count, phoneOk, init() { try { if (window.top !== window) document.documentElement.classList.add('framed'); } catch (e) { document.documentElement.classList.add('framed'); } setLang(L); } };
})();
