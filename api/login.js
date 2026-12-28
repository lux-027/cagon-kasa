const { makeToken } = require('./_lib');

const ALLOWED = (process.env.ADMIN_EMAILS || 'cagonsecuritysystems@gmail.com')
  .split(',').map(e => e.trim().toLowerCase()).filter(Boolean);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const { credential, password } = req.body || {};

  // Google ID token ile giriş
  if (credential) {
    try {
      const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
      const d = await r.json();
      const cid = process.env.GOOGLE_CLIENT_ID;
      if (!d.email || (cid && d.aud !== cid)) return res.status(401).json({ error: 'Google doğrulama başarısız' });
      const email = d.email.toLowerCase();
      if (!ALLOWED.includes(email)) return res.status(403).json({ error: 'Bu e-posta yetkili değil: ' + email });
      return res.json({ token: makeToken(email), email });
    } catch (e) { return res.status(500).json({ error: String(e) }); }
  }

  // Yedek: panel şifresi
  if (password && password === process.env.ADMIN_PASS) {
    return res.json({ token: makeToken('admin'), email: 'admin' });
  }
  res.status(401).json({ error: 'Giriş başarısız' });
};
