import { useCallback, useEffect, useRef } from 'react';

export const CRANK_MS = 1400;
export const IDLE_RPM = 0.12;
export const REV_SECONDS = 2.4;

// Original AAC excerpt runs from 16.4 to 36.5 s of the source film clip (offsets below are into the excerpt).
// Ignition and each throttle press start at source 17.35 s, on the sharp engine attack, so it sounds at once; the
// roar follows at 18.1 s and runs to 19.6 s, before the score swells. Idle loops source 33.0–36.5 s, a steady
// stretch with no score (the earlier 22.2–25.2 s idle carried a rising music tone). Throttle loops 27.2–30.2 s.
const RECORDING = `${import.meta.env.BASE_URL}media/gear-archive/batmobile/engine-recording.m4a`;
const CRANK = { offset: .95, duration: 2.25 };
const IDLE = { offset: 16.6, duration: 3.5 };
const REV = { offset: 10.8, duration: 3 };
// When the engine catches, the ignition roar keeps sounding while the idle loop rises underneath it.
const CATCH_HANDOVER = .8;
type Voice = { source: AudioBufferSourceNode; gain: GainNode };
type Session = {
  audio: AudioContext; master: GainNode; abort: AbortController;
  buffer: AudioBuffer | null; loading: Promise<AudioBuffer | null> | null;
  mode: 'off' | 'crank' | 'running'; version: number; rpm: number; throttle: boolean;
  voices: Set<Voice>; crank: Voice | null; idle: Voice | null; rev: Voice | null; revAttack: Voice | null;
};

// Overlap the original tail and head for a continuous loop, keeping both channels and playback speed.
function loopBuffer(audio: AudioContext, recording: AudioBuffer, segment: { offset: number; duration: number }) {
  const rate = recording.sampleRate, start = Math.round(segment.offset * rate);
  const length = Math.round(segment.duration * rate), overlap = Math.round(.12 * rate);
  const loop = audio.createBuffer(recording.numberOfChannels, length - overlap, rate);
  for (let channel = 0; channel < recording.numberOfChannels; channel++) {
    const source = recording.getChannelData(channel), data = loop.getChannelData(channel);
    data.set(source.subarray(start, start + data.length));
    for (let i = 0; i < overlap; i++) {
      const mix = .5 - .5 * Math.cos(Math.PI * i / (overlap - 1));
      data[i] = source[start + data.length + i] * (1 - mix) + data[i] * mix;
    }
  }
  return loop;
}

function loadRecording(session: Session) {
  if (session.buffer) return Promise.resolve(session.buffer);
  if (!session.loading) {
    session.loading = fetch(RECORDING, { signal: session.abort.signal })
      .then(response => {
        if (!response.ok) throw new Error('Engine audio unavailable');
        return response.arrayBuffer();
      })
      .then(data => session.audio.decodeAudioData(data))
      .then(buffer => { session.buffer = buffer; return buffer; })
      .catch(() => { session.loading = null; return null; });
  }
  return session.loading;
}

function play(session: Session, buffer: AudioBuffer, loop: boolean, offset = 0, duration?: number) {
  const source = session.audio.createBufferSource(), gain = session.audio.createGain();
  source.buffer = buffer; source.loop = loop; gain.gain.value = 0;
  source.connect(gain).connect(session.master);
  const voice = { source, gain };
  session.voices.add(voice);
  source.onended = () => {
    source.disconnect(); gain.disconnect(); session.voices.delete(voice);
    if (session.crank === voice) session.crank = null;
    if (session.revAttack === voice) session.revAttack = null;
  };
  source.start(0, offset, duration);
  return voice;
}

function fadeOut(session: Session, voice: Voice, seconds: number) {
  const t = session.audio.currentTime;
  voice.gain.gain.cancelScheduledValues(t);
  voice.gain.gain.setTargetAtTime(0, t, seconds / 4);
  voice.source.stop(t + seconds);
}

// Play the original 17 s attack from its beginning on each pedal press, independent of the running loops.
function startRevAttack(session: Session) {
  if (!session.buffer) return;
  if (session.revAttack) fadeOut(session, session.revAttack, .06);
  session.revAttack = play(session, session.buffer, false, CRANK.offset, CRANK.duration);
  session.revAttack.gain.gain.linearRampToValueAtTime(.65, session.audio.currentTime + .025);
}

function setLevels(session: Session, tau = .08) {
  const p = Math.max(0, Math.min(1, (session.rpm - IDLE_RPM) / (1 - IDLE_RPM)));
  const t = session.audio.currentTime;
  session.idle?.gain.gain.setTargetAtTime(.7 * Math.cos(p * Math.PI / 2), t, tau);
  session.rev?.gain.gain.setTargetAtTime(.65 * Math.sin(p * Math.PI / 2), t, tau);
}

export function useBatmobileAudio() {
  const current = useRef<Session | null>(null);
  const getSession = useCallback(() => {
    if (!current.current) {
      const audio = new AudioContext({ sampleRate: 44100 }), master = audio.createGain();
      master.connect(audio.destination);
      current.current = {
        audio, master, abort: new AbortController(), buffer: null, loading: null,
        mode: 'off', version: 0, rpm: IDLE_RPM, throttle: false, voices: new Set(), crank: null, idle: null, rev: null, revAttack: null,
      };
    }
    const session = current.current;
    void session.audio.resume().catch(() => {});
    return session;
  }, []);
  const prepare = useCallback(() => { void loadRecording(getSession()); }, [getSession]);
  const stop = useCallback(() => {
    const session = current.current;
    if (!session) return;
    session.mode = 'off'; session.version++; session.throttle = false;
    for (const voice of session.voices) fadeOut(session, voice, .08);
    session.crank = session.idle = session.rev = session.revAttack = null;
  }, []);
  const setMuted = useCallback((muted: boolean) => {
    const session = current.current;
    if (session) session.master.gain.setTargetAtTime(muted ? 0 : .85, session.audio.currentTime, .02);
  }, []);
  const startCrank = useCallback((muted: boolean) => {
    stop();
    const session = getSession();
    setMuted(muted);
    session.mode = 'crank';
    const version = ++session.version, begun = session.audio.currentTime;
    void loadRecording(session).then(buffer => {
      if (!buffer || session.version !== version || session.mode !== 'crank') return;
      const elapsed = session.audio.currentTime - begun;
      if (elapsed >= CRANK_MS / 1000) return;
      session.crank = play(session, buffer, false, CRANK.offset + elapsed, CRANK.duration - elapsed);
      session.crank.gain.gain.linearRampToValueAtTime(.7, session.audio.currentTime + .04);
    });
  }, [getSession, setMuted, stop]);
  const endCrank = useCallback((caught: boolean) => {
    const session = current.current;
    if (!session || session.mode !== 'crank') return;
    session.mode = 'off'; session.version++;
    if (session.crank) fadeOut(session, session.crank, caught ? CATCH_HANDOVER : .08);
    session.crank = null;
  }, []);
  // fadeIn: how quickly the loops come up; the catch hands over slowly from the ignition roar.
  const start = useCallback((muted: boolean, fadeIn = .08) => {
    const session = getSession();
    setMuted(muted);
    if (session.mode === 'running' && session.idle) return;
    session.mode = 'running'; session.rpm = IDLE_RPM;
    const version = ++session.version;
    void loadRecording(session).then(buffer => {
      if (!buffer || session.version !== version || session.mode !== 'running') return;
      session.idle = play(session, loopBuffer(session.audio, buffer, IDLE), true);
      session.rev = play(session, loopBuffer(session.audio, buffer, REV), true);
      setLevels(session, fadeIn);
      if (session.throttle) startRevAttack(session);
    });
  }, [getSession, setMuted]);
  const setThrottle = useCallback((held: boolean) => {
    const session = current.current;
    if (!session || session.mode !== 'running') return;
    session.throttle = held;
    if (held) startRevAttack(session);
    else if (session.revAttack) { fadeOut(session, session.revAttack, .12); session.revAttack = null; }
  }, []);
  const setRpm = useCallback((rpm: number) => {
    const session = current.current;
    if (session) { session.rpm = rpm; setLevels(session); }
  }, []);
  useEffect(() => () => {
    const session = current.current;
    if (!session) return;
    stop(); session.abort.abort();
    for (const voice of session.voices) { voice.source.stop(); voice.source.disconnect(); voice.gain.disconnect(); }
    void session.audio.close(); current.current = null;
  }, [stop]);
  return { prepare, startCrank, endCrank, start, setThrottle, setRpm, setMuted, stop };
}
