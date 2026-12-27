// Lay captured frames out on one JPEG sheet, each with a label under it. shots.mjs uses it for slides and steps of a
// deck and for the timed frames of a game or an animation scene; a video's frames go through the same code.

/** Eight timed frames on one 4×2 image, just under 2576px, the widest a Claude model reads at full resolution. */
export const TIMED_SHEET = { cols: 4, width: 2560, gap: 12, font: 24, quality: 80 };

/**
 * `items` are { buf, label } (a JPEG buffer and the text under it). `aspect` is the frames' width / height.
 * `open` gives a blank page to draw on, closed here. Writes `path` and returns the sheet's height.
 */
export async function sheet(open, items, { cols, path, width = 1440, aspect = 16 / 9, gap = 16, font = 15, quality = 74 }) {
  const w = Math.floor((width - gap * (cols + 1)) / cols);
  const page = await open();
  try {
    await page.setViewportSize({ width, height: 900 });
    await page.setContent(`<!doctype html><body style="margin:0;background:#e9e7e1;font:600 ${font}px system-ui,sans-serif">
      <div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:${gap}px;padding:${gap}px">${items.map((x) => `
        <figure style="margin:0"><img src="data:image/jpeg;base64,${x.buf.toString("base64")}" style="display:block;width:${w}px;height:${Math.round(w / aspect)}px;object-fit:contain;background:#fff;outline:1px solid #c9c5bb">
        <figcaption style="padding:5px 2px 0;color:#3b3934">${x.label}</figcaption></figure>`).join("")}
      </div>`);
    await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
    const height = Math.ceil(await page.evaluate(() => document.body.firstElementChild.getBoundingClientRect().height));
    await page.screenshot({ path, type: "jpeg", quality, fullPage: true, clip: { x: 0, y: 0, width, height } });
    return height;
  } finally {
    await page.close();
  }
}
