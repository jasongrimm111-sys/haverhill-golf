/* Haverhill Golf Club: page behaviour (menu, tees, hole photos, flyover videos, handicap calculator, forms, gallery). */
window.HGC = Object.assign({ endpoint: '', email: 'admin@haverhillgc.co.uk', phone: '01440 761951' }, window.HGC || {});
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ---- menu ----
  const mb = $('.menu-btn');
  // holds the page still behind full-screen panels (phone menu, chat); several can be open at once
  let lockN = 0, lockY = 0;
  window.HGCLock = on => { const b = document.body;
    if (on) { if (lockN++ === 0) { lockY = scrollY; b.style.top = -lockY + 'px'; b.classList.add('locked'); } }
    else if (lockN > 0 && --lockN === 0) { b.classList.remove('locked'); b.style.top = ''; scrollTo({ top: lockY, behavior: 'instant' }); } };
  // the phone menu opens right under the header, wherever it is (an announcement bar above it pushes it down)
  const navTop = () => { const h = document.querySelector('.hdr'); if (h) document.documentElement.style.setProperty('--navtop', Math.max(0, Math.round(h.getBoundingClientRect().bottom)) + 'px'); };
  addEventListener('resize', () => { if (document.body.classList.contains('menu-open')) navTop(); });
  if (mb) mb.onclick = () => { const o = !document.body.classList.contains('menu-open'); const hd = document.querySelector('.hdr'); if (o) navTop(); const hTop = hd ? Math.max(0, Math.round(hd.getBoundingClientRect().top)) : 0;
    document.body.classList.toggle('menu-open', o); document.documentElement.classList.toggle('menu-open', o); if (innerWidth <= 1023 || !o) HGCLock(o);
    // the header stays exactly where it was while the page behind is held still (so the logo and Close button stay in view)
    if (hd) { if (o && innerWidth <= 1023) Object.assign(hd.style, { position: 'fixed', top: hTop + 'px', left: '0', right: '0' }); else Object.assign(hd.style, { position: '', top: '', left: '', right: '' }); } mb.setAttribute('aria-expanded', o); mb.textContent = o ? 'Close' : 'Menu'; };
  $$('.nav > li > button').forEach(b => b.onclick = () => { if (innerWidth > 1023) return; const li = b.parentElement, o = li.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) mb.click(); });

  // ---- tees (course guide and scorecard share the choice) ----
  const C = window.HGC_COURSE;
  const teePickers = $$('[data-tees]');
  if (C && teePickers.length) {
    const set = i => {
      store.set('hgc-tee2', i);
      teePickers.forEach(p => $$('button', p).forEach(b => b.classList.toggle('on', +b.dataset.tee === i)));
      const t = C.tees[i];
      $$('[data-hole]').forEach(el => { const h = t.holes[+el.dataset.hole - 1]; if (!h) return; $('[data-v=yards]', el).textContent = h.yards; $('[data-v=par]', el).textContent = h.par; $('[data-v=si]', el).textContent = h.si; });
      const sc = $('#scorecard'); if (sc) drawScorecard(sc, t);
      $$('[data-tee-name]').forEach(el => el.textContent = t.name);
      $$('[data-tee-row]').forEach(r => r.classList.toggle('on', +r.dataset.teeRow === i));
      const tot = (x, y, k) => t.holes.slice(x, y).reduce((n, h) => n + h[k], 0).toLocaleString('en-GB'); $$('[data-tot]').forEach(el => { el.textContent = { out: tot(0, 9, 'yards'), in: tot(9, 18, 'yards'), all: tot(0, 18, 'yards'), par: tot(0, 18, 'par') }[el.dataset.tot]; });
    };
    teePickers.forEach(p => $$('button', p).forEach(b => b.onclick = () => set(+b.dataset.tee)));
    $$('[data-tee-row]').forEach(r => { r.tabIndex = 0; r.setAttribute('role', 'button'); r.onclick = () => set(+r.dataset.teeRow); r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); set(+r.dataset.teeRow); } }; });
    const white = Math.max(0, C.tees.findIndex(t => t.name === 'White')), raw = store.get('hgc-tee2'), saved = raw == null ? -1 : +raw; set(saved >= 0 && saved < C.tees.length ? saved : white);
  }
  function drawScorecard(el, t) {
    const row = h => `<tr><td>${h.n}</td><td class="n">${h.yards}</td><td class="${h.par === 3 ? 'par3' : ''}">${h.par}</td><td>${h.si}</td></tr>`;
    const sum = (a, b, l) => { const hs = t.holes.slice(a, b); return `<tr class="sum"><td>${l}</td><td class="n">${hs.reduce((x, h) => x + h.yards, 0).toLocaleString('en-GB')}</td><td>${hs.reduce((x, h) => x + h.par, 0)}</td><td></td></tr>`; };
    el.innerHTML = `<p class="muted" style="margin:0 0 12px">Course rating <b>${t.rating}</b> · Slope <b>${t.slope}</b> · Par <b>${t.par}</b> · ${t.yards.toLocaleString('en-GB')} yards</p>
      <div class="grid g2"><div class="tbl-wrap"><table class="tbl sc"><thead><tr><th>Hole</th><th class="n">Yards</th><th>Par</th><th>SI</th></tr></thead><tbody>${t.holes.slice(0, 9).map(row).join('')}${sum(0, 9, 'Out')}</tbody></table></div>
      <div class="tbl-wrap"><table class="tbl sc"><thead><tr><th>Hole</th><th class="n">Yards</th><th>Par</th><th>SI</th></tr></thead><tbody>${t.holes.slice(9).map(row).join('')}${sum(9, 18, 'In')}${sum(0, 18, 'Total')}</tbody></table></div></div>`;
  }

  // ---- hole photos ----
  $$('.pics').forEach(p => { const imgs = $$('img', p); if (imgs.length < 2) return; const dots = document.createElement('div'); dots.className = 'pp';
    dots.innerHTML = imgs.map((_, i) => `<button type="button" aria-label="Photo ${i + 1}" class="${i ? '' : 'on'}"></button>`).join(''); p.appendChild(dots);
    const show = i => { imgs.forEach((im, k) => im.classList.toggle('on', k === i)); $$('button', dots).forEach((b, k) => b.classList.toggle('on', k === i)); p.dataset.i = i; };
    $$('button', dots).forEach((b, i) => b.onclick = () => show(i)); });

  // ---- flyover videos: only load YouTube when asked (no cookies until then) ----
  $$('.video button[data-yt]').forEach(b => b.onclick = () => { const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0`; f.title = b.dataset.title || 'Hole flyover'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true; b.replaceWith(f); });

  // ---- green fees: summer / winter ----
  $$('[data-season]').forEach(seg => $$('button', seg).forEach(b => b.onclick = () => { $$('button', seg).forEach(x => x.classList.toggle('on', x === b)); $$('[data-s]').forEach(el => el.textContent = el.dataset[b.dataset.v]); }));

  // ---- course handicap calculator (World Handicap System: Handicap Index × Slope ÷ 113 + (Course Rating − Par)) ----
  const calc = $('#hcCalc');
  if (calc && window.HGC_SLOPE) { const go = () => { const raw = $('#hcI', calc).value.trim().replace(',', '.'), t = window.HGC_SLOPE[$('#hcT', calc).value], out = $('#hcOut');
      const hi = /^\+/.test(raw) ? -parseFloat(raw.slice(1)) : parseFloat(raw);
      if (!raw || isNaN(hi) || hi < -10 || hi > 54) { out.innerHTML = '<span class="muted">Enter your Handicap Index (0 to 54; a plus handicap like +2.1 works too).</span>'; return; }
      const ch = Math.round(hi * t.slope / 113 + (t.rating - t.par));
      out.innerHTML = `Your Course Handicap from the ${t.name} tees<b>${ch < 0 ? '+' + (-ch) : ch}</b><span class="small muted">Rating ${t.rating}, slope ${t.slope}, par ${t.par}. Your playing handicap may be a percentage of this, depending on the competition format.</span>`; };
    $$('input,select', calc).forEach(x => x.oninput = go); calc.onsubmit = e => { e.preventDefault(); go(); }; go(); }

  // ---- forms: send to the club (through the website's small server when it's switched on, otherwise by email) ----
  $$('form[data-send]').forEach(f => f.onsubmit = async e => {
    e.preventDefault(); const msg = $('.form-msg', f), btn = $('button[type=submit]', f);
    if ($('.hp input', f) && $('.hp input', f).value) return;   // a robot filled the hidden box
    if (window.HGCValidate && !(await window.HGCValidate(f))) return;   // clear messages beside each field
    const data = {}; new FormData(f).forEach((v, k) => { if (k === 'website' || k === 'email2') return; data[k] = data[k] ? [].concat(data[k], v) : v; });
    const kind = f.dataset.send, subject = f.dataset.subject || 'Website enquiry';
    const text = Object.entries(data).map(([k, v]) => `${(f.querySelector(`[name="${k}"]`) || {}).dataset?.label || k}: ${[].concat(v).join(', ')}`).join('\n');
    msg.className = 'form-msg'; btn.disabled = true;
    if (HGC.endpoint) { try {
        const r = await fetch(HGC.endpoint.replace(/\/$/, '') + '/' + kind, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject, fields: data, page: location.pathname }) });
        const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'not sent');
        msg.textContent = f.dataset.ok || 'Thank you. Your message has been sent to the club, and we’ll reply as soon as we can.'; msg.className = 'form-msg ok'; document.dispatchEvent(new CustomEvent('hgc:sent', { detail: { form: f.classList.contains('apply-form') ? 'apply' : 'enquiry', topic: f.topic ? f.topic.value : '' } })); f.reset(); btn.disabled = false; return;
      } catch (err) { /* fall back to email below */ } }
    location.href = `mailto:${HGC.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    msg.textContent = `Your email app should open with your message ready to send to ${HGC.email}. If it doesn’t, please email or call us on ${HGC.phone}.`; msg.className = 'form-msg ok'; btn.disabled = false;
  });

  // ---- gallery lightbox ----
  const lb = $('.lightbox');
  if (lb) { $$('.gallery a').forEach(a => a.onclick = e => { e.preventDefault(); $('img', lb).src = a.href; $('img', lb).alt = $('img', a).alt; lb.classList.add('on'); $('button', lb).focus(); });
    lb.onclick = e => { if (e.target !== $('img', lb)) lb.classList.remove('on'); }; addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); }); }

  // ---- hole-by-hole viewer: one hole at a time, sticky strip, previous/next, keys, swipe, #hole-N links ----
  const hv = $('.hv-wrap');
  if (hv) { document.body.classList.add('hv-js'); const arts = $$('.hv', hv), strip = $('.hstrip'); let cur = 1;
    const show = (n, scroll) => { n = Math.max(1, Math.min(18, n)); cur = n; arts.forEach(a => a.hidden = +a.dataset.hole !== n);
      $$('.hs-nums a').forEach(a => { const on = +a.dataset.go === n; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); if (on) a.scrollIntoView({ block: 'nearest', inline: 'center' }); });
      history.replaceState(null, '', '#hole-' + n); if (scroll) { const hdr = (document.querySelector('.hdr') || {}).offsetHeight || 88, y = hv.getBoundingClientRect().top + scrollY - hdr - strip.offsetHeight; scrollTo({ top: Math.max(0, y), behavior: Math.abs(y - scrollY) > 1400 ? 'auto' : 'smooth' }); } };
    $$('[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); show(+a.dataset.go, true); }));
    $('.hs-prev').onclick = () => show(cur - 1, true); $('.hs-next').onclick = () => show(cur + 1, true);
    addEventListener('keydown', e => { if (/input|select|textarea/i.test(e.target.tagName) || document.body.classList.contains('chat-open')) return; if (e.key === 'ArrowRight') show(cur + 1, true); if (e.key === 'ArrowLeft') show(cur - 1, true); });
    $$('.hv-media', hv).forEach(m => { let x0 = null; m.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); m.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) { const p = m.querySelector('.pics'), imgs = p ? $$('img', p) : []; const i = +(p && p.dataset.i || 0);
        if (imgs.length > 1 && ((dx < 0 && i < imgs.length - 1) || (dx > 0 && i > 0))) $$('.pp button', p)[i + (dx < 0 ? 1 : -1)].click(); else show(cur + (dx < 0 ? 1 : -1)); } }, { passive: true }); });
    const m = location.hash.match(/^#hole-(\d+)$/); show(m ? +m[1] : 1, false);
    addEventListener('hashchange', () => { const k = location.hash.match(/^#hole-(\d+)$/); if (k) show(+k[1], true); }); }

  // ---- year in footer ----
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();

/* ---- enquiries and applications (2026-11-30) ----
   Contact form: the category comes from ?topic= (e.g. contact.html?topic=society) and shows that category's extra questions;
   a chat carried over from "Ask the club" is attached. Application form: membership type first, then its options;
   a date of birth suggests the type. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const cf = $('form[data-send="contact"] select[name="topic"]');
  if (cf) { const f = cf.form, q = new URLSearchParams(location.search), t = q.get('topic');
    if (t && [...cf.options].some(o => o.value === t)) cf.value = t;
    const extras = () => $$('.topic-extra', f).forEach(x => { const on = x.dataset.for.split(' ').includes(cf.value); x.hidden = !on; });
    cf.addEventListener('change', extras); extras();
    if (q.get('from') === 'chat') { try { const c = sessionStorage.getItem('hgc-chat'); if (c) { f.chat.value = c; const n = document.createElement('p'); n.className = 'note small'; n.textContent = 'Your conversation with “Ask the club” will be included with your enquiry.'; f.prepend(n); } } catch (e) {} }
    if (t || q.get('from')) setTimeout(() => { const first = $('input[name=firstName]', f); if (first && innerWidth > 1023) first.focus({ preventScroll: true }); }, 400); }
  const ap = $('.apply-form');
  if (ap) { const mo = $('.mopts', ap), hint = $('.hint-age', ap);
    const pick = () => { const v = ($('input[name=mtype]:checked', ap) || {}).value; mo.hidden = !v;
      $$('.mopts .opts', ap).forEach(o => { const on = o.dataset.type === v; o.hidden = !on; if (!on) $$('input', o).forEach(i => { i.checked = false; }); }); };
    $$('input[name=mtype]', ap).forEach(r => r.addEventListener('change', pick)); pick();
    const dob = $('input[name=dob]', ap); if (dob) dob.addEventListener('change', () => { const d = new Date(dob.value); if (isNaN(d)) return; const age = Math.floor((Date.now() - d) / 31557600000);
      const type = age < 18 ? 'Junior' : age <= 29 ? 'Young adult' : 'Full'; hint.hidden = false; hint.textContent = `Based on your date of birth (age ${age}), ${type === 'Full' ? 'full membership' : type.toLowerCase() + ' membership'} applies.`;
      const r = $(`input[name=mtype][value="${type}"]`, ap); if (r && !$('input[name=mtype]:checked', ap)) { r.checked = true; pick(); } }); }
})();

/* ---- wording, pictures and the announcement bar edited in the admin (content.json) ---- */
(() => {
  fetch('content.json?' + Math.floor(Date.now() / 60000), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(c => {
    if (!c) return;
    const T = c.text || {}, I = c.img || {}, safe = s => /^(img\/[\w\/.-]+|https:\/\/[\w.-]+\/[\w\/.%-]+)$/.test(String(s || ''));
    document.querySelectorAll('[data-t]').forEach(el => { const v = T[el.dataset.t]; if (typeof v === 'string' && v.trim()) el.textContent = v; });
    document.querySelectorAll('img[data-i]').forEach(el => { const v = I[el.dataset.i]; if (!v) return; if (v.src && safe(v.src)) { el.removeAttribute('srcset'); el.src = v.src; } if (typeof v.alt === 'string') el.alt = v.alt; });
    const n = c.notice;
    if (n && n.on && n.text && !sessionStorage.getItem('hgc-notice-' + (n.id || ''))) {
      const bar = document.createElement('div'); bar.className = 'notice-bar'; bar.setAttribute('role', 'status');
      const link = n.link && /^(https?:\/\/|[\w.-]+\.html)/.test(n.link) ? n.link : '';
      bar.innerHTML = '<div class="wrap"><span></span>' + (link ? '<a></a>' : '') + '<button type="button" aria-label="Close">×</button></div>';
      bar.querySelector('span').textContent = n.text;
      if (link) { const a = bar.querySelector('a'); a.href = link; a.textContent = n.linkText || 'Find out more'; if (/^https?:/.test(link)) { a.target = '_blank'; a.rel = 'noopener'; } }
      bar.querySelector('button').onclick = () => { bar.remove(); try { sessionStorage.setItem('hgc-notice-' + (n.id || ''), '1'); } catch (e) {} };
      document.body.prepend(bar);
    }
  }).catch(() => {});
})();

/* ---- menu edited in the admin (menu.json with custom: true): rebuild the sections between Home and Contact ---- */
(() => {
  const nav = document.getElementById('nav'); if (!nav) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const safe = h => /^(https?:\/\/|[\w.-]+\.html(#[\w-]*)?(\?[\w=&-]*)?$|#)/.test(String(h || '')) ? h : '#';
  const ext = h => /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : '';
  fetch('menu.json?' + Math.floor(Date.now() / 60000), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(m => {
    if (!m || !m.custom || !Array.isArray(m.groups)) return;
    const here = location.pathname.split('/').pop() || 'index.html';
    const html = m.groups.filter(g => !g.hidden && (g.items || []).length).map(g => { const i = g.intro || {};
      return `<li class="${g.items.some(x => x.href === here) ? 'on' : ''}"><button type="button" aria-expanded="false">${esc(g.title)}</button><div class="dd"><div class="mega">
        <div class="mega-intro">${i.img ? `<img src="img/${esc(i.img)}" alt="" loading="lazy">` : ''}<div><h3>${esc(i.heading || g.title)}</h3><p>${esc(i.text || '')}</p>${i.cta && i.href ? `<a class="btn pri sm" href="${esc(safe(i.href))}"${ext(i.href)}>${esc(i.cta)}</a>` : ''}</div></div>
        <div class="mega-links">${g.items.filter(x => !x.hidden).map(x => `<a href="${esc(safe(x.href))}"${ext(x.href)}>${esc(x.label)}<small>${esc(x.desc || '')}</small></a>`).join('')}</div></div></div></li>`; }).join('');
    const lis = [...nav.children], first = lis[0], last = lis[lis.length - 1];   // Home and Contact stay
    lis.slice(1, -1).forEach(li => li.remove()); first.insertAdjacentHTML('afterend', html);
    nav.querySelectorAll(':scope > li > button').forEach(b => b.onclick = () => { if (innerWidth > 1023) return; const li = b.parentElement, o = li.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  }).catch(() => {});
})();
