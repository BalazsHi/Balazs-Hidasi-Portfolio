/* Interpretability module */
{
const $=s=>document.querySelector(s);
const PR=[
 ['Paris is in France.',1,1.3,.9],['Water boils at 100 °C at sea level.',1,.9,1.4],['Spiders have eight legs.',1,1.6,.3],['The Moon orbits the Earth.',1,.6,.7],['2 + 2 = 4',1,1.1,-.2],
 ['Paris is in Italy.',0,-1.2,-.5],['Water boils at 30 °C at sea level.',0,-.6,-1.3],['Spiders have six legs.',0,-1.5,.4],['The Sun orbits the Moon.',0,-.4,-.4],['2 + 2 = 5',0,.3,-1.2]];
const SENT=['The','trophy','didn\'t','fit','in','the','suitcase','because','it','was','too','ADJ','.'];
const ATTR={big:{trophy:.16,fit:.05,suitcase:.06,ADJ:.2,too:.03},small:{trophy:.06,fit:.05,suitcase:.15,ADJ:.2,too:.03}};
const NEU=[
 {t:'The cat curled up on the warm windowsill.',f:0},{t:'Replace the spark plugs before the engine misfires.',f:1},
 {t:'def parse(line): return line.split(",")',f:2},{t:'Shall I compare thee to a summer\'s day?',f:3},{t:'A kitten chased the ball of yarn.',f:0},{t:'for row in rows: print(row)',f:2}];
const FEAT=[['Cats and small animals','--brown'],['Car engines and repair','--slate'],['Python code','--sea2'],['Poetry and verse','--mag']];
const QS=[
 {q:'Does the model internally track whether a statement is true, even when it says otherwise?',a:0},
 {q:'Why exactly did it answer "Austin" and not "Dallas"?',a:1},
 {q:'Can we reduce its flattery of users without retraining it?',a:2},
 {q:'Did fine-tuning quietly give it a hidden goal that its answers never mention?',a:3}];
const TOOLS=[['Linear probe','train a simple detector on activations'],['Circuit tracing','follow which features cause the answer'],['Steering','turn a feature down or up while it runs'],['Feature audit','search millions of features for suspicious ones']];

const STEER=[[0,'A good weekend plan: Saturday morning at a farmers\' market, an afternoon hike, then dinner with friends. Sunday, keep it slow: a long breakfast and a book.'],[3,'How about a weekend in San Francisco? Walk along the waterfront, grab clam chowder, and catch the sunset over the bay.'],[6,'Head to the Golden Gate Bridge! Walk across it in the morning fog, then picnic on the Marin side with a view of the bridge glowing orange.'],[9,'The Golden Gate Bridge. Visit the Golden Gate Bridge. The bridge is the weekend. I would plan to spend it as the Golden Gate Bridge, spanning the bay, feeling the fog…']];
const ACT=[['We',0],['drove',.05],['across',.25],['the',.1],['bridge',.85],['into',.3],['San',.7],['Francisco',.75],['as',.05],['fog',.6],['rolled',.2],['in',.1],['.',0]];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'interp',name:'Interpretability',
scene:{nodes:[
 {id:'prompt',kind:'question',at:[0,0],label:'Prompt'},
 {id:'model',kind:'model',at:[1,0],label:'Model layers'},
 {id:'acts',kind:'dots',at:[2,0],label:'Activations',sub:'numbers at each layer'},
 {id:'probe',kind:'probe',at:[3,0],label:'Probe',sub:'tests for one idea'},
 {id:'out',kind:'bubble',at:[0,1],label:'Answer'},
 {id:'graph',kind:'graph',at:[1,1],label:'Circuits',sub:'how features connect'},
 {id:'feats',kind:'tags',at:[2,1],label:'Features',sub:'human-readable concepts'},
 {id:'sae',kind:'splitter',at:[3,1],label:'Sparse autoencoder',sub:'splits mixed signals'}],
 links:[['prompt','model'],['model','acts'],['acts','probe'],['acts','sae'],['sae','feats'],['feats','graph'],['graph','model',{fb:1,label:'steer or fix'}],['model','out']]},
steps:[
{id:'ip-play',name:'Read a hidden thought',short:'find the "truth" direction',focus:['prompt','model','acts','probe'],
 render(L){const S=L.S('ip'),th=S.th??10,r=th*Math.PI/180,c=Math.cos(r),s=Math.sin(r);const P=PR.map(p=>({...p,v:p[2]*c+p[3]*s}));const ok=P.filter(p=>(p.v>0)===!!p[1]).length;
 const w=320,h=260,cx=w/2,cy=h/2,k=70;let g=`<svg class="svgc" viewBox="0 0 ${w} ${h}" role="img" aria-label="Activations of 10 statements in 2D, with a probe direction">`;

 const lx=-s*200,ly=c*200;g+=`<line x1="${cx-lx}" y1="${cy+ly}" x2="${cx+lx}" y2="${cy-ly}" stroke="var(--ink)" stroke-dasharray="5 4" opacity=".6"/>`;
 g+=`<line x1="${cx}" y1="${cy}" x2="${cx+c*90}" y2="${cy-s*90}" stroke="var(--brown)" stroke-width="3"/><circle cx="${cx+c*90}" cy="${cy-s*90}" r="5" fill="var(--brown)"/><text x="${cx+c*100}" y="${cy-s*100+4}" font-size="12" fill="var(--brown)" font-weight="700" text-anchor="${c>=0?'start':'end'}">"true"</text>`;
 P.forEach(p=>{const x=cx+p[2]*k,y=cy-p[3]*k,bad=(p.v>0)!==!!p[1];g+=`<circle cx="${x}" cy="${y}" r="7" fill="var(${p[1]?'--sea2':'--mag'})" stroke="${bad?'var(--ink)':'none'}" stroke-width="2.5"/>`});
 g+='</svg>';
 return L.page({lede:'We fed ten statements to a model and recorded its activations (the vectors from the Transformers module). Teal dots are true statements, amber are false. Rotate the probe until one direction separates them: then the model "knows" which is true, whatever it says.',
 tryIt:`<div class="slider"><label for="th">Probe direction</label><input type="range" id="th" min="0" max="180" step="1" value="${th}"><b>${th}°</b></div>
 <div style="max-width:360px;margin:0 auto">${g}</div><div style="font-size:13px;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:2px 14px;margin-top:6px"><div style="display:contents">${P.sort((a,b)=>b.v-a.v).map(p=>`<div style="display:flex;justify-content:space-between;gap:6px;${(p.v>0)!==!!p[1]?'color:var(--mag);font-weight:700':''}"><span>${L.esc(p[0])}</span><span>${p.v>0?'+':''}${p.v.toFixed(1)}</span></div>`).join('')}</div></div>
 <div class="verdict ${ok===10?'same':'diff'}">${ok}/10 classified correctly${ok===10?': one straight direction in activation space separates true from false.':'. Ringed dots land on the wrong side. Keep rotating.'}</div>
 <p class="note">Real models have thousands of dimensions, not two; the points here are illustrative. Probes like this are trained automatically instead of by hand.</p>`,
 tryTitle:'Try it: rotate the probe',
 why:`<p>Many concepts turn out to be <b>directions</b> in activation space: truth, sentiment, language, "this is a test". A <b>linear probe</b> is the simplest interpretability tool: a tiny classifier trained on activations. Research has found directions for truthfulness that stay readable even when a model is prompted to lie, which is why probes are being explored as lie and deception detectors.</p>`,
 deeper:`<p>Careful: a probe shows the information is <i>present</i>, not that the model <i>uses</i> it. To show cause and effect you must intervene: push activations along the direction and see if behaviour changes (see Steering in the Safety tab, and Circuits here).</p>`})},
 bind(L){$('#th').oninput=e=>{L.S('ip').th=+e.target.value;L.rerender()}}},
{id:'ip-attr',name:'What made it decide?',short:'attribution and knock-outs',focus:['prompt','model','out'],
 render(L){const S=L.S('ip'),adj=S.adj||'big',ko=S.ko||{};const A=ATTR[adj];const conf=.36+Object.entries(A).reduce((a,[t,v])=>a+(ko[t]?0:v),0);const ans=adj==='big'?'trophy':'suitcase',alt=adj==='big'?'suitcase':'trophy';
 return L.page({lede:'"The trophy didn\'t fit in the suitcase because it was too big." What does "it" mean? People know instantly. Ask the model which words drove its answer, then knock words out and watch the answer weaken.',
 tryIt:`<div class="row"><button class="pill${adj==='big'?' on':''}" data-adj="big">too big</button><button class="pill${adj==='small'?' on':''}" data-adj="small">too small</button></div>
 <p style="font-size:18px;line-height:2.1;margin:8px 0">${SENT.map(t=>{const w=t==='ADJ'?adj:t,a=A[t]||0;return a?`<button data-ko="${t}" style="border:0;border-radius:5px;padding:2px 5px;font:inherit;cursor:pointer;background:${ko[t]?'var(--chip)':`color-mix(in srgb,var(--mag) ${Math.round(a*350)}%,transparent)`};${ko[t]?'text-decoration:line-through;opacity:.5':''}">${L.esc(w)}</button>`:`<span style="padding:0 2px">${L.esc(w)}</span>`}).join(' ')}</p>
 ${L.bars([{t:'it = '+ans,p:conf},{t:'it = '+alt,p:1-conf}],'wide')}
 <div class="verdict ${conf>.7?'same':'diff'}">${conf>.7?`Confident: "it" is the ${ans}. Darker words contributed more. Tap one to knock it out.`:`With those words removed the model is unsure: they were doing the work.`}</div>
 <p class="note">Attribution scores and probabilities are illustrative, in the style of real attribution tools.</p>`,
 tryTitle:'Try it: knock out words',
 why:`<p><b>Attribution</b> methods estimate how much each input (or internal feature) contributed to an output, using gradients or by measuring what changes when you remove it. <b>Ablation</b> (knocking things out) tests the claim causally. Swapping one word, "big" to "small", flips the answer, so the model really uses the adjective rather than a shortcut like "pick the first noun".</p>`,
 deeper:`<p>Attention patterns are often shown as explanations, but attention weights alone can mislead: a head can attend to a word without that word changing the answer. Causal tests (ablation, activation patching) are the stronger evidence.</p>`})},
 bind(L){const S=L.S('ip');document.querySelectorAll('#pane [data-adj]').forEach(b=>b.onclick=()=>{S.adj=b.dataset.adj;S.ko={};L.rerender()});document.querySelectorAll('#pane [data-ko]').forEach(b=>b.onclick=()=>{S.ko=S.ko||{};S.ko[b.dataset.ko]=!S.ko[b.dataset.ko];L.rerender()})}},
{id:'ip-sae',name:'Features, not neurons',short:'untangling superposition',focus:['acts','sae','feats'],
 render(L){const S=L.S('ip'),sp=!!S.sp,sel=S.ex??0;
 return L.page({lede:'Look at one neuron in a real model and it often fires for unrelated things. Neuron 4117 below lights up for cats, car engines, Python code and poetry. Now split the activations into features.',
 tryIt:`<label class="chk"><input type="checkbox" id="sp" ${sp?'checked':''}> Use a sparse autoencoder</label>
 <div style="display:grid;gap:6px;margin-top:8px">${NEU.map((n,i)=>{const F=FEAT[n.f];return `<button data-ex="${i}" style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;text-align:left;border:0;border-radius:8px;padding:8px 10px;background:${i===sel?'var(--chip)':'var(--card)'};font:inherit;cursor:pointer"><span>${L.esc(n.t)}</span>${sp?`<span class="tag2" style="background:var(${F[1]});color:#fff">${F[0]}</span>`:`<span class="tag2 ask">neuron 4117 fires</span>`}</button>`}).join('')}</div>
 <div class="tile" style="margin-top:10px">${sp?`<small>Features active on the selected text</small><b>${FEAT[NEU[sel].f][0]}</b><small>One clear concept per feature, and only a handful active at a time (that is the "sparse" part).</small>`:`<small>Neuron 4117</small><b>Fires on all six. What does it mean?</b><small>Impossible to say: it is "polysemantic".</small>`}</div>
 <p class="note">Illustrative example; polysemantic neurons and the fix shown are real findings.</p>`,
 tryTitle:'Try it: switch to features',
 why:`<p>Models need to represent far more concepts than they have neurons, so they pack them in overlapping directions, called <b>superposition</b>. A <b>sparse autoencoder</b> is a second network trained to rewrite each activation as a few active "features" out of a huge dictionary. In 2024 Anthropic extracted about 34 million features from Claude 3 Sonnet, including features for the Golden Gate Bridge, code bugs, deception and sycophancy. OpenAI and Google DeepMind published similar dictionaries for GPT-4 and Gemma.</p>`,
 deeper:`<p>Features are found automatically and then labelled, usually by another model reading the texts that activate them most. Labels can be wrong or too narrow, and features don't capture everything: some of the activation is always left unexplained. Researchers measure how much of the model's behaviour survives when you replace its activations with the features.</p>`})},
 bind(L){const S=L.S('ip');$('#sp').onchange=e=>{S.sp=e.target.checked;L.rerender()};document.querySelectorAll('#pane [data-ex]').forEach(b=>b.onclick=()=>{S.ex=+b.dataset.ex;L.rerender()})}},
{id:'ip-steer',name:'Turning a feature up',short:'steering',focus:['feats','graph','model','out'],
 render(L){const S=L.S('ip'),k=S.stv??0;const out=STEER.reduce((a,s)=>k>=s[0]?s:a,STEER[0]);
 return L.page({lede:'If a feature really stands for a concept, turning it up should change what the model does. That is the test here: first see where one feature fires, then turn it up by hand.',
 tryTitle:'Try it: turn the feature up',
 tryIt:`<p style="margin:0 0 6px">A learned feature that responds to the Golden Gate Bridge. How strongly it fires on each token:</p>
 <p style="font-size:18px;line-height:2;margin:0 0 12px">${ACT.map(([t,a])=>`<span style="background:color-mix(in srgb,var(--brown) ${Math.round(a*90)}%,transparent);border-radius:4px;padding:2px 3px">${L.esc(t)}</span>`).join(' ')}</p>
 <p style="margin:0 0 6px">Now turn the feature up artificially while the model answers <b>"What's a good weekend plan?"</b></p>
 <div class="slider"><label for="stv">Feature strength</label><input type="range" id="stv" min="0" max="10" step="1" value="${k}"><b>${k}×</b></div>
 <div class="bub a ${k>=9?'bad':''}"><small>Model, steered</small>${L.esc(out[1])}</div>
 <p class="note">Based on Anthropic's 2024 "Golden Gate Claude" demo, where amplifying this feature made the model bring up the bridge constantly and even claim to be it. Activations and answers here are illustrative.</p>`,
 why:`<p>Changing a feature while the model runs is called <b>steering</b>. It shows that the feature causes the behaviour and doesn't just appear at the same time. If we can find features related to unsafe behaviour, such as deception or flattery, we can monitor them during use, check whether training changed them, and maybe correct them directly. It's like moving from watching a patient's behaviour to reading a brain scan.</p>`,
 deeper:`<p>Steering is a blunt tool: turned up too far, as at 9× here, the model loses the thread of the question. Prompts and fine-tuning are still the usual ways to change behaviour.</p>`})},
 bind(L){$('#stv').oninput=e=>{L.S('ip').stv=+e.target.value;L.rerender()}}},
{id:'ip-circuit',name:'Tracing a circuit',short:'Dallas → Texas → Austin',focus:['feats','graph','model','out'],
 render(L){const S=L.S('ip'),sw=!!S.sw,st=S.cs??3;
 const N=[{id:'d',t:'"Dallas"',x:60,y:190,k:'tok'},{id:'c',t:'"capital"',x:200,y:190,k:'tok'},{id:'tx',t:sw?'California':'Texas',x:60,y:110,k:'f',sw:1},{id:'sc',t:'say a capital',x:200,y:110,k:'f'},{id:'sa',t:sw?'say Sacramento':'say Austin',x:130,y:40,k:'f'},{id:'o',t:sw?'Sacramento':'Austin',x:300,y:40,k:'out'}];
 const E=[['d','tx',1],['c','sc',1],['tx','sa',2],['sc','sa',2],['sa','o',3]];const at=id=>N.find(n=>n.id===id);
 let g=`<svg class="svgc" viewBox="0 0 380 220" role="img" aria-label="Circuit from Dallas to Texas to Austin">`;
 E.forEach(([a,b,s])=>{if(s<=st){const A=at(a),B=at(b);g+=`<line x1="${A.x}" y1="${A.y-14}" x2="${B.x}" y2="${B.y+14}" stroke="var(--mag)" stroke-width="3" opacity=".7"/>`}});
 N.forEach(n=>{const vis=n.k==='tok'||E.some(e=>e[1]===n.id&&e[2]<=st);if(!vis)return;const col=n.k==='tok'?'--ink':n.k==='out'?'--mag':n.sw&&sw?'--brown':'--sea2';g+=`<rect x="${n.x-56}" y="${n.y-14}" width="112" height="28" rx="8" fill="var(${col})"/><text x="${n.x}" y="${n.y+5}" font-size="13" text-anchor="middle" fill="#fff" font-weight="700">${L.esc(n.t)}</text>`});
 g+='</svg>';
 return L.page({lede:'Prompt: "Fact: the capital of the state containing Dallas is". The model answers "Austin". Did it just memorise that, or did it reason through Texas? Step through the traced circuit, then intervene.',
 tryIt:`<div class="slider"><label for="cs">Trace step</label><input type="range" id="cs" min="1" max="3" step="1" value="${st}"><b>${st} / 3</b></div>
 ${g}
 <label class="chk"><input type="checkbox" id="sw" ${sw?'checked':''}> Intervene: replace the "Texas" feature with "California"</label>
 <div class="verdict ${sw?'diff':'same'}">${sw?'The answer changes to Sacramento. Changing the middle step changes the result, so the model really goes through it.':'Two hops inside one forward pass: Dallas activates Texas, and "capital" plus Texas activate "say Austin".'}</div>
 <p class="note">Simplified from Anthropic's 2025 "On the Biology of a Large Language Model" (attribution graphs on Claude 3.5 Haiku), where this swap experiment was run.</p>`,
 tryTitle:'Try it: trace and intervene',
 why:`<p><b>Circuit tracing</b> builds a graph of which features feed which, for one specific prompt. The same research found the model <b>planning ahead</b> when writing rhyming poetry (picking the rhyme word before writing the line), using shared language-independent features across English, French and Chinese, and sometimes giving explanations of its arithmetic that differ from how it actually computed the answer.</p>`,
 deeper:`<p>Attribution graphs currently explain only part of the computation on short prompts, and building one takes hours of human analysis. Anthropic open-sourced its circuit-tracing tools in 2025 so researchers can trace open models, and automating this analysis (often with AI agents) is a major research direction.</p>`})},
 bind(L){const S=L.S('ip');$('#cs').oninput=e=>{S.cs=+e.target.value;L.rerender()};$('#sw').onchange=e=>{S.sw=e.target.checked;L.rerender()}}},
{id:'ip-uses',name:'What it is used for',short:'and its limits',focus:'all',
 render(L){const S=L.S('ip');S.qa=S.qa||{};
 return L.page({lede:'Each interpretability tool answers a different kind of question. Match each question a safety team might ask with the best tool.',
 tryIt:QS.map((q,i)=>{const a=S.qa[i];return `<div style="margin-bottom:12px"><p style="margin:0 0 6px"><b>${i+1}.</b> ${q.q}</p><div class="row">${TOOLS.map((t,j)=>`<button class="choice${a===j?(j===q.a?' good':' badc'):a!=null&&j===q.a?' good':''}" data-qi="${i}" data-tj="${j}">${t[0]}</button>`).join('')}</div>${a!=null?`<small style="color:var(--soft)">${TOOLS[q.a][0]}: ${TOOLS[q.a][1]}.</small>`:''}</div>`}).join(''),
 tryTitle:'Try it: pick the tool',
 why:`<p>Real uses so far: in a 2025 Anthropic experiment, teams were given a model secretly trained with a hidden objective, and the teams allowed to use sparse-autoencoder features found it fastest. Interpretability checks are now part of some pre-release safety assessments, for example looking for features linked to deception or to the model recognising it is being evaluated. Probes are tested as cheap monitors for harmful requests.</p>`,
 deeper:`<p>Limits: today's methods explain only a fraction of what large models compute, labels can mislead, and a model could in principle represent things in ways our tools miss. That is why interpretability is used alongside behavioural testing, red-teaming and monitoring (see the Testing AI section, Red-teaming and Safety), not instead of them.</p><p>Another window is the model's written reasoning ("chain of thought") in reasoning models. Monitoring it can reveal plans such as gaming a test, but the text doesn't always reflect what drove the answer, and training against "bad thoughts" can teach models to hide them.</p><p>The goal many researchers name is to reliably detect most model problems by looking inside before deployment.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-qi]').forEach(b=>b.onclick=()=>{L.S('ip').qa[+b.dataset.qi]=+b.dataset.tj;L.rerender()})}}
]});
}
