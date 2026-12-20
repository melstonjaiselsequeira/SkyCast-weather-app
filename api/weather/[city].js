const {
  sanitizeString,
  setSecurityHeaders,
  fetchBundleByCity,
  handleApiError,
} = require('../_lib/weather');

module.exports = async (req, res) => {
  setSecurityHeaders(res);
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const rawCity = Array.isArray(req.query?.city) ? req.query.city[0] : req.query?.city;
    const city = sanitizeString(rawCity);
    if (!city) {
      return res.status(400).json({ message: 'A valid city name is required.' });
    }
    const payload = await fetchBundleByCity(city);
    return res.status(200).json(payload);
  } catch (err) {
    return handleApiError(res, err);
  }
};
