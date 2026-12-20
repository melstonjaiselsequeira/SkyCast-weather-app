import { useId } from 'react';

export default function WeatherIcon({ icon = '01d', size = 72, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const code = icon.slice(0, 2);
  const isNight = icon.endsWith('n');

  const sunGrad = `sun-${uid}`;
  const sunGlow = `sunGlow-${uid}`;
  const moonGrad = `moon-${uid}`;
  const cloudGrad = `cloud-${uid}`;
  const cloudBack = `cloudBack-${uid}`;
  const rainGrad = `rain-${uid}`;
  const boltGrad = `bolt-${uid}`;

  const renderSun = (cx = 50, cy = 48, r = 18) => (
    <g className="wi-sun">
      <circle cx={cx} cy={cy} r={r * 1.75} fill={`url(#${sunGlow})`} />
      <circle cx={cx} cy={cy} r={r} fill={`url(#${sunGrad})`} />
      <circle cx={cx - r * 0.25} cy={cy - r * 0.25} r={r * 0.42} fill="rgba(255,255,255,0.45)" />
    </g>
  );

  const renderMoon = (cx = 52, cy = 46, scale = 1) => (
    <g transform={`translate(${cx - 50 * scale}, ${cy - 46 * scale}) scale(${scale})`} className="wi-moon">
      <circle cx="50" cy="46" r="28" fill={`url(#${sunGlow})`} opacity="0.55" />
      <path
        d="M58 26c-11.5 2-19.5 13-17.5 24.5 2 11.5 13 19.5 24.5 17.5 3.2-.6 6.2-1.8 8.7-3.7-3.3 6.8-10.1 11.7-18.3 12.4-12.5 1.1-23.6-8.1-24.7-20.6C29.6 43.6 38.8 32.5 51.3 31.4c2.4-.2 4.6 0 6.7.6V26z"
        fill={`url(#${moonGrad})`}
      />
      <circle cx="67" cy="31" r="2.2" fill="#e0e7ff" className="wi-star" />
      <circle cx="74" cy="42" r="1.4" fill="#c7d2fe" className="wi-star-delay" />
    </g>
  );

  const renderCloud = (yOffset = 0, dark = false) => (
    <g transform={`translate(0, ${yOffset})`} className="wi-cloud">
      <path
        d="M31 70h39c9.4 0 17-7.2 17-16.2 0-8.2-6.3-15-14.6-16C69.8 28.4 61.1 22 50.8 22 39.2 22 29.6 30.6 28.2 41.8 20.5 43.1 15 49.6 15 57.5 15 64.5 22.1 70 31 70z"
        fill={dark ? `url(#${cloudBack})` : `url(#${cloudGrad})`}
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.2"
      />
    </g>
  );

  const renderRain = (heavy = false) => (
    <g className="wi-rain">
      <line x1="34" y1="73" x2="29" y2="86" stroke={`url(#${rainGrad})`} strokeWidth="3.2" strokeLinecap="round" className="wi-drop wi-d1" />
      <line x1="50" y1="75" x2="45" y2="90" stroke={`url(#${rainGrad})`} strokeWidth="3.2" strokeLinecap="round" className="wi-drop wi-d2" />
      <line x1="66" y1="73" x2="61" y2="86" stroke={`url(#${rainGrad})`} strokeWidth="3.2" strokeLinecap="round" className="wi-drop wi-d3" />
      {heavy && (
        <line x1="42" y1="78" x2="37" y2="92" stroke={`url(#${rainGrad})`} strokeWidth="2.8" strokeLinecap="round" className="wi-drop wi-d2" />
      )}
    </g>
  );

  const renderSnow = () => (
    <g className="wi-snow">
      <circle cx="34" cy="80" r="3.2" fill="#e0f2fe" className="wi-flake wi-d1" />
      <circle cx="50" cy="85" r="3.8" fill="#ffffff" className="wi-flake wi-d2" />
      <circle cx="66" cy="80" r="3.2" fill="#bae6fd" className="wi-flake wi-d3" />
      <circle cx="42" cy="75" r="2.2" fill="#e0f2fe" className="wi-flake wi-d3" />
      <circle cx="59" cy="76" r="2.2" fill="#ffffff" className="wi-flake wi-d1" />
    </g>
  );

  const renderLightning = () => (
    <path
      d="M52 62L40 80h9l-4 14 16-20h-9l5-12z"
      fill={`url(#${boltGrad})`}
      className="wi-bolt"
    />
  );

  const renderMist = () => (
    <g className="wi-mist" strokeLinecap="round">
      <line x1="20" y1="42" x2="78" y2="42" stroke="rgba(226,232,240,0.75)" strokeWidth="4.5" />
      <line x1="28" y1="56" x2="84" y2="56" stroke="rgba(148,163,184,0.65)" strokeWidth="4.5" />
      <line x1="18" y1="70" x2="72" y2="70" stroke="rgba(103,232,249,0.55)" strokeWidth="4.5" />
    </g>
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={`weather-icon-svg ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={sunGrad} x1="25" y1="20" x2="75" y2="75" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#f97316" />
        </linearGradient>
        <radialGradient id={sunGlow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={isNight ? 'rgba(129, 140, 248, 0.55)' : 'rgba(251, 191, 36, 0.55)'} />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
        <linearGradient id={moonGrad} x1="30" y1="24" x2="74" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="55%" stopColor="#c7d2fe" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
        <linearGradient id={cloudGrad} x1="25" y1="22" x2="72" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="60%" stopColor="#cbd5e1" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id={cloudBack} x1="25" y1="22" x2="72" y2="74" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#475569" stopOpacity="0.88" />
        </linearGradient>
        <linearGradient id={rainGrad} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.25" />
        </linearGradient>
        <linearGradient id={boltGrad} x1="40" y1="62" x2="60" y2="94" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>

      {code === '01' && (isNight ? renderMoon(50, 48, 1.05) : renderSun(50, 50, 21))}
      {code === '02' && (
        <>
          {isNight ? renderMoon(65, 34, 0.72) : renderSun(67, 34, 15)}
          {renderCloud(8)}
        </>
      )}
      {code === '03' && renderCloud(6)}
      {code === '04' && (
        <>
          <g transform="translate(10, -8) scale(0.86)">{renderCloud(0, true)}</g>
          {renderCloud(10)}
        </>
      )}
      {(code === '09' || code === '10') && (
        <>
          {code === '10' && (isNight ? renderMoon(68, 30, 0.65) : renderSun(69, 30, 13))}
          {renderCloud(0, code === '09')}
          {renderRain(code === '09')}
        </>
      )}
      {code === '11' && (
        <>
          {renderCloud(-2, true)}
          {renderLightning()}
          {renderRain(false)}
        </>
      )}
      {code === '13' && (
        <>
          {renderCloud(0)}
          {renderSnow()}
        </>
      )}
      {code === '50' && renderMist()}
    </svg>
  );
}
