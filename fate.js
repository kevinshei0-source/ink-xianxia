// 仙緣：抽取、造型與角色入門。仙緣籤只能玩到，不賣錢
// 機率（%）、保底、重複時換成的碎片、碎片可換的價格
const ODDS={star:.8,char:2,l3:.6,l2:2,l1:5,fab:25,soul:3},PITY={fab:10,char:40,star:80},DUP={fab:5,look:[0,20,40,120],star:200,soul:30},PRICE={soul:120,fab:20,look:[0,60,150,500],char:150,star:400};
const JOIN={mo:'破青竹山第一關就會找到，也能在仙緣提早遇見',li:'破寒潭第一關就會找到，也能在仙緣提早遇見',yan:'破赤焰谷第一關就會找到，也能在仙緣提早遇見'};
const LOOKS=Object.keys(CHARS).flatMap(c=>[1,2,3,4].map(n=>c+n)),baseOf=k=>k.replace(/\d/,''),lookN=k=>LOOK[baseOf(k)][+k.slice(baseOf(k).length)];
const hasC=c=>SV.chars.includes(c),mine=()=>Object.keys(CHARS).filter(hasC),hasL=k=>k===baseOf(k)||SV.looks.includes(k),lkOf=c=>c+(SV.look[c]||'');
const leftC=()=>Object.keys(CHARS).filter(c=>!hasC(c)),leftL=(t=0)=>{const a=LOOKS.filter(k=>!hasL(k)&&(!t||tierOf(k)===t)),m=a.filter(k=>hasC(baseOf(k)));return m.length?m:a},one=a=>a[Math.random()*a.length|0];
// 破關入門：回傳這次新入門的角色
function joinUp(){const n=[];[['mo',0],['li',1],['yan',2]].forEach(([c,a])=>{if(SV.clr[a]&&!hasC(c)){SV.chars.push(c);n.push(c)}});return n}
function giveFb(id){const c=fbOwner(id),on=SV.fbOn[c]||[];SV.fb.push(id);if(on.length<fbMax()&&!on.some(x=>fbArt(x)===fbArt(id)))wear(id)}
// 命星給誰：心儀角色一半機率，沒中的話下一顆必定是她；滿六顆就輪給別人
function starTo(){const op=mine().filter(c=>starN(c)<6),f=op.includes(SV.fav)?SV.fav:null,el=op.filter(c=>c!==f);if(!op.length)return null;if(f&&(SV.fg||!el.length||Math.random()<.5)){SV.fg=0;return f}if(f)SV.fg=1;return one(el)}
const starOpen=()=>starRoom()>0&&mine().some(c=>starN(c)<6);
// 造型：抽到的等級已經集滿，就往下一級給；都滿了換成玉片
function giveLook(t){for(let i=t;i>0;i--){const a=leftL(i);if(a.length){const id=one(a);gainLook(id);return{k:'look',id}}}const n=DUP.look[t];SV.shard+=n;return{k:'shard',n,big:1}}
// 抽一籤。角色與造型在集滿以前不會重複；法器可能重複，重複會變成玉片
function draw1(){SV.tick--;SV.pc++;SV.pf++;SV.ps++;let r=Math.random()*100;const O=ODDS,hit=p=>{const h=r>=0&&r<p;r-=p;return h},S=starOpen(),s0=hit(O.star),c0=hit(O.char),l3=hit(O.l3),l2=hit(O.l2),l1=hit(O.l1),f0=hit(O.fab),sl=hit(O.soul);
 if(S&&(s0||SV.ps>=PITY.star)){SV.ps=0;SV.pf=0;const id=starTo(),n=light(id);tidyStar();return{k:'star',id,n}}
 if(c0||SV.pc>=PITY.char){SV.pc=0;SV.pf=0;const a=leftC();if(a.length){const id=a.includes('yan')&&Math.random()<.6?'yan':one(a);SV.chars.push(id);return{k:'char',id}}return giveLook(Math.random()<.2?3:2)}
 if(l3||l2||l1){SV.pf=0;return giveLook(l3?3:l2?2:1)}
 if(f0||SV.pf>=PITY.fab){SV.pf=0;const id=one(Object.keys(FB).filter(f=>hasC(fbOwner(f))));if(SV.fb.includes(id)){SV.shard+=DUP.fab;return{k:'fab',id,dup:DUP.fab}}giveFb(id);return{k:'fab',id}}
 if(sl){if(soulRoom()>0){SV.soul++;return{k:'soul',n:1}}SV.shard+=DUP.soul;return{k:'shard',n:DUP.soul}}
 const t=Math.random()*3|0;if(!t){SV.stone+=8;return{k:'stone',n:8}}if(t<2){SV.gold+=30;return{k:'gold',n:30}}SV.shard+=3;return{k:'shard',n:3}}
// 臉部縮圖
function face(k,c=''){const[x,y]=FACE[k],p=v=>Math.round(Math.max(0,Math.min(1,v))*100);return `<i class="fc ${c}" style="background-image:url(img/${k}.webp);background-position:${p((x*.03-.5)/2)}% ${p((y*.045-.5)/3.5)}%"></i>`}
const tickTile=n=>`<div><span class="fbi">${ico('_tick')}<s>×${n}</s></span><small>仙緣籤</small></div>`;
function prize(o){const nm={char:()=>CHARS[o.id].n,look:()=>lookN(o.id),fab:()=>FB[o.id].n,stone:()=>'洗練石',gold:()=>'靈石',shard:()=>'玉片',soul:()=>'器魂',star:()=>STAR[o.id][o.n-1][0]}[o.k](),S=o.k==='star',L=o.k==='look',n=S?0:o.n;return `<div class="pz ${o.k} ${L?'t'+tierOf(o.id):''}">${o.k==='char'||L||S?face(o.id):o.k==='fab'?ico(o.id):ico('_'+o.k)}${n||o.dup?`<s>×${n||1}</s>`:''}<small>${nm}</small>${o.dup?`<em>重複，玉片 +${o.dup}</em>`:S?'<em>命星點亮</em>':o.k==='char'?'<em>找到了</em>':L?`<em>${TIER[tierOf(o.id)]}造型</em>`:o.k==='fab'?'<em>新法器</em>':''}</div>`}
function seek(n){if(SV.tick<n)return;const L=Array.from({length:n},draw1);save();const big=o=>o.k==='char'||o.k==='look'||o.k==='star';L.forEach(o=>{if(big(o))im(o.id)});
 over(`<div class="slips">${Array.from({length:n},(_,i)=>`<i style="--i:${i}">${ico('_tick')}</i>`).join('')}</div><p>天機流轉……</p>`);SFX.tal();
 let done=0;const go=()=>{if(done)return;done=1;$('ov').onclick=null;reveal(L.filter(big).sort((a,b)=>rank(a)-rank(b)),L)};$('ov').onclick=()=>{if(performance.now()>=lock)go()};setTimeout(go,1100)}
// 大獎由小到大一張一張揭開，最後列出全部結果
const rank=o=>o.k==='star'?9:o.k==='char'?5:tierOf(o.id)>2?8:tierOf(o.id);
function starCard(o,q,L){const c=o.id,[n,d]=STAR[c][o.n-1];SFX.win();over(`<div class="rev sr"><img src="img/${lkOf(c)}.webp" alt="${CHARS[c].n}"><i class="burst" aria-hidden="true"></i><div><p>${CHARS[c].n}　第${CN[o.n-1]}顆命星</p><h2>${n}</h2><p>${d}</p><p class="gold"><b>全傷害 +20%　氣血 +8%</b></p></div></div><div class="two"><button class="go" data-k="1">${SV.ch===c?'去看命星':'讓她上場'.replace('她',c==='mo'||c==='yan'?'他':'她')}</button><button class="go alt" data-k="0">下一個</button></div>`);
 $('ov').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||performance.now()<lock)return;if(b.dataset.k==='1'){const same=SV.ch===c;if(!same)useC(c);save();if(same&&!q.length){pg='star';view='bag';return closeOv()}}reveal(q,L)}}
function reveal(q,L){const o=q.shift();if(o&&o.k==='star')return starCard(o,q,L);if(o){const c=baseOf(o.id),C=CHARS[c],big=o.k==='char';SFX[big?'win':'up']();
  over(`<div class="rev"><img src="img/${o.id}.webp" alt="${C.n}"><img class="st" src="img/${o.id}-st.webp" alt="${C.n}立繪" hidden><button class="flip" data-flip>看立繪</button><div><p>${big?'有緣人':`${tag(o.id)}${C.n}`}</p><h2>${big?C.n:lookN(o.id)}</h2><p>${big?C.r+'。'+C.way:hasC(c)?`傷害與氣血 +${LPC[tierOf(o.id)]}%${LKC[tierOf(o.id)]?`，帶 ${LKC[tierOf(o.id)]} 條詞條`:''}${tierOf(o.id)>2?`，專屬特效「${SPIN[c]}」`:''}。`:C.n+'還沒找到，找到後就能穿。'}</p></div></div><div class="two"><button class="go" data-k="1">${big?'上場':hasC(c)?'換上':'收下'}</button><button class="go alt" data-k="0">下一個</button></div>`);
  return $('ov').onclick=e=>{const fl=e.target.closest('[data-flip]');if(fl){const[a,s]=$('ov').querySelectorAll('.rev img');s.hidden=!s.hidden;a.style.opacity=s.hidden?1:0;fl.textContent=s.hidden?'看立繪':'看造型圖';return SFX.ui()}const b=e.target.closest('[data-k]');if(!b||performance.now()<lock)return;if(b.dataset.k==='1'){if(big)useC(c);else if(hasC(c))SV.look[c]=o.id.slice(c.length);save()}reveal(q,L)}}
 SFX.rare();over(`<h2>仙緣所得</h2><div class="pzs ${L.length<2?'one':''}">${L.map(prize).join('')}</div><p>剩下 ${SV.tick} 籤</p><div class="two"><button class="go alt" data-k="x">收下</button><button class="go" data-k="${L.length}" ${SV.tick<L.length?'disabled':''}>再求${L.length>1?'十':'一'}籤</button></div>`);
 $('ov').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||b.disabled||performance.now()<lock)return;b.dataset.k==='x'?closeOv():seek(+b.dataset.k)}}
// 換角色：記得每個人各自帶的武器，沒帶過就拿最好的本命武器
function useC(c){SV.ch=c;const f=CHARS[c].fav,w=byId(SV.wps[c]);SV.on.weapon=(w||SV.items.filter(x=>x.k===f).sort((a,b)=>b.q-a.q||hasFx(b)-hasFx(a))[0]).i;DOLL.f=1}
let fsure='';
const priceOf=(k,id)=>k==='look'?PRICE.look[tierOf(id)]:PRICE[k];
function buyF(k,id){const c=priceOf(k,id);if(SV.shard<c)return;if(fsure!==id){fsure=id;return}fsure='';SV.shard-=c;if(k==='char'){SV.chars.push(id);note=CHARS[id].n+'找到了'}if(k==='soul'){SV.soul++;note='得到一個器魂，到「角色」的專武頁升階'}if(k==='star'){SV.sp++;note='得到一枚星引，到「角色」的命星頁使用'}if(k==='look'){gainLook(id);note=`得到造型「${lookN(id)}」`}if(k==='fab'){giveFb(id);note=`得到法器「${FB[id].n}」`}SFX.up()}
// 收集率低的先展示：有緣人、絕品造型
function fatePane(){const lc=leftC(),hot=['yan','mo','li'].find(c=>!hasC(c)),ll=leftL(),pic=hot||leftL(3)[0]||ll[0]||'yan4',C=CHARS[baseOf(pic)],row=(k,id,pc,n,s)=>`<div class="it">${pc}<div><strong>${n}</strong><small>${s}</small></div><button data-sb="${k}:${id}" ${SV.shard<priceOf(k,id)?'disabled':''}>${fsure===id?'確定換？':priceOf(k,id)+' 玉片'}</button></div>`,fl=Object.keys(FB).filter(f=>hasC(fbOwner(f))&&!SV.fb.includes(f)),S=starOpen();
 return `<div class="bnr"><img src="img/${pic}.webp" alt="${C.n}" style="object-position:50% ${FACE[pic][1]<25?6:22}%"><div><small>${hot?'有緣人':ll.length?TIER[tierOf(pic)]+'造型':'造型已集滿'}</small><h2>${hot?C.n:lookN(pic)}</h2><p>${hot?C.way:C.n}</p></div></div>
 <div class="tks"><span>${ico('_tick')}仙緣籤 <b>${SV.tick}</b></span><span>${ico('_shard')}玉片 <b>${SV.shard}</b></span></div>${note?`<p class="ok" role="status">${note}</p>`:''}
 <div class="two"><button class="go alt" data-n="1" ${SV.tick<1?'disabled':''}>求一籤</button><button class="go" data-n="10" ${SV.tick<10?'disabled':''}>求十籤</button></div>
 <div class="pts">${S?`<p><b>命星</b><i style="--p:${SV.ps/PITY.star*100}%"></i><span>最多再 ${Math.max(1,PITY.star-SV.ps)} 籤</span></p>`:''}<p><b>${lc.length?'新角色':'珍品以上'}</b><i style="--p:${SV.pc/PITY.char*100}%"></i><span>最多再 ${Math.max(1,PITY.char-SV.pc)} 籤</span></p><p><b>法器以上</b><i style="--p:${SV.pf/PITY.fab*100}%"></i><span>最多再 ${Math.max(1,PITY.fab-SV.pf)} 籤</span></p></div>
 ${S?`<h3>命星心儀</h3><p class="tip">抽到命星時，有一半機會是心儀的角色；沒中的話，下一顆必定是。${SV.fg?'<b class="jade">下一顆必中。</b>':''}</p><div class="avr sm">${mine().map(c=>`<button data-fv="${c}" class="${SV.fav===c?'on':''}" aria-pressed="${SV.fav===c}">${face(lkOf(c))}<b>${CHARS[c].n}</b><small>${starN(c)}／6</small></button>`).join('')}</div>`:''}
 <details><summary>每種機率是多少？</summary><p>命星 ${ODDS.star}%、新角色 ${ODDS.char}%、絕品造型 ${ODDS.l3}%、珍品造型 ${ODDS.l2}%、雅品造型 ${ODDS.l1}%、法器 ${ODDS.fab}%、器魂 ${ODDS.soul}%，其餘是洗練石、靈石或玉片。</p><p>角色與造型在集滿以前不會重複。同門全部找到後，那一份改給珍品以上造型（兩成是絕品）。某一級造型集滿，會改給下一級。法器重複會變成 ${DUP.fab} 玉片。器魂用來替專武升階，夠用之後改給 ${DUP.soul} 玉片。</p></details>
 <details><summary>怎麼拿仙緣籤？</summary><p>每局撐過 1 分鐘得 1 籤，過半得 2 籤，破關得 3 籤起，關數越高越多。第一次破每一關多 5 籤，第五關多 10 籤，第十關多 15 籤。角色挑戰每項 8 籤，山河圖的寶箱也會開出來。仙緣籤只能玩到，不賣錢。</p></details>
 <h3>玉片兌換</h3>${starRoom()>0?row('star','x',ico('_star'),'星引','點亮任何一位角色的一顆命星。目前有 '+SV.sp+' 枚'):''}${soulRoom()>0?row('soul','x',ico('_soul'),'器魂','替專武升階用。目前有 '+SV.soul+' 個'):''}${lc.map(c=>row('char',c,face(c),CHARS[c].n,JOIN[c])).join('')}${ll.sort((a,b)=>tierOf(b)-tierOf(a)).map(k=>row('look',k,face(k),lookN(k)+tag(k),CHARS[baseOf(k)].n+'的造型')).join('')}${fl.map(f=>row('fab',f,ico(f),FB[f].n,FB[f].d)).join('')||(lc.length||ll.length||starRoom()>0||soulRoom()>0?'':'<p class="ok">全部都收集到了。</p>')}`}
// 造型圖（有場景的畫）與立繪（去背全身）切換
const artBtn=()=>`<div class="avs" role="group" aria-label="畫面">${['造型圖','立繪'].map((n,i)=>`<button data-av="${i}" class="${SV.av===i?'on':''}" aria-pressed="${SV.av===i}">${n}</button>`).join('')}</div>`;
// 造型列：點了就換上；還沒得到的會說明去哪拿
const lookRow=c=>`<div class="looks">${['','1','2','3','4'].map((l,i)=>{const k=c+l,h=hasL(k)&&hasC(c),on=h&&lkOf(c)===k;return `<button data-lk="${k}" class="t${tierOf(k)} ${on?'on':''} ${h?'':'no'}" aria-pressed="${on}">${SV.av?`<img class="st" loading="lazy" src="img/${k}-st.webp" alt="${CHARS[c].n}　${LOOK[c][i]}立繪">`:`<img loading="lazy" src="img/${k}.webp" alt="${CHARS[c].n}　${LOOK[c][i]}">`}<b>${LOOK[c][i]}</b>${tag(k)}<small>${on?'穿著':h?'點我換上':hasL(k)?'還沒找到':'仙緣可得'}</small></button>`}).join('')}</div>`;
function wearL(k){const c=baseOf(k);if(!hasC(c))return note=CHARS[c].n+'還沒找到。'+JOIN[c];if(!hasL(k))return note=`「${lookN(k)}」要到仙緣求取`;SV.look[c]=k.slice(c.length);DOLL.f=1;SFX.rare();note=`換上「${lookN(k)}」`}
// 法術說明：首頁點圖示就看得到
// 十門法術與五種心法總覽
const artsBody=ch=>{const c=CHARS[ch];return `<div class="it">${ico('p'+ch)}<div><strong>被動　${c.p}</strong><small>${c.pd}</small></div></div><div class="it">${ico(ch)}<div><strong>絕招　${c.a}</strong><small>${c.ad}</small></div></div><p class="tip">每局從十門裡學四門。湊齊對應的心法，五星就能化形。點開看每一星的變化。</p>${c.ps.map(p=>`<h3>${PASS[p].n}<small>${PASS[p].d}</small></h3>${c.arts.filter(a=>TREAS[a].pair===p).map(a=>`<details class="ar"><summary>${ico(a)}<span><b>${TREAS[a].n}</b><small>${TREAS[a].d}</small></span></summary>${UP[a].map((u,i)=>`<p>${i+1} 星　${u}</p>`).join('')}<p class="gold">化形「${TREAS[a].evo}」　${TREAS[a].ed}</p></details>`).join('')}`).join('')}`};
function artSheet(k){const f=TREAS[k];over(`<div class="sheet"><div class="hd">${ico(k)}<div><h2>${f.n}</h2><p>${f.d}</p></div></div>${UP[k].map((u,i)=>`<p><b class="gold">${i+1} 星</b>　${u}</p>`).join('')}<div class="hd">${ico(k,1)}<div><p><b class="gold">化形　${f.evo}</b></p><p>${f.ed}。需要五星，再加上「${PASS[f.pair].n}」。</p></div></div><button class="go alt" data-a="x">關閉</button></div>`);$('ov').onclick=e=>{if(performance.now()>=lock&&(e.target===$('ov')||e.target.closest('[data-a]')))closeOv()}}
