import { useEffect, useState } from "react";
import { BUSINESS } from "../lib/business";
import Magnet from "./Magnet";

const NAV = [["#services", "Services"], ["#claims", "Accident claims"], ["#reports", "Engineer’s reports"], ["#work", "Our work"], ["#contact", "Contact"]];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      setHidden(y > 400 && y > last + 2);
      if (y < last - 2) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`header${scrolled ? " is-scrolled" : ""}${hidden && !open ? " is-hidden" : ""}${open ? " is-open" : ""}`}>
      <div className="wrap header-row">
        <a className="brand" href="#top" aria-label="Alphas Auto Ltd, back to top">
          <img src="./img/logo-light.webp" alt="Alphas Auto Ltd" width="180" height="57" />
        </a>
        <nav className="nav" id="site-nav" aria-label="Main">
          {NAV.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)}><span data-text={label}>{label}</span></a>)}
          <a className="nav-phone" href={BUSINESS.phones[0].href}>{BUSINESS.phones[0].display}</a>
        </nav>
        <div className="header-actions">
          <a className="header-phone" href={BUSINESS.phones[0].href}><span className="dot" aria-hidden="true" />{BUSINESS.phones[0].display}</a>
          <Magnet><a className="btn btn-solid btn-sm" href="#claim">Start a claim</a></Magnet>
          <button className="menu-btn" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span><i /><i />
          </button>
        </div>
      </div>
    </header>
  );
}
