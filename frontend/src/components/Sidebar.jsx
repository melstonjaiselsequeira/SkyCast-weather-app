import SpotlightCard from './SpotlightCard';
import WeatherIcon from './WeatherIcon';
import { SHOWCASE_CITIES } from '../data/showcaseWeather';
import { convertTemp } from '../utils/weatherUtils';

export default function Sidebar({
  history,
  favorites,
  activeCity,
  unit,
  onSelectCity,
  onSelectShowcase,
  onRemoveFavorite,
  onClearHistory,
}) {
  return (
    <aside className="sidebar">
      {/* Quick Scene Switcher */}
      <SpotlightCard className="sidebar-card">
        <div className="sidebar-header">
          <div>
            <span className="section-kicker">Atmospheres</span>
            <h3>Global Portals</h3>
          </div>
        </div>
        <div className="quick-portals">
          {SHOWCASE_CITIES.map((c) => {
            const isActive = activeCity?.toLowerCase() === c.key.toLowerCase();
            return (
              <button
                key={c.key}
                type="button"
                className={`portal-pill ${isActive ? 'active' : ''}`}
                onClick={() => onSelectShowcase(c.key)}
              >
                <span className="portal-dot" style={{ background: c.accent }} />
                <span className="portal-pill-name">{c.key}</span>
                <span className="portal-pill-tag">{c.tag}</span>
              </button>
            );
          })}
        </div>
      </SpotlightCard>

      {/* Saved Favorites */}
      <SpotlightCard className="sidebar-card">
        <div className="sidebar-header">
          <div>
            <span className="section-kicker">Pinned</span>
            <h3>Saved Cities</h3>
          </div>
          <span className="count-pill">{favorites.length}</span>
        </div>

        {favorites.length === 0 ? (
          <p className="empty-msg">Star any city to keep its telemetry one click away.</p>
        ) : (
          <ul className="sidebar-list">
            {favorites.map((f) => {
              const isActive = activeCity?.toLowerCase() === f.city.toLowerCase();
              return (
                <li
                  key={f._id || f.city}
                  className={isActive ? 'active-row' : ''}
                  onClick={() => onSelectCity(f.city)}
                >
                  <div className="row-label">
                    <strong>{f.city}</strong>
                    {f.country && <span className="country-mini">{f.country}</span>}
                  </div>
                  <button
                    type="button"
                    className="remove-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFavorite(f.city);
                    }}
                    title="Remove favorite"
                    aria-label={`Remove ${f.city}`}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </SpotlightCard>

      {/* Recent Searches */}
      <SpotlightCard className="sidebar-card">
        <div className="sidebar-header">
          <div>
            <span className="section-kicker">Timeline</span>
            <h3>Recent Searches</h3>
          </div>
          {history.length > 0 && (
            <button type="button" className="ghost-link-btn" onClick={onClearHistory}>
              Clear
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="empty-msg">Your recent weather scans will appear here.</p>
        ) : (
          <ul className="sidebar-list history-list">
            {history.map((h, idx) => (
              <li
                key={h._id || `${h.city}-${idx}`}
                onClick={() => onSelectCity(h.city)}
              >
                <WeatherIcon icon={h.icon || '01d'} size={34} />
                <div className="history-info">
                  <strong>{h.city}</strong>
                  <span>{h.description}</span>
                </div>
                <span className="history-temp">{convertTemp(h.temperature, unit)}°</span>
              </li>
            ))}
          </ul>
        )}
      </SpotlightCard>
    </aside>
  );
}
