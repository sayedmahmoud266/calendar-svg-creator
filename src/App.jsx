import React, { useEffect } from 'react';
import ControlPanel from './components/ControlPanel';
import EventsManager from './components/EventsManager';
import PreviewSection from './components/PreviewSection';
import { useTranslation } from './translations';
import { refreshHolidayEvents } from './utils/holidayUtils';
import { usePersistentState, oneOf, isBoolean, detectLanguage, clearSettings } from './utils/storage';
import { FONT_OPTIONS } from './fonts';
import {
  DEFAULT_TEXT_STYLE,
  TEXT_STYLE_LIMITS,
  DEFAULT_MONTH_SPACING,
  MONTH_SPACING_LIMITS,
  DEFAULT_TITLE_SPACING,
  TITLE_SPACING_LIMITS,
  CAPTION_SIZE_LIMITS,
  DEFAULT_SUBTITLE,
  DEFAULT_FOOTER
} from './utils/calendarUtils';
import './App.css';

const DEFAULT_YEAR = 2027;
const DEFAULT_NOTES_TABLE = { enabled: false, rows: 5, columns: 3, title: '' };

// Checks for values restored from localStorage (anything invalid falls back to the default)
const validYear = (value) => {
  const year = parseInt(value, 10);
  return Number.isInteger(year) && year >= 1900 && year <= 2100 ? value : undefined;
};
const validColor = (value) => (/^#[0-9a-f]{6}$/i.test(value) ? value : undefined);
const validEvents = (value) =>
  Array.isArray(value) && value.every(event => event && typeof event.startDate === 'string') ? value : undefined;
const validNotesTable = (value) =>
  value && typeof value === 'object' ? { ...DEFAULT_NOTES_TABLE, ...value } : undefined;
const nameFormat = oneOf('full', 'abbreviated', 'initials');
const SIDEBAR_TABS = ['general', 'events', 'export'];
const clampToLimit = (value, { min, max }, fallback) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
const validMonthSpacing = (value) => clampToLimit(value, MONTH_SPACING_LIMITS, undefined);
const validTitleSpacing = (value) => clampToLimit(value, TITLE_SPACING_LIMITS, undefined);
// Subtitle and footer: { text, size } (+ enabled for the footer); bad fields fall back to the defaults
const validCaption = (defaults) => (value) =>
  value && typeof value === 'object'
    ? {
        ...defaults,
        ...(typeof value.enabled === 'boolean' && 'enabled' in defaults ? { enabled: value.enabled } : {}),
        text: typeof value.text === 'string' ? value.text : defaults.text,
        size: clampToLimit(value.size, CAPTION_SIZE_LIMITS, defaults.size)
      }
    : undefined;
const validTextStyle = (value) =>
  value && typeof value === 'object'
    ? {
        size: clampToLimit(value.size, TEXT_STYLE_LIMITS.size, DEFAULT_TEXT_STYLE.size),
        boldness: clampToLimit(value.boldness, TEXT_STYLE_LIMITS.boldness, DEFAULT_TEXT_STYLE.boldness),
        pureBlack: typeof value.pureBlack === 'boolean' ? value.pureBlack : DEFAULT_TEXT_STYLE.pureBlack
      }
    : undefined;

function App() {
  // All options are saved in localStorage and restored on the next visit
  const [year, setYear] = usePersistentState('year', DEFAULT_YEAR, validYear);
  const [layout, setLayout] = usePersistentState('layout', '4x3', oneOf('4x3', '3x4'));
  const [daysPosition, setDaysPosition] = usePersistentState('daysPosition', 'top', oneOf('top', 'side'));
  const [color, setColor] = usePersistentState('color', '#667eea', validColor);
  const [dayNameFormat, setDayNameFormat] = usePersistentState('dayNameFormat', 'abbreviated', nameFormat);
  const [monthNameFormat, setMonthNameFormat] = usePersistentState('monthNameFormat', 'full', nameFormat);
  const [weekStartsOn, setWeekStartsOn] = usePersistentState('weekStartsOn', 6, oneOf(0, 1, 6)); // 6 = Saturday
  // Until the user picks a language, follow the browser's preferred language
  const [language, setLanguage] = usePersistentState('language', detectLanguage, oneOf('en', 'ar'));
  const [events, setEvents] = usePersistentState('events', [], validEvents);
  const [roundedCorners, setRoundedCorners] = usePersistentState('roundedCorners', true, isBoolean);
  const [dayBorders, setDayBorders] = usePersistentState('dayBorders', false, isBoolean);
  const [daySpacing, setDaySpacing] = usePersistentState('daySpacing', true, isBoolean);
  const [fontId, setFontId] = usePersistentState('font', 'system', oneOf(...FONT_OPTIONS.map(font => font.id)));
  // Bigger, bolder, pure black text for people who find the default numbers too small
  const [textStyle, setTextStyle] = usePersistentState('textStyle', DEFAULT_TEXT_STYLE, validTextStyle);
  const [monthSpacing, setMonthSpacing] = usePersistentState('monthSpacing', DEFAULT_MONTH_SPACING, validMonthSpacing);
  const [titleSpacing, setTitleSpacing] = usePersistentState('titleSpacing', DEFAULT_TITLE_SPACING, validTitleSpacing);
  const [subtitle, setSubtitle] = usePersistentState('subtitle', DEFAULT_SUBTITLE, validCaption(DEFAULT_SUBTITLE));
  const [footer, setFooter] = usePersistentState('footer', DEFAULT_FOOTER, validCaption(DEFAULT_FOOTER));
  const [pngQuality, setPngQuality] = usePersistentState('pngQuality', '4k', oneOf('hd', '2k', '4k', '8k'));
  const [pdfSize, setPdfSize] = usePersistentState('pdfSize', 'a4', oneOf('a3', 'a4', 'a5'));
  const [pdfOrientation, setPdfOrientation] = usePersistentState('pdfOrientation', 'auto', oneOf('auto', 'portrait', 'landscape'));
  const [showEventsTable, setShowEventsTable] = usePersistentState('showEventsTable', false, isBoolean);
  const [eventsTableColumns, setEventsTableColumns] = usePersistentState('eventsTableColumns', 3, oneOf(1, 2, 3, 4));
  const [notesTable, setNotesTable] = usePersistentState('notesTable', DEFAULT_NOTES_TABLE, validNotesTable);
  // Which sidebar tab is open, and whether the preview fits the whole calendar on screen or fills the width
  const [sidebarTab, setSidebarTab] = usePersistentState('sidebarTab', 'general', oneOf(...SIDEBAR_TABS));
  const [previewFit, setPreviewFit] = usePersistentState('previewFit', 'screen', oneOf('screen', 'width'));

  const translations = useTranslation(language);

  // Update document direction and language for RTL support
  useEffect(() => {
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  // Put every option back to its default (events are kept) and reload
  const handleResetOptions = () => {
    if (!window.confirm(translations.confirmResetOptions)) return;
    clearSettings(['events']);
    window.location.reload();
  };

  // Recalculate preset holiday dates (e.g. Eid, Sham El-Nessim) when the year changes
  useEffect(() => {
    const numericYear = parseInt(year, 10);
    if (!Number.isInteger(numericYear)) return;
    setEvents(prev => refreshHolidayEvents(prev, numericYear));
  }, [year]);

  const tabLabels = {
    general: translations.tabGeneral,
    events: translations.events,
    export: translations.tabExport
  };

  return (
    <div className="app">
      {/* Options: scrolls on its own, next to the preview */}
      <aside className="sidebar">
        <header className="sidebar-header">
          <div className="sidebar-title">
            <h1>{translations.title}</h1>
            <p className="subtitle">{translations.subtitle}</p>
          </div>
          <div className="sidebar-actions">
            <select
              aria-label={translations.language}
              className="language-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
            <button type="button" className="reset-btn" onClick={handleResetOptions}>
              ↺ {translations.resetOptions}
            </button>
          </div>
        </header>

        <nav className="sidebar-tabs" role="tablist">
          {SIDEBAR_TABS.map(tab => (
            <button
              key={tab}
              type="button"
              role="tab"
              id={`tab-${tab}`}
              aria-selected={sidebarTab === tab}
              aria-controls="sidebar-panel"
              className={`sidebar-tab${sidebarTab === tab ? ' active' : ''}`}
              onClick={() => setSidebarTab(tab)}
            >
              {tabLabels[tab]}
            </button>
          ))}
        </nav>

        <div className="sidebar-body" id="sidebar-panel" role="tabpanel" aria-labelledby={`tab-${sidebarTab}`}>
          {sidebarTab === 'events' ? (
            <EventsManager
              events={events}
              setEvents={setEvents}
              year={year}
              translations={translations}
              language={language}
            />
          ) : (
            <ControlPanel
              section={sidebarTab}
              year={year}
              setYear={setYear}
              layout={layout}
              setLayout={setLayout}
              daysPosition={daysPosition}
              setDaysPosition={setDaysPosition}
              color={color}
              setColor={setColor}
              dayNameFormat={dayNameFormat}
              setDayNameFormat={setDayNameFormat}
              monthNameFormat={monthNameFormat}
              setMonthNameFormat={setMonthNameFormat}
              weekStartsOn={weekStartsOn}
              setWeekStartsOn={setWeekStartsOn}
              language={language}
              roundedCorners={roundedCorners}
              setRoundedCorners={setRoundedCorners}
              dayBorders={dayBorders}
              setDayBorders={setDayBorders}
              daySpacing={daySpacing}
              setDaySpacing={setDaySpacing}
              fontId={fontId}
              setFontId={setFontId}
              textStyle={textStyle}
              setTextStyle={setTextStyle}
              monthSpacing={monthSpacing}
              setMonthSpacing={setMonthSpacing}
              titleSpacing={titleSpacing}
              setTitleSpacing={setTitleSpacing}
              subtitle={subtitle}
              setSubtitle={setSubtitle}
              footer={footer}
              setFooter={setFooter}
              pngQuality={pngQuality}
              setPngQuality={setPngQuality}
              showEventsTable={showEventsTable}
              setShowEventsTable={setShowEventsTable}
              eventsTableColumns={eventsTableColumns}
              setEventsTableColumns={setEventsTableColumns}
              notesTable={notesTable}
              setNotesTable={setNotesTable}
              pdfSize={pdfSize}
              setPdfSize={setPdfSize}
              pdfOrientation={pdfOrientation}
              setPdfOrientation={setPdfOrientation}
              translations={translations}
            />
          )}
        </div>
      </aside>

      {/* Preview: always in view while options change */}
      <main className="workspace">
        <PreviewSection
          year={year}
          layout={layout}
          daysPosition={daysPosition}
          color={color}
          dayNameFormat={dayNameFormat}
          monthNameFormat={monthNameFormat}
          weekStartsOn={weekStartsOn}
          events={events}
          roundedCorners={roundedCorners}
          dayBorders={dayBorders}
          daySpacing={daySpacing}
          showEventsTable={showEventsTable}
          eventsTableColumns={eventsTableColumns}
          notesTable={notesTable}
          fontId={fontId}
          textStyle={textStyle}
          monthSpacing={monthSpacing}
          titleSpacing={titleSpacing}
          subtitle={subtitle}
          footer={footer}
          pngQuality={pngQuality}
          pdfSize={pdfSize}
          pdfOrientation={pdfOrientation}
          previewFit={previewFit}
          setPreviewFit={setPreviewFit}
          translations={translations}
          language={language}
        />

        <footer className="app-footer">
          <p>{translations.footer}</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
