module.exports = async (req, res) => {
  res.json({ googleClientId: process.env.GOOGLE_CLIENT_ID || '' });
};
