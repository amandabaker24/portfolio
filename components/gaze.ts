import map from "./portrait-frames.json";

export type Point = { x: number; y: number };
export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));
export const { frames, fps } = map;
export const neutral = 8;
export const names = [
  "Left",
  "Upper left",
  "Up",
  "Upper right",
  "Right",
  "Lower right",
  "Down",
  "Lower left",
  "Neutral",
];
const { left, upperLeft, up, upperRight, right, lowerRight, down, lowerLeft } =
  map.primary;
export const poses = [
  left,
  upperLeft,
  up,
  upperRight,
  right,
  lowerRight,
  down,
  lowerLeft,
  map.primary.neutral,
].map((p) => frames[p.index]);
export type Pose = (typeof poses)[number];

// Stay in the present sector near its edges. Screen Y increases downwards.
export function direction(x: number, y: number, previous: number) {
  if (Math.hypot(x, y) < (previous === neutral ? 0.055 : 0.035)) return neutral;
  const angle = ((Math.atan2(-y, -x) * 4) / Math.PI + 8) % 8;
  const delta = Math.abs(angle - previous);
  if (previous !== neutral && Math.min(delta, 8 - delta) < 0.58)
    return previous;
  return Math.round(angle) % 8;
}

// Critical damping solved analytically, with independent X/Y velocities.
// Retargeting preserves momentum without queuing up stale turns.
export class GazeSpring {
  x = 0;
  y = 0;
  private velocity = { x: 0, y: 0 };
  step(target: Point, dt: number) {
    const rate = 17,
      decay = Math.exp(-rate * dt);
    for (const axis of ["x", "y"] as const) {
      const offset = this[axis] - target[axis];
      const slope = this.velocity[axis] + rate * offset;
      this[axis] = target[axis] + (offset + slope * dt) * decay;
      this.velocity[axis] = (this.velocity[axis] - rate * slope * dt) * decay;
    }
  }
}

// The clip turns from neutral through upper left, then around the
// perimeter and back to neutral. Positions are selected by orientation.
export const transitions = [
  38, 39, 40, 42, 44, 66, 69, 71, 73, 75, 79, 81, 84, 87, 106, 110, 112, 114,
  116, 118, 121, 125, 144, 147, 150, 155, 158, 161, 180, 183, 186, 189, 205,
  207, 209, 211, 213, 215,
].map((index) => frames[index]);

const holds = [
  [193, 202],
  [48, 64],
  [77, 78],
  [92, 104],
  [107, 108],
  [130, 140],
  [152, 153],
  [165, 176],
  [0, 37],
];

export function restingPose(sector: number, ms: number) {
  const [start, end] = holds[sector];
  const offset = Math.floor((((ms % 4300) - 950) * fps) / 1000);
  if (offset < 0 || start + offset > end) return poses[sector];
  // Almost identical exposures during the quiet hold. Keep the blink at
  // source cadence and fit the rest in the rolling decoded-frame buffer.
  const step =
    sector === neutral && offset < 34
      ? 6
      : sector !== neutral && end - start > 9
        ? 2
        : 1;
  return frames[start + offset - (offset % step)];
}

const distance = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const candidates = [...poses, ...transitions];

export function nearestPose(
  position: Point,
  previous: Pose,
  goal: Pose,
  available: (index: number) => boolean = () => true,
) {
  let selected = previous,
    best = Infinity;
  for (const pose of candidates) {
    if (!available(pose.index)) continue;
    // Avoid crossing the opposite quadrant to fill gaps in the recording.
    if (position.x * pose.x < -0.02 || position.y * pose.y < -0.025) continue;
    if (Math.abs(position.x) < 0.15 && Math.abs(pose.x) > 0.15) continue;
    if (Math.abs(position.y) < 0.16 && Math.abs(pose.y) > 0.24) continue;
    const score =
      distance(pose, position) +
      0.06 * distance(pose, previous) +
      0.02 * distance(pose, goal) +
      (pose.blink === "closed" ? 0.01 : 0) +
      (pose.index === previous.index ? 0 : 0.004);
    if (score < best) {
      best = score;
      selected = pose;
    }
  }
  return selected;
}

// Inside each sector keep its central pose. Near a boundary, use a recorded
// in-between gaze if there is one with visible eyes.
export function aim(point: Point, sector: number, previous: Pose) {
  const primary = poses[sector];
  if (sector === neutral) return primary;
  const length = Math.hypot(point.x, point.y);
  const facing = (pose: Pose) =>
    (point.x * pose.x + point.y * pose.y) /
    (length * Math.hypot(pose.x, pose.y));
  // Right has no open level exposure. Keep its fallback for level targets.
  if (sector === 4 && Math.abs(point.y) < length * 0.29) return primary;
  let best = primary;
  let score = facing(primary) + 0.018;
  for (const pose of transitions) {
    if (pose.blink === "closed" || pose.blink === "partial") continue;
    if (Math.hypot(pose.x, pose.y) < 0.85) continue;
    const value = facing(pose) + (pose === previous ? 0.009 : 0);
    if (value > score) {
      best = pose;
      score = value;
    }
  }
  return best;
}
