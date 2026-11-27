// Pure logic for the minimal 3D objects (no three/react imports, unit-tested).
export type Tier = 'high' | 'medium' | 'low' | 'off';
export const TIERS: Tier[] = ['high', 'medium', 'low', 'off'];
export type Caps = { reducedMotion: boolean; saveData: boolean; webgl: boolean; cores?: number; memoryGB?: number; lowPower?: boolean };

/** Initial tier from device capabilities. 'off' = show the static poster and never download the 3D chunk. */
export function pickTier(c: Caps): Tier {
  if (c.reducedMotion || c.saveData || !c.webgl || c.lowPower) return 'off';
  const cores = c.cores ?? 8, mem = c.memoryGB ?? 8;
  if (cores <= 2 || mem <= 2) return 'low';
  if (cores <= 4 || mem <= 4) return 'medium';
  return 'high';
}
export const tierSettings: Record<Exclude<Tier, 'off'>, { dpr: number; segments: number; shadows: boolean; aa: boolean }> = {
  high: { dpr: 2, segments: 48, shadows: true, aa: true },
  medium: { dpr: 1.5, segments: 32, shadows: true, aa: true },
  low: { dpr: 1, segments: 16, shadows: false, aa: false },
};
export const stepDown = (t: Tier): Tier => TIERS[Math.min(TIERS.length - 1, TIERS.indexOf(t) + 1)];

/** Rolling fps monitor: after `window` frames, steps down a tier if the mean fps is below `minFps`. */
export class FpsMonitor {
  private samples: number[] = [];
  tier: Tier; private minFps: number; private window: number;
  constructor(tier: Tier, minFps = 50, window = 90) { this.tier = tier; this.minFps = minFps; this.window = window; }
  /** Feed a frame delta in seconds; returns the (possibly lowered) tier. */
  push(dt: number): Tier {
    if (this.tier === 'off' || !(dt > 0)) return this.tier;
    this.samples.push(Math.min(dt, 0.25));
    if (this.samples.length >= this.window) {
      const fps = this.samples.length / this.samples.reduce((a, b) => a + b, 0);
      this.samples = [];
      if (fps < this.minFps) this.tier = stepDown(this.tier);
    }
    return this.tier;
  }
}

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
/** Scroll progress of an element through the viewport: 0 when its top enters the bottom edge, 1 when its bottom leaves the top. */
export function scrollProgress(rectTop: number, rectHeight: number, viewportH: number): number {
  const total = viewportH + rectHeight;
  return total <= 0 ? 0 : clamp01((viewportH - rectTop) / total);
}
/** Scroll-linked turn: eased, ±maxTurn radians around the centre of the viewport pass. */
export function scrollToRotation(progress: number, maxTurn = Math.PI / 4): number {
  const p = clamp01(progress);
  const e = p * p * (3 - 2 * p);
  return (e - 0.5) * 2 * maxTurn;
}
/** Subtle hover tilt from pointer position in [-1,1]; clamped to maxTilt radians. */
export function hoverTilt(nx: number, ny: number, maxTilt = 0.12): [number, number] {
  const c = (v: number) => Math.max(-1, Math.min(1, Number.isFinite(v) ? v : 0));
  return [-c(ny) * maxTilt, c(nx) * maxTilt];
}
/** Frame-rate independent damping toward a target. */
export const damp = (cur: number, target: number, lambda: number, dt: number) => cur + (target - cur) * (1 - Math.exp(-lambda * dt));
