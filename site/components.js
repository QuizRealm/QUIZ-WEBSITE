/* Shared navigation enhancement; all links are also present in the static HTML. */
(function(){
  'use strict';
  function setup(root){
    const button=root.querySelector('.qr-menu-toggle'),nav=root.querySelector('.qr-header-nav');
    if(button && nav && !button.onclick){
      function toggle(open){
        button.setAttribute('aria-expanded',String(open));
        nav.classList.toggle('open',open);
      }
      button.onclick=()=>toggle(!nav.classList.contains('open'));
      document.addEventListener('keydown',event=>{
        if(event.key==='Escape' && nav.classList.contains('open')){
          toggle(false);
          button.focus();
        }
      });
      function closeOutside(event){
        if(!button.contains(event.target) && !nav.contains(event.target))toggle(false);
      }
      document.addEventListener('click',closeOutside);
      document.addEventListener('focusin',closeOutside);
      nav.addEventListener('click',()=>toggle(false));
    }
    root.querySelectorAll('[data-privacy]').forEach(b=>b.onclick=()=>window.RealmPrivacy?.show());
    window.GameEngine?.updateHeaderUI();
  }
  for(const tag of ['quiz-header','quiz-home-header','quiz-footer','quiz-seo-content']){
    if(!customElements.get(tag))customElements.define(tag,class extends HTMLElement{connectedCallback(){setup(this);}});
  }
  document.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('.qr-site-header,.qr-site-footer').forEach(setup);document.querySelectorAll('[data-privacy]').forEach(b=>b.onclick=()=>window.RealmPrivacy?.show());});
  /* A start button often sits below the first screen on a phone. When it disappears after the tap, bring the game
     that took its place into view, unless the visitor has scrolled in the meantime. */
  document.addEventListener('click',event=>{
    const button=event.target.closest?.('button,[role=button]');
    if(!button||!button.closest('main')||!/^\W*(start|begin|play|enter|launch|assume|ready|let|go|try again|new game)/i.test(button.textContent.trim()))return;
    const around=[];for(let e=button.parentElement;e&&e!==document.body;e=e.parentElement)around.push(e);
    let moved=false;const stop=()=>{moved=true;};
    ['wheel','touchmove'].forEach(type=>addEventListener(type,stop,{passive:true,once:true}));
    [80,400,900].forEach(wait=>setTimeout(()=>{
      if(moved||(button.isConnected&&button.getClientRects().length))return;
      const place=around.find(e=>e.isConnected&&e.getBoundingClientRect().height>40);if(!place)return;
      const game=[...place.children].find(e=>{const box=e.getBoundingClientRect();return box.height>40&&box.width>40&&getComputedStyle(e).position!=='fixed';})||place;
      moved=true;const top=game.getBoundingClientRect().top;
      if(top<0||top>innerHeight*.4)scrollTo({top:Math.max(0,scrollY+top-76)});
    },wait));
  });
})();
