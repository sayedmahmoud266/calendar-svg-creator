import React from 'react';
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
  pngQuality,
  setPngQuality,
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
        <div className="language-selector">
          <label>{translations.language}: </label>
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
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
              <span>{translations.full === 'Full' ? 'Yes' : 'نعم'}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="false"
                checked={roundedCorners === false}
                onChange={() => setRoundedCorners(false)}
              />
              <span>{translations.full === 'Full' ? 'No' : 'لا'}</span>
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
              <span>{translations.full === 'Full' ? 'Yes' : 'نعم'}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="false"
                checked={dayBorders === false}
                onChange={() => setDayBorders(false)}
              />
              <span>{translations.full === 'Full' ? 'No' : 'لا'}</span>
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
              <span>{translations.full === 'Full' ? 'Yes' : 'نعم'}</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                value="false"
                checked={daySpacing === false}
                onChange={() => setDaySpacing(false)}
              />
              <span>{translations.full === 'Full' ? 'No' : 'لا'}</span>
            </label>
          </div>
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
      </div>
    </div>
  );
};

export default ControlPanel;
