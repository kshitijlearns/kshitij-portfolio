import numpy as np, math, json
sk = np.load('sk.npy'); dist = np.load('dist.npy')
H, W = sk.shape
pix = set(zip(*np.nonzero(sk)))
N8 = [(-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)]
nb = lambda p: [(p[0]+a, p[1]+b) for a, b in N8 if (p[0]+a, p[1]+b) in pix]
deg = {p: len(nb(p)) for p in pix}
nodes = {p for p in pix if deg[p] != 2}
# merge adjacent node pixels into clusters
cl = {}; cid = 0
for p in nodes:
    if p in cl: continue
    stack = [p]; cl[p] = cid
    while stack:
        q = stack.pop()
        for r in nb(q):
            if r in nodes and r not in cl: cl[r] = cid; stack.append(r)
    cid += 1
centers = {}
for p, c in cl.items(): centers.setdefault(c, []).append(p)
centers = {c: tuple(np.mean(v, axis=0)) for c, v in centers.items()}
# trace edges
edges = []; seen = set()
for p in nodes:
    for q in nb(p):
        if q in nodes:
            continue
        if (p, q) in seen: continue
        path = [p, q]; prev, cur = p, q
        while cur not in nodes:
            nxt = [r for r in nb(cur) if r != prev and r not in path[-3:]]
            if not nxt: break
            prev, cur = cur, nxt[0]; path.append(cur)
        seen.add((p, q)); seen.add((path[-1], path[-2]))
        edges.append({'a': cl[p], 'b': cl.get(path[-1], -1), 'pts': path})
# loops with no nodes (closed rings)
covered = set(x for e in edges for x in e['pts'])
rest = pix - covered
while rest:
    s = next(iter(rest)); path = [s]; prev = None; cur = s
    while True:
        nxt = [r for r in nb(cur) if r != prev and r in rest and r not in path]
        if not nxt: break
        prev, cur = cur, nxt[0]; path.append(cur)
    rest -= set(path)
    if len(path) > 5: edges.append({'a': -2, 'b': -2, 'pts': path})
edges = [e for e in edges if len(e['pts']) >= 4 or (e['a'] != e['b'])]
# drop tiny spurs (skeleton noise) at endpoints
def is_end(c): return sum(1 for e in edges if e['a'] == c) + sum(1 for e in edges if e['b'] == c) == 1
edges = [e for e in edges if not (len(e['pts']) < 12 and (is_end(e['a']) or is_end(e['b'])))]
print(len(edges), 'edges')
json.dump({'edges': [{'a': e['a'], 'b': e['b'], 'pts': [[int(y), int(x)] for y, x in e['pts']]} for e in edges],
           'centers': {str(k): [float(v[0]), float(v[1])] for k, v in centers.items()}}, open('graph.json', 'w'))
