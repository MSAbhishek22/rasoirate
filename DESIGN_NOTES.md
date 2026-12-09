# RasoiRate — design notes

Palette (own, per brief): charcoal-olive `#20241c/#4a5438`, saffron `#e39a1d`,
cream paper `#f6efdd/#fffaf0`, rust `#b5502a` only for wastage. Serif display
(Georgia) + system sans for numbers/tables. Fingerprint vs fleet defaults:
ledger-paper ruled calculator band, dark olive hero with a live "sample basket"
card, paired saffron/rust 3D bars — not a centred proof-strip template.

## References inspected (web search + page fetch, 9 Dec 2026) — adapted, not copied

1. **Contra — Ember & Olive** https://contra.com/p/Eq2NoOMY-ember-and-olive-modern-mediterranean-restaurant
   Inspected: dark cinematic restaurant identity, charcoal + olive + burnt-orange, serif editorial type.
   Adapted: charcoal-olive field with one warm accent and serif headlines.
   Not copied: photography, menu grid, Mediterranean copy/branding.
   Background: deep charcoal ground with warm glow → rebuilt as an olive-charcoal
   gradient + saffron radial glow from our own palette, no image asset.
2. **NOS Workspace — wholesale catalog template** https://nos-workspace.com/learn/product-catalog-template
   Inspected: one-row-per-product wholesale/retail price list, tabular numbers, copyable order text, minimum-order line.
   Adapted: fixed field order per ingredient row, tabular-nums, copyable split textarea.
   Not copied: code, layout, product data, colours.
   Background: plain white sheet → ours is ruled cream "ledger paper" so the calculator reads like a khata book.
3. **CreateToday — vintage editorial warmth** https://createtoday.io/build/0a97e7b8-5342-473a-bb0d-10177b3ad423
   Inspected: parchment cream + warm charcoal bands, hairlines, small-caps labels, faint paper grain, reduced-motion note.
   Adapted: alternating cream/dark bands, uppercase eyebrows, restrained motion.
   Not copied: palette values, ornamental/heritage styling, centred headings.
   Background: parchment grain on light panels → subtle ruled lines on cream paper; dark bands stay clean for contrast.
4. **Land-book — food & drinks landing pages** https://land-book.com/design/landing-page?component=75830&color=FFFFFF&colorSensitiveness=4.5&industry=food-and-drinks&view=mobile
   Inspected: gallery of food/supply-chain landings (incl. wholesale/supply entries); product-first first screens.
   Adapted: problem → calculator → outcome on first screen, no marketing filler before the tool.
   Not copied: any listed site's layout, imagery or copy.
   Background: varied gallery heroes → ours keeps one continuous dark-olive hero so the live numbers, not a photo, are the visual.
5. **21st.dev — Pricing Table component** https://21st.dev/@amankaushik481/components/pricing-table
   Inspected: highlighted-column pricing comparison, stacking on mobile.
   Adapted: emphasis hierarchy in the split table (each-pays / saving columns) and horizontal scroll on small screens instead of squashing inputs.
   Not copied: component code, three-tier plan structure, styling.
   Background: neutral component canvas → split sits on ruled paper to stay in the ledger metaphor.
6. **Penta — Olive & Thyme template** https://pentaservices.co.uk/en/website-templates/small-business-website-templates/olive-thyme-restaurant-website/
   Inspected: cream/olive/saffron restaurant palette, numbered menu blocks, phone-first stacking.
   Adapted: confidence that cream+olive+saffron reads appetising; numbered section eyebrows (01–04).
   Not copied: template, copy, prices, page structure.
   Background: light showcase ground → inverted: dark hero first, cream paper for the working sections, for contrast with the 3D band.

## 3D (meaningful, data-bound)
Three.js (CDN r128) paired bars per ingredient: saffron = saving/month pooled,
rust = wastage cost of buying the MOQ alone. Heights rebuild on every edit;
legend repeats exact ₹ values so the chart never carries numbers alone.
Reduced motion: no sway, static render on update. CDN failure: fallback note,
table/split still complete.
