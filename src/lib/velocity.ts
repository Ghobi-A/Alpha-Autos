/** Scroll velocity broadcast (from Lenis, or native scroll as a fallback) for kinetic effects. */
type Listener = (v: number) => void;
const listeners = new Set<Listener>();
export const velocity = {
  emit(v: number) { listeners.forEach((l) => l(v)); },
  on(l: Listener) { listeners.add(l); return () => { listeners.delete(l); }; },
};
