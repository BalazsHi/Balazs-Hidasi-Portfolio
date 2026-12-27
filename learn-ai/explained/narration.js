/* Spoken narration for the steps of Explained. Each step listed in TRACKS gets a small player above its text;
   the audio itself is only downloaded once someone presses Listen.
   index.html needs two things: this script before the main one, and LISTEN.html(step id) in renderPane.
   To add a step: put its audio in narration/<step id>.mp3 and its length in seconds below. */
{
const TRACKS={play:81,tokens:93,embed:96,pos:88,attn:88,heads:91,mlp:95,moe:93,resid:90,out:93,gen:93};
const SPEEDS=[1,1.25,1.5,.8],audio=new Audio();
let step=null,speed=0,failed=false;
audio.preload='none';
const total=()=>step&&TRACKS[step]||0;
const clock=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const label=()=>failed?'Try again':!audio.paused?'Pause':audio.currentTime>0&&!audio.ended?'Continue':'Listen';
const icon=()=>audio.paused?'<path d="M4 2.5v11l9-5.500z"/>':'<path d="M3.500 2.500h3v11h-3zM9.500 2.500h3v11h-3z"/>';
const time=()=>failed?'Could not load':`${clock(audio.currentTime)} / ${clock(total())}`;

document.head.insertAdjacentHTML('beforeend',`<style>
.listen{display:flex;align-items:center;gap:10px;margin:0 0 16px;padding:6px 12px 6px 6px;background:var(--chip);border-radius:12px}
.listen button{border:0;border-radius:9px;min-height:40px;font-weight:600}
.listen .lp{display:flex;align-items:center;gap:8px;background:var(--ink);color:var(--bg);padding:6px 14px 6px 11px}
.listen .lp svg{width:16px;height:16px;fill:currentColor}
.listen .ls{background:none;min-width:44px;padding:4px;font-size:14px}
.listen input{flex:1}
.listen .lw{font-size:12px;line-height:1.35;color:var(--soft);white-space:nowrap}
.listen .lt{display:block;font-size:13px;font-variant-numeric:tabular-nums}
@media(max-width:420px){.listen{gap:6px}.listen .lt{font-size:12px}}
</style>`);

/* the player as text, so that it survives the redraws of the pane */
function html(id){
 if(id!==step){audio.pause();audio.removeAttribute('src');audio.load();step=id;failed=false}
 if(!TRACKS[id])return'';
 return `<div class="listen" role="group" aria-label="Spoken explanation"><button class="lp" data-listen="play"><svg viewBox="0 0 16 16" aria-hidden="true">${icon()}</svg><span>${label()}</span></button><input type="range" min="0" max="${total()}" step="1" value="${Math.floor(audio.currentTime)}" aria-label="Position in the recording" data-listen="seek"><span class="lw">AI voice<span class="lt">${time()}</span></span><button class="ls" data-listen="speed" aria-label="Speed: ${SPEEDS[speed]} times">${SPEEDS[speed]}×</button></div>`}

function paint(){const box=document.querySelector('.listen');if(!box)return;
 box.querySelector('.lp svg').innerHTML=icon();box.querySelector('.lp span').textContent=label();
 box.querySelector('.lt').textContent=time();
 const s=box.querySelector('input');if(!s.matches(':active'))s.value=Math.floor(audio.currentTime);
 const b=box.querySelector('.ls');b.textContent=SPEEDS[speed]+'×';b.setAttribute('aria-label',`Speed: ${SPEEDS[speed]} times`)}

function load(){if(!audio.getAttribute('src')||failed){failed=false;audio.src=`narration/${step}.mp3`;audio.playbackRate=audio.defaultPlaybackRate=SPEEDS[speed]}}
function play(){load();audio.play().catch(e=>{if(e.name!='AbortError'){failed=true;paint()}})}

document.addEventListener('click',e=>{const b=e.target.closest?.('button[data-listen]');if(!b)return;
 if(b.dataset.listen=='play')audio.paused?play():audio.pause();
 else{speed=(speed+1)%SPEEDS.length;audio.playbackRate=audio.defaultPlaybackRate=SPEEDS[speed];paint()}});
document.addEventListener('change',e=>{if(e.target.dataset?.listen!='seek')return;const t=+e.target.value;load();
 if(audio.readyState)audio.currentTime=t;else{audio.addEventListener('loadedmetadata',()=>{audio.currentTime=t},{once:true});audio.load()}});
for(const t of['play','pause','ended','timeupdate','seeked'])audio.addEventListener(t,paint);
audio.addEventListener('error',()=>{if(audio.getAttribute('src')){failed=true;paint()}});
/* the start page hides this route when another one is opened: stop talking then */
addEventListener('resize',()=>{if(!innerWidth)audio.pause()});
audio.addEventListener('timeupdate',()=>{if(!document.querySelector('#pane')?.offsetParent&&!document.querySelector('#pane')?.getClientRects().length)audio.pause()});

self.LISTEN={html};
}
