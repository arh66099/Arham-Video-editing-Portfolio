/* Hero portrait: one-time black & white render + scroll-linked dust dispersion on a canvas.
   Particles are sampled ONCE (on load/resize); scrolling only moves them, no pixel re-scanning. */
(function(){
var hero=document.getElementById('hero'),img=document.getElementById('profile-photo'),cv=document.getElementById('pcv');
if(!hero||!img||!cv)return;
var ctx=cv.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var base,rx,ry,rw,rh,W,H,dpr,N=0,X0,Y0,DX,DY,DL,WB,PS,AL,DR,OP,COV,PX,PY,PR,PA,PH,LV,buckets,TAU=Math.PI*2,cur=0,tgt=0,last=-1,raf=0,ready=false,timer;
var clamp=function(v,a,b){return v<a?a:v>b?b:v};
function build(){
 try{
  var nw=img.naturalWidth,nh=img.naturalHeight;if(!nw||!nh)return;
  hero.style.setProperty('--arn',(nw/nh).toFixed(4));
  var hr=hero.getBoundingClientRect(),pr=img.getBoundingClientRect();
  if(!pr.width||!pr.height)return;
  W=hr.width;H=hr.height;rx=pr.left-hr.left;ry=pr.top-hr.top;rw=pr.width;rh=pr.height;
  var mob=W<900;dpr=Math.min(window.devicePixelRatio||1,mob?1.5:2);
  while(W*H*dpr*dpr>5e6&&dpr>1)dpr-=.25;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
  /* black & white portrait, rendered once */
  base=document.createElement('canvas');base.width=Math.max(1,Math.round(rw*dpr));base.height=Math.max(1,Math.round(rh*dpr));
  var bx=base.getContext('2d');bx.drawImage(img,0,0,base.width,base.height);
  if(document.documentElement.dataset.bw!=='0'){
   var id=bx.getImageData(0,0,base.width,base.height),d=id.data;
   for(var i=0;i<d.length;i+=4){var l=.299*d[i]+.587*d[i+1]+.114*d[i+2];l=(l-128)*1.08+128;d[i]=d[i+1]=d[i+2]=l<0?0:l>255?255:l}
   bx.putImageData(id,0,0);
  }
  bx.globalCompositeOperation='destination-in';
  var g=bx.createLinearGradient(0,0,0,base.height);g.addColorStop(0,'#000');g.addColorStop(.8,'#000');g.addColorStop(1,'rgba(0,0,0,0)');
  bx.fillStyle=g;bx.fillRect(0,0,base.width,base.height);
  /* particle buffers (sampled once) */
  var count=mob?5500:11000,step=Math.max(3,Math.sqrt(rw*rh/count)),cols=Math.ceil(rw/step),rows=Math.ceil(rh/step);
  var sm=document.createElement('canvas');sm.width=cols;sm.height=rows;var sx=sm.getContext('2d');
  sx.drawImage(base,0,0,cols,rows);var sd=sx.getImageData(0,0,cols,rows).data,max=cols*rows;
  X0=new Float32Array(max);Y0=new Float32Array(max);DX=new Float32Array(max);DY=new Float32Array(max);DL=new Float32Array(max);WB=new Float32Array(max);PS=new Float32Array(max);AL=new Float32Array(max);DR=new Float32Array(max);OP=new Float32Array(max);
  PX=new Float32Array(max);PY=new Float32Array(max);PR=new Float32Array(max);PA=new Float32Array(max);PH=new Float32Array(max);LV=new Uint8Array(max);COV=step*.74;
  var KS=step/5.5,lists={},spread=Math.min(W,1000)*.5;N=0;
  for(var j=0;j<rows;j++)for(var k=0;k<cols;k++){
   var o=(j*cols+k)*4,a=sd[o+3];if(a<24)continue;
   X0[N]=rx+(k+.5+(Math.random()-.5)*.9)*step;Y0[N]=ry+(j+.5+(Math.random()-.5)*.9)*step;
   var ang=-Math.PI/2+(Math.random()-.5)*2.7,dist=(.12+Math.random()*Math.random()*.88)*spread;
   DX[N]=Math.cos(ang)*dist+W*.07+Math.random()*40;DY[N]=Math.sin(ang)*dist*.85-30;
   DL[N]=Math.random()*.4;WB[N]=4+Math.random()*16;PS[N]=Math.random()*6.283;AL[N]=a/255;
   /* natural variation: mostly ultra-fine specks, some medium dots, a few larger soft dots */
   var rr=Math.random();DR[N]=(rr<.55?.45+Math.random()*.6:rr<.9?1.1+Math.random()*.9:2.1+Math.random()*1.3)*KS;OP[N]=.5+Math.random()*.5;
   var ck=((sd[o]/43)|0)*36+((sd[o+1]/43)|0)*6+((sd[o+2]/43)|0);(lists[ck]||(lists[ck]=[])).push(N);N++;
  }
  buckets=Object.keys(lists).map(function(k){k=+k;return{v:'rgb('+((k/36|0)*43+21)+','+(((k/6)|0)%6*43+21)+','+(k%6*43+21)+')',idx:Int32Array.from(lists[k])}});
  hero.classList.add('ready');hero.classList.remove('fallback');ready=true;last=-1;onScroll(true);kick();
 }catch(e){ready=false;hero.classList.remove('ready');hero.classList.add('fallback')}
}
function render(p){
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
 var bo=1-clamp(p/.06,0,1);
 if(bo>0){ctx.globalAlpha=bo;ctx.drawImage(base,rx,ry,rw,rh)}
 if(p<=0.001||p>=.995){ctx.globalAlpha=1;return}
 var ramp=clamp(p/.06,0,1),n,e,t,al;
 /* pass 1: positions, radius, opacity for every particle (cheap math, no drawing) */
 for(n=0;n<N;n++){
  e=clamp((p-DL[n]*.5)/.55,0,1);e=e*e*(3-2*e);
  t=e<.25?e/.25:1;t=t*t*(3-2*t);
  PR[n]=(COV*(1-t)+DR[n]*t)*(1-.35*e);
  al=AL[n]*ramp*(1-e)*((1-t)+OP[n]*t);PH[n]=e;
  PX[n]=X0[n]+DX[n]*e+Math.sin(PS[n]+e*5)*WB[n]*e;PY[n]=Y0[n]+DY[n]*e+Math.cos(PS[n]*1.3+e*4)*WB[n]*e*.6;
  PA[n]=al;LV[n]=(al<.02||PR[n]<.15)?255:Math.min(5,(al*6)|0);
 }
 /* pass 2: round dots, batched per grey tone and opacity level (arc paths, one fill each) */
 for(var b=0;b<buckets.length;b++){var B=buckets[b],ix=B.idx,m=ix.length;if(!m)continue;ctx.fillStyle=B.v;
  /* soft feathered halo for small dots that have drifted away from the portrait */
  ctx.globalAlpha=.1;ctx.beginPath();var any=false;
  for(var q=0;q<m;q++){n=ix[q];if(LV[n]===255||PH[n]<.4||PR[n]>2.4)continue;ctx.moveTo(PX[n]+PR[n]*2.4,PY[n]);ctx.arc(PX[n],PY[n],PR[n]*2.4,0,TAU);any=true}
  if(any)ctx.fill();
  for(var lv=0;lv<6;lv++){ctx.globalAlpha=(lv+.6)/6;ctx.beginPath();any=false;
   for(q=0;q<m;q++){n=ix[q];if(LV[n]!==lv)continue;ctx.moveTo(PX[n]+PR[n],PY[n]);ctx.arc(PX[n],PY[n],PR[n],0,TAU);any=true}
   if(any)ctx.fill()}
 }
 ctx.globalAlpha=1;
}
function frame(){raf=0;var d=tgt-cur;if(Math.abs(d)<.0008)cur=tgt;else cur+=d*.18;if(cur!==last){render(cur);last=cur}if(cur!==tgt)raf=requestAnimationFrame(frame)}
function kick(){if(!raf&&ready)raf=requestAnimationFrame(frame)}
function onScroll(noKick){tgt=reduce?0:clamp((window.pageYOffset||0)/(hero.offsetHeight*.7),0,1);if(!noKick)kick()}
function later(){clearTimeout(timer);timer=setTimeout(build,160)}
function start(){if(img.complete&&img.naturalWidth)(img.decode?img.decode().then(build,build):build());else img.addEventListener('load',build,{once:true})}
window.addEventListener('scroll',function(){onScroll()},{passive:true});
if(window.ResizeObserver)new ResizeObserver(later).observe(hero);else window.addEventListener('resize',later);
img.addEventListener('load',later);
start();
})();
