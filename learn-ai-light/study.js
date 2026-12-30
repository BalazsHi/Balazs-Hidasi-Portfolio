/* Study cards and search for the start page. Needs LINKS, CARDS and the function `jump(route,topic,step)`
   that index.html hands over: STUDY({jump,openCard,P,save,MAP,TOPIC,ov}). search.js is only loaded when the search opens. */
window.STUDY=({jump,openCard,P,save,MAP,TOPIC,ov})=>{
const $=s=>document.querySelector(s),L=window.LINKS,C=window.CARDS,esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
P.known??=[];
/* spaced review: P.rev[id]=[how often recalled, day on which the card is due]. A card that you know comes back after 2 days, then after longer and longer gaps. */
const GAP=[2,7,21,60,120],DAY=864e5,today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/DAY);
P.rev??={};const plan=(id,n)=>P.rev[id]=[n,today()+GAP[Math.min(n,GAP.length-1)]];
P.known.forEach(id=>{if(!P.rev[id])plan(id,0)});
P.mine??=[];const mine=id=>P.mine.includes(id),deck=id=>known(id)||mine(id);
const due=()=>C.filter(c=>deck(c.id)&&P.rev[c.id]?.[1]<=today()).map(c=>c.id);
const nextDay=()=>{const d=C.filter(c=>deck(c.id)&&P.rev[c.id]).map(c=>P.rev[c.id][1]);return d.length?new Date(Math.min(...d)*DAY).toLocaleDateString('en-GB',{day:'numeric',month:'long',timeZone:'UTC'}):''};
const count=n=>n+(n==1?' card':' cards'),stat=()=>`You know ${P.known.filter(id=>by[id]).length} of ${C.length}`+(nextDay()&&!due().length?` · next review on ${nextDay()}`:'');
const SEC=MAP.map(([n,t])=>[n,t.map(x=>x[0])]);
C.forEach(c=>{[c.it,c.ic]=c.i.split('/');c.e=c.e||L.to[c.i];c.sec=SEC.findIndex(s=>s[1].includes(c.it));c.sim=c.it=='map'?'':c.it});
const et=c=>c.it=='map'?'transformer':c.it,by=Object.fromEntries(C.map(c=>[c.id,c]));
P.known=P.known.filter(x=>by[x]);P.mine=(P.mine||[]).filter(x=>by[x]);for(const x in P.rev)if(!by[x])delete P.rev[x];
const links=c=>`<div class="lk"><button class="explained" data-j="explained:${L.of[c.e]}:${c.e}"><small>See it explained</small><b>${L.names.e[c.e]}</b></button></div>`;

/* ---- cards ---- */
let f={sec:-1,todo:false},turned=new Set(),drill=null;
const known=id=>P.known.includes(id);
const mark=(id,v)=>{P.known=P.known.filter(x=>x!=id);if(v){P.known.push(id);plan(id,0)}else delete P.rev[id];save()};
const face=(c,big)=>{const o=turned.has(c.id);return `<article class="card s${c.sec}${o?' turn':''}${big?' big':''}${known(c.id)?' ok':''}" id="card-${c.id}">
<button class="fr" data-turn="${c.id}" ${o?'inert':''} aria-label="${esc(c.t)}. Turn the card"><i>${SEC[c.sec][0]}</i><b>${c.t}</b><span>${c.say}</span><em>Turn the card</em></button>
<div class="bk" ${o?'':'inert'}><h3>${c.t}</h3><p>${c.m}</p><p class="pic"><b>Picture it:</b> ${c.pic}</p>${links(c)}${big?'':`<div class="ft2"><button data-know="${c.id}" aria-pressed="${known(c.id)}">${known(c.id)?'✓ I know this one':'I know this one'}</button><button data-turn="${c.id}">Turn back</button></div>`}</div></article>`};
const list=()=>C.filter(c=>(f.sec==-2?mine(c.id):f.sec<0||c.sec==f.sec)&&(!f.todo||!known(c.id)));
function draw(){const a=list(),n=due().length;
 $('#cards').innerHTML=`<div class="in"><div class="ch"><h1>Words you keep hearing</h1>${drill?'':'<p>Read what people say, guess what they mean, then turn the card. Each one links to the place where you can learn more.</p>'}</div>
 ${drill||!n?'':`<div class="due"><p><b>${count(n)} to look at again.</b> You knew ${n==1?'it':'them'} a while ago. A quick check now makes ${n==1?'it':'them'} stick.</p><button class="btn" data-drill="review">Review ${count(n)}</button></div>`}
 ${drill?'':`<div class="flt" role="group" aria-label="Choose a section"><button data-sec="-1" class="${f.sec==-1?'on':''}">All <small>${C.length}</small></button>${P.mine.length?`<button data-sec="-2" class="${f.sec==-2?'on':''}">My cards <small>${P.mine.length}</small></button>`:''}${SEC.map((s,i)=>`<button data-sec="${i}" class="${f.sec==i?'on':''}">${s[0]} <small>${C.filter(c=>c.sec==i).length}</small></button>`).join('')}</div>`}
 <div class="act"><button class="btn" data-drill="start">${drill?'Show all cards':'Practise one by one'}</button><label><input type="checkbox" id="todo" ${f.todo?'checked':''}> Only the ones I don’t know yet</label><span role="status">${stat()}</span>${!drill&&P.known.length?ov('cards','Start over','Mark all cards as new?'):''}</div>
 ${drill?practise():a.length?`<div class="grid">${a.map(c=>face(c)).join('')}</div>`:'<p class="none">You know every card here. Choose another section, or untick the box.</p>'}</div>`}
function practise(){const id=drill.q[0];if(!id)return `<div class="one"><p class="none"><b>That was the last one.</b> ${drill.yes} ${drill.yes==1?'card':'cards'} known${drill.no?`, ${drill.no} needed a second look`:''}.${P.known.length?` They come back for a short review${nextDay()?`, the first on ${nextDay()}`:''}.`:''}</p></div>`;
 const o=turned.has(id);return `<div class="one"><p class="left">${drill.q.length} ${drill.q.length==1?'card':'cards'} left</p>${face(by[id],1)}<div class="ans">${o?'<button class="btn alt" data-drill="no">Show me again later</button><button class="btn" data-drill="yes">I knew it</button>':`<button class="btn" data-turn="${id}">Turn the card</button>`}</div></div>`}
const shuffle=q=>{for(let i=q.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[q[i],q[j]]=[q[j],q[i]]}return q};
const startReview=()=>{turned.clear();drill={q:shuffle(due()),yes:0,no:0}};
const startDrill=()=>{let q=list().filter(c=>!known(c.id)).map(c=>c.id);if(!q.length)q=list().map(c=>c.id);turned.clear();drill={q:shuffle(q),yes:0,no:0}};
const turn=id=>{const on=!turned.has(id);on?turned.add(id):turned.delete(id);const e=$('#card-'+id);
 if(drill){draw();($(on?'[data-drill=yes]':`.fr`))?.focus({preventScroll:true});return}
 e.classList.toggle('turn',on);e.querySelector('.fr').inert=on;e.querySelector('.bk').inert=!on;e.querySelector(on?'.bk button':'.fr').focus({preventScroll:true})};
$('#cards').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.turn)return turn(d.turn);
 if(d.know){mark(d.know,!known(d.know));const y=known(d.know);b.textContent=y?'✓ I know this one':'I know this one';b.setAttribute('aria-pressed',y);b.closest('.card').classList.toggle('ok',y);$('#cards .act span').textContent=stat();return}
 if(d.sec){f.sec=+d.sec;drill&&startDrill();draw();$(`[data-sec="${d.sec}"]`).focus({preventScroll:true})}
 if(d.drill){if(d.drill=='start')drill?(drill=null,turned.clear()):startDrill();else if(d.drill=='review')startReview();else{const id=drill.q.shift();turned.delete(id);if(d.drill=='yes'){drill.yes++;if(!known(id))mark(id,true);else if(P.rev[id][1]<=today()){plan(id,P.rev[id][0]+1);save()}}else{drill.no++;if(known(id))mark(id,false);if(mine(id)){plan(id,0);save()}drill.q.splice(Math.min(4,drill.q.length),0,id)}}
  draw();$(drill?drill.q[0]?'.one .fr':'[data-drill=start]':'[data-drill=start]')?.focus({preventScroll:true})}});
$('#cards').addEventListener('change',e=>{if(e.target.id=='todo'){f.todo=e.target.checked;drill&&startDrill();draw();$('#todo').focus({preventScroll:true})}});
let first=1;const show=id=>{if(!id&&first&&P.mine.length)f.sec=-2;first=0;if(!P.mine.length&&f.sec==-2)f.sec=-1;if(id=='mine'){drill=null;turned.clear();f={sec:-2,todo:false};startDrill()}if(id&&by[id]){drill=null;f={sec:-1,todo:false};turned=new Set([id])}draw();const e=id&&$('#card-'+id);e?e.scrollIntoView({block:'center'}):($('#cards').scrollTop=0)};

/* ---- search ---- */
/* one spelling for both sides: no accents, no hyphens, American endings */
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9.€$%]+/g,' ').replace(/\.(?!\d|md)/g,' ').replace(/isation/g,'ization').replace(/ise(d|s|r)?\b/g,'ize$1').replace(/centre/g,'center').replace(/defence/g,'defense').replace(/(behavi|col|lab|fav)our/g,'$1or').replace(/\s+/g,' ').trim();
const STOP=new Set('a an the of in on to for is are was be do does did how what why who which it its and or with about i my me can you mean means meaning'.split(' '));
const words=q=>{const a=norm(q).split(' ').filter(Boolean),b=a.filter(w=>!STOP.has(w));return(b.length?b:a).map(w=>w.length>3&&/[^s]s$/.test(w)?w.slice(0,-1):w)};
const rx=w=>new RegExp('(?:^| )'+w.replace(/[.$]/g,'\\$&')+(w.length<3?'(?= |$)':''),'g');
C.forEach(c=>{c.nt=norm(c.t);c.na=[c.nt,...c.aka.map(norm)];c.nx=norm([c.t,...c.aka,c.m,c.pic].join(' '))});
let IDX=null,wait=null,more={},last='';
const load=()=>wait??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='search.js?v=32';s.onload=()=>{IDX=[...window.INDEX,...window.USEINDEX()].map(([r,t,s,n,x,k])=>({r,t,s,n,x,nn:norm(n+' '+(TOPIC[t]||'')),nx:norm(x),nk:norm(k||'')}));ok()};s.onerror=()=>{wait=null;s.remove();no()};document.head.append(s)});
function find(q){const w=words(q);if(!w.length)return null;const ph=norm(q),pw=w.join(' '),R=w.map(rx),all=s=>R.every(r=>s.search(r)>=0),cnt=s=>R.reduce((n,r)=>n+Math.min(6,(s.match(r)||[]).length),0);
 const cs=C.map(c=>{let s=0;if(c.na.some(x=>x==ph||x==pw))s=1000;else if(c.nt.split(' ').some(x=>x==pw))s=700;else if(c.na.some(x=>all(x)))s=500-c.nt.length;else if(all(c.nx))s=20+cnt(c.nx);return[s,c]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]);
 const top=cs.filter(x=>x[0]>400),cards=(top.length?top.slice(0,3):cs.slice(0,2)).map(x=>x[1]),lead=top[0]?.[0]>=700?top[0][1]:null;
 const hit=IDX.map(d=>{const full=d.nn+' '+d.nx;let s=0;if(all(full))s=30+cnt(d.nx)*4+(all(d.nn)?120:0)+(ph.includes(' ')&&full.includes(pw)?60:0);else if(all(full+' '+d.nk))s=8;
  if(lead&&(d.r=='intuition'&&d.t+'/'+d.s==lead.i||d.r=='explained'&&d.s==lead.e))s+=400;else if(lead&&d.r=='simulator'&&d.t==lead.sim)s+=60;return[s,d]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
 return{w,cards,hit}}
/* words as typed, for highlighting in the original text */
const hl=(s,w)=>{const r=new RegExp('(^|[^\\p{L}\\p{N}])('+w.map(x=>x.replace(/[.$]/g,'\\$&').replace(/iz(e|a)/g,'i[sz]$1').replace(/center/,'cent(?:er|re)')).join('|')+')(\\p{L}*)','giu');return esc(s).replace(r,'$1<mark>$2$3</mark>')};
function snip(d,w){const x=d.x,low=x.toLowerCase();let i=-1;for(const a of w){const m=low.search(new RegExp('(^|[^a-z0-9])'+a.replace(/[.$]/g,'\\$&')));if(m>=0&&(i<0||m<i))i=m}
 let a=i<90?0:Math.max(x.lastIndexOf('. ',i-1)+2,i-90);if(a&&x[a-2]!='.')a=x.indexOf(' ',a)+1;const e=Math.min(x.length,a+190),z=e<x.length?x.lastIndexOf(' ',e):e;return(a&&x[a-2]!='.'?'… ':'')+x.slice(a,z)+(z<x.length?' …':'')}
const dist=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++)n[j]=Math.min(p[j]+1,n[j-1]+1,p[j-1]+(a[i-1]!=b[j-1]));p=n}return p[b.length]};
const near=q=>{const n=norm(q);if(n.length<3)return[];return C.map(c=>[Math.min(...c.na.flatMap(x=>[x,...x.split(' ')]).filter(x=>x.length>2).map(x=>dist(n,x))),c]).filter(x=>x[0]<=Math.max(1,Math.floor(n.length/4))).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1])};
const GR=[['uses','Everyday AI'],['intuition','Opening problems'],['explained','Steps'],['refs','Sources']];
const chips=a=>`<div class="chips">${a.map(t=>`<button data-try="${esc(t)}">${t}</button>`).join('')}</div>`;
function results(){const q=$('#fq').value.trim(),o=$('#fr');if(q!=last){more={};last=q}
 if(!q){o.innerHTML='<p>Type a word you have heard. Or start with one of these:</p>'+chips(['Hallucination','RAG','Tokens','Agents','Prompt injection','MCP','Fine-tuning','Bias']);return}
 if(!IDX){o.innerHTML='<p>Loading…</p>';return}
 const r=find(q);if(!r||!r.cards.length&&!r.hit.length){const n=near(q);o.innerHTML=`<p><b>Nothing found for “${esc(q)}”.</b> ${n.length?'Did you mean:':'Try a shorter word, or browse the study cards.'}</p>${n.length?chips(n.map(c=>c.t)):''}`;return}
 o.innerHTML=r.cards.map((c,i)=>`<section class="fc"><h3>${hl(c.t,r.w)}</h3><p>${hl(c.m,r.w)}</p>${i?'':links(c)}<button class="ln" data-card="${c.id}">Open the study card</button></section>`).join('')
 +GR.map(([k,n])=>{const a=r.hit.filter(d=>d.r==k),m=more[k]||5;return a.length?`<section class="fg"><h3 class="${k}">${n} <small>${a.length}</small></h3>${a.slice(0,m).map(d=>`<button class="fi" data-j="${d.r}:${d.t}:${d.s}"><b>${hl(d.n,r.w)}</b><i>${TOPIC[d.t]||window.USE[d.t]?.name||'Learn'}</i><span>${hl(snip(d,r.w),r.w)}</span></button>`).join('')}${a.length>m?`<button class="ln" data-more="${k}">Show ${Math.min(10,a.length-m)} more</button>`:''}</section>`:''}).join('')}
const dlg=$('#find'),open=q=>{if(q!=null)$('#fq').value=q;if(!dlg.open)dlg.showModal();$('#fq').focus();$('#fq').select();results();load().then(results,()=>{$('#fr').innerHTML='<p>The search could not be loaded. Check your connection and open it again.</p>'})};
$('#fq').addEventListener('input',()=>{results();$('#fr').scrollTop=0});
$('#fq').addEventListener('keydown',e=>{if(e.key=='Enter'){e.preventDefault();$('#fr button')?.click()}else if(e.key=='ArrowDown'){e.preventDefault();$('#fr button')?.focus()}});
$('#fr').addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(!d)return;const a=[...$('#fr').querySelectorAll('button')],i=a.indexOf(document.activeElement)+d;e.preventDefault();i<0?$('#fq').focus():a[Math.min(i,a.length-1)].focus()});
dlg.addEventListener('click',e=>{if(e.target==dlg||e.target.closest('#fx'))return dlg.close();const d=e.target.closest('button')?.dataset;if(!d)return;
 if(d.try)return open(d.try);if(d.more){more[d.more]=(more[d.more]||5)+10;return results()}
 if(d.card){dlg.close();openCard(d.card)}});
addEventListener('click',e=>{const j=e.target.closest?.('[data-j]')?.dataset.j;if(j){if(dlg.open)dlg.close();jump(...j.split(':'))}});
addEventListener('keydown',e=>{if(e.key=='/'&&!e.target.closest?.('input,textarea,select')||e.key=='k'&&(e.ctrlKey||e.metaKey)){e.preventDefault();open()}});
return{show,open,due:()=>due().length,review(){startReview();draw()},name:id=>by[id]?.t,has:id=>!!by[id],card:id=>by[id],mine,collect(id,v){if(v==mine(id))return;P.mine=P.mine.filter(x=>x!=id);if(v){P.mine.push(id);if(!P.rev[id])plan(id,0)}else if(!known(id))delete P.rev[id];save()}}};
