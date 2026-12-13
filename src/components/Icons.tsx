/**
 * Service icons: one consistent line set on a 24px grid, drawn in the current colour.
 * Line weight comes from CSS (--icon-stroke), so small and large uses stay balanced.
 * Shapes for wrench, clipboard, file, truck and spray can are adapted from Lucide
 * (https://lucide.dev, ISC licence); the crash car is drawn to match.
 */
const P = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", focusable: "false" } as const;
const Svg = ({ children }: { children: React.ReactNode }) => <svg viewBox="0 0 24 24" {...P}>{children}</svg>;

export const ICONS: Record<string, React.ReactNode> = {
  // Car with an impact mark at the front.
  claims: (<Svg><path d="M19 18h1.5a1 1 0 0 0 1-1v-3c0-.9-.6-1.6-1.4-1.8l-3.1-.7-2.4-2.6a2 2 0 0 0-1.5-.7H6.4a2 2 0 0 0-1.7 1L3 12.3a2 2 0 0 0-.5 1.3V17a1 1 0 0 0 1 1H5" /><circle cx="7.5" cy="18" r="2" /><circle cx="16.5" cy="18" r="2" /><path d="M9.5 18h5" /><path d="M19 3v2.5M22 5.5l-2 1.5M16 5.5l2 1.5" /></Svg>),
  // Spray can: paint and bodywork.
  bodywork: (<Svg><path d="M3 3h.01M7 5h.01M11 7h.01M3 7h.01M7 9h.01M3 11h.01" /><rect x="15" y="5" width="4" height="4" rx=".5" /><path d="m19 9 2 2v10a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V11l2-2" /><path d="m13 14 8-2M13 19l8-2" /></Svg>),
  mechanical: (<Svg><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></Svg>),
  mot: (<Svg><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></Svg>),
  // Screen with a live trace: fault diagnosis.
  diagnostics: (<Svg><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /><path d="M6 10h2.5L10 7l2.5 6 1.5-3H18" /></Svg>),
  recovery: (<Svg><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" /><path d="M15 18H9" /><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14" /><circle cx="17" cy="18" r="2" /><circle cx="7" cy="18" r="2" /></Svg>),
  reports: (<Svg><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M16 13H8M16 17H8M10 9H8" /></Svg>),
};
