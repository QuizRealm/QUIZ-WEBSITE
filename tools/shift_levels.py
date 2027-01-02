"""Generate and validate the two Arcade campaigns. Run from the repository root."""
from collections import deque
from pathlib import Path
import json
import random

rng = random.Random(93541)

def pulse(n, magnets, walls, cores, magnet, push):
    updates = []
    for step in (1, -1, n, -n):
        pos = magnet
        while 0 <= pos+step < n*n and (abs(step)==n or pos//n==(pos+step)//n):
            pos += step
            if pos in walls:
                break
            if pos in cores:
                target = pos + (step if push else -step)
                if (0 <= target < n*n and (abs(step)==n or pos//n==target//n)
                        and target not in cores and target not in walls and target not in magnets):
                    updates.append((pos,target))
                break

    return tuple(sorted(dict(updates).get(i,i) for i in cores))

def magnet_board(level):
    n = 5 if level<40 else 6
    count = 1 + (level>=8) + (level>=50)
    while True:
        cells = rng.sample(range(n*n), count + 4 + level//20 + level//25)
        start = tuple(sorted(cells[:count]))
        magnets = cells[count:count+4+level//20]
        walls = cells[count+len(magnets):]
        todo = deque([(start,[])])
        paths = {start:[]}
        depth = 2+level//10
        while todo:
            state,route = todo.popleft()
            if len(route)>=depth:
                if not set(state).intersection(start):
                    return dict(n=n,cores=start,magnets=magnets,walls=walls,goals=state,par=depth)
                continue
            for i,m in enumerate(magnets):
                for push in (False,True):
                    after=pulse(n,magnets,walls,state,m,push)
                    if after not in paths:
                        moves=route+[2*i+int(push)]
                        paths[after]=moves
                        todo.append((after,moves))

def traffic(level):
    length=14+level//5
    while True:
        waves=[]
        for i in range(length):
            cars=rng.sample(range(4),rng.choices([1,2,3],[7-level//20,5,1+level//40])[0])
            waves.append(cars)
        states={(0,0,0,0):[]}
        for wave in waves:
            options={}
            for q,plan in states.items():
                for axis in (0,1):
                    after=tuple(max(0,q[i]+(i in wave)-(i%2==axis)) for i in range(4))
                    if max(after)<=3 and after not in options:
                        options[after]=plan+[axis]
            states=options
            if not states:
                break
        if states:
            optimum=min(states,key=sum)
            if sum(optimum)<=4 and (level<20 or sum(map(len,waves))>length*1.65):
                return dict(waves=waves,par=sum(optimum),plan=states[optimum])

if __name__=='__main__':
    campaigns={}
    for slug,create in [('magnet-factory',magnet_board),('traffic-conductor',traffic)]:
        boards=[]
        while len(boards)<100:
            board=create(len(boards))
            if board not in boards:
                boards.append(board)
        campaigns[slug]=boards
        print(slug,len(boards),flush=True)
    Path('assets/shift-levels.js').write_text('window.ArcadeLevels = '+json.dumps(campaigns,separators=(',',':'))+';\n',encoding='utf8')
