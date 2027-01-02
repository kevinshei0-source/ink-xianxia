// 機緣：地圖上可以主動去碰的東西。八境各三種、共二十四種，每一關的組合都不同
// k 圖、z 大小、r 碰觸範圍、n 同時幾個、cd 用過後多久再出現（或再能用）、keep 用完還留著、flat 平貼地面
const WO={
 bell:{k:'wld0',i:0,n:'古鐘',d:'走過去碰它，鐘聲會定住周圍的妖怪。',z:104,r:40,c:1,cd:13,keep:1},
 rock:{k:'wld0',i:1,n:'滾石',d:'從哪邊推，它就往另一邊滾，一路輾過去。',z:84,r:40,c:2,cd:9},
 bamb:{k:'wld0',i:2,n:'彈竹',d:'踩上去會朝你走的方向彈出去，撞開妖怪。',z:104,r:36,c:2,cd:6,keep:1},
 snow:{k:'wld0',i:3,n:'雪球',d:'推一下就會滾，越滾越大。',z:54,r:34,c:2,cd:8},
 camp:{k:'wld0',i:4,n:'篝火',d:'站在旁邊取暖，不怕吹雪，傷害提高。',z:84,r:96,c:1,cd:10,life:22},
 thin:{k:'wld0',i:5,n:'薄冰',d:'引妖怪追過來，你一走過，冰就裂。',z:150,r:58,c:3,cd:8,flat:1},
 vent:{k:'wld0',i:6,n:'火口',d:'踩一下，一秒後噴發。附近的火口會接著噴。',z:92,r:40,c:3,cd:9,keep:1},
 seed:{k:'wld0',i:8,n:'火種',d:'撿起來，送進火鼎，四周會燒成一片。',z:56,r:34,c:1,cd:12},
 lava:{n:'熔岩浪',d:'一整排火浪掃過來，從缺口鑽過去，妖怪會被燒。',c:0,ev:[14,18]},
 drum:{k:'wld1',i:0,n:'戰鼓',d:'站在鼓旁擂滿一圈，震退妖怪，傷害提高八秒。',z:96,r:58,c:1,cd:15,keep:1,hold:1.5},
 xbow:{k:'wld1',i:1,n:'床弩',d:'碰一下，往妖怪最多的方向連射三箭。',z:118,r:44,c:1,cd:10,keep:1},
 flag:{k:'wld1',i:2,n:'軍旗',d:'守在圈裡插穩它，圈內傷害提高，還會回血。',z:112,r:100,c:1,cd:14,hold:2.6},
 gate:{k:'wld1',i:3,n:'雲門',d:'走進一座，從另一座出來，兩邊的妖怪都被震開。',z:104,r:34,c:2,cd:5,keep:1},
 pole:{k:'wld1',i:4,n:'雷柱',d:'碰亮三根，柱子之間會連成雷網。',z:100,r:38,c:3,cd:16,set:1},
 star:{k:'wld1',i:5,n:'落星',d:'二十秒內收齊五顆，天雷會替你劈妖。',z:44,r:34,c:5,cd:14,set:1,life:20},
 leaf:{k:'wld1',i:6,n:'荷葉',d:'踩上去跑得快。連踩三片，水花會炸開。',z:104,r:44,c:4,cd:7,keep:1,flat:1},
 whir:{k:'wld1',i:7,n:'漩渦',d:'會把妖怪吸進去。從哪邊碰，它就往另一邊漂。',z:190,r:60,c:1,cd:9,life:15,flat:1},
 net:{k:'wld1',i:8,n:'漁網',d:'碰一下，撒網罩住最近的一群妖怪。',z:104,r:40,c:1,cd:10,keep:1},
 lamp4:{k:'wld2',i:0,n:'點燈',d:'走過去把四盞燈都點亮，會放一輪煙火。',z:84,r:38,c:4,cd:12,set:1},
 quiz:{k:'wld2',i:2,n:'燈謎',d:'看謎面，碰對的那一盞。答錯會跑出妖怪。',z:86,r:36,c:3,cd:13,set:1},
 loong:{k:'wld2',i:3,n:'舞龍',d:'碰到龍頭，牠就跟著你走，龍身會撞飛妖怪。',z:92,r:44,c:1,cd:14,life:18},
 bud:{k:'wld2',i:5,n:'花苞',d:'走過去就開花：你回血，妖怪踩進去會變慢。',z:62,r:36,c:4,cd:7},
 wing:{k:'wld2',i:7,n:'引蝶',d:'帶著五隻蝴蝶，牠們會一起撲向最強的妖怪。',z:40,r:36,c:5,cd:9,set:1},
 boat:{k:'wld2',i:8,n:'渡舟',d:'上船衝一段，船上打不到你，撞到的妖怪會飛開。',z:124,r:44,c:1,cd:10}};
// 每一關的機緣。後面加 + 代表這一關特別多
const STW=[
 ['bell','rock','bamb','bell,rock','bell+','bamb,bell','rock+','bamb+','bamb,rock','bell,rock,bamb'],
 ['snow','thin','camp','thin,snow','camp,snow','thin,camp','camp+','snow+','thin+','snow,thin,camp'],
 ['vent','seed','vent+','lava','seed,vent','lava,vent','seed+','lava,seed','lava+','vent,seed,lava'],
 ['drum','xbow','flag','drum,xbow','flag,drum','xbow+','flag,xbow','drum+','flag+','drum,xbow,flag'],
 ['gate','pole','star','gate,pole','pole+','star,gate','gate+','pole,star','star+','gate,pole,star'],
 ['leaf','whir','net','leaf,net','whir,net','leaf+','whir+','leaf,whir','net+','leaf,whir,net'],
 ['lamp4','quiz','loong','lamp4,quiz','quiz+','lamp4,loong','lamp4+','quiz,loong','loong+','lamp4,quiz,loong'],
 ['bud','wing','boat','bud,wing','boat,bud','wing+','bud+','boat+','wing,boat','bud,wing,boat']];
const woOf=(a,n)=>STW[a][n-1].split(',').map(s=>[s.replace('+',''),s.endsWith('+')]);
const woText=(a,n)=>woOf(a,n).map(([k,m])=>`<div class="wor">${WO[k].k?cell3(WO[k].k,WO[k].i):'<i class="cel lav"></i>'}<p><b>${WO[k].n}${m?'（特別多）':''}</b>${WO[k].d}</p></div>`).join('');
const cell3=(k,e)=>`<i class="cel" style="background-image:url(img/${k}.webp);background-position:${e%3*50}% ${(e/3|0)*50}%"></i>`;
const RID=[['哪一盞屬火？','焰泉石'],['哪一盞在天上？','月山井'],['哪一盞是春天開的？','桃菊梅'],['哪一盞會游水？','鯉虎鶴'],['哪一盞能寫字？','筆碗扇'],['哪一盞最冷？','冰灰沙'],['哪一盞是樂器？','笛刀鞋'],['哪一盞有翅膀？','燕蛇龜'],['哪一盞可以喝？','茶瓦繩'],['哪一盞長在水裡？','荷松竹']];
Object.assign(COL,{wld0:3,wld1:3,wld2:3});
let WVIS=()=>1;const wldOf=a=>'wld'+(a<3?0:a<6?1:2);
function worldInit(g){g.wo=[];g.wk=woOf(g.area,g.lv0).map(([k,m],i)=>({k,m,t:6+i*9,T:WO[k]}));g.wb=0;g.wcm=0;g.wsp=0;g.bfl=[];g.car=0;g.dr=null;const s=wldOf(g.area);if(!SH[s])SH[s]=load(s)}
const wDmg=()=>90+G.t*1.25,wPush=(x,y,r,f)=>near(x,y,r,e=>{if(e.boss)return;const a=Math.atan2(e.y-y,e.x-x);e.x+=Math.cos(a)*f;e.y+=Math.sin(a)*f});
const wDir=()=>{const g=G;return g.dx||g.dy?Math.atan2(g.dy,g.dx):Math.atan2(g.ldy,g.ldx)};
// 找一塊空地：離玩家夠近、在畫面裡、不疊在一起
function wSpot(d=1,cx=G.x,cy=G.y){const g=G;let p;for(let i=0;i<14;i++){const a=rnd(TAU);p={x:cx+Math.cos(a)*rnd(95,175)*d,y:cy+Math.sin(a)*rnd(130,265)*d};if(!g.wo.some(o=>D2(o.x,o.y,p.x,p.y)<110**2)&&!g.pls.some(q=>D2(q.x,q.y,p.x,p.y)<80**2)&&!(g.area===2&&inLake(p.x,p.y)))break}return p}
function wMake(w){const g=G,T=w.T,n=T.set?T.c:T.c+(w.m?Math.max(1,T.c>>1):0),r=T.set&&w.k==='quiz'?RID[Math.random()*RID.length|0]:0,ids=r?[0,1,2].sort(()=>Math.random()-.5):0,q=r&&wSpot(.8);
 for(let i=0;i<n;i++){const p=q?{x:q.x+(i-1)*92,y:q.y+(i===1?-14:0)}:wSpot();g.wo.push({k:w.k,w,T,x:p.x,y:p.y,t:0,cd:0,on:0,p:0,life:T.life||0,a:0,ph:rnd(TAU),c:r?r[1][ids[i]]:0,ok:r?ids[i]===0:0,q:r&&i===1?r[0]:0})}
 if(w.k==='seed')g.wo.push({k:'pot',w,T:{k:'wld0',i:7,z:88,r:42,n:'火鼎'},...wSpot(1.1),t:0,cd:0,on:0,p:0,ph:0});
 tipOnce(T.n,T.d)}
const wKind=w=>G.wo.filter(o=>o.w===w),wGone=(w,cd)=>{G.wo=G.wo.filter(o=>o.w!==w);w.t=cd||w.T.cd*(w.m?.5:1)};
// ---- 每一步 ----
function worldStep(dt){const g=G;if(!g.wk||g.won||g.over)return;if(g.wb>0)g.wb-=dt;if(g.wsp>0)g.wsp-=dt;if(g.wcm>0)g.wcm-=dt;
 for(const w of g.wk){const T=w.T;
  if(T.ev){if((w.t-=dt)<=0){w.t=rnd(...T.ev)*(w.m?.6:1);lavaWave()}continue}
  const L=wKind(w);
  // 走太遠就收掉，在新的地方重新出現
  if(L.length&&L.every(o=>!o.roll&&!o.ride&&D2(o.x,o.y,g.x,g.y)>620**2)){if(w.k==='seed')g.car=0;wGone(w,1.5);continue}
  if(!L.length&&(w.t-=dt)<=0)wMake(w)}
 for(const o of[...g.wo]){const T=o.T;o.t+=dt;if(o.cd>0)o.cd-=dt;
  if(o.roll){wRoll(o,dt);continue}if(o.ride){wRide(o,dt);continue}
  if(T.life&&!o.hit&&(o.life-=dt)<=0){if(T.set)wGone(o.w);else{g.wo=g.wo.filter(q=>q!==o);if(!wKind(o.w).length)o.w.t=T.cd*(o.w.m?.5:1)}continue}
  const d=D2(o.x,o.y+(T.flat?0:-6),g.x,g.y),inn=d<T.r**2;
  if(WACT[o.k])WACT[o.k](o,dt,inn);
  if(T.hold&&o.cd<=0&&!o.on){o.p=clamp(o.p+(inn?dt:-dt*.2)/T.hold,0,1);if(o.p>=1){o.p=0;wUse(o)}}
  else if(!T.hold&&inn&&!o.in&&o.cd<=0&&!o.on)wUse(o);o.in=inn}
 if(g.bfl.length)wBfl(dt);if(g.car)g.car.t+=dt}
// 用掉一個：留著的進入冷卻，不留的消失
function wDone(o){const g=G,T=o.T;if(T.keep)o.cd=T.cd*(o.w.m?.6:1);else{g.wo=g.wo.filter(q=>q!==o);if(!wKind(o.w).length)o.w.t=T.cd*(o.w.m?.5:1)}}
function wUse(o){const g=G,D=wDmg(),T=o.T;
 if(o.k==='bell'){SFX.boss();g.shake=Math.max(g.shake,4);for(let i=0;i<3;i++)later(i*.16,()=>g.fx.push({k:'ring',x:o.x,y:o.y-30,r:110+i*55,t:.6,T:.6}));near(o.x,o.y,225,e=>{hit(e,D*.7,{raw:1});if(!e.boss)e.ho=2});g.eb=g.eb.filter(b=>D2(b.x,b.y,o.x,o.y)>225**2)}
 else if(o.k==='rock'||o.k==='snow'){o.roll=o.k==='rock'?2.6:3.6;o.a=Math.atan2(o.y-g.y,o.x-g.x);o.hs=new Map;o.r=o.k==='rock'?40:26;SFX.cut();return}
 else if(o.k==='bamb'){o.fl=1;g.wo.push({k:'fly',w:{k:'',T:{}},T:{r:0},x:g.x,y:g.y,t:0,ride:.5,a:wDir(),v:640,hs:new Map,rr:58});SFX.cut()}
 else if(o.k==='thin'){o.on=1;o.br=.65;SFX.ice();return}
 else if(o.k==='vent'){o.on=1;o.br=.9;warnC(o.x,o.y,66,.9,12);return}
 else if(o.k==='seed'){g.car={t:0};SFX.up();g.wo=g.wo.filter(q=>q!==o);return}
 else if(o.k==='pot'){if(!g.car){tipOnce('火鼎','先找到火種，再送過來');return}g.car=0;o.on=1;o.br=7;SFX.fire();ban('火鼎燃起','七秒內火石會砸向妖怪','sm');return}
 else if(o.k==='drum'){SFX.boom();SFX.boss();g.shake=Math.max(g.shake,6);g.wb=8;g.eb.length=0;for(let i=0;i<2;i++)g.fx.push({k:'ring',x:o.x,y:o.y-20,r:190+i*70,t:.6,T:.6});near(o.x,o.y,260,e=>hit(e,D*.6,{raw:1,kb:60}));wPush(o.x,o.y,260,46);ban('戰鼓擂響','八秒內傷害提高','sm')}
 else if(o.k==='xbow'){const a=wAim(o);o.a=a;for(let i=0;i<3;i++)later(i*.22,()=>wBolt(o.x,o.y-26,a+(i-1)*.1,D*1.5))}
 else if(o.k==='flag'){o.on=1;o.br=14;SFX.up();ban('軍旗立穩','站在圈裡傷害提高','sm');return}
 else if(o.k==='gate'){const q=wKind(o.w).find(q=>q!==o);if(!q)return;for(const z of[o,q]){z.cd=T.cd;z.in=1;g.fx.push({k:'nova',x:z.x,y:z.y,r:130,L:3,t:.5,T:.5});near(z.x,z.y,130,e=>hit(e,D,{raw:1,kb:40}))}SFX.up();const dx=q.x-g.x,dy=q.y+14-g.y;g.x+=dx;g.y+=dy;g.lx-=dx;g.ly-=dy;g.inv=Math.max(g.inv,.9);return}
 else if(o.k==='pole'){o.on=1;SFX.bolt();const L=wKind(o.w);if(L.every(q=>q.on)){for(const q of L)q.br=o.w.m?10:7;ban('雷網成形','把妖怪引進柱子中間','sm')}return}
 else if(o.k==='star'){SFX.up();g.wo=g.wo.filter(q=>q!==o);o.w.n=(o.w.n||0)+1;if(o.w.n>=5){o.w.n=0;o.w.t=T.cd*(o.w.m?.45:1);ban('五星連珠','天雷落下','sm');closest(14,g.x,g.y,420).forEach((e,i)=>later(.1+i*.09,()=>{if(!e.dead)bolt(e,D*1.9,4)}))}return}
 else if(o.k==='leaf'){g.wsp=1.6;SFX.wave();const C=g.lfc&&g.time-g.lfc.t<5?g.lfc:{n:0};g.lfc={n:C.n+1,t:g.time};if(g.lfc.n>2){g.lfc.n=0;g.fx.push({k:'nova',x:o.x,y:o.y,r:170,L:3,t:.5,T:.5});near(o.x,o.y,170,e=>hit(e,D*1.3,{raw:1,slow:2,kb:30}));SFX.boom()}else near(o.x,o.y,90,e=>hit(e,D*.35,{raw:1,slow:2}))}
 else if(o.k==='whir'){o.a=Math.atan2(o.y-g.y,o.x-g.x);o.v=95;SFX.wave();return}
 else if(o.k==='net'){const q=wCrowd(o.x,o.y,380);if(!q)return;const x=q.x,y=q.y;SFX.cut();g.nts=g.nts||[];g.nts.push({x0:o.x,y0:o.y-50,x,y,t:0});later(.35,()=>near(x,y,125,e=>{hit(e,D*.8,{raw:1});if(!e.boss)e.ho=3.2}))}
 else if(o.k==='lamp4'){o.on=1;SFX.up();heal(g.hpMax*.02);if(wKind(o.w).every(q=>q.on)){ban('滿城燈火','煙火替你開路','sm');for(let i=0;i<(o.w.m?14:9);i++)later(.2+i*.16,()=>{const e=i%3?null:closest(1)[0],x=e?e.x:g.x+rnd(-170,170),y=e?e.y:g.y+rnd(-260,260);SFX.boom();g.fwk.push({x,y,t:1,c:i%4,r:rnd(70,100)});foeHit(x,y,104,D,{kb:16})});const w=o.w;later(1.2,()=>wGone(w))}return}
 else if(o.k==='quiz'){const w=o.w;if(o.ok){SFX.up();ban('答對了','靈氣全部飛來，還回了血','sm');heal(g.hpMax*.12);for(const z of g.gems)z.m=1;for(let i=0;i<4;i++)later(i*.14,()=>{const x=g.x+rnd(-120,120),y=g.y+rnd(-180,180);SFX.boom();g.fwk.push({x,y,t:1,c:i,r:80});foeHit(x,y,100,D,{kb:16})})}else{SFX.cut();ban('答錯了','燈裡跑出妖怪','sm');if(g.foes.length<CAP)for(let i=0;i<6;i++)foe('ghost',o.x+rnd(-60,60),o.y-60+rnd(-40,40))}wGone(w);return}
 else if(o.k==='loong'){o.hit=1;o.on=1;o.fol=o.w.m?11:7;SFX.boss();return}
 else if(o.k==='bud'){SFX.up();heal(g.hpMax*.04);g.wo=g.wo.filter(q=>q!==o);g.wo.push({k:'peon',w:{k:'',T:{}},T:{k:'wld2',i:6,z:84,r:0,life:9,flat:0},x:o.x,y:o.y,t:0,cd:0,on:1,life:9,ph:o.ph});near(o.x,o.y,80,e=>hit(e,D*.5,{raw:1,slow:2}));if(!wKind(o.w).length)o.w.t=T.cd*(o.w.m?.5:1);return}
 else if(o.k==='wing'){g.wo=g.wo.filter(q=>q!==o);g.bfl.push({x:o.x,y:o.y,ph:o.ph});SFX.up();if(!wKind(o.w).length)o.w.t=T.cd*(o.w.m?.45:1);if(g.bfl.filter(b=>!b.e).length>=5){const E=[...g.foes].filter(e=>!e.dead&&!e.sub&&D2(e.x,e.y,g.x,g.y)<430**2).sort((a,b)=>b.hp-a.hp);if(E.length)g.bfl.forEach((b,i)=>{b.e=b.e||E[i%E.length];b.l=3})}return}
 else if(o.k==='boat'){o.ride=1.9;o.a=wDir();o.v=340;o.rr=62;o.hs=new Map;SFX.wave();return}
 wDone(o)}
// 找妖怪最密的地方
function wCrowd(x,y,R){let b=null,n=0;for(const e of closest(16,x,y,R)){let k=e.boss||e.k==='elite'?4:0;near(e.x,e.y,100,()=>k++);if(k>n){n=k;b=e}}return b}
const wAim=o=>{const e=wCrowd(o.x,o.y,460);return e?Math.atan2(e.y-o.y+26,e.x-o.x):wDir()};
function wBolt(x,y,a,d){const g=G;SFX.cut();g.arw=g.arw||[];g.arw.push({x,y,a,l:620,t:.4});for(const e of[...g.foes]){const u=e.x-x,v=e.y-y,p=u*Math.cos(a)+v*Math.sin(a);if(p>-10&&p<620&&Math.abs(v*Math.cos(a)-u*Math.sin(a))<22+e.r)hit(e,d,{raw:1,kb:12})}}
// 石頭與雪球：滾過的妖怪受傷，撞到古鐘會敲響它
function wRoll(o,dt){const g=G,s=o.k==='snow',v=s?235:290;o.roll-=dt;o.x+=Math.cos(o.a)*v*dt;o.y+=Math.sin(o.a)*v*dt;o.rt=(o.rt||0)+v/o.r*dt;if(s)o.r=Math.min(74,o.r+14*dt);const D=wDmg()*(s?.5+o.r/40:1.7);
 near(o.x,o.y,o.r,e=>{if((o.hs.get(e.id)||0)>g.time)return;o.hs.set(e.id,g.time+.7);hit(e,D,{raw:1,kb:26,...(s?{slow:2}:{})})});
 for(const q of g.wo)if((q.k==='bell'||q.k==='vent')&&q.cd<=0&&!q.on&&D2(q.x,q.y,o.x,o.y)<(o.r+34)**2)wUse(q);
 for(const p of g.pls)if(D2(p.x,p.y,o.x,o.y)<(o.r+20)**2){chip(p,99);o.roll=0}
 if(o.roll<=0){g.shake=Math.max(g.shake,4);if(s){SFX.ice();g.fx.push({k:'ice',x:o.x,y:o.y,r:o.r*1.9,t:.5,T:.5});near(o.x,o.y,o.r*1.9,e=>{hit(e,D,{raw:1,slow:2});if(!e.boss)e.ho=1})}else{SFX.boom();g.fx.push({k:'boom',x:o.x,y:o.y,r:92,t:.42,T:.42,i:4});near(o.x,o.y,92,e=>hit(e,D,{raw:1,kb:20}))}o.roll=0;wDone(o)}}
// 帶著玩家走：彈竹與渡舟
function wRide(o,dt){const g=G;o.ride-=dt;g.inv=Math.max(g.inv,.25);if(o.k==='boat'&&(g.dx||g.dy)){let q=Math.atan2(g.dy,g.dx)-o.a;q=Math.atan2(Math.sin(q),Math.cos(q));o.a+=clamp(q,-3.4*dt,3.4*dt)}g.x+=Math.cos(o.a)*o.v*dt;g.y+=Math.sin(o.a)*o.v*dt;o.x=g.x;o.y=g.y+10;
 near(g.x,g.y,o.rr,e=>{if((o.hs.get(e.id)||0)>g.time)return;o.hs.set(e.id,g.time+.6);hit(e,wDmg()*1.2,{raw:1,kb:44})});
 if(o.ride<=0){o.ride=0;g.inv=Math.max(g.inv,.5);g.fx.push({k:'ring',x:g.x,y:g.y,r:90,t:.45,T:.45});if(o.k==='fly')g.wo=g.wo.filter(q=>q!==o);else wDone(o)}}
// 持續作用的東西
const WACT={
 bamb(o,dt){if(o.fl>0)o.fl-=dt*2},
 camp(o,dt,inn){if(inn){G.wcm=.3;G.chill=0}},
 thin(o,dt){if(!o.on||(o.br-=dt)>0)return;const g=G;SFX.ice();g.fx.push({k:'ice',x:o.x,y:o.y,r:92,t:.5,T:.5});near(o.x,o.y,88,e=>{hit(e,wDmg()*1.7,{raw:1});if(!e.boss)e.ho=2});if(D2(o.x,o.y,g.x,g.y)<60**2)g.chill=1.3;wDone(o)},
 vent(o,dt){if(!o.on||(o.br-=dt)>0)return;const g=G;o.on=0;SFX.fire();g.shake=Math.max(g.shake,4);g.fx.push({k:'boom',x:o.x,y:o.y-10,r:112,t:.5,T:.5,i:4});foeHit(o.x,o.y,108,wDmg()*1.5,{kb:22});wDone(o);for(const q of g.wo)if(q.k==='vent'&&q!==o&&!q.on&&q.cd<=0&&D2(q.x,q.y,o.x,o.y)<330**2){q.on=1;q.br=.9;warnC(q.x,q.y,66,.9,12)}},
 pot(o,dt){if(!o.on)return;const g=G;o.br-=dt;o.k2=(o.k2||0)-dt;if(o.k2<=0){o.k2=o.w.m?.3:.42;const e=closest(6)[Math.random()*6|0];if(e){const x=e.x,y=e.y;later(.12,()=>{SFX.fire();g.fx.push({k:'boom',x,y,r:70,t:.42,T:.42,i:4});foeHit(x,y,70,wDmg()*.95)})}}if(o.br<=0)wGone(o.w)},
 flag(o,dt,inn){if(!o.on)return;o.br-=dt;if(inn){G.wb=Math.max(G.wb,.25);heal(G.hpMax*.012*dt)}if(o.br<=0){o.on=0;wDone(o)}},
 pole(o,dt){if(!(o.br>0))return;o.br-=dt;const g=G,L=wKind(o.w);if(L[0]!==o)return;o.k2=(o.k2||0)-dt;if(o.k2<=0){o.k2=.34;if(Math.random()<.4)SFX.bolt();const D=wDmg()*.5;for(let i=0;i<3;i++){const a=L[i],b=L[(i+1)%3],vx=b.x-a.x,vy=b.y-a.y,l=vx*vx+vy*vy||1;for(const e of[...g.foes]){if(e.dead||e.sub)continue;const u=clamp(((e.x-a.x)*vx+(e.y-a.y)*vy)/l,0,1);if(D2(e.x,e.y,a.x+vx*u,a.y+vy*u)<(e.r+20)**2)hit(e,D,{raw:1,slow:1})}}
   for(const e of[...g.foes]){if(e.dead||e.sub)continue;const S=(p,q)=>(q.x-p.x)*(e.y-p.y)-(q.y-p.y)*(e.x-p.x),s=[S(L[0],L[1]),S(L[1],L[2]),S(L[2],L[0])];if(s.every(v=>v>0)||s.every(v=>v<0))hit(e,D*.6,{raw:1})}}
  if(o.br<=0)wGone(o.w)},
 whir(o,dt){const g=G;if(o.v>0){o.x+=Math.cos(o.a)*o.v*dt;o.y+=Math.sin(o.a)*o.v*dt;o.v=Math.max(30,o.v-16*dt)}near(o.x,o.y,o.w.m?190:160,e=>{if(e.boss)return;const a=Math.atan2(o.y-e.y,o.x-e.x),f=(e.k==='elite'?40:105)*dt;e.x+=(Math.cos(a)-Math.sin(a)*.7)*f;e.y+=(Math.sin(a)+Math.cos(a)*.7)*f});if((o.k2=(o.k2||0)-dt)<=0){o.k2=.5;foeHit(o.x,o.y,80,wDmg()*.45)}},
 loong(o,dt){const g=G,P=o.P||(o.P=[]);let tx,ty,v=150;if(o.fol>0){o.fol-=dt;tx=g.x-Math.cos(wDir())*58;ty=g.y-Math.sin(wDir())*58;v=clamp(Math.hypot(tx-o.x,ty-o.y)*3.2,60,330);if(o.fol<=0){o.hit=0;o.life=1.2;o.fol=0}}else{const a=o.t*.55+o.ph;tx=g.x+Math.cos(a)*165;ty=g.y+Math.sin(a)*220}
  const a=Math.atan2(ty-o.y,tx-o.x);o.a=a;o.x+=Math.cos(a)*v*dt;o.y+=Math.sin(a)*v*dt;const l=P[0];if(!l||D2(l[0],l[1],o.x,o.y)>64)P.unshift([o.x,o.y]);P.length=Math.min(P.length,46);o.hs=o.hs||new Map;for(let i=0;i<P.length;i+=6)near(P[i][0],P[i][1],32,e=>{if((o.hs.get(e.id)||0)>g.time)return;o.hs.set(e.id,g.time+.6);hit(e,wDmg()*(o.fol>0?1.1:.6),{raw:1,kb:26})})},
 peon(o,dt){if((o.k2=(o.k2||0)-dt)<=0){o.k2=.5;near(o.x,o.y,82,e=>hit(e,wDmg()*.14,{raw:1,slow:1}))}}};
function wBfl(dt){const g=G;g.bfl.forEach((b,i)=>{if(b.e){b.l-=dt;if(b.e.dead||b.e.hp<=0)b.e=closest(1,b.x,b.y,400)[0]||b.e;const a=Math.atan2(b.e.y-b.y,b.e.x-b.x);b.x+=Math.cos(a)*380*dt;b.y+=Math.sin(a)*380*dt;if(D2(b.x,b.y,b.e.x,b.e.y)<(b.e.r+12)**2||b.l<=0){g.fx.push({k:'boom',x:b.x,y:b.y,r:64,t:.4,T:.4,i:4});foeHit(b.x,b.y,64,wDmg()*2.1);b.gone=1}}
  else{const a=g.time*1.6+i*TAU/5,x=g.x+Math.cos(a)*40,y=g.y-8+Math.sin(a)*26;b.x=lerp(b.x,x,1-Math.exp(-6*dt));b.y=lerp(b.y,y,1-Math.exp(-6*dt))}});g.bfl=g.bfl.filter(b=>!b.gone)}
// 熔岩浪：一排排紅圈往前推，留一個缺口
function lavaWave(){const g=G,a=(Math.random()*4|0)*TAU/4,c=Math.cos(a),s=Math.sin(a),gap=(Math.random()*5|0)-2,ox=g.x,oy=g.y;ban('熔岩浪','從缺口鑽過去','sm');for(let r=0;r<8;r++)later(r*.3,()=>{for(let i=-3;i<4;i++){if(i===gap||i===gap+1)continue;const f=-210+r*60,x=ox+c*f-s*i*62,y=oy+s*f+c*i*62;warnC(x,y,31,1,13);later(.99,()=>{g.fx.push({k:'boom',x,y,r:44,t:.36,T:.36,i:4});foeHit(x,y,46,wDmg()*1.2,{kb:12})})}later(.99,()=>SFX.fire())})}
// 傷害倍率：戰鼓、軍旗、篝火
const worldHit=d=>G.wb>0?d*1.3:G.wcm>0?d*1.25:d;
// ---- 畫面 ----
function woDraw(c,o,t){const T=o.T;if(!T.k)return;const g=G,ap=Math.min(1,o.t*2.5)*(T.life&&!o.hit?Math.min(1,Math.max(0,o.life)*1.2):1);let z=T.z,i=T.i,y=0,ro=0;c.save();c.translate(o.x,o.y);c.globalAlpha=ap*(o.cd>0?.42:1);
 if(o.k==='rock'||o.k==='snow'){z=o.roll?o.r*(o.k==='rock'?2.1:2.15):z;c.translate(0,-z*.36);if(o.roll)c.rotate(o.rt*(Math.cos(o.a)<0?-1:1));dr(c,T.k,i,-z/2,-z/2-z*.02,z);c.restore();c.globalAlpha=1;return}
 if(T.flat){if(o.k==='whir'){c.scale(1,.66);c.rotate(t*1.7)}else if(o.k==='leaf')c.scale(o.cd>T.cd-.4?.92:1,o.cd>T.cd-.4?.86:.94);else{c.scale(1,.8);if(o.on)c.translate(Math.sin(t*60)*2,0)}dr(c,T.k,i,-z/2,-z/2,z);c.restore();c.globalAlpha=1;return}
 if(o.k==='boat'){if(Math.cos(o.a||0)<0&&o.ride)c.scale(-1,1);y=Math.sin(t*3+o.ph)*2}
 if(o.k==='bell'&&o.cd>o.T.cd*(o.w.m?.6:1)-1.2){c.translate(0,-z*.9);ro=Math.sin(t*16)*.07;c.rotate(ro);c.translate(0,z*.9)}
 if(o.k==='bamb'&&o.fl>0)c.scale(1-o.fl*.18,1+o.fl*.22);
 if(o.k==='lamp4'&&o.on)i=1;if(o.k==='star')y=Math.sin(t*3+o.ph)*4;if(o.k==='wing'){y=-16+Math.sin(t*3+o.ph)*5;c.scale(.45+.55*Math.abs(Math.sin(t*7+o.ph)),1)}
 if(o.k==='pole'&&o.on)c.globalAlpha=ap;if(o.k==='loong'){c.restore();woLoong(c,o,t,ap);return}
 dr(c,T.k,i,-z/2,-z*.92+y,z);
 if(o.c){c.fillStyle='#7d2417';c.textAlign='center';c.font='700 24px "LXGW WenKai TC",serif';c.fillText(o.c,0,-z*.5+13+y)}
 c.restore();c.globalAlpha=1}
function woLoong(c,o,t,ap){const P=o.P||[];for(let k=42;k>5;k-=6){const p=P[k],q=P[k-3];if(!p||!q)continue;c.save();c.globalAlpha=ap;c.translate(p[0],p[1]-22-Math.sin(t*6-k*.25)*5);const a=Math.atan2(q[1]-p[1],q[0]-p[0]);if(Math.cos(a)<0)c.scale(-1,1);c.rotate(Math.cos(a)<0?Math.PI-a:a);const s=62-k*.5;dr(c,'wld2',4,-s/2,-s*.6,s);c.restore()}c.save();c.globalAlpha=ap;c.translate(o.x,o.y-24-Math.sin(t*6)*5);if(Math.cos(o.a||0)<0)c.scale(-1,1);dr(c,'wld2',3,-48,-58,96);c.restore();c.globalAlpha=1}
// 平貼地面的部分：圈、進度、雷網、荷葉
function worldBack(c,t){const g=G,vis=WVIS;if(!g.wo)return;for(const o of g.wo){if(!vis(o,150))continue;const T=o.T;
  // 能碰的東西腳下有一圈，和擺設分得開
  if(T.r&&T.k&&!T.hold&&o.k!=='camp'&&!o.on&&!(o.cd>0)&&!o.roll&&!o.ride&&!(o.k==='pot'&&!g.car)){const R=(T.flat?T.z*.5:Math.min(46,T.z*.46))+Math.sin(t*3+o.ph)*2;c.globalAlpha=Math.min(1,o.t*2)*.8;c.strokeStyle='#fbf5e4';c.lineWidth=5;c.beginPath();c.ellipse(o.x,o.y-2,R,R*(T.flat?.8:.42),0,0,TAU);c.stroke();c.strokeStyle='#1f7478';c.lineWidth=2;c.stroke();c.globalAlpha=1}
  if(T.flat)woDraw(c,o,t);
  if(o.k==='camp'||o.k==='flag'){const on=o.k==='camp'||o.on,a=Math.min(1,o.t*2)*(T.life?Math.min(1,o.life):1);c.save();c.translate(o.x,o.y);c.scale(1,.72);c.globalAlpha=a*(o.cd>0?0:1);shape(c,c=>c.arc(0,0,T.r,0,TAU),on?'rgba(214,132,60,.16)':'rgba(60,70,80,.09)');c.strokeStyle=on?'#b9662c':'#5f6b70';c.lineWidth=2;c.setLineDash([12,8]);c.beginPath();c.arc(0,0,T.r,0,TAU);c.stroke();c.restore()}
  if(T.hold&&o.cd<=0&&!o.on&&o.p>0){c.save();c.translate(o.x,o.y);c.scale(1,.72);c.globalAlpha=1;c.strokeStyle='#a8321f';c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(0,0,o.k==='drum'?52:T.r,-Math.PI/2,-Math.PI/2+TAU*o.p);c.stroke();c.restore()}}
 const L=g.wo.filter(o=>o.k==='pole'&&o.on);if(L.length>1){const full=L[0].br>0;c.lineCap='round';if(full){c.globalAlpha=.14;shape(c,c=>L.forEach((o,i)=>i?c.lineTo(o.x,o.y-20):c.moveTo(o.x,o.y-20)),'#3c6f9c')}for(let i=0;i<L.length;i++){if(!full&&i===L.length-1)break;const a=L[i],b=L[(i+1)%L.length],n=9;for(const[w,col]of full?[[5,'#4f86b4'],[2,'#f4fbff']]:[[2,'#7f9fb8']]){c.globalAlpha=full?.9:.6;c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let k=0;k<=n;k++){const u=k/n,j=k%n?(Math.sin((t*14|0)*7.3+k*12.9+i*4)*(full?11:4)):0;c.lineTo(lerp(a.x,b.x,u)+j,lerp(a.y,b.y,u)-34+j)}c.stroke()}}}c.globalAlpha=1}
// 前景：燈謎的謎面、撒網、火種、蝴蝶、最近一個機緣的方向
function worldFront(c,t){const g=G,vis=WVIS;if(!g.wo)return;
 for(const o of g.wo)if(o.q&&vis(o,120)){const z=o.q.length*17+26;c.globalAlpha=Math.min(1,o.t*2);c.fillStyle='#f6eed8';c.strokeStyle='#8c3a22';c.lineWidth=1.5;c.beginPath();c.rect(o.x-z/2,o.y-132,z,30);c.fill();c.stroke();c.fillStyle='#3a2a20';c.textAlign='center';c.font='700 17px "LXGW WenKai TC",serif';c.fillText(o.q,o.x,o.y-111)}
 if(g.nts){for(const n of g.nts){n.t+=1/60;const u=Math.min(1,n.t/.35),x=lerp(n.x0,n.x,u),y=lerp(n.y0,n.y,u)-Math.sin(u*Math.PI)*60,r=20+105*u;c.save();c.translate(x,y);c.scale(1,.78);c.globalAlpha=Math.min(1,(3.4-n.t)*1.5)*.85;c.strokeStyle='#6d5a3c';c.lineWidth=1.6;c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10;c.moveTo(0,0);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}for(let k=1;k<5;k++){c.moveTo(r*k/4,0);c.arc(0,0,r*k/4,0,TAU)}c.stroke();c.restore()}g.nts=g.nts.filter(n=>n.t<3.4)}
 if(g.car){const a=wDir(),x=g.x-Math.cos(a)*44,y=g.y-Math.sin(a)*40;dr(c,'wld0',8,x-22,y-34+Math.sin(t*4)*3,44)}
 for(const b of g.bfl||[]){c.save();c.translate(b.x,b.y-10);c.scale(.45+.55*Math.abs(Math.sin(t*9+b.ph)),1);dr(c,'wld2',7,-15,-15,30);c.restore()}
 // 只指出最近、還能用、在畫面外的那一個
 let q=null,d=1e9;const pot=g.car?g.wo.find(o=>o.k==='pot'):0;if(pot)q=pot;else for(const o of g.wo){if(!o.T.k||o.cd>0||o.on||o.roll||o.ride||o.k==='pot')continue;const e=D2(o.x,o.y,g.x,g.y);if(vis(o,-20)){if(e<d){d=e;q=null}}else if(e<d){d=e;q=o}}
 if(q&&!vis(q,-20)){const a=Math.atan2(q.y-g.y,q.x-g.x),r=Math.min((W/2-34)/Math.abs(Math.cos(a)||.01),(H/2-140)/Math.abs(Math.sin(a)||.01));c.save();c.translate(g.x+g.lx+Math.cos(a)*r,g.y+g.ly+Math.sin(a)*r);c.globalAlpha=.95;c.fillStyle='#f6eed8';c.strokeStyle='#1f7478';c.lineWidth=2;c.beginPath();c.arc(0,0,19,0,TAU);c.fill();c.stroke();dr(c,q.T.k,q.T.i,-15,-16,30);c.rotate(a);shape(c,c=>{c.moveTo(31,0);c.lineTo(21,-7);c.lineTo(21,7)},'#1f7478');c.restore()}c.globalAlpha=1}
