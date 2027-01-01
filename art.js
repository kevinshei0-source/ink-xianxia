// 繪圖：人物、妖怪、山水、招式都用 img/ 的拼圖，這裡負責取格、飄動與結算畫
const TAU=Math.PI*2,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const seeded=s=>()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
const mk=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const INK='#22252a',PAPER='#efe6d2';
function shape(c,f,col){c.beginPath();f(c);c.fillStyle=col;c.fill()}
// 粗細會變的毛筆線
function stroke(c,pts,w,col,dry=0){
 const [x0,y0,x1,y1,x2,y2]=pts;c.strokeStyle=col;c.lineCap='round';let px=x0,py=y0;const n=14;
 for(let i=1;i<=n;i++){const t=i/n,u=1-t,x=u*u*x0+2*u*t*x1+t*t*x2,y=u*u*y0+2*u*t*y1+t*t*y2;
  if(!(dry&&t>.55&&i%2)){c.lineWidth=Math.max(.25,w*Math.sin(Math.PI*(.12+.88*t))*(1-.25*t));c.beginPath();c.moveTo(px,py);c.lineTo(x,y);c.stroke()}px=x;py=y}
}
// 拼圖：k 是檔名，i 是第幾格
const ready=m=>!!m&&m.complete===true&&m.naturalWidth>0,SH={},COL={fx0:3,fx1:3,fx2:3,fx3:3,fxc:3,ax0:3,ax1:3,ax2:3,ax3:3,ay0:3,ay1:3,ay2:3,ay3:3,foes:3,boss:3,scn:3,foes2:3,scn2:3,ice:3,foes3:3,foes4:3,foes5:3,scn3:3,scn4:3,scn5:3,ob3:3,ob4:3,ob5:3,mot:3,mot2:3,spi:2,bz:3,cz:3};
const load=n=>{const m=new Image();m.src='img/'+n+'.webp';return m};for(const k in COL)if(!/^(foes|scn|ob)[345]$/.test(k))SH[k]=load(k);for(const f of['bz','cz'])for(let T=0;T<4;T++){SH[f+T]=SH[f];COL[f+T]=3}const PAPIMG=load('paper');
// VA：大範圍特效的濃淡，場上越多就越淡（見 game.js 的 veil）
let VA=1,WD=0;function dr(c,k,i,x,y,w,h=w){if(VA<1){const a=c.globalAlpha,v=VA;VA=1;WD=1;c.globalAlpha=a*v;dr(c,k,i,x,y,w,h);WD=0;c.globalAlpha=a;VA=v;return}const m=SH[k];if(!ready(m))return;if(CP&&TS[k]!==undefined){c.drawImage(tint(k,i),x,y,w,h);return}const n=COL[k],s=m.naturalWidth/n;if(k==='fxc'&&i===7){c.drawImage(TN.smk||(TN.smk=mk(s,s,q=>{const p=()=>q.drawImage(m,i%n*s,(i/n|0)*s,s,s,0,0,s,s);p();q.globalCompositeOperation='saturation';q.fillStyle='#777';q.fillRect(0,0,s,s);q.globalCompositeOperation='destination-in';p()})),x,y,w,h);return}c.drawImage(m,i%n*s,(i/n|0)*s,s,s,x,y,w,h)}
// 每位角色五套造型：空字串是入門就有的，1～4 從仙緣得到
const IMG={},ANC={qing:.66,mo:.66,li:.71,qing1:.68,qing2:.69,mo1:.61,mo2:.66,li1:.66,li2:.78,yan:.68,yan1:.72,yan2:.76,qing3:.74,qing4:.82,mo3:.74,mo4:.74,li3:.66,li4:.75,yan3:.73,yan4:.75},HF={},HN=10;
const im=k=>IMG[k]||(IMG[k]=load(k));for(const k of['','-run'])im('qing'+k);
function heroFrame(id,n,dark){const m=im(id+'-run'),k=id+n+(dark?'d':'');if(!ready(m))return null;return HF[k]||(HF[k]=(()=>{const h=250,s=h/m.naturalHeight,w=m.naturalWidth*s|0;let f=mk(w+24,h+30,c=>{c.imageSmoothingQuality='high';for(let x=0;x<w;x+=3){const q=Math.max(0,.62-x/w)/.62,dy=Math.sin(x*.05+n/HN*TAU)*12*q**1.2;c.drawImage(m,x/s,0,3.6/s,m.naturalHeight,x+12,15+dy,3.6,h)}
 if(dark){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(10,10,14,.84)';c.fillRect(0,0,w+24,h+30)}});if(dark){const b=f;f=mk(w+24,h+30,c=>{c.shadowColor='#e0301f';c.shadowBlur=12;c.drawImage(b,0,0);c.drawImage(b,0,0)})}f.ax=12+w*ANC[id];f.ay=h+13;return f})())}
// 腳底為原點，h 為身高
function drawHero(c,id,h,t,mv,dark){const f=heroFrame(id,(t*(mv?13:6)|0)%HN,dark);if(!f)return;const s=h/250;c.save();c.translate(0,Math.sin(t*(mv?9:3))*(mv?2.4:1.2)-2);if(mv)c.rotate(.05);c.scale(s,s);c.drawImage(f,-f.ax,-f.ay);c.restore()}
const QG=['#8a857a','#3f8a6a','#2f62a0','#7d4a8c','#b03a28','#b8862c','#8fa3b8'],PEARL=['#9cc4bd','#c9aac6','#dcc48e','#9db4d6'];
function talis(c,s=1){c.scale(s,s);c.fillStyle='#e8c766';c.fillRect(-4,-8,8,16);c.strokeStyle='#8a4a1c';c.lineWidth=1;c.beginPath();c.moveTo(0,-6);c.lineTo(0,6);c.moveTo(-2.5,-3);c.lineTo(2.5,-3);c.moveTo(-2.5,1);c.lineTo(2.5,3);c.stroke()}
// 遠山
function hills(c,w,y,h,seed,al,col='34,37,42'){
 const r=seeded(seed),pts=[];for(let i=0;i<=12;i++)pts.push([w*i/12,y-h*(.25+.75*Math.abs(Math.sin(i*1.35+seed))*(.6+.4*r()))]);
 const g=c.createLinearGradient(0,y-h,0,y);g.addColorStop(0,`rgba(${col},${al})`);g.addColorStop(1,`rgba(${col},0)`);
 c.beginPath();c.moveTo(-9,y);c.lineTo(-9,pts[0][1]);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];c.quadraticCurveTo(a[0]+(b[0]-a[0])*.6,Math.min(a[1],b[1])-h*.05,b[0],b[1])}c.lineTo(w+9,y);c.fillStyle=g;c.fill();
 for(let i=1;i<12;i++)for(let k=0;k<3;k++){const q=pts[i];stroke(c,[q[0]+k*5,q[1]+4+k*3,q[0]+8+r()*12,q[1]+h*.15,q[0]+r()*26-6,q[1]+h*(.2+r()*.25)],1+r()*2,`rgba(${col},${al*.45})`,1)}
}
function pine(c,x,y,s,al=1){c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha*=al;stroke(c,[0,0,-9,-22,4,-40],6.5,INK,1);stroke(c,[2,-36,9,-48,0,-60],4,INK);stroke(c,[-2,-24,12,-32,27,-30],3,INK);stroke(c,[-1,-36,-13,-42,-25,-39],2.6,INK);
 for(const [a,b,d] of[[0,-61,15],[9,-52,14],[-9,-50,13],[25,-32,16],[13,-37,11],[-24,-41,14]]){shape(c,c=>c.ellipse(a,b,d,d*.24,0,0,TAU),'rgba(34,52,48,.4)');for(let i=0;i<17;i++){const q=(i/8-1)*d;stroke(c,[a+q*.9,b+2,a+q,b-2,a+q*1.08,b-3-(1-Math.abs(q/d))*5],1.1,'rgba(34,52,48,.75)')}}c.restore()}
function maple(c,w,h){const r=seeded(7);stroke(c,[w+10,h*.06,w*.82,h*.13,w*.58,h*.1],11,'#3a3230',1);stroke(c,[w*.86,h*.11,w*.8,h*.19,w*.7,h*.23],6,'#3a3230',1);stroke(c,[w*.75,h*.115,w*.68,h*.06,w*.6,h*.045],4,'#3a3230',1);
 for(let i=0;i<120;i++){const x=w*(.55+r()*.47),y=h*(.01+r()*.2+(x/w-.55)*.13),s=3+r()*6;c.save();c.translate(x,y);c.rotate(r()*6);c.globalAlpha=.45+r()*.5;shape(c,c=>{for(let k=0;k<5;k++){const a=k*TAU/5;c.moveTo(0,0);c.quadraticCurveTo(Math.cos(a-.4)*s*.7,Math.sin(a-.4)*s*.7,Math.cos(a)*s,Math.sin(a)*s);c.quadraticCurveTo(Math.cos(a+.4)*s*.7,Math.sin(a+.4)*s*.7,0,0)}},['#a8462c','#bf6236','#8c3a28'][i%3]);c.restore()}}
// 立繪：緩慢呼吸、飄葉。doll 為真時是裝備頁的試衣台（人物完整入鏡）
// st：畫去背立繪；沒有就畫有場景的造型圖
function portrait(cv,lk,eq,t,doll,st){if(st)return standee(cv,lk,t,doll);const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight,id=lk.replace(/\d/,''),m=im(lk);if(!w)return;if(cv.width!==(w*d|0)||cv.height!==(h*d|0)){cv.width=w*d;cv.height=h*d}
 const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.fillStyle='#efece5';c.fillRect(0,0,w,h);if(!ready(m))return;const b=1.015+.012*Math.sin(t*.9),z=(doll?h*1.02/m.naturalHeight:Math.max(w/m.naturalWidth,h*.83/m.naturalHeight))*b,W=m.naturalWidth*z,H=m.naturalHeight*z,x0=(w-W)*(doll?.5:{qing:.55,mo:.5,li:.5,yan:.42,yan2:.9}[lk]??.5),y0=doll?(h-H)/2:-H*.012;c.imageSmoothingQuality='high';c.drawImage(m,x0,y0,W,H);
 for(let i=0;i<9;i++){const u=(t*.045*(1+i%3*.3)+i*.37)%1,x=w*(1.05-u*.9)+Math.sin(t+i*2)*22-(i%4)*30,y=h*u*.8;c.save();c.translate(x,y);c.rotate(t*.8+i);c.globalAlpha=.7*Math.sin(u*Math.PI);shape(c,c=>c.ellipse(0,0,5.5,2.3,0,0,TAU),id==='mo'?INK:'#b4512f');c.restore()}c.globalAlpha=1}
// 立繪站在一張素紙上，腳下一抹淡墨；首頁下半有文字，人要往上收
function standee(cv,lk,t,doll){const d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight,m=im(lk+'-st');if(!w)return;if(cv.width!==(w*d|0)||cv.height!==(h*d|0)){cv.width=w*d;cv.height=h*d}
 const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);if(doll){c.fillStyle='#fff';c.fillRect(0,0,w,h)}else{c.fillStyle='#f3ecdc';c.fillRect(0,0,w,h);const P=paper();for(let x=0;x<w;x+=512)for(let y=0;y<h;y+=512)c.drawImage(P,x,y,512,512)}if(!ready(m))return;
 const H=doll?h*.96:h*.84,bt=doll?h*.975:H+6,W=H*m.naturalWidth/m.naturalHeight,x=w*(doll?.5:.57),b=1+.006*Math.sin(t*1.3);
 c.save();c.translate(x,bt-3);c.scale(1,.13);const g=c.createRadialGradient(0,0,4,0,0,W*.44);g.addColorStop(0,'rgba(40,44,48,.3)');g.addColorStop(1,'rgba(40,44,48,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,W*.44,0,TAU);c.fill();c.restore();
 c.imageSmoothingQuality='high';c.drawImage(m,x-W/2,bt-H*b,W,H*b)}
// 妖怪：第幾格、畫多大
const FI={ghost:0,fox:1,ox:2,crow:3,lamp:4,elite:5},FZ={ghost:80,fox:78,ox:100,crow:86,lamp:80,elite:158},FW={};
// 依螢幕倍率先縮好存起來，邊緣才不會有鋸齒；red 是受擊時的朱砂閃
function foeSp(i,s,red){const F=FOEK[G?G.area:0];if(!ready(SH[F]))return null;const p=Math.ceil(s*Z*DP),k=F+i+(red?'r':''),o=FW[k];if(o&&o.width===p)return o;return FW[k]=mk(p,p,c=>{c.imageSmoothingQuality='high';dr(c,F,i,0,0,p);if(red){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(178,50,34,.72)';c.fillRect(0,0,p,p)}})}
const SPL=[...Array(6)].map((_,k)=>mk(96,96,c=>{const r=seeded(k*77+5);c.translate(48,48);c.fillStyle=INK;for(let i=0;i<17;i++){const a=r()*TAU,q=r()*r()*40,s=(1-q/44)*9*r()+1.5;c.beginPath();c.ellipse(Math.cos(a)*q,Math.sin(a)*q,s*1.3,s,a,0,TAU);c.fill()}c.beginPath();c.arc(0,0,10,0,TAU);c.fill()}));
const PAP=mk(512,512,c=>{c.fillStyle=PAPER;c.fillRect(0,0,512,512);const r=seeded(4);for(let i=0;i<900;i++){c.fillStyle=`rgba(${r()>.5?'255,252,240':'120,100,70'},${.03+r()*.05})`;c.fillRect(r()*512,r()*512,1+r()*9,1)}});
const paper=()=>ready(PAPIMG)?PAPIMG:PAP;
// 地景：草、石、山、松、雲、樓閣、竹、蓮、石燈。境界越高，浮現越多
const SR=[0,0,1,2,3,4,1,2,3],SW=[96,130,330,215,290,270,190,150,105];
// 結算畫作
function painting(R){return mk(600,800,(c,w,h)=>{
 c.drawImage(paper(),0,0,w,w);c.drawImage(paper(),0,w,w,w);const L=R.realm,N=SCN[R.area||0];if(R.area){c.fillStyle=WASH[R.area];c.fillRect(0,0,w,h)}shape(c,c=>c.arc(w*.72,150,46,0,TAU),'rgba(200,90,50,.5)');
 if(L>=1)hills(c,w,430,280,3,.28);if(L>=1)hills(c,w,540,230,8,.4);if(L>=3)for(let i=0;i<5;i++)stroke(c,[-20,370+i*12,250,330+i*22,620,390+i*9],9,'rgba(247,242,228,.75)',1);
 if(L>=1){c.globalAlpha=.85;dr(c,N,2,20,150,420);c.globalAlpha=1}if(L>=4)dr(c,N,5,330,190,250);hills(c,w,690,130,5,.6);if(L>=2){dr(c,N,3,-30,450,270);dr(c,N,6,130,560,150)}dr(c,N,1,440,600,170);
 const r=seeded(R.kills+11);for(let i=0;i<Math.min(46,R.kills/18);i++){const s=20+r()*50;c.globalAlpha=.1+r()*.32;c.drawImage(SPL[i%6],r()*w-20,560+r()*220,s*1.5,s)}c.globalAlpha=1;
 for(let i=0;i<Math.min(12,R.kills/90);i++){const x=60+r()*330,y=90+r()*180;stroke(c,[x-11,y-4,x-4,y-7,x,y],2,INK);stroke(c,[x,y,x+4,y-7,x+11,y-4],2,INK)}
 const lk=R.ch+(R.lk||''),m=im(lk+'-run');if(ready(m)){const q=370/m.naturalHeight;c.drawImage(m,300-m.naturalWidth*q*ANC[lk],372,m.naturalWidth*q,370)}
 c.fillStyle=INK;c.font='700 36px "LXGW WenKai TC","DFKai-SB",serif';c.textAlign='center';[...(R.win?'踏破天劫':'墨染青山')].forEach((s,i)=>c.fillText(s,548,72+i*43));c.font='700 21px "LXGW WenKai TC","DFKai-SB",serif';[...`斬妖${R.kills}`].forEach((s,i)=>c.fillText(s,506,68+i*25));
 c.fillStyle='#c8372d';c.fillRect(526,250,44,44);c.fillStyle=PAPER;c.font='700 18px "LXGW WenKai TC",serif';c.fillText(REALM[L][0],538,279);c.fillText(REALM[L][1],558,279)})}

// 冰面：不規則的邊、裂紋與雪痕，三種輪流用
const LAKE=[11,29,53].map(sd=>mk(480,340,(c,w,h)=>{const r=seeded(sd),n=30,P=[];for(let i=0;i<n;i++){const a=i*TAU/n,q=.9+r()*.09;P.push([w/2+Math.cos(a)*q*w/2,h/2+Math.sin(a)*q*h/2])}
 const path=k=>{c.beginPath();for(let i=0;i<=n;i++){const p=P[i%n],q=P[(i+1)%n],x=w/2+((p[0]+q[0])/2-w/2)*k,y=h/2+((p[1]+q[1])/2-h/2)*k;if(!i)c.moveTo(x,y);else c.quadraticCurveTo(w/2+(p[0]-w/2)*k,h/2+(p[1]-h/2)*k,x,y)}c.closePath()};
 for(let i=0;i<5;i++){path(1-i*.012);c.fillStyle='rgba(246,248,246,.2)';c.fill()}path(.965);const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#c9d6da');g.addColorStop(.5,'#a9bfca');g.addColorStop(1,'#c2d1d6');c.fillStyle=g;c.fill();c.strokeStyle='rgba(52,66,78,.3)';c.lineWidth=1.2;c.stroke();c.save();c.clip();
 for(let i=0;i<9;i++){let x=w*(.12+r()*.76),y=h*(.12+r()*.76),a=r()*TAU;for(let j=0;j<5;j++){const x2=x+Math.cos(a)*(20+r()*34),y2=y+Math.sin(a)*(14+r()*24);stroke(c,[x,y,(x+x2)/2+r()*8-4,(y+y2)/2+r()*8-4,x2,y2],2.6-j*.4,'rgba(240,248,250,.9)');stroke(c,[x+1.5,y+2,(x+x2)/2+2,(y+y2)/2+2,x2+1,y2+2],1,'rgba(56,88,112,.42)');x=x2;y=y2;a+=r()*1.6-.8}}
 for(let i=0;i<7;i++){const x=w*r(),y=h*r();stroke(c,[x,y,x+30,y-5,x+70+r()*50,y-2],6+r()*5,'rgba(250,252,252,.42)',1)}const e=c.createRadialGradient(w/2,h/2,h*.2,w/2,h/2,w*.55);e.addColorStop(0,'rgba(70,98,114,.2)');e.addColorStop(1,'rgba(240,244,242,.25)');c.fillStyle=e;c.fillRect(0,0,w,h);c.restore()}));
const HALO=mk(128,128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(247,242,228,.85)');g.addColorStop(.55,'rgba(247,242,228,.55)');g.addColorStop(1,'rgba(247,242,228,0)');c.fillStyle=g;c.fillRect(0,0,128,128)});
// 招式配色：法術有自己的本色（冰、雷、水、木、土），人物招式跟著造型走。1-2 星淡彩、3-4 星濃彩、5 星濃彩鎏金、化形滿金。不發光，靠筆觸與濃淡分高低
// 每組是 [淡, 濃, 極深]
const HUE={gold:['#d3b05a','#a3781f','#4f3708'],flag:['#cf7a5e','#a33a26','#4e170e'],ice:['#6f9fb4','#2f6f92','#143a55'],thunder:['#6b86ad','#33568f','#182c55'],water:['#5fa39c','#1f7478','#0c3f49'],wood:['#7f9f5e','#4c7a3a','#22431f'],earth:['#b39a72','#85673f','#45311b'],
 qing:['#7895a3','#3b6c86','#1c3d52'],qing1:['#7c8a94','#3f4f5d','#1b2631'],qing2:['#7f9db8','#2c5885','#12304f'],
 mo:['#7ba08c','#3f7560','#1d4236'],mo1:['#a58a68','#7a4f26','#2b2420'],mo2:['#77787a','#34363a','#121316'],
 li:['#d79a6c','#bf5f2a','#6a2a14'],li1:['#e3a08a','#cc6549','#7a3022'],li2:['#cf8f52','#a04a22','#56190f'],
 yan:['#b89a68','#86602c','#38281a'],yan1:['#98a5ad','#53636e','#222b32'],yan2:['#7c90b4','#30487c','#141f42'],qing3:['#c98a80','#9c3a30','#4a1712'],qing4:['#6fa39f','#1f6468','#0c3338'],mo3:['#c2a06a','#8a5f24','#3c2812'],mo4:['#6f9fa0','#2a6a7c','#12363f'],
 li3:['#e0936a','#b8402a','#5e170f'],li4:['#8fb3a6','#3a7f78','#173f3c'],yan3:['#c9a572','#8a5a26','#382211'],yan4:['#b56a58','#8a2c20','#2a0f0c'],fire:['#dc9160','#b4441e','#5a1a0c'],wine:['#cfa25a','#9a6820','#4a2e0e'],iron:['#87939b','#46535d','#1d252b']};
const KIND={nova:'ice',rime:'ice',ice:'ice',bolt:'thunder',arcs:'thunder',volt:'thunder',tide:'water',grow:'wood',thorn:'wood',tree:'wood',rock:'earth',cone:'fire',drake:'fire',gourd:'wine',toss:'wine',wine:'wine',hook:'iron',net:'iron'},LKS=['qing','qing1','qing2','mo','mo1','mo2','li','li1','li2','yan','yan1','yan2'];
// CP 是正在畫的配色；0 表示照原圖
let CP=0;const M2=k=>{const n=+k.at(-1);return n>2?['qing','mo','li','yan'].indexOf(k.replace(/\d/,''))*2+n-3:-1};const TS={fx0:0,fx1:1,fx2:2,fx3:3,ax0:0,ax1:1,ax2:2,ax3:3,ay0:0,ay1:1,ay2:2,ay3:3,bz0:0,bz1:1,bz2:2,bz3:3,cz0:0,cz1:1,cz2:2,cz3:3},TN={},hue=()=>HUE[CP]||HUE[G&&G.lk]||HUE.qing,setCP=k=>CP=KIND[k]||'self';
// 冷色直接漸變到金色會變成髒髒的橄欖綠，所以分開：鋪底的大範圍（WD）用本色水墨，劍、鶴、魚、花這類主體用純淨的鎏金
const cool=x=>parseInt(x.slice(1,3),16)<Math.max(parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16))+6;
const ramp=T=>{const h=hue();if(T>1&&cool(h[1]))return WD?[mixC(h[1],h[2],T>2?.35:.15),'#f8f1dc']:T>2?[mixC('#8a5f16',h[2],.1),'#fdebb4']:[mixC('#80602a',h[2],.15),'#f5e5b8'];return T>2?[mixC(h[1],h[2],.22),'#ffe7a6']:T>1?[mixC(h[1],h[2],.45),'#f3dfae']:T?[h[2],mixC(h[0],'#ffffff',.45)]:[h[1],'#f2f4ee']};
function mixC(a,b,t){const f=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),p=f(a),q=f(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')}
// 把一格特效轉成灰階，再把暗處染成本色、亮處染成淺色。五星與化形的亮處帶一點淡金，不貼大塊金，疊在一起才不會混濁。結果存起來重用
// 化形的原圖有深藍斑塊，改用同形狀、濃淡均勻的第三階圖來染
function tint(k,i){const T=TS[k],[a,b]=ramp(T),K=k+i+a+b;return TN[K]||(TN[K]=(()=>{const m=SH[T>2&&k[1]!=='z'?k.slice(0,-1)+2:k],s=m.naturalWidth/3,pic=c=>c.drawImage(m,i%3*s,(i/3|0)*s,s,s,0,0,s,s);return mk(s,s,c=>{const f=(op,col)=>{c.globalCompositeOperation=op;c.fillStyle=col;c.fillRect(0,0,s,s)};pic(c);f('saturation','#777777');f('screen',a);f('multiply',b);c.globalCompositeOperation='destination-in';pic(c)})})())}
const tc=T=>{const h=hue();return T>1?[mixC(h[1],'#c99a3c',T>2?.4:.25),'#fff1c9',h[2]]:[h[T],mixC(h[0],'#ffffff',.75),h[2]]},tier=L=>L>5?3:L>4?2:L>2?1:0;
const glow=(c,x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r),k=c.globalAlpha;g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha=k*a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=k};
// 特效拼圖格：0 劍 1 刀光 2 爆 3 環 4 劍氣 5 靈鳥 6 八卦 7 雷 8 火花；fxc：0-2 火 3-5 藍火 6 冰 7 魂 8 隕火
const mid=(c,k,i,s)=>dr(c,k,i,-s/2,-s/2,s);
// 靈氣珠（經驗）：先畫好三種大小
const GEM=[['#3b8f8a','#d9ebe2'],['#2d62a6','#dde7f2'],['#b9872f','#f6e8bf']].map(([a,b])=>mk(48,48,c=>{c.translate(24,24);glow(c,0,0,17,a,.3);shape(c,c=>{c.moveTo(0,-14);c.lineTo(9,0);c.lineTo(0,14);c.lineTo(-9,0)},a);shape(c,c=>{c.moveTo(0,-14);c.lineTo(0,1);c.lineTo(-9,0)},b);shape(c,c=>c.arc(-2,-4,1.8,0,TAU),'#fff')}));
// 筆勢：沿著一串點畫出由細到粗的墨跡，外層是礦物色、中間留一道飛白
function trail(c,p,w,k,al=1){const n=p.length;if(n<4)return;const L=[],R=[];for(let i=0;i<n;i+=2){const j=Math.min(n-2,i+2),h=Math.max(0,i-2),a=Math.atan2(p[j+1]-p[h+1],p[j]-p[h])+Math.PI/2,q=w*(i/(n-1))**1.25;L.push([p[i]+Math.cos(a)*q,p[i+1]+Math.sin(a)*q]);R.push([p[i]-Math.cos(a)*q,p[i+1]-Math.sin(a)*q])}
 const o=c.globalAlpha;c.globalAlpha=o*al;shape(c,c=>{L.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));for(let i=R.length;i--;)c.lineTo(R[i][0],R[i][1])},tc(k)[0]);c.globalAlpha=o*al*.7;c.strokeStyle=tc(k)[1];c.lineWidth=Math.max(.7,w*.22);c.beginPath();for(let i=(n>>2)*2;i<n;i+=2)i===(n>>2)*2?c.moveTo(p[i],p[i+1]):c.lineTo(p[i],p[i+1]);c.stroke();c.globalAlpha=o}
