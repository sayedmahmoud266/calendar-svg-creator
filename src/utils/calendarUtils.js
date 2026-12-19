/**
 * Get the number of days in a month
 */
export const getDaysInMonth = (year, month) => {
  return new Date(year, month + 1, 0).getDate();
};

/**
 * Get the day of week for the first day of a month (0 = Sunday, 6 = Saturday)
 */
export const getFirstDayOfMonth = (year, month) => {
  return new Date(year, month, 1).getDay();
};

/**
 * Generate calendar data for a year
 */
export const generateYearCalendar = (year, weekStartsOn = 0) => {
  const months = [];

  for (let month = 0; month < 12; month++) {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);

    // Adjust first day based on week start preference
    let adjustedFirstDay = (firstDay - weekStartsOn + 7) % 7;

    const weeks = [];
    let currentWeek = new Array(7).fill(null);

    for (let day = 1; day <= daysInMonth; day++) {
      const dayOfWeek = (adjustedFirstDay + day - 1) % 7;

      if (dayOfWeek === 0 && day !== 1) {
        weeks.push([...currentWeek]);
        currentWeek = new Array(7).fill(null);
      }

      currentWeek[dayOfWeek] = day;

      if (day === daysInMonth) {
        weeks.push([...currentWeek]);
      }
    }

    months.push({
      month,
      weeks,
      daysInMonth,
      firstDay: adjustedFirstDay
    });
  }

  return months;
};

/**
 * Build a YYYY-MM-DD string from numeric parts (month is 0-based)
 */
export const toDateString = (year, month, day) => {
  return `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
};

/**
 * Get the events that cover a given date.
 *
 * Dates are compared as YYYY-MM-DD strings. Parsing them with `new Date()` reads
 * them as UTC midnight, which made single-day events disappear in timezones
 * ahead of UTC (such as Egypt and Saudi Arabia).
 */
export const hasEvent = (year, month, day, events) => {
  const checkDate = toDateString(year, month, day);
  return events.filter(event => {
    const endDate = event.endDate || event.startDate;
    return checkDate >= event.startDate && checkDate <= endDate;
  });
};

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/**
 * Convert Western digits (0-9) to Eastern Arabic digits (٠-٩) when the language is Arabic
 */
export const localizeDigits = (value, language) => {
  const text = String(value);
  if (language !== 'ar') return text;
  return text.replace(/[0-9]/g, (digit) => ARABIC_DIGITS[digit]);
};

/**
 * Format a date range for display, e.g. "20–22 March 2026" or "٢٠–٢٢ مارس ٢٠٢٦".
 *
 * Options:
 *   monthFormat: 'full' | 'abbreviated' (default 'full')
 *   showYear:    include the year when the range stays within one year (default true);
 *                ranges that cross into another year always show both years
 */
export const formatDateRange = (startDate, endDate, translations, language, options = {}) => {
  const { monthFormat = 'full', showYear = true } = options;
  const [sy, sm, sd] = startDate.split('-').map(Number);
  const [ey, em, ed] = (endDate || startDate).split('-').map(Number);
  const months = translations.months[monthFormat];
  const n = (value) => localizeDigits(value, language);
  const yearSuffix = showYear ? ` ${n(sy)}` : '';

  if (sy === ey && sm === em && sd === ed) {
    return `${n(sd)} ${months[sm - 1]}${yearSuffix}`;
  }
  if (sy === ey && sm === em) {
    return `${n(sd)}–${n(ed)} ${months[sm - 1]}${yearSuffix}`;
  }
  if (sy === ey) {
    return `${n(sd)} ${months[sm - 1]} – ${n(ed)} ${months[em - 1]}${yearSuffix}`;
  }
  return `${n(sd)} ${months[sm - 1]} ${n(sy)} – ${n(ed)} ${months[em - 1]} ${n(ey)}`;
};

/**
 * Allowed size of the empty notes table under the calendar
 */
export const NOTES_LIMITS = { rows: { min: 1, max: 50 }, columns: { min: 1, max: 12 } };

/**
 * Text visibility: `size` is a percentage of the normal text size, `boldness` goes from
 * 0 (normal) to 100 (extra bold), and `pureBlack` prints the day numbers in black instead of grey.
 */
export const TEXT_STYLE_LIMITS = { size: { min: 100, max: 180, step: 5 }, boldness: { min: 0, max: 100, step: 5 } };
export const DEFAULT_TEXT_STYLE = { size: 100, boldness: 0, pureBlack: false };

/** Space between the months, as a percentage of the normal space (0 = the months touch) */
export const MONTH_SPACING_LIMITS = { min: 0, max: 100, step: 5 };
export const DEFAULT_MONTH_SPACING = 100;

/** Space above and below the year title, as a percentage of the normal space */
export const TITLE_SPACING_LIMITS = { min: 0, max: 100, step: 5 };
export const DEFAULT_TITLE_SPACING = 100;

/** Where the app is published; used in the default footer */
export const APP_URL = 'sayedmahmoud266.github.io/calendar-svg-creator';

/**
 * Subtitle (between the year and the months) and footer (at the very bottom).
 * `size` is a percentage of the normal day number size. Empty footer text means the default
 * "Designed by …" line; empty subtitle text means no subtitle.
 */
export const CAPTION_SIZE_LIMITS = { min: 50, max: 300, step: 5 };
export const DEFAULT_SUBTITLE = { text: '', size: 150 };
export const DEFAULT_FOOTER = { enabled: true, text: '', size: 75 };
