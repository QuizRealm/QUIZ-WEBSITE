/* Players choose when to change the feature. Leave vertical scrolling to the browser. */
(()=>{
  const hero=document.querySelector('.spotlight');
  if(!hero)return;
  const scenes=[...hero.querySelectorAll('.scene')];
  const controls=hero.querySelector('.feature-controls');
  const indicators=controls.querySelectorAll('span');
  let active=0, touch=null;
  function step(direction){
    active=(active+direction+scenes.length)%scenes.length;
    scenes.forEach((scene,i)=>{
      scene.hidden=i!==active;
      indicators[i].setAttribute('aria-current',String(i===active));
    });
  }
  controls.hidden=false;
  for(const button of controls.querySelectorAll('button')){
    button.addEventListener('click',()=>step(Number(button.dataset.step)));
  }
  hero.addEventListener('touchstart',event=>{
    touch=event.touches.length===1 ? event.touches[0] : null;
  },{passive:true});
  hero.addEventListener('touchend',event=>{
    if(!touch)return;
    const end=event.changedTouches[0];
    const dx=end.clientX-touch.clientX,dy=end.clientY-touch.clientY;
    if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*2)step(dx<0?1:-1);
    touch=null;
  });
})();
