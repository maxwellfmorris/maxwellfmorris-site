// Golf ball: starts above the screen, rolls down the page behind the content as you scroll, drops into the cup
(()=>{
const $=id=>document.getElementById(id),page=$('page'),svg=$('path'),trail=$('trail'),dots=$('dots'),cv=$('ball'),sh=$('shadow');
/* rolling ball: dimple normals stored on a lookup map, sampled through a rotation */
var TW=256,TH=128,tex=new Float32Array(TW*TH*3),D=[];
for(var i=0;i<250;i++){var y=1-2*(i+.5)/250,r=Math.sqrt(1-y*y),t=i*2.39996;D.push([r*Math.cos(t),y,r*Math.sin(t)])}
for(var j=0;j<TH;j++)for(var i=0;i<TW;i++){var la=(j+.5)/TH*Math.PI,lo=(i+.5)/TW*6.28318,n=[Math.sin(la)*Math.cos(lo),Math.cos(la),Math.sin(la)*Math.sin(lo)],best=9,b;
for(var k=0;k<D.length;k++){var q=D[k],d=(n[0]-q[0])**2+(n[1]-q[1])**2+(n[2]-q[2])**2;if(d<best){best=d;b=q}}
var dd=Math.sqrt(best),f=dd<.105?Math.sin(Math.PI*dd/.105)*.42/(dd||1):0,o=(j*TW+i)*3;for(k=0;k<3;k++)tex[o+k]=(b[k]-n[k])*f}
var N=96;cv.width=cv.height=N;var cx=cv.getContext('2d'),img=cx.createImageData(N,N),M=[1,0,0,0,1,0,0,0,1];
function draw(){var h=N/2,rr=h-1;for(var j=0;j<N;j++)for(var i=0;i<N;i++){var x=(i+.5-h)/rr,y=(j+.5-h)/rr,q=x*x+y*y,e=(1-Math.sqrt(q))*rr,o=(j*N+i)*4;if(e<-.5){img.data[o+3]=0;continue}
var z=Math.sqrt(Math.max(0,1-q)),a=M[0]*x+M[3]*y+M[6]*z,bb=M[1]*x+M[4]*y+M[7]*z,c=M[2]*x+M[5]*y+M[8]*z;
var v=Math.acos(Math.max(-1,Math.min(1,bb)))/Math.PI*(TH-1)|0,u=((Math.atan2(c,a)/6.28318+1)%1)*TW|0,k=(v*TW+u)*3,A=tex[k],B=tex[k+1],C=tex[k+2];
var X=x+M[0]*A+M[1]*B+M[2]*C,Y=y+M[3]*A+M[4]*B+M[5]*C,Z=z+M[6]*A+M[7]*B+M[8]*C,l=Math.max(0,(.45*X-.6*Y+.66*Z)/Math.sqrt(X*X+Y*Y+Z*Z)),g=112+140*Math.pow(l,.85);
img.data[o]=g;img.data[o+1]=g+3;img.data[o+2]=Math.min(255,g+9);img.data[o+3]=255*Math.min(1,e+.5)}
cx.putImageData(img,0,0)}
function roll(dx,dy){var d=Math.hypot(dx,dy);if(!d)return;var ax=-dy/d,ay=dx/d,t=d/16,c=Math.cos(t),s_=Math.sin(t),C=1-c;
var Q=[c+ax*ax*C,ax*ay*C,ay*s_,ax*ay*C,c+ay*ay*C,-ax*s_,-ay*s_,ax*s_,c],O=[];for(var i=0;i<3;i++)for(var j=0;j<3;j++)O[i*3+j]=Q[i*3]*M[j]+Q[i*3+1]*M[3+j]+Q[i*3+2]*M[6+j];M=O}
let big=1,len=0,pts=[],start,end,dotEls=[],shown=0,ypos=null,last=null,busy=false;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function build(){
  svg.style.display='none';
  const w=page.clientWidth,h=page.offsetHeight;svg.style.display='';
  svg.setAttribute('width',w);svg.setAttribute('height',h);
  const o=page.getBoundingClientRect(),off=Math.min(w*.33,520);
  // starts as the o in Morris, rolls out to the side, then one gentle bend per section
  const name=$('o'),r=name.getBoundingClientRect(),size=parseFloat(getComputedStyle(name).fontSize)*.5;
  big=size/32;start=[r.left-o.left+r.width/2,$('base').getBoundingClientRect().top-o.top-size/2];
  const lede=document.querySelector('.lede').getBoundingClientRect();
  const P=[start,[w/2+off,lede.top-o.top+lede.height/2]];
  document.querySelectorAll('main section').forEach((s,i)=>{const r=s.getBoundingClientRect();P.push([w/2+(i%2?off:-off),r.top-o.top+r.height/2])});
  end=[w/2,h-130];P.push(end);
  let d='M'+P[0];
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],k=(b[1]-a[1])*.38;d+='C'+[a[0],a[1]+k,b[0],b[1]-k,b[0],b[1]]}
  trail.setAttribute('d',d);$('cup').setAttribute('transform','translate('+end+')');
  len=trail.getTotalLength();pts=[];
  for(let l=0;l<len;l+=6){const q=trail.getPointAtLength(l);pts.push([q.y,l])}
  pts.push([end[1],len]);
  // plain dots, switched on as the ball passes: far cheaper on phones than redrawing a mask
  dots.textContent='';dotEls=[];shown=0;
  for(let l=0;l<len;l+=12){const q=trail.getPointAtLength(l),c=document.createElementNS('http://www.w3.org/2000/svg','circle');
    c.setAttribute('cx',q.x);c.setAttribute('cy',q.y);c.setAttribute('r',1.5);c.style.display='none';dots.append(c);dotEls.push(c)}
  ypos=null;last=null;go();
}
function along(v){
  let a=0,b=pts.length-1;while(a<b){const m=(a+b)>>1;pts[m][0]<v?a=m+1:b=m}
  if(!a)return 0;const p=pts[a-1],q=pts[a];return p[1]+(q[1]-p[1])*Math.min(1,(v-p[0])/((q[0]-p[0])||1));
}
function tick(){
  busy=false;
  const max=document.documentElement.scrollHeight-innerHeight,f=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
  const t=f>.998?end[1]:start[1]+f*(end[1]-start[1]);
  if(ypos===null||still)ypos=t;else ypos+=(t-ypos)*.3;
  // however fast the scroll, never let the ball leave the screen
  ypos=Math.max(ypos,Math.min(end[1],scrollY+130));ypos=Math.min(ypos,Math.max(start[1],scrollY+innerHeight-110));
  if(Math.abs(t-ypos)<.5)ypos=t;
  const l=along(ypos),q=trail.getPointAtLength(l),sunk=Math.max(0,Math.min(1,(l-(len-26))/26));
  if(last){roll(q.x-last.x,q.y-last.y)}
  if(!last||q.x!==last.x||q.y!==last.y)draw();
  last=q;
  const size=big+(1-big)*Math.min(1,l/220);
  cv.style.transform=`translate3d(${q.x-16}px,${q.y-16}px,0) scale(${size*(1-sunk*.35)})`;cv.style.filter=sunk?`brightness(${1-sunk*.5})`:'';
  sh.style.transform=`translate3d(${q.x-14}px,${q.y-12}px,0)`;sh.style.opacity=Math.min(1,l/90)*(1-sunk);
  const n=l<30?0:Math.min(dotEls.length,Math.ceil(l/12));
  while(shown<n)dotEls[shown++].style.display='';
  while(shown>n)dotEls[--shown].style.display='none';
  if(ypos!==t)go();
}
function go(){if(!busy){busy=true;requestAnimationFrame(tick)}}
addEventListener('scroll',go,{passive:true});
addEventListener('resize',go);
new ResizeObserver(build).observe(page);
document.fonts.ready.then(build);
})();
