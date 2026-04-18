import { useLayoutEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const flowSteps = [
  {
    no: '01',
    title: 'Chat Intent Capture',
    desc: 'ClipAI reads the prompt and identifies vibe, pacing, scene type, and format requirements.'
  },
  {
    no: '02',
    title: 'Recommendation Synthesis',
    desc: 'The assistant generates ranked clip and audio picks directly in chat with quality-aware context.'
  },
  {
    no: '03',
    title: 'Preview + Save Decision',
    desc: 'A selected recommendation opens in preview mode so editors can validate and save instantly.'
  }
];

const Landing = () => {
  const navigate = useNavigate();
  const rootRef = useRef(null);

  useLayoutEffect(() => {
    if (!rootRef.current) return undefined;

    const ctx = gsap.context(() => {
      const getPointInPanel = (selector, xAdjust = 0, yAdjust = 0) => {
        const panel = rootRef.current?.querySelector('.l2-ai-panel');
        const target = rootRef.current?.querySelector(selector);

        if (!panel || !target) return { x: 0, y: 0 };

        const panelRect = panel.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();

        return {
          x: targetRect.left - panelRect.left + targetRect.width / 2 + xAdjust,
          y: targetRect.top - panelRect.top + targetRect.height / 2 + yAdjust
        };
      };

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      gsap.set(
        [
          '.l2-hero-kicker',
          '.l2-title-line',
          '.l2-hero-copy',
          '.l2-hero-actions > *',
          '.l2-trust-pill',
          '.l2-brand-pill',
          '.l2-ai-panel',
          '.l2-ai-user-msg',
          '.l2-ai-typing',
          '.l2-ai-assistant-msg',
          '.l2-ai-rec-card',
          '.l2-ai-preview-panel',
          '.l2-ai-download-dock',
          '.l2-ai-quality-pill',
          '.l2-ai-download-btn',
          '.l2-ai-download-status',
          '.l2-ai-cursor',
          '.l2-flow-card',
          '.l2-feature-card'
        ],
        { opacity: 1, y: 0, x: 0, scale: 1 }
      );

      if (reduceMotion) return;

      const heroIntro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      const sceneTl = gsap.timeline({
        repeat: -1,
        repeatDelay: 1.8,
        paused: true,
        defaults: { ease: 'power2.out' }
      });

      heroIntro
        .from('.l2-hero-kicker', { y: 20, opacity: 0, duration: 0.6 })
        .from('.l2-title-line', { y: 72, opacity: 0, duration: 0.78, stagger: 0.12 }, '-=0.35')
        .from('.l2-hero-copy', { y: 24, opacity: 0, duration: 0.65 }, '-=0.3')
        .from('.l2-hero-actions > *', { y: 18, opacity: 0, duration: 0.5, stagger: 0.1 }, '-=0.32')
        .from('.l2-trust-pill', { y: 14, opacity: 0, duration: 0.4 }, '-=0.2')
        .from('.l2-brand-pill', { y: 14, opacity: 0, duration: 0.4 }, '-=0.18')
        .from(
          '.l2-ai-panel',
          { x: 160, y: 24, opacity: 0, scale: 0.96, rotation: 3, duration: 0.95, ease: 'power4.out' },
          '-=0.48'
        )
        .to('.l2-ai-panel', { x: -8, rotation: -0.5, duration: 0.13, ease: 'power1.out' })
        .to('.l2-ai-panel', { x: 0, rotation: 0, duration: 0.24, ease: 'back.out(2)' })
        .add(() => sceneTl.play(0));

      gsap.to('.l2-grid-overlay', {
        backgroundPosition: '80px 80px',
        duration: 14,
        repeat: -1,
        ease: 'none'
      });

      gsap.to('.l2-orb-a', {
        x: 44,
        y: -28,
        duration: 8,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      gsap.to('.l2-orb-b', {
        x: -52,
        y: 30,
        duration: 10,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      gsap.set([
        '.l2-ai-typing',
        '.l2-ai-assistant-msg',
        '.l2-ai-rec-card',
        '.l2-ai-preview-panel',
        '.l2-ai-download-dock',
        '.l2-ai-download-status'
      ], { autoAlpha: 0 });
      gsap.set('.l2-ai-user-msg', { autoAlpha: 0, x: 18 });
      gsap.set('.l2-ai-cursor', { autoAlpha: 0, x: -40, y: -16 });
      gsap.set('.l2-ai-video-stage', { y: 0, scale: 1, transformOrigin: 'center bottom' });
      gsap.set('.l2-ai-download-shell', { height: 0, overflow: 'hidden' });
      gsap.set('.l2-ai-download-dock', { y: 12 });
      gsap.set('.l2-ai-download-progress', { scaleX: 0, transformOrigin: 'left center' });

      sceneTl
        .to('.l2-ai-user-msg', { autoAlpha: 1, x: 0, duration: 0.45 })
        .to('.l2-ai-typing', { autoAlpha: 1, duration: 0.2 }, '>-0.2')
        .to('.l2-ai-typing', { autoAlpha: 0, duration: 0.2, delay: 0.55 })
        .to('.l2-ai-assistant-msg', { autoAlpha: 1, y: 0, duration: 0.35 })
        .to('.l2-ai-rec-card', { autoAlpha: 1, y: 0, scale: 1, duration: 0.34, stagger: 0.1 }, '-=0.1')
        .to('.l2-ai-cursor', { autoAlpha: 1, duration: 0.2 }, '-=0.2')
        .to('.l2-ai-cursor', { x: 190, y: 248, duration: 0.65, ease: 'power2.inOut' })
        .to('.l2-ai-rec-card[data-pick="true"]', { scale: 0.95, duration: 0.1 })
        .to('.l2-ai-rec-card[data-pick="true"]', { scale: 1.02, duration: 0.18 })
        .to(
          '.l2-ai-rec-card[data-pick="true"]',
          {
            borderColor: 'rgba(90,229,255,0.85)',
            boxShadow: '0 0 0 2px rgba(90,229,255,0.35), 0 12px 35px rgba(0,0,0,0.45)',
            duration: 0.25
          },
          '<'
        )
        .to('.l2-ai-preview-panel', { autoAlpha: 1, y: 0, duration: 0.45 }, '-=0.05')
        .to('.l2-ai-play-ring', {
          boxShadow: '0 0 0 18px rgba(90,229,255,0)',
          duration: 1.1,
          repeat: 1
        }, '<')
        .to('.l2-ai-cursor', { x: 292, y: 564, duration: 0.55, ease: 'power2.inOut' }, '+=0.2')
        .to('.l2-ai-play-ring', { scale: 0.9, duration: 0.08, ease: 'power1.inOut' })
        .to('.l2-ai-play-ring', { scale: 1.08, duration: 0.13, ease: 'power2.out' })
        .to('.l2-ai-play-ring', { scale: 1, duration: 0.12, ease: 'power2.inOut' })
        .to('.l2-ai-video-stage', { y: -10, scale: 0.985, duration: 0.32, ease: 'power2.out' }, '<')
        .to('.l2-ai-download-shell', { height: 'auto', duration: 0.22, ease: 'power2.out' }, '<0.02')
        .to('.l2-ai-download-dock', { autoAlpha: 1, y: 0, duration: 0.32 }, '-=0.02')
        .from('.l2-ai-quality-pill', { y: 8, opacity: 0, duration: 0.24, stagger: 0.07 }, '<0.04')
        .from('.l2-ai-download-btn', { y: 8, opacity: 0, duration: 0.24 }, '<0.1')
        .to('.l2-ai-cursor', {
          ...getPointInPanel('.l2-ai-download-btn', -6, 0),
          duration: 0.5,
          ease: 'power2.inOut'
        }, '+=0.1')
        .to('.l2-ai-download-btn', { scale: 0.94, duration: 0.08, ease: 'power1.inOut' })
        .to('.l2-ai-download-btn', { scale: 1.02, duration: 0.12, ease: 'power2.out' })
        .to('.l2-ai-download-btn', { scale: 1, duration: 0.1, ease: 'power2.inOut' })
        .to('.l2-ai-download-status', { autoAlpha: 1, duration: 0.18 }, '<')
        .to('.l2-ai-download-progress', { scaleX: 1, duration: 0.7, ease: 'power1.inOut' }, '<0.02')
        .to({}, { duration: 0.22 })
        .set(['.l2-ai-assistant-msg', '.l2-ai-rec-card', '.l2-ai-preview-panel', '.l2-ai-download-dock'], { autoAlpha: 0 })
        .set('.l2-ai-user-msg', { autoAlpha: 0, x: 18 })
        .set('.l2-ai-download-status', { autoAlpha: 0 })
        .set('.l2-ai-download-shell', { height: 0 })
        .set('.l2-ai-download-progress', { scaleX: 0 })
        .set('.l2-ai-video-stage', { y: 0, scale: 1 })
        .set('.l2-ai-play-ring', { scale: 1 })
        .set('.l2-ai-cursor', { autoAlpha: 0, x: -40, y: -16 })
        .set('.l2-ai-rec-card[data-pick="true"]', { clearProps: 'borderColor,boxShadow' });

      gsap.to('.l2-hero-shell', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.l2-hero-shell',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.85
        }
      });

      const desktopWorkflow = window.matchMedia('(min-width: 1024px)').matches;
      const workflowTl = gsap.timeline({
        scrollTrigger: desktopWorkflow
          ? {
              trigger: '.l2-workflow-chapter',
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1
            }
          : {
              trigger: '.l2-workflow-section',
              start: 'top 72%'
            }
      });

      gsap.set('.l2-flow-progress', { scaleX: 0, transformOrigin: 'left center' });
      gsap.set('.l2-flow-beam', { autoAlpha: 0, x: 0 });
      gsap.set('.l2-flow-node', { opacity: 0.45, y: 6 });
      gsap.set('.l2-flow-card', { opacity: 0.42, y: 34, scale: 0.97 });

      workflowTl
        .from('.l2-workflow-header', { y: 40, opacity: 0, duration: 0.9 })
        .from('.l2-flow-line', { scaleX: 0, transformOrigin: 'left center', duration: 1 }, '-=0.45')
        .to('.l2-flow-progress', { scaleX: 1, duration: 1.6, ease: 'none' }, '-=0.6')
        .to('.l2-flow-beam', { autoAlpha: 1, duration: 0.12 }, '<')
        .to('.l2-flow-beam', { x: 1240, duration: 1.6, ease: 'none' }, '<')
        .to(
          '.l2-flow-node[data-step="1"]',
          { opacity: 1, y: 0, color: '#d8fbff', duration: 0.32 },
          '-=1.4'
        )
        .to(
          '.l2-flow-card[data-step="1"]',
          {
            opacity: 1,
            y: 0,
            scale: 1,
            borderColor: 'rgba(90,229,255,0.55)',
            boxShadow: '0 22px 45px rgba(0,0,0,0.28), 0 0 0 1px rgba(90,229,255,0.28)',
            duration: 0.46
          },
          '<'
        )
        .to(
          '.l2-flow-node[data-step="2"]',
          { opacity: 1, y: 0, color: '#d8fbff', duration: 0.32 },
          '+=0.28'
        )
        .to(
          '.l2-flow-card[data-step="2"]',
          {
            opacity: 1,
            y: 0,
            scale: 1,
            borderColor: 'rgba(90,229,255,0.55)',
            boxShadow: '0 22px 45px rgba(0,0,0,0.28), 0 0 0 1px rgba(90,229,255,0.28)',
            duration: 0.46
          },
          '<'
        )
        .to(
          '.l2-flow-node[data-step="3"]',
          { opacity: 1, y: 0, color: '#d8fbff', duration: 0.32 },
          '+=0.28'
        )
        .to(
          '.l2-flow-card[data-step="3"]',
          {
            opacity: 1,
            y: 0,
            scale: 1,
            borderColor: 'rgba(90,229,255,0.55)',
            boxShadow: '0 22px 45px rgba(0,0,0,0.28), 0 0 0 1px rgba(90,229,255,0.28)',
            duration: 0.46
          },
          '<'
        )
        .to('.l2-flow-beam', { autoAlpha: 0, duration: 0.2 })
        .to('.l2-workflow-header', { y: -20, opacity: 0.5, duration: 0.5 }, '>-0.1');

      const desktopFeatures = window.matchMedia('(min-width: 1024px)').matches;
      const featureTl = gsap.timeline({
        scrollTrigger: desktopFeatures
          ? {
              trigger: '.l2-feature-chapter',
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1
            }
          : {
              trigger: '.l2-feature-section',
              start: 'top 75%'
            }
      });

      gsap.set('.l2-feature-header', { opacity: 0, y: 34 });
      gsap.set('.l2-feature-card', { opacity: 0.38, y: 28, scale: 0.97 });

      featureTl
        .to('.l2-feature-header', { opacity: 1, y: 0, duration: 0.8 })
        .to(
          '.l2-feature-card[data-feature="1"]',
          { opacity: 1, y: 0, scale: 1, duration: 0.45 },
          '-=0.1'
        )
        .to(
          '.l2-feature-card[data-feature="2"]',
          { opacity: 1, y: 0, scale: 1, duration: 0.45 },
          '+=0.16'
        )
        .to(
          '.l2-feature-card[data-feature="3"]',
          { opacity: 1, y: 0, scale: 1, duration: 0.45 },
          '+=0.16'
        )
        .to(
          '.l2-feature-card[data-feature="4"]',
          { opacity: 1, y: 0, scale: 1, duration: 0.45 },
          '+=0.16'
        )
        .to('.l2-feature-header', { y: -18, opacity: 0.6, duration: 0.45 }, '>-0.05');

      const desktopCta = window.matchMedia('(min-width: 1024px)').matches;
      if (desktopCta) {
        const ctaTl = gsap.timeline({
          scrollTrigger: {
            trigger: '.l2-cta-chapter',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1
          }
        });

        gsap.set(['.l2-cta-card', '.l2-cta-pill', '.l2-cta-title', '.l2-cta-copy', '.l2-cta-actions > *'], {
          opacity: 0,
          y: 26,
          scale: 0.98
        });

        ctaTl
          .to('.l2-cta-card', { opacity: 1, y: 0, scale: 1, duration: 0.8 })
          .to('.l2-cta-pill', { opacity: 1, y: 0, duration: 0.35 }, '-=0.55')
          .to('.l2-cta-title', { opacity: 1, y: 0, duration: 0.55 }, '-=0.28')
          .to('.l2-cta-copy', { opacity: 1, y: 0, duration: 0.45 }, '-=0.18')
          .to('.l2-cta-actions > *', { opacity: 1, y: 0, duration: 0.4, stagger: 0.1 }, '-=0.12')
          .to('.l2-cta-card', { y: -14, duration: 0.45 }, '>-0.05');
      } else {
        gsap.set(['.l2-cta-card', '.l2-cta-pill', '.l2-cta-title', '.l2-cta-copy', '.l2-cta-actions > *'], {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1
        });
      }

    }, rootRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef} className="l2-page bg-[#070b12] text-slate-100">
      <main>
        <header id="home" className="l2-hero-shell relative overflow-hidden">
          <div className="l2-grid-overlay pointer-events-none absolute inset-0" />
          <div className="l2-orb-a pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full" />
          <div className="l2-orb-b pointer-events-none absolute -right-28 bottom-8 h-80 w-80 rounded-full" />

          <div className="l2-hero-layout relative mx-auto grid min-h-[100svh] max-w-7xl items-center gap-8 px-5 py-12 sm:px-6 md:min-h-[90vh] md:gap-10 md:px-10 lg:grid-cols-[0.95fr_1.05fr] lg:px-16 lg:py-16">
            <section className="max-w-2xl text-center lg:text-left">
              <p className="l2-hero-kicker inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-300/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-200">
                <span className="h-2 w-2 rounded-full bg-cyan-300" />
                Built For Editors
              </p>

              <h1 className="mt-5 font-black uppercase leading-[0.9] text-white">
                <span className="l2-title-line block text-3xl sm:text-5xl lg:text-7xl">From Prompt To</span>
                <span className="l2-title-line block text-3xl sm:text-5xl lg:text-7xl">Perfect Clip Pulls</span>
                <span className="l2-title-line block text-3xl text-cyan-200 sm:text-5xl lg:text-7xl">Stay In Creative Flow</span>
              </h1>

              <p className="l2-hero-copy mt-6 max-w-xl text-base leading-relaxed text-slate-300/90 md:text-lg">
                Describe the mood, scene, and pacing once. ClipAI returns ranked clip and audio matches, then you open
                preview instantly to validate and lock your picks faster.
              </p>

              <div className="l2-hero-actions mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
                <Link
                  to="/request-access"
                  className="flex w-full items-center justify-center rounded-xl bg-cyan-300 px-6 py-3 text-sm font-black uppercase tracking-widest text-[#061017] transition hover:brightness-110 sm:w-auto"
                >
                  Request Access
                </Link>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-bold uppercase tracking-widest text-white transition hover:bg-white/10 sm:w-auto"
                >
                  Member Login
                </button>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center lg:justify-start">
                <div className="l2-trust-pill inline-flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-widest text-slate-300">
                  <i className="fa-solid fa-shield-halved text-cyan-300" />
                  Private workspace for serious editors
                </div>
                <div className="l2-brand-pill inline-flex items-center gap-2 rounded-xl border border-cyan-200/25 bg-cyan-200/10 px-4 py-2 text-xs font-semibold text-cyan-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                  Product of Miltomy
                </div>
              </div>
            </section>

            <section className="relative mx-auto hidden w-full max-w-[560px] lg:block lg:max-w-none">
              <div className="l2-ai-panel rounded-2xl border border-cyan-200/25 bg-[#0c1524]/95 p-4 shadow-[0_35px_85px_rgba(0,0,0,0.55)] sm:p-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-slate-400">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    ClipAI conversation
                  </div>
                  <span className="rounded-md border border-cyan-200/30 bg-cyan-200/10 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-100">
                    live
                  </span>
                </div>

                <div className="relative mt-4 space-y-3">
                  <div className="l2-ai-user-msg ml-auto max-w-[86%] rounded-xl border border-cyan-200/30 bg-cyan-200/12 px-3 py-2 text-xs text-cyan-100 sm:max-w-[82%]">
                    Need dark anime fight clips + aggressive phonk audio for a 9:16 edit.
                  </div>

                  <div className="l2-ai-typing flex items-center gap-2 px-2 text-[11px] uppercase tracking-[0.16em] text-slate-500">
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-cyan-200" />
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-cyan-200" />
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-cyan-200" />
                    ClipAI is drafting recommendations
                  </div>

                  <div className="l2-ai-assistant-msg max-w-[92%] rounded-xl border border-white/12 bg-white/5 px-3 py-2 text-xs text-slate-200">
                    Great brief. I found high-impact picks. Start with these top matches:
                  </div>

                  <div className="grid grid-cols-1 gap-2 pt-1 md:grid-cols-2">
                    {[
                      { id: 'clip1', title: 'Choso vs Yuji final exchange', meta: 'Clip · 98% match', pick: true },
                      { id: 'audio1', title: 'Aggressive phonk bass drop', meta: 'Audio · 95% match', pick: false },
                      { id: 'clip2', title: 'Rain tunnel sprint sequence', meta: 'Clip · 93% match', pick: false },
                      { id: 'audio2', title: 'Dark trap phonk intro', meta: 'Audio · 91% match', pick: false }
                    ].map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        data-pick={item.pick ? 'true' : 'false'}
                        className="l2-ai-rec-card rounded-lg border border-white/12 bg-[#101b2e] p-3 text-left"
                      >
                        <p className="line-clamp-1 text-xs font-semibold text-white">{item.title}</p>
                        <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-cyan-200/80">{item.meta}</p>
                      </button>
                    ))}
                  </div>

                  <div className="l2-ai-preview-panel translate-y-4 rounded-xl border border-cyan-200/30 bg-[#081223] p-2.5 sm:p-3">
                    <div className="mb-2 flex flex-col gap-1 text-[10px] uppercase tracking-[0.16em] text-slate-400 sm:flex-row sm:items-center sm:justify-between">
                      <span>Preview mode</span>
                      <span className="text-cyan-200">/preview/choso-final</span>
                    </div>
                    <div className="l2-ai-video-stage relative flex aspect-video items-center justify-center rounded-lg border border-cyan-200/20 bg-gradient-to-br from-[#1a3554] to-[#0f1d38]">
                      <div className="l2-ai-play-ring flex h-12 w-12 items-center justify-center rounded-full bg-cyan-300 text-black">
                        <i className="fa-solid fa-play ml-0.5" />
                      </div>
                    </div>
                    <div className="l2-ai-download-shell">
                      <div className="l2-ai-download-dock mt-3 rounded-lg border border-cyan-200/20 bg-white/[0.03] p-2.5">
                        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">Quality</span>
                            <button type="button" className="l2-ai-quality-pill rounded-md border border-cyan-200/40 bg-cyan-200/12 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-100">720p</button>
                            <button type="button" className="l2-ai-quality-pill rounded-md border border-cyan-200/40 bg-cyan-200/25 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-100">1080p</button>
                            <button type="button" className="l2-ai-quality-pill rounded-md border border-cyan-200/40 bg-cyan-200/12 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-100">Best</button>
                          </div>
                          <button type="button" className="l2-ai-download-btn w-full rounded-md bg-cyan-300 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-[#051019] md:w-auto">
                            Download
                          </button>
                        </div>
                        <div className="l2-ai-download-status mt-2 space-y-1">
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-cyan-200">Preparing file...</p>
                          <div className="h-1 overflow-hidden rounded-full bg-white/10">
                            <div className="l2-ai-download-progress h-full w-full bg-gradient-to-r from-cyan-200/80 to-cyan-300" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="l2-ai-cursor pointer-events-none absolute left-0 top-0 z-20 text-cyan-200">
                  <i className="fa-solid fa-arrow-pointer drop-shadow-[0_0_12px_rgba(90,229,255,0.65)]" />
                </div>
              </div>
            </section>
          </div>
        </header>

        <section id="how-it-works" className="l2-workflow-chapter relative bg-[#060b14]">
          <div className="l2-workflow-stage flex min-h-screen items-center">
            <div className="l2-workflow-section mx-auto w-full max-w-7xl px-5 py-12 md:px-10 md:py-16 lg:px-16">
              <div className="l2-workflow-header mb-14 max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">Workflow</p>
                <h2 className="mt-3 text-3xl font-black uppercase tracking-tight text-white md:text-5xl">How The Engine Moves</h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-300 md:text-base">
                  Scroll through this chapter to watch the full engine path from intent to final preview decision.
                </p>
              </div>

              <div className="relative mb-10 hidden md:block">
                <div className="l2-flow-line relative h-1 overflow-hidden rounded-full bg-white/10">
                  <div className="l2-flow-progress absolute inset-y-0 left-0 w-full bg-gradient-to-r from-cyan-200/40 via-cyan-300/80 to-cyan-200/40" />
                  <div className="l2-flow-beam absolute -top-1 h-3 w-16 rounded-full bg-cyan-300/80 blur-[2px]" />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-4">
                  {flowSteps.map((step, idx) => (
                    <div
                      key={step.no}
                      data-step={idx + 1}
                      className="l2-flow-node flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-200"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-cyan-200/40 bg-cyan-200/10">
                        {step.no}
                      </span>
                      {step.title}
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {flowSteps.map((step, idx) => (
                  <article
                    key={step.no}
                    data-step={idx + 1}
                    className="l2-flow-card rounded-2xl border border-white/10 bg-white/[0.03] p-6"
                  >
                    <p className="text-5xl font-black leading-none text-cyan-300/30">{step.no}</p>
                    <h3 className="mt-4 text-2xl font-bold text-white">{step.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{step.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="l2-feature-chapter relative bg-[#09101a]/90">
          <div className="l2-feature-stage flex min-h-screen items-center">
            <div className="l2-feature-section mx-auto w-full max-w-7xl px-5 py-12 md:px-10 md:py-20 lg:px-16">
              <div className="l2-feature-header mb-12 max-w-3xl">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">Why Editors Switch</p>
                <h2 className="mt-3 text-3xl font-black uppercase tracking-tight text-white md:text-5xl">
                  Built For Speed, Not Noise
                </h2>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {[
                  {
                    title: 'Chat-first Discovery',
                    desc: 'Start with natural prompts instead of complex filter forms to reach good results faster.',
                    icon: 'fa-comments'
                  },
                  {
                    title: 'AI Recommendation Cards',
                    desc: 'Clip and audio picks are delivered together so editors can judge visuals and sound as one package.',
                    icon: 'fa-clipboard-list'
                  },
                  {
                    title: 'Instant Preview Handoff',
                    desc: 'Move directly from AI recommendations to preview mode without losing selection context.',
                    icon: 'fa-circle-play'
                  },
                  {
                    title: 'Save-ready Workflow',
                    desc: 'Bookmark high-performing candidates while browsing so final assembly is much faster.',
                    icon: 'fa-bookmark'
                  }
                ].map((feature, idx) => (
                  <article
                    key={feature.title}
                    data-feature={idx + 1}
                    className="l2-feature-card rounded-2xl border border-white/10 bg-white/[0.03] p-6"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-200/30 bg-cyan-200/10">
                      <i className={`fa-solid ${feature.icon} text-cyan-200`} />
                    </div>
                    <h3 className="mt-4 text-xl font-bold text-white">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">{feature.desc}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="l2-cta-chapter relative bg-[#050810]/95">
          <div className="l2-cta-stage flex min-h-screen items-center">
            <div className="l2-cta-section mx-auto w-full max-w-7xl px-5 py-14 md:px-10 md:py-20 lg:px-16">
              <div className="l2-cta-card rounded-3xl border border-cyan-100/20 bg-gradient-to-br from-cyan-200/12 via-[#08111d] to-amber-200/10 px-5 py-12 text-center shadow-[0_25px_80px_rgba(0,0,0,0.35)] sm:px-6 md:px-12">
                <p className="l2-cta-pill text-xs font-bold uppercase tracking-[0.2em] text-cyan-200">Private Beta</p>
                <h2 className="l2-cta-title mt-4 text-3xl font-black uppercase text-white md:text-5xl">
                  Make Every Search Count
                </h2>
                <p className="l2-cta-copy mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300/90">
                  Turn one clear prompt into clips you can actually use. That is the point of clipfarm.ai.
                </p>
                <div className="l2-cta-actions mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                  <button
                    onClick={() => navigate('/request-access')}
                    className="rounded-xl bg-cyan-300 px-7 py-3 text-sm font-black uppercase tracking-widest text-[#061017] transition hover:brightness-110"
                  >
                    Get Early Access
                  </button>
                  <button
                    onClick={() => navigate('/login')}
                    className="rounded-xl border border-white/20 bg-white/5 px-7 py-3 text-sm font-bold uppercase tracking-widest text-white transition hover:bg-white/10"
                  >
                    Already Invited
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Landing;