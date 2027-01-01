// What food safety bodies say about each additive. Every rating names its
// source, and anything we haven't checked is "unrated", never guessed.
// The rules are in docs/ADDITIVES.md. Tested in scripts/additives.test.ts.

import type { OFFProduct } from "@/types";
import { ADDITIVE_NAMES } from "./additiveNames";
import { additivesIn } from "./packIngredients";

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

// One short answer, such as "What studies found".
export interface Fact {
  title: string;
  text: string;
}

export interface Additive {
  code: string; // "E250"
  name: string;
  kind: string | null; // "Preservative"
  concern: Concern;
  facts: Fact[];
  sources: Source[];
}

interface Rating {
  codes: string[];
  concern: Exclude<Concern, "unrated">;
  what?: string; // when the plain line for its kind isn't enough
  facts: Fact[];
  sources: Source[];
}

// Everything here is written for a 15-year-old: short sentences, everyday
// words, and how sure scientists are. A test checks the reading level.
const study = (found: string, matters: string, sure: string): Fact[] => [
  { title: "What studies found", text: found },
  { title: "Why it matters", text: matters },
  { title: "How sure are scientists?", text: sure },
];

const PMC = "https://pmc.ncbi.nlm.nih.gov/articles/";
const EFSA = "European Food Safety Authority";
const PRESERVATIVES_STUDY: Source = {
  name: "2026 French study of preservatives",
  url: "https://cress-umr1153.fr/en/two-new-studies-suggest-a-link-between-the-consumption-of-preservatives-and-an-increased-risk-of-cancer-and-type-2-diabetes/",
};
const EMULSIFIERS_CANCER: Source = { name: "2024 French study of cancer", url: `${PMC}PMC10863884/` };
const EMULSIFIERS_HEART: Source = { name: "2023 French study of heart disease", url: `${PMC}PMC10480690/` };
const SWEETENERS_STUDY: Source = { name: "2022 French study of sweeteners", url: `${PMC}PMC8946744` };
const SWEETENERS_NHS: Source = {
  name: "NHS",
  url: "https://www.nhs.uk/live-well/eat-well/food-types/are-sweeteners-safe/",
};
const NITRITE_SOURCES: Source[] = [
  PRESERVATIVES_STUDY,
  {
    name: "Food Standards Agency review",
    url: "https://science.food.gov.uk/article/144676-safety-of-nitrates-and-nitrites-as-food-additives",
  },
  {
    name: "World Health Organization on processed meat",
    url: "https://www.iarc.who.int/wp-content/uploads/2018/07/pr240_E.pdf",
  },
];
const NITRITE_MATTERS =
  "Inside your body it can turn into chemicals that may cause cancer. The World Health Organization’s cancer experts say it probably causes cancer when that happens.";
const NITRITE_SURE =
  "They’re sure that eating a lot of processed meat can cause bowel cancer. They’re less sure how much of that is down to this additive. The risk from one meal is tiny. It builds up if you eat it often.";
const LAXATIVE =
  "Eating a lot of it can give you a bad stomach or send you running to the toilet. Packs must warn you when it makes up more than a tenth of the food.";

const RATINGS: Rating[] = [
  {
    codes: ["e249", "e250"],
    concern: "high",
    what: "It keeps ham, bacon and sausages pink and stops dangerous germs growing in them.",
    facts: study(
      "A study followed about 105,000 French adults for over 7 years. Men who ate the most sodium nitrite got prostate cancer about a third more often than those who ate the least.",
      NITRITE_MATTERS,
      NITRITE_SURE,
    ),
    sources: NITRITE_SOURCES,
  },
  {
    codes: ["e251", "e252"],
    concern: "high",
    what: "It stops germs growing in cured meat and some cheeses.",
    facts: study(
      "A study followed about 105,000 French adults for over 7 years. People who ate the most potassium nitrate got cancer about 13% more often than those who ate the least.",
      NITRITE_MATTERS,
      NITRITE_SURE,
    ),
    sources: NITRITE_SOURCES,
  },
  {
    codes: ["e171"],
    concern: "high",
    what: "A white powder that makes sweets, icing and sauces look brighter. It adds no taste or goodness.",
    facts: study(
      "In one test, some rats given it for 100 days had early changes in their gut. Later animal tests didn’t find the same thing.",
      "Tiny bits of it can build up in your body. European experts said they couldn’t rule out that it harms DNA, the instructions inside your cells. Damaged DNA can lead to cancer.",
      "They don’t agree. The EU banned it from food in 2022. UK experts looked at the same question and said harm is unlikely, so it’s still allowed in Great Britain.",
    ),
    sources: [
      {
        name: EFSA,
        url: "https://www.efsa.europa.eu/en/news/titanium-dioxide-e171-no-longer-considered-safe-when-used-food-additive",
      },
      {
        name: "UK Committee on Toxicity",
        url: "https://cot.food.gov.uk/COT%20Statement%20on%20the%20Safety%20of%20Titanium%20dioxide%20%28E171%29%20as%20a%20Food%20Additive%20-%20Lay%20Summary",
      },
    ],
  },
  {
    codes: ["e102", "e104", "e110", "e122", "e124", "e129"],
    concern: "high",
    what: "A man-made colour. It’s only there to make food look brighter.",
    facts: study(
      "A UK study gave 297 children juice with a mix of these colours and a preservative, and plain juice at other times. Some were more restless with the mix. Nobody knew which drink they had that day.",
      "Some children may find it harder to sit still or focus. UK packs must carry a warning: “May have an adverse effect on activity and attention in children”.",
      "Not very. The effect was small, and not every child had it. The colours were tested as a mix, so we can’t tell which one did it.",
    ),
    sources: [
      {
        name: "University of Southampton study",
        url: "https://www.southampton.ac.uk/news/2007/09/hyperactivity-in-children-and-food-additives.page",
      },
      { name: "What European experts said about it", url: "https://www.efsa.europa.eu/en/press/news/080314" },
      {
        name: "UK warning rules",
        url: "https://www.gov.uk/government/publications/food-additives/food-additives",
      },
    ],
  },
  {
    codes: ["e320"],
    concern: "high",
    what: "It stops fats and oils going off. It’s also called BHA.",
    facts: study(
      "Rats, mice and hamsters fed it got tumours in a part of the stomach that people don’t have. A Dutch study of people found no extra stomach cancer at the amounts they normally ate.",
      "A US government health body says it’s likely to cause cancer in people, because of what it did to animals.",
      "Not very. The worry comes from animals, and there isn’t enough research on people. European experts set a safe daily amount for it.",
    ),
    sources: [
      {
        name: "US National Toxicology Program",
        url: "https://ntp.niehs.nih.gov/ntp/roc/content/profiles/butylatedhydroxyanisole.pdf",
      },
      { name: EFSA, url: "https://efsa.europa.eu/en/efsajournal/pub/2392" },
    ],
  },
  {
    codes: ["e220", "e221", "e222", "e223", "e224", "e226", "e227", "e228"],
    concern: "some",
    what: "A sulphite. It stops dried fruit, wine and some meats going brown or going off.",
    facts: study(
      "In animal tests, large amounts slowed down signals in the nerves. A study of about 105,000 French adults also found 12% more cancer in people who ate the most sulphites.",
      "About 1 in 20 people with asthma react to sulphites, with wheezing or coughing. People who have a lot of them may also get more than is safe.",
      "They’re sure about the asthma. They’re less sure about the rest, because important research is missing. The French study shows a link, not proof.",
    ),
    sources: [
      { name: EFSA, url: "https://www.efsa.europa.eu/en/news/sulfites-safety-concern-high-consumers-data-lacking" },
      PRESERVATIVES_STUDY,
      {
        name: "Cleveland Clinic on sulphites and asthma",
        url: "https://my.clevelandclinic.org/health/diseases/11323-sulfite-sensitivity",
      },
    ],
  },
  {
    codes: ["e338", "e339", "e340", "e341", "e343", "e450", "e451", "e452"],
    concern: "some",
    what: "A phosphate. It helps meat hold water, cakes rise or cola taste sharp.",
    facts: study(
      "European experts added up all the phosphate people eat. Babies and children can go over the safe daily amount, even on a normal diet.",
      "Your body needs some phosphate. Too much for a long time can harm your kidneys. It matters most for people who already have kidney problems.",
      "Fairly sure that too much is bad for kidneys. One food won’t do it. It’s about everything you eat in a day.",
    ),
    sources: [{ name: EFSA, url: "https://efsa.europa.eu/en/press/news/190612" }],
  },
  {
    codes: ["e620", "e621", "e622", "e623", "e624", "e625"],
    concern: "some",
    what: "It makes savoury food taste stronger. The best known one is MSG.",
    facts: study(
      "Some people got headaches in tests that used large amounts. When MSG was eaten in food, tests didn’t clearly show headaches.",
      "People who eat a lot of soups, sauces and processed meat may go over the safe daily amount.",
      "Not very. European experts want less of it in some foods. Other scientists say it’s too early to blame MSG in food for headaches.",
    ),
    sources: [
      { name: EFSA, url: "https://www.efsa.europa.eu/en/press/news/170712" },
      { name: "Review of MSG and headaches", url: `${PMC}PMC4870486` },
    ],
  },
  {
    codes: ["e407", "e407a"],
    concern: "some",
    what: "It’s made from seaweed and makes food thick and creamy.",
    facts: study(
      "A study of 92,000 French adults found about 30% more breast cancer in those who ate the most. In a small test on 20 young men, it seemed to let more through the gut wall.",
      "The gut wall keeps unwanted things out of your blood. If it lets too much through, that could affect your health.",
      "Not very. These are early signs, not proof. European experts say key research is missing, so their safe daily amount is only a temporary one.",
    ),
    sources: [
      EMULSIFIERS_CANCER,
      { name: "Test on 20 young men", url: `${PMC}PMC11590543/` },
      { name: EFSA, url: `${PMC}PMC7009739` },
    ],
  },
  {
    codes: ["e210", "e211", "e212", "e213"],
    concern: "some",
    what: "It stops mould and germs growing, mostly in soft drinks and sauces.",
    facts: study(
      "A UK study gave 297 children juice with this kind of preservative and a mix of colours. Some were more restless than with plain juice. European experts found no sign that it causes cancer.",
      "Young children who often have flavoured drinks can go over the safe daily amount.",
      "Not very. The effect on children was small, and it was tested together with colours. It may not be the cause.",
    ),
    sources: [
      { name: EFSA, url: "https://efsa.europa.eu/en/efsajournal/pub/4433" },
      {
        name: "University of Southampton study",
        url: "https://www.southampton.ac.uk/news/2007/09/hyperactivity-in-children-and-food-additives.page",
      },
    ],
  },
  {
    codes: ["e481", "e482"],
    concern: "some",
    what: "It keeps bread soft and helps oil and water stay mixed.",
    facts: study(
      "Rats fed very large amounts gained less weight. We didn’t find any tests on people who ate it.",
      "European experts say children may go over the safe daily amount.",
      "Not very. The experts guessed high on how much people eat, so most may get less. They don’t think it causes cancer.",
    ),
    sources: [{ name: EFSA, url: "https://proe.info/files/docs/2602/EFSA_E481_E482.pdf" }],
  },
  {
    codes: ["e951", "e962"],
    concern: "some",
    what: "A sweetener used in place of sugar. It contains aspartame.",
    facts: study(
      "A study of about 103,000 French adults found 15% more cancer in those who had the most aspartame.",
      "The World Health Organization’s cancer experts say it might cause cancer. People with a rare illness called PKU must not have it, because their body can’t break it down.",
      "Not very. A second group of World Health Organization experts didn’t find the proof convincing. They say an adult would need more than 9 to 14 cans of diet drink a day to go over the safe amount.",
    ),
    sources: [
      {
        name: "World Health Organization",
        url: "https://www.who.int/news/item/14-07-2023-aspartame-hazard-and-risk-assessment-results-released",
      },
      SWEETENERS_STUDY,
    ],
  },
  {
    codes: ["e150c", "e150d"],
    concern: "some",
    what: "A brown colour used in cola and sauces.",
    facts: study(
      "Making it leaves tiny amounts of a chemical called 4-MEI. Mice given a lot of 4-MEI got more lung tumours.",
      "Because of the mice, the World Health Organization’s cancer experts say 4-MEI might cause cancer in people.",
      "Not very. The mice had far more than people do. Food experts in Europe and the US aren’t worried by the amounts in food.",
    ),
    sources: [
      {
        name: "US Food and Drug Administration",
        url: "https://www.fda.gov/food/food-additives-petitions/questions-answers-about-4-mei",
      },
      {
        name: "Hong Kong Centre for Food Safety",
        url: "https://www.cfs.gov.hk/english/programme/programme_rafs/programme_rafs_fa_01_07.html",
      },
    ],
  },
  {
    codes: ["e127"],
    concern: "some",
    what: "A man-made bright pink or red colour.",
    facts: study(
      "Male rats given a lot of it got cancer. Studies of people and of other animals didn’t find this.",
      "The US is taking it out of food because of a law about colours that cause cancer in animals.",
      "Not very for people. The US food regulator says it happened because of how male rats’ bodies work.",
    ),
    sources: [{ name: "US Food and Drug Administration", url: "https://www.fda.gov/industry/color-additives/fdc-red-no-3" }],
  },
  {
    codes: ["e967", "e968"],
    concern: "some",
    what: "A sweetener that gives your body less energy than sugar.",
    facts: study(
      "In US and European studies, people with the most of this sweetener in their blood had more heart attacks and strokes. In lab tests it made blood clot more easily.",
      `Blood clots can cause heart attacks and strokes. ${LAXATIVE}`,
      "Not very about the heart. Your body also makes some of it, so the food may not be to blame. They’re sure a lot of it can upset your stomach.",
    ),
    sources: [
      { name: "NIH on erythritol", url: "https://www.nih.gov/news-events/nih-research-matters/erythritol-cardiovascular-events" },
      { name: "NIH on xylitol", url: "https://www.nih.gov/news-events/nih-research-matters/xylitol-may-affect-cardiovascular-health" },
      SWEETENERS_NHS,
    ],
  },
  {
    codes: ["e420", "e421", "e953", "e965", "e966"],
    concern: "some",
    what: "A sweetener that gives your body less energy than sugar.",
    facts: study(
      "Your gut can’t take all of it in, so a lot at once can upset your stomach.",
      LAXATIVE,
      "Sure. It isn’t dangerous for most people, and a small amount is usually fine.",
    ),
    sources: [SWEETENERS_NHS],
  },
  {
    codes: ["e322"],
    concern: "low",
    facts: experts("European food safety experts found no safety worry for anyone over 1 year old."),
    sources: [{ name: EFSA, url: `${PMC}PMC7010002` }],
  },
  {
    codes: ["e471"],
    concern: "low",
    facts: [
      ...experts("European food safety experts found no safety worry at the amounts used. They asked for it to be made purer."),
      newer("A study of 92,000 French adults found 15% more cancer in those who ate the most."),
    ],
    sources: [{ name: EFSA, url: `${PMC}PMC7010209` }, EMULSIFIERS_CANCER],
  },
  ...reviewed(
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC7009143",
    ["e200", "e202"],
    "A study of about 105,000 French adults found 14% more cancer in those who ate the most of this kind of preservative.",
    PRESERVATIVES_STUDY,
  ),
  ...reviewed(
    "https://doi.org/10.2903/j.efsa.2014.3779",
    ["e282"],
    "A study of about 109,000 French adults found more type 2 diabetes in those who ate the most.",
    PRESERVATIVES_STUDY,
  ),
  ...reviewed(
    "https://efsa.europa.eu/en/efsajournal/pub/5047",
    ["e460", "e466"],
    "A study of about 95,000 French adults found slightly more heart disease in those who ate the most.",
    EMULSIFIERS_HEART,
  ),
  ...reviewed(
    "https://www.efsa.europa.eu/en/plain-language-summary/re-evaluation-acesulfame-k-e-950-food-additive",
    ["e950"],
    "A study of about 103,000 French adults found 13% more cancer in those who had the most.",
    SWEETENERS_STUDY,
  ),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7448088", [
    "e472a", "e472b", "e472c", "e472d", "e472e", "e472f",
  ]),
  ...reviewed("https://efsa.europa.eu/en/efsajournal/pub/4743", ["e476"]),
  ...reviewed("https://doi.org/10.2903/j.efsa.2014.3779", ["e280", "e281", "e283"]),
  ...reviewed("https://efsa.europa.eu/en/efsajournal/pub/4087", ["e300", "e301", "e302"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7010100/", ["e410"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7010168", ["e412"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7009887", ["e415"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7009714", ["e418"]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7010145", ["e440", "e440a", "e440b"]),
  ...reviewed("https://efsa.europa.eu/en/efsajournal/pub/5047", [
    "e461", "e462", "e463", "e464", "e465", "e468", "e469",
  ]),
  ...reviewed("https://pmc.ncbi.nlm.nih.gov/articles/PMC7009865/", [
    "e14xx", "e1404", "e1410", "e1412", "e1413", "e1414", "e1420", "e1422", "e1440", "e1442",
    "e1450", "e1451", "e1452",
  ]),
  ...reviewed("https://www.efsa.europa.eu/en/news/saccharin-safety-threshold-increased", ["e954"]),
  {
    codes: ["e955"],
    concern: "low",
    facts: experts("European food safety experts checked it in 2026 and found no safety worry in how it’s used now. They still want to know more about baking or frying with it at home."),
    sources: [{ name: "European Food Safety Authority", url: "https://doi.org/10.2903/j.efsa.2026.9854" }],
  },
  {
    codes: ["e952", "e957", "e959", "e960", "e960a", "e960c", "e961", "e969"],
    concern: "low",
    facts: experts("The NHS says all approved sweeteners are a safe swap for sugar."),
    sources: [SWEETENERS_NHS],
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
    facts: experts("Food law lets it be used in most foods without a set limit."),
    sources: [{
      name: "Food additives law, legislation.gov.uk",
      url: "https://www.legislation.gov.uk/eur/2008/1333/contents",
    }],
  },
];

function experts(text: string): Fact[] {
  return [{ title: "What safety experts say", text }];
}

// One research group's findings that safety experts haven't ruled on yet.
// They're told, but don't change the rating.
function newer(text: string): Fact {
  return {
    title: "What a newer study found",
    text: `${text} That’s a link, not proof. Other studies need to check it.`,
  };
}

function reviewed(url: string, codes: string[], newStudy?: string, newSource?: Source): Rating[] {
  return [
    {
      codes,
      concern: "low",
      facts: [
        ...experts("European food safety experts found no safety worry at the amounts people usually eat."),
        ...(newStudy ? [newer(newStudy)] : []),
      ],
      sources: [{ name: EFSA, url }, ...(newSource ? [newSource] : [])],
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

// What each kind does, in everyday words.
const KIND_DOES: Record<string, string> = {
  Colour: "It changes or adds colour.",
  Preservative: "It helps food last longer.",
  "Acidity regulator": "It controls how sharp or sour food is.",
  Antioxidant: "It stops food going off or brown in the air.",
  Emulsifier: "It helps oil and water stay mixed.",
  Thickener: "It makes food thicker.",
  "Sweetener or humectant": "It makes food sweet or keeps it moist.",
  "Raising agent or stabiliser": "It helps cakes rise or keeps food’s texture the same.",
  "Raising agent": "It puts bubbles in dough so it rises.",
  "Flavour enhancer": "It makes flavours taste stronger.",
  "Glazing agent": "It gives food a shiny coat.",
  Sweetener: "It makes food sweet in place of sugar.",
  "Modified starch": "It’s starch that’s been changed so it thickens food better.",
};

// "en:e322i" and "E 322" both become "e322". Null when it isn't an E number.
export function additiveCode(tag: string): string | null {
  const m = /^(?:en:)?e\s?-?(\d{3,4}|14xx)([a-h]?)(?:i{1,3}|iv|vi{0,3})?$/i.exec(tag.trim());
  return m ? `e${m[1]}${m[2]}`.toLowerCase() : null;
}

export function additive(code: string): Additive {
  const rating = BY_CODE.get(code);
  const n = code === "e14xx" ? 1400 : parseInt(code.slice(1), 10);
  const kind = KINDS.find(([from, to]) => n >= from && n <= to)?.[2] ?? null;
  const what = rating?.what ?? (kind ? KIND_DOES[kind] : null);
  return {
    code: code === "e14xx" ? "E1400s" : `E${code.slice(1)}`,
    name: code === "e14xx" ? "Modified starch" : (ADDITIVE_NAMES[code] ?? `E${code.slice(1)}`),
    kind,
    concern: rating?.concern ?? "unrated",
    facts: [
      ...(what ? [{ title: "What it is", text: what }] : []),
      ...(rating?.facts ?? experts("We haven’t checked this one yet.")),
    ],
    sources: rating?.sources ?? [],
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

// Everything in a product. Open Food Facts misses some that the ingredients
// name. Chalk and vitamin C are left to its tags, because flour and juice have
// them added as nutrients.
export function productAdditives(product: OFFProduct): Additive[] {
  const named = additivesIn(product.ingredients_text ?? "").filter((e) => e !== "e170" && e !== "e300");
  return additivesFor([...(product.additives_tags ?? []), ...named]);
}
