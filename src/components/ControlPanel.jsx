import React from 'react';
import { NOTES_LIMITS, TEXT_STYLE_LIMITS, DEFAULT_TEXT_STYLE, localizeDigits } from '../utils/calendarUtils';
import { FONT_OPTIONS, getFontStack } from '../fonts';
import './ControlPanel.css';

const ControlPanel = ({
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
  setLanguage,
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
  onResetOptions,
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

  return (
    <div className="control-panel">
      <div className="panel-header">
        <h2>{translations.customization}</h2>
        <div className="panel-header-actions">
          <div className="language-selector">
            <label htmlFor="language">{translations.language}: </label>
            <select id="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
          </div>
          <button type="button" className="reset-btn" onClick={onResetOptions}>
            ↺ {translations.resetOptions}
          </button>
        </div>
      </div>

      <div className="controls-grid">
        {/* Year Input */}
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

        {/* Layout */}
        <div className="control-group">
          <label>{translations.layout}</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                value="4x3"
                checked={layout === '4x3'}
                onChange={(e) => setLayout(e.target.value)}
              />
              <span>{translations.layout4x3}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="3x4"
                checked={layout === '3x4'}
                onChange={(e) => setLayout(e.target.value)}
              />
              <span>{translations.layout3x4}</span>
            </label>
          </div>
        </div>

        {/* Days Position */}
        <div className="control-group">
          <label>{translations.daysPosition}</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                value="top"
                checked={daysPosition === 'top'}
                onChange={(e) => setDaysPosition(e.target.value)}
              />
              <span>{translations.daysTop}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="side"
                checked={daysPosition === 'side'}
                onChange={(e) => setDaysPosition(e.target.value)}
              />
              <span>{translations.daysSide}</span>
            </label>
          </div>
        </div>

        {/* Color Picker */}
        <div className="control-group">
          <label htmlFor="color">{translations.colorScheme}</label>
          <div className="color-picker-wrapper">
            <input
              type="color"
              id="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
            <span className="color-value">{color}</span>
          </div>
        </div>

        {/* Calendar Font */}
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

        {/* High Visibility: text size, boldness and colour */}
        <div className="control-group">
          <label>{translations.highVisibility}</label>
          <div className="notes-settings">
            <label htmlFor="textSize">
              <span className="slider-label">
                {translations.textSize}
                <output htmlFor="textSize">{localizeDigits(textStyle.size, language)}%</output>
              </span>
              <input
                type="range"
                id="textSize"
                min={TEXT_STYLE_LIMITS.size.min}
                max={TEXT_STYLE_LIMITS.size.max}
                step={TEXT_STYLE_LIMITS.size.step}
                value={textStyle.size}
                onChange={(e) => setTextStyle({ ...textStyle, size: Number(e.target.value) })}
              />
            </label>
            <label htmlFor="textBoldness">
              <span className="slider-label">
                {translations.textBoldness}
                <output htmlFor="textBoldness">
                  {textStyle.boldness === 0 ? translations.normal : `${localizeDigits(textStyle.boldness, language)}%`}
                </output>
              </span>
              <input
                type="range"
                id="textBoldness"
                min={TEXT_STYLE_LIMITS.boldness.min}
                max={TEXT_STYLE_LIMITS.boldness.max}
                step={TEXT_STYLE_LIMITS.boldness.step}
                value={textStyle.boldness}
                onChange={(e) => setTextStyle({ ...textStyle, boldness: Number(e.target.value) })}
              />
            </label>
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
              disabled={
                textStyle.size === DEFAULT_TEXT_STYLE.size &&
                textStyle.boldness === DEFAULT_TEXT_STYLE.boldness &&
                textStyle.pureBlack === DEFAULT_TEXT_STYLE.pureBlack
              }
            >
              {translations.resetTextStyle}
            </button>
          </div>
          <small className="control-hint">{translations.highVisibilityHint}</small>
        </div>

        {/* Day Name Format */}
        <div className="control-group">
          <label htmlFor="dayFormat">{translations.dayNameFormat}</label>
          <select
            id="dayFormat"
            value={dayNameFormat}
            onChange={(e) => setDayNameFormat(e.target.value)}
          >
            <option value="full">{translations.full}</option>
            <option value="abbreviated">{translations.abbreviated}</option>
            <option value="initials">{translations.initials}</option>
          </select>
        </div>

        {/* Month Name Format */}
        <div className="control-group">
          <label htmlFor="monthFormat">{translations.monthNameFormat}</label>
          <select
            id="monthFormat"
            value={monthNameFormat}
            onChange={(e) => setMonthNameFormat(e.target.value)}
          >
            <option value="full">{translations.full}</option>
            <option value="abbreviated">{translations.abbreviated}</option>
            <option value="initials">{translations.initials}</option>
          </select>
        </div>

        {/* Week Starts On */}
        <div className="control-group">
          <label htmlFor="weekStart">{translations.weekStartsOn}</label>
          <select
            id="weekStart"
            value={weekStartsOn}
            onChange={(e) => setWeekStartsOn(parseInt(e.target.value))}
          >
            <option value="0">{translations.sunday}</option>
            <option value="1">{translations.monday}</option>
            <option value="6">{translations.saturday}</option>
          </select>
        </div>

        {/* Rounded Corners */}
        <div className="control-group">
          <label>{translations.roundedCorners}</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                value="true"
                checked={roundedCorners === true}
                onChange={() => setRoundedCorners(true)}
              />
              <span>{translations.yes}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="false"
                checked={roundedCorners === false}
                onChange={() => setRoundedCorners(false)}
              />
              <span>{translations.no}</span>
            </label>
          </div>
        </div>

        {/* Day Borders */}
        <div className="control-group">
          <label>{translations.dayBorders}</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                value="true"
                checked={dayBorders === true}
                onChange={() => setDayBorders(true)}
              />
              <span>{translations.yes}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="false"
                checked={dayBorders === false}
                onChange={() => setDayBorders(false)}
              />
              <span>{translations.no}</span>
            </label>
          </div>
        </div>

        {/* Day Spacing */}
        <div className="control-group">
          <label>{translations.daySpacing}</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                value="true"
                checked={daySpacing === true}
                onChange={() => setDaySpacing(true)}
              />
              <span>{translations.yes}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="false"
                checked={daySpacing === false}
                onChange={() => setDaySpacing(false)}
              />
              <span>{translations.no}</span>
            </label>
          </div>
        </div>

        {/* Events Table Under Calendar */}
        <div className="control-group">
          <label>{translations.showEventsTable}</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                name="showEventsTable"
                checked={showEventsTable === true}
                onChange={() => setShowEventsTable(true)}
              />
              <span>{translations.yes}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="showEventsTable"
                checked={showEventsTable === false}
                onChange={() => setShowEventsTable(false)}
              />
              <span>{translations.no}</span>
            </label>
          </div>
          {showEventsTable && (
            <div className="notes-settings">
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

        {/* Notes Table */}
        <div className="control-group">
          <label>{translations.notesTable}</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                name="notesTable"
                checked={notesTable.enabled === true}
                onChange={() => setNotesTable({ ...notesTable, enabled: true })}
              />
              <span>{translations.yes}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="notesTable"
                checked={notesTable.enabled === false}
                onChange={() => setNotesTable({ ...notesTable, enabled: false })}
              />
              <span>{translations.no}</span>
            </label>
          </div>
          {notesTable.enabled && (
            <div className="notes-settings">
              <div className="notes-size">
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

        {/* PNG Quality */}
        <div className="control-group">
          <label htmlFor="pngQuality">{translations.pngQuality}</label>
          <select
            id="pngQuality"
            value={pngQuality}
            onChange={(e) => setPngQuality(e.target.value)}
          >
            <option value="hd">{translations.quality_hd}</option>
            <option value="2k">{translations.quality_2k}</option>
            <option value="4k">{translations.quality_4k}</option>
            <option value="8k">{translations.quality_8k}</option>
          </select>
        </div>

        {/* PDF Page Size */}
        <div className="control-group">
          <label htmlFor="pdfSize">{translations.pdfSize}</label>
          <select
            id="pdfSize"
            value={pdfSize}
            onChange={(e) => setPdfSize(e.target.value)}
          >
            <option value="a3">{translations.size_a3}</option>
            <option value="a4">{translations.size_a4}</option>
            <option value="a5">{translations.size_a5}</option>
          </select>
        </div>

        {/* PDF Orientation */}
        <div className="control-group">
          <label htmlFor="pdfOrientation">{translations.pdfOrientation}</label>
          <select
            id="pdfOrientation"
            value={pdfOrientation}
            onChange={(e) => setPdfOrientation(e.target.value)}
          >
            <option value="auto">{translations.orientationAuto}</option>
            <option value="portrait">{translations.portrait}</option>
            <option value="landscape">{translations.landscape}</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
