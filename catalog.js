(() => {
  'use strict';
  const tr = {
    ru:{download:'Скачать',ready:'Доступно',pending:'Готовится',version:'Версия',date:'Выпущено',signed:'Подпись проверена',unsigned:'Неподписанная публичная бета-версия',check:'Перед запуском или установкой сверь SHA-256. Скачивай только проверенный релиз.',windowsPending:'Загрузка появится после финальной проверки сборки.',androidPending:'Загрузка появится после финальной проверки и подписи сборки.',macPending:'Загрузка появится после финальной проверки образа диска.',macStatus:'Бета без Developer ID и нотарификации',macWarning:'macOS-бета не подписана сертификатом Developer ID и не нотарифицирована Apple. Gatekeeper может заблокировать запуск. Не отключай системную защиту.',unsignedWarning:'Windows-бета не подписана. SmartScreen может показать предупреждение. Не отключай системную защиту; не запускай файл, если система сообщает об опасности.'},
    en:{download:'Download',ready:'Available',pending:'In preparation',version:'Version',date:'Released',signed:'Signature verified',unsigned:'Unsigned public beta',check:'Check SHA-256 before running or installing. Download only a verified release.',windowsPending:'Download will appear after final build verification.',androidPending:'Download will appear after final build verification and signing.',macPending:'Download will appear after final disk image verification.',macStatus:'Beta without Developer ID or notarization',macWarning:'This macOS beta lacks a Developer ID signature and Apple notarization. Gatekeeper may block launch. Do not disable system protection.',unsignedWarning:'This Windows beta is unsigned. SmartScreen may show a warning. Do not disable system protection; do not run the file if the system reports a threat.'}
  };
  function valid(rec,p){
    const repo=window.ART_RELEASE_REPOSITORY;
    if(!['windows','android','macos'].includes(p)||!/^[\w.-]+\/[\w.-]+$/.test(repo||'')||!rec||rec.state!=='ready'||!((p==='macos'?(rec.signatureVerified===true&&rec.notarized===true)||(rec.signatureVerified===false&&rec.notarized===false&&rec.unsignedPublicBetaApproved===true):rec.signatureVerified===true||(p==='windows'&&rec.signatureVerified===false&&rec.unsignedPublicBetaApproved===true)))||!/^\d+\.\d+(?:\.\d+){0,2}(?:[-+][\w.-]+)?$/.test(rec.version||'')||!/^\d{4}-\d{2}-\d{2}$/.test(rec.released||'')||Number.isNaN(Date.parse(rec.released))||!Number.isSafeInteger(rec.bytes)||rec.bytes<=0||!/^([a-f0-9]{64})$/i.test(rec.sha256||''))return false;
    try{const u=new URL(rec.url),prefix='/'+repo+'/releases/download/',tail=u.pathname.slice(prefix.length);return u.protocol==='https:'&&u.hostname==='github.com'&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.pathname.startsWith(prefix)&&/^[-.%\w]+\/[-.%\w]+$/i.test(tail)&&u.pathname.toLowerCase().endsWith({windows:'.exe',android:'.apk',macos:'.dmg'}[p])}catch(_){return false}
  }
  function render(){
    const t=tr[document.documentElement.lang==='en'?'en':'ru'];
    for(const card of document.querySelectorAll('[data-platform]')){
      const p=card.dataset.platform,r=window.ART_RELEASES?.[p],available=valid(r,p),button=card.querySelector('[data-download]'),details=card.querySelector('[data-details]'),status=card.querySelector('[data-status]'),note=card.querySelector('[data-note]');
      const next=document.createElement(available?'a':'button');next.className='text-link app-download';next.dataset.download='';
      if(available){next.href=r.url;next.rel='noopener noreferrer';next.setAttribute('aria-label',`${t.download} ART. Proxy • ${{windows:'Windows',android:'Android',macos:'macOS'}[p]} ${r.version}`)}else{next.type='button';next.disabled=true}
      next.append(document.createTextNode(t.download+' '));const arrow=document.createElement('span');arrow.setAttribute('aria-hidden','true');arrow.textContent='↓';next.append(arrow);button.replaceWith(next);status.classList.toggle('ready',available);status.textContent=available?t.ready:t.pending;
      note.textContent=available?t.check:{windows:t.windowsPending,android:t.androidPending,macos:t.macPending}[p];
      details.hidden=!available;details.replaceChildren();if(!available)continue;
      const version=document.createElement('span');version.textContent=`${t.version} ${r.version} · ${t.date}: ${r.released} · ${(r.bytes/1048576).toFixed(1)} MB · ${r.signatureVerified?t.signed:p==='macos'?t.macStatus:t.unsigned}`;const label=document.createElement('span');label.textContent='SHA-256';const hash=document.createElement('code');hash.textContent=r.sha256.toLowerCase();details.append(version,label,hash);
      if(!r.signatureVerified){const warning=document.createElement('div');warning.className='unsigned-warning';warning.textContent=p==='macos'?t.macWarning:t.unsignedWarning;details.append(warning)}
    }
  }

  function setupCarousel(){
    const track=document.querySelector('[data-carousel-track]'),controls=document.querySelector('[data-carousel-controls]');
    if(!track||!controls)return;
    const prev=controls.querySelector('[data-carousel-prev]'),next=controls.querySelector('[data-carousel-next]'),count=controls.querySelector('[data-carousel-count]');
    const cards=Array.from(track.querySelectorAll('.app-card')); if(!cards.length)return;
    controls.hidden=false;
    const reduced=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const max=()=>Math.max(0,track.scrollWidth-track.clientWidth);
    const offsets=()=>{const l=track.getBoundingClientRect().left;return cards.map(card=>Math.max(0,Math.min(max(),track.scrollLeft+card.getBoundingClientRect().left-l-2)))};
    function update(){
      const x=track.scrollLeft, right=x+track.clientWidth, l=track.getBoundingClientRect().left;
      const visible=cards.map((card,i)=>{const r=card.getBoundingClientRect(),a=r.left-l+x,b=r.right-l+x;return Math.min(right,b)-Math.max(x,a)>=r.width/2?i+1:null}).filter(v=>v!==null);
      prev.disabled=x<=2;next.disabled=x>=max()-2;
      count.textContent=(visible.length?(visible.length>1?visible[0]+'–'+visible[visible.length-1]:visible[0]):Math.round((x/max()||0)*(cards.length-1))+1)+' / '+cards.length;
    }
    function step(dir){
      const x=track.scrollLeft, positions=[...new Set([0,...offsets(),max()])].sort((a,b)=>a-b);
      const target=dir>0?(positions.find(p=>p>x+3)??max()):([...positions].reverse().find(p=>p<x-3)??0);
      track.scrollTo({left:target,behavior:reduced()?'auto':'smooth'});
    }
    prev.addEventListener('click',()=>step(-1));next.addEventListener('click',()=>step(1));
    track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
    track.addEventListener('keydown',e=>{if(e.target!==track)return; if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}else if(e.key==='Home'||e.key==='End'){e.preventDefault();track.scrollTo({left:e.key==='Home'?0:max(),behavior:reduced()?'auto':'smooth'})}});
    // Mouse drag on cards (not links or selectable checksums); native touch scrolling.
    let drag=null;
    track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('a,button,input,select,textarea,code,[contenteditable]')||!(e.target===track||e.target.closest('.app-card')))return;e.preventDefault();drag={id:e.pointerId,x:e.clientX,scroll:track.scrollLeft,active:false};track.setPointerCapture(e.pointerId)});
    track.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const d=e.clientX-drag.x;if(!drag.active&&Math.abs(d)>6){drag.active=true;track.classList.add('is-dragging')}if(drag.active){e.preventDefault();track.scrollLeft=drag.scroll-d}});
    function end(e){if(!drag||drag.id!==e.pointerId)return;const active=drag.active;drag=null;track.classList.remove('is-dragging');if(track.hasPointerCapture(e.pointerId))track.releasePointerCapture(e.pointerId);if(active){const x=track.scrollLeft, target=[0,...offsets(),max()].reduce((a,b)=>Math.abs(a-x)<=Math.abs(b-x)?a:b);track.scrollTo({left:target,behavior:reduced()?'auto':'smooth'})}update()}
    track.addEventListener('pointerup',end);track.addEventListener('pointercancel',end);track.addEventListener('lostpointercapture',end);update();
  }
  document.addEventListener('DOMContentLoaded',()=>{render();setupCarousel();new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})});
})();
