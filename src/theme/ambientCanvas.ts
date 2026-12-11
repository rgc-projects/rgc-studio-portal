import type { ThemeId } from './themes';

interface Particle {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  vx: number;
  vy: number;
  hueIndex: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export interface AmbientController {
  setTheme(theme: ThemeId): void;
  destroy(): void;
}

const FAIRYTALE_COLORS = [
  'rgba(251, 146, 60, ', // warm peach
  'rgba(52, 211, 153, ', // meadow mint
  'rgba(244, 114, 182, ', // blossom pink
  'rgba(250, 204, 21, ', // sunlit pollen
];

const CYBER_COLORS = [
  'rgba(0, 240, 255, ', // electric cyan
  'rgba(255, 42, 133, ', // synth magenta
  'rgba(168, 85, 247, ', // ultraviolet
];

export function mountAmbientCanvas(initialTheme: ThemeId): AmbientController {
  let activeTheme: ThemeId = initialTheme;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  const canvas = document.createElement('canvas');
  canvas.id = 'ambient-canvas';
  canvas.className = 'ambient-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      setTheme(next: ThemeId) {
        activeTheme = next;
      },
      destroy() {
        canvas.remove();
      },
    };
  }

  let particles: Particle[] = [];
  let meteor: ShootingStar | null = null;
  let lastTime = 0;

  const seedParticles = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const area = canvas.width * canvas.height;
    const count = Math.min(68, Math.max(28, Math.floor(area / 24000)));
    particles = Array.from({ length: count }, (_, i) => ({
      x: (((i * 7919) % 1000) / 1000) * canvas.width,
      y: (((i * 6271) % 1000) / 1000) * canvas.height,
      r: 1.0 + ((i * 31) % 18) / 10,
      phase: (i * 1.7) % (Math.PI * 2),
      speed: 0.35 + ((i * 19) % 10) * 0.07,
      vx: (((i * 43) % 20) - 10) * 0.015,
      vy: -0.08 - ((i * 29) % 12) * 0.015,
      hueIndex: i % 4,
    }));
  };

  seedParticles();
  window.addEventListener('resize', seedParticles);

  const drawModern = (t: number) => {
    const w = canvas.width;
    const h = canvas.height;
    const orbs = [
      {
        x: w * (0.18 + 0.05 * Math.sin(t * 0.22)),
        y: h * (0.2 + 0.04 * Math.cos(t * 0.18)),
        r: Math.max(w, h) * 0.34,
        color: 'rgba(37, 99, 235, 0.065)',
      },
      {
        x: w * (0.82 + 0.04 * Math.cos(t * 0.19)),
        y: h * (0.16 + 0.05 * Math.sin(t * 0.24)),
        r: Math.max(w, h) * 0.3,
        color: 'rgba(139, 92, 246, 0.055)',
      },
      {
        x: w * (0.55 + 0.05 * Math.sin(t * 0.15 + 1.2)),
        y: h * (0.86 + 0.03 * Math.cos(t * 0.2)),
        r: Math.max(w, h) * 0.28,
        color: 'rgba(14, 165, 233, 0.05)',
      },
    ];

    for (const o of orbs) {
      const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      grad.addColorStop(0, o.color);
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
  };

  const drawFairytale = (t: number, dt: number) => {
    const w = canvas.width;
    const h = canvas.height;

    // Warm sunlit clouds / pastel aura
    const sunGrad = ctx.createRadialGradient(w * 0.85, h * 0.08, 0, w * 0.85, h * 0.08, Math.max(w, h) * 0.48);
    sunGrad.addColorStop(0, 'rgba(253, 224, 71, 0.16)');
    sunGrad.addColorStop(0.5, 'rgba(251, 146, 60, 0.07)');
    sunGrad.addColorStop(1, 'rgba(253, 248, 238, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    const meadowGrad = ctx.createRadialGradient(w * 0.12, h * 0.88, 0, w * 0.12, h * 0.88, Math.max(w, h) * 0.44);
    meadowGrad.addColorStop(0, 'rgba(52, 211, 153, 0.12)');
    meadowGrad.addColorStop(1, 'rgba(253, 248, 238, 0)');
    ctx.fillStyle = meadowGrad;
    ctx.fillRect(0, 0, w, h);

    for (const p of particles) {
      if (!reducedMotion) {
        p.x += (p.vx + Math.sin(t * 0.6 + p.phase) * 0.14) * dt * 60;
        p.y += p.vy * dt * 55;
        if (p.y < -12) {
          p.y = h + 12;
          p.x = (p.x + w * 0.37) % w;
        }
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;
      }
      const pulse = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * p.speed * 1.4 + p.phase));
      const base = FAIRYTALE_COLORS[p.hueIndex % FAIRYTALE_COLORS.length]!;
      ctx.fillStyle = `${base}${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 1.55, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const drawCosmos = (t: number, dt: number) => {
    const w = canvas.width;
    const h = canvas.height;

    for (const s of particles) {
      const alpha = 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      ctx.fillStyle = `rgba(224, 242, 254, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) {
      if (!meteor && Math.sin(t * 0.45) > 0.996) {
        meteor = {
          x: w * (0.3 + Math.random() * 0.55),
          y: h * (0.04 + Math.random() * 0.2),
          vx: -380,
          vy: 190,
          life: 0,
          maxLife: 0.75,
        };
      }
      if (meteor) {
        meteor.life += dt;
        meteor.x += meteor.vx * dt;
        meteor.y += meteor.vy * dt;
        const p = 1 - meteor.life / meteor.maxLife;
        if (p <= 0) {
          meteor = null;
        } else {
          const tailX = meteor.x - meteor.vx * 0.14;
          const tailY = meteor.y - meteor.vy * 0.14;
          const grad = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
          grad.addColorStop(0, `rgba(224, 242, 254, ${(0.85 * p).toFixed(2)})`);
          grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(meteor.x, meteor.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
      }
    }
  };

  const drawCyber = (t: number, dt: number) => {
    const w = canvas.width;
    const h = canvas.height;

    // Subtle synthwave perspective grid on lower third
    const horizonY = h * 0.72;
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.065)';
    ctx.lineWidth = 1;
    const cols = 10;
    for (let i = -cols; i <= cols; i++) {
      const topX = w * 0.5 + i * (w / 18);
      const botX = w * 0.5 + i * (w / 5.5);
      ctx.beginPath();
      ctx.moveTo(topX, horizonY);
      ctx.lineTo(botX, h);
      ctx.stroke();
    }
    const shift = reducedMotion ? 0 : (t * 0.35) % 1;
    for (let r = 0; r < 6; r++) {
      const frac = Math.pow((r + shift) / 6, 1.8);
      const y = horizonY + frac * (h - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    for (const p of particles) {
      if (!reducedMotion) {
        p.y += p.vy * dt * 80;
        if (p.y < -10) p.y = h + 10;
      }
      const alpha = 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(t * p.speed * 1.6 + p.phase));
      const base = CYBER_COLORS[p.hueIndex % CYBER_COLORS.length]!;
      ctx.fillStyle = `${base}${alpha.toFixed(2)})`;
      ctx.fillRect(p.x, p.y, p.r * 1.4, p.r * 1.4);
    }
  };

  let raf = 0;
  const frame = (tMs: number) => {
    const t = tMs * 0.001;
    const dt = lastTime > 0 ? Math.min(0.05, (tMs - lastTime) * 0.001) : 0.016;
    lastTime = tMs;

    if (!document.hidden) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (activeTheme === 'modern') {
        drawModern(t);
      } else if (activeTheme === 'fairytale') {
        drawFairytale(t, dt);
      } else if (activeTheme === 'cosmos') {
        drawCosmos(t, dt);
      } else {
        drawCyber(t, dt);
      }
    }
    if (!reducedMotion) {
      raf = requestAnimationFrame(frame);
    }
  };

  raf = requestAnimationFrame(frame);

  return {
    setTheme(next: ThemeId) {
      activeTheme = next;
      if (reducedMotion) {
        frame(performance.now());
      }
    },
    destroy() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', seedParticles);
      canvas.remove();
    },
  };
}
