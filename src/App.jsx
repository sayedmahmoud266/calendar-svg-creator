import React, { useState, useEffect } from 'react';
import ControlPanel from './components/ControlPanel';
import EventsManager from './components/EventsManager';
import PreviewSection from './components/PreviewSection';
import { useTranslation } from './translations';
import './App.css';

function App() {
  const currentYear = new Date().getFullYear();
  
  // State management
  const [year, setYear] = useState(currentYear);
  const [layout, setLayout] = useState('4x3');
  const [daysPosition, setDaysPosition] = useState('top');
  const [color, setColor] = useState('#667eea');
  const [dayNameFormat, setDayNameFormat] = useState('abbreviated');
  const [monthNameFormat, setMonthNameFormat] = useState('full');
  const [weekStartsOn, setWeekStartsOn] = useState(0); // 0 = Sunday
  const [language, setLanguage] = useState('en');
  const [events, setEvents] = useState([]);
  const [roundedCorners, setRoundedCorners] = useState(true);
  const [dayBorders, setDayBorders] = useState(false);
  const [daySpacing, setDaySpacing] = useState(true);
  const [pngQuality, setPngQuality] = useState('4k');
  
  const translations = useTranslation(language);
  
  // Update document direction for RTL support
  useEffect(() => {
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
  }, [language]);
  
  return (
    <div className="app">
      <header className="app-header">
        <h1>{translations.title}</h1>
        <p className="subtitle">
          {language === 'en' 
            ? 'Create beautiful, customizable yearly calendar SVG images'
            : 'إنشاء صور SVG تقويم سنوي جميلة وقابلة للتخصيص'}
        </p>
      </header>
      
      <main className="app-content">
        <ControlPanel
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
          setLanguage={setLanguage}
          roundedCorners={roundedCorners}
          setRoundedCorners={setRoundedCorners}
          dayBorders={dayBorders}
          setDayBorders={setDayBorders}
          daySpacing={daySpacing}
          setDaySpacing={setDaySpacing}
          pngQuality={pngQuality}
          setPngQuality={setPngQuality}
          translations={translations}
        />
        
        <EventsManager
          events={events}
          setEvents={setEvents}
          year={year}
          translations={translations}
        />
        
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
          pngQuality={pngQuality}
          translations={translations}
          language={language}
        />
      </main>
      
      <footer className="app-footer">
        <p>
          {language === 'en'
            ? '© 2026 Calendar SVG Creator. Built with React & Vite.'
            : '© 2026 منشئ تقويم SVG. تم البناء باستخدام React و Vite.'}
        </p>
      </footer>
    </div>
  );
}

export default App;
