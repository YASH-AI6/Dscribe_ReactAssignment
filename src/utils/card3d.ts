/** How far the sheen highlight travels per degree of turn. */
const SHEEN_RANGE_DEG = 24;
const SHEEN_TRAVEL_PCT = 26;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Maps any angle to -180..180, so a card turned 370° lights up like one turned 10°. */
export const normaliseAngle = (deg: number): number => ((((deg + 180) % 360) + 360) % 360) - 180;

/**
 * Rotates a 3D card element and moves its sheen to match, the way light slides
 * across a real card as you turn it. Writes styles directly — no re-render.
 */
export function setCardPose(element: HTMLElement | null, rotateX: number, rotateY: number) {
  if (!element) return;
  element.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;

  const turn = clamp(normaliseAngle(rotateY) / SHEEN_RANGE_DEG, -1, 1);
  element.style.setProperty('--sx', `${50 + turn * SHEEN_TRAVEL_PCT}%`);
  element.style.setProperty('--sy', `${22 - rotateX * 0.8}%`);
  element.style.setProperty('--so', String(0.3 + Math.abs(turn) * 0.28));
}
