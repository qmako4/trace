// Turns ingredients a person scanned or typed from the pack into the fields
// the score needs, for products Open Food Facts has no list for. Pure
// functions, tested in scripts/packIngredients.test.ts.
//
// The processing group follows the ingredient rules Open Food Facts
// publishes at https://world.openfoodfacts.org/nova. It is our estimate:
// their full method also reads product categories.

import type { OFFProduct } from "@/types";

// Additives UK packs often name without an E number.
const NAMED_ADDITIVES: Array<[RegExp, string]> = [
  [/\blecithins?\b/i, "e322"],
  [/\b(?:mono-?\s*(?:and|&)\s*di-?\s*glycerides|mono-?\s*(?:and|&)\s*di-?\s*acyl ?glycerols)(?: of fatty acids)?(?! esters)\b/i, "e471"],
  [/\bcitric acid\b/i, "e330"],
  [/\blactic acid\b/i, "e270"],
  [/\bmalic acid\b/i, "e296"],
  [/\bacetic acid\b/i, "e260"],
  [/\bphosphoric acid\b/i, "e338"],
  [/\b(?:ascorbic acid|vitamin c)\b/i, "e300"],
  [/\bsodium ascorbate\b/i, "e301"],
  [/\bsodium citrates?\b/i, "e331"],
  [/\b(?:sodium (?:bi|hydrogen )?carbonates?|bicarbonate of soda|baking soda)\b/i, "e500"],
  [/\bpotassium (?:bi|hydrogen )?carbonates?\b/i, "e501"],
  [/\bammonium (?:bi|hydrogen )?carbonates?\b/i, "e503"],
  [/\bdi(?:sodium )?phosphates?\b/i, "e450"],
  [/\bcalcium phosphates?\b/i, "e341"],
  [/\bpotassium sorbate\b/i, "e202"],
  [/\bsorbic acid\b/i, "e200"],
  [/\bsodium benzoate\b/i, "e211"],
  [/\bcalcium propionate\b/i, "e282"],
  [/\bsul(?:ph|f)ur dioxide\b/i, "e220"],
  [/\bsodium metabisul(?:ph|f)ite\b/i, "e223"],
  [/\bpotassium nitrite\b/i, "e249"],
  [/\bsodium nitrite\b/i, "e250"],
  [/\bsodium nitrate\b/i, "e251"],
  [/\bpotassium nitrate\b/i, "e252"],
  [/\btri(?:sodium |potassium )?phosphates?\b/i, "e451"],
  [/\bpolyphosphates?\b/i, "e452"],
  [/\bsodium stearoyl(?:-2-|\s)?\s?lactylate\b/i, "e481"],
  [/\bpaprika extract\b/i, "e160c"],
  [/\bxanthan gum\b/i, "e415"],
  [/\bguar gum\b/i, "e412"],
  [/\b(?:locust bean|carob bean) gum\b/i, "e410"],
  [/\b(?:gum arabic|acacia gum|gum acacia)\b/i, "e414"],
  [/\bgellan gum\b/i, "e418"],
  [/\bcarrageenan\b/i, "e407"],
  [/\bpectins?\b/i, "e440"],
  [/\bsorbitols?\b/i, "e420"],
  [/\bglycerols?\b(?! esters)/i, "e422"],
  [/\bmaltitols?\b/i, "e965"],
  [/\bxylitol\b/i, "e967"],
  [/\berythritol\b/i, "e968"],
  [/\baspartame\b(?![\s-]*acesulfame)/i, "e951"],
  [/\bacesulfame[\s-]k\b/i, "e950"],
  [/\bsucralose\b/i, "e955"],
  [/\bsaccharins?\b/i, "e954"],
  [/\bsteviol glycosides\b/i, "e960"],
  [/\b(?:monosodium glutamate|msg)\b/i, "e621"],
  [/\btartrazine\b/i, "e102"],
  [/\bquinoline yellow\b/i, "e104"],
  [/\bazorubine\b/i, "e122"],
  [/\berythrosine\b/i, "e127"],
  [/\bsul(?:ph|f)ite ammonia caramel\b/i, "e150d"],
  [/\b(?:BHA|butylated hydroxyanisole)\b/i, "e320"],
  [/\bpotassium benzoate\b/i, "e212"],
  [/\bsodium sul(?:ph|f)ite\b/i, "e221"],
  [/\bpotassium metabisul(?:ph|f)ite\b/i, "e224"],
  [/\bmannitol\b/i, "e421"],
  [/\bisomalt\b/i, "e953"],
  [/\bsunset yellow\b/i, "e110"],
  [/\bcarmoisine\b/i, "e122"],
  [/\bponceau 4r\b/i, "e124"],
  [/\ballura red\b/i, "e129"],
  [/\bcurcumin\b/i, "e100"],
  [/\bcarmines?\b/i, "e120"],
  [/\bannatto\b/i, "e160b"],
  [/\bcarotenes?\b/i, "e160a"],
  [/\bcalcium carbonate\b/i, "e170"],
  [/\btitanium dioxide\b/i, "e171"],
  [/\bshellac\b/i, "e904"],
  [/\bcarnauba wax\b/i, "e903"],
  [/\bbeeswax\b/i, "e901"],
];

// Only found in group 4, as listed by Open Food Facts.
const GROUP_4_WORDS =
  /\b(?:(?:colou?rs?|colourings?|flavou?rs?|flavou?rings?|aroma)|colou?r stabili[sz]ers?|flavou?r enhancers?|sweeteners?|carbonating agents?|firming agents?|(?:anti-?)?bulking agents?|(?:de|anti)-?foaming agents?|anti-?caking agents?|glazing agents?|emulsif(?:iers?|ying \w+)|sequestrants?|humectants?|caseins?|caseinates?|lactose(?![\s-]free)|whey|(?:partially |fully )?hydrogenated|hydroly[sz]ed|maltodextrins?|invert(?:ed)? sugar(?: syrup)?|(?:high[\s-]fructose|glucose-fructose|fructose-glucose) (?:corn )?syrup)\b/i;

// E numbers for those same kinds of additive: colours, emulsifiers,
// flavour enhancers, sweeteners, glazing agents and humectants.
function isGroup4Additive(e: string): boolean {
  const n = parseInt(e.slice(1), 10);
  return (
    (n >= 100 && n < 200 && n !== 170) ||
    n === 322 ||
    n === 420 ||
    n === 422 ||
    (n >= 432 && n <= 436) ||
    (n >= 442 && n <= 445) ||
    (n >= 470 && n <= 495) ||
    (n >= 620 && n <= 650) ||
    (n >= 900 && n <= 914) ||
    (n >= 950 && n <= 969)
  );
}

const GROUP_3_WORDS =
  /\b(?:preservatives?|salt|sugars?|(?:vegetable|sunflower|rapeseed|palm|olive|coconut|soya?|corn|maize) (?:oils?|fat)|butter|honey|maple syrup)\b/i;

// Scanned text often runs on into the next panel.
const AFTER_LIST =
  /\b(?:allergy advice|for allergens|nutrition(?:al)?(?: information)?\s*:|typical values|storage\b|store in|best before|produced in|packed in)[\s\S]*$/i;
const MAY_CONTAIN = /\b(?:may (?:also )?contain|traces? of|free from|contains? no)\b[^.]*\.?/gi;

export function cleanPackText(raw: string): string {
  const joined = raw
    .replace(/([a-zà-ÿ])-\s*\n\s*([a-zà-ÿ])/gi, "$1$2") // word split over two lines
    .replace(/\s+/g, " ")
    .trim();
  const start = joined.search(/\bingredients?\s*:/i);
  return (start >= 0 ? joined.slice(start) : joined)
    .replace(/^\s*ingredients?\s*:?\s*/i, "")
    .trim();
}

// The list itself, without storage advice or "may contain" wording.
export function listOnly(text: string): string {
  return text.replace(AFTER_LIST, "").replace(MAY_CONTAIN, " ").trim();
}

export function looksLikeIngredients(raw: string): boolean {
  return /[a-zà-ÿ]{3}/i.test(listOnly(cleanPackText(raw)));
}

export function additivesIn(text: string): string[] {
  const list = listOnly(text);
  const found = new Set<string>();
  for (const m of list.matchAll(/\be\s?-?(\d{3,4})([a-z]?)\b/gi)) {
    found.add(`e${m[1]}${m[2].toLowerCase()}`);
  }
  for (const [re, e] of NAMED_ADDITIVES) if (re.test(list)) found.add(e);
  return [...found];
}

// Null when nothing in the list points to group 3 or 4. Telling groups 1
// and 2 apart needs the product's category, so we don't guess.
export function estimateNova(text: string): 3 | 4 | null {
  const list = listOnly(text);
  if (GROUP_4_WORDS.test(list) || additivesIn(text).some(isGroup4Additive)) return 4;
  return GROUP_3_WORDS.test(list) ? 3 : null;
}

// Open Food Facts wins whenever it has a processing group of its own.
export function withPackIngredients(product: OFFProduct, raw: string | undefined): OFFProduct {
  if (!raw || product.nova_group !== null || !looksLikeIngredients(raw)) return product;
  const text = cleanPackText(raw);
  const additives = additivesIn(text);
  return {
    ...product,
    ingredients_text: text,
    additives_n: additives.length,
    additives_tags: additives.map((e) => `en:${e}`),
    nova_group: estimateNova(text),
    from_pack: true,
    nova_estimated: true,
  };
}

// "Pasteurised homogenised standardised whole milk" is plain milk, but Open
// Food Facts doesn't recognise the wording and gives no processing group. Its
// published rules put pasteurised milk in group 1.
const PLAIN_MILK =
  /^(?:(?:fresh|british|organic|pasteuri[sz]ed|homogeni[sz]ed|standardi[sz]ed|filtered|uht|long[\s-]life|whole|full[\s-]fat|semi[\s-]skimmed|skimmed|cows?|cow's|cow’s)[\s,]+)*milk\W*(?:100\s?%)?\W*$/i;

export function withPlainMilk(product: OFFProduct): OFFProduct {
  const text = (product.ingredients_text ?? "").replace(/_/g, "").trim();
  if (
    product.nova_group !== null ||
    !(product.categories_tags ?? []).includes("en:milks") ||
    !PLAIN_MILK.test(text)
  ) {
    return product;
  }
  return { ...product, nova_group: 1, nova_estimated: true };
}
