# 잠든 신전 — 20초 실시간 원테이크 (three.js)

정적 웹 서버로 이 폴더를 열면 `index.html`이 클릭 없이 바로 재생되고 20초마다 반복됩니다.
빌드 도구 없음(ES 모듈 그대로). three.js는 버전을 고정한 CDN(`three@0.188.0`, jsDelivr)에서 import map으로 불러옵니다.

```
python -m http.server 8000   # 또는 npx serve .
# → http://localhost:8000/
```

## 구성
| 파일 | 내용 |
|---|---|
| `index.html` | 16:9 무대, import map, 로딩 문구 |
| `js/timeline.js` | 카메라 스플라인(시간 매듭 Catmull-Rom, 위치·속도 연속), 렌즈/초점/조리개/노출/화이트 전환 — 모두 시간 T의 순수 함수 |
| `js/world.js` | 밀림·파사드·횃불 복도·돌문·원형 홀·제단·보물, 조명 큐(횃불 점화, 문빛, 금빛 반사) |
| `js/glsl.js` | 사암/이끼/부조/벽화/잎/금 셰이더, 횃불·빛기둥 조명, 안개와 해석적 산란(횃불 광륜·볼류메트릭 빛기둥) |
| `js/post.js` | MSAA HDR → 깊이 인식 모션 블러 → 타원 보케 DOF → 블룸 → 필름 패스(CA, 할레이션, Hable, 그레이드, 비네트, 그레인, 흰빛 전환) |
| `preview/` | 확인용 정지 프레임 |

## 디버그 URL 파라미터
- `?t=12.3` 해당 시각에 정지 · `?q=0.7` 해상도 배율 고정 · `?hq` 최대 2.1 MP
- `?cam=x,y,z,lx,ly,lz,hfov,focus` 자유 카메라

## 외부 자산 / 라이선스
- three.js r188 — MIT (CDN에서 로드, 폴더에 포함하지 않음)
- 3D simplex noise GLSL — Ashima Arts / Stefan Gustavson, MIT (`js/glsl.js`에 포함)
- 텍스처·모델·폰트 파일 없음: 모든 형태와 질감은 코드로 생성
