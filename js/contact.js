(function(){
/* ===== ONE SETTING TO CONNECT THE FORM =====
   Paste either your Formspree link (https://formspree.io/f/xxxxxxxx) or your Web3Forms access key between the quotes.
   You can also set it later in Admin Panel > Contact & social links (that value wins over this one). */
var DEFAULT_ENDPOINT='';
var f=document.getElementById('cform'),err=document.getElementById('err'),th=document.getElementById('thanks');
if(!f)return;
var btn=f.querySelector('.send'),LABEL=btn.textContent;
function ep(){return(((window.SITE&&SITE.contact&&SITE.contact.formEndpoint)||DEFAULT_ENDPOINT)+'').trim()}
function mail(){return(window.SITE&&SITE.contact.email)||'arh682902@gmail.com'}
function busy(b){btn.disabled=b;btn.classList.toggle('busy',b);btn.textContent=b?'Sending…':LABEL;f.setAttribute('aria-busy',b)}
function fail(m,el){err.textContent=m;err.hidden=false;if(el)el.focus();else err.scrollIntoView({block:'center',behavior:'smooth'})}
[].forEach.call(f.elements,function(el){el.addEventListener('input',function(){el.classList.remove('bad');err.hidden=true})});
function log(d,status){
 var m={id:Date.now().toString(36),t:new Date().toISOString(),name:d.name,email:d.email,type:d.type,budget:d.budget,message:d.message,status:status};
 if(window.SITEMODE==='server')fetch('api.php?a=submit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)}).catch(function(){});
 else try{var a=JSON.parse(localStorage.getItem('arham_messages')||'[]');a.unshift(m);localStorage.setItem('arham_messages',JSON.stringify(a.slice(0,200)))}catch(e){}
}
function sendFS(d){
 var ctl=new AbortController(),t=setTimeout(function(){ctl.abort()},15000);
 return fetch('https://formsubmit.co/ajax/'+encodeURIComponent(mail()),{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},signal:ctl.signal,
  body:JSON.stringify({name:d.name,email:d.email,project_type:d.type,budget:d.budget,message:d.body,_subject:'New project enquiry: '+d.type,_template:'table',_captcha:'false',_honey:''})})
 .then(function(r){clearTimeout(t);return r.json().catch(function(){return{}}).then(function(j){
   var ok=r.status===200&&String(j.success)==='true';
   if(ok&&/activat/i.test(j.message||'')){var e=new Error('One last step: FormSubmit just sent an activation email to '+mail()+'. Open it, click Activate, then press Send message again.');e.activation=true;throw e}
   if(!ok)throw new Error(j.message||('The form service replied with status '+r.status+'.'))})})
 .catch(function(e){clearTimeout(t);if(e.name==='AbortError')throw new Error('The request timed out.');if(e instanceof TypeError)throw new Error('Could not reach the form service. Check your internet connection.');throw e})
}
function sendPhp(d){return fetch('api.php?a=contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(r.status===200&&j.ok)return;throw new Error(j.err||'The server could not send the email.')})}).catch(function(e){if(e instanceof TypeError)throw new Error('Could not reach the server.');throw e})}
function send(url,d){
 var subject='New project enquiry: '+d.type,ctl=new AbortController(),t=setTimeout(function(){ctl.abort()},15000);
 var common={name:d.name,email:d.email,project_type:d.type,budget:d.budget,message:d.body},body,to;
 if(/^https?:\/\//i.test(url)){to=url;body=Object.assign({_replyto:d.email,_subject:subject},common)}
 else{to='https://api.web3forms.com/submit';body=Object.assign({access_key:url,subject:subject,from_name:d.name,replyto:d.email},common)}
 return fetch(to,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body),signal:ctl.signal})
 .then(function(r){clearTimeout(t);return r.json().catch(function(){return{}}).then(function(j){
   if(r.status===200&&j.success!==false&&j.ok!==false)return;
   throw new Error((j.message)||(j.errors&&j.errors[0]&&j.errors[0].message)||('The form service replied with status '+r.status+'.'))})})
 .catch(function(e){clearTimeout(t);if(e.name==='AbortError')throw new Error('The request timed out.');if(e instanceof TypeError)throw new Error('Could not reach the form service. Check your internet connection.');throw e})
}
f.addEventListener('submit',function(e){
 e.preventDefault();var bad=null;
 [].forEach.call(f.querySelectorAll('[required]'),function(el){var empty=!el.value.trim();if(empty||(el.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(el.value))){el.classList.add('bad');if(!bad)bad=el}});
 if(bad){fail(bad.type==='email'&&bad.value?'Please enter a valid email address.':'Please fill in all fields so I can reply properly.',bad);return}
 var v=new FormData(f);
 if(v.get('_gotcha')){f.hidden=true;th.hidden=false;return}
 var d={name:v.get('name').trim(),email:v.get('email').trim(),type:v.get('type'),budget:v.get('budget'),message:v.get('message').trim()};
 d.body='Name: '+d.name+'\nEmail (reply to this): '+d.email+'\nProject type: '+d.type+'\nBudget: '+d.budget+'\n\n'+d.message;
 var url=ep(),php=!url&&window.SITEMODE==='server';
 err.hidden=true;busy(true);
 /* 1) your own Formspree / Web3Forms key  2) your PHP hosting  3) FormSubmit (works on any hosting, no key) */
 var job=url?send(url,d):(php?sendPhp(d).catch(function(){return sendFS(d)}):sendFS(d));
 job.then(function(){
   if(!php)log(d,'sent');busy(false);f.reset();f.hidden=true;th.hidden=false;
 }).catch(function(x){
   if(!php)log(d,'failed');busy(false);if(x.activation){fail(x.message);return}fail('Sorry, your message could not be sent. '+String(x.message).replace(/\.?$/,'.')+' Please try again, or email me at '+mail()+'.');
 });
});
document.getElementById('again').onclick=function(){f.reset();th.hidden=true;f.hidden=false;err.hidden=true};
})();
