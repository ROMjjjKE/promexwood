
(function(){
  'use strict';
  /* ---------- мобильное меню ---------- */
  var dr = document.querySelector('[data-drawer]');
  var op = document.querySelector('[data-open-drawer]');
  var cl = document.querySelector('[data-close-drawer]');
  var last = null;
  function open(){
    if(!dr) return;
    last = document.activeElement;
    dr.setAttribute('data-open','');
    document.body.classList.add('lock');
    if(op) op.setAttribute('aria-expanded','true');
    var f = dr.querySelector('a,button');
    if(f) f.focus();
  }
  function close(){
    if(!dr) return;
    dr.removeAttribute('data-open');
    document.body.classList.remove('lock');
    if(op) op.setAttribute('aria-expanded','false');
    if(last && last.focus) last.focus();
  }
  if(op) op.addEventListener('click', open);
  if(cl) cl.addEventListener('click', close);
  if(dr){
    dr.addEventListener('click', function(e){ if(e.target === dr) close(); });
    document.addEventListener('keydown', function(e){
      if(!dr.hasAttribute('data-open')) return;
      if(e.key === 'Escape'){ close(); return; }
      if(e.key === 'Tab'){
        var items = dr.querySelectorAll('a,button');
        if(!items.length) return;
        var first = items[0], lastI = items[items.length-1];
        if(e.shiftKey && document.activeElement === first){ e.preventDefault(); lastI.focus(); }
        else if(!e.shiftKey && document.activeElement === lastI){ e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- разрез стены ---------- */
  var wall = document.querySelector('[data-wall]');
  if(wall){
    var layers = wall.querySelectorAll('[data-layer]');
    var outT = wall.querySelector('[data-wall-title]');
    var outP = wall.querySelector('[data-wall-text]');
    var outTag = wall.querySelector('[data-wall-tag]');
    function pick(btn){
      layers.forEach(function(b){ b.classList.remove('is-on'); b.setAttribute('aria-pressed','false'); });
      btn.classList.add('is-on'); btn.setAttribute('aria-pressed','true');
      if(outT) outT.textContent = btn.getAttribute('data-title');
      if(outP) outP.textContent = btn.getAttribute('data-text');
      if(outTag) outTag.textContent = btn.getAttribute('data-tag');
    }
    layers.forEach(function(b){ b.addEventListener('click', function(){ pick(b); }); });
  }

  /* ---------- конфигуратор ---------- */
  var cfg = document.querySelector('[data-cfg]');
  if(cfg){
    var CFG = {
      dom:      { name:'Каркасный дом', min:60, max:220, step:5, val:120, unit:'м²',
                  opts:['Фундамент','Каркас и перекрытия','Утепление','Кровля','Окна и двери','Наружная отделка','Внутренняя отделка','Инженерия'] },
      besedka:  { name:'Беседка', min:9, max:48, step:1, val:16, unit:'м²',
                  opts:['Основание','Каркас','Кровля','Обшивка','Ограждение','Пол'] },
      terrassa: { name:'Терраса', min:8, max:80, step:2, val:24, unit:'м²',
                  opts:['Основание','Лаги и настил','Ограждение','Лестница','Кровля','Подшивка'] }
    };
    var cur = 'dom';
    var range = cfg.querySelector('[data-cfg-range]');
    var outA = cfg.querySelector('[data-cfg-area]');
    var outO = cfg.querySelector('[data-cfg-opts]');
    var outL = cfg.querySelector('[data-cfg-list]');
    var outN = cfg.querySelector('[data-cfg-name]');
    var optWrap = cfg.querySelector('[data-cfg-box]');
    var btnCopy = cfg.querySelector('[data-cfg-copy]');

    function chosen(){
      var r = [];
      optWrap.querySelectorAll('input[type=checkbox]').forEach(function(i){ if(i.checked) r.push(i.value); });
      return r;
    }
    function renderOpts(){
      var c = CFG[cur];
      optWrap.innerHTML = c.opts.map(function(o,i){
        var on = i < 4 ? ' checked' : '';
        return '<label class="cfg__opt"><input type="checkbox" value="'+o+'"'+on+'><span>'+o+'</span></label>';
      }).join('');
      optWrap.querySelectorAll('input').forEach(function(i){ i.addEventListener('change', render); });
    }
    function render(){
      var c = CFG[cur];
      var a = Number(range.value);
      if(outA) outA.textContent = a + ' ' + c.unit;
      if(outN) outN.textContent = c.name;
      var ch = chosen();
      if(outL) outL.innerHTML = ch.map(function(x){ return '<li>'+x+'</li>'; }).join('') || '<li>Пока ничего не выбрано</li>';
      if(outO) outO.textContent = ch.length;
    }
    cfg.querySelectorAll('[data-type]').forEach(function(b){
      b.addEventListener('click', function(){
        cur = b.getAttribute('data-type');
        cfg.querySelectorAll('[data-type]').forEach(function(x){ x.classList.remove('is-on'); });
        b.classList.add('is-on');
        var c = CFG[cur];
        range.min = c.min; range.max = c.max; range.step = c.step; range.value = c.val;
        renderOpts(); render();
      });
    });
    range.addEventListener('input', render);
    if(btnCopy){
      btnCopy.addEventListener('click', function(e){
        var c = CFG[cur], ch = chosen();
        var txt = 'Заявка: ' + c.name + ', ' + range.value + ' ' + c.unit + '. Комплектация: ' + (ch.join(', ') || 'обсудим') + '.';
        var done = function(){ window.location.href = 'kontakty.html'; };
        if(navigator.clipboard && navigator.clipboard.writeText){
          navigator.clipboard.writeText(txt).then(done, done);
        } else { done(); }
      });
    }
    renderOpts(); render();
  }
})();
