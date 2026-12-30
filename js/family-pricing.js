{
// When a price changes, change it in the plan list in pricing/family-pricing.html too and in its structured data near the top. Search engines and AI assistants read it there.
// Edit prices here: [monthly, yearly]
const PRICE={w:[5.99,58],m:[9.99,96],a:[9.99,96],wm:[13.99,135],wa:[13.99,135],ma:[16.99,164],wma:[20.99,202]};
const FAMILY=[28.99,279],EXTRA=[7.99,77],MAX=6;
// Connect these when you go live. checkout receives the chosen plan.
const checkout=null,CONTACT_URL='tutoring-centre-pricing.html',DEMO_URL='';
const trialEnd=()=>{const d=new Date();d.setDate(d.getDate()+14);return d.toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})};
const NAME={w:'Wonderskoot',m:'Mathwise',a:'Adapatilla'},KEYS=['w','m','a'],$=i=>document.getElementById(i),c=n=>Math.round(n*100);
const usd=n=>'$'+(n%100?(n/100).toFixed(2):(n/100).toLocaleString('en-US'));
const title=k=>k==='wma'?'All Access':[...k].map(x=>NAME[x]).join(' + ');
const key=k=>KEYS.filter(x=>k.p.includes(x)).join('');
let s={b:0,i:0,kids:[{g:6,p:'wm'}]};
function best(kids,b){
  const all=kids.map((k,i)=>({n:'Child '+(i+1),k:key(k)})).filter(x=>x.k).sort((x,y)=>PRICE[y.k][b]-PRICE[x.k][b]);
  const one=x=>({t:title(x.k),d:x.n,v:c(PRICE[x.k][b])}),sum=l=>l.reduce((t,x)=>t+x.v,0);
  let lines=all.map(one);
  for(let n=2;n<=all.length;n++){
    const l=[{t:'Family All Access',d:'All three products for '+all.slice(0,2).map(x=>x.n).join(' and '),v:c(FAMILY[b])},
      ...all.slice(2,n).map(x=>({t:'Extra child',d:x.n+', all three products',v:c(EXTRA[b])})),...all.slice(n).map(one)];
    if(sum(l)<sum(lines))lines=l;
  }
  return{lines,total:sum(lines)};
}
const PLANS=['w','m','a','wm','wa','ma','wma'].map(k=>({t:title(k),d:{w:'Ages 2 to grade 12',m:'Grade 5 and up',a:'Grade 5 and up',ma:'Grade 5 and up',wma:'Best value from grade 5'}[k]||'Grade 5 and up',p:PRICE[k],kids:[{g:k==='w'?2:6,p:k}]}))
  .concat({t:'Family All Access',d:'2 children, all three products',p:FAMILY,kids:[{g:2,p:'wma'},{g:6,p:'wma'}]});
$('grade').innerHTML=Array.from({length:14},(_,i)=>i-1).map(g=>`<option value="${g}">${g<0?'Preschool':g?'Grade '+g:'Kindergarten'}</option>`).join('');
$('nums').innerHTML=['Pre','K',...Array.from({length:12},(_,g)=>g+1)].map(g=>`<span>${g}</span>`).join('');
function draw(){
  const b=s.b,k=s.kids[s.i],u=b?'a year':'a month',r=best(s.kids,b);
  $('kids').innerHTML=s.kids.map((_,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===s.i}">Child ${i+1}</button>`).join('')+(s.kids.length<MAX?'<button type="button" data-i="add">Add a child</button>':'');
  $('bm').setAttribute('aria-pressed',!b);$('by').setAttribute('aria-pressed',!!b);
  $('gl').textContent=`Child ${s.i+1} is in`;$('grade').value=k.g;$('rm').hidden=s.kids.length<2;
  KEYS.forEach(x=>{const on=k.p.includes(x);$('p'+x).checked=on;$('t'+x).textContent=on?'Added':'Add';$('c'+x).innerHTML=`${usd(c(PRICE[x][b]))} <small>${u}</small>`;if(x!=='w')$('w'+x).hidden=k.g>4});
  $('lines').innerHTML=r.lines.map(l=>`<li><span>${l.t}<small>${l.d}</small></span><b>${usd(l.v)}</b></li>`).join('')||'<li>Add a product to see your price.</li>';
  $('tot').innerHTML=`${usd(r.total)} <small>${u}</small>`;$('mt').innerHTML=`<b>${usd(r.total)}</b> ${u}`;
  const m=best(s.kids,0).total,y=best(s.kids,1).total;
  $('per').textContent=!r.total?'':b?`Works out at ${usd(Math.round(y/12))} a month. After your two-week free trial, billed once a year.`:'After your two-week free trial, billed monthly. Cancel any time.';
  $('save').textContent=!r.total?'':b?`You save ${usd(m*12-y)} a year compared with paying monthly.`:`Pay yearly and save ${usd(m*12-y)} a year.`;
  const full=best(s.kids.map(x=>({...x,p:'wma'})),b).total,more=full-r.total;
  $('nudge').hidden=!(r.total&&more>0&&more<=(b?7000:701));
  $('nudge').textContent=`Get all three products${s.kids.length>1?' for every child':''} for ${usd(more)} more`;
  $('first').textContent=r.total?`You pay nothing today. If you start today, your first payment is ${usd(r.total)} plus any tax on ${trialEnd()}, and your plan then renews every ${b?'year':'month'} until you cancel. Cancel before that date and you pay nothing. We'll email you a reminder 7 days before.`:'';
  $('go').disabled=!r.total;$('go').style.opacity=r.total?1:.5;$('msg').textContent='';
  try{localStorage.setItem('plan-v1',JSON.stringify(s))}catch{}
  
}
$('kids').onclick=e=>{const i=e.target.dataset.i;if(!i)return;if(i==='add'){s.kids.push({g:3,p:'w'});s.i=s.kids.length-1}else s.i=+i;draw();$('kids').querySelector('[aria-pressed=true]').focus()};
$('rm').onclick=()=>{s.kids.splice(s.i,1);s.i=Math.max(0,s.i-1);draw()};
$('grade').onchange=e=>{s.kids[s.i].g=+e.target.value;draw()};
$('bm').onclick=()=>{s.b=0;draw()};$('by').onclick=()=>{s.b=1;draw()};
KEYS.forEach(x=>$('p'+x).onchange=e=>{const k=s.kids[s.i];k.p=KEYS.filter(z=>z===x?e.target.checked:k.p.includes(z)).join('');draw()});
$('nudge').onclick=()=>{s.kids.forEach(k=>k.p='wma');draw()};
$('go').onclick=()=>{const plan={billing:s.b?'yearly':'monthly',...best(s.kids,s.b)};if(checkout)checkout(plan);else{const text=plan.lines.map(l=>`${l.t} (${l.d}): ${usd(l.v)}`).join('\n')+`\nTotal ${usd(plan.total)} ${s.b?'a year':'a month'}`;$('msg').innerHTML=`Online checkout isn’t open yet. Your picks are saved on this device. <a href="mailto:info@thoughtlane.com?subject=Family%20plan&body=${encodeURIComponent(text)}">Email us this plan</a> at info@thoughtlane.com and we’ll help you start.`}};
$('demo').onclick=()=>{if(DEMO_URL)location.href=DEMO_URL;else $('dmsg').innerHTML='The demo isn’t open yet. <a href="mailto:info@thoughtlane.com?subject=Demo">Email us</a> and we’ll tell you when it is.'};
$('ctr').onclick=()=>{location.href=CONTACT_URL};
$('plans').innerHTML=PLANS.map((p,i)=>`<button type="button" data-i="${i}"><span>${p.t}</span><b>${usd(c(p.p[0]))} a month</b><small>${p.d}</small><small>or ${usd(c(p.p[1]))} a year</small></button>`).join('');
$('plans').onclick=e=>{const x=e.target.closest('button');if(!x)return;s.kids=PLANS[x.dataset.i].kids.map(k=>({...k}));s.i=0;draw();document.getElementById('build').scrollIntoView();$('bm').focus({preventScroll:true})};
const ok=d=>d&&Array.isArray(d.kids)&&d.kids.length&&d.kids.length<=MAX&&d.kids[d.i]&&d.kids.every(k=>typeof k.p==='string'&&k.g>=-1&&k.g<13);
const start=d=>{let o=d;if(!ok(o))try{o=JSON.parse(localStorage.getItem('plan-v1'))}catch{}if(ok(o))s=o;draw()};
start();
}
