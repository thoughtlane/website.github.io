{
// The prices of today come from Administration through js/prices.js. The typed ones are for when that can't be read.
// When a price changes, change it here, in the plan list in pricing/family-pricing.html too and in its structured data near the top. Search engines and AI assistants read it there.
// Edit prices here: [monthly, yearly]
const PRICE={w:[5.99,58],m:[9.99,96],a:[9.99,96],wm:[13.99,135],wa:[13.99,135],ma:[16.99,164],wma:[20.99,202]};
const FAMILY=[28.99,279],EXTRA=[7.99,77],MAX=6;
// The same plans in Canadian dollars, from the same list. Null until it has come: the rate is set in Administration, and nothing is typed here.
let CA=null;const US={...PRICE,all:FAMILY,extra:EXTRA};
const today=()=>{const put=window.tlPrices?.put;if(!put)return;const ca=window.tlPrices.cad,all=ca&&Object.keys(US).map(k=>[k,ca('family-'+k)]);CA=all&&all.every(x=>x[1])?Object.fromEntries(all):null;for(const k in PRICE)put(PRICE[k],'family-'+k);put(FAMILY,'family-all');put(EXTRA,'family-extra')};
today();
// The trial starts by making an account, with no card. site.js keeps a referral code in the tl_ref cookie, and it goes along here too.
const SIGNUP='https://myclassroom.thoughtlane.com/login?mode=signup&as=parent';
const signUp=()=>{const ref=/(?:^|; )tl_ref=([0-9A-Z]{4,20})(?:;|$)/.exec(document.cookie)?.[1];return SIGNUP+(ref?'&ref='+ref:'')};
const CONTACT_URL='tutoring-centre-pricing.html';
const NAME={w:'Wonderskoot',m:'Mathwise',a:'Adapatilla'},KEYS=['w','m','a'],$=i=>document.getElementById(i),c=n=>Math.round(n*100);
const amount=n=>'$'+(n%100?(n/100).toFixed(2):(n/100).toLocaleString('en-US'));
// T: the plans in the money that the page shows now. The switch is in js/prices.js.
const inCad=()=>!!CA&&window.tlPrices?.currency?.()==='cad',now=()=>inCad()?CA:US,cash=n=>(inCad()?'CA':'US')+amount(n);
const title=k=>k==='wma'?'All Access':[...k].map(x=>NAME[x]).join(' + ');
const key=k=>KEYS.filter(x=>k.p.includes(x)).join('');
let s={b:0,i:0,kids:[{g:6,p:'wm'}]};
function best(kids,b,T=now()){
  const all=kids.map((k,i)=>({n:'Child '+(i+1),k:key(k)})).filter(x=>x.k).sort((x,y)=>T[y.k][b]-T[x.k][b]);
  const one=x=>({t:title(x.k),d:x.n,v:c(T[x.k][b])}),sum=l=>l.reduce((t,x)=>t+x.v,0);
  let lines=all.map(one);
  for(let n=2;n<=all.length;n++){
    const l=[{t:'Family All Access',d:'All three products for '+all.slice(0,2).map(x=>x.n).join(' and '),v:c(T.all[b])},
      ...all.slice(2,n).map(x=>({t:'Extra child',d:x.n+', all three products',v:c(T.extra[b])})),...all.slice(n).map(one)];
    if(sum(l)<sum(lines))lines=l;
  }
  return{lines,total:sum(lines)};
}
const PLANS=['w','m','a','wm','wa','ma','wma'].map(k=>({t:title(k),d:{w:'Ages 2 to grade 12',m:'Grade 5 and up',a:'Grade 5 and up',ma:'Grade 5 and up',wma:'Best value from grade 5'}[k]||'Grade 5 and up',k,kids:[{g:k==='w'?2:6,p:k}]}))
  .concat({t:'Family All Access',d:'2 children, all three products',k:'all',kids:[{g:2,p:'wma'},{g:6,p:'wma'}]});
$('grade').innerHTML=Array.from({length:14},(_,i)=>i-1).map(g=>`<option value="${g}">${g<0?'Preschool':g?'Grade '+g:'Kindergarten'}</option>`).join('');
$('nums').innerHTML=['Pre','K',...Array.from({length:12},(_,g)=>g+1)].map(g=>`<span>${g}</span>`).join('');
function draw(){
  const b=s.b,k=s.kids[s.i],u=b?'a year':'a month',r=best(s.kids,b),T=now();
  $('kids').innerHTML=s.kids.map((_,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===s.i}">Child ${i+1}</button>`).join('')+(s.kids.length<MAX?'<button type="button" data-i="add">Add a child</button>':'');
  $('bm').setAttribute('aria-pressed',!b);$('by').setAttribute('aria-pressed',!!b);
  $('gl').textContent=`Child ${s.i+1} is in`;$('grade').value=k.g;$('rm').hidden=s.kids.length<2;
  KEYS.forEach(x=>{const on=k.p.includes(x);$('p'+x).checked=on;$('t'+x).textContent=on?'Added':'Add';$('c'+x).innerHTML=`${cash(c(T[x][b]))} <small>${u}</small>`;if(x!=='w')$('w'+x).hidden=k.g>4});
  $('lines').innerHTML=r.lines.map(l=>`<li><span>${l.t}<small>${l.d}</small></span><b>${cash(l.v)}</b></li>`).join('')||'<li>Add a product to see your price.</li>';
  $('tot').innerHTML=`${cash(r.total)} <small>${u}</small>`;$('mt').innerHTML=`<b>${cash(r.total)}</b> ${u}`;
  const m=best(s.kids,0).total,y=best(s.kids,1).total,yr=cash(m*12-y);
  $('per').textContent=!r.total?'':b?`Works out at ${cash(Math.round(y/12))} a month. Billed once a year.`:'Billed monthly. Cancel any time.';
  $('save').textContent=!r.total?'':b?`You save ${yr} a year compared with paying monthly.`:`Pay yearly and save ${yr} a year.`;
  const every=s.kids.map(x=>({...x,p:'wma'})),more=best(every,b).total-r.total,us=best(every,b,US).total-best(s.kids,b,US).total;
  $('nudge').hidden=!(r.total&&us>0&&us<=(b?7000:701));
  $('nudge').textContent=`Get all three products${s.kids.length>1?' for every child':''} for ${cash(more)} more`;
  $('first').textContent='The trial needs no card, and nothing is charged when it ends.'+(r.total?` If you want to go on after that, you choose a plan yourself. This one is ${cash(r.total)} ${u} plus any tax, and renews until you cancel.`:'');
  try{localStorage.setItem('plan-v1',JSON.stringify(s))}catch{}
  
}
$('kids').onclick=e=>{const i=e.target.dataset.i;if(!i)return;if(i==='add'){s.kids.push({g:3,p:'w'});s.i=s.kids.length-1}else s.i=+i;draw();$('kids').querySelector('[aria-pressed=true]').focus()};
$('rm').onclick=()=>{s.kids.splice(s.i,1);s.i=Math.max(0,s.i-1);draw()};
$('grade').onchange=e=>{s.kids[s.i].g=+e.target.value;draw()};
$('bm').onclick=()=>{s.b=0;draw()};$('by').onclick=()=>{s.b=1;draw()};
KEYS.forEach(x=>$('p'+x).onchange=e=>{const k=s.kids[s.i];k.p=KEYS.filter(z=>z===x?e.target.checked:k.p.includes(z)).join('');draw()});
$('nudge').onclick=()=>{s.kids.forEach(k=>k.p='wma');draw()};
$('go').onclick=()=>{location.href=signUp()};
// Payments open with one setting at myclassroom (BILLING_CHECKOUT). Its price list says so, and is asked on each click. Until then, or when it can't be reached, we say that we can't take payments yet.
const LIVE='https://myclassroom.thoughtlane.com/',LATER='Payments open in a couple of days. You can start the 14-day free limited trial now. It needs no card.';
$('subscribe').onclick=async()=>{
  const b=$('subscribe');b.disabled=true;$('msg').textContent='';
  let open=false;
  try{const r=await fetch(LIVE+'prices.json',{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout?.(8000)});open=r.ok&&(await r.json()).payments===true}catch{}
  b.disabled=false;
  if(open)location.href=LIVE+'administration/plan.html?plan='+s.kids.map(key).filter(Boolean).join(',')+'&billing='+(s.b?'yearly':'monthly')+(CA?'&currency='+(inCad()?'cad':'usd'):'');
  else $('msg').textContent=LATER;
};
// The demo is the free limited trial. The address in the page works without this; with it, a referral code goes along.
$('demo').onclick=()=>{$('demo').href=signUp()};
$('ctr').onclick=()=>{location.href=CONTACT_URL};
const price=(p,b)=>cash(c(now()[p.k][b]));
const cards=()=>{$('plans').innerHTML=PLANS.map((p,i)=>`<button type="button" data-i="${i}"><span>${p.t}</span><b>${price(p,0)} a month</b><small>${p.d}</small><small>or ${price(p,1)} a year</small></button>`).join('')};
cards();
$('plans').onclick=e=>{const x=e.target.closest('button');if(!x)return;s.kids=PLANS[x.dataset.i].kids.map(k=>({...k}));s.i=0;draw();document.getElementById('build').scrollIntoView();$('bm').focus({preventScroll:true})};
const ok=d=>d&&Array.isArray(d.kids)&&d.kids.length&&d.kids.length<=MAX&&d.kids[d.i]&&d.kids.every(k=>typeof k.p==='string'&&k.g>=-1&&k.g<13);
const start=d=>{let o=d;if(!ok(o))try{o=JSON.parse(localStorage.getItem('plan-v1'))}catch{}if(ok(o))s=o;draw()};
start();
window.tlPrices?.onChange(()=>{today();cards();draw()});
}
