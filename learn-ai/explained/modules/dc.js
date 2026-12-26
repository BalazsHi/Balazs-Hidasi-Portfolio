/* Data centres & energy module */
{
const $=s=>document.querySelector(s);
const ACTS=[
 {n:'Short text answers',wh:.3,def:20,mx:200,src:'about 0.24 Wh (Google, median Gemini prompt, 2025) to 0.34 Wh (OpenAI, average ChatGPT query)'},
 {n:'Long reasoning or agent tasks',wh:3,def:2,mx:50,src:'illustrative: roughly 10× a short answer, varies hugely with thinking length'},
 {n:'Generated images',wh:.6,def:2,mx:50,src:'MIT Technology Review estimate for an open image model, 2025'},
 {n:'5-second AI videos',wh:944,def:0,mx:10,src:'MIT Technology Review estimate for an open video model, 2025; newer models are more efficient'}];
const CMP=[['Charging a phone',15],['An LED bulb for an hour',10],['Boiling a kettle',100],['Driving an electric car 1 km',150],['A 1-hour video call on a laptop',50]];
const SITES=[
 {n:'Desert, next to a solar farm',p:['Cheap, clean solar power by day','Lots of land'],c:['Water is scarce, yet evaporative cooling uses a lot','Needs batteries or gas at night']},
 {n:'Nordic country, hydro power',p:['Clean, steady hydro electricity','Cold air cools servers almost for free'],c:['Far from most users (slower responses)','Competes with local industry for power']},
 {n:'Next to a big city\'s grid',p:['Close to users and fibre networks','Fast to connect if capacity exists'],c:['Can raise local electricity prices and strain the grid','Often relies on gas power, raising emissions']},
 {n:'Beside a nuclear plant',p:['Steady carbon-free power 24/7','Deals already signed, e.g. Microsoft restarting a Three Mile Island unit'],c:['Takes power that the wider grid was using','New reactors take many years to build']}];
const SITESC=[['Microsoft Fairwater Wisconsin',2.35],['Meta Hyperion',2.06],['Anthropic-Amazon New Carlisle',1.93],['xAI Colossus 2',1.78],['OpenAI Stargate New Mexico',1.75]];
const NOW=[['xAI Colossus 2',1.25],['Anthropic-Amazon New Carlisle',1.04],['Meta Prometheus',.83],['OpenAI Stargate Abilene',.82],['Microsoft Fairwater Atlanta',.64]];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'dc',name:'Data centres & energy',
scene:{nodes:[
 {id:'grid',kind:'pylon',at:[0,0],label:'Power grid',sub:'gas, renewables, nuclear'},
 {id:'dc',kind:'racks',at:[1,0],label:'Data centre',sub:'racks of GPUs'},
 {id:'model',kind:'model',at:[2,0],label:'Models',sub:'training and answering'},
 {id:'users',kind:'people',at:[3,0],label:'Billions of requests'},
 {id:'meter',kind:'meter',at:[0,1],label:'Electricity use',value:.5},
 {id:'cool',kind:'cooling',at:[1,1],label:'Cooling and water'},
 {id:'town',kind:'houses',at:[2,1],label:'Local community',sub:'bills, jobs, water, taxes'}],
 links:[['grid','dc'],['dc','model'],['model','users'],['users','model'],['dc','cool'],['dc','town'],['grid','meter']]},
steps:[
{id:'dc-play',name:'Your AI energy footprint',short:'one day of use',focus:['users','model','dc'],
 render(L){const S=L.S('dc');S.q=S.q||ACTS.map(a=>a.def);const tot=ACTS.reduce((a,x,i)=>a+x.wh*S.q[i],0);L.meter('meter',Math.min(1,tot/2000));
 return L.page({lede:'How much electricity does your AI use take? Set a typical day and compare it with everyday things.',
 tryIt:`${ACTS.map((a,i)=>`<div class="slider"><label for="q${i}">${a.n}</label><input type="range" id="q${i}" data-q="${i}" min="0" max="${a.mx}" step="1" value="${S.q[i]}"><b>${S.q[i]}</b></div>`).join('')}
 <div class="tile"><small>Your day</small><span class="big">${tot<1000?tot.toFixed(tot<10?1:0)+' Wh':(tot/1000).toFixed(2)+' kWh'}</span></div>
 <div style="display:grid;gap:6px;margin-top:8px">${[['Your AI day',tot,'--mag'],...CMP.map(c=>[c[0],c[1],'--slate'])].sort((a,b)=>b[1]-a[1]).map(([n,v,c])=>`<div><div style="display:flex;justify-content:space-between;font-size:14px"><b>${n}</b><span>${v<10?v.toFixed(1):Math.round(v)} Wh</span></div><div style="height:10px;border-radius:5px;background:var(--chip)"><div style="height:100%;width:${Math.max(.5,Math.log10(1+v)/Math.log10(1+Math.max(tot,150))*100)}%;border-radius:5px;background:var(${c})"></div></div></div>`).join('')}</div>
 <p class="note">Bars on a log scale. Per-use figures: ${ACTS.map(a=>a.n.toLowerCase()+': '+a.src).join('; ')}.</p>`,
 tryTitle:'Try it: tally a day',
 why:`<p>For one person, everyday text chats are small: twenty questions use about as much electricity as a few minutes of an LED bulb. Video generation and long agent runs are another matter, and the real issue is scale: billions of requests a day, plus training runs that keep tens of thousands of GPUs busy for months.</p>`,
 deeper:`<p>Per-query energy has fallen quickly thanks to better chips and software (Google reported a 33× drop for a median Gemini prompt over 12 months to 2025), but total use keeps rising because usage grows faster. Economists call this the Jevons paradox.</p>`})},
 bind(L){const S=L.S('dc');document.querySelectorAll('#pane [data-q]').forEach(r=>r.oninput=e=>{S.q[+r.dataset.q]=+e.target.value;L.rerender()})}},
{id:'dc-scale',name:'The big picture',short:'data centres on the grid',focus:['grid','dc','meter'],
 render(L){const S=L.S('dc'),y=S.y||2025;const d=y===2025?{all:485,ai:155,pc:1.5}:{all:945,ai:465,pc:3};L.meter('meter',y===2025?.45:.9);
 return L.page({lede:'Data centres already use as much electricity as a large industrial country, and AI is the fastest-growing part. Compare today with the International Energy Agency\'s projection for 2030.',
 tryIt:`<div class="row"><button class="pill${y===2025?' on':''}" data-y="2025">2025</button><button class="pill${y===2030?' on':''}" data-y="2030">2030 (projection)</button></div>
 <div style="display:grid;gap:8px;margin-top:8px">${[['All data centres',d.all,'--sea2'],['of which AI-focused',d.ai,'--mag'],['Germany, whole country (approx.)',500,'--slate'],['Japan, whole country (approx.)',950,'--slate']].map(([n,v,c])=>`<div><div style="display:flex;justify-content:space-between;font-size:14px"><b>${n}</b><span>${v} TWh a year</span></div><div style="height:12px;border-radius:6px;background:var(--chip)"><div style="height:100%;width:${v/1000*100}%;border-radius:6px;background:var(${c})"></div></div></div>`).join('')}</div>
 <div class="stats"><div><b>${d.pc}%</b>of world electricity</div><div><b>~5%</b>of US electricity (2025)</div><div><b>>25%</b>of Virginia's</div></div>
 <p class="note">IEA "Energy and AI" figures via Our World in Data (July 2026). Country totals are rounded.</p>`,
 tryTitle:'Try it: 2025 vs 2030',
 why:`<p>Globally, 1.5 to 3% of electricity sounds small, but it is concentrated: a few regions (Northern Virginia, Texas, Ireland, parts of China) host most capacity, and there data centres strain grids, delay other connections and can push up prices. AI also drives a building boom in gas plants, renewables and nuclear deals.</p>`,
 deeper:`<p>Emissions depend on the power source. Big tech firms buy large amounts of renewable and nuclear power, but their reported emissions have still risen with AI growth, and many new data centres run partly on gas. Water use for cooling is a separate concern, especially in dry regions.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-y]').forEach(b=>b.onclick=()=>{L.S('dc').y=+b.dataset.y;L.rerender()})}},
{id:'dc-build',name:'Gigawatt campuses',short:'the biggest AI data centres',focus:['dc','grid','cool'],
 render(L){const S=L.S('dc'),pl=!!S.pl,g=S.g??500;const rows=pl?SITESC:NOW;const gw=g*1000*1.8/1e9;
 return L.page({lede:'Frontier AI is trained in single campuses drawing more than a gigawatt, the output of a large power station. Here are the biggest, and a calculator for how much power GPUs need.',
 tryIt:`<label class="chk"><input type="checkbox" id="pl" ${pl?'checked':''}> Show planned capacity instead of today's</label>
 <div style="display:grid;gap:8px;margin-top:6px">${rows.map(([n,v])=>`<div><div style="display:flex;justify-content:space-between;font-size:14px"><b>${n}</b><span>${v.toFixed(2)} GW</span></div><div style="height:12px;border-radius:6px;background:var(--chip)"><div style="height:100%;width:${v/2.4*100}%;border-radius:6px;background:var(${pl?'--slate':'--sea2'})"></div></div></div>`).join('')}</div>
 <p class="note">Epoch AI estimates of IT power, December 2026${pl?'; planned end-state, completion 2027-2030':''}.</p>
 <div class="slider" style="margin-top:10px"><label for="g">GPUs in a campus</label><input type="range" id="g" min="10" max="1500" step="10" value="${g}"><b>${g}k</b></div>
 <div class="grid2"><div class="tile"><small>Power needed</small><span class="big">${gw.toFixed(2)} GW</span><small>about 1.8 kW per GPU including servers, network and cooling</small></div><div class="tile"><small>Like the average use of</small><span class="big">${Math.round(gw*1e6/1.2/1000)}k</span><small>US homes (1.2 kW each on average)</small></div></div>`,
 tryTitle:'Try it: size a campus',
 why:`<p>Inside, GPUs sit in racks that now draw over 100 kW each (a household uses about 1), so they are liquid-cooled. The scale comes from training: a frontier run needs tens or hundreds of thousands of GPUs working in lockstep, linked by very fast networks. Serving billions of users then needs even more capacity spread across many sites.</p>`,
 deeper:`<p>The limits on growth are now power connections, transformers, turbines and permits more than chips. That is why AI companies sign deals for new gas plants, restart or extend nuclear reactors, fund small modular reactors, and build campuses where power is available rather than where users are.</p>`})},
 bind(L){const S=L.S('dc');$('#pl').onchange=e=>{S.pl=e.target.checked;L.rerender()};$('#g').oninput=e=>{S.g=+e.target.value;L.rerender()}}},
{id:'dc-local',name:'Where to build it?',short:'local trade-offs',focus:['dc','town','cool','grid'],
 render(L){const S=L.S('dc'),k=S.site??0,X=SITES[k];
 return L.page({lede:'You are choosing a site for a new 500 MW AI data centre. Every option has winners and losers. Compare them.',
 tryIt:`<div class="row">${SITES.map((x,i)=>`<button class="pill${i===k?' on':''}" data-site="${i}">${x.n}</button>`).join('')}</div>
 <div class="grid2" style="margin-top:8px"><div class="tile" style="border-left:5px solid var(--sea2)"><small>For</small>${X.p.map(t=>`<p style="margin:4px 0">${t}</p>`).join('')}</div><div class="tile" style="border-left:5px solid var(--mag)"><small>Against</small>${X.c.map(t=>`<p style="margin:4px 0">${t}</p>`).join('')}</div></div>
 <p style="margin:14px 0 6px;font-weight:600">What any town hosting one should expect</p>
 <div class="grid2"><div class="tile"><b>Jobs</b><small>Thousands during construction, but only a few hundred permanent jobs once running.</small></div><div class="tile"><b>Taxes</b><small>Large property-tax income, often reduced by incentives offered to attract the project.</small></div><div class="tile"><b>Electricity</b><small>Grid upgrades may be paid for by all customers unless rules make data centres pay their share.</small></div><div class="tile"><b>Water and noise</b><small>Cooling water and constant fan noise are the most common local complaints.</small></div></div>`,
 tryTitle:'Try it: pick a site',
 why:`<p>Data centres are where AI's abstract benefits meet physical costs. Communities increasingly negotiate conditions: paying for grid upgrades, using recycled water or closed-loop cooling, matching consumption with new clean power, and reusing waste heat for district heating, as some Nordic data centres do.</p>`,
 deeper:`<p>There are dilemmas without easy answers: should AI growth be limited by climate goals, or will AI help accelerate clean energy (better grids, materials, fusion research)? Who should get scarce grid capacity first: data centres, factories, or homes switching to heat pumps and electric cars? Different countries are answering differently.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-site]').forEach(b=>b.onclick=()=>{L.S('dc').site=+b.dataset.site;L.rerender()})}}
]});
}
