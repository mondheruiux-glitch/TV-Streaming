import qrcode from 'qrcode-generator';
import { useMemo } from 'react';
import css from './QrCode.module.css';

const EDGE = 4; // empty squares around the code, required by the standard

/** A code that a phone's camera opens. Size in rem. */
export function QrCode({ url, label, size }: { url: string; label: string; size: number }) {
  const { count, path } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y += 1) for (let x = 0; x < n; x += 1) if (qr.isDark(y, x)) d += `M${x + EDGE} ${y + EDGE}h1v1h-1z`;
    return { count: n + EDGE * 2, path: d };
  }, [url]);
  return (
    <svg className={css.code} style={{ width: `${size}rem`, height: `${size}rem` }} viewBox={`0 0 ${count} ${count}`} shapeRendering="crispEdges" role="img" aria-label={label} data-qr={url}>
      <path d={path} fill="#000" />
    </svg>
  );
}
