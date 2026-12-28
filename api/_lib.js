const crypto = require('crypto');
const tls = require('tls');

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

// Stateless OTP: 6 haneli kod = HMAC(secret, "otp:"+email+":"+pencere) mod 1e6, 5 dk pencere
function otpCode(email, woff) {
  const w = Math.floor(Date.now() / 300000) - (woff || 0);
  const h = crypto.createHmac('sha256', SECRET).update('otp:' + email.toLowerCase() + ':' + w).digest();
  return (h.readUInt32BE(0) % 1000000).toString().padStart(6, '0');
}

// Gmail SMTP (465/TLS) — GMAIL_USER + GMAIL_APP_PASS env gerekir. Yoksa FormSubmit dener.
function smtpSend(user, pass, to, subject, text) {
  return new Promise((resolve, reject) => {
    const sock = tls.connect(465, 'smtp.gmail.com', { servername: 'smtp.gmail.com' });
    let buf = '', step = 0, done = false;
    const timer = setTimeout(() => { if (!done) { done = true; sock.destroy(); reject(new Error('smtp timeout')); } }, 15000);
    const cmds = [
      'EHLO cagon-kasa\r\n',
      'AUTH LOGIN\r\n',
      Buffer.from(user).toString('base64') + '\r\n',
      Buffer.from(pass).toString('base64') + '\r\n',
      `MAIL FROM:<${user}>\r\n`,
      `RCPT TO:<${to}>\r\n`,
      'DATA\r\n',
      `Subject: ${subject}\r\nFrom: CAGON Admin <${user}>\r\nTo: ${to}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${text}\r\n.\r\n`,
      'QUIT\r\n'
    ];
    sock.on('data', chunk => {
      buf += chunk.toString();
      if (!/\d{3} /.test(buf)) return;
      const code = parseInt(buf.slice(0, 3), 10);
      buf = '';
      if (code >= 400) { done = true; clearTimeout(timer); sock.destroy(); return reject(new Error('smtp ' + code)); }
      if (step < cmds.length) { sock.write(cmds[step]); step++; }
      else { done = true; clearTimeout(timer); sock.end(); resolve(true); }
    });
    sock.on('error', e => { if (!done) { done = true; clearTimeout(timer); reject(e); } });
  });
}

function web3KeyFor(email){
  // WEB3FORMS_KEYS="a@gmail.com:key1,b@gmail.com:key2" veya tek WEB3FORMS_KEY
  const map = (process.env.WEB3FORMS_KEYS||'').split(',').map(x=>x.trim()).filter(Boolean)
    .reduce((m,p)=>{const i=p.indexOf(':');if(i>0)m[p.slice(0,i).toLowerCase()]=p.slice(i+1);return m},{});
  return map[email.toLowerCase()] || process.env.WEB3FORMS_KEY || '';
}

async function sendOtpMail(email, code) {
  const user = process.env.GMAIL_USER;
  const pass = (process.env.GMAIL_APP_PASS || '').replace(/\s/g, '');
  if (user && pass) {
    try {
      await smtpSend(user, pass, email, 'CAGON Yonetim Paneli - Dogrulama Kodu',
        'Yonetim paneli giris kodunuz: ' + code + '\n\nKod 5 dakika gecerlidir. Bu istegi siz yapmadiysaniz yok sayin.');
      return { sent: true, detail: 'smtp' };
    } catch (e) {
      // smtp basarisiz — web3forms'a dus
    }
  }
  const w3k = web3KeyFor(email);
  if (w3k) {
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: w3k,
          subject: 'CAGON Yonetim Paneli - Dogrulama Kodu',
          message: 'Yonetim paneli giris kodunuz: ' + code + ' (5 dakika gecerli)',
          from_name: 'CAGON Admin'
        })
      });
      const t = await r.text();
      return { sent: r.ok && /success/i.test(t), detail: 'web3forms: ' + t.slice(0,200) };
    } catch (e) { /* formsubmit'e dus */ }
  }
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
    return { sent: r.ok && /success/i.test(t), detail: t.slice(0, 300) };
  } catch (e) { return { sent: false, detail: String(e) }; }
}

module.exports = { makeToken, checkToken, ghGet, ghPut, readDB, writeDB, rawUrl, otpCode, sendOtpMail };
