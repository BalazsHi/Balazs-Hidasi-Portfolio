/* Economics of AI module */
{
const $=s=>document.querySelector(s);
const PR=[
 {d:'Mar 2023',n:'GPT-4',i:30,o:60,q:'The best model available'},
 {d:'May 2024',n:'GPT-4o',i:5,o:15,q:'Better than the original GPT-4'},
 {d:'Jul 2024',n:'GPT-4o mini',i:.15,o:.6,q:'About GPT-4 level on many benchmarks'},
 {d:'Dec 2026',n:'A small open-weight model on your own laptop',i:0,o:0,q:'Beyond the original GPT-4 on most tests'}];
const CAPEX=[['Amazon',220],['Alphabet',200],['Microsoft',170],['Meta',140]];
const CHAIN=[
 {n:'Chips',k:'Nvidia',v:'Nvidia: $115.8B revenue in one quarter (Aug-Oct 2026), $107.6B of it from data centres, up 110% in a year.',m:'Highest margins in the chain; also AMD, Google TPUs, Amazon Trainium, Broadcom, TSMC (which manufactures almost all of them).'},
 {n:'Data centres and energy',k:'builders and utilities',v:'About $730B of 2026 capital spending by Amazon, Alphabet, Microsoft and Meta alone, much of it buildings, power and cooling (see Data centres & energy).',m:'Construction firms, power equipment makers and utilities are among the surprise winners.'},
 {n:'Cloud platforms',k:'AWS, Azure, Google Cloud, Oracle',v:'Google Cloud revenue grew 103% to $30.7B in Q3 2026. Labs sign huge multi-year compute contracts: Anthropic has committed at least $121B to Alphabet, $110B to Amazon and $45B to Microsoft.',m:'They rent compute to labs and sell models to enterprises.'},
 {n:'Model labs',k:'Anthropic, OpenAI, Google DeepMind, xAI, open-model labs',v:'Annualised revenue: Anthropic about $81B (Oct 2026, listed on Nasdaq in Nov 2026); OpenAI about $50B (Nov 2026). Training and serving costs are enormous, so profits are uncertain.',m:'Revenue grows very fast, but so does spending on compute.'},
 {n:'Apps and services',k:'software companies, startups',v:'Coding tools, customer service, office copilots and vertical apps (legal, medical, finance) resell model capability with their own data and workflows.',m:'Competition is fierce and model prices keep falling, which squeezes thin wrappers but helps those with unique data or distribution.'},
 {n:'Users and the economy',k:'businesses, workers, consumers',v:'Labour productivity in AI-exposed US industries is up over 20% since late 2022, versus 3% elsewhere (Anthropic Economic Index, Dec 2026). Much of the value goes to users as cheaper or free services, which GDP statistics capture poorly.',m:'The open question: how gains are split between companies, workers and consumers (see Society & work).'}];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'econ',name:'Economics of AI',
scene:{nodes:[
 {id:'chips',kind:'chip',at:[0,0],label:'Chips'},
 {id:'dc',kind:'racks',at:[1,0],label:'Data centres'},
 {id:'cloud',kind:'cloud',at:[2,0],label:'Clouds'},
 {id:'labs',kind:'model',at:[3,0],label:'Model labs'},
 {id:'money',kind:'meter',at:[1,1],label:'Revenue vs investment',value:.25},
 {id:'users',kind:'people',at:[2,1],label:'Users and businesses'},
 {id:'apps',kind:'phone',at:[3,1],label:'Apps'}],
 links:[['chips','dc'],['dc','cloud'],['cloud','labs'],['labs','apps'],['apps','users'],['users','money'],['money','chips',{fb:1}]]},
steps:[
{id:'ec-play',name:'Intelligence keeps getting cheaper',short:'the price of a fixed capability',focus:['labs','apps','users'],
 render(L){const S=L.S('ec'),k=S.k??0,P=PR[k];const cost=(100000*P.i+2000*P.o)/1e6;
 return L.page({lede:'What does it cost to have an AI read a 300-page book (about 100,000 tokens) and write a two-page summary at GPT-4 quality? Slide through time.',
 tryIt:`<div class="slider"><label for="k">When</label><input type="range" id="k" min="0" max="${PR.length-1}" step="1" value="${k}"><b>${P.d}</b></div>
 <div class="grid2"><div class="tile"><small>Model</small><b>${P.n}</b><small>${P.q}</small></div><div class="tile"><small>Cost of the job</small><span class="big">${cost===0?'≈ €0':'$'+cost.toFixed(cost<.1?3:2)}</span><small>${cost===0?'just your own electricity':`$${P.i} in / $${P.o} out per million tokens`}</small></div></div>
 <div class="verdict same">${k===0?'In 2023 this was a premium service.':k<3?`About ${Math.round(3.12/cost)}× cheaper than in March 2023.`:'Three and a half years later, the same quality is effectively free.'}</div>
 <p class="note">List prices from OpenAI at each date. Epoch AI found the price of a given level of capability falling between 9× and 900× a year depending on the task (2025).</p>`,
 tryTitle:'Try it: slide through time',
 why:`<p>Falling prices come from better chips, smarter software (quantisation, mixture of experts, caching), smaller models trained to match bigger ones (see Distillation), and fierce competition including free open-weight models. The frontier itself does not get cheaper, though: the newest models are priced high, and reasoning and agent tasks consume far more tokens, so total spending keeps rising.</p>`,
 deeper:`<p>This pattern, cheaper per unit but more units, is why AI companies' revenues and compute bills grow together. Economists compare it to computing and lighting, where costs fell by orders of magnitude and usage exploded.</p>`})},
 bind(L){$('#k').oninput=e=>{L.S('ec').k=+e.target.value;L.rerender()}}},
{id:'ec-capex',name:'The investment boom',short:'hundreds of billions a year',focus:['chips','dc','cloud','money'],
 render(L){const S=L.S('ec'),y=S.y||'2026';
 return L.page({lede:'Big tech is spending on AI infrastructure at a scale rarely seen in business history. Compare the four biggest spenders\' 2026 plans with forecasts for 2027.',
 tryIt:`<div class="row"><button class="pill${y==='2026'?' on':''}" data-y="2026">2026 plans</button><button class="pill${y==='2027'?' on':''}" data-y="2027">2027 forecasts</button></div>
 <div style="display:grid;gap:8px;margin-top:8px">${(y==='2026'?[...CAPEX,['All four together',730]]:[['Big tech, Goldman Sachs forecast',1140],['Six hyperscalers, S&P Global model',1300],['For comparison: 2026, four companies',730]]).map(([n,v])=>`<div><div style="display:flex;justify-content:space-between;font-size:14px"><b>${n}</b><span>$${v}B</span></div><div style="height:12px;border-radius:6px;background:var(--chip)"><div style="height:100%;width:${v/1300*100}%;border-radius:6px;background:var(${/together|four comp/.test(n)?'--mag':'--sea2'})"></div></div></div>`).join('')}</div>
 <p class="note">Company capital-expenditure guidance as of Oct-Nov 2026 (midpoints, rounded), and analyst forecasts from Sept 2026. Not all of it is AI, but most of the growth is.</p>`,
 tryTitle:'Try it: 2026 vs 2027',
 why:`<p>Capital spending of this size, around 2% of US GDP, means AI infrastructure has become a macroeconomic force: in 2025-2026 it accounted for a large share of US economic growth, and it drives demand for chips, power equipment, construction and electricity.</p>`,
 deeper:`<p>The bet is that demand for AI compute keeps rising for years. GPUs lose value quickly (a new generation arrives every year or two), so this capital must earn its return fast, which is why the revenue side matters so much (next steps).</p>`})},
 bind(L){document.querySelectorAll('#pane [data-y]').forEach(b=>b.onclick=()=>{L.S('ec').y=b.dataset.y;L.rerender()})}},
{id:'ec-chain',name:'Where the money flows',short:'the AI value chain',focus:'all',
 render(L){const S=L.S('ec'),k=S.ch??0,X=CHAIN[k];
 return L.page({lede:'Money flows from users to apps, to model labs, to clouds, to data centres and chips. Tap each layer of the chain to see who earns what today.',
 tryIt:`<div style="display:grid;gap:5px">${CHAIN.map((c,i)=>`<button data-ch="${i}" style="text-align:left;border:0;border-radius:8px;padding:8px 12px;font:inherit;cursor:pointer;background:${i===k?'var(--chip)':'var(--card)'};border-left:6px solid var(${i===k?'--mag':'--sea2'})"><b>${i+1}. ${c.n}</b> <small style="color:var(--soft)">${c.k}</small></button>`).join('')}</div>
 <div class="tile" style="margin-top:8px"><small>${X.n}</small><p style="margin:4px 0">${X.v}</p><small>${X.m}</small></div>
 <p class="note">Figures from company reports and filings, Oct-Dec 2026. Labs measure "annualised revenue" differently, so compare with care.</p>`,
 tryTitle:'Try it: follow the money',
 why:`<p>So far the biggest, surest profits have gone to the "picks and shovels": chip makers and the infrastructure behind them. Model labs have the fastest revenue growth in business history but also the largest compute bills. Whether apps can build durable businesses on top of ever-cheaper models is still being decided.</p>`,
 deeper:`<p>The chain is unusually concentrated: one company designs most AI chips, one manufactures nearly all of them, a handful of clouds host the compute, and a few labs build the frontier models. That raises questions about competition, pricing power and national security, which is why governments now treat chips and data centres as strategic.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-ch]').forEach(b=>b.onclick=()=>{L.S('ec').ch=+b.dataset.ch;L.rerender()})}},
{id:'ec-bubble',name:'Boom or bubble?',short:'can revenue catch up?',focus:['labs','users','money'],
 render(L){const S=L.S('ec'),g=S.g??60;let r=131,y=2026;const pts=[[2026,131]];while(r<730*2&&y<2036){y++;r*=1+g/100;pts.push([y,Math.min(r,2000)])}const cross=pts.find(p=>p[1]>=730);L.meter('money',Math.min(1,131/730));
 return L.page({lede:'The two biggest labs now earn about $131B a year (annualised), while big tech invests about $730B a year. How fast would AI revenue have to grow to match the investment?',
 tryIt:`<div class="slider"><label for="g">Revenue growth per year</label><input type="range" id="g" min="10" max="150" step="5" value="${g}"><b>${g}%</b></div>
 ${L.line({series:[{pts,col:'var(--sea2)',label:'AI lab revenue',dots:true}],xr:[2026,2036],yr:[0,2000],xt:[2026,2028,2030,2032,2034,2036],yt:[0,730,1500],yf:v=>v>=1000?'$'+v/1000+'T':'$'+v+'B',hl:[{y:730,col:'var(--mag)',label:'2026 investment per year'}],aria:'Projected AI revenue versus annual investment'})}
 <div class="verdict ${cross&&cross[0]<=2029?'same':'diff'}">${cross?`At ${g}% a year, revenue passes today's annual investment in ${cross[0]}.`:'At this growth, revenue never catches up within ten years.'}</div>
 <p class="note">Deliberately simple: lab revenue (Anthropic about $81B, OpenAI about $50B) is only part of AI revenue, and investment won't stay flat. A thinking tool, not a forecast.</p>`,
 tryTitle:'Try it: set the growth',
 why:`<p><b>The boom case:</b> demand is real and paying (businesses spend on coding agents and automation), revenue at the leading labs has grown several-fold a year, and compute is sold out. <b>The bubble case:</b> spending is running far ahead of profits, some deals are circular (chip makers and clouds investing in the labs that buy from them), GPUs depreciate fast, and price wars could erase margins. Past technology booms (railways, the 1990s internet) had both: real transformative technology and a financial overshoot.</p>`,
 deeper:`<p>Even if the infrastructure is over-built, it doesn't vanish: after the dot-com crash, cheap fibre laid during the bubble powered the next decade of the internet. The risk is mainly to investors and to companies that borrowed heavily, and possibly to the wider economy given how much growth now depends on AI investment.</p>`})},
 bind(L){$('#g').oninput=e=>{L.S('ec').g=+e.target.value;L.rerender()}}},
{id:'ec-macro',name:'AI and the whole economy',short:'productivity, growth, who gains',focus:['users','money','labs'],
 render(L){const S=L.S('ec'),b=S.b??.7;const yrs=Array.from({length:11},(_,i)=>i);const base=yrs.map(t=>[2026+t,100*Math.pow(1.02,t)]),ai=yrs.map(t=>[2026+t,100*Math.pow(1.02+b/100,t)]);const gap=ai[10][1]-base[10][1];
 return L.page({lede:'Economists disagree by a factor of ten on how much AI will add to growth. Set the extra annual productivity growth from AI and see the difference after ten years.',
 tryIt:`<div class="slider"><label for="b">Extra growth from AI</label><input type="range" id="b" min="0" max="3" step="0.1" value="${b}"><b>+${b.toFixed(1)}% a year</b></div>
 ${L.line({series:[{pts:base,col:'var(--slate)',label:'without AI',dash:true},{pts:ai,col:'var(--sea2)',label:'with AI'}],xr:[2026,2036],yr:[100,170],xt:[2026,2031,2036],yt:[100,130,160],xl:'output per person, 2026 = 100',aria:'Output per person with and without AI'})}
 <div class="stats"><div><b>+${gap.toFixed(0)}%</b>richer by 2036</div><div><b>${b<=.3?'Acemoglu-like':b<=1.2?'Middle of forecasts':'Optimistic'}</b>scenario</div></div>
 <p class="note">Assumes 2% baseline growth. Forecast range: MIT's Daron Acemoglu (2024) about 0.07% a year; Goldman Sachs (2023) about +7% GDP over ten years (≈0.7% a year); some economists argue for much more if AI speeds up science itself.</p>`,
 tryTitle:'Try it: set the boost',
 why:`<p>Small differences in yearly growth compound into large differences in living standards. The big uncertainties: how many tasks AI can really do, how fast firms reorganise around it, whether it accelerates research and invention, and whether bottlenecks (energy, regulation, human adoption) slow it down.</p>`,
 deeper:`<p>Distribution matters as much as size. If AI mainly substitutes for labour, the share of income going to capital owners rises; if it mainly complements workers, wages can rise broadly. Countries with the chips, clouds and labs may capture most of the value, which is why AI strategy is now economic and industrial policy everywhere.</p>`})},
 bind(L){$('#b').oninput=e=>{L.S('ec').b=+e.target.value;L.rerender()}}}
]});
}
