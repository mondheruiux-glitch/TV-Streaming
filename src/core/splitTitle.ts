/** Splits a show name into a big first line and a smaller second line, as on the website. */
export function splitTitle(title: string): [string, string] {
  const colon = title.indexOf(': ');
  if (colon > 0) return [title.slice(0, colon), title.slice(colon + 2)];
  if (title.length <= 14) return [title, '']; // short names read better on one line
  const words = title.split(' ');
  const at = Math.ceil(words.length / 2);
  return [words.slice(0, at).join(' '), words.slice(at).join(' ')];
}
