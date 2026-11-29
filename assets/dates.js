/* Haverhill Golf Club: friendlier date entry (2026-11-30), replacing the browser's own date boxes.
   Date of birth: Day / Month / Year drop-downs. Other dates: a calendar that opens below the field (no past dates).
   Month fields: Month / Year drop-downs. The original field keeps the value (YYYY-MM-DD or YYYY-MM) for sending and checks. */
(() => {
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  const pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const nice = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(',', ''); };
  const sel = (cls, label, opts, ph) => `<select class="inp ${cls}" aria-label="${label}"><option value="">${ph}</option>${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
  const hide = el => { el.type = 'text'; el.classList.add('dp-value'); el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); };
  const changed = el => { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };

  // date of birth: three drop-downs
  document.querySelectorAll('input[type=date][data-validate=dob]').forEach(el => {
    const y0 = new Date().getFullYear(), box = document.createElement('div'); box.className = 'dp-split';
    box.innerHTML = sel('dp-d', 'Day', Array.from({ length: 31 }, (_, i) => [i + 1, i + 1]), 'Day') + sel('dp-m', 'Month', MONTHS.map((m, i) => [i + 1, m]), 'Month') + sel('dp-y', 'Year', Array.from({ length: 100 }, (_, i) => [y0 - 3 - i, y0 - 3 - i]), 'Year');
    hide(el); el.after(box);
    const [d, m, y] = box.querySelectorAll('select');
    const sync = () => { if (d.value && m.value && y.value) { const dt = new Date(+y.value, +m.value - 1, +d.value); el.value = dt.getMonth() === +m.value - 1 ? iso(dt) : 'invalid'; } else el.value = ''; changed(el); };
    [d, m, y].forEach(s => s.addEventListener('change', sync));
  });
  // month fields: two drop-downs
  document.querySelectorAll('input[type=month]').forEach(el => {
    const now = new Date(), box = document.createElement('div'); box.className = 'dp-split two';
    box.innerHTML = sel('dp-m', 'Month', MONTHS.map((m, i) => [pad(i + 1), m]), 'Month') + sel('dp-y', 'Year', [0, 1, 2].map(i => [now.getFullYear() + i, now.getFullYear() + i]), 'Year');
    hide(el); el.after(box);
    const [m, y] = box.querySelectorAll('select'), sync = () => { el.value = m.value && y.value ? `${y.value}-${m.value}` : ''; changed(el); };
    [m, y].forEach(s => s.addEventListener('change', sync));
  });
  // other dates: a calendar
  let open = null;
  const close = () => { if (open) { open.remove(); open = null; } };
  document.addEventListener('click', e => { if (open && e.target.isConnected && !e.target.closest('.dp-cal,.dp-btn')) close(); });   // a redrawn calendar button is no longer connected: not an outside click
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.querySelectorAll('input[type=date]:not([data-validate=dob])').forEach(el => {
    const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'inp dp-btn'; btn.innerHTML = '<span>Choose a date</span><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
    btn.setAttribute('aria-label', (el.dataset.label || 'Date') + ': choose a date');
    hide(el); el.after(btn);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const show = v => { btn.querySelector('span').textContent = v ? nice(v) : 'Choose a date'; btn.classList.toggle('has', !!v); };
    btn.onclick = e => { e.preventDefault(); if (open) { close(); return; } let view = el.value ? new Date(el.value + 'T12:00') : new Date(today);
      const cal = document.createElement('div'); cal.className = 'dp-cal'; cal.setAttribute('role', 'dialog'); cal.setAttribute('aria-label', 'Choose a date');
      const draw = () => { const y = view.getFullYear(), m = view.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
        const canBack = new Date(y, m, 1) > new Date(today.getFullYear(), today.getMonth(), 1);
        cal.innerHTML = `<div class="dp-head"><button type="button" class="dp-nav" data-n="-1" ${canBack ? '' : 'disabled'} aria-label="Previous month">‹</button><b>${MONTHS[m]} ${y}</b><button type="button" class="dp-nav" data-n="1" aria-label="Next month">›</button></div>
          <div class="dp-grid">${DAYS.map(d => `<span class="dp-dow">${d}</span>`).join('')}${'<span></span>'.repeat(first)}${Array.from({ length: n }, (_, i) => { const dt = new Date(y, m, i + 1), v = iso(dt), past = dt < today;
            return `<button type="button" class="dp-day${v === el.value ? ' on' : ''}${v === iso(today) ? ' today' : ''}" data-v="${v}" ${past ? 'disabled' : ''}>${i + 1}</button>`; }).join('')}</div>
          ${el.value ? '<button type="button" class="dp-clear">Clear date</button>' : ''}`;
        cal.querySelectorAll('.dp-nav').forEach(b => b.onclick = () => { view = new Date(y, m + +b.dataset.n, 1); draw(); });
        cal.querySelectorAll('.dp-day').forEach(b => b.onclick = () => { el.value = b.dataset.v; show(el.value); changed(el); close(); btn.focus(); });
        const c = cal.querySelector('.dp-clear'); if (c) c.onclick = () => { el.value = ''; show(''); changed(el); close(); }; };
      draw(); btn.after(cal); open = cal; const f = cal.querySelector('.dp-day.on, .dp-day:not([disabled])'); if (f) f.focus(); };
    show(el.value);
  });
})();
