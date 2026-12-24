import crypto from 'node:crypto';
// Rizzbase backend: state is AES-256-GCM encrypted server side and stored as
// one opaque object in a Rizzbase Cloud project (ciphertext only, like the
// Rizzbase model). Configure RIZZBASE_CLOUD_API_KEY, RIZZBASE_PROJECT_ID and
// STORE_PASSPHRASE in Vercel. Without them, state is in memory only and the
// health endpoint says so plainly.
const empty = () => ({ products: [], orders: [], promos: { WELCOME10: 10, STUDENT5: 5 } });
let mem = globalThis.__pulse || (globalThis.__pulse = empty());
const configured = () => !!(process.env.RIZZBASE_CLOUD_API_KEY && process.env.RIZZBASE_PROJECT_ID && process.env.STORE_PASSPHRASE);
const base = () => (process.env.RIZZBASE_CLOUD_URL || 'https://api.rizzbase.tech').replace(/\/+$/, '');
function key() { return crypto.scryptSync(process.env.STORE_PASSPHRASE, 'pulse-store-v1', 32); }
function seal(obj) { const iv = crypto.randomBytes(12); const c = crypto.createCipheriv('aes-256-gcm', key(), iv); const enc = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), enc]); }
function open(buf) { const d = crypto.createDecipheriv('aes-256-gcm', key(), buf.subarray(0, 12)); d.setAuthTag(buf.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString('utf8')); }
async function rizz(method, body) {
  const r = await fetch(`${base()}/projects/${encodeURIComponent(process.env.RIZZBASE_PROJECT_ID)}/objects/pulse-store-v1`, {
    method, headers: { 'X-Api-Key': process.env.RIZZBASE_CLOUD_API_KEY, 'User-Agent': 'pulse-phone-shop/1.0' }, body });
  return r;
}
export async function load() {
  if (!configured()) return mem;
  const r = await rizz('GET');
  if (r.status === 404) return empty();
  if (!r.ok) throw new Error('Rizzbase read failed: ' + r.status);
  return open(Buffer.from(await r.arrayBuffer()));
}
export async function save(state) {
  if (!configured()) { mem = state; globalThis.__pulse = state; return { persisted: false }; }
  const r = await rizz('PUT', seal(state));
  if (!r.ok) throw new Error('Rizzbase write failed: ' + r.status);
  return { persisted: true };
}
export const backendInfo = () => ({ backend: 'Rizzbase Cloud encrypted object', configured: configured(), persisted: configured() });
export function adminToken() {
  if (!process.env.ADMIN_PASSWORD) return null;
  return crypto.createHmac('sha256', process.env.ADMIN_PASSWORD).update('pulse-admin-v1').digest('hex');
}
export function isAdmin(req) { const t = adminToken(); return !!t && req.headers['x-admin-token'] === t; }
