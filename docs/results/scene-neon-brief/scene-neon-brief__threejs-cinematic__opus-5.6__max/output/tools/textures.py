"""Procedural surface textures and the billboard moon. No photographs, everything is computed here.

usage: python tools/textures.py [preview_dir]
writes dist/assets/tex_albedo.webp, tex_normal.webp (vertical strips, one square per layer),
       tex_noise.webp (R rain streaks, G dirt, B blotches) and moon.webp
"""
import os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = 768
rs = np.random.RandomState(7)


def spectral(n, beta=2.0, lo=0, hi=1e9, seed=0, ax=1.0, ay=1.0):
    """Tileable noise: white noise shaped by 1/f^beta. ax, ay stretch the features."""
    r = np.random.RandomState(seed)
    f = np.fft.fft2(r.randn(n, n))
    fy = np.fft.fftfreq(n)[:, None] * n * ay
    fx = np.fft.fftfreq(n)[None, :] * n * ax
    k = np.sqrt(fx * fx + fy * fy)
    w = np.where(k > 0, 1.0 / np.maximum(k, 1e-6) ** (beta / 2), 0)
    w = w * (k >= lo) * (k <= hi)
    x = np.real(np.fft.ifft2(f * w))
    x -= x.mean()
    return x / (x.std() + 1e-9)


def n01(x, s=2.2):
    return np.clip(x / (2 * s) + 0.5, 0, 1)


def blur(x, sig):
    n = x.shape[0]
    f = np.fft.fft2(x)
    fy = np.fft.fftfreq(n)[:, None]
    fx = np.fft.fftfreq(n)[None, :]
    return np.real(np.fft.ifft2(f * np.exp(-2 * (np.pi ** 2) * sig * sig * (fx * fx + fy * fy))))


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def normal(h, strength):
    """h in metres-ish, returns nx, ny (y up, image row 0 is the top)."""
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.5
    nx, ny = -gx * strength, gy * strength
    l = np.sqrt(nx * nx + ny * ny + 1)
    return nx / l, ny / l


def worley(n, cells, seed=0, k=2):
    """Tileable F1, F2 distances in cell units plus cell id."""
    r = np.random.RandomState(seed)
    pts = r.rand(cells, cells, 2)
    ids = r.rand(cells, cells)
    yy, xx = np.mgrid[0:n, 0:n] / n * cells
    cy, cx = np.floor(yy).astype(int), np.floor(xx).astype(int)
    f1 = np.full((n, n), 9.0)
    f2 = np.full((n, n), 9.0)
    idm = np.zeros((n, n))
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            gy, gx = (cy + dy) % cells, (cx + dx) % cells
            p = pts[gy, gx]
            d = np.hypot(cy + dy + p[..., 0] - yy, cx + dx + p[..., 1] - xx)
            closer = d < f1
            f2 = np.where(closer, f1, np.minimum(f2, d))
            idm = np.where(closer, ids[gy, gx], idm)
            f1 = np.where(closer, d, f1)
    return f1, f2, idm


def cracks(n, cells, seed, width):
    f1, f2, _ = worley(n, cells, seed)
    w = spectral(n, 2.2, seed=seed + 1)
    f1b, f2b, _ = worley(n, cells, seed)
    e = (f2b - f1b)
    return np.clip(1 - e / width, 0, 1) * smooth(0.1, 0.9, n01(w))


yy, xx = np.mgrid[0:N, 0:N] / N  # 0..1, row 0 top
layers = []


def pack(col, h, strength, rough, cav=None):
    nx, ny = normal(h, strength)
    if cav is not None:
        col = col * cav[..., None]
    layers.append((np.clip(col, 0, 1), np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, np.clip(rough, 0, 1)], -1)))


def grey(v):
    return np.repeat(v[..., None], 3, -1)


MEAN = 0.526  # multiplied by 1.9 in the shader

# 0 FLAT: old paint, hairline scratches, sponge stains
big, fine = spectral(N, 2.4, seed=1), spectral(N, 1.0, 20, seed=2)
scr = np.maximum(spectral(N, 0.6, 30, seed=3, ax=0.12, ay=3.2), 0) ** 2
h = big * 0.25 + fine * 0.05
pack(grey(MEAN * (1 + 0.10 * big + 0.05 * fine - 0.04 * scr)), h, 0.9, 0.5 + 0.10 * big + 0.05 * scr)

# 1 TILE: small glazed facade tiles, 50 x 100 mm, stacked
rows, cols = 40, 20
v, u = yy * rows, xx * cols
iv, iu = np.floor(v).astype(int), np.floor(u).astype(int)
tid = np.random.RandomState(11).rand(rows, cols)[iv % rows, iu % cols]
til = np.random.RandomState(12).randn(rows, cols, 2)[iv % rows, iu % cols]
fu, fv = (u - iu), (v - iv)
ed = np.minimum(np.minimum(fu, 1 - fu) * 2.0, np.minimum(fv, 1 - fv))  # in units of tile height
face = smooth(0.035, 0.12, ed)
missing = tid > 0.988
hh = face * (1 - missing * 0.9) + 0.03 * (til[..., 0] * (fu - 0.5) + til[..., 1] * (fv - 0.5)) * face
tone = 1 + 0.16 * (tid - 0.5) + 0.07 * big
col = np.stack([tone, tone * (1 + 0.02 * (tid - 0.5)), tone * (1 - 0.05 * (tid - 0.5))], -1) * MEAN * 1.08
grout = np.array([0.50, 0.48, 0.44]) * 0.62
col = col * face[..., None] + grout * (1 - face[..., None])
col = np.where(missing[..., None], np.array([0.33, 0.31, 0.28]), col)
pack(col, hh + 0.015 * fine, 2.6, 0.42 * face + 0.85 * (1 - face) + missing * 0.3 + 0.06 * big)

# 2 BRICK: 200 x 66 mm running bond
rows, cols = 30, 10
v = yy * rows
iv = np.floor(v).astype(int)
u = xx * cols + 0.5 * (iv % 2)
iu = np.floor(u).astype(int)
bid = np.random.RandomState(21).rand(rows, cols)[iv % rows, iu % cols]
bid2 = np.random.RandomState(22).rand(rows, cols)[iv % rows, iu % cols]
fu, fv = u - iu, v - iv
wob = 0.012 * spectral(N, 1.4, 6, seed=23)
ed = np.minimum(np.minimum(fu, 1 - fu) * 3.0, np.minimum(fv, 1 - fv)) + wob
face = smooth(0.06, 0.16, ed)
pit = np.clip(spectral(N, 0.7, 40, seed=24) - 1.1, 0, 3)
hh = face * (0.85 + 0.15 * bid) - 0.10 * pit * face + 0.05 * spectral(N, 1.2, 12, seed=25) * (0.4 + 0.6 * (1 - face))
tone = (0.78 + 0.42 * bid) * (1 + 0.07 * spectral(N, 1.6, 8, seed=26))
brick = np.stack([tone * 1.05, tone * (0.94 - 0.10 * bid2), tone * (0.90 - 0.16 * bid2)], -1) * MEAN
burnt = (bid2 > 0.86)[..., None]
brick = np.where(burnt, brick * np.array([0.55, 0.55, 0.62]), brick)
mortar = np.array([0.46, 0.45, 0.43]) * (1 + 0.08 * fine[..., None])
pack(brick * face[..., None] + mortar * (1 - face[..., None]) * 0.9, hh, 2.8, 0.55 + 0.25 * (1 - face) + 0.05 * big, 1 - 0.25 * np.clip(pit, 0, 1))

# 3 CONCRETE: shutter-board joints, tie holes, blow holes, stains
bl = spectral(N, 2.6, seed=31)
pore = np.clip(spectral(N, 0.4, 70, seed=32) - 2.1, 0, 2)
joint = np.minimum(np.abs((yy * 2) % 1 - 0.5), 1) * 0
jy = np.minimum((yy * 2) % 1, 1 - (yy * 2) % 1) * N / 2
jx = np.minimum((xx * 1) % 1, 1 - (xx * 1) % 1) * N
jn = np.maximum(smooth(3.5, 0.8, jy), smooth(3.5, 0.8, jx))
hole = np.zeros((N, N))
for cy in (0.25, 0.75):
    for cx in (0.25, 0.75):
        d = np.hypot(yy - cy, xx - cx) * N
        hole = np.maximum(hole, smooth(9, 6, d))
ck = cracks(N, 5, 33, 0.02)
hh = 0.10 * bl + 0.05 * spectral(N, 1.1, 24, seed=34) - 0.5 * jn - 0.8 * hole - 0.35 * np.clip(pore, 0, 1) - 0.5 * ck
tone = 1 + 0.14 * bl + 0.05 * spectral(N, 1.2, 16, seed=35)
pack(grey(MEAN * tone) * np.array([1.0, 0.985, 0.95]), hh, 1.7, 0.62 + 0.06 * bl, 1 - 0.30 * jn - 0.55 * hole - 0.25 * np.clip(pore, 0, 1) - 0.45 * ck)

# 4 STUCCO: sprayed render, patched and cracked
gr = spectral(N, 0.8, 26, 180, seed=41)
ck = np.maximum(cracks(N, 3, 42, 0.014), 0.7 * cracks(N, 7, 43, 0.012))
patch = smooth(0.58, 0.60, n01(spectral(N, 3.2, 0, 7, seed=44)))
hh = 0.14 * gr * (1 - 0.75 * patch) + 0.12 * patch - 0.6 * ck + 0.15 * spectral(N, 2.4, seed=45)
tone = (1 + 0.12 * spectral(N, 2.4, seed=46) + 0.03 * gr) * (1 + 0.16 * patch)
pack(grey(MEAN * tone) * np.array([1.0, 0.99, 0.965]), hh, 1.9, 0.66 - 0.10 * patch, 1 - 0.5 * ck)

# 5 SHUTTER: rolled slats, 80 mm pitch, dents, scraped paint
p = (yy * 25) % 1
slat = np.sin(np.clip(p / 0.86, 0, 1) * np.pi) ** 0.55
lip = smooth(0.86, 0.90, p) * smooth(1.0, 0.95, p)
dent = spectral(N, 3.0, 0, 9, seed=51)
hh = slat * 1.0 - lip * 0.6 + 0.30 * dent
scrape = smooth(1.3, 2.2, spectral(N, 1.5, 6, seed=52, ax=0.5, ay=2.0)) * (slat > 0.55)
rust = smooth(0.62, 0.75, n01(spectral(N, 2.0, seed=53)) + 0.10 * (1 - slat))
tone = (0.82 + 0.22 * slat) * (1 + 0.07 * big)
col = grey(MEAN * tone)
col = col * (1 - rust[..., None] * 0.7) + np.array([0.33, 0.17, 0.09]) * rust[..., None] * 0.7
col = col * (1 - scrape[..., None] * 0.35) + np.array([0.62, 0.62, 0.60]) * scrape[..., None] * 0.35
pack(col, hh, 3.2, 0.46 + 0.34 * rust - 0.10 * scrape, 1 - 0.55 * smooth(0.35, 0.0, slat))

# 6 RUST: painted steel lifting at the edges
r1 = n01(spectral(N, 2.1, seed=61))
rust = smooth(0.60, 0.66, r1 + 0.05 * spectral(N, 1.0, 20, seed=62))
rim = smooth(0.55, 0.60, r1) * (1 - rust)
hh = -0.5 * rust + 0.25 * rim + 0.14 * spectral(N, 1.0, 30, seed=63) * rust + 0.05 * big
tone = 1 + 0.08 * big
rc = np.stack([0.40 + 0.10 * fine * 0.3, 0.20 + 0.05 * fine * 0.3, 0.10 + 0.02 * fine * 0.3], -1)
rc = rc * (1 + 0.25 * spectral(N, 1.3, 10, seed=64)[..., None])
col = grey(MEAN * tone) * (1 - rust[..., None]) + rc * rust[..., None]
pack(col, hh, 0.85, 0.42 + 0.42 * rust + 0.05 * big)

# 7 CLOTH / tarpaulin: soft folds, weave only in colour
fold = spectral(N, 2.8, 0, 40, seed=71, ax=1.6, ay=0.5)
weave = 0.5 + 0.5 * np.sin(xx * 2 * np.pi * 160) * np.sin(yy * 2 * np.pi * 160)
pack(grey(MEAN * (1 + 0.10 * fold + 0.04 * (weave - 0.5) + 0.06 * big)), fold * 1.3, 0.55, 0.48 + 0.08 * big)

# 8 ASPHALT: crushed stone in bitumen, patched, cracked; G of the noise map drives the puddles
f1, f2, sid = worley(N, 150, 81)
g1, g2, gid = worley(N, 84, 82)
stone = smooth(0.62, 0.20, f1) * (0.45 + 0.55 * sid)
stone2 = smooth(0.60, 0.22, g1) * (gid > 0.45)
st = np.maximum(stone * 0.75, stone2)
ck = cracks(N, 4, 83, 0.02)
und = spectral(N, 3.0, 0, 12, seed=84)
hh = st * 0.55 + 0.22 * und - 0.9 * ck
tone = 0.50 + 0.38 * st * (0.6 + 0.8 * np.maximum(sid * (stone > stone2), gid * (stone2 >= stone))) + 0.05 * und
pack(grey(MEAN * tone) * np.array([1.0, 0.99, 0.97]), hh, 1.5, 0.72 - 0.16 * st + 0.04 * und, 1 - 0.6 * ck)

alb = np.concatenate([a for a, _ in layers], 0)
nrm = np.concatenate([b for _, b in layers], 0)
to8 = lambda a: Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
to8(alb).save(os.path.join(ROOT, 'dist/assets/tex_albedo.webp'), quality=72, method=6)
to8(nrm).save(os.path.join(ROOT, 'dist/assets/tex_normal.webp'), quality=80, method=6)

# ---- shared masks: R rain streaks, G dirt fbm, B blotches -------------------------------------
M = 512
streak = spectral(M, 1.5, 2, seed=91, ax=0.55, ay=9.0)
streak = 0.7 * streak + 0.3 * spectral(M, 1.2, 10, seed=92, ax=0.4, ay=16.0)
dirt = spectral(M, 2.3, seed=93)
blot = spectral(M, 3.0, seed=94)
to8(np.stack([n01(streak), n01(dirt), n01(blot)], -1)).save(os.path.join(ROOT, 'dist/assets/tex_noise.webp'), quality=88, method=6)


# ---- the moon on the billboard ------------------------------------------------------------------
def moon(S=640):
    R = np.random.RandomState(1969)
    y, x = np.mgrid[0:S, 0:S]
    x = (x + 0.5) / S * 2 - 1
    y = 1 - (y + 0.5) / S * 2
    rad = 0.965
    X, Y = x / rad, y / rad
    r2 = X * X + Y * Y
    inside = r2 < 1
    Z = np.sqrt(np.clip(1 - r2, 0, 1))

    def f3(scale, seed, beta=2.2):
        # noise on the sphere: blend of three tileable planes
        a = spectral(S, beta, seed=seed)
        b = spectral(S, beta, seed=seed + 100)
        c = spectral(S, beta, seed=seed + 200)
        s = lambda img, p, q: img[((q * 0.5 + 0.5) * scale * S).astype(int) % S, ((p * 0.5 + 0.5) * scale * S).astype(int) % S]
        return s(a, X, Y) * Z ** 1 + s(b, Y, Z) * np.abs(X) + s(c, X, Z) * np.abs(Y)

    w1, w2 = f3(0.9, 5, 3.0), f3(0.9, 9, 3.0)
    wx, wy = X + 0.050 * w1 + 0.006 * f3(1.5, 6, 2.0), Y + 0.050 * w2 + 0.006 * f3(1.5, 7, 2.0)
    # near side maria: centre x, y, radius x, radius y, rotation, depth
    seas = [(-0.28, 0.52, 0.30, 0.25, 0.2, 1.0), (0.24, 0.45, 0.165, 0.15, 0, 1.0), (0.44, 0.15, 0.21, 0.155, -0.3, 1.0), (0.795, 0.285, 0.055, 0.095, 0.1, 1.0),
            (0.73, -0.08, 0.10, 0.19, 0.1, 0.85), (0.50, -0.26, 0.085, 0.085, 0, 0.85), (-0.17, -0.34, 0.17, 0.13, 0.5, 0.8), (-0.59, -0.40, 0.095, 0.10, 0, 0.9),
            (-0.64, 0.18, 0.20, 0.40, 0.18, 0.92), (-0.40, -0.10, 0.20, 0.14, 0, 0.7), (0.05, 0.24, 0.085, 0.07, 0, 0.7), (-0.05, 0.82, 0.42, 0.045, -0.05, 0.6), (-0.42, -0.24, 0.10, 0.08, 0, 0.7)]
    sea = np.zeros((S, S))
    for cx, cy, rx, ry, a, d in seas:
        dx, dy = wx - cx, wy - cy
        u = (dx * np.cos(a) + dy * np.sin(a)) / rx
        v = (-dx * np.sin(a) + dy * np.cos(a)) / ry
        sea = np.maximum(sea, d * smooth(1.24, 0.74, np.sqrt(u * u + v * v)))
    sea = np.clip(sea + 0.06 * f3(2.0, 21) * sea, 0, 1)
    alb = 0.70 + 0.085 * f3(1.1, 31, 2.6) + 0.025 * f3(3.0, 32, 2.0)
    alb = alb * (1 - sea * (0.60 + 0.06 * f3(1.3, 33, 2.6)))
    h = 0.0011 * f3(1.6, 41, 3.0) * (1 - 0.8 * sea)
    # craters: bowl, rim, bright ejecta for the young ones
    for i in range(3400):
        q = R.rand() ** 0.5 * 0.985
        a = R.rand() * 6.2832
        cx, cy = q * np.cos(a), q * np.sin(a)
        cz = np.sqrt(1 - cx * cx - cy * cy)
        rc = 0.0055 * (1 - R.rand() * 0.9985) ** -0.42
        rc = min(rc, 0.046)
        if sea[int((1 - (cy * rad * 0.5 + 0.5)) * S), int((cx * rad * 0.5 + 0.5) * S)] > 0.4 and R.rand() < 0.72:
            continue
        m = rc * 3.2
        x0, x1 = int(((cx - m) * rad * 0.5 + 0.5) * S), int(((cx + m) * rad * 0.5 + 0.5) * S) + 2
        y0, y1 = int((1 - ((cy + m) * rad * 0.5 + 0.5)) * S), int((1 - ((cy - m) * rad * 0.5 + 0.5)) * S) + 2
        sl = (slice(max(0, y0), min(S, y1)), slice(max(0, x0), min(S, x1)))
        if sl[0].stop <= sl[0].start or sl[1].stop <= sl[1].start:
            continue
        d = np.sqrt((X[sl] - cx) ** 2 + (Y[sl] - cy) ** 2 + (Z[sl] - cz) ** 2) / rc
        bowl = np.where(d < 1, (d * d - 1) * 0.55, 0) + 0.28 * np.exp(-((d - 1.0) / 0.22) ** 2)
        h[sl] += bowl * rc * 0.34 * (0.4 + 0.6 * R.rand())
        if R.rand() < 0.10:
            alb[sl] += 0.16 * np.exp(-d * d * 0.5)
    # ray craters
    for cx, cy, rc, L, n, k in [(-0.125, -0.685, 0.034, 1.15, 15, 0.30), (-0.335, 0.165, 0.030, 0.30, 13, 0.24), (-0.60, 0.14, 0.013, 0.17, 9, 0.22), (-0.665, 0.40, 0.014, 0.12, 7, 0.34), (0.56, -0.16, 0.012, 0.12, 7, 0.14)]:
        cz = np.sqrt(1 - cx * cx - cy * cy)
        dx, dy, dz = X - cx, Y - cy, Z - cz
        d = np.sqrt(dx * dx + dy * dy + dz * dz)
        an = np.arctan2(dy, dx)
        ray = np.zeros((S, S))
        for j in range(n):
            a0 = j / n * 6.2832 + R.randn() * 0.16
            ln = L * (0.45 + 0.55 * R.rand())
            dd = np.abs(np.angle(np.exp(1j * (an - a0))))
            ray += np.exp(-(dd * (d + 0.02) / (0.008 + 0.018 * R.rand() + 0.02 * d)) ** 2) * np.exp(-d / ln * 2.1)
        alb += k * np.clip(ray, 0, 1.4) * (0.75 + 0.25 * n01(f3(4, 55))) + 0.20 * np.exp(-(d / (rc * 2.4)) ** 2)
        bowl = np.where(d < rc, ((d / rc) ** 2 - 1) * 0.6, 0) + 0.3 * np.exp(-((d / rc - 1.0) / 0.2) ** 2)
        h += bowl * rc * 0.34
    gx = np.gradient(h, axis=1) * S * 0.5
    gy = -np.gradient(h, axis=0) * S * 0.5
    nx, ny, nz = X - gx, Y - gy, Z + 1e-3
    l = np.sqrt(nx * nx + ny * ny + nz * nz)
    sun = np.array([-0.52, 0.28, 0.80])
    sun = sun / np.linalg.norm(sun)
    ndl = np.clip((nx * sun[0] + ny * sun[1] + nz * sun[2]) / l, 0, 1)
    ls = ndl / (ndl + Z * 0.55 + 0.02)  # Lommel-Seeliger: a flat, dusty disc
    img = alb * ls * 1.16
    img = np.where(inside, img, 0)
    cov = np.clip((1 - np.sqrt(r2)) * S * 0.5 * rad + 0.5, 0, 1)
    img = np.clip(img * cov, 0, 1) ** (1 / 2.2)
    tint = np.stack([img, img * 0.985, img * 0.945], -1)
    return tint


to8(moon()).save(os.path.join(ROOT, 'dist/assets/moon.webp'), quality=86, method=6)

if len(sys.argv) > 1:
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    n = len(layers)
    t = 300
    sheet = Image.new('RGB', (n * t, 2 * t))
    for i, (a, b) in enumerate(layers):
        sheet.paste(to8(a).resize((t, t), Image.LANCZOS), (i * t, 0))
        sheet.paste(to8(b).resize((t, t), Image.LANCZOS), (i * t, t))
    sheet.save(os.path.join(out, 'layers.png'))
    Image.open(os.path.join(ROOT, 'dist/assets/moon.webp')).save(os.path.join(out, 'moon.png'))
    Image.open(os.path.join(ROOT, 'dist/assets/tex_noise.webp')).save(os.path.join(out, 'noise.png'))
for f in ('tex_albedo', 'tex_normal', 'tex_noise', 'moon'):
    print(f, os.path.getsize(os.path.join(ROOT, 'dist/assets', f + '.webp')) // 1024, 'KB')
