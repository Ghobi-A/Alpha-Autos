/*
 * Decorative flow field behind the engineer's-reports band: streaks of "air"
 * that speed up with scroll, bend around the pointer and ripple on click.
 * Loaded lazily when the band comes near; aria-hidden; see lib/flowField.ts.
 */
import { useEffect, useRef } from "react";
import { createField, hexToRgb } from "../lib/flowField";

type Props = { reduced: boolean; surface: React.RefObject<HTMLElement | null>; onReady?: () => void; ink?: string; fade?: number };

export default function FlowField({ reduced, surface, onReady, ink = "#17181a", fade = 0.48 }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const node = canvas.current;
    const area = surface.current;
    if (!node || !area) return;
    let field = null;
    try { field = createField(node, { reduced, surface: area, ink: hexToRgb(ink), fade }); } catch (error) { console.warn("Flow field unavailable:", error); }
    if (field) onReady?.();
    return () => field?.destroy();
  }, [reduced, surface, onReady, ink, fade]);
  return <div className="flow-canvas" aria-hidden="true"><canvas ref={canvas} /></div>;
}
