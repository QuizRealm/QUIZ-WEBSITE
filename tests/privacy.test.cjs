const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../assets/privacy.js'),'utf8');
function load(gpc=false,prior=false){
 const values=new Map(),scripts=[],counters=[],location={hostname:'thequizrealm.com',reload(){location.reloaded=true;}};
 if(prior)values.set("qr_consent_v1",JSON.stringify({analytics:true}));
 const document={addEventListener(){},getElementById:()=>null,createElement:tag=>({tag,setAttribute(k,v){this[k]=v}}),head:{append:el=>{if(el.tag==='script')(/cloudflareinsights/.test(el.src)?counters:scripts).push(el)}}};
 const window={dataLayer:[]},localStorage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
 vm.runInNewContext(code,{window,document,location,localStorage,navigator:{globalPrivacyControl:gpc},Date,JSON,Boolean});return{window,scripts,counters,values,location};
}
test('production GTM is blocked until opt-in and excludes earlier queued events',()=>{
 const {window,scripts,location}=load();assert.equal(scripts.length,0);window.dataLayer.push({event:'before_consent'});window.RealmPrivacy.choose(true);assert.equal(scripts.length,1);assert.equal(scripts[0].src,'https://www.googletagmanager.com/gtm.js?id=GTM-ML3F7KLZ');assert.ok(!window.dataLayer.some(e=>e.event==='before_consent'));const consent=window.dataLayer.filter(e=>e[0]==='consent');assert.ok(consent.every(e=>e[2].ad_storage==='denied'&&e[2].ad_user_data==='denied'&&e[2].ad_personalization==='denied'));assert.equal(window.RealmPrivacy.analyticsAllowed(),true);window.RealmPrivacy.choose(false);assert.equal(window.RealmPrivacy.analyticsAllowed(),false);assert.equal(location.reloaded,true);
});
test('Global Privacy Control keeps analytics disabled',()=>{
 const {window,scripts}=load(true);window.RealmPrivacy.choose(true);assert.equal(scripts.length,0);assert.equal(window.RealmPrivacy.analyticsAllowed(),false);
});
test('game events go to the existing GA4 destination only after consent and omit personal fields',()=>{
 const {window}=load(),events=[];
 window.gtag=(...args)=>events.push(args);
 vm.runInNewContext(fs.readFileSync('assets/progress.js','utf8'),{window});
 const engine=window.GameEngine;
 engine.beginRound('Test');
 engine.finishRound('Test');
 assert.equal(events.length,0);
 window.RealmPrivacy.choose(true);
 engine.trackEvent('game_start',{game_name:'Demo',nickname:'Private',room:'ABCD'});
 engine.completeGame('Demo',4,5);
 const sent=events.filter(e=>e[0]==='event');
 assert.deepEqual(sent.map(e=>e[1]),['game_start','game_complete']);
 assert.equal(sent[1][2].game_score,4);
 assert.ok(sent.every(e=>e[2].send_to==='G-JJNQCVEXT1'&&!e[2].nickname&&!e[2].room));
 window.RealmPrivacy.choose(false);
 engine.beginRound('Test');
 assert.equal(events.filter(e=>e[0]==='event').length,2);
});

test('prior opt-in initializes the tag before a deferred quiz can start',()=>{
 const {window,scripts}=load(false,true);
 assert.equal(scripts.length,1);
 vm.runInNewContext(fs.readFileSync('assets/progress.js','utf8'),{window});
 window.GameEngine.beginRound('Test');
 const events=window.dataLayer.filter(x=>x[0]==='event');
 assert.equal(events.length,1);
 assert.equal(events[0][1],'game_start');
});

test('cookieless page counter stays off until a site token is set and is not tied to the Google choice',()=>{
 const token=/const COUNTER_TOKEN='([^']*)'/.exec(code)[1];
 const {scripts,counters}=load();
 assert.equal(counters.length,token?1:0);assert.equal(scripts.length,0);
 assert.equal(load(true).counters.length,0);
});
