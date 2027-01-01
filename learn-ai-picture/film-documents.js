/* Animation: how an assistant finds the right passages (search by meaning). Texts, numbers and directions are made up.
   Changed for this app: the request and the third passage (the email is not among the closest three, only the loop finds it). Captions and recordings are unchanged.
   window.PASSAGES: [document, text, x, y, short name]. x and y are places around the question (60,30);
   dir() turns them into directions, so that the angle between two arrows follows from the distance: 1.6 degrees per unit. */
{
const N26='Watch list policy 2026',N24='Watch list policy 2024';
const P=[[N26,'A client goes on the list if the credit line is fully used for 30 days.',53,21,'criterion'],[N26,'The client then has 14 days to hand in a cash plan.',50,38,'deadline'],[N24,'A client goes on the list if the credit line is fully used for 60 days.',67.5,20,'old criterion'],[N24,'The client then has 28 days to hand in a cash plan.',64,43,'old deadline'],['Page for the branches','What do I do if one of my clients is short of money?',82,19,'short of money'],['Email from Risk','Until the end of 2027, we don’t flag companies whose overdraft paid for a signed order.',85,46,'signed orders'],['Minutes of the board','The directors discuss stricter rules for clients in difficulty.',38,27,'stricter rules'],[N26,'The list is reviewed every quarter.',44,22,'review'],['Home loans, price list','Fixed rates for private clients from January.',20,38,'home loans'],['Lunch menu','Today: pumpkin soup.',14,66,'soup'],['Travel rules','Book train tickets at least a week ahead.',42,68,'train'],['IT help','How to reset your password.',74,68,'password']];
const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const Q=nrm([.35,.62,.62]),R=nrm(cross([0,1,0],Q)),U=cross(Q,R),RAD=1.6*Math.PI/180;
const deg=i=>Math.hypot(P[i][2]-60,P[i][3]-30)*1.6,sim=i=>Math.cos(deg(i)*Math.PI/180);
const dir=i=>{const x=P[i][2]-60,y=30-P[i][3],l=Math.hypot(x,y),a=l*RAD;return Q.map((q,k)=>q*Math.cos(a)+(x/l*R[k]+y/l*U[k])*Math.sin(a))};
window.PASSAGES={P,Q,dir,sim,deg,rank:P.map((_,i)=>i).sort((a,b)=>deg(a)-deg(b)),
 /* arrows in 3D. o: items, len(i) 0..1, hot(i) 0..1, name(i), q 0..1, yaw, label size. Returns the tips on the screen */
 arrows(g,cx,cy,s,o){const pr=g.cam(cx,cy,s,o.yaw??-.35,o.pitch??.22),O=pr([0,0,0]),tips={};const C=g.col;
  g.alpha(.55,()=>{for(const a of[[1,0,0],[0,1,0],[0,0,1]]){const e=pr(a.map(x=>x*1.12));g.arrow(O[0],O[1],e[0],e[1],{color:C.line,lw:2,head:8})}});
  const all=o.items.map(i=>({i,v:dir(i)})).concat(o.q?[{i:-1,v:Q}]:[]).map(x=>({...x,z:pr(x.v)[2]})).sort((a,b)=>a.z-b.z);
  const labels=[];
  for(const x of all){const l=x.i<0?o.q:o.len?o.len(x.i):1;if(l<=0)continue;const e=pr(x.v.map(t=>t*l)),h=x.i<0?1:o.hot?.(x.i)??0,dim=x.i<0?1:o.dim?.(x.i)??1;tips[x.i]=e;
   g.alpha(dim,()=>g.arrow(O[0],O[1],e[0],e[1],{color:x.i<0?C.ink:h>.5?C.amber:C.teal,lw:x.i<0?5:3+h*2,head:x.i<0?16:12}));
   const n=x.i<0?o.qname||'your question':o.name?.(x.i)??P[x.i][4];if(!n)continue;const z=o.size||(g.tall?13:16),w=g.width(n,z,600)+10,right=e[0]>=O[0]-6;labels.push({i:x.i,n,z,w,h,a:dim*g.clamp(l*3-2),x:g.clamp(right?e[0]+6:e[0]-w-6,2,g.W-w-2),y:e[1]-z*.8})}
  /* names never cover each other: the more important one stays, the other one moves up or down */
  const put=[];labels.sort((a,b)=>(a.i<0?-2:-a.h)-(b.i<0?-2:-b.h)||a.y-b.y);for(const q of labels){const H=q.z*1.6+1,y0=q.y;for(const d of[0,1,-1,2,-2,3,-3,4,-4,5,-5,6,-6]){q.y=g.clamp(y0+d*H*.5,1,g.H-H);if(!put.some(r=>Math.abs(r.y-q.y)<H&&q.x<r.x+r.w+2&&r.x<q.x+q.w+2))break}put.push(q);tips[q.i].box=[q.x,q.y,q.w,H];
   g.alpha(q.h>.5||q.i<0?q.a:Math.min(1,q.a*1.6),()=>g.box(q.x,q.y,q.w,q.z*1.6,{fill:q.i<0?C.ink:q.h>.5?C.amber:C.bg,r:5}));g.alpha(q.a,()=>{g.text(q.n,q.x+5,q.y+q.z*.15,{size:q.z,weight:600,color:q.i<0?C.bg:q.h>.5?C.ong:C.ink})})}
  return{tips,O,pr}}};
const S=[0,1,7,5,8,9,10,11],TOP=[0,1,7],PAGES=[['Watch list policy',[0,1,7]],['Email from Risk',[5]],['Price list',[8]],['Newsletter',[9,10,11]]];
const SH={0:'On the list: credit line fully used for 30 days.',1:'Then 14 days to hand in a cash plan.',7:'The list is reviewed every quarter.',5:'No flag for signed orders until the end of 2027.',8:'Fixed rates for home loans from January.',9:'Today: pumpkin soup.',10:'Book train tickets a week ahead.',11:'How to reset your password.'};
const TK=['On',' the',' list',':',' credit',' line',' fully',' used',' for',' 30',' days','.'],QT=['When',' does',' a',' client',' go',' on',' the',' watch',' list','?'];
const NUM=['0.21','−0.68','0.05','0.44','−0.12','…'],QN=['0.24','−0.61','0.09','0.39','−0.17','…'];
/* where things are, for both drawing areas */
const pageAt=(g,j)=>g.tall?[14+(j%2)*170,8+(j>1?200:0),162,186]:[28+j*232,34,208,340];
const stripAt=(g,i)=>{const j=PAGES.findIndex(p=>p[1].includes(i)),n=PAGES[j][1].indexOf(i),[x,y,w]=pageAt(g,j);return g.tall?[x+8,y+29+n*53,w-16,51]:[x+12,y+52+n*88,w-24,78]};
const cardAt=(g,i)=>{const n=S.indexOf(i);return g.tall?[10+(n%2)*173,8+(n>>1)*97,167,86]:[28+(n%4)*232,60+(n>>2)*160,208,130]};
const strip=(g,i,[x,y,w,h],a=0,hot,big=0)=>{const C=g.col;g.box(x,y,w,h,{fill:C.paper,stroke:hot?C.amber:g.col.teal,lw:hot?4:1+a,r:4+a*8,shadow:a>.2});const z=(g.tall?13:16.5)*(1+big*(g.tall?.15:.45)),lh=g.tall?1.2:1.28,m=w-(g.tall?10:18)-(g.tall?0:big*w*.1),n=g.lines(SH[i],m,z,500).length;g.text(SH[i],x+(g.tall?6:10)+big*w*(g.tall?0:.06),y+g.lerp(g.tall?5:9,(h-n*z*lh)/2,a),{size:z,weight:500,color:C.onpaper,max:m,lh})};
const mix=(g,a,b,t)=>a.map((v,i)=>g.lerp(v,b[i],t));
const sheet=(g,j,a)=>{const[x,y,w,h]=pageAt(g,j);g.alpha(a,()=>{g.box(x,y,w,h,{fill:g.col.paper,r:4,shadow:true});g.text(PAGES[j][0],x+(g.tall?10:14),y+(g.tall?8:16),{size:g.tall?14:18,weight:800,color:g.col.onpaper})})};
const numbers=(g,a,x,y,show,color)=>{const z=g.tall?15:19;a.forEach((s,i)=>g.alpha(show-i,()=>g.text(s,x,y+i*z*1.35,{size:z,weight:600,mono:true,align:'right',color:color||g.col.ink})))};
const space=g=>g.tall?[158,250,140]:[345,238,178];

window.FILMS.documents={title:'How the search finds the right passages',poster:7,turn:true,intro:'From a page to an arrow, from your question to the answer.',
voice:[6.57,5.06,4.72,4.81,6.49,5.37,5.52,5.13,3.83,7.08],
steps:[
{t:'Your files',say:'A policy, an email, a price list, a newsletter. Every company has thousands of them.',d:4},
{t:'Cut into passages',say:'Each page is split into short passages, so that every piece says one thing.',d:4.5},
{t:'Words become tokens',say:'A model doesn’t read words. It reads small pieces, called tokens.',d:4.5},
{t:'Tokens become numbers',say:'An embedding model turns the passage into a long row of numbers that stands for its meaning.',d:5.5},
{t:'Numbers become an arrow',say:'You can draw the numbers as a direction. Passages with a similar meaning point in a similar direction.',d:7},
{t:'Your request',say:'Your question takes the same way: tokens, numbers, and an arrow of its own.',d:6},
{t:'The search',say:'Now the directions are compared. The smaller the angle to your question, the better the match.',d:8},
{t:'The three closest',say:'The search stops here. These three passages go on, and the soup stays where it is.',d:5},
{t:'Into the context',say:'The passages are placed next to your question, in one long text.',d:5},
{t:'The model writes',say:'Only now does the writing begin. The language model reads the text and writes the answer, with a number for each source.',d:7}],
draw(g,k,p){const C=g.col,t=g.tall,A=window.PASSAGES.arrows,[cx,cy,s]=space(g);
 if(k==0){PAGES.forEach((q,j)=>{const a=g.seg(p,j*.13,j*.13+.35);g.c.save();g.c.translate(0,(1-a)*60);sheet(g,j,a);q[1].forEach(i=>g.alpha(a,()=>{const r=stripAt(g,i);g.text(SH[i],r[0]+(t?6:10),r[1]+(t?5:9),{size:t?13:16.5,weight:500,color:C.onpaper,max:r[2]-(t?10:18),lh:t?1.2:1.28})}));g.c.restore()});return}
 if(k==1){const m=g.seg(p,.38,.85);PAGES.forEach((q,j)=>sheet(g,j,1-g.seg(p,.35,.6)));S.forEach((i,n)=>{const e=g.seg(p,.36+n*.02,.78+n*.02);g.alpha(g.seg(p,.05,.3),()=>strip(g,i,mix(g,stripAt(g,i),cardAt(g,i),e),e))});return}
 if(k==2){const e=g.seg(p,0,.3),to=t?[20,34,320,70]:[250,40,460,78];S.forEach(i=>{if(i)g.alpha(1-g.seg(p,0,.2),()=>strip(g,i,cardAt(g,i),1))});strip(g,0,mix(g,cardAt(g,0),to,e),1,e>.9,e);
  g.alpha(g.seg(p,.3,.4),()=>g.arrow(g.W/2,t?116:132,g.W/2,t?150:180,{color:C.amber,lw:4}));g.tokens(TK,t?20:110,t?168:204,{size:t?18:25,max:t?320:760,gap:t?6:8,show:g.clamp((p-.35)/.5)*TK.length});return}
 if(k==3){const a=g.seg(p,.1,.45),z=t?14:17;const mx=t?95:390,my=t?150:150,mw=t?170:180,mh=t?90:130;
  g.alpha(1-g.seg(p,.35,.5)*.45,()=>{const e=a*.18;g.c.save();t?g.c.translate(0,e*60):g.c.translate(e*20,0);g.tokens(TK,t?20:40,t?16:182,{size:z,max:t?320:290,gap:5});g.c.restore()});
  t?g.arrow(180,112,180,146,{color:C.amber,lw:4}):g.arrow(338,215,384,215,{color:C.amber,lw:4});g.machine('Embedding model',mx,my,mw,mh,Math.sin(g.clamp((p-.3)/.35)*Math.PI));
  g.alpha(g.seg(p,.5,.58),()=>t?g.arrow(180,244,180,272,{color:C.amber,lw:4}):g.arrow(576,215,622,215,{color:C.amber,lw:4}));
  if(t){const n=g.clamp((p-.55)/.3)*6;NUM.forEach((v,i)=>g.alpha(n-i,()=>{const x=14+(i%3)*113,y=282+(i/3|0)*44;g.box(x,y,106,36,{fill:C.card,stroke:C.line,r:6});g.text(v,x+53,y+8,{size:16,weight:600,mono:true,align:'center'})}))}else{g.alpha(g.seg(p,.5,.6),()=>g.box(640,118,130,196,{fill:C.card,stroke:C.line,r:12}));numbers(g,NUM,744,133,g.clamp((p-.55)/.3)*6);g.alpha(g.seg(p,.82,.92),()=>g.text('and hundreds more',790,205,{size:17,color:C.soft,max:120}))}return}
 if(k==4){const m=g.seg(p,0,.25);g.alpha(1-g.seg(p,.12,.3),()=>{t?0:numbers(g,NUM,g.lerp(744,cx,m),133+m*60,9)});
  g.alpha(g.seg(p,.08,.25),()=>A(g,cx,cy,s,{items:S,yaw:-.35-(1-p)*.5,len:i=>i==0?g.seg(p,.15,.4):g.seg(p,.38+S.indexOf(i)*.05,.55+S.indexOf(i)*.05),hot:i=>i==0?1-g.seg(p,.6,.7):0}));
  g.alpha(g.seg(p,.86,.96),()=>t?g.text('Three directions are drawn here. Real ones have hundreds.',12,8,{size:13.5,color:C.soft,max:336}):g.text('Three directions are drawn here. Real models use hundreds.',700,330,{size:16,color:C.soft,max:220}));return}
 if(k==5){A(g,cx,cy,s,{items:S,dim:()=>.4,q:g.seg(p,.62,.88)});const T=t?[12,8,336]:[690,30,250];
  g.alpha(g.seg(p,.02,.12),()=>g.text('Your question',T[0],T[1],{size:t?14:17,weight:800}));g.tokens(QT,T[0],T[1]+(t?20:28),{size:t?14:17,max:T[2],gap:4,show:g.clamp((p-.08)/.3)*QT.length,fill:C.night,color:C.onnight});
  if(!t){g.alpha(g.seg(p,.42,.5),()=>g.arrow(705,166,705,192,{color:C.amber,lw:4}));numbers(g,QN,768,204,g.clamp((p-.45)/.2)*6)}return}
 if(k==6){const n=g.clamp(p*1.12)*8,cur=Math.min(7,n|0),i0=S[cur],f=n-cur;const r=A(g,cx,cy,s,{items:S,q:1,hot:i=>i==i0&&n<8||n>=8&&TOP.includes(i)?1:0,dim:i=>i==i0||S.indexOf(i)<cur||n>=8?1:.4,yaw:-.35+Math.sin(p*3)*.12});
  if(n<8){const v=dir(i0),pts=[];for(let u=0;u<=1.001;u+=.1){const w=nrm(Q.map((q,j)=>q*(1-u)+v[j]*u));pts.push(r.pr(w.map(x=>x*.52)))}g.c.beginPath();pts.slice(0,Math.max(2,Math.ceil(g.clamp(f*2.2)*11))).forEach((e,j)=>j?g.c.lineTo(e[0],e[1]):g.c.moveTo(e[0],e[1]));g.c.strokeStyle=C.amber;g.c.lineWidth=5;g.c.stroke()}
  const X=t?0:716,done=S.slice(0,Math.min(8,cur+(f>.45?1:0)+(n>=8?1:0)));if(!t){g.text('Match',X,26,{size:17,weight:800});done.forEach((i,j)=>{const y=60+j*44,h=TOP.includes(i)&&n>=8;g.text(P[i][4],X,y,{size:16.5,weight:h?800:500});g.box(X+124,y+5,80,12,{fill:C.line,r:6});g.box(X+124,y+5,80*Math.max(.03,sim(i)),12,{fill:h?C.amber:C.teal,r:6})})}
  else if(n<8)g.text(`Angle to “${P[i0][4]}”: ${Math.round(deg(i0))}°`,12,10,{size:15,weight:700});else g.text('The three smallest angles win.',12,10,{size:15,weight:700});return}
 if(k==7){const m=g.seg(p,0,.5);A(g,g.lerp(cx,t?110:250,m),g.lerp(cy,t?232:350,m),g.lerp(s,t?190:300,m),{items:S,q:1,hot:i=>TOP.includes(i)?1:0,dim:i=>TOP.includes(i)?1:1-m*.86,name:i=>TOP.includes(i)?P[i][4]:m>.4?'':P[i][4]});
  TOP.forEach((i,j)=>{const a=g.seg(p,.35+j*.15,.55+j*.15),r=t?[12+j*113,286,109,104]:[640,40+j*122,296,104];g.alpha(a,()=>{g.c.save();g.c.translate(t?0:(1-a)*40,t?(1-a)*30:0);g.box(r[0],r[1],r[2],r[3],{fill:C.paper,stroke:C.amber,lw:3,shadow:true});g.text(t?SH[i]:`${j+1}. ${SH[i]}`,r[0]+(t?7:14),r[1]+(t?6:14),{size:t?13:17.5,weight:600,color:C.onpaper,max:r[2]-(t?12:26),lh:1.22});g.c.restore()})});return}
 const pr=t?[20,8,320,384]:[300,14,360,402];
 if(k==8){g.box(...pr,{fill:C.card,stroke:C.line,r:14,shadow:true});const x=pr[0]+14,w=pr[2]-28,z=t?14:16;g.text('The context',x,pr[1]+12,{size:t?16:19,weight:800});const y0=pr[1]+(t?40:46);
  g.alpha(g.seg(p,.05,.2),()=>{g.box(x,y0,w,t?44:46,{fill:'#dbe7fb',r:8});g.text('Use only these passages. Name the source.',x+10,y0+(t?5:4),{size:t?14:16,weight:600,color:'#0c2149',max:w-16,lh:1.2})});
  TOP.forEach((i,j)=>{const a=g.seg(p,.18+j*.13,.42+j*.13),h=t?64:62,Y=y0+(t?52:54)+j*(h+8),from=t?[12+j*113,286,109,104]:[640,40+j*122,296,104],r=mix(g,from,[x,Y,w,h],a);g.alpha(g.clamp(a*3+.3),()=>{g.box(...r,{fill:'#9cc4fb',r:8});g.text(`[${j+1}] ${SH[i]}`,r[0]+10,r[1]+8,{size:z,weight:600,color:'#0c2149',max:r[2]-18,lh:1.22})})});
  g.alpha(g.seg(p,.66,.82),()=>{const Y=pr[1]+pr[3]-(t?62:70);g.box(x,Y,w,t?50:56,{fill:'#ffc98f',r:8});g.text('When does a client go on the watch list?',x+10,Y+(t?7:9),{size:z,weight:700,color:'#0c2149',max:w-18,lh:1.2})});return}
 const m=g.seg(p,0,.22),ans=['On the list:',' credit line',' fully used',' for 30 days',' [1]',' Then:',' cash plan',' in 14 days',' [2]',' A review',' every quarter',' [3]'],n=g.clamp((p-.32)/.6)*ans.length;
 const mini=(x,y,sc)=>g.at(x,y,sc,()=>{g.box(0,0,320,384,{fill:C.card,stroke:C.line,r:14,shadow:true});g.text('The context',14,12,{size:20,weight:800});g.box(14,46,292,44,{fill:'#dbe7fb',r:8});TOP.forEach((i,j)=>g.box(14,98+j*70,292,62,{fill:'#9cc4fb',r:8}));g.box(14,316,292,54,{fill:'#ffc98f',r:8})});
 if(t){mini(g.lerp(20,14,m),g.lerp(8,8,m),g.lerp(1,.36,m));g.alpha(g.seg(p,.15,.28),()=>{g.arrow(138,76,168,76,{color:C.amber,lw:4});g.machine('Language model',176,32,168,88,n>0&&n<ans.length?.5+.5*Math.sin(p*60):0);g.arrow(260,126,260,152,{color:C.amber,lw:4})});g.alpha(g.seg(p,.24,.3),()=>g.box(12,160,336,228,{fill:C.card,stroke:C.line,r:14}));g.tokens(ans.map(s=>s.trim()),24,174,{size:16,max:312,gap:6,show:n,fill:i=>/^\[/.test(ans[i].trim())?C.amber:C.sea,color:i=>/^\[/.test(ans[i].trim())?C.ong:C.ink})}
 else{mini(g.lerp(300,24,m),g.lerp(14,70,m),g.lerp(1.1,.74,m));g.alpha(g.seg(p,.15,.28),()=>{g.arrow(272,214,316,214,{color:C.amber,lw:4});g.machine('Language model',326,150,176,128,n>0&&n<ans.length?.5+.5*Math.sin(p*60):0);g.arrow(512,214,556,214,{color:C.amber,lw:4})});g.alpha(g.seg(p,.24,.3),()=>g.box(566,84,374,260,{fill:C.card,stroke:C.line,r:14,shadow:true}));g.tokens(ans.map(s=>s.trim()),584,104,{size:20,max:340,gap:7,show:n,fill:i=>/^\[/.test(ans[i].trim())?C.amber:C.sea,color:i=>/^\[/.test(ans[i].trim())?C.ong:C.ink})}
}};
}
