// Theme toggle: system → opposite → back to system
(function(){
  const root=document.documentElement, btn=document.getElementById('theme');
  try{const s=localStorage.getItem('hid-theme'); if(s) root.dataset.theme=s;}catch(e){}
  btn.addEventListener('click',()=>{
    const sysDark=matchMedia('(prefers-color-scheme: dark)').matches;
    const cur=root.dataset.theme||(sysDark?'dark':'light');
    const next=cur==='dark'?'light':'dark';
    root.dataset.theme=next;
    try{localStorage.setItem('hid-theme',next);}catch(e){}
  });
})();

// Duplicate the evidence strip for a seamless loop
(function(){
  const t=document.getElementById('track'); if(!t) return;
  [...t.children].forEach(c=>{const d=c.cloneNode(true);d.setAttribute('aria-hidden','true');t.appendChild(d);});
})();

// Email capture (demo only)
document.querySelectorAll('[data-capture]').forEach(f=>{
  f.addEventListener('submit',e=>{
    e.preventDefault();
    const note=f.nextElementSibling;
    note.textContent="Thanks. We'll be in touch within two working days.";
    note.classList.add('ok');
    f.reset();
  });
});

// Business case
(function(){
  const f=document.getElementById('calc'); if(!f) return;
  const gbp=n=>(n<0?'−£':'£')+Math.abs(Math.round(n)).toLocaleString('en-GB');
  const num=n=>Math.round(n).toLocaleString('en-GB');
  const out=(id,t)=>document.getElementById(id).textContent=t;
  function calc(){
    const v=k=>Math.max(0,parseFloat(f.elements[k].value)||0);
    const eng=v('book')*Math.min(v('eng'),100)/100;
    const kept=eng*v('lapse')/100, kval=kept*v('val'), cost=eng*v('cost');
    out('o-eng',num(eng)); out('o-kept',num(kept)); out('o-kval',gbp(kval));
    out('o-cost',gbp(cost)); out('o-pv',gbp(eng*v('pv')));
    const nval=v('newp')*v('newv'); out('o-nval',gbp(nval));
    out('o-roi',cost?((kval+nval)/cost).toFixed(1)+'×':'–'); out('o-total',gbp(kval+nval-cost));
  }
  f.addEventListener('input',calc); calc();
})();

// Pinned walkthrough: one stationary product viewport, screens slide
// vertically with scroll progress (scrubbed, not threshold-triggered).
(function(){
  const shots=document.getElementById('shots'); if(!shots) return;
  const pin=shots.querySelector('.shots-pin');
  const texts=[...shots.querySelectorAll('.shot-text')];
  const frames=[...shots.querySelectorAll('.shot-frame')];
  const n=frames.length;
  // Scroll progress (0–1) at which each transition starts and ends.
  // Between transitions the current screen holds still. Adjust after testing.
  const WALK={transitions:[[.15,.28],[.40,.53],[.65,.78]],smoothing:.2,textShift:20};
  const canPin=matchMedia('(min-width:901px) and (min-height:620px)');
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const ease=t=>t*t*(3-2*t);
  let enabled=false,target=0,shown=0,raf=0,rafAt=0,active=-1,lastP=-1;

  function posFor(p){
    let pos=0;
    for(const [a,b] of WALK.transitions){
      if(p>=b){pos+=1;continue;}
      if(p>a){pos+=ease((p-a)/(b-a));}
      break;
    }
    return Math.min(pos,n-1);
  }
  function progress(){
    const top=parseFloat(getComputedStyle(pin).top)||0;
    const total=shots.offsetHeight-pin.offsetHeight;
    return Math.min(Math.max((top-shots.getBoundingClientRect().top)/Math.max(total,1),0),1);
  }
  function paint(pos){
    frames.forEach((f,i)=>{f.style.transform='translate3d(0,'+((i-pos)*100)+'%,0)';});
    texts.forEach((t,i)=>{
      const d=pos-i, o=Math.max(0,1-Math.abs(d)*1.8);
      t.style.opacity=o;
      t.style.transform=still.matches?'none':'translate3d(0,'+(-d*WALK.textShift)+'px,0)';
      t.style.visibility=o>0?'visible':'hidden';
    });
    const now=Math.round(pos);
    if(now!==active){
      active=now;
      texts.forEach((t,i)=>{t.dataset.state=i<now?'before':i>now?'after':'current';t.setAttribute('aria-hidden',i===now?'false':'true');});
      frames.forEach((f,i)=>{f.dataset.state=i<now?'before':i>now?'after':'current';f.setAttribute('aria-hidden',i===now?'false':'true');});
    }
  }
  function tick(){
    raf=0;
    const diff=target-shown;
    shown=Math.abs(diff)<.001?target:shown+diff*WALK.smoothing;
    paint(shown);
    if(shown!==target) schedule();
  }
  function schedule(){
    // Reschedule if a pending frame never ran (for example a throttled tab).
    if(raf && performance.now()-rafAt<100) return;
    if(raf) cancelAnimationFrame(raf);
    rafAt=performance.now(); raf=requestAnimationFrame(tick);
  }
  function update(){
    if(!enabled) return;
    lastP=progress();
    const pos=posFor(lastP);
    target=still.matches?Math.round(pos):pos;
    if(still.matches){shown=target;paint(shown);return;}
    schedule();
  }
  function setup(){
    const on=canPin.matches;
    if(on===enabled && shots.classList.contains(on?'is-scrub':'is-flow')){
      // A resize changes the runway height. Keep the same progress, so the
      // same screen (or the same point in a transition) stays in view.
      if(on && lastP>0 && lastP<1){
        const top=parseFloat(getComputedStyle(pin).top)||0;
        const start=shots.getBoundingClientRect().top+scrollY-top;
        scrollTo({top:start+lastP*(shots.offsetHeight-pin.offsetHeight),behavior:'instant'});
      }
      update();return;
    }
    enabled=on;
    shots.classList.toggle('is-scrub',on);
    shots.classList.toggle('is-flow',!on);
    if(on){
      shown=target=still.matches?Math.round(posFor(progress())):posFor(progress());
      active=-1; paint(shown);
    }else{
      cancelAnimationFrame(raf); raf=0;
      [...texts,...frames].forEach(el=>{el.style.transform='';el.style.opacity='';el.style.visibility='';el.removeAttribute('aria-hidden');el.dataset.state='current';});
    }
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',setup);
  canPin.addEventListener('change',setup);
  still.addEventListener('change',setup);
  // Restored scroll position (refresh, back/forward) arrives after this runs.
  addEventListener('load',update);
  addEventListener('pageshow',update);
  if('ResizeObserver' in window) new ResizeObserver(update).observe(shots);
  setup();
})();

// Use cases: hover, focus or tap to open an item and crossfade its image
(function(){
  const root=document.querySelector('[data-uc-root]'); if(!root) return;
  const items=[...root.querySelectorAll('.uc-item')];
  const imgs=[...root.querySelectorAll('[data-uc-img]')];
  let cur=0;
  function show(i){
    if(i===cur) return; cur=i;
    items.forEach((it,k)=>{it.classList.toggle('on',k===i);it.querySelector('.uc-btn').setAttribute('aria-expanded',k===i?'true':'false');});
    imgs.forEach((im,k)=>im.classList.toggle('on',k===i));
  }
  items.forEach((it,i)=>{
    const b=it.querySelector('.uc-btn');
    b.addEventListener('click',()=>show(i));
    b.addEventListener('focus',()=>show(i));
    let t; it.addEventListener('mouseenter',()=>{ if(!matchMedia('(hover:hover)').matches) return; clearTimeout(t); t=setTimeout(()=>show(i),140); });
    it.addEventListener('mouseleave',()=>clearTimeout(t));
  });
})();
