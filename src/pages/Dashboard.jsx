import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { useSavedClips } from '../context/SavedClipsContext';
import {
  getRecentSearches,
  clearRecentSearches,
  getSearchesToday,
  getClipsPreviewed,
} from '../lib/recentSearches';
import Sidebar from '../components/shared/Sidebar';
import BottomNav from '../components/shared/BottomNav';
import PageTransition from '../components/shared/PageTransition';

// ── Helpers ───────────────────────────────────────────────
const formatViews = (views) => {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M Views`
  if (views >= 1_000)     return `${(views / 1_000).toFixed(0)}K Views`
  return `${views} Views`
}

const formatDuration = (iso) => {
  if (!iso) return "0:00"
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return "0:00"
  const h = parseInt(match[1] || 0)
  const m = parseInt(match[2] || 0)
  const s = parseInt(match[3] || 0)
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
  return `${m}:${String(s).padStart(2, "0")}`
}

const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

// Animated count-up hook
const useCountUp = (target, duration = 800) => {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (target === 0) { setCount(0); return }
    let start = 0
    const increment = target / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return count
}

const Dashboard = () => {
  const navigate  = useNavigate()
  const { profile } = useAuth()
  const { savedClips } = useSavedClips()

  const [searchQuery,    setSearchQuery]    = useState("")
  const [recentSearches, setRecentSearches] = useState([])
  const [trendingClips,  setTrending]       = useState([])
  const [trendingLoading, setTrendingLoading] = useState(true)
  const [activePlatform, setActivePlatform] = useState("All")

  // Read localStorage stats once on mount
  const searchesToday   = getSearchesToday()
  const clipsPreviewedCount = getClipsPreviewed()

  // Animated counters
  const animSearches  = useCountUp(searchesToday)
  const animPreviewed = useCountUp(clipsPreviewedCount)
  const animSaved     = useCountUp(savedClips.length)
  const animPlatforms = useCountUp(4, 600)

  // Load recent searches from localStorage
  useEffect(() => {
    setRecentSearches(getRecentSearches().slice(0, 4))
  }, [])

  // Fetch trending clips on mount
  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/search?q=anime+edit+4k&maxResults=4`,
          { headers: { Authorization: `Bearer ${session?.access_token}`, 'ngrok-skip-browser-warning': 'true' } }
        )
        if (response.ok) {
          const data = await response.json()
          setTrending(data.results || [])
        }
      } catch (err) {
        console.error("Failed to fetch trending:", err)
      } finally {
        setTrendingLoading(false)
      }
    }
    fetchTrending()
  }, [])

  const handleSearch = () => {
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const handleClearRecent = () => {
    clearRecentSearches()
    setRecentSearches([])
  }

  const platformOptions = ["All", "YouTube"]

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, delay, ease: "easeOut" },
  })

  return (
    <PageTransition>
      <div className="flex h-screen overflow-hidden bg-[#0a0a0f]">
        <Sidebar />

        <main className="flex-1 overflow-y-auto grid-bg scrollbar-hide pb-20 lg:pb-0">
          {/* Top Bar */}
          <motion.header
            className="sticky top-0 z-10 bg-[#0a0a0f]/95 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between"
            {...fadeUp(0.1)}
          >
            <div>
              <h1 className="text-lg md:text-xl font-bold">
                {getGreeting()}, {profile?.name || "Editor"} 👋
              </h1>
              <p className="text-xs md:text-sm text-slate-400">Discover your next viral clip today.</p>
            </div>
            <div className="flex items-center gap-4">
              <motion.button
                className="relative w-10 h-10 glass-panel rounded-full flex items-center justify-center text-slate-300"
                whileHover={{ rotate: 15 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <i className="fas fa-bell" />
                <span className="absolute top-2 right-2.5 w-2 h-2 bg-[#00f2ff] rounded-full border border-[#0a0a0f]" />
              </motion.button>
              <div className="h-8 w-px bg-white/10" />
            </div>
          </motion.header>

          <div className="px-4 md:px-8 pb-12 max-w-7xl mx-auto">
            {/* Search Section */}
            <motion.section className="mt-8 mb-12" {...fadeUp(0.2)}>
              <div className="relative max-w-4xl mx-auto">
                <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                  <i className="fas fa-magnifying-glass text-slate-500" />
                </div>
                <input
                  className="w-full bg-[#16161d]/80 border-2 border-white/5 rounded-2xl py-4 md:py-6 pl-12 pr-24 md:pl-14 md:pr-32 focus:border-[#00f2ff]/50 focus:ring-0 text-base md:text-lg placeholder-slate-600 backdrop-blur-sm transition-all shadow-2xl outline-none"
                  placeholder="try '4K vertical Luffy fight scenes from Wano arc'..."
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && searchQuery.trim()) handleSearch()
                  }}
                />
                <motion.button
                  className="absolute right-3 top-3 bottom-3 bg-[#00f2ff] hover:bg-[#00f2ff]/80 text-[#0a0a0f] font-bold px-4 md:px-8 rounded-xl transition-all shadow-lg shadow-[#00f2ff]/20 text-sm md:text-base"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSearch}
                >
                  Search
                </motion.button>
              </div>

              {/* Platform filters */}
              <motion.div
                className="flex items-center justify-center gap-3 mt-6"
                {...fadeUp(0.3)}
              >
                {platformOptions.map((platform) => (
                  <motion.button
                    key={platform}
                    onClick={() => setActivePlatform(platform)}
                    className={`px-5 py-2 rounded-full text-xs font-semibold transition-all ${
                      activePlatform === platform
                        ? "bg-[#00f2ff] text-black border border-[#00f2ff]"
                        : "glass-panel text-slate-400 hover:text-white border border-white/5"
                    }`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {platform}
                  </motion.button>
                ))}
              </motion.div>
            </motion.section>

            {/* Stats Grid */}
            <motion.section className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-12" {...fadeUp(0.4)}>
              {[
                { label: "Searches Today",   value: animSearches,  badge: "Today",  badgeColor: "text-[#00f2ff] bg-[#00f2ff]/10" },
                { label: "Clips Previewed",  value: animPreviewed, badge: "All time", badgeColor: "text-green-400 bg-green-400/10" },
                { label: "Saved Clips",      value: animSaved,     badge: "Saved",  badgeColor: "text-[#7C3AED] bg-[#7C3AED]/10" },
                { label: "Platforms Active", value: animPlatforms, badge: "MAX",    badgeColor: "text-[#00f2ff] bg-[#00f2ff]/10" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-32"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.4 + i * 0.08 }}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                      {stat.label}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${stat.badgeColor}`}>
                      {stat.badge}
                    </span>
                  </div>
                  <div className="text-3xl font-bold">{stat.value}</div>
                </motion.div>
              ))}
            </motion.section>

            {/* Recent Searches + Trending Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              {/* Recent Searches */}
              <motion.div className="lg:col-span-4 space-y-4" {...fadeUp(0.5)}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-slate-300">Recent Searches</h3>
                  {recentSearches.length > 0 && (
                    <button
                      onClick={handleClearRecent}
                      className="text-[10px] text-[#00f2ff] uppercase font-bold tracking-widest hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {recentSearches.length === 0 ? (
                  <p className="text-sm text-slate-500 px-1">
                    No recent searches yet. Start searching!
                  </p>
                ) : (
                  recentSearches.map((search, i) => (
                    <motion.div
                      key={i}
                      className="glass-panel px-4 py-3 rounded-xl flex items-center gap-3 cursor-pointer hover:border-[#00f2ff]/20 hover:text-white transition-all group"
                      whileHover={{ x: 4 }}
                      transition={{ duration: 0.2 }}
                      onClick={() => navigate(`/search?q=${encodeURIComponent(search)}`)}
                    >
                      <i className="fa-solid fa-clock-rotate-left text-slate-500 text-xs flex-shrink-0" />
                      <span className="text-sm text-slate-300 flex-1 truncate group-hover:text-white transition-colors">
                        {search}
                      </span>
                      <i className="fa-solid fa-arrow-right text-slate-600 group-hover:text-[#00f2ff] text-xs transition-colors flex-shrink-0" />
                    </motion.div>
                  ))
                )}
              </motion.div>

              {/* Trending Clips */}
              <motion.div className="lg:col-span-8" {...fadeUp(0.6)}>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-lg">Trending High-Yield Clips</h3>
                  <button
                    onClick={() => navigate("/search?q=anime+edit+4k")}
                    className="text-xs text-slate-500 hover:text-[#00f2ff] transition-colors"
                  >
                    View all →
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                  {trendingLoading
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="glass-panel rounded-2xl overflow-hidden animate-pulse">
                          <div className="aspect-video bg-white/5" />
                          <div className="p-3 space-y-2">
                            <div className="h-3 bg-white/5 rounded w-3/4" />
                            <div className="h-3 bg-white/5 rounded w-1/2" />
                          </div>
                        </div>
                      ))
                    : trendingClips.map((clip, i) => (
                        <motion.div
                          key={clip.id}
                          className="glass-panel rounded-2xl overflow-hidden cursor-pointer group hover:border-[#00f2ff]/30 transition-all"
                          initial={{ opacity: 0, y: 30, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ duration: 0.4, delay: 0.6 + i * 0.08 }}
                          whileHover={{ y: -4 }}
                          onClick={() => navigate(`/preview/${clip.id}`, { state: { clip } })}
                        >
                          <div className="aspect-video relative overflow-hidden bg-[#0d0d14]">
                            <img
                              src={clip.thumbnail}
                              alt={clip.title}
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.style.display = "none" }}
                            />
                            <div className="absolute bottom-2 right-2 bg-black/70 text-[10px] font-mono px-2 py-0.5 rounded text-white">
                              {formatDuration(clip.duration)}
                            </div>
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              <div className="w-10 h-10 rounded-full bg-[#00f2ff] text-black flex items-center justify-center">
                                <i className="fa-solid fa-play text-sm ml-0.5" />
                              </div>
                            </div>
                          </div>
                          <div className="p-4">
                            <p className="text-sm font-semibold line-clamp-2 group-hover:text-[#00f2ff] transition-colors">
                              {clip.title}
                            </p>
                            <p className="text-[10px] text-slate-500 mt-1">{formatViews(clip.views)}</p>
                          </div>
                        </motion.div>
                      ))
                  }
                </div>
              </motion.div>
            </div>
          </div>
        </main>
        <BottomNav />
      </div>
    </PageTransition>
  )
}

export default Dashboard;
