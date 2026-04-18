import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';
import { useSavedClips } from '../context/SavedClipsContext';
import { incrementClipsPreviewed } from '../lib/recentSearches';
import Sidebar from '../components/shared/Sidebar';
import BottomNav from '../components/shared/BottomNav';
import PageTransition from '../components/shared/PageTransition';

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

const formatViews = (views = 0) => {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M views`
  if (views >= 1_000)     return `${(views / 1_000).toFixed(0)}K views`
  return `${views} views`
}

const VideoPreview = () => {
  const navigate  = useNavigate()
  const { id }    = useParams()
  const location  = useLocation()
  const clipData  = location.state?.clip ?? null
  const fromAIPlanner = location.state?.fromAIPlanner === true

  const { toggleSaveClip, isSaved } = useSavedClips()
  const saved = isSaved(id)

  const [relatedClips,   setRelated]        = useState([])
  const [relatedLoading, setRelatedLoading] = useState(true)
  const [downloading,    setDownloading]    = useState(false)
  const [dlQuality,      setDlQuality]      = useState("1080")
  const [dlError,        setDlError]        = useState("")
  const [videoInfo,      setVideoInfo]      = useState(null)
  const [infoLoading,    setInfoLoading]    = useState(true)

  // Increment clips-previewed counter once per visit
  useEffect(() => {
    incrementClipsPreviewed()
  }, [id])

  // Fetch full video specs from yt-dlp (YouTube only)
  useEffect(() => {
    if (/^\d+$/.test(id)) { setInfoLoading(false); return } // skip Vimeo
    const fetchInfo = async () => {
      setInfoLoading(true)
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/api/video-info/${id}`,
          { headers: { Authorization: `Bearer ${session?.access_token}`, 'ngrok-skip-browser-warning': 'true' } }
        )
        if (res.ok) setVideoInfo(await res.json())
      } catch (err) {
        console.error("Video info fetch failed:", err)
      } finally {
        setInfoLoading(false)
      }
    }
    fetchInfo()
  }, [id])

  // Fetch related clips from YouTube using the clip title
  useEffect(() => {
    if (!clipData?.title) {
      setRelatedLoading(false)
      return
    }

    const fetchRelated = async () => {
      setRelatedLoading(true)
      try {
        const { data: { session } } = await supabase.auth.getSession()
        const relatedQuery = clipData.title.split(" ").slice(0, 4).join(" ")
        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/search?q=${encodeURIComponent(relatedQuery)}&maxResults=5`,
          { headers: { Authorization: `Bearer ${session?.access_token}`, 'ngrok-skip-browser-warning': 'true' } }
        )
        if (response.ok) {
          const data = await response.json()
          const filtered = (data.results || []).filter(c => c.id !== id).slice(0, 4)
          setRelated(filtered)
        }
      } catch (err) {
        console.error("Related clips error:", err)
      } finally {
        setRelatedLoading(false)
      }
    }

    fetchRelated()
  }, [clipData, id])

  const handleDownload = async () => {
    if (isVimeo) return
    setDownloading(true)
    setDlError("")
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const downloadBase = import.meta.env.VITE_DOWNLOAD_URL || import.meta.env.VITE_API_URL
      const response = await fetch(
        `${downloadBase}/api/download/${id}?quality=${dlQuality}`,
        { headers: { Authorization: `Bearer ${session?.access_token}`, 'ngrok-skip-browser-warning': 'true' } }
      )
      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error || "Download failed")
      }
      const blob = await response.blob()
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement("a")
      a.href     = url
      a.download = `clipfarm-${id}-${dlQuality}.mp4`
      a.click()
      URL.revokeObjectURL(url)
    } catch (err) {
      setDlError(err.message || "Download failed")
    } finally {
      setDownloading(false)
    }
  }

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, delay, ease: "easeOut" },
  })

  // Detect platform from ID (Vimeo IDs are purely numeric)
  const isVimeo = /^\d+$/.test(id)

  // Derive metadata from passed clip state
  const title    = clipData?.title    || "Video Preview"
  const channel  = clipData?.channel  || ""
  const platform = clipData?.platform || (isVimeo ? "Vimeo" : "YouTube")
  const views    = clipData ? formatViews(clipData.views) : null
  const duration = clipData ? formatDuration(clipData.duration) : null
  const defLabel = clipData?.definition === "hd" ? "HD" : clipData?.definition === "sd" ? "SD" : null

  const embedSrc = isVimeo
    ? `https://player.vimeo.com/video/${id}?autoplay=0`
    : `https://www.youtube.com/embed/${id}?autoplay=0&rel=0`

  const sourceUrl = isVimeo
    ? `https://vimeo.com/${id}`
    : `https://www.youtube.com/watch?v=${id}`

  return (
    <PageTransition>
      <div className="flex h-screen overflow-hidden bg-[#0a0a0f]">
        <Sidebar />

        <main className="flex-1 overflow-y-auto grid-bg scrollbar-hide p-4 md:p-8 pb-20 lg:pb-8">
          {/* Top Bar */}
          <motion.div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 md:mb-8"
            {...fadeUp(0.1)}
          >
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => fromAIPlanner ? navigate("/ai-planner") : navigate(-1)}
                className="group flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-400 hover:text-white transition-colors flex-shrink-0"
              >
                <i className="fa-solid fa-arrow-left group-hover:-translate-x-1 transition-transform duration-200" />
                {fromAIPlanner ? "AI Planner" : "Back"}
              </button>
              <div className="h-4 w-px bg-slate-700 flex-shrink-0 hidden sm:block" />
              <nav className="hidden sm:flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-500 min-w-0">
                <span className="flex-shrink-0">{fromAIPlanner ? "AI Recommendations" : "Search Results"}</span>
                <i className="fa-solid fa-chevron-right text-[10px] flex-shrink-0" />
                <span className="text-[#00f2ff] truncate">{title}</span>
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => clipData && toggleSaveClip(clipData)}
                className="glass-panel px-3 py-2 rounded-lg text-sm font-semibold hover:bg-white/10 transition-all flex items-center gap-2"
              >
                {saved ? (
                  <>
                    <i className="fa-solid fa-bookmark text-[#00f2ff]" />
                    <span className="text-[#00f2ff] hidden sm:inline">Saved</span>
                  </>
                ) : (
                  <>
                    <i className="fa-regular fa-bookmark" />
                    <span className="hidden sm:inline">Save Clip</span>
                  </>
                )}
              </button>
              <button
                onClick={() => window.open(sourceUrl, "_blank")}
                className="bg-[#00f2ff] text-[#0a0a0f] px-3 py-2 rounded-lg text-sm font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-[0_0_15px_rgba(0,242,255,0.3)]"
              >
                <span className="hidden sm:inline">Go to Source</span>
                <span className="sm:hidden">Source</span>
                <i className="fa-solid fa-arrow-up-right-from-square" />
              </button>
            </div>
          </motion.div>

          {/* Two-Column Grid */}
          <div className="grid grid-cols-12 gap-8 mb-12">
            {/* Left — Player */}
            <div className="col-span-12 lg:col-span-8 space-y-6">
              <motion.div
                className="aspect-video rounded-xl border border-slate-700 overflow-hidden shadow-2xl bg-black"
                {...fadeUp(0.2)}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
              >
                <iframe
                  src={embedSrc}
                  title={title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </motion.div>

              <motion.div
                className="bg-[#16161d] p-4 rounded-xl border border-slate-700 flex items-start gap-4"
                {...fadeUp(0.35)}
              >
                <div className="w-10 h-10 rounded-full bg-[#00f2ff]/10 flex items-center justify-center text-[#00f2ff] shrink-0">
                  <i className="fa-solid fa-circle-info" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white">Preview Only</p>
                  <p className="text-sm text-slate-400 mt-0.5">
                    This is an embedded preview optimised for browsing speed. To access full controls or
                    high-resolution downloads, click{" "}
                    <span className="text-[#00f2ff] cursor-pointer hover:underline">'Go to Source'</span>{" "}
                    to visit the original creator's page.
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Right — Metadata */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              <motion.div className="space-y-4" {...fadeUp(0.25)}>
                <div className={`flex items-center gap-2 px-2 py-1 rounded w-fit ${
                  isVimeo
                    ? "bg-blue-600/10 border border-blue-600/30"
                    : "bg-red-600/10 border border-red-600/30"
                }`}>
                  {isVimeo
                    ? <i className="fa-brands fa-vimeo-v text-blue-400 text-xs" />
                    : <i className="fa-brands fa-youtube text-red-500 text-xs" />
                  }
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${
                    isVimeo ? "text-blue-400" : "text-red-500"
                  }`}>{platform}</span>
                </div>
                <h1 className="text-2xl font-bold leading-tight">{title}</h1>
                <div className="flex items-center gap-4 text-sm text-slate-400">
                  {views    && <span><i className="fa-solid fa-eye mr-2" />{views}</span>}
                  {channel  && <span><i className="fa-solid fa-user mr-2" />{channel}</span>}
                </div>
              </motion.div>

              <motion.div
                className="bg-[#16161d] rounded-xl border border-slate-700 overflow-hidden"
                {...fadeUp(0.35)}
              >
                <div className="px-5 py-4 border-b border-slate-700 bg-white/5 flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">Clip Specifications</h3>
                  {infoLoading && (
                    <div className="w-3.5 h-3.5 border-2 border-[#00f2ff] border-t-transparent rounded-full animate-spin" />
                  )}
                </div>
                <div className="p-5 space-y-4">
                  {/* Duration — from clip state or video info */}
                  {(duration || videoInfo) && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Duration</span>
                      <span className="text-sm font-semibold">{duration || "—"}</span>
                    </div>
                  )}

                  {/* Resolution */}
                  {videoInfo?.width && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Resolution</span>
                      <span className="text-sm font-semibold">
                        {videoInfo.width}×{videoInfo.height}
                        {videoInfo.height >= 2160 ? " (4K)" : videoInfo.height >= 1080 ? " (1080p)" : videoInfo.height >= 720 ? " (720p)" : ""}
                      </span>
                    </div>
                  )}

                  {/* Aspect ratio */}
                  {videoInfo?.aspectRatio && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Aspect Ratio</span>
                      <span className="text-sm font-semibold">{videoInfo.aspectRatio}</span>
                    </div>
                  )}

                  {/* FPS */}
                  {videoInfo?.fps && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Frame Rate</span>
                      <span className="text-sm font-semibold">{videoInfo.fps} fps</span>
                    </div>
                  )}

                  {/* Video codec */}
                  {videoInfo?.vcodec && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Video Codec</span>
                      <span className="text-sm font-semibold uppercase">{videoInfo.vcodec}</span>
                    </div>
                  )}

                  {/* Audio codec */}
                  {videoInfo?.acodec && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Audio Codec</span>
                      <span className="text-sm font-semibold uppercase">{videoInfo.acodec}</span>
                    </div>
                  )}

                  {/* Bitrate */}
                  {videoInfo?.tbr && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Bitrate</span>
                      <span className="text-sm font-semibold">{videoInfo.tbr} kbps</span>
                    </div>
                  )}

                  {/* Platform */}
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-slate-500">Platform</span>
                    <span className="text-sm font-semibold">{clipData?.platform || "YouTube"}</span>
                  </div>

                  {/* Views from yt-dlp (more accurate) */}
                  {videoInfo?.viewCount && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-slate-500">Views</span>
                      <span className="text-sm font-semibold">{formatViews(videoInfo.viewCount)}</span>
                    </div>
                  )}
                </div>
              </motion.div>

              <motion.div
                className="bg-[#16161d] rounded-xl border border-slate-700 p-5 space-y-3 shadow-xl"
                {...fadeUp(0.45)}
              >
                <button
                  onClick={() => window.open(sourceUrl, "_blank")}
                  className="w-full py-3 bg-[#00f2ff] text-[#0a0a0f] font-black rounded-lg transition-all flex items-center justify-center gap-3 shadow-[0_0_20px_rgba(0,242,255,0.25)] hover:brightness-110"
                >
                  {isVimeo
                    ? <i className="fa-brands fa-vimeo-v text-xl text-black" />
                    : <i className="fa-brands fa-youtube text-xl text-black" />
                  }
                  Watch on {platform}
                </button>
                <button
                  onClick={() => clipData && toggleSaveClip(clipData)}
                  className="w-full py-3 glass-panel hover:bg-white/10 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-3"
                >
                  {saved ? (
                    <>
                      <i className="fa-solid fa-bookmark text-[#00f2ff]" />
                      <span className="text-[#00f2ff]">Saved to Clips</span>
                    </>
                  ) : (
                    <>
                      <i className="fa-regular fa-bookmark" />
                      <span>Save Clip</span>
                    </>
                  )}
                </button>

                {/* Download — YouTube only */}
                {!isVimeo && (
                  <div className="pt-1 space-y-2 border-t border-white/5">
                    {/* Quality picker */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold flex-shrink-0">
                        Quality
                      </span>
                      <div className="flex gap-1.5 flex-1">
                        {["720", "1080", "best"].map((q) => (
                          <button
                            key={q}
                            onClick={() => setDlQuality(q)}
                            className={`flex-1 py-1 rounded-lg text-xs font-bold transition-all ${
                              dlQuality === q
                                ? "bg-[#00f2ff]/20 text-[#00f2ff] border border-[#00f2ff]/40"
                                : "glass-panel text-slate-400 hover:text-white border border-white/5"
                            }`}
                          >
                            {q === "best" ? "Best" : `${q}p`}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Download button */}
                    <button
                      onClick={handleDownload}
                      disabled={downloading}
                      className="w-full py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed bg-violet-600 hover:bg-violet-500 text-white shadow-[0_0_20px_rgba(124,58,237,0.25)]"
                    >
                      {downloading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-download" />
                          Download MP4
                        </>
                      )}
                    </button>

                    {dlError && (
                      <p className="text-xs text-red-400 text-center">{dlError}</p>
                    )}
                  </div>
                )}
              </motion.div>
            </div>
          </div>

          {/* Related Clips Section */}
          <div className="border-t border-slate-700 pt-12 mt-12">
            <motion.div
              className="flex items-center justify-between mb-8"
              {...fadeUp(0.5)}
            >
              <h2 className="text-xl font-bold flex items-center gap-3">
                <i className="fa-solid fa-layer-group text-[#00f2ff]" />
                Related Clips
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedLoading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="animate-pulse">
                      <div className="aspect-video bg-white/5 rounded-lg mb-3" />
                      <div className="h-3 bg-white/5 rounded w-3/4 mb-2" />
                      <div className="h-3 bg-white/5 rounded w-1/2" />
                    </div>
                  ))
                : relatedClips.length === 0
                  ? (
                      <p className="col-span-4 text-sm text-slate-500 py-4">
                        No related clips found.
                      </p>
                    )
                  : relatedClips.map((clip, i) => (
                      <motion.div
                        key={clip.id}
                        className="group glass-panel rounded-2xl overflow-hidden hover:border-[#00f2ff]/30 transition-all cursor-pointer"
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4, delay: 0.5 + i * 0.1 }}
                        whileHover={{ y: -4 }}
                        onClick={() => navigate(`/preview/${clip.id}`, { state: { clip } })}
                      >
                        <div className="aspect-video relative overflow-hidden bg-[#0d0d14]">
                          <img
                            src={clip.thumbnail}
                            alt={clip.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = "none"
                              e.target.parentNode.style.background =
                                "linear-gradient(135deg, #1a1a2e, #0a0a0f)"
                            }}
                          />
                          <div className="absolute top-2 left-2">
                            <PlatformBadge platform={clip.platform || "YouTube"} />
                          </div>
                          <div className="absolute bottom-2 right-2 bg-black/70 text-[10px] font-mono px-2 py-0.5 rounded text-white">
                            {formatDuration(clip.duration)}
                          </div>
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <div className="w-10 h-10 rounded-full bg-[#00f2ff] text-black flex items-center justify-center">
                              <i className="fa-solid fa-play text-sm ml-0.5" />
                            </div>
                          </div>
                        </div>

                        <div className="p-3">
                          <h4 className="text-sm font-semibold line-clamp-2 group-hover:text-[#00f2ff] transition-colors">
                            {clip.title}
                          </h4>
                          <div className="flex items-center justify-between mt-2">
                            <span className="text-[10px] text-slate-500">{formatViews(clip.views)}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleSaveClip(clip)
                              }}
                              title="Save clip"
                              className={
                                isSaved(clip.id)
                                  ? "fa-solid fa-bookmark text-[#00f2ff] text-xs"
                                  : "fa-regular fa-bookmark text-slate-500 hover:text-[#00f2ff] text-xs"
                              }
                            />
                          </div>
                        </div>
                      </motion.div>
                    ))
              }
            </div>
          </div>
        </main>
        <BottomNav />
      </div>
    </PageTransition>
  )
}

export default VideoPreview;
