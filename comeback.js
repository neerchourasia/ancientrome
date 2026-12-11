"use strict";
// Bringing players back and bringing new ones in:
//   1. Welcome back: if you were away for a week or more, the next time you play (logged in, not the demo) a gift of denarii is waiting. The longer you were away the bigger it is (BACK).
//      The time of your last visit is kept in the browser (rome-last-visit, renewed every minute you play); the gift is remembered until it is paid, so reloading or logging in loses nothing.
//   2. The weekend: on Saturdays and Sundays the daily gift is double (gifts.js asks Comeback.weekend()).
//   3. The share card: 🖼️ Share card (in the Friends panel, with the invite link) draws a picture of your progress with your invite link on it, to send to friends (shared with the phone's share
//      sheet when there is one, else saved as a picture).
// Depends on vitals.js, account.js, character.js, social.js (the invite link) and the globals of game.js (discovered) at run time.

const Comeback = (() => {
  const LAST = "rome-last-visit", DUE = "rome-comeback-due", DAY = 86400000;
  const BACK = [[7, 300], [14, 600], [30, 1000]];                                    // [days away at least, denarii]
  const weekend = (d = new Date()) => d.getDay() === 0 || d.getDay() === 6;
  const get = (k) => { try { return Number(localStorage.getItem(k)) || 0; } catch (e) { return 0; } };
  const put = (k, v) => { try { if (v) localStorage.setItem(k, String(v)); else localStorage.removeItem(k); } catch (e) { /* storage unavailable */ } };

  // how long since the last visit, once, when the page loads
  const prev = get(LAST), now = Date.now();
  if (prev > 0 && now > prev) {
    const days = (now - prev) / DAY;
    let gift = 0; for (const [d, c] of BACK) if (days >= d) gift = c;
    if (gift && !get(DUE)) put(DUE, gift);
  }
  put(LAST, now);

  let beat = 60;
  function update(dt) {
    beat -= dt;
    if (beat > 0) return;
    beat = 60; put(LAST, Date.now());
    const due = get(DUE);
    if (!due || typeof started === "undefined" || !started || typeof Character === "undefined" || !Character.exists) return;
    if (typeof Account !== "undefined" && (!Account.loggedIn || Account.demo)) return;          // (a gift in the demo would be lost: wait for a real account)
    if (typeof mode !== "undefined" && mode !== "walk") return;
    put(DUE, 0);
    Vitals.coins += due;
    if (typeof Sfx !== "undefined") Sfx.play("coin");
    toast(`👋 Welcome back! You were away for a while: here are ${due} denarii.`);
    if (typeof Account !== "undefined") Account.saveNow(true);
  }

  // the share card: a picture with your progress and your invite link
  function card() {
    const W = 1200, H = 630, c = document.createElement("canvas"); c.width = W; c.height = H;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, W, H); grad.addColorStop(0, "#0b161c"); grad.addColorStop(1, "#1d4f5a");
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    g.fillStyle = "#3ec97c"; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10);
    g.textAlign = "left"; g.fillStyle = "#e2b955"; g.font = "700 30px system-ui, sans-serif"; g.fillText("TIME MACHINE", 60, 90);
    g.fillStyle = "#ffffff"; g.font = "700 64px Georgia, serif";
    g.fillText(String(Character.name || "Player").slice(0, 16), 60, 190);
    g.fillStyle = "#b8d8d0"; g.font = "32px system-ui, sans-serif";
    g.fillText(`${Character.cls ? Character.cls.charAt(0).toUpperCase() + Character.cls.slice(1) : "Explorer"} · walking through history`, 60, 240);
    const sights = typeof discovered !== "undefined" ? discovered.size : 0;
    const stats = [[Math.floor(Vitals.coins), "denarii"], [sights, "places discovered"], [typeof Achievements !== "undefined" ? Achievements.count : 0, "medals"]];
    stats.forEach(([n, label], i) => {
      const x = 60 + i * 370;
      g.fillStyle = "rgba(255,255,255,.08)"; g.fillRect(x, 300, 340, 130);
      g.fillStyle = "#3ec97c"; g.font = "700 56px system-ui, sans-serif"; g.fillText(String(n), x + 24, 372);
      g.fillStyle = "#ffffff"; g.font = "26px system-ui, sans-serif"; g.fillText(label, x + 24, 410);
    });
    const link = typeof Social !== "undefined" && Social.inviteLink ? Social.inviteLink() : location.origin + "/";
    g.fillStyle = "#e2b955"; g.font = "700 34px system-ui, sans-serif"; g.fillText("Come and play with me. It is free:", 60, 505);
    g.fillStyle = "#ffffff"; g.font = "700 38px system-ui, sans-serif"; g.fillText(link.replace(/^https?:\/\//, ""), 60, 560);
    return { canvas: c, link };
  }
  function share() {
    if (typeof Character === "undefined" || !Character.exists) { toast("Make your character first"); return; }
    const { canvas, link } = card();
    canvas.toBlob((blob) => {
      if (!blob) { toast("Could not make the picture"); return; }
      const file = new File([blob], "time-machine-card.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({ files: [file], title: "Time Machine", text: `Come and play with me: ${link}` }).catch(() => { /* cancelled */ });
        return;
      }
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "time-machine-card.png";
      document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast("🖼️ Your card was saved as a picture: send it to a friend with your link.");
    }, "image/png");
  }
  function bind() { const b = document.getElementById("fr-card"); if (b) b.addEventListener("click", share); }

  return { update, bind, weekend, card, get due() { return get(DUE); } };
})();
