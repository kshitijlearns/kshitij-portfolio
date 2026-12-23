"""
Builds components/thread/stakeholders.ts from the three drawings in this folder: the
brand, agency and creator the thread draws in CURO's Problem section.

  pip install scikit-image pillow scipy
  python scripts/stakeholders/build.py [--debug out.png]

Every drawing becomes pure line art: solid areas (tie, watch, hood) are reduced to their
outline and the creator's phone screen is redrawn as lines. The result is skeletonised
(scripts/signature/graph.py). The largest connected piece is walked as one stroke from
`start`, and the ways back from its end to `exit` / `exit_small` are exported too; where the pen runs out of fresh line it travels back over lines already
drawn, and those trips are exported unpainted. Loose creases are drawn while the pen
passes closest to them.
"""
import colorsys, heapq, json, math, os, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from skimage.morphology import skeletonize, disk

HERE = os.path.dirname(os.path.abspath(__file__))
SIG = os.path.join(HERE, "..", "signature")
TMP = tempfile.gettempdir().replace("\\", "/")
UP = 2          # skeletonise at 2x for clean thin lines
SCALE = 2000    # output units per drawing height
TRAVEL = 0.2    # cost of travelling over a drawn line, relative to drawing a fresh one


def rounded(pts, r):
    """Closed polygon with corners rounded by quadratic curves."""
    out = []
    for i, p in enumerate(pts):
        a, b = pts[i - 1], pts[(i + 1) % len(pts)]
        la, lb = math.dist(p, a), math.dist(p, b)
        s = (p[0] + (a[0] - p[0]) * r / la, p[1] + (a[1] - p[1]) * r / la)
        e = (p[0] + (b[0] - p[0]) * r / lb, p[1] + (b[1] - p[1]) * r / lb)
        for k in range(13):
            t = k / 12
            out.append(tuple((1 - t) ** 2 * s[j] + 2 * t * (1 - t) * p[j] + t * t * e[j] for j in (0, 1)))
    return out + out[:1]


def phone(d):
    """The creator's phone as lines: body, screen, rows of followers, tab bar."""
    body = rounded([(34, 484), (207, 442), (336, 770), (164, 826)], 30)
    d.polygon(body, fill=255)
    line = lambda pts, w=8: d.line(pts, fill=0, width=w, joint="curve")
    line(body, 10)
    line(rounded([(52, 498), (199, 460), (314, 758), (173, 804)], 20))
    line([(80, 524), (168, 499)])
    for (cx, cy), a, b in (((108, 573), (146, 565), (218, 541)), ((129, 620), (166, 610), (236, 586)),
                           ((149, 664), (184, 653), (252, 629)), ((168, 707), (204, 688), (270, 664))):
        d.ellipse([cx - 19, cy - 19, cx + 19, cy + 19], outline=0, width=8)
        line([a, b])
    line([(173, 744), (284, 706)])
    for cx, cy in ((196, 766), (238, 751), (280, 736)):
        d.ellipse([cx - 9, cy - 9, cx + 9, cy + 9], outline=0, width=7)


def trousers(d):
    """Drop the stubs of the trouser legs, so the brand ends at the hem of the jacket."""
    d.rectangle([236, 1481, 264, 1536], fill=255)
    d.rectangle([738, 1482, 762, 1536], fill=255)


FIGURES = {
    # crop: (left, top, right, bottom) in source pixels; start: where the thread arrives, and
    # its heading there; exit / exit_small: where it leaves on wide / narrow screens (fractions of the height)
    "brand": dict(file="brand.png", crop=(100, 100, 950, 1494), start=(.352, 0), heading=(-1, 0), exit=(.12, .985), exit_small=(.58, .66), extra=trousers),
    "agency": dict(file="agency.png", crop=(0, 0, 726, 893), start=(.347, .01), heading=(0, 1), exit=(.636, .982), exit_small=(.766, .76)),
    "creator": dict(file="creator.webp", crop=(0, 170, 1024, 1300), start=(.509, .09), heading=(0, 1), exit=(.843, 1), exit_small=(.843, 1), extra=phone),
}


def load(fig):
    im = Image.open(os.path.join(HERE, fig["file"])).convert("RGBA")
    bg = Image.new("RGBA", im.size, "white"); bg.alpha_composite(im)
    g = bg.convert("L")
    if fig.get("extra"): fig["extra"](ImageDraw.Draw(g))
    l, t, r, b = fig["crop"]
    a = np.full((g.size[1], g.size[0]), 255, "uint8"); a[t:b, l:r] = np.array(g)[t:b, l:r]
    big = np.array(Image.fromarray(a).resize((a.shape[1] * UP, a.shape[0] * UP), Image.LANCZOS))
    ink = ndi.binary_closing(big < 140, iterations=1)
    # solid areas -> their outline
    dist = ndi.distance_transform_edt(ink)
    half = float(np.median(dist[skeletonize(ink)]))
    core = dist > half * 1.75
    solid = ndi.binary_dilation(core, disk(int(half * 1.75))) & ink
    inner = ndi.distance_transform_edt(solid) > half * 1.3
    lab, n = ndi.label(inner)
    for k, s in enumerate(ndi.sum(inner, lab, range(1, n + 1)), 1):
        if s < 900: inner[lab == k] = False
    return ink & ~inner


def smooth(pts, sigma=5):
    """Gaussian-smooth a pixel chain, keeping its ends."""
    a = np.array(pts, float)
    if len(a) < 6: return [tuple(p) for p in a]
    closed = math.dist(a[0], a[-1]) < 3
    if closed: s = ndi.gaussian_filter1d(a, sigma, axis=0, mode="wrap"); s[-1] = s[0]
    else:
        sigma = min(sigma, len(a) / 6)
        base = np.linspace(a[0], a[-1], len(a))
        s = base + ndi.gaussian_filter1d(a - base, sigma, axis=0, mode="mirror")
        fade = np.minimum(1, np.minimum(np.arange(len(a)), np.arange(len(a))[::-1]) / (2 * sigma))[:, None]
        s = a * (1 - fade) + s * fade
    return [tuple(p) for p in s]


def rdp(pts, eps):
    if len(pts) < 3: return pts
    a = np.array(pts); d = a[-1] - a[0]; n = math.hypot(*d)
    ds = np.hypot(*(a - a[0]).T) if n < 1e-6 else np.abs(d[0] * (a[:, 1] - a[0, 1]) - d[1] * (a[:, 0] - a[0, 0])) / n
    k = int(np.argmax(ds))
    return rdp(pts[:k + 1], eps)[:-1] + rdp(pts[k:], eps) if ds[k] > eps else [pts[0], pts[-1]]


def dirv(pts, n=14):
    a, b = pts[0], pts[min(n, len(pts) - 1)]
    m = math.dist(a, b) or 1
    return ((b[0] - a[0]) / m, (b[1] - a[1]) / m)


plen = lambda p: sum(math.dist(a, b) for a, b in zip(p, p[1:]))


def graph(ink):
    np.save(f"{TMP}/sk.npy", skeletonize(ink)); np.save(f"{TMP}/dist.npy", ndi.distance_transform_edt(ink))
    src = open(os.path.join(SIG, "graph.py")).read()
    for f in ("sk.npy", "dist.npy", "graph.json"): src = src.replace(f"'{f}'", f"'{TMP}/{f}'")
    exec(src, {})
    G = json.load(open(f"{TMP}/graph.json")); C = {int(k): (v[1], v[0]) for k, v in G["centers"].items()}
    E = []
    for i, e in enumerate(G["edges"]):
        pts = [(x, y) for y, x in e["pts"]]; a, b = e["a"], e["b"]
        if a == -2: a = b = f"ring{i}"; pts.append(pts[0])
        if a in C: pts = [C[a]] + pts[1:]
        if b in C: pts = pts[:-1] + [C[b]]
        E.append(dict(a=a if a != -1 else f"s{i}", b=b if b != -1 else f"e{i}", pts=smooth(pts)))
    return E


def split(E, p, tag):
    """Make sure there is a node at the point of the drawing nearest to p."""
    i, k = min(((i, k) for i, e in enumerate(E) for k in range(len(e["pts"]))), key=lambda t: math.dist(E[t[0]]["pts"][t[1]], p))
    e = E[i]
    if k < 12 or len(e["pts"]) - k < 12: return
    E[i:i + 1] = [dict(a=e["a"], b=tag, pts=e["pts"][:k + 1]), dict(a=tag, b=e["b"], pts=e["pts"][k:])]


class Walk:
    def __init__(self, E):
        self.E = E; self.inc = {}
        for i, e in enumerate(E):
            self.inc.setdefault(e["a"], []).append((i, 0)); self.inc.setdefault(e["b"], []).append((i, 1))
        self.len = [plen(e["pts"]) for e in E]
    def o(self, i, end): return self.E[i]["pts"] if end == 0 else self.E[i]["pts"][::-1]
    def far(self, i, end): return self.E[i]["b"] if end == 0 else self.E[i]["a"]
    def pos(self, n): i, e = self.inc[n][0]; return self.o(i, e)[0]
    def near(self, ids, p): return min(ids, key=lambda n: math.dist(self.pos(n), p))
    def comps(self):
        seen, out = set(), []
        for n in self.inc:
            if n in seen: continue
            st, c = [n], {n}
            while st:
                m = st.pop()
                for i, e in self.inc[m]:
                    k = self.far(i, e)
                    if k not in c: c.add(k); st.append(k)
            seen |= c; out.append(c)
        size = lambda c: sum(self.len[i] for n in c for i, _ in self.inc[n]) / 2
        return sorted(out, key=size, reverse=True)
    def route(self, node, done):
        best, prev, q, tie = {node: 0}, {}, [(0, 0, node)], 0
        while q:
            d, _, n = heapq.heappop(q)
            if d > best[n]: continue
            if done(n):
                path = []
                while n != node: j, e, p = prev[n]; path.append((j, e)); n = p
                return path[::-1]
            for j, e in self.inc[n]:
                m = self.far(j, e); nd = d + self.len[j]
                if nd < best.get(m, 9e18): best[m] = nd; prev[m] = (j, e, n); tie += 1; heapq.heappush(q, (nd, tie, m))
        return []
    def walk(self, comp, start, heading=(0, 1)):
        """Runs of (painted, points) covering every edge of `comp`."""
        node = start; used = set(); need = {i for n in comp for i, _ in self.inc[n]}; runs = []; vin = heading
        def add(paint, i, e):
            nonlocal node, vin
            p = self.o(i, e)
            if runs and runs[-1][0] == paint: runs[-1][1].extend(p[1:])
            else: runs.append([paint, list(p)])
            v = dirv(p[::-1]); vin = (-v[0], -v[1]); node = self.far(i, e)
        while used != need:
            c = [(i, e) for i, e in self.inc[node] if i not in used]
            if not c:
                for i, e in self.route(node, lambda n: any(i not in used for i, _ in self.inc[n])): add(0, i, e)
                c = [(i, e) for i, e in self.inc[node] if i not in used]
            i, e = max(c, key=lambda t: vin[0] * dirv(self.o(*t))[0] + vin[1] * dirv(self.o(*t))[1])
            used.add(i); add(1, i, e)
        self.end = node
        return runs
    def back(self, node, goal):
        """The way over drawn lines from one node to another."""
        pts = [self.pos(node)]
        for i, e in self.route(node, lambda n: n == goal): pts += self.o(i, e)[1:]
        return pts


def build(name, fig):
    E = graph(load(fig))
    bx, by = min(p[0] for e in E for p in e["pts"]), min(p[1] for e in E for p in e["pts"])
    bh = max(p[1] for e in E for p in e["pts"]) - by
    at = {n: (bx + fig[n][0] * bh, by + fig[n][1] * bh) for n in ("start", "exit", "exit_small")}
    for n, p in at.items(): split(E, p, n)
    w = Walk(E); comps = w.comps(); main = comps[0]
    runs = w.walk(main, w.near(main, at["start"]), fig["heading"]); end = w.end
    ways = {n: w.back(end, w.near(main, at[n])) for n in ("exit", "exit_small")}
    loose = [w.walk(c, w.near(c, min((w.pos(n) for n in c), key=lambda p: p[1]))) for c in comps[1:]]
    ys = [p[1] for _, r in runs for p in r] + [p[1] for l in loose for _, r in l for p in r]
    xs = [p[0] for _, r in runs for p in r] + [p[0] for l in loose for _, r in l for p in r]
    x0, y0, k = min(xs), min(ys), SCALE / (max(ys) - min(ys))
    cost = [plen(r) * (1 if paint else TRAVEL) for paint, r in runs]; total = sum(cost)
    # where the pen is over time, to time the loose creases
    P, T, t = [], [], 0
    for (paint, r), c in zip(runs, cost):
        L = plen(r) or 1; s = 0
        for a, b in zip(r, r[1:]): s += math.dist(a, b); P.append(b); T.append((t + c * s / L) / total)
        t += c
    P = np.array(P); T = np.array(T)
    enc = lambda r: " ".join(f"{round((x - x0) * k)},{round((y - y0) * k)}" for x, y in rdp(r, 0.55 * UP / 2))
    out, t = [], 0
    for (paint, r), c in zip(runs, cost):
        out.append([paint, round(t / total, 5), round((t + c) / total, 5), enc(r)]); t += c
    extra = []
    for l in loose:
        d = np.min([np.hypot(*(P - np.array(q)).T) for _, r in l for q in r[::12]], axis=0)
        at = float(T[int(np.argmax(d < d.min() * 1.25 + 2))]); L = sum(plen(r) for p, r in l if p)
        dur = max(0.03, 1.5 * L / total); at = min(at, 1 - dur)
        s = 0
        for p, r in l:
            if not p: continue
            extra.append([1, round(at + dur * s / L, 5), round(at + dur * (s + plen(r)) / L, 5), enc(r)]); s += plen(r)
    print(name, "runs", len(out), "loose", len(extra), "length", round(total * k / SCALE, 1), "travel", round(sum(c for (p, _), c in zip(runs, cost) if not p) / total, 3))
    return dict(width=round((max(xs) - x0) * k / SCALE, 4), main=out, loose=extra, exit=enc(ways["exit"]), exitSmall=enc(ways["exit_small"]))


data = {n: build(n, f) for n, f in FIGURES.items()}

if "--debug" in sys.argv:
    S = 1000; W = int(sum(d["width"] * S + 80 for d in data.values()))
    im = Image.new("RGB", (W * 2, (S + 80) * 2), "white"); dr = ImageDraw.Draw(im); x = 40
    for d in data.values():
        for i, (paint, t0, t1, p) in enumerate(d["main"] + d["loose"]):
            if not paint: continue
            pts = [tuple(float(v) * S / SCALE for v in q.split(",")) for q in p.split(" ")]
            c = (0, 0, 0) if i >= len(d["main"]) else tuple(int(v * 230) for v in colorsys.hsv_to_rgb(0.66 * (1 - t0), 1, 1))
            dr.line([((x + a) * 2, (40 + b) * 2) for a, b in pts], fill=c, width=6, joint="curve")
        x += d["width"] * S + 80
    im.resize((W, S + 80), Image.LANCZOS).save(sys.argv[sys.argv.index("--debug") + 1])

ts = f'''/* Generated by scripts/stakeholders/build.py. Do not edit by hand. */
/** [painted, from, to, points]: a piece of line drawn between two moments (0-1) of the drawing. */
export type Run = readonly [paint: number, from: number, to: number, points: string];
/** `main` is one continuous walk (unpainted runs go back over drawn line); `loose` pieces draw alongside it.
 * `exit` / `exitSmall`: the way back over drawn lines to where the thread leaves on wide / narrow screens. */
export type Figure = {{ width: number; main: readonly Run[]; loose: readonly Run[]; exit: string; exitSmall: string }};
/** Points are in 1/{SCALE} of the drawing's height. */
export const FIGURE_SCALE = {SCALE};
export const STAKEHOLDERS: Record<"brand" | "agency" | "creator", Figure> = {json.dumps(data, separators=(",", ":"))};
'''
open(os.path.join(HERE, "..", "..", "components", "thread", "stakeholders.ts"), "w", newline="\n").write(ts)
print("bytes", len(ts))
