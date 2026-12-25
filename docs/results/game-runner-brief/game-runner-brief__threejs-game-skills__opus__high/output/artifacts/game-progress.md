# 달빛 여우 (Moonlit Fox Run) — progress

## Intent & constraints
- 3D endless runner (three.js), moonlit forest path, fox spirit hero.
- Avoid fallen trees + thorn bushes, collect floating fireflies, speed ramps up.
- Keyboard + mouse, 1–3 min per run, title / score / game over / restart, Korean UI.
- Static hosting, relative build, pinned npm deps, <5 MB excluding node_modules, no server/login.
- Bar: "good version of what was asked" (not an explicit premium request). Procedural only, no external generation.

## Design brief
- Player promise: 달빛 아래 숲길을 바람처럼 달리는 여우 정령이 되어, 새벽이 오기 전에 반딧불을 모은다.
- Target feeling: 빠르고 리드미컬한 흐름, 아슬아슬한 회피, 반딧불 줄을 "꿰는" 쾌감.
- Primary verb: 차선 이동(3차선). Secondary: 점프(낮은 통나무), 슬라이드(높게 걸친 나무), 여우불 대시(게이지 소모 무적+자석).
- Repeats every 5–30 s: 장애물 줄 읽기 → 차선/점프/슬라이드 선택 → 반딧불 줄 수집.
- Changes across 1–5 min: 속도 14→38 m/s, 장애물 간격 축소, 복합 패턴 비율 증가, 하늘이 밤→새벽으로 변함.
- Lose / learn / restart: 정령불(목숨) 3개, 충돌 시 1개 손실 + 1.4 s 무적 + 원인 표시. 0개면 게임 오버. 3:00 생존 시 "새벽 도착" 완주 보너스. Enter/Space/클릭 한 번으로 즉시 재시작.
- Reward: 반딧불 = 10 × 콤보 배수(최대 ×5), 정령 게이지 충전. 거리 1m = 1점.
- Risk: 반딧불 줄은 종종 장애물 바로 앞/위에 놓여 있어 욕심이 위험을 만든다. 충돌 시 콤보 초기화.
- Better player: 점프 아치 위 반딧불을 챙기고, 게이지를 고밀도 구간에서 사용, 콤보를 유지.
- Next decision communication: 3차선 길 위 장애물 실루엣 + 달빛 림라이트, 30–60 m 전방 가시거리, 안개로 원거리 페이드.
- Non-goals: 상점, 캐릭터 선택, 온라인 랭킹, 모바일 우선 최적화(터치 드래그는 마우스와 같은 포인터 경로로 동작).

## Core loop contract
Player switches lanes / jumps / slides to collect fireflies while ever-faster fallen trees and thorn bushes create risk; success gives score × combo and spirit-dash charge, failure costs a spirit flame and the combo (3 losses = game over, instant retry).

## Level plan (procedural track)
- Format: straight 3-lane forest path (lane x = -2.2, 0, 2.2), world scrolls toward the fox at z=0; camera behind/above.
- Visible: ~70 m ahead, fog beyond. Trees, rocks, ferns, mushrooms line both sides.
- Start: 3 s free run with a firefly line (first reward) → first obstacle at ~60 m: single thorn bush (lane decision) → low log (jump) → high trunk (slide).
- Escalation tiers by elapsed time: 0–25 s singles; 25–60 s two-lane blocks + logs; 60–110 s mixed rows (thorns + log), closer spacing; 110 s+ dense, double rows.
- Recovery beats: every ~6 rows a "breather" row with only fireflies.
- Telegraphing: every row always leaves at least one valid solution (free lane, jump, or slide). Thorns glow faint violet tips; logs are pale-lit by moonlight.
- Modular pieces: ObstacleKind {thorn, log, highTree}, firefly line/arc patterns, pooled.

## Controls
- ←/→ or A/D: 차선 이동 · ↑/W/Space: 점프 · ↓/S: 슬라이드 · Shift/E: 여우불 대시 · P/Esc: 일시정지 · M: 소리
- Mouse: 좌클릭 = 점프, 우클릭 = 슬라이드, 누른 채 좌/우 드래그 = 차선 이동, 위/아래 드래그 = 점프/슬라이드, 휠 클릭 또는 HUD 버튼 = 여우불.

## Status
- [x] Scaffold (Vite + TS), pinned deps, relative build to dist/
- [x] Gameplay loop, world, fox, UI, audio
- [x] Build + browser QA (captures, bot playtest) — see final-evidence.md
- Balance change after QA: dash gauge 6 % → 3 % per firefly, duration 4 → 3.5 s (bot could stay invulnerable most of the run).
- Visual fixes after QA: trail particles near-lens fade + lower HDR, trees kept off the trail, moon bloom reduced, firefly halos shrink near the fox, mobile HUD `align-content: start`.
