import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const catalog = [
  { id: 'key-01', name: 'Mechanical keyboard', category: 'Desk essentials', price: 8900, icon: '⌨' },
  { id: 'mou-02', name: 'Wireless mouse', category: 'Desk essentials', price: 3900, icon: '◉' },
  { id: 'hub-03', name: 'USB-C hub', category: 'Connectivity', price: 5900, icon: '⇄' },
  { id: 'std-04', name: 'Laptop stand', category: 'Desk essentials', price: 4900, icon: '⌑' },
  { id: 'cbl-05', name: 'Braided cable', category: 'Connectivity', price: 1500, icon: '∿' },
  { id: 'mat-06', name: 'Desk mat', category: 'Desk essentials', price: 2900, icon: '▱' },
];
const productMap = new Map(catalog.map(item => [item.id, item]));
const staticFiles = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8']
};
const reply = (res, status, data) => {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(data));
};
async function parseJSON(req) {
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    throw Object.assign(new Error('Expected JSON content type.'), { status: 415 });
  }
  let raw = '';
  for await (const chunk of req) {
    raw += chunk.toString();
    if (Buffer.byteLength(raw) > 16384) throw Object.assign(new Error('Request too large.'), { status: 413 });
  }
  try { return JSON.parse(raw); } catch { throw Object.assign(new Error('Malformed JSON.'), { status: 400 }); }
}
function validateOrder(body) {
  if (!body || typeof body !== 'object' || !Array.isArray(body.items) || !body.items.length || body.items.length > catalog.length) {
    return { error: 'A non-empty cart is required.' };
  }
  if (typeof body.email !== 'string' || body.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    return { error: 'A valid email is required.' };
  }
  if (typeof body.name !== 'string' || !body.name.trim() || body.name.length > 100) {
    return { error: 'A valid name is required.' };
  }
  const seen = new Set();
  let subtotal = 0;
  for (const row of body.items) {
    if (!row || !productMap.has(row.id) || seen.has(row.id)) return { error: 'Invalid or duplicate product.' };
    if (!Number.isInteger(row.quantity) || row.quantity < 1 || row.quantity > 5) return { error: 'Quantity must be an integer from 1 to 5.' };
    seen.add(row.id);
    subtotal += productMap.get(row.id).price * row.quantity;
  }
  return { subtotal, currency: 'USD' };
}
const server = http.createServer(async (req, res) => {
  const { pathname, searchParams } = new URL(req.url, 'http://127.0.0.1');
  try {
    if (req.method === 'GET' && pathname === '/api/health') return reply(res, 200, { status: 'ok' });
    if (req.method === 'GET' && pathname === '/api/products') {
      const query = (searchParams.get('q') || '').trim().toLowerCase();
      const products = catalog.filter(p => (p.name + ' ' + p.category).toLowerCase().includes(query));
      return reply(res, 200, { products, count: products.length, currency: 'USD' });
    }
    if (req.method === 'POST' && pathname === '/api/orders') {
      const body = await parseJSON(req);
      const result = validateOrder(body);
      if (result.error) return reply(res, 400, { error: result.error });
      // Simulated order only: no payment, persistence, or email delivery.
      return reply(res, 201, { orderId: 'DEMO-' + randomUUID().slice(0, 8).toUpperCase(), ...result, status: 'simulated' });
    }
    if (req.method === 'GET' && Object.hasOwn(staticFiles, pathname)) {
      const [file, type] = staticFiles[pathname];
      const data = await readFile(new URL('./public/' + file, import.meta.url));
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
      return res.end(data);
    }
    return reply(res, 404, { error: 'Not found.' });
  } catch (error) {
    if (!res.headersSent) reply(res, error.status || 500, { error: error.status ? error.message : 'Unexpected server error.' });
  }
});
server.listen(4173, '127.0.0.1', () => console.log('Demo store: http://127.0.0.1:4173'));
