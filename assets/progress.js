/* TheQuizRealm progress. Local first; no account, network requests or tracking. */
(function (root) {
  'use strict';
  if (root.GameEngine && root.GameEngine.version === 3) return;
  const KEY = 'QR_PROFILE';
  const finite = (v, max = 100000000) => Math.min(max, Math.max(0, Number.isFinite(Number(v)) ? Number(v) : 0));
  const dayKey = (date = new Date()) => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
  const dailyKey = () => new Date().toISOString().slice(0,10);
  const badges = [
    {id:'first_game', title:'First steps', description:'Finish your first game.', goal:1, metric:'games'},
    {id:'five_games', title:'Finding your rhythm', description:'Finish five games.', goal:5, metric:'games'},
    {id:'twenty_games', title:'Regular visitor', description:'Finish twenty games.', goal:20, metric:'games'},
    {id:'explorer', title:'Curious mind', description:'Try five different games or quiz topics.', goal:5, metric:'variety'},
    {id:'perfect_round', title:'Clean sweep', description:'Answer every question correctly in a round of at least five.', goal:1, metric:'perfect'},
    {id:'streak_three', title:'Three in a row', description:'Finish a game on three consecutive days.', goal:3, metric:'bestStreak'},
    {id:'streak_seven', title:'A week of curiosity', description:'Finish a game on seven consecutive days.', goal:7, metric:'bestStreak'},
    {id:'daily_five', title:'Daily regular', description:'Complete five daily challenges on different dates.', goal:5, metric:'dailies'},
    {id:'thousand_xp', title:'Making progress', description:'Earn 1,000 XP.', goal:1000, metric:'xp'},
    {id:'level_ten', title:'Realm explorer', description:'Reach level ten.', goal:10, metric:'level'}
  ];
  const validKey=k=>typeof k==='string' && /^[a-z0-9][a-z0-9_./-]{0,99}$/i.test(k);
  const oldNames={'Solar Grid':'Sun and Moon Puzzle','Vortex Cross':'Mini Crossword','Crossword 15x15':'Crossword 15×15','Cryptex (Wordle)':'Guess the Word','Which Came First':'Which Came First?','Resonance':'Sound Wave Puzzle','Nexus Grid':'Word Groups','Nexus':'Word Groups','Fusion Core':'Color Code Breaker','Lumina Valley':'Mirror Puzzle','The Knot Garden':'Untangle','Knot Garden':'Untangle','Refract':'Laser Mirrors','Tango Logic':'Sun and Moon Puzzle','Ink Loom':'Mini Nonogram','CryptEx':'Guess the Word','Cryptex':'Guess the Word','Chroma Shift':'Color Flip','Honeyfall':'Fruit Harvest','Midnight Market':'Spice Trader','Windward':'Wind Target','Pearl Descent':'Pearl Diver','Brunch Rush':'Breakfast Rush','Parcel Park':'Dots and Boxes','Lantern Lane':'Lights Out','Secret Summit':'Guess the Number','Tower Trek':'Tower of Hanoi','Sum Safari':'Make the Total','Compass Camp':'Find the Path','Alphabet Soup':'Word Scramble','Pocket Pairs':'Memory Match','Harbor Hop':'Boat Docking','Word Weld':'Compound Words','Mirror Meadow':'Mirror Drawing','Memory Trail':'Sequence Memory','Reaction Five':'Reaction Time Test','Stat Wars':'Football Higher or Lower','Norias Navigator':'Water Pipes Puzzle','Ebla Cryptogram':'Symbol Code Puzzle','Silk Road Bazaar':'Silk Road Trading','Silk Road Logic Grid':'Silk Road Trading','The Cradle Crucible':'Ancient Alchemy Puzzle','Cradle Crucible':'Ancient Alchemy Puzzle','The Truth Weaver':'Syrian History Puzzle','Truth Weaver':'Syrian History Puzzle','The Spice Scale':'Syrian Cooking Puzzle','Spice Scale':'Syrian Cooking Puzzle'};
  const displayName=n=>Object.hasOwn(oldNames,n)?oldNames[n]:n;
  function clean(value) {
    const v = value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    const history = Array.isArray(v.history) ? v.history.filter(h => h && typeof h.game === 'string' && Number.isFinite(Number(h.timestamp))).slice(-200).map(h => ({id:String(h.id || h.timestamp).slice(0,100),game:displayName(h.game.slice(0,100)),key:validKey(h.key)?h.key:null,score:finite(h.score),total:finite(h.total),accuracy:h.accuracy == null ? null : finite(h.accuracy,100),xp:finite(h.xp,10000),timestamp:Number(h.timestamp),daily:Boolean(h.daily)})) : [];
    const favorites=[...new Set(Array.isArray(v.favorites)?v.favorites.filter(validKey):[])].slice(-500);
    return {version:3,favorites,nickname:String(v.nickname || 'Curious Player').replace(/[<>]/g,'').slice(0,24),avatarSeed:String(v.avatarSeed || 'Player').slice(0,100),xp:finite(v.xp),history,stats:{games:Math.max(history.length,finite(v.stats?.games)),variety:Array.isArray(v.stats?.variety) ? [...new Set(v.stats.variety.filter(x=>typeof x==='string').map(displayName))].slice(0,500) : [...new Set(history.map(h=>h.game))],perfect:finite(v.stats?.perfect)},badges:Array.isArray(v.badges) ? v.badges.filter(x=>typeof x==='string').slice(0,100) : [],streak:finite(v.streak,10000),bestStreak:finite(v.bestStreak || v.streak,10000),lastPlayed:/^\d{4}-\d{2}-\d{2}$/.test(v.lastPlayed || '') ? v.lastPlayed : null,dailyDates:Array.isArray(v.dailyDates) ? [...new Set(v.dailyDates.filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x)))].slice(-400) : []};
  }
  let state;
  try { state = clean(JSON.parse(root.localStorage.getItem(KEY))); } catch { state = clean(); }
  let pendingXP = 0;
  let seen = new Set(state.history.map(h=>h.id));
  function snapshot() {
    const level = Math.floor(Math.sqrt(state.xp/100))+1;
    const rank = level >= 25 ? 'Realm Keeper' : level >= 10 ? 'Realm Explorer' : level >= 5 ? 'Trail Finder' : 'Curious Mind';
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate()-1);
    const activeStreak = [dayKey(),dayKey(yesterday)].includes(state.lastPlayed) ? state.streak : 0;
    return JSON.parse(JSON.stringify({...state,streak:activeStreak,level,rank,coins:Math.floor(state.xp/10),levelStartXP:(level-1)**2*100,nextLevelXP:level**2*100,lastDailyDate:state.dailyDates.includes(dailyKey()) ? new Date().toDateString() : null}));
  }
  function metrics() { const s=snapshot(); return {games:s.stats.games,variety:s.stats.variety.length,perfect:s.stats.perfect,bestStreak:s.bestStreak,dailies:s.dailyDates.length,xp:s.xp,level:s.level}; }
  function save() {
    const m=metrics();
    badges.forEach(b => { if(m[b.metric]>=b.goal && !state.badges.includes(b.id)) state.badges.push(b.id); });
    try { root.localStorage.setItem(KEY,JSON.stringify(state)); } catch { /* Games remain playable when storage is unavailable. */ }
    if (root.dispatchEvent && root.CustomEvent) root.dispatchEvent(new root.CustomEvent('realm:progress',{detail:snapshot()}));
    updateHeader();
  }
  function updateHeader() {
    if (!root.document) return;
    const s=snapshot();
    root.document.documentElement?.classList.toggle('qr-new-player',!s.stats.games);
    Object.entries({headerLevel:s.level,headerXP:s.xp,headerCoins:s.coins}).forEach(([id,value])=>{const el=root.document.getElementById(id);if(el)el.textContent=value.toLocaleString();});
  }
  function playedToday() {
    const today=dayKey();
    if(state.lastPlayed===today)return;
    const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
    state.streak=state.lastPlayed===dayKey(yesterday) ? state.streak+1 : 1;
    state.bestStreak=Math.max(state.bestStreak,state.streak);state.lastPlayed=today;
  }
  function cheer(key,score,total,before){
    const days=state.streak>1?' '+state.streak+'-day streak.':'';
    if(!(total>0))return 'Good game!'+days+' Who should play next?';
    if(before===null)return 'You got '+score+' of '+total+'.'+days+' Play again to beat it.';
    if(score/total>before)return 'New best: '+score+' of '+total+'!'+days;
    return 'You got '+score+' of '+total+'. Your best is '+Math.round(before*100)+'%.'+days;
  }
  function record(game,score,total,extra={}) {
    const id=String(extra.attemptId || (Date.now()+'-'+Math.random().toString(36).slice(2)));
    if(seen.has(id) || (extra.daily && state.dailyDates.includes(dailyKey()))) { pendingXP=0; return false; }
    seen.add(id);
    const valid=extra.scored!==false && Number(total)>0 && Number(score)>=0 && Number(score)<=Number(total);
    const accuracy=valid ? Math.round(Number(score)/Number(total)*100) : null;
    const xp=pendingXP || (Number.isFinite(extra.xp) ? finite(extra.xp,10000) : Math.min(200,20+(valid ? Math.round(80*Number(score)/Number(total)) : 30)));
    if(!pendingXP)state.xp+=xp;
    pendingXP=0;
    game=displayName(String(game||'Game'));
    const key=extra.daily?'daily.html':extra.gameId||root.location?.pathname?.split('/').pop();
    const earlier=state.history.filter(h=>h.key===key&&h.total===Number(total)&&h.total>0).map(h=>h.score/h.total);
    const before=earlier.length?Math.max(...earlier):null;
    state.history.push({id,key:validKey(key)?key:null,game:String(game || 'Game').slice(0,100),score:finite(score),total:finite(total),accuracy,xp,timestamp:Date.now(),daily:Boolean(extra.daily)});
    state.history=state.history.slice(-200);state.stats.games++;
    if(!state.stats.variety.includes(String(game)))state.stats.variety.push(String(game));
    if(valid && Number(total)>=5 && Number(score)===Number(total))state.stats.perfect++;
    playedToday();
    if(extra.daily && !state.dailyDates.includes(dailyKey()))state.dailyDates.push(dailyKey());
    save();
    engine.trackEvent('game_complete',{game_name:String(game||'Game').slice(0,100),game_mode:extra.daily?'daily':'standard',...(valid?{game_score:finite(score),game_total:finite(total)}:{})});
    if(valid&&root.dispatchEvent&&root.CustomEvent)root.dispatchEvent(new root.CustomEvent('realm:result',{detail:{game,score:Number(score),total:Number(total)}}));
    offerShare(String(game||'a game'),valid?cheer(key,Number(score),Number(total),before):cheer(key,0,0,null));
    return true;
  }
  let attempt=null;
  // Opens the phone's own share menu, or copies the text where there is none.
  async function share(text,url){
    engine.trackEvent('share',{game_name:String(root.document?.title||'').split('|')[0].trim().slice(0,100)});
    const nav=root.navigator;
    if(nav?.share){try{await nav.share({title:'TheQuizRealm',text,url});return 'Shared.';}catch(error){if(error?.name==='AbortError')return '';}}
    try{await nav.clipboard.writeText(text+' '+url);return 'Copied. Paste it to a friend.';}catch{return text+' '+url;}
  }
  // Older games have no share button on their result screen, so offer one here.
  function offerShare(game,message){
    const doc=root.document;if(!doc?.body||!root.location)return;
    root.setTimeout(()=>{
      if(doc.querySelector('[data-share]')||doc.getElementById('qr-share'))return;
      const el=doc.createElement('aside');el.id='qr-share';el.className='qr-share';el.setAttribute('aria-label','Share this game');
      el.innerHTML='<p role="status"></p><button type="button" class="qr-share-go">Share</button><button type="button" class="qr-share-close" aria-label="Close">×</button>';
      el.querySelector('p').textContent=message;
      el.querySelector('.qr-share-go').onclick=async()=>{const note=await share('I just played '+game+' on TheQuizRealm. Your turn:',root.location.origin+root.location.pathname);if(note)el.querySelector('p').textContent=note;};
      el.querySelector('.qr-share-close').onclick=()=>el.remove();
      doc.body.append(el);
    },900);
  }
  function beginRound(name){
    root.document?.getElementById?.('qr-share')?.remove();
    attempt={name,id:Date.now()+'-'+Math.random().toString(36).slice(2),done:false};
    engine.trackEvent('game_start',{game_name:name,game_type:'game'});
  }
  function finishRound(name,score,total){
    if(!attempt||attempt.name!==name||attempt.done)return false;
    attempt.done=true;
    return record(name,score,total,{scored:total>0,attemptId:attempt.id});
  }
  const engine={
    beginRound,finishRound,share,
    version:3,init:updateHeader,getUserSnapshot:snapshot,dayKey,dailyKey,badges,
    get state(){return snapshot();},
    addXP(amount){const xp=finite(amount,10000);if(!xp)return;state.xp+=xp;pendingXP+=xp;save();},
    saveGameResult:record,saveResult:record,
    completeGame(game,score,total,extra={}) { return record(game,score,total,extra); },
    completeDailyChallenge(score=0,total=10){if(state.dailyDates.includes(dailyKey()))return false;return record('Daily Challenge',score,total,{daily:true,attemptId:'daily-'+dailyKey()});},
    unlockAchievement(){save();},
    trackEvent(name,data={}) { if(!root.RealmPrivacy?.analyticsAllowed())return;
      if(name==='game_start'||name==='game_complete'){
        const fields={send_to:'G-JJNQCVEXT1'};
        for(const k of ['game_name','game_type','game_mode','category_id','game_score','game_total']){
          if(typeof data[k]==='string')fields[k]=data[k].slice(0,100);
          else if(Number.isFinite(data[k]))fields[k]=data[k];
        }
        root.gtag?.('event',name,fields);
      }else root.dataLayer?.push({event:name,...data}); },
    updateHeaderUI:updateHeader,
    achievementProgress(){const m=metrics();return badges.map(b=>({...b,current:Math.min(b.goal,m[b.metric]),unlocked:state.badges.includes(b.id)}));},
    toggleFavorite(key){
      if(!validKey(key))return false;
      const active=!state.favorites.includes(key);
      state.favorites=active?[...state.favorites,key].slice(-500):state.favorites.filter(k=>k!==key);
      save();return active;
    },
    setNickname(name){state.nickname=String(name||'Curious Player').replace(/[<>]/g,'').trim().slice(0,24)||'Curious Player';save();},
    exportData(){return JSON.stringify(state,null,2);},
    importData(text){if(typeof text!=='string'||text.length>1000000)throw new Error('Choose a TheQuizRealm backup smaller than 1 MB.');const data=JSON.parse(text);if(data.version!==3||!Array.isArray(data.history)||typeof data.xp!=='number')throw new Error('This is not a TheQuizRealm progress backup.');state=clean(data);seen=new Set(state.history.map(h=>h.id));pendingXP=0;save();},
    reset(){state=clean();pendingXP=0;seen=new Set();save();}
  };
  root.GameEngine=engine;
  root.addEventListener?.('storage',e=>{if(e.key===KEY){try{state=clean(JSON.parse(e.newValue));seen=new Set(state.history.map(h=>h.id));pendingXP=0;updateHeader();root.dispatchEvent(new root.CustomEvent('realm:progress'));}catch{}}});
  root.document?.addEventListener('DOMContentLoaded',updateHeader);
  save();
})(typeof window==='undefined' ? globalThis : window);
