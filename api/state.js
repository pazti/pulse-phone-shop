import { load, backendInfo } from '../lib/store.js';
export default async function handler(req, res) {
  try { const s = await load(); res.json({ products: s.products.filter(p => p.visible !== false), promos: Object.keys(s.promos), ...backendInfo() }); }
  catch (e) { res.status(500).json({ error: e.message }); }
}
