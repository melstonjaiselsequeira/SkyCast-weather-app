import SpotlightCard from './SpotlightCard';
import {
  calcDewPoint,
  convertTemp,
  formatCityTime,
  formatVisibility,
  formatWind,
  getAqiMeta,
  getBeaufortLabel,
  getSolarProgress,
  getWindDirection,
} from '../utils/weatherUtils';

export default function TelemetryBento({ data, airQuality, unit }) {
  const solar = getSolarProgress(data.sunrise, data.sunset, data.dt);
  const aqiMeta = getAqiMeta(airQuality?.aqi);
  const dewPointC = calcDewPoint(data.temperature, data.humidity);

  // Solar arc SVG position along semi-circle
  const arcAngle = Math.PI * (1 - solar.progress);
  const sunX = 110 + 82 * Math.cos(arcAngle);
  const sunY = 98 - 76 * Math.sin(arcAngle);

  const pressureNorm = Math.max(0, Math.min(1, ((data.pressure ?? 1013) - 970) / 80));
  const visKm = (data.visibility ?? 10000) / 1000;
  const visLabel = visKm >= 9 ? 'Crystal Clear' : visKm >= 5 ? 'Moderate Haze' : 'Low Visibility';

  return (
    <section className="telemetry-bento">
      {/* Solar Trajectory Card */}
      <SpotlightCard className="bento-tile solar-tile" tilt>
        <div className="tile-head">
          <span className="section-kicker">Solar Arc</span>
          <span className="mono-chip">{solar.daylightHours}</span>
        </div>

        <div className="solar-arc-wrap">
          <svg viewBox="0 0 220 118" className="solar-svg">
            <defs>
              <linearGradient id="solarArcGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#f59e0b" />
                <stop offset="50%" stopColor="#fef08a" />
                <stop offset="100%" stopColor="#fb7185" />
              </linearGradient>
            </defs>
            {/* Horizon line */}
            <line x1="16" y1="98" x2="204" y2="98" stroke="rgba(255,255,255,0.12)" strokeDasharray="3 4" />
            {/* Track */}
            <path
              d="M 28 98 A 82 76 0 0 1 192 98"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Progress arc */}
            <path
              d="M 28 98 A 82 76 0 0 1 192 98"
              fill="none"
              stroke="url(#solarArcGrad)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="249"
              strokeDashoffset={249 * (1 - solar.progress)}
            />
            {/* Glowing Sun marker */}
            <circle cx={sunX} cy={sunY} r="13" fill="rgba(251, 191, 36, 0.25)" />
            <circle cx={sunX} cy={sunY} r="6" fill="#fef08a" stroke="#f59e0b" strokeWidth="2" />
          </svg>
        </div>

        <div className="solar-footer">
          <div>
            <span className="mini-label">Sunrise</span>
            <strong>{formatCityTime(data.sunrise, data.timezone)}</strong>
          </div>
          <span className="solar-status">{solar.remainingLabel}</span>
          <div style={{ textAlign: 'right' }}>
            <span className="mini-label">Sunset</span>
            <strong>{formatCityTime(data.sunset, data.timezone)}</strong>
          </div>
        </div>
      </SpotlightCard>

      {/* Wind Compass Card */}
      <SpotlightCard className="bento-tile compass-tile" tilt>
        <div className="tile-head">
          <span className="section-kicker">Wind Vector</span>
          <span className="mono-chip">{getWindDirection(data.windDeg)} · {data.windDeg ?? 0}°</span>
        </div>

        <div className="compass-body">
          <div className="compass-dial">
            <span className="cardinal n">N</span>
            <span className="cardinal e">E</span>
            <span className="cardinal s">S</span>
            <span className="cardinal w">W</span>
            <div
              className="compass-needle"
              style={{ transform: `rotate(${data.windDeg ?? 0}deg)` }}
            >
              <span className="needle-tip" />
            </div>
            <div className="compass-center" />
          </div>

          <div className="compass-metrics">
            <strong className="big-metric">{formatWind(data.windSpeed, unit)}</strong>
            <span className="metric-sub">{getBeaufortLabel(data.windSpeed)}</span>
            {data.windGust && (
              <span className="gust-pill">Gusts {formatWind(data.windGust, unit)}</span>
            )}
          </div>
        </div>
      </SpotlightCard>

      {/* Air Quality Index Card */}
      <SpotlightCard className="bento-tile aqi-tile" tilt>
        <div className="tile-head">
          <span className="section-kicker">Air Quality</span>
          <span
            className="aqi-badge"
            style={{ color: aqiMeta.color, borderColor: `${aqiMeta.color}44`, background: `${aqiMeta.color}18` }}
          >
            {airQuality ? `AQI ${airQuality.aqi} · ${aqiMeta.label}` : 'Offline'}
          </span>
        </div>

        <p className="aqi-desc">{aqiMeta.desc}</p>

        <div className="aqi-bar-track">
          <div
            className="aqi-bar-marker"
            style={{
              left: `${airQuality ? ((airQuality.aqi - 1) / 4) * 100 : 0}%`,
              borderColor: aqiMeta.color,
            }}
          />
        </div>

        {airQuality?.components && (
          <div className="aqi-chips">
            <div className="aqi-chip">
              <span>PM2.5</span>
              <strong>{airQuality.components.pm2_5}</strong>
            </div>
            <div className="aqi-chip">
              <span>PM10</span>
              <strong>{airQuality.components.pm10}</strong>
            </div>
            <div className="aqi-chip">
              <span>O₃</span>
              <strong>{airQuality.components.o3}</strong>
            </div>
            <div className="aqi-chip">
              <span>NO₂</span>
              <strong>{airQuality.components.no2}</strong>
            </div>
          </div>
        )}
      </SpotlightCard>

      {/* Compact Atmospheric Telemetry Quad */}
      <div className="micro-stats-quad">
        <SpotlightCard className="micro-tile">
          <span className="section-kicker">Humidity</span>
          <strong className="micro-val">{data.humidity}%</strong>
          <div className="mini-bar">
            <div className="mini-bar-fill" style={{ width: `${data.humidity}%` }} />
          </div>
          <span className="micro-foot">Dew point {convertTemp(dewPointC, unit)}°{unit}</span>
        </SpotlightCard>

        <SpotlightCard className="micro-tile">
          <span className="section-kicker">Visibility</span>
          <strong className="micro-val">{formatVisibility(data.visibility, unit)}</strong>
          <div className="mini-bar">
            <div className="mini-bar-fill cyan" style={{ width: `${Math.min(100, visKm * 10)}%` }} />
          </div>
          <span className="micro-foot">{visLabel}</span>
        </SpotlightCard>

        <SpotlightCard className="micro-tile">
          <span className="section-kicker">Pressure</span>
          <strong className="micro-val">{data.pressure} <small>hPa</small></strong>
          <div className="mini-bar">
            <div className="mini-bar-fill violet" style={{ width: `${pressureNorm * 100}%` }} />
          </div>
          <span className="micro-foot">
            {data.pressure >= 1020 ? 'High ridge' : data.pressure <= 1005 ? 'Low trough' : 'Steady sea-level'}
          </span>
        </SpotlightCard>

        <SpotlightCard className="micro-tile">
          <span className="section-kicker">Cloud Cover</span>
          <strong className="micro-val">{data.clouds ?? 0}%</strong>
          <div className="mini-bar">
            <div className="mini-bar-fill silver" style={{ width: `${data.clouds ?? 0}%` }} />
          </div>
          <span className="micro-foot">
            {(data.clouds ?? 0) < 20 ? 'Open canopy' : (data.clouds ?? 0) > 75 ? 'Dense overcast' : 'Broken layers'}
          </span>
        </SpotlightCard>
      </div>
    </section>
  );
}
