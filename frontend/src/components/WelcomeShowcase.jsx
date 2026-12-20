import SpotlightCard from './SpotlightCard';
import WeatherIcon from './WeatherIcon';
import { SHOWCASE_CITIES } from '../data/showcaseWeather';
import { convertTemp } from '../utils/weatherUtils';

export default function WelcomeShowcase({ unit, onSelectShowcase, onLocate }) {
  return (
    <section className="editorial-hero">
      <div className="hero-badge-row">
        <span className="live-pill">
          <span className="live-dot" />
          Real-Time Atmospheric Engine
        </span>
        <span className="mono-chip">3D Weather Canvas · Telemetry · AQI</span>
      </div>

      <h2 className="editorial-headline">
        Atmosphere, <span className="serif-italic">sculpted</span> in real time.
      </h2>

      <p className="editorial-subcopy">
        Experience live global meteorology through reactive particle physics, hourly spline
        telemetry, solar arc tracking, and side-by-side atmospheric comparison.
      </p>

      <div className="editorial-cta-row">
        <button type="button" className="primary-glow-btn" onClick={onLocate}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="3 11 22 2 13 21 11 13 3 11" />
          </svg>
          Detect My Atmosphere
        </button>
        <button
          type="button"
          className="secondary-glass-btn"
          onClick={() => onSelectShowcase('Tokyo')}
        >
          Launch Live Demo →
        </button>
      </div>

      <div className="portal-section-label">
        <span className="section-kicker">Curated Atmospheric Portals</span>
        <span className="mono-chip">Click any city to morph the live canvas</span>
      </div>

      <div className="portal-grid">
        {SHOWCASE_CITIES.map((city) => {
          const snap = city.data().current;
          return (
            <SpotlightCard
              key={city.key}
              className="portal-card"
              tilt
              onClick={() => onSelectShowcase(city.key)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelectShowcase(city.key)}
            >
              <div className="portal-top">
                <span className="portal-tag" style={{ color: city.accent, borderColor: `${city.accent}44` }}>
                  {city.tag}
                </span>
                <WeatherIcon icon={snap.icon} size={46} />
              </div>

              <div className="portal-bottom">
                <div>
                  <h3>
                    {snap.city} <span>{snap.country}</span>
                  </h3>
                  <p>{city.subtitle}</p>
                </div>
                <div className="portal-temp">{convertTemp(snap.temperature, unit)}°</div>
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </section>
  );
}
