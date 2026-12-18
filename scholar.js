"use strict";
// Learn to unlock: 🎓 Learning (under You in the menu). What you have learned is how many sights you have discovered (walk up to a landmark and read its story: each new
// sight counts once, in any of the four cities). The more you know, the higher your rank, and each rank opens more: first some games, then Old Delhi, then the online games, then Cancún,
// then Beijing, and so on. Things that are shut show a 🔒 and say what they need; nothing you already have is taken away (you can always leave a city you are in). Admin accounts
// are never locked. The numbers are in RANKS below: change them there. Depends on the globals of game.js (discovered, ALL_LANDMARKS, toast, openPanel), vitals.js, audio.js, account.js.
// This is checked in the page only (the game server does not know ranks), so it is a guide for players, not protection against someone who edits their own browser.

const Scholar = (() => {
  const SEEN = "rome-scholar-rank";
  // [name, icon, sights you need to have discovered, what it opens (shown in the list), prize in denarii]
  const RANKS = [
    ["Visitor", "🧳", 0, "Rome, the shops and jobs, photo missions, the dig and the daily quest", 0],
    ["Pupil", "✏️", 3, "Events (races and trials), instruments and the stable", 50],
    ["Student", "📚", 8, "Old Delhi and its games, and challenging a friend to a race", 100],
    ["Scholar", "🎓", 15, "The online games (duels, races, naval battles), challenging someone, watching matches and tournaments", 200],
    ["Historian", "🏛", 25, "Cancún and Chichén Itzá", 300],
    ["Professor", "🧑‍🏫", 40, "Beijing", 500],
    ["Sage", "🦉", 55, "You know it all: everything is open. More will come as the game grows", 1000],
  ];
  // what each rank number (index in RANKS) must be reached to use a menu button, or to go to a city
  const BUTTONS = {
    "btn-events": 1, "btn-play": 1, "btn-stable": 1,
    "btn-chal-run": 2,
    "btn-online": 3, "btn-chal": 3, "btn-watchm": 3, "btn-tourney": 3,
  };
  const CITIES = { rome: 0, delhi: 2, cancun: 4, beijing: 5 };
  const CITY_NAME = { rome: "Rome", delhi: "Old Delhi", cancun: "Cancún and Chichén Itzá", beijing: "Beijing" };
  const $s = (id) => document.getElementById(id);

  const sights = () => ALL_LANDMARKS.filter((l) => !l.home && !l.game);
  const total = () => sights().length;
  const known = () => { try { return discovered.size; } catch (e) { return 0; } };
  const need = (i) => Math.min(RANKS[i][2], Math.max(0, total()));      // (never more than there is to discover)
  const free = () => { try { return !!(typeof Account !== "undefined" && Account.admin); } catch (e) { return false; } };
  const rankOf = (n) => { let r = 0; for (let i = 0; i < RANKS.length; i++) if (n >= need(i)) r = i; return r; };
  const rank = () => rankOf(known());
  const has = (i) => free() || rank() >= i;

  const cityOk = (c) => has(CITIES[c] || 0);
  function why(i, what) {
    const n = need(i), more = Math.max(0, n - known());
    return `🔒 ${what} opens at rank ${RANKS[i][0]} ${RANKS[i][1]}: discover ${more} more sight${more === 1 ? "" : "s"} (read the story of a landmark to learn it). 🎓 Learning shows how.`;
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
      b.title = shut ? `Locked: reach rank ${RANKS[i][0]} (${need(i)} sights discovered). ${lockTitle.get(b)}` : lockTitle.get(b);
    }
    for (const b of document.querySelectorAll("#tv-cities button[data-city]")) {
      const i = CITIES[b.dataset.city] || 0, shut = !allOpen && r < i;
      b.classList.toggle("learn-lock", shut);
      const sm = b.querySelector("small"); if (!sm) continue;
      let note = b.querySelector(".learn-need");
      if (shut && !note) { note = document.createElement("em"); note.className = "learn-need"; sm.after(note); }
      if (note) { if (shut) note.textContent = `🔒 Rank ${RANKS[i][0]}: discover ${need(i)} sights (you have ${known()})`; else note.remove(); }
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
  let seen = null;
  try { const v = localStorage.getItem(SEEN); seen = v === null ? null : Number(v); } catch (e) { /* storage unavailable */ }
  function check() {
    if (typeof started === "undefined" || !started) return;
    paint();
    const r = rank();
    if (seen === null || !Number.isFinite(seen)) { seen = r; try { localStorage.setItem(SEEN, String(r)); } catch (e) { /* ignore */ } return; }   // (people who were already playing are not given every prize at once)
    if (r > seen) {
      let prize = 0;
      for (let i = seen + 1; i <= r; i++) prize += RANKS[i][4];
      const [name, icon, , opens] = RANKS[r];
      seen = r; try { localStorage.setItem(SEEN, String(r)); } catch (e) { /* ignore */ }
      if (prize) Vitals.coins += prize;
      Sfx.play("unlock");
      toast(`${icon} New rank: ${name}! Now open: ${opens}.${prize ? ` +${prize} denarii` : ""}`);
      if ($s("scholar").classList.contains("show")) render();
    }
  }

  function render() {
    const n = known(), r = rank(), t = total();
    $s("sc-rank").textContent = `${RANKS[r][1]} ${RANKS[r][0]}`;
    $s("sc-count").textContent = `${n} of ${t} sights discovered${free() ? " · admin: nothing is locked" : ""}`;
    const nx = r + 1 < RANKS.length ? r + 1 : -1, bar = $s("sc-bar"), nxt = $s("sc-next");
    if (nx < 0) { bar.style.width = "100%"; nxt.textContent = "You have reached the top rank. Keep exploring: there is always more to read."; }
    else {
      const a = need(r), b = need(nx), p = b > a ? Math.max(0, Math.min(1, (n - a) / (b - a))) : 1;
      bar.style.width = Math.round(p * 100) + "%";
      nxt.textContent = `${b - n} more sight${b - n === 1 ? "" : "s"} to reach ${RANKS[nx][1]} ${RANKS[nx][0]}, which opens: ${RANKS[nx][3]}.`;
    }
    const ul = $s("sc-list"); ul.replaceChildren();
    RANKS.forEach((x, i) => {
      const li = document.createElement("li"), got = has(i);
      li.className = got ? "got" : "lock"; if (i === r) li.classList.add("here");
      const s = document.createElement("span"), b = document.createElement("strong"), sm = document.createElement("small");
      b.textContent = `${x[1]} ${x[0]}`; sm.textContent = `${i === 0 ? "Where everyone starts" : `Discover ${need(i)} sights`} · ${x[3]}${x[4] ? ` · prize ${x[4]} denarii` : ""}`;
      s.append(b, sm); li.append(s);
      const tag = document.createElement("span"); tag.className = "sc-tag"; tag.textContent = i === r ? "You are here" : got ? "✓" : "🔒"; li.append(tag);
      ul.append(li);
    });
    const per = $s("sc-cities"); per.replaceChildren();
    const lists = { rome: ROME_LANDMARKS, delhi: DELHI_LANDMARKS, cancun: typeof CANCUN_LANDMARKS !== "undefined" ? CANCUN_LANDMARKS : [], beijing: typeof BEIJING_LANDMARKS !== "undefined" ? BEIJING_LANDMARKS : [] };
    for (const [c, arr] of Object.entries(lists)) {
      const own = arr.filter((l) => !l.home && !l.game), done = own.filter((l) => discovered.has(l.id)).length, li = document.createElement("li");
      li.textContent = `${CITY_NAME[c]}: ${done} of ${own.length}${cityOk(c) ? "" : "  🔒"}`; per.append(li);
    }
  }
  const open = () => { check(); render(); openPanel("#scholar"); };

  function bind() {
    const b = $s("btn-scholar"); if (b) b.addEventListener("click", open);
    setInterval(check, 2500);
    setTimeout(paint, 1500);
  }
  return { bind, open, check, rank, has, cityOk, blockCity, RANKS, get known() { return known(); }, get rankName() { return RANKS[rank()][0]; } };
})();
