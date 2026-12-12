# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Owners of independent local businesses (cafes, bakeries, shops) competing with chains and delivery apps in their own neighborhood. Short on time, not analysts. They need one thing to do this week. Judges see it in a 3-minute demo at 15:30 CT.

## Product Purpose

Moat: shows every nearby competitor (chains and big players marked), finds what they keep failing at, reads who is around and when (offices, schools, family homes) (from cited customer complaints) and the next 30 days of local moments, and turns them into an Only-Local Offer, a dated calendar and ready-to-post copy. Spec: `docs/CHALLENGE.md`.

## Positioning

"Find what the chains can't do, and the 30 days to do it in." Hyper-local, cited, ends in action. Not a generic competitor report.

## Operating Context

Real use: an owner on a phone behind the counter, between customers, often not tech-savvy and new to AI. Demo: a laptop on a projector at 15:30 CT. Design for the phone owner first; it will read fine on a projector.

## Capabilities and Constraints

- Next.js 16 (App Router), React 19, Tailwind v4, TypeScript.
- Moat pipeline streams progress stages, then one structured result (spec: `docs/CHALLENGE.md`). The old chat UI stays but is not the product.
- Every Tavily call costs credits; keep searches small.
- Deadline first: small changes that keep the demo working beat polish.

## Brand Commitments

Name: Moat. Tagline: "Find what the chains can't do, and the 30 days to do it in." (`src/lib/brand.ts`). Voice: a helpful neighbor who knows the street. Warm, plain, calm, encouraging. Never technical, never salesy.

## Evidence on Hand

None yet. Do not invent users, testimonials or metrics.

## Product Principles

1. Plain words, no jargon: no "AI agent", "query", "tokens", "sentiment". Use the on-screen words table in `docs/CHALLENGE.md`.
2. Lead with what to do, not with analysis: "Do this first" is the top of the result.
3. Show the work in human terms: progress reads like a person working; every claim has a "Where we found this" link. Trust comes from sources, not from claiming to be smart.
4. Phone first: one column, big tap targets, large text, no hover-only controls.
5. Warm and calm, not a dashboard: no dense charts, no dark "AI" aesthetic.
6. The demo path must never break: prefer small, safe changes over big rewrites.
