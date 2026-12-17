import { getPreset } from '../data/holidays';

const DAY_MS = 24 * 60 * 60 * 1000;

// All date math is done in UTC on YYYY-MM-DD strings so local timezones and DST never shift a day.
const toUTC = (dateString) => {
  const [y, m, d] = dateString.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
const fromUTC = (ms) => new Date(ms).toISOString().slice(0, 10);
const utcDateString = (year, month, day) => fromUTC(Date.UTC(year, month - 1, day));
export const addDays = (dateString, days) => fromUTC(toUTC(dateString) + days * DAY_MS);

/**
 * Western (Gregorian) Easter Sunday, using the anonymous Gregorian algorithm.
 */
export const getEasterDate = (year) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return utcDateString(year, month, day);
};

/**
 * Orthodox / Coptic Easter Sunday (Meeus' Julian algorithm, converted to the Gregorian calendar).
 */
export const getOrthodoxEasterDate = (year) => {
  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;
  const month = Math.floor((d + e + 114) / 31);
  const day = ((d + e + 114) % 31) + 1;
  // Days between the Julian and Gregorian calendars (13 for 1900–2099, 14 in 2100)
  const julianOffset = Math.floor(year / 100) - Math.floor(year / 400) - 2;
  return addDays(utcDateString(year, month, day), julianOffset);
};

let hijriFormatter;
const getHijriFormatter = () => {
  if (!hijriFormatter) {
    hijriFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    });
  }
  return hijriFormatter;
};

const hijriCache = new Map();

/**
 * Map every Hijri "month/day" to the Gregorian dates it falls on, for a Gregorian year
 * plus a few days on either side (so holidays spanning New Year are still found).
 */
const getHijriIndex = (year) => {
  if (hijriCache.has(year)) return hijriCache.get(year);

  const index = new Map();
  const formatter = getHijriFormatter();
  const start = Date.UTC(year - 1, 11, 20);
  const end = Date.UTC(year + 1, 0, 10);

  for (let ms = start; ms <= end; ms += DAY_MS) {
    const parts = formatter.formatToParts(new Date(ms));
    const month = Number(parts.find(p => p.type === 'month').value);
    const day = Number(parts.find(p => p.type === 'day').value);
    const key = `${month}/${day}`;
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(fromUTC(ms));
  }

  hijriCache.set(year, index);
  return index;
};

/**
 * All occurrences of a holiday rule that touch the given Gregorian year.
 * Returns [{ startDate, endDate }] as YYYY-MM-DD strings. Hijri holidays can
 * occur zero, one or two times in a Gregorian year.
 */
export const getHolidayOccurrences = (rule, year) => {
  const duration = rule.duration || 1;
  const offset = rule.offset || 0;
  let startDates;

  switch (rule.type) {
    case 'fixed':
      startDates = [utcDateString(year, rule.month, rule.day)];
      break;
    case 'easter':
      startDates = [getEasterDate(year)];
      break;
    case 'orthodoxEaster':
      startDates = [getOrthodoxEasterDate(year)];
      break;
    case 'hijri':
      startDates = getHijriIndex(year).get(`${rule.month}/${rule.day}`) || [];
      break;
    default:
      startDates = [];
  }

  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;

  return startDates
    .map(date => {
      const startDate = addDays(date, offset);
      return { startDate, endDate: addDays(startDate, duration - 1) };
    })
    .filter(({ startDate, endDate }) => endDate >= yearStart && startDate <= yearEnd);
};

/**
 * Build calendar events for the chosen holidays of a preset in a given year.
 */
export const buildHolidayEvents = (presetId, holidayKeys, year) => {
  const preset = getPreset(presetId);
  if (!preset) return [];

  return preset.holidays
    .filter(holiday => holidayKeys.includes(holiday.key))
    .flatMap(holiday =>
      getHolidayOccurrences(holiday.rule, year).map(({ startDate, endDate }) => ({
        id: `${presetId}:${holiday.key}:${startDate}`,
        startDate,
        endDate: endDate === startDate ? null : endDate,
        description: holiday.name.en,
        name: holiday.name,
        holiday: { presetId, key: holiday.key }
      }))
    );
};

/**
 * Recalculate the dates of every preset holiday in the events list for a new year.
 * Custom events are left as they are.
 */
export const refreshHolidayEvents = (events, year) => {
  const holidayEvents = events.filter(event => event.holiday);
  if (holidayEvents.length === 0) return events;

  const keysByPreset = new Map();
  holidayEvents.forEach(({ holiday }) => {
    if (!keysByPreset.has(holiday.presetId)) keysByPreset.set(holiday.presetId, new Set());
    keysByPreset.get(holiday.presetId).add(holiday.key);
  });

  const refreshed = [...keysByPreset].flatMap(([presetId, keys]) =>
    buildHolidayEvents(presetId, [...keys], year)
  );

  const unchanged =
    refreshed.length === holidayEvents.length &&
    refreshed.every(event => holidayEvents.some(existing => existing.id === event.id));
  if (unchanged) return events;

  return [...events.filter(event => !event.holiday), ...refreshed];
};

/**
 * Sort events chronologically for display
 */
export const sortEvents = (events) =>
  [...events].sort((a, b) => a.startDate.localeCompare(b.startDate));
