/* Clinic booking: pick a doctor, a day and a time, then send the request on WhatsApp. The clinic confirms. */
(async () => {
  const $ = s => document.querySelector(s), { t, esc } = Kit;
  const W = {
    skip: { ar: 'انتقل إلى الحجز', en: 'Skip to booking' },
    sample: { ar: 'عيادة وهمية للعرض: الأطباء والمواعيد أمثلة. هذا قالب نبنيه لعيادتك بأطبائك وساعاتك.', en: 'A made-up clinic for show: the doctors and hours are examples. We build this for your clinic with your own doctors and hours.' },
    sampleLink: { ar: 'عن هذا القالب', en: 'About this template' },
    steps: [{ ar: 'الطبيب', en: 'Doctor' }, { ar: 'الموعد', en: 'Time' }, { ar: 'بياناتك', en: 'Your details' }],
    h1: { ar: 'اختر الطبيب', en: 'Choose a doctor' }, all: { ar: 'الكل', en: 'All' },
    next: { ar: 'أقرب موعد:', en: 'Next opening:' }, none: { ar: 'لا مواعيد في الأيام القادمة', en: 'No openings in the coming days' },
    h2: { ar: 'اختر اليوم والوقت', en: 'Choose a day and time' }, h3: { ar: 'الأوقات المتاحة', en: 'Available times' },
    noTimes: { ar: 'لا أوقات متبقية في هذا اليوم. اختر يوماً آخر.', en: 'No times left on this day. Choose another day.' },
    back: { ar: 'رجوع', en: 'Back' }, h4: { ar: 'بياناتك', en: 'Your details' },
    me: { ar: 'الموعد لي', en: 'For me' }, other: { ar: 'لشخص آخر', en: 'For someone else' },
    name: { ar: 'اسم المريض', en: 'Patient’s name' }, phone: { ar: 'رقم هاتف للتواصل', en: 'Phone number to reach you' },
    first: { ar: 'أول زيارة', en: 'First visit' }, follow: { ar: 'مراجعة', en: 'Follow-up' },
    privacy: { ar: 'لا نطلب سبب الزيارة هنا. تخبر به الطبيب في العيادة.', en: 'We don’t ask the reason for the visit here. You tell the doctor at the clinic.' },
    peek: { ar: 'اعرض الرسالة التي ستصل', en: 'See the message that will be sent' },
    send: { ar: 'أرسل طلب الموعد على واتساب', en: 'Send the request on WhatsApp' },
    sendSample: { ar: 'أرسل الطلب التجريبي إلينا على واتساب', en: 'Send this sample request to us on WhatsApp' },
    sendNote: { ar: 'هذا طلب موعد. ترد العيادة على واتساب لتؤكد الوقت أو تقترح غيره.', en: 'This is a request. The clinic replies on WhatsApp to confirm the time or offer another.' },
    sendNoteSample: { ar: 'هذه عيادة وهمية، فتصلنا الرسالة نحن في شام للتقنية لا عيادة. هكذا تبدو الرسالة التي تستلمها عيادتك.', en: 'This clinic is made up, so the message reaches us at Techno-Sham, not a clinic. This is how the message to your clinic looks.' },
    eName: { ar: 'اكتب اسم المريض.', en: 'Enter the patient’s name.' }, ePhone: { ar: 'اكتب رقماً عراقياً يبدأ بـ 07، مثل 0770 123 4567.', en: 'Enter an Iraqi number that starts with 07, like 0770 123 4567.' },
    h5: { ar: 'فُتح واتساب برسالة الطلب', en: 'WhatsApp opened with your request' },
    doneP: { ar: 'اضغط إرسال في واتساب إن لم تفعل. الموعد غير مؤكد حتى ترد العيادة.', en: 'Press send in WhatsApp if you haven’t. The time isn’t confirmed until the clinic replies.' },
    again: { ar: 'افتح واتساب مرة أخرى', en: 'Open WhatsApp again' }, restart: { ar: 'اطلب موعداً آخر', en: 'Request another time' },
    hdr: { ar: 'طلب موعد', en: 'Appointment request' }, hdrSample: { ar: 'طلب موعد تجريبي من قالب العيادة', en: 'Sample request from the clinic template' },
    doctor: { ar: 'الطبيب', en: 'Doctor' }, when: { ar: 'الموعد', en: 'When' }, patient: { ar: 'المريض', en: 'Patient' }, visit: { ar: 'نوع الزيارة', en: 'Visit' },
    forOther: { ar: '(لشخص آخر)', en: '(for someone else)' },
    by: { ar: 'قالب من شام للتقنية', en: 'A template by Techno-Sham' }, today: { ar: 'اليوم', en: 'Today' }, tomorrow: { ar: 'غداً', en: 'Tomorrow' }
  };
  let C; try { C = await (await fetch('clinic.json', { cache: 'no-cache' })).json(); } catch (e) { $('#book').textContent = 'تعذّر التحميل. / Could not load.'; return; }
  const TZ = C.timezone || 'Asia/Baghdad';
  const st = { spec: '', doc: null, day: null, time: null, who: 'me', kind: 'first' };
  /* today in the clinic's time zone, as a UTC date at noon so day arithmetic never slips */
  function nowParts() { const p = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const g = k => +p.find(x => x.type === k).value; return { d: new Date(Date.UTC(g('year'), g('month') - 1, g('day'), 12)), min: g('hour') * 60 + g('minute') }; }
  const iso = d => d.toISOString().slice(0, 10);
  const mins = s => { const [a, b] = s.split(':'); return +a * 60 + +b; };
  const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  function slots(doc, d, i, nowMin) {
    if ((C.closedDates || []).includes(iso(d))) return [];
    const out = []; (doc.week[d.getUTCDay()] || []).forEach(([a, b]) => { for (let m = mins(a); m + doc.slot <= mins(b); m += doc.slot) if (i > 0 || m >= nowMin + 60) out.push(m); });
    return out;
  }
  function daysFor(doc) { const { d: today, min } = nowParts(); return Array.from({ length: C.days || 14 }, (_, i) => { const d = new Date(today); d.setUTCDate(d.getUTCDate() + i); return { d, i, slots: slots(doc, d, i, min) }; }); }
  const loc = () => Kit.L === 'ar' ? 'ar-IQ-u-nu-latn' : 'en-GB';
  const dayName = (x, long) => x.i === 0 ? t(W.today) : x.i === 1 ? t(W.tomorrow) : new Intl.DateTimeFormat(loc(), { weekday: long ? 'long' : 'short', timeZone: 'UTC' }).format(x.d);
  const fullDate = x => new Intl.DateTimeFormat(loc(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(x.d);
  const clock = m => { const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'), ar = Kit.L === 'ar'; const h12 = ((h + 11) % 12) + 1;
    return ar ? `${h12}:${mm} ${h < 12 ? 'ص' : 'م'}` : `${h12}:${mm} ${h < 12 ? 'AM' : 'PM'}`; };

  function go(n, quiet) { ['s1', 's2', 's3', 's4'].forEach((id, i) => $('#' + id).hidden = i !== n - 1);
    $('#steps').innerHTML = W.steps.map((s, i) => `<li class="${i + 1 === n ? 'on' : i + 1 < n ? 'done' : ''}"${i + 1 === n ? ' aria-current="step"' : ''}>${esc(t(s))}</li>`).join('');
    $('#steps').hidden = n === 4; if (quiet) return; const h = $(`#s${n} h2`); h.tabIndex = -1; h.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }
  function header() {
    const ar = Kit.L === 'ar'; document.title = `${t(C.name)} | ${ar ? 'حجز موعد' : 'Book a visit'}`;
    $('#skip').textContent = t(W.skip); $('#mark').textContent = t(C.mark); $('#bizName').textContent = t(C.name); $('#tagline').textContent = t(C.tagline);
    $('#langBtn').textContent = ar ? 'EN' : 'ع'; $('#langBtn').lang = ar ? 'en' : 'ar'; $('#langBtn').setAttribute('aria-label', ar ? 'English' : 'العربية');
    $('#sample').hidden = !C.sample; $('#sampleTxt').textContent = t(W.sample); $('#sampleLink').textContent = t(W.sampleLink);
    $('#foot').innerHTML = `${esc(t(C.address))} · <a href="../../">${esc(t(W.by))}</a>`;
    ['h1', 'h2', 'h3', 'h4', 'h5', 'noTimes', 'privacy', 'peek', 'doneP', 'restart'].forEach(k => { const el = $('#' + (k === 'peek' ? 'peekS' : k)); if (el) el.textContent = t(W[k]); });
    $('#again').textContent = t(W.again); $('#back1').textContent = $('#back2').textContent = t(W.back);
    $('#nameL').textContent = t(W.name); $('#phoneL').textContent = t(W.phone);
    $('#send').textContent = t(C.sample ? W.sendSample : W.send); $('#sendNote').textContent = t(C.sample ? W.sendNoteSample : W.sendNote);
  }
  function docs() {
    const specs = [...new Map(C.doctors.map(d => [d.spec.en, d.spec])).values()];
    $('#specs').innerHTML = [['', W.all], ...specs.map(s => [s.en, s])].map(([k, s]) => `<button type="button" data-spec="${esc(k)}" aria-pressed="${st.spec === k}">${esc(t(s))}</button>`).join('');
    $('#docs').innerHTML = C.doctors.filter(d => !st.spec || d.spec.en === st.spec).map(d => {
      const n = daysFor(d).find(x => x.slots.length);
      return `<button type="button" class="doc" data-doc="${d.id}"><span class="av" aria-hidden="true">${esc(t(d.name).replace(/^(د\.|Dr\.)\s*/, '').charAt(0))}</span><span><b>${esc(t(d.name))}</b><small>${esc(t(d.spec))}</small></span>
      <span class="next">${n ? `${esc(t(W.next))} ${esc(dayName(n, true))} <bdi>${esc(clock(n.slots[0]))}</bdi>` : esc(t(W.none))}</span></button>`; }).join('');
  }
  function days() {
    const list = daysFor(st.doc); if (!st.day || !list.find(x => iso(x.d) === st.day && x.slots.length)) st.day = list.find(x => x.slots.length) ? iso(list.find(x => x.slots.length).d) : null;
    $('#days').innerHTML = list.map(x => `<button type="button" data-day="${iso(x.d)}" aria-pressed="${iso(x.d) === st.day}" ${x.slots.length ? '' : 'disabled'} aria-label="${esc(fullDate(x))}"><small>${esc(dayName(x))}</small><b>${x.d.getUTCDate()}</b></button>`).join('');
    const x = list.find(y => iso(y.d) === st.day), s = x ? x.slots : [];
    $('#times').innerHTML = s.map(m => `<button type="button" data-time="${m}"><bdi>${esc(clock(m))}</bdi></button>`).join('');
    $('#noTimes').hidden = s.length > 0;
    $('#days [aria-pressed=true]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }
  function pickBox() { const x = daysFor(st.doc).find(y => iso(y.d) === st.day);
    $('#pick').innerHTML = `${esc(t(st.doc.name))} · ${esc(t(st.doc.spec))}<small>${esc(fullDate(x))} · <bdi>${esc(clock(st.time))}</bdi></small>`; }
  function segs() {
    $('#who').innerHTML = [['me', W.me], ['other', W.other]].map(([k, w]) => `<button type="button" data-who="${k}" aria-pressed="${st.who === k}">${esc(t(w))}</button>`).join('');
    $('#kind').innerHTML = [['first', W.first], ['follow', W.follow]].map(([k, w]) => `<button type="button" data-kind="${k}" aria-pressed="${st.kind === k}">${esc(t(w))}</button>`).join('');
  }
  function message() {
    const x = daysFor(st.doc).find(y => iso(y.d) === st.day);
    return [`*${t(C.sample ? W.hdrSample : W.hdr)}* · ${t(C.name)}`, '',
      `${t(W.doctor)}: ${t(st.doc.name)} (${t(st.doc.spec)})`,
      `${t(W.when)}: ${x ? fullDate(x) : ''} ${clock(st.time)} (${st.day} ${hm(st.time)})`,
      `${t(W.patient)}: ${$('#pname').value.trim()}${st.who === 'other' ? ' ' + t(W.forOther) : ''}`,
      `${t(W.phone)}: ${$('#pphone').value.trim()}`,
      `${t(W.visit)}: ${t(st.kind === 'first' ? W.first : W.follow)}`].join('\n');
  }
  const refresh = () => { if (st.doc && st.time != null) $('#msg').textContent = message(); };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const ds = b.dataset;
    if ('spec' in ds) { st.spec = ds.spec; docs(); $(`[data-spec="${CSS.escape(st.spec)}"]`)?.focus(); }
    else if (ds.doc) { st.doc = C.doctors.find(d => d.id === ds.doc); st.day = null; days(); go(2); }
    else if (ds.day) { st.day = ds.day; days(); $(`[data-day="${ds.day}"]`).focus(); }
    else if (ds.time) { st.time = +ds.time; pickBox(); segs(); refresh(); go(3); }
    else if (ds.who) { st.who = ds.who; segs(); refresh(); $(`[data-who="${ds.who}"]`).focus(); }
    else if (ds.kind) { st.kind = ds.kind; segs(); refresh(); $(`[data-kind="${ds.kind}"]`).focus(); }
    else if (b.id === 'back1') { docs(); go(1); } else if (b.id === 'back2') { days(); go(2); }
    else if (b.id === 'restart') { st.doc = null; st.time = null; docs(); go(1); }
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
  Kit.onLang(() => { header(); docs(); if (st.doc) days(); if (st.time != null) { pickBox(); segs(); refresh(); } go((['s1', 's2', 's3', 's4'].findIndex(id => !$('#' + id).hidden) + 1) || 1, true); });
  Kit.init();
})();
