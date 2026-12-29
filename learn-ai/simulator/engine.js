{
const $=s=>document.querySelector(s),{R,REG}=SX;
/* Sections, topic names and order match the other two routes. */
let PN=null;/* on a learning path of the website: the topic that comes next there, or its end */
const SECS=[['how','How LLMs work',[['before','Before Transformers'],['transformer','Transformers'],['reason','Reasoning models']]],
['adapt','Training models',[['pretrain','Pre-training'],['finetune','Fine-tuning'],['rlhf','RLHF'],['distill','Distillation'],['rsi','Self-improvement']]],
['build','Building with AI',[['fit','When to use AI'],['models','AI models'],['platforms','Platforms'],['tools','Prompts & tools'],['rag','RAG'],['agents','AI agents'],['traces','Agent traces'],['design','AI system design']]],
['eval','Testing AI',[['evals','Evaluation basics'],['grading','Grading answers'],['validation','Metrics & tests'],['bench','Benchmarks'],['pipeline','Test pipelines'],['evalapps','Testing AI apps']]],
['trust','Trust & safety',[['redteam','Red-teaming'],['threats','New threats'],['safety','Safety'],['interp','Interpretability'],['rai','Responsible AI']]],
['beyond','Images, video & robots',[['vision','Vision & robots'],['media','Images & video']]],
['society','AI & society',[['society','Jobs & work'],['econ','Economics'],['dc','Data centres']]]];
/* Names used in links before every topic had an incident */
const OLD={refund:'rag',churn:'finetune',loop:'agents',sure:'validation'};
/* labs of the practice section that deepen an incident */
const LAB={redteam:[1,'Hidden instructions'],agents:[2,'Errors that build up'],rai:[3,'Unequal treatment'],society:[4,'Rubber-stamping'],rag:[5,'Wrong or outdated policy'],fit:[6,'Invented figures'],tools:[8,'Excessive access'],grading:[9,'Misleading tests'],evals:[10,'Plan the validation'],pipeline:[12,'The silent model update'],interp:[13,'Explaining a refusal'],validation:[14,'Sure but wrong'],platforms:[15,'Personal data in the wrong place'],evalapps:[18,'From test to pilot'],rlhf:[20,'Promises in the chat'],bench:[22,'Good only in the test']};
const M=[];SECS.forEach(([sid,sn,ts],si)=>ts.forEach(([id,name],ti)=>{const m=REG[id];if(m)M.push(Object.assign(m,{top:name,si,ti}))}));
const idx=id=>M.findIndex(m=>m.id==(OLD[id]||id));

const blank=m=>({open:[],cur:-1,t:0,dx:null,c:Object.fromEntries(m.ctl.map(k=>[k.k,k.r?k.def??k.r[0]:k.o?k.def||0:false])),a:null,runs:0,last:null,log:[],won:false,hint:false});
let S={i:0,m:M.map(blank)},prevM=null;
const KEY='ai-incidents-v1',shape=m=>m.ctl.map(c=>c.k).join()+m.inst.length;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(Object.fromEntries(M.map((m,i)=>[m.id,S.m[i]]).filter(x=>x[1].t||x[1].won||x[1].dx!=null).map(([id,s])=>[id,{...s,shape:shape(REG[id])}]))))}catch{}};
const load=()=>{try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');M.forEach((m,i)=>{if(d[m.id]?.shape==shape(m))S.m[i]={...blank(m),...d[m.id]}})}catch{}};
const base=m=>blank(m).c,clock=t=>t<60?t+' min':Math.floor(t/60)+' h'+(t%60?' '+t%60:'');
const round=(g,v)=>+v.toFixed(g.d?2:g.d1?1:g.up?0:1);
const okG=(g,v)=>g.plain?null:g.up?round(g,v)>=g.lim:round(g,v)<=g.lim;
const fmt=(g,v)=>{const x=g.d?v.toFixed(2):g.d1?v.toFixed(1):R(v).toLocaleString('en');return g.pre?(v<0&&+x?'−':'')+g.u+x.replace('-',''):x.replace('-','−')+g.u};
const ang=(g,v)=>{const lo=g.min||0;return -90+180*Math.min(1,Math.max(0,(v-lo)/(g.max-lo)))};
const arc=(a,b,r=62)=>{const p=t=>{const q=(t-90)*Math.PI/180;return(80+r*Math.cos(q)).toFixed(1)+' '+(82+r*Math.sin(q)).toFixed(1)};return `M${p(a)}A${r} ${r} 0 0 1 ${p(b)}`};
const met=(m,s)=>m.sim(s.a||base(m));
const wins=(m,now,a)=>m.g.every(g=>okG(g,now[g.k])!==false)&&(!m.need||!!m.need(a));
const inSite=parent!==self;

const ctl=(c,s,L)=>c.r?`<label class="rng" for="c-${c.k}"><span>${c.n}<b id="v-${c.k}">${c.f(s.c[c.k])}</b></span><input type="range" id="c-${c.k}" min="${c.r[0]}" max="${c.r[1]}" step="${c.r[2]||1}" value="${s.c[c.k]}" ${L?'disabled':''}></label>`
 :c.o?`<fieldset class="opt"><legend>${c.n}</legend>${c.o.map((o,j)=>`<label><input type="radio" name="o-${c.k}" id="o-${c.k}-${j}" ${s.c[c.k]==j?'checked':''} ${L?'disabled':''}>${o}</label>`).join('')}</fieldset>`
 :`<label><input type="checkbox" id="c-${c.k}" ${s.c[c.k]?'checked':''} ${L?'disabled':''}>${c.n}</label>`;

function draw(){const m=M[S.i],s=S.m[S.i],now=met(m,s),act=document.activeElement?.id,sec=SECS[m.si];
 $('#secs').innerHTML=SECS.map(([id,n,t],i)=>`<button id="s${i}" class="${i==m.si?'on':''}">${n}<small>${t.length}</small></button>`).join('');
 $('#tabs').innerHTML=M.map((x,i)=>x.si==m.si?`<button id="t${i}" class="${i==S.i?'on':''}${S.m[i].won?' ok':''}" ${i==S.i?'aria-current="page"':''}><i>${x.ti+1}</i>${x.top}</button>`:'').join('');
 $('#brief').innerHTML=`<p class="where">${sec[1]} › ${m.top} · incident ${m.ti+1} of ${sec[2].length}</p><h2>${m.h}</h2><p>${m.b}</p>`;
 $('#dials').innerHTML=m.g.map((g,i)=>{const v=now[g.k],o=okG(g,v),L=g.plain?0:ang(g,g.lim);
  return `<div class="dial ${o===null?'':o?'good':'bad'}"><svg viewBox="0 0 160 100" aria-hidden="true"><path d="${arc(-90,90)}" fill="none" stroke="#ffffff24" stroke-width="15"/>${g.plain?'':`<path d="${g.up?arc(L,90):arc(-90,L)}" fill="none" stroke="#5ccbd1" stroke-width="15"/>`}<g class="nd" style="transform:rotate(${ang(g,(prevM||now)[g.k])}deg)"><path d="M77 82L80 24L83 82z" fill="${o===false?'#f2a541':'#eef4f1'}"/></g><circle cx="80" cy="82" r="7" fill="#eef4f1"/></svg><b>${fmt(g,v)}</b><span>${g.n}</span><small>${g.plain?'for comparison':(g.lim||g.up?(g.up?'aim for at least ':'aim for at most ')+(g.pre?g.u+(g.d?g.lim.toFixed(2):g.lim):g.lim.toLocaleString('en')+g.u):'aim for none')}</small></div>`}).join('');
 if(prevM){$('#dials').offsetWidth;document.querySelectorAll('.nd').forEach((e,i)=>e.style.transform=`rotate(${ang(m.g[i],now[m.g[i].k])}deg)`);prevM=null}
 $('#insts').innerHTML=m.inst.map((x,i)=>`<button id="i${i}" class="inst${i==s.cur?' on':s.open.includes(i)?' seen':''}" aria-pressed="${i==s.cur}">${x.n}<small>${s.open.includes(i)?'opened':x.c+' min'}</small></button>`).join('');
 const p=$('#panel');p.className='panel'+(s.cur<0?' empty':'');p.innerHTML=s.cur<0?'<p>Nothing opened yet. What would you look at first?</p>':`<h4>${m.inst[s.cur].n}</h4>`+m.inst[s.cur].h(s.a||base(m))+(s.a&&!m.inst[s.cur].h.length?'<p class="sub">Recorded before you made any changes.</p>':'');
 /* rows of one list share the width of the first column */
 p.querySelectorAll('.li').forEach(e=>{const q=e.previousElementSibling;if(q?.matches('.li')){const g=[q,e];if(g.some(x=>x.querySelector('.k.wide')))g.forEach(x=>x.querySelector('.k').classList.add('wide'))}});
 [...p.querySelectorAll('.li')].reverse().forEach(e=>{const q=e.nextElementSibling;if(q?.matches('.li')&&q.querySelector('.k.wide'))e.querySelector('.k').classList.add('wide')});
 const L=s.dx===null;
 $('#side').innerHTML=`${s.last?`<div class="res${s.won&&s.last[2]?' win':''}" id="res" role="status"><b>${s.last[0]}</b>${s.last[1]}</div>`:''}
 <div class="box"><h3>Name the cause</h3><p class="sub">Commit to one before you touch anything. You can change your mind.</p>${m.cz.map((c,i)=>`<label><input type="radio" name="dx" id="d${i}" ${s.dx===i?'checked':''}>${c}</label>`).join('')}</div>
 <div class="box${L?' lock':''}"><h3>Change the system</h3><p class="sub">${L?'Unlocks once you have named a cause.':'Pick one or more changes, then run it.'}</p>${m.ctl.map(c=>ctl(c,s,L)).join('')}<button class="btn go" id="run" ${L?'disabled':''}>${m.run||'Run the week'}</button></div>
 <div class="box"><h3>Your log</h3><p class="sub">${s.log.length?`${clock(s.t)} so far, ${s.runs} ${s.runs==1?'run':'runs'}`:'Empty for now.'}</p>${s.log.length?`<ul class="log">${s.log.map(l=>`<li><span>${clock(l[0])}</span>${l[1]}</li>`).join('')}</ul>`:''}${s.hint?`<p style="margin-top:10px"><b>Hint:</b> ${m.hint}</p>`:''}<div class="row">${s.hint||s.won?'':'<button class="btn alt" id="hint">Give me a hint</button>'}<button class="btn alt" id="reset">Restart incident</button></div></div>`;
 const d=$('#deb');d.hidden=!s.won;
 if(s.won){const left=M.map((x,i)=>i).filter(i=>!S.m[i].won),nx=left.find(i=>i>S.i)??left[0];d.innerHTML=`<div class="wrap"><h2 id="dh" tabindex="-1">${m.deb[0]}</h2><div class="dg"><div><h3>What happened</h3><p>${m.deb[1]}</p></div><div><h3>Why the tempting fixes fail</h3><p>${m.deb[2]}</p></div><div><h3>Catch it earlier next time</h3><p>${m.deb[3]}</p></div></div><p style="margin-top:22px">You took ${clock(s.t)}, opened ${s.open.length} of ${m.inst.length} instruments and ran it ${s.runs==1?'once':s.runs==2?'twice':s.runs+' times'}. ${s.first===m.cx?'Your first diagnosis was right.':'Your first diagnosis was “'+m.cz[s.first]+'”.'} Solved so far: ${M.length-left.length} of ${M.length}.</p><div class="row">${PN?`<button class="btn" id="next" data-n="${PN.id?idx(PN.id):'end'}">${PN.id?'Next on your path: '+PN.name:'Path finished: '+PN.end}</button>`:nx!=null?`<button class="btn" id="next" data-n="${nx}">Next: ${M[nx].tab}</button>`:`<p><b>All ${M.length} incidents are solved.</b></p>`}${inSite?`<button class="btn alt" data-out="intuition">${m.top} in Intuition</button><button class="btn alt" data-out="explained">${m.top} in Explained</button>${LAB[m.id]?`<button class="btn alt" data-out="practice">Go deeper in the risk lab: ${LAB[m.id][1]}</button>`:''}`:''}</div></div>`}
 const ASOF='December 2026';$('#foot').textContent='Content checked in '+ASOF+'. Invented companies and simplified systems. '+(m.live?'This incident calculates its results live from made-up data.':'The numbers in this incident are scripted to show the typical pattern.')+' Your progress is saved in this browser only.';
 if(act)document.getElementById(act)?.focus({preventScroll:true});
 save();if(inSite)parent.postMessage({at:m.id,done:M.filter((x,i)=>S.m[i].won).map(x=>x.id)},'*')}
const mid=(t,b)=>{if(b)t.scrollLeft=b.offsetLeft-t.offsetLeft-(t.clientWidth-b.offsetWidth)/2};
const show=()=>{mid($('#secs'),$('#secs .on'));mid($('#tabs'),$('#tabs .on'))};
const goto=i=>{S.i=i;prevM=null;history.replaceState(null,'','#'+M[i].id);draw();scrollTo(0,0);show()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const m=M[S.i],s=S.m[S.i],id=b.id;
 if(b.dataset.out)return parent.postMessage({go:b.dataset.out,at:b.dataset.out=='practice'?'lab-'+LAB[m.id][0]:m.id},'*');
 if(/^s\d$/.test(id)){const a=M.map((x,i)=>i).filter(i=>M[i].si==id[1]);return goto(a.find(i=>!S.m[i].won)??a[0])}
 if(/^t\d+$/.test(id))return goto(+id.slice(1));
 if(id=='next')return b.dataset.n=='end'?parent.postMessage({pathend:1},'*'):goto(+b.dataset.n);
 if(/^i\d$/.test(id)){const i=+id[1];s.cur=i;if(!s.open.includes(i)){s.open.push(i);s.t+=m.inst[i].c;s.log.push([s.t,m.inst[i].n])}draw();if(innerWidth<901)$('#panel').scrollIntoView({block:'nearest'});return}
 if(id=='hint'){s.hint=true;return draw()}
 if(id=='reset'){S.m[S.i]=blank(m);return draw()}
 if(id=='run'){prevM=met(m,s);const was=s.won;s.a={...s.c};s.runs++;s.t+=30;const now=met(m,s),win=wins(m,now,s.a);if(s.first==null)s.first=s.dx;s.last=[...m.say(s.a,now,win),win];s.won=was||win;s.log.push([s.t,'Ran it: '+s.last[0]]);draw();
  if(win&&!was){scrollTo({top:0,behavior:'smooth'});$('#dh').focus({preventScroll:true})}else if(innerWidth<901)$('#dials').scrollIntoView({block:'center'});else scrollTo({top:0,behavior:'smooth'})}});
document.addEventListener('input',e=>{const m=M[S.i],s=S.m[S.i],id=e.target.id;let x;
 if(/^d\d$/.test(id)){s.dx=+id[1];s.log.push([s.t,'Diagnosis: '+m.cz[s.dx]]);return draw()}
 if(x=id.match(/^o-(\w+)-(\d)$/)){s.c[x[1]]=+x[2];return save()}
 if(id.startsWith('c-')){const k=id.slice(2),c=m.ctl.find(x=>x.k==k);s.c[k]=c.r?+e.target.value:e.target.checked;if(c.r)$('#v-'+k).textContent=c.f(s.c[k]);save()}});
const fromHash=()=>Math.max(0,idx(location.hash.slice(1)));
addEventListener('hashchange',()=>{const i=fromHash();if(i!=S.i)goto(i)});
addEventListener('message',e=>{if(inSite&&e.source===parent&&'path'in(e.data||{})){const n=e.data.path;if(JSON.stringify(n)!=JSON.stringify(PN)){PN=n;draw()}return}const i=idx(e.data?.open);if(inSite&&e.source===parent&&i>=0)goto(i)});
load();S.i=fromHash();draw();show();document.fonts?.ready.then(show);
self.SIM={M,S,SECS,base,okG,wins};
}
