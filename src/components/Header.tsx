import { useEffect, useRef, useState } from "react";
import { getLenis } from "../lib/anim";
import { BUSINESS } from "../lib/business";
import { useLinks } from "../lib/routes";
import Magnet from "./Magnet";

const NAV: [string, string][] = [["services", "Services"], ["claims", "Accident claims"], ["reports", "Engineer’s reports"], ["work", "Our work"], ["contact", "Contact"]];

export default function Header() {
  const { asset, page, section, claim } = useLinks();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const phone = BUSINESS.phones[0];

  // Hide on the way down, show on the way up. Never hidden while it holds keyboard focus.
  useEffect(() => {
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        setScrolled(y > 12);
        if (y > 400 && y > last + 4 && !header.current?.contains(document.activeElement)) setHidden(true);
        else if (y < last - 4 || y <= 400) setHidden(false);
        last = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  // Menu open: focus the first link, keep Tab inside the header, Escape or a tap outside closes it.
  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    header.current?.querySelector<HTMLElement>(".nav a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggle.current?.focus(); return; }
      if (e.key !== "Tab" || !header.current) return;
      const items = Array.from(header.current.querySelectorAll<HTMLElement>(".nav a, .menu-btn")).filter((el) => el.offsetParent !== null);
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    const close = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("resize", close); lenis?.start(); };
  }, [open]);

  return (
    <header ref={header} className={`header${scrolled ? " is-scrolled" : ""}${hidden && !open ? " is-hidden" : ""}${open ? " is-open" : ""}`}
      onFocus={() => setHidden(false)}>
      <div className="wrap header-row">
        <a className="brand" href={page("")} aria-label="Alphas Auto Ltd, home">
          <img src={asset("img/logo-light.webp")} srcSet={`${asset("img/logo-light-340.webp")} 340w, ${asset("img/logo-light.webp")} 480w`} sizes="(max-width: 360px) 118px, (max-width: 860px) 136px, 168px" alt="" width="480" height="151" />
        </a>
        <nav className="nav" id="site-nav" aria-label="Main">
          {NAV.map(([id, label]) => <a key={id} href={section(id)} onClick={() => setOpen(false)}><span>{label}</span></a>)}
          <a className="nav-phone" href={phone.href}>Call {phone.display}</a>
        </nav>
        <div className="header-actions">
          <a className="header-phone" href={phone.href}><span className="dot" aria-hidden="true" />{phone.display}</a>
          <a className="header-call" href={phone.href}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
            <span>Call</span><span className="sr-only"> {phone.display}</span>
          </a>
          <Magnet><a className="btn btn-solid btn-sm" href={claim}>Start a claim</a></Magnet>
          <button ref={toggle} className="menu-btn" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
            <span className="sr-only">{open ? "Close menu" : "Menu"}</span><i /><i />
          </button>
        </div>
      </div>
      {open && <div className="menu-scrim" aria-hidden="true" onClick={() => setOpen(false)} />}
    </header>
  );
}
