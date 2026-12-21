const RAZORPAY_KEY="rzp_test_REPLACE_WITH_YOUR_KEY", BACKEND_ORDER_URL="";
const SERVICES=[
 {n:"Style Makeover",d:"A complete refresh of your wardrobe and personal style.",p:1999,i:"photo-1490481651871-ab68de25d43d"},
 {n:"Occasion Styling",d:"Weddings, parties and events — look unforgettable.",p:2499,i:"photo-1469334031218-e382a71b716b"},
 {n:"Personal Shopping",d:"Guided shopping that fits your taste and budget.",p:1499,i:"photo-1483985988355-763728e1935b"},
 {n:"Colour Analysis",d:"Discover the shades that make you glow.",p:999,i:"photo-1558769132-cb1aea458c5e"}];
// ADD STYLISTS HERE: {name:"Name",role:"Speciality",img:"photo url"}
const STYLISTS=[{name:"Stylist Name",role:"Role · Speciality",img:""},{name:"Stylist Name",role:"Role · Speciality",img:""},{name:"Stylist Name",role:"Role · Speciality",img:""}];
const $=id=>document.getElementById(id)||new Proxy({style:{},classList:{toggle(){}}},{set:(t,k,v)=>true,get:(t,k)=>t[k]}),inr=n=>'₹'+Math.round(n).toLocaleString('en-IN');
const U=i=>`https://images.unsplash.com/${i}?auto=format&fit=crop&w=800&q=80`;
if(document.getElementById('svcGrid'))$('svcGrid').innerHTML=SERVICES.map((s,k)=>`<div class="card"><div class="im"><img src="${U(s.i)}" alt="${s.n}"></div><div class="tx"><h3>${s.n}</h3><p>${s.d}</p><div class="price">${inr(s.p)}</div><br><a class="btn" onclick="pick(${k})">Book</a></div></div>`).join('');
if(document.getElementById('styGrid'))$('styGrid').innerHTML=STYLISTS.map(s=>`<div class="card"><div class="im">${s.img?`<img src="${s.img}">`:'<div class="photo" style="height:100%;aspect-ratio:auto">Photo</div>'}</div><div class="tx"><h3>${s.name}</h3><p>${s.role}</p></div></div>`).join('');
if(document.getElementById('service'))$('service').innerHTML=SERVICES.map((s,k)=>`<option value="${k}">${s.n} — ${inr(s.p)}</option>`).join('');
if(document.getElementById('stylist'))$('stylist').innerHTML='<option>Any available stylist</option>'+STYLISTS.filter(s=>!s.name.startsWith('Stylist Name')).map(s=>`<option>${s.name}</option>`).join('');
function calc(){const p=SERVICES[$('service').value].p,g=p*.18;$('sub').textContent=inr(p);$('gst').textContent=inr(g);$('total').textContent=inr(p+g)}
if(document.getElementById('service')){$('service').onchange=calc;calc();$('date').min=new Date().toISOString().split('T')[0]}
function pick(k){sessionStorage.setItem('ss_pick',k);go('book')}

const store={g:k=>JSON.parse(localStorage.getItem(k)||'null'),s:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
let mode='login';
const FILE={home:'index.html',services:'services.html',stylists:'stylists.html',book:'book.html',login:'login.html',account:'account.html',contact:'contact.html'};
function go(p){location.href=FILE[p]}
function init(){const pg=document.body.dataset.page,u=store.g('ss_session');
 if((pg==='book'||pg==='account')&&!u){sessionStorage.setItem('ss_next',pg);return location.replace('login.html')}
 if(pg==='login'&&u)return location.replace('account.html');
 document.querySelectorAll('nav a[data-p]').forEach(a=>a.classList.toggle('on',a.dataset.p===pg));
 navAuth();
 if(pg==='login')setMode(mode);
 if(pg==='book'){$('name').value=u.name;$('email').value=u.email;const k=sessionStorage.getItem('ss_pick');if(k!==null){$('service').value=k;calc();sessionStorage.removeItem('ss_pick')}}
 if(pg==='account'){renderAcc()}}
function navAuth(){const u=store.g('ss_session');$('authLink').innerHTML=u?`<a href="account.html">${u.name.split(' ')[0]}</a>`:`<a href="login.html">Login</a>`}
function setMode(m){if(!document.getElementById('aTitle'))return;mode=m;$('aTitle').textContent=m==='login'?'Login':'Create Account';$('aBtn').textContent=m==='login'?'Login':'Sign Up';$('nmWrap').style.display=m==='login'?'none':'block';$('aName').required=m!=='login';
 $('aAlt').innerHTML=m==='login'?'New here? <a onclick="setMode(\'signup\')">Create an account</a>':'Have an account? <a onclick="setMode(\'login\')">Login</a>';$('amsg').textContent=''}
async function hash(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
if(document.getElementById('authForm'))$('authForm').onsubmit=async e=>{e.preventDefault();const em=$('aEmail').value.trim().toLowerCase(),h=await hash($('aPass').value),users=store.g('ss_users')||{};
 if(mode==='signup'){if(users[em]){$('amsg').textContent='Account already exists. Please login.';return}users[em]={name:$('aName').value.trim(),h};store.s('ss_users',users)}
 else if(!users[em]||users[em].h!==h){$('amsg').textContent='Invalid email or password.';return}
 store.s('ss_session',{email:em,name:users[em].name});$('authForm').reset();const n=sessionStorage.getItem('ss_next')||'account';sessionStorage.removeItem('ss_next');go(n)};
function logout(){localStorage.removeItem('ss_session');go('home')}
function renderAcc(){const u=store.g('ss_session');$('hello').textContent='Hello, '+u.name;const b=(store.g('ss_bookings')||[]).filter(x=>x.email===u.email).reverse();
 $('bkList').innerHTML=b.length?b.map(x=>`<div class="bk"><div><h3>${x.service}</h3><p>${x.date} · ${x.time} · ${x.stylist}</p></div><div><strong>${inr(x.total)}</strong><p>Ref: ${x.ref}</p></div></div>`).join(''):'<p style="text-align:center">No bookings yet.</p>'}

if(document.getElementById('bookForm'))$('bookForm').onsubmit=async e=>{e.preventDefault();const s=SERVICES[$('service').value],total=s.p*1.18,u=store.g('ss_session');
 const opts={key:RAZORPAY_KEY,amount:Math.round(total*100),currency:"INR",name:"Saturn & Spice",description:s.n+" (incl. 18% GST)",
  prefill:{name:$('name').value,email:$('email').value,contact:$('phone').value},theme:{color:"#8a3b2a"},
  handler:r=>{const b=store.g('ss_bookings')||[];b.push({email:u.email,service:s.n,date:$('date').value,time:$('time').value,stylist:$('stylist').value,total,ref:r.razorpay_payment_id});store.s('ss_bookings',b);$('bookForm').reset();calc();go('account')}};
 if(BACKEND_ORDER_URL){const o=await fetch(BACKEND_ORDER_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({amount:opts.amount})}).then(r=>r.json());opts.order_id=o.order_id}
 try{new Razorpay(opts).open()}catch(err){$('bmsg').textContent='Payment gateway not loaded. Please try again.'}};
init();