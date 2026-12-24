import { load, save } from '../lib/store.js';
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const { items, customer, delivery, promo, payment } = req.body || {};
    if (!Array.isArray(items) || !items.length || !customer?.name || !customer?.address) return res.status(400).json({ error: 'Items, name and address are required.' });
    const s = await load(); let subtotal = 0; const lines = [];
    for (const it of items) {
      const p = s.products.find(x => x.id === it.id && x.visible !== false);
      if (!p) return res.status(400).json({ error: 'A product in your bag is no longer available.' });
      const qty = Math.max(1, Math.min(10, Number(it.qty) || 1));
      if (p.stock < qty) return res.status(400).json({ error: p.name + ' does not have enough stock.' });
      const opt=(p.storage||[]).find(x=>(typeof x==='string'?x:x.label)===it.storage); const price = Number(p.price) + (opt && typeof opt==='object' ? Number(opt.delta)||0 : 0);
      subtotal += price * qty; lines.push({ id: p.id, name: p.name, colour: it.colour || '', storage: it.storage || '', qty, price });
      p.stock -= qty;
    }
    const discount = promo && s.promos[promo] ? Math.round(subtotal * s.promos[promo] / 100) : 0;
    const shipping = delivery === 'pickup' ? 0 : (subtotal - discount >= 150000 ? 0 : delivery === 'express' ? 8500 : 4500);
    const order = { id: 'PLS-' + Date.now().toString(36).toUpperCase(), items: lines, customer, delivery: delivery || 'standard', promo: promo || '', subtotal, discount, shipping, total: subtotal - discount + shipping, status: 'pending', payment: payment || 'card', createdAt: new Date().toISOString() };
    s.orders.unshift(order); const r = await save(s);
    res.status(201).json({ order, persisted: r.persisted });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
