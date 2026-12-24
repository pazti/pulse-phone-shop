const $=s=>document.querySelector(s), money=n=>'₦'+Number(n||0).toLocaleString('en-NG');
const imgSrc=u=>(window.PULSE_ASSETS&&window.PULSE_ASSETS[u])||u||'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let products=[],bag=[];try{bag=JSON.parse(localStorage.getItem('pulseBag')||'[]')}catch{bag=[]}
let slide=0,current=null,sel={},shopFilter='all',shopSort='featured',shopQuery='',promoApplied='',discountPct=0,lastView='homeView',routeStack=[];
const FREE=150000;
const backIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 5.5-6.5 6.5 6.5 6.5"/></svg>';
const closeIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const backBtn=(label='Back')=>`<button type="button" class="backBtn" onclick="goBack()" aria-label="Go back">${backIcon}<span>${label}</span></button>`;
const bagIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 8h15l-1.5 9h-12L5 3H2"/><circle cx="9" cy="20" r="1.4" fill="currentColor"/><circle cx="17" cy="20" r="1.4" fill="currentColor"/></svg>';
const slides=[
 {kicker:'Launch offer',title:'iPhone 16 Pro.<br>Titanium. Pro. Yours.',sub:'Save ₦250,000 this week. Free delivery over ₦150,000.',cta:'Shop iPhone',from:'From ₦1,850,000',img:'/assets/iphone16pro.png',id:'iphone-16-pro'},
 {kicker:'Galaxy AI inside',title:'Galaxy S25 Ultra.<br>200MP. S Pen. No limits.',sub:'Trade in your old phone and pay the difference.',cta:'Shop Samsung',from:'From ₦1,720,000',img:'/assets/s25ultra.png',id:'galaxy-s25-ultra'},
 {kicker:'Accessories from ₦18,500',title:'Sound that shuts<br>the world out.',sub:'Pulse Buds Pro with adaptive noise cancelling.',cta:'Shop accessories',from:'From ₦68,500',img:'/assets/earbuds.png',id:'pulse-buds-pro'}];
function hero(){const s=slides[slide];
 $('#hero').innerHTML=`<div class="heroCopy"><span class="kicker">${s.kicker}</span><h1>${s.title}</h1><p>${s.sub}</p>
 <div class="heroActions"><button class="heroCta" onclick="openProduct('${s.id}')">${s.cta} →</button><span class="heroFrom">${s.from}</span></div>
 <div class="heroDots">${slides.map((_,i)=>`<button aria-label="Slide ${i+1}" class="${i===slide?'on':''}" onclick="goSlide(${i})"></button>`).join('')}</div></div>
 <div class="heroImg"><img src="${imgSrc(s.img)}" alt=""></div>`;}
window.goSlide=i=>{slide=i;hero()};
setInterval(()=>{if(!$('#homeView').hidden){slide=(slide+1)%slides.length;hero()}},5200);hero();
async function load(){try{const r=await fetch('/api/state');const d=await r.json();products=(d.products||[]).sort((a,b)=>(a.sort||99)-(b.sort||99))}catch{products=[]}renderHome()}
const storageLabel=p=>{const s=(p.storage||[])[0];return s?(typeof s==='string'?s:s.label):''};
function card(p){const out=p.stock<=0;
 return `<div class="card"><button style="all:unset;cursor:pointer;display:block;width:100%" onclick="openProduct('${p.id}')">
 <div class="tile">${p.badge?`<span class="tag">${esc(p.badge)}</span>`:''}${out?'<span class="stockTag out">Sold out</span>':p.stock<=10?`<span class="stockTag">Only ${p.stock} left</span>`:''}
 <img src="${esc(imgSrc(p.image))}" alt="${esc(p.name)}" loading="lazy"></div>
 <div class="cardBody"><div class="cardTop"><h3>${esc(p.name)}</h3>${p.rating?`<span class="rating"><b>★</b> ${p.rating}</span>`:''}</div>
 <div class="muted">${esc(p.brand||'')}${storageLabel(p)?' · from '+esc(storageLabel(p)):''}</div>
 <div class="priceLine">${money(p.price)}${p.compareAt>p.price?`<s>${money(p.compareAt)}</s>`:''}</div></div></button>
 <button class="addBtn" ${out?'disabled':''} onclick="quickAdd('${p.id}')">${bagIcon}${out?'Sold out':'Add to bag'}</button></div>`}
function renderHome(){
 const ph=products.filter(p=>p.category!=='accessories'),ac=products.filter(p=>p.category==='accessories');
 $('#phones').innerHTML=ph.length?ph.map(card).join(''):'<p class="muted">Catalogue loading…</p>';
 $('#accessories').innerHTML=ac.length?ac.map(card).join(''):'<p class="muted">Accessories coming soon.</p>';
 bagUI();observeReveals();}
function observeReveals(){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
 document.querySelectorAll('.reveal:not(.in)').forEach(el=>io.observe(el));}
function show(view,hash){lastView=view;['homeView','shopView','detailView','checkoutView','adminView'].forEach(v=>$('#'+v).hidden=v!==view);
 document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('on',
  (view==='homeView'&&b.dataset.nav==='home')||(view==='shopView'&&b.dataset.nav==='shop')||(view==='adminView'&&b.dataset.nav==='admin')));
 if(hash!==undefined){const target=hash?'#'+hash:location.pathname;
  if(location.hash!==(hash?'#'+hash:'')){history.pushState(null,'',target);routeStack.push(hash||'');}}
 scrollTo({top:0,behavior:'instant'});}
window.goBack=()=>{closeSheet();
 if(routeStack.length>1){routeStack.pop();history.back();return;}
 if(lastView==='checkoutView'){openBag();return;}
 home();};
window.home=()=>{show('homeView','');renderHome();};
window.shopView=(focus,filter)=>{if(filter)shopFilter=filter;show('shopView',shopFilter==='all'?'shop':'shop/'+shopFilter);drawShop();
 if(focus)setTimeout(()=>{const q=$('#shopQ');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length);}},60);};
function drawShop(){const v=$('#shopView');
 v.innerHTML=`<div class="viewHead">${backBtn()}<div><h2>Shop all</h2><p>Phones and accessories in stock</p></div></div>
 <div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="shopQ" value="${esc(shopQuery)}" placeholder="Search phones, brands and accessories" aria-label="Search products">${shopQuery?`<button type="button" class="clearSearch" onclick="shopQuery='';drawShop()" aria-label="Clear search">${closeIcon}</button>`:''}</div>
 <div class="filterRow">${[['all','All'],['phones','Phones'],['accessories','Accessories']].map(([f,l])=>`<button class="chip ${shopFilter===f?'on':''}" onclick="shopFilter='${f}';history.replaceState(null,'','#shop'+('${f}'==='all'?'':'/${f}'));drawShop()">${l}</button>`).join('')}
 <select class="sortSel" id="sortSel" onchange="shopSort=this.value;drawShopGrid()">
 ${[['featured','Featured'],['low','Price low to high'],['high','Price high to low'],['rated','Top rated']].map(([s,l])=>`<option value="${s}" ${shopSort===s?'selected':''}>${l}</option>`).join('')}</select></div>
 <p class="muted" id="shopCount"></p><div class="grid" id="shopGrid"></div>`;
 $('#shopQ').oninput=e=>{shopQuery=e.target.value;drawShopGrid();};drawShopGrid();}
window.drawShop=drawShop;
window.drawShopGrid=()=>{const q=(shopQuery||'').trim().toLowerCase();
 let list=products.filter(p=>(shopFilter==='all'||p.category===shopFilter)&&((p.name+' '+(p.brand||'')).toLowerCase().includes(q)));
 if(shopSort==='low')list=[...list].sort((a,b)=>a.price-b.price);
 if(shopSort==='high')list=[...list].sort((a,b)=>b.price-a.price);
 if(shopSort==='rated')list=[...list].sort((a,b)=>(b.rating||0)-(a.rating||0));
 $('#shopCount').textContent=list.length+(list.length===1?' product':' products')+(q?` for “${shopQuery.trim()}”`:'');
 $('#shopGrid').innerHTML=list.length?list.map(card).join(''):`<div class="emptyState"><h3>No products found</h3><p class="muted">Try another name, or clear the search and filters.</p><button class="pill white" onclick="shopQuery='';shopFilter='all';drawShop()">Clear search and filters</button></div>`;};
function bagUI(){const n=bag.reduce((a,i)=>a+i.qty,0);
 const c=$('#bagCount');c.textContent=n;c.hidden=n===0;
 localStorage.setItem('pulseBag',JSON.stringify(bag));}
const unitPrice=(p,storage)=>{const o=(p.storage||[]).find(x=>(typeof x==='string'?x:x.label)===storage);
 return Number(p.price)+(o&&typeof o==='object'?Number(o.delta)||0:0);};
window.quickAdd=id=>{const p=products.find(x=>x.id===id);if(!p||p.stock<=0)return;
 const storage=storageLabel(p),colour=(p.colours||['Black'])[0];
 pushBag(p,colour,storage,1);openBag();};
function pushBag(p,colour,storage,qty){const price=unitPrice(p,storage);
 const ex=bag.find(i=>i.id===p.id&&i.colour===colour&&i.storage===storage);
 if(ex)ex.qty=Math.min(10,ex.qty+qty);
 else bag.push({id:p.id,name:p.name,brand:p.brand||'',image:p.image||'',colour,storage,qty,price});
 bagUI();}
window.openProduct=id=>{current=products.find(p=>p.id===id);if(!current){shopView();return}
 sel={colour:(current.colours||['Black'])[0],storage:storageLabel(current),qty:1};
 show('detailView','product/'+current.id);drawDetail();};
function drawDetail(){const p=current,price=unitPrice(p,sel.storage),out=p.stock<=0;
 const related=products.filter(x=>x.id!==p.id&&x.category===p.category).slice(0,6);
 $('#detailView').innerHTML=`<div class="viewHead">${backBtn()}<div><h2 class="viewTitleSmall">${esc(p.name)}</h2><p>${esc(p.brand||'Pulse')}</p></div></div>
 <div class="detailGrid"><div class="detailTile">${p.badge?`<span class="tag">${esc(p.badge)}</span>`:''}<img src="${esc(imgSrc(p.image))}" alt="${esc(p.name)}"></div>
 <div><div class="detailBrand">${esc(p.brand||'')}</div><h2>${esc(p.name)}</h2>
 <div class="muted">${p.rating?`<span class="rating"><b>★</b> ${p.rating}</span> · `:''}${out?'Sold out':p.stock+' in stock'}</div>
 <div class="detailPrice">${money(price)}${p.compareAt>p.price?` <s>${money(p.compareAt)}</s>`:''}</div>
 <div class="muted">or ${money(Math.round(price/12))} a month for 12 months</div>
 <p class="muted" style="line-height:1.6;margin-top:16px">${esc(p.blurb||'')}</p>
 <label class="lab">Colour</label><div class="filterRow" style="margin:0">${(p.colours||['Black']).map(c=>`<button class="chip ${sel.colour===c?'on':''}" onclick="sel.colour='${esc(c)}';drawDetail()">${esc(c)}</button>`).join('')}</div>
 ${(p.storage||[]).length?`<label class="lab">Storage</label><div class="storageTiles">${p.storage.map(o=>{const l=typeof o==='string'?o:o.label;return `<button class="${sel.storage===l?'on':''}" onclick="sel.storage='${esc(l)}';drawDetail()"><b>${esc(l)}</b><small>${money(unitPrice(p,l))}</small></button>`}).join('')}</div>`:''}
 <label class="lab">Quantity</label><div class="qty"><button aria-label="Reduce quantity" ${sel.qty<=1?'disabled':''} onclick="sel.qty=Math.max(1,sel.qty-1);drawDetail()">−</button><b aria-live="polite">${sel.qty}</b><button aria-label="Increase quantity" ${sel.qty>=Math.min(10,p.stock)?'disabled':''} onclick="sel.qty=Math.min(10,${p.stock},sel.qty+1);drawDetail()">+</button></div>${p.stock<=10&&!out?`<span class="stockHint">Only ${p.stock} left</span>`:''}
 <div class="detailActions"><button class="pill lime" ${out?'disabled':''} onclick="addCurrent(false)">${out?'Sold out':'Add to bag · '+money(price*sel.qty)}</button>
 <button class="pill white" ${out?'disabled':''} onclick="addCurrent(true)">Buy now</button></div>
 <div style="margin-top:24px">
 <div class="benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/></svg>Free delivery on orders over ₦150,000</div>
 <div class="benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6Z"/><path d="m9 12 2 2 4-4"/></svg>1 year warranty included</div>
 <div class="benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/></svg>Sealed, genuine device with receipt</div></div>
 </div></div>
 ${related.length?`<section><div class="secHead"><div><h2>You may also like</h2></div></div><div class="rail">${related.map(card).join('')}</div></section>`:''}`;}
window.drawDetail=drawDetail;
window.addCurrent=buyNow=>{pushBag(current,sel.colour,sel.storage,sel.qty);if(buyNow)checkout();else openBag();};
const subtotal=()=>bag.reduce((a,i)=>a+i.price*i.qty,0);
function openBag(){const sub=subtotal(),pct=Math.min(100,sub/FREE*100);
 $('#sheet').innerHTML=`<div class="sheetHandle" aria-hidden="true"></div><div class="sheetHead"><h2>Your bag <span>${bag.reduce((a,i)=>a+i.qty,0)} ${bag.reduce((a,i)=>a+i.qty,0)===1?'item':'items'}</span></h2><button class="closeBtn" onclick="closeSheet()" aria-label="Close bag">${closeIcon}</button></div>
 ${bag.length?`<p class="freeMsg">${sub>=FREE?'<b>Free delivery unlocked</b>':`Add <b>${money(FREE-sub)}</b> more for free delivery`}</p>
 <div class="progress"><i style="width:${pct}%"></i></div>
 ${bag.map((i,x)=>`<div class="bagRow"><div class="bagThumb"><img src="${esc(imgSrc(i.image))}" alt=""></div>
 <div class="bagInfo"><b>${esc(i.name)}</b><div class="muted">${esc(i.colour)}${i.storage?' · '+esc(i.storage):''}</div>
 <div class="qty qtySmall"><button aria-label="Reduce quantity" onclick="chg(${x},-1)">−</button><b>${i.qty}</b><button aria-label="Increase quantity" onclick="chg(${x},1)">+</button></div>
 <button class="removeBtn" onclick="chg(${x},-99)">Remove</button></div>
 <b>${money(i.price*i.qty)}</b></div>`).join('')}
 <div class="totals"><div class="row"><span>Subtotal</span><b>${money(sub)}</b></div>
 <div class="row muted"><span>Delivery</span><span>Calculated at checkout</span></div>
 <div class="row muted"><span>Taxes</span><span>Calculated at checkout</span></div>
 <div class="row total"><span>Estimated total</span><span>${money(sub)}</span></div></div>
 <button class="pill white" style="margin-top:16px" onclick="checkout()">Checkout</button>
 <button class="pill" style="background:none;color:#f5f5f2" onclick="closeSheet()">Continue shopping</button>`
 :`<div class="emptyBag"><div class="circle">${bagIcon}</div><h3>Your bag is empty</h3><p class="muted">Add a phone or accessory to get started.</p>
 <button class="pill white" onclick="closeSheet();shopView()">Continue shopping</button></div>`}`;
 $('#sheetWrap').hidden=false;document.body.style.overflow='hidden';}
window.openBag=openBag;
window.chg=(x,d)=>{const p=products.find(y=>y.id===bag[x]?.id);const cap=Math.min(10,p?p.stock:10);if(d===-99||bag[x].qty+d<1)bag.splice(x,1);else bag[x].qty=Math.min(cap,bag[x].qty+d);bagUI();openBag();};
window.closeSheet=()=>{$('#sheetWrap').hidden=true;document.body.style.overflow='';};
document.querySelector('[data-close]').onclick=closeSheet;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheetWrap').hidden)closeSheet();});
document.querySelectorAll('.bagBtn').forEach(b=>b.onclick=openBag);
let co={delivery:'standard',payment:'transfer',open:true};
window.checkout=()=>{if(!bag.length){openBag();return;}closeSheet();show('checkoutView','checkout');drawCheckout();};
function drawCheckout(){const sub=subtotal(),count=bag.reduce((a,i)=>a+i.qty,0);
 $('#checkoutView').innerHTML=`<div class="checkoutWrap">
 <div class="viewHead">${backBtn()}<div><h2>Checkout</h2><p>Your details, delivery and payment</p></div>
 <span class="secureNote"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Secure checkout</span></div>
 <div class="panel"><button class="panelHead" onclick="co.open=!co.open;drawCheckoutKeep()"><h3>Order details (${count})</h3><span class="chev ${co.open?'open':''}">⌄</span></button>
 <div id="orderRows" ${co.open?'':'hidden'}>${bag.map(i=>`<div class="orderRow"><div class="orderThumb"><img src="${esc(imgSrc(i.image))}" alt=""></div>
 <div style="flex:1"><b style="font-size:14px">${esc(i.name)}</b><div class="muted small">${esc(i.colour)}${i.storage?' · '+esc(i.storage):''} · Qty ${i.qty}</div></div><b>${money(i.price*i.qty)}</b></div>`).join('')}</div></div>
 <div class="panel"><h3>Promo code</h3><div class="promoRow"><input class="field" id="promo" value="${esc(promoApplied)}" placeholder="Try WELCOME10" onkeydown="if(event.key==='Enter'){event.preventDefault();applyPromo();}"><button onclick="applyPromo()">Apply</button></div><p class="msg" id="promoMsg"></p></div>
 <div class="panel"><h3>Your details</h3>
 <p class="muted small" style="margin:0 0 14px">We will call or WhatsApp you on the number you give us to confirm your order, payment and delivery. Please use a number you can be reached on.</p>
 <div class="formGrid">
 <label>Full name *<input class="field" id="cname" autocomplete="name" placeholder="Your full name"></label>
 <label>Email<input class="field" id="cemail" type="email" autocomplete="email" placeholder="you@example.com"></label>
 <label>Phone number<input class="field" id="cphone" type="tel" inputmode="tel" autocomplete="tel" placeholder="0803 000 0000"></label>
 <label>WhatsApp number<input class="field" id="cwhatsapp" type="tel" inputmode="tel" autocomplete="tel" placeholder="0803 000 0000"></label>
 <label>Best way to reach you<select class="field" id="ccontact"><option value="whatsapp">WhatsApp</option><option value="phone">Phone call</option></select></label>
 <label>Street address <span class="reqMark" data-addr-req>*</span><input class="field" id="caddr" autocomplete="street-address" placeholder="House, street, area"></label>
 <label>City <span class="reqMark" data-addr-req>*</span><input class="field" id="ccity" autocomplete="address-level2" placeholder="City"></label>
 <label>State <span class="reqMark" data-addr-req>*</span><input class="field" id="cstate" autocomplete="address-level1" placeholder="State"></label></div>
 <p class="helper" id="pickupHint" hidden style="text-align:left">Store pickup selected, so a delivery address is not required. We will still reach you by phone or WhatsApp when your order is ready.</p>
 <p class="helper" style="text-align:left">Give us a phone number, a WhatsApp number, or both. At least one reachable number is required.</p></div>
 <div class="panel"><h3>Delivery method</h3><div id="deliveryOpts"></div></div>
 <div class="panel"><h3>Payment gateway <span class="tag" style="position:static">Coming soon</span></h3><div class="payTiles" id="payTiles"></div><div id="payBody"></div>
 <p class="muted small" style="margin-top:12px">Online payment is coming soon. No card payment is taken now. Place your order and we will contact you to confirm payment and delivery.</p></div>
 <div class="panel"><h3>Totals</h3><div id="totalsBox"></div></div>
 <button class="pill white" id="payBtn" disabled onclick="pay()">Place order</button>
 <p class="helper" id="payHelper"></p></div>`;
 drawDelivery();drawPayment();
 document.querySelectorAll('#checkoutView input,#checkoutView select').forEach(e=>{e.oninput=updateTotals;e.onchange=updateTotals;});
 updateTotals();}
window.drawCheckoutKeep=()=>{const vals={};document.querySelectorAll('#checkoutView input,#checkoutView select').forEach(e=>vals[e.id]=e.value);
 const promo=promoApplied;drawCheckout();
 Object.entries(vals).forEach(([k,v])=>{const e=document.getElementById(k);if(e)e.value=v;});
 if(promo){$('#promo').value=promo;applyPromo(true);}updateTotals();};
const deliveryFee=()=>{const sub=subtotal(),disc=Math.round(sub*discountPct/100);
 if(co.delivery==='pickup')return 0;if(sub-disc>=FREE)return 0;
 return co.delivery==='express'?8500:4500;};
function drawDelivery(){const opts=[
 ['standard','Standard delivery','2 to 4 working days',subtotal()-Math.round(subtotal()*discountPct/100)>=FREE?'Free':'₦4,500'],
 ['express','Express delivery','Next working day',subtotal()-Math.round(subtotal()*discountPct/100)>=FREE?'Free':'₦8,500'],
 ['pickup','Store pickup','Ikeja, Lagos. Ready in 2 hours','Free']];
 $('#deliveryOpts').innerHTML=opts.map(([v,l,n,f])=>`<button class="optionRow ${co.delivery===v?'on':''}" onclick="co.delivery='${v}';drawDelivery();updateTotals()">
 <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/></svg>
 <span><b>${l}</b><small>${n}</small></span><span class="fee">${f}</span></button>`).join('');}
window.drawDelivery=drawDelivery;
function drawPayment(){const opts=[['coming-soon','Card payment','Gateway coming soon'],['transfer','Bank transfer','Confirmed by phone or WhatsApp'],['delivery','Pay on delivery','Lagos and Abuja']];
 $('#payTiles').innerHTML=opts.map(([v,l,n])=>`<button type="button" class="payTile ${co.payment===v?'on':''} ${v==='coming-soon'?'isSoon':''}" ${v==='coming-soon'?'disabled aria-disabled="true" title="Payment gateway coming soon"':''} onclick="co.payment='${v}';drawPayment();updateTotals()"><b>${l}</b><small>${n}</small>${v==='coming-soon'?'<span class="soonBadge">Coming soon</span>':''}</button>`).join('');
 $('#payBody').innerHTML=co.payment==='transfer'
 ?`<div class="noteBox">Transfer details will be confirmed on your phone or WhatsApp number after you place your order. Do not pay until we confirm your order.</div>`
 :co.payment==='delivery'
 ?`<div class="noteBox">Pay on delivery. Please keep your phone and WhatsApp reachable so we and the rider can find you.</div>`
 :`<div class="noteBox"><b>Payment gateway coming soon.</b><br>Card checkout is not live yet. Choose transfer confirmation or pay on delivery, then place your order.</div>`;
}
window.drawPayment=drawPayment;
window.applyPromo=(silent)=>{const code=($('#promo').value||'').trim().toUpperCase();
 const promos={WELCOME10:10,STUDENT5:5};const m=$('#promoMsg');
 if(promos[code]){promoApplied=code;discountPct=promos[code];m.className='msg ok';m.textContent=code+' applied. '+discountPct+'% off.';}
 else{promoApplied='';discountPct=0;if(!silent){m.className='msg err';m.textContent='That code is not valid.';}}
 updateTotals();};
const validContact=v=>{const d=String(v||'').replace(/\D/g,'');return d.length>=7&&d.length<=15;};
function contactReady(){return validContact(document.getElementById('cphone')?.value)||validContact(document.getElementById('cwhatsapp')?.value);}
function addressReady(){if(!document.getElementById('cname')?.value.trim()||!contactReady())return false;
 if(co.delivery==='pickup')return true;
 return ['caddr','ccity','cstate'].every(id=>document.getElementById(id)?.value.trim());}
function updateTotals(){const box=$('#totalsBox');if(!box)return;
 const sub=subtotal(),disc=Math.round(sub*discountPct/100),ready=addressReady(),fee=deliveryFee();
 box.innerHTML=`<div class="row"><span>Subtotal</span><b>${money(sub)}</b></div>
 ${disc?`<div class="row" style="color:#c8f169"><span>Promo ${esc(promoApplied)}</span><b>−${money(disc)}</b></div>`:''}
 <div class="row muted"><span>Delivery</span>${ready?`<b style="color:#f5f5f2">${fee===0?'Free':money(fee)}</b>`:'<span>Add your address</span>'}</div>
 <div class="row total"><span>Total</span>${ready?`<span>${money(sub-disc+fee)}</span>`:'<span class="muted">After address</span>'}</div>`;
 const hint=$('#pickupHint');if(hint)hint.hidden=co.delivery!=='pickup';
 document.querySelectorAll('[data-addr-req]').forEach(e=>e.hidden=co.delivery==='pickup');
 const cardOk=co.payment!=='coming-soon';
 const btn=$('#payBtn');btn.disabled=!(ready&&cardOk&&bag.length);
 btn.innerHTML='Place order'+(ready?' · '+money(sub-disc+fee):'');
 $('#payHelper').textContent=!contactReady()?'Add a reachable phone or WhatsApp number so we can confirm your order.'
  :!ready?(co.delivery==='pickup'?'Add your name so we know who is picking up.':'Add your name and delivery address to see delivery and the final total.')
  :!cardOk?'Online payment is coming soon. Choose transfer or pay on delivery to place your order.':'';}
window.updateTotals=updateTotals;
window.pay=async()=>{const btn=$('#payBtn');btn.disabled=true;btn.textContent='Placing order…';
 const phone=$('#cphone').value.trim(),whatsapp=$('#cwhatsapp').value.trim();
 const customer={name:$('#cname').value.trim(),email:$('#cemail').value.trim(),phone,whatsapp,
  contactPhone:whatsapp||phone,preferredContact:$('#ccontact').value,
  address:[$('#caddr').value,$('#ccity').value,$('#cstate').value].filter(Boolean).join(', ')||(co.delivery==='pickup'?'Store pickup, Ikeja, Lagos':'')};
 try{const r=await fetch('/api/orders',{method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({items:bag,customer,delivery:co.delivery,promo:promoApplied,payment:co.payment})});
  const d=await r.json();if(!r.ok)throw new Error(d.error||'Order failed');
  bag=[];promoApplied='';discountPct=0;bagUI();
  $('#checkoutView').innerHTML=`<div class="complete"><div class="checkCircle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="m4.5 12.5 5 5 10-11"/></svg></div>
  <h2>Order complete</h2><p class="muted">Thank you. Order <b style="color:#fff">${esc(d.order.id)}</b> for <b style="color:#fff">${money(d.order.total)}</b> is confirmed.</p>
  <div class="panel">
  <div class="benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>We pack and seal your order today.</div>
  <div class="benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="17" cy="19" r="2"/></svg>We will reach you on ${esc(customer.whatsapp||customer.phone)} by ${customer.preferredContact==='phone'?'phone call':'WhatsApp'} to confirm payment and delivery.</div>
  <div class="benefit"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6Z"/><path d="m9 12 2 2 4-4"/></svg>1 year warranty starts on delivery.</div></div>
  <button class="pill white" onclick="home()">Continue shopping</button>
  <button class="pill dark" style="margin-top:12px" onclick="admin()">View order in Admin</button></div>`;
  scrollTo(0,0);
 }catch(e){btn.disabled=false;$('#payHelper').textContent=e.message;}};
/* Admin */
let token='';try{token=sessionStorage.getItem('pulseAdmin')||''}catch{}
let adminTab='products',adminData=null,editing=null;
async function adminApi(body){const r=await fetch('/api/admin',{method:'POST',headers:{'content-type':'application/json','x-admin-token':token},body:JSON.stringify(body)});
 const d=await r.json();if(!r.ok)throw new Error(d.error||'Admin error');return d;}
window.admin=async()=>{show('adminView','admin');const v=$('#adminView');
 if(!token){v.innerHTML=`<div class="lockWrap"><div class="circle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div>
 <h2>Admin</h2><p class="muted">Owner only. Sign in with the ADMIN_PASSWORD set in Vercel to manage products, prices, stock and orders.</p>
 <input type="password" class="field" id="apw" placeholder="Admin password" onkeydown="if(event.key==='Enter')login()" autocomplete="current-password" style="margin:18px 0 12px">
 <button class="pill white" onclick="login()">Sign in to Admin</button><p class="msg err" id="amsg"></p>
 <button class="pill dark" style="margin-top:12px" onclick="home()">Back to store</button></div>`;return;}
 try{adminData=await adminApi({action:'list'});drawAdmin();}
 catch(e){token='';try{sessionStorage.removeItem('pulseAdmin')}catch{} admin();}};
window.login=async()=>{try{const d=await adminApi({action:'login',password:$('#apw').value});
 token=d.token;try{sessionStorage.setItem('pulseAdmin',token)}catch{} admin();}
 catch(e){$('#amsg').textContent=e.message;}};
const waLink=v=>{let d=String(v||'').replace(/\D/g,'');if(d.startsWith('0'))d='234'+d.slice(1);return d?'https://wa.me/'+d:'';};
const telLink=v=>{const d=String(v||'').replace(/[^+\d]/g,'');return d?'tel:'+d:'';};
function drawAdmin(){const d=adminData,rev=d.orders.filter(o=>o.status!=='cancelled').reduce((a,o)=>a+o.total,0);
 const low=d.products.filter(p=>p.stock<=10).length;
 $('#adminView').innerHTML=`<div class="adminHead">${backBtn()}
 <div><h2 style="font-size:24px;font-weight:800;margin:0">Admin</h2><p class="muted" style="margin:2px 0 0">Products, prices, stock and orders</p></div>
 <button class="addProductBtn" onclick="editProduct(null)">+ Add product</button></div>
 <p class="muted small">${esc(d.backend||'Rizzbase')} · ${d.configured?'persisted in Rizzbase Cloud':'not configured yet, in memory only. Set Rizzbase env vars in Vercel.'}</p>
 <div class="stats">
 <div class="stat"><small>Revenue</small><b>${money(rev)}</b></div>
 <div class="stat"><small>Orders</small><b>${d.orders.length}</b></div>
 <div class="stat"><small>Products</small><b>${d.products.length}</b></div>
 <div class="stat"><small>Low stock</small><b>${low}</b></div></div>
 <div class="tabs"><button class="chip ${adminTab==='products'?'on':''}" onclick="adminTab='products';drawAdmin()">Products (${d.products.length})</button>
 <button class="chip ${adminTab==='orders'?'on':''}" onclick="adminTab='orders';drawAdmin()">Orders (${d.orders.length})</button></div>
 <div id="productForm"></div>
 ${adminTab==='products'?d.products.map(p=>`<div class="adminRow"><div class="adminThumb"><img src="${esc(imgSrc(p.image))}" alt=""></div>
  <div class="adminInfo"><b>${esc(p.name)}</b><div class="muted small">${esc(p.brand||'')} · ${esc(p.category)}</div>
  <div class="priceLine">${money(p.price)}${p.compareAt>p.price?`<s>${money(p.compareAt)}</s>`:''}</div>
  <div class="${p.stock<=10?'stockLow':'muted'} small">${p.stock} in stock${p.visible===false?' · hidden':''}</div></div>
  <button class="editBtn" onclick="editProduct('${p.id}')">Edit</button>
  <button class="delBtn" onclick="delProduct('${p.id}')">Delete</button></div>`).join('')||'<p class="muted">No products yet.</p>'
 :d.orders.map(o=>`<div class="adminRow" style="align-items:flex-start"><div class="adminInfo">
  <b>${esc(o.id)}</b> <span class="muted small">${new Date(o.createdAt).toLocaleString('en-NG')}</span>
  <div class="contactBlock">
   <div><b>${esc(o.customer?.name||'Customer')}</b>${o.customer?.preferredContact?' <span class="muted small">· prefers '+esc(o.customer.preferredContact==='phone'?'phone call':'WhatsApp')+'</span>':''}</div>
   ${o.customer?.phone?`<div class="small">Phone: <a class="contactLink" href="${telLink(o.customer.phone)}">${esc(o.customer.phone)}</a></div>`:''}
   ${o.customer?.whatsapp?`<div class="small">WhatsApp: <a class="contactLink" target="_blank" rel="noopener" href="${waLink(o.customer.whatsapp)}">${esc(o.customer.whatsapp)}</a></div>`:''}
   ${(!o.customer?.phone&&!o.customer?.whatsapp&&o.customer?.contactPhone)?`<div class="small">Contact: <a class="contactLink" href="${telLink(o.customer.contactPhone)}">${esc(o.customer.contactPhone)}</a></div>`:''}
   ${o.customer?.email?`<div class="small">Email: <a class="contactLink" href="mailto:${esc(o.customer.email)}">${esc(o.customer.email)}</a></div>`:''}
   <div class="muted small">${esc(o.customer?.address||'')}</div>
  </div>
  <div class="muted small">${esc(o.delivery||'')} · ${esc(o.payment==='delivery'?'pay on delivery':o.payment||'')}${o.promo?' · '+esc(o.promo):''}</div>
  <div class="small" style="margin-top:8px">${o.items.map(i=>esc(i.name)+' ×'+i.qty).join(', ')}</div>
  <div class="muted small">Delivery ${money(o.shipping)}${o.discount?' · Discount −'+money(o.discount):''}</div></div>
  <div style="text-align:right"><b>${money(o.total)}</b><div style="margin-top:10px">
  <select class="statusSel" onchange="orderStatus('${o.id}',this.value)">
  ${['pending','paid','shipped','delivered','cancelled'].map(s=>`<option ${o.status===s?'selected':''}>${s}</option>`).join('')}</select></div></div></div>`).join('')||'<p class="muted">No orders yet.</p>'}`;
 if(editing!==undefined&&editing!==null)drawProductForm();}
window.drawAdmin=drawAdmin;
window.editProduct=id=>{editing=id?adminData.products.find(p=>p.id===id):{};drawAdmin();
 setTimeout(()=>$('#productForm')?.scrollIntoView({behavior:'smooth'}),50);};
function drawProductForm(){const p=editing||{};
 const storageText=(p.storage||[]).map(o=>typeof o==='string'?o:o.label+(o.delta?':'+o.delta:'')).join(', ');
 $('#productForm').innerHTML=`<div class="productForm"><h3 style="margin-top:0">${p.id?'Edit product':'Add product'}</h3>
 <div class="formGrid">
 <label>Name<input class="field" id="pname" value="${esc(p.name||'')}"></label>
 <label>Brand<input class="field" id="pbrand" value="${esc(p.brand||'')}"></label>
 <label>Category<select class="field" id="pcat"><option value="phones" ${p.category!=='accessories'?'selected':''}>Phones</option><option value="accessories" ${p.category==='accessories'?'selected':''}>Accessories</option></select></label>
 <label>Badge<input class="field" id="pbadge" value="${esc(p.badge||'')}" placeholder="New"></label>
 <label>Price ₦<input type="number" class="field" id="pprice" value="${p.price||''}"></label>
 <label>Compare at ₦<input type="number" class="field" id="pcompare" value="${p.compareAt||''}"></label>
 <label>Stock<input type="number" class="field" id="pstock" value="${p.stock??1}"></label>
 <label>Rating<input type="number" step="0.1" min="0" max="5" class="field" id="prating" value="${p.rating||''}"></label>
 <label>Colours, comma separated<input class="field" id="pcolours" value="${esc((p.colours||['Black']).join(', '))}"></label>
 <label>Storage, label:extra ₦<input class="field" id="pstorage" value="${esc(storageText)}" placeholder="128GB, 256GB:150000"></label>
 <label>Image URL<input class="field" id="pimage" value="${esc(p.image||'')}"></label>
 <label>Visible<select class="field" id="pvisible"><option value="yes" ${p.visible!==false?'selected':''}>Visible</option><option value="no" ${p.visible===false?'selected':''}>Hidden</option></select></label>
 </div>
 <label class="lab">Description</label><textarea class="field" id="pblurb" rows="3">${esc(p.blurb||'')}</textarea>
 <div class="detailActions"><button class="pill lime" onclick="saveProduct()">Save product</button>
 <button class="pill dark" onclick="editing=null;drawAdmin()">Cancel</button></div>
 <p class="msg err" id="pmsg"></p></div>`;}
window.saveProduct=async()=>{try{
 const storage=$('#pstorage').value.split(',').map(s=>s.trim()).filter(Boolean).map(s=>{
  const [label,delta]=s.split(':');return {label:label.trim(),delta:Number(delta)||0};});
 const product={id:editing?.id,name:$('#pname').value,brand:$('#pbrand').value,category:$('#pcat').value,
  badge:$('#pbadge').value,price:$('#pprice').value,compareAt:$('#pcompare').value,stock:$('#pstock').value,
  rating:$('#prating').value,colours:$('#pcolours').value.split(',').map(s=>s.trim()).filter(Boolean),
  storage,image:$('#pimage').value,blurb:$('#pblurb').value,visible:$('#pvisible').value==='yes',
  sort:editing?.sort||99};
 const d=await adminApi({action:'saveProduct',product});
 adminData={...adminData,products:d.products,orders:d.orders};editing=null;drawAdmin();load();
 }catch(e){$('#pmsg').textContent=e.message;}};
window.delProduct=async id=>{if(!confirm('Delete this product?'))return;
 const d=await adminApi({action:'deleteProduct',id});
 adminData={...adminData,products:d.products,orders:d.orders};drawAdmin();load();};
window.orderStatus=async(id,status)=>{await adminApi({action:'orderStatus',id,status});
 const o=adminData.orders.find(x=>x.id===id);if(o)o.status=status;drawAdmin();};
document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>{
 if(b.dataset.nav==='admin')admin();
 else if(b.dataset.nav==='shop')shopView();
 else home();});
function routeFromHash(){const h=location.hash.replace(/^#/,'');
 if(location.pathname.replace(/\/$/,'')==='/admin'||h==='admin'){admin();return;}
 if(h==='shop'||h.startsWith('shop/')){shopFilter=h.split('/')[1]||'all';show('shopView');drawShop();return;}
 if(h.startsWith('product/')){const id=h.split('/')[1];if(products.some(p=>p.id===id)){current=products.find(p=>p.id===id);sel={colour:(current.colours||['Black'])[0],storage:storageLabel(current),qty:1};show('detailView');drawDetail();return;}}
 if(h==='checkout'&&bag.length){show('checkoutView');drawCheckout();return;}
 show('homeView');renderHome();}
window.addEventListener('popstate',routeFromHash);
load().then(()=>{routeStack=[location.hash.replace(/^#/,'')];routeFromHash();});
