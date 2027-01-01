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
// ---- 更多樂器 ----
// 琵琶：短而亮，長音用輪指
function pipa(t,f,d,v,to=AU.mus){const n=d>.5?Math.min(10,d/.075|0):1;for(let i=0;i<n;i++){const g=env(t+i*.075,v*(i?.5:1),.002,n>1?.16:.5,to);zheng(t+i*.075,f,1,g)}}
// 二胡：帶滑音與揉弦
function erhu(t,f,d,v,from=0,to=AU.mus){const C=AU.C,o=C.createOscillator(),l=C.createOscillator(),lg=C.createGain(),lp=C.createBiquadFilter(),pk=C.createBiquadFilter(),g=C.createGain();o.type='sawtooth';o.frequency.setValueAtTime(from||f*.95,t);o.frequency.exponentialRampToValueAtTime(f,t+.1);l.frequency.value=5.6;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.011,t+Math.min(.45,d*.7));l.connect(lg).connect(o.frequency);lp.type='lowpass';lp.frequency.value=Math.min(3200,f*4.5);pk.type='peaking';pk.frequency.value=1100;pk.gain.value=7;pk.Q.value=1.2;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.07);g.gain.setValueAtTime(v*.85,t+d*.75);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(lp).connect(pk).connect(g).connect(to);for(const q of[o,l]){q.start(t);q.stop(t+d+.05)}}
const bell=(t,f,v)=>metal(t,f,1.5,v,AU.mus);
// ---- 曲譜 ----
// 數字是五聲音階的音級，. 休止，- 延長，一格是八分音符。A、B 是兩段旋律，f 是段落順序（- 是只有伴奏和鼓的過門）
// sc 調式、rt 移調、m 一小節幾格、ld 每段輪流的主奏：z 古箏、x 簫、d 笛、p 琵琶、e 二胡；bk 伴奏；r 鼓點（疏、中、密）
const YU=[0,3,5,7,10],GO=[0,2,4,7,9],ZI=[0,2,5,7,9],SA=[0,2,5,7,10],XI=[0,1,4,7,8],
 DRA=['x...o...','x..oo...','x.o.xo.o'],DRB=['x..xo...','x..xo.o.','x.oxo.oo'],DRC=['x..o..o.','x.oo.xo.','x.ooxxo.'],DRD=['x..o..','x..o.o','x.oxo.'],DRE=['x.oox.oo','x.oox.oo','xoooxoxo'],DRF=['x.ox.o','x.ox.o','xooxoo'];
const SONG={
 home:{n:'山門夜雨',h:1,bpm:62,sc:YU,f:'ABA-BA',ld:'zxezx',A:'4 - - 5 7 - 5 4 | 2 - - - 4 - 2 1 | 0 - 2 4 5 - 4 2 | 1 - - - - - . . | 5 - 7 9 10 - 9 7 | 9 - 7 5 7 - - - | 5 - 4 2 4 - 2 1 | 0 - - - - - . .',B:'7 - - 9 10 - 9 - | 7 - 5 - 4 - - - | 5 - - 7 9 - 7 - | 5 - - - - - . . | 4 - 5 4 2 - 4 - | 5 - 7 5 4 - 2 - | 1 - 2 - 4 - 1 - | 0 - - - - - . .',a:['-5 0 2 4 5 4 2 0','-5 -1 1 4 5 4 1 -1','-3 0 2 5 7 5 2 0','-4 -1 1 4 6 4 1 -1']},
 tea:{n:'煮茶',h:1,bpm:78,m:6,sc:GO,rt:3,f:'AB-AAB',ld:'dzxz',A:'4 - 5 7 - 5 | 4 - 2 4 - - | 5 - 7 9 - 7 | 5 - - . . . | 7 - 9 10 - 9 | 7 - 5 4 - 2 | 4 - 5 2 - 1 | 0 - - . . .',B:'9 - 10 12 - 10 | 9 - 7 9 - - | 7 - 9 10 - 9 | 7 - - . . . | 5 - 7 9 - 7 | 5 - 4 2 - 4 | 5 - 4 2 - 1 | 0 - - - - .',a:['-5 0 2 4 2 0','-3 0 2 5 2 0','-4 -1 1 4 1 -1','-5 0 2 5 4 2']},
 snow:{n:'聽雪',h:1,bpm:54,sc:SA,rt:-2,f:'AB-BA',ld:'xezx',bk:'b',A:'0 - - 2 4 - - - | 5 - 4 2 4 - - . | 7 - - 5 4 - 2 - | 1 - - - - - . . | 0 - - 2 4 - 5 - | 7 - 9 - 7 - - . | 5 - 4 - 2 - 1 - | 0 - - - - - . .',B:'10 - - 9 7 - - - | 9 - 7 5 7 - - . | 5 - - 7 5 - 4 - | 2 - - - - - . . | 4 - 5 - 7 - 9 - | 10 - 9 7 5 - - . | 4 - 2 - 4 - 1 - | 0 - - - - - . .',a:['-5 0 4 2 5 4 2 0','-3 0 4 2 5 4 2 0','-4 1 4 2 6 4 2 1','-5 0 4 2 7 5 4 2']},
 war:{n:'竹影',ar:0,bpm:112,sc:YU,f:'AB-ABA',ld:'zxpxz',r:DRA,A:'5 - 5 7 9 - 7 5 | 7 - 5 4 5 - - . | 4 - 4 5 7 - 5 4 | 2 4 5 4 2 - - . | 9 - 10 9 7 - 9 7 | 5 7 9 7 10 - - . | 9 7 5 7 5 4 2 4 | 5 - - - - . . .',B:'5 - 4 5 7 - 9 - | 10 - 9 7 9 - - . | 7 - 5 7 9 - 7 5 | 4 - - - - . . . | 2 - 4 2 5 - 4 2 | 4 - 5 4 7 - 5 . | 9 7 5 4 5 4 2 1 | 0 - - - . . . .',a:['0 5 2 5 4 5 2 5','0 5 2 5 4 7 5 4','-2 3 0 3 2 5 3 2','-1 4 1 4 2 4 1 -1']},
 ice:{n:'寒潭映月',ar:1,bpm:102,sc:YU,rt:-2,f:'A-BAB',ld:'xezx',bk:'b',r:DRB,A:'9 - - 7 5 - 4 - | 5 - - - . . 4 5 | 7 - - 5 4 - 2 - | 4 - - - . . 2 4 | 5 - 7 - 9 - 10 - | 9 - 7 5 7 - - . | 5 4 5 7 5 - 4 2 | 0 - - - - . . .',B:'12 - - 10 9 - 7 - | 9 - - - . . 7 9 | 10 - - 9 7 - 5 - | 7 - - - . . 5 7 | 9 7 5 7 9 - 7 - | 5 4 2 4 5 - - . | 4 - 2 - 1 - 2 - | 0 - - - - . . .',a:['0 4 7 4 5 4 2 4','-2 2 5 2 4 2 0 2','-3 0 4 0 2 4 2 0','-1 2 4 2 5 4 2 1']},
 fire:{n:'石榴裙',ar:2,bpm:126,sc:XI,rt:-3,f:'AAB-AB',ld:'pdpez',r:DRC,A:'5 . 5 6 7 6 5 . | 7 - 6 5 6 - - . | 5 . 5 6 7 8 7 . | 6 5 6 7 5 - - . | 7 . 7 8 9 8 7 . | 8 - 7 6 7 - - . | 5 6 7 6 5 3 2 3 | 5 - - . 5 5 5 .',B:'10 - 9 8 7 - 8 9 | 10 - - . 9 8 7 . | 8 - 7 6 5 - 6 7 | 8 - - . 7 6 5 . | 5 7 5 7 8 7 6 5 | 6 8 6 8 9 8 7 6 | 7 6 5 3 2 3 5 6 | 5 - - . . . . .',a:['0 5 3 5 0 5 3 2','0 5 3 5 0 6 5 3','-2 3 0 3 -2 3 2 0','0 5 3 2 0 3 2 1']},
 field:{n:'點將',ar:3,bpm:100,sc:SA,rt:-4,f:'AB-AAB',ld:'ezxe',r:DRB,A:'0 - - 0 2 - 0 - | 4 - - - 2 - 0 . | 0 - - 0 2 - 4 - | 5 - - - - - . . | 7 - - 7 5 - 4 - | 5 - 4 2 4 - - . | 2 - 4 2 0 - -1 - | 0 - - - - . . .',B:'5 - 7 - 9 - - 7 | 9 - - - 7 - 5 . | 7 - 5 - 4 - - 2 | 4 - - - - . . . | 5 - 7 - 9 - 10 - | 12 - 10 9 7 - - . | 9 - 7 5 4 - 2 - | 0 - - - - . . .',a:['0 0 5 0 4 0 5 4','0 0 5 0 2 0 4 2','-2 -2 3 -2 2 -2 3 2','-1 -1 4 -1 0 0 4 2']},
 sky:{n:'天門',ar:4,bpm:116,sc:GO,rt:3,f:'AB-BAB',ld:'pzdx',bk:'b',r:DRA,A:'4 5 7 - 5 4 2 4 | 5 - - - 7 - - . | 9 - 7 5 7 - 5 4 | 2 - - - - . . . | 4 5 7 - 9 10 9 7 | 10 - - - 9 - 7 . | 9 7 5 7 5 4 2 1 | 0 - - - - . . .',B:'10 - 12 10 9 - 7 - | 9 - 10 9 7 - 5 - | 7 - 9 7 5 - 4 - | 5 - 7 5 4 - 2 . | 5 5 7 7 9 9 10 10 | 12 - 10 9 10 - - . | 9 7 5 4 5 4 2 1 | 0 - - - - . . .',a:['0 4 7 5 9 7 5 4','-2 2 5 4 7 5 4 2','-1 3 6 4 8 6 4 3','0 4 5 4 7 5 4 2']},
 lotus:{n:'採蓮',ar:5,bpm:108,m:6,sc:ZI,f:'AAB-AB',ld:'dzdx',r:DRD,A:'4 5 7 5 4 2 | 4 - - 2 - . | 4 5 7 9 7 5 | 7 - - 5 - . | 9 10 9 7 5 7 | 9 - 7 5 - 4 | 2 4 5 4 2 1 | 0 - - . . .',B:'9 - 7 9 10 9 | 7 - 5 7 - . | 5 - 4 5 7 5 | 4 - 2 4 - . | 7 9 7 5 4 5 | 7 5 4 2 4 2 | 1 2 4 2 1 -1 | 0 - - . . .',a:['0 4 5 7 5 4','-2 3 5 7 5 3','-3 2 4 5 4 2','0 4 5 4 2 0']},
 lamp:{n:'燈市',ar:6,bpm:120,sc:YU,rt:-3,f:'AB-AAB',ld:'pexp',r:DRC,A:'0 . 2 4 . 5 4 2 | 4 . . 5 4 2 0 . | 0 . 2 4 . 5 7 5 | 4 - - - - . . . | 7 . 5 7 . 9 7 5 | 4 . . 5 7 5 4 . | 2 4 2 0 -1 0 2 -1 | 0 - - - . . . .',B:'9 - 7 5 9 - 7 5 | 7 - - - - . 5 7 | 9 - 10 9 7 - 5 4 | 5 - - - - . . . | 4 5 4 2 4 5 7 5 | 9 7 5 4 5 4 2 0 | 2 . 4 . 2 . -1 . | 0 - - - . . . .',a:['0 . 5 4 0 . 5 2','0 . 5 4 2 . 4 2','-2 . 3 2 -2 . 3 0','-1 . 4 2 -1 . 2 1']},
 peach:{n:'落花',ar:7,bpm:96,sc:GO,rt:-2,f:'A-BAB',ld:'dxzd',r:DRB,A:'7 - 5 4 5 - 4 2 | 4 - - 5 4 - - . | 2 - 4 5 7 - 9 7 | 5 - - - - . . . | 7 - 5 4 5 - 7 9 | 10 - - 9 7 - - . | 5 - 7 5 4 2 1 2 | 0 - - - - . . .',B:'9 9 10 9 7 - 5 - | 7 7 9 7 5 - 4 - | 5 5 7 5 4 - 2 - | 4 - - - - . . . | 0 2 4 5 7 - 5 - | 4 5 7 9 10 - 9 - | 7 - 5 - 4 2 1 - | 0 - - - - . . .',a:['0 4 5 7 9 7 5 4','-2 2 5 4 7 5 4 2','-1 3 4 6 8 6 4 3','0 4 5 7 5 4 2 4']},
 boss:{n:'斷江',bs:1,bpm:134,sc:YU,f:'AABA-B',ld:'zpxe',dbl:1,r:DRE,A:'5 5 . 5 7 5 4 . | 5 5 . 7 9 7 5 . | 10 - 9 7 9 - 7 5 | 7 5 4 2 4 - - . | 5 5 . 5 7 5 4 . | 7 7 . 9 10 9 7 . | 12 - 10 9 10 - 9 7 | 5 - - . 5 5 5 .',B:'9 . 9 10 12 . 10 9 | 10 . 10 9 7 5 7 . | 9 . 9 10 12 . 10 12 | 14 - 12 10 12 - - . | 7 7 5 7 9 9 7 9 | 10 9 7 5 7 5 4 2 | 4 4 5 5 7 7 9 9 | 10 - - . 5 5 5 .',a:['0 0 5 0 4 0 5 2','0 0 5 0 7 5 4 2','-2 -2 3 -2 2 -2 3 0','-1 -1 4 -1 2 4 1 -1']},
 boss2:{n:'問心',bs:1,bpm:132,m:6,sc:YU,rt:-4,f:'AAB-AB',ld:'epxe',dbl:1,r:DRF,A:'0 0 2 0 4 2 | 0 0 2 0 5 4 | 7 - 5 4 5 4 | 2 - - 0 0 . | 0 0 2 0 4 2 | 5 5 7 5 9 7 | 10 - 9 7 5 4 | 5 - - 5 5 .',B:'12 - - 10 - 9 | 10 - - 9 - 7 | 9 - - 7 - 5 | 7 5 4 5 - . | 4 5 7 4 5 7 | 5 7 9 5 7 9 | 10 9 7 5 4 2 | 0 - - 0 0 .',a:['0 5 4 0 5 2','0 5 4 0 7 5','-2 3 2 -2 3 0','-1 4 2 -1 4 1']},
 boss3:{n:'天劫',bs:1,bpm:140,sc:XI,rt:-5,f:'AB-AAB',ld:'pezx',dbl:1,r:DRE,A:'5 . 5 6 5 . 8 . | 5 . 5 6 8 9 8 . | 10 - 9 8 6 - 5 6 | 5 - - . 5 5 5 . | 5 . 5 6 5 . 10 . | 10 . 10 11 10 9 8 . | 13 - 12 11 10 9 8 6 | 5 - - . 5 5 5 .',B:'10 - - 9 8 - 7 - | 8 - - 7 5 - - . | 7 - - 6 5 - 3 - | 5 - - - . . . . | 5 6 5 3 5 6 7 6 | 8 7 5 6 5 3 1 3 | 5 5 8 8 7 7 6 6 | 5 - - . 5 5 5 .',a:['0 0 5 0 3 0 5 1','0 0 5 0 3 5 3 1','-2 -2 3 -2 1 -2 3 0','0 0 5 3 0 3 1 0']}};
for(const k in SONG){const s=SONG[k];s.m=s.m||8;s.k=k;for(const q of'AB')s[q]=s[q].split('|').map(b=>b.trim().split(/\s+/));s.a=s.a.map(b=>b.split(' '));s.bars=[];let p=0;for(const c of s.f){const n=c==='-'?4:8;for(let b=0;b<n;b++)s.bars.push([c,b,c==='-'?-1:p]);if(c!=='-')p++}s.N=s.bars.length*s.m}
const pit=(s,d,o=0)=>220*2**((s.sc[((d%5)+5)%5]+(s.rt||0)+12*(Math.floor(d/5)+o))/12);
// pv 是設定頁試聽的曲子
const MU={k:'',i:0,t:0,lv:0,pv:'',n:0,hk:'home',lf:0};
function lead(s,q,t,d,l,v){const f=pit(s,d);if(q==='x')xiao(t,f,l*.98,.16*v);else if(q==='d')xiao(t,f*(f<420?2:1),l*.94,.12*v);else if(q==='e'){erhu(t,f,l*.98,.085*v,MU.lf);MU.lf=f}else if(q==='p')pipa(t,f,l,.5*v);else zheng(t,f,.4*v,AU.mus,l>.5?2:0);if(q!=='e')MU.lf=0}
// 排好接下來的音。lv 越高，鼓和伴奏越密；cy 是這首曲子第幾遍，第二遍起換主奏
function playStep(s,i,t,lv,cy){const st=30/s.bpm,m=s.m,j=i%m,[c,b,p]=s.bars[(i/m|0)%s.bars.length],war=!s.h,A=s.a[(c==='B'?b+2:b)%4][j],a=A==='.'?null:+A,half=m/2;
 if(a!==null)if(war){zheng(t,pit(s,a,s.bs?-1:0),j%half?.2:.34);if(lv>0&&j%2)zheng(t+st/2,pit(s,a+5),.09)}else if(j%2===0||a>3)zheng(t,pit(s,a),j?.2:.32);
 if(s.bk==='b'&&j===0&&b%2===0)bell(t,pit(s,(a||0)+5),.05);
 if(c!=='-'){const n=s[c][b][j];if(n!=='.'&&n!=='-'){let l=1;while(j+l<m&&s[c][b][j+l]==='-')l++;const q=s.ld[(p+cy*2)%s.ld.length],d=+n;lead(s,q,t,d,l*st,1);if(s.dbl||(lv>1&&q!=='z'))zheng(t,pit(s,d),.24);
   // 第二遍起偶爾加裝飾音與高八度的回聲
   if(cy&&q==='z'&&l>1&&Math.random()<.35)zheng(t-.06,pit(s,d+1),.16);if(cy&&l>2&&Math.random()<.3)zheng(t+st*1.5,pit(s,d+5),.1)}else if(n==='.')MU.lf=0}
 else if(!war&&b%2&&j%2===0)zheng(t,pit(s,(a||0)+5),.14);
 if(war){const D=s.r[c==='-'?2:lv][j];if(D==='x')drum(t,.48);else if(D==='o')drum(t,lv>1?.26:.21);if((lv>0||c==='-')&&j%2===0)stick(t+st,.05);if(b===0&&j===0)gong(t,.08);if(c==='-'&&b===3&&j>=half)drum(t+st/2,.3)}}
const songs=f=>Object.keys(SONG).filter(k=>f(SONG[k])),HSONG=songs(s=>s.h),WSONG=songs(s=>!s.h&&!s.bs);
// 現在該放哪一首：試聽 ＞ 妖王 ＞ 玩家指定 ＞ 跟著地圖
function songNow(){if(mode!=='home'&&mode!=='end'&&G){const g=G;if(g.boss)return g.boss.boss===1?'boss':g.area===4||g.lv0>9?'boss3':'boss2';const w=SV.mw||'auto';if(SONG[w])return w;if(w==='mix')return g.sg||(g.sg=WSONG[Math.random()*WSONG.length|0]);return WSONG.find(k=>SONG[k].ar===g.area)||'war'}
 if(MU.pv)return MU.pv;const h=SV.mh||'auto';return SONG[h]?h:MU.hk}
function musicTick(){if(!AC||AC.state!=='running')return;setMusic();if(!SV.mus)return;const g=mode!=='home'&&mode!=='end'&&G,k=songNow(),lv=g?g.t>185?2:g.t>60?1:0:MU.pv?1:0,now=AC.currentTime;
 if(MU.k!==k||MU.t<now-.5){MU.k=k;MU.i=0;MU.n=0;MU.lf=0;MU.t=Math.max(Math.min(MU.t,now+.4),now+.08);if(SONG[k].bs)gong(now+.05,.2)}
 while(MU.t<now+.35){const s=SONG[MU.k];playStep(s,MU.i,MU.t+rr(0,.006),lv,MU.n);MU.t+=30/s.bpm;if(++MU.i>=s.N){MU.i=0;MU.n++;if(s.h&&!MU.pv&&!SONG[SV.mh]){const o=HSONG.filter(x=>x!==MU.hk);MU.hk=MU.k=o[Math.random()*o.length|0];MU.n=0;MU.t+=1.2}}}}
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
