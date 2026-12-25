import { PRAYER_ORDER, type PrayerName } from '../core/prayer-engine';

// start, middle, end of the travelled line, and the orb: the website's colours.
const COLOURS: Record<PrayerName, [string, string, string, string]> = {
  Fajr: ['#818cf8', '#f9a8d4', '#fde68a', '#fde68a'],
  Sunrise: ['#7dd3fc', '#fef08a', '#ffffff', '#fef08a'],
  Dhuhr: ['#bae6fd', '#fde047', '#ffffff', '#fde68a'],
  Asr: ['#fde68a', '#fbbf24', '#fb923c', '#fbbf24'],
  Maghrib: ['#fb923c', '#f472b6', '#c4b5fd', '#fdba74'],
  Isha: ['#6366f1', '#a5b4fc', '#f8fafc', '#e0e7ff'],
};

const pt = (t: number) => ({ x: 20 + 620 * t, y: (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * -90 + t * t * 150 });
const line = (to: number) => Array.from({ length: 41 }, (_, i) => pt((to * i) / 40)).map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');

/** The day from Fajr to Isha as a curve: a dot for each time, and where we are now. */
export function SunPath({ className, phase, progress, passed }: { className?: string; phase: PrayerName; progress: number; passed: number }) {
  const [start, mid, end, orb] = COLOURS[phase];
  const now = pt(progress);
  return (
    <svg className={className} viewBox="0 0 660 172" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sun-line"><stop offset="0" stopColor={start} /><stop offset="0.5" stopColor={mid} /><stop offset="1" stopColor={end} /></linearGradient>
        <linearGradient id="sun-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mid} stopOpacity="0.28" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
      </defs>
      <path d={`${line(progress)}L${now.x} 150L20 150Z`} fill="url(#sun-area)" />
      <path d="M20 150H640" stroke="#fff" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d={line(1)} stroke="#fff" strokeOpacity="0.45" strokeWidth="2.5" strokeDasharray="1.5 9" strokeLinecap="round" />
      <path d={line(progress)} stroke="url(#sun-line)" strokeWidth="4" strokeLinecap="round" />
      {PRAYER_ORDER.map((name, i) => {
        const p = pt(i / 5);
        return <circle key={name} cx={p.x} cy={p.y} r="5" fill="#fff" fillOpacity={i < passed ? 1 : 0.55} />;
      })}
      <circle cx={now.x} cy={now.y} r="16" fill={orb} fillOpacity="0.3" />
      <circle cx={now.x} cy={now.y} r="9" fill={orb} stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
