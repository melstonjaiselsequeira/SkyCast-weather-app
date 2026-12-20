const nowSec = () => Math.floor(Date.now() / 1000);

const buildSolarWindow = (timezone, sunriseHour, sunsetHour) => {
  const now = nowSec();
  const localNow = now + timezone;
  const localMidnight = Math.floor(localNow / 86400) * 86400;
  return {
    sunrise: localMidnight + Math.round(sunriseHour * 3600) - timezone,
    sunset: localMidnight + Math.round(sunsetHour * 3600) - timezone,
  };
};

const buildDayOffsets = (items) => {
  const today = new Date();
  return items.map((item, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() + idx);
    const date = d.toISOString().split('T')[0];
    return { ...item, date };
  });
};

const buildHourly = (timezone, points) => {
  const base = Math.floor(nowSec() / 3600) * 3600;
  return points.map((p, idx) => ({
    dt: base + (idx + 1) * 3 * 3600,
    timezone,
    ...p,
  }));
};

export const SHOWCASE_CITIES = [
  {
    key: 'Tokyo',
    tag: 'Neon Rain',
    subtitle: 'Shibuya · Nocturnal Showers',
    accent: '#38bdf8',
    data: () => {
      const t = nowSec();
      const tz = 32400;
      return {
        current: {
          city: 'Tokyo',
          country: 'JP',
          temperature: 17,
          feelsLike: 16,
          tempMin: 14,
          tempMax: 19,
          humidity: 82,
          windSpeed: 5.4,
          windDeg: 135,
          windGust: 8.9,
          pressure: 1008,
          visibility: 7200,
          clouds: 90,
          main: 'Rain',
          weatherId: 501,
          description: 'moderate rain',
          icon: '10n',
          lat: 35.6762,
          lon: 139.6503,
          ...buildSolarWindow(tz, 6.75, 16.55),
          timezone: tz,
          dt: t,
        },
        hourly: buildHourly(tz, [
          { temperature: 17, feelsLike: 16, humidity: 84, windSpeed: 5.6, pop: 85, main: 'Rain', description: 'moderate rain', icon: '10n' },
          { temperature: 16, feelsLike: 15, humidity: 86, windSpeed: 6.1, pop: 90, main: 'Rain', description: 'heavy rain', icon: '10n' },
          { temperature: 15, feelsLike: 14, humidity: 85, windSpeed: 4.8, pop: 70, main: 'Rain', description: 'light rain', icon: '10n' },
          { temperature: 16, feelsLike: 15, humidity: 78, windSpeed: 4.2, pop: 40, main: 'Clouds', description: 'overcast clouds', icon: '04d' },
          { temperature: 19, feelsLike: 18, humidity: 68, windSpeed: 3.9, pop: 20, main: 'Clouds', description: 'broken clouds', icon: '03d' },
          { temperature: 21, feelsLike: 20, humidity: 60, windSpeed: 3.5, pop: 10, main: 'Clear', description: 'clear sky', icon: '01d' },
          { temperature: 20, feelsLike: 19, humidity: 64, windSpeed: 3.1, pop: 15, main: 'Clouds', description: 'few clouds', icon: '02d' },
          { temperature: 18, feelsLike: 17, humidity: 71, windSpeed: 2.9, pop: 20, main: 'Clouds', description: 'scattered clouds', icon: '02n' },
        ]),
        forecast: buildDayOffsets([
          { tempMin: 14, tempMax: 19, pop: 90, humidity: 82, windSpeed: 6.1, main: 'Rain', description: 'moderate rain', icon: '10d' },
          { tempMin: 15, tempMax: 22, pop: 20, humidity: 62, windSpeed: 3.8, main: 'Clouds', description: 'scattered clouds', icon: '02d' },
          { tempMin: 16, tempMax: 24, pop: 5, humidity: 54, windSpeed: 3.1, main: 'Clear', description: 'clear sky', icon: '01d' },
          { tempMin: 17, tempMax: 23, pop: 35, humidity: 66, windSpeed: 4.4, main: 'Clouds', description: 'broken clouds', icon: '03d' },
          { tempMin: 15, tempMax: 20, pop: 75, humidity: 79, windSpeed: 5.5, main: 'Rain', description: 'light rain', icon: '10d' },
        ]),
        airQuality: {
          aqi: 1,
          components: { pm2_5: 6.2, pm10: 11.4, o3: 48.1, no2: 14.3, so2: 2.1, co: 210.4 },
        },
      };
    },
  },
  {
    key: 'New York',
    tag: 'Clear Cosmos',
    subtitle: 'Manhattan · Crisp Starlight',
    accent: '#818cf8',
    data: () => {
      const t = nowSec();
      const tz = -18000;
      return {
        current: {
          city: 'New York',
          country: 'US',
          temperature: 12,
          feelsLike: 10,
          tempMin: 8,
          tempMax: 15,
          humidity: 48,
          windSpeed: 4.1,
          windDeg: 310,
          windGust: 6.8,
          pressure: 1022,
          visibility: 10000,
          clouds: 8,
          main: 'Clear',
          weatherId: 800,
          description: 'clear sky',
          icon: '01n',
          lat: 40.7128,
          lon: -74.006,
          ...buildSolarWindow(tz, 7.25, 16.5),
          timezone: tz,
          dt: t,
        },
        hourly: buildHourly(tz, [
          { temperature: 11, feelsLike: 9, humidity: 50, windSpeed: 3.9, pop: 0, main: 'Clear', description: 'clear sky', icon: '01n' },
          { temperature: 10, feelsLike: 8, humidity: 53, windSpeed: 3.5, pop: 0, main: 'Clear', description: 'clear sky', icon: '01n' },
          { temperature: 9, feelsLike: 7, humidity: 56, windSpeed: 3.2, pop: 5, main: 'Clear', description: 'clear sky', icon: '01n' },
          { temperature: 11, feelsLike: 10, humidity: 51, windSpeed: 3.8, pop: 5, main: 'Clear', description: 'clear sky', icon: '01d' },
          { temperature: 14, feelsLike: 13, humidity: 44, windSpeed: 4.5, pop: 10, main: 'Clouds', description: 'few clouds', icon: '02d' },
          { temperature: 16, feelsLike: 15, humidity: 41, windSpeed: 5.0, pop: 10, main: 'Clear', description: 'clear sky', icon: '01d' },
          { temperature: 15, feelsLike: 14, humidity: 45, windSpeed: 4.3, pop: 5, main: 'Clear', description: 'clear sky', icon: '01d' },
          { temperature: 13, feelsLike: 11, humidity: 49, windSpeed: 3.7, pop: 5, main: 'Clear', description: 'clear sky', icon: '01n' },
        ]),
        forecast: buildDayOffsets([
          { tempMin: 8, tempMax: 16, pop: 5, humidity: 48, windSpeed: 4.5, main: 'Clear', description: 'clear sky', icon: '01d' },
          { tempMin: 9, tempMax: 18, pop: 10, humidity: 46, windSpeed: 3.9, main: 'Clouds', description: 'few clouds', icon: '02d' },
          { tempMin: 11, tempMax: 19, pop: 30, humidity: 58, windSpeed: 5.2, main: 'Clouds', description: 'scattered clouds', icon: '03d' },
          { tempMin: 10, tempMax: 15, pop: 65, humidity: 74, windSpeed: 6.4, main: 'Rain', description: 'light rain', icon: '10d' },
          { tempMin: 7, tempMax: 14, pop: 10, humidity: 50, windSpeed: 4.8, main: 'Clear', description: 'clear sky', icon: '01d' },
        ]),
        airQuality: {
          aqi: 2,
          components: { pm2_5: 9.8, pm10: 17.5, o3: 62.4, no2: 21.7, so2: 3.4, co: 245.2 },
        },
      };
    },
  },
  {
    key: 'Dubai',
    tag: 'Solar Gold',
    subtitle: 'Marina · Desert Radiance',
    accent: '#fbbf24',
    data: () => {
      const t = nowSec();
      const tz = 14400;
      return {
        current: {
          city: 'Dubai',
          country: 'AE',
          temperature: 34,
          feelsLike: 36,
          tempMin: 27,
          tempMax: 36,
          humidity: 34,
          windSpeed: 4.6,
          windDeg: 295,
          windGust: 7.2,
          pressure: 1011,
          visibility: 10000,
          clouds: 4,
          main: 'Clear',
          weatherId: 800,
          description: 'sunlit clear sky',
          icon: '01d',
          lat: 25.2048,
          lon: 55.2708,
          ...buildSolarWindow(tz, 7.0, 17.6),
          timezone: tz,
          dt: t,
        },
        hourly: buildHourly(tz, [
          { temperature: 35, feelsLike: 37, humidity: 31, windSpeed: 5.1, pop: 0, main: 'Clear', description: 'clear sky', icon: '01d' },
          { temperature: 36, feelsLike: 38, humidity: 28, windSpeed: 5.5, pop: 0, main: 'Clear', description: 'clear sky', icon: '01d' },
          { temperature: 33, feelsLike: 35, humidity: 35, windSpeed: 4.8, pop: 0, main: 'Clear', description: 'clear sky', icon: '01d' },
          { temperature: 30, feelsLike: 31, humidity: 43, windSpeed: 3.9, pop: 0, main: 'Clear', description: 'clear sky', icon: '01n' },
          { temperature: 28, feelsLike: 29, humidity: 48, windSpeed: 3.2, pop: 0, main: 'Clear', description: 'clear sky', icon: '01n' },
          { temperature: 27, feelsLike: 28, humidity: 51, windSpeed: 2.9, pop: 0, main: 'Clear', description: 'clear sky', icon: '01n' },
          { temperature: 30, feelsLike: 31, humidity: 42, windSpeed: 3.7, pop: 0, main: 'Clear', description: 'clear sky', icon: '01d' },
          { temperature: 34, feelsLike: 36, humidity: 33, windSpeed: 4.4, pop: 0, main: 'Clear', description: 'clear sky', icon: '01d' },
        ]),
        forecast: buildDayOffsets([
          { tempMin: 27, tempMax: 36, pop: 0, humidity: 34, windSpeed: 5.5, main: 'Clear', description: 'clear sky', icon: '01d' },
          { tempMin: 28, tempMax: 37, pop: 0, humidity: 30, windSpeed: 5.1, main: 'Clear', description: 'clear sky', icon: '01d' },
          { tempMin: 27, tempMax: 35, pop: 5, humidity: 38, windSpeed: 6.0, main: 'Clouds', description: 'few clouds', icon: '02d' },
          { tempMin: 26, tempMax: 34, pop: 0, humidity: 41, windSpeed: 4.9, main: 'Clear', description: 'clear sky', icon: '01d' },
          { tempMin: 27, tempMax: 36, pop: 0, humidity: 35, windSpeed: 4.5, main: 'Clear', description: 'clear sky', icon: '01d' },
        ]),
        airQuality: {
          aqi: 3,
          components: { pm2_5: 22.4, pm10: 54.0, o3: 78.2, no2: 19.6, so2: 6.8, co: 290.1 },
        },
      };
    },
  },
  {
    key: 'Reykjavik',
    tag: 'Arctic Snow',
    subtitle: 'North Atlantic · Frost Drift',
    accent: '#93c5fd',
    data: () => {
      const t = nowSec();
      const tz = 0;
      return {
        current: {
          city: 'Reykjavik',
          country: 'IS',
          temperature: -2,
          feelsLike: -7,
          tempMin: -5,
          tempMax: 0,
          humidity: 79,
          windSpeed: 7.8,
          windDeg: 25,
          windGust: 12.4,
          pressure: 998,
          visibility: 4500,
          clouds: 88,
          main: 'Snow',
          weatherId: 601,
          description: 'drifting snow',
          icon: '13d',
          lat: 64.1466,
          lon: -21.9426,
          ...buildSolarWindow(tz, 11.2, 15.5),
          timezone: tz,
          dt: t,
        },
        hourly: buildHourly(tz, [
          { temperature: -2, feelsLike: -7, humidity: 80, windSpeed: 7.8, pop: 80, main: 'Snow', description: 'snow', icon: '13d' },
          { temperature: -3, feelsLike: -8, humidity: 82, windSpeed: 8.2, pop: 85, main: 'Snow', description: 'snow', icon: '13n' },
          { temperature: -4, feelsLike: -10, humidity: 84, windSpeed: 7.1, pop: 75, main: 'Snow', description: 'light snow', icon: '13n' },
          { temperature: -5, feelsLike: -10, humidity: 81, windSpeed: 6.0, pop: 55, main: 'Snow', description: 'light snow', icon: '13n' },
          { temperature: -4, feelsLike: -9, humidity: 77, windSpeed: 5.4, pop: 35, main: 'Clouds', description: 'overcast clouds', icon: '04n' },
          { temperature: -2, feelsLike: -6, humidity: 73, windSpeed: 4.9, pop: 25, main: 'Clouds', description: 'broken clouds', icon: '03d' },
          { temperature: -1, feelsLike: -5, humidity: 70, windSpeed: 4.4, pop: 20, main: 'Clouds', description: 'scattered clouds', icon: '02d' },
          { temperature: -2, feelsLike: -6, humidity: 74, windSpeed: 5.1, pop: 40, main: 'Snow', description: 'light snow', icon: '13n' },
        ]),
        forecast: buildDayOffsets([
          { tempMin: -5, tempMax: 0, pop: 85, humidity: 79, windSpeed: 8.2, main: 'Snow', description: 'drifting snow', icon: '13d' },
          { tempMin: -6, tempMax: -1, pop: 60, humidity: 75, windSpeed: 6.7, main: 'Snow', description: 'light snow', icon: '13d' },
          { tempMin: -4, tempMax: 1, pop: 25, humidity: 68, windSpeed: 5.2, main: 'Clouds', description: 'broken clouds', icon: '03d' },
          { tempMin: -2, tempMax: 3, pop: 45, humidity: 74, windSpeed: 7.4, main: 'Rain', description: 'sleet showers', icon: '09d' },
          { tempMin: -5, tempMax: 0, pop: 70, humidity: 80, windSpeed: 8.5, main: 'Snow', description: 'snow', icon: '13d' },
        ]),
        airQuality: {
          aqi: 1,
          components: { pm2_5: 2.4, pm10: 5.1, o3: 41.0, no2: 4.8, so2: 1.1, co: 162.0 },
        },
      };
    },
  },
  {
    key: 'Zurich',
    tag: 'Alpine Storm',
    subtitle: 'Lake Basin · Electric Cell',
    accent: '#a78bfa',
    data: () => {
      const t = nowSec();
      const tz = 3600;
      return {
        current: {
          city: 'Zurich',
          country: 'CH',
          temperature: 14,
          feelsLike: 13,
          tempMin: 10,
          tempMax: 17,
          humidity: 88,
          windSpeed: 9.6,
          windDeg: 240,
          windGust: 15.8,
          pressure: 1002,
          visibility: 5600,
          clouds: 96,
          main: 'Thunderstorm',
          weatherId: 211,
          description: 'thunderstorm with rain',
          icon: '11d',
          lat: 47.3769,
          lon: 8.5417,
          ...buildSolarWindow(tz, 8.15, 16.65),
          timezone: tz,
          dt: t,
        },
        hourly: buildHourly(tz, [
          { temperature: 14, feelsLike: 13, humidity: 89, windSpeed: 10.2, pop: 95, main: 'Thunderstorm', description: 'thunderstorm', icon: '11d' },
          { temperature: 13, feelsLike: 12, humidity: 91, windSpeed: 9.1, pop: 90, main: 'Thunderstorm', description: 'thunderstorm', icon: '11n' },
          { temperature: 12, feelsLike: 11, humidity: 87, windSpeed: 6.8, pop: 70, main: 'Rain', description: 'moderate rain', icon: '10n' },
          { temperature: 11, feelsLike: 10, humidity: 82, windSpeed: 4.9, pop: 45, main: 'Rain', description: 'light rain', icon: '10n' },
          { temperature: 12, feelsLike: 11, humidity: 76, windSpeed: 3.7, pop: 25, main: 'Clouds', description: 'broken clouds', icon: '04d' },
          { temperature: 15, feelsLike: 14, humidity: 66, windSpeed: 3.4, pop: 15, main: 'Clouds', description: 'scattered clouds', icon: '03d' },
          { temperature: 17, feelsLike: 16, humidity: 58, windSpeed: 3.1, pop: 10, main: 'Clear', description: 'clear sky', icon: '01d' },
          { temperature: 14, feelsLike: 13, humidity: 64, windSpeed: 2.8, pop: 10, main: 'Clouds', description: 'few clouds', icon: '02n' },
        ]),
        forecast: buildDayOffsets([
          { tempMin: 10, tempMax: 17, pop: 95, humidity: 88, windSpeed: 10.2, main: 'Thunderstorm', description: 'thunderstorm', icon: '11d' },
          { tempMin: 11, tempMax: 19, pop: 30, humidity: 67, windSpeed: 4.1, main: 'Clouds', description: 'scattered clouds', icon: '03d' },
          { tempMin: 12, tempMax: 21, pop: 10, humidity: 55, windSpeed: 3.0, main: 'Clear', description: 'clear sky', icon: '01d' },
          { tempMin: 11, tempMax: 20, pop: 20, humidity: 59, windSpeed: 3.6, main: 'Clouds', description: 'few clouds', icon: '02d' },
          { tempMin: 9, tempMax: 16, pop: 65, humidity: 78, windSpeed: 5.8, main: 'Rain', description: 'moderate rain', icon: '10d' },
        ]),
        airQuality: {
          aqi: 1,
          components: { pm2_5: 4.5, pm10: 8.2, o3: 52.0, no2: 9.7, so2: 1.5, co: 185.0 },
        },
      };
    },
  },
  {
    key: 'London',
    tag: 'Misty Dusk',
    subtitle: 'Thames · Silver Veil',
    accent: '#67e8f9',
    data: () => {
      const t = nowSec();
      const tz = 0;
      return {
        current: {
          city: 'London',
          country: 'GB',
          temperature: 11,
          feelsLike: 10,
          tempMin: 8,
          tempMax: 13,
          humidity: 91,
          windSpeed: 3.4,
          windDeg: 205,
          windGust: 5.5,
          pressure: 1016,
          visibility: 2800,
          clouds: 84,
          main: 'Mist',
          weatherId: 701,
          description: 'atmospheric mist',
          icon: '50d',
          lat: 51.5074,
          lon: -0.1278,
          ...buildSolarWindow(tz, 8.05, 15.9),
          timezone: tz,
          dt: t,
        },
        hourly: buildHourly(tz, [
          { temperature: 11, feelsLike: 10, humidity: 91, windSpeed: 3.4, pop: 30, main: 'Mist', description: 'mist', icon: '50d' },
          { temperature: 12, feelsLike: 11, humidity: 86, windSpeed: 3.9, pop: 35, main: 'Clouds', description: 'overcast clouds', icon: '04d' },
          { temperature: 13, feelsLike: 12, humidity: 80, windSpeed: 4.4, pop: 40, main: 'Clouds', description: 'broken clouds', icon: '04d' },
          { temperature: 12, feelsLike: 11, humidity: 83, windSpeed: 4.1, pop: 55, main: 'Rain', description: 'light drizzle', icon: '09n' },
          { temperature: 10, feelsLike: 9, humidity: 88, windSpeed: 3.5, pop: 45, main: 'Mist', description: 'mist', icon: '50n' },
          { temperature: 9, feelsLike: 8, humidity: 90, windSpeed: 3.1, pop: 25, main: 'Mist', description: 'mist', icon: '50n' },
          { temperature: 10, feelsLike: 9, humidity: 85, windSpeed: 3.6, pop: 20, main: 'Clouds', description: 'scattered clouds', icon: '03d' },
          { temperature: 12, feelsLike: 11, humidity: 78, windSpeed: 4.2, pop: 15, main: 'Clouds', description: 'few clouds', icon: '02d' },
        ]),
        forecast: buildDayOffsets([
          { tempMin: 8, tempMax: 13, pop: 55, humidity: 88, windSpeed: 4.4, main: 'Mist', description: 'atmospheric mist', icon: '50d' },
          { tempMin: 9, tempMax: 15, pop: 40, humidity: 79, windSpeed: 5.1, main: 'Clouds', description: 'broken clouds', icon: '04d' },
          { tempMin: 10, tempMax: 16, pop: 20, humidity: 71, windSpeed: 4.0, main: 'Clouds', description: 'scattered clouds', icon: '03d' },
          { tempMin: 8, tempMax: 14, pop: 75, humidity: 84, windSpeed: 6.2, main: 'Rain', description: 'light rain', icon: '10d' },
          { tempMin: 7, tempMax: 15, pop: 15, humidity: 68, windSpeed: 3.8, main: 'Clear', description: 'clear sky', icon: '01d' },
        ]),
        airQuality: {
          aqi: 2,
          components: { pm2_5: 11.2, pm10: 19.4, o3: 44.8, no2: 26.1, so2: 2.9, co: 232.0 },
        },
      };
    },
  },
];

export const getShowcaseWeather = (cityName) => {
  const target = cityName.trim().toLowerCase();
  const match = SHOWCASE_CITIES.find((c) => c.key.toLowerCase() === target);
  return match ? match.data() : null;
};
