const sanitizeString = (value, maxLen = 100) => {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
};

const parseCoordinate = (value, min, max) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < min || num > max) return null;
  return num;
};

const getEnvUrl = (name) => {
  const url = process.env[name];
  if (!url) {
    const err = new Error(`CONFIG_MISSING: ${name}`);
    err.code = 'CONFIG_MISSING';
    throw err;
  }
  return url.replace(/\/+$/, '');
};

const getApiKey = () => {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key || key === 'your_openweather_api_key_here') {
    const err = new Error('CONFIG_MISSING: OPENWEATHER_API_KEY');
    err.code = 'CONFIG_MISSING';
    throw err;
  }
  return key;
};

const setSecurityHeaders = (res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=300');
};

const fetchJson = async (baseUrl, path, params) => {
  const url = new URL(`${baseUrl}${path}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  });

  const response = await fetch(url.toString(), {
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    const err = new Error(`Upstream HTTP ${response.status}`);
    err.status = response.status;
    throw err;
  }

  return response.json();
};

const formatCurrent = (data) => ({
  city: data.name,
  country: data.sys.country,
  temperature: Math.round(data.main.temp),
  feelsLike: Math.round(data.main.feels_like),
  tempMin: Math.round(data.main.temp_min),
  tempMax: Math.round(data.main.temp_max),
  humidity: data.main.humidity,
  windSpeed: Number((data.wind?.speed ?? 0).toFixed(1)),
  windDeg: data.wind?.deg ?? 0,
  windGust: data.wind?.gust ? Number(data.wind.gust.toFixed(1)) : null,
  pressure: data.main.pressure,
  visibility: data.visibility ?? 10000,
  clouds: data.clouds?.all ?? 0,
  main: data.weather[0].main,
  weatherId: data.weather[0].id,
  description: data.weather[0].description,
  icon: data.weather[0].icon,
  lat: data.coord.lat,
  lon: data.coord.lon,
  sunrise: data.sys.sunrise,
  sunset: data.sys.sunset,
  timezone: data.timezone ?? 0,
  dt: data.dt,
});

const formatHourly = (data) => {
  const timezone = data.city?.timezone ?? 0;
  return (data.list || []).slice(0, 8).map((item) => ({
    dt: item.dt,
    timezone,
    temperature: Math.round(item.main.temp),
    feelsLike: Math.round(item.main.feels_like),
    humidity: item.main.humidity,
    windSpeed: Number((item.wind?.speed ?? 0).toFixed(1)),
    pop: Math.round((item.pop ?? 0) * 100),
    main: item.weather[0].main,
    description: item.weather[0].description,
    icon: item.weather[0].icon,
  }));
};

const formatForecast = (data) => {
  const daily = {};
  (data.list || []).forEach((item) => {
    const [date, time] = item.dt_txt.split(' ');
    const pop = Math.round((item.pop ?? 0) * 100);
    if (!daily[date]) {
      daily[date] = {
        date,
        tempMin: item.main.temp_min,
        tempMax: item.main.temp_max,
        pop,
        humidity: item.main.humidity,
        windSpeed: item.wind?.speed ?? 0,
        main: item.weather[0].main,
        description: item.weather[0].description,
        icon: item.weather[0].icon,
        hasMidday: time === '12:00:00',
      };
    } else {
      daily[date].tempMin = Math.min(daily[date].tempMin, item.main.temp_min);
      daily[date].tempMax = Math.max(daily[date].tempMax, item.main.temp_max);
      daily[date].pop = Math.max(daily[date].pop, pop);
      daily[date].windSpeed = Math.max(daily[date].windSpeed, item.wind?.speed ?? 0);
      if (time === '12:00:00' || (!daily[date].hasMidday && time === '15:00:00')) {
        daily[date].main = item.weather[0].main;
        daily[date].description = item.weather[0].description;
        daily[date].icon = item.weather[0].icon;
        daily[date].humidity = item.main.humidity;
        daily[date].hasMidday = true;
      }
    }
  });
  return Object.values(daily)
    .slice(0, 5)
    .map(({ hasMidday, ...d }) => ({
      ...d,
      tempMin: Math.round(d.tempMin),
      tempMax: Math.round(d.tempMax),
      windSpeed: Number(d.windSpeed.toFixed(1)),
    }));
};

const fetchAirQuality = async (lat, lon) => {
  try {
    const data = await fetchJson(getEnvUrl('OPENWEATHER_BASE_URL'), '/air_pollution', {
      lat,
      lon,
      appid: getApiKey(),
    });
    const entry = data.list?.[0];
    if (!entry) return null;
    return {
      aqi: entry.main.aqi,
      components: {
        pm2_5: Number((entry.components.pm2_5 ?? 0).toFixed(1)),
        pm10: Number((entry.components.pm10 ?? 0).toFixed(1)),
        o3: Number((entry.components.o3 ?? 0).toFixed(1)),
        no2: Number((entry.components.no2 ?? 0).toFixed(1)),
        so2: Number((entry.components.so2 ?? 0).toFixed(1)),
        co: Number((entry.components.co ?? 0).toFixed(1)),
      },
    };
  } catch {
    return null;
  }
};

const fetchBundleByCity = async (city) => {
  const baseUrl = getEnvUrl('OPENWEATHER_BASE_URL');
  const appid = getApiKey();
  const [rawCurrent, rawForecast] = await Promise.all([
    fetchJson(baseUrl, '/weather', { q: city, appid, units: 'metric' }),
    fetchJson(baseUrl, '/forecast', { q: city, appid, units: 'metric' }),
  ]);

  const current = formatCurrent(rawCurrent);
  const airQuality = await fetchAirQuality(current.lat, current.lon);

  return {
    current,
    forecast: formatForecast(rawForecast),
    hourly: formatHourly(rawForecast),
    airQuality,
  };
};

const fetchBundleByCoords = async (lat, lon) => {
  const baseUrl = getEnvUrl('OPENWEATHER_BASE_URL');
  const appid = getApiKey();
  const [rawCurrent, rawForecast, airQuality] = await Promise.all([
    fetchJson(baseUrl, '/weather', { lat, lon, appid, units: 'metric' }),
    fetchJson(baseUrl, '/forecast', { lat, lon, appid, units: 'metric' }),
    fetchAirQuality(lat, lon),
  ]);

  return {
    current: formatCurrent(rawCurrent),
    forecast: formatForecast(rawForecast),
    hourly: formatHourly(rawForecast),
    airQuality,
  };
};

const searchCities = async (q) => {
  const data = await fetchJson(getEnvUrl('OPENWEATHER_GEO_URL'), '/direct', {
    q,
    limit: 5,
    appid: getApiKey(),
  });
  return data.map((item) => ({
    name: item.name,
    country: item.country,
    state: item.state || '',
    lat: item.lat,
    lon: item.lon,
  }));
};

const handleApiError = (res, err) => {
  if (err.status === 404) {
    return res.status(404).json({ message: 'City not found. Try another search.' });
  }
  if (err.status === 401) {
    return res.status(502).json({
      message: 'Weather provider authentication failed. Check server API configuration.',
    });
  }
  if (err.code === 'CONFIG_MISSING') {
    console.error(err.message);
    return res.status(503).json({ message: 'Weather service is not configured on the server.' });
  }
  console.error(err.message);
  return res.status(500).json({ message: 'Failed to fetch weather data.' });
};

module.exports = {
  sanitizeString,
  parseCoordinate,
  setSecurityHeaders,
  fetchBundleByCity,
  fetchBundleByCoords,
  searchCities,
  handleApiError,
};
