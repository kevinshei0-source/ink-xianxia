// 後三境：赤焰谷、古戰場、天門。地面、障礙物、妖怪與妖王的規則都在這裡
const SCN=['scn','scn2','scn3','scn4','scn5'],FOEK=['foes','foes2','foes3','foes4','foes5'],OBK=[0,'ice','ob3','ob4','ob5'],
 LKZ=[0,1,.6,.72,1.05,.95,.7,.8],// 地面區塊的大小倍率
 WASH=[0,'rgba(158,190,210,.34)','rgba(196,120,84,.2)','rgba(186,158,104,.24)','rgba(150,178,204,.42)','rgba(120,186,170,.3)','rgba(96,108,150,.34)','rgba(240,190,194,.3)'],
 BARC=['#7fa3bd','#7fa3bd','#a8452c','#8a6a3a','#b9a877','#5f8f88','#c8703a','#df8fa0'],FINAL=[2,3,4,5,6,3,2,6];
const inLake=(x,y)=>{if(!G.area)return false;const z=LKZ[G.area],a=Math.floor(x/LQ),b=Math.floor(y/LQ);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const l=lake(i,j);if(l&&!noLake(l)&&((x-l.x)/l.a/z)**2+((y-l.y)/l.b/z)**2<.92)return true}return false};
// 赤焰谷的起點附近不放熔岩
const noLake=l=>G.area===2&&D2(l.x,l.y,0,0)<250**2;

// ---- 地面貼圖，各三種輪流用 ----
const blob=(c,w,h,r,k,n=26)=>{const P=[];for(let i=0;i<n;i++){const a=i*TAU/n,q=(.84+r()*.14)*k;P.push([w/2+Math.cos(a)*q*w/2,h/2+Math.sin(a)*q*h/2])}c.beginPath();for(let i=0;i<=n;i++){const p=P[i%n],q=P[(i+1)%n],x=(p[0]+q[0])/2,y=(p[1]+q[1])/2;i?c.quadraticCurveTo(p[0],p[1],x,y):c.moveTo(x,y)}c.closePath()};
const GROUND={
 2:[7,31,71].map(sd=>mk(480,340,(c,w,h)=>{let r=seeded(sd);for(let i=0;i<4;i++){blob(c,w,h,seeded(sd),1-i*.025);c.fillStyle='rgba(52,38,34,.24)';c.fill()}blob(c,w,h,seeded(sd),.86);const g=c.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.45);g.addColorStop(0,'#5a3129');g.addColorStop(.7,'#43302c');g.addColorStop(1,'#37302e');c.fillStyle=g;c.fill();c.save();c.clip();r=seeded(sd+5);
  for(let i=0;i<22;i++){const x=w*r(),y=h*r(),z=30+r()*50;c.fillStyle=`rgba(${r()>.5?'30,26,26':'104,84,76'},.13)`;c.beginPath();c.ellipse(x,y,z,z*.4,r()*3,0,TAU);c.fill()}
  const V=[];for(let i=0;i<9;i++){let x=w*(.5+(r()-.5)*.25),y=h*(.5+(r()-.5)*.25),a=i*TAU/9+r()*.5;for(let k=0;k<7;k++){const X=x+Math.cos(a)*(22+r()*20),Y=y+Math.sin(a)*(15+r()*13);V.push([x,y,(x+X)/2+r()*12-6,(y+Y)/2+r()*10-5,X,Y,9-k]);if(r()<.4){const b=a+(r()<.5?1:-1)*.9;V.push([X,Y,X+Math.cos(b)*18,Y+Math.sin(b)*12,X+Math.cos(b)*40,Y+Math.sin(b)*24,5-k*.4])}x=X;y=Y;a+=r()*.9-.45}}
  for(const[col,m]of[['#8f3422',1.7],['#c9532e',1],['#eba55f',.38]])for(const v of V)stroke(c,v.slice(0,6),v[6]*m,col);c.restore()})),
 3:[3,17,43].map((sd,k)=>mk(480,340,(c,w,h)=>{const r=seeded(sd);blob(c,w,h,r,.98);c.fillStyle='rgba(150,112,58,.16)';c.fill();c.translate(w/2,h/2);c.scale(1,h/w);c.strokeStyle='rgba(112,76,32,.62)';for(const[q,l]of[[.44,6],[.4,2],[.25,3],[.1,2]]){c.lineWidth=l;c.setLineDash([60+r()*90,8+r()*22]);c.beginPath();c.arc(0,0,w*q,r()*6,r()*6+TAU);c.stroke()}c.setLineDash([]);
  for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8+k*.2);c.lineWidth=7;for(let j=0;j<3;j++){const y=-w*(.29+j*.035),z=w*.055;c.beginPath();if((i*3+j+k)%2){c.moveTo(-z,y);c.lineTo(z,y)}else{c.moveTo(-z,y);c.lineTo(-z*.25,y);c.moveTo(z*.25,y);c.lineTo(z,y)}c.stroke()}c.restore()}})),
 4:[5,23,61].map(sd=>mk(480,340,(c,w,h)=>{const r=seeded(sd);for(let i=0;i<34;i++){const a=r()*TAU,q=Math.sqrt(r())*.34,x=w*(.5+Math.cos(a)*q),y=h*(.5+Math.sin(a)*q),z=34+r()*52,g=c.createRadialGradient(x,y-z*.2,2,x,y,z);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.7,'rgba(244,248,252,.5)');g.addColorStop(1,'rgba(214,224,234,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}
  c.lineCap='round';for(let i=0;i<7;i++){const a=i*TAU/7+r(),q=.1+r()*.2,x=w*(.5+Math.cos(a)*q),y=h*(.5+Math.sin(a)*q),z=15+r()*12,f=r()<.5?-1:1;c.save();c.translate(x,y);c.scale(f,1);c.strokeStyle='rgba(82,112,140,.5)';c.lineWidth=2.4;c.beginPath();for(let k=0;k<=34;k++){const b=k/34*TAU*1.35,R=z*(.12+.88*k/34);k?c.lineTo(Math.cos(b)*R,Math.sin(b)*R*.8):c.moveTo(R,0)}c.quadraticCurveTo(-z*1.3,z*1.25,-z*2.9,z*.95);c.stroke();c.beginPath();c.moveTo(z*.9,z*.95);c.quadraticCurveTo(z*2,z*1.15,z*2.7,z*.7);c.stroke();c.restore()}}))};
const groundOf=(a,n)=>a===1?LAKE[n]:GROUND[a][n];

// ---- 每一步：站在地面區塊上的效果 ----
function realmStep(dt){const g=G;if(g.area<2)return;
 if(g.area===2&&g.ice&&g.t>4&&!(g.dash>0)){if(!g.mgT){g.mgT=1;ban('熔岩燙腳','快離開，把妖怪引進來','sm')}hurt(7)}
 if(g.area===3&&g.ice&&!g.mgT){g.mgT=1;ban('踏入殘陣','傷害提高，妖怪也變快','sm')}
 if(g.mora>0)g.mora-=dt}
// 傷害倍率：殘陣與打倒戰旗提高傷害，戰旗保護附近的妖怪
function realmHit(e,d){const g=G;d=worldHit(d);if(g.area===6)return g.ice?d*1.3:d;if(g.area!==3)return d;if(g.ice)d*=1.3;if(g.mora>0)d*=1.25;for(const p of g.pls)if(D2(p.x,p.y,e.x,e.y)<120**2)return d*.6;return d}
// 妖怪死在熔岩裡會爆開
function realmKill(e){const g=G;if(g.area===2&&!e.boss&&!(g.mbm>g.time)&&inLake(e.x,e.y+e.r)){g.mbm=g.time+.12;const x=e.x,y=e.y;later(.06,()=>boom(x,y,70,26+g.t*.22,{raw:1,i:4}))}
 if(g.area===3&&e.k==='lamp')near(e.x,e.y,130,z=>{if(!z.boss)z.ra=4})}
// 障礙物被打碎
function realmCrack(p,d){const g=G;
 if(g.area===2){SFX.boom();g.fx.push({k:'boom',x:p.x,y:p.y,r:125,t:.5,T:.5,i:4});near(p.x,p.y,125,e=>hit(e,d*1.1,{raw:1,kb:14}));for(let i=0;i<3;i++){const a=i*TAU/3+.5;g.pools.push({x:p.x+Math.cos(a)*52,y:p.y+Math.sin(a)*40,r:46,t:3.5,d:14+g.t*.06,tk:0,L:4})}}
 else if(g.area===3){SFX.boom();g.mora=8;ban('戰旗倒下','八秒內傷害提高','sm');g.fx.push({k:'ring',x:p.x,y:p.y,r:130,t:.5,T:.5});near(p.x,p.y,130,e=>{hit(e,d*.8,{raw:1,kb:12});if(!e.boss)e.ho=1})}
 else closest(8,p.x,p.y,300).forEach((e,i)=>later(i*.07,()=>{if(!e.dead)bolt(e,d*.9,3)}))}

// ---- 妖怪行為。回傳這一步的速度，-1 代表已經自己處理完 ----
function realmAI(e,ax,ay,d,dt,sp){const g=G,A=g.ai,a=Math.atan2(ay,ax);if(e.ra>0){e.ra-=dt;sp*=1.5}if(A===3&&g.ice)sp*=1.2;
 const lunge=(r,w,v,t,cd)=>{if(e.ln>0){e.ln-=dt;e.x+=Math.cos(e.la)*v*dt;e.y+=Math.sin(e.la)*v*dt;if(D2(e.x,e.y,g.x,g.y-8)<(e.r+9)**2)hurt(e.dm);if(e.ln<=0)return 2;return 1}if(e.wt>0){e.wt-=dt;if(e.wt<=0)e.ln=t;return 1}e.cd-=dt;if(d<r&&e.cd<=0){e.cd=rnd(cd,cd+1.4);e.wt=w;e.la=a;return 1}return 0};
 if(e.k==='fox'){
  if(A===3){if(e.chg===undefined)return sp;e.x+=Math.cos(e.chg)*sp*2.3*dt;e.y+=Math.sin(e.chg)*sp*2.3*dt;if(D2(e.x,e.y,g.x,g.y-8)<(e.r+9)**2)hurt(e.dm);if(d>W*.5+H*.5)e.chg=undefined;return-1}
  if(A===4){e.cd-=dt;if(e.cd<=0&&d<240&&d>70){e.cd=rnd(2.4,3.6);const q=a+(Math.random()<.5?1:-1)*1.5;ink(e.x,e.y,4,90,'#b9a877');e.x=g.x+Math.cos(q)*95;e.y=g.y+Math.sin(q)*95;ink(e.x,e.y,4,90,'#b9a877');e.ho=.35}return sp}
  const q=lunge(185,.5,300,.5,2.6);if(q===2&&g.haz.length<26)warnC(e.x,e.y,36,.6,10);return q?-1:sp}
 if(e.k==='ox'){
  if(A===2){const q=lunge(270,.9,250,.9,4);return q?-1:sp}
  if(A===3){e.sh=e.hp>e.hm*.5?1:0;if(!e.sh&&!e.brk){e.brk=1;ink(e.x,e.y-10,9,150,'#8a6a3a')}return e.sh?sp*.8:sp*1.35}
  const on=(g.time+e.ph*2)%6.8<2.4?1:0;if(e.sh&&!on&&d<300)for(let i=0;i<6;i++)shotE(e.x,e.y,e.ph+i*TAU/6,86,8);e.sh=on;return on?0:sp}
 if(e.k==='crow'){e.cd-=dt;if(e.cd<=0&&d<320){e.cd=rnd(3.6,4.8);
   if(A===2){if(g.haz.length<30)warnC(g.x,g.y,42,1,12)}
   else if(A===3){if(g.haz.length<30)warnL(e.x,e.y,a,380,16,.75,11)}
   else for(let i=-1;i<2;i++)shotE(e.x,e.y,a+i*.4,104,8)}return d<165?-sp*.5:d<235?sp*.05:sp}
 if(e.k==='lamp'&&A===4&&d<40){for(let i=0;i<8;i++)shotE(e.x,e.y,i*TAU/8,80,8);g.chill=1.1}
 if(e.k==='elite'){e.cd-=dt;if(e.cd<=0&&d<300){e.cd=4.2;
   if(A===2)for(let i=0;i<3;i++)warnC(e.x+Math.cos(a)*(40+i*78),e.y+Math.sin(a)*(40+i*78),44+i*8,.9+i*.2,18);
   else if(A===3){warnL(e.x,e.y,a-.35,230,46,.95,18);warnL(e.x,e.y,a+.35,230,46,.95,18);if(g.foes.length<CAP)for(let i=0;i<3;i++)foe('ghost',e.x+rnd(-40,40),e.y+rnd(-40,40))}
   else for(let i=0;i<4;i++)warnL(e.x,e.y,a+i*TAU/4,240,38,1,18)}}
 return sp}
// 古戰場的戰馬排成一列衝過畫面
function cavalry(n=5){const g=G,a=rnd(TAU),R=Math.hypot(W,H)/2+30,x=g.x-Math.cos(a)*R,y=g.y-Math.sin(a)*R;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*46,e=foe('fox',x-Math.sin(a)*o,y+Math.cos(a)*o);e.chg=a}return n}

// ---- 三位妖王 ----
const BOSSX={4:{t:'妖王　火麒麟',s:'引牠撞上火岩柱，牠會暈',hp:9800,sp:92,dm:22,r:36,z:190,rage:'麒麟怒燃'},5:{t:'妖王　無頭鬼將',s:'先打倒戰旗，再打他',hp:10400,sp:70,dm:22,r:32,z:182,rage:'鬼將擂鼓'},6:{t:'守門天將',s:'光束會轉，跟著它走',hp:11000,sp:78,dm:22,r:28,z:178,rage:'天將開眼'}};
function hitPillar(e,t){for(const p of G.pls)if(D2(p.x,p.y,e.x,e.y)<54**2){chip(p,99);e.dashT=0;e.stun=2.2;e.dn=0;ban(t,'趁現在','sm');return 1}return 0}
function bigAI(e,dt){const g=G,K=e.boss,rage=e.life>55;e.life+=dt;if(rage&&!e.rg){e.rg=1;ban(BOSSX[K].rage,'','warn')}const a=Math.atan2(g.y-e.y,g.x-e.x);e.cast=Math.max(0,(e.cast||0)-dt);
 if(e.dashT>0){e.dashT-=dt;e.x+=Math.cos(e.da)*480*dt;e.y+=Math.sin(e.da)*480*dt;if(K===4&&(e.ft=(e.ft||0)-dt)<=0){e.ft=.09;warnC(e.x,e.y+10,32,1,13)}if(hitPillar(e,['麒麟撞暈','鬼將失足','天將受阻'][K-4]))return;if(e.dashT<=0&&--e.dn>0)aimDash(e);return}
 if(e.st>0){e.st-=dt;if(e.st<=0)e.dashT=.6;return}
 if(e.stun>0){e.stun-=dt;return}
 e.cd-=dt*(rage?1.55:1);if(!e.cast&&D2(e.x,e.y,g.x,g.y)>70**2){e.x+=Math.cos(a)*e.sp*dt;e.y+=Math.sin(a)*e.sp*dt}if(e.cd>0)return;const m=(e.mv=(e.mv||0)+1)%3;
 const alive=f=>()=>{if(g.boss===e&&!g.won&&!g.over)f()};
 if(m===1&&K!==5){e.dn=rage?3:2;aimDash(e);e.cd=2.6;if(K===6)later(.7,alive(()=>{const q=Math.atan2(g.y-e.y,g.x-e.x);for(const o of[-.5,.5])warnL(e.x,e.y,q+o,300,34,.8,16)}));return}
 if(K===4){e.cast=1;if(m===2){for(let i=0;i<(rage?13:9);i++)later(i*.11,alive(()=>warnC(g.x+rnd(-150,150),g.y+rnd(-210,210),44,.95,17)));e.cd=3.2}
  else{SFX.boom();g.shake=Math.max(g.shake,7);for(let w=0;w<(rage?3:2);w++)later(.35+w*.5,alive(()=>{const o=rnd(TAU);for(let i=0;i<16;i++)if(i%8>1)shotE(e.x,e.y,o+i*TAU/16,112,11)}));e.cd=3.3}}
 else if(K===5){e.cast=.9;if(m===1){const s=Math.random()<.5?1:-1;for(let i=0;i<5;i++)later(i*.14,alive(()=>warnL(e.x,e.y,a+s*(i-2)*.42,250,64,.7,18)));e.cd=2.8}
  else if(m===2){for(const o of rage?[-95,0,95]:[-70,70]){const q=a+Math.PI/2,x=g.x+Math.cos(q)*o-Math.cos(a)*420,y=g.y+Math.sin(q)*o-Math.sin(a)*420;warnL(x,y,a,860,48,1.15,18);later(1.15,alive(()=>{for(let i=0;i<2;i++){const f=foe('fox',x-Math.cos(a)*i*50,y-Math.sin(a)*i*50);f.chg=a}}))}e.cd=3.3}
  else{for(let i=0;i<(rage?10:7);i++)foe('ghost',e.x+Math.cos(a+Math.PI/2)*(i-4)*32,e.y+Math.sin(a+Math.PI/2)*(i-4)*32);for(let w=0;w<3;w++)later(.3+w*.3,alive(()=>{const q=Math.atan2(g.y-e.y,g.x-e.x);for(let i=-2;i<3;i++)shotE(e.x,e.y,q+i*.17,150,10)}));e.cd=3.3}}
 else{e.cast=1.6;if(m===2){const s=Math.random()<.5?1:-1,n=rage?4:3,o=a+.5;for(let w=0;w<5;w++)later(w*.42,alive(()=>{for(let i=0;i<n;i++)warnL(e.x,e.y,o+i*TAU/n+s*w*.3,420,36,.62,17)}));e.cd=3.7}
  else{for(let w=0;w<(rage?4:3);w++)later(w*.45,alive(()=>{warnC(g.x,g.y,50,.85,18);for(let i=0;i<4;i++){const q=i*TAU/4+w*.5;warnC(g.x+Math.cos(q)*112,g.y+Math.sin(q)*112,40,.95,16)}}));if(rage&&!e.cl){e.cl=1;ban('天兵下凡','','sm');for(let i=0;i<2;i++)foe('elite').nc=1}e.cd=3.5}}}
function bigDraw(c,e,t){const B=BOSSX[e.boss],z=B.z,k=OBK[e.boss-2],i=e.dashT>0||e.st>0?1:e.cast>0?2:0,l=i===1?Math.cos(e.da)<0:G.x<e.x;c.save();c.translate(e.x,e.y+34+(e.stun>0?0:Math.sin(t*3)*2));c.scale(l?-1:1,1);if(e.fl>0)c.globalAlpha=.8;if(e.stun>0)c.rotate(Math.sin(t*20)*.03-.12);{const q=i===1?z*[1.05,1.42,1.36][e.boss-4]:z;dr(c,k,i,-q/2,-q*.97,q)}c.restore();c.globalAlpha=1;if(e.stun>0)glyph(c,'暈',e.x,e.y-z*.72,24,'#a02417')}
