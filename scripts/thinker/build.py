"""
Builds components/thread/thinker.ts from scripts/thinker/source.png: the single-line
drawing of someone holding their head under a tangle of thoughts, drawn by the thread
at the end of the home page (Contact).

  pip install scikit-image pillow scipy
  python scripts/thinker/build.py [--debug]

The drawing is skeletonised into edges (scripts/signature/graph.py), then walked as
one stroke: from the right end of the line (where the thread arrives), carrying
straight on through every crossing, the way it was drawn. --debug writes
scripts/thinker/walk.png, the walk coloured from start (blue) to end (red).
"""
import json, math, os, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw
from skimage.morphology import skeletonize
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
SIG = os.path.join(HERE, "..", "signature")
TMP = tempfile.gettempdir().replace("\\", "/")
UP = 2  # skeletonise at 2x for clean thin lines

gray = np.array(Image.open(os.path.join(HERE, "source.png")).convert("L"))
big = np.array(Image.fromarray(gray).resize((gray.shape[1] * UP, gray.shape[0] * UP), Image.LANCZOS))
ink = ndi.binary_closing(big < 150, iterations=1)
np.save(f"{TMP}/sk.npy", skeletonize(ink))
np.save(f"{TMP}/dist.npy", ndi.distance_transform_edt(ink))

src = open(os.path.join(SIG, "graph.py")).read()
src = src.replace("'sk.npy'", f"'{TMP}/sk.npy'").replace("'dist.npy'", f"'{TMP}/dist.npy'").replace("'graph.json'", f"'{TMP}/graph.json'")
exec(src)

# --- Walk the drawing as one stroke ---------------------------------------------
# Like scripts/signature/walk.py (carry straight on through crossings), but when the
# pen runs out of fresh line it travels back along lines already in the drawing
# (shortest route through the skeleton) instead of jumping, so no stray straight
# lines appear. Only pieces the skeleton left disconnected need a short hop.
import heapq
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

def dirv(pts, n=10):
    a, b = pts[0], pts[min(n, len(pts) - 1)]
    v = (b[0] - a[0], b[1] - a[1]); m = math.hypot(*v) or 1
    return (v[0] / m, v[1] / m)

def route_to_fresh(node, used):
    """Shortest path along the drawing from `node` to a node that still has an unused edge."""
    best, prev, q = {node: 0}, {}, [(0, 0, node)]
    tie = 0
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
i, end = max(ends, key=lambda t: oriented(*t)[0][0])  # the right end of the line, where the thread comes in
used, walked, hops = set(), [], []
while True:
    pts = oriented(i, end); used.add(i); walked.append(pts)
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
        walked += [oriented(j, e2) for j, e2 in path]  # retrace drawn lines
        node = target
        vin = dirv(walked[-1][::-1]) if path else vin
        if path: vin = (-vin[0], -vin[1])
        cands = [(j, e2) for j, e2 in inc[node] if j not in used]
        i, end = max(cands, key=lambda t: vin[0] * dirv(oriented(*t))[0] + vin[1] * dirv(oriented(*t))[1])
        continue
    # disconnected piece: hop to the nearest unused edge end
    last = pts[-1]
    i, end = min(((j, e2) for j in range(len(EG)) if j not in used for e2 in (0, 1)), key=lambda t: math.dist(last, oriented(*t)[0]))
    hops.append(round(math.dist(last, oriented(i, end)[0]) / UP))
print("disconnected hops (px):", hops)

def rdp(pts, eps):
    if len(pts) < 3: return pts
    (ax, ay), (bx, by) = pts[0], pts[-1]
    n = math.hypot(bx - ax, by - ay) or 1
    ds = [abs((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / n for x, y in pts]
    k = int(np.argmax(ds))
    return rdp(pts[:k + 1], eps)[:-1] + rdp(pts[k:], eps) if ds[k] > eps else [pts[0], pts[-1]]

# One stroke: join the walked edges; any pen lift becomes a short straight hop.
pts, lifts = [], []
for seg in walked:
    if pts:
        gap = math.dist(pts[-1], seg[0])
        if gap > 3: lifts.append(round(gap / UP))
        seg = seg[1:] if gap < 3 else seg
    pts += seg
line = rdp(pts, 1.6)

xs = [x for x, _ in line]; ys = [y for _, y in line]
x0, y0, H = min(xs), min(ys), max(ys) - min(ys)
norm = [[round((x - x0) / H, 4), round((y - y0) / H, 4)] for x, y in line]
W = round((max(xs) - x0) / H, 4)

out = f'''/* Generated by scripts/thinker/build.py from scripts/thinker/source.png. Do not edit by hand. */
/**
 * Single-line drawing for the end of the thread: someone holding their head under a tangle
 * of thoughts. One stroke, starting at the right end of the line (bottom right).
 * Points are in units of the drawing's height (x: 0..{W}, y: 0..1).
 */
export const THINKER = {{
  width: {W},
  line: {json.dumps(norm, separators=(",", ":"))},
}} as const;
'''
open(os.path.join(HERE, "..", "..", "components", "thread", "thinker.ts"), "w").write(out)
print("edges", len(walked), "points", len(norm), "width", W, "pen lifts (px)", lifts, "bytes", len(out))

if "--debug" in sys.argv:
    import colorsys
    im = Image.new("RGB", (gray.shape[1] * UP, gray.shape[0] * UP), "white"); dr = ImageDraw.Draw(im)
    for k in range(len(line) - 1):
        c = colorsys.hsv_to_rgb(0.66 * (1 - k / len(line)), 1, 0.9)
        dr.line([line[k], line[k + 1]], fill=tuple(int(v * 255) for v in c), width=4)
    im.save(os.path.join(HERE, "walk.png"))
