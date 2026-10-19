// The orbit ring under a turning exhibit (10-18): an ellipse on the floor with arrowheads at the ends of its near
// half, a bright dot where the exhibit's front points, and faint ticks for the other views. It replaces the
// "‹ Front left ›" controls: drag the stage as before, or press an arrowhead (one view) or a near tick (that view).
// Drawn in the stage image's own units and fitted like an object-fit: contain image, so it stays on the render.
// Mount it twice around the image — layer "back" before the <img> (the far half passes behind a transparent
// render), layer "front" after it (near half, dot, controls). The near arc draws itself once per browser (the
// first rings seen on a visit); stages whose views do not wrap round pass `loop={false}`.
import { useEffect, useRef, useState } from "react";
import "./gear-orbit-ring.css";

export type OrbitGeometry = { cx: number; cy: number; rx: number; ry: number; width?: number; height?: number };

type Props = OrbitGeometry & {
  layer: "back" | "front";
  /** Heading of the exhibit's front for each view, in degrees: 0 faces the viewer, 90 points to screen left. */
  headings: number[];
  index: number;
  onTurn: (index: number) => void;
  names: string[];
  labels: { group: string; previous: string; next: string };
  hidden?: boolean;
  /** False for stages whose views stop at both ends (the suit): the arrowhead at an end is disabled. */
  loop?: boolean;
};

// Whether this visit draws the near arc in: decided once, from the first ring mounted, so rings that appear
// together (the motorcycle pair) agree. Kept in localStorage like the suit's former rotation hint.
const SEEN_KEY = "gear_orbit_seen";
let introThisVisit: boolean | null = null;
function useIntro(active: boolean) {
  const [intro, setIntro] = useState(false);
  useEffect(() => {
    if (!active) return;
    if (introThisVisit === null) {
      let seen = true;
      try { seen = Boolean(localStorage.getItem(SEEN_KEY)); localStorage.setItem(SEEN_KEY, "1"); } catch { /* storage is optional */ }
      introThisVisit = !seen && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }
    setIntro(introThisVisit);
  }, [active]);
  return intro;
}

const ARC_FROM = 30, ARC_TO = 150; // the near arc, in degrees from screen right (y down); clear of the side-view ticks at 0° and 180°
const rad = (deg: number) => deg * Math.PI / 180;

export function GearOrbitRing({ layer, cx, cy, rx, ry, width = 1600, height = 1000, headings, index, onTurn, names, labels, hidden, loop = true }: Props) {
  const intro = useIntro(layer === "front");
  const point = (deg: number) => [cx + rx * Math.cos(rad(deg)), cy + ry * Math.sin(rad(deg))] as const;
  // The dot glides the short way round to the new heading.
  const target = 90 + (headings[index] ?? 0);
  const [angle, setAngle] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    const delta = ((target - start + 540) % 360) - 180;
    if (!delta || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { from.current = target; setAngle(target); return; }
    const begin = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, (now - begin) / 220), eased = 1 - (1 - t) ** 3;
      const next = start + delta * eased;
      from.current = next; setAngle(next);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const canTurn = (step: number) => loop || (index + step >= 0 && index + step < headings.length);
  const turn = (step: number) => { if (canTurn(step)) onTurn((index + step + headings.length) % headings.length); };
  // The left arrowhead always swings the dot left along the near arc (its heading grows), whichever way the
  // stage numbers its views: the Batmobile's next view turns the nose left, the motorcycles' turns it right.
  const delta = (((headings[1] ?? 0) - (headings[0] ?? 0)) % 360 + 540) % 360 - 180;
  const leftStep = delta >= 0 ? 1 : -1;
  const arc = (a: number, b: number, sweep: 0 | 1) => {
    const [x0, y0] = point(a), [x1, y1] = point(b);
    return `M${x0} ${y0} A${rx} ${ry} 0 0 ${sweep} ${x1} ${y1}`;
  };
  // Points on the far half (above the ellipse's centre line) belong behind the exhibit.
  const far = (deg: number) => Math.sin(rad(deg)) < 0;
  const [dx, dy] = point(angle);
  const dot = <>
    <circle cx={dx} cy={dy} r={Math.max(7, rx * 0.011)} className="gear-orbit-dot" aria-hidden="true" />
    <circle cx={dx} cy={dy} r={Math.max(15, rx * 0.022)} className="gear-orbit-halo" aria-hidden="true" />
  </>;
  if (layer === "back") {
    return <svg className="gear-orbit-ring gear-orbit-back" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" data-hidden={hidden}>
      <path className="gear-orbit-arc gear-orbit-far" d={arc(ARC_TO, 360 + ARC_FROM, 1)} vectorEffect="non-scaling-stroke" />
      {headings.map((heading, n) => far(90 + heading) ? <circle key={n} cx={point(90 + heading)[0]} cy={point(90 + heading)[1]}
        r={Math.max(3, rx * 0.005)} className="gear-orbit-tick-mark gear-orbit-tick-far" /> : null)}
      {far(angle) ? dot : null}
    </svg>;
  }
  // Arrowheads sit at the ends of the near arc, pointing along it: the left one turns the dot towards the left.
  // `control(step, label, deg, dir)` draws the head at `deg`; dir 1 points along growing angles (the left end).
  const head = (deg: number, dir: 1 | -1) => {
    const [x, y] = point(deg);
    const tx = -rx * Math.sin(rad(deg)) * dir, ty = ry * Math.cos(rad(deg)) * dir, len = Math.hypot(tx, ty) || 1;
    const ux = tx / len, uy = ty / len, size = Math.max(14, rx * 0.028);
    const back = [x - ux * size, y - uy * size];
    return `M${back[0] - uy * size * 0.6} ${back[1] + ux * size * 0.6} L${x} ${y} L${back[0] + uy * size * 0.6} ${back[1] - ux * size * 0.6}`;
  };
  const control = (step: number, label: string, deg: number, dir: 1 | -1) => {
    const [x, y] = point(deg);
    return <g className="gear-orbit-control" role="button" tabIndex={canTurn(step) ? 0 : -1} aria-label={label} aria-disabled={!canTurn(step)}
      onClick={(event) => { event.stopPropagation(); turn(step); }}
      onPointerDown={(event) => event.stopPropagation()}
      onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); event.stopPropagation(); turn(step); } }}>
      <circle cx={x} cy={y} r={Math.max(34, rx * 0.06)} className="gear-orbit-hit" />
      <path d={head(deg, dir)} className="gear-orbit-head" vectorEffect="non-scaling-stroke" />
    </g>;
  };
  return <svg className="gear-orbit-ring gear-orbit-front" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet" data-hidden={hidden} data-intro={intro}
    role="group" aria-label={labels.group}>
    <path className="gear-orbit-arc gear-orbit-near" d={arc(ARC_FROM, ARC_TO, 1)} vectorEffect="non-scaling-stroke" aria-hidden="true" />
    {headings.map((heading, n) => {
      // Far-half ticks are drawn behind the exhibit and are not targets: the render and its parts sit over them.
      if (far(90 + heading)) return null;
      const [x, y] = point(90 + heading);
      return <g key={n} className="gear-orbit-tick" data-current={n === index} role="button" tabIndex={-1} aria-label={names[n]} aria-pressed={n === index}
        onClick={(event) => { event.stopPropagation(); onTurn(n); }} onPointerDown={(event) => event.stopPropagation()}>
        <circle cx={x} cy={y} r={Math.max(22, rx * 0.035)} className="gear-orbit-hit" />
        <circle cx={x} cy={y} r={Math.max(3, rx * 0.005)} className="gear-orbit-tick-mark" />
      </g>;
    })}
    {control(leftStep, leftStep > 0 ? labels.next : labels.previous, ARC_TO, 1)}
    {control(-leftStep, leftStep > 0 ? labels.previous : labels.next, ARC_FROM, -1)}
    {far(angle) ? null : dot}
  </svg>;
}
