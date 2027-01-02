const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('no page shows link code to visitors',()=>{const root=path.resolve(__dirname,'..');
 for(const f of fs.readdirSync(root).filter(f=>f.endsWith('.html')))assert.ok(!/\]\([A-Za-z0-9_\/-]+\.html/.test(fs.readFileSync(path.join(root,f),'utf8').replace(/<script\b[\s\S]*?<\/script>/g,'')),f);});
