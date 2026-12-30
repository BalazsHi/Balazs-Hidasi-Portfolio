/* Platforms module: where people actually use LLMs */
{
const $=s=>document.querySelector(s);
const OPTS=[['chat','Chat app'],['api','API in your own product'],['code','Coding agent'],['local','Run it yourself']];
const SC=[
 {q:'You want a quick summary of a 20-page rental contract, on your phone.',a:'chat',why:'A chat app (ChatGPT, Gemini, Claude…) is the fastest route: upload the PDF and ask. No setup.'},
 {q:'Your company wants AI answers inside its own support website, 40,000 questions a month.',a:'api',why:'You need the model inside your product, with your data and your design: call a model API (directly or via a cloud platform) from your code, and pay per token.'},
 {q:'You need to rename a function used in 40 files and update the tests.',a:'code',why:'Coding agents (Claude Code, Codex, Cursor, Copilot\'s agent mode) read the repo, edit many files, run the tests and show you a diff to review.'},
 {q:'A hospital wants to summarise patient notes that must never leave its own servers.',a:'local',why:'Download an open-weight model and run it on your own hardware, so no data goes to a third party. (A private cloud deployment with strict contracts can also work.)'}];
const USERS=[
 {n:'ChatGPT',v:1200,m:'weekly users',s:'OpenAI, Sep 2026'},
 {n:'Gemini',v:950,m:'monthly users',s:'Alphabet, Q2 2026 (≈1B in Q3)'},
 {n:'Claude',v:245,m:'monthly users',s:'Sensor Tower estimate, Jun 2026'},
 {n:'Grok',v:117,m:'monthly users',s:'SpaceX filing, Mar 2026'},
 {n:'Perplexity',v:37.9,m:'monthly app users',s:'Similarweb, Feb 2026'}];
const WEB=[{n:'ChatGPT',v:56.72},{n:'Gemini',v:25.46},{n:'Claude',v:6.02},{n:'All others',v:11.8}];
const PRICE=[
 {n:'Claude Fable 5.2',i:8,o:40},{n:'GPT-6.3 Astra',i:8,o:40},{n:'Claude Opus 5.6',i:4,o:20},{n:'Gemini 4 Neon',i:3,o:15},{n:'GPT-6.2 Sol',i:2,o:10},
 {n:'Gemini 4 Hydrogen',i:1.5,o:7.5},{n:'GLM-5.4',i:1.4,o:4.4},{n:'Amazon Ergo (open weights)',i:1,o:3}];
const LEVELS=[
 {n:'Autocomplete',d:'The model suggests the next line or block as you type. You accept with Tab.',ex:'GitHub Copilot and Cursor tab completion, built into most editors',rev:'each suggestion, instantly',t:'seconds'},
 {n:'Chat beside your code',d:'Ask about the code, paste an error, get an explanation or a snippet to copy in.',ex:'Copilot Chat, Cursor chat, any chat app',rev:'each answer before you use it',t:'minutes'},
 {n:'Agent in your editor',d:'The model edits several files, runs commands and tests, and shows a diff for you to accept.',ex:'Cursor agent, Copilot agent mode, Claude Code in VS Code or JetBrains',rev:'the diff, plus permission prompts for risky commands',t:'minutes to an hour'},
 {n:'Autonomous agent',d:'You hand over a task (an issue, a ticket). It works in a terminal or a cloud sandbox and comes back with a pull request.',ex:'Claude Code, OpenAI Codex, Gemini CLI, Copilot coding agent',rev:'the finished pull request, the tests and the trace',t:'hours, often in parallel'}];
const LOCAL=[
 {n:'Qwen3.8-27B',p:27,a:27,lic:'open weights'},{n:'Gemma 4 26B A4B',p:26,a:4,lic:'open weights'},
 {n:'Inkling 2 Mini',p:26.4,a:26.4,lic:'Apache 2.0'},{n:'Muse Glimmer 1.5',p:30,a:30,lic:'Apache 2.0'},{n:'Qwen4-35B-A3B',p:35,a:3,lic:'open weights'}];
const DEV=[['16 GB laptop',16],['24 GB graphics card',24],['32 GB laptop',32],['64 GB workstation',64]];
const BITS=[[16,'16-bit (full quality)'],[8,'8-bit'],[4,'4-bit (most popular locally)']];

const CATS=[
 {n:'Chat assistants',need:'Ask questions, write, analyse files',t:[['ChatGPT','OpenAI'],['Gemini','Google'],['Claude','Anthropic'],['Microsoft Copilot','Microsoft'],['Meta AI','Meta'],['Grok','xAI'],['Perplexity','Perplexity'],['Le Chat','Mistral']]},
 {n:'Work and office suites',need:'AI inside email, documents, meetings',t:[['Microsoft 365 Copilot','Word, Excel, Outlook, Teams'],['Gemini in Google Workspace','Gmail, Docs, Sheets, Meet'],['ChatGPT Business / Enterprise','OpenAI'],['Claude for Work','Team and Enterprise plans'],['Notion AI','Notion'],['Slack AI','Salesforce']]},
 {n:'Agent builders and automation',need:'Build an assistant or workflow for your team',t:[['Copilot Studio','Microsoft, low-code agents'],['Gemini Enterprise Agent Platform','Google Cloud'],['Workspace Agents and Agents SDK','OpenAI'],['Claude Managed Agents and Agent SDK','Anthropic'],['Agentforce','Salesforce'],['n8n, Zapier, Make, Power Automate','workflow automation with AI steps']]},
 {n:'Coding tools',need:'Write and maintain software',t:[['VS Code + GitHub Copilot','Microsoft / GitHub'],['Cursor','Anysphere'],['Claude Code','Anthropic'],['Codex','OpenAI'],['Gemini CLI and Antigravity','Google'],['JetBrains AI','JetBrains'],['Replit, Lovable, v0','build apps from a description']]},
 {n:'Data and ML platforms',need:'Use AI on company data at scale',t:[['Databricks','Mosaic AI, Agent Bricks'],['Snowflake','Cortex AI'],['Microsoft Fabric','with Foundry models'],['Google BigQuery','with Gemini'],['AWS SageMaker','train and host models'],['Hugging Face','hub of open models and datasets']]},
 {n:'Model APIs and clouds',need:'Call models from your own code',t:[['Claude API','Anthropic'],['OpenAI API','OpenAI'],['Gemini API / AI Studio','Google'],['Amazon Bedrock','AWS, many models plus AgentCore'],['Microsoft Foundry','Azure, many models'],['Gemini Enterprise Agent Platform','Google Cloud, formerly Vertex AI'],['OpenRouter','one key, hundreds of models']]},
 {n:'Run it yourself',need:'Private, offline or fixed-cost',t:[['Ollama','easiest local runner'],['LM Studio','desktop app'],['llama.cpp','the engine underneath many tools'],['vLLM, SGLang','high-throughput servers for your own GPUs']]},
 {n:'Observability and evaluation',need:'Monitor and test AI in production',t:[['Langfuse','open source'],['LangSmith','LangChain'],['Arize Phoenix','open source'],['Braintrust','evals'],['W&B Weave','Weights & Biases']]}];
const AZ=[
 ['You sign in with your company account (single sign-on)','n','Proves who you are.'],
 ['The support bot may read orders but not issue refunds over €200','z','Decides what an identity may do.'],
 ['Your app sends an API key in the request header','n','The key identifies (authenticates) your app to the provider.'],
 ['Only the "support-bot" role may call the production model','z','A permission rule on a cloud role (IAM).'],
 ['You click "Allow" so an assistant can read your Google Calendar','z','OAuth: you grant (authorise) limited access without sharing your password.'],
 ['A code from your phone app at login','n','Multi-factor authentication: a second proof of identity.']];
const SEC=[
 ['key','Keep the API key on your server, in a secrets manager, never in website or app code','Anyone can copy a key from browser code and run up your bill or read your data.'],
 ['iam','Give each app or agent its own identity with the least permissions it needs','A compromised or confused agent can only do what its role allows.'],
 ['oauth','Use OAuth so the AI acts on behalf of each user, with their permissions','Otherwise one shared super-account can see everyone\'s data.'],
 ['region','Pick the region and data-retention settings (for example EU-only, no training on your data)','Data may otherwise be processed or kept where your rules forbid.'],
 ['limit','Set rate limits, budgets and logging','One runaway loop or abusive user can cost thousands in an hour, and you can\'t investigate what you didn\'t log.']];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'platforms',name:'Platforms',
scene:{nodes:[
 {id:'chat',kind:'bubble',at:[2,0],label:'Chat apps'},
 {id:'lab',kind:'model',at:[3,0],label:'Frontier models'},
 {id:'local',kind:'laptop',at:[0,1],label:'Your own machine',sub:'Ollama, LM Studio'},
 {id:'user',kind:'person',at:[1,1],label:'You'},
 {id:'code',kind:'code',at:[2,1],label:'Coding tools'},
 {id:'cloud',kind:'cloud',at:[3,1],label:'APIs and clouds',sub:'Bedrock, Vertex, Foundry'},
 {id:'open',kind:'smallmodel',at:[0,2],label:'Open-weight model'},
 {id:'api',kind:'appgear',at:[2,2],label:'Your own app'}],
 links:[['user','chat'],['user','code'],['user','api'],['user','local'],['chat','cloud'],['code','cloud'],['api','cloud'],['cloud','lab'],['local','open']]},
steps:[
{id:'pf-play',name:'Where would you go?',short:'four everyday situations',focus:['user','chat','code','api','local'],
 render(L){const S=L.S('pf');S.ans=S.ans||{};const done=Object.keys(S.ans).length,right=SC.filter((s,i)=>S.ans[i]===s.a).length;
 return L.page({lede:'The same few model families show up in very different places: a chat app on your phone, a coding agent, your company\'s website, or a laptop with no internet. Where would you go for each of these?',
 tryIt:SC.map((s,i)=>{const a=S.ans[i];return `<div style="margin-bottom:14px"><p style="margin:0 0 6px"><b>${i+1}.</b> ${s.q}</p><div class="row">${OPTS.map(([k,t])=>`<button class="choice${a===k?(k===s.a?' good':' badc'):a&&k===s.a?' good':''}" data-q="${i}" data-a="${k}">${t}</button>`).join('')}</div>${a?`<div class="verdict ${a===s.a?'same':'diff'}">${a===s.a?'Right. ':'Better fit: '+OPTS.find(o=>o[0]===s.a)[1]+'. '}${s.why}</div>`:''}</div>`}).join('')+
 (done===SC.length?`<div class="stats"><div><b>${right}/4</b>best fits</div></div>`:''),
 tryTitle:'Try it: pick a platform',
 why:`<p>There are four main ways to use an LLM. <b>Chat apps</b> for people, <b>coding tools</b> for developers, <b>APIs</b> for putting a model inside your own product, and <b>local or self-hosted</b> models when data must stay in-house or costs must be fixed. Behind the first three is usually the same handful of frontier models, served from a lab's or a cloud provider's data centres.</p>`,
 deeper:`<p>The lines blur: chat apps now run agents, connect to your tools via MCP and write code; coding agents can be called from your own app through SDKs; and open-weight models are also offered as cheap APIs by hosting companies.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-q]').forEach(b=>b.onclick=()=>{L.S('pf').ans[+b.dataset.q]=b.dataset.a;L.rerender()})}},
{id:'pf-map',name:'The tool landscape',short:'major tools by category',focus:['user','chat','code','api','cloud','local'],
 render(L){const S=L.S('pf'),c=S.cat??0,C=CATS[c];
 return L.page({lede:'There are hundreds of AI products, but most fit into a handful of categories. Pick what you want to do and see the main tools for it today.',
 tryIt:`<div class="row">${CATS.map((x,i)=>`<button class="pill${i===c?' on':''}" data-cat="${i}">${x.n}</button>`).join('')}</div>
 <div class="tile" style="margin-top:8px;border-left:5px solid var(--sea2)"><small>Use it to</small><b>${C.need}</b></div>
 <div class="grid2" style="margin-top:6px">${C.t.map(([a,b])=>`<div class="tile"><b>${a}</b><small>${b}</small></div>`).join('')}</div>
 <p class="note">Main options as of December 2026, not a complete list. Names change often; many products appear in several categories.</p>`,
 tryTitle:'Try it: browse by need',
 why:`<p>Under the hood, nearly all of these call the same few model families (Claude, GPT, Gemini, plus open models such as Qwen, DeepSeek, Llama and Mistral) through APIs. What differs is the wrapper: which data it can reach, which actions it can take, who manages permissions, and how it is priced. That is why big companies often pick tools that sit inside the software and cloud they already use (Microsoft 365 and Azure, Google Workspace and Cloud, AWS, Salesforce, Databricks).</p>`,
 deeper:`<p>The categories are converging: chat apps run agents and code, coding agents are used for non-coding work, and agent builders connect to everything through MCP (see Prompts &amp; tools). A practical rule: start with the assistant built into your existing tools, and build custom agents only for workflows that clearly pay off.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-cat]').forEach(b=>b.onclick=()=>{L.S('pf').cat=+b.dataset.cat;L.rerender()})}},
{id:'pf-chat',name:'Chat assistants',short:'who uses what',focus:['user','chat','cloud','lab'],
 render(L){const S=L.S('pf'),v=S.view||'users';const max=v==='users'?1200:60;const rows=v==='users'?USERS:WEB;
 return L.page({lede:'Hundreds of millions of people use a chat assistant every week. Here is how big the main ones are, by their own and third-party numbers.',
 tryIt:`<div class="row"><button class="pill${v==='users'?' on':''}" data-v="users">Reported users</button><button class="pill${v==='web'?' on':''}" data-v="web">Share of web visits</button></div>
 <div style="display:grid;gap:8px;margin-top:8px">${rows.map(r=>`<div><div style="display:flex;justify-content:space-between;font-size:14px"><b>${r.n}</b><span>${v==='users'?(r.v>=1000?(r.v/1000).toFixed(1)+' billion':r.v+' million')+' '+r.m:r.v+'%'}</span></div><div style="height:12px;border-radius:6px;background:var(--chip)"><div style="height:100%;width:${Math.max(1.5,r.v/max*100)}%;border-radius:6px;background:var(${r.n==='All others'?'--slate':'--mag'})"></div></div>${r.s?`<small style="color:var(--soft)">${r.s}</small>`:''}</div>`).join('')}</div>
 <p class="note">${v==='users'?'Careful: these are not like-for-like. "Weekly users" and "monthly users" measure different things, and some figures are company claims while others are app-store estimates.':'Similarweb, March 2026: share of visits to AI chatbot websites. Excludes app use and assistants built into other products.'}</p>
 <div class="grid2" style="margin-top:10px">
 <div class="tile"><b>Built into what you already use</b><small>Microsoft Copilot (Windows, Office), Gemini (Android, Gmail, Docs), Meta AI (WhatsApp, Instagram), Apple Intelligence (iPhone)</small></div>
 <div class="tile"><b>Specialised assistants</b><small>Perplexity (search with sources), NotebookLM (your documents), character and companion apps</small></div></div>`,
 why:`<p>Chat assistants are the product most people mean by "AI". They wrap a model with a lot more: a system prompt, memory of past chats, web search, file uploads, image generation, voice, connectors to your email or drive, and increasingly agents that do multi-step tasks. Two apps using similar models can behave very differently because of that wrapper (see AI agents).</p>`,
 deeper:`<p>Most offer a free tier with a smaller or rate-limited model, a paid tier (typically around $20 a month) for the best models, and business plans that promise not to train on your data and add admin controls. Check the data settings: on many consumer plans your chats may be used to improve models unless you opt out.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-v]').forEach(b=>b.onclick=()=>{L.S('pf').view=b.dataset.v;L.rerender()})}},
{id:'pf-dev',name:'APIs and clouds',short:'what it costs to build on',focus:['api','cloud','lab'],
 render(L){const S=L.S('pf'),req=S.req??2000,tin=S.tin??3000,tout=S.tout??400;
 const rows=PRICE.map(p=>({...p,c:req*30*(tin*p.i+tout*p.o)/1e6})).sort((a,b)=>b.c-a.c);const mx=rows[0].c;
 return L.page({lede:'To put a model in your own product, your code sends text to an API and pays per token (roughly ¾ of a word). Set your expected traffic and see the monthly bill on different models.',
 tryIt:`<div class="slider"><label for="req">Requests per day</label><input type="range" id="req" min="100" max="50000" step="100" value="${req}"><b>${req.toLocaleString('en')}</b></div>
 <div class="slider"><label for="tin">Input tokens each</label><input type="range" id="tin" min="200" max="20000" step="100" value="${tin}"><b>${tin.toLocaleString('en')}</b></div>
 <div class="slider"><label for="tout">Output tokens each</label><input type="range" id="tout" min="50" max="4000" step="50" value="${tout}"><b>${tout.toLocaleString('en')}</b></div>
 <div style="display:grid;gap:7px;margin-top:8px">${rows.map(r=>`<div><div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><b>${r.n}</b><span>$${Math.round(r.c).toLocaleString('en')} / month</span></div><div style="height:10px;border-radius:5px;background:var(--chip)"><div style="height:100%;width:${Math.max(1,r.c/mx*100)}%;border-radius:5px;background:var(--brown)"></div></div><small style="color:var(--soft)">$${r.i} in / $${r.o} out per million tokens</small></div>`).join('')}</div>
 <p class="note">List prices per million tokens, Dec 2026 (Artificial Analysis and provider pages). Real bills are often lower with prompt caching and batch discounts, and higher if the model "thinks" with many hidden reasoning tokens.</p>`,
 tryTitle:'Try it: estimate your monthly bill',
 why:`<p>Output tokens cost several times more than input tokens, so long answers and reasoning are expensive. The cheapest model that passes your own tests (see Evaluation basics) is usually the right one, and many products route easy requests to a small model and hard ones to a big one.</p>
 <div class="grid2"><div class="tile"><b>Direct from the lab</b><small>Anthropic, OpenAI, Google APIs: newest models first, simplest setup</small></div><div class="tile"><b>Through your cloud</b><small>Amazon Bedrock, Google's Gemini Enterprise Agent Platform (called Vertex AI until April 2026), Microsoft Foundry: your existing contracts, regions and security controls</small></div><div class="tile"><b>Routers</b><small>OpenRouter and similar: one API key, hundreds of models, easy switching</small></div><div class="tile"><b>Open-model hosts</b><small>Many companies host open-weight models cheaply. Quality varies by host (see Frontier &amp; open models)</small></div></div>`,
 deeper:`<p>A typical API call is an HTTPS request with a model name, a list of messages, optional tool definitions, and settings like the maximum output length. The response streams back token by token. SDKs wrap this for Python, TypeScript and other languages, and agent SDKs add the tool loop on top.</p>`})},
 bind(L){const S=L.S('pf');['req','tin','tout'].forEach(k=>$('#'+k).oninput=e=>{S[k]=+e.target.value;L.rerender()})}},
{id:'pf-auth',name:'Keys, logins and permissions',short:'cloud, authentication, authorisation',focus:['api','cloud','lab'],
 render(L){const S=L.S('pf');S.az=S.az||{};S.sec=S.sec||{};const right=AZ.filter((a,i)=>S.az[i]===a[1]).length;const on=SEC.filter(x=>S.sec[x[0]]);
 const hdr={'POST':'https://api.example-ai.com/v1/messages','Authorization':S.sec.oauth?'Bearer <user OAuth token, expires in 1 h>':'Bearer '+(S.sec.key?'<key from secrets manager>':'sk-live-4f9a…(visible in website code!)'),'X-Request-Region':S.sec.region?'eu':'(default)','body':'{"model":"…","messages":[…]}'};
 return L.page({lede:'Every AI product that touches real data has to answer two questions: <b>who is this?</b> (authentication) and <b>what may they do?</b> (authorisation). First sort these examples, then secure an AI API call.',
 tryIt:AZ.map(([t,a,w],i)=>{const v=S.az[i];return `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;margin-bottom:6px"><span>${t}${v?`<br><small style="color:var(--soft)">${v===a?'Right. ':''}${w}</small>`:''}</span><div class="row" style="margin:0">${[['n','Who?'],['z','What may?']].map(([k,l])=>`<button class="choice${v===k?(k===a?' good':' badc'):v&&k===a?' good':''}" data-az="${i}" data-k="${k}">${l}</button>`).join('')}</div></div>`}).join('')+
 (Object.keys(S.az).length===AZ.length?`<div class="stats"><div><b>${right}/6</b>correct</div></div>`:'')+
 `<p style="margin:14px 0 6px;font-weight:600">Secure the call your app makes to a model</p>
 ${SEC.map(([k,t])=>`<label class="chk"><input type="checkbox" data-sec="${k}" ${S.sec[k]?'checked':''}> ${t}</label>`).join('')}
 <pre class="code" style="margin-top:8px;white-space:pre-wrap">${L.esc(Object.entries(hdr).map(([a,b])=>a==='POST'?a+' '+b:a+': '+b).join('\n'))}</pre>
 ${on.length===SEC.length?'<div class="verdict same">Well set up: identities, least privilege, per-user access, data location and limits are all covered.</div>':`<div class="verdict diff">Remaining risks:<br>${SEC.filter(x=>!S.sec[x[0]]).map(x=>'• '+x[2]).join('<br>')}</div>`}`,
 tryTitle:'Try it: who, and what may they do?',
 why:`<p>Cloud platforms (AWS, Azure, Google Cloud) matter here because they already hold a company's identities, permissions, networks, logs and contracts. Running models through them (Amazon Bedrock, Microsoft Foundry, Gemini Enterprise Agent Platform) means the same <b>IAM</b> roles, private networks, encryption keys, audit logs and data-residency guarantees apply to AI as to everything else.</p>
 <p>The building blocks: <b>APIs</b> (HTTPS requests in, JSON out); <b>API keys</b> or short-lived tokens to authenticate apps; <b>SSO</b> (SAML, OpenID Connect) to authenticate people; <b>OAuth</b> to let an AI act on a user's behalf with limited scopes; and <b>role-based access</b> to authorise what each identity may do.</p>`,
 deeper:`<p>Agents make this harder: it is a new kind of identity that acts on its own. What an agent should be allowed to do is covered in the topic AI agents. MCP's remote servers use OAuth for exactly this reason, and enterprise platforms add central admin controls over which connectors and models staff may use.</p>`})},
 bind(L){const S=L.S('pf');document.querySelectorAll('#pane [data-az]').forEach(b=>b.onclick=()=>{S.az[+b.dataset.az]=b.dataset.k;L.rerender()});document.querySelectorAll('#pane [data-sec]').forEach(c=>c.onchange=()=>{S.sec[c.dataset.sec]=c.checked;L.rerender()})}},
{id:'pf-code',name:'Coding tools',short:'from autocomplete to agents',focus:['user','code','cloud'],
 render(L){const S=L.S('pf'),lv=S.lv??0,X=LEVELS[lv];
 return L.page({lede:'Software development is where AI tools went furthest. They range from finishing your line to working alone for hours on a ticket. Slide to hand over more of the work.',
 tryIt:`<div class="slider"><label for="lv">How much you delegate</label><input type="range" id="lv" min="0" max="3" step="1" value="${lv}"><b>${lv+1} / 4</b></div>
 <div class="tile" style="border-left:5px solid var(--sea2)"><small>Level ${lv+1}</small><b style="font-size:18px">${X.n}</b><p style="margin:6px 0">${X.d}</p>
 <p style="margin:4px 0"><b>Examples:</b> ${X.ex}</p><p style="margin:4px 0"><b>You review:</b> ${X.rev}</p><p style="margin:4px 0"><b>Typical task length:</b> ${X.t}</p></div>
 <div class="row" style="margin-top:8px">${LEVELS.map((x,i)=>`<button class="pill${i===lv?' on':''}" data-lv="${i}">${i+1}. ${x.n}</button>`).join('')}</div>`,
 tryTitle:'Try it: delegate more',
 why:`<p>Each step up means fewer, bigger checkpoints for the human. At level 4 the agent runs the tests itself and you review a finished pull request, so good tests and readable traces matter more than ever. All of these tools are model plus harness (see AI agents): they add file search, a terminal, permission rules, and project instructions such as CLAUDE.md or AGENTS.md files.</p>`,
 deeper:`<p>Benchmarks such as Terminal-Bench and SWE-bench-style tests measure how often agents finish real coding tasks (see Frontier &amp; open models). Most of these tools let you pick the underlying model and extend them with MCP servers and plugins (see Prompts &amp; tools).</p>`})},
 bind(L){$('#lv').oninput=e=>{L.S('pf').lv=+e.target.value;L.rerender()};document.querySelectorAll('#pane [data-lv]').forEach(b=>b.onclick=()=>{L.S('pf').lv=+b.dataset.lv;L.rerender()})}},
{id:'pf-local',name:'Running models yourself',short:'will it fit on my machine?',focus:['user','local','open'],
 render(L){const S=L.S('pf'),mi=S.mi??0,bi=S.bi??2,di=S.di??2,M=LOCAL[mi],b=BITS[bi][0],D=DEV[di];
 const w=M.p*b/8,need=w*1.15+2,fits=need<=D[1]*(D[0].includes('graphics')?1:.75);
 return L.page({lede:'Open-weight models can run on your own computer with free tools like Ollama, LM Studio or llama.cpp: private, offline and with no per-token bill. The question is memory. Pick a model and a machine.',
 tryIt:`<p style="margin:0 0 4px"><b>Model</b></p><div class="row">${LOCAL.map((x,i)=>`<button class="pill${i===mi?' on':''}" data-mi="${i}">${x.n}</button>`).join('')}</div>
 <p style="margin:10px 0 4px"><b>Precision</b> (bits per weight)</p><div class="row">${BITS.map((x,i)=>`<button class="pill${i===bi?' on':''}" data-bi="${i}">${x[1]}</button>`).join('')}</div>
 <p style="margin:10px 0 4px"><b>Your machine</b></p><div class="row">${DEV.map((x,i)=>`<button class="pill${i===di?' on':''}" data-di="${i}">${x[0]}</button>`).join('')}</div>
 <div class="grid2" style="margin-top:10px"><div class="tile"><small>Memory needed (approx.)</small><span class="big">${need.toFixed(0)} GB</span><small>${M.p}B weights × ${b} bits = ${w.toFixed(1)} GB, plus room for the conversation</small></div>
 <div class="tile"><small>Verdict</small><span class="big" style="color:var(${fits?'--sea2':'--mag'})">${fits?'Fits':'Too big'}</span><small>${fits?(M.a<M.p?`Mixture of experts: only ${M.a}B of ${M.p}B weights work per token, so it runs fast.`:'Dense model: every weight works on every token, so speed depends on memory bandwidth.'):'Try 4-bit precision, a smaller model or a bigger machine.'}</small></div></div>
 <p class="note">${M.n}: ${M.p}B parameters${M.a<M.p?`, ${M.a}B active`:''}, ${M.lic}. Rule of thumb only: laptops share memory with the system, so about ¾ is usable here. Real use varies with context length and settings.</p>`,
 tryTitle:'Try it: will it fit?',
 why:`<p><b>Quantisation</b> stores each weight in fewer bits. Going from 16 to 4 bits cuts memory by 4× for a small quality loss, which is why 4-bit is the default in local tools. Models in the 25 to 35B range are the sweet spot: in December 2026, 16 of the 20 most-downloaded open model families were 40B or smaller (BenchLM).</p>`,
 deeper:`<p>Local is great for privacy, offline work, experiments and fixed costs, but you give up the strongest models (the best open models are now trillion-parameter mixtures that need a server rack) and you handle updates and safety filters yourself. Companies often self-host the same open models on their own cloud GPUs with servers like vLLM.</p><p>Many small models owe their quality to a larger one: see Distillation.</p>`})},
 bind(L){const S=L.S('pf');['mi','bi','di'].forEach(k=>document.querySelectorAll(`#pane [data-${k}]`).forEach(b=>b.onclick=()=>{S[k]=+b.dataset[k];L.rerender()}))}}
]});
}
