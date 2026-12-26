/* Helpers shared by all incident files. inc() registers one incident. */
self.SX=(()=>{
const sig=x=>1/(1+Math.exp(-x)),R=Math.round,REG={};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const gauss=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(6.28318*r());
const bar=(n,v,max,hot,txt)=>`<div class="bar${hot?' hot':''}"><b>${n}</b><span><i style="width:${Math.max(1,v/max*100)}%"></i></span><em>${txt??R(v)+'%'}</em></div>`;
const li=(a,b,c='',hot)=>`<div class="li${hot?' hot':''}"><em class="k${a.length>6?' wide':''}">${a}</em><span>${b}</span><em>${c}</em></div>`;
/* column chart. lab: {index:text} under the bars, val: {index:text} above them, hot: index => amber? */
const cols=(v,{lab={},val={},hot=()=>false,max=Math.max(...v),name='Column chart'}={})=>{const w=496/v.length;return `<svg viewBox="0 0 520 236" role="img" aria-label="${name}">${v.map((y,i)=>{const h=Math.max(2,y/max*160),x=12+i*w;return `<rect x="${x.toFixed(1)}" y="${(198-h).toFixed(1)}" width="${(w*.76).toFixed(1)}" height="${h.toFixed(1)}" rx="${Math.min(4,w/5).toFixed(1)}" fill="var(--${hot(i)?'amber':'teal'})"/>${val[i]!=null?`<text x="${(x+w*.38).toFixed(1)}" y="${(188-h).toFixed(1)}" text-anchor="middle" font-size="16" font-weight="800">${val[i]}</text>`:''}${lab[i]!=null?`<text x="${(x+w*.38).toFixed(1)}" y="224" text-anchor="middle" font-size="15">${lab[i]}</text>`:''}`}).join('')}</svg>`};
/* line chart. ser: [{n,v,c}], x: labels spread over the width */
const line=(ser,{x=[],max=Math.max(...ser.flatMap(s=>s.v)),name='Line chart'}={})=>`<div class="leg">${ser.map(s=>`<span><i style="background:var(--${s.c})"></i>${s.n}</span>`).join('')}</div><svg viewBox="0 0 520 236" role="img" aria-label="${name}"><path d="M20 198H500" stroke="var(--ink)" stroke-opacity=".35"/>${ser.map(s=>`<path d="M${s.v.map((y,i)=>(20+i*480/(s.v.length-1)).toFixed(1)+' '+(198-y/max*180).toFixed(1)).join('L')}" fill="none" stroke="var(--${s.c})" stroke-width="4" stroke-linejoin="round"/>`).join('')}${x.map((t,i)=>`<text x="${20+i*480/(x.length-1)}" y="224" text-anchor="${i?i==x.length-1?'end':'middle':'start'}" font-size="15">${t}</text>`).join('')}</svg>`;
return{sig,R,rng,gauss,bar,li,cols,line,REG,inc:m=>{REG[m.id]=m}}})();
