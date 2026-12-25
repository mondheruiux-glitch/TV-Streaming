import type { ActivePrayerState } from './prayer-engine';

export interface Dhikr { id: string; arabic: string; translation: string; source: string }

// Short adhkar copied from the mobile app (src/data/adhkar.ts). Long ones do not suit a small card.
const MORNING: Dhikr[] = [
  {
    id: "m-bismillah-protection",
    arabic: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
    translation: "In the name of Allah, with whose name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, the All-Knowing.",
    source: "Abu Dawud 5088, At-Tirmidhi 3388",
  },
  {
    id: "m-hasbiyallah",
    arabic: "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ ۖ عَلَيْهِ تَوَكَّلْتُ ۖ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ",
    translation: "Sufficient for me is Allah; there is no deity except Him. On Him I have relied, and He is the Lord of the Great Throne.",
    source: "Surah At-Tawbah 9:129, Abu Dawud 5081",
  },
  {
    id: "m-subhanallah-100",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    translation: "Glory be to Allah and praise be to Him.",
    source: "Sahih Muslim 2692",
  },
];
const EVENING: Dhikr[] = [
  {
    id: "e-kalimat-tammat",
    arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
    translation: "I seek refuge in the perfect words of Allah from the evil of what He has created.",
    source: "Sahih Muslim 2709",
  },
  {
    id: "e-raditu",
    arabic: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
    translation: "I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace and blessings be upon him) as my Prophet.",
    source: "Abu Dawud 5072, Ahmad",
  },
  {
    id: "e-subhanallah-100",
    arabic: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
    translation: "Glory be to Allah and praise be to Him.",
    source: "Sahih Muslim 2692",
  },
];
const ANY_TIME: Dhikr[] = [
  {
    id: "ap-subhanallah",
    arabic: "سُبْحَانَ اللَّهِ",
    translation: "Glory be to Allah.",
    source: "Sahih Muslim 597",
  },
  {
    id: "d-salawat",
    arabic: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    translation: "O Allah, send peace and blessings upon our Prophet Muhammad.",
    source: "At-Tabarani, Sahih al-Jami' 6357",
  },
  {
    id: "ap-alhamdulillah",
    arabic: "الْحَمْدُ لِلَّهِ",
    translation: "All praise belongs to Allah.",
    source: "Sahih Muslim 597",
  },
  {
    id: "ap-tawhid-completion",
    arabic: "لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    translation: "There is no deity worthy of worship except Allah alone, without partner. To Him belongs sovereignty and praise, and He has power over all things.",
    source: "Sahih Muslim 597",
  },
  {
    id: "ap-allahu-akbar",
    arabic: "اللَّهُ أَكْبَرُ",
    translation: "Allah is the Greatest.",
    source: "Sahih Muslim 597",
  },
];

export const EXAMPLE = ANY_TIME[1];

/** Morning adhkar from Fajr to sunrise, evening from Asr to sunset, as in the mobile app; general ones otherwise. */
export function pickDhikr(state: Pick<ActivePrayerState, 'currentPrayer' | 'passedCount'>, dateIso: string): Dhikr {
  const set = state.currentPrayer === 'Fajr' ? MORNING : state.currentPrayer === 'Asr' ? EVENING : ANY_TIME;
  const day = Math.floor(Date.parse(dateIso) / 86_400_000);
  return set[(day + state.passedCount) % set.length];
}

/** One reminder per prayer, so five a day at most. None after sunrise or between midnight and Fajr. */
export const reminderSlot = (state: Pick<ActivePrayerState, 'currentPrayer' | 'passedCount'>, dateIso: string) =>
  (state.passedCount > 0 && state.currentPrayer !== 'Sunrise' ? `${dateIso}/${state.currentPrayer}` : null);
