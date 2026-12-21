/**
 * Partículas ambientales ligeras en Canvas 2D para el Hero de Kaja.
 * Optimizado para celulares gama baja: reduce densidad en móvil y se pausa fuera de vista.
 */
(function initKajaParticles() {
  const canvas = document.getElementById("heroParticles");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let running = true;
  let rafId = null;

  const isMobile = window.innerWidth < 768;
  const count = isMobile ? 22 : 44;
  const maxDist = isMobile ? 95 : 135;
  const palette = ["rgba(234,88,12,0.55)", "rgba(106,230,197,0.45)", "rgba(248,250,252,0.32)"];

  const dots = Array.from({ length: count }, (_, idx) => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * 560,
    vx: (Math.random() - 0.5) * 0.38,
    vy: (Math.random() - 0.5) * 0.38,
    r: 1.5 + (idx % 3) * 0.7,
    color: palette[idx % palette.length],
  }));

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < dots.length; i += 1) {
      const a = dots[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > width) a.vx *= -1;
      if (a.y < 0 || a.y > height) a.vy *= -1;

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = a.color;
      ctx.fill();

      for (let j = i + 1; j < dots.length; j += 1) {
        const b = dots[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(148,163,184,${(1 - dist / maxDist) * 0.15})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    rafId = requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });

  const io = new IntersectionObserver(
    (entries) => {
      running = Boolean(entries[0]?.isIntersecting);
      if (running && !rafId) frame();
      if (!running && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    { threshold: 0.05 }
  );
  io.observe(canvas);
  frame();
})();
