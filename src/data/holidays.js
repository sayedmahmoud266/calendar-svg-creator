/**
 * Prepared holiday lists that users can add to the calendar in one click.
 *
 * Holidays are stored as rules rather than fixed dates so they work for any
 * year the app supports:
 *   - fixed:          a Gregorian date every year            { month: 1-12, day }
 *   - hijri:          an Islamic (Hijri) date                { month: 1-12, day }
 *                     computed with the Umm al-Qura calendar, the official
 *                     calendar of Saudi Arabia. Egypt follows moon sighting, so
 *                     its dates can occasionally differ by a day.
 *   - orthodoxEaster: relative to Orthodox / Coptic Easter Sunday
 *   - easter:         relative to Western Easter Sunday
 *
 * Optional fields: `duration` (days, default 1), `offset` (days added to the
 * computed date, default 0).
 *
 * A holiday with `defaultSelected: false` is listed but left unticked.
 *
 * Sources (checked December 2026):
 *   Egypt:  https://en.wikipedia.org/wiki/Public_holidays_in_Egypt
 *           Arafat Day added per the Cabinet's 2025 Eid al-Adha schedule.
 *   Saudi:  https://en.wikipedia.org/wiki/Public_holidays_in_Saudi_Arabia
 *           https://hrsd.gov.sa/en/knowledge-centre/articles/322
 *           (Eid al-Fitr: 4 days from the day after 29 Ramadan;
 *            Eid al-Adha: 4 days from Arafat Day)
 *   International: UN international days and widely observed global holidays.
 *
 * Governments sometimes move a holiday to another weekday (Egypt often moves
 * mid-week holidays to Thursday) or extend Eid breaks by decree each year;
 * those one-off decisions are not modelled here.
 */

const HIJRI = { MUHARRAM: 1, RABI_AL_AWWAL: 3, RAMADAN: 9, SHAWWAL: 10, DHU_AL_HIJJAH: 12 };

export const HOLIDAY_PRESETS = [
  {
    id: 'egypt',
    name: { en: 'Egypt', ar: 'مصر' },
    holidays: [
      {
        key: 'coptic-christmas',
        name: { en: 'Coptic Christmas', ar: 'عيد الميلاد المجيد' },
        rule: { type: 'fixed', month: 1, day: 7 }
      },
      {
        key: 'jan-25-revolution',
        name: { en: 'January 25 Revolution & Police Day', ar: 'عيد ثورة ٢٥ يناير وعيد الشرطة' },
        rule: { type: 'fixed', month: 1, day: 25 }
      },
      {
        key: 'eid-al-fitr',
        name: { en: 'Eid al-Fitr', ar: 'عيد الفطر المبارك' },
        rule: { type: 'hijri', month: HIJRI.SHAWWAL, day: 1, duration: 3 }
      },
      {
        key: 'coptic-easter',
        name: { en: 'Coptic Easter (Christian workers)', ar: 'عيد القيامة المجيد (للمسيحيين)' },
        rule: { type: 'orthodoxEaster', offset: 0 },
        defaultSelected: false
      },
      {
        key: 'sham-el-nessim',
        name: { en: 'Sham El-Nessim', ar: 'شم النسيم' },
        rule: { type: 'orthodoxEaster', offset: 1 }
      },
      {
        key: 'sinai-liberation-day',
        name: { en: 'Sinai Liberation Day', ar: 'عيد تحرير سيناء' },
        rule: { type: 'fixed', month: 4, day: 25 }
      },
      {
        key: 'labour-day',
        name: { en: 'Labour Day', ar: 'عيد العمال' },
        rule: { type: 'fixed', month: 5, day: 1 }
      },
      {
        key: 'arafat-day',
        name: { en: 'Arafat Day', ar: 'وقفة عرفات' },
        rule: { type: 'hijri', month: HIJRI.DHU_AL_HIJJAH, day: 9 }
      },
      {
        key: 'eid-al-adha',
        name: { en: 'Eid al-Adha', ar: 'عيد الأضحى المبارك' },
        rule: { type: 'hijri', month: HIJRI.DHU_AL_HIJJAH, day: 10, duration: 4 }
      },
      {
        key: 'islamic-new-year',
        name: { en: 'Islamic New Year', ar: 'رأس السنة الهجرية' },
        rule: { type: 'hijri', month: HIJRI.MUHARRAM, day: 1 }
      },
      {
        key: 'june-30-revolution',
        name: { en: 'June 30 Revolution', ar: 'ذكرى ثورة ٣٠ يونيو' },
        rule: { type: 'fixed', month: 6, day: 30 }
      },
      {
        key: 'july-23-revolution',
        name: { en: 'July 23 Revolution Day', ar: 'عيد ثورة ٢٣ يوليو' },
        rule: { type: 'fixed', month: 7, day: 23 }
      },
      {
        key: 'prophets-birthday',
        name: { en: "Prophet Muhammad's Birthday", ar: 'المولد النبوي الشريف' },
        rule: { type: 'hijri', month: HIJRI.RABI_AL_AWWAL, day: 12 }
      },
      {
        key: 'armed-forces-day',
        name: { en: 'Armed Forces Day', ar: 'عيد القوات المسلحة' },
        rule: { type: 'fixed', month: 10, day: 6 }
      }
    ]
  },
  {
    id: 'ksa',
    name: { en: 'Saudi Arabia', ar: 'السعودية' },
    holidays: [
      {
        key: 'founding-day',
        name: { en: 'Founding Day', ar: 'يوم التأسيس' },
        rule: { type: 'fixed', month: 2, day: 22 }
      },
      {
        // Starts the day after 29 Ramadan and lasts four days
        key: 'eid-al-fitr',
        name: { en: 'Eid al-Fitr', ar: 'عيد الفطر' },
        rule: { type: 'hijri', month: HIJRI.RAMADAN, day: 29, offset: 1, duration: 4 }
      },
      {
        key: 'arafat-day',
        name: { en: 'Arafat Day', ar: 'يوم عرفة' },
        rule: { type: 'hijri', month: HIJRI.DHU_AL_HIJJAH, day: 9 }
      },
      {
        key: 'eid-al-adha',
        name: { en: 'Eid al-Adha', ar: 'عيد الأضحى' },
        rule: { type: 'hijri', month: HIJRI.DHU_AL_HIJJAH, day: 10, duration: 3 }
      },
      {
        key: 'national-day',
        name: { en: 'Saudi National Day', ar: 'اليوم الوطني السعودي' },
        rule: { type: 'fixed', month: 9, day: 23 }
      }
    ]
  },
  {
    id: 'international',
    name: { en: 'International', ar: 'عالمية' },
    holidays: [
      {
        key: 'new-years-day',
        name: { en: "New Year's Day", ar: 'رأس السنة الميلادية' },
        rule: { type: 'fixed', month: 1, day: 1 }
      },
      {
        key: 'valentines-day',
        name: { en: "Valentine's Day", ar: 'عيد الحب' },
        rule: { type: 'fixed', month: 2, day: 14 }
      },
      {
        key: 'womens-day',
        name: { en: "International Women's Day", ar: 'اليوم العالمي للمرأة' },
        rule: { type: 'fixed', month: 3, day: 8 }
      },
      {
        key: 'easter',
        name: { en: 'Easter Sunday', ar: 'عيد الفصح' },
        rule: { type: 'easter', offset: 0 }
      },
      {
        key: 'earth-day',
        name: { en: 'Earth Day', ar: 'يوم الأرض' },
        rule: { type: 'fixed', month: 4, day: 22 }
      },
      {
        key: 'workers-day',
        name: { en: "International Workers' Day", ar: 'عيد العمال العالمي' },
        rule: { type: 'fixed', month: 5, day: 1 }
      },
      {
        key: 'environment-day',
        name: { en: 'World Environment Day', ar: 'اليوم العالمي للبيئة' },
        rule: { type: 'fixed', month: 6, day: 5 }
      },
      {
        key: 'peace-day',
        name: { en: 'International Day of Peace', ar: 'اليوم الدولي للسلام' },
        rule: { type: 'fixed', month: 9, day: 21 }
      },
      {
        key: 'teachers-day',
        name: { en: "World Teachers' Day", ar: 'اليوم العالمي للمعلمين' },
        rule: { type: 'fixed', month: 10, day: 5 }
      },
      {
        key: 'un-day',
        name: { en: 'United Nations Day', ar: 'يوم الأمم المتحدة' },
        rule: { type: 'fixed', month: 10, day: 24 }
      },
      {
        key: 'human-rights-day',
        name: { en: 'Human Rights Day', ar: 'يوم حقوق الإنسان' },
        rule: { type: 'fixed', month: 12, day: 10 }
      },
      {
        key: 'christmas',
        name: { en: 'Christmas Day', ar: 'عيد الميلاد' },
        rule: { type: 'fixed', month: 12, day: 25 }
      },
      {
        key: 'new-years-eve',
        name: { en: "New Year's Eve", ar: 'ليلة رأس السنة' },
        rule: { type: 'fixed', month: 12, day: 31 }
      }
    ]
  }
];

export const getPreset = (presetId) => HOLIDAY_PRESETS.find(preset => preset.id === presetId);
