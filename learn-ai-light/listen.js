/* "Listen": a button that opens a small player. <div data-listen="chat-intro"></div> anywhere in a page becomes one, also when a page is drawn again.
   Titles, lengths and texts come from listen-data.js (made by make-listen.py), the sound from audio/ID.mp3. Nothing plays before a click, and only one recording plays at a time.
   Used by index.html and, for the opening problems, by intuition/index.html. LISTEN.stop() is called when the page changes. */
{
const D=window.LISTENDATA,ROOT=new URL('.',document.currentScript.src).href,V=document.currentScript.src.split('?')[1]||'',els={};let now=null,rate=1;
const css=document.createElement('style');css.textContent=`[data-listen]{margin-top:16px}.lsw{max-width:440px}.lsn{display:inline-flex;align-items:center;gap:11px;box-sizing:content-box;height:44px;padding:0 18px 0 7px;border:1.5px solid var(--line);border-radius:23.5px;background:var(--card);color:var(--ink);font-weight:600;font-size:16.5px;line-height:1.2;text-align:left;white-space:nowrap}.lsn:hover{border-color:var(--amber)}.lsn small{font-weight:400;font-size:14.5px;color:var(--soft)}
.lsi{flex:none;width:34px;height:34px;border-radius:50%;background:var(--amber);color:var(--ong);display:grid;place-items:center}.lsi svg{width:16px;height:16px;display:block}
.lsp{container-type:inline-size;background:var(--card);border:1.5px solid var(--line);border-radius:23.5px;color:var(--ink)}.lsp[hidden],.lsn[hidden],.lst[hidden],.lse[hidden]{display:none}
.lsr{display:flex;align-items:center;height:44px;padding:0 9px 0 2px}.lsp button{border:0;background:none;color:inherit;cursor:pointer;flex:none;height:44px;min-width:44px;padding:0;display:grid;place-items:center;font-weight:600;font-size:14.5px;border-radius:10px}
.lsr input{flex:1;min-width:0;height:44px;margin:0 10px 0 5px;accent-color:var(--amber);cursor:pointer;background:none}.lsr output{font-size:14.5px;color:var(--soft);font-variant-numeric:tabular-nums;white-space:nowrap;margin-right:4px}
.lsx:hover,.lsv:hover,.lsx[aria-expanded=true]{text-decoration:underline;text-underline-offset:4px}@container(max-width:330px){.lsr output span{display:none}.lsr input{margin:0 7px 0 2px}.lsr output{margin-right:0}}
.lst{border-top:1px solid var(--line);margin:0 16px;padding:12px 0 14px}[data-listen] .lst p{margin:0;max-width:none;color:var(--ink);font-size:16.5px;line-height:1.5}[data-listen] .lst p+p{margin-top:10px}[data-listen] .lst .lsa,[data-listen] .lse{font-size:14.5px;color:var(--soft)}[data-listen] .lse{margin:0;padding:2px 16px 10px}
#home .hs{align-items:center}#home .hs:has(.lst:not([hidden])){align-items:flex-start}#home .hs [data-listen]{margin-top:0;flex:0 1 auto}#home .hs [data-listen].open{flex:1 1 300px;max-width:440px}`;document.head.append(css);
const I={play:'<path d="M5 2.500v11l9-5.500z"/>',pause:'<path d="M3.500 2.500h3.200v11H3.500zM9.300 2.500h3.200v11H9.300z"/>',again:'<path d="M8 2.200a5.800 5.800 0 1 0 5.800 5.800h-2.100A3.700 3.700 0 1 1 8 4.300V6.600L12 3.300 8 0z"/>'},ic=k=>`<span class="lsi"><svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">${I[k]}</svg></span>`;
const t2=s=>{s=Math.max(0,Math.round(s));return `${s/60|0}:${String(s%60).padStart(2,'0')}`},len=s=>s<90?'1 min':`${Math.round(s/60)} min`;
const make=id=>{const d=D[id],e=document.createElement('div');e.className='lsw';
 e.innerHTML=`<button class="lsn" title="Read by an AI voice">${ic('play')}<span>${d.label}</span><small>${len(d.s)}</small></button><div class="lsp" role="group" aria-label="${d.label}" hidden><div class="lsr"><button class="lsb" aria-label="Pause">${ic('pause')}</button><input type="range" min="0" max="${d.s}" step="0.1" value="0" aria-label="Position in the recording"><output></output><button class="lsv" aria-label="Speed">1×</button><button class="lsx" aria-expanded="false" aria-label="Show the text">Text</button></div><p class="lse" role="status" hidden>The recording could not be played. You can read the text instead.</p><div class="lst" hidden>${d.text.map(p=>`<p>${p}</p>`).join('')}<p class="lsa">Read by an AI voice.</p></div></div>`;
 const q=s=>e.querySelector(s),a=new Audio(),r=q('input'),b=q('.lsb');a.preload='none';a.src=`${ROOT}audio/${id}.mp3?${V}`;let drag=false;
 const x={id,el:e,a,stop(){a.pause()},reset(){a.pause();if(a.currentTime)a.currentTime=0;r.value=0;q('.lsn').hidden=false;q('.lsp').hidden=true;e.parentNode?.classList.remove('open')}};
 const face=()=>{const k=!a.paused&&!a.ended?'pause':a.ended?'again':'play';b.innerHTML=ic(k);b.setAttribute('aria-label',{pause:'Pause',again:'Play again',play:'Play'}[k])};
 const time=()=>{if(!drag)r.value=a.currentTime;q('output').innerHTML=`${t2(drag?+r.value:a.currentTime)}<span> / ${t2(d.s)}</span>`;r.setAttribute('aria-valuetext',`${t2(+r.value)} of ${t2(d.s)}`)};
 const bad=()=>{q('.lse').hidden=false;text(true);face()},text=v=>{q('.lst').hidden=!v;q('.lsx').setAttribute('aria-expanded',v);q('.lsx').setAttribute('aria-label',v?'Hide the text':'Show the text')};
 /* where the server can't send a part of a file, some browsers can't jump or play: then load the whole recording once */
 let whole=null;const load=()=>whole??=fetch(a.src).then(k=>{if(!k.ok)throw 0;return k.blob()}).then(k=>{const t=+r.value;a.src=URL.createObjectURL(new Blob([k],{type:'audio/mpeg'}));a.playbackRate=rate;if(t)a.addEventListener('loadedmetadata',()=>{a.currentTime=t},{once:true});a.load()});
 const start=()=>a.play().catch(m=>{if(m.name=='AbortError'||now!=x)return;if(m.name=='NotAllowedError')return face();whole?bad():load().then(()=>now==x&&start()).catch(bad)});
 const jump=async()=>{const t=+r.value,ok=()=>{const k=a.seekable;return k.length&&k.end(k.length-1)>=t-.5};if(!ok()&&!whole&&a.readyState){const on=!a.paused;await load().catch(()=>{});if(on&&now==x)start()}else a.currentTime=t};
 const play=()=>{window.FILM?.hush();if(now&&now!=x)now.stop();now=x;a.playbackRate=rate;q('.lsv').textContent=rate+'×';q('.lse').hidden=true;start()};
 q('.lsn').onclick=()=>{q('.lsn').hidden=true;q('.lsp').hidden=false;e.parentNode.classList.add('open');play();b.focus({preventScroll:true})};
 b.onclick=()=>a.paused||a.ended?play():a.pause();q('.lsx').onclick=()=>text(q('.lst').hidden);
 q('.lsv').onclick=()=>{rate={1:1.25,1.25:1.5,1.5:.8,.8:1}[rate];a.playbackRate=rate;q('.lsv').textContent=rate+'×'};
 r.oninput=()=>{drag=true;time()};r.onchange=async()=>{await jump();drag=false;time()};
 a.onplay=a.onpause=a.onended=face;a.ontimeupdate=time;time();return x};
const fill=()=>document.querySelectorAll('[data-listen]').forEach(h=>{const id=h.dataset.listen;if(!D[id]||h.firstChild)return;const x=els[id]??=make(id);h.append(x.el);h.classList.toggle('open',!x.el.querySelector('.lsp').hidden)});
/* a page change stops the voice and closes the player */
window.LISTEN={pause(){now?.stop()},stop(){window.FILM?.hush();for(const k in els)els[k].reset();now=null},playing:()=>now&&!now.a.paused?now.id:null};
new MutationObserver(fill).observe(document.documentElement,{childList:true,subtree:true});fill();
}
