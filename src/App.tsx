import "./styles.css";
import Choreography from "./components/Choreography";
import Claims from "./components/Claims";
import ClaimForm from "./components/ClaimForm";
import Contact from "./components/Contact";
import Cursor from "./components/Cursor";
import Gallery from "./components/Gallery";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Reports from "./components/Reports";
import Review from "./components/Review";
import Services from "./components/Services";
import SmoothScroll from "./components/SmoothScroll";
import Statement from "./components/Statement";

export default function App() {
  return (
    <SmoothScroll>
      <a className="skip-link" href="#claim">Skip to the claim form</a>
      <Header />
      <main id="top">
        <Hero />
        <Marquee />
        <Services />
        <Statement />
        <Claims />
        <Reports />
        <Gallery />
        <Review />
        <ClaimForm />
      </main>
      <Contact />
      <Cursor />
      <Choreography />
    </SmoothScroll>
  );
}
