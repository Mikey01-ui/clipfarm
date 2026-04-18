import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { gsap } from 'gsap';
import PageTransition from '../components/shared/PageTransition';

const RequestAccess = () => {
  const navigate = useNavigate();
  const rootRef = useRef(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    editType: '',
    platforms: '',
    reason: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion) return;

      if (success) {
        gsap.fromTo(
          '.ra-success-card',
          { autoAlpha: 0, y: 16, scale: 0.98 },
          { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: 'power2.out' }
        );
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } });
      tl.from('.ra-enter-brand', { autoAlpha: 0, y: 14, duration: 0.45 })
        .from('.ra-enter-title', { autoAlpha: 0, y: 18, duration: 0.55 }, '-=0.15')
        .from('.ra-enter-copy', { autoAlpha: 0, y: 14, duration: 0.45 }, '-=0.25')
        .from('.ra-enter-point', { autoAlpha: 0, y: 10, stagger: 0.07, duration: 0.35 }, '-=0.2')
        .from('.ra-enter-card', { autoAlpha: 0, y: 18, duration: 0.55 }, '-=0.35')
        .from('.ra-enter-row', { autoAlpha: 0, y: 8, stagger: 0.05, duration: 0.28 }, '-=0.35')
        .from('.ra-enter-foot', { autoAlpha: 0, y: 8, duration: 0.35 }, '-=0.2');

      gsap.to('.ra-orb-a', {
        x: 18,
        y: -14,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to('.ra-orb-b', {
        x: -14,
        y: 16,
        duration: 9,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    }, rootRef);

    return () => ctx.revert();
  }, [success]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const normalizedEmail = formData.email.trim().toLowerCase();
    const platformList = formData.platforms
      .split(',')
      .map((platform) => platform.trim())
      .filter(Boolean);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email: normalizedEmail,
      password: formData.password,
      options: {
        data: {
          name: formData.name,
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      await supabase
        .from('profiles')
        .update({
          name: formData.name,
          edit_type: formData.editType,
          platforms: platformList,
          reason: formData.reason,
          status: 'pending',
        })
        .eq('id', data.user.id);

      fetch(`${import.meta.env.VITE_API_URL}/api/notify-admin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({
          name: formData.name,
          email: normalizedEmail,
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
        <main className="min-h-screen bg-[#090a12] text-white flex items-center justify-center px-4 py-10">
          <section className="ra-success-card w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] backdrop-blur-xl p-8 text-center shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
            <div className="mx-auto mb-5 h-14 w-14 rounded-2xl bg-[#00f2ff]/20 border border-[#00f2ff]/30 flex items-center justify-center">
              <i className="fa-solid fa-check text-[#00f2ff] text-xl" />
            </div>
            <h2 className="text-3xl font-black mb-3">Request submitted</h2>
            <p className="text-slate-300 text-sm mb-7">
              You are in the queue. Once approved, you can sign in and start searching clips immediately.
            </p>
            <button
              onClick={() => navigate('/login')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#00f2ff] text-black font-bold px-6 py-3 hover:brightness-110 transition"
            >
              Continue to Login
              <i className="fa-solid fa-arrow-right text-xs" />
            </button>
          </section>
        </main>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <main ref={rootRef} className="min-h-screen bg-[#090a12] text-white relative overflow-hidden">
        <div className="ra-grid absolute inset-0 pointer-events-none" />
        <div className="ra-orb-a absolute -left-28 top-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-[90px] pointer-events-none" />
        <div className="ra-orb-b absolute -right-24 bottom-20 h-72 w-72 rounded-full bg-blue-500/20 blur-[100px] pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_70%_20%,rgba(255,255,255,0.06),transparent_38%)]" />

        <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl grid-cols-1 lg:grid-cols-2">
          <section className="px-6 pt-8 pb-10 sm:px-10 lg:px-12 lg:py-12 lg:border-r lg:border-white/10 flex flex-col justify-between">
            <div className="ra-enter-brand">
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
              <h1 className="ra-enter-title text-4xl sm:text-5xl lg:text-6xl font-black leading-[0.98] mb-5 text-balance">
                Get approved.
                <br />
                Start clipping
                <span className="text-[#00f2ff]"> faster.</span>
              </h1>
              <p className="ra-enter-copy text-slate-300 mb-7 max-w-lg">
                Request access in under a minute. We review every account manually to keep the tool high-signal and spam-free.
              </p>

              <ul className="space-y-3">
                <li className="ra-enter-point flex items-start gap-3 text-slate-200">
                  <i className="fa-solid fa-circle-check text-[#00f2ff] mt-1 text-sm" />
                  <span>Search YouTube, TikTok, Vimeo and more from one place.</span>
                </li>
                <li className="ra-enter-point flex items-start gap-3 text-slate-200">
                  <i className="fa-solid fa-circle-check text-[#00f2ff] mt-1 text-sm" />
                  <span>Save and organize clips by project without leaving your flow.</span>
                </li>
                <li className="ra-enter-point flex items-start gap-3 text-slate-200">
                  <i className="fa-solid fa-circle-check text-[#00f2ff] mt-1 text-sm" />
                  <span>Private access keeps results relevant for real editors.</span>
                </li>
              </ul>
            </div>

            <p className="ra-enter-foot mt-10 text-sm text-slate-400">
              Already have access?
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="text-[#00f2ff] font-semibold ml-1 hover:underline"
              >
                Sign in
              </button>
            </p>
          </section>

          <section className="px-6 py-10 sm:px-10 lg:px-12 lg:py-12 flex items-center">
            <div className="ra-enter-card w-full max-w-xl mx-auto rounded-3xl border border-white/15 bg-[linear-gradient(180deg,rgba(255,255,255,0.07)_0%,rgba(255,255,255,0.03)_100%)] backdrop-blur-xl p-6 sm:p-8 shadow-[0_30px_80px_rgba(0,0,0,0.45)]">
              <div className="ra-enter-row inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00f2ff]/12 border border-[#00f2ff]/25 text-[#00f2ff] text-[10px] font-bold tracking-[0.18em] uppercase mb-4">
                <i className="fa-solid fa-user-lock text-[10px]" />
                Members Only - Request Access
              </div>

              <header className="ra-enter-row mb-6">
                <h2 className="text-3xl font-black mb-2">Create your account</h2>
                <p className="text-slate-300 text-sm">Share a bit about your work. Most requests are approved within 24 to 48 hours.</p>
              </header>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="ra-enter-row grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 block">
                    <span className="text-xs font-semibold tracking-wide uppercase text-slate-300">Full Name</span>
                    <input
                      className="w-full rounded-xl border border-white/10 bg-[#0b0d15]/90 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00f2ff]/55 focus:ring-2 focus:ring-[#00f2ff]/15"
                      id="name"
                      name="name"
                      placeholder="Full Name"
                      required
                      type="text"
                      value={formData.name}
                      onChange={handleChange}
                    />
                  </label>

                  <label className="space-y-2 block">
                    <span className="text-xs font-semibold tracking-wide uppercase text-slate-300">Email Address</span>
                    <input
                      className="w-full rounded-xl border border-white/10 bg-[#0b0d15]/90 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00f2ff]/55 focus:ring-2 focus:ring-[#00f2ff]/15"
                      id="email"
                      name="email"
                      placeholder="you@example.com"
                      required
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                    />
                  </label>
                </div>

                <label className="ra-enter-row space-y-2 block">
                  <span className="text-xs font-semibold tracking-wide uppercase text-slate-300">Create Password</span>
                  <div className="relative">
                    <input
                      className="w-full rounded-xl border border-white/10 bg-[#0b0d15]/90 px-3.5 py-3 pr-12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00f2ff]/55 focus:ring-2 focus:ring-[#00f2ff]/15"
                      id="password"
                      name="password"
                      placeholder="At least 6 characters"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={handleChange}
                      required
                      minLength={6}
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

                <div className="ra-enter-row grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 block">
                    <span className="text-xs font-semibold tracking-wide uppercase text-slate-300">What Do You Edit?</span>
                    <select
                      className="w-full rounded-xl border border-white/10 bg-[#0b0d15]/90 px-3.5 py-3 text-sm text-white focus:outline-none focus:border-[#00f2ff]/55 focus:ring-2 focus:ring-[#00f2ff]/15"
                      id="edit-type"
                      name="editType"
                      value={formData.editType}
                      onChange={handleChange}
                      required
                    >
                      <option value="" disabled>
                        Select one
                      </option>
                      <option value="anime">Anime / AMV</option>
                      <option value="short">Short Form (Reels/TikTok)</option>
                      <option value="long">Long Form (YouTube/Docs)</option>
                      <option value="music">Music Videos</option>
                      <option value="commercial">Commercial</option>
                      <option value="other">Other</option>
                    </select>
                  </label>

                  <label className="space-y-2 block">
                    <span className="text-xs font-semibold tracking-wide uppercase text-slate-300">Platforms</span>
                    <input
                      className="w-full rounded-xl border border-white/10 bg-[#0b0d15]/90 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00f2ff]/55 focus:ring-2 focus:ring-[#00f2ff]/15"
                      id="platforms"
                      name="platforms"
                      placeholder="YouTube, TikTok"
                      type="text"
                      value={formData.platforms}
                      onChange={handleChange}
                    />
                  </label>
                </div>

                <label className="ra-enter-row space-y-2 block">
                  <span className="text-xs font-semibold tracking-wide uppercase text-slate-300">Why do you want access?</span>
                  <textarea
                    className="w-full rounded-xl border border-white/10 bg-[#0b0d15]/90 px-3.5 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00f2ff]/55 focus:ring-2 focus:ring-[#00f2ff]/15 resize-none"
                    id="why-access"
                    name="reason"
                    placeholder="Tell us how you plan to use clipfarm"
                    rows="4"
                    value={formData.reason}
                    onChange={handleChange}
                  />
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className={`ra-enter-row w-full rounded-xl bg-[#00f2ff] text-black font-black py-3.5 transition hover:brightness-110 shadow-[0_12px_30px_rgba(0,242,255,0.3)] ${
                    loading ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {loading ? 'Submitting...' : 'Request Access'}
                </button>

                {error && <p className="ra-enter-row text-red-400 text-sm text-center">{error}</p>}
              </form>

              <p className="ra-enter-foot mt-5 text-xs text-center text-slate-400">
                Your information is encrypted and used only for account approval.
              </p>
            </div>
          </section>
        </div>
      </main>
    </PageTransition>
  );
};

export default RequestAccess;
