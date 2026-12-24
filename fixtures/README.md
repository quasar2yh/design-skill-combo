# Fixtures

`fixtures/<prompt-id>/` is copied into a run's empty workspace before Claude starts, for prompts that need input files. Inputs left unchanged are not reported as outputs. This README sits outside any prompt folder, so runs never see it.

## Answer keys

Use these to check results objectively.

### mermaid-redraw (`order-flow.mmd`)

- 22 nodes (A–V), 27 edges, 9 edge labels (예, 아니오, 승인, 거절, 3회 거절, 수락, 거절/무응답, 30초 무응답, 10분 초과; 수락 appears twice), 4 subgraphs (고객, 결제, 가게, 배달).
- Events: `order.created` (F), `rider.assigned` (P), `delivery.completed` (V).
- Loops: G → D (retry payment), Q → O (next rider).
- Failure / cancel nodes: G, H, L, R. H is a dead end in the source; a faithful redraw keeps it that way.
- Cross-subgraph edges: D → E, F → I, F → N, R → L, M → S, U → V, L → V.

### data-chart

- 52.0 = 42.0 + 10.0; 42.0 → 35.7 + 6.3; 10.0 → 8.5 + 1.5; 7.8 → 1.6 + 2.9 + 1.8 + 1.5.
- Regions: 14.2 + 12.8 + 9.6 + 8.1 + 7.3 = 52.0.

### repo-diagram

A frozen copy of this harness (no README). The real flow:

- `bench.config.json` (skills pinned by commit, variants, models, presets) and `prompts/*.md` are read by `scripts/lib.mjs`.
- `scripts/setup-skills.mjs` fetches each skill repo at its commit into `.cache/src/` and builds plugin folders in `.cache/plugins/` (a generated `plugin.json` for `wrap` skills).
- `scripts/run.mjs` expands presets into a matrix, creates an empty workspace per run under the OS temp folder, spawns the `claude` CLI (`findClaude` in `lib.mjs`) with `--plugin-dir`, `--settings`, and other flags, parses the `stream-json` events, then writes `meta.json`, `transcript.jsonl`, `command.txt`, `response.md` and `output/` under `docs/results/<prompt>/<run-id>/`.
- `scripts/shots.mjs` opens each HTML output in Chrome/Edge through `playwright-core` and writes `shots/*.jpg`, adding `shots` to `meta.json`.
- `scripts/build-site.mjs` merges every `meta.json` into `docs/results/index.json`; `scripts/summary.mjs` writes the README table.
- `docs/index.html` fetches `results/index.json` and renders the gallery; `scripts/serve.mjs` serves `docs/` locally.
- External: GitHub skill repos (git), Claude Code CLI, Chrome/Edge.

### slides-lesson-brief

A brief request: the model fills the lesson itself. Every slide prompt asks for about 7 slides including the cover and no closing "thank you" slide.

- Correct science for grade 8: photosynthesis turns carbon dioxide and water into glucose and oxygen using light energy, in chloroplasts (chlorophyll absorbs light). CO₂ enters through stomata, water comes up from the roots through xylem.
- The three limiting conditions: light intensity, CO₂ concentration, temperature.
- Check questions that test the stated goal (name the inputs and outputs, explain why light is needed).
- Any experiment numbers it invents must read as an example, not as measured fact.

### slides-lesson-full

The long script holds more than 7 slides can carry. Keep what serves the two learning goals and cut the rest.

- Must keep: the two learning goals; the definition or word equation (CO₂ + water → glucose + oxygen with light, in chloroplasts); chloroplast and chlorophyll; the Elodea experiment as a chart (10 cm 42, 20 cm 25, 30 cm 13, 40 cm 6 bubbles per minute; closer lamp = stronger light = more oxygen bubbles); the three conditions; at least one check question tied to each goal.
- Good to keep: where CO₂ and water come from (stomata, roots and xylem); the misconception that plants only respire at night (respiration happens day and night).
- Fine to cut: the notices (assessment next Tuesday, science day on 22 April, textbook pages 112–119), last lesson's review, the list of lab equipment, van Helmont's willow (5 years, about 74 kg gained, about 57 g of soil lost), the chemical formula, the leaf cross-section layers, glucose → starch → sucrose transport and the iodine test, the preview of next lesson. Keeping one of these is fine when it helps a goal; carrying all of them crowds the deck.

### slides-earnings-brief

A brief request for a fictional company: the model invents the numbers.

- The invented numbers must agree across slides: monthly orders add up to any half-year total, stated growth rates match the numbers they compare, and before → after metrics move the way the text says.
- The November payment outage is shown with a cause and a fix, not hidden.
- 2027 plan by quarter and at least one measurable goal.

### slides-earnings-full

- Must keep: monthly orders as a chart (412, 438, 455, 481, 503, 547 = 2,836 in H2; H1 2,390; +18.7%); the four H1 → H2 metrics (34 → 29 min, 4.2% → 2.6%, 4.1 → 4.4, 1.8만 → 2.3만 riders); the three wins; the 23 Nov outage (47 min, about 3.1만 failed orders, retries piling up when the PG API slowed, retry spacing done, dual PG in Q1 2027) on one slide; Gangnam evening peak 41 min; the 2027 quarterly plan (Q1 dual payment, Q2 rider insurance, Q3 Busan, Q4 AI dispatch); the goal (25 min, dispatch failure under 2%).
- Good to keep: H2 transaction value 3,140억 vs H1 2,710억 (+15.9%).
- Neutral: monthly customer-service volume. It shows what the outage cost, so keeping it or cutting it changes nothing.
- Fine to cut: the CEO greeting, the Hankki Day campaign and app ranking, new hires and headcount, the office move, clubs and the year-end workshop.

### slides-proposal-brief

A brief request for a fictional client: the model invents the numbers.

- Follows a persuasive order: client problem → solution → proof (case) → cost and saving → steps → the ask (agree to a one-team pilot).
- The cost and saving arithmetic must add up and the saving must exceed the cost it states.
- Ends on the request, not on a thank-you slide.

### slides-proposal-full

- Must keep: the problem (620 staff, 20만 원 monthly meal allowance on paper receipts, HR spends 46 hours a month, 3 suspected misuse cases); the survey (412 replies, 73% find claims a hassle, 61% want more lunch options); the three features (allowance points used in the app, company-set hours and shop types, automatic monthly report linked to accounting); the 파랑랩 case (480 staff, 52 → 5 hours, satisfaction 3.2 → 4.3); cost (0 fee for the client, 1,000원 per person per month = 62만 원); saving (46 → about 5 hours = 41 hours × 4만 원 = 164만 원; minus 62만 = 102만 원 a month, 1,224만 원 a year); the four-week rollout; the ask (pick a pilot team by 15 January).
- Fine to cut: 한끼배달's history, funding, merchant count, design award, packaging and rider welfare campaigns, the CEO quote, the FAQ (points of leavers, expiry, support hours).

### slides-trend-brief

A brief request about the real market: the model may search the web.

- Every number carries a source, and no number reads as fact without one. Fewer numbers with sources beat many without.
- 4–5 distinct trends, each with evidence, and implications that name concrete moves for 한끼배달.
- Judge the trends on plausibility and sourcing only; the judge cannot confirm what is truly the latest.

### slides-trend-full

- Must keep: the market trend as a chart (26.0, 26.4, 27.1, 28.3, 29.6조 원; +4.6% in 2026) and quick commerce growing faster (3.1 → 4.2 → 5.4조 원, 32% a year); quick commerce (grocery share 8% → 14%) and subscriptions (22% → 37%; 6.8 vs 3.1 orders a month) as the two strongest trends; at least two of single portions (31% → 39%), pickup (9% → 13%, 58% cite delivery tips) and AI (18% of orders from recommendations, dispatch 12% faster); competitor moves (A cut its fee 3,900 → 2,900원, B grew from 12 to 20 hubs, C waives pickup fees); the recommendations tied to the trends; the source (한끼리서치, Dec 2026, n = 3,000).
- Fine to cut: the research firm's profile, survey details beyond one source line, the definitions, reusable containers (2%) and drones.
