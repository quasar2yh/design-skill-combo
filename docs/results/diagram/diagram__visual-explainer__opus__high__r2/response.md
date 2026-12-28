I made the page. It shows the whole order path for "한끼배달" in one large diagram. The final render check reported no layout problems, and the smallest label is 12px on both phone and desktop widths.

**File to open:** `<work>\diagram__visual-explainer__opus__high__r2\hankki-order-architecture.html` (one file; the Korean fonts load from Google Fonts, so they need an internet connection)

**How the diagram is laid out**
- **Three zones** are dashed frames: the public area (the three client apps) at the top, the internal VPC in the middle, and external systems on the right.
- **Inside the VPC**, from top to bottom: API Gateway, then the services the apps call directly (주문, 가게/메뉴, 위치 추적, 배차, 결제, with 인증 at the left), then the Kafka bus, then 정산 and 알림 with the data warehouse.
- **The Kafka bus** has one horizontal lane per topic: the 5 normal topics, plus `payment.failed` and `dispatch.timeout` for the failure paths. An arrow into a lane means the service publishes to that topic. A line that starts at a dot means the service subscribes.
- **Data stores:** each service has its own Postgres cylinder right below it. Redis sits under 위치 추적.

**What you asked for**
- **Normal flow in order:** blue numbered circles 1–18 on the diagram, from order creation to delivery complete and settlement. A player under the diagram steps through 27 stages (18 normal + 9 failure). Each stage lights up the lines involved, moves a dot along them, and shows a one-line caption.
- **Failure paths look different:** they are red lines with red square markers instead of blue circles.
  - **A1–A4, payment fails:** PG declines → `payment.failed` → 주문 service cancels the order (compensating transaction) → 알림 tells the customer.
  - **B1–B5, no rider found:** 배차 retries every 2 minutes, up to 5 times → `dispatch.timeout` after 10 minutes → 결제 service refunds through PG → order cancelled → customer notified.
  - Three buttons switch the view: 전체 (all), 정상 흐름 (normal only), 실패 경로 (failures only).
- **Sync vs. async:** a sync call (HTTP/gRPC) is a solid grey line. A Kafka event is a dashed blue line. Push delivery to phones is a dotted line. A legend sits above the diagram.

**Things I added or assumed**
- **Below the diagram:** a table of all steps (18 normal + 9 failure), a timeline of the rider retries (search radius widens from 1 km to 3 km, 10-minute timeout), and a topic table showing who publishes, who subscribes, and the order status after each topic.
- **Two extras not in your list:**
  - the `payment.failed` and `dispatch.timeout` topics, which the two failure paths need;
  - "푸시 서비스 (FCM·APNs)" in the external zone, so push notifications have somewhere to go.
- **Example numbers:** GPS every 5 seconds, Redis TTL 30 seconds, retry every 2 minutes × 5, 10-minute timeout, settlement batch at 04:00. These are illustrative values, and the page says so.