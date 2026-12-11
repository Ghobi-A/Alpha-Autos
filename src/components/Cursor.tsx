import { gsap } from "gsap";
import { useEffect, useRef, useState } from "react";
import { useFinePointer, useReduced } from "../lib/motion";

/** An orange follower ring that grows into a label over [data-cursor] elements. */
export default function Cursor() {
  const fine = useFinePointer();
  const reduced = useReduced();
  const el = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const node = el.current;
    if (!fine || reduced || !node) return;
    const x = gsap.quickTo(node, "x", { duration: 0.45, ease: "power3" });
    const y = gsap.quickTo(node, "y", { duration: 0.45, ease: "power3" });
    let last: EventTarget | null = null;
    const move = (e: PointerEvent) => {
      x(e.clientX); y(e.clientY);
      if (e.target === last) return;
      last = e.target;
      setLabel((e.target as HTMLElement).closest?.<HTMLElement>("[data-cursor]")?.dataset.cursor ?? null);
    };
    document.addEventListener("pointermove", move, { passive: true });
    return () => document.removeEventListener("pointermove", move);
  }, [fine, reduced]);

  if (!fine || reduced) return null;
  return <div ref={el} className={`cursor${label ? " is-on" : ""}`} aria-hidden="true"><span>{label}</span></div>;
}
