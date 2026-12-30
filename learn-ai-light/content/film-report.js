/* Animation of the third request: an agent queries a database, corrects itself and builds slides.
   All figures are made up. window.REPORT is shared with use-report.js, so that every number exists only once:
   count({who,since,what}) counts the made-up entries on the watch list. */
{
/* [clients, entries of each, only in December 2025, really on the list (0 = only a note)]. The twelve months run from December 2025 to November 2026. */
const GR=[[225,1,0,1],[41,2,0,1],[25,3,0,1],[5,4,0,1],[15,1,1,1],[7,2,1,1],[120,1,0,0],[42,2,0,0],[13,3,0,0],[11,1,1,0],[3,2,1,0]];
const count=({who='clients',since='12',what='full'}={})=>GR.reduce((s,[n,k,dec,full])=>(what=='full'&&!full||since=='jan'&&dec)?s:s+n*(who=='clients'?1:k),0);
const LOANS=4240,N=count(),PAY=count({who:'entries'}),WHY=[['Short of cash',201],['Falling sales',74],['Other reasons',43]];
const pct=(n,d=N,k=0)=>(n/d*100).toFixed(k)+'%';

const rnd=s=>()=>{s=s*1664525+1013904223>>>0;return s/4294967296};
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
window.REPORT={GR,LOANS,N,PAY,WHY,count,pct,rnd};

/* ---------- the dots: one for each entry ---------- */
const shuffle=(a,s)=>{const q=rnd(s);for(let i=a.length-1;i>0;i--){const j=q()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const SIZES=shuffle(GR.filter(r=>r[3]).flatMap(([n,k])=>Array(n).fill(k)),5),KIND=shuffle(WHY.flatMap(([,n],i)=>Array(n).fill(i)),9);
const nth=[0,0,0],PLACE=KIND.map(k=>nth[k]++);/* place inside the bar */
const DOTS=[];SIZES.forEach((k,i)=>{for(let j=0;j<k;j++)DOTS.push([i,j])});const FIRST=[];DOTS.forEach(([i,j],n)=>{if(!j)FIRST[i]=n});

const CALL=[["SELECT COUNT(client_id)","FROM watch_list","WHERE watched = 'yes' AND …"],["SELECT COUNT(client_id)","FROM watch_list","WHERE kind = 'watch' AND …"]];
const TOOLS=['Client database','Risk report','Slide builder'];
/* the log: step, point in the step, kind, text */
const LOG=[[0,.75,'Task','slides, read only'],[1,.75,'Call','ask the database'],[2,.72,'Error','no column “watched”'],[3,.7,'Call','ask again, corrected'],[4,.7,'Result',`${PAY}`],[5,.55,'Doubt',`Risk says ${N}`],[6,.3,'Reason','listed several times'],[6,.8,'Result',`${N} clients`],[7,.75,'Call','draw the chart'],[8,.2,'Call','build the slides'],[8,.55,'Result','five slides'],[8,.8,'Waits','for your yes']];
const log=(g,k,p)=>{const C=g.col,t=g.tall,on=LOG.map(e=>k>e[0]?1:k<e[0]?0:g.seg(p,e[1]-.06,e[1]+.04)),n=on.reduce((a,b)=>a+b,0),col={Task:C.ink,Call:C.teal,Result:C.ink,Error:C.amber,Doubt:C.amber,Reason:C.teal,Waits:C.amber};
 const row=(e,x,y,z,tw)=>{g.box(x,y+1,tw,z*1.42,{fill:col[e[2]],r:5});g.text(e[2],x+tw/2,y+z*.12+1,{size:z,weight:700,color:e[2]=='Task'||e[2]=='Result'?C.bg:C.ong,align:'center',lh:1.2});g.text(e[3],x+tw+8,y+z*.12+1,{size:z,weight:600,lh:1.2})};
 if(t){g.box(8,320,344,74,{fill:C.card,stroke:C.line,r:10});const c=g.c;c.save();c.beginPath();c.rect(8,325.5,344,66);c.clip();if(n<=0)g.text('The log is still empty.',20,328,{size:13,color:C.soft});LOG.forEach((e,i)=>g.alpha(on[i],()=>row(e,18,326+(i-Math.max(0,n-3))*22,13,54)));c.restore();return}
 g.box(690,14,256,402,{fill:C.card,stroke:C.line,r:14,shadow:true});g.text('The log',706,24,{size:18,weight:800});if(n<=0)g.text('Nothing yet. Every step will be written down here.',706,60,{size:15,color:C.soft,max:220});
 LOG.forEach((e,i)=>g.alpha(on[i],()=>row(e,704,55+i*29.5,15,64)))};

/* ---------- the loop between model and tools ---------- */
const GEO=t=>t?{m:[8,112,106,84],p:[126,124,90,60],t:[228,108,124,32,38],top:46,bot:268,w:232,cx:180}:{m:[20,150,170,120],p:[238,170,180,96],t:[482,148,166,46,56],top:72,bot:358,w:300,cx:326};
const loop=(g,{tool=-1,model=0,prog=0,tools=1,lane=0,progOn=1}={})=>{const C=g.col,t=g.tall,q=GEO(t),c=g.c,mx=q.m[0]+q.m[2]/2,tx=q.t[0]+q.t[2]/2,r=t?14:22,ty=q.t[1]+2*q.t[4]+q.t[3];
 g.alpha(tools,()=>{for(const[pts,a]of[[[[mx,q.m[1]],[mx,q.top],[tx,q.top],[tx,q.t[1]-4]],lane==1],[[[tx,ty],[tx,q.bot],[mx,q.bot],[mx,q.m[1]+q.m[3]+5]],lane==2]]){c.beginPath();c.moveTo(...pts[0]);c.arcTo(...pts[1],...pts[2],r);c.arcTo(...pts[2],...pts[3],r);c.lineTo(...pts[3]);c.strokeStyle=a?C.amber:C.soft;c.lineWidth=t?3:4;c.globalAlpha*=a?1:.45;c.stroke();const e=pts[3],d=e[1]>pts[2][1]?1:-1;c.beginPath();c.moveTo(e[0],e[1]+d*2);c.lineTo(e[0]-7,e[1]-d*10);c.lineTo(e[0]+7,e[1]-d*10);c.fillStyle=a?C.amber:C.soft;c.fill();c.globalAlpha=tools}
  TOOLS.forEach((n,i)=>{const y=q.t[1]+i*q.t[4],on=i==tool;g.box(q.t[0],y,q.t[2],q.t[3],{fill:on?C.amber:C.card,stroke:on?C.amber:C.line,r:9});g.text(n,tx,y+(q.t[3]-(t?17:22))/2,{size:t?13:17,weight:700,color:on?C.ong:C.ink,align:'center'})})});
 g.machine('Language model',...q.m,model);if(model<.02)g.box(...q.m,{stroke:C.teal,r:16});
 g.alpha(tools*progOn,()=>{g.box(...q.p,{fill:C.card,stroke:prog>.02?C.amber:C.teal,lw:prog>.02?4:2,r:12});const y=q.p[1]+(t?9:15);g.text(t?'Program':'A program',q.p[0]+q.p[2]/2,y,{size:t?14:18,weight:800,align:'center'});g.text(t?'runs it':'carries out the notes',q.p[0]+q.p[2]/2,y+(t?21:28),{size:t?13:15,color:C.soft,align:'center'})})};
/* a note on its way: u 0 at the model, .5 in the middle of the lane, 1 at the tools (the lower lane runs back) */
const ride=(g,low,u,h,f)=>{const q=GEO(g.tall),mx=q.m[0]+q.m[2]/2,tx=q.t[0]+q.t[2]/2,ly=low?q.bot:q.top,ey=low?q.m[1]+q.m[3]:q.m[1],e2=low?q.t[1]+2*q.t[4]+q.t[3]:q.t[1],e=u<.5?1-u*2:u*2-1,s=1-.82*e,X=u<.5?g.lerp(q.cx,mx,e):g.lerp(q.cx,tx,e),Y=ly+(u<.5?ey-ly:e2-ly)*e*e*.8;g.alpha(cl((1-e)*6),()=>g.at(X,Y,s,()=>{g.c.translate(-q.w/2,-h/2);f(q.w,h)}))};
const hCall=t=>t?82:106;
const call=(g,k,n,mark)=>(w,h)=>{const C=g.col,t=g.tall,z=t?13:16,x=t?10:16,all=CALL[k].join('').length;g.box(0,0,w,h,{fill:C.card,stroke:C.teal,lw:3,shadow:true});g.text('Tool: client database',x,t?6:10,{size:z,weight:800,color:C.teal});let left=n*all;CALL[k].forEach((l,i)=>{const s=l.slice(0,Math.max(0,Math.ceil(left))),y=(t?25:36)+i*z*1.35;left-=l.length;if(mark&&i==2&&s.length>6)g.box(x+g.width('WHERE ',z,600,true)-3,y-1,g.width(s.slice(6),z,600,true)+6,z*1.35,{fill:C.amber,r:4});g.text(s,x,y,{size:z,weight:600,mono:true,color:C.ink});if(mark&&i==2&&s.length>6)g.text(s.slice(6),x+g.width('WHERE ',z,600,true),y,{size:z,weight:600,mono:true,color:C.ong})})};
const err=g=>(w,h)=>{const C=g.col,t=g.tall;g.box(0,0,w,h,{fill:C.amber,shadow:true});g.text('Error',t?12:18,t?8:12,{size:t?14:18,weight:800,color:C.ong});g.text('There is no column called “watched”.',t?12:18,t?28:40,{size:t?13.5:16.5,weight:600,color:C.ong,max:w-24,lh:1.25})};
const big=g=>(w,h)=>{const C=g.col,t=g.tall;g.box(0,0,w,h,{fill:C.card,stroke:C.ink,lw:3,shadow:true});g.text(PAY,t?14:22,t?9:12,{size:t?42:56,weight:800});g.text(t?'entries on the list':'entries on the list found',t?108:140,t?18:26,{size:t?14:18,weight:600,color:C.soft,max:t?110:160})};

const slot=(g,i)=>g.tall?[[8,8],[126,8],[244,8],[67,96],[185,96]][i].concat(108,78):[[20,20],[232,20],[444,20],[126,162],[338,162]][i].concat(204,128);
/* one slide. Text only where there is room for it */
const slide=(g,i,[x,y,w,h],o={})=>{const C=g.col,t=g.tall,z=t?13:15;g.box(x,y,w,h,{fill:C.paper,r:6,shadow:true});const T=(s,X,Y,q)=>g.text(s,x+X,y+Y,{color:C.onpaper,...q}),bars=(a,X,Y,H,c)=>a.forEach((n,j)=>g.box(x+X,y+Y+j*H*1.5,n*(w-X*2),H,{fill:c?'#0b6a73':'#13242e55',r:3}));
 if(i==0){g.box(x+4,y+4,w-8,h-8,{fill:'#11303c',r:4});g.box(x+(t?12:16),y+(t?12:20),t?26:40,5,{fill:'#f2a541',r:2});T('The watch list',t?12:16,t?24:36,{size:t?14:21,weight:800,color:C.onnight,max:w-(t?18:28),lh:1.2});if(!t)T('December to November',16,92,{size:14,color:'#bcd2d8'})}
 if(i==1){T(N,w/2,h*.1,{size:t?28:44,weight:800,align:'center'});T(t?pct(N,LOANS,1):`${pct(N,LOANS,1)} of our clients`,w/2,h*(t?.58:.66),{size:z+1,weight:600,align:'center'})}
 if(i==2){T('Reasons',t?10:14,t?6:10,{size:z,weight:800});bars(WHY.map(r=>r[1]/WHY[0][1]),t?10:14,t?29:40,t?9:16,1)}
 if(i==3){T(t?'Method':'How we counted',t?10:14,t?6:10,{size:z,weight:800});if(t)bars([.9,.7,.8],10,31,7);else['Each client once','December to November','Source: client database'].forEach((s,j)=>T(s,14,38+j*24,{size:15}))}
 if(i==4){T(t?'Questions':'To discuss',t?10:14,t?6:10,{size:z,weight:800});if(t)bars([.8,.9,.5],10,31,7);else['Call them earlier?','Look at cash plans?','Count again in spring?'].forEach((s,j)=>T(s,14,38+j*24,{size:15}))}};
const mix=(g,a,b,t)=>a.map((v,i)=>g.lerp(v,b[i],t));

window.FILMS.report={title:'An agent builds your slides',poster:8,intro:'From one request to five slides, with one mistake on the way.',
voice:[5.4,6.38,5.35,6.56,6.25,6.49,6.32,5.92,5.36],
steps:[
{t:'Your task',say:'A question, a period, a form and a limit. All of it goes to a language model.',d:5},
{t:'The model writes a note',say:'It can’t open a database itself. It can only write, so it writes down which tool it needs and what for.',d:6.5},
{t:'A program carries it out',say:'An ordinary program takes the note to the database. This time, an error message comes back.',d:7},
{t:'The agent corrects itself',say:'The message is text, so the model can read it. The column has another name. So the agent writes a better note.',d:6.5},
{t:'A number comes back',say:'431. No error this time. An agent in a hurry would stop here and build the slides.',d:5.5},
{t:'Does it fit?',say:'The agent opens the monthly report of Risk. It says 318. Both can’t be the answer.',d:6},
{t:'The reason',say:'Each review adds a new entry, so some clients were counted several times. Now each client counts once.',d:8},
{t:'A chart grows',say:'The 318 clients line up by the reason for their entry. Now you see which reason came up most often.',d:7},
{t:'You have the last word',say:'Five slides are ready. You open them and check them. Only your yes sends them to Robin.',d:8}],
draw(g,k,p){const C=g.col,t=g.tall,q=GEO(t),hc=hCall(t),hr=t?70:84,pulse=(a,b)=>p>a&&p<b?.55+.45*Math.sin(p*50):0;
 if(k<5)(()=>{
  const TASK='How many clients were on the watch list in the last twelve months, and why? Five slides. Read only, send nothing.';
  const task=(e,a)=>{const w=t?344:440,h=t?94:124,x0=t?8:20,y0=t?4:14,mx=q.m[0]+q.m[2]/2,my=q.m[1]+q.m[3]/2,s=1-.85*e;g.alpha(a,()=>g.at(g.lerp(x0,mx-w*.075,e),g.lerp(y0,my-h*.075,e)-(1-Math.min(1,a))*40,s,()=>{g.box(0,0,w,h,{fill:C.night,stroke:C.teal,shadow:true,r:14});g.text('Your task',t?12:18,t?7:11,{size:t?13:15,color:'#bcd2d8',weight:700});g.text(TASK,t?12:18,t?26:34,{size:t?14.5:19,weight:600,color:C.onnight,max:w-(t?20:34),lh:1.3})}))};
  if(k==0){loop(g,{tools:g.seg(p,.65,.95)*.45,model:pulse(.5,.9)});task(0,g.seg(p,0,.25));return}
  if(k==1){if(p<.2)task(g.seg(p,0,.2),1-g.seg(p,.14,.2));loop(g,{tools:g.lerp(.45,1,g.seg(p,.2,.5)),model:pulse(.2,.8),lane:p>.3?1:0});if(p>.24)ride(g,0,.5*g.seg(p,.24,.42),hc,call(g,0,g.clamp((p-.36)/.4)));return}
  if(k==2){const u=g.seg(p,.16,.4),b=g.seg(p,.5,.72);loop(g,{prog:pulse(.02,.6),tool:p>.36?0:-1,lane:p<.45?1:2});g.alpha(p>.4?.4*g.seg(p,.8,.95):1,()=>ride(g,0,p>.4?.5:.5+u*.5,hc,call(g,0,1)));if(p>.5)ride(g,1,1-b*.5,hr,err(g));return}
  if(k==3){const a=g.seg(p,.12,.32);loop(g,{model:pulse(.28,.8),lane:p<.32?2:1,prog:0});if(a<1)ride(g,1,.5-a*.5,hr,err(g));if(p<.3)g.alpha(.4*(1-g.seg(p,0,.25)),()=>ride(g,0,.5,hc,call(g,0,1)));if(p>.36)ride(g,0,.5*g.seg(p,.36,.52),hc,call(g,1,g.clamp((p-.46)/.32),1));return}
  const u=g.seg(p,.06,.32),b=g.seg(p,.46,.7);loop(g,{prog:pulse(.02,.55),tool:p>.28?0:-1,lane:p<.4?1:2});g.alpha(p>.32?.4*g.seg(p,.8,.95):1,()=>ride(g,0,p>.32?.5:.5+u*.5,hc,call(g,1,1,1)));if(p>.46)ride(g,1,1-b*.5,hr,big(g))})();
 else if(k<8||k==8&&p<.2){
  /* the dots */
  const cell=t?10:17,col=t?34:35,gx=t?10:34,gy=t?100:158,at=n=>[gx+(n%col)*cell,gy+(n/col|0)*cell],z=cell*.72;
  const bc=t?7.4:10,bx=t?14:204,by=j=>t?58+j*88:92+j*98,bar=(kd,n)=>[bx+(n/5|0)*bc,by(kd)+(n%5)*bc];
  const leave=k==5?1-g.seg(p,0,.12):0;if(leave)g.alpha(leave,()=>loop(g,{tool:0,lane:2}));
  const head=k==5?g.seg(p,.02,.25):k==6?1:k==7?1-g.seg(p,0,.18):0;
  if(k==5&&p<.3){const e=g.seg(p,0,.2),bw=q.w,x=g.lerp(q.cx-bw/2,t?8:20,e),y=g.lerp(q.bot-hr/2,t?4:10,e);g.alpha(1-g.seg(p,.18,.3),()=>g.at(x,y,1,()=>big(g)(bw,hr)))}
  const cnt=k==5?PAY:k>6?N:Math.round(PAY-(PAY-N)*g.seg(p,.42,.72)),same=k==6&&p>.72||k>6;
  g.alpha(k==5?g.seg(p,.18,.3):head,()=>{g.text(cnt,t?14:34,t?6:10,{size:t?44:64,weight:800,color:same?C.teal:C.ink});g.text(k==6&&p>.6||k>6?'clients in the database':'found in the database',t?14:34,t?64:98,{size:t?13:17,color:C.soft,weight:600})});
  g.alpha(k==5?g.seg(p,.4,.6):head,()=>{const w=t?146:250,x=t?206:396,y=t?8:14,off=k==5?(1-g.seg(p,.36,.6))*50:0;g.box(x+off,y,w,t?80:120,{fill:C.paper,r:5,shadow:true});g.text(t?'Risk':'Risk, monthly report',x+off+(t?12:18),y+(t?6:10),{size:t?13:16,weight:700,color:C.onpaper});g.text(N,x+off+(t?12:18),y+(t?20:30),{size:t?32:46,weight:800,color:C.onpaper,lh:1.2});g.text(t?'clients':'clients on the list',x+off+(t?12:18),y+(t?58:88),{size:t?13:15,color:C.onpaper})});
  g.alpha(k==5?g.seg(p,.68,.8):head,()=>g.text(same?'=':'≠',t?164:312,t?8:14,{size:t?36:60,weight:800,color:same?C.teal:C.amber,align:'center'}));
  const born=k==5?g.clamp((p-.1)/.35)*PAY:PAY,lit=k==6?g.seg(p,.06,.22):0,fly=k==6?g.seg(p,.42,.7):0,pack=k==6?g.seg(p,.74,.96):1,toBar=k==7?1:0,src=[q.cx,q.bot];
  const shrink=k==8?g.seg(p,0,.18):0,to=t?[10,222,150,88]:[24,268,224,140],sc=1-.64*shrink;
  const dots=()=>DOTS.forEach(([i,j],n)=>{if(j&&k>6)return;let[x,y]=at(n),a=1,c=C.teal,s=z;
   if(k==5){const e=g.seg(p,.04+n/PAY*.3,.16+n/PAY*.3);x=g.lerp(src[0],x,e);y=g.lerp(src[1],y,e);a=cl(e*4)}
   if(k==6){if(j){const o=at(FIRST[i]);x=g.lerp(x,o[0],fly);y=g.lerp(y,o[1],fly);if(fly>=1)return;c=lit>.5?C.amber:C.teal}else{const o=at(i);x=g.lerp(x,o[0],pack);y=g.lerp(y,o[1],pack)}}
   if(k>6){const e=k==7?g.seg(p,.08+PLACE[i]/201*.3,.38+PLACE[i]/201*.3):1,o=at(i),b=bar(KIND[i],PLACE[i]);x=g.lerp(o[0],b[0],e);y=g.lerp(o[1],b[1],e);s=g.lerp(z,bc*.8,e);if(KIND[i]==0&&e>.6)c=C.amber}
   g.c.globalAlpha=a;g.c.fillStyle=c;g.c.beginPath();g.c.roundRect(x,y,s,s,s*.3);g.c.fill();g.c.globalAlpha=1});
  if(k==8){g.alpha(1-g.seg(p,.12,.2),()=>g.at(to[0]*shrink,to[1]*shrink,sc,dots))}else dots();
  if(k==5)g.alpha(g.seg(p,.75,.9),()=>g.text(`${PAY-N} too many. Why?`,t?180:334,t?250:392,{size:t?16:20,weight:800,align:'center'}));
  if(k==6){g.alpha(g.seg(p,.08,.2)*(1-g.seg(p,.66,.76)),()=>t?g.text('Amber: another entry for a client who has already been counted.',14,244,{size:14.5,weight:600,max:332}):g.text('Amber: another entry for a client who has already been counted.',34,392,{size:17,weight:600}));
   g.alpha(g.seg(p,.8,.95),()=>{const s='COUNT(DISTINCT client_id)',zz=t?16:20,x=t?14:34,y=t?234:362;g.text(s,x,y,{size:zz,mono:true,weight:700});g.text('DISTINCT: each client only once',x,y+(t?26:32),{size:t?14:17,color:C.soft,weight:600})})}
  if(k==7||k==8){const a=k==7?g.seg(p,.5,.75):1-g.seg(p,0,.06);g.alpha(k==7?g.seg(p,.2,.35):a,()=>g.text(`Why ${N} clients were on the list`,t?14:34,t?8:24,{size:t?17:24,weight:800}));
   g.alpha(a,()=>{WHY.forEach(([n,v],j)=>{const y=by(j),end=bx+Math.ceil(v/5)*bc;if(t){g.text(`${n}, ${pct(v)}`,bx,y-20,{size:13.5,weight:600});g.text(v,end+6,y+7,{size:17,weight:800})}else{const L=g.lines(n,158,17,600).length;g.text(n,34,y+25-L*11,{size:17,weight:600,max:158});g.text(v,end+10,y+1,{size:21,weight:800});g.text(pct(v),end+10,y+27,{size:15,color:C.soft,weight:600})}});if(!t)g.text('One dot is one client.',204,392,{size:15,color:C.soft})})}}
 if(k==8){const from=t?[10,222,150,88]:[24,268,224,140];g.alpha(g.seg(p,.12,.2),()=>slide(g,2,mix(g,from,slot(g,2),g.seg(p,.2,.42))));
  [0,1,3,4].forEach((i,n)=>{const e=g.seg(p,.26+n*.07,.42+n*.07),s=slot(g,i);g.alpha(e*2,()=>slide(g,i,[s[0],s[1]+(1-e)*70,s[2],s[3]]))});
  /* the gate */
  const Y=t?212:326,H=t?58:66,W=t?96:166,X=t?[8,132,256]:[20,250,482],pill=(i,s,o)=>{g.box(X[i],Y,W,H,o);const z=t?14:18;g.text(s,X[i]+W/2,Y+(H-z*1.3)/2,{size:z,weight:800,align:'center',color:o.c})};
  g.alpha(g.seg(p,.58,.68),()=>pill(0,'You look',{fill:C.night,stroke:C.teal,c:C.onnight,r:12}));g.alpha(g.seg(p,.68,.76),()=>{g.arrow(X[0]+W+5,Y+H/2,X[1]-6,Y+H/2,{color:C.amber,lw:4});pill(1,'Your yes',{fill:C.amber,c:C.ong,r:12})});g.alpha(g.seg(p,.78,.88),()=>{g.arrow(X[1]+W+5,Y+H/2,X[2]-6,Y+H/2,{color:C.soft,lw:4,dash:[5,8]});pill(2,'Robin',{fill:C.card,stroke:C.line,c:C.ink,r:12})});
  g.alpha(g.seg(p,.88,.97),()=>g.text('Nothing is sent before that.',t?180:334,t?282:398,{size:t?13.5:15,color:C.soft,weight:600,align:'center'}))}
 log(g,k,p)}};

}
