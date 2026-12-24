import { load, save, adminToken, isAdmin, backendInfo } from '../lib/store.js';
export default async function handler(req, res) {
  try {
    if (req.body?.action === 'login') {
      if (!process.env.ADMIN_PASSWORD) return res.status(503).json({ error: 'Admin is locked. Set ADMIN_PASSWORD in Vercel environment variables.' });
      if (req.body.password !== process.env.ADMIN_PASSWORD) return res.status(401).json({ error: 'Wrong password.' });
      return res.json({ token: adminToken() });
    }
    if (!isAdmin(req)) return res.status(401).json({ error: 'Admin login required.' });
    const s = await load(); const a = req.body?.action;
    if (a === 'list') return res.json({ products: s.products, orders: s.orders, ...backendInfo() });
    if (a === 'saveProduct') {
      const p = req.body.product || {};
      if (!p.name || !(Number(p.price) > 0)) return res.status(400).json({ error: 'Name and a price above zero are required.' });
      const clean = { id: p.id || 'p-' + Date.now().toString(36), name: String(p.name).slice(0, 90), category: p.category === 'accessories' ? 'accessories' : 'phones', price: Number(p.price), stock: Math.max(0, Number(p.stock) || 0), badge: String(p.badge || '').slice(0, 24), brand: String(p.brand || '').slice(0, 40), rating: Math.min(5, Math.max(0, Number(p.rating) || 0)), compareAt: Math.max(0, Number(p.compareAt) || 0), sort: Number(p.sort) || 99, colours: Array.isArray(p.colours) ? p.colours.slice(0, 6) : ['Black'], storage: Array.isArray(p.storage) ? p.storage.slice(0, 6) : [], image: String(p.image || ''), blurb: String(p.blurb || p.description || '').slice(0, 400), visible: p.visible !== false };
      const i = s.products.findIndex(x => x.id === clean.id);
      if (i >= 0) s.products[i] = clean; else s.products.unshift(clean);
    } else if (a === 'deleteProduct') s.products = s.products.filter(x => x.id !== req.body.id);
    else if (a === 'orderStatus') { const o = s.orders.find(x => x.id === req.body.id); if (o && ['pending','paid','shipped','delivered','cancelled'].includes(req.body.status)) o.status = req.body.status; }
    else return res.status(400).json({ error: 'Unknown action.' });
    const r = await save(s); res.json({ ok: true, products: s.products, orders: s.orders, persisted: r.persisted });
  } catch (e) { res.status(500).json({ error: e.message }); }
}
