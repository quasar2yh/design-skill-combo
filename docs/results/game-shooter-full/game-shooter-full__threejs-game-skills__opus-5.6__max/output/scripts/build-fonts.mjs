/**
 * 화면에 실제로 쓰는 글자만 남긴 웹폰트를 만든다. (npm run fonts)
 * 소스의 문자열이 바뀌어 새 글자가 필요해지면 다시 실행한다.
 *
 * 두 글꼴 모두 SIL OFL 1.1이다. IBM Plex는 "Plex"가 예약 이름이라, 글자를 덜어낸 수정본에는
 * 그 이름을 쓸 수 없다. 그래서 내부 이름표도 "Deck UI"로 바꾼다.
 */
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fontverter from 'fontverter';
import subsetFont from 'subset-font';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'src/assets/fonts');

async function sources(dir) {
  const list = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) list.push(...(await sources(full)));
    else if (/\.(ts|html|css)$/.test(entry.name)) list.push(full);
  }
  return list;
}

const chars = new Set();
for (let c = 0x20; c < 0x7f; c += 1) chars.add(String.fromCharCode(c));
for (const file of await sources(path.join(root, 'src'))) {
  // 주석에만 있는 글자는 화면에 나오지 않으므로 뺀다
  const text = (await readFile(file, 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '').replace(/<!--[\s\S]*?-->/g, '');
  for (const ch of text) if (ch.codePointAt(0) >= 0x20) chars.add(ch);
}
const text = [...chars].sort().join('');

/** 글꼴 내부 이름표를 새로 쓴다 */
function rename(sfnt, family, style, copyright, license) {
  const view = new DataView(sfnt.buffer, sfnt.byteOffset, sfnt.byteLength);
  const count = view.getUint16(4);
  const tables = [];
  for (let i = 0; i < count; i += 1) {
    const o = 12 + i * 16;
    const tag = sfnt.toString('latin1', o, o + 4);
    const start = view.getUint32(o + 8);
    tables.push({ tag, data: Buffer.from(sfnt.subarray(start, start + view.getUint32(o + 12))) });
  }
  const names = [
    [0, copyright],
    [1, family],
    [2, style],
    [3, `${family}-${style};subset`],
    [4, `${family} ${style}`],
    [6, `${family.replace(/ /g, '')}-${style}`],
    [13, license],
    [14, 'https://openfontlicense.org'],
  ];
  const strings = names.map(([, s]) => {
    const b = Buffer.alloc(s.length * 2);
    for (let i = 0; i < s.length; i += 1) b.writeUInt16BE(s.charCodeAt(i), i * 2);
    return b;
  });
  const head = Buffer.alloc(6 + names.length * 12);
  head.writeUInt16BE(0, 0);
  head.writeUInt16BE(names.length, 2);
  head.writeUInt16BE(head.length, 4);
  let at = 0;
  names.forEach(([id], i) => {
    const o = 6 + i * 12;
    head.writeUInt16BE(3, o);
    head.writeUInt16BE(1, o + 2);
    head.writeUInt16BE(0x409, o + 4);
    head.writeUInt16BE(id, o + 6);
    head.writeUInt16BE(strings[i].length, o + 8);
    head.writeUInt16BE(at, o + 10);
    at += strings[i].length;
  });
  const nameTable = Buffer.concat([head, ...strings]);
  const existing = tables.find((t) => t.tag === 'name');
  if (existing) existing.data = nameTable;
  else tables.push({ tag: 'name', data: nameTable });
  tables.sort((a, b) => (a.tag < b.tag ? -1 : 1));

  const checksum = (b) => {
    let sum = 0;
    for (let i = 0; i < b.length; i += 4) {
      sum = (sum + (((b[i] << 24) | ((b[i + 1] ?? 0) << 16) | ((b[i + 2] ?? 0) << 8) | (b[i + 3] ?? 0)) >>> 0)) >>> 0;
    }
    return sum;
  };
  const headTable = tables.find((t) => t.tag === 'head');
  headTable.data.writeUInt32BE(0, 8);
  const n = tables.length;
  const dir = Buffer.alloc(12 + n * 16);
  sfnt.copy(dir, 0, 0, 4);
  const pow = 2 ** Math.floor(Math.log2(n));
  dir.writeUInt16BE(n, 4);
  dir.writeUInt16BE(pow * 16, 6);
  dir.writeUInt16BE(Math.log2(pow), 8);
  dir.writeUInt16BE(n * 16 - pow * 16, 10);
  let offset = dir.length;
  const body = [];
  tables.forEach((t, i) => {
    const o = 12 + i * 16;
    dir.write(t.tag, o, 4, 'latin1');
    dir.writeUInt32BE(checksum(t.data), o + 4);
    dir.writeUInt32BE(offset, o + 8);
    dir.writeUInt32BE(t.data.length, o + 12);
    const padded = Buffer.alloc(Math.ceil(t.data.length / 4) * 4);
    t.data.copy(padded);
    body.push(padded);
    offset += padded.length;
  });
  const font = Buffer.concat([dir, ...body]);
  const headAt = 12 + tables.indexOf(headTable) * 16;
  font.writeUInt32BE((0xb1b0afba - checksum(font)) >>> 0, font.readUInt32BE(headAt + 8) + 8);
  return font;
}

const OFL = 'This Font Software is licensed under the SIL Open Font License, Version 1.1.';
const PLEX = path.join(root, 'node_modules/@ibm/plex-sans-kr');
const GASOEK = path.join(root, 'node_modules/@expo-google-fonts/gasoek-one');
const jobs = [
  {
    from: path.join(GASOEK, '400Regular/GasoekOne_400Regular.ttf'), to: 'deck-display.woff2', family: 'Deck Display', style: 'Regular',
    copyright: 'Copyright 2022 The Gasoek Project Authors (https://github.com/JAMO-TYPEFACE/Gasoek). Subset of Gasoek One.',
  },
  {
    from: path.join(PLEX, 'fonts/complete/woff2/hinted/IBMPlexSansKR-Medium.woff2'), to: 'deck-ui-500.woff2', family: 'Deck UI', style: 'Medium',
    copyright: 'Copyright 2017 IBM Corp. Modified subset, renamed as required by the Reserved Font Name clause.',
  },
  {
    from: path.join(PLEX, 'fonts/complete/woff2/hinted/IBMPlexSansKR-Bold.woff2'), to: 'deck-ui-700.woff2', family: 'Deck UI', style: 'Bold',
    copyright: 'Copyright 2017 IBM Corp. Modified subset, renamed as required by the Reserved Font Name clause.',
  },
];

await mkdir(out, { recursive: true });
for (const job of jobs) {
  const sfnt = await fontverter.convert(await readFile(job.from), 'truetype');
  const subset = await subsetFont(sfnt, text, { targetFormat: 'truetype' });
  const renamed = rename(Buffer.from(subset), job.family, job.style, job.copyright, OFL);
  const woff2 = await fontverter.convert(renamed, 'woff2');
  await writeFile(path.join(out, job.to), woff2);
  console.log(`${job.to}  ${(woff2.length / 1024).toFixed(1)} KB`);
}
await copyFile(path.join(GASOEK, 'LICENSE_FONT'), path.join(out, 'OFL-GasoekOne.txt'));
await copyFile(path.join(PLEX, 'LICENSE.txt'), path.join(out, 'OFL-IBMPlexSansKR.txt'));
console.log(`글자 ${chars.size}개`);
