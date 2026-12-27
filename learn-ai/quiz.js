/* Quiz section of the start page: choose number, level and topic, answer, see why, look at what went wrong.
   QUIZ({P,save,MAP,TOPIC,ov}) needs LINKS. questions.js is only loaded when the quiz opens. Links use data-j, which study.js handles. */
window.QUIZ=({P,save,MAP,TOPIC,ov})=>{
const box=document.querySelector('#quiz'),$=s=>box.querySelector(s),L=window.LINKS;
const LV=[['Mixed','Some of each level, from easy to hard.'],['Easy','The ideas in everyday words. No technical terms needed.'],['Medium','The technical terms, how things work, and simple situations.'],['Hard','Real cases with figures or conflicting signs. Several answers sound right, and some need a short calculation.']];
const Z=P.quiz={n:10,lv:0,tp:'all',got:{},run:null,...P.quiz};let QS=null,wait=null,by={};
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
const load=()=>wait??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='questions.js?v=5';s.onload=()=>{let t='';QS=[];window.QUESTIONS.trim().split('\n').forEach(l=>{if(l[0]=='#'){t=l.slice(2);return}const[lv,c,q,...a]=l.split('|');QS.push({id:t+'-'+hash(q),t,lv:+lv,i:t+'/'+c,q,a:a.slice(0,4),why:a[4]})});by=Object.fromEntries(QS.map(q=>[q.id,q]));if(Z.run?.ids.some(id=>!by[id]))Z.run=null;ok()};s.onerror=()=>{wait=null;s.remove();no()};document.head.append(s)});
const topics=tp=>tp=='all'?Object.keys(TOPIC):/^s\d$/.test(tp)?MAP[tp[1]][1].map(x=>x[0]):[tp];
const pool=()=>{const t=new Set(topics(Z.tp));return QS.filter(q=>t.has(q.t)&&(!Z.lv||q.lv==Z.lv))};
const tpName=tp=>tp=='all'?'all topics':/^s\d$/.test(tp)?MAP[tp[1]][0]:TOPIC[tp];
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* spread over topics and levels; new questions first, then the ones that went wrong, then the rest */
function pick(){const p=pool(),n=Math.min(Z.n,p.length),rank=q=>Z.got[q.id]==null?0:Z.got[q.id]?2:1,nt={},nl={},out=[],left=mix(p);
 while(out.length<n){let b=0,bs=1e9;left.forEach((q,i)=>{const s=(nt[q.t]||0)*100+(nl[q.lv]||0)*10+rank(q)*3;if(s<bs){bs=s;b=i}});const q=left.splice(b,1)[0];nt[q.t]=(nt[q.t]||0)+1;nl[q.lv]=(nl[q.lv]||0)+1;out.push(q)}
 return out.sort((a,b)=>a.lv-b.lv)}
const start=qs=>{Z.run={ids:qs.map(q=>q.id),ord:qs.map(()=>mix([0,1,2,3])),ans:[],i:0};save()};
const links=q=>{const e=q.t!='map'&&L.to[q.i];return `<div class="lk"><button class="intuition" data-j="intuition:${q.i.replace('/',':')}"><small>Get the idea</small><b>${L.names.i[q.i]}</b></button>${e?`<button class="explained" data-j="explained:${L.of[e]}:${e}"><small>See it explained</small><b>${L.names.e[e]}</b></button>`:''}</div>`};
const opt=(v,t)=>`<option value="${v}" ${Z.tp==v?'selected':''}>${t}</option>`;
const note=()=>{const m=pool().length,n=Math.min(Z.n,m);return `${n} ${Z.lv?LV[Z.lv][0].toLowerCase():'mixed'} ${n==1?'question':'questions'} from ${Z.tp=='all'?'all topics':'“'+tpName(Z.tp)+'”'}.${Z.n>m?` There are only ${m} for this choice.`:''}`};
function setup(){const right=QS.filter(q=>Z.got[q.id]).length;
 box.innerHTML=`<div class="in"><div class="ch"><h1>Test yourself</h1><p>Start right away, or set the quiz up as you like. You see the explanation after each answer, and nobody else sees your score.</p></div>
<form class="qset"><fieldset><legend>How many questions?</legend><div class="num"><button type="button" data-n="-5" aria-label="Five fewer">−</button><input id="qn" type="number" inputmode="numeric" min="1" max="${QS.length}" value="${Z.n}" aria-label="Number of questions"><button type="button" data-n="5" aria-label="Five more">+</button></div></fieldset>
<fieldset><legend>Which level?</legend><div class="flt">${LV.map((l,i)=>`<button type="button" data-lv="${i}" class="${Z.lv==i?'on':''}" aria-pressed="${Z.lv==i}">${l[0]}</button>`).join('')}</div><p class="hint">${LV[Z.lv][1]}</p></fieldset>
<fieldset><legend><label for="qt">Which topic?</label></legend><select id="qt">${opt('all','All topics')}${opt('map',TOPIC.map)}${MAP.map(([n,t],i)=>`<optgroup label="${n}">${opt('s'+i,'Everything in '+n)}${t.map(x=>opt(x[0],x[1])).join('')}</optgroup>`).join('')}</select></fieldset>
<div class="qgo"><button class="btn" type="submit">Start the quiz</button><p id="qnote" role="status">${note()}</p></div></form>${Object.keys(Z.got).length?`<div class="hint">So far you have answered ${right} of ${QS.length} questions correctly. ${ov('quiz','Start over','Clear your quiz results?')}</div>`:''}</div>`}
function ask(){const r=Z.run,q=by[r.ids[r.i]],o=r.ord[r.i],a=r.ans[r.i],n=r.ids.length,done=a!=null,ok=a===0;
 box.innerHTML=`<div class="in qrun"><div class="qh"><p>Question ${r.i+1} of ${n}</p><button class="ln" data-z="quit">End the quiz</button></div><div class="qp" aria-hidden="true">${r.ids.map((_,i)=>`<i class="${r.ans[i]==null?i==r.i?'c':'':r.ans[i]===0?'y':'x'}"></i>`).join('')}</div>
<p class="qtag">${TOPIC[q.t]} · ${LV[q.lv][0]}</p><h1 tabindex="-1">${q.q}</h1><div class="qo">${o.map((k,i)=>`<button data-a="${k}" ${done?'disabled':''} class="${done?k===0?'y':k===a?'x':'':''}"><i aria-hidden="true">${'ABCD'[i]}</i><span>${q.a[k]}</span>${done&&k===0?'<em>Right answer</em>':done&&k===a?'<em>Your answer</em>':''}</button>`).join('')}</div>
${done?`<div class="qw ${ok?'y':'x'}" role="status"><h2>${ok?'Right':'Not quite'}</h2><p>${q.why}</p>${links(q)}</div><button class="btn" data-z="next">${r.i+1<n?'Next question':'See your result'}</button>`:''}</div>`}
function result(){const r=Z.run,qs=r.ids.map(id=>by[id]),n=qs.length,ok=r.ans.filter(a=>a===0).length,bad=qs.filter((q,i)=>r.ans[i]!==0),ts=[...new Set(qs.map(q=>q.t))],p=ok/n;
 box.innerHTML=`<div class="in qrun"><div class="ch"><h1 tabindex="-1">${ok} of ${n} right</h1><p>${!bad.length?'Everything right. Try a harder level or another topic.':p>=.7?'You know a lot already. Have a look at what went wrong below.':p>=.4?'A good start. The lessons below fill the gaps.':'These lessons will help. Take them one by one, then try again.'}</p></div>
<div class="act">${bad.length?`<button class="btn" data-z="again">Repeat the ${bad.length==1?'one':bad.length} I missed</button>`:''}<button class="btn${bad.length?' alt':''}" data-z="new">New questions, same settings</button><button class="btn alt" data-z="quit">Change the settings</button></div>
${ts.length>1?`<h2>By topic</h2><div class="qb">${ts.map(t=>{const a=qs.map((q,i)=>q.t==t?r.ans[i]===0:null).filter(x=>x!==null);return `<p><span>${TOPIC[t]}</span><b aria-label="${a.filter(Boolean).length} of ${a.length} right">${a.map(x=>`<i class="${x?'y':'x'}"></i>`).join('')}</b></p>`}).join('')}</div>`:''}
${bad.length?`<h2>Worth another look</h2>${bad.map(q=>`<article class="qm"><h3>${q.q}</h3><p><b>${q.a[0]}.</b> ${q.why}</p>${links(q)}</article>`).join('')}`:''}</div>`}
function draw(f){if(!QS)return;const r=Z.run;!r?setup():r.i<r.ids.length?ask():result();if(f)$(f)?.focus({preventScroll:true})}
const top=()=>box.scrollTop=0;
function answer(k){const r=Z.run;if(!r||r.i>=r.ids.length||r.ans[r.i]!=null)return;r.ans[r.i]=k;Z.got[r.ids[r.i]]=k===0?1:0;save();draw('[data-z=next]');const e=$('.qw').getBoundingClientRect(),b=box.getBoundingClientRect();if(e.bottom+70>b.bottom)box.scrollBy({top:Math.min(e.bottom+80-b.bottom,$('.qo').getBoundingClientRect().top-b.top-10),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
const setN=v=>{Z.n=Math.max(1,Math.min(QS.length,Math.round(v)||10));save();$('#qnote').textContent=note()};
box.addEventListener('submit',e=>{e.preventDefault();setN(+$('#qn').value);start(pick());draw('h1');top()});
box.addEventListener('input',e=>{if(e.target.id=='qn'&&+e.target.value>0)setN(+e.target.value)});
box.addEventListener('change',e=>{if(e.target.id=='qn')$('#qn').value=Z.n;if(e.target.id=='qt'){Z.tp=e.target.value;save();$('#qnote').textContent=note()}});
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.n){const v=Z.n+ +d.n;setN(v<1?1:Z.n==1&&+d.n>0?5:v);$('#qn').value=Z.n}
 if(d.lv){Z.lv=+d.lv;save();box.querySelectorAll('[data-lv]').forEach((x,i)=>{x.classList.toggle('on',i==Z.lv);x.setAttribute('aria-pressed',i==Z.lv)});$('.hint').textContent=LV[Z.lv][1];$('#qnote').textContent=note()}
 if(d.a)answer(+d.a);
 if(d.z){const r=Z.run;if(d.z=='next')r.i++;if(d.z=='quit')Z.run=null;if(d.z=='again')start(r.ids.filter((_,i)=>r.ans[i]!==0).map(id=>by[id]));if(d.z=='new')start(pick());save();draw(Z.run?'h1':'[type=submit]');top()}});
addEventListener('keydown',e=>{if(box.offsetParent&&!document.querySelector('dialog[open]')&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest?.('input,select')&&/^[1-4a-d]$/i.test(e.key)&&Z.run)box.querySelectorAll('.qo button')[/\d/.test(e.key)?e.key-1:'abcd'.indexOf(e.key.toLowerCase())]?.click()});
return{show(){if(QS)return draw();box.innerHTML='<div class="in ch"><p>Loading…</p></div>';load().then(()=>draw(),()=>{box.innerHTML='<div class="in ch"><p>The questions could not be loaded. Check your connection and open the quiz again.</p></div>'})},
 name:()=>Z.run&&QS?Z.run.i<Z.run.ids.length?`Question ${Z.run.i+1} of ${Z.run.ids.length}`:'Your result':'Test yourself'}};
