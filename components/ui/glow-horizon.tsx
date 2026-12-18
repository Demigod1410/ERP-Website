import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type GlowHorizonVariant = "top" | "bottom" | "left" | "right";

export interface GlowHorizonProps {
  className?: string;
  variant?: GlowHorizonVariant;
}

type ArcStyle = CSSProperties & {
  "--gh-scale": number;
};

interface Arc {
  key: string;
  scale: number;
  color: string;
  delay: number;
  boxShadow?: string;
}

const ARCS: Arc[] = [
  { key: "white", scale: 1.32, color: "#FFFFFF", boxShadow: "0px -4px 23px 0px #ffffffb5", delay: 1.2 },
  { key: "violet", scale: 1.2, color: "#A558FB", delay: 0.6 },
  { key: "indigo", scale: 1.24, color: "#4922E5", delay: 0 },
  { key: "black", scale: 1.2, color: "#000", delay: 0 },
];

/**
 * A one-shot glowing horizon.
 *
 * The original effect animates a blur filter and uses Framer Motion for every
 * frame. This implementation keeps the same API and layered look, but runs on
 * the compositor: only `transform` and `opacity` animate, while the blur is
 * static and cached by the browser.
 */
export default function GlowHorizon({ className, variant = "top" }: GlowHorizonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "glow-horizon pointer-events-none absolute h-full w-full",
        `glow-horizon--${variant}`,
        className
      )}
    >
      {ARCS.map((arc) => {
        const style: ArcStyle = {
          "--gh-scale": arc.scale,
          background: arc.color,
          animationDelay: `${arc.delay}s`,
        };

        if (arc.boxShadow) style.boxShadow = arc.boxShadow;

        return (
          <div
            key={arc.key}
            className={cn("glow-arc", `glow-arc--${arc.key}`)}
            style={style}
          />
        );
      })}
    </div>
  );
}
