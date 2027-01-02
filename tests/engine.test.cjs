const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../assets/progress.js'),'utf8');
function load(saved,now='2026-11-02T12:00:00Z'){
  let current=Date.parse(now);class Clock extends Date{constructor(...args){super(...(args.length?args:[current]));}static now(){return current;}}
  const values=new Map(saved?[['QR_PROFILE',JSON.stringify(saved)]]:[]),listeners={};
  const root={localStorage:{getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)},addEventListener:(n,cb)=>{listeners[n]=cb;},dispatchEvent(){},CustomEvent:class{constructor(type,data){this.type=type;this.detail=data?.detail;}}};
  vm.runInNewContext(source,{window:root,Date:Clock,Math,JSON,Set,Number,String,Object,Array});return{engine:root.GameEngine,advance:days=>{current+=days*86400000;},storage:values};
}
test('migrates old XP and names without inventing game completions',()=>{const {engine}=load({xp:4600,nickname:'Old Player',badges:['legacy']});const s=engine.getUserSnapshot();assert.equal(s.xp,4600);assert.equal(s.nickname,'Old Player');assert.equal(s.level,7);assert.equal(s.stats.games,0);});
test('legacy XP is recorded once instead of multiplying an XP total',()=>{const {engine}=load();engine.addXP(250);engine.saveGameResult('Color Code Breaker',250,1);const s=engine.getUserSnapshot();assert.equal(s.xp,250);assert.equal(s.history[0].xp,250);assert.equal(s.history[0].accuracy,null);assert.ok(!s.badges.includes('perfect_round'));});
test('completes a scored quiz and deduplicates an attempt',()=>{const {engine}=load();assert.equal(engine.completeGame('Science',10,10,{attemptId:'same'}),true);const before=engine.getUserSnapshot().xp;assert.equal(engine.completeGame('Science',10,10,{attemptId:'same'}),false);const s=engine.getUserSnapshot();assert.equal(s.xp,before);assert.equal(s.stats.games,1);assert.ok(s.badges.includes('first_game'));assert.ok(s.badges.includes('perfect_round'));});
test('explicit round rewards include zero and are awarded atomically once',()=>{const {engine}=load();engine.completeGame('Hangman',0,1,{xp:0,scored:false,attemptId:'loss'});assert.equal(engine.state.xp,0);assert.equal(engine.state.history[0].xp,0);engine.completeGame('Timeline',6,6,{xp:300,attemptId:'win'});engine.completeGame('Timeline',6,6,{xp:300,attemptId:'win'});assert.equal(engine.state.xp,300);assert.equal(engine.state.stats.games,2);engine.completeGame('Reward limit',1,1,{xp:20000});assert.equal(engine.state.xp,10300);});
test('daily challenge is rewarded once per UTC date, including after reloading',()=>{const first=load();first.engine.completeGame('Daily',8,10,{daily:true,attemptId:'one'});const saved=JSON.parse(first.storage.get('QR_PROFILE'));const next=load(saved);assert.equal(next.engine.completeGame('Daily',9,10,{daily:true,attemptId:'two'}),false);assert.equal(next.engine.getUserSnapshot().dailyDates.length,1);assert.equal(next.engine.getUserSnapshot().xp,saved.xp);});
test('streak increases on consecutive dates and resets after a missed day',()=>{const {engine,advance}=load();engine.completeGame('Game',1,1);engine.completeGame('Game',1,1);assert.equal(engine.state.streak,1);advance(1);engine.completeGame('Game',1,1);assert.equal(engine.state.streak,2);advance(2);assert.equal(engine.state.streak,0);engine.completeGame('Game',1,1);assert.equal(engine.state.streak,1);assert.equal(engine.state.bestStreak,2);});
test('non-scored arcade/reflection rounds cannot unlock a perfect quiz badge',()=>{const {engine}=load();engine.completeGame('Reaction Time Test',5,5,{scored:false});assert.ok(!engine.state.badges.includes('perfect_round'));assert.equal(engine.state.history[0].accuracy,null);});
test('backups reject invalid data and escape imported player names',()=>{const {engine}=load();assert.throws(()=>engine.importData('{"xp":100}'));engine.setNickname('<script>name</script>');assert.ok(!engine.state.nickname.includes('<'));const backup=engine.exportData();engine.reset();engine.importData(backup);assert.equal(engine.state.nickname,'scriptname/script');assert.throws(()=>engine.importData('x'.repeat(1000001)));});
test('badges derive from actual milestones and history keeps a bounded tail',()=>{const {engine}=load();for(let i=0;i<205;i++)engine.completeGame('Game '+i%6,2,5,{attemptId:String(i)});const s=engine.state;assert.equal(s.history.length,200);assert.equal(s.stats.games,205);assert.ok(s.badges.includes('explorer'));assert.ok(s.badges.includes('twenty_games'));engine.unlockAchievement('fake_badge');assert.ok(!engine.state.badges.includes('fake_badge'));});
test('a replay earns XP once and saved games survive backup and restore',()=>{
 const {engine}=load();
 engine.beginRound('Test');
 assert.equal(engine.finishRound('Test',5,5),true);
 assert.equal(engine.finishRound('Test',5,5),false);
 assert.equal(engine.state.xp,100);
 engine.beginRound('Test');
 engine.finishRound('Test');
 assert.equal(engine.state.stats.games,2);
 assert.equal(engine.state.stats.perfect,1);
 engine.toggleFavorite('trivia/science');
 const copy=engine.exportData();
 engine.reset();
 assert.equal(engine.state.favorites.length,0);
 engine.importData(copy);
 assert.equal(engine.state.favorites[0],'trivia/science');
 assert.equal(engine.toggleFavorite('trivia/science'),false);
});
test('ignore missing, mismatched and repeated results, including after reload',()=>{
 const {engine}=load();
 assert.equal(engine.finishRound('Alpha',5,5),false);
 engine.beginRound('Alpha');
 engine.beginRound('Beta');
 assert.equal(engine.finishRound('Alpha',5,5),false);
 assert.equal(engine.finishRound('Beta',5,5),true);
 assert.equal(engine.finishRound('Beta',5,5),false);
 const restored=load(JSON.parse(engine.exportData())).engine;
 assert.equal(restored.finishRound('Beta',5,5),false);
 assert.equal(restored.state.xp,100);
 assert.equal(restored.state.stats.games,1);
});
