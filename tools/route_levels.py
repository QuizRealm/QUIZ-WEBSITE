"""Reproduce the two Arcade campaigns with python tools/route_levels.py."""
from pathlib import Path
from random import Random
import json

rng = Random(27194)

def arrows(level):
    size = 5 + level // 20
    # Add one bent arrow at a time with an open exit. Reverse order always wins.
    while True:
        paths = []
        used = set()
        def neighbors(i):
            return [j for j in (i-size,i+size,i-1,i+1)
                    if 0<=j<size*size and (abs(i-j)==size or i//size==j//size)]
        for _ in range(120):
            start = rng.randrange(size*size)
            if start in used:
                continue
            path=[start]
            for _ in range(rng.randint(1,2+level//25)):
                available=[j for j in neighbors(path[-1]) if j not in used and j not in path]
                if not available:
                    break
                path.append(rng.choice(available))
            if len(path)<2:
                continue
            head=path[-1]
            step=head-path[-2]
            while head+step in neighbors(head):
                head+=step
                if head in used or head in path:
                    break
            else:
                paths.append(path)
                used.update(path)
        if len(paths)>=size+level//16:
            return dict(size=size,paths=paths)

def metro(level):
    width=3+int(level>=20)
    height=3+int(level>=60)
    nodes=list(range(width*height))
    links=[(i,j) for i in nodes for j in [i+1,i+width]
           if j in nodes and (j-i==width or j%width)]
    while True:
        # A random spanning tree provides a connected reference network.
        tree=[]
        connected={rng.choice(nodes)}
        while len(connected)<len(nodes):
            link=rng.choice([e for e in links if len(set(e)&connected)==1])
            tree.append(link)
            connected.update(link)
        if level>=40:
            tree.append(rng.choice([e for e in links if e not in tree]))
        distances={}
        for start in nodes:
            queue=[start]
            dist={start:0}
            for a in queue:
                for x,y in tree:
                    if a in (x,y):
                        b=y if a==x else x
                        if b not in dist:
                            queue.append(b)
                            dist[b]=dist[a]+1
            for b in nodes[start+1:]:
                direct=abs(b%width-start%width)+abs(b//width-start//width)
                if dist[b]==direct and direct>=2:
                    distances[(start,b)]=direct
        routes=[]
        for _ in range(2+level//20):
            if not distances:
                break
            pair=rng.choice(list(distances))
            routes.append([*pair,distances.pop(pair)])
        if len(routes)!=2+level//20:
            continue
        required=set(i for r in routes for i in r[:2])
        for edge in tree.copy()[::-1]:
            if any(i not in required and sum(i in e for e in tree)==1 for i in edge):
                tree.remove(edge)
        # Keep a track budget based on the verified route.
        if len(tree)>=len(routes)+2:
            return dict(width=width,height=height,links=links,routes=routes,plan=sorted(links.index(e) for e in tree))

games={}
for name,generate in [('arrow-exodus',arrows),('tiny-metro',metro)]:
    boards=[]
    seen=set()
    for i in range(100):
        while True:
            board=generate(i)
            key=str(sorted(board.get('paths',board.get('routes'))))
            if key not in seen:
                seen.add(key)
                boards.append(board)
                break
    games[name]=boards
Path('assets/route-levels.js').write_text('window.ArcadeLevels = '+json.dumps(games,separators=(',',':'))+';\n',encoding='utf8')
