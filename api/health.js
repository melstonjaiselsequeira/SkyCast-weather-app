const { setSecurityHeaders } = require('./_lib/weather');

module.exports = (req, res) => {
  setSecurityHeaders(res);
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }
  return res.status(200).json({ status: 'ok', message: 'SkyCast API is running' });
};
