/* Basic opt-in analytics. Advertising remains disabled until approval and CMP setup. */
(function(){
  'use strict';
  const KEY='qr_consent_v1';
  // Cookieless page counts (Cloudflare Web Analytics). Paste the public site token to switch it on.
  const COUNTER_TOKEN='';
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  const denied={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};
  window.gtag('consent','default',denied);
  let loaded=false,counting=false;
  const preference=()=>{try{return JSON.parse(localStorage.getItem(KEY));}catch{return null;}};
  // Counts page views without cookies or local storage, so it does not wait for the Google Analytics choice.
  function count(){
    if(counting||!COUNTER_TOKEN||location.hostname!=='thequizrealm.com'||navigator.globalPrivacyControl)return;
    counting=true;
    const script=document.createElement('script');script.defer=true;script.src='https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon',JSON.stringify({token:COUNTER_TOKEN}));document.head.append(script);
  }
  function load(){
    if(loaded||!preference()?.analytics||['localhost','127.0.0.1'].includes(location.hostname)||navigator.globalPrivacyControl)return;
    loaded=true;
    // The existing Google tag also has an Ads destination. Restrict its network access
    // while allowing analytics, local content and the multiplayer service.
    const policy=document.createElement('meta');
    policy.httpEquiv='Content-Security-Policy';
    policy.content="connect-src 'self' data: blob: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.googleapis.com https://*.gstatic.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebaseapp.com https://cdn.jsdelivr.net https://api.dicebear.com https://api.qrserver.com https://cloudflareinsights.com; img-src 'self' data: blob: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.googleusercontent.com https://*.gstatic.com https://*.googleapis.com https://api.qrserver.com https://api.dicebear.com https://www.transparenttextures.com https://i.pinimg.com https://static1.srcdn.com https://preview.redd.it https://media.giphy.com https://images.unsplash.com https://upload.wikimedia.org https://cdn.jsdelivr.net";
    document.head.append(policy);
    // Discard events queued before consent, then establish consent before GTM.
    window.dataLayer.length=0;
    window.gtag('consent','default',denied);
    window.gtag('consent','update',{...denied,analytics_storage:'granted'});
    // Keep the published GA4 tag. The site owns consent and does not run extra CMP or advertising tags.
    window.dataLayer.push({'gtm.blocklist':['sandboxedScripts','customScripts','nonGoogleScripts','nonGoogleIframes','nonGooglePixels','html','awct','sp','flc','fls']});
    window.gtag('set',{allow_google_signals:false,allow_ad_personalization_signals:false,ads_data_redaction:true});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id=GTM-ML3F7KLZ';document.head.append(script);
  }
  function choose(analytics){
    // Stop buffered engagement on pagehide before reloading after withdrawal.
    window['ga-disable-G-JJNQCVEXT1']=!analytics||Boolean(navigator.globalPrivacyControl);
    try{localStorage.setItem(KEY,JSON.stringify({analytics:Boolean(analytics),updated:new Date().toISOString()}));}catch{}
    window.gtag('consent','update',{...denied,analytics_storage:analytics?'granted':'denied'});
    hide();
    if(analytics)load();else if(loaded)location.reload();
  }
  let watcher=null;
  function hide(){
    watcher?.disconnect();watcher=null;
    document.getElementById('qr-consent')?.remove();
    document.body?.style.removeProperty('--qr-consent-space');document.body?.classList.remove('qr-asking');
  }
  function show(reopen=true){
    hide();
    const el=document.createElement('section');el.id='qr-consent';el.className='qr-consent';el.setAttribute('aria-label','Privacy choices');
    el.innerHTML='<div><p><strong>Can we count your visit?</strong> With your OK, Google Analytics cookies show us which games to improve. <a href="/privacy.html">Privacy details</a></p></div><div class="qr-consent-actions"><button type="button" data-choice="no">No thanks</button><button type="button" data-choice="yes">Yes, count me</button></div>';
    el.querySelector('[data-choice="no"]').onclick=()=>choose(false);el.querySelector('[data-choice="yes"]').onclick=()=>choose(true);
    document.body.append(el);document.body.classList.add('qr-asking');
    // Reserve the same height under the page so the bar never covers the last button.
    const space=()=>document.body.style.setProperty('--qr-consent-space',el.offsetHeight+'px');
    space();if(window.ResizeObserver){watcher=new ResizeObserver(space);watcher.observe(el);}
    if(reopen)el.querySelector('button').focus({preventScroll:true});
  }
  window.RealmPrivacy={analyticsAllowed:()=>Boolean(preference()?.analytics)&&!navigator.globalPrivacyControl,show,choose};
  // Establish prior opt-in before deferred games announce the first round.
  count();
  load();
  document.addEventListener('DOMContentLoaded',()=>{if(!preference()&&!navigator.globalPrivacyControl)show(false);else load();});
})();
