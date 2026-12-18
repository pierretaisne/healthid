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

// Pinned walkthrough
(function(){
  const shots=document.getElementById('shots'); if(!shots) return;
  const texts=[...shots.querySelectorAll('.shot-text')];
  const frames=[...shots.querySelectorAll('.shot-frame')];
  const n=texts.length;
  let cur=-1;
  function set(i){
    if(i===cur) return; cur=i;
    [texts,frames].forEach(list=>list.forEach((el,k)=>{
      el.dataset.state=k<i?'before':k>i?'after':'current';
    }));
  }
  function onScroll(){
    if(innerWidth<=900){return;}
    const r=shots.getBoundingClientRect();
    const total=shots.offsetHeight-innerHeight;
    const p=Math.min(Math.max(-r.top/Math.max(total,1),0),.9999);
    set(Math.floor(p*n));
  }
  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',onScroll);
  onScroll();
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
