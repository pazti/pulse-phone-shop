import crypto from 'node:crypto';
// Rizzbase backend: state is AES-256-GCM encrypted server side and stored as
// one opaque object in a Rizzbase Cloud project (ciphertext only).
// Configure RIZZBASE_CLOUD_API_KEY, RIZZBASE_PROJECT_ID and STORE_PASSPHRASE
// in Vercel. Without them, state is in memory only and admin says so plainly.
const catalogue = () => ([
  { id:'iphone-16-pro', name:'iPhone 16 Pro', brand:'Apple', category:'phones', price:1850000, compareAt:2100000, rating:4.9, badge:'New', stock:14, image:'/assets/iphone16pro.png', colours:['Desert Titanium','White Titanium','Black Titanium'], storage:[{label:'128GB',delta:0},{label:'256GB',delta:150000},{label:'512GB',delta:420000}], blurb:'Titanium body, A18 Pro chip, 48MP Fusion camera and the brightest iPhone display yet. Built for Apple Intelligence.', visible:true, sort:1 },
  { id:'galaxy-s25-ultra', name:'Galaxy S25 Ultra', brand:'Samsung', category:'phones', price:1720000, compareAt:1950000, rating:4.9, badge:'Flagship', stock:11, image:'/assets/s25ultra.png', colours:['Titanium Black','Titanium Grey','Titanium Silverblue'], storage:[{label:'256GB',delta:0},{label:'512GB',delta:180000},{label:'1TB',delta:450000}], blurb:'200MP camera, built in S Pen, Snapdragon 8 Elite and Galaxy AI. The most complete Android phone we sell.', visible:true, sort:2 },
  { id:'pixel-9-pro', name:'Pixel 9 Pro', brand:'Google', category:'phones', price:1380000, compareAt:0, rating:4.8, badge:'Camera pick', stock:9, image:'/assets/pixel9pro.png', colours:['Obsidian','Porcelain','Hazel'], storage:[{label:'128GB',delta:0},{label:'256GB',delta:120000}], blurb:'Tensor G4, pro triple camera with Night Sight and Gemini built in. Clean Android, seven years of updates.', visible:true, sort:3 },
  { id:'iphone-16', name:'iPhone 16', brand:'Apple', category:'phones', price:1240000, compareAt:1390000, rating:4.8, badge:'', stock:22, image:'/assets/iphone16.png', colours:['Black','White','Teal','Ultramarine'], storage:[{label:'128GB',delta:0},{label:'256GB',delta:130000}], blurb:'A18 chip, Camera Control and a 48MP Fusion camera in five colours. The everyday iPhone, done right.', visible:true, sort:4 },
  { id:'xiaomi-14', name:'Xiaomi 14', brand:'Xiaomi', category:'phones', price:820000, compareAt:950000, rating:4.7, badge:'Value flagship', stock:17, image:'/assets/xiaomi14.png', colours:['Black','White','Jade Green'], storage:[{label:'256GB',delta:0},{label:'512GB',delta:90000}], blurb:'Leica optics, Snapdragon 8 Gen 3 and 90W HyperCharge in a compact 6.36 inch body.', visible:true, sort:5 },
  { id:'galaxy-a55', name:'Galaxy A55 5G', brand:'Samsung', category:'phones', price:485000, compareAt:540000, rating:4.6, badge:'', stock:31, image:'/assets/a55.png', colours:['Awesome Navy','Awesome Iceblue','Awesome Lilac'], storage:[{label:'128GB',delta:0},{label:'256GB',delta:60000}], blurb:'Metal frame, 120Hz Super AMOLED and IP67 water resistance. Premium feel without the flagship price.', visible:true, sort:6 },
  { id:'camon-30', name:'Camon 30', brand:'Tecno', category:'phones', price:265000, compareAt:310000, rating:4.5, badge:'Best seller', stock:40, image:'/assets/camon30.png', colours:['Iceland Basaltic Dark','Salt White','Uyuni Salt'], storage:[{label:'256GB',delta:0}], blurb:'50MP OIS camera, 70W fast charge and a bright AMOLED display. Made for creators on a budget.', visible:true, sort:7 },
  { id:'cybertrust-buds-pro', name:'CyberTrust Buds Pro', brand:'CyberTrust Audio', category:'accessories', price:68500, compareAt:85000, rating:4.7, badge:'New', stock:58, image:'/assets/earbuds.png', colours:['Matte Black','White'], storage:[], blurb:'Adaptive noise cancelling, 36 hour case battery and crystal clear calls in traffic.', visible:true, sort:11 },
  { id:'orbit-watch-s', name:'Orbit Watch S', brand:'Orbit', category:'accessories', price:142000, compareAt:0, rating:4.6, badge:'', stock:26, image:'/assets/watch.png', colours:['Black','Silver'], storage:[], blurb:'AMOLED display, heart rate and sleep tracking, Bluetooth calls and 14 day battery.', visible:true, sort:12 },
  { id:'gan-charger-45w', name:'45W GaN Fast Charger', brand:'Volt', category:'accessories', price:24500, compareAt:32000, rating:4.8, badge:'', stock:120, image:'/assets/charger.png', colours:['White','Black'], storage:[], blurb:'Dual USB C GaN charger. 0 to 60 percent in about 30 minutes for most flagships.', visible:true, sort:13 },
  { id:'leather-wallet-case', name:'Leather Wallet Case', brand:'CyberTrust', category:'accessories', price:18500, compareAt:25000, rating:4.5, badge:'', stock:84, image:'/assets/case.png', colours:['Crimson','Black'], storage:[], blurb:'Full grain style leather wallet case with card slots, wrist strap and drop protection.', visible:true, sort:14 },
]);
const empty = () => ({ products: catalogue(), orders: [], seeded: true });
let mem = globalThis.__cybertrust || (globalThis.__cybertrust = empty());
const configured = () => !!(process.env.RIZZBASE_CLOUD_API_KEY && process.env.RIZZBASE_PROJECT_ID && process.env.STORE_PASSPHRASE);
const base = () => (process.env.RIZZBASE_CLOUD_URL || 'https://api.rizzbase.tech').replace(/\/+$/, '');
function key() { return crypto.scryptSync(process.env.STORE_PASSPHRASE, 'cybertrust-store-v1', 32); }
function seal(obj) { const iv = crypto.randomBytes(12); const c = crypto.createCipheriv('aes-256-gcm', key(), iv); const enc = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), enc]); }
function open(buf) { const d = crypto.createDecipheriv('aes-256-gcm', key(), buf.subarray(0, 12)); d.setAuthTag(buf.subarray(12, 28)); return JSON.parse(Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString('utf8')); }
async function rizz(method, body) {
  return fetch(`${base()}/projects/${encodeURIComponent(process.env.RIZZBASE_PROJECT_ID)}/objects/cybertrust-store-v1`, {
    method, headers: { 'X-Api-Key': process.env.RIZZBASE_CLOUD_API_KEY, 'User-Agent': 'cybertrust-phone-shop/1.0' }, body });
}
function renameVisibleBrand(state) {
  const rename = (item) => {
    if (!item) return item;
    if (String(item.id || '').endsWith('-buds-pro') || String(item.name || '').endsWith('Buds Pro')) {
      item.id = 'cybertrust-buds-pro'; item.name = 'CyberTrust Buds Pro'; item.brand = 'CyberTrust Audio';
    } else if (item.id === 'leather-wallet-case') item.brand = 'CyberTrust';
    return item;
  };
  (state.products || []).forEach(rename);
  (state.orders || []).forEach((order) => (order.items || []).forEach(rename));
  return state;
}
export async function load() {
  if (!configured()) return renameVisibleBrand(mem);
  const r = await rizz('GET');
  if (r.status === 404) return renameVisibleBrand(empty());
  if (!r.ok) throw new Error('Rizzbase read failed: ' + r.status);
  const s = open(Buffer.from(await r.arrayBuffer()));
  if (!s.seeded && (!s.products || !s.products.length)) { s.products = catalogue(); s.seeded = true; }
  delete s.promos;
  if (!s.orders) s.orders = [];
  return renameVisibleBrand(s);
}
export async function save(state) {
  state.seeded = true;
  if (!configured()) { mem = state; globalThis.__cybertrust = state; return { persisted: false }; }
  const r = await rizz('PUT', seal(state));
  if (!r.ok) throw new Error('Rizzbase write failed: ' + r.status);
  return { persisted: true };
}
export const backendInfo = () => ({ backend: 'Rizzbase Cloud encrypted object', configured: configured(), persisted: configured() });
export function adminToken() {
  if (!process.env.ADMIN_PASSWORD) return null;
  return crypto.createHmac('sha256', process.env.ADMIN_PASSWORD).update('cybertrust-admin-v1').digest('hex');
}
export function isAdmin(req) { const t = adminToken(); return !!t && req.headers['x-admin-token'] === t; }
