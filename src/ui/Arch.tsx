// The arch drawn from the Islam Channel logo (logo.png, left 359 px).
const ARCH = 'M20.5 452.5 V185 C20.5 100 80 40 180 18 C280 40 338.5 100 338.5 185 V452.5 Z';

export function Arch({ className, stroke, strokeWidth }: { className?: string; stroke: string; strokeWidth: number }) {
  return (
    <svg className={className} viewBox="0 0 359 473" aria-hidden="true">
      <path d={ARCH} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
    </svg>
  );
}
