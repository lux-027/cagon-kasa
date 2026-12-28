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
  db.meta = db.meta || {};
  db.meta.updatedAt = new Date().toISOString();
  const b64 = Buffer.from(JSON.stringify(db, null, 2), 'utf8').toString('base64');
  await ghPut('data/db.json', b64, 'admin: update db', sha);
}

function rawUrl(path) {
  return `https://raw.githubusercontent.com/${REPO}/main/${path.split('/').map(encodeURIComponent).join('/')}`;
}

// Stateless OTP: 6 haneli kod = HMAC(secret, "otp:"+email+":"+window) mod 1e6, 5 dk pencere
function otpCode(email, woff) {
  const w = Math.floor(Date.now() / 300000) - (woff || 0);
  const h = crypto.createHmac('sha256', SECRET).update('otp:' + email.toLowerCase() + ':' + w).digest();
  return (h.readUInt32BE(0) % 1000000).toString().padStart(6, '0');
}

async function sendOtpMail(email, code) {
  try {
    const r = await fetch('https://formsubmit.co/ajax/' + encodeURIComponent(email), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: 'CAGON Yönetim Paneli - Doğrulama Kodu',
        _captcha: 'false',
        _template: 'table',
        Kod: code,
        'E-posta': email,
        'Gecerlilik': '5 dakika'
      })
    });
    const t = await r.text();
    return { sent: r.ok, detail: t.slice(0, 300) };
  } catch (e) { return { sent: false, detail: String(e) }; }
}

module.exports = { makeToken, checkToken, ghGet, ghPut, readDB, writeDB, rawUrl, otpCode, sendOtpMail };
