import { useEffect, useRef } from 'react';

const AURORA_BLOBS = [
  ['217, 70, 239', 0.0], // Electric Orchid
  ['34, 211, 238', 2.1], // Luminous Cyan
  ['99, 102, 241', 4.2], // Deep Indigo
];

export default function AbyssBackdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = 0;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(65, Math.max(24, Math.floor((width * height) / 24000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -Math.random() * 0.28 - 0.05,
        phase: Math.random() * Math.PI * 2,
        isOrchid: Math.random() > 0.72,
      }));
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = (ms) => {
      const t = ms / 1000;
      ctx.fillStyle = '#070913';
      ctx.fillRect(0, 0, width, height);

      // Slow-moving deep-ocean aurora mesh
      AURORA_BLOBS.forEach(([rgb, offset]) => {
        const x = width * (0.5 + 0.36 * Math.sin(t * 0.075 + offset));
        const y = height * (0.44 + 0.28 * Math.cos(t * 0.055 + offset * 1.6));
        const radius = Math.max(width, height) * 0.46;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, `rgba(${rgb}, 0.14)`);
        grad.addColorStop(1, `rgba(${rgb}, 0)`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      });

      // Subtle neural waves
      ctx.lineWidth = 1;
      for (let k = 0; k < 3; k += 1) {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(34, 211, 238, ${0.045 + k * 0.015})`;
        for (let x = 0; x <= width; x += 18) {
          const y =
            height * (0.72 + k * 0.065) +
            Math.sin(x * 0.0055 + t * (0.28 + k * 0.09) + k) * 24;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Floating bioluminescent particles
      particles.forEach((p) => {
        p.x += p.vx + Math.sin(t * 0.9 + p.phase) * 0.14;
        p.y += p.vy;
        if (p.y < -6) {
          p.y = height + 6;
          p.x = Math.random() * width;
        }
        if (p.x < -6) p.x = width + 6;
        if (p.x > width + 6) p.x = -6;

        const alpha = 0.28 + 0.28 * Math.sin(t * 1.4 + p.phase);
        const color = p.isOrchid ? `rgba(217, 70, 239, ${alpha})` : `rgba(34, 211, 238, ${alpha})`;
        ctx.beginPath();
        ctx.fillStyle = color;
        ctx.shadowColor = p.isOrchid ? '#D946EF' : '#22D3EE';
        ctx.shadowBlur = 9;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.shadowBlur = 0;

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
