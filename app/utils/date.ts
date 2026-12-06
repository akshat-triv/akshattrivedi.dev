/**
 * Formats a publication date for article listings.
 * ISO date-only strings (YYYY-MM-DD) are treated as UTC calendar days
 * so the displayed day does not shift across time zones.
 */
export function formatArticleDate(value: string | Date): string {
  const date = toUtcCalendarDate(value)

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

/**
 * Formats an ISO comment timestamp for display (local timezone).
 */
export function formatCommentDate(value: string): string {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) {
    return ''
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

function toUtcCalendarDate(value: string | Date): Date {
  if (value instanceof Date) {
    return value
  }

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch
    return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)))
  }

  return new Date(value)
}
