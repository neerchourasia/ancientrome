"use strict";
// Story quests: 📖 Story in the menu. Each city tells a real legend from its own tradition in five chapters (not an invented tale): Rome "The Birth of Rome" (Aeneas and Vesta's fire, Romulus and Remus, the Sabine women,
// Castor and Pollux at Lake Regillus, the geese of the Capitol), Old Delhi "The Pandavas' City" (the Mahabharata and Indraprastha), Cancún "The Hero Twins" (the Maya Popol Vuh) and Beijing "Legends of Beijing" (Nezha, the Weaver Girl
// and the Cowherd, Hou Yi and Chang'e, Meng Jiangnu). The legends are retold briefly and are told as legends ("the story says"). Each chapter sends you
// to a famous place; when you stand there the next part of the story is told and you are paid. Finishing a story pays a big reward. The 📖 box shows your chapter and can lead you there
// (the same walking directions as G). Progress is kept in the browser and with your account.
// Depends on vitals.js, the landmarks of each city (by id) and the globals of game.js (LANDMARKS, city, player, startDirections, Narrator).

const Story = (() => {
  const KEY = "rome-story";
  const STORIES = {
    rome: { name: "The Birth of Rome", end: 300, ch: [
      ["vesta", "Romans said their city began with a refugee. When Troy burned, the hero Aeneas fled with his father, his son and the household gods, and Vesta's sacred fire came with him. In the Temple of Vesta, priestesses kept that flame alive for over a thousand years.", 40],
      ["palatine", "One of those priestesses, Rhea Silvia, was said to have borne twin sons of the war god Mars. Thrown into the Tiber, the babies Romulus and Remus were nursed by a she-wolf. On the Palatine Hill, the legend says, Romulus founded Rome in 753 BC.", 50],
      ["forum", "Romulus welcomed outcasts, but his city had few women, so his men carried off daughters of the neighbouring Sabines. Years later the women ran between the two armies fighting in the Forum valley and begged them to make peace. The Romans and the Sabines became one people.", 60],
      ["castor", "Rome became a republic. In a great battle at Lake Regillus, two tall young riders on white horses led the Roman charge. Afterwards they watered their horses at the spring in the Forum and vanished: the divine twins Castor and Pollux. Their temple stands beside that spring.", 80],
      ["capitolium", "Later, Gauls crept up the Capitoline Hill by night. The sacred geese of Juno cackled and woke the soldier Manlius, and the attack failed. So the Romans said their city lived because the gods watched over it. You have followed their legends from Troy to the Capitol.", 150],
    ] },
    delhi: { name: "The Pandavas' City", end: 300, ch: [
      ["d-lahori", "Old Delhi stands on the Yamuna, a river Hindus honour as a goddess, sister of Yama, god of death. Delhi's own tradition reaches back before the Mughals, to the Mahabharata and the lost city of Indraprastha, said to have stood on this river. Begin at the Lahori Gate.", 40],
      ["d-chhatta", "In the epic, the Pandava brothers were given only a wild land, Khandavaprastha, thick with forest and snakes. Krishna and Arjuna helped the fire god Agni burn the forest, and on that ground rose the city of Indraprastha. Walk on to Chhatta Chowk.", 50],
      ["d-diwanaam", "One creature escaped the fire: Maya, the great architect of the asuras. In thanks he built the Pandavas a splendid assembly hall, with floors that looked like water and pools that looked like floor. Their proud cousin Duryodhana fell into a pool, and was laughed at. Go to the Diwan-i-Aam, the hall where emperors met their people.", 60],
      ["d-diwankhas", "Duryodhana never forgot. His uncle Shakuni challenged Yudhishthira, the eldest Pandava, to a game of dice and cheated. Yudhishthira lost his kingdom, his brothers and even his wife Draupadi, and when she was dragged into the hall the god Krishna saved her honour. Go to the Diwan-i-Khas, the hall of private audience.", 80],
      ["d-jama", "The Pandavas spent twelve years in exile and a thirteenth in disguise, then won the great war at Kurukshetra. Many people say Delhi's old fort, the Purana Qila, stands on Indraprastha itself. Empires have risen and fallen on this river since, yet the old story is still told. Climb the steps of the Jama Masjid.", 150],
    ] },
    cancun: { name: "The Hero Twins", end: 300, ch: [
      ["c-castillo", "The Maya of Yucatán honoured Kukulcán, the Feathered Serpent, god of wind and learning. At the equinox the sun still draws a snake of light and shadow down the stairs of his temple. The Maya also told of two heroes, the Hero Twins. Begin at El Castillo.", 40],
      ["c-ballcourt", "The Popol Vuh, a sacred Maya book, tells of Hunahpu and Xbalanque, brilliant ball players. Their noisy games disturbed the lords of the underworld, Xibalba, who had killed their father and uncle at the same game and now summoned the twins. Go to the Great Ball Court.", 50],
      ["c-cenote", "The Maya believed the way to Xibalba led down into the earth: cenotes, the deep sinkholes, were doorways to it, and offerings were thrown in for Chaac, the rain god. The twins crossed rivers of blood and pus without wetting their feet. Go to the Sacred Cenote.", 60],
      ["c-venus", "In Xibalba the lords set deadly trials: the dark house, the house of razors, the cold house, the house of jaguars, the house of fire and the house of bats. The twins outwitted them all and, after dying and being reborn, defeated the lords of death. Go to the Platform of Venus, where the Maya watched the planet.", 80],
      ["c-caracol", "Their work done, the Hero Twins rose into the sky, one as the sun and one as the moon, the Popol Vuh says. At the Caracol observatory Maya astronomers followed the sun, the moon and Venus for centuries. You have followed the twins from the ball court to the stars.", 150],
    ] },
    beijing: { name: "Legends of Beijing", end: 300, ch: [
      ["b-tiananmen", "A folk legend says Beijing was planned as the child god Nezha, with its gates as his head, arms and legs. The Emperor, the Son of Heaven, ruled from this gate by the Mandate of Heaven. Begin at Tiananmen, the Gate of Heavenly Peace.", 40],
      ["b-harmony", "In the old tale Nezha, a boy of great power, killed the son of the Dragon King. To save his parents he gave his body back to them, and the immortal Taiyi made him a new one from lotus flowers. Dragons, the Emperor's symbol, coil round the Hall of Supreme Harmony. Go there.", 50],
      ["b-bridge", "Another legend: the Weaver Girl, a goddess, loved a mortal cowherd. A heavenly queen drew a river of stars, the Milky Way, between them. Once a year, on the seventh night of the seventh month, magpies make a bridge so they can meet. Cross the Seventeen-Arch Bridge.", 60],
      ["b-heaven", "Once, the stories say, there were ten suns. The archer Hou Yi shot nine and saved the world. His wife Chang'e swallowed his magic elixir and floated to the Moon, where a Jade Rabbit still pounds more. Emperors prayed to Heaven here. Walk to the Temple of Heaven.", 80],
      ["b-wall", "The Great Wall has its own legend. A woman named Meng Jiangnu carried winter clothes to her husband, who had been forced to build the Wall. Finding he had died, she wept so bitterly that a part of the wall fell, and his bones were found. At Badaling you have heard Beijing's legends.", 150],
    ] },
  };
  let prog = { rome: 0, delhi: 0, cancun: 0, beijing: 0 };
  const clean = (raw) => { const o = { rome: 0, delhi: 0, cancun: 0, beijing: 0 }; if (raw && typeof raw === "object") for (const c of Object.keys(o)) o[c] = Math.max(0, Math.min(STORIES[c].ch.length, Math.floor(Number(raw[c])) || 0)); return o; };
  try { prog = clean(JSON.parse(localStorage.getItem(KEY) || "null")); } catch (e) { /* storage unavailable */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const tr = (t) => (typeof I18n !== "undefined" && I18n.t ? I18n.t(t) : t);
  const $s = (id) => document.getElementById(id);
  const lmOf = (id) => LANDMARKS.find((l) => l.id === id);
  const done = (c) => prog[c] >= STORIES[c].ch.length;

  function say(text) { toast(text.length > 160 ? text.slice(0, 157) + "..." : text); try { Narrator.say(text, { interrupt: true }); } catch (e) { /* ignore */ } }

  function render() {
    const st = STORIES[city] || STORIES.rome, c = STORIES[city] ? city : "rome", n = prog[c];
    $s("st-title").textContent = `📖 ${tr(st.name)} (${n} ${tr("of")} ${st.ch.length})`;
    const box = $s("st-text"); box.replaceChildren();
    for (let i = 0; i < Math.min(n + 1, st.ch.length); i++) {
      const p = document.createElement("p"); p.className = i < n ? "st-old" : "st-now"; p.textContent = `${i + 1}. ${tr(st.ch[i][1])}`; box.append(p);
    }
    const go = $s("st-go"), lm = n < st.ch.length ? lmOf(st.ch[n][0]) : null;
    go.hidden = !lm; if (lm) go.textContent = `${tr("Show me the way to")} ${tr(lm.name)}`;
    $s("st-done").hidden = n < st.ch.length; $s("st-done").textContent = n >= st.ch.length ? `${tr("You have finished this story")} (${tr("the reward was")} ${st.end} ${tr("denarii")}).` : "";
  }
  function open() { render(); openPanel("#story"); }

  function update() {
    if (typeof started === "undefined" || !started) return;
    const st = STORIES[city]; if (!st || done(city)) return;
    const n = prog[city], lm = lmOf(st.ch[n][0]); if (!lm) return;
    if (mode !== "walk" && mode !== "drive") return;
    const d = Math.hypot(player.x - lm.x, player.z - lm.z), st2 = lm.stand ? Math.hypot(player.x - lm.stand[0], player.z - lm.stand[1]) : Infinity;
    if (d > (lm.r || 20) + 6 && st2 > 14) return;                                           // (near the place, or at the spot the directions lead to)
    const reward = st.ch[n][2];
    prog[city] = n + 1; save(); Vitals.coins += reward; Sfx.play("discover");
    if (prog[city] >= st.ch.length) {
      Vitals.coins += st.end; Sfx.play("medal");
      say(`${tr(st.ch[n][1])} ${tr("The story is finished:")} +${reward + st.end} ${tr("denarii")}!`);
    } else say(tr(st.ch[Math.min(n + 1, st.ch.length - 1)][1]));
    if ($s("story").classList.contains("show")) render();
  }

  function bind() {
    const b = $s("btn-story"); if (b) b.addEventListener("click", open);
    $s("st-go").addEventListener("click", () => {
      const st = STORIES[city]; if (!st || done(city)) return;
      const lm = lmOf(st.ch[prog[city]][0]); closePanels(); if (lm && typeof startDirections === "function") { try { startDirections(lm); } catch (e) { /* ignore */ } }
    });
  }
  return {
    bind, update, open, STORIES,
    snapshot: () => ({ ...prog }),
    restore(raw) { prog = clean(raw); save(); },
    merge(raw) { const o = clean(raw); for (const c of Object.keys(prog)) prog[c] = Math.max(prog[c], o[c]); save(); },
    get finished() { return Object.keys(prog).filter((c) => done(c)).length; }, _prog: () => prog,
  };
})();
