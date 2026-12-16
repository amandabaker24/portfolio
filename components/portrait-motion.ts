import {
  clamp,
  direction,
  fps,
  aim,
  GazeSpring,
  names,
  nearestPose,
  neutral,
  poses,
  restingPose,
  type Point,
  type Pose,
} from "./gaze";

import { portraitCache } from "./portrait-cache";

function debugOverlay() {
  const panel = document.createElement("pre");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const line = document.createElementNS(svg.namespaceURI, "line");
  const eye = document.createElementNS(svg.namespaceURI, "circle");
  panel.style.cssText =
    "position:fixed;left:12px;bottom:12px;z-index:10001;background:#151820ed;color:white;padding:12px;font:13px/1.5 monospace;pointer-events:none";
  svg.style.cssText =
    "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:10000";
  line.setAttribute("stroke", "#ff4265");
  line.setAttribute("stroke-width", "2");
  eye.setAttribute("r", "4");
  eye.setAttribute("fill", "#46ffff");
  svg.append(line, eye);
  document.body.append(svg, panel);
  return {
    remove() {
      svg.remove();
      panel.remove();
    },
    update(
      pointer: Point | null,
      anchor: Point,
      eyes: Point,
      norm: Point,
      sector: number,
      target: Point,
      current: Point,
      pose: Pose,
    ) {
      const orientation = (p: Point) => p.x.toFixed(2) + ", " + p.y.toFixed(2);
      const coords = (p: Point) => Math.round(p.x) + ", " + Math.round(p.y);
      panel.textContent = [
        "Cursor  " + (pointer ? coords(pointer) : "outside"),
        "Anchor  " + coords(anchor),
        "X / Y   " + norm.x.toFixed(2) + " / " + norm.y.toFixed(2),
        "Target  " + names[sector] + "  " + orientation(target),
        "Spring  " + orientation(current),
        "Frame   " + pose.index + "  " + pose.blink,
        "Pose    " + orientation(pose),
      ].join("\n");
      for (const [key, value] of Object.entries({
        x1: eyes.x,
        y1: eyes.y,
        x2: pointer?.x ?? eyes.x,
        y2: pointer?.y ?? eyes.y,
      }))
        line.setAttribute(key, String(value));
      eye.setAttribute("cx", String(eyes.x));
      eye.setAttribute("cy", String(eyes.y));
    },
  };
}

export function mountPortrait(
  element: HTMLDivElement,
  canvas: HTMLCanvasElement,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const mobile = matchMedia("(hover: none), (pointer: coarse)");
  const debugEnabled =
    process.env.NODE_ENV === "development" &&
    new URLSearchParams(location.search).has("debugGaze");
  let debug: ReturnType<typeof debugOverlay> | undefined;
  let visible = false,
    disposed = false,
    request = 0;
  let cache: ReturnType<typeof portraitCache> | undefined;
  let pointer: Point | null = null;
  let dirty = true,
    bounds = element.getBoundingClientRect();
  let anchor = { x: 0, y: 0 },
    norm = { x: 0, y: 0 };
  let candidate = neutral,
    goal = neutral,
    changed = 0;
  let last = 0,
    clock = 0,
    drawn = -1,
    held = 0;
  let spring = new GazeSpring();
  let selected = poses[neutral],
    target = selected;
  let tracking = false;
  let resolution = 0;
  const available = (index: number) => cache?.ready.has(index) ?? false;

  function measure() {
    bounds = element.getBoundingClientRect();
    anchor = {
      x: bounds.left + (bounds.width * poses[neutral].eyes[0]) / 416,
      y: bounds.top + (bounds.height * poses[neutral].eyes[1]) / 903,
    };
    resolution = window.devicePixelRatio || 1;
    const width = Math.min(
      832,
      Math.max(1, Math.round(bounds.width * resolution)),
    );
    const height = Math.min(
      1806,
      Math.max(1, Math.round(bounds.height * resolution)),
    );
    if (!cache || width !== canvas.width || height !== canvas.height) {
      cache?.dispose();
      cache = portraitCache(width, height, mobile.matches);
      delete element.dataset.animated;
      canvas.width = width;
      canvas.height = height;
      drawn = -1;
    }
    dirty = false;
  }

  function paint(pose: Pose) {
    const image = cache?.ready.get(pose.index);
    if (!ctx || !image || drawn === pose.index) return;
    // A single full-canvas copy replaces even transparent pixels in one draw.
    ctx.globalCompositeOperation = "copy";
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    drawn = pose.index;
    selected = pose;
    element.dataset.animated = "true";
  }

  function advance(dt: number) {
    const next = goal === candidate ? aim(norm, goal, target) : target;
    if (target !== next) {
      target = next;
      cache?.preload(target.index);
      tracking = true;
    }
    spring.step(target, dt);
    const moving = Math.hypot(spring.x - target.x, spring.y - target.y) > 0.025;
    if (moving || !available(target.index)) {
      return nearestPose(spring, selected, target, available);
    }
    if (tracking) {
      tracking = false;
      held = clock;
    }
    if (target !== poses[goal]) return target;
    const elapsed = clock - held;
    for (let i = 5; i >= 1; i--) {
      cache?.preload(restingPose(goal, elapsed + (i * 1000) / fps).index);
    }
    const idle = restingPose(goal, elapsed);
    if (available(idle.index)) return idle;
    // If a download falls behind, keep the last compatible exposure.
    return Math.hypot(selected.x - target.x, selected.y - target.y) < 0.15
      ? selected
      : target;
  }

  function animate(now: number) {
    request = 0;
    const elapsed = last ? clamp(now - last, 0, 50) : 0;
    clock += elapsed;
    last = now;
    if (dirty || clock < 1200 || resolution !== window.devicePixelRatio)
      measure();
    const dx = pointer ? pointer.x - anchor.x : 0;
    const dy = pointer ? pointer.y - anchor.y : 0;
    const radius = clamp(bounds.width * 1.45, 340, 650);
    const edge = clamp((Math.hypot(dx, dy) - 110) / 400, 0, 1);
    const x = dx / (radius + (innerWidth * 0.46 - radius) * edge);
    const vertical = dy < 0 ? Math.max(100, anchor.y) : innerHeight * 0.65;
    const y = dy / (radius + (vertical - radius) * edge);
    norm = { x: clamp(x, -1, 1), y: clamp(y, -1, 1) };
    const next = direction(x, y, candidate);
    if (next !== candidate) {
      candidate = next;
      changed = clock;
    }
    if (clock - changed > 48) goal = candidate;
    paint(advance(elapsed / 1000));
    debug?.update(
      pointer,
      anchor,
      {
        x: bounds.left + (selected.eyes[0] * bounds.width) / 416,
        y: bounds.top + (selected.eyes[1] * bounds.height) / 903,
      },
      norm,
      goal,
      target,
      spring,
      selected,
    );
    request = requestAnimationFrame(animate);
  }
  function sync() {
    if (!visible || document.hidden || motion.matches || disposed) {
      cancelAnimationFrame(request);
      request = 0;
      last = 0;
      debug?.remove();
      debug = undefined;
      return;
    }
    dirty = true;
    if (debugEnabled && !debug) debug = debugOverlay();
    if (!request) request = requestAnimationFrame(animate);
  }
  function load() {
    cache?.dispose();
    cache = undefined;
    pointer = null;
    clock = held = changed = 0;
    spring = new GazeSpring();
    tracking = false;
    selected = target = poses[neutral];
    candidate = goal = neutral;
    delete element.dataset.animated;
    sync();
  }
  function track(e: PointerEvent) {
    if (e.pointerType === "mouse" && !mobile.matches && !motion.matches)
      pointer = { x: e.clientX, y: e.clientY };
  }
  function leave() {
    pointer = null;
  }
  function invalidate() {
    dirty = true;
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  visibility.observe(element);
  const resize = new ResizeObserver(invalidate);
  resize.observe(element);
  window.addEventListener("pointermove", track, {
    capture: true,
    passive: true,
  });
  document.documentElement.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  window.addEventListener("scroll", invalidate, { passive: true });
  window.addEventListener("resize", invalidate);
  document.addEventListener("visibilitychange", sync);
  mobile.addEventListener("change", load);
  motion.addEventListener("change", load);
  load();
  return () => {
    disposed = true;
    sync();
    visibility.disconnect();
    resize.disconnect();
    window.removeEventListener("pointermove", track, true);
    document.documentElement.removeEventListener("pointerleave", leave);
    window.removeEventListener("blur", leave);
    window.removeEventListener("scroll", invalidate);
    window.removeEventListener("resize", invalidate);
    document.removeEventListener("visibilitychange", sync);
    mobile.removeEventListener("change", load);
    motion.removeEventListener("change", load);
    delete element.dataset.animated;
    cache?.dispose();
  };
}
