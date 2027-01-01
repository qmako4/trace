# How Trace rates additives

Code: `services/additives.ts`. Tests: `scripts/additives.test.ts`. Checked on 1 January 2027.

A red additive lowers the score ([SCORING.md](SCORING.md)). The other ratings are shown but don't change it. They are not medical advice.

| Rating | Rule | Colour |
|---|---|---|
| Higher concern | A safety body says it isn't safe or probably causes cancer, or UK law makes packs carry a health warning | Red |
| Some concern | A safety body says some people may get too much, calls it a possible cause of cancer, or has open questions | Amber |
| Low concern | Reviewed with no safety concern, or food law sets no fixed maximum in most foods | Green |
| Not rated yet | We haven't checked it | Grey |

- Every rating names its source and links to it in the app. A test fails if one doesn't.
- Where safety bodies disagree, the text says so. Titanium dioxide (E171) is the main case: banned in the EU, allowed in Great Britain.
- "No fixed maximum" comes from Group I and II of Annex II to [Regulation 1333/2008](https://www.legislation.gov.uk/eur/2008/1333/contents). It means the law sets no limit, not that someone has proved it safe. An additive on that list that has a warning elsewhere keeps the stricter rating.
- The groups and the cut-offs between them are our judgement. None of it is copied from Yuka, Oasis or other apps.
- Names come from the [Open Food Facts](https://world.openfoodfacts.org) additives list (ODbL).

## What the app says about each one
- Red and amber additives always have four short parts: what it is, what studies found, why it matters, and how sure scientists are. It says whether a finding comes from people or animals, and when amounts were far more than people eat.
- Everything is written for a 15-year-old. A test fails if it reads above US school grade 9 or uses words such as "carcinogen".
- "Linked with" figures compare people who ate the most with those who ate the least or none. They are relative, so "15% more cancer" doesn't mean 15 in 100 people got it.
- Several figures come from one French group, NutriNet-Santé: [preservatives, 2026](https://cress-umr1153.fr/en/two-new-studies-suggest-a-link-between-the-consumption-of-preservatives-and-an-increased-risk-of-cancer-and-type-2-diabetes/), [emulsifiers and cancer](https://pmc.ncbi.nlm.nih.gov/articles/PMC10863884/), [emulsifiers and heart disease](https://pmc.ncbi.nlm.nih.gov/articles/PMC10480690/) and [sweeteners](https://pmc.ncbi.nlm.nih.gov/articles/PMC8946744). Its members are mostly women and healthier than average, and it can't prove cause.
- Where that group is the only warning (E471, E202, E282, E460, E466, E950), the app tells people but the rating stays green until a safety body acts. The preservatives study also linked vinegar (E260), citric acid (E330) and forms of vitamins C and E (E301, E307), found in many everyday foods, so one study isn't enough to change a rating. The app doesn't mention it for those.

## Limits
- It reads E numbers and common names, so an unusual name can be missed.
- It can't see how much is in the product. Most concerns are about the total from a whole diet.
- Flavourings have no E number and aren't rated.
