/** Business facts in one place, so the header, form and footer never disagree. */
export const BUSINESS = {
  name: "Alphas Auto Ltd",
  email: "Alphasauto1@gmail.com",
  phones: [
    { label: "Office", display: "020 3051 7633", href: "tel:+442030517633" },
    { label: "Mobile", display: "0773 994 3783", href: "tel:+447739943783" },
  ],
  trading: { label: "Trading address", lines: ["1 Lansdowne Road", "London N17 0LL"], map: "https://maps.google.com/?q=1+Lansdowne+Road+London+N17+0LL" },
  storage: { label: "Storage facility", lines: ["345 White Hart Lane", "London N17 7JP"], map: "https://maps.google.com/?q=345+White+Hart+Lane+London+N17+7JP" },
  rating: { score: "5.0", count: 10, quote: "Work was carried out to a very good standard." },
};

/** Where the claim form posts. FormSubmit forwards the JSON to the business inbox;
 *  the first submission sends a one-time activation email to that inbox. */
export const FORM_ENDPOINT = `https://formsubmit.co/ajax/${BUSINESS.email}`;

export const SERVICES = [
  { id: "claims", title: "Accident claim management", text: "We take the claim from first call to keys back: insurer liaison, assessment, repair and a replacement vehicle while yours is off the road." },
  { id: "bodywork", title: "Bodywork & paint", text: "Panel repair, dent removal and full respray in a dedicated booth, colour-matched and finished to a factory standard." },
  { id: "mechanical", title: "Mechanical repairs", text: "Brakes, suspension, clutches, servicing and post-accident mechanical work, on all makes." },
  { id: "mot", title: "MOT", text: "MOT testing with any fixes carried out in-house, so you are not passed between garages." },
  { id: "diagnostics", title: "Vehicle diagnostics", text: "Fault codes read and traced to the cause, with a clear quote before any work starts." },
  { id: "recovery", title: "Recovery & replacement cars", text: "Vehicle recovery and replacement vehicles arranged as part of your claim." },
];
