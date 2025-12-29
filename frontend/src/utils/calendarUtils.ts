/**
 * Calendar utility functions
 * Pure functions for date manipulation and validation
 */

/**
 * Get the number of days in a given month
 */
export const getDaysInMonth = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

/**
 * Get the day of week (0-6) for the first day of a given month
 */
export const getFirstDayOfMonth = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
};

/**
 * Format a Date object to YYYY-MM-DD string format
 */
export const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Format a date string to a human-readable format in Portuguese
 */
export const formatDateDisplay = (dateString: string): string => {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('pt-BR', { 
    day: '2-digit', 
    month: 'long', 
    year: 'numeric' 
  });
};

/**
 * Get the month name and year in Portuguese
 */
export const getMonthName = (date: Date): string => {
  return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
};

/**
 * Get abbreviated weekday names in Portuguese
 */
export const getWeekDayNames = (): string[] => {
  return ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
};

/**
 * Check if two dates are the same day
 */
export const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

/**
 * Check if a date is today
 */
export const isToday = (date: Date): boolean => {
  const today = new Date();
  return isSameDay(date, today);
};

/**
 * Get the minimum allowed date for calendar items
 * Returns 2025-01-01 if current year < 2025, otherwise first day of current month
 */
export const getMinDate = (): string => {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  
  // If current year is less than 2025, use 2025-01-01
  if (currentYear < 2025) {
    return '2025-01-01';
  }
  
  // If we're in 2025 or later, use the first day of current month
  return formatDate(new Date(currentYear, currentMonth, 1));
};

/**
 * Validate if a date string is valid for calendar items
 * @param dateString - Date in YYYY-MM-DD format
 * @param allowPast - If true, allows past months of current year (for notes)
 * @returns true if date is valid
 */
export const isValidEventDate = (dateString: string, allowPast: boolean = false): boolean => {
  const date = new Date(dateString + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  
  // Minimum year is 2025 (for both events and notes)
  if (date.getFullYear() < 2025) {
    return false;
  }
  
  // If allowPast is false (event), cannot be before current month
  if (!allowPast) {
    if (date.getFullYear() === currentYear) {
      if (date.getMonth() < currentMonth) {
        return false;
      }
    }
  }
  
  // If allowPast is true (note), can be in any month of current year (even past)
  // But cannot be in years before current year
  if (allowPast) {
    if (date.getFullYear() < currentYear) {
      return false;
    }
    // If it's in current year, can be in any month
  }
  
  return true;
};

/**
 * Detect if an item should be a note or event based on date
 * Past dates = note, today or future = event
 */
export const detectItemType = (dateString: string): 'event' | 'note' => {
  const date = new Date(dateString + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // If date is in the past, it's a note
  if (date < today) {
    return 'note';
  }
  
  // If it's today or future, it's an event
  return 'event';
};

