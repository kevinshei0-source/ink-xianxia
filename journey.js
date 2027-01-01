// 養成動線：淬鍊、離線靜修、每日功課、仙途目標、首頁「下一步」、戰力變化提示

// ---- 淬鍊：等級跟著部位走，換裝備不會掉 ----
const TMX=30,TCOST=l=>25+8*l,TSL=Object.keys(SLOT),tmOf=s=>SV.tm[s]||0,tmSum=()=>TSL.reduce((n,s)=>n+tmOf(s),0),
 TTX={weapon:l=>`所有傷害 +${l}%`,hat:l=>`氣血 +${l*3}`,robe:l=>`受到傷害 -${+(l*.4).toFixed(1)}%`,boot:l=>`移動速度 +${+(l*.3).toFixed(1)}%`},
 TBX={weapon:'會心率 +3%',hat:'每秒回血 +0.5',robe:'氣血 +15',boot:'撿取範圍 +15%'};
const tmLow=()=>TSL.filter(s=>tmOf(s)<TMX).sort((a,b)=>tmOf(a)-tmOf(b))[0],canTm=()=>{const s=tmLow();return !!s&&SV.gold>=TCOST(tmOf(s))};
function temper(s){const l=tmOf(s);if(l>=TMX||SV.gold<TCOST(l))return 0;SV.gold-=TCOST(l);SV.tm[s]=l+1;did('up');return 1}
function temperAll(){let n=0;while(canTm()&&temper(tmLow()))n++;return n}
const temperPane=()=>`<h3>淬鍊　<small>靈石 ${SV.gold}</small></h3><p class="tip">等級跟著部位走，換裝備也不會掉。每滿十級多一項好處。</p><div class="tms">${TSL.map(s=>{const l=tmOf(s),c=TCOST(l),mx=l>=TMX,t=byId(SV.on[s]);return `<button data-tm="${s}" ${mx||SV.gold<c?'disabled':''} aria-label="淬鍊${SLOT[s]}，目前 ${l} 級"><span class="tmi">${gico(t.k,t.q)}</span><span><b>${SLOT[s]}　${l} 級</b><small>${TTX[s](l)}</small><small class="jade">${mx?'已滿級':`${10-l%10} 級後：${TBX[s]}`}</small><i class="bar"><i style="width:${l%10*10}%"></i></i></span><em>${mx?'滿':c}</em></button>`}).join('')}</div><button class="go alt" data-x="tmall" ${canTm()?'':'disabled'}>${canTm()?'一鍵淬鍊（平均分配）':tmLow()?'靈石不夠了，再去斬妖':'四個部位都滿級了'}</button>`;

// ---- 離線靜修：最多累積十小時 ----
const clr=()=>SV.sd.reduce((a,b)=>a+(b||0),0),IDH=10,idRate=()=>8+2*clr(),
 idHr=()=>{const n=Date.now();if(!(SV.idle<=n))SV.idle=n;return Math.min(IDH,(n-SV.idle)/36e5)},
 idGet=()=>{const h=idHr();return{h,g:Math.floor(h*idRate()),s:Math.floor(h*1.5)}};
function idleView(got){const o=idGet(),f=o.h>=IDH,ok=o.g>0&&o.h>=1/6,hm=Math.floor(o.h)+' 小時 '+Math.floor(o.h%1*60)+' 分';
 over(`<div class="sheet"><div class="hd">${ico('vein')}<div><h2>靜修</h2><p>你不在的時候，角色也在吐納聚氣。</p></div></div>${got?`<p class="ok" role="status">${got}</p>`:''}
 <p class="ct"><b>${hm}</b>${f?'　已經滿了':''}</p><i class="bar big"><i style="width:${o.h/IDH*100}%"></i></i>
 <div class="loot">${gdTile(o.g)}${stTile(o.s)}</div><p class="tip">每小時 ${idRate()} 靈石，每多破一關就多 2。最多累積 ${IDH} 小時。</p>
 <div class="two"><button class="go alt" data-a="x">返回</button><button class="go" data-a="get" ${ok?'':'disabled'}>${ok?'收下':'再等一會'}</button></div></div>`);
 $('ov').onclick=e=>{if(e.target===$('ov'))return closeOv();const b=e.target.closest('button');if(!b||performance.now()<lock)return;if(b.dataset.a==='x')return closeOv();
  const r=idGet();if(!r.g)return;SV.gold+=r.g;SV.stone+=r.s;SV.idle=Date.now();SFX.rare();save();idleView(`收下 ${r.g} 靈石、${r.s} 洗練石`)}}

// ---- 每日功課：每天換新，漏掉一天沒有懲罰 ----
const DAY=[['run','打完兩局',2,3,40],['kill','斬妖 1500 隻',1500,3,40],['up','變強一次（淬鍊、打穴、合成或升階）',1,2,40]],DALL=[4,20],
 dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},
 dy=()=>{const k=dayKey();if(!SV.dy||SV.dy.d!==k)SV.dy={d:k,p:{},g:{}};return SV.dy};
function did(k,n=1){const d=dy();d.p[k]=(d.p[k]||0)+n}
const dOk=i=>{const d=dy();return !d.g[i]&&(d.p[DAY[i][0]]||0)>=DAY[i][2]},dAll=()=>{const d=dy();return !d.g.all&&DAY.every((_,i)=>d.g[i])};
// ---- 仙途：一路往上的長期目標 ----
const WAY=[['clr','破關',clr,[3,5,8,10,13,15,20,25,30,35,40,45,50],n=>`破 ${n} 個小關`],['kt','斬妖',()=>SV.kt||0,[3e3,1e4,3e4,6e4,1e5,2e5],n=>`總共斬妖 ${n}`],['tm','淬鍊',tmSum,[4,20,40,60,80,100,120],n=>`淬鍊合計 ${n} 級`],['vein','靈脈',()=>SV.vein,[4,8,12,16,20],n=>`打通 ${n} 個穴位`],['fb','法器',()=>SV.fb.length,[3,8,15,25],n=>`收集 ${n} 件法器`],['me','修行',()=>SV.me?SV.me.l:0,[3,9,18,27,36,45,54],n=>`自身修到第 ${n} 層`]],
 wayAt=k=>SV.way[k]||0,wNow=w=>w[3][wayAt(w[0])],wOk=w=>wNow(w)!==undefined&&w[2]()>=wNow(w),wPay=w=>[3+Math.min(5,wayAt(w[0])),60+40*wayAt(w[0])];
const taskDot=()=>SV.runs>0&&(DAY.some((_,i)=>dOk(i))||dAll()||WAY.some(wOk));
const tRow=(n,a,b,t,g,key,ok,dn)=>`<div class="tk ${dn?'dn':''}"><div><b>${n}</b><i class="bar"><i style="width:${Math.min(100,a/b*100)}%"></i></i><small>${Math.min(a,b)}／${b}　得 ${t} 籤${g?`、${g} 靈石`:''}</small></div><button data-k="${key}" ${ok?'':'disabled'}>${dn?'已領':ok?'領取':'進行中'}</button></div>`;
function taskView(msg=''){const d=dy(),any=taskDot();over(`<div class="sheet"><h2>功課</h2>${msg?`<p class="ok" role="status">${msg}</p>`:''}<h4>今日功課</h4>${DAY.map(([k,n,m,t,g],i)=>tRow(n,d.p[k]||0,m,t,g,'d'+i,dOk(i),d.g[i])).join('')}${tRow('三項都完成',DAY.filter((_,i)=>d.g[i]).length,3,DALL[0],0,'da',dAll(),d.g.all)}
 <p class="tip">每天零點換新。漏掉一天不會少任何東西。</p><h4>仙途目標</h4>${WAY.map((w,i)=>{const m=wNow(w);if(m===undefined)return `<div class="tk dn"><div><b>${w[1]}</b><small>全部完成</small></div></div>`;const[t,g]=wPay(w);return tRow(w[4](m),w[2](),m,t,g,'w'+i,wOk(w),0)}).join('')}
 <div class="two fin"><button class="go alt" data-a="x">返回</button><button class="go" data-k="*" ${any?'':'disabled'}>全部領取</button></div></div>`);
 $('ov').onclick=e=>{if(e.target===$('ov'))return closeOv();const b=e.target.closest('button');if(!b||performance.now()<lock)return;if(b.dataset.a)return closeOv();const k=b.dataset.k;let T=0,g=0,st=0;
  const day=i=>{if(!dOk(i))return;dy().g[i]=1;T+=DAY[i][3];g+=DAY[i][4]},all=()=>{if(dAll()){dy().g.all=1;T+=DALL[0];st+=DALL[1]}},way=w=>{if(!wOk(w))return 0;const[t,c]=wPay(w);SV.way[w[0]]=wayAt(w[0])+1;T+=t;g+=c;return 1};
  if(k==='*'){DAY.forEach((_,i)=>day(i));all();for(const w of WAY)while(way(w));}else if(k==='da')all();else if(k[0]==='d')day(+k[1]);else way(WAY[+k[1]]);
  if(!T)return;SV.tick+=T;SV.gold+=g;SV.stone+=st;SFX.rare();save();const y=$('ov').scrollTop;taskView(`得到 ${T} 籤${g?`、${g} 靈石`:''}${st?`、${st} 洗練石`:''}`);$('ov').scrollTop=y}}

// ---- 首頁「下一步」：挑現在最值得做的一件事，點了直接過去 ----
const toBag=p=>()=>{pg=p;ssel=null;$('bag').scrollTop=0;show('bag')},toSelf=p=>()=>{cv1='self';sf=p;$('cave').scrollTop=0;show('cave')},toCave=p=>()=>{cv1=p;$('cave').scrollTop=0;show('cave')};
function nextStep(){const a=SV.area,n=stCur(),rc=ST_REC[a][n-1],pw=statOf(eqOut()).pw;
 if(TSL.some(s=>bestOf(s)!==byId(SV.on[s])))return['行囊裡有更強的裝備','一鍵裝上',()=>{wearBest();SFX.rare();save();show('who')},'bag'];
 if(SV.sp>0&&starN(SV.ch)<6)return['有命星可以點亮','去點亮',toBag('star'),'bag'];
 if(canForge(SV.ch))return[`「${RL[SV.ch].n}」可以升階`,'去升階',toBag('relic'),'bag'];
 if(canClaim())return['山河圖有寶箱沒開','去開啟',()=>mapView([0,1,2,3,4].find(i=>chSt(i).includes(1))),'who'];
 if(taskDot())return['功課完成了，有獎勵','去領取',()=>taskView()];
 if(canPro())return[`可以晉升「${RKN[meR(SV.me)+1]}」了`,'去晉升',toSelf('pro'),'cave'];
 if(canLay())return['修為夠了，可以精進','去修行',toSelf('pro'),'cave'];
 if(ptFree()>0)return[`有 ${ptFree()} 點道點沒用`,'去悟道',toSelf('dao'),'cave'];
 if(canVein())return['靈石夠打通下一個穴位','去修煉',toCave('vein'),'cave'];
 if(idHr()>=8)return['靜修快滿了','去收下',()=>idleView()];
 if(SV.tick>9)return[`有 ${SV.tick} 支仙緣籤`,'去求籤',()=>{$('fate').scrollTop=0;show('fate')},'fate'];
 if(pw<rc&&canTm())return[`戰力還差 ${rc-pw}`,'去淬鍊',toBag('eq'),'bag'];
 if(SV.pill<1&&pw<rc*1.2&&SV.gold>=pillPrice())return['帶一顆續命丹更穩','去準備',()=>mapView()];
 if(canTm()&&SV.gold>=TCOST(tmOf(tmLow()))*4)return['靈石足夠，淬鍊一下','去淬鍊',toBag('eq'),'bag'];
 const w=WAY.filter(w=>wNow(w)!==undefined).sort((x,y)=>y[2]()/wNow(y)-x[2]()/wNow(x))[0];
 return w?[`目標：${w[4](wNow(w))}（${Math.min(w[2](),wNow(w))}）`,'看功課',()=>taskView()]:['所有目標都完成了','看功課',()=>taskView()]}
let NX=null;const nextBar=()=>{return `<button class="nxt" data-j="next"><i>下一步</i><span>${NX[0]}</span><b>${NX[1]} ›</b></button>`};
const sideBtns=()=>SV.runs>0?`${SV.me?`<button data-j="me"><i class="ic" style="background:url(img/${'jg'===meK()?'jg-f':'jb-f'}.webp) center/cover"></i><b>${esc(SV.me.n)}</b>${meDot()?'<u></u>':''}</button>`:''}<button data-j="task">${ico('scroll')}<b>功課</b>${taskDot()?'<u></u>':''}</button><button data-j="idle">${ico('vein')}<b>靜修</b>${idHr()>=8?'<u></u>':''}</button>`:'';
function goNext(k){if(k==='next')return NX&&NX[2]();if(k==='me')return toSelf('pro')();if(k==='task')return taskView();if(k==='idle')return idleView()}

// ---- 戰力變化：同一位角色的戰力一變就顯示差多少 ----
let PW0=null,pwT=0;function powTip(){const c=SV.ch,p=statOf(eqOut()).pw,o=PW0;PW0={c,p};if(!o||o.c!==c||o.p===p||mode==='play')return;const d=p-o.p,e=$('pwt');e.innerHTML=`<small>戰力</small><b>${p}</b><i>${d>0?'+':'−'}${Math.abs(d)}</i>`;e.className='';void e.offsetWidth;e.className='on'+(d<0?' dn':'');clearTimeout(pwT);pwT=setTimeout(()=>e.className='',1900)}

// 結算時記錄；舊存檔補上新欄位，先送兩小時靜修
function journeyEnd(g){did('run');did('kill',g.kills);SV.kt=(SV.kt||0)+g.kills}
function journeySave(){SV.tm=SV.tm||{};SV.way=SV.way||{};if(!SV.idle)SV.idle=Date.now()-(SV.runs>0?72e5:0);if(!SV.kt)SV.kt=(SV.best||0)}
function veinAll(){let n=0;while(canVein()){SV.gold-=VCOST(SV.vein);SV.vein++;n++}if(n)did('up');return n}
function gift8(){SV.gold+=5000;SV.idle=Date.now()-36e6;note='拿到 5000 靈石，靜修也滿了'}
