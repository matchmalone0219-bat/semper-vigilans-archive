// V8 kinematics for the Batmobile's rear engine teardown. The car's engine model is not published, so the internals
// follow the GM LS3 (6.2 L, 90° V8, cross-plane crank, cam-in-block pushrod valvetrain). One input, the crank angle in
// degrees, poses every part and drives every readout.
//
// Sources (checked 2026-11-04, see docs/BATMOBILE_TEARDOWN_FEASIBILITY_2026-11-04.md):
// - bore 4.065 in, stroke 3.622 in: EngineLabs, psiconversion LS guide, GM service spec summary.
// - rod 6.098 in centre to centre: Chevrolet Performance part 12649190 (2005-07 LS2, 2008-12 LS3).
// - firing order 1-8-7-2-6-5-4-3: GM Authority and others.
// - cam 204°/211° at 0.050 in lifter rise, 0.551/0.522 in valve lift, 117° lobe separation: Chevrolet LS3 page.
// - LS family: 4.400 in bore spacing, 9.240 in deck height, 1.7:1 rocker ratio.
// Not published: the installed intake centreline. It is taken as the lobe separation (cam installed straight up).
// Valve lift between opening and closing is a smooth bump, not GM's lobe profile.

const IN = 25.4;
export const LS3 = {
  bore: 4.065 * IN,
  stroke: 3.622 * IN,
  rod: 6.098 * IN,
  boreSpacing: 4.4 * IN,
  deck: 9.24 * IN,
  bankAngle: 90,
  rockerRatio: 1.7,
  valveLift: { intake: 0.551 * IN, exhaust: 0.522 * IN },
  duration050: { intake: 204, exhaust: 211 },
  lobeSeparation: 117,
} as const;
export const CRANK_RADIUS = LS3.stroke / 2;
/** Piston pin height over the crank axis at top dead centre is deck minus this. */
export const COMPRESSION_HEIGHT = LS3.deck - CRANK_RADIUS - LS3.rod;
export const FIRING_ORDER = [1, 8, 7, 2, 6, 5, 4, 3] as const;
export type Cylinder = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** Crank angle at which each cylinder fires (its compression TDC), 90° apart through the order. */
export const FIRE_AT = Object.fromEntries(FIRING_ORDER.map((c, i) => [c, i * 90])) as Record<Cylinder, number>;

// GM numbering: odd cylinders on the left bank (1 at the front), even on the right; each pair shares a crank pin.
// The angle of a bank or crank pin is measured about the crank axis from straight up, positive towards the left bank.
export const BANK_AXIS = { left: LS3.bankAngle / 2, right: -LS3.bankAngle / 2 } as const;
export const bankOf = (c: Cylinder) => (c % 2 ? 'left' : 'right') as 'left' | 'right';
export const pinOf = (c: Cylinder) => Math.floor((c - 1) / 2);
/** Position along the crank from the front pin, in mm; the left bank sits half a rod ahead of the right. */
export const cylinderZ = (c: Cylinder) => -pinOf(c) * LS3.boreSpacing + (c % 2 ? 0.25 : -0.25) * LS3.boreSpacing / 2;

const mod = (a: number, m: number) => ((a % m) + m) % m;
const rad = (d: number) => (d * Math.PI) / 180;

// A cylinder reaches TDC when its pin lines up with its bank axis. In 1-8-7-2-6-5-4-3 every pair's even cylinder
// fires 90° before its odd partner (1/2: 0 and 270, 3/4: 270 and 180, 5/6: 90 and 0, 7/8: 180 and 90, mod 360), so
// the pin passes the right bank axis first and the crank turns with the pin angle increasing. Each pin's phase puts
// its odd cylinder at TDC at that cylinder's FIRE_AT; the even one then follows from the 90° bank angle.
export const PIN_PHASE = [1, 3, 5, 7].map((c) => mod(BANK_AXIS.left - FIRE_AT[c as Cylinder], 360));

/** Crank pin angle (degrees from up, + towards the left bank) at crank angle theta. */
export const pinAngle = (pin: number, theta: number) => mod(PIN_PHASE[pin] + theta, 360);

/** Exact slider-crank: piston pin distance from the crank axis along the bank, and the rod's lean (radians). */
export function piston(c: Cylinder, theta: number) {
  const rel = rad(pinAngle(pinOf(c), theta) - BANK_AXIS[bankOf(c)]);
  const along = CRANK_RADIUS * Math.cos(rel), across = CRANK_RADIUS * Math.sin(rel);
  const s = along + Math.sqrt(LS3.rod * LS3.rod - across * across);
  return { s, across, along, lean: Math.asin(across / LS3.rod) };
}
export const PISTON_TRAVEL = { top: CRANK_RADIUS + LS3.rod, bottom: LS3.rod - CRANK_RADIUS };

/** Degrees into the 720° cycle after this cylinder's firing TDC. */
export const cyclePhase = (c: Cylinder, theta: number) => mod(theta - FIRE_AT[c], 720);
export type Stroke = 'power' | 'exhaust' | 'intake' | 'compression';
export const STROKES: Stroke[] = ['power', 'exhaust', 'intake', 'compression'];
export const strokeOf = (c: Cylinder, theta: number): Stroke => STROKES[Math.floor(cyclePhase(c, theta) / 180)];

// Valve events at 0.050 in lifter rise, in degrees after firing TDC (overlap TDC is 360).
const halfIn = LS3.duration050.intake / 2, halfEx = LS3.duration050.exhaust / 2;
export const VALVE_EVENTS = {
  intake: [360 + LS3.lobeSeparation - halfIn, 360 + LS3.lobeSeparation + halfIn],
  exhaust: [360 - LS3.lobeSeparation - halfEx, 360 - LS3.lobeSeparation + halfEx],
} as const;
const bump = (phase: number, [open, close]: readonly [number, number] | readonly number[]) => {
  if (phase < open || phase > close) return 0;
  const t = (phase - open) / (close - open);
  return Math.sin(Math.PI * t) ** 2;
};
/** Valve lift in mm at crank angle theta. */
export function valveLift(c: Cylinder, theta: number) {
  const phase = cyclePhase(c, theta);
  return { intake: LS3.valveLift.intake * bump(phase, VALVE_EVENTS.intake), exhaust: LS3.valveLift.exhaust * bump(phase, VALVE_EVENTS.exhaust) };
}
/** Pushrod rise is valve lift over the rocker ratio. */
export const pushrodRise = (lift: number) => lift / LS3.rockerRatio;

/** 0..1 glow of the spark: a short flash just after firing TDC. */
export function sparkGlow(c: Cylinder, theta: number) {
  const phase = cyclePhase(c, theta);
  const after = phase < 360 ? phase : phase - 720;
  return after >= -4 && after < 40 ? Math.exp(-Math.max(0, after) / 12) : 0;
}

/** The cam turns at half crank speed. */
export const camAngle = (theta: number) => theta / 2;
