// Clouds: soft noise that tiles sideways, painted once and drifted with CSS
(()=>{
function cloud(seed,cover){
  const W=400,H=260,c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d'),img=g.createImageData(W,H);
  const rnd=(x,y)=>{const n=Math.sin(x*127.1+y*311.7+seed*74.7)*43758.5453;return n-Math.floor(n)};
  const noise=(x,y,p)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,u=f*f*(3-2*f),v=h*h*(3-2*h);
    const a=rnd(i%p,j),b=rnd((i+1)%p,j),d=rnd(i%p,j+1),e=rnd((i+1)%p,j+1);
    return a+(b-a)*u+(d-a)*v+(a-b-d+e)*u*v};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    let s=0,amp=.5,p=6;
    for(let o=0;o<5;o++){s+=amp*noise(x/W*p,y/H*p*1.7,p);amp*=.52;p*=2}
    const fade=Math.max(0,Math.sin(Math.PI*Math.min(1,y/H*1.15)));
    const a=Math.max(0,Math.min(1,(s-cover)*3.2))*fade,k=(y*W+x)*4;
    img.data[k]=240;img.data[k+1]=246;img.data[k+2]=252;img.data[k+3]=a*215;
  }
  g.putImageData(img,0,0);return 'url('+c.toDataURL()+')';
}
const layers=document.querySelectorAll('.cloud');
layers[0].style.backgroundImage=cloud(3,.52);layers[1].style.backgroundImage=cloud(11,.47);
})();
if(document.getElementById('ask'))
(()=>{
const f=document.getElementById('ask'),q=document.getElementById('q'),note=document.getElementById('sent'),btn=f.querySelector('button');
q.addEventListener('input',()=>{q.style.height='auto';q.style.height=q.scrollHeight+'px'});
q.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();f.requestSubmit()}});
f.addEventListener('submit',async e=>{e.preventDefault();if(!q.value.trim()||btn.disabled)return;btn.disabled=true;
  try{const key='sb_publishable_GMlPhNZtf7l-tVwKmoZmlw_6MrJYL52';// public key; the table is locked down by row level security
    const r=await fetch('https://yofqsmprpvbeofkmfwbn.supabase.co/functions/v1/ask',{method:'POST',headers:{'Content-Type':'application/json',apikey:key},body:JSON.stringify(Object.fromEntries(new FormData(f)))});
    if(!r.ok)throw 0;f.reset();q.style.height='auto';note.textContent='Thanks, your question is on its way.'}
  catch{note.textContent="That didn't send. Please email maxwellfmorris97@gmail.com instead."}
  note.hidden=false;btn.disabled=false});
})();
// Original ambient piece made in the browser: slow chords with a few soft notes. Off until asked.
(()=>{
const btn=document.getElementById('music'),AC=window.AudioContext||window.webkitAudioContext;
if(!AC){btn.hidden=true;return}
let ctx,master,bus,timer,stopT,next=0,bar=0,on=false;
const hz=m=>440*Math.pow(2,(m-69)/12);
const chords=[[50,57,61,66],[47,54,57,62],[43,50,54,59],[45,52,57,61]],scale=[74,76,78,81,83,86];
function note(m,t,dur,type,vol,attack){
  const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(m);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(bus);o.start(t);o.stop(t+dur+.05);
}
function play(t){
  chords[bar%4].forEach((m,i)=>{note(m,t+i*.12,9.5,'sine',.11,2.5);note(m+12.04,t+i*.12,9,'triangle',.018,3)});
  [1.5,3.5,4.5,6.5].forEach((beat,i)=>{if(i===2&&bar%2)return;note(scale[(bar*3+i*2+(bar>>2))%scale.length],t+beat,3.5,'sine',.07,.04)});
  bar++;
}
function setup(){
  ctx=new AC();master=ctx.createGain();master.gain.value=0;
  const soft=ctx.createBiquadFilter();soft.type='lowpass';soft.frequency.value=2200;
  const echo=ctx.createDelay(1),back=ctx.createGain();echo.delayTime.value=.6;back.gain.value=.35;
  bus=ctx.createGain();bus.connect(soft);soft.connect(master);soft.connect(echo);echo.connect(back).connect(echo);echo.connect(master);
  master.connect(ctx.destination);
}
function fill(){while(next<ctx.currentTime+2){play(next);next+=8}}
function set(v){
  on=v;btn.textContent=v?'Pause music':'Play music';btn.setAttribute('aria-pressed',v);
  if(!ctx)setup();
  clearTimeout(stopT);clearInterval(timer);
  const now=ctx.currentTime;master.gain.cancelScheduledValues(now);master.gain.setValueAtTime(master.gain.value,now);
  master.gain.linearRampToValueAtTime(v?.7:0,now+(v?1.5:.6));
  if(v){ctx.resume();next=Math.max(next,now+.1);fill();timer=setInterval(fill,500)}
  else stopT=setTimeout(()=>ctx.suspend(),700);
}
btn.addEventListener('click',e=>{e.stopPropagation();set(!on)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&on)set(false)});
})();
