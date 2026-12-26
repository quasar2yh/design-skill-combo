// The 20-second gag. Every function here is a pure function of trailer time t (seekable, loopable).
//  0.0  wide: hungry chick waddles in, tummy rumbles          (S1)
//  3.2  close: sniff… a FISH! eyes pop, happy hops, drool      (S2)
//  5.4  side track: tiptoe sneak, fish flops → freeze           (S3)
//  8.6  low front: butt wiggle, superman dive, fish jumps away  (S4)
// 10.4  side: belly slide stops at the edge, fish lands on top, teeter, relief, fish hops → SPLASH (S5)
// 13.2  close at the hole: pop up, spout, shake, fish bonks him and escapes into the hole (S6)
// 16.6  high angle: soggy chick looks up at us, tummy rumbles, end card, fade (S7)
import * as THREE from 'three';
import { basePose } from './penguin.js';
import { baseFish } from './fish.js';
import { clamp, lerp, win, smooth, sstep, easeOutCubic, easeInQuad, easeInOut, easeOutBack, spring, bump, hop, env } from './util.js';
import { HOLE, WATER_Y } from './world.js';

export const DURATION = 20;
const PI = Math.PI;

const BLINKS = [2.25, 5.15, 8.25, 11.2, 15.2, 16.35, 17.75, 19.1];
function blink(t) { let b = 0; for (const s of BLINKS) b = Math.max(b, bump(t, s, s + 0.16)); return b; }

// pivot rotation in the world x-y plane (penguin facing +x): rotate feet origin O about C by "head-down" angle dp
function pivot(P, O, C, dp) {
  const vx = O.x - C.x, vy = O.y - C.y, a = -dp;
  P.x = C.x + vx * Math.cos(a) - vy * Math.sin(a);
  P.y = C.y + vx * Math.sin(a) + vy * Math.cos(a);
}

// ---------------------------------------------------------------- penguin
export function penguinPose(t) {
  const P = basePose();
  P.z = -0.1;

  if (t < 3.2) {                                   // ---- waddle in, hungry
    const u = win(t, 0, 3.05);
    const f = 0.55 * u + 0.45 * (1 - (1 - u) * (1 - u));
    P.x = lerp(-6.2, -1.8, f);
    const moving = 1 - sstep(2.75, 3.12, t);
    const ph = ((P.x + 6.2) / 0.34) * PI;
    const s = Math.sin(ph);
    P.roll = s * 0.17 * moving;
    P.y = Math.abs(s) * 0.075 * moving;
    P.footL = Math.max(0, s) * 0.12 * moving; P.footR = Math.max(0, -s) * 0.12 * moving;
    P.footLp = P.footL * 2.5; P.footRp = P.footR * 2.5;
    P.flL = 0.22 + Math.max(0, s) * 0.3 * moving; P.flR = 0.22 + Math.max(0, -s) * 0.3 * moving;
    P.pitch = 0.07; P.headPitch = 0.12; P.lid = 0.42; P.headRoll = -s * 0.06 * moving;
    // tummy rumble: flippers on the belly, belly wobbles
    const g = env(t, 1.6, 2.85, 0.18);
    P.flLx = lerp(P.flLx, -0.75, g); P.flRx = lerp(P.flRx, -0.75, g);
    P.flL = lerp(P.flL, 0.42, g); P.flR = lerp(P.flR, 0.42, g);
    P.sq *= 1 + Math.sin(t * 36) * 0.04 * g; P.wide = 1 + Math.sin(t * 36 + 1.3) * 0.035 * g;
    P.lid = lerp(P.lid, 0.6, g); P.headPitch += 0.18 * g; P.beak = 0.12 * g;
    // a sigh as it stops
    P.sq *= 1 - 0.05 * bump(t, 2.95, 3.2);
  } else if (t < 5.4) {                            // ---- sniff, spot the fish, excitement
    P.x = -1.8;
    const sn = env(t, 3.2, 3.64, 0.08);
    P.headPitch = lerp(0.12, -0.25, sn); P.headBob = Math.sin(t * 44) * 0.014 * sn;
    P.lid = 0.42 * (1 - sstep(3.58, 3.66, t));
    const pop = spring(win(t, 3.64, 4.8), 5, 20);
    P.eye = 1 + 0.55 * pop;
    P.y = hop(t, 3.64, 3.84, 0.12);
    P.sq = 1 + 0.14 * bump(t, 3.64, 3.8) - 0.12 * bump(t, 3.8, 3.92);
    // two happy hops
    const h1 = hop(t, 3.98, 4.3, 0.34), h2 = hop(t, 4.34, 4.64, 0.26);
    P.y += h1 + h2;
    P.sq += 0.12 * (bump(t, 4.0, 4.28) + bump(t, 4.36, 4.62)) - 0.2 * (bump(t, 3.9, 4.0) + bump(t, 4.26, 4.36) + bump(t, 4.6, 4.76));
    const fl = env(t, 3.94, 4.7, 0.06);
    P.flL = P.flR = 0.2 + fl * (1.15 + 0.45 * Math.sin(t * 46));
    P.headPitch = lerp(P.headPitch, -0.12, sstep(3.7, 3.8, t));
    P.footLp = P.footRp = -0.4 * (h1 + h2) * 2;
    // dreamy drool
    const dr = sstep(4.68, 4.85, t);
    P.eye = lerp(P.eye, 1.38, dr);
    P.beak = Math.max(0.45 * bump(t, 3.64, 4.0), dr * (0.5 + 0.08 * Math.sin(t * 9)));
    P.roll = Math.sin((t - 4.7) * 5.2) * 0.08 * dr;
    P.headRoll = Math.sin((t - 4.7) * 5.2 + 0.5) * 0.14 * dr;
    P.blush = dr; P.headYaw = 0.12;
    P.flL = lerp(P.flL, 0.65, dr); P.flR = lerp(P.flR, 0.65, dr);
  } else if (t < 8.6) {                            // ---- tiptoe sneak, freeze when the fish flops
    const st = t < 6.62 ? t : t < 7.12 ? 6.62 : t - 0.5;
    let prog = 0, liftL = 0, liftR = 0;
    for (let k = 0; k < 6; k++) {
      const s0 = 5.45 + k * 0.44, u = win(st, s0, s0 + 0.4);
      prog += smooth(u);
      const l = u > 0 && u < 1 ? Math.sin(PI * u) : 0;
      if (k % 2 === 0) liftL = l; else liftR = l;
    }
    P.x = -1.8 + 0.2 * prog;
    P.footL = liftL * 0.27; P.footR = liftR * 0.27;
    P.footLp = liftL * 0.7; P.footRp = liftR * 0.7;
    const inn = sstep(5.4, 5.6, t);
    P.y = (0.04 + (liftL + liftR) * 0.07) * inn;
    P.roll = (liftL - liftR) * 0.13;
    P.pitch = 0.24 * inn; P.headPitch = 0.1;
    P.flL = P.flR = lerp(0.2, 1.05, inn); P.flLx = P.flRx = 0.55 * inn;
    P.flL += Math.sin(st * 11) * 0.06; P.flR -= Math.sin(st * 11) * 0.06;
    P.lid = 0.38; P.pupX = 0.018 * Math.sin(st * 3.2);
    // the freeze: eyes to camera, sweat
    const fz = env(t, 6.62, 7.12, 0.05);
    const look = env(t, 6.7, 7.08, 0.05);
    P.eye = 1 + 0.3 * fz; P.lid = lerp(P.lid, 0, fz);
    P.headYaw = -1.0 * look; P.headPitch = lerp(0.1, -0.05, look);
    P.sweat = spring(win(t, 6.68, 7.0), 6, 18) * (1 - sstep(7.6, 7.9, t));
    P.sweatSlide = win(t, 6.8, 7.8);
    P.yaw = 1.25;
  } else if (t < 9.2) {                            // ---- crouch: butt wiggle, squash, determined
    P.x = -0.6;
    P.yaw = lerp(1.25, PI / 2, sstep(8.6, 9.0, t));
    const wig = env(t, 8.6, 8.95, 0.05);
    P.roll = Math.sin((t - 8.6) * 38) * 0.14 * wig;
    P.pitch = 0.3 + 0.12 * sstep(8.8, 9.15, t);
    P.sq = 1 - 0.3 * sstep(8.85, 9.17, t); P.wide = 1 + 0.12 * sstep(8.85, 9.17, t);
    P.flL = P.flR = 0.55; P.flLx = P.flRx = 1.15 * sstep(8.8, 9.15, t);
    P.lid = 0.4; P.eye = 1.12; P.headPitch = -0.12; P.y = 0;
  } else if (t < 9.9) {                            // ---- superman dive
    const u = win(t, 9.2, 9.9);
    P.yaw = PI / 2;
    P.x = lerp(-0.6, 0.6, u);
    P.y = 4 * 1.05 * u * (1 - u) + 0.46 * smooth(win(u, 0.45, 1.0));
    P.pitch = lerp(0.42, PI / 2, easeInOut(win(t, 9.2, 9.62)));
    P.sq = t < 9.32 ? lerp(0.7, 1.22, easeOutCubic(win(t, 9.2, 9.32))) : lerp(1.22, 1.0, win(t, 9.32, 9.62));
    P.flL = P.flR = 0.3; P.flLx = P.flRx = 1.7;
    P.footLp = P.footRp = 0.9;
    P.beak = 0.95; P.eye = 1.28; P.headPitch = -0.85 * sstep(9.25, 9.6, t);
  } else if (t < 10.7) {                           // ---- belly slide
    const u = win(t, 9.9, 10.7);
    P.yaw = PI / 2; P.pitch = PI / 2;
    P.x = 0.6 + 1.15 * easeOutCubic(u);
    const imp = bump(t, 9.9, 10.1);
    P.y = 0.46 - 0.1 * imp;
    P.thick = 1 - 0.25 * imp; P.wide = 1 + 0.15 * imp;
    P.flL = P.flR = lerp(0.3, 1.45, sstep(9.9, 10.15, t)); P.flLx = P.flRx = lerp(1.7, 0.2, sstep(9.9, 10.15, t));
    P.footLp = 0.6 + 0.35 * Math.sin(t * 30); P.footRp = 0.6 - 0.35 * Math.sin(t * 30);
    P.headPitch = -0.85; P.beak = lerp(0.95, 0.35, sstep(9.95, 10.3, t)); P.eye = 1.2;
    P.headYaw = -0.8 * sstep(10.2, 10.6, t);      // turn the face to the lens
    P.headPitch = lerp(-0.85, -0.45, sstep(10.2, 10.6, t));
  } else if (t < 12.42) {                          // ---- teeter on the edge, relief
    const tau = t - 10.7;
    P.yaw = PI / 2;
    const calm = sstep(11.75, 12.1, t);
    const dp = (0.34 * Math.sin(tau * 11.5) * Math.exp(-tau * 1.25)) * (1 - calm) + 0.05 * (1 - calm);
    pivot(P, { x: 1.75, y: 0.46 }, { x: 2.3, y: 0.46 }, dp);
    P.pitch = PI / 2 + dp; P.dp = dp;
    const wind = env(t, 10.7, 11.85, 0.1);
    P.flL = P.flR = lerp(1.45, 0.4, wind);
    P.flLx = lerp(0.2, -tau * 14, wind); P.flRx = lerp(0.2, -tau * 14 + PI, wind);
    P.footLp = 0.5 + 0.7 * Math.sin(tau * 24) * wind; P.footRp = 0.5 - 0.7 * Math.sin(tau * 24) * wind;
    P.headPitch = -0.45; P.headYaw = -0.8; P.eye = lerp(1.2, 1.35, wind); P.pupY = -0.02 * wind;
    P.beak = 0.55 * wind + 0.12 * Math.sin(t * 30) * wind;
    // relief: eyes closed (^ ^), little sigh
    const rel = env(t, 11.95, 12.42, 0.06);
    P.lid = Math.max(blink(t), rel); P.beak = Math.max(P.beak * (1 - rel), 0.22 * rel);
    P.sq = 1 - 0.05 * bump(t, 11.95, 12.3);
    if (rel > 0) { P.flL = P.flR = lerp(P.flL, 1.2, rel); P.flLx = P.flRx = lerp(P.flLx, 0.3, rel); }
    P.blinkDone = true;
  } else if (t < 12.95) {                          // ---- tipped in by the fish
    P.yaw = PI / 2;
    const dp = 1.9 * easeInQuad(win(t, 12.42, 12.78));
    const C = { x: 2.3 + 1.25 * smooth(win(t, 12.45, 12.85)), y: 0.46 - 2.8 * easeInQuad(win(t, 12.55, 12.95)) };
    pivot(P, { x: C.x - 0.55, y: C.y }, C, dp);
    P.pitch = PI / 2 + dp;
    P.flL = P.flR = lerp(1.2, 2.6, sstep(12.42, 12.52, t)); P.flLx = Math.sin(t * 40) * 0.6; P.flRx = -Math.sin(t * 40) * 0.6;
    P.footLp = 0.9 * Math.sin(t * 34); P.footRp = -0.9 * Math.sin(t * 34);
    P.eye = 1.45; P.beak = 1; P.headPitch = -0.45; P.headYaw = -0.8;
    P.blinkDone = true;
  } else if (t < 13.8) {                           // ---- under water
    P.visible = false; P.x = HOLE.x; P.y = -3;
  } else {                                         // ---- in the hole
    P.x = HOLE.x; P.z = 0.0; P.yaw = -0.15;
    const rise = easeOutBack(win(t, 13.8, 14.12), 2.2);
    P.y = lerp(-2.0, -0.6, rise) + 0.022 * Math.sin(t * 3.1);
    P.sq = 1 + 0.18 * bump(t, 13.8, 14.05) - 0.08 * bump(t, 14.05, 14.2);
    P.flL = P.flR = 0.95 + 0.2 * Math.sin(t * 6);
    P.flLx = -0.25; P.flRx = -0.25;
    // cheeks puffed, then water spout
    const puff = bump(t, 13.9, 14.12);
    P.wide = 1 + 0.06 * puff; P.blush = puff;
    const sp = env(t, 14.06, 14.48, 0.05);
    P.headPitch = -0.5 * sp; P.beak = 0.95 * sp;
    P.lid = Math.max(0.9 * env(t, 13.85, 14.5, 0.05), 0);
    // head shake (brrr)
    const sh = env(t, 14.52, 15.02, 0.06);
    P.headYaw = Math.sin((t - 14.52) * 48) * 0.55 * sh;
    P.headRoll = Math.sin((t - 14.52) * 48 + 1.2) * 0.12 * sh;
    P.flL += sh * 0.6 * Math.sin(t * 50); P.flR -= sh * 0.6 * Math.sin(t * 50);
    if (sh > 0.01) P.lid = 1;
    // look at the smug fish (to his right, -x), then up as it jumps
    const lf = sstep(15.02, 15.2, t) * (1 - sstep(15.55, 15.62, t));
    P.headYaw += -0.6 * lf; P.pupX = -0.02 * lf;
    const up = env(t, 15.3, 15.62, 0.06);
    P.headPitch += -0.45 * up; P.eye = 1 + 0.35 * Math.max(up, lf * 0.5);
    // BONK
    const bk = bump(t, 15.6, 15.86);
    P.sq -= 0.32 * bk; P.wide = 1 + 0.18 * bk; P.y -= 0.12 * bump(t, 15.6, 15.95);
    if (t > 15.6 && t < 15.95) P.lid = 1;
    // dizzy, then look where the fish went
    const dz = env(t, 15.9, 16.6, 0.1);
    P.headRoll += Math.sin(t * 7) * 0.16 * dz; P.lid = Math.max(P.lid, 0.45 * dz);
    const down = sstep(16.05, 16.3, t) * (1 - sstep(16.55, 16.8, t));
    P.headYaw += 0.55 * down; P.headPitch += 0.4 * down; P.beak = Math.max(P.beak, 0.3 * down);
    // high-angle finale: looks up into the lens, teary
    const fin = sstep(16.7, 17.0, t);
    P.headPitch = lerp(P.headPitch, -0.62, fin); P.headYaw = lerp(P.headYaw, 0.1, fin);
    P.eye = lerp(P.eye, 1.32, fin); P.lid = lerp(P.lid, 0.12, fin);
    P.beak = lerp(P.beak, 0.12 + 0.1 * Math.max(0, Math.sin(t * 24)) * env(t, 17.1, 18.1, 0.1), fin);
    P.tear = sstep(17.25, 17.5, t); P.tearSlide = win(t, 17.5, 19.4) * 0.8;
    P.flL = lerp(P.flL, 0.7 + 0.15 * Math.sin(t * 4), fin); P.flR = lerp(P.flR, 0.7 + 0.15 * Math.sin(t * 4 + 1), fin);
    P.sq *= 1 + Math.sin(t * 34) * 0.03 * env(t, 17.1, 18.1, 0.1);
    P.sweat = fin * spring(win(t, 17.9, 18.3), 6, 16); P.sweatSlide = win(t, 18.0, 19.6) * 0.6;
  }
  if (!P.blinkDone && P.lid < 0.82) P.lid = Math.max(P.lid, blink(t));
  return P;
}

// ---------------------------------------------------------------- fish
const FISH0 = new THREE.Vector3(2.0, 0.155, 0.3);
const FISH1 = new THREE.Vector3(2.35, 0.155, 0.4);
const YAW0 = PI + 0.46, YAW1 = 2 * PI - 0.46;
const IDLE_HOPS = [[1.25, 0.32, 0.13], [2.55, 0.3, 0.09], [4.95, 0.3, 0.12], [6.5, 0.42, 0.34], [8.05, 0.3, 0.1]];

export function fishPose(t, A) {
  const F = baseFish();
  const tailIdle = Math.sin(t * 7) * 0.25;
  if (t < 9.55) {
    F.x = FISH0.x; F.z = FISH0.z; F.yaw = YAW0; F.roll = -0.22;
    let y = 0, flap = 0, squash = 0, curl = 0;
    for (const [s, d, h] of IDLE_HOPS) {
      y += hop(t, s, s + d, h);
      flap = Math.max(flap, env(t, s - 0.05, s + d, 0.04));
      squash += bump(t, s - 0.08, s) * 0.22 + bump(t, s + d, s + d + 0.12) * 0.22;
      curl += Math.sin(win(t, s, s + d) * PI * 2) * (h > 0.2 ? 0.7 : 0.4) * (t > s && t < s + d ? 1 : 0);
    }
    F.y = 0.155 + y; F.sq = 1 - squash; F.pitch = curl;
    F.tail = tailIdle + Math.sin(t * 42) * 0.8 * flap;
    F.lid = 0.3; F.look = 0.3;
    // notices the crouching penguin
    const wary = sstep(9.05, 9.2, t);
    F.lid = lerp(F.lid, 0.0, wary); F.sq -= 0.22 * sstep(9.3, 9.52, t);
    F.tail += Math.sin(t * 60) * 0.5 * wary;
  } else if (t < 10.35) {                          // spring straight up, back-flip, land on the penguin's back
    const u = win(t, 9.55, 10.35);
    const E = A.back(10.35);
    F.x = lerp(FISH0.x, E.x, u); F.z = lerp(FISH0.z, E.z, u);
    F.y = lerp(FISH0.y, E.y, u) + 4 * 1.65 * u * (1 - u);
    F.pitch = -2 * PI * easeInOut(win(u, 0.1, 0.85));
    F.yaw = lerp(YAW0, YAW1, easeInOut(win(u, 0.2, 0.9)));
    F.sq = 1 + 0.25 * bump(u, 0, 0.3); F.tail = Math.sin(t * 50) * 0.6; F.lid = 0; F.fin = 0.6;
  } else if (t < 12.42) {                          // surfing on the penguin
    const B = A.back(t);
    F.x = B.x; F.z = B.z; F.yaw = YAW1;
    F.y = B.y + hop(t, 12.24, 12.42, 0.24);
    F.sq = 1 - 0.28 * bump(t, 10.35, 10.52) + 0.15 * bump(t, 12.24, 12.42) - 0.2 * bump(t, 12.16, 12.24);
    F.pitch = -A.dp(t) * 0.75 + Math.sin(t * 9) * 0.05;
    F.roll = Math.sin(t * 6.5) * 0.12;
    F.tail = Math.sin(t * 9) * 0.5; F.fin = 0.5 + 0.5 * Math.sin(t * 14);
    F.lid = 0.5; F.look = 0.6;
  } else if (t < 12.95) {                          // hop off backwards onto the ice
    const u = win(t, 12.42, 12.95);
    const S = A.back(12.42);
    F.x = lerp(S.x, FISH1.x, u); F.z = lerp(S.z, FISH1.z, u);
    F.y = lerp(S.y, FISH1.y, u) + 4 * 0.6 * u * (1 - u);
    F.yaw = YAW1; F.pitch = 2 * PI * easeInOut(u);
    F.tail = Math.sin(t * 40) * 0.6; F.lid = 0.2;
  } else if (t < 15.3) {                           // smug on the ice
    F.x = FISH1.x; F.z = FISH1.z; F.yaw = YAW1;
    F.y = 0.155 + hop(t, 13.55, 13.83, 0.09);
    F.sq = 1 - 0.25 * bump(t, 12.95, 13.12) - 0.15 * bump(t, 13.83, 13.95);
    F.tail = tailIdle * 1.4; F.lid = 0.55; F.look = 0.5; F.roll = -0.15;
    const laugh = env(t, 14.55, 15.08, 0.06);     // shaking with laughter
    F.roll += Math.sin(t * 44) * 0.22 * laugh; F.y += Math.abs(Math.sin(t * 22)) * 0.05 * laugh; F.lid = lerp(F.lid, 1, laugh);
    F.pitch = 0.25 * laugh;
    F.sq -= 0.2 * sstep(15.1, 15.3, t);
  } else if (t < 15.6) {                           // jump onto his head
    const u = win(t, 15.3, 15.6), E = A.headTop(15.6);
    F.x = lerp(FISH1.x, E.x, u); F.z = lerp(FISH1.z, E.z, u);
    F.y = lerp(FISH1.y, E.y + 0.1, u) + 4 * 0.42 * u * (1 - u);
    F.yaw = YAW1; F.pitch = -0.6 * Math.sin(PI * u); F.tail = Math.sin(t * 50) * 0.7; F.lid = 0.3;
    F.sq = 1 + 0.2 * bump(u, 0, 0.4);
  } else if (t < 15.97) {                          // bounce off and dive into the hole
    const u = win(t, 15.6, 15.97), S = A.headTop(15.6);
    const W = new THREE.Vector3(4.08, WATER_Y, 0.32);
    F.x = lerp(S.x, W.x, u); F.z = lerp(S.z, W.z, u);
    F.y = lerp(S.y + 0.1, W.y, u) + 4 * 0.35 * u * (1 - u);
    F.yaw = YAW1; F.pitch = -PI * 0.55 * easeInQuad(u); F.tail = Math.sin(t * 50) * 0.7; F.lid = 0.5;
    F.sq = 1 - 0.3 * bump(u, 0, 0.25);
  } else if (t < 16.3) {
    const u = win(t, 15.97, 16.3);
    F.x = 4.15; F.z = 0.34; F.y = WATER_Y - u * 0.9; F.yaw = YAW1; F.pitch = -PI * 0.55; F.tail = Math.sin(t * 50) * 0.7;
  } else {
    F.visible = false;
  }
  return F;
}

// ---------------------------------------------------------------- camera
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SHOTS = [
  { name: 'S1 wide', t0: 0.0, t1: 3.2, hand: 1.0,
    cam: (u) => ({ pos: V(lerp(-0.9, -0.5, u), lerp(1.75, 1.5, u), lerp(8.2, 7.1, u)), look: V(lerp(-0.6, -0.4, u), 0.55, 0), fov: 38 }) },
  { name: 'S2 close', t0: 3.2, t1: 5.4, hand: 0.8,
    cam: (u, t) => {
      const crash = sstep(3.64, 3.71, t) * (1 - sstep(3.92, 4.18, t));
      return { pos: V(lerp(0.8, 0.68, u), 1.02, lerp(2.2, 2.0, u)), look: V(-1.8, lerp(0.95, 1.12, crash), -0.1), fov: lerp(33, 24, crash) - u * 2 };
    } },
  { name: 'S3 track', t0: 5.4, t1: 8.6, hand: 0.9,
    cam: (u, t, ctx) => {
      const px = ctx.pen.x;
      return { pos: V(px + 1.15, 0.66, 5.1), look: V(px + 1.65, 0.55, 0), fov: 34 };
    } },
  { name: 'S4 dive', t0: 8.6, t1: 10.4, hand: 1.1,
    cam: (u, t) => {
      const pan = sstep(9.3, 10.35, t);
      return { pos: V(3.05, 0.42, 2.55), look: V(lerp(0.0, 1.5, pan), lerp(0.62, 0.55, pan), lerp(0.0, 0.1, pan)), fov: lerp(36, 40, pan) };
    } },
  { name: 'S5 edge', t0: 10.4, t1: 13.2, hand: 0.9,
    cam: (u) => ({ pos: V(lerp(2.35, 2.55, u), lerp(1.15, 1.05, u), lerp(4.6, 4.15, u)), look: V(lerp(2.55, 2.75, u), 0.45, 0), fov: 32 }) },
  { name: 'S6 hole', t0: 13.2, t1: 16.6, hand: 0.8,
    cam: (u) => ({ pos: V(lerp(3.0, 3.1, u), 1.0, lerp(3.35, 3.1, u)), look: V(3.35, 0.42, 0), fov: 33 }) },
  { name: 'S7 high', t0: 16.6, t1: 20.0, hand: 0.5,
    cam: (u) => ({ pos: V(3.6, lerp(3.2, 4.3, easeInOut(u)), lerp(2.0, 2.75, easeInOut(u))), look: V(3.6, lerp(-0.05, 0.1, u), lerp(-0.05, -0.75, sstep(0.25, 0.5, u))), fov: lerp(30, 36, u) }) },
];

const IMPACTS = [[9.9, 0.06], [12.66, 0.08], [15.6, 0.05]];

export function cameraAt(t, ctx) {
  let s = SHOTS[SHOTS.length - 1];
  for (const sh of SHOTS) if (t >= sh.t0 && t < sh.t1) { s = sh; break; }
  const u = win(t, s.t0, s.t1);
  const c = s.cam(u, t, ctx);
  // operator's hand: slow unrelated sines, scaled per shot
  const h = s.hand;
  c.pos.x += (Math.sin(t * 0.73 + 1.1) * 0.018 + Math.sin(t * 1.9) * 0.006) * h;
  c.pos.y += (Math.sin(t * 0.61 + 2.3) * 0.014 + Math.sin(t * 2.3 + 0.4) * 0.005) * h;
  c.look.x += Math.sin(t * 0.5 + 0.2) * 0.02 * h;
  c.look.y += Math.sin(t * 0.83 + 1.7) * 0.015 * h;
  // impact shakes
  for (const [ti, a] of IMPACTS) {
    const tau = t - ti;
    if (tau > 0 && tau < 0.5) {
      const k = a * Math.exp(-tau * 9);
      c.pos.y += Math.sin(tau * 70) * k; c.pos.x += Math.sin(tau * 53 + 1) * k * 0.6;
    }
  }
  c.roll = Math.sin(t * 0.47 + 0.6) * 0.0035 * h;
  c.shot = s.name;
  return c;
}

// ---------------------------------------------------------------- captions (Korean, comic style)
// at: 'head' | 'belly' | 'fish' | 'hole' | 'splash2' | [sx, sy] (screen fraction)
export const CAPTIONS = [
  { text: '꼬르륵~', cls: 'sfx small pink', t0: 1.65, t1: 2.95, at: 'belly', dx: 8, dy: 2, rot: -8 },
  { text: '!', cls: 'sfx huge yellow', t0: 3.66, t1: 4.35, at: 'head', dx: 0, dy: -6.5, rot: 6 },
  { text: '생선이다~!', cls: 'bubble', t0: 4.15, t1: 5.35, at: 'head', dx: 9, dy: -8, rot: -3 },
  { text: '살금 살금…', cls: 'sfx small', t0: 5.6, t1: 6.6, at: [0.3, 0.84], rot: -4 },
  { text: '팔딱!', cls: 'sfx blue', t0: 6.5, t1: 7.1, at: 'fish', dx: 0, dy: -6, rot: 8 },
  { text: '얼음!', cls: 'bubble', t0: 6.72, t1: 7.12, at: 'head', dx: -6, dy: -7, rot: 4 },
  { text: '살금 살금…', cls: 'sfx small', t0: 7.2, t1: 8.4, at: [0.32, 0.84], rot: 3 },
  { text: '에잇!', cls: 'sfx big orange', t0: 9.08, t1: 9.7, at: 'head', dx: -6, dy: -9, rot: -10 },
  { text: '팔딱!', cls: 'sfx blue', t0: 9.5, t1: 10.05, at: 'fish', dx: 3, dy: -5, rot: -8 },
  { text: '쭈우욱~', cls: 'sfx', t0: 9.95, t1: 10.7, at: [0.34, 0.3], rot: -5 },
  { text: '휘청 휘청!', cls: 'sfx yellow', t0: 10.85, t1: 11.85, at: 'head', dx: 1, dy: -9, rot: 6 },
  { text: '휴~', cls: 'bubble', t0: 11.96, t1: 12.4, at: 'head', dx: -2, dy: -8, rot: 0 },
  { text: '통!', cls: 'sfx small blue', t0: 12.4, t1: 12.75, at: 'fish', dx: -4, dy: -4, rot: -8 },
  { text: '풍덩!', cls: 'sfx huge blue', t0: 12.66, t1: 13.55, at: 'hole', dx: 0, dy: -13, rot: -6 },
  { text: '푸하!', cls: 'sfx big', t0: 14.06, t1: 14.6, at: 'head', dx: 7, dy: -8, rot: 8 },
  { text: '부르르르', cls: 'sfx small', t0: 14.55, t1: 15.05, at: 'head', dx: -9, dy: -3, rot: -6 },
  { text: '콩!', cls: 'sfx big yellow', t0: 15.6, t1: 16.15, at: 'head', dx: -6, dy: -7, rot: -12 },
  { text: '퐁!', cls: 'sfx blue', t0: 15.97, t1: 16.55, at: 'splash2', dx: 4, dy: -9, rot: 10 },
  { text: '꼬르륵…', cls: 'sfx small pink', t0: 17.1, t1: 18.2, at: 'head', dx: 10, dy: 2, rot: 8 },
];
