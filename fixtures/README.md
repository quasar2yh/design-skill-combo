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
