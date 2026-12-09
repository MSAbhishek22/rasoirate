# RasoiRate

Small restaurants can't get wholesale pricing without large minimums (MOQs) —
and a full MOQ of tomatoes or paneer expires before one small kitchen uses it.
RasoiRate is a pooling calculator: split one wholesale order with nearby
restaurants, sized by shelf life, not guesswork.

## What it does
- Editable preset basket (onion, tomato, oil, rice, paneer, atta): retail vs
  wholesale ₹/unit, MOQ, daily usage, shelf life. **Sample prices are editable
  examples, not live supplier rates.**
- Per ingredient: restaurants needed so a share is used before expiry
  (`ceil(MOQ / (daily use × shelf life))`), saving per month
  (`daily × 30 × (retail − wholesale)`), wastage % and ₹ cost if buying alone,
  risk badge and a plain verdict (including "wholesale isn't cheaper — don't pool").
- Pool-size slider (1–12): share quantity/cost and whether the pool is big enough.
- Live Three.js 3D paired bars: saffron saving/month vs rust wastage cost.
- Copyable order-split table/text to paste to neighbours or a supplier.
- Add/remove ingredients, reset samples. No dead controls; reduced-motion respected.

## Run / test
Open `index.html` (Three.js from CDN; calculator works without it), or serve the folder.
Tests: `node --test tests/logic.test.js` (8 tests, same `logic.js` the page uses).

## Honest limits
- No live prices, supplier, payment, delivery or neighbour discovery — calculator only.
- Equal shares and equal daily usage assumed for every restaurant in the pool.
- Shelf life modelled as a hard cliff; quality fade, storage and delivery delay are not.
- Savings assume usage and prices hold for 30 days; confirm quotes before ordering.

Files: `index.html`, `styles.css`, `app.js`, `logic.js`, `tests/logic.test.js`, `DESIGN_NOTES.md`.
