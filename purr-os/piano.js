/* PK-61 Paw Piano: a 61-key virtual piano for the Arcade, laid out like a stage keyboard
   (control panel with an LCD on top, keys below). Real recorded piano notes live in piano/.
   CaiPiano.open({audio()->AudioContext, out()->AudioNode, sfx(name), award(id), onClose()}) */
(function(){
'use strict';
var CSS='\
#pno{position:fixed;inset:0;z-index:46;display:grid;place-items:center;background:rgba(4,6,10,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-family:"Open Sans","Segoe UI",system-ui,sans-serif;color:#eee;user-select:none;-webkit-user-select:none;animation:pnoin .45s cubic-bezier(.2,.8,.2,1) both}\
@keyframes pnoin{from{opacity:0;transform:translateY(30px) scale(.97)}}\
#pno .x{position:absolute;top:18px;right:22px;min-height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:inherit;font-size:14px;cursor:pointer}\
#pno .x:hover{background:rgba(255,255,255,.18)}\
#pno .wrap{width:min(97vw,1500px);max-height:96vh;overflow:auto}\
#pno .body{position:relative;min-width:900px;padding:1.4% 2.2% 1.6%;border-radius:14px;background:linear-gradient(180deg,#323236,#1e1e21 18%,#161618);box-shadow:0 30px 80px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.12),inset 0 -2px 0 rgba(0,0,0,.6);border-left:18px solid #0d0d0e;border-right:18px solid #0d0d0e}\
#pno .panel{display:flex;align-items:flex-end;gap:14px;padding:6px 4px 14px;flex-wrap:nowrap}\
#pno .grp{display:flex;flex-direction:column;align-items:center;gap:5px}\
#pno .grp>small{font-size:10px;font-weight:600;letter-spacing:.08em;color:#d8d8d8;white-space:nowrap}\
#pno .grp>small b{color:#ff6a6a;font-weight:600}#pno .grp>small i{font-style:normal;color:#7fb4ff}\
#pno .row{display:flex;gap:6px;align-items:center}\
#pno .bt{position:relative;width:40px;height:40px;border-radius:4px;border:0;cursor:pointer;background:linear-gradient(180deg,#3a3a3e,#232326);box-shadow:inset 0 1px 0 rgba(255,255,255,.15),0 3px 0 #0b0b0c,0 4px 8px rgba(0,0,0,.6);transition:transform .06s,box-shadow .06s}\
#pno .bt::after{content:"";position:absolute;left:50%;top:7px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#2a2a2a;box-shadow:inset 0 1px 1px rgba(0,0,0,.6)}\
#pno .bt.on::after{background:#7fd0ff;box-shadow:0 0 8px #7fd0ff,0 0 2px #fff}\
#pno .bt.rec.on::after{background:#ff4d4d;box-shadow:0 0 8px #ff4d4d}\
#pno .bt:active,#pno .bt.down{transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 1px 0 #0b0b0c,0 2px 4px rgba(0,0,0,.6)}\
#pno .knob{width:40px;height:40px;border-radius:50%;border:0;cursor:pointer;background:radial-gradient(circle at 40% 35%,#f4f4f4,#b9b9bd 55%,#7a7a80);box-shadow:0 3px 8px rgba(0,0,0,.7),inset 0 -2px 3px rgba(0,0,0,.3);transition:transform .25s cubic-bezier(.2,1.4,.4,1);position:relative}\
#pno .knob::after{content:"";position:absolute;left:50%;top:5px;width:3px;height:11px;margin-left:-1.5px;border-radius:2px;background:#333}\
#pno .knob.max{transform:rotate(-45deg)}#pno .knob.real{transform:rotate(45deg)}\
#pno .kl{display:flex;justify-content:space-between;width:54px;font-size:9px;font-weight:600;color:#bbb}\
#pno .dia{display:grid;grid-template-rows:1fr 1fr;width:46px;height:46px;transform:rotate(45deg);border-radius:4px;overflow:hidden;box-shadow:0 3px 8px rgba(0,0,0,.6)}\
#pno .dia button{border:0;cursor:pointer;background:linear-gradient(135deg,#55555a,#3a3a3e);color:#ccc;font-size:0}\
#pno .dia button+button{background:linear-gradient(135deg,#3a3a3e,#26262a);border-top:1px solid #111}\
#pno .dia button:active{filter:brightness(1.4)}\
#pno .lcd{flex:1;min-width:220px;max-width:330px;height:62px;margin:0 10px;border-radius:6px;padding:6px;background:#0b0b0c;box-shadow:inset 0 2px 6px #000,0 1px 0 rgba(255,255,255,.08)}\
#pno .lcd div{height:100%;border-radius:3px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:linear-gradient(180deg,#a7b1b2,#8e999b);box-shadow:inset 0 0 12px rgba(0,0,0,.35)}\
#pno .lcd b{font:italic 600 26px/1 ui-monospace,"Consolas",monospace;letter-spacing:.12em;color:#eef3f3;text-shadow:0 0 1px #48565a,1px 1px 0 #6d797c;white-space:nowrap}\
#pno .lcd small{font:10px ui-monospace,Consolas,monospace;color:#3d494c;letter-spacing:.08em;margin-top:2px;white-space:nowrap}\
#pno .brand{display:flex;align-items:baseline;gap:10px;padding:2px 6px 8px}\
#pno .brand b{font:italic 800 22px/1 "Open Sans",sans-serif;color:#e6e6e6;letter-spacing:.02em}\
#pno .brand span{font:italic 14px "Georgia",serif;color:#cfcfcf}\
#pno .brand em{margin-left:auto;font-style:normal;font-size:11px;color:#8a8a90}\
#pno .bed{position:relative;height:clamp(150px,20vw,250px);padding:10px 8px 6px;border-radius:4px;background:linear-gradient(180deg,#050505,#111 12px);box-shadow:inset 0 3px 8px #000}\
#pno .keys{position:relative;height:100%;touch-action:none}\
#pno .w,#pno .b{position:absolute;top:0;box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;cursor:pointer}\
#pno .w{height:100%;border-radius:0 0 5px 5px;background:linear-gradient(180deg,#d9d9d9,#fafafa 8%,#f2f2f2 85%,#dcdcdc);border:1px solid #9a9a9a;border-top:0;box-shadow:inset 0 -6px 0 #cfcfcf,0 2px 2px rgba(0,0,0,.4);padding-bottom:12px;transition:background .05s,box-shadow .05s}\
#pno .b{height:62%;z-index:2;border-radius:0 0 4px 4px;background:linear-gradient(180deg,#000,#2a2a2c 70%,#3a3a3d 88%,#1a1a1b);border:1px solid #000;box-shadow:inset 0 -5px 0 #101011,inset 1px 0 0 rgba(255,255,255,.12),2px 3px 4px rgba(0,0,0,.6);padding-bottom:10px}\
#pno .w.on{background:linear-gradient(180deg,#c9d9ee,#e5efff 10%,#dbe8ff 90%,#c9d6ea);box-shadow:inset 0 -2px 0 #b6c7de,0 0 18px rgba(127,180,255,.55);border-color:#7f9fc8}\
#pno .b.on{background:linear-gradient(180deg,#000,#1d2a3c 70%,#2b4466 92%);box-shadow:inset 0 -2px 0 #101011,0 0 14px rgba(127,180,255,.8)}\
#pno .lab{font-size:clamp(12px,1.3vw,19px);font-weight:500;color:#444;line-height:1.15;text-align:center;pointer-events:none}\
#pno .b .lab{color:#e6e6e6;font-size:clamp(10px,.95vw,13px);line-height:1.05}\
#pno .nn{display:none;font-size:10px;color:#7a7a7a;pointer-events:none}\
#pno .b .nn{color:#aaa}\
#pno.notes .nn{display:block}#pno.nokeys .lab{display:none}\
#pno .dot{display:none;width:9px;height:9px;border-radius:50%;background:#7fb4ff;margin-bottom:6px;pointer-events:none;box-shadow:0 0 6px rgba(127,180,255,.8)}\
#pno .dot.tonic{background:#1f5bd0;box-shadow:0 0 6px rgba(31,91,208,.9)}\
#pno .sc .dot{display:block}\
#pno .help{margin:10px 4px 0;font-size:12px;color:#9a9aa0;display:flex;gap:16px;flex-wrap:wrap}\
#pno .help kbd{font:inherit;border:1px solid #555;border-radius:4px;padding:0 5px;color:#ddd}\
@media (prefers-reduced-motion:reduce){#pno{animation:none}}';

/* 61 keys, C2 (midi 36) to C7 (midi 96) */
var LO=36,HI=96,NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
var isBlack=function(m){return [1,3,6,8,10].indexOf(m%12)>=0};
var nm=function(m){return NAMES[m%12]+(Math.floor(m/12)-1)};

/* REAL: two rows laid out like a real keyboard (number keys are the black keys), about three octaves */
var REAL={};
[['KeyZ','z'],['KeyS','s'],['KeyX','x'],['KeyD','d'],['KeyC','c'],['KeyV','v'],['KeyG','g'],['KeyB','b'],['KeyH','h'],['KeyN','n'],['KeyJ','j'],['KeyM','m'],['Comma',','],['KeyL','l'],['Period','.'],['Semicolon',';'],['Slash','/']].forEach(function(k,i){REAL[k[0]]={m:48+i,l:k[1]}});
[['KeyQ','q'],['Digit2','2'],['KeyW','w'],['Digit3','3'],['KeyE','e'],['KeyR','r'],['Digit5','5'],['KeyT','t'],['Digit6','6'],['KeyY','y'],['Digit7','7'],['KeyU','u'],['KeyI','i'],['Digit9','9'],['KeyO','o'],['Digit0','0'],['KeyP','p'],['BracketLeft','['],['Equal','='],['BracketRight',']']].forEach(function(k,i){REAL[k[0]]={m:60+i,l:k[1],up:1}});
/* MAX: every key, 1 to m for the white keys, Shift for the black key just above */
var WCODES='Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL KeyZ KeyX KeyC KeyV KeyB KeyN KeyM'.split(' ');
var WCH='1234567890qwertyuiopasdfghjklzxcvbnm',SHIFTED={1:'!',2:'@',3:'#',4:'$',5:'%',6:'^',7:'&',8:'*',9:'(',0:')'};
var MAX={},MAXS={};
(function(){var wi=0;for(var m=LO;m<=HI;m++){if(isBlack(m))continue;var c=WCODES[wi];if(!c)break;MAX[c]={m:m,l:WCH[wi]};if(m+1<=HI&&isBlack(m+1))MAXS[c]={m:m+1,l:WCH[wi],sh:1};wi++}})();

/* reverb rooms: name, length in seconds, how much of it you hear */
var REVS=[['OFF',0,0],['ROOM',1.2,.2],['HALL',2.6,.3],['CATHEDRAL',4.8,.38]];
var SOUNDS=['GRAND PIANO','BRIGHT PIANO','ORGAN','SYNTH PAD','MUSIC BOX'];
var SCALES=[['OFF'],['C MAJOR',0,[0,2,4,5,7,9,11]],['G MAJOR',7,[0,2,4,5,7,9,11]],['D MAJOR',2,[0,2,4,5,7,9,11]],['F MAJOR',5,[0,2,4,5,7,9,11]],['A MINOR',9,[0,2,3,5,7,8,10]],['E MINOR',4,[0,2,3,5,7,8,10]],['C BLUES',0,[0,3,5,6,7,10]],['A PENTA',9,[0,3,5,7,10]]];
/* two public-domain tunes for SONGS: [midi, beats] */
var SONGS=[
 ['ODE TO JOY',[[64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],[60,1],[60,1],[62,1],[64,1],[64,1.5],[62,.5],[62,2],[64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],[60,1],[60,1],[62,1],[64,1],[62,1.5],[60,.5],[60,2]]],
 ['TWINKLE TWINKLE',[[60,1],[60,1],[67,1],[67,1],[69,1],[69,1],[67,2],[65,1],[65,1],[64,1],[64,1],[62,1],[62,1],[60,2],[67,1],[67,1],[65,1],[65,1],[64,1],[64,1],[62,2],[67,1],[67,1],[65,1],[65,1],[64,1],[64,1],[62,2],[60,1],[60,1],[67,1],[67,1],[69,1],[69,1],[67,2],[65,1],[65,1],[64,1],[64,1],[62,1],[62,1],[60,2]]]
];
var SAMP=[];(function(){for(var o=2;o<=6;o++)['C','Ds','Fs','A'].forEach(function(n,k){SAMP.push({n:n+o,m:12*(o+1)+[0,3,6,9][k]})});SAMP.push({n:'C7',m:96})})();

/* a small reader for standard MIDI files (.mid): notes, sustain pedal and tempo changes */
function parseMidi(ab){
 var d=new DataView(ab),p=0,txt=function(n){var s='';for(var i=0;i<n;i++)s+=String.fromCharCode(d.getUint8(p+i));p+=n;return s};
 var vlq=function(){var v=0,b;do{b=d.getUint8(p++);v=(v*128)+(b&127)}while(b&128);return v};
 if(txt(4)!=='MThd')throw new Error('not a MIDI file');
 var hl=d.getUint32(p);p+=4;var ntr=d.getUint16(p+2),div=d.getUint16(p+4);p+=hl;
 var ev=[],seq=0;
 for(var t=0;t<ntr&&p<d.byteLength-8;t++){
  var id=txt(4),len=d.getUint32(p);p+=4;var end=p+len;if(id!=='MTrk'){p=end;continue}
  var tick=0,rs=0;
  while(p<end){
   tick+=vlq();var stt=d.getUint8(p);if(stt<128)stt=rs;else{p++;if(stt<240)rs=stt}
   if(stt===255){var ty=d.getUint8(p++),l=vlq();if(ty===81&&l===3)ev.push({k:tick,s:seq++,tempo:(d.getUint8(p)<<16)|(d.getUint8(p+1)<<8)|d.getUint8(p+2)});p+=l;if(ty===47)break}
   else if(stt===240||stt===247){p+=vlq()}
   else{var hi=stt&240,ch=stt&15,a=d.getUint8(p++),b=(hi===192||hi===208)?0:d.getUint8(p++);
    if(ch===9)continue;/* channel 10 is drums */
    if(hi===144&&b>0)ev.push({k:tick,s:seq++,on:1,n:a,v:b});
    else if(hi===128||hi===144)ev.push({k:tick,s:seq++,on:0,n:a});
    else if(hi===176&&a===64)ev.push({k:tick,s:seq++,sus:b>=64});}
  }
  p=end;
 }
 ev.sort(function(x,y){return x.k-y.k||((x.on===0?0:1)-(y.on===0?0:1))||x.s-y.s});
 var tpq=div&32768?480:div,tempo=500000,last=0,ms=0,out=[];
 ev.forEach(function(e){ms+=(e.k-last)*tempo/tpq/1000;last=e.k;if(e.tempo)tempo=e.tempo;else{e.t=ms;out.push(e)}});
 return {ev:out,dur:ms,notes:out.filter(function(e){return e.on}).length};
}
var st=null;
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}

function open(o){
 if(st)return;o=o||{};
 if(!document.getElementById('pno-css')){var s=el('style');s.id='pno-css';s.textContent=CSS;document.head.appendChild(s)}
 var AC=o.audio&&o.audio(),OUT=(o.out&&o.out())||(AC&&AC.destination);
 var S={map:'max',rev:2,sus:false,snd:0,tr:0,sc:0,bpm:100,metro:false,rec:false,recd:[],notes:0,lcdT:null};
 try{var sv=JSON.parse(localStorage.getItem('purrPiano2')||'{}');['map','rev','snd','tr','sc','bpm'].forEach(function(k){if(sv[k]!=null)S[k]=sv[k]})}catch(e){}
 var keep=function(){try{localStorage.setItem('purrPiano2',JSON.stringify({map:S.map,rev:S.rev,snd:S.snd,tr:S.tr,sc:S.sc,bpm:S.bpm}))}catch(e){}};
 var root=el('div');root.id='pno';root.setAttribute('role','dialog');root.setAttribute('aria-label','Piano');
 root.innerHTML='<button class="x" type="button">✕ Close (Esc)</button><div class="wrap"><div class="body">'+
  '<div class="panel">'+
   '<div class="grp"><small>SCALES</small><button class="bt" data-a="scales" aria-label="Scales"></button></div>'+
   '<div class="grp"><small>NOTES</small><button class="bt" data-a="notes" aria-label="Note names"></button></div>'+
   '<div class="grp"><small>KEYS</small><button class="bt on" data-a="keys" aria-label="Key labels"></button></div>'+
   '<div class="grp"><small>MAPPING</small><button class="knob" data-a="map" aria-label="Key mapping"></button><div class="kl"><span>MAX</span><span>REAL</span></div></div>'+
   '<div class="grp"><small>TRANSPOSE</small><div class="dia"><button data-a="tr+" aria-label="Transpose up">+</button><button data-a="tr-" aria-label="Transpose down">-</button></div></div>'+
   '<div class="grp"><small>SUSTAIN</small><button class="bt" data-a="sus" aria-label="Sustain"></button></div>'+
   '<div class="grp"><small>SOUNDS</small><button class="bt" data-a="snd" aria-label="Change sound"></button></div>'+
   '<div class="grp"><small>REVERB</small><button class="bt" data-a="rev" aria-label="Reverb"></button></div>'+
   '<div class="lcd"><div><b>PLAY</b><small></small></div></div>'+
   '<div class="grp"><small>SONGS</small><button class="bt" data-a="song" aria-label="Play a song"></button></div>'+
   '<div class="grp"><small>MIDI</small><button class="bt" data-a="midi" aria-label="Play a MIDI file"></button><input type="file" accept=".mid,.midi,audio/midi" hidden></div>'+
   '<div class="grp"><small>TEMPO</small><div class="dia"><button data-a="bpm+" aria-label="Faster">+</button><button data-a="bpm-" aria-label="Slower">-</button></div></div>'+
   '<div class="grp"><small>METRO</small><button class="bt" data-a="metro" aria-label="Metronome"></button></div>'+
   '<div class="grp"><small><b>REC</b> — <i>PLAY</i></small><div class="row"><button class="bt rec" data-a="rec" aria-label="Record"></button><button class="bt" data-a="play" aria-label="Play recording"></button></div></div>'+
  '</div>'+
  '<div class="brand"><b>PK-61</b><span>Paw Piano</span><em>Real piano samples · 61 keys</em></div>'+
  '<div class="bed"><div class="keys"></div></div>'+
  '<div class="help"></div>'+
 '</div></div>';
 document.body.appendChild(root);
 var keysEl=root.querySelector('.keys'),lcdB=root.querySelector('.lcd b'),lcdS=root.querySelector('.lcd small'),help=root.querySelector('.help');
 var B=function(a){return root.querySelector('[data-a="'+a+'"]')};

 /* build the keys */
 var whites=0;for(var m=LO;m<=HI;m++)if(!isBlack(m))whites++;
 var keyEl={},wi=0;
 for(var mm=LO;mm<=HI;mm++){
  var k=el('div',isBlack(mm)?'b':'w','<i class="dot"></i><span class="nn"></span><span class="lab"></span>');k.dataset.m=mm;k.querySelector('.nn').textContent=nm(mm);
  if(isBlack(mm)){var ww=100/whites;k.style.left=(wi*ww-ww*.31)+'%';k.style.width=(ww*.62)+'%'}
  else{k.style.left=(wi*100/whites)+'%';k.style.width=(100/whites)+'%';wi++}
  keysEl.appendChild(k);keyEl[mm]=k;
 }
 function labels(){
  for(var m in keyEl)keyEl[m].querySelector('.lab').textContent='';
  var put=function(map){for(var c in map){var e=keyEl[map[c].m];if(!e)continue;var lb=e.querySelector('.lab');if(map[c].sh){lb.innerHTML='<span></span><br>+<br>⇧';lb.firstChild.textContent=map[c].l}else lb.textContent=map[c].l}};
  if(S.map==='real')put(REAL);else{put(MAX);put(MAXS)}
  var kn=B('map');kn.classList.toggle('max',S.map==='max');kn.classList.toggle('real',S.map==='real');
  help.innerHTML=S.map==='real'?'<span><kbd>Z</kbd>–<kbd>/</kbd> lower octave (S D G H J L ; are the black keys)</span><span><kbd>Q</kbd>–<kbd>]</kbd> upper octaves (numbers are the black keys)</span><span><kbd>Space</kbd> sustain</span><span>Click or touch the keys too</span><span><kbd>MIDI</kbd> play your own .mid file (or drop one on the piano)</span>':
   '<span><kbd>1</kbd>–<kbd>M</kbd> white keys, all five octaves</span><span><kbd>Shift</kbd> + key for the black key above it</span><span><kbd>Space</kbd> sustain</span><span>Click or touch the keys too</span><span><kbd>MIDI</kbd> play your own .mid file (or drop one on the piano)</span>';
 }
 function scales(){
  var sc=SCALES[S.sc];keysEl.classList.toggle('sc',S.sc>0);
  for(var m in keyEl){var d=keyEl[m].querySelector('.dot'),iv=((m-(sc[1]||0))%12+12)%12;d.style.visibility=S.sc&&sc[2].indexOf(iv)>=0?'visible':'hidden';d.classList.toggle('tonic',S.sc>0&&iv===0)}
  B('scales').classList.toggle('on',S.sc>0);
 }
 function lcd(big,small,ms){
  lcdB.textContent=big;lcdS.textContent=small||'';clearTimeout(S.lcdT);
  if(ms)S.lcdT=setTimeout(idle,ms);
 }
 function idle(){if(midiT)return;lcd(S.rec?'REC':S.songOn?'SONG':'PLAY',SOUNDS[S.snd]+(S.tr?'  TR '+(S.tr>0?'+':'')+S.tr:'')+(S.metro?'  ♩='+S.bpm:''))}

 /* ---- sound ---- */
 var buf={},loaded=0;
 if(AC)SAMP.forEach(function(s){fetch('piano/'+s.n+'.mp3').then(function(r){return r.arrayBuffer()}).then(function(b){return AC.decodeAudioData(b)}).then(function(b){buf[s.m]=b;loaded++;if(loaded===SAMP.length)idle();else lcd('LOADING',loaded+' / '+SAMP.length)}).catch(function(){})});
 /* dry sound straight out, plus a stereo reverb: each ear gets its own echo pattern so it feels wide */
 var bus,conv,wet,irs={};
 function makeIR(sec){
  var sr=AC.sampleRate,len=Math.floor(sr*sec),ir=AC.createBuffer(2,len,sr),pre=Math.floor(sr*.014);
  for(var c=0;c<2;c++){var d=ir.getChannelData(c),lp=0;
   for(var i=pre;i<len;i++){var t=(i-pre)/(len-pre),n=Math.random()*2-1;lp+=(n-lp)*(.62-.5*t);d[i]=lp*Math.pow(1-t,2.4)}
   /* a few early reflections, placed differently left and right */
   [.011,.019,.027,.041,.053].forEach(function(e,k){var j=Math.floor(sr*(e+(c?.0047*(k+1):.0029*(k+2))));if(j<len)d[j]+=(c?-1:1)*(.55-k*.08)});
  }
  return ir;
 }
 function setRev(i){if(!AC)return;var r=REVS[i];if(r[1]){if(!irs[i])irs[i]=makeIR(r[1]);conv.buffer=irs[i]}var t=AC.currentTime;wet.gain.cancelScheduledValues(t);wet.gain.setTargetAtTime(r[2],t,.05);B('rev').classList.toggle('on',i>0)}
 if(AC){bus=AC.createGain();bus.gain.value=.85;bus.connect(OUT);conv=AC.createConvolver();wet=AC.createGain();wet.gain.value=0;bus.connect(conv);conv.connect(wet);wet.connect(OUT)}
 var shelf=AC&&AC.createBiquadFilter();if(shelf){shelf.type='highshelf';shelf.frequency.value=2500;shelf.gain.value=0;shelf.connect(bus)}
 var voices={};
 function nearest(m){var best=null;SAMP.forEach(function(s){if(buf[s.m]&&(best===null||Math.abs(s.m-m)<Math.abs(best-m)))best=s.m});return best}
 function start(m,vel){
  if(!AC)return null;if(AC.state==='suspended')AC.resume();
  var t=AC.currentTime,g=AC.createGain(),srcs=[],snd=S.snd;vel=vel||.85;
  if(snd<=1||snd===4){
   var sm=nearest(snd===4?m+24:m);if(sm===null)return null;
   var s=AC.createBufferSource();s.buffer=buf[sm];s.playbackRate.value=Math.pow(2,((snd===4?m+24:m)-sm)/12);
   g.gain.setValueAtTime(vel,t);s.connect(g);s.start(t);srcs.push(s);
   if(snd===4){g.gain.setValueAtTime(vel*.55,t);g.gain.exponentialRampToValueAtTime(.001,t+1.6);var b2=AC.createOscillator();b2.type='sine';b2.frequency.value=440*Math.pow(2,(m+24-69)/12);var bg=AC.createGain();bg.gain.setValueAtTime(.12,t);bg.gain.exponentialRampToValueAtTime(.001,t+1.2);b2.connect(bg);bg.connect(g);b2.start(t);b2.stop(t+1.3);srcs.push(b2)}
  }else if(snd===2){
   var f=440*Math.pow(2,(m-69)/12);[[1,.5],[2,.3],[3,.18],[4,.12],[6,.06],[8,.05]].forEach(function(h){var os=AC.createOscillator();os.type='sine';os.frequency.value=f*h[0];var hg=AC.createGain();hg.gain.value=h[1];os.connect(hg);hg.connect(g);os.start(t);srcs.push(os)});
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel*.35,t+.02);
  }else{
   var f2=440*Math.pow(2,(m-69)/12),lp=AC.createBiquadFilter();lp.type='lowpass';lp.Q.value=4;lp.frequency.setValueAtTime(400,t);lp.frequency.exponentialRampToValueAtTime(3200,t+.25);lp.frequency.exponentialRampToValueAtTime(1400,t+1.2);lp.connect(g);
   [-7,7].forEach(function(dt){var os=AC.createOscillator();os.type='sawtooth';os.frequency.value=f2;os.detune.value=dt;os.connect(lp);os.start(t);srcs.push(os)});
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vel*.18,t+.08);
  }
  shelf.gain.value=snd===1?7:0;
  /* low notes a little to the left, high notes to the right, like sitting at a real piano */
  if(AC.createStereoPanner){var pn=AC.createStereoPanner();pn.pan.value=Math.max(-.38,Math.min(.38,(m-66)/80));g.connect(pn);pn.connect(shelf)}else g.connect(shelf);
  return {g:g,srcs:srcs,snd:snd};
 }
 function stopV(v,fast){
  if(!v||!AC)return;var t=AC.currentTime,r=fast?.08:v.snd===2?.08:v.snd===3?.6:.35;
  v.g.gain.cancelScheduledValues(t);v.g.gain.setValueAtTime(v.g.gain.value,t);v.g.gain.linearRampToValueAtTime(0,t+r);
  v.srcs.forEach(function(s){try{s.stop(t+r+.05)}catch(e){}});
 }
 var held={},susp=[];
 function down(m0,src,vel){
  var m=m0+S.tr;if(m<21||m>108)return;
  if(held[m0])return;
  if(voices[m]&&!held[m0])stopV(voices[m],true);
  voices[m]=start(m,vel);held[m0]=1;
  var e=keyEl[m0];if(e)e.classList.add('on');
  if(S.rec&&src!=='auto')S.recd.push([performance.now()-S.recT,m0,1]);
  S.notes++;if(S.notes===50&&o.award)o.award('pianist');
  if(src!=='auto')lcd(nm(m),SOUNDS[S.snd],900);
 }
 function up(m0,src){
  if(!held[m0])return;delete held[m0];
  var m=m0+S.tr,e=keyEl[m0];if(e)e.classList.remove('on');
  if(S.rec&&src!=='auto')S.recd.push([performance.now()-S.recT,m0,0]);
  if(S.sus&&S.snd!==2&&S.snd!==3)susp.push(voices[m]);else stopV(voices[m]);
  if(!S.sus)delete voices[m];
 }
 /* sustain is on while ANY of these is on: the SUSTAIN button (a toggle), Space held down, or a MIDI file's pedal */
 var susBtn=false,susKey=false,susMidi=false;
 function susSync(){setSus(susBtn||susKey||susMidi)}
 function setSus(on){if(on===S.sus)return;S.sus=on;B('sus').classList.toggle('on',on);if(!on){susp.forEach(function(v){stopV(v)});susp=[];for(var m in voices){var h=false;for(var k in held)if(+k+S.tr===+m)h=true;if(!h){stopV(voices[m]);delete voices[m]}}}}

 /* ---- metronome, songs, record/play ---- */
 var metT=null,beatN=0;
 function tick(){if(!AC)return;var t=AC.currentTime,os=AC.createOscillator(),g=AC.createGain();os.frequency.value=beatN%4?1200:1800;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);os.connect(g);g.connect(OUT);os.start(t);os.stop(t+.06);beatN++;B('metro').classList.toggle('down',true);setTimeout(function(){B('metro').classList.remove('down')},80)}
 function metro(on){S.metro=on;B('metro').classList.toggle('on',on);clearInterval(metT);beatN=0;if(on){tick();metT=setInterval(tick,60000/S.bpm)}idle()}
 var auto=[];
 function stopAuto(){auto.forEach(clearTimeout);auto=[];for(var k in held)up(+k,'auto');S.songOn=false;B('song').classList.remove('on');B('play').classList.remove('on')}
 var songI=-1;
 function playSong(){
  stopAuto();songI=(songI+1)%(SONGS.length+1);if(songI===SONGS.length){idle();return}
  var sg=SONGS[songI],beat=60000/S.bpm,t=300;S.songOn=true;B('song').classList.add('on');lcd('SONG',sg[0]);
  sg[1].forEach(function(n){var m=n[0],d=n[1]*beat;auto.push(setTimeout(function(){down(m,'auto')},t));auto.push(setTimeout(function(){up(m,'auto')},t+d*.9));t+=d});
  auto.push(setTimeout(function(){stopAuto();idle()},t+200));
 }
 /* ---- MIDI files: pick one (or drop it on the piano) and it plays here ---- */
 var midiT=null,mi={};
 function stopMidi(quiet){if(!midiT)return;clearInterval(midiT);midiT=null;for(var k in held)up(+k,'auto');susMidi=false;susSync();B('midi').classList.remove('on');if(!quiet)idle()}
 function playMidi(file){
  stopAuto();stopMidi(true);if(S.rec)rec();
  lcd('MIDI','READING…');
  file.arrayBuffer().then(function(ab){
   var md;try{md=parseMidi(ab)}catch(e){lcd('MIDI','CAN\'T READ THAT FILE',2200);return}
   if(!md.notes){lcd('MIDI','NO NOTES FOUND',2200);return}
   if(AC&&AC.state==='suspended')AC.resume();
   var name=file.name.replace(/\.midi?$/i,'').toUpperCase(),i=0,t0=performance.now()+300,mm=function(x){x=Math.max(0,x/1000|0);return (x/60|0)+':'+('0'+x%60).slice(-2)};
   mi={name:name};B('midi').classList.add('on');S.midiOn=true;if(o.award)o.award('pianist');
   midiT=setInterval(function(){
    var now=performance.now()-t0;
    while(i<md.ev.length&&md.ev[i].t<=now){var e=md.ev[i++];
     if(e.sus!=null){susMidi=e.sus;susSync()}
     else if(e.on){if(held[e.n])up(e.n,'auto');down(e.n,'auto',.35+e.v/127*.65)}
     else up(e.n,'auto');}
    lcdB.textContent=name.length>12?name.slice(0,12):name;lcdS.textContent=mm(now)+' / '+mm(md.dur)+'  ·  MIDI';
    if(i>=md.ev.length&&now>md.dur+400){stopMidi(true);S.midiOn=false;lcd('DONE',name,2000)}
   },8);
  });
 }
 var fileIn=root.querySelector('input[type=file]');
 fileIn.addEventListener('change',function(){if(fileIn.files[0])playMidi(fileIn.files[0]);fileIn.value=''});
 root.addEventListener('dragover',function(e){e.preventDefault()});
 root.addEventListener('drop',function(e){e.preventDefault();var f=e.dataTransfer&&e.dataTransfer.files[0];if(f)playMidi(f)});
 function rec(){
  if(S.rec){S.rec=false;B('rec').classList.remove('on');lcd('SAVED',S.recd.filter(function(x){return x[2]}).length+' NOTES',1500);return}
  stopAuto();S.rec=true;S.recd=[];S.recT=performance.now();B('rec').classList.add('on');lcd('REC','PLAY SOMETHING!');
 }
 function playRec(){
  if(S.rec)rec();
  if(B('play').classList.contains('on')){stopAuto();idle();return}
  if(!S.recd.length){lcd('EMPTY','PRESS REC FIRST',1500);return}
  stopAuto();B('play').classList.add('on');lcd('PLAYBACK','');var last=0;
  S.recd.forEach(function(x){auto.push(setTimeout(function(){x[2]?down(x[1],'auto'):up(x[1],'auto')},x[0]+200));last=x[0]});
  auto.push(setTimeout(function(){stopAuto();idle()},last+600));
 }

 /* ---- panel buttons ---- */
 root.addEventListener('click',function(e){
  if(e.target.closest('.x')){close();return}
  var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;if(b.blur)b.blur();
  if(a==='keys'){b.classList.toggle('on');root.classList.toggle('nokeys',!b.classList.contains('on'))}
  else if(a==='notes'){b.classList.toggle('on');root.classList.toggle('notes',b.classList.contains('on'))}
  else if(a==='map'){S.map=S.map==='real'?'max':'real';labels();lcd(S.map==='real'?'REAL':'MAX',S.map==='real'?'3 OCTAVES':'5 OCTAVES · SHIFT',1200)}
  else if(a==='scales'){S.sc=(S.sc+1)%SCALES.length;scales();lcd('SCALE',SCALES[S.sc][0],1400)}
  else if(a==='tr+'||a==='tr-'){for(var k in held)up(+k);S.tr=Math.max(-12,Math.min(12,S.tr+(a==='tr+'?1:-1)));lcd('TRANSP',(S.tr>0?'+':'')+S.tr+' SEMITONES',1200)}
  else if(a==='bpm+'||a==='bpm-'){S.bpm=Math.max(40,Math.min(240,S.bpm+(a==='bpm+'?5:-5)));if(S.metro)metro(true);lcd('TEMPO','♩ = '+S.bpm,1200)}
  else if(a==='sus'){susBtn=!susBtn;susSync();lcd('SUSTAIN',susBtn?'ON':'OFF',1000)}
  else if(a==='rev'){S.rev=(S.rev+1)%REVS.length;setRev(S.rev);lcd('REVERB',REVS[S.rev][0],1400)}
  else if(a==='snd'){S.snd=(S.snd+1)%SOUNDS.length;lcd('SOUND',SOUNDS[S.snd],1400)}
  else if(a==='metro')metro(!S.metro);
  else if(a==='song'){stopMidi(true);playSong()}
  else if(a==='midi'){if(midiT){stopMidi();S.midiOn=false}else fileIn.click()}
  else if(a==='rec')rec();
  else if(a==='play')playRec();
  keep();
 });
 /* ---- mouse and touch on the keys: press, and glide across while held ---- */
 var ptr={};
 keysEl.addEventListener('pointerdown',function(e){var k=e.target.closest('.w,.b');if(!k)return;e.preventDefault();ptr[e.pointerId]=+k.dataset.m;down(+k.dataset.m)});
 keysEl.addEventListener('pointermove',function(e){if(!(e.pointerId in ptr))return;var t=document.elementFromPoint(e.clientX,e.clientY),k=t&&t.closest&&t.closest('#pno .w,#pno .b');var m=k?+k.dataset.m:null;if(m!==ptr[e.pointerId]){if(ptr[e.pointerId]!=null)up(ptr[e.pointerId]);ptr[e.pointerId]=m;if(m!=null)down(m)}});
 var lift=function(e){if(!(e.pointerId in ptr))return;if(ptr[e.pointerId]!=null)up(ptr[e.pointerId]);delete ptr[e.pointerId]};
 addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
 /* ---- computer keyboard ---- */
 var codeNote={};
 function key(e){
  if(!st)return;e.stopImmediatePropagation();
  if(e.key==='Escape'){e.preventDefault();close();return}
  if(e.code==='Space'){e.preventDefault();if(!e.repeat){susKey=true;susSync()}return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  var map=S.map==='real'?REAL:(e.shiftKey?MAXS:MAX),n=map[e.code];if(!n)return;
  e.preventDefault();if(e.repeat)return;codeNote[e.code]=n.m;down(n.m);
 }
 function keyUp(e){
  if(!st)return;e.stopImmediatePropagation();
  if(e.code==='Space'){e.preventDefault();susKey=false;susSync();return}
  if(e.key==='Shift'){return}
  if(e.code in codeNote){up(codeNote[e.code]);delete codeNote[e.code]}
 }
 addEventListener('keydown',key,true);addEventListener('keyup',keyUp,true);
 function blur(){for(var k in held)up(+k);codeNote={};susKey=false;susSync()}
 addEventListener('blur',blur);

 function close(){
  if(!st)return;stopMidi(true);stopAuto();metro(false);susBtn=false;blur();for(var v=0;v<susp.length;v++)stopV(susp[v],true);
  for(var m in voices)stopV(voices[m],true);
  removeEventListener('keydown',key,true);removeEventListener('keyup',keyUp,true);removeEventListener('pointerup',lift);removeEventListener('pointercancel',lift);removeEventListener('blur',blur);
  root.remove();st=null;if(o.onClose)o.onClose();
 }
 st={close:close};
 labels();scales();setRev(S.rev);lcd('LOADING','REAL PIANO SAMPLES');
 if(!AC)lcd('NO AUDIO','CLICK TO ENABLE');
}
window.CaiPiano={open:open,close:function(){if(st)st.close()},isOpen:function(){return !!st}};
})();
