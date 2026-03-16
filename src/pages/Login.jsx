import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import PageTransition from '../components/shared/PageTransition';

const Login = () => {
  const navigate = useNavigate();
  const { signIn, user } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // If already logged in redirect straight to dashboard
  if (user) return <Navigate to="/dashboard" replace />;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      setError(
        error.message === "Invalid login credentials"
          ? "Incorrect email or password."
          : error.message
      );
      setLoading(false);
      return;
    }

    navigate("/dashboard", { replace: true });
  };

  const fadeUp = (delay) => ({
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { 
      duration: 0.4, 
      delay,
      ease: "easeOut" 
    }
  });

  return (
    <PageTransition>
      <main className="h-screen flex flex-col lg:flex-row overflow-hidden">
        {/* Left Branding Panel — hidden on mobile, shown on lg+ */}
        <motion.section 
          className="hidden lg:flex h-screen overflow-hidden relative w-full lg:w-1/2 bg-[#0a0a0f] flex-col justify-between p-6 sm:p-8 lg:p-10 border-r border-white/5"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* Background Effects */}
          <div className="absolute inset-0 grid-overlay opacity-20 pointer-events-none"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 glow-effect pointer-events-none"></div>
          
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
            <p className="text-slate-400 font-medium text-sm">Self-hosted. Private. Built for editors.</p>
          </div>
          
          {/* Middle Content */}
          <div className="relative z-10 max-w-lg">
            <motion.h1 
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-4"
              {...fadeUp(0.1)}
            >
              Welcome Back, <br />
              Let's Find Your <span className="text-[#00f2ff]">Next Clip.</span>
            </motion.h1>
            <motion.p 
              className="text-slate-400 text-base sm:text-lg mb-6 leading-relaxed"
              {...fadeUp(0.2)}
            >
              Log in to your private dashboard and pick up right where you left off.
            </motion.p>
            <motion.ul 
              className="space-y-3"
              {...fadeUp(0.3)}
            >
              <motion.li 
                className="flex items-center gap-3"
                {...fadeUp(0.4)}
              >
                <i className="fa-solid fa-circle-check text-[#00f2ff]"></i>
                <span className="text-slate-200 text-sm sm:text-base">Your saved searches are waiting</span>
              </motion.li>
              <motion.li 
                className="flex items-center gap-3"
                {...fadeUp(0.5)}
              >
                <i className="fa-solid fa-circle-check text-[#00f2ff]"></i>
                <span className="text-slate-200 text-sm sm:text-base">Your bookmarked clips are ready</span>
              </motion.li>
              <motion.li 
                className="flex items-center gap-3"
                {...fadeUp(0.6)}
              >
                <i className="fa-solid fa-circle-check text-[#00f2ff]"></i>
                <span className="text-slate-200 text-sm sm:text-base">New clips added since your last visit</span>
              </motion.li>
            </motion.ul>
          </div>
          
          {/* Bottom Request Access */}
          <div className="relative z-10">
            <p className="text-slate-400 text-sm sm:text-base">
              Don't have access yet? 
              <button 
                onClick={() => navigate("/request-access")}
                className="text-[#00f2ff] hover:underline transition-all ml-1 font-semibold"
              >
                Request Access
              </button>
            </p>
          </div>
        </motion.section>

        {/* Right Form Panel — full width on mobile, half width on lg+ */}
        <section className="w-full lg:w-1/2 bg-[#16161d] h-full relative flex flex-col p-6 sm:p-8 lg:p-10 overflow-y-auto max-h-full scrollbar-hide">
          {/* Back Button */}
          <div className="mb-6">
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
            >
              <i className="fa-solid fa-arrow-left"></i>
              Back to Home
            </button>
          </div>
          
          <div className="max-w-md mx-auto w-full my-auto">
            {/* Badge */}
            <motion.div 
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00f2ff]/10 border border-[#00f2ff]/20 text-[#00f2ff] text-[10px] font-bold tracking-widest uppercase mb-4"
              {...fadeUp(0.1)}
            >
              <i className="fa-solid fa-lock text-[10px]"></i>
              Members Only — Sign In
            </motion.div>
            
            {/* Header */}
            <motion.header 
              className="mb-6"
              {...fadeUp(0.2)}
            >
              <h2 className="text-2xl sm:text-3xl font-black mb-2">Welcome back</h2>
              <p className="text-slate-400 text-sm sm:text-base">Enter your credentials to access your private clipfarm.ai dashboard.</p>
            </motion.header>

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-3 sm:space-y-4">
              {/* Email Field */}
              <motion.div 
                className="space-y-2"
                {...fadeUp(0.3)}
              >
                <label className="block text-sm font-semibold text-slate-300" htmlFor="email">Email Address</label>
                <div className="relative group border border-white/10 bg-[#0d0d14] rounded-lg transition-all focus-within:border-[#00f2ff]/40">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <i className="fa-solid fa-envelope text-slate-500 group-focus-within:text-[#00f2ff] transition-colors"></i>
                  </div>
                  <input 
                    className="block w-full pl-10 pr-4 py-3 bg-transparent text-white placeholder-slate-600 focus:outline-none text-sm" 
                    id="email" 
                    name="email" 
                    placeholder="your@email.com" 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </motion.div>

              {/* Password Field */}
              <motion.div 
                className="space-y-2"
                {...fadeUp(0.4)}
              >
                <div className="flex justify-between items-center">
                  <label className="block text-sm font-semibold text-slate-300" htmlFor="password">Password</label>
                  <button 
                    type="button"
                    className="text-xs font-semibold text-[#00f2ff] hover:text-[#00f2ff]/80 transition-colors"
                    onClick={() => console.log("forgot password")}
                  >
                    Forgot your password?
                  </button>
                </div>
                <div className="relative group border border-white/10 bg-[#0d0d14] rounded-lg transition-all focus-within:border-[#00f2ff]/40">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <i className="fa-solid fa-lock text-slate-500 group-focus-within:text-[#00f2ff] transition-colors"></i>
                  </div>
                  <input 
                    className="block w-full pl-10 pr-10 py-3 bg-transparent text-white placeholder-slate-600 focus:outline-none text-sm" 
                    id="password" 
                    name="password" 
                    placeholder="Your password" 
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button 
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-white transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"} text-sm`}></i>
                  </button>
                </div>
              </motion.div>

              {/* Submit Button */}
              <motion.button 
                type="submit"
                disabled={loading}
                className={`w-full bg-[#00f2ff] text-black font-bold py-3.5 rounded-lg flex items-center justify-center gap-2 transition-transform active:scale-[0.98] hover:scale-[1.01] shadow-cyan-glow group ${
                  loading ? 'opacity-70 cursor-not-allowed' : ''
                }`}
                {...fadeUp(0.5)}
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In</span>
                    <i className="fa-solid fa-arrow-right text-sm transition-transform group-hover:translate-x-1"></i>
                  </>
                )}
              </motion.button>

              {/* Error Message */}
              {error && (
                <motion.p 
                  className="text-red-400 text-xs text-center mt-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {error}
                </motion.p>
              )}
            </form>

            {/* Divider */}
            <motion.div 
              className="relative my-6"
              {...fadeUp(0.6)}
            >
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/5"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#16161d] px-4 text-slate-500 font-bold tracking-widest">or</span>
              </div>
            </motion.div>

            {/* Social Button */}
            <motion.button 
              className="w-full py-3.5 rounded-lg glass-panel flex items-center justify-center gap-3 text-white font-semibold text-sm active:scale-[0.98] transition-transform"
              {...fadeUp(0.7)}
            >
              <i className="fa-brands fa-google"></i>
              Continue with Google
            </motion.button>

            {/* Secure Footer */}
            <motion.div 
              className="mt-6 flex items-center justify-center gap-2 text-slate-500 text-xs"
              {...fadeUp(0.8)}
            >
              <i className="fa-solid fa-shield-halved text-[#00f2ff]/70"></i>
              <span className="text-xs sm:text-sm">Your login is encrypted and secure.</span>
            </motion.div>

            {/* Request Access — only visible on mobile since branding panel is hidden */}
            <motion.p
              className="lg:hidden mt-4 text-center text-slate-400 text-sm"
              {...fadeUp(0.85)}
            >
              Don't have access yet?{' '}
              <button
                type="button"
                onClick={() => navigate("/request-access")}
                className="text-[#00f2ff] hover:underline font-semibold"
              >
                Request Access
              </button>
            </motion.p>

            {/* Copyright Footer */}
            <motion.footer 
              className="mt-auto pt-8 text-center text-slate-600 text-xs tracking-tight"
              {...fadeUp(0.9)}
            >
              © 2025 clipfarm.ai — All rights reserved.
            </motion.footer>
          </div>
        </section>
      </main>
    </PageTransition>
  );
};

export default Login;
