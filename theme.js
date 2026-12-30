(function(){
  'use strict';
  var key='art-portfolio-theme';
  var choice='auto';
  try { choice=localStorage.getItem(key)||'auto'; } catch (_) {}
  if (!['auto','dark','light'].includes(choice)) choice='auto';
  function apply(value){
    choice=value;
    if (value==='auto') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme',value);
  }
  apply(choice);
  document.addEventListener('DOMContentLoaded',function(){
    document.querySelectorAll('[data-theme-select]').forEach(function(select){
      select.value=choice;
      select.addEventListener('change',function(){
        if (!['auto','dark','light'].includes(select.value)) return;
        apply(select.value);
        try {localStorage.setItem(key,choice);} catch (_) {}
        document.querySelectorAll('[data-theme-select]').forEach(function(el){el.value=choice;});
      });
    });
  });
})();
