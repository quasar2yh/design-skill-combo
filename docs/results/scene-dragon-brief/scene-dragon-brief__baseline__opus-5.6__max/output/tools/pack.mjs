// 구운 형태를 스크립트 파일(assets/<이름>.js)로 쓴다: [머리말 길이] + JSON 머리말 + meshopt 덩어리들, 이것을 base64 로.
// fetch 로 읽는 .bin 과 달리 index.html 을 파일로 바로 열어도(file://) 읽힌다
import { writeFileSync } from 'node:fs';

export function writePack(name, head, chunks) {
  const h = Buffer.from(JSON.stringify(head)), out = Buffer.concat([Buffer.from(new Uint32Array([h.length]).buffer), h, ...chunks]);
  writeFileSync(new URL(`../assets/${name}.js`, import.meta.url), `(self.FILM_DATA ??= {}).${name} = "${out.toString('base64')}";\n`);
  return `assets/${name}.js ${(out.length / 1024).toFixed(0)} KB (base64 전)`;
}
