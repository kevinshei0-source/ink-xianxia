// 造型分級：素衣、雅品、珍品、絕品。等級決定加成、詞條數與特效
const TIER=['素衣','雅品','珍品','絕品'],LKT=[0,1,2,2,3],LKQ=[0,0,4,6],LKC=[0,0,2,3],tierOf=k=>LKT[+k.slice(baseOf(k).length)||0];
const SPIN={qing:'青鸞展翼',mo:'千里江山',li:'蓮華寶相',yan:'霸王虎嘯'};
// 抽造型詞條：一般詞條不分武器防具；絕品固定有一條神通
function rollLook(t,keep=[]){const n=LKC[t],o=Array.from({length:n},(_,i)=>keep[i]||null),has=k=>o.some(f=>f&&f[0]===k),hf=()=>o.some(f=>f&&AFX[f[0]].fx);
 for(let i=0;i<n;i++)if(!o[i]){const fx=t>2&&!hf(),p=Object.keys(AFX).filter(k=>!has(k)&&!!AFX[k].fx===fx);o[i]=[p[Math.random()*p.length|0],+Math.random().toFixed(2)]}return o}
const laOf=k=>{const t=tierOf(k);if(!LKC[t])return[];return SV.la[k]||(SV.la[k]=rollLook(t))};
const lookIt=k=>({look:k,q:LKQ[tierOf(k)],get a(){return laOf(k)},set a(v){SV.la[k]=v}});
const tag=k=>{const t=tierOf(k);return `<i class="tg t${t}">${TIER[t]}</i>`};
function gainLook(k){SV.looks.push(k);laOf(k)}
function lookPane(c){const k=lkOf(c),t=tierOf(k),q=LKQ[t],own=LOOKS.filter(x=>baseOf(x)===c&&hasL(x)).length;
 return `${note&&lkn?`<p class="ok" role="status">${note}</p>`:''}<div class="lkc"><p>${tag(k)}<b>${lookN(k)}</b></p><p>${t?`穿著時傷害與氣血各 +${LPC[t]}%`:'一開始的衣裝，沒有加成'}</p>${t>2?`<p class="gold">專屬特效「${SPIN[c]}」：放絕招時重創四周，走動時也有飄落物。</p>`:''}</div>
 ${t>1?`<div class="afs">${laOf(k).map(f=>`<div class="afr">${afLine(f,q)}</div>`).join('')}</div><button class="go alt" data-rl="${k}">洗練造型詞條</button>`:''}
 <h3>衣櫃　<small>已收集 ${own+1}／5</small></h3>${lookRow(c)}<p class="tip">雅品加成 4%；珍品 8%，再帶 2 條詞條；絕品 12%，帶 3 條詞條（必有一條神通）和專屬特效。造型到「仙緣」求取。</p>`}
// 大張的人物圖先放小圖，高清版載好再換上
document.addEventListener('load',e=>{const t=e.target;if(t.tagName!=='IMG'||t.dataset.hq||!t.closest('.rev,.bnr,.tca'))return;const m=/img\/((?:qing|mo|li|yan)\d?)(-st)?\.web[p]/.exec(t.src);if(!m)return;t.dataset.hq=1;const b=im(m[1]+(m[2]?'-hd':'-big')),go=()=>{if(t.src.endsWith(m[0]))t.src=b.src};ready(b)?go():b.addEventListener('load',go,{once:true})},true);
