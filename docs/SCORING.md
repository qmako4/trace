# How the Trace score works

Code: `services/scoring.ts` and `services/foodTypes.ts`. Tests: `scripts/scoring.test.ts`.

## The score
| Part | Weight | Points |
|---|---|---|
| Type of food | 40% | 100 linked with longer life, 75 some signs of benefit, 40 no clear link or no study found, 20 some signs of harm, 0 linked with earlier death |
| How processed | 35% | NOVA 1 = 100, 2 = 80, 3 = 60, 4 = 0 |
| Added sugar and salt | 25% | The worse of the two. No points at a day's limit per 100 g: 25 g sugar or 5 g salt. Drinks count a 330 ml can. |

- Sweet and savoury snacks get 20 for type and can't score above 39. That is our own rule: the studies found no clear link for them.
- Food (not drinks) with a day's limit of added sugar or salt in 100 g can't score above 39.
- Packs don't split added sugar from natural sugar. If any is added, all of it counts. Sugar in juice counts too. Sugar in plain milk, yogurt and whole fruit doesn't.
- No processing group: a partial score from the other two parts, up to 59. Plain milk is recognised by its wording and treated as NOVA 1.
- Sugar or salt needed but not listed: no score. Alcohol, supplements and baby food are never scored.
- Saturated fat has no points of its own, because the studies judge whole foods. 
- A product with one or more red additives ([ADDITIVES.md](ADDITIVES.md)) loses 20 points, after any limit above, and can't score above 59. Having two doesn't take off more, because studies don't say how much worse two are. Both numbers are our own choice: no study gives a figure. Amber additives don't change the score.
- Yogurt and milk drinks with added sugar or sweetener get 40 for type: the yogurt and milk results are for the plain kind.
- Squash is scored on the undiluted figures, because packs rarely list both.

## Evidence for the food types (risk of death, highest against lowest intake)
| Food | Result | Points |
|---|---|---|
| Nuts | 20% lower (0.80) | 100 |
| Olive oil | 17% lower (0.83) | 100 |
| Whole grains | 12% lower (0.88) | 100 |
| Fruit / vegetables | 11% / 7% lower | 100 |
| Yogurt | 7% lower (0.93) | 100 |
| Fish | 5% lower (0.95) | 100 |
| Beans and pulses | 4% lower, borderline (0.93-1.00) | 75 |
| Cheese, milk | no clear change in deaths overall; lower heart deaths | 75 |
| White (refined) grains | unclear (0.95-1.31) | 40 |
| Packaged sweet and savoury snacks | no clear link (0.99 and 1.01) | 20, our rule |
| Dark chocolate | 21% lower risk of type 2 diabetes, not deaths | 75 |
| Vegetable oils other than olive | lower, one research group | 75 |
| Chicken and turkey | 4% lower at high intake, unclear per serving | 75 |
| Unprocessed red meat | 10% higher, borderline (1.00-1.20) | 20 |
| Eggs | unclear (0.99-1.09) | 40 |
| Ready meals and sauces | no clear link (1.02 and 1.00) | 40 |
| Pure fruit juice | no link in the cohort found | 40 |
| Butter | higher, one research group | 20 |
| Diet drinks | 15% higher, but may be because people at risk choose them | 20 |
| Sugary drinks | 11% higher (1.11) | 0 |
| Processed meat | 14% higher (1.14) | 0 |
| Water | reference drink, our choice | 100 |

Sources: [umbrella review of food groups](https://pmc.ncbi.nlm.nih.gov/articles/PMC11931306/),
[dairy](https://pmc.ncbi.nlm.nih.gov/articles/PMC12873575), [olive oil](https://pmc.ncbi.nlm.nih.gov/articles/PMC9623257/),
[snacks and ultra-processed types, 114,000 US adults](https://pmc.ncbi.nlm.nih.gov/articles/PMC11077436),
[diet and sugary drinks](https://pmc.ncbi.nlm.nih.gov/articles/PMC8402166/), [juice](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7175549/),
[butter and plant oils](https://www.eurekalert.org/news-releases/1075754), [dark chocolate](https://pubmed.ncbi.nlm.nih.gov/39631943/).

## Processing, sugar and salt
- [BMJ umbrella review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10899807): most ultra-processed food, 21% higher risk of death, 50% higher risk of heart death. Graded low and very low certainty.
- [2025 trial, 55 adults](https://discovery.ucl.ac.uk/id/eprint/10212054/1/41591_2025_3842_OnlinePDF.pdf): 2.06% weight loss on minimally processed food, 1.05% on ultra-processed. LDL cholesterol fell more on the ultra-processed diet.
- Against: in the 114,000-adult study the overall link was small (4%) and faded once diet quality was counted.
- [Sugar review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10074550): under 25 g of free or added sugar a day. Low-quality evidence.
- [Salt](https://www.pubmed.gov/34767706/): each extra 1,000 mg sodium a day, 18% higher heart risk. The 5 g cut-off is our choice of a commonly used daily limit.

## Food Compass
[Tested in 47,999 US adults](https://pmc.ncbi.nlm.nih.gov/articles/PMC9681774): 7% lower risk of death per step (one standard deviation) up in diet score.
[Version 2](https://pmc.ncbi.nlm.nih.gov/articles/PMC11578874/): best fifth of diets 24% lower than the worst. That supports ranking foods by type and processing.
We can't copy it: it needs [54 measures](https://pubmed.ncbi.nlm.nih.gov/37117986/), including vitamins and plant compounds that packets don't list, and Tufts has considered licensing it.

## Limits
- The studies link habits with outcomes in groups. They don't prove cause, and can't say what one product does to one person.
- The weights, point steps and cut-offs are our judgement. Nobody has tested this score against health outcomes.
- It relies on Open Food Facts putting the product in the right category. Ready meals and mixed foods are only roughly sorted.

## Score from the ingredients alone
Code: `services/ingredientEstimate.ts`. Used by "Scan the ingredients", which needs no barcode or internet.
- We guess the food type from the first few ingredients, and the sugar and salt from their place in the list (or the percentage on the pack). The normal scoring rules do the rest. It is always labelled as an estimate.
- No score when the text isn't an English ingredients list, or for salt or sugar on their own. Unknown food types can't score above 59.
- Checked on 3,000 UK products from the Open Food Facts export of 28 December 2026 that were not used to write the rules, using typed-in lists: 2,734 could be estimated. 75% got the same label as our full score, 14% a better one and 11% a worse one. 3% were two or more labels too good. The average gap was 10 points.
- That compares our estimate with our own full score. It doesn't include mistakes the camera makes reading the pack.
