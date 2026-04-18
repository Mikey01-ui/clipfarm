import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { motion } from 'framer-motion';
import PageTransition from '../components/shared/PageTransition';

const RequestAccess = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    editType: "",
    platforms: [],
    reason: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ 
      ...formData, 
      [e.target.name]: e.target.value 
    });
    setError(""); // Clear error when user starts typing
  };

  const handleSubmit = async (e) => {
  e.preventDefault();
  setError("");
  setLoading(true);

  // 1. Create auth user
  const { data, error: signUpError } = 
    await supabase.auth.signUp({
      email: formData.email,
      password: formData.password,
      options: {
        data: { 
          name: formData.name 
        }
      }
    })

  if (signUpError) {
    setError(signUpError.message);
    setLoading(false);
    return;
  }

  // 2. Update profile with extra request data
  if (data.user) {
    await supabase
      .from("profiles")
      .update({
        name: formData.name,
        edit_type: formData.editType,
        platforms: formData.platforms,
        reason: formData.reason,
        status: "pending"
      })
      .eq("id", data.user.id);

    // 3. Notify admin (fire-and-forget — don't block the UI on this)
    fetch(`${import.meta.env.VITE_API_URL}/api/notify-admin`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "ngrok-skip-browser-warning": "true" },
      body: JSON.stringify({
        name: formData.name,
        email: formData.email,
        editType: formData.editType,
      }),
    }).catch(() => {});
  }

  setLoading(false);
  setSuccess(true);
};

  if (success) {
    return (
      <PageTransition>
        <main className="h-screen flex flex-col md:flex-row overflow-hidden">
        {/* Branding Panel — hidden on mobile */}
        <section className="hidden md:flex h-screen overflow-hidden relative w-full md:w-1/2 md:h-screen bg-[#0a0a0f] flex-col justify-between p-8 md:p-10 border-r border-white/5">
            {/* Background Effects */}
            <div className="absolute inset-0 grid-texture pointer-events-none"></div>
            <div className="glow-blob pointer-events-none"></div>
            
            {/* Top Branding */}
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
                  <i className="fa-solid fa-crop-simple text-brand-background text-lg" />
                </div>
                <span className="text-xl font-bold tracking-tight">
                  clipfarm<span className="text-brand-primary">.ai</span>
                </span>
              </div>
              <p className="text-white/50 text-sm font-medium">Self-hosted. Private. Built for editors.</p>
            </div>
          </section>

          {/* Success Panel */}
          <section className="h-screen overflow-hidden w-full md:w-1/2 bg-[#16161d] flex flex-col justify-center items-center p-8 md:p-10">
            <div className="w-full max-w-md text-center flex flex-col items-center gap-6">
              
              <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                <i className="fa-solid fa-check text-primary text-2xl"></i>
              </div>
              
              <h2 className="text-3xl font-black text-white">
                Request Submitted!
              </h2>
              
              <p className="text-slate-400 text-sm max-w-sm">
                Request submitted! You'll receive access once an admin approves it.
              </p>
              
              <button 
                onClick={() => navigate("/")}
                className="text-primary text-sm font-bold hover:underline flex items-center gap-2"
              >
                <i className="fa-solid fa-arrow-left"></i>
                Back to Home
              </button>
              
            </div>
          </section>
        </main>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <main className="h-screen flex flex-col md:flex-row overflow-hidden">
        {/* Branding Panel — hidden on mobile */}
        <section className="hidden md:flex h-screen overflow-hidden relative w-full md:w-1/2 md:h-screen bg-[#0a0a0f] flex-col justify-between p-6 sm:p-8 lg:p-10 border-r border-white/5">
          {/* Background Effects */}
          <div className="absolute inset-0 grid-texture pointer-events-none"></div>
          <div className="glow-blob pointer-events-none"></div>
          
          {/* Top Branding */}
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center">
                <i className="fa-solid fa-crop-simple text-brand-background text-lg" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                clipfarm<span className="text-brand-primary">.ai</span>
              </span>
            </div>
            <p className="text-white/50 text-sm font-medium">Self-hosted. Private. Built for editors.</p>
          </div>
          
          {/* Middle Content */}
          <div className="relative z-10 max-w-lg">
            <motion.h1 
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black leading-[1.1] mb-4 sm:mb-5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
            >
              The Clip Discovery Tool You've Been <span className="text-[#00f2ff]">Waiting For.</span>
            </motion.h1>
            <motion.ul 
              className="space-y-3 sm:space-y-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
            >
              <motion.li 
                className="flex items-start gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3, ease: "easeOut" }}
              >
                <i className="fa-solid fa-circle-check text-[#00f2ff]"></i>
                <span className="text-slate-200 text-sm sm:text-base">Search across YouTube, TikTok &amp; more</span>
              </motion.li>
              <motion.li 
                className="flex items-start gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.4, ease: "easeOut" }}
              >
                <i className="fa-solid fa-circle-check text-[#00f2ff]"></i>
                <span className="text-slate-200 text-sm sm:text-base">Filter by resolution, ratio &amp; platform</span>
              </motion.li>
              <motion.li 
                className="flex items-start gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.5, ease: "easeOut" }}
              >
                <i className="fa-solid fa-circle-check text-[#00f2ff]"></i>
                <span className="text-slate-200 text-sm sm:text-base">Preview clips without leaving app</span>
              </motion.li>
            </motion.ul>
          </div>
          
          {/* Bottom Auth Switch */}
          <div className="relative z-10">
            <p className="text-slate-400 text-sm sm:text-base">
              Already have access? 
              <button 
                onClick={() => navigate("/login")}
                className="text-[#00f2ff] font-bold hover:underline ml-1"
              >
                Sign in
              </button>
            </p>
          </div>
        </section>

        {/* Form Panel */}
        <section className="w-full md:w-1/2 bg-[#16161d] h-screen flex flex-col p-5 sm:p-6 lg:p-8 overflow-y-auto scrollbar-hide">
          {/* Back Button */}
          <div className="mb-3 flex-shrink-0">
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
            >
              <i className="fa-solid fa-arrow-left"></i>
              Back to Home
            </button>
          </div>

          <div className="max-w-md mx-auto w-full flex flex-col justify-between flex-1 min-h-0">
            <div>
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00f2ff]/10 border border-[#00f2ff]/20 text-[#00f2ff] text-[10px] font-bold tracking-widest uppercase mb-3">
                <i className="fa-solid fa-lock text-[10px]"></i>
                Members Only — Sign In
              </div>

              {/* Header */}
              <div className="mb-4">
                <h2 className="text-2xl font-black mb-1">Create your account</h2>
                <p className="text-slate-400 text-sm">Tell us a bit about yourself and we'll review your application within 24-48 hours.</p>
              </div>

              {/* Registration Form */}
              <form onSubmit={handleSubmit} className="space-y-2.5">
                {/* Full Name */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide" htmlFor="name">Full Name</label>
                  <div className="relative group border border-white/10 bg-[#0d0d14] rounded-lg transition-all focus-within:border-[#00f2ff]/40">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <i className="fa-solid fa-user text-white/30 group-focus-within:text-[#00f2ff] transition-colors text-sm"></i>
                    </div>
                    <input
                      className="block w-full pl-10 pr-4 py-2.5 rounded-lg bg-transparent text-white placeholder-white/25 text-sm focus:outline-none"
                      id="name"
                      name="name"
                      placeholder="Full Name"
                      required
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide" htmlFor="email">Email Address</label>
                  <div className="relative group border border-white/10 bg-[#0d0d14] rounded-lg transition-all focus-within:border-[#00f2ff]/40">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <i className="fa-solid fa-envelope text-white/30 group-focus-within:text-[#00f2ff] transition-colors text-sm"></i>
                    </div>
                    <input
                      className="block w-full pl-10 pr-4 py-2.5 rounded-lg bg-transparent text-white placeholder-white/25 text-sm focus:outline-none"
                      id="email"
                      name="email"
                      placeholder="Email Address"
                      required
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide" htmlFor="password">Create a password</label>
                  <div className="relative group border border-white/10 bg-[#0d0d14] rounded-lg transition-all focus-within:border-[#00f2ff]/40">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <i className="fa-solid fa-lock text-white/30 group-focus-within:text-[#00f2ff] transition-colors text-sm"></i>
                    </div>
                    <input
                      className="block w-full pl-10 pr-4 py-2.5 rounded-lg bg-transparent text-white placeholder-white/25 text-sm focus:outline-none"
                      id="password"
                      name="password"
                      placeholder="Create a password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                {/* What do you edit? */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide" htmlFor="edit-type">What do you edit?</label>
                  <div className="relative group border border-white/10 bg-[#0d0d14] rounded-lg transition-all focus-within:border-[#00f2ff]/40">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <i className="fa-solid fa-clapperboard text-white/30 group-focus-within:text-[#00f2ff] transition-colors text-sm"></i>
                    </div>
                    <select
                      className="block w-full pl-10 pr-8 py-2.5 rounded-lg bg-transparent text-white/80 text-sm focus:outline-none appearance-none"
                      id="edit-type"
                      name="editType"
                      value={formData.editType}
                      onChange={handleChange}
                    >
                      <option disabled value="" className="bg-[#0d0d14]">What do you edit?</option>
                      <option value="anime" className="bg-[#0d0d14]">Anime / AMV</option>
                      <option value="short" className="bg-[#0d0d14]">Short Form (Reels/TikTok)</option>
                      <option value="long" className="bg-[#0d0d14]">Long Form (YouTube/Docs)</option>
                      <option value="music" className="bg-[#0d0d14]">Music Videos</option>
                      <option value="commercial" className="bg-[#0d0d14]">Commercial</option>
                      <option value="other" className="bg-[#0d0d14]">Other</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
                      <i className="fa-solid fa-chevron-down text-white/30 text-xs"></i>
                    </div>
                  </div>
                </div>

                {/* Platforms */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide" htmlFor="platforms">Platforms you use most</label>
                  <div className="relative group border border-white/10 bg-[#0d0d14] rounded-lg transition-all focus-within:border-[#00f2ff]/40">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <i className="fa-solid fa-globe text-white/30 group-focus-within:text-[#00f2ff] transition-colors text-sm"></i>
                    </div>
                    <input
                      className="block w-full pl-10 pr-4 py-2.5 rounded-lg bg-transparent text-white placeholder-white/25 text-sm focus:outline-none"
                      id="platforms"
                      name="platforms"
                      placeholder="YouTube, TikTok, Instagram..."
                      type="text"
                      value={formData.platforms}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Why access? */}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide" htmlFor="why-access">Why do you want access?</label>
                  <textarea
                    className="block w-full px-4 py-2.5 rounded-lg bg-[#0d0d14] border border-white/10 text-white placeholder-white/25 text-sm focus:outline-none focus:border-[#00f2ff]/40 resize-none transition-all"
                    id="why-access"
                    name="reason"
                    placeholder="Tell us about your editing work..."
                    rows="2"
                    value={formData.reason}
                    onChange={handleChange}
                  ></textarea>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full bg-[#00f2ff] hover:bg-[#00f2ff]/90 text-[#0a0a0f] font-black py-3 rounded-xl transition-all flex items-center justify-center group shadow-[0_0_20px_rgba(0,242,255,0.3)] hover:shadow-[0_0_30px_rgba(0,242,255,0.5)] ${
                    loading ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <span>Request Access</span>
                      <i className="fa-solid fa-arrow-right ml-2 group-hover:translate-x-1 transition-transform"></i>
                    </>
                  )}
                </button>

                {error && (
                  <p className="text-red-400 text-xs text-center">{error}</p>
                )}
              </form>
            </div>

            {/* Bottom: Privacy + Footer */}
            <div className="mt-4 pt-4 border-t border-white/5">
              <div className="flex items-center justify-center gap-2 text-white/30 mb-2">
                <i className="fa-solid fa-shield-halved text-[#00f2ff]/40 text-xs"></i>
                <p className="text-xs">Your information is private and never shared with third parties.</p>
              </div>
              <p className="text-[10px] uppercase tracking-widest text-white/20 text-center">
                2025 clipfarm.ai — All rights reserved.
              </p>
            </div>
          </div>
        </section>
      </main>
    </PageTransition>
  );
};

export default RequestAccess;
