/* Live waitlist confirm. Injected into the homepage; polls /api/waitlist-status until SUBSCRIBED, then flips the note (works cross-device). */
(function(){
var P='\u2713 almost there \u2014 check your email to confirm your spot. no email? check your Promotions and Spam tabs';
var C='\u2713 you\u2019re in \u2014 we\u2019ll reach out when early access opens';
var RE=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
var of=document.getElementById('waitlist-form'),note=document.getElementById('form-note');
if(!of)return;
var DN=note?note.textContent:'';
var form=of.cloneNode(true);of.parentNode.replaceChild(form,of);
var btn=form.querySelector('button[type="submit"]');
function say(m,s){if(!note)return;note.textContent=m;note.classList.remove('is-ok','is-err');if(s)note.classList.add('is-'+s);}
function ge(){try{return localStorage.getItem('legit_email')||'';}catch(e){return '';}}
var stopAt=0,timer=null,bc=null,done=false;
function stop(){if(timer){clearTimeout(timer);timer=null;}try{if(bc){bc.close();bc=null;}}catch(e){}}
function mark(){if(done)return;done=true;say(C,'ok');if(btn){btn.disabled=true;btn.textContent='You\u2019re in \u2713';}stop();}
function poll(){timer=null;if(done)return;var em=ge();if(em){fetch('/api/waitlist-status?email='+encodeURIComponent(em)+'&_='+Date.now(),{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(d){if(d&&String(d.status||'').toUpperCase()==='SUBSCRIBED')mark();}).catch(function(){});}if(!done&&Date.now()<stopAt)timer=setTimeout(poll,5000);}
function watch(){stop();done=false;stopAt=Date.now()+600000;try{bc=new BroadcastChannel('legit');bc.onmessage=function(ev){if(ev&&ev.data==='confirmed')mark();};}catch(e){bc=null;}window.addEventListener('storage',function(ev){if(ev&&ev.key==='legit_confirmed'&&ev.newValue)mark();});try{if(localStorage.getItem('legit_confirmed')){mark();return;}}catch(e){}poll();}
form.addEventListener('submit',function(e){e.preventDefault();var lb=btn?btn.textContent:'';var em=((form.elements.email&&form.elements.email.value)||'').trim();if(!RE.test(em)){say('that email doesn\u2019t look right \u2014 check it and try again','err');return;}if(form.elements.company&&form.elements.company.value){say(P,'ok');form.reset();return;}if(btn){btn.disabled=true;btn.textContent='Adding\u2026';}say(DN);fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:em})}).then(function(res){if(!res.ok)throw new Error('bad');try{localStorage.setItem('legit_email',em);}catch(e){}try{localStorage.removeItem('legit_confirmed');}catch(e){}form.reset();say(P,'ok');if(btn){btn.disabled=false;btn.textContent='Check your email';}watch();}).catch(function(){say('something broke on our end \u2014 try again in a moment','err');if(btn){btn.disabled=false;btn.textContent=lb;}});});
if(ge()){try{if(localStorage.getItem('legit_confirmed'))mark();else watch();}catch(e){watch();}}
})();
