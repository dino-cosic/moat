# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Undecided: set at the hackathon kickoff (11:30 CT), when the challenge is revealed. Record the primary user and their job here once `docs/CHALLENGE.md` holds the chosen idea. The judges watch the 2-minute demo at 15:30 CT.

## Product Purpose

Working name "Scout": a chat-style app where Claude researches the live web through Tavily (search, extract, map, crawl) and answers with sources. Built for the Claude x Tavily Build Day hackathon. Success means a working, demoable app by submission (15:00 CT).

## Positioning

Undecided until kickoff. The mechanism to keep is a live-web research agent: answers grounded in fresh Tavily results that Claude reasons over, with the steps and sources shown.

## Operating Context

Shown live on a laptop or projector at the demo. The demo runs one "hero" example, then shows the agent trace and sources.

## Capabilities and Constraints

- Next.js 16 (App Router), React 19, Tailwind v4, TypeScript.
- Streaming agent chat with tool trace, reasoning, sources and usage (`src/components/Chat.tsx`, `AgentTrace.tsx`).
- Structured report endpoint for typed cards and dashboards (`src/app/api/report`).
- Every Tavily call costs credits; keep searches small.
- Deadline first: small changes that keep the demo working beat polish.

## Brand Commitments

Name and tagline are placeholders in `src/lib/brand.ts` and may change at kickoff.

## Evidence on Hand

None yet. Do not invent users, testimonials or metrics.

## Product Principles

1. Show the work: keep the agent steps, reasoning and sources visible, because they prove the app uses live data and Claude's reasoning.
2. Readable from the back of the room: the demo runs on a big screen.
3. The demo path must never break: prefer small, safe changes over big rewrites.
