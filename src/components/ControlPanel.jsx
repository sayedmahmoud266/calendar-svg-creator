import React from 'react';
import {
  NOTES_LIMITS,
  TEXT_STYLE_LIMITS,
  DEFAULT_TEXT_STYLE,
  MONTH_SPACING_LIMITS,
  TITLE_SPACING_LIMITS,
  CAPTION_SIZE_LIMITS,
  localizeDigits
} from '../utils/calendarUtils';
import { FONT_OPTIONS, getFontStack } from '../fonts';
import './ControlPanel.css';

/** A titled group of options in the sidebar */
const Section = ({ title, children }) => (
  <section className="options-section">
    <h3>{title}</h3>
    <div className="options-section-body">{children}</div>
  </section>
);

/** Radio buttons for a list of { value, label } choices */
const RadioGroup = ({ name, value, onChange, options, inline = false }) => (
  <div className={`radio-group${inline ? ' inline' : ''}`}>
    {options.map(option => (
      <label className="radio-label" key={String(option.value)}>
        <input
          type="radio"
          name={name}
          checked={value === option.value}
          onChange={() => onChange(option.value)}
        />
        <span>{option.label}</span>
      </label>
    ))}
  </div>
);

/**
 * A labelled slider showing its value as a percentage. `zeroLabel` replaces "0%" (e.g. "None").
 */
const Slider = ({ id, label, value, onChange, limits, language, zeroLabel }) => (
  <div className="control-group">
    <label htmlFor={id} className="slider-label">
      {label}
      <output htmlFor={id}>
        {value === 0 && zeroLabel ? zeroLabel : `${localizeDigits(value, language)}%`}
      </output>
    </label>
    <input
      type="range"
      id={id}
      min={limits.min}
      max={limits.max}
      step={limits.step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  </div>
);

const YesNo = ({ name, value, onChange, translations }) => (
  <RadioGroup
    name={name}
    value={value}
    onChange={onChange}
    inline
    options={[
      { value: true, label: translations.yes },
      { value: false, label: translations.no }
    ]}
  />
);

/**
 * The options shown in the sidebar. `section` picks which tab's options to show:
 * 'general' (how the calendar looks) or 'export' (download settings).
 */
const ControlPanel = ({
  section,
  year,
  setYear,
  layout,
  setLayout,
  daysPosition,
  setDaysPosition,
  color,
  setColor,
  dayNameFormat,
  setDayNameFormat,
  monthNameFormat,
  setMonthNameFormat,
  weekStartsOn,
  setWeekStartsOn,
  language,
  roundedCorners,
  setRoundedCorners,
  dayBorders,
  setDayBorders,
  daySpacing,
  setDaySpacing,
  fontId,
  setFontId,
  textStyle,
  setTextStyle,
  monthSpacing,
  setMonthSpacing,
  titleSpacing,
  setTitleSpacing,
  subtitle,
  setSubtitle,
  footer,
  setFooter,
  pngQuality,
  setPngQuality,
  showEventsTable,
  setShowEventsTable,
  eventsTableColumns,
  setEventsTableColumns,
  notesTable,
  setNotesTable,
  pdfSize,
  setPdfSize,
  pdfOrientation,
  setPdfOrientation,
  translations
}) => {
  const currentYear = new Date().getFullYear();

  const handleYearChange = (e) => {
    const value = e.target.value;
    if (value === '' || (parseInt(value) >= 1900 && parseInt(value) <= 2100)) {
      setYear(value);
    }
  };

  const nameFormats = (
    <>
      <option value="full">{translations.full}</option>
      <option value="abbreviated">{translations.abbreviated}</option>
      <option value="initials">{translations.initials}</option>
    </>
  );

  const textStyleIsDefault =
    textStyle.size === DEFAULT_TEXT_STYLE.size &&
    textStyle.boldness === DEFAULT_TEXT_STYLE.boldness &&
    textStyle.pureBlack === DEFAULT_TEXT_STYLE.pureBlack;

  if (section === 'export') {
    return (
      <div className="control-panel">
        <p className="control-hint">{translations.exportHint}</p>

        <Section title={translations.downloadPNG}>
          <div className="control-group">
            <label htmlFor="pngQuality">{translations.pngQuality}</label>
            <select id="pngQuality" value={pngQuality} onChange={(e) => setPngQuality(e.target.value)}>
              <option value="hd">{translations.quality_hd}</option>
              <option value="2k">{translations.quality_2k}</option>
              <option value="4k">{translations.quality_4k}</option>
              <option value="8k">{translations.quality_8k}</option>
            </select>
          </div>
        </Section>

        <Section title={translations.downloadPDF}>
          <div className="control-group">
            <label htmlFor="pdfSize">{translations.pdfSize}</label>
            <select id="pdfSize" value={pdfSize} onChange={(e) => setPdfSize(e.target.value)}>
              <option value="a3">{translations.size_a3}</option>
              <option value="a4">{translations.size_a4}</option>
              <option value="a5">{translations.size_a5}</option>
            </select>
          </div>
          <div className="control-group">
            <label htmlFor="pdfOrientation">{translations.pdfOrientation}</label>
            <select id="pdfOrientation" value={pdfOrientation} onChange={(e) => setPdfOrientation(e.target.value)}>
              <option value="auto">{translations.orientationAuto}</option>
              <option value="portrait">{translations.portrait}</option>
              <option value="landscape">{translations.landscape}</option>
            </select>
          </div>
        </Section>
      </div>
    );
  }

  return (
    <div className="control-panel">
      {/* Year and week */}
      <Section title={translations.sectionYearWeek}>
        <div className="control-row">
          <div className="control-group">
            <label htmlFor="year">{translations.year}</label>
            <input
              type="number"
              id="year"
              value={year}
              onChange={handleYearChange}
              min="1900"
              max="2100"
              placeholder={currentYear}
            />
          </div>
          <div className="control-group">
            <label htmlFor="weekStart">{translations.weekStartsOn}</label>
            <select id="weekStart" value={weekStartsOn} onChange={(e) => setWeekStartsOn(parseInt(e.target.value))}>
              <option value="0">{translations.sunday}</option>
              <option value="1">{translations.monday}</option>
              <option value="6">{translations.saturday}</option>
            </select>
          </div>
        </div>
      </Section>

      {/* Page layout */}
      <Section title={translations.sectionLayout}>
        <div className="control-group">
          <label>{translations.layout}</label>
          <RadioGroup
            name="layout"
            value={layout}
            onChange={setLayout}
            options={[
              { value: '4x3', label: translations.layout4x3 },
              { value: '3x4', label: translations.layout3x4 }
            ]}
          />
        </div>
        <div className="control-group">
          <label>{translations.daysPosition}</label>
          <RadioGroup
            name="daysPosition"
            value={daysPosition}
            onChange={setDaysPosition}
            inline
            options={[
              { value: 'top', label: translations.daysTop },
              { value: 'side', label: translations.daysSide }
            ]}
          />
        </div>
        <Slider
          id="monthSpacing"
          label={translations.monthSpacing}
          value={monthSpacing}
          onChange={setMonthSpacing}
          limits={MONTH_SPACING_LIMITS}
          language={language}
          zeroLabel={translations.none}
        />
      </Section>

      {/* Year title, subtitle and footer */}
      <Section title={translations.sectionTitles}>
        <div className="control-group">
          <label htmlFor="subtitle">{translations.calendarSubtitle}</label>
          <input
            type="text"
            id="subtitle"
            value={subtitle.text}
            placeholder={translations.subtitlePlaceholder}
            onChange={(e) => setSubtitle({ ...subtitle, text: e.target.value })}
          />
          <p className="control-hint">{translations.subtitleHint}</p>
        </div>
        {subtitle.text.trim() && (
          <Slider
            id="subtitleSize"
            label={translations.subtitleSize}
            value={subtitle.size}
            onChange={(size) => setSubtitle({ ...subtitle, size })}
            limits={CAPTION_SIZE_LIMITS}
            language={language}
          />
        )}
        <Slider
          id="titleSpacing"
          label={translations.titleSpacing}
          value={titleSpacing}
          onChange={setTitleSpacing}
          limits={TITLE_SPACING_LIMITS}
          language={language}
          zeroLabel={translations.minimum}
        />
        <div className="control-group">
          <label>{translations.calendarFooter}</label>
          <YesNo
            name="footer"
            value={footer.enabled}
            onChange={(enabled) => setFooter({ ...footer, enabled })}
            translations={translations}
          />
          {footer.enabled && (
            <div className="sub-settings">
              <label htmlFor="footerText">
                {translations.footerText}
                <input
                  type="text"
                  id="footerText"
                  value={footer.text}
                  placeholder={translations.footerDefault}
                  onChange={(e) => setFooter({ ...footer, text: e.target.value })}
                />
              </label>
              <Slider
                id="footerSize"
                label={translations.footerSize}
                value={footer.size}
                onChange={(size) => setFooter({ ...footer, size })}
                limits={CAPTION_SIZE_LIMITS}
                language={language}
              />
              <p className="control-hint">{translations.footerHint}</p>
            </div>
          )}
        </div>
      </Section>

      {/* Text and font */}
      <Section title={translations.sectionText}>
        <div className="control-group">
          <label htmlFor="calendarFont">{translations.calendarFont}</label>
          <select
            id="calendarFont"
            value={fontId}
            onChange={(e) => setFontId(e.target.value)}
            style={{ fontFamily: getFontStack(fontId) }}
          >
            {FONT_OPTIONS.map(font => (
              <option key={font.id} value={font.id} style={{ fontFamily: getFontStack(font.id) }}>
                {font.label[language]}
              </option>
            ))}
          </select>
        </div>
        <div className="control-row">
          <div className="control-group">
            <label htmlFor="dayFormat">{translations.dayNameFormat}</label>
            <select id="dayFormat" value={dayNameFormat} onChange={(e) => setDayNameFormat(e.target.value)}>
              {nameFormats}
            </select>
          </div>
          <div className="control-group">
            <label htmlFor="monthFormat">{translations.monthNameFormat}</label>
            <select id="monthFormat" value={monthNameFormat} onChange={(e) => setMonthNameFormat(e.target.value)}>
              {nameFormats}
            </select>
          </div>
        </div>
      </Section>

      {/* High visibility: text size, boldness and colour */}
      <Section title={translations.highVisibility}>
        <p className="control-hint">{translations.highVisibilityHint}</p>
        <Slider
          id="textSize"
          label={translations.textSize}
          value={textStyle.size}
          onChange={(size) => setTextStyle({ ...textStyle, size })}
          limits={TEXT_STYLE_LIMITS.size}
          language={language}
        />
        <Slider
          id="textBoldness"
          label={translations.textBoldness}
          value={textStyle.boldness}
          onChange={(boldness) => setTextStyle({ ...textStyle, boldness })}
          limits={TEXT_STYLE_LIMITS.boldness}
          language={language}
          zeroLabel={translations.normal}
        />
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={textStyle.pureBlack}
            onChange={(e) => setTextStyle({ ...textStyle, pureBlack: e.target.checked })}
          />
          {translations.pureBlackText}
        </label>
        <button
          type="button"
          className="link-btn"
          onClick={() => setTextStyle(DEFAULT_TEXT_STYLE)}
          disabled={textStyleIsDefault}
        >
          {translations.resetTextStyle}
        </button>
      </Section>

      {/* Colours and style */}
      <Section title={translations.sectionStyle}>
        <div className="control-group">
          <label htmlFor="color">{translations.colorScheme}</label>
          <div className="color-picker-wrapper">
            <input type="color" id="color" value={color} onChange={(e) => setColor(e.target.value)} />
            <span className="color-value">{color}</span>
          </div>
        </div>
        <div className="control-group">
          <label>{translations.roundedCorners}</label>
          <YesNo name="roundedCorners" value={roundedCorners} onChange={setRoundedCorners} translations={translations} />
        </div>
        <div className="control-group">
          <label>{translations.dayBorders}</label>
          <YesNo name="dayBorders" value={dayBorders} onChange={setDayBorders} translations={translations} />
        </div>
        <div className="control-group">
          <label>{translations.daySpacing}</label>
          <YesNo name="daySpacing" value={daySpacing} onChange={setDaySpacing} translations={translations} />
        </div>
      </Section>

      {/* Tables under the calendar */}
      <Section title={translations.sectionExtras}>
        <div className="control-group">
          <label>{translations.showEventsTable}</label>
          <YesNo name="showEventsTable" value={showEventsTable} onChange={setShowEventsTable} translations={translations} />
          {showEventsTable && (
            <div className="sub-settings">
              <label htmlFor="eventsTableColumns">
                {translations.eventsTableColumns}
                <select
                  id="eventsTableColumns"
                  value={eventsTableColumns}
                  onChange={(e) => setEventsTableColumns(parseInt(e.target.value, 10))}
                >
                  {[1, 2, 3, 4].map(count => (
                    <option key={count} value={count}>{localizeDigits(count, language)}</option>
                  ))}
                </select>
              </label>
            </div>
          )}
        </div>

        <div className="control-group">
          <label>{translations.notesTable}</label>
          <YesNo
            name="notesTable"
            value={notesTable.enabled}
            onChange={(enabled) => setNotesTable({ ...notesTable, enabled })}
            translations={translations}
          />
          {notesTable.enabled && (
            <div className="sub-settings">
              <div className="control-row">
                <label htmlFor="notesRows">
                  {translations.notesRows}
                  <input
                    type="number"
                    id="notesRows"
                    min={NOTES_LIMITS.rows.min}
                    max={NOTES_LIMITS.rows.max}
                    value={notesTable.rows}
                    onChange={(e) => setNotesTable({ ...notesTable, rows: e.target.value })}
                  />
                </label>
                <label htmlFor="notesColumns">
                  {translations.notesColumns}
                  <input
                    type="number"
                    id="notesColumns"
                    min={NOTES_LIMITS.columns.min}
                    max={NOTES_LIMITS.columns.max}
                    value={notesTable.columns}
                    onChange={(e) => setNotesTable({ ...notesTable, columns: e.target.value })}
                  />
                </label>
              </div>
              <label htmlFor="notesTitle">
                {translations.notesTitle}
                <input
                  type="text"
                  id="notesTitle"
                  value={notesTable.title}
                  placeholder={translations.notesDefaultTitle}
                  onChange={(e) => setNotesTable({ ...notesTable, title: e.target.value })}
                />
              </label>
            </div>
          )}
        </div>
      </Section>
    </div>
  );
};

export default ControlPanel;
