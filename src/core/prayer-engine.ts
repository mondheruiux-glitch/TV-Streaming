import { zoneOffsetHours } from './clock';

export type PrayerName =
  | "Fajr"
  | "Sunrise"
  | "Dhuhr"
  | "Asr"
  | "Maghrib"
  | "Isha";

export interface PrayerLocation {
  id: string;
  label: string;
  country: string;
  lat: number;
  lng: number;
  defaultMethod: number;
  timeZone: string;
  source: "city" | "gps";
}

export interface CalculationMethodOption {
  id: number;
  name: string;
  shortName: string;
  fajrAngle: number;
  ishaAngle: number;
  ishaOffsetMinutes?: number;
}

export interface PrayerDayTimings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface PrayerDayData {
  dateKey: string;
  gregorianLabel: string;
  hijriLabel: string;
  hijriArabic: string;
  timings: PrayerDayTimings;
  timezone: string;
  methodName: string;
  source: "api" | "fallback";
}

export interface ActivePrayerState {
  currentPrayer: PrayerName;
  nextPrayer: PrayerName;
  nextPrayerTime: string;
  remainingText: string;
  isNightAtmosphere: boolean;
  arcProgress: number;
  windowProgress: number;
  passedCount: number;
}

export const PRAYER_ORDER: PrayerName[] = [
  "Fajr",
  "Sunrise",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
];

export const KAABA_COORDS = {
  lat: 21.422487,
  lng: 39.826206,
};

export const GLOBAL_CITIES: PrayerLocation[] = [
  {
    id: "london",
    timeZone: "Europe/London",
    label: "London",
    country: "United Kingdom",
    lat: 51.5074,
    lng: -0.1278,
    defaultMethod: 15,
    source: "city",
  },
  {
    id: "birmingham",
    timeZone: "Europe/London",
    label: "Birmingham",
    country: "United Kingdom",
    lat: 52.4862,
    lng: -1.8904,
    defaultMethod: 15,
    source: "city",
  },
  {
    id: "makkah",
    timeZone: "Asia/Riyadh",
    label: "Makkah",
    country: "Saudi Arabia",
    lat: 21.3891,
    lng: 39.8579,
    defaultMethod: 4,
    source: "city",
  },
  {
    id: "madinah",
    timeZone: "Asia/Riyadh",
    label: "Madinah",
    country: "Saudi Arabia",
    lat: 24.5247,
    lng: 39.5692,
    defaultMethod: 4,
    source: "city",
  },
  {
    id: "istanbul",
    timeZone: "Europe/Istanbul",
    label: "Istanbul",
    country: "Türkiye",
    lat: 41.0082,
    lng: 28.9784,
    defaultMethod: 13,
    source: "city",
  },
  {
    id: "cairo",
    timeZone: "Africa/Cairo",
    label: "Cairo",
    country: "Egypt",
    lat: 30.0444,
    lng: 31.2357,
    defaultMethod: 5,
    source: "city",
  },
  {
    id: "tunis",
    timeZone: "Africa/Tunis",
    label: "Tunis",
    country: "Tunisia",
    lat: 36.8065,
    lng: 10.1815,
    defaultMethod: 18,
    source: "city",
  },
  {
    id: "dubai",
    timeZone: "Asia/Dubai",
    label: "Dubai",
    country: "United Arab Emirates",
    lat: 25.2048,
    lng: 55.2708,
    defaultMethod: 8,
    source: "city",
  },
  {
    id: "kuala-lumpur",
    timeZone: "Asia/Kuala_Lumpur",
    label: "Kuala Lumpur",
    country: "Malaysia",
    lat: 3.139,
    lng: 101.6869,
    defaultMethod: 11,
    source: "city",
  },
  {
    id: "paris",
    timeZone: "Europe/Paris",
    label: "Paris",
    country: "France",
    lat: 48.8566,
    lng: 2.3522,
    defaultMethod: 12,
    source: "city",
  },
  {
    id: "new-york",
    timeZone: "America/New_York",
    label: "New York",
    country: "United States",
    lat: 40.7128,
    lng: -74.006,
    defaultMethod: 2,
    source: "city",
  },
  {
    id: "toronto",
    timeZone: "America/Toronto",
    label: "Toronto",
    country: "Canada",
    lat: 43.6532,
    lng: -79.3832,
    defaultMethod: 2,
    source: "city",
  },
];

export const CALCULATION_METHODS: CalculationMethodOption[] = [
  {
    id: 15,
    name: "Moonsighting Committee Worldwide",
    shortName: "Moonsighting",
    fajrAngle: 18,
    ishaAngle: 18,
  },
  {
    id: 3,
    name: "Muslim World League",
    shortName: "MWL",
    fajrAngle: 18,
    ishaAngle: 17,
  },
  {
    id: 2,
    name: "Islamic Society of North America",
    shortName: "ISNA",
    fajrAngle: 15,
    ishaAngle: 15,
  },
  {
    id: 4,
    name: "Umm Al-Qura University, Makkah",
    shortName: "Umm Al-Qura",
    fajrAngle: 18.5,
    ishaAngle: 0,
    ishaOffsetMinutes: 90,
  },
  {
    id: 5,
    name: "Egyptian General Authority of Survey",
    shortName: "Egypt",
    fajrAngle: 19.5,
    ishaAngle: 17.5,
  },
  {
    id: 1,
    name: "University of Islamic Sciences, Karachi",
    shortName: "Karachi",
    fajrAngle: 18,
    ishaAngle: 18,
  },
  {
    id: 12,
    name: "Union Organization Islamic de France",
    shortName: "UOIF",
    fajrAngle: 12,
    ishaAngle: 12,
  },
  {
    id: 13,
    name: "Diyanet İşleri Başkanlığı, Türkiye",
    shortName: "Diyanet",
    fajrAngle: 18,
    ishaAngle: 17,
  },
  {
    id: 18,
    name: "Ministry of Religious Affairs, Tunisia",
    shortName: "Tunisia",
    fajrAngle: 18,
    ishaAngle: 18,
  },
  {
    id: 11,
    name: "Majlis Ugama Islam Singapura",
    shortName: "MUIS",
    fajrAngle: 20,
    ishaAngle: 18,
  },
];

const prayerCache = new Map<string, PrayerDayData>();

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function normalizeDegrees(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function getCardinalLabel(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const idx = Math.round(normalizeDegrees(deg) / 45) % 8;
  return dirs[idx];
}

export function calculateQiblaBearing(lat: number, lng: number): number {
  const phi1 = toRad(lat);
  const phi2 = toRad(KAABA_COORDS.lat);
  const dLambda = toRad(KAABA_COORDS.lng - lng);
  const y = Math.sin(dLambda);
  const x = Math.cos(phi1) * Math.tan(phi2) - Math.sin(phi1) * Math.cos(dLambda);
  return normalizeDegrees(toDeg(Math.atan2(y, x)));
}

export function calculateDistanceToMakkahKm(lat: number, lng: number): number {
  const R = 6371;
  const dLat = toRad(KAABA_COORDS.lat - lat);
  const dLon = toRad(KAABA_COORDS.lng - lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat)) *
      Math.cos(toRad(KAABA_COORDS.lat)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatAladhanDate(date: Date): string {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
}

export function formatGregorianHeader(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
}

function formatHijriFallback(date: Date): string {
  try {
    return new Intl.DateTimeFormat("en-TN-u-ca-islamic-umalqura", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(date);
  } catch {
    return "Hijri calendar";
  }
}

function cleanTimeString(raw: string | undefined): string {
  if (!raw) return "00:00";
  const match = raw.match(/(\d{1,2}):(\d{2})/);
  if (!match) return "00:00";
  const hh = match[1].padStart(2, "0");
  const mm = match[2];
  return `${hh}:${mm}`;
}

function formatDecimalHours(hours: number): string {
  const normalized = ((hours % 24) + 24) % 24;
  const totalMinutes = Math.round(normalized * 60) % (24 * 60);
  const hh = Math.floor(totalMinutes / 60);
  const mm = totalMinutes % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function computeSolarFallbackTimings(
  date: Date,
  lat: number,
  lng: number,
  methodId: number,
  school: number,
  timeZone: string
): PrayerDayTimings {
  const method =
    CALCULATION_METHODS.find((m) => m.id === methodId) || CALCULATION_METHODS[0];
  const tzHours = zoneOffsetHours(date, timeZone);

  // Julian day at noon local
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const a = Math.floor((14 - m) / 12);
  const y1 = y + 4800 - a;
  const m1 = m + 12 * a - 3;
  const jd =
    d +
    Math.floor((153 * m1 + 2) / 5) +
    365 * y1 +
    Math.floor(y1 / 4) -
    Math.floor(y1 / 100) +
    Math.floor(y1 / 400) -
    32045 -
    0.5;

  const D = jd - 2451545.0;
  const g = normalizeDegrees(357.529 + 0.98560028 * D);
  const q = normalizeDegrees(280.459 + 0.98564736 * D);
  const L = normalizeDegrees(
    q + 1.915 * Math.sin(toRad(g)) + 0.02 * Math.sin(toRad(2 * g))
  );
  const e = 23.439 - 0.00000036 * D;
  const RA = toDeg(Math.atan2(Math.cos(toRad(e)) * Math.sin(toRad(L)), Math.cos(toRad(L)))) / 15;
  const decl = toDeg(Math.asin(Math.sin(toRad(e)) * Math.sin(toRad(L))));
  const eqt = q / 15 - (((RA % 24) + 24) % 24);
  const correctedEqt = eqt > 12 ? eqt - 24 : eqt < -12 ? eqt + 24 : eqt;

  const dhuhr = 12 + tzHours - lng / 15 - correctedEqt;

  const hourAngleForAltitude = (altDeg: number): number => {
    const num =
      Math.sin(toRad(altDeg)) - Math.sin(toRad(lat)) * Math.sin(toRad(decl));
    const den = Math.cos(toRad(lat)) * Math.cos(toRad(decl));
    const cosH = Math.max(-0.999, Math.min(0.999, num / den));
    return toDeg(Math.acos(cosH)) / 15;
  };

  const sunHorizon = hourAngleForAltitude(-0.833);
  const sunrise = dhuhr - sunHorizon;
  const maghrib = dhuhr + sunHorizon;
  const fajr = dhuhr - hourAngleForAltitude(-method.fajrAngle);

  const asrShadowFactor = school === 1 ? 2 : 1;
  const asrAlt = toDeg(
    Math.atan(1 / (asrShadowFactor + Math.tan(toRad(Math.abs(lat - decl)))))
  );
  const asr = dhuhr + hourAngleForAltitude(asrAlt);

  const isha = method.ishaOffsetMinutes
    ? maghrib + method.ishaOffsetMinutes / 60
    : dhuhr + hourAngleForAltitude(-method.ishaAngle);

  return {
    Fajr: formatDecimalHours(fajr),
    Sunrise: formatDecimalHours(sunrise),
    Dhuhr: formatDecimalHours(dhuhr),
    Asr: formatDecimalHours(asr),
    Maghrib: formatDecimalHours(maghrib),
    Isha: formatDecimalHours(isha),
  };
}

export async function fetchPrayerDay(
  date: Date,
  location: PrayerLocation,
  method: number,
  school: number
): Promise<PrayerDayData> {
  const dateKey = formatDateKey(date);
  const cacheKey = `${dateKey}|${location.lat.toFixed(3)}|${location.lng.toFixed(3)}|${method}|${school}`;
  const cached = prayerCache.get(cacheKey);
  if (cached) return cached;

  const aladhanDate = formatAladhanDate(date);
  const params = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lng),
    method: String(method),
    school: String(school),
  });

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 4500);

  try {
    const res = await fetch(
      `https://api.aladhan.com/v1/timings/${aladhanDate}?${params.toString()}`,
      { signal: controller.signal }
    );
    window.clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const data = payload?.data;
    if (!data?.timings) throw new Error("Missing timings");

    const hijri = data.date?.hijri;
    const hijriLabel = hijri
      ? `${hijri.day} ${hijri.month?.en ?? ""} ${hijri.year ?? ""}`.trim()
      : formatHijriFallback(date);
    const hijriArabic = hijri
      ? `${hijri.day} ${hijri.month?.ar ?? ""} ${hijri.year ?? ""}`.trim()
      : "";

    const result: PrayerDayData = {
      dateKey,
      gregorianLabel: formatGregorianHeader(date),
      hijriLabel,
      hijriArabic,
      timings: {
        Fajr: cleanTimeString(data.timings.Fajr),
        Sunrise: cleanTimeString(data.timings.Sunrise),
        Dhuhr: cleanTimeString(data.timings.Dhuhr),
        Asr: cleanTimeString(data.timings.Asr),
        Maghrib: cleanTimeString(data.timings.Maghrib),
        Isha: cleanTimeString(data.timings.Isha),
      },
      timezone: location.timeZone,
      methodName:
        data.meta?.method?.name ||
        CALCULATION_METHODS.find((m) => m.id === method)?.name ||
        "Calculated",
      source: "api",
    };

    prayerCache.set(cacheKey, result);
    return result;
  } catch {
    window.clearTimeout(timer);
    const fallbackTimings = computeSolarFallbackTimings(
      date,
      location.lat,
      location.lng,
      method,
      school, location.timeZone);
    const methodMeta =
      CALCULATION_METHODS.find((m) => m.id === method) || CALCULATION_METHODS[0];
    const fallbackResult: PrayerDayData = {
      dateKey,
      gregorianLabel: formatGregorianHeader(date),
      hijriLabel: formatHijriFallback(date),
      hijriArabic: "",
      timings: fallbackTimings,
      timezone: location.timeZone,
      methodName: methodMeta.name,
      source: "fallback",
    };
    return fallbackResult;
  }
}

export function parseTimeToSeconds(hhmm: string): number {
  const [hh, mm] = hhmm.split(":").map((v) => parseInt(v, 10) || 0);
  return hh * 3600 + mm * 60;
}

export function computeActivePrayerState(
  timings: PrayerDayTimings,
  /** Seconds since midnight in the chosen city, from zonedClock(). */
  nowSec: number
): ActivePrayerState {
  const stops = PRAYER_ORDER.map((name) => ({
    name,
    time: timings[name],
    sec: parseTimeToSeconds(timings[name]),
  }));

  let currentIndex = -1;
  for (let i = 0; i < stops.length; i += 1) {
    if (nowSec >= stops[i].sec) {
      currentIndex = i;
    }
  }

  let currentPrayer: PrayerName;
  let nextPrayer: PrayerName;
  let nextPrayerTime: string;
  let remainingSec: number;
  let arcProgress: number;
  let windowProgress: number;
  let passedCount: number;

  const fajrSec = stops[0].sec;
  const ishaSec = stops[stops.length - 1].sec;
  const ishaSpan = Math.max(1, 24 * 3600 - ishaSec + fajrSec);

  if (currentIndex === -1) {
    // Before Fajr: still in Isha window from previous night
    currentPrayer = "Isha";
    nextPrayer = "Fajr";
    nextPrayerTime = stops[0].time;
    remainingSec = Math.max(0, fajrSec - nowSec);
    arcProgress = 0.02;
    const elapsed = 24 * 3600 - ishaSec + nowSec;
    windowProgress = Math.min(1, Math.max(0, elapsed / ishaSpan));
    passedCount = 0;
  } else if (currentIndex === stops.length - 1) {
    // After Isha
    currentPrayer = "Isha";
    nextPrayer = "Fajr";
    nextPrayerTime = stops[0].time;
    remainingSec = Math.max(0, 24 * 3600 - nowSec + fajrSec);
    arcProgress = 0.96;
    const elapsed = Math.max(0, nowSec - ishaSec);
    windowProgress = Math.min(1, Math.max(0, elapsed / ishaSpan));
    passedCount = stops.length;
  } else {
    currentPrayer = stops[currentIndex].name;
    nextPrayer = stops[currentIndex + 1].name;
    nextPrayerTime = stops[currentIndex + 1].time;
    const span = Math.max(1, stops[currentIndex + 1].sec - stops[currentIndex].sec);
    const segmentFraction = Math.min(1, Math.max(0, (nowSec - stops[currentIndex].sec) / span));
    remainingSec = Math.max(0, stops[currentIndex + 1].sec - nowSec);
    arcProgress = (currentIndex + segmentFraction) / (stops.length - 1);
    windowProgress = segmentFraction;
    passedCount = currentIndex + 1;
  }

  const hrs = Math.floor(remainingSec / 3600);
  const mins = Math.floor((remainingSec % 3600) / 60);
  const secs = remainingSec % 60;

  let remainingText = "";
  if (hrs > 0) {
    remainingText = `${hrs} hr ${mins} min`;
  } else if (mins > 0) {
    remainingText = `${mins} min ${secs} sec`;
  } else {
    remainingText = `${secs} sec`;
  }

  const isNightAtmosphere =
    currentPrayer === "Fajr" ||
    currentPrayer === "Maghrib" ||
    currentPrayer === "Isha";

  return {
    currentPrayer,
    nextPrayer,
    nextPrayerTime,
    remainingText,
    isNightAtmosphere,
    arcProgress: Math.min(1, Math.max(0, arcProgress)),
    windowProgress: Math.min(1, Math.max(0, windowProgress)),
    passedCount,
  };
}
