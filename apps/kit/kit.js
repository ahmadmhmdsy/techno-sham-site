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
  function open(sheet) { last = document.activeElement; sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('on'));
    sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('role', 'dialog');
    document.body.style.overflow = 'hidden'; (sheet.querySelector('[autofocus]') || sheet.querySelector('button,input,select,textarea,a'))?.focus(); }
  function close(sheet) { sheet.classList.remove('on'); document.body.style.overflow = ''; setTimeout(() => { sheet.hidden = true; }, 220); last && last.focus && last.focus(); }
  document.addEventListener('keydown', e => { const s = document.querySelector('.sheet.on'); if (!s) return;
    if (e.key === 'Escape') { e.preventDefault(); close(s); }
    if (e.key === 'Tab') { const f = [...s.querySelectorAll('button:not([disabled]),input,select,textarea,a[href]')].filter(x => x.offsetParent); if (!f.length) return;
      const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
  document.addEventListener('click', e => { if (e.target.classList?.contains('sheet')) close(e.target); const c = e.target.closest('[data-close]'); if (c) close(c.closest('.sheet')); });
  const phoneOk = p => /^(\+?964|0)?7\d{9}$/.test(String(p).replace(/[\s-]/g, ''));
  return { get L() { return L; }, t, esc, money, wa, setLang, onLang: f => subs.push(f), open, close, phoneOk, init() { setLang(L); } };
})();
