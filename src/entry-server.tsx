import { renderToString } from "react-dom/server";
import App from "./App";
import { ROUTES, rootFor, type Route } from "./lib/routes";

export { ROUTES, rootFor };
export { headTags, llmsFullTxt, llmsTxt, robotsTxt, sitemapXml } from "./lib/seo";
export { pendingConfirmations } from "./lib/business";
export { SITE, BASE_PATH } from "./lib/site";

export function render(route: Route): string {
  return renderToString(<App place={{ route, root: rootFor(route) }} />);
}
