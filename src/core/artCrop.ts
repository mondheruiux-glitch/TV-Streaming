// How to place each artwork behind text. Most pictures have the show title built in, so the crop
// pushes that title under the dark left side or below the fade, where it does not fight ours.
// width: % of the screen, anchored right. y: 0 shows the top of the picture, 1 the bottom.
export interface Crop { width: number; y: number }

const DEFAULT: Crop = { width: 70, y: 0.35 };
const LEFT: Crop = { width: 132, y: 0.4 }; // title on the left: zoom in from the right
const LOW: Crop = { width: 100, y: 0.02 }; // title along the bottom: keep it below the fade

const CROPS: Record<string, Crop> = {
  'commanders-of-the-faithful': { width: 100, y: 0.05 },
  'the-name-i-need': { width: 104, y: 0.02 },
  'come-iftar-with-me': LEFT,
  'cooking-outdoors': LEFT,
  'food-in-the-quran': LEFT,
  'for-the-love-of-food': { width: 128, y: 0.1 },
  'ibn-battuta': { width: 115, y: 0 },
  inspiration: LEFT,
  'islam-channel-news': LEFT,
  'islamic-civilisation': { width: 120, y: 0.7 },
  'live-hajj-2026': LEFT,
  'men-around-the-prophet': { width: 128, y: 0.4 },
  'mosques-around-the-world': LEFT,
  'ramadan-in-the-islamic-world': LEFT,
  'ramadan-journeys': LEFT,
  'team-noon': { width: 100, y: 0 },
  'the-chronicles-of-ibrahim': { width: 115, y: 0.05 },
  'the-islamic-economy': LEFT,
  'the-muslim-farmer': { width: 100, y: 0 },
  'the-salahuddin-generation': { width: 122, y: 0 },
  'virtues-of-dhul-hijjah': { width: 110, y: 0 },
  'duas-and-supplications': LOW,
  'bilal-a-new-breed-of-hero': { width: 88, y: 0 },
  'conversations-in-the-quran': LOW,
  'lawrence-of-arabia-s-war': LOW,
  'places-in-the-quran': LOW,
  'the-great-judges': LOW,
  'the-prophets-pbuh-ramadan': LOW,
  'young-muslim-writers-awards-25': LOW,
  'national-qira-ah-competition': { width: 100, y: 0.42 },
};

export function cropFor(image: string): Crop {
  const file = image.slice(image.lastIndexOf('/') + 1).replace(/\.\w+$/, '');
  return CROPS[file] ?? DEFAULT;
}
