// 景：每個大關拆成三個景（地面、擺設、天候都不同），八十關各有名字；也管三處秘境與每境自己的機關
// 秘境 5～7 是支線，難度相當於第 RK+1 境
const RK=[0,1,2,3,4,1,2,3],BOSSA={5:'荷塘老鯉',6:'燈影心魔',7:'花間劍仙'},bossN=g=>g.boss.boss!==1&&BOSSA[g.area]||BOSSN[g.boss.boss],
 ELN=['精怪','冰猿','熔岩巨人','鬼卒統領','天門力士','玄龜','守夜人','花將軍'],AIB=[0,1,2,3,4,1,2,4];
// 從第幾關開始、景名、地面、染色、擺設（前一碼是哪張拼圖、後一碼是第幾格）、天候
const SCENE=[
 [[1,'竹徑','g0',0,'00 06 01 02 03 04 06 01 06','leaf'],[4,'石徑','g10',0,'00 08 01 02 03 04 08 02 08','fly'],[8,'楓林','g8',0,'20 03 01 02 03 04 23 01 05','maple']],
 [[1,'雪岸','g1',0,'10 10 11 12 13 14 16 17 18','snow'],[4,'冰湖','g1','#d0e5f1','11 17 11 12 15 14 18 12 17','snow'],[8,'寒林','g11','#d3e2f0','16 13 11 12 13 14 16 13 18','snow']],
 [[1,'谷口','g8','#f2cdb6','20 23 21 22 23 24 26 27 28','ash'],[4,'熔河','g2',0,'20 21 21 22 23 24 27 21 27','ash'],[8,'火心','g2','#f2c0b0','21 27 26 22 25 24 21 27 28','ember']],
 [[1,'荒原','g3',0,'30 36 31 32 33 34 37 30 38','sand'],[4,'亂葬崗','g11',0,'38 30 38 32 33 34 38 36 33','paper'],[8,'殘城','g10','#eed8b2','31 37 36 35 35 34 36 31 38','sand']],
 [[1,'雲階','g4',0,'40 48 41 42 43 44 46 47 48','cloud'],[4,'雲海','g9',0,'44 41 41 42 43 44 47 41 47','cloud'],[8,'天宮','g4','#fae3b0','48 46 48 45 45 44 48 46 47','gold']],
 [[1,'荷塘','g5',0,'07 07 00 02 03 04 07 05 47','fly'],[4,'蘆岸','g12',0,'10 07 01 02 03 04 00 07 08','rain0'],[8,'夜泊','g5','#c4cdec','07 08 07 02 05 04 07 47 08','fly']],
 [[1,'長街','g6',0,'08 08 05 05 03 04 08 47 48','lan'],[4,'石橋','g10','#c9d0ec','08 47 08 05 03 04 47 08 03','lan'],[8,'戲臺','g6','#f8d0be','08 48 05 45 05 04 08 48 08','work']],
 [[1,'花徑','g7',0,'00 46 46 42 03 04 46 47 40','petal'],[4,'花塢','g10','#fadfe2','46 46 01 02 05 04 46 46 08','petal'],[8,'歸舟','g5','#fff0f2','07 46 07 42 05 04 07 47 46','petal']]];
const sceneOf=(a,n)=>SCENE[a].filter(s=>s[0]<=n).at(-1);
// 關名|說明|機關|天色。機關：1 薄霧 2 成群 3 陣風 5 燈籠 6 濃霧 8 落雷 11 吹雪 12 火雨 13 箭雨 15 潮水 16 煙火 17 花信風
// 天色：0 白天 1 清晨 2 黃昏 3 夜 4 陰雨 5 血月
const STGA=[
 ['入山|山路平靜，先練練手。||0','晨霧|霧裡的狐狸一次來一群。|1,2|1','竹浪|陣風會把你和妖彈吹偏。|3|0','古道斜陽|走上石徑，妖怪成群圍來。|2|2','燈夜|燈籠妖變多，炸開也傷妖怪。|5|3','迷蹤|濃霧鎖山，看不遠。|6|1','群狐拜月|狐群趁夜下山，燈籠妖也跟著來。|2,5|3','楓雨|滿山紅葉，落雷劈人也劈妖。|8|4','霜葉|風一陣緊過一陣，霧也起來了。|3,1|2','天劫|風雷燈籠齊至，末王更耐打。|3,8,5|5'],
 ['初雪|岸邊積雪，冰面會滑。||0','狼嚎|狼群一次來得更多。|2|1','吹雪|風雪來時大家都走得慢，冰錐從天上落下。|11|4','鏡湖|冰湖開闊，小心滑倒。||0','冰燈|寒燈變多，碎開會凍人。|5|3','雪霧|白茫茫一片，看不遠。|6|1','封河|吹雪裡有狼群。|11,2|4','寒林|林子裡有霧，狼群藏在霧裡。|2,1|3','月下霜|最靜的一夜，只有風推著你走。|3|3','天劫|風雪、狼群、寒燈一起來。|11,2,5|5'],
 ['紅葉谷口|谷外還有樹，往裡就沒有了。||2','火雨|火石從天上落下，也會砸到妖怪。|12|2','獸群|火獸一次來一群。|2|0','熔河|遍地是熔岩，火蟾一碰就炸。|5|0','焦風|熱風吹偏妖彈，也推著你走。|3|2','煙瘴|黑煙遮眼，看不遠。|6|4','蟾鳴|獸群帶著火蟾衝出來。|2,5|2','火心|地火正旺，黑煙與火雨一起來。|12,1|5','餘燼|獸群從煙裡衝出來。|2,1|3','天劫|火雨、熱風、火蟾一起來。|12,3,5|5'],
 ['殘旗|風沙裡只剩旗子。||0','馬蹄|騎兵衝得更寬。|2|2','箭雨|一排紅線掃過，箭也射妖怪。|13|0','亂葬|紙錢滿地，薄霧裡有動靜。|1|1','鬼火|破鼓變多，妖怪會發狂。|5|3','夜霧|看不遠，只聽見馬蹄。|6,2|3','點將|騎兵與箭雨一起來。|13,2|2','殘城|城牆邊風沙很大。|3|4','無人收屍|箭從霧裡射來。|13,1|3','天劫|騎兵、箭雨、戰鼓一起來。|13,2,5|5'],
 ['雲階|白玉階上，石俑列隊。||0','天風|高處風大。|3|1','仙鹿|鹿群踏雲而來。|2|0','雲海|腳下只有雲，霧氣很薄。|1|1','天雷|落雷劈人也劈妖。|8|4','迷雲|雲霧合攏，看不遠。|6|1','金鐘|鐘靈變多，碎開會散彈。|5|2','天宮|雷聲更近了。|8,3|3','月宮|風裡有鹿鳴。|3,2|3','天劫|天雷、天風、金鐘一起來。|8,3,5|5'],
 ['採蓮|水淺處好走，深水會拖慢腳步。||1','潮信|潮水推著所有人走，也會沖掉妖彈。|15|0','鷺影|水狼成群。|2|1','蘆花|蘆葦岸邊起了薄霧。|1|2','蛙鼓|火蟾變多，一碰就炸。|5|4','煙波|水氣上來，看不遠。|6|1','大潮|潮水帶著水狼一起來。|15,2|2','夜泊|夜裡有霧，水狼靠得很近。|2,1|3','荷雨|雨打荷葉，雷也跟著來。|8|4','天劫|大潮、落雷、火蟾一起來。|15,8,5|5'],
 ['初燈|站在燈影裡，傷害會提高。||3','煙火|煙火在頭頂炸開，專打妖怪，火星別踩。|16|3','人潮|狐狸混在人群裡。|2|2','過橋|橋上沒有人，薄霧裡只有燈。|1|3','燈謎|燈籠妖變多，炸開也傷妖怪。|5|3','夜霧|只看得見燈。|6|3','元宵|煙火放個不停，燈籠妖也多。|16,5|3','開鑼|戲臺上空無一人，臺下都是狐狸。|2,5|3','散場|人都走了，狐狸沒走。|2,1|3','天劫|煙火、燈籠、狐群一起來。|16,5,2|5'],
 ['初開|花叢裡會慢慢回血。||1','花信風|花風吹過，妖怪都慢下來。|17|0','鹿鳴|鹿群穿過花徑。|2|1','花塢|蝶影變多。|5|2','飛紅|風大，落花迷眼。|3|2','春霧|花氣成霧，看不遠。|6|1','百蝶|花風更常來，蝶也更多。|17,5|0','歸舟|花落在水上，鹿群逆著風來。|2,3|2','夜櫻|夜裡打雷，花落得更急。|8|3','天劫|花風、落雷、鹿群一起來。|17,8,2|5']].map(a=>a.map(s=>{const[n,d,m,k]=s.split('|');return{n,d,m:m?m.split(',').map(Number):[],k:+k}}));
const stg=(a,n)=>STGA[a][n-1],SKYC=[0,'#fff6e0','#ffd9b4','#bcc6e4','#d6dee2','#f2c4b8'],has=n=>G.md.has(n);
// 新三境的妖怪由既有妖怪重新編隊：種類 → [拼圖, 第幾格]
const FMIX={5:{ghost:['foes2',0],fox:['foes2',1],ox:['foes',2],crow:['foes3',3],lamp:['foes3',4],elite:['foes2',2]},6:{ghost:['foes',0],fox:['foes',1],ox:['foes5',2],crow:['foes5',3],lamp:['foes',4],elite:['foes4',5]},7:{ghost:['foes2',3],fox:['foes5',1],ox:['foes',2],crow:['foes3',3],lamp:['foes2',4],elite:['foes5',5]}};
const foeAt=(a,k)=>FMIX[a]?FMIX[a][k]:[FOEK[a],FI[k]],PILA={5:['scn',8,8],6:['scn3',8,8],7:['scn5',6,6]},pilOf=a=>PILA[a]||[OBK[a],3,4],shotOf=a=>({5:'ice',6:'ob3',7:'ob5'})[a]||OBK[a];
const GR={},grd=k=>GR[k]||(GR[k]=load(k)),shN=c=>SCN[+c[0]];
// 進那一境前才下載需要的圖
function needPic(a){const s=new Set();for(const q of SCENE[a])for(const c of q[4].split(' '))s.add(shN(c));for(const k in FI)s.add(foeAt(a,k)[0]);if(a){s.add(pilOf(a)[0]);s.add(shotOf(a))}if(a===7)s.add('ob5');return[...s].filter(Boolean)}
function realmLoad(a,all,lv){for(const k of needPic(a))if(!SH[k])SH[k]=load(k);for(const s of SCENE[a])if(all||s===sceneOf(a,lv||1))grd(s[2])}
const sceneReady=(a,n)=>needPic(a).every(k=>ready(SH[k]))&&ready(grd(sceneOf(a,n)[2]));
// ---- 地面：手繪貼圖鋪滿，再染天色 ----
// 每一關的貼圖先染好存著，每格畫面只要貼，不用重染
const GT=620,GTL={k:'',m:null};
function groundTile(){const g=G,s=g.sc,k=SKYC[stg(g.area,g.lv0).k],id=s[2]+s[3]+k,m=grd(s[2]);if(GTL.k===id)return GTL.m;if(!ready(m))return null;GTL.k=id;return GTL.m=mk(720,720,c=>{c.drawImage(m,0,0,720,720);c.globalCompositeOperation='multiply';for(const q of[s[3],k])if(q){c.fillStyle=q;c.fillRect(0,0,720,720)}})}
function ground(c,X,Y){const m=groundTile();if(m){for(let x=-((X%GT)+GT)%GT;x<W;x+=GT)for(let y=-((Y%GT)+GT)%GT;y<H;y+=GT)c.drawImage(m,x-.6,y-.6,GT+1.2,GT+1.2);return}
 const P=paper();for(let x=-((X%512)+512)%512;x<W;x+=512)for(let y=-((Y%512)+512)%512;y<H;y+=512)c.drawImage(P,x-.5,y-.5,513,513);if(WASH[G.area]){c.fillStyle=WASH[G.area];c.fillRect(0,0,W,H)}}
// 擺設：每格一件，境界越高浮現越多。燈籠在夜裡照亮腳邊
const KITC={};
function props(c,X,Y){const g=G,s=g.sc,K=KITC[s[4]]||(KITC[s[4]]=s[4].split(' ')),q=250,nt=stg(g.area,g.lv0).k===3||g.area===6;
 for(let j=Math.floor(Y/q)-1;j<=(Y+H)/q+1;j++)for(let i=Math.floor(X/q)-1;i<=(X+W)/q+1;i++){const r=seeded((i*73856093^j*19349663)>>>0);r();r();const n=r()*9|0,cd=K[n],e=+cd[1],al=g.scn[SR[n]]*(e===2||e===4?.6:.92);if(al<.02)continue;const z=SW[e],x=i*q+r()*130,y=j*q+r()*130;if(nt&&e===8){const L=c.createRadialGradient(x,y+20,4,x,y+20,105);L.addColorStop(0,'rgba(250,196,110,.42)');L.addColorStop(1,'rgba(250,196,110,0)');c.globalAlpha=al;c.fillStyle=L;c.fillRect(x-106,y-86,212,212)}c.globalAlpha=al;dr(c,shN(cd),e,x-z/2,y-z/2,z)}c.globalAlpha=1}
// ---- 秘境的地面區塊：深水、燈影、花叢 ----
Object.assign(GROUND,{
 5:[9,27,47].map(sd=>mk(480,340,(c,w,h)=>{const r=seeded(sd);for(let i=0;i<5;i++){blob(c,w,h,seeded(sd),1-i*.05);c.fillStyle='rgba(38,104,112,.17)';c.fill()}c.save();blob(c,w,h,seeded(sd),.9);c.clip();c.lineWidth=2;for(let i=0;i<15;i++){const x=w*(.15+r()*.7),y=h*(.15+r()*.7),z=20+r()*46;c.strokeStyle=`rgba(226,246,240,${.25+r()*.35})`;c.beginPath();c.ellipse(x,y,z,z*.3,0,r()*3,r()*3+2.6);c.stroke()}c.restore()})),
 6:[1,2,3].map(()=>mk(480,340,(c,w,h)=>{c.translate(w/2,h/2);c.scale(1,h/w);const g=c.createRadialGradient(0,0,10,0,0,w/2);g.addColorStop(0,'rgba(255,214,140,.72)');g.addColorStop(.6,'rgba(246,186,98,.42)');g.addColorStop(.92,'rgba(240,170,84,.22)');g.addColorStop(1,'rgba(240,170,84,0)');c.fillStyle=g;c.fillRect(-w/2,-w/2,w,w);c.strokeStyle='rgba(168,92,36,.5)';c.lineWidth=3;c.setLineDash([16,13]);c.beginPath();c.arc(0,0,w*.45,0,TAU);c.stroke()})),
 7:[13,33,57].map(sd=>mk(480,340,(c,w,h)=>{const r=seeded(sd);blob(c,w,h,seeded(sd),.95);c.fillStyle='rgba(122,168,108,.34)';c.fill();for(let i=0;i<190;i++){const a=r()*TAU,q=Math.sqrt(r())*.43,x=w*(.5+Math.cos(a)*q),y=h*(.5+Math.sin(a)*q),z=6+r()*8;c.save();c.translate(x,y);c.scale(1,.75);c.rotate(r()*6);c.fillStyle=['#eda7b2','#f6cfd0','#e58a9c','#fbe9e2'][i&3];for(let k=0;k<5;k++){c.rotate(TAU/5);c.beginPath();c.ellipse(0,-z*.55,z*.36,z*.55,0,0,TAU);c.fill()}c.fillStyle='#c98a3a';c.beginPath();c.arc(0,0,z*.18,0,TAU);c.fill();c.restore()}}))});
// ---- 每境的機關。妖怪也會中招 ----
const foeHit=(x,y,r,d,o)=>near(x,y,r,e=>hit(e,d,{raw:1,...o}));
function sceneStep(dt){const g=G,t=g.time||0,A=g.area,d=70+g.t*.8;if(g.won)return;
 if(A===7&&g.ice&&g.hp<g.hpMax){g.hp=Math.min(g.hpMax,g.hp+g.hpMax*.006*dt);tipOnce('花叢','站在花裡會慢慢回血')}
 if(A===6&&g.ice)tipOnce('燈影','站在燈影裡傷害提高');
 if(A===5&&g.ice)tipOnce('深水','走得慢，妖怪更慢');
 if(g.slowT>0){g.slowT-=dt;for(const e of g.foes)if(!e.boss)e.sl=Math.max(e.sl||0,.15)}
 if(g.tide>0){g.tide-=dt;const x=Math.cos(g.tda),y=Math.sin(g.tda),k=Math.sin(Math.min(1,g.tide/2.4)*Math.PI);for(const e of g.foes)if(!e.boss){e.x+=x*125*k*dt;e.y+=y*125*k*dt}if(!(g.dash>0)){g.x+=x*52*k*dt;g.y+=y*52*k*dt}}
 if(g.t<8||(g.evT-=dt)>0)return;const has2=n=>has(n)&&++g.evN;g.evT=1;
 if(has2(12)){g.evT=rnd(1.7,2.7);for(let i=0;i<2;i++){const x=g.x+rnd(-170,170),y=g.y+rnd(-260,260);later(i*.25,()=>{warnC(x,y,44,1.05,13);later(1.04,()=>{SFX.fire();g.fx.push({k:'boom',x,y,r:62,t:.42,T:.42,i:4});foeHit(x,y,64,d)})})}tipOnce('火雨','看見紅圈就離開，妖怪也會被砸')}
 if(has2(13)){g.evT=rnd(6.5,8.5);const a=rnd(TAU),R=Math.hypot(W,H)*.62,nx=-Math.sin(a),ny=Math.cos(a),o0=rnd(-40,40);for(let i=-2;i<3;i++){const o=i*92+o0,x=g.x-Math.cos(a)*R+nx*o,y=g.y-Math.sin(a)*R+ny*o;later((i+2)*.12,()=>{warnL(x,y,a,R*2,26,1.15,14);later(1.15,()=>{SFX.cut();for(const e of[...g.foes]){const u=e.x-x,v=e.y-y;if(Math.abs(v*Math.cos(a)-u*Math.sin(a))<24)hit(e,d*.8,{raw:1})}g.arw=g.arw||[];g.arw.push({x,y,a,l:R*2,t:.4})})})}tipOnce('箭雨','站在兩條紅線中間')}
 if(has2(11)){g.evT=rnd(9,12);g.bz=4.5;ban('吹雪','大家都走得慢，小心冰錐','sm');for(let i=0;i<7;i++){const x=g.x+rnd(-170,170),y=g.y+rnd(-250,250);later(.6+i*.5,()=>{warnC(x,y,38,.95,12);later(.94,()=>{SFX.ice();g.fx.push({k:'ice',x,y,r:56,t:.5,T:.5});foeHit(x,y,58,d*.7,{slow:2})})})}}
 if(has2(15)){g.evT=rnd(10,13);g.tda=rnd(TAU);g.tide=2.4;SFX.wave();SFX.wave();g.eb.length=0;ban('潮水來了','順著水走','sm')}
 if(has2(16)){g.evT=rnd(5.5,7.5);const n=3+(g.t/90|0);for(let i=0;i<n;i++){const x=g.x+rnd(-170,170),y=g.y+rnd(-250,250);later(i*.35,()=>{warnC(x,y,34,1,9);later(1,()=>{SFX.boom();g.fwk.push({x,y,t:1,c:i%4,r:rnd(70,100)});foeHit(x,y,104,d*1.25,{kb:16})})})}tipOnce('煙火','圈很小，炸開的範圍很大')}
 if(has2(17)){g.evT=rnd(11,14);g.slowT=5;g.pw=5;SFX.up();ban('花信風','五秒內妖怪變慢','sm')}}
function tipOnce(a,b){const g=G;g.tps=g.tps||{};if(!g.tps[a]){g.tps[a]=1;ban(a,b,'sm')}}
// 秘境的障礙物被打碎
function sideCrack(p,d){const g=G,A=g.area;if(A===5){SFX.up();heal(g.hpMax*.05);g.fx.push({k:'nova',x:p.x,y:p.y,r:120,L:3,t:.5,T:.5});foeHit(p.x,p.y,120,d,{slow:2})}
 else if(A===6){SFX.boom();for(let i=0;i<3;i++){const a=i*TAU/3+.4;later(i*.12,()=>{const x=p.x+Math.cos(a)*60,y=p.y+Math.sin(a)*46;g.fwk.push({x,y,t:1,c:i,r:80});foeHit(x,y,90,d,{kb:14})})}}
 else{SFX.up();g.slowT=3;g.pw=3;foeHit(p.x,p.y,110,d)}}
// ---- 前景：天候與機關的畫面 ----
const FWC=['#c8432f','#d99a2b','#2f8f9c','#c75a86'];
function sceneFront(c,X,Y,t){const g=G,wx=g.sc[5],wr=(v,m)=>((v%m)+m)%m,P=(i,vx,vy,k=.5,s=1)=>[X+wr(i*131.7*s+t*vx-X*k,W+60)-30,Y+wr(i*211.3*s+t*vy-Y*k,H+60)-30],each=(n,f)=>{for(let i=0;i<n;i++)f(i)};
 const L=(x,y,a,w,h,col,al)=>{c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=al;shape(c,c=>c.ellipse(0,0,w,h,0,0,TAU),col);c.restore()};
 if(wx==='leaf')each(9,i=>{const[x,y]=P(i,-26,38);L(x,y,t*.9+i,9,2.2,i%3?'#8fa05c':'#b59a52',.7)});
 if(wx==='maple')each(16,i=>{const[x,y]=P(i,-34,46);L(x,y,t*1.3+i,6.5,4,['#b8442c','#d27a3a','#9c3626'][i%3],.72)});
 if(wx==='petal'||g.pw>0){const n=g.pw>0?46:18,v=g.pw>0?-150:-30;each(n,i=>{const[x,y]=P(i,v,g.pw>0?70:34);L(x,y,t*1.5+i,5.5,3.2,['#eb9fae','#f7d3d4','#df8197'][i%3],.8)})}
 if(wx==='snow'||g.bz>0){const b=g.bz>0;c.fillStyle='#fdfeff';each(b?70:30,i=>{const[x,y]=P(i,b?-210:-14,b?250:44);c.globalAlpha=.85;c.beginPath();c.arc(x,y,1.4+i%4*.8,0,TAU);c.fill()});if(b){c.globalAlpha=Math.min(.26,g.bz*.2);c.fillStyle='#eaf3f8';c.fillRect(X-20,Y-20,W+40,H+40)}}
 if(wx==='ash'||wx==='ember')each(wx==='ember'?26:14,i=>{const[x,y]=P(i,12,-30);L(x,y,t+i,i%3?2.2:3,i%3?1.5:2.2,i%3?'#5e5450':'#d8582c',.7)});
 if(wx==='sand'){c.strokeStyle='#a98448';c.lineCap='round';each(16,i=>{const[x,y]=P(i,190,8,.5);c.globalAlpha=.3;c.lineWidth=1.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+26,y-5,x+54,y+2);c.stroke()})}
 if(wx==='paper')each(9,i=>{const[x,y]=P(i,24,30);c.save();c.translate(x,y);c.rotate(t+i);c.scale(1,Math.abs(Math.cos(t*1.7+i))*.8+.2);c.globalAlpha=.85;c.fillStyle='#f4ecd2';c.strokeStyle='#a39468';c.lineWidth=1;c.beginPath();c.arc(0,0,6.5,0,TAU);c.rect(2,-2,-4,4);c.fill('evenodd');c.stroke();c.restore()});
 if(wx==='cloud'||wx==='gold')each(5,i=>{const x=X+wr(i*191+t*16-X*.7,W+340)-170,y=Y+wr(i*263-Y*.7,H+200)-100,G0=c.createRadialGradient(0,0,6,0,0,120);G0.addColorStop(0,wx==='gold'?'rgba(255,240,206,.4)':'rgba(255,255,255,.46)');G0.addColorStop(1,'rgba(255,255,255,0)');c.save();c.translate(x,y);c.scale(1.5,.42);c.globalAlpha=1;c.fillStyle=G0;c.fillRect(-120,-120,240,240);c.restore()});
 if(wx==='fly')each(7,i=>{const x=X+wr(i*157-X*.6+Math.sin(t*.7+i*2)*60,W),y=Y+wr(i*229-Y*.6+Math.cos(t*.6+i)*50,H),f=Math.abs(Math.sin(t*13+i));c.save();c.translate(x,y);c.rotate(Math.sin(t*.7+i)*.6);c.globalAlpha=.75;c.strokeStyle='#3e6c70';c.lineWidth=1.8;c.beginPath();c.moveTo(-8,0);c.lineTo(7,0);c.stroke();c.fillStyle='rgba(150,190,192,.7)';for(const s of[-1,1]){c.beginPath();c.ellipse(-1,s*4,2.4,6*(.4+f*.6),s*.4,0,TAU);c.fill();c.beginPath();c.ellipse(3,s*4,2.2,5.4*(.4+f*.6),-s*.3,0,TAU);c.fill()}c.restore()});
 if(wx==='lan'||wx==='work')each(7,i=>{const[x,y]=P(i,7,-16,.45);c.save();c.translate(x,y+Math.sin(t+i)*6);c.globalAlpha=.62;c.fillStyle='#e0793c';c.strokeStyle='#8c3a22';c.lineWidth=1.3;c.beginPath();c.moveTo(-7,-9);c.quadraticCurveTo(0,-15,7,-9);c.lineTo(5.5,8);c.lineTo(-5.5,8);c.closePath();c.fill();c.stroke();c.fillStyle='#ffe3a0';c.fillRect(-3,2,6,5);c.restore()});
 if(wx==='rain0'||has(8)){c.strokeStyle='rgba(60,78,92,.3)';c.lineWidth=1.3;c.globalAlpha=1;c.beginPath();each(has(8)?46:24,i=>{const[x,y]=P(i,-150,900,.4);c.moveTo(x,y);c.lineTo(x-5,y+24)});c.stroke()}
 if(g.tide>0){const u=1-g.tide/2.4,a=g.tda,R=Math.hypot(W,H)*.6;c.save();c.translate(g.x,g.y);c.rotate(a);for(let k=0;k<4;k++){const x=-R+u*R*2.1-k*52;c.globalAlpha=(.75-k*.16)*Math.sin(u*Math.PI);c.strokeStyle=k?'#d6f0ea':'#ffffff';c.lineWidth=k?5:9;c.beginPath();for(let y=-R;y<=R;y+=26)c.lineTo(x+Math.sin(y*.03+k+t*3)*12,y);c.stroke()}c.globalAlpha=.14*Math.sin(u*Math.PI);c.fillStyle='#4c9c98';c.fillRect(-R,-R,u*R*2.1,R*2);c.restore()}
 for(const f of g.fwk){const u=1-f.t,n=16;c.globalAlpha=Math.min(1,f.t*1.7);c.strokeStyle=FWC[f.c];c.lineCap='round';const e=1-(1-u)**3;for(let q=0;q<2;q++)for(let i=0;i<n;i++){const a=(i+q*.5)*TAU/n,r=f.r*e*(q?.58:1);c.lineWidth=q?2:3;c.beginPath();c.moveTo(f.x+Math.cos(a)*r*.62,f.y+Math.sin(a)*r*.62+u*u*16);c.lineTo(f.x+Math.cos(a)*r,f.y+Math.sin(a)*r+u*u*26);c.stroke()}}
 if(g.arw)for(const q of g.arw){const u=1-q.t/.4;c.save();c.translate(q.x,q.y);c.rotate(q.a);c.globalAlpha=1;for(let i=0;i<5;i++)mid2(c,q.l*(u*1.2-.1)-i*70);c.restore()}
 if(has(1)||has(6)){const r0=has(6)?150:230,q=c.createRadialGradient(g.x,g.y,r0,g.x,g.y,r0+250),k=has(6)?.8:.42;q.addColorStop(0,'rgba(232,232,224,0)');q.addColorStop(1,`rgba(232,232,224,${k})`);c.globalAlpha=1;c.fillStyle=q;c.fillRect(X-20,Y-20,W+40,H+40)}c.globalAlpha=1}
function mid2(c,x){if(ready(SH.ob4))mid(c.translate(x,0)||c,'ob4',5,58);c.translate(-x,0)}
function sceneTick(dt){const g=G;if(g.bz>0)g.bz-=dt;if(g.pw>0)g.pw-=dt;if(g.fwk.length){for(const f of g.fwk)f.t-=dt*1.25;g.fwk=g.fwk.filter(f=>f.t>0)}if(g.arw){for(const q of g.arw)q.t-=dt;g.arw=g.arw.filter(q=>q.t>0)}}
