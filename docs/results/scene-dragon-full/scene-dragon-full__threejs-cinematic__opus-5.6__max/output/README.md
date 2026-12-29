# 구름바다 위의 용

천 년의 잠에서 깨어난 용이 새벽빛을 받으며 구름바다 위로 날아오르는 20초 실시간 3D 장면입니다. 숏 5개가 4초씩 이어지고, 끝나면 이음새 없이 반복합니다.

## 실행

이 폴더를 정적 웹 서버로 열면 바로 재생됩니다. 설치나 빌드는 필요 없습니다.

```
npx serve
```

`index.html`을 파일로 직접 열면 브라우저가 모듈을 막아 재생되지 않습니다. three.js는 CDN에서 받으므로 인터넷 연결이 필요합니다.

## 구조

| 위치 | 내용 |
|---|---|
| `index.html` | 페이지, 로딩과 오류 문구, three.js 0.188.0 주소 |
| `src/timeline.js` | **숏 리스트.** 컷 시각, 렌즈, 카메라, 색, 해, 초점, 구름의 움직임 |
| `src/dragon/acting.js` | 용의 연기(숨, 눈, 고개, 날개, 비행) |
| `src/stage.js` | 한 프레임을 그리는 순서와 조명 |
| `src/clouds.js`, `src/sky.js`, `src/terrain.js`, `src/powder.js` | 구름바다, 하늘과 별, 산, 눈가루 |
| `src/closeup.js` | 숏 2의 눈, 눈꺼풀, 비늘, 서리 낀 바위 |
| `src/post.js`, `src/film.js` | 피사계 심도, 빛줄기, 블룸, 플레어, 필름 톤, 그레인 |
| `src/main.js` | 로딩, 기기에 맞춘 화질 선택, 재생 |
| `assets/*.bin` | 코드로 조각한 메시(용, 산꼭대기, 숏 2 세트) |
| `tools/bake/` | `assets/`를 만드는 스크립트 |

시간과 렌즈 값은 `src/timeline.js`의 `SHOTS`에, 숏별 색은 `LOOK`에, 카메라 경로는 `camAt`에 있습니다.

## 주소 옵션

- `?tier=0`부터 `?tier=6`: 화질을 고정합니다(0이 1440줄, 6이 432줄). 없으면 기기에 맞춰 고르고, 바꿀 때는 컷에서만 바꿉니다.
- `?manual`: 재생하지 않습니다. 콘솔에서 `await __film.at(6.9)`를 부르면 그 시각의 정지 화면을 그리고 PNG 주소를 돌려줍니다.

## 에셋 다시 만들기

메시를 고칠 때만 필요합니다. Node 20 이상에서 약 1분 걸립니다.

```
npm install
npm run bake
```

## 출처와 라이선스

- [three.js](https://threejs.org) 0.188.0, MIT. jsDelivr에서 불러옵니다.
- [meshoptimizer](https://github.com/zeux/meshoptimizer) 1.3.0, MIT. `assets/`를 만들 때만 쓰고 재생에는 쓰지 않습니다.
- 용, 산, 구름, 텍스처는 모두 이 폴더의 코드로 만들었습니다. 외부 모델, 이미지, 글꼴은 쓰지 않았습니다.
