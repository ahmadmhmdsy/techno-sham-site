/* Techno-Sham project pages: nav, language, the still ring, demos and a note when the visitor's device can't run the app. */
{
const base = document.body.dataset.base || '../';
TS.nav([[base + '#work', { ar: 'أعمالنا', en: 'Our work' }], [base + 'projects/', { ar: 'كل المشاريع', en: 'All projects' }], [base + '#svc', { ar: 'خدماتنا', en: 'Services' }], [base + '#start', { ar: 'اطلب مشروعك', en: 'Start a project', keep: true }]], { home: base });
const wa = document.getElementById('navWa'); if (wa) { wa.hidden = !SITE.whatsapp; if (!SITE.whatsapp) wa.href = base + '#start'; }

/* the same astrolabe ring as the home page, standing still */
const ring = document.getElementById('ring');
if (ring) { let s = '<g fill="none" stroke="#2EC4B6"><circle r="480" stroke-opacity=".35"/><circle r="462" stroke-opacity=".2"/><circle r="330" stroke-opacity=".18"/>';
  for (let d = 0; d < 360; d += 2) { const a = d * Math.PI / 180, l = d % 30 === 0 ? 24 : d % 10 === 0 ? 14 : 7; s += `<line x1="${Math.cos(a) * 480}" y1="${Math.sin(a) * 480}" x2="${Math.cos(a) * (480 - l)}" y2="${Math.sin(a) * (480 - l)}" stroke-opacity="${d % 30 === 0 ? .7 : .35}"/>`; }
  s += '</g><g fill="none" stroke="#F4B942" stroke-opacity=".45" stroke-width="1.5"><rect x="-150" y="-150" width="300" height="300"/><rect x="-150" y="-150" width="300" height="300" transform="rotate(45)"/></g>';
  ring.innerHTML = s; }

/* demos load only when asked, so a phone on mobile data doesn't pay for them */
document.addEventListener('click', e => { const b = e.target.closest('[data-run]'); if (!b) return;
  const f = b.closest('section').querySelector('.frame'); if (!f || f.querySelector('iframe')) return;
  const i = document.createElement('iframe'); const own = f.dataset.src.startsWith('../'); i.src = f.dataset.src + (own ? (f.dataset.src.includes('?') ? '&' : '?') + 'lang=' + TS.L : ''); i.title = f.dataset.title; i.loading = 'lazy';
  i.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-downloads allow-popups allow-popups-to-escape-sandbox');
  i.allow = 'clipboard-write'; f.appendChild(i); f.classList.add('on'); b.hidden = true; i.focus(); });

/* a short note when the app is for another kind of device */
const ua = navigator.userAgent, isAndroid = /Android/i.test(ua), isWin = /Windows/i.test(ua) && !isAndroid, isIOS = /iPhone|iPad|iPod/i.test(ua);
function osNote() { const n = document.querySelector('.osnote'); if (!n) return; const pl = n.dataset.platform, ar = TS.L === 'ar'; let t = '';
  if (pl === 'android' && !isAndroid) t = isIOS ? (ar ? 'هذا التطبيق لأندرويد فقط، ولا يعمل على آيفون.' : 'This app is for Android only, and does not run on iPhone.') : (ar ? 'هذا التطبيق لأندرويد. افتح هذه الصفحة على هاتفك لتنزيله هناك.' : 'This app is for Android. Open this page on your phone to download it there.');
  if (pl === 'windows' && !isWin) t = ar ? 'هذا البرنامج لويندوز. افتح هذه الصفحة على حاسوبك لتنزيله.' : 'This program is for Windows. Open this page on your computer to download it.';
  n.textContent = t; n.hidden = !t; }
/* buttons with a WhatsApp message in each language swap their address with the language */
function hrefs(L) { document.querySelectorAll('[data-href-en]').forEach(a => { if (!a.dataset.hrefAr) a.dataset.hrefAr = a.getAttribute('href'); a.setAttribute('href', L === 'ar' ? a.dataset.hrefAr : a.dataset.hrefEn); }); }
/* shop screens: pick language, light or dark, and text size */
const scr = document.querySelector('section.scr'); let scrLangPicked = false;
function scrShow() { if (!scr) return; const v = k => scr.querySelector(`[data-k="${k}"] [aria-pressed="true"]`).dataset.v;
  const l = v('l'), th = v('t'), sz = v('s');
  scr.querySelectorAll('figure[data-set]').forEach(f => { const img = f.querySelector('img');
    img.src = scr.dataset.dir + f.dataset.set + '-' + (f.hasAttribute('data-notheme') ? '' : th + '-') + l + '-' + sz + '.jpg';
    if (!img.dataset.altAr) img.dataset.altAr = img.alt; img.alt = TS.L === 'ar' ? img.dataset.altAr : img.dataset.altEn; }); }
function scrPick(k, val) { scr.querySelectorAll(`[data-k="${k}"] button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === val)); scrShow(); }
if (scr) {
  scr.addEventListener('click', e => { const b = e.target.closest('.seg button'); if (!b) return; const k = b.parentElement.dataset.k; if (k === 'l') scrLangPicked = true; scrPick(k, b.dataset.v); });
  TS.onLang(L => { if (!scrLangPicked) scrPick('l', L === 'ar' ? 'ar' : 'en'); else scrShow(); });
}
TS.onLang(osNote); TS.onLang(hrefs); TS.apply();
}
