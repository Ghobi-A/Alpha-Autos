/*
 * Hero flow field (React Three Fiber). A wind-tunnel of streaks drawn by one
 * shader. Scroll velocity speeds the flow; the pointer bends it; a click sends a
 * ripple. Decorative only, so the host is aria-hidden. Rendering stops off
 * screen and in hidden tabs; with reduced motion it draws one still frame.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { Color, MathUtils, Vector2, Vector4 } from "three";
import { velocity } from "../lib/velocity";
import { fragmentShader, vertexShader } from "./flowShader";

type Props = { reduced: boolean; surface: React.RefObject<HTMLElement | null>; onReady?: () => void; ink?: string; fade?: number };

function Field({ reduced, surface, compact, ink = "#17181a", fade = 0.48 }: Props & { compact: boolean }) {
  const { gl, invalidate, setDpr, size } = useThree();
  const pointer = useRef(new Vector2(-9999, -9999));
  const boost = useRef(0);
  const uniforms = useMemo(() => ({
    uRes: { value: new Vector2(1, 1) },
    uPR: { value: 1 },
    uTime: { value: 0 },
    uSpeed: { value: 1 },
    uOffset: { value: 400 },
    uPointer: { value: new Vector2(-9999, -9999) },
    uRipple: { value: new Vector4(0, 0, -99, 0) },
    uInk: { value: new Color(ink) },
    uFade: { value: fade },
    uAccent: { value: new Color("#f26a1b") },
    uCell: { value: new Vector2(compact ? 64 : 84, compact ? 12 : 14) },
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  useEffect(() => velocity.on((v) => { boost.current = Math.min(Math.abs(v) / 18, 6); invalidate(); }), [invalidate]);

  useEffect(() => {
    const host = gl.domElement;
    const area = surface.current ?? host;
    const local = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      return [event.clientX - rect.left, rect.height - (event.clientY - rect.top)] as const;
    };
    const move = (event: PointerEvent) => { if (event.pointerType !== "touch") pointer.current.set(...local(event)); invalidate(); };
    const leave = () => { pointer.current.set(-9999, -9999); invalidate(); };
    const down = (event: PointerEvent) => {
      if ((event.target as HTMLElement).closest("a,button,input,select,textarea")) return;
      const [x, y] = local(event);
      uniforms.uRipple.value.set(x, y, uniforms.uTime.value, 1);
      invalidate();
    };
    area.addEventListener("pointermove", move, { passive: true });
    area.addEventListener("pointerleave", leave);
    area.addEventListener("pointerdown", down);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
      area.removeEventListener("pointerdown", down);
    };
  }, [gl, invalidate, surface, uniforms]);

  useEffect(() => {
    const ceiling = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.5);
    setDpr(Math.max(0.75, Math.min(ceiling, Math.sqrt(2.1e6 / Math.max(1, size.width * size.height)))));
    invalidate();
  }, [size.width, size.height, compact, setDpr, invalidate]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const u = uniforms;
    gl.getDrawingBufferSize(u.uRes.value);
    u.uPR.value = state.viewport.dpr;
    if (reduced) return;
    u.uTime.value += dt;
    boost.current = MathUtils.damp(boost.current, 0, 2.2, dt);
    u.uSpeed.value = MathUtils.damp(u.uSpeed.value, 1 + boost.current, 6, dt);
    u.uOffset.value += dt * 70 * u.uSpeed.value;
    const p = u.uPointer.value;
    if (pointer.current.x < -999 || p.x < -999) p.copy(pointer.current);
    else p.lerp(pointer.current, 1 - Math.exp(-dt * 10));
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} transparent />
    </mesh>
  );
}

export default function FlowField(props: Props) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(node);
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);
  const compact = typeof window !== "undefined" && window.innerWidth < 900;
  const frameloop = props.reduced ? "demand" : visible && tabVisible ? "always" : "never";
  return (
    <div ref={host} className="flow-canvas">
      <Canvas
        frameloop={frameloop}
        dpr={[1, compact ? 1.25 : 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance", premultipliedAlpha: true }}
        onCreated={({ gl }) => { gl.setClearColor(0x000000, 0); props.onReady?.(); }}
        aria-hidden="true"
      >
        <Field {...props} compact={compact} />
      </Canvas>
    </div>
  );
}
