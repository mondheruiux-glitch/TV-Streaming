/** Direction to Makkah on a dial with north at the top. A TV has no compass, so the dial does not turn. */
export function Qibla({ className, bearing }: { className?: string; bearing: number }) {
  return (
    <svg className={className} viewBox="0 0 240 240" aria-hidden="true">
      <circle cx="120" cy="120" r="117" fill="#10131c" fillOpacity="0.86" stroke="#fff" strokeOpacity="0.35" strokeWidth="2" />
      {Array.from({ length: 36 }, (_, i) => (
        <path key={i} d={`M120 9V${i % 9 ? 16 : 22}`} stroke="#fff" strokeOpacity={i % 9 ? 0.4 : 0.95} strokeWidth="2" transform={`rotate(${i * 10} 120 120)`} />
      ))}
      {[['N', 120, 50], ['E', 194, 129], ['S', 120, 208], ['W', 46, 129]].map(([c, x, y]) => (
        <text key={c} x={x} y={y} textAnchor="middle" fill="#fff" fillOpacity={c === 'N' ? 1 : 0.75} fontSize="24" fontWeight="600">{c}</text>
      ))}
      <g transform={`rotate(${bearing} 120 120)`}>
        <path d="M120 120V54" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <rect x="106" y="26" width="28" height="28" rx="3" fill="#000" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.5" />
        <path d="M106 35H134" stroke="var(--brand)" strokeWidth="4" />
      </g>
      <circle cx="120" cy="120" r="7" fill="#fff" />
    </svg>
  );
}
