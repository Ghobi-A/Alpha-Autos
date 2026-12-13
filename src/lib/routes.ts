/*
 * The site's pages. Each is prerendered to its own static index.html
 * (scripts/prerender.mjs) and hydrated in the browser.
 *
 * Links are written relative to the page ("./", "../") so the same build works
 * under the GitHub Pages subpath and on a custom domain. The 404 page is the
 * exception: GitHub Pages serves it at whatever URL was missing, so its links
 * are absolute from the site's base path.
 */
import { createContext, useContext } from "react";
import { BASE_PATH } from "./site";

export type RouteId =
  | "home" | "accident-claims" | "accident-repairs" | "mechanical-repairs" | "mot" | "engineers-reports"
  | "privacy" | "thanks" | "not-found";

export type Route = {
  id: RouteId;
  /** Path relative to the site root, "" for home, always with a trailing slash otherwise. */
  path: string;
  /** Output file in dist/. */
  file: string;
  title: string;
  description: string;
  /** Listed in the sitemap and open to indexing. */
  indexable: boolean;
  /** Breadcrumb label. */
  label: string;
};

export const ROUTES: Route[] = [
  {
    id: "home", path: "", file: "index.html", label: "Home", indexable: true,
    title: "Alphas Auto Ltd | Accident Claims, Bodywork & Mechanical Repairs in Tottenham, North London",
    description: "Accident claim management, bodywork and paint, mechanical repairs, MOT, diagnostics and Audatex engineer's reports from Alphas Auto Ltd, 1 Lansdowne Road, Tottenham, London N17.",
  },
  {
    id: "accident-claims", path: "accident-claims/", file: "accident-claims/index.html", label: "Accident claim management", indexable: true,
    title: "Accident Claim Management in North London | Alphas Auto Ltd",
    description: "Had an accident? Alphas Auto Ltd in Tottenham, N17 manages the claim: insurer liaison, damage assessment, repair, vehicle recovery and a replacement vehicle while yours is off the road.",
  },
  {
    id: "accident-repairs", path: "accident-repairs/", file: "accident-repairs/index.html", label: "Accident repairs & bodywork", indexable: true,
    title: "Accident Repairs, Bodywork & Paint in Tottenham, N17 | Alphas Auto Ltd",
    description: "Panel repair, dent removal and full resprays in our own spray booth in Tottenham, North London. Colour-matched accident repairs on all makes from Alphas Auto Ltd.",
  },
  {
    id: "mechanical-repairs", path: "mechanical-repairs/", file: "mechanical-repairs/index.html", label: "Mechanical repairs & diagnostics", indexable: true,
    title: "Mechanical Repairs & Vehicle Diagnostics in Tottenham, N17 | Alphas Auto Ltd",
    description: "Brakes, suspension, clutches, servicing, post-accident mechanical work and fault-code diagnostics on all makes, with a clear quote before work starts. Alphas Auto Ltd, North London.",
  },
  {
    id: "mot", path: "mot/", file: "mot/index.html", label: "MOT", indexable: true,
    title: "MOT in Tottenham, North London | Alphas Auto Ltd",
    description: "MOT testing in Tottenham, N17 with any repairs done in the same workshop, so you are not passed between garages. Book with Alphas Auto Ltd on 020 3051 7633.",
  },
  {
    id: "engineers-reports", path: "engineers-reports/", file: "engineers-reports/index.html", label: "Engineer's reports (Audatex)", indexable: true,
    title: "Audatex Engineer's Reports & Damage Inspections, London | Alphas Auto Ltd",
    description: "Vehicle damage inspections and itemised repair estimates on the Audatex platform for body shops, garages, private clients and accident claims. On-site inspections available.",
  },
  {
    id: "privacy", path: "privacy/", file: "privacy/index.html", label: "Privacy notice", indexable: true,
    title: "Privacy Notice | Alphas Auto Ltd",
    description: "How Alphas Auto Ltd uses the personal information you send through this website's claim and enquiry form.",
  },
  {
    id: "thanks", path: "thanks/", file: "thanks/index.html", label: "Thank you", indexable: false,
    title: "Thank you | Alphas Auto Ltd",
    description: "Your enquiry has been sent to Alphas Auto Ltd.",
  },
  {
    id: "not-found", path: "404/", file: "404.html", label: "Page not found", indexable: false,
    title: "Page not found | Alphas Auto Ltd",
    description: "This page doesn't exist. Find accident claims, repairs, MOT and engineer's reports from Alphas Auto Ltd.",
  },
];

export const routeById = (id: RouteId): Route => ROUTES.find((r) => r.id === id)!;

/** Prefix that leads from a route's page back to the site root. */
export function rootFor(route: Route): string {
  if (route.id === "not-found") return BASE_PATH;
  const depth = route.path.split("/").filter(Boolean).length;
  return depth ? "../".repeat(depth) : "./";
}

export type Place = { route: Route; root: string };
export const PlaceContext = createContext<Place>({ route: ROUTES[0], root: "./" });
export const usePlace = () => useContext(PlaceContext);

/** Pages that carry the claim form at #claim. */
const FORM_PAGES = new Set<RouteId>(["home", "accident-claims", "accident-repairs", "mechanical-repairs", "mot", "engineers-reports"]);

/** Helpers bound to the current page: asset and page URLs, and links to home-page sections. */
export function useLinks() {
  const { route, root } = usePlace();
  const onHome = route.id === "home";
  return {
    asset: (path: string) => root + path,
    page: (path: string) => (path === "" ? (onHome ? "#top" : root) : root + path),
    /** A home-page section: a plain hash on the home page (smooth-scrolled), else the home URL plus hash. */
    section: (id: string) => (onHome ? `#${id}` : `${root}#${id}`),
    /** The claim form: on this page if it has one, else the home page's. */
    claim: FORM_PAGES.has(route.id) ? "#claim" : `${root}#claim`,
    onHome,
  };
}
