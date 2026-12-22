#!/usr/bin/env python3
"""The home screen's woodwork (barn doors, the greeting sign, the cuckoo clock), built from photographs of real wood
(Poly Haven, CC0) and lit like carved wood.

Run after a change here:  pip install numpy scipy pillow && python3 tools/wood.py [folder that keeps the photographs]
Every board is cut from a photograph and laid on a height map; the light, the shadows and the dirt in the cracks come
from the heights. Writes src/wood/<subject>.webp, fence.webp, sign.webp and clock.webp.
"""
import json, sys, tempfile, urllib.request
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as blur, map_coordinates

OUT = Path(__file__).parent.parent / 'src/wood'
PHOTOS = Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.gettempdir())
K = 8  # pixels to a unit while building; a door is 100 x 150 units
DIAL = 113.5  # where the middle of the clock's dial is
SHOWN = 3.4  # pixels to a unit in the picture that is shipped
PAINT = {  # old barn paints, near each subject's own colour
    'math': '#2f6f9f', 'heb': '#b4486f', 'eng': '#3f7d45', 'tanakh': '#c98a1e', 'sci': '#2b8a80', 'mol': '#a5352b',
}


def photo(name):
    """A photograph as numbers 0-1, turned so that its grain runs down."""
    file = PHOTOS / f'{name}.jpg'
    if not file.exists():
        ask = lambda url: urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'wood.py'})).read()
        maps = json.loads(ask(f'https://api.polyhaven.com/files/{name}'))
        file.write_bytes(ask(maps['Diffuse']['1k']['jpg']['url']))
    a = np.asarray(Image.open(file).convert('RGB'), float) / 255
    return a.swapaxes(0, 1) if name in ('wood_peeling_paint_weathered', 'rusty_metal_02') else a


grey = lambda a: a @ (0.3, 0.59, 0.11)


def sample(tex, x, y):
    """The colours of a photograph at these pixels; it repeats like a mirror past its edge."""
    return np.stack([map_coordinates(tex[..., c], (y, x), order=1, mode='mirror') for c in range(3)], -1)


class Bench:
    """Where a door is put together: colour, height and outline of everything laid so far."""

    def __init__(self, x0, y0, w, h, seed):
        self.y, self.x = np.mgrid[0 : h * K, 0 : w * K] / K + np.array([y0, x0]).reshape(2, 1, 1)
        self.col, self.up, self.on = np.zeros((*self.x.shape, 3)), np.zeros(self.x.shape), np.zeros(self.x.shape, bool)
        self.r = np.random.default_rng(seed)
        self.pine, self.iron = photo('rough_pine_door')[:488], photo('rusty_metal_02')

    def lay(self, inside, colour, height):
        self.col[inside], self.up[inside], self.on = colour[inside], height[inside], self.on | inside

    def strip(self, along, across, w, base, tone, inside=True):
        """A sawn pine board: `along` and `across` (from its middle) are every pixel's place on it."""
        r = self.r
        wobble = 0.3 * np.sin(along / 11 + r.random() * 6) + 0.12 * np.sin(along / 2.3 + r.random() * 6)
        edge = w / 2 - np.abs(across + wobble * 0.5)
        left = r.choice([30, 130, 230, 330, 560, 660, 760, 860])  # the photographed door between its own rails
        tex = sample(self.pine, left + (across / w + 0.5) * 95, r.integers(20, 400) + along * 5.2)
        g = grey(tex)[..., None]
        tex = (g + (tex - g) * 0.72) * tone  # the varnish has faded
        rise = base + 2.2 * np.clip(edge / 1.1, 0, 1) ** 0.6 + grey(tex) * 1.6 + (across / w) * r.uniform(-0.5, 0.5)
        self.lay((edge > 0) & inside, tex, rise)

    def board(self, x1, y1, x2, y2, w, base, tone, inside=True):
        n = np.hypot(x2 - x1, y2 - y1)
        c, s = (x2 - x1) / n, (y2 - y1) / n
        along, across = (self.x - x1) * c + (self.y - y1) * s, (self.y - y1) * c - (self.x - x1) * s
        self.strip(along, across, w, base, tone, inside & (along > 0) & (along < n))
        for at in (w * 0.45, n - w * 0.45):
            for side in (-0.22, 0.22):
                self.nail(x1 + at * c - side * w * s, y1 + at * s + side * w * c, 0.75)

    def bend(self, rx, ry, w, base, tone, parts):
        """Boards sawn to follow the round top, end to end; (rx, ry) is their middle line around (50, 34)."""
        dx, dy = (self.x - 50) / rx, (self.y - 34) / ry
        a = np.arctan2(-dy, -dx) / np.pi  # 0 at the left foot, 1 at the right one
        d = np.hypot(dx, dy)
        across = (d - 1) * np.hypot(self.x - 50, self.y - 34) / np.maximum(d, 0.01)
        gap = (np.abs(across) < w / 2 - 0.6) & (self.y <= 34.2)
        self.lay(gap, np.full_like(self.col, 0.05), np.full_like(self.up, base))
        for i in range(parts):
            lo, hi = i / parts, (i + 1) / parts
            self.strip((a - lo) * 170, across, w, base, tone * self.r.uniform(0.9, 1.08), (self.y <= 34.2) & (a >= lo + 0.0025) & (a < hi - 0.0025))
        for i in range(parts):
            for at in (0.07, 0.93):
                t = (i + at) / parts * np.pi
                self.nail(50 - np.cos(t) * rx, 34 - np.sin(t) * ry, 1)

    def nail(self, x, y, size):
        """A hammered iron head, and the rust that ran down from it."""
        dx, dy = self.x - x, self.y - y
        run = np.exp(-(dx**2) / (size * 0.5) ** 2) * np.clip(1 - dy / (size * 9), 0, 1) * (dy > 0) * 0.45
        self.col = self.col * (1 - run[..., None]) + np.array([0.23, 0.1, 0.04]) * run[..., None]
        d = np.hypot(dx, dy) / size
        self.lay(d < 1, self.metal() * 1.5, self.up + 0.9 * np.sqrt(np.clip(1 - d**2, 0, 1)))

    def metal(self):
        tex = sample(self.iron, self.x * 6, self.y * 6)
        return tex * 0.16 + grey(tex)[..., None] * 0.1 + 0.02

    def iron_bar(self, inside, dist, thick, base):
        """Forged iron: `dist` is how far a pixel is from the bar's edge."""
        self.lay(inside, self.metal(), base + thick * np.clip(dist / 0.7, 0, 1) ** 0.5 + grey(self.metal()) * 1.4)

    def lit(self):
        """Light from the upper left: slopes, cast shadows, and dirt where the wood lies deep."""
        up = blur(self.up, 0.7)
        gy, gx = np.gradient(up * K * 0.17)
        n = 1 / np.sqrt(gx**2 + gy**2 + 1)
        light = np.clip((gx * 0.5 + gy * 0.62 + 0.8) * n / 0.8, 0, 2)
        shade = np.zeros_like(up)
        for i in range(1, 30):
            s = np.roll(self.up, (i, int(i * 0.75)), (0, 1))
            s[:i], s[:, : int(i * 0.75) + 1] = 0, 0
            shade = np.maximum(shade, np.clip(s - self.up - i * 0.11, 0, 1))
        deep = np.clip((blur(self.up, K * 1.4) - up) * 0.16, 0, 0.55)
        shine = np.clip(light - 1.12, 0, 1)[..., None] * np.array([0.5, 0.43, 0.32])
        out = self.col * (light * (1 - 0.6 * blur(shade, 1.6)) * (1 - deep))[..., None] * 1.35 + shine * 0.45
        return np.clip(out, 0, 1) ** 0.88

    def save(self, name, rgb, shown=SHOWN):
        a = np.dstack([rgb, blur(self.on.astype(float), 0.8)])
        w, h = (round(v / K * shown) for v in reversed(self.x.shape))
        OUT.mkdir(exist_ok=True)
        Image.fromarray((a * 255).astype('uint8')).resize((w, h), Image.LANCZOS).save(OUT / f'{name}.webp', quality=62, method=6)


def door(name, seed):
    b = Bench(0, 0, 100, 150, seed)
    r, x, y = b.r, b.x, b.y
    top = ((x - 50) / 49.8) ** 2 + ((y - 34) / 33.8) ** 2 < 1
    whole = top | (y > 34)
    # upright planks, each from another place in the photographs; the paint flakes along the grain
    old, flakes = photo('old_planks_02'), photo('wood_peeling_paint_weathered')
    bare = np.clip((flakes[..., 0] - flakes[..., 2]) * 5 - 0.35, 0, 1)  # there the orange wood shows
    ink = np.array([int(PAINT[name][i : i + 2], 16) / 255 for i in (1, 3, 5)])
    ink = ink * 0.86 + grey(ink) * 0.12  # and it has faded
    cuts = np.cumsum(r.uniform(0.85, 1.2, 6))
    cuts = np.concatenate([[0], cuts / cuts[-1] * 100])
    for lo, hi in zip(cuts, cuts[1:]):
        inside = whole & (x >= lo) & (x < hi) & (y < 150 - r.random() * 1.2)
        edge = np.minimum(x - lo, hi - x) + 0.12 * np.sin(y / 5 + r.random() * 6)
        wood = sample(old, r.integers(0, 6) * 145 + 72 + (x - lo) * 7, r.integers(0, 300) + y * 5.5) * (1.35, 1.12, 0.85)
        at = (x * 7 + r.integers(0, 900), y * 4.6 + r.integers(0, 900))
        worn = map_coordinates(bare, at[::-1], order=1, mode='mirror')
        worn = np.clip(worn + np.clip((y - 138) / 14, 0, 0.8) * (grey(wood) * 2.2) + (edge < 0.35), 0, 1)[..., None]
        body = grey(wood)[..., None] / grey(wood[inside]).mean()
        paint = ink * (0.2 + 0.6 * body) * r.uniform(0.85, 1.12)
        rise = 1 + 1.7 * np.clip(edge / 0.9, 0, 1) ** 0.6 + 0.9 * body[..., 0] + 0.5 * (1 - worn[..., 0]) + r.uniform(-0.25, 0.25)
        b.lay(inside, wood * worn + paint * (1 - worn), rise)
    # the frame of boards, the rail and the X, one on top of the other
    pale = 1.55
    b.board(8, 141, 92, 83, 10, 3.5, pale, whole)
    b.board(8, 83, 92, 141, 10, 5, pale, whole)
    for side in (5.5, 94.5):
        b.board(side, 33.5, side, 149.5, 11, 5.5, pale)
    b.bend(44.5, 28.5, 11, 5.5, pale, 3)
    b.board(11, 78, 89, 78, 11, 5.8, pale)
    b.board(11, 144, 89, 144, 11, 5.8, pale)
    # strap hinges that taper to a spear, and a forged pull
    for at in (43, 122):
        half = np.where(x < 40, 3.4 - x * 0.035, np.clip(3.6 - np.abs(x - 44) * 0.62, 0, 4))
        dist = np.minimum(half - np.abs(y - at), 48.5 - x)
        b.iron_bar(dist > 0, dist, 1.3, 8.6)
        knuckle = np.minimum(2.2 - np.abs(x - 1), 5 - np.abs(y - at))
        b.iron_bar(knuckle > 0, knuckle, 2.6, 8.6)
        for px in (9, 21, 33):
            b.nail(px, at, 1.25)
    for py in (89, 111):
        d = 3.1 - np.hypot(x - 93, y - py)
        b.iron_bar(d > 0, d, 1.2, 8.6)
    bow = 1.35 - np.abs(np.hypot((x - 93) / 5.5, (y - 100) / 11) - 1) * 5.8
    b.iron_bar((bow > 0) & (x < 93.8), bow, 3.2, 9.5)
    b.save(name, b.lit())


def fence():
    """The piece of fence that a door is a gate in: two posts, and on each side half a picket that joins the next piece."""
    b = Bench(-19.5, 6, 139, 152, 5)
    x, y = b.x, b.y
    for at in (66, 126):
        b.board(-30, at, 130, at, 8.5, 1, 1.15)
    grain = b.r.bit_generator.state
    for middle in (-19.5, 119.5):
        b.r.bit_generator.state = grain  # both halves are of the same picket
        b.strip(y, x - middle, 11.5, 3.5, 1.35, (y > 42 + np.abs(x - middle) * 1.1) & (y < 151))
        for at in (66, 126):
            b.nail(middle, at, 0.9)
    for side in (-5.8, 105.8):
        b.board(side, 16, side, 156, 10.5, 4.5, 1.0)
        b.board(side - 6.8, 14.5, side + 6.8, 14.5, 6, 7, 1.1)
    b.save('fence', b.lit())


def sign():
    """A slab sawn along the log: the bark is still on its long sides, and iron eyes hold the rope."""
    b = Bench(0, 0, 130, 50, 3)
    x, y, r = b.x, b.y, b.r
    wave = lambda k: 1.1 * np.sin(x / 15 + k) + 0.5 * np.sin(x / 6.1 + 2 * k) + 0.12 * np.sin(x / 1.7 + 3 * k)
    ends = np.minimum(x - 1.5, 128.5 - x) + 0.25 * np.sin(y / 1.7)
    edge = np.minimum(np.minimum(y - 3 - wave(1), 47 + wave(4) - y), ends)
    tex = sample(b.pine, 40 + y * 3.6, 10 + x * 3.6)
    g = grey(tex)[..., None]
    pale = (g + (tex - g) * 0.4) * np.array([2.25, 2.05, 1.55]) + 0.07
    bark = tex * 0.6
    skin = ((edge < 2.4 + 0.5 * wave(7)) & (ends > 2.4))[..., None]
    b.lay(edge > 0, np.where(skin, bark, pale), 2 + 2.4 * np.clip(edge / 3, 0, 1) ** 0.5 + g[..., 0] * 1.5)
    for at in (24, 106):
        d = 1.5 - np.abs(np.hypot(x - at, y - 6) - 2.4)
        b.iron_bar(d > 0, d, 1.6, 4.5)
    b.save('sign', b.lit())


def leaf(b, x, y, turn, long):
    """A leaf carved in dark wood: it rises to its rib and is notched along the side veins."""
    c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn))
    along, across = ((b.x - x) * c + (b.y - y) * s) / long, ((b.y - y) * c - (b.x - x) * s) / long
    half = 0.36 * np.sin(np.pi * np.clip(along, 0, 1) ** 0.8) * (1 + 0.12 * np.sin(along * 34))
    rim = half - np.abs(across)
    veins = 0.35 * np.sin((along - np.abs(across) * 0.9) * 42)
    tex = sample(b.pine, 60 + across * 90, 60 + along * 90)
    rise = 7.5 + long * 0.22 * np.clip(rim / 0.2, 0, 1) ** 0.6 + veins - 1.1 * np.exp(-((across / 0.025) ** 2))
    b.lay((rim > 0) & (along > 0) & (along < 1), tex * 0.95, rise)


def clock():
    """A cuckoo clock from the Black Forest. The dial's numbers, its hands, the bird and its doors are drawn by cuckoo.ts."""
    b = Bench(-4, -8, 128, 204, 21)
    x, y = b.x, b.y
    # two chains with pine cones for weights
    for cx, foot in ((38, 176), (82, 184)):
        link = 1.1 - np.abs(x - cx) + 0.35 * np.sin(y * 2.4)
        b.iron_bar((link > 0) & (y > 140) & (y < foot - 14), link, 1, 1)
        dy = (y - foot + 3) / 13
        fat = 6.6 * np.sqrt(np.clip(1 - dy**2, 0, 1)) * (1 - 0.18 * dy)
        dx = (x - cx) / np.maximum(fat, 0.01)
        scale = np.abs(np.sin(dy * 9.5 + np.abs(np.sin(dx * 4.2)) * 1.1))
        tex = sample(b.pine, 100 + x, 60 + y * 3)
        b.lay((np.abs(dx) < 1) & (fat > 0.1), tex * (0.45 + 0.6 * scale)[..., None], 1 + 5 * np.sqrt(np.clip(1 - dx**2, 0, 1)) + 2.2 * scale)
    # the house: upright boards up to the gable
    house = (np.abs(x - 60) < 44) & (y > 14 + np.abs(x - 60) * 0.82) & (y < 150)
    for i in range(5):
        b.strip(y, x - (24.8 + i * 17.6), 17.4, 2, b.r.uniform(1.1, 1.4), house)
    b.board(12, 147, 108, 147, 9, 4.5, 0.95)
    for side in (1, -1):
        b.board(60 - side, 10, 60 + side * 61, 60, 9.5, 6, 0.85)
    # the little doorway, with a sill and a carved arch
    hole = np.where(y < 70, np.hypot(x - 60, y - 70), np.abs(x - 60))
    ring = (hole < 15.5) & (y < 84)
    b.lay(ring, sample(b.pine, 700 + x * 3, 40 + y * 3) * 0.9, 5 + 1.4 * np.clip((15.5 - hole) / 1.2, 0, 1) ** 0.5)
    b.lay((hole < 12) & (y < 82), np.full_like(b.col, 0.03), np.full_like(b.up, 1.0))
    b.board(43, 84, 77, 84, 4.5, 7, 1.0)
    # the dial: a turned ring round old enamel
    d = np.hypot(x - 60, y - DIAL)
    turned = 5 + 2.2 * np.sqrt(np.clip(1 - ((d - 28) / 3.5) ** 2, 0, 1)) + 0.5 * np.cos((d - 28) * 3)
    b.lay(np.abs(d - 28) < 3.5, sample(b.pine, 300 + x * 2, 40 + y * 2) * 0.72, turned)
    age = blur(b.r.random(d.shape), 14)
    age = (age - age.mean()) / age.std() * 0.02 - 0.12 * np.clip((d - 19) / 7, 0, 1) ** 2
    b.lay(d <= 25, (np.array([0.8, 0.745, 0.61]) + age[..., None]), np.full_like(d, 4.4))
    # carved leaves over the ridge and at the foot
    for at in ((60, 13, -158, 21), (60, 13, -22, 21), (60, 15, -118, 18), (60, 15, -62, 18), (60, 14, -90, 19),
               (18, 150, 200, 19), (20, 148, 128, 17), (102, 150, -20, 19), (100, 148, 52, 17)):  # fmt: skip
        leaf(b, *at)
    berry = 3.4 - np.hypot(x - 60, y - 13)
    b.lay(berry > 0, np.full_like(b.col, 1) * (0.34, 0.06, 0.04), 12 + np.sqrt(np.clip(berry, 0, 4)) * 1.6)
    b.save('clock', b.lit(), 2.4)


if __name__ == '__main__':
    PHOTOS.mkdir(exist_ok=True)
    for name in ('rough_pine_door', 'rusty_metal_02', 'old_planks_02', 'wood_peeling_paint_weathered'):
        photo(name)
    with ProcessPoolExecutor(4) as pool:
        jobs = [pool.submit(door, name, 11 + i) for i, name in enumerate(PAINT)] + [pool.submit(f) for f in (fence, sign, clock)]
        for job in jobs:
            job.result()
