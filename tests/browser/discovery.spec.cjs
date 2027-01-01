const {test,expect}=require('@playwright/test');
const home=require('../../site/home.json');
const collections=require('../../site/collections.json');
test.beforeEach(async({page})=>{
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.goto('/');
  await page.locator('[data-choice=no]').click();
});
test('header routes to trivia, arcade and focused library search',async({page})=>{
  // Phones keep these links in the menu so that the header fits in one row.
  const phone=page.viewportSize().width<=760;
  const tab=async name=>{
    if(!phone)return page.locator('.qr-tabs').getByText(name).click();
    await expect(page.locator('.qr-tabs')).toBeHidden();
    await page.getByRole('button',{name:'Menu',exact:true}).click();
    await page.locator('.qr-menu-main').getByText(name,{exact:true}).click();
  };
  await page.locator('.qr-tabs').getByText('Trivia').click();
  await expect(page.locator('[data-filter=trivia]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('#library-grid article:visible:not([data-kind=trivia])')).toHaveCount(0);
  await tab('Arcade');
  await expect(page).toHaveURL(/arcade\.html$/);
  await page.locator('.qr-search-link').click();
  await expect(page.locator('#game-search')).toBeFocused();
  await page.keyboard.type('Word Ladder');
  await expect(page.getByRole('heading',{name:'Word Ladder',exact:true})).toBeVisible();
  await tab('Hubs');
  await expect(page.locator('#collections')).toBeInViewport();
});
test('all featured cards lead to illustrated hubs with working games and related collections',async({page})=>{
  const links=page.locator('.hub-row a');
  expect(await links.evaluateAll(cards=>cards.map(a=>a.pathname))).toEqual(home.collections.map(c=>'/'+c.url));
  await page.locator('#collections .row-title a').click();
  await expect(page.locator('#collections .hub-gallery a')).toHaveCount(Object.keys(collections).length);
  for(const name of Object.keys(collections)){
    await page.goto('/'+name);
    await expect(page.locator('.hub-cover img')).toHaveJSProperty('complete',true);
    expect(await page.locator('.hub-cover img').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator('#collection-games .night-play').first()).toBeVisible();
    await expect(page.locator('.hub-gallery a')).toHaveCount(3);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width+1);
  }
});
test('the feature starts a geography quiz',async({page})=>{
  await page.locator('.scene:visible .start').click();
  await expect(page).toHaveURL(/quiz\.html\?category=geography/);
  await expect(page.locator('.r-question')).toBeVisible();
});
test('Arcade, Trivia and Duels each promote four different games and their full collection',async({page})=>{
  for(const [id,title,href] of [['arcade','Arcade','/arcade.html'],['trivia','Trivia','/categories.html?filter=trivia'],['duels','Duels','/duel-games.html']]){
    const section=page.locator('#'+id);
    await expect(section.getByRole('heading',{name:title,exact:true})).toBeVisible();
    await expect(section.locator('.row-title a')).toHaveAttribute('href',href);
    const cards=section.locator('.night-play');
    await expect(cards).toHaveCount(4);
    const targets=await cards.evaluateAll(links=>links.map(a=>a.getAttribute('href').slice(1)));
    expect(targets).toEqual(home.sections.find(s=>s.id===id).games);
    expect(new Set(targets).size).toBe(4);
    await cards.last().scrollIntoViewIfNeeded();
    await expect(cards.last()).toBeInViewport();
  }
});
