(() => {
  'use strict';
  const id = 'G-QVVF6YS20F';
  const live = ['https://thegallerystudio.art', 'https://www.thegallerystudio.art'].includes(location.origin);
  if (window.tgsAnalyticsInstalled) return;
  window.tgsAnalyticsInstalled = true;
  const group = 'fc064efe-4e75-4401-b9e3-9c5493365aea';
  const work = location.pathname.match(/\/Works\/Work(\d+)\.html$/i)?.[1];
  const cleanURL = location.origin + location.pathname;
  const disabled = 'ga-disable-' + id;
  let active = false, configured = false;
  function tag() { window.dataLayer.push(arguments); }
  const denied = {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  if (live) {
    window[disabled] = true;
    window.dataLayer = window.dataLayer || [];
    tag('consent','default',{...denied, analytics_storage:'denied'});
  }
  function enable() {
    if (!live || active) return;
    active = true;
    window[disabled] = false;
    tag('consent','update',{...denied, analytics_storage:'granted'});
    if (configured) return;
    configured = true;
    tag('js',new Date());
    let referrer = '';
    try { referrer = new URL(document.referrer).origin; } catch {}
    tag('config',id,{
      send_page_view:false, page_location:cleanURL, page_referrer:referrer,
      allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_expires:15552000, cookie_update:false
    });
    event('page_view',{page_title:document.title});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  function stop() {
    window[disabled] = true;
    if (active) tag('consent','update',{...denied, analytics_storage:'denied'});
    active = false;
    for (const name of ['_ga','_ga_'+id.slice(2)]) {
      for (const domain of ['', '; Domain=thegallerystudio.art']) {
        document.cookie = name+'=; Max-Age=0; Path=/'+domain+'; SameSite=Lax';
      }
    }
  }

  const footer = document.querySelector('footer#contact');
  const privacy = document.createElement('dialog');
  privacy.setAttribute('aria-labelledby','privacy-heading');
  privacy.style.cssText='width:min(520px,90vw);max-height:80vh;overflow:auto;box-sizing:border-box;padding:28px;border:1px solid #bbb;background:#f9f9f7;color:#191815;font:400 14px/1.6 Poppins,Arial,sans-serif;text-align:left';
  privacy.innerHTML = `
    <form method="dialog"><button style="float:right;min-height:44px;font:inherit;cursor:pointer;border:none;background:none;color:inherit">Close ×</button></form>
    <h2 id="privacy-heading" style="font:500 20px/1.4 Poppins,sans-serif;margin:8px 0 24px">Privacy &amp; cookies</h2>
    <p>the gallery | Studio · Aldo De Carlo<br><a style="text-decoration:underline;color:inherit" href="mailto:hello@thegallerystudio.art">hello@thegallerystudio.art</a></p>
    <p>Essential services deliver this website and remember your choices. Cookiebot by Usercentrics manages consent. You can browse the works without optional cookies.</p>
    <p><strong>Statistics</strong> · With your consent, Google Analytics 4 measures visits and interactions with works, navigation, languages and contact links. Analytics cookies are set for up to 180 days. Advertising features are disabled.</p>
    <p><strong>Marketing</strong> · With your consent, the home page loads the original YouTube video. Google may receive your IP address and device information and use cookies. Otherwise a local photograph is shown.</p>
    <p>Google may process information outside the EEA. <a style="color:inherit;text-decoration:underline" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Google Privacy Policy <svg class="tgs-ne" aria-hidden="true" focusable="false" width="1em" height="1em" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.25"><path d="M2.5 13.5 13 3M3.5 3H13v9.5"/></svg></a></p>
    <p>Change your choices at any time below. To ask about your data, request access, correction or deletion, contact the studio. You can also contact your local data protection authority.</p>
    <div id="choices"></div>`;
  document.body.append(privacy);
  function control(parent,label,action) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label;
    button.style.cssText='font:inherit;color:inherit;cursor:pointer;background:none;border:0;padding:0;min-height:44px;text-decoration:underline;text-underline-offset:4px';
    button.onclick=action;
    parent.append(button);
    return button;
  }
  const privacyButton=control(footer,'Privacy & cookies',()=>privacy.showModal());
  const choices=privacy.querySelector('#choices');
  const video=document.querySelector('[data-tgs-video]');
  let started=false;
  function apply(statistics,marketing) {
    if (live) {
      if (statistics) enable();
      else stop();
    }
    if (!video || started===marketing) return;
    if (!marketing) {
      // Unload the player and its third-party scripts on withdrawal.
      location.reload();
      return;
    }
    started=true;
    const plugin=document.createElement('script');
    plugin.src='assets/plugins/home-jarallax.js';
    plugin.onload=()=>{
      video.dataset.jarallaxVideo=video.dataset.tgsVideo;
      window.jarallax(video,{speed:0.2});
    };
    document.head.append(plugin);
  }
  if (live) {
    const renew=control(choices,'Cookie settings',()=>{
      privacy.close();
      window.Cookiebot.renew();
    });
    renew.disabled=true;
    // Use Cookiebot as the only source of permission. Other tabs can
    // request a fresh check, but cannot grant consent via messaging.
    const channel = window.BroadcastChannel ? new BroadcastChannel('tgs-cookiebot') : null;
    const consentCookie = () => document.cookie.split('; ').find(c=>c.startsWith('CookieConsent='));
    let snapshot, previous;
    function refresh(){
      if (previous !== undefined && snapshot !== consentCookie()) {
        window[disabled] = true;
        active = false;
        location.reload();
      }
    }
    if (channel) channel.onmessage=refresh;
    window.addEventListener('pageshow',e=>{if(e.persisted) refresh()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden) refresh()});
    function sync(){
      const cmp=window.Cookiebot;
      if (!cmp?.consent) return;
      const available=typeof cmp.renew==='function' && footer.contains(privacyButton);
      renew.disabled=!available;
      // Keep the floating control as a fallback if the footer cannot reopen consent.
      document.documentElement.classList.toggle('tgs-footer-consent',
        available && (navigator.maxTouchPoints>0 || matchMedia('(any-pointer: coarse)').matches));
      const explicit=cmp.hasResponse===true && cmp.consent.method==='explicit';
      const statistics=explicit && cmp.consent.statistics===true;
      const marketing=explicit && cmp.consent.marketing===true;
      const state=String(statistics)+':'+marketing;
      snapshot=consentCookie();
      if (state===previous) return;
      previous=state;
      channel?.postMessage('check');
      apply(statistics,marketing);
    }
    for (const name of ['CookiebotOnConsentReady','CookiebotOnAccept','CookiebotOnDecline']) {
      window.addEventListener(name,sync);
    }
    const script=document.createElement('script');
    script.id='Cookiebot';
    script.src='https://consent.cookiebot.com/uc.js';
    script.dataset.cbid=group;
    script.dataset.level='strict';
    script.dataset.consentmode='disabled';
    script.async=true;
    script.onerror=()=>{choices.textContent='Cookie settings unavailable. Optional services are off. Reload to try again.'};
    document.head.append(script);
  } else {
    choices.textContent='Local preview · Cookiebot and Analytics are off. ';
    if(video) control(choices,'Load YouTube video',()=>{
      privacy.close();
      apply(false,true);
    });
  }

  function event(name,fields={}) {
    if (!active) return;
    if (work) fields.artwork_id='work_'+work;
    tag('event',name,{...fields,send_to:id,page_location:cleanURL});
  }
  document.addEventListener('click',e=>{
    const el=e.target.closest('a,button');
    if (!el || !active || el.closest('dialog[aria-labelledby="privacy-heading"]')) return;
    if (el.matches('a[href^="mailto:"]')) event('contact_click',{placement:el.closest('footer')?'footer':'page'});
    else if (el.matches('#viewAR, a[rel~="ar"]')) event('ar_click');
    else if (el.matches('.switch a') && el.hash!== (location.hash || '#grid')) event('gallery_mode',{gallery_view:el.hash==='#index'?'index':'grid'});
    else if (el.matches('.tgs-language button[lang]') && el.getAttribute('aria-pressed')!=='true') event('language_click',{selected_language:el.lang});
  },true);
  const seen = new WeakSet();
  function model(e) {
    if (!active || !e.target.matches('#head,#work3d') || seen.has(e.target)) return;
    if (e.type==='keydown' && !e.key.startsWith('Arrow')) return;
    if (e.type==='pointerdown' && e.button!==0) return;
    seen.add(e.target);
    event('model_interaction',{model_id:e.target.id==='head'?'portrait':work?'work_'+work:'about_ubermensch'});
  }
  document.addEventListener('pointerdown',model,true);
  document.addEventListener('keydown',model,true);
})();
