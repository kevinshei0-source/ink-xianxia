// 遊戲核心：step(dt) 推進世界，draw() 畫出來
const cv=document.getElementById('cv'),cx=cv.getContext('2d');
const HH=82;const QS=[2.5,2,1.6,1.25,1];let QI=0;try{QI=clampQ(+localStorage.getItem("ink-q"))}catch{}function clampQ(v){return v>0&&v<QS.length?v|0:0}let Q=QS[QI],W=420,H=800,Z=1,DP=1,G=null;
const D2=(a,b,c,d)=>(a-c)**2+(b-d)**2,lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v;
const need=n=>Math.round(5+8.6*(n-1)+.27*(n-1)**2);
const info=id=>WEAPONS[id]||TREAS[id]||PASS[id];
function fit(){DP=Math.min(devicePixelRatio||1,Q);const w=innerWidth,h=innerHeight;cv.width=w*DP;cv.height=h*DP;Z=Math.max(w/ (w>h?900:420),h/1000);W=w/Z;H=h/Z}
addEventListener('resize',fit);fit();

// M 是局外養成：vein 靈脈格數、brk 突破選擇（1、2）、fb 佩戴的法器、area 第幾境
function newRun(ch,eq,M={}){
 if(M.la)eq={...eq,look:M.la};const C=CHARS[ch],[wp,wq]=eq.weapon,V={},F={},vn=M.vein||0,ar=M.area||0;for(let i=0;i<vn;i++)V[VEIN[i]]=(V[VEIN[i]]||0)+1;for(const k of M.fb||[])F[k]=1;const brk=V.brk?M.brk||0:0,want=[...new Set([...(M.fb||[]).map(fbArt),...(brk?BRK[ch][brk-1].a:[])])].filter(k=>C.arts.includes(k));
 G={ch,C,wp,wq,eq,V,F,brk,want,area:ar,A0:AREAS[ar],ai:AIB[ar],cm:V.twin?2:1,ward:V.ward?1:0,wardT:0,pil:new Map(),pls:[],chill:0,vk:0,t:0,x:0,y:0,face:1,dx:0,dy:0,ldx:1,ldy:0,mv:0,lv:1,xp:0,kills:0,own:{[wp]:1},T:{},hpMax:1,hp:1,inv:1.5,rev:1,charge:.5,frz:0,dash:0,
  foes:[],shots:[],eb:[],gems:[],items:[],fx:[],pools:[],haz:[],spl:[],txt:[],altars:[],arr:0,chests:[],spawnT:0,done:{},boss:null,realm:0,scn:[1,0,0,0,0],rolls:2+(V.roll||0),shake:0,pend:0,over:0,uid:1,wheel:0,slowmo:0,evoAt:0,ups:0,stop:0,pt:[],vx:0,vy:0,lx:0,ly:0,zm:0,cb:0,cbt:0,red:0,atk:0,lk:M.lk||ch,dk:0,spin:0};
 G.tm=M.tm||{};G.me=M.me||null;realmLoad(ar,0,M.lv);starInit(G,M);relicInit(G,M);if(G.sn>2)G.pk=firstPick(G);else if(V.art){const a=want.length?want:C.arts,k=a[Math.random()*a.length|0];G.own[k]=1;G.gift=k}
 meInit(G);calc();G.hp=G.hpMax;return G}
// 詞條數值：存的是 0～1 的好壞程度，升品質時數值會跟著變大
const afv=(q,[k,p])=>{const[a,b]=AFX[k].r;return Math.round((a+(b-a)*p)*QX[q])};
function sumAf(eq){const o={};for(const s in eq)if(eq[s]&&eq[s][2])for(const f of eq[s][2])o[f[0]]=(o[f[0]]||0)+afv(eq[s][1],f);return o}
function calc(){const g=G,tm=k=>g.tm[k]||0,tx=k=>tm(k)/10|0,A=g.A=sumAf(g.eq),z=k=>(A[k]||0)/100,p=k=>g.own[k]||0,cv=k=>g.V[k]||0,a=k=>g.eq[k]?ARMOR[k].v[g.eq[k][1]]:0,E=meS();
 g.S={atk:E.atk*(1+.01*tm('weapon'))*(1+.1*p('atk'))*(1+.03*cv('atk'))*(1+z('atk'))*(1+.2*g.sn)*(1+LPC[g.lt]/100),cd:E.cd*(1-.08*p('cd'))*(1-z('cd')),dur:1+.15*p('dur'),area:E.area*(1+.1*p('area'))*(1+z('area')),cnt:[0,1,1,2][p('count')],crit:.05+(g.ch==='qing'?st(2)?.4:.2:0)+z('crit')+.03*tx('weapon')+E.crit,cdm:(g.ch==='qing'?2.5:2)+z('cdmg')+E.cdm,boss:E.boss*(g.ch==='li'?1.3:1)*(1+z('boss')),xp:E.xp*(1+z('xp')),regen:(A.regen||0)/10+.5*tx('hat')+E.reg,
  sp:E.sp*(1+.003*tm('boot'))*g.C.sp*(1+.07*p('speed'))*(1+.03*cv('speed'))*(1+a('boot')/100)*(1+z('speed')),pick:E.pick*52*(1+.15*tx('boot'))*(1+.25*p('pick'))*(1+.15*cv('pick'))*(1+z('pick')),dr:E.dr*(1-.004*tm('robe'))*Math.max(.4,1-a('robe')/100-z('dr')),main:(1+QM[g.wq])*(g.C.fav===g.wp?1.15:1),tre:g.ch==='li'?.88+.05*g.C.arts.filter(p).length:1};
 const m=Math.round((g.C.hp+a('hat')+3*tm('hat')+15*tx('robe'))*(1+.12*p('hp'))*(1+.05*cv('hp'))*(1+z('hp'))*(1+.08*g.sn)*(1+LPC[g.lt]/100)*E.hp);if(m>g.hpMax)g.hp+=m-g.hpMax;g.hpMax=m}

// ---- 查詢附近妖怪 ----
let grid=new Map();const GC=64,key=(x,y)=>(x+5e4)*1e5+(y+5e4);
function regrid(){grid.clear();for(const e of G.foes){const k=key(Math.floor(e.x/GC),Math.floor(e.y/GC));let a=grid.get(k);if(!a)grid.set(k,a=[]);a.push(e)}}
function near(x,y,r,f){const R=r+34;for(let i=Math.floor((x-R)/GC);i<=Math.floor((x+R)/GC);i++)for(let j=Math.floor((y-R)/GC);j<=Math.floor((y+R)/GC);j++){const a=grid.get(key(i,j));if(a)for(const e of a)if(!e.dead&&!e.sub&&D2(x,y,e.x,e.y)<(r+e.r)**2)f(e)}}
const seen=e=>Math.abs(e.x-G.x)<W/2+10&&Math.abs(e.y-G.y)<H/2+10;
function closest(n=1,x=G.x,y=G.y,max=460){const a=[];for(const e of G.foes)if(!e.dead&&!e.sub){const d=D2(x,y,e.x,e.y);if(d<max*max)a.push([d,e])}a.sort((p,q)=>p[0]-q[0]);return a.slice(0,n).map(v=>v[1])}
const pickSeen=()=>{const a=G.foes.filter(e=>!e.dead&&!e.sub&&seen(e));return a[Math.random()*a.length|0]};

// ---- 傷害 ----
function hit(e,d,o={}){if(e.dead||e.sub)return;if(e.sh)d*=.25;const g=G,S=g.S;d*=S.atk*(o.main||o.rl?S.main:o.raw?1:S.tre);if(g.frz>0||(e.ho>0&&g.ch==='mo'))d*=1.3;const cr=Math.random()<S.crit;if(cr){d*=S.cdm;if(g.brk===2&&g.ch==='qing')shatter(e)}if(e.boss){d*=S.boss;if(g.ch==='yan'&&D2(e.x,e.y,g.x,g.y)<170**2)sip(.008)}d=realmHit(e,d);if(g.dk)d*=1+.4*g.dk;if(g.mbT>g.time)d*=1.3;d*=meHit(e);d*=rnd(.9,1.1);e.hp-=d;e.fl=.12;
 if(o.kb&&!e.boss){const a=o.a??Math.atan2(e.y-g.y,e.x-g.x),k=o.kb*10/(e.r>18?3:1);e.kx+=Math.cos(a)*k;e.ky+=Math.sin(a)*k}
 impact(e,o,cr);if(o.slow)e.sl=Math.max(e.sl||0,o.slow);
 numb(e,d,cr);g.rkb=o.rl?1:0;if(e.boss&&!o.rl)relicHit(e);if(o.main)proc(e);if(e.hp<=0&&!e.dead){g.kc=cr;kill(e);g.kc=0;if(o.main&&luck('soul',.22)){const q=G.lv;boom(e.x,e.y,74*S.area,34+q*3,{i:5});G.fx.push({k:'wisp',x:e.x,y:e.y,t:.6,T:.6})}}}
// 傷害數字：附近剛跳出的數字直接累加，不再疊成一團；高等級時少跳一點
function numb(e,d,cr){const g=G,x=e.x,y=e.y-e.r;for(const s of g.txt)if(s.t>s.T*.45&&Math.abs(s.x-x)<(e.boss?90:44)&&Math.abs(s.y-y)<(e.boss?70:24)){s.v+=Math.round(d);if(cr&&!s.cr){s.cr=1}return}if(g.txt.length<(g.lv>15?12:20)&&(cr||e.boss||Math.random()<.3))g.txt.push({x:x+rnd(-6,6),y,v:Math.round(d),t:cr?.8:.6,T:cr?.8:.6,cr})}
// 打擊感：火花、停頓、震動、墨點。只影響畫面與聲音，不影響數值
function impact(e,o,cr){const g=G,n=g.time||0;if(o.main||cr){if(!(g.spk>n)&&g.fx.length<90){g.spk=n+(cr?.02:.035)*(g.lv>15?2.5:1);g.fx.push({k:'spark',x:e.x+rnd(-7,7),y:e.y-6+rnd(-9,9),a:rnd(TAU),cr,t:cr?.24:.16,T:cr?.24:.16,L:g.own[g.wp]})}
  if(cr&&!(g.crT>n)){g.crT=n+.28;g.stop=Math.max(g.stop,.035);g.shake=Math.max(g.shake,2.5)}cr?SFX.crit():SFX.hit()}
 if(e.boss&&o.main&&!(g.bsT>n)){g.bsT=n+.2;ink(e.x,e.y,4,120)}}
// 醉意：在身邊斬妖就喝一口
function sip(v){const g=G;g.dk=Math.min(1,g.dk+v);if(g.dk>=1&&!g.dkb){g.dkb=1;ban('醉意滿盈','傷害 +40%，受傷 -30%','sm')}}
// 碎玉冰心：先凍慢，再碎冰
function shatter(e){const g=G,n=g.time||0;if(e.sl>0||e.ho>0){if(g.shT>n)return;g.shT=n+.16;e.sl=0;later(.03,()=>{burst(e.x,e.y,72*g.S.area,24+g.lv*2)})}else e.sl=1.8}
function burst(x,y,r,d,sl=1.2){G.fx.push({k:'ice',x,y,r,t:.5,T:.5});SFX.ice();near(x,y,r,z=>hit(z,d,{raw:1,slow:sl,kb:4}))}
function ink(x,y,n,v,col=INK,up=0){const P=G.pt;if(col===INK)col=tc(1)[0];n=Math.ceil(n*.35);for(let i=0;i<n&&P.length<60;i++){const a=rnd(TAU),q=rnd(.25,1)*v;P.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q*.7-up,r:rnd(1,2.6),t:rnd(.2,.4),T:.55,c:col})}}
function combo(){const g=G;g.cb++;g.cbt=1.1;if([50,100,200,300,500,800,1200].includes(g.cb)){g.cbm=g.cb;g.cbf=1.2;g.shake=Math.max(g.shake,4)}}
// 武器神通：每種有最短間隔，避免滿場同時觸發
function luck(k,gap){const g=G,v=g.A[k];if(!v)return 0;g.pg=g.pg||{};const n=g.time||0;if(g.pg[k]>n||Math.random()*100>=v)return 0;g.pg[k]=n+gap;return 1}
function proc(e){const g=G,q=g.lv;
 if(luck('bolt',.25))bolt(e,34+q*3,5);
 if(luck('fire',.45))g.pools.push({x:e.x,y:e.y,r:40*g.S.area,t:2.2,d:9+q*.7,tk:0,L:5});
 if(luck('ice',.35)){const r=80*g.S.area;g.fx.push({k:'ice',x:e.x,y:e.y,r,t:.6,T:.6});SFX.ice();near(e.x,e.y,r,z=>hit(z,20+q*2,{slow:2}))}}
function castFx(){const g=G,q=closest(3);if(!q.length)return;const n=g.lv;
 if(luck('split',.5))for(let i=0;i<3;i++)chase({x:g.x,y:g.y-34,a:-Math.PI/2+(i-1)*.8,v:470,d:22+n*2,pc:2,hm:q[i%q.length],r:14,L:5,cut:1,t:1.8});
 if(luck('phx',.7))for(let i=0;i<2;i++)shoot({k:'bird',x:g.x,y:g.y-40,a:-Math.PI/2+(i?.9:-.9),v:320,d:28+n*2.2,pc:5,r:18,hm:q[i%q.length],t:2.4,L:6})}
// 追擊招式跟著人走：青霜飛劍、書白靈符、赤璃靈鳥、燕歸塵刀芒
function chase(o){const k={qing:'sw',mo:'charm',li:'bird',yan:'moon'}[G.ch];shoot({...o,k,r:k==='moon'?17:k==='sw'?o.r:15,cut:k==='sw'?o.cut:0})}
const big0=e=>e.k==='elite'||e.boss;
// 造型專屬的飄落物：楓葉、鶴羽、桂月、竹葉、燈籠、龍墨、榴花、金魚、鳳羽
function petal(x,y,n=1,r=0){const g=G;if(window.BOT)return;for(let i=0;i<n&&(g.pc||0)<26;i++){const a=rnd(TAU);g.pc=(g.pc||0)+1;g.fx.push({k:'petal',x:x+Math.cos(a)*r,y:y+Math.sin(a)*r*.7,vx:Math.cos(a)*(n>1?rnd(40,120):rnd(14,40)),vy:Math.sin(a)*(n>1?rnd(20,70):12),a:rnd(TAU),w:rnd(-1.6,1.6),z:rnd(24,36),t:1.3,T:1.3,end:()=>g.pc--})}}
function kill(e,quiet){const g=G;if(e.dead)return;e.dead=1;if(quiet)return;g.kills++;realmKill(e);starKill(e);relicKill(e);meKill(e);if(e.br>0&&!(g.brT>g.time)){g.brT=g.time+.1;later(.05,()=>burst(e.x,e.y,66*g.S.area,22+g.lv*1.6))}if(e.vn>0)vined(e);if(g.ch==='yan'&&D2(e.x,e.y,g.x,g.y)<160**2)sip(.05);combo();if(big0(e)||Math.random()<.16)petal(e.x,e.y-10,big0(e)?7:1);gem(e.x,e.y,e.xp);SFX.kill();const big=e.k==='elite'||e.boss;
 if(!e.boss&&g.fx.length<110)g.fx.push({k:'die',i:e.k,s:FZ[e.k],x:e.x,y:e.y+e.r+4,f:g.x<e.x?-1:1,vx:e.kx*.5+(e.x-g.x)*.35,vy:e.ky*.4,t:.36,T:.36});
 ink(e.x,e.y,big?26:5,big?260:130);if(big){g.stop=Math.max(g.stop,.12);g.shake=Math.max(g.shake,9);g.fx.push({k:'boom',x:e.x,y:e.y,r:90,t:.5,T:.5,i:3});SFX.boom()}
 if(e.k==='lamp')g.area===1?frostpop(e):boom(e.x,e.y,58,is(5)?60+g.t*.6:26,{raw:1,i:4},1);
 if(e.k==='elite'&&g.lv0>3)g.items.push({x:e.x+22,y:e.y+10,k:'heal'});if(e.nc);else if(e.k==='elite'||e.boss)g.chests.push({x:e.x,y:e.y});else if(Math.random()<.011)g.items.push({x:e.x,y:e.y,k:['heal','heal','mag','bomb','ice'][Math.random()*5|0]});
 if(g.ch==='mo'&&g.kills%(st(2)?12:20)===0)for(const q of closest(st(2)?3:1))talisAt(q.x,q.y,60,34);
 if(e.boss){if(!e.touch)g.clean=1;g.boss=null;g.shake=12;for(const h of g.haz)h.dead=1;g.eb.length=0;if(e.boss>1){g.won=1.6;g.slowmo=1.6}else{ban('妖王伏誅','寶箱落地，靈氣大盛');for(let i=0;i<14;i++)gem(e.x+rnd(-60,60),e.y+rnd(-60,60),3)}}}
// 藤蔓纏死：生生不息會蔓延，長生果會結丹
function vined(e){const g=G;if(g.F.vineB&&++g.vk%8===0)g.items.push({x:e.x,y:e.y,k:'heal'});if(g.brk===2&&g.ch==='li'&&!(g.vnT>g.time)){g.vnT=g.time+.09;later(.12,()=>{const q=closest(1,e.x,e.y,150)[0];if(q)grab(q,Math.max(1,g.own.vine||0),1)})}}
function grab(e,L,tiny){const r=(26+4*Math.min(L,5))*G.S.area*(tiny?.85:1),d=[30,32,34,35,36,38][L-1];G.fx.push({k:'grow',x:e.x,y:e.y+e.r,r,L,t:.8,T:.8});near(e.x,e.y,r,z=>{z.ho=.7;z.vn=1.1;hit(z,d)});if(G.F.vineA)G.pools.push({k:'thorn',x:e.x,y:e.y+e.r*.6,r:r*.9,t:2.6,d:7+L,tk:.3,L})}
function frostpop(e){const g=G;g.fx.push({k:'ice',x:e.x,y:e.y,r:62,t:.5,T:.5});SFX.ice();near(e.x,e.y,62,z=>{if(z.k!=='lamp')hit(z,20,{raw:1,slow:1.5})});if(D2(e.x,e.y,g.x,g.y)<66*66){g.chill=1.4;hurt(12)}}
// ---- 寒潭：冰面與冰柱都由座標決定，走回頭路時還在原地 ----
const LQ=520,PQ=300,CC=new Map();
function lake(i,j){const k=i+','+j;let v=CC.get(k);if(v===undefined){const r=seeded((i*92837111^j*689287499)>>>0);r();r();v=r()<.62?{x:(i+.25+r()*.5)*LQ,y:(j+.25+r()*.5)*LQ,a:120+r()*85,b:78+r()*52,n:r()*3|0}:null;if(CC.size>400)CC.clear();CC.set(k,v)}return v}
const onIce=(x,y)=>inLake(x,y);
function pillars(){const g=G,o=[];for(let i=Math.floor((g.x-W/2-60)/PQ);i<=(g.x+W/2+60)/PQ;i++)for(let j=Math.floor((g.y-H/2-60)/PQ);j<=(g.y+H/2+120)/PQ;j++){const k=i+','+j;let p=g.pil.get(k);if(p===undefined){const r=seeded((i*48611^j*2750159)>>>0);r();r();p=r()<.4&&(i||j)?{id:'p'+k,x:(i+.15+r()*.7)*PQ,y:(j+.15+r()*.7)*PQ,hp:12,hm:12,fl:0}:null;if(p&&D2(p.x,p.y,0,0)<130**2)p=null;g.pil.set(k,p)}if(p&&p.hp>0)o.push(p)}g.pls=o}
function chip(p,n){if(p.hp<=0)return;p.hp-=n;p.fl=.12;if(p.hp<=0)crack(p)}
function crack(p){const g=G,d=50+g.t*.3;ink(p.x,p.y-20,16,230,BARC[g.area]);g.shake=Math.max(g.shake,6);if(g.area>4)sideCrack(p,d);else if(g.area>1)realmCrack(p,d);else{SFX.ice();g.fx.push({k:'nova',x:p.x,y:p.y,r:135,L:4,t:.55,T:.55});near(p.x,p.y,135,e=>{e.sh=0;e.shT=4;hit(e,e.boss?d*1.6:d,{raw:1,slow:2,kb:10});if(!e.boss)e.ho=1.7})}if(Math.random()<.14)g.items.push({x:p.x,y:p.y,k:['heal','mag','ice'][Math.random()*3|0]})}
const chipIn=(x,y,r,n)=>{for(const p of G.pls)if(D2(x,y,p.x,p.y)<(r+18)**2)chip(p,n)};
function gem(x,y,v){const g=G;if(g.gems.length>240){g.gems[Math.random()*240|0].v+=v;return}g.gems.push({x:x+rnd(-5,5),y:y+rnd(-5,5),v,b:g.time||0,ph:rnd(TAU)})}
function boom(x,y,r,d,o={},foe){chipIn(x,y,r,3);near(x,y,r,e=>{if(e.k!=='lamp'||!foe)hit(e,d,o)});G.fx.push({k:'boom',x,y,r,t:.42,T:.42,L:o.L,i:o.i,c:o.c});SFX.boom();if(r>60)G.shake=Math.max(G.shake,3);if(foe&&D2(x,y,G.x,G.y)<(r+8)**2)hurt(16)}
function talisAt(x,y,r,d,o={},f){SFX.tal();G.fx.push({k:'tal',x,y,t:.3,T:.3,sx:G.x,sy:G.y-50,L:o.L,end:()=>{boom(x,y,r,d,o);f&&f()}})}
function hurt(d){const g=G;if(g.inv>0||g.dash>0||g.won||g.over||meWard())return;if(g.V.ward&&g.ward){g.ward=0;g.wardT=20;g.inv=.8;SFX.tal();g.fx.push({k:'ring',x:g.x,y:g.y-20,r:80,t:.45,T:.45,n:3});return}
 if(g.boss)g.boss.touch=1;if(g.F.auraA&&g.own.aura){const r=(g.ar||80)*1.7;g.fx.push({k:'rune',x:g.x,y:g.y,r,t:.5,T:.5});near(g.x,g.y,r,e=>hit(e,46+g.lv*4,{kb:80}))}d*=(1+g.t/400)*g.S.dr;d*=g.A0.dm*(1-.3*g.dk)*meDr();g.hp-=d;g.inv=.65;g.shake=Math.max(g.shake,8);g.red=1;g.stop=Math.max(g.stop,.055);ink(g.x,g.y-30,8,150,'#c8372d');SFX.hurt();relicHurt();if(starHurt())return;
 if(g.hp<=0&&!saved()){g.hp=0;g.over=1;finish(false)}}

// ---- 出場 ----
function edge(m=36){const a=W/2+m,b=H/2+m,p=rnd(2*(W+H));return p<W?[G.x+rnd(-a,a),G.y-b]:p<2*W?[G.x+rnd(-a,a),G.y+b]:p<2*W+H?[G.x-a,G.y+rnd(-b,b)]:[G.x+a,G.y+rnd(-b,b)]}
function foe(k,x,y){const f=FOES[k];if(x===undefined)[x,y]=edge();const h=f.hp*(k==='ox'||k==='elite'?1:.67)*(1+G.t/60*.5+(G.t/60)**2*.23)*G.A0.m;const e={...f,k,x,y,hp:h,hm:h,id:G.uid++,ph:rnd(TAU),cd:rnd(1,3),kx:0,ky:0,b:G.time||0};if(G.tb>3)e.sp*=1.15;G.foes.push(e);return e}
function elite(){foe('elite');if(G.tb)foe('elite').nc=1}
function kindAt(t){const p=[['ghost',10],['fox',t>45?4:0],['crow',t>165?1.7:0],['ox',t>195?2.2:0],['lamp',has(5)?t>20?3.2:0:t>130?1.4:0]];let s=p.reduce((a,b)=>a+b[1],0)*Math.random();for(const[k,v]of p)if((s-=v)<0)return k;return'ghost'}
// 寒潭的狐改成狼群，一次來一小群
function arrive(k){if(G.area===3&&k==='fox')return cavalry(has(2)?7:5);if(G.ai===1&&k==='fox'){const[x,y]=edge(),n=has(2)?6:4;for(let i=0;i<n;i++)foe(k,x+rnd(-34,34),y+rnd(-34,34));return n}if(has(2)&&k==='fox'){const[x,y]=edge();for(let i=0;i<4;i++)foe(k,x+rnd(-34,34),y+rnd(-34,34));return 4}foe(k);return 1}
function curve(T,t){for(let i=1;i<T.length;i++)if(t<T[i][0]){const[a,b]=T[i-1],[c,d]=T[i];return lerp(b,d,(t-a)/(c-a))}return T.at(-1)[1]}
function once(k,t,f){if(!G.done[k]&&G.t>=t){G.done[k]=1;f()}}
function altars(){const g=G,a0=rnd(TAU);g.altars=[0,1,2].map(i=>({x:g.x+Math.cos(a0+i*TAU/3)*165,y:g.y+Math.sin(a0+i*TAU/3)*165,p:0,on:0,cd:0}));g.altT=42;g.arr=0;ban('陣眼現世','踏入圓陣即可築起陣塔，三塔成大陣')}
function events(){const g=G;
 once('tip',.3,()=>g.lv0>1?ban(g.A0.n+'　第'+CNN[g.lv0-1]+'關',stg(g.area,g.lv0).n+'：'+stg(g.area,g.lv0).d):g.area?ban(g.A0.n,g.A0.rule):ban('斬妖開局','拖曳走位，輕點放絕招'));if(g.gift)once('gift',3.4,()=>ban('先天悟性','靈脈加成：開局多學會「'+TREAS[g.gift].n+'」','sm'));
 once('e1',60,()=>{elite();ban(ELN[g.area]+'現身','擊敗可得寶箱')});once('w1',114,()=>ban('妖潮將至','','warn'));once('a1',118,altars);
 once('b1',150,()=>spawnBoss(1));once('e2',185,elite);once('e3',222,elite);if(g.tb>4)once('b3',228,()=>{if(!g.boss){spawnBoss(1);g.boss.nc=1}});once('w2',234,()=>ban('妖潮再起','','warn'));once('a2',238,altars);once('e4',270,()=>{elite();elite()});
 once('b2',RUN,()=>{for(const e of g.foes)if(!e.boss)kill(e,1);spawnBoss(FINAL[g.area])})}
function spawnBoss(n){const g=G,b=n>3?{...BOSSX[n],xp:0}:n===1?{hp:2100,sp:66,dm:18,r:30,xp:30}:n===3?{hp:9000,sp:88,dm:20,r:34,xp:0}:{hp:9500,sp:74,dm:20,r:24,xp:0};b.hp*=g.A0.m**.84*(n>1&&g.lv0>9?1.4:1);if(!g.area&&g.lv0<2){g.hp=g.hpMax;if(n>1)b.hp*=.65}
 if(g.boss)kill(g.boss,1);const e={...b,k:'boss',boss:n,x:g.x,y:g.y-H/2-20,hm:b.hp,id:g.uid++,ph:0,cd:2.5,st:0,life:0,seg:[],kx:0,ky:0};if(n===1)for(let i=0;i<13;i++)e.seg.push({x:e.x,y:e.y-i*18});g.foes.push(e);g.boss=e;const na=n!==1&&BOSSA[g.area];n>3?ban(na||b.t,g.area===7?'引他撞上花樹，會露出破綻':b.s,'warn'):ban(na?'妖王　'+na:n===1?'妖王　墨蛟':n===3?'妖王　冰鯉':'天劫　心魔',n===1?'朱砂紅處，速速避開':n===3?'潭影游來時，快離開紅圈':'斬去心魔，即可飛升','warn');SFX.boss();meAid()}
const warnC=(x,y,r,d,dm)=>G.haz.push({k:'c',x,y,r,t:d,T:d,dm}),warnL=(x,y,a,l,w,d,dm)=>G.haz.push({k:'l',x,y,a,l,w,t:d,T:d,dm});
function shotE(x,y,a,s,dm){G.eb.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:6,dm})}
// 冰鯉：潛到腳下躍出、五路冰刺、連續甩尾衝撞
function koiAI(e,dt){const g=G,rage=e.life>55;e.life+=dt;if(rage&&!e.rg){e.rg=1;ban('冰鯉狂怒','','warn')}const a=Math.atan2(g.y-e.y,g.x-e.x);
 if(e.sub){e.sub-=dt;if(e.sub>.95){const v=300*dt,d=Math.hypot(g.x-e.x,g.y-e.y);if(d>v){e.x+=Math.cos(a)*v;e.y+=Math.sin(a)*v;e.fa=a}}else if(!e.lk){e.lk=1;warnC(e.x,e.y,92,.92,24)}
  if(e.sub<=0){e.sub=0;e.lk=0;e.leap=.55;g.shake=Math.max(g.shake,9);SFX.boom();g.fx.push({k:'nova',x:e.x,y:e.y,r:110,L:3,t:.5,T:.5});for(const p of g.pls)if(D2(p.x,p.y,e.x,e.y)<110**2)chip(p,99);const n=rage?18:12,o=rnd(TAU);for(let i=0;i<n;i++)shotE(e.x,e.y,o+i*TAU/n,rage?135:108,10)}return}
 if(e.leap>0)e.leap-=dt;
 if(e.dashT>0){e.dashT-=dt;e.x+=Math.cos(e.da)*480*dt;e.y+=Math.sin(e.da)*480*dt;e.fa=e.da;for(const p of g.pls)if(D2(p.x,p.y,e.x,e.y)<52**2){chip(p,99);e.dashT=0;e.stun=2.2;ban('冰鯉撞暈','趁現在','sm')}if(e.dashT<=0&&!e.stun&&--e.dn>0)aimDash(e)}
 else if(e.st>0){e.st-=dt;if(e.st<=0)e.dashT=.6}
 else if(e.stun>0){e.stun-=dt;if(e.stun<=0)e.stun=0}
 else{e.cd-=dt*(rage?1.7:1);const q=a+Math.sin(e.life*2)*.9;e.fa=q;if(D2(e.x,e.y,g.x,g.y)>60**2){e.x+=Math.cos(q)*e.sp*dt;e.y+=Math.sin(q)*e.sp*dt}
  if(e.cd<=0){e.mv=(e.mv||0)+1;const m=e.mv%3;if(m===1){e.sub=2.3;e.cd=2.6;SFX.wave();ink(e.x,e.y,14,190,'#5d7d96')}
   else if(m===2){const o=a;for(let i=0;i<5;i++)for(let j=1;j<7;j++){const b=o+i*TAU/5;warnC(e.x+Math.cos(b)*j*58,e.y+Math.sin(b)*j*58,30,.7+j*.13,16)}e.cd=2.9}
   else{e.dn=rage?3:2;aimDash(e);e.cd=2.4}}}}
function aimDash(e){const a=Math.atan2(G.y-e.y,G.x-e.x);e.da=a;e.st=.7;warnL(e.x,e.y,a,330,60,.7,0)}
function bossAI(e,dt){if(e.boss===3)return koiAI(e,dt);if(e.boss>3)return bigAI(e,dt);const g=G,rage=e.boss===2&&e.life>60;e.life+=dt;if(rage&&!e.rg){e.rg=1;ban('心魔狂暴','','warn')}
 if(e.dashT>0){e.dashT-=dt;e.x+=Math.cos(e.da)*470*dt;e.y+=Math.sin(e.da)*470*dt;if(e.dashT<=0)e.st=0}
 else if(e.st>0){e.st-=dt;if(e.st<=0)e.dashT=.62}
 else{e.cd-=dt*(rage?1.9:1);const a=Math.atan2(g.y-e.y,g.x-e.x),q=e.boss===1?Math.sin(e.life*2.4)*.7:0,far=D2(e.x,e.y,g.x,g.y)>70**2;if(far||e.boss===1){e.x+=Math.cos(a+q)*e.sp*dt;e.y+=Math.sin(a+q)*e.sp*dt}
  if(e.cd<=0){e.mv=(e.mv||0)+1;const m=e.mv%3;
   if(m===1){e.da=a;e.st=.85;e.cd=2.6;warnL(e.x,e.y,a,320,e.r*1.7,.85,0)}
   else if(m===2){const n=e.boss===1?12:18,o=rnd(TAU);for(let i=0;i<n;i++)shotE(e.x,e.y,o+i*TAU/n,rage?125:92,10);e.cd=2.7}
   else{const n=e.boss===1?3:6;for(let i=0;i<n;i++)warnC(g.x+(i?rnd(-140,140):0),g.y+(i?rnd(-170,170):0),44,1+i*.13,18);e.cd=2.8}}}
 if(e.boss===1){let p=e;for(const s of e.seg){const a=Math.atan2(s.y-p.y,s.x-p.x);if(D2(s.x,s.y,p.x,p.y)>17*17){s.x=p.x+Math.cos(a)*17;s.y=p.y+Math.sin(a)*17}p=s}}}

// ---- 招式 ----
function shoot(o){G.shots.push({t:1.6,r:9,pc:0,hs:new Set(),...o})}
const CAST={
 sword(L){const n=L>5?10+G.S.cnt:L+G.S.cnt+(G.wq>1),q=closest(n);if(!q.length)return .15;for(let i=0;i<n;i++){const e=q[i%q.length],a=L>5?i*TAU/n+G.time:Math.atan2(e.y-G.y+26,e.x-G.x)+(i>=q.length?rnd(-.3,.3):0);shoot({k:'sw',x:G.x,y:G.y-30,a,v:L>4?500:440,d:L>5?33:[20,19,18,18,19][L-1],pc:L>5?4:L>3?1:0,hm:L>5?e:null,main:1,r:9+L,L,cut:L>2})}
  if(L>5){G.gs=(G.gs||0)+1;if(G.gs%3===0){const e=q[0];giant(e.x,e.y,'劍',95*G.S.area,95)}}SFX.cut();return .78},
 blade(L){const e=closest(1)[0];if(!e||D2(e.x,e.y,G.x,G.y)>210**2)return .12;const a=Math.atan2(e.y-G.y,e.x-G.x),r=(78+8*Math.min(L,5))*G.S.area*(G.wq>1?1.2:1);
  if(L>5){slash(a,r*1.1,Math.PI,30,0,1,L);slash(a+Math.PI,r*1.25,Math.PI,30,.14,-1,L)}else{const n=L>4?3:L>2?2:1,d=[23,28,18,19,16][L-1];for(let i=0;i<n;i++)slash(a+(i===2?0:0),r*(1+i*.08),L>1?1.3:1,d,i*.12,i%2?-1:1,L)}
  const m=L>5?5:L>3?1:0;for(let i=0;i<m;i++)shoot({k:'moon',x:G.x,y:G.y-15,a:a+(i-(m-1)/2)*.3,v:340,d:L>5?28:L>4?28:18,pc:99,r:L>4?28:20,main:1,t:1.1,L});if(L>4)G.shake=Math.max(G.shake,3);return 1/(1+.1*G.S.cnt)},
 brush(L){const n=(L>5?5:[1,1,2,2,3][L-1])+G.S.cnt,r=(50+7*Math.min(L,5))*G.S.area*(G.wq>1?1.2:1);let any=0;for(let i=0;i<n;i++){const e=pickSeen();if(!e)break;any=1;const d=27+8*L;talisAt(e.x,e.y,r,L>3?d*.72:d,{main:1,L},()=>{if(L>3)later(.17,()=>boom(e.x,e.y,r*1.2,d*.34,{main:1,L}))});if(L>5&&i<3)G.pools.push({x:e.x,y:e.y,r:40*G.S.area,t:2.5,d:9,tk:0,ink:1})}
  if(L>5&&any){const e=closest(1)[0];if(e)giant(e.x,e.y,'敕',105*G.S.area,60)}return any?1.05:.15},
 flute(L){if(!closest(1,G.x,G.y,250).length)return .15;const r=(100+13*Math.min(L,5))*G.S.area*(L>5?1.3:1),n=(L>5?3:[1,2,2,3,3][L-1])+(G.S.cnt>1),b=L>5?6:[0,0,1,2,3][L-1],q=closest(b||1),d=(9.4+3.4*L)*[1,.6,.55,.42,.42,.8][L-1];for(let i=0;i<n;i++)G.fx.push({k:'wave',x:G.x,y:G.y-15,r:r*(1+i*.05),t:.55+i*.15,T:.55,d,L,hs:new Set(),sl:G.wq>1?2.2:1.3});
  for(let i=0;i<b;i++)shoot({k:'bird',x:G.x,y:G.y-40,a:-Math.PI/2+(i-(b-1)/2)*.7,v:300,d:L>5?26:15,pc:L>5?4:2,r:15,hm:q[i%q.length],main:1,t:2,L});SFX.wave();return 1.4},
 thunder(L){const n=(L>5?6:[1,2,2,3,4][L-1])+G.S.cnt;if(!pickSeen())return .3;for(let i=0;i<n;i++)later(i*.075,()=>{const e=pickSeen();if(!e)return;const td=[30,31,42,44,47,62][L-1];bolt(e,td,L);if(G.F.thunderB)G.pools.push({k:'volt',x:e.x,y:e.y,r:42*G.S.area,t:2.6,d:7+L*1.5,tk:.2,L});if(G.F.thunderA)for(const q of closest(4,e.x,e.y,150).filter(z=>z!==e).slice(0,2)){G.fx.push({k:'arcs',x:e.x,y:e.y,x2:q.x,y2:q.y,t:.24,T:.24,L});hit(q,td*.6)}if(L>5){let p=e;for(let j=0;j<3;j++){const q=closest(5,p.x,p.y,130).filter(z=>z!==p)[j];if(q){G.fx.push({k:'arcs',x:p.x,y:p.y,x2:q.x,y2:q.y,t:.24,T:.24,L});hit(q,40);p=q}}}});return 2.2},
 fire(L){const n=L>5?4:[1,1,2,2,3][L-1],q=closest(9);if(!q.length)return .3;SFX.fire();for(let i=0;i<n;i++){const e=q[Math.random()*q.length|0],x=e.x+(i?rnd(-60,60):0),y=e.y+(i?rnd(-60,60):0),r=(34+5*Math.min(L,5))*G.S.area;G.fx.push({k:'meteor',x,y,t:.34+i*.12,T:.34,L,end:()=>{G.pools.push({fr:1,x,y,r,t:3*G.S.dur,d:[8,10,10,12,12,17][L-1],tk:0,L});if(L>3)boom(x,y,r*1.15,14+3*L,{L})}})}return 2.8},
 beam(L){const a=Math.atan2(G.ldy,G.ldx),as=L>5?[0,-.24,.24,Math.PI,Math.PI-.24,Math.PI+.24]:[[0],[0],[-.13,.13],[-.24,0,.24],[-.44,-.22,0,.22,.44]][L-1];SFX.cut();for(const q of as)shoot({k:'beam',x:G.x,y:G.y-22,a:a+q,v:430,d:(19+6.5*L)*[1,1,1,.8,.62,1.05][L-1],pc:99,r:(14+2.6*L)*G.S.area,t:G.F.beamA?.75:1.1,L,lay:G.F.beamB?'rime':0,end:G.F.beamA?s=>shoot({...s,hs:new Set(),a:s.a+Math.PI,t:.95,end:null}):null});return 1.6},
 // 青霜：冰與劍
 frost(L){const n=[1,1,2,2,3,3][L-1],r=(70+8*Math.min(L,5))*G.S.area,d=[32,38,31,33,29,40][L-1];for(let i=0;i<n;i++)later(i*.2,()=>nova(G.x,G.y-8,r*(1+i*.32),d,L));if(L>5)for(let i=0;i<3;i++)later(.3+i*.14,()=>{const e=pickSeen();if(e)nova(e.x,e.y,80*G.S.area,40,L)});return 3},
 rain(L){const n=[4,6,8,10,14,20][L-1]+G.S.cnt*2,m=L>2?2:1,q=[];for(let i=0;i<m;i++){const e=pickSeen();if(e)q.push([e.x,e.y])}if(!q.length)return .3;const RA=G.F.rainA,ro=rnd(TAU);let back=0;SFX.cut();const r=(23+2*Math.min(L,5))*G.S.area,d=[29,29,28,26,24,31][L-1]*(RA?1.5:1);
  for(let i=0;i<n;i++){const[a,b]=q[i%q.length],w=34+n*2.2,ra=ro+i*TAU/n,rr=(58+(i%2)*40)*G.S.area,x=RA?G.x+Math.cos(ra)*rr:a+rnd(-w,w),y=RA?G.y+Math.sin(ra)*rr*.8:b+rnd(-w,w)*.8;G.fx.push({k:'fall',x,y,L,t:.28+i*.045,T:.28,end:()=>{near(x,y,r,e=>hit(e,d,{kb:5}));G.fx.push({k:'stuck',x,y,L,t:.45,T:.45});if(L>3)G.fx.push({k:'ring',x,y,r:r*1.5,t:.3,T:.3,n:tier(L)});if(G.F.rainB&&back++<8)later(.42,()=>{const e=closest(1,x,y,280)[0];if(e)shoot({k:'sw',x,y:y-24,a:-Math.PI/2,v:430,d:d*.7,pc:1,hm:e,r:12,L,t:1.5})})}})}
  if(L>5)later(.9,()=>giant(...q[0],'劍',100*G.S.area,90));return 2.6},
 // 墨書白：畫中獸與墨牢
 tiger(L){const n=[1,1,2,2,3,2][L-1]+(G.S.cnt>1),q=closest(n);if(!q.length)return .3;SFX.slash();const d=[36,45,38,31,30,33][L-1],r=(20+3*Math.min(L,5))*G.S.area;
  for(let i=0;i<n;i++){const e=q[i%q.length],a=Math.atan2(e.y-G.y+16,e.x-G.x)+(i>=q.length?.7*(i%2?1:-1):0),o={k:'beast',x:G.x,y:G.y-16,a,v:270,d,pc:99,r,kb:14,t:1.15,L,lay:G.F.tigerA?'ink':0};
   if(L>5)Object.assign(o,{t:3.2,hm:e,rh:.5,v:300,r:30*G.S.area,a:a+(i?1:-1)});else if(L>3)o.end=s=>shoot({...o,hs:new Set(),x:s.x,y:s.y,a:a+Math.PI,end:null,back:1});shoot(o)}return L>5?3.4:2.6},
 prison(L){const n=[1,1,2,2,3,1][L-1],r=(L>5?125:44+6*L)*G.S.area;let k=0;for(let i=0;i<n;i++){const e=pickSeen();if(!e)break;k=1;const x=e.x,y=e.y;jail(x,y,r,2.4*G.S.dur,[11,12,11,11,11,17][L-1],L)}if(k)SFX.tal();return k?3.5:.3},
 // 赤璃：水、木、土（火沿用丹火）
 wave(L){const a=Math.atan2(G.ldy,G.ldx),P=Math.PI,as=[[0],[0],[0,P],[0,P],[0,P/2,P,-P/2],[0,1,2,3,4,5].map(i=>i*P/3)][L-1],d=[35,38,31,26,27,32][L-1],go=k=>{for(const q of as)tide(a+q,d*k,L)};SFX.wave();go(1);if(L===4||L>5)later(.4,()=>go(.6));return 2.5},
 vine(L){const n=[2,3,4,5,7,5][L-1]+G.S.cnt,q=closest(n);if(!q.length)return .3;SFX.fire();q.forEach((e,i)=>later(i*.05,()=>{grab(e,L);if(L>3)heal(.5)}));
  if(L>5)G.pools.push({k:'tree',x:q[0].x,y:q[0].y,r:125*G.S.area,t:4.6*G.S.dur,d:16,tk:0,L});return L>5?5:2.7},
 rock(L){const n=[1,1,1,2,3,6][L-1]+(L<6&&G.S.cnt>1),q=closest(n);if(!q.length)return .3;SFX.fire();const d=[33,42,38,36,34,36][L-1],r=(17+3*Math.min(L,5))*G.S.area;
  for(let i=0;i<n;i++){const e=q[i%q.length],a=L>5?i*TAU/n:Math.atan2(e.y-G.y,e.x-G.x)+(i>=q.length?rnd(-.6,.6):0);shoot({k:'rock',x:G.x,y:G.y-8,a,v:200,d,pc:99,r,kb:24,t:1.35,L,gr:G.F.rockA,end:s=>{if(L>2)boom(s.x,s.y,s.r*1.9,d*.5,{L,c:'earth'});if(G.F.rockB){const R=r*3.6;G.fx.push({k:'ring',x:s.x,y:s.y,r:R,t:.45,T:.45,n:tier(L),c:'earth'});G.shake=Math.max(G.shake,4);near(s.x,s.y,R,e=>{if(!e.boss)e.ho=1.3;hit(e,10)})}}})}
  if(L>5)giant(q[0].x,q[0].y,'山',120*G.S.area,110);return L>5?3.4:2.9},
 // 燕歸塵：火、葫蘆、殘影、鐵索
 breath(L){const e=closest(1)[0],r=(112+12*Math.min(L,5))*G.S.area;if(!e||D2(e.x,e.y,G.x,G.y)>(r+50)**2)return .15;const a=Math.atan2(e.y-G.y+14,e.x-G.x),d=[13,15,16,17,18,30][L-1];SFX.fire();
  if(L>5)G.fx.push({k:'drake',a,r:96*G.S.area,d,L,t:1.9,T:1.9,n:0});else for(const q of L>4?[a,a+Math.PI]:[a]){G.fx.push({k:'cone',a:q,r,h:L>2?.62:.5,d,L,t:.6,T:.6,n:0});if(L>3||G.F.breathB)for(const s of G.F.breathB?[.42,.78]:[.7])later(.25,()=>G.pools.push({fr:1,x:G.x+Math.cos(q)*r*s,y:G.y+Math.sin(q)*r*s,r:(24+2*L)*G.S.area,t:(G.F.breathB?3:1.8)*G.S.dur,d:7+L,tk:.1,L}))}
  if(L>5&&G.F.breathB)for(let i=0;i<5;i++){const q=a+i*TAU/5;G.pools.push({fr:1,x:G.x+Math.cos(q)*100,y:G.y+Math.sin(q)*100,r:36*G.S.area,t:3*G.S.dur,d:13,tk:.1,L:5})}
  if(G.F.breathA){const q=closest(3);for(let i=0;i<3;i++)shoot({k:'bird',c:'fire',x:G.x,y:G.y-34,a:a+(i-1)*.7,v:310,d:15+4*L,pc:3,r:15,hm:q[i%q.length],t:1.9,L:Math.min(L,5)})}return L>5?3.2:2.3},
 gourd(L){const n=L>5?1:L>3?2:1,q=[];for(let i=0;i<n;i++){let b=null,bn=-1;for(let j=0;j<4;j++){const e=pickSeen();if(!e)break;let k=0;near(e.x,e.y,90,()=>k++);if(k>bn&&!q.some(z=>D2(z.x,z.y,e.x,e.y)<90**2)){bn=k;b=e}}if(b)q.push(b)}if(!q.length)return .3;SFX.slash();for(const e of q)toss(e.x,e.y,L);return L>5?4.4:3.5},
 shade(L){const n=[1,1,2,2,3,7][L-1]+(L<6&&G.S.cnt>1),q=closest(L>5?1:n,G.x,G.y,300);if(!q.length)return .3;SFX.slash();const d=[36,44,38,38,42,50][L-1];
  for(let i=0;i<n;i++){if(L>5){const a=i*TAU/n+G.wheel+G.time;later(i*.035,()=>shadow(q[0].x+Math.cos(a)*135,q[0].y+Math.sin(a)*135,a+Math.PI,d,L))}else{const e=q[i%q.length],a=Math.atan2(e.y-G.y+14,e.x-G.x)+(i>=q.length?.6*(i%2?1:-1):0);later(i*.07,()=>shadow(G.x,G.y-14,a,d,L))}}return L>5?2.5:2},
 hook(L){const n=(L>5?12:[1,2,3,3,5][L-1])+G.S.cnt,q=closest(n+3,G.x,G.y,L>5?380:310).filter(e=>D2(e.x,e.y,G.x,G.y)>58**2).slice(0,n);if(!q.length)return .3;const d=[56,54,52,54,58,62][L-1];SFX.tal();q.forEach((e,i)=>later(i*.03,()=>snag(e,d,L)));
  if(L>5)G.fx.push({k:'net',x:G.x,y:G.y-12,r:118,t:.5,T:.5,L});if(L>3)later(.46,()=>{const r=(L>5?135:82)*G.S.area;near(G.x,G.y,r,e=>hit(e,L>5?72:d*.6));G.fx.push({k:'ring',x:G.x,y:G.y-8,r,t:.35,T:.35,n:tier(L),c:'iron'});G.shake=Math.max(G.shake,L>5?6:3);SFX.boom()});return L>5?3.1:2.4},
 wheel:()=>9,aura:()=>9
};
// 酒葫蘆：拋到落點，吸一陣子再炸開
function toss(x,y,L){const g=G,F=g.F,r=(L>5?150:72+8*L)*g.S.area*(F.gourdA?1.35:1),d=[42,48,52,50,64,128][L-1];g.fx.push({k:'toss',x,y,sx:g.x,sy:g.y-40,L,t:.34,T:.34,end:()=>g.pools.push({k:'gourd',x,y,r,t:(L>5?2.1:1.25)*(F.gourdA?1.5:1),d:[5,6,6,7,8,14][L-1],tk:.1,L,end(){boom(x,y,r*.92,d,{L,c:'wine',kb:4});if(L>2)later(.16,()=>{g.fx.push({k:'ring',x,y,r:r*1.2,t:.4,T:.4,n:tier(L),c:'wine'});near(x,y,r*1.2,e=>hit(e,d*.35))});if(F.gourdB)g.pools.push({k:'wine',x,y,r:r*.85,t:3.6*g.S.dur,d:8+2*L,tk:.2,L});if(L>5&&g.ch==='yan')sip(1)}})})}
// 殘影：筆直斬過去；四星起到底再補一圈迴身刀
function shadow(x,y,a,d,L){const o={k:'shade',x,y,a,v:430,d,pc:99,r:(20+2.4*Math.min(L,5))*G.S.area,kb:8,t:.62,L,cut:1},spin=s=>{if(L>3){const r=s.r*2.3;G.fx.push({k:'whirl',x:s.x,y:s.y,r,L,t:.34,T:.34});near(s.x,s.y,r,e=>hit(e,d*.55))}};shoot({...o,end:s=>{spin(s);if(G.F.shadeA)shoot({...o,hs:new Set(),x:s.x,y:s.y,a:a+Math.PI,end:spin})}})}
// 鐵索：鉤中後拉到面前；妖王拉不動，只會受傷
function snag(e,d,L,from){const g=G;if(e.dead)return;g.fx.push({k:'hook',e,x:e.x,y:e.y,fr:from,t:.44,T:.44,L});later(.15,()=>{if(e.dead)return;hit(e,e.boss?d*2.4:d);cutAt(e.x,e.y,rnd(TAU),L);if(e.dead)return;if(g.F.hookA)e.bl=3;if(!e.boss&&!e.sub){e.pu=.26;e.ho=Math.max(e.ho||0,.75)}});
 if(g.F.hookB&&!from)later(.18,()=>closest(4,e.x,e.y,150).filter(z=>z!==e).slice(0,2).forEach(z=>snag(z,d*.6,L,e)))}
function nova(x,y,r,d,L){SFX.ice();G.fx.push({k:'nova',x,y,r,L,t:.5,T:.5});chipIn(x,y,r,3);near(x,y,r,e=>{if(G.F.frostB)e.br=2.5;hit(e,d,{slow:1.8,kb:6});if(L>3)e.ho=L>5?1.6:1});if(G.F.frostA)G.pools.push({k:'rime',x,y,r:r*.85,t:3*G.S.dur,d:6+L*1.4,tk:.4,L})}
const heal=v=>{G.hp=Math.min(G.hpMax,G.hp+v)};
function jail(x,y,r,t,d,L,sub){const p={k:'jail',x,y,r,T:0,t,d,tk:0,L};p.end=()=>{if(L>3)boom(p.x,p.y,p.r*1.1,L>5?110:36,{L});if(G.F.prisonB&&!sub){const e=closest(3,p.x,p.y,240)[Math.random()*3|0]||closest(1,p.x,p.y,240)[0];if(e)jail(e.x,e.y,r*.72,t*.75,d,Math.min(L,3),1)}};G.pools.push(p)}
function tide(a,d,L){shoot({k:'tide',x:G.x,y:G.y-12,a,v:215,d,pc:99,r:(24+4*Math.min(L,5))*G.S.area,kb:18,sl:1.5,t:1.15,L,end:G.F.waveA?s=>shoot({...s,hs:new Set(),a:s.a+Math.PI,d:s.d*.8,t:1.15,end:null}):null})}
const later=(d,f)=>G.fx.push({k:'wait',t:d||.001,T:1,end:f});
function slash(a,r,h,d,dl,dir,L){SFX.slash();G.fx.push({k:'arc',a,r,h,dir,L,t:.3+dl,T:.3,go:()=>{chipIn(G.x,G.y,r,2);near(G.x,G.y,r,e=>{let q=Math.atan2(e.y-G.y,e.x-G.x)-a;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<h+.15)hit(e,d,{main:1,kb:24/(L>2?2:1)})})}})}
function giant(x,y,s,r,d){G.fx.push({k:'giant',x,y,s,r,t:.42,T:.42,end:()=>{G.shake=Math.max(G.shake,10);G.stop=Math.max(G.stop,.05);boom(x,y,r,d,{main:1,L:6});G.fx.push({k:'rune',x,y,r,t:.6,T:.6})}})}
function cutAt(x,y,a,L){if(G.fx.length<80)G.fx.push({k:'cut',x,y,a,L,t:.2,T:.2})}
function bolt(e,d,L=1){const r=(30+5*Math.min(L,5))*G.S.area;SFX.bolt();G.fx.push({k:'bolt',x:e.x,y:e.y,t:.32,T:.32,s:rnd(99)|0,L,r});if(L>2)G.shake=Math.max(G.shake,2);if(L>4)G.fx.push({k:'boom',x:e.x,y:e.y,r,t:.32,T:.32,L,c:'thunder'});near(e.x,e.y,r,q=>hit(q,d))}
function active(){const g=G;if(!g||g.charge<1||g.over||g.won)return;g.charge-=1;SFX.act();cutin(g.C);g.slowmo=.45;g.shake=8;g.zm=.09;g.fl=1;ink(g.x,g.y-20,22,300);petal(g.x,g.y-20,14,36);starUlt();relicUlt();meUlt();
 if(g.ch==='qing'){g.dash=.42;g.da=Math.atan2(g.ldy,g.ldx);g.dh=new Set();g.inv=1;g.dp=g.brk===1?[]:null}
 if(g.ch==='mo')moUlt(g);
 if(g.ch==='li')liUlt(g);
 if(g.ch==='yan'){g.spin=3;g.spT=0;g.inv=Math.max(g.inv,3.2);sip(.5);if(g.brk===2){const o=rnd(TAU);for(let i=0;i<3;i++)toss(g.x+Math.cos(o+i*TAU/3)*120,g.y+Math.sin(o+i*TAU/3)*120,Math.max(3,Math.min(5,g.own.gourd||3)))}}}
function moUlt(g,T){g.frz=T||(st(1)?4.5:3);if(!T)starBind();g.fx.push({k:'seal',x:g.x,y:g.y,r:W*.55,t:1.1,T:1.1});for(const e of g.foes)if(seen(e)&&Math.random()<.4)later(rnd(.1,.5),()=>g.fx.push({k:'boom',x:e.x,y:e.y,r:34,t:.35,T:.35,i:2}));
 if(g.brk===2)jail(g.x,g.y,150*g.S.area,3.4,13+g.lv*.6,Math.max(3,Math.min(5,g.own.prison||3)))}
function liUlt(g){{starLi();chipIn(g.x,g.y,200,99);liBreak(g);near(g.x,g.y,230,e=>hit(e,85+g.lv*7,{raw:1,kb:80}));for(let i=0;i<3;i++)g.fx.push({k:'ring',x:g.x,y:g.y,r:230,t:.5+i*.13,T:.5,n:[3,2,1][i]});g.fx.push({k:'orbs',x:g.x,y:g.y,r:250,t:.95,T:.95});for(const q of g.gems)q.m=1;g.shake=12}}

// 五行輪轉的突破變化：放火推浪，或纏住十隻
function liBreak(g){if(g.brk===1){const o=rnd(TAU);for(let i=0;i<5;i++){const a=o+i*TAU/5;g.pools.push({fr:1,x:g.x+Math.cos(a)*105,y:g.y+Math.sin(a)*105,r:42*g.S.area,t:3.2,d:11,tk:0,L:4})}later(.25,()=>{for(let i=0;i<5;i++)tide(o+i*TAU/5,24+g.lv,4)})}
 if(g.brk===2)closest(10,g.x,g.y,340).forEach((e,i)=>later(.1+i*.05,()=>grab(e,Math.max(3,g.own.vine||0))))}
// 踏雪劍陣：衝過的路上依序落劍
function swordPath(g){const q=g.dp;g.dp=null;if(!q||!q.length)return;for(let i=0;i<6;i++){const[x,y]=q[Math.min(q.length-1,i*q.length/6|0)];g.fx.push({k:'fall',x,y,L:5,t:.5+i*.09,T:.28,end:()=>{near(x,y,64*g.S.area,e=>hit(e,38+g.lv*4,{raw:1,kb:8}));chipIn(x,y,50,6);g.fx.push({k:'stuck',x,y,L:5,t:.45,T:.45},{k:'ring',x,y,r:78,t:.35,T:.35,n:2});SFX.cut();later(.3,()=>{const e=closest(1,x,y,340)[0];if(e)shoot({k:'sw',x,y:y-24,a:-Math.PI/2,v:480,d:24+g.lv*2,pc:3,hm:e,r:14,L:5,t:1.8,cut:1})})}})}}
// 醉舞狂沙：刀圈跟著人走，外圈的妖怪會被捲進來
function dance(g,dt){g.spin-=dt;g.inv=Math.max(g.inv,.25);const r=138*g.S.area;near(g.x,g.y,r*1.7,e=>{if(e.boss)return;const a=Math.atan2(g.y-e.y,g.x-e.x),d=Math.sqrt(D2(e.x,e.y,g.x,g.y));if(d>62){const v=(e.r>18?120:330)*dt;e.x+=Math.cos(a+.5)*v;e.y+=Math.sin(a+.5)*v}});if((g.spT-=dt)<=0){g.spT=.2;SFX.slash();chipIn(g.x,g.y,r,5);near(g.x,g.y,r,e=>hit(e,(21+g.lv*2.1)*(e.boss?1.5:1),{raw:1}));g.shake=Math.max(g.shake,2)}}
// 墨虎隨行
function petAI(g,dt){const p=g.pet||(g.pet={x:g.x-50,y:g.y,cd:1,f:1,hs:new Set()});p.cd-=dt;if(p.go>0){p.go-=dt;p.x+=Math.cos(p.a)*430*dt;p.y+=Math.sin(p.a)*430*dt;near(p.x,p.y,28,e=>{if(!p.hs.has(e.id)){p.hs.add(e.id);hit(e,24+g.lv*3,{raw:1,kb:12});cutAt(e.x,e.y,p.a,3)}});return}
 const e=p.cd<=0&&closest(1,p.x,p.y,210)[0];if(e){p.cd=1.15;p.go=.42;p.a=Math.atan2(e.y-p.y,e.x-p.x);p.f=Math.cos(p.a)<0?-1:1;p.hs.clear();return}
 const x=g.x-g.face*46-p.x,y=g.y+8-p.y,d=Math.hypot(x,y);p.mv=d>12;if(d>500){p.x=g.x;p.y=g.y}if(p.mv){const v=Math.min(d,(90+d*2.2)*dt);p.x+=x/d*v;p.y+=y/d*v;p.f=x<0?-1:1}else p.f=g.face}
// ---- 每一步 ----
function step(dt){const g=G;if(!g||g.over)return;const S=g.S;
 if(g.won){g.won-=dt;if(g.won<=0){g.over=1;finish(true);return}}
 if(g.t<RUN){g.t=Math.min(RUN,g.t+dt)}events();
 g.inv-=dt;g.charge=Math.min(g.cm,g.charge+dt/g.C.cd*(g.me&&g.me.p.qiao>3?1.08:1));meStep(dt);if(g.V.ward&&!g.ward&&(g.wardT-=dt)<=0)g.ward=1;if(g.chill>0)g.chill-=dt;if(g.area)pillars();realmStep(dt);if(g.brk===1&&g.ch==='mo')petAI(g,dt);if(g.ch==='yan')g.dk=Math.max(0,g.dk-dt*(g.brk===2?.025:.05));if(g.spin>0)dance(g,dt);starStep(dt);stageStep(dt);sceneStep(dt);sceneTick(dt);worldStep(dt);g.shake*=.88;g.zm*=Math.exp(-5*dt);g.red=Math.max(0,g.red-dt*2.2);g.fl=Math.max(0,(g.fl||0)-dt*3);g.atk=Math.max(0,g.atk-dt*6);if(g.cbt>0&&(g.cbt-=dt)<=0)g.cb=0;if(g.cbf>0)g.cbf-=dt;
 // 走位
 const m=Math.hypot(g.dx,g.dy);g.mv=m>.1;if(g.mv){g.ldx=g.dx/m;g.ldy=g.dy/m;if(Math.abs(g.dx)>.12)g.face=Math.sign(g.dx);g.sd=(g.sd||0)-dt;if(g.sd<=0){const q=g.eq.boot[1];g.sd=q>2?.05:.11;g.pt.push({x:g.x-g.ldx*8+rnd(-5,5),y:g.y+rnd(-2,3),vx:-g.ldx*24,vy:-rnd(6,q>2?34:14),r:q>2?rnd(1.6,3.6):rnd(1,2.6),t:q>2?.55:.35,T:q>2?.55:.35,c:q>5?PEARL[g.t*6&3]:q>2?QG[q]:'#8f8d82'})}}
 // 起步與轉向帶一點慣性，鏡頭往前進方向多看一點
 {const on=g.ice=onIce(g.x,g.y),ic=on&&(g.area===1||g.area===4),q=1-Math.exp((ic?-2.7:-20)*dt),l=Math.max(1,m),sv=S.sp*(ic?g.area===4?1.28:1.15:1)*(g.chill>0?.62:1)*(on&&g.area===5?.78:1)*(g.bz>0&&!(g.wcm>0)?.8:1)*(g.wsp>0?1.45:1);g.vx=lerp(g.vx,g.dx/l,q);g.vy=lerp(g.vy,g.dy/l,q);g.x+=g.vx*sv*dt;g.y+=g.vy*sv*dt;for(const p of g.pls){p.fl-=dt;const a=g.x-p.x,b=(g.y-p.y)*1.5,d=Math.hypot(a,b)||1;if(d<30&&!(g.dash>0)){g.x=p.x+a/d*30;g.y=p.y+b/d*20}}const z=1-Math.exp(-2.6*dt);g.lx=lerp(g.lx,g.vx*26,z);g.ly=lerp(g.ly,g.vy*30,z)}
 for(const p of g.pt){p.t-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.93;p.vy=p.vy*.93+90*dt*(p.c===INK?1:-.1)}
 regrid();
 if(g.dash>0){g.dash-=dt;g.x+=Math.cos(g.da)*760*dt;g.y+=Math.sin(g.da)*760*dt;if(g.dp)g.dp.push([g.x,g.y]);chipIn(g.x,g.y,30,99);if(g.dash<=0)swordPath(g);near(g.x,g.y,62,e=>{if(!g.dh.has(e.id)){g.dh.add(e.id);cutAt(e.x,e.y,rnd(TAU),6);hit(e,75+g.lv*8,{raw:1,kb:20})}});g.fx.push({k:'after',x:g.x,y:g.y,t:.35,T:.35,f:g.face})}
 // 出怪
 if(g.t<RUN&&!g.won){g.spawnT-=dt;if(g.spawnT<=0){g.spawnT=.25;const want=Math.min(CAP,curve(CROWD,g.t));g.sq=Math.min(6,(g.sq||0)+curve(RATE,g.t)*.25);const n=Math.min(want-g.foes.length|0,g.sq|0);if(n>0)g.sq-=n;for(let i=0;i<n;)i+=arrive(kindAt(g.t))}}
 // 妖怪
 if(g.frz>0)g.frz-=dt;const arrOn=g.arr>0;
 for(const e of g.foes){if(e.dead)continue;e.fl-=dt;if(e.kx||e.ky){e.x+=e.kx*dt;e.y+=e.ky*dt;const k=Math.exp(-10*dt);e.kx*=k;e.ky*=k;if(Math.abs(e.kx)+Math.abs(e.ky)<2)e.kx=e.ky=0}if(e.sl>0)e.sl-=dt;if(e.br>0)e.br-=dt;if(e.vn>0)e.vn-=dt;const fz=g.frz>0&&(!e.boss||g.frz>2);
  if(e.pu>0){e.pu-=dt;const u=Math.min(1,dt*(e.r>18?5:12)),a=Math.atan2(e.y-g.y,e.x-g.x);e.x=lerp(e.x,g.x+Math.cos(a)*48,u);e.y=lerp(e.y,g.y+Math.sin(a)*48,u)}
  if(e.bl>0){e.bl-=dt;e.bk=(e.bk||0)-dt;if(e.bk<=0){e.bk=.5;hit(e,10+g.lv,{raw:1});if(e.dead)continue}}
  if(arrOn&&inTri(e.x,e.y)){e.sl=Math.max(e.sl||0,.2);e.ad=(e.ad||0)-dt;if(e.ad<=0){e.ad=.5;hit(e,16+g.lv*1.6,{raw:1})}}
  if(e.ho>0&&!e.boss){e.ho-=dt;continue}if(fz||e.dead)continue;
  if(e.boss)bossAI(e,dt);else{const tq=g.tq&&D2(g.tq.x,g.tq.y,e.x,e.y)<210**2?g.tq:g,ax=tq.x-e.x,ay=tq.y-e.y,d=Math.hypot(ax,ay)||1;let sp=e.sp*(e.sl>0?.5:1)*(g.bz>0?.75:1);if(g.area){if(g.area===5&&inLake(e.x,e.y+e.r))sp*=.55;const w=(g.ai===1?frostAI:realmAI)(e,ax,ay,d,dt,sp);if(w<0)continue;sp=w}
   if(e.k==='crow'&&!g.area){e.cd-=dt;if(d<210){sp*=d<150?-.5:.05}if(e.cd<=0&&d<330){e.cd=3.4;shotE(e.x,e.y,Math.atan2(ay,ax),105,7)}}
   if(e.k==='elite'&&!g.area){e.cd-=dt;if(e.cd<=0&&d<260){e.cd=4;warnC(g.x,g.y,52,1,16)}}
   if(e.k==='lamp'&&d<36){kill(e);continue}
   e.x+=ax/d*sp*dt;e.y+=ay/d*sp*dt;for(const p of g.pls){const u=e.x-p.x,v=(e.y-p.y)*1.4,w=Math.hypot(u,v)||1,m=26+e.r*.7;if(w<m){e.x=p.x+u/w*m-v/w*sp*dt*.8;e.y=p.y+(v/w*m+u/w*sp*dt*.8)/1.4}}const c=grid.get(key(Math.floor(e.x/GC),Math.floor(e.y/GC)));if(c){const o=c[(e.id+(g.t*60|0))%c.length];if(o!==e&&!o.boss){const px=e.x-o.x,py=e.y-o.y,q=Math.hypot(px,py)||1,w=(e.r+o.r)*.82;if(q<w){e.x+=px/q*(w-q)*.5;e.y+=py/q*(w-q)*.5}}}
   if(Math.abs(ax)>W/2+190||Math.abs(ay)>H/2+190){[e.x,e.y]=edge()}}
  if(!e.sub&&D2(e.x,e.y,g.x,g.y-8)<(e.r+9)**2)hurt(e.dm)}
 // 自動出招
 const qk=g.ch==='mo'&&g.frz>0&&st(6)?3:meQk();for(const id in g.own){if(PASS[id])continue;g.T[id]=(g.T[id]||0)-dt*qk;if(g.T[id]<=0){relicPre(id);const w=CAST[id](g.own[id]);g.T[id]=w*S.cd;starCast(id,w);relicCast(id,w);if(id===g.wp&&w>.5){g.atk=1;castFx();if(g.ch==='yan'&&g.brk===1&&g.dk>.5){const e=closest(1)[0];if(e)shadow(g.x,g.y-14,Math.atan2(e.y-g.y+14,e.x-g.x),30+g.lv*1.6,3)}}}}
 const wl=g.own.wheel;if(wl){const cyc=4*S.dur+2.4,on=wl>5||(g.t+ (g.boss?g.boss.life:0))%cyc<4*S.dur;g.wOn=on;g.wheel+=dt*3.3;if(on){const n=2+(wl>1)+(wl>3)+(wl>4)+S.cnt+(wl>5?1:0),r=(64+3*wl)*S.area*(g.F.wheelA?1+.75*Math.max(0,Math.sin((g.time||0)*1.9)):1);g.wn=n;g.wr=r;for(let i=0;i<n;i++){const a=g.wheel+i*TAU/n;near(g.x+Math.cos(a)*r,g.y-12+Math.sin(a)*r,13,e=>{if(!(e.wc>g.time)){e.wc=g.time+.42;hit(e,13+4*wl,{kb:7});if(g.F.wheelB&&!(g.wbT>g.time)&&Math.random()<.4){g.wbT=g.time+.16;shoot({k:'sw',x:e.x,y:e.y-14,a:a+Math.PI/2,v:430,d:13+3*wl,pc:1,hm:closest(4,e.x,e.y,260).find(z=>z!==e),r:12,L:Math.min(wl,5),t:1.4})}}});if(wl>5){const b=-g.wheel*.8+i*TAU/n;near(g.x+Math.cos(b)*r*1.55,g.y-12+Math.sin(b)*r*1.55,16,e=>{if(!(e.wd>g.time)){e.wd=g.time+.42;hit(e,22,{kb:5})}})}}}}
 g.time=(g.time||0)+dt;if(S.regen&&g.hp<g.hpMax)g.hp=Math.min(g.hpMax,g.hp+S.regen*dt);
 const au=g.own.aura;if(au){g.ar=(54+7*au+(au>5?22:0))*S.area;g.at=(g.at||0)-dt;if(g.at<=0){g.at=.5;near(g.x,g.y-8,g.ar,e=>hit(e,5+3.4*au));if(au>5)g.hp=Math.min(g.hpMax,g.hp+.6)}if(g.F.auraB)for(const b of g.eb)if(b.t>0&&D2(b.x,b.y,g.x,g.y-8)<g.ar**2){b.t=0;g.fx.push({k:'spark',x:b.x,y:b.y,a:rnd(TAU),cr:0,L:au,t:.2,T:.2})}}
 if(g.own.fire>5&&g.mv){g.ft=(g.ft||0)-dt;if(g.ft<=0){g.ft=.4;g.pools.push({fr:1,x:g.x,y:g.y,r:27*S.area,t:2.2,d:15,tk:0,L:6})}}
 // 飛行物
 for(const s of[...g.shots]){s.t-=dt;if(s.rh&&(s.rt=(s.rt||0)+dt)>s.rh){s.rt=0;s.hs.clear()}if(s.t<=0&&s.end){s.end(s);continue}if(s.lay&&(s.lt=(s.lt||0)-dt)<=0){s.lt=.13;g.pools.push(s.lay==='rime'?{k:'rime',x:s.x,y:s.y+12,r:25*S.area,t:1.7,d:5+(s.L||1),tk:.1,L:s.L,sm:1}:{k:'blot',x:s.x,y:s.y+10,r:26*S.area,t:1.9,d:6+(s.L||1),tk:.1,L:s.L})}if(s.ai)s.ai(s,dt);if(s.gr){s.r+=17*dt;s.d*=1+.75*dt}if(s.k==='tide'){if(g.F.waveB){for(const z of g.gems)if(!z.m&&D2(z.x,z.y,s.x,s.y)<(s.r*2)**2)z.m=1;for(const b of g.eb)if(D2(b.x,b.y,s.x,s.y)<(s.r+16)**2)b.t=0}if(g.brk===1&&g.ch==='li')for(const p of g.pools)if(p.fr&&!p.stm&&p.t>.15&&D2(p.x,p.y,s.x,s.y)<(p.r+s.r)**2){p.stm=1;p.t=.12;steam(p.x,p.y)}}if(g.pls.length)for(const p of g.pls)if(!s.hs.has(p.id)&&D2(p.x,p.y-10,s.x,s.y)<(s.r+16)**2){s.hs.add(p.id);chip(p,s.main?1.5:2)}if(s.hm){if(s.hm.dead)s.hm=closest(1,s.x,s.y,300)[0];if(s.hm){let q=Math.atan2(s.hm.y-s.y,s.hm.x-s.x)-s.a;q=Math.atan2(Math.sin(q),Math.cos(q));s.a+=clamp(q,-8*dt,8*dt)}}s.x+=Math.cos(s.a)*s.v*dt;s.y+=Math.sin(s.a)*s.v*dt;near(s.x,s.y,s.r,e=>{if(s.t>0&&!s.hs.has(e.id)){s.hs.add(e.id);if(s.d)hit(e,s.d,{main:s.main,rl:s.rl,kb:s.kb||7,a:s.a,slow:s.sl});if(s.on)s.on(s,e);if(s.k==='beast'&&e.dead&&g.F.tigerB&&(g.tk=(g.tk||0)+1)%2===0&&g.shots.length<60&&!(g.tbT>g.time)){g.tbT=g.time+.3;const q=closest(1,e.x,e.y,300)[0];if(q)shoot({k:'beast',x:e.x,y:e.y-10,a:Math.atan2(q.y-e.y,q.x-e.x),v:290,d:s.d*.6,pc:99,r:15*S.area,kb:8,t:.9,L:Math.min(s.L,3)})}if(s.k==='shade'&&e.dead&&g.F.shadeB&&(g.sk=(g.sk||0)+1)%3===0)heal(1.5);if(s.cut)cutAt(e.x,e.y,s.a,s.L);if(s.pc--<=0)s.t=0}})}
 for(const b of g.eb){if(g.frz<=0){b.t-=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;for(const p of g.pls)if(D2(b.x,b.y,p.x,p.y-14)<24*24){b.t=0;chip(p,1)}}if(D2(b.x,b.y,g.x,g.y-14)<15*15){if(b.t>0){hurt(b.dm);if(g.area===1)g.chill=Math.max(g.chill,.8)}b.t=0}}
 for(const p of g.pools){p.t-=dt;p.tk-=dt;if(p.ai&&p.t>0)p.ai(p,dt);if(p.k==='gourd')near(p.x,p.y,p.r,e=>{if(e.boss)return;const u=Math.min(1,dt*(e.r>18?1.5:3.4));e.x+=(p.x-e.x)*u;e.y+=(p.y-e.y)*u;e.sl=Math.max(e.sl||0,.2)});if((p.fr&&g.F.fireA)||(p.k==='jail'&&g.brk===2)){if(!p.go||p.go.dead||(p.gt=(p.gt||0)-dt)<=0){p.gt=.5;p.go=closest(2,p.x,p.y,260).pop()}if(p.go){const a=Math.atan2(p.go.y-p.y,p.go.x-p.x),v=(p.fr?62:55)*dt;p.x+=Math.cos(a)*v;p.y+=Math.sin(a)*v}}if(p.tk<=0){p.tk=.4;near(p.x,p.y,p.r,e=>{hit(e,p.d,{main:p.ink,rl:p.rl,slow:p.sl||(p.k==='rime'||p.k==='wine'?.9:0)});if(p.fr&&e.dead&&g.F.fireB&&!(g.fbT>g.time)){g.fbT=g.time+.11;const x=e.x,y=e.y;later(.05,()=>boom(x,y,56*S.area,22+g.lv*2,{i:4}))}if(p.k==='jail'){e.ho=.45;if((p.L>5||g.F.prisonA)&&!e.boss){const u=g.F.prisonA?.36:.22;e.x+=(p.x-e.x)*u;e.y+=(p.y-e.y)*u}}});if(p.k==='tree')heal(1.2)}if(p.t<=0&&p.end)p.end()}
 for(const h of g.haz){h.t-=dt;if(h.t<=0&&!h.dead){h.dead=1;if(h.dm){if(h.k==='c')g.fx.push({k:'bolt',x:h.x,y:h.y,t:.25,T:.25,s:3,red:1});if(h.k==='l'){const u=g.x-h.x,v=g.y-h.y,c=Math.cos(h.a),s=Math.sin(h.a),p=u*c+v*s;if(p>-5&&p<h.l+5&&Math.abs(v*c-u*s)<h.w/2+5)hurt(h.dm)}else if(D2(h.x,h.y,g.x,g.y)<(h.r+5)**2)hurt(h.dm)}}}
 for(const f of g.fx){f.t-=dt;
  if(f.k==='cone'&&f.T-f.t>=f.n*.17&&f.n<3){f.n++;chipIn(g.x+Math.cos(f.a)*f.r*.6,g.y+Math.sin(f.a)*f.r*.6,f.r*.35,1);near(g.x,g.y,f.r,e=>{let q=Math.atan2(e.y-g.y+14,e.x-g.x)-f.a;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<f.h+.12||D2(e.x,e.y,g.x,g.y)<34**2)hit(e,f.d,{kb:3})})}
  if(f.k==='drake'&&f.T-f.t>=f.n*.09){f.n++;const a=f.a+(1-f.t/f.T)*TAU*2,x=g.x+Math.cos(a)*f.r,y=g.y-12+Math.sin(a)*f.r;chipIn(x,y,40,2);near(x,y,56*S.area,e=>hit(e,f.d,{kb:5}))}
if(f.go&&f.t<=f.T){f.go();f.go=null}if(f.k==='wave'&&f.t<=f.T){const r=f.r*(1-Math.max(0,f.t)/f.T);near(f.x,f.y,r,e=>{if(!f.hs.has(e.id)){f.hs.add(e.id);hit(e,f.d,{main:1,slow:f.sl,kb:5})}})}if(f.t<=0&&f.end)f.end()}
 // 陣眼與陣塔
 if(g.altars.length){g.altT-=dt;let on=0;for(const a of g.altars){if(!a.on){a.p=clamp(a.p+(D2(a.x,a.y,g.x,g.y)<36*36?dt/1.5:-dt*.3),0,1);if(a.p>=1){a.on=1;SFX.note(7);near(a.x,a.y,90,e=>hit(e,30,{raw:1}));g.fx.push({k:'ring',x:a.x,y:a.y,r:90,t:.5,T:.5})}}else{on++;a.cd-=dt;if(a.cd<=0){const e=closest(1,a.x,a.y,260)[0];if(e){a.cd=.55;chase({L:2,r:12,x:a.x,y:a.y-44,a:Math.atan2(e.y-a.y+44,e.x-a.x),v:440,d:20+g.lv*1.8,pc:1})}}}}
  if(on===3&&!g.arrDone){g.arrDone=1;g.arrN=1;g.arr=20;g.altT=Math.max(g.altT,20);ban('三才大陣','陣內妖怪減速並持續受傷');SFX.act()}if(g.altT<=0){g.altars=[];g.arrDone=0}}if(g.arr>0)g.arr-=dt;
 // 撿取
 for(const q of g.gems){const d=D2(q.x,q.y,g.x,g.y-8);if(q.m||d<S.pick**2){q.m=1;const l=Math.sqrt(d)||1,v=Math.max(120+(q.mt=(q.mt||0)+dt)*900,l*3)*dt;q.x+=(g.x-q.x)/l*v;q.y+=(g.y-8-q.y)/l*v;if(l<v+13){q.got=1;g.xp+=q.v*S.xp;SFX.gem()}}}
 for(const q of g.items)if(D2(q.x,q.y,g.x,g.y)<30*30){q.got=1;SFX.note(5);if(q.k==='heal')g.hp=Math.min(g.hpMax,g.hp+g.hpMax*.25);if(q.k==='mag')for(const z of g.gems)z.m=1;if(q.k==='ice')g.frz=Math.max(g.frz,5);if(q.k==='bomb'){for(const e of g.foes)if(seen(e))hit(e,e.boss?200:120+g.t,{raw:1});g.fx.push({k:'ring',x:g.x,y:g.y,r:W*.7,t:.5,T:.5});g.shake=9}ban({heal:'回春丹',mag:'聚靈幡',ice:'寒玉符',bomb:'震天雷'}[q.k],'','sm')}
 for(const q of g.chests)if(D2(q.x,q.y,g.x,g.y)<34*34){q.got=1;chest()}
 for(const s of g.spl)s.t+=dt;for(const s of g.txt){s.t-=dt;s.y-=(s.cr?46:34)*dt*(s.t/s.T+.2)}
 relicStep(dt);g.foes=g.foes.filter(e=>!e.dead);g.shots=g.shots.filter(s=>s.t>0);g.eb=g.eb.filter(b=>b.t>0);g.pools=g.pools.filter(p=>p.t>0);g.haz=g.haz.filter(h=>!h.dead);g.fx=g.fx.filter(f=>f.t>0);g.gems=g.gems.filter(q=>!q.got);g.items=g.items.filter(q=>!q.got);g.chests=g.chests.filter(q=>!q.got);g.spl=g.spl.filter(s=>s.t<16);g.txt=g.txt.filter(s=>s.t>0);g.pt=g.pt.filter(p=>p.t>0);
 for(let i=0;i<5;i++)g.scn[i]=lerp(g.scn[i],i<=g.realm?1:0,dt*.7);
 // 升級
 if(g.xp>=need(g.lv)&&!g.won){g.xp-=need(g.lv);g.lv++;g.ups++;const r=Math.min(4,(g.lv-1)/5|0);if(r>g.realm){g.realm=r;g.hp=Math.min(g.hpMax,g.hp+g.hpMax*.25);g.fx.push({k:'ring',x:g.x,y:g.y,r:260,t:.8,T:.8});near(g.x,g.y,200,e=>hit(e,30,{raw:1,kb:50}));ban('突破　'+REALM[r],'山河漸現');if(g.ch==='mo'&&st(5))moUlt(g)}SFX.up();levelUp()}
}
function steam(x,y){const g=G;SFX.boom();g.fx.push({k:'boom',x,y,r:92*g.S.area,t:.6,T:.6,i:6});near(x,y,92*g.S.area,e=>hit(e,40+g.lv*3,{kb:16}))}
// 寒潭妖怪的行為。回傳這一步的速度，-1 代表已經自己處理完
function frostAI(e,ax,ay,d,dt,sp){const g=G;
 if(e.k==='fox'){if(e.ln>0){e.ln-=dt;e.x+=Math.cos(e.la)*310*dt;e.y+=Math.sin(e.la)*310*dt;if(D2(e.x,e.y,g.x,g.y-8)<(e.r+9)**2)hurt(e.dm);return-1}if(e.wt>0){e.wt-=dt;if(e.wt<=0)e.ln=.5;return-1}e.cd-=dt;if(d<185&&e.cd<=0){e.cd=rnd(2.6,3.8);e.wt=.5;e.la=Math.atan2(ay,ax);return 0}return sp}
 if(e.k==='ox'){if(e.shT>0){e.shT-=dt;e.sh=0;return sp}e.sh=(g.time+e.ph*2)%6.4<2.7?1:0;return e.sh?sp*.12:sp}
 if(e.k==='crow'){e.cd-=dt;if(e.cd<=0&&d<320){e.cd=4.2;const a=Math.atan2(ay,ax);for(let i=-1;i<2;i++)shotE(e.x,e.y,a+i*.26,96,7)}return d<150?-sp*.5:d<220?sp*.05:sp}
 if(e.k==='elite'){e.cd-=dt;if(e.cd<=0&&d<300){e.cd=4.2;const a=Math.atan2(ay,ax);for(let i=1;i<5;i++)warnC(e.x+Math.cos(a)*i*66,e.y+Math.sin(a)*i*66,38,.8+i*.13,17)}}return sp}
function inTri(x,y){const[a,b,c]=G.altars;if(!c)return false;const s=(p,q)=>(q.x-p.x)*(y-p.y)-(q.y-p.y)*(x-p.x),d=s(a,b),e=s(b,c),f=s(c,a);return(d>=0&&e>=0&&f>=0)||(d<=0&&e<=0&&f<=0)}

// ---- 升級選項 ----
// 每局四門法術、四種心法；武器另有一格。法術要對應的心法才化形，武器只要任一門心法練滿
const canEvo=k=>WEAPONS[k]?G.C.ps.some(p=>G.own[p]>=3):!!G.own[info(k).pair];
function options(n=meD(3,1)?4:3){const g=G,o=g.own,at=Object.keys(o).filter(k=>!PASS[k]),ps=Object.keys(o).filter(k=>PASS[k]),out=[];
 const ar=at.filter(k=>k!==g.wp),fre=g.C.arts.filter(k=>!o[k]);for(const k of at)if(o[k]===5&&canEvo(k))out.push({id:k,evo:1});
 const pool=[];for(const k of at)if(o[k]<5)pool.push([k,3]);for(const k of ps)if(o[k]<3)pool.push([k,1.6]);
 if(ar.length<4)for(const k of fre)pool.push([k,4.6/fre.length]);if(ps.length<4)for(const k of g.C.ps)if(!o[k])pool.push([k,at.some(a=>info(a).pair===k)?1.7:.8]);
 const wt=g.want.filter(k=>!o[k]);if((g.ups<=2||wt.length&&g.ups<=6)&&ar.length<4){const f=wt.length?wt:g.C.arts.filter(k=>!o[k]);const k=f[Math.random()*f.length|0];out.push({id:k});pool.splice(pool.findIndex(p=>p[0]===k),1)}
 while(out.length<n&&pool.length){let s=pool.reduce((a,b)=>a+b[1],0)*Math.random(),i=0;for(;i<pool.length-1;i++)if((s-=pool[i][1])<0)break;out.push({id:pool[i][0]});pool.splice(i,1)}
 if(out.length<n)out.push({id:'_heal'});if(out.length<n)out.push({id:'_gold'});return out.slice(0,n)}
function gain(o){const g=G;if(o.id==='_heal')g.hp=Math.min(g.hpMax,g.hp+g.hpMax*.4);else if(o.id==='_gold')g.gold=(g.gold||0)+25;else{g.own[o.id]=(g.own[o.id]||0)+1;if(!o.evo&&g.ch==='li'&&st(5)&&!PASS[o.id]&&g.own[o.id]<5)g.own[o.id]++;g.T[o.id]=0;if(o.evo&&!g.evoAt)g.evoAt=g.t;starGain(o);calc()}g.inv=Math.max(g.inv,1)}
function rollChest(){const g=G,r=Math.random(),n=g.first?3:r<.05?5:r<.25?3:1;g.first=0;const got=[];for(let i=0;i<n;i++){const o=options(3),k=o.find(q=>q.evo)||o.find(q=>g.own[q.id])||o[0];gain(k);got.push(k)}return got}

// ---- 畫面 ----
// 大範圍特效鋪在妖怪腳下，並依場上數量變淡：妖怪、警示、自己永遠看得清楚
const wide=f=>(f.k==='pic'?f.z:f.k==='scroll'?f.len:(f.r||0)*2)>150,GND={wave:1,ring:1,spirit:1,boom:1,nova:1,rune:1,ice:1,whirl:1,net:1},low=f=>GND[f.k]?wide(f):f.k==='pic'&&!f.up&&wide(f);
function veil(f,n){return wide(f)?clamp(1-.075*n,.46,.92):1}
let SHK=1;
function draw(){const g=G,c=cx;if(!g)return;const sh=SHK?Math.min(11,g.shake):0,sx=rnd(-1,1)*sh,sy=rnd(-1,1)*sh,zz=1+g.zm,k=Z*DP*zz,X=g.x+g.lx-W/2+sx,Y=g.y+g.ly-H/2+sy,t=g.time||0;
 c.setTransform(k,0,0,k,-W*Z*DP*(zz-1)/2,-H*Z*DP*(zz-1)/2);ground(c,X,Y);
 c.translate(-X,-Y);const LZ=LKZ[g.area],vis=(o,m=60)=>o.x>X-m&&o.x<X+W+m&&o.y>Y-m&&o.y<Y+H+m;
 if(g.area)for(let j=Math.floor(Y/LQ)-1;j<=(Y+H)/LQ+1;j++)for(let i=Math.floor(X/LQ)-1;i<=(X+W)/LQ+1;i++){const l=lake(i,j);if(l&&!noLake(l)){c.globalAlpha=.9;c.drawImage(groundOf(g.area,l.n),l.x-l.a*LZ,l.y-l.b*LZ,l.a*2*LZ,l.b*2*LZ)}}
 props(c,X,Y);
 let bn=0;for(const p of g.pools)if(wide(p))bn++;for(const f of g.fx)if(f.t<=f.T&&(GND[f.k]||f.k==='pic')&&wide(f))bn++;for(const s of g.shots)if(s.k==='tide')bn+=.5;g.bn=lerp(g.bn||0,bn,.2);bn=g.bn;
 for(const p of g.pools){const a=Math.min(1,p.t*2);VA=veil(p,bn);setCP(p.k);if(p.k==='pic'){picPool(c,p,t);continue}if(p.k==='scroll'){if(ready(SH.bz))scrollPool(c,p);continue}if(p.k==='jail'){c.globalAlpha=a*.95;c.save();c.translate(p.x,p.y);c.scale(1,.72);c.rotate(-t*.5);mid(c,'ax'+tier(p.L),3,p.r*2.5);c.restore()}else if(p.k==='tree'){const z=p.r*1.75,u=Math.min(1,(p.up=(p.up||0)+.03));c.globalAlpha=a*.16;c.save();c.translate(p.x,p.y);c.scale(1,.7);shape(c,c=>c.arc(0,0,p.r,0,TAU),tc(3)[0]);c.restore();c.globalAlpha=a;dr(c,'ax3',8,p.x-z/2,p.y+p.r*.2-z*.94*u,z,z*u)}else if(p.k==='rime'){c.globalAlpha=a*(p.sm?.5:.8);c.save();c.translate(p.x,p.y);c.scale(1,.62);c.rotate(p.x);mid(c,p.sm?'fxc':'ax'+tier(p.L),p.sm?6:0,p.r*(p.sm?2.4:2.3));c.restore()}else if(p.k==='blot'){c.globalAlpha=a*.5;dr(c,'ay1',7,p.x-p.r*1.2,p.y-p.r*.8,p.r*2.4,p.r*1.6)}else if(p.k==='volt'){c.globalAlpha=a*.6;c.save();c.translate(p.x,p.y);c.scale(1,.62);c.rotate(t*2);mid(c,'fx'+tier(p.L),3,p.r*2.5);c.rotate(-t*7);c.globalAlpha=a*.9;mid(c,'fx'+tier(p.L),8,p.r*1.7);c.restore()}else if(p.k==='gourd'){const F='ay'+tier(p.L);c.save();c.translate(p.x,p.y);c.scale(1,.72);c.rotate(-t*6);c.globalAlpha=a*.8;mid(c,F,2,p.r*2.3);c.rotate(t*2.5);c.globalAlpha=a*.4;mid(c,F,2,p.r*1.4);c.restore()}else if(p.k==='wine'){c.globalAlpha=a*.6;c.save();c.translate(p.x,p.y);c.scale(1,.72);c.rotate(p.x);mid(c,'ay'+tier(p.L),7,p.r*2.5);c.restore()}else if(p.k==='thorn'){const z=p.r*2.2;c.globalAlpha=a*.9;dr(c,'ax'+tier(p.L),5,p.x-z/2,p.y-z*.38,z,z*.55)}else if(p.ink){c.globalAlpha=a*.5;c.save();c.translate(p.x,p.y);c.scale(1,.7);mid(c,'fx3',6,p.r*2.4);c.restore()}else{const T=tier(p.L||1),z=p.r*2.75,b=.93,f=[0,1,2,1][Math.abs(t*9+p.x|0)&3];c.globalAlpha=a*.45;c.save();c.translate(p.x,p.y);c.scale(1,.6);glow(c,0,0,p.r*1.1,'#f0843a',T>2?.3:.42);c.restore();c.globalAlpha=a;dr(c,'fxc',f,p.x-z/2,p.y+p.r*.35-z*b,z)}}c.globalAlpha=1;
 relicDraw(c,true);VA=1;for(const f of g.fx)if(low(f)){CP=f.c||KIND[f.k]||'self';VA=veil(f,bn);fxDraw(c,f)}CP='water';VA=clamp(.95-.05*bn,.55,.9);for(const s of g.shots)if(s.k==='tide'){const z=s.r*3.7*(.85+.15*Math.min(1,(1.15-s.t)*5));c.save();c.translate(s.x,s.y);c.rotate(s.a);if(Math.cos(s.a)<-.01)c.scale(1,-1);c.globalAlpha=Math.min(1,s.t*3);mid(c,'ax'+tier(s.L||1),4,z);c.restore()}c.globalAlpha=1;VA=1;
 // 陣
 CP=0; WVIS=vis;worldBack(c,t);drawSpring(c,t);if(g.altars.length){const A=g.altars;if(g.arr>0){c.globalAlpha=Math.min(1,g.arr);c.beginPath();A.forEach((a,i)=>i?c.lineTo(a.x,a.y):c.moveTo(a.x,a.y));c.closePath();c.fillStyle='rgba(47,143,131,.2)';c.fill();c.strokeStyle='#1fae98';c.lineWidth=4;c.setLineDash([26,7,4,7]);c.lineDashOffset=-t*50;c.stroke();c.setLineDash([]);const mx=(A[0].x+A[1].x+A[2].x)/3,my=(A[0].y+A[1].y+A[2].y)/3;c.save();c.translate(mx,my);c.rotate(t*.5);mid(c,'fx0',6,230);c.restore();c.globalAlpha=1}
  for(const a of A){c.save();c.translate(a.x,a.y);c.scale(1,.72);c.rotate(t*.6);c.globalAlpha=a.on?1:.85;mid(c,a.on?'fx0':'fx3',6,a.on?96:104);c.restore();c.globalAlpha=1;if(!a.on){c.strokeStyle='#e8950f';c.lineWidth=6;c.lineCap='round';c.beginPath();c.ellipse(a.x,a.y,42,30,0,-Math.PI/2,-Math.PI/2+TAU*a.p);if(a.p>0)c.stroke();glyph(c,'陣',a.x,a.y-34+Math.sin(t*3)*3,20,'#7d5407')}else{c.fillStyle='rgba(18,128,111,.16)';c.fillRect(a.x-9,a.y-110,18,110);dr(c,'scn',8,a.x-44,a.y-76,88);glow(c,a.x,a.y-46,22+Math.sin(t*6)*4,'#3affdc',.8)}}}
 for(const p of g.gems)if(vis(p,10)){const s=p.v>=10?30:p.v>=3?25:20,a=Math.min(1,(t-p.b)*4),hop=Math.sin(a*Math.PI)*16;c.drawImage(GEM[p.v>=10?2:p.v>=3?1:0],p.x-s/2,p.y-s/2-hop+Math.sin(t*3+p.ph)*1.5,s,s)}
 for(const p of g.items){const y=p.y+Math.sin(t*4)*3;glow(c,p.x,y,24,'#c79a4a',.45);c.fillStyle='#fffaf0';c.strokeStyle='#a87918';c.lineWidth=2.5;c.beginPath();c.arc(p.x,y,15,0,TAU);c.fill();c.stroke();glyph(c,{heal:'丹',mag:'聚',bomb:'震',ice:'寒'}[p.k],p.x,y+6,17,'#7d3a07')}
 for(const p of g.chests){const m=PIC.s4,b=Math.abs(Math.sin(t*2.6))*4;c.save();c.translate(p.x,p.y-6);c.rotate(t*.5);c.globalAlpha=.8;mid(c,'fx3',8,120);c.restore();c.globalAlpha=1;if(ready(m)){const s=m.naturalWidth/3;c.save();c.beginPath();c.arc(p.x,p.y-8-b,25,0,TAU);c.clip();c.drawImage(m,s*2,s*2,s,s,p.x-28,p.y-36-b,56,56);c.restore();c.strokeStyle='#f0b428';c.lineWidth=3;c.beginPath();c.arc(p.x,p.y-8-b,25,0,TAU);c.stroke()}}
 CP='self';if(g.ar&&g.own.aura){const L=g.own.aura,T=tier(L),q=g.ar*2.4;c.save();c.translate(g.x,g.y-8);c.globalAlpha=.13;shape(c,c=>c.arc(0,0,g.ar,0,TAU),tc(T)[0]);c.globalAlpha=.6+.08*Math.sin(t*3);c.rotate(t*.35);mid(c,'fx'+T,6,q);if(L===2||L===4||L>4){c.rotate(-t);c.globalAlpha*=.7;mid(c,'fx'+T,3,q*(.8+.07*Math.sin(t*3)))}c.restore();c.globalAlpha=1}
 // 妖怪（由上到下）
 CP=0; const fs=g.foes.filter(e=>!e.sub&&(e.boss||vis(e)));for(const p of g.pls)if(vis(p,90))fs.push({pl:p,x:p.x,y:p.y-14,r:20});for(const e of g.foes)if(e.sub)koiShade(c,e);for(const o of g.wo||[])if(o.T.k&&!o.T.flat&&vis(o,140))fs.push({wo:o,x:o.x,y:o.y+(o.ride?6:0),r:o.T.r?8:0});if(g.pet&&vis(g.pet))fs.push({pet:1,x:g.pet.x,y:g.pet.y-14,r:14});for(const b of g.bst)fs.push({bt:b,x:b.x,y:b.y-14,r:b.big?26:15});fs.sort((a,b)=>a.y-b.y);c.fillStyle='rgba(34,37,42,.2)';c.beginPath();for(const e of fs)if(e.boss!==1){c.moveTo(e.x+e.r*1.3,e.y+e.r);c.ellipse(e.x,e.y+e.r,e.r*1.3,e.r*.38,0,0,TAU)}c.fill();
 for(const e of fs){
  if(e.wo){woDraw(c,e.wo,t);continue}
  if(e.pl){const p=e.pl,j=p.fl>0?rnd(-2,2):0,cr=p.hp<p.hm*.55;if(g.area===3){c.strokeStyle='rgba(138,98,40,.5)';c.lineWidth=2;c.setLineDash([14,9]);c.beginPath();c.ellipse(p.x,p.y,120,86,0,0,TAU);c.stroke();c.setLineDash([])}const z=g.area>1?112:92,pk=pilOf(g.area);if(cr&&g.area>4)c.globalAlpha=.75;dr(c,pk[0],cr?pk[2]:pk[1],p.x-z/2+j,p.y-z*.91,z);c.globalAlpha=1;continue}
  if(e.bt){beastDraw(c,e.bt,t);continue}
  if(e.pet){CP='self';const p=g.pet,go=p.go>0,w=go||p.mv?Math.abs(Math.sin(t*12))*6:Math.sin(t*3);c.save();c.translate(p.x,p.y-24-w);c.scale(p.f,1);if(go)c.rotate(-.12);mid(c,'ax'+tier(Math.min(5,1+(g.lv>>2))),2,go?96:80);CP=0;c.restore();continue}
  if(e.wt>0){c.save();c.translate(e.x,e.y);c.rotate(e.la);c.fillStyle='rgba(208,52,42,'+(.1+.22*(1-e.wt/.5))+')';c.fillRect(0,-9,165,18);c.restore()}
  if(e.boss===1)dragon(c,e);else if(e.boss===3)koi(c,e,t);else if(e.boss>3)bigDraw(c,e,t);else if(e.boss){c.save();c.translate(e.x,e.y+26+Math.sin(t*3)*3);c.scale(g.x<e.x?-1:1,1);if(e.fl>0)c.globalAlpha=.6;dr(c,'boss',3,-76,-148,150);c.restore()}
  else{const el=e.k==='elite',s=FZ[e.k],w=t*(e.k==='fox'?13:8)+e.ph,b=e.k==='ox'||el?Math.abs(Math.sin(w*.6))*3:Math.sin(w)*3,h=e.fl>0?e.fl/.12:0,ap=Math.min(1,(t-e.b)*4);
   // 走路有起伏與傾斜，被打到會壓扁、閃白
   c.save();c.globalAlpha=ap;c.translate(e.x,e.y+e.r+4-b);c.scale((g.x<e.x?-1:1)*(1+h*.16),1-h*.16+Math.sin(w)*.025);c.rotate(Math.sin(w*.5)*.05-h*.1);{const m=foeSp(e.k,s,h>.35);if(e.sh){c.scale(1.04,.86)}if(m)c.drawImage(m,-s/2,-s,s,s)}c.restore();if(e.sh){c.strokeStyle='#3f6f92';c.lineWidth=2.5;c.setLineDash([12,5]);c.beginPath();c.ellipse(e.x,e.y-6,s*.5,s*.42,0,0,TAU);c.stroke();c.setLineDash([])}
   if(el){c.fillStyle='#14161a';c.fillRect(e.x-31,e.y-112,62,8);c.fillStyle='#e8950f';c.fillRect(e.x-29,e.y-110,58*Math.max(0,e.hp/e.hm),4)}if(e.sl>0&&!el){c.strokeStyle='#36b6e8aa';c.lineWidth=2;c.beginPath();c.ellipse(e.x,e.y+e.r,e.r*1.2,e.r*.42,0,0,TAU);c.stroke()}}}
 c.globalAlpha=1;if(g.frz>0){c.fillStyle='rgba(63,140,220,.13)';c.fillRect(X-20,Y-20,W+40,H+40)}
 for(const s of g.shots){setCP(s.k);if(s.k==='tide')continue;if(s.c)CP=s.c;c.save();c.translate(s.x,s.y);c.rotate(s.a);const T=tier(s.L||1),L=s.L||1,F='fx'+T;if(s.k==='sw'||s.k==='bird'||s.k==='charm'||s.k==='rs'){const q=s.tr||(s.tr=[]);if(g.time!==s.tm){s.tm=g.time;q.push(s.x,s.y);if(q.length>(s.k==='sw'?18:26))q.splice(0,2)}c.restore();trail(c,q,s.k==='sw'?3+L*.75:2.5+L*.5,T,.5);c.save();c.translate(s.x,s.y);c.rotate(s.a)}if(s.k==='pic')picShot(c,s,t);if(s.k==='rs'){c.rotate(Math.PI/4);mid(c,'rs',s.i,s.z)}if(s.k==='sw')mid(c,F,0,[66,72,84,90,104,128][L-1]);
  if(s.k==='charm'){c.rotate(Math.PI/2);talis(c,1.25+L*.14)}
  if(s.k==='moon'){c.globalAlpha=Math.min(1,s.t*3);const z=s.r*4.4;dr(c,F,1,-.86*z,-.49*z,z)}
  if(s.k==='beam'){c.globalAlpha=Math.min(1,s.t*3);const z=s.r*4.8;dr(c,F,4,-.88*z,-.5*z,z,z)}
  if(s.k==='beast'){const z=s.r*(L>5?5.4:4.3);c.globalAlpha=Math.min(1,s.t*4);c.rotate(-s.a);c.scale(Math.cos(s.a)<0?-1:1,1);c.rotate(Math.sin(s.a)*(L>5?.9:.45)+Math.sin(t*11)*.06);c.translate(0,L>5?0:-Math.abs(Math.sin(t*11))*7);mid(c,'ax'+T,L>5?7:2,z)}
  if(s.k==='shade'){const z=s.r*4.5;c.globalAlpha=Math.min(.95,s.t*5,(.66-s.t)*12);c.rotate(-s.a);c.scale(Math.cos(s.a)<0?-1:1,1);c.rotate(Math.sin(s.a)*.35);for(let i=2;i>=0;i--){c.save();c.globalAlpha*=[1,.34,.16][i];c.translate(-i*z*.15,0);mid(c,'ay'+T,4,z);c.restore()}}
  if(s.k==='rock'){c.rotate(-s.a+(Math.cos(s.a)<0?-1:1)*(1.35-s.t)*7);if(s.r>50)c.globalAlpha=clamp(1.15-s.r/190,.6,1);mid(c,'ax'+T,6,s.r*2.3)}
  if(s.k==='bird'){if(Math.cos(s.a)<0)c.scale(1,-1);c.scale(1,.86+.2*Math.sin(t*15+s.x*.01));mid(c,L>5?'fx3':F,5,L>5?96:64+5*L)}c.restore()}VA=1;
 CP='self';if(g.own.wheel&&g.wOn){const L=g.own.wheel,F='fx'+tier(L),one=(a,r,z,d)=>{const q=[];for(let i=11;i>=0;i--){const b=a-d*(i*.055+.12);q.push(g.x+Math.cos(b)*r,g.y-12+Math.sin(b)*r)}trail(c,q,3+L*.7,tier(L),.42);c.save();c.translate(g.x+Math.cos(a)*r,g.y-12+Math.sin(a)*r);c.rotate(a+d*Math.PI/2);mid(c,F,0,z);c.restore()};for(let i=0;i<g.wn;i++){one(g.wheel+i*TAU/g.wn,g.wr,58+7*Math.min(L,5),1);if(L>5)one(-g.wheel*.8+i*TAU/g.wn,g.wr*1.55,120,-1)}}
 for(const p of g.pools)if(p.k==='gourd'){const z=p.L>5?140:70+p.L*3;CP='wine';c.save();c.translate(p.x,p.y-z*.55+Math.sin(t*9)*3);c.rotate(Math.sin(t*14)*.1);c.globalAlpha=Math.min(1,p.t*6);mid(c,'ay'+tier(p.L),1,z);c.restore();c.globalAlpha=1}
 if(g.spin>0){const z=138*g.S.area*2.35,al=Math.min(1,g.spin*3,(3-g.spin)*6);CP='self';c.save();c.translate(g.x,g.y-12);c.scale(1,.8);c.rotate(t*13);c.globalAlpha=al*.95;mid(c,'ay2',5,z);c.rotate(-t*5);c.globalAlpha=al*.6;mid(c,'nh1',6,z*.72);c.restore()}
 for(const f of g.fx)if(!low(f)){CP=f.c||KIND[f.k]||'self';fxDraw(c,f)}CP=0;
 for(const p of g.pt){c.globalAlpha=Math.min(1,p.t/p.T*1.6);c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r*(.4+.6*p.t/p.T),0,TAU);c.fill()}c.globalAlpha=1;
 relicDraw(c,false);skyFront(c,X,Y,t);sceneFront(c,X,Y,t);worldFront(c,t);
 // 紅色警示永遠蓋在自己的特效上面
 c.globalAlpha=1;for(const h of g.haz){const u=1-h.t/h.T;c.fillStyle='rgba(200,45,35,.16)';c.strokeStyle='#d0342a';c.lineWidth=2.5;if(h.k==='c'){c.beginPath();c.arc(h.x,h.y,h.r,0,TAU);c.fill();c.stroke();c.fillStyle='rgba(214,45,30,.36)';c.beginPath();c.arc(h.x,h.y,h.r*u,0,TAU);c.fill()}else{c.save();c.translate(h.x,h.y);c.rotate(h.a);c.fillRect(0,-h.w/2,h.l,h.w);c.strokeRect(0,-h.w/2,h.l,h.w);c.fillStyle='rgba(214,45,30,.36)';c.fillRect(0,-h.w/2,h.l*u,h.w);c.restore()}}
 // 主角永遠畫在特效上層，才找得到自己
 if(g.lv>7)c.drawImage(HALO,g.x-55,g.y-92,110,110);meDraw(c);relicFeet(c);hero(c);meFx(c);
 for(const b of g.eb){c.save();c.translate(b.x,b.y);c.fillStyle='rgba(190,40,26,.28)';c.beginPath();c.arc(0,0,13,0,TAU);c.fill();if(g.area){c.rotate(Math.atan2(b.vy,b.vx));mid(c,shotOf(g.area),5,g.area>1&&g.area!==5?44:38)}else{c.rotate(t*4);mid(c,'boss',4,46)}c.restore()}
 // 傷害數字：彈出、描邊，會心更大
 c.textAlign='center';c.lineJoin='round';for(const s of g.txt){const u=1-s.t/s.T,z=(u<.18?1.7-u*3.9:1)*(s.cr?27:17);c.globalAlpha=Math.min(1,s.t*4);c.font=`700 ${z|0}px "LXGW WenKai TC",serif`;c.lineWidth=s.cr?5:3.5;c.strokeStyle='#fbf4e2';c.strokeText(s.v,s.x,s.y);c.fillStyle=s.cr?'#a8281a':INK;c.fillText(s.v,s.x,s.y)}c.globalAlpha=1;
 // 陣眼、寶箱方向
 for(const a of [...g.altars.filter(a=>!a.on),...g.chests,...(g.spr?[g.spr]:[])])if(!vis(a,-20)){const q=Math.atan2(a.y-g.y,a.x-g.x),r=Math.min((W/2-26)/Math.abs(Math.cos(q)||.01),(H/2-130)/Math.abs(Math.sin(q)||.01));c.save();c.translate(g.x+g.lx+Math.cos(q)*r,g.y+g.ly+Math.sin(q)*r);c.rotate(q);shape(c,c=>{c.moveTo(15,0);c.lineTo(-9,-11);c.lineTo(-4,0);c.lineTo(-9,11)},'#8a5a00');c.restore()}
 if(g.fl>0){c.fillStyle=`rgba(255,252,240,${g.fl*.5})`;c.fillRect(X-20,Y-20,W+40,H+40)}
 if(JOY.on&&JOY.mv){c.setTransform(DP,0,0,DP,0,0);const x=JOY.x,y=JOY.y;c.strokeStyle='#22252a55';c.lineWidth=2;c.beginPath();c.arc(x,y,48,0,TAU);c.stroke();c.lineWidth=5;c.lineCap='round';c.strokeStyle='#12806fcc';const a=Math.atan2(G.dy,G.dx);c.beginPath();c.arc(x,y,48,a-.5,a+.5);c.stroke();c.fillStyle='#22252acc';c.beginPath();c.arc(x+G.dx*38,y+G.dy*38,19,0,TAU);c.fill();c.strokeStyle='#efe6d2';c.lineWidth=2;c.beginPath();c.arc(x+G.dx*38,y+G.dy*38,14,0,TAU);c.stroke()}}
const PIC={s4:load('s4')};
function glyph(c,s,x,y,z,col){c.fillStyle=col;c.font=`700 ${z}px "LXGW WenKai TC","DFKai-SB",serif`;c.textAlign='center';c.fillText(s,x,y)}
// 主角：袍決定造型、冠是頭後光環、靴是足跡
function hero(c){const g=G,t=g.time||0,hq=g.eq.hat[1],k=g.atk*g.atk;c.fillStyle='rgba(34,37,42,.24)';c.beginPath();c.ellipse(g.x,g.y+2,17,6,0,0,TAU);c.fill();aura(c);
 if(hq>2){c.save();c.translate(g.x+g.face*3,g.y-68);c.rotate(t*.25);c.lineCap='round';for(let i=0;i<(hq>4?2:1);i++){c.globalAlpha=.75;c.strokeStyle=QG[hq];c.lineWidth=i?.9:1.8;c.beginPath();c.arc(0,0,17-i*4,i*2,i*2+5.4);c.stroke()}c.restore();c.globalAlpha=1}
 c.save();c.translate(g.x+g.face*k*5,g.y+2);c.scale(g.face*(1+k*.05),1-k*.04);c.rotate(k*.1+Math.abs(g.vx)*.05);if(g.inv>0&&(t*14|0)%2&&!(g.dash>0))c.globalAlpha=.5;drawHero(c,g.lk,HH,t,g.mv);c.restore();
 if(g.ward){c.save();c.translate(g.x,g.y-30);c.rotate(t*.4);c.globalAlpha=.5;c.strokeStyle='#2f8f83';c.lineWidth=1.6;c.setLineDash([22,9]);c.beginPath();c.ellipse(0,0,31,38,0,0,TAU);c.stroke();c.restore()}
 if(g.chill>0){c.save();c.translate(g.x,g.y+2);c.scale(1,.5);c.globalAlpha=.7;mid(c,'fxc',6,60);c.restore()}
 const u=g.hp/g.hpMax;c.fillStyle='#14161acc';c.fillRect(g.x-21,g.y+9,42,7);c.fillStyle=u<.35?'#e2402f':'#25b496';c.fillRect(g.x-19.5,g.y+10.5,39*u,4);c.fillStyle='#ffffff55';c.fillRect(g.x-19.5,g.y+10.5,39*u,1.5);if(g.ch==='yan'){c.fillStyle='#14161acc';c.fillRect(g.x-21,g.y+17,42,5);c.fillStyle=g.dk>.98?'#f0c35a':'#b9822e';c.fillRect(g.x-19.5,g.y+18,39*g.dk,3)}}
// 仙品以上的武器：腳下盪開一圈礦物色的淡墨
function aura(c){const g=G,q=g.wq;if(q<3)return;const t=g.time||0;c.save();c.translate(g.x,g.y+2);c.scale(1,.4);c.strokeStyle=QG[q];for(let i=0;i<2;i++){const u=(t*.45+i*.5)%1;c.globalAlpha=.55*(1-u);c.lineWidth=3.5*(1-u)+.6;c.beginPath();c.arc(0,0,14+26*u,0,TAU);c.stroke()}c.restore();c.globalAlpha=1}
// 冰鯉：游動、躍出、潛行時只剩潭影
function koiShade(c,e){c.save();c.translate(e.x,e.y);c.rotate(e.fa||0);c.globalAlpha=.75;mid(c,'ice',2,190+Math.sin((G.time||0)*6)*6);c.restore();c.globalAlpha=1}
function koi(c,e,t){const a=e.fa||0,l=Math.cos(a)<0,z=190;c.save();if(e.fl>0)c.globalAlpha=.88;if(e.leap>0){const u=1-e.leap/.55;c.translate(e.x,e.y+20-Math.sin(u*Math.PI)*70);if(l)c.scale(-1,1);dr(c,'ice',1,-z*.6,-z*.95,z*1.2)}else{c.translate(e.x,e.y-14+(e.stun>0?0:Math.sin(t*4)*4));if(l)c.scale(-1,1);const q=l?Math.PI-a:a,r=Math.atan2(Math.sin(q),Math.cos(q));c.rotate(r*.8+(e.stun>0?Math.sin(t*20)*.06+.35:Math.sin(t*7)*.05));mid(c,'ice',0,z)}c.restore();c.globalAlpha=1;if(e.stun>0)glyph(c,'暈',e.x,e.y-66,24,'#a02417')}
// 墨蛟：一節節身體沿路徑排好，再疊上龍頭
function dragon(c,e){const s=e.seg;if(e.fl>0)c.globalAlpha=.72;for(let i=s.length-1;i>=0;i--){const p=s[i-1]||e,a=Math.atan2(p.y-s[i].y,p.x-s[i].x),tail=i===s.length-1,z=tail?96:84-i*3.6;c.save();c.translate(s[i].x,s[i].y);if(tail)c.rotate(a+Math.PI);else c.rotate(a);if(Math.cos(a)<0)c.scale(1,-1);tail?dr(c,'boss',2,-12,-z*.8,z):dr(c,'boss',1,-z*.36,-z*.62,z*.72,z);c.restore()}
 const a=Math.atan2(G.y-e.y,G.x-e.x),z=138;c.save();c.translate(e.x,e.y);if(Math.abs(a)>Math.PI/2){c.scale(-1,1);c.rotate(clamp(Math.PI-Math.abs(a),0,1)*(a>0?1:-1)*.8)}else c.rotate(clamp(a,-1,1)*.8);c.translate(0,Math.sin((G.time||0)*4)*2);dr(c,'boss',0,-z*.5,-z*.66,z);c.restore();c.globalAlpha=1}
function fxDraw(c,f){if(f.t>f.T||f.k==='wait')return;const u=clamp(1-f.t/f.T,0,1),T=tier(f.L||1),F='fx'+T;c.globalAlpha=1-u;c.save();if(f.k==='pic'||f.k==='toss2'||f.k==='word')picFx(c,f,u);
 if(f.k==='cone'){const e=1-(1-Math.min(1,u*2.6))**2,z=f.r*1.12*e;c.translate(G.x,G.y-20);c.rotate(f.a);c.scale(1,f.h/.5*(.92+.1*Math.sin(u*40)));c.globalAlpha=Math.min(1,(1-u)*2.6);dr(c,'ay'+T,0,-.02*z,-.5*z,z);c.globalAlpha*=.5;c.scale(1,-1);dr(c,'ay'+T,0,-.02*z,-.4*z,z*.8)}
 if(f.k==='drake'){const A=f.a+u*TAU*2;c.translate(G.x,G.y-14);c.rotate(A);c.globalAlpha=Math.min(.95,(1-u)*5,u*9);mid(c,'ay3',6,f.r*2.75*Math.min(1,.6+u*4))}
 if(f.k==='toss'){const x=lerp(f.sx,f.x,u),y=lerp(f.sy,f.y-20,u)-Math.sin(u*Math.PI)*70;c.globalAlpha=1;c.translate(x,y);c.rotate(u*TAU);mid(c,'ay'+T,1,(f.L>5?90:52)+20*u)}
 if(f.k==='whirl'){c.translate(f.x,f.y);c.rotate(u*5);c.globalAlpha=Math.min(1,(1-u)*2);mid(c,'ay'+T,5,f.r*2.3*(.7+.3*u))}
 if(f.k==='net'){c.translate(f.x,f.y);c.rotate(u*.6);c.globalAlpha=Math.min(1,(1-u)*2);const e=u<.4?u/.4:1-(u-.4)*.9;mid(c,'ay'+T,8,f.r*2.1*e)}
 if(f.k==='hook'){const E=f.e;if(!E.dead){f.x=E.x;f.y=E.y}const o=f.fr,sx=o?o.x:G.x,sy=o?o.y-8:G.y-30,q=Math.min(1,u*3),x=lerp(sx,f.x,q),y=lerp(sy,f.y-8,q),a=Math.atan2(y-sy,x-sx),col=tc(T);c.globalAlpha=Math.min(1,(1-u)*3);c.lineCap='round';c.strokeStyle=col[2];c.lineWidth=4.2;c.beginPath();c.moveTo(sx,sy);c.lineTo(x,y);c.stroke();c.strokeStyle=col[1];c.lineWidth=1.8;c.setLineDash([5,5]);c.stroke();c.setLineDash([]);c.translate(x,y);c.rotate(a);mid(c,'ay'+T,3,44+T*5)}
 if(f.k==='boom'){const e=1-(1-u)**4,K=f.i>4?['fxc',7]:BOOM(f.c),k=K[0]==='fxc'?'fxc':K[0]+T;c.translate(f.x,f.y);if(K[0]==='ay')c.scale(1,.74);c.rotate((f.x*7|0)%6+u*.3);c.globalAlpha=Math.min(1,(1-u)*1.8);mid(c,k,K[1],f.r*(.9+1.35*e));if(T>1&&K[0]!=='fxc'){c.globalAlpha=(1-u)*.8;mid(c,'fx'+T,3,f.r*(1.2+1.6*e))}}
 if(f.k==='rune'||f.k==='seal'){c.translate(f.x,f.y);c.rotate(-u*1.5);mid(c,'fx3',6,f.r*2.3*(f.k==='seal'?.3+.9*u:1+u*.4))}
 if(f.k==='wave'){const r=Math.max(1,f.r*u),n=5+T,z=Math.max(26,r*.78);c.translate(f.x,f.y);c.globalAlpha=Math.min(1,u*6,(1-u)*2);for(let i=0;i<n;i++){c.save();c.rotate(i*TAU/n+(f.r|0)%3+u*.5);c.translate(r*.74,0);mid(c,'nh'+T,8,z);c.restore()}c.globalAlpha*=.5;c.strokeStyle=tc(T)[0];c.lineWidth=1.6+T*.5;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
 if(f.k==='ring'){const K=RING(f.c);c.translate(f.x,f.y);c.globalAlpha=Math.min(1,(1-u)*1.8);c.rotate(u*.8+(f.x|0)%6);mid(c,K[0]+(f.n??0),K[1],f.r*Math.sqrt(u)/.4)}
 if(f.k==='arc'){const full=f.h>3,z=f.r/.39,n=full?1:Math.min(1,f.h/1.15),e=1-(1-Math.min(1,u*1.9))**2.4,o=Math.max(0,u*1.7-.7),s0=-2.35,sp=4.7;c.translate(G.x,G.y-14);c.rotate(f.a+(full?u*2.4*f.dir:0));c.scale(1,f.dir*n);const one=()=>{c.save();c.beginPath();c.moveTo(0,0);c.arc(0,0,z*.62,s0+sp*o,s0+sp*Math.max(o,e));c.closePath();c.clip();dr(c,F,1,-.5*z,-.49*z,z);c.restore()};c.globalAlpha=Math.min(1,(1-u)*2.6);one();if(full){c.rotate(Math.PI);one()}}
 if(f.k==='tal'){const x=lerp(f.sx,f.x,u),y=lerp(f.sy,f.y,u)-Math.sin(u*Math.PI)*60,z=1.6+T*.45;c.globalAlpha=1;c.translate(x,y);c.rotate(u*9);talis(c,z)}
 if(f.k==='meteor'){const x=f.x+(1-u)*120,y=f.y-(1-u)*330,z=86+14*(f.L||1);c.globalAlpha=.6*u;c.strokeStyle='#a8281a';c.lineWidth=2.5;c.beginPath();c.ellipse(f.x,f.y,34*u,21*u,0,0,TAU);c.stroke();c.globalAlpha=1;c.translate(x,y);c.rotate(.35);dr(c,'fxc',8,-z/2,-z*.88,z)}
 if(f.k==='giant'){const v=u*u,y=f.y-(1-v)*520;c.globalAlpha=.7*u;c.save();c.translate(f.x,f.y);c.rotate(u*2);mid(c,'fx3',6,f.r*2.4);c.restore();c.globalAlpha=1;if(f.s==='劍'){c.translate(f.x,y-150);c.rotate(Math.PI/2);mid(c,'fx3',0,350)}else if(f.s==='山'){dr(c,'ax3',6,f.x-f.r*1.15,y-f.r*1.95,f.r*2.3)}else{c.fillStyle='#f0cf6c';c.fillRect(f.x-42,y-150,84,150);c.strokeStyle='#8a2f1c';c.lineWidth=5;c.strokeRect(f.x-36,y-144,72,138);glyph(c,f.s,f.x,y-50,66,'#a02417')}}
 if(f.k==='nova'){const e=1-(1-u)**3;c.translate(f.x,f.y);c.scale(1,.82);c.rotate((f.r|0)%6+u*.25);c.globalAlpha=Math.min(1,(1-u)*2);mid(c,'ax'+T,0,f.r*2.25*(.35+.65*e))}
 if(f.k==='fall'||f.k==='stuck'){const s=f.k==='stuck',z=[84,88,94,100,110,124][(f.L||1)-1],y=f.y-(s?0:(1-u*u)*300);c.globalAlpha=s?Math.min(1,(1-u)*1.6):Math.min(1,u*3);if(s){c.beginPath();c.rect(f.x-z,f.y-z*1.2,z*2,z*1.2);c.clip()}dr(c,'ax'+T,1,f.x-z/2,y-z*(s?.8:.96),z)}
 if(f.k==='grow'){const z=f.r*(f.L>2?3.3:2.9),g=Math.min(1,u*5),h=z*(1-(1-g)**2);c.globalAlpha=Math.min(1,(1-u)*2.4);c.translate(f.x,f.y);dr(c,'ax'+T,5,-z/2,-h*.93,z,h)}
 if(f.k==='ice'){const r=f.r*(.45+.75*Math.sqrt(u))*2.5;c.translate(f.x,f.y);c.globalAlpha=Math.min(1,(1-u)*2);mid(c,'fxc',6,r)}
 if(f.k==='wisp'){c.translate(f.x,f.y-u*60);c.globalAlpha=Math.min(1,(1-u)*1.6);mid(c,'fxc',7,70+u*50)}
 if(f.k==='cut'){c.translate(f.x,f.y);c.rotate(f.a+.8);c.scale(1.25,.42);c.globalAlpha=Math.min(1,(1-u)*2);mid(c,F,8,(70+T*16)*(.7+.5*u))}
 if(f.k==='spark'){c.translate(f.x,f.y);c.rotate(f.a);c.globalAlpha=Math.min(1,(1-u)*2);if(f.cr){mid(c,'fx3',8,130*(.6+.5*u));c.rotate(.7);c.scale(1.5,.2);mid(c,'fx3',8,130)}else mid(c,F,8,(46+T*7)*(.6+.6*u))}
 if(f.k==='petal'){const n=M2(G.lk),i=n<0?LKS.indexOf(G.lk):n,e=1-(1-u)**2,up=n<0&&(i===4||i===7);c.translate(f.x+f.vx*e+Math.sin(u*5+f.a)*9,f.y+f.vy*e+(up?-46:34)*u);c.rotate(up?Math.sin(u*4+f.a)*.35:f.a+f.w*u);c.globalAlpha=Math.min(1,u*8,(1-u)*2)*.92;mid(c,n<0?'mot':'mot2',i,f.z*(up?1.25:1))}
 if(f.k==='spirit'){c.translate(f.x,f.y-20);c.globalAlpha=Math.min(1,u*5,(1-u)*1.7)*.52;mid(c,'spi',f.i,f.r*(2+.35*u))}
 if(f.k==='die'){const s=f.s*(1+u*.18),w=foeSp(f.i,f.s,u<.35);c.translate(f.x+f.vx*u,f.y+f.vy*u-u*7);c.scale(f.f*(1+u*.2),1-u*.55);c.rotate(-u*.35);c.globalAlpha=(1-u)**.8;if(w)c.drawImage(w,-s/2,-s,s,s)}
 if(f.k==='bolt'&&!f.red){const w=128+(f.L||1)*16,h=w*2.1,b=.83;c.translate(f.x,f.y);c.beginPath();c.rect(-w,-h*b,w*2,h*Math.min(1,u*5+.25));c.clip();c.globalAlpha=Math.min(1,(1-u)*1.9);if((f.s||0)%2)c.scale(-1,1);dr(c,F,7,-w/2,-h*b,w,h);if(T){c.scale(-1,1);c.globalAlpha*=.6;dr(c,F,7,-w*.36,-h*b,w*.72,h)}}
 else if(f.k==='bolt'||f.k==='arcs'){const L=f.L||1,r=seeded(f.s||5),x=f.x2??f.x,y=f.y2??f.y,X=f.x2!==undefined?f.x:f.x+30,Y=f.y2!==undefined?f.y:f.y-380,P=[[X,Y]];for(let i=1;i<10;i++)P.push([lerp(X,x,i/10)+(r()-.5)*46,lerp(Y,y,i/10)+(r()-.5)*16]);P.push([x,y]);const w=(f.red?7:5+L*1.7)*(1-u*.7),line=(p,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()},col=f.red?'#d0342a':tc(T)[0];c.globalAlpha=Math.min(1,(1-u)*1.8)*.3;line(P,w*3,col);c.globalAlpha=Math.min(1,(1-u)*1.8);line(P,w,col);line(P,w*.35,'#fffdf0')}
 if(f.k==='after'){c.translate(f.x,f.y);c.scale(f.f,1);c.globalAlpha=.4*(1-u);drawHero(c,G.lk,HH,1,1)}
 if(f.k==='orbs'){const r=f.r*(.2+.85*u),al=Math.min(1,(1-u)*1.8);[['#f0cf7c','#b9872f','#6b4710'],['#9fd6b4','#3f8a6a','#1b4636'],['#a5c8ea','#2f62a0','#163258'],['#f0a48e','#b03a28','#5f160e'],['#d9bd98','#8a6a48','#46321d']].forEach(([hi,md,lo],i)=>{const a=i*TAU/5+u*4,at=(q,d)=>[f.x+Math.cos(q)*(r+d),f.y-20+Math.sin(q)*(r+d)];
  for(const[w,co,k]of[[10,md,.5],[4,hi,.7]]){c.globalAlpha=al*k;c.fillStyle=co;c.beginPath();for(let j=0;j<=14;j++)c.lineTo(...at(a-j*.065,w*(1-j/14)));for(let j=14;j>=0;j--)c.lineTo(...at(a-j*.065,-w*(1-j/14)));c.fill()}
  const[x,y]=at(a,0),g=c.createRadialGradient(x-4,y-5,1,x,y,13);g.addColorStop(0,'#fffaf0');g.addColorStop(.22,hi);g.addColorStop(.62,md);g.addColorStop(1,lo);c.globalAlpha=al;c.fillStyle=g;c.beginPath();c.arc(x,y,12.5,0,TAU);c.fill()})}
 c.restore();if(f.k==='seal'){c.globalAlpha=1-u;c.strokeStyle='#fff6cf';c.lineWidth=8;c.font='700 150px "LXGW WenKai TC",serif';c.textAlign='center';c.strokeText('定',f.x,f.y+50);glyph(c,'定',f.x,f.y+50,150,'#a06400')}
 c.globalAlpha=1}
