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
    rome: { city: "rome", name: "The Birth of Rome", end: 300, ch: [
      ["vesta", "Romans said their city began with a refugee. When Troy burned, the hero Aeneas fled with his father, his son and the household gods, and Vesta's sacred fire came with him. In the Temple of Vesta, priestesses kept that flame alive for over a thousand years.", 40],
      ["palatine", "One of those priestesses, Rhea Silvia, was said to have borne twin sons of the war god Mars. Thrown into the Tiber, the babies Romulus and Remus were nursed by a she-wolf. On the Palatine Hill, the legend says, Romulus founded Rome in 753 BC.", 50],
      ["forum", "Romulus welcomed outcasts, but his city had few women, so his men carried off daughters of the neighbouring Sabines. Years later the women ran between the two armies fighting in the Forum valley and begged them to make peace. The Romans and the Sabines became one people.", 60],
      ["castor", "Rome became a republic. In a great battle at Lake Regillus, two tall young riders on white horses led the Roman charge. Afterwards they watered their horses at the spring in the Forum and vanished: the divine twins Castor and Pollux. Their temple stands beside that spring.", 80],
      ["capitolium", "Later, Gauls crept up the Capitoline Hill by night. The sacred geese of Juno cackled and woke the soldier Manlius, and the attack failed. So the Romans said their city lived because the gods watched over it. You have followed their legends from Troy to the Capitol.", 150],
    ] },
    delhi: { city: "delhi", name: "The Pandavas' City", end: 300, ch: [
      ["d-lahori", "Old Delhi stands on the Yamuna, a river Hindus honour as a goddess, sister of Yama, god of death. Delhi's own tradition reaches back before the Mughals, to the Mahabharata and the lost city of Indraprastha, said to have stood on this river. Begin at the Lahori Gate.", 40],
      ["d-chhatta", "In the epic, the Pandava brothers were given only a wild land, Khandavaprastha, thick with forest and snakes. Krishna and Arjuna helped the fire god Agni burn the forest, and on that ground rose the city of Indraprastha. Walk on to Chhatta Chowk.", 50],
      ["d-diwanaam", "One creature escaped the fire: Maya, the great architect of the asuras. In thanks he built the Pandavas a splendid assembly hall, with floors that looked like water and pools that looked like floor. Their proud cousin Duryodhana fell into a pool, and was laughed at. Go to the Diwan-i-Aam, the hall where emperors met their people.", 60],
      ["d-diwankhas", "Duryodhana never forgot. His uncle Shakuni challenged Yudhishthira, the eldest Pandava, to a game of dice and cheated. Yudhishthira lost his kingdom, his brothers and even his wife Draupadi, and when she was dragged into the hall the god Krishna saved her honour. Go to the Diwan-i-Khas, the hall of private audience.", 80],
      ["d-jama", "The Pandavas spent twelve years in exile and a thirteenth in disguise, then won the great war at Kurukshetra. Many people say Delhi's old fort, the Purana Qila, stands on Indraprastha itself. Empires have risen and fallen on this river since, yet the old story is still told. Climb the steps of the Jama Masjid.", 150],
    ] },
    cancun: { city: "cancun", name: "The Hero Twins", end: 300, ch: [
      ["c-castillo", "The Maya of Yucatán honoured Kukulcán, the Feathered Serpent, god of wind and learning. At the equinox the sun still draws a snake of light and shadow down the stairs of his temple. The Maya also told of two heroes, the Hero Twins. Begin at El Castillo.", 40],
      ["c-ballcourt", "The Popol Vuh, a sacred Maya book, tells of Hunahpu and Xbalanque, brilliant ball players. Their noisy games disturbed the lords of the underworld, Xibalba, who had killed their father and uncle at the same game and now summoned the twins. Go to the Great Ball Court.", 50],
      ["c-cenote", "The Maya believed the way to Xibalba led down into the earth: cenotes, the deep sinkholes, were doorways to it, and offerings were thrown in for Chaac, the rain god. The twins crossed rivers of blood and pus without wetting their feet. Go to the Sacred Cenote.", 60],
      ["c-venus", "In Xibalba the lords set deadly trials: the dark house, the house of razors, the cold house, the house of jaguars, the house of fire and the house of bats. The twins outwitted them all and, after dying and being reborn, defeated the lords of death. Go to the Platform of Venus, where the Maya watched the planet.", 80],
      ["c-caracol", "Their work done, the Hero Twins rose into the sky, one as the sun and one as the moon, the Popol Vuh says. At the Caracol observatory Maya astronomers followed the sun, the moon and Venus for centuries. You have followed the twins from the ball court to the stars.", 150],
    ] },
    beijing: { city: "beijing", name: "Legends of Beijing", end: 300, ch: [
      ["b-tiananmen", "A folk legend says Beijing was planned as the child god Nezha, with its gates as his head, arms and legs. The Emperor, the Son of Heaven, ruled from this gate by the Mandate of Heaven. Begin at Tiananmen, the Gate of Heavenly Peace.", 40],
      ["b-harmony", "In the old tale Nezha, a boy of great power, killed the son of the Dragon King. To save his parents he gave his body back to them, and the immortal Taiyi made him a new one from lotus flowers. Dragons, the Emperor's symbol, coil round the Hall of Supreme Harmony. Go there.", 50],
      ["b-bridge", "Another legend: the Weaver Girl, a goddess, loved a mortal cowherd. A heavenly queen drew a river of stars, the Milky Way, between them. Once a year, on the seventh night of the seventh month, magpies make a bridge so they can meet. Cross the Seventeen-Arch Bridge.", 60],
      ["b-heaven", "Once, the stories say, there were ten suns. The archer Hou Yi shot nine and saved the world. His wife Chang'e swallowed his magic elixir and floated to the Moon, where a Jade Rabbit still pounds more. Emperors prayed to Heaven here. Walk to the Temple of Heaven.", 80],
      ["b-wall", "The Great Wall has its own legend. A woman named Meng Jiangnu carried winter clothes to her husband, who had been forced to build the Wall. Finding he had died, she wept so bitterly that a part of the wall fell, and his bones were found. At Badaling you have heard Beijing's legends.", 150],
    ] },
    "rome2": { city: "rome", name: "Kronos and the Golden Age", end: 300, ch: [
      ["saturn", "The Greeks told of Kronos, a Titan who overthrew his own father, the sky, to rule the world. Then he learned that one of his children would overthrow him in turn, so he swallowed each baby at birth. The Romans knew him as Saturn, and this is his temple.", 40],
      ["capitolium", "His wife Rhea saved one baby. She hid Zeus on the island of Crete and gave Kronos a stone wrapped in cloth, which he swallowed. Grown up, Zeus made him cough up his brothers and sisters. The Romans called Zeus Jupiter and gave him the greatest temple of all, here on the Capitoline Hill.", 50],
      ["colosseum", "The young gods and the Titans fought a ten-year war for the world, until Zeus won with thunderbolts forged by the Cyclopes. Rome staged its own great battles in the Colosseum: stand where the crowds once roared.", 60],
      ["carcer", "Zeus chained the defeated Titans deep in Tartarus, a prison below the world. Rome's oldest prison, the Carcer, still has its cell dug deep into the rock. Go there.", 80],
      ["saturn", "The Romans told it another way: Saturn, driven out by Jupiter, fled to Italy and hid on the hill by the Forum. He taught people to farm, and his reign was the Golden Age, with no wars and no masters. Every December, at the Saturnalia, the Romans feast, give gifts and turn the world upside down in his honour.", 150],
    ] },
    "rome3": { city: "rome", name: "William Tell", end: 300, ch: [
      ["forum", "The Swiss mountain folk tell of William Tell, a hunter. In the town square of Altdorf a cruel Austrian governor, Gessler, hung his hat on a pole and ordered everyone to bow to it. Tell walked past without bowing. Go to the Forum, a great public square.", 40],
      ["colosseum", "To punish him, Gessler ordered Tell to shoot an apple off his own son's head with a crossbow, in front of the whole town. Tell split the apple. But he had hidden a second bolt, and he said it was for Gessler, had the first one gone wrong. Go to the Colosseum, where crowds once watched.", 50],
      ["carcer", "Furious, Gessler had Tell chained and carried across Lake Lucerne by boat to a dungeon in his castle. Go to the Carcer, Rome's old prison, and imagine the cold stone.", 60],
      ["hercules", "A storm broke on the lake. The boatmen could not steer, so they unchained Tell, the best helmsman around. He steered the boat to a rocky ledge, leapt ashore, kicked the boat back into the waves and vanished. Go to the Temple of Hercules Victor, by the river.", 80],
      ["servian", "Tell waited in a sunken lane that Gessler had to pass, and shot him. The mountain valleys, which had already sworn an oath to be free, rose up, and Switzerland was born. Historians doubt that Tell really lived, but the Swiss still tell his story. Walk to the Servian Wall, an old defence of a free city.", 150],
    ] },
    "delhi2": { city: "delhi", name: "Rama and Ravana", end: 300, ch: [
      ["d-chandni", "Delhi tells the Ramayana every autumn in the Ramlila plays. Prince Rama was about to be crowned king of Ayodhya when a promise forced his father to send him into the forest for fourteen years. His wife Sita and his brother Lakshmana went with him. Begin at Chandni Chowk.", 40],
      ["d-chhatta", "In the forest a golden deer tempted Sita, who asked Rama to catch it. While he chased it, Ravana, the ten-headed king of Lanka, came disguised as a holy man and carried Sita off in his flying chariot. Rama and Lakshmana searched the forest in grief. Go to Chhatta Chowk.", 50],
      ["d-fatehpuri", "Their search led them to the monkey kingdom. Hanuman, the mighty monkey devoted to Rama, leapt across the sea to Lanka, found Sita in a grove, and set Ravana's city on fire with his burning tail. Go to the Fatehpuri Masjid, at the western end of the street.", 60],
      ["d-diwanaam", "In his court Ravana's own brother Vibhishana begged him to give Sita back. Ravana refused, so Vibhishana joined Rama. The monkeys built a bridge of floating stones across the sea to Lanka, and a great war began. Go to the Diwan-i-Aam, a hall where kings heard their counsellors.", 80],
      ["d-lahori", "On the tenth day Rama's arrow struck Ravana down. That day is Dussehra, when Delhi burns tall figures of Ravana. When Rama came home to Ayodhya the people lit rows of lamps: that is the festival of Diwali. Good defeated evil. Finish at the Lahori Gate, near the Red Fort, where the Ramlila is staged.", 150],
    ] },
    "cancun2": { city: "cancun", name: "The People of Maize", end: 300, ch: [
      ["c-castillo", "The Maya book of creation, the Popol Vuh, says that in the beginning there was only the dark sea and the sky. The gods Heart of Sky and the Feathered Serpent spoke, and the earth rose out of the water. The Feathered Serpent is Kukulcán: begin at his pyramid, El Castillo.", 40],
      ["c-cenote", "The gods wanted beings who could speak and praise them. They made animals, but animals can only cry out. So they shaped a person from mud, but he was soft, fell apart and melted in the water. Go to the Sacred Cenote, the deep pool where the Maya believed the water-world began.", 50],
      ["c-columns", "Next the gods carved people out of wood. These wooden people walked and talked, but they had no hearts and no minds, and they forgot their makers. A great flood swept them away, and the monkeys of the forest are said to be what is left of them. Go to the Group of the Thousand Columns.", 60],
      ["c-caracol", "At last the old grandmother Xmucane ground yellow and white maize and the gods made flesh from the dough. These first four men were wise and grateful, and could see everything, even the other side of the world. The gods feared this and breathed a mist over their eyes. Go to El Caracol, the Maya observatory.", 80],
      ["c-venus", "The gods gave each man a wife and the people multiplied, but the world was still dark. They waited for the first sunrise. First the morning star, Venus, climbed the sky, and then the Sun rose and warmed the damp earth. The people sang and burned incense. Finish at the Platform of Venus.", 150],
    ] },
    "beijing2": { city: "beijing", name: "The Monkey King", end: 300, ch: [
      ["b-jingshan", "The Monkey King, Sun Wukong, is the hero of the great Chinese novel Journey to the West. A magic stone on Flower-Fruit Mountain split open and out leapt a monkey. He found a waterfall that hid a cave, leapt through it, and the other monkeys crowned him their king. Climb Jingshan Hill.", 40],
      ["b-lake", "Afraid to die, the monkey sailed far away to find a master. He learned to ride clouds, to change into seventy-two shapes and to live forever. Then he visited the Dragon King under the sea and took his heaviest treasure: an iron staff that grows or shrinks as he wishes. Go to Kunming Lake.", 50],
      ["b-heaven", "The Jade Emperor in Heaven gave the monkey a small job minding the horses. Insulted, he stormed back and called himself the Great Sage, Equal of Heaven. He then ate the peaches of immortality and drank the elixir of life, and fought off a hundred thousand heavenly soldiers. Go to the Temple of Heaven.", 60],
      ["b-wall", "Only Buddha could stop him. The monkey boasted that he could leap to the end of the world, and he flew far and wrote his name on a great pillar. But the pillar was Buddha's finger, and he had never left Buddha's hand. Buddha turned it into a mountain and trapped him for five hundred years. Go to the Great Wall.", 80],
      ["b-bell", "At last the monk Tang Sanzang set him free, on one condition: that he guard the monk on the long road west to fetch the holy scriptures. With the pig Zhu Bajie and the river-ogre Sha Wujing, they beat eighty-one demons, and returned with the scriptures. Finish at the Bell Tower, where temple bells still ring.", 150],
    ] },
  };
  const IDS = Object.keys(STORIES), BASE = ["rome", "delhi", "cancun", "beijing"];          // (BASE: the first story of each city: the ones Achievements counts)
  const blank = () => Object.fromEntries(IDS.map((id) => [id, 0]));
  let prog = blank();
  const clean = (raw) => { const o = blank(); if (raw && typeof raw === "object") for (const id of IDS) o[id] = Math.max(0, Math.min(STORIES[id].ch.length, Math.floor(Number(raw[id])) || 0)); return o; };
  try { prog = clean(JSON.parse(localStorage.getItem(KEY) || "null")); } catch (e) { /* storage unavailable */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) { /* ignore */ } };
  const tr = (t) => (typeof I18n !== "undefined" && I18n.t ? I18n.t(t) : t);
  const $s = (id) => document.getElementById(id);
  const lmOf = (id) => LANDMARKS.find((l) => l.id === id);
  const done = (id) => prog[id] >= STORIES[id].ch.length;
  // the stories of a city, and the one you are following there (the one you picked in the box, else the first you have not finished)
  const inCity = (c) => IDS.filter((id) => STORIES[id].city === c);
  let pick = {};
  try { const o = JSON.parse(localStorage.getItem(KEY + "-pick") || "{}"); if (o && typeof o === "object") pick = o; } catch (e) { /* none */ }
  const cur = (c) => { const l = inCity(c); if (!l.length) return null; const p = pick[c]; return l.includes(p) ? p : (l.find((id) => !done(id)) || l[0]); };

  function say(text) { toast(text.length > 160 ? text.slice(0, 157) + "..." : text); try { Narrator.say(text, { interrupt: true }); } catch (e) { /* ignore */ } }

  function render() {
    const c = inCity(city).length ? city : "rome", sid = cur(c), st = STORIES[sid], n = prog[sid];
    $s("st-title").textContent = `📖 ${tr(st.name)} (${n} ${tr("of")} ${st.ch.length})`;
    const row = $s("st-pick"); row.replaceChildren();
    const list = inCity(c); row.hidden = list.length < 2;
    for (const id of list) {
      const b = document.createElement("button"); b.type = "button"; b.className = id === sid ? "on" : "";
      b.textContent = `${tr(STORIES[id].name)} · ${prog[id]}/${STORIES[id].ch.length}${done(id) ? " ✓" : ""}`;
      b.addEventListener("click", () => { pick[c] = id; try { localStorage.setItem(KEY + "-pick", JSON.stringify(pick)); } catch (e) { /* ignore */ } render(); });
      row.append(b);
    }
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
    const sid = cur(city), st = sid && STORIES[sid]; if (!st || done(sid)) return;
    const n = prog[sid], lm = lmOf(st.ch[n][0]); if (!lm) return;
    if (mode !== "walk" && mode !== "drive") return;
    const d = Math.hypot(player.x - lm.x, player.z - lm.z), st2 = lm.stand ? Math.hypot(player.x - lm.stand[0], player.z - lm.stand[1]) : Infinity;
    if (d > (lm.r || 20) + 6 && st2 > 14) return;                                           // (near the place, or at the spot the directions lead to)
    const reward = st.ch[n][2];
    prog[sid] = n + 1; save(); Vitals.coins += reward; Sfx.play("discover");
    if (prog[sid] >= st.ch.length) {
      Vitals.coins += st.end; Sfx.play("medal");
      if (pick[city] === sid) { delete pick[city]; try { localStorage.setItem(KEY + "-pick", JSON.stringify(pick)); } catch (e) { /* ignore */ } }   // (on to the next story of the city, if there is one)
      say(`${tr(st.ch[n][1])} ${tr("The story is finished:")} +${reward + st.end} ${tr("denarii")}!${inCity(city).some((id) => !done(id)) ? " " + tr("There is another story here: see 📖 Story.") : ""}`);
    } else say(tr(st.ch[Math.min(n + 1, st.ch.length - 1)][1]));
    if ($s("story").classList.contains("show")) render();
  }

  function bind() {
    const b = $s("btn-story"); if (b) b.addEventListener("click", open);
    $s("st-go").addEventListener("click", () => {
      const sid = cur(city), st = sid && STORIES[sid]; if (!st || done(sid)) return;
      const lm = lmOf(st.ch[prog[sid]][0]); closePanels(); if (lm && typeof startDirections === "function") { try { startDirections(lm); } catch (e) { /* ignore */ } }
    });
  }
  return {
    bind, update, open, STORIES,
    snapshot: () => ({ ...prog }),
    restore(raw) { prog = clean(raw); save(); },
    merge(raw) { const o = clean(raw); for (const c of Object.keys(prog)) prog[c] = Math.max(prog[c], o[c]); save(); },
    get finished() { return BASE.filter((c) => done(c)).length; },            // (the four first stories, one for each city: the achievements are about these)
    get total() { return IDS.filter((c) => done(c)).length; }, _prog: () => prog,
  };
})();
