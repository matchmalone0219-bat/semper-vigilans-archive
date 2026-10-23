// The four entry buttons under the homepage hero (10-23). Each has a short cue taken from what its page holds,
// played once in turn as the page opens and again on hover or keyboard focus; only the rataalada cursor keeps going:
// - the roster: the button is a drawer front; a kraft file (number, name, paper-clipped photo) is pulled up from
//   behind its top edge and let back down until only its tab shows, and the folder icon opens; each hover pulls
//   another person's file;
// - the Batcave: a yellow headlight beam sweeps from left to right, as when the bike rides into the cave, lighting
//   the label and the emblem as it passes; on hover, after the beam, dark bats fly up from the lower right and out
//   to the left, passing in front of the label;
// - the map: seen from above, a faint street grid comes up and a small Batmobile drives a patrol route through it,
//   a red tail-light trail behind, into the crosshair, which locks on; each hover drives another route;
// - rataalada: the word types itself out behind a block cursor, then a blinking <?> stays.
// The cues run in CSS (home-entries.css), so they play from the first paint without waiting for scripts; a script
// only restarts one on hover. Each link's accessible name is its plain label; the animated copies are hidden from
// assistive technology. With reduced motion the buttons show their final state.
import { useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Crosshair, Folder, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import "@/components/home-entries.css";

/** The film's bat emblem (the 2022 logo: angular wings, short ears), traced from the user's reference (10-23). */
function BatEmblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 33.6 9.93" className={className} aria-hidden="true" fill="currentColor">
      <path d="M16.8 9.93 15.67 9.93 11.8 7.27 6.97 6.93 6.13 5.17 5.2 4.7 1.73 3.67 0 4.1 0.1 3.55 2.2 2.47 5.53 1.13 9.25 0 9.45 1.8 12.2 4.5 12.85 4.63 15.3 6.17 15.45 5.17 16.13 3.8 16.3 5.35 16.8 5.55 17.3 5.35 17.47 3.8 18.15 5.17 18.3 6.17 20.75 4.63 21.4 4.5 24.15 1.8 24.35 0 28.07 1.13 31.4 2.47 33.5 3.55 33.6 4.1 31.87 3.67 28.4 4.7 27.47 5.17 26.63 6.93 21.8 7.27 17.93 9.93Z" />
    </svg>
  );
}

/** One bat of the hover flock: raised wings, ears, body; the svg flaps it. */
const FLAP_PATH = "M12 5.2c-.5 0-.8-.9-.9-1.3l-.3 1.2C9.3 3.6 6 1.3 1 1c2.6 1.4 3.6 3.6 3.8 6 .9-.8 2.4-.8 3.2.1.4-.6 1.2-.9 1.9-.6.4.8.9 3.3 2.1 3.3s1.7-2.5 2.1-3.3c.7-.3 1.5 0 1.9.6.8-.9 2.3-.9 3.2-.1.2-2.4 1.2-4.6 3.8-6-5 .3-8.3 2.6-9.8 4.1l-.3-1.2c-.1.4-.4 1.3-.9 1.3Z";
// Each bat flies in from below the right edge and out past the left: where it leaves (top, %), size (px), flight
// time and delay after the pointer arrives (s, so the beam goes first), how far below it starts (px), wingbeat (s).
// Larger ones are nearer: faster, flapping slower.
const FLOCK = [
  [6, 40, 0.95, 0.45, 46, 0.16], [40, 28, 1.2, 0.55, 34, 0.12], [-4, 32, 1.05, 0.68, 40, 0.14],
  [52, 24, 1.3, 0.78, 28, 0.11], [18, 36, 1.0, 0.9, 52, 0.15], [60, 30, 1.15, 1.0, 30, 0.13],
] as const;

// Patrol routes, in the patrol layer's own box (300 x 56; the crosshair's centre is at 240, 28), corners rounded.
// The layer is pinned to the crosshair, so every route ends on it whatever the button's width.
const ROUTES = [
  "M50 12H136Q140 12 140 16V42Q140 46 144 46H236Q240 46 240 42V28",
  "M50 46H116Q120 46 120 42V16Q120 12 124 12H176Q180 12 180 16V42Q180 46 184 46H236Q240 46 240 42V28",
  "M160 -10V8Q160 12 164 12H236Q240 12 240 16V28",
];
// The streets the routes run on, and a few more. Only about x 90-300 shows inside the button.
const STREETS = "M0 12H300M0 46H300M100 0V56M120 0V56M140 0V56M160 0V56M180 0V56M210 0V56M270 0V56";

/** Send the flock across again (hover / focus), letting a flight in progress finish first. */
function release(el: HTMLElement | null) {
  if (!el || el.dataset.flying) return;
  el.dataset.flying = "1";
  el.removeAttribute("data-bats");
  void el.offsetWidth;
  el.setAttribute("data-bats", "");
  window.setTimeout(() => { delete el.dataset.flying; }, 2400);
}

/** Restart a cue: drop it, let the browser notice, put it back (and without the entrance delay). */
function replay(el: HTMLElement | null) {
  if (!el) return;
  el.removeAttribute("data-cue");
  void el.offsetWidth;
  el.style.setProperty("--hk-start", "0s");
  el.setAttribute("data-cue", "");
}

// Files pulled from the drawer, one per hover, in this order: roster number, names, portrait (10-23; values from
// src/lib/people.ts, kept here so the homepage does not load the whole roster).
const FILES = [
  { id: "edward", no: "SV-PE-024", zh: "爱德华·纳什顿", en: "Edward Nashton", photo: "/media/portraits/edward.jpg" },
  { id: "bruce", no: "SV-PE-003", zh: "布鲁斯·韦恩", en: "Bruce Wayne", photo: "/media/portraits/bruce.jpg" },
  { id: "oz", no: "SV-PE-021", zh: "奥兹·科布", en: "Oz Cobb", photo: "/media/portraits/oz.jpg" },
  { id: "selina", no: "SV-PE-017", zh: "瑟琳娜·凯尔", en: "Selina Kyle", photo: "/media/portraits/selina.jpg" },
  { id: "gordon", no: "SV-PE-007", zh: "吉姆·戈登", en: "Jim Gordon", photo: "/media/portraits/gordon.jpg" },
  { id: "carmine", no: "SV-PE-016", zh: "卡尔迈恩·法尔科内", en: "Carmine Falcone", photo: "/media/portraits/carmine.jpg" },
  { id: "alfred", no: "SV-PE-004", zh: "阿尔弗雷德", en: "Alfred Pennyworth", photo: "/media/portraits/alfred.jpg" },
];

// Keystrokes (ms) a little uneven, as typed by hand; a pause, then the <?>.
const KEYS = [..."rataalada"].map((ch, i) => ({ ch, at: [0, 85, 150, 245, 310, 400, 455, 550, 620][i] }));
const MARK = [..."<?>"].map((ch, i) => ({ ch, at: 940 + i * 95 }));
const STROKES = [...KEYS, ...MARK];

export function HomeEntries({ isZh, peopleLabel, caveLabel }: { isZh: boolean; peopleLabel: string; caveLabel: string }) {
  const refs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [route, setRoute] = useState(0);
  const patrol = () => { setRoute((r) => (r + 1) % ROUTES.length); replay(refs.current[2]); };
  const [fileIndex, setFileIndex] = useState(0);
  const file = FILES[fileIndex]!;
  const pull = () => { setFileIndex((i) => (i + 1) % FILES.length); replay(refs.current[0]); };
  const entry = (index: number) => ({
    ref: (el: HTMLAnchorElement | null) => { refs.current[index] = el; },
    "data-cue": "",
    style: { "--hk-start": `${0.9 + index * 0.35}s` } as CSSProperties,
    onMouseEnter: () => replay(refs.current[index]),
    onFocus: () => replay(refs.current[index]),
  });
  const key = ({ ch, at }: { ch: string; at: number }, i: number) => {
    const next = STROKES[i + 1]?.at ?? at;
    return <span key={i} className="hk-key" style={{ "--hk-at": `${at}ms`, "--hk-hold": `${next - at}ms` } as CSSProperties}>{ch}</span>;
  };
  return (
    <div className="hk-entries mt-12 grid max-w-[26.75rem] grid-cols-2 gap-3 [&>a]:gap-1 [&>a]:px-1.5 [&>a]:text-xs [&>a]:tracking-normal [&>a]:whitespace-nowrap sm:[&>a]:gap-2 sm:[&>a]:px-6 sm:[&>a]:text-sm sm:[&>a]:tracking-widest lg:w-fit lg:max-w-none lg:grid-cols-[repeat(4,13rem)]">
      <Button asChild variant="ghost" size="lg"
        className="hk-file h-14 w-full bg-bg/90 text-[#e2d9c3] shadow-[0_0_0_1px_#e2d9c366] hover:bg-[#e2d9c3]/10 hover:shadow-[0_0_0_1px_#e2d9c399]">
        <Link to="/people" aria-label={peopleLabel} {...entry(0)} onMouseEnter={pull} onFocus={pull}>
          {/* The button is a drawer front; a kraft file is pulled up from behind its top edge, then let back down
              until only its tab shows. */}
          <span className="hk-drawer" aria-hidden="true">
            <span key={file.id} className="hk-pull">
              <span className="hk-pull-tab"><span className="hk-pull-label"><span className="hk-pull-no">{file.no}</span>{isZh ? file.zh : file.en}</span></span>
              <span className="hk-pull-body">
                <span className="hk-pull-photo"><img src={file.photo} alt="" decoding="async" /></span>
                <svg className="hk-pull-clip" viewBox="0 0 24 70"><path d="M8 22V58a7 7 0 0 0 14 0V12a10 10 0 0 0-20 0v46" fill="none" stroke="#5a5f64" strokeWidth="3.4" strokeLinecap="round" /></svg>
                <span className="hk-pull-lines" />
              </span>
            </span>
          </span>
          {peopleLabel}
          <span className="hk-folder" aria-hidden="true">
            <Folder className="hk-folder-shut size-4" />
            <FolderOpen className="hk-folder-open size-4" />
          </span>
        </Link>
      </Button>
      <Button asChild variant="ghost" size="lg"
        className="hk-cave h-14 w-full bg-bg/90 text-[#a8bfcd] shadow-[0_0_0_1px_#a8bfcd66] hover:bg-[#a8bfcd]/10 hover:shadow-[0_0_0_1px_#a8bfcd99]">
        <Link to="/gear" hash="batcave" {...entry(1)}
          onMouseEnter={() => { replay(refs.current[1]); release(refs.current[1]); }}
          onFocus={() => { replay(refs.current[1]); release(refs.current[1]); }}>
          <span className="hk-cave-label">{caveLabel}</span>
          <BatEmblem className="hk-cave-emblem h-auto w-8 shrink-0" />
          <span className="hk-flock" aria-hidden="true">
            {FLOCK.map(([top, size, time, delay, rise, beat], i) => (
              <span key={i} className="hk-flier" style={{
                top: `${top}%`, width: size, "--hk-time": `${time}s`, "--hk-delay": `${delay}s`,
                "--hk-rise": `${rise}px`, "--hk-beat": `${beat}s`,
              } as CSSProperties}>
                <svg viewBox="0 0 24 11" fill="currentColor"><path d={FLAP_PATH} /></svg>
              </span>
            ))}
          </span>
        </Link>
      </Button>
      <Button asChild variant="ghost" size="lg"
        className="hk-map h-14 w-full bg-bg/90 text-[#c9b38b] shadow-[0_0_0_1px_#c9b38b66] hover:bg-[#c9b38b]/10 hover:shadow-[0_0_0_1px_#c9b38b99]">
        <Link to="/places" {...entry(2)} onMouseEnter={patrol} onFocus={patrol}>
          {isZh ? "夜巡哥谭" : "Patrol Gotham"}
          <span className="hk-target">
            <svg key={route} className="hk-patrol" viewBox="0 0 300 56" aria-hidden="true">
              <path className="hk-streets" d={STREETS} />
              <path className="hk-trail" d={ROUTES[route]} pathLength={1} />
              {/* The car from above, nose to +x: headlight throw, body, cabin, tail lights. */}
              <g className="hk-car" style={{ offsetPath: `path("${ROUTES[route]}")` }}>
                <path d="M4 -1.6 15 -5.5V5.5L4 1.6Z" fill="url(#hk-beam)" />
                <rect x="-4.5" y="-2.4" width="9" height="4.8" rx="1.4" fill="#ecdcb4" />
                <rect x="-1.5" y="-1.6" width="3.6" height="3.2" rx="0.8" fill="#2a2418" />
                <rect x="-4.6" y="-2.2" width="1" height="1.2" fill="#ff4a36" /><rect x="-4.6" y="1" width="1" height="1.2" fill="#ff4a36" />
              </g>
              <defs>
                <linearGradient id="hk-beam"><stop offset="0" stopColor="#ffe9a8" stopOpacity="0.9" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" /></linearGradient>
              </defs>
            </svg>
            <Crosshair className="hk-crosshair size-4" />
          </span>
        </Link>
      </Button>
      <Button asChild variant="phosphor" size="lg" className="hk-rata h-14 w-full">
        <Link to="/rataalada" aria-label="rataalada" {...entry(3)}>
          <span className="hk-typed" aria-hidden="true">
            {KEYS.map((k, i) => key(k, i))}
            <span className="hk-mark" style={{ "--hk-at": `${MARK[MARK.length - 1].at}ms` } as CSSProperties}>
              {MARK.map((k, i) => key(k, KEYS.length + i))}
            </span>
          </span>
        </Link>
      </Button>
    </div>
  );
}
