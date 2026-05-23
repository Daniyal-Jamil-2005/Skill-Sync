import { useState, useEffect, useRef } from "react";

const GREY = "linear-gradient(135deg, #1a1a1a 0%, #4a4a4a 40%, #2a2a2a 70%, #0a0a0a 100%)";
const WHITE = "linear-gradient(135deg, #e5e5e5 0%, #ffffff 40%, #f5f5f5 70%, #d5d5d5 100%)";
const GREY_SOLID = "#2a2a2a";
const WHITE_SOLID = "#ffffff";

const steps = [
  {
    number: "01",
    label: "POST",
    sub: "TASKS",
    accent: GREY,
    accentSolid: GREY_SOLID,
    icon: (active: boolean) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke={active ? "#000" : GREY_SOLID} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
        <line x1="12" y1="18" x2="12" y2="12"/>
        <line x1="9" y1="15" x2="15" y2="15"/>
      </svg>
    ),
    bullets: ["Micro-tasks", "Long-term projects", "Skills + deadline"],
  },
  {
    number: "02",
    label: "VERIFY",
    sub: "SKILLS WITH AI",
    accent: WHITE,
    accentSolid: WHITE_SOLID,
    icon: (active: boolean) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke={active ? "#000" : WHITE_SOLID} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        <polyline points="9 12 11 14 15 10"/>
      </svg>
    ),
    bullets: ["GitHub analysis", "3-layer AI scoring", "Confidence rating"],
  },
  {
    number: "03",
    label: "MATCH",
    sub: "TALENT WITH AI",
    accent: GREY,
    accentSolid: GREY_SOLID,
    icon: (active: boolean) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke={active ? "#000" : GREY_SOLID} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/>
        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    ),
    bullets: ["Claim or auto-assign", "0.91 feasibility score", "Nova AI matching"],
  },
  {
    number: "04",
    label: "EXECUTE",
    sub: "PERFECTLY",
    accent: WHITE,
    accentSolid: WHITE_SOLID,
    icon: (active: boolean) => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke={active ? "#000" : WHITE_SOLID} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
    bullets: ["Zero missed tasks", "94% utilization", "Burnout prevented"],
  }
];

const CYCLE = 3000;

export default function HowItWorksSteps() {
  const [active, setActive] = useState(0);
  const [tick, setTick] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTick(0);
    timerRef.current = setInterval(() => {
      setTick(t => {
        if (t >= 99) {
          setActive(a => (a + 1) % steps.length);
          return 0;
        }
        return t + (100 / (CYCLE / 50));
      });
    }, 50);
  };

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [active]);

  const handleClick = (i: number) => {
    setActive(i);
    startTimer();
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Mono:wght@400;500&display=swap');
        .ss-step { cursor: pointer; }
        .ss-step:hover .ss-icon { transform: scale(1.06); }
        .ss-icon { transition: all 0.35s cubic-bezier(0.34,1.56,0.64,1); }
        .metallic-text-grey {
          background: ${GREY};
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .metallic-text-white {
          background: ${WHITE};
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        @keyframes greyGlow {
          0%,100% { box-shadow: 0 0 0 0 rgba(42,42,42,0.1); }
          50%      { box-shadow: 0 0 28px 6px rgba(42,42,42,0.18); }
        }
        @keyframes whiteGlow {
          0%,100% { box-shadow: 0 0 0 0 rgba(255,255,255,0.1); }
          50%      { box-shadow: 0 0 28px 6px rgba(255,255,255,0.18); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(5px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .ss-bullets-in { animation: fadeUp 0.3s ease forwards; }
      `}</style>
      
      <div style={{
        background: "#080808",
        borderRadius: 20,
        padding: "30px 36px",
        width: "100%",
        maxWidth: 420,
        backgroundImage: "repeating-linear-gradient(45deg, rgba(255,255,255,0.012) 0, rgba(255,255,255,0.012) 1px, transparent 1px, transparent 16px)",
        fontFamily: "'DM Mono', monospace",
      }}>
        {/* Header rule */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 36 }}>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
          <span style={{ fontSize: 9, letterSpacing: 3, color: "rgba(255,255,255,0.25)", whiteSpace: "nowrap" }}>
            HOW IT WORKS
          </span>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.07)" }} />
        </div>

        {/* Steps */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          {steps.map((step, i) => {
            const isActive = active === i;
            const isPast = i < active;
            const isGrey = step.accentSolid === GREY_SOLID;

            return (
              <div key={i}>
                <div
                  className="ss-step"
                  onClick={() => handleClick(i)}
                  style={{ display: "flex", alignItems: "flex-start", gap: 18 }}
                >
                  {/* Icon column */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 2 }}>
                    {/* Step number */}
                    {isActive ? (
                      <span style={{ fontSize: 9, letterSpacing: 2, color: "rgba(255,255,255,0.5)", marginBottom: 6 }}>
                        {step.number}
                      </span>
                    ) : (
                      <span
                        className={isGrey ? "metallic-text-grey" : "metallic-text-white"}
                        style={{ fontSize: 9, letterSpacing: 2, marginBottom: 6, fontWeight: 500 }}
                      >
                        {step.number}
                      </span>
                    )}

                    {/* Icon circle */}
                    <div
                      className="ss-icon"
                      style={{
                        width: 50, height: 50, borderRadius: 13,
                        background: isActive ? "white" : "rgba(255,255,255,0.03)",
                        border: isActive
                          ? "none"
                          : `1px solid ${isGrey ? "rgba(42,42,42,0.25)" : "rgba(255,255,255,0.2)"}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        position: "relative",
                        animation: isActive ? (isGrey ? "greyGlow 2.5s ease infinite" : "whiteGlow 2.5s ease infinite") : "none",
                      }}
                    >
                      {isPast && !isActive
                        ? (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                            stroke={isGrey ? GREY_SOLID : WHITE_SOLID} strokeWidth="3">
                            <polyline points="20 6 9 17 4 12"/>
                          </svg>
                        )
                        : step.icon(isActive)
                      }
                    </div>
                  </div>

                  {/* Text column */}
                  <div style={{ flex: 1, paddingTop: 20 }}>
                    {/* Giant label */}
                    {isActive ? (
                      <>
                        <div style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: 42, letterSpacing: 4, lineHeight: 0.88,
                          color: "white", marginBottom: 2,
                        }}>
                          {step.label}
                        </div>
                        <div style={{
                          fontFamily: "'Bebas Neue', sans-serif",
                          fontSize: 42, letterSpacing: 4, lineHeight: 0.88,
                          color: "rgba(255,255,255,0.25)",
                          marginBottom: 12,
                        }}>
                          {step.sub}
                        </div>
                      </>
                    ) : (
                      <>
                        <div
                          className={isGrey ? "metallic-text-grey" : "metallic-text-white"}
                          style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: 36, letterSpacing: 4, lineHeight: 0.88,
                            marginBottom: 2,
                          }}
                        >
                          {step.label}
                        </div>
                        <div
                          className={isGrey ? "metallic-text-grey" : "metallic-text-white"}
                          style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: 36, letterSpacing: 4, lineHeight: 0.88,
                            opacity: 0.4,
                          }}
                        >
                          {step.sub}
                        </div>
                      </>
                    )}

                    {/* Bullets — active only */}
                    {isActive && (
                      <div className="ss-bullets-in" style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                        {step.bullets.map((b, bi) => (
                          <div key={bi} style={{
                            display: "flex", alignItems: "center", gap: 10,
                            fontSize: 13, color: "white",
                            letterSpacing: 0.3, fontWeight: 500,
                          }}>
                            <div style={{
                              width: 4, height: 4, borderRadius: "50%",
                              background: step.accentSolid,
                              flexShrink: 0,
                              boxShadow: `0 0 6px ${step.accentSolid}`
                            }} />
                            {b}
                          </div>
                        ))}

                        {/* Progress bar */}
                        <div style={{
                          height: 1, background: "rgba(255,255,255,0.07)",
                          borderRadius: 1, overflow: "hidden", marginTop: 10
                        }}>
                          <div style={{
                            height: "100%",
                            width: `${tick}%`,
                            background: step.accent,
                            borderRadius: 1,
                            transition: "width 0.05s linear"
                          }} />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Connector */}
                {i < steps.length - 1 && (
                  <div style={{
                    width: 1, height: isActive ? 20 : 14,
                    background: "rgba(255,255,255,0.06)",
                    margin: "4px 0 4px 24px",
                    position: "relative", overflow: "hidden",
                    transition: "height 0.3s"
                  }}>
                    <div style={{
                      position: "absolute", top: 0, left: 0,
                      width: "100%", height: isPast ? "100%" : "0%",
                      background: step.accent,
                      transition: "height 0.4s ease"
                    }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div style={{
          marginTop: 28, paddingTop: 18,
          borderTop: "1px solid rgba(255,255,255,0.05)",
          display: "flex", alignItems: "center", justifyContent: "space-between"
        }}>
          {/* Dots */}
          <div style={{ display: "flex", gap: 5 }}>
            {steps.map((step, i) => (
              <div
                key={i}
                onClick={() => handleClick(i)}
                style={{
                  height: 5, borderRadius: 3, cursor: "pointer",
                  width: i === active ? 22 : 5,
                  background: i === active
                    ? step.accentSolid
                    : "rgba(255,255,255,0.1)",
                  transition: "all 0.3s ease",
                  boxShadow: i === active ? `0 0 8px ${step.accentSolid}` : "none"
                }}
              />
            ))}
          </div>

          {/* Nova pill */}
          <div style={{
            display: "flex", alignItems: "center", gap: 7,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: 24, padding: "6px 14px"
          }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={WHITE_SOLID} strokeWidth="2.5">
              <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
            </svg>
            <span style={{
              fontSize: 11, letterSpacing: 1.8,
              background: WHITE,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
              fontWeight: 500
            }}>
              NOVA + BEDROCK
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
