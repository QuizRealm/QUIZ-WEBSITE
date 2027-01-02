const {test,expect}=require('@playwright/test');
// Every bank a level can load must be playable: distinct options and one marked answer.
const quizzes=[['indian-epics-cryptex','quizData',3],['indus-valley-cryptex','quizData',3],['hinglish-word-ladder','quizData',3],['urdu-slang-word-ladder','quizData',3],['real-madrid-quiz','questions',2],['syria-mythology-quiz','mythQuestions',3]];
const unlock=(page,id)=>page.evaluate(k=>localStorage.setItem('qr_levels_'+k,JSON.stringify([99,99,99])),id);
for(const [id,bank,count] of quizzes)test(id+' has '+count+' playable levels',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/'+id+'.html');
  await expect(page.locator('.qr-levels button')).toHaveCount(count);await expect(page.locator('.qr-levels button').nth(1)).toBeDisabled();
  await unlock(page,id);await page.reload();const seen=new Set();
  for(let i=0;i<count;i++){
    await page.locator('.qr-levels button').nth(i).click();
    const set=await page.evaluate(name=>eval(name).map(q=>({text:q.riddle||q.scenario||q.question||q.q,options:q.options||q.a,right:q.correct??q.answer??q.c})),bank);
    for(const q of set){expect(q.text).toBeTruthy();expect(seen.has(q.text)).toBe(false);seen.add(q.text);expect(new Set(q.options).size).toBe(4);expect(q.options[q.right]).toBeTruthy();}
  }
  expect(errors).toEqual([]);
});
test('passing level 1 opens level 2, and the Taxila riddle accepts Taxila',async({page})=>{
  await page.clock.install();await page.goto('/indus-valley-cryptex.html');
  expect(await page.evaluate(()=>{const q=quizData.find(x=>x.riddle.includes('university city'));return q.options[q.correct];})).toBe('Taxila');
  await page.evaluate(()=>startGame());
  for(let i=0;i<8;i++){await page.evaluate(()=>optionsGrid.children[quizData[currentQuestion].correct].click());await page.clock.runFor(1700);}
  await expect(page.locator('#final-score-text')).toHaveText('8');await page.clock.runFor(2500);
  await page.reload();await expect(page.locator('.qr-levels button').nth(1)).toBeEnabled();
});
test('Real Madrid quiz reports the real number of right answers',async({page})=>{
  await page.clock.install();await page.goto('/real-madrid-quiz.html');await page.evaluate(()=>startGame());
  for(let i=0;i<20;i++){await page.evaluate(n=>{const c=questions[currentIdx].c;document.getElementById('options-grid').children[n<15?c:(c+1)%4].click();},i);await page.clock.runFor(1600);}
  await expect(page.locator('#final-correct')).toHaveText('15/20');
});
test('Syria claims and figures work on every level',async({page})=>{
  await page.clock.install();await page.goto('/syria-truth-weaver.html');await unlock(page,'syria-truth-weaver');await page.reload();
  for(let i=0;i<3;i++){await page.locator('.qr-levels button').nth(i).click();await page.evaluate(()=>startGame());
    for(let n=0;n<7;n++){await page.evaluate(()=>answer(questions[currentQuestionIndex].isFact));await page.clock.runFor(3700);}
    await expect(page.locator('#final-score')).toHaveText('7');await page.evaluate(()=>resetGame());await page.clock.runFor(1500);}
  await page.goto('/syria-historical-figures.html');await unlock(page,'syria-historical-figures');
  for(let i=0;i<3;i++){await page.reload();await page.locator('.qr-levels button').nth(i).click();await page.evaluate(()=>startGame());
    for(let n=0;n<5;n++){await page.evaluate(()=>{const want=figuresData[currentQ].name;[...document.getElementById('options-container').children].find(b=>b.innerText.trim()===want).click();});await page.clock.runFor(1300);}
    await expect(page.locator('#final-score')).toHaveText('5');}
});
test('Ebla has five tablets and the Silk Road has three ledgers',async({page})=>{
  await page.goto('/syria-ebla-cryptogram.html');await page.evaluate(()=>startGame());
  for(let i=1;i<=5;i++){await expect(page.locator('#tablet-status')).toContainText('Tablet '+i+' of 5');
    const word=await page.evaluate(()=>targetWord);for(let n=0;n<word.length;n++)await page.locator('input[data-index="'+n+'"]').fill(word[n]);
    await page.getByRole('button',{name:'Verify Translation'}).click();}
  await expect(page.locator('#result-screen')).toHaveClass(/active/);
  await page.goto('/syria-silk-road-bazaar.html');
  // Each ledger's clues must allow exactly the stored answer.
  const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms([...a.slice(0,i),...a.slice(i+1)]).map(p=>[x,...p]));
  const who=['zayd','layla','omar','huda'],rules=[
    null,
    m=>m.zayd[1]==='Cairo'&&who.some(w=>m[w][0]==='Spices'&&m[w][1]==='Athens')&&m.omar[0]==='Glass'&&m.layla[0]!=='Spices'&&who.some(w=>m[w][0]==='Soap'&&m[w][1]==='Rome'),
    m=>m.zayd[0]!=='Glass'&&m.omar[0]!=='Glass'&&who.some(w=>m[w][0]==='Glass'&&m[w][1]==='Petra')&&m.huda[1]==='Rome'&&who.some(w=>m[w][0]==='Soap'&&m[w][1]==='Cairo')&&m.zayd[1]!=='Cairo'&&m.zayd[0]!=='Silk'];
  const answers=await page.evaluate(()=>ledgers.map(l=>l.answer));
  for(const i of [1,2]){const ok=[];for(const g of perms(['Silk','Soap','Glass','Spices']))for(const c of perms(['Rome','Cairo','Athens','Petra'])){const m=Object.fromEntries(who.map((w,k)=>[w,[g[k],c[k]]]));if(rules[i](m))ok.push(m);}expect(ok).toEqual([answers[i]]);}
  await page.evaluate(()=>startGame());
  for(const a of answers){for(const w of who){await page.locator('#good-'+w).selectOption(a[w][0]);await page.locator('#city-'+w).selectOption(a[w][1]);}await page.evaluate(()=>verifyLedger());}
  await expect(page.locator('#result-screen')).toHaveClass(/active/);
});
test('Daily Ten does not repeat a question for thirty-six days, and both pages deal the same set',async({page})=>{
  const start=Math.ceil(Math.floor(Date.parse('2027-01-03')/864e5)/36)*36*864e5;await page.goto('/daily.html');
  const sets=await page.evaluate(start=>Array.from({length:36},(_,d)=>DailyTen.set(new Date(start+d*864e5).toISOString().slice(0,10)).map(q=>q.question)),start);expect(new Set(sets.flat()).size).toBe(360);
  for(const d of [0,1,17,35]){await page.clock.setFixedTime(start+d*864e5+36e5);await page.goto('/quiz.html?category=mixed&mode=daily');const seen=[];
    for(let i=0;i<10;i++){seen.push(await page.locator('.r-question').textContent());await page.locator('#quiz-app .r-option').first().click();await page.getByRole('button',{name:/next|result|finish/i}).first().click();}
    expect(seen.sort()).toEqual(sets[d].sort());}
});
test('people who played before the new questions keep their set of 2 January',async({page})=>{
  await page.goto('/daily.html');expect(await page.evaluate(()=>{const old=new Set(DAILY_ALL.slice(0,170).map(q=>q.question));return DailyTen.set('2027-01-02').every(q=>old.has(q.question))&&DailyTen.set('2027-01-03').some(q=>!old.has(q.question));})).toBe(true);
});
test('the water wheel clock runs',async({page})=>{
  await page.goto('/syria-norias-navigator.html');await page.evaluate(()=>startGame());
  await expect(page.locator('#timer')).toHaveText(/00:0[1-9]/,{timeout:6000});
});
