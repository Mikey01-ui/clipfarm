import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import { useAuth } from '../context/AuthContext';
import PageTransition from '../components/shared/PageTransition';

const Login = () => {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const { signIn, user } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion) return;

      gsap.from('.lg-enter-brand', { autoAlpha: 0, y: 12, duration: 0.45, ease: 'power2.out' });
      gsap.from('.lg-enter-title', { autoAlpha: 0, y: 18, duration: 0.55, delay: 0.1, ease: 'power2.out' });
      gsap.from('.lg-enter-copy', { autoAlpha: 0, y: 12, duration: 0.45, delay: 0.18, ease: 'power2.out' });
      gsap.from('.lg-enter-point', {
        autoAlpha: 0,
        y: 10,
        duration: 0.35,
        stagger: 0.07,
        delay: 0.22,
        ease: 'power2.out',
      });
      gsap.from('.lg-enter-card', { autoAlpha: 0, y: 20, duration: 0.6, delay: 0.15, ease: 'power2.out' });
      gsap.from('.lg-enter-row', {
        autoAlpha: 0,
        y: 8,
        duration: 0.28,
        stagger: 0.05,
        delay: 0.25,
        ease: 'power2.out',
      });
      gsap.from('.lg-enter-submit', {
        autoAlpha: 0,
        y: 8,
        duration: 0.32,
        delay: 0.48,
        ease: 'power2.out',
        clearProps: 'all',
      });

      gsap.to('.lg-orb-a', {
        x: 16,
        y: -14,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.lg-orb-b', {
        x: -14,
        y: 16,
        duration: 9,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const normalizedEmail = email.trim().toLowerCase();
    const { error: signInError } = await signIn(normalizedEmail, password);

    if (signInError) {
      setError(signInError.message === 'Invalid login credentials' ? 'Incorrect email or password.' : signInError.message);
      setLoading(false);
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  return (
    <PageTransition>
      <main ref={rootRef} className="min-h-screen bg-[#090a12] text-white relative overflow-hidden">
        <div className="ra-grid absolute inset-0 pointer-events-none" />
        <div className="lg-orb-a absolute -left-28 top-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-[90px] pointer-events-none" />
        <div className="lg-orb-b absolute -right-24 bottom-20 h-72 w-72 rounded-full bg-blue-500/20 blur-[100px] pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_30%_15%,rgba(255,255,255,0.06),transparent_40%)]" />

        <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl grid-cols-1 lg:grid-cols-2">
          <section className="px-6 pt-8 pb-10 sm:px-10 lg:px-12 lg:py-12 lg:border-r lg:border-white/10 flex flex-col justify-between">
            <div className="lg-enter-brand">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="mb-10 inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm"
              >
                <i className="fa-solid fa-arrow-left text-xs" />
                Back to Home
              </button>

              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-[#00f2ff] text-black flex items-center justify-center">
                  <i className="fa-solid fa-crop-simple" />
                </div>
                <span className="font-bold text-xl tracking-tight">clipfarm.ai</span>
              </div>
              <p className="text-slate-400 text-sm">Self-hosted. Private. Built for editors.</p>
            </div>

            <div className="max-w-xl">
              <h1 className="lg-enter-title text-4xl sm:text-5xl lg:text-6xl font-black leading-[0.98] mb-5 text-balance">
                Welcome back.
                <br />
                Find your next
                <span className="text-[#00f2ff]"> perfect clip.</span>
              </h1>
              <p className="lg-enter-copy text-slate-300 mb-7 max-w-lg">
                Log in to your private workspace and jump back into saved searches, bookmarks, and fresh discoveries.
              </p>

              <ul className="space-y-3">
                <li className="lg-enter-point flex items-start gap-3 text-slate-200">
                  <i className="fa-solid fa-circle-check text-[#00f2ff] mt-1 text-sm" />
                  <span>Your saved searches are ready to reuse.</span>
                </li>
                <li className="lg-enter-point flex items-start gap-3 text-slate-200">
                  <i className="fa-solid fa-circle-check text-[#00f2ff] mt-1 text-sm" />
                  <span>Your bookmarked clips stay organized by project.</span>
                </li>
                <li className="lg-enter-point flex items-start gap-3 text-slate-200">
                  <i className="fa-solid fa-circle-check text-[#00f2ff] mt-1 text-sm" />
                  <span>New clips are waiting since your last session.</span>
                </li>
              </ul>
            </div>

            <p className="text-sm text-slate-400 mt-10">
              Need an account?
              <button
                type="button"
                onClick={() => navigate('/request-access')}
                className="text-[#00f2ff] font-semibold ml-1 hover:underline"
              >
                Request access
              </button>
            </p>
          </section>

          <section className="px-6 py-10 sm:px-10 lg:px-12 lg:py-12 flex items-center">
            <div className="lg-enter-card w-full max-w-xl mx-auto rounded-3xl border border-white/15 bg-[linear-gradient(180deg,rgba(255,255,255,0.07)_0%,rgba(255,255,255,0.03)_100%)] backdrop-blur-xl p-6 sm:p-8 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
              <div className="lg-enter-row inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00f2ff]/12 border border-[#00f2ff]/25 text-[#00f2ff] text-[10px] font-bold tracking-[0.18em] uppercase mb-4">
                <i className="fa-solid fa-lock text-[10px]" />
                Members Only - Sign In
              </div>

              <header className="lg-enter-row mb-6">
                <h2 className="text-3xl font-black mb-2">Sign in</h2>
                <p className="text-slate-300 text-sm">Use your account details to access your private clip workflow.</p>
              </header>

              <form onSubmit={handleLogin} className="space-y-4">
                <label className="lg-enter-row space-y-2 block">
                  <span className="text-xs font-semibold tracking-wide uppercase text-slate-300">Email Address</span>
                  <input
                    className="w-full rounded-xl border border-white/10 bg-[#0b0d15]/90 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00f2ff]/55 focus:ring-2 focus:ring-[#00f2ff]/15"
                    id="email"
                    name="email"
                    placeholder="you@example.com"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>

                <label className="lg-enter-row space-y-2 block">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold tracking-wide uppercase text-slate-300">Password</span>
                    <button
                      type="button"
                      onClick={() => setError('Password reset is coming soon. Please contact an admin for now.')}
                      className="text-xs text-[#00f2ff] hover:text-[#00f2ff]/85"
                    >
                      Forgot?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      className="w-full rounded-xl border border-white/10 bg-[#0b0d15]/90 px-3.5 py-3 pr-12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00f2ff]/55 focus:ring-2 focus:ring-[#00f2ff]/15"
                      id="password"
                      name="password"
                      placeholder="Your password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 px-4 text-slate-400 hover:text-white"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
                    </button>
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={loading || !email.trim() || !password}
                  className={`lg-enter-submit w-full rounded-xl border border-[#00f2ff]/40 bg-[#00f2ff] text-black font-black py-3.5 transition hover:brightness-110 shadow-[0_12px_30px_rgba(0,242,255,0.3)] ${
                    loading || !email.trim() || !password ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>

                {error && <p className="lg-enter-row text-red-400 text-sm text-center">{error}</p>}
              </form>

              <div className="lg-enter-row my-6 relative">
                <div className="border-t border-white/10" />
                <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 top-0 px-3 text-[11px] uppercase tracking-[0.18em] text-slate-500 bg-[#151823]">
                  or
                </span>
              </div>

              <button
                type="button"
                className="lg-enter-row w-full py-3.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.07] transition text-white font-semibold text-sm"
              >
                <span className="inline-flex items-center gap-2">
                  <i className="fa-brands fa-google" />
                  Continue with Google
                </span>
              </button>

              <p className="lg-enter-row mt-5 text-xs text-center text-slate-400">
                Your login is encrypted and secure.
              </p>

              <p className="lg-enter-row lg:hidden mt-4 text-sm text-center text-slate-400">
                Need an account?
                <button
                  type="button"
                  onClick={() => navigate('/request-access')}
                  className="text-[#00f2ff] font-semibold ml-1 hover:underline"
                >
                  Request access
                </button>
              </p>
            </div>
          </section>
        </div>
      </main>
    </PageTransition>
  );
};

export default Login;
