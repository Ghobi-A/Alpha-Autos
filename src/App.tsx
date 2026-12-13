import "./styles.css";
import Choreography from "./components/Choreography";
import Contact from "./components/Contact";
import Header from "./components/Header";
import SmoothScroll from "./components/SmoothScroll";
import { servicePage } from "./content/services";
import Home from "./pages/Home";
import Privacy from "./pages/Privacy";
import ServicePage from "./pages/ServicePage";
import { NotFound, Thanks } from "./pages/Simple";
import { PlaceContext, type Place } from "./lib/routes";

function Page({ place }: { place: Place }) {
  const { id } = place.route;
  if (id === "home") return <Home />;
  if (id === "privacy") return <Privacy />;
  if (id === "thanks") return <Thanks />;
  if (id === "not-found") return <NotFound />;
  const content = servicePage(id);
  return content ? <ServicePage content={content} /> : <NotFound />;
}

export default function App({ place }: { place: Place }) {
  const home = place.route.id === "home";
  return (
    <PlaceContext.Provider value={place}>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header />
      <main id="main" tabIndex={-1} className={home ? "is-home" : "is-page"}>
        <Page place={place} />
      </main>
      <Contact />
      <SmoothScroll />
      <Choreography />
    </PlaceContext.Provider>
  );
}
