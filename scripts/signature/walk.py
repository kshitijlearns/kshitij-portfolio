# Greedy walk over skeleton edges; gives each edge a stable index used by ORDER.
import math
_g = json.load(open("/tmp/graph.json"))["edges"]
E2 = [{"a": e["a"], "b": e["b"], "pts": [(x, y) for y, x in e["pts"]]} for e in _g]
def dirv(pts, n=10):
    a, b = pts[0], pts[min(n, len(pts) - 1)]
    v = (b[0] - a[0], b[1] - a[1]); m = math.hypot(*v) or 1
    return (v[0] / m, v[1] / m)
inc = {}
for i, e in enumerate(E2):
    inc.setdefault(e['a'], []).append((i, 0)); inc.setdefault(e['b'], []).append((i, 1))
deg = {c: len(v) for c, v in inc.items()}
used = set(); order = []
def oriented(i, end):  # end=0: start from a
    p = E2[i]['pts']; return p if end == 0 else p[::-1]
# start: leftmost endpoint
cands = [(min(E2[i]['pts'][0][0] if end == 0 else E2[i]['pts'][-1][0], 9e9), i, end) for c, v in inc.items() if deg[c] == 1 for i, end in v]
_, i, end = min(cands)
while True:
    pts = oriented(i, end); used.add(i); order.append(pts)
    node = E2[i]['b'] if end == 0 else E2[i]['a']
    vin = dirv(pts[::-1]); vin = (-vin[0], -vin[1])
    best = None
    for j, e2 in inc.get(node, []):
        if j in used: continue
        v = dirv(oriented(j, e2)); dot = vin[0] * v[0] + vin[1] * v[1]
        if best is None or dot > best[0]: best = (dot, j, e2)
    if best and best[0] > -0.3:
        _, i, end = best; continue
    rem = [j for j in range(len(E2)) if j not in used]
    if not rem: break
    last = pts[-1]
    # pen lift: next stroke = unused edge end closest to the pen, biased to keep moving right
    sc = []
    for j in rem:
        for e2 in (0, 1):
            p0 = oriented(j, e2)[0]
            sc.append((math.dist(last, p0) + max(0, last[0] - p0[0]) * 0.6, j, e2))
    _, i, end = min(sc)
walked = order
