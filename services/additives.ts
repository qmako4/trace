// What food safety bodies say about each additive. Every rating names its
// source, and anything we haven't checked is "unrated", never guessed.
// The rules are in docs/ADDITIVES.md. Tested in scripts/additives.test.ts.

import { ADDITIVE_NAMES } from "./additiveNames";

// high    a safety body says it isn't safe or probably causes cancer, or UK law
//         makes packs carry a health warning
// some    a safety body says some people may get too much, or has open questions
// low     reviewed with no safety concern, or UK law sets no fixed maximum
// unrated we haven't checked it yet
export type Concern = "high" | "some" | "low" | "unrated";

export interface Source {
  name: string;
  url: string;
}

export interface Additive {
  code: string; // "E250"
  name: string;
  kind: string | null; // "Preservative"
  concern: Concern;
  why: string;
  source: Source | null;
}

interface Rating {
  codes: string[];
  concern: Exclude<Concern, "unrated">;
  why: string;
  source: Source;
}

const RATINGS: Rating[] = [
  {
    codes: ["e249", "e250", "e251", "e252"],
    concern: "high",
    why: "The World Health Organization’s cancer agency says nitrites and nitrates in food probably cause cancer when they turn into nitrosamines in the body. A UK review calls the evidence on cancer inconclusive.",
    source: {
      name: "Food Standards Agency review",
      url: "https://science.food.gov.uk/article/144676-safety-of-nitrates-and-nitrites-as-food-additives",
    },
  },
  {
    codes: ["e171"],
    concern: "high",
    why: "The EU banned it from food in 2022 because it couldn’t rule out damage to DNA. It’s still allowed in Great Britain, where the UK’s own experts say a risk to health is unlikely.",
    source: {
      name: "UK Committee on Toxicity",
      url: "https://cot.food.gov.uk/COT%20Statement%20on%20the%20Safety%20of%20Titanium%20dioxide%20%28E171%29%20as%20a%20Food%20Additive%20-%20Lay%20Summary",
    },
  },
  {
    codes: ["e102", "e104", "e110", "e122", "e124", "e129"],
    concern: "high",
    why: "UK packs must warn that this colour “may have an adverse effect on activity and attention in children”.",
    source: {
      name: "GOV.UK food additives guide",
      url: "https://www.gov.uk/government/publications/food-additives/food-additives",
    },
  },
  {
    codes: ["e320"],
    concern: "high",
    why: "The US National Toxicology Program lists it as “reasonably anticipated to be a human carcinogen”, based on animal studies.",
    source: {
      name: "US National Toxicology Program",
      url: "https://ntp.niehs.nih.gov/ntp/roc/content/profiles/butylatedhydroxyanisole.pdf",
    },
  },
  {
    codes: ["e220", "e221", "e222", "e223", "e224", "e226", "e227", "e228"],
    concern: "some",
    why: "The EU’s food safety body says sulphites could be a safety concern for people who eat and drink a lot of them, and that data is missing.",
    source: {
      name: "European Food Safety Authority",
      url: "https://www.efsa.europa.eu/en/news/sulfites-safety-concern-high-consumers-data-lacking",
    },
  },
  {
    codes: ["e338", "e339", "e340", "e341", "e343", "e450", "e451", "e452"],
    concern: "some",
    why: "The EU’s food safety body says babies and children with average diets may get more phosphate than its safe daily amount, counting all food.",
    source: { name: "European Food Safety Authority", url: "https://efsa.europa.eu/en/press/news/190612" },
  },
  {
    codes: ["e620", "e621", "e622", "e623", "e624", "e625"],
    concern: "some",
    why: "The EU’s food safety body says people who eat a lot of foods with glutamates may go over its safe daily amount. High amounts have been linked to headaches.",
    source: {
      name: "European Food Safety Authority",
      url: "https://www.efsa.europa.eu/en/press/news/170712",
    },
  },
  {
    codes: ["e407", "e407a"],
    concern: "some",
    why: "The EU’s food safety body made its safe daily amount temporary because key data is missing. It says some people may go over that amount.",
    source: {
      name: "European Food Safety Authority",
      url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7009739",
    },
  },
  {
    codes: ["e210", "e211", "e212", "e213"],
    concern: "some",
    why: "The EU’s food safety body says young children who often have flavoured drinks with it may go over the safe daily amount. It found no sign that it causes cancer.",
    source: { name: "European Food Safety Authority", url: "https://efsa.europa.eu/en/efsajournal/pub/4433" },
  },
  {
    codes: ["e481", "e482"],
    concern: "some",
    why: "The EU’s food safety body says children may go over the safe daily amount. Its estimate assumes the most allowed is always used.",
    source: {
      name: "European Food Safety Authority",
      url: "https://proe.info/files/docs/2602/EFSA_E481_E482.pdf",
    },
  },
  {
    codes: ["e951", "e962"],
    concern: "some",
    why: "The World Health Organization’s cancer agency calls aspartame “possibly carcinogenic”, on limited evidence. Its food additives experts kept the safe daily amount the same. People with phenylketonuria (PKU) must avoid it.",
    source: {
      name: "World Health Organization",
      url: "https://www.who.int/news/item/14-07-2023-aspartame-hazard-and-risk-assessment-results-released",
    },
  },
  {
    codes: ["e150c", "e150d"],
    concern: "some",
    why: "It can contain traces of 4-MEI, which the World Health Organization’s cancer agency calls “possibly carcinogenic”, based on animal studies. The EU’s food safety body says the amounts in food aren’t a concern.",
    source: {
      name: "Hong Kong Centre for Food Safety",
      url: "https://www.cfs.gov.hk/english/programme/programme_rafs/programme_rafs_fa_01_07.html",
    },
  },
  {
    codes: ["e127"],
    concern: "some",
    why: "The US is removing it from food because high doses caused cancer in male rats. The US regulator says there’s no evidence it causes cancer in people.",
    source: {
      name: "US Food and Drug Administration",
      url: "https://www.fda.gov/industry/color-additives/fdc-red-no-3",
    },
  },
  {
    codes: ["e420", "e421", "e953", "e965", "e966", "e967", "e968"],
    concern: "some",
    why: "It can have a laxative effect if you eat a lot. Packs must say so when it makes up more than 10% of the food.",
    source: {
      name: "NHS",
      url: "https://www.nhs.uk/live-well/eat-well/food-types/are-sweeteners-safe/",
    },
  },
  {
    codes: ["e322"],
    concern: "low",
    why: "Reviewed by the EU’s food safety body, which found no safety concern for anyone over 1 year old.",
    source: { name: "European Food Safety Authority", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7010002" },
  },
  {
    codes: ["e471"],
    concern: "low",
    why: "Reviewed by the EU’s food safety body, which found no safety concern at the levels used. It asked for tighter limits on impurities.",
    source: { name: "European Food Safety Authority", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7010209" },
  },
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7448088", [
    "e472a", "e472b", "e472c", "e472d", "e472e", "e472f",
  ]),
  ...reviewed("https://efsa.europa.eu/en/efsajournal/pub/4743", ["e476"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7009143", ["e200", "e202"]),
  ...reviewed("https://doi.org/10.2903/j.efsa.2014.3779", ["e280", "e281", "e282", "e283"]),
  ...reviewed("https://efsa.europa.eu/en/efsajournal/pub/4087", ["e300", "e301", "e302"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7010100/", ["e410"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7010168", ["e412"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7009887", ["e415"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7009714", ["e418"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7010145", ["e440", "e440a", "e440b"]),
  ...reviewed("https://efsa.europa.eu/en/efsajournal/pub/5047", [
    "e460", "e461", "e462", "e463", "e464", "e465", "e466", "e468", "e469",
  ]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7009865/", [
    "e14xx", "e1404", "e1410", "e1412", "e1413", "e1414", "e1420", "e1422", "e1440", "e1442",
    "e1450", "e1451", "e1452",
  ]),
  ...reviewed(
    "https://www.efsa.europa.eu/en/plain-language-summary/re-evaluation-acesulfame-k-e-950-food-additive",
    ["e950"],
  ),
  ...reviewed("https://www.efsa.europa.eu/en/news/saccharin-safety-threshold-increased", ["e954"]),
  {
    codes: ["e955"],
    concern: "low",
    why: "Reviewed by the EU’s food safety body in 2026, which found no safety concern in current uses. It has open questions about baking or frying with it at home.",
    source: { name: "European Food Safety Authority", url: "https://doi.org/10.2903/j.efsa.2026.9854" },
  },
  {
    codes: ["e952", "e957", "e959", "e960", "e960a", "e960c", "e961", "e969"],
    concern: "low",
    why: "The NHS says all approved sweeteners are a safe alternative to sugar.",
    source: {
      name: "NHS",
      url: "https://www.nhs.uk/live-well/eat-well/food-types/are-sweeteners-safe/",
    },
  },
  {
    codes: [
      "e101", "e160a", "e160c", "e162", "e170", "e260", "e261", "e262", "e263", "e270", "e290",
      "e296", "e304", "e306", "e307", "e308", "e309", "e325", "e326", "e327", "e330", "e331",
      "e332", "e333", "e334", "e335", "e336", "e337", "e350", "e351", "e352", "e354", "e380",
      "e400", "e401", "e402", "e403", "e404", "e406", "e413", "e414", "e417", "e422", "e500",
      "e501", "e503", "e504", "e507", "e508", "e509", "e511", "e514", "e515", "e516", "e524",
      "e525", "e526", "e527", "e528", "e529", "e530", "e570", "e574", "e575", "e576", "e577",
      "e578", "e640", "e938", "e939", "e941", "e942", "e948", "e949", "e1103", "e1200",
    ],
    concern: "low",
    why: "Food law lets it be used without a fixed maximum in most foods.",
    source: {
      name: "Food additives law, legislation.gov.uk",
      url: "https://www.legislation.gov.uk/eur/2008/1333/contents",
    },
  },
];

function reviewed(url: string, codes: string[]): Rating[] {
  return [
    {
      codes,
      concern: "low",
      why: "Reviewed by the EU’s food safety body, which found no safety concern at the levels people usually eat.",
      source: { name: "European Food Safety Authority", url },
    },
  ];
}

const BY_CODE = new Map(RATINGS.flatMap((r) => r.codes.map((c) => [c, r] as const)));

const KINDS: Array<[from: number, to: number, kind: string]> = [
  [100, 199, "Colour"],
  [200, 259, "Preservative"],
  [260, 279, "Acidity regulator"],
  [280, 289, "Preservative"],
  [296, 297, "Acidity regulator"],
  [300, 321, "Antioxidant"],
  [322, 322, "Emulsifier"],
  [325, 341, "Acidity regulator"],
  [400, 418, "Thickener"],
  [420, 422, "Sweetener or humectant"],
  [432, 436, "Emulsifier"],
  [440, 440, "Thickener"],
  [450, 452, "Raising agent or stabiliser"],
  [460, 469, "Thickener"],
  [470, 495, "Emulsifier"],
  [500, 504, "Raising agent"],
  [620, 640, "Flavour enhancer"],
  [901, 905, "Glazing agent"],
  [950, 969, "Sweetener"],
  [1400, 1452, "Modified starch"],
];

// "en:e322i" and "E 322" both become "e322". Null when it isn't an E number.
export function additiveCode(tag: string): string | null {
  const m = /^(?:en:)?e\s?-?(\d{3,4}|14xx)([a-h]?)(?:i{1,3}|iv|vi{0,3})?$/i.exec(tag.trim());
  return m ? `e${m[1]}${m[2]}`.toLowerCase() : null;
}

export function additive(code: string): Additive {
  const rating = BY_CODE.get(code);
  const n = code === "e14xx" ? 1400 : parseInt(code.slice(1), 10);
  return {
    code: code === "e14xx" ? "E1400s" : `E${code.slice(1)}`,
    name: code === "e14xx" ? "Modified starch" : (ADDITIVE_NAMES[code] ?? `E${code.slice(1)}`),
    kind: KINDS.find(([from, to]) => n >= from && n <= to)?.[2] ?? null,
    concern: rating?.concern ?? "unrated",
    why: rating?.why ?? "We haven’t checked what safety bodies say about this one yet.",
    source: rating?.source ?? null,
  };
}

const ORDER: Concern[] = ["high", "some", "unrated", "low"];

export function worstConcern(list: Additive[]): Concern | null {
  return ORDER.find((c) => list.some((a) => a.concern === c)) ?? null;
}

// Worst first. Open Food Facts lists a family next to its members
// (e472 and e472e), so the family is dropped when a member is there.
export function additivesFor(tags: string[]): Additive[] {
  const codes = [...new Set(tags.map(additiveCode))].filter(
    // Food law counts gelatine as a food, whatever number a database gives it.
    (c): c is string => c !== null && c !== "e428" && c !== "e441",
  );
  return codes
    .filter((c) => /[a-h]$/.test(c) || !codes.some((d) => d !== c && /[a-h]$/.test(d) && d.slice(0, -1) === c))
    .map(additive)
    .sort((a, b) => ORDER.indexOf(a.concern) - ORDER.indexOf(b.concern));
}
