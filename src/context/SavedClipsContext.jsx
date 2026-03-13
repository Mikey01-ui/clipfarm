import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

const SavedClipsContext = createContext({})

export const SavedClipsProvider = ({ children }) => {
  const { user } = useAuth()
  const [savedClips, setSavedClips] = useState([])
  const [savedIds, setSavedIds] = useState(new Set())
  const [loading, setLoading] = useState(false)

  const fetchSavedClips = useCallback(async () => {
    if (!user) {
      setSavedClips([])
      setSavedIds(new Set())
      return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('saved_clips')
        .select('*')
        .eq('user_id', user.id)
        .order('saved_at', { ascending: false })

      if (error) throw error
      setSavedClips(data || [])
      setSavedIds(new Set((data || []).map(c => c.video_id)))
    } catch (err) {
      console.error('fetchSavedClips error:', err)
    } finally {
      setLoading(false)
    }
  }, [user])

  // Load saved clips whenever the logged-in user changes
  useEffect(() => {
    fetchSavedClips()
  }, [fetchSavedClips])

  const saveClip = async (clip) => {
    if (!user) return
    const row = {
      user_id:    user.id,
      video_id:   clip.id,
      title:      clip.title       || '',
      channel:    clip.channel     || '',
      thumbnail:  clip.thumbnail   || '',
      duration:   clip.duration    || 'PT0S',
      views:      clip.views       || 0,
      definition: clip.definition  || 'sd',
      platform:   clip.platform    || 'YouTube',
      embed_url:  clip.embedUrl    || `https://www.youtube.com/embed/${clip.id}`,
    }

    const { error } = await supabase
      .from('saved_clips')
      .upsert(row, { onConflict: 'user_id,video_id' })

    if (error) { console.error('saveClip error:', error); return }

    // Optimistic update
    setSavedIds(prev => new Set([...prev, clip.id]))
    setSavedClips(prev =>
      prev.find(c => c.video_id === clip.id)
        ? prev
        : [{ ...row, saved_at: new Date().toISOString() }, ...prev]
    )
  }

  const unsaveClip = async (videoId) => {
    if (!user) return
    const { error } = await supabase
      .from('saved_clips')
      .delete()
      .eq('user_id', user.id)
      .eq('video_id', videoId)

    if (error) { console.error('unsaveClip error:', error); return }

    // Optimistic update
    setSavedIds(prev => { const n = new Set(prev); n.delete(videoId); return n })
    setSavedClips(prev => prev.filter(c => c.video_id !== videoId))
  }

  const toggleSaveClip = (clip) => {
    if (savedIds.has(clip.id)) {
      unsaveClip(clip.id)
    } else {
      saveClip(clip)
    }
  }

  const clearAllSavedClips = async () => {
    if (!user) return
    const { error } = await supabase
      .from('saved_clips')
      .delete()
      .eq('user_id', user.id)

    if (error) { console.error('clearAllSavedClips error:', error); return }
    setSavedClips([])
    setSavedIds(new Set())
  }

  const isSaved = (videoId) => savedIds.has(videoId)

  return (
    <SavedClipsContext.Provider value={{
      savedClips,
      savedIds,
      loading,
      saveClip,
      unsaveClip,
      toggleSaveClip,
      clearAllSavedClips,
      isSaved,
      fetchSavedClips,
    }}>
      {children}
    </SavedClipsContext.Provider>
  )
}

export const useSavedClips = () => useContext(SavedClipsContext)
