# Feed generation controls and public search

## What will change
- Add an Admin Feed section to pause or resume scheduled publishing, edit the topic prompt, set articles per run and a weekly ceiling, and view this week's published count.
- Keep the existing Monday/Wednesday/Friday schedule and defaults of two articles per run and six per week.
- Add public Feed search that accepts keywords or a sentence and searches published articles.

## Technical details
- Store generation settings privately and expose them only through the existing admin-verified function.
- Enforce pause state, per-run and weekly limits, single-flight execution, and safe progress marking in the scheduled generator; retain required fact-checking and images.
- Add a parameterized published-only search function, update generated types, and deploy the changed functions.
- Add focused tests and verify admin controls and public search in the running app.
