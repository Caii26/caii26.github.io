/* Purr OS apps: everything brought over from about_me, rebuilt for the console menu.
   Each app draws into the info panel: CaiApps.<name>(el, ctx) and returns a clean-up function.
   ctx = { sfx(name), audio() -> AudioContext, out() -> output node, award(id), toast(o) } */
(function(){
'use strict';
var CSS='\
.ap{display:flex;flex-direction:column;gap:12px}\
.ap .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}\
.ap .chip{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.28);color:inherit;font:inherit;font-size:14px;cursor:pointer}\
.ap .chip:hover,.ap .chip:focus-visible,.ap .chip.on{background:rgba(255,255,255,.24)}\
.ap .chip:disabled{opacity:.5;cursor:default}\
.ap .count{font-variant-numeric:tabular-nums;font-size:22px;font-weight:800;min-width:3ch;text-align:center;text-shadow:0 0 12px rgba(255,255,255,.4)}\
.ap .msg{font-size:14px;opacity:.85;min-height:1.4em;margin:0}\
.ap .small{font-size:13px;opacity:.6;margin:0}\
.ap input,.ap textarea,.ap select{font:inherit;font-size:16px;color:#fff;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:10px 12px;width:100%}\
.ap select option{color:#000}\
.ap input:focus,.ap textarea:focus,.ap select:focus{outline:2px solid rgba(255,255,255,.7);outline-offset:1px}\
.ap label{font-size:13px;opacity:.75;margin-bottom:-6px}\
.ap .bad-in{border-color:#ff8fa3;box-shadow:0 0 0 1px #ff8fa3}\
/* profile */\
.pf{display:flex;gap:18px;align-items:center}\
.pf .pw{position:relative;flex:none;margin-top:16px}\
.pf .pic{width:104px;height:104px;border-radius:22px;object-fit:cover;border:1px solid rgba(255,255,255,.35);box-shadow:0 8px 24px rgba(0,0,0,.5);background:#1a1220;display:block}\
.pf .halo{position:absolute;left:50%;top:-16px;translate:-50% 0;filter:drop-shadow(0 0 5px rgba(255,255,255,.8));animation:apfloat 3s ease-in-out infinite}\
.pf .horns{position:absolute;left:50%;top:-24px;translate:-50% 0;width:120px;filter:drop-shadow(0 0 4px rgba(200,150,255,.6))}\
.pf h3{margin:0;font-size:30px;font-weight:800;line-height:1.05}\
.pf .st{font-size:14px;opacity:.8;margin:4px 0 0}\
.bio{font-size:17px;min-height:1.5em}\
.bio .caret{animation:apblink 1s steps(2) infinite}\
@keyframes apfloat{50%{translate:-50% -3px}}\
@keyframes apblink{50%{opacity:0}}\
/* sweeper */\
.gsw{display:grid;grid-template-columns:repeat(9,minmax(0,1fr));gap:4px;width:min(100%,360px)}\
.gsw button{aspect-ratio:1;border-radius:8px;border:1px solid rgba(255,255,255,.22);background:linear-gradient(160deg,rgba(255,255,255,.22),rgba(255,255,255,.06));color:inherit;font:inherit;font-weight:800;font-size:15px;cursor:pointer;display:grid;place-items:center;padding:0}\
.gsw button:hover{background:rgba(255,255,255,.28)}\
.gsw button.open{background:rgba(0,0,0,.35);border-color:rgba(255,255,255,.08);cursor:default}\
.gsw button.boom{background:rgba(255,90,120,.45)}\
.gsw .n1{color:#9fd3ff}.gsw .n2{color:#a6f0b5}.gsw .n3{color:#ffb3c6}.gsw .n4{color:#d9b8ff}.gsw .n5{color:#ffd59a}.gsw .n6,.gsw .n7,.gsw .n8{color:#fff}\
/* typer */\
.ty{font-size:19px;line-height:1.8;padding:12px 14px;border-radius:14px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12);min-height:4.2em}\
.ty .w{opacity:.55}.ty .cur{opacity:1;text-decoration:underline;text-underline-offset:5px}.ty .ok{opacity:.9;color:#a6f0b5}.ty .bad{opacity:.9;color:#ff8fa3;text-decoration:line-through}\
/* omen */\
.om{align-items:center;text-align:center}\
.card{--mx:50%;--my:50%;width:170px;aspect-ratio:2/3;border-radius:16px;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:16px 10px;background:linear-gradient(160deg,#2a1d3a,#0d0914);border:1px solid rgba(255,255,255,.35);box-shadow:0 12px 30px rgba(0,0,0,.5);overflow:hidden}\
.card::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at var(--mx) var(--my),rgba(255,255,255,.28),transparent 45%),linear-gradient(115deg,transparent 30%,rgba(255,200,255,.16) 45%,rgba(160,220,255,.16) 55%,transparent 70%);mix-blend-mode:screen;pointer-events:none}\
.card .cn{font-size:14px;letter-spacing:.1em;opacity:.8}\
.card svg{width:72px;height:72px;filter:drop-shadow(0 0 8px rgba(255,180,240,.6))}\
.card .nm{font-weight:800;font-size:17px}\
.card.flip{animation:apflip .5s ease-in-out}\
@keyframes apflip{50%{transform:rotateY(90deg)}}\
/* runes */\
.rn textarea{resize:vertical;min-height:80px}\
.rn .r{font-size:22px;letter-spacing:.08em}\
/* organ */\
.og-b{position:relative;margin-top:6px}\
.og-track{position:relative;height:230px;border-radius:14px 14px 0 0;background:linear-gradient(180deg,rgba(0,0,0,.15),rgba(0,0,0,.45));overflow:hidden;display:none}\
.og-track.on{display:block}\
.og-line{position:absolute;left:0;right:0;bottom:14px;height:3px;background:#ffb3e6;box-shadow:0 0 12px #ffb3e6}\
.og-note{position:absolute;top:0;width:24px;height:14px;border-radius:5px;background:#fff;color:#111;font-size:10px;font-weight:800;display:grid;place-items:center;box-shadow:0 0 10px rgba(255,255,255,.6)}\
.og-note.black{width:18px;background:#d9b8ff}\
.og-note.hit{opacity:0;transition:opacity .2s}\
.og-note.missed{opacity:.2}\
.og-pipes{display:flex;align-items:flex-end;gap:0;height:72px;padding:0 2px}\
.og-pipes i{flex:1;margin:0 1px;border-radius:5px 5px 0 0;background:linear-gradient(180deg,rgba(255,255,255,.5),rgba(255,255,255,.12));transition:filter .1s,background .1s}\
.og-pipes i.on{background:#ffe1f4;filter:drop-shadow(0 0 8px #ffb3e6)}\
.og-keys{position:relative;height:120px;display:flex}\
.og-w{width:30px;height:120px;flex:none;border:1px solid #333;border-radius:0 0 6px 6px;background:linear-gradient(180deg,#fff,#ddd);color:#555;font:inherit;font-size:11px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px;cursor:pointer}\
.og-b2{position:absolute;top:0;width:22px;height:74px;z-index:2;border-radius:0 0 5px 5px;border:1px solid #000;background:linear-gradient(180deg,#333,#000);color:#bbb;font:inherit;font-size:10px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px;cursor:pointer}\
.og-w.on{background:#ffd6f0}.og-b2.on{background:#a56fd6}\
.og-scroll{overflow-x:auto;padding-bottom:4px}\
.og-hud{display:flex;gap:16px;font-size:14px}\
.og-j.perfect{color:#a6f0b5}.og-j.good{color:#9fd3ff}.og-j.miss{color:#ff8fa3}\
/* bin + notepad */\
.bin{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}\
.bin button{display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 8px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);color:inherit;font:inherit;font-size:12px;cursor:pointer;overflow-wrap:anywhere;text-align:center;min-height:44px}\
.bin button:hover,.bin button.on{background:rgba(255,255,255,.18)}\
.bin svg{width:30px;height:34px}\
.np{white-space:pre-wrap;font:14px/1.55 ui-monospace,Consolas,monospace;padding:14px;border-radius:14px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.12);margin:0;overflow-x:auto;user-select:text}\
/* calendar */\
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;text-align:center}\
.cal b{font-size:12px;opacity:.6;font-weight:500;padding:4px 0}\
.cal span{padding:8px 0;border-radius:10px;font-size:14px}\
.cal .td{background:rgba(255,255,255,.85);color:#111;font-weight:800}\
@media (prefers-reduced-motion:reduce){.ap *{animation:none!important}}';

function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
function inject(){if(document.getElementById('ap-css'))return;var s=document.createElement('style');s.id='ap-css';s.textContent=CSS;document.head.appendChild(s)}
function ukHour(){try{return +new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hour12:false,timeZone:'Europe/London'}).format(new Date())%24}catch(e){return new Date().getHours()}}
function todayUK(){try{return new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/London'}).format(new Date())}catch(e){return new Date().toDateString()}}
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var A={};

/* ----- status by time of day (UK time) ----- */
var STATUSES=[[0,'awake after midnight'],[5,"still hasn't slept"],[9,'running on zero sleep'],[12,'napping with the curtains shut'],[17,'finally waking up'],[21,'the night shift begins']];
A.status=function(){var h=ukHour(),t=STATUSES[0][1];STATUSES.forEach(function(s){if(h>=s[0])t=s[1]});return t};

/* ----- profile card: halo by day, horns after midnight, typewriter bio ----- */
A.profile=function(box,ctx){
 var night=ukHour()<6;
 box.appendChild(el('<div class="ap"><div class="pf"><div class="pw"><img class="pic" src="pfp.png" alt="Cai\'s profile picture">'+
  (night?'<img class="horns" src="horns.png" alt="">':'<svg class="halo" width="64" height="18" viewBox="0 0 32 9" shape-rendering="crispEdges" aria-hidden="true"><path d="M8 1h16v1h3v1h2v3h-2v1h-3v1H8V7H5V6H3V3h2V2h3z" fill="#fff"/><path d="M9 3h14v1h3v1h-3v1H9V5H6V4h3z" fill="#0b0710"/></svg>')+
  '</div><div><h3>Cai</h3><p class="st">Any · UK</p><p class="st">&gt; status: '+A.status()+'_</p></div></div>'+
  '<p class="bio" aria-label="Developer of many random things."><span></span><span class="caret" aria-hidden="true">_</span></p>'+
  '<p class="small">'+(night?'Horns come out after midnight. The halo returns at 6am.':'Halo by day. Come back after midnight.')+'</p></div>'));
 var text='Developer of many random things.',sp=box.querySelector('.bio span'),i=0,t=null;
 if(reduce)sp.textContent=text;else(function next(){if(i<=text.length){sp.textContent=text.slice(0,i++);if(i>1&&i%2)ctx.sfx('move');t=setTimeout(next,45+Math.random()*55)}})();
 return function(){clearTimeout(t)};
};

/* ----- gravesweeper ----- */
A.sweeper=function(box,ctx){
 var N=9,G=10;
 var GRAVE='<svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path d="M2 18V7a6 6 0 0 1 12 0v11z" fill="#e8dcf0"/><path d="M7 5h2v2h2v2H9v4H7V9H5V7h2z" fill="#1a1020"/></svg>';
 var FLAG='<span style="color:#ffb3e6">†</span>';
 var root=el('<div class="ap"><div class="row"><span class="count" data-l>010</span><button class="chip" data-new>† New game</button><span class="count" data-t>000</span></div>'+
  '<div class="gsw" role="grid" aria-label="Gravesweeper board"></div><div class="row"><button class="chip" data-flag aria-pressed="false">Flag mode: off</button></div>'+
  '<p class="msg" aria-live="polite">Dig up the land, avoid the graves.</p><p class="small">Right-click or flag mode to mark a grave. 10 graves.</p></div>');
 box.appendChild(root);
 var grid=root.querySelector('.gsw'),L=root.querySelector('[data-l]'),T=root.querySelector('[data-t]'),M=root.querySelector('.msg'),fb=root.querySelector('[data-flag]');
 var cells,started,over,opened,flags,timer,secs,fm=false;
 function pad(n){return('00'+Math.max(0,Math.min(999,n))).slice(-3)}
 function reset(){clearInterval(timer);secs=0;started=over=false;opened=flags=0;T.textContent='000';L.textContent=pad(G);M.textContent='Dig up the land, avoid the graves.';grid.innerHTML='';cells=[];
  for(var i=0;i<N*N;i++){var b=document.createElement('button');b.dataset.i=i;b.setAttribute('aria-label','Hidden plot');grid.appendChild(b);cells.push({el:b,g:false,o:false,f:false,n:0})}}
 function around(i){var r=Math.floor(i/N),c=i%N,o=[];for(var a=-1;a<=1;a++)for(var d=-1;d<=1;d++){if(!a&&!d)continue;var rr=r+a,cc=c+d;if(rr>=0&&rr<N&&cc>=0&&cc<N)o.push(rr*N+cc)}return o}
 function lay(safe){var keep=around(safe).concat([safe]),p=0;while(p<G){var k=Math.floor(Math.random()*N*N);if(cells[k].g||keep.indexOf(k)>-1)continue;cells[k].g=true;p++}
  cells.forEach(function(c,i){c.n=around(i).filter(function(j){return cells[j].g}).length})}
 function reveal(i){var c=cells[i];if(c.o||c.f)return;c.o=true;opened++;c.el.classList.add('open');if(c.n){c.el.textContent=c.n;c.el.classList.add('n'+c.n)}c.el.setAttribute('aria-label',c.n?c.n+' graves nearby':'Empty');if(!c.n)around(i).forEach(reveal)}
 function dig(i){if(over)return;var c=cells[i];if(c.f||c.o)return;
  if(!started){started=true;lay(i);timer=setInterval(function(){secs++;T.textContent=pad(secs)},1000)}
  if(c.g){over=true;clearInterval(timer);cells.forEach(function(x){if(x.g){x.el.innerHTML=GRAVE;x.el.classList.add('open')}});c.el.classList.add('boom');M.textContent='You disturbed the dead. Press † New game to try again.';ctx.sfx('back');return}
  reveal(i);ctx.sfx('move');
  if(opened===N*N-G){over=true;clearInterval(timer);cells.forEach(function(x){if(x.g&&!x.f)x.el.innerHTML=FLAG});L.textContent='000';M.textContent='The graveyard is safe. Cleared in '+secs+'s!';ctx.sfx('ok');ctx.award('sweeper')}}
 function flag(i){if(over)return;var c=cells[i];if(c.o)return;c.f=!c.f;flags+=c.f?1:-1;c.el.innerHTML=c.f?FLAG:'';c.el.setAttribute('aria-label',c.f?'Flagged':'Hidden plot');L.textContent=pad(G-flags);ctx.sfx('move')}
 grid.addEventListener('click',function(e){var b=e.target.closest('button');if(b)(fm?flag:dig)(+b.dataset.i)});
 grid.addEventListener('contextmenu',function(e){var b=e.target.closest('button');if(!b)return;e.preventDefault();flag(+b.dataset.i)});
 root.querySelector('[data-new]').onclick=function(){ctx.sfx('ok');reset()};
 fb.onclick=function(){fm=!fm;ctx.sfx('move');fb.textContent='Flag mode: '+(fm?'on':'off');fb.setAttribute('aria-pressed',fm);fb.classList.toggle('on',fm)};
 reset();
 return function(){clearInterval(timer)};
};

/* ----- typer ----- */
A.typer=function(box,ctx){
 var WORDS=('ghost grave candle crypt void monster coffin raven midnight shadow spider moon bat cross python script commit bug crash debug pixel server stack loop sleep coffee code deploy error haunt whisper curse spell tomb mist omen soul night dusk lantern skull rose thorn').split(' ');
 var RANKS=[[0,'Sleepwalker'],[20,'Zombie fingers'],[35,'Restless spirit'],[50,'Night owl'],[65,'Ghost-tier typist'],[80,'Demon on the keys'],[100,'Cai-level']];
 var LEN=30,list,idx,cc,wrong,left,timer,running,done;
 var root=el('<div class="ap"><div class="row"><span class="count" data-t>030</span><button class="chip" data-new>† Restart</button><span class="count" data-w>000</span><span class="small">wpm</span></div>'+
  '<p class="ty" aria-live="off"></p><label for="ty-in">Type the words, space after each one:</label><input id="ty-in" autocomplete="off" autocapitalize="off" spellcheck="false">'+
  '<p class="msg" aria-live="polite">Start typing to begin. You have 30 seconds.</p><p class="small" data-b></p></div>');
 box.appendChild(root);
 var W=root.querySelector('.ty'),inp=root.querySelector('input'),Tt=root.querySelector('[data-t]'),Ww=root.querySelector('[data-w]'),M=root.querySelector('.msg'),B=root.querySelector('[data-b]');
 function pad(n){return('00'+Math.max(0,Math.min(999,Math.round(n)))).slice(-3)}
 function best(){try{return +localStorage.getItem('typerBest')||0}catch(e){return 0}}
 function showBest(){var b=best();B.textContent=b?'Your best: '+b+' wpm':''}
 function render(){W.innerHTML='';var s=Math.max(0,idx-3);for(var i=s;i<Math.min(list.length,s+12);i++){var sp=document.createElement('span');sp.className='w'+(i===idx?' cur':'')+(list[i].s?' '+list[i].s:'');sp.textContent=list[i].w;W.appendChild(sp);W.appendChild(document.createTextNode(' '))}}
 function reset(){clearInterval(timer);running=done=false;idx=cc=wrong=0;left=LEN;list=[];for(var i=0;i<200;i++)list.push({w:WORDS[Math.floor(Math.random()*WORDS.length)],s:''});
  inp.value='';inp.disabled=false;inp.classList.remove('bad-in');Tt.textContent=pad(LEN);Ww.textContent='000';M.textContent='Start typing to begin. You have 30 seconds.';render();showBest()}
 function wpm(){return cc/5/(Math.max(LEN-left,5)/60)}
 function finish(){clearInterval(timer);running=false;done=true;inp.disabled=true;var sc=Math.round(cc/5/(LEN/60)),rk=RANKS[0][1];RANKS.forEach(function(r){if(sc>=r[0])rk=r[1]});
  Ww.textContent=pad(sc);var m=sc+' wpm, '+wrong+' mistake'+(wrong===1?'':'s')+'. Rank: '+rk+'.';
  if(sc>best()){try{localStorage.setItem('typerBest',sc)}catch(e){}m+=' New best!';ctx.sfx('ok')}else ctx.sfx('back');
  M.textContent=m;showBest();ctx.award('typer')}
 inp.addEventListener('input',function(){
  if(done)return;
  if(!running){running=true;timer=setInterval(function(){left--;Tt.textContent=pad(left);Ww.textContent=pad(wpm());if(left<=0)finish()},1000);M.textContent='Go go go…'}
  var v=inp.value;
  if(v.slice(-1)===' '){var ty=v.trim(),tg=list[idx].w;if(ty.length){if(ty===tg){list[idx].s='ok';cc+=tg.length+1;ctx.sfx('move')}else{list[idx].s='bad';wrong++}idx++}inp.value='';inp.classList.remove('bad-in');render()}
  else inp.classList.toggle('bad-in',list[idx].w.indexOf(v)!==0);
 });
 root.querySelector('[data-new]').onclick=function(){ctx.sfx('ok');reset();inp.focus()};
 reset();setTimeout(function(){inp.focus({preventScroll:true})},450);
 return function(){clearInterval(timer)};
};

/* ----- daily omen (same card for everyone on the same UK day) ----- */
A.omen=function(box,ctx){
 var ART={tower:'<path d="M8 21V8l4-5 4 5v13z"/><path d="M10 12h4M10 16h4M4 21h16"/>',moon:'<path d="M15 3a9 9 0 1 0 6 13A7 7 0 0 1 15 3z"/>',star:'<path d="M12 2l2.6 6.6L21 9l-5 4.4L17.5 21 12 17l-5.5 4L8 13.4 3 9l6.4-.4z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',skull:'<path d="M5 11a7 7 0 0 1 14 0v4h-2v4H7v-4H5z"/><circle cx="9.5" cy="11.5" r="1.5"/><circle cx="14.5" cy="11.5" r="1.5"/><path d="M11 19v-2M13 19v-2"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',wheel:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7"/>',candle:'<path d="M9 22V10h6v12z"/><path d="M12 10V7"/><path d="M12 2c2 2 2 4 0 5-2-1-2-3 0-5z"/>',cup:'<path d="M5 4h12v8a6 6 0 0 1-12 0z"/><path d="M17 6h2a2 2 0 0 1 0 6h-2M8 22h6M11 18v4"/>',key:'<circle cx="8" cy="8" r="4"/><path d="M11 11l10 10M17 17l2-2M19 19l2-2"/>'};
 var O=[['XVI','The Tower','tower','Something you built will crash today. Save often.'],['XVIII','The Moon','moon','Your best ideas will arrive after 2am. Stay awake to catch them.'],['XVII','The Star','star','A bug you\'ve been hunting will reveal itself. Be ready.'],['XIX','The Sun','sun','You will be forced outside. Bring sunglasses and regret.'],['XIII','Death','skull','An old project will die so a new one can be born.'],['II','The Seer','eye','Someone is watching your GitHub. Commit something cool.'],['X','Wheel of Fortune','wheel','Today\'s code works first try. Do not question it.'],['IX','The Hermit','candle','Close Discord. Your best work happens alone tonight.'],['VII','The Monster','cup','A cold can of Monster awaits. Fate approves.'],['IV','The Key','key','A locked door opens. Maybe check the private repos.'],['XV','The Devil','skull','You will say "one more game" and mean five.'],['XXI','The World','star','Something you made will make someone\'s day better.'],['XIV','Temperance','cup','Drink water between the Monsters. Balance.'],['0','The Fool','eye','You will start a new project instead of finishing one.'],['VI','The Lovers','moon','You\'ll fall for a new font. Commit to it.'],['XI','Strength','tower','Your PC will survive one more update. Barely.']];
 function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return Math.abs(h)}
 var cur=hash(todayUK())%O.length;
 var root=el('<div class="ap om"><p class="small">Your omen for '+todayUK()+'</p><div class="card"><span class="cn"></span><svg viewBox="0 0 24 24" fill="none" stroke="#ffb3e6" stroke-width="1.4" aria-hidden="true"></svg><span class="nm"></span></div><p class="msg" aria-live="polite"></p><button class="chip" data-again>Draw again</button><p class="small">Changes daily. Everyone gets the same card today.</p></div>');
 box.appendChild(root);
 var card=root.querySelector('.card');
 function fill(){var o=O[cur];card.querySelector('.cn').textContent=o[0];card.querySelector('.nm').textContent=o[1];card.querySelector('svg').innerHTML=ART[o[2]];root.querySelector('.msg').textContent=o[3]}
 function show(anim){if(anim&&!reduce){card.classList.remove('flip');void card.offsetWidth;card.classList.add('flip');setTimeout(fill,250)}else fill()}
 card.addEventListener('pointermove',function(e){var r=card.getBoundingClientRect();card.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%');card.style.setProperty('--my',(e.clientY-r.top)/r.height*100+'%')});
 root.querySelector('[data-again]').onclick=function(){var n;do{n=Math.floor(Math.random()*O.length)}while(n===cur);cur=n;ctx.sfx('ok');show(true)};
 show(false);ctx.award('omen');
 return function(){};
};

/* ----- runes ----- */
A.runes=function(box,ctx){
 var AB='abcdefghijklmnopqrstuvwxyz',R=['ᚨ','ᛒ','ᚲ','ᛞ','ᛖ','ᚠ','ᚷ','ᚺ','ᛁ','ᛃ','ᚴ','ᛚ','ᛗ','ᚾ','ᛟ','ᛈ','ᛩ','ᚱ','ᛊ','ᛏ','ᚢ','ᚡ','ᚹ','ᛪ','ᚤ','ᛉ'],SP='᛫',to={},fr={};
 for(var i=0;i<26;i++){to[AB[i]]=R[i];fr[R[i]]=AB[i]}
 function enc(t){return Array.from(t.toLowerCase()).map(function(c){return c===' '?SP:(to[c]||c)}).join('')}
 function dec(t){return Array.from(t).map(function(c){return c===SP?' ':(fr[c]||c)}).join('')}
 var root=el('<div class="ap rn"><label for="rn-a">Plain text</label><textarea id="rn-a" rows="3" spellcheck="false" placeholder="type something…"></textarea><label for="rn-b">Runes</label><textarea id="rn-b" class="r" rows="3" spellcheck="false" placeholder="ᚱᚢᚾᛖᛊ…"></textarea><div class="row"><button class="chip" data-copy>Copy runes</button><button class="chip" data-clear>Clear</button></div><p class="msg" aria-live="polite">Type in either box. It translates both ways.</p></div>');
 box.appendChild(root);
 var a=root.querySelector('#rn-a'),b=root.querySelector('#rn-b'),M=root.querySelector('.msg'),used=false;
 function note(){if(!used){used=true;ctx.award('runes')}}
 a.addEventListener('input',function(){b.value=enc(a.value);ctx.sfx('move');note()});
 b.addEventListener('input',function(){a.value=dec(b.value);ctx.sfx('move');note()});
 root.querySelector('[data-copy]').onclick=function(){ctx.sfx('ok');if(!b.value){M.textContent='Nothing to copy yet. Type something first.';return}
  function ok(){M.textContent='Runes copied. Paste them anywhere.'}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(b.value).then(ok,function(){b.select();M.textContent='Select the runes and copy them with Ctrl+C.'});else{b.select();M.textContent='Select the runes and copy them with Ctrl+C.'}};
 root.querySelector('[data-clear]').onclick=function(){ctx.sfx('back');a.value=b.value='';M.textContent='Type in either box. It translates both ways.';a.focus()};
 setTimeout(function(){a.focus({preventScroll:true})},450);
 return function(){};
};

/* ----- pigeon (sends through Cai's Cloudflare relay, never straight to Discord) ----- */
A.pigeon=function(box,ctx){
 var RELAY='https://website-messages.kingcai2006.workers.dev';
 var root=el('<form class="ap" novalidate><p class="msg">Your message goes straight to Cai on Discord. Don\'t include anything private.</p><label for="pg-n">Your name (optional)</label><input id="pg-n" maxlength="32" autocomplete="nickname"><label for="pg-m">Message</label><textarea id="pg-m" rows="5" maxlength="1000"></textarea>'+
  '<div aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden"><label>Leave this empty <input id="pg-w" tabindex="-1" autocomplete="off"></label></div>'+
  '<div class="row" style="justify-content:space-between"><span class="small" data-c>0 / 1000</span><button class="chip" type="submit">Send †</button></div><p class="msg" data-s aria-live="polite"></p></form>');
 box.appendChild(root);
 var n=root.querySelector('#pg-n'),m=root.querySelector('#pg-m'),w=root.querySelector('#pg-w'),C=root.querySelector('[data-c]'),S=root.querySelector('[data-s]'),send=root.querySelector('[type=submit]');
 var last=0;try{last=+sessionStorage.getItem('pigeonLast')||0}catch(e){}
 m.addEventListener('input',function(){C.textContent=m.value.length+' / 1000'});
 root.addEventListener('submit',function(e){
  e.preventDefault();var msg=m.value.trim();
  if(!msg){S.textContent='Write a message first.';m.focus();ctx.sfx('back');return}
  if(Date.now()-last<15000){S.textContent='Slow down a little. Try again in a few seconds.';ctx.sfx('back');return}
  send.disabled=true;S.textContent='Sending to the void…';ctx.sfx('ok');
  fetch(RELAY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:n.value.trim(),message:msg,website:w.value})})
   .then(function(r){return r.json().catch(function(){return{ok:false}})})
   .then(function(res){if(res&&res.ok){last=Date.now();try{sessionStorage.setItem('pigeonLast',last)}catch(e){}m.value='';C.textContent='0 / 1000';S.textContent='Message delivered to the void. Cai will see it.';ctx.toast({t:'Pigeon sent',s:'Your message is on its way to Cai',i:'mail',snd:'notify'});ctx.award('pigeon')}
    else{S.textContent=(res&&res.error)||"Couldn't send right now. Try again later.";ctx.sfx('back')}})
   .catch(function(){S.textContent="Couldn't reach the void. Check your connection and try again.";ctx.sfx('back')})
   .then(function(){send.disabled=false});
 });
 setTimeout(function(){m.focus({preventScroll:true})},450);
 return function(){};
};

/* ----- graveyard.bin ----- */
A.bin=function(box,ctx){
 var F=[['sleep_schedule.txt','File is empty. It has always been empty.'],['motivation.dll','Error: motivation.dll could not be found. It was never installed.'],['my_first_python_project_DO_NOT_OPEN.py','print("hello world")\n# took 3 hours'],['social_life.exe','This program has not responded since 2019.'],['todo_list.txt','1. finish my projects\n2. start new projects instead\n3. repeat'],['monster_receipts.pdf','Too many pages to display. (6,666 pages)'],['touch_grass.lnk','Shortcut target not found. The grass may have been moved or deleted.']];
 var ICON='<svg viewBox="0 0 17 20" aria-hidden="true"><path d="M1 1h10l5 5v13H1z" fill="#ece0ef" stroke="#000"/><path d="M11 1v5h5" fill="#c4b2cf" stroke="#000"/><path d="M4 10h9M4 13h9M4 16h6" stroke="#5c3f6e"/></svg>';
 var root=el('<div class="ap"><div class="bin"></div><pre class="np" aria-live="polite">Pick a file to open it.</pre><p class="small">7 object(s) · 0 regrets</p></div>');
 box.appendChild(root);
 var g=root.querySelector('.bin'),np=root.querySelector('.np');
 F.forEach(function(f){var b=document.createElement('button');b.innerHTML=ICON+'<span></span>';b.querySelector('span').textContent=f[0];
  b.onclick=function(){g.querySelectorAll('button').forEach(function(x){x.classList.remove('on')});b.classList.add('on');np.textContent=f[0]+'\n\n'+f[1];ctx.sfx('ok')};g.appendChild(b)});
 return function(){};
};

/* ----- calendar ----- */
A.calendar=function(box){
 var d=new Date(),y=d.getFullYear(),m=d.getMonth(),first=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate();
 var h='<div class="ap"><p class="msg" style="font-size:18px;font-weight:500">'+d.toLocaleDateString('en-GB',{month:'long',year:'numeric'})+'</p><div class="cal">'+['Mo','Tu','We','Th','Fr','Sa','Su'].map(function(x){return'<b>'+x+'</b>'}).join('');
 for(var i=0;i<first;i++)h+='<span></span>';
 for(var k=1;k<=days;k++)h+='<span'+(k===d.getDate()?' class="td"':'')+'>'+k+'</span>';
 h+='</div><p class="msg">Days since Cai last slept: <b>∞</b></p></div>';
 box.appendChild(el(h));return function(){};
};

/* ----- organ: free play + rhythm game (organ sound made in code) ----- */
A.organ=function(box,ctx){
 var NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],WK="asdfghjkl;'zxc".split(''),BK={'C#4':'w','D#4':'e','F#4':'t','G#4':'y','A#4':'u','C#5':'o','D#5':'p'};
 var SONGS=[
  {title:'Twinkle Twinkle',bpm:100,n:[['C4',1],['C4',1],['G4',1],['G4',1],['A4',1],['A4',1],['G4',2],['F4',1],['F4',1],['E4',1],['E4',1],['D4',1],['D4',1],['C4',2],['G4',1],['G4',1],['F4',1],['F4',1],['E4',1],['E4',1],['D4',2],['G4',1],['G4',1],['F4',1],['F4',1],['E4',1],['E4',1],['D4',2],['C4',1],['C4',1],['G4',1],['G4',1],['A4',1],['A4',1],['G4',2],['F4',1],['F4',1],['E4',1],['E4',1],['D4',1],['D4',1],['C4',2]]},
  {title:'Ode to Joy',bpm:112,n:[['E4',1],['E4',1],['F4',1],['G4',1],['G4',1],['F4',1],['E4',1],['D4',1],['C4',1],['C4',1],['D4',1],['E4',1],['E4',1.5],['D4',.5],['D4',2],['E4',1],['E4',1],['F4',1],['G4',1],['G4',1],['F4',1],['E4',1],['D4',1],['C4',1],['C4',1],['D4',1],['E4',1],['D4',1.5],['C4',.5],['C4',2],['D4',1],['D4',1],['E4',1],['C4',1],['D4',1],['E4',.5],['F4',.5],['E4',1],['C4',1],['D4',1],['E4',.5],['F4',.5],['E4',1],['D4',1],['C4',1],['D4',1],['G4',2]]},
  {title:'Funeral March',bpm:66,n:[['A4',1],['A4',.75],['A4',.25],['A4',1],['C5',.75],['B4',.25],['B4',.75],['A4',.25],['A4',.75],['G#4',.25],['A4',2],['A4',1],['A4',.75],['A4',.25],['A4',1],['C5',.75],['B4',.25],['B4',.75],['A4',.25],['A4',.75],['G#4',.25],['A4',2],['E5',1.5],['D5',.5],['D5',.75],['C5',.25],['C5',.75],['B4',.25],['C5',.75],['B4',.25],['A4',2]]},
  {title:'Hall of the Mountain King',bpm:132,n:[['A4',.5],['B4',.5],['C5',.5],['D5',.5],['E5',.5],['C5',.5],['E5',1],['D#5',.5],['B4',.5],['D#5',1],['D5',.5],['A#4',.5],['D5',1],['A4',.5],['B4',.5],['C5',.5],['D5',.5],['E5',.5],['C5',.5],['E5',.5],['A5',.5],['G5',.5],['E5',.5],['C5',.5],['E5',.5],['G5',2],['A4',.5],['B4',.5],['C5',.5],['D5',.5],['E5',.5],['C5',.5],['E5',1],['D#5',.5],['B4',.5],['D#5',1],['D5',.5],['A#4',.5],['D5',1],['A4',.5],['B4',.5],['C5',.5],['D5',.5],['E5',.5],['C5',.5],['E5',.5],['A5',.5],['G5',.5],['E5',.5],['C5',.5],['E5',.5],['A5',2]]},
  {title:'Toccata and Fugue',bpm:60,n:[['A4',.15],['G4',.15],['A4',1],['',.3],['G4',.15],['F4',.15],['E4',.15],['D4',.15],['C#4',.5],['D4',1.3],['',.5],['A4',.15],['G4',.15],['A4',1],['',.3],['E4',.35],['F4',.35],['C#4',.35],['D4',1.3],['',.5],['A4',.15],['G4',.15],['A4',1],['',.3],['G4',.15],['F4',.15],['E4',.15],['D4',.15],['C#4',.5],['D4',2]]}
 ];
 var root=el('<div class="ap"><div class="row"><select aria-label="Song" style="width:auto;flex:1 1 200px">'+SONGS.map(function(s,i){return'<option value="'+i+'">'+(i+1)+'. '+s.title+(i<2?' (easy)':i<3?' (medium)':' (hard)')+'</option>'}).join('')+'</select></div>'+
  '<div class="row"><button class="chip" data-play>▶ Play</button><button class="chip" data-listen>Listen</button><button class="chip" data-stop>Stop</button></div>'+
  '<div class="og-hud" aria-live="polite"><span>score <b data-s>0</b></span><span>combo <b data-c>0</b></span><span class="og-j"></span></div>'+
  '<div class="og-scroll"><div class="og-b"><div class="og-track"><div class="og-line"></div></div><div class="og-pipes"></div><div class="og-keys" role="group" aria-label="Organ keyboard"></div></div></div>'+
  '<p class="msg" aria-live="polite">Pick a song and press play. Hit each key when its note reaches the pink line. Or just play freely with your keyboard (A to C, W/E/T/Y/U/O/P for sharps).</p><p class="small" data-b></p></div>');
 box.appendChild(root);
 var keysEl=root.querySelector('.og-keys'),pipesEl=root.querySelector('.og-pipes'),track=root.querySelector('.og-track'),M=root.querySelector('.msg'),sel=root.querySelector('select');
 var scoreEl=root.querySelector('[data-s]'),comboEl=root.querySelector('[data-c]'),judgeEl=root.querySelector('.og-j'),bestEl=root.querySelector('[data-b]');
 var notes=[],byKey={},byId={},voices={},bus=null;
 function freq(n){return 440*Math.pow(2,(n-69)/12)}
 function out(){var c=ctx.audio();if(!c)return null;if(!bus){bus=c.createGain();bus.gain.value=.11;var d=c.createDelay(),fb=c.createGain(),wet=c.createGain();d.delayTime.value=.21;fb.gain.value=.35;wet.gain.value=.35;var o=ctx.out();bus.connect(o);bus.connect(d);d.connect(fb);fb.connect(d);d.connect(wet);wet.connect(o)}return c}
 function start(n){if(voices[n.id])return;n.el.classList.add('on');n.pipe.classList.add('on');var c=out();if(!c){voices[n.id]={s:1};return}
  var t=c.currentTime,o=c.createGain(),f=freq(n.midi);o.gain.setValueAtTime(.0001,t);o.gain.exponentialRampToValueAtTime(1,t+.04);
  var lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=5.2;lg.gain.value=f*.004;lfo.connect(lg);
  var os=[[1,1],[2,.5],[3,.28],[4,.18],[.5,.35]].map(function(h){var x=c.createOscillator(),g=c.createGain();x.type='sine';x.frequency.value=f*h[0];lg.connect(x.frequency);g.gain.value=h[1];x.connect(g);g.connect(o);x.start(t);return x});
  lfo.start(t);o.connect(bus);voices[n.id]={o:o,os:os,lfo:lfo}}
 function stop(n){var v=voices[n.id];if(!v)return;delete voices[n.id];n.el.classList.remove('on');n.pipe.classList.remove('on');if(v.s)return;var c=ctx.audio(),t=c.currentTime;
  v.o.gain.cancelScheduledValues(t);v.o.gain.setValueAtTime(Math.max(v.o.gain.value,.0001),t);v.o.gain.exponentialRampToValueAtTime(.0001,t+.3);v.os.forEach(function(x){x.stop(t+.35)});v.lfo.stop(t+.35)}
 var wi=0;
 for(var m=60;m<=83;m++){
  var name=NAMES[m%12]+(Math.floor(m/12)-1),black=name.indexOf('#')>-1,b=document.createElement('button');
  b.className=black?'og-b2':'og-w';var key=black?BK[name]:WK[wi];b.textContent=key?key.toUpperCase():'';
  b.setAttribute('aria-label',name.replace('#',' sharp ')+(key?', key '+key.toUpperCase():''));
  if(black)b.style.left=(wi*30-11)+'px';keysEl.appendChild(b);
  var pipe=document.createElement('i');pipe.style.height=(24+(83-m)*1.6)+'px';pipesEl.appendChild(pipe);
  var note={id:name,midi:m,el:b,pipe:pipe,black:black,key:key,x:black?wi*30-1:wi*30+15};notes.push(note);byId[name]=note;if(key)byKey[key]=note;if(!black)wi++;
  (function(n){b.addEventListener('pointerdown',function(e){e.preventDefault();b.setPointerCapture(e.pointerId);press(n)});b.addEventListener('pointerup',function(){stop(n)});b.addEventListener('pointercancel',function(){stop(n)})})(note);
 }
 var W=wi*30;track.style.width=W+'px';pipesEl.style.width=W+'px';keysEl.style.width=W+'px';
 /* pipes sit over white keys only, so line them up by key position */
 pipesEl.innerHTML='';notes.forEach(function(n){if(n.black){n.pipe=document.createElement('i');n.pipe.style.display='none'}else pipesEl.appendChild(n.pipe)});
 function typing(t){return t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.tagName==='SELECT')}
 function kd(e){if(typing(e.target)||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;var n=byKey[e.key.toLowerCase()];if(n){e.preventDefault();e.stopPropagation();press(n)}}
 function ku(e){var n=byKey[e.key.toLowerCase()];if(n)stop(n)}
 function bl(){notes.forEach(stop)}
 addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);addEventListener('blur',bl);
 function timeline(s){var t=0,o=[];s.n.forEach(function(ev){var d=ev[1]*60/s.bpm;if(ev[0])o.push({id:ev[0],t:t});t+=d});return{notes:o,length:t}}
 var TRAVEL=2,LEAD=2.2,HIT=230-14-7,game=null,raf=null,lt=null;
 function judge(t,c){judgeEl.textContent=t;judgeEl.className='og-j '+c}
 function best(i){try{return JSON.parse(localStorage.getItem('organBest')||'{}')[i]||0}catch(e){return 0}}
 function saveBest(i,v){try{var b=JSON.parse(localStorage.getItem('organBest')||'{}');b[i]=v;localStorage.setItem('organBest',JSON.stringify(b))}catch(e){}}
 function showBest(){var b=best(+sel.value);bestEl.textContent=b?'Your best on this song: '+b+'%':''}
 sel.addEventListener('change',function(){ctx.sfx('move');showBest()});
 function clear(){if(raf)cancelAnimationFrame(raf);raf=null;if(lt)clearTimeout(lt);lt=null;track.querySelectorAll('.og-note').forEach(function(n){n.remove()});notes.forEach(stop);game=null}
 function now(){return performance.now()/1000}
 function startGame(){clear();var i=+sel.value,tl=timeline(SONGS[i]);track.classList.add('on');pipesEl.style.display='none';
  game={i:i,t0:now()+LEAD,list:tl.notes.map(function(n){var k=byId[n.id],e=document.createElement('div');e.className='og-note'+(k.black?' black':'');e.textContent=k.key?k.key.toUpperCase():'';e.style.left=(k.x-(k.black?9:12))+'px';e.style.transform='translateY(-30px)';track.appendChild(e);return{id:n.id,t:n.t,el:e,done:false}}),length:tl.length,score:0,combo:0,max:0,p:0,g:0,miss:0};
  scoreEl.textContent='0';comboEl.textContent='0';judge('ready…','');M.textContent='Now playing: '+SONGS[i].title+'. Hit each key on the pink line.';ctx.sfx('ok');raf=requestAnimationFrame(tick)}
 function tick(){if(!game)return;var t=now()-game.t0;game.list.forEach(function(n){if(n.done)return;n.el.style.transform='translateY('+(HIT-(n.t-t)/TRAVEL*HIT)+'px)';if(t-n.t>.2){n.done=true;n.el.classList.add('missed');game.miss++;game.combo=0;comboEl.textContent='0';judge('miss','miss')}});if(t>game.length+1)return end();raf=requestAnimationFrame(tick)}
 function press(n){start(n);if(!game)return;var t=now()-game.t0,bn=null,bd=1;game.list.forEach(function(x){if(!x.done&&x.id===n.id){var d=Math.abs(x.t-t);if(d<bd){bd=d;bn=x}}});if(!bn||bd>.2)return;
  bn.done=true;bn.el.classList.add('hit');if(bd<.08){game.score+=300;game.p++;judge('perfect!','perfect')}else{game.score+=100;game.g++;judge('good','good')}
  game.combo++;game.max=Math.max(game.max,game.combo);game.score+=Math.min(game.combo,20)*5;scoreEl.textContent=game.score;comboEl.textContent=game.combo}
 function end(){var g=game,tot=g.list.length,acc=Math.round((g.p+g.g*.5)/tot*100),gr=acc>=95?'S':acc>=85?'A':acc>=70?'B':acc>=50?'C':'D';clear();track.classList.remove('on');pipesEl.style.display='';
  var t=SONGS[g.i].title+' finished! Grade '+gr+', '+acc+'% accuracy, '+g.p+' perfect, '+g.g+' good, '+g.miss+' missed, best combo '+g.max+'.';
  if(acc>best(g.i)){saveBest(g.i,acc);t+=' New best!';ctx.sfx('ok')}else ctx.sfx('back');M.textContent=t;judge('grade '+gr,acc>=70?'perfect':'good');showBest();ctx.award('organ')}
 root.querySelector('[data-listen]').onclick=function(){clear();track.classList.remove('on');pipesEl.style.display='';var s=SONGS[+sel.value],i=0,prev=null;M.textContent='Listening: '+s.title+'. Watch which keys light up.';
  (function next(){if(prev)stop(prev);if(i>=s.n.length){lt=null;return}var ev=s.n[i++],n=ev[0]?byId[ev[0]]:null;if(n)start(n);prev=n;lt=setTimeout(next,ev[1]*60/s.bpm*1000)})()};
 root.querySelector('[data-play]').onclick=startGame;
 root.querySelector('[data-stop]').onclick=function(){ctx.sfx('back');clear();track.classList.remove('on');pipesEl.style.display='';judge('','');M.textContent='Stopped. Pick a song and press play, or just play freely.'};
 showBest();
 return function(){clear();removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('blur',bl)};
};

A.inject=inject;
window.CaiApps=A;
})();
