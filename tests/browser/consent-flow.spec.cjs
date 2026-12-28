const {test,expect}=require('@playwright/test');
test('real quiz on a simulated production host respects opt-in and withdrawal',async({page,request})=>{
 const tags=[];
 await page.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(u.hostname==='thequizrealm.com')return r.fulfill({response:await request.get(u.pathname+u.search)});
  if(u.hostname==='www.googletagmanager.com')tags.push(u.pathname+u.search);
  return r.fulfill({status:200,contentType:'text/javascript',body:''});
 });
 const open=f=>page.goto('https://thequizrealm.com/'+f);
 await open('');
 expect(tags).toEqual([]);
 await page.locator('[data-choice=no]').click();
 await open('quiz.html?category=science');
 expect(tags).toEqual([]);
 await page.evaluate(()=>RealmPrivacy.show());
 await page.locator('[data-choice=yes]').click();
 await expect.poll(()=>tags.length).toBe(1);
 await open('quiz.html?category=science');
 for(let i=0;i<10;i++){
  await page.locator('#quiz-app button').first().click();
  await page.getByRole('button',{name:i===9?'See my results':'Next question'}).click();
 }
 const events=await page.evaluate(()=>dataLayer.filter(x=>x[0]==='event').map(x=>[x[1],x[2].send_to]));
 expect(events).toEqual([['game_start','G-JJNQCVEXT1'],['game_complete','G-JJNQCVEXT1']]);
 await Promise.all([page.waitForEvent('load'),page.evaluate(()=>RealmPrivacy.choose(false))]);
 await open('');
 expect(tags).toEqual(Array(2).fill('/gtm.js?id=GTM-ML3F7KLZ'));
});
test('a saved game follows the player from the home screen to the profile',async({page})=>{
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 await page.goto('/');
 await page.getByText('Essential only',{exact:true}).click();
 await page.locator('.night-fav').first().click();
 await page.goto('/categories.html?filter=saved');
 await expect(page.locator('.r-card:visible')).toHaveCount(1);
 await page.goto('/profile.html');
 await expect(page.locator('#saved-games a')).toHaveCount(1);
});
