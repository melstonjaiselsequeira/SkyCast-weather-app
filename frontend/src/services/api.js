import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/weather',
  timeout: 10000,
});

export const getWeather = (city) => api.get(`/${encodeURIComponent(city)}`);
export const getWeatherByCoords = (lat, lon) =>
  api.get('/coords', { params: { lat, lon } });
export const searchCities = (q) => api.get('/search', { params: { q } });
export const getHistory = () => api.get('/history');
export const clearHistory = () => api.delete('/history');
export const getFavorites = () => api.get('/favorites');
export const addFavorite = (data) => api.post('/favorites', data);
export const removeFavorite = (city) =>
  api.delete(`/favorites/${encodeURIComponent(city)}`);
