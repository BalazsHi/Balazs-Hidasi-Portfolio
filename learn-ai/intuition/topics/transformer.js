/* Transformers: the original hand-built chapters. State lives in S.tf. */
{
const $=s=>document.querySelector(s);const{bars,opt,show,shown}=EN;let S=EN.tf;
/* ---- scenes' data ---- all percentages are illustrative ---- */
const MSG=[
 {b:[['school',46],['work',17],['practice',14],['the airport',5]]},
 {t:'Emma’s flight got in early, no luggage',b:[['the airport',83],['Terminal 2',9],['the station',4],['school',1]]},
 {t:'She already took the train into town btw',b:[['the station',88],['downtown',5],['the platform',3],['the airport',2]]}];
const W="I grew up in Lisbon and moved to Berlin ten years ago. My German is good now, but when I'm tired I still count in".split(' ');
const KEY={Lisbon:1,German:1};
const peepGuess=n=>{const v=W.slice(-n);
 return v.includes('Lisbon')?[['Portuguese',86],['German',6],['my head',4]]:v.includes('German')?[['German',71],['my head',12],['English',9]]:n>=3?[['my head',38],['tens',17],['English',12]]:[['tens',24],['twos',19],['my head',15]]};
const GL=[{p:[50,50],c:'No clues yet, so it could be anywhere.'},
 {t:'She poured the <mark>glorb</mark> into a cup.',p:[66,42]},
 {t:'Careful, the <mark>glorb</mark> is still hot.',p:[72,24]},
 {t:"He can't sleep if he has <mark>glorb</mark> after lunch.",p:[87,15]}];
const MAP=[['tea',66,12],['coffee',84,32],['soup',60,25],['milk',76,54],['juice',86,64],['water',68,66],['dog',14,20],['cat',24,14],['horse',22,32],['chair',18,72],['lamp',30,82],['table',34,66]];
const OFF={people:[['Mia','where the vans are'],['Ada','what is packed'],['Tom','payments'],['Leo',"this week's offers"]],
 qs:[{q:'Where is my parcel?',w:[70,22,5,3],a:'Ada packed it on Monday, and Mia can see it on a van now.'},
 {q:'Was I charged twice?',w:[3,5,89,3],a:'Tom sees two payments and can return one.'},
 {q:'Can I swap it for a blue one?',w:[14,66,12,8],a:'Ada has a blue one ready, and Mia can still turn the first parcel around.'}]};
const SEN={people:[['trophy','a solid thing'],['fit','about size'],['suitcase','holds things'],['because','a reason follows']],
 qs:[{q:'big',w:[68,16,12,4],a:'So “big” now carries a note: it\'s the trophy that\'s too big.'},
 {q:'small',w:[13,16,67,4],a:'So “small” now carries a note: it\'s the suitcase that\'s too small.'}]};
const AD=[['Sunny two-room flat',''],[' on the 4th floor, no lift.','k'],[' Ten minutes from the main station.','c'],[' €900 a month plus heating.','b'],[' Quiet building,',''],[' no pets.','d'],[' Free from March.','']];
const EYES=[['c','Commuter','"Ten minutes to the station. Perfect."'],['b','On a budget','"€900, and heating is extra."'],['d','Dog owner','"No pets. Next one."'],['k','Bad knee','"Fourth floor without a lift? No."']];
const MAGS=[['owes',12,14,-14],['€50',68,60,11],['Ben',58,12,8],['Anna',22,62,-6]];
const ORDER={Ben:[8,1],owes:[28,2],Anna:[51,3],'€50':[76,4]};
const NOTE=[
 ['loud',['A lot of noise.'],['the bar is what is loud','a noisy bar is a place, not a metal bar'],['nothing new','settled'],['nothing new','settled']],
 ['glass',['A window? A drinking glass?'],['it is hers, and there is a bar','probably a drinking glass'],['the bar is a noisy pub','definitely a drink'],['nothing new','settled']],
 ['empty',['Nothing inside something.'],['the glass is empty','no more of whatever was in it'],['it was a drinking glass','she has finished her drink'],['nothing new','settled']],
 ['ordered',['Gave a command? Bought something?'],['she is the one ordering','she is buying something'],['her glass, in a bar','probably food or drink'],['she has finished her drink','she wants another one']]];
const NG=[[['him',14],['a taxi',12],['pizza',11]],[['food',21],['a taxi',14],['a drink',13]],[['a drink',37],['food',20],['another',17]],[['another',64],['a refill',15],['water',8]]];
const TREE={t:'Dear neighbour, I am writing about your',o:[
 ['dog',52,{t:'who',o:[['barks',61,{t:'all night. Could you please',o:[['keep him inside?',64],['call me?',36]]}],['escaped',30,{t:'this morning. He is now',o:[['in my kitchen.',58],['asleep on my sofa.',42]]}],['saved',9,{t:'my cat. We would like to',o:[['thank him.',77],['buy him a steak.',23]]}]]}],
 ['music',39,{t:'which',o:[['starts',72,{t:'at midnight. Could you please',o:[['turn it down?',81],['use headphones?',19]]}],['reminds',28,{t:'me of my grandmother. May I',o:[['come and listen?',55],['borrow the record?',45]]}]]}],
 ['roses',9,{t:'which',o:[['have',57,{t:'grown over my fence. Could you',o:[['trim them?',74],['come and look?',26]]}],['are',43,{t:'beautiful. Would you',o:[['share a cutting?',62],['teach me?',38]]}]]}]]};
const walk=()=>{let n=TREE;const out=[n.t];for(const i of S.path){const o=n.o[i];out.push('<mark>'+o[0]+'</mark>');n=o[2];if(!n)break;out.push(n.t)}return{out,n}};

/* one drawing for office and sentence, so the learner sees it is the same trick */
function roomTall(D,q,reveal){const Q=D.qs[q],o=D===OFF,Y=i=>50+i*92;
 return `<svg class="scene" viewBox="0 0 360 450" role="img" aria-label="${Q.q}">
 ${D.people.map((p,i)=>{const w=Q.w[i];return `<path d="M238 ${Y(i)}C330 ${Y(i)} 315 ${Y(i)+60} 315 400" fill="none" stroke="var(--${reveal&&w>20?'amber':'teal'})" stroke-opacity="${reveal?.9:.3}" stroke-width="${reveal?Math.max(1.5,w/4.5):2}" ${reveal?'':'stroke-dasharray="4 6"'}/>`}).join('')}
 ${D.people.map((p,i)=>`<g data-a="who:${i}" ${o&&!reveal?'tabindex="0" role="button" style="cursor:pointer"':''} aria-label="${p[0]}, knows ${p[1]}"><rect x="2" y="${Y(i)-38}" width="236" height="76" rx="12" fill="var(--card)" stroke="${S.who===i&&o?'var(--amber)':'var(--line)'}" stroke-width="${S.who===i&&o?4:1}"/>
 ${o?`<path d="M14 ${Y(i)+36}a25 25 0 0 1 50 0z" fill="var(--teal)"/><circle cx="39" cy="${Y(i)-7}" r="17" fill="${['#d9a37c','#8a5a3c','#f0c8a4','#b97f56'][i]}"/><path d="M21 ${Y(i)-8}a18 18 0 0 1 36 0q-18-11-36 0z" fill="#13242e"/>`:''}
 <text x="${o?76:18}" y="${Y(i)-5}" font-size="18" font-weight="800">${o?p[0]+' knows':p[0]}</text><text x="${o?76:18}" y="${Y(i)+18}" font-size="16">${o?p[1]:'offers: '+p[1]}</text>
 ${reveal?`<text x="248" y="${Y(i)+6}" font-size="17" font-weight="800" paint-order="stroke" stroke="var(--sea)" stroke-width="6">${Q.w[i]}%</text>`:''}</g>`).join('')}
 <rect x="2" y="392" width="356" height="52" rx="26" fill="var(--ink)"/><text x="180" y="424" text-anchor="middle" font-size="18" font-weight="600" style="fill:var(--bg)">${o?Q.q:'“'+Q.q+'” asks: what is too '+Q.q+'?'}</text></svg>`}
function room(D,q,reveal){if(innerWidth<560)return roomTall(D,q,reveal);const n=D.people.length,X=i=>85+i*170;const Q=D.qs[q];
 return `<svg class="scene" viewBox="0 0 680 360" role="img" aria-label="${Q.q} is asked of ${D.people.map(p=>p[0]).join(', ')}">
 ${D.people.map((p,i)=>{const w=reveal?Q.w[i]:6;return `<path d="M340 285C340 210 ${X(i)} 235 ${X(i)} 165" fill="none" stroke="var(--${reveal&&w>20?'amber':'teal'})" stroke-opacity="${reveal?.9:.3}" stroke-width="${reveal?Math.max(1.5,w/3.2):2}" ${reveal?'':'stroke-dasharray="4 6"'}/>`}).join('')}
 ${D.people.map((p,i)=>`<g data-a="who:${i}" ${D===OFF&&!reveal?'tabindex="0" role="button" style="cursor:pointer"':''} aria-label="${p[0]}, knows ${p[1]}">
 ${D===OFF?`<path d="M${X(i)-46} 112a46 46 0 0 1 92 0v26h-92z" fill="var(--teal)"/><circle cx="${X(i)}" cy="42" r="26" fill="${['#d9a37c','#8a5a3c','#f0c8a4','#b97f56'][i]}"/><path d="M${X(i)-27} 40a27 27 0 0 1 54 0q-27-16-54 0z" fill="#13242e"/><path d="M${X(i)-18} 72L${X(i)} 100L${X(i)+18} 72" fill="none" stroke="var(--amber)" stroke-width="3"/>`:`<rect x="${X(i)-68}" y="38" width="136" height="54" rx="14" fill="var(--teal)"/><text x="${X(i)}" y="73" text-anchor="middle" style="fill:var(--ong)" font-size="23" font-weight="800">${p[0]}</text>`}
 <rect x="${X(i)-78}" y="100" width="156" height="60" rx="9" fill="var(--card)" stroke="${S.who===i&&D===OFF?'var(--amber)':'var(--line)'}" stroke-width="${S.who===i&&D===OFF?4:1}"/>
 <text x="${X(i)}" y="124" text-anchor="middle" font-size="17" font-weight="800">${D===OFF?p[0]+' knows':'offers'}</text><text x="${X(i)}" y="147" text-anchor="middle" font-size="16">${p[1]}</text>
 ${reveal?`<text x="${X(i)}" y="190" text-anchor="middle" font-size="19" font-weight="800" paint-order="stroke" stroke="var(--sea)" stroke-width="7">${Q.w[i]}%</text>`:''}</g>`).join('')}
 <rect x="150" y="285" width="380" height="58" rx="29" fill="var(--ink)"/><text x="340" y="321" text-anchor="middle" font-size="21" font-weight="600" style="fill:var(--bg)">${D===OFF?Q.q:'“'+Q.q+'” asks: what is too '+Q.q+'?'}</text></svg>`}

const CH=[
{id:'message',n:'The cut-off message',h:"Could you finish a friend's message?",
 i:'Your friend is typing in a hurry and the message breaks off. You can probably guess the ending. Reveal what else was in the chat and watch how quickly your guess changes.',
 stage(){const m=MSG[S.msg];return `<div class="phone"><div class="scr"><div class="who">Sam</div>
 ${S.msg>0?`<div class="msg ${S.msg==1?'new':''}">${MSG[1].t}</div>`:''}${S.msg>1?`<div class="msg new">${MSG[2].t}</div>`:''}
 <div class="msg me">Sure, what do you need?</div><div class="msg">Stuck in a meeting! Can you pick up Emma from <span class="blank">?</span></div></div></div>
 <div><p class="small" style="margin-bottom:10px">What most people would guess</p>${bars(m.b)}</div>
 <div class="opts">${S.msg<2?`<button class="btn go" data-a="msg">${S.msg?'Show the message after it':'Show an earlier message'}</button>`:`<button class="btn alt" data-a="msg0">Start over</button>`}</div>`},
 idea:'To guess the next word well, you have to understand the situation.',
 a:`<p>The last line never changed. The place did, from school to the airport to the station, because of what came before it.</p><p>This is the only game a model like ChatGPT or Claude is playing underneath: given everything so far, what comes next? It sounds small. But guessing well means picking up on people, places, plans and tone.</p><p>So how would you build a machine that is good at this?</p>`,
 lim:'Chat models get further training after this, to be helpful and follow instructions. The guessing game stays the foundation.'},
{id:'peephole',n:'The peephole',h:'What if you only saw the last few words?',
 i:'A first idea is to look at the last couple of words and suggest what usually follows, much as older phone keyboards did. Widen the peephole and watch the guess.',
 stage(){const n=S.peep;return `<p class="peep say">${W.map((w,i)=>`<span class="${i<W.length-n?'hid':KEY[w]?'key':''}">${w}</span>`).join(' ')} <span class="blank">?</span></p>
 <label><span class="ask" style="display:block">You can see the last ${n} words</span><input type="range" id="peep" min="1" max="${W.length}" value="${n}"></label>${bars(peepGuess(n))}`},
 idea:'The word that matters most can be the one furthest away.',
 a:`<p>With a tiny peephole the guess is bland. Halfway it's worse: “German” comes into view and the guess is confident and wrong. Only when “Lisbon” appears, 21 words back, does the right answer show up.</p><p>There's no safe width for the peephole. The machine has to be able to reach back to any earlier word, however far away it is.</p><p>That solves one problem and creates the next. If everything is in view, what should it pay attention to?</p>`,
 lim:'Real models do have a limit to how much they can see at once, but it is large: often hundreds of pages.'},
{id:'it',n:'What does “it” mean?',h:'Which word is “it” talking about?',
 i:'Tap the object that “it” refers to. Then change one word at the end of the sentence and try again.',
 stage(){const b=S.it=='big',a=S.itA[S.it],ok=b?'trophy':'suitcase';return `<p class="say" style="text-align:center">The trophy doesn't fit in the suitcase because <b style="color:var(--amber)">it</b> is too <span class="flip">${S.it}</span>.</p>
 <svg class="scene" viewBox="0 0 640 270" role="img" aria-label="A trophy and a suitcase">
 <g data-a="it:trophy" tabindex="0" role="button" aria-label="Trophy" style="cursor:pointer"><rect x="40" y="10" width="240" height="250" rx="22" fill="${a=='trophy'?'var(--glow)':'var(--card)'}"/>
 <path d="M108 62c-34 0-32 58 22 60M212 62c34 0 32 58-22 60" fill="none" stroke="#c98614" stroke-width="11"/><path d="M106 42h108c0 66-20 98-54 98s-54-32-54-98z" fill="#efa92f"/><path d="M160 140c34 0 54-32 54-98h-30c0 60-8 90-24 98z" fill="#c98614"/><path d="M150 138h20v32h-20z" fill="#c98614"/><path d="M124 170h72v26h-72z" fill="#13242e"/><path d="M124 42h12c0 38 6 60 14 76-18-14-26-40-26-76z" fill="#ffdc94"/><text x="160" y="236" text-anchor="middle" font-size="21" font-weight="800">the trophy</text></g>
 <g data-a="it:suitcase" tabindex="0" role="button" aria-label="Suitcase" style="cursor:pointer"><rect x="360" y="10" width="240" height="250" rx="22" fill="${a=='suitcase'?'var(--glow)':'var(--card)'}"/>
 <path d="M448 76V52q0-10 10-10h44q10 0 10 10v24" fill="none" stroke="#13242e" stroke-width="9"/><rect x="396" y="74" width="168" height="118" rx="14" fill="#128490"/><path d="M396 146h168v32a14 14 0 0 1-14 14H410a14 14 0 0 1-14-14z" fill="#0b5f68"/><path d="M424 74h14v118h-14zM522 74h14v118h-14z" fill="#efa92f"/><text x="480" y="236" text-anchor="middle" font-size="21" font-weight="800">the suitcase</text></g></svg>
 <p class="ask">${a?(a==ok?`Yes. The ${ok} is too ${S.it}.`:`Read it again: would a ${S.it} ${a} be the reason?`):'Tap one.'}</p>
 <div class="opts"><button class="btn go" data-a="flip">Change “${S.it}” to “${b?'small':'big'}”</button></div>`},
 idea:'Which words matter depends on what you are trying to work out.',
 a:`<p>Same sentence, one word swapped, and “it” jumps from one object to the other. You didn't apply a grammar rule. You linked the words that made sense together.</p><p>So a fixed rule such as “look at the nearest noun” can't work. Each word has to work out for itself, in this sentence, which other words to connect with.</p><p>To do that, a machine first needs some sense of what words mean.</p>`,
 lim:'Chat models read left to right, so “it” can\'t peek ahead at “big”. The link is made a moment later, when “big” looks back at the trophy and the suitcase.'},
{id:'glorb',n:'A word nobody knows',h:'What is a “glorb”?',
 i:"You've never seen this word, and nobody will define it for you. Read one sentence at a time and see where on the map it belongs.",
 stage(){return `<div class="map"><i class="z" style="left:54%;top:3%;width:44%;height:34%"></i><i class="z" style="left:58%;top:42%;width:38%;height:34%"></i><i class="z" style="left:4%;top:4%;width:32%;height:38%"></i><i class="z" style="left:6%;top:56%;width:38%;height:38%"></i>${MAP.map(m=>`<b style="left:${m[1]}%;top:${m[2]}%">${m[0]}</b>`).join('')}<span id="glorb">glorb</span></div>
 <div class="clues">${S.gl?GL.slice(1,S.gl+1).map(g=>`<p>${g.t}</p>`).join(''):'<p>No clues yet, so it could be anywhere.</p>'}</div>
 <div class="opts">${S.gl<3?'<button class="btn go" data-a="gl">Read a sentence</button>':'<button class="btn alt" data-a="gl0">Start over</button>'}</div>`},
 post(p){const g=$('#glorb'),a=GL[p?.gl??S.gl].p,b=GL[S.gl].p;g.style.left=a[0]+'%';g.style.top=a[1]+'%';g.offsetWidth;g.style.left=b[0]+'%';g.style.top=b[1]+'%'},
 idea:'You can learn what a word means from the company it keeps.',
 a:`<p>Three ordinary sentences, and you know glorb is something like coffee. That's also how the machine learns: it plays the guessing game on enormous amounts of text, and each wrong guess nudges the words into slightly better places.</p><p>Nobody draws the map by hand. Words used in similar ways simply end up as neighbours, and once a meaning is a place, a machine can measure how close two meanings are.</p><p>That is exactly the tool it needs to decide who should listen to whom.</p>`,
 lim:'A real map has hundreds or thousands of directions instead of two, so a word can be near coffee in one sense and near bedtime in another.'},
{id:'ask',n:'Who do you ask?',h:'Everyone knows something. Who do you listen to?',
 i:"You work at an online shop and a customer has a question. Your colleagues wear lanyards saying what they know. Tap the person you'd go to first.",
 stage(){const o=S.view=='office',D=o?OFF:SEN,q=Math.min(S.oq,D.qs.length-1),r=!o||S.who!==null;
 return `<div class="opts">${opt('view:office','In the shop',o)}${opt('view:words','In a sentence',!o)}</div>
 ${o?'':`<p class="say" style="text-align:center;font-size:21px">The trophy doesn't fit in the suitcase because it is too <span class="flip">${D.qs[q].q}</span></p>`}
 ${room(D,q,r)}<p class="ask">${r?D.qs[q].a:'Who would you ask first?'}</p>
 <div class="opts">${D.qs.map((x,i)=>opt('oq:'+i,o?x.q:'too '+x.q,i==q)).join('')}</div>`},
 idea:'Compare your question with every lanyard, then listen most to the best matches.',
 a:`<p>You didn't interview everyone for equal time. You matched your question to the lanyards, gave most of your attention to one or two people, and blended what they told you.</p><p>Now switch to <b>In a sentence</b>. It's the same picture, with words in place of colleagues. Each word carries three things: a question it wants answered, a lanyard saying what it offers, and the information it passes on.</p><p>That's the heart of a Transformer. Every word does this at the same time, which is also a big part of why these models can be trained so quickly.</p>`,
 lim:'The lanyards aren\'t written in English. They are lists of numbers learned in training, and people can only sometimes read what they stand for. The percentages here are made up to show the idea.'},
{id:'eyes',n:'Different eyes',h:'Do two people ever read the same ad?',
 i:'Here is one flat listing. Tap a reader to see which words jump out at them, then add more readers.',
 stage(){return `<div class="ad"><p>${AD.map(([t,k])=>`<span class="${k&&S.eyes.includes(k)?'h':''}">${t}</span>`).join('')}</p></div>
 <div class="opts">${EYES.map(e=>opt('eye:'+e[0],e[1],S.eyes.includes(e[0]))).join('')}</div>
 <div class="clues" style="text-align:center">${EYES.filter(e=>S.eyes.includes(e[0])).map(e=>`<p><b>${e[1]}:</b> ${e[2]}</p>`).join('')||'<p>Nobody is reading yet.</p>'}</div>`},
 idea:'One reading catches one kind of thing. Several at once catch the whole picture.',
 a:`<p>No reader is wrong, and none of them sees it all. Put their notes together and you understand the flat.</p><p>Words need this too. In “Anna gave Ben her keys because he was late”, one reader can track who “he” is, another who gave what to whom, another the reason.</p><p>So the machine doesn't do its asking around once. It does it many times side by side, and each reader is free to look for something different.</p>`,
 lim:'Nobody assigns the readers their roles. They develop in training, and many end up doing something that is hard to put into words.'},
{id:'magnets',n:'Fallen magnets',h:'Who owes whom?',
 i:'A note made of fridge magnets fell to the floor and somebody stuck them back anywhere. Read it and decide.',
 stage(){return `<div class="fridge">${MAGS.map(m=>`<span class="mag" data-w="${m[0]}">${m[0]}${S.mag?`<sup>${ORDER[m[0]][1]}</sup>`:''}</span>`).join('')}</div>
 <p class="ask">${S.mag==2?'Ben owes Anna €50.':S.mag==1?'Now the order is written on the magnets themselves.':S.magA===null?'What did the note say?':'You had to guess. The same four magnets make either sentence.'}</p>
 <div class="opts">${S.mag==0?(S.magA===null?opt('magA:0','Anna owes Ben')+opt('magA:1','Ben owes Anna')+opt('magA:2',"Can't tell"):'<button class="btn go" data-a="mag:1">Find the numbers on the magnets</button>'):S.mag==1?'<button class="btn go" data-a="mag:2">Put them in order</button>':'<button class="btn alt" data-a="mag:0">Start over</button>'}</div>`},
 post(p){const put=k=>document.querySelectorAll('.mag').forEach((e,i)=>{const m=MAGS[i],o=ORDER[m[0]];e.style.left=(k==2?o[0]:m[1])+'%';e.style.top=(k==2?40:m[2])+'%';e.style.transform=`rotate(${k==2?0:m[3]}deg)`});put(p?.mag??S.mag);$('.fridge').offsetWidth;put(S.mag)},
 idea:'If everyone talks at once, you need to know where each person was sitting.',
 a:`<p>In the last two chapters, words asked around the room all at the same time. That's fast, but a room has no first and last. The words would be loose magnets.</p><p>The fix is as simple as it looks: every word carries a note of its position. Now all the words can look at each other at once and “Ben owes Anna” still isn't “Anna owes Ben”.</p>`,
 lim:'Modern models mostly work with how far apart two words are, rather than a plain 1, 2, 3.'},
{id:'rounds',n:'Talk, think, repeat',h:'Why does one look not settle it?',
 i:'Four words each keep a sticky note of what they understand so far. In every round they first talk to the earlier words, then think it over alone. Run the rounds and watch the last note.',
 stage(){const r=S.rd;return `<p class="say" style="text-align:center">The bar was loud. Her glass was empty, so she ordered <span class="blank">${NG[r][0][0]}</span></p>
 <div class="notes">${NOTE.map(n=>{const x=n[r+1],quiet=x[0]=='nothing new';return `<div class="pn${r&&!quiet?' ch':''}"><h4>${n[0]}</h4>${r==0?`<p>${x[0]}</p>`:quiet?`<p>${n.slice(1,r+1).reverse().find(y=>y[0]!='nothing new')[1].replace(/^./,c=>c.toUpperCase())}.</p>`:`<p><b>Heard:</b> ${x[0]}.</p><p><b>Realised:</b> ${x[1]}.</p>`}</div>`}).join('')}</div>
 ${bars(NG[r])}<div class="opts">${r<3?`<button class="btn go" data-a="rd">Run round ${r+1}</button>`:'<button class="btn alt" data-a="rd0">Start over</button>'}</div>`},
 idea:'Understanding builds up: talk to the others, think alone, then go again.',
 a:`<p>“Ordered” couldn't get to “another” in one step. First “glass” had to work out it was a drinking glass. Then “empty” could realise the drink was finished. Only then was there something useful for “ordered” to hear.</p><p>The thinking step matters as much as the talking. Nothing in the sentence says that people with empty glasses in bars want another drink. That is knowledge picked up in training, added when each word thinks alone.</p><p>It's like a good meeting: discuss, go back to your desk, and come back better informed. Large models do this for dozens of rounds.</p>`,
 lim:'Real rounds don\'t produce tidy sentences on sticky notes. Each word carries a long list of numbers that is adjusted a little every time.'},
{id:'letter',n:'One word at a time',h:'What happens once you commit to a word?',
 i:'Write a note to your neighbour the way a model does: choose one word, keep it, and carry on from there. Take the likely word, or an unlikely one, and see where you end up.',
 stage(){const{out,n}=walk();return `<p class="letter say">${out.join(' ').replace(/<\/mark> (who|which)\b/,'</mark>, $1')} ${n?'<span class="blank">?</span>':''}</p>
 ${n?`<p class="ask">Choose what comes next</p><div class="opts">${n.o.map((o,i)=>`<button class="opt" data-a="pick:${i}">${o[0]}<small>${o[1]}%</small></button>`).join('')}</div>`:'<p class="ask">Finished. Try another route.</p>'}
 <div class="opts">${n?'<button class="btn go" data-a="roll">Roll the dice</button>':''}<button class="btn alt" data-a="path0" ${S.path.length?'':'disabled'}>Start over</button></div>`},
 idea:'Every word it writes becomes part of the message it has to continue.',
 a:`<p>“Dog” or “roses” is one small choice, and it leads to a completely different letter. After each word, the whole process you've just explored runs again with that word included.</p><p>This explains two things you may have noticed. The same question can get different answers, because there's often a bit of dice rolling. And a model can be fluently wrong: it picks words that fit, and something that fits isn't always true.</p>`,
 lim:'Committing one word at a time doesn\'t mean there is no foresight. Researchers have seen models prepare for a rhyme several words before writing it.'}];

const go=()=>{};const pick=i=>{S.path.push(i);if(!walk().n)show('letter')};
const A={msg(){S.msg++;if(S.msg==2)show('message')},msg0(){S.msg=0},
 it(x){S.itA[S.it]=x;if(S.itA.big=='trophy'&&S.itA.small=='suitcase')show('it')},flip(){S.it=S.it=='big'?'small':'big'},
 gl(){if(++S.gl==3)show('glorb')},gl0(){S.gl=0},
 view(v){S.view=v;S.oq=0;if(v=='words')show('ask')},oq(i){S.oq=+i;S.who=null},who(i){if(S.view!='office'||S.who!==null)return;S.who=+i;show('ask')},
 eye(k){S.eyes=S.eyes.includes(k)?S.eyes.filter(x=>x!=k):[...S.eyes,k];if(S.eyes.length>1)show('eyes')},
 magA(i){S.magA=+i},mag(i){S.mag=+i;if(i==0)S.magA=null;if(i==2)show('magnets')},
 rd(){if(++S.rd==3)show('rounds')},rd0(){S.rd=0},
 pick:i=>pick(+i),roll(){const o=walk().n.o;let r=Math.random()*100,i=0;while(i<o.length-1&&(r-=o[i][1])>0)i++;pick(i)},path0(){S.path=[]}};
EN.onTf=x=>{S=x};
CH.forEach(c=>{c.act=(k,x)=>A[k](...x)});
CH[1].input=()=>{S.peep=+$('#peep').value;if(S.peep>=21)show('peephole')};
const{tiles}=EN;
const HOSPITAL={id:'hospital',n:'The hospital reception',k:'tap',h:'A patient has a sore knee. Who should see them?',
 i:`Thinking alone is the expensive part of each round, and the more a model knows, the more there is to think with. A hospital has the same problem. Yours has 64 specialists. The more of them you hire, the more the hospital knows. The question is who gets out of their chair for each patient.`,
 sc:v=>tiles([['person','Knee',v===1||v===0?'busy':'',v===1||v===0?'hot':''],['person','Joints',v===1||v===0?'busy':'',v===1||v===0?'hot':''],['person','Heart',v===0?'busy':'free',v===0?'hot':''],['person','Skin',v===0?'busy':'free',v===0?'hot':''],['person','Eyes',v===0?'busy':'free',v===0?'hot':''],['person','59 others',v===0?'all busy':'free',v===0?'hot':'']]),
 o:[['Everyone examines everyone','Thorough, and hopeless. 64 doctors for one knee, and the queue is out of the door.'],['Reception sends them to the best two','The hospital still knows everything 64 people know, and each patient costs the time of two.',1],['Fire all but two doctors','Fast and cheap, until someone arrives with a heart problem.']],
 idea:'Know a lot, but only wake the part you need.',
 a:`<p>Many of today’s largest models are built this way. They hold a trillion or more connections, yet only a small share works on any given word. A little receptionist inside learns where to send each one.</p><p>So “how big is it?” has two answers: how much it knows, and how much of it is working at a time.</p>`,
 lim:`The specialists inside a model don’t have neat subjects such as knees or law. What each one handles is learned, and often hard to describe.`};
EN.topic({id:'transformer',name:'Transformers',sec:'how',ch:[...CH.slice(0,-1),HOSPITAL,CH.at(-1),{id:'names',n:'You just invented it',k:'names',h:'You just invented the Transformer',
i:`Each problem pushed you to an idea, and together those ideas are the design behind today's chat models. Here they are next to the names engineers use. Tap one to revisit it.`,
rows:[['Guess what comes next','Next-token prediction',0],['See the whole message, not just the end','Context window',1],['Work out which earlier words matter','Attention',2],['Give each word a place on a map of meaning','Embeddings',3],['Match a question to a lanyard, then listen','Queries, keys and values',4],['Read with several pairs of eyes','Multi-head attention',5],['Number the magnets','Positional encoding',6],['Talk, think, and go round again','Layers: attention, then feed-forward',7],['Reception sends you to two specialists','Mixture of experts',8],['Commit to one word, then repeat','Sampling and generation',9]],
qz:[['You paste in a 50-page contract and ask about page 48. The answer depends on a definition on page 2. Can the model use it?',['Yes, if the whole contract fits in its view','No, page 2 is too far back'],0,'Every word can look directly at every earlier word in view, so distance alone is no barrier. Very long texts still get harder, because more words compete for attention.'],
['“My jaguar won\'t start.” How does it work out that this is a car?',['It has a rule that jaguar means car','The words around it settle the meaning'],1,'By the time the model reaches “start”, that word has looked back at “jaguar”, and the two together point to a car.'],
['It recommends a book, with author and year, that does not exist. Why?',['It is choosing words that fit well','It looked it up in a faulty list'],0,'It continues text with what sounds right. A believable title fits as smoothly as a true one, unless it has something to check against.'],['A model with a trillion connections answers surprisingly cheaply. How?',['It wakes only a small part per word','It was trained for less time'],0,'With specialists and a receptionist, most of the model rests while a small part does the work.']],
idea:'Guess the next word, by letting words ask each other the right questions, over and over.',
a:'<p>If that sentence makes sense to you, you have the core of it. The architecture diagram is now a map of a place you have already visited.</p>'}]});
}
