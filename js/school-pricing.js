{const KEY='school-v1';
// Edit prices here, per student: [[monthly, yearly] under 100 students, [monthly, yearly] for 100 or more]. Keep every monthly price at 5.99 or above.
const P={w:[[5.99,58],[5.99,58]],m:[[7.99,77],[6.99,68]],a:[[7.99,77],[6.99,68]],wm:[[10.99,106],[9.99,96]],wa:[[10.99,106],[9.99,96]],ma:[[12.99,125],[11.99,116]],wma:[[15.99,154],[13.99,135]]},LEV=100,QUOTE=500;
const $=i=>document.getElementById(i),c=n=>Math.round(n*100);
const usd=n=>'$'+(n%100?(n/100).toLocaleString('en-US',{minimumFractionDigits:2}):(n/100).toLocaleString('en-US'));
const int=(v,a,b)=>Math.min(b,Math.max(a,Math.round(+v)||0));
let quote='';
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(quote);$('msg').textContent='Estimate copied. Paste it into your email to us.'}catch{$('msg').textContent=quote}};
function boot(ok,draw){const go=d=>{let o=d;if(!ok(o))try{o=JSON.parse(localStorage.getItem(KEY))}catch{}if(ok(o))s=o;draw()};go()}

const NAME={w:'Wonderskoot',m:'Mathwise',a:'Adapatilla'},K=['w','m','a'],title=k=>k==='wma'?'All three':[...k].map(x=>NAME[x]).join(' + ');
const rate=(k,t)=>c(P[k][t][s.b]);
let s={b:1,g:[{n:220,p:'w'},{n:180,p:'ma'}]};
function price(){const g=s.g.filter(x=>x.n&&x.p),N=g.reduce((t,x)=>t+x.n,0),opts=[];
 if(!N)return{N,lines:[],v:0};
 const mk=(v,note)=>opts.push({N,lines:v,v:v.reduce((t,x)=>t+x.v,0),note});
 if(N<LEV)mk(g.map(x=>({x,v:x.n*rate(x.p,0)})),'Price level: under 100 students.');
 const f=Math.max(1,LEV/N);mk(g.map(x=>({x,v:Math.round(x.n*f*rate(x.p,1))})),f>1?'Priced as 100 students, because it costs less.':N>=QUOTE?'This is our list price. With 500 or more students, ask us for a quote.':'Price level: 100 or more students.');
 return opts.reduce((a,b)=>b.v<a.v?b:a)}
function out(){const r=price();$('bm').setAttribute('aria-pressed',!s.b);$('by').setAttribute('aria-pressed',!!s.b);$('lines').innerHTML=r.lines.map(l=>`<li><span>${title(l.x.p)}, ${l.x.n.toLocaleString('en-US')} students</span><b>${usd(l.v)}</b></li>`).join('')||'<li>Enter students and pick a product.</li>';
 $('tot').innerHTML=usd(r.v)+' <small>'+(s.b?'a year':'a month')+'</small>';$('per').textContent=r.N?`About ${usd(Math.round(r.v/r.N/(s.b?12:1)))} per student a month, for ${r.N.toLocaleString('en-US')} ${r.N===1?'student':'students'}. ${s.b?'Paid once a year.':'Pay yearly and save up to 20%.'}`:'';$('lev').textContent=r.note||'';$('copy').disabled=!r.N;$('msg').textContent='';
 quote='School estimate: '+r.lines.map(l=>`${title(l.x.p)} for ${l.x.n} students, ${usd(l.v)}`).join('; ')+`. Total ${usd(r.v)} ${s.b?'a year':'a month'}, excluding applicable local taxes.`;save()}
function draw(){$('groups').innerHTML=s.g.map((x,i)=>`<div class="set" style="margin-bottom:14px" data-i="${i}"><input type="number" id="n${i}" min="0" max="100000" value="${x.n}" aria-label="Students in group ${i+1}"> students with ${K.map(k=>`<button type="button" id="b${i}${k}" data-k="${k}" aria-pressed="${x.p.includes(k)}">${NAME[k]}</button>`).join('')}${s.g.length>1?`<button type="button" data-rm="1" aria-label="Remove group ${i+1}">Remove</button>`:''}</div>`).join('');$('add').hidden=s.g.length>7;out()}
$('groups').oninput=e=>{s.g[e.target.closest('[data-i]').dataset.i].n=int(e.target.value,0,100000);out()};
$('groups').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.closest('[data-i]').dataset.i,g=s.g[i];if(b.dataset.rm)s.g.splice(i,1);else g.p=K.filter(k=>k===b.dataset.k?!g.p.includes(k):g.p.includes(k)).join('');draw();$(b.id)?.focus()};
$('bm').onclick=()=>{s.b=0;out()};$('by').onclick=()=>{s.b=1;out()};
$('add').onclick=()=>{s.g.push({n:30,p:'m'});draw();$('n'+(s.g.length-1)).focus()};
$('tb').innerHTML=Object.keys(P).map(k=>`<tr><td class="name">${title(k)}</td>${P[k].flat().map(v=>`<td>${usd(c(v))}</td>`).join('')}<td>By quote</td></tr>`).join('');
boot(d=>d&&Array.isArray(d.g)&&d.g.length&&d.g.length<9&&d.g.every(x=>Number.isFinite(x.n)&&/^w?m?a?$/.test(x.p))&&(d.b===0||d.b===1),draw);
}
