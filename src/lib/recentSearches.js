const SEARCHES_KEY  = "clipfarm_recent_searches"
const COUNTS_KEY    = "clipfarm_search_counts"
const PREVIEWED_KEY = "clipfarm_clips_previewed"

// ── Recent searches ───────────────────────────────────────

export const addRecentSearch = (query) => {
  if (!query.trim()) return
  const stored  = localStorage.getItem(SEARCHES_KEY)
  const current = stored ? JSON.parse(stored) : []
  const updated = [query, ...current.filter(s => s !== query)].slice(0, 6)
  localStorage.setItem(SEARCHES_KEY, JSON.stringify(updated))
}

export const getRecentSearches = () => {
  const stored = localStorage.getItem(SEARCHES_KEY)
  return stored ? JSON.parse(stored) : []
}

export const clearRecentSearches = () => {
  localStorage.removeItem(SEARCHES_KEY)
}

// ── Search count tracking (per day) ──────────────────────

export const incrementSearchCount = () => {
  const today   = new Date().toDateString()
  const stored  = JSON.parse(localStorage.getItem(COUNTS_KEY) || "{}")
  stored[today] = (stored[today] || 0) + 1
  localStorage.setItem(COUNTS_KEY, JSON.stringify(stored))
}

export const getSearchesToday = () => {
  const today  = new Date().toDateString()
  const stored = JSON.parse(localStorage.getItem(COUNTS_KEY) || "{}")
  return stored[today] || 0
}

// ── Clips previewed counter ───────────────────────────────

export const incrementClipsPreviewed = () => {
  const count = parseInt(localStorage.getItem(PREVIEWED_KEY) || "0")
  localStorage.setItem(PREVIEWED_KEY, String(count + 1))
}

export const getClipsPreviewed = () => {
  return parseInt(localStorage.getItem(PREVIEWED_KEY) || "0")
}
