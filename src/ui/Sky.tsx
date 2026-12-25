import type { PrayerName } from '../core/prayer-engine';
import css from './Sky.module.css';

// Colours and icons from the website's prayer page. Its blurred, moving light rays are left out: too heavy for older TVs.
const SKY: Record<PrayerName, { sky: string; glows: string; stars: number }> = {
  Fajr: {
    sky: 'linear-gradient(180deg, #091026 0%, #162447 36%, #2c3e6b 68%, #4b4668 88%, #1a1b33 100%)',
    glows: 'radial-gradient(ellipse 100% 48% at 50% 92%, rgba(251, 186, 120, 0.36) 0%, rgba(244, 152, 142, 0.16) 44%, transparent 74%), radial-gradient(ellipse 85% 42% at 56% 78%, rgba(244, 162, 158, 0.22) 0%, transparent 70%)',
    stars: 0.58,
  },
  Sunrise: {
    sky: 'linear-gradient(180deg, #2766ad 0%, #4b8fd1 38%, #6da8dc 70%, #376aa6 100%)',
    glows: 'radial-gradient(circle at 22% 8%, rgba(255, 248, 214, 0.58) 0%, rgba(253, 224, 140, 0.22) 42%, transparent 72%), radial-gradient(ellipse 80% 42% at 36% 18%, rgba(253, 200, 140, 0.3) 0%, transparent 70%)',
    stars: 0,
  },
  Dhuhr: {
    sky: 'linear-gradient(180deg, #1b5fb2 0%, #2f7bd0 36%, #3c8ad8 72%, #1d579e 100%)',
    glows: 'radial-gradient(circle at 20% 6%, rgba(255, 255, 255, 0.46) 0%, rgba(253, 230, 138, 0.16) 45%, transparent 74%), radial-gradient(ellipse 75% 44% at 62% 16%, rgba(186, 230, 253, 0.28) 0%, transparent 70%)',
    stars: 0,
  },
  Asr: {
    sky: 'linear-gradient(180deg, #2b4570 0%, #4b6187 36%, #6a6b88 72%, #343d5e 100%)',
    glows: 'radial-gradient(ellipse 85% 46% at 68% 22%, rgba(251, 191, 120, 0.36) 0%, transparent 70%), radial-gradient(ellipse 80% 42% at 32% 76%, rgba(245, 158, 100, 0.24) 0%, transparent 72%)',
    stars: 0,
  },
  Maghrib: {
    sky: 'linear-gradient(180deg, #171a3b 0%, #372852 36%, #673957 68%, #8f4c4c 88%, #261b33 100%)',
    glows: 'radial-gradient(ellipse 105% 50% at 50% 94%, rgba(245, 165, 65, 0.42) 0%, rgba(234, 88, 12, 0.16) 44%, transparent 74%), radial-gradient(ellipse 85% 44% at 44% 76%, rgba(225, 112, 148, 0.28) 0%, transparent 72%)',
    stars: 0.34,
  },
  Isha: {
    sky: 'linear-gradient(180deg, #050914 0%, #0d1630 38%, #162347 72%, #070b18 100%)',
    glows: 'radial-gradient(circle at 80% 14%, rgba(59, 130, 246, 0.26) 0%, rgba(30, 64, 175, 0.12) 44%, transparent 68%), radial-gradient(ellipse 88% 50% at 24% 26%, rgba(99, 102, 241, 0.2) 0%, transparent 72%)',
    stars: 0.85,
  },
};

// left %, top %, size, opacity
const STARS = [
  [6.5, 8.2, 1.5, 0.65],
  [11.4, 19.5, 1, 0.45],
  [15.8, 11.0, 2, 0.82],
  [21.2, 27.4, 1, 0.4],
  [26.7, 6.8, 1.5, 0.7],
  [31.5, 16.2, 1, 0.38],
  [36.9, 23.8, 1.5, 0.52],
  [42.1, 9.6, 1, 0.55],
  [47.4, 14.5, 2, 0.78],
  [53.2, 7.4, 1, 0.42],
  [58.6, 20.8, 1.5, 0.62],
  [63.4, 11.8, 1, 0.48],
  [68.9, 26.1, 1, 0.36],
  [73.5, 8.5, 1.5, 0.74],
  [79.2, 18.4, 1, 0.44],
  [84.8, 6.1, 2, 0.84],
  [89.6, 22.9, 1, 0.5],
  [94.1, 12.6, 1.5, 0.6],
  [9.2, 31.5, 1, 0.32],
  [29.1, 34.0, 1, 0.3],
  [51.0, 29.6, 1, 0.34],
  [75.8, 32.4, 1, 0.32],
];

/** The whole screen as the sky at this prayer. */
export function Sky({ phase }: { phase: PrayerName }) {
  const { sky, glows, stars } = SKY[phase];
  return (
    <div className={css.sky} style={{ background: sky }} aria-hidden="true">
      <div className={css.fill} style={{ background: glows }} />
      {stars > 0 && (
        <div className={css.stars} style={{ opacity: stars }}>
          {STARS.map(([left, top, size, opacity]) => (
            <span key={left} style={{ left: `${left}%`, top: `${top}%`, width: `${size * 0.125}rem`, height: `${size * 0.125}rem`, opacity }} />
          ))}
        </div>
      )}
      <div className={`${css.fill} ${css.shade}`} />
    </div>
  );
}

export function PrayerIcon({ phase, className }: { phase: PrayerName; className?: string }) {
  switch (phase) {
    case "Fajr":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M15.5 4.8A6.2 6.2 0 1 0 19.6 14.5A5.2 5.2 0 1 1 15.5 4.8Z"
            fill="#e0e7ff"
          />
          <circle cx="7" cy="7" r="1" fill="#fde68a" />
          <path
            d="M4 18.5H20"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "Sunrise":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 4V6.2M5.8 7.5L7.3 9M18.2 7.5L16.7 9"
            stroke="#fde047"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M7 15.5A5 5 0 0 1 17 15.5"
            fill="#facc15"
            stroke="#fde047"
            strokeWidth="1.2"
          />
          <path
            d="M3.5 18H20.5"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "Dhuhr":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4.6" fill="#fde047" />
          <path
            d="M12 2.8V5M12 19V21.2M2.8 12H5M19 12H21.2M5.5 5.5L7 7M17 17L18.5 18.5M18.5 5.5L17 7M7 17L5.5 18.5"
            stroke="#fde047"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "Asr":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="15" cy="9.5" r="3.8" fill="#fbbf24" />
          <path
            d="M15 3.6V4.8M19.8 6.5L18.9 7.3M20.6 10.5H19.4"
            stroke="#fbbf24"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M7.5 18.2H16.2A3.2 3.2 0 0 0 16.5 11.9A4.4 4.4 0 0 0 8 11.2A3.5 3.5 0 0 0 7.5 18.2Z"
            fill="rgba(255,255,255,0.92)"
          />
        </svg>
      );
    case "Maghrib":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 15A5 5 0 0 1 17 15"
            fill="#fb923c"
          />
          <path
            d="M3.5 17.2H20.5"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M8.5 20H15.5"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "Isha":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M14.6 4.4A6.8 6.8 0 1 0 19.8 15.8A5.7 5.7 0 1 1 14.6 4.4Z"
            fill="#f8fafc"
          />
          <circle cx="18.2" cy="6.6" r="1.1" fill="#fde68a" />
          <circle cx="20.4" cy="10.2" r="0.8" fill="#e2e8f0" />
        </svg>
      );
  }
}
