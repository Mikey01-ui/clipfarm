import { Navigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"

const ProtectedRoute = ({ children }) => {
  const { user, profile, loading, signOut } = useAuth()

  if (loading || (user && !profile)) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-[#00f2ff] border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-slate-500">Loading...</span>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (profile?.status === "pending") {
    return (
      <div className="flex h-screen items-center justify-center px-4">
        <div className="glass-panel p-8 md:p-10 rounded-2xl w-full max-w-md text-center">
          <i className="fa-solid fa-clock text-yellow-400 text-4xl mb-6 block" />
          <h2 className="text-xl font-bold text-white mb-2">Access Pending</h2>
          <p className="text-sm text-slate-400">
            Your request is being reviewed. You'll receive access once an admin approves it.
          </p>
          <button
            onClick={signOut}
            className="mt-6 text-xs text-slate-500 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    )
  }

  if (profile?.status === "rejected") {
    return (
      <div className="flex h-screen items-center justify-center px-4">
        <div className="glass-panel p-8 md:p-10 rounded-2xl w-full max-w-md text-center">
          <i className="fa-solid fa-circle-xmark text-red-400 text-4xl mb-6 block" />
          <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-sm text-slate-400">
            Your access request was not approved at this time.
          </p>
          <button
            onClick={signOut}
            className="mt-6 text-xs text-slate-500 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    )
  }

  return children
}

export default ProtectedRoute
