/* Guided tour of one route: a spotlight on the page part that comes next, with a short card beside it.
   Loaded by the start page and by each route. Runs by itself the first time a route is opened,
   and again when the learner asks for it. The page stays usable while it runs. */
{
const inSite=parent!==self,here=document.currentScript?.dataset.route||'home',wide=()=>innerWidth>900;
const SWITCH=['','Another view, any time','The bar at the bottom opens the same idea in another route. The way back takes you exactly to where you left off.'];
const T={
home:[['.routes','Three ways into the same subject','Intuition builds on everyday problems. Explained shows the machinery in 3D. The Simulator gives you broken AI systems to fix.'],
['.pr','Then practise on a whole system','The AI risk lab is longer than a simulator incident. You check a bank’s AI agent from the first test to the signed finding.'],
['.lv','Not sure? Answer three questions','They suggest a route for you. Nothing is marked.'],
['#pt','Short on time? Take a path','Eight to ten topics in a good order. A bar at the top then shows where you are and takes you to the next topic. Below the paths you find all 30 topics.'],
['#bar','Always at the top','Learn AI brings you back to this page. The first three tabs are for learning, and each continues where you left it. Behind the first line you test yourself with study cards and a quiz, and behind the second you practise in the AI risk lab.']],
intuition:[['#intro','1. Read the situation first',()=>`Every chapter starts with a small everyday problem. It is always ${innerWidth>820?'here, at the top right':'at the top'}.`],
['#stage','2. Then have a go',()=>`This is where you try things out. You can’t break anything, and wrong guesses teach the most.`],
['#after','3. See what you noticed','After you have tried it, the idea behind it appears here, together with its technical term and the button to the next chapter.'],
['#rail','Chapters are short','Take them in order, or jump back to one you liked. The last chapter sums up the terms.'],SWITCH],
explained:[['#pane .lede','1. Start with the text',()=>`Read these lines before you look at the 3D model. They tell you what this step is about.`],
['#stage','2. Then look at the 3D model','The bright parts are the ones that this step is about. Drag to turn it, scroll or pinch to zoom.'],
['#pane .try','3. Now try something','Press the buttons and move the sliders in this box. You can’t break anything.'],
['#pane .why','4. Find out why','The explanation is easier once you have tried it. “Go deeper” is optional.'],
['#rail','Go on step by step',()=>`The steps of this topic are ${wide()?'on the left':'in this row'}. The other topics are in the two rows at the top.`],SWITCH],
simulator:[['#brief','1. Read what went wrong','You take over an AI system that is failing. This is all that you know at the start.'],
['#dials','2. Look at the dials','Your goal is to bring every needle into the teal part.'],
['#insts','3. Open the instruments','They show what is really happening. Each one costs time, so choose with care.'],
['#side','4. Name the cause, then fix it','Choose a cause, and the controls below it unlock. Change something, run it, and watch the dials.'],SWITCH]};
const KEY='learn-ai-tour',seen=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return{}}};
let i=-1,spot,card,timer,back;
const hl=v=>inSite&&parent.postMessage({hl:v},'*');
const css=`.tr-spot{position:fixed;z-index:9998;pointer-events:none;border-radius:14px;box-shadow:0 0 0 4px #f2a541,0 0 0 300vmax #08151ccc;transition:left .25s,top .25s,width .25s,height .25s}
.tr-spot.none{box-shadow:0 0 0 300vmax #08151ccc}
.tr-card{position:fixed;z-index:9999;width:min(350px,calc(100vw - 24px));background:#fbfbf2;color:#13242e;border-radius:16px;padding:18px 20px 14px;font:17px/1.45 Overpass,system-ui,sans-serif;box-shadow:0 16px 40px #0008;color-scheme:light}
.tr-card h2{font-size:21px;line-height:1.2;font-weight:800;margin:0 0 6px;color:inherit}.tr-card p{margin:0 0 14px;color:inherit}.tr-card div{display:flex;gap:8px;align-items:center}
.tr-card span{margin-right:auto;font-size:14px;color:#4a5a63}
.tr-card button{font:inherit;font-weight:600;border-radius:10px;border:1px solid #13242e40;background:none;color:#13242e;min-height:44px;padding:8px 14px;cursor:pointer}.tr-card .go{background:#13242e;color:#fbfbf2;border-color:#13242e}
.tr-card button:focus-visible{outline:3px solid #a85a06;outline-offset:2px}
@media(prefers-reduced-motion:reduce){.tr-spot{transition:none}}`;
function place(){const s=T[here][i],W=innerWidth,H=innerHeight,cw=card.offsetWidth,ch=card.offsetHeight,e=s[0]?document.querySelector(s[0]):null;let r=e?.getBoundingClientRect();
 if(!r||!r.width){spot.className='tr-spot none';spot.style.cssText=`left:${W/2}px;top:${H+20}px;width:0;height:0`;card.style.left=(W-cw)/2+'px';card.style.top=Math.max(12,H-ch-24)+'px';return}
 const x0=Math.max(6,r.left-6),y0=Math.max(6,r.top-6),x1=Math.min(W-6,r.right+6),y1=Math.min(H-6,r.bottom+6);
 spot.className='tr-spot';spot.style.cssText=`left:${x0}px;top:${y0}px;width:${Math.max(0,x1-x0)}px;height:${Math.max(0,y1-y0)}px`;
 const cy=Math.max(12,Math.min(H-ch-12,y0)),cx=Math.max(12,Math.min(W-cw-12,x0));let x,y;
 if(x1+cw+28<W){x=x1+16;y=cy}else if(x0-cw-28>0){x=x0-cw-16;y=cy}else if(y1+ch+28<H){x=cx;y=y1+16}else if(y0-ch-28>0){x=cx;y=y0-ch-16}else{x=(W-cw)/2;y=H-ch-12}
 card.style.left=x+'px';card.style.top=y+'px'}
function show(n){const a=T[here];if(n<0||n>=a.length)return end();i=n;const s=a[i],last=i==a.length-1,e=s[0]?document.querySelector(s[0]):null;
 if(e){const r=e.getBoundingClientRect(),h=innerHeight,room=wide()?0:card.offsetHeight||230;
  /* small parts go near the top so that the card fits below them */
  if(r.top<0||r.bottom+(r.height<h*.6?room:0)>h)e.scrollIntoView({block:'start'});if(here!='home'||r.top<70)scrollBy(0,-14)}
 card.innerHTML=`<h2 id="tr-h">${s[1]}</h2><p>${typeof s[2]=='function'?s[2]():s[2]}</p><div><span>${i+1} of ${a.length}</span>${i?'<button data-t="-1">Back</button>':'<button data-t="x">Skip</button>'}<button class="go" data-t="1">${last?'Got it':'Next'}</button></div>`;
 hl(s[0]?0:1);place();card.querySelector('.go').focus({preventScroll:true})}
function start(){if(i>=0)return show(0);self.GUIDE?.pause(1);try{localStorage.setItem(KEY,JSON.stringify({...seen(),[here]:1}))}catch{}
 back=document.activeElement;document.head.insertAdjacentHTML('beforeend',`<style id="tr-css">${css}</style>`);
 spot=document.createElement('div');card=document.createElement('div');spot.className='tr-spot none';card.className='tr-card';card.setAttribute('role','dialog');card.setAttribute('aria-labelledby','tr-h');
 card.onclick=e=>{e.stopPropagation();const b=e.target.closest('button');if(b)b.dataset.t=='x'?end():show(i+ +b.dataset.t)};
 document.body.append(spot,card);timer=setInterval(place,120);show(0)}
function end(){if(i<0)return;i=-1;clearInterval(timer);spot.remove();card.remove();document.getElementById('tr-css')?.remove();hl(0);self.GUIDE?.pause(0);
 document.querySelectorAll('#pane').forEach(e=>e.scrollTop=0);scrollTo(0,0);back?.focus?.({preventScroll:true})}
addEventListener('keydown',e=>{if(e.key=='Escape')end()});
addEventListener('message',e=>{if(inSite&&e.source===parent&&e.data?.tour)start()});
self.TOUR=start;
/* "/" or Ctrl+K opens the search, which belongs to the start page around this route */
if(inSite&&here!='home')addEventListener('keydown',e=>{if(e.key=='/'&&!e.target.closest?.('input,textarea,select')||e.key=='k'&&(e.ctrlKey||e.metaKey)){e.preventDefault();parent.postMessage({find:1},'*')}});
/* first visit: wait until the page has drawn itself. With the reading guide on the page, the tour only runs when asked for. */
if(!self.GUIDE&&inSite&&here!='home'&&!seen()[here])setTimeout(start,900);
}
