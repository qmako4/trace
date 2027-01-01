// Pure helpers for the camera test, tested in scripts/cameraTest.test.ts.

import { cleanPackText } from "./packIngredients";

export const PACK_KINDS = ["Box", "Film", "Can", "Bottle"] as const;
export type PackKind = (typeof PACK_KINDS)[number];

export const READERS = {
  mlkit: "Google ML Kit",
  accurate: "Apple, accurate",
  fast: "Apple, fast",
} as const;
export type Reader = keyof typeof READERS;

export interface Reading {
  reader: Reader;
  ms: number;
  text: string;
  error?: string;
}

export interface PackResult {
  id: string;
  kind: PackKind;
  zoom: number;
  // Time from tapping the button to a list that stopped changing. Null if it never did.
  liveMs: number | null;
  liveText: string;
  readings: Reading[];
}

// Part of the camera picture inside the on-screen frame, as fractions.
export const REGION = { left: 0.05, top: 0.25, width: 0.9, height: 0.45 };

const AFTER_LIST =
  /\b(?:allergy advice|for allergens|may contain|nutrition|typical values|storage|store in|best before|produced in|packed in)\b[\s\S]*$/i;

// Every name in the list, including the ones inside brackets.
export function ingredientNames(raw: string): string[] {
  const names = cleanPackText(raw)
    .replace(AFTER_LIST, "")
    .replace(/\d+(?:[.,]\d+)?\s*%/g, " ")
    .split(/[,;:()[\]{}.•]/)
    .map((n) => n.replace(/\s+/g, " ").trim().toLowerCase())
    .filter((n) => /[a-z]{3}/.test(n));
  return [...new Set(names)];
}

function agree(a: string[], b: string[]): boolean {
  const shared = a.filter((n) => b.includes(n)).length;
  return shared / (a.length + b.length - shared) >= 0.8;
}

const MIN_NAMES = 3;
const SAME_TEXT_MS = 600;

// Watches live readings and says when the list has settled: two different
// readings that mostly agree, or the same reading held for a moment.
export function settleWatcher(): (text: string, now: number) => boolean {
  let text = "";
  let names: string[] = [];
  let since = 0;
  return (next, now) => {
    if (next === text) return names.length >= MIN_NAMES && now - since >= SAME_TEXT_MS;
    const nextNames = ingredientNames(next);
    const settled =
      nextNames.length >= MIN_NAMES && names.length >= MIN_NAMES && agree(names, nextNames);
    text = next;
    names = nextNames;
    since = now;
    return settled;
  };
}

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// One file holding every photo and reading, so they can be checked side by side.
export function buildReport(
  packs: PackResult[],
  phone: string,
  photoBase64: (id: string) => string | null,
): string {
  const sections = packs.map((p, i) => {
    const photo = photoBase64(p.id);
    const readings = p.readings
      .map(
        (r) =>
          `<h3>${READERS[r.reader]}: ${r.ms} ms</h3><pre>${escape(r.error ?? r.text)}</pre>`,
      )
      .join("");
    const live = p.liveMs === null ? "never settled" : `settled in ${p.liveMs} ms`;
    return `<section><h2>Pack ${i + 1}: ${p.kind}, ${p.zoom}x zoom</h2>${
      photo ? `<img src="data:image/jpeg;base64,${photo}">` : "<p>No photo</p>"
    }<h3>Live, Google ML Kit: ${live}</h3><pre>${escape(p.liveText)}</pre>${readings}</section>`;
  });
  return `<!doctype html><meta charset="utf-8"><title>Trace camera test</title><style>body{font:16px sans-serif;max-width:900px;margin:auto;padding:16px}img{max-width:100%}pre{white-space:pre-wrap;background:#f4f4f5;padding:12px}</style><h1>Trace camera test</h1><p>${escape(phone)}, ${packs.length} packs</p>${sections.join("")}`;
}
