import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react"
import { supabase } from "../lib/supabase"

const AuthContext = createContext({})

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [showIntro, setShowIntro] = useState(false)

  const fetchProfile = async (userId) => {
    // Hard timeout — if Supabase hangs (RLS recursion etc.), unblock after 5s
    const fallbackTimer = setTimeout(() => {
      setProfile(prev => prev || { id: userId, role: "editor", status: "pending" })
    }, 5000)

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single()

      clearTimeout(fallbackTimer)

      if (error) {
        console.error("Profile fetch error:", error)
        setProfile({ id: userId, role: "editor", status: "pending" })
        return
      }

      setProfile(data)
    } catch (err) {
      clearTimeout(fallbackTimer)
      console.error("Profile fetch failed:", err)
      setProfile({ id: userId, role: "editor", status: "pending" })
    }
  }

  useEffect(() => {
    let mounted = true

    if (!supabase) {
      console.error("Supabase not initialised — check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY env vars")
      setLoading(false)
      return
    }

    // Safety net — if the entire auth init takes more than 4s, unblock the UI
    const authTimeout = setTimeout(() => {
      if (mounted) {
        console.warn("Auth init timed out — unblocking UI")
        setLoading(false)
      }
    }, 4000)

    // Get initial session
    supabase.auth.getSession()
      .then(({ data: { session } }) => {
        if (!mounted) return
        clearTimeout(authTimeout)
        setUser(session?.user ?? null)
        if (session?.user) {
          fetchProfile(session.user.id)
        }
        setLoading(false)
      })
      .catch((err) => {
        console.error("getSession failed:", err)
        if (mounted) {
          clearTimeout(authTimeout)
          setLoading(false)
        }
      })

    // Listen for auth state changes (sign-in, sign-out, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!mounted) return

        if (event === "SIGNED_IN" || event === "INITIAL_SESSION") {
          if (session?.user) {
            const shown = sessionStorage.getItem("clipfarm_intro_shown")
            if (!shown) {
              setShowIntro(true)
              sessionStorage.setItem("clipfarm_intro_shown", "true")
            }
          }
        }

        if (event === "SIGNED_OUT") {
          sessionStorage.removeItem("clipfarm_intro_shown")
          setShowIntro(false)
        }

        setUser(session?.user ?? null)
        if (session?.user) {
          fetchProfile(session.user.id) // intentionally not awaited
        } else {
          setProfile(null)
        }
        setLoading(false)
      }
    )

    return () => {
      mounted = false
      clearTimeout(authTimeout)
      subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    return { data, error }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    window.location.reload()
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signOut, fetchProfile, showIntro, setShowIntro }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
