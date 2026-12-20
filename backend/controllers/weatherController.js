const weatherService = require('../services/weatherService');

const sanitizeString = (value, maxLen = 100) => {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
};

const parseCoordinate = (value, min, max) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
};

const handleWeatherError = (res, err) => {
  const status = err.response?.status;
  if (status === 404) {
    return res.status(404).json({ message: 'City not found. Try another search.' });
  }
  if (status === 401) {
    return res.status(502).json({
      message: 'Weather provider authentication failed. Check server API configuration.',
    });
  }
  if (err.message?.startsWith('CONFIG_MISSING:')) {
    console.error(err.message);
    return res.status(503).json({ message: 'Weather service is not configured on the server.' });
  }
  console.error(err.response?.data?.message || err.message);
  return res.status(500).json({ message: 'Failed to fetch weather data.' });
};

exports.getWeather = async (req, res) => {
  try {
    const city = sanitizeString(req.params.city);
    if (!city) {
      return res.status(400).json({ message: 'A valid city name is required.' });
    }

    const [current, forecastBundle] = await Promise.all([
      weatherService.fetchCurrentWeather(city),
      weatherService.fetchForecastBundle(city),
    ]);

    const airQuality = await weatherService.fetchAirQuality(current.lat, current.lon);

    return res.json({
      current,
      forecast: forecastBundle.forecast,
      hourly: forecastBundle.hourly,
      airQuality,
    });
  } catch (err) {
    return handleWeatherError(res, err);
  }
};

exports.getWeatherByCoords = async (req, res) => {
  try {
    const lat = parseCoordinate(req.query.lat, -90, 90);
    const lon = parseCoordinate(req.query.lon, -180, 180);
    if (lat === null || lon === null) {
      return res.status(400).json({ message: 'Valid lat and lon coordinates are required.' });
    }

    const [current, forecastBundle, airQuality] = await Promise.all([
      weatherService.fetchCurrentByCoords(lat, lon),
      weatherService.fetchForecastBundleByCoords(lat, lon),
      weatherService.fetchAirQuality(lat, lon),
    ]);

    return res.json({
      current,
      forecast: forecastBundle.forecast,
      hourly: forecastBundle.hourly,
      airQuality,
    });
  } catch (err) {
    return handleWeatherError(res, err);
  }
};

exports.searchCities = async (req, res) => {
  try {
    const q = sanitizeString(req.query.q);
    if (q.length < 2) {
      return res.status(400).json({ message: 'Search query must be at least 2 characters.' });
    }
    const results = await weatherService.searchCities(q);
    return res.json(results);
  } catch (err) {
    return handleWeatherError(res, err);
  }
};
