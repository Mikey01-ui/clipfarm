import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSavedClips } from '../context/SavedClipsContext';
import Sidebar from '../components/shared/Sidebar';
import BottomNav from '../components/shared/BottomNav';
import PageTransition from '../components/shared/PageTransition';

const formatDuration = (iso = 'PT0S') => {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  if (!match) return '0:00'
  const h = parseInt(match[1] || 0)
  const m = parseInt(match[2] || 0)
  const s = parseInt(match[3] || 0)
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}

const formatViews = (views = 0) => {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M views`
  if (views >= 1_000)     return `${(views / 1_000).toFixed(0)}K views`
  return `${views} views`
}

const timeAgo = (iso) => {
  const diff = Date.now() - new Date(iso).getTime()
  const mins  = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days  = Math.floor(diff / 86400000)
  if (mins  < 60)  return `${mins}m ago`
  if (hours < 24)  return `${hours}h ago`
  if (days  < 7)   return `${days}d ago`
  return new Date(iso).toLocaleDateString()
}

const SavedClips = () => {
  const navigate = useNavigate();
  const { savedClips, unsaveClip, clearAllSavedClips, loading } = useSavedClips();

  const [activeTab,    setActiveTab]    = useState('All');
  const [showConfirm,  setShowConfirm]  = useState(false);

  const platformTabs = ['All', 'YouTube', 'Vimeo'];

  const filteredClips = activeTab === 'All'
    ? savedClips
    : savedClips.filter(c => c.platform?.toLowerCase() === activeTab.toLowerCase());

  const tabCount = (tab) =>
    tab === 'All'
      ? savedClips.length
      : savedClips.filter(c => c.platform?.toLowerCase() === tab.toLowerCase()).length;

  const handleClearAll = async () => {
    await clearAllSavedClips();
    setShowConfirm(false);
  };

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, delay, ease: 'easeOut' },
  });

  return (
    <PageTransition>
      <div className="flex h-screen overflow-hidden bg-[#0a0a0f]">
        <Sidebar />

        <main className="flex-1 overflow-y-auto grid-bg scrollbar-hide p-4 md:p-8 pb-20 lg:pb-8">
          {/* Header */}
          <motion.header
            className="flex items-end justify-between mb-6"
            {...fadeUp(0.1)}
          >
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Saved Clips</h1>
              <p className="text-slate-500 text-sm mt-1">
                {savedClips.length} clip{savedClips.length !== 1 ? 's' : ''} saved
              </p>
            </div>
            {savedClips.length > 0 && (
              <button
                onClick={() => setShowConfirm(true)}
                className="px-4 py-2 glass-panel border-red-900/30 text-red-400 hover:bg-red-500/10 rounded-lg text-sm font-medium transition-all"
              >
                Clear All
              </button>
            )}
          </motion.header>

          {/* Clear all confirmation */}
          <AnimatePresence>
            {showConfirm && (
              <motion.div
                className="glass-panel rounded-xl px-5 py-3 mb-6 flex items-center justify-between border-red-500/20"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <span className="text-sm text-slate-300">
                  Remove all {savedClips.length} saved clips?
                </span>
                <div className="flex gap-4">
                  <button
                    onClick={handleClearAll}
                    className="text-xs text-red-400 font-bold hover:text-red-300"
                  >
                    Yes, clear all
                  </button>
                  <button
                    onClick={() => setShowConfirm(false)}
                    className="text-xs text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="pb-8">
            {/* Platform tabs */}
            <motion.section className="flex gap-2 mb-8 flex-wrap" {...fadeUp(0.2)}>
              {platformTabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                    activeTab === tab
                      ? 'bg-[#00f2ff] text-black'
                      : 'glass-panel text-slate-400 hover:text-white'
                  }`}
                >
                  {tab === 'All' ? 'All Clips' : tab}
                  <span className="ml-1.5 opacity-60">{tabCount(tab)}</span>
                </button>
              ))}
            </motion.section>

            {/* Stats strip */}
            <motion.section
              className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 mb-8 md:mb-10"
              {...fadeUp(0.3)}
            >
              {[
                {
                  icon: 'fa-clapperboard',
                  color: 'text-[#00f2ff]',
                  bg: 'bg-[#00f2ff]/10',
                  label: 'Total Saved',
                  value: savedClips.length.toString(),
                },
                {
                  icon: 'fa-brands fa-youtube',
                  color: 'text-red-400',
                  bg: 'bg-red-500/10',
                  label: 'From YouTube',
                  value: savedClips.filter(c => c.platform === 'YouTube').length.toString(),
                },
                {
                  icon: 'fa-clock',
                  color: 'text-[#7C3AED]',
                  bg: 'bg-[#7C3AED]/10',
                  label: 'Most Recent',
                  value: savedClips[0] ? timeAgo(savedClips[0].saved_at) : '—',
                },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className="glass-panel p-5 rounded-2xl flex items-center gap-4"
                  {...fadeUp(0.3 + i * 0.08)}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center ${stat.color} text-xl`}>
                    <i className={stat.icon.startsWith('fa-brands') ? stat.icon : `fa-solid ${stat.icon}`} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </motion.div>
              ))}
            </motion.section>

            {/* Loading */}
            {loading && (
              <div className="flex justify-center py-20">
                <div className="w-8 h-8 border-2 border-[#00f2ff] border-t-transparent rounded-full animate-spin" />
              </div>
            )}

            {/* Empty state */}
            {!loading && filteredClips.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <i className="fa-regular fa-bookmark text-slate-700 text-6xl mb-6" />
                <h3 className="text-xl font-bold text-white">No saved clips yet</h3>
                <p className="text-sm text-slate-500 mt-2 max-w-xs">
                  Search for clips and click the bookmark icon to save them here.
                </p>
                <button
                  onClick={() => navigate('/search')}
                  className="flex items-center gap-2 bg-[#00f2ff] text-black font-bold px-6 py-3 rounded-xl mt-6 hover:brightness-110 transition-all"
                >
                  <i className="fa-solid fa-magnifying-glass" />
                  Start Searching
                </button>
              </div>
            )}

            {/* Clips grid */}
            {!loading && filteredClips.length > 0 && (
              <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence>
                  {filteredClips.map((clip, index) => (
                    <motion.div
                      key={clip.video_id}
                      className="glass-panel rounded-2xl overflow-hidden group hover:border-[#00f2ff]/30 transition-all cursor-pointer"
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                      whileHover={{ y: -4, transition: { duration: 0.2 } }}
                      {...fadeUp(0.4 + index * 0.06)}
                      onClick={() => navigate(`/preview/${clip.video_id}`, {
                        state: {
                          clip: {
                            id:         clip.video_id,
                            title:      clip.title,
                            channel:    clip.channel,
                            thumbnail:  clip.thumbnail,
                            duration:   clip.duration,
                            views:      clip.views,
                            definition: clip.definition,
                            platform:   clip.platform,
                            embedUrl:   clip.embed_url,
                          }
                        }
                      })}
                    >
                      {/* Thumbnail */}
                      <div className="relative aspect-video bg-[#0d0d14] overflow-hidden">
                        {clip.thumbnail ? (
                          <img
                            src={clip.thumbnail}
                            alt={clip.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none'
                              e.target.parentNode.style.background = 'linear-gradient(135deg, #1a1a2e, #0a0a0f)'
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-900 to-[#0a0a0f]" />
                        )}

                        {/* Platform badge */}
                        <div className="absolute top-2 left-2 flex gap-1.5">
                          <span className="bg-black/60 backdrop-blur text-[9px] font-bold px-2 py-1 rounded text-white flex items-center gap-1">
                            {clip.platform === 'Vimeo'
                              ? <i className="fa-brands fa-vimeo-v text-blue-400" />
                              : <i className="fa-brands fa-youtube text-red-500" />
                            }
                            {clip.platform || 'YouTube'}
                          </span>
                          {clip.definition === 'hd' && (
                            <span className="bg-black/60 backdrop-blur text-[9px] font-bold px-2 py-1 rounded text-[#00f2ff]">
                              HD
                            </span>
                          )}
                        </div>

                        {/* Saved bookmark indicator */}
                        <div className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#00f2ff] text-black flex items-center justify-center shadow-lg shadow-[#00f2ff]/20">
                          <i className="fa-solid fa-bookmark text-[10px]" />
                        </div>

                        {/* Duration */}
                        <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur text-[10px] font-mono px-2 py-0.5 rounded text-white">
                          {formatDuration(clip.duration)}
                        </div>

                        {/* Play overlay */}
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-12 h-12 bg-[#00f2ff]/90 text-black rounded-full flex items-center justify-center pl-0.5">
                            <i className="fa-solid fa-play text-lg" />
                          </div>
                        </div>
                      </div>

                      {/* Card body */}
                      <div className="p-4">
                        <h3 className="font-semibold text-sm line-clamp-2 group-hover:text-[#00f2ff] transition-colors">
                          {clip.title}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 truncate">{clip.channel}</p>
                        <div className="flex items-center justify-between mt-3 text-[11px] text-slate-500">
                          <span>{formatViews(clip.views)}</span>
                          <span>Saved {timeAgo(clip.saved_at)}</span>
                        </div>
                        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
                          <span className="text-xs font-bold text-[#00f2ff] uppercase tracking-wider">
                            Preview Clip
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              unsaveClip(clip.video_id)
                            }}
                            title="Remove from saved clips"
                            className="text-slate-500 hover:text-red-400 transition-colors"
                          >
                            <i className="fa-solid fa-trash-can text-xs" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </section>
            )}
          </div>
        </main>
        <BottomNav />
      </div>
    </PageTransition>
  );
};

export default SavedClips;
