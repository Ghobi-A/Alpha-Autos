/*
 * Questions customers actually ask. Answers use only what the business already states
 * on the site, plus general UK facts (GOV.UK). No prices, timescales or guarantees.
 */
import { BUSINESS } from "../lib/business";

export type Faq = { q: string; a: string[] };

const office = BUSINESS.phones[0].display;

export const AFTER_ACCIDENT: Faq = {
  q: "What should I do straight after a car accident?",
  a: [
    "Stop somewhere safe, check whether anyone is hurt and call 999 if they are. Swap names, addresses and vehicle registrations with the other driver, and insurance details if you can. Take photos of the vehicles, the damage and the scene.",
    "If anyone was injured, or you couldn’t exchange details at the scene, the law requires you to report the accident to the police as soon as possible and within 24 hours.",
    `Then call us on ${office} or send the form, and we’ll take it from there.`,
  ],
};

export const HOME_FAQS: Faq[] = [
  AFTER_ACCIDENT,
  {
    q: "What do I need to start a claim?",
    a: ["Your name and phone number, your vehicle registration, when and where the accident happened, and the other vehicle’s registration if you have it. Photos of the damage and the other driver’s details help, but you can send those later: we’ll tell you exactly what we need."],
  },
  {
    q: "Do you deal with the insurers for me?",
    a: ["Yes. Insurer liaison is part of our accident claim management. We deal with the insurers, the assessors and the paperwork, and keep you updated while your car is with us."],
  },
  {
    q: "Can I have a replacement car while mine is repaired?",
    a: ["Replacement vehicles are available as part of an accident claim. We’ll confirm what’s available for your claim when we talk it through with you."],
  },
  {
    q: "Can you recover my car if it can’t be driven?",
    a: [`Yes. We arrange vehicle recovery as part of your claim. Call ${office} and tell us where the car is.`],
  },
  {
    q: "What is an Audatex engineer’s report?",
    a: ["An engineer’s report records a vehicle’s damage and sets out an itemised estimate for repairing it. We produce ours on Audatex, an estimating system widely used across the UK motor insurance and repair industry. We can inspect at our workshop or come to you."],
  },
  {
    q: "Do you do MOTs and repairs in the same place?",
    a: ["Yes. If your car needs work to pass, the repairs are carried out in our own workshop, so you’re not passed between garages."],
  },
  {
    q: "Where are you?",
    a: [`Our workshop is at ${BUSINESS.trading.street}, Tottenham, ${BUSINESS.trading.locality} ${BUSINESS.trading.postcode}, and we also have a storage facility at ${BUSINESS.storage.street}, ${BUSINESS.storage.postcode}.`],
  },
];
