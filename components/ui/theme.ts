// Colours and type for the approved Trace design. Contrast of every
// text/background pair used in the app is at least 4.5:1.

export const C = {
  text: "#1c1c1e",
  muted: "#6b6b70",
  line: "#ececee",
  fill: "#f4f4f5",
  white: "#ffffff",
  accent: "#72c54b",
  accentText: "#143d0c",
  danger: "#c4321f",
  deep: "#14321f",
  deepTrack: "rgba(255,255,255,0.18)",
  deepFill: "#a6e07c",
  sand: "#eeeae3",
  mist: "#e4eaed",
} as const;

export const FONT = {
  400: "Manrope_400Regular",
  500: "Manrope_500Medium",
  600: "Manrope_600SemiBold",
  700: "Manrope_700Bold",
  800: "Manrope_800ExtraBold",
} as const;

export const GUTTER = 24;
export const TAB_BAR_HEIGHT = 62;

export interface ScoreLevel {
  word: "Low" | "OK" | "Good" | "Great";
  from: number;
  color: string;
  on: string;
}

// Words for the existing 0-100 Trace score.
export const SCORE_LEVELS: ScoreLevel[] = [
  { word: "Low", from: 0, color: "#c84a17", on: "#ffffff" },
  { word: "OK", from: 40, color: "#f2b632", on: "#1c1c1e" },
  { word: "Good", from: 60, color: "#8ed36b", on: "#143d0c" },
  { word: "Great", from: 80, color: "#27801a", on: "#ffffff" },
];

export function scoreLevel(score: number): ScoreLevel {
  return [...SCORE_LEVELS].reverse().find((l) => score >= l.from) ?? SCORE_LEVELS[0];
}
