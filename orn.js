// 專武實體：用零件拼成的立體小物。戰鬥中跟在身邊，首頁與角色頁也看得到
// 圖在 img 裡的 rk，RKP 是每個零件的位置 [x,y,寬,高]
const RKP={box:[4,4,108,346],sword:[116,4,64,380],lid:[190,4,206,208],ring:[404,4,231,233],roller:[640,4,45,310],sheath:[190,246,344,84],tassel:[560,246,42,178],blade:[4,420,402,73],sheet:[4,520,436,258]};
SH.rk=load('rk');
// 畫一個零件；sx、sw 可以只取一段
const rkp=(c,k,x,y,w,h,a=0,b=1,t=0,u=1)=>{const m=SH.rk,p=RKP[k];if(ready(m))c.drawImage(m,p[0]+p[2]*a,p[1]+p[3]*t,p[2]*(b-a),p[3]*(u-t),x,y,w,h)};
const easeO=u=>1-(1-u)**3,pulse=u=>u<=0||u>=1?0:Math.sin(u*Math.PI);
// 穗子：被甩動時慢半拍
function orTas(c,x,y,h,sw){c.save();c.translate(x,y);c.rotate(sw);rkp(c,'tassel',-h*.12,0,h*.24,h);c.restore()}

// ---- 四件法寶。z 是大小，o：yaw 轉角、t 時間、fill 蓄力 0～1、op 動作進度 0～1（0 沒動作）、sw 擺動 ----
const ORN={
 // 劍匣：真的有四面的方匣，會轉；劍從蓋上的劍口升起
 qing(c,z,o){const H=z*.78,A=z*.135,P=.34,cp=Math.cos(P),sp=Math.sin(P),y0=-H*.34,cs=Math.cos(o.yaw),sn=Math.sin(o.yaw),
   pt=(x,d,y)=>{const X=x*cs-d*sn,Z=x*sn+d*cs;return[X,y*cp+Z*sp]};
  const F=[[-A,A,A,A],[A,A,A,-A],[A,-A,-A,-A],[-A,-A,-A,A]];
  for(const[x1,d1,x2,d2]of F){const nz=((x1+x2)/2)*sn+((d1+d2)/2)*cs;if(nz<=0.001)continue;const a=pt(x1,d1,y0),b=pt(x2,d2,y0);c.save();c.transform(b[0]-a[0],b[1]-a[1],0,H*cp,a[0],a[1]);rkp(c,'box',0,0,1,1);const nx=((x1+x2)/2)*cs-((d1+d2)/2)*sn;c.fillStyle=`rgba(10,14,18,${.08+.42*Math.max(0,nx/A*.5+.5)})`;c.fillRect(0,0,1,1);c.restore()}
  {const a=pt(-A,-A,y0),b=pt(A,-A,y0),d=pt(-A,A,y0);c.save();c.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);rkp(c,'lid',0,0,1,1);c.restore()}
  const n=Math.max(1,Math.ceil(o.fill*5)),up=pulse(o.op),L=H*1.02,q=[0,4,2,1,3];
  q.slice(0,o.op?5:n).map(i=>pt((i-2)*A*.34,0,y0)).sort((a,b)=>a[1]-b[1]).forEach((p,i)=>{const r=Math.min(1,.3+up*(.72+.05*(i%3)));c.save();c.translate(p[0],p[1]);c.rotate((p[0]/A)*(.1+.16*up));rkp(c,'sword',-L*.084,-L*r,L*.168,L*r,0,1,0,r);c.restore()})},
 // 刀鞘：刀真的收在鞘裡，會抽出來再推回去
 yan(c,z,o){const W0=z*1.02,k=W0/344,u=pulse(o.op),out=u*210*k,yw=Math.sin(o.yaw)*.55,T=7*k;c.rotate(-.62+Math.sin(o.t*1.3)*.05);c.scale(Math.cos(yw),1);
  c.save();c.beginPath();c.rect(-W0*1.6,-W0,W0*1.1+9*k,W0*2);c.clip();c.translate(-W0/2-out,-12*k);c.rotate(.05-.1*u);rkp(c,'blade',-116*k,-26*k,402*k,73*k);c.restore();
  for(let i=4;i>=0;i--){c.save();c.translate(Math.sin(yw)*T*i*.5,T*i*.28);if(i)c.globalAlpha*=.5;rkp(c,'sheath',-W0/2,-42*k,W0,84*k);c.restore()}
  if(o.fill>.02&&!u){c.save();c.globalAlpha*=.35+.55*o.fill;c.strokeStyle='#c99a3c';c.lineWidth=3.4*k*(1+o.fill);c.lineCap='round';c.beginPath();c.moveTo(-W0*.4,46*k);c.quadraticCurveTo(0,70*k,W0*(-.4+.85*o.fill),(46-26*o.fill+20*Math.sin(o.fill*3))*k);c.stroke();c.restore()}
  c.save();c.translate(-88*k,-26*k);c.rotate(.62);orTas(c,0,0,118*k,o.sw);c.restore()},
 // 圖卷：兩根玉軸捲開，絹面像布一樣飄
 mo(c,z,o){const H=z*.66,k=H/310,op=Math.min(1,.2+.5*o.fill+.8*pulse(o.op)),w=z*1.15*op,N=14,y=i=>Math.sin(i*.55+o.t*2.4)*z*.035*op,sk=Math.sin(o.yaw)*.16;c.transform(1,sk,0,1,0,0);
  for(let i=0;i<N;i++){const a=.5-op/2+op*i/N,b=a+op/N,x=-w/2+w*i/N,v=y(i+1)-y(i);rkp(c,'sheet',x-.4,-H*.4+y(i),w/N+.9,H*.8,a,b);c.fillStyle=v>0?`rgba(40,26,10,${Math.min(.3,v*.12)})`:`rgba(255,250,232,${Math.min(.3,-v*.12)})`;c.fillRect(x-.2,-H*.4+y(i),w/N+.4,H*.8)}
  for(const s of[-1,1]){const r=(13+14*(1-op))*k*2.1;c.save();c.translate(s*(w/2+r*.3),y(s<0?0:N));rkp(c,'roller',-r/2-2*k,-H/2,r+4*k,H);c.restore()}
  orTas(c,w/2+6*k,H*.46+y(N),H*.42,o.sw)},
 // 靈環：玉環有厚度，五顆靈珠繞在環上，亮的是已集到的屬性
 li(c,z,o){const R=z*.34,y=o.yaw+(o.op?easeO(o.op)*TAU:0),cs=Math.cos(y),sn=Math.sin(y),P=.24,S=R*2.3,T=R*.17;
  const B=[0,1,2,3,4].map(i=>{const a=i*TAU/5-Math.PI/2+o.t*.25;return{i,x:Math.cos(a)*R*cs,d:Math.cos(a)*R*sn,y:Math.sin(a)*R+Math.cos(a)*R*sn*P}}),
   bead=b=>{const on=o.lit?o.lit[b.i]:1,r=R*.24*(1+b.d/R*.18)*(on?1.06:.84);c.save();c.globalAlpha*=on?1:.62;const g=c.createRadialGradient(b.x-r*.35,b.y-r*.4,r*.1,b.x,b.y,r);g.addColorStop(0,on?'#fff8e4':'#d8d2c2');g.addColorStop(.35,on?WXK[b.i]:mixC(WXK[b.i],'#8a857a',.65));g.addColorStop(1,mixC(WXK[b.i],'#14161a',.6));c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,r,0,TAU);c.fill();c.strokeStyle='#6b5127';c.lineWidth=r*.16;c.stroke();c.restore()};
  orTas(c,0,R*1.02,R*1.25,o.sw);B.filter(b=>b.d<0).forEach(bead);
  const f=cs*sn>0?-1:1;for(let i=5;i>=0;i--){c.save();c.transform(Math.abs(cs)<.05?.05:cs,sn*P,0,1,f*Math.abs(sn)*T*(i/5-.5),0);rkp(c,'ring',-S/2,-S/2,S,S);if(i){c.globalCompositeOperation='source-atop'}c.restore()}
  B.filter(b=>b.d>=0).forEach(bead)}};
function ornDraw(c,ch,x,y,z,o){if(!ready(SH.rk)||!ORN[ch])return;c.save();c.translate(x,y);ORN[ch](c,z,{yaw:0,t:0,fill:1,op:0,sw:0,...o});c.restore();c.globalAlpha=1}

// ---- 戰鬥：有重量感地跟在身後 ----
const ORT={qing:.62,yan:.62,mo:1.1,li:.9};
const ornAt=()=>{const o=G.orn;return o?[o.x,o.y]:[G.x,G.y-34]};
function ornPlay(){const o=G.orn;if(o)o.pt=ORT[G.ch]}
function ornStep(dt){const g=G;if(!g.rk)return;const o=g.orn||(g.orn={x:g.x-46,y:g.y-84,vx:0,vy:0,yaw:0,sw:0,sv:0,pt:0,f:0}),t=g.time||0,X=g.x-g.face*46-o.x,Y=g.y-84+Math.sin(t*2.1)*4-o.y;
 if(Math.abs(X)+Math.abs(Y)>420){o.x+=X;o.y+=Y}else{const n=Math.exp(-9*dt);o.vx=(o.vx+X*70*dt)*n;o.vy=(o.vy+Y*70*dt)*n;const q=1-Math.exp(-4.5*dt);o.x+=o.vx*dt+X*q;o.y+=o.vy*dt+Y*q}
 const sp=g.vx||0;o.sv+=(-o.sw*60-o.sv*5-sp*30*.6)*dt;o.sw=clamp(o.sw+o.sv*dt,-.9,.9);o.yaw+=dt*(g.ch==='qing'||g.ch==='li'?.7+sp*1.6+(o.pt>0?7:0):1.1);if(o.pt>0)o.pt=Math.max(0,o.pt-dt);
 const mx={qing:12,yan:rk(3)?2:1,mo:30,li:1}[g.ch];o.f=lerp(o.f,clamp(g.rv/mx,0,1),1-Math.exp(-8*dt))}
function ornGame(c){const g=G,o=g.orn;if(!g.rk||!o)return;c.fillStyle='rgba(34,37,42,.18)';c.beginPath();c.ellipse(o.x,g.y+4,11,3.6,0,0,TAU);c.fill();c.save();c.translate(o.x,o.y);c.rotate(clamp(-(g.vx||0)*.12,-.2,.2));ornDraw(c,g.ch,0,0,{qing:58,yan:60,mo:52,li:54}[g.ch],{yaw:o.yaw,t:g.time||0,fill:o.f,op:o.pt>0?1-o.pt/ORT[g.ch]:0,sw:o.sw,lit:g.ch==='li'?g.lit:0});c.restore()}

// ---- 首頁、角色頁：浮在人物身邊，點一下會動 ----
const HO={p:-9,t:0};
function ornTap(){HO.p=HO.t;SFX.cut()}
const orbBtn=()=>relicRank(SV.ch)?`<button class="orb" data-orb aria-label="看${RL[SV.ch].n}的動作"><canvas></canvas></button>`:'';
function ornHome(ch,t){const q=document.querySelector((view==='bag'?'.doll':'#who')+' .orb canvas');HO.t=t;if(!q||!ready(SH.rk))return;const d=Math.min(devicePixelRatio||1,2),w=q.clientWidth,h=q.clientHeight;if(!w)return;if(q.width!==Math.round(w*d)||q.height!==Math.round(h*d)){q.width=Math.round(w*d);q.height=Math.round(h*d)}const c=q.getContext('2d'),T=ORT[ch]*1.7,u=(t-HO.p)/T,z=Math.min(w,h)*{qing:.78,yan:.8,mo:.72,li:.82}[ch];c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 c.fillStyle='rgba(34,37,42,.16)';c.beginPath();c.ellipse(w/2,h*.94,w*.2,h*.026,0,0,TAU);c.fill();
 ornDraw(c,ch,w/2,h*{qing:.54,yan:.5,mo:.48,li:.42}[ch]+Math.sin(t*1.5)*z*.03,z,{yaw:ch==='yan'||ch==='mo'?t*.8:t*.6,t,fill:.85,op:u>0&&u<1?u:0,sw:Math.sin(t*1.4)*.1})}
