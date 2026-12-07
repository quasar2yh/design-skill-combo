I made the chart page as a single HTML file that opens straight in a browser with no internet connection.

**File:** `<work>\data-chart__effective-html__opus__high\hankki-settlement-2026-11.html`

I took screenshots of it in a headless browser in light and dark mode, at desktop width and at 390px phone width. On the phone screenshot, the whole page was running off the right edge, so I fixed it and checked again. I did not try mouse hover, keyboard selection or the console in a real browser.

**Page layout**
- **Top:** the headline "고객이 낸 52.0억 원, 어디로 나뉘어 갔나" and a summary row: 고객 결제 52.0 / 가게 정산 35.7 / 라이더 지급 8.5 / 플랫폼 몫 7.8.
- **Chart 1, money flow:** the money moves in five columns: 결제 → 구성 → 수수료 분리 → 플랫폼 몫 → 최종 도착지.
  - Every band uses the same scale, so its thickness is proportional to the amount.
  - Every item shows its amount on the chart.
  - The six final items all line up in the right-hand column: 가게 정산, 결제 대행 수수료, 쿠폰·프로모션 비용, 서버·운영, 영업이익, 라이더 지급. That lets you see where all 52.0 ends up in one column.
  - Colours follow who receives the money: teal for the shop, orange for the rider, indigo for the platform. 영업이익 is in a darker indigo with bold text so it stands out.
  - Hovering over an item, or selecting it with the Tab key, highlights only the path that money takes in and out. The amounts and percentages appear in a line below the chart.
- **Two panels under chart 1:**
  - **"고객이 1만 원을 결제하면":** each final item's share converted to an amount per 10,000원. The rounding is adjusted so the parts still add up to exactly 10,000원.
  - **검산:** when the page opens, it re-adds the source data and checks 7 sums, including that 음식값 + 배달팁 = 52.0. Every one currently shows "✓ 일치". It works in whole units of 0.1억, so decimal rounding errors can't creep in.
- **Chart 2, regions:** bars sorted from largest to smallest, each with its amount and share. Below them is a matching check:
  - A bar for the 52.0 total, with a bar of the five regions joined end to end directly underneath at the same length.
  - The line "14.2 + 12.8 + 9.6 + 8.1 + 7.3 = 52.0 ✓ 정산 총액 52.0억과 일치".

**Numbers and display**
- Every amount on the page comes straight from the data you gave me. The percentages and the 10,000원 figures are calculated from it, and a note on the page says so.
- Rounded percentages can add up to slightly more or less than 100%, which the footer notes.
- On narrow screens, chart 1 scrolls sideways inside its box instead of shrinking the labels too small to read.
- There is a light/dark mode toggle, and the flow data can also be opened as a table.