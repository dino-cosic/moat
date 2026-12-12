---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets:
  ["src/components/moat", "src/app/globals.css", "src/app/layout.tsx"]
---

---

version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/components/moat", "src/app/globals.css", "src/app/layout.tsx"]
---

# Moat page (/) — REDESIGN (replaces the sage chalkboard world)

Mode: Operate. Audience: shop owner on a phone behind the counter. Job: fill 4 fields, wait ~1-2 min without leaving, act on the plan. Proof: source link on every claim.
Constraints: one column phone-first (max ~40rem, wider two-up only for key/legend), 16px+ body, 44px taps, plain words (docs/CHALLENGE.md UI words), light only.
User brief: looks childish; waiting looks dead; needs character, a logo beside the name in the title, full mobile-friendly UI/UX uplift.

## Direction contract

THESIS: The block plate. Moat reads like one sheet of an old fire-insurance block map redrawn for your street: parcels coloured by what they are, hand-lettered street names, a key. It refuses the SaaS dashboard and the previous chalkboard-with-green-buttons look.
OWN-WORLD: Survey navy shell (#16325C) with a pale linen ground; Sanborn colour key does real jobs: pink brick = chain/big player, yellow = local shop (you), blue = water/ally/area, green = family/open space, orange = heads up. Barlow Condensed uppercase plate labels over Barlow body; parcel footprints, street hairlines and a map key legend as the only ornament; lists with hairlines, parcels (cards) only for rivals.
STORY: Owner sees a confident map-header, answers four plain questions, watches their own block get surveyed in real time (parcels colour in as searches land, a live timer and rotating narration during the long write), then reads one dated action first, then area, offer, calendar, rivals, each linked to its source.
FIRST VIEWPORT: Navy masthead with logo + Moat wordmark; condensed headline "Find what the chains can't do" over a drawn block map with the yellow shop parcel; the running/planning switch as two big tiles; first fields and the CTA reachable on one scroll on a 390px phone.
FORM: Single-column plate sequence: masthead map, intake, survey-in-progress (signature move: the block map fills itself in stage by stage, timer-driven during compose), result as stacked plates. seed: f3b0efe003e4855f, candidate 6 of own list (Sanborn block map).
FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
