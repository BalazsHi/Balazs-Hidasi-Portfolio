/* Reading guide: a frame around the part of a chapter to look at next, in reading order. The Back and Next buttons sit in the
   bottom bar of the start page (index.html, #gd), which gets their state from here by message. Nothing is blocked or dimmed:
   a click into another part moves the frame there. To take the guide out, set GUIDE=False in build.py and run it. */
{
const here=document.currentScript.dataset.route,$=s=>document.querySelector(s),wide=()=>innerWidth>900,inSite=parent!==self;
const won=()=>{const d=$('#deb');return d&&!d.hidden};
/* units = [selector, parts in which it is framed]; go = the app's own button to the next chapter; next/stop: label and block of the Next button */
const R={
intuition:{n:3,units:[['#intro',[1]],['#stage',[2]],['#after',[3]]],go:'#after .nav .btn:not(.alt)',last:'Next chapter'},
explained:{n:4,units:[['#pane>.lede',[1]],['#stage',[2]],['#pane>.try',[3]],['#pane>.why',[4]]],go:'#pane .nextbar .btn:not(.alt)',last:'Next step'},
simulator:{n:6,units:[['#brief',[1]],['#dials',[2,6]],['main>section:first-child',[3]],['#side>.box:has([name=dx])',[4]],['#side>.box:has(#run)',[5]],['#res',[6]],['#deb',[6]]],go:'#next',last:'Next incident',
 stop:n=>n==5&&!$('#res'),again:()=>!won()}}[here];
const frame=n=>R.units.filter(u=>u[1].includes(n)).map(u=>u[0]).join();
$('head').insertAdjacentHTML('beforeend',`<style>body[data-g] :is(${R.units.map(u=>u[0]).join()}){scroll-margin:26px 0}
${Array.from({length:R.n},(_,i)=>`body[data-g="${i+1}"] :is(${frame(i+1)}){outline:4px solid #f2a541;outline-offset:var(--go,-4px);border-radius:var(--gr,0)}`).join('\n')}
body[data-g] #intro{padding-bottom:20px}
body[data-g] #pane>:is(.lede,.why){--go:8px;--gr:4px}body[data-g] #pane>.try{--go:0px;--gr:14px}body[data-g] #pane>.lede{margin:20px 0 28px}
body[data-g] :is(#brief,#dials){--go:10px;--gr:6px}body[data-g] main>section:first-child{--go:10px;--gr:10px}body[data-g] #side>*{--go:0px;--gr:16px}</style>`);

let cur=0,key=null,paused=0;
const lit=n=>[...document.querySelectorAll(frame(n))].filter(e=>!e.hidden&&e.offsetParent);
function tell(){if(paused)return parent.postMessage({gd:null},'*');const last=cur==R.n,again=last&&R.again?.();
 parent.postMessage({gd:{b:cur>1,n:again?'Try again':last?R.last:'Next',d:last?!again&&!$(R.go):!!R.stop?.(cur)}},'*')}
function paint(){if(!paused)document.body.dataset.g=cur;tell()}
function reveal(n){const e=n==6&&won()?$('#deb'):n==1&&$('#pane>.where')||lit(n)[0];if(!e)return;const r=e.getBoundingClientRect(),end=(n==1&&lit(1)[0]||e).getBoundingClientRect().bottom;if(!r.width)return;
 if(n==1&&here=='explained'&&wide()){$('#pane').scrollTop=0;return}
 const p=here=='explained'&&wide()&&e.id!='stage'?$('#pane').getBoundingClientRect():{top:0,bottom:innerHeight};
 if(r.top<p.top||end>p.bottom)e.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function show(n){cur=n;paint();reveal(n)}
function move(d){if(d<0)return cur>1&&show(cur-1);if(R.stop?.(cur))return;if(cur<R.n)return show(cur+1);if(R.again?.())return show(3);$(R.go)?.click()}
/* a new chapter starts with part 1 */
function sync(){if(paused)return;if(location.hash!==key){key=location.hash;show(1)}else paint()}
/* a click or tab into another part moves the frame there */
const enter=e=>{if(paused||!cur||!e.target.closest)return;const u=R.units.find(u=>e.target.closest(u[0]));if(u&&!u[1].includes(cur)){cur=u[1][0];paint()}};
if(inSite){
document.addEventListener('pointerdown',enter,true);document.addEventListener('focusin',enter);
for(const t of['click','input','change'])document.addEventListener(t,e=>{const run=t=='click'&&e.target.closest?.('#run:not(:disabled)');setTimeout(()=>{if(paused)return;if(run){cur=6;paint();if(!won())reveal(6)}else sync()},0)});
const rs=history.replaceState;history.replaceState=function(){rs.apply(this,arguments);setTimeout(sync,0)};
addEventListener('hashchange',()=>setTimeout(sync,0));
addEventListener('message',e=>{if(e.source===parent&&e.data?.step1)move(e.data.step1)});
self.GUIDE={pause(v){paused=v;if(v){delete document.body.dataset.g;tell()}else paint()}};
setTimeout(sync,0)}
}
