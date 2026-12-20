import { useState, useMemo } from 'react';
import SpotlightCard from './SpotlightCard';
import WeatherIcon from './WeatherIcon';
import { convertTemp, formatCityHour, formatWind } from '../utils/weatherUtils';

const buildSmoothPath = (points) => {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
};

export default function HourlyChart({ hourly = [], timezone = 0, unit = 'C' }) {
  const [metric, setMetric] = useState('temp');
  const [activeIdx, setActiveIdx] = useState(0);

  const chartData = useMemo(() => {
    if (!hourly.length) return null;
    const width = 720;
    const height = 165;
    const padX = 36;
    const padTop = 26;
    const padBottom = 26;

    const rawValues = hourly.map((item) => {
      if (metric === 'pop') return item.pop ?? 0;
      if (metric === 'wind') return unit === 'F' ? +(item.windSpeed * 2.23694).toFixed(1) : +(item.windSpeed * 3.6).toFixed(1);
      return convertTemp(item.temperature, unit);
    });

    const minVal = metric === 'pop' ? 0 : Math.min(...rawValues);
    const maxVal = metric === 'pop' ? 100 : Math.max(...rawValues);
    const span = Math.max(maxVal - minVal, metric === 'temp' ? 4 : 10);

    const points = rawValues.map((val, idx) => {
      const x =
        hourly.length === 1
          ? width / 2
          : padX + (idx / (hourly.length - 1)) * (width - padX * 2);
      const norm = (val - minVal) / span;
      const y = height - padBottom - norm * (height - padTop - padBottom);
      return { x, y, val, item: hourly[idx] };
    });

    const linePath = buildSmoothPath(points);
    const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padBottom + 10} L ${points[0].x} ${height - padBottom + 10} Z`;

    return { width, height, points, linePath, areaPath };
  }, [hourly, metric, unit]);

  if (!hourly.length || !chartData) return null;

  const activePoint = chartData.points[Math.min(activeIdx, chartData.points.length - 1)];
  const activeItem = activePoint.item;

  const formatMetricValue = (item) => {
    if (metric === 'pop') return `${item.pop ?? 0}%`;
    if (metric === 'wind') return formatWind(item.windSpeed, unit);
    return `${convertTemp(item.temperature, unit)}°`;
  };

  return (
    <SpotlightCard as="section" className="hourly-card">
      <div className="section-head">
        <div>
          <span className="section-kicker">24-Hour Trajectory</span>
          <h3>Hourly Telemetry Curve</h3>
        </div>

        <div className="segmented-tabs" role="tablist" aria-label="Hourly chart metric">
          {[
            { id: 'temp', label: 'Temp' },
            { id: 'pop', label: 'Precip' },
            { id: 'wind', label: 'Wind' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={metric === tab.id}
              className={metric === tab.id ? 'active' : ''}
              onClick={() => setMetric(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="hourly-focus-readout">
        <span className="mono-chip">
          {formatCityHour(activeItem.dt, activeItem.timezone ?? timezone)}
        </span>
        <strong>{formatMetricValue(activeItem)}</strong>
        <span className="focus-desc">{activeItem.description}</span>
        <span className="focus-sub">
          Humidity {activeItem.humidity}% · Precip {activeItem.pop ?? 0}%
        </span>
      </div>

      <div className="spline-chart-wrap">
        <svg
          viewBox={`0 0 ${chartData.width} ${chartData.height}`}
          className="spline-svg"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="skycastAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.36" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="skycastStrokeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--accent)" />
              <stop offset="100%" stopColor="var(--accent-2)" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal guide lines */}
          {[0.25, 0.5, 0.75].map((ratio) => (
            <line
              key={ratio}
              x1="16"
              x2={chartData.width - 16}
              y1={chartData.height * ratio}
              y2={chartData.height * ratio}
              stroke="rgba(255,255,255,0.05)"
              strokeDasharray="4 6"
            />
          ))}

          {/* Active vertical scrubber */}
          <line
            x1={activePoint.x}
            x2={activePoint.x}
            y1="12"
            y2={chartData.height - 14}
            stroke="rgba(255,255,255,0.22)"
            strokeDasharray="3 4"
          />

          <path d={chartData.areaPath} fill="url(#skycastAreaGrad)" />
          <path
            d={chartData.linePath}
            fill="none"
            stroke="url(#skycastStrokeGrad)"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {chartData.points.map((pt, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <g
                key={pt.item.dt}
                className="chart-node"
                onMouseEnter={() => setActiveIdx(idx)}
                onClick={() => setActiveIdx(idx)}
              >
                <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />
                {isSelected && (
                  <circle cx={pt.x} cy={pt.y} r="10" fill="var(--accent)" opacity="0.24" />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? '5.2' : '3.4'}
                  fill={isSelected ? '#ffffff' : 'var(--accent)'}
                  stroke="#080c18"
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="hourly-strip">
        {hourly.map((item, idx) => (
          <button
            key={item.dt}
            type="button"
            className={`hourly-chip ${idx === activeIdx ? 'active' : ''}`}
            onMouseEnter={() => setActiveIdx(idx)}
            onClick={() => setActiveIdx(idx)}
          >
            <span className="hourly-time">
              {formatCityHour(item.dt, item.timezone ?? timezone)}
            </span>
            <WeatherIcon icon={item.icon} size={34} />
            <span className="hourly-val">{formatMetricValue(item)}</span>
            <span className="hourly-pop">{item.pop ?? 0}%</span>
          </button>
        ))}
      </div>
    </SpotlightCard>
  );
}
