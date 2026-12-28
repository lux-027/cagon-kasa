const { checkToken, readDB, writeDB } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  if (!checkToken(req)) return res.status(401).json({ error: 'Yetkisiz' });
  try {
    const { db } = req.body || {};
    if (!db || typeof db.categories !== 'object' || !Array.isArray(db.products))
      return res.status(400).json({ error: 'Geçersiz veri' });
    const cur = await readDB();
    await writeDB(cur.sha, db);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
};
