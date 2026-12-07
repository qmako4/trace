// Feature switches for the first App Store release.
//
// Each feature that is off here is hidden from navigation because it is
// not ready to show to the public yet. Turn one on only once its gap is
// closed.

export const FEATURES = {
  // Off: the UK supplier grades, scores and contaminant figures in
  // data/uk-water-companies.json can't be traced to published DWI
  // figures, the district map sends Greater Manchester to the wrong
  // company, and every UK result says "safe to drink" without a source.
  waterQuality: false,
  // Off: the photo analysis asks a model for health "concerns" and
  // sourcing guesses and shows them as findings, and the Edge Function
  // has no per-user limit, so anyone with the app key can spend credit.
  photoScan: false,
} as const;
