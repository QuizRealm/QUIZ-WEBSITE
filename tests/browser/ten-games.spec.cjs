const {test,expect}=require('@playwright/test');
const games=require('../../site/ten-games.json');
for(const game of games)test('mini game · '+game.title+' plays a full match and restarts',async({page})=>{
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
  await page.addInitScript(()=>localStorage.setItem('qr_consent_v1',JSON.stringify({analytics:false})));
  await page.goto('/'+game.url);
  await expect(page.locator('.night-how')).toContainText(game.instructions);
  const board=page.locator('#ten-game');
  if(game.id==='harbor-hop')await board.locator('[data-do=speed-step]').click();
  await board.getByRole('button',{name:'Play now'}).click();
  const result=await board.evaluate((root,id)=>{
    const get=sel=>root.querySelector(sel);
    const all=sel=>Array.from(root.querySelectorAll(sel));
    const action=a=>get('[data-do="'+a+'"]');
    const press=a=>{
      const b=action(a);
      if(!b||b.disabled)throw Error('Missing button '+a+' · '+root.textContent);
      b.click();
    };
    const puzzle=()=>{
      if(root.scrollWidth>root.clientWidth+1)throw Error('Board is too wide');
      switch(id){
        case 'sum-safari':{
          const nums=all('.tg-grid button').map(b=>+b.textContent),target=+get('h2').textContent.split(' ')[1];
          for(let a=0;a<7;a++)for(let b=a+1;b<8;b++)for(let c=b+1;c<9;c++){
            if(nums[a]+nums[b]+nums[c]===target){[a,b,c].forEach(press);press('check');return;}
          }
          throw Error('Unsolvable sum');
        }
        case 'compass-camp':{
          const cells=all('.tg-map'),paths=new Map([[0,[]]]);
          for(const [i,steps] of paths){
            [-5,-1,5,1].forEach((dx,d)=>{
              const n=i+dx;
              if(!cells[n]||cells[n].classList.contains('tg-Tree')||paths.has(n))return;
              if(Math.abs(i%5-n%5)>1)return;
              paths.set(n,[...steps,d]);
            });
          }
          paths.get(24).forEach(press);break;
        }
        case 'alphabet-soup':{
          const letters=all('.tg-grid button').map(b=>b.textContent);
          for(const k of letters)root.dispatchEvent(new KeyboardEvent('keydown',{key:k}));
          press('check');break;
        }
        case 'lantern-lane':{
          const state=all('.tg-lamp').map(b=>b.getAttribute('aria-pressed')==='true');
          for(let moves=0;moves<512;moves++){
            const copy=state.slice();
            const taps=[];
            for(let i=0;i<9;i++)if(moves&(1<<i)){
              taps.push(i);
              for(let j=0;j<9;j++)if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1)copy[j]=!copy[j];
            }
            if(copy.every(Boolean)){taps.forEach(press);return;}
          }
          throw Error('Unsolvable lights');
        }
        case 'pocket-pairs':{
          const faces={};
          for(let i=0;i<12;i++){
            press(i);
            if(action('again'))return;
            const symbol=action(i).textContent;
            (faces[symbol]??=[]).push(i);
            if(action('hide'))press('hide');
          }
          for(const pair of Object.values(faces)){
            if(action('again'))return;
            if(!action(pair[0]).disabled)pair.forEach(press);
          }
          break;
        }
        case 'harbor-hop':{
          const target=+get('.tg-hint').textContent.match(/\d+/)[0];
          for(let j=0;j<target;j++)press('move');
          press('dock');break;
        }
        case 'word-weld':press(0);break;
        case 'mirror-meadow':{
          all('.tg-photo span').forEach((s,i)=>{if(s.classList.contains('tg-pixel'))press(i+3-2*(i%4));});
          press('check');break;
        }
        case 'secret-summit':{
          for(let j=0;j<6&&get('input');j++){
            const field=get('input');
            field.value=Math.floor((+field.min+ +field.max)/2);
            press('guess');
          }
          break;
        }
        case 'tower-trek':[0,2,0,1,2,1,0,2,1,0,1,2,0,2].forEach(press);break;
      }
    };
    for(let i=0;i<5&&!action('again');i++){puzzle();if(action('next'))press('next');}
    if(!action('again'))throw Error('Game did not finish: '+root.textContent);
    return GameEngine.getUserSnapshot();
  },game.id);
  expect(result.stats.games).toBe(1);
  expect(result.history[0].game).toBe(game.title);
  if(!['pocket-pairs','tower-trek','alphabet-soup','word-weld'].includes(game.id))expect(result.history[0].score).toBe(5);
  await board.getByRole('button',{name:'Play again'}).click();
  expect(await page.evaluate(()=>GameEngine.state.stats.games)).toBe(1);
  expect(errors).toEqual([]);
});
