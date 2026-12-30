(function(){
  'use strict';
  var key='art-portfolio-language', choice='ru';
  try {choice=localStorage.getItem(key)||'ru';} catch (_) {}
  // Local file navigation may use separate storage for each HTML file.
  try {
    if(location.protocol==='file:'){
      var requested=new URLSearchParams(location.search).get('lang');
      if(['ru','en'].includes(requested)) choice=requested;
    }
  } catch (_) {}
  if(!['ru','en'].includes(choice)) choice='ru';
  document.documentElement.lang=choice;
  document.addEventListener('DOMContentLoaded',function(){
    var fields=[];
    document.querySelectorAll('[data-en]').forEach(function(el){
      fields.push({el:el,attr:null,ru:el.textContent,en:el.getAttribute('data-en')});
    });
    ['aria-label','alt','content'].forEach(function(attr){
      document.querySelectorAll('[data-en-'+attr+']').forEach(function(el){
        fields.push({el:el,attr:attr,ru:el.getAttribute(attr),en:el.getAttribute('data-en-'+attr)});
      });
    });
    var selectors=[].slice.call(document.querySelectorAll('[data-lang-select]'));
    var localLinks=[];
    if(location.protocol==='file:'){
      document.querySelectorAll('a[href]').forEach(function(a){
        var href=a.getAttribute('href');
        if(/^(?:\.\.\/)?(?:(?:links|apps)\/)?index\.html(?:#[\w-]+)?$/.test(href)) localLinks.push({el:a,href:href});
      });
    }
    function apply(value){
      if(!['ru','en'].includes(value)) return;
      choice=value;
      document.documentElement.lang=value;
      fields.forEach(function(f){
        var next=f[value];
        if(f.attr) f.el.setAttribute(f.attr,next);
        else f.el.textContent=next;
      });
      selectors.forEach(function(s){s.value=value;});
      localLinks.forEach(function(l){l.el.setAttribute('href',l.href.replace(/(#.*)?$/, '?lang='+value+'$1'));});
      try{localStorage.setItem(key,value);}catch(_){}
    }
    selectors.forEach(function(s){s.addEventListener('change',function(){apply(s.value);});});
    apply(choice);
  });
})();
