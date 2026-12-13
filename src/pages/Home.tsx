import Claims from "../components/Claims";
import ClaimForm from "../components/ClaimForm";
import Faqs from "../components/Faqs";
import Gallery from "../components/Gallery";
import Hero from "../components/Hero";
import Marquee from "../components/Marquee";
import Reports from "../components/Reports";
import Review from "../components/Review";
import Services from "../components/Services";
import Statement from "../components/Statement";
import { HOME_FAQS } from "../content/faq";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Services />
      <Statement />
      <Claims />
      <Reports />
      <Gallery />
      <Review />
      <Faqs faqs={HOME_FAQS} />
      <ClaimForm />
    </>
  );
}
