import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useSavedClips } from '../context/SavedClipsContext';
import { addRecentSearch, incrementSearchCount } from '../lib/recentSearches';
import Sidebar from '../components/shared/Sidebar';
import BottomNav from '../components/shared/BottomNav';
import PageTransition from '../components/shared/PageTransition';

// ── Constants ─────────────────────────────────────────────

const DURATION_OPTIONS = [
  { label: "Any Duration",      value: "any"    },
  { label: "Short (< 4 min)",   value: "short"  },
  { label: "Medium (4–20 min)", value: "medium" },
  { label: "Long (> 20 min)",   value: "long"   },
]

const QUALITY_OPTIONS = [
  { label: "All Quality", value: "any" },
  { label: "4K / HD",     value: "hd"  },
  { label: "SD Only",     value: "sd"  },
]

// ── PlatformBadge ─────────────────────────────────────────

const PlatformBadge = ({ platform }) => {
  if (platform === "Vimeo") {
    return (
      <span className="bg-black/60 backdrop-blur text-[9px] font-bold px-2 py-1 rounded text-white flex items-center gap-1">
        <i className="fa-brands fa-vimeo-v text-blue-400" />
        Vimeo
      </span>
    )
  }
  return (
    <span className="bg-black/60 backdrop-blur text-[9px] font-bold px-2 py-1 rounded text-white flex items-center gap-1">
      <i className="fa-brands fa-youtube text-red-500" />
      YouTube
    </span>
  )
}

// ── Helpers ───────────────────────────────────────────────

const formatViews = (views) => {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M views`
  if (views >= 1_000)     return `${(views / 1_000).toFixed(0)}K views`
  return `${views} views`
}

const formatDuration = (iso) => {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return "0:00"
  const h = parseInt(match[1] || 0)
  const m = parseInt(match[2] || 0)
  const s = parseInt(match[3] || 0)
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  return `${m}:${String(s).padStart(2, "0")}`
}

// ── Component ─────────────────────────────────────────────

const SearchResults = () => {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [results,    setResults]    = useState([])
  const [loading,    setLoading]    = useState(false)
  const [error,      setError]      = useState("")
  const [query,      setQuery]      = useState(searchParams.get("q") || "")
  const [viewMode,   setViewMode]   = useState("grid")
  const [openFilter, setOpenFilter] = useState(null)

  const [filters, setFilters] = useState({
    duration:   "any",
    definition: "any",
    platform:   "all",
  })

  const { toggleSaveClip, isSaved } = useSavedClips()

  // ── Search ────────────────────────────────────────────────
  const search = async (searchQuery, activeFilters = filters) => {
    if (!searchQuery.trim()) return

    setLoading(true)
    setError("")
    setResults([])

    addRecentSearch(searchQuery)
    incrementSearchCount()

    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token

      const resolvedPlatform = activeFilters.platform === "all"
        ? "youtube"
        : activeFilters.platform.toLowerCase()

      const params = new URLSearchParams({
        q:         searchQuery,
        maxResults: 12,
        platform:  resolvedPlatform,
        ...(activeFilters.duration   !== "any" && { videoDuration:   activeFilters.duration   }),
        ...(activeFilters.definition !== "any" && { videoDefinition: activeFilters.definition }),
      })

      const apiUrl = import.meta.env.VITE_API_URL
      if (!apiUrl) throw new Error("API URL not configured. Set VITE_API_URL in your environment.")

      const response = await fetch(
        `${apiUrl}/api/search?${params}`,
        { headers: { Authorization: `Bearer ${token}`, 'ngrok-skip-browser-warning': 'true' } }
      )

      const data = await response.json()
      if (!response.ok) throw new Error(data.details || data.error || "Search failed")

      setResults(data.results)
    } catch (err) {
      const msg = err.message || "Search failed"
      const hint = msg === "Failed to fetch"
        ? "Cannot reach the API server. Check VITE_API_URL and that the server is reachable."
        : msg
      setError(hint)
    } finally {
      setLoading(false)
    }
  }

  // Auto-search on page load
  useEffect(() => {
    const q = searchParams.get("q")
    if (q) { setQuery(q); search(q) }
  }, [])

  // Re-search when filters change (only if there's already a query)
  useEffect(() => {
    const q = searchParams.get("q")
    if (q) search(q, filters)
  }, [filters])

  // ── Handlers ──────────────────────────────────────────────
  const handleSearch = (e) => {
    e?.preventDefault()
    if (!query.trim()) return
    setSearchParams({ q: query })
    search(query)
  }

  const setFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setOpenFilter(null)
  }

  const clearFilters = () => {
    setFilters({ duration: "any", definition: "any", platform: "all" }) // platform stays "all" (YouTube)
  }

  const hasActiveFilters = () =>
    filters.duration   !== "any" ||
    filters.definition !== "any"

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClick = () => setOpenFilter(null)
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const durationLabel = DURATION_OPTIONS.find(o => o.value === filters.duration)?.label  ?? "Duration"
  const qualityLabel  = QUALITY_OPTIONS.find(o  => o.value === filters.definition)?.label ?? "Quality"

  return (
    <PageTransition>
      <div className="flex h-screen overflow-hidden bg-[#0a0a0f]">
        <Sidebar />

        <main className="flex-1 overflow-y-auto grid-bg scrollbar-hide pb-20 lg:pb-0">
          {/* Sticky Header */}
          <header className="sticky top-0 z-10 bg-[#0a0a0f]/95 backdrop-blur-md px-4 lg:px-8 py-3 lg:py-4 border-b border-white/5">
            {/* Search Bar + platform pills on same row on mobile */}
            <div className="max-w-5xl mx-auto w-full">
              <form onSubmit={handleSearch}>
                <div className="flex items-center gap-3 glass-panel rounded-xl px-4 py-2.5 border border-white/10 focus-within:border-[#00f2ff]/40 transition-colors duration-200">
                  <i className="fa-solid fa-magnifying-glass text-slate-500 text-sm flex-shrink-0" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSearch(e);
                    }}
                    placeholder="Describe what you're looking for..."
                    className="flex-1 bg-transparent text-white text-sm placeholder-slate-600 outline-none focus:outline-none focus:ring-0 border-none focus:border-none"
                  />
                  <button
                    type="submit"
                    className="w-8 h-8 rounded-xl bg-[#00f2ff] text-black flex items-center justify-center flex-shrink-0 hover:brightness-110 transition-all outline-none focus:outline-none focus:ring-0"
                  >
                    <i className="fa-solid fa-arrow-right text-sm" />
                  </button>
                </div>
              </form>
            </div>

            {/* Filter row */}
            <div className="max-w-5xl mx-auto w-full flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-2 md:pt-4">
              <div className="flex items-center gap-2">

                {/* Duration filter */}
                <div className="relative" onMouseDown={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => setOpenFilter(openFilter === "duration" ? null : "duration")}
                    className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 transition-all outline-none focus:outline-none focus:ring-0 ${
                      filters.duration !== "any"
                        ? "bg-[#00f2ff]/10 text-[#00f2ff] border border-[#00f2ff]/30"
                        : "bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10"
                    }`}
                  >
                    {filters.duration === "any" ? "Duration" : `Duration: ${durationLabel}`}
                    <i className="fa-solid fa-chevron-down text-[10px]" />
                  </button>
                  {openFilter === "duration" && (
                    <div className="absolute top-full left-0 mt-2 w-52 glass-panel rounded-xl p-2 shadow-2xl border border-white/10 z-50">
                      {DURATION_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => setFilter("duration", opt.value)}
                          className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all outline-none focus:outline-none focus:ring-0 ${
                            filters.duration === opt.value
                              ? "text-[#00f2ff] bg-[#00f2ff]/10"
                              : "text-slate-400 hover:text-white hover:bg-white/5"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Quality filter — YouTube only */}
                {filters.platform !== "vimeo" && (
                  <div className="relative" onMouseDown={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setOpenFilter(openFilter === "quality" ? null : "quality")}
                      className={`px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 transition-all outline-none focus:outline-none focus:ring-0 ${
                        filters.definition !== "any"
                          ? "bg-[#00f2ff]/10 text-[#00f2ff] border border-[#00f2ff]/30"
                          : "bg-white/5 border border-white/10 text-slate-400 hover:bg-white/10"
                      }`}
                    >
                      {filters.definition === "any" ? "Quality" : `Quality: ${qualityLabel}`}
                      <i className="fa-solid fa-chevron-down text-[10px]" />
                    </button>
                    {openFilter === "quality" && (
                      <div className="absolute top-full left-0 mt-2 w-40 glass-panel rounded-xl p-2 shadow-2xl border border-white/10 z-50">
                        {QUALITY_OPTIONS.map((opt) => (
                          <button
                            key={opt.value}
                            onClick={() => setFilter("definition", opt.value)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all outline-none focus:outline-none focus:ring-0 ${
                              filters.definition === opt.value
                                ? "text-[#00f2ff] bg-[#00f2ff]/10"
                                : "text-slate-400 hover:text-white hover:bg-white/5"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right side */}
              <div className="flex items-center gap-3">
                {results.length > 0 && (
                  <p className="text-xs text-slate-500">
                    <span className="text-white font-semibold">{results.length}</span> results
                  </p>
                )}

                {hasActiveFilters() && (
                  <button
                    onClick={clearFilters}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1 transition-colors outline-none focus:outline-none focus:ring-0"
                  >
                    <i className="fa-solid fa-xmark" />
                    Clear filters
                  </button>
                )}

                <div className="h-4 w-px bg-white/10" />

                <div className="flex items-center gap-1 glass-panel rounded-xl p-1 border border-white/10">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 rounded-lg transition-all outline-none focus:outline-none focus:ring-0 ${
                      viewMode === "grid" ? "bg-[#00f2ff] text-black" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <i className="fa-solid fa-grid-2 text-sm" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 rounded-lg transition-all outline-none focus:outline-none focus:ring-0 ${
                      viewMode === "list" ? "bg-[#00f2ff] text-black" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    <i className="fa-solid fa-list text-sm" />
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* Grid Area */}
          <div className="p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
              {/* Results header */}
              {searchParams.get("q") && (
                <div>
                  <h1 className="text-2xl font-bold">
                    Results for "<span className="text-[#7C3AED]">{searchParams.get("q")}</span>"
                  </h1>
                  <p className="text-slate-400 mt-1 text-sm">
                    {filters.platform === "vimeo" ? "Vimeo" : "YouTube"} · real-time results
                  </p>
                </div>
              )}

              <div className="pb-20">
                {/* Loading */}
                {loading && (
                  <div className="flex justify-center py-20">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-10 h-10 border-2 border-[#00f2ff] border-t-transparent rounded-full animate-spin" />
                      <span className="text-sm text-slate-500">
                        Searching {filters.platform === "vimeo" ? "Vimeo" : "YouTube"}...
                      </span>
                    </div>
                  </div>
                )}

                {/* Error */}
                {!loading && error && (
                  <div className="text-center py-20">
                    <i className="fa-solid fa-circle-exclamation text-red-400 text-4xl mb-4 block" />
                    <p className="text-white font-bold">Search failed</p>
                    <p className="text-slate-500 text-sm mt-1 max-w-sm mx-auto">{error}</p>
                    {error.toLowerCase().includes("region") && (
                      <p className="text-slate-600 text-xs mt-3 max-w-xs mx-auto">
                        The Vimeo search API is geo-restricted for your app tier. Upgrade your Vimeo app or use YouTube search instead.
                      </p>
                    )}
                  </div>
                )}

                {/* Empty state */}
                {!loading && !error && results.length === 0 && searchParams.get("q") && (
                  <div className="text-center py-20">
                    <i className="fa-solid fa-magnifying-glass text-slate-700 text-4xl mb-4 block" />
                    <p className="text-white font-bold">No results found</p>
                    <p className="text-slate-500 text-sm mt-1">
                      Try a different search term or adjust your filters
                    </p>
                  </div>
                )}

                {/* Landing (no search yet) */}
                {!loading && !error && results.length === 0 && !searchParams.get("q") && (
                  <div className="text-center py-24">
                    <i className="fa-brands fa-youtube text-slate-800 text-5xl mb-5 block" />
                    <p className="text-white font-bold text-lg">Search YouTube &amp; Vimeo</p>
                    <p className="text-slate-500 text-sm mt-2">Type anything above to find clips</p>
                  </div>
                )}

                {/* Grid view */}
                {!loading && !error && results.length > 0 && viewMode === "grid" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {results.map((clip, index) => (
                      <motion.div
                        key={clip.id}
                        className="glass-panel rounded-2xl overflow-hidden hover:border-[#00f2ff]/30 transition-all cursor-pointer group"
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.04, duration: 0.3 }}
                        whileHover={{ y: -4 }}
                        onClick={() => navigate(`/preview/${clip.id}`, { state: { clip } })}
                      >
                        {/* Thumbnail */}
                        <div className="aspect-video relative overflow-hidden bg-[#0d0d14]">
                          <img
                            src={clip.thumbnail}
                            alt={clip.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = "none"
                              e.target.parentNode.style.background = "linear-gradient(135deg, #1a1a2e, #0a0a0f)"
                            }}
                          />

                          <div className="absolute top-2 left-2">
                            <PlatformBadge platform={clip.platform} />
                          </div>

                          {clip.definition === "hd" && (
                            <div className="absolute top-2 left-[72px]">
                              <span className="bg-black/60 backdrop-blur text-[9px] font-bold px-2 py-1 rounded text-[#00f2ff]">
                                HD
                              </span>
                            </div>
                          )}

                          <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur text-[10px] font-mono px-2 py-0.5 rounded text-white">
                            {formatDuration(clip.duration)}
                          </div>

                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-12 h-12 rounded-full bg-[#00f2ff] text-black flex items-center justify-center">
                              <i className="fa-solid fa-play text-sm ml-0.5" />
                            </div>
                          </div>
                        </div>

                        {/* Card body */}
                        <div className="p-4">
                          <h4 className="text-sm font-semibold text-white line-clamp-2 group-hover:text-[#00f2ff] transition-colors">
                            {clip.title}
                          </h4>
                          <p className="text-xs text-slate-500 mt-1 truncate">{clip.channel}</p>
                          <div className="flex items-center justify-between mt-3">
                            <span className="text-[10px] text-slate-500">{formatViews(clip.views)}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleSaveClip(clip)
                              }}
                              title={isSaved(clip.id) ? "Remove from saved clips" : "Save clip"}
                              className={`text-sm transition-colors outline-none focus:outline-none focus:ring-0 ${
                                isSaved(clip.id)
                                  ? "fa-solid fa-bookmark text-[#00f2ff]"
                                  : "fa-regular fa-bookmark text-slate-500 hover:text-[#00f2ff]"
                              }`}
                            />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* List view */}
                {!loading && !error && results.length > 0 && viewMode === "list" && (
                  <div className="flex flex-col gap-3">
                    {results.map((clip, index) => (
                      <motion.div
                        key={clip.id}
                        className="glass-panel rounded-2xl overflow-hidden flex items-center gap-4 p-3 hover:border-[#00f2ff]/30 transition-all cursor-pointer group"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03, duration: 0.3 }}
                        onClick={() => navigate(`/preview/${clip.id}`, { state: { clip } })}
                      >
                        {/* Thumbnail — fixed size */}
                        <div className="w-40 h-24 flex-shrink-0 rounded-xl overflow-hidden relative bg-[#0d0d14]">
                          <img
                            src={clip.thumbnail}
                            alt={clip.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = "none"
                              e.target.parentNode.style.background = "linear-gradient(135deg, #1a1a2e, #0a0a0f)"
                            }}
                          />
                          <div className="absolute bottom-1 right-1 bg-black/70 text-[10px] font-mono px-1.5 py-0.5 rounded text-white">
                            {formatDuration(clip.duration)}
                          </div>
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-white line-clamp-2 group-hover:text-[#00f2ff] transition-colors">
                            {clip.title}
                          </h4>
                          <p className="text-xs text-slate-500 mt-1 truncate">{clip.channel}</p>
                          <div className="flex items-center gap-3 mt-2 flex-wrap">
                            <span className="text-[10px] text-slate-600">{formatViews(clip.views)}</span>
                            {clip.definition === "hd" && (
                              <span className="text-[10px] font-bold text-[#00f2ff] border border-[#00f2ff]/30 px-1.5 py-0.5 rounded">
                                HD
                              </span>
                            )}
                            <PlatformBadge platform={clip.platform} />
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col items-center gap-2 flex-shrink-0 pr-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleSaveClip(clip)
                            }}
                            title={isSaved(clip.id) ? "Remove from saved clips" : "Save clip"}
                            className={`text-sm transition-colors outline-none focus:outline-none focus:ring-0 ${
                              isSaved(clip.id)
                                ? "fa-solid fa-bookmark text-[#00f2ff]"
                                : "fa-regular fa-bookmark text-slate-500 hover:text-[#00f2ff]"
                            }`}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
        <BottomNav />
      </div>
    </PageTransition>
  )
}

export default SearchResults;
