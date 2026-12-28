/* Web demo of the shop app: a customer's phone and the store desk sharing one state in this browser.
   Nothing is sent anywhere. Wording follows the app (android/feature) and the admin (admin/lib/messages.ts). */
(() => {
  'use strict';
  const D = window.SHOP;
  const KEY = 'shop-demo-1';
  const $ = id => document.getElementById(id);
  const PATH = ['pending_confirmation', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];
  const TABS = { pending: ['pending_confirmation'], confirmed: ['confirmed'], preparing: ['preparing'], delivery: ['out_for_delivery'], closed: ['delivered', 'cancelled'] };
  const NEXT = { pending_confirmation: ['confirmed', 'cancelled'], confirmed: ['preparing', 'cancelled'], preparing: ['out_for_delivery', 'cancelled'], out_for_delivery: ['delivered'], delivered: [], cancelled: [] };

  const W = {
    ar: {
      title: 'عرض حي لتطبيق المتجر', about: 'نسخة ويب من تطبيق أندرويد. ما تكتبه يبقى في متصفحك ولا يُرسَل إلى أحد.',
      reset: 'ابدأ من جديد', lang: 'English', want: 'أريد هذا لمتجري', wantMsg: 'مرحباً، جرّبت عرض تطبيق المتجر على موقعكم، وأريد تطبيقاً مثله لمتجري.', site: 'موقع شام للتقنية', phone: 'هاتف الزبون', desk: 'لوحة المتجر', credits: 'مصادر الصور', newOne: 'جديد', atDesk: 'وصل الطلب إلى لوحة المتجر', openDesk: 'افتح اللوحة',
      steps: ['اختر منتجاً وأضفه إلى السلة', 'أكمل الطلب وأرسله', 'أكّد الطلب من لوحة المتجر', 'شاهد ما وصل إلى الزبون'],
      stepsDone: 'وصل التأكيد. جرّب التجهيز والتوصيل', stepOf: (a, b) => `الخطوة ${a} من ${b}`,
      home: 'الرئيسية', orders: 'طلباتي', cart: 'السلة', back: 'رجوع', seeAll: 'عرض الكل', cartN: n => `السلة، عدد القطع ${n}`,
      brand: 'الماركة: ', inStock: 'متوفر', cod: 'الدفع عند الاستلام', from: m => `التوصيل من ${m}`, freeOver: (m, g) => `توصيل مجاني في ${g} فوق ${m}`,
      freeGo: (m, g) => `أضف ${m} بعد للحصول على توصيل مجاني في ${g}`, freeOk: g => `طلبك يحصل على توصيل مجاني في ${g}`,
      tiers: 'أسعار الكميات', tier: (n, m) => `${n} فأكثر: ${m} للقطعة`, add: 'أضف إلى السلة', added: 'أُضيف إلى السلة', view: 'عرض السلة',
      more: 'زيادة الكمية', less: 'تقليل الكمية', remove: 'حذف', empty: 'سلتك فارغة', emptyBody: 'أضف ما يعجبك وسيبقى هنا حتى بعد إغلاق التطبيق.', browse: 'تصفّح المنتجات',
      sub: 'المجموع', later: 'تدفع نقداً عند الاستلام. تُضاف أجرة التوصيل عند إتمام الطلب.', checkout: 'إتمام الطلب', codNote: 'نتصل بك للتأكيد قبل الشحن.',
      who: 'المستلم', name: 'الاسم الكامل', mobile: 'رقم الموبايل', where: 'عنوان التوصيل', gov: 'المحافظة', pick: 'اختر المحافظة', area: 'المنطقة / الحي', address: 'العنوان', landmark: 'أقرب نقطة دالة', notes: 'ملاحظات للمتجر',
      sample: 'املأ ببيانات تجريبية', required: 'مطلوب', badPhone: 'اكتب رقم موبايل عراقياً، مثل 0780 000 0000', yourOrder: 'طلبك', delivery: 'التوصيل', free: 'مجاني', total: 'الإجمالي', pickGov: 'اختر المحافظة لإضافة أجرة التوصيل.', send: 'أرسل الطلب',
      received: 'تم استلام طلبك', orderNo: n => `رقم الطلب ${n}`, willCall: 'سيتصل بك المتجر لتأكيد الطلب.', where2: 'أين وصل طلبك', due: 'المبلغ عند الاستلام', backShop: 'العودة إلى المتجر',
      noOrders: 'لا توجد طلبات على هذا الهاتف بعد.', noOrdersBody: 'الطلبات التي تضعها من هذا الهاتف تظهر هنا، مع مكان كل طلب.', pushTitle: n => `الطلب رقم ${n}`,
      st: { pending_confirmation: 'بانتظار تأكيد المتجر', confirmed: 'تم التأكيد', preparing: 'قيد التجهيز', out_for_delivery: 'خرج للتوصيل', delivered: 'تم التسليم', cancelled: 'ملغى' },
      eta: ([a, b]) => b === 2 && a === 1 ? 'يصل خلال يوم أو يومين' : `يصل خلال ${a}–${b} ${b >= 3 ? 'أيام' : 'يوم'}`,
      d: { orders: 'الطلبات', next: 'أكّد الطلب التالي', tabs: { pending: 'بانتظار التأكيد', confirmed: 'مؤكدة', preparing: 'قيد التجهيز', delivery: 'التوصيل', closed: 'منتهية' },
        no: 'رقم', customer: 'الزبون', phone: 'الهاتف', place: 'المحافظة', total: 'المجموع', waiting: 'الانتظار', placed: 'وقت الطلب', status: 'الحالة',
        ago: m => m < 60 ? `${m} د` : `${Math.floor(m / 60)} س ${m % 60} د`, none: 'لا توجد طلبات هنا.', allOk: 'كل الطلبات مؤكَّدة', allOkHint: 'الطلب الذي ترسله من هاتف الزبون يظهر هنا فوراً.',
        back: 'العودة إلى الطلبات', area: 'المنطقة', address: 'العنوان', landmark: 'أقرب نقطة دالة', notes: 'ملاحظات الزبون', step: 'الخطوة التالية', closed: 'هذا الطلب مغلق.',
        items: 'المنتجات', qty: 'الكمية', unit: 'سعر القطعة', line: 'المبلغ', sub: 'المجموع الفرعي', delivery: 'التوصيل', log: 'سجل الطلب', you: 'موظف (أنت)', cust: 'الزبون', undo: 'تراجع', confirm: 'تأكيد',
        askDone: m => `تم التسليم واستلام ${m} من الزبون؟`, askCancel: 'نقل الطلب إلى «ملغى»؟', newToast: n => `وصل طلب جديد: ${n}`, open: 'افتح الطلب', moved: (n, s) => `الطلب ${n}: ${s}. وصل إشعار إلى الزبون`, seePhone: 'شاهد الهاتف',
        st: { pending_confirmation: 'بانتظار التأكيد', confirmed: 'مؤكد', preparing: 'قيد التجهيز', out_for_delivery: 'خرج للتوصيل', delivered: 'تم التسليم', cancelled: 'ملغى' },
        move: { confirmed: 'تأكيد الطلب', preparing: 'بدء التجهيز', out_for_delivery: 'إرسال للتوصيل', delivered: 'تم التسليم', cancelled: 'إلغاء الطلب' } },
    },
    en: {
      title: 'Shop app, live demo', about: 'A web version of the Android app. What you type stays in your browser and is sent to no one.',
      reset: 'Start over', lang: 'العربية', want: 'I want this for my shop', wantMsg: 'Hello, I tried the shop app demo on your site, and I want an app like it for my shop.', site: 'Techno-Sham website', phone: "Customer's phone", desk: 'Store desk', credits: 'Photo credits', newOne: 'New', atDesk: 'The order reached the store desk', openDesk: 'Open desk',
      steps: ['Pick a product and add it to the cart', 'Check out and place the order', 'Confirm it from the store desk', 'See what the customer gets'],
      stepsDone: 'Confirmed. Now try preparing and delivery', stepOf: (a, b) => `Step ${a} of ${b}`,
      home: 'Home', orders: 'My orders', cart: 'Cart', back: 'Back', seeAll: 'See all', cartN: n => `Cart, items: ${n}`,
      brand: 'Brand: ', inStock: 'In stock', cod: 'Cash on delivery', from: m => `Delivery from ${m}`, freeOver: (m, g) => `Free delivery in ${g} over ${m}`,
      freeGo: (m, g) => `Add ${m} more for free delivery in ${g}`, freeOk: g => `Your order gets free delivery in ${g}`,
      tiers: 'Quantity prices', tier: (n, m) => `${n} or more: ${m} each`, add: 'Add to cart', added: 'Added to cart', view: 'View cart',
      more: 'Increase quantity', less: 'Decrease quantity', remove: 'Remove', empty: 'Your cart is empty', emptyBody: 'Add something you like and it waits here, even after you close the app.', browse: 'Browse products',
      sub: 'Subtotal', later: 'Pay in cash when it arrives. Delivery is added at checkout.', checkout: 'Checkout', codNote: 'We call you to confirm before we ship.',
      who: 'Who receives it', name: 'Full name', mobile: 'Mobile number', where: 'Delivery address', gov: 'Governorate', pick: 'Choose a governorate', area: 'Area / district', address: 'Address', landmark: 'Nearest landmark', notes: 'Notes for the store',
      sample: 'Fill with sample details', required: 'Required', badPhone: 'Enter an Iraqi mobile number, like 0780 000 0000', yourOrder: 'Your order', delivery: 'Delivery', free: 'Free', total: 'Total', pickGov: 'Choose a governorate to add delivery.', send: 'Place order',
      received: 'Order received', orderNo: n => `Order number ${n}`, willCall: 'The store will call you to confirm.', where2: 'Where your order is', due: 'Pay on delivery', backShop: 'Back to the shop',
      noOrders: 'You have no orders on this phone yet.', noOrdersBody: 'Orders you place on this phone show here, with where each one is.', pushTitle: n => `Order number ${n}`,
      st: { pending_confirmation: 'Waiting for the store to confirm', confirmed: 'Confirmed', preparing: 'Being prepared', out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled' },
      eta: ([a, b]) => `Arrives in ${a}–${b} days`,
      d: { orders: 'Orders', next: 'Confirm next order', tabs: { pending: 'To confirm', confirmed: 'Confirmed', preparing: 'Preparing', delivery: 'Delivery', closed: 'Closed' },
        no: 'No.', customer: 'Customer', phone: 'Phone', place: 'Governorate', total: 'Total', waiting: 'Waiting', placed: 'Placed', status: 'Status',
        ago: m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`, none: 'No orders here.', allOk: 'All orders are confirmed', allOkHint: "An order placed on the customer's phone shows here at once.",
        back: 'Back to orders', area: 'Area', address: 'Address', landmark: 'Landmark', notes: 'Customer notes', step: 'Next step', closed: 'This order is closed.',
        items: 'Items', qty: 'Qty', unit: 'Unit price', line: 'Line total', sub: 'Subtotal', delivery: 'Delivery', log: 'Timeline', you: 'Staff (you)', cust: 'Customer', undo: 'Cancel', confirm: 'Confirm',
        askDone: m => `Delivered, and ${m} collected from the customer?`, askCancel: 'Move this order to “Cancelled”?', newToast: n => `New order: ${n}`, open: 'Open order', moved: (n, s) => `Order ${n}: ${s}. The customer was notified`, seePhone: 'See the phone',
        st: { pending_confirmation: 'Waiting to confirm', confirmed: 'Confirmed', preparing: 'Preparing', out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled' },
        move: { confirmed: 'Confirm order', preparing: 'Start preparing', out_for_delivery: 'Send out for delivery', delivered: 'Mark delivered', cancelled: 'Cancel order' } },
    },
  };
  const SAMPLE = {
    ar: { name: 'زبون تجريبي', phone: '0780 000 0000', gov: 'IQ-BG', area: 'الكرادة', address: 'شارع 10، دار 5', landmark: 'قرب مدرسة الحي', notes: '' },
    en: { name: 'Sample Customer', phone: '0780 000 0000', gov: 'IQ-BG', area: 'Karrada', address: 'Street 10, house 5', landmark: 'Near the local school', notes: '' },
  };
  const ICON = {
    back: '<path d="M15 5l-7 7 7 7"/>', cart: '<path d="M3 4h2.2l2.3 11h10.2l2-8H6.2"/><circle cx="9" cy="19.5" r="1.3"/><circle cx="16.5" cy="19.5" r="1.3"/>',
    home: '<path d="M4 11l8-7 8 7v8.5a.5.5 0 0 1-.5.5H15v-6H9v6H4.5a.5.5 0 0 1-.5-.5z"/>', orders: '<path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z"/><path d="M9.5 9h5M9.5 13h5"/>',
    cash: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 12h.01M17.5 12h.01"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  };
  const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
  const bySku = Object.fromEntries(D.products.map(p => [p.sku, p]));
  const zoneOf = id => D.zones.find(z => z.id === id);

  /* ---- language, text, money ---- */
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode: the demo still runs, it just forgets */ } } };
  const asked = new URLSearchParams(location.search).get('lang') || store.get('kit-lang');
  let L = asked === 'en' ? 'en' : 'ar';
  const T = () => W[L];
  const t = o => o ? o[L] : '';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => { const s = n.toLocaleString('en-US'); return L === 'ar' ? `${s}\u00a0د.ع` : `IQD\u00a0${s}`; };
  const clock = at => new Intl.DateTimeFormat(L === 'ar' ? 'ar-IQ-u-nu-latn' : 'en-GB', { hour: 'numeric', minute: '2-digit' }).format(at);
  const digits = v => String(v).replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6f0);
  /* the same rule as core/domain PhoneNormalizer (IQ_MOBILE) */
  function phone(raw) {
    let v = digits(raw).replace(/[\s\-().\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/^00/, '+');
    if (/^\+9640\d{10}$/.test(v)) v = '+964' + v.slice(5); else if (/^964\d{10}$/.test(v)) v = '+' + v;
    else if (/^07\d{9}$/.test(v)) v = '+964' + v.slice(1); else if (/^7\d{9}$/.test(v)) v = '+964' + v;
    return /^\+9647\d{9}$/.test(v) ? v : null;
  }

  /* ---- shared state ---- */
  function build(lines, zoneId) {
    const z = zoneOf(zoneId);
    const sub = lines.reduce((n, l) => n + l.qty * l.price, 0);
    const fee = z ? (z.free !== null && sub >= z.free ? 0 : z.fee) : null;
    return { sub, fee, total: sub + (fee || 0) };
  }
  const priceOf = (p, qty) => p.tiers.reduce((best, x) => qty >= x.min ? x.price : best, p.price);
  const lineOf = (sku, qty) => ({ sku, qty, price: priceOf(bySku[sku], qty) });
  function sampleOrder(n, name, phoneNo, gov, area, address, items, status, minutes) {
    const lines = items.map(([sku, qty]) => lineOf(sku, qty));
    const at = Date.now() - minutes * 60000;
    const events = PATH.slice(0, PATH.indexOf(status) + 1).map((s, i) => ({ s, at: at + i * 9 * 60000, by: i ? 'staff' : 'customer' }));
    return { n, name, phone: phoneNo, gov, area, address, landmark: '', notes: '', lines, ...build(lines, gov), status, events, mine: false };
  }
  const fresh = () => ({
    v: 1, cart: {}, form: { name: '', phone: '', gov: '', area: '', address: '', landmark: '', notes: '' }, next: 1043,
    orders: [
      sampleOrder(1042, { ar: 'زينب ك.', en: 'Zainab K.' }, '+9647800000001', 'IQ-BA', { ar: 'العشار', en: 'Al-Ashar' }, { ar: 'شارع الكويت', en: 'Kuwait Street' }, [['DEMO3-IST-6', 4], ['DEMO3-TPT-1L', 1]], 'confirmed', 38),
      sampleOrder(1041, { ar: 'علي م.', en: 'Ali M.' }, '+9647800000002', 'IQ-NA', { ar: 'حي السلام', en: 'Al-Salam' }, { ar: 'قرب السوق', en: 'Near the market' }, [['DEMO3-POT-5', 1]], 'out_for_delivery', 170),
    ].filter(o => o.lines.length),
  });
  function load() {
    try {
      const s = JSON.parse(store.get(KEY));
      if (s && s.v === 1) { for (const k of Object.keys(s.cart)) if (!bySku[k]) delete s.cart[k]; return s; }
    } catch (e) { /* damaged or missing: start fresh */ }
    return fresh();
  }
  let S = load();
  const save = () => store.set(KEY, JSON.stringify(S));
  const said = v => typeof v === 'object' ? t(v) : v; // sample orders are bilingual, typed ones are not
  const mine = () => S.orders.filter(o => o.mine);
  const orderNo = n => S.orders.find(o => o.n === n);
  const cartLines = () => Object.entries(S.cart).map(([sku, qty]) => lineOf(sku, qty));
  const cartCount = () => Object.values(S.cart).reduce((a, b) => a + b, 0);

  /* ---- the customer's phone ---- */
  let stack = [{ s: 'home' }];
  let errors = {};
  let qty = 1;
  const here = () => stack[stack.length - 1];
  const pic = (src, cls) => `<img src="${src}" alt="" loading="lazy" width="512" height="512"${cls ? ` class="${cls}"` : ''}>`;
  const price = p => `<span class="price num"><bdi>${money(p.price)}</bdi>${p.was ? `<s><bdi>${money(p.was)}</bdi></s>` : ''}</span>`;
  const card = p => `<button type="button" class="card" data-go="product" data-id="${p.sku}">${pic(p.img)}<span class="n">${esc(t(p.name))}</span>${price(p)}</button>`;
  const sumRow = (a, b, cls = '') => `<div class="sum num ${cls}"><span>${a}</span><bdi>${b}</bdi></div>`;
  const top = (title, { back = true, cart = true } = {}) => `<div class="top">${back ? `<button type="button" class="icon flip" data-back aria-label="${T().back}">${svg('back')}</button>` : ''}
    <h3 tabindex="-1">${esc(title)}</h3>${cart ? `<button type="button" class="icon" data-go="cart" aria-label="${T().cartN(cartCount())}">${svg('cart')}${cartCount() ? `<i class="num">${cartCount()}</i>` : ''}</button>` : ''}</div>`;
  const nav = at => `<nav class="nav">${[['home', T().home], ['orders', T().orders]].map(([k, l]) => `<button type="button" data-root="${k}"${k === at ? ' aria-current="page"' : ''}><span>${svg(k)}</span>${l}</button>`).join('')}</nav>`;
  const freeZone = () => D.zones.find(z => z.free !== null);
  const statusChip = s => { const k = s.replace(/_/g, '-'); return `<span class="chip" style="background:var(--order-status-${k});color:var(--on-order-status-${k})">${T().st[s]}</span>`; };

  const SCREENS = {
    home() {
      const w = T();
      const rail = id => { const c = D.collections[id]; return `<section><div class="rail-head"><h4>${t(c.name)}</h4><button type="button" class="text" data-go="list" data-id="${id}" aria-label="${w.seeAll}: ${t(c.name)}">${w.seeAll}</button></div><div class="rail">${c.items.map(s => card(bySku[s])).join('')}</div></section>`; };
      return `${top(t(D.name), { back: false })}<p class="demo-note">${t(D.notice)}</p><div class="scroll" style="padding-top:16px">
        <button type="button" class="hero" data-go="list" data-id="${D.banner.list}"><img src="${D.banner.img}" alt=""><span>${t(D.collections[D.banner.list].name)}</span></button>
        <div class="cats">${D.categories.map(c => `<button type="button" data-go="list" data-id="${c.id}">${pic(c.img)}${t(c.name)}</button>`).join('')}</div>
        ${rail('best')}${rail('new')}${rail('deals')}</div>${nav('home')}`;
    },
    list({ id }) {
      const c = D.collections[id];
      const items = c ? c.items.map(s => bySku[s]) : D.products.filter(p => p.cat === id);
      return `${top(t(c ? c.name : D.categories.find(x => x.id === id).name))}<div class="scroll"><div class="grid">${items.map(card).join('')}</div></div>`;
    },
    product({ id }) {
      const w = T(), p = bySku[id], z = freeZone();
      return `${top(t(p.name))}<div class="scroll">${pic(p.img, 'gallery')}
        <div class="stack"><p class="title">${esc(t(p.name))}</p>${p.brand ? `<p class="soft">${w.brand}${t(D.brands[p.brand])}</p>` : ''}<div class="big">${price(p)}</div><span class="pill">${w.inStock}</span></div>
        <div class="trust"><strong>${w.cod}</strong><span>${w.from(money(Math.min(...D.zones.map(x => x.fee))))}</span><span>${w.freeOver(money(z.free), t(z.name))}</span></div>
        ${p.tiers.length ? `<div class="stack"><strong>${w.tiers}</strong>${p.tiers.map(x => `<span>${w.tier(x.min, money(x.price))}</span>`).join('')}</div>` : ''}
        ${p.about ? `<p>${esc(t(p.about))}</p>` : ''}</div>
        <div class="foot">${stepper('p', qty, p)}<button type="button" class="go" data-add="${p.sku}">${w.add}</button></div>`;
    },
    cart() {
      const w = T(), lines = cartLines();
      if (!lines.length) return `${top(w.cart, { cart: false })}<div class="scroll"><div class="empty"><strong>${w.empty}</strong><p class="soft">${w.emptyBody}</p><button type="button" class="go" data-root="home">${w.browse}</button></div></div>`;
      const z = freeZone(), { sub } = build(lines);
      return `${top(w.cart, { cart: false })}<div class="scroll">${lines.map(l => { const p = bySku[l.sku]; return `<div class="cart-line">${pic(p.img)}<div><span>${esc(t(p.name))}</span><div class="price num"><bdi>${money(l.qty * l.price)}</bdi></div>
        <div class="row">${stepper(l.sku, l.qty, p)}<button type="button" class="text" data-remove="${l.sku}" aria-label="${w.remove}: ${esc(t(p.name))}">${w.remove}</button></div></div></div>`; }).join('')}
        <div class="trust"><span>${sub >= z.free ? w.freeOk(t(z.name)) : w.freeGo(money(z.free - sub), t(z.name))}</span></div><p class="soft">${w.later}</p></div>
        <div class="foot"><div class="due num"><small>${w.sub}</small><bdi>${money(sub)}</bdi></div><button type="button" class="go" data-go="checkout">${w.checkout}</button></div>`;
    },
    checkout() {
      const w = T(), f = S.form;
      const wrap = (k, label, control) => `<label class="f${errors[k] ? ' bad' : ''}"><span>${label}</span>${control}${errors[k] ? `<em id="e-${k}">${w[errors[k]]}</em>` : ''}</label>`;
      const attrs = k => `name="${k}"${errors[k] ? ` aria-invalid="true" aria-describedby="e-${k}"` : ''}`;
      const input = (k, label, extra = '') => wrap(k, label, `<input ${attrs(k)} value="${esc(f[k])}" maxlength="120" autocomplete="off" ${extra}>`);
      return `${top(w.checkout, { cart: false })}<form class="scroll" id="form" novalidate>
        <div class="pay"><span class="badge-ic">${svg('cash')}</span><div><strong>${w.cod}</strong><p class="soft">${w.codNote}</p></div></div>
        <div class="sec"><div class="sec-head"><h4>${w.who}</h4><button type="button" class="text" data-sample>${w.sample}</button></div>
          ${input('name', w.name)}${input('phone', w.mobile, 'type="tel" inputmode="tel" dir="ltr"')}</div>
        <div class="sec"><h4>${w.where}</h4>
          ${wrap('gov', w.gov, `<select ${attrs('gov')}><option value="">${w.pick}</option>${D.zones.map(z => `<option value="${z.id}"${f.gov === z.id ? ' selected' : ''}>${t(z.name)} · ${money(z.fee)}</option>`).join('')}</select>`)}
          ${input('area', w.area)}${wrap('address', w.address, `<textarea ${attrs('address')} maxlength="300">${esc(f.address)}</textarea>`)}${input('landmark', w.landmark)}${input('notes', w.notes)}</div>
        <div class="sec"><h4>${w.yourOrder}</h4><ul class="items num">${cartLines().map(l => `<li><span>${esc(t(bySku[l.sku].name))} × ${l.qty}</span><bdi>${money(l.qty * l.price)}</bdi></li>`).join('')}</ul><div id="quote" class="stack">${quote()}</div></div>
        </form><div class="foot"><div id="due" class="due num">${due()}</div><button type="submit" form="form" class="go">${w.send}</button></div>`;
    },
    order({ n, just }) {
      const w = T(), o = orderNo(n);
      const last = Object.fromEntries(o.events.map(e => [e.s, e.at]));
      const at = PATH.indexOf(o.status);
      const steps = o.status === 'cancelled' ? o.events.map((e, i) => [e.s, i === o.events.length - 1 ? 'now trouble' : 'done']) : PATH.map((s, i) => [s, i < at || o.status === 'delivered' ? 'done' : i === at ? 'now' : '']);
      const head = just && o.status === PATH[0]
        ? `<div class="got"><span class="badge-ic">${svg('check')}</span><div><strong>${w.received}</strong>${w.orderNo(o.n)}<br>${w.willCall}</div></div>`
        : `<div class="sum"><strong>${w.orderNo(o.n)}</strong>${statusChip(o.status)}</div>`;
      return `${top(w.yourOrder, { cart: false })}<div class="scroll">${head}
        <div class="sec"><h4>${w.where2}</h4><ol class="journey">${steps.map(([s, c]) => `<li class="${c}"${c.startsWith('now') ? ' aria-current="step"' : ''}><div>${w.st[s]}${last[s] && c ? `<small class="num">${clock(last[s])}</small>` : ''}</div></li>`).join('')}</ol></div>
        <div class="stack"><ul class="items num">${o.lines.map(l => `<li><span>${esc(t(bySku[l.sku].name))} × ${l.qty}</span><bdi>${money(l.qty * l.price)}</bdi></li>`).join('')}</ul>
        ${sumRow(w.sub, money(o.sub))}${sumRow(w.delivery, o.fee ? money(o.fee) : w.free)}${sumRow(w.due, money(o.total), 'total')}</div>
        <button type="button" class="line-btn" data-root="home">${w.backShop}</button></div>`;
    },
    orders() {
      const w = T(), list = mine();
      return `${top(w.orders, { back: false })}<div class="scroll">${list.length ? list.map(o => `<button type="button" class="order-row" data-go="order" data-n="${o.n}"><span><strong>${w.orderNo(o.n)}</strong><br><bdi class="soft num">${money(o.total)}</bdi></span>${statusChip(o.status)}</button>`).join('')
        : `<div class="empty"><strong>${w.noOrders}</strong><p class="soft">${w.noOrdersBody}</p></div>`}</div>${nav('orders')}`;
    },
  };
  function stepper(key, n, p) {
    const w = T();
    return `<div class="qty num"><button type="button" data-qty="${key}" data-by="-1" aria-label="${w.less}"${n <= 1 ? ' disabled' : ''}>−</button><output>${n}</output><button type="button" data-qty="${key}" data-by="1" aria-label="${w.more}"${n >= p.stock ? ' disabled' : ''}>+</button></div>`;
  }
  function quote() {
    const w = T(), q = build(cartLines(), S.form.gov), z = zoneOf(S.form.gov);
    return sumRow(w.sub, money(q.sub)) + (z ? sumRow(w.delivery, q.fee ? money(q.fee) : w.free) + sumRow(w.total, money(q.total), 'total') + `<p class="soft">${w.eta(z.eta)}</p>` : `<p class="soft">${w.pickGov}</p>`);
  }
  function due() {
    const q = build(cartLines(), S.form.gov);
    return q.fee === null ? '' : `<small>${T().total}</small><bdi>${money(q.total)}</bdi>`;
  }

  function phoneView({ focus = false, scroll = 0 } = {}) {
    const v = here();
    $('screen').innerHTML = SCREENS[v.s](v);
    const box = $('screen').querySelector('.scroll');
    if (box) box.scrollTop = scroll;
    if (focus) $('screen').querySelector('.top h3')?.focus({ preventScroll: true });
  }
  const scrolled = () => $('screen').querySelector('.scroll')?.scrollTop || 0;
  function go(view) { here().y = scrolled(); stack.push(view); errors = {}; qty = 1; snack(''); phoneView({ focus: true }); }
  function back() { if (stack.length > 1) stack.pop(); errors = {}; qty = 1; snack(''); phoneView({ focus: true, scroll: here().y || 0 }); }
  function root(s) { stack = s === 'home' ? [{ s }] : [{ s: 'home' }, { s }]; snack(''); phoneView({ focus: true }); }

  let snackTimer;
  function snack(html, ms = 5000) { clearTimeout(snackTimer); $('snack').innerHTML = html; if (html) snackTimer = setTimeout(() => { $('snack').innerHTML = ''; }, ms); }
  let pushTimer;
  function push(o) {
    clearTimeout(pushTimer);
    $('push').innerHTML = `<button type="button" data-open="${o.n}"><small>${t(D.name)}</small><b>${T().pushTitle(o.n)}</b>${T().st[o.status]}</button>`;
    $('push').hidden = false;
    pushTimer = setTimeout(() => { $('push').hidden = true; }, 6000);
  }

  /* After a re-render the pressed control is gone: put focus on its replacement. */
  function refocus(root, selector) { root.querySelector(`${selector}:not([disabled])`)?.focus({ preventScroll: true }); }

  $('phone').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('back' in d) back();
    else if ('desk' in d) { snack(''); side('desk'); $('tab-desk').focus(); }
    else if (d.root) root(d.root);
    else if (d.go) go({ s: d.go, id: d.id, n: d.n ? Number(d.n) : undefined });
    else if (d.open) { $('push').hidden = true; stack = [{ s: 'home' }, { s: 'orders' }, { s: 'order', n: Number(d.open) }]; phoneView({ focus: true }); }
    else if (d.add) {
      S.cart[d.add] = Math.min(bySku[d.add].stock, (S.cart[d.add] || 0) + qty);
      qty = 1; save(); phoneView({ scroll: scrolled() }); frame(); refocus($('screen'), '[data-add]');
      snack(`<span>${T().added}</span><button type="button" class="text" data-go="cart">${T().view}</button>`);
    } else if (d.qty) {
      const y = scrolled(), by = Number(d.by);
      if (d.qty === 'p') qty += by; else { S.cart[d.qty] += by; save(); }
      phoneView({ scroll: y });
      refocus($('screen'), `[data-qty="${d.qty}"][data-by="${by}"]`);
      frame();
    } else if (d.remove) { const y = scrolled(); delete S.cart[d.remove]; save(); phoneView({ focus: true, scroll: y }); frame(); }
    else if ('sample' in d) { S.form = { ...SAMPLE[L] }; errors = {}; save(); phoneView({ scroll: scrolled() }); refocus($('screen'), '[data-sample]'); }
  });
  $('phone').addEventListener('input', e => {
    const k = e.target.name;
    if (!k || !(k in S.form)) return;
    S.form[k] = e.target.value; save();
    if (k === 'gov') { $('quote').innerHTML = quote(); $('due').innerHTML = due(); }
    if (errors[k]) { delete errors[k]; const f = e.target.closest('.f'); f.classList.remove('bad'); f.querySelector('em')?.remove(); e.target.removeAttribute('aria-invalid'); e.target.removeAttribute('aria-describedby'); }
  });
  $('phone').addEventListener('submit', e => {
    e.preventDefault();
    const f = S.form, lines = cartLines();
    if (!lines.length) return;
    errors = {};
    for (const k of ['name', 'phone', 'gov', 'address']) if (!f[k].trim()) errors[k] = 'required';
    if (!errors.phone && !phone(f.phone)) errors.phone = 'badPhone';
    if (Object.keys(errors).length) {
      phoneView({ scroll: scrolled() });
      const bad = $('form').querySelector('[aria-invalid]');
      bad.focus({ preventScroll: true });
      $('form').scrollTop += bad.getBoundingClientRect().top - $('form').getBoundingClientRect().top - 60;
      return;
    }
    const o = { n: S.next++, name: f.name.trim(), phone: phone(f.phone), gov: f.gov, area: f.area.trim(), address: f.address.trim(), landmark: f.landmark.trim(), notes: f.notes.trim(),
      lines, ...build(lines, f.gov), status: PATH[0], events: [{ s: PATH[0], at: Date.now(), by: 'customer' }], mine: true };
    S.orders.unshift(o);
    S.cart = {};
    save();
    stack = [{ s: 'home' }, { s: 'order', n: o.n, just: true }];
    phoneView({ focus: true });
    arrived(o);
    if (narrow()) snack(`<span>${T().atDesk}</span><button type="button" class="text" data-desk>${T().openDesk}</button>`, 20000);
  });

  /* ---- the store desk ---- */
  const desk = { tab: 'pending', open: null, ask: null, fresh: null };
  const badge = s => `<span class="status s-${s}">${T().d.st[s]}</span>`;
  const inTab = k => S.orders.filter(o => TABS[k].includes(o.status));
  const govName = id => t(zoneOf(id).name);

  function deskList() {
    const w = T().d, rows = inTab(desk.tab), queue = desk.tab === 'pending';
    if (queue) rows.reverse(); // oldest first, like the real queue
    return `<div class="d-head"><h3 tabindex="-1">${w.orders}</h3>${queue && rows.length ? `<button type="button" class="btn primary" data-order="${rows[0].n}">${w.next} · <bdi>#${rows[0].n}</bdi></button>` : ''}</div>
      <div class="d-tabs">${Object.keys(TABS).map(k => `<button type="button" data-tab="${k}" aria-pressed="${k === desk.tab}">${w.tabs[k]}<i class="num">${inTab(k).length}</i></button>`).join('')}</div>
      ${rows.length ? `<table class="orders"><thead><tr><th scope="col">${w.no}</th><th scope="col">${w.customer}</th><th scope="col" class="c-place">${w.place}</th><th scope="col" class="end">${w.total}</th><th scope="col">${queue ? w.waiting : w.placed}</th><th scope="col"><span class="visually-hidden">${w.status}</span></th></tr></thead>
        <tbody>${rows.map(o => `<tr data-order="${o.n}"${desk.fresh === o.n ? ' class="fresh"' : ''}><td><button type="button" class="link" data-order="${o.n}"><bdi>#${o.n}</bdi></button></td><td>${esc(said(o.name))}</td><td class="c-place">${govName(o.gov)}</td><td class="end"><bdi>${money(o.total)}</bdi></td>
        <td class="c-age">${queue ? w.ago(Math.floor((Date.now() - o.events[0].at) / 60000)) : clock(o.events[0].at)}</td><td class="c-status">${badge(o.status)}</td></tr>`).join('')}</tbody></table>`
        : `<div class="d-card d-empty">${queue ? `<strong>✓ ${w.allOk}</strong><p class="d-muted">${w.allOkHint}</p>` : `<p class="d-muted">${w.none}</p>`}</div>`}`;
  }
  function deskOrder(o) {
    const w = T().d, moves = NEXT[o.status];
    const pair = (a, b) => b ? `<dt>${a}</dt><dd>${b}</dd>` : '';
    const ask = desk.ask ? `<div class="d-ask" role="group"><p tabindex="-1" id="askmsg">${desk.ask === 'delivered' ? w.askDone(money(o.total)) : w.askCancel}</p><div class="d-row"><button type="button" class="btn ${desk.ask === 'cancelled' ? 'danger' : 'primary'}" data-sure="${desk.ask}">${desk.ask === 'cancelled' ? w.confirm : w.move.delivered}</button><button type="button" class="btn" data-undo>${w.undo}</button></div></div>` : '';
    return `<div><button type="button" class="link" data-list>${w.back}</button></div>
      <div class="d-head"><h3 tabindex="-1"><bdi>#${o.n}</bdi>${badge(o.status)}</h3><strong class="num"><bdi>${money(o.total)}</bdi></strong></div>
      <div class="d-cols"><section class="d-card"><h4>${w.customer}</h4><dl>${pair(T().name, esc(said(o.name)))}${pair(w.phone, `<bdi dir="ltr">${esc(o.phone)}</bdi>`)}${pair(w.place, govName(o.gov))}${pair(w.area, esc(said(o.area)))}${pair(w.address, esc(said(o.address)))}${pair(w.landmark, esc(o.landmark))}${pair(w.notes, esc(o.notes))}</dl></section>
      <section class="d-card"><h4>${w.step}</h4>${moves.length ? `<div class="d-row">${moves.map(m => `<button type="button" class="btn ${m === 'cancelled' ? 'danger' : 'primary'}" data-move="${m}"${desk.ask ? ' disabled' : ''}>${w.move[m]}</button>`).join('')}</div>${ask}` : `<p class="d-muted">${w.closed}</p>`}</section></div>
      <section class="d-card"><h4>${w.items}</h4><table><thead><tr><th scope="col">${w.items}</th><th scope="col">${w.qty}</th><th scope="col" class="c-unit">${w.unit}</th><th scope="col" class="end">${w.line}</th></tr></thead><tbody>
        ${o.lines.map(l => `<tr><td>${esc(t(bySku[l.sku].name))}</td><td>${l.qty}</td><td class="c-unit"><bdi>${money(l.price)}</bdi></td><td class="end"><bdi>${money(l.qty * l.price)}</bdi></td></tr>`).join('')}</tbody></table>
        <dl class="d-total num"><dt>${w.sub}</dt><dd>${money(o.sub)}</dd><dt>${w.delivery}</dt><dd>${money(o.fee)}</dd><dt><strong>${w.total}</strong></dt><dd><strong>${money(o.total)}</strong></dd></dl></section>
      <section class="d-card"><h4>${w.log}</h4><ol class="d-log">${o.events.map(e => `<li><span class="d-muted d-small num">${clock(e.at)}</span><strong>${w.st[e.s]}</strong><span class="d-muted d-small">${e.by === 'staff' ? w.you : w.cust}</span></li>`).join('')}</ol></section>`;
  }
  function deskView({ focus = false } = {}) {
    const o = desk.open && orderNo(desk.open);
    $('deskbody').innerHTML = `<div class="d-top"><span>${t(D.name)}</span></div><div class="d-main">${o ? deskOrder(o) : deskList()}</div>`;
    if (focus) { $('deskbody').scrollTop = 0; $('deskbody').querySelector('h3')?.focus({ preventScroll: true }); }
  }
  let toastTimer;
  function toast(text, button) {
    clearTimeout(toastTimer);
    $('toast').innerHTML = `<span>${text}</span>${button || ''}`;
    toastTimer = setTimeout(() => { $('toast').innerHTML = ''; }, 6000);
  }
  function arrived(o) {
    desk.fresh = o.n;
    if (!desk.open) desk.tab = 'pending';
    deskView();
    desk.fresh = null;
    if (desk.open) toast(T().d.newToast(`<bdi>#${o.n}</bdi>`), `<button type="button" data-order="${o.n}">${T().d.open}</button>`);
    unseen = true;
    frame();
    $('say').textContent = T().d.newToast(`#${o.n}`);
  }
  function move(o, to) {
    o.status = to;
    o.events.push({ s: to, at: Date.now(), by: 'staff' });
    desk.ask = null;
    save();
    deskView({ focus: true });
    if (o.mine) {
      if (here().s === 'order' || here().s === 'orders') phoneView({ scroll: scrolled() });
      push(o);
      toast(T().d.moved(`<bdi>#${o.n}</bdi>`, T().d.st[to]), narrow() ? `<button type="button" data-see="${o.n}">${T().d.seePhone}</button>` : '');
    }
    frame();
  }
  $('desk').addEventListener('click', e => {
    const b = e.target.closest('button, tr[data-order]');
    if (!b) return;
    const d = b.dataset;
    if (d.order) { desk.open = Number(d.order); desk.ask = null; $('toast').innerHTML = ''; deskView({ focus: true }); }
    else if (d.tab) { desk.tab = d.tab; deskView(); refocus($('deskbody'), `[data-tab="${d.tab}"]`); }
    else if ('list' in d) { const o = orderNo(desk.open); desk.tab = Object.keys(TABS).find(k => TABS[k].includes(o.status)); desk.open = null; desk.ask = null; deskView({ focus: true }); }
    else if ('undo' in d) { desk.ask = null; deskView(); refocus($('deskbody'), '[data-move]'); }
    else if (d.sure) move(orderNo(desk.open), d.sure);
    else if (d.move === 'delivered' || d.move === 'cancelled') { desk.ask = d.move; deskView(); $('askmsg').focus({ preventScroll: true }); }
    else if (d.move) move(orderNo(desk.open), d.move);
    else if (d.see) { stack = [{ s: 'home' }, { s: 'orders' }, { s: 'order', n: Number(d.see) }]; phoneView(); side('phone'); push(orderNo(Number(d.see))); }
  });

  /* ---- the frame: steps, tabs, language, reset ---- */
  let unseen = false;
  const narrow = () => matchMedia('(max-width: 900px)').matches;
  const stage = document.querySelector('.stage');
  function side(k) { stage.dataset.side = k; if (k === 'desk') unseen = false; frame(); }
  function stepNow() {
    const o = mine()[0];
    if (cartCount()) return 1;
    if (!o) return 0;
    return o.status === PATH[0] ? 2 : 3;
  }
  function frame() {
    const w = T(), at = stepNow();
    document.documentElement.lang = L;
    document.documentElement.dir = L === 'ar' ? 'rtl' : 'ltr';
    document.title = `${t(D.name)}: ${w.title}`;
    $('title').textContent = w.title; $('about').textContent = w.about; $('credits').textContent = w.credits; $('reset').textContent = w.reset; $('lang').textContent = w.lang; $('lang').lang = L === 'ar' ? 'en' : 'ar';
    /* the contact button carries only a fixed line, never what the visitor typed in the demo */
    const want = $('want'); want.textContent = w.want; want.href = `https://wa.me/${want.dataset.wa}?text=${encodeURIComponent(w.wantMsg)}`;
    $('home').textContent = w.site; $('home').href = `../../?lang=${L}`;
    $('cap-phone').textContent = w.phone; $('cap-desk').textContent = w.desk;
    $('steps').innerHTML = w.steps.map((s, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"${i === at ? ' aria-current="step"' : ''}><b aria-hidden="true">${i < at ? '✓' : i + 1}</b><span>${i === 3 && at === 3 ? w.stepsDone : s}</span></li>`).join('');
    for (const k of ['phone', 'desk']) {
      const b = $(`tab-${k}`), on = stage.dataset.side === k;
      b.innerHTML = w[k] + (k === 'desk' && unseen && !on ? `<i>${w.newOne}</i>` : '');
      b.setAttribute('aria-selected', on);
      b.tabIndex = on ? 0 : -1;
    }
  }
  const all = () => { frame(); phoneView({ scroll: scrolled() }); deskView(); };
  $('tabs').addEventListener('click', e => { const b = e.target.closest('[data-side]'); if (b) side(b.dataset.side); });
  $('tabs').addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; const k = stage.dataset.side === 'phone' ? 'desk' : 'phone'; side(k); $(`tab-${k}`).focus(); });
  $('lang').addEventListener('click', () => { L = L === 'ar' ? 'en' : 'ar'; store.set('kit-lang', L); snack(''); $('toast').innerHTML = ''; $('push').hidden = true; all(); });
  $('reset').addEventListener('click', () => {
    S = fresh(); save(); stack = [{ s: 'home' }]; errors = {}; qty = 1; unseen = false; Object.assign(desk, { tab: 'pending', open: null, ask: null });
    snack(''); $('toast').innerHTML = ''; $('push').hidden = true; stage.dataset.side = 'phone'; frame(); phoneView(); deskView();
  });
  /* the same demo open in another tab */
  window.addEventListener('storage', e => {
    if (e.key !== KEY) return;
    S = load();
    if (here().n && !orderNo(here().n)) stack = [{ s: 'home' }];
    if (desk.open && !orderNo(desk.open)) desk.open = null;
    desk.ask = null;
    all();
  });
  setInterval(() => { if (!desk.open && desk.tab === 'pending' && inTab('pending').length && !$('deskbody').contains(document.activeElement)) deskView(); }, 30000);

  try { if (window.top !== window) document.documentElement.classList.add('framed'); } catch (e) { document.documentElement.classList.add('framed'); }
  save();
  all();
})();
