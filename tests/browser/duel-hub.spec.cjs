const {test,expect}=require('@playwright/test');
test('two-player hub offers direct play and passes a chosen topic to duel setup',async({page})=>{
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.goto('/duel-games.html');
  const hub=page.locator('.match-hub');
  const start=hub.getByRole('link',{name:'Play Trivia Duel'});
  await expect(start).toBeInViewport({ratio:1});
  await expect(start).toHaveAttribute('href','/duel.html');
  await expect(hub.locator('.match-card a')).toHaveCount(4);
  await expect(hub.locator('.match-topics a')).toHaveCount(6);
  await expect(hub.getByRole('link',{name:'Date night games'})).toHaveCount(1);
  expect(await hub.locator('a').evaluateAll(links=>links.every(a=>a.getBoundingClientRect().height>=44))).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  await hub.getByRole('link',{name:'Geography',exact:true}).click();
  await expect(page.locator('#duel-topic')).toHaveValue('geography');
});
