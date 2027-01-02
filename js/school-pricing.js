{const KEY='school-v1';
// The prices of today come from Administration through js/prices.js. The typed ones are for when that can't be read.
// When a price changes, change it here, in the price table in pricing/school-pricing.html too. Search engines and AI assistants read it there.
// Edit prices here, per student: [monthly, yearly]. Keep every monthly price at 5.99 or above. From QUOTE students the page shows no price.
const P={w:[5.99,58],m:[7.99,77],a:[7.99,77],wm:[10.99,106],wa:[10.99,106],ma:[12.99,125],wma:[15.99,154]},QUOTE=100;
// CA: the same in Canadian dollars, from the same list, or null.
let CA=null;
const today=()=>{const put=window.tlPrices?.put;if(!put)return;for(const k in P)put(P[k],'school-'+k);const ca=window.tlPrices.cad,all=ca&&Object.keys(P).map(k=>[k,ca('school-'+k)]);CA=all&&all.every(x=>x[1])?Object.fromEntries(all):null};
today();
const $=i=>document.getElementById(i),c=n=>Math.round(n*100);
const usd=n=>'$'+(n%100?(n/100).toLocaleString('en-US',{minimumFractionDigits:2}):(n/100).toLocaleString('en-US'));
const two=(u,ca)=>ca==null?usd(u):`US${usd(u)} / CA${usd(ca)}`;
const int=(v,a,b)=>Math.min(b,Math.max(a,Math.round(+v)||0));
let quote='';
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(quote);$('msg').textContent='Copied. Paste it into your email to us.'}catch{$('msg').textContent=quote}};
function boot(ok,draw){const go=d=>{let o=d;if(!ok(o))try{o=JSON.parse(localStorage.getItem(KEY))}catch{}if(ok(o))s=o;draw()};go()}

const NAME={w:'Wonderskoot',m:'Mathwise',a:'Adapatilla'},K=['w','m','a'],title=k=>k==='wma'?'All three':[...k].map(x=>NAME[x]).join(' + ');
let s={b:1,g:[{n:40,p:'w'},{n:30,p:'ma'}]};
function out(){const g=s.g.filter(x=>x.n&&x.p),N=g.reduce((t,x)=>t+x.n,0),ask=N>=QUOTE,L=g.map(x=>({t:`${title(x.p)}, ${x.n.toLocaleString('en-US')} ${x.n===1?'student':'students'}`,v:x.n*c(P[x.p][s.b]),ca:CA&&x.n*c(CA[x.p][s.b])})),v=L.reduce((t,x)=>t+x.v,0),ca=CA&&L.reduce((t,x)=>t+x.ca,0),sign=CA?'US':'',u=s.b?'a year':'a month';
 $('bm').setAttribute('aria-pressed',!s.b);$('by').setAttribute('aria-pressed',!!s.b);
 $('lines').innerHTML=L.map(l=>`<li><span>${l.t}</span>${ask?'':`<b>${CA?`US${usd(l.v)}<br>CA${usd(l.ca)}`:usd(l.v)}</b>`}</li>`).join('')||'<li>Enter students and pick a product.</li>';
 $('tot').innerHTML=ask?'By quote':`${sign}${usd(v)} <small>${u}</small>${CA?`<span class="ca">CA${usd(ca)} <small>${u} with a card from Canada</small></span>`:''}`;
 $('per').textContent=ask?`For ${QUOTE} students or more, we work out the price with you. Send us these details and we’ll reply with a quote.`:N?`About ${two(Math.round(v/N/(s.b?12:1)),CA&&Math.round(ca/N/(s.b?12:1)))} per student a month, for ${N} ${N===1?'student':'students'}. ${s.b?'Paid once a year.':`Pay yearly and save up to ${Math.round(100*Math.max(...Object.values(P).map(p=>1-p[1]/12/p[0])))}%.`}`:'';
 quote=ask?'School quote request: '+L.map(l=>l.t).join('; ')+`. ${N.toLocaleString('en-US')} students in total, paying ${s.b?'yearly':'monthly'}.`:'School estimate: '+L.map(l=>`${l.t}, ${two(l.v,l.ca)}`).join('; ')+`. Total ${two(v,ca)} ${u}, excluding applicable local taxes.`;
 $('tax').hidden=ask;$('ask').hidden=!ask;$('ask').href='mailto:info@thoughtlane.com?subject=School%20quote&body='+encodeURIComponent(quote);$('copy').textContent=ask?'Copy these details':'Copy this estimate';$('copy').disabled=!N;$('msg').textContent='';save()}
function draw(){$('groups').innerHTML=s.g.map((x,i)=>`<div class="set" style="margin-bottom:14px" data-i="${i}"><input type="number" id="n${i}" min="0" max="100000" value="${x.n}" aria-label="Students in group ${i+1}"> students with ${K.map(k=>`<button type="button" id="b${i}${k}" data-k="${k}" aria-pressed="${x.p.includes(k)}">${NAME[k]}</button>`).join('')}${s.g.length>1?`<button type="button" data-rm="1" aria-label="Remove group ${i+1}">Remove</button>`:''}</div>`).join('');$('add').hidden=s.g.length>7;out()}
$('groups').oninput=e=>{s.g[e.target.closest('[data-i]').dataset.i].n=int(e.target.value,0,100000);out()};
$('groups').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.closest('[data-i]').dataset.i,g=s.g[i];if(b.dataset.rm)s.g.splice(i,1);else g.p=K.filter(k=>k===b.dataset.k?!g.p.includes(k):g.p.includes(k)).join('');draw();$(b.id)?.focus()};
$('bm').onclick=()=>{s.b=0;out()};$('by').onclick=()=>{s.b=1;out()};
$('add').onclick=()=>{s.g.push({n:30,p:'m'});draw();$('n'+(s.g.length-1)).focus()};
const table=()=>{$('tb').innerHTML=Object.keys(P).map(k=>`<tr><td class="name">${title(k)}</td>${P[k].map((v,i)=>`<td>${two(c(v),CA&&c(CA[k][i]))}</td>`).join('')}<td>By quote</td></tr>`).join('')};
table();
boot(d=>d&&Array.isArray(d.g)&&d.g.length&&d.g.length<9&&d.g.every(x=>Number.isFinite(x.n)&&/^w?m?a?$/.test(x.p))&&(d.b===0||d.b===1),draw);
window.tlPrices?.onChange(()=>{today();table();out()});
}
