/*
 * Service page content. Every business statement here is already made on the
 * home page or shown in the workshop photos; general facts (MOT rules) follow
 * GOV.UK. Anything the owner must confirm is listed in docs/OWNER-DECISIONS.md.
 */
import type { EnquiryType } from "../lib/claim";
import type { RouteId } from "../lib/routes";
import { AFTER_ACCIDENT, type Faq } from "./faq";

export type Photo = { src: string; w: number; h: number; alt: string; caption: string; tag: string };
export type ServicePage = {
  id: RouteId;
  icon: "claims" | "bodywork" | "mechanical" | "mot" | "reports";
  eyebrow: string;
  h1: string;
  lede: string;
  intro: string[];
  includedTitle: string;
  included: string[];
  steps?: { title: string; text: string }[];
  sections?: { id: string; title: string; body: string[]; list?: string[]; links?: { href: string; label: string }[] }[];
  photos?: Photo[];
  faqs: Faq[];
  enquiry: EnquiryType;
  formTitle: string;
  related: RouteId[];
  serviceType: string;
};

const photo = (src: string, w: number, h: number, tag: string, caption: string, alt: string): Photo => ({ src, w, h, tag, caption, alt });

export const SERVICE_PAGES: ServicePage[] = [
  {
    id: "accident-claims",
    icon: "claims",
    eyebrow: "Accident claim management",
    h1: "Accident claim management in North London",
    lede: "From your first call to getting your keys back, we manage the claim: insurers, assessment, repair, recovery and a replacement vehicle while yours is off the road.",
    intro: [
      "After an accident there’s a lot to sort out: the insurers, an assessment of the damage, the repair itself, and how you’ll get around in the meantime. Alphas Auto Ltd handles all of it from our workshop in Tottenham, North London.",
      "You tell us what happened. We deal with the insurers, the assessors and the paperwork, and the repair is carried out in our own workshop.",
    ],
    includedTitle: "What we handle",
    included: [
      "Insurer liaison from start to finish",
      "Damage assessment with an Audatex engineer’s report",
      "Bodywork, paint and mechanical repairs in our own workshop",
      "Vehicle recovery if your car can’t be driven",
      "A replacement vehicle while yours is off the road",
    ],
    steps: [
      { title: "Tell us what happened", text: "Send the short form on this page or call us. Five minutes, no jargon." },
      { title: "Send your evidence", text: "Photos of the damage, the other driver’s details and anything else you have. We’ll tell you exactly what we need." },
      { title: "We handle the rest", text: "We liaise with the insurers, assess the damage, arrange a replacement vehicle and repair your car." },
    ],
    sections: [
      {
        id: "recovery",
        title: "Recovery and replacement vehicles",
        body: [
          "If your car can’t be driven after the accident, we arrange for it to be recovered. Call us and tell us where it is.",
          "Replacement vehicles are available as part of an accident claim, so you can keep moving while your car is with us. We’ll confirm what’s available for your claim when we talk it through.",
        ],
      },
      {
        id: "injuries",
        title: "If someone was hurt",
        body: [
          "Get medical help first. Our claim form is for the vehicle: please don’t put medical or injury details in it. Call us and we’ll talk through your situation.",
        ],
      },
    ],
    photos: [
      photo("tesla-y-recovery-800", 800, 600, "Recovery", "Tesla Model Y, collected from the roadside", "Blue Tesla Model Y strapped onto a recovery truck after a front-corner impact"),
      photo("mercedes-front-damage", 430, 330, "Damage in", "Mercedes A-Class: front bumper and wing damage", "Grey Mercedes A-Class with a crushed front bumper and wing"),
      photo("bmw-m5-damage", 800, 600, "Damage in", "BMW M5: rear quarter and bumper impact", "White BMW M5 with a dented rear quarter and bumper"),
    ],
    faqs: [
      AFTER_ACCIDENT,
      { q: "What details should I send you?", a: ["Your name and phone number, your registration, the date and place of the accident and the other vehicle’s registration if you have it. Photos of the damage and the other driver’s details help, and can follow later."] },
      { q: "Do you speak to the insurers for me?", a: ["Yes. Insurer liaison is part of the service: we deal with the insurers and assessors and keep you updated."] },
    ],
    enquiry: "accident-claim",
    formTitle: "Start your claim.",
    related: ["accident-repairs", "engineers-reports", "mechanical-repairs"],
    serviceType: "Accident claim management",
  },
  {
    id: "accident-repairs",
    icon: "bodywork",
    eyebrow: "Accident repairs, bodywork & paint",
    h1: "Accident repairs, bodywork and paint in Tottenham",
    lede: "Panel repair, dent removal and full resprays in our own spray booth, colour-matched and finished to a factory standard.",
    intro: [
      "From a scuffed bumper to a side impact across both doors, accident damage is repaired in our workshop at 1 Lansdowne Road, Tottenham, N17. Paintwork is done in our dedicated spray booth.",
      "Every repair starts with an assessment of the damage, so you know what’s being done before work starts. If the repair is part of an accident claim, we deal with the insurers too.",
    ],
    includedTitle: "What we do",
    included: [
      "Panel repair and replacement",
      "Dent removal",
      "Full and partial resprays in our own spray booth",
      "Colour matching to the original finish",
      "Alloy wheel refurbishment",
      "Post-accident mechanical work in the same workshop",
    ],
    steps: [
      { title: "Assess", text: "We inspect the damage and set out the repair. For claims, this is an Audatex estimate." },
      { title: "Prepare", text: "Panels are repaired or replaced, then prepped and masked for paint." },
      { title: "Paint", text: "The car is refinished in our spray booth and colour-matched." },
      { title: "Return", text: "Refitted, checked and ready for collection." },
    ],
    photos: [
      photo("tesla-masked-detail", 287, 510, "Prep", "Tesla Model 3: masked and taped for paint", "Rear quarter of a white Tesla Model 3 masked with tape and paper, ready for paint"),
      photo("tesla-booth", 382, 510, "In the booth", "Tesla Model 3: refinished in our spray booth", "White Tesla Model 3 in the spray booth after refinishing"),
      photo("tesla-finished", 680, 510, "Finished", "Tesla Model 3: out of the booth, back in the workshop", "White Tesla Model 3 in the workshop after its repair"),
      photo("mercedes-rear-finished", 382, 510, "Finished", "Mercedes A-Class: rear quarter, colour-matched", "Grey Mercedes A-Class after a colour-matched rear quarter repair"),
      photo("wheel-refurb", 287, 510, "Wheels", "Alloy wheel refinished in gloss black", "Five-spoke alloy wheel refinished in gloss black"),
    ],
    faqs: [
      { q: "Can you repair my car if I’m not making a claim?", a: ["Yes. Bodywork and paint is a service in its own right. Send the form or call us for a quote."] },
      { q: "Do you paint in a proper booth?", a: ["Yes. Paintwork is done in our dedicated spray booth, then colour-matched to the rest of the car."] },
      { q: "Can you fix mechanical damage from the same accident?", a: ["Yes. Post-accident mechanical work is carried out in the same workshop, so the whole repair stays in one place."] },
    ],
    enquiry: "accident-repair",
    formTitle: "Get a repair quote.",
    related: ["accident-claims", "mechanical-repairs", "engineers-reports"],
    serviceType: "Accident repair, bodywork and paint",
  },
  {
    id: "mechanical-repairs",
    icon: "mechanical",
    eyebrow: "Mechanical repairs & diagnostics",
    h1: "Mechanical repairs and diagnostics in Tottenham",
    lede: "Brakes, suspension, clutches, servicing and post-accident mechanical work on all makes, with fault diagnosis and a clear quote before any work starts.",
    intro: [
      "Our workshop at 1 Lansdowne Road, Tottenham, N17 handles mechanical repairs and servicing on all makes, as well as mechanical damage from accidents.",
    ],
    includedTitle: "Mechanical work",
    included: [
      "Brakes",
      "Suspension",
      "Clutches",
      "Servicing",
      "Post-accident mechanical repairs",
      "Repairs needed to pass an MOT",
    ],
    sections: [
      {
        id: "diagnostics",
        title: "Vehicle diagnostics",
        body: [
          "A warning light or a fault you can’t pin down? We read the fault codes and trace them to the cause, then give you a clear quote before any work starts.",
        ],
      },
    ],
    photos: [
      photo("skoda-mot", 382, 510, "MOT & mechanical", "Skoda Octavia on the ramp", "Blue Skoda Octavia on a workshop ramp"),
    ],
    faqs: [
      { q: "My warning light is on. What happens next?", a: ["We read the fault codes and trace them to the cause, then give you a clear quote before any work starts."] },
      { q: "Do you work on all makes?", a: ["Yes, mechanical repairs and servicing are carried out on all makes."] },
    ],
    enquiry: "mechanical",
    formTitle: "Book a repair or diagnosis.",
    related: ["mot", "accident-repairs", "accident-claims"],
    serviceType: "Mechanical repair and vehicle diagnostics",
  },
  {
    id: "mot",
    icon: "mot",
    eyebrow: "MOT",
    h1: "MOT in Tottenham, North London",
    lede: "MOT testing with any fixes carried out in-house, so you are not passed between garages.",
    intro: [
      "Bring your car to our workshop at 1 Lansdowne Road, Tottenham, N17 for its MOT. If it needs work to pass, the repairs are done here, in the same workshop.",
    ],
    includedTitle: "With us",
    included: [
      "MOT testing",
      "Repairs to put right any faults the MOT finds",
      "Servicing and mechanical repairs in the same workshop",
    ],
    sections: [
      {
        id: "mot-rules",
        title: "MOT basics",
        body: [
          "In England, Scotland and Wales most cars need their first MOT three years after they were first registered, then one every year.",
          "You can have the MOT up to a month (minus a day) before your current certificate runs out and still keep the same renewal date for next year.",
          "Driving without a valid MOT can lead to a fine of up to £1,000. You can check when your MOT is due, and your car’s MOT history, free on GOV.UK.",
        ],
        links: [{ href: "https://www.gov.uk/check-mot-history", label: "Check MOT history on GOV.UK" }],
      },
    ],
    photos: [
      photo("skoda-mot", 382, 510, "MOT", "Skoda Octavia on the ramp for its MOT", "Blue Skoda Octavia on a workshop ramp for its MOT"),
    ],
    faqs: [
      { q: "What happens if my car fails?", a: ["We tell you what failed and quote for the repairs. The work is carried out in our own workshop, so you’re not passed between garages."] },
      { q: "When can I book my MOT?", a: ["Up to a month (minus a day) before your current MOT runs out, and you keep the same renewal date. Call us or send the form to book."] },
    ],
    enquiry: "mot",
    formTitle: "Book your MOT.",
    related: ["mechanical-repairs", "accident-repairs", "accident-claims"],
    serviceType: "MOT testing",
  },
  {
    id: "engineers-reports",
    icon: "reports",
    eyebrow: "Vehicle assessor",
    h1: "Professional engineer’s reports — £120",
    lede: "For garages and private customers: submit vehicle photographs and contact details and receive a professional Audatex engineer’s report within 24 hours for £120.",
    intro: [
      "An engineer’s report records a vehicle’s damage and sets out an itemised estimate for repairing it. We produce ours on Audatex, an estimating system widely used across the UK motor insurance and repair industry.",
      "We inspect vehicles at our workshop in Tottenham, N17, or on site: we come to you.",
    ],
    includedTitle: "We provide reports for",
    included: [
      "Body workshops and garages",
      "Private clients and individual drivers",
      "Insurance and accident claim cases",
      "On-site inspections",
    ],
    sections: [
      {
        id: "why",
        title: "Why garages and drivers use us",
        body: [],
        list: ["Fast, detailed reports", "Trusted by garages and body shops", "Accurate repair estimates", "Insurance-ready format"],
      },
    ],
    photos: [
      photo("audi-tt-damage", 680, 510, "Damage in", "Audi TT: side impact across both doors and the sill", "White Audi TT with side impact damage across both doors and the sill"),
      photo("bmw-m5-damage", 800, 600, "Damage in", "BMW M5: rear quarter and bumper impact", "White BMW M5 with a dented rear quarter and bumper"),
    ],
    faqs: [
      { q: "Can you inspect the vehicle where it is?", a: ["Yes. We carry out on-site inspections, or you can bring the vehicle to our workshop."] },
      { q: "Who are your reports for?", a: ["Body shops and garages, private clients and individual drivers, and insurance and accident claim cases."] },
    ],
    enquiry: "engineers-report",
    formTitle: "Request your engineer’s report.",
    related: ["accident-claims", "accident-repairs", "mechanical-repairs"],
    serviceType: "Vehicle damage assessment and engineer's reports",
  },
];

export const servicePage = (id: RouteId) => SERVICE_PAGES.find((p) => p.id === id);
