Both endings render correctly. I've finished the page.

**Output:** `<work>\explainer__baseline__opus__high\hankki-dispatch.html`. It's a single file that opens straight in a browser and needs no internet connection.

I checked the first screen, the successful assignment (step 8) and the refund ending (step 9) with headless Chrome screenshots. In the score section, I confirmed visually only the initial "거리만" state. The order changes at the later stages, the playback buttons and keyboard use weren't checked in a real browser.

## Page layout

**1. 결론 (맨 위)**
- 핵심 한 줄: "가장 가까운 라이더가 아니라 가장 잘 맞는 라이더에게, 한 명씩 30초씩 차례로 묻는다."
- 카드 3장: 점수 순서(40/30/20/10), 막혔을 때 규칙(30초 · 3명 연속 거절 · 1.5→3km), 10분 안전장치.
- 예시 결과 요약: 가장 가까운 A가 3순위로 밀리고, 1분 9초 만에 D에게 배정됩니다.

**2. 단계별 시뮬레이션**
- 화면 구성: 가게를 중심으로 반경 원과 라이더 4명을 그린 지도, 시계, 10분 타이머 막대, 연속 거절 카운터(●●○), 후보 순위표.
- 조작: 이전/다음, 재생, 단계 점 클릭, 키보드 ← →.
- 제안 단계에서는 라이더 주위의 30초 카운트다운 링이 줄어들며 거절이나 무응답, 수락으로 바뀝니다.
- 흐름: 주문 접수 → 1.5km 탐색(A·B·C) → 점수순 정렬(B 78.7 › C 72.4 › A 57.0) → B 거절 → C 30초 무응답 → A 거절 → 3명 연속 거절로 3km 확대(D 발견) → D 수락.
- 결말 토글: "10분 초과"를 고르면 D도 거절하고 12:10:00에 고객 알림과 전액 환불로 끝나는 결말을 볼 수 있습니다.

**3. 점수가 순위를 바꾸는 과정**
- ① 거리만 → ② +픽업 대기 → ③ +배달 수 → ④ +수락률 순서로 기준을 하나씩 더할 때마다 막대가 쌓이고 행 순서가 바뀝니다. ▲▼ 표시로 순위 변화를 보여줍니다.
- 순위는 A 1위 → C 1위(A 3위로) → B 1위로 두 번 뒤집힙니다.
- 라이더 4명의 원래 값, 환산 점수, 비중을 곱한 값을 모두 담은 계산표도 펼쳐 볼 수 있습니다.

**4. 규칙 6개와 해당 장면**
- 각 규칙의 "장면 보기"를 누르면 시뮬레이션의 해당 단계로 바로 이동합니다.
- 용어 풀이와, 이 설명에서 둔 가정을 따로 정리했습니다.

## 규칙에 없어서 제가 정한 부분
페이지에도 적어 두었습니다.
- 각 기준을 0~100점으로 바꾸는 식은 설명용 예시입니다. 거리는 `100−30×km`, 픽업 대기는 `100−10×분`, 배달 수는 0건 100점·1건 60점·2건 20점, 수락률은 그대로 씁니다.
- 30초 무응답은 연속 거절 횟수에 포함했습니다.
- 반경을 넓혀 다시 찾을 때, 이미 거절한 라이더는 후보에서 뺐습니다.