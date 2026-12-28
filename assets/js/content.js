/* Techno-Sham site: content, language switch, devices and app screens.
   EDIT HERE: the SITE block, the projects, services and steps. See README.md. */
window.SITE = {
  // WhatsApp number in international form, digits only, e.g. '9647701234567'.
  // While it is empty, the WhatsApp buttons read "Write your request" and scroll to the brief builder.
  whatsapp: '9647841703018',
  // shown in the contact block and footer
  phone: '+964 784 170 3018',
  email: 'techno.sham.co@gmail.com',
  city: { ar: '', en: '' }
};
window.TS = (() => {
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  let RM = mq.matches;
  let L = 'ar';
  try { L = localStorage.getItem('ts-lang') || 'ar'; } catch (e) {}
  /* a link can open the site in a language, as the shop demo's link back does */
  { const q = new URLSearchParams(location.search).get('lang'); if (q === 'ar' || q === 'en') { L = q; try { localStorage.setItem('ts-lang', q); } catch (e) {} } }
  const subs = [];
  const t = o => (o && typeof o === 'object') ? (o[L] ?? o.en) : o;

  const logo = `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#2EC4B6" stroke-width="2.4"><rect x="9" y="9" width="22" height="22" rx="2"/><rect x="9" y="9" width="22" height="22" rx="2" transform="rotate(45 20 20)"/></g><circle cx="20" cy="20" r="4.5" fill="#F4B942"/></svg>`;

  const name = { ar: 'شام للتقنية', en: 'Techno-Sham' };
  const tagline = { ar: 'مواقع وتطبيقات، تُبنى في العراق', en: 'Websites and apps, built in Iraq' };
  const wa = { ar: 'راسلنا على واتساب', en: 'Message us on WhatsApp' };
  const waNone = { ar: 'اكتب طلبك', en: 'Write your request' };

  // The projects in the "Our work" chapter and on the stars, in this order. Full details live in data/projects.json.
  // shot: a screenshot (one address, or one per language). page: the project's own page under projects/.
  const G = 'https://ahmadmhmdsy.github.io/';
  const projects = [
    { id: 'menu', kind: 'mobile', page: 'menu', cta: { ar: 'جرّب القائمة', en: 'Try the menu' }, name: { ar: 'قائمة مطعم تستقبل الطلبات', en: 'A menu that takes orders' },
      line: { ar: 'يطلب الزبون من هاتفه، فيصل الطلب كاملاً بأسعاره إلى واتساب المطعم.', en: 'Customers order from their phones, and the whole order lands in the restaurant\u2019s WhatsApp.' },
      tag: { ar: 'قالب ويب يعمل · مطعم وهمي للعرض', en: 'Working web template · made-up restaurant' },
      shot: { ar: 'assets/work/menu-ar.jpg', en: 'assets/work/menu-en.jpg' } },
    { id: 'clinic', kind: 'mobile', page: 'clinic', cta: { ar: 'جرّب الحجز', en: 'Try the booking' }, name: { ar: 'حجز موعد في العيادة', en: 'Clinic booking' },
      line: { ar: 'يختار المريض الطبيب والوقت المتاح، وتؤكد العيادة الموعد على واتساب.', en: 'Patients pick a doctor and an open time, and the clinic confirms on WhatsApp.' },
      tag: { ar: 'قالب ويب يعمل · عيادة وهمية للعرض', en: 'Working web template · made-up clinic' },
      shot: { ar: 'assets/work/clinic-ar.jpg', en: 'assets/work/clinic-en.jpg' } },
    { id: 'shop', kind: 'mobile', page: 'shop', cta: { ar: 'تفاصيل المتجر', en: 'About the shop app' }, name: { ar: 'تطبيق متجر', en: 'Shop app' },
      try: { href: 'apps/shop/', ar: 'جرّب العرض الحي', en: 'Try the live demo' },
      line: { ar: 'يطلب الزبون دون حساب ويدفع عند الاستلام، ويؤكد متجرك الطلب من لوحته.', en: 'Customers order without an account and pay on delivery, and your store confirms from its desk.' },
      tag: { ar: 'تطبيق أندرويد قيد التطوير · عرض حي يعمل في المتصفح لمتجر وهمي', en: 'Android app in development · working live demo of a made-up store' },
      shot: { ar: 'assets/work/shop/demo-home-ar.jpg', en: 'assets/work/shop/demo-home-en.jpg' } },
    { id: 'sirrak', kind: 'android', page: 'sirrak', name: { ar: 'سِرّك', en: 'Sirrak' },
      line: { ar: 'مساعد ذكي بالعربية يعمل دون إنترنت، ولا يرفع شيئاً من بياناتك.', en: 'An Arabic AI assistant that works offline and uploads nothing.' },
      tag: { ar: 'تطبيق أندرويد · ذكاء اصطناعي على الجهاز', en: 'Android app · on-device AI' },
      shot: G + 'sirrak/assets/screenshots/01-home-ar.png' },
    { id: 'sabeel', kind: 'android', page: 'sabeel', name: { ar: 'سبيل', en: 'Sabeel' },
      line: { ar: 'عدّاد خطوات ومتتبّع للمشي والجري، دون إنترنت ودون إعلانات.', en: 'A step counter and walk tracker, with no internet and no ads.' },
      tag: { ar: 'تطبيق أندرويد · مشي وجري', en: 'Android app · walking and running' },
      shot: { ar: G + 'sabeel-steps/assets/screenshots/home-ar.png', en: G + 'sabeel-steps/assets/screenshots/home-en.png' } },
    { id: 'sigha', kind: 'android', page: 'sigha', name: { ar: 'صيغة', en: 'Sigha' },
      line: { ar: 'يحوّل ملفاتك على هاتفك نفسه، فلا تغادر مستنداتك الخاصة جهازك.', en: 'Converts files on the phone itself, so private documents never leave it.' },
      tag: { ar: 'تطبيق أندرويد · أدوات ملفات', en: 'Android app · file tools' },
      shot: { ar: G + 'sigha/assets/shots/sigha-home-arabic.png', en: G + 'sigha/assets/shots/sigha-home-english.png' } },
    { id: 'sada', kind: 'web', page: 'sada', name: { ar: 'صدى', en: 'Sada' },
      line: { ar: 'يحوّل الكلام العربي إلى نص على حاسوبك، دون إنترنت.', en: 'Turns Arabic speech into text on your computer, offline.' },
      tag: { ar: 'برنامج ويندوز · من الكلام إلى النص', en: 'Windows app · speech to text' },
      shot: G + 'sada/assets/sada-main.png' },
  ];


  const services = [
    { n: { ar: 'موقع تعريفي لشركتك', en: 'A company website' }, d: { ar: 'صفحات سريعة بالعربية والإنجليزية، مهيّأة للظهور في البحث وتعمل على الهاتف.', en: 'Fast pages in Arabic and English, built to be found in search and to work on phones.' } },
    { n: { ar: 'متجر يستقبل الطلبات', en: 'A store that takes orders' }, d: { ar: 'منتجاتك وأسعارك، والطلب يصلك على واتساب أو في لوحة التحكم.', en: 'Your products and prices, with orders landing in WhatsApp or a dashboard.' } },
    { n: { ar: 'تطبيق أندرويد وآيفون', en: 'Android and iPhone apps' }, d: { ar: 'تطبيقات عربية تُقرأ من اليمين إلى اليسار في كل شاشة.', en: 'Arabic apps that read right to left on every screen.' } },
    { n: { ar: 'ذكاء اصطناعي بالعربية', en: 'Arabic AI features' }, d: { ar: 'تشكيل النص العربي، واستخراج النص من الصور، ومساعد يعمل على الجهاز.', en: 'Arabic diacritics (tashkeel), text from photos, and an assistant that runs on the device.' } },
    { n: { ar: 'لوحة تحكم لعملك', en: 'A dashboard for your business' }, d: { ar: 'الطلبات والمواعيد والمخزون في مكان واحد.', en: 'Orders, bookings and stock in one place.' } }
  ];

  // The four stages shown in "How we work". Edit here.
  const steps = [
    { n: { ar: 'نرسم', en: 'We sketch' }, d: { ar: 'كل شاشة بأبعادها قبل أي لون، تراها وتعدّلها.', en: 'Every screen, measured, before any color. You see it and change it.' } },
    { n: { ar: 'نصمّم', en: 'We design' }, d: { ar: 'اللون والخط العربي يملآن الرسم.', en: 'Color and Arabic type fill the drawing.' } },
    { n: { ar: 'نبرمج', en: 'We code' }, d: { ar: 'كل قطعة تصبح شيفرة حقيقية، ونرسل لك نسخاً تجرّبها على هاتفك.', en: 'Each part becomes real code, with builds you try on your phone.' } },
    { n: { ar: 'نسلّم ونتابع', en: 'We ship and stay' }, d: { ar: 'ننشره على المتجر أو الإنترنت، ونبقى معك بعد الإطلاق.', en: 'We launch it on the store or the web, and stay after launch.' } }
  ];


  // Promises and questions on the home page. Keep each promise to something we already do. Edit here.
  const promises = [
    { n: { ar: 'ترى قبل أن نبني', en: 'You see it before we build' }, d: { ar: 'نرسم كل شاشة بأبعادها وتوافق عليها قبل أن نبرمج.', en: 'We draw every screen to size, and you approve it before we code.' } },
    { n: { ar: 'تجرّب أثناء العمل', en: 'You try it as we go' }, d: { ar: 'نرسل لك نسخاً تجرّبها على هاتفك قبل التسليم.', en: 'We send you builds to try on your phone before handover.' } },
    { n: { ar: 'العربية أولاً', en: 'Arabic first' }, d: { ar: 'كل شاشة تُقرأ من اليمين إلى اليسار منذ الرسم الأول، لا ترجمة تُضاف في النهاية.', en: 'Every screen reads right to left from the first sketch, not a translation added at the end.' } },
    { n: { ar: 'نبقى بعد الإطلاق', en: 'We stay after launch' }, d: { ar: 'ننشر العمل على المتجر أو الإنترنت، ونبقى معك بعده.', en: 'We launch it on the store or the web, and stay with you after.' } }
  ];
  const faq = [
    { q: { ar: 'كم يكلّف الموقع أو التطبيق؟', en: 'How much does a site or app cost?' },
      a: { ar: 'يعتمد السعر على حجم العمل: عدد الصفحات أو الشاشات، واللغات، وهل تحتاج لوحة تحكم. صف مشروعك في الأسفل، ونرد عليك بخطة ونطاق سعر قبل أي عمل.', en: 'The price depends on the size of the work: how many pages or screens, which languages, and whether you need a dashboard. Describe your project below, and we reply with a plan and a price range before any work.' } },
    { q: { ar: 'كم يستغرق العمل؟', en: 'How long does it take?' },
      a: { ar: 'يعتمد على الحجم أيضاً. حين نتفق على ما نبنيه، نعطيك موعداً لكل مرحلة من المراحل الأربع.', en: 'That also depends on the size. Once we agree on what to build, we give you a date for each of the four stages.' } },
    { q: { ar: 'هل أحتاج إلى شراء استضافة أو اسم نطاق؟', en: 'Do I need to buy hosting or a domain name?' },
      a: { ar: 'تحتاج إلى استضافة. كلفتها قليلة للموقع الصغير، ونختارها ونجهّزها معك. اسم النطاق الخاص (مثل yourname.com) اختياري، ويُدفع سنوياً لجهة التسجيل.', en: 'You need hosting. A small site costs little to host, and we choose and set it up with you. A domain of your own (like yourname.com) is optional and is paid yearly to the registrar.' } },
    { q: { ar: 'هل يُنشر التطبيق على Google Play؟', en: 'Will the app be on Google Play?' },
      a: { ar: 'نعم، باسمك وفي حسابك على Google Play. تأخذ Google رسماً قدره 25 دولاراً مرة واحدة لفتح الحساب. وإن كان الحساب شخصياً وجديداً، تطلب Google أن يجرّب التطبيق 12 شخصاً على الأقل مدة 14 يوماً متواصلة قبل نشره للجميع، فنحسب ذلك في الموعد. ويمكن أيضاً تثبيت التطبيق مباشرة من ملف APK.', en: 'Yes, under your name and in your own Google Play account. Google charges a one-time $25 fee to open the account. If it is a new personal account, Google also wants at least 12 people to test the app for 14 days in a row before it goes public, so we plan for that in the schedule. The app can also be installed directly from an APK file.' } },
    { q: { ar: 'كيف تصلني الطلبات والمواعيد؟', en: 'How do orders and bookings reach me?' },
      a: { ar: 'على واتساب مباشرة، كما في قائمة المطعم وحجز العيادة، أو في لوحة تحكم حين يكبر عملك.', en: 'Straight to WhatsApp, as in the restaurant menu and clinic booking, or in a dashboard as your business grows.' } },
    { q: { ar: 'هل أستطيع تعديل الأسعار والمحتوى بنفسي؟', en: 'Can I change prices and content myself?' },
      a: { ar: 'نعم. في القوالب تكون الأسعار كلها في ملف واحد. وفي تطبيق المتجر، وهو قيد التطوير، ستعدّلها من لوحة التحكم. ونعدّلها لك إن أردت.', en: 'Yes. In the templates all prices sit in one file. In the shop app, still in development, you will change them in the dashboard. We can also change them for you.' } },
    { q: { ar: 'بأي لغات يكون العمل؟', en: 'Which languages do you build in?' },
      a: { ar: 'بالعربية والإنجليزية في كل مشروع نبنيه لعملائنا، ونضيف الكردية (السورانية) حين تحتاجها، كما في تطبيق المتجر.', en: 'Arabic and English in every client project, and Kurdish (Sorani) when you need it, as in the shop app.' } }
  ];

  const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function screen(id) {
    const ar = L === 'ar';
    const pj = projects.find(p => p.id === id);
    if (pj && pj.shot) return `<img src="${esc(t(pj.shot))}" alt="${esc(ar ? 'لقطة شاشة من ' + t(pj.name) : 'Screenshot of ' + t(pj.name))}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top" loading="lazy">`;
    switch (id) {
      case 'sirrak': return `<div class="sc-bar">${ar ? 'سِرّك' : 'Sirrak'}<small>${ar ? 'دون إنترنت' : 'offline'}</small></div>
        <div class="bub me">${ar ? 'لخّص لي هذه الرسالة' : 'Summarize this message for me'}</div>
        <div class="bub ai" style="animation-delay:.7s">${ar ? 'الموعد تأجّل إلى الأحد الساعة العاشرة.' : 'The meeting moved to Sunday at 10.'}</div>
        <div class="bub me" style="animation-delay:1.4s">${ar ? 'هل أُرسل شيء إلى الإنترنت؟' : 'Did anything go online?'}</div>
        <div class="bub ai" style="animation-delay:2.1s">${ar ? 'لا، كل شيء بقي على جهازك.' : 'No, it all stayed on your phone.'}</div>
        <div class="demo-tag">${ar ? 'شاشة توضيحية' : 'Illustrated screen'}</div>`;
      case 'sigha': return `<div class="sc-bar">${ar ? 'صيغة' : 'Sigha'}<small>${ar ? 'على الجهاز' : 'on device'}</small></div>
        <div class="sc-file"><span>${ar ? 'تقرير' : 'report'}.docx</span><span>PDF</span></div><div class="sc-prog"><b></b></div>
        <div class="sc-file"><span>${ar ? 'صورة' : 'photo'}.heic</span><span>JPG</span></div><div class="sc-prog"><b style="animation-delay:.9s"></b></div>
        <div class="sc-file"><span>${ar ? 'فاتورة' : 'invoice'}.png</span><span>PDF</span></div><div class="sc-prog"><b style="animation-delay:1.6s"></b></div>
        <div class="demo-tag">${ar ? 'لا يُرفع أي ملف · شاشة توضيحية' : 'Nothing is uploaded · illustrated screen'}</div>`;
      case 'bookera': return `<div class="sc-bar">BookEra<small>${ar ? 'ص 42' : 'p. 42'}</small></div>
        <div class="sc-page" dir="rtl">كان يا ما كان، في مدينةٍ قديمةٍ على ضفاف بردى، مكتبةٌ لا تنام. كلَّ ليلةٍ تفتح أبوابها لقارئٍ واحدٍ، وتهمس له بحكايةٍ لم تُكتب بعد…</div>
        <div class="demo-tag">${ar ? 'شاشة توضيحية' : 'Illustrated screen'}</div>`;
    }
    return '';
  }
  const scr = id => { const pj = projects.find(p => p.id === id); const nm = pj ? t(pj.name) : '';
    return `<div class="screen" dir="${L === 'ar' ? 'rtl' : 'ltr'}" role="img" aria-label="${esc(L === 'ar' ? 'شاشة من ' + nm : 'A screen from ' + nm)}">${screen(id)}</div>`; };
  const phone = id => `<div class="dev-phone" data-screen="${id}">${scr(id)}</div>`;
  const laptop = id => `<div class="dev-lap" data-screen="${id}"><div class="lid">${scr(id)}</div><div class="deck"></div></div>`;
  const device = p => p.kind === 'web' ? laptop(p.id) : phone(p.id);

  function apply() {
    document.documentElement.lang = L;
    document.documentElement.dir = L === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-en]').forEach(el => {
      if (!el.hasAttribute('data-ar')) el.setAttribute('data-ar', el.innerHTML);
      el.innerHTML = L === 'ar' ? el.getAttribute('data-ar') : el.getAttribute('data-en');
    });
    document.querySelectorAll('[data-screen]').forEach(el => {
      const s = el.querySelector('.screen'); if (s) s.outerHTML = scr(el.dataset.screen);
    });
    const de = document.documentElement.dataset; document.title = L === 'ar' ? (de.titleAr || 'شام للتقنية | مواقع وتطبيقات لعملك في العراق') : (de.titleEn || 'Techno-Sham | Websites and apps for your business in Iraq');
    document.querySelectorAll('[data-label-en]').forEach(el => {
      if (!el.hasAttribute('data-label-ar')) el.setAttribute('data-label-ar', el.getAttribute('aria-label') || '');
      el.setAttribute('aria-label', L === 'ar' ? el.getAttribute('data-label-ar') : el.getAttribute('data-label-en'));
    });
    const b = document.getElementById('tsLang'); if (b) { b.textContent = L === 'ar' ? 'EN' : 'ع'; b.lang = L === 'ar' ? 'en' : 'ar'; b.setAttribute('aria-label', L === 'ar' ? 'Switch to English' : 'التبديل إلى العربية'); }
    subs.forEach(f => { try { f(L); } catch (e) { console.error(e); } });
  }
  function setLang(l) { L = l; try { localStorage.setItem('ts-lang', l); } catch (e) {} apply(); }

  function nav(links = [], opts = {}) {
    const n = document.createElement('nav');
    n.className = 'ts-nav'; n.setAttribute('aria-label', 'القائمة الرئيسية'); n.setAttribute('data-label-en', 'Main menu');
    n.innerHTML = `<a class="ts-logo" href="${opts.home || '#top'}">${logo}<span data-en="Techno-Sham">شام للتقنية</span></a>
      <div class="ts-links">${links.map(([h, o]) => `<a href="${h}"${o.keep ? ' class="keep"' : ''} data-en="${o.en}">${o.ar}</a>`).join('')}</div>
      <button class="ts-btn ts-lang" id="tsLang" type="button">EN</button>
      ${opts.noWa ? '' : `<a class="ts-btn wa" id="navWa" href="${waLink('')}" data-en="WhatsApp">واتساب</a>`}`;
    const sk = document.querySelector('.skiplink'); sk ? sk.after(n) : document.body.prepend(n);
    n.querySelector('#tsLang').addEventListener('click', () => setLang(L === 'ar' ? 'en' : 'ar'));
  }

  function waLink(text) { const n = (window.SITE.whatsapp || '').replace(/\D/g, ''); return n ? `https://wa.me/${n}${text ? '?text=' + encodeURIComponent(text) : ''}` : '#start'; }
  mq.addEventListener && mq.addEventListener('change', e => { RM = e.matches; apply(); });
  return { get L() { return L; }, get RM() { return RM; }, t, logo, name, tagline, wa, waNone, projects, services, steps, promises, faq, screen, phone, laptop, device, apply, setLang, nav, waLink, esc, onLang: f => subs.push(f) };
})();
