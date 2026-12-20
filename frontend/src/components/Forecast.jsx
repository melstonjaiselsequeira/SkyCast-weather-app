import { useState } from 'react';
import SpotlightCard from './SpotlightCard';
import WeatherIcon from './WeatherIcon';
import { convertTemp, formatWind } from '../utils/weatherUtils';

const formatDayLabel = (dateStr) => {
  const date = new Date(dateStr + 'T12:00:00');
  const today = new Date();
  if (date.toDateString() === today.toDateString()) {
    return { primary: 'Today', secondary: date.toLocaleDateString([], { month: 'short', day: 'numeric' }) };
  }
  return {
    primary: date.toLocaleDateString([], { weekday: 'short' }),
    secondary: date.toLocaleDateString([], { month: 'short', day: 'numeric' }),
  };
};

export default function Forecast({ days = [], unit = 'C' }) {
  const [expandedDate, setExpandedDate] = useState(null);

  if (!days?.length) return null;

  const globalMin = Math.min(...days.map((d) => d.tempMin));
  const globalMax = Math.max(...days.map((d) => d.tempMax));
  const totalSpan = Math.max(globalMax - globalMin, 1);

  return (
    <SpotlightCard as="section" className="forecast-card">
      <div className="section-head">
        <div>
          <span className="section-kicker">Extended Horizon</span>
          <h3>5-Day Atmospheric Outlook</h3>
        </div>
        <span className="mono-chip">Click any day for telemetry</span>
      </div>

      <div className="forecast-list">
        {days.map((day) => {
          const label = formatDayLabel(day.date);
          const leftPct = ((day.tempMin - globalMin) / totalSpan) * 100;
          const widthPct = Math.max(12, ((day.tempMax - day.tempMin) / totalSpan) * 100);
          const isOpen = expandedDate === day.date;

          return (
            <div key={day.date} className={`forecast-item ${isOpen ? 'expanded' : ''}`}>
              <button
                type="button"
                className="forecast-row-btn"
                onClick={() => setExpandedDate(isOpen ? null : day.date)}
                aria-expanded={isOpen}
              >
                <div className="f-day-col">
                  <strong>{label.primary}</strong>
                  <span>{label.secondary}</span>
                </div>

                <div className="f-icon-col">
                  <WeatherIcon icon={day.icon} size={38} />
                  <span className="f-desc">{day.description}</span>
                </div>

                <div className="f-pop-col">
                  {(day.pop ?? 0) > 0 ? (
                    <span className="pop-pill">💧 {day.pop}%</span>
                  ) : (
                    <span className="pop-pill muted">0%</span>
                  )}
                </div>

                <div className="f-range-col">
                  <span className="temp-min">{convertTemp(day.tempMin, unit)}°</span>
                  <div className="temp-bar-track">
                    <div
                      className="temp-bar-fill"
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    />
                  </div>
                  <span className="temp-max">{convertTemp(day.tempMax, unit)}°</span>
                </div>
              </button>

              {isOpen && (
                <div className="forecast-detail-drawer">
                  <div className="detail-chip">
                    <span>Peak Wind</span>
                    <strong>{formatWind(day.windSpeed ?? 0, unit)}</strong>
                  </div>
                  <div className="detail-chip">
                    <span>Humidity</span>
                    <strong>{day.humidity ?? '--'}%</strong>
                  </div>
                  <div className="detail-chip">
                    <span>Rain Chance</span>
                    <strong>{day.pop ?? 0}%</strong>
                  </div>
                  <div className="detail-chip">
                    <span>Thermal Swing</span>
                    <strong>
                      {Math.abs(convertTemp(day.tempMax, unit) - convertTemp(day.tempMin, unit))}°{unit}
                    </strong>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </SpotlightCard>
  );
}
