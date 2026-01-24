/**
 * Utility functions for the application
 */

/**
 * Convert a date string from the database to a format suitable for date inputs (YYYY-MM-DD)
 * This properly handles timezone conversions to avoid off-by-one errors
 */
export function formatDateForInput(dateString: string): string {
  // If already in YYYY-MM-DD format, return as-is
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return dateString;
  }

  // Parse the date string and create a Date object
  const date = new Date(dateString);

  // Use UTC methods to avoid timezone issues
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

/**
 * Convert a date input value (YYYY-MM-DD) to an ISO string for database storage
 * This ensures the date is stored consistently regardless of timezone
 */
export function formatDateForStorage(dateInputValue: string): string {
  // The date input value is already in YYYY-MM-DD format
  // We just return it as-is since Supabase will handle the rest
  return dateInputValue;
}

/**
 * Format a date string for display to users
 */
export function formatDateForDisplay(dateString: string): string {
  // If in YYYY-MM-DD format, parse it without timezone conversion
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    const [year, month, day] = dateString.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  // Otherwise parse as ISO string
  const date = new Date(dateString);
  // Use UTC to avoid timezone shifts
  return new Date(date.getTime() + date.getTimezoneOffset() * 60000).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}
