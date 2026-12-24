"use client";

import { useEffect, useRef } from "react";
import type { ThemeConfig } from "@/lib/christmas-types";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  spin: number;
  angle: number;
  kind: "snow" | "star" | "orb" | "heart";
  color: string;
};

type BurstParticle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  angle: number;
  spin: number;
  color: string;
  shape: "confetti" | "star" | "heart" | "circle";
};

function drawFourPointStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const radius = i % 2 === 0 ? r : r * 0.36;
    const a = (i * Math.PI) / 4;
    if (i === 0) ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
    else ctx.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.45);
  ctx.bezierCurveTo(r * 1.15, -r * 0.2, r * 0.75, -r * 1.15, 0, -r * 0.42);
  ctx.bezierCurveTo(-r * 0.75, -r * 1.15, -r * 1.15, -r * 0.2, 0, r * 0.45);
  ctx.closePath();
  ctx.fill();
}

function getAmbientPalette(mode: ThemeConfig["particleMode"]) {
  switch (mode) {
    case "candle-hearts":
      return { colors: ["#FFF0E6", "#F6C1A6", "#F59EA8", "#FFDDA8"], kinds: ["snow", "orb", "heart", "star"] as const };
    case "tinsel-confetti":
      return { colors: ["#FFFFFF", "#FFD166", "#FF5C6C", "#6CE5C2"], kinds: ["snow", "star", "orb"] as const };
    case "warm-hearth":
      return { colors: ["#FFF2D8", "#FFB866", "#FF8642", "#FFE6A8"], kinds: ["orb", "snow", "star"] as const };
    case "gold-morning":
      return { colors: ["#D89F34", "#EBC168", "#A32A3C", "#F6D98C"], kinds: ["star", "orb", "snow"] as const };
    case "winter-gala":
      return { colors: ["#FFFDF6", "#E9C46A", "#DCE7F5", "#F8E0A0"], kinds: ["star", "snow", "orb"] as const };
    default:
      return { colors: ["#FFFFFF", "#FFE8A8", "#F7CA6C", "#FFF6E5"], kinds: ["snow", "snow", "star"] as const };
  }
}

function getBurstPalette(mode: ThemeConfig["particleMode"]) {
  switch (mode) {
    case "candle-hearts":
      return { colors: ["#F7C6A3", "#E85D75", "#FFE5D1", "#FFD166"], shapes: ["heart", "star", "circle"] as const };
    case "tinsel-confetti":
      return { colors: ["#FFD166", "#DE354C", "#4AD9B1", "#FFF8EB", "#FF8566"], shapes: ["confetti", "star", "confetti"] as const };
    case "warm-hearth":
      return { colors: ["#FFD166", "#F48C3B", "#C92A2A", "#FFF1D0"], shapes: ["star", "confetti", "circle"] as const };
    case "gold-morning":
      return { colors: ["#D4A039", "#F7DC94", "#8C1D32", "#FFF8EB"], shapes: ["star", "confetti", "circle"] as const };
    case "winter-gala":
      return { colors: ["#E9C46A", "#FFFFFF", "#F8E6B2", "#9AB6DE"], shapes: ["star", "confetti", "circle"] as const };
    default:
      return { colors: ["#FFD166", "#C11E32", "#FFFFFF", "#3B9A62"], shapes: ["confetti", "star", "circle"] as const };
  }
}

export default function HolidayCanvas({
  mode,
  burstKey,
  embedded = false,
}: {
  mode: ThemeConfig["particleMode"];
  burstKey: number;
  embedded?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef<BurstParticle[]>([]);
  const sizeRef = useRef({ width: 0, height: 0 });
  const modeRef = useRef(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Spawn a short celebratory burst when unwrap happens (expires cleanly in ~2.8s).
  useEffect(() => {
    if (burstKey <= 0) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const { width, height } = sizeRef.current;
    if (!width || !height) return;

    const isSmall = width < 640 || (navigator.hardwareConcurrency || 8) <= 4;
    const count = isSmall ? 38 : 68;
    const palette = getBurstPalette(modeRef.current);
    const originX = width * 0.5;
    const originY = height * 0.48;

    const added: BurstParticle[] = [];
    for (let i = 0; i < count; i++) {
      const spread = -Math.PI / 2 + (Math.random() - 0.5) * 2.3;
      const speed = (isSmall ? 3.2 : 4.2) + Math.random() * 6.4;
      added.push({
        x: originX + (Math.random() - 0.5) * 44,
        y: originY + (Math.random() - 0.5) * 24,
        vx: Math.cos(spread) * speed,
        vy: Math.sin(spread) * speed - 1.2,
        gravity: 0.14 + Math.random() * 0.08,
        size: 4 + Math.random() * 6,
        alpha: 1,
        life: 0,
        maxLife: 1.9 + Math.random() * 1.1,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.22,
        color: palette.colors[i % palette.colors.length],
        shape: palette.shapes[i % palette.shapes.length],
      });
    }
    burstRef.current = [...burstRef.current.slice(-24), ...added];
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let paused = document.hidden;
    let lastTime = performance.now();
    let particles: Particle[] = [];

    function resize() {
      if (!canvas || !ctx) return;
      const parent = canvas.parentElement;
      const width = embedded && parent ? parent.clientWidth : window.innerWidth;
      const height = embedded && parent ? parent.clientHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      sizeRef.current = { width, height };
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isLowPower = width < 640 || (navigator.hardwareConcurrency || 8) <= 4;
      const targetCount = embedded ? 20 : isLowPower ? 26 : 56;
      const palette = getAmbientPalette(mode);
      const risesUp = mode === "warm-hearth" || mode === "candle-hearts";

      particles = Array.from({ length: targetCount }, (_, i) => {
        const kind = palette.kinds[i % palette.kinds.length];
        const vy =
          risesUp && kind === "orb"
            ? -(0.25 + Math.random() * 0.45)
            : 0.35 + Math.random() * 0.72;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy,
          size: kind === "orb" ? 2.8 + Math.random() * 4.2 : kind === "star" ? 3.2 + Math.random() * 3.8 : 1.6 + Math.random() * 2.8,
          alpha: 0.25 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.02,
          angle: Math.random() * Math.PI * 2,
          kind,
          color: palette.colors[i % palette.colors.length],
        };
      });
    }

    function frame(now: number) {
      if (!ctx) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const { width, height } = sizeRef.current;

      ctx.clearRect(0, 0, width, height);

      // Ambient festive layer
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += dt * 1.4;
        p.x += (p.vx + Math.sin(p.phase) * 0.28) * (dt * 60);
        p.y += p.vy * (dt * 60);
        p.angle += p.spin * (dt * 60);

        if (p.y > height + 16) {
          p.y = -12;
          p.x = Math.random() * width;
        } else if (p.y < -16) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x > width + 16) p.x = -12;
        if (p.x < -16) p.x = width + 12;

        const twinkle = 0.72 + Math.sin(p.phase * 1.8) * 0.28;
        ctx.save();
        ctx.globalAlpha = Math.max(0.1, p.alpha * twinkle);
        ctx.fillStyle = p.color;
        ctx.translate(p.x, p.y);

        if (p.kind === "snow") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "orb") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = Math.max(0.05, p.alpha * 0.22 * twinkle);
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 2.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "heart") {
          ctx.rotate(Math.sin(p.phase) * 0.22);
          drawHeart(ctx, p.size);
        } else {
          ctx.rotate(p.angle);
          drawFourPointStar(ctx, p.size);
        }
        ctx.restore();
      }

      // One-shot celebration burst
      const bursts = burstRef.current;
      if (bursts.length > 0) {
        const alive: BurstParticle[] = [];
        for (let i = 0; i < bursts.length; i++) {
          const b = bursts[i];
          b.life += dt;
          if (b.life >= b.maxLife) continue;
          b.vy += b.gravity * (dt * 60);
          b.vx *= 0.99;
          b.x += b.vx * (dt * 60);
          b.y += b.vy * (dt * 60);
          b.angle += b.spin * (dt * 60);
          const fade = 1 - b.life / b.maxLife;
          ctx.save();
          ctx.globalAlpha = Math.max(0, fade * fade * 0.95);
          ctx.fillStyle = b.color;
          ctx.translate(b.x, b.y);
          ctx.rotate(b.angle);

          if (b.shape === "confetti") {
            ctx.fillRect(-b.size * 0.6, -b.size * 0.3, b.size * 1.2, b.size * 0.6);
          } else if (b.shape === "star") {
            drawFourPointStar(ctx, b.size * 0.95);
          } else if (b.shape === "heart") {
            drawHeart(ctx, b.size * 0.9);
          } else {
            ctx.beginPath();
            ctx.arc(0, 0, b.size * 0.48, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          alive.push(b);
        }
        burstRef.current = alive;
      }

      if (!paused) rafId = requestAnimationFrame(frame);
    }

    function onVisibility() {
      paused = document.hidden;
      if (!paused) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(frame);
      } else if (rafId) {
        cancelAnimationFrame(rafId);
      }
    }

    resize();
    rafId = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [mode, embedded]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
    />
  );
}
