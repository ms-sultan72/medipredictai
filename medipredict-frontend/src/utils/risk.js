// Risk levels: green = low, amber = moderate, red = high, grey = not enough information.
export const LEVELS = {
  high: { label: 'High risk', short: 'High', tone: 'bad', segments: 3, color: '#DC2626', text: 'text-bad' },
  moderate: { label: 'Moderate risk', short: 'Moderate', tone: 'warn', segments: 2, color: '#F59E0B', text: 'text-warn' },
  low: { label: 'Low risk', short: 'Low', tone: 'ok', segments: 1, color: '#16A34A', text: 'text-ok' },
  unknown: { label: 'Not enough information', short: 'Not assessed', tone: 'neutral', segments: 0, color: 'var(--color-line)', text: 'text-muted' },
}

export const SHORT_NAMES = {
  diabetes: 'Diabetes',
  cardio: 'Heart disease',
  kidney: 'Kidney disease',
}
