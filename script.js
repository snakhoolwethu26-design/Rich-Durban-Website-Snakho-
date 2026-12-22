/* put the details from config.js on the page */
(()=>{
const all=q=>document.querySelectorAll(q);
all('a[href^="tel:"]').forEach(a=>{a.href='tel:'+SITE.phone;(a.querySelector('span')||a).textContent=SITE.phone});
all('a[href^="https://wa.me/"]').forEach(a=>a.href='https://wa.me/'+SITE.whatsapp);
all('a[href^="mailto:"]').forEach(a=>{a.href=a.getAttribute('href').replace(/mailto:[^?]*/,'mailto:'+SITE.email);const t=a.querySelector('span');if(t)t.textContent=SITE.email});
all('.hero .meta,#visit .lead').forEach(p=>p.replaceChildren(SITE.address,document.createElement('br'),SITE.hours));
if(SITE.events.length){
  const box=document.querySelector('.events'),card=box.querySelector('.ev');
  box.replaceChildren(...SITE.events.map(e=>{const c=card.cloneNode(true);c.querySelector('h3').textContent=e.name;c.querySelector('.mute').textContent=e.date;
    if(e.flyer){const i=new Image();i.src=e.flyer;i.alt=e.name+' flyer';i.style.cssText='display:block;width:100%;margin-bottom:16px;border-radius:10px';c.querySelector('.ph').replaceWith(i)}
    return c}));
}
})();
(()=>{
const $=id=>document.getElementById(id),bar=$('bar'),mb=$('mb'),menu=$('menu'),NUMBER=SITE.whatsapp;
/* set in config.js */
const GUEST_ENDPOINT=SITE.guestListLink;

/* menu */
const setMenu=o=>{bar.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
mb.onclick=()=>setMenu(!bar.classList.contains('open'));
menu.onclick=e=>{if(e.target.closest('a'))setMenu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&bar.classList.contains('open')){setMenu(false);mb.focus()}});
matchMedia('(min-width:900px)').addEventListener('change',e=>e.matches&&setMenu(false));
const onScroll=()=>bar.classList.toggle('scrolled',scrollY>40);
onScroll();addEventListener('scroll',onScroll,{passive:true});

/* hero video: stay still for reduced motion; poster shows if the phone blocks autoplay */
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,bg=$('bg');
if(still){bg.removeAttribute('autoplay');bg.pause()}else if(bg.play){bg.play().catch(()=>{})}

/* reveal on scroll */
const els=document.querySelectorAll('.reveal');
if('IntersectionObserver' in window&&!still){
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{rootMargin:'0px 0px -8% 0px'});
  els.forEach(el=>io.observe(el));
}else els.forEach(el=>el.classList.add('in'));

/* no past dates */
const t=new Date(),today=new Date(t-t.getTimezoneOffset()*6e4).toISOString().slice(0,10);
$('rd').min=today;$('gdt').min=new Date(t-t.getTimezoneOffset()*6e4-18e5).toISOString().slice(0,10);

/* Table reservations open WhatsApp (text unchanged from the demo) */
const wa=text=>{const u=`https://wa.me/${NUMBER}?text=${encodeURIComponent(text)}`,w=window.open(u,'_blank');if(w)w.opener=null;else location.href=u};
$('gl').addEventListener('submit',e=>{
  e.preventDefault();
  const s=$('gs'),b=$('gb'),name=$('gn').value.trim();
  s.className='status';
  if($('gh').value)return; /* spam trap */
  if(!GUEST_ENDPOINT){s.className='status err';s.textContent=`Online registration is not switched on yet. Please call ${SITE.phone}.`;return}
  b.disabled=true;b.textContent='Sending…';s.textContent='';
  fetch(GUEST_ENDPOINT,{method:'POST',body:new URLSearchParams({name,phone:$('gp').value.trim(),date:$('gdt').value,promoter:$('gpr').value.trim(),over18:'yes'})})
    .then(r=>r.json()).then(j=>{if(!j.ok)throw j.error;$('gl').hidden=true;s.textContent=`You’re on the guest list, ${name}, for ${new Date($('gdt').value+'T12:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}. Please screenshot this and show it at the door.`})
    .catch(x=>{s.className='status err';s.textContent=x==='closed'?'The guest list for that night has closed.':x==='day'?'Please choose a Thursday or Saturday.':`We could not send your details. Please try again or call ${SITE.phone}.`;b.disabled=false;b.textContent='Join the guest list'});
});
$('f').addEventListener('submit',e=>{e.preventDefault();const v=i=>$(i).value.trim(),n=+v('rg'),day=new Date(v('rd')+'T12:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});wa(`Good day,\n\nI would like to reserve a table for ${n} ${n===1?'guest':'guests'} on ${day}, please. My budget is around R${v('rb')}.${v('rm')?`\n\n${v('rm')}`:''}\n\nPlease let me know if a table is available.\n\nThank you,\n${v('rn')}\n${v('rc')}`)});

/* tap a gallery photo to enlarge */
const lb=$('lb');
document.addEventListener('click',e=>{const i=e.target.closest('.tile img');if(i){$('lbi').src=i.currentSrc||i.src;$('lbi').alt=i.alt;lb.showModal()}});
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
})();
