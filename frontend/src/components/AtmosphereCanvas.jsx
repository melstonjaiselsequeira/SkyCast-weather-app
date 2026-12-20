import { useEffect, useRef } from 'react';

const SCENE_PALETTES = {
  'clear-day': {
    bgTop: '#081326',
    bgMid: '#0d1b36',
    bgBottom: '#060a16',
    orbs: [
      { x: 0.78, y: 0.14, r: 0.48, color: 'rgba(251, 191, 36, 0.28)' },
      { x: 0.22, y: 0.3, r: 0.42, color: 'rgba(56, 189, 248, 0.20)' },
      { x: 0.6, y: 0.85, r: 0.45, color: 'rgba(251, 113, 133, 0.14)' },
    ],
  },
  'clear-night': {
    bgTop: '#04060f',
    bgMid: '#090d1f',
    bgBottom: '#03050b',
    orbs: [
      { x: 0.2, y: 0.18, r: 0.52, color: 'rgba(99, 102, 241, 0.24)' },
      { x: 0.82, y: 0.25, r: 0.44, color: 'rgba(34, 211, 238, 0.15)' },
      { x: 0.5, y: 0.9, r: 0.5, color: 'rgba(139, 92, 246, 0.14)' },
    ],
  },
  rain: {
    bgTop: '#050b16',
    bgMid: '#0a1628',
    bgBottom: '#04070f',
    orbs: [
      { x: 0.25, y: 0.15, r: 0.5, color: 'rgba(56, 189, 248, 0.24)' },
      { x: 0.78, y: 0.35, r: 0.45, color: 'rgba(99, 102, 241, 0.20)' },
      { x: 0.45, y: 0.88, r: 0.45, color: 'rgba(14, 165, 233, 0.15)' },
    ],
  },
  storm: {
    bgTop: '#070614',
    bgMid: '#120e29',
    bgBottom: '#04040a',
    orbs: [
      { x: 0.3, y: 0.15, r: 0.52, color: 'rgba(139, 92, 246, 0.28)' },
      { x: 0.75, y: 0.28, r: 0.45, color: 'rgba(56, 189, 248, 0.18)' },
      { x: 0.5, y: 0.85, r: 0.48, color: 'rgba(168, 85, 247, 0.16)' },
    ],
  },
  snow: {
    bgTop: '#08111f',
    bgMid: '#102038',
    bgBottom: '#060c17',
    orbs: [
      { x: 0.25, y: 0.18, r: 0.5, color: 'rgba(147, 197, 253, 0.25)' },
      { x: 0.78, y: 0.25, r: 0.45, color: 'rgba(224, 242, 254, 0.16)' },
      { x: 0.5, y: 0.85, r: 0.48, color: 'rgba(129, 140, 248, 0.14)' },
    ],
  },
  clouds: {
    bgTop: '#070c18',
    bgMid: '#10192d',
    bgBottom: '#060912',
    orbs: [
      { x: 0.3, y: 0.2, r: 0.52, color: 'rgba(96, 165, 250, 0.22)' },
      { x: 0.78, y: 0.32, r: 0.46, color: 'rgba(148, 163, 184, 0.18)' },
      { x: 0.45, y: 0.85, r: 0.45, color: 'rgba(129, 140, 248, 0.14)' },
    ],
  },
  mist: {
    bgTop: '#070d14',
    bgMid: '#101d28',
    bgBottom: '#060a10',
    orbs: [
      { x: 0.2, y: 0.3, r: 0.55, color: 'rgba(103, 232, 249, 0.18)' },
      { x: 0.8, y: 0.45, r: 0.52, color: 'rgba(148, 163, 184, 0.20)' },
      { x: 0.5, y: 0.82, r: 0.5, color: 'rgba(56, 189, 248, 0.12)' },
    ],
  },
};

export default function AtmosphereCanvas({ scene = 'clear-night' }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.35, tx: 0.5, ty: 0.35 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animId = null;

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMove = (e) => {
      pointerRef.current.tx = e.clientX / Math.max(window.innerWidth, 1);
      pointerRef.current.ty = e.clientY / Math.max(window.innerHeight, 1);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handleMove, { passive: true });

    // Initialize particles based on scene
    const particles = [];
    const count =
      scene === 'rain' || scene === 'storm'
        ? 110
        : scene === 'snow'
          ? 85
          : scene === 'clear-night'
            ? 135
            : scene === 'mist' || scene === 'clouds'
              ? 28
              : 65;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        z: 0.3 + Math.random() * 0.9,
        size:
          scene === 'mist' || scene === 'clouds'
            ? 90 + Math.random() * 190
            : scene === 'snow'
              ? 1.5 + Math.random() * 3.8
              : 0.8 + Math.random() * 2.1,
        speedY:
          scene === 'rain' || scene === 'storm'
            ? 9 + Math.random() * 12
            : scene === 'snow'
              ? 0.5 + Math.random() * 1.4
              : 0.15 + Math.random() * 0.4,
        speedX:
          scene === 'rain' || scene === 'storm'
            ? -2.2 - Math.random() * 1.8
            : scene === 'mist' || scene === 'clouds'
              ? 0.18 + Math.random() * 0.35
              : (Math.random() - 0.5) * 0.3,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.15 + Math.random() * 0.75,
      });
    }

    let flashAlpha = 0;
    let nextFlashAt = performance.now() + 3500 + Math.random() * 4500;
    let shootingStar = null;

    const render = (now) => {
      const palette = SCENE_PALETTES[scene] || SCENE_PALETTES['clear-night'];
      const ptr = pointerRef.current;
      ptr.x += (ptr.tx - ptr.x) * 0.04;
      ptr.y += (ptr.ty - ptr.y) * 0.04;

      // Base vertical atmospheric gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, palette.bgTop);
      bgGrad.addColorStop(0.55, palette.bgMid);
      bgGrad.addColorStop(1, palette.bgBottom);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Animated ambient aurora / solar orbs with subtle cursor parallax
      const t = now * 0.00025;
      palette.orbs.forEach((orb, idx) => {
        const driftX = Math.sin(t * (idx + 1) + idx * 2) * 0.04;
        const driftY = Math.cos(t * (idx + 1.2) + idx) * 0.03;
        const parallaxX = (ptr.x - 0.5) * 0.06 * (idx + 1);
        const parallaxY = (ptr.y - 0.5) * 0.05 * (idx + 1);

        const cx = (orb.x + driftX + parallaxX) * width;
        const cy = (orb.y + driftY + parallaxY) * height;
        const radius = orb.r * Math.max(width, height);

        const radGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        radGrad.addColorStop(0, orb.color);
        radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = radGrad;
        ctx.fillRect(0, 0, width, height);
      });

      // Cursor subtle chromatic spotlight on background
      const spotX = ptr.x * width;
      const spotY = ptr.y * height;
      const spotGrad = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, Math.min(width, height) * 0.36);
      spotGrad.addColorStop(0, 'rgba(148, 163, 255, 0.075)');
      spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = spotGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural coordinate grid horizon
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.022)';
      ctx.lineWidth = 1;
      const gridStep = 72;
      const offsetX = ((ptr.x - 0.5) * -18) % gridStep;
      const offsetY = ((ptr.y - 0.5) * -18) % gridStep;
      ctx.beginPath();
      for (let gx = offsetX; gx < width; gx += gridStep) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
      }
      for (let gy = offsetY; gy < height; gy += gridStep) {
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
      }
      ctx.stroke();

      // Weather particles
      if (!reducedMotion) {
        if (scene === 'rain' || scene === 'storm') {
          ctx.lineCap = 'round';
          for (const p of particles) {
            p.x += p.speedX * p.z;
            p.y += p.speedY * p.z;
            if (p.y > height + 30) {
              p.y = -30;
              p.x = Math.random() * (width + 180);
            }
            if (p.x < -30) {
              p.x = width + 30;
            }
            const len = 14 + p.z * 22;
            ctx.strokeStyle =
              scene === 'storm'
                ? `rgba(165, 180, 252, ${p.opacity * 0.45})`
                : `rgba(125, 211, 252, ${p.opacity * 0.45})`;
            ctx.lineWidth = 0.8 + p.z * 0.7;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + p.speedX * 1.4, p.y + len);
            ctx.stroke();
          }

          if (scene === 'storm') {
            if (now > nextFlashAt) {
              flashAlpha = 0.24;
              nextFlashAt = now + 4500 + Math.random() * 6000;
            }
            if (flashAlpha > 0.004) {
              ctx.fillStyle = `rgba(196, 181, 253, ${flashAlpha})`;
              ctx.fillRect(0, 0, width, height);
              flashAlpha *= 0.88;
            }
          }
        } else if (scene === 'snow') {
          for (const p of particles) {
            p.y += p.speedY * p.z;
            p.x += Math.sin(now * 0.001 + p.phase) * 0.65 + p.speedX;
            if (p.y > height + 10) {
              p.y = -10;
              p.x = Math.random() * width;
            }
            if (p.x > width + 10) p.x = -10;
            if (p.x < -10) p.x = width + 10;

            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 1.9);
            grad.addColorStop(0, `rgba(240, 249, 255, ${p.opacity * 0.85})`);
            grad.addColorStop(1, 'rgba(186, 230, 253, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 1.9, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (scene === 'clear-night') {
          for (const p of particles) {
            const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(now * 0.0012 * p.z + p.phase));
            const px = p.x + (ptr.x - 0.5) * -20 * p.z;
            const py = p.y + (ptr.y - 0.5) * -14 * p.z;
            ctx.fillStyle = `rgba(226, 232, 255, ${p.opacity * twinkle * 0.85})`;
            ctx.beginPath();
            ctx.arc(px, py, p.size * 0.65, 0, Math.PI * 2);
            ctx.fill();
          }
          if (!shootingStar && Math.random() < 0.004) {
            shootingStar = {
              x: Math.random() * width * 0.8,
              y: Math.random() * height * 0.35,
              vx: 11,
              vy: 4.5,
              life: 1,
            };
          }
          if (shootingStar) {
            ctx.strokeStyle = `rgba(224, 242, 254, ${shootingStar.life * 0.7})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(shootingStar.x, shootingStar.y);
            ctx.lineTo(shootingStar.x - shootingStar.vx * 7, shootingStar.y - shootingStar.vy * 7);
            ctx.stroke();
            shootingStar.x += shootingStar.vx;
            shootingStar.y += shootingStar.vy;
            shootingStar.life -= 0.025;
            if (shootingStar.life <= 0) shootingStar = null;
          }
        } else if (scene === 'mist' || scene === 'clouds') {
          for (const p of particles) {
            p.x += p.speedX * p.z;
            if (p.x - p.size > width) {
              p.x = -p.size;
              p.y = Math.random() * height;
            }
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
            grad.addColorStop(
              0,
              scene === 'mist'
                ? `rgba(186, 230, 253, ${p.opacity * 0.065})`
                : `rgba(148, 163, 184, ${p.opacity * 0.055})`
            );
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // Clear day sunlit dust motes
          for (const p of particles) {
            p.y -= p.speedY * 0.5;
            p.x += Math.sin(now * 0.0008 + p.phase) * 0.35;
            if (p.y < -15) {
              p.y = height + 15;
              p.x = Math.random() * width;
            }
            const pulse = 0.4 + 0.6 * Math.sin(now * 0.0015 + p.phase);
            ctx.fillStyle = `rgba(253, 230, 138, ${p.opacity * pulse * 0.38})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handleMove);
    };
  }, [scene]);

  return <canvas ref={canvasRef} className="atmosphere-canvas" aria-hidden="true" />;
}
