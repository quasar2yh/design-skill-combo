I made a one-page HTML explainer: **`hankki-dispatch.html`** in the working folder. It opens straight in a browser and needs no internet connection. I only checked that the script has no syntax errors. I haven't opened it in a browser, so I haven't seen how it actually looks or behaves on screen.

**Page layout**

1. **Key point at the top.** The page opens with this line: "가장 가까운 라이더가 아니라, 음식을 가장 빨리·확실하게 가져갈 라이더에게 먼저 묻는다." Below it are three cards: how a rider is chosen (by score), how the offer works (one rider at a time, up to 30 seconds), and the safety rules (widen the radius after 3 failures, refund after 10 minutes).
2. **Following one order.** A map on the left shows the store, the 1.5km and 3km circles, and the riders. A panel on the right shows the elapsed time against the 10-minute refund limit, which rule applies, the consecutive-failure count (●●○), and the candidate list with each rider's status.
   - The 10 steps can be moved with Previous, Next, Play, the dots, or the ← → keys.
   - The example riders: A 민수 (450m), B 지영 (900m), C 현우 (1.2km) and D 서연 (2.1km), plus E and F, who are already delivering and are left out.
   - What happens: B declines (0:21) → C doesn't answer (0:51) → A declines, the third failure in a row (1:03) → the radius widens to 3km → D accepts. The rider is assigned at **1:24**.
3. **How the score changes the ranking.** Buttons add the four criteria one at a time: distance, then pickup wait, then deliveries in hand, then acceptance rate. The bars reorder with animation, and the first place changes from **A → C → B** as criteria are added. A table below shows each rider's raw values, the converted scores, and the weighted totals.
4. **The 6 rules in summary**, with a list of the assumptions I made.

**Assumptions I made where your rules didn't say**
- The 40/30/20/10 weights are yours, but the formulas that turn raw values into 0–100 points are my own invention for the example. The page says so.
- A 30-second no-response counts as a decline toward the "3 in a row" rule.
- When the radius widens, the failure count goes back to 0, and riders who already declined this order aren't offered it again.
- If riders keep declining even at 3km, the remaining candidates get offers in turn, and at the 10-minute mark the customer is refunded.