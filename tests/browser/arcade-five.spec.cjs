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
    if(slug==='rush-hour-escape'||slug==='deep-orbit'){
      const board=window.ArcadeLevels[slug][0];
      if(board.cars){
        for(const [i,to] of window.FlightRules.solve(board,board.cars.map(car=>car[0]))){
          press('car'+i);press('move'+to);
        }
      }else{
        for(const field of ['angle','power']){
          const input=root.querySelector('#db-'+field);
          input.value=board[field];
          input.dispatchEvent(new Event('input'));
        }
        press('launch');
      }
      return;
    }
    for(let i=0;i<200;i++){
      const has=id=>root.querySelector('[data-action="'+id+'"]:enabled');
      if(has('again'))return;
      if(has('next')){press('next');continue;}
      if(slug==='rush-hour-escape'||slug==='deep-orbit'){
        const board=window.ArcadeLevels[slug][0];
        if(board.cars){
          for(const [i,to] of window.FlightRules.solve(board,board.cars.map(c=>c[0]))){
            press('car'+i);press('move'+to);
          }
        }else{
          for(const key of ['angle','power']){
            const slider=root.querySelector('#db-'+key);
            slider.value=board[key];slider.dispatchEvent(new Event('input'));
          }
          press('launch');
        }
        return;
      }else if(slug==='magnet-factory'||slug==='traffic-conductor'){
        const board=window.ArcadeLevels[slug][0];
        if(board.plan){
          for(const direction of board.plan){press('axis'+direction);press('tick');}
        }else{
          for(const code of window.ShiftRules.solve(board,board.cores)){
            press(code%2?'push':'pull');
            press('mag'+Math.floor(code/2));
          }
        }
        return;
      }else if(slug==='tiny-metro'||slug==='arrow-exodus'){
        const board=window.ArcadeLevels[slug][0];
        if(board.plan){
          board.plan.forEach(i=>press('link'+i));
          press('open');
        }else board.paths.forEach((_,i)=>press('arrow'+(board.paths.length-1-i)));
        return;
      }else if(slug==='glassworks'||slug==='the-witness-board'){
        const puzzle=window.ArcadeLevels[slug][0];
        if(puzzle.steps){
          for(const [a,b] of puzzle.steps){press('tube'+a);press('tube'+b);}
        }else{
          puzzle.answer.forEach((v,i)=>press('cell'+i+'-'+v));
          press('submit');
        }
        return;
      }else if(slug==='honeyfall'){
        const fruit=root.querySelector('.hf-tile:not(:disabled)');
        press(fruit.dataset.action);
        press(fruit.dataset.action);
      }else if(slug==='midnight-market'){
        if(i===0)press('buy0');
        press('night');
      }else if(slug==='windward'){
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
test('Spice Trader · bag limit, reset, forecast and sale',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('qr_consent_v1',JSON.stringify({analytics:false})));
  await page.goto('/midnight-market.html');
  const action=id=>page.locator('[data-action="'+id+'"]');
  await action('start').click();
  const tip=(await page.locator('.mm-tip').innerText()).match(/(Chilli|Mint|Cinnamon) will cost (\d+)/);
  const index=['Chilli','Mint','Cinnamon'].indexOf(tip[1]);
  const stall=page.locator('.mm-stall').nth(index);
  const price=parseInt(await stall.locator('strong small').innerText());
  expect(Number(tip[2])).toBeGreaterThan(price);
  await page.locator('#play-five').evaluate(root=>{
    for(let i=0;i<8;i++)root.querySelector('[data-action=buy1]').click();
  });
  await expect(action('buy1')).toBeDisabled();
  await action('undo').click();
  await expect(page.locator('#play-five')).toContainText('60 coins');
  await action('buy'+index).click();
  await action('night').click();
  await expect(stall.locator('strong small')).toContainText(tip[2]+' coins');
  await action('sell'+index).click();
  await expect(page.locator('#play-five')).toContainText((60-price+Number(tip[2]))+' coins');
});

test('Fruit Harvest · preview, confirmation and scoring',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('qr_consent_v1',JSON.stringify({analytics:false})));
  await page.goto('/honeyfall.html');
  await page.getByText('Play now').first().click();
  await page.locator('.hf-tile:enabled').first().click();
  const fruit=page.locator('.hf-tile[aria-pressed=true]');
  const size=await fruit.count();
  expect(size).toBeGreaterThanOrEqual(2);
  await expect(page.locator('.fnote')).toContainText('= '+size**2+' honey');
  await expect(page.locator('#play-five')).toContainText('18 moves left');
  await fruit.last().click();
  await expect(page.locator('#play-five')).toContainText('17 moves left');
  await expect(page.locator('.hf-meter')).toHaveAttribute('value',String(size**2));
  await expect(page.locator('.hf-tile')).toHaveCount(36);
});
