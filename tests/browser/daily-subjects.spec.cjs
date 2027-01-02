const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.addInitScript(()=>localStorage.setItem('tqr:privacy',JSON.stringify({analytics:false,ads:false})));});
const essential=page=>page.getByRole('button',{name:/essential only/i}).click({timeout:1500}).catch(()=>{});

test('a daily subject quiz is the same all day, changes tomorrow and is ticked afterwards',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-01-05T09:00:00Z'));
 await page.goto('/daily.html');await essential(page);await expect(page.locator('.daily-subject')).toHaveCount(9);
 await page.locator('[data-daily=superhero]').click();await expect(page.locator('#quiz-topic')).toHaveText('Daily Superhero Quiz');
 const first=await page.locator('.r-question').textContent();await page.reload();await expect(page.locator('.r-question')).toHaveText(first);
 await expect(page.locator('#round-guide')).toHaveText('How the daily Superhero Quiz works');
 for(let i=0;i<10;i++){await page.locator('[data-answer]').nth(i%4).click();await page.locator('#quiz-next').click();}
 await expect(page.locator('.r-result-score')).toBeVisible();await expect(page.getByRole('link',{name:/more daily quizzes/i})).toBeVisible();
 await page.goto('/daily.html');await expect(page.locator('[data-daily=superhero]')).toHaveClass(/is-done/);await expect(page.locator('[data-daily=movies]')).not.toHaveClass(/is-done/);
 await page.clock.setFixedTime(new Date('2027-01-06T09:00:00Z'));await page.goto('/daily.html');await expect(page.locator('[data-daily=superhero]')).not.toHaveClass(/is-done/);
 await page.goto('/quiz.html?category=superhero&mode=daily');await expect(page.locator('.r-question')).not.toHaveText(first);
});

test('the topic pages offer their daily quiz',async({page})=>{
 await page.goto('/hero-hub.html');await essential(page);await page.getByRole('link',{name:/play today’s superhero quiz/i}).click();await expect(page.locator('#quiz-topic')).toHaveText('Daily Superhero Quiz');
 await page.goto('/quiz.html?category=mixed&mode=daily');await expect(page.locator('#quiz-topic')).toHaveText('The Daily Ten');
});
