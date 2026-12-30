// Photo stacks: two at a time, in order. Swipe on touch screens, arrows with a mouse, tap to enlarge
(()=>{
const big=document.getElementById('big');
document.querySelectorAll('.deck').forEach(deck=>{
  const items=[...deck.children],pages=Math.ceil(items.length/2);
  const stage=document.createElement('div'),bar=document.createElement('div'),count=document.createElement('span');
  stage.className='stage';bar.className='turn';count.setAttribute('aria-live','polite');
  items.forEach(el=>{const i=el.querySelector('img');el.style.setProperty('--ar',i.getAttribute('width')/i.getAttribute('height'));i.loading='eager';stage.append(el)});
  for(let i=0;i<items.length;i+=2){const pair=document.createElement('div');pair.className='pair';pair.append(...items.slice(i,i+2));stage.append(pair)}
  const at=()=>Math.round(stage.scrollLeft/(stage.clientWidth||1));
  function label(){
    const a=at()*2+1,b=Math.min(a+1,items.length),t=(a===b?a:a+'\u2013'+b)+' of '+items.length;
    if(count.textContent!==t)count.textContent=t;
  }
  const go=n=>stage.scrollTo({left:((n+pages)%pages)*stage.clientWidth});
  const btn=(text,name,step)=>{const x=document.createElement('button');x.type='button';x.textContent=text;x.setAttribute('aria-label',name);x.onclick=()=>go(at()+step);return x};
  bar.append(btn('\u2190','Previous photos',-1),count,btn('\u2192','Next photos',1));
  deck.append(stage,bar);deck.classList.add('ready');label();
  stage.addEventListener('scroll',label,{passive:true});
  deck.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();go(at()-1)}if(e.key==='ArrowRight'){e.preventDefault();go(at()+1)}});
  stage.addEventListener('click',e=>{
    const el=e.target.closest('.print');if(!el)return;
    const i=el.querySelector('img'),t=el.querySelector('span').textContent;
    big.querySelector('img').src=i.src;big.querySelector('img').alt=i.alt;big.querySelector('p').textContent=t;big.showModal();
  });
});
big.addEventListener('click',e=>{if(e.target===big)big.close()});
})();
