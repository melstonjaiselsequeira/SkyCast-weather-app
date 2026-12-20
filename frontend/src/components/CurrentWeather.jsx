import { useEffect, useState } from 'react';
import SpotlightCard from './SpotlightCard';
import WeatherIcon from './WeatherIcon';
import {
  convertTemp,
  getCurrentCityClock,
  getWeatherInsights,
} from '../utils/weatherUtils';

export default function CurrentWeather({
  data,
  hourly,
  airQuality,
  unit,
  isFavorite,
  isCompared,
  onToggleFavorite,
  onToggleCompare,
  themeBadge,
}) {
  const [clock, setClock] = useState(() => getCurrentCityClock(data.timezone));

  useEffect(() => {
    setClock(getCurrentCityClock(data.timezone));
    const timer = setInterval(() => {
      setClock(getCurrentCityClock(data.timezone));
    }, 30000);
    return () => clearInterval(timer);
  }, [data.timezone]);

  const insights = getWeatherInsights(data, hourly, airQuality);
  const scoreStroke = 2 * Math.PI * 19;
  const scoreOffset = insights
    ? scoreStroke - (insights.activityScore / 100) * scoreStroke
    : scoreStroke;

  return (
    <SpotlightCard as="section" className="hero-weather-card" tilt>
      <div className="hero-top-bar">
        <div className="hero-location-meta">
          <div className="hero-eyebrow-row">
            <span className="live-pill">
              <span className="live-dot" />
              {themeBadge}
            </span>
            <span className="mono-chip">
              {Math.abs(data.lat ?? 0).toFixed(2)}°{(data.lat ?? 0) >= 0 ? 'N' : 'S'} ·{' '}
              {Math.abs(data.lon ?? 0).toFixed(2)}°{(data.lon ?? 0) >= 0 ? 'E' : 'W'}
            </span>
          </div>

          <div className="hero-city-line">
            <h2>{data.city}</h2>
            <span className="country-tag">{data.country}</span>
          </div>

          <p className="hero-clock-line">
            <span>{clock.dateLabel}</span>
            <span className="dot-sep" />
            <span className="mono-time">{clock.timeLabel} local</span>
          </p>
        </div>

        <div className="hero-actions">
          <button
            type="button"
            className={`icon-action-btn ${isCompared ? 'active-cyan' : ''}`}
            onClick={onToggleCompare}
            title={isCompared ? 'Remove from comparison' : 'Compare this city'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
            </svg>
            <span>{isCompared ? 'Pinned' : 'Compare'}</span>
          </button>

          <button
            type="button"
            className={`icon-action-btn star-btn ${isFavorite ? 'active-gold' : ''}`}
            onClick={onToggleFavorite}
            title={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </button>
        </div>
      </div>

      <div className="hero-stage">
        <div className="hero-temp-cluster">
          <div className="hero-temp-value">
            {convertTemp(data.temperature, unit)}
            <span className="hero-temp-unit">°{unit}</span>
          </div>
          <div className="hero-condition-stack">
            <span className="hero-condition-title">{data.description}</span>
            <div className="hero-range-pills">
              <span>Feels {convertTemp(data.feelsLike, unit)}°</span>
              <span className="range-divider" />
              <span>H {convertTemp(data.tempMax ?? data.temperature, unit)}°</span>
              <span>L {convertTemp(data.tempMin ?? data.temperature, unit)}°</span>
            </div>
          </div>
        </div>

        <div className="hero-visual-orb">
          <div className="orb-ring orb-ring-outer" />
          <div className="orb-ring orb-ring-inner" />
          <WeatherIcon icon={data.icon} size={136} className="hero-weather-emblem" />
        </div>
      </div>

      {insights && (
        <div className="advisory-strip">
          <div className="advisory-score">
            <svg width="48" height="48" viewBox="0 0 48 48">
              <circle cx="24" cy="24" r="19" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3.5" />
              <circle
                cx="24"
                cy="24"
                r="19"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={scoreStroke}
                strokeDashoffset={scoreOffset}
                transform="rotate(-90 24 24)"
              />
            </svg>
            <span className="advisory-score-num">{insights.activityScore}</span>
          </div>

          <div className="advisory-copy">
            <div className="advisory-label-row">
              <span className="advisory-kicker">Atmospheric Brief</span>
              <span className="advisory-tag">{insights.comfortLabel}</span>
              {insights.rainRisk > 0 && (
                <span className="advisory-tag rain-tag">{insights.rainRisk}% precip peak</span>
              )}
            </div>
            <p className="advisory-headline">{insights.headline}</p>
            <p className="advisory-outfit">Recommended kit: <strong>{insights.outfit}</strong></p>
          </div>
        </div>
      )}
    </SpotlightCard>
  );
}
