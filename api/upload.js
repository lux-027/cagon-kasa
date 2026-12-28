const { checkToken, ghGet, ghPut, rawUrl } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  if (!checkToken(req)) return res.status(401).json({ error: 'Yetkisiz' });
  try {
    const { name, data } = req.body || {};
    if (!name || !data) return res.status(400).json({ error: 'Eksik veri' });
    const safe = name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase();
    const path = 'İmage/uploads/' + Date.now() + '-' + safe;
    const cur = await ghGet(path);
    await ghPut(path, data, 'admin: image ' + safe, cur && cur.sha);
    res.json({ url: rawUrl(path) });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
};
