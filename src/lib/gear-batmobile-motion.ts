export type CockpitMotion = {
  phase: 'off' | 'cranking' | 'catching' | 'idle' | 'throttle' | 'coasting';
  since: number;
};

/** Bounded engine movement in metres/radians, layered over the driver's own view. */
export function sampleCockpitMotion(motion: CockpitMotion, rpm: number, now: number, reduced: boolean) {
  const still = { x: 0, y: 0, z: 0, pitch: 0, roll: 0 };
  if (reduced || motion.phase === 'off') return still;
  const age = Math.max(0, (now - motion.since) / 1000), clock = now / 1000;
  const revs = Math.max(0, Math.min(1, rpm));
  const cranking = motion.phase === 'cranking';
  const coast = motion.phase === 'coasting' ? Math.exp(-age * 4) : 1;
  const amplitude = cranking
    ? .0014 * (.25 + .75 * Math.sin(age * Math.PI * 3) ** 2)
    : .00065 + revs * revs * .0045 * coast;
  // A shared clock keeps the pulses continuous as the engine changes state.
  const pulse = Math.sin(clock * Math.PI * 26), harmonic = Math.sin(clock * Math.PI * 46 + .7);
  const kick = motion.phase === 'catching' ? Math.sin(age * Math.PI * 10) * Math.exp(-age * 5.5)
    : motion.phase === 'throttle' ? Math.sin(age * Math.PI * 8) * Math.exp(-age * 8)
    : motion.phase === 'coasting' ? -Math.sin(age * Math.PI * 7) * Math.exp(-age * 7) : 0;
  const force = motion.phase === 'catching' ? 1 : motion.phase === 'throttle' ? .7 : .4;
  return {
    x: amplitude * (pulse * .45 + harmonic * .15),
    y: amplitude * (pulse * .7 + harmonic * .3),
    z: amplitude * harmonic * .3 + kick * .018 * force,
    pitch: amplitude * pulse * .65 + kick * .016 * force,
    roll: amplitude * harmonic * .25 + kick * .007 * force,
  };
}

/** Exact damped spring step: needle weight stays consistent across display frame rates. */
export function advanceNeedle(position: number, velocity: number, goal: number, dt: number, falling: boolean) {
  const frequency = falling ? 12 : 24, damping = .72;
  const decay = frequency * damping, wave = frequency * Math.sqrt(1 - damping * damping);
  const offset = position - goal, b = (velocity + decay * offset) / wave;
  const sine = Math.sin(wave * dt), cosine = Math.cos(wave * dt), envelope = Math.exp(-decay * dt);
  return {
    position: goal + envelope * (offset * cosine + b * sine),
    velocity: envelope * ((b * wave - decay * offset) * cosine - (offset * wave + decay * b) * sine),
  };
}
