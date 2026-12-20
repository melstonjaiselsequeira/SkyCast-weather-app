const {
  parseCoordinate,
  setSecurityHeaders,
  fetchBundleByCoords,
  handleApiError,
} = require('../_lib/weather');

module.exports = async (req, res) => {
  setSecurityHeaders(res);
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const lat = parseCoordinate(req.query?.lat, -90, 90);
    const lon = parseCoordinate(req.query?.lon, -180, 180);
    if (lat === null || lon === null) {
      return res.status(400).json({ message: 'Valid lat and lon coordinates are required.' });
    }
    const payload = await fetchBundleByCoords(lat, lon);
    return res.status(200).json(payload);
  } catch (err) {
    return handleApiError(res, err);
  }
};
