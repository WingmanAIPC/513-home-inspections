"use client";

import { Eraser } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

type Point = { x: number; y: number };

const EXPORT_WIDTH = 640;

/**
 * A draw-your-signature box that works with a finger, stylus or mouse.
 * Calls `onChange` with a PNG data URL, or an empty string once cleared.
 */
export function SignaturePad({ onChange, className }: { onChange: (image: string) => void; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  const drawing = useRef(false);
  const [empty, setEmpty] = useState(true);

  function paint(canvas: HTMLCanvasElement, scale: number, width: number, height: number) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#0e1a2b";
    for (const stroke of strokes.current) {
      if (stroke.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0]!.x, stroke[0]!.y);
      if (stroke.length === 1) ctx.lineTo(stroke[0]!.x + 0.1, stroke[0]!.y + 0.1);
      // Curve through the midpoints so a quick signature comes out smooth, not jagged.
      for (let i = 1; i < stroke.length; i++) {
        const prev = stroke[i - 1]!;
        const point = stroke[i]!;
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + point.x) / 2, (prev.y + point.y) / 2);
      }
      const last = stroke.at(-1)!;
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
  }

  function redraw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { width, height } = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(width * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }
    paint(canvas, dpr, width, height);
  }

  useEffect(() => {
    redraw();
    window.addEventListener("resize", redraw);
    return () => window.removeEventListener("resize", redraw);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Renders the strokes at a fixed, modest size so the saved image stays small. */
  function exportImage() {
    const canvas = canvasRef.current;
    if (!canvas || strokes.current.length === 0) return "";
    const { width, height } = canvas.getBoundingClientRect();
    const out = document.createElement("canvas");
    out.width = EXPORT_WIDTH;
    out.height = Math.round((EXPORT_WIDTH * height) / width);
    paint(out, EXPORT_WIDTH / width, width, height);
    return out.toDataURL("image/png");
  }

  const at = (event: PointerEvent<HTMLCanvasElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  function start(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    strokes.current.push([at(event)]);
    setEmpty(false);
    redraw();
  }
  function move(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    strokes.current.at(-1)?.push(at(event));
    redraw();
  }
  function end() {
    if (!drawing.current) return;
    drawing.current = false;
    onChange(exportImage());
  }
  function clear() {
    strokes.current = [];
    setEmpty(true);
    redraw();
    onChange("");
  }

  return (
    <div className={cn("relative", className)}>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Signature area. Draw your signature here."
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className="h-44 w-full touch-none rounded-2xl border-2 border-dashed border-line bg-white"
      />
      {empty && (
        <p className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-subtle">Sign here with your finger or mouse</p>
      )}
      <span aria-hidden className="pointer-events-none absolute inset-x-8 bottom-10 border-b border-ink/20" />
      {!empty && (
        <button
          type="button"
          onClick={clear}
          className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 text-xs font-semibold text-muted hover:text-ink"
        >
          <Eraser className="size-3.5" />
          Clear
        </button>
      )}
    </div>
  );
}
