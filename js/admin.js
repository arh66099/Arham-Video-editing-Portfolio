(function(){
var Core=window.Core,TEXT=Core.TEXT,KEY=Core.KEY,$=function(q){return document.querySelector(q)};
var S,MODE='local',DIRTY=false,DEF=false,PANEL='dash';
function h(t,a,k){var e=document.createElement(t);for(var x in a||{}){if(x==='on')for(var v in a.on)e.addEventListener(v,a.on[v]);else e.setAttribute(x,a[x])}[].concat(k==null?[]:k).forEach(function(c){e.append(c)});return e}
function toast(m,bad){var t=$('#toast');t.textContent=m;t.className='show'+(bad?' bad':'');clearTimeout(toast.t);toast.t=setTimeout(function(){t.className=''},3200)}
function dirty(){DIRTY=true;$('#dirty').textContent='Unsaved changes'}
window.addEventListener('beforeunload',function(e){if(DIRTY){e.preventDefault();e.returnValue=''}});
/* ---------- login ---------- */
var AK='arham_auth';
function lauth(){try{return JSON.parse(localStorage.getItem(AK))||{u:'Arham ali',p:'Arh5099'}}catch(e){return{u:'Arham ali',p:'Arh5099'}}}
function ldef(){var a=lauth();return a.u==='Arham ali'&&a.p==='Arh5099'}
function showLogin(){$('#app').hidden=true;$('#login').hidden=false}
function lerr(){$('#lerr').hidden=false}
Core.getMode().then(function(r){MODE=r.mode;S=Core.merge(r.content);Core.theme(S.theme);
 if(MODE==='server')fetch('api.php?a=me').then(function(x){return x.json()}).then(function(j){j.ok?enter(j.def):showLogin()}).catch(showLogin);
 else sessionStorage.getItem('adm')?enter(ldef()):showLogin()});
$('#lf').onsubmit=function(e){e.preventDefault();var u=this.elements.u.value.trim(),p=this.elements.p.value;
 if(MODE==='server')fetch('api.php?a=login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({u:u,p:p})}).then(function(r){return r.json()}).then(function(j){j.ok?enter(j.def):lerr()}).catch(lerr);
 else{var a=lauth();if(u.toLowerCase()===a.u.toLowerCase()&&p===a.p){sessionStorage.setItem('adm','1');enter(ldef())}else lerr()}};
$('#out').onclick=function(){if(DIRTY&&!confirm('You have unsaved changes. Log out anyway?'))return;DIRTY=false;sessionStorage.removeItem('adm');if(MODE==='server')fetch('api.php?a=logout');location.reload()};
function enter(def){DEF=def;$('#login').hidden=true;$('#app').hidden=false;side();go('dash')}
/* ---------- save ---------- */
function save(){var p=MODE==='server'?fetch('api.php?a=save',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(S)}).then(function(r){if(r.status===401){showLogin();throw new Error('Session expired. Please log in again.')}return r.json()}).then(function(j){if(!j.ok)throw new Error('The server refused the save.')}):new Promise(function(ok){localStorage.setItem(KEY,JSON.stringify(S));ok()});
 return p.then(function(){DIRTY=false;$('#dirty').textContent='';toast(MODE==='server'?'Saved. Your live website is updated.':'Saved in this browser (test mode).')}).catch(function(e){toast(e.message||'Could not save. Try smaller images.',1)})}
$('#save').onclick=save;
/* ---------- field helpers ---------- */
function pic(file,png,max,cb){var r=new FileReader();r.onload=function(){var i=new Image();i.onload=function(){var s=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*s);c.height=Math.round(i.height*s);var x=c.getContext('2d');if(!png){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(i,0,0,c.width,c.height);if(png){var w=c.toDataURL('image/webp',.92);cb(w.indexOf('data:image/webp')===0?w:c.toDataURL('image/png'))}else cb(c.toDataURL('image/jpeg',.82))};i.src=r.result};r.readAsDataURL(file)}
function imgf(label,get,set,png,max){var im=h('img',{alt:''}),fi=h('input',{type:'file',accept:'image/*'}),rm=h('button',{type:'button',class:'sm'},'Use default');
 function sh(){var v=get();im.src=v||'assets/img/profile-placeholder.png';im.style.opacity=v?1:.4;rm.hidden=!v}
 rm.onclick=function(){set('');sh();dirty()};fi.onchange=function(){if(fi.files[0])pic(fi.files[0],png,max||1200,function(d){set(d);sh();dirty();toast('Image ready. Press Save changes to publish it.')})};
 sh();return h('div',{class:'f'},[h('span',{},label),h('div',{class:'imgw'},[im,h('label',{class:'up'},['Choose image',fi]),rm])])}
function inp(label,get,set,o){o=o||{};var el,ty=o.type||'text';
 if(ty==='img')return imgf(label,get,set,o.png,o.max);
 if(ty==='check'){el=h('input',{type:'checkbox'});el.checked=!!get();el.onchange=function(){set(el.checked);dirty()};return h('label',{class:'chk'},[el,label])}
 if(ty==='textarea')el=h('textarea',{rows:o.rows||3});else if(ty==='select'){el=h('select');o.opts.forEach(function(p){el.append(h('option',{value:p[0]},p[1]))})}else el=h('input',{type:ty});
 el.value=get()==null?'':get();el.oninput=el.onchange=function(){set(el.value);dirty()};return h('label',{class:'f'},[h('span',{},label),el])}
function box(t,d,k){return h('div',{class:'box'},[h('h2',{},t),d?h('p',{class:'d'},d):'',k||[]])}
function texts(page){return TEXT.filter(function(f){return f.p===page}).map(function(f){return inp(f.l,function(){return S.text[f.k]!=null?S.text[f.k]:f.d},function(v){S.text[f.k]=v},{type:f.t?'textarea':'text'})})}
function lst(name,fields,noun,blank){var w=h('div');
 function draw(){w.innerHTML='';S[name].forEach(function(it,i){
  var mv=function(d){return function(){var j=i+d;if(j<0||j>=S[name].length)return;var t=S[name][i];S[name][i]=S[name][j];S[name][j]=t;draw();dirty()}};
  var del=function(){if(confirm('Remove this '+noun+'?')){S[name].splice(i,1);draw();dirty()}};
  var row=h('div',{class:'row'},[h('div',{class:'rh'},[h('b',{},(it[fields[0].k]||'New '+noun)),h('span',{class:'ra'},[h('button',{type:'button',class:'sm',on:{click:mv(-1)}},'↑'),h('button',{type:'button',class:'sm',on:{click:mv(1)}},'↓'),h('button',{type:'button',class:'sm',on:{click:del}},'Remove')])])]);
  fields.forEach(function(f){row.append(inp(f.l,function(){return it[f.k]},function(v){it[f.k]=v},f))});w.append(row)});
  w.append(h('button',{type:'button',class:'add',on:{click:function(){S[name].push(blank());draw();dirty()}}},'+ Add '+noun))}
 draw();return w}
/* ---------- field sets ---------- */
var CATS=[['long','YouTube Long-Form'],['short','Short-Form Reels']];
var F={
stats:[{k:'n',l:'Number (e.g. 100 or 5.0)'},{k:'suffix',l:'After the number (e.g. +)'},{k:'label',l:'Label'}],
timeline:[{k:'title',l:'Milestone title'},{k:'when',l:'Small label (e.g. Today)'},{k:'text',l:'Description',type:'textarea'}],
skills:[{k:'name',l:'Skill name'},{k:'level',l:'Level (0 to 100)',type:'number'}],
services:[{k:'t1',l:'Title, line 1'},{k:'t2',l:'Title, line 2'},{k:'price',l:'Starting price (number only, $ is added for you)'},{k:'unit',l:'Price unit (e.g. per video)'},{k:'icon',l:'Icon',type:'select',opts:[['video','Video'],['reel','Phone / Reel'],['grade','Color / Sound'],['growth','Growth chart'],['star','Star']]},{k:'desc',l:'Short description',type:'textarea'}],
reviews:[{k:'name',l:'Client name'},{k:'tag',l:'Role / platform tag (e.g. YouTube, Reels)'},{k:'quote',l:'Review',type:'textarea',rows:4}],
awards:[{k:'title',l:'Award or achievement'},{k:'org',l:'Given by / details'},{k:'year',l:'Year'}],
projects:[{k:'title',l:'Project title'},{k:'cat',l:'Category',type:'select',opts:CATS},{k:'role',l:'One-line summary of your role'},{k:'notes',l:'Full project notes',type:'textarea',rows:4},{k:'meta',l:'Details (e.g. 14:20 · Premiere Pro)'},{k:'img',l:'Thumbnail image',type:'img',max:1200},{k:'video',l:'Video (Google Drive link, YouTube link, or file path like assets/video/my-video.mp4)'},{k:'feat',l:'Show in Home page "Featured work" (first 5 ticked are shown)',type:'check'}]};
var BL={reviews:function(){return{name:'',tag:'',quote:''}},stats:function(){return{n:'0',suffix:'',label:'New stat'}},timeline:function(){return{when:'',title:'',text:''}},skills:function(){return{name:'',level:80}},services:function(){return{t1:'New',t2:'Service',price:'50',unit:'per video',icon:'video',desc:''}},awards:function(){return{title:'',org:'',year:String(new Date().getFullYear())}},projects:function(){return{cat:'long',title:'',role:'',notes:'',meta:'',img:'',video:'',feat:false}}};
function L(n,noun){return lst(n,F[n],noun,BL[n])}
/* ---------- panels ---------- */
var PANELS=[['dash','Dashboard','Overview and shortcuts'],['home','Home page','Hero, services teaser, featured work, stats'],['about','About page','Story text, timeline, skills'],['services','Services page','Page text'],['portfolio','Portfolio page','Page text'],['reviews','Testimonials & reviews','Add, edit, remove reviews'],['contact','Contact page','Page text'],['svclist','Services & prices','Add, remove, set prices'],['projects','Portfolio projects','Add, remove, thumbnails'],['awards','Awards & achievements','Add or remove'],['info','Contact & social links','Email, WhatsApp, social, form setup'],['messages','Messages (backup log)','Copies of form submissions'],['images','Images','Profile photo and thumbnails'],['themes','Color themes','Change the whole site'],['security','Password & backup','Change login, export data']];
function side(){var s=$('#side');s.innerHTML='';s.append(h('a',{class:'logo',href:'index.html'},['Arham',h('i',{},'.')]));
 var grp={dash:'',home:'PAGES',svclist:'CONTENT',images:'MEDIA',themes:'LOOK',security:'ACCOUNT'};
 PANELS.forEach(function(p){if(grp[p[0]])s.append(h('small',{},grp[p[0]]));s.append(h('button',{'data-p':p[0],on:{click:function(){go(p[0])}}},p[1]))})}
function go(p){PANEL=p;var pn=$('#panel');pn.innerHTML='';[].forEach.call(document.querySelectorAll('#side button'),function(b){b.className=b.dataset.p===p?'on':''});
 var meta=PANELS.filter(function(x){return x[0]===p})[0];$('#ptitle').textContent=meta[1];window.scrollTo(0,0);
 if(DEF&&p!=='security')pn.append(h('div',{class:'warn'},['You are still using the default password. ',h('a',{href:'#',style:'text-decoration:underline',on:{click:function(e){e.preventDefault();go('security')}}},'Change it now'),' before your website goes live.']));
 if(MODE==='local'&&p==='dash')pn.append(h('div',{class:'warn'},'Test mode: this panel could not find api.php, so changes are saved only inside this browser. Upload the site to PHP hosting to make changes live for every visitor.'));
 var P={
 dash:function(){return[box('Welcome back, Arham','Pick a section to edit. Press "Save changes" and the live website updates straight away.',h('div',{class:'cards'},PANELS.slice(1).map(function(x){return h('div',{class:'dc'},[h('h3',{},x[1]),h('p',{},x[2]),h('button',{class:'sm',on:{click:function(){go(x[0])}}},'Open')])})))]},
 home:function(){return[box('Home page text','Every heading, sentence and button on the Home page, including the bottom banner.',texts('index').concat(texts('index_cta'))),box('Stats counters','The animated numbers under the hero.',L('stats','stat')),box('Featured work images','Tick "Show in Home page Featured work" and upload thumbnails in Portfolio projects.',h('button',{class:'sm',on:{click:function(){go('projects')}}},'Go to Portfolio projects'))]},
 about:function(){return[box('About page text','Your story and section headings.',texts('about')),box('Timeline milestones','',L('timeline','milestone')),box('Skills','Name and level of each skill bar.',L('skills','skill'))]},
 services:function(){return[box('Services page text','Intro text and bottom banner.',texts('services')),box('Services & prices','',h('button',{class:'sm',on:{click:function(){go('svclist')}}},'Edit services and prices'))]},
 portfolio:function(){return[box('Portfolio page text','Heading, intro and bottom banner.',texts('portfolio')),box('Projects','',h('button',{class:'sm',on:{click:function(){go('projects')}}},'Manage portfolio projects'))]},
 contact:function(){return[box('Contact page text','',texts('contact')),box('Email, WhatsApp & social links','',h('button',{class:'sm',on:{click:function(){go('info')}}},'Edit contact details'))]},
 reviews:function(){return[box('Testimonials page text','Heading, intro and bottom banner of the Testimonials page.',texts('testimonials')),box('Reviews','Shown in the Home page carousel and on the Testimonials page. Add, edit, reorder or remove any review.',L('reviews','review'))]},
 svclist:function(){return[box('Services & prices','Add or remove services and set each starting price. They appear on the Services page and Home page.',L('services','service'))]},
 projects:function(){return[box('Portfolio projects','Add, remove or edit projects. Each one appears on the Portfolio page, in its category tab, and optionally in Home page Featured work.',L('projects','project'))]},
 awards:function(){return[box('Awards & achievements','Add or remove awards. They show in a section on the About page once you add the first one.',L('awards','award'))]},
 info:function(){var c=S.contact,f=function(l,k,t){return inp(l,function(){return c[k]},function(v){c[k]=v},{type:t||'text'})};return[box('Contact details','Used on the Contact page, form and footer.',[f('Email','email','email'),f('WhatsApp number (with country code)','whatsapp')]),box('Social media links','Leave a link empty to hide that icon.',[f('Instagram link','instagram'),f('YouTube link','youtube'),f('LinkedIn link','linkedin'),f('Upwork link','upwork')]),box('Contact form delivery',(S.contact.formEndpoint?'Status: connected to your form service. ':'Status: no key set. On PHP hosting the form emails you through your hosting automatically. ')+'You can also paste your Formspree link (looks like https://formspree.io/f/abcdwxyz) or your Web3Forms access key. Messages from the Contact page are then emailed to you, with the visitor\'s email set as the reply address.',[f('Formspree link or Web3Forms access key','formEndpoint')])]},
 messages:function(){var w=h('div');
  function draw(a){w.innerHTML='';if(!a.length)w.append(h('p',{class:'d'},'No messages yet.'));a.forEach(function(m){var del=function(){if(!confirm('Delete this message from the log?'))return;if(MODE==='server')fetch('api.php?a=delmsg',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:m.id})}).then(function(){load()});else{var l=JSON.parse(localStorage.getItem('arham_messages')||'[]').filter(function(x){return x.id!==m.id});localStorage.setItem('arham_messages',JSON.stringify(l));load()}};
   w.append(h('div',{class:'row'},[h('div',{class:'rh'},[h('b',{},m.name+'  ·  '+new Date(m.t).toLocaleString()+'  ·  '+(m.status==='sent'?'emailed':'email failed')),h('span',{class:'ra'},[h('a',{class:'sm',style:'text-decoration:none',href:'mailto:'+m.email+'?subject='+encodeURIComponent('Re: your project enquiry')},'Reply'),h('button',{type:'button',class:'sm',on:{click:del}},'Delete')])]),h('p',{},[h('b',{},'Email: '),m.email,'   ',h('b',{},'Project: '),m.type,'   ',h('b',{},'Budget: '),m.budget]),h('p',{style:'white-space:pre-wrap;margin-top:8px'},m.message)]))})}
  function load(){if(MODE==='server')fetch('api.php?a=messages').then(function(r){return r.json()}).then(function(a){draw(Array.isArray(a)?a:[])}).catch(function(){draw([])});else{var a=[];try{a=JSON.parse(localStorage.getItem('arham_messages')||'[]')}catch(e){}draw(a)}}
  load();return[box('Messages (backup log)',MODE==='server'?'A copy of every message sent from your Contact form. The real email still goes to your inbox.':'Test mode: this log only shows messages sent from this same browser. On your live PHP hosting it shows every visitor message.',w)]},
 images:function(){return[box('Profile photo','Used on the Home hero and About page. Use a PNG with the background removed, about 900 x 1100 px.',imgf('Your photo',function(){return S.images.profile},function(v){S.images.profile=v},true,1600)),box('About page portrait','The large portrait on the About page (for example your arms-crossed photo). If left empty, your profile photo is used. A PNG with the background removed looks best.',imgf('About page portrait',function(){return S.images.about},function(v){S.images.about=v},true,1600)),box('Project thumbnails','Every thumbnail on the Portfolio page and Home Featured work.',S.projects.map(function(p){return imgf(p.title||'Untitled project',function(){return p.img},function(v){p.img=v},false,1200)}))]},
 themes:function(){var g=h('div',{class:'cards'});Object.keys(Core.THEMES).forEach(function(k){var t=Core.THEMES[k].v,b=h('button',{type:'button',class:'th'+(S.theme===k?' on':''),on:{click:function(){S.theme=k;Core.theme(k);save().then(function(){go('themes')})}}},[h('div',{class:'sw'},[t.white,t.card,t.panel,t.accent,t.ink].map(function(c){return h('i',{style:'background:'+c})})),h('b',{},Core.THEMES[k].n),k==='navy'?h('small',{style:'display:block;color:var(--slate)'},'Default · featured'):'']);g.append(b)});return[box('Color themes','Click a theme. It is saved and applied to every page of the website immediately.',g)]},
 security:function(){var f=h('form'),cur=h('input',{type:'password',required:'',autocomplete:'current-password'}),nu=h('input',{value:'Arham ali'}),np=h('input',{type:'password',required:'',minlength:'8',autocomplete:'new-password'}),np2=h('input',{type:'password',required:'',autocomplete:'new-password'}),er=h('p',{class:'err',hidden:''});
 var fl=function(l,i){return h('label',{class:'f'},[h('span',{},l),i])};
 f.append(fl('Current password',cur),fl('New username',nu),fl('New password (at least 8 characters)',np),fl('Repeat new password',np2),er,h('button',{class:'btn btn-dark',type:'submit'},'Change password'));
 f.onsubmit=function(e){e.preventDefault();er.hidden=true;if(np.value!==np2.value){er.textContent='The two new passwords do not match.';er.hidden=false;return}
  if(np.value.length<8){er.textContent='Use at least 8 characters.';er.hidden=false;return}
  var ok=function(){DEF=false;toast('Password changed. Use it next time you log in.');go('security')},bad=function(m){er.textContent=m||'Could not change password.';er.hidden=false};
  if(MODE==='server')fetch('api.php?a=changepw',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({cur:cur.value,nu:nu.value,np:np.value})}).then(function(r){return r.json()}).then(function(j){j.ok?ok():bad(j.err)}).catch(function(){bad()});
  else{if(cur.value!==lauth().p)return bad('Current password is wrong.');localStorage.setItem(AK,JSON.stringify({u:nu.value.trim()||'Arham ali',p:np.value}));ok()}};
 var imp=h('input',{type:'file',accept:'application/json'});imp.onchange=function(){var r=new FileReader();r.onload=function(){try{S=Core.merge(JSON.parse(r.result));dirty();toast('Backup loaded. Press Save changes to publish it.');go(PANEL)}catch(x){toast('That file is not a valid backup.',1)}};if(imp.files[0])r.readAsText(imp.files[0])};
 return[box('Change username & password','Do this the first time you log in.',f),box('Backup','Download all your content (including images) or restore it from a backup file.',[h('button',{class:'add',type:'button',on:{click:function(){var a=h('a',{href:URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),download:'website-backup.json'});a.click()}}},'Download backup'),h('label',{class:'up',style:'margin-left:12px'},['Restore from backup',imp])])]}};
 [].concat(P[p]()).forEach(function(n){pn.append(n)})}
})();
