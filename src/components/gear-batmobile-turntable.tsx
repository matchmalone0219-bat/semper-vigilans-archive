import { lazy, Suspense, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from 'react';
import { Check, ChevronDown, Crosshair, Expand, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { BATMOBILE_COPY as COPY, BATMOBILE_PARTS, BATMOBILE_MEDIA, BATMOBILE_REGIONS, BATMOBILE_VIEWS, type BatmobilePartId } from '@/lib/gear-batmobile-data';
import { GearBatmobileTachometer } from './gear-batmobile-engine';
import type { CockpitMotion } from '@/lib/gear-batmobile-motion';
import { CRANK_MS, IDLE_RPM, REV_SECONDS, useBatmobileAudio } from '@/lib/gear-batmobile-audio';
import { GearStageBackdrop, GearStageBar, GearStageFooter } from './gear-stage-frame';
import { GearOrbitRing } from './gear-orbit-ring';
import './gear-batmobile.css';

const Cockpit = lazy(() => import('./gear-batmobile-cockpit'));
// The engine teardown loads only when someone opens it from the rear engine's card.
const EngineTeardown = lazy(() => import('./gear-batmobile-v8'));
// Lens centres projected from the native assembly into each forward-facing view.
const HEADLIGHTS: Partial<Record<string, [number, number][]>> = {
  'front': [[34.54, 63.68], [65.46, 63.68]],
  'front-left': [[16.07, 54.25], [32.97, 59.87]],
  'front-right': [[67.03, 59.87], [83.93, 54.25]],
};
// X-ray shows what the bodywork hides; the bodywork itself is selected outside it.
const INSIDE_PARTS: BatmobilePartId[] = ['frame', 'cage', 'engine', 'cockpit', 'wheels'];
// The floor under the car in render pixels (side views span x 145–1455, wheels touch near y 716–807); views are
// 45° apart, front first, turning so the nose swings to screen left.
const ORBIT = { cx: 800, cy: 748, rx: 660, ry: 74 };
const ORBIT_HEADINGS = BATMOBILE_VIEWS.map((_, index) => index * 45);
const LENS_RADIUS = 190;

export function GearBatmobileTurntable({ onBack, onDossier, dialogOpen, focusPart, recordNumber }: {
  onBack: () => void; onDossier: (part?: BatmobilePartId) => void; dialogOpen: boolean; focusPart?: string;
  recordNumber?: (part: BatmobilePartId) => string | undefined;
}) {
  const { locale } = useI18n();
  const clipId = `${useId().replace(/:/g, '')}-batmobile`;
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const partPicker = useRef<HTMLDetailsElement>(null);
  const engineVideo = useRef<HTMLVideoElement>(null);
  const engineVideoDialog = useRef<HTMLDialogElement>(null);
  const drag = useRef<{ x: number; y: number; view: number; horizontal: boolean } | null>(null);
  const dragged = useRef(false);
  const [viewIndex, setViewIndex] = useState(1);
  const [selected, setSelected] = useState<BatmobilePartId | null>(null);
  const [inside, setInside] = useState(false);
  const [boarding, setBoarding] = useState(false);
  const [teardown, setTeardown] = useState(false);
  // X-ray: a lens follows the pointer while X is held, or the whole view switches over.
  const [xray, setXray] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [holdingX, setHoldingX] = useState(false);
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);
  const [xrayHover, setXrayHover] = useState<BatmobilePartId | null>(null);
  const xraySvg = useRef<SVGSVGElement>(null);
  // Engine: hold to crank inside the cabin, then hold the throttle to the red line; releasing there plays the clip.
  const [engineOn, setEngineOn] = useState(false);
  const [lit, setLit] = useState(0);
  const [rpm, setRpm] = useState(0);
  const [redline, setRedline] = useState(false);
  const [charge, setCharge] = useState(0);
  const [muted, setMuted] = useState(false);
  const [jolt, setJolt] = useState(0);
  const [motion, setMotion] = useState<CockpitMotion>({ phase: 'off', since: 0 });
  const bootFrame = useRef(0);
  const chargeFrame = useRef(0), throttleFrame = useRef(0), throttleHeld = useRef(false), rpmRef = useRef(0);
  const driveClip = useRef(false);
  const voice = useBatmobileAudio();
  const [imageFailed, setImageFailed] = useState(false);
  const [engineVideoError, setEngineVideoError] = useState(false);
  const view = BATMOBILE_VIEWS[viewIndex];
  const shapes = BATMOBILE_REGIONS[view.id];
  const part = BATMOBILE_PARTS.find(item => item.id === selected);
  const selectedShape = selected && !imageFailed ? shapes[selected] : undefined;
  // Only parts that occupy a small share of the frame zoom in; body, wheels and frame stay whole.
  const focus = selectedShape && selectedShape.bounds[2] < 700 && selectedShape.bounds[3] < 450 ? selectedShape.focus : undefined;
  function changeView(next: number) {
    const index = ((next % BATMOBILE_VIEWS.length) + BATMOBILE_VIEWS.length) % BATMOBILE_VIEWS.length;
    setViewIndex(index); setImageFailed(false);
    if (selected && !BATMOBILE_REGIONS[BATMOBILE_VIEWS[index].id][selected]) setSelected(null);
  }
  function cancelSelection() {
    const previous = selected; setSelected(null);
    requestAnimationFrame(() => (stage.current?.querySelector<SVGElement>(`[data-batmobile-part="${previous}"]`) ?? stage.current)?.focus({ preventScroll: true }));
  }
  // Boarding starts from the cockpit part's card (10-18): the cockpit stays outlined while the camera pushes in,
  // and focus lands on Step out in the stage bar, the one way back.
  function enterCockpit() {
    if (boarding) return;
    voice.prepare();
    const enter = () => {
      setSelected(null); setBoarding(false); setInside(true); focusStepOut.current = true;
      if (engineOn) {
        setMotion({ phase: 'idle', since: performance.now() });
        voice.start(muted); voice.setRpm(IDLE_RPM);
      }
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { enter(); return; }
    setBoarding(true); window.setTimeout(enter, 480);
  }
  function stepOut() {
    releaseThrottle(false); cancelCrank(); voice.stop();
    cancelAnimationFrame(bootFrame.current); cancelAnimationFrame(throttleFrame.current);
    setMotion({ phase: engineOn ? 'idle' : 'off', since: performance.now() });
    if (engineOn) setLit(1);
    setInside(false); setRedline(false);
    if (engineOn) { rpmRef.current = IDLE_RPM; setRpm(IDLE_RPM); setJolt(j => j + 1); }
    requestAnimationFrame(() => stage.current?.focus({ preventScroll: true }));
  }
  // The engine teardown replaces the exterior; Back to the car returns to the engine still selected.
  function openTeardown() {
    setXray(false); setTeardown(true);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.gear-batmobile-step-out')?.focus({ preventScroll: true }));
  }
  function closeTeardown() {
    setTeardown(false);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.gear-batmobile-selection .gear-batmobile-board')?.focus({ preventScroll: true }));
  }
  function stopEngine() {
    cancelAnimationFrame(bootFrame.current); cancelAnimationFrame(throttleFrame.current);
    voice.stop(); setEngineOn(false); setLit(0); setRpm(0); rpmRef.current = 0; setRedline(false);
    setMotion({ phase: 'off', since: performance.now() });
  }
  function startCrank() {
    if (chargeFrame.current || engineOn) return;
    const begun = performance.now();
    setMotion({ phase: 'cranking', since: begun }); setLit(.15);
    voice.startCrank(muted);
    const tick = () => {
      const p = Math.min(1, (performance.now() - begun) / CRANK_MS);
      setCharge(p); setLit(.15 + .33 * Math.min(1, p * 5));
      if (p >= 1) { chargeFrame.current = 0; engineCaught(); return; }
      chargeFrame.current = requestAnimationFrame(tick);
    };
    chargeFrame.current = requestAnimationFrame(tick);
  }
  function cancelCrank() {
    if (!chargeFrame.current) return;
    cancelAnimationFrame(chargeFrame.current); chargeFrame.current = 0;
    voice.endCrank(false); setCharge(0); setLit(0);
    setMotion({ phase: 'off', since: performance.now() });
  }
  function engineCaught() {
    voice.endCrank(true); setCharge(0);
    setEngineOn(true); rpmRef.current = IDLE_RPM; setRpm(IDLE_RPM);
    voice.start(muted, .25);
    const begun = performance.now();
    setMotion({ phase: 'catching', since: begun });
    // Power rises once; the catch and its rebounds are carried by the camera and needles.
    const boot = () => {
      const age = performance.now() - begun, p = Math.min(1, age / 800);
      setLit(.48 + .52 * p * p * (3 - 2 * p));
      if (age < 1200) bootFrame.current = requestAnimationFrame(boot);
      else {
        bootFrame.current = 0;
        setMotion(previous => previous.phase === 'catching' ? { phase: 'idle', since: performance.now() } : previous);
      }
    };
    bootFrame.current = requestAnimationFrame(boot);
  }
  function pressThrottle() {
    if (throttleHeld.current || !engineOn) return;
    throttleHeld.current = true;
    setMotion({ phase: 'throttle', since: performance.now() });
    voice.setThrottle(true); runThrottle();
  }
  function runThrottle() {
    cancelAnimationFrame(throttleFrame.current);
    let last = performance.now();
    const tick = () => {
      // Real elapsed time, so the red line takes the same hold however slowly frames arrive.
      const now = performance.now(), dt = Math.min(.25, (now - last) / 1000); last = now;
      const next = throttleHeld.current ? Math.min(1, rpmRef.current + dt / REV_SECONDS) : Math.max(IDLE_RPM, rpmRef.current - dt * .9);
      rpmRef.current = next; setRpm(next); voice.setRpm(next);
      setRedline(next >= .98);
      if (throttleHeld.current || next > IDLE_RPM) throttleFrame.current = requestAnimationFrame(tick);
      else {
        throttleFrame.current = 0;
        setMotion(previous => previous.phase === 'coasting' ? { phase: 'idle', since: performance.now() } : previous);
      }
    };
    throttleFrame.current = requestAnimationFrame(tick);
  }
  function releaseThrottle(allowClip = true) {
    if (!throttleHeld.current) return;
    throttleHeld.current = false; voice.setThrottle(false);
    setMotion({ phase: 'coasting', since: performance.now() });
    // Released at the red line, still inside the press's user activation, so the clip may play with sound.
    if (allowClip && rpmRef.current >= .98) {
      cancelAnimationFrame(throttleFrame.current); voice.stop();
      driveClip.current = true; openEngineVideo();
      return;
    }
    runThrottle();
  }
  // The drive clip ends (or is closed): Bruce steps out and the car is left running.
  function finishDriveClip() {
    driveClip.current = false;
    stepOut();
  }
  function openEngineVideo() {
    const video = engineVideo.current, dialog = engineVideoDialog.current;
    if (!video || !dialog) return;
    setEngineVideoError(false);
    const clip = `${BATMOBILE_MEDIA}/engine-ignition-fade.mp4`;
    if (video.getAttribute('src') !== clip || video.error) video.src = clip;
    video.muted = muted;
    if (!dialog.open) dialog.showModal();
    void video.play().catch(error => {
      if (error.name === 'NotAllowedError' && driveClip.current) { video.muted = true; void video.play().catch(() => {}); return; }
      if (!['AbortError', 'NotAllowedError'].includes(error.name)) setEngineVideoError(true);
    });
  }
  function closeEngineVideo() {
    stopEngineVideo();
    engineVideoDialog.current?.close();
  }
  function stopEngineVideo() {
    const video = engineVideo.current;
    video?.pause();
    if (video) { video.currentTime = 0; video.muted = false; }
    setEngineVideoError(false);
    if (driveClip.current) finishDriveClip();
  }
  useEffect(() => {
    if (!driveClip.current && (selected !== 'engine' || inside || dialogOpen)) {
      engineVideoDialog.current?.close();
      engineVideo.current?.pause();
      if (engineVideo.current) engineVideo.current.currentTime = 0;
    }
  }, [selected, inside, dialogOpen]);
  useEffect(() => {
    const video = engineVideo.current;
    return () => { video?.pause(); video?.removeAttribute('src'); video?.load(); };
  }, []);
  useEffect(() => { root.current?.focus({ preventScroll: true }); }, []);
  // Once the cabin has rendered, Step out takes focus (the board button on the card is gone by then).
  const focusStepOut = useRef(false);
  useEffect(() => {
    if (!inside || !focusStepOut.current) return;
    focusStepOut.current = false;
    root.current?.querySelector<HTMLElement>('.gear-batmobile-step-out')?.focus({ preventScroll: true });
  }, [inside]);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 640px)');
    const update = () => setNarrow(query.matches);
    update(); query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const { setMuted: setAudioMuted } = voice;
  useEffect(() => { setAudioMuted(muted); }, [muted, setAudioMuted]);
  useEffect(() => {
    if (inside || dialogOpen) { setHoldingX(false); return; }
    const typing = (target: EventTarget | null) => target instanceof HTMLElement && target.closest('input, textarea, [contenteditable]');
    const down = (event: KeyboardEvent) => { if (event.key.toLowerCase() === 'x' && !event.repeat && !typing(event.target) && !event.metaKey && !event.ctrlKey) setHoldingX(true); };
    const up = (event: KeyboardEvent) => { if (event.key.toLowerCase() === 'x') setHoldingX(false); };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up); window.addEventListener('blur', () => setHoldingX(false));
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [inside, dialogOpen]);
  useEffect(() => () => { cancelAnimationFrame(chargeFrame.current); cancelAnimationFrame(throttleFrame.current); cancelAnimationFrame(bootFrame.current); }, []);
  // A part dossier opened from a link also selects that part, turning to a view where it shows.
  useEffect(() => {
    const id = BATMOBILE_PARTS.find(item => item.id === focusPart)?.id;
    if (!id) return;
    setSelected(id);
    setViewIndex(index => BATMOBILE_REGIONS[BATMOBILE_VIEWS[index].id][id] ? index : 1);
  }, [focusPart]);
  useEffect(() => {
    for (const offset of [-1, 1]) {
      const next = BATMOBILE_VIEWS[(viewIndex + offset + BATMOBILE_VIEWS.length) % BATMOBILE_VIEWS.length];
      const image = new Image(); image.src = next.color;
    }
  }, [viewIndex]);
  const lensOn = !imageFailed && !inside && (xray || (holdingX && Boolean(lens)));
  const orbit = {
    ...ORBIT, headings: ORBIT_HEADINGS, index: viewIndex, onTurn: changeView, names: BATMOBILE_VIEWS.map(item => item.name[locale]),
    labels: { group: locale === 'zh' ? '车辆视角' : 'Vehicle views', previous: locale === 'zh' ? '上一视角' : 'Previous view', next: locale === 'zh' ? '下一视角' : 'Next view' },
    hidden: Boolean(focus) || lensOn || boarding,
  };
  function toImage(clientX: number, clientY: number) {
    const box = xraySvg.current?.getBoundingClientRect();
    return box ? { x: (clientX - box.left) / box.width * 1600, y: (clientY - box.top) / box.height * 1000 } : null;
  }
  // Picking a part through the x-ray hands over to the normal selection: outline and dimmed colour view.
  function pickThroughXray(id: BatmobilePartId, clientX: number, clientY: number) {
    const p = toImage(clientX, clientY);
    if (!xray && !(lens && p && Math.hypot(p.x - lens.x, p.y - lens.y) < LENS_RADIUS)) return;
    setXray(false); setHoldingX(false); setSelected(id);
  }
  // Labels that would overlap are nudged apart vertically (phones draw them larger).
  const labels = INSIDE_PARTS.filter(id => shapes[id]).map(id => ({ id, x: shapes[id]!.focus[0] * 16, y: shapes[id]!.focus[1] * 10 })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < labels.length; i++) for (let j = 0; j < i; j++) {
    const gap = narrow ? 110 : 80, reach = narrow ? 640 : 340;
    if (Math.abs(labels[i].x - labels[j].x) < reach && labels[i].y - labels[j].y < gap) labels[i].y = labels[j].y + gap;
  }
  // Press-and-hold on pointer and on Space/Enter.
  const hold = (down: () => void, up: () => void) => ({
    onPointerDown: (event: ReactPointerEvent) => { event.preventDefault(); down(); },
    onPointerUp: up, onPointerLeave: up, onPointerCancel: up,
    onKeyDown: (event: ReactKeyboardEvent) => { if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) { event.preventDefault(); down(); } },
    onKeyUp: (event: ReactKeyboardEvent) => { if (event.key === ' ' || event.key === 'Enter') up(); },
  });
  return <section ref={root} className="gear-batmobile" tabIndex={-1} aria-label={COPY.title[locale]} data-view={view.id} data-mode={inside ? 'cockpit' : teardown ? 'engine' : 'exterior'}
    onKeyDown={event => {
      if (dialogOpen || engineVideoDialog.current?.open || event.key !== 'Escape') return;
      event.preventDefault(); event.stopPropagation();
      if (inside) stepOut();
      else if (teardown) closeTeardown();
      else if (selected) cancelSelection(); else onBack();
    }}>
    <dialog ref={engineVideoDialog} className="gear-batmobile-engine-video" aria-label={locale === 'zh' ? '蝙蝠车引擎启动' : 'Batmobile engine ignition'}
      onClose={stopEngineVideo} onCancel={event => { event.preventDefault(); event.stopPropagation(); closeEngineVideo(); }}
      onClick={event => { if (event.target === event.currentTarget) {
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeEngineVideo();
      } }}>
      <div className="gear-batmobile-engine-video-bar"><h3>{locale === 'zh' ? '引擎启动' : 'Engine ignition'}</h3>
        <button type="button" aria-label={locale === 'zh' ? '关闭视频' : 'Close video'} onClick={closeEngineVideo}><X size={18} aria-hidden="true" /></button>
      </div>
      <video ref={engineVideo} controls playsInline preload="none" onError={() => setEngineVideoError(true)}
        onEnded={() => { if (driveClip.current) engineVideoDialog.current?.close(); }} />
      {engineVideoError ? <p role="status">{locale === 'zh' ? '视频暂时无法播放，请关闭后重试。' : 'Video could not play. Close and try again.'}</p> : null}
    </dialog>
    <GearStageBackdrop />
    <GearStageBar onBack={onBack} title={COPY.title[locale]} subtitle={imageFailed ? COPY.reference[locale] : undefined}
      action={inside ? <button type="button" className="gear-batmobile-step-out" onClick={stepOut}>{COPY.exterior[locale]}</button>
        : teardown ? <button type="button" className="gear-batmobile-step-out" onClick={closeTeardown}>{COPY.backToCar[locale]}</button> : null} />
    <div hidden={inside || teardown}>
      <div ref={stage} key={`jolt-${jolt}`} className="gear-batmobile-stage" tabIndex={0} role="group" aria-label={`${view.name[locale]} · ${COPY.rotate[locale]}`}
        data-focused={Boolean(focus)} data-running={engineOn && !inside} data-boarding={boarding} data-xray={lensOn}
        style={{ '--board-x': `${shapes.cockpit?.focus[0] ?? 50}%`, '--board-y': `${shapes.cockpit?.focus[1] ?? 45}%` } as CSSProperties} onKeyDown={event => {
          if (['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) {
            event.preventDefault();
            if (event.key === 'Home') { setSelected(null); changeView(1); }
            else changeView(viewIndex + (event.key === 'ArrowRight' ? 1 : -1));
          }
        }}
        onPointerDown={event => { if (!event.isPrimary || event.button !== 0) return; dragged.current = false; drag.current = { x: event.clientX, y: event.clientY, view: viewIndex, horizontal: false }; }}
        onPointerMove={event => {
          if (holdingX || xray) setLens(toImage(event.clientX, event.clientY));
          const start = drag.current; if (!start || lensOn) return;
          const dx = event.clientX - start.x, dy = event.clientY - start.y;
          if (!start.horizontal && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { drag.current = null; return; }
          if (!start.horizontal) {
            if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
            start.horizontal = true; dragged.current = true; event.currentTarget.setPointerCapture(event.pointerId);
          }
          const steps = Math.trunc(dx / Math.max(44, event.currentTarget.clientWidth * .12));
          changeView(start.view - steps);
        }}
        onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }}
        onClickCapture={event => { if (dragged.current) { event.preventDefault(); event.stopPropagation(); dragged.current = false; } }}
        onClick={event => { if (selected && !(event.target as Element).closest('[data-batmobile-part]')) cancelSelection(); }}>
        <div className="gear-batmobile-pan" style={{ transform: focus ? `translate(${50-focus[0]}%, ${50-focus[1]}%)` : undefined }}>
          <div className="gear-batmobile-zoom" style={{ transformOrigin: focus ? `${focus[0]}% ${focus[1]}%` : undefined }}>
            {!imageFailed ? <GearOrbitRing layer="back" {...orbit} /> : null}
            <img src={imageFailed ? '/media/gear-archive/batmobile-a.jpg' : view.color} width={1600} height={1000} draggable={false}
              alt={`${COPY.title[locale]} · ${view.name[locale]}`} onError={() => { setImageFailed(true); setSelected(null); }} />
            {engineOn && !inside && !imageFailed ? <div className="gear-batmobile-running" aria-hidden="true">
              {(HEADLIGHTS[view.id] ?? []).map(([x, y], i) => <span key={i} className="gear-batmobile-headlight" style={{ left: `${x}%`, top: `${y}%` }} />)}
              {shapes.engine ? <svg viewBox="0 0 1600 1000" preserveAspectRatio="none"><defs><filter id={`${clipId}-heat`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14" /></filter></defs>
                <path className="gear-batmobile-heat" d={shapes.engine.path} filter={`url(#${clipId}-heat)`} /></svg> : null}
            </div> : null}
            {!imageFailed ? <svg viewBox="0 0 1600 1000" aria-label={locale === 'zh' ? '可见部位' : 'Visible parts'}>
              {/* The colour render shows throughout; a selected part keeps its outline while everything else dims. */}
              {selectedShape ? <path key={`${view.id}-${selected}`} className="gear-batmobile-scrim" d={`M0 0H1600V1000H0Z ${selectedShape.path}`} fillRule="evenodd" aria-hidden="true" /> : null}
              {BATMOBILE_PARTS.filter(item => shapes[item.id]).map(item => <path key={item.id} d={shapes[item.id]!.path} fillRule="evenodd" vectorEffect="non-scaling-stroke" role="button" tabIndex={0}
                data-batmobile-part={item.id} aria-label={item.name[locale]} aria-pressed={selected === item.id}
                onClick={() => setSelected(item.id)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); event.stopPropagation(); setSelected(item.id); } }} />)}
            </svg> : null}
            {!imageFailed ? <svg ref={xraySvg} className="gear-batmobile-xray" viewBox="0 0 1600 1000" aria-hidden={!lensOn}>
              <defs>
                <mask id={`${clipId}-lens`} maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1000">
                  {xray ? <rect width="1600" height="1000" fill={`url(#${clipId}-glow)`} /> : lens ? <circle cx={lens.x} cy={lens.y} r={LENS_RADIUS} fill="white" /> : null}
                </mask>
                {/* Full x-ray glows around the car and fades into the Batcave instead of covering the stage. */}
                <radialGradient id={`${clipId}-glow`} cx="0.5" cy="0.52" r="0.5">
                  <stop offset="0.5" stopColor="white" />
                  <stop offset="0.82" stopColor="#5a5a5a" />
                  <stop offset="1" stopColor="black" />
                </radialGradient>
                <pattern id={`${clipId}-scan`} width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#9fe7ff12" /></pattern>
              </defs>
              <g mask={`url(#${clipId}-lens)`} style={{ opacity: lensOn ? 1 : 0 }}>
                <rect width="1600" height="1000" fill="#04131c" />
                {/* The film is made from the clay render: it inverts into a cleaner negative than the dark paint. */}
                <image href={view.src} width="1600" height="1000" className="gear-batmobile-xray-film" />
                {shapes.body ? <path d={shapes.body.path} className="gear-batmobile-xray-shell" /> : null}
                {INSIDE_PARTS.map(id => shapes[id] ? <path key={id} d={shapes[id]!.path} fillRule="evenodd" className="gear-batmobile-xray-part"
                  data-hover={xrayHover === id} style={{ pointerEvents: lensOn ? 'auto' : 'none' }}
                  role={lensOn ? 'button' : undefined} tabIndex={lensOn ? 0 : -1}
                  aria-label={lensOn ? BATMOBILE_PARTS.find(item => item.id === id)!.name[locale] : undefined}
                  onPointerEnter={() => setXrayHover(id)} onPointerLeave={() => setXrayHover(null)}
                  onClick={event => { event.stopPropagation(); pickThroughXray(id, event.clientX, event.clientY); }}
                  onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); event.stopPropagation(); setXray(false); setSelected(id); } }} /> : null)}
                {labels.map(({ id, x, y }) => <g key={id} className="gear-batmobile-xray-label" transform={`translate(${x} ${y})`}>
                  <circle r="5" />
                  <text x="12" y="-6">{BATMOBILE_PARTS.find(item => item.id === id)!.name[locale]}</text>
                  {recordNumber?.(id) ? <text x="12" y="16" className="gear-batmobile-xray-code">{recordNumber(id)}</text> : null}
                </g>)}
                <rect width="1600" height="1000" fill={`url(#${clipId}-scan)`} pointerEvents="none" />
              </g>
              {!xray && holdingX && lens ? <circle cx={lens.x} cy={lens.y} r={LENS_RADIUS} className="gear-batmobile-xray-ring" /> : null}
            </svg> : null}
            {!imageFailed ? <GearOrbitRing layer="front" {...orbit} /> : null}
          </div>
        </div>
      </div>
      <div className="gear-batmobile-controls">
        {/* The orbit ring on the stage turns the car; the view name stays for screen readers only. */}
        <div className="gear-batmobile-views">
          <span className="sr-only" aria-live="polite">{view.name[locale]}</span>
          <button type="button" aria-label={locale === 'zh' ? '复位车辆' : 'Reset vehicle'} onClick={() => { setSelected(null); changeView(1); }}><Crosshair size={16} aria-hidden="true" /></button>
        </div>
        {!imageFailed ? <button type="button" className="gear-batmobile-xray-toggle" aria-pressed={xray} onClick={() => { setXray(v => !v); setSelected(null); }}>
          <span aria-hidden="true" />{COPY.xray[locale]}
        </button> : null}
        {engineOn && !inside ? <div className="gear-batmobile-engine-state">
          <span role="status"><i aria-hidden="true" />{COPY.running[locale]}</span>
          <button type="button" onClick={stopEngine}>{COPY.stop[locale]}</button>
        </div> : null}
        <details ref={partPicker} className="gear-batmobile-part-picker" hidden={imageFailed}
          onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false; }}
          onKeyDown={event => {
            if (event.key !== 'Escape' || !event.currentTarget.open) return;
            event.preventDefault(); event.stopPropagation(); event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus({ preventScroll: true });
          }}>
          <summary><span>{part ? part.name[locale] : locale === 'zh' ? '探索部位' : 'Explore parts'}</span><ChevronDown size={15} aria-hidden="true" /></summary>
          <div className="gear-batmobile-parts" role="group" aria-label={locale === 'zh' ? '车辆部位' : 'Vehicle parts'}>
            {BATMOBILE_PARTS.filter(item => shapes[item.id]).map(item => <button key={item.id} type="button" aria-pressed={selected === item.id}
              onMouseDown={event => event.preventDefault()}
              onClick={() => {
              setSelected(item.id);
              if (partPicker.current) { partPicker.current.open = false; partPicker.current.querySelector('summary')?.focus({ preventScroll: true }); }
            }}><span>{item.name[locale]}</span>{selected === item.id ? <Check size={14} aria-hidden="true" /> : null}</button>)}
          </div>
        </details>
      </div>
      {part ? <div className="gear-batmobile-selection" role="region" aria-label={part.name[locale]}>
        <div><h3>{part.name[locale]}</h3><p>{part.summary[locale]}</p></div>
        <button type="button" aria-label={locale === 'zh' ? '取消部位选择' : 'Clear part selection'} onClick={cancelSelection}><X size={16} aria-hidden="true" /></button>
        <div className="gear-batmobile-selection-actions">
          {part.id === 'cockpit'
            ? <button type="button" className="gear-batmobile-board" disabled={boarding} onClick={enterCockpit}>{COPY.enter[locale]}</button>
            : <>
              {part.id === 'engine' ? <button type="button" className="gear-batmobile-board" onClick={openTeardown}>{COPY.teardown[locale]}</button> : null}
              <button type="button" aria-haspopup="dialog" onClick={() => onDossier(part.id)}>{locale === 'zh' ? '查看档案' : 'View dossier'}<Expand size={13} aria-hidden="true" /></button>
            </>}
        </div>
      </div> : null}
    </div>
    {/* Mounted from the start, hidden, so the cabin model is loaded before anyone boards. */}
    <div hidden={!inside} className="gear-batmobile-interior" data-engine-phase={motion.phase}>
      <Suspense fallback={<p role="status">{COPY.loading[locale]}</p>}><Cockpit active={inside && !dialogOpen} engine={{ lit, rpm, motion }} /></Suspense>
      {inside ? <div className="gear-batmobile-cabin-hud">
        <button type="button" className="gear-batmobile-mute" aria-pressed={!muted} onClick={() => setMuted(m => !m)}>{(muted ? COPY.soundOff : COPY.soundOn)[locale]}</button>
        <GearBatmobileTachometer rpm={rpm} lit={lit} redline={redline} label={COPY.revs[locale]} />
        <div className="gear-batmobile-pedal">
          {!engineOn ? <button type="button" className="gear-batmobile-ignite" data-held={motion.phase === 'cranking'} style={{ '--charge': charge } as CSSProperties} {...hold(startCrank, cancelCrank)}>
            <span aria-hidden="true" />{COPY.ignite[locale]}
          </button> : <button type="button" className="gear-batmobile-throttle" data-held={motion.phase === 'throttle'} data-redline={redline} style={{ '--rpm': rpm } as CSSProperties} {...hold(pressThrottle, () => releaseThrottle())}
            aria-label={`${COPY.throttle[locale]} · ${COPY.throttleHint[locale]}`}>
            <span aria-hidden="true"><i /></span>{(redline ? COPY.release : COPY.throttle)[locale]}
          </button>}
          <p>{(!engineOn ? COPY.igniteHint : redline ? COPY.redlineHint : COPY.throttleHint)[locale]}</p>
        </div>
      </div> : null}
    </div>
    {teardown ? <div className="gear-batmobile-teardown">
      <Suspense fallback={<p role="status">{locale === 'zh' ? '正在载入引擎…' : 'Loading the engine…'}</p>}><EngineTeardown active={!dialogOpen} /></Suspense>
    </div> : null}
    <GearStageFooter hint={(inside ? COPY.head : teardown ? COPY.teardownHint : COPY.rotate)[locale]}>
      {/* While a part is selected its own card carries its action: the dossier, or boarding for the cockpit. */}
      <button type="button" className="gear-form-dossier" aria-haspopup="dialog" hidden={Boolean(part) && !inside && !teardown} onClick={() => onDossier(teardown ? 'engine' : undefined)}>{COPY.archive[locale]}</button>
    </GearStageFooter>
  </section>;
}
