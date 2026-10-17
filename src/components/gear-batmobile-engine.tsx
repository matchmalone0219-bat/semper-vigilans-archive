import { useCallback, useEffect, useRef } from 'react';

// Engine sounds for the Batmobile cockpit, synthesised with Web Audio (no recordings shipped), and the 2D rev counter.

// Starter motor while the ignition button is held: a filtered noise "chug" whose rate climbs with
// the charge, over a low growl. Releasing early winds it down; completing ends on a short catch.
export const CRANK_MS = 1400;
export function useCrankSound() {
  const ctx = useRef<AudioContext | null>(null);
  const live = useRef<{ end: (caught: boolean) => void } | null>(null);
  const start = useCallback(() => {
    const audio = ctx.current ?? new AudioContext();
    ctx.current = audio;
    void audio.resume();
    const t = audio.currentTime, span = CRANK_MS / 1000;
    const noise = audio.createBufferSource();
    const buffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer; noise.loop = true;
    const band = audio.createBiquadFilter(); band.type = "bandpass"; band.frequency.value = 700; band.Q.value = 0.9;
    const chug = audio.createGain(); chug.gain.value = 0;
    const pulse = audio.createOscillator(); pulse.type = "square";
    pulse.frequency.setValueAtTime(5, t); pulse.frequency.linearRampToValueAtTime(13, t + span);
    const pulseDepth = audio.createGain(); pulseDepth.gain.value = 0.12;
    pulse.connect(pulseDepth).connect(chug.gain);
    const growl = audio.createOscillator(); growl.type = "sawtooth";
    growl.frequency.setValueAtTime(32, t); growl.frequency.linearRampToValueAtTime(48, t + span);
    const low = audio.createBiquadFilter(); low.type = "lowpass"; low.frequency.value = 260;
    const growlGain = audio.createGain(); growlGain.gain.setValueAtTime(0, t); growlGain.gain.linearRampToValueAtTime(0.1, t + span);
    const master = audio.createGain(); master.gain.setValueAtTime(0, t); master.gain.linearRampToValueAtTime(0.9, t + 0.12);
    noise.connect(band).connect(chug).connect(master);
    growl.connect(low).connect(growlGain).connect(master);
    master.connect(audio.destination);
    [noise, pulse, growl].forEach((node) => node.start(t));
    live.current = {
      end: (caught) => {
        const now = audio.currentTime;
        if (caught) {
          // The engine catches: a brief rising roar, then hand over to the clip's own sound.
          growl.frequency.cancelScheduledValues(now); growl.frequency.setValueAtTime(48, now); growl.frequency.linearRampToValueAtTime(95, now + 0.25);
          growlGain.gain.cancelScheduledValues(now); growlGain.gain.setValueAtTime(0.1, now); growlGain.gain.linearRampToValueAtTime(0.22, now + 0.12);
          low.frequency.linearRampToValueAtTime(900, now + 0.2);
          master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(0.9, now); master.gain.linearRampToValueAtTime(0, now + 0.55);
        } else {
          pulse.frequency.cancelScheduledValues(now); pulse.frequency.setValueAtTime(pulse.frequency.value, now); pulse.frequency.linearRampToValueAtTime(2, now + 0.3);
          master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now); master.gain.linearRampToValueAtTime(0, now + 0.3);
        }
        [noise, pulse, growl].forEach((node) => node.stop(now + 0.6));
      },
    };
  }, []);
  const end = useCallback((caught: boolean) => { live.current?.end(caught); live.current = null; }, []);
  useEffect(() => () => { live.current?.end(false); void ctx.current?.close(); }, []);
  return { start, end };
}

// Running engine inside the cabin: two detuned saws through a low-pass, all following the revs.
export function useEngineVoice() {
  const ctx = useRef<AudioContext | null>(null);
  const nodes = useRef<{ a: OscillatorNode; b: OscillatorNode; filter: BiquadFilterNode; gain: GainNode; mute: GainNode } | null>(null);
  const start = useCallback((muted: boolean) => {
    if (nodes.current) return;
    const audio = ctx.current ?? new AudioContext();
    ctx.current = audio; void audio.resume();
    const a = audio.createOscillator(); a.type = "sawtooth"; a.frequency.value = 40;
    const b = audio.createOscillator(); b.type = "sawtooth"; b.frequency.value = 61;
    const filter = audio.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 260;
    const gain = audio.createGain(); gain.gain.value = 0;
    const mute = audio.createGain(); mute.gain.value = muted ? 0 : 1;
    a.connect(filter); b.connect(filter); filter.connect(gain).connect(mute).connect(audio.destination);
    gain.gain.setTargetAtTime(0.08, audio.currentTime, 0.15);
    a.start(); b.start();
    nodes.current = { a, b, filter, gain, mute };
  }, []);
  const setRpm = useCallback((rpm: number) => {
    const n = nodes.current, audio = ctx.current;
    if (!n || !audio) return;
    const t = audio.currentTime;
    n.a.frequency.setTargetAtTime(40 + rpm * 125, t, 0.05);
    n.b.frequency.setTargetAtTime(61 + rpm * 190, t, 0.05);
    n.filter.frequency.setTargetAtTime(260 + rpm * 1900, t, 0.05);
    n.gain.gain.setTargetAtTime(0.08 + rpm * 0.1, t, 0.05);
  }, []);
  const setMuted = useCallback((muted: boolean) => {
    const n = nodes.current, audio = ctx.current;
    if (n && audio) n.mute.gain.setTargetAtTime(muted ? 0 : 1, audio.currentTime, 0.05);
  }, []);
  const stop = useCallback(() => {
    const n = nodes.current, audio = ctx.current;
    if (!n || !audio) return;
    n.gain.gain.cancelScheduledValues(audio.currentTime);
    n.gain.gain.setTargetAtTime(0, audio.currentTime, 0.12);
    n.a.stop(audio.currentTime + 0.6); n.b.stop(audio.currentTime + 0.6);
    nodes.current = null;
  }, []);
  useEffect(() => () => { nodes.current?.a.stop(); nodes.current?.b.stop(); void ctx.current?.close(); }, []);
  return { start, setRpm, setMuted, stop };
}

export const IDLE_RPM = 0.12;
export const REV_SECONDS = 2.4;

// Rev counter without numbers: the archive has no figures for it, so it only shows the sweep and the red line.
export function GearBatmobileTachometer({ rpm, lit, redline, label }: { rpm: number; lit: number; redline: boolean; label: string }) {
  const angle = -120 + rpm * 240;
  const arc = (from: number, to: number) => {
    const p = (a: number) => `${50 + 40 * Math.sin((a * Math.PI) / 180)} ${55 - 40 * Math.cos((a * Math.PI) / 180)}`;
    return `M${p(from)} A40 40 0 ${to - from > 180 ? 1 : 0} 1 ${p(to)}`;
  };
  return (
    <svg className="gear-batmobile-tacho" viewBox="0 0 100 80" data-lit={lit > 0} data-redline={redline} aria-hidden="true" style={{ opacity: 0.25 + lit * 0.75 }}>
      <path d={arc(-120, 84)} className="gear-batmobile-tacho-track" />
      <path d={arc(84, 120)} className="gear-batmobile-tacho-red" />
      {Array.from({ length: 9 }, (_, i) => {
        const a = ((-120 + i * 30) * Math.PI) / 180;
        return <line key={i} x1={50 + 34 * Math.sin(a)} y1={55 - 34 * Math.cos(a)} x2={50 + 39 * Math.sin(a)} y2={55 - 39 * Math.cos(a)} />;
      })}
      <g transform={`rotate(${angle} 50 55)`}><line x1="50" y1="58" x2="50" y2="20" className="gear-batmobile-tacho-needle" /></g>
      <circle cx="50" cy="55" r="3" />
      <text x="50" y="76">{label}</text>
    </svg>
  );
}

