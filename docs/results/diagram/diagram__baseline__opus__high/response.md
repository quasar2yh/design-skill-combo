I've made the diagram as a single HTML file. It renders correctly in the browser, and I checked three views in headless Edge screenshots: the full diagram, the "F2 rider not assigned" view, and step ⑬ on its own.

**File:** `<work>\diagram__baseline__opus__high\hankki-order-architecture.html`

**Layout (left to right)**
- **Public area:** customer app, shop-owner tablet, rider app
- **Internal VPC:** entry layer (API Gateway, auth service) → order, shop/menu, dispatch and location tracking services, each with its PostgreSQL or Redis store → Kafka event bus → payment, notification and settlement services with their PostgreSQL stores and the data warehouse
- **External systems:** PG, push gateway (FCM/APNs), SMS provider, map API
- The three boundaries are drawn as separate background colours and border styles.

**How the requirements are covered**
- **Numbered normal flow:** steps ① to ⑳ run from the order request through payment approval, shop acceptance, dispatch, real-time tracking and delivery completion, ending with settlement and loading into the data warehouse. Each arrow has a number badge, and the full step list is below the diagram.
- **Failure paths stand out:** they use red lines with a red glow and red `F1-x` / `F2-x` badges.
  - **F1 (payment failure):** the PG rejects the payment → `payment.failed` → the order service cancels the order as a compensating transaction → the customer gets a push and SMS.
  - **F2 (no rider assigned):** dispatch retries with a wider search radius (a red loop on the dispatch box) → after 10 minutes `dispatch.timeout` → the PG payment is cancelled and refunded → `payment.refunded` → the order is cancelled and the customer and owner are notified.
- **Sync vs. async:** HTTP/gRPC calls are solid blue lines and Kafka events are dashed orange lines. Data access, batch/CDC loading and push delivery have their own line styles, and all of these are in the legend inside the diagram.
- **Kafka topics:** all five topics you listed are shown, plus four I added: `dispatch.offered` (rider job offer), `payment.failed`, `dispatch.timeout` and `payment.refunded`. Inside the Kafka box, each topic shows which service publishes it and which ones subscribe.

**Extra features**
- **Path views:** buttons switch between All, Normal flow, F1 and F2, and dim the parts outside that path.
- **Step-by-step:** ▶ plays the steps in order. ◀/▶ or the ←/→ keys move one step at a time.
- **Pinning:** clicking a badge or line keeps that step highlighted, and hovering shows a tooltip with the step's description.
- **Direct links:** you can open a specific view from the address, such as `...html#f1` or `...html#step-13`.

The first time I rendered it, one label (`정산 제외`, "excluded from settlement") ran into the settlement box. I fixed it, and the settlement box itself already notes that refunded orders are excluded.