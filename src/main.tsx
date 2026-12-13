import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App";
import { ROUTES, rootFor, type RouteId } from "./lib/routes";

const html = document.documentElement;
// The prerendered page says which route it is and how to reach the site root.
let route = ROUTES.find((r) => r.id === (html.dataset.route as RouteId));
if (!route) {
  // Dev server: work it out from the URL.
  const path = location.pathname.replace(/^\/+/, "");
  route = ROUTES.find((r) => r.path && path.endsWith(r.path)) ?? ROUTES[0];
}
const place = { route, root: html.dataset.root ?? rootFor(route) };

const container = document.getElementById("root")!;
if (container.firstElementChild) hydrateRoot(container, <App place={place} />);
else createRoot(container).render(<App place={place} />);
