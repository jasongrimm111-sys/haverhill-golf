/* Haverhill Golf Club: a customer's private conversation (enquiry.html?t=E-XXXXXX&k=<key>), 2026-11-29.
   1. The admin publishes an encrypted copy of each conversation (conversations/E-XXXXXX.json). Only the key in the customer's
      private link can unlock it, so this works without a server.
   2. When the website's server is switched on (HGC.endpoint), it is used for anything not yet published and for replies. */
(function () {
  const q = new URLSearchParams(location.search), t = q.get('t') || '', k = q.get('k') || '';
  const box = document.getElementById('enq'), f = document.getElementById('enqReply'), H = window.HGC || {}, ep = (H.endpoint || '').replace(/\/$/, '');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const when = a => new Date(a).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const contact = `Please email <a href="mailto:${esc(H.email)}">${esc(H.email)}</a> or call <a href="tel:${esc(String(H.phone || '').replace(/\s/g, ''))}">${esc(H.phone)}</a>.`;
  const note = html => { box.innerHTML = `<div class="note">${html}</div>`; };
  if (!/^E-[A-Z0-9]{6}$/.test(t) || !/^[a-f0-9]{32}$/.test(k)) return note('This link isn’t complete. Please use the full link from your email. ' + contact);
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function fromSite() {
    const r = await fetch(`conversations/${t}.json?${Date.now()}`, { cache: 'no-store' }); if (!r.ok) return null;
    const p = await r.json(), raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k));
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(p.iv) }, key, unb64(p.ct))));
  }
  const fromServer = async () => { if (!ep) return null; const r = await fetch(`${ep}/enquiry?t=${encodeURIComponent(t)}&k=${encodeURIComponent(k)}`); return r.json(); };
  function show(d) {
    const closed = d.status === 'closed';
    box.innerHTML = `<div class="enq-head"><span class="badge-st ${closed ? 'closed' : 'open'}">${closed ? 'Closed' : 'Open'}</span> <b>${esc(d.topic)}</b> · ${esc(d.id)}</div>
      <div class="thread">${d.messages.map(m => `<div class="msg ${m.from === 'staff' ? 'staff' : 'guest'}"><div class="who">${m.from === 'staff' ? esc(m.by || 'Haverhill Golf Club') : 'You'} · ${when(m.at)}</div><div class="txt">${esc(m.text).replace(/\n/g, '<br>')}</div></div>`).join('')}</div>
      ${ep ? (closed ? '<p class="small muted" style="margin-top:16px">This enquiry is closed. Sending a message will reopen it.</p>' : '') : `<p class="small muted" style="margin-top:16px">To add to this conversation, ${contact.charAt(0).toLowerCase() + contact.slice(1)} Please quote ${esc(d.id)}.</p>`}`;
    f.hidden = !ep;
  }
  async function load() {
    let d = null;
    try { d = await fromSite(); } catch (e) { d = null; }
    if (!d) try { d = await fromServer(); } catch (e) { d = null; }
    if (!d || d.pending) return note('Thank you, your enquiry has been received. Your conversation will appear here once the club has picked it up; please check back a little later. ' + contact);
    if (d.error) return note(esc(d.error));
    show(d);
  }
  if (f) f.onsubmit = async e => { e.preventDefault(); if (window.HGCValidate && !(await HGCValidate(f))) return; const msg = f.querySelector('.form-msg'), b = f.querySelector('button'); b.disabled = true;
    try { const r = await fetch(ep + '/reply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ t, k, message: f.message.value }) }); if (!r.ok) throw 0; f.reset(); msg.className = 'form-msg ok'; msg.textContent = 'Sent. The club will be notified and will reply here.'; }
    catch (x) { msg.className = 'form-msg bad'; msg.textContent = 'That didn’t send. Please try again, or email ' + H.email + '.'; } b.disabled = false; };
  load();
})();
