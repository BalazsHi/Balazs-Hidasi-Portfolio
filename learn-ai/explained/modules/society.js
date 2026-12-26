/* Societal impact module */
{
const $=s=>document.querySelector(s);
const ERAS=[
 {n:'Farm machines',y:'1900–2000',lost:'The share of US workers in farming fell from about 41% in 1900 to under 2% in 2000, as tractors and combines replaced manual labour.',made:'Food got cheaper and workers moved into factories, then offices and services. Total employment grew enormously over the century.',hurt:'The move took generations and meant leaving rural communities behind.',src:'USDA Economic Research Service'},
 {n:'ATMs',y:'1970s–2000s',lost:'Each bank branch needed fewer tellers: about 21 per branch in 1988, 13 by 2004.',made:'Cheaper branches meant banks opened many more of them (+43% in urban areas), so total teller jobs held up for decades, with the work shifting to sales and advice.',hurt:'Teller jobs did eventually decline in the 2010s, once mobile banking arrived.',src:'James Bessen, Boston University'},
 {n:'Spreadsheets',y:'1980s–2000s',lost:'Hundreds of thousands of US bookkeeping and accounting clerk jobs disappeared as calculations were automated.',made:'Even more jobs for accountants, auditors and financial analysts appeared, because analysis became cheap enough to do far more of it.',hurt:'The new jobs needed different, often higher qualifications than the old ones.',src:'US Census and BLS occupational data'},
 {n:'The internet',y:'1995–2020',lost:'Travel agents, video rental clerks, classified-ad sales and many retail jobs shrank sharply. US travel-agent jobs roughly halved after 2000.',made:'Entirely new jobs: web developers, app makers, online sellers, delivery and logistics, social media and digital marketing.',hurt:'Gains concentrated in big cities and among the highly educated; some regions and groups fell behind.',src:'BLS'},
 {n:'The long view',y:'1940–2018',lost:'Most job titles of 1940 are rare or gone.',made:'About 60% of US workers in 2018 had job titles that did not exist in 1940, such as software developer or fitness trainer.',hurt:'New work appears, but not necessarily for the same people, in the same places, at the same time.',src:'Autor, Chin, Salomons & Seegmiller (2024)'}];
const ADOPT=[['Generative AI (from 2022)',39.4,'--mag'],['Internet (from 1995)',20,'--sea2'],['Personal computer (3 years after 1981)',20,'--slate']];
const TASKS=[
 ['Answering routine customer emails',.85],['Writing first drafts of documents',.8],['Summarising reports and meetings',.85],['Writing or reviewing code',.7],['Data entry and form processing',.8],['Researching and comparing information',.65],['Making slides and visuals',.55],
 ['Managing and motivating people',.2],['Negotiating with clients',.25],['Physical work on site',.05],['Hands-on care for people',.08],['Making final decisions and taking responsibility',.15]];
const EV=[
 {n:'Customer support agents',f:'An AI assistant raised issues resolved per hour by 14% on average, and by 34% for the least experienced agents.',o:'AI spreads expert know-how to newcomers and narrows skill gaps.',p:'If every agent handles more, a company may need fewer of them.',s:'Brynjolfsson, Li & Raymond, QJE 2025'},
 {n:'Management consultants',f:'With GPT-4, consultants finished 12% more tasks, 25% faster and at 40% higher quality, but were 19 points less likely to be right on a task just outside AI\'s abilities.',o:'Large gains on the right tasks.',p:'People over-trust AI where it is weak, and it is hard to tell where that boundary is.',s:'Dell\'Acqua et al., Harvard and BCG, 2023'},
 {n:'Young workers',f:'Employment of 22-25 year olds in the most AI-exposed jobs was 19% below peers in less-exposed jobs in 2026, up from 13% in 2025.',o:'Overall unemployment barely moved; the gap may partly reflect other factors such as interest rates.',p:'The first rung of the career ladder may be disappearing, which affects how future experts get trained.',s:'Brynjolfsson et al., Stanford, ADP payroll data, Aug 2026'},
 {n:'Whole industries',f:'Labour productivity in AI-exposed industries is up over 20% since late 2022, versus 3% in less-exposed ones; the unemployment gap between exposed and other workers has stayed about 1 point.',o:'Output is growing without mass job losses so far.',p:'Productivity gains may go to owners rather than workers, and it is early.',s:'Anthropic Economic Index, Dec 2026'},
 {n:'A single company',f:'Car retailer CarMax said AI now handles every inbound call; its call-centre staff fell from over 3,000 to about 900.',o:'Customers get instant answers at any hour.',p:'For those 2,000+ workers this is displacement, not augmentation.',s:'CarMax, Dec 2026'},
 {n:'Everyday work',f:'61% of US adults use generative AI, 40% of workers use it for work, and it saves about 2% of all work hours.',o:'Adoption is the fastest of any workplace technology.',p:'Measured time savings are still small; the economic payoff is mostly ahead or uncertain.',s:'Bick, Blandin & Deming, Harvard Project on Workforce, Aug 2026'}];
const SCEN=[
 [{t:'Gradual adjustment',d:'AI improves steadily and is adopted unevenly. Like past technologies, some jobs shrink and others grow over a decade or two; inequality is the main risk.'},{t:'Managed transition',d:'Steady progress plus investment in training, education and safety nets. Productivity gains are shared; most workers move into augmented versions of their jobs.'}],
 [{t:'Disruptive shock',d:'Capabilities improve fast and spread quickly while institutions lag. Entry-level and office work shrink faster than new roles appear; politics and social cohesion come under strain.'},{t:'Abundance with new rules',d:'Rapid progress with strong policy response: shorter working time, new ways to share gains (from tax reform to dividend ideas), and a big shift towards care, creative and human-facing work.'}]];
const DIL=[
 ['Who should capture the gains?','If AI multiplies output per worker, should gains go to shareholders, workers (higher pay, shorter weeks) or society (taxes, public services)?'],
 ['Protect jobs or people?','Slowing adoption protects existing jobs; supporting people through transitions (income, retraining) lets productivity rise. Most economists favour the second, but it is harder to deliver.'],
 ['The training ladder','If AI does junior work, how will people gain the experience to become senior experts?'],
 ['Measuring it honestly','Companies rarely say when AI replaced roles; should they have to disclose it?'],
 ['Beyond work','Education, creativity, misinformation, loneliness, concentration of power in a few firms, and the energy and water used by data centres are also part of AI\'s social impact.']];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'society',name:'Society & work',
scene:{nodes:[
 {id:'ai',kind:'model',at:[1,0],label:'AI'},
 {id:'auto',kind:'gear',at:[2,0],label:'Automated tasks'},
 {id:'worker',kind:'person',at:[0,1],label:'Worker'},
 {id:'tasks',kind:'checklist',at:[1,1],label:'A job is many tasks'},
 {id:'aug',kind:'persongear',at:[2,1],label:'Augmented tasks'},
 {id:'policy',kind:'gradcap',at:[3,1],label:'Education and policy'},
 {id:'new',kind:'sprout',at:[2,2],label:'New tasks and jobs'},
 {id:'gains',kind:'meter',at:[3,2],label:'Who gains?',value:.5}],
 links:[['worker','tasks'],['tasks','auto'],['tasks','aug'],['tasks','new'],['ai','auto'],['ai','aug'],['auto','policy'],['aug','policy'],['new','policy'],['policy','gains']]},
steps:[
{id:'si-play',name:'Has this happened before?',short:'lessons from past technologies',focus:['worker','tasks','auto','new'],
 render(L){const S=L.S('si'),e=S.e??0,E=ERAS[e];
 return L.page({lede:'Every big technology has destroyed some jobs and created others. Step through five episodes and look at both sides, plus who paid the price.',
 tryIt:`<div class="row">${ERAS.map((x,i)=>`<button class="pill${i===e?' on':''}" data-e="${i}">${x.n}</button>`).join('')}</div>
 <div class="tile" style="margin-top:8px"><small>${E.y}</small><b style="font-size:18px">${E.n}</b></div>
 <div class="grid2" style="margin-top:6px"><div class="tile" style="border-left:5px solid var(--mag)"><small>What shrank</small><p style="margin:4px 0 0">${E.lost}</p></div><div class="tile" style="border-left:5px solid var(--sea2)"><small>What grew</small><p style="margin:4px 0 0">${E.made}</p></div></div>
 <div class="verdict diff" style="margin-top:6px"><b>The catch:</b> ${E.hurt}</div>
 <p class="note">Source: ${E.src}.</p>`,
 tryTitle:'Try it: step through history',
 why:`<p>The historical pattern is consistent: technology automates <b>tasks</b>, not whole jobs; cheaper output raises demand; new kinds of work appear; and total employment has kept growing. But the transitions were often painful for specific workers, towns and generations, and the benefits were not shared automatically. Wages and policy choices decided much of that.</p>`,
 deeper:`<p>The big open question is whether AI is different. Past machines replaced muscle or narrow routines; AI targets cognitive, non-routine office work, the very jobs that absorbed displaced workers last time, and it improves every few months rather than every few decades. Economists disagree on how much that changes the pattern.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-e]').forEach(b=>b.onclick=()=>{L.S('si').e=+b.dataset.e;L.rerender()})}},
{id:'si-speed',name:'How fast is it spreading?',short:'adoption, compared',focus:['worker','ai','aug'],
 render(L){const S=L.S('si'),v=S.v||'adopt';
 return L.page({lede:'Generative AI spread faster than the PC or the internet. Compare adoption two to three years after each technology went mainstream, and then look at how much work it actually does today.',
 tryIt:`<div class="row"><button class="pill${v==='adopt'?' on':''}" data-v="adopt">Share of US adults using it, 2-3 years in</button><button class="pill${v==='now'?' on':''}" data-v="now">AI at work today</button></div>
 <div style="display:grid;gap:8px;margin-top:8px">${(v==='adopt'?ADOPT:[['Adults (18-64) using generative AI',60.8,'--sea2'],['Workers using it for work',40.5,'--sea2'],['Share of all work hours spent with AI',5.3,'--mag'],['Share of all work hours saved',2.1,'--mag']]).map(([n,x,c])=>`<div><div style="display:flex;justify-content:space-between;font-size:14px"><b>${n}</b><span>${x}%</span></div><div style="height:12px;border-radius:6px;background:var(--chip)"><div style="height:100%;width:${x/70*100}%;border-radius:6px;background:var(${c})"></div></div></div>`).join('')}</div>
 <div class="verdict ${v==='adopt'?'same':'diff'}">${v==='adopt'?'About twice as fast as the PC and the internet, partly because it needs no new hardware: just a browser.':'Wide but shallow: most people use AI for a small slice of their work so far.'}</div>
 <p class="note">Bick, Blandin & Deming (St. Louis Fed and Harvard Project on Workforce): 2024 study and Aug 2026 tracker. US data.</p>`,
 tryTitle:'Try it: compare',
 why:`<p>Fast adoption by individuals is not the same as fast economic change. Firms need to reorganise work, data and processes to capture value, which historically took 10 to 20 years for electricity and computers. That lag is why measured productivity gains often arrive later than the hype.</p>`,
 deeper:`<p>Usage is uneven: higher among younger, more educated and higher-paid workers, and in software, marketing, finance and education. Globally, wealthier countries adopt faster, which could widen gaps between countries as well as within them.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-v]').forEach(b=>b.onclick=()=>{L.S('si').v=b.dataset.v;L.rerender()})}},
{id:'si-exposure',name:'Which jobs are exposed?',short:'build your own job',focus:['tasks','ai','auto','aug'],
 render(L){const S=L.S('si');S.tk=S.tk||[1,1,0,1,0,1,0,1,0,0,0,1];const sel=TASKS.filter((t,i)=>S.tk[i]);const ex=sel.length?sel.reduce((a,t)=>a+t[1],0)/sel.length:0;
 L.meter('gains',ex);
 return L.page({lede:'Exposure is measured task by task, not job by job. Tick the tasks that fill a typical week in a job you know, and see how much of it current AI could do or help with.',
 tryIt:`${TASKS.map(([t],i)=>`<label class="chk"><input type="checkbox" data-tk="${i}" ${S.tk[i]?'checked':''}> ${t}</label>`).join('')}
 <div class="grid2" style="margin-top:8px"><div class="tile"><small>Share of this job's tasks AI can do or speed up</small><span class="big">${Math.round(ex*100)}%</span></div><div class="tile"><small>Likely effect</small><b>${!sel.length?'Pick some tasks':ex>.65?'High exposure: the job is likely to change a lot, and some roles may shrink':ex>.35?'Mixed: AI takes over parts, the human parts grow in importance':'Low exposure today: mostly human, physical or relational work'}</b></div></div>
 <p class="note">Per-task scores are illustrative, in the spirit of research by OpenAI and UPenn (2023), the IMF (2024) and the ILO (2025).</p>`,
 tryTitle:'Try it: build a job',
 why:`<p>Big studies agree on the shape: the IMF estimates about 40% of jobs worldwide (60% in advanced economies) are exposed to AI, and the ILO finds clerical work the most exposed. Exposure is not the same as replacement: in many jobs AI <b>augments</b> people (does part of the work so they do more or better), while in others it <b>automates</b> whole task bundles. Anthropic's December 2026 survey found workers think AI could do 44% of their tasks alone, up from 36% in April.</p>`,
 deeper:`<p>Unlike past automation, the most exposed jobs are often well-paid, educated office jobs (software, finance, law, marketing, translation, admin), while trades, care work, hospitality and construction are less exposed for now. Robotics (see Vision & robotics) could change that for physical work over the coming decade.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-tk]').forEach(c=>c.onchange=()=>{L.S('si').tk[+c.dataset.tk]=c.checked?1:0;L.rerender()})}},
{id:'si-evidence',name:'What has happened so far',short:'the evidence, two ways',focus:['auto','aug','new','gains'],
 render(L){const S=L.S('si'),k=S.k??0,X=EV[k];
 return L.page({lede:'Here is real evidence from studies and companies. Each finding can be read optimistically or pessimistically, so you see both.',
 tryIt:`<div class="row">${EV.map((x,i)=>`<button class="pill${i===k?' on':''}" data-k="${i}">${x.n}</button>`).join('')}</div>
 <div class="tile" style="margin-top:8px"><small>Finding</small><p style="margin:4px 0;font-size:17px">${X.f}</p><small>${X.s}</small></div>
 <div class="grid2" style="margin-top:6px"><div class="tile" style="border-left:5px solid var(--sea2)"><small>Optimistic reading</small><p style="margin:4px 0 0">${X.o}</p></div><div class="tile" style="border-left:5px solid var(--mag)"><small>Pessimistic reading</small><p style="margin:4px 0 0">${X.p}</p></div></div>`,
 tryTitle:'Try it: read the evidence',
 why:`<p>So far, AI looks more like a powerful productivity tool than a mass job destroyer: overall unemployment has not jumped. But there are clear early warning signs at the edges: fewer entry-level hires in exposed fields, specific companies cutting whole teams, and gains that may flow mostly to firms. The picture can change quickly as agents take on longer tasks.</p>`,
 deeper:`<p>Forecasts vary widely. Goldman Sachs (2023) suggested AI could lift global GDP by 7% over a decade and expose the equivalent of 300 million full-time jobs; MIT economist Daron Acemoglu (2024) estimated a much more modest productivity boost of about 0.7% over ten years. The World Economic Forum's 2025 survey of employers expected 170 million jobs created and 92 million displaced by 2030.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-k]').forEach(b=>b.onclick=()=>{L.S('si').k=+b.dataset.k;L.rerender()})}},
{id:'si-futures',name:'Possible futures',short:'scenarios and dilemmas',focus:'all',
 render(L){const S=L.S('si'),sp=S.sp??0,po=S.po??0,X=SCEN[sp][po];
 return L.page({lede:'Nobody knows how this plays out. Two uncertainties matter most: how fast AI capabilities keep improving, and how well societies manage the transition. Set both.',
 tryIt:`<div class="row"><b style="align-self:center;margin-right:6px">AI progress</b>${['Steady','Very fast'].map((t,i)=>`<button class="pill${i===sp?' on':''}" data-sp="${i}">${t}</button>`).join('')}</div>
 <div class="row"><b style="align-self:center;margin-right:6px">Transition support</b>${['Little','Strong'].map((t,i)=>`<button class="pill${i===po?' on':''}" data-po="${i}">${t}</button>`).join('')}</div>
 <div class="tile" style="margin-top:8px;border-left:5px solid var(${po?'--sea2':'--mag'})"><small>Scenario</small><b style="font-size:18px">${X.t}</b><p style="margin:4px 0 0">${X.d}</p></div>
 <p style="margin:14px 0 6px;font-weight:600">Open questions with no easy answer</p>
 <div style="display:grid;gap:6px">${DIL.map(([a,b])=>`<details class="tile"><summary><b>${a}</b></summary><p style="margin:6px 0 0">${b}</p></details>`).join('')}</div>`,
 tryTitle:'Try it: pick a future',
 why:`<p>Technology sets what is possible; choices by companies, governments, schools and individuals decide how it lands. Practical steps that most perspectives support: build skills in using AI well, focus on what AI complements (judgement, relationships, responsibility, hands-on work), keep entry-level paths open, and track the real effects with good data rather than anecdotes.</p>`,
 deeper:`<p>For individuals, the evidence so far suggests that people who learn to use AI tools in their own field gain the most, while those whose work is mostly routine and digital face the most risk. For policy, ideas range from wage insurance and retraining accounts to taxing automation, shortening the work week, or broader income support. Each has trade-offs and few have been tested at scale.</p>`})},
 bind(L){const S=L.S('si');document.querySelectorAll('#pane [data-sp]').forEach(b=>b.onclick=()=>{S.sp=+b.dataset.sp;L.rerender()});document.querySelectorAll('#pane [data-po]').forEach(b=>b.onclick=()=>{S.po=+b.dataset.po;L.rerender()})}}
]});
}
