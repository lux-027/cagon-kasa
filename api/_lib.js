const crypto = require('crypto');

const SECRET = process.env.ADMIN_SECRET || 'dev-secret';
const REPO = process.env.GITHUB_REPO || 'lux-027/cagon-kasa';
const TOKEN = process.env.GITHUB_TOKEN || '';

function b64url(s) { return Buffer.from(s).toString('base64url'); }
function sign(payload) {
  return crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
}

function makeToken(email) {
  const payload = b64url(JSON.stringify({ email, exp: Date.now() + 12 * 3600 * 1000 }));
  return payload + '.' + sign(payload);
}

function checkToken(req) {
  const h = req.headers.authorization || '';
  const t = h.replace(/^Bearer\s+/i, '');
  const [p, s] = t.split('.');
  if (!p || !s || sign(p) !== s) return null;
  try {
    const d = JSON.parse(Buffer.from(p, 'base64url').toString());
    if (d.exp < Date.now()) return null;
    return d;
  } catch { return null; }
}

async function ghGet(path) {
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${encodeURIComponent(path)}?ref=main`, {
    headers: { Authorization: `token ${TOKEN}`, 'User-Agent': 'cagon-admin' }
  });
  if (r.status === 404) return null;
  const d = await r.json();
  return { sha: d.sha, content: Buffer.from(d.content, 'base64').toString('utf8') };
}

async function ghPut(path, contentB64, message, sha) {
  const body = { message, content: contentB64, branch: 'main' };
  if (sha) body.sha = sha;
  const r = await fetch(`https://api.github.com/repos/${REPO}/contents/${encodeURIComponent(path)}`, {
    method: 'PUT',
    headers: { Authorization: `token ${TOKEN}`, 'User-Agent': 'cagon-admin', 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error('GitHub write failed: ' + (await r.text()).slice(0, 300));
  return r.json();
}

async function readDB() {
  const f = await ghGet('data/db.json');
  if (!f) return { sha: null, db: { categories: {}, products: [] } };
  return { sha: f.sha, db: JSON.parse(f.content) };
}

async function writeDB(sha, db) {
  const b64 = Buffer.from(JSON.stringify(db, null, 2), 'utf8').toString('base64');
  await ghPut('data/db.json', b64, 'admin: update products', sha);
}

function rawUrl(path) {
  return `https://raw.githubusercontent.com/${REPO}/main/${path.split('/').map(encodeURIComponent).join('/')}`;
}

module.exports = { makeToken, checkToken, ghGet, ghPut, readDB, writeDB, rawUrl };
