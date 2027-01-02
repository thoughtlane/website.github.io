{const KEY='centre-v1';
// The prices of today come from Administration through js/prices.js. The typed ones are for when that can't be read.
// When a price changes, change it here, in the price table in pricing/tutoring-centre-pricing.html too. Search engines and AI assistants read it there.
// Edit prices here: [monthly, yearly]. Keep every monthly student login at 5.99 or above.
const TUTOR=[20.99,202],CENTRE=[63,605],WL=[5.99,58],PACK=[10,120],LOGIN=[[25,6.99,68],[1,7.99,77]],SHEETS=[100,500],QUOTE=100;
// CA: the same in Canadian dollars, from the same list, or null.
let CA=null;const US={TUTOR,CENTRE,WL,PACK,LOGIN};
const today=()=>{const put=window.tlPrices?.put;if(!put)return;const ca=window.tlPrices.cad,all=ca&&['tutor','centre','wonderskoot','sheets','login-25','login'].map(k=>ca('centre-'+k));CA=all&&all.every(Boolean)?{TUTOR:all[0],CENTRE:all[1],WL:all[2],PACK:all[3],LOGIN:[[25,...all[4]],[1,...all[5]]]}:null;put(TUTOR,'centre-tutor');put(CENTRE,'centre-centre');put(WL,'centre-wonderskoot');put(PACK,'centre-sheets');put(LOGIN[0],'centre-login-25',1);put(LOGIN[1],'centre-login',1)};
today();
const $=i=>document.getElementById(i),c=n=>Math.round(n*100);
const usd=n=>'$'+(n%100?(n/100).toLocaleString('en-US',{minimumFractionDigits:2}):(n/100).toLocaleString('en-US'));
const two=(u,ca)=>ca==null?usd(u):`US${usd(u)} / CA${usd(ca)}`;
const int=(v,a,b)=>Math.min(b,Math.max(a,Math.round(+v)||0));
let quote='';
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(quote);$('msg').textContent='Copied. Paste it into your email to us.'}catch{$('msg').textContent=quote}};
function boot(ok,draw){const go=d=>{let o=d;if(!ok(o))try{o=JSON.parse(localStorage.getItem(KEY))}catch{}if(ok(o))s=o;draw()};go()}

const F=[['st','Staff at each location',1,5],['lo','Locations',1,50],['sh','New sheets a month, in total',0,50000],['ln','Mathwise + Adapatilla student logins',0,5000],['wl','Wonderskoot student logins',0,5000]];
let s={b:0,st:4,lo:1,sh:500,ln:50,wl:0};
$('fields').innerHTML=F.map(f=>`<div class="set" style="justify-content:space-between;margin-bottom:12px"><label for="${f[0]}">${f[1]}</label><input type="number" id="${f[0]}" min="${f[2]}" max="${f[3]}"></div>`).join('');
/** The lines and the plan that fits, at these prices. */
function fit({TUTOR,CENTRE,WL,PACK,LOGIN}){const b=s.b,lt=LOGIN.find(l=>s.ln>=l[0]);
 const mk=(n,p,q,inc)=>{const x=Math.max(0,Math.ceil((s.sh-inc*q)/100)),l=[[q>1?`${n} plan × ${q}`:`${n} plan`,c(p[b])*q]];if(x)l.push([`${x*100} more sheets a month`,x*c(PACK[b])]);return l};
 const sum=l=>l.reduce((t,x)=>t+x[1],0);let l=mk('Centre',CENTRE,s.lo,SHEETS[1]),n='Centre plan';
 if(s.st===1&&s.lo===1){const t=mk('Tutor',TUTOR,1,SHEETS[0]);if(sum(t)<=sum(l)){l=t;n='Tutor plan'}}
 if(lt)l.push([`${s.ln} Mathwise + Adapatilla logins`,s.ln*c(lt[b+1])]);if(s.wl)l.push([`${s.wl} Wonderskoot logins`,s.wl*c(WL[b])]);
 return{l,n,v:sum(l)}}
function out(){const b=s.b,u=b?'a year':'a month',{l,n,v}=fit(US),f=CA&&fit(CA),ca=f&&f.n===n?f:null,sign=CA?'US':'';
 const N=s.ln+s.wl,ask=N>=QUOTE;$('plan').textContent=ask?'Your estimate':'Best fit: '+n;$('lines').innerHTML=l.map((x,i)=>`<li><span>${x[0]}</span>${ask?'':`<b>${ca?`US${usd(x[1])}<br>CA${usd(ca.l[i][1])}`:sign+usd(x[1])}</b>`}</li>`).join('');$('tot').innerHTML=ask?'By quote':`${sign}${usd(v)} <small>${u}</small>${f?`<span class="ca">CA${usd(f.v)} <small>${u} with a card from Canada</small></span>`:''}`;
 $('per').textContent=ask?`For ${QUOTE} student logins or more, we work out the price with you. Send us these details and we’ll reply with a quote.`:s.ln?`Works out at ${two(Math.round(v/s.ln/(b?12:1)),f&&Math.round(f.v/s.ln/(b?12:1)))} a month for each student with a Mathwise + Adapatilla login.`:'One price, however many students you print for.';
 $('bm').setAttribute('aria-pressed',!b);$('by').setAttribute('aria-pressed',!!b);$('msg').textContent='';quote=ask?'Tutoring centre quote request: '+l.map(x=>x[0]).join('; ')+`. ${s.st} staff at each of ${s.lo} ${s.lo===1?'location':'locations'}, ${s.sh} new sheets a month, paying ${b?'yearly':'monthly'}.`:'Tutoring centre estimate: '+l.map((x,i)=>`${x[0]}, ${two(x[1],ca&&ca.l[i][1])}`).join('; ')+`. Total ${two(v,f&&f.v)} ${u}, excluding applicable local taxes.`;$('tax').hidden=ask;$('ask').hidden=!ask;$('ask').href='mailto:info@thoughtlane.com?subject=Tutoring%20centre%20quote&body='+encodeURIComponent(quote);$('copy').textContent=ask?'Copy these details':'Copy this estimate';save()}
function draw(){F.forEach(f=>$(f[0]).value=s[f[0]]);out()}
F.forEach(f=>{const e=$(f[0]);e.oninput=()=>{s[f[0]]=int(e.value,f[2],f[3]);out()};e.onchange=()=>e.value=s[f[0]]});
$('bm').onclick=()=>{s.b=0;out()};$('by').onclick=()=>{s.b=1;out()};
const table=()=>{$('tb').innerHTML=[['Tutor: 1 staff account, 100 new sheets a month',TUTOR,CA?.TUTOR],['Centre: up to 5 staff accounts, 500 new sheets a month',CENTRE,CA?.CENTRE],['Mathwise + Adapatilla login, 1–24 students, each',LOGIN[1].slice(1),CA?.LOGIN[1].slice(1)],['Mathwise + Adapatilla login, 25–99 students, each',LOGIN[0].slice(1),CA?.LOGIN[0].slice(1)],['Wonderskoot login, each',WL,CA?.WL],['100 student logins or more'],['100 more sheets a month',PACK,CA?.PACK]].map(r=>`<tr><td style="white-space:normal">${r[0]}</td>${r[1]?r[1].map((v,i)=>`<td>${two(c(v),r[2]?c(r[2][i]):null)}</td>`).join(''):'<td>By quote</td><td>By quote</td>'}</tr>`).join('')};
table();
boot(d=>d&&F.every(f=>Number.isFinite(d[f[0]])&&d[f[0]]>=f[2]&&d[f[0]]<=f[3])&&(d.b===0||d.b===1),draw);
window.tlPrices?.onChange(()=>{today();table();out()});
}
