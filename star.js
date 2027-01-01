// 命星與劫數。命星：每位角色六顆，依序點亮，每顆改變打法；劫數：破關後的難度階梯
const CN='一二三四五六';
const STAR={
 qing:[['踏雪留痕','御劍乘風會原路折返再衝一次，沿途結冰，把妖怪凍在原地。'],['見血封喉','暴擊率再 +20%。暴擊斬妖會讓絕招更快好。'],['自擇悟性','每局開始時，從三門專屬法術中自己挑一門，直接學到三星。'],['碎冰追魂','變慢或結冰的妖怪死後，飛出兩把飛劍追擊下一隻。'],['劍意貫頂','每 12 秒天上自動落下一把巨劍。每當有招式化形，絕招立刻充滿。'],['萬劍歸來','御劍乘風結束後，沿路升起二十四把飛劍，一起追斬妖怪。']],
 mo:[['符隨咒落','定身咒延長到 4.5 秒，結束時最近的十六隻妖怪一起被靈符炸傷。'],['一筆三符','每斬 12 隻妖就引爆三張靈符。原本是斬 20 隻引爆一張。'],['自擇悟性','每局開始時，從三門專屬法術中自己挑一門，直接學到三星。'],['困獸連環','被困住的妖怪死後，會把身旁一大圈妖怪也困住一秒多。'],['破境定乾坤','每 30 秒自動定身一次。境界突破時，免費放出完整的定身咒。'],['畫中歲月','定身咒期間，所有招式的出招速度變成三倍。']],
 li:[['餘音繞樑','五行輪轉放出後，再接連震兩次，一共三震。'],['護命鈴','氣血低於三成五時，自動放出五行輪轉並回復三成氣血。每 25 秒最多一次。'],['自擇悟性','每局開始時，從三門專屬法術中自己挑一門，直接學到三星。'],['靈鳥和鳴','法術每放出六次，就飛出五隻靈鳥追擊妖怪。'],['五行圓滿','法術與武器每次升級，直接升兩星。'],['萬法齊發','施放五行輪轉時，已學會的招式接連再放兩次，並且 6 秒內傷害 +30%。']],
 yan:[['收刀八方','醉舞狂沙結束時，朝四周連飛兩波刀芒，一共十六道。'],['酒壯人膽','醉意過半時受到致命傷不會倒下，改為耗光醉意並回復六成氣血。每局兩次。'],['自擇悟性','每局開始時，從三門專屬法術中自己挑一門，直接學到三星。'],['以酒養傷','醉意滿盈時，斬妖會快速回復氣血。'],['不醉不歸','醉舞狂沙期間，每斬一隻妖就多舞一下，最多延長六秒。'],['醉裡回風','醉意滿盈時，每次用武器出招，都會再補一大圈迴身刀。']]};
// 星圖的形狀，每人不同。單位是百分比
const SHAPE={qing:[[14,62],[28,44],[42,55],[56,32],[72,42],[86,17]],mo:[[16,24],[36,17],[52,33],[35,54],[58,65],[84,54]],li:[[50,15],[24,31],[36,58],[64,58],[76,31],[50,40]],yan:[[13,30],[31,20],[49,28],[62,46],[81,37],[74,65]]};
const two=g=>Object.keys(g.own).filter(k=>g.own[k]>5).length>1;
// 角色挑戰：每人三個，完成各得一份仙緣籤。第三欄回傳 [目前, 目標]
const TRIAL={
 qing:[['一局內，用暴擊斬妖 900 隻',g=>[g.ck,900]],['一次御劍乘風斬妖 15 隻',g=>[g.ukm,15]],['破關時，有兩門招式化形',(g,w)=>[w&&two(g)?1:0,1]]],
 mo:[['一局內，斬殺 300 隻被困住的妖怪',g=>[g.hk,300]],['一次定身咒期間斬妖 40 隻',g=>[g.ukm,40]],['結成三才大陣，並且破關',(g,w)=>[w&&g.arrN?1:0,1]]],
 li:[['一局內，把四門法術都練到三星',g=>[g.C.arts.filter(k=>g.own[k]>2).length,4]],['一次五行輪轉斬妖 30 隻',g=>[g.ukm,30]],['不靠「神魂歸位」破關',(g,w)=>[w&&g.rev===g.rev0?1:0,1]]],
 yan:[['一局內，醉意滿盈累計 150 秒',g=>[g.dkT|0,150]],['一次醉舞狂沙斬妖 60 隻',g=>[g.ukm,60]],['斬嶽刀化形，並且破關',(g,w)=>[w&&g.own.blade>5?1:0,1]]]};
const TRIB=['原本的難度。','精怪成雙出現，多的那隻沒有寶箱。','妖王會不時多放一圈妖彈。','精怪死後會炸出一圈妖彈，別站太近。','妖怪跑得更快。','天劫之前，墨蛟會再來一次。'];
const st=n=>G.sn>=n;
function starInit(g,M){g.sn=M.star||0;g.lt=M.lt||0;stageInit(g,M);Object.assign(g,{ck:0,hk:0,uk:0,ukm:0,ukT:0,dkT:0,arrN:0,cc:0,sT:{},spx:0,wpT:0,s2:0,a5:M.a5||8,rev0:g.rev,bxT:6})}
// 開局自選：佩戴法器或突破相關的法術優先放進來
function firstPick(g){const a=[...g.want],b=g.C.arts.filter(k=>!a.includes(k));while(a.length<3)a.push(b.splice(Math.random()*b.length|0,1)[0]);return a.slice(0,3)}
function takeFirst(id){const g=G;g.own[id]=3;g.pk=null;calc();g.hp=g.hpMax}
const gap=(k,s)=>{const g=G,n=g.time||0;if(g.sT[k]>n)return 0;g.sT[k]=n+s;return 1};
function starKill(e){const g=G,c=g.ch,held=e.ho>0||g.frz>0;if(g.kc)g.ck++;if(held)g.hk++;if(g.ukT>(g.time||0)||g.spin>0){g.uk++;g.ukm=Math.max(g.ukm,g.uk)}
 if(g.tb>2&&e.k==='elite'){const o=rnd(TAU);for(let i=0;i<10;i++)shotE(e.x,e.y,o+i*TAU/10,88,9)}
 if(c==='qing'){if(st(2)&&g.kc&&gap(2,.2))g.charge=Math.min(g.cm,g.charge+.02);
  if(st(4)&&(e.ho>0||e.sl>0)&&gap(4,.14)){const q=closest(2,e.x,e.y,300);for(let i=0;i<2&&q.length;i++)chase({x:e.x,y:e.y-12,a:rnd(TAU),v:470,d:24+g.lv*2,pc:2,hm:q[i%q.length],r:12,L:3,t:1.4})}}
 if(c==='mo'&&st(4)&&held&&gap(4,.18)){g.fx.push({k:'ring',x:e.x,y:e.y,r:125,t:.35,T:.35,n:0});near(e.x,e.y,125,z=>{if(!z.boss)z.ho=Math.max(z.ho||0,1.2)})}
 if(c==='yan'){if(st(4)&&g.dk>=.95&&gap(4,.12))heal(g.hpMax*.008);if(st(5)&&g.spin>0&&g.spx<6){g.spin+=.09;g.spx+=.09}}}
// 絕招剛放出時
function starUlt(){const g=G,c=g.ch,q=g.lv;if(g.lt>2)spirit();g.uk=0;g.spx=0;g.ukT=(g.time||0)+{qing:1.4,mo:st(1)?4.5:3,li:st(1)?2.2:.6,yan:3}[c];
 if(c==='qing'&&st(6)){const x=g.x,y=g.y;later(1,()=>{SFX.cut();for(let i=0;i<24;i++){const u=i/23,e=closest(24)[i%Math.max(1,Math.min(24,g.foes.length))];chase({x:lerp(x,g.x,u),y:lerp(y,g.y,u)-26,a:-Math.PI/2+(i%2?.5:-.5),v:460,d:34+q*3,pc:3,hm:e,r:14,L:5,t:1.8})}})}
 if(c==='qing'&&st(1))g.bk=1;if(c==='yan')g.spE=1}
// 絕品造型：絕招底下鋪出專屬意象，並重創四周
function spirit(){const g=G,i=['qing','mo','li','yan'].indexOf(g.ch),r=235;g.fx.push({k:'spirit',i,x:g.x,y:g.y,r,t:1.5,T:1.5});for(const s of[.25,.8])later(s,()=>near(g.x,g.y,r,e=>hit(e,55+g.lv*6,{raw:1,kb:20})))}
function starBind(){const g=G;if(st(1))later(4.4,()=>closest(16).forEach((e,i)=>later(i*.03,()=>talisAt(e.x,e.y,60*g.S.area,60+g.lv*6,{L:3}))))}
function starLi(){const g=G,q=g.lv;if(st(1))for(const s of[1,1.9])later(s,()=>{g.fx.push({k:'ring',x:g.x,y:g.y,r:230,t:.5,T:.5,n:2});SFX.wave();near(g.x,g.y,230,e=>hit(e,70+q*7,{raw:1,kb:45}))});
 if(st(6)){g.mbT=(g.time||0)+6;for(const s of[.1,1.4])later(s,()=>{let i=0;for(const k in g.own)if(!PASS[k])g.T[k]=.05+i++*.14})}}
function starCast(id,w){const g=G;if(w<=.5)return;if(g.ch==='li'&&id!==g.wp&&++g.cc%6===0&&st(4)){const q=closest(5);if(q.length)for(let i=0;i<5;i++)chase({x:g.x,y:g.y-40,a:-Math.PI/2+(i-2)*.6,v:320,d:28+g.lv*2.4,pc:4,hm:q[i%q.length],L:4,t:2.2})}
 if(g.ch==='yan'&&id===g.wp&&st(6)&&g.dk>=.95)slash(0,150*g.S.area,Math.PI,30+g.lv*2.2,.14,-1,3)}
function starGain(o){const g=G;if(o.evo&&g.ch==='qing'&&st(5)){g.charge=g.cm;later(.4,()=>{const e=closest(1)[0];if(e)giant(e.x,e.y,'劍',105*g.S.area,110+g.lv*3)})}}
// 護命：受傷之後呼叫。回傳 1 代表擋下致命傷
function starHurt(){const g=G;if(g.ch==='li'&&st(2)&&g.hp>0&&g.hp<g.hpMax*.35&&gap(2,25)){g.inv=1.5;heal(g.hpMax*.3);ban('護命鈴','','sm');liUlt(g)}
 if(g.ch==='yan'&&st(2)&&g.hp<=0&&g.dk>.5&&g.s2<2){g.s2++;g.dk=0;g.dkb=0;g.hp=g.hpMax*.6;g.inv=2;ban('酒壯人膽','耗光醉意，站了起來','sm');near(g.x,g.y,150,e=>hit(e,40,{raw:1,kb:80}));return 1}return 0}
function starStep(dt){const g=G;if(g.lt>2&&g.mv&&(g.wpT-=dt)<=0){g.wpT=.38;petal(g.x-g.ldx*12,g.y-14)}
 if(g.ch==='qing'){if(g.dash>0&&st(1))near(g.x,g.y,74,e=>{if(!e.boss)e.ho=Math.max(e.ho||0,1.3)});else if(g.bk&&!(g.dash>0)){g.bk=0;g.dash=.42;g.da+=Math.PI;g.dh=new Set();g.inv=Math.max(g.inv,1);SFX.cut()}
  if(st(5)&&!g.won&&(g.a5-=dt)<=0){const e=(g.boss&&!g.boss.sub&&g.boss)||closest(1)[0];if(e){g.a5=12;giant(e.x,e.y,'劍',115*g.S.area,130+g.lv*6)}}}
 if(g.ch==='mo'&&st(5)&&!g.won&&(g.a5-=dt)<=0&&g.frz<=0){g.a5=30;moUlt(g,1.5)}
if(g.dk>=.95)g.dkT+=dt;
 if(g.dash>0&&g.ch==='qing'&&st(1)&&(g.rmT=(g.rmT||0)-dt)<=0){g.rmT=.055;g.pools.push({k:'rime',sm:1,x:g.x,y:g.y+6,r:38*g.S.area,t:3.2,d:8+g.lv*.6,tk:.1,L:3})}
 if(g.spE&&g.spin<=0&&g.ch==='yan'){g.spE=0;if(st(1)){for(const w of[0,1])later(w*.32,()=>{SFX.slash();for(let i=0;i<8;i++)shoot({k:'moon',x:g.x,y:g.y-15,a:(i+w/2)*TAU/8,v:330,d:34+g.lv*3,pc:99,r:28,t:1.1,L:4})})}}
 if(g.tb>1&&g.boss&&!g.boss.sub&&!g.won&&g.frz<=0&&(g.bxT-=dt)<=0){g.bxT=6.5;const e=g.boss,o=rnd(TAU);for(let i=0;i<10;i++)shotE(e.x,e.y,o+i*TAU/10,84,9)}}

// ---- 介面 ----
const starN=c=>SV.star[c]||0,starRoom=()=>Object.keys(CHARS).reduce((s,c)=>s+6-starN(c),0)-SV.sp;
// 命星全滿後，多出來的星引換成玉片
function tidyStar(){const r=starRoom();if(r<0){SV.sp+=r;SV.shard-=r*DUP.star}}
function light(c){if(starN(c)>5)return 0;SV.star[c]=starN(c)+1;return SV.star[c]}
// 結算挑戰：每項第一次完成給仙緣籤，回傳說明文字
const TRT=8;
function trialEnd(g,win){const c=g.ch,d=SV.trial[c]||(SV.trial[c]=[0,0,0]),o=[];TRIAL[c].forEach(([n,f],i)=>{const[a,b]=f(g,win);if(d[i]||a<b)return;d[i]=1;SV.tick+=TRT;o.push(`完成挑戰「${n}」，得到 ${TRT} 籤。`)});return o}
const starBtn=c=>`<button class="stb" data-st="${c}" aria-label="${CHARS[c].n}的命星，已點亮 ${starN(c)} 顆">命星<b>${starN(c)}</b>／6</button>`;
// 命星頁：選中哪一顆記在 sel
let ssel=null;
function starBody(c){const n=starN(c),L=STAR[c],P=SHAPE[c],s=ssel??Math.min(n,5),d=SV.trial[c]||[],pt=a=>a.map(p=>p.join(',')).join(' ');
 return `${note?`<p class="ok" role="status">${note}</p>`:''}<div class="sky"><svg viewBox="0 0 100 78" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pt(P)}"/><polyline class="b" points="${pt(P.slice(0,n))}"/></svg>${P.map(([x,y],i)=>`<button data-si="${i}" class="${i<n?'on':''} ${i===s?'sel':''}" style="left:${x}%;top:${y/.78}%" aria-label="第${CN[i]}顆 ${L[i][0]}，${i<n?'已點亮':'未點亮'}"><i></i><b>${CN[i]}</b></button>`).join('')}</div>
 <div class="std"><p><b class="${s<n?'gold':''}">${CN[s]}　${L[s][0]}</b><em>${s<n?'已點亮':s===n?'下一顆':'未點亮'}</em></p><p>${L[s][1]}</p></div>
 <p class="stp">每顆另加 <b>全傷害 +20%、氣血 +8%</b>${n?`，目前共 +${n*20}%、+${n*8}%`:''}</p>
 ${n>5?'<p class="ok">六顆命星全數點亮。</p>':`<div class="two">${SV.sp?`<button class="go" data-x="spark">點亮（星引 ${SV.sp}）</button>`:''}<button class="go alt ${SV.sp?'':'wide'}" data-v="fate">去仙緣求命星</button></div>`}
 <h3>挑戰　<small>每項 ${TRT} 籤</small></h3><div class="trs">${TRIAL[c].map(([t],i)=>`<p class="${d[i]?'dn':''}"><i>${d[i]?'✓':''}</i>${t}</p>`).join('')}</div><p class="tip">命星很難得：每籤 ${ODDS.star}%，最多 ${PITY.star} 籤必得一顆。</p>`}
function pickFirst(){const g=G;mode='pick';over(`<h2>自擇悟性</h2><p>挑一門法術，開局就學會。</p>${g.pk.map((id,i)=>card({id},i)).join('')}`);$('ov').onclick=e=>{const b=e.target.closest('[data-i]');if(!b||performance.now()<lock)return;const id=g.pk[+b.dataset.i];takeFirst(id);warmArt(id);SFX.note(7);resume()}}
