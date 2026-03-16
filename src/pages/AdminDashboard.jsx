import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/supabase';
import Sidebar from '../components/shared/Sidebar';
import BottomNav from '../components/shared/BottomNav';
import PageTransition from '../components/shared/PageTransition';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [pendingRequests, setPending] = useState([]);
  const [activeMembers, setActive] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const { data: pending, error: e1 } = await supabase
        .from("profiles")
        .select("*")
        .eq("status", "pending")
        .order("created_at", { ascending: false });
      if (e1) console.error("fetchUsers pending error:", e1);

      const { data: active, error: e2 } = await supabase
        .from("profiles")
        .select("*")
        .in("status", ["approved"])
        .order("created_at", { ascending: false });
      if (e2) console.error("fetchUsers active error:", e2);

      setPending(pending || []);
      setActive(active || []);
    } catch (err) {
      console.error("fetchUsers failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const [searchQuery, setSearchQuery] = useState("");
  const [actionFeedback, setActionFeedback] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filteredRequests = pendingRequests.filter(r =>
    (r.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (r.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const approveRequest = async (id) => {
    const { error } = await supabase
      .from("profiles")
      .update({ status: "approved", role: "editor" })
      .eq("id", id);
    if (error) console.error("approveRequest error:", error);
    fetchUsers();
  };

  const rejectRequest = async (id) => {
    const { error } = await supabase
      .from("profiles")
      .update({ status: "rejected" })
      .eq("id", id);
    if (error) console.error("rejectRequest error:", error);
    fetchUsers();
  };

  const revokeAccess = async (id) => {
    const { error } = await supabase
      .from("profiles")
      .update({ status: "pending" })
      .eq("id", id);
    if (error) console.error("revokeAccess error:", error);
    fetchUsers();
  };

  const deleteUser = async (id) => {
    const { error } = await supabase
      .from("profiles")
      .delete()
      .eq("id", id);
    if (error) console.error("deleteUser error:", error);
    setConfirmDelete(null);
    fetchUsers();
  };

  const handleApprove = (id) => {
    setActionFeedback({ id, type: "approved" });
    setTimeout(() => {
      approveRequest(id);
      setActionFeedback(null);
    }, 400);
  };

  const handleReject = (id) => {
    setActionFeedback({ id, type: "rejected" });
    setTimeout(() => {
      rejectRequest(id);
      setActionFeedback(null);
    }, 400);
  };

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { 
      duration: 0.4, 
      delay, 
      ease: "easeOut" 
    }
  });

  const getPlatformIcon = (platform) => {
    const icons = {
      'YouTube': 'fa-brands fa-youtube',
      'TikTok': 'fa-brands fa-tiktok',
      'Instagram': 'fa-brands fa-instagram',
      'Vimeo': 'fa-brands fa-vimeo-v',
      'Reels': 'fa-solid fa-film'
    };
    return icons[platform] || 'fa-solid fa-video';
  };

  return (
    <PageTransition>
      <div className="flex h-screen overflow-hidden bg-[#0a0a0f]">
        <Sidebar />
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto grid-bg scrollbar-hide p-4 md:p-8 pb-20 lg:pb-8">
          {loading ? (
            <div className="flex h-screen items-center justify-center">
              <div className="w-10 h-10 border-2 border-[#00f2ff] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
          <div>
            {/* Page Header */}
            <motion.header 
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 md:mb-10"
              {...fadeUp(0.1)}
            >
              <div>
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#7C3AED]/20 border border-[#7C3AED]/30 text-[10px] font-black uppercase tracking-wider text-[#7C3AED] mb-3">Admin Panel</span>
                <h1 className="text-3xl font-black text-white">User Management</h1>
                <p className="text-slate-400 mt-1">Reviewing incoming creator applications and platform permissions.</p>
              </div>
              <div className="flex items-center gap-8">
                <div className="text-center">
                  <div className="text-2xl font-black text-yellow-400">{pendingRequests.length}</div>
                  <div className="text-xs text-slate-500 mt-1">Pending</div>
                </div>
                <div className="h-10 w-px bg-white/10"></div>
                <div className="text-center">
                  <div className="text-2xl font-black text-green-400">14</div>
                  <div className="text-xs text-slate-500 mt-1">Approved</div>
                </div>
              </div>
            </motion.header>

            {/* Stats Row */}
            <motion.section 
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-10"
              {...fadeUp(0.2)}
            >
              {[
                { 
                  icon: "fa-solid fa-users", 
                  color: "text-white", 
                  label: "Total Users", 
                  value: activeMembers.length.toString(),
                  trend: "+12%",
                  trendColor: "text-emerald-400"
                },
                { 
                  icon: "fa-solid fa-clock", 
                  color: "text-yellow-400", 
                  label: "Pending Requests", 
                  value: pendingRequests.length.toString(),
                  trend: "Action required",
                  trendColor: "text-yellow-400",
                  trendIcon: "fa-solid fa-circle-exclamation"
                },
                { 
                  icon: "fa-solid fa-check-double", 
                  color: "text-[#00f2ff]", 
                  label: "Approved This Week", 
                  value: "14",
                  trend: "On track",
                  trendColor: "text-[#00f2ff]",
                  trendIcon: "fa-solid fa-chart-simple"
                },
                { 
                  icon: "fa-solid fa-ban", 
                  color: "text-red-500", 
                  label: "Rejected", 
                  value: "6",
                  trend: "-4% vs last week",
                  trendColor: "text-red-400"
                }
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  className="glass-panel p-6 relative overflow-hidden group"
                  {...fadeUp(0.2 + index * 0.08)}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <i className={`${stat.icon} text-4xl ${stat.color}`}></i>
                  </div>
                  <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
                  <div className="mt-2 flex items-end justify-between">
                    <h3 className="text-3xl font-black text-white leading-none">{stat.value}</h3>
                    <span className={`${stat.trendColor} text-xs font-bold flex items-center gap-1`}>
                      <i className={stat.trendIcon || "fa-solid fa-arrow-up"}></i>
                      {stat.trend}
                    </span>
                  </div>
                </motion.div>
              ))}
            </motion.section>

            {/* Pending Requests Table */}
            <motion.section 
              data-purpose="table-container"
              {...fadeUp(0.4)}
            >
              <div className="glass-panel p-1 overflow-hidden">
                <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold">Pending Requests</h2>
                    <span className="bg-yellow-400/10 text-yellow-400 px-3 py-1 rounded-full text-xs font-black border border-yellow-400/20">
                      {pendingRequests.length} AWAITING REVIEW
                    </span>
                  </div>
                  <div className="relative w-full md:w-80">
                    <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"></i>
                    <input 
                      className="w-full bg-[#0a0a0f] border-white/10 rounded-xl pl-11 py-2.5 text-sm focus:border-[#7C3AED] focus:ring-0 transition-all text-white placeholder:text-slate-600" 
                      placeholder="Search user by name or email..." 
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-white/2">
                        <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold">User</th>
                        <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold">Edit Type</th>
                        <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold">Platforms</th>
                        <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold">Submitted</th>
                        <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold text-right">Actions</th>
                      </tr>
                    </thead>
                    <motion.tbody layout className="divide-y divide-white/5">
                      <AnimatePresence>
                        {filteredRequests.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-6 py-16 text-center">
                              <i className="fa-solid fa-check-circle text-green-400 text-4xl mb-4 block" />
                              <p className="text-white font-bold">All caught up!</p>
                              <p className="text-slate-500 text-sm mt-1">No pending requests at this time.</p>
                            </td>
                          </tr>
                        ) : (
                          filteredRequests.map((request, index) => (
                            <motion.tr
                              key={request.id}
                              className={`hover:bg-white/2 transition-colors ${
                                actionFeedback?.id === request.id
                                  ? actionFeedback.type === "approved"
                                    ? "bg-green-500/10 transition-colors duration-300"
                                    : "bg-red-500/10 transition-colors duration-300"
                                  : ""
                              }`}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ 
                                opacity: 0, 
                                x: 20,
                                transition: { duration: 0.2 }
                              }}
                              transition={{ 
                                delay: index * 0.05,
                                duration: 0.3 
                              }}
                            >
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center text-white font-bold text-sm">
                                    {(request.name || request.email || '?')[0].toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="text-sm font-bold">{request.name || '—'}</div>
                                    <div className="text-xs text-slate-500">{request.email || '—'}</div>
                                  </div>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-slate-300">{request.edit_type || request.editType || '—'}</td>
                              <td className="px-6 py-4">
                                <div className="flex gap-2 flex-wrap">
                                  {(Array.isArray(request.platforms)
                                    ? request.platforms
                                    : (request.platforms || '').split(',').map(s => s.trim()).filter(Boolean)
                                  ).map((platform) => (
                                    <span key={platform} className="px-2 py-0.5 rounded bg-[#16161d] border border-white/5 text-[10px] text-slate-400">
                                      <i className={`${getPlatformIcon(platform)} mr-1`}></i>
                                      {platform}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-slate-400">
                                {request.created_at ? new Date(request.created_at).toLocaleDateString() : request.submitted || '—'}
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex justify-end gap-2">
                                  <button 
                                    onClick={() => handleApprove(request.id)}
                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-white transition-all"
                                  >
                                    <i className="fa-solid fa-check text-xs"></i>
                                  </button>
                                  <button 
                                    onClick={() => handleReject(request.id)}
                                    className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                                  >
                                    <i className="fa-solid fa-xmark text-xs"></i>
                                  </button>
                                </div>
                              </td>
                            </motion.tr>
                          ))
                        )}
                      </AnimatePresence>
                    </motion.tbody>
                  </table>
                </div>
                
                <div className="p-6 border-t border-white/5 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">
                    Showing {filteredRequests.length} of {pendingRequests.length} pending requests
                  </span>
                  <div className="flex items-center gap-2">
                    <button className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-white border border-white/5 rounded-lg disabled:opacity-30" disabled>
                      Previous
                    </button>
                    <button className="px-4 py-2 text-xs font-bold text-white bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg">
                      Next
                    </button>
                  </div>
                </div>
              </div>
            </motion.section>

            {/* Active Members Table */}
            <motion.section className="mt-10" {...fadeUp(0.5)}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-white">Active Members</h2>
                  <span className="bg-green-500/10 text-green-400 border border-green-500/20 text-xs px-3 py-1 rounded-full font-black">
                    {activeMembers.length} active users
                  </span>
                </div>
              </div>

              <div className="glass-panel overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="bg-white/5">
                      <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold">User</th>
                      <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold">Edit Type</th>
                      <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold">Role</th>
                      <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold">Joined</th>
                      <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold">Status</th>
                      <th className="px-6 py-4 text-[11px] uppercase tracking-widest text-slate-500 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {activeMembers.map((member) => (
                      <tr key={member.id} className="hover:bg-white/2 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center font-bold text-white text-sm">
                              {(member.name || member.email || '?')[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="text-sm font-bold flex items-center gap-2">
                                {member.name || member.email || '—'}
                                {member.role === "admin" && (
                                  <span className="text-[9px] bg-[#7C3AED]/20 text-[#7C3AED] border border-[#7C3AED]/30 px-1.5 py-0.5 rounded-full font-bold">
                                    ADMIN
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500">{member.email || '—'}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-300">{member.edit_type || member.editType || '—'}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`text-xs font-bold capitalize ${
                            member.role === "admin" ? "text-[#7C3AED]" : "text-slate-400"
                          }`}>
                            {member.role || 'editor'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-xs text-slate-500">
                            {member.created_at ? new Date(member.created_at).toLocaleDateString() : member.joined || '—'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${
                              member.status === "approved" || member.status === "Active" ? "bg-green-500" : "bg-slate-600"
                            }`} />
                            <span className={`text-xs capitalize ${
                              member.status === "approved" || member.status === "Active" ? "text-green-400" : "text-slate-500"
                            }`}>
                              {member.status || 'active'}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {member.role !== "admin" && (
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => revokeAccess(member.id)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white transition-all"
                                title="Revoke Access"
                              >
                                <i className="fa-solid fa-ban text-xs" />
                              </button>
                              <button
                                onClick={() => setConfirmDelete(member)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                                title="Delete User"
                              >
                                <i className="fa-solid fa-trash text-xs" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.section>
          </div>
          )}
        </main>
        <BottomNav />
      </div>
      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="glass-panel p-6 w-full max-w-sm mx-4"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center flex-shrink-0">
                <i className="fa-solid fa-triangle-exclamation text-red-400" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">Delete user?</h3>
                <p className="text-xs text-slate-500 mt-0.5">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 mb-6">
              You are about to permanently delete{' '}
              <span className="text-white font-semibold">
                {confirmDelete.name || confirmDelete.email || 'this user'}
              </span>
              . Their profile and access will be removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteUser(confirmDelete.id)}
                className="flex-1 px-4 py-2.5 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-all"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </PageTransition>
  );
};

export default AdminDashboard;
