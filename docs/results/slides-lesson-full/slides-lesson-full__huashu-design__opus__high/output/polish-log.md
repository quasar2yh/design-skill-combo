# polish-log — 광합성 수업 슬라이드.html

Screenshots: headless Edge at 1920×1080, `?slide=N&step=all` (Python playwright not installed, so polish.py / design_lint.py were skipped).

## Round 1 (polish/round-1)
Top three problems:
1. S6: the chart caption overlaps "42개", and the 42 column's "개" wraps onto its own line.
2. Korean line breaks fall mid-word ("설명할/수", "어느 정도/를", "중요/한").
3. S1: the footer shortcut hint overlaps the leaf stem and the water label; S3: the material and product brackets sit at different heights.
Also: S4 lower epidermis has overlapping duplicate cells; S2 soil leader line ends in empty space.
Fixes: global `word-break:keep-all`; bubbles 32→28px and nowrap on numbers; hint moved to the left of the footer and leaf moved up; `.eq` set to stretch; duplicate cells removed; leader line now ends at the label.

## Round 2 (polish/round-2)
1. S1: learning goal 2 still wraps onto two lines ("수 있다." alone on line 2) → widened to 880px, 28px.
2. S3: too much space between brackets and the formula → formula moved up to 830.
3. S4: 물관/체관 labels overlap spongy-tissue cells → added halos.

## Round 3–4 (polish/round-3, round-4)
- Checked mid-step states (S1 step 0, S4 step 0, S6 step 2, S3 step 2) and the notes panel (`?notes=1`): reveals follow step order.
- S5 materials line 21→24px (meets the 24px body minimum).
- Nothing left worth changing; finished.
