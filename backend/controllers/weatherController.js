const SearchHistory = require('../models/SearchHistory');
const Favorite = require('../models/Favorite');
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

    await SearchHistory.create({
      city: current.city,
      country: current.country,
      temperature: current.temperature,
      description: current.description,
      icon: current.icon,
    });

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

    await SearchHistory.create({
      city: current.city,
      country: current.country,
      temperature: current.temperature,
      description: current.description,
      icon: current.icon,
    });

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

exports.getHistory = async (_req, res) => {
  try {
    const history = await SearchHistory.find().sort({ createdAt: -1 }).limit(10);
    return res.json(history);
  } catch (err) {
    console.error('Failed to read history:', err.message);
    return res.status(500).json({ message: 'Failed to load search history.' });
  }
};

exports.clearHistory = async (_req, res) => {
  try {
    await SearchHistory.deleteMany({});
    return res.json({ message: 'History cleared' });
  } catch (err) {
    console.error('Failed to clear history:', err.message);
    return res.status(500).json({ message: 'Failed to clear search history.' });
  }
};

exports.getFavorites = async (_req, res) => {
  try {
    const favorites = await Favorite.find().sort({ createdAt: -1 });
    return res.json(favorites);
  } catch (err) {
    console.error('Failed to read favorites:', err.message);
    return res.status(500).json({ message: 'Failed to load favorites.' });
  }
};

exports.addFavorite = async (req, res) => {
  try {
    const city = sanitizeString(req.body?.city);
    const country = sanitizeString(req.body?.country || '', 16);
    const lat = req.body?.lat !== undefined ? parseCoordinate(req.body.lat, -90, 90) : undefined;
    const lon = req.body?.lon !== undefined ? parseCoordinate(req.body.lon, -180, 180) : undefined;

    if (!city) {
      return res.status(400).json({ message: 'A valid city name is required.' });
    }

    const update = { city, country };
    if (lat !== null && lat !== undefined) update.lat = lat;
    if (lon !== null && lon !== undefined) update.lon = lon;

    const favorite = await Favorite.findOneAndUpdate(
      { city },
      update,
      { upsert: true, new: true }
    );
    return res.status(201).json(favorite);
  } catch (err) {
    console.error('Failed to save favorite:', err.message);
    return res.status(400).json({ message: 'Could not save favorite city.' });
  }
};

exports.removeFavorite = async (req, res) => {
  try {
    const city = sanitizeString(req.params.city);
    if (!city) {
      return res.status(400).json({ message: 'A valid city name is required.' });
    }
    await Favorite.findOneAndDelete({ city });
    return res.json({ message: 'Removed from favorites' });
  } catch (err) {
    console.error('Failed to remove favorite:', err.message);
    return res.status(500).json({ message: 'Failed to remove favorite city.' });
  }
};
