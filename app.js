(() => {
  'use strict';

  // ================= constants =================
  const LOCAL_KEY = 'odo-v2';
  const SETTINGS_KEY = 'odo-settings';
  const SEEN_KEY = 'odo-seen';
  const GROUP_KEY = 'odo-group';
  const A2HS_KEY = 'odo-a2hs-done';
  const WEEK = 7;

  const VEHICLES = ['🏎️', '🚙', '🚐', '🛻', '🚜', '🛵', '🚌', '🛒', '🚑', '🚒', '🚕', '🚲', '🛺', '🚓', '🏍️', '🛼', '🛹', '🚀'];
  const PAINTS = [
    { id: 'factory', name: 'Factory', f: 'none' },
    { id: 'remix', name: 'Remix', f: 'hue-rotate(50deg)' },
    { id: 'alien', name: 'Alien', f: 'hue-rotate(100deg) saturate(1.3)' },
    { id: 'ocean', name: 'Ocean', f: 'hue-rotate(160deg)' },
    { id: 'disco', name: 'Disco', f: 'hue-rotate(220deg) saturate(1.4)' },
    { id: 'grape', name: 'Grape', f: 'hue-rotate(280deg)' },
    { id: 'gold', name: 'Gold', f: 'sepia(1) saturate(5) hue-rotate(-12deg)' },
    { id: 'chrome', name: 'Chrome', f: 'grayscale(1) brightness(1.3) contrast(1.15)' },
    { id: 'stealth', name: 'Stealth', f: 'grayscale(1) brightness(.5) contrast(1.3)' },
    { id: 'neon', name: 'Neon', f: 'saturate(3) brightness(1.15)' },
    { id: 'retro', name: 'Retro', f: 'sepia(.8) contrast(1.1)' },
    { id: 'inverted', name: 'Upside Down', f: 'invert(1) hue-rotate(180deg)' },
  ];
  const PAINT_F = Object.fromEntries(PAINTS.map((p) => [p.id, p.f]));
  const TOPPERS = ['', '🎩', '🧢', '👒', '🎀', '🎄', '🐶', '🐱', '🦆', '🎈', '🦖', '🌻', '📦', '🛶', '🪩', '🐔', '🍕', '🦄'];
  const TRAILS = [
    { id: 'none', e: '' }, { id: 'smoke', e: '💨' }, { id: 'sparkle', e: '✨' }, { id: 'hearts', e: '💖' },
    { id: 'bubbles', e: '🫧' }, { id: 'notes', e: '🎵' }, { id: 'rainbow', e: '🌈' }, { id: 'stars', e: '⭐' },
    { id: 'leaves', e: '🍂' }, { id: 'money', e: '💸' }, { id: 'confetti', e: '🎊' }, { id: 'poop', e: '💩' },
  ];
  const TRAIL_E = Object.fromEntries(TRAILS.map((t) => [t.id, t.e]));
  const HORNS = { classic: 'Classic beep-beep', truck: 'Big rig', clown: 'Clown car', bell: 'Bike bell', train: 'Freight train' };
  const SCENES = [
    { bg: 'linear-gradient(#6fbf5a,#4f9e3e)', items: ['🌲', '🌳', '🌲', '🏡', '🌲', '🌳', '🌲', '🦌'] },
    { bg: 'linear-gradient(#e8c98a,#d4ad66)', items: ['🌵', '🏜️', '🌵', '🦂', '🌵', '🐍', '🌵', '⛽'] },
    { bg: 'linear-gradient(#f3dfa8,#e6c97e)', items: ['🌴', '🏖️', '🌴', '🐚', '🌴', '🦀', '🌴', '⛱️'] },
    { bg: 'linear-gradient(#9aa3ad,#7d8690)', items: ['🏢', '🏬', '🏠', '🏪', '🏢', '🚦', '🏦', '🏠'] },
    { bg: 'linear-gradient(#a7cf68,#86b14a)', items: ['🌾', '🐄', '🌾', '🐑', '🏚️', '🌾', '🐓', '🌾'] },
    { bg: 'linear-gradient(#dfe9f3,#c3d4e6)', items: ['🌲', '⛄', '🏔️', '🌲', '🛷', '🌲', '🏔️', '❄️'] },
  ];
  const ROAST_IDEAS = [
    "Your car has more miles on it than your shoes.",
    "I've seen glaciers log more steps.",
    "Is your step counter in airplane mode?",
    "The shopping cart is lapping you. The SHOPPING CART.",
    "Your parking spot is starting to grow moss.",
    "Even your Roomba is out-walking you.",
    "Big talk for someone whose odometer still says 0000.",
    "Your couch called. It misses you less than usual.",
    "You walk like the Wi-Fi is buffering.",
    "Tow truck's on the way. Again.",
    "I'd honk, but I don't want to wake you.",
    "Your fitness tracker just asked for a new owner.",
    "Every leaderboard needs a bottom. Thanks for your service.",
    "You call that a lap? My coffee cooled faster.",
  ];
  const BIG = [
    '🔥 BREAKING: {name} logs {amount}. Neighbors report a blur.',
    '🚨 {name} drops {amount}. Somebody check their odometer for tampering.',
    '📈 {name} puts up {amount}. The rest of the family is quietly panicking.',
    '🏆 {name} logs {amount}. Sources say they "just went for a little walk."',
  ];
  const MID = [
    '👟 {name} logs {amount}. Solid. Respectable. Unremarkable.',
    '🛣️ {name} adds {amount} to the odometer.',
    '✅ {name} clocks in with {amount}. Nobody is impressed, but nobody is worried either.',
    '🚗 {name} logs {amount} and keeps it between the lines.',
  ];
  const SMALL = [
    '📉 {name} logs {amount}. Sources confirm the walk to the fridge counted.',
    '🐌 {name} reports {amount}. The snail association has filed a complaint.',
    '🛋️ {name} logs {amount} from what appears to be a recliner.',
    '🔋 {name} logs {amount}. Running on low battery.',
  ];
  const PARKED = [
    "🕸️ {name}'s ride spotted under a tarp. Day {days}.",
    '🔎 Search party organized for {name}. Last seen {days} days ago.',
    "🧓 {name} hasn't logged in {days} days. Tires reportedly flat.",
  ];

  // ================= helpers =================
  const $ = (s) => document.querySelector(s);
  const z = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
  const daysAgo = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  const today = () => ymd(new Date());
  const addDays = (dateStr, n) => { const d = new Date(dateStr + 'T12:00'); d.setDate(d.getDate() + n); return ymd(d); };
  const diffDays = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  const uid = () => Math.random().toString(36).slice(2, 10);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = (s) => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  const pick = (arr, seed) => arr[hash(seed) % arr.length];
  const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  const loadJSON = (k, fallback) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } };
  const saveJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };

  // ================= mode =================
  const CFG = window.ODO_CONFIG || {};
  const ONLINE = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  const sb = ONLINE && window.supabase ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey) : null;
  let GID = null; // current group id (online)
  let UID = null; // signed-in device user id (online)
  if (ONLINE) document.body.classList.add('online');

  // ================= device-only state =================
  const settings = { remind: true, remindAt: '20:00', lastRemind: '', motion: 'auto', ...loadJSON(SETTINGS_KEY, {}) };
  const saveSettings = () => saveJSON(SETTINGS_KEY, settings);
  const seen = new Set(loadJSON(SEEN_KEY, []));
  const isSeen = (e) => e.seen || seen.has(e.id);
  const markSeen = (ids) => { ids.forEach((id) => seen.add(id)); saveJSON(SEEN_KEY, [...seen].slice(-500)); };

  // ================= demo (local) state =================
  const PROFILE_DEFAULTS = { paint: 'factory', topper: '', trail: 'smoke', horn: 'classic', plate: '', nick: '' };

  function seed(mode = 'steps') {
    const players = [
      { id: 'p1', name: 'You', vehicle: '🏎️', plate: 'ODO 1', trail: 'smoke' },
      { id: 'p2', name: 'Mom', vehicle: '🚐', trail: 'hearts', nick: 'Soccer Mom Supreme', plate: 'MOMVAN', paint: 'grape' },
      { id: 'p3', name: 'Dad', vehicle: '🛻', topper: '🧢', nick: 'Fridge Patrol', plate: 'DADBOD', horn: 'truck', trail: 'smoke' },
      { id: 'p4', name: 'Uncle Dave', vehicle: '🚜', topper: '🎩', nick: 'Missing Since Tuesday', plate: 'DAVE4X4', horn: 'train' },
      { id: 'p5', name: 'Grandma', vehicle: '🛵', topper: '🎀', trail: 'sparkle', nick: 'The Scooter Menace', plate: 'GRNDMA', horn: 'bell', paint: 'gold' },
      { id: 'p6', name: 'Sis', vehicle: '🚙', topper: '🐶', trail: 'notes', plate: 'SIS GO', horn: 'clown', paint: 'ocean' },
    ].map((p) => ({ ...PROFILE_DEFAULTS, ...p }));
    // index 0 = 6 days ago … index 6 = today; null = didn't log
    const table = {
      p1: [8200, 6400, 9100, 7300, 10400, 5900, null],
      p2: [9800, 11200, 8700, 12100, 9400, 10300, 4200],
      p3: [3100, 1800, 4200, 812, 2600, 3900, null],
      p4: [6200, 7400, 5100, null, null, null, null],
      p5: [12400, 14203, 11800, 13100, 15600, 12900, 6100],
      p6: [7000, null, 9900, 8800, 6200, 11400, 2300],
    };
    const now = Date.now();
    const logs = [];
    for (const [pid, arr] of Object.entries(table)) {
      arr.forEach((v, i) => {
        if (v == null) return;
        const back = 6 - i;
        const d = daysAgo(back);
        const ts = back === 0 ? now - ((hash(pid) % 150) + 15) * 60000 : d.getTime() + ((hash(pid + i) % 10) - 4) * 3600000;
        const amount = mode === 'steps' ? v : Math.round((v / 1500) * 10) / 10;
        logs.push({ id: uid(), playerId: pid, date: ymd(d), amount, ts });
      });
    }
    const start = ymd(daysAgo(4));
    return {
      challenge: { name: mode === 'steps' ? 'Family Step Showdown' : 'Run Club Mileage War', mode, start, end: addDays(start, WEEK - 1) },
      me: 'p1',
      players,
      logs,
      honks: [
        { id: uid(), from: 'p2', to: 'p1', ts: now - 2 * 3600000 },
        { id: uid(), from: 'p5', to: 'p1', ts: now - 40 * 60000 },
      ],
      passes: [{ id: uid(), by: 'p5', passed: 'p2', ts: daysAgo(3).getTime() + 3 * 3600000 }],
      roasts: [
        { id: uid(), from: 'p3', to: 'p1', text: 'Big talk for someone parked in 3rd place.', ts: now - 25 * 60000 },
        { id: uid(), from: 'p2', to: 'p3', text: 'Honey, the fridge is not a destination.', ts: daysAgo(1).getTime() + 2 * 3600000, seen: true },
      ],
      lines: [
        { id: uid(), by: 'p2', kind: 'small', text: '{name} logged {amount}. I carried you for 9 months and this is the thanks I get.' },
        { id: uid(), by: 'p5', kind: 'parked', text: "{name} hasn't moved in {days} days. Even my scooter is embarrassed." },
      ],
    };
  }
  function loadLocal() {
    const s = loadJSON(LOCAL_KEY, null) || seed();
    s.honks ||= []; s.passes ||= []; s.roasts ||= []; s.lines ||= [];
    s.players = s.players.map((p) => ({ ...PROFILE_DEFAULTS, ...p }));
    if (s.settings) { // older demo kept settings inside; move them to the device settings
      Object.assign(settings, { remind: s.settings.remind ?? settings.remind, remindAt: s.settings.remindAt || settings.remindAt, motion: s.settings.motion || settings.motion });
      saveSettings();
      delete s.settings;
    }
    // challenges are one week now
    if (diffDays(s.challenge.start, s.challenge.end) !== WEEK - 1) s.challenge.end = addDays(s.challenge.start, WEEK - 1);
    if (today() > s.challenge.end) { s.challenge.start = today(); s.challenge.end = addDays(today(), WEEK - 1); }
    return s;
  }
  const saveLocal = () => saveJSON(LOCAL_KEY, S);

  let S = null;

  // ================= derived =================
  const isMiles = () => S.challenge.mode === 'miles';
  const unit = () => (isMiles() ? 'miles' : 'steps');
  const fmtNum = (n) => (isMiles()
    ? (Math.round(n * 10) / 10).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    : Math.round(n).toLocaleString());
  const fmt = (n) => `${fmtNum(n)} ${isMiles() ? 'mi' : 'steps'}`;
  const player = (id) => S.players.find((p) => p.id === id);
  const me = () => player(S.me);
  const nameOf = (id) => (id === S.me ? 'You' : (player(id)?.name ?? 'Someone'));
  const objName = (id) => (id === S.me ? 'you' : nameOf(id));
  const inChallenge = (l) => l.date >= S.challenge.start && l.date <= S.challenge.end;
  // Warm-up lobby: the race exists but day 1 hasn't arrived. People can join and honk; steps don't count yet.
  const isLobby = () => today() < S.challenge.start;
  const daysUntilStart = () => diffDays(today(), S.challenge.start);
  const dayName = (d) => new Date(d + 'T12:00').toLocaleDateString([], { weekday: 'long' });
  const startPhrase = () => (daysUntilStart() === 1 ? 'tomorrow' : daysUntilStart() < 7 ? dayName(S.challenge.start) : shortDate(S.challenge.start));
  const logsOf = (pid) => S.logs.filter((l) => l.playerId === pid && inChallenge(l));
  const amountOn = (pid, date) => S.logs.find((l) => l.playerId === pid && l.date === date)?.amount || 0;
  const loggedToday = (pid) => S.logs.some((l) => l.playerId === pid && l.date === today());
  // ✓ = every day logged this week came straight from the phone's Health app.
  const SYNC_MARK = ' <span class="chk" title="Synced from the phone">✓</span>';
  const fullySynced = (pid) => { const ls = logsOf(pid); return ls.length > 0 && ls.every((l) => l.synced); };

  function totals() {
    const t = Object.fromEntries(S.players.map((p) => [p.id, 0]));
    for (const l of S.logs) if (inChallenge(l) && l.playerId in t) t[l.playerId] += l.amount;
    return t;
  }
  function standings() {
    const t = totals();
    return S.players.map((p) => ({ ...p, total: t[p.id] })).sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  }
  function daysSinceLog(pid) {
    const dates = S.logs.filter((l) => l.playerId === pid).map((l) => l.date).sort();
    if (!dates.length) return Infinity;
    return diffDays(dates[dates.length - 1], today());
  }
  // Days without logging, but never counting days before the race started or before they joined.
  function idleDays(p) {
    const since = daysSinceLog(p.id);
    if (since !== Infinity) return since;
    const joined = p.joined_at ? ymd(new Date(p.joined_at)) : S.challenge.start;
    const from = joined > S.challenge.start ? joined : S.challenge.start;
    return diffDays(from, today()) >= 2 ? Infinity : 0;
  }
  function streak(pid) {
    const dates = new Set(S.logs.filter((l) => l.playerId === pid).map((l) => l.date));
    let n = 0;
    let back = dates.has(today()) ? 0 : 1;
    while (dates.has(ymd(daysAgo(back)))) { n++; back++; }
    return n;
  }

  // ================= headlines =================
  function fillTemplate(tpl, vars) {
    return esc(tpl)
      .replaceAll('{name}', `<b>${esc(vars.name ?? '')}</b>`)
      .replaceAll('{amount}', `<b>${esc(vars.amount ?? '')}</b>`)
      .replaceAll('{days}', esc(vars.days ?? ''));
  }
  function poolFor(kind) {
    const builtin = { big: BIG, mid: MID, small: SMALL, parked: PARKED }[kind].map((t) => ({ t }));
    const custom = S.lines.filter((l) => l.kind === kind).map((l) => ({ t: l.text, by: l.by }));
    return builtin.concat(custom, custom); // custom lines get double weight
  }
  function headline(kind, seedKey, vars) {
    const choice = pick(poolFor(kind), seedKey);
    const by = choice.by ? ` <span class="by">✍️ ${esc(nameOf(choice.by))}</span>` : '';
    return fillTemplate(choice.t, vars) + by;
  }
  function logHeadline(l) {
    const big = isMiles() ? 8 : 12000;
    const small = isMiles() ? 2 : 2500;
    const kind = l.amount >= big ? 'big' : l.amount < small ? 'small' : 'mid';
    // News is written in third person, so it uses the real name even for you ("Sam logs…", not "You logs…").
    const name = player(l.playerId)?.name ?? 'Someone';
    return headline(kind, l.id, { name, amount: fmt(l.amount) }) + (l.synced ? SYNC_MARK : '');
  }
  function timeAgo(ts) {
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return 'just now';
    if (m < 60) return `${m}m ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.round(h / 24);
    return d === 1 ? 'yesterday' : `${d}d ago`;
  }
  function feedItems() {
    const items = [];
    if (isLobby()) {
      // Warm-up: the starting grid fills up.
      for (const p of S.players) {
        const ts = p.joined_at ? Date.parse(p.joined_at) : 0;
        items.push({ ts, html: `🏁 <b>${esc(p.name)}</b> pulled onto the starting grid in a ${esc(p.vehicle)}.` });
      }
      items.push({ pinned: true, ts: Infinity, html: `⏳ The race starts <b>${esc(startPhrase())}</b>. Steps count from day 1. Honking counts now.` });
    }
    for (const p of S.players) {
      if (isLobby()) break;
      const since = idleDays(p);
      if (since >= 2) {
        items.push({
          pinned: true, ts: Infinity,
          html: since === Infinity
            ? (p.id === S.me ? `🕸️ <b>You</b> haven't left the garage. At all.` : `🕸️ <b>${esc(p.name)}</b> has not left the garage. At all.`)
            : headline('parked', p.id + since, { name: p.name, days: since }),
        });
      }
    }
    for (const l of S.logs) if (inChallenge(l)) items.push({ ts: l.ts, html: logHeadline(l) });
    for (const h of S.honks) items.push({ ts: h.ts, html: `📯 <b>${esc(nameOf(h.from))}</b> honked at <b>${esc(objName(h.to))}</b>.${h.to === S.me ? ' Rude.' : ''}` });
    for (const p of S.passes) items.push({ ts: p.ts, html: `🏎️💨 <b>${esc(nameOf(p.by))}</b> just passed <b>${esc(objName(p.passed))}</b>!` });
    for (const r of S.roasts) items.push({ ts: r.ts, roast: true, html: `🎤 <b>${esc(nameOf(r.from))}</b> roasted <b>${esc(objName(r.to))}</b>: <q>${esc(r.text)}</q>` });
    items.sort((a, b) => b.ts - a.ts);
    return items;
  }

  // ================= car rendering =================
  function particles(cls, content, n) {
    return `<span class="fx ${cls}">${Array.from({ length: n }, (_, i) =>
      `<i style="--i:${i};--y:${(hash(cls + i) % 13) - 6}px">${content}</i>`).join('')}</span>`;
  }
  function carInner(p, opts = {}) {
    const fx = [];
    if (opts.leader && !opts.parked) fx.push(particles('flames', '', 14), '<span class="fx heat"></span>');
    else if (opts.lemon) fx.push(particles('blacksmoke', '💨', 3));
    else if (!opts.parked && TRAIL_E[p.trail]) fx.push(particles('trail', TRAIL_E[p.trail], 4));
    const body = `<span class="body"><span class="v" style="--paint:${PAINT_F[p.paint] || 'none'}">${esc(p.vehicle)}</span></span>`;
    const topper = p.topper ? `<span class="fx topper">${esc(p.topper)}</span>` : '';
    const crown = opts.leader ? `<span class="fx crown${p.topper ? ' high' : ''}">👑</span>` : '';
    const zzz = opts.parked ? '<span class="fx zzz">z</span>' : '';
    const web = opts.tarp ? '<span class="fx web">🕸️</span>' : '';
    return fx.join('') + body + topper + crown + zzz + web;
  }
  function laneHtml(p, opts, pct, spd) {
    const sc = SCENES[hash(p.id) % SCENES.length];
    const strip = sc.items.map((e) => `<span>${e}</span>`).join('');
    return `<div class="lane${opts.parked ? '' : ' moving'}" style="--spd:${spd}s">
      <div class="roadside" style="background:${sc.bg}"><div class="scenery">${strip}${strip}</div></div>
      <div class="road"></div>
      <div class="car" style="left:${pct}%">${carInner(p, opts)}</div>
    </div>`;
  }

  // ================= render =================
  const ordinal = (n) => n + (['th', 'st', 'nd', 'rd'][((n % 100) - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
  const shortDate = (d) => new Date(d + 'T12:00').toLocaleDateString([], { month: 'short', day: 'numeric' });

  function renderHeader() {
    $('#chName').textContent = S.challenge.name;
    $('#logBtn').classList.toggle('lobby', isLobby());
    $('#logBtn').innerHTML = isLobby() ? `🏁 Race starts ${esc(startPhrase())}` : `＋ Log my <span id="fabUnit">${unit()}</span>`;
    if (isLobby()) {
      const n = daysUntilStart();
      $('#chDays').textContent = `🏁 Warm-up · starts ${shortDate(S.challenge.start)} · ${n === 1 ? 'tomorrow' : `in ${n} days`}`;
      return;
    }
    const total = diffDays(S.challenge.start, S.challenge.end) + 1;
    const day = Math.min(total, Math.max(1, diffDays(S.challenge.start, today()) + 1));
    const left = total - day;
    $('#chDays').textContent = `Week of ${shortDate(S.challenge.start)} · Day ${day} of ${total} · ${left === 0 ? 'final day!' : `${left} day${left === 1 ? '' : 's'} left`}`;
  }

  function renderTicker(items) {
    const html = items.slice(0, 10).map((it) => `<span class="tick">${it.html.replace(/<span class="by">.*?<\/span>/, '')}</span>`).join('<span class="dot">◆</span>');
    const el = $('#ticker');
    if (!html) { el.innerHTML = '<span class="tick">🏁 The race is on. First one to log gets the headline.</span>'; return; }
    el.innerHTML = `<div class="ticker-half">${html}<span class="dot">◆</span></div><div class="ticker-half">${html}<span class="dot">◆</span></div>`;
    el.style.setProperty('--dur', `${Math.max(20, (el.textContent.length / 2) * 0.16)}s`);
  }

  function renderOdometer() {
    const el = $('#odo');
    const t = totals()[S.me] || 0;
    const len = isMiles() ? 6 : 7;
    const n = isMiles() ? Math.round(t * 10) : Math.round(t);
    const digits = String(Math.min(n, 10 ** len - 1)).padStart(len, '0');
    if (el.dataset.mode !== S.challenge.mode) {
      el.dataset.mode = S.challenge.mode;
      el.innerHTML = Array.from({ length: len }, (_, i) =>
        `<div class="wheel${isMiles() && i === len - 1 ? ' tenths' : ''}"><div class="strip">${
          Array.from({ length: 10 }, (_, d) => `<div>${d}</div>`).join('')}</div></div>`).join('');
      void el.offsetHeight;
    }
    el.setAttribute('aria-label', `${fmt(t)} this week`);
    [...el.children].forEach((w, i) => { w.firstChild.style.transform = `translateY(-${Number(digits[i]) * 10}%)`; });
    const st = standings();
    const rank = st.findIndex((p) => p.id === S.me) + 1;
    $('#odoUnit').textContent = isMiles() ? 'miles (red = tenths)' : 'steps';
    $('#odoRank').textContent = isLobby() ? 'warming up 🏁' : `${ordinal(rank)} of ${st.length}`;
  }

  const lastPct = {};
  function raceOpts(p, i, st) {
    const since = idleDays(p);
    if (isLobby()) return { leader: false, lemon: false, parked: false, tarp: false, since }; // everyone idles on the grid
    return {
      leader: i === 0 && p.total > 0,
      lemon: st.length >= 3 && i === st.length - 1,
      parked: !loggedToday(p.id),
      tarp: since >= 3,
      since,
    };
  }
  function renderRace() {
    const st = standings();
    const max = Math.max(...st.map((p) => p.total), 1);
    const td = today();
    const maxToday = Math.max(...st.map((p) => amountOn(p.id, td)), 1);
    const lobby = isLobby();
    const html = st.map((p, i) => {
      const o = raceOpts(p, i, st);
      const pct = lobby ? 7 : 7 + (p.total / max) * 79;
      const spd = lobby ? '1.60' : (0.95 - 0.65 * (amountOn(p.id, td) / maxToday)).toFixed(2); // faster road = more logged today
      const isMe = p.id === S.me;
      const parkedLabel = o.tarp ? `🕸️ tarp · ${o.since === Infinity ? 'never logged' : `${o.since}d`}` : '💤 parked';
      const tags = [
        p.plate ? `<span class="plate">${esc(p.plate)}</span>` : '',
        isMe ? '<span class="tag you">YOU</span>' : '',
        o.lemon ? '<span class="tag lemon">🍋 LEMON</span>' : '',
        o.parked ? `<span class="tag parked">${parkedLabel}</span>` : '',
      ].join('');
      return `<div class="lane-wrap${isMe ? ' me' : ''}${o.leader ? ' leader' : ''}${o.parked ? ' parked' : ''}${lobby ? ' grid' : ''}" data-id="${esc(p.id)}" data-pct="${pct}" role="button" tabindex="0" aria-label="${esc(p.name)} details">
        <div class="lane-head">
          <span class="rank">${i + 1}</span>
          <span class="who"><span class="pname">${esc(p.name)}</span>${tags}${p.nick ? `<span class="nick">“${esc(p.nick)}”</span>` : ''}</span>
          <span class="ptotal">${lobby ? '<span class="muted small">on the grid</span>' : fmtNum(p.total) + (fullySynced(p.id) ? SYNC_MARK : '')}</span>
          ${isMe ? '' : `<button class="honk" data-honk="${esc(p.id)}" aria-label="Honk at ${esc(p.name)}">📯</button>`}
        </div>
        ${laneHtml(p, o, lastPct[p.id] ?? 3, spd)}
      </div>`;
    }).join('');
    const race = $('#race');
    race.innerHTML = html + (S.players.length < 2 && ONLINE
      ? '<button type="button" class="ghost invite-nudge" id="nudgeInvite">📨 It\'s lonely out here. Invite the family!</button>' : '');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      race.querySelectorAll('.lane-wrap').forEach((w) => {
        const pct = Number(w.dataset.pct);
        w.querySelector('.car').style.left = `${pct}%`;
        lastPct[w.dataset.id] = pct;
      });
    }));
  }

  function renderFeed(items) {
    $('#feed').innerHTML = items.length
      ? items.slice(0, 30).map((it) =>
        `<li class="${it.pinned ? 'pinned' : ''}${it.roast ? ' roast' : ''}"><span>${it.html}</span>${it.pinned ? '' : `<span class="when">${timeAgo(it.ts)}</span>`}</li>`).join('')
      : '<li class="muted">No news yet. Log some steps and make headlines.</li>';
  }

  function remindTimePassed() {
    const [h, m] = settings.remindAt.split(':').map(Number);
    const now = new Date();
    return now.getHours() * 60 + now.getMinutes() >= h * 60 + m;
  }
  const fmtTime = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); const d = new Date(); d.setHours(h, m, 0, 0); return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };

  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; if (S) renderBanners(); });

  function renderBanners() {
    const out = [];
    if (ONLINE && !isStandalone && !loadJSON(A2HS_KEY, false)) {
      if (isIOS) out.push('<div class="banner tip"><span class="big">📲</span><span><b>Put ODO on your home screen</b><br>Tap the Share button ⬆️, then “Add to Home Screen”.</span><button data-banner="a2hs">Got it</button></div>');
      else if (installPrompt) out.push('<div class="banner tip"><span class="big">📲</span><span><b>Install ODO</b><br>Get it on your home screen like a real app.</span><button data-banner="install">Install</button></div>');
    }
    if (settings.remind && !isLobby() && remindTimePassed() && !loggedToday(S.me)) {
      out.push(`<div class="banner night"><span class="big">🌙</span><span><b>It's past ${esc(fmtTime(settings.remindAt))}.</b><br>Your ${esc(me()?.vehicle || '🚗')} is still parked. Log today's ${unit()}!</span><button data-banner="log">Log now</button></div>`);
    }
    const honks = S.honks.filter((h) => h.to === S.me && !isSeen(h));
    if (honks.length) {
      const names = [...new Set(honks.map((h) => nameOf(h.from)))];
      const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
      out.push(`<div class="banner honk-b"><span class="big">📯</span><span><b>HONK HONK!</b><br>${esc(list)} honked at you.</span><button data-banner="honk">OK, I'm going</button></div>`);
    }
    for (const r of S.roasts.filter((x) => x.to === S.me && !isSeen(x)).slice(-3)) {
      out.push(`<div class="banner roast-b"><span class="big">🎤</span><span><b>${esc(nameOf(r.from))} roasted you:</b><br><q>${esc(r.text)}</q></span>
        <span class="btns"><button data-banner="roastback" data-rid="${esc(r.id)}">Roast back</button><button class="soft" data-banner="roastok" data-rid="${esc(r.id)}">Fair.</button></span></div>`);
    }
    $('#banners').innerHTML = out.join('');
  }

  const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
  function applyMotion() {
    const m = settings.motion;
    document.documentElement.classList.toggle('calm', m === 'calm' || (m === 'auto' && reducedMQ.matches));
  }

  function render() {
    if (!S) return;
    applyMotion();
    const items = feedItems();
    renderHeader();
    renderTicker(items);
    renderBanners();
    renderOdometer();
    renderRace();
    renderFeed(items);
  }

  // ================= sounds =================
  let audio;
  const ac = () => (audio = audio || new (window.AudioContext || window.webkitAudioContext)());
  function tone(f, start, dur, { type = 'sawtooth', vol = 0.12, to } = {}) {
    const a = ac();
    const t = a.currentTime + start;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.setValueAtTime(vol, t + Math.max(0.03, dur - 0.06));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function noise(start, dur, vol = 0.2, hp = 4000) {
    const a = ac();
    const t = a.currentTime + start;
    const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = hp;
    const g = a.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
  }
  function playHorn(kind = 'classic') {
    try {
      if (kind === 'truck') [110, 138, 165].forEach((f) => tone(f, 0, 0.9, { vol: 0.09 }));
      else if (kind === 'clown') { tone(500, 0, 0.14, { type: 'square', vol: 0.08, to: 1100 }); tone(450, 0.18, 0.14, { type: 'square', vol: 0.08, to: 1000 }); tone(600, 0.36, 0.22, { type: 'square', vol: 0.08, to: 1400 }); }
      else if (kind === 'bell') [0, 0.2].forEach((s) => { tone(2093, s, 0.5, { type: 'sine', vol: 0.15 }); tone(2637, s, 0.4, { type: 'sine', vol: 0.06 }); });
      else if (kind === 'train') [277, 349, 415].forEach((f) => { tone(f, 0, 0.5, { type: 'square', vol: 0.05 }); tone(f, 0.6, 1.0, { type: 'square', vol: 0.05 }); });
      else [0, 0.3].forEach((s) => [349, 440].forEach((f) => tone(f, s, 0.26)));
    } catch (e) { /* no audio */ }
    if (navigator.vibrate) navigator.vibrate([80, 60, 80]);
  }
  function playRimshot() {
    try {
      tone(190, 0, 0.12, { type: 'sine', vol: 0.3, to: 120 });
      tone(150, 0.17, 0.12, { type: 'sine', vol: 0.3, to: 90 });
      noise(0.36, 0.7, 0.25, 5000);
    } catch (e) { /* no audio */ }
  }

  // ================= effects =================
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }
  function burst(emojis) {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.45;
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('span');
      s.className = 'burst';
      s.textContent = emojis[i % emojis.length];
      const ang = Math.random() * Math.PI * 2;
      const dist = 90 + Math.random() * 140;
      s.style.left = `${cx}px`;
      s.style.top = `${cy}px`;
      s.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
      s.style.setProperty('--dy', `${Math.sin(ang) * dist}px`);
      s.style.setProperty('--rot', `${Math.random() * 360 - 180}deg`);
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1400);
    }
  }
  function flash(selector, cls) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function notify(title, body, tag = 'odo') {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const opts = { body, icon: 'icon-180.png', tag };
      if (navigator.serviceWorker?.controller) navigator.serviceWorker.ready.then((reg) => reg.showNotification(title, opts));
      else new Notification(title, opts);
    } catch (e) { /* ignore */ }
  }

  // ================= online data =================
  function friendlyError(err) {
    const msg = err?.message || String(err);
    if (/fetch|network|Failed to/i.test(msg)) return 'Can\'t reach ODO. Check your connection.';
    if (/anonymous/i.test(msg)) return 'Sign-in is switched off in the database (enable anonymous sign-ins).';
    return msg.replace(/^.*?:\s*/, '').slice(0, 120);
  }
  const must = (r) => { if (r.error) throw r.error; return r.data; };

  let knownEvents = null;
  async function refresh() {
    const gid = GID;
    const [g, chRaw, mems, logs, events, lines] = await Promise.all([
      sb.from('groups').select('id,name,mode,invite_code,created_by').eq('id', gid).single().then(must),
      sb.rpc('ensure_challenge', { p_group: gid, p_today: today() }).then(must),
      sb.from('members').select('*').eq('group_id', gid).order('joined_at').then(must),
      sb.from('logs').select('id,member_id,date,amount,updated_at,source').eq('group_id', gid).gte('date', ymd(daysAgo(60))).then(must),
      sb.from('events').select('*').eq('group_id', gid).order('created_at', { ascending: false }).limit(300).then(must),
      sb.from('roast_lines').select('*').eq('group_id', gid).then(must),
    ]);
    const ch = Array.isArray(chRaw) ? chRaw[0] : chRaw;
    const mine = mems.find((m) => m.user_id === UID);
    if (!mine) throw new Error('You are not in this race anymore.');
    const ts = (s) => Date.parse(s);
    S = {
      challenge: { name: g.name, mode: g.mode, start: ch.start_date, end: ch.end_date, invite: g.invite_code, owner: g.created_by === UID },
      me: mine.id,
      players: mems.map((m) => ({ ...PROFILE_DEFAULTS, ...m, id: m.id })),
      logs: logs.map((l) => ({ id: l.id, playerId: l.member_id, date: l.date, amount: Number(l.amount), ts: ts(l.updated_at), synced: l.source === 'sync' })),
      honks: events.filter((e) => e.type === 'honk').map((e) => ({ id: e.id, from: e.from_member, to: e.to_member, ts: ts(e.created_at) })),
      roasts: events.filter((e) => e.type === 'roast').map((e) => ({ id: e.id, from: e.from_member, to: e.to_member, text: e.text || '', ts: ts(e.created_at) })),
      passes: events.filter((e) => e.type === 'pass').map((e) => ({ id: e.id, by: e.from_member, passed: e.to_member, ts: ts(e.created_at) })),
      lines: lines.map((l) => ({ id: l.id, by: l.member_id, kind: l.kind, text: l.text })),
    };
    // live effects for new honks/roasts aimed at me
    if (knownEvents) {
      const fresh = events.filter((e) => !knownEvents.has(e.id) && e.to_member === S.me && e.from_member !== S.me);
      for (const e of fresh) {
        const from = nameOf(e.from_member);
        if (e.type === 'honk') {
          playHorn(player(e.from_member)?.horn);
          setTimeout(() => flash(`.lane-wrap[data-id="${S.me}"]`, 'shake'), 100);
          if (document.hidden) notify(`📯 HONK! ${from} honked at you`, 'Get moving!', 'odo-honk');
        } else if (e.type === 'roast') {
          playRimshot();
          if (document.hidden) notify(`🎤 ${from} roasted you`, e.text || '', 'odo-roast');
        } else if (e.type === 'pass') {
          toast(`😱 ${from} just passed you!`);
        }
      }
    }
    knownEvents = new Set(events.map((e) => e.id));
  }

  let refreshTimer;
  function scheduleRefresh(delay = 350) {
    if (!ONLINE || !GID) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(async () => {
      try { await refresh(); render(); } catch (e) { console.error(e); }
    }, delay);
  }

  let channel;
  function subscribe() {
    if (channel) sb.removeChannel(channel);
    channel = sb.channel(`odo-${GID}`);
    for (const table of ['logs', 'events', 'members', 'roast_lines', 'challenges']) {
      channel.on('postgres_changes', { event: '*', schema: 'public', table, filter: `group_id=eq.${GID}` }, () => scheduleRefresh());
    }
    channel.subscribe();
  }

  // Save a change: demo mode saves locally; online mode sends it, then re-syncs.
  async function persist(remoteFn) {
    if (!ONLINE) { saveLocal(); return true; }
    try {
      await remoteFn();
      scheduleRefresh(150);
      return true;
    } catch (e) {
      console.error(e);
      toast(`⚠️ ${friendlyError(e)}`);
      scheduleRefresh(0);
      return false;
    }
  }
  const remote = {
    log: (date, amount) => sb.from('logs').upsert(
      { group_id: GID, member_id: S.me, date, amount, updated_at: new Date().toISOString() },
      { onConflict: 'member_id,date' },
    ).then(must),
    event: (type, to, text = null) => sb.from('events').insert({ group_id: GID, type, from_member: S.me, to_member: to, text }).then(must),
    addLine: (kind, text) => sb.from('roast_lines').insert({ group_id: GID, member_id: S.me, kind, text }).then(must),
    delLine: (id) => sb.from('roast_lines').delete().eq('id', id).then(must),
    updateMe: (fields) => sb.from('members').update(fields).eq('id', S.me).then(must),
  };

  // ================= sheets =================
  let logDay = 0;
  function openSheet(id) {
    document.querySelectorAll('.sheet').forEach((s) => { s.hidden = true; });
    $('#scrim').hidden = false;
    $(id).hidden = false;
    $(id).scrollTop = 0;
  }
  function closeSheets() {
    $('#scrim').hidden = true;
    document.querySelectorAll('.sheet').forEach((s) => { s.hidden = true; });
  }
  function syncLogSheet() {
    const date = ymd(daysAgo(logDay));
    const existing = S.logs.find((l) => l.playerId === S.me && l.date === date);
    $('#logTitle').textContent = `Log your ${unit()}`;
    $('#logUnit').textContent = !existing ? unit()
      : existing.synced ? `${unit()} · ${fmtNum(existing.amount)} synced from your phone ✓ (typing a number replaces it)`
        : `${unit()} · currently ${fmtNum(existing.amount)} (this replaces it)`;
    $('#logInput').value = existing ? existing.amount : '';
    $('#logInput').step = isMiles() ? '0.1' : '1';
    // One chip per day of this race so far (newest first), so late joiners can fill in missed days.
    const maxBack = Math.max(0, Math.min(6, diffDays(S.challenge.start, today())));
    $('#daySeg').innerHTML = Array.from({ length: maxBack + 1 }, (_, n) => {
      const d = ymd(daysAgo(n));
      const dt = new Date(d + 'T12:00');
      const label = n === 0 ? 'Today' : n === 1 ? 'Yest.' : `${dt.toLocaleDateString([], { weekday: 'short' })} ${dt.getDate()}`;
      const has = S.logs.some((l) => l.playerId === S.me && l.date === d);
      return `<button type="button" data-day="${n}" class="${n === logDay ? 'on' : ''}${has ? ' has' : ''}">${label}</button>`;
    }).join('');
    $('#daySeg').hidden = maxBack === 0;
    $('#logHint').textContent = maxBack > 0
      ? 'Missed a day? Pick it above and copy the total from your phone\'s health app.'
      : 'Check your phone\'s health app and punch in the day\'s total.';
  }
  function openLog() {
    if (isLobby()) { toast(`🏁 The race starts ${startPhrase()}. Steps count from day 1!`); return; }
    logDay = 0; syncLogSheet(); openSheet('#logSheet'); setTimeout(() => $('#logInput').focus(), 120);
  }

  function openPlayer(pid) {
    const st = standings();
    const i = st.findIndex((p) => p.id === pid);
    const p = st[i];
    if (!p) return;
    const o = raceOpts(p, i, st);
    const best = logsOf(pid).reduce((m, l) => Math.max(m, l.amount), 0);
    const honksIn = S.honks.filter((h) => h.to === pid).length;
    const roastsOut = S.roasts.filter((r) => r.from === pid).length;
    const isMe = pid === S.me;
    const week = logsOf(pid);
    const syncedDays = week.filter((l) => l.synced).length;
    $('#playerSheet').innerHTML = `
      <div class="card-hero">
        ${laneHtml(p, { ...o, parked: false, tarp: false }, 50, 0.45)}
        <div class="card-name">${esc(p.name)}${p.plate ? ` <span class="plate">${esc(p.plate)}</span>` : ''}</div>
        ${p.nick ? `<div class="nick big-nick">“${esc(p.nick)}”</div>` : ''}
        <div class="muted small">${ordinal(i + 1)} place · ${o.parked ? (o.tarp ? '🕸️ under a tarp' : '💤 parked today') : '🟢 on the road today'}</div>
        ${syncedDays ? `<div class="muted small"><span class="chk">✓</span> ${syncedDays} of ${week.length} day${week.length === 1 ? '' : 's'} synced from the phone</div>` : ''}
      </div>
      <div class="stats">
        <div><b>${fmtNum(p.total)}</b><span>this week</span></div>
        <div><b>${fmtNum(amountOn(pid, today()))}</b><span>today</span></div>
        <div><b>${fmtNum(best)}</b><span>best day</span></div>
        <div><b>${streak(pid)}🔥</b><span>day streak</span></div>
        <div><b>${honksIn}</b><span>honks taken</span></div>
        <div><b>${roastsOut}</b><span>roasts sent</span></div>
      </div>
      ${isMe
        ? '<button type="button" class="primary" id="cardGarage">🔧 Customize my ride</button>'
        : `<div class="row"><button type="button" class="primary" data-honk="${esc(pid)}">📯 Honk</button><button type="button" class="primary roast-btn" data-roast="${esc(pid)}">🎤 Roast</button></div>`}
      <button type="button" class="ghost" data-close>Close</button>`;
    openSheet('#playerSheet');
  }

  let ideas = [];
  function renderIdeas() {
    ideas = shuffle(ROAST_IDEAS).slice(0, 3);
    $('#roastIdeas').innerHTML = ideas.map((t, i) => `<button type="button" class="idea" data-idea="${i}">${esc(t)}</button>`).join('');
  }
  function openRoast(target) {
    const others = S.players.filter((p) => p.id !== S.me);
    if (!others.length) { toast('Nobody to roast yet. Invite the family first!'); return; }
    $('#roastTo').innerHTML = others.map((p) => `<option value="${esc(p.id)}"${p.id === target ? ' selected' : ''}>${esc(p.vehicle)} ${esc(p.name)}</option>`).join('');
    $('#roastText').value = '';
    renderIdeas();
    openSheet('#roastSheet');
  }

  function renderGarage() {
    const p = me();
    if (!p) return;
    $('#garagePreview').innerHTML = laneHtml(p, {}, 50, 0.45);
    if (document.activeElement !== $('#nameInput')) $('#nameInput').value = p.name;
    if (document.activeElement !== $('#nickInput')) $('#nickInput').value = p.nick;
    if (document.activeElement !== $('#plateInput')) $('#plateInput').value = p.plate;
    $('#vehiclePicker').innerHTML = VEHICLES.map((v) =>
      `<button type="button" data-set="vehicle" data-val="${v}" class="${v === p.vehicle ? 'on' : ''}" aria-label="Ride ${v}">${v}</button>`).join('');
    $('#paintPicker').innerHTML = PAINTS.map((c) =>
      `<button type="button" data-set="paint" data-val="${c.id}" class="${c.id === p.paint ? 'on' : ''}" aria-label="${c.name} paint" title="${c.name}"><span style="filter:${c.f}">${esc(p.vehicle)}</span></button>`).join('');
    $('#topperPicker').innerHTML = TOPPERS.map((t) =>
      `<button type="button" data-set="topper" data-val="${t}" class="${t === p.topper ? 'on' : ''}" aria-label="${t ? `Topper ${t}` : 'No topper'}">${t || '🚫'}</button>`).join('');
    $('#trailPicker').innerHTML = TRAILS.map((t) =>
      `<button type="button" data-set="trail" data-val="${t.id}" class="${t.id === p.trail ? 'on' : ''}" aria-label="${t.id} trail">${t.e || '🚫'}</button>`).join('');
    $('#hornSelect').innerHTML = Object.entries(HORNS).map(([k, v]) => `<option value="${k}"${k === p.horn ? ' selected' : ''}>${v}</option>`).join('');
  }
  function openGarage() { renderGarage(); openSheet('#garageSheet'); }

  const inviteUrl = () => `${location.origin}${location.pathname}?join=${encodeURIComponent(S.challenge.invite || '')}`;

  function renderSettings() {
    if (ONLINE) {
      $('#inviteCode').textContent = S.challenge.invite || '';
      $('#rejoinCode').textContent = fmtRejoin(SECRETS?.rejoin_code);
      $('#startGroup').hidden = !(S.challenge.owner && isLobby());
      $('#startDateInput').min = today();
      $('#startDateInput').max = addDays(today(), 14);
      if (document.activeElement !== $('#startDateInput')) $('#startDateInput').value = S.challenge.start;
      $('#syncStatus').innerHTML = isMiles()
        ? 'Automatic sync works in step races for now. In a miles race, log your runs by hand.'
        : SECRETS?.last_sync_at
          ? `<span class="chk">✓</span> Connected. Last sync from your phone: ${esc(timeAgo(Date.parse(SECRETS.last_sync_at)))}.`
          : 'Not connected yet. On iPhone, a free Apple Shortcut can send your steps to ODO automatically.';
      $('#racerList').innerHTML = S.players.map((p) =>
        `<li><span>${esc(p.vehicle)} <b>${esc(p.name)}</b>${p.id === S.me ? ' <span class="tag you">YOU</span>' : ''}</span></li>`).join('');
    } else {
      $('#meSelect').innerHTML = S.players.map((p) =>
        `<option value="${esc(p.id)}"${p.id === S.me ? ' selected' : ''}>${esc(p.vehicle)} ${esc(p.name)}</option>`).join('');
    }
    $('#motionSelect').value = settings.motion;
    $('#motionNote').textContent = reducedMQ.matches ? 'Your device asks apps to reduce motion, so "Follow my device" keeps ODO still.' : '';
    $('#remindOn').checked = settings.remind;
    $('#remindAt').value = settings.remindAt;
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    $('#allowAlerts').textContent = perm === 'granted' ? '🔔 Alerts on' : '🔔 Allow phone alerts';
    $('#allowAlerts').disabled = perm === 'granted' || perm === 'unsupported';
    $('#remindNote').textContent = isIOS && !isStandalone && ONLINE
      ? 'On iPhone, add ODO to your home screen first, then allow alerts. For a reminder that always fires, add it to your calendar.'
      : 'While ODO is open you get an alert at this time if you haven\'t logged, plus a banner when you open it later. For a reminder that always fires, add it to your calendar.';
    const kinds = { small: '📉', big: '🔥', parked: '🕸️' };
    $('#lineList').innerHTML = S.lines.length
      ? S.lines.map((l) => `<li><span>${kinds[l.kind]} ${esc(l.text)} <span class="by">✍️ ${esc(nameOf(l.by))}</span></span>${l.by === S.me ? `<button type="button" class="x" data-delline="${esc(l.id)}" aria-label="Delete line">✕</button>` : ''}</li>`).join('')
      : '<li class="muted">No custom lines yet. Be the first.</li>';
  }

  // ================= actions =================
  async function submitLog(e) {
    e.preventDefault();
    let amt = parseFloat($('#logInput').value);
    if (!(amt > 0)) { toast('Zero? Bold strategy.'); return; }
    amt = isMiles() ? Math.min(Math.round(amt * 10) / 10, 200) : Math.min(Math.round(amt), 150000);
    const date = ymd(daysAgo(logDay));
    if (date < S.challenge.start || date > S.challenge.end) { toast('That day isn\'t part of this week\'s race.'); return; }

    const before = standings().map((p) => p.id);
    const existing = S.logs.find((l) => l.playerId === S.me && l.date === date);
    if (existing) { existing.amount = amt; existing.ts = Date.now(); existing.id = uid(); existing.synced = false; } else S.logs.push({ id: uid(), playerId: S.me, date, amount: amt, ts: Date.now() });
    const after = standings().map((p) => p.id);
    const passed = before.slice(after.indexOf(S.me), before.indexOf(S.me)).filter((id) => id !== S.me);
    passed.forEach((id) => S.passes.push({ id: uid(), by: S.me, passed: id, ts: Date.now() + 1 }));

    closeSheets();
    render();
    burst(isMiles() ? ['🏃', '🔥', '✨', '👟'] : ['👟', '🎉', '✨', '🚶']);
    setTimeout(() => flash(`.lane-wrap[data-id="${S.me}"]`, 'vroom'), 50);
    toast(passed.length ? `🏎️💨 You just passed ${passed.map(nameOf).join(' and ')}!` : `Logged ${fmt(amt)}. The odometer rolls on.`);
    await persist(async () => {
      await remote.log(date, amt);
      for (const id of passed) await remote.event('pass', id);
    });
  }

  async function honk(toId) {
    playHorn(me()?.horn);
    S.honks.push({ id: uid(), from: S.me, to: toId, ts: Date.now(), seen: true });
    closeSheets();
    const items = feedItems();
    renderFeed(items);
    renderTicker(items);
    flash(`.lane-wrap[data-id="${toId}"]`, 'shake');
    toast(`📯 You honked at ${nameOf(toId)}`);
    await persist(() => remote.event('honk', toId));
  }

  async function submitRoast(e) {
    e.preventDefault();
    const text = $('#roastText').value.trim();
    const to = $('#roastTo').value;
    if (!text || !to) return;
    S.roasts.push({ id: uid(), from: S.me, to, text, ts: Date.now(), seen: true });
    closeSheets();
    playRimshot();
    render();
    burst(['🔥', '🎤', '😂', '💀']);
    toast(`🎤 Roast delivered to ${nameOf(to)}. Ba-dum-tss.`);
    await persist(() => remote.event('roast', to, text));
  }

  async function setMine(field, val) {
    const p = me();
    if (!p) return;
    if (field === 'name' && !val) { toast('You need a name!'); renderGarage(); return; }
    p[field] = val;
    renderGarage();
    render();
    await persist(() => remote.updateMe({ [field]: val }));
  }

  async function share(url) {
    const text = `Join my ODO race "${S.challenge.name}". Log your ${unit()}, honk at slackers, roast the leader. 🏁`;
    try {
      if (navigator.share) { await navigator.share({ title: 'ODO', text, url }); return; }
    } catch (e) { if (e.name === 'AbortError') return; }
    copy(url);
  }
  async function copyText(text, msg, label = 'Copy this:') {
    try { await navigator.clipboard.writeText(text); toast(msg); } catch (e) { prompt(label, text); }
  }
  const copy = (url) => copyText(url, '📋 Invite link copied. Paste it in the family chat!', 'Copy this invite link:');

  // ---------- reminders ----------
  function checkReminder() {
    if (!S || !settings.remind || isLobby() || loggedToday(S.me) || !remindTimePassed()) return;
    if (settings.lastRemind !== today()) {
      settings.lastRemind = today();
      saveSettings();
      notify('ODO: your car is still parked 💤', `Log today's ${unit()} before the day ends!`, 'odo-remind');
    }
    renderBanners();
  }
  function downloadCalendar() {
    const [h, m] = settings.remindAt.split(':');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const url = location.origin + location.pathname;
    const ics = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ODO//Reminder//EN', 'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:odo-${uid()}@odo`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${today().replaceAll('-', '')}T${h}${m}00`,
      'DURATION:PT5M',
      'RRULE:FREQ=DAILY',
      `SUMMARY:ODO: log your ${unit()} 👟`,
      `DESCRIPTION:Your car stays parked until you log. ${url}`,
      `URL:${url}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:Log your ${unit()} in ODO`, 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'odo-reminder.ics';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast('📅 Open the file to add a daily reminder to your calendar');
  }

  // ================= onboarding (online) =================
  let obVehicle = '🏎️';
  let obMode = 'steps';
  let obCode = '';
  // Start-day picker on "Start a race": quick buttons fill the date box; the date box can be anything up to 2 weeks out.
  function nextMonday() { const d = daysAgo(0); d.setDate(d.getDate() + (((8 - d.getDay()) % 7) || 7)); return ymd(d); }
  function setObStart(v) {
    const val = v === 'mon' ? nextMonday() : ymd(daysAgo(-Number(v)));
    const box = $('#obStartDate');
    box.min = today(); box.max = addDays(today(), 14); box.value = val;
    document.querySelectorAll('[data-obstart]').forEach((b) => b.classList.toggle('on', b.dataset.obstart === String(v)));
  }
  function showOnboard(panel) {
    document.body.classList.remove('loading');
    document.body.classList.add('onboarding');
    $('#onboard').hidden = false;
    $('#setup').hidden = true;
    if (panel === 'obStart' && !$('#obStartDate').value) setObStart(1);
    ['obWelcome', 'obHome', 'obRejoin', 'obStart', 'obJoin', 'obCode'].forEach((id) => { $('#' + id).hidden = id !== panel; });
    window.scrollTo(0, 0);
    document.querySelectorAll('.ob-rides').forEach((g) => {
      g.innerHTML = VEHICLES.slice(0, 12).map((v) => `<button type="button" data-obride="${v}" class="${v === obVehicle ? 'on' : ''}" aria-label="Ride ${v}">${v}</button>`).join('');
    });
    $('.ob-car').textContent = obVehicle;
  }
  async function showJoin(code) {
    try {
      const rows = must(await sb.rpc('group_preview', { p_code: code }));
      const g = rows?.[0];
      if (!g) { toast('That invite code doesn\'t match any race.'); showOnboard('obCode'); return; }
      obCode = code;
      if (await isMemberOf(g.id)) { clearJoinParam(); await enterGroup(g.id); return; }
      $('#obJoinTitle').textContent = `You're invited to "${g.name}"`;
      $('#obJoinSub').textContent = g.racers === 1 ? '1 racer is already on the road. Pick a ride and join them.' : `${g.racers} racers are already on the road. Pick a ride and join them.`;
      showOnboard('obJoin');
    } catch (e) { toast(`⚠️ ${friendlyError(e)}`); showOnboard('obCode'); }
  }
  async function isMemberOf(gid) {
    const rows = must(await sb.from('members').select('id').eq('group_id', gid).eq('user_id', UID));
    return rows.length > 0;
  }
  function clearJoinParam() {
    if (location.search.includes('join=')) history.replaceState(null, '', location.pathname);
  }
  // iPhone + Safari + not in a race yet: send them to the home screen first, carrying the invite code by hand.
  let pendingJoin = '';
  function showHomeGate(code) {
    pendingJoin = code || '';
    $('#obHomeCode').hidden = !pendingJoin;
    $('#obHomeCodeVal').textContent = pendingJoin;
    showOnboard('obHome');
  }

  // ---------- first-run setup + quick tour ----------
  let SECRETS = null; // { sync_token, rejoin_code, last_sync_at } for me in this race
  async function loadSecrets() {
    if (!ONLINE || !GID) return null;
    try { SECRETS = must(await sb.rpc('my_secrets', { p_group: GID }))?.[0] || null; } catch (e) { console.error(e); }
    return SECRETS;
  }
  const fmtRejoin = (c) => (c ? `${c.slice(0, 5)}-${c.slice(5)}` : '…');
  const TOUR = ['log', 'honk', 'garage', 'week'];
  const firstRunSteps = () => [ONLINE && !isMiles() && 'sync', ONLINE && SECRETS && 'rejoin', ...TOUR].filter(Boolean);

  let setupSteps = [];
  let setupAt = 0;
  let setupDoneMsg = '';
  function openSetup(keys, doneMsg = '') {
    setupSteps = keys;
    setupAt = 0;
    setupDoneMsg = doneMsg;
    closeSheets();
    document.body.classList.remove('loading');
    document.body.classList.add('onboarding');
    $('#onboard').hidden = true;
    $('#setup').hidden = false;
    renderSetup();
  }
  function closeSetup() {
    $('#setup').hidden = true;
    document.body.classList.remove('onboarding');
    if (GID) saveJSON(`odo-setup-${GID}`, true);
    render();
    if (setupDoneMsg) { burst(['🏁', '🎉', '🚗', '✨']); toast(setupDoneMsg); }
  }
  const tourCard = (emoji, title, body) => `<div class="setup-emoji">${emoji}</div><h3>${title}</h3><p class="muted">${body}</p>`;
  function setupCard(key) {
    const u = S ? unit() : 'steps';
    switch (key) {
      case 'sync': {
        if (!isIOS) {
          return tourCard('📲', /android/i.test(navigator.userAgent) ? 'Logging on Android' : 'Logging your steps',
            `Automatic step sync works on iPhone for now. On other phones, check your step count in Google Fit, Samsung Health or your watch app, then tap <b>＋ Log my ${u}</b> once a day. ODO reminds you in the evening if you forget.`);
        }
        const url = CFG.shortcutUrl;
        const ok = SECRETS?.last_sync_at
          ? `<div class="sync-ok">✅ Synced ${esc(timeAgo(Date.parse(SECRETS.last_sync_at)))}. You're all set!</div>` : '';
        return `<div class="setup-emoji">📲</div><h3>Let your iPhone log your steps</h3>
          <p class="muted">Your iPhone already counts your steps. A free Apple Shortcut sends them to ODO by itself, so you never have to type them. Synced days get a <span class="chk">✓</span>.</p>
          ${ok}
          <ol class="steps">
            <li><b>Copy your sync code.</b> It's private: it proves the steps are yours.
              <button type="button" class="ghost slim" data-setup="copysync">📋 Copy my sync code</button></li>
            <li><b>Add the ODO Sync shortcut.</b> ${url
              ? `Tap <b>Add Shortcut</b>, and paste your code when it asks.<a class="ghost slim btnlink" href="${esc(url)}" target="_blank" rel="noopener">⬇️ Get the shortcut</a>`
              : '<span class="muted">The shortcut link isn\'t ready yet. You can finish this later from ⚙️ Settings → Step sync.</span>'}</li>
            <li><b>Run it once.</b> Open the <b>Shortcuts</b> app, tap <b>ODO Sync</b>, and tap <b>Allow</b> so it can read your steps. Then come back here; you should see ✅ above.</li>
            <li><b>Make it automatic.</b> In Shortcuts, tap <b>Automation</b> → <b>+</b> → <b>Time of Day</b>. Pick <b>11:45 PM</b>, <b>Daily</b>, and <b>Run Immediately</b>, then choose <b>ODO Sync</b>. Add two more at <b>12 PM</b> and <b>6 PM</b> so the race moves during the day.</li>
          </ol>`;
      }
      case 'rejoin':
        return `<div class="setup-emoji">🔑</div><h3>Save your rejoin code</h3>
          <p class="muted">New phone? Cleared your browser? This code brings your racer back with all your ${u}.</p>
          <div class="code-box"><b>${esc(fmtRejoin(SECRETS?.rejoin_code))}</b>
            <button type="button" class="ghost slim" data-setup="copyrejoin">📋 Copy code</button></div>
          <p class="muted small">Screenshot it or save it in Notes. It's always in ⚙️ Settings too. Don't share it: it's your key.</p>`;
      case 'log':
        return tourCard('🏁', 'Log your day',
          `Tap <b>＋ Log my ${u}</b> at the bottom (or let your phone sync). Your car moves up the road, and the more you did today, the faster your road scrolls.`);
      case 'honk':
        return tourCard('📯', 'Honk and roast',
          'Tap 📯 next to anyone to honk at them. Their phone plays your horn. Tap 🎤 at the top to roast someone, and add your own headlines in ⚙️ Settings → Roast book.');
      case 'garage':
        return tourCard('🔧', 'Make it yours',
          'Tap your own car, then <b>Customize my ride</b>. Pick a ride, paint job, roof topper, exhaust trail, license plate, nickname and horn.');
      default:
        return tourCard('🍋', 'One week, one winner',
          'Each race runs 7 days, then a new one starts by itself. The leader gets flames and a crown. Last place gets the Lemon. Don\'t be the Lemon.');
    }
  }
  function renderSetup() {
    const last = setupAt === setupSteps.length - 1;
    const dots = setupSteps.length > 1
      ? `<div class="dots">${setupSteps.map((_, i) => `<span class="${i === setupAt ? 'on' : ''}"></span>`).join('')}</div>` : '';
    $('#setupPanel').innerHTML = `${setupCard(setupSteps[setupAt])}${dots}
      <button type="button" class="primary" data-setup="${last ? 'done' : 'next'}">${last ? (setupSteps.length > 1 ? 'Let\'s race 🏁' : 'Done') : 'Next'}</button>
      <div class="setup-nav">
        ${setupAt > 0 ? '<button type="button" class="linkish" data-setup="back">Back</button>' : '<span></span>'}
        ${last ? '' : '<button type="button" class="linkish" data-setup="done">Skip the rest</button>'}
      </div>`;
    window.scrollTo(0, 0);
  }
  // Coming back from the Shortcuts app: check whether the first sync landed.
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden || $('#setup').hidden || setupSteps[setupAt] !== 'sync') return;
    await loadSecrets();
    renderSetup();
  });

  async function enterGroup(gid) {
    GID = gid;
    try { localStorage.setItem(GROUP_KEY, gid); } catch (e) { /* ignore */ }
    knownEvents = null;
    SECRETS = null;
    await refresh();
    await loadSecrets();
    // anything sent to me before this device ever looked counts as unseen; that's fine
    $('#onboard').hidden = true;
    document.body.classList.remove('onboarding', 'loading');
    subscribe();
    render();
    startTimers();
  }

  // ================= wiring =================
  document.addEventListener('click', async (e) => {
    if (e.target.id === 'scrim') return closeSheets();
    const btn = e.target.closest('button');
    if (!btn) {
      const lane = e.target.closest('#race .lane-wrap');
      if (lane) openPlayer(lane.dataset.id);
      return;
    }
    const d = btn.dataset;
    if ('close' in d) return closeSheets();
    if (d.ob) return showOnboard({ start: 'obStart', code: 'obCode', welcome: 'obWelcome', rejoin: 'obRejoin' }[d.ob]);
    if (d.setup) {
      if (d.setup === 'next') { setupAt++; return renderSetup(); }
      if (d.setup === 'back') { setupAt--; return renderSetup(); }
      if (d.setup === 'done') return closeSetup();
      if (!SECRETS) await loadSecrets();
      if (!SECRETS) return toast('⚠️ Couldn\'t load your codes. Check your connection.');
      if (d.setup === 'copysync') return copyText(SECRETS.sync_token, '📋 Sync code copied. Paste it when the shortcut asks.', 'Copy your sync code:');
      if (d.setup === 'copyrejoin') return copyText(fmtRejoin(SECRETS.rejoin_code), '📋 Rejoin code copied. Keep it somewhere safe.', 'Copy your rejoin code:');
      return;
    }
    if (d.obride) {
      obVehicle = d.obride;
      document.querySelectorAll('[data-obride]').forEach((b) => b.classList.toggle('on', b.dataset.obride === obVehicle));
      $('.ob-car').textContent = obVehicle;
      return;
    }
    if (d.obstart) return setObStart(d.obstart);
    if (d.obmode) {
      obMode = d.obmode;
      document.querySelectorAll('[data-obmode]').forEach((b) => b.classList.toggle('on', b.dataset.obmode === obMode));
      const nameInput = $('#obRaceName');
      if (['Family Step Showdown', 'Run Club Mileage War'].includes(nameInput.value)) nameInput.value = obMode === 'miles' ? 'Run Club Mileage War' : 'Family Step Showdown';
      return;
    }
    switch (btn.id) {
      case 'logBtn': return openLog();
      case 'settingsBtn':
        renderSettings();
        openSheet('#settingsSheet');
        if (ONLINE) loadSecrets().then(() => { if (!$('#settingsSheet').hidden) renderSettings(); });
        return;
      case 'syncHelp': return openSetup(['sync']);
      case 'saveStart': {
        const v = $('#startDateInput').value;
        if (!v) return;
        const ok = await persist(() => sb.rpc('set_start_date', { p_group: GID, p_today: today(), p_start: v }).then(must));
        if (ok) { closeSheets(); toast(`🏁 Day 1 is now ${shortDate(v)}`); }
        return;
      }
      case 'showTour': return openSetup(TOUR);
      case 'copyHomeCode': return copyText(pendingJoin, '📋 Invite code copied', 'Copy your invite code:');
      case 'skipHome': return pendingJoin ? showJoin(pendingJoin) : showOnboard('obWelcome');
      case 'roastBtn': return openRoast();
      case 'openGarage': case 'cardGarage': return openGarage();
      case 'moreIdeas': return renderIdeas();
      case 'testHorn': return playHorn(me()?.horn);
      case 'calReminder': return downloadCalendar();
      case 'shareInvite': case 'nudgeInvite': return share(inviteUrl());
      case 'copyInvite': return copy(inviteUrl());
      case 'allowAlerts':
        if ('Notification' in window) {
          const r = await Notification.requestPermission();
          renderSettings();
          if (r === 'granted') { toast('🔔 Alerts on'); notify('ODO alerts are on 🏁', 'We will nag you lovingly.'); } else toast('Alerts blocked. You can change this in your browser settings.');
        }
        return;
      default:
    }
    if (d.honk) return honk(d.honk);
    if (d.roast) return openRoast(d.roast);
    if (d.day) { logDay = Number(d.day); return syncLogSheet(); }
    if (d.set) return setMine(d.set, d.val);
    if (d.idea) { $('#roastText').value = ideas[Number(d.idea)]; return; }
    if (d.delline) {
      S.lines = S.lines.filter((l) => l.id !== d.delline);
      renderSettings(); render();
      return persist(() => remote.delLine(d.delline));
    }
    if (d.banner) {
      if (d.banner === 'log') return openLog();
      if (d.banner === 'a2hs') { saveJSON(A2HS_KEY, true); return renderBanners(); }
      if (d.banner === 'install') {
        if (installPrompt) { installPrompt.prompt(); await installPrompt.userChoice.catch(() => {}); installPrompt = null; }
        saveJSON(A2HS_KEY, true);
        return renderBanners();
      }
      if (d.banner === 'honk') markSeen(S.honks.filter((h) => h.to === S.me).map((h) => h.id));
      if (d.banner === 'roastok' || d.banner === 'roastback') {
        const r = S.roasts.find((x) => x.id === d.rid);
        if (r) markSeen([r.id]);
        renderBanners();
        if (d.banner === 'roastback' && r) openRoast(r.from);
        return;
      }
      return renderBanners();
    }
    if (d.reset && !ONLINE) {
      if (!confirm('Wipe everything and load demo data?')) return;
      S = seed(d.reset);
      Object.keys(lastPct).forEach((k) => delete lastPct[k]);
      saveLocal(); closeSheets(); render();
      toast(d.reset === 'miles' ? 'Runner mode loaded 🏃' : 'Walker mode loaded 🚶');
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSheets();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('#race .lane-wrap')) { e.preventDefault(); openPlayer(e.target.dataset.id); }
  });

  $('#logForm').addEventListener('submit', submitLog);
  $('#roastForm').addEventListener('submit', submitRoast);
  $('#nameInput').addEventListener('change', (e) => setMine('name', e.target.value.trim().slice(0, 20)));
  $('#nickInput').addEventListener('change', (e) => setMine('nick', e.target.value.trim()));
  $('#plateInput').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9 ]/g, ''); });
  $('#plateInput').addEventListener('change', (e) => setMine('plate', e.target.value.trim()));
  $('#hornSelect').addEventListener('change', (e) => { setMine('horn', e.target.value); playHorn(e.target.value); });
  $('#meSelect').addEventListener('change', (e) => { S.me = e.target.value; saveLocal(); renderSettings(); render(); });
  $('#motionSelect').addEventListener('change', (e) => { settings.motion = e.target.value; saveSettings(); applyMotion(); });
  reducedMQ.addEventListener?.('change', applyMotion);
  $('#remindOn').addEventListener('change', (e) => { settings.remind = e.target.checked; settings.lastRemind = ''; saveSettings(); renderBanners(); });
  $('#remindAt').addEventListener('change', (e) => { if (e.target.value) { settings.remindAt = e.target.value; settings.lastRemind = ''; saveSettings(); renderBanners(); } });
  $('#addForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#addName').value.trim();
    if (!name) return;
    const used = new Set(S.players.map((p) => p.vehicle));
    const vehicle = VEHICLES.find((v) => !used.has(v)) || pick(VEHICLES, name);
    S.players.push({ ...PROFILE_DEFAULTS, id: uid(), name, vehicle });
    $('#addName').value = '';
    saveLocal(); renderSettings(); render();
    toast(`${name} joined the race in a ${vehicle}`);
  });
  $('#lineForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('#lineText').value.trim();
    if (!text) return;
    const kind = $('#lineKind').value;
    S.lines.push({ id: uid(), by: S.me, kind, text });
    $('#lineText').value = '';
    renderSettings(); render();
    toast('📖 Added to the roast book');
    await persist(() => remote.addLine(kind, text));
  });

  // onboarding forms
  $('#obStart').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.submitter;
    if (btn) btn.disabled = true;
    try {
      const gid = must(await sb.rpc('create_group', {
        p_name: $('#obRaceName').value.trim() || 'Family Step Showdown',
        p_mode: obMode,
        p_member_name: $('#obName1').value.trim().slice(0, 20),
        p_vehicle: obVehicle,
        p_today: today(),
        p_start: $('#obStartDate').value || today(),
      }));
      await enterGroup(gid);
      openSetup(firstRunSteps(), isLobby()
        ? `🏁 Race created! Day 1 is ${shortDate(S.challenge.start)}. Invite the family from ⚙️ Settings.`
        : '🏁 Race started! Now invite the family from ⚙️ Settings.');
    } catch (err) { toast(`⚠️ ${friendlyError(err)}`); } finally { if (btn) btn.disabled = false; }
  });
  $('#obJoin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.submitter;
    if (btn) btn.disabled = true;
    try {
      const gid = must(await sb.rpc('join_group', { p_code: obCode, p_name: $('#obName2').value.trim().slice(0, 20), p_vehicle: obVehicle }));
      clearJoinParam();
      await enterGroup(gid);
      openSetup(firstRunSteps(), '🏁 You\'re in! Log your first day to get on the board.');
    } catch (err) { toast(`⚠️ ${friendlyError(err)}`); } finally { if (btn) btn.disabled = false; }
  });
  $('#obRejoin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = e.submitter;
    if (btn) btn.disabled = true;
    try {
      const gid = must(await sb.rpc('rejoin', { p_code: $('#obRejoinInput').value }));
      clearJoinParam();
      saveJSON(`odo-setup-${gid}`, true);
      await enterGroup(gid);
      burst(['👋', '🎉', '🚗', '✨']);
      toast(`👋 Welcome back, ${me()?.name || 'racer'}!`);
    } catch (err) { toast(`⚠️ ${friendlyError(err)}`); } finally { if (btn) btn.disabled = false; }
  });
  $('#obRejoinInput').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''); });
  $('#obCode').addEventListener('submit', (e) => {
    e.preventDefault();
    const code = $('#obCodeInput').value.trim().toUpperCase();
    if (code) showJoin(code);
  });
  $('#obStartDate').addEventListener('change', () => document.querySelectorAll('[data-obstart]').forEach((b) => b.classList.remove('on')));
  $('#obCodeInput').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); });

  // ================= boot =================
  let timersStarted = false;
  function startTimers() {
    if (timersStarted) return;
    timersStarted = true;
    checkReminder();
    setInterval(checkReminder, 30000);
    setInterval(() => { if (S) renderFeed(feedItems()); }, 60000);
    if (ONLINE) {
      setInterval(() => scheduleRefresh(0), 90000); // safety net if live updates drop
      document.addEventListener('visibilitychange', () => { if (!document.hidden) scheduleRefresh(0); });
    }
  }

  async function boot() {
    applyMotion();
    if (!ONLINE) {
      S = loadLocal();
      saveLocal();
      document.body.classList.remove('loading');
      render();
      startTimers();
      return;
    }
    if (!sb) { $('#loader').innerHTML = '<div class="brand big-brand">ODO</div><div>Couldn\'t load. Check your connection and refresh.</div>'; return; }
    try {
      let { data: { session } } = await sb.auth.getSession();
      if (!session) {
        const r = await sb.auth.signInAnonymously();
        if (r.error) throw r.error;
        session = r.data.session;
      }
      UID = session.user.id;
      const joinCode = (new URLSearchParams(location.search).get('join') || '').trim().toUpperCase();
      const mine = must(await sb.from('members').select('group_id').eq('user_id', UID));
      if (!mine.length && isIOS && !isStandalone) return showHomeGate(joinCode);
      if (joinCode) return showJoin(joinCode);
      if (!mine.length) return showOnboard('obWelcome');
      const saved = localStorage.getItem(GROUP_KEY);
      const gid = mine.some((m) => m.group_id === saved) ? saved : mine[0].group_id;
      await enterGroup(gid);
    } catch (e) {
      console.error(e);
      $('#loader').innerHTML = `<div class="brand big-brand">ODO</div><div>⚠️ ${esc(friendlyError(e))}</div><button class="primary slim" onclick="location.reload()">Try again</button>`;
    }
  }
  boot();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
