/*
 * Flow field renderer: one full-screen triangle and the fragment shader in
 * components/flowShader.ts, drawn with plain WebGL (no three.js).
 *
 * - Draws only while on screen and while the tab is visible.
 * - Reduced motion: one still frame, redrawn only on resize.
 * - Survives GPU context loss (common on mobile) and restores itself.
 * - Refuses software renderers (SwiftShader, llvmpipe...), where it would just burn CPU.
 */
import { fragmentShader, vertexShader } from "../components/flowShader";
import { velocity } from "./velocity";

export type FieldOptions = { reduced: boolean; surface: HTMLElement; ink: [number, number, number]; fade: number };
export type FieldHandle = { destroy(): void };

const ACCENT: [number, number, number] = [0xf2 / 255, 0x6a / 255, 0x1b / 255];
const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

export const hexToRgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(shader) || "shader compile failed");
  return shader;
}

/** Returns null when WebGL is unavailable or software-rendered; the band then simply has no field. */
export function createField(canvas: HTMLCanvasElement, options: FieldOptions): FieldHandle | null {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: true, premultipliedAlpha: true, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl) return null;
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  if (SOFTWARE.test(renderer)) { gl.getExtension("WEBGL_lose_context")?.loseContext(); return null; }

  const compact = window.innerWidth < 900;
  const state = {
    time: 0, offset: 400, speed: 1, boost: 0,
    pointer: [-9999, -9999], target: [-9999, -9999], ripple: [0, 0, -99, 0],
    dpr: 1, width: 1, height: 1, visible: false, tabVisible: !document.hidden, lost: false, frame: 0, last: 0,
  };
  let program: WebGLProgram | null = null;
  let loc: Record<string, WebGLUniformLocation | null> = {};

  function init() {
    const precision = "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n";
    const p = gl!.createProgram()!;
    gl!.attachShader(p, compile(gl!, gl!.VERTEX_SHADER, `attribute vec2 position;\n${vertexShader}`));
    gl!.attachShader(p, compile(gl!, gl!.FRAGMENT_SHADER, precision + fragmentShader.replace(/^\s*precision\s+\w+\s+float;/m, "")));
    gl!.bindAttribLocation(p, 0, "position");
    gl!.linkProgram(p);
    gl!.useProgram(p);
    const buffer = gl!.createBuffer();
    gl!.bindBuffer(gl!.ARRAY_BUFFER, buffer);
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl!.STATIC_DRAW);
    gl!.enableVertexAttribArray(0);
    gl!.vertexAttribPointer(0, 2, gl!.FLOAT, false, 0, 0);
    gl!.enable(gl!.BLEND);
    gl!.blendFunc(gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
    gl!.clearColor(0, 0, 0, 0);
    program = p;
    loc = Object.fromEntries(["uRes", "uPR", "uTime", "uSpeed", "uOffset", "uPointer", "uRipple", "uInk", "uAccent", "uCell", "uFade"].map((n) => [n, gl!.getUniformLocation(p, n)]));
    gl!.uniform3fv(loc.uInk, options.ink);
    gl!.uniform3fv(loc.uAccent, ACCENT);
    gl!.uniform2f(loc.uCell, compact ? 64 : 84, compact ? 12 : 14);
    gl!.uniform1f(loc.uFade, options.fade);
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    state.width = Math.max(1, rect.width);
    state.height = Math.max(1, rect.height);
    const ceiling = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.5);
    state.dpr = Math.max(0.75, Math.min(ceiling, Math.sqrt(2.1e6 / (state.width * state.height))));
    canvas.width = Math.round(state.width * state.dpr);
    canvas.height = Math.round(state.height * state.dpr);
    draw();
  }

  function draw() {
    if (!program || state.lost) return;
    gl!.viewport(0, 0, canvas.width, canvas.height);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform2f(loc.uRes, canvas.width, canvas.height);
    gl!.uniform1f(loc.uPR, canvas.width / state.width);
    gl!.uniform1f(loc.uTime, state.time);
    gl!.uniform1f(loc.uSpeed, state.speed);
    gl!.uniform1f(loc.uOffset, state.offset);
    gl!.uniform2fv(loc.uPointer, state.pointer);
    gl!.uniform4fv(loc.uRipple, state.ripple);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  const damp = (from: number, to: number, lambda: number, dt: number) => from + (to - from) * (1 - Math.exp(-lambda * dt));
  function tick(now: number) {
    state.frame = 0;
    const dt = Math.min((now - (state.last || now)) / 1000, 0.05);
    state.last = now;
    state.time += dt;
    state.boost = damp(state.boost, 0, 2.2, dt);
    state.speed = damp(state.speed, 1 + state.boost, 6, dt);
    state.offset += dt * 70 * state.speed;
    const [tx, ty] = state.target;
    if (tx < -999 || state.pointer[0] < -999) state.pointer = [tx, ty];
    else state.pointer = [damp(state.pointer[0], tx, 10, dt), damp(state.pointer[1], ty, 10, dt)];
    draw();
    schedule();
  }
  function running() { return !options.reduced && state.visible && state.tabVisible && !state.lost; }
  function schedule() {
    if (running() && !state.frame) state.frame = requestAnimationFrame(tick);
    if (!running()) { cancelAnimationFrame(state.frame); state.frame = 0; state.last = 0; }
  }

  const local = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    return [event.clientX - rect.left, rect.height - (event.clientY - rect.top)];
  };
  const onMove = (event: PointerEvent) => { if (event.pointerType !== "touch") state.target = local(event); };
  const onLeave = () => { state.target = [-9999, -9999]; };
  const onDown = (event: PointerEvent) => {
    if ((event.target as HTMLElement).closest("a,button,input,select,textarea")) return;
    const [x, y] = local(event);
    state.ripple = [x, y, state.time, 1];
  };
  const onVisibility = () => { state.tabVisible = !document.hidden; schedule(); };
  const onLost = (event: Event) => { event.preventDefault(); state.lost = true; schedule(); };
  const onRestored = () => { state.lost = false; init(); resize(); schedule(); };

  init();
  const observer = new IntersectionObserver(([entry]) => { state.visible = entry.isIntersecting; schedule(); });
  observer.observe(canvas);
  const resizer = new ResizeObserver(resize);
  resizer.observe(canvas);
  const offVelocity = velocity.on((v) => { state.boost = Math.min(Math.abs(v) / 18, 6); });
  const surface = options.surface;
  surface.addEventListener("pointermove", onMove, { passive: true });
  surface.addEventListener("pointerleave", onLeave);
  surface.addEventListener("pointerdown", onDown);
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  resize();

  return {
    destroy() {
      cancelAnimationFrame(state.frame);
      observer.disconnect();
      resizer.disconnect();
      offVelocity();
      surface.removeEventListener("pointermove", onMove);
      surface.removeEventListener("pointerleave", onLeave);
      surface.removeEventListener("pointerdown", onDown);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
