# Intel for Vets

A plain checklist of benefits, grants, free services and discounts that veterans and their families often miss, nationwide and in Florida. Six optional questions, no account, no tracking.

**Status: draft.** The site isn't live yet, and some facts are still being rechecked. Use the official page linked on each find.

This project isn't part of VA or any government agency. It gives information, not legal, tax or medical advice. For free help with a VA claim, find an [accredited helper](https://www.va.gov/resources/va-accredited-representative-faqs/). In crisis, call 988 and press 1.

## Files

- `site/` is the finished page. It is one file with no outside requests.
- `src/finds.txt` and `src/discounts.txt` hold the wording and who each find is shown to.
- `src/build.py` builds the page from those files and the checked list: `python3 src/build.py list.xlsx`. The list itself isn't kept here.
- `test.cjs` runs 20 made-up people through the page: `CH=/path/to/chrome node test.cjs` (needs Playwright).

A find hides itself 95 days after it was last checked, and a discount after 35 days, until someone reads the official page again.

The Overpass font is used under the SIL Open Font License, in `src/overpass-LICENSE.txt`.
