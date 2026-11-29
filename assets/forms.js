/* Haverhill Golf Club: form checks (2026-11-29). Clear messages beside each field instead of browser pop-ups:
   required fields, email format and domain (a real domain that can receive email, plus common typo suggestions),
   matching confirm-email, UK phone numbers, UK postcodes (tidied to "CB9 7UW"), date of birth, Handicap Index, CDH number.
   window.HGCValidate(form) returns a promise of true/false; site.js calls it before sending. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const TYPO = { 'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.co.uk': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.co': 'hotmail.co.uk', 'hotmai.com': 'hotmail.com', 'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com', 'yaho.com': 'yahoo.com', 'yahoo.co': 'yahoo.co.uk', 'icloud.co': 'icloud.com', 'iclod.com': 'icloud.com', 'btinternet.co': 'btinternet.com', 'live.co': 'live.co.uk' };
  const domainCache = {};
  // does the email's domain exist and accept mail? (asks a public DNS service about the domain only, never the address)
  async function domainOK(domain) {
    if (domain in domainCache) return domainCache[domain];
    const one = async (url, t) => { const r = await fetch(url + '?name=' + encodeURIComponent(domain) + '&type=' + t, { headers: { accept: 'application/dns-json' } }); const j = await r.json(); return j.Status === 0 && (j.Answer || []).length > 0; };
    const q = async t => { try { return await one('https://dns.google/resolve', t); } catch (e) { return one('https://cloudflare-dns.com/dns-query', t); } };
    try { const ok = (await q('MX')) || (await q('A')); domainCache[domain] = ok; return ok; } catch (e) { return true; }   // can't check (offline): don't block
  }
  const PC = /^([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})$/;
  const label = el => (el.dataset.label || el.name || 'This field');
  const msgFor = { required: el => el.type === 'checkbox' ? 'Please tick to confirm.' : el.tagName === 'SELECT' ? `Please choose ${label(el).toLowerCase()}.` : `Please enter your ${label(el).toLowerCase()}.` };
  async function check(el, form, final) {
    if (el.closest('[hidden]')) return null;   // questions that don't apply to this enquiry
    const v = (el.value || '').trim(), t = el.dataset.validate;
    if (el.type === 'radio') return null;
    if ((el.required || el.hasAttribute('data-req')) && (el.type === 'checkbox' ? !el.checked : !v)) return msgFor.required(el);
    if (!v) return null;
    if (t === 'email' || el.type === 'email' && t !== 'email-confirm') {
      if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v)) return 'Please enter a valid email address, like name@example.com.';
      const dom = v.split('@')[1].toLowerCase();
      if (TYPO[dom]) return `Did you mean ${v.split('@')[0]}@${TYPO[dom]}?`;
      if (final || el.dataset.checked !== v) { el.dataset.checked = v; if (!(await domainOK(dom))) return `We can’t find the email domain “${dom}”. Please check the spelling.`; }
    }
    if (t === 'email-confirm') { const e = $('[data-validate=email]', form); if (e && v.toLowerCase() !== e.value.trim().toLowerCase()) return 'The email addresses don’t match.'; }
    if (t === 'phone') { const d = v.replace(/[\s()-]/g, ''); if (!/^(\+?\d{10,15})$/.test(d) || (/^0/.test(d) && d.length !== 11) || (/^\+44/.test(d) && d.length !== 13)) return 'Please enter a valid phone number, like 07700 900123.'; }
    if (t === 'postcode') { const m = v.toUpperCase().replace(/\s+/g, '').match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/); if (!m) return 'Please enter a valid UK postcode, like CB9 7UW.'; el.value = m[1] + ' ' + m[2]; }
    if (t === 'dob') { const d = new Date(v), age = (Date.now() - d) / 31557600000; if (isNaN(d) || age < 0) return 'Please enter a date in the past.'; if (age < 4 || age > 110) return 'Please check the date of birth.'; }
    if (t === 'handicap') { const h = v.startsWith('+') ? -parseFloat(v.slice(1)) : parseFloat(v); if (!/^\+?\d{1,2}(\.\d)?$/.test(v) || isNaN(h) || h > 54 || h < -10) return 'Please enter a Handicap Index between +10 and 54, like 14.2 or +1.5.'; }
    if (t === 'count') { if (!/^\d{1,3}$/.test(v) || +v < 1 || +v > 500) return 'Please enter a number, like 24.'; }
    if (t === 'cdh') { if (!/^\d{6,12}$/.test(v.replace(/\s/g, ''))) return 'A CDH number is 6 to 12 digits.'; }
    return null;
  }
  const show = (el, msg) => { const box = el.closest('label') || el.parentElement; let e = box.querySelector(':scope > .err'); if (!msg) { if (e) e.remove(); el.removeAttribute('aria-invalid'); box.classList.remove('bad'); return; }
    if (!e) { e = document.createElement('span'); e.className = 'err'; e.id = 'err-' + Math.random().toString(36).slice(2, 8); box.appendChild(e); } e.textContent = msg; el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', e.id); box.classList.add('bad'); };
  const groupMsg = (form, final) => { let first = null; $$('[data-group]', form).forEach(g => { if (g.hidden || g.closest('[hidden]')) return; const name = g.dataset.group, picked = $(`input[name="${name}"]:checked`, form); let e = g.querySelector(':scope > .err.grp');
      if (picked || !final) { if (e) e.remove(); return; } if (!e) { e = document.createElement('span'); e.className = 'err grp'; g.prepend(e); } e.textContent = `Please choose a ${String(g.dataset.label || name).toLowerCase()}.`; first = first || g; }); return first; };
  window.HGCValidate = async form => { let first = null;
    for (const el of $$('input,select,textarea', form)) { if (el.closest('.hp') || el.type === 'hidden') continue; const m = await check(el, form, true); show(el, m); if (m && !first) first = el; }
    const g = groupMsg(form, true); if (!first && g) first = g;
    if (first && first.classList && first.classList.contains('dp-value')) first = first.nextElementSibling.querySelector ? (first.nextElementSibling.querySelector('select') || first.nextElementSibling) : first.nextElementSibling;
    if (first) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (first.focus) setTimeout(() => first.focus({ preventScroll: true }), 300); return false; } return true; };
  // check as people go: when they leave a field, and again as they correct it
  document.addEventListener('focusout', async e => { const el = e.target, f = el.closest && el.closest('form[data-send]'); if (!f || !/INPUT|SELECT|TEXTAREA/.test(el.tagName) || el.type === 'radio' || el.closest('.hp')) return; if (!el.value && el.type !== 'checkbox') return; show(el, await check(el, f, false)); });
  document.addEventListener('input', async e => { const el = e.target, f = el.closest && el.closest('form[data-send]'); if (!f || el.getAttribute('aria-invalid') !== 'true') return; show(el, await check(el, f, false)); });
  document.addEventListener('change', e => { const el = e.target, f = el.closest && el.closest('form[data-send]'); if (f && el.type === 'radio') groupMsg(f, false); if (f && el.type === 'checkbox' && el.checked) show(el, null); });
})();
