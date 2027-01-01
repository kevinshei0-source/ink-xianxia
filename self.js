// 主角自己：小師弟或小師妹。晉升、悟道、同門情誼，加成給所有帶路的師兄師姐
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),me=()=>SV.me,meN=()=>SV.me?SV.me.n:'阿墨',meT=()=>SV.me&&SV.me.s==='b'?'小師弟':'小師妹',meK=()=>SV.me&&SV.me.s==='b'?'jb':'jg';
const SRT={qing:'大師姐',mo:'二師兄',li:'三師姐',yan:'四師兄'};ANC.jg=.56;ANC.jb=.55;

// ---- 晉升：六個名分，各九層；每次晉升選一份心意 ----
const RKN=['灑掃弟子','入室弟子','內門弟子','親傳弟子','掌燈弟子','執筆人'],LMAX=54,LC=l=>80+30*l,
 meR=m=>m.d.length,capL=m=>Math.min(LMAX,(meR(m)+1)*9),laN=m=>m.l-meR(m)*9,
 canLay=()=>!!SV.me&&SV.me.l<capL(SV.me)&&SV.me.x>=LC(SV.me.l);
const bMin=n=>mine().filter(c=>boL(c)>=n).length;
// 晉升要過的考驗
const TRY=[[['破青竹山第三關',()=>stDone(0)>=3]],[['破青竹山第十關',()=>stDone(0)>=10],['一位同門情誼二階',()=>bMin(2)>0]],[['破寒潭第五關',()=>stDone(1)>=5],['兩位同門情誼二階',()=>bMin(2)>1]],[['破赤焰谷第五關',()=>stDone(2)>=5],['三位同門情誼三階',()=>bMin(3)>2]],[['破古戰場第五關',()=>stDone(3)>=5],['四位同門情誼三階',()=>bMin(3)>3]]];
const HRT=[
 [['拾遺','每 40 秒把全場靈氣撿回來','pick'],['護持','每 30 秒替師兄師姐擋下一次傷害','aura'],['伴讀','每局一開始就能悟道一次','scroll']],
 [['擲符','每 5 秒朝妖怪丟出三張靈符','thunder'],['送丹','每 50 秒送上丹藥，回復 12% 氣血','_heal'],['擂鼓','每 14 秒擂鼓，5 秒內出招快 25%','drum']],
 [['傳功','每局開始時絕招已經蓄滿','atk'],['同心','打倒精怪或妖王後，10 秒內傷害 +25%','count'],['臨危','氣血低於 35% 時，受到的傷害少 35%','hp']],
 [['長明','神魂歸位多一次','soul'],['借光','悟道時多一個選項','roll'],['燃燈','每 45 秒燈火照亮四周，重創妖怪並抹掉妖彈','fire']],
 [['改命','每局重抽次數 +4','roll'],['點睛','對妖王傷害 +30%','brush'],['留白','第一次致命傷變成空白：氣血全滿，四周小妖消失','paper']]];
// 修行：把修為換成層數，一次升到不能再升
function layUp(){let n=0;const m=SV.me;while(canLay()){m.x-=LC(m.l);m.l++;n++}if(n)did('up');return n}
const canPro=()=>{const m=SV.me;return !!m&&meR(m)<5&&m.l>=capL(m)&&TRY[meR(m)].every(t=>t[1]())};

// ---- 悟道：三條路各七格，道點有限，可隨時免費重點 ----
const DAO={feng:['鋒','師兄師姐的劍更利',[['傷害 +3%'],['會心率 +2%'],['會心傷害 +12%'],['傷害 +4%'],['對妖王 +10%'],['傷害 +5%'],['連鋒：連斬每滿 30，傷害 +4%，最多 +24%']]],
 shou:['守','讓他們站得更久',[['氣血 +5%'],['減傷 3%'],['每秒回血 +0.5'],['氣血 +6%'],['減傷 3%'],['氣血 +8%'],['回護：每斬 120 妖，回復 6% 氣血']]],
 qiao:['巧','讓每一局更順手',[['撿取範圍 +20%'],['移速 +3%'],['招式範圍 +4%'],['絕招恢復 +8%'],['局內修為 +6%'],['出招快 4%'],['分神：放出絕招後 6 秒，出招快 25%']]]};
const ptAll=m=>m.l/3|0,ptUse=m=>m.p.feng+m.p.shou+m.p.qiao,ptFree=()=>SV.me?ptAll(SV.me)-ptUse(SV.me):0;

// ---- 同門情誼：請誰帶路，就和誰更熟 ----
const BT=[0,15,40,80,140,220],boX=c=>SV.me&&SV.me.b[c]||0,boL=c=>{const x=boX(c);let n=0;while(n<5&&x>=BT[n+1])n++;return n},
 BE={qing:['會心率',1.5],mo:['招式範圍',2],li:['局內修為',3],yan:['減傷',1.5]},boSum=()=>Object.keys(CHARS).reduce((s,c)=>s+(hasC(c)?boL(c):0),0);

// 帶進戰鬥的資料；只有數字，沒有名字
const meMeta=()=>{const m=SV.me;if(!m)return null;const b={};for(const c in CHARS)b[c]=hasC(c)?boL(c):0;return{l:m.l,d:m.d,p:{...m.p},b,k:meK()}};
const meD=(i,v)=>{const m=G&&G.me;return !!m&&m.d[i]===v},meP=(k,n)=>{const m=G.me;return m&&m.p[k]>=n?1:0},
 meS=()=>{const m=G.me,p=meP,b=m?m.b:{};return m?{atk:(1+.005*m.l)*(1+.03*p('feng',1)+.04*p('feng',4)+.05*p('feng',6)),hp:(1+.008*m.l)*(1+.05*p('shou',1)+.06*p('shou',4)+.08*p('shou',6)),crit:.02*p('feng',2)+.015*b.qing,cdm:.12*p('feng',3),boss:(1+.1*p('feng',5))*(meD(4,1)?1.3:1),
  dr:(1-.03*p('shou',2)-.03*p('shou',5))*(1-.015*b.yan),reg:.5*p('shou',3),pick:1+.2*p('qiao',1),sp:1+.03*p('qiao',2),area:(1+.04*p('qiao',3))*(1+.02*b.mo),ch:1+.08*p('qiao',4),xp:(1+.06*p('qiao',5))*(1+.03*b.li),cd:1-.04*p('qiao',6)}:{atk:1,hp:1,crit:0,cdm:0,boss:1,dr:1,reg:0,pick:1,sp:1,area:1,ch:1,xp:1,cd:1}},
 mePw=()=>{const m=SV.me;return m?(1+.01*m.l)*(1+.012*ptUse(m))*(1+.008*boSum()):1};

// ---- 戰鬥中 ----
function meInit(g){if(!g.me)return;Object.assign(g,{mT:[0,0,0,0,0],mG:meD(0,1)?1:0,mQ:0,mA:0,mK:0,mfx:[]});if(meD(0,2))g.xp=need(1);if(meD(2,0))g.charge=g.cm;if(meD(3,0)){g.rev++;g.rev0=g.rev}if(meD(4,0))g.rolls+=4;if(meD(4,2))g.mW=1;
 if(typeof document!=='undefined'&&!window.BOT)for(const c in g.me.b)if(g.me.b[c]>3&&c!==g.ch)im(c+'-run')}
const mfx=o=>{o.T=o.t;G.mfx.push(o)};
function meStep(dt){const g=G,m=g.me;if(!m)return;const T=g.mT,every=(i,s)=>{T[i]+=dt;if(T[i]<s)return 0;T[i]=0;return 1};
 if(!g.won){
  if(m.d[0]===0&&every(0,40)&&g.gems.length){for(const q of g.gems)q.m=1;SFX.note(5)}
  if(m.d[0]===1&&!g.mG&&every(0,30))g.mG=1;
  if(m.d[1]===0&&every(1,5))closest(6).sort(()=>Math.random()-.5).slice(0,3).forEach((e,i)=>later(i*.1,()=>meTalis(e.x,e.y)));
  if(m.d[1]===1&&every(1,50)){if(g.hp<g.hpMax){heal(g.hpMax*.12);g.fx.push({k:'ring',x:g.x,y:g.y-10,r:60,t:.5,T:.5});SFX.note(4)}}
  if(m.d[1]===2){T[1]+=dt;if(T[1]>14){T[1]=0;g.mQ=Math.max(g.mQ,5);SFX.tal()}}
  if(m.d[3]===2&&every(3,45))meLamp()}
 if(g.mQ>0)g.mQ-=dt;if(g.mA>0)g.mA-=dt;
 for(const f of g.mfx){f.t-=dt;if(f.go&&f.t<f.T*.55){f.go();f.go=null}}g.mfx=g.mfx.filter(f=>f.t>0)}
function meTalis(x,y){const g=G;SFX.tal();g.fx.push({k:'tal',x,y,t:.3,T:.3,sx:g.x,sy:g.y-44,L:2,end:()=>boom(x,y,54*g.S.area,26+g.lv*2.6,{raw:1,L:2})})}
function meLamp(){const g=G,r=W*.62;SFX.fire();near(g.x,g.y,r,e=>hit(e,70+g.lv*8,{raw:1,kb:20}));for(const b of g.eb)b.t=0;mfx({t:.9,dw(c,u){c.translate(g.x,g.y-30);c.globalAlpha=(1-u)*.5;glow(c,0,0,Math.max(4,r*Math.sqrt(u)),'#d9a24a',.9)}})}
const meQk=()=>G.me&&G.mQ>0?1.25:1;
function meHit(e){const g=G;if(!g.me)return 1;let k=g.mA>0?1.25:1;if(meP('feng',7))k*=1+.04*Math.min(6,g.cb/30|0);return k}
// 擋下一次傷害；回傳 1 代表沒事
function meWard(){const g=G;if(!g.me||!g.mG)return 0;g.mG=0;g.mT[0]=0;g.inv=.8;SFX.tal();g.fx.push({k:'ring',x:g.x,y:g.y-20,r:72,t:.45,T:.45,n:2});return 1}
const meDr=()=>meD(2,2)&&G.hp<G.hpMax*.35?.65:1;
function meKill(e){const g=G;if(!g.me)return;if(big0(e)&&meD(2,1))g.mA=10;if(meP('shou',7)&&++g.mK%120===0)heal(g.hpMax*.06)}
function meUlt(){if(G.me&&meP('qiao',7))G.mQ=6}
// 留白：第一次致命傷變成空白
function meSave(){const g=G;if(!g.me||!g.mW)return 0;g.mW=0;g.hp=g.hpMax;g.inv=3;g.eb.length=0;for(const e of g.foes)if(!big0(e)&&seen(e)&&!e.dead){kill(e,1);g.kills++}g.fl=1;ban('留白','這一筆，不算數');SFX.act();return 1}
// 情誼四階起：妖王現身時，其他師兄師姐趕來助陣
function meAid(){const g=G;if(!g.me)return;Object.keys(CHARS).filter(c=>c!==g.ch&&g.me.b[c]>3).forEach((c,i)=>later(2.2+i*1.3,()=>{const b=g.boss;if(!b||b.dead||g.won||g.over)return;const s=i%2?-1:1,k=g.me.b[c]>4?.07:.04;ban(CHARS[c].n+'來助陣','','sm');SFX.act();
 mfx({t:1,go(){const e=g.boss;if(!e||e.dead||e.sub)return;SFX.crit();g.shake=Math.max(g.shake,8);g.stop=Math.max(g.stop,.06);e.hp=Math.max(1,e.hp-e.hm*k);e.fl=.2;numb(e,e.hm*k,1);near(e.x,e.y,150,z=>{if(z!==e)hit(z,120+g.lv*9,{raw:1,kb:30})});for(let q=0;q<3;q++)cutAt(e.x,e.y,q*1.1-.8,5);ink(e.x,e.y,14,240)},
  dw(cx0,u){const e=g.boss||b,q=easeO(Math.min(1,u*2)),x=e.x-s*(190-270*q),y=e.y+18;cx0.globalAlpha=Math.min(1,u*8,(1-u)*4);cx0.translate(x,y);cx0.scale(s,1);cx0.rotate(.12);drawHero(cx0,c,96,g.time||0,1)}})}))}
function meDraw(c){const g=G;if(!g.me)return;const t=g.time||0;
 if(g.mG){c.save();c.translate(g.x,g.y-32);c.rotate(-t*.5);c.globalAlpha=.5;c.strokeStyle='#a3781f';c.lineWidth=1.6;c.setLineDash([12,10]);c.beginPath();c.ellipse(0,0,36,43,0,0,TAU);c.stroke();c.restore()}}
function meFx(c){const g=G;if(g.me)for(const f of g.mfx){c.save();VA=1;CP=0;f.dw(c,1-f.t/f.T);c.restore();c.globalAlpha=1}}

// ---- 結算 ----
function meEnd(g,win,first){const m=SV.me;if(!m)return[];const t=g.t|0,x=Math.round((t/5+g.kills/12)*(1+.25*RK[g.area])+(win?40+8*g.lv0:0)+(first?60:0)),b=win?12:t>=150?6:t>=60?3:0,l0=boL(g.ch);m.x+=x;m.b[g.ch]=boX(g.ch)+b;const l1=boL(g.ch),o=[`修為 +${x}${b?`，和${CHARS[g.ch].n}的情誼 +${b}`:''}`];
 if(l1>l0){SV.tick+=3;o.push(`和${CHARS[g.ch].n}的情誼升到${CN[l1-1]}階，得到 3 支仙緣籤。${BTALE[g.ch+l1]?'卷軸裡多了一段往事。':''}`)}return o}

// ---- 介面：修煉頁的「自身」 ----
let sf='pro';const SFT=[['pro','晉升'],['dao','悟道'],['bond','同門'],['tale','卷軸']];
const meDot=()=>canLay()||canPro()||ptFree()>0,sfDot={pro:()=>canLay()||canPro(),dao:()=>ptFree()>0,bond:()=>0,tale:()=>newTales()>0};
function selfPane(){const m=SV.me;if(!m)return '<p>先回首頁，替自己取個名字。</p>';const r=meR(m),k=meK();
 return `<div class="mec"><img src="img/${k}-st.webp" alt="${meT()}"><div><h3>${esc(m.n)}</h3><p><b>${RKN[r]}</b>　第 ${laN(m)} 層</p><div class="mes"><span>傷害 <b>+${(m.l*.5).toFixed(1)}%</b></span><span>氣血 <b>+${(m.l*.8).toFixed(1)}%</b></span></div><small>你學到的，帶路的師兄師姐都受益。</small><button data-sf="name">改名或換人</button></div></div>
 <div class="seg sub">${SFT.map(([a,b])=>`<button data-sf="t:${a}" class="${sf===a?'on':''}" aria-pressed="${sf===a}">${b}${sfDot[a]()?'<u></u>':''}</button>`).join('')}</div>${note?`<p class="ok" role="status">${note}</p>`:''}${{pro:proPane,dao:daoPane,bond:bondPane,tale:talePane}[sf]()}`}
function proPane(){const m=SV.me,r=meR(m),full=m.l>=capL(m),c=LC(m.l),top=m.l>=LMAX;return `${top?'<p class="ok">五十四層圓滿，你就是執筆的人。</p>':full?`<div class="gift"><p><b>晉升「${RKN[r+1]}」</b></p>${TRY[r].map(([n,f])=>`<p class="${f()?'jade':''}">${f()?'✓':'○'}　${n}</p>`).join('')}<button class="go" data-sf="pro" ${canPro()?'':'disabled'}>${canPro()?'晉升':'考驗還沒完成'}</button></div>`
 :`<div class="gift"><p>修為 <b>${m.x}</b>／${c}</p><i class="bar big"><i style="width:${Math.min(100,m.x/c*100)}%"></i></i><button class="go" data-sf="lay" ${canLay()?'':'disabled'}>${canLay()?'修行':'再打幾局就夠了'}</button></div>`}
 <p class="tip">每打一局都會得到修為，打得越久、關卡越後面得越多。每三層得到一點道點，每九層可以晉升。</p>
 <h3>名分與心意</h3>${RKN.slice(1).map((n,i)=>{const o=i<r;return `<div class="hrt ${o?'':'no'}"><b>${n}</b>${o?`<div>${HRT[i].map(([a,b,ic],j)=>`<button data-sf="h:${i}:${j}" class="${m.d[i]===j?'on':''}" aria-pressed="${m.d[i]===j}">${ico(ic)}<strong>${a}</strong><small>${b}</small></button>`).join('')}</div>`:`<small>${HRT[i].map(h=>h[0]).join('、')}，晉升後三選一</small>`}</div>`}).join('')}<p class="tip">選好的心意隨時可以免費更換。</p>`}
function daoPane(){const m=SV.me,f=ptFree();return `<p class="res">道點 <b>${f}</b>　<small>已用 ${ptUse(m)}／${ptAll(m)}</small></p><div class="dao">${Object.entries(DAO).map(([k,[n,d,L]])=>`<div><h4>${n}</h4><small>${d}</small>${L.map(([t],i)=>{const on=i<m.p[k],nx=i===m.p[k];return `<button data-sf="d:${k}" class="${on?'on':nx?'nx':''} ${i>5?'key':''}" ${nx&&f>0?'':'disabled'}>${t}</button>`}).join('')}</div>`).join('')}</div><button class="go alt" data-sf="rst" ${ptUse(m)?'':'disabled'}>重新分配（免費）</button><p class="tip">三條路共 21 格，道點最多 18 點，要選自己最在意的。每條路最後一格會改變打法。</p>`}
const bondPane=()=>`<p>請誰帶路，就會和誰更熟。每一階的好處，所有人都用得到。</p>${Object.keys(CHARS).map(c=>{const h=hasC(c),l=boL(c),x=boX(c),[n,v]=BE[c];return `<div class="bnd ${h?'':'no'}">${face(h?lkOf(c):c)}<div><b>${CHARS[c].n}<small>${SRT[c]}</small></b>${h?`<span class="pip">${[0,1,2,3,4].map(i=>`<u class="${i<l?'on':''}"></u>`).join('')}</span><small>${n} +${+(l*v).toFixed(1)}%${l<5?`　下一階 ${x}／${BT[l+1]}`:'　情誼圓滿'}</small>`:`<small>${joinT(c)}</small>`}</div>${h?`<div class="bst">${[1,3,5].map((n,i)=>`<button data-sf="b:${c}${n}" ${l>=n?'':'disabled'}>往事${CN[i]}${l>=n&&!seenT(c+n)?'<u></u>':''}</button>`).join('')}</div>`:''}</div>`}).join('')}<p class="tip">四階起，那位同門沒帶路時，也會在妖王現身時趕來助陣；五階時出手更重。</p>`;
function selfAct(a){const m=SV.me,[k,x,y]=a.split(':');if(!m)return;
 if(k==='t'){sf=x;note='';return show('cave')}if(k==='name')return makeMe(1);
 if(k==='lay'){const n=layUp();note=n?`精進了 ${n} 層`:'';SFX.up()}
 if(k==='pro'&&canPro())return promote();
 if(k==='h'){m.d[+x]=+y;SFX.note(5)}
 if(k==='d'&&ptFree()>0&&m.p[x]<7){m.p[x]++;m.p[x]>6?SFX.up():SFX.note(5)}
 if(k==='rst'){m.p={feng:0,shou:0,qiao:0};note='道點全部收回了'}
 if(k==='b')return boL(x.slice(0,-1))>=+x.slice(-1)&&tale(x,()=>show('cave'));if(k==='s')return tale(x,()=>show('cave'));
 save();show('cave');note=''}
// 晉升儀式：選一份心意
function promote(){const m=SV.me,r=meR(m);SFX.rare();over(`<h2>${RKN[r+1]}</h2><p>${esc(m.n)}，你想用什麼方式陪著他們？</p>${HRT[r].map(([a,b,ic],i)=>`<button class="cd" data-i="${i}">${ico(ic)}<div><strong>${a}</strong><small>${b}</small></div></button>`).join('')}<p>之後隨時可以更換。</p>`);
 $('ov').onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()<lock)return;m.d.push(+b.dataset.i);did('up');save();SFX.up();note=`晉升為${RKN[meR(m)]}`;sf='pro';closeOv()}}

function gift9(){if(!SV.me)return;SV.me.x+=30000;for(const c in CHARS)SV.me.b[c]=boX(c)+220;note='修為與情誼到手，去「修煉」的「自身」看看'}

// ---- 取名與選人 ----
function makeMe(edit,done){let s=edit&&SV.me?SV.me.s:'g';over(`<div class="sheet mk"><h2>${edit?'改名或換人':'你是誰？'}</h2><p>${edit?'進度都會保留。':'你是師父最小的徒弟。'}</p><div class="mk2">${[['g','jg','小師妹'],['b','jb','小師弟']].map(([a,k,n])=>`<button data-s="${a}" aria-pressed="${s===a}"><img src="img/${k}-st.webp" alt=""><b>${n}</b></button>`).join('')}</div><label>名字<input id="men" maxlength="6" autocomplete="off" enterkeyhint="done" placeholder="阿墨" value="${edit&&SV.me?esc(SV.me.n):''}"></label><p class="tip">最多六個字，只存在這支手機裡。</p><button class="go" data-a="ok">${edit?'就這樣':'就叫這個名字'}</button>${edit?'<button class="go alt" data-a="x">返回</button>':''}</div>`);
 const pt=()=>$('ov').querySelectorAll('[data-s]').forEach(b=>{const o=b.dataset.s===s;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});pt();
 $('men').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing)e.target.blur()};$('men').onkeyup=e=>e.stopPropagation();
 $('ov').onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()<lock)return;if(b.dataset.s){s=b.dataset.s;SFX.ui();return pt()}if(b.dataset.a==='x')return closeOv();
  const n=[...$('men').value.trim()].slice(0,6).join('')||'阿墨';if(SV.me){SV.me.n=n;SV.me.s=s}else newMe(n,s);save();SFX.rare();wake();if(done)done();else closeOv()}}
// 舊玩家補上以前打過的修為與情誼
function newMe(n,s){SV.me={n,s,x:Math.min(6000,SV.runs*60+clr()*70),l:0,d:[],p:{feng:0,shou:0,qiao:0},b:{},see:[]};if(SV.runs>0)for(const c of mine())SV.me.b[c]=15}

// ---- 誰來帶路：從零開始時四選一，其他人要在路上慢慢找到 ----
const first1=()=>SV.me&&SV.me.first||'qing',
 // 依序在青竹山、寒潭、赤焰谷的第五關加入
 GOIN={qing:['mo','li','yan'],mo:['qing','li','yan'],li:['mo','qing','yan'],yan:['mo','qing','li']},
 joinT=c=>{const i=GOIN[first1()].indexOf(c);return i<0?'':`破${AREAS[i].n}第五關，就會和你同行`},
 SAYG={qing:'跟緊我。你只要看著前面。',mo:'不急，我們一邊走一邊畫。',li:'走走走！一個人吃飯多沒意思！',yan:'我走前面，你踩著我的腳印。'};
function pickGuide(done){let s='';const C=CHARS;over(`<div class="sheet gd"><h2>這個人是──</h2><p>留在燈下的是誰，由你決定。其他三位都在畫裡，路上會慢慢找到。</p><div class="gd4">${Object.keys(C).map(c=>`<button data-c="${c}" aria-pressed="false"><img src="img/${c}-st.webp" alt=""><b>${C[c].n}</b><small>${SRT[c]}・${C[c].r}</small></button>`).join('')}</div><p class="gds"></p><button class="go" data-a="ok" disabled>看清楚是誰</button></div>`);
 const O=$('ov');O.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||performance.now()<lock)return;if(b.dataset.c){s=b.dataset.c;SFX.ui();O.querySelectorAll('[data-c]').forEach(x=>{const o=x===b;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o)});O.querySelector('.gds').innerHTML=`「${SAYG[s]}」<br><small>${C[s].way}</small>`;const k=O.querySelector('[data-a]');k.disabled=false;k.textContent=`是${C[s].n}！`;return}
  if(b.dataset.a){SV.me.first=s;SV.chars=[s];SV.fav=s;useC(s);save();SFX.rare();O.onclick=null;closeOv();done&&done()}}}
