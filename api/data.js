const { readDB } = require('./_lib');

let cache = { t: 0, db: null };

module.exports = async (req, res) => {
  try {
    if (!cache.db || Date.now() - cache.t > 15000) {
      const { db } = await readDB();
      cache = { t: Date.now(), db };
    }
    res.setHeader('Cache-Control', 'no-store');
    res.json(cache.db);
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
};
