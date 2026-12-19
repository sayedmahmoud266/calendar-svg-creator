import React, { useState, useEffect } from 'react';
import { generateYearCalendar, hasEvent, localizeDigits, formatDateRange, NOTES_LIMITS, TEXT_STYLE_LIMITS, MONTH_SPACING_LIMITS, TITLE_SPACING_LIMITS, CAPTION_SIZE_LIMITS } from '../utils/calendarUtils';
import { sortEvents } from '../utils/holidayUtils';
import { getFontStack, loadFont } from '../fonts';

const clampInt = (value, min, max, fallback) => {
  const number = parseInt(value, 10);
  if (!Number.isInteger(number)) return fallback;
  return Math.min(max, Math.max(min, number));
};

// Measure text with the same font the SVG uses, so table columns can be sized to their real content
let measureContext;
const measureText = (text, font) => {
  if (!measureContext) measureContext = document.createElement('canvas').getContext('2d');
  measureContext.font = font;
  return measureContext.measureText(text).width;
};

// Shorten text with "…" only if it is wider than maxWidth
const fitText = (text, maxWidth, font) => {
  if (measureText(text, font) <= maxWidth) return text;
  let low = 0;
  let high = text.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (measureText(`${text.slice(0, mid).trimEnd()}…`, font) <= maxWidth) low = mid;
    else high = mid - 1;
  }
  return `${text.slice(0, Math.max(1, low)).trimEnd()}…`;
};

const CalendarSVG = ({ 
  year, 
  layout, 
  daysPosition, 
  color, 
  dayNameFormat, 
  monthNameFormat, 
  weekStartsOn,
  events,
  roundedCorners,
  dayBorders,
  daySpacing,
  showEventsTable,
  eventsTableColumns,
  notesTable,
  fontId,
  textStyle,
  monthSpacing,
  titleSpacing,
  subtitle,
  footer,
  translations,
  language
}) => {
  const fontStack = getFontStack(fontId);
  
  
  // High visibility: text size, boldness and colour, for people who find the default numbers too small.
  // Day numbers grow the most; names and tables grow less so they still fit their boxes.
  const { size: sizeLimits, boldness: boldnessLimits } = TEXT_STYLE_LIMITS;
  const sizeScale = clampInt(textStyle?.size, sizeLimits.min, sizeLimits.max, 100) / 100;
  const boldness = clampInt(textStyle?.boldness, boldnessLimits.min, boldnessLimits.max, 0) / 100;
  const grow = (base, share = 1) => Math.round(base * (1 + (sizeScale - 1) * share) * 10) / 10;
  const text = {
    monthName: grow(18, 0.5),
    dayName: grow(10, 0.6),
    dayNumber: grow(12),
    table: grow(12, 0.5),
    ink: textStyle?.pureBlack ? '#000' : '#333'
  };
  // The bundled fonts only come in regular and bold, so boldness is added smoothly by outlining
  // each letter in its own colour. Works with every font and in the SVG, PNG and PDF downloads.
  const thicken = (fill, fontSize) =>
    boldness > 0
      ? { stroke: fill, strokeWidth: Math.round(fontSize * 0.08 * boldness * 100) / 100, strokeLinejoin: 'round' }
      : {};
  
  // Re-render once the chosen font has loaded, so the events table is measured with the real font
  const [, setFontsLoaded] = useState(0);
  useEffect(() => {
    let cancelled = false;
    loadFont(fontId).then(() => {
      if (!cancelled) setFontsLoaded(count => count + 1);
    });
    return () => {
      cancelled = true;
    };
  }, [fontId]);
  
  const months = generateYearCalendar(year, weekStartsOn);
  
  // Layout configuration
  const cols = layout === '4x3' ? 4 : 3;
  const rows = layout === '4x3' ? 3 : 4;
  const isRTL = language === 'ar';
  
  // SVG dimensions
  const monthWidth = 280;
  const monthHeight = daysPosition === 'top' ? 240 : 260;
  const padding = 20; // margin around the whole calendar
  // Space between the months (and between the months and the tables under them); 0 = they touch
  const gap = (padding * clampInt(monthSpacing, MONTH_SPACING_LIMITS.min, MONTH_SPACING_LIMITS.max, 100)) / 100;
  const totalWidth = cols * monthWidth + (cols - 1) * gap + 2 * padding;
  const contentWidth = totalWidth - 2 * padding;
  
  // Subtitle and footer sizes are a percentage of the normal day number size (12). Text too long
  // for the page is shrunk until it fits on one line.
  const captionSize = (caption, fallback, text, weight) => {
    const size = (12 * clampInt(caption?.size, CAPTION_SIZE_LIMITS.min, CAPTION_SIZE_LIMITS.max, fallback)) / 100;
    if (!text) return size;
    const width = measureText(text, `${weight} ${size}px ${fontStack}`);
    return width > contentWidth ? Math.floor((size * contentWidth * 10) / width) / 10 : size;
  };
  const subtitleText = subtitle?.text?.trim() || '';
  const subtitleSize = captionSize(subtitle, 150, subtitleText, 600);
  const footerText = footer?.enabled ? footer.text?.trim() || translations.footerDefault : '';
  const footerSize = captionSize(footer, 75, footerText, 'normal');
  
  // Year title: the space above and below it shrinks with the title spacing option. At 0 the year
  // keeps the calendar's normal edge margin above it and a small gap below it.
  const titleSize = 36;
  const titleScale = clampInt(titleSpacing, TITLE_SPACING_LIMITS.min, TITLE_SPACING_LIMITS.max, 100) / 100;
  const titleTop = padding + 17 * titleScale; // top of the digits
  const titleDigitsHeight = 26; // about 0.72 of the font size
  const titleY = titleTop + titleDigitsHeight / 2;
  let titleBottom = titleTop + titleDigitsHeight;
  // Optional subtitle, just under the year
  let subtitleY = 0;
  if (subtitleText) {
    const subtitleLine = subtitleSize * 1.3;
    titleBottom += 4 + 8 * titleScale;
    subtitleY = titleBottom + subtitleLine / 2;
    titleBottom += subtitleLine;
  }
  const monthsTop = titleBottom + 8 + 49 * titleScale; // 120 at normal spacing with no subtitle
  const monthsBottom = monthsTop + rows * monthHeight + (rows - 1) * gap;
  const sectionTitleHeight = 44;
  const sectionPadding = 16;
  
  // Events table: this year's events, flowing down then across several columns
  const yearStart = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;
  const tableEvents = showEventsTable
    ? sortEvents(events.filter(event => (event.endDate || event.startDate) >= yearStart && event.startDate <= yearEnd))
    : [];
  const eventColumns = clampInt(eventsTableColumns, 1, 4, 3);
  const eventRowsPerColumn = Math.ceil(tableEvents.length / eventColumns);
  const eventRowHeight = Math.round(text.table * 2);
  const eventsTableHeight = tableEvents.length > 0
    ? sectionTitleHeight + eventRowsPerColumn * eventRowHeight + sectionPadding
    : 0;
  
  // Notes table: an empty grid for handwritten dates or notes
  const notesRows = clampInt(notesTable?.rows, NOTES_LIMITS.rows.min, NOTES_LIMITS.rows.max, 5);
  const notesColumns = clampInt(notesTable?.columns, NOTES_LIMITS.columns.min, NOTES_LIMITS.columns.max, 3);
  const notesRowHeight = 34;
  const notesTableHeight = notesTable?.enabled
    ? sectionTitleHeight + notesRows * notesRowHeight + sectionPadding
    : 0;
  
  // Sections below the months (events table, notes table) stack downwards from here
  let cursorY = monthsBottom;
  const eventsTableY = cursorY + gap;
  if (eventsTableHeight) cursorY = eventsTableY + eventsTableHeight;
  const notesTableY = cursorY + gap;
  if (notesTableHeight) cursorY = notesTableY + notesTableHeight;
  
  // Footer: always the last line of the drawing (and moved to the bottom of the page in PDFs)
  const footerLine = footerSize * 1.5;
  const footerY = cursorY + 6 + footerLine / 2;
  const totalHeight = footerText ? cursorY + 6 + footerLine + 8 : cursorY + padding;
  
  // Get day names
  const getDayNames = () => {
    const days = translations.days[dayNameFormat];
    const orderedDays = [];
    for (let i = 0; i < 7; i++) {
      orderedDays.push(days[(weekStartsOn + i) % 7]);
    }
    return orderedDays;
  };
  
  const dayNames = getDayNames();
  
  // Day names on top grow with the text size only as far as their cells allow, so they never
  // run into each other (but never shrink below the normal size)
  if (daysPosition === 'top' && text.dayName > 10) {
    const dayCellWidth = (monthWidth - 20) / 7;
    const widest = Math.max(...dayNames.map(day => measureText(day, `600 ${text.dayName}px ${fontStack}`)));
    const fitting = text.dayName * (dayCellWidth - 4) / (widest + text.dayName * 0.08 * boldness);
    text.dayName = Math.max(10, Math.min(text.dayName, Math.floor(fitting * 10) / 10));
  }
  
  // Get month name
  const getMonthName = (monthIndex) => {
    return translations.months[monthNameFormat][monthIndex];
  };
  
  // Render a single month
  const renderMonth = (monthData, monthIndex) => {
    // For RTL, reverse the column order
    const visualCol = isRTL ? (cols - 1 - (monthIndex % cols)) : (monthIndex % cols);
    const row = Math.floor(monthIndex / cols);
    const x = padding + visualCol * (monthWidth + gap);
    const y = monthsTop + row * (monthHeight + gap);
    
    const cellSize = daysPosition === 'top' ? 32 : 30;
    const headerHeight = 35;
    const dayHeaderHeight = 20;
    
    // Calculate grid dimensions
    const sideOffset = daysPosition === 'side' ? Math.round(30 * text.dayName / 10) : 0;
    const topOffset = daysPosition === 'top' ? dayHeaderHeight : 0;
    const gridWidth = daysPosition === 'side' ? monthWidth - sideOffset - 20 : monthWidth - 20;
    const gridHeight = monthHeight - headerHeight - topOffset - 10;
    const cellWidth = gridWidth / 7;
    const cellHeight = gridHeight / 6;
    const borderRadius = roundedCorners ? 8 : 0;
    const dayCellRadius = roundedCorners ? 3 : 0;
    const spacing = daySpacing ? 2 : 0;
    
    return (
      <g key={monthIndex} transform={`translate(${x}, ${y})`}>
        {/* Month background */}
        <rect
          x="0"
          y="0"
          width={monthWidth}
          height={monthHeight}
          fill="white"
          stroke={color}
          strokeWidth="2"
          rx={borderRadius}
        />
        
        {/* Month name */}
        <text
          x={monthWidth / 2}
          y={headerHeight / 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={color}
          fontSize={text.monthName}
          fontWeight="bold"
          {...thicken(color, text.monthName)}
        >
          {getMonthName(monthData.month)}
        </text>
        
        {/* Day names header */}
        {daysPosition === 'top' && (
          <g transform={`translate(0, ${headerHeight})`}>
            {dayNames.map((day, i) => {
              // For RTL, reverse the visual position
              const visualIndex = isRTL ? (6 - i) : i;
              return (
                <text
                  key={i}
                  x={10 + visualIndex * cellWidth + cellWidth / 2}
                  y={dayHeaderHeight / 2}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={color}
                  fontSize={text.dayName}
                  fontWeight="600"
                  {...thicken(color, text.dayName)}
                >
                  {day}
                </text>
              );
            })}
          </g>
        )}
        
        {/* Calendar grid */}
        <g transform={`translate(${sideOffset}, ${headerHeight + topOffset})`}>
          {/* Day names on side */}
          {daysPosition === 'side' && (
            <g>
              {dayNames.map((day, i) => (
                <text
                  key={i}
                  x="-5"
                  y={i * cellHeight + cellHeight / 2}
                  textAnchor="end"
                  dominantBaseline="middle"
                  fill={color}
                  fontSize={text.dayName}
                  fontWeight="600"
                  {...thicken(color, text.dayName)}
                >
                  {day}
                </text>
              ))}
            </g>
          )}
          
          {/* Days */}
          {monthData.weeks.map((week, weekIndex) => (
            <g key={weekIndex}>
              {week.map((day, dayIndex) => {
                if (day === null) return null;
                
                const dayEvents = hasEvent(year, monthData.month, day, events);
                const hasEventFlag = dayEvents.length > 0;
                
                // Calculate position based on days position
                let cellX, cellY;
                // For RTL, reverse the column index
                const visualDayIndex = isRTL ? (6 - dayIndex) : dayIndex;
                
                if (daysPosition === 'top') {
                  // Days on top: grid is column-based (dayIndex = column, weekIndex = row)
                  cellX = 10 + visualDayIndex * cellWidth;
                  cellY = weekIndex * cellHeight;
                } else {
                  // Days on side: grid is row-based (dayIndex = row, weekIndex determines which week)
                  // We need to find which day of week this is
                  const dayOfWeek = visualDayIndex;
                  cellX = 10 + dayOfWeek * cellWidth;
                  cellY = weekIndex * cellHeight;
                }
                
                // Check if this is a weekend
                // If week starts on Saturday (6): Weekend is Friday (5) & Saturday (6)
                // Otherwise: Weekend is Saturday (6) & Sunday (0)
                const actualDayOfWeek = (weekStartsOn + dayIndex) % 7;
                const isWeekend = weekStartsOn === 6
                  ? (actualDayOfWeek === 5 || actualDayOfWeek === 6) // Friday & Saturday
                  : (actualDayOfWeek === 0 || actualDayOfWeek === 6); // Saturday & Sunday
                
                return (
                  <g key={dayIndex}>
                    <rect
                      x={cellX}
                      y={cellY}
                      width={cellWidth - spacing}
                      height={cellHeight - spacing}
                      fill={hasEventFlag ? color : (isWeekend ? color : 'transparent')}
                      opacity={hasEventFlag ? 0.2 : (isWeekend ? 0.1 : 1)}
                      stroke={dayBorders || hasEventFlag || isWeekend ? color : 'none'}
                      strokeWidth="1"
                      rx={dayCellRadius}
                    />
                    <text
                      x={cellX + (cellWidth - spacing) / 2}
                      y={cellY + (cellHeight - spacing) / 2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={hasEventFlag ? color : text.ink}
                      fontSize={text.dayNumber}
                      fontWeight={hasEventFlag ? 'bold' : 'normal'}
                      {...thicken(hasEventFlag ? color : text.ink, text.dayNumber)}
                    >
                      {localizeDigits(day, language)}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}
        </g>
      </g>
    );
  };
  
  // A white panel with a centred title, matching the month boxes
  const renderSectionFrame = (height, title) => (
    <>
      <rect
        x="0"
        y="0"
        width={contentWidth}
        height={height}
        fill="white"
        stroke={color}
        strokeWidth="2"
        rx={roundedCorners ? 8 : 0}
      />
      <text
        x={contentWidth / 2}
        y={sectionTitleHeight / 2 + 2}
        textAnchor="middle"
        dominantBaseline="middle"
        fill={color}
        fontSize={text.monthName}
        fontWeight="bold"
        {...thicken(color, text.monthName)}
      >
        {title}
      </text>
    </>
  );
  
  const renderEventsTable = () => {
    const columnWidth = (contentWidth - sectionPadding * 2) / eventColumns;
    const markerSize = 10;
    const dateX = 8 + markerSize + 8;
    const dateFont = `bold ${text.table}px ${fontStack}`;
    const nameFont = `${text.table}px ${fontStack}`;
    // Explicit LTR so text anchors behave the same in the preview (inside an RTL page) and in exported files
    const anchor = isRTL ? 'end' : 'start';
    
    const rowsData = tableEvents.map((event, i) => ({
      event,
      column: Math.floor(i / eventRowsPerColumn),
      row: i % eventRowsPerColumn,
      name: event.name?.[language] || event.description,
      date: formatDateRange(event.startDate, event.endDate, translations, language, {
        monthFormat: isRTL ? 'full' : 'abbreviated',
        showYear: false
      })
    }));
    
    // Each column's date part is only as wide as its longest date; names get the rest
    const nameXByColumn = Array.from({ length: eventColumns }, (_, column) => {
      const widest = Math.max(0, ...rowsData.filter(r => r.column === column).map(r => measureText(r.date, dateFont)));
      return dateX + Math.ceil(widest) + 10;
    });
    
    return (
      <g transform={`translate(${padding}, ${eventsTableY})`} direction="ltr">
        {renderSectionFrame(eventsTableHeight, translations.events)}
        {rowsData.map(({ event, column, row, name, date }) => {
          const visualColumn = isRTL ? eventColumns - 1 - column : column;
          const left = sectionPadding + visualColumn * columnWidth;
          const top = sectionTitleHeight + row * eventRowHeight;
          const middle = top + eventRowHeight / 2;
          // Positions measured from the column's leading edge (left in English, right in Arabic)
          const at = (offset) => (isRTL ? left + columnWidth - offset : left + offset);
          const nameX = nameXByColumn[column];
          
          return (
            <g key={event.id}>
              {row % 2 === 0 && (
                <rect
                  x={left + 2}
                  y={top + 1}
                  width={columnWidth - 4}
                  height={eventRowHeight - 2}
                  fill={color}
                  opacity="0.05"
                  rx={roundedCorners ? 3 : 0}
                />
              )}
              <rect
                x={isRTL ? at(8) - markerSize : at(8)}
                y={middle - markerSize / 2}
                width={markerSize}
                height={markerSize}
                fill={color}
                fillOpacity="0.2"
                stroke={color}
                strokeWidth="1"
                rx={roundedCorners ? 2 : 0}
              />
              <text
                x={at(dateX)}
                y={middle}
                textAnchor={anchor}
                dominantBaseline="middle"
                fill={color}
                fontSize={text.table}
                fontWeight="bold"
                {...thicken(color, text.table)}
              >
                {date}
              </text>
              <text
                x={at(nameX)}
                y={middle}
                textAnchor={anchor}
                dominantBaseline="middle"
                fill={text.ink}
                fontSize={text.table}
                {...thicken(text.ink, text.table)}
              >
                {fitText(name, columnWidth - nameX - 8, nameFont)}
              </text>
            </g>
          );
        })}
      </g>
    );
  };
  
  const renderNotesTable = () => {
    const gridWidth = contentWidth - sectionPadding * 2;
    const gridHeight = notesRows * notesRowHeight;
    const cellWidth = gridWidth / notesColumns;
    const title = notesTable.title?.trim() || translations.notesDefaultTitle;
    
    return (
      <g transform={`translate(${padding}, ${notesTableY})`}>
        {renderSectionFrame(notesTableHeight, title)}
        <g transform={`translate(${sectionPadding}, ${sectionTitleHeight})`} stroke={color} strokeWidth="1">
          <rect x="0" y="0" width={gridWidth} height={gridHeight} fill="none" rx={roundedCorners ? 3 : 0} />
          {Array.from({ length: notesRows - 1 }, (_, i) => (
            <line key={`r${i}`} x1="0" x2={gridWidth} y1={(i + 1) * notesRowHeight} y2={(i + 1) * notesRowHeight} strokeOpacity="0.5" />
          ))}
          {Array.from({ length: notesColumns - 1 }, (_, i) => (
            <line key={`c${i}`} x1={(i + 1) * cellWidth} x2={(i + 1) * cellWidth} y1="0" y2={gridHeight} strokeOpacity="0.5" />
          ))}
        </g>
      </g>
    );
  };
  
  return (
    <svg
      width={totalWidth}
      height={totalHeight}
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      xmlns="http://www.w3.org/2000/svg"
      // Set here so downloaded SVG/PNG/PDF files use the same font as the preview
      fontFamily={fontStack}
    >
      {/* Background */}
      <rect data-role="background" width={totalWidth} height={totalHeight} fill="#f8f9fa" />
      
      {/* Everything except the footer (moved as one piece when a PDF page is taller than the calendar) */}
      <g data-role="content">
        {/* Title */}
        <text
          x={totalWidth / 2}
          y={titleY}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={color}
          fontSize={titleSize}
          fontWeight="bold"
        >
          {localizeDigits(year, language)}
        </text>
      
        {/* Subtitle */}
        {subtitleText && (
          <text
            x={totalWidth / 2}
            y={subtitleY}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={color}
            fontSize={subtitleSize}
            fontWeight="600"
            {...thicken(color, subtitleSize)}
          >
            {subtitleText}
          </text>
        )}
      
        {/* Months */}
        {months.map((monthData, index) => renderMonth(monthData, index))}
      
        {/* Events & holidays table */}
        {eventsTableHeight > 0 && renderEventsTable()}
      
        {/* Empty notes table */}
        {notesTableHeight > 0 && renderNotesTable()}
      </g>
      
      {/* Footer */}
      {footerText && (
        <g data-role="footer">
          <text
            x={totalWidth / 2}
            y={footerY}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#777"
            fontSize={footerSize}
          >
            {footerText}
          </text>
        </g>
      )}
    </svg>
  );
};

export default CalendarSVG;
