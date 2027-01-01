// 仙緣：抽取、造型與角色入門。仙緣籤只能玩到，不賣錢
// 機率（%）、保底、重複時換成的碎片、碎片可換的價格
const ODDS={char:2,look:8,fab:25},PITY={fab:10,char:40},DUP={fab:5,look:20,char:60},PRICE={fab:20,look:60,char:150,star:120};
const JOIN={mo:'破青竹山就會入門，也能在仙緣提早遇見',li:'破寒潭就會入門，也能在仙緣提早遇見',yan:'只在仙緣現身'};
const LOOKS=Object.keys(CHARS).flatMap(c=>[c+'1',c+'2']),baseOf=k=>k.replace(/\d/,''),lookN=k=>LOOK[baseOf(k)][+k.slice(baseOf(k).length)];
const hasC=c=>SV.chars.includes(c),mine=()=>Object.keys(CHARS).filter(hasC),hasL=k=>k===baseOf(k)||SV.looks.includes(k),lkOf=c=>c+(SV.look[c]||'');
const leftC=()=>Object.keys(CHARS).filter(c=>!hasC(c)),leftL=()=>{const a=LOOKS.filter(k=>!hasL(k)),m=a.filter(k=>hasC(baseOf(k)));return m.length?m:a},one=a=>a[Math.random()*a.length|0];
// 破關入門：回傳這次新入門的角色
function joinUp(){const n=[];[['mo',0],['li',1]].forEach(([c,a])=>{if(SV.clr[a]&&!hasC(c)){SV.chars.push(c);n.push(c)}});return n}
function giveFb(id){const c=fbOwner(id),on=SV.fbOn[c]||[];SV.fb.push(id);if(on.length<fbMax()&&!on.some(x=>fbArt(x)===fbArt(id)))wear(id)}
// 抽一籤。角色與造型在集滿以前不會重複；法器可能重複，重複會變成碎片
function draw1(){SV.tick--;SV.pc++;SV.pf++;const r=Math.random()*100;let k=SV.pc>=PITY.char||r<ODDS.char?'char':r<ODDS.char+ODDS.look?'look':SV.pf>=PITY.fab||r<ODDS.char+ODDS.look+ODDS.fab?'fab':'etc';const big=k==='char';if(k!=='etc')SV.pf=0;
 if(big){SV.pc=0;const a=leftC();if(a.length){const id=a.includes('yan')&&Math.random()<.6?'yan':one(a);SV.chars.push(id);return{k,id}}if(starRoom()>0){SV.sp++;return{k:'star'}}k='look'}
 if(k==='look'){const a=leftL();if(a.length){const id=one(a);SV.looks.push(id);return{k,id}}const n=big?DUP.char:DUP.look;SV.shard+=n;return{k:'shard',n,big:1}}
 if(k==='fab'){const id=one(Object.keys(FB).filter(f=>hasC(fbOwner(f))));if(SV.fb.includes(id)){SV.shard+=DUP.fab;return{k,id,dup:DUP.fab}}giveFb(id);return{k,id}}
 const t=Math.random()*3|0;if(!t){SV.stone+=8;return{k:'stone',n:8}}if(t<2){SV.gold+=30;return{k:'gold',n:30}}SV.shard+=3;return{k:'shard',n:3}}
// 臉部縮圖
function face(k,c=''){const[x,y]=FACE[k],p=v=>Math.round(Math.max(0,Math.min(1,v))*100);return `<i class="fc ${c}" style="background-image:url(img/${k}.webp);background-position:${p((x*.03-.5)/2)}% ${p((y*.045-.5)/3.5)}%"></i>`}
const tickTile=n=>`<div><span class="fbi">${ico('_tick')}<s>×${n}</s></span><small>仙緣籤</small></div>`;
function prize(o){const nm={char:()=>CHARS[o.id].n,look:()=>lookN(o.id),fab:()=>FB[o.id].n,stone:()=>'洗練石',gold:()=>'靈石',shard:()=>'玉片',star:()=>'星引'}[o.k]();return `<div class="pz ${o.k==='star'?'char':o.k}">${o.k==='char'||o.k==='look'?face(o.id):o.k==='fab'?ico(o.id):ico('_'+o.k)}${o.n||o.dup?`<s>×${o.n||1}</s>`:''}<small>${nm}</small>${o.dup?`<em>重複，玉片 +${o.dup}</em>`:o.k==='star'?'<em>點亮命星</em>':o.k==='char'?'<em>入門</em>':o.k==='look'?'<em>造型</em>':o.k==='fab'?'<em>新法器</em>':''}</div>`}
function seek(n){if(SV.tick<n)return;const L=Array.from({length:n},draw1);save();L.forEach(o=>{if(o.k==='char'||o.k==='look')im(o.id)});
 over(`<div class="slips">${Array.from({length:n},(_,i)=>`<i style="--i:${i}">${ico('_tick')}</i>`).join('')}</div><p>天機流轉……</p>`);SFX.tal();
 let done=0;const go=()=>{if(done)return;done=1;$('ov').onclick=null;reveal(L.filter(o=>o.k==='char'||o.k==='look'),L)};$('ov').onclick=()=>{if(performance.now()>=lock)go()};setTimeout(go,1100)}
// 大獎一張一張揭開，最後列出全部結果
function reveal(q,L){const o=q.shift();if(o){const c=baseOf(o.id),C=CHARS[c],big=o.k==='char';SFX[big?'win':'up']();
  over(`<div class="rev"><img src="img/${o.id}.webp" alt="${C.n}"><img class="st" src="img/${o.id}-st.webp" alt="${C.n}立繪" hidden><button class="flip" data-flip>看立繪</button><div><p>${big?'有緣人':`${C.n}　新造型`}</p><h2>${big?C.n:lookN(o.id)}</h2><p>${big?C.r+'。'+C.way:hasC(c)?'穿上後，招式顏色與飄落物也會跟著變。':C.n+'還沒入門，入門後就能穿。'}</p></div></div><div class="two"><button class="go" data-k="1">${big?'上場':hasC(c)?'換上':'收下'}</button><button class="go alt" data-k="0">下一個</button></div>`);
  return $('ov').onclick=e=>{const fl=e.target.closest('[data-flip]');if(fl){const[a,s]=$('ov').querySelectorAll('.rev img');s.hidden=!s.hidden;a.style.opacity=s.hidden?1:0;fl.textContent=s.hidden?'看立繪':'看造型圖';return SFX.ui()}const b=e.target.closest('[data-k]');if(!b||performance.now()<lock)return;if(b.dataset.k==='1'){if(big)useC(c);else if(hasC(c))SV.look[c]=o.id.slice(c.length);save()}reveal(q,L)}}
 SFX.rare();over(`<h2>仙緣所得</h2><div class="pzs ${L.length<2?'one':''}">${L.map(prize).join('')}</div><p>剩下 ${SV.tick} 籤</p><div class="two"><button class="go alt" data-k="x">收下</button><button class="go" data-k="${L.length}" ${SV.tick<L.length?'disabled':''}>再求${L.length>1?'十':'一'}籤</button></div>`);
 $('ov').onclick=e=>{const b=e.target.closest('[data-k]');if(!b||b.disabled||performance.now()<lock)return;b.dataset.k==='x'?closeOv():seek(+b.dataset.k)}}
// 換角色：記得每個人各自帶的武器，沒帶過就拿最好的本命武器
function useC(c){SV.ch=c;const f=CHARS[c].fav,w=byId(SV.wps[c]);SV.on.weapon=(w||SV.items.filter(x=>x.k===f).sort((a,b)=>b.q-a.q||hasFx(b)-hasFx(a))[0]).i;DOLL.f=1}
let fsure='';
function buyF(k,id){const c=PRICE[k];if(SV.shard<c)return;if(fsure!==id){fsure=id;return}fsure='';SV.shard-=c;if(k==='char'){SV.chars.push(id);note=CHARS[id].n+'入門了'}if(k==='star'){SV.sp++;note='得到一枚星引，到首頁點「命星」使用'}if(k==='look'){SV.looks.push(id);note=`得到造型「${lookN(id)}」`}if(k==='fab'){giveFb(id);note=`得到法器「${FB[id].n}」`}SFX.up()}
function fatePane(){const lc=leftC(),hot=['yan','mo','li'].find(c=>!hasC(c)),ll=leftL(),pic=hot||ll[0]||'yan2',C=CHARS[baseOf(pic)],row=(k,id,pc,n,s)=>`<div class="it">${pc}<div><strong>${n}</strong><small>${s}</small></div><button data-sb="${k}:${id}" ${SV.shard<PRICE[k]?'disabled':''}>${fsure===id?'確定換？':PRICE[k]+' 玉片'}</button></div>`,fl=Object.keys(FB).filter(f=>hasC(fbOwner(f))&&!SV.fb.includes(f));
 return `<div class="bnr"><img src="img/${pic}.webp" alt="${C.n}" style="object-position:50% ${FACE[pic][1]<25?6:22}%"><div><small>${hot?'有緣人':ll.length?'新造型':'全部集滿'}</small><h2>${hot?C.n:lookN(pic)}</h2><p>${hot?C.way:C.n}</p></div></div>
 <div class="tks"><span>${ico('_tick')}仙緣籤 <b>${SV.tick}</b></span><span>${ico('_shard')}玉片 <b>${SV.shard}</b></span></div>${note?`<p class="ok" role="status">${note}</p>`:''}
 <div class="two"><button class="go alt" data-n="1" ${SV.tick<1?'disabled':''}>求一籤</button><button class="go" data-n="10" ${SV.tick<10?'disabled':''}>求十籤</button></div>
 <p class="tip">再 ${PITY.fab-SV.pf} 籤內必得法器或更好的；再 ${PITY.char-SV.pc} 籤內必得${lc.length?'新角色':starRoom()>0?'星引':ll.length?'新造型':'大獎玉片'}。</p>
 <details><summary>每種機率是多少？</summary><p>新角色 ${ODDS.char}%、造型 ${ODDS.look}%、法器 ${ODDS.fab}%，其餘是洗練石、靈石或玉片。</p><p>角色與造型在集滿以前不會重複。全部角色入門後，角色那一份改給星引，可以點亮任何一位的命星；命星也全滿才改給造型或玉片。法器重複會變成 ${DUP.fab} 玉片。</p></details>
 <h3>怎麼拿仙緣籤</h3><p>每局撐過 1 分鐘得 1 籤，過半得 2 籤，破關得 3 籤，劫數每一重再多 1 籤。第一次破關多 5 籤，山河圖的寶箱也會開出來。仙緣籤只能玩到，不賣錢。</p>
 ${SV.gift3?'':'<div class="gift"><p>試玩專用：直接拿 40 籤，先看看抽到角色是什麼感覺。</p><button class="go" data-x="gift3">領取 40 籤</button></div>'}
 <h3>玉片兌換</h3>${!lc.length&&starRoom()>0?row('star','x',ico('_star'),'星引','點亮任何一位角色的一顆命星。目前有 '+SV.sp+' 枚'):''}${lc.map(c=>row('char',c,face(c),CHARS[c].n,JOIN[c])).join('')}${ll.map(k=>row('look',k,face(k),lookN(k),CHARS[baseOf(k)].n+'的造型')).join('')}${fl.map(f=>row('fab',f,ico(f),FB[f].n,FB[f].d)).join('')||(lc.length||ll.length||starRoom()>0?'':'<p class="ok">全部都收集到了。</p>')}`}
// 造型圖（有場景的畫）與立繪（去背全身）切換
const artBtn=()=>`<div class="avs" role="group" aria-label="畫面">${['造型圖','立繪'].map((n,i)=>`<button data-av="${i}" class="${SV.av===i?'on':''}" aria-pressed="${SV.av===i}">${n}</button>`).join('')}</div>`;
// 造型列：點了就換上；還沒得到的會說明去哪拿
const lookRow=c=>`<div class="looks">${['','1','2'].map((l,i)=>{const k=c+l,h=hasL(k)&&hasC(c),on=h&&lkOf(c)===k;return `<button data-lk="${k}" class="${on?'on':''} ${h?'':'no'}" aria-pressed="${on}">${SV.av?`<img class="st" loading="lazy" src="img/${k}-st.webp" alt="${CHARS[c].n}　${LOOK[c][i]}立繪">`:`<img loading="lazy" src="img/${k}.webp" alt="${CHARS[c].n}　${LOOK[c][i]}">`}<b>${LOOK[c][i]}</b><small>${on?'穿著':h?'點我換上':hasL(k)?'角色未入門':'仙緣可得'}</small></button>`}).join('')}</div>`;
function wearL(k){const c=baseOf(k);if(!hasC(c))return note=CHARS[c].n+'還沒入門。'+JOIN[c];if(!hasL(k))return note=`「${lookN(k)}」要到仙緣求取`;SV.look[c]=k.slice(c.length);DOLL.f=1;SFX.rare();note=`換上「${lookN(k)}」`}
// 法術說明：首頁點圖示就看得到
// 十門法術與五種心法總覽
function artsAll(ch){const c=CHARS[ch];over(`<div class="sheet"><div class="hd">${ico(ch)}<div><h2>${c.n}的法術</h2><p>每局從十門裡學四門。湊齊對應的心法，五星就能化形。</p></div></div>${c.ps.map(p=>`<h3>${PASS[p].n}<small>${PASS[p].d}</small></h3>${c.arts.filter(a=>TREAS[a].pair===p).map(a=>`<details class="ar"><summary>${ico(a)}<span><b>${TREAS[a].n}</b><small>${TREAS[a].d}</small></span></summary>${UP[a].map((u,i)=>`<p>${i+1} 星　${u}</p>`).join('')}<p class="gold">化形「${TREAS[a].evo}」　${TREAS[a].ed}</p></details>`).join('')}`).join('')}<button class="go alt" data-a="x">關閉</button></div>`);$('ov').onclick=e=>{if(performance.now()>=lock&&e.target.closest('[data-a=x]')){$('ov').hidden=true;$('ov').onclick=null}}}
function artSheet(k){const f=TREAS[k];over(`<div class="sheet"><div class="hd">${ico(k)}<div><h2>${f.n}</h2><p>${f.d}</p></div></div>${UP[k].map((u,i)=>`<p><b class="gold">${i+1} 星</b>　${u}</p>`).join('')}<div class="hd">${ico(k,1)}<div><p><b class="gold">化形　${f.evo}</b></p><p>${f.ed}。需要五星，再加上「${PASS[f.pair].n}」。</p></div></div><button class="go alt" data-a="x">關閉</button></div>`);$('ov').onclick=e=>{if(performance.now()>=lock&&(e.target===$('ov')||e.target.closest('[data-a]')))closeOv()}}
