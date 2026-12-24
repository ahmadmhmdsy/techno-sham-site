/* Techno-Sham site: the astrolabe journey. Content lives in content.js. */

{
const NAMES={rete:{ar:'الرئيسية',en:'Home'},work:{ar:'أعمالنا',en:'Our work'},build:{ar:'كيف نعمل',en:'How we work'},svc:{ar:'خدماتنا',en:'Services'},faq:{ar:'أسئلة',en:'Questions'},start:{ar:'اطلب مشروعك',en:'Start a project',keep:true}};
TS.nav([['#work',NAMES.work],['projects/',{ar:'كل المشاريع',en:'All projects'}],['#svc',NAMES.svc],['#start',NAMES.start]]);
const $=s=>document.querySelector(s), P=TS.projects, cv=$('#sky'), cx=cv.getContext('2d');
const CH=[...document.querySelectorAll('.ch')];
const E={ring:$('#ring'),rcopy:$('#rcopy'),cue:$('#cue'),nodes:$('#nodes'),slot:$('#slot'),code:$('#code'),rail:$('#rail'),card:$('#card')};
const TICKS='<span class="ticks"><i></i><i></i><i></i><i></i></span>';
const LITE=!!(navigator.connection&&navigator.connection.saveData)||(navigator.deviceMemory||8)<=2;
let W,H,cur='',loc=0,t=0,mx=-1e4,my=-1e4;

/* ---- the astrolabe ring: one fixed object for the whole site ---- */
(function ring(){ let s='<g fill="none" stroke="#2EC4B6">';
 s+='<circle r="480" stroke-opacity=".35"/><circle r="462" stroke-opacity=".2"/><circle r="330" stroke-opacity=".18"/><circle r="200" stroke-opacity=".12"/>';
 for(let d=0;d<360;d+=2){ const a=d*Math.PI/180,l=d%30===0?24:d%10===0?14:7, r1=480-l; s+=`<line x1="${Math.cos(a)*480}" y1="${Math.sin(a)*480}" x2="${Math.cos(a)*r1}" y2="${Math.sin(a)*r1}" stroke-opacity="${d%30===0?.7:.35}"/>`; }
 for(let k=0;k<8;k++){ const a=k*Math.PI/4; s+=`<line x1="${Math.cos(a)*330}" y1="${Math.sin(a)*330}" x2="${Math.cos(a)*462}" y2="${Math.sin(a)*462}" stroke-opacity=".18"/>`; }
 s+='</g><g fill="#2EC4B6" fill-opacity=".55" font-family="JetBrains Mono" font-size="15" text-anchor="middle">';
 for(let d=0;d<360;d+=30){ const a=(d-90)*Math.PI/180; s+=`<text x="${Math.cos(a)*432}" y="${Math.sin(a)*432+5}" transform="rotate(${d} ${Math.cos(a)*432} ${Math.sin(a)*432})">${d}</text>`; }
 s+='</g><g fill="none" stroke="#F4B942" stroke-opacity=".5" stroke-width="1.5"><rect x="-150" y="-150" width="300" height="300"/><rect x="-150" y="-150" width="300" height="300" transform="rotate(45)"/></g>';
 E.ring.innerHTML=s; })();

/* ---- sky: one particle system (letters -> stars -> constellation). It only runs while something moves. ---- */
let pts=[], word=-1, scat=false, SC={};
const words=()=>TS.L==='ar'?['شام للتقنية','مواقع','تطبيقات']:['Techno-Sham','Websites','Apps'];
const rnd=n=>{const x=Math.sin(n*9301+49297)*233280;return x-Math.floor(x);};
function size(){const d=LITE?1:Math.min(W<700?1.5:2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);word=-1;SC={};boxC=null;ctrC=null;pts.forEach((p,i)=>{p.sx=rnd(i)*W;p.sy=rnd(i+3)*H;});placeNodes();kick();}
/* the name is drawn on a small canvas (one pixel per sampling step) so phones read far fewer pixels */
/* the free part of the screen beside or above the hero text: the letters and the constellation live there, never under the text */
let boxC=null;
function box(){ if(boxC) return boxC;
 const cl=E.rcopy.offsetLeft, cw=E.rcopy.offsetWidth, ct=E.rcopy.offsetTop||H*.55, m=24;
 if(cw&&W>900){ const ar=TS.L==='ar', x0=ar?90:cl+cw+m*2, x1=ar?cl-m*2:W-90;   /* 90px keeps clear of the chapter rail */
  if(x1-x0>=400) return boxC={x:(x0+x1)/2,y:H*.45,w:x1-x0,h:H*.5,side:true}; }
 const y0=70,y1=Math.max(y0+160,ct-16); return boxC={x:W/2,y:(y0+y1)/2,w:W-m*2,h:y1-y0,side:false}; }
function sample(w){const fam=TS.L==='ar'?'"Reem Kufi"':'"Space Grotesk"',m0=document.createElement('canvas').getContext('2d'),b=box();
 let fs=Math.min(b.h*.5,b.w/(w.length*.5));m0.font=`700 ${fs}px ${fam}`;const m=m0.measureText(w).width;if(m>b.w*.9)fs*=b.w*.9/m;
 const st=Math.max(3,Math.round(fs/26)),ow=Math.ceil(W/st),oh=Math.ceil(H/st),o=document.createElement('canvas');o.width=ow;o.height=oh;
 const ox=o.getContext('2d',{willReadFrequently:true});ox.scale(1/st,1/st);ox.font=`700 ${fs}px ${fam}`;ox.textAlign='center';ox.textBaseline='middle';ox.fillStyle='#fff';ox.fillText(w,b.x,b.y);
 const d=ox.getImageData(0,0,ow,oh).data,out=[];for(let y=0;y<oh;y++)for(let x=0;x<ow;x++)if(d[(y*ow+x)*4+3]>128)out.push([(x+(rnd(x*13+y*7)-.5)*.6)*st,(y+(rnd(x*5+y*11+1)-.5)*.6)*st]);return out;}   /* a little jitter so the name reads as stars, not a dot-matrix sign */
function form(k){const key=TS.L+k,tg=SC[key]||(SC[key]=sample(words()[k]));if(!tg.length)return;
 while(pts.length<Math.max(tg.length,LITE?200:W<700?350:700)){const i=pts.length;pts.push({x:rnd(i)*W,y:rnd(i+3)*H,vx:0,vy:0,sx:rnd(i)*W,sy:rnd(i+3)*H,r:rnd(i+5)**3*1.5+.4,tw:rnd(i+9)*6,g:rnd(i+2)<.06});}
 pts.forEach((p,i)=>{const q=tg[i%tg.length];p.tx=i<tg.length?q[0]:p.sx;p.ty=i<tg.length?q[1]:p.sy;if(!TS.RM){p.vx+=(Math.random()-.5)*14;p.vy+=(Math.random()-.5)*14;}});scat=false;}
function scatter(){if(scat)return;scat=true;pts.forEach(p=>{p.tx=p.sx;p.ty=p.sy;if(!TS.RM){p.vx+=(Math.random()-.5)*26;p.vy+=(Math.random()-.5)*26;}});}
const SN=[{ar:'النسر الطائر',en:'Altair',m:'the flying eagle'},{ar:'الدبران',en:'Aldebaran',m:'the follower'},{ar:'فم الحوت',en:'Fomalhaut',m:'mouth of the fish'},{ar:'رجل الجبّار',en:'Rigel',m:'foot of the giant'},{ar:'النيّر',en:'Alnair',m:'the bright one'},{ar:'ذنب الدجاجة',en:'Deneb',m:'tail of the hen'},{ar:'يد الجوزاء',en:'Betelgeuse',m:'hand of al-Jawza'},{ar:'النسر الواقع',en:'Vega',m:'the swooping eagle'}];
/* the star line under a project name: Arabic name with its common name, or the English name with its meaning */
const starLine=s=>TS.L==='ar'?`${s.ar} · <span lang="en">${s.en}</span>`:`${s.en} · ${s.m} (<span lang="ar">${s.ar}</span>)`;
const nodes=SN.map((s,i)=>({s,p:P[i]||null}));
let ctrC=null;
function ctr(){ if(ctrC) return ctrC; const b=box();   /* labels hang 60px below each star, so leave room */
 return ctrC={x:b.x,y:b.y-(b.side?0:10),R:Math.max(60,Math.min(b.w*.36,b.h/2-46,H*.26))}; }
function npos(i){const c=ctr(),a=-Math.PI/2+i*Math.PI/4+rot*.4;return{x:c.x+Math.cos(a)*c.R,y:c.y+Math.sin(a)*c.R};}
let NB=[];
function buildNodes(){E.nodes.innerHTML=nodes.map((n,i)=>{const nm=n.p?TS.t(n.p.name):(TS.L==='ar'?'مشروعك':'Your project');const al=n.p?nm:(TS.L==='ar'?'مكان لمشروعك':'A place for your project');
 return `<button type="button" data-i="${i}" aria-expanded="false" aria-label="${TS.esc(al+' · '+(TS.L==='ar'?n.s.ar:n.s.en))}"><span aria-hidden="true"><b>${TS.L==='ar'?n.s.ar:n.s.en}</b>${nm}</span></button>`;}).join('');NB=[...E.nodes.children];placeNodes();}
function placeNodes(){if(!W)return;NB.forEach((el,i)=>{const p=npos(i);el.style.transform=`translate3d(${p.x}px,${p.y}px,0) translate(-50%,-50%)`;});}
let rot=0, cons=0, raf=0, fc=0;
function kick(){ if(!raf) raf=requestAnimationFrame(frame); }
function frame(){
 raf=0; if(document.hidden||!W) return;
 t+=.016; const hero=cur==='rete';
 cx.fillStyle=(TS.RM||!hero)?'#0A1424':'rgba(10,20,36,.34)'; cx.fillRect(0,0,W,H);
 if(hero&&loc<.42){const k=Math.min(2,Math.floor(loc/.14));if(k!==word){word=k;form(k);}} else scatter();
 let moving=false;
 for(const p of pts){ if(hero){const dx=p.x-mx,dy=p.y-my,d2=dx*dx+dy*dy;if(d2<7000){const f=(7000-d2)/7000*2.2;p.vx+=dx*f*.03;p.vy+=dy*f*.03;}}
  if(TS.RM){p.x=p.tx;p.y=p.ty;}else{p.vx+=(p.tx-p.x)*.05;p.vy+=(p.ty-p.y)*.05;p.vx*=.84;p.vy*=.84;p.x+=p.vx;p.y+=p.vy;if(!moving&&(Math.abs(p.vx)>.04||Math.abs(p.vy)>.04))moving=true;}
  const tw=hero&&scat&&!TS.RM?.5+.5*Math.sin(t*2+p.tw):1; cx.globalAlpha=tw*(hero?1:.45); cx.fillStyle=p.g?'#F4B942':(scat?'#ffffff':'#bff3ec'); const s=scat?p.r:2; cx.fillRect(p.x,p.y,s,s); }
 cx.globalAlpha=1;
 const tc=hero&&loc>.45?1:0; cons+=(tc-cons)*(TS.RM?1:.06); if(Math.abs(tc-cons)<.005) cons=tc; else moving=true;
 if(cons>.01){ const N=nodes.map((_,i)=>npos(i)); cx.lineWidth=1.2;
  for(let i=0;i<8;i++){const a=N[i],b=N[(i+3)%8],sg=Math.min(1,Math.max(0,cons*8-i));if(sg<=0)continue;cx.strokeStyle=(nodes[i].p&&nodes[(i+3)%8].p)?`rgba(244,185,66,${.6*cons})`:`rgba(46,196,182,${.4*cons})`;cx.beginPath();cx.moveTo(a.x,a.y);cx.lineTo(a.x+(b.x-a.x)*sg,a.y+(b.y-a.y)*sg);cx.stroke();}
  N.forEach((q,i)=>{const on=nodes[i].p,rr=(on?5:3)+(TS.RM?0:Math.sin(t*3+i)*.7);const g=cx.createRadialGradient(q.x,q.y,0,q.x,q.y,rr*7);g.addColorStop(0,on?`rgba(255,231,173,${.9*cons})`:`rgba(46,196,182,${.6*cons})`);g.addColorStop(1,'rgba(255,231,173,0)');cx.fillStyle=g;cx.beginPath();cx.arc(q.x,q.y,rr*7,0,7);cx.fill();cx.globalAlpha=cons;cx.fillStyle=on?'#fff8e6':'#9fe6de';cx.beginPath();cx.arc(q.x,q.y,rr*.7,0,7);cx.fill();cx.globalAlpha=1;});
  placeNodes(); }
 /* the hero keeps breathing (twinkle) while it is on screen; elsewhere the sky holds still and the loop sleeps */
 if(!TS.RM&&(moving||hero)) kick();
}
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;if(cur==='rete')kick();},{passive:true});
addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){mx=my=-1e4;}},{passive:true});
document.addEventListener('visibilitychange',kick);

/* ---- star cards ---- */
let openI=-1;
function openCard(i){const n=nodes[i],c=E.card;openI=i;NB.forEach((b,k)=>b.setAttribute('aria-expanded',k===i));
 const ar=TS.L==='ar';
 c.innerHTML=TICKS+`<button class="ts-btn cls" type="button" id="cls">${ar?'إغلاق':'Close'}</button>`+(n.p?`<h2 class="disp" id="cardT">${TS.t(n.p.name)}</h2><p class="star">${starLine(n.s)}</p><p>${TS.t(n.p.line)}</p><p class="note">${TS.t(n.p.tag)}</p><div class="dvw">${TS.device(n.p)}</div>${n.p.try?`<a class="ts-btn wa" href="${n.p.try.href}?lang=${TS.L}">${TS.t(n.p.try)}</a>`:''}${n.p.page?`<a class="ts-btn${n.p.try?'':' wa'}" href="projects/${n.p.page}/">${n.p.cta?TS.t(n.p.cta):(ar?'صفحة المشروع والتنزيل':'Project page and download')}</a>`:''}`:`<h2 class="disp" id="cardT">${ar?'هذا النجم ينتظر مشروعك':'This star is waiting for your project'}</h2><p class="star">${starLine(n.s)}</p><p>${ar?'أخبرنا بما تحتاج، ونضيف نجمك إلى السماء.':'Tell us what you need, and we\u2019ll add your star to the sky.'}</p><a class="ts-btn wa" href="#start">${ar?'صف مشروعك':'Describe your project'}</a>`);
 c.inert=false;c.classList.add('open');$('#cls').addEventListener('click',closeCard);$('#cls').focus();}
function closeCard(){E.card.classList.remove('open');E.card.inert=true;const b=NB[openI];openI=-1;NB.forEach(x=>x.setAttribute('aria-expanded','false'));b&&b.focus({preventScroll:true});}
E.nodes.addEventListener('click',e=>{const b=e.target.closest('button');if(b)openCard(+b.dataset.i);});
E.card.addEventListener('click',e=>{if(e.target.closest('a'))closeCard();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&openI>=0)closeCard();});

/* ---- work ---- */
let wcur=-1;
function workHeight(){$('#work').style.height=(P.length*(innerWidth<900?60:70)+30)+'vh';}
function showWork(i){const p=P[i],tx=$('#txt'),ar=TS.L==='ar',re=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#txt .prog')?i:-1;tx.classList.add('out');
 setTimeout(()=>{$('#txtIn').innerHTML=`<h2 class="disp">${TS.t(p.name)}</h2><div class="tag">${TS.t(p.tag)}</div><p>${TS.t(p.line)}</p><div class="acts">${p.try?`<a class="ts-btn wa" href="${p.try.href}?lang=${TS.L}">${TS.t(p.try)}</a>`:''}${p.page?`<a class="ts-btn" href="projects/${p.page}/">${p.cta?TS.t(p.cta):(ar?'صفحة المشروع والتنزيل':'Project page and download')}</a>`:''}<a class="ts-btn" href="#start">${ar?'أريد مثله لعملي':'I want one like this'}</a></div><div class="prog" role="group" aria-label="${ar?'الأعمال':'Projects'}">${P.map((q,k)=>`<button type="button" data-w="${k}" aria-label="${TS.esc(TS.t(q.name))}"${k===i?' aria-current="true" class="on"':''}></button>`).join('')}</div>`;tx.classList.remove('out');
  if(re>=0){const b=$(`#txt .prog [data-w="${re}"]`);b&&b.focus({preventScroll:true});}},TS.RM?0:180);
 E.slot.innerHTML=TS.device(p);
 if(!TS.RM&&E.slot.animate)E.slot.animate([{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:520,easing:'cubic-bezier(.16,1,.3,1)'});}
$('#txt').addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;const k=+b.dataset.w,g=G.work;if(!g)return;
 scrollTo({top:g.top+(k+.5)/P.length*(g.h-innerHeight),behavior:TS.RM?'auto':'smooth'});});

/* ---- build ---- */
const CODE=[['c','// clinic booking · step 2'],['k','function pickTime(doctor) {'],['','  return <Step dir="rtl">'],['','    <Title>'],['s','      اختر اليوم والوقت'],['','    </Title>'],['','    <Days from={today} count={14} />'],['','    {slots(doctor).map(t =>'],['','      <Time at={t} />)}'],['','    <Back>'],['s','      رجوع'],['','    </Back>'],['','  </Step>'],['k','}']];
let bst=-1, lastN=-1;
function setStage(i){if(i===bst)return;bst=i;$('#bpin').className='pin st'+i;[...$('#legend').children].forEach((d,k)=>d.classList.toggle('on',k===i));
 if(i===3) $('#lv').innerHTML=$('#ds').innerHTML; /* the live screen comes alive as it ships */}

/* ---- services dial: it holds still; the active pointer lights up ---- */
let sv=-1;
function dial(){ let s='<g fill="none" stroke="#2EC4B6"><circle r="250" stroke-opacity=".5"/><circle r="236" stroke-opacity=".25"/><circle r="150" stroke-opacity=".2"/>';
 for(let d=0;d<360;d+=5){const a=d*Math.PI/180,l=d%45===0?18:8;s+=`<line x1="${Math.cos(a)*250}" y1="${Math.sin(a)*250}" x2="${Math.cos(a)*(250-l)}" y2="${Math.sin(a)*(250-l)}" stroke-opacity=".5"/>`;}
 s+='</g><g id="rete2">';
 TS.services.forEach((x,i)=>{const a=-Math.PI/2+i*2*Math.PI/TS.services.length;s+=`<g class="pt" data-i="${i}"><line x1="0" y1="0" x2="${Math.cos(a)*200}" y2="${Math.sin(a)*200}" stroke="#2EC4B6" stroke-opacity=".25"/><circle cx="${Math.cos(a)*212}" cy="${Math.sin(a)*212}" r="8" fill="#0A1424" stroke="#F4B942" stroke-width="2"/></g>`;});
 s+='</g>';
 $('#dialSvg').innerHTML=s; }
function setSvc(i){ if(i===sv) return; sv=i; const x=TS.services[i]; $('#face').innerHTML=`<b>${TS.t(x.n)}</b><span>${TS.t(x.d)}</span>`;
 [...$('#svcList').children].forEach((l,k)=>l.classList.toggle('on',k===i));
 document.querySelectorAll('#rete2 .pt').forEach((g,k)=>g.classList.toggle('on',k===i)); }

/* ---- brief: three questions write the visitor's message ---- */
let bsel={need:null,size:null,when:null};
const QS=()=>{const ar=TS.L==='ar';return[
 ['need',ar?'ماذا تحتاج؟':'What do you need?',ar?['موقع لشركتي','متجر إلكتروني','تطبيق للهاتف','لوحة تحكم','لست متأكداً']:['A company website','An online store','A phone app','A dashboard','Not sure yet']],
 ['size',ar?'ما حجمه تقريباً؟':'Roughly how big?',ar?['صغير (صفحات قليلة)','متوسط (متجر أو حجز)','كبير (فيه تسجيل دخول)']:['Small (a few pages)','Medium (a store or bookings)','Large (with user sign-in)']],
 ['when',ar?'متى تحتاجه؟':'When do you need it?',ar?['خلال أسبوعين','خلال شهر','غير محدد']:['In two weeks','In a month','No fixed date']]];};
const msgText=(pk,ar)=>ar?`مرحباً، أحتاج: ${pk('need')}.\nالحجم: ${pk('size')}.\nالموعد: ${pk('when')}.`:`Hi, I need: ${pk('need')}.\nSize: ${pk('size')}.\nTiming: ${pk('when')}.`;
function brief(){const Q=QS();
 $('#briefIn').innerHTML=Q.map(([k,q,o])=>`<div class="qgrp" role="group" aria-labelledby="q-${k}"><div class="q" id="q-${k}">${q}</div><div class="chips" data-k="${k}">${o.map((x,i)=>`<button type="button" aria-pressed="${bsel[k]===i}" data-i="${i}">${x}</button>`).join('')}</div></div>`).join('');
 renderOut();}
function renderOut(){const ar=TS.L==='ar',Q=QS(),done=Q.filter(([k])=>bsel[k]!==null).length;let h;
 if(done===3){const pk=k=>Q.find(q=>q[0]===k)[2][bsel[k]],m=msgText(pk,ar);
  h=`<div class="q">${ar?'رسالتك جاهزة':'Your message is ready'}</div><div class="msg" id="bmsg">${TS.esc(m)}</div><div class="acts">${SITE.whatsapp?`<a class="ts-btn wa" id="bsend" target="_blank" rel="noopener" href="${TS.waLink(m)}">${ar?'أرسلها على واتساب':'Send it on WhatsApp'}</a>`:''}<button class="ts-btn" type="button" id="bcopy">${ar?'انسخ الرسالة':'Copy the message'}</button></div><p class="note" id="bnote">${SITE.whatsapp?'':(ar?'انسخها وأرسلها لنا.':'Copy it and send it to us.')}</p>`;}
 else h=`<p class="note">${ar?`أجبت عن ${done} من 3 أسئلة. اختر جواباً لكل سؤال، ونكتب لك الرسالة.`:`${done} of 3 answered. Pick one answer per question and we'll write the message.`}</p>`;
 $('#bout').innerHTML=h;}
$('#brief').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const ar=TS.L==='ar';
 const g=b.closest('.chips'); if(g){bsel[g.dataset.k]=+b.dataset.i;g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));renderOut();return;}
 if(b.id==='bcopy'){const t=$('#bmsg').textContent,note=$('#bnote'),fail=()=>{const r=document.createRange();r.selectNodeContents($('#bmsg'));const s=getSelection();s.removeAllRanges();s.addRange(r);note.textContent=ar?'تعذّر النسخ. حدّدنا النص لك، فانسخه يدوياً.':'We couldn\u2019t copy it. The text is selected, so copy it yourself.';};
  if(!navigator.clipboard||!navigator.clipboard.writeText){fail();return;}
  navigator.clipboard.writeText(t).then(()=>{note.textContent=ar?'نُسخت الرسالة. أرسلها لنا.':'Message copied. Send it to us.';}).catch(fail);}});

/* ---- geometry is measured once per layout, never inside the scroll handler ---- */
let G={};
function measure(){const y=scrollY;CH.forEach(s=>{const r=s.getBoundingClientRect();G[s.id]={top:r.top+y,h:r.height};});G.max=document.documentElement.scrollHeight-innerHeight;ctrC=null;boxC=null;}
const pr=id=>{const g=G[id];if(!g)return 0;const sp=g.h-innerHeight;return sp>0?Math.min(.9999,Math.max(0,(scrollY-g.top)/sp)):0;};

function fill(){
 const ar=TS.L==='ar';
 E.rail.innerHTML=CH.map(c=>`<a href="#${c.id}" data-c="${c.dataset.c}"><span>${TS.t(NAMES[c.dataset.c])}</span><i></i></a>`).join('');
 $('#legend').innerHTML=TS.steps.map(s=>`<div><i></i><b>${TS.t(s.n)}</b><span>${TS.t(s.d)}</span></div>`).join('');
 $('#ds').innerHTML=`<div class="screen" dir="${ar?'rtl':'ltr'}">${TS.screen('clinic')}</div>`;$('#lv').innerHTML=$('#ds').innerHTML;
 $('#svcList').innerHTML=TS.services.map(x=>`<li><i></i><b>${TS.t(x.n)}</b><span class="sr">: ${TS.t(x.d)}</span></li>`).join('');
 $('#workAll').innerHTML=P.map(p=>`<li>${TS.t(p.name)}: ${TS.t(p.line)} (${TS.t(p.tag)})</li>`).join('');
 const has=!!SITE.whatsapp;
 document.querySelectorAll('a.ts-btn.wa[href="#start"],a.ts-btn.wa[href^="https://wa.me"],#navWa').forEach(a=>{if(a.closest('#card,#bout'))return;const l=TS.waLink('');a.href=l;if(has){a.target='_blank';a.rel='noopener';}
  if(a.id==='navWa')a.hidden=!has;else a.textContent=TS.t(has?TS.wa:TS.waNone);});
 const wa=SITE.whatsapp?TS.waLink(''):'',mail=SITE.email?'mailto:'+SITE.email:'',tel=SITE.phone?'tel:'+SITE.phone.replace(/\s/g,''):'';
 $('#contact').innerHTML=[wa&&`<li><a class="ts-btn wa" href="${wa}" target="_blank" rel="noopener">${ar?'واتساب':'WhatsApp'} · <bdi dir="ltr">${TS.esc(SITE.phone)}</bdi></a></li>`,tel&&`<li><a href="${tel}">${ar?'اتصل بنا':'Call us'} · <bdi dir="ltr">${TS.esc(SITE.phone)}</bdi></a></li>`,mail&&`<li><a href="${mail}">${ar?'البريد':'Email'} · <bdi dir="ltr">${TS.esc(SITE.email)}</bdi></a></li>`].filter(Boolean).join('');
 $('#fcontact').innerHTML=[wa&&`<a href="${wa}" target="_blank" rel="noopener">${ar?'واتساب':'WhatsApp'}</a>`,mail&&`<a href="${mail}"><bdi dir="ltr">${TS.esc(SITE.email)}</bdi></a>`].filter(Boolean).join(' · ');
 $('#promises').innerHTML=TS.promises.map(p=>`<li class="plate"><span class="ticks"><i></i><i></i><i></i><i></i></span><h3>${TS.esc(TS.t(p.n))}</h3><p>${TS.esc(TS.t(p.d))}</p></li>`).join('');
 const open_=[...document.querySelectorAll('#faqList details')].map(d=>d.open);
 $('#faqList').innerHTML=TS.faq.map((f,i)=>`<details${open_[i]?' open':''}><summary>${TS.esc(TS.t(f.q))}</summary><p>${TS.esc(TS.t(f.a))}</p></details>`).join('');
 const sn=$('#snote'),city=SITE.city&&TS.t(SITE.city);sn.hidden=!city;if(city)sn.textContent=(ar?'نعمل من ':'We work from ')+city+(ar?'، ونخدم العملاء في كل العراق.':', with clients across Iraq.');
 dial(); brief(); buildNodes(); workHeight(); size(); measure(); wcur=-1; bst=-1; sv=-1; lastN=-1; cur=''; onScroll(); if(openI>=0) openCard(openI);
}

/* ---- scroll director: one ring, turned by the whole page ---- */
let lastCur='';
function onScroll(){
 const y=scrollY+innerHeight*.5; let c=CH[0]; for(const s of CH){const g=G[s.id];if(g&&y>=g.top&&y<g.top+g.h){c=s;break;}}
 loc=pr(c.id); const ci=CH.indexOf(c); cur=c.dataset.c;
 const all=G.max>0?scrollY/G.max:0, dir=TS.L==='ar'?-1:1;
 rot=TS.RM?ci*Math.PI*2/CH.length*dir:all*Math.PI*2*dir;
 E.ring.style.rotate=rot+'rad';
 if(cur!==lastCur){lastCur=cur;[...E.rail.children].forEach(a=>{const on=a.dataset.c===cur;a.classList.toggle('on',on);on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');});
  E.ring.style.scale=cur==='rete'?1:cur==='start'?1.15:.9; E.ring.style.opacity=cur==='rete'?.55:.28;}
 const rp=pr('rete'), inHero=cur==='rete';
 E.cue.style.opacity=inHero&&rp<.4?1:0;
 E.nodes.classList.toggle('on',inHero&&rp>.5&&rp<.98); if(!inHero&&openI>=0) closeCard();
 const f=pr('work')*P.length, wi=Math.min(P.length-1,Math.floor(f)); if(wi!==wcur){wcur=wi;showWork(wi);}
 const bp=pr('build'); setStage(Math.min(3,Math.floor(bp*4)));
 const n=Math.max(3,Math.round(Math.min(1,Math.max(0,(bp-.4)/.35))*CODE.length));
 if(n!==lastN){lastN=n;E.code.innerHTML=CODE.slice(0,n).map(([k,t])=>`<span class="${k}">${TS.esc(t)}</span>`).join('\n');}
 const N=TS.services.length; setSvc(Math.min(N-1,Math.floor(pr('svc')*N)));
 kick();
}
let tick=false;
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(()=>{tick=false;onScroll();});}},{passive:true});
/* the phone's address bar hiding changes the height a little; that must not rebuild the sky */
let lw=innerWidth,lh=innerHeight,rz=0;
addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{const big=innerWidth!==lw||Math.abs(innerHeight-lh)>160;lw=innerWidth;lh=innerHeight;if(big){workHeight();size();}measure();onScroll();},120);});
TS.onLang(fill); TS.apply();
const refont=()=>{word=-1;SC={};measure();onScroll();};
if(document.fonts){document.fonts.ready.then(refont);document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',refont);}
}
