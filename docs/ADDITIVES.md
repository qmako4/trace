# How Trace rates additives

Code: `services/additives.ts`. Tests: `scripts/additives.test.ts`. Checked on 1 January 2027.

Ratings are shown next to each additive. They don't change the score. They are not medical advice.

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

## Limits
- It reads E numbers and common names, so an unusual name can be missed.
- It can't see how much is in the product. Most concerns are about the total from a whole diet.
- Flavourings have no E number and aren't rated.
