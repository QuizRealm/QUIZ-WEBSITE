const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.addInitScript(()=>{localStorage.setItem('qr_consent_v1','{"analytics":false}');});});
const play=async page=>{await page.goto('/quiz.html?category=mixed&mode=daily');for(let i=0;i<10;i++){const q=await page.locator('.r-question').textContent(),right=await page.evaluate(t=>{const x=DAILY_ALL.find(q=>q.question===t);return x.options[x.correctIndex];},q);const option=page.locator('[data-answer]').filter({hasText:right}).first();await option.click();await page.locator('#quiz-next').click();}};
test('the Daily Ten page remembers the days you played and your streak',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.clock.setFixedTime(new Date('2027-02-01T09:00:00Z'));await page.goto('/daily.html');await expect(page.locator('#dt-title')).toHaveText('Your first ten are waiting');await expect(page.locator('.dt-days li')).toHaveCount(14);await expect(page.locator('.dt-numbers')).toHaveCount(0);
 await play(page);await page.goto('/daily.html');await expect(page.locator('#dt-title')).toHaveText(/out of (10|ten) today/);await expect(page.locator('.dt-days .today')).toHaveClass(/done/);await expect(page.locator('.dt-numbers b').first()).toHaveText('1');
 await page.clock.setFixedTime(new Date('2027-02-02T09:00:00Z'));await page.goto('/daily.html');await expect(page.locator('#dt-title')).toHaveText('Play today and make it 2 days');
 await play(page);await page.goto('/daily.html');await expect(page.locator('.dt-numbers b').first()).toHaveText('2');await expect(page.locator('#dt-you')).toContainText('One more day to three days');
 await page.clock.setFixedTime(new Date('2027-02-05T09:00:00Z'));await page.goto('/daily.html');await expect(page.locator('#dt-title')).toHaveText('Start a new streak today');await expect(page.locator('.dt-numbers b').nth(1)).toHaveText('2');expect(errors).toEqual([]);
});
test('yesterday is answered, tomorrow only asked, and the reminder is a calendar file',async({page})=>{
 await page.clock.setFixedTime(new Date('2027-02-01T09:00:00Z'));await page.goto('/daily.html');const asked=await page.locator('.dt-question').textContent();await expect(page.locator('.dt-answers li')).toHaveCount(10);const old=await page.locator('.dt-answers strong').allTextContents();
 expect(await page.evaluate(q=>DailyTen.set('2027-02-02').some(x=>x.question===q),asked)).toBe(true);expect(await page.locator('#dt-tomorrow').textContent()).not.toContain(await page.evaluate(q=>{const x=DAILY_ALL.find(x=>x.question===q);return x.explanation;},asked));
 expect(old.sort()).toEqual(await page.evaluate(()=>DailyTen.set('2027-01-31').map(q=>q.question).sort()));
 await page.locator('#dt-time').fill('19:30');const [file]=await Promise.all([page.waitForEvent('download'),page.locator('#dt-add').click()]);expect(file.suggestedFilename()).toBe('daily-ten.ics');const text=require('fs').readFileSync(await file.path(),'utf8');expect(text).toContain('RRULE:FREQ=DAILY');expect(text).toMatch(/DTSTART:\d{8}T193000\r\n/);await expect(page.locator('#dt-added')).toContainText('daily-ten.ics');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
});
