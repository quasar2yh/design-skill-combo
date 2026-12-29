// 효과음 합성. 외부 음원 없이 파형을 직접 계산해 { 이름: Float32Array }로 돌려줍니다.
// 브라우저 기능을 쓰지 않으므로 Node에서도 그대로 돌려 볼 수 있습니다.
// 불러오는 화면이 멈추지 않도록 한 소리씩 나눠 계산합니다: for (const _ of synthesize(bank)) { … }

import { Rng, TAU, clamp, smoothstep } from '../util.js';

const { exp, sin, tanh, min, max, PI, abs } = Math;

const LP = 0;
const BP = 1;
const HP = 2;

/** 상태 변수 필터. 차단 주파수를 샘플마다 바꿔도 안정적입니다. */
function filter(sr) {
  let a = 0;
  let b = 0;
  return (x, cutoff, q, mode) => {
    const g = Math.tan((PI * min(cutoff, sr * 0.45)) / sr);
    const k = 1 / q;
    const a1 = 1 / (1 + g * (g + k));
    const v3 = x - b;
    const v1 = a1 * a + g * a1 * v3;
    const v2 = b + g * a1 * a + g * g * a1 * v3;
    a = 2 * v1 - a;
    b = 2 * v2 - b;
    return mode === LP ? v2 : mode === BP ? v1 : x - k * v1 - v2;
  };
}

/** 위상 누적 발진기: 주파수를 매 샘플 넘깁니다. */
function osc(sr) {
  let p = 0;
  return (f) => (p += f / sr);
}

const square = (p) => sin(TAU * p) + sin(TAU * 3 * p) / 3 + sin(TAU * 5 * p) / 5;
const saw = (p) => sin(TAU * p) - sin(TAU * 2 * p) / 2 + sin(TAU * 3 * p) / 3 - sin(TAU * 4 * p) / 4 + sin(TAU * 5 * p) / 5 - sin(TAU * 6 * p) / 6;

/** t0에서 시작해 attack 동안 커지고 이후 decay로 잦아드는 봉투 */
const env = (t, t0, attack, decay) => (t < t0 ? 0 : min(1, (t - t0) / attack) * exp(-max(0, t - t0 - attack) * decay));
/** t0~t1 동안 유지되는 봉투 */
const gate = (t, t0, t1, attack, release) => clamp((t - t0) / attack, 0, 1) * clamp((t1 - t) / release, 0, 1);

/** 금속음: 배음이 아닌 주파수 여러 개가 제각각 잦아듭니다. */
const metal = (t, partials, decay) => {
  let s = 0;
  for (let i = 0; i < partials.length; i++) s += sin(TAU * partials[i] * t + i * 1.7) * exp(-t * decay * (1 + i * 0.35)) * (1 / (1 + i * 0.45));
  return s;
};

export function* synthesize(bank, sr = 44100) {
  let seed = 11;
  const jobs = [];

  /** build(tools) => (t) => 샘플. drive는 부드러운 찌그러짐, peak는 최종 최대 크기 */
  const make = (name, seconds, peak, drive, build) => jobs.push(() => render(name, seconds, peak, drive, build));
  const render = (name, seconds, peak, drive, build) => {
    const n = Math.floor(seconds * sr);
    const out = new Float32Array(n);
    const rng = new Rng(seed++);
    const tools = { noise: () => rng.next() * 2 - 1, rng, filter: () => filter(sr), osc: () => osc(sr) };
    const fn = build(tools);
    let top = 1e-6;
    for (let i = 0; i < n; i++) {
      const v = tanh(fn(i / sr) * drive);
      out[i] = v;
      top = max(top, abs(v));
    }
    const fade = min(n, Math.floor(sr * 0.008));
    for (let i = 0; i < n; i++) out[i] *= (peak / top) * (i > n - fade ? (n - i) / fade : 1);
    bank[name] = out;
  };

  // ── 내 로봇 ──
  make('shoot', 0.14, 0.5, 1.4, ({ noise, filter, osc }) => {
    const o = osc();
    const low = osc();
    const hp = filter();
    return (t) =>
      square(o(230 + 1750 * exp(-t * 44))) * exp(-t * 36) * 0.5 +
      sin(TAU * low(62 + 150 * exp(-t * 40))) * exp(-t * 28) * 0.8 +
      hp(noise(), 4200, 0.7, HP) * exp(-t * 210) * 0.55;
  });

  make('dash', 0.38, 0.6, 1.2, ({ noise, filter, osc }) => {
    const bp = filter();
    const o = osc();
    return (t) => {
      const k = min(1, t / 0.28);
      return bp(noise(), 420 + 4300 * sin(PI * k) ** 1.3, 1.5, BP) * env(t, 0, 0.012, 8) * 1.5 + sin(TAU * o(230 + 1000 * k * k)) * env(t, 0, 0.01, 13) * 0.5;
    };
  });

  make('dashReady', 0.12, 0.3, 1, ({ osc }) => {
    const o = osc();
    return (t) => sin(TAU * o(t < 0.04 ? 1319 : 1976)) * (env(t, 0, 0.004, 40) * 0.7 + env(t, 0.04, 0.004, 38));
  });

  make('hurt', 0.62, 0.95, 1.8, ({ noise, filter, osc }) => {
    const lp = filter();
    const low = osc();
    const beep = osc();
    return (t) =>
      metal(t, [212, 337, 561, 889, 1423], 10) * 0.42 +
      lp(noise(), 500 + 4200 * exp(-t * 22), 0.8, LP) * exp(-t * 15) * 0.9 +
      sin(TAU * low(38 + 110 * exp(-t * 24))) * exp(-t * 9) * 1.0 +
      square(beep(740)) * (gate(t, 0.12, 0.21, 0.006, 0.02) + gate(t, 0.27, 0.38, 0.006, 0.03)) * 0.2;
  });

  make('lost', 1.9, 0.9, 1.5, ({ noise, filter, osc }) => {
    const lp = filter();
    const o = osc();
    const o2 = osc();
    const low = osc();
    const cut = osc();
    return (t) => {
      const f = 34 + 470 * exp(-t * 2.3);
      const stutter = 1 - 0.45 * smoothstep(0.6, 0.75, t) * (1 - tanh(5 * sin(TAU * cut(5 + 9 * exp(-max(0, t - 0.7) * 2)))));
      return (
        (saw(o(f)) + saw(o2(f * 1.011))) * 0.24 * smoothstep(0, 0.08, t) * exp(-t * 1.5) * stutter +
        lp(noise(), 130 + 5200 * exp(-t * 6), 0.8, LP) * exp(-t * 3.6) * 0.95 +
        sin(TAU * low(30 + 90 * exp(-t * 10))) * exp(-t * 3.4) * 0.9
      );
    };
  });

  // ── 명중과 처치 ──
  make('hit', 0.1, 0.42, 1.2, ({ noise, filter }) => {
    const hp = filter();
    return (t) => metal(t, [1870, 2790, 4130], 62) * 0.5 + sin(TAU * (300 + 180 * exp(-t * 60)) * t) * exp(-t * 55) * 0.6 + hp(noise(), 5200, 0.7, HP) * exp(-t * 330) * 0.8;
  });

  make('armor', 0.2, 0.34, 1, ({ noise, filter }) => {
    const hp = filter();
    return (t) => metal(t, [3520 + 260 * t, 5470, 7310], 30) * 0.55 + hp(noise(), 6500, 0.7, HP) * exp(-t * 420) * 0.6;
  });

  const blast = (name, seconds, peak, { bright, close, body, sub, tail, ticks }) =>
    make(name, seconds, peak, 1.7, ({ noise, filter, osc, rng }) => {
      const lp = filter();
      const low = osc();
      const bp = filter();
      // 파편이 바닥에 튀는 소리
      const hits = Array.from({ length: ticks }, () => ({ t: rng.range(0.05, seconds * 0.7), f: rng.range(1800, 5200), g: rng.range(0.3, 1) }));
      return (t) => {
        let click = 0;
        for (const h of hits) if (t >= h.t) click += sin(TAU * h.f * (t - h.t)) * exp(-(t - h.t) * 110) * h.g * exp(-t * 3);
        return (
          lp(noise(), body + bright * exp(-t * close), 0.75, LP) * env(t, 0, 0.0015, tail) * 1.25 +
          sin(TAU * low(sub + sub * 2.8 * exp(-t * 26))) * exp(-t * tail * 1.2) * 0.95 +
          bp(noise(), 1500, 1.2, BP) * exp(-t * 60) * 0.5 +
          click * 0.24
        );
      };
    });
  blast('kill', 0.55, 0.7, { bright: 6800, close: 14, body: 190, sub: 46, tail: 8.5, ticks: 7 });
  blast('killBig', 0.75, 0.8, { bright: 5200, close: 9, body: 150, sub: 38, tail: 6, ticks: 10 });
  blast('bossKill', 3.0, 1.0, { bright: 8200, close: 2.6, body: 90, sub: 27, tail: 1.5, ticks: 34 });

  // ── 웨이브와 강화 ──
  // 정거장 경보: 두 번 울리고 벽에 되돌아오는 울림이 남습니다.
  make('wave', 1.5, 0.62, 1.3, ({ filter, osc }) => {
    const a = osc();
    const b = osc();
    const lp = filter();
    const echo = new Float32Array(Math.floor(sr * 0.137));
    let w = 0;
    return (t) => {
      const f = t < 0.5 ? 311.1 : 370;
      const g = gate(t, 0, 0.4, 0.025, 0.09) + gate(t, 0.5, 1.02, 0.025, 0.16);
      const dry = lp((saw(a(f)) + saw(b(f * 1.498)) * 0.6) * g, 700 + 1500 * g, 1.1, LP) * 0.5;
      const back = echo[w];
      echo[w] = dry + back * 0.42;
      w = (w + 1) % echo.length;
      return dry + back * 0.5;
    };
  });

  make('waveBoss', 2.3, 0.8, 1.6, ({ noise, filter, osc }) => {
    const a = osc();
    const b = osc();
    const lp = filter();
    const rumble = filter();
    return (t) => {
      let g = 0;
      for (let i = 0; i < 3; i++) g += gate(t, i * 0.56, i * 0.56 + 0.42, 0.02, 0.1);
      const f = 220 - 24 * ((t % 0.56) / 0.56);
      return lp((saw(a(f)) + saw(b(f * 1.414))) * g, 500 + 1500 * g, 1.2, LP) * 0.5 + rumble(noise(), 95, 1.2, LP) * smoothstep(0, 1.1, t) * exp(-max(0, t - 1.4) * 3.5) * 2.4;
    };
  });

  const chime = (name, notes, step, decay, peak, extra) =>
    make(name, notes.length * step + 4.2 / decay, peak, 1, (tools) => {
      const more = extra ? extra(tools) : null;
      return (t) => {
        let s = 0;
        notes.forEach((f, i) => {
          const u = t - i * step;
          if (u > 0) s += (sin(TAU * f * u) + 0.32 * sin(TAU * 2 * f * u) * exp(-u * 6) + 0.14 * sin(TAU * 3.01 * f * u) * exp(-u * 14)) * env(u, 0, 0.004, decay);
        });
        return s * 0.4 + (more ? more(t) : 0);
      };
    });
  chime('clear', [523.3, 659.3, 784], 0.095, 5.5, 0.5);
  chime('pick', [659.3, 987.8], 0.075, 8, 0.55, ({ noise, filter, osc }) => {
    const hp = filter();
    const o = osc();
    return (t) => hp(noise(), 2600, 0.8, HP) * exp(-t * 130) * 0.5 + square(o(180 + 900 * min(1, t / 0.16))) * gate(t, 0, 0.16, 0.01, 0.05) * 0.1;
  });
  chime('won', [523.3, 659.3, 784, 1046.5, 1318.5, 1568], 0.115, 1.9, 0.7, ({ osc }) => {
    const a = osc();
    const b = osc();
    return (t) => (saw(a(130.8)) + saw(b(196.2))) * 0.1 * smoothstep(0, 0.5, t) * exp(-max(0, t - 0.9) * 1.7);
  });

  make('cards', 0.3, 0.34, 1, ({ noise, filter }) => {
    const bp = filter();
    const hp = filter();
    return (t) => {
      let s = bp(noise(), 900 + 2600 * min(1, t / 0.2), 1.1, BP) * gate(t, 0, 0.26, 0.03, 0.16) * 0.6;
      const n = hp(noise(), 3000, 0.8, HP);
      for (let i = 0; i < 3; i++) s += n * env(t, 0.05 + i * 0.07, 0.001, 150) * 0.8;
      return s;
    };
  });
  make('tick', 0.05, 0.2, 1, () => (t) => (sin(TAU * 1650 * t) + 0.4 * sin(TAU * 3100 * t)) * exp(-t * 120));

  // ── 저격 드론: 조준음이 점점 올라가다 '삑삑' 하면 0.3초 뒤에 발사 ──
  make('aim', 0.9, 0.34, 1, ({ osc }) => {
    const o = osc();
    const trem = osc();
    return (t) => {
      const k = t / 0.9;
      const p = o(560 + 620 * k * k);
      return (sin(TAU * p) + 0.25 * sin(TAU * 2 * p)) * (0.55 + 0.45 * sin(TAU * trem(9 + 17 * k))) * smoothstep(0, 0.12, t) * (0.45 + 0.55 * k);
    };
  });
  make('lock', 0.17, 0.5, 1.3, ({ osc }) => {
    const o = osc();
    return (t) => square(o(2093)) * (gate(t, 0, 0.055, 0.003, 0.012) + gate(t, 0.085, 0.15, 0.003, 0.02)) * 0.7;
  });
  make('sniperFire', 0.4, 0.7, 1.8, ({ noise, filter, osc }) => {
    const o = osc();
    const lp = filter();
    const hp = filter();
    return (t) => square(o(150 + 3000 * exp(-t * 34))) * exp(-t * 22) * 0.6 + hp(noise(), 3000, 0.7, HP) * exp(-t * 90) * 0.9 + lp(noise(), 300 + 2600 * exp(-t * 12), 0.8, LP) * exp(-t * 11) * 0.7;
  });

  // ── 보스 ──
  make('tellBarrage', 0.95, 0.5, 1.4, ({ osc, filter }) => {
    const a = osc();
    const b = osc();
    const lp = filter();
    return (t) => {
      const k = t / 0.95;
      const f = 130 * 2 ** (2.3 * k);
      return lp(saw(a(f)) + saw(b(f * 1.503)), 400 + 3200 * k * k, 2, LP) * smoothstep(0, 0.2, t) * (0.35 + 0.65 * k) * 0.5;
    };
  });
  make('tellCharge', 1.05, 0.62, 1.7, ({ osc, filter, noise }) => {
    const a = osc();
    const am = osc();
    const lp = filter();
    return (t) => {
      const k = t / 1.05;
      const f = 48 + 120 * k * k;
      return lp(saw(a(f)) * 1.1 + noise() * 0.35, 260 + 1800 * k * k, 1.4, LP) * (0.55 + 0.45 * tanh(4 * sin(TAU * am(11 + 26 * k)))) * smoothstep(0, 0.15, t) * (0.5 + 0.5 * k);
    };
  });
  make('tellSummon', 0.8, 0.45, 1.2, ({ osc }) => {
    const o = osc();
    const notes = [880, 1174.7, 988, 1318.5, 1108.7, 1568];
    return (t) => {
      const i = min(notes.length - 1, Math.floor(t / 0.12));
      return square(o(notes[i])) * env(t % 0.12, 0, 0.004, 24) * (t < 0.72 ? 1 : 0) * 0.6;
    };
  });
  make('ring', 0.34, 0.62, 1.6, ({ osc, noise, filter }) => {
    const o = osc();
    const lp = filter();
    return (t) => sin(TAU * o(74 + 420 * exp(-t * 30))) * exp(-t * 13) + lp(noise(), 2600, 0.8, LP) * exp(-t * 60) * 0.7;
  });
  make('charge', 0.85, 0.75, 1.6, ({ osc, noise, filter }) => {
    const o = osc();
    const lp = filter();
    return (t) => lp(noise(), 240 + 1700 * exp(-t * 3.2), 1.1, LP) * env(t, 0, 0.03, 3.4) * 1.3 + saw(o(68 + 30 * exp(-t * 5))) * env(t, 0, 0.02, 4) * 0.5;
  });
  make('crash', 1.1, 0.95, 1.9, ({ noise, filter, osc }) => {
    const lp = filter();
    const low = osc();
    return (t) => metal(t, [138, 221, 367, 583, 926, 1480], 5.5) * 0.5 + lp(noise(), 180 + 6200 * exp(-t * 11), 0.8, LP) * exp(-t * 7) * 1.1 + sin(TAU * low(34 + 100 * exp(-t * 20))) * exp(-t * 6);
  });
  // 장갑이 열리는 소리 + 공격 신호 두 음
  make('open', 0.62, 0.6, 1.2, ({ noise, filter }) => {
    const hp = filter();
    const cue = (u, f) => (u > 0 ? (sin(TAU * f * u) + 0.3 * sin(TAU * 2 * f * u)) * env(u, 0, 0.004, 9) : 0);
    return (t) => hp(noise(), 3200, 0.8, HP) * env(t, 0, 0.02, 8) * 0.4 + metal(t, [640, 1010, 1630], 34) * 0.4 + (cue(t - 0.05, 784) + cue(t - 0.15, 1174.7)) * 0.5;
  });

  // 반응로 웅웅거림: 4초 단위로 딱 떨어지는 주파수만 써서 이음매 없이 반복됩니다.
  jobs.push(() => {
    const n = Math.floor(4 * sr);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const slow = 0.8 + 0.2 * sin(TAU * 0.5 * t);
      out[i] = (sin(TAU * 49 * t) * 0.5 + sin(TAU * 98.25 * t) * 0.32 * slow + sin(TAU * 147 * t) * 0.16 + sin(TAU * 196.5 * t) * 0.09 * (0.6 + 0.4 * sin(TAU * 0.25 * t))) * 0.5;
    }
    bank.hum = out;
  });

  for (const job of jobs) {
    job();
    yield;
  }
}
