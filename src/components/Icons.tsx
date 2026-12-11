/** Line icons for the service strip, drawn on a 48px grid in the current colour. */
const P = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const ICONS: Record<string, React.ReactNode> = {
  claims: (<svg viewBox="0 0 48 48" {...P}><path d="M4 32v-6l4-7h12l4 7v6z" /><circle cx="10" cy="33" r="3" /><circle cx="20" cy="33" r="3" /><path d="M44 32v-6l-4-7H28l-2 4" /><circle cx="38" cy="33" r="3" /><path d="M24 8v5M18 10l3 4M30 10l-3 4" /></svg>),
  bodywork: (<svg viewBox="0 0 48 48" {...P}><rect x="8" y="10" width="20" height="9" rx="2" /><path d="M14 19v8h8l2 13h-8M28 13h5" /><path d="M38 9l2-2M38 14h4M38 19l2 2" /></svg>),
  mechanical: (<svg viewBox="0 0 48 48" {...P}><path d="M30 8a8 8 0 0 0-8 11L9 32a4 4 0 0 0 6 6l13-13a8 8 0 0 0 11-8l-5 5-5-1-1-5z" /></svg>),
  mot: (<svg viewBox="0 0 48 48" {...P}><rect x="11" y="9" width="26" height="33" rx="3" /><path d="M19 6h10v6H19zM17 27l5 5 9-10" /></svg>),
  diagnostics: (<svg viewBox="0 0 48 48" {...P}><rect x="5" y="9" width="38" height="25" rx="2" /><path d="M18 41h12M24 34v7M10 23h7l3-6 5 11 3-5h9" /></svg>),
  recovery: (<svg viewBox="0 0 48 48" {...P}><path d="M4 34V20h18v14M22 24h9l6 6v4H22" /><circle cx="11" cy="35" r="3" /><circle cx="31" cy="35" r="3" /><path d="M4 20l10-10h6M37 30l7-12" /></svg>),
  reports: (<svg viewBox="0 0 48 48" {...P}><path d="M12 6h17l9 9v27H12z" /><path d="M29 6v9h9M18 24h14M18 30h14M18 36h8" /></svg>),
};
