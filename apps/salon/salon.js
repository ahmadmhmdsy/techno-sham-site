/* Salon booking: pick a service, a stylist (or anyone free), a day and a time, then send the request on WhatsApp. */
(async () => {
  const $ = s => document.querySelector(s), { t, esc } = Kit;
  const W = {
    skip: { ar: 'انتقل إلى الحجز', en: 'Skip to booking' },
    sample: { ar: 'صالون وهمي للعرض: الخدمات والأسعار والمواعيد أمثلة. هذا قالب نبنيه لصالونك بخدماتك وأسعارك.', en: 'A made-up salon for show: the services, prices and hours are examples. We build this for your salon with your own services.' },
    sampleLink: { ar: 'عن هذا القالب', en: 'About this template' },
    steps: [{ ar: 'الخدمة', en: 'Service' }, { ar: 'الموعد', en: 'Time' }, { ar: 'بياناتك', en: 'Your details' }],
    h1: { ar: 'اختر الخدمة', en: 'Choose a service' }, all: { ar: 'الكل', en: 'All' },
    min: { ar: 'دقيقة', en: 'min' },
    h2: { ar: 'اختر الموظفة واليوم والوقت', en: 'Choose a stylist, day and time' },
    hStaff: { ar: 'الموظفة', en: 'Stylist' }, any: { ar: 'أي موظفة متاحة', en: 'Anyone free' },
    hDay: { ar: 'اليوم', en: 'Day' }, h3: { ar: 'الأوقات المتاحة', en: 'Available times' },
    noTimes: { ar: 'لا أوقات متاحة في هذا اليوم. اختر يوماً آخر أو موظفة أخرى.', en: 'No times left on this day. Choose another day or stylist.' },
    back: { ar: 'رجوع', en: 'Back' }, h4: { ar: 'بياناتك', en: 'Your details' },
    name: { ar: 'الاسم', en: 'Name' }, phone: { ar: 'رقم هاتف للتواصل', en: 'Phone number to reach you' },
    note: { ar: 'ملاحظة للصالون (اختياري)', en: 'Note for the salon (optional)' },
    peek: { ar: 'اعرض الرسالة التي ستصل', en: 'See the message that will be sent' },
    send: { ar: 'أرسل طلب الموعد على واتساب', en: 'Send the request on WhatsApp' },
    sendSample: { ar: 'أرسل الطلب التجريبي إلينا على واتساب', en: 'Send this sample request to us on WhatsApp' },
    sendNote: { ar: 'هذا طلب موعد. يرد الصالون على واتساب ليؤكد الوقت أو يقترح غيره.', en: 'This is a request. The salon replies on WhatsApp to confirm the time or offer another.' },
    sendNoteSample: { ar: 'هذا صالون وهمي، فتصلنا الرسالة نحن في شام للتقنية لا صالوناً. هكذا تبدو الرسالة التي يستلمها صالونك.', en: 'This salon is made up, so the message reaches us at Techno-Sham, not a salon. This is how the message to your salon looks.' },
    eName: { ar: 'اكتب اسمك.', en: 'Enter your name.' }, ePhone: { ar: 'اكتب رقماً عراقياً يبدأ بـ 07، مثل 0770 123 4567.', en: 'Enter an Iraqi number that starts with 07, like 0770 123 4567.' },
    h5: { ar: 'فُتح واتساب برسالة الطلب', en: 'WhatsApp opened with your request' },
    doneP: { ar: 'اضغط إرسال في واتساب إن لم تفعل. الموعد غير مؤكد حتى يرد الصالون.', en: 'Press send in WhatsApp if you haven’t. The time isn’t confirmed until the salon replies.' },
    again: { ar: 'افتح واتساب مرة أخرى', en: 'Open WhatsApp again' }, restart: { ar: 'اطلب موعداً آخر', en: 'Request another time' },
    hdr: { ar: 'طلب موعد', en: 'Appointment request' }, hdrSample: { ar: 'طلب موعد تجريبي من قالب الصالون', en: 'Sample request from the salon template' },
    service: { ar: 'الخدمة', en: 'Service' }, stylist: { ar: 'الموظفة', en: 'Stylist' }, when: { ar: 'الموعد', en: 'When' }, price: { ar: 'السعر', en: 'Price' },
    by: { ar: 'قالب من شام للتقنية', en: 'A template by Techno-Sham' }, today: { ar: 'اليوم', en: 'Today' }, tomorrow: { ar: 'غداً', en: 'Tomorrow' }
  };
  let C; try { C = await (await fetch('salon.json', { cache: 'no-cache' })).json(); } catch (e) { $('#book').textContent = 'تعذّر التحميل. / Could not load.'; return; }
  const TZ = C.timezone || 'Asia/Baghdad', STEP = C.step || 30, money = n => Kit.money(n, C.currency);
  const st = { cat: '', svc: null, who: 'any', day: null, time: null };
  function nowParts() { const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const g = k => +p.find(x => x.type === k).value; return { d: new Date(Date.UTC(g('year'), g('month') - 1, g('day'), 12)), min: g('hour') * 60 + g('minute') }; }
  const iso = d => d.toISOString().slice(0, 10);
  const mins = s => { const [a, b] = s.split(':'); return +a * 60 + +b; };
  const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const able = () => C.staff.filter(s => s.does.includes(st.svc.cat));
  /* start times where the whole service fits inside the stylist's hours; today only from an hour ahead */
  function slotsFor(s, d, i, nowMin) {
    if ((C.closedDates || []).includes(iso(d))) return [];
    const out = []; (s.week[d.getUTCDay()] || []).forEach(([a, b]) => { for (let m = mins(a); m + st.svc.mins <= mins(b); m += STEP) if (i > 0 || m >= nowMin + 60) out.push(m); });
    return out;
  }
  /* for "anyone free" a time is open if at least one stylist who does the service has it */
  function slots(d, i, nowMin) { const who = st.who === 'any' ? able() : able().filter(s => s.id === st.who);
    return [...new Set(who.flatMap(s => slotsFor(s, d, i, nowMin)))].sort((a, b) => a - b); }
  function daysList() { const { d: today, min } = nowParts(); return Array.from({ length: C.days || 14 }, (_, i) => { const d = new Date(today); d.setUTCDate(d.getUTCDate() + i); return { d, i, slots: slots(d, i, min) }; }); }
  const loc = () => Kit.L === 'ar' ? 'ar-IQ-u-nu-latn' : 'en-GB';
  const dayName = x => x.i === 0 ? t(W.today) : x.i === 1 ? t(W.tomorrow) : new Intl.DateTimeFormat(loc(), { weekday: 'short', timeZone: 'UTC' }).format(x.d);
  const fullDate = x => new Intl.DateTimeFormat(loc(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(x.d);
  const clock = m => { const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'), h12 = ((h + 11) % 12) + 1; return Kit.L === 'ar' ? `${h12}:${mm} ${h < 12 ? 'ص' : 'م'}` : `${h12}:${mm} ${h < 12 ? 'AM' : 'PM'}`; };
  const svcLine = s => `${t(s.name)} · ${s.mins} ${t(W.min)} · ${money(s.price)}`;
  const staffName = () => st.who === 'any' ? t(W.any) : t(C.staff.find(s => s.id === st.who).name);

  function go(n, quiet) { ['s1', 's2', 's3', 's4'].forEach((id, i) => $('#' + id).hidden = i !== n - 1);
    $('#steps').innerHTML = W.steps.map((s, i) => `<li class="${i + 1 === n ? 'on' : i + 1 < n ? 'done' : ''}"${i + 1 === n ? ' aria-current="step"' : ''}>${esc(t(s))}</li>`).join('');
    $('#steps').hidden = n === 4; if (quiet) return; const h = $(`#s${n} h2`); h.tabIndex = -1; h.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }
  function header() {
    const ar = Kit.L === 'ar'; document.title = `${t(C.name)} | ${ar ? 'حجز موعد' : 'Book a visit'}`;
    $('#skip').textContent = t(W.skip); $('#mark').textContent = t(C.mark); $('#bizName').textContent = t(C.name); $('#tagline').textContent = t(C.tagline);
    $('#langBtn').textContent = ar ? 'EN' : 'ع'; $('#langBtn').lang = ar ? 'en' : 'ar'; $('#langBtn').setAttribute('aria-label', ar ? 'English' : 'العربية');
    $('#sample').hidden = !C.sample; $('#sampleTxt').textContent = t(W.sample); $('#sampleLink').textContent = t(W.sampleLink);
    $('#foot').innerHTML = `${esc(t(C.address))} · <a href="../../">${esc(t(W.by))}</a>`;
    ['h1', 'h2', 'h3', 'h4', 'h5', 'hStaff', 'hDay', 'noTimes', 'doneP', 'restart'].forEach(k => { $('#' + k).textContent = t(W[k]); });
    $('#peekS').textContent = t(W.peek); $('#again').textContent = t(W.again); $('#back1').textContent = $('#back2').textContent = t(W.back);
    $('#nameL').textContent = t(W.name); $('#phoneL').textContent = t(W.phone); $('#noteL').textContent = t(W.note);
    $('#send').textContent = t(C.sample ? W.sendSample : W.send); $('#sendNote').textContent = t(C.sample ? W.sendNoteSample : W.sendNote);
  }
  function services() {
    $('#cats').innerHTML = [['', W.all], ...Object.entries(C.cats)].map(([k, n]) => `<button type="button" data-cat="${k}" aria-pressed="${st.cat === k}">${esc(t(n))}</button>`).join('');
    $('#svcs').innerHTML = C.services.filter(s => !st.cat || s.cat === st.cat).map(s => `<button type="button" class="svc" data-svc="${s.id}"><span class="grow"><b>${esc(t(s.name))}</b><small><bdi>${s.mins}</bdi> ${esc(t(W.min))}</small></span><span class="price">${esc(money(s.price))}</span></button>`).join('');
  }
  function timeStep() {
    $('#pick1').textContent = svcLine(st.svc);
    $('#staff').innerHTML = [['any', W.any], ...able().map(s => [s.id, s.name])].map(([k, n]) => `<button type="button" data-who="${k}" aria-pressed="${st.who === k}">${esc(t(n))}</button>`).join('');
    const list = daysList(); if (!st.day || !list.find(x => iso(x.d) === st.day && x.slots.length)) { const f = list.find(x => x.slots.length); st.day = f ? iso(f.d) : null; }
    $('#days').innerHTML = list.map(x => `<button type="button" data-day="${iso(x.d)}" aria-pressed="${iso(x.d) === st.day}" ${x.slots.length ? '' : 'disabled'} aria-label="${esc(fullDate(x))}"><small>${esc(dayName(x))}</small><b>${x.d.getUTCDate()}</b></button>`).join('');
    const x = list.find(y => iso(y.d) === st.day), s = x ? x.slots : [];
    $('#times').innerHTML = s.map(m => `<button type="button" data-time="${m}"><bdi>${esc(clock(m))}</bdi></button>`).join('');
    $('#noTimes').hidden = s.length > 0;
  }
  function pickBox() { const x = daysList().find(y => iso(y.d) === st.day);
    $('#pick').innerHTML = `${esc(svcLine(st.svc))}<small>${esc(staffName())} · ${esc(x ? fullDate(x) : '')} · <bdi>${esc(clock(st.time))}</bdi></small>`; }
  function message() { const x = daysList().find(y => iso(y.d) === st.day), note = $('#pnote').value.trim();
    return [`*${t(C.sample ? W.hdrSample : W.hdr)}* · ${t(C.name)}`, '',
      `${t(W.service)}: ${t(st.svc.name)} (${st.svc.mins} ${t(W.min)})`, `${t(W.price)}: ${money(st.svc.price)}`,
      `${t(W.stylist)}: ${staffName()}`, `${t(W.when)}: ${x ? fullDate(x) : ''} ${clock(st.time)} (${st.day} ${hm(st.time)})`,
      `${t(W.name)}: ${$('#pname').value.trim()}`, `${t(W.phone)}: ${$('#pphone').value.trim()}`].concat(note ? [`${Kit.L === 'ar' ? 'ملاحظة' : 'Note'}: ${note}`] : []).join('\n'); }
  const refresh = () => { if (st.svc && st.time != null) $('#msg').textContent = message(); };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const ds = b.dataset;
    if ('cat' in ds) { st.cat = ds.cat; services(); $(`[data-cat="${st.cat}"]`)?.focus(); }
    else if (ds.svc) { st.svc = C.services.find(s => s.id === ds.svc); st.who = 'any'; st.day = null; timeStep(); go(2); }
    else if (ds.who) { st.who = ds.who; st.day = null; timeStep(); $(`[data-who="${ds.who}"]`).focus(); }
    else if (ds.day) { st.day = ds.day; timeStep(); $(`[data-day="${ds.day}"]`).focus(); }
    else if (ds.time) { st.time = +ds.time; pickBox(); refresh(); go(3); }
    else if (b.id === 'back1') { services(); go(1); } else if (b.id === 'back2') { timeStep(); go(2); }
    else if (b.id === 'restart') { st.svc = null; st.time = null; services(); go(1); }
  });
  $('#form').addEventListener('input', refresh);
  function check(el, err, ok, w) { el.setAttribute('aria-invalid', ok ? 'false' : 'true'); const e = $(err); e.hidden = ok; e.textContent = t(w); ok ? el.removeAttribute('aria-describedby') : el.setAttribute('aria-describedby', err.slice(1)); return ok; }
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const okN = check($('#pname'), '#nameE', $('#pname').value.trim().length > 1, W.eName), okP = check($('#pphone'), '#phoneE', Kit.phoneOk($('#pphone').value), W.ePhone);
    if (!okN) return $('#pname').focus(); if (!okP) return $('#pphone').focus();
    const url = Kit.wa(C.whatsapp, message()); $('#again').href = url; window.open(url, '_blank', 'noopener'); go(4);
  });
  $('#langBtn').onclick = () => Kit.setLang(Kit.L === 'ar' ? 'en' : 'ar');
  Kit.onLang(() => { header(); services(); if (st.svc) timeStep(); if (st.time != null) { pickBox(); refresh(); } go((['s1', 's2', 's3', 's4'].findIndex(id => !$('#' + id).hidden) + 1) || 1, true); });
  Kit.init();
})();
