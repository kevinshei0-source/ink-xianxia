// 小關：每個大關十關，地圖相同，天色、規則與強度逐關變化；也管續命手段
const CNN='一二三四五六七八九十',
 STM=[[0.5,1.02,1.49,2,2.62,3.41,4.48,5.88,7.75,10],[3.38,4.3,5.56,7.17,9.16,11.7,15,19.3,25.7,34],[14.3,18.1,22.9,28.8,35.8,44.3,54.6,66.7,82,101],[58.5,75.2,95.9,121.0,151.0,189.0,233.0,279.0,328.0,386.0],[150,178,208,242,278,318,360,406,456,510],[2.64,3.33,4.18,5.2,6.53,8.2,10.2,12.6,15.5,19.2],[11.9,15.2,19.5,24.9,31.6,39.8,50.2,62.9,78.6,97.4],[44.8,55.1,68.3,84.0,103.0,124.0,151.0,181.0,219.0,262.0]],
 STD=[[0.36,0.864,1.04,1.25,1.35,1.47,1.63,1.8,1.95,2.1],[1.54,1.69,1.86,2.04,2.25,2.48,2.74,3,3.29,3.6],[2.56,2.8,3.04,3.32,3.61,3.94,4.28,4.65,5.04,5.47],[4.22,4.66,5.14,5.68,6.24,6.87,7.44,8.09,8.75,9.44],[6.5,7,7.5,8,8.5,9,9.5,10,10.5,11],[1.38,1.5,1.63,1.79,1.95,2.12,2.3,2.51,2.71,2.93],[2.32,2.56,2.82,3.11,3.43,3.76,4.13,4.54,4.96,5.41],[3.79,4.16,4.56,4.97,5.41,5.87,6.36,6.89,7.47,8.07]],
 TBL=[0,0,0,1,1,2,3,4,5,5],
 // 從某一關起一直有效的規則
 KEEP=[[4,'精怪成雙'],[6,'妖王多一圈妖彈'],[7,'精怪死後爆彈'],[8,'妖怪更快'],[9,'墨蛟再臨']],
 AID=[[3,'場上會湧出回春泉，站進去就回血'],[4,'打倒精怪必掉回春丹'],[5,'神魂歸位可用兩次'],[9,'神魂歸位可用三次']],
 pillCap=n=>n>8?3:n>4?2:1;
const is=(...a)=>a.some(n=>G.md.has(n));
let onPill=()=>{};
function stageInit(g,M){const n=g.lv0=Math.max(1,Math.min(10,M.lv||1)),a=g.area;g.tb=TBL[n-1];g.md=new Set(stg(a,n).m);g.sc=sceneOf(a,n);Object.assign(g,{evT:rnd(9,12),evN:0,fwk:[],bz:0,pw:0,slowT:0,tide:0});g.A0={...g.A0,m:STM[a][n-1],dm:STD[a][n-1]};g.rev=1+(n>4)+(n>8)+(!a&&n<2?2:0);g.pill=M.pill||0;worldInit(g);Object.assign(g,{spr:null,spT:n>2?50:1e9,rnT:3,wa:rnd(TAU),wv:0,lvs:[]})}
// 每一步：陣風、落雷、回春泉
function stageStep(dt){const g=G,t=g.time||0;
 if(is(3)){const on=t%13>8.5;if(on&&!g.wOn2){g.wa=rnd(TAU);if(!g.wTip){g.wTip=1;ban('起風了','順著風走比較快','sm')}}g.wOn2=on;g.wv=lerp(g.wv,on?1:0,dt*2);if(g.wv>.05&&!(g.dash>0)){const x=Math.cos(g.wa)*g.wv,y=Math.sin(g.wa)*g.wv;g.x+=x*34*dt;g.y+=y*34*dt;for(const b of g.eb){b.x+=x*46*dt;b.y+=y*46*dt}}}
 if(is(8)&&g.t>8&&!g.won&&(g.rnT-=dt)<=0){g.rnT=rnd(1.5,2.4);const x=g.x+rnd(-150,150),y=g.y+rnd(-230,230);warnC(x,y,46,1.05,13);later(1.04,()=>{SFX.bolt();near(x,y,58,e=>hit(e,90+g.t*.9,{raw:1}))})}
 if((g.spT-=dt)<=0&&!g.spr){const a=rnd(TAU);g.spr={x:g.x+Math.cos(a)*150,y:g.y+Math.sin(a)*190,t:16,r:56};g.spT=75;ban('回春泉湧出','站進泉裡就會回血','sm')}
 const s=g.spr;if(s){s.t-=dt;if(D2(s.x,s.y,g.x,g.y)<s.r**2)g.hp=Math.min(g.hpMax,g.hp+g.hpMax*.05*dt);if(s.t<=0)g.spr=null}}
// 致命傷時依序：護心詞條、神魂歸位、續命丹。回傳 1 代表活下來
function saved(){if(meSave())return 1;const g=G,t=g.time||0,A=Math.min(80,g.A.heart||0),up=(f,a,b)=>{g.hp=g.hpMax*f;g.inv=2.5;ban(a,b);g.eb.length=0;near(g.x,g.y,190,e=>hit(e,60,{raw:1,kb:90}));g.fx.push({k:'ring',x:g.x,y:g.y,r:190,t:.6,T:.6});return 1};
 if(A&&!(g.hrT>t)&&Math.random()*100<A){g.hrT=t+45;return up(.2,'護心','留住最後一口氣')}
 if(g.rev>0){g.rev--;return up(.5,'神魂歸位',g.rev?`還能再用 ${g.rev} 次`:'次數已經用完')}
 if(g.pill>0){g.pill--;onPill();return up(.45,'續命丹',g.pill?`還帶著 ${g.pill} 顆`:'最後一顆也用掉了')}return 0}
// 泉：畫在妖怪腳下
function drawSpring(c,t){const s=G.spr;if(!s)return;const a=Math.min(1,s.t,(16-s.t)*2);c.save();c.translate(s.x,s.y);c.scale(1,.62);c.globalAlpha=a*.55;shape(c,c=>c.arc(0,0,s.r,0,TAU),'#9cc8bd');c.strokeStyle='#1f7478';for(let i=0;i<3;i++){const u=(t*.4+i/3)%1;c.globalAlpha=a*(1-u)*.9;c.lineWidth=2.5;c.beginPath();c.arc(0,0,s.r*(.25+.75*u),0,TAU);c.stroke()}c.restore();c.globalAlpha=a;dr(c,'mot2',8,s.x-25,s.y-40+Math.sin(t*3)*3,50);c.globalAlpha=1}
// 陣風的風痕（其他天候在 scene.js）
function skyFront(c,X,Y,t){if(!has(3)||G.wv<=.05)return;const wr=(v,m)=>((v%m)+m)%m;c.lineCap='round';c.strokeStyle='#5d6f72';c.lineWidth=1.6;const a=Math.cos(G.wa),b=Math.sin(G.wa);for(let i=0;i<14;i++){const u=wr(i*.37+t*1.5,1),x=X+wr(i*149.3,W),y=Y+wr(i*227.7,H),l=70;c.globalAlpha=G.wv*.38*Math.sin(u*Math.PI);c.beginPath();c.moveTo(x+a*u*120,y+b*u*120);c.quadraticCurveTo(x+a*(u*120+l*.5)-b*7,y+b*(u*120+l*.5)+a*7,x+a*(u*120+l),y+b*(u*120+l));c.stroke()}c.globalAlpha=1}

// ---- 進度與選關（介面用） ----
const ST_REC=[[400,700,1100,1600,2200,2900,3800,4900,6300,8000],[3000,4000,5200,6000,7000,8800,10500,13000,16000,20000],[7500,9000,10500,12500,14500,16500,18500,20500,22500,25000],[17200,19000,20900,22800,25500,28200,31100,34100,37300,40500],[31900,35200,37800,40500,43200,46000,48800,51700,54600,57600],[2000,2600,3300,4100,5000,6000,7200,8600,10300,12500],[7200,8700,10400,12300,14400,16700,19300,22000,25100,29000],[16200,18500,20800,23200,25800,28500,31500,34900,38400,42800]];
const stDone=a=>SV.sd[a]||0,stMax=a=>areaOpen(a)?Math.min(10,stDone(a)+1):0,stCur=(a=SV.area)=>Math.max(1,Math.min(SV.sl[a]||1,stMax(a)||1));
// 左右換關：到頭就接到前後的大關
function stMove(d){let a=SV.area,n=stCur()+d;if(n<1){if(a<1||a>4)return 0;a--;n=stMax(a)}else if(n>stMax(a)){if(n>10&&a<4&&areaOpen(a+1)){a++;n=1}else return 0}SV.area=a;SV.sl[a]=n;return 1}
const stName=(a,n)=>`${AREAS[a].n}　第${CNN[n-1]}關`;
const stRules=(a,n)=>{const q=stg(a,n),k=KEEP.filter(x=>x[0]<=n).map(x=>x[1]);return `<p><b>${sceneOf(a,n)[1]}・${q.n}</b>　${q.d}</p>${woText(a,n)}${k.length?`<p class="tip">這關還有：${k.join('、')}</p>`:''}`};
const stAid=(n,a=SV.area)=>{if(!a&&n<2)return '第一關：神魂歸位可用三次，妖王現身時氣血回滿。';const k=AID.filter(x=>x[0]<=n&&!(x[0]===5&&n>8)).map(x=>x[1]);return k.length?k.join('；')+'。':'神魂歸位可用一次。'};
const pillPrice=()=>80;
function buyPill(n){if(SV.pill>=pillCap(n)||SV.gold<pillPrice())return 0;SV.gold-=pillPrice();SV.pill++;return 1}
const winTick=(a,n)=>1+(RK[a]>>1),firstTick=n=>n===10?6:n===5?4:2;
