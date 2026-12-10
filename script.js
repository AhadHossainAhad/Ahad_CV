(function(){
  var root=document.documentElement;root.classList.add('js');
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;

  /* split text */
  function split(el){
    var txt=el.textContent.trim();el.setAttribute('aria-label',txt);el.textContent='';var i=0;
    var words=txt.split(/\s+/);
    words.forEach(function(w,wi){
      var ws=document.createElement('span');ws.className='w';ws.setAttribute('aria-hidden','true');
      Array.from(w).forEach(function(ch){var c=document.createElement('span');c.className='c';c.textContent=ch;c.style.setProperty('--i',i++);ws.appendChild(c)});
      el.appendChild(ws);if(wi<words.length-1)el.appendChild(document.createTextNode(' '));
    });
  }
  var splits=[].slice.call(document.querySelectorAll('[data-split]'));
  splits.forEach(split);
  var scrubs=splits.filter(function(e){return e.dataset.split==='scrub'}).map(function(e){return {el:e,chars:[].slice.call(e.querySelectorAll('.c')),n:0}});

  /* reveal on view */
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
  document.querySelectorAll('[data-split="rise"],.fade').forEach(function(el){io.observe(el)});
  /* safety: anything already above the fold reveals */
  setTimeout(function(){document.querySelectorAll('[data-split="rise"]:not(.in),.fade:not(.in)').forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){el.classList.add('in')}})},300);

  /* loader */
  if(!rm){
    var L=document.createElement('div');L.className='loader';L.setAttribute('aria-hidden','true');
    L.innerHTML='<span class="mono">Ahad Hossain · CV</span><b><span id="ln">0</span>%</b>';
    document.body.appendChild(L);
    var s=performance.now(),ln=L.querySelector('#ln');
    (function t(n){var p=Math.min(1,(n-s)/900);ln.textContent=Math.round(p*100);if(p<1)requestAnimationFrame(t);else{L.classList.add('out');setTimeout(function(){L.remove()},1000)}})(s);
  }

  /* scroll: progress, scrub, parallax */
  var pct=document.getElementById('pct'),bar=document.getElementById('bar');
  var par=[].slice.call(document.querySelectorAll('[data-speed]')).filter(function(e){return +e.dataset.speed>0});
  var ticking=false;
  function frame(){
    ticking=false;
    var vh=innerHeight,max=document.documentElement.scrollHeight-vh,p=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
    pct.textContent=String(Math.round(p*100)).padStart(3,'0');bar.style.transform='scaleX('+p+')';
    scrubs.forEach(function(s){
      var r=s.el.getBoundingClientRect();
      var q=Math.min(1,Math.max(0,(vh*0.88-r.top)/(r.height+vh*0.3)));
      var lit=Math.round(q*s.chars.length);
      s.chars.forEach(function(c,i){c.classList.toggle('lit',i<lit)});
    });
    if(!rm&&innerWidth>900)par.forEach(function(el){var r=el.getBoundingClientRect();var off=(r.top+r.height/2-vh/2)*-(+el.dataset.speed);el.style.transform='translate3d(0,'+off.toFixed(1)+'px,0)'});
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(frame)}}
  addEventListener('scroll',req,{passive:true});addEventListener('resize',req);frame();

  /* cursor + magnet */
  if(fine&&!rm){
    var cur=document.querySelector('.cursor'),lab=cur.querySelector('span'),x=0,y=0,tx=0,ty=0;
    addEventListener('pointermove',function(e){tx=e.clientX;ty=e.clientY;cur.classList.add('on')});
    document.addEventListener('mouseleave',function(){cur.classList.remove('on')});
    (function loop(){x+=(tx-x)*.2;y+=(ty-y)*.2;cur.style.transform='translate3d('+x+'px,'+y+'px,0)';requestAnimationFrame(loop)})();
    document.querySelectorAll('[data-cursor]').forEach(function(el){
      el.addEventListener('mouseenter',function(){lab.textContent=el.dataset.cursor;cur.classList.add('big')});
      el.addEventListener('mouseleave',function(){cur.classList.remove('big')});
    });
    document.querySelectorAll('a,button').forEach(function(el){
      el.addEventListener('mouseenter',function(){lab.textContent='';cur.classList.add('big');cur.querySelector('.ring').style.width='36px';cur.querySelector('.ring').style.height='36px';cur.querySelector('.ring').style.margin='-18px 0 0 -18px'});
      el.addEventListener('mouseleave',function(){cur.classList.remove('big');var r=cur.querySelector('.ring');r.style.width='';r.style.height='';r.style.margin=''});
    });
    document.querySelectorAll('[data-magnet]').forEach(function(el){
      el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.transform='translate('+((e.clientX-r.left-r.width/2)*.22)+'px,'+((e.clientY-r.top-r.height/2)*.3)+'px)'});
      el.addEventListener('pointerleave',function(){el.style.transform=''});
    });
  }

  /* copy buttons */
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click',function(){
      var el=document.getElementById(b.dataset.copy),old=b.textContent;
      function done(){b.textContent='Copied';setTimeout(function(){b.textContent=old},1400)}
      function sel(){var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected'; setTimeout(function(){b.textContent=old},1400)}
      try{navigator.clipboard.writeText(el.textContent.trim()).then(done,sel)}catch(e){sel()}
    });
  });
})();

/* ---------- hero name: fit to width, gentle pointer parallax ---------- */
(function(){
  var stage=document.getElementById('stage'),pin=document.getElementById('pin'),nameEl=document.getElementById('name'),hint=document.getElementById('hint');
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fit(){
    var inn=nameEl.firstElementChild;inn.style.fontSize='100px';
    var w=inn.getBoundingClientRect().width;
    if(w>0)inn.style.fontSize=(100*pin.clientWidth*0.95/w)+'px';
  }
  fit();addEventListener('resize',fit);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
  var x=0,tx=0;
  addEventListener('pointermove',function(e){if(!rm)tx=(e.clientX/innerWidth-.5)*2},{passive:true});
  function loop(){
    var r=stage.getBoundingClientRect();
    if(r.bottom>0&&r.top<innerHeight){
      x+=(tx-x)*.08;
      var p=Math.min(1,Math.max(0,-r.top/innerHeight));
      nameEl.style.transform='translate3d('+(-x*14).toFixed(2)+'px,'+(-p*10).toFixed(2)+'%,0)';
      hint.style.opacity=Math.max(0,1-p*5);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
