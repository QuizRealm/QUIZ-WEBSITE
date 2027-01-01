const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.addInitScript(()=>localStorage.setItem('qr_consent_v1','{"analytics":false}'));
});
test('rematch keeps player settings, resets the board and awards only completed duels',async({page})=>{
  await page.goto('/duel.html?category=science');
  await expect(page.locator('link[href*="round-ui.css"]')).toHaveCount(1);
  await page.setViewportSize({width:320,height:680});
  await expect(page.locator('#duel-topic')).toHaveValue('science');
  await page.locator('#duel-p1').fill('Alex & Sam');
  await page.locator('#duel-p2').fill('Jordan');
  await expect(page.locator('#duel-settings [type=submit]')).toBeInViewport({ratio:1});
  await page.locator('#duel-settings [type=submit]').click();
  for(let i=0;i<10;i++){
    await expect(page.locator('.rd-score[aria-current]')).toContainText(i%2?'Jordan':'Alex & Sam');
    await page.locator('#duel-ready').click();
    await page.keyboard.press('1');
    await page.locator('#duel-next').click();
  }
  await expect(page.locator('.rd-hub')).toHaveAttribute('href','/duel-games.html');
  await expect(page.locator('#duel-again')).toBeInViewport({ratio:1});
  await expect(page.locator('.rd-nextgame')).toHaveAttribute('href','/tic-tac-toe-trivia.html');
  await page.evaluate(()=>{navigator.share=async data=>{window.shared=data;};});
  await page.locator('#duel-share').click();
  await expect(page.locator('#duel-shared')).toHaveText('Shared.');
  expect(await page.evaluate(()=>shared.url)).toBe('https://thequizrealm.com/duel.html?category=science');
  await page.waitForTimeout(1000);
  await expect(page.locator('#qr-share')).toHaveCount(0);
  await page.locator('#duel-again').click();
  await expect(page.locator('.rd-score strong')).toHaveText(['0 / 5','0 / 5']);
  await expect(page.locator('.rd-score[aria-current]')).toContainText('Alex & Sam');
  expect(await page.evaluate(()=>GameEngine.state.stats.games)).toBe(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
test('topic buttons pick the duel topic and the full list stays available',async({page})=>{
  await page.goto('/duel.html');
  await expect(page.locator('.rd-topic')).toBeHidden();
  await page.getByRole('button',{name:'Food',exact:true}).click();
  await expect(page.locator('#duel-topic')).toHaveValue('food');
  await page.getByRole('button',{name:'More',exact:true}).click();
  await expect(page.locator('#duel-topic')).toBeVisible();
  await expect(page.getByRole('button',{name:'Food',exact:true})).toHaveAttribute('aria-pressed','false');
});
test('solo progress marks each answer and offers the same topic in a duel',async({page})=>{
  await page.goto('/quiz.html?category=science');
  await expect(page.locator('.rd-trail i')).toHaveCount(10);
  for(let i=0;i<10;i++){
    await page.keyboard.press('2');
    await expect(page.locator('.rd-trail .hit,.rd-trail .miss')).toHaveCount(i+1);
    await page.locator('#quiz-next').click();
  }
  await expect(page.locator('.rd-next a[href="/duel.html?category=science"]')).toBeVisible();
  expect(await page.evaluate(()=>GameEngine.state.stats.games)).toBe(1);
});

test('the canonical quiz, older quiz links and original duel URL reach the intended games',async({page})=>{
  await page.goto('/quiz.html');
  await expect(page.locator('.r-question')).toBeVisible();
  await expect(page.locator('.rd-trail i')).toHaveCount(10);
  await expect(page.locator('.quiz-guide .quiz-topics a')).toHaveCount(6);
  await page.locator('.quiz-guide summary').first().click();
  await expect(page.locator('.quiz-guide details p').first()).toBeVisible();
  await page.locator('.quiz-guide a[href="/duel.html"]').click();
  await expect(page.locator('#duel-settings')).toBeVisible();
  await page.goto('/1v1-duel.html?category=history');
  await expect(page).toHaveURL(/\/duel\.html\?category=history/);
  await expect(page.locator('#duel-topic')).toHaveValue('history');
  await page.goto('/quiz.html?category=general');
  await expect(page.locator('.r-question')).toBeVisible();
  await page.goto('/quiz.html?category=social_battery');
  await expect(page.locator('#quiz-app .r-button').first()).toHaveAttribute('href','/social-battery-test.html');
});
