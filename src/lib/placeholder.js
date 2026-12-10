// A value still wrapped in [brackets] has not been filled in by the owner yet.
export function isPlaceholder(value) {
  return typeof value === 'string' && /^\[.*\]$/s.test(value.trim())
}

export function isFilled(value) {
  return typeof value === 'string' && value.trim() !== '' && !isPlaceholder(value)
}
