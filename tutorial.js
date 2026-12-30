/* GRUMPSTONE – interaktivní tutoriál (KMSU-24).
   Hraje se skutečná hra „1 hráč + počítač“: hráč = Thorne (assassin), soupeř = Conrad (počítač).
   Průvodce (bublina + zvýraznění) vede krok za krokem; kostky, karty osudu, orčí karty a boss jsou „nachystané“,
   aby se každý krok spolehlivě povedl. Vše přes veřejné rozhraní window.GS – v game.js žádné háčky nejsou potřeba.
   Uložená hra hráče se před tutoriálem zazálohuje a po jeho skončení (i po zavření stránky) obnoví. */
(function () {
  'use strict';
  const SK = 'grumpstone_save', BK = 'grumpstone_tut_backup';
  let pendingRestore = null;
  function restoreSave() {
    try {
      const b = localStorage.getItem(BK); if (b == null) return;
      pendingRestore = b;
      if (b === '__none__') localStorage.removeItem(SK); else localStorage.setItem(SK, b);
      localStorage.removeItem(BK);
    } catch (e) {}
  }
  // pojistka: kdyby po ukončení tutoriálu ještě doběhl nějaký odložený save() tutoriálové hry, vrátíme zálohu znovu
  function guardRestore() {
    [400, 1500, 4000].forEach(ms => setTimeout(() => { try {
      if (pendingRestore == null || (T && T.on)) return; const cur = localStorage.getItem(SK);
      if (cur && cur.indexOf('"tutorial":') >= 0) { if (pendingRestore === '__none__') localStorage.removeItem(SK); else localStorage.setItem(SK, pendingRestore); }
    } catch (e) {} }, ms));
  }
  restoreSave(); // tutoriál přerušený zavřením stránky → vrátit původní uloženou hru (běží ještě před game.js)

  const AI = 0, HU = 1; // počítač hraje jako první hráč, ty jako poslední → kolo uzavíráš ty a točíš orčí ruletu
  const R = { train: 'zlatobreh', work: 'zelezny_brod', heal: 'zelena_koruna', port: 'sedy_pristav', boss: null, bossId: null, sea: null };
  const BOSS_PREF = ['b40', 'b41', 'b38', 'b35', 'b34', 'b29', 'b31'];
  const SEA_PREF = ['ostrov_prani', 'mlzny_ostrov', 'krvavy_utes', 'ostrov_supinakuv', 'palmova_zatoka', 'vez_kouzla'];
  let T = null;
  const $ = id => document.getElementById(id);
  const q = s => document.querySelector(s);
  const S = () => window.GS && GS.S;
  const me = () => S() && S().players[HU];
  const nm = id => (GS.BY_ID[id] || {}).name || id;
  const nb = id => [...(GS.ADJ[id] || [])];
  const isSet = id => ['city', 'village'].includes((GS.BY_ID[id] || {}).type);
  const vis = el => !!(el && el.isConnected && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
  const panelOpen = () => !$('panel').classList.contains('hidden');
  const panelAt = id => panelOpen() && $('panel-name').textContent === nm(id);
  const tok = id => q(`#tokens .token[data-id="${id}"]`);
  const myTurn = () => !!S() && S().cur === HU && !S().orc && !S().npc;
  const clickQ = s => { const e = q(s); if (e) e.click(); return !!e; };
  const bossName = () => R.bossId && GS.BOSS_BY_ID[R.bossId] ? GS.BOSS_BY_ID[R.bossId].name : 'boss';

  // ---------- příprava hry ----------
  function ensureAb(id, a) { const s = S(); const L = s.abilities[id] = s.abilities[id] || []; if (!L.includes(a)) { L.unshift(a); if (L.length > 6) L.pop(); } }
  function log(t) { const s = S(); s.log.push({ t, r: true }); }
  function placeTutorialBoss() {
    const s = S(), p = me(); if (R.boss) return;
    const heal = R.heal;
    let cands = ['chram_slunce', 'rybniky'].filter(id => nb(p.loc).includes(id) && nb(id).includes(heal));
    if (!cands.length) cands = nb(p.loc).filter(id => !isSet(id) && nb(id).some(isSet));
    if (!cands.length) cands = nb(p.loc);
    const loc = cands[0];
    const act = Object.entries(s.bosses || {}).filter(([, st]) => st && st.active && !st.dead);
    act.filter(([, st]) => st.loc === loc).forEach(([id, st]) => { // obsazeno jiným bossem → přestěhovat ho dál
      const occ = new Set([...act.map(([, x]) => x.loc), ...s.players.map(x => x.loc)]);
      const far = Object.keys(GS.BY_ID).filter(x => !isSet(x) && !occ.has(x) && x !== loc && !nb(loc).includes(x) && !nb(p.loc).includes(x));
      if (far.length) st.loc = far[0];
    });
    const busy = new Set(act.map(([id]) => id));
    const id = BOSS_PREF.find(b => GS.BOSS_BY_ID[b] && !busy.has(b)) || BOSS_PREF[0];
    GS.placeBoss(id, loc, HU); s.bossSlots = s.bossSlots || {}; s.bossSlots[HU] = [...new Set([...(s.bossSlots[HU] || []), id])];
    R.boss = loc; R.bossId = id; ensureAb(heal, 'krcma');
    log(`🎓 Tutoriál: kousek od tebe řádí boss ${GS.BOSS_BY_ID[id].name} – ${nm(loc)}.`); GS.renderAll();
  }
  function pickSea() { const p = me(); if (R.sea && (GS.shipOf(p) || p.loc === R.sea)) return R.sea;
    const ok = SEA_PREF.filter(id => GS.BY_ID[id] && id !== p.loc);
    R.sea = ok.find(id => GS.moveKind(p, id) === 'ship' && !GS.bossAt(id)) || ok.find(id => GS.moveKind(p, id) === 'ship') || ok[0];
    return R.sea; }
  function rig() { // nachystané události podle stavu hry (nezávisle na tom, na kterém kroku průvodce je)
    const s = S(); if (!s) return;
    if (s.orc && !s.orc.spin && T.rigOrc !== s.orc.round) { T.rigOrc = s.orc.round;
      if (s.orc.round === 1) { GS.forceHead(2); GS.forceOrc('porada_magu'); GS.forceEvent('krasny_den'); }
      else if (s.orc.round === 2) { GS.forceHead(1); GS.forceOrc('spal_jako_dudek'); GS.forceEvent('zisk_more'); }
      else { GS.forceOrc('orkove_spi'); } }
    if (s.round === 2 && s.cur === HU && !s.orc && !R.boss) placeTutorialBoss();
  }

  // ---------- akce „Přeskočit“ (udělá krok za hráče) ----------
  function autoMove(id) { if (panelOpen()) GS.closePanel(true); GS.moveTo(id); }
  function autoUse(aid, opt) { GS.openPanel(me().loc); clickQ(`#panel-cards .acard[data-ability="${aid}"]`); if (opt) clickQ(`#panel-cards button[data-opt="${opt}"]`); clickQ('#btn-confirm'); }
  function autoNpc() { const s = S();
    for (let k = 0; k < 12 && s.npc; k++) { const N = s.npc, c = GS.NPC.find(x => x.id === N.id), p = s.players[s.cur];
      if (!N.pick) { GS.npcPick(GS.npcOptions(c, p)[0].key); continue; }
      if (!N.res) { const o = GS.npcOptions(c, p).find(x => x.key === N.pick); if (o && o.mode === 'dice') GS.npcRoll(1 + Math.floor(Math.random() * 6)); else GS.npcDecide(0); continue; }
      if (N.offer) { GS.npcQuest(false); continue; }
      GS.finishNpc(); } }
  function autoOrc(stage) { const O = S().orc; if (!O) return;
    if (!O.spin) GS.orcAct('spin');
    const A = S().orc && S().orc.ask; if (A && A.k === 'variant') GS.orcAct('choose', A.opts[0][0]);
    if (stage === 'ok' && S().orc && !S().orc.ask) GS.orcAct('ok'); }
  function autoBoss() { if (!S().combat) autoUse('boss'); const C = S().combat; let k = 0;
    while (C && C.F && !C.F.done && k++ < 8) { GS.unforce(); GS.force([4, 4, 3]); GS.combatRoll(6); } GS.unforce(); }

  // ---------- cíle zvýraznění ----------
  function goTarget(id) { if (panelAt(id)) return $('btn-march'); if (panelOpen()) return $('panel-close'); return tok(id); }
  function useTarget(aid, opt) {
    if (!panelAt(me().loc)) return panelOpen() ? $('panel-close') : tok(me().loc);
    const card = q(`#panel-cards .acard[data-ability="${aid}"]`); if (!card) return null;
    if (!card.classList.contains('sel')) return card;
    if (opt) { const b = q(`#panel-cards button[data-opt="${opt}"]`); if (b && !b.classList.contains('on')) return b; }
    return $('btn-confirm');
  }
  const npcTarget = () => q('#npc:not(.hidden) #npc-continue:not(.hidden)') || q('#npc:not(.hidden) .npc-stage .gdie:not([disabled])') || q('#npc:not(.hidden) .npc-stage button:not([disabled])') || q('#npc:not(.hidden) .npc-ch:not([disabled])');
  const endTarget = () => S().npc ? npcTarget() : vis($('btn-end-panel')) ? $('btn-end-panel') : $('btn-end');
  const orcTarget = () => { const sp = $('orc-spin'); if (sp && !sp.disabled) return sp; return q('#orc .orc-opt') || $('orc-ok'); };
  const card = () => q(`#players .pcard:nth-child(${HU + 1})`);

  // ---------- texty ----------
  function abilityGlossary() {
    const A = GS.ABILITIES, order = ['krcma', 'lecitel', 'alchymista', 'zbrojmistr', 'knihovna', 'spolecensky', 'prace', 'arena', 'herna', 'kovarna', 'trziste', 'cerny_trh', 'mount', 'svatyne', 'vestkyne', 'cech', 'zpoved', 'mucirna', 'explore', 'zabrat', 'uhranuti', 'pomluvy'];
    const keys = [...order.filter(k => A[k]), ...Object.keys(A).filter(k => !order.includes(k) && !A[k].eventOnly && k !== 'boss' && (k !== 'ohniste' || GS.isFrozen()))];
    return `<div class="tut-ab">${keys.map(k => `<div><b>${A[k].name}</b> – ${A[k].text}</div>`).join('')}</div>`;
  }
  const STEPS = [
    { id: 'intro', title: 'Vítej v Grumpstonu!', place: 'bottom',
      text: () => `Tohle je cvičná hra. <b>Ty hraješ za assassina Thorna</b>, proti tobě stojí <b>Conrad Grumpstone</b>, kterého ovládá počítač.<br>Projdeme spolu všechno důležité: pochody, schopnosti lokací, trénink, léčení, kartu osudu, souboj s bossem, orčí ruletu, plavbu lodí a Grumpstone body. Kostky a karty jsou v tutoriálu <b>nachystané</b>, aby se každý krok povedl.<br><br><b>Dál ▶</b> / <b>◀ Zpět</b> listují, <b>⏭ Přeskočit</b> udělá krok za tebe, <b>–</b> průvodce zmenší a <b>✕</b> tutoriál ukončí. Tvoje uložená hra zůstane nedotčená.` },
    { id: 'setup', title: 'Jak začít hru', target: card,
      text: `V normální hře klepneš na úvodní obrazovce na <b>Začít hru</b> a vybereš režim: <b>více hráčů u jednoho zařízení</b>, <b>1 hráč + počítač</b> (1–5 soupeřů) nebo <b>online hru</b> přes odkaz.<br>Pak si každý hráč vybere jméno, barvu a <b>hrdinu</b>. Hrdina má třídu (tank, assassin, kouzelník, diplomat…), přesvědčení (dobrý, neutrální nebo zlý, podle toho třeba smí na určitou loď) a vlastní balíček bojových karet.<br>Všichni začínají v <b>Telgarionu</b> s 10 ❤️, 5 🪙, karmou 0 a levelem 1. Tady je hrdina vybraný za tebe, tvoje karta je zvýrazněná.` },
    { id: 'stats', title: 'Vlastnosti hrdiny', target: () => q(`#players .pcard:nth-child(${HU + 1}) .hstats`) || card(),
      text: `⚔️ <b>Boj</b>: síla útoku (útočí jím assassini, lovci a bojovníci).<br>🛡️ <b>Obrana</b>: chrání tě v souboji, tankové jí i útočí.<br>🔮 <b>Inteligence</b>: magie, útočí jí kouzelníci a řeší se jí magické úkoly.<br>💬 <b>Charisma</b>: vyjednávání, „bojují“ jím diplomaté.<br><br>Každý hrdina má <b>hlavní vlastnost</b> (zvýrazněná, u Thorna Boj). Jen tu můžeš placeně trénovat: 3 🪙 za +1, <b>jednou za level</b>. Vedlejší vlastnosti rostou samy o +1 na levelu 3, 5, 7…<br>Na kartě vidíš i ❤️ životy, 🪙 zlaťáky, ☯️ karmu a ⭐ level (každých 10 zkušeností je další level, nejvýš 10).` },
    { id: 'items', title: 'Předměty', target: card,
      text: `Předměty koupíš v kovárně, na tržišti nebo na černém trhu, najdeš je při prozkoumávání a dostaneš je od bossů. Hrdina může mít na sobě <b>až 3 předměty</b> a <b>staty všech se mu sčítají</b> (třeba +1, +1 a +2 = +4). Další předměty nosí v brašně.<br>Nosit smí jen předměty své třídy: magické kouzelníci, obranné tankové, bojové assassini a rychlí bojovníci, charismatické diplomaté.` },
    { id: 'march', title: 'Tvůj tah: pochody', target: () => $('tb-steps'),
      text: `Na tahu máš <b>2 pochody</b> (počítadlo nahoře). Jeden pochod je přesun na <b>sousední lokaci</b> po cestě, nebo „Zůstat“.<br>Po každém pochodu smíš jednou využít <b>schopnost lokace</b>, kde stojíš (potvrdíš zeleným ✔). Neplatí to tam, kde jsi tah začal. Za tah jsou to tedy nejvýš 2 akce. Mount (od levelu 3 a 2 GB, stojí 10 🪙) přidá třetí krok.<br>Na konci tahu si vždy táhneš <b>NPC kartu</b>.` },
    { id: 'map', title: 'Mapa', target: () => $('board-wrap'), place: 'bottom',
      text: `🏰 <b>Města</b> mají 5–6 schopností, 🏡 <b>vesnice</b> 4–5. V každé hře se rozdají náhodně (jen Telgarion má vždy mounta, Lunohvězd knihovnu, Rudohrad kovárnu…).<br>🌲 Lesy, ⛰️ hory, 🏚️ ruiny a jiná divoká místa nabízejí <b>Prozkoumat</b> (hod kostkou na nález).<br>Od 2. kola se objevují <b>bossové</b>. Na mořské ostrovy se dostaneš jen <b>lodí</b> z přístavu.<br>Mapu posouváš prstem, ＋/－ zvětšuje a ◎ ukáže, kde stojíš.` },
    { id: 'go1', title: 'První pochod', go: () => R.train, target: () => goTarget(R.train),
      text: () => `Vyraz do města <b>${nm(R.train)}</b>. Klepni na něj na mapě a v okně lokace zvol <b>🥾 Pochodovat sem</b>.`,
      doText: () => `Klepni na ${nm(R.train)} → 🥾 Pochodovat sem`, wait: () => me().loc === R.train, auto: () => autoMove(R.train) },
    { id: 'abilities', title: 'Schopnosti lokací', target: () => panelOpen() ? $('panel-cards') : null, place: 'top',
      text: () => `Okno lokace ukazuje její karty schopností. Tady je přehled všech, co ve hře potkáš:${abilityGlossary()}<small>Zabrat území, Uhranutí a Pomluvy jsou zvláštní akce silných bojovníků, kouzelníků a charismatiků (vlastnost 5+). Boss na lokaci se vyzývá také jako akce lokace.</small>` },
    { id: 'train', title: 'Trénink vlastnosti', use: 'zbrojmistr', target: () => useTarget('zbrojmistr', 'boj'),
      text: `Tady sídlí <b>Zbrojmistr</b>, který trénuje Boj a Obranu. Thorne je assassin a jeho hlavní vlastnost je Boj.<br>Kouzelníci trénují Inteligenci v <b>Knihovně</b>, diplomaté Charisma na <b>Společenské události</b> a tankové Obranu u Zbrojmistra.`,
      doText: 'Klepni na kartu Zbrojmistr → vyber Boj → potvrď zeleným ✔ (3 🪙)', wait: () => (me().train.boj || 0) >= 1, auto: () => autoUse('zbrojmistr', 'boj') },
    { id: 'go2', title: 'Druhý pochod', go: () => R.work, target: () => goTarget(R.work),
      text: () => `Boj máš o 1 vyšší. Teď pokračuj do sousedního města <b>${nm(R.work)}</b>.`,
      doText: () => `Klepni na ${nm(R.work)} → 🥾 Pochodovat sem`, wait: () => me().loc === R.work, auto: () => autoMove(R.work) },
    { id: 'work', title: 'Vydělej si', use: 'prace', target: () => useTarget('prace'),
      text: `Zlato potřebuješ na trénink, léčení, lodě i předměty. Využij <b>Práci</b>: ve městě dostaneš +3 🪙, ve vesnici +2 🪙.`,
      doText: 'Klepni na kartu Práce → potvrď ✔', wait: () => (me().loc === R.work && !S().canUse) || !myTurn(), auto: () => autoUse('prace') },
    { id: 'end1', title: 'Konec tahu', end: true, target: endTarget,
      text: `Obě akce i oba pochody máš za sebou. Klepni na <b>Ukončit tah</b>.`,
      doText: 'Klepni na Ukončit tah', wait: () => !!S().npc || S().cur !== HU || !!S().orc, auto: () => GS.endTurn() },
    { id: 'npc', title: 'NPC karta', place: 'top', target: npcTarget,
      text: `Na konci každého tahu potkáš postavu z balíčku NPC. Vyber, jak situaci vyřešíš: ⚔️ <b>Boj</b>, 💬 <b>Charisma</b> nebo 🔮 <b>Magie</b> (u každé volby vidíš, co se hází), případně se rozhodneš mezi dvěma možnostmi.<br>O úspěchu rozhodne hod kostkou; u každé volby vidíš <b>obtížnost</b> slovně (Snadný, Střední, Těžký) a <b>odměnu</b> – čím těžší úkol, tím menší šance. Šestka vždy uspěje, 1–2 vždy selže. Úspěch přinese zlato a zkušenosti a někdy nabídku cestovního úkolu, neúspěch stojí životy.`,
      doText: 'Dohraj NPC kartu a klepni na Pokračovat', wait: () => !S().npc && (!!S().orc || S().cur !== HU), auto: autoNpc },
    { id: 'orc1', title: 'Konec kola: orčí ruleta', place: 'top', target: orcTarget,
      text: `Když poslední hráč dokončí tah, kolo končí a <b>roztáčí se orčí ruleta</b>. Točí ten, kdo kolo uzavřel (teď ty). Nahoře vidíš <b>měřítko orské hrozby</b> 0–10.<br>Klepni na kámen <b>Grumpstone</b> nebo na <b>Roztočit!</b> a celá ruleta se roztočí. Hlava, která se zastaví <b>nahoře pod ukazatelem</b>, přidá hrozbu: dudlík 0 · vyplazený jazyk 0,5 · normální výraz 1 · nůž v puse 1,5 · řev 2 · ohnivé oči 3. Jakmile hrozba dosáhne <b>10</b>, místo orčí karty přijde <b>orčí invaze</b>.`,
      doText: 'Klepni na prostřední kámen ROZTOČ', wait: () => !!S().orc && !!S().orc.spin && !GS.orcAnimating() || !S().orc && S().round > 1, auto: () => autoOrc('spin') },
    { id: 'orccard', title: 'Orčí karta a hlasování', place: 'top', target: orcTarget,
      text: `Po roztočení se táhne <b>orčí karta</b>, tentokrát <b>Porada mágů</b>. Kdo o kartě rozhoduje:<ul><li>🔮 magické karty (Porada mágů): hrdinové s <b>Inteligencí 4+</b></li><li>💬 diplomatické karty (Dluh koruně): <b>Charisma 4+</b></li><li>🛡️ Orkové jsou za humny: <b>tankové</b></li><li>🍺 Orčí šarvátka: hlasují <b>všichni</b>, ale nikdo pro sebe</li><li>🗡️ Bratrstvo stínů: aspoň polovina stolu musí zaplatit 3 🪙, pak bonus volí bojovníci s <b>Bojem 5+</b></li></ul>Je-li voličů víc, hlasuje se a při remíze rozhodne los. Když podmínku nesplní nikdo, rozhoduje hráč, který točil ruletu.<br>Ani ty, ani Conrad nemáte Inteligenci 4, takže <b>rozhoduješ ty</b>.`,
      doText: 'Vyber jednu z možností na kartě', wait: () => !S().orc || (!!S().orc.spin && !S().orc.ask), auto: () => autoOrc('choose') },
    { id: 'orcend', title: 'Co se vyhodnotí na konci kola', place: 'top', target: () => $('orc-ok'),
      text: `Efekt orčí karty platí v <b>příštím kole</b> (připomínku najdeš pod měřítkem hrozby). Na přelomu kol se dále:<ul><li>vyúčtují karty s úkolem (např. Dluh koruně: kdo nestihl odstranit bosse, ztrácí GB i zlato),</li><li>skončí efekt karty osudu,</li><li>od 2. kola dostane každý hráč <b>bosse podle svého levelu</b> a poražení bossové se po 8 kolech vracejí.</li></ul>Při <b>orčí invazi</b> (hrozba 10) bojují všichni hrdinové proti orčí armádě. Výhra znamená plné zdraví a odměnu (poprvé +2 GB), prohra 5 ❤️, −1 GB a −3 🪙. Hrozba se pak vynuluje.`,
      doText: 'Klepni na ✔ Přečteno – další kolo', wait: () => !S().orc, auto: () => autoOrc('ok') },
    { id: 'event', title: 'Karta osudu', place: 'top', target: () => vis($('ev-read')) && q('#ev-card.flipped') ? $('ev-read') : q('#event:not(.hidden) #ev-card'),
      text: `Od 2. kola se na začátku každého kola otočí <b>karta osudu</b>: událost, která platí <b>jen v tomto kole</b> pro všechny. Každá karta přijde nejvýš jednou za hru. Někdy pomůže (Krásný to den! = každý +3 🪙), jindy uškodí (Černá smrt, Královský výběrčí…).`,
      doText: 'Klepni na kartu, otoč ji, přečti efekt a dej ✔ Přečteno', wait: () => S().round >= 2 && !GS.eventOpen(), auto: () => GS.closeEvent() },
    { id: 'aiturn', title: 'Tah soupeře', place: 'bottom',
      text: `Teď hraje počítač, tedy Conrad. Sleduj jeho figurku na mapě a zápisy v kronice výpravy. Až dohraje, jsi na řadě ty.`,
      doText: 'Počkej, až Conrad dohraje…', wait: () => S().round >= 2 && myTurn() },
    { id: 'boss', title: 'Bossové', target: () => tok(R.boss),
      text: () => `Na mapě se objevili bossové (žetony s portréty). Od 2. kola přijde každému hráči jeden boss podle jeho levelu: level 1–2 stupeň I, level 3–5 stupeň II, level 6+ stupeň III.<br>Kousek od tebe řádí <b>${bossName()}</b> (${nm(R.boss)}). Na kartě bosse uvidíš jeho štíty, životy, obranu a útok v jednotlivých kolech a odměnu.` },
    { id: 'goboss', title: 'Za bossem!', go: () => R.boss, target: () => goTarget(R.boss),
      text: () => `Pochoduj na <b>${nm(R.boss)}</b>.`, doText: () => `Klepni na ${nm(R.boss)} → 🥾 Pochodovat sem`, wait: () => me().loc === R.boss, auto: () => autoMove(R.boss) },
    { id: 'bossinfo', title: 'Jak probíhá souboj s bossem', place: 'top', target: () => q('#panel-cards .acard[data-ability="boss"]'),
      text: `<ol><li>Souboj má <b>3 kola</b>. V každém zahraješ jednu náhodnou kartu ze svého bojového balíčku (útok / obrana).</li><li><b>Tvůj útok</b> = hlavní vlastnost + útok karty + 🎲, a +1, když tvůj způsob boje odpovídá zaměření bosse. Musí přesáhnout <b>obranu bosse</b> v tom kole. O kolik ji přesáhne, tolik zranění dáš: nejdřív do 🛡️ štítů, pak do ❤️ životů.</li><li>Pak útočí boss: jeho útok + 🎲 proti tvé Obraně + obraně karty. O rozdíl přijdeš o životy.</li><li>Kostka „osud“ spouští zvláštní schopnosti bosse.</li><li>Když srazíš štíty i životy na 0, vyhráváš odměnu. Přežije-li boss 3 kola, zranění mu zůstanou a můžeš ho dorazit později. Když klesneš na 0 ❤️, příští tah odpočíváš.</li><li>V boji smíš vypít jeden 🧪 léčivý lektvar (+4 ❤️).</li></ol>` },
    { id: 'fight', title: 'Do boje!', use: 'boss', place: 'top',
      target: () => S().combat ? ($('cb-die') && !$('cb-die').disabled ? $('cb-die') : q('#combat .cb-offers .btn') || $('cb-close')) : useTarget('boss'),
      enter: () => { GS.unforce(); GS.forceCards(['thorne5', 'thorne2', 'thorne3']); GS.force([6, 4, 4, 3, 6, 4, 4, 3, 6, 4, 4, 3]); },
      text: `Vyber kartu bosse a potvrď ✔. V každém kole pak klepni na kostku: hodíš ty a současně boss.`,
      doText: 'Karta bosse → ✔ → v každém kole klepni na kostku', wait: () => !!(S().combat && S().combat.F && S().combat.F.done) || (!S().combat && R.bossId && S().bosses[R.bossId] && S().bosses[R.bossId].dead), auto: autoBoss },
    { id: 'won', title: 'Vítězství!', place: 'top', target: () => $('cb-close'),
      text: () => `Boss padl! Za bosse stupně I dostáváš <b>1 Grumpstone bod</b>, zlato a zkušenosti (stupeň II dává 2 GB, stupeň III 3 GB). Poražený boss se po 8 kolech vrátí na své místo.`,
      doText: 'Klepni na Pokračovat', wait: () => !S().combat, auto: () => GS.closeCombat() },
    { id: 'gb', title: 'Grumpstone body (GB)', place: 'top',
      text: () => `<b>GB jsou vítězné body</b>, teď jich máš <b>${me().gp || 0}</b>. Kdo jich první nasbírá <b>30</b>, získá <b>Finální výzvu</b>: na začátku svého dalšího tahu vyzve jiného hráče na souboj a útočí první. Výhra znamená vítězství v celé hře, při prohře mu obránce sebere 5 GB. (Když hraješ sám, 30 GB je rovnou vítězství.)<br><b>Jak GB získat:</b><ul><li>👹 porazit bosse na mapě: stupeň I = 1 GB, II = 2 GB, III = 3 GB,</li><li>🃏 uspět u NPC karty s bossem: +2 GB,</li><li>📜 splnit cestovní úkol z NPC karty: úkol od NPC bosse 2–3 GB, některé významné úkoly +1 GB,</li><li>🪓 odrazit orčí invazi: odměny se střídají (+2 GB, předmět, 6 🪙, zkušenost),</li><li>🏁 ubránit se ve Finální výzvě: +5 GB od vyzyvatele.</li></ul><b>GB se dají i ztratit:</b> prohraná invaze −1 GB a některé orčí karty (Porada mágů, Dluh koruně, Orkové jsou za humny, Orkové vypleňují vesnice).` },
    { id: 'goheal', title: 'Léčení', go: () => R.heal, target: () => goTarget(R.heal),
      text: () => `Boss tě pocuchal (❤️ ${me().hp}/10). Pochoduj do města <b>${nm(R.heal)}</b>, je tam krčma.`,
      doText: () => `Klepni na ${nm(R.heal)} → 🥾 Pochodovat sem`, wait: () => me().loc === R.heal, auto: () => autoMove(R.heal) },
    { id: 'heal', title: 'Krčma', use: 'krcma', target: () => useTarget('krcma'),
      enter: () => { const p = me(); if (p.hp >= 10) { p.hp = 7; log('🎓 Tutoriál: pro ukázku léčení máš 7 ❤️.'); GS.renderAll(); } },
      text: `V <b>krčmě</b> se za 1 🪙 vyléčíš do plných životů (bez peněz jen napůl). Léčit se dá i u <b>Léčitele</b> (1 🪙 = +4 ❤️) a 🧪 lektvarem od <b>Alchymisty</b> (pije se jen v boji).`,
      doText: 'Klepni na kartu Krčma → potvrď ✔', wait: () => (me().loc === R.heal && !S().canUse) || !myTurn(), auto: () => autoUse('krcma') },
    { id: 'end2', title: 'Konec tahu', end: true, target: endTarget,
      text: `Výborně, máš plné zdraví. Ukonči tah a zahraj NPC kartu.`,
      doText: 'Ukončit tah → dohrát NPC kartu', wait: () => !S().npc && (!!S().orc || S().round >= 3), auto: () => { if (!S().npc) GS.endTurn(); autoNpc(); } },
    { id: 'orc2', title: 'Ruleta znovu', place: 'top', target: () => orcTarget() || $('orc-ok'),
      text: `Orčí ruleta se točí na konci <b>každého</b> kola. Roztoč ji, přečti kartu a pokračuj. Tentokrát vyjde <b>Včera jsi spal jako Dudek</b>: v příštím kole má každý 1 pochod a 1 akci lokace navíc.`,
      doText: 'ROZTOČ → ✔ Přečteno – další kolo', wait: () => S().round >= 3 && !S().orc, auto: () => autoOrc('ok') },
    { id: 'event2', title: 'Nová karta osudu', place: 'top', target: () => vis($('ev-read')) && q('#ev-card.flipped') ? $('ev-read') : q('#event:not(.hidden) #ev-card'),
      text: `Nové kolo, nová karta osudu. Otoč ji a přečti, k plavbě se bude hodit.`,
      doText: 'Otoč kartu → ✔ Přečteno', wait: () => S().round >= 3 && !GS.eventOpen(), auto: () => GS.closeEvent() },
    { id: 'ai3', title: 'Conrad je na tahu', place: 'bottom', text: `Počkej, až soupeř dohraje.`,
      doText: 'Počkej, až Conrad dohraje…', wait: () => S().round >= 3 && myTurn() },
    { id: 'goport', title: 'Cesta k moři', go: () => R.port, target: () => goTarget(R.port),
      text: () => `Díky orčí kartě máš tento tah 3 pochody. Pochoduj do přístavu <b>${nm(R.port)}</b>.`,
      doText: () => `Klepni na ${nm(R.port)} → 🥾 Pochodovat sem`, wait: () => me().loc === R.port, auto: () => autoMove(R.port) },
    { id: 'ship', title: 'Plavba lodí', target: () => q('#panel-actions .ship-btn:not(.off)'),
      text: `Ostrovy a mořské lokace jsou bez lodi neprůchodné. Nalodíš se v přístavu (Černovod, Stříbrný Hradec, Rybářská osada, Šedý Přístav) nebo na moři. <b>Elfingar</b> vozí dobré a neutrální hrdiny, <b>Crimson Banshee</b> zlé a neutrální.<br>Za <b>1 🪙</b> jsi na palubě celé kolo a <b>jedním pochodem</b> se dostaneš na <b>kteroukoli mořskou lokaci</b>. Další kolo platíš znovu. Bez peněz zbývá <b>nouzový stop</b> na obchodní lodi: jen na sousední mořskou lokaci a tím pochody končí.` },
    { id: 'board', title: 'Nalodit se', ship: true, target: () => vis($('ship-ok')) ? $('ship-ok') : panelAt(R.port) ? q('#panel-actions .ship-btn[data-ship="elfingar"]') : tok(R.port),
      text: `Thorne je neutrální, smí na obě lodě. Nastup na <b>Elfingar</b>.`,
      doText: 'Klepni na Elfingar → Nastoupit', wait: () => !!GS.shipOf(me()), auto: () => { const m = $('ship-modal'); if (m) m.remove(); GS.boardShip('elfingar'); } },
    { id: 'sail', title: 'Na moře!', go: () => pickSea(), target: () => goTarget(pickSea()),
      text: () => `Klepni na <b>${nm(pickSea())}</b> a zvol <b>⛵ Plout sem</b>. I když je to daleko, stojí to jen jeden pochod.`,
      doText: () => `Klepni na ${nm(pickSea())} → ⛵ Plout sem`, wait: () => me().loc === pickSea(), auto: () => autoMove(pickSea()) },
    { id: 'done', title: 'Hotovo, jsi připraven!', place: 'bottom', last: true,
      text: () => `Zvládl jsi všechno podstatné:<ul><li>tah = 2 pochody a nejvýš 2 akce lokací, na konci NPC karta,</li><li>vlastnosti trénuješ u Zbrojmistra, v Knihovně nebo na Společenské události (jednou za level),</li><li>léčíš se v krčmě a u léčitele, na ostrovy pluješ lodí,</li><li>karta osudu platí jedno kolo, orčí ruleta se točí na konci každého kola (při hrozbě 10 přijde invaze),</li><li>bossové a úkoly dávají Grumpstone body a <b>30 GB</b> otevírá Finální výzvu.</li></ul>Klepni na <b>Dokončit</b>. Vrátíš se na úvodní obrazovku, kde začneš skutečnou hru přes <b>Začít hru</b>. Tvoje uložená hra zůstala, jak byla.` }
  ];

  // ---------- UI ----------
  const CSS = `
#tut-bubble{position:fixed;left:50%;transform:translateX(-50%);bottom:10px;width:min(560px,calc(100vw - 16px));max-height:44vh;max-height:44dvh;display:flex;flex-direction:column;z-index:2100;background:linear-gradient(#2c1d0e,#170f07);color:#f6e7bf;border:2px solid #d4a52a;border-radius:14px;box-shadow:0 10px 34px #000d;font-size:14.5px;line-height:1.42;text-align:left}
#tut-bubble.top{bottom:auto;top:10px}
#tut-bubble .tut-h{display:flex;align-items:center;gap:8px;padding:7px 8px 7px 12px;border-bottom:1px solid #6b5020;flex:0 0 auto}
#tut-bubble .tut-n{font-size:12px;opacity:.8;white-space:nowrap}
#tut-bubble .tut-t{flex:1;color:#ffd77a;font-size:15.5px;line-height:1.2}
#tut-bubble .tut-h button{background:rgba(0,0,0,.25);border:1px solid #6b5020;color:#f6e7bf;border-radius:8px;min-width:34px;height:34px;font-size:16px;cursor:pointer;padding:0 8px}
#tut-bubble .tut-body{padding:8px 12px;overflow:auto;flex:1 1 auto;-webkit-overflow-scrolling:touch}
#tut-bubble .tut-body ul,#tut-bubble .tut-body ol{margin:6px 0;padding-left:20px}
#tut-bubble .tut-body li{margin:2px 0}
#tut-bubble .tut-ab{display:flex;flex-direction:column;gap:5px;margin:6px 0;font-size:13.5px}
#tut-bubble .tut-ab div{background:rgba(255,255,255,.05);border-left:3px solid #d4a52a;padding:3px 8px;border-radius:4px}
#tut-bubble .tut-do{margin:0 10px 6px;padding:6px 10px;border-radius:8px;background:#3b2a0c;border:1px dashed #d4a52a;color:#ffe9a8;flex:0 0 auto}
#tut-bubble .tut-do.ok{background:#173a17;border-color:#5fc35f;color:#c9f5c9}
#tut-bubble .tut-do.warn{background:#4a1a12;border-color:#e0775f;color:#ffd2c6}
#tut-bubble .tut-f{display:flex;gap:6px;padding:7px 10px;border-top:1px solid #6b5020;flex:0 0 auto;flex-wrap:wrap}
#tut-bubble .tut-f .btn{min-height:40px;padding:6px 12px;font-size:14px}
#tut-bubble .tut-f .sp{flex:1}
#tut-bubble.min{width:auto;max-width:calc(100vw - 16px)}
#tut-bubble.min .tut-body,#tut-bubble.min .tut-do,#tut-bubble.min .tut-f{display:none}
#tut-bubble .tut-exit{padding:8px 12px;background:#3a160f;border-top:1px solid #6b5020;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#tut-ring{position:fixed;z-index:2050;pointer-events:none;border:3px solid #ffd54a;border-radius:12px;box-shadow:0 0 0 3px rgba(0,0,0,.55),0 0 18px 6px rgba(255,213,74,.6);animation:tutPulse 1.1s ease-in-out infinite;display:none}
#tut-ring::after{content:'👆';position:absolute;left:50%;top:100%;transform:translateX(-50%);font-size:28px;line-height:1;margin-top:2px;animation:tutBob .7s ease-in-out infinite alternate;filter:drop-shadow(0 2px 3px #000)}
#tut-ring.up::after{content:'👇';top:auto;bottom:100%;margin:0 0 2px}
#tut-ring.big::after{display:none}
@keyframes tutPulse{50%{box-shadow:0 0 0 3px rgba(0,0,0,.55),0 0 30px 12px rgba(255,213,74,.85)}}
@keyframes tutBob{to{transform:translate(-50%,7px)}}
#tut-ring.up::after{animation-name:tutBobUp}
@keyframes tutBobUp{to{transform:translate(-50%,-7px)}}
.tut-shake{animation:tutShake .45s}
@keyframes tutShake{20%,60%{margin-left:-8px}40%,80%{margin-left:8px}}
#btn-tutorial{min-width:220px}
body.tut-on .ai-bar.idle{display:none}
body.tut-on .orc-ov{padding-bottom:70px}
@media (max-width:600px){#tut-bubble{font-size:13.6px;max-height:42vh;max-height:42dvh}#tut-bubble .tut-t{font-size:14.5px}#tut-bubble .tut-f .btn{padding:6px 10px;font-size:13.5px}}
@media (prefers-reduced-motion: reduce){#tut-ring,#tut-ring::after{animation:none}}`;
  function injectCss() { if ($('tut-css')) return; const st = document.createElement('style'); st.id = 'tut-css'; st.textContent = CSS; document.head.appendChild(st); }

  function buildUi() {
    const b = document.createElement('div'); b.id = 'tut-bubble'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Průvodce tutoriálem');
    b.innerHTML = `<div class="tut-h"><span class="tut-n"></span><b class="tut-t"></b><button type="button" class="tut-min" title="Zmenšit / zvětšit průvodce" aria-label="Zmenšit průvodce">–</button><button type="button" class="tut-x" title="Ukončit tutoriál" aria-label="Ukončit tutoriál">✕</button></div>
      <div class="tut-body"></div><div class="tut-do hidden"></div><div class="tut-exit hidden"></div>
      <div class="tut-f"><button type="button" class="btn btn-dark tut-back">◀ Zpět</button><span class="sp"></span><button type="button" class="btn btn-dark tut-skip">⏭ Přeskočit</button><button type="button" class="btn btn-gold tut-next">Dál ▶</button></div>`;
    document.body.appendChild(b);
    const ring = document.createElement('div'); ring.id = 'tut-ring'; document.body.appendChild(ring);
    b.querySelector('.tut-min').onclick = () => { b.classList.toggle('min'); b.querySelector('.tut-min').textContent = b.classList.contains('min') ? '▢' : '–'; };
    b.querySelector('.tut-x').onclick = () => askExit();
    b.querySelector('.tut-back').onclick = () => go(T.i - 1);
    b.querySelector('.tut-next').onclick = () => { if (STEPS[T.i].last) return end(); if (!STEPS[T.i].wait || T.done[T.i]) go(T.i + 1); };
    b.querySelector('.tut-skip').onclick = () => skip();
    T.el = b; T.ring = ring;
    const menu = $('menu');
    if (menu && !$('menu-tut-exit')) { const mb = document.createElement('button'); mb.id = 'menu-tut-exit'; mb.className = 'btn btn-gold'; mb.textContent = '🎓 Ukončit tutoriál';
      mb.onclick = () => { menu.classList.add('hidden'); end(); }; menu.insertBefore(mb, menu.firstChild.nextSibling); }
  }
  function askExit() {
    const x = T.el.querySelector('.tut-exit'); x.classList.remove('hidden'); T.el.classList.remove('min');
    x.innerHTML = '<span>Opravdu ukončit tutoriál?</span><button type="button" class="btn btn-gold btn-sm tut-yes">Ano, ukončit</button><button type="button" class="btn btn-dark btn-sm tut-no">Ne, pokračovat</button>';
    x.querySelector('.tut-yes').onclick = () => end(); x.querySelector('.tut-no').onclick = () => x.classList.add('hidden');
  }
  function render() {
    const st = STEPS[T.i], b = T.el, done = !st.wait || !!T.done[T.i];
    b.querySelector('.tut-n').textContent = `🎓 ${T.i + 1}/${STEPS.length}`;
    b.querySelector('.tut-t').textContent = st.title;
    const body = b.querySelector('.tut-body'); body.innerHTML = typeof st.text === 'function' ? st.text() : st.text; body.scrollTop = 0;
    const d = b.querySelector('.tut-do');
    d.classList.toggle('hidden', !st.wait); d.classList.toggle('ok', !!st.wait && done); d.classList.remove('warn');
    if (st.wait) d.innerHTML = done ? '✔ Hotovo!' : '👉 ' + (typeof st.doText === 'function' ? st.doText() : (st.doText || ''));
    b.querySelector('.tut-back').disabled = T.i === 0;
    const nx = b.querySelector('.tut-next'); nx.classList.toggle('hidden', !done); nx.textContent = st.last ? 'Dokončit ✔' : 'Dál ▶';
    b.querySelector('.tut-skip').classList.toggle('hidden', done || !st.auto);
    b.querySelector('.tut-exit').classList.add('hidden');
    T.rk = T.i + ':' + done;
  }
  function nudge(msg) {
    const b = T.el, d = b.querySelector('.tut-do'); b.classList.remove('min');
    d.classList.remove('hidden', 'ok'); d.classList.add('warn'); d.innerHTML = '✋ ' + msg;
    b.classList.remove('tut-shake'); void b.offsetWidth; b.classList.add('tut-shake');
    clearTimeout(T.nt); T.nt = setTimeout(() => { if (T && T.on) render(); }, 2600);
  }
  function go(i) {
    T.i = Math.max(0, Math.min(STEPS.length - 1, i)); const st = STEPS[T.i];
    if (!T.entered[T.i]) { T.entered[T.i] = true; try { if (st.enter) st.enter(); } catch (e) { console.error(e); } }
    T.sk = null; render(); tick();
  }
  function skip() { const st = STEPS[T.i]; if (!st.wait || T.done[T.i]) return go(T.i + 1);
    try { if (st.auto) st.auto(); } catch (e) { console.error(e); } tick(); }
  function tick() {
    if (!T || !T.on) return;
    if (!S() || !$('screen-game').classList.contains('active')) { if (Date.now() - T.t0 > 3000) end({ quiet: true }); return; }
    try { rig(); } catch (e) { console.error(e); }
    const st = STEPS[T.i];
    if (st.wait && !T.done[T.i]) { let ok = false; try { ok = !!st.wait(); } catch (e) {}
      if (ok) { T.done[T.i] = true; render(); const i = T.i; clearTimeout(T.adv); T.adv = setTimeout(() => { if (T && T.on && T.i === i) go(i + 1); }, st.hold || 650); } }
    if (T.rk !== T.i + ':' + (!st.wait || !!T.done[T.i])) render();
    // zvýraznění
    let el = null; try { el = st.target ? st.target() : null; } catch (e) {}
    const ring = T.ring, b = T.el;
    if (vis(el)) {
      const key = T.i + ':' + (el.id || el.className || '') + ':' + (el.dataset && (el.dataset.id || el.dataset.ability || el.dataset.opt || ''));
      let r = el.getBoundingClientRect();
      if (key !== T.sk) { T.sk = key; if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || el.closest('#board-scroll') || el.closest('#panel')) { try { el.scrollIntoView({ block: 'center', inline: 'center' }); } catch (e) {} r = el.getBoundingClientRect(); } }
      const big = r.width > innerWidth * 0.7 && r.height > innerHeight * 0.35;
      const pad = big ? 2 : 6;
      ring.style.display = 'block'; ring.style.left = (r.left - pad) + 'px'; ring.style.top = (r.top - pad) + 'px'; ring.style.width = (r.width + pad * 2) + 'px'; ring.style.height = (r.height + pad * 2) + 'px';
      const cy = r.top + r.height / 2, low = cy > innerHeight * 0.5;
      ring.classList.toggle('up', low); ring.classList.toggle('big', big);
      b.classList.toggle('top', st.place ? st.place === 'top' : (!big && low));
    } else { ring.style.display = 'none'; b.classList.toggle('top', st.place === 'top'); }
  }
  // stráž klikání: v tutoriálu nejde odejít jinam, než kam průvodce ukazuje (prohlížet lokace jde vždy)
  function guard(e) {
    if (!T || !T.on) return; const t = e.target; if (!t || !t.closest || t.closest('#tut-bubble')) return;
    if (t.closest('#menu-title') || t.closest('#menu-new')) { end({ viaMenu: true }); return; }
    const st = STEPS[T.i], stop = m => { e.stopPropagation(); e.preventDefault(); nudge(m); };
    const goId = st.go ? st.go() : null, waiting = st.wait && !T.done[T.i];
    if (t.closest('#btn-march')) { if (!(waiting && goId && panelAt(goId))) return stop(goId && waiting ? `Teď jdeme na ${nm(goId)}.` : 'Teď nikam nepochoduj – drž se průvodce.'); return; }
    if (t.closest('#btn-stay') || t.closest('#btn-stay-panel')) return stop('V tutoriálu teď nezůstávej na místě.');
    if (t.closest('#btn-end') || t.closest('#btn-end-panel')) { if (!(st.end && waiting)) return stop('Tah zatím neukončuj – průvodce ti řekne kdy.'); return; }
    if (t.closest('.pvp-btn') || t.closest('.btn-drain') || t.closest('#btn-fly')) return stop('Tohle si vyzkoušíš ve skutečné hře.');
    if (t.closest('.ship-btn') || t.closest('.ship-tok') || t.closest('#ship-ok')) { if (!(st.ship && waiting)) return stop('Na loď se nalodíš později.'); return; }
    if (t.closest('#btn-confirm')) { const sel = q('#panel-cards .acard.sel'); if (!(st.use && waiting && sel && sel.dataset.ability === st.use)) return stop(st.use && waiting ? 'Vyber zvýrazněnou kartu.' : 'Tuhle schopnost teď nevyužívej – drž se průvodce.'); return; }
  }
  document.addEventListener('click', guard, true);

  // ---------- start / konec ----------
  function start() {
    if (!window.GS || (GS.NET && GS.NET.role)) return;
    injectCss();
    try { const cur = localStorage.getItem(SK); if (localStorage.getItem(BK) == null) localStorage.setItem(BK, cur == null ? '__none__' : cur); } catch (e) {}
    pendingRestore = null;
    Object.assign(R, { boss: null, bossId: null, sea: null });
    const st = GS.setup; st.mode = 'ai'; st.n = 2; st.diff = 'normal';
    st.players = [{ name: 'Conrad (počítač)', hero: 'conrad', color: 'blue', ai: true }, { name: 'Thorne (ty)', hero: 'thorne', color: 'red', ai: false }];
    GS.newGame();
    const s = GS.S; s.tutorial = { v: 1 }; s.cur = HU; s.npcOn = true;
    s.log = s.log.filter(l => !/^Kolo 1 – na tahu/.test(l.t));
    ensureAb(R.train, 'zbrojmistr'); ensureAb(R.work, 'prace'); ensureAb(R.heal, 'krcma');
    log('🎓 Tutoriál: v 1. kole začínáš ty, soupeř Conrad se přidá od 2. kola.'); log(`Kolo 1 – na tahu ${s.players[HU].name}.`);
    T = { on: true, i: 0, done: {}, entered: {}, t0: Date.now(), rigOrc: null };
    GS.startGame();
    buildUi(); document.body.classList.add('tut-on');
    T.iv = setInterval(tick, 250); addEventListener('resize', tick);
    go(0);
  }
  function end(o) {
    o = o || {}; if (!T) return; const t = T; t.on = false; clearInterval(t.iv); clearTimeout(t.adv); clearTimeout(t.nt);
    removeEventListener('resize', tick);
    if (t.el) t.el.remove(); if (t.ring) t.ring.remove(); const mb = $('menu-tut-exit'); if (mb) mb.remove();
    document.body.classList.remove('tut-on');
    try { GS.unforce(); GS.forceCards(null); GS.forceEvent(null); GS.forceOrc(null); GS.forceHead(null); } catch (e) {}
    restoreSave(); T = null; guardRestore();
    if (!o.viaMenu && !o.quiet) {
      ['orc', 'orc-last', 'ship-modal', 'mount-modal', 'finale-modal'].forEach(id => { const e = $(id); if (e) e.remove(); });
      ['event', 'combat', 'npc', 'item-modal', 'help', 'trade'].forEach(id => { const e = $(id); if (e) e.classList.add('hidden'); });
      const mt = $('menu-title'); if (mt) mt.click();
    }
  }
  function bindTitle() {
    injectCss();
    let b = $('btn-tutorial');
    if (!b) { const box = q('#screen-title .title-buttons'); if (!box) return; b = document.createElement('button'); b.id = 'btn-tutorial'; b.className = 'btn btn-dark'; b.textContent = '🎓 Tutoriál'; const s0 = $('btn-start'); box.insertBefore(b, s0 ? s0.nextSibling : box.firstChild); }
    b.onclick = () => start();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindTitle); else bindTitle();
  window.GSTutorial = { start, end, get on() { return !!(T && T.on); }, get step() { return T ? STEPS[T.i].id : null; }, get index() { return T ? T.i : -1; },
    get done() { return T ? !!T.done[T.i] || !STEPS[T.i].wait : false; }, steps: STEPS.map(s => s.id), next: () => T && go(T.i + 1), back: () => T && go(T.i - 1), skip: () => T && skip(), route: R };
})();
