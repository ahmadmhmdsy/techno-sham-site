#!/usr/bin/env node
/* Builds the project pages from data/projects.json and data/releases.json.
   node scripts/build.mjs           -> pages from the releases.json already in the repo
   node scripts/build.mjs --fetch   -> asks GitHub for each repo's latest release first (used by the daily Action)
   No packages needed: Node 20 or newer. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://ahmadmhmdsy.github.io/techno-sham-site/';
const V = '17'; // bump to make browsers load new CSS/JS
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/projects.json'), 'utf8'));
const relPath = path.join(ROOT, 'data/releases.json');
let rel = fs.existsSync(relPath) ? JSON.parse(fs.readFileSync(relPath, 'utf8')) : { repos: {} };

/* ---------- 1. latest releases ---------- */
async function fetchReleases() {
  const repos = [...new Set(data.projects.filter(p => p.repo && p.assets).map(p => p.repo))];
  const headers = { 'Accept': 'application/vnd.github+json', 'User-Agent': 'techno-sham-site-build' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const out = {};
  for (const r of repos) {
    const res = await fetch(`https://api.github.com/repos/${data.owner}/${r}/releases/latest`, { headers });
    if (res.status === 404) { out[r] = null; continue; }          // no full release yet
    if (!res.ok) { out[r] = rel.repos?.[r] ?? null; console.warn(r, res.status, 'kept old data'); continue; }
    const j = await res.json();
    out[r] = { tag: j.tag_name, date: (j.published_at || '').slice(0, 10), page: j.html_url,
      assets: j.assets.map(a => ({ name: a.name, size: a.size, url: a.browser_download_url })) };
  }
  rel = { generated: new Date().toISOString(), source: 'GitHub API, latest full release of each repo', repos: out };
  fs.writeFileSync(relPath, JSON.stringify(rel, null, 1) + '\n');
}

/* ---------- 2. helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* one element, Arabic inside, English in data-en (content.js swaps them) */
const B = (tag, o, attrs = '') => `<${tag}${attrs ? ' ' + attrs : ''} data-en="${esc(esc(o.en))}">${esc(o.ar)}</${tag}>`;
const BH = (tag, ar, en, attrs = '') => `<${tag}${attrs ? ' ' + attrs : ''} data-en="${esc(en)}">${ar}</${tag}>`;
const fmtDate = (d, l) => { if (!d) return ''; try { return new Intl.DateTimeFormat(l === 'ar' ? 'ar-IQ' : 'en-GB', { dateStyle: 'long', numberingSystem: 'latn' }).format(new Date(d + 'T12:00:00Z')); } catch { return d; } };
const fmtSize = (b, l) => { const mb = b / 1e6; const n = mb >= 10 ? Math.round(mb) : mb.toFixed(1); return l === 'ar' ? `${n} ميغابايت` : `${n} MB`; };
function pick(release, spec) {
  if (!release) return null;
  const re = new RegExp(spec.match, 'i'), av = spec.avoid ? new RegExp(spec.avoid, 'i') : null;
  let list = release.assets.filter(a => re.test(a.name) && !(av && av.test(a.name)));
  if (spec.prefer) list.sort((a, b) => (b.name.toLowerCase().includes(spec.prefer) ? 1 : 0) - (a.name.toLowerCase().includes(spec.prefer) ? 1 : 0));
  return list[0] || null;
}
const STATUS = {
  released: { ar: 'متاح', en: 'Available' },
  early: { ar: 'نسخة مبكرة', en: 'Early version' },
  test: { ar: 'نسخة اختبار', en: 'Test version' },
  progress: { ar: 'قيد التطوير', en: 'In progress' },
  demo: { ar: 'تجربة في المتصفح', en: 'Try it in the browser' },
  template: { ar: 'قالب يعمل، جرّبه الآن', en: 'Working template, try it now' },
  live: { ar: 'عرض حي يعمل · التطبيق قيد التطوير', en: 'Working live demo · app in development' },
  soon: { ar: 'قريباً', en: 'Coming soon' }
};
const GROUPS = [
  ['product', { ar: 'منتجات نجهّزها لعملك', en: 'Products we set up for your business' }],
  ['app', { ar: 'تطبيقات تنزّلها الآن', en: 'Apps you can download' }],
  ['progress', { ar: 'قيد التطوير', en: 'In progress' }],
  ['model', { ar: 'نماذج عربية صغيرة تجرّبها في المتصفح', en: 'Small Arabic models to try in your browser' }]
];
const ICON_FALLBACK = '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#2EC4B6" stroke-width="2"><rect x="9" y="9" width="22" height="22" rx="2"/><rect x="9" y="9" width="22" height="22" rx="2" transform="rotate(45 20 20)"/></g></svg>';
/* local icons are written for project pages (two levels down); the list page is one level down */
const icon = (p, up = '../../') => p.icon ? `<img src="${esc(p.icon.startsWith('../../') ? up + p.icon.slice(6) : p.icon)}" alt="" width="64" height="64" loading="lazy">` : ICON_FALLBACK;

function head({ base, titleAr, titleEn, descAr, url }) {
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl" data-title-ar="${esc(titleAr)}" data-title-en="${esc(titleEn)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titleAr)}</title>
<meta name="description" content="${esc(descAr)}">
<meta name="theme-color" content="#0A1424">
<meta name="color-scheme" content="dark">
<style>html{background:#0A1424;color:#F2F5F9}</style>
<script>document.documentElement.classList.add('js')</script>
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="شام للتقنية · Techno-Sham">
<meta property="og:locale" content="ar_IQ"><meta property="og:locale:alternate" content="en_US">
<meta property="og:title" content="${esc(titleAr)}">
<meta property="og:description" content="${esc(descAr)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${SITE}assets/img/og.png">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=Reem+Kufi:wght@500;700&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet" media="print" onload="this.media='all'">
<noscript><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&family=Reem+Kufi:wght@500;700&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet"></noscript>
<link rel="stylesheet" href="${base}assets/css/site.css?v=${V}">
<link rel="stylesheet" href="${base}assets/css/projects.css?v=${V}">
</head>
<body id="top" class="pp" data-base="${base}">
${BH('a', 'انتقل إلى المحتوى', 'Skip to content', 'class="ts-btn skiplink" href="#main"')}
<svg id="ring" class="still" viewBox="-500 -500 1000 1000" aria-hidden="true"></svg>
`;
}
const foot = base => `
<footer class="foot"><div class="wrap footrow">
${BH('span', '© 2026 شام للتقنية · مواقع وتطبيقات، تُبنى في العراق', '© 2026 Techno-Sham · Websites and apps, built in Iraq')}
${BH('a', 'العودة إلى الصفحة الرئيسية', 'Back to the home page', `href="${base}"`)}
</div></footer>
<script src="${base}assets/js/content.js?v=${V}"></script>
<script src="${base}assets/js/projects.js?v=${V}"></script>
</body>
</html>
`;

/* ---------- 3. one project page ---------- */
function downloadBlock(p) {
  if (!p.assets) return '';
  const r = rel.repos?.[p.repo] ?? null;
  const all = `https://github.com/${data.owner}/${p.repo}/releases`;
  const first = r && pick(r, p.assets[0]);
  if (!r || !first) {
    return `<section class="dl plate" aria-labelledby="dlh"><span class="ticks"><i></i><i></i><i></i><i></i></span>
${B('h2', { ar: 'التنزيل', en: 'Download' }, 'id="dlh"')}
${B('p', { ar: 'لا توجد نسخة للتنزيل بعد. يظهر زر التنزيل هنا وحده حين تصدر أول نسخة.', en: 'There is no version to download yet. The Download button appears here by itself once the first version is out.' })}
<div class="acts">${BH('a', 'تابع المشروع على GitHub', 'Follow it on GitHub', `class="ts-btn" href="https://github.com/${data.owner}/${p.repo}" rel="noopener"`)}</div>
</section>`;
  }
  const btns = p.assets.map((s, i) => { const a = pick(r, s); if (!a) return '';
    return `<a class="ts-btn${i === 0 ? ' wa' : ''}" href="${esc(a.url)}" data-os="${p.platform}" data-en="${esc('<bdi>' + esc(s.label.en) + '</bdi> · <bdi>' + fmtSize(a.size, 'en') + '</bdi>')}"><bdi>${esc(s.label.ar)}</bdi> · <bdi>${fmtSize(a.size, 'ar')}</bdi></a>`; }).join('');
  const warn = p.status === 'test' ? B('p', { ar: 'هذه نسخة اختبار، وقد تجد فيها أخطاء.', en: 'This is a test version, and it may still have bugs.' }, 'class="warn"')
    : p.status === 'early' ? B('p', { ar: 'هذه نسخة مبكرة، وما زال العمل عليها مستمراً.', en: 'This is an early version, and work on it continues.' }, 'class="warn"') : '';
  return `<section class="dl plate" aria-labelledby="dlh"><span class="ticks"><i></i><i></i><i></i><i></i></span>
${B('h2', { ar: 'التنزيل', en: 'Download' }, 'id="dlh"')}
<p class="ver"><bdi class="meas">${esc(r.tag)}</bdi> · ${BH('bdi', esc(fmtDate(r.date, 'ar')), esc(fmtDate(r.date, 'en')))}</p>
${warn}
<p class="osnote" hidden data-platform="${p.platform}"></p>
<div class="acts">${btns}${BH('a', 'كل النسخ', 'All versions', `class="ts-btn" href="${all}" rel="noopener"`)}</div>
${installHelp(p.platform)}
</section>`;
}
function installHelp(pl) {
  if (pl === 'android') return `<details class="help">${BH('summary', 'كيف أثبّته؟', 'How do I install it?')}<ol>
${B('li', { ar: 'اضغط زر التنزيل وانتظر حتى يكتمل الملف.', en: 'Tap the Download button and wait for the file to finish.' })}
${B('li', { ar: 'افتح الملف. إن سألك الهاتف، اسمح للمتصفح بتثبيت التطبيقات غير المعروفة.', en: 'Open the file. If your phone asks, allow your browser to install unknown apps.' })}
${B('li', { ar: 'قد ينبّهك Google Play Protect لأن التطبيق ليس من المتجر. اختر «التثبيت على أي حال» إن كنت قد نزّلته من هذه الصفحة.', en: 'Google Play Protect may warn you because the app is not from the store. Choose "Install anyway" if you downloaded it from this page.' })}
</ol></details>`;
  if (pl === 'windows') return `<details class="help">${BH('summary', 'كيف أثبّته؟', 'How do I install it?')}<ol>
${B('li', { ar: 'نزّل المثبّت وافتحه.', en: 'Download the installer and open it.' })}
${B('li', { ar: 'قد يظهر تنبيه «Windows protected your PC» لأن المثبّت غير موقّع بعد. اضغط «More info» ثم «Run anyway».', en: 'Windows may show "Windows protected your PC" because the installer is not signed yet. Click "More info", then "Run anyway".' })}
</ol></details>`;
  return '';
}
function shotsBlock(p, id = 'galh') {
  if (!p.shots) return '';
  const wide = p.platform === 'windows';
  const cap = (i, l) => p.shotNames?.[i] ? p.shotNames[i][l] : null;
  const set = (list, l, cls) => `<div class="shots ${wide ? 'wide' : ''} ${cls}" role="list">${list.map((u, i) => `<figure role="listitem" class="${wide ? 'dev-lap' : 'dev-phone'} shot"><img src="${esc(u)}" alt="${esc(cap(i, l) || (l === 'ar' ? `لقطة شاشة ${i + 1} من ${p.name.ar}` : `Screenshot ${i + 1} of ${p.name.en}`))}" loading="lazy" decoding="async">${cap(i, l) ? `<figcaption>${esc(cap(i, l))}</figcaption>` : ''}</figure>`).join('')}</div>`;
  /* a local screenshot that isn't in the repo yet is left out, so a page never shows a broken image */
  const have = u => !u.startsWith('../../') || fs.existsSync(path.join(ROOT, u.slice(6)));
  const ar = p.shots.ar.filter(have), en = (p.shots.en || p.shots.ar).filter(have);
  if (!ar.length) return '';
  /* one wide picture after the phone screens, such as a store's desk beside the customer's phone */
  const W = p.shotWide && have(p.shotWide.ar) ? p.shotWide : null;
  const wideSet = l => `<div class="shots wide only-${l}" role="list"><figure role="listitem" class="dev-lap shot"><img src="${esc(W[l] || W.ar)}" alt="${esc(W.name[l])}" loading="lazy" decoding="async"><figcaption>${esc(W.name[l])}</figcaption></figure></div>`;
  return `<section class="gal" aria-labelledby="${id}">${B('h2', p.shotsTitle || { ar: 'لقطات من التطبيق', en: 'Screens from the app' }, `id="${id}"`)}${p.shotsNote ? B('p', p.shotsNote, 'class="note"') : ''}
${ar === en ? set(ar, 'ar', '') : set(ar, 'ar', 'only-ar') + set(en, 'en', 'only-en')}${W ? wideSet('ar') + wideSet('en') : ''}</section>`;
}
/* a second gallery on the same page, such as design drawings under the real screens */
function looksBlock(p) {
  if (!p.looks) return '';
  return shotsBlock({ ...p, shots: p.looks.shots, shotNames: p.looks.names, shotsTitle: p.looks.title, shotsNote: p.looks.note, shotWide: null }, 'looksh');
}
function screensBlock(p) {
  if (!p.screens) return '';
  const S = p.screens, src = (set, l) => `${S.dir}${set.id}-${set.noTheme ? '' : 'light-'}${l}-x10.jpg`;
  const seg = (k, opts) => `<div class="seg" role="group" data-k="${k}">${opts.map(([v, lab], i) => `<button type="button" data-v="${v}" aria-pressed="${i === 0}"${lab.ar ? ` data-en="${esc(esc(lab.en))}"` : ''}>${esc(lab.ar || lab)}</button>`).join('')}</div>`;
  return `<section class="scr" aria-labelledby="scrh" data-dir="${esc(S.dir)}">${B('h2', { ar: 'شاشات من اختبارات التطبيق', en: 'Screens from the app\'s tests' }, 'id="scrh"')}
${B('p', { ar: 'لقطات من اختبارات واجهة التطبيق لمتجرين تجريبيين ببيانات تجريبية. المربعات مكان صور المنتجات لأن المتجر التجريبي بلا صور.', en: 'Captures from the app\'s interface tests for two sample stores with sample data. The empty boxes stand in for product photos, since the sample stores have none.' }, 'class="note"')}
<div class="scrbar">
${seg('l', [['ar', 'العربية'], ['ckb', 'کوردی'], ['en', 'English']])}
${seg('t', [['light', { ar: 'فاتح', en: 'Light' }], ['dark', { ar: 'داكن', en: 'Dark' }]])}
${seg('s', [['x10', { ar: 'خط عادي', en: 'Normal text' }], ['x20', { ar: 'خط كبير', en: 'Large text' }]])}
</div>
<div class="shots" role="list">${S.sets.map(set => `<figure role="listitem" class="dev-phone shot tall" data-set="${set.id}"${set.noTheme ? ' data-notheme' : ''}><img src="${esc(src(set, 'ar'))}" alt="${esc(set.name.ar)}" data-alt-en="${esc(set.name.en)}" loading="lazy" decoding="async">${B('figcaption', set.name)}</figure>`).join('')}</div>
</section>`;
}
function demoBlock(p) {
  if (!p.demo) return '';
  return `<section class="demo plate${p.demoPhone ? ' phone' : ''}" aria-labelledby="demoh"><span class="ticks"><i></i><i></i><i></i><i></i></span>
${B('h2', { ar: 'جرّبه الآن', en: 'Try it now' }, 'id="demoh"')}
${B('p', p.demoNote || { ar: 'يعمل العرض داخل متصفحك. اضغط الزر ليبدأ التحميل.', en: 'The demo runs inside your browser. Press the button to start loading it.' }, 'class="note"')}
<div class="frame" data-src="${esc(p.demo)}" data-title="${esc(p.name.en)}"></div>
<div class="acts">${BH('button', 'شغّل العرض هنا', 'Run the demo here', 'class="ts-btn wa" type="button" data-run')}${BH('a', 'افتحه في صفحة كاملة', 'Open it full screen', `class="ts-btn" ${demoHref(p.demo)} target="_blank" rel="noopener"`)}</div>
</section>`;
}
function listBlock(items, title, id, tag = 'ul') {
  if (!items?.length) return '';
  return `<section aria-labelledby="${id}">${B('h2', title, `id="${id}"`)}<${tag} class="points${tag === 'ol' ? ' how' : ''}">${items.map(x => B('li', x)).join('')}</${tag}></section>`;
}
function askBlock(p, base) {
  const wa = data.whatsapp && p.askMsg ? `https://wa.me/${data.whatsapp}?text=` : '';
  return `<div class="plate ask"><span class="ticks"><i></i><i></i><i></i><i></i></span>${B('p', p.askLine || { ar: 'تريد تطبيقاً أو موقعاً مثله لعملك؟', en: 'Want an app or a site like this for your business?' })}
<div class="acts">${wa ? `<a class="ts-btn wa" href="${wa}${encodeURIComponent(p.askMsg.ar)}" data-en="${esc(esc(p.askBtn.en))}" data-href-en="${wa}${encodeURIComponent(p.askMsg.en)}" target="_blank" rel="noopener">${esc(p.askBtn.ar)}</a>` : ''}
${BH('a', 'اطلب مشروعك', 'Start a project', `class="ts-btn" href="${base}#start"`)}</div></div>`;
}
function projectPage(p, i, list) {
  const base = '../../', url = `${SITE}projects/${p.id}/`;
  const links = [
    p.site && BH('a', 'صفحة التطبيق', 'App website', `href="${esc(p.site)}" rel="noopener"`),
    p.repo && BH('a', 'الشيفرة المصدرية على GitHub', 'Source code on GitHub', `href="https://github.com/${data.owner}/${esc(p.repo)}" rel="noopener"`),
    p.hf && BH('a', 'النموذج على Hugging Face', 'The model on Hugging Face', `href="${esc(p.hf)}" rel="noopener"`)
  ].filter(Boolean).map(a => `<li>${a}</li>`).join('');
  const prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
  return head({ base, titleAr: `${p.name.ar} · شام للتقنية`, titleEn: `${p.name.en} · Techno-Sham`, descAr: p.line.ar, url }) + `
<main id="main" class="wrap pmain">
<nav class="crumbs" aria-label="مسار الصفحة" data-label-en="Breadcrumb">${BH('a', 'الرئيسية', 'Home', `href="${base}"`)} <i></i> ${BH('a', 'كل الأعمال', 'All our work', 'href="../"')}</nav>
<header class="phead">
<div class="picon">${icon(p)}</div>
<div><p class="badge s-${p.status}">${B('span', STATUS[p.status])}</p>
${B('h1', p.name, 'class="disp"')}
${B('p', p.line, 'class="lead"')}</div>
</header>
<div class="pgrid">
<div class="pcol">
${demoBlock(p)}
${shotsBlock(p)}
${screensBlock(p)}
${looksBlock(p)}
<section aria-labelledby="whath">${B('h2', { ar: 'ما يقدّمه', en: 'What it does' }, 'id="whath"')}
<ul class="points">${p.points.map(x => B('li', x)).join('')}</ul>
${p.requires ? `<p class="req"><b>${BH('span', 'يحتاج:', 'Needs:')}</b> ${B('span', p.requires)}</p>` : ''}
${links ? `<ul class="links">${links}</ul>` : ''}
</section>
${listBlock(p.how, { ar: 'كيف يعمل', en: 'How it works' }, 'howh', 'ol')}
${listBlock(p.tailor, { ar: 'ما نجهّزه لعملك', en: 'What we set up for your business' }, 'tailh')}
</div>
<aside class="pside">${downloadBlock(p)}
${askBlock(p, base)}
</aside>
</div>
<nav class="pnav" aria-label="مشاريع أخرى" data-label-en="Other projects">
<a href="../${prev.id}/" rel="prev"><span class="meas" aria-hidden="true">←</span> ${B('span', prev.name)}</a>
<a href="../${next.id}/" rel="next">${B('span', next.name)} <span class="meas" aria-hidden="true">→</span></a>
</nav>
</main>` + foot(base);
}

/* ---------- 4. the list of all projects ---------- */
function indexPage() {
  const base = '../', url = `${SITE}projects/`;
  const row = p => { const r = p.repo ? rel.repos?.[p.repo] : null;
    const meta = r && p.assets ? `<span class="meas">${esc(r.tag)}</span>` : '';
    return `<li class="prow"><a href="${p.id}/"><span class="picon sm">${icon(p, '../')}</span><span class="ptxt">${B('b', p.name)}${B('span', p.line)}</span><span class="pmeta">${B('span', STATUS[p.status], `class="badge s-${p.status}"`)}${meta}</span></a></li>`; };
  const groups = GROUPS.map(([g, title]) => { const ps = data.projects.filter(p => p.group === g); if (!ps.length) return '';
    return `<section aria-labelledby="g-${g}">${B('h2', title, `id="g-${g}"`)}<ul class="plist">${ps.map(row).join('')}</ul></section>`; }).join('\n');
  const lab = `<section aria-labelledby="g-lab">${B('h2', { ar: 'المختبر: أدوات للمطوّرين', en: 'The lab: tools for developers' }, 'id="g-lab"')}
${B('p', { ar: 'مشاريع مفتوحة المصدر نبني بها ونجرّب. كل واحد يفتح على GitHub.', en: 'Open-source projects we build with and test ideas in. Each one opens on GitHub.' }, 'class="sub"')}
<ul class="lab">${data.lab.map(x => `<li><a href="https://github.com/${data.owner}/${esc(x.repo)}" rel="noopener"><b>${esc(x.name)}</b></a> ${B('span', x.line)}${x.demo ? ' ' + BH('a', 'جرّب العرض', 'Try the demo', `class="demo-l" href="${esc(x.demo)}" rel="noopener"`) : ''}</li>`).join('')}</ul></section>`;
  return head({ base, titleAr: 'كل أعمالنا · شام للتقنية', titleEn: 'All our work · Techno-Sham', descAr: 'تطبيقات أندرويد وويندوز ونماذج عربية صغيرة بناها استوديو شام للتقنية، مع روابط التنزيل والتجربة.', url }) + `
<main id="main" class="wrap pmain">
<nav class="crumbs" aria-label="مسار الصفحة" data-label-en="Breadcrumb">${BH('a', 'الرئيسية', 'Home', `href="${base}"`)}</nav>
<header class="ihead">${B('h1', { ar: 'كل أعمالنا', en: 'All our work' }, 'class="disp"')}
${B('p', { ar: 'منتجات نجهّزها لعملك، وتطبيقات تنزّلها وتجرّبها، ونماذج تجرّبها في متصفحك، وأدوات مفتوحة المصدر. أزرار التنزيل تجلب آخر إصدار كامل، ونحدّثها كل يوم.', en: 'Products we set up for your business, apps to download and try, models to try in your browser, and open-source tools. Download buttons fetch the latest full release and are updated daily.' }, 'class="lead"')}</header>
${groups}
${lab}
</main>` + foot(base);
}

/* our own demos open in the language of the page they were opened from */
function demoHref(u) {
  if (!u.startsWith('../')) return `href="${esc(u)}"`;
  const q = u.includes('?') ? '&' : '?';
  return `href="${esc(u + q + 'lang=ar')}" data-href-en="${esc(u + q + 'lang=en')}"`;
}

/* ---------- 5. write ---------- */
if (process.argv.includes('--fetch')) await fetchReleases();
const list = data.projects;
fs.mkdirSync(path.join(ROOT, 'projects'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'projects/index.html'), indexPage());
list.forEach((p, i) => { const d = path.join(ROOT, 'projects', p.id); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, 'index.html'), projectPage(p, i, list)); });
/* the pages search engines should know about; demos of made-up businesses stay out */
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'projects/', ...list.map(p => `projects/${p.id}/`)].map(u => `<url><loc>${esc(SITE + u)}</loc></url>`).join('\n')}\n</urlset>\n`);
/* a small summary the home page reads for its project links */
fs.writeFileSync(path.join(ROOT, 'data/summary.json'), JSON.stringify(list.map(p => { const r = p.repo ? rel.repos?.[p.repo] : null, a = r && p.assets ? pick(r, p.assets[0]) : null;
  return { id: p.id, tag: a ? r.tag : null, url: a ? a.url : null }; }), null, 1) + '\n');
console.log(`built ${list.length} project pages and the index (${rel.generated || 'no date'})`);
