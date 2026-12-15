/* Cai's "Choose User" screen, shared by Purr OS and about_me.
   Its own look (a neutral dark grey studio), so it doesn't belong to either site's theme.
   Both sites load this one file, so they always behave the same.
   CaiChooser.open({here:'caios'|'ps4'|'aboutme'|'term', base:'path to the folder holding snd/', fadeStartup:bool, onEnter(skipped){...}}) */
(function(){
'use strict';
var USERS=[
 {id:'caios',name:'Purr OS',sub:'Console menu',href:'https://caii26.github.io/purr-os/?ui=xmb',d:'A PS3-style console menu with flowing waves, music, trophies and little games.',tags:['music','trophies','games','photos']},
 {id:'ps4',name:'PawStation4',sub:'Home screen',href:'https://caii26.github.io/purr-os/?ui=ps4',d:'A PS4-style home screen with big tiles, from the same Purr OS world.',tags:['tiles','music','trophies']},
 {id:'aboutme',name:'about_me',sub:'Desktop',href:'https://caii26.github.io/',d:'A Win95 goth desktop: windows, a start menu, links and Pigeon.exe.',tags:['links','windows','retro']},
 {id:'term',name:'Terminal',sub:'Riced Linux',href:'https://caii26.github.io/purr-os/term.html',d:'A riced CachyOS desktop. Type commands, ssh into the servers, play with btop and the toys.',tags:['commands','servers','toys']}
];
/* the first time the screen opens on a page it is the entrance, so nothing is "here" yet.
   later opens (Switch user from inside a UI) mark the UI you came from. */
var opened=false;
var ICON="data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3c42"/><stop offset="1" stop-color="#17181b"/></linearGradient></defs><rect width="32" height="32" rx="8" fill="url(#g)"/><rect x="6" y="6" width="9" height="9" rx="2.5" fill="#fff"/><rect x="17" y="6" width="9" height="9" rx="2.5" fill="#fff" opacity=".38"/><rect x="6" y="17" width="9" height="9" rx="2.5" fill="#fff" opacity=".38"/><rect x="17" y="17" width="9" height="9" rx="2.5" fill="#fff" opacity=".38"/></svg>');
function tab(on){
 var l=document.querySelector('link[rel~="icon"]');
 if(on){tab.t=document.title;tab.h=l?l.getAttribute('href'):null;document.title='Choose Website UI';if(!l){l=document.createElement('link');l.rel='icon';document.head.appendChild(l);tab.made=true}l.setAttribute('href',ICON)}
 else if(tab.t!=null){document.title=tab.t;if(l){if(tab.made){l.remove();tab.made=false}else if(tab.h!=null)l.setAttribute('href',tab.h)}tab.t=null}
}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
var F='"M PLUS Rounded 1c",system-ui,sans-serif';
var CSS='\
#cc{position:fixed;inset:0;z-index:2147483000;color:#eef0ff;font:16px/1.4 '+F+';user-select:none;-webkit-user-select:none;overflow:hidden;background:#1a1c20;transition:opacity .9s,filter .9s;perspective:1200px}\
#cc.out{opacity:0;filter:blur(6px);pointer-events:none}\
#cc,#cc *{cursor:default!important}#cc .cc-u,#cc .cc-u *,#cc .cc-mem,#cc .cc-mem *{cursor:pointer!important}\
#cc canvas{position:absolute;inset:0;width:100%;height:100%}\
#cc .cc-q{position:absolute;left:0;right:0;top:15%;text-align:center;font-size:clamp(26px,3.6vw,38px);font-weight:300;letter-spacing:.01em;opacity:0;transition:opacity .6s .3s}\
#cc .cc-q small{display:block;font-size:14px;letter-spacing:.06em;opacity:.5;margin-top:8px;font-weight:400}\
#cc.sel .cc-q{opacity:1}\
#cc .cc-brand{position:absolute;top:20px;left:26px;font-size:13px;letter-spacing:.08em;opacity:.55;display:flex;align-items:center;gap:8px}\
#cc .cc-brand i{width:7px;height:7px;border-radius:50%;background:#9be7c4;box-shadow:0 0 10px #9be7c4;animation:ccpulse 2.6s ease-in-out infinite}\
#cc .cc-info{position:absolute;left:50%;top:83%;translate:-50% 0;width:min(560px,90vw);text-align:center;opacity:0;transition:opacity .6s .5s}\
#cc.sel .cc-info{opacity:1}\
#cc .cc-d{font-size:15px;opacity:.78;min-height:2.6em;transition:opacity .25s,transform .25s}\
#cc .cc-d.swap{opacity:0;transform:translateY(6px)}\
#cc .cc-tags{display:flex;gap:6px;justify-content:center;margin-top:8px;flex-wrap:wrap}\
#cc .cc-tags span{font-size:11.5px;padding:2px 10px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);opacity:.85}\
#cc .cc-mem{display:inline-flex;align-items:center;gap:10px;margin-top:16px;font-size:13px;opacity:.6;cursor:pointer;background:none;border:0;color:inherit;font-family:inherit;padding:4px 8px;border-radius:999px;transition:opacity .2s}\
#cc .cc-mem:hover,#cc .cc-mem.on{opacity:.95}\
#cc .cc-mem i{position:relative;width:30px;height:17px;border-radius:999px;background:rgba(255,255,255,.14);transition:background .25s}\
#cc .cc-mem i::after{content:"";position:absolute;left:2px;top:2px;width:13px;height:13px;border-radius:50%;background:#fff;transition:transform .25s cubic-bezier(.2,1.3,.4,1)}\
#cc .cc-mem.on i{background:#9be7c4}#cc .cc-mem.on i::after{transform:translateX(13px)}\
#cc .cc-last{display:inline-block;margin-top:6px;font-size:11px;padding:2px 9px;border-radius:999px;opacity:.75;border:1px dashed rgba(200,210,255,.35)}\
#cc .cc-row{position:absolute;left:0;right:0;top:52%;translate:0 -50%;display:flex;justify-content:center;align-items:center;gap:clamp(22px,5vw,64px);opacity:0;pointer-events:none;transform-style:preserve-3d}\
#cc.sel .cc-row{opacity:1;pointer-events:auto}\
#cc .cc-u{display:flex;flex-direction:column;align-items:center;gap:16px;text-decoration:none;color:inherit;cursor:pointer;background:none;border:0;padding:0;font:inherit;transform-style:preserve-3d}\
#cc .cc-u:focus,#cc:focus{outline:none}\
#cc.sel .cc-u{animation:ccin .8s cubic-bezier(.2,1.2,.35,1) both}\
#cc .cc-c{--rx:0deg;--ry:0deg;width:clamp(130px,19vw,196px);aspect-ratio:3/4;border-radius:22px;position:relative;overflow:hidden;background:#0c0f1c;border:1px solid rgba(200,210,255,.25);box-shadow:0 18px 40px rgba(0,0,0,.6);transform:rotateX(var(--rx)) rotateY(var(--ry)) scale(.88);transition:transform .45s cubic-bezier(.2,.8,.2,1),box-shadow .45s,filter .45s;filter:saturate(.5) brightness(.6);-webkit-box-reflect:below 14px linear-gradient(transparent 70%,rgba(255,255,255,.16))}\
#cc .cc-c svg,#cc .cc-c img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\
#cc .cc-c::after{content:"";position:absolute;inset:0;background:linear-gradient(120deg,transparent 35%,rgba(255,255,255,.22) 48%,transparent 60%);background-size:250% 100%;background-position:120% 0;transition:background-position .9s}\
#cc .cc-u.on .cc-c{transform:rotateX(var(--rx)) rotateY(var(--ry)) translateY(-14px) scale(1.06);filter:none;box-shadow:0 26px 50px rgba(0,0,0,.65),0 0 0 2px rgba(220,228,255,.75),0 0 46px rgba(255,255,255,.3)}\
#cc .cc-u.on .cc-c::after{background-position:-40% 0}\
#cc .cc-n{text-align:center;opacity:.45;transition:opacity .3s}\
#cc .cc-n b{display:block;font-weight:500;font-size:19px}\
#cc .cc-n small{display:block;font-size:13px;opacity:.75}\
#cc .cc-u.on .cc-n{opacity:1}\
#cc .cc-here{display:inline-block;margin-top:6px;font-size:11px;padding:2px 9px;border-radius:999px;background:rgba(200,210,255,.14);border:1px solid rgba(200,210,255,.3)}\
#cc .cc-spot{position:absolute;left:50%;top:50%;width:520px;height:520px;translate:-50% -50%;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.11),transparent 62%);pointer-events:none;opacity:0;transition:left .5s cubic-bezier(.2,.8,.2,1),opacity .6s}\
#cc.sel .cc-spot{opacity:1}\
#cc .cc-clock{position:absolute;top:20px;right:26px;font-size:16px;font-weight:300;opacity:.8;letter-spacing:.03em}\
#cc .cc-hint{position:absolute;left:26px;bottom:20px;font-size:13px;opacity:.55;display:flex;gap:14px;flex-wrap:wrap}\
#cc .cc-hint kbd{font:inherit;border:1px solid rgba(200,210,255,.4);border-radius:6px;padding:0 6px;margin-right:4px}\
@keyframes ccpulse{50%{opacity:.2}}\
@keyframes ccletter{from{opacity:0;transform:translateY(18px)}}\
@keyframes ccshine{50%{text-shadow:0 0 28px rgba(255,220,200,.8),0 0 60px rgba(255,200,180,.35)}}\
@keyframes ccrise{from{opacity:0;translate:0 14px;filter:blur(6px)}}\
@keyframes ccin{from{opacity:0;translate:0 40px}}\
@media (prefers-reduced-motion:reduce){#cc *{animation:none!important;transition:none!important}}\
@media (max-width:700px){#cc .cc-row{top:46%;flex-wrap:wrap;gap:18px 16px;padding:0 6vw}#cc .cc-c{width:34vw;-webkit-box-reflect:unset}#cc .cc-n b{font-size:15px}#cc .cc-n small{display:none}#cc .cc-q{top:7%}#cc .cc-hint{display:none}#cc .cc-info{top:auto;bottom:4%}#cc .cc-d{font-size:13.5px}#cc .cc-brand{display:none}#cc .cc-spot{display:none}}';

var ART={
 term:'<svg viewBox="0 0 150 200" preserveAspectRatio="xMidYMid slice" style="z-index:1"><rect x="14" y="10" width="122" height="12" rx="6" fill="rgba(28,30,48,.55)" stroke="rgba(255,255,255,.25)"/><circle cx="22" cy="16" r="2.5" fill="#b9aef5"/><circle cx="30" cy="16" r="2" fill="#a3a0c2"/><circle cx="37" cy="16" r="2" fill="#a3a0c2"/><rect x="14" y="30" width="122" height="104" rx="10" fill="rgba(28,30,48,.6)" stroke="rgba(255,255,255,.28)"/><circle cx="23" cy="39" r="2.6" fill="#f597a8"/><circle cx="31" cy="39" r="2.6" fill="#f8cba6"/><circle cx="39" cy="39" r="2.6" fill="#a8e6cf"/><rect x="22" y="50" width="22" height="8" rx="2" fill="#f6b6cb"/><rect x="46" y="50" width="30" height="8" fill="#b9aef5"/><text x="22" y="72" font-family="monospace" font-size="8" fill="#a8e6cf">❯</text><text x="31" y="72" font-family="monospace" font-size="8" fill="#ebe7f7">fastfetch</text><rect x="22" y="80" width="26" height="26" rx="5" fill="#f8cba6" opacity=".85"/><g fill="#ebe7f7" opacity=".75"><rect x="54" y="81" width="40" height="3" rx="1.5"/><rect x="54" y="88" width="60" height="3" rx="1.5"/><rect x="54" y="95" width="50" height="3" rx="1.5"/><rect x="54" y="102" width="56" height="3" rx="1.5"/></g><text x="22" y="124" font-family="monospace" font-size="8" fill="#a8e6cf">❯</text><rect x="31" y="117" width="5" height="9" fill="#f6b6cb"/><rect x="14" y="142" width="122" height="46" rx="10" fill="rgba(28,30,48,.55)" stroke="rgba(255,255,255,.25)"/><g fill="#f6b6cb"><rect x="24" y="172" width="7" height="8" rx="2"/><rect x="34" y="166" width="7" height="14" rx="2"/><rect x="44" y="158" width="7" height="22" rx="2"/><rect x="54" y="150" width="7" height="30" rx="2"/><rect x="64" y="156" width="7" height="24" rx="2"/><rect x="74" y="150" width="7" height="30" rx="2"/><rect x="84" y="158" width="7" height="22" rx="2"/><rect x="94" y="166" width="7" height="14" rx="2"/><rect x="104" y="172" width="7" height="8" rx="2"/><rect x="114" y="168" width="7" height="12" rx="2"/><rect x="124" y="174" width="7" height="6" rx="2"/></g></svg>',
ps4:'<svg viewBox="0 0 150 200" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ccP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a6cc0"/><stop offset=".6" stop-color="#0c2a5c"/><stop offset="1" stop-color="#030a1c"/></linearGradient></defs><rect width="150" height="200" fill="url(#ccP)"/>'+
  '<g fill="none" stroke="#fff" stroke-linecap="round"><path d="M-5 170 C40 150,80 140,155 112" stroke-width="1.6" opacity=".7"/><path d="M-5 176 C42 158,82 150,155 120" opacity=".35"/><path d="M-5 182 C44 166,84 160,155 128" opacity=".2"/></g>'+
  '<g fill="#fff" opacity=".6"><circle cx="38" cy="26" r="3"/><circle cx="52" cy="26" r="3"/><circle cx="66" cy="26" r="3"/><circle cx="80" cy="26" r="3"/><circle cx="94" cy="26" r="3"/><circle cx="108" cy="26" r="3"/></g>'+
  '<rect x="14" y="56" width="44" height="44" rx="2" fill="#e86fa0" stroke="#fff" stroke-width="2"/><rect x="62" y="68" width="32" height="32" rx="2" fill="#6a4cc0"/><rect x="98" y="68" width="32" height="32" rx="2" fill="#2fa090"/><rect x="134" y="68" width="32" height="32" rx="2" fill="#c08a30"/>'+
  '<rect x="14" y="108" width="40" height="5" rx="2" fill="#fff" opacity=".9"/><rect x="14" y="120" width="44" height="11" rx="1.5" fill="#fff"/>'+
  '<circle cx="120" cy="150" r="1.2" fill="#fff"/><circle cx="30" cy="160" r="1" fill="#fff" opacity=".7"/><circle cx="90" cy="44" r=".9" fill="#fff" opacity=".6"/></svg>',
 caios:'<svg viewBox="0 0 150 200" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ccA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#525d76"/><stop offset=".6" stop-color="#1c212d"/><stop offset="1" stop-color="#090b10"/></linearGradient></defs><rect width="150" height="200" fill="url(#ccA)"/>'+
  '<g fill="none" stroke="#fff" stroke-linecap="round"><path d="M-5 138 C30 112,58 112,82 130 S128 150,155 126" stroke-width="2" opacity=".9"/><path d="M-5 144 C32 122,60 124,84 136 S130 154,155 134" opacity=".45"/><path d="M-5 150 C34 132,62 134,86 142 S132 158,155 142" opacity=".25"/></g>'+
  '<g fill="none" stroke="#fff" stroke-width="1.6" opacity=".55"><circle cx="22" cy="58" r="6"/><rect x="44" y="52" width="12" height="12" rx="3"/><circle cx="110" cy="58" r="6"/><path d="M128 52l4 6-4 6"/></g>'+
  '<g fill="none" stroke="#fff" stroke-width="2"><rect x="68" y="48" width="18" height="18" rx="4"/></g><rect x="70" y="74" width="40" height="4" rx="2" fill="#fff" opacity=".85"/><rect x="70" y="82" width="28" height="3" rx="1.5" fill="#fff" opacity=".45"/>'+
  '<rect x="70" y="94" width="34" height="3" rx="1.5" fill="#fff" opacity=".35"/><rect x="70" y="104" width="24" height="3" rx="1.5" fill="#fff" opacity=".3"/><circle cx="120" cy="24" r="1.3" fill="#fff"/><circle cx="40" cy="20" r="1" fill="#fff" opacity=".7"/><circle cx="90" cy="34" r=".9" fill="#fff" opacity=".6"/></svg>',
 aboutme:'<svg viewBox="0 0 150 200" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges"><rect width="150" height="200" fill="#120819"/>'+
  '<g fill="#3a2248"><rect x="10" y="14" width="14" height="14"/><rect x="10" y="40" width="14" height="14"/><rect x="10" y="66" width="14" height="14"/></g>'+
  '<rect x="34" y="30" width="104" height="128" fill="#c0c0c0"/><rect x="36" y="32" width="100" height="12" fill="#6a1f8a"/><rect x="126" y="34" width="8" height="8" fill="#c0c0c0"/>'+
  '<rect x="40" y="48" width="92" height="104" fill="#1b0f24"/><rect x="46" y="56" width="30" height="30" fill="#2d1a3a"/><path d="M58 60h5v8h9v5h-9v11h-5V73h-9v-5h9z" fill="#e58ad6"/>'+
  '<rect x="82" y="60" width="40" height="5" fill="#ece0ef"/><rect x="82" y="70" width="28" height="4" fill="#9b4dff"/>'+
  '<rect x="46" y="96" width="80" height="12" fill="#2d1a3a"/><rect x="46" y="112" width="80" height="12" fill="#2d1a3a"/><rect x="46" y="128" width="80" height="12" fill="#2d1a3a"/>'+
  '<rect x="0" y="186" width="150" height="14" fill="#c0c0c0"/><rect x="3" y="188" width="28" height="10" fill="#9b4dff"/></svg>'
};

var st=null;
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- sound ---- */
function initAudio(base){
 var A={ctx:null,buf:{},cur:null};
 try{A.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
 ['nav','pop'].forEach(function(n){
  fetch(base+'snd/'+n+'.mp3').then(function(r){return r.arrayBuffer()}).then(function(b){return A.ctx&&A.ctx.decodeAudioData(b)}).then(function(b){if(b)A.buf[n]=b}).catch(function(){});
 });
 A.play=function(n,keep){
  if(!A.ctx||!A.buf[n])return;
  if(A.ctx.state==='suspended')A.ctx.resume().catch(function(){});
  var s=A.ctx.createBufferSource(),g=A.ctx.createGain(),v=1;try{var q=localStorage.getItem('caiVol');if(q!==null)v=+q}catch(e){}g.gain.value=v;s.buffer=A.buf[n];s.connect(g);g.connect(A.ctx.destination);s.start();
  if(keep)A.cur={s:s,g:g};
 };
 A.fade=function(){if(A.cur&&A.ctx){var t=A.ctx.currentTime;A.cur.g.gain.setValueAtTime(A.cur.g.gain.value,t);A.cur.g.gain.linearRampToValueAtTime(0,t+1.2)}};
 A.wake=function(){if(A.ctx&&A.ctx.state==='suspended')A.ctx.resume().catch(function(){})};
 return A;
}
function muted(){try{return localStorage.getItem('caiSfx')==='0'}catch(e){return false}}

/* ---- neutral studio: dark grey backdrop, soft breathing light, fine grain ---- */
function sky(cv){
 var cx=cv.getContext('2d'),W=0,H=0,run=true,grain=null;
 function size(){var d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
 size();addEventListener('resize',size);
 (function(){var n=document.createElement('canvas');n.width=n.height=160;var c=n.getContext('2d'),im=c.createImageData(160,160);
  for(var i=0;i<im.data.length;i+=4){var v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=10}c.putImageData(im,0,0);grain=cx.createPattern(n,'repeat')})();
 function f(now){
  if(!run)return;
  var t=reduce?0:now/1000,M=Math.max(W,H);
  var g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#232427');g.addColorStop(.6,'#18191b');g.addColorStop(1,'#0f1011');
  cx.fillStyle=g;cx.fillRect(0,0,W,H);
  /* one big soft key light from above, slowly breathing and swaying */
  var kx=W*(.5+Math.sin(t*.12)*.06),ky=H*(.48+Math.sin(t*.09)*.03),kr=M*(.55+.04*Math.sin(t*.25));
  var k=cx.createRadialGradient(kx,ky,0,kx,ky,kr);k.addColorStop(0,'rgba(255,255,255,.085)');k.addColorStop(.5,'rgba(255,255,255,.03)');k.addColorStop(1,'rgba(255,255,255,0)');
  cx.fillStyle=k;cx.fillRect(0,0,W,H);
  /* a faint rim light from the top left */
  var r=cx.createRadialGradient(W*.08,-H*.1,0,W*.08,-H*.1,M*.6);r.addColorStop(0,'rgba(255,255,255,.05)');r.addColorStop(1,'rgba(255,255,255,0)');
  cx.fillStyle=r;cx.fillRect(0,0,W,H);
  var vg=cx.createRadialGradient(W/2,H*.5,M*.28,W/2,H*.5,M*.78);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');cx.fillStyle=vg;cx.fillRect(0,0,W,H);
  if(grain){cx.fillStyle=grain;cx.fillRect(0,0,W,H)}
  requestAnimationFrame(f);
 }
 requestAnimationFrame(f);
 return function(){run=false;removeEventListener('resize',size)};
}

/* ---- open ---- */
function open(o){
 if(st)return;
 o=o||{};var here=o.here||'caios',base=o.base||'';
 var landing=o.landing!=null?o.landing:!opened;opened=true;
 /* came here by picking this site on the other one: skip straight in */
 try{if(sessionStorage.getItem('caiPick')===here){sessionStorage.removeItem('caiPick');if(o.onEnter)o.onEnter(true);return}}catch(e){}
 /* "always open this one": only the main address follows it, so direct links still work. add ?choose to see this screen anyway */
 var auto=ls('caiAuto');
 if(landing&&auto&&here==='aboutme'&&!/[?&]choose\b/.test(location.search)){var au=USERS.filter(function(u){return u.id===auto})[0];
  if(au){if(au.id===here){if(o.onEnter)o.onEnter(true);return}try{sessionStorage.setItem('caiPick',au.id)}catch(e){}location.replace(au.href);return}}
 if(!document.getElementById('cc-css')){
  var s=el('style');s.id='cc-css';s.textContent=CSS;document.head.appendChild(s);
  if(!document.querySelector('link[href*="M+PLUS+Rounded"]')){var l=el('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@300;400;500;800&display=swap';document.head.appendChild(l)}
 }
 var root=el('div');root.id='cc';root.setAttribute('role','dialog');root.setAttribute('aria-label','Choose Website UI');
 var cv=el('canvas');root.appendChild(cv);root.appendChild(el('div','cc-spot'));
 
 root.appendChild(el('div','cc-q','Choose Website UI'));
 var row=el('div','cc-row');
 USERS.forEach(function(u,i){
  var a=el(u.id===here?'button':'a','cc-u');
  if(u.id!==here)a.href=u.href;else a.type='button';
  a.style.animationDelay=(i*.14)+'s';a.dataset.i=i;
  var card=el('div','cc-c',ART[u.id]);
  if(u.id==='term'){card.style.background='#2a2d40 url('+base+'wall/blossom.jpg) 62% center/cover'}
  if(u.id==='aboutme'){var img=new Image();img.alt='';img.style.cssText='width:44%;height:auto;inset:auto;left:28%;top:30%;border:2px solid #6a1f8a;aspect-ratio:1';img.onload=function(){card.appendChild(img)};img.src='https://caii26.github.io/pfp.png'}
  a.appendChild(card);
  var last=ls('caiLast');
  a.appendChild(el('div','cc-n','<b></b><small></small>'+(!landing&&u.id===here?'<span class="cc-here">You are here</span>':landing&&u.id===last?'<span class="cc-last">Last time</span>':'')));
  a.querySelector('small').textContent=u.sub;
  a.querySelector('b').textContent=u.name;
  row.appendChild(a);
 });
 root.appendChild(row);
 var clock=el('div','cc-clock');root.appendChild(clock);
 var info=el('div','cc-info','<div class="cc-d"></div><div class="cc-tags"></div><button class="cc-mem" type="button"><i></i><span>Always open this one</span></button>');root.appendChild(info);
 var mem=info.querySelector('.cc-mem'),dEl=info.querySelector('.cc-d'),tEl=info.querySelector('.cc-tags'),memOn=!!ls('caiAuto');
 root.appendChild(el('div','cc-hint','<span><kbd>← →</kbd>choose</span><span><kbd>Enter</kbd>or <kbd>A</kbd> sign in</span>'));
 
 document.body.appendChild(root);tab(true);
 /* take focus off whatever the page focused (e.g. its own enter button) so keys only drive this screen */
 try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}catch(e){}
 root.tabIndex=-1;root.focus({preventScroll:true});
 var stopSky=sky(cv),A=initAudio(base),spot=root.querySelector('.cc-spot');
 root.classList.add('sel');
 var start=landing?Math.max(0,USERS.findIndex(function(u){return u.id===(ls('caiLast')||'caios')})):USERS.findIndex(function(u){return u.id===here});
 st={root:root,stage:'sel',i:start,held:{},timer:null,shown:-1};
 function tick(){var d=new Date();clock.textContent=d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+'  ·  '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}
 tick();var ct=setInterval(tick,1000);
 var us=[].slice.call(row.children);
 function mark(){us.forEach(function(u,k){u.classList.toggle('on',k===st.i)});
  if(st.shown!==st.i){var u=USERS[st.i],first=st.shown<0;st.shown=st.i;var put=function(){dEl.textContent=u.d;tEl.innerHTML=u.tags.map(function(t){return '<span>'+t+'</span>'}).join('');dEl.classList.remove('swap')};if(first)put();else{dEl.classList.add('swap');setTimeout(put,160)}
   mem.classList.toggle('on',memOn&&ls('caiAuto')===u.id);mem.querySelector('span').textContent=memOn&&ls('caiAuto')===u.id?'Always opens '+u.name:'Always open this one'}
  var r=us[st.i].querySelector('.cc-c').getBoundingClientRect();if(r.width)spot.style.left=(r.left+r.width/2)+'px'}
 mark();
 function sfx(n,keep){if(!muted())A.play(n,keep)}
 setTimeout(function(){us[st.i].focus({preventScroll:true});mark()},60);setTimeout(mark,900);
 function move(d){if(st.stage!=='sel')return;var n=Math.max(0,Math.min(us.length-1,st.i+d));if(n!==st.i){st.i=n;mark();sfx('nav');us[n].focus({preventScroll:true})}}
 function pick(k){
  if(st.stage!=='sel')return;if(k!=null&&k!==st.i){st.i=k;mark()}
  var u=USERS[st.i];sfx('pop');st.stage='done';ls('caiLast',u.id);
  if(u.id===here){
   if(o.fadeStartup)A.fade();
   root.classList.add('out');close(900);if(o.onEnter)o.onEnter(false);
  }else{
   try{sessionStorage.setItem('caiPick',u.id)}catch(e){}
   setTimeout(function(){us[st?st.i:0].click()},260);
  }
 }
 function close(delay){tab(false);setTimeout(function(){stopSky();clearInterval(ct);removeEventListener('keydown',key,true);removeEventListener('resize',mark);root.remove();st=null},delay||0)}
 function key(e){
  if(!st)return;e.stopPropagation();
  A.wake();
  if(e.key==='ArrowLeft'||e.key==='ArrowUp'){move(-1);e.preventDefault()}
  else if(e.key==='ArrowRight'||e.key==='ArrowDown'){move(1);e.preventDefault()}
  else if(e.key==='Enter'||e.key===' '){pick();e.preventDefault()}
 }
 addEventListener('keydown',key,true);addEventListener('resize',mark);
 mem.addEventListener('click',function(e){e.stopPropagation();var u=USERS[st.i];
  if(memOn&&ls('caiAuto')===u.id){memOn=false;ls('caiAuto',null)}else{memOn=true;ls('caiAuto',u.id)}st.shown=-2;mark();sfx('nav')});
 root.addEventListener('click',function(e){
  A.wake();
  var u=e.target.closest('.cc-u');
  if(!u)return;
  if(st.stage==='done'&&u.tagName==='A')return;
  e.preventDefault();pick(+u.dataset.i);
 });
 /* cards lean towards the pointer */
 row.addEventListener('pointermove',function(e){
  var u=e.target.closest('.cc-u');if(!u||st.stage!=='sel')return;
  if(+u.dataset.i!==st.i){st.i=+u.dataset.i;mark();sfx('nav')}
  var c=u.querySelector('.cc-c'),r=c.getBoundingClientRect();
  c.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*16+'deg');c.style.setProperty('--rx',(.5-(e.clientY-r.top)/r.height)*12+'deg');
 });
 row.addEventListener('pointerleave',function(){us.forEach(function(u){var c=u.querySelector('.cc-c');c.style.setProperty('--rx','0deg');c.style.setProperty('--ry','0deg')})});
 /* controller */
 (function pad(){
  if(!st)return;
  var ps=navigator.getGamepads?navigator.getGamepads():[],g=null;for(var k=0;k<ps.length;k++)if(ps[k]){g=ps[k];break}
  if(g){
   var b=function(n){return g.buttons[n]&&g.buttons[n].pressed},ax=g.axes[0]||0;
   var l=b(14)||ax<-.55,r=b(15)||ax>.55,a=b(0)||b(9);
   if(l&&!st.held.l)move(-1);if(r&&!st.held.r)move(1);
   if(a&&!st.held.a)pick()
   st.held={l:l,r:r,a:a};
  }
  requestAnimationFrame(pad);
 })();
 /* a real anchor click is what leaves for the other site; let it through once the pop has played */
 us.forEach(function(u){if(u.tagName==='A')u.addEventListener('click',function(e){if(st&&st.stage!=='done')e.preventDefault()})});
}
window.CaiChooser={open:open,users:USERS};
})();
