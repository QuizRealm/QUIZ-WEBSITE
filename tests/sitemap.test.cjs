const {test}=require('node:test'),assert=require('node:assert/strict');
const {spawnSync}=require('node:child_process'),path=require('node:path');
test('sitemap publishing regressions: discovery, exclusions, canonicals and XML',()=>{
 const result=spawnSync(require('../tools/python.cjs')(),['-m','unittest','discover','-s','tests','-p','test_sitemap.py'],{cwd:path.resolve(__dirname,'..'),encoding:'utf8',windowsHide:true});
 assert.equal(result.status,0,result.error?.message||result.stdout+result.stderr);
});

test('playable quiz and duel pages are indexable while aliases and room sessions stay excluded',()=>{
 const fs=require('node:fs');
 const sitemap=fs.readFileSync('sitemap.xml','utf8');
 for(const name of ['quiz.html','duel.html','duel-games.html']){
   const html=fs.readFileSync(name,'utf8');
   const url='https://thequizrealm.com/'+name;
   assert.ok(sitemap.includes('<loc>'+url+'</loc>'),name+' must stay in the sitemap');
   assert.ok(html.includes('<link rel="canonical" href="'+url+'">'));
   assert.ok(html.includes('<meta name="robots" content="index,follow">'));
   assert.doesNotMatch(html,/<meta[^>]+(?:noindex|http-equiv="refresh")/i);
 }
 for(const name of ['1v1-duel.html','host-game.html','play.html','profile.html','mode.html']){
   assert.ok(!sitemap.includes('<loc>https://thequizrealm.com/'+name+'</loc>'));
 }
 assert.match(fs.readFileSync('quiz.html','utf8'),/How to play the general knowledge quiz/);
});
