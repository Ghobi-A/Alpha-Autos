// Server-side claim delivery. Never expose the Resend key or log customer details.
import { createHash } from "node:crypto";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({success:false});
  const origin = req.headers.origin;
  if (origin && origin !== "https://alphasautos.co.uk" && origin !== "https://www.alphasautos.co.uk") return res.status(403).json({success:false});
  const json = (req.headers["content-type"] || "").includes("application/json");
  const fail = (status) => json ? res.status(status).json({success:false}) : res.status(status).send("Your enquiry could not be sent. Please return to the form or call 020 3051 7633.");
  let b = req.body;
  if (typeof b === "string") { if (b.length > 16000) return fail(413); try { b = json ? JSON.parse(b) : Object.fromEntries(new URLSearchParams(b)); } catch { return fail(400); } }
  if (!b || typeof b !== "object" || Array.isArray(b) || JSON.stringify(b).length > 16000 || b._honey) return fail(400);
  const fields = [["Full name","full_name",80],["Contact number","phone",20],["Email address","email",254],["Vehicle registration","car_reg",14],["Enquiry type","enquiry_type",80],["Accident date","accident_date",10],["Location of incident","location",120],["Third party registration","third_party_reg",14],["Message","notes",1000],["Reference","reference",40]];
  const values = Object.fromEntries(fields.map(([label,key,max]) => [label, String(b[label] ?? b[key] ?? "").replace(/\r/g,"").trim().slice(0,max)]));
  if (!/\p{L}/u.test(values["Full name"]) || !/^\+?[\d\s()-]{9,20}$/.test(values["Contact number"]) || !/^[A-Z0-9 ]{2,14}$/i.test(values["Vehicle registration"])) return fail(400);
  const email = values["Email address"];
  if (email && email !== "Not given" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(400);
  if (!process.env.RESEND_API_KEY) { console.error("Claim delivery: missing Resend configuration"); return fail(503); }
  try {
    // Use the exact, ordered mail fields. Identical retries share a provider
    // response, edits or an explicitly new reference create a new request.
    const digest = createHash("sha256").update(JSON.stringify(values)).digest("hex");
    const response = await fetch("https://api.resend.com/emails", {
      method:"POST", headers:{"Idempotency-Key":"claim/"+digest,"Authorization":"Bearer "+process.env.RESEND_API_KEY,"Content-Type":"application/json"},
      body:JSON.stringify({from:"Alphas Auto <enquiries@alphasautos.co.uk>",to:["Alphasauto1@gmail.com"],subject:"New website enquiry",text:Object.entries(values).map(([k,v])=>k+": "+v).join("\n"),...(email && email !== "Not given" ? {reply_to:email}: {})}),
      signal:AbortSignal.timeout(10000)
    });
    const result = await response.json();
    if (!response.ok || !result.id) { console.error("Claim delivery: Resend rejected request",response.status); return fail(502); }
    return json ? res.status(200).json({success:true}) : res.redirect(303,"/thanks/");
  } catch { console.error("Claim delivery: provider unavailable"); return fail(502); }
}
