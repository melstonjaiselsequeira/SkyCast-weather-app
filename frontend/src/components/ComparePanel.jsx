import SpotlightCard from './SpotlightCard';
import WeatherIcon from './WeatherIcon';
import { convertTemp, formatWind, getAqiMeta } from '../utils/weatherUtils';

export default function ComparePanel({
  items = [],
  activeCity,
  activeTempC,
  unit,
  onSelectCity,
  onRemove,
  onClear,
}) {
  if (!items.length) return null;

  return (
    <SpotlightCard as="section" className="compare-card">
      <div className="section-head">
        <div>
          <span className="section-kicker">Side-by-Side Matrix</span>
          <h3>Pinned City Comparison ({items.length}/3)</h3>
        </div>
        <button type="button" className="ghost-link-btn" onClick={onClear}>
          Clear all
        </button>
      </div>

      <div className="compare-grid">
        {items.map((entry) => {
          const c = entry.current;
          const isCurrent = activeCity?.toLowerCase() === c.city.toLowerCase();
          const deltaDisplay =
            activeTempC !== undefined
              ? convertTemp(c.temperature, unit) - convertTemp(activeTempC, unit)
              : 0;
          const aqiMeta = getAqiMeta(entry.airQuality?.aqi);

          return (
            <div
              key={c.city}
              className={`compare-slot ${isCurrent ? 'active-slot' : ''}`}
              onClick={() => onSelectCity(c.city)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelectCity(c.city)}
            >
              <div className="compare-slot-head">
                <div>
                  <strong>{c.city}</strong>
                  <span className="country-mini">{c.country}</span>
                </div>
                <button
                  type="button"
                  className="slot-remove"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(c.city);
                  }}
                  title="Unpin city"
                  aria-label={`Remove ${c.city} from comparison`}
                >
                  ×
                </button>
              </div>

              <div className="compare-slot-main">
                <WeatherIcon icon={c.icon} size={46} />
                <div>
                  <div className="compare-temp">{convertTemp(c.temperature, unit)}°{unit}</div>
                  {!isCurrent && activeTempC !== undefined ? (
                    <span className={`delta-badge ${deltaDisplay >= 0 ? 'warmer' : 'cooler'}`}>
                      {deltaDisplay > 0 ? `+${deltaDisplay}°` : `${deltaDisplay}°`} vs {activeCity}
                    </span>
                  ) : (
                    <span className="delta-badge neutral">Active baseline</span>
                  )}
                </div>
              </div>

              <div className="compare-slot-stats">
                <span>Wind {formatWind(c.windSpeed, unit)}</span>
                <span>Hum {c.humidity}%</span>
                <span style={{ color: aqiMeta.color }}>
                  {entry.airQuality ? `AQI ${entry.airQuality.aqi}` : 'AQI --'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </SpotlightCard>
  );
}
