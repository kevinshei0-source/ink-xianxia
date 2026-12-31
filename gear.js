// 裝備：背包、合成、洗練、圖鑑與圖示
// 圖示：img/ 裡的拼圖，記錄在哪一張、第幾格
const SPR={qing:['s4',0],mo:['s4',1],li:['s4',2],_gold:['s4',3],_stone:['s4',4],ice:['s4',5],soul:['s4',6],roll:['s4',7],_chest:['s4',8],_heal:['s3',8],split:['s2',0],phx:['s2',3],pqing:['s1',0],pmo:['s1',2],pli:['s2',5]};
['sword','blade','brush','flute','wheel','aura','thunder','fire','beam'].forEach((k,i)=>{SPR[k]=['s1',i];SPR[k+'+']=['s2',i]});
['frost','rain','tiger','prison','wave','vine','rock'].forEach((k,i)=>{SPR[k]=['s5',i];SPR[k+'+']=['s6',i]});
['cd','dur','hp','atk','count','area','speed','pick'].forEach((k,i)=>SPR[k]=['s3',i]);
const spr=(f,i,c,r)=>`<i class="ic" style="background-image:url(img/${f}.webp);background-size:${c*100}% ${r*100}%;background-position:${i%c/(c-1)*100}% ${(i/c|0)/(r-1)*100}%"></i>`;
const ico=(k,evo)=>{const[f,i]=SPR[evo?k+'+':k];return spr(f,i,3,3)},gico=(k,q)=>spr('i-'+k,q,4,2);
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
const tile=(k,q,o={})=>`<${o.id!==undefined?`button data-g="${o.id}" aria-label="${QN[q]}${IC[k].n}${o.on?'，已裝備':''}"`:'span'} class="gt q${q} ${o.big?'big':''}"><span class="in">${gico(k,q)}</span><em>${QW[q]}</em>${o.on?'<u>裝</u>':''}${o.n>1?`<s>×${o.n}</s>`:''}${o.fx?'<b>神</b>':''}${o.up?'<i class="upa" title="比身上的強"></i>':''}</${o.id!==undefined?'button':'span'}>`;
const hasFx=it=>it.a.some(f=>AFX[f[0]].fx);
const rng=(k,q)=>afv(q,[k,0])+'～'+afv(q,[k,1]);
const afLine=(f,q)=>{const A=AFX[f[0]];return `<span class="af ${A.fx?'fx':''}">${A.fx?ico(A.g==='flute'?'phx':f[0]==='split'?'split':A.g):''}<span><b>${A.fx?'神通　':''}${A.n}${f[1]>=.95?'　極品':''}</b>${A.d(afv(q,f))}<small>範圍 ${rng(f[0],q)}</small></span></span>`};
const mainTx=(k,q)=>{const i=IC[k];return WEAPONS[k]?`${i.d}${q?`；傷害 +${Math.round(QM[q]*100)}%`:''}${q>1?`；${i.t}`:''}`:i.f(i.v[q])};
// 合成：凡～寶要三件同部位同品質，仙品以上只要兩件。每種武器至少留一把
const need2=q=>q<3?2:1,lastOne=it=>WEAPONS[it.k]&&SV.items.filter(x=>x.k===it.k).length<2;
const mats=(it,same)=>SV.items.filter(x=>x!==it&&x.q===it.q&&slotOf(x.k)===slotOf(it.k)&&(!same||x.k===it.k)&&!worn(x)&&(x.k===it.k||!lastOne(x))).sort((a,b)=>hasFx(a)-hasFx(b)||(b.k===it.k)-(a.k===it.k));
function pickMats(it,same){const out=[],left={};for(const x of mats(it,same)){if(out.length>=need2(it.q))break;if(WEAPONS[x.k]&&x.k!==it.k){left[x.k]=left[x.k]??SV.items.filter(z=>z.k===x.k).length;if(left[x.k]<2)continue;left[x.k]--}out.push(x)}return out.length>=need2(it.q)?out:null}
function fuse(it,m){SV.items=SV.items.filter(x=>!m.includes(x));it.q++;it.a=rollAf(it.q,it.k,it.a)}
function fuseAll(){let n=0;for(let q=0;q<3;q++)for(const k in IC)for(;;){const a=SV.items.filter(x=>x.k===k&&x.q===q);const it=a.find(worn)||a[0],m=it&&pickMats(it,1);if(!m)break;fuse(it,m);n++}return n}
function dropItem(win){const a=DROP[win?'win':'lose'],ks=Object.keys(IC),k=ks[Math.random()*ks.length|0];let s=Math.random()*a.reduce((x,y)=>x+y,0),q=0;for(;q<6;q++)if((s-=a[q])<0)break;return add(k,q)}
// ---- 裝備頁 ----
let flt='all',note='';
function bagPane(){const g=[],m={};for(const it of [...SV.items].sort((a,b)=>worn(b)-worn(a)||b.q-a.q||hasFx(b)-hasFx(a)||(a.k<b.k?-1:1))){if(flt!=='all'&&(flt==='weapon')!==!!WEAPONS[it.k])continue;const z=it.q<3&&!worn(it)?it.k+it.q:'#'+it.i;if(m[z])m[z].n++;else g.push(m[z]={it,n:1})}
 const eq=eqOut(),rq=eq.robe[1],S=statOf(eq);
 const slot=s=>{const t=byId(SV.on[s]);return `<div class="sl">${tile(t.k,t.q,{id:t.i,fx:hasFx(t)})}<strong>${SLOT[s]}</strong><span class="nm q${t.q}">${IC[t.k].n}</span><small>${shortTx(t)}</small></div>`};
 const af=[];for(const s in SLOT){const t=byId(SV.on[s]);for(const f of t.a)af.push({f,t,s})}af.sort((a,b)=>(AFX[b.f[0]].fx?1:0)-(AFX[a.f[0]].fx?1:0));
 return `<div class="doll"><canvas id="doll"></canvas><div class="lkn"><b>${CHARS[SV.ch].n}</b><small>${LOOK[SV.ch][LK(rq)||0]}</small><p>戰力 <b>${S.pw}</b></p></div><div class="col">${slot('weapon')}${slot('hat')}</div><div class="col r">${slot('robe')}${slot('boot')}</div></div>
 <div class="pick sm">${Object.entries(CHARS).map(([k,c])=>`<button data-c="${k}" class="${k===SV.ch?'on':''}">${c.n}</button>`).join('')}</div>
 <h3>面板</h3><div class="stat">${S.rows.map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>
 <h3>生效詞條　<small>${af.length} 條</small></h3>${af.length?`<div class="afs">${af.map(({f,t,s})=>`<div class="afr"><i class="src q${t.q}">${SLOT[s]}</i>${afLine(f,t.q)}</div>`).join('')}</div>`:'<p class="tip">目前沒有詞條。紫色以上的裝備才會帶詞條。</p>'}
 <h3>行囊</h3><p class="res">${ico('_stone')}洗練石 <b>${SV.stone}</b></p>${note?`<p class="ok" role="status">${note}</p>`:''}
 <div class="two"><button class="go alt" data-x="fuse">一鍵合成</button><button class="go alt" data-x="dex">看圖鑑</button></div>
 <div class="seg">${[['all','全部'],['weapon','武器'],['armor','防具']].map(([k,n])=>`<button data-f="${k}" class="${flt===k?'on':''}">${n}</button>`).join('')}</div>
 <div class="grid">${g.map(({it,n})=>tile(it.k,it.q,{id:it.i,n,on:worn(it),fx:hasFx(it),up:!worn(it)&&score(it)>score(byId(SV.on[slotOf(it.k)]))})).join('')}</div><p class="tip">點裝備看詳情。綠色箭頭代表比身上的強。外觀會跟著換：袍是衣裝、冠是頭後光環、靴是足跡。武器決定出招的樣子。防具的外觀不影響攻擊。</p>`}
// 戰力：單件分數＝品質底分＋詞條分（本命武器加成），只用來比較
const LOOK={qing:['霜降','寒塘鶴影','廣寒素娥'],mo:['青衫','夜渡幽燈','點睛墨龍'],li:['榴火','金魚戲蓮','鳳棲梧桐']},SCQ=[100,180,300,520,850,1300,2000];
const score=it=>Math.round(SCQ[it.q]*(CHARS[SV.ch].fav===it.k?1.15:1)+it.a.reduce((s,f)=>s+(AFX[f[0]].fx?150:70)*QX[it.q]*(.6+.4*f[1]),0));
const shortTx=t=>WEAPONS[t.k]?`傷害 +${Math.round(QM[t.q]*100)}%`:IC[t.k].f(IC[t.k].v[t.q]);
function statOf(eq){const o=G;newRun(SV.ch,eq,SV.cave);const g=G,S=g.S,p=v=>Math.round(v*100)+'%';G=o;
 return{pw:Object.keys(SLOT).reduce((s,k)=>s+score(byId(SV.on[k])),0),rows:[['氣血',g.hpMax],['攻擊',Math.round(100*S.atk*S.main)],['會心率',p(S.crit)],['會心傷害',p(S.cdm)],['減傷',p(1-S.dr)],['移動速度',Math.round(S.sp)],['出招間隔',p(S.cd)],['招式範圍',p(S.area)],['對妖王',p(S.boss)],['每秒回血',S.regen.toFixed(1)],['撿取範圍',Math.round(S.pick)],['修為',p(S.xp)]]}}
// 裝備詳情
function detail(id,msg=''){const it=byId(id);if(!it)return closeOv();const m=it.q<6?pickMats(it):null,on=worn(it),last=lastOne(it);let sure=0;
 over(`<div class="sheet"><div class="hd">${tile(it.k,it.q,{big:1})}<div><h2>${gname(it.k,it.q)}</h2><p>${mainTx(it.k,it.q)}</p>${CHARS[SV.ch].fav===it.k?'<p class="jade">本命武器，傷害再 +15%</p>':''}<p class="cmp">戰力 <b>${score(it)}</b>${on?'':(d=>`　<b class="${d>0?'upx':'dnx'}">${d>0?'▲ +'+d:d<0?'▼ '+d:'相同'}</b>`)(score(it)-score(byId(SV.on[slotOf(it.k)])))}</p></div></div>
 ${it.a.length?`<div class="afs">${it.a.map(f=>afLine(f,it.q)).join('')}</div>`:'<p class="tip">合成到紫色就會出現詞條。</p>'}${msg?`<p class="ok" role="status">${msg}</p>`:''}
 ${it.q<6?`<p class="tip">${m?`合成會用掉：${m.map(x=>QN[x.q]+IC[x.k].n+(hasFx(x)?'（有神通）':'')).join('、')}`:`升成${QW[it.q+1]}色還需要 ${need2(it.q)} 件同品質的${SLOT[slotOf(it.k)]}`}</p>`:''}
 <div class="two">${on?'<button class="go" disabled>已裝備</button>':'<button class="go" data-a="on">裝備</button>'}${it.q>2?`<button class="go" data-a="re">洗練</button>`:''}${it.q<6?`<button class="go alt" data-a="up" ${m?'':'disabled'}>合成升${QW[it.q+1]}</button>`:''}<button class="go alt" data-a="br" ${on||last?'disabled':''}>${last&&!on?'最後一把':`分解得 ${STONE[it.q]} 石`}</button></div><button class="go alt" data-a="x">關閉</button></div>`);
 $('ov').onclick=e=>{const b=e.target.closest('button'),a=b&&b.dataset.a;if(e.target===$('ov'))return closeOv();if(!a||performance.now()<lock)return;
  if(a==='x')return closeOv();if(a==='re')return refine(id);
  if(a==='on'){SV.on[slotOf(it.k)]=it.i;SFX.rare();save();DOLL.f=1;return closeOv()}
  if(a==='up'){fuse(it,m);SFX.up();save();return detail(id,`合成成功，升為${QW[it.q]}色`)}
  if(a==='br'){if(it.q>2&&!sure){sure=1;b.textContent='再點一次確認分解';return}SV.items=SV.items.filter(x=>x!==it);SV.stone+=STONE[it.q];note=`分解完成，洗練石 +${STONE[it.q]}`;SFX.note(2);save();closeOv()}}}
function closeOv(){$('ov').onclick=null;$('ov').hidden=true;show(view);note=''}
// 洗練：鎖住想留的，其餘重抽；看過新詞條再決定換不換
function refine(id){const it=byId(id),lk=new Set();let nx=null;const cost=()=>RCOST[it.q]*(1+lk.size),W=!!WEAPONS[it.k];
 const paint=()=>{const c=cost(),free=it.a.length-lk.size;over(`<div class="sheet"><div class="hd">${tile(it.k,it.q,{big:1})}<div><h2>洗練</h2><p>${gname(it.k,it.q)}</p><p class="res">${ico('_stone')}洗練石 <b>${SV.stone}</b></p></div></div>
  <div class="afs">${it.a.map((f,i)=>`<div class="rw ${lk.has(i)?'lk':''}">${afLine(f,it.q)}${it.a.length>1&&!nx?`<button data-l="${i}" aria-pressed="${lk.has(i)}">${lk.has(i)?'已鎖':'鎖住'}</button>`:lk.has(i)?'<em>保留</em>':''}${nx&&!lk.has(i)?`<div class="nw"><i>新</i>${afLine(nx[i],it.q)}</div>`:''}</div>`).join('')}</div>
  ${nx?'<div class="two"><button class="go" data-a="yes">換成新的</button><button class="go alt" data-a="no">保留原本</button></div>':`<button class="go" data-a="go" ${SV.stone<c||!free?'disabled':''}>${SV.stone<c?`洗練石不夠（需要 ${c}）`:!free?'至少留一條不鎖':`洗練（花 ${c} 石）`}</button><button class="go alt" data-a="x">返回</button>`}
  <details><summary>可能洗出哪些詞條？</summary>${Object.keys(AFX).filter(k=>W?AFX[k].w||AFX[k].fx:AFX[k].a).map(k=>`<p>${AFX[k].fx?'<b>神通</b> ':''}${AFX[k].n}：${AFX[k].d(rng(k,it.q))}</p>`).join('')}</details></div>`);lock=performance.now()+120};paint();
 $('ov').onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()<lock)return;const d=b.dataset;
  if(d.l!==undefined){lk.has(+d.l)?lk.delete(+d.l):lk.add(+d.l);return paint()}
  if(d.a==='x')return detail(id);if(d.a==='yes'){it.a=nx;nx=null;SFX.note(7);save();return paint()}if(d.a==='no'){nx=null;return paint()}
  if(d.a==='go'){const c=cost();if(SV.stone<c||nx)return;SV.stone-=c;nx=rollAf(it.q,it.k,it.a.map((f,i)=>lk.has(i)?f:null));save();nx.some((f,i)=>!lk.has(i)&&AFX[f[0]].fx)?SFX.up():SFX.note(4);paint()}}}
// ---- 圖鑑 ----
let dex='gear';
function dexPane(){const seg=`<div class="seg">${[['gear','裝備'],['look','造型'],['fx','神通'],['art','招式']].map(([k,n])=>`<button data-d="${k}" class="${dex===k?'on':''}">${n}</button>`).join('')}</div>`;let h='';
 if(dex==='gear')h=`${SV.gift?'':`<div class="gift"><p>試玩專用：直接領一套彩色裝備與 300 洗練石，先看最高級長什麼樣。</p><button class="go" data-x="gift">領取</button></div>`}<p>由低到高：白、綠、藍、紫、紅、金、彩。紫色起有詞條，依序 1、2、3、4 條。</p>${Object.keys(IC).map(k=>`<h3>${IC[k].n}</h3><div class="row7">${QN.map((_,q)=>tile(k,q)).join('')}</div>`).join('')}`;
 if(dex==='look')h=`<p>袍的品質決定衣裝，戰鬥中也看得到。</p>${Object.keys(CHARS).map(k=>`<h3>${CHARS[k].n}</h3><div class="looks">${['','1','2'].map((l,i)=>`<figure><img loading="lazy" src="img/${k+l}.webp" alt="${CHARS[k].n}　${LOOK[k][i]}"><figcaption><b>${LOOK[k][i]}</b>${['白、綠、藍袍','紫、紅袍','金、彩袍'][i]}</figcaption></figure>`).join('')}</div>`).join('')}`;
 if(dex==='fx')h=`<p>神通是最好的詞條，只出現在紫色以上的武器，會改變攻擊特效。彩色武器至少有一條，每把最多兩條。</p>${Object.keys(AFX).filter(k=>AFX[k].fx).map(k=>`<div class="it">${ico({bolt:'thunder'}[k]||k)}<div><strong>${AFX[k].n}</strong><small>${AFX[k].d(rng(k,3))}</small><small>彩色武器：${rng(k,6)}%</small></div></div>`).join('')}`;
 if(dex==='art'){const one=(k,f)=>`<div class="it art"><div class="pr">${ico(k)}<span>→</span>${ico(k,1)}</div><div><strong>${f.n}</strong><small>${f.d}</small><small class="gold">化形「${f.evo}」：${f.ed}。需要五星＋${PASS[f.pair].n}</small><details><summary>每一星的變化</summary>${UP[k].map((u,i)=>`<p>${i+1} 星　${u}</p>`).join('')}</details></div></div>`;
  h=`<h3>武器招式</h3>${Object.entries(WEAPONS).map(a=>one(...a)).join('')}${Object.values(CHARS).map(c=>`<h3>${c.n}　專屬法術</h3><p>${c.way}。</p>${c.arts.map(k=>one(k,TREAS[k])).join('')}`).join('')}<h3>心法</h3>${Object.entries(PASS).map(([k,f])=>`<div class="it">${ico(k)}<div><strong>${f.n}</strong><small>${f.d}</small></div></div>`).join('')}<h3>絕招</h3>${Object.entries(CHARS).map(([k,c])=>`<div class="it">${ico(k)}<div><strong>${c.a}</strong>（${c.n}）<small>${c.ad}</small></div></div>`).join('')}`}
 return `<h2>圖鑑</h2>${seg}${h}`}
function gift(){if(SV.gift)return;SV.gift=1;SV.stone+=300;for(const k in IC){const it=add(k,6);if(!WEAPONS[k]||k===CHARS[SV.ch].fav)SV.on[slotOf(k)]=it.i}note='已領取並裝備：七件彩色裝備、300 洗練石'}
