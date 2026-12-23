(function(){
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
$('#yr').textContent=new Date().getFullYear();

/* mobile menu */
var nav=$('.nav'),bg=$('.burger');
bg.addEventListener('click',function(){var o=nav.classList.toggle('open');bg.setAttribute('aria-expanded',o)});

/* scroll reveal */
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15,rootMargin:'0px 0px -6% 0px'});
$$('.rv').forEach(function(el){io.observe(el)});

/* counters */
var co=new IntersectionObserver(function(es){es.forEach(function(e){
 if(!e.isIntersecting)return;co.unobserve(e.target);
 var el=e.target,end=+el.dataset.count,dec=+el.dataset.dec||0,t0=performance.now(),d=2000;
 (function tick(t){var p=Math.min((t-t0)/d,1),v=end*(1-Math.pow(1-p,3));el.textContent=v.toFixed(dec);if(p<1)requestAnimationFrame(tick)})(t0);
})},{threshold:.6});
$$('[data-count]').forEach(function(el){co.observe(el)});

/* skill meters */
var so=new IntersectionObserver(function(es){es.forEach(function(e){
 if(!e.isIntersecting)return;so.unobserve(e.target);
 var bar=e.target,lv=+bar.dataset.level,pct=bar.closest('.skill').querySelector('[data-pct]'),t0=performance.now();
 bar.style.width=lv+'%';
 (function tick(t){var p=Math.min((t-t0)/1800,1);pct.textContent=Math.round(lv*(1-Math.pow(1-p,3)))+'%';if(p<1)requestAnimationFrame(tick)})(t0);
})},{threshold:.8});
$$('[data-level]').forEach(function(el){so.observe(el)});

/* reviews carousel (1 / 2 / 3 cards per view) */
var tr=$('.track'),sl=$$('.slide'),dots=$('.dots'),i=0,timer,per=1,pages=1;
if(tr&&sl.length){
 var box=tr.parentNode;
 function calc(){var w=window.innerWidth;per=w>=1000?3:w>=640?2:1;pages=Math.max(1,sl.length-per+1);box.style.setProperty('--per',per);dots.innerHTML='';for(var n=0;n<pages;n++)(function(n){var b=document.createElement('b');b.onclick=function(){go(n,true)};dots.appendChild(b)})(n);go(Math.min(i,pages-1))}
 function go(n,user){i=(n+pages)%pages;tr.style.transform='translateX(-'+i*100/per+'%)';$$('b',dots).forEach(function(b,k){b.classList.toggle('on',k===i)});if(user)restart()}
 function restart(){clearInterval(timer);timer=setInterval(function(){go(i+1)},6500)}
 $('.prev').onclick=function(){go(i-1,true)};$('.next').onclick=function(){go(i+1,true)};
 box.addEventListener('mouseenter',function(){clearInterval(timer)});box.addEventListener('mouseleave',restart);
 window.addEventListener('resize',calc);calc();restart();
}

/* seamless marquee: duplicate the row once */
var mt=$('.mtrack');if(mt)mt.innerHTML+=mt.innerHTML;

/* Admin Panel hook: swap hero photo from saved settings later */
try{var s=JSON.parse(localStorage.getItem('siteSettings')||'{}');if(s.profilePhoto&&$('#profile-photo'))$('#profile-photo').src=s.profilePhoto}catch(e){}
})();
