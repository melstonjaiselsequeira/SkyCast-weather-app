import { useState, useEffect, useCallback, useMemo } from 'react';
import AtmosphereCanvas from './components/AtmosphereCanvas';
import SearchBar from './components/SearchBar';
import CurrentWeather from './components/CurrentWeather';
import HourlyChart from './components/HourlyChart';
import TelemetryBento from './components/TelemetryBento';
import Forecast from './components/Forecast';
import ComparePanel from './components/ComparePanel';
import Sidebar from './components/Sidebar';
import WelcomeShowcase from './components/WelcomeShowcase';
import {
  getWeather,
  getWeatherByCoords,
  getHistory,
  clearHistory as clearHistoryApi,
  getFavorites,
  addFavorite as addFavoriteApi,
  removeFavorite as removeFavoriteApi,
} from './services/api';
import { getShowcaseWeather } from './data/showcaseWeather';
import { getAtmosphereTheme } from './utils/weatherUtils';

const STORAGE_KEYS = {
  unit: 'skycast_unit',
  favorites: 'skycast_local_favorites',
  history: 'skycast_local_history',
};

const readLocal = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

function App() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusNotice, setStatusNotice] = useState('');
  const [dataSource, setDataSource] = useState('live'); // 'live' | 'showcase'
  const [unit, setUnit] = useState(() => localStorage.getItem(STORAGE_KEYS.unit) || 'C');
  const [history, setHistory] = useState(() => readLocal(STORAGE_KEYS.history, []));
  const [favorites, setFavorites] = useState(() => readLocal(STORAGE_KEYS.favorites, []));
  const [compareList, setCompareList] = useState([]);

  const theme = useMemo(() => getAtmosphereTheme(weather?.current), [weather]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.unit, unit);
  }, [unit]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', theme.accent);
    document.documentElement.style.setProperty('--accent-2', theme.accentSecondary);
  }, [theme]);

  const loadSidebar = useCallback(async () => {
    try {
      const [histRes, favRes] = await Promise.all([getHistory(), getFavorites()]);
      if (Array.isArray(histRes.data)) setHistory(histRes.data);
      if (Array.isArray(favRes.data)) setFavorites(favRes.data);
    } catch {
      /* Keep localStorage-backed sidebar state when backend is offline */
    }
  }, []);

  useEffect(() => {
    loadSidebar();
  }, [loadSidebar]);

  const recordLocalHistory = (current) => {
    setHistory((prev) => {
      const entry = {
        _id: `local-${Date.now()}`,
        city: current.city,
        country: current.country,
        temperature: current.temperature,
        description: current.description,
        icon: current.icon,
      };
      const filtered = prev.filter((item) => item.city.toLowerCase() !== current.city.toLowerCase());
      const next = [entry, ...filtered].slice(0, 8);
      localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(next));
      return next;
    });
  };

  const openShowcaseCity = (cityName, notice = '') => {
    const sample = getShowcaseWeather(cityName);
    if (!sample) return false;
    setWeather(sample);
    setDataSource('showcase');
    setError('');
    setStatusNotice(notice || `Interactive Showcase · ${sample.current.city}`);
    recordLocalHistory(sample.current);
    return true;
  };

  const fetchWeather = async (city) => {
    setLoading(true);
    setError('');
    setStatusNotice('');
    try {
      const { data } = await getWeather(city);
      setWeather(data);
      setDataSource('live');
      loadSidebar();
    } catch (err) {
      const fallback = getShowcaseWeather(city);
      if (fallback) {
        openShowcaseCity(
          city,
          'Live backend offline — displaying interactive atmospheric showcase.'
        );
      } else {
        setWeather(null);
        setError(
          err.response?.data?.message ||
            'Unable to reach the weather API. Start the backend server or explore a curated Showcase city below.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchByCoords = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true);
    setError('');
    setStatusNotice('');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const { data } = await getWeatherByCoords(latitude, longitude);
          setWeather(data);
          setDataSource('live');
          loadSidebar();
        } catch (err) {
          setWeather(null);
          setError(
            err.response?.data?.message ||
              'Could not fetch local weather from backend. Try launching a showcase city.'
          );
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError('Location access was denied. Search a city or launch a showcase portal.');
        setLoading(false);
      }
    );
  };

  const handleToggleFavorite = async () => {
    if (!weather?.current) return;
    const { city, country, lat, lon } = weather.current;
    const exists = favorites.some((f) => f.city.toLowerCase() === city.toLowerCase());

    if (exists) {
      setFavorites((prev) => {
        const next = prev.filter((f) => f.city.toLowerCase() !== city.toLowerCase());
        localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(next));
        return next;
      });
      try {
        await removeFavoriteApi(city);
        loadSidebar();
      } catch {
        /* local state already updated */
      }
    } else {
      const optimistic = { _id: `local-${city}`, city, country, lat, lon };
      setFavorites((prev) => {
        const next = [optimistic, ...prev];
        localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(next));
        return next;
      });
      try {
        await addFavoriteApi({ city, country, lat, lon });
        loadSidebar();
      } catch {
        /* local state already updated */
      }
    }
  };

  const handleRemoveFavorite = async (city) => {
    setFavorites((prev) => {
      const next = prev.filter((f) => f.city.toLowerCase() !== city.toLowerCase());
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(next));
      return next;
    });
    try {
      await removeFavoriteApi(city);
      loadSidebar();
    } catch {
      /* local state already updated */
    }
  };

  const handleClearHistory = async () => {
    setHistory([]);
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify([]));
    try {
      await clearHistoryApi();
    } catch {
      /* local state already updated */
    }
  };

  const handleToggleCompare = () => {
    if (!weather?.current) return;
    const cityName = weather.current.city;
    setCompareList((prev) => {
      const exists = prev.some((item) => item.current.city.toLowerCase() === cityName.toLowerCase());
      if (exists) {
        return prev.filter((item) => item.current.city.toLowerCase() !== cityName.toLowerCase());
      }
      return [weather, ...prev].slice(0, 3);
    });
  };

  const isFavorite =
    Boolean(weather?.current) &&
    favorites.some((f) => f.city.toLowerCase() === weather.current.city.toLowerCase());

  const isCompared =
    Boolean(weather?.current) &&
    compareList.some((item) => item.current.city.toLowerCase() === weather.current.city.toLowerCase());

  return (
    <div className="app-shell">
      <AtmosphereCanvas scene={theme.scene} />
      <div className="noise-overlay" aria-hidden="true" />

      <div className="app-container">
        {/* Top Floating Glass Nav */}
        <header className="top-nav">
          <button
            type="button"
            className="brand-btn"
            onClick={() => {
              setWeather(null);
              setError('');
              setStatusNotice('');
            }}
          >
            <span className="brand-mark">
              <span className="brand-orb" />
            </span>
            <div className="brand-text">
              <h1>SkyCast</h1>
              <span>Atmospheric Studio</span>
            </div>
          </button>

          <div className="nav-controls">
            {weather && (
              <span className={`mode-pill ${dataSource}`}>
                <span className="live-dot" />
                {dataSource === 'live' ? 'Live Telemetry' : 'Showcase Mode'}
              </span>
            )}

            <div className="unit-toggle" role="group" aria-label="Temperature unit">
              <button
                type="button"
                className={unit === 'C' ? 'active' : ''}
                onClick={() => setUnit('C')}
              >
                °C
              </button>
              <button
                type="button"
                className={unit === 'F' ? 'active' : ''}
                onClick={() => setUnit('F')}
              >
                °F
              </button>
            </div>
          </div>
        </header>

        <SearchBar onSearch={fetchWeather} onLocate={fetchByCoords} loading={loading} />

        {statusNotice && (
          <div className="status-banner">
            <span className="live-dot" />
            <span>{statusNotice}</span>
            <button type="button" onClick={() => setStatusNotice('')} aria-label="Dismiss notice">
              ×
            </button>
          </div>
        )}

        {error && (
          <div className="error-banner">
            <div>
              <strong>Atmospheric Signal Interrupted</strong>
              <p>{error}</p>
            </div>
            <button
              type="button"
              className="secondary-glass-btn compact"
              onClick={() => openShowcaseCity('Tokyo')}
            >
              Launch Showcase
            </button>
          </div>
        )}

        {loading && (
          <div className="loader-stage">
            <div className="orbital-loader">
              <span />
              <span />
            </div>
            <p>Synchronizing atmospheric sensors...</p>
          </div>
        )}

        {!loading && !weather && (
          <WelcomeShowcase
            unit={unit}
            onSelectShowcase={(city) => openShowcaseCity(city)}
            onLocate={fetchByCoords}
          />
        )}

        {!loading && weather && (
          <div className="dashboard-layout">
            <main className="dashboard-main">
              <CurrentWeather
                data={weather.current}
                hourly={weather.hourly}
                airQuality={weather.airQuality}
                unit={unit}
                isFavorite={isFavorite}
                isCompared={isCompared}
                onToggleFavorite={handleToggleFavorite}
                onToggleCompare={handleToggleCompare}
                themeBadge={theme.badge}
              />

              <HourlyChart
                hourly={weather.hourly}
                timezone={weather.current.timezone}
                unit={unit}
              />

              <TelemetryBento
                data={weather.current}
                airQuality={weather.airQuality}
                unit={unit}
              />

              <Forecast days={weather.forecast} unit={unit} />

              <ComparePanel
                items={compareList}
                activeCity={weather.current.city}
                activeTempC={weather.current.temperature}
                unit={unit}
                onSelectCity={(city) => {
                  const found = compareList.find(
                    (item) => item.current.city.toLowerCase() === city.toLowerCase()
                  );
                  if (found) {
                    setWeather(found);
                  } else {
                    fetchWeather(city);
                  }
                }}
                onRemove={(city) =>
                  setCompareList((prev) =>
                    prev.filter((item) => item.current.city.toLowerCase() !== city.toLowerCase())
                  )
                }
                onClear={() => setCompareList([])}
              />
            </main>

            <Sidebar
              history={history}
              favorites={favorites}
              activeCity={weather.current.city}
              unit={unit}
              onSelectCity={fetchWeather}
              onSelectShowcase={(city) => openShowcaseCity(city)}
              onRemoveFavorite={handleRemoveFavorite}
              onClearHistory={handleClearHistory}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
