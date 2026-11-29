/* Haverhill Golf Club: "Ask the club" chat on every page.
   Instant answers to golf questions from the club's own facts. When HGC.endpoint is set (see worker/), questions go to
   Claude through the club's small server; otherwise the built-in answers below are used. "Contact the club" opens a
   short form inside the chat that sends the message (and the chat so far) to the club. */
(() => {
  const C = window.HGC || { endpoint: '', email: 'admin@haverhillgc.co.uk', phone: '01440 761951' };
  const BOOK = 'https://haverhill.hub.clubv1.com/visitors/booking';
  // every answer comes from the club's website, scorecard, slope tables and documents
  const KB = [
    { k: ['green fee', 'how much', 'price', 'cost', 'fee', 'round of golf', 'visitor rate'], a: 'Green fees 2026/27 (summer 1 Apr–31 Oct / winter 1 Nov–31 Mar): midweek £60 / £50, weekends and bank holidays £70 / £60. Day rates: midweek £75 / £60, weekends £85 / £70. Twilight after 4pm in summer: midweek £45, weekends £55.', link: ['Visitors & green fees', 'visitors.html'] },
    { k: ['twilight', 'after 4', 'evening'], a: 'Twilight green fees (after 4pm, summer only): £45 midweek and £55 at weekends and on bank holidays.', link: ['Visitors & green fees', 'visitors.html'] },
    { k: ['member’s guest', "member's guest", 'members guest', 'guest of a member', 'guest fee'], a: 'Member’s guest rates: midweek £30 summer / £25 winter, weekends £35 / £30. Twilight member’s guest (after 4pm, summer): £25 midweek, £27.50 at weekends.', link: ['Visitors & green fees', 'visitors.html'] },
    { k: ['book', 'tee time', 'teetime', 'tee-time', 'reserve', 'availability'], a: 'Visitors can book tee times online up to 7 days ahead. Members can book 12 days ahead.', link: ['Book a tee time', BOOK] },
    { k: ['junior', 'child', 'kids', 'young'], a: 'Junior visitors are welcome at very competitive green fees, and the club runs junior coaching with Head Professional Ollie Rush (Sharpshooter programme). All junior staff and volunteers are safeguarding checked.', link: ['Lessons', 'lessons.html'] },
    { k: ['handicap', 'slope', 'course rating', 'course handicap', 'whs'], a: 'Ratings from 20 June 2025: Men’s Black 70.3 / slope 119, Men’s White 69.0 / 116, Men’s Yellow 68.4 / 115, Men’s Red 66.7 / 109. Women’s White 74.7 / 130, Women’s Yellow 73.8 / 128, Women’s Red 71.6 / 124. Work out your course handicap on our handicap page.', link: ['Course handicap', 'handicap.html'] },
    { k: ['how long', 'yards', 'length', 'par ', 'par?', 'scorecard', 'how many holes', 'tees'], a: 'It’s an 18-hole parkland course, par 70 from the white tees at 5,795 yards (6,062 from the black tees). Each hole has several tees: black, white, yellow and red.', link: ['Scorecard', 'scorecard.html'] },
    { k: ['signature', '11th', 'eleventh', 'best hole', 'river'], a: 'The 11th is our signature hole: from an elevated tee you play over the pond on the left and the River Stour, 25 yards short of the green. The River Stour runs through the back nine.', link: ['Hole-by-hole guide', 'course.html#hole-11'] },
    { k: ['flyover', 'video', 'hole by hole', 'hole guide', 'course guide'], a: 'Every hole has a description, photos and a flyover video in our hole-by-hole guide.', link: ['Hole-by-hole guide', 'course.html'] },
    { k: ['course status', 'open today', 'is the course open', 'closed', 'trolley', 'buggies', 'conditions', 'temporary green', 'preferred lies'], a: 'Today’s course status (open or closed, trolleys, buggies, preferred lies, temporary greens) is updated by the club on its live status page.', link: ['Today’s course status', 'https://haverhill.hub.clubv1.com/'] },
    { k: ['buggy', 'buggies', 'trolley', 'hire', 'electric trolley'], a: 'The Pro Shop hires buggies and push, pull and electric trolleys. Please ask when you book. Whether buggies and trolleys can go out depends on the day’s course conditions.', human: true },
    { k: ['member', 'join', 'membership', 'subscription', 'categories'], a: 'Members get 7-day access, online booking 12 days ahead, discounts on food and drink, full use of the practice facilities, reciprocal golf at over 40 clubs and a full competition calendar. Categories include 7, 6 and 5 day, adult age bands, juniors, Lifestyle, Flexible and Social.', link: ['Membership', 'membership.html'] },
    { k: ['apply', 'application form'], a: 'You can apply for membership online. The club will be in touch about your category and joining.', link: ['Apply online', 'apply.html'] },
    { k: ['membership price', 'membership cost', 'how much is membership', 'subscription cost'], a: 'Membership prices depend on the category. Please contact the club and they’ll send you the current rates.', human: true },
    { k: ['reciprocal'], a: 'Members have reciprocal access to over 40 golf clubs, locally and further afield.', link: ['Membership', 'membership.html'] },
    { k: ['lesson', 'coach', 'teach', 'pro ', 'professional', 'ollie', 'improve'], a: 'Lessons with Head PGA Professional Ollie Rush: 30 minutes £35, 60 minutes £50, game evaluation £65, 2-hour playing lesson £90. Beginners to elite golfers welcome.', link: ['Lessons', 'lessons.html'] },
    { k: ['studio', 'simulator', 'launch monitor', 'fitting', 'indoor', 'gc2', 'gc quad'], a: 'The Swing Studio (Indoor Performance Centre) has a GC2 launch monitor with HMT, for lessons, custom fitting and simulator play. It’s open to members and visitors, with a free consultation for new golfers.', link: ['Swing Studio', 'swing-studio.html'] },
    { k: ['shop', 'equipment', 'clubs', 'balls', 'clothing', 'gloves'], a: 'The Pro Shop stocks the latest equipment, clothing and accessories from leading brands, and can source almost any golf product through the Foremost buying group.', link: ['Pro Shop', 'https://www.ollierushgolf.co.uk/shop'] },
    { k: ['practice', 'range', 'putting green', 'chipping', 'warm up'], a: 'There’s a practice range, a chipping green and a putting green, plus the indoor Swing Studio.', link: ['Practice facilities', 'practice.html'] },
    { k: ['society', 'societies', 'golf day', 'corporate', 'company day', 'charity'], a: 'Societies and corporate groups are very welcome: from a round of golf to a full day for up to 120 golfers with breakfast, lunch and an evening meal, plus spot prizes like nearest the pin and longest drive. Packages can be tailored.', link: ['Societies', 'societies.html'], human: true },
    { k: ['food', 'eat', 'breakfast', 'lunch', 'dinner', 'menu', 'bar', 'drink', 'restaurant', 'terrace'], a: 'The clubhouse serves a range of drinks and high quality food, and the south-facing terrace looks over the course. Members get discounts on food and drink.', link: ['Clubhouse', 'clubhouse.html'] },
    { k: ['meeting', 'conference', 'room hire', 'boardroom'], a: 'For meetings there’s the first-floor conference room with course views, the restaurant (which can be closed off) and the Spike Bar for small meetings. Free Wi-Fi and parking, refreshments, buffet lunch or afternoon tea, flipchart and projector screen.', link: ['Meetings', 'meetings.html'], human: true },
    { k: ['wedding', 'party', 'parties', 'birthday', 'celebration', 'christening', 'anniversary', 'function'], a: 'The clubhouse hosts private parties, dinners and wedding receptions. Please contact the team to talk about dates, numbers and catering.', link: ['Parties & weddings', 'celebrations.html'], human: true },
    { k: ['wake', 'funeral', 'celebration of life'], a: 'The club can host wakes and celebrations of life for up to 100, in the bar and restaurant or the first-floor conference room, with a sit-down meal, buffet or afternoon tea. The team will help you step by step.', link: ['Wakes & celebrations of life', 'wakes.html'], human: true },
    { k: ['where', 'address', 'postcode', 'find you', 'directions', 'location', 'how far', 'get there'], a: 'Haverhill Golf Club, Coupals Road, Haverhill, Suffolk CB9 7UW. About 20 miles east of Cambridge and 17 miles south-west of Bury St Edmunds, with easy access from the M11, A11, A14, A1307 and A120.', link: ['Find us', 'contact.html#find-us'] },
    { k: ['parking', 'park', 'car park'], a: 'Yes, there’s free parking at the club.' },
    { k: ['wifi', 'wi-fi', 'internet'], a: 'Yes, there’s free Wi-Fi in the clubhouse.' },
    { k: ['dress code', 'what to wear', 'jeans', 'golf shoes', 'attire'], a: 'Please wear suitable golf attire. For the details of the club’s dress code, please ask the Pro Shop or office when you book.', human: true },
    { k: ['competition', 'open', 'opens', 'medal', 'stableford'], a: 'Members have a full calendar of competitions. Visitors can enter the club’s Open competitions when they’re listed on the booking site.', link: ['Open competitions', 'visitors.html#opens'] },
    { k: ['history', 'founded', 'when was', 'old'], a: 'The original 9 holes opened in 1976. Haverhill Golf Club became member-owned in 1982, the clubhouse opened in 1995, and the 18-hole layout by Philip Pilgrem opened in April 1998.', link: ['About the club', 'about.html'] },
    { k: ['safeguard', 'welfare'], a: 'The club’s welfare officers are Verity White and Ollie Rush (Head Professional & Junior Organiser). Our safeguarding policies are on the safeguarding page.', link: ['Safeguarding', 'safeguarding.html'] },
    { k: ['sponsor', 'advertis', 'hole sponsor'], a: 'The club is supported by many local businesses, including the hole sponsors. To talk about sponsorship, please contact the club.', link: ['Sponsors', 'sponsors.html'], human: true },
    { k: ['contact', 'phone', 'call', 'email', 'speak', 'person', 'human', 'someone', 'office'], a: `Call the club on ${C.phone} or email ${C.email}. Or tap “Contact the club” and I’ll send your message, with our chat, straight to the team.`, human: true }
  ];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const log = [];
  const local = q => { const t = ' ' + q.toLowerCase() + ' '; let best = null, score = 0;
    KB.forEach(e => { const s = e.k.reduce((n, k) => n + (t.includes(k) ? k.length + 4 : 0), 0); if (s > score) { score = s; best = e; } });
    return best || { a: `I’m not sure about that one, but the team will know. Tap “Contact the club” and I’ll pass on your question, or call ${C.phone}.`, human: true }; };

  const root = document.createElement('div'); root.className = 'hgc-chat';
  root.innerHTML = `<button class="chat-fab" aria-label="Ask the club" aria-expanded="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z"/></svg><span>Ask the club</span></button>
    <div class="chat-panel" role="dialog" aria-label="Ask Haverhill Golf Club" hidden>
      <div class="chat-head"><div><b>Haverhill Golf Club</b><small><i></i>Instant answers, any time</small></div><button class="chat-x" aria-label="Close chat">&times;</button></div>
      <div class="chat-log" aria-live="polite"></div>
      <form class="chat-ask"><input type="text" placeholder="Ask about green fees, tee times, lessons…" aria-label="Your question" maxlength="500"><button aria-label="Send"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></form>
      <div class="chat-foot"><span>Need a person?</span><button type="button" class="chat-contact">Contact the club</button></div>
    </div>`;
  document.body.appendChild(root);
  const fab = root.querySelector('.chat-fab'), panel = root.querySelector('.chat-panel'), logEl = root.querySelector('.chat-log'), ask = root.querySelector('.chat-ask'), input = ask.querySelector('input');
  const SUGG = ['How much is a round?', 'How do I book a tee time?', 'How much are lessons?', 'What does membership include?'];
  const say = (role, html, extra) => { const m = document.createElement('div'); m.className = 'chat-msg ' + role; m.innerHTML = html; if (extra) m.appendChild(extra); logEl.appendChild(m); logEl.scrollTop = logEl.scrollHeight; return m; };
  const acts = e => { const box = document.createElement('div'); box.className = 'chat-acts';
    if (e.link) { const a = document.createElement('a'); a.href = e.link[1]; a.textContent = e.link[0]; a.className = 'chat-act'; if (/^https?:/.test(e.link[1])) { a.target = '_blank'; a.rel = 'noopener'; } box.appendChild(a); }
    if (e.human) { const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Contact the club'; b.className = 'chat-act ghost'; b.onclick = contactForm; box.appendChild(b); }
    return box.children.length ? box : null; };
  async function send(q) {
    q = q.trim(); if (!q) return; const s = logEl.querySelector('.chat-sugg'); if (s) s.remove();
    say('user', esc(q)); log.push({ role: 'user', content: q });
    const typing = say('assistant typing', '<i></i><i></i><i></i>'); let e = null;
    if (C.endpoint) { try { const r = await fetch(C.endpoint.replace(/\/$/, '') + '/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: log.slice(-12) }) });
        const j = await r.json(); if (r.ok && j.reply) e = { a: j.reply, human: !!j.needsHuman, link: j.link || null }; } catch (err) {} }
    if (!e) { await new Promise(r => setTimeout(r, 400)); e = local(q); }
    typing.remove(); say('assistant', esc(e.a).replace(/\n/g, '<br>'), acts(e)); log.push({ role: 'assistant', content: e.a });
  }
  // the contact form, inside the chat
  // 'Contact the club' opens the website's one contact form, carrying this chat across (user 2026-11-30)
  function contactForm() { try { sessionStorage.setItem('hgc-chat', log.map(m => (m.role === 'user' ? 'Visitor: ' : 'Assistant: ') + m.content).join('\n')); } catch (e) {} location.href = 'contact.html?topic=general&from=chat#enquire'; }
  function chatFormOld() {
    if (logEl.querySelector('.chat-form')) { logEl.querySelector('.chat-form input').focus(); return; }
    const f = document.createElement('form'); f.className = 'chat-form'; f.noValidate = true; f.dataset.send = 'contact';
    f.innerHTML = `<b>Contact the club</b><span>We’ll send your message, and our chat so far, to the team at Haverhill Golf Club.</span>
      <label>Your name<input name="name" data-label="Name" required maxlength="80" autocomplete="name"></label>
      <label>Email<input name="email" data-label="Email" type="email" required data-validate="email" maxlength="120" autocomplete="email" inputmode="email"></label>
      <label>Phone <small>(optional)</small><input name="phone" data-label="Phone" type="tel" data-validate="phone" maxlength="30" autocomplete="tel" inputmode="tel"></label>
      <label>What’s it about?<select name="topic"><option>General enquiry</option><option>Tee times & green fees</option><option>Membership</option><option>Lessons & Swing Studio</option><option>Society or golf day</option><option>Function, meeting or event</option><option>Something else</option></select></label>
      <label>Message<textarea name="message" data-label="Message" rows="3" required maxlength="2000"></textarea></label>
      <label class="hp" aria-hidden="true">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label>
      <label class="chat-ok"><input type="checkbox" data-label="Agreement" required> <span>I’m happy for the club to use these details to reply to me (<a href="privacy.html" target="_blank">privacy policy</a>).</span></label>
      <button class="btn dark sm" type="submit">Send to the club</button><div class="chat-sent" hidden></div>`;
    say('assistant', '', f); f.querySelector('input').focus();
    f.onsubmit = async ev => { ev.preventDefault(); ev.stopImmediatePropagation(); if (f.website.value) return; if (window.HGCValidate && !(await window.HGCValidate(f))) return; const d = Object.fromEntries(new FormData(f)); delete d.website;
      const chat = log.map(m => (m.role === 'user' ? 'Visitor: ' : 'Assistant: ') + m.content).join('\n'), out = f.querySelector('.chat-sent'), b = f.querySelector('button[type=submit]'); b.disabled = true;
      if (C.endpoint) { try { const r = await fetch(C.endpoint.replace(/\/$/, '') + '/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject: 'Website chat: ' + d.topic, fields: { ...d, chat }, page: location.pathname }) });
          if (r.ok) { out.hidden = false; out.textContent = 'Sent. Thank you, the team will reply by email' + (d.phone ? ' or phone' : '') + ' as soon as they can.'; f.querySelectorAll('input,select,textarea,button').forEach(x => x.disabled = true); return; } } catch (err) {} }
      const body = `Name: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone || ''}\nAbout: ${d.topic}\n\n${d.message}\n\n--- Chat so far ---\n${chat}`;
      location.href = `mailto:${C.email}?subject=${encodeURIComponent('Website enquiry: ' + d.topic)}&body=${encodeURIComponent(body.slice(0, 1800))}`;
      out.hidden = false; out.textContent = `Your email app should open with the message ready to send to ${C.email}. If not, please call ${C.phone}.`; b.disabled = false; };
  }
  function open() { if (!panel.hidden) return; panel.hidden = false; root.classList.add('on'); if (innerWidth <= 980 && window.HGCLock) { HGCLock(true); open.locked = true; } document.body.classList.add('chat-open'); document.documentElement.classList.add('chat-open'); fab.setAttribute('aria-expanded', 'true'); if (matchMedia('(hover: hover) and (pointer: fine)').matches) input.focus();   // phones: no keyboard until they tap the box, so the popular questions show
    if (!logEl.children.length) { const w = document.createElement('div'); w.className = 'chat-welcome'; w.innerHTML = '<b>Hello, how can we help?</b><span>Ask about green fees, tee times, the course, membership, lessons, societies or the clubhouse.</span>'; logEl.appendChild(w);
      const s = document.createElement('div'); s.className = 'chat-sugg'; s.innerHTML = '<small>Popular questions</small>' + SUGG.map(x => `<button type="button">${esc(x)}</button>`).join(''); s.querySelectorAll('button').forEach(b => b.onclick = () => send(b.textContent)); logEl.appendChild(s); } }
  function close() { if (panel.hidden) return; panel.hidden = true; root.classList.remove('on'); if (open.locked && window.HGCLock) { HGCLock(false); open.locked = false; } document.body.classList.remove('chat-open'); document.documentElement.classList.remove('chat-open'); fab.setAttribute('aria-expanded', 'false'); fab.focus(); }
  fab.onclick = () => panel.hidden ? open() : close();
  root.querySelector('.chat-x').onclick = close;
  root.querySelector('.chat-contact').onclick = () => { if (panel.hidden) open(); contactForm(); };
  ask.onsubmit = ev => { ev.preventDefault(); const q = input.value; input.value = ''; send(q); };
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && !panel.hidden) close(); });
  document.addEventListener('click', ev => { const a = ev.target.closest('[data-chat]'); if (!a) return; ev.preventDefault(); open(); if (a.dataset.chat === 'contact') contactForm(); else if (a.dataset.chat) send(a.dataset.chat); });
  window.HGCChat = { open, ask: send, contact: () => { open(); contactForm(); } };
})();
