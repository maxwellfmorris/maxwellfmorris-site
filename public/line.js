// The fly line: starts at the rod tip, weaves down the page, and pays out as you scroll
(()=>{
const page=document.getElementById('page'),svg=document.getElementById('line'),path=document.getElementById('cast'),fly=document.getElementById('fly');
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let total=0;
function build(){
  svg.style.display='none';
  const w=page.clientWidth,h=page.offsetHeight;svg.style.display='';
  svg.setAttribute('width',w);svg.setAttribute('height',h);
  const o=page.getBoundingClientRect();
  // layout position that ignores rotation and dragging, so the line stays put
  const top=el=>{let y=0;for(;el&&el!==page;el=el.offsetParent)y+=el.offsetTop;return y};
  const bottom=el=>top(el)+el.offsetHeight;
  // Uneven squiggle: hugs one side beside each section, wanders across between sections
  let seed=7;const rnd=(a,b)=>a+((seed=(seed*16807)%2147483647)/2147483647)*(b-a);
  const narrow=w<700,edge=Math.max(narrow?14:70,(w-1040)/2),amp=narrow?11:Math.min(58,edge-12);
  const t=document.getElementById('tip').getBoundingClientRect();
  const pts=[[t.left-o.left+t.width/2,t.top-o.top+t.height/2]];
  const clamp=x=>Math.max(5,Math.min(w-5,x));
  let right=true;const side=()=>right?w-edge:edge;
  // wander down the current side until height y
  const down=y=>{let cy=pts[pts.length-1][1],dir=1;
    while(y-cy>230){cy+=rnd(80,210);dir=-dir;pts.push([clamp(side()+dir*rnd(amp*.3,amp)),cy])}};
  // drift to the other side between heights a and b
  const across=(a,b)=>{const from=side();right=!right;const to=side();let f=0,dir=1;
    pts.push([clamp(from+rnd(-amp,amp)*.5),a]);
    while((f+=rnd(.13,.29))<.9){dir=-dir;pts.push([clamp(from+(to-from)*f),a+(b-a)*(f+dir*rnd(.08,.22))])}
    pts.push([clamp(to+rnd(-amp,amp)*.5),b])};
  document.querySelectorAll('main section').forEach(s=>{
    const at=top(s.querySelector('h2'));const a=at-(narrow?150:175),b=at+10;
    down(a);across(Math.max(a,pts[pts.length-1][1]+20),b);
  });
  const end=top(document.getElementById('end'));
  down(end-190);pts.push([clamp(w/2+(narrow?60:150)),end-100],[w/2,end-34]);
  // never let the line climb, then smooth it
  for(let i=1;i<pts.length;i++)pts[i][1]=Math.max(pts[i][1],pts[i-1][1]+8);
  let d=`M${pts[0][0]} ${pts[0][1]}`;
  for(let i=0;i<pts.length-1;i++){
    const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2,
      cy=y=>Math.max(p1[1],Math.min(p2[1],y));
    d+=`C${clamp(p1[0]+(p2[0]-p0[0])/5)} ${cy(p1[1]+(p2[1]-p0[1])/5)} ${clamp(p2[0]-(p3[0]-p1[0])/5)} ${cy(p2[1]-(p3[1]-p1[1])/5)} ${p2[0]} ${p2[1]}`;
  }
  path.setAttribute('d',d);total=path.getTotalLength();path.style.strokeDasharray=total;draw();
}
let shown=40,goal=40,busy=false;
function paint(){
  const q=path.getPointAtLength(shown);
  path.style.strokeDashoffset=total-shown;fly.setAttribute('transform',`translate(${q.x} ${q.y})`);
}
function tick(){
  shown+=(goal-shown)*.14;if(Math.abs(goal-shown)<1)shown=goal;
  paint();busy=shown!==goal;if(busy)requestAnimationFrame(tick);
}
function draw(){
  const y=still?1e9:scrollY+innerHeight*.78-(page.getBoundingClientRect().top+scrollY);
  let a=0,b=total;
  for(let i=0;i<18;i++){const m=(a+b)/2;path.getPointAtLength(m).y<y?a=m:b=m}
  goal=Math.max(a,40);
  if(still){shown=goal;paint()}else if(!busy){busy=true;requestAnimationFrame(tick)}
}
addEventListener('scroll',draw,{passive:true});
new ResizeObserver(build).observe(page);
})();
// Loose photos: drag to move, tap to enlarge
(()=>{
const big=document.getElementById('big');let z=1;
document.querySelectorAll('.print').forEach(el=>{
  let s=null,x=0,y=0,moved=false;
  el.addEventListener('pointerdown',e=>{s={px:e.clientX-x,py:e.clientY-y,cx:e.clientX,cy:e.clientY};moved=false;el.style.zIndex=++z;el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(!s)return;if(Math.hypot(e.clientX-s.cx,e.clientY-s.cy)>6)moved=true;if(!moved)return;
    x=e.clientX-s.px;y=e.clientY-s.py;el.style.setProperty('--x',x+'px');el.style.setProperty('--y',y+'px')});
  el.addEventListener('pointerup',()=>s=null);el.addEventListener('pointercancel',()=>s=null);
  el.addEventListener('click',()=>{if(moved){moved=false;return}const i=el.querySelector('img');big.querySelector('img').src=i.src;big.querySelector('img').alt=i.alt;big.querySelector('p').textContent=i.alt;big.showModal()});
});
big.addEventListener('click',e=>{if(e.target===big)big.close()});
})();
