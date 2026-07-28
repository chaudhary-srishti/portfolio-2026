# Srishti Chaudhary: Portfolio Fold-by-Fold Content Spec
> Handoff doc for Claude Code. Design reference: generalintelligencecompany.com
> Pattern borrowed from reference: one declarative idea per fold, oversized display
> type, dark/minimal ground, a problem-to-coordinator narrative arc, a small "proof"
> snippet, then a vision fold and a hard CTA close.
>
> All metrics/claims below are sourced from MASTER_BRIEF.md; do not add numbers
> that aren't in this doc. Where the reference site uses a product ("Cofounder")
> as its narrative protagonist, this site uses **StreamParser** as hers.

---

## VISUAL DIRECTION (brief, not a full design spec)

- Light ground now (off-white background, black display type), not the dark
  ground originally spec'd from the GIC reference. Oversized, bold, ALL CAPS
  sans-serif headline type is the dominant visual signature.
- A recurring terminal-output motif: small monospace, all-caps,
  letter-spaced labels running along the page edge (e.g. `OUTPUT LOG //
  PID 2023 // STATUS: STREAMING //`), reinforcing the "this page is
  a live output stream" concept from MOTION SYSTEM below. Reuse this label
  style wherever a fold needs a small technical annotation: eyebrow tags,
  diagram captions, footer credit.
- Every fold still streams in per MOTION SYSTEM; the ALL CAPS headline
  treatment types in word by word same as before, same pacing rules apply.
- Diagrams get captions in the reference's style: `Fig. 1: ...`
- Fold 5 shifts role now that the whole site streams: it's the closeup, the
  one place the mechanism is shown slowed down and labeled, while every other
  fold uses the same grammar ambiently.
- Reuse the reference's "notification card" motif (small floating UI card,
  top corner, timestamped "now") as the visual language for interleaved
  widgets across the whole site, not just Fold 5.
- No em dashes anywhere in site copy (headlines, body text, captions, labels).
  Use periods, commas, colons, or parentheses instead.
- Use the finalized fold copy in this doc, not any earlier draft. In
  particular, the Fold 1 headline is the "still labeled experimental" framing
  below, not a "before it had a name" framing; that positioning was
  deliberately dropped (Vercel's own "Generative UI" branding launched around
  the same time, so a strict precedence claim doesn't hold up).
- Decorative marks (a small top-right icon, a circular initial avatar) are
  fine to include as part of this aesthetic, but design them fresh rather
  than carrying over placeholder icons from a reference mockup: a simple
  two-letter monogram for the avatar, and if a small icon is used, tie it to
  something real (a status/pulse indicator matching "STATUS: STREAMING",
  for instance) rather than an unrelated decorative glyph.
- **Widgets over prose.** Default to stat chips, tag rows, small comparison
  cards, and diagrams wherever a claim can be shown as data instead of
  described in a sentence. Most folds should carry more visual weight than
  text weight. If a fold's body copy runs past 2 sentences, look for a piece
  of it that could become a chip row or a diagram instead.

---

## MOTION SYSTEM (governs every fold)

- Each fold's headline and body copy types in word by word on first scroll
  into view, mimicking token arrival.
- Each fold has one or more widget moments, the visual elements that
  interleave mid-stream before the surrounding text finishes:
  - Fold 1: the mini stat card under the H1
  - Fold 2: the 3-icon row (chart, table, action)
  - Fold 3: the SDK tag row and the Fig. 1 diagram
  - Fold 4: the comparison widget, the stat row, and the Fig. 2 diagram
  - Fold 5: the full mechanism, labeled and slowed down
  - Fold 6: each work item's impact callout and integrations tag row,
    where they exist
  - Fold 7: the how-I-work tag row and the tools/stack row
  - Fold 8: no widget moment needed. It's a CTA close, not a proof point;
    a plain fade-in is fine here.
- Animate each fold once per session, on first scroll into view. Don't
  replay the type-in on repeat scrolls past the same fold; show the resolved
  final text on any later view.
- If the user scrolls past a fold faster than its animation completes,
  resolve instantly to the fold's final state. Never delay or block
  scrolling to finish an animation.
- Keep each fold's type-in brief, roughly 1 to 2 seconds for a full headline.
  This runs on every fold now, so it needs to read as texture, not as a wait.
- Respect `prefers-reduced-motion`: skip the type-in entirely and render full
  text and widgets immediately.

---

## LAYOUT (full-viewport folds)

- Each numbered fold (1 through 8) is exactly one viewport tall, using
  `100dvh` (falling back to `100svh`), not the older `100vh` unit, since
  `100vh` overflows on mobile browsers when the address bar shows or hides.
- Content within each fold is vertically centered, with enough padding that
  it never touches the top or bottom edge.
- The footer is not a fold and doesn't need to be viewport height; it sits
  below Fold 8 at its natural content height.
- Recommend CSS scroll-snap (`scroll-snap-type: y mandatory` on the page,
  `scroll-snap-align: start` on each fold) so scrolling settles cleanly on
  one fold at a time instead of stopping half-between two folds. This pairs
  directly with the "animate once, on first scroll into view" rule above.
- Because each fold now has a fixed height budget, watch density on smaller
  screens. Folds 3 and 4 in particular stack a headline, body text, a
  widget or two, and a diagram caption; if that doesn't comfortably fit one
  screen at common mobile sizes, scale down type size and spacing
  responsively rather than letting a fold scroll internally or overflow. No
  fold should need its own internal scrollbar.

---

## AMBIENT BACKGROUND TEXTURE (experimental, build on Fold 1 first)

- A very faint layer of small, slowly drifting monospace text fragments
  sits behind a fold's content, reinforcing the streaming concept
  ambiently rather than as a focal element. Prototyped in chat: about 12
  fragments scattered across the fold, each oscillating gently in
  position and opacity on a long, staggered loop.
- **Token vocabulary must come from the real StreamParser concept, not
  generic decoration.** Prototype set: `token`, `chart`, `{ }`,
  `render()`, `widget_id`, `stream`, `dispatch`, `2023`, `json`, `live`,
  `parse()`, `→`. Swap or expand this list as needed, but keep every
  fragment tied to something real about the protocol, not filler text.
- **Tunable parameters, adjust these first if it reads as too busy or
  too subtle once live:**
  - Fragment count: start around 10 to 12
  - Opacity range: 0.03 to 0.09 (oscillating, never fully static)
  - Font size: 11 to 16px, monospace
  - Animation duration: 18 to 29s per fragment, staggered delays of 0 to
    9s so fragments don't move in sync
- **Implementation notes:** absolutely positioned within the fold,
  `pointer-events: none`, z-index below the fold's actual content, so it
  never blocks reading, clicking, or scrolling. Wrap the drift animation
  in `@media (prefers-reduced-motion: no-preference)` so it's off by
  default for anyone who has motion reduced at the OS level; in that
  case fragments should still render at their base low opacity, just
  without the drift.
- **Scope is not yet decided.** Build it first as a reusable piece (a
  component that takes a token list and mounts behind a given fold),
  not styles hard-baked into Fold 1's markup, so it's easy to either
  extend to every fold or keep Fold-1-only once it's been seen live.
  Folds 3 and 4 are already the most visually dense per the density note
  above, so if this does extend beyond Fold 1, those two are the folds
  most likely to need a lighter touch (fewer fragments, lower opacity)
  than Fold 1 gets.

---

## FOLD 1: HERO

**Eyebrow (small, top):**
FRONT-END FOCUSED FULL-STACK ENGINEER · AI, MULTI-AGENT & WORKFLOW INTERFACES

**H1 (large, declarative; this is the GIC-style thesis sentence):**
> Generative UI is still labeled "experimental" in most SDKs. I've been
> running it in production since 2023.

**Widget (replaces a subhead sentence, this is the fold's proof moment):**
A small stat card sits under the H1, styled like the notification-card
motif: `STREAMPARSER · SHIPPED TO PRODUCTION, 2023`. No separate subhead
sentence is needed; the card carries the credibility claim the subhead used
to spell out in prose.

**Scroll cue:** small down-arrow or "scroll" label, bottom center.

---

## FOLD 2: THESIS / HOW SHE SEES THE PROBLEM

**Small kicker line:**
Most "AI products" are a chat box wearing a costume.

**Body (one sentence):**
A model that can reason about your portfolio, your taxes, or your CRM
should be able to *show* you the answer, not describe it in a wall of text.

**Widget: 3-icon row (no caption text needed beyond the icon labels):**
`chart` · `table` · `action`

No CTA on this fold. It's a breath, not a pitch.

---

## FOLD 3: THE PROBLEM (in 2023, there was no production-ready framework)

**H2:**
In 2023, there was no production-ready framework for this.

**Body (2 sentences):**
There was no production-ready framework for this. The closest official
equivalent, Vercel's `streamUI`, launched labeled experimental and remains
paused today.

**Widget: SDK tag row, labeled "the category now":**
`Vercel AI SDK` · `CopilotKit` · `assistant-ui` · `Google A2UI`

**Widget: 4-icon row (what had to be built from scratch instead):**
`charts` · `tables & forms` · `CRM actions` · `diagrams & documents`

**Diagram caption (Fig. 1):**
`Fig. 1: A raw token stream with no structure. It can speak, but it can't
render.`

**Closing line (sets up Fold 4):**
So I built the protocol myself, and shipped it.

---

## FOLD 4: THE SOLUTION, STREAMPARSER

**H2:**
StreamParser: a custom protocol, not a library. Typed UI, live, mid-response.

**Body (2 sentences):**
StreamParser interleaves typed JSON widget specs directly inside the LLM's
token stream over WebSocket. A chart, a table, or an action card can appear
*while the model is still talking*, not after.

**Widget: compact comparison card (replaces a paragraph of explanation):**
| | |
|---|---|
| Typical tool call | request → response → render |
| StreamParser | token → dispatch → render, mid-stream |

**Stat row (4 verified data points, large type, mirrors reference's confident
number-forward style, no product names):**
- `2023`: shipped to production, while Vercel's closest equivalent
  (`streamUI`) is still labeled experimental today
- `30` widget types in production (the advisor platform)
- `20+` widget types (an earlier iteration of the same architecture, mobile)
- `1` protocol, shared across web and mobile, built without a framework

**Diagram caption (Fig. 2):**
`Fig. 2: Token stream to StreamParser to typed dispatch to live widget
render, without waiting for a completed tool call.`

**Small footnote (one line, honesty guardrail; keep this in):**
Scope: parsing, dispatch, and rendering. Model calls live in a separate
backend service.

---

## FOLD 5: THE CLOSEUP (the mechanism, shown in slow motion)

**H2 (small, above the demo):**
Watch it work.

**What this fold actually is:**
Every other fold streams the way described in MOTION SYSTEM. This one slows
the same mechanism down and labels each stage as it happens: token arrives,
parser segments, widget dispatched, rendered. Recommend a real mini demo
(a canned token stream in a terminal-style box, a notification-card widget
rendering mid-stream), not a screenshot. It's the skill, demonstrated and
named, not just described.

**Card content example (styled like the reference's "Notification from
Notion" card):**
> **Widget rendered**
> now
> Portfolio Allocation Chart · mid-response

**Fallback if a live demo is out of scope for v1:** a short looping screen
recording (10 to 15s) of the real chat renderer, same card treatment
overlaid.

---

## FOLD 6: SELECTED WORK

**H2:**
Selected work

**Layout:** 4-item grid or stacked list, single page, no case-study links.
Each item is identified only by what it does, led by impact rather than
scope. No commit counts, line counts, component counts, endpoint counts, or
other task-volume numbers anywhere in this fold.

**Item 1**
B2B AI advisor workspace · Next.js 16, React 19, GKE
**Impact:** `+454% usage growth` · deployed white-label to enterprise
clients, including a national RIA platform
**Integrations:** `Stripe` · `Plaid` · `Salesforce` · `Wealthbox` ·
`Black Diamond` · `Okta`
Built the real-time AI chat renderer and design system, and wrote nearly
all of the integration logic end to end, from the frontend proxy layer
through the backend functions handling custodian, CRM, and payment data.

**Item 2**
Mobile AI investment copilot · iOS + Android, Flutter/Dart
**Impact:** `+50% organic traffic` · `+15% retention`
**Integrations:** `Plaid` · crypto exchange OAuth
Built the earlier streaming widget architecture and portfolio aggregation
that later carried into the advisor platform above.

**Item 3**
Tax planning workspace embedded in a larger advisor platform · Next.js,
mathjs
**Integration:** TaxStatus (IRS transcript data)
Built a tiered strategy generator that lets advisors evaluate and re-project
tax savings across dozens of strategies and time horizons instantly, instead
of modeling each scenario by hand.

**Item 4**
Professional network and marketplace platform · Next.js + FastAPI
Built the product end to end, frontend and backend: real-time messaging, a
social feed, and an M&A marketplace connecting advisors to buyers and
sellers.

---

## FOLD 7: ABOUT

**H2:**
A bit about how I got here

**Body (2 sentences, career outline, no product or employer names):**
I started by building a consumer web app, then extended into a mobile
investment copilot (still live on the App Store and Play Store today),
before carrying that same streaming-widget architecture into a production
B2B advisor platform, scaling it into its core AI surface.

**How I work (small row, new; replaces the team-size and Claude Code lines):**
`UI-focused` · `Pragmatic problem-solver` · `Composed under pressure` ·
`Recognized for fast execution`

**Tools/stack line (small row):**
React 19 · Next.js · TypeScript · Flutter/Dart · Python · FastAPI · WebSockets

---

## FOLD 8: CTA / CLOSE

**H2 (mirrors reference's "come work with us" close):**
I'm looking for the next team to build this kind of thing with.

**Body:**
If you're building AI products that need to do more than talk, reach out.

**CTA row:**
- `Email me` (mailto: csrishti99@gmail.com)
- `LinkedIn`
- `Resume`

*Optional, her call: a single quiet line noting visa status only if she wants
sponsorship-screening recruiters to self-select in, something as low-key as
"Currently on STEM OPT, eligible for H-1B sponsorship." This is a strategic
choice, not a content requirement; flagging it rather than deciding it for
her.*

---

## FOOTER

Nav: Home · Work · About · Contact
Socials: LinkedIn · GitHub · Email
`© 2026` · `Built with Claude Code`

---

---

## GUARDRAILS FOR CLAUDE CODE (do not deviate)

- No em dashes (—) or en dashes (–) anywhere in site copy. Use periods,
  commas, colons, or parentheses instead. This applies to every fold, case
  study, caption, and label.
- **Default to widgets (stat chips, tag rows, comparison cards, diagrams)
  over prose.** If a fold's body text is drifting past 2 sentences, that's
  the signal to convert part of it into a visual element instead of adding a
  third sentence.
- StreamParser leads every fold that mentions "what I built." It's the
  differentiator, keep it first.
- Never say "built the AI agent," "designed RAG," or claim ownership of
  model calls or agent orchestration. Those remain a separate scope, even
  in the same backend service where she also wrote the integration-specific
  functions (see the note below on scope within that service).
- **Scope correction on the backend service (api.rafa.ai):** per her direct
  confirmation, not yet git-verified, she wrote nearly all of the
  integration-specific backend functions there (OAuth, and the data
  fetch/write logic for custodians, CRMs, and payment providers), not just
  the BFF proxy layer in the frontend repo. This is a distinct, bounded
  claim from the LLM/agent/RAG logic in that same service, which remains
  her co-founder's domain, not hers to claim. Fold 6 Item 1 reflects this
  corrected scope. Flag this for a MASTER_BRIEF.md update outside this doc,
  since the source-of-truth file still frames that whole service as
  entirely the co-founder's.
- The "Salesforce" tag in Fold 6 is technically accurate, not just a
  recognizability shorthand: the OAuth flow and the record-fetch queries
  were written directly against Salesforce's own endpoints, in the context
  of a Practifi CRM implementation (an RIA-focused CRM built on Salesforce).
  If more context is ever wanted, "Salesforce (via a Practifi CRM
  implementation)" is the fuller, still-accurate phrasing.
- The `30` and `20+` widget-type numbers in Fold 4, and the `+454%`,
  `+50%`, and `+15%` impact figures in Fold 6, are sourced from
  MASTER_BRIEF.md (the growth figures are per Brian, the product strategist,
  not from git history); state them plainly, they're accurate as scoped
  there.
- The professional network platform was built with a small multi-person
  team. If commit share or any other engineering-volume detail is ever
  mentioned informally, scope it to her contribution only and don't imply
  broad or sole ownership.
- If the full-text search technology used on the professional network
  platform is ever mentioned, say "BM25 full-text search," never "vector"
  or "semantic search."
- The IRS-transcript integration on the tax planning workspace should be
  called "TaxStatus integration," never "TaxStatus OAuth," if named at all
  in the site's technical detail.
- The `2023` date in Fold 4 reflects the year she confirmed the streaming
  chat feature shipped to production. This is her direct confirmation, not
  a MASTER_BRIEF line item; keep it as stated, don't recompute it from
  employer date ranges.
- Naming Vercel AI SDK / CopilotKit / assistant-ui / Google A2UI in Folds 3
  and 4 is factual positioning (they're real, current tools), not
  disparagement; keep the tone matter-of-fact, not dismissive of them. Don't
  claim she was "first" at generative UI broadly, only that her system
  shipped to production while the closest official equivalent (Vercel's
  `streamUI`) remained experimental and was later paused. That's the
  verifiable claim.
- **No employer, company, or product names anywhere in visible site copy.**
  This goes beyond just excluding "Tides.Network": RAFA, RAFA AI, RAFA Pro,
  RAFA Mobile, Tax Workspace, and FinLink must not appear either, in any
  fold, footer, alt text, page title, or structured data.
  Describe every project by what it does (a B2B AI advisor platform, a
  mobile investment copilot, a tax planning workspace, a professional
  network and marketplace platform), never by its name. Do not reference
  any acquisition or employer transition in any form, implied or explicit.
  The sourcing notes elsewhere in this doc, and in MASTER_BRIEF.md, still use
  real project names for traceability; that's fine, those are internal notes,
  not site copy. Third-party tool names (Vercel AI SDK, Wealthbox, Stripe,
  Turbopuffer, and so on) aren't affected by this rule; only her own
  employer and product names are off-limits.
- **Her name must not appear anywhere in visible site copy**: no headline,
  body text, bio, footer, or terminal-log label should say "Srishti" or
  "Chaudhary." Two spots still functionally point to her identity without
  displaying it as text: the `Email me` button's mailto address and the
  `LinkedIn` button's profile URL. Both are fine to keep as-is since the
  visible label is generic ("Email me," "LinkedIn"), not her name; flag it
  if that's not the intent. Also default to keeping her name out of the
  page `<title>` tag and meta description too, using a role-based title
  instead (e.g. "Full-stack engineer, frontend and AI interfaces"); confirm
  if search-engine visibility under her name is wanted after all.
- The eyebrow tag and any other spot using an ampersand must render as a
  plain `&` character, not a literal `&amp;` string. Watch for double-escaping
  when the source copy is pasted from this markdown doc into JSX or HTML.
- The site-wide type-in effect and interleaved widget cards are a design
  motif inspired by StreamParser, not a literal live model call. The site
  does not call an LLM to generate its own content at runtime. Don't phrase
  any copy as if the page itself is being generated live; case studies must
  stay clear that the real system runs in production code elsewhere, not on
  this portfolio site.
- Follow the MOTION SYSTEM section for timing, replay behavior, and
  prefers-reduced-motion handling. Since every fold streams now, speed
  matters more than ever: a slow, over-engineered scroll undermines a
  frontend-engineer portfolio faster than a plain one would.
