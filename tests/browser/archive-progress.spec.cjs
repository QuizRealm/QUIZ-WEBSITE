const {test,expect}=require('@playwright/test');
test.beforeEach(async({context})=>{
  await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await context.addInitScript(()=>localStorage.setItem('qr_consent_v1','{"analytics":false}'));
});
test('a completed spice mix earns progress only once',async({page})=>{
  await page.goto('/syria-spice-scale.html');
  await page.locator('[onclick="startGame()"]').click();
  await expect(page.locator('#lock-btn')).toBeDisabled();
  for(let i=0;i<4;i++)await page.locator('[onclick^="addSpice(25"]').click();
  await page.locator('#lock-btn').click();
  await page.evaluate(()=>lockBlend());
  const state=await page.evaluate(()=>GameEngine.state);
  expect(state.stats.games).toBe(1);
  expect(state.history[0].game).toBe('Syrian Cooking Puzzle');
  expect(state.history[0].accuracy).toBeNull();
});
test('all spelling words are possible and the first level records once',async({page})=>{
  await page.goto('/spelling.html');
  const levels=await page.evaluate(()=>LEVELS);
  for(const {letters,targets} of levels){
    expect(new Set(targets).size).toBe(targets.length);
    for(const word of targets){
      const bag=letters.slice();
      for(const char of word){
        const i=bag.indexOf(char);
        expect(i,word).toBeGreaterThan(-1);
        bag.splice(i,1);
      }
    }
  }
  await expect(page.locator('#word-clues')).toContainText('C–––');
  for(const word of levels[0].targets){
    for(const l of word)await page.locator('.letter-btn:enabled').filter({hasText:l}).first().click();
    await page.locator('[onclick="submitWord()"]').click();
  }
  const state=await page.evaluate(()=>GameEngine.state);
  expect(state.stats.games).toBe(1);
  expect(state.history[0].game).toBe('Spelling Bee');
  expect(state.stats.perfect).toBe(0);
});
test('personal reflection awards one unscored result',async({page})=>{
  await page.goto('/ick-test.html');
  await page.locator('[onclick="window.startQuiz()"]').click();
  for(let i=0;i<13;i++)await page.locator('#options-container button').first().click();
  await expect(page.locator('#result-screen')).toBeVisible();
  const state=await page.evaluate(()=>GameEngine.state);
  expect(state.stats.games).toBe(1);
  expect(state.history[0].accuracy).toBeNull();
});
