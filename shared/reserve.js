/* Karizma reservation flow (front-end mock).
   Table: party, date, live-style availability, waitlist when full, large-party handoff.
   Seating: lounge, upper floor, balcony, booth, VIP, plus a floor plan to request a specific table.
   Occasion: birthday/anniversary notes and celebration packages.
   Details: contact, text/email confirmations and reminders, card hold or deposit, policies.
   Nothing is sent or charged: availability is simulated per date and time. */
{
  const KZ = window.KZ, esc = KZ.esc, fmtH = KZ.fmtH;
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const SEATS = [
    { id: 'lounge', n: 'Main lounge', d: 'Ground floor. Low couches, mahogany tables, closest to the bar.', fits: [1, 10], hold: null },
    { id: 'upper', n: 'Upper floor', d: 'Quieter early in the evening, DJ booth from 10 PM.', fits: [2, 10], hold: null },
    { id: 'balcony', n: 'Balcony', d: 'Open-air over 51st Street. Heated, weather permitting.', fits: [2, 6], hold: null },
    { id: 'booth', n: 'Booth', d: 'Semi-private velvet booth for four to eight.', fits: [4, 8], hold: 'weekend' },
    { id: 'vip', n: 'VIP section', d: 'Raised section upstairs with a host. $500 minimum spend.', fits: [4, 10], hold: 'deposit' }
  ];
  /* Floor plan: [id, seating, floor, x, y, shape, seats] */
  const TABLES = [
    ['L1', 'lounge', 1, 70, 70, 'c', 4], ['L2', 'lounge', 1, 160, 70, 'c', 4], ['L3', 'lounge', 1, 250, 70, 'c', 4], ['L4', 'lounge', 1, 70, 165, 'c', 2], ['L5', 'lounge', 1, 160, 165, 'c', 6], ['L6', 'lounge', 1, 250, 165, 'c', 4],
    ['B1', 'booth', 1, 360, 50, 'r', 6], ['B2', 'booth', 1, 360, 125, 'r', 6], ['B3', 'booth', 1, 360, 200, 'r', 8],
    ['P1', 'balcony', 2, 60, 40, 'c', 2], ['P2', 'balcony', 2, 140, 40, 'c', 4], ['P3', 'balcony', 2, 220, 40, 'c', 4], ['P4', 'balcony', 2, 300, 40, 'c', 6],
    ['U1', 'upper', 2, 70, 135, 'c', 4], ['U2', 'upper', 2, 160, 135, 'c', 4], ['U3', 'upper', 2, 70, 210, 'c', 6], ['U4', 'upper', 2, 160, 210, 'c', 4],
    ['V1', 'vip', 2, 300, 145, 'r', 8], ['V2', 'vip', 2, 375, 145, 'r', 10]
  ];
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };
  const dkey = d => d.toISOString().slice(0, 10);
  const isWeekend = d => [5, 6].includes(d.getDay());

  const S = { step: 0, mode: 'table', party: 2, date: null, time: null, slot: null, seat: 'lounge', table: null, floor: 1, occ: '', note: '', pkg: [], name: '', phone: '', email: '', sms: true, mail: true, remind: true, agree: false, code: '' };

  const today = () => { const n = new Date(); n.setHours(12, 0, 0, 0); return n; };
  const dates = () => Array.from({ length: 21 }, (_, i) => { const d = today(); d.setDate(d.getDate() + i); return d; });
  const slotsFor = d => {
    const h = KZ.hours[d.getDay()];
    const out = [];
    const isToday = dkey(d) === dkey(today());
    const nowH = KZ.now().hour;
    for (let t = h.open; t <= 25.5; t += 0.5) if (!isToday || nowH < 4 || t > nowH + 0.4) out.push(t);
    return out.map(t => {
      const peak = t >= 21 && t <= 24 ? (isWeekend(d) ? 0.55 : 0.25) : 0.08;
      const r = hash(dkey(d) + t + (S.party > 6 ? 'L' : 'S'));
      const state = r < peak * 0.6 ? 'full' : r < peak ? 'few' : 'open';
      return { t, state };
    });
  };
  const tLabel = t => { const h = Math.floor(t) % 24, m = t % 1 ? '30' : '00'; const ap = h >= 12 ? 'PM' : 'AM'; return `${h % 12 || 12}:${m} ${ap}`; };
  const dLabel = d => `${DAYS[d.getDay()]} ${MON[d.getMonth()]} ${d.getDate()}`;
  const taken = id => hash(id + (S.date ? dkey(S.date) : '') + S.time) < 0.3;

  const holdInfo = () => {
    const seat = SEATS.find(s => s.id === S.seat);
    if (S.mode === 'waitlist') return null;
    if (seat.hold === 'deposit') return { kind: 'Deposit', amt: 100, why: 'VIP tables take a $100 deposit, credited to your bill.' };
    const pk = KZ.packages.filter(p => S.pkg.includes(p.id) && p.p);
    if (pk.length) return { kind: 'Deposit', amt: Math.round(pk.reduce((a, p) => a + p.p, 0) / 2), why: 'Celebration packages take a 50% deposit, credited to your bill.' };
    if ((seat.hold === 'weekend' && S.date && isWeekend(S.date)) || S.party >= 6) return { kind: 'Card hold', amt: 25 * S.party, why: `We hold a card for parties of six or more and weekend booths. Nothing is charged unless you cancel late or don't arrive.` };
    return null;
  };

  /* ---------- shell ---------- */
  const root = document.createElement('div');
  root.className = 'kzr';
  root.hidden = true;
  root.innerHTML = `<div class="kzr-scrim" data-x></div>
  <div class="kzr-shell" role="dialog" aria-modal="true" aria-labelledby="kzr-title">
    <header class="kzr-head">
      <div><p class="kzr-kicker">Karizma Lounge</p><h2 id="kzr-title">Reserve a table</h2></div>
      <ol class="kzr-steps" aria-label="Steps"></ol>
      <button class="kzr-close" type="button" data-x aria-label="Close reservations">Close</button>
    </header>
    <div class="kzr-body"><section class="kzr-main" tabindex="-1"></section><aside class="kzr-side" aria-label="Your reservation"></aside></div>
    <footer class="kzr-foot"><button type="button" class="kzr-back">Back</button><p class="kzr-hint" aria-live="polite"></p><button type="button" class="kzr-next">Continue</button></footer>
  </div>`;
  document.body.appendChild(root);
  const main = root.querySelector('.kzr-main'), side = root.querySelector('.kzr-side'), steps = root.querySelector('.kzr-steps');
  const back = root.querySelector('.kzr-back'), next = root.querySelector('.kzr-next'), hint = root.querySelector('.kzr-hint');
  const STEP_NAMES = ['Table', 'Seating', 'Occasion', 'Details', 'Confirmed'];
  let lastFocus = null;

  const flow = () => S.mode === 'waitlist' ? [0, 3, 4] : S.mode === 'event' ? [5, 6] : [0, 1, 2, 3, 4];

  const sideHTML = () => {
    if (S.mode === 'event') return `<p class="kzr-side-h">Private events</p><p>Birthdays, corporate nights and full buyouts for up to 150 guests across both floors.</p><p class="kzr-small">Our events team replies within one business day with a proposal and minimum spend.</p><p class="kzr-small">${esc(KZ.info.phone)}<br>${esc(KZ.info.email)}</p>`;
    const seat = SEATS.find(s => s.id === S.seat), h = holdInfo();
    const pk = KZ.packages.filter(p => S.pkg.includes(p.id));
    return `<p class="kzr-side-h">${S.mode === 'waitlist' ? 'Waitlist' : 'Your table'}</p>
    <dl class="kzr-dl">
      <div><dt>Guests</dt><dd>${S.party}</dd></div>
      <div><dt>Date</dt><dd>${S.date ? dLabel(S.date) : '—'}</dd></div>
      <div><dt>Time</dt><dd>${S.time != null ? tLabel(S.time) : '—'}</dd></div>
      ${S.mode !== 'waitlist' ? `<div><dt>Seating</dt><dd>${esc(seat.n)}${S.table ? ', table ' + S.table : ''}</dd></div>` : ''}
      ${S.occ ? `<div><dt>Occasion</dt><dd>${esc(S.occ)}</dd></div>` : ''}
      ${pk.length ? `<div><dt>Package</dt><dd>${pk.map(p => esc(p.n)).join(', ')}</dd></div>` : ''}
      ${h ? `<div><dt>${h.kind}</dt><dd>$${h.amt}</dd></div>` : ''}
    </dl>
    <p class="kzr-small">${esc(KZ.info.gratuity)} Tables are held for 15 minutes.</p>`;
  };

  const renderSteps = () => {
    const f = flow();
    const names = S.mode === 'event' ? ['Your event', 'Sent'] : f.map(i => STEP_NAMES[i]);
    steps.innerHTML = names.map((n, i) => `<li class="${i === S.step ? 'on' : i < S.step ? 'done' : ''}">${n}</li>`).join('');
  };

  /* ---------- steps ---------- */
  const V = {};
  V[0] = () => {
    const ds = dates(), sl = S.date ? slotsFor(S.date) : [];
    const big = S.party > 10;
    return `<h3 class="kzr-h">How many, and when?</h3>
    <div class="kzr-field"><span class="kzr-label" id="kzr-pl">Guests</span>
      <div class="kzr-party" role="group" aria-labelledby="kzr-pl"><button type="button" data-party="-1" aria-label="Fewer guests">−</button><output id="kzr-party">${S.party}</output><button type="button" data-party="1" aria-label="More guests">+</button></div>
      ${big ? `<p class="kzr-callout">Parties over ten are booked by our events team so we can plan the space. <button type="button" class="kzr-link" data-goevent>Send a large-party inquiry</button></p>` : ''}
    </div>
    <div class="kzr-field"><span class="kzr-label">Date</span>
      <div class="kzr-dates" role="listbox" aria-label="Date">${ds.map(d => `<button type="button" role="option" data-date="${dkey(d)}" aria-selected="${S.date && dkey(S.date) === dkey(d)}"><small>${DAYS[d.getDay()]}</small><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></button>`).join('')}</div>
    </div>
    <div class="kzr-field"><span class="kzr-label">Time ${S.date ? `<em>${esc(KZ.hours[S.date.getDay()].d)}, ${fmtH(KZ.hours[S.date.getDay()].open)} – ${fmtH(KZ.hours[S.date.getDay()].close)}</em>` : ''}</span>
      ${S.date ? `<div class="kzr-times">${sl.map(s => `<button type="button" data-time="${s.t}" data-state="${s.state}" aria-pressed="${S.time === s.t}">${tLabel(s.t)}<small>${s.state === 'full' ? 'Waitlist' : s.state === 'few' ? 'Few left' : ''}</small></button>`).join('')}</div>
      <p class="kzr-legend"><span class="lg open"></span>Available <span class="lg few"></span>Last tables <span class="lg full"></span>Fully booked, join the waitlist</p>` : '<p class="kzr-empty">Choose a date to see live availability.</p>'}
    </div>`;
  };
  V[1] = () => {
    const plan = (floor) => {
      const ts = TABLES.filter(t => t[2] === floor);
      return `<svg viewBox="0 0 430 260" class="kzr-plan" role="group" aria-label="${floor === 1 ? 'Ground floor' : 'Upper floor and balcony'} plan">
        <rect x="6" y="6" width="418" height="248" rx="6" class="pl-wall"/>
        ${floor === 1 ? '<rect x="18" y="222" width="250" height="22" class="pl-bar"/><text x="143" y="237" class="pl-lab">Bar</text><text x="408" y="248" class="pl-lab" text-anchor="end">Entrance</text>' : '<rect x="18" y="12" width="394" height="62" class="pl-zone"/><text x="400" y="26" class="pl-lab" text-anchor="end">Balcony</text><rect x="20" y="236" width="90" height="14" class="pl-bar"/><text x="65" y="247" class="pl-lab">DJ</text><rect x="262" y="96" width="156" height="104" class="pl-zone vip"/><text x="410" y="112" class="pl-lab" text-anchor="end">VIP</text>'}
        ${ts.map(([id, kind, , x, y, sh, n]) => {
          const off = kind !== S.seat || taken(id) || n < Math.min(S.party, 8) - 2;
          const sel = S.table === id;
          const shape = sh === 'c' ? `<circle cx="${x}" cy="${y}" r="${12 + n * 2}"/>` : `<rect x="${x - 30}" y="${y - 22}" width="60" height="44" rx="8"/>`;
          return `<g class="pl-t ${off ? 'off' : ''} ${sel ? 'sel' : ''}" ${off ? '' : `data-table="${id}" tabindex="0" role="button" aria-pressed="${sel}"`} aria-label="Table ${id}, seats ${n}${taken(id) ? ', taken' : ''}">${shape}<text x="${x}" y="${y + 4}">${id}</text></g>`;
        }).join('')}
      </svg>`;
    };
    return `<h3 class="kzr-h">Where would you like to sit?</h3>
    <div class="kzr-seats">${SEATS.map(s => {
      const fits = S.party >= s.fits[0] && S.party <= s.fits[1];
      return `<button type="button" class="kzr-seat" data-seat="${s.id}" aria-pressed="${S.seat === s.id}" ${fits ? '' : 'disabled'}><b>${s.n}</b><span>${s.d}</span><small>${fits ? (s.hold === 'deposit' ? '$100 deposit' : s.hold === 'weekend' ? 'Card hold Fri and Sat' : 'No deposit') : `For ${s.fits[0]} to ${s.fits[1]} guests`}</small></button>`;
    }).join('')}</div>
    <div class="kzr-field"><div class="kzr-planhead"><span class="kzr-label">Request a specific table <em>optional</em></span>
      <div class="kzr-floors" role="tablist"><button type="button" role="tab" data-floor="1" aria-selected="${S.floor === 1}">Ground floor</button><button type="button" role="tab" data-floor="2" aria-selected="${S.floor === 2}">Upper floor</button></div></div>
      ${plan(S.floor)}
      <p class="kzr-small">${S.table ? `Table ${S.table} requested. We honor requests whenever we can. <button type="button" class="kzr-link" data-table="">Clear</button>` : 'Lit tables match your seating choice and party size.'}</p>
    </div>`;
  };
  V[2] = () => `<h3 class="kzr-h">Celebrating something?</h3>
    <div class="kzr-field"><span class="kzr-label">Occasion</span><div class="kzr-chips">${['Birthday', 'Anniversary', 'Date night', 'Business', 'Bachelorette', 'Just because'].map(o => `<button type="button" data-occ="${o}" aria-pressed="${S.occ === o}">${o}</button>`).join('')}</div></div>
    <div class="kzr-field"><label class="kzr-label" for="kzr-note">Notes for the host</label><textarea id="kzr-note" rows="3" placeholder="Guest of honor's name, allergies, a surprise you are planning">${esc(S.note)}</textarea></div>
    <div class="kzr-field"><span class="kzr-label">Add a celebration package</span>
      <div class="kzr-pkgs">${KZ.packages.filter(p => p.p).map(p => `<button type="button" class="kzr-pkg" data-pkg="${p.id}" aria-pressed="${S.pkg.includes(p.id)}"><span class="pk-top"><b>${esc(p.n)}</b><span>$${p.p}</span></span><span>${esc(p.d)}</span></button>`).join('')}</div>
      <p class="kzr-small">Planning for more than ten? <button type="button" class="kzr-link" data-goevent>Ask about the royal court and buyouts</button></p>
    </div>`;
  V[3] = () => {
    const h = holdInfo();
    return `<h3 class="kzr-h">${S.mode === 'waitlist' ? `Join the waitlist for ${tLabel(S.time)}` : 'Your details'}</h3>
    ${S.mode === 'waitlist' ? `<p class="kzr-callout">${dLabel(S.date)} at ${tLabel(S.time)} is fully booked. We text you the moment a table opens and hold it for 15 minutes.</p>` : ''}
    <div class="kzr-grid2">
      <div class="kzr-field"><label class="kzr-label" for="kzr-name">Full name</label><input id="kzr-name" autocomplete="name" value="${esc(S.name)}" required></div>
      <div class="kzr-field"><label class="kzr-label" for="kzr-phone">Mobile</label><input id="kzr-phone" type="tel" autocomplete="tel" inputmode="tel" value="${esc(S.phone)}" required></div>
      <div class="kzr-field span2"><label class="kzr-label" for="kzr-email">Email</label><input id="kzr-email" type="email" autocomplete="email" value="${esc(S.email)}" required></div>
    </div>
    <fieldset class="kzr-checks"><legend class="kzr-label">Confirmations and reminders</legend>
      <label><input type="checkbox" id="kzr-sms" ${S.sms ? 'checked' : ''}> Text me the confirmation</label>
      <label><input type="checkbox" id="kzr-mail" ${S.mail ? 'checked' : ''}> Email me the confirmation</label>
      <label><input type="checkbox" id="kzr-remind" ${S.remind ? 'checked' : ''}> Remind me the day before and two hours before</label>
    </fieldset>
    ${h ? `<div class="kzr-card"><p class="kzr-label">${h.kind}: $${h.amt}</p><p class="kzr-small">${h.why}</p>
      <div class="kzr-grid2"><div class="kzr-field span2"><label class="kzr-label" for="kzr-cc">Card number</label><input id="kzr-cc" inputmode="numeric" autocomplete="off" placeholder="Card number"></div>
      <div class="kzr-field"><label class="kzr-label" for="kzr-exp">Expiry</label><input id="kzr-exp" inputmode="numeric" autocomplete="off" placeholder="MM / YY"></div>
      <div class="kzr-field"><label class="kzr-label" for="kzr-cvc">CVC</label><input id="kzr-cvc" inputmode="numeric" autocomplete="off" placeholder="123"></div></div>
      <p class="kzr-small">Demo form. In production this is a Stripe or SevenRooms secure field and nothing touches Karizma's server.</p></div>` : ''}
    <div class="kzr-policy"><p class="kzr-label">Cancellation and no-show policy</p>
      <p>Cancel or change for free up to 24 hours before. Inside 24 hours, or if the party doesn't arrive, the card on file is charged $25 per guest${h && h.kind === 'Deposit' ? ' and the deposit is kept' : ''}. Tables are held 15 minutes past the booking time. ${esc(KZ.info.age)}</p>
      <label><input type="checkbox" id="kzr-agree" ${S.agree ? 'checked' : ''}> I agree to the policy</label></div>`;
  };
  V[4] = () => {
    const ch = [S.sms && 'text to ' + (S.phone || 'your mobile'), S.mail && 'email to ' + (S.email || 'your inbox')].filter(Boolean).join(' and ');
    return `<div class="kzr-done">
      <p class="kzr-code">${S.mode === 'waitlist' ? 'Waitlist' : 'Confirmation'} ${S.code}</p>
      <h3 class="kzr-h">${S.mode === 'waitlist' ? `You're fourth in line, ${esc(S.name.split(' ')[0] || 'friend')}.` : `See you ${DAYS[S.date.getDay()] === DAYS[today().getDay()] && dkey(S.date) === dkey(today()) ? 'tonight' : 'on ' + dLabel(S.date)}, ${esc(S.name.split(' ')[0] || 'friend')}.`}</h3>
      <p>${S.mode === 'waitlist' ? `We text you when a table opens for ${S.party} at ${tLabel(S.time)}.` : `${S.party} guests at ${tLabel(S.time)}, ${esc(SEATS.find(s => s.id === S.seat).n.toLowerCase())}${S.table ? ', table ' + S.table + ' requested' : ''}.`}</p>
      <ol class="kzr-timeline">
        <li><b>Now</b><span>Confirmation by ${esc(ch || 'your chosen channel')}.</span></li>
        ${S.remind ? '<li><b>Day before</b><span>Reminder with a link to change or cancel.</span></li><li><b>Two hours before</b><span>Final reminder with directions to 244 E 51st St.</span></li>' : ''}
        <li><b>On arrival</b><span>Give your name at the door with photo ID. ${S.occ === 'Birthday' ? 'The host has your birthday note.' : ''}</span></li>
      </ol>
      <p class="kzr-small">Demo only. No reservation was made and no message was sent.</p></div>`;
  };
  V[5] = () => `<h3 class="kzr-h">Plan a birthday or private event</h3>
    <div class="kzr-grid2">
      <div class="kzr-field"><label class="kzr-label" for="kzr-ename">Full name</label><input id="kzr-ename" autocomplete="name" value="${esc(S.name)}"></div>
      <div class="kzr-field"><label class="kzr-label" for="kzr-ephone">Mobile</label><input id="kzr-ephone" type="tel" autocomplete="tel" value="${esc(S.phone)}"></div>
      <div class="kzr-field"><label class="kzr-label" for="kzr-eemail">Email</label><input id="kzr-eemail" type="email" autocomplete="email" value="${esc(S.email)}"></div>
      <div class="kzr-field"><label class="kzr-label" for="kzr-edate">Preferred date</label><input id="kzr-edate" type="date" value="${S.date ? dkey(S.date) : ''}"></div>
      <div class="kzr-field"><label class="kzr-label" for="kzr-eguests">Guests</label><input id="kzr-eguests" type="number" min="6" max="150" value="${Math.max(S.party, 12)}"></div>
      <div class="kzr-field"><label class="kzr-label" for="kzr-etype">Occasion</label><select id="kzr-etype">${['Birthday', 'Corporate', 'Engagement', 'Bachelorette', 'Graduation', 'Other'].map(o => `<option>${o}</option>`).join('')}</select></div>
    </div>
    <div class="kzr-field"><span class="kzr-label">Space</span><div class="kzr-chips">${['VIP section, up to 20', 'Upper floor, up to 60', 'Full buyout, up to 150'].map((o, i) => `<button type="button" data-space="${i}" aria-pressed="${i === 0}">${o}</button>`).join('')}</div></div>
    <div class="kzr-field"><label class="kzr-label" for="kzr-enote">Tell us about the night</label><textarea id="kzr-enote" rows="3" placeholder="Budget range, food and bottle preferences, music, decorations"></textarea></div>`;
  V[6] = () => `<div class="kzr-done"><p class="kzr-code">Inquiry ${S.code}</p><h3 class="kzr-h">Thank you. The events team will be in touch.</h3><p>Expect a proposal with menus, packages and a minimum spend within one business day.</p><p class="kzr-small">Demo only. No inquiry was sent.</p></div>`;

  const valid = () => {
    const f = flow()[S.step];
    if (f === 0) return S.party > 10 ? 'Use the large-party inquiry for more than ten guests.' : !S.date ? 'Choose a date.' : S.time == null ? 'Choose a time.' : '';
    if (f === 3) {
      if (!S.name.trim() || !S.phone.trim() || !/.+@.+\..+/.test(S.email)) return 'Add your name, mobile and email.';
      if (!S.agree) return 'Please agree to the cancellation policy.';
    }
    return '';
  };
  const render = () => {
    const f = flow()[S.step];
    renderSteps();
    main.innerHTML = V[f]();
    side.innerHTML = sideHTML();
    const last = S.step === flow().length - 1;
    back.hidden = S.step === 0 || last;
    next.textContent = last ? 'Done' : f === 3 ? (S.mode === 'waitlist' ? 'Join waitlist' : 'Confirm reservation') : f === 5 ? 'Send inquiry' : (f === 0 && S.slot === 'full') ? 'Join the waitlist' : 'Continue';
    hint.textContent = '';
    root.dataset.step = f;
  };
  const go = d => {
    const f = flow()[S.step];
    if (d > 0) { const v = valid(); if (v) { hint.textContent = v; return; } }
    if (d > 0 && S.step === flow().length - 1) return close();
    if (d > 0 && f === 0 && S.slot === 'full') { S.mode = 'waitlist'; S.step = 1; render(); main.focus(); return; }
    if ((d > 0 && f === 3) || (d > 0 && f === 5)) S.code = 'KZ-' + Math.floor(1000 + hash(S.name + S.time + S.email) * 8999);
    S.step = Math.max(0, S.step + d);
    if (d < 0 && S.mode === 'waitlist' && S.step === 0) S.mode = 'table';
    render(); main.focus();
  };
  back.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  root.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-x]')) return close();
    const b = t.closest('button,[data-table]');
    if (!b) return;
    if (b.dataset.party) { S.party = Math.min(40, Math.max(1, S.party + +b.dataset.party)); S.time = null; S.slot = null; render(); root.querySelector(`[data-party="${b.dataset.party}"]`)?.focus(); return; }
    if (b.dataset.date) { S.date = new Date(b.dataset.date + 'T12:00:00'); S.time = null; S.slot = null; render(); root.querySelector(`[data-date="${b.dataset.date}"]`)?.focus(); return; }
    if (b.dataset.time) { S.time = +b.dataset.time; S.slot = b.dataset.state; render(); root.querySelector(`[data-time="${b.dataset.time}"]`)?.focus(); hint.textContent = S.slot === 'full' ? 'Fully booked. Continue to join the waitlist.' : ''; return; }
    if (b.dataset.seat) { S.seat = b.dataset.seat; S.table = null; S.floor = ['upper', 'balcony', 'vip'].includes(S.seat) ? 2 : 1; render(); return; }
    if (b.dataset.floor) { S.floor = +b.dataset.floor; render(); return; }
    if ('table' in b.dataset) { S.table = b.dataset.table || null; render(); return; }
    if (b.dataset.occ) { S.occ = S.occ === b.dataset.occ ? '' : b.dataset.occ; render(); return; }
    if (b.dataset.pkg) { const i = S.pkg.indexOf(b.dataset.pkg); i < 0 ? S.pkg.push(b.dataset.pkg) : S.pkg.splice(i, 1); render(); return; }
    if (b.dataset.space) { b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); return; }
    if ('goevent' in b.dataset) { S.mode = 'event'; S.step = 0; render(); return; }
  });
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('g[data-table]')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
    if (e.key === 'Tab') {
      const f = [...root.querySelectorAll('button:not([disabled]):not([hidden]),input,textarea,select,[tabindex="0"]')].filter(x => x.offsetParent || x.closest('svg'));
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  root.addEventListener('input', e => {
    const id = e.target.id, v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    const map = { 'kzr-name': 'name', 'kzr-phone': 'phone', 'kzr-email': 'email', 'kzr-ename': 'name', 'kzr-ephone': 'phone', 'kzr-eemail': 'email', 'kzr-note': 'note', 'kzr-sms': 'sms', 'kzr-mail': 'mail', 'kzr-remind': 'remind', 'kzr-agree': 'agree' };
    if (map[id]) S[map[id]] = v;
    if (id === 'kzr-sms' || id === 'kzr-mail' || id === 'kzr-agree') hint.textContent = '';
  });

  const close = () => { root.classList.remove('open'); document.documentElement.classList.remove('kzr-lock'); setTimeout(() => { root.hidden = true; }, 350); lastFocus?.focus(); };
  KZ.openReserve = (o = {}) => {
    lastFocus = document.activeElement;
    S.mode = o.mode === 'event' ? 'event' : 'table';
    S.step = 0;
    if (o.party) S.party = o.party;
    if (o.date) S.date = o.date;
    if (o.time != null) { S.time = o.time; S.slot = slotsFor(S.date).find(s => s.t === o.time)?.state; }
    if (o.pkg && !S.pkg.includes(o.pkg)) S.pkg.push(o.pkg);
    if (o.seat) S.seat = o.seat;
    if (S.mode === 'table' && !S.date) S.date = today();
    if (o.pkg && S.mode === 'table') { S.occ = S.occ || 'Birthday'; }
    root.hidden = false;
    render();
    requestAnimationFrame(() => { root.classList.add('open'); document.documentElement.classList.add('kzr-lock'); main.focus(); });
  };

  /* Inline quick-book bar: [data-quickbook] */
  document.querySelectorAll('[data-quickbook]').forEach(el => {
    const ds = dates().slice(0, 14);
    const uid = Math.random().toString(36).slice(2, 7);
    el.innerHTML = `<form class="qb" novalidate>
      <label class="qb-f"><span>Guests</span><select id="qb-p-${uid}">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${i === 1 ? 'selected' : ''}>${i + 1}${i === 11 ? '+' : ''} ${i ? 'guests' : 'guest'}</option>`).join('')}</select></label>
      <label class="qb-f"><span>Date</span><select id="qb-d-${uid}">${ds.map((d, i) => `<option value="${dkey(d)}">${i === 0 ? 'Tonight' : i === 1 ? 'Tomorrow' : dLabel(d)}</option>`).join('')}</select></label>
      <label class="qb-f"><span>Time</span><select id="qb-t-${uid}"></select></label>
      <button class="qb-go" type="submit">Find a table</button></form>`;
    const p = el.querySelector(`#qb-p-${uid}`), d = el.querySelector(`#qb-d-${uid}`), t = el.querySelector(`#qb-t-${uid}`);
    const fillT = () => { const dd = new Date(d.value + 'T12:00:00'); S.party = +p.value; t.innerHTML = slotsFor(dd).map(s => `<option value="${s.t}" ${s.t === 21 ? 'selected' : ''}>${tLabel(s.t)}${s.state === 'full' ? ', waitlist' : ''}</option>`).join(''); };
    fillT(); d.addEventListener('change', fillT); p.addEventListener('change', fillT);
    el.querySelector('form').addEventListener('submit', e => {
      e.preventDefault();
      const n = +p.value;
      if (n >= 12) return KZ.openReserve({ mode: 'event', party: n });
      KZ.openReserve({ party: n, date: new Date(d.value + 'T12:00:00'), time: +t.value });
    });
  });
}
