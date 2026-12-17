import React, { useState, useMemo } from 'react';
import { formatDateRange, localizeDigits } from '../utils/calendarUtils';
import { HOLIDAY_PRESETS, getPreset } from '../data/holidays';
import { buildHolidayEvents, getHolidayOccurrences, sortEvents } from '../utils/holidayUtils';
import './EventsManager.css';

const defaultSelection = (presetId) =>
  getPreset(presetId).holidays
    .filter(holiday => holiday.defaultSelected !== false)
    .map(holiday => holiday.key);

const EventsManager = ({ events, setEvents, year, translations, language }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [presetId, setPresetId] = useState(HOLIDAY_PRESETS[0].id);
  const [selectedKeys, setSelectedKeys] = useState(() => defaultSelection(HOLIDAY_PRESETS[0].id));

  const numericYear = parseInt(year, 10);
  const validYear = Number.isInteger(numericYear);
  const preset = getPreset(presetId);

  // Holidays of the chosen list with their dates for the selected year, in date order
  const presetHolidays = useMemo(() => {
    if (!validYear) return [];
    return preset.holidays
      .map(holiday => ({ ...holiday, occurrences: getHolidayOccurrences(holiday.rule, numericYear) }))
      .sort((a, b) => (a.occurrences[0]?.startDate || '').localeCompare(b.occurrences[0]?.startDate || ''));
  }, [preset, numericYear, validYear]);

  const addedKeys = new Set(
    events.filter(event => event.holiday?.presetId === presetId).map(event => event.holiday.key)
  );
  const keysToAdd = selectedKeys.filter(key => !addedKeys.has(key));

  const handlePresetChange = (id) => {
    setPresetId(id);
    setSelectedKeys(defaultSelection(id));
  };

  const toggleHoliday = (key) => {
    setSelectedKeys(keys => (keys.includes(key) ? keys.filter(k => k !== key) : [...keys, key]));
  };

  const handleAddHolidays = () => {
    if (!validYear || keysToAdd.length === 0) return;
    setEvents([...events, ...buildHolidayEvents(presetId, keysToAdd, numericYear)]);
  };

  const handleRemovePreset = () => {
    setEvents(events.filter(event => event.holiday?.presetId !== presetId));
  };

  const handleAddEvent = (e) => {
    e.preventDefault();

    if (!startDate || !description.trim()) {
      return;
    }

    const newEvent = {
      id: Date.now(),
      startDate,
      endDate: endDate && endDate !== startDate ? endDate : null,
      description: description.trim()
    };

    setEvents([...events, newEvent]);
    setStartDate('');
    setEndDate('');
    setDescription('');
  };

  const handleDeleteEvent = (id) => {
    setEvents(events.filter(event => event.id !== id));
  };

  const eventLabel = (event) => {
    const name = event.name?.[language] || event.description;
    if (!event.holiday) return name;
    const presetName = getPreset(event.holiday.presetId)?.name[language];
    return `${name} (${presetName})`;
  };

  return (
    <div className="events-manager">
      <h2>{translations.events}</h2>

      {/* Prepared holiday lists */}
      <section className="holiday-presets">
        <h3>{translations.holidayPresets}</h3>
        <p className="hint">{translations.holidayPresetsHint}</p>

        <div className="preset-tabs" role="tablist">
          {HOLIDAY_PRESETS.map(p => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={p.id === presetId}
              className={`preset-tab ${p.id === presetId ? 'active' : ''}`}
              onClick={() => handlePresetChange(p.id)}
            >
              {p.name[language]}
            </button>
          ))}
        </div>

        <div className="preset-actions-top">
          <button type="button" className="link-btn" onClick={() => setSelectedKeys(preset.holidays.map(h => h.key))}>
            {translations.selectAll}
          </button>
          <button type="button" className="link-btn" onClick={() => setSelectedKeys([])}>
            {translations.selectNone}
          </button>
        </div>

        <ul className="holiday-list">
          {presetHolidays.map(holiday => {
            const isAdded = addedKeys.has(holiday.key);
            return (
              <li key={holiday.key} className={isAdded ? 'is-added' : ''}>
                <label>
                  <input
                    type="checkbox"
                    checked={isAdded || selectedKeys.includes(holiday.key)}
                    disabled={isAdded}
                    onChange={() => toggleHoliday(holiday.key)}
                  />
                  <span className="holiday-name">{holiday.name[language]}</span>
                  <span className="holiday-date">
                    {holiday.occurrences
                      .map(o => formatDateRange(o.startDate, o.endDate, translations, language))
                      .join(' · ')}
                  </span>
                  {isAdded && <span className="added-badge">✓ {translations.added}</span>}
                </label>
              </li>
            );
          })}
        </ul>

        <div className="preset-actions">
          <button
            type="button"
            className="add-event-btn"
            onClick={handleAddHolidays}
            disabled={keysToAdd.length === 0}
          >
            {translations.addSelectedHolidays} ({localizeDigits(keysToAdd.length, language)})
          </button>
          {addedKeys.size > 0 && (
            <button type="button" className="secondary-btn" onClick={handleRemovePreset}>
              {translations.removePresetHolidays}
            </button>
          )}
        </div>

        <p className="holiday-note">{translations.holidayNote}</p>
      </section>

      {/* Custom events */}
      <h3>{translations.customEvent}</h3>
      <form onSubmit={handleAddEvent} className="event-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="startDate">{translations.eventDate}</label>
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endDate">{translations.eventEndDate}</label>
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="description">{translations.eventDescription}</label>
          <input
            type="text"
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={translations.eventDescription}
            required
          />
        </div>

        <button type="submit" className="add-event-btn">
          {translations.addEvent}
        </button>
      </form>

      {events.length > 0 ? (
        <div className="events-table-wrapper">
          <table className="events-table">
            <thead>
              <tr>
                <th>{translations.date}</th>
                <th>{translations.description}</th>
                <th>
                  <button type="button" className="link-btn" onClick={() => setEvents([])}>
                    {translations.clearAllEvents}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {sortEvents(events).map((event) => (
                <tr key={event.id}>
                  <td className="date-cell">{formatDateRange(event.startDate, event.endDate, translations, language)}</td>
                  <td>{eventLabel(event)}</td>
                  <td>
                    <button
                      onClick={() => handleDeleteEvent(event.id)}
                      className="delete-btn"
                      aria-label={translations.delete}
                    >
                      {translations.delete}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="no-events">{translations.noEvents}</p>
      )}
    </div>
  );
};

export default EventsManager;
