// Product dimensions in millimetres. Shared by the offline mesher (tools/build-mesh.mjs)
// and by the shaders, so the engraved lines always sit exactly on the modelled surface.

export const BUD = {
  // blade: the grained metal face of the bud, a tapered capsule in the XY plane, facing +Z
  topY: 7.5, rTop: 5.5, botY: -18, rBot: 3.3,
  zFace: 1.9, domeX: 15, domeY: 300, domeYc: -3,
  // the polished "stone" set in the blade; the grain flows around it
  stoneR: 3.05, stoneGap: 0.17,
  // lowest point when the bud stands upright
  footY: -21.3,
  // nozzle axis (toward the ear canal)
  nozzleEnd: [4.6, 9.3, -17.2], nozzleDir: [0.4, 0.25, -0.8817],
};

export const CASE = {
  // pebble: superellipse outline (a, b, n), dome above the seam, bowl below it
  a: 32, b: 26, n: 2.5, cTop: 11.5, cBot: 17, mTop: 2.3, mBot: 2.5,
  wall: 2.1,
  // polished stone set off-centre in the lid
  stone: [-9.5, 4.5], stoneR: 4.1, stoneGap: 0.2,
  // hinge line (x axis) in case space
  hingeY: 0.0, hingeZ: -23.2,
  deckY: -1.5,
  // where the buds rest: bud +Z points up, bud +Y points to the back
  budX: 12.8, budY: 0.9, budZ: -3.6,
};

// height of the pebble's outer surface above the seam at (x, z)
export function lidHeight(x, z, C = CASE) {
  const r = Math.pow(Math.pow(Math.abs(x / C.a), C.n) + Math.pow(Math.abs(z / C.b), C.n), 1 / C.n);
  return r >= 1 ? 0 : C.cTop * Math.pow(1 - Math.pow(r, C.mTop), 1 / C.mTop);
}

// position and normal of the stone on the lid
export function lidStoneFrame(C = CASE) {
  const [x, z] = C.stone, e = 1e-3;
  const y = lidHeight(x, z, C);
  const dx = (lidHeight(x + e, z, C) - lidHeight(x - e, z, C)) / (2 * e);
  const dz = (lidHeight(x, z + e, C) - lidHeight(x, z - e, C)) / (2 * e);
  const l = Math.hypot(dx, 1, dz);
  return { p: [x, y, z], n: [-dx / l, 1 / l, -dz / l] };
}
