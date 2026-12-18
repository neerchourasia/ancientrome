"use strict";
// Learn to unlock: 🎓 Learning (under You in the menu). Your rank goes up as you LEARN, and each rank opens more: first some games, then Old Delhi, then the online games, then Cancún, then Beijing,
// and so on. To reach a rank you have to do several things, not just one: discover sights (walk up to a landmark and read its story), do photo missions, dig up finds, solve mysteries, read the
// chapters of the city stories and do errands for the citizens. A rank needs everything of its own AND of the ranks before it. Things that are shut show a 🔒 and say what is missing; nothing you
// already have is taken away (a rank, once reached, is kept on this device, and you can always leave a city you are in). Admin accounts are never locked. The numbers are in RANKS below: change
// them there. Depends on the globals of game.js (discovered, ALL_LANDMARKS, toast, openPanel), vitals.js, audio.js, account.js and (each only if it is there) photomissions.js, dig.js, mystery.js,
// story.js and quests.js. This is checked in the page only (the game server does not know ranks), so it is a guide for players, not protection against someone who edits their own browser.

const Scholar = (() => {
  const SEEN = "rome-scholar-rank";
  const $s = (id) => document.getElementById(id);
  const sum = (o) => Object.values(o || {}).reduce((a, b) => a + (Number(b) || 0), 0);
  const sightList = () => ALL_LANDMARKS.filter((l) => !l.home && !l.game);

  // The things to learn: what it is called, where to do it, how much you have done, and the most there is to do (a number asked for above the most is cut down to it).
  const LESSONS = {
    sights:  { label: "sights discovered", where: "walk up to a landmark and read its story", get: () => discovered.size, max: () => sightList().length },
    photos:  { label: "photo missions done", where: "📸 Photo missions", get: () => (typeof PhotoMissions !== "undefined" ? PhotoMissions.done : 0), max: () => (typeof PhotoMissions !== "undefined" ? sightList().length : 0) },
    dig:     { label: "finds dug up", where: "⛏ Archaeology dig", get: () => (typeof Dig !== "undefined" ? Object.keys(Dig.store.finds).filter((k) => !k.endsWith("@ner")).length : 0), max: () => (typeof Dig !== "undefined" ? Dig.ARTS.filter((a) => a.city !== "ner").length : 0) },
    mystery: { label: "mystery cases solved", where: "🔎 Mystery", get: () => (typeof Mystery !== "undefined" ? Mystery.solved : 0), max: () => (typeof Mystery !== "undefined" ? Object.values(Mystery.CASES).reduce((a, l) => a + l.length, 0) : 0) },
    chapters: { label: "story chapters read", where: "📖 Story", get: () => (typeof Story !== "undefined" ? sum(Story._prog()) : 0), max: () => (typeof Story !== "undefined" ? Object.values(Story.STORIES).reduce((a, s) => a + s.ch.length, 0) : 0) },
    errands: { label: "errands done for citizens", where: "📜 Quests", get: () => (typeof Quests !== "undefined" ? Quests.total : 0), max: () => Infinity },
  };
  // [name, icon, what you must have done (see LESSONS), what it opens (shown in the list), prize in denarii]
  const RANKS = [
    ["Visitor", "🧳", {}, "Rome, the shops and jobs, photo missions, the dig and the daily quest", 0],
    ["Pupil", "✏️", { sights: 3, photos: 1, errands: 1 }, "Events (races and trials), instruments, the stable, fishing, treasure maps, hiring mounts, the flyover and the workshop", 50],
    ["Student", "📚", { sights: 8, photos: 3, dig: 2, errands: 3, chapters: 2 }, "Old Delhi and its games, challenging a friend to a race, the seasons collection, the share market, the trade caravans game, the player market, your stall, house parties and the cooking contest", 100],
    ["Scholar", "🎓", { sights: 15, photos: 6, dig: 4, mystery: 1, errands: 6, chapters: 4 }, "The online games (duels, races, naval battles), challenging someone, watching matches and tournaments, the weekly contest, shoving and the Delhi games", 200],
    ["Historian", "🏛", { sights: 25, photos: 12, dig: 8, mystery: 3, errands: 12, chapters: 8 }, "Cancún and Chichén Itzá, owning businesses, guilds (and their caravans and building projects)", 300],
    ["Professor", "🧑‍🏫", { sights: 40, photos: 25, dig: 14, mystery: 6, errands: 20, chapters: 14 }, "Beijing, the car and plane space and the Ner place", 500],
    ["Sage", "🦉", { sights: 55, photos: 40, dig: 20, mystery: 9, errands: 30, chapters: 20 }, "You know it all: everything is open. More will come as the game grows", 1000],
  ];
  // what each rank number (index in RANKS) must be reached to use a menu button, or to go to a city
  const BUTTONS = {
    "btn-events": 1, "btn-play": 1, "btn-stable": 1, "btn-fish": 1, "btn-tmap": 1, "btn-hire": 1, "btn-flyover": 1, "btn-work": 1,
    "btn-chal-run": 2, "btn-seasons": 2, "btn-exchange": 2, "btn-caravan": 2, "btn-pmarket": 2, "btn-fstall": 2, "btn-fparty": 2, "btn-fcontest": 2,
    "btn-online": 3, "btn-chal": 3, "btn-watchm": 3, "btn-tourney": 3, "btn-weekly": 3, "btn-shove": 3, "btn-dgames": 3,
    "btn-business": 4, "btn-guild": 4, "btn-caravans": 4, "btn-builds": 4,
    "btn-nspace": 5, "btn-nplace": 5,
  };
  const CITIES = { rome: 0, delhi: 2, cancun: 4, beijing: 5 };
  const CITY_NAME = { rome: "Rome", delhi: "Old Delhi", cancun: "Cancún and Chichén Itzá", beijing: "Beijing" };

  const safe = (f, d) => { try { const v = f(); return Number.isFinite(v) || v === Infinity ? v : d; } catch (e) { return d; } };
  const want = (k, n) => Math.min(n, safe(LESSONS[k].max, 0));                 // (never more than there is to do)
  // what rank i still asks for (its own list only): [{key, have, need}]
  const unmet = (i) => Object.entries(RANKS[i][2]).map(([k, n]) => ({ k, have: safe(LESSONS[k].get, 0), need: want(k, n) })).filter((x) => x.have < x.need);
  const rankNow = () => { let r = 0; for (let i = 1; i < RANKS.length; i++) { if (unmet(i).length) break; r = i; } return r; };
  // the rank people already playing had before extra lessons existed: sights only
  const rankBySights = () => { let r = 0; for (let i = 1; i < RANKS.length; i++) if (discovered.size >= want("sights", RANKS[i][2].sights || 0)) r = i; return r; };
  const free = () => { try { return !!(typeof Account !== "undefined" && Account.admin); } catch (e) { return false; } };

  let seen = null;                                                               // the highest rank reached on this device: a rank is never taken away
  try { const v = localStorage.getItem(SEEN); seen = v === null ? null : Number(v); } catch (e) { /* storage unavailable */ }
  const rank = () => Math.max(rankNow(), Number.isFinite(seen) ? seen : 0);
  const has = (i) => free() || rank() >= i;
  const cityOk = (c) => has(CITIES[c] || 0);

  const items = (list) => list.map((x) => `${LESSONS[x.k].label} (${x.have}/${x.need})`).join(", ");
  function why(i, what) {
    const nx = Math.min(RANKS.length - 1, rank() + 1), todo = unmet(nx);
    return `🔒 ${what} opens at rank ${RANKS[i][0]} ${RANKS[i][1]}.${i === nx ? "" : ` First reach ${RANKS[nx][0]} ${RANKS[nx][1]}.`} Still to do for ${RANKS[nx][0]}: ${items(todo) || "nothing: it will show in a moment"}. 🎓 Learning shows how.`;
  }
  // true (and a message) if you may not go to this city yet
  function blockCity(c) {
    if (cityOk(c)) return false;
    toast(why(CITIES[c], CITY_NAME[c] || c));
    return true;
  }

  // ---- shut things show a lock; pressing one says what it needs instead of opening
  const lockTitle = new WeakMap();
  function paint() {
    const r = rank(), allOpen = free();
    for (const [id, i] of Object.entries(BUTTONS)) {
      const b = $s(id); if (!b) continue;
      const shut = !allOpen && r < i;
      b.classList.toggle("learn-lock", shut);
      if (!lockTitle.has(b)) lockTitle.set(b, b.title || "");
      b.title = shut ? `Locked: reach rank ${RANKS[i][0]} (see 🎓 Learning). ${lockTitle.get(b)}` : lockTitle.get(b);
    }
    for (const b of document.querySelectorAll("#tv-cities button[data-city]")) {
      const i = CITIES[b.dataset.city] || 0, shut = !allOpen && r < i;
      b.classList.toggle("learn-lock", shut);
      const sm = b.querySelector("small"); if (!sm) continue;
      let note = b.querySelector(".learn-need");
      if (shut && !note) { note = document.createElement("em"); note.className = "learn-need"; sm.after(note); }
      if (note) { if (shut) note.textContent = `🔒 Opens at rank ${RANKS[i][0]} ${RANKS[i][1]} (see 🎓 Learning)`; else note.remove(); }
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button"); if (!b) return;
    const i = BUTTONS[b.id];
    if (i !== undefined && !has(i)) { e.preventDefault(); e.stopImmediatePropagation(); toast(why(i, b.textContent.trim() || "This")); return; }
    const c = b.closest("#tv-cities") && b.dataset.city;
    if (c && !cityOk(c)) { e.preventDefault(); e.stopImmediatePropagation(); blockCity(c); }
  }, true);

  // ---- a new rank: a prize, a sound, and what it opens
  const store = (r) => { seen = r; try { localStorage.setItem(SEEN, String(r)); } catch (e) { /* ignore */ } };
  function check() {
    if (typeof started === "undefined" || !started) return;
    if (!Number.isFinite(seen)) store(rankBySights());                           // people already playing keep what they had (they are not given every prize at once)
    paint();
    const r = rankNow();
    if (r > seen) {
      let prize = 0;
      for (let i = seen + 1; i <= r; i++) prize += RANKS[i][4];
      const [name, icon, , opens] = RANKS[r];
      store(r);
      if (prize) Vitals.coins += prize;
      Sfx.play("unlock");
      toast(`${icon} New rank: ${name}! Now open: ${opens}.${prize ? ` +${prize} denarii` : ""}`);
      paint();
      if ($s("scholar").classList.contains("show")) render();
    }
  }

  const tick = (x) => `${x.have >= x.need ? "✓" : "○"} ${LESSONS[x.k].label}: ${Math.min(x.have, x.need)} of ${x.need}`;
  function render() {
    const r = rank(), nx = r + 1 < RANKS.length ? r + 1 : -1;
    $s("sc-rank").textContent = `${RANKS[r][1]} ${RANKS[r][0]}`;
    $s("sc-count").textContent = free() ? "admin: nothing is locked" : `${discovered.size} of ${sightList().length} sights discovered`;
    const bar = $s("sc-bar"), box = $s("sc-todo"); box.replaceChildren();
    if (nx < 0) { bar.style.width = "100%"; $s("sc-next").textContent = "You have reached the top rank. Keep exploring: there is always more to learn."; }
    else {
      const all = Object.entries(RANKS[nx][2]).map(([k, n]) => ({ k, have: safe(LESSONS[k].get, 0), need: want(k, n) })).filter((x) => x.need > 0);
      const frac = all.length ? all.reduce((a, x) => a + Math.min(1, x.have / x.need), 0) / all.length : 1;
      bar.style.width = Math.round(frac * 100) + "%";
      $s("sc-next").textContent = `To reach ${RANKS[nx][1]} ${RANKS[nx][0]}, which opens ${RANKS[nx][3]}, you need all of these:`;
      for (const x of all) {
        const li = document.createElement("li"), done = x.have >= x.need; li.className = done ? "got" : "";
        li.textContent = tick(x); const sm = document.createElement("small"); sm.textContent = LESSONS[x.k].where; li.append(sm); box.append(li);
      }
    }
    const ul = $s("sc-list"); ul.replaceChildren();
    RANKS.forEach((x, i) => {
      const li = document.createElement("li"), got = has(i);
      li.className = got ? "got" : "lock"; if (i === r) li.classList.add("here");
      const s = document.createElement("span"), b = document.createElement("strong"), sm = document.createElement("small");
      const need = Object.entries(x[2]).map(([k, n]) => [k, want(k, n)]).filter(([, n]) => n > 0).map(([k, n]) => `${LESSONS[k].label}: ${n}`).join(" · ");
      b.textContent = `${x[1]} ${x[0]}`; sm.textContent = `${i === 0 ? "Where everyone starts" : need} · opens: ${x[3]}${x[4] ? ` · prize ${x[4]} denarii` : ""}`;
      s.append(b, sm); li.append(s);
      const tag = document.createElement("span"); tag.className = "sc-tag"; tag.textContent = i === r ? "You are here" : got ? "✓" : "🔒"; li.append(tag);
      ul.append(li);
    });
    const per = $s("sc-cities"); per.replaceChildren();
    const lists = { rome: ROME_LANDMARKS, delhi: DELHI_LANDMARKS, cancun: typeof CANCUN_LANDMARKS !== "undefined" ? CANCUN_LANDMARKS : [], beijing: typeof BEIJING_LANDMARKS !== "undefined" ? BEIJING_LANDMARKS : [] };
    for (const [c, arr] of Object.entries(lists)) {
      const own = arr.filter((l) => !l.home && !l.game), done = own.filter((l) => discovered.has(l.id)).length, li = document.createElement("li");
      li.textContent = `${CITY_NAME[c]}: ${done} of ${own.length} sights${cityOk(c) ? "" : "  🔒"}`; per.append(li);
    }
  }
  const open = () => { check(); render(); openPanel("#scholar"); };

  function bind() {
    const b = $s("btn-scholar"); if (b) b.addEventListener("click", open);
    setInterval(check, 2500);
    setTimeout(paint, 1500);
  }
  return { bind, open, check, rank, has, cityOk, blockCity, RANKS, LESSONS, unmet, get rankName() { return RANKS[rank()][0]; } };
})();
