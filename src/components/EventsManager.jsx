import React, { useState } from 'react';
import { formatDateRange } from '../utils/calendarUtils';
import './EventsManager.css';

const EventsManager = ({ events, setEvents, year, translations }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  
  const handleAddEvent = (e) => {
    e.preventDefault();
    
    if (!startDate || !description.trim()) {
      return;
    }
    
    const newEvent = {
      id: Date.now(),
      startDate,
      endDate: endDate || null,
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
  
  return (
    <div className="events-manager">
      <h2>{translations.events}</h2>
      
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
                <th></th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event.id}>
                  <td>{formatDateRange(event.startDate, event.endDate)}</td>
                  <td>{event.description}</td>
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
