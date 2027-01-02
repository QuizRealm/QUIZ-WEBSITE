/* Runs the scripts exactly as elsewhen/index.html loads them, so a file that is published but not linked is noticed. */
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'..','elsewhen'),page=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const scripts=[...page.matchAll(/<script src="([\w-]+\.js)/g)].map(m=>m[1]).filter(f=>/^(story-|extreme-|more-|pass-worlds)/.test(f));
const box={console};box.window=box;vm.createContext(box);for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),box);
const worlds={ww1:box.STORY,...box.STORIES};
test('ten scenarios have twenty countries each on the page',()=>{
  assert.equal(Object.keys(worlds).length,10);
  for(const [id,w] of Object.entries(worlds)){assert.ok(w.countries.length>=20,id);assert.equal(new Set(w.countries.map(c=>c.id)).size,w.countries.length,id);
    for(const c of w.countries){assert.ok(c.sectors.length>=6,id+' '+c.id);for(const s of c.sectors)assert.ok(fs.existsSync(path.join(dir,'media',id,s[1]+'.jpg')),`${id} ${c.id}: ${s[1]}.jpg`);}}
});
test('nine scenarios have a complete Border Pass',()=>{
  assert.equal(box.PASSES.ids.length,9);
  for(const id of box.PASSES.ids){const p=box.PASSES.get(id),refs=p.sectors.flatMap(s=>s.cases.map(c=>c[0]));
    assert.equal(p.sectors.length,3,id);assert.equal(new Set(refs).size,12,id);assert.equal(p.options.length,4,id);
    for(const s of p.sectors)assert.equal(s.chain.length,4,id+' '+s.name);
    for(const r of refs){assert.ok(p.cases[r].decoy&&p.cases[r].verdict,id+r);assert.notEqual(p.cases[r].decoy,p.cases[r].here);}
    for(const f of [p.final.pic,...p.sectors.map(s=>s.reward[0]),...refs.map(r=>p.cases[r].photo)])assert.ok(fs.existsSync(path.join(dir,f)),id+' '+f);}
});
test('the length of an answer does not give it away',()=>{
  const all=box.PASSES.ids.flatMap(id=>Object.values(box.PASSES.get(id).cases)),shorter=all.filter(c=>c.here.length<c.decoy.length).length;
  assert.ok(shorter>all.length*.3&&shorter<all.length*.7,`the right answer is shorter in ${shorter} of ${all.length}`);
});

test('every scenario has a complete map that belongs to the same build', () => {
  const dir = path.join(__dirname, '..', 'elsewhen'), read = n => JSON.parse(fs.readFileSync(path.join(dir, 'maps', n + '.json'), 'utf8'));
  const pieces = Math.max(...read('land-0').a.flatMap(a => [a[0], a[1]])) + 1, hi = Math.max(...read('land-1').a.flatMap(a => [a[0], a[1]])) + 1;
  for (const id of ['ours', 'ww1', 'ottoman', 'axis', 'nuclear1962', 'baghdad', 'rome', 'ussr', 'plague', 'nointernet', 'tsunami']) {
    const m = read(id); assert.ok(m.o.length >= Math.max(pieces, hi), id + ' has too few pieces');
    assert.equal(Math.max(...m.o), m.s.length - 1, id); for (const s of m.s) assert.match(s[1], /^#[0-9a-f]{6}$/i, id + ' ' + s[0]);
  }
  assert.match(fs.readFileSync(path.join(dir, 'storymap.js'), 'utf8'), /const BUILD = '[0-9a-f]{8}'/);
});
