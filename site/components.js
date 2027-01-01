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
})();
