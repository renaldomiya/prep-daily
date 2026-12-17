/* Prep Daily: interview trivia of the day.
 * Plain JS, no build step. Cards live in cards.json (and optional personal cards
 * imported on the device). Progress lives in localStorage under STORE_KEY.
 */
(() => {
  'use strict';

  const STORE_KEY = 'prepdaily.v1';
  const APP_VERSION = '1.2.0';

  // ---------- Reference data ----------
  const CATS = {
    mechanics:   { name: 'Mechanics fundamentals', short: 'Mechanics', color: '#7dd3fc' },
    dfm:         { name: 'DFM',                     short: 'DFM',       color: '#fca5a5' },
    gdt:         { name: 'GD&T & tolerance stacks', short: 'GD&T',      color: '#fde68a' },
    materials:   { name: 'Materials selection',     short: 'Materials', color: '#bef264' },
    mechanisms:  { name: 'Mechanisms',              short: 'Mechanisms',color: '#f9a8d4' },
    robotics:    { name: 'Robotics hardware',       short: 'Robotics',  color: '#a5b4fc' },
    consumer:    { name: 'Consumer product design', short: 'Consumer',  color: '#fdba74' },
    estimation:  { name: 'Estimation & first principles', short: 'Estimation', color: '#5eead4' },
    behavioural: { name: 'Behavioural (STAR)',      short: 'Behavioural', color: '#d8b4fe' },
    deepdive:    { name: 'Project deep-dives',      short: 'Deep-dive', color: '#c4b5fd' },
    puzzles:     { name: 'Intuition puzzles',       short: 'Puzzle',    color: '#fcd34d' },
  };
  const COMPANIES = {
    tesla:  { name: 'Tesla',  emoji: '⚡' },
    bonsai: { name: 'Bonsai', emoji: '🌳' },
    zipline:{ name: 'Zipline',emoji: '🛩️' },
    meta:   { name: 'Meta',   emoji: '🥽' },
  };
  const SLOT_LABEL = {
    tech: 'Technical', story: 'Behavioural / deep-dive', company: 'Company card',
    fermi: 'Estimation', boss: 'Boss card', puzzle: 'Intuition puzzle', gen: 'Quick puzzle',
  };
  // Today's mix, in play order. The boss card comes last as the finale.
  // 'puzzle' = hand-written intuition puzzle, 'gen' = generated duel/quick puzzle (fresh setup every time).
  const DAILY_SLOTS = ['puzzle', 'gen', 'tech', 'puzzle', 'story', 'gen', 'fermi', 'puzzle', 'company', 'boss'];
  const NEW_DECK_PER_DAY = 15; // cap on brand-new deck cards per day in Keep going mode
  // Company slot rotation, weighted toward the referrals (Tesla #1, Bonsai #2).
  const COMPANY_ROTATION = ['tesla', 'bonsai', 'tesla', 'zipline', 'bonsai', 'tesla', 'meta', 'bonsai'];
  const PRIORITY_WEIGHT = { tesla: 3, bonsai: 2.5, zipline: 1.5, meta: 1.2 };
  const XP_FOR = { 1: 2, 2: 6, 3: 10, 4: 12 };
  const MAX_IVL = 30; // important cards keep coming back at least monthly

  // ---------- State ----------
  let cards = [];          // merged deck
  let byId = new Map();
  let state = loadState();
  let session = null;      // active study session
  let tab = 'today';
  let timerHandle = null;
  let drillSel = { cats: new Set(), cos: new Set(), sketch: false, boss: false };
  let learnView = null;    // null = topic list, 'cheat' = cheat sheet, or a topic id
  let cheatQ = '';

  function defaultState() {
    return {
      v: 1,
      srs: {},
      xp: 0,
      streak: { count: 0, best: 0, lastDay: null },
      log: [],
      days: {},
      personal: [],
      settings: { timer: 90, theme: 'auto', priority: 'tesla' },
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const s = JSON.parse(raw);
      const d = defaultState();
      return { ...d, ...s, settings: { ...d.settings, ...(s.settings || {}) }, streak: { ...d.streak, ...(s.streak || {}) } };
    } catch (e) {
      console.warn('State unreadable, starting fresh', e);
      return defaultState();
    }
  }
  function save() {
    // Keep the log bounded (about a year of daily use).
    if (state.log.length > 6000) state.log = state.log.slice(-6000);
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }

  // ---------- Dates ----------
  function dayNum(d = new Date()) {
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  }
  const today = () => dayNum();
  function dayName(n) {
    const d = new Date(n * 86400000);
    return d.toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' });
  }

  // ---------- Seeded RNG so a day's deck is stable ----------
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- Deck loading ----------
  function slotOf(c) {
    if (c.slot) return c.slot;
    if (c.cat === 'behavioural' || c.cat === 'deepdive') return 'story';
    if (c.cat === 'estimation') return 'fermi';
    return 'tech';
  }
  function normalise(c, source) {
    return {
      id: String(c.id),
      q: c.q || c.question || '',
      cat: CATS[c.cat] ? c.cat : 'mechanics',
      companies: (c.companies || []).map(x => String(x).toLowerCase()),
      diff: Math.min(3, Math.max(1, +c.diff || 2)),
      slot: slotOf(c),
      sketch: c.sketch || '',
      answer: c.answer || '',
      look_for: c.look_for || [],
      mistakes: c.mistakes || [],
      followup: c.followup || '',
      source,
    };
  }
  function mergeDeck(base, personal) {
    const m = new Map();
    base.forEach(c => m.set(c.id, normalise(c, 'deck')));
    personal.forEach(c => m.set(String(c.id), normalise(c, 'personal')));
    cards = [...m.values()];
    byId = m;
  }
  async function loadDeck() {
    let base = [];
    try {
      const res = await fetch('cards.json', { cache: 'no-cache' });
      const json = await res.json();
      base = json.cards || json;
    } catch (e) {
      console.error('Could not load cards.json', e);
      toast('Could not load cards.json');
    }
    mergeDeck(base, state.personal || []);
  }

  // Generated puzzles aren't in the deck; build them from their id ("pz-<template>#<seed>").
  const genCache = new Map();
  function cardOf(id) {
    if (byId.has(id)) return byId.get(id);
    if (!window.PUZZLES) return null;
    if (!genCache.has(id)) {
      const c = window.PUZZLES.fromId(id);
      if (!c) return null;
      if (genCache.size > 300) genCache.clear();
      genCache.set(id, c);
    }
    return genCache.get(id);
  }
  const srsKey = id => { const c = cardOf(id); return (c && c.srsId) || id; };

  // ---------- Spaced repetition (SM-2 style, 4 buttons) ----------
  function preview(id, r) {
    return schedule({ ...(state.srs[srsKey(id)] || {}) }, r).ivl;
  }
  function schedule(s, r) {
    s.ivl = s.ivl || 0; s.ease = s.ease || 2.5; s.reps = s.reps || 0; s.lapses = s.lapses || 0;
    if (r === 1) {
      s.lapses += 1; s.reps = 0; s.ivl = 0; s.ease = Math.max(1.3, s.ease - 0.2);
    } else if (r === 2) {
      s.ivl = s.reps === 0 ? 1 : Math.max(s.ivl + 1, Math.round(s.ivl * 1.2));
      s.ease = Math.max(1.3, s.ease - 0.15); s.reps += 1;
    } else if (r === 3) {
      s.ivl = s.reps === 0 ? 2 : s.reps === 1 ? 4 : Math.round(s.ivl * s.ease);
      s.reps += 1;
    } else {
      s.ivl = s.reps === 0 ? 4 : s.reps === 1 ? 7 : Math.round(s.ivl * s.ease * 1.3);
      s.ease = Math.min(3.0, s.ease + 0.15); s.reps += 1;
    }
    s.ivl = Math.min(MAX_IVL, s.ivl);
    return s;
  }
  function rate(id, r) {
    const t = today();
    const key = srsKey(id);
    const s = schedule(state.srs[key] || {}, r);
    s.due = t + Math.max(s.ivl, r === 1 ? 1 : s.ivl);
    s.last = t;
    state.srs[key] = s;
    const c = cardOf(id);
    state.log.push({ d: t, id: key, c: c ? c.cat : '', r });
    if (state.log.length > 5000) state.log = state.log.slice(-4000);
    let gained = XP_FOR[r] + (c ? (c.diff - 1) * 2 : 0);
    if (c && c.slot === 'boss') gained *= 2;
    state.xp += gained;
    const day = state.days[t];
    if (day) day.xp = (day.xp || 0) + gained;
    save();
    return gained;
  }
  const fmtIvl = n => n <= 0 ? 'again' : n < 30 ? n + 'd' : Math.round(n / 30 * 10) / 10 + 'mo';

  // ---------- Daily queue ----------
  function cardWeight(c) {
    const p = state.settings.priority;
    let w = 1;
    if (p === 'balanced') {
      if (c.companies.length) w = 1.5;
    } else {
      for (const co of c.companies) w = Math.max(w, PRIORITY_WEIGHT[co] || 1);
      if (c.companies.includes(p)) w += 2;
    }
    return w;
  }
  function weightedPick(list, rand) {
    const total = list.reduce((a, c) => a + cardWeight(c), 0);
    let x = rand() * total;
    for (const c of list) { x -= cardWeight(c); if (x <= 0) return c; }
    return list[list.length - 1];
  }
  // Generated puzzles: due templates first, then unseen ones (duels favoured), then any.
  function pickGen(chosen, t, rand) {
    if (!window.PUZZLES) return null;
    const used = new Set([...chosen].map(id => srsKey(id)));
    const ts = window.PUZZLES.templates.filter(x => !used.has(x.srsId));
    if (!ts.length) return null;
    const due = ts.filter(x => state.srs[x.srsId] && state.srs[x.srsId].due <= t)
      .sort((a, b) => state.srs[a.srsId].due - state.srs[b.srsId].due);
    let tpl;
    if (due.length) tpl = due[0];
    else {
      const unseen = ts.filter(x => !state.srs[x.srsId]);
      const l = unseen.length ? unseen : ts;
      const duels = l.filter(x => x.key.startsWith('duel-'));
      const from = duels.length && rand() < 0.6 ? duels : l;
      tpl = from[Math.floor(rand() * from.length)];
    }
    const seed = Math.floor(rand() * 1e9);
    return cardOf(`pz-${tpl.key}#${seed}`);
  }
  function pickFor(slot, chosen, t, rand) {
    if (slot === 'gen') return pickGen(chosen, t, rand);
    let pool;
    if (slot === 'company') {
      const p = state.settings.priority;
      const co = (p !== 'balanced' && t % 3 === 0) ? p : COMPANY_ROTATION[t % COMPANY_ROTATION.length];
      pool = cards.filter(c => c.slot === 'company' && c.companies.includes(co));
      if (!pool.length) pool = cards.filter(c => c.slot === 'company');
    } else {
      pool = cards.filter(c => c.slot === slot);
    }
    pool = pool.filter(c => !chosen.has(c.id));
    if (!pool.length) pool = cards.filter(c => c.slot === 'tech' && !chosen.has(c.id));
    if (!pool.length) return null;

    const usedCats = new Set([...chosen].map(id => cardOf(id)?.cat));
    const fresh = l => { const f = l.filter(c => !usedCats.has(c.cat)); return f.length ? f : l; };

    const due = pool.filter(c => state.srs[c.id] && state.srs[c.id].due <= t)
      .sort((a, b) => (state.srs[a.id].due - state.srs[b.id].due) || (state.srs[b.id].lapses - state.srs[a.id].lapses));
    if (due.length) {
      const d = fresh(due);
      return d[0];
    }
    const unseen = pool.filter(c => !state.srs[c.id]);
    if (unseen.length) {
      // Easier cards first in the first week, so day one feels winnable.
      const seenCount = Object.keys(state.srs).length;
      let l = fresh(unseen);
      if (seenCount < 40) { const easy = l.filter(c => c.diff <= 2); if (easy.length) l = easy; }
      return weightedPick(l, rand);
    }
    // Everything seen and nothing due: study ahead on the soonest-due card.
    return fresh(pool).sort((a, b) => state.srs[a.id].due - state.srs[b.id].due)[0];
  }
  function getDay(t = today()) {
    if (!state.days[t] || !state.days[t].queue || !state.days[t].queue.length) {
      const rand = rng(t * 7919 + 17);
      const chosen = new Set();
      const queue = [];
      for (const slot of DAILY_SLOTS) {
        const c = pickFor(slot, chosen, t, rand);
        if (c) { chosen.add(c.id); queue.push({ id: c.id, slot }); }
      }
      state.days[t] = { queue, done: [], completed: false, xp: 0 };
      pruneDays();
      save();
    }
    return state.days[t];
  }
  function pruneDays() {
    const keep = today() - 60;
    for (const k of Object.keys(state.days)) if (+k < keep) delete state.days[k];
  }
  function dueCount() {
    const t = today();
    const gen = window.PUZZLES ? window.PUZZLES.templates.filter(x => state.srs[x.srsId] && state.srs[x.srsId].due <= t).length : 0;
    return cards.filter(c => state.srs[c.id] && state.srs[c.id].due <= t).length + gen;
  }

  // ---------- Keep going (endless) ----------
  // Order: anything due → hand-written intuition puzzles you haven't seen → generated puzzles
  // → a few new deck cards (capped per day) → study-ahead on the shakiest cards. Never runs out.
  function newDeckToday(t) {
    const before = new Set(state.log.filter(e => e.d < t).map(e => e.id));
    return new Set(state.log.filter(e => e.d === t && !String(e.id).startsWith('pz-') && e.c !== 'puzzles' && !before.has(e.id)).map(e => e.id)).size;
  }
  function nextEndless(s) {
    const t = today();
    const rand = Math.random;
    const recent = new Set(s.queue.slice(-40).map(srsKey));
    const ok = c => !recent.has(c.srsId || c.id);
    const step = s.endlessStep = (s.endlessStep || 0) + 1;
    const due = cards.filter(c => state.srs[c.id] && state.srs[c.id].due <= t && ok(c))
      .sort((a, b) => state.srs[a.id].due - state.srs[b.id].due);
    if (due.length && step % 3 !== 0) return due[0].id;
    if (step % 4 === 3 && newDeckToday(t) < NEW_DECK_PER_DAY) {
      const fresh = cards.filter(c => !state.srs[c.id] && c.slot !== 'boss' && c.slot !== 'puzzle' && ok(c));
      if (fresh.length) return weightedPick(fresh, rand).id;
    }
    if (step % 3 === 0 || !due.length) {
      const g = pickGen(new Set(s.queue.slice(-12)), t, rand);
      if (g && step % 2 === 0) return g.id;
    }
    const puzzles = cards.filter(c => c.slot === 'puzzle' && !state.srs[c.id] && ok(c));
    if (puzzles.length && step % 2 === 1) return puzzles[Math.floor(rand() * puzzles.length)].id;
    if (newDeckToday(t) < NEW_DECK_PER_DAY) {
      const fresh = cards.filter(c => !state.srs[c.id] && c.slot !== 'boss' && ok(c));
      if (fresh.length) return weightedPick(fresh, rand).id;
    }
    // Everything seen: generated puzzle or the shakiest card, alternating.
    if (step % 2 === 0) { const g = pickGen(new Set(), t, rand); if (g) return g.id; }
    const ahead = cards.filter(c => state.srs[c.id] && ok(c))
      .sort((a, b) => (state.srs[b.id].lapses - state.srs[a.id].lapses) || (state.srs[a.id].due - state.srs[b.id].due));
    if (ahead.length) return ahead[0].id;
    const g = pickGen(new Set(), t, rand);
    return g ? g.id : cards[Math.floor(rand() * cards.length)].id;
  }

  // ---------- Streak & level ----------
  function liveStreak() {
    const s = state.streak;
    if (s.lastDay == null) return 0;
    return (today() - s.lastDay) <= 1 ? s.count : 0;
  }
  function completeDay() {
    const t = today();
    const s = state.streak;
    if (s.lastDay === t) return 0;
    s.count = (s.lastDay === t - 1) ? s.count + 1 : 1;
    s.best = Math.max(s.best, s.count);
    s.lastDay = t;
    const bonus = 30 + Math.min(70, (s.count - 1) * 5);
    state.xp += bonus;
    state.days[t].completed = true;
    state.days[t].xp = (state.days[t].xp || 0) + bonus;
    save();
    return bonus;
  }
  function levelInfo(xp) {
    // Level n needs 50·n·(n-1) total XP: 0, 100, 300, 600, 1000, ...
    let n = 1;
    while (50 * (n + 1) * n <= xp) n++;
    const lo = 50 * n * (n - 1), hi = 50 * (n + 1) * n;
    return { n, pct: (xp - lo) / (hi - lo), toNext: hi - xp };
  }
  const TITLES = ['Intern-in-training', 'Free-body Fan', 'Stack-up Survivor', 'Snap-fit Specialist', 'Gearbox Whisperer',
    'Tolerance Tamer', 'DVT Veteran', 'First-Principles Pro', 'Drive Unit Legend', 'Offer Magnet'];
  const levelTitle = n => TITLES[Math.min(TITLES.length - 1, n - 1)];

  // ---------- Weekly weakness ----------
  function weekStats(days = 7) {
    const from = today() - days + 1;
    const rows = state.log.filter(e => e.d >= from);
    const cat = {};
    for (const e of rows) {
      const k = e.c || 'mechanics';
      cat[k] = cat[k] || { n: 0, bad: 0, ok: 0 };
      cat[k].n++;
      if (e.r === 1) cat[k].bad += 1;
      else if (e.r === 2) cat[k].bad += 0.5;
      else cat[k].ok++;
    }
    const weak = Object.entries(cat)
      .filter(([, v]) => v.n >= 2)
      .map(([k, v]) => ({ k, n: v.n, score: v.bad / v.n }))
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score || b.n - a.n)
      .slice(0, 3);
    const total = rows.length;
    const good = rows.filter(e => e.r >= 3).length;
    const activeDays = new Set(rows.map(e => e.d)).size;
    return { total, acc: total ? good / total : 0, weak, activeDays, cat };
  }

  // ---------- Formatting ----------
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  function inline(s) {
    return esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/\[fill:\s*(.+?)\]/g, '<span class="fill">✎ $1</span>');
  }
  function richQ(text) {
    return String(text).split('\n').map(l => l.trim() ? inline(l) : '').join('<br>');
  }
  function rich(text) {
    const blocks = String(text).split(/\n\s*\n/);
    return blocks.map(b => {
      const lines = b.split('\n').filter(l => l.trim());
      if (lines.length && lines.every(l => /^\s*[-•]\s+/.test(l))) {
        return '<ul>' + lines.map(l => '<li>' + inline(l.replace(/^\s*[-•]\s+/, '')) + '</li>').join('') + '</ul>';
      }
      // mixed: lead paragraph then bullets
      const firstBullet = lines.findIndex(l => /^\s*[-•]\s+/.test(l));
      if (firstBullet > 0 && lines.slice(firstBullet).every(l => /^\s*[-•]\s+/.test(l))) {
        return '<p>' + lines.slice(0, firstBullet).map(inline).join('<br>') + '</p><ul>' +
          lines.slice(firstBullet).map(l => '<li>' + inline(l.replace(/^\s*[-•]\s+/, '')) + '</li>').join('') + '</ul>';
      }
      return '<p>' + lines.map(inline).join('<br>') + '</p>';
    }).join('');
  }
  function catPill(c) {
    const k = CATS[c.cat];
    return `<span class="pill cat" style="background:${k.color}">${esc(k.short)}</span>`;
  }
  function coPills(c) {
    return c.companies.filter(x => COMPANIES[x]).map(x => `<span class="pill co">${COMPANIES[x].emoji} ${COMPANIES[x].name}</span>`).join('');
  }
  const diffStars = d => '<span class="diff" title="Difficulty">' + '★'.repeat(d) + '<span style="opacity:.25">' + '★'.repeat(3 - d) + '</span></span>';

  // ---------- UI helpers ----------
  const $view = document.getElementById('view');
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._h); toast._h = setTimeout(() => t.classList.remove('show'), 2200);
  }
  function xpFloat(n) {
    const el = document.createElement('div');
    el.className = 'xpfloat'; el.textContent = '+' + n + ' XP';
    document.body.appendChild(el); setTimeout(() => el.remove(), 950);
  }
  function confetti() {
    const box = document.createElement('div'); box.className = 'confetti';
    const colors = ['#ffb020', '#ff6a3d', '#34c77b', '#3d9bff', '#b98cff', '#ff5a5f'];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = (1.4 + Math.random() * 1.6) + 's';
      p.style.animationDelay = (Math.random() * .4) + 's';
      box.appendChild(p);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 3600);
  }
  function buzz(ms) { if (navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }
  function applyTheme() {
    const r = document.documentElement;
    r.classList.remove('auto', 'light', 'dark');
    r.classList.add(state.settings.theme || 'auto');
  }
  function setTab(t) {
    tab = t;
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
    render();
    window.scrollTo(0, 0);
  }

  // ---------- Views ----------
  function render() {
    stopTimer();
    document.body.classList.toggle('studying', !!session);
    if (session) return renderStudy();
    ({ today: renderToday, learn: renderLearn, drill: renderDrill, stats: renderStats, more: renderMore })[tab]();
  }

  function greeting() {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  }

  function renderToday() {
    if (!cards.length) { $view.innerHTML = '<div class="empty">Loading cards…</div>'; return; }
    const day = getDay();
    const lv = levelInfo(state.xp);
    const streak = liveStreak();
    const doneSet = new Set(day.done);
    const left = day.queue.filter(q => !doneSet.has(q.id)).length;
    const wk = weekStats();
    const due = dueCount();

    const mix = day.queue.map(q => {
      const c = cardOf(q.id); if (!c) return '';
      const done = doneSet.has(q.id);
      const label = q.slot === 'company' ? `${SLOT_LABEL.company}${c.companies[0] && COMPANIES[c.companies[0]] ? ' · ' + COMPANIES[c.companies[0]].name : ''}`
        : q.slot === 'tech' ? CATS[c.cat].short : q.slot === 'gen' ? (c.puzzleName || SLOT_LABEL.gen) : SLOT_LABEL[q.slot];
      const icon = q.slot === 'boss' ? '👑' : q.slot === 'puzzle' ? '🧠' : q.slot === 'gen' ? '🎲' : c.sketch ? '✏️' : '';
      return `<div class="mixrow ${done ? 'done' : ''}"><span class="dot">${done ? '✓' : ''}</span>
        <span class="what">${icon} ${esc(label)}</span><span class="tag">${'★'.repeat(c.diff)}</span></div>`;
    }).join('');

    const startLabel = day.completed ? '🏆 Done for today' : day.done.length ? `Continue · ${left} left` : `Start today's ${day.queue.length} cards`;

    $view.innerHTML = `
      <p class="sub">${greeting()}, ${new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</p>
      <h1>Interview trivia of the day</h1>
      <div class="hero">
        <div class="stat"><div class="big"><span class="flame ${streak ? '' : 'cold'}">🔥</span>${streak}</div><div class="lbl">day streak</div></div>
        <div class="stat"><div class="big">${lv.n}</div><div class="lbl">level</div></div>
        <div class="stat"><div class="big">${state.xp}</div><div class="lbl">XP</div></div>
      </div>
      <div class="level"><div class="row"><span>${esc(levelTitle(lv.n))}</span><span>${lv.toNext} XP to level ${lv.n + 1}</span></div>
        <div class="bar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div></div>

      <div class="panel">
        <div class="mix">${mix}</div>
        <div style="margin-top:14px">
          ${day.completed
            ? `<button class="btn" data-act="endless">♾️ Keep going${due ? ` · ${due} due first` : ''}</button>`
            : `<button class="btn" data-act="start">${startLabel}</button>
               <button class="btn ghost small" style="margin-top:10px" data-act="endless">♾️ Keep going (endless)</button>`}
        </div>
      </div>

      <h2>This week</h2>
      <div class="panel">
        ${wk.total ? `
          <div class="hero" style="margin:0 0 12px">
            <div class="stat"><div class="big">${wk.total}</div><div class="lbl">reviews</div></div>
            <div class="stat"><div class="big">${Math.round(wk.acc * 100)}%</div><div class="lbl">good/easy</div></div>
            <div class="stat"><div class="big">${wk.activeDays}/7</div><div class="lbl">days</div></div>
          </div>
          ${wk.weak.length ? `<h3 style="margin-top:0">Weakest categories</h3><div class="weak">${wk.weak.map((w, i) => `
            <div class="weakitem"><span class="rank">${i + 1}</span><span class="nm">${esc(CATS[w.k].name)}<br><small class="muted">${Math.round(w.score * 100)}% missed · ${w.n} reviews</small></span>
            <button data-act="drillcat" data-cat="${w.k}">Drill</button></div>`).join('')}</div>`
          : '<p class="sub">No weak spots yet. Keep it up.</p>'}`
        : '<p class="sub">Your weekly summary shows up after your first session: reviews, accuracy and the three categories you miss most.</p>'}
      </div>
    `;
  }

  function poolForDrill() {
    return cards.filter(c =>
      (!drillSel.cats.size || drillSel.cats.has(c.cat)) &&
      (!drillSel.cos.size || c.companies.some(x => drillSel.cos.has(x))) &&
      (!drillSel.sketch || c.sketch) &&
      (!drillSel.boss || c.slot === 'boss'));
  }
  function renderDrill() {
    const count = k => cards.filter(c => c.cat === k).length;
    const coCount = k => cards.filter(c => c.companies.includes(k)).length;
    const pool = poolForDrill();
    $view.innerHTML = `
      <h1>Drill</h1>
      <p class="sub">Pick categories and companies, then run 10 cards. Due and shaky cards come first.</p>
      <h3>Company</h3>
      <div class="chips">${Object.entries(COMPANIES).map(([k, v]) =>
        `<button class="chip ${drillSel.cos.has(k) ? 'on' : ''}" data-act="togco" data-k="${k}">${v.emoji} ${v.name} <span class="n">${coCount(k)}</span></button>`).join('')}</div>
      <h3>Category</h3>
      <div class="chips">${Object.entries(CATS).filter(([k]) => count(k)).map(([k, v]) =>
        `<button class="chip ${drillSel.cats.has(k) ? 'on' : ''}" data-act="togcat" data-k="${k}">${esc(v.short)} <span class="n">${count(k)}</span></button>`).join('')}</div>
      <h3>Special</h3>
      <div class="chips">
        <button class="chip ${drillSel.sketch ? 'on' : ''}" data-act="togsketch">✏️ Sketch it <span class="n">${cards.filter(c => c.sketch).length}</span></button>
        <button class="chip ${drillSel.boss ? 'on' : ''}" data-act="togboss">👑 Boss cards <span class="n">${cards.filter(c => c.slot === 'boss').length}</span></button>
      </div>
      <h3>Endless</h3>
      <div class="btnrow">
        <button class="btn ghost small" data-act="sprint">🎲 Puzzle sprint · 10</button>
        <button class="btn ghost small" data-act="endless">♾️ Keep going</button>
      </div>
      <p class="sub" style="margin-top:6px">Sprints are generated "which one?" duels and quick puzzles: the setup changes every time (material, shape, supports, length), not just the numbers.</p>
      <div style="margin-top:22px">
        <button class="btn" data-act="startdrill" ${pool.length ? '' : 'disabled'}>Drill ${Math.min(10, pool.length)} of ${pool.length} cards</button>
        ${(drillSel.cats.size || drillSel.cos.size || drillSel.sketch || drillSel.boss) ? '<button class="btn ghost small" style="margin-top:10px" data-act="clearsel">Clear filters</button>' : ''}
      </div>`;
  }

  function renderStats() {
    const t = today();
    const counts = {};
    for (const e of state.log) counts[e.d] = (counts[e.d] || 0) + 1;
    // 4-week heatmap aligned so the last cell is today.
    let heat = '';
    for (let d = t - 27; d <= t; d++) {
      const n = counts[d] || 0;
      const l = n === 0 ? '' : n < 5 ? 'l1' : n < 10 ? 'l2' : 'l3';
      heat += `<i class="${l} ${d === t ? 'today' : ''}" title="${dayName(d)}: ${n}"></i>`;
    }
    const seen = Object.keys(state.srs).filter(id => byId.has(id)).length;
    const mature = Object.entries(state.srs).filter(([id, s]) => byId.has(id) && s.ivl >= 7).length;
    const rows = Object.entries(CATS).map(([k, v]) => {
      const all = cards.filter(c => c.cat === k);
      if (!all.length) return '';
      const m = all.filter(c => state.srs[c.id] && state.srs[c.id].ivl >= 7).length;
      const s = all.filter(c => state.srs[c.id]).length;
      return `<div class="catrow"><span>${esc(v.name)}<br><small class="muted">${s}/${all.length} seen</small></span>
        <div class="bar"><i style="width:${Math.round(m / all.length * 100)}%"></i></div><span class="pct">${Math.round(m / all.length * 100)}%</span></div>`;
    }).join('');
    const wk = weekStats();
    const lv = levelInfo(state.xp);
    $view.innerHTML = `
      <h1>Stats</h1>
      <div class="hero">
        <div class="stat"><div class="big">${seen}</div><div class="lbl">of ${cards.length} seen</div></div>
        <div class="stat"><div class="big">${mature}</div><div class="lbl">mastered (7d+)</div></div>
        <div class="stat"><div class="big">${state.streak.best}</div><div class="lbl">best streak</div></div>
      </div>
      <h3>Last 4 weeks</h3>
      <div class="panel"><div class="heat">${heat}</div></div>
      <h3>Weekly summary</h3>
      <div class="panel">
        <p style="margin:0 0 8px"><b>${wk.total}</b> reviews on <b>${wk.activeDays}</b> of 7 days · <b>${Math.round(wk.acc * 100)}%</b> good or easy · level ${lv.n}</p>
        ${wk.weak.length ? '<p class="sub">Weakest: ' + wk.weak.map(w => `<a href="#" data-act="drillcat" data-cat="${w.k}">${esc(CATS[w.k].short)}</a> (${Math.round(w.score * 100)}% missed)`).join(', ') + '</p>' : '<p class="sub">No weak categories this week.</p>'}
      </div>
      <h3>Mastery by category</h3>
      <div class="panel">${rows}</div>`;
  }

  function seg(name, opts, cur) {
    return `<div class="seg">${opts.map(([v, l]) => `<button class="${String(cur) === String(v) ? 'on' : ''}" data-act="set" data-k="${name}" data-v="${v}">${l}</button>`).join('')}</div>`;
  }
  function renderMore() {
    const st = state.settings;
    const personalN = (state.personal || []).length;
    $view.innerHTML = `
      <h1>Settings</h1>
      <div class="panel">
        <div class="setrow"><div class="l">Think timer<small>Countdown before you flip. You can always flip early.</small></div>
          ${seg('timer', [[0, 'Off'], [60, '60s'], [90, '90s'], [120, '120s']], st.timer)}</div>
        <div class="setrow"><div class="l">Priority<small>Which company gets the most new cards.</small></div>
          ${seg('priority', [['tesla', '⚡'], ['bonsai', '🌳'], ['zipline', '🛩️'], ['meta', '🥽'], ['balanced', '⚖️']], st.priority)}</div>
        <div class="setrow"><div class="l">Theme</div>
          ${seg('theme', [['auto', 'Auto'], ['dark', 'Dark'], ['light', 'Light']], st.theme)}</div>
      </div>
      <h3>Backup</h3>
      <div class="panel">
        <p class="sub" style="margin-bottom:10px">Progress lives on this device only. Export a backup now and then, and import it on a new phone.</p>
        <div class="btnrow">
          <button class="btn ghost small" data-act="export">⬇️ Export</button>
          <button class="btn ghost small" data-act="import">⬆️ Import</button>
        </div>
      </div>
      <h3>Personal cards</h3>
      <div class="panel">
        <p class="sub" style="margin-bottom:10px">${personalN ? `<b>${personalN}</b> personal cards loaded on this device.` : 'No personal cards loaded.'} Import a personal-cards JSON file to add your own behavioural and project cards without publishing them.</p>
        <div class="btnrow">
          <button class="btn ghost small" data-act="import">⬆️ Import cards</button>
          <button class="btn ghost small" data-act="clearpersonal" ${personalN ? '' : 'disabled'}>Remove</button>
        </div>
      </div>
      <h3>Deck</h3>
      <div class="panel small muted">
        ${cards.length} cards · ${Object.keys(CATS).filter(k => cards.some(c => c.cat === k)).length} categories · ${cards.filter(c => c.sketch).length} sketch cards · ${cards.filter(c => c.slot === 'boss').length} boss cards<br>
        App v${APP_VERSION}. Add cards by editing cards.json; the app picks them up on the next open.
      </div>
      <button class="btn ghost small" style="margin-top:18px;color:var(--again)" data-act="reset">Reset all progress</button>
    `;
  }


  // ---------- Learn ----------
  const LEARN = window.LEARN || { topics: [], byGen: {}, byCat: {} };
  const topicById = id => LEARN.topics.find(t => t.id === id);
  // Which lesson explains a card: generated template, then keywords, then category.
  const KEYWORDS = [
    [/buckl|column|strut/i, 'buckling'], [/cools? (faster|down)|conduct|convect|radiat|heat sink|\bfins?\b|emissiv/i, 'heat'],
    [/heat|thermal|expan|hot|cold|freez|temperature/i, 'thermal'],
    [/bolt|preload|clevis|lug nut|thread/i, 'bolts'], [/spring/i, 'springs'], [/vibrat|resonan|natural freq|shak|unbalanc/i, 'vibration'],
    [/fatigue|crack|beach mark|notch|fillet/i, 'fatigue'], [/gear|pulley|belt|lead screw|ball screw/i, 'drives'],
    [/motor|battery|wheel|torque at|drone|quadcopter/i, 'motors'], [/pressure|pipe|tank|water|balloon|fluid|flow/i, 'pressure'],
    [/twist|torsion|shaft/i, 'torsion'], [/hollow|tube|i-beam|rib|section|plank|on edge/i, 'sections'],
    [/bending stress|peak stress|moment/i, 'bending'], [/beam|bend|cantilever|deflect|sag/i, 'deflection'], [/stress.strain|yield|ductile|brittle|elongation/i, 'ss-curve'],
    [/snap|mould|mold|draft/i, 'dfm'], [/tolerance|stack|fit|datum|dowel/i, 'tolerances'],
  ];
  function topicFor(c) {
    if (!c) return null;
    if (c.srsId && c.srsId.startsWith('pz-')) { const k = c.srsId.slice(3); if (LEARN.byGen[k]) return topicById(LEARN.byGen[k]); }
    if (c.cat === 'puzzles' || c.cat === 'mechanics' || c.cat === 'materials') {
      for (const [re, id] of KEYWORDS) if (re.test(c.q)) return topicById(id);
    }
    return LEARN.byCat[c.cat] ? topicById(LEARN.byCat[c.cat]) : null;
  }
  function eqTable(eqs) {
    return `<div class="eqs">${eqs.map(([e, m]) => `<div class="eq"><code>${esc(e)}</code><span>${inline(m)}</span></div>`).join('')}</div>`;
  }
  function lessonHTML(t, inSheet) {
    const n = (t.practice.gens || []).length + (t.practice.cats || []).length;
    return `
      <div class="lesson">
        <div class="lessonhead"><span class="lemoji">${t.emoji}</span><h1>${esc(t.title)}</h1></div>
        <p class="intro">${inline(t.intro)}</p>
        <h3>Key ideas</h3>
        <div class="panel"><ul class="ideas">${t.ideas.map(x => `<li>${inline(x)}</li>`).join('')}</ul></div>
        <h3>Equations</h3>
        <div class="panel">${eqTable(t.eqs)}</div>
        ${t.example ? `<h3>Worked example</h3><div class="panel example">${inline(t.example)}</div>` : ''}
        ${t.numbers && t.numbers.length ? `<h3>Numbers worth knowing</h3><div class="panel"><ul class="ideas">${t.numbers.map(x => `<li>${inline(x)}</li>`).join('')}</ul></div>` : ''}
        ${t.traps && t.traps.length ? `<h3>Traps</h3><div class="panel traps"><ul class="ideas">${t.traps.map(x => `<li>${inline(x)}</li>`).join('')}</ul></div>` : ''}
        ${inSheet ? '<button class="btn" data-act="closesheet">Back to the card</button>'
          : `${n ? `<button class="btn" data-act="practice" data-t="${t.id}">🎯 Practice this · 10 cards</button>` : ''}
             <button class="btn ghost small" style="margin-top:10px" data-act="learnhome">← All topics</button>`}
      </div>`;
  }
  function renderLearn() {
    if (learnView === 'cheat') return renderCheat();
    const t = learnView && topicById(learnView);
    if (t) { $view.innerHTML = lessonHTML(t, false); return; }
    $view.innerHTML = `
      <h1>Learn</h1>
      <p class="sub">Short lessons on the concepts behind the cards: the intuition first, then the equations, typical numbers and the traps interviewers look for.</p>
      <button class="btn" style="margin-top:14px" data-act="cheat">📋 Equation cheat sheet</button>
      <div class="topics">${LEARN.topics.map(t => `
        <button class="topic" data-act="topic" data-t="${t.id}"><span class="lemoji">${t.emoji}</span>
          <span class="tt">${esc(t.title)}<small>${t.eqs.length} equations</small></span><span class="chev">›</span></button>`).join('')}</div>`;
  }
  function renderCheat() {
    const q = cheatQ.trim().toLowerCase();
    const groups = LEARN.topics.map(t => {
      const eqs = q ? t.eqs.filter(([e, m]) => (e + ' ' + m + ' ' + t.title).toLowerCase().includes(q)) : t.eqs;
      const nums = q ? (t.numbers || []).filter(x => (x + ' ' + t.title).toLowerCase().includes(q)) : (t.numbers || []);
      if (!eqs.length && !nums.length) return '';
      return `<div class="cheatgrp"><h3><a href="#" data-act="topic" data-t="${t.id}">${t.emoji} ${esc(t.title)}</a></h3>
        ${eqs.length ? eqTable(eqs) : ''}${nums.length ? `<div class="nums">${nums.map(x => `<span>${inline(x)}</span>`).join('')}</div>` : ''}</div>`;
    }).join('');
    $view.innerHTML = `
      <button class="btn ghost small" data-act="learnhome" style="width:auto;padding:8px 14px">← Learn</button>
      <h1 style="margin-top:12px">Cheat sheet</h1>
      <p class="sub">Every equation in one place. Tap a heading for the lesson.</p>
      <input id="cheatq" class="search" type="search" placeholder="Search: torsion, hoop, k = …" value="${esc(cheatQ)}" autocomplete="off">
      <div class="panel cheat" id="cheatbody">${groups || '<p class="sub">No matches.</p>'}</div>`;
    const inp = document.getElementById('cheatq');
    inp.addEventListener('input', () => {
      cheatQ = inp.value; const pos = inp.selectionStart;
      renderCheat();
      const n = document.getElementById('cheatq'); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) {}
    });
  }
  function openSheet(t) {
    let el = document.getElementById('sheet');
    if (!el) { el = document.createElement('div'); el.id = 'sheet'; document.body.appendChild(el); el.addEventListener('click', e => {
      if (e.target === el || e.target.closest('[data-act=closesheet]')) closeSheet(); }); }
    el.innerHTML = `<div class="sheetbody">${lessonHTML(t, true)}</div>`;
    el.classList.add('open'); el.querySelector('.sheetbody').scrollTop = 0;
    document.body.classList.add('sheetopen');
  }
  function closeSheet() {
    const el = document.getElementById('sheet'); if (el) el.classList.remove('open');
    document.body.classList.remove('sheetopen');
  }
  function practiceIds(t) {
    const ids = []; const td = today();
    const gens = (t.practice.gens || []).filter(k => window.PUZZLES && window.PUZZLES.templates.some(x => x.key === k));
    for (let i = 0; i < 6 && gens.length; i++) {
      const k = gens[i % gens.length];
      ids.push(`pz-${k}#${Math.floor(Math.random() * 1e9)}`);
    }
    const pool = cards.filter(c => (t.practice.cats || []).includes(c.cat) && topicFor(c) === t);
    const pool2 = pool.length >= 4 ? pool : cards.filter(c => (t.practice.cats || []).includes(c.cat));
    drillIds(pool2, 10 - ids.length).forEach(id => ids.push(id));
    for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
    return ids.slice(0, 10);
  }

  // ---------- Study ----------
  function startSession(mode, ids) {
    if (!ids.length) { toast('No cards to study'); return; }
    session = { mode, queue: ids.slice(), idx: 0, flipped: false, requeued: new Set(), gained: 0, startDone: 0, total: ids.length };
    render(); window.scrollTo(0, 0);
  }
  function startDaily() {
    const day = getDay();
    const doneSet = new Set(day.done);
    startSession('daily', day.queue.filter(q => !doneSet.has(q.id)).map(q => q.id));
    session.total = day.queue.length;
    session.startDone = day.done.length;
  }
  function drillIds(pool, n = 10) {
    const t = today();
    const score = c => {
      const s = state.srs[c.id];
      if (!s) return 50 + Math.random() * 10;               // new
      let v = 0;
      if (s.due <= t) v += 100 + (t - s.due);              // due
      v += s.lapses * 10 + (2.5 - s.ease) * 20;            // shaky
      return v + Math.random() * 5;
    };
    return pool.map(c => [score(c), c]).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1].id);
  }
  function exitSession() {
    if (session && session.mode === 'endless' && session.idx > 0 && session.queue.length > session.idx) {
      session.queue.length = session.idx; session.flipped = false; renderStudy(); return; // show the summary
    }
    session = null; render();
  }

  function renderStudy() {
    const s = session;
    if (s.idx >= s.queue.length) return renderDone();
    const c = cardOf(s.queue[s.idx]);
    if (!c) { s.idx++; return renderStudy(); }
    const endless = s.mode === 'endless';
    const doneCount = s.mode === 'daily' ? s.startDone + s.idx : s.idx;
    const total = s.mode === 'daily' ? s.total + s.requeued.size : s.queue.length;
    const pct = endless ? 100 : Math.min(100, Math.round(doneCount / Math.max(1, total) * 100));
    const slot = s.mode === 'daily' ? (getDay().queue.find(q => q.id === c.id)?.slot || c.slot) : c.slot;
    const isBoss = slot === 'boss';
    const isPuzzle = c.slot === 'puzzle' || c.source === 'puzzle';
    const label = s.mode === 'daily' ? SLOT_LABEL[slot] : endless ? (c.source === 'puzzle' ? SLOT_LABEL.gen : isPuzzle ? SLOT_LABEL.puzzle : 'Keep going') : s.mode === 'sprint' ? SLOT_LABEL.gen : 'Drill';

    const head = `<div class="studytop">
        <button class="x" data-act="exit" aria-label="Close">✕</button>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <span class="cnt">${endless ? '♾️ ' + (s.idx + 1) : Math.min(doneCount + 1, total) + '/' + total}</span></div>`;
    const meta = `<div class="meta">${isBoss ? '<span class="pill boss">👑 BOSS CARD · 2× XP</span>' : ''}${catPill(c)}${coPills(c)}${c.sketch ? '<span class="pill sketch">✏️ Sketch it</span>' : ''}<span style="flex:1"></span>${diffStars(c.diff)}</div>`;

    if (!s.flipped) {
      const tsec = state.settings.timer;
      const R = 52, C = 2 * Math.PI * R;
      $view.innerHTML = head + `
        <div class="card enter" data-act="flip">
          <div class="slotlbl">${esc(c.puzzleName && label === SLOT_LABEL.gen ? label + ' · ' + c.puzzleName : label)}</div>
          ${meta}
          <div class="q">${richQ(c.q)}</div>
          ${isPuzzle && !c.choices ? '<div class="commit">🧠 <b>Commit first:</b> say your answer and one reason out loud, then flip.</div>' : ''}
          ${c.sketch ? `<div class="sketchbox"><b>✏️ Sketch it first.</b> ${inline(c.sketch)}</div>` : ''}
          ${isBoss ? '<p class="sub" style="margin-top:12px">Talk it through out loud: requirements → concepts → pick one → risks → how you\'d test it.</p>' : ''}
          ${tsec ? `<div class="timer"><div class="ring" id="ring">
            <svg width="120" height="120"><circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--surface2)" stroke-width="9"/>
            <circle id="arc" cx="60" cy="60" r="${R}" fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round"
              stroke-dasharray="${C}" stroke-dashoffset="0"/></svg>
            <div class="t"><div><span id="tleft">${tsec}</span><small>think</small></div></div></div></div>` : ''}
        </div>`;
      if (c.choices) {
        $view.insertAdjacentHTML('beforeend', `<div class="dock">
          <div class="dockhint">Gut call first, then see why</div>
          <div class="choices">${c.choices.map((x, i) => `<button data-act="choose" data-i="${i}">${esc(x)}</button>`).join('')}</div></div>`);
      } else {
        $view.insertAdjacentHTML('beforeend', `<div class="dock">
          <div class="dockhint">${c.sketch ? 'Draw it on paper, then flip' : 'Answer out loud, then flip'} · tap card or space</div>
          <button class="btn" data-act="flip">${c.sketch ? '✏️ I sketched it · Flip' : 'Flip card'}</button></div>`);
      }
      if (tsec) startTimer(tsec, C);
    } else {
      const iv = r => fmtIvl(preview(c.id, r));
      $view.innerHTML = head + `
        <div class="card flipping">
          ${meta}
          <div class="qsmall">${richQ(c.q)}</div>
          ${c.choices && s.choice != null ? `<div class="verdict ${s.choice === c.correct ? 'right' : 'wrong'}">${s.choice === c.correct ? '✓ Right call' : `✗ You picked “${esc(c.choices[s.choice])}”`} · answer: <b>${esc(c.choices[c.correct])}</b></div>` : ''}
          <div class="ans">${rich(c.answer)}</div>
          ${c.look_for.length ? `<div class="sect look"><h4>What interviewers look for</h4><ul>${c.look_for.map(x => `<li>${inline(x)}</li>`).join('')}</ul></div>` : ''}
          ${c.mistakes.length ? `<div class="sect miss"><h4>Common mistakes</h4><ul>${c.mistakes.map(x => `<li>${inline(x)}</li>`).join('')}</ul></div>` : ''}
          ${c.followup ? `<div class="sect fu"><h4>Follow-up they might ask</h4><div>${inline(c.followup)}</div></div>` : ''}
          ${topicFor(c) ? `<button class="learnlink" data-act="lesson" data-t="${topicFor(c).id}">📘 Learn the concept: ${esc(topicFor(c).title)} ›</button>` : ''}
        </div>`;
      $view.insertAdjacentHTML('beforeend', `<div class="dock">
          <div class="dockhint">${c.choices && s.choice != null ? (s.choice === c.correct ? 'Right call. Was your reasoning right too?' : 'Wrong call: Again brings this type back tomorrow') : 'How well did you know it?'}</div>
          <div class="rate">
            <button class="again" data-act="rate" data-r="1">Again<small>${iv(1)}</small></button>
            <button class="hard" data-act="rate" data-r="2">Hard<small>${iv(2)}</small></button>
            <button class="good" data-act="rate" data-r="3">Good<small>${iv(3)}</small></button>
            <button class="easy" data-act="rate" data-r="4">Easy<small>${iv(4)}</small></button>
          </div></div>`);
    }
  }

  function startTimer(sec, C) {
    stopTimer();
    const end = Date.now() + sec * 1000;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      const el = document.getElementById('tleft'), arc = document.getElementById('arc');
      if (!el) return stopTimer();
      el.textContent = left;
      arc.style.strokeDashoffset = String(C * (1 - left / sec));
      if (left <= 10) arc.style.stroke = 'var(--again)';
      if (left === 0) {
        document.getElementById('ring').classList.add('done');
        el.parentElement.innerHTML = '⏰<small>time\'s up</small>';
        buzz([120, 80, 120]);
        stopTimer();
      }
    };
    tick();
    timerHandle = setInterval(tick, 250);
  }
  function stopTimer() { if (timerHandle) { clearInterval(timerHandle); timerHandle = null; } }

  function choose(i) {
    if (!session || session.flipped) return;
    session.choice = i;
    flip();
  }
  function flip() {
    if (!session || session.flipped) return;
    session.flipped = true; stopTimer(); buzz(10);
    renderStudy(); window.scrollTo(0, 0);
  }
  function doRate(r) {
    const s = session; if (!s || !s.flipped) return;
    const id = s.queue[s.idx];
    const gained = rate(id, r);
    s.gained += gained; xpFloat(gained); buzz(r === 1 ? 30 : 12);
    const secondPass = s.requeued.has(id);
    // "Again" on a first pass sends the card to the back of this session once.
    if (r === 1 && !secondPass) { s.requeued.add(id); s.queue.push(id); }
    else if (s.mode === 'daily') {
      const day = getDay();
      if (!day.done.includes(id)) { day.done.push(id); save(); }
    }
    s.idx++; s.flipped = false; s.choice = null;
    if (s.mode === 'endless' && s.idx >= s.queue.length) s.queue.push(nextEndless(s));
    renderStudy(); window.scrollTo(0, 0);
  }

  function renderDone() {
    const s = session;
    let bonus = 0, msg = '';
    if (s.mode === 'daily') {
      const day = getDay();
      day.queue.forEach(q => { if (!day.done.includes(q.id)) day.done.push(q.id); });
      bonus = completeDay();
      if (bonus) { confetti(); buzz([40, 60, 40, 60, 120]); }
      msg = bonus ? `Daily deck cleared. Streak: <b>${state.streak.count}</b> 🔥` : 'Daily deck cleared.';
    } else {
      msg = s.mode === 'bonus' ? 'Bonus round done.' : s.mode === 'sprint' ? 'Sprint done.' : s.mode === 'endless' ? `Nice: ${s.idx} cards.` : 'Drill done.';
      confetti();
    }
    const wk = weekStats();
    document.body.classList.remove('studying');
    $view.innerHTML = `<div class="done">
      <div class="trophy">${s.mode === 'daily' ? '🏆' : '🎯'}</div>
      <h1>${msg}</h1>
      <p class="sub">+${s.gained + bonus} XP this session${bonus ? ` (incl. ${bonus} streak bonus)` : ''}</p>
      ${wk.weak[0] ? `<div class="panel" style="text-align:left;margin-top:22px"><b>Weak spot this week:</b> ${esc(CATS[wk.weak[0].k].name)}<br>
        <button class="btn ghost small" style="margin-top:10px" data-act="drillcat" data-cat="${wk.weak[0].k}">🎯 Drill it now</button></div>` : ''}
      <button class="btn" style="margin-top:18px" data-act="endless">♾️ Keep going</button>
      <button class="btn ghost" style="margin-top:10px" data-act="exit">Back to home</button>
    </div>`;
    session = null;
  }

  // ---------- Backup ----------
  function download(name, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  function exportBackup() {
    const d = new Date().toISOString().slice(0, 10);
    download(`prep-daily-backup-${d}.json`, { kind: 'prep-daily-backup', exportedAt: new Date().toISOString(), app: APP_VERSION, state });
    toast('Backup downloaded');
  }
  function handleImport(text) {
    let data;
    try { data = JSON.parse(text); } catch (e) { toast('That file is not valid JSON'); return; }
    if (data && data.kind === 'prep-daily-backup' && data.state) {
      if (!confirm('Replace progress on this device with the backup?')) return;
      const d = defaultState();
      state = { ...d, ...data.state, settings: { ...d.settings, ...(data.state.settings || {}) } };
      save(); applyTheme();
      reloadDeck().then(() => toast('Backup restored'));
      return;
    }
    const list = Array.isArray(data) ? data : data && Array.isArray(data.cards) ? data.cards : null;
    if (list) {
      const valid = list.filter(c => c && c.id && (c.q || c.question) && c.answer);
      if (!valid.length) { toast('No valid cards in that file'); return; }
      const m = new Map((state.personal || []).map(c => [String(c.id), c]));
      valid.forEach(c => m.set(String(c.id), c));
      state.personal = [...m.values()];
      save();
      reloadDeck().then(() => toast(`Loaded ${valid.length} personal cards`));
      return;
    }
    toast('Unrecognised file');
  }
  async function reloadDeck() {
    await loadDeck();
    // Rebuild today's queue only if not started, so new cards can appear.
    const t = today();
    if (state.days[t] && !state.days[t].done.length) { delete state.days[t]; save(); }
    render();
  }

  // ---------- Events ----------
  document.getElementById('tabs').addEventListener('click', e => {
    const b = e.target.closest('.tab'); if (b) { session = null; if (b.dataset.tab === 'learn' && tab === 'learn') learnView = null; setTab(b.dataset.tab); }
  });
  const fileInput = document.getElementById('fileInput');
  fileInput.addEventListener('change', () => {
    const f = fileInput.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => handleImport(r.result);
    r.readAsText(f);
    fileInput.value = '';
  });

  $view.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act;
    if (el.tagName === 'A') e.preventDefault();
    switch (act) {
      case 'start': startDaily(); break;
      case 'bonus': {
        const t = today();
        const due = cards.filter(c => state.srs[c.id] && state.srs[c.id].due <= t);
        startSession('bonus', drillIds(due, 10)); break;
      }
      case 'endless': {
        session = null;
        const s0 = { queue: [], endlessStep: 0 };
        startSession('endless', [nextEndless(s0)]);
        session.endlessStep = s0.endlessStep; break;
      }
      case 'sprint': {
        const ids = []; const t = today();
        for (let i = 0; i < 10; i++) { const g = pickGen(new Set(ids), t, Math.random); if (g) ids.push(g.id); }
        session = null; startSession('sprint', ids); break;
      }
      case 'choose': choose(+el.dataset.i); break;
      case 'topic': learnView = el.dataset.t; if (tab !== 'learn') setTab('learn'); else { renderLearn(); window.scrollTo(0, 0); } break;
      case 'cheat': learnView = 'cheat'; renderLearn(); window.scrollTo(0, 0); break;
      case 'learnhome': learnView = null; renderLearn(); window.scrollTo(0, 0); break;
      case 'lesson': { const t = topicById(el.dataset.t); if (t) openSheet(t); break; }
      case 'practice': { const t = topicById(el.dataset.t); if (t) startSession('drill', practiceIds(t)); break; }
      case 'flip': if (e.target.closest('.dock') || el.classList.contains('card')) flip(); break;
      case 'rate': doRate(+el.dataset.r); break;
      case 'exit': exitSession(); break;
      case 'togcat': toggle(drillSel.cats, el.dataset.k); renderDrill(); break;
      case 'togco': toggle(drillSel.cos, el.dataset.k); renderDrill(); break;
      case 'togsketch': drillSel.sketch = !drillSel.sketch; renderDrill(); break;
      case 'togboss': drillSel.boss = !drillSel.boss; renderDrill(); break;
      case 'clearsel': drillSel = { cats: new Set(), cos: new Set(), sketch: false, boss: false }; renderDrill(); break;
      case 'startdrill': startSession('drill', drillIds(poolForDrill())); break;
      case 'drillcat':
        drillSel = { cats: new Set([el.dataset.cat]), cos: new Set(), sketch: false, boss: false };
        session = null;
        startSession('drill', drillIds(poolForDrill())); break;
      case 'set': {
        const k = el.dataset.k; let v = el.dataset.v;
        if (k === 'timer') v = +v;
        state.settings[k] = v; save();
        if (k === 'theme') applyTheme();
        if (k === 'priority') { const t = today(); if (state.days[t] && !state.days[t].done.length) delete state.days[t]; save(); }
        renderMore(); break;
      }
      case 'export': exportBackup(); break;
      case 'import': fileInput.click(); break;
      case 'clearpersonal':
        if (confirm('Remove personal cards from this device? Their progress is kept.')) { state.personal = []; save(); reloadDeck(); }
        break;
      case 'reset':
        if (confirm('Reset ALL progress, XP and streaks? Export a backup first if unsure.')) {
          const keep = { personal: state.personal, settings: state.settings };
          state = { ...defaultState(), ...keep }; save(); render(); toast('Progress reset');
        }
        break;
    }
  });
  function toggle(set, k) { set.has(k) ? set.delete(k) : set.add(k); }

  document.addEventListener('keydown', e => {
    if (!session || document.body.classList.contains('sheetopen')) { if (e.key === 'Escape') closeSheet(); return; }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!session.flipped && !cardOf(session.queue[session.idx])?.choices) flip(); }
    if (!session.flipped && /^[1-3]$/.test(e.key) && cardOf(session.queue[session.idx])?.choices) { choose(+e.key - 1); return; }
    if (session.flipped && /^[1-4]$/.test(e.key)) doRate(+e.key);
    if (e.key === 'Escape') { if (document.body.classList.contains('sheetopen')) closeSheet(); else exitSession(); }
  });

  // Day rollover while the app stays open.
  let lastSeenDay = today();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && today() !== lastSeenDay) {
      lastSeenDay = today(); if (!session) render();
    }
  });

  // ---------- Boot ----------
  applyTheme();
  render();
  loadDeck().then(render);
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(err => console.warn('SW failed', err));
  }
  // Ask the browser to keep localStorage around (best effort).
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
})();
