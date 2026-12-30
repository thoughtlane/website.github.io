{const KEY='school-v1';
// Edit prices here: [class licence, 100+, 500+, 1,000+, 5,000+]
const P={w:[127,5.1,4.5,3.8,3.2],m:[332,11.35,9.45,7.55,6.6],a:[299,10.2,8.5,6.8,5.95],ma:[498,17.15,14.45,11.75,9.95],wma:[595,20.85,17.85,14.9,11.9]},LEV=[0,100,500,1000,5000];
const $=i=>document.getElementById(i),c=n=>Math.round(n*100);
const usd=n=>'$'+(n%100?(n/100).toLocaleString('en-US',{minimumFractionDigits:2}):(n/100).toLocaleString('en-US'));
const int=(v,a,b)=>Math.min(b,Math.max(a,Math.round(+v)||0));
let quote='';
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(quote);$('msg').textContent='Estimate copied. Paste it into your email to us.'}catch{$('msg').textContent=quote}};
function boot(ok,draw){const go=d=>{let o=d;if(!ok(o))try{o=JSON.parse(localStorage.getItem(KEY))}catch{}if(ok(o))s=o;draw()};go()}

const NAME={w:'Wonderskoot',m:'Mathwise',a:'Adapatilla'},K=['w','m','a'],title=k=>k==='wma'?'All three':[...k].map(x=>NAME[x]).join(' + ');
const rate=(k,t)=>P[k]?c(P[k][t]):c(P.w[t])+c(P[k[1]][t]);
let s={g:[{n:220,p:'w'},{n:180,p:'ma'}]};
function price(){const g=s.g.filter(x=>x.n&&x.p),N=g.reduce((t,x)=>t+x.n,0),opts=[];
 if(!N)return{N,lines:[],v:0};
 const mk=(v,note)=>opts.push({N,lines:v,v:v.reduce((t,x)=>t+x.v,0),note});
 if(N<100)mk(g.map(x=>({x,v:Math.ceil(x.n/30)*rate(x.p,0)})),'Class licences, one for each group of up to 30.');
 for(let t=1;t<5;t++){if(t<4&&N>=LEV[t+1])continue;const f=Math.max(1,LEV[t]/N),l=g.map(x=>({x,v:Math.round(x.n*f*rate(x.p,t))}));mk(l,f>1?`Priced at the ${LEV[t].toLocaleString('en-US')}-student level, because it costs less.`:`Price level: ${LEV[t].toLocaleString('en-US')} or more students.`)}
 return opts.reduce((a,b)=>b.v<a.v?b:a)}
function out(){const r=price();$('lines').innerHTML=r.lines.map(l=>`<li><span>${title(l.x.p)}, ${l.x.n.toLocaleString('en-US')} students</span><b>${usd(l.v)}</b></li>`).join('')||'<li>Enter students and pick a product.</li>';
 $('tot').innerHTML=usd(r.v)+' <small>a year</small>';$('per').textContent=r.N?`About ${usd(Math.round(r.v/r.N))} per student, for ${r.N.toLocaleString('en-US')} students.`:'';$('lev').textContent=r.note||'';$('copy').disabled=!r.N;$('msg').textContent='';
 quote='School estimate: '+r.lines.map(l=>`${title(l.x.p)} for ${l.x.n} students, ${usd(l.v)}`).join('; ')+`. Total ${usd(r.v)} a year, excluding applicable local taxes.`;save()}
function draw(){$('groups').innerHTML=s.g.map((x,i)=>`<div class="set" style="margin-bottom:14px" data-i="${i}"><input type="number" id="n${i}" min="0" max="100000" value="${x.n}" aria-label="Students in group ${i+1}"> students with ${K.map(k=>`<button type="button" id="b${i}${k}" data-k="${k}" aria-pressed="${x.p.includes(k)}">${NAME[k]}</button>`).join('')}${s.g.length>1?`<button type="button" data-rm="1" aria-label="Remove group ${i+1}">Remove</button>`:''}</div>`).join('');$('add').hidden=s.g.length>7;out()}
$('groups').oninput=e=>{s.g[e.target.closest('[data-i]').dataset.i].n=int(e.target.value,0,100000);out()};
$('groups').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+b.closest('[data-i]').dataset.i,g=s.g[i];if(b.dataset.rm)s.g.splice(i,1);else g.p=K.filter(k=>k===b.dataset.k?!g.p.includes(k):g.p.includes(k)).join('');draw();$(b.id)?.focus()};
$('add').onclick=()=>{s.g.push({n:30,p:'m'});draw();$('n'+(s.g.length-1)).focus()};
$('tb').innerHTML=Object.keys(P).map(k=>`<tr><td class="name">${title(k)}</td>${P[k].map((v,i)=>`<td>${i?'$'+v.toFixed(2):'$'+v}</td>`).join('')}</tr>`).join('');
boot(d=>d&&Array.isArray(d.g)&&d.g.length&&d.g.length<9&&d.g.every(x=>Number.isFinite(x.n)&&/^w?m?a?$/.test(x.p)),draw);
}
