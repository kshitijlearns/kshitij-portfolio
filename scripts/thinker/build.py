"""
Builds components/thread/thinker.ts from two single-line drawings for the end of the
home-page thread (Contact):

  source.png  someone holding their head under a tangle of thoughts (the "tangle")
  idea.png    someone thinking with a lit bulb above (what "pull to untangle" turns it into)

  pip install scikit-image pillow scipy
  python scripts/thinker/build.py [--debug]

Each drawing is skeletonised into edges (scripts/signature/graph.py) and walked as one
stroke from the right end of its line (where the thread arrives), carrying straight on
through every crossing the way it was drawn. Where the pen runs out of fresh line it
travels back along lines already drawn instead of jumping; only pieces that aren't
connected to the rest (the bulb's rays) start a new stroke. Both drawings are then
resampled to the same number of points so one can morph into the other.
--debug writes scripts/thinker/walk-<name>.png, each walk coloured blue (start) to red (end).
"""
import heapq, json, math, os, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw
from skimage.morphology import skeletonize
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SIG = os.path.join(HERE, "..", "signature")
TMP = tempfile.gettempdir().replace("\\", "/")
UP = 2  # skeletonise at 2x for clean thin lines
POINTS = 1600  # both drawings are resampled to this many points, so they can morph


def rdp(pts, eps):
    if len(pts) < 3: return pts
    (ax, ay), (bx, by) = pts[0], pts[-1]
    n = math.hypot(bx - ax, by - ay) or 1
    ds = [abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / n for x, y in pts]
    k = int(np.argmax(ds))
    return rdp(pts[:k + 1], eps)[:-1] + rdp(pts[k:], eps) if ds[k] > eps else [pts[0], pts[-1]]


def dirv(pts, n=10):
    a, b = pts[0], pts[min(n, len(pts) - 1)]
    v = (b[0] - a[0], b[1] - a[1]); m = math.hypot(*v) or 1
    return (v[0] / m, v[1] / m)


def trace(png):
    """Skeletonise `png` and walk it; returns the strokes (lists of (x, y) in 2x pixels)."""
    gray = np.array(Image.open(os.path.join(HERE, png)).convert("L"))
    big = np.array(Image.fromarray(gray).resize((gray.shape[1] * UP, gray.shape[0] * UP), Image.LANCZOS))
    ink = ndi.binary_closing(big < 150, iterations=1)
    np.save(f"{TMP}/sk.npy", skeletonize(ink))
    np.save(f"{TMP}/dist.npy", ndi.distance_transform_edt(ink))
    src = open(os.path.join(SIG, "graph.py")).read()
    src = src.replace("'sk.npy'", f"'{TMP}/sk.npy'").replace("'dist.npy'", f"'{TMP}/dist.npy'").replace("'graph.json'", f"'{TMP}/graph.json'")
    exec(src, {})

    G = json.load(open(f"{TMP}/graph.json"))["edges"]
    EG = [{"a": e["a"], "b": e["b"], "pts": [(x, y) for y, x in e["pts"]]} for e in G]
    for i, e in enumerate(EG):  # give loose ends their own node ids
        if e["a"] < 0: e["a"] = f"s{i}"
        if e["b"] < 0: e["b"] = f"e{i}"
    inc = {}
    for i, e in enumerate(EG):
        inc.setdefault(e["a"], []).append((i, 0)); inc.setdefault(e["b"], []).append((i, 1))
    length = [sum(math.dist(p, q) for p, q in zip(e["pts"], e["pts"][1:])) for e in EG]
    oriented = lambda i, end: EG[i]["pts"] if end == 0 else EG[i]["pts"][::-1]
    far_node = lambda i, end: EG[i]["b"] if end == 0 else EG[i]["a"]

    def route_to_fresh(node, used):
        """Shortest path along the drawing from `node` to a node that still has an unused edge."""
        best, prev, q, tie = {node: 0}, {}, [(0, 0, node)], 0
        while q:
            d, _, n = heapq.heappop(q)
            if d > best.get(n, 9e18): continue
            if any(j not in used for j, _ in inc.get(n, [])):
                path, cur = [], n
                while cur != node:
                    j, end, p = prev[cur]; path.append((j, end)); cur = p
                return n, path[::-1]
            for j, end in inc.get(n, []):
                m = far_node(j, end); nd = d + length[j]
                if nd < best.get(m, 9e18):
                    best[m] = nd; prev[m] = (j, end, n); tie += 1; heapq.heappush(q, (nd, tie, m))
        return None, None

    ends = [(i, end) for c, v in inc.items() if len(v) == 1 for i, end in v]
    i, end = max(ends, key=lambda t: oriented(*t)[0][0])  # the right end of the line
    used, strokes, stroke = set(), [], []
    while True:
        pts = oriented(i, end); used.add(i); stroke.append(pts)
        node = far_node(i, end)
        vin = dirv(pts[::-1]); vin = (-vin[0], -vin[1])
        best = None
        for j, e2 in inc.get(node, []):
            if j in used: continue
            v = dirv(oriented(j, e2)); dot = vin[0] * v[0] + vin[1] * v[1]
            if best is None or dot > best[0]: best = (dot, j, e2)
        if best and best[0] > -0.3:
            _, i, end = best; continue
        if len(used) == len(EG): break
        target, path = route_to_fresh(node, used)
        if target is not None:
            stroke += [oriented(j, e2) for j, e2 in path]  # retrace drawn lines
            if path:
                vin = dirv(stroke[-1][::-1]); vin = (-vin[0], -vin[1])
            cands = [(j, e2) for j, e2 in inc[target] if j not in used]
            i, end = max(cands, key=lambda t: vin[0] * dirv(oriented(*t))[0] + vin[1] * dirv(oriented(*t))[1])
            continue
        # a piece not connected to the rest: lift the pen, start a new stroke at the nearest unused end
        strokes.append(stroke); stroke = []
        last = pts[-1]
        i, end = min(((j, e2) for j in range(len(EG)) if j not in used for e2 in (0, 1)), key=lambda t: math.dist(last, oriented(*t)[0]))
    strokes.append(stroke)

    out = []
    for s in strokes:
        pts = []
        for seg in s:
            pts += seg[1:] if pts and math.dist(pts[-1], seg[0]) < 3 else seg
        out.append(rdp(pts, 1.6))
    return out


def resample(strokes, n):
    """n points spread evenly along all strokes; returns (points, indices that start a new stroke)."""
    lens = [sum(math.dist(p, q) for p, q in zip(s, s[1:])) for s in strokes]
    total = sum(lens)
    counts = [max(2, round(n * L / total)) for L in lens]
    counts[int(np.argmax(counts))] += n - sum(counts)
    pts, breaks = [], []
    for s, L, c in zip(strokes, lens, counts):
        if pts: breaks.append(len(pts))
        cum = [0.0]
        for p, q in zip(s, s[1:]): cum.append(cum[-1] + math.dist(p, q))
        k = 0
        for j in range(c):
            t = L * j / (c - 1)
            while k < len(s) - 2 and cum[k + 1] < t: k += 1
            seg = cum[k + 1] - cum[k] or 1
            u = (t - cum[k]) / seg
            pts.append((s[k][0] + (s[k + 1][0] - s[k][0]) * u, s[k][1] + (s[k + 1][1] - s[k][1]) * u))
    return pts, breaks


def normalise(pts):
    xs = [x for x, _ in pts]; ys = [y for _, y in pts]
    x0, y0, H = min(xs), min(ys), max(ys) - min(ys)
    return [[round((x - x0) / H, 4), round((y - y0) / H, 4)] for x, y in pts], round((max(xs) - x0) / H, 4)


drawings = {}
for name, png in (("tangle", "source.png"), ("idea", "idea.png")):
    strokes = trace(png)
    pts, breaks = resample(strokes, POINTS)
    line, width = normalise(pts)
    drawings[name] = {"line": line, "width": width, "breaks": breaks}
    print(name, "strokes", len(strokes), "points", len(line), "width", width)
    if "--debug" in sys.argv:
        import colorsys
        im = Image.new("RGB", (1200, 1200), "white"); dr = ImageDraw.Draw(im)
        sc = 1100
        P = [(50 + x * sc / max(1, width), 50 + y * sc / max(1, width)) for x, y in line]
        for k in range(len(P) - 1):
            if k + 1 in breaks: continue
            c = colorsys.hsv_to_rgb(0.66 * (1 - k / len(P)), 1, 0.9)
            dr.line([P[k], P[k + 1]], fill=tuple(int(v * 255) for v in c), width=3)
        im.save(os.path.join(HERE, f"walk-{name}.png"))

T, I = drawings["tangle"], drawings["idea"]
out = f'''/* Generated by scripts/thinker/build.py from scripts/thinker/source.png and idea.png. Do not edit by hand. */
/**
 * The two drawings at the end of the thread, each {POINTS} points in units of its own height
 * (x: 0..width, y: 0..1), starting at the right end of its line (bottom right). Point k of
 * one drawing morphs into point k of the other.
 */
export const THINKER = {{
  /** Someone holding their head under a tangle of thoughts: one continuous stroke. */
  width: {T["width"]},
  line: {json.dumps(T["line"], separators=(",", ":"))},
}} as const;

export const IDEA = {{
  /** Someone thinking with a lit bulb above. */
  width: {I["width"]},
  line: {json.dumps(I["line"], separators=(",", ":"))},
  /** Point indices that start a new stroke (the bulb's rays aren't joined to the rest). */
  breaks: {json.dumps(I["breaks"])},
}} as const;
'''
open(os.path.join(HERE, "..", "..", "components", "thread", "thinker.ts"), "w").write(out)
print("bytes", len(out), "idea breaks", I["breaks"])
