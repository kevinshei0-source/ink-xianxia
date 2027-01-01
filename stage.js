// 小關：每個大關十關，地圖相同，天色、規則與強度逐關變化；也管續命手段
const CNN='一二三四五六七八九十',
 STM=[[1,1.25,1.6,2,2.5,3.1,3.9,4.9,6.2,7.7],[2.6,3.2,4,5,6.2,7.7,9.6,12,15.5,20],[6.5,8,9.8,12,14.5,17.5,21,25,30,36],[15,18,21.5,25.5,30,35.5,41,46.5,52,58],[24,28,32.5,37.5,43,49,55.5,62.5,70,78]],
 STD=[[1,1.08,1.16,1.25,1.35,1.47,1.6,1.73,1.86,2],[1.4,1.52,1.66,1.8,1.97,2.15,2.35,2.55,2.77,3],[1.9,2.05,2.2,2.37,2.55,2.75,2.95,3.17,3.4,3.65],[2.4,2.57,2.75,2.95,3.15,3.37,3.55,3.75,3.95,4.15],[3,3.2,3.4,3.62,3.8,4,4.2,4.4,4.6,4.8]],
 TBL=[0,0,0,1,1,2,3,4,5,5],
 STG=[['入山','山路平靜，先練練手。'],['晨霧','快腿的妖怪一次來一群。'],['起風','陣風會把你和妖彈吹偏。'],['黃昏','精怪成雙出現。'],['燈夜','燈籠妖變多，炸開也傷妖怪。'],['濃霧','看不遠，妖王多放一圈妖彈。'],['秋殺','精怪死後會炸出一圈妖彈。'],['暴雨','妖怪變快，落雷劈人也劈妖。'],['月蝕','天劫之前，墨蛟會再來一次。'],['天劫','風雷燈籠齊至，末王更耐打。']],
 // 從某一關起一直有效的規則
 KEEP=[[4,'精怪成雙'],[6,'妖王多一圈妖彈'],[7,'精怪死後爆彈'],[8,'妖怪更快'],[9,'墨蛟再臨']],
 AID=[[3,'場上會湧出回春泉，站進去就回血'],[4,'打倒精怪必掉回春丹'],[5,'神魂歸位可用兩次'],[9,'神魂歸位可用三次']],
 pillCap=n=>n>8?3:n>4?2:1;
const is=(...a)=>a.includes(G.lv0);
let onPill=()=>{};
function stageInit(g,M){const n=g.lv0=Math.max(1,Math.min(10,M.lv||1)),a=g.area;g.tb=TBL[n-1];g.A0={...g.A0,m:STM[a][n-1],dm:STD[a][n-1]};g.rev=1+(n>4)+(n>8);g.pill=M.pill||0;Object.assign(g,{spr:null,spT:n>2?50:1e9,rnT:3,wa:rnd(TAU),wv:0,lvs:[]})}
// 每一步：陣風、落雷、回春泉
function stageStep(dt){const g=G,t=g.time||0;
 if(is(3,10)){const on=t%13>8.5;if(on&&!g.wOn2){g.wa=rnd(TAU);if(!g.wTip){g.wTip=1;ban('起風了','順著風走比較快','sm')}}g.wOn2=on;g.wv=lerp(g.wv,on?1:0,dt*2);if(g.wv>.05&&!(g.dash>0)){const x=Math.cos(g.wa)*g.wv,y=Math.sin(g.wa)*g.wv;g.x+=x*34*dt;g.y+=y*34*dt;for(const b of g.eb){b.x+=x*46*dt;b.y+=y*46*dt}}}
 if(is(8,10)&&g.t>8&&!g.won&&(g.rnT-=dt)<=0){g.rnT=rnd(1.5,2.4);const x=g.x+rnd(-150,150),y=g.y+rnd(-230,230);warnC(x,y,46,1.05,13);later(1.04,()=>{SFX.bolt();near(x,y,58,e=>hit(e,90+g.t*.9,{raw:1}))})}
 if((g.spT-=dt)<=0&&!g.spr){const a=rnd(TAU);g.spr={x:g.x+Math.cos(a)*150,y:g.y+Math.sin(a)*190,t:16,r:56};g.spT=75;ban('回春泉湧出','站進泉裡就會回血','sm')}
 const s=g.spr;if(s){s.t-=dt;if(D2(s.x,s.y,g.x,g.y)<s.r**2)g.hp=Math.min(g.hpMax,g.hp+g.hpMax*.05*dt);if(s.t<=0)g.spr=null}}
// 致命傷時依序：護心詞條、神魂歸位、續命丹。回傳 1 代表活下來
function saved(){if(meSave())return 1;const g=G,t=g.time||0,A=Math.min(80,g.A.heart||0),up=(f,a,b)=>{g.hp=g.hpMax*f;g.inv=2.5;ban(a,b);g.eb.length=0;near(g.x,g.y,190,e=>hit(e,60,{raw:1,kb:90}));g.fx.push({k:'ring',x:g.x,y:g.y,r:190,t:.6,T:.6});return 1};
 if(A&&!(g.hrT>t)&&Math.random()*100<A){g.hrT=t+45;return up(.2,'護心','留住最後一口氣')}
 if(g.rev>0){g.rev--;return up(.5,'神魂歸位',g.rev?`還能再用 ${g.rev} 次`:'次數已經用完')}
 if(g.pill>0){g.pill--;onPill();return up(.45,'續命丹',g.pill?`還帶著 ${g.pill} 顆`:'最後一顆也用掉了')}return 0}
// ---- 天色：只染地面，妖怪與警示不受影響 ----
const SKY=[0,'rgba(214,224,222,.34)','rgba(150,170,160,.14)','rgba(206,124,62,.17)','rgba(40,52,84,.26)','rgba(198,204,204,.42)','rgba(190,126,44,.18)','rgba(70,86,98,.26)','rgba(30,34,58,.34)','rgba(112,34,26,.2)'];
function skyGround(c){const k=SKY[G.lv0-1];if(k){c.fillStyle=k;c.fillRect(0,0,W,H)}}
// 泉：畫在妖怪腳下
function drawSpring(c,t){const s=G.spr;if(!s)return;const a=Math.min(1,s.t,(16-s.t)*2);c.save();c.translate(s.x,s.y);c.scale(1,.62);c.globalAlpha=a*.55;shape(c,c=>c.arc(0,0,s.r,0,TAU),'#9cc8bd');c.strokeStyle='#1f7478';for(let i=0;i<3;i++){const u=(t*.4+i/3)%1;c.globalAlpha=a*(1-u)*.9;c.lineWidth=2.5;c.beginPath();c.arc(0,0,s.r*(.25+.75*u),0,TAU);c.stroke()}c.restore();c.globalAlpha=a;dr(c,'mot2',8,s.x-25,s.y-40+Math.sin(t*3)*3,50);c.globalAlpha=1}
// 前景：雨絲、落葉、風痕、遠處的霧。都很淡，紅色警示畫在這之上
function skyFront(c,X,Y,t){const n=G.lv0,wr=(v,m)=>((v%m)+m)%m;c.lineCap='round';
 if(n===8||n===10){c.strokeStyle='rgba(60,78,92,.3)';c.lineWidth=1.3;c.beginPath();for(let i=0;i<46;i++){const x=X+wr(i*97.3-t*150-X*.4,W+40)-20,y=Y+wr(i*173.7+t*900-Y*.4,H+60)-30;c.moveTo(x,y);c.lineTo(x-5,y+24)}c.stroke()}
 if(n===7||n===4){for(let i=0;i<13;i++){const x=X+wr(i*131-t*34-X*.5,W+40)-20,y=Y+wr(i*211+t*46-Y*.5,H+40)-20;c.save();c.translate(x,y);c.rotate(t*1.2+i);c.globalAlpha=.5;shape(c,c=>c.ellipse(0,0,6,2.6,0,0,TAU),i%3?'#b0662a':'#8c3a28');c.restore()}c.globalAlpha=1}
 if((n===3||n===10)&&G.wv>.05){c.strokeStyle='#5d6f72';c.lineWidth=1.6;const a=Math.cos(G.wa),b=Math.sin(G.wa);for(let i=0;i<14;i++){const u=wr(i*.37+t*1.5,1),x=X+wr(i*149.3,W),y=Y+wr(i*227.7,H),l=70;c.globalAlpha=G.wv*.38*Math.sin(u*Math.PI);c.beginPath();c.moveTo(x+a*u*120,y+b*u*120);c.quadraticCurveTo(x+a*(u*120+l*.5)-b*7,y+b*(u*120+l*.5)+a*7,x+a*(u*120+l),y+b*(u*120+l));c.stroke()}c.globalAlpha=1}
 if(n===2||n===6){const r0=n===6?150:230,g=c.createRadialGradient(G.x,G.y,r0,G.x,G.y,r0+250),k=n===6?.8:.42;g.addColorStop(0,'rgba(232,232,224,0)');g.addColorStop(1,`rgba(232,232,224,${k})`);c.fillStyle=g;c.fillRect(X-20,Y-20,W+40,H+40)}}

// ---- 進度與選關（介面用） ----
const ST_REC=[[400,700,1100,1600,2200,2900,3800,4900,6300,8000],[3000,4000,5200,6000,7000,8800,10500,13000,16000,20000],[7500,9000,10500,12500,14500,16500,18500,20500,22500,25000],[15000,16000,17000,18000,19500,21000,22500,24000,25500,27000],[22000,24000,25500,27000,28500,30000,31500,33000,34500,36000]];
const stDone=a=>SV.sd[a]||0,stMax=a=>areaOpen(a)?Math.min(10,stDone(a)+1):0,stCur=(a=SV.area)=>Math.max(1,Math.min(SV.sl[a]||1,stMax(a)||1));
// 左右換關：到頭就接到前後的大關
function stMove(d){let a=SV.area,n=stCur()+d;if(n<1){if(a<1)return 0;a--;n=stMax(a)}else if(n>stMax(a)){if(n>10&&areaOpen(a+1)){a++;n=1}else return 0}SV.area=a;SV.sl[a]=n;return 1}
const stName=(a,n)=>`${AREAS[a].n}　第${CNN[n-1]}關`;
const stRules=n=>{const k=KEEP.filter(x=>x[0]<n).map(x=>x[1]);return `<p><b>${STG[n-1][0]}</b>　${STG[n-1][1]}</p>${k.length?`<p class="tip">仍然有效：${k.join('、')}</p>`:''}`};
const stAid=n=>{const k=AID.filter(x=>x[0]<=n&&!(x[0]===5&&n>8)).map(x=>x[1]);return k.length?k.join('；')+'。':'神魂歸位可用一次。'};
const pillPrice=()=>80;
function buyPill(n){if(SV.pill>=pillCap(n)||SV.gold<pillPrice())return 0;SV.gold-=pillPrice();SV.pill++;return 1}
const winTick=(a,n)=>3+(n/3|0)+a,firstTick=n=>n===10?15:n===5?10:5;
