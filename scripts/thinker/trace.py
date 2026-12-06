"""
Shared tracer for the single-line drawings the home-page thread draws
(used by scripts/thinker/build.py and scripts/about/build.py).

trace(path) skeletonises a drawing into edges (scripts/signature/graph.py) and walks it
as one stroke from the right end of its line, carrying straight on through every
crossing the way it was drawn. Where the pen runs out of fresh line it travels back
along lines already drawn instead of jumping; only pieces that aren't connected to the
rest start a new stroke. resample() spreads a fixed number of points along the strokes,
normalise() expresses them in units of the drawing's height.
"""
import heapq, json, math, os, tempfile
import numpy as np
from PIL import Image
from skimage.morphology import skeletonize
from scipy import ndimage as ndi

SIG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "signature")
TMP = tempfile.gettempdir().replace("\\", "/")
UP = 2  # skeletonise at 2x for clean thin lines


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


def trace(path):
    """Skeletonise the image at `path` and walk it; returns the strokes (lists of (x, y) in 2x pixels)."""
    gray = np.array(Image.open(path).convert("L"))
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
