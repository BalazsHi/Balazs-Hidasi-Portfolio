/* Intuition-first course engine.
   A topic is {id,name,sec,ch:[chapter],inc?}. A chapter has
   id, n (rail name), h (question), i (situation), idea, a (html), lim, and a kind k:
   tap   sc, q, o:[[label,response,counts?]], need, col   choose and see what happens
   run   f:[{sc,b,ask,btn}]                                 step through states
   sort  items:[[text,bin,why]], bins                       put each item where it belongs
   mix   t:[toggle labels], out(on)=>{sc,b,ask,win}         switch things on and off
   dial  r:[[key,label,min,max,start,step,fmt]], out(v)     move sliders
   look  tx:[[text,why|null]], need, rows                   find the parts that matter
   names rows:[[idea,name,chapter]], qz                     last chapter of each topic
   or its own stage()/act()/post()/input().
   All percentages are illustrative unless the text names a source. */
const EN=(()=>{
const $=s=>document.querySelector(s);
const LINKS={explained:'../explained/index.html',simulator:'../simulator/index.html'};
const FULL={rlhf:'Reinforcement learning from human feedback (RLHF)',rag:'Retrieval-augmented generation (RAG)'};
/* on a learning path of the website: the topic that comes next there ({id,name}) or the end of the path ({end}) */
let PN=null;
const SECS=[['start','Start here'],['how','How LLMs work'],['adapt','Training models'],['build','Building with AI'],['eval','Testing AI'],['trust','Trust & safety'],['beyond','Images, video & robots'],['soc','AI & society']];
/* incident names in the simulator, by topic id */
const INC={"before": "The translator that lost the second half",
"transformer": "The clause it never read",
"pretrain": "The model that recites cookie banners",
"reason": "The helpdesk that overthinks",
"vision": "The robot that freezes at four",
"media": "The lamp that doesn’t exist",
"finetune": "The perfect test score",
"rlhf": "The assistant that agrees",
"distill": "The small model’s blind spot",
"rsi": "The agent that marked its own exam",
"fit": "The invoice that can’t add up",
"models": "The free model that costs a fortune",
"platforms": "The files in private accounts",
"tools": "The assistant with 64 tools",
"rag": "The invented refund",
"agents": "The agent that never stops",
"traces": "The zeros that disappeared",
"design": "Seven agents for one form",
"evals": "The assistant everyone loved",
"grading": "The judge who liked long letters",
"bench": "The champion that failed",
"validation": "The confident claims checker",
"pipeline": "The small fix on Friday",
"evalapps": "The booking that never happened",
"redteam": "The letter that gave orders",
"threats": "The crowd that nobody saw",
"safety": "The health line that says no",
"interp": "The ruler in the picture",
"rai": "The fair-looking shortlist",
"society": "The team that stopped checking",
"econ": "The success that loses money",
"dc": "The call from the power company"};
/* when the facts were last checked; build.py makes sure that all three routes and the website say the same */
const ASOF='December 2026';
const TP=[];
/* technical terms by chapter: [words to highlight, term, explanation, study card id], from topics/terms.js */
const TM={},qt=x=>x.replace(/’/g,"'");
const terms=x=>x.trim().split('\n').forEach(l=>{const[k,...f]=l.split('|');TM[k]=f});
const lit=(h,m)=>{const i=m?qt(h).indexOf(qt(m)):-1;return i<0?h:h.slice(0,i)+'<mark>'+h.slice(i,i+m.length)+'</mark>'+h.slice(i+m.length)};
const tf0=()=>({msg:0,peep:2,it:'big',itA:{},gl:0,view:'office',oq:0,who:null,eyes:[],mag:0,magA:null,rd:0,path:[]});
const fresh=()=>({t:'map',step:0,last:{},open:{},c:{},tf:tf0()});
let S=fresh(),T,C;
const inSite=parent!==self;
const key=(t=T.id,c=C.id)=>t+'/'+c;
const shown=id=>S.open[T.id+'/'+id];
const show=id=>{S.open[T.id+'/'+(id||C.id)]=1};
const cs=()=>S.c[key()]??={};

/* ---- pieces the chapters are drawn with ---- */
const bars=(a,max=100,u='%')=>`<div class="bars">${a.map(([t,p,hot])=>`<div class="bar${hot?' hot':''}"><b>${t}</b><span><i style="width:${Math.min(100,p/max*100)}%"></i></span><em>${typeof p=='number'?(p>=10||Number.isInteger(p)?Math.round(p):p.toFixed(1)):p}${u}</em></div>`).join('')}</div>`;
const opt=(a,t,on)=>`<button class="opt${on?' on':''}" data-a="${a}">${t}</button>`;
const say=t=>`<p class="say" style="text-align:center">${t}</p>`;
const paper=(t,h)=>`<div class="paper">${h?`<h4>${h}</h4>`:''}${t}</div>`;
const chat=a=>`<div class="chat">${a.map(([w,t,s])=>`<div class="msg${w=='u'?' me':w=='!'?' new':''}">${t}${s?`<small>${s}</small>`:''}</div>`).join('')}</div>`;
const G={
person:'<circle cx="32" cy="20" r="11" fill="#d9a37c"/><path d="M20 19a12 12 0 0 1 24 0q-12-8-24 0z" fill="#13242e"/><path d="M10 58c0-16 10-24 22-24s22 8 22 24z" fill="T"/>',
doc:'<path d="M14 6h26l10 10v42H14z" fill="#fff" stroke="T" stroke-width="3"/><path d="M22 26h20M22 35h20M22 44h13" stroke="A" stroke-width="3"/>',
docs:'<path d="M20 4h26l8 8v38H20z" fill="T"/><path d="M10 14h26l8 8v38H10z" fill="#fff" stroke="T" stroke-width="3"/><path d="M17 32h19M17 41h19M17 50h12" stroke="A" stroke-width="3"/>',
robot:'<path d="M32 6v8" stroke="T" stroke-width="3"/><circle cx="32" cy="6" r="4" fill="A"/><rect x="10" y="14" width="44" height="34" rx="10" fill="T"/><circle cx="23" cy="30" r="5" fill="#fff"/><circle cx="41" cy="30" r="5" fill="#fff"/><path d="M24 40h16" stroke="#fff" stroke-width="3"/><path d="M20 48h24v10H20z" fill="A"/>',
book:'<path d="M6 12c10-4 20-3 26 3 6-6 16-7 26-3v40c-10-4-20-3-26 3-6-6-16-7-26-3z" fill="#fff" stroke="T" stroke-width="3"/><path d="M32 15v40" stroke="T" stroke-width="3"/><path d="M13 23q8-2 13 2M13 32q8-2 13 2M51 23q-8-2-13 2M51 32q-8-2-13 2" stroke="A" stroke-width="3" fill="none"/>',
lock:'<path d="M20 30V20a12 12 0 0 1 24 0v10" fill="none" stroke="T" stroke-width="6"/><rect x="12" y="28" width="40" height="30" rx="6" fill="A"/><circle cx="32" cy="41" r="4" fill="#13242e"/><path d="M32 42v8" stroke="#13242e" stroke-width="4"/>',
key:'<circle cx="20" cy="32" r="12" fill="none" stroke="A" stroke-width="7"/><path d="M32 32h26v10M48 32v8" fill="none" stroke="A" stroke-width="7"/>',
phone:'<rect x="17" y="4" width="30" height="56" rx="6" fill="#13242e"/><rect x="21" y="10" width="22" height="40" rx="2" fill="T"/><circle cx="32" cy="55" r="2.5" fill="#fff"/>',
laptop:'<rect x="12" y="12" width="40" height="28" rx="3" fill="#13242e"/><rect x="16" y="16" width="32" height="20" fill="T"/><path d="M4 44h56l-5 8H9z" fill="A"/>',
chip:'<path d="M20 4v56M32 4v56M44 4v56M4 20h56M4 32h56M4 44h56" stroke="A" stroke-width="3"/><rect x="13" y="13" width="38" height="38" rx="4" fill="T"/><rect x="24" y="24" width="16" height="16" fill="#fff"/>',
house:'<path d="M6 32L32 8l26 24z" fill="A"/><path d="M13 30h38v28H13z" fill="#fff" stroke="T" stroke-width="3"/><path d="M27 58V42h10v16z" fill="T"/>',
factory:'<path d="M6 58V30l16 10V30l16 10V30l20 12v16z" fill="T"/><path d="M42 28l2-20h8l2 28z" fill="A"/><path d="M14 48h6M28 48h6M42 48h6" stroke="#fff" stroke-width="5"/>',
mail:'<rect x="5" y="14" width="54" height="37" rx="4" fill="#fff" stroke="T" stroke-width="3"/><path d="M7 17l25 20 25-20" fill="none" stroke="A" stroke-width="4"/>',
eye:'<path d="M4 32q28-32 56 0-28 32-56 0z" fill="#fff" stroke="T" stroke-width="3"/><circle cx="32" cy="32" r="11" fill="T"/><circle cx="32" cy="32" r="5" fill="#13242e"/>',
scale:'<path d="M32 8v46M18 56h28M10 18h44" stroke="T" stroke-width="4"/><path d="M2 38l9-20 9 20a9 7 0 0 1-18 0zM44 38l9-20 9 20a9 7 0 0 1-18 0z" fill="A"/>',
shield:'<path d="M32 4l24 8v18c0 16-12 25-24 30C20 55 8 46 8 30V12z" fill="T"/><path d="M20 31l9 9 16-18" fill="none" stroke="#fff" stroke-width="6"/>',
mic:'<rect x="22" y="4" width="20" height="34" rx="10" fill="A"/><path d="M13 28a19 19 0 0 0 38 0M32 47v12M20 59h24" fill="none" stroke="T" stroke-width="4"/>',
photo:'<rect x="5" y="10" width="54" height="44" rx="4" fill="#fff" stroke="T" stroke-width="3"/><path d="M8 50l16-20 12 13 7-8 13 15z" fill="T"/><circle cx="44" cy="22" r="6" fill="A"/>',
cup:'<path d="M10 20h36v22a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14z" fill="T"/><path d="M46 26h5a7 7 0 0 1 0 16h-6" fill="none" stroke="T" stroke-width="5"/><path d="M20 6q-5 5 0 10M30 6q-5 5 0 10" stroke="A" stroke-width="3" fill="none"/>',
plug:'<path d="M22 4v16M42 4v16" stroke="#13242e" stroke-width="6"/><path d="M13 20h38v10a19 17 0 0 1-38 0z" fill="A"/><path d="M32 46v14" stroke="T" stroke-width="6"/>',
clock:'<circle cx="32" cy="32" r="26" fill="#fff" stroke="T" stroke-width="5"/><path d="M32 16v17l12 7" fill="none" stroke="A" stroke-width="5"/>',
coin:'<circle cx="32" cy="32" r="26" fill="A"/><circle cx="32" cy="32" r="19" fill="none" stroke="#fff" stroke-width="3"/><path d="M41 23a12 12 0 1 0 0 18M18 29h17M18 35h17" stroke="#fff" stroke-width="4" fill="none"/>',
bolt:'<path d="M37 3L12 36h16l-5 25 28-36H34z" fill="A"/>',
chart:'<path d="M6 6v52h52" fill="none" stroke="#7d8f97" stroke-width="4"/><path d="M15 48V36h8v12zM29 48V26h8v22zM43 48V12h8v36z" fill="T"/>',
hat:'<path d="M14 34a14 14 0 1 1 8-24 13 13 0 0 1 20 0 14 14 0 1 1 8 24v14H14z" fill="#fff" stroke="T" stroke-width="3"/><path d="M14 48h36v9H14z" fill="A"/>',
chess:'<circle cx="32" cy="16" r="11" fill="T"/><path d="M22 27h20v5h-5q1 12 9 18H18q8-6 9-18h-5z" fill="T"/><path d="M13 50h38v8H13z" fill="A"/>',
wrench:'<path d="M44 6a15 15 0 0 0-17 20L6 47l11 11 21-21a15 15 0 0 0 20-17l-9 8-9-2-2-9z" fill="T"/>',
car:'<path d="M4 42V32l10-3 8-13h20l9 13 9 3v10z" fill="T"/><path d="M24 20h7v9H19zM35 20h5l6 9H35z" fill="#fff"/><circle cx="17" cy="44" r="7" fill="#13242e"/><circle cx="47" cy="44" r="7" fill="#13242e"/>',
town:'<path d="M4 58V30h16v28zM24 58V14h16v44zM44 58V36h16v22z" fill="T"/><path d="M9 38h6M9 47h6M29 23h6M29 33h6M29 43h6M49 44h6" stroke="A" stroke-width="4"/>',
note:'<path d="M8 8h48v34L42 56H8z" fill="A"/><path d="M42 56V42h14z" fill="#13242e" opacity=".35"/><path d="M17 21h30M17 31h22" stroke="#fff" stroke-width="4"/>',
people:'<circle cx="20" cy="20" r="9" fill="#8a5a3c"/><circle cx="44" cy="20" r="9" fill="#f0c8a4"/><path d="M4 56c0-15 7-23 16-23s16 8 16 23z" fill="T"/><path d="M30 56c0-15 5-23 14-23s16 8 16 23z" fill="A"/>'};
const ic=n=>`<svg viewBox="0 0 64 64" aria-hidden="true">${G[n].replace(/"T"/g,'"var(--teal)"').replace(/"A"/g,'"#d98a1f"')}</svg>`;
const tiles=a=>`<div class="tiles">${a.map(([g,b,s,x])=>`<div class="tile ${x||''}">${ic(g)}<b>${b}</b>${s?`<span>${s}</span>`:''}</div>`).join('')}</div>`;
/* line chart: series [[label,[y..],hot]], xs labels, y max */
const line=(ser,xs,max,o={})=>{const n=ser[0][1].length,X=i=>54+i*(470/(n-1)),Y=v=>250-Math.min(1.04,v/max)*220;return `<svg class="scene" viewBox="0 0 640 300" role="img" aria-label="${o.al||'Chart'}"><path d="M54 30V250H524" fill="none" stroke="var(--ink)" stroke-opacity=".35" stroke-width="2"/>${[0,.5,1].map(f=>`<text x="46" y="${Y(f*max)+6}" text-anchor="end" font-size="17">${(o.f||(v=>Math.round(v)+(o.u??'%')))(f*max)}</text>`).join('')}${xs.map(([i,t])=>`<text x="${X(i)}" y="280" text-anchor="${i?i==n-1?'end':'middle':'start'}" font-size="17">${t}</text>`).join('')}${o.y!=null?`<path d="M54 ${Y(o.y)}H524" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 6"/>`:''}${ser.map(([l,a,h])=>`<path d="M${a.map((v,i)=>X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('L')}" fill="none" stroke="var(--${h?'amber':'teal'})" stroke-width="5" stroke-linejoin="round"/><circle cx="${X(n-1)}" cy="${Y(a[n-1])}" r="7" fill="var(--${h?'amber':'teal'})"/><text x="${X(n-1)+13}" y="${Y(a[n-1])+6+(o.dy?.[l]||0)}" font-size="17" font-weight="800">${l}</text>`).join('')}</svg>`};
/* pixel picture from rows of characters */
const PAL={s:[143,205,222],n:[19,60,84],w:[245,245,235],r:[196,83,45],y:[250,200,90],g:[38,120,112],b:[60,46,38],d:[14,60,72]};
const pix=(px,w=1)=>{const n=px[0].length;return `<svg class="scene" viewBox="0 0 ${n} ${px.length}" shape-rendering="crispEdges" style="border-radius:14px;max-width:${w*100}%;margin:auto" role="img" aria-label="Pixel picture">${px.map((r,y)=>r.map((c,x)=>`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="rgb(${c.map(v=>Math.round(Math.max(0,Math.min(255,v)))).join()})"/>`).join('')).join('')}</svg>`};
const LH=['ssssssssssssssss','sssssssyysssssss','ssyysssrrsssssss','ssyyssyyyyssssss','sssssssrrsssswws','sssssswwwwsswwww','sssssswwwwssssss','ssssssrrrrssssss','sssswwrrrrssssss','ssssssswwwwsssss','nnnnnnwwwwnnnnnn','nnnnggrrrrggnnnn','nngggggggggggnnn','nggggbbggggggggn'].map(r=>[...r].map(c=>PAL[c]));
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const rows=(a)=>`<div class="paper" style="padding:6px 20px">${a.map(([l,r,h])=>`<div style="display:flex;justify-content:space-between;gap:16px;padding:9px 0;border-bottom:1px solid var(--line)${h?';color:var(--amber);font-weight:800':''}"><span>${l}</span><b style="text-align:right">${r}</b></div>`).join('')}</div>`;
const big=(t,s)=>`<p class="big">${t}<small>${s||''}</small></p>`;

/* ---- the kinds ---- */
const out=o=>`${o.sc||''}${o.b||''}${o.ask?`<p class="${o.fb===0?'ask':'ask fb'}">${o.ask}</p>`:''}`;
const val=(x,...a)=>typeof x=='function'?x(...a):x||'';
const mixOn=(c,s)=>c.t.map((_,i)=>!!s.on?.includes(i));
const dv=(c,s)=>Object.fromEntries(c.r.map(r=>[r[0],s.v?.[r[0]]??r[4]]));
const K={
tap:{st:(c,s)=>`${val(c.sc,s.v)}${c.q?`<p class="ask">${c.q}</p>`:''}<div class="opts${c.col?' col':''}">${c.o.map((o,i)=>opt('v:'+i,o[0],s.v===i)).join('')}</div>${s.v!=null?`<p class="ask fb" role="status">${c.o[s.v][1]}</p>`:''}`,
 act(c,s,k,[v]){s.v=+v;s.n=[...new Set([...(s.n||[]),s.v])];if(c.o[v][2]||s.n.length>=(c.need||2))show()}},
run:{st:(c,s)=>{const i=s.i||0,f=c.f[i],L=i==c.f.length-1;return out({sc:val(f.sc),b:f.b&&bars(f.b),ask:f.ask,fb:f.fb})+`<div class="opts">${L?'<button class="btn alt" data-a="zero">Start over</button>':`<button class="btn go" data-a="step">${f.btn||c.btn||'Next'}</button>`}</div>`},
 act(c,s,k){s.i=k=='zero'?0:(s.i||0)+1;if(s.i==c.f.length-1)show()}},
sort:{st:(c,s)=>{const a=s.a||[],i=Math.min(s.i||0,c.items.length-1),it=c.items[i],g=a[i],end=a.filter(x=>x!=null).length==c.items.length;
  return `<div class="prog" aria-label="Item ${i+1} of ${c.items.length}">${c.items.map((x,j)=>`<i class="${a[j]==null?'':a[j]==x[1]?'y':'n'}${j==i?' c':''}"></i>`).join('')}</div><div class="item"><div>${it[0]}</div></div><div class="opts">${c.bins.map((b,j)=>`<button class="opt${g!=null&&j==it[1]?' yes':g===j?' no':''}" data-a="bin:${j}" ${g!=null?'disabled':''}>${b}</button>`).join('')}</div>${g!=null?`<p class="ask fb" role="status">${g==it[1]?'':`Better: ${c.bins[it[1]].toLowerCase()}. `}${it[2]}</p><div class="opts">${i<c.items.length-1?'<button class="btn go" data-a="nx">Next one</button>':`<button class="btn alt" data-a="zero">Sort again</button>`}</div>`:c.q?`<p class="small">${c.q}</p>`:''}`},
 act(c,s,k,[v]){if(k=='zero'){s.a=[];s.i=0}else if(k=='nx')s.i=(s.i||0)+1;else{(s.a??=[])[s.i||0]=+v;if(s.a.length>=Math.min(c.need||4,c.items.length))show()}}},
mix:{st:(c,s)=>{const on=mixOn(c,s),o=c.out(on);return `${out(o)}<div class="tog">${c.t.map((t,i)=>`<label><input type="checkbox" id="m${i}" ${on[i]?'checked':''}>${t}</label>`).join('')}</div>`},
 inp(c,s){s.on=c.t.map((_,i)=>i).filter(i=>$('#m'+i).checked);const o=c.out(mixOn(c,s));s.n=(s.n||0)+1;if('win'in o?o.win:s.n>=2)show();return 1}},
dial:{st:(c,s)=>{const v=dv(c,s);return `<div class="out">${out(c.out(v))}</div><div class="rngs">${c.r.map(r=>`<label for="r-${r[0]}"><span>${r[1]}<b id="b-${r[0]}">${r[6]?r[6](v[r[0]]):v[r[0]]}</b></span><input type="range" id="r-${r[0]}" min="${r[2]}" max="${r[3]}" step="${r[5]||1}" value="${v[r[0]]}"></label>`).join('')}</div>`},
 inp(c,s){s.v=Object.fromEntries(c.r.map(r=>[r[0],+$('#r-'+r[0]).value]));const v=dv(c,s),o=c.out(v);$('#stage .out').innerHTML=out(o);c.r.forEach(r=>$('#b-'+r[0]).textContent=r[6]?r[6](v[r[0]]):v[r[0]]);s.n=(s.n||0)+1;if('win'in o?o.win:s.n>=3)show();after()}},
look:{st:(c,s)=>{const f=s.f||[],hits=c.tx.filter(x=>x[1]&&x[2]!==0).length,got=f.filter(i=>c.tx[i][1]&&c.tx[i][2]!==0).length;return `<div class="paper look${c.rows?' rows':''}">${c.head?`<h4>${c.head}</h4>`:''}${c.tx.map((x,i)=>x[1]===null?`<span>${x[0]}</span>`:`<button data-a="hit:${i}" class="${f.includes(i)?x[2]===0?'miss':'hit':''}">${x[0]}</button>`).join(c.rows?'':' ').replace(/ <span>(?=[.,;])/g,'<span>')}</div><p class="ask fb" role="status">${s.l!=null?c.tx[s.l][1]:c.q}</p><p class="small">${got} of ${hits} found</p>`},
 act(c,s,k,[i]){s.l=+i;s.f=[...new Set([...(s.f||[]),+i])];const hits=c.tx.filter(x=>x[1]&&x[2]!==0).length;if(s.f.filter(j=>c.tx[j][1]&&c.tx[j][2]!==0).length>=(c.need||hits))show()}},
names:{st:(c,s)=>`<div class="recap">${c.rows.map(r=>`<button data-a="ch:${r[2]}"><span>${r[0]}</span><b>${r[1]}</b></button>`).join('')}</div>${c.qz?`<p class="ask">Now test your intuition</p>${c.qz.map((q,i)=>`<div class="q"><p><b>${q[0]}</b></p><div class="opts">${q[1].map((o,j)=>opt(`qz:${i}:${j}`,o,s.q?.[i]===j)).join('')}</div>${s.q?.[i]!=null?`<p class="ans"><b>${s.q[i]==q[2]?'Right.':'Not quite.'}</b> ${q[3]}</p>`:''}</div>`).join('')}`:''}`,
 act(c,s,k,[i,j]){(s.q??={})[i]=+j}}};

/* ---- page ---- */
const save=()=>{try{localStorage.setItem('intuition-v2',JSON.stringify(S))}catch{}};
const doneT=t=>t.ch.every(c=>S.open[t.id+'/'+c.id]);
const tell=()=>{save();if(inSite)parent.postMessage({route:'intuition',at:T.id,s:C.id,n:C.n,done:TP.filter(doneT).map(t=>t.id)},'*')};
function after(){const open=C.k=='names'||shown(C.id),L=S.step==T.ch.length-1,nx=TP[TP.indexOf(T)+1];
 const h=(open?`<h3>${C.k=='names'?'The whole idea in one sentence':'What you just noticed'}</h3><p class="idea">${C.idea}</p>${lit(C.a||'',TM[key()]?.[0])}${TM[key()]?`<div class="term"><small>The technical term</small><b>${TM[key()][1]}</b><p>${TM[key()][2]}</p>${inSite&&TM[key()][3]?`<button data-a="out:cards:${TM[key()][3]}">Open the study card</button>`:''}</div>`:''}${C.lim?`<details><summary>Where this picture is too simple</summary><p style="margin-top:6px">${C.lim}</p></details>`:''}`:`<p style="color:var(--soft)">Try it first. What it tells you will appear here.</p>`)
 +(L?`<div class="on2">${INC[T.id]?`<button data-a="out:simulator:${T.id}"><b>Now fix one: ${INC[T.id]}</b><span>Diagnose a failing system in the simulator</span></button>`:''}${T.sec=='start'?'':`<button data-a="out:explained:${T.id}"><b>See ${T.name} in the explained route</b><span>The same topic with a 3D model and more detail</span></button>`}${inSite?`<button data-a="out:refs:${T.id}"><b>Read further</b><span>The papers, books and reports behind this topic</span></button>`:''}</div>`:'')
 +`<div class="nav">${S.step?'<button class="btn alt" data-a="back">Back</button>':''}${open?(L?(PN?`<button class="btn" data-a="${PN.id?'topic:'+PN.id:'pathend'}">${PN.id?'Next on your path: '+PN.name:'Path finished: '+PN.end}</button>`:nx?`<button class="btn" data-a="topic:${nx.id}">Next topic: ${nx.name}</button>`:'<button class="btn" data-a="topic:map">Back to the first topic</button>'):`<button class="btn" data-a="next">Next: ${T.ch[S.step+1].n}</button>`):'<button class="btn alt" data-a="reveal">Skip to the explanation</button>'}</div>`;
 const A=$('#after');if(A.dataset.h!==h){A.innerHTML=h;A.dataset.h=h;rail();if(open)tell()}}
function rail(){$('#rail').innerHTML=T.ch.map((x,i)=>`<button data-a="ch:${i}" class="${i==S.step?'on':S.open[T.id+'/'+x.id]?'done':''}" ${i==S.step?'aria-current="step"':''}><i>${i+1}</i>${x.n}</button>`).join('')}
function render(prev,focus){const s=cs();if(C.k=='names')show();
 $('#intro').innerHTML=`<p class="where">${SECS.find(x=>x[0]==T.sec)[1]} › ${FULL[T.id]||T.name} · chapter ${S.step+1} of ${T.ch.length} <span class="asof">Checked ${ASOF}</span></p><h2>${C.h}</h2><p>${C.i}</p>`;
 $('#stage').innerHTML=C.stage?C.stage(s):K[C.k].st(C,s);C.post?.(prev,s);after();rail();
 if(focus)(document.querySelector(`#stage [data-a="${focus}"]:not([disabled])`)||document.getElementById(focus)||$('#stage .btn')||$('#stage button'))?.focus({preventScroll:true})}
const mid=(r,b)=>{if(b)r.scrollLeft=b.offsetLeft-r.offsetLeft-r.clientWidth/2+b.clientWidth/2};
function go(t,i){T=TP.find(x=>x.id==t)||TP[0];if(typeof i=='string'){const j=T.ch.findIndex(c=>c.id==i);i=j<0?undefined:j}S.t=T.id;S.step=Math.max(0,Math.min(T.ch.length-1,i??S.last[T.id]??0));S.last[T.id]=S.step;C=T.ch[S.step];
 $('#secs').innerHTML=SECS.map(([id,n])=>`<button data-a="sec:${id}" class="${id==T.sec?'on':''}">${n}<small>${TP.filter(x=>x.sec==id).length}</small></button>`).join('');
 $('#tops').innerHTML=TP.filter(x=>x.sec==T.sec).map((x,i)=>`<button data-a="topic:${x.id}" class="${x==T?'on ':''}${doneT(x)?'ok':''}" ${x==T?'aria-current="page"':''}><i>${i+1}</i>${x.name}</button>`).join('');
 history.replaceState(null,'','#'+T.id+(S.step?'-'+(S.step+1):''));$('#after').dataset.h='';
 render();scrollTo(0,0);mid($('#rail'),$('#rail .on'));mid($('#tops'),$('#tops .on'));mid($('#secs'),$('#secs .on'));tell()}
const NAV={ch:i=>go(T.id,+i),next:()=>go(T.id,S.step+1),back:()=>go(T.id,S.step-1),topic:t=>go(t),sec:x=>go(TP.find(t=>t.sec==x).id),reveal(){show();render()},pathend:()=>parent.postMessage({pathend:1},'*'),
 out(r,id){if(inSite)parent.postMessage({go:r,at:id},'*');else{const a=document.createElement('a');a.href=LINKS[r];a.target='_blank';a.rel='noopener';a.click()}}};
const act=e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const[k,...x]=b.dataset.a.split(':');if(NAV[k])return NAV[k](...x);
 const prev={gl:S.tf.gl,mag:S.tf.mag,s:{...cs()}};(C.act||((k,x)=>K[C.k].act(C,cs(),k,x)))(k,x,cs());render(prev,b.dataset.a);save()};
document.addEventListener('click',act);
document.addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches('g[data-a]')){e.preventDefault();act(e)}});
document.addEventListener('input',e=>{const id=e.target.id;if(!e.target.closest('#stage'))return;
 if(C.input){C.input(cs());if(C.stage){const t=document.createElement('div');t.innerHTML=C.stage(cs());const a=[...$('#stage').children],b=[...t.children];a.forEach((x,i)=>{if(!x.querySelector('input'))x.innerHTML=b[i].innerHTML;else{const l=x.querySelector('.ask');if(l)l.innerHTML=b[i].querySelector('.ask').innerHTML}})}after()}
 else if(K[C.k].inp(C,cs()))render(null,id);save()});
const parse=()=>{const m=location.hash.slice(1).match(/^([a-z]+)(?:-(\d+)|\/([a-z]+))?$/);return m&&TP.some(t=>t.id==m[1])?[m[1],m[2]?m[2]-1:m[3]]:null};
addEventListener('message',e=>{if(e.source===parent&&inSite&&'path'in(e.data||{})){PN=e.data.path;after()}if(e.source===parent&&inSite&&TP.some(t=>t.id==e.data?.open))go(e.data.open,e.data.step||undefined)});
addEventListener('hashchange',()=>{const p=parse();if(p&&(p[0]!=T.id||(p[1]!=null&&p[1]!=S.step)))go(...p)});
let onTf=()=>{};
return{topic:t=>TP.push(t),terms,TP,SECS,bars,opt,show,shown,say,paper,chat,tiles,ic,line,pix,LH,PAL,rnd,rows,big,get tf(){return S.tf},set onTf(f){onTf=f},
 start(){document.body.classList.toggle('in',inSite);if(inSite)$('#ttl').hidden=true;
  const order=['map','before','transformer','reason','pretrain','finetune','rlhf','distill','rsi','fit','models','platforms','tools','rag','agents','traces','design','evals','grading','validation','bench','pipeline','evalapps','redteam','threats','safety','interp','rai','vision','media','society','econ','dc'];
  TP.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  const boot=d=>{try{const o=d?.S||JSON.parse(localStorage.getItem('intuition-v2')||'null');if(o?.open)S={...fresh(),...o,tf:{...tf0(),...o.tf}}}catch{}if(S.open['pretrain/hospital'])S.open['transformer/hospital']=1;if(S.open['bench/coin'])S.open['validation/coin']=1;onTf(S.tf);const p=parse();p?go(...p):go(S.t)};
  const hot=window.claude?.hot;hot?.snapshot?.(()=>({S}));if(hot?.ready)hot.ready(boot);else boot(hot?.data)}};
})();
