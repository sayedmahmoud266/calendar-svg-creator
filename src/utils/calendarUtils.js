/**
 * Get the number of days in a month
 */
export const getDaysInMonth = (year, month) => {
  return new Date(year, month + 1, 0).getDate();
};

/**
 * Get the day of week for the first day of a month (0 = Sunday, 6 = Saturday)
 */
export const getFirstDayOfMonth = (year, month) => {
  return new Date(year, month, 1).getDay();
};

/**
 * Generate calendar data for a year
 */
export const generateYearCalendar = (year, weekStartsOn = 0) => {
  const months = [];
  
  for (let month = 0; month < 12; month++) {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    
    // Adjust first day based on week start preference
    let adjustedFirstDay = (firstDay - weekStartsOn + 7) % 7;
    
    const weeks = [];
    let currentWeek = new Array(7).fill(null);
    let dayCounter = 1;
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dayOfWeek = (adjustedFirstDay + day - 1) % 7;
      
      if (dayOfWeek === 0 && day !== 1) {
        weeks.push([...currentWeek]);
        currentWeek = new Array(7).fill(null);
      }
      
      currentWeek[dayOfWeek] = day;
      
      if (day === daysInMonth) {
        weeks.push([...currentWeek]);
      }
    }
    
    months.push({
      month,
      weeks,
      daysInMonth,
      firstDay: adjustedFirstDay
    });
  }
  
  return months;
};

/**
 * Check if a date has an event
 */
export const hasEvent = (year, month, day, events) => {
  return events.filter(event => {
    const eventDate = new Date(event.startDate);
    const eventEndDate = event.endDate ? new Date(event.endDate) : eventDate;
    const checkDate = new Date(year, month, day);
    
    return checkDate >= eventDate && checkDate <= eventEndDate;
  });
};

/**
 * Format date as YYYY-MM-DD
 */
export const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Format date range for display
 */
export const formatDateRange = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : null;
  
  if (!end || start.getTime() === end.getTime()) {
    return formatDate(start);
  }
  
  return `${formatDate(start)} to ${formatDate(end)}`;
};
