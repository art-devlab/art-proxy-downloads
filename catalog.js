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
  document.addEventListener('DOMContentLoaded',()=>{render();new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})});
})();
