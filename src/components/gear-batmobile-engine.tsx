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
      <g className="gear-batmobile-tacho-hand" style={{ transform: `rotate(${angle}deg)` }}><line x1="50" y1="58" x2="50" y2="20" className="gear-batmobile-tacho-needle" /></g>
      <circle cx="50" cy="55" r="3" />
      <text x="50" y="76">{label}</text>
    </svg>
  );
}

