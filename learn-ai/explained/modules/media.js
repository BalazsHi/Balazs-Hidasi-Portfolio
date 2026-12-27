/* Images & video generation module */
{
const $=s=>document.querySelector(s);
const PICS={
 apple:{n:'"a red apple on a table"',rows:['bbbbbbbbbbbbbbbb','bbbbbbbbbbbbbbbb','bbbbbbbgbbbbbbbb','bbbbbbbggbbbbbbb','bbbbbbbnbbbbbbbb','bbbbbrrrrrrbbbbb','bbbbrrrrrrwrbbbb','bbbrrrrrrrrwrbbb','bbbrrrrrrrrrrbbb','bbbrrrrrrrrrrbbb','bbbrrrrrrrrrrbbb','bbbbrrrrrrrrbbbb','bbbbbrrrrrrbbbbb','tttttttttttttttt','dddddddddddddddd','dddddddddddddddd']},
 boat:{n:'"a sailboat at sunset"',rows:['oooooooooooooooo','oooooooooooooooo','ooooooowoooooooo','ooooooowwooooooo','ooooooowwwoooooo','ooooooowwwwooyyy','ooooooowwwwwoyyy','oooooooowwwwooyy','ooooooonoooooooo','pppppnnnnnnnpppp','ppppppnnnnnppppp','aaaaaaaaaaaaaaaa','aaasaaaaaaasaaaa','aaaaaaaasaaaaaaa','aaaaaaaaaaaaaaaa','aaaaaaaaaaaaaaaa']}};
const PC={b:[214,236,246],g:[58,154,74],n:[92,58,36],r:[214,48,70],w:[255,240,240],t:[176,122,74],d:[122,82,50],o:[246,168,110],y:[252,214,92],p:[236,128,110],a:[44,96,140],s:[255,210,140]};
const rnd=seed=>{let x=seed;return()=>{x=(x*1103515245+12345)%2147483648;return x/2147483648}};
const NOISE=(()=>{const r=rnd(7);return Array.from({length:256},()=>[r()*255,r()*255,r()*255])})();
const draw=(key,t,g=7)=>{const P=PICS[key];let s=`<svg class="svgc" viewBox="0 0 160 160" role="img" aria-label="Generated image of ${P.n}, ${Math.round(t*100)}% denoised" style="max-width:300px;display:block;margin:0 auto">`;
 const sat=Math.max(.15,Math.min(1.9,.3+g/10)),con=g>11?1+(g-11)*.09:1;
 P.rows.forEach((row,y)=>[...row].forEach((ch,x)=>{let c=PC[ch];const m=c.reduce((a,b)=>a+b,0)/3;c=c.map(v=>m+(v-m)*sat).map(v=>128+(v-128)*con);const nz=NOISE[y*16+x];const v=c.map((cv,i)=>Math.max(0,Math.min(255,Math.round(nz[i]*(1-t)+cv*t))));s+=`<rect x="${x*10}" y="${y*10}" width="10.4" height="10.4" fill="rgb(${v.join(',')})"/>`}));return s+'</svg>'};
const VID=[['Wan 3.0','Alibaba',1175,.2,0],['Utopai X','Utopai Studios',1170,null,0],['MiniMax H3','MiniMax',1161,.08,1],['Seedance 2.5','ByteDance',1155,.569,0],['Gemini Omni Flash 1.2','Google',1154,.104,0],['FLUX 3 Max','Black Forest Labs',1153,.145,0],['Kling 3.0 Pro','Kuaishou',1000,.168,0],['Veo 3.1','Google',964,.4,0]];
const EDITS=[['Crop and resize',[1,1,1]],['Screenshot of the image',[0,1,1]],['Heavy filter and recompress',[0,.6,.5]],['Upload to a social network that strips metadata',[0,1,1]]];
const SIG=[['Content Credentials (C2PA metadata)','A signed record attached to the file: which tool made it, and what edits followed.'],['Invisible watermark (e.g. SynthID)','A pattern hidden in the pixels or audio by the generator itself.'],['AI-image detector','A classifier that guesses from the content alone. Never certain.']];

(window.MODS_EXT=window.MODS_EXT||[]).push({id:'media',name:'Images & video',
scene:{nodes:[
 {id:'prompt',kind:'note',at:[0,0],label:'Prompt'},
 {id:'text',kind:'vector',at:[1,0],label:'Text encoder',sub:'words become numbers'},
 {id:'den',kind:'model',at:[2,0],label:'Denoiser',sub:'a Transformer over patches'},
 {id:'dec',kind:'decoder',at:[3,0],label:'Decoder',sub:'latents to pixels or sound'},
 {id:'noise',kind:'noise',at:[1,1],label:'Random noise'},
 {id:'loop',kind:'loop',at:[2,1],label:'20-50 steps'},
 {id:'out',kind:'picture',at:[3,1],label:'Image, video or audio'},
 {id:'mark',kind:'stamp',at:[3,2],label:'Watermark'}],
 links:[['prompt','text'],['text','den'],['noise','den'],['den','loop'],['loop','den'],['den','dec'],['dec','out'],['out','mark']]},
steps:[
{id:'gm-play',name:'From noise to picture',short:'how diffusion works',focus:['prompt','text','noise','den','loop'],
 render(L){const S=L.S('gm'),k=S.pk||'apple',st=S.st??0;const t=st/10;
 return L.page({lede:'Image generators start from pure random noise and remove a little of it at a time, guided by your prompt. Pick a prompt and step through the denoising.',
 tryIt:`<div class="row">${Object.keys(PICS).map(x=>`<button class="pill${x===k?' on':''}" data-pk="${x}">${PICS[x].n}</button>`).join('')}</div>
 <div class="slider"><label for="st">Denoising step</label><input type="range" id="st" min="0" max="10" step="1" value="${st}"><b>${st} / 10</b></div>
 ${draw(k,t)}
 <div class="verdict ${st===10?'same':'diff'}">${st===0?'Pure noise. Every image the model could make is "hidden" in here.':st<10?`${100-st*10}% noise left. Each step the model predicts which part is noise and removes some of it.`:'Done: a clean image that matches the prompt.'}</div>
 <p class="note">Simplified: a real model doesn't blend towards a stored picture. It predicts the noise at each step, so every random start gives a different image.</p>`,
 tryTitle:'Try it: denoise step by step',
 why:`<p><b>Diffusion</b> models are trained by taking real images, adding random amounts of noise, and asking the network to predict the noise that was added. Once trained, you run it in reverse: start from noise and denoise in 20 to 50 steps, with the text prompt steering every step. Modern generators work in a compressed <b>latent</b> space (much smaller than pixels) and use a Transformer as the denoiser (a "diffusion Transformer"), so everything from the Transformers tab applies.</p>`,
 deeper:`<p><b>Flow matching</b>, used by many 2025-2026 image, video and robot models, learns a straight path from noise to data, so fewer steps are needed. Some models instead generate images as tokens one by one like text, and natively multimodal chat models can now both understand and generate images in the same network.</p>`})},
 bind(L){const S=L.S('gm');document.querySelectorAll('#pane [data-pk]').forEach(b=>b.onclick=()=>{S.pk=b.dataset.pk;L.rerender()});$('#st').oninput=e=>{S.st=+e.target.value;L.rerender()}}},
{id:'gm-guide',name:'How strongly to follow the prompt',short:'guidance scale',focus:['text','den'],
 render(L){const S=L.S('gm'),g=S.g??7,k=S.pk||'apple';
 return L.page({lede:'At every step the model makes two predictions, one with your prompt and one without, and exaggerates the difference. The <b>guidance scale</b> sets how much. Try the extremes.',
 tryIt:`<div class="slider"><label for="gs">Guidance scale</label><input type="range" id="gs" min="1" max="20" step="0.5" value="${g}"><b>${g}</b></div>
 ${draw(k,1,g)}
 <div class="verdict ${g>=4&&g<=11?'same':'diff'}">${g<4?'Washed out and vague: the prompt barely steers the image.':g<=11?'Balanced: follows the prompt and still looks natural.':'Over-cooked: harsh colours and contrast. It follows the prompt too literally.'}</div>`,
 tryTitle:'Try it: change the guidance',
 why:`<p>This trick, <b>classifier-free guidance</b>, is a big reason modern images follow prompts so closely. Products set it for you, along with a hidden "prompt rewriter": a language model expands your short prompt into a detailed description before the image model sees it.</p>`,
 deeper:`<p>Training data matters as much as architecture: image models learn from billions of image-caption pairs, increasingly with captions rewritten by vision-language models for accuracy. Copyright and consent for that training data is the subject of ongoing lawsuits and licensing deals.</p>`})},
 bind(L){$('#gs').oninput=e=>{L.S('gm').g=+e.target.value;L.rerender()}}},
{id:'gm-video',name:'Video and sound',short:'space-time patches',focus:['den','loop','dec','out'],
 render(L){const S=L.S('gm'),sec=S.sec??8,res=S.res??720;const w=res*16/9,lat=(w/16)*(res/16)*(sec*24/4)/4;const mx=1175;
 return L.page({lede:'Video generators treat a clip as a 3D block (height × width × time), compress it, and cut it into "space-time patches". Set the clip length and resolution to see how many tokens the denoiser must handle at once.',
 tryIt:`<div class="slider"><label for="sec">Clip length</label><input type="range" id="sec" min="2" max="30" step="1" value="${sec}"><b>${sec} s</b></div>
 <div class="row">${[480,720,1080].map(r=>`<button class="pill${r===res?' on':''}" data-res="${r}">${r}p</button>`).join('')}</div>
 <div class="grid2" style="margin-top:8px"><div class="tile"><small>Space-time tokens</small><span class="big">${Math.round(lat).toLocaleString('en')}</span><small>after 16× spatial and 4× temporal compression, 2×2 patches</small></div><div class="tile"><small>Attention pairs per layer</small><span class="big">${(lat*lat/1e9).toFixed(1)}B</span><small>why long, sharp video is still expensive</small></div></div>
 <p style="margin:14px 0 6px;font-weight:600">Text-to-video leaderboard (blind human votes, Nov 2026)</p>
 <div style="display:grid;gap:7px">${VID.map(([n,l,e,p,o])=>`<div><div style="display:flex;justify-content:space-between;gap:8px;font-size:14px"><b>${n}</b><span>${e} Elo${p?` · $${p}/s`:''}</span></div><div style="height:10px;border-radius:5px;background:var(--chip)"><div style="height:100%;width:${(e-800)/(mx-800)*100}%;border-radius:5px;background:var(${o?'--sea2':'--mag'})"></div></div><small style="color:var(--soft)">${l}${o?' · open weights (restricted licence)':''}</small></div>`).join('')}</div>
 <p class="note">Artificial Analysis video arena with audio, via MarkTechPost, Nov 13, 2026. Token counts are a rough illustration.</p>`,
 tryTitle:'Try it: size a video job',
 why:`<p>Since OpenAI's Sora (2024) and Google's Veo, video models have become diffusion Transformers over space-time patches. 2025-2026 models generate <b>synchronised sound</b> (dialogue, effects, music) together with the picture. Chinese labs (Alibaba, MiniMax, ByteDance, Kuaishou) lead this leaderboard, and prices have fallen to a few cents per second of video.</p>`,
 deeper:`<p>Video models also learn a rough sense of physics: objects fall, liquids pour, cameras move consistently. That is why they are being repurposed as <b>world models</b> for training robots and agents (see Vision & robots). They still struggle with long scenes, hands, text, and exact cause and effect.</p>`})},
 bind(L){const S=L.S('gm');$('#sec').oninput=e=>{S.sec=+e.target.value;L.rerender()};document.querySelectorAll('#pane [data-res]').forEach(b=>b.onclick=()=>{S.res=+b.dataset.res;L.rerender()})}},
{id:'gm-voice',name:'Speech and voices',short:'text-to-speech and cloning',focus:['text','den','dec','out'],
 render(L){const S=L.S('gm'),ref=S.ref??10;const sim=Math.min(97,55+Math.log2(ref+1)*9);
 return L.page({lede:'Modern speech models can copy a voice from a short recording. Slide how many seconds of someone\'s voice a model gets, and see how close the copy sounds.',
 tryIt:`<div class="slider"><label for="ref">Reference recording</label><input type="range" id="ref" min="1" max="120" step="1" value="${ref}"><b>${ref} s</b></div>
 <div class="tile"><small>Listeners who judge the clone as the real speaker (illustrative)</small><span class="big">${Math.round(sim)}%</span></div>
 <div class="verdict ${ref<=15?'diff':'same'}">${ref<=15?'A voicemail or a short video clip can be enough. This is why "family emergency" phone scams with cloned voices have become common.':'With more audio the copy also gets accents, breathing and emotion right.'}</div>
 <div class="grid2" style="margin-top:10px"><div class="tile"><b>Protect yourself</b><small>Agree a code word with family; call back on a known number; be suspicious of urgent money requests.</small></div><div class="tile"><b>How it works</b><small>Speech is turned into "codec tokens" (a compressed code for sound), a Transformer predicts the next codec tokens like text, and a decoder turns them back into a waveform.</small></div></div>`,
 tryTitle:'Try it: how much audio to clone a voice?',
 why:`<p>Speech generation now uses the same next-token idea as text, on audio codec tokens. Voice assistants built into omni models answer in real time: Qwen3.8-Omni (2026) starts speaking about one second after you stop, and generates speech about 6 times faster than real time. Good uses include accessibility, dubbing, language learning and giving people who lost their voice a synthetic version of their own.</p>`,
 deeper:`<p>Many providers require consent checks before cloning a voice, add audio watermarks, and block cloning of public figures. Several countries now treat unauthorised voice cloning for fraud or impersonation as a specific offence, and the EU AI Act requires AI-generated audio to be labelled.</p>`})},
 bind(L){$('#ref').oninput=e=>{L.S('gm').ref=+e.target.value;L.rerender()}}},
{id:'gm-trust',name:'Is it real?',short:'watermarks and provenance',focus:['out','mark','dec'],
 render(L){const S=L.S('gm');S.ed=S.ed||[0,0,0,0];const keep=[1,1,1];S.ed.forEach((on,i)=>{if(on)EDITS[i][1].forEach((v,j)=>keep[j]*=v)});
 return L.page({lede:'An AI image leaves the generator carrying two kinds of label. Apply the edits that happen to images online and see which labels survive.',
 tryIt:`${EDITS.map(([n],i)=>`<label class="chk"><input type="checkbox" data-ed="${i}" ${S.ed[i]?'checked':''}> ${n}</label>`).join('')}
 <div style="display:grid;gap:6px;margin-top:8px">${SIG.map(([n,d],j)=>`<div class="tile" style="border-left:5px solid var(${keep[j]>=.9?'--sea2':keep[j]>0?'--brown':'--mag'})"><div style="display:flex;justify-content:space-between;gap:8px"><b>${n}</b><span class="tag2 ${keep[j]>=.9?'ok':keep[j]>0?'ask':'no'}">${j===2?(keep[j]>=.9?'likely flags it':'less reliable'):keep[j]>=.9?'survives':keep[j]>0?'weakened':'lost'}</span></div><small>${d}</small></div>`).join('')}</div>
 <p class="note">Typical behaviour; robustness varies by method and by how hard someone tries to remove the label.</p>`,
 tryTitle:'Try it: edit the image',
 why:`<p>No single method is enough. <b>C2PA Content Credentials</b> are cryptographically signed but are simply stripped by a screenshot. <b>Invisible watermarks</b> such as Google's SynthID survive ordinary edits but can be weakened by determined attackers, and only work if the generator adds them. <b>Detectors</b> guess and make mistakes both ways. The practical answer combines all three, plus checking the source.</p>`,
 deeper:`<p>Since August 2026 the EU AI Act requires providers to mark AI-generated content in a machine-readable way and deployers to disclose deepfakes; systems already on the market got until 2 December 2026 for the marking. Camera makers and news organisations are adding Content Credentials to real photos too, so that authenticity can be proven rather than fakery detected. See Responsible AI for the wider picture.</p>`})},
 bind(L){document.querySelectorAll('#pane [data-ed]').forEach(c=>c.onchange=()=>{L.S('gm').ed[+c.dataset.ed]=c.checked?1:0;L.rerender()})}}
]});
}
