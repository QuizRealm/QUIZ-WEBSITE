const {test,expect}=require('@playwright/test');const puzzles=require('../../site/nexus-puzzles.json');
const quiet=page=>page.addInitScript(()=>localStorage.setItem('tqr:privacy',JSON.stringify({analytics:false,ads:false})));

test('crossword keys, hint, help and reveal all work',async({page})=>{
 await quiet(page);await page.setViewportSize({width:1200,height:900});await page.goto('/crossword.html');
 if(await page.locator('#categoryModal.show').count())await page.locator('.catBtn').first().click();
 await page.getByRole('button',{name:/essential only/i}).click({timeout:1500}).catch(()=>{});
 const letters=()=>page.evaluate(()=>cells.flat().filter(c=>c.val).length);
 await page.evaluate(()=>{const c=slots.across[0]||slots.down[0];focusClue(c.id,slots.across[0]?'across':'down')});
 await page.keyboard.type('zqz');expect(await letters()).toBe(3);
 await page.keyboard.press('Backspace');expect(await letters()).toBeGreaterThanOrEqual(2);
 await page.evaluate(()=>{resetPuzzle()});
 await page.evaluate(()=>{const s=slots.across.find(x=>x.cells.length>3);focusClue(s.id,'across')});
 const before=await page.evaluate(()=>[active.r,active.c]);await page.keyboard.press('ArrowRight');
 expect(await page.evaluate(()=>[active.r,active.c])).toEqual([before[0],before[1]+1]);
 const count=await letters();await page.locator('#hintBtn').click();expect(await letters()).toBe(count+1);
 await page.locator('#helpBtn').click();await expect(page.locator('#helpModal')).toHaveClass(/show/);await page.locator('#helpOkay').click();await expect(page.locator('#helpModal')).not.toHaveClass(/show/);
 await page.locator('#revealBtn').click();await expect(page.locator('#revealConfirmModal')).toHaveClass(/show/);await page.locator('#revealConfirm').click();
 expect(await page.evaluate(()=>{const c=getClueById(active.clueId);return c.cells.every((p,i)=>cells[p.r][p.c].val===c.answer[i])})).toBe(true);
});

test('Word Groups offers a new puzzle at any time and after losing',async({page})=>{
 await quiet(page);await page.setViewportSize({width:390,height:844});await page.goto('/nexus.html');
 await page.getByRole('button',{name:/essential only/i}).click({timeout:1500}).catch(()=>{});
 const label=page.locator('#puzzle-label');const first=await label.textContent();
 await page.locator('#new-puzzle-btn').click();await expect(label).not.toHaveText(first);
 const current=async()=>{const id=+(await label.textContent()).replace(/\D/g,'');return puzzles.find(p=>p.id===id)};
 let p=await current();
 for(let n=0;n<4;n++){for(const g of [0,1,2,3])await page.locator('.word-card').filter({hasText:new RegExp('^\\s*'+p.groups[g].items[n].replace(/[-/.]/g,'\\$&')+'\\s*$')}).click();await page.locator('#submit-btn').click();await page.waitForTimeout(700);if(await page.locator('#deselect-btn').isEnabled()&&!await page.locator('#loss-modal').isVisible())await page.locator('#deselect-btn').click();}
 await expect(page.locator('#loss-modal')).toBeVisible();const lost=await label.textContent();
 await page.locator('#loss-next-grid-btn').click();await expect(page.locator('#loss-modal')).toBeHidden();await expect(label).not.toHaveText(lost);
 p=await current();
 for(const g of p.groups){for(const w of g.items)await page.locator('.word-card').filter({hasText:new RegExp('^\\s*'+w.replace(/[-/.]/g,'\\$&')+'\\s*$')}).click();await page.locator('#submit-btn').click();await page.waitForTimeout(900);}
 await expect(page.locator('#win-modal')).toBeVisible();await expect(page.locator('#solved-count')).toHaveText('1 of 150 solved');
 await page.locator('#replay-btn').click();await expect(page.locator('#win-modal')).toBeHidden();await expect(page.locator('.word-card')).toHaveCount(16);
});

test('the Friends character quiz can be played to a result',async({page})=>{
 await quiet(page);await page.setViewportSize({width:390,height:844});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/friendsperson.html');
 await page.getByRole('button',{name:/essential only/i}).click({timeout:1500}).catch(()=>{});
 await page.getByRole('button',{name:/enter central perk/i}).click();
 for(let i=0;i<12;i++){await expect(page.locator('#q-counter')).toHaveText(new RegExp('^'+String(i+1).padStart(2,'0')));await page.waitForTimeout(150);await page.locator('.option-btn').nth(i%4).click();}
 await page.locator('#btn-next').click();await expect(page.locator('#result-name')).toHaveText(/Green|Geller|Buffay|Tribbiani|Bing/);expect(errors).toEqual([]);
});

test('Which Came First hides the dates, does not repeat pairs and plays on in the same subject',async({page})=>{
 await quiet(page);await page.setViewportSize({width:375,height:812});await page.goto('/which-came-first.html');await page.getByRole('button',{name:/essential only/i}).click({timeout:1500}).catch(()=>{});
 await page.getByRole('button',{name:'Inventions'}).click();await page.locator('#cf [data-mode=classic]').click();const met=new Set();
 for(let round=0;round<3;round++){
  for(let i=0;i<10;i++){
   expect((await page.locator('.cf-card i').allTextContents()).join('')).toBe('');
   const names=(await page.locator('.cf-card b').allTextContents()).sort().join('|');expect(met.has(names)).toBe(false);met.add(names);
   await page.locator('[data-pick=left]').click();await expect(page.locator('.cf-card i').first()).not.toHaveText('');await expect(page.locator('[data-act=next]')).toBeInViewport();await page.locator('[data-act=next]').click();
  }
  await expect(page.locator('.cf-end .big')).toHaveText(/^\d+\/10$/);await page.getByRole('button',{name:'Ten new pairs'}).click();
 }
 expect(met.size).toBe(30);
});

test('Which Came First: one mistake ends the streak, the daily round counts once, the timeline has three lives',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await quiet(page);await page.goto('/which-came-first.html');await page.getByRole('button',{name:/essential only/i}).click({timeout:1500}).catch(()=>{});
 const older=()=>page.evaluate(()=>{const y=Object.fromEntries(CAME_ITEMS.map(x=>[x[0],x[1]])),[a,b]=[...document.querySelectorAll('.cf-card b')].map(x=>y[x.textContent]);return a<b?'left':'right';});
 await page.locator('#cf [data-mode=streak]').click();for(let i=0;i<12;i++){await page.locator(`[data-pick=${await older()}]`).click();await page.locator('[data-act=next]').click();}
 await page.locator(`[data-pick=${await older()==='left'?'right':'left'}]`).click();await page.locator('[data-act=next]').click();await expect(page.locator('.cf-end .big')).toHaveText('12');await page.locator('.cf-acts [data-act=menu]').click();await expect(page.locator('[data-mode=streak] em')).toHaveText('Best 12');
 await page.locator('#cf [data-mode=daily]').click();for(let i=0;i<10;i++){await page.locator(`[data-pick=${await older()}]`).click();await page.locator('[data-act=next]').click();}
 await expect(page.locator('.cf-end .big')).toHaveText('10/10');await page.reload();await page.locator('#cf [data-mode=daily]').click();await expect(page.locator('.cf-end .big')).toHaveText('10/10');await page.locator('.cf-acts [data-act=menu]').click();
 await page.locator('#cf [data-mode=line]').click();for(let i=0;i<3;i++){const at=await page.evaluate(()=>{const y=Object.fromEntries(CAME_ITEMS.map(x=>[x[0],x[1]])),me=y[document.querySelector('.cf-hand b').textContent];return[...document.querySelectorAll('.cf-placed b')].filter(x=>y[x.textContent]<me).length;});await page.locator(`[data-slot="${at?0:1}"]`).click();await expect(page.locator('.cf-placed.off')).toHaveCount(1);await page.locator('[data-act=lnext]').click();}
 await expect(page.locator('.cf-end .big')).toHaveText('0');expect(errors).toEqual([]);
});

test('Fact or Fiction has a round of fifteen with a result, and brings new cards next time',async({page})=>{test.slow();
 await quiet(page);await page.setViewportSize({width:360,height:700});const met=new Set();
 for(let round=0;round<2;round++){
  await page.goto('/factorfiction.html');if(!round)await page.getByRole('button',{name:/essential only/i}).click({timeout:1500}).catch(()=>{});
  await page.getByRole('button',{name:/start game/i}).click();
  for(let i=0;i<15;i++){await expect(page.locator('#btn-right')).toBeEnabled();await expect(page.locator('#btn-right')).toBeInViewport();const text=await page.evaluate(()=>questions[currentCardIndex].q);expect(met.has(text)).toBe(false);met.add(text);await page.locator('#btn-right').click();await expect(page.locator('#feedback-overlay')).toHaveClass(/show/);await page.waitForTimeout(350);await page.locator('#feedback-overlay').click();}
  await expect(page.locator('#card-container')).toContainText(/\d+ of 15 right/);
 }
 expect(met.size).toBe(30);
});

test('on a small phone the game is in view after Start',async({page})=>{
 await quiet(page);await page.setViewportSize({width:360,height:640});
 for(const [file,part] of [['syria-damascus-trivia.html','main button'],['bollywood-frame-guesser.html','#plot-text'],['which-came-first.html','.cf-card'],['pakistani-drama-guesser.html','#plot-text']]){
  await page.goto('/'+file);await page.getByRole('button',{name:/essential only/i}).click({timeout:800}).catch(()=>{});
  await page.locator(file==='which-came-first.html'?'#cf [data-mode=classic]':'main button:visible').filter({hasText:/^\W*(start|begin|play|enter|launch|ten pairs)/i}).first().click();await page.waitForTimeout(1200);await expect(page.locator(part+':visible').first()).toBeInViewport();
 }
});

test('the result of a plot quiz is on the screen after the last answer',async({page})=>{
 await quiet(page);await page.setViewportSize({width:375,height:720});await page.goto('/bollywood-frame-guesser.html');await page.getByRole('button',{name:/essential only/i}).click({timeout:1500}).catch(()=>{});
 await page.locator('button[onclick^="start"]').click();
 for(let i=0;i<8;i++){await expect(page.locator('#question-counter')).toContainText('0'+(i+1)+' /');await page.locator('#options-grid button').nth(i%4).click();}
 await expect(page.locator('#rank-title')).toBeVisible();await expect(page.locator('#rank-title')).toBeInViewport();
});
