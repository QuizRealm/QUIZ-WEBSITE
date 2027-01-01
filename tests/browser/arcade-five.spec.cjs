const {test,expect}=require('@playwright/test');
for(const {slug,title} of require('../../site/arcade-five.json')){
 test('Arcade · '+title,async({page})=>{
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>localStorage.setItem('qr_consent_v1',JSON.stringify({analytics:false})));
  await page.goto('/arcade.html');
  await page.locator('#game-search').fill(title);
  await page.locator('a[href="/'+slug+'.html"]').first().click();
  const board=page.locator('#play-five');
  const words=await page.locator('.five-guide p').allTextContents();
  expect(words.join(' ').trim().split(/\s+/).length).toBeGreaterThanOrEqual(1000);
  await board.getByText('Play now').click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  await board.evaluate((root,slug)=>{
    const press=id=>{
      const b=root.querySelector('[data-action="'+id+'"]');
      if(!b||b.disabled)throw Error('Missing '+id+' '+root.innerText);
      b.click();
    };
    for(let i=0;i<200;i++){
      const has=id=>root.querySelector('[data-action="'+id+'"]:enabled');
      if(has('again'))return;
      if(has('next')){press('next');continue;}
      if(slug==='windward'){
        const s=root.innerText;
        const w=Number(s.match(/Wind (\d+)/)?.[1]||0)*(s.includes('headwind')?-1:1);
        for(const [key,val] of [['a',45],['p',Math.min(100,Number(s.match(/Flag (\d+)/)[1])-2*w)]]){
          const el=root.querySelector('#f-'+key);el.value=val;el.dispatchEvent(new Event('input'));
        }
        press('fire');
      }else if(slug==='ink-loom')press('hint');
      else if(slug==='pearl-descent'){
        if(has('bank'))press('bank');else root.querySelector('.shells button:enabled').click();
      }else if(slug==='brunch-rush'){
        if(has('serve'))press('serve');else root.querySelector('.orders button').click();
      }else if(has('score'))press('score');
      else root.querySelector('.fence:enabled').click();
    }
    throw Error('Game did not finish');
  },slug);
  await expect(board).toContainText('Final score');
  if(slug==='windward')await expect(board).toContainText('5 / 5');
  await board.getByText('Play again').click();
  await expect(board.getByText('Leave game')).toBeVisible();
  expect(await page.evaluate(()=>JSON.parse(localStorage.QR_PROFILE).history.length)).toBe(1);
  expect(errors).toEqual([]);
 });
}
