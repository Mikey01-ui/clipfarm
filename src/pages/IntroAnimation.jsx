import { useEffect, useRef } from "react";
import gsap from "gsap";

const IntroAnimation = ({ onComplete }) => {
  const containerRef = useRef(null);
  const glowRef = useRef(null);
  const logoContainerRef = useRef(null);
  const iconBoxRef = useRef(null);
  const iconRef = useRef(null);
  const textRef = useRef(null);
  const dotAiRef = useRef(null);
  const taglineRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        if (onComplete) onComplete();
      },
    });

    // ── PHASE 1: FADE IN BACKGROUND ──
    tl.to(
      containerRef.current,
      {
        opacity: 1,
        duration: 0.3,
        ease: "power2.out",
      },
      0
    )

      // ── PHASE 2: GLOW FADE IN ──
      .to(
        glowRef.current,
        {
          opacity: 0.2,
          scale: 1,
          duration: 0.5,
          ease: "power2.out",
        },
        0.1
      )

      // ── PHASE 3: LOGO & ICON APPEAR ──
      .to(
        logoContainerRef.current,
        {
          opacity: 1,
          duration: 0.4,
          ease: "power2.out",
        },
        0.3
      )
      .to(
        iconBoxRef.current,
        {
          scale: 1,
          duration: 0.5,
          ease: "elastic.out(1, 0.5)",
        },
        0.4
      )
      .to(
        iconRef.current,
        {
          opacity: 1,
          duration: 0.3,
          ease: "power2.out",
        },
        0.5
      )

      // ── PHASE 4: TEXT SLIDE IN ──
      .to(
        textRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: "power2.out",
        },
        0.45
      )

      // ── PHASE 5: .ai ACCENT ──
      .to(
        dotAiRef.current,
        {
          opacity: 1,
          duration: 0.3,
          ease: "power2.out",
        },
        0.6
      )

      // ── PHASE 6: SUBTLE GLOW PULSE ──
      .to(
        glowRef.current,
        {
          opacity: 0.3,
          scale: 1.1,
          duration: 0.8,
          ease: "sine.inOut",
        },
        0.8
      )
      .to(
        glowRef.current,
        {
          opacity: 0.2,
          scale: 1,
          duration: 0.8,
          ease: "sine.inOut",
        },
        1.6
      )

      // ── PHASE 7: TAGLINE ──
      .to(
        taglineRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: "power2.out",
        },
        0.85
      )

      // ── PHASE 8: HOLD & EXIT ──
      .to({}, { duration: 0.5 }, 1.3)
      .to(
        containerRef.current,
        {
          opacity: 0,
          duration: 0.4,
          ease: "power2.in",
        },
        1.8
      );

    return () => {
      tl.kill();
    };
  }, [onComplete]);


  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0a0a0f] overflow-hidden opacity-0"
    >
      {/* Subtle ambient glow */}
      <div
        ref={glowRef}
        className="absolute w-96 h-96 rounded-full opacity-0"
        style={{
          background:
            "radial-gradient(circle, rgba(0,242,255,0.2) 0%, transparent 70%)",
        }}
      />

      {/* Main logo container */}
      <div
        ref={logoContainerRef}
        className="relative flex items-center gap-6 opacity-0"
      >
        {/* Icon box with simple highlight */}
        <div className="relative">
          <div
            ref={iconBoxRef}
            className="w-16 h-16 rounded-2xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #00f2ff 0%, #00d9ff 100%)",
              boxShadow: "0 8px 32px rgba(0,242,255,0.3)",
              transform: "scale(0)",
            }}
          >
            <i
              ref={iconRef}
              className="fa-solid fa-crop-simple text-black text-3xl opacity-0"
            />
          </div>
        </div>

        {/* Text */}
        <div ref={textRef} className="flex items-baseline gap-1 opacity-0" style={{ transform: "translateY(20px)" }}>
          <span className="text-6xl font-bold text-white tracking-tight">
            clipfarm
          </span>
          <span
            ref={dotAiRef}
            className="text-6xl font-bold tracking-tight opacity-0"
            style={{
              background: "linear-gradient(135deg, #00f2ff 0%, #00d9ff 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            .ai
          </span>
        </div>
      </div>

      {/* Tagline */}
      <div
        ref={taglineRef}
        className="absolute text-slate-500 text-sm font-medium tracking-wider uppercase opacity-0"
        style={{
          bottom: "calc(50% - 95px)",
          transform: "translateY(10px)",
          letterSpacing: "0.15em",
        }}
      >
        Discover. Create. Edit.
      </div>
    </div>
  );
};

export default IntroAnimation;
