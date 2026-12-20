const axios = require('axios');

const getBaseUrl = () => {
  const url = process.env.OPENWEATHER_BASE_URL;
  if (!url) {
    throw new Error('CONFIG_MISSING: OPENWEATHER_BASE_URL');
  }
  return url.replace(/\/+$/, '');
};

const getGeoUrl = () => {
  const url = process.env.OPENWEATHER_GEO_URL;
  if (!url) {
    throw new Error('CONFIG_MISSING: OPENWEATHER_GEO_URL');
  }
  return url.replace(/\/+$/, '');
};

const getApiKey = () => {
  const key = process.env.OPENWEATHER_API_KEY;
  if (!key || key === 'your_openweather_api_key_here') {
    throw new Error('CONFIG_MISSING: OPENWEATHER_API_KEY');
  }
  return key;
};

const http = axios.create({ timeout: 8000 });

const fetchCurrentWeather = async (city) => {
  const { data } = await http.get(`${getBaseUrl()}/weather`, {
    params: { q: city, appid: getApiKey(), units: 'metric' },
  });
  return formatCurrent(data);
};

const fetchCurrentByCoords = async (lat, lon) => {
  const { data } = await http.get(`${getBaseUrl()}/weather`, {
    params: { lat, lon, appid: getApiKey(), units: 'metric' },
  });
  return formatCurrent(data);
};

const fetchForecastBundle = async (city) => {
  const { data } = await http.get(`${getBaseUrl()}/forecast`, {
    params: { q: city, appid: getApiKey(), units: 'metric' },
  });
  return {
    forecast: formatForecast(data),
    hourly: formatHourly(data),
  };
};

const fetchForecastBundleByCoords = async (lat, lon) => {
  const { data } = await http.get(`${getBaseUrl()}/forecast`, {
    params: { lat, lon, appid: getApiKey(), units: 'metric' },
  });
  return {
    forecast: formatForecast(data),
    hourly: formatHourly(data),
  };
};

const fetchAirQuality = async (lat, lon) => {
  try {
    const { data } = await http.get(`${getBaseUrl()}/air_pollution`, {
      params: { lat, lon, appid: getApiKey() },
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

const searchCities = async (query) => {
  const { data } = await http.get(`${getGeoUrl()}/direct`, {
    params: { q: query, limit: 5, appid: getApiKey() },
  });
  return data.map((item) => ({
    name: item.name,
    country: item.country,
    state: item.state || '',
    lat: item.lat,
    lon: item.lon,
  }));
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

module.exports = {
  fetchCurrentWeather,
  fetchCurrentByCoords,
  fetchForecastBundle,
  fetchForecastBundleByCoords,
  fetchAirQuality,
  searchCities,
};
