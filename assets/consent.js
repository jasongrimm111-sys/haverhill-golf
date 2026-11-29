/* Haverhill Golf Club: cookie choice and Google Analytics (via Google Tag Manager), 2026-11-29.
   Nothing from Google loads until the visitor accepts analytics cookies. Consent mode starts with everything denied; accepting
   grants analytics only (never advertising). The choice is remembered in this browser and can be changed from "Cookie settings". */
(function () {
  const H = window.HGC || {}, KEY = 'hgc-consent';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', wait_for_update: 500 });
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const set = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  let loaded = false;
  function load() {
    if (loaded || !H.gtm || /enquiry.html$/.test(location.pathname)) return; loaded = true;   // never on the private conversation page: its link key must not reach analytics
    gtag('consent', 'update', { analytics_storage: 'granted' });
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(H.gtm); document.head.appendChild(s);
  }
  function clearCookies() {   // removes Google Analytics cookies if someone changes their mind
    const host = location.hostname.split('.'), domains = [''];
    for (let i = 0; i < host.length - 1; i++) domains.push('; domain=.' + host.slice(i).join('.'));
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^_ga|^_gid|^_gat/.test(n)).forEach(n => domains.forEach(d => { document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d}`; }));
  }
  function banner(again) {
    if (document.querySelector('.cookie-bar')) return;
    const b = document.createElement('div'); b.className = 'cookie-bar'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Cookies');
    b.innerHTML = `<div class="cookie-in"><div><b>Can we use analytics cookies?</b><p>We’d like to use Google Analytics to see which pages people visit and how they find us, so we can improve the website. These cookies are only set if you accept. <a href="cookies.html">Cookies policy</a></p></div>
      <div class="cookie-btns"><button type="button" class="btn pri" data-c="granted">Accept analytics</button><button type="button" class="btn" data-c="denied">No thanks</button></div></div>`;
    b.querySelectorAll('[data-c]').forEach(x => x.onclick = () => { const v = x.dataset.c, was = get(); set(v); b.remove();
      if (v === 'granted') load(); else { clearCookies(); if (was === 'granted') location.reload(); } });
    document.body.appendChild(b); if (again) b.querySelector('[data-c="' + (get() || 'granted') + '"]').focus();
  }
  const c = get();
  if (c === 'granted') load(); else if (!c && H.gtm) (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', () => banner()) : banner());

  // ---- useful actions, sent to analytics only if it has been accepted (the queue is never sent otherwise) ----
  const ev = (name, data) => window.dataLayer.push(Object.assign({ event: name }, data || {}));
  document.addEventListener('click', e => {
    const cs = e.target.closest('[data-cookie-settings]'); if (cs) { e.preventDefault(); banner(true); return; }
    if (e.target.closest('[data-chat]')) ev('chat_open');
    const a = e.target.closest('a[href]'); if (!a) return;
    const href = a.getAttribute('href') || '';
    if (/^tel:/.test(href)) ev('phone_click');
    else if (/^mailto:/.test(href)) ev('email_click');
    else if (H.book && href === H.book) ev('book_tee_time_click');
    else if (/^https?:/.test(href) && a.host !== location.host) ev('outbound_click', { link_url: href });
  });
  document.addEventListener('hgc:sent', e => ev(e.detail && e.detail.form === 'apply' ? 'membership_application' : 'generate_lead', { form_topic: (e.detail && e.detail.topic) || '' }));
})();
