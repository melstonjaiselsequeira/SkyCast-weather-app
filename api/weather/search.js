const {
  sanitizeString,
  setSecurityHeaders,
  searchCities,
  handleApiError,
} = require('../_lib/weather');

module.exports = async (req, res) => {
  setSecurityHeaders(res);
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const q = sanitizeString(req.query?.q);
    if (q.length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters.' });
    }
    const results = await searchCities(q);
    return res.status(200).json(results);
  } catch (err) {
    return handleApiError(res, err);
  }
};
