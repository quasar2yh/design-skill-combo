// Scene configuration grouped by perceptual role.
// Every value that shapes the image lives here so it can be inspected and tuned in one place.

const q = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');

export const QUERY = {
  seed: parseInt(q.get('seed') ?? '7', 10) || 7,
  // ?t=12.5 freezes the timeline at that second (deterministic stills)
  freeze: q.has('t') ? parseFloat(q.get('t')) : null,
  // ?post=0 renders the no-post baseline (direct tone-mapped output, no bloom / grade)
  post: q.get('post') !== '0',
  // ?debug=clay | sky | moss | canopy  (field / layer isolation views)
  debug: q.get('debug') ?? 'none',
  // ?q=low | auto | high
  quality: q.get('q') ?? 'auto',
  hud: q.has('hud'),
};

export const DEBUG_MODES = { none: 0, clay: 1, sky: 2, moss: 3, canopy: 4 };

const S = [-0.32, 0.9, 0.3];
const sl = Math.hypot(...S);

export const PARAMS = {
  timeline: {
    duration: 20,
    fadeIn: 0.8,     // black -> image at loop start
    fadeOut: 0.45,   // image -> black at loop end (hides the loop seam, not a cut)
    captionIn: 1.0,
    captionOut: 4.4,
  },

  // One authoritative sun: directional light, sky aureole, canopy shafts and the
  // chamber skylight beam are all derived from this vector.
  sun: {
    dir: S.map((v) => v / sl),
    color: [1.0, 0.86, 0.68],
    intensity: 6.2,
    shadowExtent: 45,
  },

  sky: {
    hemiSky: [0.52, 0.62, 0.50],
    hemiGround: [0.12, 0.11, 0.085],
    hemiIntensity: 2.1,
    ambientFloorInside: 0.018, // fraction of sky fill that leaks into the sealed interior
    canopyOcclusion: 0.72,     // how much the baked canopy density darkens under-canopy fill
    horizon: [1.25, 1.45, 1.25],
    zenith: [0.55, 0.78, 1.05],
  },

  // Eye adaptation, keyed by time (the camera moves from daylight into torch-lit dark).
  exposure: [
    [0.0, 0.95], [8.3, 0.95], [9.7, 1.9], [15.8, 2.2], [16.8, 1.6], [18.0, 1.12], [20.0, 1.05],
  ],

  fog: {
    exterior: { color: [0.11, 0.135, 0.095], density: 0.02 },
    interior: { color: [0.012, 0.009, 0.006], density: 0.035 },
    chamber: { color: [0.05, 0.03, 0.015], density: 0.03 },
  },

  torch: { // handheld torch carried by the (unseen) explorer
    color: [1.0, 0.58, 0.26],
    intensity: 6.5,
    distance: 16,
    offset: [0.55, 0.05, 0.05], // camera-space
    lightAt: 8.55, // seconds - flares up at the threshold
  },

  brazier: {
    color: [1.0, 0.55, 0.2],
    intensity: 11,
    distance: 15,
    igniteStart: 16.15,
    igniteStep: 0.42,
  },

  beam: {
    intensity: 300,
    skylight: 14,
    hazeStrength: 0.10,
  },

  shafts: {
    strength: 0.085,
    // Ground hit points of canopy light shafts (canopy is pruned along these rays).
    list: [
      { p: [-3.6, 0, 25.5], r: 1.2 },
      { p: [2.6, 0, 19.5], r: 0.9 },
      { p: [-1.2, 0, 13.0], r: 1.4 },
      { p: [5.0, 0, 29.0], r: 1.0 },
      { p: [-6.5, 0, 17.0], r: 1.6 },
      { p: [1.5, 0.3, 5.0], r: 1.1 },
      { p: [7.0, 0, 9.5], r: 1.3 },
      { p: [-9.0, 0, 6.0], r: 1.8 },
      { p: [-2.0, 2, 1.6], r: 0.8 },
    ],
  },

  post: {
    bloomStrength: 0.42,
    bloomRadius: 0.55,
    bloomThreshold: 1.6,
    vignette: 0.42,
    grain: 0.028,
  },

  dustEvent: { t: 10.55, crack: [0.25, 7.28, -10.4] },
};

export function qualityTier() {
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  switch (QUERY.quality) {
    case 'low':
      return { name: 'low', pixelRatio: 1, shadow: 2048, spotShadow: 1024, msaa: 0, density: 0.55 };
    case 'high':
      return { name: 'high', pixelRatio: Math.min(dpr, 2), shadow: 4096, spotShadow: 2048, msaa: 4, density: 1.0 };
    default:
      return { name: 'auto', pixelRatio: Math.min(dpr, 1.5), shadow: 4096, spotShadow: 2048, msaa: 4, density: 0.85 };
  }
}
