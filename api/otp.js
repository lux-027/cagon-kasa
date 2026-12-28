const { readDB, writeDB, otpCode, sendOtpMail } = require('./_lib');

const ALLOWED = (process.env.ADMIN_EMAILS || 'cagonsecuritysystems@gmail.com')
  .split(',').map(e => e.trim().toLowerCase()).filter(Boolean);

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  const email = String((req.body || {}).email || '').trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return res.status(400).json({ error: 'Geçerli bir e-posta girin' });

  // İzinli değilse aynı yanıtı ver (liste sızmasın)
  if (!ALLOWED.includes(email)) return res.json({ sent: true });

  try {
    const { sha, db } = await readDB();
    db.meta = db.meta || {};
    db.meta.otpSent = db.meta.otpSent || {};
    const last = db.meta.otpSent[email] || 0;
    if (Date.now() - last < 60000) return res.json({ sent: true, cooldown: true });
    const code = otpCode(email, 0);
    const r = await sendOtpMail(email, code);
    db.meta.otpSent[email] = Date.now();
    await writeDB(sha, db);
    const needsActivation = /activate|confirm/i.test(r.detail || '');
    return res.json({ sent: r.sent, needsActivation, detail: r.sent ? undefined : r.detail });
  } catch (e) {
    return res.status(500).json({ error: String(e) });
  }
};
