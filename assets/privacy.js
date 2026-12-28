/* Basic opt-in analytics. Advertising remains disabled until approval and CMP setup. */
(function(){
  'use strict';
  const KEY='qr_consent_v1';
  window.dataLayer=window.dataLayer||[];
  window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  const denied={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};
  window.gtag('consent','default',denied);
  let loaded=false;
  const preference=()=>{try{return JSON.parse(localStorage.getItem(KEY));}catch{return null;}};
  function load(){
    if(loaded||!preference()?.analytics||['localhost','127.0.0.1'].includes(location.hostname)||navigator.globalPrivacyControl)return;
    loaded=true;
    // The existing Google tag also has an Ads destination. Restrict its network access
    // while allowing analytics, local content and the multiplayer service.
    const policy=document.createElement('meta');
    policy.httpEquiv='Content-Security-Policy';
    policy.content="connect-src 'self' data: blob: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.googleapis.com https://*.gstatic.com https://*.firebaseio.com wss://*.firebaseio.com https://*.firebaseapp.com https://cdn.jsdelivr.net https://api.dicebear.com https://api.qrserver.com; img-src 'self' data: blob: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.googleusercontent.com https://*.gstatic.com https://*.googleapis.com https://api.qrserver.com https://api.dicebear.com https://www.transparenttextures.com https://i.pinimg.com https://static1.srcdn.com https://preview.redd.it https://media.giphy.com https://images.unsplash.com https://upload.wikimedia.org https://cdn.jsdelivr.net";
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
    document.getElementById('qr-consent')?.remove();
    if(analytics)load();else if(loaded)location.reload();
  }
  function show(reopen=true){
    document.getElementById('qr-consent')?.remove();
    const el=document.createElement('section');el.id='qr-consent';el.className='qr-consent';el.setAttribute('aria-label','Privacy choices');
    el.innerHTML='<div><p>Allow optional analytics to help improve the games? <a href="/privacy.html">Privacy details</a></p></div><div class="qr-consent-actions"><button type="button" data-choice="no">Essential only</button><button type="button" data-choice="yes">Allow analytics</button></div>';
    el.querySelector('[data-choice="no"]').onclick=()=>choose(false);el.querySelector('[data-choice="yes"]').onclick=()=>choose(true);const header=document.querySelector('quiz-header,quiz-home-header');
    if(header)header.after(el);else document.body.prepend(el);
    if(reopen){el.scrollIntoView({block:'center'});el.querySelector('button').focus({preventScroll:true});}
  }
  window.RealmPrivacy={analyticsAllowed:()=>Boolean(preference()?.analytics)&&!navigator.globalPrivacyControl,show,choose};
  // Establish prior opt-in before deferred games announce the first round.
  load();
  document.addEventListener('DOMContentLoaded',()=>{if(!preference()&&!navigator.globalPrivacyControl)show(false);else load();});
})();
