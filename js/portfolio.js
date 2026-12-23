(function(){
/* Project data lives here so the Admin Panel can replace it later */
var CATS={long:"YouTube Long-Form",short:"Short-Form Reels"};
var G=window.Core.G;
function bg(p){var g='linear-gradient(135deg,'+p.g[0]+','+p.g[1]+')';return p.img?'url('+p.img+') center/cover,'+g:g}
var P=(SITE.projects||[]).map(function(p,i){return{c:p.cat,t:p.title||'',r:p.role||'',n:p.notes||'',m:p.meta?{Details:p.meta}:{},g:G[i%G.length],img:p.img,video:p.video}});
var grid=document.getElementById('pgrid'),tabs=[].slice.call(document.querySelectorAll('.tab')),pill=document.querySelector('.pill'),cur='long';
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12});
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function render(cat){
 grid.innerHTML='';
 P.forEach(function(p,idx){if(p.c!==cat)return;var k=grid.children.length;
  var b=document.createElement('button');b.className='pcard'+(cat==='short'?' vert':'');b.style.setProperty('--i',k);
  b.innerHTML='<div class="pthumb"><div class="art" style="background:'+bg(p)+'"></div><span class="play"></span></div><h3>'+esc(p.t)+'</h3><p>'+esc(p.r)+'</p>';
  b.onclick=function(){openM(p,b)};grid.appendChild(b);io.observe(b);});if(!grid.children.length)grid.innerHTML='<p class="empty">No projects in this category yet.</p>';
}
function movePill(){var t=document.querySelector('.tab.on');pill.style.width=t.offsetWidth+'px';pill.style.transform='translateX('+t.offsetLeft+'px)'}
tabs.forEach(function(t){t.onclick=function(){
 if(t.dataset.cat===cur)return;cur=t.dataset.cat;
 tabs.forEach(function(x){var on=x===t;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});movePill();
 grid.classList.add('out');setTimeout(function(){render(cur);grid.classList.remove('out')},300);
}});
window.addEventListener('resize',movePill);
render(cur);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(movePill);movePill();

/* lightbox */
var M=document.getElementById('modal'),last;
function openM(p,from){last=from;
 var art=document.getElementById('m-art');art.style.background=bg(p);clearMedia();art.classList.toggle('v',p.c==='short');art.querySelector('.play').style.display=p.video?'none':'';if(p.video){var me=media(p.video,p.img);if(me)art.appendChild(me)}
 document.getElementById('m-cat').textContent=CATS[p.c];document.getElementById('m-title').textContent=p.t;
 document.getElementById('m-role').textContent=p.r;document.getElementById('m-notes').textContent=p.n;
 var ul=document.getElementById('m-meta');ul.innerHTML='';for(var k in p.m){var li=document.createElement('li');li.innerHTML='<b>'+k+':</b> '+esc(p.m[k]);ul.appendChild(li)}
 M.hidden=false;document.body.style.overflow='hidden';M.querySelector('.m-x').focus();}
function clearMedia(){[].forEach.call(M.querySelectorAll('.m-art video,.m-art iframe'),function(n){if(n.pause)n.pause();n.remove()})}
function media(u,poster){var d=u.match(/drive\.google\.com\/file\/d\/([\w-]+)/),y=u.match(/(?:youtu\.be\/|v=)([\w-]{11})/),e;
 if(d||y){e=document.createElement('iframe');e.src=d?'https://drive.google.com/file/d/'+d[1]+'/preview':'https://www.youtube.com/embed/'+y[1];e.allow='autoplay; fullscreen';e.allowFullscreen=true;e.title='Project video'}
 else if(/\.(mp4|webm|mov)(\?|$)/i.test(u)){e=document.createElement('video');e.src=u;e.controls=true;e.autoplay=true;e.playsInline=true;if(poster)e.poster=poster}
 return e}
function closeM(){clearMedia();M.hidden=true;document.body.style.overflow='';if(last)last.focus()}
M.addEventListener('click',function(e){if(e.target.hasAttribute('data-close'))closeM()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!M.hidden)closeM()});
})();
