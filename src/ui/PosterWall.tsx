import css from './PosterWall.module.css';

// The same posters, in the same rows, as the website's sign-in page.
const ROWS = [
  ['commanders-of-the-faithful', 'omar', 'footsteps-of-ibrahim-2026', 'the-final-legacy', 'mosques-around-the-world', 'islamic-civilisation', 'the-holy-quran'],
  ['the-conquest-of-makkah', 'bilal-a-new-breed-of-hero', 'the-chronicles-of-ibrahim', 'ramadan-journeys', 'ibn-battuta', 'the-cities-of-faith', 'hajj-journey-of-a-lifetime'],
  ['the-battle-of-badr', 'conversations-in-the-quran', 'the-chronicles-of-musa', 'food-in-the-quran', 'oriental-scholars', 'travel-with-me', 'the-name-i-need'],
  ['the-salahuddin-generation', 'men-around-the-prophet', 'the-halal-money-show', 'places-in-the-quran', 'exploring-the-quran', 'ramadan-in-the-islamic-world', 'the-great-judges'],
];

/** `blurred` is the same wall out of focus, for the glass in front of it: one soft picture per row, moving in step. */
export function PosterWall({ blurred = false }: { blurred?: boolean }) {
  return (
    <div className={css.wall} aria-hidden="true">
      <div className={css.rows}>
        {ROWS.map((row, i) => (
          // Each row twice, so the drift can start again without a jump.
          <div key={row[0]} className={`${css.row} ${i % 2 ? css.right : css.left}`}>
            {blurred
              ? [0, 1].map((j) => <img key={j} className={css.soft} src={`./assets/glass/row-${i + 1}.webp`} alt="" decoding="async" />)
              : [...row, ...row].map((name, j) => <img key={j} src={`./assets/cards/${name}.webp`} alt="" decoding="async" />)}
          </div>
        ))}
      </div>
      {!blurred && <div className={css.shade} />}
    </div>
  );
}
