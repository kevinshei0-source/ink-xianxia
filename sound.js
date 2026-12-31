// 聲音：全部由程式即時演奏，沒有外部音檔。古箏（撥弦模擬）、簫、大鼓、木魚、鑼
let AC=null;const AU={},rr=(a,b)=>a+Math.random()*(b-a);
// 羽調五聲音階：La Do Re Mi Sol
const SC=[0,3,5,7,10],hz=(d,o=0)=>220*2**((SC[((d%5)+5)%5]+12*(Math.floor(d/5)+o))/12);
function setupAudio(C){const sr=C.sampleRate,G=(v,to)=>{const g=C.createGain();g.gain.value=v;g.connect(to);return g};
 const lim=C.createDynamicsCompressor();lim.threshold.value=-14;lim.ratio.value=7;lim.attack.value=.003;lim.release.value=.2;lim.connect(C.destination);
 AU.C=C;AU.out=G(.85,lim);AU.mus=G(0,AU.out);AU.sfx=G(1,AU.out);
 // 殘響：衰減的雜訊
 const ir=C.createBuffer(2,sr*1.9|0,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<d.length;i++){lp+=((Math.random()*2-1)-lp)*.35;d[i]=lp*(1-i/d.length)**3}}const cv=C.createConvolver();cv.buffer=ir;cv.connect(G(.75,AU.out));AU.rev=cv;AU.mrev=G(.42,cv);AU.mus.connect(AU.mrev);AU.srev=G(.22,cv);AU.sfx.connect(AU.srev);
 // 古箏音色：先算好五個基準音，其他音高用播放速度調整
 AU.str=[0,5,10,15,20].map(k=>{const f=hz(k,-1),N=Math.round(sr/f),L=sr*2.4|0,b=C.createBuffer(1,L,sr),d=b.getChannelData(0),s=new Float32Array(N);let p=0;for(let i=0;i<N;i++){p=p*.45+(Math.random()*2-1)*.55;s[i]=p}for(let i=0;i<N>>3;i++)s[i]*=i/(N>>3);const dc=s.reduce((a,b)=>a+b,0)/N;let mx=0;for(let i=0,j=0;i<L;i++){const n=(j+1)%N,v=s[j]-dc;s[j]=dc+((v+s[n]-dc)*.5)*(.9985-.00035*k/5);d[i]=v*Math.min(1,(L-i)/(sr*.3));mx=Math.max(mx,Math.abs(d[i]));j=n}for(let i=0;i<L;i++)d[i]/=mx;return{f:sr/N,b}});
 const nb=C.createBuffer(1,sr,sr),nd=nb.getChannelData(0);for(let i=0;i<sr;i++)nd[i]=Math.random()*2-1;AU.noise=nb}
const env=(t,v,a,d,to)=>{const g=AU.C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(to);return g};
function zheng(t,f,v,to=AU.mus,bend=0){let s=AU.str[0];for(const q of AU.str)if(Math.abs(Math.log(q.f/f))<Math.abs(Math.log(s.f/f)))s=q;const n=AU.C.createBufferSource(),g=AU.C.createGain();n.buffer=s.b;n.playbackRate.value=f/s.f;if(bend){n.playbackRate.setValueAtTime(f/s.f*2**(-bend/12),t);n.playbackRate.linearRampToValueAtTime(f/s.f,t+.13)}g.gain.value=v;n.connect(g).connect(to);n.start(t)}
function xiao(t,f,d,v,to=AU.mus){const C=AU.C,o=C.createOscillator(),o2=C.createOscillator(),l=C.createOscillator(),lg=C.createGain(),g=C.createGain(),h=C.createGain();o.type='sine';o2.type='triangle';o.frequency.setValueAtTime(f*.985,t);o.frequency.linearRampToValueAtTime(f,t+.09);o2.frequency.value=f*2;h.gain.value=.13;l.frequency.value=5;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.008,t+Math.min(.5,d*.6));l.connect(lg);lg.connect(o.frequency);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.1);g.gain.setValueAtTime(v*.9,t+d*.7);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);o2.connect(h).connect(g);g.connect(to);
 const n=noise(t,d,v*.16,f*2,2,to);for(const q of[o,o2,l]){q.start(t);q.stop(t+d+.05)}return n}
function noise(t,d,v,f,q=1,to=AU.sfx,f2=0,type='bandpass'){const C=AU.C,n=C.createBufferSource(),b=C.createBiquadFilter();n.buffer=AU.noise;n.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);n.connect(b).connect(env(t,v,Math.min(.02,d*.2),d,to));n.start(t,Math.random()*.8);n.stop(t+d+.05)}
function thud(t,f,f2,d,v,to=AU.sfx){const o=AU.C.createOscillator();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+d*.6);o.connect(env(t,v,.003,d,to));o.start(t);o.stop(t+d+.05)}
function metal(t,f,d,v,to=AU.sfx){for(const[r,a]of[[1,1],[2.76,.5],[5.4,.28],[8.9,.12]]){const o=AU.C.createOscillator();o.frequency.value=f*r;o.connect(env(t,v*a,.002,d/(1+r*.15),to));o.start(t);o.stop(t+d+.05)}}
const drum=(t,v)=>{thud(t,130,46,.42,v,AU.mus);noise(t,.07,v*.35,900,.8,AU.mus)},stick=(t,v)=>{thud(t,980,760,.05,v,AU.mus)},gong=(t,v,to=AU.mus)=>{metal(t,98,2.6,v,to);metal(t,147,1.8,v*.5,to)};
// 曲譜：數字是五聲音階的音級，. 休止，- 延長。一格是八分音符
const SONG={
 home:{bpm:62,ld:'4 - - 5 7 - 5 4 | 2 - - - 4 - 2 1 | 0 - 2 4 5 - 4 2 | 1 - - - - - . . | 5 - 7 9 10 - 9 7 | 9 - 7 5 7 - - - | 5 - 4 2 4 - 2 1 | 0 - - - - - . .',ar:['-5 0 2 4 5 4 2 0','-5 -1 1 4 5 4 1 -1','-3 0 2 5 7 5 2 0','-4 -1 1 4 6 4 1 -1']},
 war:{bpm:112,ld:'5 - 5 7 9 - 7 5 | 7 - 5 4 5 - - . | 4 - 4 5 7 - 5 4 | 2 4 5 4 2 - - . | 9 - 10 9 7 - 9 7 | 5 7 9 7 10 - - . | 9 7 5 7 5 4 2 4 | 5 - - - - . . .',ar:['0 5 2 5 4 5 2 5','0 5 2 5 4 7 5 4','-2 3 0 3 2 5 3 2','-1 4 1 4 2 4 1 -1']},
 boss:{bpm:134,ld:'5 5 . 5 7 5 4 . | 5 5 . 7 9 7 5 . | 10 - 9 7 9 - 7 5 | 7 5 4 2 4 - - . | 5 5 . 5 7 5 4 . | 7 7 . 9 10 9 7 . | 12 - 10 9 10 - 9 7 | 5 - - . 5 5 5 .',ar:['0 0 5 0 4 0 5 2','0 0 5 0 7 5 4 2','-2 -2 3 -2 2 -2 3 0','-1 -1 4 -1 2 4 1 -1']}};
for(const k in SONG){const s=SONG[k];s.n=s.ld.split('|').map(b=>b.trim().split(/\s+/));s.a=s.ar.map(b=>b.split(' ').map(Number))}
const MU={k:'',i:0,t:0,lv:0};
// 排好接下來的音。lv 越高，鼓和伴奏越密
function playStep(s,k,i,t,lv){const st=30/s.bpm,b=(i>>3)%8,j=i&7,n=s.n[b][j],a=s.a[(i>>3)%4],round=(i>>6)%2;
 if(k==='home'){if(j%2===0||a[j]>3)zheng(t,hz(a[j]),j?.2:.32);if(n!=='.'&&n!=='-'){let l=1;while(j+l<8&&s.n[b][j+l]==='-')l++;round?xiao(t,hz(+n,0),l*st*.98,.17):zheng(t,hz(+n,0),.42,AU.mus,l>2?2:0)}return}
 zheng(t,hz(a[j],-1+(k==='war'?1:0)),(j%4?.2:.34));if(lv>0&&j%2)zheng(t+st/2,hz(a[j]+5),.09);
 if(n!=='.'&&n!=='-'){let l=1;while(j+l<8&&s.n[b][j+l]==='-')l++;const f=hz(+n,0);if(round||k==='boss'){xiao(t,f,l*st*.96,.15)}if(!round||k==='boss'||lv>1)zheng(t,f,.36,AU.mus,l>2?2:0)}
 const D=k==='boss'?[1,0,.5,.7,1,0,.8,.5]:lv>1?[1,0,.45,0,.8,.4,0,.5]:lv>0?[1,0,0,.4,.7,0,0,0]:[.8,0,0,0,.45,0,0,0];if(D[j])drum(t,.5*D[j]);if(lv>0&&j%2===0)stick(t+st,.05);if(i%64===0)gong(t,.09)}
function musicTick(){if(!AC||AC.state!=='running')return;setMusic();if(!SV.mus)return;let k='home',lv=0;if(mode!=='home'&&G){const g=G;k=g.boss?'boss':'war';lv=g.t>185?2:g.t>60?1:0;if(mode==='end')k='home'}
 const now=AC.currentTime;if(MU.k!==k||MU.t<now-.5){MU.k=k;MU.i=0;MU.t=Math.max(MU.t,now+.08);if(k==='boss')gong(now+.05,.2)}const s=SONG[k];while(MU.t<now+.35){playStep(s,k,MU.i,MU.t+rr(0,.006),lv);MU.t+=30/s.bpm;MU.i=(MU.i+1)%128}}
setInterval(musicTick,110);
function setMusic(){if(!AC)return;const v=SV.mus?(mode==='pause'||mode==='pick'?.3:.62):0;AU.mus.gain.setTargetAtTime(v,AC.currentTime,.25)}
function wake(){try{if(!AC){AC=new(window.AudioContext||webkitAudioContext)();setupAudio(AC)}if(AC.state!=='running')AC.resume();setMusic()}catch{}}
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
// 音效：同一種聲音限制頻率，避免妖潮時糊成一片
const gate={},fx=(k,ms,f)=>{if(!SV.snd||!AC||AC.state!=='running')return;const n=performance.now();if(gate[k]>n)return;gate[k]=n+ms;f(AC.currentTime+.002)};
let gp=0,gpT=0;const buzz=p=>{try{SV.snd&&navigator.vibrate&&navigator.vibrate(p)}catch{}};
const SFX={
 note:i=>fx('n',30,t=>zheng(t,hz(i),.5,AU.sfx)),
 ui:()=>fx('u',40,t=>{thud(t,720,520,.07,.16);noise(t,.03,.08,2600)}),
 gem:()=>fx('g',55,t=>{const n=performance.now();gp=n-gpT<900?Math.min(gp+1,14):0;gpT=n;zheng(t,hz(5+gp),.13,AU.sfx)}),
 hit:()=>fx('h',55,t=>{thud(t,rr(190,240),80,.09,.17);noise(t,.05,.1,rr(1300,2100),.9)}),
 crit:()=>fx('cr',90,t=>{thud(t,170,48,.2,.34);noise(t,.09,.18,3200,.7);metal(t,rr(1150,1400),.28,.035)}),
 kill:()=>fx('k',65,t=>{noise(t,.17,.15,rr(700,950),.7,AU.sfx,180,'lowpass');thud(t,rr(120,150),52,.13,.2)}),
 cut:()=>fx('c',150,t=>{noise(t,.17,.12,rr(2400,3000),1.4,AU.sfx,700);metal(t,rr(1900,2300),.12,.008)}),
 slash:()=>fx('sl',110,t=>{noise(t,.22,.24,2600,1,AU.sfx,360);thud(t,150,60,.14,.16)}),
 wave:()=>fx('w',200,t=>{xiao(t,hz(5+(Math.random()*4|0)),.42,.13,AU.sfx)}),
 tal:()=>fx('ta',150,t=>noise(t,.12,.1,1500,1,AU.sfx,3400)),
 boom:()=>fx('b',110,t=>{thud(t,115,36,.34,.36);noise(t,.28,.2,900,.6,AU.sfx,120,'lowpass')}),
 bolt:()=>fx('bo',130,t=>{noise(t,.07,.28,4200,.6);noise(t+.03,.42,.18,700,.6,AU.sfx,90,'lowpass')}),
 fire:()=>fx('f',240,t=>noise(t,.45,.15,420,.7,AU.sfx,1400)),
 ice:()=>fx('i',200,t=>{for(let i=0;i<4;i++)metal(t+i*.035,1800+i*420,.25,.018)}),
 hurt:()=>fx('hu',200,t=>{thud(t,95,38,.32,.5);noise(t,.14,.22,480,.8);buzz(35)}),
 up:()=>fx('up',300,t=>[0,2,4,5,7,9,10].forEach((d,i)=>zheng(t+i*.045,hz(d+2),.34,AU.sfx))),
 rare:()=>fx('ra',400,t=>{[5,7,9,10,12,14].forEach((d,i)=>zheng(t+i*.07,hz(d),.4,AU.sfx));metal(t+.4,880,1.4,.05)}),
 act:()=>fx('a',300,t=>{noise(t,.38,.2,380,.9,AU.sfx,4200);thud(t+.3,150,30,.75,.6);noise(t+.3,.6,.26,2400,.5,AU.sfx,220,'lowpass');metal(t+.3,520,1.1,.06);buzz([20,40,60])}),
 boss:()=>fx('bs',900,t=>{gong(t,.3,AU.sfx);[0,.22,.4,.54,.64].forEach(d=>thud(t+d,110,40,.4,.4));buzz([60,60,120])}),
 win:()=>fx('wi',900,t=>{[0,2,4,5,7,9,10,12].forEach((d,i)=>zheng(t+i*.09,hz(d),.42,AU.sfx));gong(t+.75,.18,AU.sfx)}),
 lose:()=>fx('lo',900,t=>{[7,5,4,2,0].forEach((d,i)=>zheng(t+i*.26,hz(d,-1),.45,AU.sfx,1))})
};
