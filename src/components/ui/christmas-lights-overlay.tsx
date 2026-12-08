// TODO [SEASONAL-XMAS]: Eliminar este componente y su referencia al finalizar la temporada navideña.

import type { CSSProperties } from "react";
import { brandConfig } from "@/config/brand.config";

interface BulbColorSpec {
  color: string;
  dark: string;
  glow: string;
  glowSoft: string;
}

const PALETTE: Record<"warm" | "amber" | "ruby" | "emerald", BulbColorSpec> = {
  warm: { color: "#FDE68A", dark: "#B45309", glow: "rgba(253, 230, 138, 0.75)", glowSoft: "rgba(245, 158, 11, 0.35)" },
  amber: { color: "#F59E0B", dark: "#92400E", glow: "rgba(245, 158, 11, 0.75)", glowSoft: "rgba(245, 158, 11, 0.32)" },
  ruby: { color: "#EF4444", dark: "#991B1B", glow: "rgba(239, 68, 68, 0.75)", glowSoft: "rgba(239, 68, 68, 0.32)" },
  emerald: { color: "#10B981", dark: "#065F46", glow: "rgba(16, 185, 129, 0.75)", glowSoft: "rgba(16, 185, 129, 0.32)" },
};

const BULBS: Array<{ xPct: number; topPx: number; tone: keyof typeof PALETTE; delay: number; sway: number }> = [
  { xPct: 7, topPx: 30, tone: "ruby", delay: 0, sway: 4.4 },
  { xPct: 21, topPx: 25, tone: "warm", delay: 0.6, sway: 5.1 },
  { xPct: 36, topPx: 19, tone: "emerald", delay: 1.2, sway: 4.7 },
  { xPct: 52, topPx: 13, tone: "amber", delay: 1.8, sway: 5.5 },
  { xPct: 68, topPx: 8, tone: "ruby", delay: 2.3, sway: 4.9 },
  { xPct: 84, topPx: 4, tone: "warm", delay: 2.9, sway: 5.8 },
];

// Nodos a lo largo de la curva superior para generar agujas orgánicas multicapa
const PINE_NODES = [
  [8, 34, -22], [22, 31, -18], [38, 28, -20], [54, 25, -16], [72, 22, -18],
  [90, 19, -15], [110, 17, -14], [130, 14, -12], [152, 12, -13], [174, 10, -10],
  [196, 8, -11], [218, 6, -8], [240, 5, -7], [262, 4, -6], [284, 3, -5], [304, 2, -4],
] as const;

const NEEDLE_ANGLES = [-52, -32, -14, 10, 28, 48];

function RealisticBulb({
  xPct,
  topPx,
  tone,
  delay,
  sway,
  mirrored,
}: (typeof BULBS)[number] & { mirrored: boolean }) {
  const spec = PALETTE[tone];
  const posStyle = {
    top: `${topPx}px`,
    [mirrored ? "right" : "left"]: `${xPct}%`,
  } as CSSProperties;
  const swayStyle = {
    "--bulb-color": spec.color,
    "--bulb-dark": spec.dark,
    "--bulb-glow": spec.glow,
    "--bulb-glow-soft": spec.glowSoft,
    animation: `xmas-sway ${sway}s ease-in-out ${delay}s infinite`,
    transformOrigin: "top center",
  } as CSSProperties;

  return (
    <div
      className={`absolute ${mirrored ? "translate-x-1/2" : "-translate-x-1/2"}`}
      style={posStyle}
    >
      <div className="flex flex-col items-center" style={swayStyle}>
        <span className="w-[1.5px] h-2 bg-zinc-700/90" />
        <span className="w-2 h-1.5 rounded-t-[2px] bg-[#1F2937] border-b border-zinc-500/60 shadow-sm" />
        <span
          className="relative w-2.5 h-4 rounded-t-[42%] rounded-b-[58%]"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, #FFFFFF 0%, var(--bulb-color) 45%, var(--bulb-dark) 100%)",
            boxShadow: "0 0 12px 2px var(--bulb-glow), 0 0 28px 6px var(--bulb-glow-soft)",
            animation: `xmas-twinkle 3.2s ease-in-out ${delay}s infinite`,
          }}
        >
          <span className="absolute top-1 left-1/2 -translate-x-1/2 w-[1.5px] h-1.5 rounded-full bg-white/80 blur-[0.3px]" />
        </span>
      </div>
    </div>
  );
}

function CornerGarland({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <div className="relative w-52 sm:w-72 lg:w-80 h-24 shrink-0">
      <svg
        viewBox="0 0 320 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full h-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)] ${mirrored ? "-scale-x-100" : ""}`}
      >
        {/* Tallo leñoso fino */}
        <path d="M -4 35 Q 110 19 314 2" stroke="#261A10" strokeWidth="2.8" strokeLinecap="round" />

        {/* Capas orgánica de agujas de pino (#0A2E1D, #11422B, #1B5E3A) */}
        {PINE_NODES.map(([nx, ny, rot], i) => (
          <g key={i} transform={`translate(${nx}, ${ny}) rotate(${rot})`}>
            {NEEDLE_ANGLES.map((a, idx) => {
              const rad = (a * Math.PI) / 180;
              const rad2 = ((a + 6) * Math.PI) / 180;
              return (
                <g key={a}>
                  <line x1="0" y1="0" x2={Math.cos(rad) * 19} y2={Math.sin(rad) * 19} stroke="#0A2E1D" strokeWidth="2.1" strokeLinecap="round" />
                  <line x1="0" y1="0" x2={Math.cos(rad2) * 14} y2={Math.sin(rad2) * 14} stroke={idx % 2 === 0 ? "#11422B" : "#1B5E3A"} strokeWidth="1.4" strokeLinecap="round" />
                </g>
              );
            })}
          </g>
        ))}

        {/* Detalles dorados sutiles y bayas en la esquina */}
        <circle cx="18" cy="24" r="2.2" fill="#D97706" opacity="0.9" />
        <circle cx="24" cy="28" r="1.8" fill="#FDE68A" opacity="0.85" />
        <circle cx="72" cy="18" r="1.6" fill="#D97706" opacity="0.8" />
        <circle cx="144" cy="11" r="1.5" fill="#FDE68A" opacity="0.75" />
      </svg>

      {BULBS.map((bulb, idx) => (
        <RealisticBulb key={idx} {...bulb} delay={bulb.delay + (mirrored ? 0.5 : 0)} mirrored={mirrored} />
      ))}
    </div>
  );
}

export function ChristmasLightsOverlay() {
  if (!brandConfig.seasonal.enableChristmasLights) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-50 pointer-events-none select-none overflow-hidden flex justify-between items-start"
    >
      <style>{`
        @keyframes xmas-sway {
          0%, 100% { transform: rotate(-2.5deg); }
          50% { transform: rotate(2.5deg); }
        }
        @keyframes xmas-twinkle {
          0%, 100% { opacity: 1; filter: brightness(1.08); }
          50% { opacity: 0.72; filter: brightness(0.82); }
        }
      `}</style>
      <CornerGarland />
      <CornerGarland mirrored />
    </div>
  );
}
