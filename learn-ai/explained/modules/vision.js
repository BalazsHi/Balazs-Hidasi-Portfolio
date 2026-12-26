/* Vision & robotics module */
{
const $=s=>document.querySelector(s);
const IMG=['bbbbbbbbbbbbbbbb','bbbbsbbbbbbbbbbb','bbbbbsbbbbbbbbbb','bbbbsbbbbbbbgbbb','bbbbbsbbbbbbgbbb','bbbmmmmmbbbrrrbb','bbbmmmmmmbrrrrrb','bbbmmmmbmbrrrrrb','bbbmmmmbmbrrrrrb','bbbmmmmmmbrrrrrb','bbbmmmmmbbbrrrbb','tttttttttttttttt','tttttttttttttttt','dddddddddddddddd','dddddddddddddddd','dddddddddddddddd'];
const COL={b:[207,232,243],s:[255,255,255],m:[43,122,155],r:[224,69,123],g:[58,154,74],t:[176,122,74],d:[122,82,50]};
const hex=c=>`rgb(${c.join(',')})`;
const patches=p=>{const n=16/p,out=[];for(let py=0;py<n;py++)for(let px=0;px<n;px++){let s=[0,0,0];for(let y=0;y<p;y++)for(let x=0;x<p;x++){const c=COL[IMG[py*p+y][px*p+x]];s=s.map((v,i)=>v+c[i])}out.push({px,py,c:s.map(v=>v/(p*p))})}return out};
const attnFrom=(P,q)=>{const d=P.map(o=>-Math.hypot(...o.c.map((v,i)=>v-P[q].c[i]))/18);const m=Math.max(...d),e=d.map(v=>Math.exp(v-m)),z=e.reduce((a,b)=>a+b,0);return e.map(v=>v/z)};
const pic=(cell,over='')=>{let s=`<svg class="svgc" viewBox="0 0 160 160" role="img" aria-label="A blue mug with steam next to a red apple on a wooden table" style="max-width:320px;display:block;margin:0 auto">`;IMG.forEach((r,y)=>[...r].forEach((ch,x)=>s+=`<rect x="${x*10}" y="${y*10}" width="10.4" height="10.4" fill="${hex(COL[ch])}"/>`));return s+over+'</svg>'};
const TASKS=[
 {n:'Classify',o:()=>'',out:'<b>mug</b> 71% · cup 18% · apple 6% · bowl 2%',d:'One label for the whole image. The classic task (ImageNet, 2012) that started the deep-learning boom.'},
 {n:'Detect',o:()=>`<rect x="28" y="48" width="64" height="62" fill="none" stroke="#13242e" stroke-width="2.5"/><text x="30" y="45" font-size="9" font-weight="700" fill="#13242e">mug 0.94</text><rect x="98" y="28" width="56" height="82" fill="none" stroke="#13242e" stroke-width="2.5"/><text x="100" y="25" font-size="9" font-weight="700" fill="#13242e">apple 0.91</text>`,out:'2 objects, each with a box and a confidence',d:'Find every object and where it is. Used in self-driving, factories, retail shelves and robot grasping.'},
 {n:'Segment',o:()=>{let s='';IMG.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='m'||ch==='r')s+=`<rect x="${x*10}" y="${y*10}" width="10.4" height="10.4" fill="${ch==='m'?'#f2c94c':'#7b2ff7'}" opacity=".75"/>`}));return s},out:'every pixel labelled: mug (yellow), apple (purple)',d:'Exact outlines, pixel by pixel. Models such as Meta\'s Segment Anything can cut out any object you click on.'},
 {n:'Describe and answer',o:()=>'',out:'"A blue mug of something hot, with steam rising, next to a red apple on a wooden table."<br><b>Q:</b> Is the drink hot? <b>A:</b> Probably: steam is rising from the mug.',d:'A vision-language model (VLM) answers free-form questions about the image. Every major chat assistant now does this.'}];
const DS=[
 {n:'Web text and images',s:'trillions of tokens',v:.25,d:'Pretraining the vision-language backbone gives common sense: what a mug is, that hot drinks spill.'},
 {n:'Teleoperation',s:'DROID: 76k demos over ~18 months',v:.3,d:'People steer real robots to show each task. Gold-standard data, but slow and expensive.'},
 {n:'Cross-robot datasets',s:'Open X-Embodiment: 2.4M episodes, 22 robot types',v:.15,d:'Pooling many labs\' robots helps a model generalise to new bodies.'},
 {n:'Simulation',s:'unlimited, cheap',v:.15,d:'Isaac Sim, MuJoCo. Fast and safe, but real friction, lighting and clutter differ (the "sim-to-real gap").'},
 {n:'Human video',s:'thousands of hours',v:.1,d:'Shows how people do tasks, but without the motor commands a robot needs.'},
 {n:'World models',s:'generated scenes',v:.1,d:'Video models such as NVIDIA Cosmos and Google DeepMind Genie 3 generate realistic scenarios to train and test in.'}];
const HOR=[['π1 (Physical Intelligence)',413],['π0.7',39],['GPT-6.2 Astra',32],['Claude Fable 5.2',20],['π0.5',8]];

/* how many tokens each kind of input becomes */
const MM={
 text:{n:'Text',sl:'Words',r:[100,10000,100],def:1000,vf:v=>v.toLocaleString('en')+' words',f:v=>v*1.33,how:'Split into sub-word tokens by the tokenizer (see Transformers: Tokens). About 0.75 English words per token.',cmp:t=>'the baseline'},
 image:{n:'Image',sl:'Image side',r:[224,1792,112],def:896,vf:v=>v+' px',f:v=>Math.pow(v/14,2)/4,how:'Cut into 14×14-pixel patches; a vision encoder (a Transformer itself) embeds each patch, then 2×2 neighbours are merged into one token.',cmp:t=>'like '+Math.round(t*.75).toLocaleString('en')+' words of text'},
 audio:{n:'Speech',sl:'Length',r:[5,600,5],def:60,vf:v=>v<60?v+' s':(v/60).toFixed(1)+' min',f:v=>v*6.25,how:'Resampled to 16 kHz, turned into a mel spectrogram (sound energy per frequency every 10 ms), then compressed by an audio encoder to one token per 160 ms.',cmp:t=>Math.round(t/6.25)+' s of speech is about '+Math.round(t/6.25*2.5)+' spoken words'},
 video:{n:'Video',sl:'Length',r:[5,600,5],def:60,vf:v=>v<60?v+' s':(v/60).toFixed(1)+' min',f:v=>v*(256+6.25),how:'Frames sampled about once per second, each turned into roughly 256 image tokens, plus the soundtrack as audio tokens, with timestamps so the model knows when things happen.',cmp:t=>'a 1-hour video would be about '+Math.round(3600*262/1000)+'k tokens'}};
const OMIX=[['Text',1.1],['Audio',.7],['Images',.35],['Video + audio',.3],['Video',.15]];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'vision',name:'Vision & robotics',
scene:{nodes:[
 {id:'instr',kind:'bubble',at:[2,0],label:'Instruction',sub:'"put the mug in the sink"'},
 {id:'world',kind:'world',at:[3,0],label:'Simulators and world models',sub:'practice data'},
 {id:'cam',kind:'camera',at:[0,1],label:'Camera'},
 {id:'patch',kind:'tiles',at:[1,1],label:'Image patches'},
 {id:'enc',kind:'vector',at:[2,1],label:'Vision encoder',sub:'tiles become numbers'},
 {id:'vlm',kind:'model',at:[3,1],label:'VLM backbone',sub:'sees, reads, reasons'},
 {id:'robot',kind:'robot',at:[1,2],label:'Robot'},
 {id:'act',kind:'commands',at:[3,2],label:'Action expert',sub:'50 commands at once'}],
 links:[['cam','patch'],['patch','enc'],['enc','vlm'],['instr','vlm'],['world','vlm'],['vlm','act'],['act','robot'],['robot','cam',{fb:1,t:.6,label:'new view'}]]},
steps:[
{id:'vr-play',name:'How a model sees',short:'images become patches',focus:['cam','patch','enc'],
 render(L){const S=L.S('vr'),p=S.p??4,P=patches(p),n=P.length,q=Math.min(S.q??0,n-1),A=attnFrom(P,q),mx=Math.max(...A),sz=p*10;
 const ov=P.map((o,i)=>`<rect x="${o.px*sz}" y="${o.py*sz}" width="${sz}" height="${sz}" fill="#13242e" opacity="${(.72*(1-A[i]/mx)).toFixed(2)}" stroke="#fff" stroke-width=".6"/>`).join('')+`<rect x="${P[q].px*sz+1}" y="${P[q].py*sz+1}" width="${sz-2}" height="${sz-2}" fill="none" stroke="#e0457b" stroke-width="2.5"/>`;
 return L.page({lede:'A vision Transformer reads an image the way a language model reads text: as a sequence of tokens. Here each token is a square patch. Pick a patch size, then tap a patch to see which other patches it pays attention to.',
 tryIt:`<div class="row">${[2,4,8].map(v=>`<button class="pill${v===p?' on':''}" data-ps="${v}">${v}×${v} pixels</button>`).join('')}</div>
 <div style="position:relative;max-width:320px;margin:8px auto 0">${pic(0,ov)}<div style="position:absolute;inset:0;display:grid;grid-template-columns:repeat(${16/p},1fr)">${P.map((o,i)=>`<button data-q="${i}" aria-label="patch ${i+1}" style="background:none;border:0;padding:0;cursor:pointer"></button>`).join('')}</div></div>
 <div class="stats"><div><b>${n}</b>tokens</div><div><b>${(16/p)}×${(16/p)}</b>grid</div><div><b>${(n*n).toLocaleString('en')}</b>attention pairs</div></div>
 <p class="note">Attention here is computed live from colour similarity, a stand-in for the learned similarity in a real model. Real models use 14 or 16-pixel patches on images hundreds of pixels wide.</p>`,
 tryTitle:'Try it: tap a patch',
 why:`<p>The <b>Vision Transformer</b> (ViT, Google, 2020) showed that the same architecture as GPT works for images: flatten each patch into a vector, add a position embedding so it knows where the patch was, and run attention. Patches of the same object end up attending to each other, which is how the model groups the mug's pixels into "a mug". Smaller patches see more detail but cost quadratically more attention.</p>`,
 deeper:`<p>Before Transformers, convolutional networks (CNNs) dominated vision and are still used on small devices. Today's vision encoders (such as SigLIP) are trained on billions of image-caption pairs to place matching images and text close together, which is what lets them plug into a language model.</p>`})},
 bind(L){const S=L.S('vr');document.querySelectorAll('#pane [data-ps]').forEach(b=>b.onclick=()=>{S.p=+b.dataset.ps;S.q=0;L.rerender()});document.querySelectorAll('#pane [data-q]').forEach(b=>b.onclick=()=>{S.q=+b.dataset.q;L.rerender()})}},
{id:'vr-multi',name:'Images, speech and video',short:'one model, many senses',focus:['cam','patch','enc','vlm'],
 render(L){const S=L.S('vr'),m=S.mm||'image',M=MM[m],v=S.mv?.[m]??M.def;const tok=Math.round(M.f(v));
 return L.page({lede:'Sound and video work the same way as images. A Transformer only processes sequences of vectors, so every modality is turned into tokens first. Pick a kind of input and see how many tokens it becomes.',
 tryIt:`<div class="row">${Object.keys(MM).map(k=>`<button class="pill${k===m?' on':''}" data-mm="${k}">${MM[k].n}</button>`).join('')}</div>
 <div class="slider"><label for="mv">${M.sl}</label><input type="range" id="mv" min="${M.r[0]}" max="${M.r[1]}" step="${M.r[2]}" value="${v}"><b>${M.vf(v)}</b></div>
 <div class="grid2"><div class="tile"><small>How it becomes tokens</small><p style="margin:4px 0 0">${M.how}</p></div><div class="tile"><small>Tokens</small><span class="big">${tok.toLocaleString('en')}</span><small>${M.cmp(tok)}</small></div></div>
 <p style="margin:14px 0 4px;font-weight:600">A real recipe: Qwen3.8-Omni (Alibaba, 2026) general pretraining stage, about 2.5 trillion tokens</p>
 <div style="display:grid;gap:5px">${OMIX.map(([n,t])=>`<div style="display:grid;grid-template-columns:7.5em minmax(0,1fr) 3.5em;gap:8px;align-items:center;font-size:14px"><span>${n}</span><span style="height:12px;border-radius:6px;background:var(--chip)"><span style="display:block;height:100%;width:${t/1.1*100}%;border-radius:6px;background:var(--sea2)"></span></span><b>${t}T</b></div>`).join('')}</div>`,
 tryTitle:'Try it: turn inputs into tokens',
 why:`<p><b>Images</b> are cut into small patches (for example 14×14 or 16×16 pixels); a vision encoder turns each patch into a vector, and neighbouring patches are often merged to save tokens. <b>Audio</b> becomes a spectrogram that an audio encoder compresses into a few tokens per second. <b>Video</b> is frames sampled once or twice a second, plus their audio. An adapter projects all of these into the same space as text tokens, and from then on the Transformer treats them alike.</p>
 <p>Training happens in stages. In Qwen3.8-Omni: (1) train only the encoders and adapters on image-text and audio-text pairs while the language model is frozen; (2) unfreeze everything and train on a mix of text, audio, images and video together; (3) post-train with distillation from specialist models and RL across all modalities. To <b>speak</b>, a separate "talker" model generates audio codec tokens that a decoder turns into a waveform, starting about a second after you stop talking.</p>`,
 deeper:`<p>There are two broad designs. <b>Adapter</b> (late fusion): bolt a pretrained vision or audio encoder onto a pretrained text model and train the connection; cheap and still common. <b>Native</b> (early fusion): train on mixed modalities during pretraining so the model learns them jointly. Practice varies and is only partly public: Google's Gemini was trained jointly on text, images, audio and video from the start; Moonshot's Kimi K2.5 added joint text-and-vision pretraining (about 15T tokens) on top of a nearly finished text model, and Kimi K3 is described as native early fusion; DeepSeek's models remain mainly text; OpenAI and Anthropic don't disclose their recipes. Joint training helps transfer: skills learned from text, such as reasoning, carry over to images and speech.</p>`})},
 bind(L){const S=L.S('vr');document.querySelectorAll('#pane [data-mm]').forEach(b=>b.onclick=()=>{S.mm=b.dataset.mm;L.rerender()});$('#mv').oninput=e=>{S.mv=S.mv||{};S.mv[S.mm||'image']=+e.target.value;L.rerender()}}},
{id:'vr-tasks',name:'What vision models do',short:'classify, detect, segment, describe',focus:['patch','enc','vlm'],
 render(L){const S=L.S('vr'),t=S.t??0,T=TASKS[t];
 return L.page({lede:'Same picture, four classic jobs. Each is a different output format on top of the same kind of encoder.',
 tryIt:`<div class="row">${TASKS.map((x,i)=>`<button class="pill${i===t?' on':''}" data-t="${i}">${x.n}</button>`).join('')}</div>
 <div style="margin-top:8px">${pic(0,T.o())}</div>
 <div class="tile" style="margin-top:8px"><small>Output</small><p style="margin:4px 0">${T.out}</p><small>${T.d}</small></div>`,
 tryTitle:'Try it: switch the task',
 why:`<p>Specialised models still win where speed and reliability matter (a factory camera checking 50 parts a second, a car detecting pedestrians). General vision-language models win on flexibility: reading documents and charts, answering questions, describing scenes for blind users, and guiding agents that operate a computer screen.</p>`,
 deeper:`<p>Weak spots of VLMs: counting many objects, precise spatial relations ("left of"), reading tiny text and fine-grained measurements. They can also hallucinate objects that aren't there, so check critical outputs (see Responsible AI).</p>`})},
 bind(L){document.querySelectorAll('#pane [data-t]').forEach(b=>b.onclick=()=>{L.S('vr').t=+b.dataset.t;L.rerender()})}},
{id:'vr-vla',name:'From seeing to acting',short:'vision-language-action models',focus:['vlm','act','robot','instr','cam'],
 render(L){const S=L.S('vr'),lat=S.lat??300,ch=S.ch??1;const cover=ch*20,busy=Math.min(1,cover/lat);
 let g=`<svg class="svgc" viewBox="0 0 400 80" role="img" aria-label="Robot motion over 2 seconds">`;const T=2000;let t=0;
 while(t<T){const m=Math.min(cover,lat);g+=`<rect x="${t/T*400}" y="18" width="${Math.max(.5,Math.min(m,T-t)/T*400)}" height="22" fill="var(--sea2)"/>`;if(lat>m)g+=`<rect x="${(t+m)/T*400}" y="18" width="${Math.min(lat-m,Math.max(0,T-t-m))/T*400}" height="22" fill="var(--mag)" opacity=".35"/>`;g+=`<line x1="${t/T*400}" x2="${t/T*400}" y1="8" y2="50" stroke="var(--ink)" stroke-width="1"/>`;t+=lat}
 g+=`<text x="0" y="68" font-size="11" fill="currentColor">0 s</text><text x="400" y="68" font-size="11" text-anchor="end" fill="currentColor">2 s</text><text x="200" y="68" font-size="11" text-anchor="middle" fill="currentColor">blue: moving · pink: waiting · lines: new model output</text></svg>`;
 return L.page({lede:'A robot needs smooth motor commands about 50 times a second, but a big model takes hundreds of milliseconds to think. Set the model\'s speed and how many future commands it outputs at once (an "action chunk").',
 tryIt:`<div class="bub u"><small>Instruction</small>Put the mug in the sink.</div>
 <div class="slider"><label for="lat">Model latency</label><input type="range" id="lat" min="50" max="1000" step="10" value="${lat}"><b>${lat} ms</b></div>
 <div class="slider"><label for="ch">Commands per output</label><input type="range" id="ch" min="1" max="50" step="1" value="${ch}"><b>${ch} (${ch*20} ms)</b></div>
 ${g}
 <div class="verdict ${busy>=1?'same':'diff'}">${busy>=1?'Smooth: each chunk lasts until the next one is ready, so the robot never stops.':`Jerky: the robot moves only ${Math.round(busy*100)}% of the time and freezes while the model thinks.`}</div>`,
 tryTitle:'Try it: make the motion smooth',
 why:`<p>A <b>vision-language-action model</b> (VLA) is a VLM with an extra output head for actions: joint angles or gripper positions instead of words. Pioneered by Google DeepMind's RT-2 (2023), it is now the standard recipe: start from a model that understands images and language, then train on robot demonstrations. Modern VLAs output <b>chunks</b> of about 50 future actions, often generated by a small "action expert" with flow matching (a diffusion-like method), which gives smooth motion.</p>`,
 deeper:`<p>Many systems split thinking into two speeds, like the "fast and slow" brain: a large model plans every second or two, and a small fast policy turns the plan into motion. Figure's Helix runs its fast system at over 200 Hz for the upper body; Physical Intelligence's π1 (Dec 2026) reasons about the task every 1-2 seconds and about motion every 250 ms.</p>`})},
 bind(L){const S=L.S('vr');$('#lat').oninput=e=>{S.lat=+e.target.value;L.rerender()};$('#ch').oninput=e=>{S.ch=+e.target.value;L.rerender()}}},
{id:'vr-data',name:'The data problem',short:'there is no internet of robot actions',focus:['world','vlm','robot'],
 render(L){const S=L.S('vr');S.ds=S.ds||[1,1,0,0,0,0];const sc=DS.reduce((a,d,i)=>a+(S.ds[i]?d.v:0),0);
 return L.page({lede:'Language models learned from trillions of words already on the internet. Robots have no such pile of recorded actions. Choose which data sources to train a household robot on.',
 tryIt:`${DS.map((d,i)=>`<label class="chk"><input type="checkbox" data-ds="${i}" ${S.ds[i]?'checked':''}> <span><b>${d.n}</b> <small style="color:var(--soft)">(${d.s})</small><br><small>${d.d}</small></span></label>`).join('')}
 <div class="grid2" style="margin-top:8px"><div class="tile"><small>Handles new homes and objects</small><span class="big">${Math.round(sc*100)}%</span></div><div class="tile"><small>Verdict</small><b>${sc>=.9?'Strong generalist':sc>=.55?'Works in familiar settings':'Fragile outside the lab'}</b></div></div>
 <p class="note">Scores are illustrative. Dataset sizes are real.</p>`,
 tryTitle:'Try it: build a training mix',
 why:`<p>Robot data is the bottleneck. Every real demonstration needs a robot, an operator and time, so companies run "teleoperation farms", pool datasets across labs, and lean on simulation. Web-scale pretraining matters too: a robot that has learned from the internet already knows what a sink is and that mugs hold liquid, so it needs far fewer demonstrations.</p>`,
 deeper:`<p>A newer idea is to pretrain on video and actions together, so the model learns to predict what happens next in the world as well as what to do. Physical Intelligence's π1 trains vision, language, actions and future video in one run, and generative world models are used to create rare or dangerous situations that are hard to stage for real.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-ds]').forEach(c=>c.onchange=()=>{L.S('vr').ds[+c.dataset.ds]=c.checked?1:0;L.rerender()})}},
{id:'vr-now',name:'Where things stand',short:'as of December 2026',focus:'all',
 render(L){const S=L.S('vr'),lg=!!S.lg;const mx=413;
 return L.page({lede:'How long can a robot work on a real task before it gets stuck? Physical Intelligence measured this "task horizon" for its new model and for general frontier models driving the same robot.',
 tryIt:`<label class="chk"><input type="checkbox" id="lg" ${lg?'checked':''}> Log scale</label>
 <div style="display:grid;gap:8px;margin-top:6px">${HOR.map(([n,v],i)=>`<div><div style="display:flex;justify-content:space-between;font-size:14px"><b>${n}</b><span>${v>=60?Math.floor(v/60)+' min '+(v%60)+' s':v+' s'}</span></div><div style="height:12px;border-radius:6px;background:var(--chip)"><div style="height:100%;width:${lg?Math.log10(v)/Math.log10(mx)*100:v/mx*100}%;border-radius:6px;background:var(${i?'--sea2':'--mag'})"></div></div></div>`).join('')}</div>
 <p class="note">Time until 50% task progress across 300+ tasks in unseen environments. Source: Physical Intelligence, π1 report, Dec 2026 (vendor-reported).</p>
 <div class="grid2" style="margin-top:10px">
 <div class="tile"><b>Robotaxis are here</b><small>Waymo reached 500,000 paid driverless rides a week across 10 US cities in March 2026 and aimed for 1 million a week by year end.</small></div>
 <div class="tile"><b>Embodied reasoning as an API</b><small>Google DeepMind's Gemini Robotics-ER 2 (July 2026) plans tasks, tracks progress and coordinates several robots, available to any developer.</small></div>
 <div class="tile"><b>Humanoids</b><small>Figure, Tesla, 1X, Agility and others are piloting humanoids in factories and warehouses, mostly on narrow, repetitive tasks so far.</small></div>
 <div class="tile"><b>Open models</b><small>NVIDIA GR00T, OpenVLA and others let researchers fine-tune robot models; open ones trail the best closed ones by roughly 5 to 15 points on common benchmarks.</small></div></div>`,
 tryTitle:'Try it: compare task horizons',
 why:`<p>Robotics is following the LLM playbook (big pretrained models, then fine-tuning and RL) but is a few years behind, because data is scarce and mistakes in the physical world are costly. Commercial deployment is real but narrow: driving in mapped cities, warehouse picking, inspection and agriculture.</p>`,
 deeper:`<p>Safety looks different with a body: a wrong word is embarrassing, a wrong movement can injure someone. Robot systems add hard limits on force and speed, emergency stops, and safety monitors below the AI model, and physical deployments follow machinery and vehicle regulations.</p>`})},
 bind(L){$('#lg').onchange=e=>{L.S('vr').lg=e.target.checked;L.rerender()}}}
]});
}
