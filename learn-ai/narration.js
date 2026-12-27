/* Spoken narration. A page gets a small player for each recording listed in TRACKS; the audio itself is only
   downloaded once someone presses Listen.
   Two ways to place a player:
   - <div data-narration="home"></div> in a page that stays as it is. Add data-short for a single button.
   - LISTEN.html('explained/attn') inside a page that redraws itself (Explained, AI risk lab).
   To add a recording: put it in narration/<id>.mp3 and its length in seconds below. */
{
const TRACKS={home:74,
 simulator:67,
 practice:83,
 'explained/play':84,
 'explained/tokens':89,
 'explained/embed':83,
 'explained/pos':82,
 'explained/attn':83,
 'explained/heads':81,
 'explained/mlp':88,
 'explained/moe':89,
 'explained/resid':95,
 'explained/out':86,
 'explained/gen':89};
const TITLES={home:'What this app offers',simulator:'How the simulator works',practice:'How the lab works'};
const SPEEDS=[1,1.25,1.5,.8],BASE=document.currentScript.src.replace(/[^/]*$/,'narration/'),audio=new Audio();
let track=null,speed=0,failed=false;
audio.preload='none';
const total=()=>TRACKS[track]||0;
const clock=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
const label=()=>failed?'Try again':!audio.paused?'Pause':audio.currentTime>0&&!audio.ended?'Continue':'Listen';
const icon=()=>audio.paused?'<path d="M4 2.5v11l9-5.500z"/>':'<path d="M3.500 2.500h3v11h-3zM9.500 2.500h3v11h-3z"/>';
const time=()=>failed?'Could not load':`${clock(audio.currentTime)} / ${clock(total())}`;

document.head.insertAdjacentHTML('beforeend',`<style>
.listen{--lchip:light-dark(#edf4f4,#1b3744);display:flex;align-items:center;gap:10px;margin:0 0 16px;padding:6px 12px 6px 6px;background:var(--lchip);border-radius:12px;color:var(--ink)}
.listen button{font:inherit;font-size:16px;font-weight:600;line-height:1.2;border:0;border-radius:9px;min-height:44px;cursor:pointer}
.listen .lp{display:flex;align-items:center;gap:8px;background:var(--ink);color:var(--bg);padding:6px 14px 6px 11px}
.listen .lp svg{width:16px;height:16px;flex:none;fill:currentColor}
.listen .ls{background:none;color:inherit;min-width:44px;padding:4px;font-size:14px}
.listen input{flex:1;min-width:0;width:100%;height:32px;margin:0;accent-color:light-dark(#b7640b,#f2a541)}
.listen .lw{font-size:12px;line-height:1.35;color:var(--soft);white-space:nowrap}
.listen .lt{display:block;font-size:13px;font-variant-numeric:tabular-nums}
.listen-intro{max-width:560px;margin-block:22px}
.listen-intro .listen{margin:0}
.listen-title{display:block;margin-bottom:6px;font-size:15px;font-weight:600}
.listen.short{padding:0;margin:0;background:none;color:#fbfbf2}
.listen.short .lp{background:none;color:inherit;border:1px solid #ffffff40;border-radius:999px;padding:6px 14px 6px 11px;font-size:14px}
.listen.short .lw,.listen.short .lt{color:#cddadd}
@media(max-width:420px){.listen{gap:6px}.listen .lt{font-size:12px}}
</style>`);

/* the player as text, so that it survives the redraws of a page */
function html(id,short){
 if(id!==track){audio.pause();audio.removeAttribute('src');audio.load();track=id;failed=false}
 if(!TRACKS[id])return'';
 const play=`<button class="lp" data-listen="play"><svg viewBox="0 0 16 16" aria-hidden="true">${icon()}</svg><span>${label()}</span></button>`;
 if(short)return `<div class="listen short" role="group" aria-label="${TITLES[id]}">${play}<span class="lw">${TITLES[id]}, AI voice<span class="lt">${time()}</span></span></div>`;
 return `<div class="listen" role="group" aria-label="${TITLES[id]||'Spoken explanation'}">${play}<input type="range" min="0" max="${total()}" step="1" value="${Math.floor(audio.currentTime)}" aria-label="Position in the recording" data-listen="seek"><span class="lw">AI voice<span class="lt">${time()}</span></span><button class="ls" data-listen="speed" aria-label="Speed: ${SPEEDS[speed]} times">${SPEEDS[speed]}×</button></div>`}
const intro=id=>TRACKS[id]?`<div class="listen-intro"><span class="listen-title">${TITLES[id]}</span>${html(id)}</div>`:'';

const shown=()=>{const box=document.querySelector('.listen');return box&&box.getClientRects().length?box:null};
function paint(){const box=document.querySelector('.listen');if(!box)return;
 box.querySelector('.lp svg').innerHTML=icon();box.querySelector('.lp span').textContent=label();
 box.querySelector('.lt').textContent=time();
 const s=box.querySelector('input');if(s&&!s.matches(':active'))s.value=Math.floor(audio.currentTime);
 const b=box.querySelector('.ls');if(b){b.textContent=SPEEDS[speed]+'×';b.setAttribute('aria-label',`Speed: ${SPEEDS[speed]} times`)}}

function load(){if(!audio.getAttribute('src')||failed){failed=false;audio.src=`${BASE}${track}.mp3`;audio.playbackRate=audio.defaultPlaybackRate=SPEEDS[speed]}}
function play(){load();audio.play().catch(e=>{if(e.name!='AbortError'){failed=true;paint()}})}

document.addEventListener('click',e=>{const b=e.target.closest?.('button[data-listen]');if(!b)return;
 if(b.dataset.listen=='play')audio.paused?play():audio.pause();
 else{speed=(speed+1)%SPEEDS.length;audio.playbackRate=audio.defaultPlaybackRate=SPEEDS[speed];paint()}});
document.addEventListener('change',e=>{if(e.target.dataset?.listen!='seek')return;const t=+e.target.value;load();
 if(audio.readyState)audio.currentTime=t;else{audio.addEventListener('loadedmetadata',()=>{audio.currentTime=t},{once:true});audio.load()}});
for(const t of['play','pause','ended','timeupdate','seeked'])audio.addEventListener(t,paint);
audio.addEventListener('error',()=>{if(audio.getAttribute('src')){failed=true;paint()}});
/* stop talking once the player is out of the page: another part of the app or another lab was opened */
audio.addEventListener('timeupdate',()=>{if(!shown())audio.pause()});

const place=()=>document.querySelectorAll('[data-narration]').forEach(e=>{const id=e.dataset.narration;e.innerHTML='short'in e.dataset?html(id,true):intro(id)});
document.readyState=='loading'?document.addEventListener('DOMContentLoaded',place):place();
self.LISTEN={html,intro};
}
