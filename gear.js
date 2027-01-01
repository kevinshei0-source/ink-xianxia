// 裝備：背包、合成、洗練、圖鑑與圖示
// 圖示：img/ 裡的拼圖，記錄在哪一張、第幾格
const SPR={};['lotus','icicle','mirror','crane','cross','snow','splash','paper','stamp','scroll','koi','word'].forEach((k,i)=>{SPR[k]=['s9',i,4];SPR[k+'+']=['s11',i,4]});['shuttle','twister','butter','bloom','lava','bell','banner','wolf','rang','stomp','jars','drum'].forEach((k,i)=>{SPR[k]=['s10',i,4];SPR[k+'+']=['s12',i,4]});
Object.assign(SPR,{qing:['s4',0],mo:['s4',1],li:['s4',2],_gold:['s4',3],_stone:['s4',4],ice:['s4',5],soul:['s4',6],roll:['s4',7],_chest:['s4',8],_heal:['s3',8],split:['s2',0],phx:['s2',3],pqing:['s1',0],pmo:['s1',2],pli:['s2',5],yan:['s7',4],pyan:['s7',5],_tick:['s7',6],_shard:['s7',7]});
['sword','blade','brush','flute','wheel','aura','thunder','fire','beam'].forEach((k,i)=>{SPR[k]=['s1',i];SPR[k+'+']=['s2',i]});
['frost','rain','tiger','prison','wave','vine','rock'].forEach((k,i)=>{SPR[k]=['s5',i];SPR[k+'+']=['s6',i]});
['breath','gourd','shade','hook'].forEach((k,i)=>{SPR[k]=['s7',i];SPR[k+'+']=['s8',i]});
['cd','dur','hp','atk','count','area','speed','pick'].forEach((k,i)=>SPR[k]=['s3',i]);
const spr=(f,i,c,r)=>`<i class="ic" style="background-image:url(img/${f}.webp);background-size:${c*100}% ${r*100}%;background-position:${i%c/(c-1)*100}% ${(i/c|0)/(r-1)*100}%${f[0]==='r'?';background-color:#e6dbc3':''}"></i>`;
for(const k in FB)SPR[k]=FB[k].i;for(const k in RL)SPR['r'+k]=['rl',RL[k].i];for(const k in NS)SPR['n'+k]=['rs',NS[k].i];SPR._soul=['rl',4];SPR.vein=['s1',5];
// 心法一列：效果與它能助哪兩門化形
const psRow=(c,p)=>`<div class="it">${ico(p)}<div><strong>${PASS[p].n}</strong><small>${PASS[p].d}</small><small class="gold">可助「${c.arts.filter(a=>TREAS[a].pair===p).map(a=>TREAS[a].n).join('、')}」化形</small></div></div>`;
const ico=(k,evo)=>{if(k==='_star')return `<i class="ic" style="background:url(img/${"star-i"}.webp) center/cover"></i>`;if(FB[k])return spr(...FB[k].i,4,3);const[f,i,n]=SPR[evo?k+'+':k];return spr(f,i,n||3,3)},gico=(k,q)=>spr('i-'+k,q,4,2);
const slotOf=k=>WEAPONS[k]?'weapon':k,SLOT={weapon:'武器',hat:'冠',robe:'袍',boot:'靴'};
const byId=i=>SV.items.find(x=>x.i===i),worn=it=>SV.on[slotOf(it.k)]===it.i,wpn=()=>byId(SV.on.weapon);
const add=(k,q,a)=>{const it={i:SV.nid++,k,q,a:a||rollAf(q,k,[])};SV.items.push(it);return it};
const eqOut=()=>Object.fromEntries(Object.keys(SLOT).map(s=>{const t=byId(SV.on[s]);return[s,[t.k,t.q,t.a]]}));
// 抽詞條。keep 是要保留的詞條（位置不變），其餘重抽；同一件不重複，神通最多兩條
function rollAf(q,k,keep){const W=!!WEAPONS[k],n=QL[q],out=Array.from({length:n},(_,i)=>keep[i]||null),has=x=>out.some(f=>f&&f[0]===x),fxs=()=>out.filter(f=>f&&AFX[f[0]].fx).length;
 const draw=(i,fx)=>{const p=Object.keys(AFX).filter(x=>!has(x)&&(fx?AFX[x].fx:!AFX[x].fx&&(W?AFX[x].w:AFX[x].a)));out[i]=[p[Math.random()*p.length|0],+Math.random().toFixed(2)]};
 const free=[];for(let i=0;i<n;i++)if(!out[i])free.push(i);
 if(W&&q>5&&!fxs()&&free.length)draw(free.shift(),1);
 for(const i of free)draw(i,W&&fxs()<2&&Math.random()<FXP[q]);return out}
const STONE=[1,2,5,15,40,100,250],RCOST=[0,0,0,5,8,12,16];
const gname=(k,q)=>`<span class="nm q${q}">${QN[q]}・${IC[k].n}</span>`;
const tile=(k,q,o={})=>`<${o.id!==undefined?`button data-g="${o.id}" aria-label="${QN[q]}${IC[k].n}${o.on?'，已裝備':''}"`:'span'} class="gt q${q} ${o.big?'big':''} ${o.sel?'sel':''}"><span class="in">${gico(k,q)}</span><em>${QW[q]}</em>${o.on?'<u>裝</u>':''}${o.n>1?`<s>×${o.n}</s>`:''}${o.fx?'<b>神</b>':''}${o.up?'<i class="upa" title="比身上的強"></i>':''}</${o.id!==undefined?'button':'span'}>`;
const hasFx=it=>it.a.some(f=>AFX[f[0]].fx);
const rng=(k,q)=>afv(q,[k,0])+'～'+afv(q,[k,1]);
const afLine=(f,q)=>{const A=AFX[f[0]];return `<span class="af ${A.fx?'fx':''}">${A.fx?ico(A.g==='flute'?'phx':f[0]==='split'?'split':A.g):''}<span><b>${A.fx?'神通　':''}${A.n}${f[1]>=.95?'　極品':''}</b>${A.d(afv(q,f))}<small>範圍 ${rng(f[0],q)}</small></span></span>`};
const mainTx=(k,q)=>{const i=IC[k];return WEAPONS[k]?`${i.d}${q?`；傷害 +${Math.round(QM[q]*100)}%`:''}${q>1?`；${i.t}`:''}`:i.f(i.v[q])};
// 合成：凡～寶要三件同部位同品質，仙品以上只要兩件。每種武器至少留一把
const need2=q=>q<3?2:1,lastOne=it=>WEAPONS[it.k]&&SV.items.filter(x=>x.k===it.k).length<2;
const mats=(it,same)=>SV.items.filter(x=>x!==it&&x.q===it.q&&slotOf(x.k)===slotOf(it.k)&&(!same||x.k===it.k)&&!worn(x)&&!Object.values(SV.wps).includes(x.i)&&(x.k===it.k||!lastOne(x))).sort((a,b)=>hasFx(a)-hasFx(b)||(b.k===it.k)-(a.k===it.k));
function pickMats(it,same){const out=[],left={};for(const x of mats(it,same)){if(out.length>=need2(it.q))break;if(WEAPONS[x.k]&&x.k!==it.k){left[x.k]=left[x.k]??SV.items.filter(z=>z.k===x.k).length;if(left[x.k]<2)continue;left[x.k]--}out.push(x)}return out.length>=need2(it.q)?out:null}
function fuse(it,m){SV.items=SV.items.filter(x=>!m.includes(x));it.q++;it.a=rollAf(it.q,it.k,it.a)}
function fuseAll(){let n=0;for(let q=0;q<3;q++)for(const k in IC)for(;;){const a=SV.items.filter(x=>x.k===k&&x.q===q);const it=a.find(worn)||a[0],m=it&&pickMats(it,1);if(!m)break;fuse(it,m);n++}return n}
function dropItem(win,h=0){const a=DROP[win?'win':'lose'].map((v,i)=>v*(i<2?Math.max(.25,1-h*.055):1+h*.11*(i-1))),ks=Object.keys(IC),k=ks[Math.random()*ks.length|0];let s=Math.random()*a.reduce((x,y)=>x+y,0),q=0;for(;q<6;q++)if((s-=a[q])<0)break;return add(k,q)}
// ---- 裝備頁 ----
let flt='all',note='';
function bagPane(){const g=[],m={};for(const it of [...SV.items].sort((a,b)=>worn(b)-worn(a)||b.q-a.q||hasFx(b)-hasFx(a)||(a.k<b.k?-1:1))){if(flt!=='all'&&(flt==='weapon')!==!!WEAPONS[it.k])continue;const z=it.q<3&&!worn(it)?it.k+it.q:'#'+it.i;if(m[z])m[z].n++;else g.push(m[z]={it,n:1})}
 const eq=eqOut(),S=statOf(eq);
 const slot=s=>{const t=byId(SV.on[s]);return `<div class="sl">${tile(t.k,t.q,{id:t.i,fx:hasFx(t)})}<strong>${SLOT[s]}</strong>${tmOf(s)?`<i class="tml">+${tmOf(s)}</i>`:''}<span class="nm q${t.q}">${IC[t.k].n}</span><small>${shortTx(t)}</small></div>`};
 const af=[];for(const s in SLOT){const t=byId(SV.on[s]);for(const f of t.a)af.push({f,t,s})}af.sort((a,b)=>(AFX[b.f[0]].fx?1:0)-(AFX[a.f[0]].fx?1:0));
 const tabs=[['eq','裝備'],['relic','專武'],['look','造型'],['star','命星'],['arts','法術']],up1=Object.keys(SLOT).some(s=>bestOf(s)!==byId(SV.on[s]));
 const body={eq:()=>`${note?`<p class="ok" role="status">${note}</p>`:''}<button class="go ${up1?'':'alt'}" data-x="best" ${up1?'':'disabled'}>${up1?'一鍵裝最強':'身上已經是最強的'}</button>
 ${temperPane()}
 <h3>面板</h3><div class="stat">${S.rows.map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>
 <h3>生效詞條　<small>${af.length} 條</small></h3>${af.length?`<div class="afs">${af.map(({f,t,s})=>`<div class="afr"><i class="src q${t.q}">${SLOT[s]}</i>${afLine(f,t.q)}</div>`).join('')}</div>`:'<p class="tip">目前沒有詞條。紫色以上的裝備才會帶詞條。</p>'}
 <h3>行囊</h3><p class="res">${ico('_stone')}洗練石 <b>${SV.stone}</b></p>
 <button class="go alt" data-x="fuse">一鍵合成</button>
 <div class="seg">${[['all','全部'],['weapon','武器'],['armor','防具']].map(([k,n])=>`<button data-f="${k}" class="${flt===k?'on':''}">${n}</button>`).join('')}</div>
 <div class="grid">${g.map(({it,n})=>tile(it.k,it.q,{id:it.i,n,on:worn(it),fx:hasFx(it),up:better(it)})).join('')}</div><p class="tip">綠點代表比身上同一種的強。武器決定出招的樣子，每位角色會記得自己帶哪一把；防具大家共用。</p>`,
  relic:()=>relicBody(SV.ch),look:()=>lookPane(SV.ch),star:()=>starBody(SV.ch),arts:()=>artsBody(SV.ch)}[pg];
 return `${pg==='relic'?relicHero(SV.ch):`<div class="doll"><canvas id="doll"></canvas>${orbBtn()}${artBtn()}<div class="lkn"><b>${CHARS[SV.ch].n}</b><small>${LOOK[SV.ch][SV.look[SV.ch]||0]}</small><p>戰力 <b>${S.pw}</b></p></div><div class="col">${slot('weapon')}${relicSlot(SV.ch)}${slot('hat')}</div><div class="col r">${slot('robe')}${slot('boot')}</div></div>`}
 ${picks()}<div class="seg pgs">${tabs.map(([k,n])=>`<button data-pg="${k}" class="${pg===k?'on':''}" aria-pressed="${pg===k}">${n}${k==='eq'&&up1||k==='relic'&&canForge(SV.ch)?'<u></u>':''}</button>`).join('')}</div>${body()}`}
let pg='eq';
// 各部位最強的一件；武器只在同一種裡比，不會改掉出招方式
const bestOf=s=>{const w=byId(SV.on[s]);return SV.items.filter(x=>slotOf(x.k)===s&&(s!=='weapon'||x.k===w.k)).reduce((a,b)=>score(b)>score(a)?b:a,w)};
function wearBest(){let n=0;for(const s in SLOT){const b=bestOf(s);if(b.i!==SV.on[s]){SV.on[s]=b.i;if(s==='weapon')SV.wps[SV.ch]=b.i;n++}}note=n?`換上了 ${n} 件更強的裝備`:'身上已經是最強的';DOLL.f=1}
const better=it=>{const w=byId(SV.on[slotOf(it.k)]);return !worn(it)&&(!WEAPONS[it.k]||it.k===w.k)&&score(it)>score(w)},picks=()=>`<div class="pick sm">${mine().map(k=>`<button data-c="${k}" class="${k===SV.ch?'on':''}">${CHARS[k].n}</button>`).join('')}</div>`;
let lkn=0;
// 戰力：單件分數＝品質底分＋詞條分（本命武器加成），只用來比較
const LOOK={qing:['霜降','寒塘鶴影','廣寒素娥','踏雪尋梅','九霄青鸞'],mo:['青衫','夜渡幽燈','點睛墨龍','皮影藏戲','青綠山河'],li:['榴火','金魚戲蓮','鳳棲梧桐','醒獅鬧春','敦煌飛天'],yan:['沽酒','雪夜孤狼','醉臥星河','蒼鷹逐日','霸王卸甲']},SCQ=[100,180,300,520,850,1300,2000];
const score=it=>Math.round(SCQ[it.q]*(CHARS[SV.ch].fav===it.k?1.15:1)+it.a.reduce((s,f)=>s+(AFX[f[0]].fx?150:70)*QX[it.q]*(.6+.4*f[1]),0));
const shortTx=t=>WEAPONS[t.k]?`傷害 +${Math.round(QM[t.q]*100)}%`:IC[t.k].f(IC[t.k].v[t.q]);
function statOf(eq){const o=G;newRun(SV.ch,eq,META());const g=G,S=g.S,p=v=>Math.round(v*100)+'%';G=o;
 const lk=lkOf(SV.ch),lt=tierOf(lk),pw=Object.keys(SLOT).reduce((s,k)=>s+score(byId(SV.on[k])),0)+laOf(lk).reduce((s,f)=>s+(AFX[f[0]].fx?150:70)*QX[LKQ[lt]]*(.6+.4*f[1]),0);
 return{pw:Math.round(pw*(1+.12*starN(SV.ch))*(1+.12*relicRank(SV.ch))*(1+LPC[lt]/100)*(1+.015*SV.vein)*(1+.003*tmSum())*mePw()),rows:[['氣血',g.hpMax],['攻擊',Math.round(100*S.atk*S.main)],['會心率',p(S.crit)],['會心傷害',p(S.cdm)],['減傷',p(1-S.dr)],['移動速度',Math.round(S.sp)],['出招間隔',p(S.cd)],['招式範圍',p(S.area)],['對妖王',p(S.boss)],['每秒回血',S.regen.toFixed(1)],['撿取範圍',Math.round(S.pick)],['修為',p(S.xp)]]}}
// 裝備詳情
function detail(id,msg=''){const it=byId(id);if(!it)return closeOv();const SL=slotOf(it.k),W=WEAPONS[it.k],C=CHARS[SV.ch],cur=byId(SV.on[SL]),seenK={},alt=SV.items.filter(x=>slotOf(x.k)===SL).sort((a,b)=>worn(b)-worn(a)||(W?(b.k===C.fav)-(a.k===C.fav):0)||score(b)-score(a)).filter(x=>{if(x.q>2||worn(x)||x===it)return 1;const z=x.k+x.q;return seenK[z]?0:seenK[z]=1});const m=it.q<6?pickMats(it):null,on=worn(it),last=lastOne(it);let sure=0;
 over(`<div class="sheet"><div class="hd">${tile(it.k,it.q,{big:1})}<div><h2>${gname(it.k,it.q)}</h2><p>${mainTx(it.k,it.q)}</p>${C.fav===it.k?`<p class="jade">${C.n}的本命武器，傷害再 +15%</p>`:W?`<p class="wrn">${C.n}的本命是${WEAPONS[C.fav].n}。${on?'現在':'換上後'}會改用${W.n}的招式，沒有本命加成。</p>`:''}<p class="cmp">戰力 <b>${score(it)}</b>${on?'':(d=>`　<b class="${d>0?'upx':'dnx'}">${d>0?'▲ +'+d:d<0?'▼ '+d:'相同'}</b>`)(score(it)-score(byId(SV.on[slotOf(it.k)])))}</p></div></div>
 ${alt.length>1?`<h4>更換${SLOT[SL]}</h4><div class="grid">${alt.map(x=>tile(x.k,x.q,{id:x.i,on:worn(x),fx:hasFx(x),up:better(x),sel:x===it})).join('')}</div>`:''}
 ${it.a.length?`<div class="afs">${it.a.map(f=>afLine(f,it.q)).join('')}</div>`:'<p class="tip">合成到紫色就會出現詞條。</p>'}${msg?`<p class="ok" role="status">${msg}</p>`:''}
 ${W?`<details><summary>這把武器怎麼升級？</summary>${UP[it.k].map((u,i)=>`<p>${i+1} 星　${u}</p>`).join('')}<p>化形「${W.evo}」　${W.ed}。需要五星，再把任一門心法練到三星。</p></details>`:''}
 ${it.q<6?`<p class="tip">${m?`合成會用掉：${m.map(x=>QN[x.q]+IC[x.k].n+(hasFx(x)?'（有神通）':'')).join('、')}`:`升成${QW[it.q+1]}色還需要 ${need2(it.q)} 件同品質的${SLOT[slotOf(it.k)]}`}</p>`:''}
 <div class="two">${on?'<button class="go" disabled>已裝備</button>':'<button class="go" data-a="on">裝備</button>'}${it.q>2?`<button class="go" data-a="re">洗練</button>`:''}${it.q<6?`<button class="go alt" data-a="up" ${m?'':'disabled'}>合成升${QW[it.q+1]}</button>`:''}<button class="go alt" data-a="br" ${on||last?'disabled':''}>${last&&!on?'最後一把':`分解得 ${STONE[it.q]} 石`}</button></div><button class="go alt" data-a="x">關閉</button></div>`);
 $('ov').onclick=e=>{const b=e.target.closest('button'),a=b&&b.dataset.a;if(e.target===$('ov'))return closeOv();if(b&&b.dataset.g&&performance.now()>=lock){SFX.ui();const y=$('ov').scrollTop;detail(+b.dataset.g);$('ov').scrollTop=y;return}if(!a||performance.now()<lock)return;
  if(a==='x')return closeOv();if(a==='re')return refine(id);
  if(a==='on'){SV.on[SL]=it.i;if(W)SV.wps[SV.ch]=it.i;SFX.rare();save();DOLL.f=1;return closeOv()}
  if(a==='up'){fuse(it,m);did('up');SFX.up();save();return detail(id,`合成成功，升為${QW[it.q]}色`)}
  if(a==='br'){if(it.q>2&&!sure){sure=1;b.textContent='再點一次確認分解';return}SV.items=SV.items.filter(x=>x!==it);SV.stone+=STONE[it.q];note=`分解完成，洗練石 +${STONE[it.q]}`;SFX.note(2);save();closeOv()}}}
function closeOv(){$('ov').onclick=null;$('ov').hidden=true;show(view);note=''}
// 洗練：鎖住想留的，其餘重抽；看過新詞條再決定換不換
function refine(id,L0){const it=L0?lookIt(L0):byId(id),lk=new Set();let nx=null;const cost=()=>RCOST[it.q]*(1+lk.size),W=!L0&&!!WEAPONS[it.k];
 const paint=()=>{const c=cost(),free=it.a.length-lk.size;over(`<div class="sheet"><div class="hd">${L0?face(L0):tile(it.k,it.q,{big:1})}<div><h2>洗練</h2><p>${L0?lookN(L0)+tag(L0):gname(it.k,it.q)}</p><p class="res">${ico('_stone')}洗練石 <b>${SV.stone}</b></p></div></div>
  <div class="afs">${it.a.map((f,i)=>`<div class="rw ${lk.has(i)?'lk':''}">${afLine(f,it.q)}${it.a.length>1&&!nx?`<button data-l="${i}" aria-pressed="${lk.has(i)}">${lk.has(i)?'已鎖':'鎖住'}</button>`:lk.has(i)?'<em>保留</em>':''}${nx&&!lk.has(i)?`<div class="nw"><i>新</i>${afLine(nx[i],it.q)}</div>`:''}</div>`).join('')}</div>
  ${nx?'<div class="two"><button class="go" data-a="yes">換成新的</button><button class="go alt" data-a="no">保留原本</button></div>':`<button class="go" data-a="go" ${SV.stone<c||!free?'disabled':''}>${SV.stone<c?`洗練石不夠（需要 ${c}）`:!free?'至少留一條不鎖':`洗練（花 ${c} 石）`}</button><button class="go alt" data-a="x">返回</button>`}
  <details><summary>可能洗出哪些詞條？</summary>${Object.keys(AFX).filter(k=>L0?it.q>5||!AFX[k].fx:W?AFX[k].w||AFX[k].fx:AFX[k].a).map(k=>`<p>${AFX[k].fx?'<b>神通</b> ':''}${AFX[k].n}：${AFX[k].d(rng(k,it.q))}</p>`).join('')}</details></div>`);lock=performance.now()+120};paint();
 $('ov').onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()<lock)return;const d=b.dataset;
  if(d.l!==undefined){lk.has(+d.l)?lk.delete(+d.l):lk.add(+d.l);return paint()}
  if(d.a==='x')return L0?closeOv():detail(id);if(d.a==='yes'){it.a=nx;nx=null;SFX.note(7);save();return paint()}if(d.a==='no'){nx=null;return paint()}
  if(d.a==='go'){const c=cost();if(SV.stone<c||nx)return;SV.stone-=c;{const kp=it.a.map((f,i)=>lk.has(i)?f:null);nx=L0?rollLook(tierOf(L0),kp):rollAf(it.q,it.k,kp)}save();nx.some((f,i)=>!lk.has(i)&&AFX[f[0]].fx)?SFX.up():SFX.note(4);paint()}}}
// ---- 圖鑑 ----
let dex='gear',mo='dex';
const TOOLS=[['gift','一套彩色裝備、300 洗練石'],['gift2','寒潭、靈脈全通、全部法器'],['gift6','五個大關的十關全開'],['gift8','5000 靈石與一次滿的靜修'],['gift7','四把專武升到五階'],['gift4','目前角色六星全亮'],['gift5','全部角色與造型'],['gift3','40 籤（可重複拿）'],['gift9','30000 修為與四位同門情誼']];
function morePane(){return `<h2>更多</h2><div class="seg">${[['dex','圖鑑'],['set','設定'],['tool','試玩工具']].map(([k,n])=>`<button data-mo="${k}" class="${mo===k?'on':''}">${n}</button>`).join('')}</div>${mo==='dex'?dexPane():mo==='set'?sets():`<p>這些只給試玩用，讓你不用慢慢養就能看到後期。用了會直接改變這支手機裡的進度。</p>${note?`<p class="ok" role="status">${note}</p>`:''}${TOOLS.map(([k,n])=>`<div class="it"><div><strong>${n}</strong></div><button data-x="${k}">領取</button></div>`).join('')}`}`}
function dexPane(){const seg=`<div class="seg">${[['gear','裝備'],['look','造型'],['fx','神通'],['art','招式']].map(([k,n])=>`<button data-d="${k}" class="${dex===k?'on':''}">${n}</button>`).join('')}</div>`;let h='';
 if(dex==='gear')h=`<p>由低到高：白、綠、藍、紫、紅、金、彩。紫色起有詞條，依序 1、2、3、4 條。</p>${Object.keys(IC).map(k=>`<h3>${IC[k].n}</h3><div class="row7">${QN.map((_,q)=>tile(k,q)).join('')}</div>`).join('')}`;
 if(dex==='look')h=`<p>每套造型有自己的招式顏色與飄落物。點圖就能換上，沒有的到「仙緣」求取。</p>${note?`<p class="ok" role="status">${note}</p>`:''}${Object.keys(CHARS).map(k=>`<h3>${CHARS[k].n}</h3>${lookRow(k)}`).join('')}`;
 if(dex==='fx')h=`<p>神通是最好的詞條，只出現在紫色以上的武器，會改變攻擊特效。彩色武器至少有一條，每把最多兩條。</p>${Object.keys(AFX).filter(k=>AFX[k].fx).map(k=>`<div class="it">${ico({bolt:'thunder'}[k]||k)}<div><strong>${AFX[k].n}</strong><small>${AFX[k].d(rng(k,3))}</small><small>彩色武器：${rng(k,6)}%</small></div></div>`).join('')}`;
 if(dex==='art'){const one=(k,f)=>`<div class="it art"><div class="pr">${ico(k)}<span>→</span>${ico(k,1)}</div><div><strong>${f.n}</strong><small>${f.d}</small><small class="gold">化形「${f.evo}」：${f.ed}。需要五星＋${WEAPONS[k]?'任一門心法三星':PASS[f.pair].n}</small><details><summary>每一星的變化</summary>${UP[k].map((u,i)=>`<p>${i+1} 星　${u}</p>`).join('')}</details></div></div>`;
  h=`<h3>武器招式</h3>${Object.entries(WEAPONS).map(a=>one(...a)).join('')}${Object.values(CHARS).map(c=>`<h3>${c.n}　專屬法術</h3><p>${c.way}。</p>${c.arts.map(k=>one(k,TREAS[k])).join('')}`).join('')}<h3>心法</h3><p>每位角色有五種，每種能讓兩門法術化形。</p>${Object.values(CHARS).map(c=>`<h3>${c.n}　心法</h3>${c.ps.map(p=>psRow(c,p)).join('')}`).join('')}<h3>絕招</h3>${Object.entries(CHARS).map(([k,c])=>`<div class="it">${ico(k)}<div><strong>${c.a}</strong>（${c.n}）<small>${c.ad}</small></div></div>`).join('')}`}
 return `${seg}${h}`}
function gift(){SV.gift=1;SV.stone+=300;for(const k in IC){const it=add(k,6);if(!WEAPONS[k]||k===CHARS[SV.ch].fav)SV.on[slotOf(k)]=it.i}SV.wps[SV.ch]=SV.on.weapon;note='已領取並裝備：七件彩色裝備、300 洗練石'}

// ---- 局外養成：靈脈、突破、法器、寶箱 ----
const META=()=>{const c=SV.ch;return{me:meMeta(),tm:SV.tm,vein:SV.vein,brk:SV.brk[c]||1,fb:(SV.fbOn[c]||[]).slice(0,fbMax()),area:SV.area,lk:lkOf(c),star:starN(c),lv:stCur(),pill:Math.min(SV.pill,pillCap(stCur())),lt:tierOf(lkOf(c)),rl:relicRank(c),box:c==='qing'?boxOn():[],la:[null,LKQ[tierOf(lkOf(c))],laOf(lkOf(c))]}};
const fbMax=()=>SV.vein>=20?3:2,fbOwner=id=>Object.keys(CHARS).find(c=>CHARS[c].arts.includes(fbArt(id)));
const OPEN={bag:()=>SV.runs>0||SV.gift||SV.gift2,cave:()=>SV.runs>0||SV.vein>0||SV.gift2},LOCKT={bag:'打完第一局就會開啟',cave:'打完第一局就會開啟'};
// 佩戴：同一門法術只能一件，欄位滿了換掉最早的
function wear(id){const c=fbOwner(id),a=SV.fbOn[c]=(SV.fbOn[c]||[]).slice();if(a.includes(id)){a.splice(a.indexOf(id),1);SV.fbOn[c]=a;return''}const s=a.findIndex(x=>fbArt(x)===fbArt(id));let out='';if(s>=0)out=a.splice(s,1)[0];else if(a.length>=fbMax())out=a.shift();a.push(id);SV.fbOn[c]=a;return out?`換下了「${FB[out].n}」`:''}
// 得到一件還沒有的法器，優先給目前角色；全部都有就回傳空的
function gainFb(){const all=Object.keys(FB).filter(k=>!SV.fb.includes(k)&&hasC(fbOwner(k))),me=all.filter(k=>fbOwner(k)===SV.ch),p=me.length&&(!SV.fb.length||Math.random()<.7)?me:all;if(!p.length)return null;const id=p[Math.random()*p.length|0];giveFb(id);return id}
const fbTile=id=>`<div><span class="fbi">${ico(id)}</span><small>${FB[id].n}</small></div>`,stTile=n=>`<div><span class="gt q2"><span class="in">${ico('_stone')}</span><s>×${n}</s></span><small>洗練石</small></div>`,gdTile=n=>`<div><span class="gt q5"><span class="in">${ico('_gold')}</span><s>×${n}</s></span><small>靈石</small></div>`,itTile=x=>`<div>${tile(x.k,x.q,{fx:hasFx(x)})}<small>${IC[x.k].n}</small></div>`;
function fbPane(){const c=SV.ch,C=CHARS[c],on=(SV.fbOn[c]||[]).slice(0,fbMax()),row=id=>{const has=SV.fb.includes(id),w=on.includes(id);return has?`<div class="it ${w?'on':''}">${ico(id)}<div><strong>${FB[id].n}</strong><small>${FB[id].d}</small></div><button data-w="${id}" aria-pressed="${w}">${w?'卸下':'佩戴'}</button></div>`:`<div class="it no">${ico(id)}<div><strong>${FB[id].n}</strong><small>${FB[id].d}</small></div><em>未得</em></div>`};
 return `<p>每件會改變一門法術的打法，同一門只能佩戴一件。佩戴後，那門法術開局很快就會出現。</p>${picks()}
 <div class="fbs">${[0,1,2].map(i=>on[i]?`<button data-w="${on[i]}" aria-label="卸下${FB[on[i]].n}">${ico(on[i])}<b>${FB[on[i]].n}</b><small>${TREAS[fbArt(on[i])].n}</small></button>`:`<div class="${i<fbMax()?'':'lk'}"><i></i><b>${i<fbMax()?'空位':'未開'}</b><small>${i<fbMax()?'可再佩戴':'靈脈第二十穴'}</small></div>`).join('')}</div>${note?`<p class="ok" role="status">${note}</p>`:''}
 ${C.arts.filter(a=>FB[a+'A']).map(a=>`<h3>${TREAS[a].n}</h3>${row(a+'A')}${row(a+'B')}`).join('')}<p class="tip">已收集 ${SV.fb.length}／${Object.keys(FB).length}。通關必得一件；撐過兩分半落敗，也有機會得到。山河圖上的寶箱和「仙緣」同樣會開出法器。</p>`}
// 靈脈圖：四格一列蛇行而上，每列盡頭是大穴
function veinPane(){const n=SV.vein,k=VEIN[n],cost=VCOST(n),big=VB[k],lock=n===7&&!SV.clr[0],P=VEIN.map((k,i)=>{const r=i>>2,c=r%2?3-i%4:i%4;return[c*82+42,r*76+42]}),line=(m)=>P.slice(0,m).map(p=>p.join(',')).join(' ');
 const cnt={};for(let i=0;i<n;i++)if(VS[VEIN[i]])cnt[VEIN[i]]=(cnt[VEIN[i]]||0)+1;
 return `<p class="res">${ico('_gold')}靈石 <b>${SV.gold}</b></p><p>用靈石打通穴位，所有角色共用。每四格有一個大穴，會給新的能力。</p>${note?`<p class="ok" role="status">${note}</p>`:''}
 ${n<20?`<div class="gift"><p><b>第 ${n+1} 穴　${big?big[0]:VS[k][0]}</b><br>${big?big[1]:VS[k][1]}</p><button class="go" data-x="vein" ${SV.gold<cost||lock?'disabled':''}>${lock?'先破青竹山第一關':SV.gold<cost?`還差 ${cost-SV.gold} 靈石`:`打通（${cost} 靈石）`}</button>${n<19&&!lock&&SV.gold>=cost+VCOST(n+1)?'<button class="go alt" data-x="veinall">一鍵打通到靈石不夠為止</button>':''}</div>`:'<p class="ok">二十穴全數貫通。</p>'}
 ${n?`<p class="tip">目前加成：${Object.entries(cnt).map(([k,v])=>VS[k][1].replace(/\d+/,m=>m*v)).join('、')||'無'}</p>`:''}
 <svg class="vein" viewBox="0 0 330 390" role="img" aria-label="靈脈圖，已打通 ${n} 穴，共 20 穴"><polyline points="${line(20)}" class="a"/><polyline points="${line(n)}" class="b"/>${VEIN.map((k,i)=>{const B=VB[k],[x,y]=P[i];return `<g class="${i<n?'on':i===n?'nx':''}"><circle cx="${x}" cy="${y}" r="${B?27:18}"/>${B?`<circle cx="${x}" cy="${y}" r="22" class="in"/>`:''}<text x="${x}" y="${y+(B?6:5)}" font-size="${B?17:14}">${B?{art:'悟',brk:'破',twin:'雙',ward:'護',slot:'器'}[k]:{hp:'血',atk:'劍',speed:'身',pick:'聚',roll:'機'}[k]}</text></g>`}).join('')}</svg>`}
const brkPane=()=>`<p>每位角色二選一，改變絕招與打法。隨時可以免費更換。</p>${SV.vein>7?`${picks()}${BRK[SV.ch].map((b,i)=>{const o=(SV.brk[SV.ch]||1)===i+1;return `<div class="it ${o?'on':''}">${ico(b.i,1)}<div><strong>${b.n}</strong><small>${b.d}</small></div><button data-b="${i+1}" aria-pressed="${o}">${o?'已選':'選這個'}</button></div>`}).join('')}`:`<p class="ok">打通靈脈第八穴就會開放，目前第 ${SV.vein} 穴。</p>`}`;
let cv1='self';
const cavePane=()=>`<h2>修煉</h2><div class="seg">${[['self','自身'],['vein','靈脈'],['brk','突破'],['fab','法器']].map(([k,n])=>`<button data-cv="${k}" class="${cv1===k?'on':''}">${n}${k==='vein'&&canVein()||k==='self'&&meDot()?'<u></u>':''}</button>`).join('')}</div>${{self:selfPane,vein:veinPane,brk:brkPane,fab:fbPane}[cv1]()}`;
const canVein=()=>SV.vein<20&&SV.gold>=VCOST(SV.vein)&&(SV.vein!==7||!!SV.clr[0]);
// ---- 山河圖：選關與寶箱 ----
const BAND=[[70,100],[50,71],[33,51],[16,34],[0,17]],areaOpen=i=>i===0||(i<5&&stDone(i-1)>=5),chSt=i=>SV.chest[i]||(SV.chest[i]=[0,0,0]);
const canClaim=()=>[0,1,2,3,4].some(i=>chSt(i).includes(1));
function mapView(sel=SV.area,msg=''){if(!areaOpen(sel))sel=0;const A=AREAS[sel],ch=chSt(sel),n=stCur(sel),mx=stMax(sel),cap=pillCap(n),pw=statOf(eqOut()).pw,rc=ST_REC[sel][n-1];
 over(`<div class="mapw"><div class="map" style="background-image:url(img/${'map'}.webp)">${AREAS.map((a,i)=>{const[t,b]=BAND[i],o=areaOpen(i);return `${o&&stDone(i)<10?`<i class="gry" style="top:${t}%;height:${b-t}%;--g:${1-stDone(i)/10}"></i>`:''}${o?'':`<i class="fog" style="top:${t}%;height:${b-t}%"></i>`}<button data-m="${i}" class="${i===sel?'on':''} ${o?'':'lk'}" style="top:${(t+b)/2}%" ${o?'':'aria-disabled="true"'}><b>${a.n}</b><small>${o?`${stDone(i)}／10`:areaOpen(i-1)?'第五關後':'未開放'}</small>${o&&chSt(i).includes(1)?'<u></u>':''}</button>`}).join('')}</div></div>
 <div class="sheet mp"><h2>${stName(sel,n)}</h2><div class="sgs" role="group" aria-label="關卡">${CNN.split('').map((c,i)=>`<button data-sn="${i+1}" class="${i+1===n?'on':''} ${i<stDone(sel)?'dn':''}" ${i+1>mx?'disabled':''} aria-pressed="${i+1===n}">${c}</button>`).join('')}</div>${msg?`<p class="ok" role="status">${msg}</p>`:''}
 <div class="srl"><p>${A.rule}</p>${stRules(n)}<p class="jade">${stAid(n)}</p></div>
 <div class="pil">${ico('_heal')}<p><b>續命丹</b>　帶 ${Math.min(SV.pill,cap)}／${cap}<small>倒下時自動服用，沒用到會留著</small></p><button data-pl ${SV.pill>=cap||SV.gold<pillPrice()?'disabled':''}>${SV.pill>=cap?'已帶滿':pillPrice()+' 靈石'}</button></div>
 <div class="chs">${CH3.map(([n,d],i)=>`<button data-h="${i}" class="s${ch[i]}" ${ch[i]===1?'':'disabled'}>${ico('_chest')}<b>${ch[i]===1?'點我開啟':n}</b><small>${ch[i]===2?'已開啟':d}</small></button>`).join('')}</div>
 <p class="rec">推薦戰力 ${rc}　<span class="${pw>=rc?'upx':'dnx'}">你 ${pw}</span>　破關得 ${winTick(sel,n)+(n>stDone(sel)?firstTick(n):0)} 籤</p>${relicPrize(sel,n)?`<p class="rec gold">首次破關　<b>${relicPrize(sel,n)}</b></p>`:''}
 <div class="two"><button class="go alt" data-a="x">返回</button><button class="go" data-a="go">入畫</button></div></div>`);
 $('ov').onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()<lock)return;const d=b.dataset,y=$('ov').scrollTop,re=(i,m)=>{mapView(i,m);$('ov').scrollTop=y;lock=0};SFX.ui();
  if(d.m!==undefined){const i=+d.m;if(!areaOpen(i))return re(sel,`破了${AREAS[i-1].n}第五關，${AREAS[i].n}就會開啟。`);SV.area=i;save();return re(i)}
  if(d.sn){SV.area=sel;SV.sl[sel]=+d.sn;save();return re(sel)}if('pl'in d){if(buyPill(n))SFX.note(5);save();return re(sel)}
  if(d.h!==undefined)return openCh(sel,+d.h);if(d.a==='x')return closeOv();if(d.a==='go'){SV.area=sel;save();$('ov').onclick=null;enter()}}}
function openCh(a,i){if(chSt(a)[i]!==1)return;SV.chest[a][i]=2;const f=gainFb(),h=[];let st=i===1?60:0;if(f)h.push(fbTile(f));else st+=60;if(i===0){SV.gold+=120;h.push(gdTile(120))}else h.push(itTile(add(Object.keys(IC)[Math.random()*Object.keys(IC).length|0],i===1?3:4)));if(st){SV.stone+=st;h.push(stTile(st))}const tk=[2,3,5][i];SV.tick+=tk;h.push(tickTile(tk));save();SFX.rare();
 over(`<h2>${ico('_chest')}${CH3[i][0]}</h2><div class="loot">${h.join('')}</div>${f?`<p>${FB[f].n}（${CHARS[fbOwner(f)].n}）：${FB[f].d}</p>`:''}<button class="go" data-k>收下</button>`);$('ov').onclick=e=>{if(performance.now()>=lock&&e.target.closest('[data-k]'))mapView(a)}}
function gift2(){SV.gift2=1;SV.vein=20;SV.clr[0]=1;SV.sd[0]=Math.max(5,stDone(0));SV.fb=Object.keys(FB);joinUp();for(const c in CHARS)SV.fbOn[c]=CHARS[c].arts.slice(0,3).map(a=>a+'A');note=`寒潭、靈脈與 ${SV.fb.length} 件法器都打開了`}
function gift4(){const c=SV.ch;SV.star[c]=6;tidyStar();note=CHARS[c].n+'的六顆命星全亮了'}
function gift5(){for(const c in CHARS)if(!hasC(c))SV.chars.push(c);for(const k of LOOKS)if(!hasL(k))gainLook(k);note='四位角色與十六套造型都到手了'}
function gift6(){SV.sd=[10,10,10,10,10];SV.clr=[1,1,1,1,1];joinUp();relicBox();note='五十關都可以選了'}
