# 신전: 20초 원테이크

three.js로 만든 20초짜리 실시간 3D 장면입니다. 이 폴더를 정적 웹 서버로 열면 바로 재생되고 계속 반복합니다.

- 재생에 필요한 파일: `index.html`, `assets/` (모두 상대 경로, 외부 요청 없음)
- 다시 빌드: `npm install` 후 `npm run build` (`src/` → `assets/app.js`)

## 키

| 키 | 동작 |
|---|---|
| H | 촬영 정보 표시(시간, 렌즈, 카메라 위치, 돌문 크기, fps) |
| 스페이스 | 일시 정지 / 재생 |
| ← → | 0.5초 이동 (Shift와 함께 누르면 1/24초) |
| R | 처음부터 |
| F | 전체 화면 |

## 고칠 때 볼 곳

- `src/timeline.js`: 카메라 경로, 렌즈, 돌문 위치, 횃불이 켜지는 시각, 초점, 흰빛 이음새
- `src/layout.js`: 세트 치수
- `src/stone.js`, `src/post.js`: 돌 재질과 조명, 안개·심도·필름 보정

## 출처와 라이선스

| 쓴 곳 | 원본 | 라이선스 |
|---|---|---|
| 3D 엔진 | three.js 0.188.0 (npm) | MIT |
| 사암 `stone_*.webp/jpg` | Poly Haven: worn_rock_natural_01, rock_08, mossy_rock, rock_pitted_mossy | CC0 |
| 밀림 바닥 `ground*` | Poly Haven: forest_leaves_03 | CC0 |
| 나무껍질 `bark*` | Poly Haven: bark_brown_02 | CC0 |
| 이끼 `moss.webp` | ambientCG: Moss003 | CC0 |

텍스처는 원본을 줄이고 채널을 합친 가공본입니다. 부조, 벽화, 황금 가면, 식물, 불꽃은 모두 코드로 만들었습니다.
