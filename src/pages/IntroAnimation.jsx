import { useEffect, useRef } from "react";
import gsap from "gsap";

const IntroAnimation = ({ onComplete }) => {
  const containerRef = useRef(null);
  const glowRef = useRef(null);
  const scanLineRef = useRef(null);
  const gridRef = useRef(null);
  const logoContainerRef = useRef(null);
  const borderRectRef = useRef(null);
  const iconBoxRef = useRef(null);
  const iconRef = useRef(null);
  const textRef = useRef(null);
  const dotAiRef = useRef(null);
  const taglineRef = useRef(null);
  const glitchRef = useRef(null);
  const flashRef = useRef(null);

  useEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        if (onComplete) onComplete();
      },
    });

    // ── PHASE 1: ENVIRONMENT ──
    tl.to(
      gridRef.current,
      {
        opacity: 1,
        duration: 0.4,
        ease: "power2.out",
      },
      0
    )
      .to(
        glowRef.current,
        {
          opacity: 1,
          scale: 1.2,
          duration: 0.6,
          ease: "power2.out",
        },
        0.1
      )

      // ── PHASE 2: GLITCH FLASH ──
      .to(
        flashRef.current,
        {
          opacity: 0.6,
          duration: 0.05,
          ease: "none",
        },
        0.3
      )
      .to(
        flashRef.current,
        {
          opacity: 0,
          duration: 0.1,
          ease: "power2.out",
        },
        0.35
      )

      // ── PHASE 3: LOGO CONTAINER ──
      .to(
        logoContainerRef.current,
        {
          opacity: 1,
          duration: 0.01,
        },
        0.4
      )

      // ── PHASE 4: BORDER DRAWS ──
      .to(
        borderRectRef.current,
        {
          strokeDashoffset: 0,
          duration: 0.5,
          ease: "power3.inOut",
        },
        0.4
      )

      // ── PHASE 5: ICON BOX ──
      .to(
        iconBoxRef.current,
        {
          opacity: 1,
          scale: 1,
          duration: 0.3,
          ease: "back.out(1.7)",
        },
        0.6
      )
      .to(
        iconRef.current,
        {
          opacity: 1,
          duration: 0.2,
          ease: "power2.out",
        },
        0.75
      )

      // ── PHASE 6: SCAN LINE ──
      .to(
        scanLineRef.current,
        {
          opacity: 1,
          duration: 0.1,
        },
        0.85
      )
      .to(
        scanLineRef.current,
        {
          top: "30%",
          duration: 0.4,
          ease: "power2.inOut",
        },
        0.85
      )
      .to(
        scanLineRef.current,
        {
          top: "70%",
          duration: 0.4,
          ease: "power2.inOut",
        },
        1.05
      )
      .to(
        scanLineRef.current,
        {
          opacity: 0,
          duration: 0.2,
        },
        1.3
      )

      // ── PHASE 7: TEXT LETTERS ──
      .to(
        textRef.current ? Array.from(textRef.current.children) : [],
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.04,
          ease: "back.out(1.4)",
        },
        0.9
      )

      // ── PHASE 8: .ai ──
      .to(
        dotAiRef.current,
        {
          opacity: 1,
          duration: 0.3,
          ease: "power2.out",
        },
        1.25
      )
      .to(
        dotAiRef.current,
        {
          textShadow: "0 0 40px rgba(0,242,255,1)",
          duration: 0.2,
          ease: "power2.out",
        },
        1.4
      )
      .to(
        dotAiRef.current,
        {
          textShadow: "0 0 20px rgba(0,242,255,0.8)",
          duration: 0.3,
          ease: "power2.in",
        },
        1.6
      )

      // ── PHASE 9: TAGLINE ──
      .to(
        taglineRef.current,
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          ease: "power2.out",
        },
        1.5
      )

      // ── PHASE 10: GLITCH EFFECT ──
      .to(
        glitchRef.current,
        {
          opacity: 1,
          x: 3,
          duration: 0.05,
        },
        1.8
      )
      .to(
        glitchRef.current,
        {
          opacity: 0,
          x: -3,
          duration: 0.05,
        },
        1.85
      )
      .to(
        glitchRef.current,
        {
          opacity: 1,
          x: 0,
          duration: 0.05,
        },
        1.9
      )
      .to(
        glitchRef.current,
        {
          opacity: 0,
          duration: 0.05,
        },
        1.95
      )

      // ── PHASE 11: HOLD ──
      .to({}, { duration: 0.3 }, 2.0)

      // ── PHASE 12: EXIT ──
      .to(
        containerRef.current,
        {
          opacity: 0,
          scale: 1.05,
          duration: 0.4,
          ease: "power2.in",
        },
        2.3
      );

    return () => {
      tl.kill();
    };
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0a0a0f] overflow-hidden"
    >
      {/* Ambient glow behind logo */}
      <div
        ref={glowRef}
        className="absolute w-96 h-96 rounded-full opacity-0"
        style={{
          background:
            "radial-gradient(circle, rgba(0,242,255,0.15) 0%, transparent 70%)",
        }}
      />

      {/* Scan line */}
      <div
        ref={scanLineRef}
        className="absolute left-0 right-0 h-px opacity-0"
        style={{
          background:
            "linear-gradient(90deg, transparent, #00f2ff, transparent)",
          boxShadow: "0 0 8px rgba(0,242,255,0.8)",
          top: "50%",
        }}
      />

      {/* Grid lines — subtle */}
      <div
        ref={gridRef}
        className="absolute inset-0 opacity-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,242,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,242,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Main logo container */}
      <div
        ref={logoContainerRef}
        className="relative flex items-center gap-4 opacity-0"
      >
        {/* Icon box */}
        <div className="relative">
          {/* Glowing border that draws */}
          <svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 56 56"
            fill="none"
            style={{
              top: "-4px",
              left: "-4px",
              width: "calc(100% + 8px)",
              height: "calc(100% + 8px)",
            }}
          >
            <rect
              ref={borderRectRef}
              x="2"
              y="2"
              width="52"
              height="52"
              rx="14"
              stroke="#00f2ff"
              strokeWidth="2"
              fill="none"
              strokeDasharray="200"
              strokeDashoffset="200"
              style={{
                filter: "drop-shadow(0 0 6px rgba(0,242,255,0.8))",
              }}
            />
          </svg>

          {/* Icon background */}
          <div
            ref={iconBoxRef}
            className="w-14 h-14 rounded-xl flex items-center justify-center opacity-0"
            style={{
              background: "#00f2ff",
              boxShadow: "0 0 30px rgba(0,242,255,0.4)",
              transform: "scale(0)",
            }}
          >
            <i
              ref={iconRef}
              className="fa-solid fa-crop-simple text-black text-2xl opacity-0"
            />
          </div>
        </div>

        {/* Text */}
        <div className="flex items-baseline gap-0 overflow-hidden">
          {/* clipfarm — letters */}
          <div ref={textRef} className="flex overflow-hidden">
            {"clipfarm".split("").map((letter, i) => (
              <span
                key={i}
                className="text-5xl font-bold text-white opacity-0 tracking-tight inline-block"
                style={{ transform: "translateY(40px)" }}
              >
                {letter}
              </span>
            ))}
          </div>

          {/* .ai */}
          <span
            ref={dotAiRef}
            className="text-5xl font-bold opacity-0 tracking-tight"
            style={{
              color: "#00f2ff",
              textShadow: "0 0 20px rgba(0,242,255,0.8)",
            }}
          >
            .ai
          </span>
        </div>
      </div>

      {/* Tagline */}
      <div
        ref={taglineRef}
        className="absolute opacity-0 text-slate-500 text-sm font-medium tracking-[0.3em] uppercase"
        style={{
          bottom: "calc(50% - 80px)",
          transform: "translateY(20px)",
        }}
      >
        discover. create. edit.
      </div>

      {/* Glitch overlay */}
      <div
        ref={glitchRef}
        className="absolute inset-0 opacity-0 pointer-events-none"
        style={{
          background: "rgba(0,242,255,0.03)",
          mixBlendMode: "screen",
        }}
      />

      {/* White flash overlay */}
      <div
        ref={flashRef}
        className="absolute inset-0 bg-white opacity-0 pointer-events-none"
      />
    </div>
  );
};

export default IntroAnimation;
