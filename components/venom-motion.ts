import { createSurface, steps, strands, padding } from "./venom-surface";

const { abs, min, max, hypot, PI, sin, cos } = Math;
const clamp = (x: number, limit: number) => max(-limit, min(x, limit));
const wrap = (n: number, period: number) =>
  n - period * Math.floor(n / period + 0.5);
const catchDistance = 68,
  breakDistance = 182;

function spring() {
  return { x: 0, y: 0, vx: 0, vy: 0 };
}
function advance(
  p: ReturnType<typeof spring>,
  x: number,
  y: number,
  k: number,
  dt: number,
) {
  const drag = 1.65 * Math.sqrt(k);
  p.vx += ((x - p.x) * k - drag * p.vx) * dt;
  p.vy += ((y - p.y) * k - drag * p.vy) * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
}

// Arc length from the top center gives each attachment point a continuous
// route across the straight edges and around both semicircles.
function capsule(width: number, height: number) {
  const r = height / 2,
    s = width / 2 - r,
    half = 2 * s + PI * r;
  return {
    period: 2 * half,
    gap: (x: number, y: number) => hypot(max(0, abs(x) - s), y) - r,
    closest(x: number, y: number) {
      if (abs(x) <= s) return y < 0 ? x : half - x;
      return Math.sign(x) * (s + r * (Math.atan2(y, abs(x) - s) + PI / 2));
    },
    at(distance: number) {
      const d = wrap(distance, half * 2),
        a = abs(d),
        sign = Math.sign(d);
      if (a <= s) return { x: d, y: -r };
      if (a >= half - s) return { x: sign * (half - a), y: r };
      const angle = (a - s) / r - PI / 2;
      return { x: sign * (s + r * cos(angle)), y: r * sin(angle) };
    },
  };
}

export function mountWeb(link: HTMLAnchorElement, canvas: HTMLCanvasElement) {
  const motion = matchMedia(
    "(prefers-reduced-motion: no-preference) and (any-hover: hover) and (any-pointer: fine)",
  );
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const paths = Array.from({ length: strands }, () =>
    Array.from({ length: steps + 1 }, spring),
  );
  const data = new Float32Array(strands * (steps + 1) * 3);
  const roots = [-46, -27, 1, 17, 43];
  const noise = roots.map(() => Math.random() * PI * 2);
  const tip = spring();
  let bounds = link.getBoundingClientRect();
  let shape = capsule(bounds.width, bounds.height);
  let surface: ReturnType<typeof createSurface> = null;
  let visible = false,
    lost = false,
    attached = false,
    frame = 0,
    previous = 0;
  let cursorX = 0,
    cursorY = 0,
    arc = 0,
    strength = 0,
    time = 0,
    speed = 0;
  let lastX = 0,
    lastY = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
    strength = speed = 0;
    attached = false;
    surface?.clear();
  }
  function resize() {
    stop();
    surface?.dispose();
    surface = null;
    bounds = link.getBoundingClientRect();
    shape = capsule(bounds.width, bounds.height);
  }
  function leave() {
    attached = false;
  }
  function track(event: PointerEvent) {
    if (!visible || lost || !motion.matches || event.pointerType === "touch")
      return;
    bounds = link.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    const gap = shape.gap(x, y);
    if (gap > breakDistance || gap < -13) {
      leave();
      return;
    }
    if (!attached && gap > catchDistance) return;
    if (!surface) {
      surface = createSurface(canvas, bounds.width, bounds.height);
      if (!surface) {
        lost = true;
        return;
      }
    }
    cursorX = x;
    cursorY = y;
    if (!frame) {
      arc = shape.closest(x, y);
      const foot = shape.at(arc);
      Object.assign(tip, { ...foot, vx: 0, vy: 0 });
      lastX = x;
      lastY = y;
      paths.forEach((path, i) => {
        const start = shape.at(arc + roots[i]);
        path.forEach((p) => Object.assign(p, { ...start, vx: 0, vy: 0 }));
      });
      frame = requestAnimationFrame(draw);
    }
    attached = true;
  }

  function step(dt: number) {
    time += dt;
    strength +=
      ((attached ? 1 : 0) - strength) *
      (1 - Math.exp(-dt * (attached ? 26 : 13)));
    if (attached) {
      const to = shape.closest(cursorX, cursorY);
      arc += wrap(to - arc, shape.period) * (1 - Math.exp(-dt * 17));
    }
    const foot = shape.at(arc);
    if (attached) {
      advance(tip, cursorX, cursorY, 2100, dt);
      // Stick to the pointer after capture. The interior nodes retain inertia.
      if (strength > 0.85) {
        tip.x = cursorX;
        tip.y = cursorY;
        tip.vx = tip.vy = 0;
      }
    } else {
      advance(tip, foot.x, foot.y, 540, dt);
    }
    const distance = hypot(tip.x - foot.x, tip.y - foot.y);
    const tension = min(1, distance / breakDistance);
    const spread = (0.72 + 0.32 * tension + 0.18 * speed) * strength;
    const width = (1 - 0.67 * tension) * strength;
    const curl = sin(time * 1.6 + noise[0]) * 2;
    let offset = 0;
    paths.forEach((path, i) => {
      const phase = noise[i];
      const drift =
        4 * sin(phase + time * 1.4) + 2 * cos(phase * 3 + time * 0.83);
      const root = shape.at(arc + (roots[i] + drift) * spread);
      const dx = tip.x - root.x,
        dy = tip.y - root.y;
      const len = max(1, hypot(dx, dy));
      const bow =
        (i - 2) * 2.35 +
        curl +
        sin(phase + time * 2.1) * 4 +
        3 * cos(phase * 2.5 + time * 0.72);
      path.forEach((p, j) => {
        const u = j / steps;
        if (j === 0) {
          p.x = root.x;
          p.y = root.y;
        } else if (j === steps) {
          p.x = tip.x;
          p.y = tip.y;
        } else {
          const curve =
            sin(PI * u) *
            (bow + sin(phase + u * 6 + time * 2.8) * 3.6) *
            min(1, len / 48);
          const left = path[j - 1],
            right = path[j + 1];
          const x = root.x + dx * u - (dy / len) * curve;
          const y = root.y + dy * u + (dx / len) * curve;
          // Neighbor tension smooths kinks while the middle lags behind.
          const k = attached
            ? (560 + 180 * i + 420 * tension) * (1 - 0.48 * speed)
            : 730;
          advance(
            p,
            x * 0.7 + (left.x + right.x) * 0.15,
            y * 0.7 + (left.y + right.y) * 0.15,
            k,
            dt,
          );
        }
        const membrane = (1 - u) ** 5 * 9 + u ** 6 * 4;
        const filament = 1.18 + 0.4 * sin(phase + j * 2 + time * 1.7);
        data[offset++] = clamp(p.x, padding + bounds.width / 2 - 18);
        data[offset++] = clamp(p.y, padding + bounds.height / 2 - 18);
        data[offset++] = max(0.44, filament * width) + membrane * width;
      });
    });
  }
  function draw(now: number) {
    const dt = previous ? min(0.05, (now - previous) / 1000) : 1 / 60;
    previous = now;
    const velocity = hypot(cursorX - lastX, cursorY - lastY) / max(dt, 0.001);
    lastX = cursorX;
    lastY = cursorY;
    speed += (min(1, velocity / 1150) - speed) * (1 - Math.exp(-dt * 12));
    const iterations = Math.ceil(dt * 120);
    for (let n = 0; n < iterations; n++) step(dt / iterations);
    if (!attached && strength < 0.012) {
      stop();
      return;
    }
    surface?.draw(data, min(1, strength * 3));
    frame = requestAnimationFrame(draw);
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) stop();
  });
  observer.observe(link);
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(link);
  window.addEventListener("pointermove", track, options);
  window.addEventListener("pointercancel", leave, options);
  window.addEventListener("blur", leave, options);
  window.addEventListener("scroll", leave, options);
  document.documentElement.addEventListener("pointerleave", leave, options);
  document.addEventListener("visibilitychange", stop, options);
  motion.addEventListener("change", resize, options);
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      lost = true;
      stop();
      surface = null;
    },
    { signal: events.signal },
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      lost = false;
    },
    options,
  );
  return () => {
    events.abort();
    observer.disconnect();
    resizeObserver.disconnect();
    stop();
    surface?.dispose();
  };
}
