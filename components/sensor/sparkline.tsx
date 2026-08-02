"use client";

import { useEffect, useRef } from "react";

/**
 * Small trend sparkline drawn to a DPR-aware `<canvas>`. Colour comes from the
 * inherited `--sc` status variable, so the line matches the card's status.
 * Offline sensors render a dashed flat line (Design/DESIGN_SYSTEM.md §1.2).
 */
export function Sparkline({
  data,
  offline = false,
  height = 40,
  className,
}: {
  data: number[];
  offline?: boolean;
  height?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    /** Draws the current data to the canvas, sizing for device pixel ratio. */
    const draw = () => {
      const color =
        getComputedStyle(canvas).getPropertyValue("--sc").trim() || "#888";
      const w = canvas.clientWidth || 240;
      const h = canvas.clientHeight || height;
      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== Math.round(w * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      if (offline || data.length < 2) {
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.6;
        ctx.setLineDash([3, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        return;
      }

      const min = Math.min(...data);
      const max = Math.max(...data);
      const range = max - min || 1;
      const pad = 4;
      const X = (i: number) => (i / (data.length - 1)) * w;
      const Y = (v: number) => pad + (1 - (v - min) / range) * (h - 2 * pad);

      // Area fill under the line.
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < data.length; i++) ctx.lineTo(X(i), Y(data[i]));
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.globalAlpha = 1;

      // The line itself.
      ctx.beginPath();
      for (let i = 0; i < data.length; i++) {
        const px = X(i);
        const py = Y(data[i]);
        if (i) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
      }
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = color;
      ctx.lineJoin = "round";
      ctx.stroke();

      // Leading-edge dot.
      ctx.beginPath();
      ctx.arc(X(data.length - 1), Y(data[data.length - 1]), 2.2, 0, 7);
      ctx.fillStyle = color;
      ctx.fill();
    };

    draw();
    window.addEventListener("resize", draw);
    return () => window.removeEventListener("resize", draw);
  }, [data, offline, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height, display: "block" }}
      className={className}
    />
  );
}
