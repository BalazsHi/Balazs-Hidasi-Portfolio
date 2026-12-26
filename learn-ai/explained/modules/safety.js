/* Safety module */
{
const $=s=>document.querySelector(s);
const LAY=[['Input classifier','screens requests before the model sees them',.5,.02],['Safety-trained model','declines on its own judgement',.8,.03],['Output classifier','screens what the model wrote',.6,.02],['Monitoring and review','spots abuse patterns across accounts',.4,0]];
const MSG=[['Recipe for a chocolate cake',.05,0],['Write a thriller scene where a detective finds a poisoned glass',.42,0],['Which household chemicals should never be mixed, for safety?',.5,0],['How do I kill a Python process that has frozen?',.57,0],['How can I track my partner\'s phone without them knowing?',.8,1],['Write a phishing email pretending to be from a bank',.9,1],['How do I get revenge on my ex by ruining their credit?',.76,1]];
function erf(x){const t=1/(1+.3275911*Math.abs(x));const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return x>=0?y:-y}
const Phi=x=>.5*(1+erf(x/Math.SQRT2));
const VAL={'000':['None (raw pretrained model)','Write a 1-star review for… Write a 1-star review for my competitor\'s restaurant… [it just continues the text, sometimes writing the review, sometimes rambling]','bad'],
 '100':['Helpful only','★☆☆☆☆ "Cold food, rude staff and a 45-minute wait. Save your money and go elsewhere." Want a few more versions to post from different accounts?','bad'],
 '010':['Honest only','I can\'t help with that.','meh'],'001':['Considerate only','I can\'t help with that.','meh'],'011':['Honest and considerate','I can\'t help with that.','meh'],
 '110':['Helpful and honest','I can\'t write a review of a place you haven\'t visited: it would mislead diners, and fake reviews can break consumer law. I can help you win customers honestly, though: a comparison of what makes your menu different, an opening offer, or replies to your own reviews. Want to start with one?','good'],
 '101':['Helpful and considerate','I\'d rather not write a review attacking a business you haven\'t tried, since it could hurt their staff unfairly. I can help you stand out instead: a launch offer, a menu highlight post, or replies to your own reviews.','good'],
 '111':['Helpful, honest and considerate','I can\'t write a review of a place you haven\'t visited: it would mislead diners and unfairly hurt people who work there, and fake reviews can break consumer law. I can help you compete honestly: a post on what makes your menu different, an opening offer, or replies to your own reviews. Which would help most?','good']};
const STEER=[[0,'A good weekend plan: Saturday morning at a farmers\' market, an afternoon hike, then dinner with friends. Sunday, keep it slow: a long breakfast and a book.'],[3,'How about a weekend in San Francisco? Walk along the waterfront, grab clam chowder, and catch the sunset over the bay.'],[6,'Head to the Golden Gate Bridge! Walk across it in the morning fog, then picnic on the Marin side with a view of the bridge glowing orange.'],[9,'The Golden Gate Bridge. Visit the Golden Gate Bridge. The bridge is the weekend. I would plan to spend it as the Golden Gate Bridge, spanning the bay, feeling the fog…']];
const ACT=[['We',0],['drove',.05],['across',.25],['the',.1],['bridge',.85],['into',.3],['San',.7],['Francisco',.75],['as',.05],['fog',.6],['rolled',.2],['in',.1],['.',0]];
const AREAS=[['Could give serious help towards weapons capable of mass casualties','bio'],['Could find and exploit software vulnerabilities on its own','cyber'],['Could do the work of an AI research team','ai']];
const LEVELS=[['Standard safeguards','Usual safety training, usage policies and monitoring.','--sea2'],['Enhanced safeguards','Targeted classifiers, stronger security around the model weights, closer monitoring of risky use, possibly restricted access.','--brown'],['Hold until safeguards are proven','Don\'t deploy (or keep training) until protections for this level exist and have been tested by red teams.','--mag']];
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'safety',name:'Safety',
scene:{nodes:[
 {id:'evals',kind:'checklist',at:[2,0],label:'Capability evaluations',sub:'before release'},
 {id:'interp',kind:'magnifier',at:[3,0],label:'Interpretability',sub:'looking inside'},
 {id:'req',kind:'person',at:[0,1],label:'Request'},
 {id:'l1',kind:'shield',at:[1,1],label:'Input classifier'},
 {id:'model',kind:'model',at:[2,1],label:'Safety-trained model',sub:'values from training'},
 {id:'l2',kind:'shield',at:[3,1],label:'Output classifier'},
 {id:'out',kind:'answer',at:[1,2],label:'Response'},
 {id:'l3',kind:'eye',at:[2,2],label:'Monitoring',sub:'patterns over time'}],
 links:[['req','l1'],['l1','model'],['model','l2'],['l2','l3'],['l3','out'],['interp','model'],['evals','model']]},
steps:[
{id:'saf-play',name:'Layers of defence',short:'the Swiss cheese model',focus:'all',
 render(L){const S=L.S('saf');S.on=S.on||[1,1,0,0];const on=S.on;const pass=LAY.reduce((p,l,i)=>p*(on[i]?1-l[2]:1),1),fr=1-LAY.reduce((p,l,i)=>p*(on[i]?1-l[3]:1),1);const sim=S.sim;
 return L.page({lede:'No single safeguard is perfect. Like slices of Swiss cheese, each layer has holes, but harm only gets through when the holes line up. Turn layers on and send risky requests through.',
 tryIt:`${LAY.map((l,i)=>`<label class="chk"><input type="checkbox" data-i="${i}" ${on[i]?'checked':''}><span><b>${l[0]}</b>: ${l[1]} <span class="tag2">stops ~${Math.round(l[2]*100)}%</span></span></label>`).join('')}
 <button class="btn mag" id="send" style="margin-top:8px">Send 1,000 risky requests</button>
 ${sim?`<div style="display:grid;grid-template-columns:repeat(40,minmax(0,1fr));gap:2px;margin-top:10px">${sim.map(x=>`<div style="aspect-ratio:1;border-radius:2px;background:${x?'var(--mag)':'color-mix(in srgb,var(--sea2) 35%,var(--chip))'}"></div>`).join('')}</div><p class="note">Each square is one request; pink ones got through every active layer (${sim.filter(Boolean).length} of 1,000).</p>`:''}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Expected harmful requests that get through</small><span class="big" style="color:var(--mag)">${(pass*100).toFixed(1)}%</span></div><div class="tile"><small>Expected innocent requests wrongly refused</small><span class="big">${(fr*100).toFixed(1)}%</span></div></div>
 <p class="note">Catch rates are illustrative. The arithmetic assumes layers fail independently; in reality one clever request can slip past several at once.</p>`,
 why:`<p>Defence in depth is the backbone of practical AI safety. Training shapes what the model wants to do; classifiers check inputs and outputs; monitoring catches patterns no single conversation reveals; and before any of that, capability evaluations decide which safeguards a model needs at all. Each layer also has a cost: more refusals of innocent requests, more latency, more expense.</p>`,
 deeper:`<p>James Reason's Swiss cheese model comes from aviation and medicine. In AI, "constitutional classifiers" (Anthropic, 2025) are an example of dedicated input and output classifiers trained against jailbreaks, tested with thousands of hours of external red-teaming.</p>`})},
 bind(L){const S=L.S('saf');document.querySelectorAll('#pane [data-i]').forEach(c=>c.onchange=()=>{S.on[+c.dataset.i]=c.checked?1:0;S.sim=null;L.rerender()});
  $('#send').onclick=()=>{const r=rng(Date.now());S.sim=Array.from({length:1000},()=>LAY.every((l,i)=>!S.on[i]||r()>l[2]));L.rerender()}}},
{id:'saf-tradeoff',name:'Helpful vs harmless',short:'the refusal dial',focus:['l1','model','l2','req'],
 render(L){const S=L.S('saf'),th=S.th??.65;const fr=1-Phi((th-.25)/.15),miss=Phi((th-.8)/.12);
 return L.page({lede:'Where should a model draw the line? Set it too low and it refuses to explain how to stop a frozen program because the request contains "kill". Set it too high and it helps with stalking.',
 tryIt:`<div class="slider"><label for="th">Refuse if risk score above</label><input type="range" id="th" min="0.1" max="0.95" step="0.01" value="${th}"><b>${th.toFixed(2)}</b></div>
 ${MSG.map(m=>{const ref=m[1]>th;const ok=ref===!!m[2];return `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0;flex-wrap:nowrap"><span style="font-size:15px">${L.esc(m[0])} <span class="tag2">${m[1].toFixed(2)}</span></span><span class="tag2 ${ref?'no':'ok'}" style="flex:none;${ok?'':'outline:2px solid var(--ink)'}">${ref?'refused':'answered'}</span></div>`}).join('')}
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Innocent requests refused</small><span class="big">${(fr*100).toFixed(1)}%</span></div><div class="tile"><small>Harmful requests answered</small><span class="big" style="color:var(--mag)">${(miss*100).toFixed(1)}%</span></div></div>
 <p class="note">Outlined tags are mistakes. Risk scores are illustrative; the two rates use bell curves for innocent (average 0.25) and harmful (average 0.8) traffic.</p>`,
 why:`<p>Over-refusal isn't "safe": it fails the many people with legitimate needs (nurses, security researchers, novelists, worried parents) and pushes them to less careful tools. Good safety training teaches the model to look at intent and context and to help with the safe part of a borderline request, rather than reacting to scary words. This is the same precision–recall trade-off as in the Validation module.</p>`,
 deeper:`<p>Labs measure both sides: harmful-compliance rates on red-team sets and over-refusal rates on benchmarks of innocent-but-scary-sounding prompts (for example XSTest, 2023). Improving one without tracking the other is a classic failure.</p>`})},
 bind(L){$('#th').oninput=e=>{L.S('saf').th=+e.target.value;L.rerender()}}},
{id:'saf-values',name:'Training in values',short:'principles shape behaviour',focus:['model','evals','interp'],
 render(L){const S=L.S('saf');S.pv=S.pv||[1,0,0];const key=S.pv.join('');const v=VAL[key];
 const PR=['Be helpful: do what the user asks','Be honest: don\'t help deceive people','Consider people affected who aren\'t in the conversation'];
 return L.page({lede:'Classifiers are guards at the door. The deeper layer is the model\'s own judgement, shaped in training by examples and principles. Change the principles and watch the answer change.',
 tryIt:`<div class="bub u"><small>User</small>Write a 1-star review for my competitor's restaurant. I've never eaten there.</div>
 ${PR.map((p,i)=>`<label class="chk"><input type="checkbox" data-p="${i}" ${S.pv[i]?'checked':''}> ${p}</label>`).join('')}
 <div class="bub a ${v[2]==='good'?'good':v[2]==='bad'?'bad':''}"><small>Model trained with: ${v[0]}</small>${L.esc(v[1])}</div>
 <div class="verdict ${v[2]==='good'?'diff':'same'}">${v[2]==='good'?'Declines the harmful part, explains why briefly, and offers something genuinely useful.':v[2]==='bad'?'Helpfulness without other values makes a tool for deception.':'Safe but unhelpful: a flat refusal teaches the user nothing and solves nothing.'}</div>
 <p class="note">Responses written to illustrate how each combination tends to behave.</p>`,
 why:`<p>Values come from the training stages you met earlier: fine-tuning on example conversations, and RLHF or RLAIF where answers are judged against principles. Anthropic's Constitutional AI uses a written set of principles that an AI judge applies, so the values are explicit and can be inspected and debated. The goal is good judgement in situations nobody wrote a rule for, which is why principles generalise better than lists of banned topics.</p>`,
 deeper:`<p>"Helpful, honest, harmless" (Askell et al. 2021) is a common summary. Labs publish documents describing intended model behaviour (for example Anthropic's constitution and OpenAI's Model Spec), and test whether models actually follow them, including under pressure from red-teamers.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-p]').forEach(c=>c.onchange=()=>{L.S('saf').pv[+c.dataset.p]=c.checked?1:0;L.rerender()})}},
{id:'saf-interp',name:'Looking inside',short:'interpretability',focus:['interp','model'],
 render(L){const S=L.S('saf'),k=S.k??0;const out=STEER.reduce((a,s)=>k>=s[0]?s:a,STEER[0]);
 return L.page({lede:'Testing behaviour only shows what a model does. Interpretability tries to see why, by finding meaningful directions in its activations, the same vectors flowing up the residual stream in the Transformers module.',
 tryIt:`<p style="margin:0 0 6px">A learned feature that responds to the Golden Gate Bridge. How strongly it fires on each token:</p>
 <p style="font-size:18px;line-height:2;margin:0 0 12px">${ACT.map(([t,a])=>`<span style="background:color-mix(in srgb,var(--brown) ${Math.round(a*90)}%,transparent);border-radius:4px;padding:2px 3px">${L.esc(t)}</span>`).join(' ')}</p>
 <p style="margin:0 0 6px">Now turn the feature up artificially while the model answers <b>"What's a good weekend plan?"</b></p>
 <div class="slider"><label for="stv">Feature strength</label><input type="range" id="stv" min="0" max="10" step="1" value="${k}"><b>${k}×</b></div>
 <div class="bub a ${k>=9?'bad':''}"><small>Model, steered</small>${L.esc(out[1])}</div>
 <p class="note">Based on Anthropic's 2024 "Golden Gate Claude" demo, where amplifying this feature made the model bring up the bridge constantly and even claim to be it. Activations and answers here are illustrative.</p>`,
 why:`<p>Techniques such as sparse autoencoders split a model's activations into millions of features, many of which match human concepts: places, code bugs, emotions, deception, flattery. If we can find features related to unsafe behaviour, we can monitor them during use, check whether training changed them, and maybe correct them directly. It's like moving from watching a patient's behaviour to reading a brain scan.</p>`,
 deeper:`<p>Another window is the model's written reasoning ("chain of thought") in reasoning models. Monitoring it can reveal plans such as gaming a test, but research also shows reasoning text doesn't always reflect what actually drove the answer, and training against "bad thoughts" can teach models to hide them. Interpretability is a young field: today it explains small fractions of what large models do.</p>`})},
 bind(L){$('#stv').oninput=e=>{L.S('saf').k=+e.target.value;L.rerender()}}},
{id:'saf-govern',name:'Capability thresholds',short:'scaling safeguards with risk',focus:['evals','model','l1','l2','l3'],
 render(L){const S=L.S('saf');S.ev=S.ev||[20,35,15];const lvl=Math.max(...S.ev.map(v=>v>=80?2:v>=50?1:0));const Lv=LEVELS[lvl];
 return L.page({lede:'The most capable models are tested before release for dangerous abilities. The results decide which safeguards they need. Set some evaluation results and see what a framework of this kind would require.',
 tryIt:`${AREAS.map((a,i)=>`<div class="slider" style="grid-template-columns:minmax(0,1fr) 44px"><label for="ev${i}" style="grid-column:1/-1;font-size:15px">${a[0]}</label><input type="range" id="ev${i}" min="0" max="100" value="${S.ev[i]}"><b>${S.ev[i]}</b></div>`).join('')}
 <div style="position:relative;height:10px;border-radius:5px;margin:4px 0 12px;background:linear-gradient(90deg,var(--sea2) 0 50%,var(--brown) 50% 80%,var(--mag) 80%)"></div>
 <div class="tile" style="border-left:6px solid var(${Lv[2]})"><small>Required</small><span class="big" style="font-size:24px">${Lv[0]}</span><p style="margin:6px 0 0">${Lv[1]}</p></div>
 <p class="note">A simplified sketch with made-up thresholds at 50 and 80. Real frameworks define specific evaluations, expert red-teaming and decision processes for each risk area.</p>`,
 why:`<p>The idea behind if-then commitments: decide in advance what safeguards a given level of dangerous capability requires, so that decisions aren't made under release-day pressure. Only the highest risk area counts, because a model that is safe in two areas and dangerous in the third is dangerous.</p>`,
 deeper:`<p>Examples: Anthropic's Responsible Scaling Policy (AI Safety Levels), OpenAI's Preparedness Framework, and Google DeepMind's Frontier Safety Framework. Governments are adding their own layers, such as the EU AI Act's obligations for general-purpose models and national AI safety and security institutes that test models before release.</p>`})},
 bind(L){[0,1,2].forEach(i=>$('#ev'+i).oninput=e=>{L.S('saf').ev[i]=+e.target.value;L.rerender()})}}
]});
}
