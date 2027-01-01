// 命星與劫數。命星：每位角色六顆，依序點亮，每顆改變打法；劫數：破關後的難度階梯
const CN='一二三四五六';
const STAR={
 qing:[['踏雪留痕','御劍乘風衝過的路會結霜，妖怪踩到會變慢並受傷。'],['見血封喉','暴擊斬妖會縮短絕招的等待時間。'],['自擇悟性','每局開始時，從三門專屬法術中自己挑一門先學會。'],['碎冰追魂','變慢或結冰的妖怪死後，會飛出一把飛劍追擊下一隻。'],['劍意貫頂','每當有招式化形，絕招立刻充滿，天上再落下一把巨劍。'],['萬劍歸來','御劍乘風結束後，沿路升起十二把飛劍，一起追斬妖怪。']],
 mo:[['符隨咒落','定身咒結束時，最近的八隻妖怪各被一張靈符炸傷。'],['一筆三符','每斬 20 隻妖引爆的靈符，從一張變成三張。'],['自擇悟性','每局開始時，從三門專屬法術中自己挑一門先學會。'],['困獸連環','被困住的妖怪死後，會把旁邊的妖怪也困住。'],['破境定乾坤','每次境界突破，都會免費放出一次定身咒。'],['畫中歲月','定身咒期間，所有招式的出招速度加倍。']],
 li:[['餘音繞樑','五行輪轉放出後，隔一秒會再震一次。'],['護命鈴','氣血低於三成五時，自動放出一次五行輪轉。每 45 秒最多一次。'],['自擇悟性','每局開始時，從三門專屬法術中自己挑一門先學會。'],['靈鳥和鳴','法術每放出十次，就飛出三隻靈鳥追擊妖怪。'],['五行圓滿','學滿四門法術時，還沒到五星的法術全部升一星。每局一次。'],['萬法齊發','施放五行輪轉時，已學會的招式會接連再放一次。']],
 yan:[['收刀八方','醉舞狂沙結束時，朝八個方向各飛出一道刀芒。'],['酒壯人膽','醉意過半時受到致命傷不會倒下，改為耗光醉意並回復三成氣血。每局一次。'],['自擇悟性','每局開始時，從三門專屬法術中自己挑一門先學會。'],['以酒養傷','醉意滿盈時，斬妖會回復氣血。'],['不醉不歸','醉舞狂沙期間，每斬一隻妖就多舞一下，最多延長三秒。'],['醉裡回風','醉意滿盈時，每次用武器出招，都會再補一圈迴身刀。']]};
// 星圖的形狀，每人不同。單位是百分比
const SHAPE={qing:[[14,62],[28,44],[42,55],[56,32],[72,42],[86,17]],mo:[[16,24],[36,17],[52,33],[35,54],[58,65],[84,54]],li:[[50,15],[24,31],[36,58],[64,58],[76,31],[50,40]],yan:[[13,30],[31,20],[49,28],[62,46],[81,37],[74,65]]};
const two=g=>Object.keys(g.own).filter(k=>g.own[k]>5).length>1;
// 角色挑戰：每人三個，一個保證點亮一顆。第三欄回傳 [目前, 目標]
const TRIAL={
 qing:[['一局內，用暴擊斬妖 900 隻',g=>[g.ck,900]],['一次御劍乘風斬妖 15 隻',g=>[g.ukm,15]],['破關時，有兩門招式化形',(g,w)=>[w&&two(g)?1:0,1]]],
 mo:[['一局內，斬殺 300 隻被困住的妖怪',g=>[g.hk,300]],['一次定身咒期間斬妖 40 隻',g=>[g.ukm,40]],['結成三才大陣，並且破關',(g,w)=>[w&&g.arrN?1:0,1]]],
 li:[['一局內，把四門法術都練到三星',g=>[g.C.arts.filter(k=>g.own[k]>2).length,4]],['一次五行輪轉斬妖 30 隻',g=>[g.ukm,30]],['不靠「神魂歸位」破關',(g,w)=>[w&&g.rev===g.rev0?1:0,1]]],
 yan:[['一局內，醉意滿盈累計 150 秒',g=>[g.dkT|0,150]],['一次醉舞狂沙斬妖 60 隻',g=>[g.ukm,60]],['斬嶽刀化形，並且破關',(g,w)=>[w&&g.own.blade>5?1:0,1]]]};
const TRIB=['原本的難度。','精怪成雙出現，多的那隻沒有寶箱。','妖王會不時多放一圈妖彈。','精怪死後會炸出一圈妖彈，別站太近。','妖怪跑得更快。','天劫之前，墨蛟會再來一次。'];
const st=n=>G.sn>=n;
function starInit(g,M){g.sn=M.star||0;g.tb=M.trib||0;g.A0={...g.A0,m:g.A0.m*(1+.25*g.tb),dm:g.A0.dm*(1+.1*g.tb)};Object.assign(g,{ck:0,hk:0,uk:0,ukm:0,ukT:0,dkT:0,arrN:0,cc:0,sT:{},spx:0,rev0:g.rev,bxT:6})}
// 開局自選：佩戴法器或突破相關的法術優先放進來
function firstPick(g){const a=[...g.want],b=g.C.arts.filter(k=>!a.includes(k));while(a.length<3)a.push(b.splice(Math.random()*b.length|0,1)[0]);return a.slice(0,3)}
function takeFirst(id){const g=G;g.own[id]=1;g.pk=null;calc();g.hp=g.hpMax}
const gap=(k,s)=>{const g=G,n=g.time||0;if(g.sT[k]>n)return 0;g.sT[k]=n+s;return 1};
function starKill(e){const g=G,c=g.ch,held=e.ho>0||g.frz>0;if(g.kc)g.ck++;if(held)g.hk++;if(g.ukT>(g.time||0)||g.spin>0){g.uk++;g.ukm=Math.max(g.ukm,g.uk)}
 if(g.tb>2&&e.k==='elite'){const o=rnd(TAU);for(let i=0;i<10;i++)shotE(e.x,e.y,o+i*TAU/10,88,9)}
 if(c==='qing'){if(st(2)&&g.kc&&gap(2,.25))g.charge=Math.min(g.cm,g.charge+.008);
  if(st(4)&&(e.ho>0||e.sl>0)&&gap(4,.22)){const q=closest(1,e.x,e.y,280)[0];if(q)chase({x:e.x,y:e.y-12,a:rnd(TAU),v:470,d:16+g.lv*1.4,pc:1,hm:q,r:11,L:2,t:1.3})}}
 if(c==='mo'&&st(4)&&held&&gap(4,.3)){g.fx.push({k:'ring',x:e.x,y:e.y,r:74,t:.35,T:.35,n:0});near(e.x,e.y,74,z=>{if(!z.boss)z.ho=Math.max(z.ho||0,.6)})}
 if(c==='yan'){if(st(4)&&g.dk>=.95&&gap(4,.2))heal(.5);if(st(5)&&g.spin>0&&g.spx<3){g.spin+=.05;g.spx+=.05}}}
// 絕招剛放出時
function starUlt(){const g=G,c=g.ch,q=g.lv;g.uk=0;g.spx=0;g.ukT=(g.time||0)+{qing:.9,mo:3,li:.6,yan:3}[c];
 if(c==='qing'&&st(6)){const x=g.x,y=g.y;later(.5,()=>{SFX.cut();for(let i=0;i<12;i++){const u=i/11,e=closest(12)[i%Math.max(1,Math.min(12,g.foes.length))];chase({x:lerp(x,g.x,u),y:lerp(y,g.y,u)-26,a:-Math.PI/2+(i%2?.5:-.5),v:460,d:22+q*2,pc:2,hm:e,r:14,L:5,t:1.8})}})}
 if(c==='yan')g.spE=1}
function starBind(){const g=G;if(st(1))later(3,()=>closest(8).forEach((e,i)=>later(i*.04,()=>talisAt(e.x,e.y,56*g.S.area,46+g.lv*4,{L:3}))))}
function starLi(){const g=G,q=g.lv;if(st(1))later(1.1,()=>{g.fx.push({k:'ring',x:g.x,y:g.y,r:230,t:.5,T:.5,n:2});SFX.wave();near(g.x,g.y,230,e=>hit(e,50+q*5,{raw:1,kb:60}))});
 if(st(6)){let i=0;for(const k in g.own)if(!PASS[k])g.T[k]=.15+i++*.14}}
function starCast(id,w){const g=G;if(w<=.5)return;if(g.ch==='li'&&id!==g.wp&&++g.cc%10===0&&st(4)){const q=closest(3);if(q.length)for(let i=0;i<3;i++)chase({x:g.x,y:g.y-40,a:-Math.PI/2+(i-1)*.8,v:320,d:20+g.lv*1.8,pc:4,hm:q[i%q.length],L:4,t:2.2})}
 if(g.ch==='yan'&&id===g.wp&&st(6)&&g.dk>=.95)slash(0,104*g.S.area,Math.PI,18+g.lv*1.3,.14,-1,3)}
function starGain(o){const g=G;if(o.evo&&g.ch==='qing'&&st(5)){g.charge=g.cm;later(.4,()=>{const e=closest(1)[0];if(e)giant(e.x,e.y,'劍',105*g.S.area,110+g.lv*3)})}
 if(g.ch==='li'&&st(5)&&!g.s5&&g.C.arts.filter(k=>g.own[k]).length>3){g.s5=1;for(const k of g.C.arts)if(g.own[k]&&g.own[k]<5)g.own[k]++;later(2.1,()=>ban('五行圓滿','未滿五星的法術各升一星','sm'))}}
// 護命：受傷之後呼叫。回傳 1 代表擋下致命傷
function starHurt(){const g=G;if(g.ch==='li'&&st(2)&&g.hp>0&&g.hp<g.hpMax*.35&&gap(2,45)){g.inv=1.5;ban('護命鈴','','sm');liUlt(g)}
 if(g.ch==='yan'&&st(2)&&g.hp<=0&&g.dk>.5&&!g.s2){g.s2=1;g.dk=0;g.dkb=0;g.hp=g.hpMax*.3;g.inv=2;ban('酒壯人膽','耗光醉意，逃過一劫','sm');near(g.x,g.y,150,e=>hit(e,40,{raw:1,kb:80}));return 1}return 0}
function starStep(dt){const g=G;if(g.dk>=.95)g.dkT+=dt;
 if(g.dash>0&&g.ch==='qing'&&st(1)&&(g.rmT=(g.rmT||0)-dt)<=0){g.rmT=.055;g.pools.push({k:'rime',sm:1,x:g.x,y:g.y+6,r:38*g.S.area,t:3.2,d:8+g.lv*.6,tk:.1,L:3})}
 if(g.spE&&g.spin<=0&&g.ch==='yan'){g.spE=0;if(st(1)){SFX.slash();for(let i=0;i<8;i++)shoot({k:'moon',x:g.x,y:g.y-15,a:i*TAU/8,v:330,d:24+g.lv*2,pc:99,r:24,t:1.1,L:4})}}
 if(g.tb>1&&g.boss&&!g.boss.sub&&!g.won&&g.frz<=0&&(g.bxT-=dt)<=0){g.bxT=6.5;const e=g.boss,o=rnd(TAU);for(let i=0;i<10;i++)shotE(e.x,e.y,o+i*TAU/10,84,9)}}

// ---- 介面 ----
const starN=c=>SV.star[c]||0,starRoom=()=>Object.keys(CHARS).reduce((s,c)=>s+6-starN(c),0)-SV.sp,tribMax=a=>SV.clr[a]?Math.min(5,(SV.tw[a]||0)+1):0,tribOf=a=>Math.min(SV.tl[a]||0,tribMax(a));
// 命星全滿後，多出來的星引換成玉片
function tidyStar(){const r=starRoom();if(r<0){SV.sp+=r;SV.shard-=r*DUP.char}}
function light(c){if(starN(c)>5)return 0;SV.star[c]=starN(c)+1;return SV.star[c]}
// 結算挑戰：回傳說明文字
function trialEnd(g,win){const c=g.ch,d=SV.trial[c]||(SV.trial[c]=[0,0,0]),o=[];TRIAL[c].forEach(([n,f],i)=>{const[a,b]=f(g,win);if(d[i]||a<b)return;d[i]=1;const k=light(c);if(k)o.push(`完成挑戰「${n}」，點亮第${CN[k-1]}顆命星「${STAR[c][k-1][0]}」。`);else{SV.shard+=DUP.char;o.push(`完成挑戰「${n}」，命星已滿，改得 ${DUP.char} 玉片。`)}});tidyStar();return o}
const starBtn=c=>`<button class="stb" data-st="${c}" aria-label="${CHARS[c].n}的命星，已點亮 ${starN(c)} 顆">命星<b>${starN(c)}</b>／6</button>`;
function starSheet(c,sel,msg=''){const n=starN(c),L=STAR[c],P=SHAPE[c],own=hasC(c),s=sel??Math.min(n,5),d=SV.trial[c]||[],pt=a=>a.map(p=>p.join(',')).join(' ');
 over(`<div class="sheet str"><h2>${CHARS[c].n}的命星</h2><div class="sky"><svg viewBox="0 0 100 78" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pt(P)}"/><polyline class="b" points="${pt(P.slice(0,n))}"/></svg>${P.map(([x,y],i)=>`<button data-i="${i}" class="${i<n?'on':''} ${i===s?'sel':''}" style="left:${x}%;top:${y/.78}%" aria-label="第${CN[i]}顆 ${L[i][0]}，${i<n?'已點亮':'未點亮'}"><i></i><b>${CN[i]}</b></button>`).join('')}</div>
 <div class="std"><p><b class="${s<n?'gold':''}">${CN[s]}　${L[s][0]}</b><em>${s<n?'已點亮':s===n?'下一顆':'未點亮'}</em></p><p>${L[s][1]}</p></div>${msg?`<p class="ok" role="status">${msg}</p>`:''}
 ${n>5?'<p class="ok">六顆命星全數點亮。</p>':own?`<button class="go" data-a="sp" ${SV.sp?'':'disabled'}>${SV.sp?`點亮（星引 ${SV.sp} 枚）`:'還沒有星引'}</button>`:`<p class="tip">${CHARS[c].n}還沒入門，入門後才能點亮。</p>`}
 <div class="trs"><p class="tip">完成挑戰，各保證點亮一顆：</p>${TRIAL[c].map(([t],i)=>`<p class="${d[i]?'dn':''}"><i>${d[i]?'✓':''}</i>${t}</p>`).join('')}<p class="tip">星引：四位角色都入門後，仙緣的大獎會變成星引，也能用玉片換。可以點在任何一位身上。</p></div>
 ${own&&!SV.gift4[c]&&n<6?'<button class="go alt" data-a="gift">試玩專用：六星全亮、劫數全開</button>':''}<button class="go alt" data-a="x">關閉</button></div>`);
 $('ov').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||performance.now()<lock)return;const a=b.dataset.a,y=$('ov').scrollTop;if(b.dataset.i){SFX.ui();starSheet(c,+b.dataset.i);return $('ov').scrollTop=y}
  if(a==='x')return closeOv();if(a==='sp'&&SV.sp){SV.sp--;const k=light(c);tidyStar();save();SFX.up();return starSheet(c,k-1,`點亮了「${L[k-1][0]}」`)}
  if(a==='gift'){SV.gift4[c]=1;SV.star[c]=6;for(const i of[0,1]){SV.clr[i]=1;SV.tw[i]=Math.max(SV.tw[i]||0,4)}joinUp();tidyStar();save();SFX.up();starSheet(c,5,'六顆全亮，兩張地圖的五重劫數都開了')}}}
// 山河圖下方的劫數列
const tribRow=a=>{const m=tribMax(a),n=tribOf(a);return SV.clr[a]?`<div class="tbs" role="group" aria-label="劫數">${TRIB.map((_,i)=>`<button data-tb="${i}" class="${i===n?'on':''}" ${i>m?'disabled':''} aria-pressed="${i===n}">${i?CN[i-1]+'重':'無劫'}</button>`).join('')}</div><p class="tbt">${n?`<b>第${CN[n-1]}重</b>　${TRIB[n]}${n>1?'前面幾重的規則也在。':''}妖怪更強，破關多得 ${n} 籤${n>(SV.tw[a]||0)?'，第一次再多 5 籤':''}。`:'選一重劫數，妖怪更難纏，仙緣籤更多。'}</p>`:''};
function pickFirst(){const g=G;mode='pick';over(`<h2>自擇悟性</h2><p>挑一門法術，開局就學會。</p>${g.pk.map((id,i)=>card({id},i)).join('')}`);$('ov').onclick=e=>{const b=e.target.closest('[data-i]');if(!b||performance.now()<lock)return;const id=g.pk[+b.dataset.i];takeFirst(id);warmArt(id);SFX.note(7);resume()}}
