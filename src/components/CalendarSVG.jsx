import React from 'react';
import { generateYearCalendar, hasEvent } from '../utils/calendarUtils';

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
  translations,
  language
}) => {
  const months = generateYearCalendar(year, weekStartsOn);
  
  // Layout configuration
  const cols = layout === '4x3' ? 4 : 3;
  const rows = layout === '4x3' ? 3 : 4;
  const isRTL = language === 'ar';
  
  // SVG dimensions
  const monthWidth = 280;
  const monthHeight = daysPosition === 'top' ? 240 : 260;
  const padding = 20;
  const totalWidth = cols * monthWidth + (cols + 1) * padding;
  const totalHeight = rows * monthHeight + (rows + 1) * padding + 80 + padding; // Extra space for title + bottom padding
  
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
  
  // Get month name
  const getMonthName = (monthIndex) => {
    return translations.months[monthNameFormat][monthIndex];
  };
  
  // Render a single month
  const renderMonth = (monthData, monthIndex) => {
    // For RTL, reverse the column order
    const visualCol = isRTL ? (cols - 1 - (monthIndex % cols)) : (monthIndex % cols);
    const row = Math.floor(monthIndex / cols);
    const x = padding + visualCol * (monthWidth + padding);
    const y = 100 + padding + row * (monthHeight + padding);
    
    const cellSize = daysPosition === 'top' ? 32 : 30;
    const headerHeight = 35;
    const dayHeaderHeight = 20;
    
    // Calculate grid dimensions
    const sideOffset = daysPosition === 'side' ? 30 : 0;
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
          fontSize="18"
          fontWeight="bold"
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
                  fontSize="10"
                  fontWeight="600"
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
                  fontSize="10"
                  fontWeight="600"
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
                      fill={hasEventFlag ? color : '#333'}
                      fontSize="12"
                      fontWeight={hasEventFlag ? 'bold' : 'normal'}
                    >
                      {day}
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
  
  return (
    <svg
      width={totalWidth}
      height={totalHeight}
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      xmlns="http://www.w3.org/2000/svg"
      style={{ maxWidth: '100%', height: 'auto' }}
    >
      {/* Background */}
      <rect width={totalWidth} height={totalHeight} fill="#f8f9fa" />
      
      {/* Title */}
      <text
        x={totalWidth / 2}
        y="50"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={color}
        fontSize="36"
        fontWeight="bold"
      >
        {year}
      </text>
      
      {/* Months */}
      {months.map((monthData, index) => renderMonth(monthData, index))}
    </svg>
  );
};

export default CalendarSVG;
