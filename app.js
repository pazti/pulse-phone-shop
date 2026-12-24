const $=s=>document.querySelector(s), money=n=>'₦'+Number(n||0).toLocaleString('en-NG');
let products=[],bag=JSON.parse(localStorage.getItem('pulseBag')||'[]'),slide=0,current=null,sel={};
const slides=[['Your next phone, without the wahala','Genuine devices, clear prices and delivery across Nigeria.','Shop new arrivals'],['Free delivery from ₦500,000','Add your phone and accessories, watch the bag progress fill.','Start shopping'],['Accessories that finish the setup','Cases, chargers and audio, stocked beside every phone.','See accessories']];
function hero(){const s=slides[slide];$('#hero').innerHTML=`<div><h1>${s[0]}</h1><p>${s[1]}</p><button class="cta" onclick="document.getElementById('phones').scrollIntoView({behavior:'smooth'})">${s[2]} →</button></div>`;
$('#dots').innerHTML=slides.map((_,i)=>`<i class="${i===slide?'on':''}"></i>`).join('');}
setInterval(()=>{slide=(slide+1)%slides.length;hero()},5200);hero();
async function load(){try{const r=await fetch('/api/state');const d=await r.json();products=d.products||[]}catch{products=[]}render()}
function card(p){return `<button class="card" onclick="openProduct('${p.id}')"><div class="tile">${p.badge?`<span class="tag">${p.badge}</span>`:''}${p.image?`<img src="${p.image}" alt="${p.name}">`:'<div class="phoneArt"></div>'}</div><h3>${p.name}</h3><div class="muted">${(p.storage||[]).join(' · ')||p.category} ${p.stock<=0?'· Out of stock':''}</div><div class="price">${money(p.price)}</div></button>`}
function render(){const q=($('#q').value||'').toLowerCase();const list=products.filter(p=>p.name.toLowerCase().includes(q));
const ph=list.filter(p=>p.category!=='accessories'),ac=list.filter(p=>p.category==='accessories');
$('#phones').innerHTML=ph.length?ph.map(card).join(''):'<div class="empty">Catalogue being stocked. New phones will appear here as soon as admin adds them.</div>';
$('#accessories').innerHTML=ac.length?ac.map(card).join(''):'<div class="empty">Accessories coming soon.</div>';bagUI();
document.querySelectorAll('.reveal').forEach(el=>new IntersectionObserver(e=>e.forEach(x=>x.isIntersecting&&x.target.classList.add('in'))).observe(el));}
$('#q').oninput=render;
function bagUI(){const n=bag.reduce((a,i)=>a+i.qty,0),t=bag.reduce((a,i)=>a+i.price*i.qty,0);$('#bagCount').textContent=n;$('#bagTotal').textContent=money(t);localStorage.setItem('pulseBag',JSON.stringify(bag))}
window.openProduct=id=>{current=products.find(p=>p.id===id);sel={colour:(current.colours||['Black'])[0],storage:(current.storage||[])[0]||'',qty:1};drawProduct();$('#modalWrap').hidden=false};
function drawProduct(){const p=current;$('#modal').innerHTML=`<div class="tile" style="height:280px">${p.image?`<img src="${p.image}">`:'<div class="phoneArt"></div>'}</div><h2>${p.name}</h2><p class="muted">${p.blurb||''}</p><div class="price" style="font-size:22px">${money(p.price)}</div>
<label>Colour</label><div class="chips">${(p.colours||['Black']).map(c=>`<button class="chip ${sel.colour===c?'on':''}" onclick="sel.colour='${c}';drawProduct()">${c}</button>`).join('')}</div>
${p.storage?.length?`<label>Storage</label><div class="chips">${p.storage.map(c=>`<button class="chip ${sel.storage===c?'on':''}" onclick="sel.storage='${c}';drawProduct()">${c}</button>`).join('')}</div>`:''}
<label>Quantity</label><div class="qty" style="margin:8px 0"><button onclick="sel.qty=Math.max(1,sel.qty-1);drawProduct()">−</button><b>${sel.qty}</b><button onclick="sel.qty=Math.min(10,sel.qty+1);drawProduct()">+</button></div>
<button class="pill white" ${p.stock<=0?'disabled':''} onclick="addBag()">${p.stock<=0?'Out of stock':'Add to bag'}</button><button class="pill outline" onclick="closeModal()">Keep shopping</button>`}
window.closeModal=()=>$('#modalWrap').hidden=true;document.querySelector('[data-close-modal]').onclick=closeModal;
window.addBag=()=>{bag.push({id:current.id,name:current.name,price:current.price,...sel});bagUI();closeModal();openBag()};
function openBag(){const sub=bag.reduce((a,i)=>a+i.price*i.qty,0),pct=Math.min(100,sub/500000*100);
$('#sheet').innerHTML=`<h2 style="margin-top:0">Cart</h2><div class="accent">${sub>=500000?'Free delivery unlocked':'Free delivery from ₦500,000'}</div><div class="progress" style="margin:10px 0 4px"><i style="width:${pct}%"></i></div><div class="row muted"><span>${money(sub)}</span><span>₦500,000</span></div>
${bag.length?bag.map((i,x)=>`<div class="row"><div><b>${i.name}</b><div class="muted">${i.colour} ${i.storage}</div></div><div style="text-align:right"><b>${money(i.price*i.qty)}</b><div class="qty"><button onclick="chg(${x},-1)">−</button>${i.qty}<button onclick="chg(${x},1)">+</button><button onclick="chg(${x},-99)">🗑</button></div></div></div>`).join(''):'<p class="muted">Your bag is empty.</p>'}
<div class="row"><span>Subtotal</span><b>${money(sub)}</b></div><div class="row muted"><span>Shipping</span><span>…</span></div><div class="row muted"><span>Tax</span><span>…</span></div>
<button class="pill white" ${bag.length?'':'disabled'} onclick="checkout()">Checkout</button><button class="pill outline" onclick="closeSheet()">Keep shopping</button>`;$('#sheetWrap').hidden=false}
window.chg=(x,d)=>{if(d===-99||bag[x].qty+d<1)bag.splice(x,1);else bag[x].qty+=d;bagUI();openBag()};
window.closeSheet=()=>$('#sheetWrap').hidden=true;document.querySelector('[data-close]').onclick=closeSheet;
document.querySelectorAll('.bagBtn').forEach(b=>b.onclick=openBag);
window.checkout=()=>{closeSheet();$('#shopView').hidden=true;$('#adminView').hidden=true;const v=$('#checkoutView');v.hidden=false;const sub=bag.reduce((a,i)=>a+i.price*i.qty,0);
v.innerHTML=`<button class="cta" onclick="home()">← Back</button><h2>CHECKOUT</h2><div class="panel"><b>Order details (${bag.reduce((a,i)=>a+i.qty,0)})</b>
<div class="row"><span>Subtotal</span><b>${money(sub)}</b></div><div class="row muted"><span>Shipping</span><span id="shipVal">…</span></div><div class="row"><b>Total due</b><b id="totalVal">…</b></div>
<label>Promo code</label><input class="field" id="promo" placeholder="WELCOME10"></div>
<div class="panel"><h3>Shipping address</h3><label>Full name</label><input class="field" id="cname"><label>Phone</label><input class="field" id="cphone"><label>Address</label><input class="field" id="caddr" placeholder="Street, city, state"></div>
<div class="panel"><h3>Delivery method</h3><select class="field" id="delivery"><option value="">Choose delivery</option><option value="standard">Standard delivery</option><option value="express">Express delivery · ₦15,000</option><option value="pickup">Store pickup · Free</option></select>
<h3>Payment method</h3><p class="muted">Demo checkout. No real payment is taken until a payment provider is configured.</p><label>Card number (demo)</label><input class="field" id="card" placeholder="4242 4242 4242 4242"></div>
<p class="muted" style="text-align:center;font-size:11px">By completing purchase you agree to Pulse terms.</p>
<button class="pill white" id="payBtn" disabled onclick="pay()">Complete purchase</button><p id="payMsg" class="muted"></p>`;
const upd=()=>{const d=$('#delivery').value,ready=$('#cname').value&&$('#caddr').value&&d&&$('#card').value.length>=12;$('#payBtn').disabled=!ready;
if(d){const ship=d==='express'?15000:d==='pickup'?0:(sub>=500000?0:8000);$('#shipVal').textContent=money(ship);$('#totalVal').textContent=money(sub+ship)}};
v.querySelectorAll('input,select').forEach(e=>e.oninput=upd);scrollTo(0,0)};
window.home=()=>{$('#checkoutView').hidden=true;$('#adminView').hidden=true;$('#shopView').hidden=false;load()};
window.pay=async()=>{$('#payBtn').disabled=true;$('#payMsg').textContent='Placing order…';
const r=await fetch('/api/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({items:bag,customer:{name:$('#cname').value,phone:$('#cphone').value,address:$('#caddr').value},delivery:$('#delivery').value,promo:$('#promo').value.trim().toUpperCase()})});
const d=await r.json();if(!r.ok){$('#payMsg').textContent=d.error;$('#payBtn').disabled=false;return}
bag=[];bagUI();$('#checkoutView').innerHTML=`<div class="panel" style="text-align:center;padding:44px"><div style="font-size:44px">✓</div><h2>Order complete</h2><p class="muted">Order ${d.order.id} · ${money(d.order.total)} · ${d.order.status}</p><button class="pill white" onclick="home()">Continue shopping</button></div>`};
/* Admin */
let token=sessionStorage.getItem('pulseAdmin')||'';
async function adminApi(body){const r=await fetch('/api/admin',{method:'POST',headers:{'content-type':'application/json','x-admin-token':token},body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(d.error);return d}
window.admin=async()=>{$('#shopView').hidden=true;$('#checkoutView').hidden=true;const v=$('#adminView');v.hidden=false;
if(!token){v.innerHTML=`<button class="cta" onclick="home()">← Shop</button><h2>Admin</h2><div class="panel"><label>Admin password</label><input type="password" class="field" id="apw"><button class="pill white" onclick="login()">Sign in</button><p class="muted" id="amsg"></p></div>`;return}
try{const d=await adminApi({action:'list'});drawAdmin(d)}catch(e){token='';sessionStorage.removeItem('pulseAdmin');admin()}};
window.login=async()=>{try{const d=await adminApi({action:'login',password:$('#apw').value});token=d.token;sessionStorage.setItem('pulseAdmin',token);admin()}catch(e){$('#amsg').textContent=e.message}};
function drawAdmin(d){const rev=d.orders.reduce((a,o)=>a+o.total,0);
$('#adminView').innerHTML=`<button class="cta" onclick="home()">← Shop</button><h2>Admin</h2><p class="muted">${d.backend} · ${d.configured?'persisted':'not configured yet, in memory only. Set Rizzbase env vars in Vercel.'}</p>
<div class="grid3"><div><b>${d.products.length}</b><p>Products</p></div><div><b>${d.orders.length}</b><p>Orders</p></div><div><b>${money(rev)}</b><p>Order value</p></div></div>
<div class="panel"><h3>Add or edit product</h3><input type="hidden" id="pid"><label>Name</label><input class="field" id="pname"><label>Category</label><select class="field" id="pcat"><option value="phones">Phones</option><option value="accessories">Accessories</option></select>
<label>Price ₦</label><input type="number" class="field" id="pprice"><label>Stock</label><input type="number" class="field" id="pstock" value="1"><label>Badge</label><input class="field" id="pbadge" placeholder="NEW">
<label>Colours, comma separated</label><input class="field" id="pcolours" value="Black"><label>Storage, comma separated</label><input class="field" id="pstorage" placeholder="128GB, 256GB">
<label>Image URL</label><input class="field" id="pimage"><label>Blurb</label><textarea class="field" id="pblurb"></textarea>
<button class="pill white" onclick="saveProduct()">Save product</button><p class="muted" id="pmsg"></p></div>
<div class="panel"><h3>Products</h3>${d.products.length?`<table><tr><th>Name</th><th>Price</th><th>Stock</th><th></th></tr>${d.products.map(p=>`<tr><td>${p.name}</td><td>${money(p.price)}</td><td>${p.stock}</td><td><button class="chip" onclick='editProduct(${JSON.stringify(p)})'>Edit</button> <button class="chip" onclick="delProduct('${p.id}')">Delete</button></td></tr>`).join('')}</table>`:'<p class="muted">No products yet. Demo items were removed.</p>'}</div>
<div class="panel"><h3>Orders</h3>${d.orders.length?`<table><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr>${d.orders.map(o=>`<tr><td>${o.id}<div class="muted">${o.items.map(i=>i.name+' ×'+i.qty).join(', ')}</div></td><td>${o.customer.name}<div class="muted">${o.customer.phone||''}</div></td><td>${money(o.total)}</td><td><select onchange="orderStatus('${o.id}',this.value)">${['pending payment','paid','shipped','delivered','cancelled'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</table>`:'<p class="muted">No orders yet.</p>'}</div>`}
window.editProduct=p=>{$('#pid').value=p.id;$('#pname').value=p.name;$('#pcat').value=p.category;$('#pprice').value=p.price;$('#pstock').value=p.stock;$('#pbadge').value=p.badge||'';$('#pcolours').value=(p.colours||[]).join(', ');$('#pstorage').value=(p.storage||[]).join(', ');$('#pimage').value=p.image||'';$('#pblurb').value=p.blurb||'';scrollTo(0,300)};
window.saveProduct=async()=>{try{const d=await adminApi({action:'saveProduct',product:{id:$('#pid').value||undefined,name:$('#pname').value,category:$('#pcat').value,price:$('#pprice').value,stock:$('#pstock').value,badge:$('#pbadge').value,colours:$('#pcolours').value.split(',').map(s=>s.trim()).filter(Boolean),storage:$('#pstorage').value.split(',').map(s=>s.trim()).filter(Boolean),image:$('#pimage').value,blurb:$('#pblurb').value}});drawAdmin({...d,backend:'Rizzbase Cloud encrypted object',configured:d.persisted})}catch(e){$('#pmsg').textContent=e.message}};
window.delProduct=async id=>{const d=await adminApi({action:'deleteProduct',id});drawAdmin({...d,backend:'Rizzbase Cloud encrypted object',configured:d.persisted})};
window.orderStatus=async(id,status)=>{await adminApi({action:'orderStatus',id,status})};
$('#adminBtn').onclick=admin;
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-nav]').forEach(x=>x.classList.remove('on'));b.classList.add('on');
if(b.dataset.nav==='admin')admin();else if(b.dataset.nav==='compare'){alert(products.length?'Compare opens from any product card.':'Add products in Admin first, then compare them here.')}else home()});
load();
