/* Restaurant menu: reads menu.json, keeps a cart on the device, and writes the order as a WhatsApp message. */
(async () => {
  const $ = s => document.querySelector(s), { t, esc } = Kit;
  const W = {
    skip: { ar: 'انتقل إلى القائمة', en: 'Skip to the menu' }, pageTitle: { ar: 'قائمة الطعام', en: 'Menu' },
    sample: { ar: 'مطعم وهمي للعرض: الأطباق والأسعار أمثلة. هذا قالب نبنيه لمطعمك بأطباقك وأسعارك.', en: 'A made-up restaurant for show: the dishes and prices are examples. We build this for your restaurant with your own menu.' },
    sampleLink: { ar: 'عن هذا القالب', en: 'About this template' },
    open: { ar: 'مفتوح الآن', en: 'Open now' }, closed: { ar: 'مغلق الآن', en: 'Closed now' },
    opens: { ar: 'يفتح الساعة', en: 'Opens at' }, closedToday: { ar: 'مغلق اليوم', en: 'Closed today' }, daysOff: { ar: 'مغلق يوم', en: 'closed on' },
    days: { ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] },
    search: { ar: 'ابحث في القائمة', en: 'Search the menu' },
    noHits: { ar: 'لا يوجد طبق بهذا الاسم.', en: 'No dish by that name.' },
    cats: { ar: 'أقسام القائمة', en: 'Menu sections' },
    add: { ar: 'أضف', en: 'Add' }, soldOut: { ar: 'نفد اليوم', en: 'Sold out today' },
    spicy: { ar: 'حار', en: 'Spicy' }, veg: { ar: 'نباتي', en: 'Vegetarian' },
    inCart: { ar: 'في السلة:', en: 'In cart:' },
    itemNote: { ar: 'ملاحظة على هذا الطبق (اختياري)', en: 'Note for this dish (optional)' },
    addFor: { ar: 'أضف إلى السلة', en: 'Add to cart' },
    close: { ar: 'إغلاق', en: 'Close' },
    cart: { ar: 'سلتك', en: 'Your cart' }, items: { one: 'طبق واحد', two: 'طبقان', few: 'أطباق', many: 'طبقاً', en1: 'item', en: 'items' }, viewCart: { ar: 'عرض السلة', en: 'View cart' },
    delivery: { ar: 'توصيل', en: 'Delivery' }, pickup: { ar: 'استلام من المطعم', en: 'Pick up' },
    zone: { ar: 'منطقة التوصيل', en: 'Delivery area' }, pickZone: { ar: 'اختر منطقتك', en: 'Choose your area' },
    name: { ar: 'الاسم', en: 'Name' }, phone: { ar: 'رقم الهاتف', en: 'Phone number' },
    addr: { ar: 'العنوان: المنطقة، وأقرب نقطة دالّة', en: 'Address: area and the nearest landmark' },
    cnote: { ar: 'ملاحظة للمطعم (اختياري)', en: 'Note for the restaurant (optional)' },
    sub: { ar: 'المجموع', en: 'Subtotal' }, fee: { ar: 'التوصيل', en: 'Delivery' }, total: { ar: 'الإجمالي', en: 'Total' },
    min: { ar: 'أقل قيمة للطلب', en: 'The smallest order is' },
    peek: { ar: 'اعرض الرسالة التي ستصل', en: 'See the message that will be sent' },
    send: { ar: 'أرسل الطلب على واتساب', en: 'Send the order on WhatsApp' },
    sendSample: { ar: 'أرسل الطلب التجريبي إلينا على واتساب', en: 'Send this sample order to us on WhatsApp' },
    sendNote: { ar: 'يُفتح واتساب والرسالة جاهزة، وتضغط أنت إرسال. يتصل المطعم ليؤكد الطلب. الدفع عند الاستلام.', en: 'WhatsApp opens with the message ready, and you press send. The restaurant calls to confirm. You pay on delivery.' },
    sendNoteSample: { ar: 'هذا مطعم وهمي، فتصلنا الرسالة نحن في شام للتقنية لا مطعماً. هكذا تبدو الرسالة التي يستلمها مطعمك.', en: 'This restaurant is made up, so the message reaches us at Techno-Sham, not a restaurant. This is how the message to your restaurant looks.' },
    eName: { ar: 'اكتب اسمك.', en: 'Enter your name.' }, ePhone: { ar: 'اكتب رقماً عراقياً يبدأ بـ 07، مثل 0770 123 4567.', en: 'Enter an Iraqi number that starts with 07, like 0770 123 4567.' },
    eAddr: { ar: 'اكتب المنطقة وأقرب نقطة دالّة.', en: 'Enter your area and the nearest landmark.' }, eZone: { ar: 'اختر منطقة التوصيل.', en: 'Choose the delivery area.' },
    remove: { ar: 'احذف', en: 'Remove' }, empty: { ar: 'السلة فارغة.', en: 'The cart is empty.' },
    added: { ar: 'أضيف إلى السلة:', en: 'Added to cart:' },
    hdr: { ar: 'طلب جديد', en: 'New order' }, hdrSample: { ar: 'طلب تجريبي من قائمة المطعم النموذجية', en: 'Sample order from the template menu' },
    by: { ar: 'قالب من شام للتقنية', en: 'A template by Techno-Sham' }, hours: { ar: 'ساعات العمل', en: 'Hours' }
  };
  let M; try { M = await (await fetch(document.body.dataset.src || 'menu.json', { cache: 'no-cache' })).json(); Object.assign(W, M.words || {}); } catch (e) { $('#list').textContent = 'تعذّر تحميل القائمة. / The menu could not load.'; return; }
  const cur = M.currency, money = n => Kit.money(n, cur);
  const all = M.categories.flatMap(c => c.items.map(i => ({ ...i, cat: c.id })));
  const byId = id => all.find(i => i.id === id);
  const KEY = 'menu-cart:' + (M.name.en || 'x');
  let cart = []; try { cart = JSON.parse(localStorage.getItem(KEY) || '[]').filter(l => byId(l.id)); } catch (e) {}
  let mode = M.zones?.length ? 'delivery' : 'pickup';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };

  /* open now? uses the restaurant's own time zone */
  function openState() {
    const h = M.hours; if (!h) return null;
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: M.timezone || 'Asia/Baghdad', hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(new Date());
    const g = k => p.find(x => x.type === k)?.value, day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
    const now = +g('hour') * 60 + +g('minute'), m = s => { const [a, b] = s.split(':'); return +a * 60 + +b; };
    const o = m(h.open), c = m(h.close), inHours = c > o ? now >= o && now < c : now >= o || now < c;
    const off = h.closedDays || [], today = off.includes(day), passed = c > o && now >= c;
    return { open: inHours && !today, today, at: passed && off.includes((day + 1) % 7) ? null : h.open };
  }
  const unit = l => { const it = byId(l.id); let p = it.price; (it.options || []).forEach(o => (l.pick[o.id] || []).forEach(i => p += o.choices[i]?.add || 0)); return p; };
  const subtotal = () => cart.reduce((s, l) => s + unit(l) * l.q, 0);
  const count = () => cart.reduce((s, l) => s + l.q, 0);
  const zone = () => M.zones?.find(z => z.id === $('#zone').value);
  const fee = () => mode === 'delivery' ? (zone()?.fee || 0) : 0;
  const pickText = l => { const it = byId(l.id); return (it.options || []).flatMap(o => (l.pick[o.id] || []).map(i => t(o.choices[i].name))).join(Kit.L === 'ar' ? '، ' : ', '); };

  function header() {
    const L = Kit.L, ar = L === 'ar';
    document.title = `${t(M.name)} | ${t(W.pageTitle)}`; if (M.notice) { $('#notice').hidden = false; $('#notice').textContent = t(M.notice); }
    $('#skip').textContent = t(W.skip);
    $('#mark').textContent = t(M.mark); $('#bizName').textContent = t(M.name); $('#tagline').textContent = t(M.tagline);
    const s = openState(), pill = $('#openPill');
    if (s) { pill.className = 'pill ' + (s.open ? 'open' : 'closed'); pill.innerHTML = s.open ? esc(t(W.open)) : s.today ? esc(t(W.closedToday)) : esc(t(W.closed)) + (s.at ? ` · ${esc(t(W.opens))} <bdi dir="ltr">${esc(s.at)}</bdi>` : ''); } else pill.hidden = true;
    $('#langBtn').textContent = ar ? 'EN' : 'ع'; $('#langBtn').lang = ar ? 'en' : 'ar'; $('#langBtn').setAttribute('aria-label', ar ? 'English' : 'العربية');
    $('#sample').hidden = !M.sample; $('#sampleTxt').textContent = t(W.sample); $('#sampleLink').textContent = t(W.sampleLink);
    $('#cats').setAttribute('aria-label', t(W.cats));
    $('#q').placeholder = t(W.search); $('#qLabel').textContent = t(W.search); $('#noHits').textContent = t(W.noHits);
    $('#foot').innerHTML = `${esc(t(W.hours))}: <bdi dir="ltr">${esc(M.hours.open)}–${esc(M.hours.close)}</bdi>${(M.hours.closedDays || []).length ? (ar ? '، ' : ', ') + esc(t(W.daysOff)) + ' ' + M.hours.closedDays.map(d => esc(t(W.days)[d])).join(ar ? '، ' : ', ') : ''} · <a href="../../">${esc(t(W.by))}</a>`;
    ['itemX', 'cartX'].forEach(id => $('#' + id).setAttribute('aria-label', t(W.close)));
  }
  function tags(it) { return (it.tags || []).map(k => `<span class="tag ${k}">${esc(t(W[k]))}</span>`).join(''); }
  function list() {
    const q = $('#q').value.trim().toLowerCase();
    let hits = 0;
    $('#catsIn').innerHTML = M.categories.map(c => `<a href="#c-${c.id}">${esc(t(c.name))}</a>`).join('');
    $('#list').innerHTML = M.categories.map(c => {
      const items = c.items.filter(i => !q || [i.name.ar, i.name.en, i.desc?.ar, i.desc?.en].join(' ').toLowerCase().includes(q));
      hits += items.length; if (!items.length) return '';
      return `<section class="cat" id="c-${c.id}" aria-labelledby="h-${c.id}"><h2 id="h-${c.id}">${esc(t(c.name))}</h2>${items.map(i => {
        const n = cart.filter(l => l.id === i.id).reduce((s, l) => s + l.q, 0);
        return `<article class="item${i.soldOut ? ' out' : ''}">${i.img ? `<img src="${esc(i.img)}" alt="" loading="lazy">` : ''}<div class="grow"><h3>${esc(t(i.name))}</h3>${i.desc ? `<p>${esc(t(i.desc))}</p>` : ''}<div>${tags(i)}<span class="price">${esc(money(i.price))}</span> ${n ? `<span class="inCart">· ${esc(t(W.inCart))} <bdi>${n}</bdi></span>` : ''}</div></div>
        ${i.soldOut ? `<button class="add" type="button" disabled>${esc(t(W.soldOut))}</button>` : `<button class="add" type="button" data-add="${esc(i.id)}" aria-label="${esc(t(W.add) + ' ' + t(i.name))}">+</button>`}</article>`;
      }).join('')}</section>`;
    }).join('');
    $('#noHits').hidden = hits > 0;
    spy();
  }
  function bar() {
    const n = count(); $('#bar').hidden = !n;
    $('#cartCount').textContent = `${t(W.viewCart)} · ${Kit.count(n, W.items)}`; $('#cartSum').textContent = money(subtotal());
  }
  /* item sheet */
  let cur_ = null, qty = 1;
  function openItem(id) {
    const it = byId(id); cur_ = it; qty = 1; $('#iQty').textContent = 1; $('#itemNote').value = '';
    $('#itemT').textContent = t(it.name); $('#itemD').textContent = it.desc ? t(it.desc) : '';
    $('#itemNoteL').textContent = t(W.itemNote);
    $('#itemOpts').innerHTML = (it.options || []).map(o => `<fieldset class="opt"><legend>${esc(t(o.name))}</legend>${o.choices.map((c, i) =>
      `<label><input type="${o.type === 'one' ? 'radio' : 'checkbox'}" name="o-${o.id}" value="${i}" ${o.type === 'one' && i === 0 ? 'checked' : ''}><span class="grow">${esc(t(c.name))}</span>${c.add ? `<span class="price">+${esc(money(c.add))}</span>` : ''}</label>`).join('')}</fieldset>`).join('');
    itemPrice(); Kit.open($('#itemSheet'));
  }
  function picks() { const p = {}; (cur_.options || []).forEach(o => { p[o.id] = [...document.querySelectorAll(`[name="o-${o.id}"]:checked`)].map(x => +x.value); }); return p; }
  function itemPrice() { $('#itemAdd').textContent = `${t(W.addFor)} · ${money(unit({ id: cur_.id, pick: picks() }) * qty)}`; }
  $('#itemOpts').addEventListener('change', itemPrice);
  $('#iPlus').onclick = () => { qty = Math.min(20, qty + 1); $('#iQty').textContent = qty; itemPrice(); };
  $('#iMinus').onclick = () => { qty = Math.max(1, qty - 1); $('#iQty').textContent = qty; itemPrice(); };
  $('#iPlus').setAttribute('aria-label', '+1'); $('#iMinus').setAttribute('aria-label', '−1');
  function addLine(l, name) {
    const same = cart.find(x => x.id === l.id && x.note === l.note && JSON.stringify(x.pick) === JSON.stringify(l.pick));
    same ? same.q = Math.min(20, same.q + l.q) : cart.push(l);
    save(); list(); bar(); $('#live').textContent = `${t(W.added)} ${t(name)}`;
  }
  $('#itemAdd').onclick = () => { addLine({ id: cur_.id, pick: picks(), note: $('#itemNote').value.trim(), q: qty }, cur_.name); Kit.close($('#itemSheet'), document.querySelector(`[data-add="${cur_.id}"]`)); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (!b) return; const it = byId(b.dataset.add);
    if (it.options?.length) return openItem(it.id);
    addLine({ id: it.id, pick: {}, note: '', q: 1 }, it.name); document.querySelector(`[data-add="${it.id}"]`)?.focus(); });

  /* cart sheet */
  function lines() {
    $('#lines').innerHTML = cart.length ? cart.map((l, i) => { const it = byId(l.id), extra = [pickText(l), l.note].filter(Boolean).join(' · ');
      return `<li><div class="grow"><b>${esc(t(it.name))}</b>${extra ? `<small>${esc(extra)}</small>` : ''}<small class="price">${esc(money(unit(l) * l.q))}</small></div>
      <div class="qty"><button type="button" data-q="${i}" data-d="-1" aria-label="${esc((l.q === 1 ? t(W.remove) : '−1') + ' ' + t(it.name))}">${l.q === 1 ? '×' : '−'}</button><output>${l.q}</output><button type="button" data-q="${i}" data-d="1" aria-label="${esc('+1 ' + t(it.name))}">+</button></div></li>`; }).join('') : `<li class="note">${esc(t(W.empty))}</li>`;
  }
  $('#lines').addEventListener('click', e => { const b = e.target.closest('[data-q]'); if (!b) return; const l = cart[+b.dataset.q]; l.q += +b.dataset.d; if (l.q <= 0) cart.splice(+b.dataset.q, 1);
    save(); lines(); sums(); list(); bar(); if (!cart.length) Kit.close($('#cartSheet'), $('#q')); else ($('#lines [data-q]') || $('#cartX')).focus(); });
  function modeUi() {
    const ar = Kit.L === 'ar', opts = [M.zones?.length && ['delivery', W.delivery], M.pickup && ['pickup', W.pickup]].filter(Boolean);
    $('#mode').hidden = opts.length < 2;
    $('#mode').innerHTML = opts.map(([k, w]) => `<button type="button" data-mode="${k}" aria-pressed="${mode === k}">${esc(t(w))}</button>`).join('');
    $('#zoneF').hidden = $('#addrF').hidden = mode !== 'delivery';
    const v = $('#zone').value;
    $('#zone').innerHTML = `<option value="">${esc(t(W.pickZone))}</option>` + (M.zones || []).map(z => `<option value="${z.id}">${esc(t(z.name))} · ${esc(money(z.fee))}</option>`).join('');
    $('#zone').value = v;
  }
  $('#mode').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (!b) return; mode = b.dataset.mode; modeUi(); sums(); b.focus(); });
  function message() {
    const ar = Kit.L === 'ar', z = zone();
    const out = [`*${t(M.sample ? W.hdrSample : W.hdr)}* · ${t(M.name)}`, ''];
    cart.forEach(l => { const it = byId(l.id), extra = [pickText(l), l.note].filter(Boolean).join(' · ');
      out.push(`${l.q} × ${t(it.name)}${extra ? ` (${extra})` : ''} = ${money(unit(l) * l.q)}`); });
    out.push('', `${t(W.sub)}: ${money(subtotal())}`);
    if (mode === 'delivery') out.push(`${t(W.fee)}${z ? ` · ${t(z.name)}` : ''}: ${money(fee())}`);
    out.push(`*${t(W.total)}: ${money(subtotal() + fee())}*`, '',
      `${t(mode === 'delivery' ? W.delivery : W.pickup)}`,
      `${t(W.name)}: ${$('#cname').value.trim()}`, `${t(W.phone)}: ${$('#cphone').value.trim()}`);
    if (mode === 'delivery') out.push(`${ar ? 'العنوان' : 'Address'}: ${$('#addr').value.trim()}`);
    if ($('#cnote').value.trim()) out.push(`${ar ? 'ملاحظة' : 'Note'}: ${$('#cnote').value.trim()}`);
    return out.join('\n');
  }
  function sums() {
    const s = subtotal(), f = fee();
    $('#sums').innerHTML = `<div class="row"><span>${esc(t(W.sub))}</span><span class="price">${esc(money(s))}</span></div>` +
      (mode === 'delivery' ? `<div class="row"><span>${esc(t(W.fee))}</span><span class="price">${zone() ? esc(money(f)) : '—'}</span></div>` : '') +
      `<div class="total"><span>${esc(t(W.total))}</span><span class="price">${esc(money(s + f))}</span></div>`;
    const short = M.minOrder && s < M.minOrder;
    $('#minNote').hidden = !short; $('#minNote').textContent = `${t(W.min)} ${money(M.minOrder || 0)}.`;
    $('#send').disabled = short || !cart.length;
    $('#msg').textContent = message();
  }
  function labels() {
    $('#cartT').textContent = t(W.cart); $('#zoneL').textContent = t(W.zone); $('#nameL').textContent = t(W.name); $('#phoneL').textContent = t(W.phone);
    $('#addrL').textContent = t(W.addr); $('#cnoteL').textContent = t(W.cnote); $('#peekS').textContent = t(W.peek);
    $('#send').textContent = t(M.sample ? W.sendSample : W.send); $('#sendNote').textContent = t(M.sample ? W.sendNoteSample : W.sendNote);
  }
  $('#cartBtn').onclick = () => { lines(); modeUi(); sums(); Kit.open($('#cartSheet')); };
  $('#form').addEventListener('input', sums); $('#zone').addEventListener('change', sums);
  function check(el, err, ok, w) { el.setAttribute('aria-invalid', ok ? 'false' : 'true'); const e = $(err); e.hidden = ok; e.textContent = t(w); if (!ok) el.setAttribute('aria-describedby', err.slice(1)); else el.removeAttribute('aria-describedby'); return ok; }
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const okN = check($('#cname'), '#nameE', $('#cname').value.trim().length > 1, W.eName);
    const okP = check($('#cphone'), '#phoneE', Kit.phoneOk($('#cphone').value), W.ePhone);
    let okA = true, okZ = true;
    if (mode === 'delivery') { okZ = !!zone(); $('#zone').setAttribute('aria-invalid', okZ ? 'false' : 'true'); if (!okZ) $('#zone').focus();
      okA = check($('#addr'), '#addrE', $('#addr').value.trim().length > 4, W.eAddr); }
    if (!okZ) { $('#live').textContent = t(W.eZone); return; }
    const bad = [!okN && '#cname', !okP && '#cphone', !okA && '#addr'].find(Boolean); if (bad) { $(bad).focus(); return; }
    try { localStorage.setItem('menu-me', JSON.stringify({ n: $('#cname').value.trim(), p: $('#cphone').value.trim(), a: $('#addr').value.trim(), z: $('#zone').value })); } catch (e) {}
    window.open(Kit.wa(M.whatsapp, message()), '_blank', 'noopener');
  });
  try { const me = JSON.parse(localStorage.getItem('menu-me') || 'null'); if (me) { $('#cname').value = me.n || ''; $('#cphone').value = me.p || ''; $('#addr').value = me.a || ''; modeUi(); $('#zone').value = me.z || ''; } } catch (e) {}

  /* section chips follow the scroll */
  let io;
  function spy() { io?.disconnect(); if (!('IntersectionObserver' in window)) return;
    io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) document.querySelectorAll('#catsIn a').forEach(a => { const on = a.getAttribute('href') === '#' + en.target.id; a.setAttribute('aria-current', on); if (on) a.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); }), { rootMargin: '-80px 0px -60% 0px' });
    document.querySelectorAll('section.cat').forEach(s => io.observe(s)); }
  $('#q').addEventListener('input', list);
  $('#langBtn').onclick = () => Kit.setLang(Kit.L === 'ar' ? 'en' : 'ar');
  Kit.onLang(() => { header(); list(); bar(); labels(); modeUi(); sums(); if ($('#cartSheet').classList.contains('on')) lines(); });
  Kit.init();
  setInterval(header, 60000);
})();
