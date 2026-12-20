export const convertTemp = (celsius, unit = 'C') => {
  if (celsius === null || celsius === undefined || Number.isNaN(celsius)) return '--';
  return unit === 'F' ? Math.round((celsius * 9) / 5 + 32) : Math.round(celsius);
};

export const formatWind = (speedMs, unit = 'C') => {
  if (speedMs === null || speedMs === undefined) return '--';
  if (unit === 'F') {
    return `${(speedMs * 2.23694).toFixed(1)} mph`;
  }
  return `${(speedMs * 3.6).toFixed(1)} km/h`;
};

export const formatVisibility = (meters, unit = 'C') => {
  if (meters === null || meters === undefined) return '--';
  if (unit === 'F') {
    return `${(meters / 1609.34).toFixed(1)} mi`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
};

export const getWindDirection = (deg = 0) => {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(((deg % 360) / 22.5)) % 16];
};

export const getBeaufortLabel = (speedMs = 0) => {
  if (speedMs < 0.5) return 'Calm';
  if (speedMs < 3.3) return 'Light Breeze';
  if (speedMs < 7.9) return 'Gentle Breeze';
  if (speedMs < 13.8) return 'Fresh Wind';
  if (speedMs < 20.7) return 'Strong Gale';
  return 'Storm Force';
};

export const calcDewPoint = (tempC, humidity) => {
  const a = 17.27;
  const b = 237.7;
  const alpha = (a * tempC) / (b + tempC) + Math.log(Math.max(humidity, 1) / 100);
  return Math.round((b * alpha) / (a - alpha));
};

export const formatCityTime = (unixSec, timezoneOffset = 0) => {
  if (!unixSec) return '--:--';
  const date = new Date((unixSec + timezoneOffset) * 1000);
  const hours = date.getUTCHours();
  const minutes = String(date.getUTCMinutes()).padStart(2, '0');
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  return `${h12}:${minutes} ${period}`;
};

export const formatCityHour = (unixSec, timezoneOffset = 0) => {
  if (!unixSec) return '--';
  const date = new Date((unixSec + timezoneOffset) * 1000);
  const hours = date.getUTCHours();
  const period = hours >= 12 ? 'p' : 'a';
  const h12 = hours % 12 || 12;
  return `${h12}${period}`;
};

export const getCurrentCityClock = (timezoneOffset = 0) => {
  const nowUtcSec = Math.floor(Date.now() / 1000);
  const date = new Date((nowUtcSec + timezoneOffset) * 1000);
  const weekday = date.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  const month = date.toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' });
  const day = date.getUTCDate();
  const time = formatCityTime(nowUtcSec, timezoneOffset);
  return {
    dateLabel: `${weekday}, ${month} ${day}`,
    timeLabel: time,
  };
};

export const getSolarProgress = (sunrise, sunset, nowSec = Math.floor(Date.now() / 1000)) => {
  if (!sunrise || !sunset || sunset <= sunrise) {
    return { progress: 0.5, isDay: true, daylightHours: '12h 00m', remainingLabel: 'Daylight' };
  }
  const total = sunset - sunrise;
  const elapsed = nowSec - sunrise;
  const progress = Math.max(0, Math.min(1, elapsed / total));
  const isDay = nowSec >= sunrise && nowSec <= sunset;
  const totalH = Math.floor(total / 3600);
  const totalM = Math.floor((total % 3600) / 60);

  let remainingLabel = 'After sunset';
  if (nowSec < sunrise) {
    const rem = sunrise - nowSec;
    remainingLabel = `Sunrise in ${Math.floor(rem / 3600)}h ${Math.floor((rem % 3600) / 60)}m`;
  } else if (isDay) {
    const rem = sunset - nowSec;
    remainingLabel = `${Math.floor(rem / 3600)}h ${Math.floor((rem % 3600) / 60)}m of light left`;
  }

  return {
    progress,
    isDay,
    daylightHours: `${totalH}h ${String(totalM).padStart(2, '0')}m`,
    remainingLabel,
  };
};

export const getAqiMeta = (aqi) => {
  const map = {
    1: { label: 'Pristine', color: '#34d399', desc: 'Clean, crisp air ideal for outdoor endurance.' },
    2: { label: 'Fair', color: '#84cc16', desc: 'Acceptable air quality for nearly all activities.' },
    3: { label: 'Moderate', color: '#fbbf24', desc: 'Sensitive individuals should pace heavy exertion.' },
    4: { label: 'Poor', color: '#fb923c', desc: 'Elevated particulates; limit prolonged outdoor stay.' },
    5: { label: 'Hazardous', color: '#f87171', desc: 'High pollution load; indoor filtration recommended.' },
  };
  return map[aqi] || { label: 'Unavailable', color: '#94a3b8', desc: 'Air quality sensor offline.' };
};

export const getAtmosphereTheme = (current) => {
  if (!current) {
    return {
      scene: 'clear-night',
      accent: '#7c8cff',
      accentSecondary: '#38bdf8',
      badge: 'Ambient Standby',
    };
  }

  const icon = current.icon || '01d';
  const isNight = icon.endsWith('n');
  const main = (current.main || current.description || '').toLowerCase();

  if (main.includes('thunder') || icon.startsWith('11')) {
    return {
      scene: 'storm',
      accent: '#a78bfa',
      accentSecondary: '#38bdf8',
      badge: 'Electrical Storm',
    };
  }
  if (main.includes('snow') || icon.startsWith('13')) {
    return {
      scene: 'snow',
      accent: '#93c5fd',
      accentSecondary: '#e0f2fe',
      badge: 'Sub-Zero Frost',
    };
  }
  if (main.includes('rain') || main.includes('drizzle') || icon.startsWith('09') || icon.startsWith('10')) {
    return {
      scene: 'rain',
      accent: '#38bdf8',
      accentSecondary: '#818cf8',
      badge: 'Precipitation Active',
    };
  }
  if (main.includes('mist') || main.includes('fog') || main.includes('haze') || icon.startsWith('50')) {
    return {
      scene: 'mist',
      accent: '#94a3b8',
      accentSecondary: '#67e8f9',
      badge: 'Low Visibility Veil',
    };
  }
  if (main.includes('cloud') || icon.startsWith('02') || icon.startsWith('03') || icon.startsWith('04')) {
    return {
      scene: isNight ? 'clear-night' : 'clouds',
      accent: isNight ? '#818cf8' : '#60a5fa',
      accentSecondary: '#c084fc',
      badge: isNight ? 'Nocturnal Drift' : 'Cloud Canopy',
    };
  }
  if (isNight) {
    return {
      scene: 'clear-night',
      accent: '#818cf8',
      accentSecondary: '#22d3ee',
      badge: 'Clear Cosmos',
    };
  }
  return {
    scene: 'clear-day',
    accent: '#fbbf24',
    accentSecondary: '#fb7185',
    badge: 'Solar Radiance',
  };
};

export const getWeatherInsights = (current, hourly = [], airQuality = null) => {
  if (!current) return null;

  const temp = current.temperature;
  const wind = current.windSpeed ?? 0;
  const humidity = current.humidity ?? 50;
  const maxPop = hourly.length ? Math.max(...hourly.map((h) => h.pop ?? 0)) : 0;
  const main = (current.main || '').toLowerCase();

  let outfit = 'Light breathable layers';
  if (temp <= 2) outfit = 'Insulated thermal coat & gloves';
  else if (temp <= 10) outfit = 'Structured coat & warm mid-layer';
  else if (temp <= 18) outfit = 'Light jacket or knit overshirt';
  else if (temp >= 29) outfit = 'Ultralight linen & UV eyewear';

  if (maxPop >= 50 || main.includes('rain') || main.includes('drizzle')) {
    outfit += ' + waterproof shell';
  }

  let activityScore = 92;
  if (main.includes('thunder')) activityScore -= 55;
  else if (main.includes('rain')) activityScore -= 30;
  else if (main.includes('snow')) activityScore -= 25;
  if (temp < 4 || temp > 34) activityScore -= 20;
  if (wind > 10) activityScore -= 15;
  if (airQuality?.aqi >= 4) activityScore -= 25;
  activityScore = Math.max(15, Math.min(98, activityScore));

  let headline = 'Balanced atmospheric conditions across the metro basin.';
  if (main.includes('thunder')) {
    headline = 'Active convective cells overhead — stay indoors until lightning clears.';
  } else if (main.includes('snow')) {
    headline = 'Crisp freezing air with drifting snow flurries and reflective twilight.';
  } else if (main.includes('rain')) {
    headline = 'Steady rainfall cooling the skyline — slick surfaces and low ceiling ahead.';
  } else if (temp >= 32) {
    headline = 'Intense solar heat peaking midday — hydrate frequently and seek shade.';
  } else if (current.icon?.endsWith('n') && (current.clouds ?? 0) < 25) {
    headline = 'Exceptionally clear nocturnal sky — prime window for stargazing.';
  } else if (activityScore >= 85) {
    headline = 'Prime outdoor window — comfortable thermals with clean horizon clarity.';
  }

  return {
    headline,
    outfit,
    activityScore,
    rainRisk: maxPop,
    comfortLabel:
      humidity > 78 ? 'Humid' : humidity < 30 ? 'Arid' : temp >= 18 && temp <= 26 ? 'Optimal' : temp < 12 ? 'Brisk' : 'Warm',
  };
};
