// Sorts a product into a type of food and gives the type points, from
// long-term studies that compare how long people who eat a lot or a little
// of it live. Sources: docs/SCORING.md.

import type { FoodType, OFFProduct } from "@/types";
import { isDrink, isSquash } from "./ingredients";

// Sugar that was added, or that counts the same way (honey, syrup, juice
// concentrate). Open Food Facts texts can be in the pack's own language.
const ADDED_SUGAR =
  /\b(?:sugars?|sucre|az[uú]car|zucker|zucchero|honey|miel|honig|syrups?|sirops?|molasses|treacle|dextrose|glucose|fructose|sucrose|juice concentrates?|concentrated \w+ juice)\b/i;
const NOT_ADDED = /\b(?:no added|without added|sans) (?:sugars?|sucres?)\b|\bsugar[\s-]?(?:snap|free)\b|\bsucrose (?:acetate|esters?)\b|\bglucose oxidase\b/gi;

export function hasAddedSugar(product: OFFProduct): boolean {
  return ADDED_SUGAR.test((product.ingredients_text ?? "").replace(NOT_ADDED, " "));
}

const SWEETENERS = /^en:e(?:95\d|96[0-29])/;
const WHOLE_GRAIN_FIRST = /^\W*(?:\d+\s?%\s*)?(?:organic |rolled |jumbo |gluten[\s-]free )*(?:whole[\s-]?(?:grain|meal|wheat)|oats?\b|oatmeal|oat flakes|brown rice)/i;

const BENEFIT = 100; // linked with longer life
const SOME_BENEFIT = 75;
const UNCLEAR = 40; // no clear link, or no study found
const SOME_HARM = 20;
const HARM = 0; // linked with earlier death

const type = (name: string, points: number, more: Partial<FoodType> = {}): FoodType => ({
  name,
  points,
  studied: true,
  treat: false,
  juice: false,
  ...more,
});

// Baby milk, alcohol and supplements need different advice, so no score.
const NOT_SCORED = [
  "en:baby-milks", "en:infant-formulas", "en:baby-foods", "en:alcoholic-beverages",
  "en:dietary-supplements",
];

export function isScored(product: OFFProduct): boolean {
  return !(product.categories_tags ?? []).some((t) => NOT_SCORED.includes(t));
}

export function foodType(product: OFFProduct): FoodType {
  const tags = new Set(product.categories_tags ?? []);
  const has = (...names: string[]) => names.some((n) => tags.has(`en:${n}`));
  const sweetened = (product.additives_tags ?? []).some((t) => SWEETENERS.test(t));
  const added = hasAddedSugar(product);

  if (has("milks") && !has("milk-powders")) {
    return added || sweetened ? type("Sweetened milk drink", UNCLEAR, { studied: false }) : type("Milk", SOME_BENEFIT);
  }
  if (isSquash(product)) {
    return added ? type("Sugary drink", HARM) : sweetened ? type("Diet drink", SOME_HARM) : type("Drink", UNCLEAR, { studied: false });
  }
  if (isDrink(product)) {
    if (has("waters") && !added && !sweetened) return type("Water", BENEFIT, { studied: false });
    if (has("artificially-sweetened-beverages", "diet-beverages") || (sweetened && !added)) {
      return type("Diet drink", SOME_HARM);
    }
    if (has("fruit-juices", "vegetable-juices", "juices") && !added) {
      return type("Fruit juice", UNCLEAR, { juice: true });
    }
    if (added || has("sodas", "sweetened-beverages", "energy-drinks")) return type("Sugary drink", HARM);
    return type("Drink", UNCLEAR, { studied: false });
  }

  if (has("bacon", "hams", "sausages", "salami", "prepared-meats", "processed-meats", "cold-cuts", "cured-sausages")) {
    return type("Processed meat", HARM);
  }
  if (has("baked-beans-in-tomato-sauce")) return type("Beans and pulses", SOME_BENEFIT);
  if (has("meals", "pizzas", "sandwiches", "soups", "sauces", "condiments", "dips")) {
    return type("Ready meal or sauce", UNCLEAR);
  }
  if (has("yogurts")) {
    return added || sweetened ? type("Sweetened yogurt", UNCLEAR, { studied: false }) : type("Yogurt", BENEFIT);
  }
  if (has("cheeses")) return type("Cheese", SOME_BENEFIT);
  if (has("dried-fruits")) return type("Fruit", BENEFIT);
  if (has("nut-butters", "peanut-butters")) return type("Nuts", BENEFIT);
  if (has("dark-chocolates")) return type("Dark chocolate", SOME_BENEFIT);
  if (
    has(
      "chocolates", "candies", "confectioneries", "chocolate-candies", "biscuits", "cakes",
      "biscuits-and-cakes", "pastries", "viennoiseries", "sweet-spreads", "chocolate-spreads",
      "ice-creams", "ice-creams-and-sorbets", "cereal-bars", "bars", "desserts", "sweet-snacks",
      "jams", "puddings",
    )
  ) {
    return type("Sweet snack", SOME_HARM, { treat: true });
  }
  if (has("nuts", "peanuts")) return type("Nuts", BENEFIT);
  if (has("crisps", "salty-snacks", "chips-and-fries")) return type("Savoury snack", SOME_HARM, { treat: true });
  if (has("olive-oils")) return type("Olive oil", BENEFIT);
  if (has("butters")) return type("Butter", SOME_HARM);
  if (has("vegetable-oils")) return type("Vegetable oil", SOME_BENEFIT);
  if (has("fishes", "seafood")) return type("Fish", BENEFIT);
  if (has("chickens", "poultries", "turkeys")) return type("Chicken or turkey", SOME_BENEFIT);
  if (has("eggs", "chicken-eggs")) return type("Eggs", UNCLEAR);
  if (has("beef", "pork", "lamb-meat", "red-meats")) return type("Red meat", SOME_HARM);
  // Green peas and beans are tagged as pulses too, but are eaten as vegetables.
  if (has("green-peas", "garden-peas", "green-beans") && has("vegetables")) return type("Fruit and vegetables", BENEFIT);
  if (has("legumes", "pulses", "tofu", "legumes-and-their-products")) return type("Beans and pulses", SOME_BENEFIT);
  if (
    has("wholemeal-breads", "whole-wheat-breads", "mueslis", "rolled-oats", "oat-flakes", "brown-rices", "porridge") ||
    (has("cereals-and-their-products", "breakfast-cereals", "breads") &&
      WHOLE_GRAIN_FIRST.test(product.ingredients_text ?? ""))
  ) {
    return type("Whole grains", BENEFIT);
  }
  if (has("cereals-and-their-products", "breads", "breakfast-cereals", "pastas", "rices")) {
    return type("White grains", UNCLEAR);
  }
  if (has("potatoes")) return type("Potatoes", UNCLEAR, { studied: false });
  if (has("vegetables", "fruits", "vegetables-based-foods", "fruits-based-foods", "fresh-vegetables", "fresh-fruits")) {
    return type("Fruit and vegetables", BENEFIT);
  }
  return type("Other food", UNCLEAR, { studied: false });
}
