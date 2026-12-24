import { load, save } from '../lib/store.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const { items, customer: rawCustomer, delivery, promo, payment } = req.body || {};
    const clean = v => String(v || '').trim().slice(0, 300);
    const customer = {
      name: clean(rawCustomer?.name), email: clean(rawCustomer?.email),
      phone: clean(rawCustomer?.phone), whatsapp: clean(rawCustomer?.whatsapp),
      preferredContact: rawCustomer?.preferredContact === 'phone' ? 'phone' : 'whatsapp',
      address: clean(rawCustomer?.address),
    };
    customer.contactPhone = customer.whatsapp || customer.phone;
    const validContact = v => { const d = v.replace(/\D/g, ''); return d.length >= 7 && d.length <= 15; };
    if (!['standard','express','pickup'].includes(delivery||'standard')) return res.status(400).json({ error: 'Choose a delivery method.' });
    if (delivery === 'pickup' && !customer.address) customer.address = 'Store pickup, Ikeja, Lagos';
    if (!Array.isArray(items) || !items.length || !customer.name || !customer.address) return res.status(400).json({ error: 'Items, name and address are required.' });
    if (!validContact(customer.phone) && !validContact(customer.whatsapp)) return res.status(400).json({ error: 'Add a reachable phone or WhatsApp number so we can confirm your order.' });
    if (!['transfer', 'delivery'].includes(payment)) return res.status(400).json({ error: 'Online payment is coming soon. Choose transfer or pay on delivery.' });
    const s = await load(); let subtotal = 0; const lines = [];
    for (const it of items) {
      const p = s.products.find(x => x.id === it.id && x.visible !== false);
      if (!p) return res.status(400).json({ error: 'A product in your bag is no longer available.' });
      const qty = Math.max(1, Math.min(10, Number(it.qty) || 1));
      if (p.stock < qty) return res.status(400).json({ error: p.name + ' does not have enough stock.' });
      const opt=(p.storage||[]).find(x=>(typeof x==='string'?x:x.label)===it.storage); const price = Number(p.price) + (opt && typeof opt==='object' ? Number(opt.delta)||0 : 0);
      subtotal += price * qty; lines.push({ id: p.id, name: p.name, colour: it.colour || '', storage: it.storage || '', qty, price, _p: p });
    }
    for (const l of lines) { l._p.stock -= l.qty; delete l._p; }
    const discount = promo && s.promos[promo] ? Math.round(subtotal * s.promos[promo] / 100) : 0;
    const shipping = delivery === 'pickup' ? 0 : (subtotal - discount >= 150000 ? 0 : delivery === 'express' ? 8500 : 4500);
    const order = { id: 'PLS-' + Date.now().toString(36).toUpperCase(), items: lines, customer, delivery: delivery || 'standard', promo: promo || '', subtotal, discount, shipping, total: subtotal - discount + shipping, status: 'pending', payment, createdAt: new Date().toISOString() };
    s.orders.unshift(order); const r = await save(s);
    res.status(201).json({ order, persisted: r.persisted });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
