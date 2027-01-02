const {test,expect}=require('@playwright/test');
test('choosing Essential only removes the Google Analytics cookies and keeps the rest',async({page})=>{
 await page.goto('/privacy.html');await page.evaluate(()=>{document.cookie='_ga=1; path=/';document.cookie='_ga_JJNQCVEXT1=2; path=/';document.cookie='other=3; path=/';});
 await page.locator('#qr-consent [data-choice="no"]').click();
 expect(await page.evaluate(()=>document.cookie)).toBe('other=3');await expect(page.locator('#qr-consent')).toHaveCount(0);
 for(const words of ['Allow analytics','Essential only'])await expect(page.locator('main')).toContainText(words);
});
