// 門面：標題畫面、大廳、山河圖、樂譜、墨刷轉場
// ---- 墨刷轉場：墨蓋滿畫面時才換頁 ----
const CALM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
let wiping=0;function wipe(f){if(window.BOT||CALM||wiping)return f();wiping=1;const e=$('wipe');e.className='';void e.offsetWidth;e.className='on';setTimeout(f,300);setTimeout(()=>{e.className='';wiping=0},760)}
// 手機上點「開始」時進全螢幕，網址列就不見了；不支援就略過
function bigScreen(){if(SV.fs===0||!matchMedia('(pointer:coarse)').matches)return;const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen;try{const p=f&&!document.fullscreenElement&&f.call(d,{navigationUI:'hide'});p&&p.catch&&p.catch(()=>{})}catch{}}
// ---- 標題畫面：等字和圖到齊，點一下才開始（音樂也從這裡響起）----
function titleShow(go){const e=$('title'),b=e.querySelector('button'),bar=e.querySelector('.ld i'),need=[lkOf(SV.ch),'map','paper','b-ink','b-jade'].map(im);let t0=performance.now(),ok=0,fd=0;e.hidden=false;
 try{Promise.all(['700 24px "LXGW WenKai TC"','500 16px "Noto Serif TC"'].map(f=>document.fonts.load(f,'墨染仙途入畫'))).then(()=>fd=1,()=>fd=1)}catch{fd=1}
 const tick=()=>{if(ok)return;const n=need.filter(ready).length+fd,T=need.length+1,late=performance.now()-t0>6000;bar.style.width=n/T*100+'%';if(n>=T||late){ok=1;e.classList.add('ok');b.disabled=false;b.firstElementChild.textContent='點一下，入山門'}else setTimeout(tick,80)};tick();
 b.onclick=()=>{b.onclick=null;wake();SFX.act();bigScreen();wipe(()=>{e.hidden=true;go()})}}
// ---- 大廳 ----
// 取某一境的風景當底圖。r 是高寬比、z 是放大倍數
function bandBg(a,r,z=1){const c=(BAND[a][0]+BAND[a][1])/200,h=1.5*z,y=Math.max(0,Math.min(1,(c*h-r/2)/(h-r)));return `background:url(img/${'map'}.webp) 50% ${(y*100).toFixed(1)}%/${z*100}% auto`}
const cell=(k,e,css)=>`<i class="cel" style="background-image:url(img/${k}.webp);background-position:${e%3*50}% ${(e/3|0)*50}%;${css}"></i>`;
// 秘境沒有整幅風景圖，用它自己的地面和擺設拼出來
function sideArt(a,n,big){const s=sceneOf(a,n),K=[...new Set(s[4].split(' '))].filter(c=>c[1]!=='2'),P=big?[[6,8,40],[62,4,38],[34,24,30],[78,30,30],[2,42,32],[66,56,34],[22,66,34]]:[[4,-14,34],[64,-20,36]];return `<span class="sart" style="background-image:url(img/${s[2]}.webp)">${s[3]?`<i style="position:absolute;inset:0;mix-blend-mode:multiply;background:${s[3]}"></i>`:''}${P.map(([x,y,w],i)=>{const c=K[i%K.length];return cell(shN(c),+c[1],`left:${x}%;top:${y}%;width:${w}%`)}).join('')}</span>`}
const areaArt=(a,n,r,z,big)=>a<5?`<span class="sart" style="${bandBg(a,r,z)}"></span>`:sideArt(a,n,big);
function hallView(ch){const C=CHARS[ch],a=SV.area,n=stCur(),pw=statOf(eqOut()).pw,rc=ST_REC[a][n-1],M=SV.me;
 const who=Object.entries(CHARS).map(([k,c])=>`<button data-c="${k}" class="${k===ch?'on':''} ${hasC(k)?'':'lk'}" aria-pressed="${k===ch}" aria-label="${c.n}">${face(hasC(k)?lkOf(k):k)}</button>`).join('');
 return `${M?`<button class="plt" data-j="me"><i style="background:url(img/${'jg'===meK()?'jg-f':'jb-f'}.webp) center/cover"></i><span><b>${esc(M.n)}</b><small>${RKN[meR(M)]}</small></span>${meDot()?'<u></u>':''}</button>`:''}
 <div class="crew">${who}</div>
 <div class="nmp"><h2>${C.n}</h2><small>${SRT[ch]}・${C.r}</small></div>${pv?'':orbBtn()}
 <div class="dock">${pv?`<div class="pvb"><div class="ln">${ico('p'+ch)}<p><b>${C.p}</b>　${C.pd}</p></div><div class="ln">${ico(ch)}<p><b>${C.a}</b>　${C.ad}</p></div><p class="ok">${joinT(pv)}</p></div><button class="go" id="start"><span>返回</span></button>`
 :`${hint?`<p class="tst" role="status">${hint}</p>`:SV.runs?nextBar():''}
 <div class="gate"><button class="scp" data-x="map" aria-label="開啟山河圖，目前是${stName(a,n)}">${areaArt(a,n,.34,1.15)}<span class="sct"><b>${AREAS[a].n}・${sceneOf(a,n)[1]}</b><strong>第${CNN[n-1]}關　${stg(a,n).n}</strong><small class="${pw>=rc?'':'lo'}">戰力 ${pw}／${rc}</small></span><em>換關</em></button><button id="start" aria-label="入畫，開始這一關"><span>入畫</span></button></div>`}</div>`}
// 面板上的說明文字先收起來，點「？」才展開
function tuck(p){const t=[...p.children].filter(e=>e.tagName==='P'&&(!e.className||e.className==='tip')&&e.textContent.length>16);if(!t.length)return;t.forEach(e=>e.classList.add('ex'));const h=p.querySelector('h2');if(!h||h.querySelector('.qm'))return;h.insertAdjacentHTML('beforeend','<button class="qm" aria-label="說明" aria-expanded="false">？</button>');const b=h.querySelector('.qm');b.onclick=e=>{e.stopPropagation();SFX.ui();b.setAttribute('aria-expanded',p.classList.toggle('hlp'))}}
// ---- 山河圖：整面風景，十個關卡沿著山路走 ----
const WMP=[[17,88],[41,91],[65,87],[84,76],[61,68],[35,71],[14,58],[36,47],[61,50],[79,33]];
function mapView(sel=SV.area,msg='',rule=0){if(!areaOpen(sel))sel=0;const A=AREAS[sel],ch=chSt(sel),n=stCur(sel),mx=stMax(sel),cap=pillCap(n),pw=statOf(eqOut()).pw,rc=ST_REC[sel][n-1],Q=stg(sel,n),sc=sceneOf(sel,n),pz=relicPrize(sel,n);
 const ln=WMP.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(''),dn=Math.min(10,mx),l2=WMP.slice(0,dn).map(([x,y],i)=>(i?'L':'M')+x+' '+y).join('');
 over(`<div class="wm"><div class="wma ${stDone(sel)<10?'dim':''}" style="--g:${.5*(1-stDone(sel)/10)}">${areaArt(sel,n,1.18,2.1,1)}</div>
 <div class="wmt"><button class="bk" data-a="x" aria-label="回大廳">‹</button><h2>${A.n}</h2><small>${stDone(sel)}／10</small></div>
 <div class="wmc">${CH3.map(([t],i)=>`<button data-h="${i}" class="s${ch[i]}" aria-label="${t}">${ico('_chest')}</button>`).join('')}</div>
 <div class="wmn"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${ln}"/><path class="b" d="${l2}"/></svg>${WMP.map(([x,y],i)=>{const k=i+1,s=SCENE[sel].find(q=>q[0]===k);return `<button data-sn="${k}" class="${k===n?'on':''} ${i<stDone(sel)?'dn':''} ${k>mx?'lk':''} ${k>9?'bs':''}" style="left:${x}%;top:${y}%" aria-label="第${CNN[i]}關 ${stg(sel,k).n}" aria-pressed="${k===n}"><b>${CNN[i]}</b>${s?`<small>${s[1]}</small>`:''}</button>`}).join('')}</div>
 <div class="wmd"><div class="wms">${AREAS.map((a,i)=>{const o=areaOpen(i);return `<button data-m="${i}" class="${i===sel?'on':''} ${o?'':'lk'} ${i>4?'sd':''}"><i>${areaArt(i,1,1,2)}</i><small>${a.n}</small>${o&&chSt(i).includes(1)?'<u></u>':''}</button>`}).join('')}</div>
 <div class="wmk" style="--gr:url(img/${sc[2]}.webp)"><div><b>第${CNN[n-1]}關　${Q.n}</b><p>${Q.d}</p><p class="wok">${woOf(sel,n).map(([k,m])=>`${WO[k].k?cell3(WO[k].k,WO[k].i):'<i class="cel lav"></i>'}<span>${WO[k].n}${m?'多':''}</span>`).join('')}</p>${msg?`<p class="tst" role="status">${msg}</p>`:`<small class="${pw>=rc?'':'lo'}">戰力 ${pw}／${rc}　得 ${winTick(sel,n)+(n>stDone(sel)?firstTick(n):0)} 籤</small>`}</div><button class="qm" data-rl2 aria-label="這一關的規則">？</button></div>
 <div class="wmg"><button class="pll" data-pl aria-label="續命丹，帶 ${Math.min(SV.pill,cap)}／${cap}，一顆 ${pillPrice()} 靈石">${ico('_heal')}<b>${Math.min(SV.pill,cap)}／${cap}</b><small>${SV.pill>=cap?'已滿':pillPrice()+' 靈石'}</small></button><button class="go" id="wgo" data-a="go">入畫</button></div></div>
 ${rule?`<div class="wmr"><div class="sheet"><h2>${A.n}</h2><p>${A.rule}</p>${stRules(sel,n)}<p class="jade">${stAid(n)}</p>${pz?`<p class="gold">首次破關得到 ${pz}</p>`:''}<button class="go alt">知道了</button></div></div>`:''}</div>`);
 const O=$('ov'),on=O.querySelector('.wms .on');if(on)on.parentNode.scrollLeft=on.offsetLeft-on.parentNode.clientWidth/2+30;
 O.onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()<lock)return;const d=b.dataset,re=(i,m,r)=>{mapView(i,m,r);lock=0};SFX.ui();
  if(rule)return re(sel);if('rl2'in d)return re(sel,'',1);
  if(d.m!==undefined){const i=+d.m;if(!areaOpen(i))return re(sel,i<5?`破了${AREAS[i-1].n}第五關才能去${AREAS[i].n}`:`破了${AREAS[i-5].n}第八關，秘境「${AREAS[i].n}」就會出現`);SV.area=i;save();return re(i)}
  if(d.sn){if(+d.sn>mx)return re(sel,`先破第${CNN[mx-1]}關`);SV.area=sel;SV.sl[sel]=+d.sn;save();return re(sel)}
  if('pl'in d){const ok=buyPill(n);if(ok)SFX.note(5);save();return re(sel,ok?'帶上一顆續命丹，倒下時會自動服用':SV.pill>=cap?'續命丹帶滿了，倒下時會自動服用':'靈石不夠買續命丹')}
  if(d.h!==undefined){const i=+d.h;return ch[i]===1?openCh(sel,i):re(sel,ch[i]===2?'這個寶箱開過了':`寶箱條件：${CH3[i][0]}，${CH3[i][1]}`)}
  if(d.a==='x')return closeOv();if(d.a==='go'){SV.area=sel;save();O.onclick=null;enter()}}}
// ---- 樂譜：選曲與試聽 ----
function songBook(){const H=SV.mh||'auto',W=SV.mw||'auto',row=(k,t,s,on,at)=>`<button class="sng ${on?'on':''}" data-${at}="${k}" aria-pressed="${on}"><b>${t}</b><small>${s}</small></button>`;
 over(`<div class="sheet"><h2>樂譜</h2><h4>山門</h4><div class="sgl">${row('auto','輪流','三首輪著放',H==='auto','mh')}${HSONG.map(k=>row(k,SONG[k].n,SONG[k].bpm+' 拍',H===k,'mh')).join('')}</div><h4>畫中</h4><div class="sgl">${row('auto','跟著地圖','每一境一首',W==='auto','mw')}${row('mix','隨機','每局換一首',W==='mix','mw')}${WSONG.map(k=>row(k,SONG[k].n,AREAS[SONG[k].ar].n,W===k,'mw')).join('')}</div><p class="tip">點曲名就會試聽。遇到妖王時，音樂會自動換成妖王的曲子。</p><button class="go" data-a="x">好了</button></div>`);
 const O=$('ov');O.onclick=e=>{const b=e.target.closest('button');if(!b||performance.now()<lock)return;const d=b.dataset;if(d.a){MU.pv='';O.onclick=null;return closeOv()}const k=d.mh||d.mw;if(!k)return;d.mh?SV.mh=k:SV.mw=k;MU.pv=SONG[k]?k:'';if(!SV.mus){SV.mus=1;setMusic()}save();const y=O.scrollTop;songBook();O.scrollTop=y;lock=0}}
// 戰鬥中換下一首
function nextSong(){const k=songNow(),i=WSONG.indexOf(k);SV.mw=WSONG[(i+1)%WSONG.length];save();return SONG[SV.mw].n}
