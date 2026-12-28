const { makeToken, otpCode } = require('./_lib');

const ALLOWED = (process.env.ADMIN_EMAILS || 'cagonsecuritysystems@gmail.com')
  .split(',').map(e => e.trim().toLowerCase()).filter(Boolean);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const { credential, password, email, otp } = req.body || {};

  // E-posta OTP ile giriş (allowlist'teki gmail'lere kod gönderilir)
  if (email && otp) {
    const em = String(email).trim().toLowerCase();
    const code = String(otp).trim();
    if (!ALLOWED.includes(em)) return res.status(403).json({ error: 'Bu e-posta yetkili değil' });
    if (code === otpCode(em, 0) || code === otpCode(em, 1)) {
      return res.json({ token: makeToken(em), email: em });
    }
    return res.status(401).json({ error: 'Kod hatalı veya süresi doldu' });
  }

  // Google ID token ile giriş
  if (credential) {
    try {
      const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(credential));
      const d = await r.json();
      const cid = process.env.GOOGLE_CLIENT_ID;
      if (!d.email || (cid && d.aud !== cid)) return res.status(401).json({ error: 'Google doğrulama başarısız' });
      const em = d.email.toLowerCase();
      if (!ALLOWED.includes(em)) return res.status(403).json({ error: 'Bu e-posta yetkili değil: ' + em });
      return res.json({ token: makeToken(em), email: em });
    } catch (e) { return res.status(500).json({ error: String(e) }); }
  }

  // Break-glass: panel şifresi (env ADMIN_PASS)
  if (password && process.env.ADMIN_PASS && password === process.env.ADMIN_PASS) {
    return res.json({ token: makeToken('admin'), email: 'admin' });
  }
  res.status(401).json({ error: 'Giriş başarısız' });
};
