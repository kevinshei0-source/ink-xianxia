// 專武：獨立一格，和武器同時生效。不寫傷害加成，每一階都改變打法。
// 傷害跟著武器品質走（o.rl），專武自己造成的斬殺不會再替自己蓄力
const RL={
 qing:{n:'藏鋒劍匣',i:0,s:'收劍，開匣',L:[
  ['十二歸匣','飛劍命中後會飛回劍匣。收滿十二把就開匣，十二劍一起追斬。帶別的武器時，每次出招收一把。'],
  ['百川納鋒','天外劍雨與護身劍輪的劍也會回匣，收劍變快。'],
  ['劍影護身','匣中每有一把劍，就能替你擋下一顆妖彈。'],
  ['乘風開匣','放出御劍乘風時立刻開匣，不必等滿。'],
  ['十二劍陣','開匣時再佈下劍陣，圍住妖王或最密的妖群，輪流穿刺三輪。']]},
 yan:{n:'斷嶽刀鞘',i:1,s:'藏刀，拔刀',L:[
  ['藏鋒一斬','近身斬妖或砍中妖王會積刀勢。滿了自動拔刀，斬開前方一大片，對妖王特別重。'],
  ['以傷養刀','受傷也會積刀勢。拔刀的瞬間無敵。'],
  ['十字斷嶽','刀勢要存滿兩段才出鞘，改成兩刀交叉的十字斬，並把妖怪斬到定住。'],
  ['一刀入醉','一次拔刀斬殺五隻以上，醉意直接全滿。'],
  ['斷痕未冷','拔刀會在地上留下斷痕，三秒後沿原路再斬一次。']]},
 mo:{n:'山海圖卷',i:2,s:'收妖，放獸',L:[
  ['收妖入畫','每斬三十隻妖就放出一隻墨狼，最多同時三隻。打妖王也會收集墨跡。墨狼的打法跟著最後收進的妖怪走。'],
  ['窮奇出卷','斬殺精怪必定放出窮奇。窮奇會把妖怪引到自己身邊。'],
  ['墨盡成牢','墨獸消失時留下一座墨牢，困住四周的妖怪。'],
  ['咒起獸奔','放出定身咒時，所有墨獸立刻撲擊，定身期間不停地撲。'],
  ['墨蛟入畫','斬過墨蛟之後，三隻墨獸都在場又再蓄滿，就召出墨蛟橫掃全場。']]},
 li:{n:'五行靈環',i:3,s:'湊屬性，起反應',L:[
  ['五行相生','接連放出兩種不同屬性的法術，就觸發相生反應。'],
  ['簫補五行','每次吹簫，會補上目前缺的那一種屬性。'],
  ['生生之地','反應會留下屬性場地。場地還在時，同屬性的法術範圍更大。'],
  ['輪轉重現','放出五行輪轉時，把出現過的反應全部再放一次。'],
  ['五行歸元','五種屬性全亮，就有五道反應依序掃過全場。']]}};
// 妖怪種類決定墨狼打法
const MOK={ghost:'撲咬',fox:'連撲',ox:'撞飛',crow:'吐墨',lamp:'自爆',elite:'撲咬'};
// 五行：0 木 1 火 2 土 3 金 4 水。第 i 種反應＝i 生 i+1
const WX=['木','火','土','金','水'],WXC=['wood','fire','earth','gold','water'],WXK=['#4c7a3a','#b4441e','#85673f','#a3781f','#1f7478'],
 WXE={vine:0,twister:0,bloom:0,fire:1,butter:1,lava:1,rock:2,shuttle:3,bell:3,wave:4},
 RX=[['木生火','林火','火順著妖怪一路燒過去'],['火生土','熔岩','岩柱拔地而起，定住妖怪'],['土生金','飛刃','十道金刃追著妖怪飛'],['金生水','寒泉','湧出水圈，抹掉妖彈並回血'],['水生木','瘋長','藤蔓從一隻蔓延到一群']];
// 天下九大神劍。a、l＝在哪一境第幾關第一次破關得到
const NS={
 chixiao:{n:'赤霄',i:2,a:2,l:3,d:'劍路燃起赤火'},
 yuchang:{n:'魚腸',i:6,a:2,l:6,d:'專找妖王與精怪，貼身連刺六下'},
 longyuan:{n:'龍淵',i:4,a:2,l:10,d:'化成水渦，把妖怪捲成一團再絞碎'},
 taie:{n:'太阿',i:3,a:3,l:3,d:'劍威震退四周，並打斷妖王的招式'},
 ganjiang:{n:'干將莫邪',i:5,a:3,l:6,d:'雌雄雙劍互相追逐，中間的妖怪都被斬'},
 zhanlu:{n:'湛盧',i:1,a:3,l:10,d:'一道墨痕橫貫畫面，殘血的小妖直接斬殺'},
 chunjun:{n:'純鈞',i:7,a:4,l:3,d:'複製這次開匣的另一把神劍'},
 chengying:{n:'承影',i:8,a:4,l:6,d:'看不見的劍，同一路線過一會再斬一次'},
 xuanyuan:{n:'軒轅',i:0,a:4,l:10,d:'巨劍落下，留下一片聖域，域內妖彈消失'}};
const rk=n=>G.rk>=n,RD=()=>34+3.2*G.lv;
SH.rl=load('rl');SH.rs=load('rs');COL.rl=COL.rs=3;
function relicInit(g,M){Object.assign(g,{rk:M.rl||0,box:M.box||[],rv:0,rfx:[],bst:[],tq:null,rT:{},rsh:0,lit:[0,0,0,0,0],rx:{},rf:{},lel:-1,rA:0,ink0:'ghost',jiao:0,rkb:0,rn:0})}
const rgap=(k,s)=>{const g=G,n=g.time||0;if(g.rT[k]>n)return 0;g.rT[k]=n+s;return 1},rfx=o=>{o.T=o.t;G.rfx.push(o);return o},
 rhit=(e,d,o)=>hit(e,d,{rl:1,...o}),rnear=(x,y,r,d,o)=>{chipIn(x,y,r,3);near(x,y,r,e=>rhit(e,d,o))},
 rban=(a,b)=>{if(!G.rn++)ban(a,b,'sm')};
// 專武的目標：妖王優先，其次最密的妖群
const rmark=(r=110)=>{const b=G.boss;if(b&&!b.sub&&!b.dead)return b;const q=crowd(1,r)[0];return q&&(q.e.dead?q:q.e)};
const inLine=(x,y,a,l,w,f)=>{const c=Math.cos(a),s=Math.sin(a);near(x+c*l/2,y+s*l/2,l/2+w,e=>{const u=e.x-x,v=e.y-y,p=u*c+v*s;if(p>-e.r&&p<l+e.r&&Math.abs(v*c-u*s)<w+e.r)f(e)})};

// ---- 青霜：劍匣 ----
function boxIn(x,y){const g=G;if(g.rv>=12||!rgap('in',rk(2)?.3:.42))return;rfx({t:.32,x,y,dw(c,u){const a=Math.atan2(g.y-30-y,g.x-x);c.translate(lerp(x,g.x,u*u),lerp(y,g.y-30,u*u));c.rotate(a);c.globalAlpha=.75*(1-u*.5);CP='self';mid(c,'fx1',0,50)},end(){g.rv=Math.min(12,g.rv+1)}})}
function openBox(){const g=G,q=closest(12,g.x,g.y,620);if(!q.length)return 0;g.rv=0;g.rsh=0;rban('開匣','十二劍出鞘');SFX.act();g.shake=Math.max(g.shake,5);const d=RD()*.95,o=-Math.PI/2;
 rfx({t:.5,dw(c,u){c.translate(g.x,g.y-34);c.globalAlpha=Math.min(1,(1-u)*2)*.9;CP='self';for(let i=0;i<12;i++){c.save();c.rotate(o+(i-5.5)*.2);c.translate(44+40*Math.min(1,u*3),0);mid(c,'fx2',0,62);c.restore()}}});
 for(let i=0;i<12;i++)later(.16+i*.045,()=>{const b=g.boss&&!g.boss.sub&&i%2?g.boss:q[i%q.length];shoot({k:'sw',rl:1,x:g.x+(i-5.5)*9,y:g.y-44,a:o+(i-5.5)*.2,v:560,d,pc:6,hm:b,r:15,L:5,t:1.9,cut:1,rh:.5})});
 const B=g.box.filter(k=>NS[k]);B.forEach((k,i)=>later(.1+i*.3,()=>{let z=k;if(k==='chunjun'){const a=B.filter(x=>x!==k);z=a.length?one0(a):0}nsword(k,z)}));
 if(rk(5))later(.45,swordRing);return 1}
const one0=a=>a[Math.random()*a.length|0];
// 劍陣：十二劍圍成一圈，三輪穿刺
function swordRing(){const g=G,m=rmark(130);if(!m)return;const R=120*g.S.area;let x=m.x,y=m.y,n=0;SFX.tal();
 rfx({t:2.1,up(){if(m.hp>0&&!m.dead){x=m.x;y=m.y}const u=1-this.t/this.T;if(u>.22+n*.25&&n<3){n++;SFX.cut();g.shake=Math.max(g.shake,4);rnear(x,y,R,RD()*1.9,{kb:0});near(x,y,R,e=>{if(!e.boss)e.ho=Math.max(e.ho||0,.7)})}},
  dw(c,u){const s=(u-.22)/.25,f=s>0&&u<.97?(s%1):0,w=f<.35&&s>0?Math.sin(f/.35*Math.PI):0;c.translate(x,y-8);c.globalAlpha=Math.min(1,u*8,(1-u)*6);CP='self';for(let i=0;i<12;i++){const a=i*TAU/12+u*1.6;c.save();c.rotate(a);c.translate(R*(1-1.1*w),0);c.rotate(Math.PI);mid(c,'fx2',0,74);c.restore()}}})}
// 神劍出鞘。k 是哪一把，z 是用哪一把的招式（純鈞會複製別人）
function nsword(k,z){const g=G,A=g.S.area,D=RD(),I=NS[k].i,m=rmark();if(!m)return;const x=m.x,y=m.y,a=Math.atan2(y-g.y+30,x-g.x);SFX.cut();
 const sw=(c,z,a)=>{c.rotate(a+Math.PI/4);mid(c,'rs',I,z)},fly=o=>shoot({k:'rs',i:I,z:118,rl:1,x:g.x,y:g.y-30,a,v:620,pc:99,r:30*A,t:.8,d:D*2,L:5,...o});
 if(z==='chixiao')return fly({d:D*2,ai(s,dt){if((s.ft=(s.ft||0)-dt)<=0){s.ft=.07;g.pools.push({x:s.x,y:s.y+14,r:42*A,t:2.6,d:D*.28,tk:0,L:4,rl:1})}}});
 if(z==='yuchang'){const t=g.boss&&!g.boss.sub?g.boss:g.foes.filter(e=>!e.dead&&!e.sub&&seen(e)).sort((p,q)=>q.hp-p.hp)[0];if(!t)return;for(let i=0;i<6;i++)later(i*.11,()=>{if(t.dead)return;const b=i*2.4;rhit(t,D*1.25);cutAt(t.x,t.y,b,5);rfx({t:.16,dw(c,u){c.translate(t.x+Math.cos(b)*(70-90*u),t.y-10+Math.sin(b)*(70-90*u));c.globalAlpha=1-u*.5;sw(c,76,b+Math.PI)}});SFX.cut()});return}
 if(z==='longyuan'){const r=135*A;let n=0;SFX.wave();return rfx({t:1.7,lo:1,up(dt){near(x,y,r,e=>{if(e.boss)return;const u=Math.min(1,dt*(e.r>18?1.6:4));e.x+=(x-e.x)*u;e.y+=(y-e.y)*u});if((n-=dt)<=0){n=.28;rnear(x,y,r,D*.45)}},end(){rnear(x,y,r,D*1.6,{kb:10});G.fx.push({k:'boom',x,y,r:r*.8,t:.45,T:.45,L:3,c:'water'});SFX.boom()},dw(c,u){c.translate(x,y);c.scale(1,.74);CP='water';c.globalAlpha=Math.min(1,u*6,(1-u)*5)*.7;c.save();c.rotate(-u*13);mid(c,'ay2',2,r*2.1);c.restore();CP=0;c.rotate(-u*16);c.translate(r*.6,0);c.globalAlpha=Math.min(1,u*6,(1-u)*5);sw(c,112,-Math.PI/2)}})}
 if(z==='taie'){const r=250*A,b=g.boss;g.shake=Math.max(g.shake,10);SFX.boom();near(g.x,g.y,r,e=>{rhit(e,D*1.3,{kb:70});if(!e.boss)e.ho=Math.max(e.ho||0,.9)});for(const q of g.eb)if(D2(q.x,q.y,g.x,g.y)<r*r)q.t=0;if(b&&!b.sub&&!g.won&&D2(b.x,b.y,g.x,g.y)<(r+60)**2){b.st=b.dashT=b.dn=0;b.cast=0;b.cd=Math.max(b.cd,2);for(const h of g.haz)h.dead=1}
  return rfx({t:.6,lo:1,dw(c,u){c.translate(g.x,g.y-10);CP='earth';c.globalAlpha=Math.min(1,(1-u)*1.6);mid(c,'fx2',3,r*Math.sqrt(u)/.37*.62);CP=0;c.translate(0,-70*Math.sin(u*Math.PI));sw(c,150,-Math.PI/2)}})}
 if(z==='ganjiang'){const r=98*A;let n=0;return rfx({t:2.2,up(dt){if((n-=dt)<=0){n=.22;rnear(x,y,r,D*.5);SFX.slash()}},dw(c,u){c.translate(x,y-6);c.scale(1,.8);CP=0;c.globalAlpha=Math.min(1,u*8,(1-u)*6);for(let i=0;i<2;i++){c.save();c.rotate(u*17+i*Math.PI);c.translate(r*.72,0);sw(c,120,Math.PI/2);c.restore()}}})}
 if(z==='zhanlu'){const l=W*1.3,X=x-Math.cos(a)*l/2,Y=y-Math.sin(a)*l/2;inLine(X,Y,a,l,44*A,e=>{if(!big0(e)&&e.hp<e.hm*.35)rhit(e,e.hp*4);else rhit(e,D*2.4)});SFX.slash();g.stop=Math.max(g.stop,.05);
  return rfx({t:.55,dw(c,u){c.translate(x,y);c.rotate(a);const q=Math.min(1,u*5);for(const[o,h,k,al]of[[0,9,1,.9],[-9,3.2,.86,.6],[7,4,.93,.7],[13,1.8,.7,.45],[-15,1.4,.62,.35]]){const X=-l/2+l*q*k,w=h*(1-u*.9);c.globalAlpha=Math.min(1,(1-u)*1.8)*al;c.fillStyle='#1b1e22';c.beginPath();c.moveTo(-l/2*k,o*.3);c.quadraticCurveTo(0,o-w*2,X,o*.4);c.quadraticCurveTo(0,o+w,-l/2*k,o*.3);c.fill()}c.globalAlpha=Math.min(1,(1-u)*2);c.translate(-l/2+l*q,0);if(u<.35)sw(c,120,0)}})}
 if(z==='chengying'){const l=330*A,X=x-Math.cos(a)*l/2,Y=y-Math.sin(a)*l/2,go=n=>{inLine(X,Y,a,l,38*A,e=>rhit(e,D*1.7,{kb:3}));SFX.cut();rfx({t:.4,dw(c,u){c.translate(X,Y);c.rotate(a);c.globalAlpha=Math.min(1,(1-u)*1.6);c.strokeStyle=n?'#22252a':'#8d9aa0';c.lineWidth=n?6*(1-u)+1:3.5;c.beginPath();c.moveTo(0,0);c.lineTo(l*Math.min(1,u*4),0);c.stroke();c.translate(l*Math.min(1,u*3),0);sw(c,104,0)}})};go(0);return later(.8,()=>go(1))}
 if(z==='xuanyuan'){const r=128*A;return rfx({t:.45,dw(c,u){c.translate(x,y-150-(1-u*u)*480);c.globalAlpha=Math.min(1,u*4);CP=0;sw(c,330,Math.PI/2)},end(){g.shake=Math.max(g.shake,10);SFX.boom();rnear(x,y,r,D*3.2,{kb:8});G.fx.push({k:'rune',x,y,r,t:.6,T:.6});let n=.4;rfx({t:5,lo:1,up(dt){for(const b of g.eb)if(D2(b.x,b.y,x,y)<r*r)b.t=0;if((n-=dt)<=0){n=.5;rnear(x,y,r,D*.3)}},dw(c,u){c.translate(x,y);c.scale(1,.72);c.globalAlpha=Math.min(1,u*9,(1-u)*6)*.55;c.rotate(u*2);CP='gold';mid(c,'fx1',6,r*2.1)}})}})}
 return fly({d:D*2.6})}

// ---- 燕歸塵：刀鞘 ----
function blade(v){const g=G;g.rv=Math.min(rk(3)?2:1,g.rv+v)}
function draw1st(){const g=G,A=g.S.area,r=235*A,m=rmark()||closest(1)[0];if(!m||D2(m.x,m.y,g.x,g.y)>(r+30)**2&&!near2s(r))return 0;const t=D2(m.x,m.y,g.x,g.y)>(r+30)**2?closest(1)[0]:m,a=Math.atan2(t.y-g.y,t.x-g.x),x=g.x,y=g.y,two=rk(3);g.rv=0;rban('拔刀',two?'十字斷嶽':'藏鋒一斬');g.stop=Math.max(g.stop,.09);g.shake=Math.max(g.shake,9);if(rk(2))g.inv=Math.max(g.inv,.8);SFX.act();
 const cut=(a,d,echo)=>{let n=0;SFX.slash();chipIn(x,y,r,9);near(x,y,r,e=>{let q=Math.atan2(e.y-y,e.x-x)-a;q=Math.atan2(Math.sin(q),Math.cos(q));if(Math.abs(q)<1.5||D2(e.x,e.y,x,y)<60*60){rhit(e,d*(e.boss?3:1),{kb:two?0:16});if(e.dead)n++;else if(two&&!e.boss)e.ho=Math.max(e.ho||0,1)}});slashFx(x,y,a,r,echo);return n};
 let n=cut(a,RD()*(two?4.6:4.4));const fin=()=>{if(rk(4)&&n>4&&g.dk<1){sip(1);heal(g.hpMax*.04)}};
 if(two)later(.16,()=>{n+=cut(a+.9,RD()*4.6);fin()});else fin();
 if(rk(5)){rfx({t:3,lo:1,dw(c,u){for(const o of[0,.9]){c.save();c.translate(x,y);c.rotate(a+o);c.globalAlpha=.34+.2*u;c.strokeStyle='#2b1712';c.lineWidth=5;c.setLineDash([46,9,20,7]);c.beginPath();c.arc(-r*.25,0,r*.86,-.95,.95);c.stroke();c.restore()}},end(){if(g.over||g.won)return;cut(a,RD()*4.2,1);later(.14,()=>cut(a+.9,RD()*4.2,1))}})}return 1}
const near2s=r=>{let n=0;near(G.x,G.y,r,()=>n++);return n};
// 圖上的弧形凸向右下，所以先轉回 45 度
function slashFx(x,y,a,r,echo){rfx({t:.5,dw(c,u){const e=1-(1-Math.min(1,u*3))**2;c.translate(x+Math.cos(a)*r*.36*e,y-10+Math.sin(a)*r*.36*e);c.rotate(a-Math.PI/4);c.globalAlpha=Math.min(1,(1-u)*2)*(echo?.8:1);CP=0;mid(c,'rl',8,r*1.75*(.72+.3*e))}})}

// ---- 書白：山海圖卷 ----
function beast(k,x=G.x,y=G.y){const g=G;if(!k){const s=g.bst.filter(b=>!b.big);if(s.length>2)return 0}g.bst.push({big:k?1:0,k:g.ink0,x:x+rnd(-30,30),y:y+rnd(-20,20),t:k?16:15,cd:.3,go:0,a:0,f:g.face,hs:new Set(),b:g.time||0});ink(x,y-10,12,170);SFX.tal();if(!k)rban('收妖入畫','墨狼出卷');else ban('窮奇出卷','替你引開妖怪','sm');return 1}
function beastStep(dt){const g=G,D=RD(),fast=rk(4)&&g.frz>0;g.tq=null;
 for(const b of g.bst){b.t-=dt;if(b.big&&!b.out)g.tq=b;if(b.t<=0){if(!b.out){b.out=1;ink(b.x,b.y-10,14,190);if(rk(3)){const R=82*g.S.area;jail(b.x,b.y,R,2.6,D*.3,3);g.pools.at(-1).rl=1}}continue}
  b.cd-=dt*(fast?3:1);const r=b.big?52:34;
  if(b.go>0){b.go-=dt;b.x+=Math.cos(b.a)*520*dt;b.y+=Math.sin(b.a)*520*dt;near(b.x,b.y,r*g.S.area,e=>{if(b.hs.has(e.id))return;b.hs.add(e.id);rhit(e,D*(e.boss?1.6:1)*(b.big?2:b.k==='fox'?.85:1.15),{kb:b.k==='ox'&&!b.big?34:6,a:b.a});cutAt(e.x,e.y,b.a,3);if(b.k==='lamp'&&!b.big&&!b.bm){b.bm=1;boom(e.x,e.y,74*g.S.area,D*.9,{rl:1})}});continue}
  if(b.cd<=0){const q=b.big?rmark():closest(4,b.x,b.y,330),e=b.big?q:one0(q||[])||(g.boss&&!g.boss.sub&&g.boss);if(e&&(b.big||D2(e.x,e.y,g.x,g.y)<430**2)){b.a=Math.atan2(e.y-b.y,e.x-b.x);b.f=Math.cos(b.a)<0?-1:1;b.hs.clear();b.bm=0;
    if(b.k==='crow'&&!b.big){b.cd=.95;for(let i=-1;i<2;i++)shoot({k:'pic',im:['b',5],rl:1,md:1,z:38,x:b.x,y:b.y-20,a:b.a+i*.22,v:400,d:D*.7,pc:2,r:13,t:.9,L:3})}
    else{b.cd=b.big?1:b.k==='fox'?.62:.85;b.go=Math.min(.42,Math.sqrt(D2(e.x,e.y,b.x,b.y))/520+.08)}continue}}
  const i=g.bst.indexOf(b),A=(g.time||0)*.5+i*2.1,X=g.x+Math.cos(A)*(b.big?100:72)-b.x,Y=g.y+Math.sin(A)*56-b.y,d=Math.hypot(X,Y);b.mv=d>14;if(d>620){b.x=g.x;b.y=g.y}else if(b.mv){const v=Math.min(d,(80+d*2)*dt);b.x+=X/d*v;b.y+=Y/d*v;b.f=X<0?-1:1}}
 g.bst=g.bst.filter(b=>b.t>0)}
function beastDraw(c,b,t){const go=b.go>0,z=b.big?128:82,w=go||b.mv?Math.abs(Math.sin(t*13+b.b))*5:Math.sin(t*3)*1.5;CP=0;c.save();c.translate(b.x,b.y+4);c.globalAlpha=.55;c.strokeStyle='#2f8f83';c.lineWidth=2;c.beginPath();c.ellipse(0,0,z*.3,z*.1,0,0,TAU);c.stroke();c.translate(0,-z*.33-w);c.scale(b.f,1);if(go)c.rotate(-.1);c.globalAlpha=Math.min(1,b.t,(t-b.b)*4);mid(c,'rl',b.big?5:6,z);c.restore();c.globalAlpha=1}
// 墨蛟橫掃全場
function inkDragon(){const g=G,f=Math.random()<.5?1:-1,y=g.y,l=W/2+230,x0=g.x-f*l,hs=new Set(),D=RD();let x=x0;ban('墨蛟入畫','橫掃全場','sm');SFX.boss();g.shake=Math.max(g.shake,7);
 rfx({t:1.7,up(){const u=1-this.t/this.T;x=x0+f*l*2*u;const Y=y+Math.sin(u*9)*46;near(x,Y,150,e=>{if(hs.has(e.id))return;hs.add(e.id);rhit(e,D*(e.boss?9:4.5),{kb:20,a:f>0?0:Math.PI});if(!e.boss)e.ho=1});for(const b of g.eb)if(D2(b.x,b.y,x,Y)<170**2)b.t=0},dw(c,u){c.translate(x,y+Math.sin(u*9)*46-20);c.scale(f,1);c.rotate(Math.cos(u*9)*.16);c.globalAlpha=Math.min(1,u*9,(1-u)*9)*.95;CP=0;mid(c,'rl',7,400)}})}

// ---- 赤璃：五行靈環 ----
function element(x){const g=G,p=g.lel;g.lit[x]=1;g.lel=x;if(p>=0&&p!==x&&rgap('rx',1.9)){const s=(x-p+5)%5;react(s<3?p:x)}
 if(g.lit.every(Boolean)){if(!rk(5)){g.lit=[0,0,0,0,0];g.lit[x]=1}else if(rgap('gy',8)){g.lit=[0,0,0,0,0];unite()}}}
function react(i,quiet){const g=G,A=g.S.area,D=RD()*.72;g.rx[i]=1;const n=(i+1)%5,q=closest(9,g.x,g.y,420);if(!q.length)return;if(!quiet)rban(RX[i][0],RX[i][1]);const at=j=>q[j%q.length],m=rmark()||at(0);
 if(i===0){SFX.fire();let p=m.hp?m:at(0);const s=[p];for(let j=0;j<8;j++){const e=closest(6,p.x,p.y,190).find(z=>!s.includes(z));if(!e)break;s.push(p=e)}for(let j=0;j<9;j++)later(j*.06,()=>{const e=s[j%s.length];if(e.dead)return;const x=e.x,y=e.y;rhit(e,D*.8);if(j<s.length)g.pools.push({x,y,r:36*A,t:1.8,d:D*.2,tk:.2,L:3,rl:1})})}
 if(i===1){SFX.boom();for(let j=0;j<3;j++){const a=j*TAU/3+rnd(1),x=m.x+Math.cos(a)*52*A,y=m.y+Math.sin(a)*40*A;later(j*.1,()=>{rnear(x,y,86*A,D*1.35,{kb:0});near(x,y,86*A,e=>{if(!e.boss)e.ho=Math.max(e.ho||0,1.2)});g.shake=Math.max(g.shake,4);fxp({im:['ax2',6],c:'earth',x,y:y+20,z:104*A,up:1,gr:1,t:.75,L:3})})}}
 if(i===2){SFX.cut();for(let j=0;j<10;j++)shoot({k:'moon',c:'gold',rl:1,x:g.x,y:g.y-16,a:j*TAU/10,v:380,d:D*.72,pc:3,r:16,hm:at(j),t:1.5,L:3})}
 if(i===3){SFX.wave();heal(g.hpMax*.035);for(const b of g.eb)if(D2(b.x,b.y,g.x,g.y)<190**2)b.t=0;for(const[x,y]of[[g.x,g.y],[m.x,m.y]]){rnear(x,y,150*A,D*(x===g.x?1.4:3),{kb:12,slow:1.5});g.fx.push({k:'ring',c:'water',x,y:y-6,r:150*A,t:.5,T:.5,n:2})}}
 if(i===4){SFX.fire();for(let j=0;j<8;j++)later(j*.06,()=>{const e=at(j);if(e.dead)return;if(j<q.length)g.fx.push({k:'grow',x:e.x,y:e.y+e.r,r:36*A,L:4,t:.7,T:.7});rnear(e.x,e.y,38*A,D*.8);if(!e.boss&&!e.dead)e.ho=Math.max(e.ho||0,.9)})}
 if(rk(3)&&!quiet){const x=m.x,y=m.y,r=84*A;g.rf[n]=(g.time||0)+4.5;let k=0;rfx({t:4.5,lo:1,up(dt){if((k-=dt)<=0){k=.5;near(x,y,r,e=>rhit(e,D*.22))}},dw(c,u){c.translate(x,y);c.scale(1,.7);const a=Math.min(1,u*9,(1-u)*6);c.globalAlpha=a*.13;shape(c,c=>c.arc(0,0,r,0,TAU),WXK[n]);c.globalAlpha=a*.6;c.strokeStyle=WXK[n];c.lineWidth=2.5;c.setLineDash([26,8]);c.beginPath();c.arc(0,0,r,u*3,u*3+TAU);c.stroke();c.setLineDash([]);c.scale(1,1/.7);c.globalAlpha=a*.5;glyph(c,WX[n],0,9,26,WXK[n])}})}}
// 五行歸元：五道反應依序掃過全場
function unite(){const g=G;ban('五行歸元','五行相生，掃蕩全場','sm');SFX.act();g.shake=Math.max(g.shake,8);const R=Math.hypot(W,H)/2;for(let i=0;i<5;i++)later(.1+i*.3,()=>{const x=g.x,y=g.y,hs=new Set();SFX.wave();react(i,1);rfx({t:.6,lo:1,up(){near(x,y,R*(1-this.t/this.T),e=>{if(hs.has(e.id))return;hs.add(e.id);rhit(e,RD()*1.15,{kb:5})})},dw(c,u){c.translate(x,y);c.globalAlpha=(1-u)*.8;c.strokeStyle=WXK[i];c.lineWidth=16*(1-u)+2;c.beginPath();c.arc(0,0,Math.max(1,R*u),0,TAU);c.stroke()}})})}

// ---- 接進戰鬥 ----
function relicPre(id){const g=G,x=WXE[id];if(g.ch==='li'&&rk(3)&&x!==undefined&&g.rf[x]>(g.time||0)&&!g.rA){g.S.area*=1.35;g.rA=(g.time||0)+.4}}
function relicCast(id,w){const g=G;if(!g.rk)return;const walk=g.wk&&g.wk[id]&&g.wk[id].t===g.time;if(w<=.5&&!walk)return;
 if(g.ch==='li'){const x=WXE[id];if(x!==undefined)element(x);else if(id===g.wp&&rk(2)){let y=(g.lel+1+5)%5;for(let k=1;k<6;k++)if(!g.lit[(g.lel+k+5)%5]){y=(g.lel+k+5)%5;break}element(y)}}
 if(g.ch==='qing'){if(id===g.wp&&id!=='sword')boxIn(g.x+rnd(-90,90),g.y-rnd(40,130));if(id==='rain'&&rk(2))for(let i=0;i<3;i++)later(.7+i*.32,()=>boxIn(g.x+rnd(-120,120),g.y+rnd(-120,60)))}}
function relicHit(e){const g=G;if(!g.rk)return;if(g.ch==='yan'&&rgap('bh',.2))blade(1/11);if(g.ch==='mo'&&rgap('bh',.2))g.rv=Math.min(30,g.rv+1)}
function relicKill(e){const g=G;if(!g.rk)return;if(g.ch==='mo'){g.ink0=e.k==='boss'?'elite':e.k;if(e.boss===1)g.jiao=1;if(e.k==='elite'&&rk(2)&&g.bst.filter(b=>b.big).length<2)beast(1,e.x,e.y);if(!g.rkb)g.rv=Math.min(30,g.rv+1)}
 if(g.ch==='yan'&&!g.rkb&&(big0(e)||D2(e.x,e.y,g.x,g.y)<180**2)&&(e.k==='elite'||rgap('kl',.13)))blade(e.k==='elite'?.4:1/20)}
function relicHurt(){if(G.ch==='yan'&&rk(2))blade(.34)}
function relicUlt(){const g=G;if(!g.rk)return;
 if(g.ch==='qing'&&rk(4))later(.45,openBox);if(g.ch==='mo'&&rk(4))for(const b of g.bst)b.cd=0;
 if(g.ch==='li'&&rk(4))Object.keys(g.rx).forEach((k,i)=>later(.3+i*.28,()=>react(+k,1)))}
function relicStep(dt){const g=G;if(!g.rk)return;const t=g.time||0;if(g.rA&&t>g.rA){g.rA=0;calc()}
 if(g.ch==='qing'){for(const s of g.shots)if(s.t<=0&&s.k==='sw'&&!s.rl&&s.hs.size)boxIn(s.x,s.y);if(rk(2)&&g.own.wheel&&g.wOn&&rgap('wh',.9))boxIn(g.x+Math.cos(g.wheel)*70,g.y+Math.sin(g.wheel)*70);
  if(rk(3))for(const b of g.eb)if(b.t>0&&g.rv>g.rsh&&D2(b.x,b.y,g.x,g.y-14)<44*44){b.t=0;g.rsh++;SFX.cut();cutAt(b.x,b.y,rnd(TAU),3)}
  if(g.rv>=12&&!g.won&&rgap('op',.5))openBox()}
 if(g.ch==='yan'&&g.rv>=(rk(3)?2:1)-1e-6&&!g.won&&rgap('op',.25))draw1st();
 if(g.ch==='mo'){beastStep(dt);if(g.rv>=30&&!g.won){if(beast())g.rv=0;else if(rk(5)&&g.jiao&&closest(1).length){g.rv=0;inkDragon()}}}
 for(const f of[...g.rfx]){f.t-=dt;if(f.up&&f.t>0)f.up(dt);if(f.t<=0&&f.end)f.end()}g.rfx=g.rfx.filter(f=>f.t>0)}
function relicDraw(c,lo){for(const f of G.rfx)if(!!f.lo===lo&&f.dw&&f.t>0){c.save();VA=1;f.dw(c,1-f.t/f.T);c.restore();CP=0;c.globalAlpha=1;c.setLineDash([])}}
// 腳邊的小標記：五行亮了幾格、匣中有幾把劍影
function relicFeet(c){const g=G,t=g.time||0;if(!g.rk)return;if(g.ch==='li')for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2+t*.4;c.globalAlpha=g.lit[i]?.95:.28;shape(c,c=>c.arc(g.x+Math.cos(a)*32,g.y+4+Math.sin(a)*12,g.lit[i]?4.2:2.6,0,TAU),WXK[i])}
 if(g.ch==='qing'&&rk(3)){const n=Math.max(0,g.rv-g.rsh);CP='self';for(let i=0;i<n;i++){const a=i*TAU/n+t*1.2;c.save();c.globalAlpha=.5;c.translate(g.x+Math.cos(a)*40,g.y-24+Math.sin(a)*34);c.rotate(a+Math.PI/2);mid(c,'fx0',0,30);c.restore()}CP=0}c.globalAlpha=1}
function relicHud(){const g=G,e=$('rlh');e.hidden=!g.rk;if(!g.rk)return;const mx={qing:12,yan:rk(3)?2:1,mo:30,li:5}[g.ch],v=g.ch==='li'?g.lit.filter(Boolean).length:g.rv;e.style.setProperty('--c',Math.min(100,v/mx*100)+'%');e.lastElementChild.textContent=g.ch==='yan'?Math.floor(v*100/mx)+'%':Math.floor(v)+'／'+mx;const k=g.ch+g.rk;if(e.dataset.k!==k){e.dataset.k=k;e.firstElementChild.innerHTML=ico('r'+g.ch)}}

// ---- 局外：取得、升階與介面 ----
const RCST=[1,1,2,2],relicOn=()=>stDone(0)>=10,relicRank=c=>relicOn()&&hasC(c)?SV.rl[c]||1:0,
 boxN=()=>{const n=relicRank('qing');return n>4?3:n>2?2:n?1:0},hasNS=k=>stDone(NS[k].a)>=NS[k].l,boxOn=()=>SV.box.filter(hasNS).slice(0,boxN()),
 relicNeed=c=>{let n=0;for(let i=(SV.rl[c]||1);i<5;i++)n+=RCST[i-1];return n},soulRoom=()=>Object.keys(CHARS).reduce((s,c)=>s+relicNeed(c),0)-SV.soul,
 canForge=c=>{const n=relicRank(c);return n>0&&n<5&&SV.soul>=RCST[n-1]};
const soulOf=(a,n)=>a<1?0:n===10?2:n===5?1:0,nsAt=(a,n)=>Object.keys(NS).find(k=>NS[k].a===a&&NS[k].l===n);
// 舊存檔：把以前破過的關應得的器魂補齊，只做一次
function relicSave(){if(SV.rl)return;SV.rl={};SV.soul=0;SV.box=[];for(let a=1;a<5;a++)for(const n of[5,10])if(stDone(a)>=n)SV.soul+=soulOf(a,n);relicBox()}
// 有空劍位就自動放進新得到的神劍
function relicBox(){SV.box=SV.box.filter(hasNS);for(const k in NS)if(SV.box.length<boxN()&&hasNS(k)&&!SV.box.includes(k))SV.box.push(k)}
// 第一次破關的獎品，回傳說明文字
function relicWin(a,n){const o=[],k=nsAt(a,n),s=Math.min(soulOf(a,n),Math.max(0,soulRoom()));if(a===0&&n===10)o.push('專武覺醒！每位角色都得到自己的專武，到「角色」的專武頁看看。');if(s){SV.soul+=s;o.push(`得到 ${s} 個器魂，可以替專武升階。`)}if(k)o.push(`得到神劍「${NS[k].n}」，可以放進沈青霜的劍匣。`);relicBox();return o}
const relicPrize=(a,n)=>n<=stDone(a)?'':[a===0&&n===10?'全角色專武覺醒':'',nsAt(a,n)?`神劍「${NS[nsAt(a,n)].n}」`:'',soulOf(a,n)?`器魂 ${soulOf(a,n)} 個`:''].filter(Boolean).join('、');
function forge(){const c=SV.ch;if(!canForge(c))return;const n=relicRank(c);SV.soul-=RCST[n-1];SV.rl[c]=n+1;did('up');relicBox();note=`升到第${CN[n]}階，新規則「${RL[c].L[n][0]}」生效`;SFX.rare();relicView(c,n)}
function slotNS(k){if(!hasNS(k))return note=`「${NS[k].n}」要第一次破${AREAS[NS[k].a].n}第${CNN[NS[k].l-1]}關才會得到`;const i=SV.box.indexOf(k);if(i>=0){SV.box.splice(i,1);note=`取出「${NS[k].n}」`}else{if(!boxN())return;while(SV.box.length>=boxN())SV.box.shift();SV.box.push(k);note=`「${NS[k].n}」入匣`;SFX.rare()}}
const relicSlot=c=>{const n=relicRank(c);return `<div class="sl rls"><button class="gt ${n?'q5':'lkd'}" data-pg="relic" aria-label="專武 ${RL[c].n}，${n?`第${CN[n-1]}階`:'未覺醒'}"><span class="in">${ico('r'+c)}</span>${n?`<s>${CN[n-1]}階</s>`:''}${canForge(c)?'<i class="upa"></i>':''}</button><strong>專武</strong><span class="nm">${RL[c].n}</span></div>`};
// 法寶立繪：專武頁上方的大圖，點一下看整張
const relicHero=c=>{const n=relicRank(c);return `<button class="rhr ${n?'':'no'}" data-rv="${c}" aria-label="看${RL[c].n}的大圖"><img src="img/rp-${c}.webp" alt=""><span class="rhn">${RL[c].n}</span><span class="rhb"><b>${n?`第${CN[n-1]}階`:'未覺醒'}</b><i>${RL[c].s}</i><em aria-hidden="true">${[0,1,2,3,4].map(i=>`<u class="${i<n?'on':''}"></u>`).join('')}</em></span></button>`};
function relicView(c,i=-1){const n=relicRank(c),[a,b]=i<0?[RL[c].n,`${CHARS[c].n}的專武。${RL[c].s}。`]:RL[c].L[i];over(`<div class="rev rpv"><img src="img/rp-${c}.webp" alt="${RL[c].n}"><div><p>${i<0?(n?`第${CN[n-1]}階`:'未覺醒'):`${RL[c].n}　升到第${CN[i]}階`}</p><h2>${a}</h2><p>${b}</p></div></div><button class="go" data-k>${i<0?'返回':'收下'}</button>`);$('ov').onclick=e=>{if(performance.now()>=lock&&(i<0||e.target.closest('[data-k]')))closeOv()}}
function relicBody(c){const R=RL[c],n=relicRank(c),F=RCST[n-1],q=boxN();return `${note?`<p class="ok" role="status">${note}</p>`:''}<p class="tip">獨立一格，和武器同時生效。武器越好，專武越強。</p>
 ${n?'':'<p class="rlk"><b>還沒覺醒</b>　破青竹山第十關，每位角色都會得到自己的專武。</p>'}
 <ol class="rll">${R.L.map(([a,b],i)=>`<li class="${i<n?'on':''}"><i>${CN[i]}</i><div><b>${a}</b><small>${b}</small></div></li>`).join('')}</ol>
 ${n>4?'<p class="ok">五階圓滿。</p>':n?`<button class="go" data-x="forge" ${canForge(c)?'':'disabled'}>${canForge(c)?`升第${CN[n]}階（花 ${F} 器魂）`:`升階需要 ${F} 器魂`}</button>`:''}
 <p class="res">${ico('_soul')}器魂 <b>${SV.soul}</b></p><p class="tip">器魂從仙緣抽到，也能用玉片換。寒潭以後，第一次破第五關得 1 個、第十關得 2 個。</p>
 ${c==='li'?`<h3>五行反應</h3><div class="wxs">${RX.map(([a,b,d],i)=>`<p><b style="color:${WXK[(i+1)%5]}">${a}　${b}</b><small>${d}</small></p>`).join('')}</div><p class="tip">${WX.map((w,i)=>w+'：'+Object.keys(WXE).filter(k=>WXE[k]===i).map(k=>TREAS[k].n).join('、')).join('。')}。</p>`:''}
 ${c==='mo'?`<h3>墨狼的打法</h3><p class="tip">最後收進雜兵是撲咬，快腿的妖怪是連撲，厚甲的會撞飛，會飛的改吐墨，燈籠妖會自爆。</p>`:''}
 ${c==='qing'?`<h3>天下九大神劍　<small>劍位 ${boxOn().length}／${q}</small></h3><p class="tip">開匣時由神劍帶頭，各出一招。劍位一階 1 個、三階 2 個、五階 3 個。點一下放入或取出。</p><div class="nss">${Object.keys(NS).map(k=>{const h=hasNS(k),on=h&&boxOn().includes(k);return `<button data-ns="${k}" class="${on?'on':''} ${h?'':'no'}" aria-pressed="${on}">${ico('n'+k)}<b>${NS[k].n}</b><small>${h?NS[k].d:`${AREAS[NS[k].a].n}第${CNN[NS[k].l-1]}關`}</small></button>`}).join('')}</div>`:''}`}
function gift7(){if(stDone(0)<10)SV.sd[0]=10;SV.clr[0]=1;joinUp();for(const c in CHARS)SV.rl[c]=5;SV.soul=0;relicBox();note='四把專武都升到五階了'}
