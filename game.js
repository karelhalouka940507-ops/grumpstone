/* GRUMPSTONE – prototyp hrací plochy (úvod + mapa + pochod + schopnosti lokací) */
(function () {
'use strict';

// ---------- ASSETY (při sestavení jednosouborové verze se nahradí base64) ----------
const ASSETS = {
  title: 'assets/title.jpg', title_menu: 'assets/menu/title_menu_v78.webp', /* v78 nová úvodní obrazovka */ map: 'assets/map.jpg', map_frozen: 'assets/map_frozen.jpg',
  krcma: 'assets/t_krcma.jpg', gilda: 'assets/t_gilda.webp', kasarna: 'assets/kasarna/kasarna_banner.webp', pomluvy: 'assets/t_pomluvy.jpg', zabrat: 'assets/t_zabrat.jpg', uhranuti: 'assets/t_uhranuti.jpg', kovarna: 'assets/t_kovarna.jpg', trziste: 'assets/t_trziste.jpg',
  ex_chram: 'assets/explore/explore_chram.webp',
  ex_dul_les: 'assets/explore/explore_dul_les.webp',
  ex_dul_hory: 'assets/explore/explore_dul_hory.webp',
  ex_les: 'assets/explore/explore_les.webp',
  ex_ruiny: 'assets/explore/explore_ruiny.webp',
  ex_jezero: 'assets/explore/explore_jezero.webp',
  ex_more: 'assets/explore/explore_more.webp',
  ex_peklo: 'assets/explore/explore_peklo.webp',
  ex_sopka: 'assets/explore/explore_sopka.webp',
  ex_obecne: 'assets/explore/explore_obecne.webp',
  ex_cloud: 'assets/explore/explore_cloud.webp',
  // v78: nová obrázková tlačítka akcí lokací (všech 7; Zbrojmistr jen mimo Oblačné město)
  act_cech: 'assets/actions/act_cech.webp', act_svatyne: 'assets/actions/act_svatyne.webp', act_herna: 'assets/actions/act_herna.webp', act_vestkyne: 'assets/actions/act_vestkyne.webp',
  act_zbrojmistr: 'assets/actions/act_zbrojmistr.webp', act_spolecensky: 'assets/actions/act_spolecensky.webp', act_knihovna: 'assets/actions/act_knihovna.webp',
  arena: 'assets/t_arena.jpg', zpoved: 'assets/t_zpoved.jpg', mucirna: 'assets/t_mucirna.jpg',
  knihovna: 'assets/t_knihovna.jpg', alchymista: 'assets/t_alchymista.jpg',
  prace2: 'assets/t_prace2.jpg', sutiny: 'assets/events/popel_trosky.jpg', pulec: 'assets/events/pulec_t.jpg', prace3: 'assets/t_prace3.jpg', mount: 'assets/t_mount.jpg',
  hero_conrad: 'assets/heroes/conrad.jpg', hero_finn: 'assets/heroes/finn.jpg', hero_elara: 'assets/heroes/elara.jpg',
  hero_josepho: 'assets/heroes/josepho.jpg', hero_thorne: 'assets/heroes/thorne.jpg', hero_silvia: 'assets/heroes/silvia.jpg',
  hero_igiorio: 'assets/heroes/igiorio.jpg', hero_piddlewick: 'assets/heroes/piddlewick.jpg', hero_zara: 'assets/heroes/zara.jpg',
  hero_hargan: 'assets/heroes/hargan.jpg', hero_kragthar: 'assets/heroes/kragthar.jpg', hero_goro: 'assets/heroes/goro.jpg',
  hero_mordraga: 'assets/heroes/mordraga.jpg', art_mordraga: 'assets/heroes/mordraga_art.jpg', fig_mordraga: 'assets/heroes/mordraga_fig.jpg',
  hero_houbik: 'assets/heroes/houbik.jpg', art_houbik: 'assets/heroes/houbik_art.jpg', fig_houbik: 'assets/heroes/houbik_fig.jpg',
  hero_olgrich: 'assets/heroes/olgrich.jpg', art_olgrich: 'assets/heroes/olgrich_art.jpg', fig_olgrich: 'assets/heroes/olgrich_fig.jpg',
  hero_vodicka: 'assets/heroes/vodicka.jpg', art_vodicka: 'assets/heroes/vodicka_art.jpg', fig_vodicka: 'assets/heroes/vodicka_fig.jpg',
  hero_chadimpetro: 'assets/heroes/chadimpetro.jpg', art_chadimpetro: 'assets/heroes/chadimpetro_art.jpg', fig_chadimpetro: 'assets/heroes/chadimpetro_fig.jpg',
  hero_everett: 'assets/heroes/everett.jpg', art_everett: 'assets/heroes/everett_art.jpg', fig_everett: 'assets/heroes/everett_fig.jpg',
  hero_rhina: 'assets/heroes/rhina.jpg', art_rhina: 'assets/heroes/rhina_art.jpg', fig_rhina: 'assets/heroes/rhina_fig.jpg',
  hero_snekryt: 'assets/heroes/snekryt.jpg', art_snekryt: 'assets/heroes/snekryt_art.jpg', fig_snekryt: 'assets/heroes/snekryt_fig.jpg',
  hero_anchelus: 'assets/heroes/anchelus.jpg', art_anchelus: 'assets/heroes/anchelus_art.jpg',
  hero_rubio: 'assets/heroes/rubio.jpg', art_rubio: 'assets/heroes/rubio_art.jpg',
  hero_varkhon: 'assets/heroes/varkhon.jpg', art_varkhon: 'assets/heroes/varkhon_art.jpg',
  hero_laurencio: 'assets/heroes/laurencio.jpg',
  hero_zyrasha: 'assets/heroes/zyrasha.jpg',
  hero_grupta: 'assets/heroes/grupta.jpg',
  hero_erazmino: 'assets/heroes/erazmino.webp',
  hargan_wolf: 'assets/heroes/hargan_wolf.webp',
  orska_hrozba: 'assets/menu/orska_hrozba.webp'
};

let MAP_W = 1600, MAP_H = 895, START = 'telgarion'; const MAX_HP = 10, STEPS = 2; // v52: mapa a start se mění podle režimu (applyMap)
// v10: mounti – s mountem 2 lokace + 1 krok navíc; v25: z 3 lokací nejvýš 2 akce lokací (i na 3. lokaci, když jednu vynechá). Volba mounta je jen kosmetická.
const MOUNTS = {
  horse: { n: 'Kůň', img: 'assets/mounts/horse.webp', tok: 'assets/mounts/horse_t.webp' },
  ostrich: { n: 'Dvouhlavý pštros', img: 'assets/mounts/ostrich.webp', tok: 'assets/mounts/ostrich_t.webp' },
  boar: { n: 'Kanec', img: 'assets/mounts/boar.webp', tok: 'assets/mounts/boar_t.webp' },
  rhino: { n: 'Lední nosorožec', img: 'assets/mounts/rhino.webp', tok: 'assets/mounts/rhino_t.webp' }
};
const MOUNT_PRICE = 10;
const mountOf = p => p ? (MOUNTS[p.mount] ? p.mount : p.horse ? 'horse' : null) : null;
// v11: Finn & Bruine (bard jezdí na medvědovi) a Mordraga (kentaurka) jsou sami svým mountem – mounta si nekupují.
const NATURAL_MOUNT = { finn: 'Bruine (medvěd)', mordraga: 'kentaurí kopyta' };
const isNatural = p => !!(p && NATURAL_MOUNT[p.hero]);
const hasMount = p => !!mountOf(p) || isNatural(p);
const mountName = p => mountOf(p) ? MOUNTS[mountOf(p)].n : isNatural(p) ? NATURAL_MOUNT[p.hero] : '';
// v11: lodě. Moře mimo pevninu jen lodí (1 🪙 za kolo, platí celé kolo) nebo nouzově stopem (bez peněz, 1 mořská lokace, zdržení).
const SHIPS = {
  elfingar: { n: 'Elfingar', img: 'assets/ships/elfingar.webp', tok: 'assets/ships/elfingar_t.webp', sides: ['good', 'neutral'], x: 1120, y: 560, d: 'Elfí plachetnice. Vozí dobré a neutrální hrdiny.' },
  banshee: { n: 'Crimson Banshee', img: 'assets/ships/banshee.webp', tok: 'assets/ships/banshee_t.webp', sides: ['evil', 'neutral'], x: 1000, y: 300, d: 'Pirátská loď s rudými plachtami. Vozí zlé a neutrální hrdiny.' }
};
const SHIP_PRICE = 1;
// ---------- KARTY OSUDU (v26, Kája pt1203u) ----------
// Na začátku každého kola kromě prvního se vylosuje úplně náhodná karta (jako v losu; ne dvakrát po sobě stejná, je-li karet víc).
// Platí pro všechny hráče celé kolo. Stav S.event = { id, round } je ve stavu hry (uložení i online – losuje hostitel).
// Nová karta = obrázek events_raw/<id>.png + záznam v events/events.json (build_events.py); nový druh efektu = nový "t" ve fx a jeho použití tady.
const EVENTS = window.GS_EVENTS || [];
const EVENT_BY_ID = Object.fromEntries(EVENTS.map(e => [e.id, e]));
const EVENT_START_ROUND = 2;
let FORCE_EVENT = null;
const curEvent = () => (S && S.event && S.event.round === S.round && EVENT_BY_ID[S.event.id]) || null;
const eventFx = t => { const e = curEvent(); return (e && (e.fx || []).find(f => f.t === t)) || null; };
// Přízeň moří: karma odpovídá charakteru – kladní s kladnou, záporní se zápornou, neutrální s 0
const karmaFits = p => { const sd = sideOf(p), k = p.karma || 0; return sd === 'good' ? k > 0 : sd === 'evil' ? k < 0 : k === 0; };
const freeShip = p => !!p && !!eventFx('free_ship_karma') && karmaFits(p);
const shipPrice = p => freeShip(p) ? 0 : (S && isFrozen() && !fzShipsOn()) ? FZ_ISLE_PRICE : px(SHIP_PRICE, p); // v40: v zamrzlém kole plavba mezi ostrovy za 1 🪙
const shipCostTxt = p => freeShip(p) ? `zdarma – ${curEvent().name}` : `−${shipPrice(p)} 🪙`;
// ---- další karty osudu (events_raw/ADDITIONS.md) – pomocníci; stav kola je v S.event (uložení i online) ----
const evS = () => (curEvent() && S.event) || {};
const evArr = k => (S.event[k] = S.event[k] || []);
const pidx = p => S.players.indexOf(p);
const chaHigh = p => stat(p, 'cha') >= 3; // „vysoké charisma“ (Krvavé účty, Slavnost) = Charisma ≥ 3 (diplomati, Olgrich, kdo si ji vytrénoval/má předměty)
const luckyFor = p => !!p && !!eventFx('lucky_lowest') && (evS().lucky || []).includes(pidx(p));
const isGrumpy = p => !!p && !!S && p.grumpy === S.round; // Čas na dvoření – nesplnil: další kolo 1 pochod a 1 akce
const isJailed = p => !!p && !!S && p.jail === S.round;   // Zpytování svědomí – nevyzpovídal se: celé další kolo v žaláři
const mustConfess = p => !!eventFx('confession') && (evS().sinners || []).includes(pidx(p)) && !(evS().confessed || []).includes(pidx(p));
const courtFor = p => !!eventFx('cha_court') && stat(p, 'cha') >= 1;
const hasKrcma = id => isSettlement(BY_ID[id]) && (S.abilities[id] || []).includes('krcma');
const tadAt = id => !!eventFx('tadpoles') && (evS().tads || []).includes(id) && !(evS().tadDead || []).includes(id);
// v31 karta osudu Volby: diplomaté a charismatičtí (Charisma ≥ 3, jako Krvavé účty/Slavnost) si toto kolo koupí za 10 🪙 šlechtický titul v jedné vesnici;
// pak do konce hry při každém vstupu do té vesnice +3 🪙 z banku. Titul je v p.title (stav hráče → uložení i online).
// v31 karta osudu Drakobijec: kolo vylosování + následující kolo (S.half = {from, to} – stav hry) jen 50 % odměn (zlato/zkušenosti/GB, dolů) za splněné úkoly a zabité bosse
const halfOn = () => !!(S && S.half && S.round >= S.half.from && S.round <= S.half.to);
const halfLeft = () => halfOn() ? S.half.to - S.round + 1 : 0;
function halfR(r) { if (!r || !halfOn()) return r; const o = Object.assign({}, r), h = v => Math.floor((v || 0) / 2); o.g = h(r.g); o.xp = h(r.xp); o.gp = h(r.gp); if (r.trophy) o.trophy = Object.assign({}, r.trophy, { v: h(r.trophy.v) }); o.halved = true; return o; }
// v31 karta osudu Král má plné zuby: kdo toto kolo SKONČÍ tah v Telgarionu, vybere si +4 🪙, nebo +1 k hlavní vlastnosti (ta, kterou útočí) – 1× za hrdinu
// v31 karta osudu Zalezli do peřin: Finn & Bruine, Elara, Everett, Piddlewick toto kolo leží v krčmě – tah bez pohybu/akcí/soubojů, nelze na ně útočit (PvP, vysátí),
// místo toho 2 NPC příběhy a na konci tahu plné životy. Stav: S.event.bed (kdo už odpočíval), S.bedTurn (právě běží tah v peřinách).
const BED_HEROES = new Set(['finn', 'elara', 'everett', 'piddlewick']);
const inBed = p => !!p && !!eventFx('bed_rest') && BED_HEROES.has(p.hero) && !isJailed(p);
const KING_LOC = 'telgarion', KING_GOLD = 4;
const kingOpen = p => !!p && !!eventFx('king_tired') && !(evS().king || []).includes(pidx(p)) && !isJailed(p);
const kingCan = p => kingOpen(p) && p.loc === KING_LOC;
const TITLE_PRICE = 10, TITLE_INCOME = 3;
const titleElig = p => !!p && (roleOf(p) === 'diplomat' || chaHigh(p));
const titleCan = p => !!eventFx('elections') && titleElig(p) && !p.title;
const titleOwners = id => S.players.filter(q => q.title === id);
const msgCan = p => !!eventFx('mayor_msg') && (!!shipOf(p) || PORTS.has(p.loc)) && !(evS().msg || []).includes(pidx(p));
// Velké tržiště: sudá cena → polovina, lichá → −⅓ (zaokrouhleno, aspoň 1)
const px0 = c => !eventFx('market_sale') ? c : c % 2 === 0 ? c / 2 : Math.max(1, Math.round(c * 2 / 3));
const px = (c, p) => { const v = px0(c), q = p || (S && S.players ? cur() : null); return q && rumorOn(q, 'lakomec') ? v * 2 : v; }; // v31 Pomluva Lakomec: vše placené zlatem ×2
// v34 Laurencio: sleva v krámech s předměty (−1 základní, −2 střední, −4 epické) po slevě trhu / pomluvě Lakomec, nejméně 1Z. Na lodi neplatí.
const bardOff = it => it && it.tier === 'epic' ? 4 : it && it.tier === 'mid' ? 2 : 1;
const shopPx = (p, it, base) => { const q = p || (S && S.players ? cur() : null); let v = px(base != null ? base : it.price, q); if (q && q.hero === 'laurencio' && !shipOf(q)) v = Math.max(1, v - bardOff(it)); return v; };
// ---- v31 akce lokace Pomluvy (diplomatická, krčma): Charisma ≥ 5, 2 🪙 + akce lokace, d6 4–6 → pomluva na soupeře na 3 kola (p.rumor = { k, until, by }) ----
const RUMOR_CHA = 5, RUMOR_COST = 2, RUMOR_ROUNDS = 3, RUMOR_HURT = 2, RUMOR_NPC = 2;
const RUMORS = {
  lakomec: { n: 'Lakomec', ic: '💰', t: 'vše placené zlatem (předměty, lektvary, věštby, služby) stojí dvojnásobek' },
  zlodej: { n: 'Zloděj', ic: '🗡️', t: `při každém vstupu do města nebo vesnice ztratí ${RUMOR_HURT} životy` },
  zbabelec: { n: 'Zbabělec', ic: '🐔', t: '−1 k Boji při soubojích' },
  podvodnik: { n: 'Podvodník', ic: '🃏', t: `při každém vyhodnocení NPC karty zaplatí ${RUMOR_NPC} zlaté navíc` },
};
// ---- v32 akce lokace Zabrat území (bojová): Boj nebo Obrana ≥ 5, 3 🪙 + akce lokace; S.claims = [{ loc, by, from, to }] (stav hry → uložení i online)
// kolo 1 (from): cizí hrdina, který vstoupí na zabranou NEBO sousední lokaci → tam zavřené akce lokace a −2 ❤️; kolo 2 (to): jen vstup přímo na zabranou lokaci → zavřené akce a −1 ❤️. Vlastník bez postihu.
const CLAIM_STAT = 5, CLAIM_COST = 2, CLAIM_HURT1 = 3, CLAIM_HURT2 = 1, CLAIM_FEE = 1, CLAIM_PUSH = 2; // v32 Zabrat území (actions_raw/zabrat_uzemi.txt)
const CLAIM_STORY = '„Tahle lokace má odteď nového pána!“ Bojovník se rozhodl, že už nebude jen bezvýznamným poutníkem po cestách Grumpstonu. Zaplatil žoldákům, vyhnal konkurenci a zabral území pro sebe. Ostatní hrdinové si mohou stěžovat, ale nejprve budou muset zaplatit za to, že se vůbec odvážili zůstat poblíž.';
const claimsNow = () => (S && S.claims || []).filter(c => S.round >= c.from && S.round <= c.to);
const claimAt = id => claimsNow().find(c => c.loc === id) || null;
const claimLeft = c => c ? c.to - S.round + 1 : 0;
const claimCan = p => !!p && (stat(p, 'boj') >= CLAIM_STAT || stat(p, 'obr') >= CLAIM_STAT);
function claimHit(p, id) { const i = pidx(p); // claim, který by hrdinu při vstupu na id zasáhl (nejtvrdší)
  let best = null; claimsNow().forEach(c => { if (c.by === i) return; const r1 = S.round === c.from, on = c.loc === id, adj = r1 && ADJ[c.loc] && ADJ[c.loc].has(id);
    if (on || adj) { const hurt = r1 ? CLAIM_HURT1 : CLAIM_HURT2; if (!best || hurt > best.hurt) best = { c, hurt, hard: r1 }; } });
  return best; }
function claimPushDest(q, c) { // vystěhování o 2 lokace dál od zabrané lokace (po souši, deterministicky – stejné u hostitele i hostů)
  const D = distances(c.loc), d0 = D[q.loc] ?? 0, seen = { [q.loc]: 0 }, qq = [q.loc];
  while (qq.length) { const a = qq.shift(); if (seen[a] >= CLAIM_PUSH) continue; (LADJ[a] || new Set()).forEach(b => { if (seen[b] == null && BY_ID[b]) { seen[b] = seen[a] + 1; qq.push(b); } }); }
  const cand = Object.keys(seen).filter(x => x !== q.loc && (D[x] ?? 0) > d0 && x !== c.loc && !(ADJ[c.loc] && ADJ[c.loc].has(x)));
  cand.sort((a, b) => ((D[b] ?? 0) - (D[a] ?? 0)) || (seen[b] - seen[a]) || (a < b ? -1 : 1));
  const best = cand.find(x => (D[x] ?? 0) >= d0 + CLAIM_PUSH) || cand[0]; return best || null; }
function claimStrike(q, c) { // 1. kolo: zaplatí 1 🪙 zabírajícímu, −3 ❤️, vystěhování o 2 lokace, příští kolo jen 1 pochod
  const o = S.players[c.by], fee = Math.min(CLAIM_FEE, Math.max(0, q.gold)); q.gold -= fee; o.gold += fee;
  const hb = q.hp; q.hp = Math.max(0, q.hp - CLAIM_HURT1); if (q.hp <= 0) q.restPending = true;
  const from = q.loc, to = claimPushDest(q, c); if (to) q.loc = to; q.claimSlow = S.round + 1;
  addLog(`🚩 Zabrané území ${BY_ID[c.loc].name} (${o.name}): ${q.name} platí ${fee} 🪙, ${hb} → ${q.hp} ❤️${to ? `, vystěhován${FEMALE.has(q.hero) ? 'a' : ''} ${BY_ID[from].name} → ${BY_ID[to].name}` : ''}; příští kolo jen 1 pochod.${q.hp <= 0 ? ' Klesá na 0 životů – odpočine si na začátku tahu.' : ''}`);
  return { fee, hb, hp: q.hp, from, to }; }
// v32 Uhranutí (actions_raw/uhranuti.txt): mág (Inteligence ≥ 5) na přírodní lokaci uhrane soupeře na stejné lokaci → odehraje za něj 3 pochody + 3 akce, nové zisky si nechá
const CHARM_INT = 5, CHARM_COST = 3, CHARM_STEPS = 3, CHARM_USES = 3, CHARM_TYPES = new Set(['forest', 'mountain', 'water', 'other']);
const charmOn = () => !!(S && S.charm);
const charmTgt = () => charmOn() ? S.players[S.charm.tgt] : null, charmMage = () => charmOn() ? S.players[S.charm.mage] : null;
const ctrlIdx = () => charmOn() ? S.charm.mage : S.cur; // kdo právě ovládá hrdinu na tahu (online: tento hráč posílá akce)
const CHARM_TURN = ['steps', 'usedN', 'noMount', 'acted', 'hitched', 'canUse', 'lock', 'dayStay', 'dayLeft', 'dayDone', 'bonusUses', 'flown', 'arrowUsed', 'wolfUsed', 'wolfTurn', 'guardBan', 'claimBan', 'npcMore', 'fleeAsk', 'bedTurn'];
const charmTargets = (p, l) => S.players.map((q, i) => ({ q, i })).filter(x => x.q !== p && l && x.q.loc === l.id && !inBed(x.q) && !x.q.finale && (x.q.hp || 0) > 0);
function charmStart(ti) {
  const mi = S.cur, m = S.players[mi], q = S.players[ti]; if (!m || !q || charmOn()) return;
  const keep = {}; CHARM_TURN.forEach(k => { keep[k] = S[k] === undefined ? null : JSON.parse(JSON.stringify(S[k])); });
  S.charm = { mage: mi, tgt: ti, round: S.round, keep, ai0: !!q.ai, gold0: q.gold || 0, gp0: q.gp || 0, pot0: q.potions || 0, train0: JSON.parse(JSON.stringify(q.train || {})), mount0: q.mount || null, gold: 0, items: [], xp: 0 };
  q.gold = 0; q.ai = !!m.ai; // původní zlato cíle je mimo hru – utrácí se jen nově získané
  S.cur = ti; S.steps = 0; S.usedN = 0; S.noMount = true; S.acted = false; S.hitched = false; S.canUse = false; S.lock = 'start'; S.dayStay = false; S.dayLeft = 0; S.dayDone = []; S.bonusUses = 0; S.flown = false; S.arrowUsed = false; S.wolfUsed = false; S.wolfTurn = false; S.guardBan = null; S.claimBan = null; S.npcMore = 0; S.fleeAsk = null; S.bedTurn = false;
  S.pending = null; selAbility = null; selOpt = null;
  addLog(`🌀 ${m.name} uhranul hrdinu ${q.name} – ovládá ho na ${CHARM_STEPS} pochody a ${CHARM_USES} akce; všechny nové zisky připadnou mágovi.`, true);
  lastResult = `<div class="ev-free">🌀 <b>Uhranutí!</b> Teď ovládáš hrdinu <b>${q.name}</b>: ${CHARM_STEPS} pochody a ${CHARM_USES} vyhodnocení akcí. Nové zlato, předměty a odměny jsou tvoje; jeho původní majetek je nedotknutelný. Až skončíš, klepni na „Ukončit uhranutí“.</div>`;
  if (isCloud()) { const lv59 = addXp(m, CL59.XP_FIGHT); addLog(`⭐ ${m.name}: +${CL59.XP_FIGHT} zk. za úspěšné uhranutí.`); lastResult += `<div class="ev-free">⭐ Za úspěšné uhranutí <b>+${CL59.XP_FIGHT} zk.</b>${lv59}</div>`; } // v59 Oblačné město
  renderAll(); save(); openPanel(q.loc); setTimeout(centerOnActive, 60); aiKick();
}
function charmEnd() {
  const C = S.charm; if (!C) return; const m = S.players[C.mage], q = S.players[C.tgt], got = [];
  const g = Math.max(0, q.gold || 0); m.gold += g; q.gold = C.gold0; if (g) got.push(`+${g} 🪙`);
  const dgp = (q.gp || 0) - C.gp0; if (dgp > 0) { m.gp = (m.gp || 0) + dgp; q.gp = C.gp0; got.push(`+${dgp} GB`); } if (q.finale && (q.gp || 0) < WIN_GP) q.finale = false;
  const dp = (q.potions || 0) - C.pot0; if (dp > 0) { q.potions = C.pot0; const before = m.potions || 0; m.potions = Math.min(POTION_MAX, before + dp); const over = before + dp - m.potions; if (over) m.gold += 2 * over; got.push(`+${dp} lektvar`); }
  Object.keys(q.train || {}).forEach(k => { const d = (q.train[k] || 0) - (C.train0[k] || 0); if (d > 0) { m.train = m.train || {}; m.train[k] = (m.train[k] || 0) + d; q.train[k] = C.train0[k] || 0; got.push(`+${d} ${STAT_NAME[k] || k}`); } });
  if ((q.mount || null) !== C.mount0) { const nm = q.mount; q.mount = C.mount0; q.horse = !!C.mount0; if (nm) { m.mount = nm; m.horse = true; got.push(`mount ${MOUNTS[nm] ? MOUNTS[nm].n : nm}`); } }
  if (C.xp) got.push(`+${C.xp} XP`); C.items.forEach(id => got.push(`„${ITEM_BY_ID[id].name}“`));
  q.ai = C.ai0; S.cur = C.mage; Object.keys(C.keep).forEach(k => { S[k] = C.keep[k]; }); S.charm = null; S.pending = null; S.evq = null; S.npc = null; selAbility = null; selOpt = null;
  addLog(`🌀 Uhranutí skončilo: ${q.name} se probírá (${q.hp} ❤️). ${m.name} si odnáší: ${got.length ? got.join(', ') : 'nic'}.`, true);
  lastResult = `<div class="ev-free">🌀 Uhranutí skončilo – ${q.name} se probírá. Tvoje kořist: <b>${got.length ? got.join(', ') : 'nic'}</b>. Pokračuj ve svém tahu.</div>`;
  checkFinale(m); renderAll(); save(); openPanel(m.loc); setTimeout(centerOnActive, 60); aiKick();
}
const rumorOn = (p, k) => !!p && !!p.rumor && !!S && S.round <= p.rumor.until && (!k || p.rumor.k === k);
const rumorLeft = p => rumorOn(p) ? p.rumor.until - S.round + 1 : 0;
const fightBoj = p => rumorOn(p, 'zbabelec') ? 1 : 0; // odečte se od Boje v soubojích (boss, PvP)
const ZYR_HEROES = new Set(['zyrasha']), STONE_CD = 2, EGG_EVERY = 4, EGG_PEN = 2; // v37 Zyrasha (pravidla níže u Bratrova vajíčka)
const scoreOf = p => (p.gp || 0) * 1000 + (p.xp || 0); // „body“ = Grumpstone body, při shodě rozhodne méně zkušeností
function givePotion(p) { if ((p.potions || 0) < POTION_MAX) { p.potions = (p.potions || 0) + 1; return `+1 léčivý lektvar (${p.potions}/${POTION_MAX})`; } p.gold += 2; return `lektvar se už nevešel (${POTION_MAX}/${POTION_MAX}) – místo něj +2 🪙`; }
// Krok navíc s mountem neplatí v tahu, kdy je hrdina zdržen: vynucený odpočinek po 0 životech, Prokletí nebo nezdar (mlha).
// Dobrovolný odpočinek (např. v krčmě) je akce lokace – krok navíc platí.
const baseSteps = () => isFrozen() ? FZ_STEPS : STEPS; // v38 Zmrzlej kraj: 3 pochody
const isMordraga = p => !!p && p.hero === 'mordraga'; // v64 Mordraga: 3 pochody, každé 3. kolo unavená (2 pochody)
const mordTired = p => isMordraga(p) && !!(S && S.round && S.round % 3 === 0);
const mordBadge = p => mordTired(p) ? ' · <span class="pc-ev bad" title="Mordraga je unavená – každé 3. kolo může udělat jen 2 pochody">🐴💤 Unavená (2 pochody)</span>' : '';
const karmaEvStepPen = p => (p && S && S.event && S.event.round === S.round && (S.event.karmaStepPen || []).includes(S.players.indexOf(p))) ? 1 : 0;
const karmaEvUseBonus = () => (S && S.event && S.event.round === S.round && (S.event.karmaBonus || []).includes(S.cur)) ? 1 : 0;
const karmaEvUsePen = () => (S && S.event && S.event.round === S.round && (S.event.karmaUsePen || []).includes(S.cur)) ? 1 : 0;
const stepsOf = p => isGrumpy(p) ? 1 : Math.max(1, baseSteps() + (hasMount(p) && !(S && S.noMount && S.players && p === cur()) ? (isMordraga(p) ? ((mordTired(p) ? 2 : 3) - baseSteps()) : (isCloud() ? 2 : 1)) : 0) + (luckyFor(p) ? 1 : 0) - (p && S && p.fleeLose === S.round ? 1 : 0) - karmaEvStepPen(p) + (S && orcFx('spal_jako_dudek') ? 1 : 0) - (p && S && orcFx('orci_valka') && orcFx('orci_valka').who.includes(S.players.indexOf(p)) ? 1 : 0) - (p && S && orcFx('orci_sarvatka') && (orcFx('orci_sarvatka').who || []).includes(S.players.indexOf(p)) ? 1 : 0) - (p && S && orcFx('orkove_za_humny') && (orcFx('orkove_za_humny').who || []).includes(S.players.indexOf(p)) ? 1 : 0) + (p && bratBonus(p) === 'march' ? 1 : 0)); // v27 + v64 + v67
const MAXST = () => S && S.charm ? CHARM_STEPS : stepsOf(S && S.players ? cur() : null); // v32 Uhranutí: 3 pochody
const isMountStep = p => hasMount(p) && S.steps > baseSteps();
// v25 Kája: s mountem (3 pochody) smí hrdina za kolo vyhodnotit celkem 2 akce lokací – kdekoli ze 3 lokací, tedy i až na konci 3. pochodu,
// pokud jednu cestou vynechal. Bez mounta beze změny (2 pochody = nejvýš 2 akce). Počítadlo S.usedN je ve stavu hry (uložení i online).
const MOUNT_USES = 2;
const mountTurn = () => MAXST() > baseSteps();
const usesCap = () => { const c = S && S.charm ? CHARM_USES : isGrumpy(cur()) ? 1 : Math.max(0, (isFrozen() ? FZ_USES : MOUNT_USES) + (luckyFor(cur()) ? 1 : 0) + (S.bonusUses || 0) + (orcFx('spal_jako_dudek') ? 1 : 0) + karmaEvUseBonus() - karmaEvUsePen()); return S && S.wolfTurn ? Math.max(2, c) : c; }; // v67 karma events + v70 Hargan wolf
const usesLeft = () => Math.max(0, usesCap() - (S.usedN || 0));
const XP_PER_LEVEL = 10, MAX_LEVEL = 10; // v11: zkušenosti na level zdvojnásobeny (dřív 5·L), strop level 10

// ---------- HRDINOVÉ ----------
const AL = {
  LG: ['Zákonně dobrý', 'Lawful Good', 'good'], NG: ['Neutrálně dobrý', 'Neutral Good', 'good'], CG: ['Chaoticky dobrý', 'Chaotic Good', 'good'],
  LN: ['Zákonně neutrální', 'Lawful Neutral', 'neutral'], TN: ['Pravý neutrál', 'True Neutral', 'neutral'], CN: ['Chaoticky neutrální', 'Chaotic Neutral', 'neutral'],
  LE: ['Zákonně zlý', 'Lawful Evil', 'evil'], NE: ['Neutrálně zlý', 'Neutral Evil', 'evil'], CE: ['Chaoticky zlý', 'Chaotic Evil', 'evil']
};
const SIDE_LABEL = { good: 'Dobrý', neutral: 'Neutrální', evil: 'Zlý' };
// side = strana pro pravidla (osa dobro–zlo)
const HEROES = [
  { id: 'conrad', sex: 'm', name: 'Conrad Grumpstone', cls: 'Tank', ic: '🛡️', al: 'LG', desc: 'Tank. Čestný bojovník rodu Grumpstoneů – štít, meč a „Ve jménu cti a krále!“',
    motto: '„Skutečným hrdinstvím není porazit každého nepřítele, ale dokázat odložit meč a začít znovu žít.“',
    lore: 'Conrad Grumpstone je rytíř elfského království. Na začátku příběhu ho poznáváme jako sympatického, dobrosrdečného a pragmatického muže, který má smysl pro humor, dokáže se rozhodovat v obtížných situacích a není typickým namyšleným rytířem. Přestože je věrný svému králi a povinnostem, postupně začíná pochybovat o tom, zda jsou rozhodnutí jeho panovníka skutečně správná.|## Válka s orky|Conrad slouží pod elfským králem během války proti orkům. Král nařídí shromáždit a soustředit veškeré dostupné síly na nadcházející válku. Conrad s ostatními vojáky plní rozkazy, zatímco vesnice v okolí zůstávají bez dostatečné ochrany.|Conrad si stále více uvědomuje, že obyčejní lidé potřebují pomoc, ale jako voják musí poslouchat rozkazy. Tato skutečnost ho později začne pronásledovat.|Samotná válka dopadne katastrofálně. Ani jedna strana nedosáhne skutečného vítězství. Obě armády jsou zdecimované, vojska se rozpadají a elfský král padne.|Během jedné z bitev se Conrad ocitne uprostřed hustého kouře a prachu. V nepřehledném chaosu proti němu vyběhne elfská bojovnice s napřaženým mečem. Conrad ji v tu chvíli považuje za nepřítele a reaguje rychleji než ona. Probodne ji svým mečem.|Teprve později si uvědomí, že šlo o spojenkyni z vlastních řad. Nikdy ji předtím neznal a ani ona v kouři nepoznala jeho. Byla to tragická nehoda uprostřed války, ale Conrad si její smrt nedokáže odpustit.|Po skončení bojů zůstává mezi mrtvými a troskami bojiště. Vzpomíná na padlé vojáky, na zbytečně zničené životy a na vesnice, které měly být chráněny. Uvědomuje si, že válka mu vzala téměř všechno, čemu věřil.|Právě mezi mrtvými skládá osobní přísahu: už nikdy nikoho nezabije.|Rozhodne se opustit život rytíře, odejít od války a začít znovu.|## Nový život a setkání s Bruinem|Conrad se vydává do malé vesnice, kde chce zapomenout na válku, své padlé spolubojovníky i na Elaru, se kterou měl před válkou milostný románek.|Touží po obyčejném životě bez rozkazů, bitev a královských intrik.|Jednoho dne ho však v lese přepadnou loupežníci. Během této nepříjemné události se setká s velmi neobvyklým tvorem – dobrosrdečným medvědem jménem Bruine, který dokáže mluvit.|Bruine je přátelský, trochu svérázný a má poněkud dětský pohled na svět. Přestože jejich první setkání není zrovna ideální, brzy mezi nimi vznikne pevné přátelství.|Conrad a Bruine se postupně stanou nerozlučnou dvojicí. Místo toho, aby se Conrad věnoval poklidnému životu, začnou spolu provádět různé dětinské neplechy po vesnici. Jejich dobrodružství jsou často směšná, někdy problematická a občas končí pořádným průšvihem.|Jednou společně vyplení místní vinárnu. V její tajné místnosti objeví a ukradnou magický náramek se symbolem dvou propletených hadů.|Tím však překročí hranici, kterou jim místní obyvatelé nehodlají odpustit.|Starosta a místní lord Firebeard se rozzuří a rozhodnou se najmout profesionálního zabijáka, který má oba problémové společníky zlikvidovat.|Tím zabijákem je elf Thorne.|## Setkání s Thornem|Thorne dostane zakázku na odstranění Conrada a Bruinea. Vydává se po jejich stopách a nakonec je zastihne v lese.|Dojde ke krátké, ale intenzivní šarvátce. Thorne se ukáže jako mimořádně schopný asasín a Conrad musí využít všech svých bojových zkušeností.|Conrad nakonec Thorna porazí, ale rozhodne se ho nezabít. Dodrží svou přísahu, kterou složil po válce.|Thorne je tímto rozhodnutím překvapen. Postupně mezi nimi vznikne vzájemný respekt a z původních nepřátel se stanou přátelé.|Conrad, Bruine a Thorne později společně cestují po království. Jejich vztah připomíná přátelství mezi bratry. Conrad a Thorne jsou však povahově odlišní, a proto se často navzájem popichují. Conrad je dobrosrdečný a pragmatický, zatímco Thorne bývá uzavřený, chladný a cynický.|Přesto si jeden druhého váží a jejich společná dobrodružství je ještě více sblíží.|Společně se postaví temnému rytíři Dravenovi a čarodějnici Morganě. Zažijí nebezpečná dobrodružství, během kterých se k nim přidá také bard Finn.|Nakonec se jim podaří osvobodit město a jejich hrdinské činy se stanou známými po celém království.|## Návrat k Elaře|Přestože Conrad našel nové přátele a nový způsob života, jeho minulost ho stále pronásleduje.|Postupně zjistí, že Elara, žena, se kterou měl kdysi milostný románek, je v nebezpečí. Rozhodne se ji najít a zachránit.|Zároveň v sobě znovu objevuje staré city. Přemýšlí, zda by spolu nemohli začít znovu a vrátit se k tomu, co mezi nimi kdysi bylo.|Jeho cesta ho zavede až do písečných zemí, kde poznává šamanku Zaru.|Zara je úplně jiná než Elara. Její povaha, síla a způsob života Conrada zaujmou. Postupně se do sebe zamilují a Conrad poprvé po dlouhé době cítí, že by mohl mít skutečnou budoucnost.|Přesto se rozhodne pokračovat ve své cestě a zachránit Elaru. Ví, že musí uzavřít minulost, než bude moci začít nový život.|Zara se na něj zlobí, protože nechápe, proč odchází za ženou ze své minulosti, když už spolu mohli být šťastní. Nakonec však pochopí jeho důvody a nechá ho jít.|## Záchrana Elary a porážka Morgany|Conrad nakonec Elaru najde a podaří se mu ji zachránit.|Během společných událostí však pochopí, že jejich někdejší láska už neexistuje. Stále mu na Elaře záleží a nechce, aby se jí něco stalo, ale jeho city se změnily. Už ji nemiluje tak jako dřív.|Jejich společná minulost je konečně uzavřena.|Conrad se následně znovu spojí s Bruinem a dalšími přáteli. Společně se postaví zlé čarodějnici Morganě a podaří se jim ji nadobro porazit.|Po všech těchto událostech Conrad konečně ví, co chce od života.|Nechce se vracet k rytířství, válkám ani královským povinnostem. Nechce už být vojákem, který musí poslouchat rozkazy a rozhodovat o životech ostatních.|Rozhodne se zůstat na vesnici a začít úplně nový život.|## Nový začátek|Conrad a Bruine se společně pustí do stavby vlastní farmy. Po všech dobrodružstvích, nebezpečích a bojích si konečně užívají obyčejný život.|Conrad už nemusí nosit rytířskou zbroj ani vytahovat meč. Místo bitev ho čeká práce na farmě, každodenní starosti a především přátelství s Bruinem.|Jednoho dne však na farmu přijíždí Zara.|Conrad je překvapený, když zjistí, že je těhotná.|Bruine se na Conrada podívá, chvíli přemýšlí a potom se s typickou bezelstností zeptá: „Takže já budu strejda?“|Conradův příběh tak končí novým začátkem. Bývalý rytíř, který si celý život vyčítal válečné hrůzy, nechtěnou smrt spojenkyně a neschopnost ochránit obyčejné lidi, konečně nachází klid.|Už nemusí zachraňovat království ani bojovat ve válkách. Našel přátele, lásku a rodinu.|Conrad Grumpstone nakonec pochopil, že skutečným hrdinstvím není porazit každého nepřítele, ale dokázat odložit meč a začít znovu žít.'.split('|') },
  { id: 'finn', sex: 'm', name: 'Finn & Bruine', cls: 'Hybrid (bard a medvěd)', ic: '🎻', al: 'CG', desc: 'Hybrid. Půltrpasličí bard s uspávací harfou a mluvící medvěd – „redistribuční umělci“.',
    motto: '„My nejsme zloději. My jsme… redistribuční umělci.“',
    lore: 'Finn je napůl trpaslík, napůl člověk. Proto je menší než průměrný trpaslík, má kudrnaté vlasy, věčný úsměv a charisma, které by dokázalo prodat led i eskymákovi. Jeho matka byla lidská tavernová zpěvačka, otec tvrdohlavý trpasličí horník. Z toho spojení vznikl excentrický bard, který místo sekery nosí kouzelnou harfu a místo zbroje pestrobarevný kabát.|Bruine je obrovský hnědý medvěd, který mluví. Jak přesně k tomu došlo, už nikdo neví (ani on sám). Nejspíš nějaké staré kouzlo nebo prostě „medvědí štěstí“. Je to dobrosrdečný trouba s hlasem jako když se valí sudy po schodech. Miluje med, drbání za uchem a Finna.|<b>Jak to všechno začalo</b>|Na začátku prvního dílu Grumpstone našel Bruine Conrada Grumpstonea přivázaného ke stromu uprostřed banditického tábora. Conrad byl v bezvědomí, bandité se chystali ho oloupit a pověsit. Bruine se na ně jen podíval, zařval „MEDVĚDÍ SPRCHA!“ a vyhnal je do lesa jako hejno slepic. Conrad se probudil s medvědem, který mu olizoval obličej. Od té chvíle byli kamarádi.|Finn se k nim přidal o pár dní později v krčmě, kde svou harfou omylem uspal celou hospodu — včetně výběrčího daní. Conradovi se to líbilo, a tak vznikla parta tří idiotů, kteří zachraňují svět spíš náhodou než záměrně.|<b>Jejich specialita? Lumpárny, které nikomu neubližují (téměř)</b>|Ukradli svatební dort přímo z okna pekaře a utekli s ním na medvědovi. Jednou zničili svatbu (úplnou náhodou) — Finn hrál příliš veselou píseň, Bruine tančil a shodil stan. Pravidelně vybíjejí „turnaje“ s veverkami (Finn hraje na harfu, Bruine se snaží veverky chytit). Kradou koláče z oken — Bruine je nosí v tlamě, Finn je rozdává dětem.|<b>Klíčové momenty</b>|Finn svou harfou několikrát zachránil celou partu — uspal trolla, rozzuřeného medvěda (jiného než Bruineho), nebo celou smečku vlkodlaků.|Na konci prvního dílu, když gobliní assassin v noci přišel zabít spícího Conrada, Bruine ho tiše (pro medvěda) sledoval, pak ho jedním švihem tlapy srazil do trávy a „rozcupoval“ jako starý hadr. Conrad se probudil jen na to, jak nad ním stojí medvěd s trochou gobliní krve na čenichu a říká: „Spíš dál, kámo. Bruine to má pod kontrolou.“|<b>Osobnost</b>|Finn je charismatický, chaotický, mluví víc než celá vesnice dohromady. V krčmách ho milují, protože umí rozesmát i toho nejzamračenějšího trpaslíka.|Bruine je ten dobrák, který by neublížil mouše… pokud ta moucha neohrožuje jeho kamarády. Pak se z něj stane „medvědí hněv“, ale hned potom je mu to líto a jde se omluvit (i mrtvému goblinovi).|Společně jsou pro Conrada ti nejlepší parťáci, jaké si mohl přát. Nejsilnější ani nejmoudřejší nejsou, ale rozhodně jsou nejzábavnější partou v celém Grumpstone.'.split('|') },
  { id: 'josepho', sex: 'm', name: 'Josepho', cls: 'Druid', ic: '🌳', al: 'NG', desc: 'Druid. Satyr, který panovou flétnou probouzí živé stromy. Speciální schopnost – 🌳 Probuzení stromovce: 1× za 3 kola se vyléčí o 3 ❤️ a stromovec praští bosse na jeho nebo sousední lokaci za 3 ❤️ (bez bosse poblíž +1 GB).',
    motto: '„Chránit život, léčit zkázu a pomáhat těm, kteří se sami nedokážou bránit.“',
    lore: 'Josefo je mírumilovný satyrský druid, který většinu svého života tráví v hlubokých lesích, kde pečuje o rovnováhu přírody. Rozumí řeči zvířat, dokáže ovládat přírodní živly a jeho kouzelná moc umí léčit nejen zranění, ale také nákazy, které ničí lesy, a dokonce i temnou černou magii, jež otrávila půdu a kořeny stromů.|Jednoho dne však spatřil, jak na lidské vesnice zaútočila armáda orků. Josefo věděl, že samotná příroda nedokáže ochránit všechny nevinné, a tak vyslal svou věrnou sovu, aby varovala rytíře Conrada Grumpstonea. Díky jeho včasnému varování se rytíři mohli připravit a útok orků odrazit.|Josefo nikdy netoužil po slávě ani po bohatství. Jeho úkolem je chránit život, léčit zkázu a pomáhat těm, kteří se sami nedokážou bránit.|Ačkoliv je jeho srdce na správném místě, jeho vztah k přírodě je někdy až… příliš osobní. Kromě zvláštních intimních chvilek se stromy a keři, kdy olizuje kůru a šeptá javorům sladké nesmysly, je Josefo skutečně satyrem se srdcem na pravém místě.'.split('|') },
  { id: 'zara', sex: 'f', female: true, name: 'Zara', cls: 'Šamanka', ic: '🌊', al: 'NG', alName: 'Neutrálně dobrá', desc: 'Šamanka. Vyvolává vodní živly a věří na podivné rituály. Speciální schopnost – 🌊 Rituál plodnosti: 1× za 3 kola +3 ❤️ a +2 🪙.',
    motto: '„No… aspoň vím, že zaklínadlo na plodnost funguje. Jen trochu… moc.“',
    lore: 'Zara je nádherná, smyslná a hluboce duchovní žena z písečných zemí. Vypadá jako živoucí bohyně plodnosti, což má své důvody… a jeden z nich je dost vtipný.|V jejím malém krámku plném korálků, amuletů a talismanů proti zlým duchům ji Conrad s Finnem potkali náhodou. Conrad se na ni zadíval, Zara se usmála, a bylo to láska na první pohled (Finn pak tři dny zpíval „Conrad je zamilovaný troubel“).|Zara je opravdu velmi mocná šamanka, ale většinu času to maskuje za „obyčejnou obchodnici s korálky“. Svou pravou sílu ukazuje jen zřídka.|Ten slavný rituál, o kterém se dodnes šeptá:|Jednou chtěla udělat jednoduché zaklínadlo pro úrodu melounů ve vesnici. Omylem však přehodila dvě slova v prastarém jazyce ruin. Místo melounů jí enormně narostla prsa. Na tři týdny. Musela nosit speciální šátek a chodit bokem dveřmi. Když se to konečně vrátilo do normálu, řekla jen:|„No… aspoň vím, že zaklínadlo na plodnost funguje. Jen trochu… moc.“|Conrad se tomu směje dodnes. Zara se červená a hned mění téma.|Na konci prvního dílu Grumpstone přijela na vesnici těhotná. Položila Conradovi ruku na břicho a s úsměvem řekla:|„Tentokrát jsem si zaklínadlo pohlídala.“|Zara je klidnější a duchovnější než Elara – méně společenská, více mystická, ale s tím typickým šibalským úsměvem, který Conrada vždycky dostane.'.split('|') },
  { id: 'elara', sex: 'f', female: true, name: 'Elara Whispermoon', cls: 'Diplomatka', ic: '🌙', al: 'TN', alName: 'Pravá neutrálka', desc: 'Diplomatka. Svádění a přízeň politiků; ve městech ji chrání domobrana, v divočině je zranitelná. Speciální schopnost – 💋 Svůdný pohled: 1× za 3 kola ve městě nebo vesnici vymámí 3 🪙 z hrdiny na stejné lokaci (nemá-li nikdo 3 🪙, dají jí obdivovatelé 2 🪙) a získá +1 GB.',
    lore: 'Elara Whispermoon se narodila v malé, poklidné vesnici, daleko od velkých konfliktů a válek. Její obyčejný život však náhle skončil, když vesnici napadla skupina orků. Velká část osady byla zničena a mnoho jejích obyvatel zahynulo. Elara patřila k hrstce těch, kteří masakr přežili. Bez domova a bez možnosti vrátit se ke svému dosavadnímu životu musela odejít do neznámého světa a najít způsob, jak přežít.|Nakonec získala místo v armádě, kde pracovala jako kuchařka a pradlena. Nebyla válečnicí ani šlechtičnou, ale díky službě v armádě se dostala do společnosti vojáků, rytířů a dobrodruhů. Právě tam poznala Conrada Grumpstonea. Postupně se sblížili a jejich přátelství přerostlo v romantický vztah. Elara v Conradovi na nějaký čas našla lásku, bezpečí a společníka, kterého po ztrátě domova potřebovala.|Jejich vztah však nakonec nevydržel. Jiný rytíř použil na Elaru kouzlo, jehož vlivem byla Conradovi nevěrná. Když pravda vyšla najevo, jejich románek skončil bolestivým rozchodem. Přestože se jejich cesty rozešly, společná minulost je měla ještě jednou spojit.|Po válce Elara zmizela během plavby na lodi. Conrad se ji později vydal hledat, ale mezitím byla Elara odkázána sama na sebe. Cestovala, přežívala v neznámých krajích a musela se spoléhat pouze na vlastní schopnosti, důvtip a odvahu. Postupně se naučila, že v nebezpečném světě se nemůže vždy spoléhat na pomoc druhých.|Když ji Conrad konečně našel, zachránil ji z její obtížné situace. Jenže během jejich odloučení se mnohé změnilo. Conradovo srdce už patřilo Zaře. Přestože s Elarou sdílel společnou minulost a kdysi ji miloval, jeho city se změnily a už ji neviděl jako ženu, se kterou chce strávit zbytek života.|Elara se přesto připojila ke Conradovi, medvědovi Bruinovi a bardovi Finnovi v boji proti zlé čarodějnici Morganě. Společně se postavili její temné moci a nakonec ji porazili. I přes komplikovanou minulost dokázali znovu bojovat na stejné straně, když čelili společnému nepříteli.|Po Morganině porážce si Elara uvědomila, že její místo po Conradově boku už neexistuje. Poněkud zhrzená a zklamaná zjištěním, že muž, kterého kdysi milovala, našel štěstí s jinou ženou, se rozhodla nezůstávat v jeho stínu. Vydala se do města, kde chtěla začít úplně nový život.|Elara není klasická pohádková hrdinka. Je to žena, která přišla o domov, poznala lásku, udělala vlastní chyby, zažila zradu, ztrátu i dlouhé období nejistoty. Tyto zkušenosti z ní postupně vytvořily nezávislou, sebevědomou a vynalézavou osobnost. Dokáže být okouzlující, koketní, přesvědčivá a někdy také manipulativní. Často využívá svého půvabu, inteligence a přirozeného charismatu, aby dosáhla toho, co chce.|Pod jejím sebevědomým zevnějškem se však skrývá žena, která zažila odmítnutí a bolest a naučila se spoléhat především sama na sebe. Není vyloženě zlá, ale ani bezvýhradně ušlechtilá. Její rozhodování se často řídí vlastními zájmy, touhami a emocemi.|Její minulost s Conradem zůstává důležitou součástí jejího života, ale odmítá, aby určovala její budoucnost. Nyní je odhodlaná vybudovat si vlastní postavení, najít nové příležitosti a zjistit, co jí svět ještě může nabídnout.'.split('|') },
  { id: 'piddlewick', sex: 'm', name: 'Piddlewick', cls: 'Diplomat', ic: '📸', al: 'TN', desc: 'Diplomat. Gnómí paparazzi „Klikací“ Sněžný – roztomilost a kompromitující materiál. Speciální schopnost – 📸 Kompromitující skica: 1× za 3 kola vydírá hrdinu na své nebo sousední lokaci a vezme mu až 4 🪙, navíc +1 GB.',
    motto: '„Lidé neplatí za pravdu. Platí za to, aby pravda zůstala skrytá.“',
    lore: 'Piddlewick se narodil jako úplně obyčejný malý gnóm v zapadlé vesnici Houbičkový Pahorek. Už jako dítě zjistil, že má dvě obrovské superschopnosti: je neuvěřitelně roztomilý (lidi mu automaticky dávají sušenky a peníze) a dokáže zmizet rychleji než myš v pytli s obilím.|Když mu bylo 12, přistihl starostu vesnice, jak líbá manželku pekaře za stodolou. Místo aby utekl, vytáhl si pergamen a nakreslil to. Starosta mu dal 5 zlatých, aby to „nikdy nikomu neukázal“. Piddlewick to samozřejmě okamžitě ukázal celé vesnici a ještě si na tom vydělal.|<b>Jak se dostal k Thorneovi</b>|Po několika velkých skandálech (včetně aféry „Král a tři dryády v jedné vaně“) musel Piddlewick utéct z království. Utíkal tak rychle, že skončil v přístavním městě, kde potkal Thorna, který právě zakládal „Soukromou detektivní kancelář Elf Service“.|Thorne potřeboval někoho, kdo se vejde do větracího otvoru, nakreslí kompromitující obrázek za 30 sekund a hlavně ho nezradí (protože všichni ostatní ho už zradili).|Piddlewick souhlasil pod podmínkou, že u něj Thorne uloží nouzový balíček: 200 zlatých, rezervní dýky a láhev „Elfího speciálu“ (což je vlastně jen silný jablečný mošt, ale Thorne to neví).|Teď spolu fungují jako geniální, ale naprosto dysfunkční duo: Thorne řeší případ, Piddlewick leze komíny, skrývá se v květináčích, pod postelemi a v kanálech. Když to bouchne, utíká jako vystřelený z praku a křičí tenkým hláskem: „Já nic neviděl! Já jsem jen malý roztomilý gnóm!!!“|<b>Osobnost a vtipné detaily</b>|Je smrtelně vystrašený z čehokoliv většího než on sám (což je skoro všechno). Přesto mu úplně chybí pud sebezáchovy, když jde o dobrý skandál. Nosí u sebe vždycky malý skicák a kouzelné pero, které „samo kreslí to nejhorší“. Má fobii z velkých bot („vždycky mě málem sešlápnou“).|Když je opravdu v úzkých, použije svou tajnou schopnost „Gnómí nouzový únik“ – schoulí se do klubíčka a předstírá, že je jen roztomilá hračka. Funguje to překvapivě často.'.split('|') },
  { id: 'thorne', sex: 'm', name: 'Thorne', cls: 'Assassin', ic: '🗡️', al: 'CN', desc: 'Assassin. Rychlý elfí zabiják z Elf Service. Speciální schopnost – Otrávené šípy: 1× za tah zasáhne na sousední lokaci bosse (−5 ❤️) nebo protihráče (−2 ❤️) ještě před přesunem.',
    motto: '„Nikdy jsem nebyl dokonalým hrdinou. Ale správné věci dělám, i když za ně musím zaplatit.“',
    lore: 'Thorne je elfí asasín, zloděj a zkušený infiltrátor. Vyniká přirozenými elfími schopnostmi, mimořádnou rychlostí, obratností, tichým pohybem a přesností. Je inteligentní, všímavý, pragmatický a většinou málomluvný. Nerad zbytečně mluví a problémy raději řeší chytrostí než hrubou silou. Přestože není klasickým hrdinou, má vlastní morální zásady a není od základu zlý.|## Mládí a vyhnanství|Thorne pochází ze staré elfí rodiny žijící v odlehlých zamrzlých horách. V mládí se zamiloval do nesprávné ženy. Kvůli svým citům k ní postupně začal zanedbávat vlastní rodinu a nakonec ji dokonce okrádat, aby uspokojil její požadavky. Když se na jeho jednání přišlo, rodina ho zavrhla. Thorne byl vyhoštěn a ztratil domov i možnost návratu.|Bez rodiny a zázemí se musel naučit přežít sám. Postupně se stal profesionálním nájemným zabijákem. Díky svým přirozeným elfím schopnostem, rychlosti, obratnosti a mimořádné tichosti se vypracoval ve velmi schopného asasína.|Nikdy však nebyl bezcharakterním vrahem. Odmítal zabíjet nevinné lidi a své zakázky přijímal především na bandity, nebezpečné zločince a zkorumpované politiky. Nebyl hrdinou, ale měl vlastní pravidla, kterými se řídil.|## Setkání s Conradem a Bruinem – Grumpstone|Jednoho dne dostal Thorne zakázku od starosty malé vesnice. V místní pochybné knajpě se dozvěděl, že má vypátrat a zabít dva bandity, kteří způsobují problémy místním obyvatelům.|Netušil však, že jeho cílem jsou dva velmi neobvyklí protivníci: Bruine, mluvící medvěd, a Conrad Grumpstone, bývalý rytíř, který opustil své postavení ještě před válkou.|Během střetu se Thornovi podařilo vážně zranit Bruinea otráveným šípem. Conrad se však ukázal jako mnohem schopnější protivník, než Thorne očekával. V souboji ho porazil, ale díky své osobní přísaze nezabíjet mu daroval život.|Thorne později pocítil výčitky svědomí a rozhodl se vrátit. Zjistil, že Bruine přežil, ale oba jeho protivníci byli uvězněni v žaláři místního lorda Firebearda, který si s nimi potřeboval vyřídit staré účty.|Thorne se rozhodl napravit svou chybu a oba osvobodil. Z původních nepřátel se postupně stali přátelé.|## Společná dobrodružství|Thorne pokračoval v cestování společně s Conradem a Bruinem. Během svých dobrodružství se postavili temnému rytíři Dravenovi a čarodějnici Morganě.|Společně osvobodili město a jejich hrdinský čin se stal námětem písně, kterou o nich složil bard Finn.|Thorne tak poprvé zažil, jaké to je být součástí něčeho většího než vlastní zakázky. Už nebojoval pouze za odměnu, ale také za lidi, kterých si postupně začal vážit.|## Návrat do zamrzlých hor|Později se Thorne a Conrad vydali pro radu do zamrzlých hor, kde žila Thornova rodina. Pro Thorna to byla příležitost vrátit se ke svým kořenům a možná alespoň částečně napravit svou minulost.|Jeho rodina ho však odmítla přijmout. Conrada naopak přivítali, protože měl čistou minulost a nebyl zatížen Thornovými proviněními.|Thorne pochopil, že některé věci už změnit nedokáže. S Conradem se rozloučil a vydal se vlastní cestou do vzdáleného ostrovního království.|## Založení Elf Service|Thorne se rozhodl přijmout svou minulost a přestat se snažit být někým, kým nikdy nebyl. Věděl, že z něj nebude klasický rytíř ani bezchybný hrdina.|Na ostrovech založil vlastní agenturu Elf Service, soukromou detektivní a zprostředkovatelskou službu, která nabízí pomoc lidem v nouzi.|Thorne přijímá nejrůznější zakázky, pátrá po zločincích, řeší nebezpečné případy a pomáhá těm, kteří se sami nedokážou bránit. Jeho služby však nejsou zadarmo. Dobré skutky může člověk dělat, ale také z nich musí nějak žít.|Postupně si vybuduje pověst schopného, ale poněkud svérázného detektiva, který se nezalekne ani těch nejnebezpečnějších protivníků.|## Elf Service 2 – Cena vlastních rozhodnutí|Ve druhém filmu se Thorne dostává do konfliktu s pirátským kapitánem El Chabrusem a mocnou Baronkou, kteří společně ovládají ostrovní království a svými zájmy ohrožují obyčejné obyvatele.|Thorne se infiltruje na pirátskou loď a postupně se dostává do blízkosti El Chabruse. Jeho skutečným cílem je rozeštvat kapitána a Baronku a přimět je k otevřenému konfliktu.|Při svém plánu využívá manipulaci, lest a vlastní schopnosti asasína. Nakonec se mu podaří oba protivníky obrátit proti sobě. Jeho plán však funguje až příliš dobře.|Mezi piráty a městskou gardou vypukne krvavá bitva, která zasáhne celé městečko. Umírají nejen ozbrojenci, ale také nevinní obyvatelé. Thorne si uvědomuje, že jeho rozhodnutí mělo mnohem větší následky, než původně zamýšlel.|Během chaosu se snaží zachraňovat civilisty a pomáhá jim dostat se do bezpečí. El Chabrus nakonec umírá po pádu do propasti a Baronka rovněž zahyne.|Silvie De Saint, která byla kapitánovi blízká, nedokáže Thornovi odpustit jeho podíl na kapitánově smrti. Přestože ho nedokáže zabít, odchází od něj se slzami v očích.|Po skončení konfliktu se Thorne prochází městečkem a vidí, jak si jeho obyvatelé navzájem pomáhají obnovovat zničené domy. Někteří ho vítají s úsměvem a vděčností, jiní ho však viní ze smrti svých blízkých. Především bývalí vojáci městské gardy mu nemohou odpustit, že jeho plán rozpoutal válku, ve které zahynuli jejich přátelé.|Starý starosta se vrací, aby znovu převzal vedení města. Thornovi vysvětlí, že velká rozhodnutí nikdy nemusejí mít dokonalý výsledek a často přinášejí oběti. Přesto mu řekne, že kdyby byl na jeho místě, pravděpodobně by se zachoval stejně. Nabídne mu důležité místo po svém boku jako rádci.|Thorne nabídku zvažuje, ale nakonec ji odmítne. Uvědomuje si, že jeho čas na ostrovech skončil. Společně s bardem Finnem se vydává na další cestu.|## Elf Service 3 – Poslední cesta|Ve třetím filmu se Thorne vrací jako vedlejší postava a zkušený mentor nové hlavní hrdinky.|Příběh se odehrává v zemi, kterou ovládá krutý Lord Varaka, jenž má na svědomí rozsáhlé otroctví a utrpení místního obyvatelstva.|Thorne se do této země dostává náhodou a postupně se zaplete do konfliktu. Tentokrát není hlavním hrdinou, ale zkušeným průvodcem, který pomáhá nové protagonistce pochopit nebezpečí, kterému čelí.|Do příběhu se znovu zapojuje také Conrad, který se k Thornovi připojuje jako jeho parťák. Jejich společné chvíle připomínají stará dobrodružství z prvního filmu.|Postupně se však konflikt vyostřuje a Thorne se rozhodne pomoci s osvobozením otroků. Při závěrečné záchranné akci nakonec položí život.|Jeho cesta končí jako cesta člověka, který kdysi ztratil vlastní domov, rodinu a důvěru druhých, ale postupně našel vlastní způsob, jak pomáhat ostatním. Nikdy se nestal dokonalým hrdinou. Přesto nakonec obětuje svůj život za svobodu lidí, které ani neznal.|Thorne nikdy nebyl dokonalým hrdinou. Byl to člověk, který se navzdory vlastní minulosti rozhodl dělat správné věci, i když za ně musel nést následky.'.split('|') },
  { id: 'silvia', sex: 'f', female: true, name: 'Silvia De Saint', cls: 'Assassin', ic: '⚓', al: 'CN', alName: 'Chaoticky neutrální', desc: 'Assassin. Pirátská důstojnice. Speciální schopnost – Rychlá šavle: při bojovém hodu 6 okamžitě hází ještě jednou a druhý hod přičte k útoku (karta i bonusy jen jednou).',
    motto: '„Dnes spojenec, zítra nepřítel – a pozítří ti ukradnu loď.“',
    lore: 'Sylvia de Saint vyrůstala jako sirotek, dokud si ji ze sirotčince neodvedl starý elfský pirátský kapitán El Chabrus. Přestože byl obávaným záporákem, k Sylvii se choval téměř jako k vlastní dceři. Vyrostla tak mezi piráty, naučila se žít podle jejich pravidel a postupně se stala první důstojnicí jeho lodi.|Sylvia je divoká, drzá, vtipná a nebezpečně nepředvídatelná. Na rozdíl od svého kapitána však nemá radost z krutosti a nikdy nezabíjí jen pro potěšení. Její život se změnil, když se na palubě seznámila s elfím asasinem Thornem. Ten se na loď infiltroval a postupně ji zatáhl do dobrodružství, která vedla k rozvrácení spojenectví mezi El Chabrusem a bezohlednou baronkou. Ta chtěla vyhnat původní obyvatele ostrovního města a zabrat jejich domovy, zatímco El Chabrus toužil ovládnout moře silou.|Když se jejich spojenectví rozpadlo a vypukla bitva o město, Sylvia zůstala věrná svému kapitánovi. El Chabrus však v boji padl a Sylvia jeho smrt Thornovi nikdy úplně neodpustila. Přesto ho nedokázala zabít. Mezi nimi totiž vzniklo něco, co ani jeden z nich nedokáže snadno pojmenovat.|Sylvia nakonec odplula se zbytky své pirátské posádky, ale její příběh s Thornem zdaleka neskončil. Je to žena, která může být jednou spojencem, podruhé nepřítelem a potřetí vám ukrást loď, zatímco se s vámi směje u sklenky rumu. Sylvia de Saint je zkrátka divoká karta moří – a nikdo, ani ona sama, netuší, kam ji příští vítr zavane.'.split('|') },
  { id: 'hargan', sex: 'm', name: 'Hargan Grimaxe', cls: 'Lovec', ic: '🏹', al: 'LE', desc: 'Lovec. Trpasličí lovec s vlkem Krvavý Dráp. Speciální schopnost – Věrný vlk: každé 2. kolo vyšle vlka (Boj o 1 nižší než Hargan) samostatně bojovat s bossem bez ztráty akce lokace ani vlastních ❤️.',
    motto: '„Hlava je hlava. Ať už je na ní vina, nebo není – pokud je na ni vypsaná cena, má hodnotu.“',
    lore: '(Lovec lidí / bounty hunter, společník obrovský šedý vlk Krvavý Dráp, karma silně záporná)|Hargan Grimaxe byl kdysi obyčejný trpasličí lovec z hlubokých severních hor. To se změnilo, když mu královská koruna vypsala první odměnu – na hlavu jeho vlastního bratrance, který údajně zradil krále. Hargan ho našel, zabil a přinesl hlavu v pytli. Za tu práci dostal víc zlata, než vydělal za deset let lovu medvědů.|Od té doby pochopil jednoduchou pravdu světa: „Hlava je hlava. Ať už je na ní vina, nebo není – pokud je na ni vypsaná cena, má hodnotu.“|Teď je Hargan jedním z nejděsivějších lovců lidí v celém Grumpstone. Nebojí se nikoho. Necítí lítost. Necítí skoro nic. Je tvrdý, cynický a nekompromisní.|<b>Jeho specialita</b>|Po každém úspěšném lovu uřízne hlavu, naloží ji do speciální alchymistické soli a uzavře do hermetického sudu, aby vydržela cestu k objednateli. Sbírá je jako trofeje. Má jich už přes třicet.|<b>Případ, který ho definoval</b>|Jednou dostal zakázku na mladého vesnického kováře. Vysoká odměna. Hargan rychle zjistil, že chlapec je nevinný – byl obviněn kvůli intrikám místního šlechtice. Věděl to. Přesto na něj poslal Drápa. Vlk chlapci roztrhal hrdlo. Hargan pak klidně uřízl hlavu, naložil ji a odvezl. Když se ho později někdo ptal proč, odpověděl jen: „Byla na něj vypsaná cena. Zbytek mě nezajímá.“|<b>Osobnost</b>|Suchý, chraplavý hlas, málo mluví. Má černý, ledově sarkastický humor. Miluje svého vlka víc než většinu lidí (respektive trpaslíků). Není sadista – netěší ho zabíjení samo o sobě. Ale vysoký zisk mu dokáže vypnout svědomí během vteřiny. Respektuje silné protivníky, slabými opovrhuje.'.split('|') },
  { id: 'kragthar', sex: 'm', name: "Krag'thar Bloodthorn", cls: 'Tank', ic: '🪓', al: 'NE', note: 'Může se změnit na neutrálního.', desc: 'Tank. Tauren, bývalý otrok z arény – jediný, kdo se může obrátit k neutralitě.',
    motto: '„Roh, který nikdy nezlomíš.“',
    lore: 'Krag\'thar se narodil jako syn malého taurenského kmene v divokých stepích za Černými horami. Když mu bylo osm, kmen přepadli otrokáři z Říše písku. Všechny dospělé zabili, děti prodali do arén.|V aréně strávil sedmnáct let. Stal se legendou. „Roh, který nikdy nezlomíš,“ říkali o něm. Bojoval s medvědy, trolly, zajatými rytíři i vlastními bratry. Nikdy neprohrál. Jeho pán – tlustý, sadistický šlechtic lord Vexor – na něm vydělal jmění.|Jednoho dne, po vítězném finále Velkého krveprolití, mu lord Vexor před celou arénou „udělil milost“. Krag\'thar měl být první tauren v historii, který odejde z arény živý. Dav řval. Krag\'thar jen stál, celý od krve, a poprvé za sedmnáct let pocítil… nic. Absolutní prázdnotu.|O tři noci později se vrátil do Vexorova paláce. Našel lorda, jak oslavuje se svými přáteli. Krag\'thar ho zvedl jednou rukou za krk, podíval se mu do očí a pomaličku mu rozdrtil hlavu jako přezrálé ovoce. Potom zabil všechny stráže v místnosti. Ne z pomsty. Jen proto, že mohl.|Od té doby je Krag\'thar žoldákem. Zabíjí za peníze. Nic jiného neumí. Nemá přátele, nemá kmen, nemá cíl. Je to jen obrovská, rohatá masa svalů, která chodí po světě a čeká, až někdo zaplatí, aby někdo jiný zemřel.|Uvnitř je mrtvý.|Občas, velmi vzácně, se mu vrátí záblesk – vzpomínka na matku, jak mu zpívá u táboráku, nebo na malého bratra, jak se směje. Tyto vzpomínky ho rozčilují. Jsou jako trn v patě. Připomínají mu, že kdysi v něm něco bylo. Teď tam není skoro nic. Jen prázdnota a tichý vztek.|<b>Osobnost</b>|Mluví málo, hlubokým, unaveným hlasem. Když mluví, je to přímočaré a brutální. Nerespektuje téměř nikoho – slabými opovrhuje, silné toleruje. Občas se chová téměř mechanicky, jako by byl stále v aréně. Jediná věc, která ho dokáže vyvést z míry, jsou děti – nedokáže je zabít. To je jeho poslední zbytek lidskosti, který ho zároveň nesmírně štve.|<b>Možný vývoj</b>|Hráč může Krag\'thara buď nechat dál klesat do prázdnoty, nebo ho velmi pomalu přivést zpět k tomu, že v něm ještě něco zbylo. Ale bude to bolet.'.split('|') },
  { id: 'goro', sex: 'm', name: 'Goro Whiterock', cls: 'Tank', ic: '👊', al: 'CE', desc: 'Tank. Albínský ork – brutální navždy.',
    motto: '„Krev neurčuje, kým člověk – nebo ork – skutečně je.“',
    lore: 'Goro se narodil jako albín do Krvežíznivého kmene Drápů, kde byla jeho odlišnost považována za prokletí. Jeho bílá kůže a rudé oči připomínaly orkům ducha člověka uvězněného v těle jejich vlastního druhu. Od prvního dne byl terčem nenávisti, ponižování a krutosti. Ostatní orkové ho mlátili, plivali na něj a nejednou se ho pokusili zabít. Goro se však odmítal poddat. Každou ránu si zapamatoval a každou urážku proměnil v další důvod, proč zesílit.|Postupem času se z něj stal jeden z nejnebezpečnějších bojovníků kmene. Byl rychlejší, zuřivější a chladnokrevnější než ostatní. Jeho bílá postava se na bojišti pohybovala jako přízrak a rudé oči naháněly strach i těm, kteří ho kdysi šikanovali. Přesto mu nikdy nebylo dovoleno stát se skutečným členem kmene. Pro Drápy byl stále jen prokletým albínem, kterého využívali, když potřebovali někoho, kdo se nebojí zemřít.|Zlom přišel jednoho dne, kdy mu náčelník přikázal zabít zajatou lidskou holčičku. Goro se na dítě podíval a odmítl. V tu chvíli pochopil, že se stal přesně tím monstrem, které z něj ostatní chtěli vytvořit. Kmen jeho neposlušnost potrestal veřejným zbičováním a vypálením znamení odpadlíka na hrudi. Když ho pak chtěli vyhnat do divočiny, Goro se postavil svému otci, bývalému náčelníkovi, který ho celý život nenáviděl.|Jejich souboj byl krátký a krvavý. Goro svého otce zabil a jako trofej si odnesl jeho kostěnou přilbu. Ne jako symbol vítězství, ale jako připomínku všeho, co mu jeho vlastní krev způsobila.|Od té doby putuje světem sám. Stal se žoldákem, lovcem a postrachem těch, kteří si myslí, že mohou beztrestně ubližovat slabším. Jeho bílá kůže je často potřísněná krví a jeho rudé oči nikdy nepřestávají hledat dalšího nepřítele. Goro sbírá staré orkské artefakty a sílu, protože jednoho dne se chce vrátit do země Krvežíznivých Drápů. Nechce se vrátit jako jejich syn ani jako jejich bratr. Chce se vrátit jako jejich nejhorší noční můra.|Přesto v něm zůstala jediná hranice, kterou nikdy nepřekročí. Nikdy nezabije dítě ani bezmocného. Je to jediná věc, kterou mu jeho kmen nedokázal vzít. Goro ví, že je brutální, krutý a plný nenávisti. Ví, že se v něm skrývá monstrum. Ale dokud dokáže ušetřit někoho, kdo se nemůže bránit, věří, že ještě není úplně ztracen.|A tak kráčí dál. Osamělý albínský ork, kterého vlastní lid zavrhl, ale který se nikdy nepřestal snažit dokázat, že krev neurčuje, kým člověk – nebo ork – skutečně je.'.split('|') },
  { id: 'mordraga', sex: 'f', female: true, name: 'Mordraga', cls: 'Tank (kentaurka)', ic: '🐴', al: 'CE', alName: 'Chaoticky zlá', desc: 'Tank. Bývalá hraběnka, která v močálu vypila zásobu lektvarů od nejhorších alchymistů a vynořila se jako obří vrásčitá kentaurka. 3 pochody (každé 3. kolo unavená – jen 2 pochody).',
    motto: '„Krása pomíjí. Ošklivost je věčná.“', lore: 'Jenže Mordraga měla jednu drobnou slabost. Nikdy nikam nechodila bez zásoby lektvarů od těch nejhorších alchymistů v království. Jejich sloučeniny dokázaly způsobit nepředstavitelná muka, ale také propůjčovaly prazvláštní schopnosti. Někteří nešťastníci po jejich požití levitovali, jiným při tom šlehal z pozadí oheň. Mordraga měla z podobných vedlejších účinků menší obavy než z bahna, které jí právě plnilo ústa.|Z posledních sil sáhla do svého pihovatého výstřihu a vytáhla první lahvičku. Vypila ji. Potom druhou. A třetí. A další a další…|Pak se propadla pod bahno a do rána byl klid.|Alespoň dočasný.|Následující noc už lesem duněla kopyta. Z močálu se totiž vynořilo něco, co bylo ještě odpornější než původní hraběnka. Mohutná, vrásčitá kentaurka s šedým drdolem, ostrým nosem a tělem, které jako by samo odporovalo přírodním zákonům.|Od té doby se lesem nese její hrůzný smích. Když nějakého nešťastníka rozdupe na kaši, obvykle si ještě upraví drdol a zkontroluje svůj odraz v kaluži.|Mordraga totiž nezemřela. Jen se stala ještě méně snesitelnou.'.split('|') },
  { id: 'houbik', sex: 'm', name: 'Houbík', cls: 'Mág (toxická kouzla)', ic: '🍄', al: 'TN', alName: 'Pravý neutrál', desc: 'Mág. Němý poutník s kloboukem muchomůrky a brněním z kůry. Toxická kouzla, spory a podhoubí – obchoduje se všemi a smí na obě lodě. Speciální schopnost – 🍄 Výtrusný oblak: 1× za 2 kola zamoří ostatní hrdiny na své a sousedních lokacích (−2 ❤️, nejméně na 1), boss v dosahu −3 ❤️ a sám +1 ❤️; stojí 1 akci lokace.',
    motto: '„…“ (Houbík nemluví. Houbík roste.)', lore: 'Nikdo neví, jak se doopravdy jmenuje. Nikdo ho nikdy neslyšel promluvit. Jméno Houbík mu daly děti, které si hrály v lese a jednoho rána našly pod smrky muchomůrku velkou jako deštník. Muchomůrka se na ně podívala dvěma žlutě svítícíma očima a pomalu odkráčela.|Od té doby Houbík chodí krajinou. Tiše, trpělivě, v brnění z kůry a spadaného listí. Obchoduje s každým, kdo se nebojí – elfové, piráti, skřeti, jemu je to jedno. Platí se u něj sušenými hříbky, lesní jahody bere jako zálohu.|Houbík není zlý. Chodí kolem mraveniště po špičkách, zalévá zvadlé kapradí a každý večer navštěvuje svou oblíbenou rodinku koroptví. Táta koroptev, máma koroptev a jedenáct koroptvíčat. Počítá je. Pokaždé.|Jednou na podzim jich bylo jen deset.|Pytláka našli až na jaře. Seděl opřený o pařez, z uší mu rašily václavky a vnitřnosti měl prorostlé podhoubím tak důkladně, že z něj houbaři ještě dva roky sbírali bedly. V krku měl nacpané šišky. Smrkové. Pečlivě vybrané.|Koroptve jsou od té doby v kraji nejbezpečnějšími ptáky. A pytláci si na houby raději chodí do obchodu.'.split('|') },
  { id: 'olgrich', sex: 'm', name: 'Olgrich Vottanar', cls: 'Upír (cestující aristokrat)', ic: '🦇', al: 'TN', alName: 'Neutrální', desc: 'Upír. 🦇 Upíří sání: každý jeho bojový tah (útok v boji s bossem i v souboji) ho vyléčí o 2 ❤️. Lord krve, Lord Vottanar – cestující aristokrat a samozvaný soudce morálky. Charisma i Inteligence. Každé druhé kolo je pro něj ☀️ den: cesta stojí 1 ❤️, nebo zůstane a využije 2 schopnosti lokace.',
    motto: '„Nejsem zlý člověk. Jsem pouze člověk, který si všímá vašich chyb.“', lore: '<b>Příběh – Zrození lorda Vottanara</b>|Olgrich Vottanar býval obyčejným, byť poněkud přehnaně svědomitým člověkem. V mládí se věnoval studiu historie, etikety a lidské povahy. Věřil v pořádek, slušnost a především v to, že každý člověk by měl nést odpovědnost za své činy.|Jeho život se změnil během jedné návštěvy zapadlého šlechtického sídla.|Olgrich byl tehdy pozván na slavnostní večeři, kde měl pomoci vyřešit spor mezi místním šlechticem a několika obchodníky. Hostitel byl velmi pohostinný, víno vynikající a společnost poněkud podivná. Olgrich si všiml, že nikdo z přítomných nejí, ale připisoval to zvláštním místním zvykům.|Teprve když hostitel během přípitku odhalil své tesáky, pochopil, že se ocitl na poněkud jiné společenské události, než očekával.|Starý upír, který si Olgricha oblíbil pro jeho zdvořilost, rozhodl, že by byla škoda nechat takového muže zestárnout. Bez jeho souhlasu jej proměnil.|Olgrich se probudil následující noc jako upír.|První týdny byly tragické. Zjistil, že nesnáší česnek, nemůže se vystát na slunci a jeho nová strava je společensky značně problematická. Nejhorší však bylo zjištění, že každé druhé ráno musí hledat místo, kde přečká den.|Svůj osud nakonec přijal. Rozhodl se, že když už mu byla odepřena možnost normálního života, alespoň se pokusí dělat svět o něco snesitelnějším místem.|A tak začal cestovat.|<b>Lord, kterého nikdo nevolil</b>|Olgrich postupně navštívil desítky měst a vesnic. Díky svému vystupování, vzdělání a mimořádné schopnosti navazovat přátelství si dokázal získat důvěru i tam, kde by jiného upíra okamžitě vyhnali s pochodněmi.|Jeho návštěvy však nikdy nebyly zcela nevinné.|Olgrich si totiž velmi rád všímá lidských charakterů. Zvláště těch, které považuje za morálně pokřivené. Zkorumpovaní obchodníci, krutí šlechtici, bezohlední lichváři a lidé, kteří zneužívají slabší, se často ocitají v jeho osobním seznamu.|Někdy jim pouze domluví. Jindy jim zničí pověst, připraví je o majetek nebo jim nabídne velmi nepříjemnou noční návštěvu.|Jeho metody nejsou vždy spravedlivé, ale Olgrich je přesvědčen, že svědomí je důležitější než zákon.|V jednom městě dokonce pomohl odhalit místního správce, který tajně okrádal chudé obyvatele. Olgrich si získal takovou přízeň místních, že mu nabídli šlechtický titul a opuštěné sídlo na okraji města.|Přijal jej s velkou pokorou.|Od té doby si nechává říkat Lord Vottanar.|Dodnes není zcela jisté, zda si titul skutečně zasloužil, nebo zda jej obyvatelé udělili hlavně proto, aby už konečně odjel do dalšího města.|<b>Povaha</b>|Olgrich je svědomitý, kultivovaný a společenský. Má rád rozhovory, kvalitní víno, staré knihy a lidi, kteří mají pevné zásady.|Nesnáší pokrytectví, zbabělost a zneužívání moci.|Přestože je upír, nepovažuje se za netvora. Krev vnímá jako nepříjemnou součást svého nového života, nikoliv jako důvod k bezmyšlenkovitému vraždění.|Jeho největší slabinou je přesvědčení, že právě on dokáže nejlépe posoudit charakter ostatních.'.split('|') },
  { id: 'vodicka', sex: 'm', name: 'Velebníček Vodička', cls: 'Kněz (rybí kněz)', ic: '🐸', al: 'NG', alName: 'Neutrálně dobrý', desc: 'Kněz. Strážce bažin, přítel vesničanů a nepřítel zbytečného násilí – vodní a léčivá kouzla, útočí Inteligencí. 🌊 Plavání: bez lodi a zdarma přeplave jedním pochodem do sousední lokace přes vodu.',
    motto: '„Život je dar. A já se snažím, aby si ho každý mohl užít. I když už třeba nemůže mluvit, chodit ani myslet.“', lore: '<b>Příběh – Dobro má mnoho podob</b>|Rybí kněz pochází z hlubokých bažin, kde jeho druh žije v malých osadách postavených vysoko v korunách starých stromů. Od mládí byl veden k úctě k životu, přírodě a rovnováze. Nikdy nebyl příliš bojovný a už jako mladík dával přednost léčení, pomoci druhým a rozmlouvání před jakýmkoliv konfliktem.|Postupem času se stal knězem a osvojil si zvláštní vodní a léčivá kouzla. Jeho největším životním přesvědčením je, že žádný tvor nemá právo bezdůvodně ubližovat jinému, zejména pokud se nedokáže bránit.|Násilí upřímně nesnáší.|To ovšem neznamená, že by byl bezbranný.|<b>Velký pacifista</b>|Rybí kněz je přesvědčen, že zabíjení je krajním selháním každého rozumného tvora. Pokud se někdo dopustí násilí, měl by dostat příležitost své chyby litovat a napravit se.|Když však narazí na skutečně nebezpečného protivníka, který ohrožuje nevinné, dokáže být překvapivě nekompromisní.|Jeho oblíbeným řešením je protivníka zneškodnit tak důkladně, aby už nikdy nemohl nikomu ublížit.|Jednou například narazil na skupinu banditů, jejichž vůdce terorizoval několik vesnic. Kněz se nejprve pokusil o domluvu. Když neuspěl, použil své zaklínadlo a vůdci způsobil tak vážné poškození mozku, že z něj zůstal ochrnutý, slintající muž, který měl problém napočítat do pěti.|Když se později dozvěděl, že jej vesničané označují za krutého a bezcitného, byl skutečně zaskočen.|„Ale vždyť jsem ho nezabil! Dokonce jsem mu ponechal všechny jeho životy. Jen už je neumí příliš dobře používat.“|Od té doby se podobným debatám raději vyhýbá.|<b>Zimní spánek</b>|Jako obojživelník má jednu zvláštnost, kterou považuje za naprosto přirozenou. Každou zimu upadá do hluboké hibernace.|Několik měsíců prospí, nevnímá okolí a probouzí se, až když se příroda opět oteplí.|Na rozdíl od lidí v tom nevidí nic děsivého. Smrt je podle něj mnohem horší než dlouhý spánek. Proto také nechápe, proč by mělo být tak strašné, když někdo skončí v podobném stavu jeho přičiněním.|„V zimě takhle spíme všichni. Jen někteří z nás se bohužel probudí.“|<b>Přítel vesničanů</b>|Přestože žije převážně v bažinách, pravidelně navštěvuje okolní vesnice. Místní jej dobře znají a většinou ho mají rádi. Pomáhá nemocným, léčí zraněné, přináší vodu do suchých studní a občas předvádí dětem svá kouzla.|Jeho vystoupení bývají velmi oblíbená.|Dokáže vyčarovat vodní vír, nechat z vlastní kůže vyrůstat drobné rostliny nebo si během několika okamžiků zahojit utržený ocas.|Některé jeho triky ovšem nejsou pro slabší povahy.|Jednou například předvedl dětem, jak dokáže oživit mrtvou rybu. Ryba se skutečně probudila, ale začala sebou nekontrolovatelně házet, zatímco dospělí vesničané zvraceli za nejbližší stodolou.|Děti tleskaly.|Kněz byl nadšený a slíbil, že příště připraví ještě větší překvapení.|<b>Povaha a přesvědčení</b>|Rybí kněz je dobrák od kosti. Je trpělivý, laskavý, mírumilovný a velmi ochotný pomoci komukoliv, kdo to potřebuje.|Nesnáší tyrany, násilníky a ty, kteří zneužívají svou sílu proti slabším.|Není však příliš dobrým soudcem lidské psychologie. Některé věci, které ostatní považují za strašlivé, mu připadají naprosto běžné.|Jeho největší předností je soucit.|Jeho největší slabinou je skutečnost, že nedokáže pochopit, proč by měl někdo považovat celoživotní vegetativní stav za nepřijatelný trest, když dotyčný stále dýchá.|Jeho životní přesvědčení:|„Život je dar. A já se snažím, aby si ho každý mohl užít. I když už třeba nemůže mluvit, chodit ani myslet.“'.split('|') },
  { id: 'chadimpetro', sex: 'm', name: 'Chadimpetro', cls: 'Bojovník (obří krtek horník)', ic: '⛏️', al: 'TN', alName: 'Neutrální', desc: 'Bojovník. Obří krtek horník s krumpáčem, lucernou a pytli uhlí – lovec dvacetimetrových stonožek, otec osmi Paštiků a zapřisáhlý nepřítel trpaslíků. Boj i Obrana. 🕳️ Podzemní chodby: jedním pochodem se prokope až o 2 lokace; každé kolo nasbírá 🪨 pytel uhlí. Bez mounta, lodí a vody; do arény a herny ho nepustí.',
    motto: '„Já nejsem lakomej. Já jenom vím, co má skutečnou cenu.“', lore: '<b>Příběh – Krtek, který ví, co má skutečnou cenu</b>|Chadimpetro je obří krtek horník. Na zádech krumpáč, v tlapě lucerna, přes rameno pytle uhlí – a kudy projde, tam už dlažba nikdy nesedí tak, jak seděla. Městská hlídka ho nemá ráda, protože se jí pořád propadá strážnice. Chadimpetro to nechápe: on jen jde nakoupit okurky.|<b>Lovec</b>|Dvacetimetrová stonožka je pro městskou hlídku noční můra. Pro Chadimpetra je to prostě vydatný oběd. Dokonce si ji nejprve mlsně prohlédne.|Pak ji odborně ohodnotí jako kuchař na trhu: „Tohle je malá stonožka. Ještě ani nemá pořádný maso.“ A sní ji stejně, protože doma čeká osm hladových pusinek.|<b>Rodinný typ</b>|Osm dětí pojmenovaných Paštika 1 až Paštika 8. Jména vymýšlel sám a je na ně patřičně hrdý – jsou praktická, dobře se počítají a hned je vidět, kdo je nejstarší. Úplně si představuji, jak na ně řve přes celý důl: „Paštiko šestá, nech tu stonožku, to je večeře!“|Ani to ale nepomáhá. O chvíli později se z hloubky ozve znovu: „Paštiko třetí, nejez tu lampu! To není k jídlu!“|Karmu má neutrální: neubližuje, když nemusí, a obchoduje s každým, kdo mu za uhlí nabídne něco opravdu cenného. Zlato bere, ale okurky jsou lepší. Když mu jednou kupec nabízel drahokam velký jako pěst, Chadimpetro se jen podrbal na čumáku: „Diamant? A můžu za něj dostat okurky?“|<b>Nenávist k trpaslíkům</b>|Trpaslíci považují důl za zdroj bohatství, Chadimpetro za svůj domov a jídelnu. Jejich představa pořádku je naprosto neslučitelná. Trpaslík vidí žílu zlata, krtek vidí zeď obýváku. Trpaslík vykope šachtu, krtek ji večer zahrabe, protože táhne na děti.|Kdykoli zaslechne v podzemí cinkání trpasličího krumpáče, zježí se mu srst po celém těle: „Trpaslík! Zase mi hrabe do podlahy!“|<b>Podzemní chodby</b>|Po povrchu chodí nerad – je tam moc světla a málo stonožek. Pod zemí se ale jedním pochodem prokope klidně o dvě lokace dál, a protože cestou kope, vždycky mu do pytle napadá trocha uhlí. To pak prodává na tržišti jako jediný v celém kraji.|Na koně ho nedostanete: krtek nejezdí, krtek kope. Na loď ani do vody taky ne – jakmile nemá půdu pod nohama, ztrácí hlavu. Do arény ho nepustí, protože minule prokopal písek až do sklepa a půlka diváků skončila v tunelu. A z herny ho vyhodili, když se pokusil sníst kostky, protože voněly jako hrášek.|Na otázku, proč nikdy nic nerozdá zadarmo, odpovídá vždycky stejně a s naprostým klidem: „Já nejsem lakomej. Já jenom vím, co má skutečnou cenu.“'.split('|') },
  { id: 'everett', sex: 'm', name: 'Everett – Černá růže', cls: 'Diplomat (šlechtic manipulátor)', ic: '🌹', al: 'NE', alName: 'Neutrálně zlý', desc: 'Diplomat. Marnivý, zbabělý a nesmírně okouzlující šlechtic v růžovém kabátci s černou růží, který drží štěně za kůži na krku a míří na trůn. Charisma; ve městech a vesnicích kouzlí, v divočině je slabý. 🎲 Podvodník u kostek: v herně +1 k hodu, výhra = 6Z, ale dostane přes hubu (−2 ❤️).',
    motto: '„Já nejsem ambiciózní. Jen mám pocit, že trůn je na špatném místě.“', lore: '<b>Příběh – Černá růže</b>|Everett je šlechtic. To je první věc, kterou o sobě řekne, a obvykle i druhá a třetí. Nosí růžový kabátec s vyšitou černou růží, prsteny na každém prstu, kterým se zrovna nic nestalo, a vlasy, které by nikdy nepustil do deště. Jeho vzhled a oblečení jsou pro něj téměř posvátné – kdo mu pomačká rukáv, ten si ho pamatuje déle než vlastní křest.|<b>Charismatický</b>|Když chce, umí být skutečně okouzlující. Usměje se, pochválí vám boty, zeptá se na zdraví babičky a vy ani nepoznáte, kdy jste mu začali dlužit. Dokáže být skutečně příjemný – pokud z toho něco má. Každý člověk je pro něj potenciální nástroj, nebo aspoň publikum.|<b>Manipulátor</b>|Lidé kolem něj se dělí na dvě skupiny: na ty, kteří mu už posloužili, a na ty, kteří to ještě nevědí. Když mu někdo naznačí, že je podezřelý, jen se unaveně pousměje: „Prosím vás, nebuďte směšní. Kdybych vás chtěl zradit, už byste o tom dávno nevěděli.“|<b>Trůn</b>|Everett touží po trůnu. Sám by to ovšem nikdy tak hrubě neřekl: „Já nejsem ambiciózní. Jen mám pocit, že trůn je na špatném místě.“ Konkrétně tedy pod někým jiným než pod ním.|Na cestě mu stojí především sestřenice Liona, ke které chová ty nejvřelejší city, jaké se dají vyslovit nahlas: „Liona? Má sestřenice? Samozřejmě jí přeji všechno nejlepší. Jen trochu dál od trůnu.“|<b>Zbabělec</b>|Nerad riskuje vlastní kůži – ta je přece jen pečlivě ošetřovaná. Raději nechá ostatní bojovat za něj a pak u hostiny vypráví, jak to celé vymyslel. Do souboje se pouští, jen když nemá nikoho, za koho by se schoval, a i tehdy si nejdřív zkontroluje účes.|Kdysi se setkal s obávaným Náčelníkem a vrátil se bez škrábnutí, což vypráví při každé příležitosti: „Náčelník byl velmi milý. Dokonce mi zavázal boty. Myslím, že ve mně viděl přirozenou autoritu.“|<b>Patetický</b>|Když něco nevyjde, okamžitě se staví do role ublíženého. Prohraná partie, deštivý den nebo nevděčný svět – vždycky je to křivda spáchaná na něm. Útěchu nachází u jediné autority, kterou nikdy nezpochybnil: „Matka vždy říkala, že jsem výjimečný. A matky mají vždycky pravdu.“|<b>Podvodník u kostek</b>|V herně je Everett pravidelným a velmi štědrým hostem – hlavně co se týče kostek, které si nosí v rukávu. Díky podvádění si vždycky přihodí o oko víc. Jenže když vyhraje, ostatní hráči si toho bohužel všimnou: shrábne šest zlaťáků a vzápětí dostane přes hubu. Pak se urazí, a to velmi okázale.|<b>Mimo salóny</b>|Jeho zbraní je úsměv a úsměv potřebuje publikum. Ve městech a vesnicích kouzlí, v divočině je jen vyděšený muž v růžovém kabátci, který drží štěně za kůži na krku a doufá, že medvěd ocení jeho styl.'.split('|') },
  { id: 'rhina', sex: 'f', female: true, name: 'Rhina – Dívka z dolů', cls: 'Lovkyně (lučištnice a zlodějka)', ic: '🏹', al: 'CG', alName: 'Chaoticky dobrá', desc: 'Lovkyně. Rohatá dívka s kopýtky, která utekla z dolů a teď žije z luku a hbitých prstů. Boj; v boji rychlá a nevyzpytatelná. 🤏💰 Krádež na tržišti: jednou za 3 kola si na Tržišti zdarma ukradne 1 předmět z nabídky (kvalita podle levelu jako v nabídce).',
    motto: '„Nikdy neminu svůj cíl.“', lore: '<b>Příběh – Dívka z dolů</b>|Rhina se narodila do obyčejné rodiny, jejíž život zničil Lord Varrack. Její rodiče nechal popravit jako exemplární případ a mladou Rhinu uvrhl do otroctví v dolech. V zajetí strávila většinu svého dětství, dokud se jí nepodařilo uprchnout.|Na lodi se dostala do sousedního království, kde se přidala ke skupině zlodějů. Ti jí poskytli střechu nad hlavou a jídlo výměnou za pomoc při krádežích. Během dvou let se z ní stala obratná zlodějka, rychlá, mrštná a schopná uniknout i zkušeným pronásledovatelům.|Život ji naučil nikomu nevěřit, nikdy se nevzdávat a spoléhat především sama na sebe. Pod drsnou a vzdorovitou povahou se však stále skrývá mladá dívka, která přišla o rodinu a nikdy skutečně nepoznala bezpečný domov.|<b>🤏💰 Krádež na tržišti</b>|Jednou za 3 kola si na Tržišti zdarma „vezme“ jeden předmět z nabídky. Co uvidí, to může ukrást: oranžové věci od levelu 3, fialové od levelu 6 – stejně jako při nákupu. Když je krádež připravená, nosí její figurka odznak 🤏💰.'.split('|') },
  { id: 'snekryt', sex: 'm', name: 'Šnekryt – Rytíř vlastní důležitosti', cls: 'Tank (samozvaný rytíř)', ic: '🐌', al: 'CN', alName: 'Chaoticky neutrální', desc: 'Tank. Mluvící šnek v ukradené rytířské zbroji, s chocholem, palcátem a egem větším než ulita. Nikdo ho nepasoval, ale nikdo se ho taky neodvážil opravit. Obrana; útočí i brání se Obranou. 🐌 Ulita: prohra v aréně ani s bossem ho nestojí životy, první zranění od bosse −1. 😴 Únava: každé 4. kolo bez jídla v krčmě −5 ❤️.',
    motto: '„Unavený? Možná. Vítězný? Vždy.“', lore: "<b>Příběh – Rytíř vlastní důležitosti, postrach slušných lidí a čestný člen šnečího společenství</b>|Nikdo přesně neví, jak to celé začalo. Většina historiků se shoduje, že za vznikem inteligentních šneků stál jistý kouzelník, který se pokoušel propůjčit inteligenci nábytku. Jeho cílem bylo vytvořit dokonale poslušné židle, samostatně chodící skříně a knihovny schopné samy katalogizovat knihy. Pokus se však poněkud vymkl kontrole.|Během jednoho z experimentů se totiž magická vlna vymrštila z laboratoře a zasáhla nedalekou skupinu obyčejných šneků. Kouzelník údajně prohlásil, že se nic nestalo. O několik okamžiků později jeden ze šneků pronesl: „Tohle je pěkně na hovno.“|A tak začala nová kapitola dějin.|Zasažení šneci se postupně vyvíjeli. Získali inteligenci, naučili se mluvit, přemýšlet a nakonec i pracovat. Někteří se stali zemědělci, jiní obchodníky, řemeslníky nebo váženými členy společnosti. Naučili se vyrábět nástroje, stavět domy a obchodovat s ostatními rasami.|Lidé si na jejich přítomnost postupně zvykli. A šneci si zvykli na lidi. Vznikla malá, ale soudržná komunita, která si zakládala na vzájemné pomoci.|Mezi šneky totiž platí jedno staré pravidlo:|„Není nás mnoho. Každý jeden z nás je vzácnost. Musíme si pomáhat.“|Toto pravidlo je dodnes důvodem, proč je Šnekryt stále zván na rodinné oslavy.|A také důvodem, proč se na nich obvykle zamyká stříbrné nádobí.|<b>Jiný než ostatní</b>|Šnekryt byl jiný už od začátku.|Zatímco ostatní šneci hledali své místo ve společnosti, Šnekryt hledal někoho, kdo by mu to místo mohl uvolnit. Práci považoval za urážku vlastní důležitosti, skromnost za příznak duševní nedostatečnosti a omluvu za zbytečné plýtvání dechem.|Byl hlučný, arogantní, sobecký a přesvědčený o vlastní výjimečnosti. Měl zvláštní talent dostat se do problémů, urazit každého v místnosti a následně přesvědčit ostatní, že za vzniklou situaci mohou oni.|Ostatní šneci ho mezi sebou přijímali. Ne snad proto, že by ho měli obzvlášť rádi, ale protože byli především šneci. A šneků nebylo mnoho.|Když Šnekryt někoho okradl, rodina to přešla. Když se popral na trhu, sousedé mu pomohli uklidit. Když prodal cizí vůz jako vlastní, starší šneci mu připomněli, že se to nedělá.|Šnekryt jejich trpělivost označoval za důkaz, že je mezi nimi nejrespektovanějším členem komunity.|Oni tomu říkali šnečí solidarita.|Jednou mu dokonce starosta šnečí osady řekl:<br>„Šnekryte, máme tě rádi. Ale kdybys byl jiný druh, už bychom tě dávno zabili.“|Šnekryt to považoval za kompliment.|<b>Zrození rytíře</b>|Jeho cesta k rytířství začala poněkud neobvykle. Jednoho dne se připletl k bitvě, na jejímž konci zůstal na bojišti mrtvý rytíř, několik rozbitých vozů a překvapivě zachovalá zbroj.|Šnekryt si zbroj přivlastnil.|Když se ho někdo zeptal, zda ji získal čestně, odpověděl:<br>„Samozřejmě. Ten muž už ji nepotřeboval.“|Zbroj si nechal upravit pro své tělo, na hlavu nasadil helmu s okázalým chocholem a opatřil se pořádným palcátem. Pak se prohlásil za rytíře.|Nikdo ho nejmenoval. Nikdo ho nepasoval. Nikdo ho o to ani nežádal.|To mu ovšem nikdy nepřipadalo jako důležitý detail.|Rytířství se mu zalíbilo především proto, že nabízelo skvělou kombinaci násilí, prestiže a možnosti požadovat od lidí peníze za jejich vlastní ochranu. Čest, služba a spravedlnost byly podle něj sice pěkné věci, ale rozhodně ne zadarmo.|Od té doby se Šnekryt vydává na dobrodružné výpravy, během nichž občas vykoná skutečně hrdinský čin. Obvykle však až poté, co si spočítá, zda se mu to vyplatí.|<b>Dobytí hradu černokněžníka Balcizarta</b>|Jednou z nejznámějších Šnekrytových historek je dobytí hradu obávaného černokněžníka Balcizarta.|Balcizart si vybudoval pevnost na skalnatém útesu, obehnal ji temnými kouzly a obsadil ji armádou nemrtvých, démonických sluhů a několika velmi nepříjemných strážných. Místní panovník proti němu vyslal vojsko, které se po několika neúspěšných útocích stáhlo.|Právě tehdy se objevil Šnekryt.|Nabídl své služby za „rozumnou cenu“, která zahrnovala zlato, právo na kořist, tři sudy kvalitního vína a doživotní osvobození od všech mýtných poplatků v království.|Jeho plán byl prostý. Zatímco armáda zaměstnávala obránce hlavním útokem, Šnekryt se měl nepozorovaně dostat do hradu tajnou stokou.|Nikdo netušil, že šnek je pro takový úkol téměř dokonalý.|Do hradu se dostal, přestože se cestou několikrát zasekl, ztratil směr a musel se pohádat s krysou, která si nárokovala stejné území.|Nakonec se mu podařilo proniknout do podzemí, vyřadit magické zabezpečení a otevřít hlavní bránu.|Jak přesně to dokázal, se dodnes neví. Šnekryt tvrdí, že přemohl tři démony, otrávil Balcizartovu zásobu many a v přímém souboji porazil jeho pravou ruku.|Podle výpovědi jednoho přeživšího strážného se však většina obránců vzdala poté, co Šnekryt začal tak dlouho a hlasitě nadávat, že si mysleli, že jde o nějakou novou formu zakázané magie.|Balcizart byl poražen, hrad dobyt a království zachráněno.|Šnekryt si odnesl odměnu, tři truhlice kořisti a titul „Osvoboditel Balcizartovy pevnosti“.|Titul si nechal vyrýt na štít.|Na královského kronikáře, který odmítl uvést jeho jméno na první místo seznamu hrdinů, podal žalobu.|<b>Záchrana Lady De Contessy</b>|Ještě slavnější, a především trapnější, je případ Lady De Contessy.|Vznešená šlechtična cestovala se svou družinou přes horské průsmyky, když její kočár přepadly harpyje. Stráže byly pobity, koně uprchli a Lady De Contessa skončila v hnízdě těchto okřídlených bestií.|Její rodina vypsala vysokou odměnu za její záchranu.|Šnekryt se o tom dozvěděl v hospodě.|„Unesená šlechtična? Krásná odměna? A nikdo si ještě nerezervoval zásluhy? Páni, dneska se nám to vydařilo.“|Vydal se do hor a po několika hodinách dorazil k hnízdu harpyjí. Následovala krvavá bitva, během níž Šnekryt prokázal překvapivou odvahu, bojové schopnosti a naprostou absenci pudu sebezáchovy.|Harpyjím rozbil několik zobáků, jednu shodil z útesu, druhou umlátil palcátem a zbytek zahnal takovou směsicí nadávek, výhrůžek a osobních urážek, že se dodnes traduje, že se od té doby harpyje vyhýbají všemu, co má ulitu.|Lady De Contessu osvobodil a bezpečně ji dopravil zpět do civilizace.|Byl oslavován jako hrdina.|A pak předložil účet.|Kromě původně slíbené odměny požadoval výkupné za její bezpečný návrat, náhradu za poškozenou zbroj, příplatek za boj s harpyjemi, cestovní náklady, bolestné a zvláštní poplatek za „psychickou újmu způsobenou společností“.|Když mu Lady De Contessa připomněla, že ji právě zachránil, odpověděl:|„Přesně tak, drahá. A všimněte si, že vás nikdo jiný zachránit nedokázal. To se platí.“|Její rodina nakonec zaplatila. Ne proto, že by souhlasila, ale protože chtěla mít Šnekryta co nejdál od svého domu.|Šnekryt si dodnes tuto událost připomíná jako jeden ze svých největších rytířských úspěchů.|Lady De Contessa si dodnes připomíná, že měla raději zůstat u harpyjí.|<b>Rytíř, kterého nikdo nechtěl, ale každý občas potřebuje</b>|Šnekryt dnes putuje světem jako žoldák, dobrodruh, samozvaný rytíř a příležitostný zachránce nevinných. Někdy bojuje za správnou věc, jindy za peníze a občas jen proto, že ho někdo nazval slimákem.|Není zbabělec. Když se schyluje k boji, neutíká. Jen si občas najde strategicky výhodné místo, kde může několik minut přemýšlet o tom, zda je právě probíhající konflikt skutečně v jeho nejlepším zájmu.|Čest pro něj znamená, že dodrží dohodu, pokud se mu to vyplatí. Přátelství znamená, že své druhy může urážet pouze on. A loajalita?|Ta je u Šnekryta zvláštní.|Svou družinu považuje za vlastní lidi. Může je komandovat, okrádat, ponižovat a posílat do nebezpečí. Ale nikdo jiný na ně nesmí sáhnout.|„Já můžu bejt na svoje lidi svině. Vy na ně nemáte právo ani dýchat.“|Ostatní šneci ho stále přijímají. Ne snad s nadšením, ale s vědomím, že rodina je rodina. Když se vrátí do osady, dostane najíst, nabídnou mu nocleh a vyslechnou jeho další přehnané historky.|Potom se zavřou dveře, zkontrolují zásoby a někdo se zeptá, jestli tentokrát zase něco neukradl.|Šnekryt sám sebe považuje za legendu, kterou svět ještě nedokázal ocenit.|Svět ho považuje za problém, který se občas hodí mít na své straně.|A jeho vlastní druh?|Ten se drží starého pravidla:|„Není nás mnoho. Každý jeden z nás je vzácnost. Musíme si pomáhat.“|I když u Šnekryta se občas nabízí otázka, jestli by nebylo levnější pořídit si nového šneka.|<b>🐌 Ulita (schopnost)</b>|Prohra v aréně ho nestojí žádné životy. Když boj s bossem nevyhraje (prohra, útěk, boss přežije), ulita mu vrátí životy na stav před bojem. První zranění, které mu boss v souboji způsobí, je o 1 menší.|<b>😴 Únava (omezení)</b>|Každé 4. kolo bez jídla ho přepadne únava: na začátku tahu −5 ❤️ (nejméně na 1). Stačí se najíst v krčmě (i s plnými životy) a počítadlo se vrátí na 4 kola.".split('|') },
  { id: 'rubio', sex: 'm', name: 'Rubio Drápek a štít Bastard', cls: 'Tank (vlkodlačí rytíř)', ic: '🐺', al: 'LG', alName: 'Zákonně dobrý', desc: 'Tank (vlkodlačí rytíř). Kdysi nejčestnější královský rytíř: odmítl zavraždit králova nemanželského syna, a tak král poslal na oba temného mága-vraha. Rubio ho zabil, ale mágova kletba uvěznila chlapcovu duši v Rubiově štítu – v zářícím modrém oku. Štít je ukecaný, drzý, věčně nespokojený a pořád připomíná svůj královský původ. Rubio chrání slabé, není mstitel a nikdy nezradil svou čest. Obrana (útočí i brání se jí). 🛡️🔮 Dvojí mistrovství: díky štítu smí nosit předměty pro Tanky i pro Kouzelníky (magické předměty mu přidávají Inteligenci).',
    motto: '„Modrá spravedlnost!“ – „Jo jo, a kdo tě zase vytáhl z bryndy? Já. Královská krev.“', lore: '<b>Příběh – Rytíř, který neposlechl krále</b>|Rubio býval nejčestnějším rytířem královské gardy. Když mu král nařídil zavraždit vlastního nemanželského syna, Rubio odmítl – čest pro něj vždy stála nad rozkazem.|Král proto poslal temného mága-vraha, aby zabil rytíře i chlapce. Rubio mága v boji přemohl, ale umírající čaroděj vyslovil kletbu: chlapcova duše se nevrátila do těla, nýbrž uvízla v Rubiově štítu – jako zářící modré oko.|Od té doby spolu putují. Štít je ukecaný, drzý a věčně nespokojený, každou chvíli připomíná, že je „královská krev“, a komentuje každý Rubiův krok. Díky němu ale Rubio dokáže ovládat i magické artefakty.|Rubio chrání slabé. Není mstitel – jen rytíř, který nikdy nezradil svou čest. A štít? Ten by se rád pomstil všem. Hlavně králi.'.split('|') },
  { id: 'anchelus', sex: 'm', name: 'Anchelus Papa – padlý Všeotec', cls: 'Polobůh (mág a válečník)', ic: '🪽', al: 'TN', alName: 'Pravý neutrál', desc: 'Polobůh (mág a válečník). Bývalý Všeotec z jiné dimenze, syn měsíční entity – kdysi bůh s chrámy a potomky, posedlý kontrolou se stal tyranem a vlastní synové ho ubodali. V Grumpstone se znovuzrodil bez božských výsad. Není zlý, jen už nemá potřebu konat dobro – nemá rád lidi a chce znovu moc, aby už nikdy nebyl slabý. Boj i Inteligence (útočí tou, která na soupeře platí); trénuje obojí – v každém levelu jednou Boj i jednou Inteligenci. 🪽 Teleport: každé druhé kolo se přenese kamkoli na mapě zdarma (nespotřebuje pochod ani akci lokace; po použití jedno kolo pauza). 💨 Uletět: když ho napadne jiný hráč (ne ve finální výzvě), může uletět – neztratí životy, teleportuje se na náhodné místo a v dalším kole má o 1 pochod méně.',
    motto: '„Kdysi se přede mnou skláněly světy. Teď se skloní aspoň tahle díra.“', lore: '<b>Příběh – Anchelus Papa, Všeotec</b>|Anchelus Papa je polobůh, který pochází z jiné dimenze než svět Grumpstone. Byl synem měsíční entity, prastaré bytosti existující mezi světlem a temnotou, životem a smrtí. Od svého narození byl obdařen božskou podstatou a schopností plodit život.|Ve své dimenzi se stal známým jako Všeotec, stvořitel rodu a ochránce chrámů. Měl mnoho nádherných dcer a synů, kteří zdědili jeho božskou krev a nadpřirozené schopnosti. Jeho potomci byli krásní, urození a mocní. Postupně vytvořili základ celé společnosti a Anchelus byl uctíván jako dokonalý otec.|Jeho dokonalost však skrývala hlubokou posedlost kontrolou.|<b>Strach z vlastního rodu</b>|Jak jeho potomci dospívali, začal Anchelus přemýšlet o budoucnosti svého rodu. Jeho děti byly krásné, mocné a navzájem si blízké. Všechny pocházely z jeho božské krve.|Anchelus se začal obávat, že se jeho potomci jednou spojí mezi sebou a přivedou na svět další generaci, která by mohla jeho rod zdegenerovat nebo narušit božskou čistotu.|Tento strach se postupně změnil v posedlost.|Když se narodili jeho synové, nechal je po narození vykastrovat. Poté je umístil do chrámů, kde měli sloužit jako kněží, strážci posvátných míst a hlasatelé jeho vůle.|Anchelus si namlouval, že tím chrání svůj rod. Ve skutečnosti však začal své vlastní děti považovat za majetek, který musí být kontrolován.|Synové vyrůstali bez možnosti rozhodovat o vlastním životě. Museli svého otce uctívat, i když ho postupně začali nenávidět.|Všeotec se pomalu měnil v tyrana.|<b>Dcery a cizinci z portálů</b>|Jeho dcery zůstaly krásné a plodné. Právě jejich krása se však stala pro Anchela dalším zdrojem strachu.|Z jiných dimenzí začali přicházet cizinci. Pomocí portálů pronikali do jeho světa a unášeli jeho dcery. Někteří toužili po jejich kráse, jiní po jejich božské krvi a další je chtěli využít jako prostředek k získání moci.|Anchelus to považoval za největší urážku své existence.|Nešlo mu pouze o ztrátu dětí. Cítil, že mu někdo krade jeho vlastní stvoření.|Jeho paranoia přerostla v zuřivost.|Rozhodl se, že už žádný cizinec nesmí vstoupit do jeho dimenze a odejít živý.|<b>Probuzení kamenného hada</b>|Anchelus se vydal do hlubin svého světa, kde od pradávna spala obrovská kamenná bytost.|Kamenný had nebyl obyčejným tvorem. Byl starší než chrámy, starší než Anchelusova vláda. Jeho tělo připomínalo prastarou sochu, ale pod kamennými šupinami se ukrývala síla, která dokázala rozdrtit celé armády.|Anchelus hada probudil a přikázal mu lovit všechny cizince, kteří vstoupili do jeho dimenze.|Had se vydal na lov.|Portály se změnily v pasti. Cizinci, kteří přicházeli za jeho dcerami, byli pronásledováni v chodbách, chrámech a podzemních síních. Téměř všichni padli pod jeho kamennými čelistmi.|Anchelus dosáhl svého.|Ale za vítězství zaplatil.|Probuzení hada spotřebovalo obrovskou část jeho božské síly. Všeotec, který kdysi vládl celé dimenzi, začal slábnout.|A jeho synové si toho všimli.|<b>Vražda Všeotce</b>|Synové Anchela Papa ho nenáviděli už dlouhá léta.|Nenáviděli jeho tyranii, jeho posedlost kontrolou i to, že jim vzal možnost žít vlastní život. Dokud byl mocný, nemohli proti němu nic udělat.|Nyní však jejich otec zeslábl.|V chrámu, kde měl Anchelus odpočívat po probuzení kamenného hada, se jeho synové tajně shromáždili.|Nepřišli se modlit.|Přišli ho zabít.|Obklopili svého otce a ubodali ho. Jeho božská krev potřísnila posvátnou podlahu chrámu. Všeotec se pokusil bránit, ale jeho síla už nebyla taková jako dříve.|Anchelus Papa padl rukou vlastních synů.|V okamžiku jeho smrti se však jeho dcera dozvěděla, co se stalo.|Vtrhla do chrámu a spatřila své bratry nad mrtvým otcem.|Zachvátila ji zuřivost.|Několik bratrů zabila a poté uprchla z dimenze. Po jejím boku stál jediný cizinec, který přežil útok kamenného hada.|Byl to muž, který se dokázal dostat až k ní, aniž by ho had zabil.|Společně prošli portálem a zmizeli.|Anchelusova dimenze zůstala bez svého boha.|<b>Pád do Grumpstone</b>|Smrt však pro poloboha nebyla definitivním koncem.|Anchelus Papa se po své smrti ocitl ve světě Grumpstone.|Zde už nebyl Všeotcem. Nebyl vládcem chrámů ani bytostí, před kterou by se ostatní skláněli. Jeho božská podstata byla oslabená a jeho moc zdaleka nedosahovala původní úrovně.|V Grumpstone je pouze jedním z mnoha hrdinů.|Musí se pohybovat mezi ostatními, bojovat, získávat zkušenosti a hledat způsob, jak znovu získat svou ztracenou sílu.|A právě to ho přivádí k zoufalství.|Anchelus Papa nedokáže přijmout, že je nyní na stejné úrovni jako obyčejní dobrodruzi. V jeho očích jsou ostatní hrdinové jen nedokonalé bytosti, které se náhodou ocitly ve světě, kde už on nemá žádné výsadní postavení.|Jeho cílem je získat moc.|Ne proto, aby zachránil svůj starý svět.|Ne proto, aby napravil své chyby.|Ale proto, aby už nikdy nemusel být slabý.|<b>Znovuzrozený v Grumpstone</b>|Archangelus Papa se znovuzrodil v nové dimenzi, ve světě Grumpstone. Jeho tělo znovu získalo sílu. Jeho křídla připomínají dávnou nebeskou moc a jeho zlaté vlasy září jako slunce, které už dávno nepatří jeho světu.|Přesto se tu necítí doma. Nemá rád zdejší vzduch. Nemá rád lidi. Nemá rád jejich neustálé hádky, jejich chamtivost ani jejich potřebu být součástí něčeho většího. Ale necítí ani touhu je trestat.|Anchelus není zlý. Jen už nemá potřebu konat dobro.|Pokud získá dostatek moci, pokusí se opustit Grumpstone a založit nový svět. Tentokrát chce vytvořit život jinak. Bez tyranie, bez nucené poslušnosti, bez strachu a bez toho, aby své potomky považoval za pouhé nástroje vlastního řádu. Létání ho silně vyčerpává v této dimenzi, takže ho používá málokdy.|<b>Anchelus Papa v Grumpstone</b>|Anchelus Papa je tragická a zároveň absurdní postava. Kdysi byl bohem, který měl všechno. Měl vlastní dimenzi, nádherné potomky, chrámy a moc, kterou mu ostatní záviděli. Přesto se bál.|Bál se budoucnosti, bál se vlastních dětí a bál se ztráty kontroly. Nakonec se stal tyranem, kterého jeho vlastní rodina zničila.|V Grumpstone se jeho příběh obrací naruby. Bývalý Všeotec musí nyní bojovat o každý kousek moci. Jeho božský původ mu už nezaručuje žádnou výhodu. A zatímco ostatní hrdinové mohou toužit po pokladu, slávě nebo dobrodružství, Anchelus Papa chce jediné: znovu se stát někým, před kým se všichni budou muset sklonit.|A možná si ani neuvědomuje, že pokud se mu to podaří, může se znovu stát přesně tím monstrem, které ho kdysi připravilo o všechno.|<i>Anchelus Papa – polobůh, bývalý Všeotec, padlý tyran a hrdina, který nedokáže přijmout vlastní slabost.</i>'.split('|') },
  { id: 'varkhon', sex: 'm', name: 'Varkhon Dušejed', cls: 'Kouzelník (pojídač duší)', ic: '💀', al: 'NE', alName: 'Neutrálně zlý', desc: 'Kouzelník. Prastarý tajemný mág, který na desítky let mizí a objevuje se v ruinách, na bojištích a místech tragédií. Klidný, zdvořilý, vzdělaný – neslouží žádnému pánovi ani řádu. Útočí Inteligencí. 💀 Vysátí duše: 1× za 2 kola vysaje 4 ❤️ z jiného hrdiny (jen z hráčů, nikdy z bossů) na stejné nebo sousední lokaci a vyléčí se o stejně (oběť klesne nejvýš na 1 ❤️; stojí 1 akci lokace).',
    motto: '„Život neměřím na roky. Měřím ho na pohlcené duše.“', lore: '<b>Příběh – Varkhon Dušejed</b>|Varkhon je prastarý a tajemný mág. Nikdo neví, odkud přišel ani kolik je mu doopravdy let. Mizí na desítky let, někdy i na celé století, a pak se znovu objeví – v ruinách, na starých bojištích a na místech velkých tragédií, kde ještě visí ozvěna cizích duší.|Mluví klidně, zdvořile a vzdělaně. Nikdy nezvýší hlas a nikdy nespěchá. Neslouží žádnému pánovi, žádnému králi ani řádu – a ti, kdo se ho pokusili ovládnout, už o tom nemohou vyprávět.|<b>Co hledá?</b>|Možná absolutní nesmrtelnost. Možná před něčím prchá – před něčím, co je starší než on sám. Jisté je jen to, že svůj život neměří na roky, ale na pohlcené duše. A každá další ho drží na tomhle světě o kousek déle.'.split('|') },
  { id: 'igiorio', sex: 'm', name: 'Igiorio Zapomenutý', cls: 'Mág', ic: '🔮', al: 'CE', desc: 'Mág. Senilní prastarý čaroděj v trenýrkách se srdíčky – chaos v hábitu. Speciální schopnost – 🔮 Zapomenuté kouzlo: 1× za 3 kola hodí kostkou; 1–4 kouzlo vyjde (boss v dosahu −5 ❤️, bez bosse +3 🪙 a +1 GB), 5–6 se zvrtne a sám ztratí 2 ❤️.',
    motto: '„No… technicky to fungovalo. Jen… trochu jinak, než jsem plánoval. A trochu víc, než jsem plánoval. A trochu… mrtvěji.“',
    lore: 'Igiorio byl kdysi opravdový dobrák. Malý starý čaroděj, který chodíval po vesnicích a zdarma léčil nemoci, zaháněl kobylky a dokonce jednou proměnil celou řepnou poličku v hotovou polévku, když vesničané neměli co jíst. Lidé ho zbožňovali. Říkali mu „Strýček Igiorio“ a dávali mu jablečný mošt a sušenky.|To bylo před 328 lety.|Teď už je Igiorio tak starý, že si občas nepamatuje, jestli ještě žije, nebo jestli je to jen další z jeho halucinací. Jeho kouzla jsou pořád extrémně silná… jenže jeho mozek už funguje jako rozbitá ruleta v zaplaveném kasinu.|<b>Typický den Igioria</b>|Přijde do vesnice, kde ho někdo zavolal, protože „tam ten čaroděj zase něco provedl“. Igiorio se postaví doprostřed náměstí, zamžourá, zamumlá si něco o „té zatracené artritidě v prstech“ a spustí kouzlo.|Chtěl vyléčit starého farmáře z bolesti zad → farmář se proměnil v obrovské tlusté střevo, které teď leží uprostřed náměstí a tiše bublá.|Chtěl teleportovat zuřivého válečníka, který na něj tasil meč → místo toho mu narostly další dvě svalnaté paže přímo z ramen. Válečník teď vypadá jako obří pavouk a zuřivě řve, zatímco se snaží všema čtyřma rukama seškrábat Igioria ze stromu.|Když se Igiorio lekne a chce rychle teleportovat pryč → „jen“ vypálí celou vesnici kolem sebe v krásném zeleno-fialovém ohni. Pak se omlouvá: „No… aspoň máte teď hezké výhledy na spáleniště.“|Jednou se pokusil vyčarovat si jen šálek čaje. Výsledek? V celém okolí 300 metrů se na tři dny spustil déšť z živých slepic.|Přestože je naprosto senilní, když se mu náhodou podaří soustředit (což se stane tak jednou za deset let), dokáže kouzla, ze kterých by i nejlepší mágové kontinentu dostali husí kůži. Pak na chvíli zvážní, podívá se do dálky a řekne tiše:|„Býval jsem dobrý člověk… myslím. Nebo to byl jen sen? No, každopádně… chceš čaj?“|A pak zase někomu omylem naroste ocas.'.split('|') },
  { id: 'laurencio', sex: 'm', name: 'Laurencio Fešák z Fešákova', cls: 'Diplomat (bard)', ic: '🎵', al: 'TN', alName: 'Pravý neutrál', desc: 'Diplomat (bard). Mistr loutny a svůdce z Fešákova, rival barda Finna. V krčmě si za píseň vydělá +2 🪙, v kovárně, na tržišti i na černém trhu má slevu (−1 / −2 / −4 zlaťáky) a každý bojový útok mu vynese 1 🪙. Schopnosti neplatí na lodi.',
    motto: '„Lidé říkají, že hudba se dotýká duše. Já říkám, že se dotýká především měšců, pokud víte, jak správně zahrát.“', lore: 'Bard, svůdník a muž, který nikdy neodpustil, že mu někdo ukradl publikum.|Narodil se ve Fešákově, kde se muži učí česat vlasy dříve než chodit. Mistr loutny a svůdce, jehož písně opěvují především jeho vlastní osobu.|Na velkém hudebním festivalu ho porazil trpasličí bard Finn magickou písní o Conradovi a Thorneovi a odvedl mu celé publikum. Od té doby Laurencio shání magický nástroj, který by Finnovi konkuroval, většinou ale kupuje loutny, které umí jen prskat nebo přivolávat slepice.|Tvrdí, že festival prohrál jen kvůli špatnému vkusu poroty.'.split('|') },
  { id: 'zyrasha', sex: 'f', female: true, name: 'Zyrasha Ocásková', cls: 'Asasín (ještěří bojovnice)', ic: '🦎', al: 'CG', alName: 'Chaoticky dobrá', desc: 'Bojovnice (rychlý asasín). Ještěří bojovnice s dvěma srpy, ocasem jako třetí rukou a vajíčkem nenarozeného bratra na zádech. Boj; v boji rychlá a nebezpečná. 🪨 Schovat se pod kámen: neúspěch v NPC úkolu ji nestojí životy (1× za 2 kola).',
    motto: '„Můj bratr se ještě ani nevylíhl, ale už procestoval víc světa než většina dobrodruhů.“', lore: '## Rod Ssykharů|Zyrasha pochází ze vzácného ještěřího rodu Ssykharů, jehož příslušníci jsou proslulí neuvěřitelnou rychlostí, hbitostí a mimořádně rychlými reflexy. Jejich těla jsou dokonale přizpůsobena pohybu. Dokážou se protáhnout i těmi nejužšími otvory, kam by se běžný člověk nikdy nedostal, vyšplhat po téměř hladkých površích a zmizet dříve, než si jejich protivník vůbec uvědomí, co se stalo.|## Dva srpy a obratný ocas|Zyrasha patří mezi nejrychlejší bojovnice svého druhu. Bojuje dvěma zahnutými srpy, se kterými dokáže provádět neuvěřitelně rychlé a přesné útoky. Její největší zvláštností je však mimořádně obratný ocas, který ovládá téměř jako další končetinu. Dokáže jím zachytit letící nůž, odzbrojit protivníka, podrazit mu nohy nebo sebrat předmět, aniž by přerušila vlastní útok. V boji tak dokáže používat obě ruce i ocas současně, což z ní činí velmi nebezpečného protivníka.|## Ještěrka s rodinným citem|Zyrasha se však od ostatních příslušníků svého rodu odlišuje jednou zásadní vlastností. Zatímco její rasa zastává zásadu, že každý se musí postarat sám o sebe a slabší jedinci jsou ponecháni vlastnímu osudu, ona má nečekaně silný smysl pro rodinu a ochranu blízkých.|Její matka se totiž krátce po nakladení vajíček rozhodla potomstvo opustit, protože očekávala další vrh a o předchozí potomky už nejevila zájem. Zyrasha tehdy zjistila, že jedno z opuštěných vajíček patří jejímu nenarozenému bratrovi. Zatímco ostatní by ho bez váhání nechali napospas osudu, ona se rozhodla, že ho ochrání.|## Vajíčko na zádech|Od té doby nosí vajíčko svého bratra na zádech ve velkém koženém batohu, pečlivě připevněné popruhy. Vajíčko ji doprovází na všech cestách a dobrodružstvích. Když se však chystá na obzvlášť nebezpečný úkol nebo potřebuje využít svou přirozenou schopnost protahovat se úzkými otvory, najde bezpečné a opuštěné místo, vyhrabe malou jámu a vajíčko do ní opatrně zahrabe. Poté vyrazí splnit svůj úkol a po jeho dokončení se pro bratra vždy vrací.|Její způsob péče je poněkud svérázný. Někdy vajíčko zahrabe v lese, jindy ve sklepě opuštěného domu nebo pod hromadou kamení. Občas se po návratu nestačí divit, co všechno se kolem jejího úkrytu mezitím odehrálo. Přesto nikdy nepřestane svého bratra chránit.|## Drzá, soutěživá a citlivá|Zyrasha je sebevědomá, drzá, soutěživá a miluje rychlost. Nesnáší pomalost, ráda provokuje své protivníky a často si až příliš věří. V nebezpečí reaguje instinktivně a málokdo ji dokáže překvapit. Přesto má nečekaně citlivou stránku, kterou projevuje především vůči svému nenarozenému bratrovi. Často na vajíčko mluví, vypráví mu o svých dobrodružstvích a je přesvědčená, že ji jednou poslouchá. Občas mu dokonce vyčítá, že jí ještě nikdy neodpověděl.|Když někdo označí její drahocenný náklad za obyčejné vajíčko nebo kus skořápky, okamžitě se urazí a důrazně vysvětlí, že jde o jejího mladšího bratra, budoucího velkého válečníka.|## Nejrychlejší s pasažérem|Zyrasha je zkrátka nebezpečná a mimořádně rychlá ještěří bojovnice, která dokáže porazit protivníka dříve, než stačí vytáhnout zbraň. Jenže zatímco se jí celý svět snaží stačit, ona má na zádech jednoho velmi důležitého pasažéra, kvůli kterému se vždycky vrací.|Její bratr se ještě ani nevylíhl, ale už procestoval více světa než většina dobrodruhů.|## 🪨 Schovat se pod kámen|Když se při NPC úkolu nepovede hod a hrozí ztráta ❤️, může se Zyrasha schovat pod kámen a ztrátu životů zrušit celou. Po použití je kámen znovu k dispozici až o 2 kola později. Karma ani zlato se tím nemění.|## 🥚 Bratrovo vajíčko|Vajíčko nosí na zádech. Do 4 kol ho musí zahrabat na lokaci mimo města a vesnice (akce lokace), po dalších 4 kolech se pro něj musí vrátit a vyhrabat ho (taky akce lokace). Dokud lhůtu nesplní, má v útoku −2 proti bossům i hráčům. Místo, kde je vajíčko zahrabané, vidí na mapě každý jako 🥚.'.split('|') },
  { id: 'grupta', sex: 'm', name: 'Grupta – Čepel Krvavého měsíce', cls: 'Assassin (goblin)', ic: '🩸', al: 'CE', alName: 'Chaoticky zlý', desc: 'Assassin (goblin). Nájemný zabiják bratrstva Krvavého měsíce. Speciální schopnosti: 🩸 Přepadení – když navštíví lokaci s protihráčem, okamžitě mu ubere 2 ❤️ a sebere 1 🪙 (nefunguje v kooperaci). 🗡️ Hod nožem před bojem (1× za boj: −4 ❤️ bossovi, −2 ❤️ hráči). 🗝️ Černý trh: prodává předměty 2× dráž než ostatní.',
    motto: '„Poklady, krev a trochu humoru… Co víc si přát?“', lore: ["Grupta je goblin, nájemný zabiják a vášnivý sběratel vzácných artefaktů. Je členem obávaného bratrstva zabijáků Krvavého měsíce. Pracuje pro každého, kdo dokáže dostatečně zaplatit – nejraději přijímá zakázky na knížata, šlechtice a mocné vládce. Nemá slitování, výčitky svědomí považuje za zbytečnou ztrátu času a životy ostatních vnímá především jako obchodní příležitost.","Lidi a elfy nesnáší ze všeho nejvíc. Odjakživa jím opovrhují a dávají mu najevo, že goblini jsou podle nich podřadná rasa. Grupta jim to nezapomněl. Jeho odpovědí je dlouhý seznam mrtvých zákazníků, několik ukradených rodových pokladů a velmi osobní zájem o jejich cennosti.","Kromě zabíjení má jednu velkou vášeň – sbírání vzácných artefaktů. Nezáleží mu na jejich původu, historii ani původním majiteli. Pokud je předmět dostatečně vzácný, Grupta ho chce. A pokud ho někdo odmítne dobrovolně vydat, obvykle následuje krátké vyjednávání zakončené velmi ostrým předmětem.","## Rodinná tragédie:","Jednoho dne vzal Grupta své dva bratry k jezeru, aby společně vylákali vodníka, na jehož hlavu byla vypsána tučná odměna. Grupta vymyslel geniální plán: bratři poslouží jako návnada, zatímco on bude bezpečně čekat na břehu s připravenou zbraní.","Plán se bohužel nepovedl. Oba bratři při akci zahynuli a vodník zmizel.","Gruptu tato rodinná tragédie hluboce zasáhla. Několik dní téměř nemluvil, odmítal jídlo a dokonce přestal smlouvat o ceně zakázek.","Nakonec si povzdechl:","„Trhá mi to srdce… No nic, však mám ještě sedmnáct dalších sourozenců. Jen nevím, kde je hledat.“","Od té doby se o své rodině příliš nezmiňuje.","## Povaha:","Cynický, chamtivý, lstivý, bezcitný a mimořádně sebevědomý. Má zvrácený smysl pro humor, rád provokuje své protivníky a dokáže se usmívat i ve chvílích, kdy ostatní začínají panikařit."] },
  { id: 'erazmino', sex: 'm', name: 'Erazmino Pergamenin', cls: 'Diplomat (právník a filozof)', ic: '⚖️', al: 'LG', alName: 'Zákonně dobrý', desc: 'Diplomat (právník a filozof). Právník, filozof a ochránce neprávem odsouzených. Speciální schopnost – Žaloba: 1× za kolo může zažalovat hráče na stejné lokaci se zápornou karmou (kladný/neutrální platí 1 kolo 3 🪙 při vstupu do města či vesnice, záporný 2 🪙 při vstupu do města).',
    motto: '„Kniha může člověka naučit tisícům věcí. Ale teprve naslouchání vám prozradí, kým skutečně je.“',
    lore: ["Nikdo přesně neví, kde se Erazmino Pergamenin narodil. Neexistuje žádný záznam o jeho rodičích, rodině ani o místě, odkud pochází. Jeho první známou zastávkou byl sirotčinec kdesi na okraji království. Místo, které se stalo domovem mnoha opuštěných dětí, ale jen málokteré z nich v něm dokázalo skutečně vyrůst.","Erazmino patřil k těm šťastnějším. Zatímco ostatní děti snily o lepším jídle, teplé posteli nebo útěku, on objevil něco mnohem cennějšího – knihy.","Už jako malý chlapec dával přednost starým svazkům před příděly jídla navíc. Dokázal vyměnit kus chleba za několik stránek zapomenutého rukopisu a raději hladověl, než aby přišel o možnost přečíst si další kapitolu. Když ostatní děti spaly, Erazmino se tajně vkrádal do okolních knihoven. Často se vracel až nad ránem, s prachem ve vlasech, bolavýma očima a hlavou plnou myšlenek.","Nikdo ho neučil. Neměl učitele, mistra ani bohatého mecenáše. Všechno, co se naučil, získal vlastní pílí, zvědavostí a neobyčejnou pamětí.","Postupně ovládl patnáct jazyků, prostudoval filozofická díla největších myslitelů, vědecké spisy, historické kroniky, lékařské pojednání, básně i tisíce románů. Žádné téma pro něj nebylo příliš složité a žádná otázka příliš podivná. Tvrdil, že člověk, který přestane klást otázky, začíná pomalu umírat ještě zaživa.","Jenže jeho skutečný talent neležel v knihách.","Erazmino měl zvláštní schopnost pozorovat lidi. Všímal si nepatrných pohybů očí, chvění hlasu, nervózních gest i dlouhých odmlk. Dokázal poznat, kdy člověk lže, kdy se bojí, kdy něco skrývá a především kdy sám sobě namlouvá něco, čemu už dávno nevěří.","Časem se naučil vidět za slova. Rozpoznával bolest za hněvem, zoufalství za pýchou a někdy dokonce i dobro tam, kde ho ostatní už dávno přestali hledat.","Nakonec se rozhodl zasvětit svůj život právu.","Ne proto, že by toužil po bohatství, titulech nebo společenském postavení. Právě naopak. Věřil, že spravedlnost nemá být výsadou těch, kteří si mohou dovolit zaplatit za nejlepší obhájce.","Proto pravidelně navštěvuje věznice, kde tráví dlouhé hodiny nasloucháním příběhům odsouzených i obviněných. Nechodí tam s předem připravenými řečmi ani seznamem klientů. Sedává naproti vězňům, poslouchá jejich životní příběhy a pozoruje je.","Některým nabídne pomoc. Jiné odmítne.","Erazmino totiž nehledá pouze nevinné. Ví, že člověk může udělat strašlivé věci, a přesto nemusí být celý jeho život jen příběhem zla. Dokáže obhajovat i provinilce, pokud věří, že si zaslouží spravedlivý proces a možnost napravit své činy. Naopak odmítá ty, kteří se za své zločiny ani trochu nestydí a chtějí jeho schopností pouze uniknout následkům.","Jeho pověst se postupně rozšířila po celém království. Někteří soudci ho obdivují, jiní ho nemohou vystát. Zločinci se ho obávají a obyčejní lidé v něm vidí poslední naději.","Erazmino Pergamenin však zůstává skromným podivínem s věčně rozečtenou knihou, vytříbeným slovníkem a zvláštním úsměvem, který se objevuje pokaždé, když někdo pronese něco, co považuje za naprostou hloupost.","Jeho největší životní zásada zní:","„Kniha může člověka naučit tisícům věcí. Ale teprve naslouchání vám prozradí, kým skutečně je.“"] },
];
HEROES.forEach(h => { const a = AL[h.al]; h.alCz = h.alName || a[0]; h.alEn = a[1]; h.side = a[2]; h.img = 'hero_' + h.id; });
const heroById = id => HEROES.find(x => x.id === id);
const SIDE_ORDER = ['good', 'neutral', 'evil'];
const SIDE_GROUP = { good: 'Dobří', neutral: 'Neutrální', evil: 'Zlí' };
const sideTag = h => `<span class="side-tag ${h.side}">${SIDE_LABEL[h.side]}</span>`;
const alignBadge = h => `<span class="align ${h.side}" title="${h.alEn} · strana: ${SIDE_LABEL[h.side]}${h.note ? ' · ' + h.note : ''}">${h.alCz}<small>${h.alEn}</small></span>`;
const COLORS = [
  { id: 'red', c: '#d83a2e', n: 'červená' }, { id: 'blue', c: '#2f6fe0', n: 'modrá' },
  { id: 'green', c: '#2fae3a', n: 'zelená' }, { id: 'yellow', c: '#e8c21c', n: 'žlutá' },
  { id: 'purple', c: '#9b4fd6', n: 'fialová' }, { id: 'orange', c: '#ee7a1a', n: 'oranžová' },
  { id: 'teal', c: '#1fb5a8', n: 'tyrkysová' }, { id: 'pink', c: '#e05aa8', n: 'růžová' } // v45: 7.–8. barva jen pro Oblačné město
];

// ---------- LOKACE ----------
const PLACES = window.GS_PLACES;
const BY_ID = {}; PLACES.forEach(p => BY_ID[p.id] = p);
const ADJ = {}; PLACES.forEach(p => ADJ[p.id] = new Set());
const SEA = new Set();
window.GS_EDGES.forEach(([a, b]) => { ADJ[a].add(b); ADJ[b].add(a); });
window.GS_SEA.forEach(([a, b]) => { ADJ[a].add(b); ADJ[b].add(a); SEA.add(a + '|' + b); SEA.add(b + '|' + a); });
// v11: pevnina = vše spojené pozemními cestami s Grimfortem; zbytek jsou mořské lokace (jen lodí). Přístavy = lokace pevniny s mořskou cestou.
const LADJ = {}; PLACES.forEach(p => LADJ[p.id] = new Set()); window.GS_EDGES.forEach(([a, b]) => { LADJ[a].add(b); LADJ[b].add(a); });
const MAINLAND = new Set(); (function () { const st = [BY_ID.grimfort ? 'grimfort' : PLACES[0].id]; while (st.length) { const a = st.pop(); if (MAINLAND.has(a)) continue; MAINLAND.add(a); LADJ[a].forEach(b => st.push(b)); } })();
const OFFSHORE = new Set(PLACES.filter(p => !MAINLAND.has(p.id)).map(p => p.id));
const PORTS = new Set(); window.GS_SEA.forEach(([a, b]) => [a, b].forEach(x => { if (MAINLAND.has(x)) PORTS.add(x); }));
const isCoast = id => OFFSHORE.has(id) || PORTS.has(id);

const TYPE_LABEL = {
  city: 'Město', village: 'Vesnice', forest: 'Les / háj', mountain: 'Hory',
  ruin: 'Zřícenina / temné místo', water: 'Ostrov / jezero', other: 'Významné místo'
};
const TYPE_ICON = { city: '🏰', village: '🏠', forest: '🌲', mountain: '⛰️', ruin: '🏚️', water: '🏝️', other: '✨' };
const ICON_OVERRIDE = {
  draci_sopka: '🌋', hranice_stinu: '🌫️', vodnikova_tun: '🐸', jezero_dusi: '👻',
  vez_kouzla: '🗼', propast: '🕳️', krypta: '⚰️', pekelna_brana: '🔥', dul_farunotre: '⛏️',
  chram_slunce: '☀️', krvavy_utes: '🪨', ostrov_prani: '🌸', mlzny_ostrov: '🌴', ostrov_supinakuv: '🐊',
  lunohvezd: '🌙', palmova_zatoka: '🌴', rybarska_osada: '🎣'
};
const iconOf = p => (p.cloud ? p.ic : null) || ICON_OVERRIDE[p.id] || TYPE_ICON[p.type]; // v52c oblačné ostrovy: klasické ikony typů (+ vlastní ikony)
const isSettlement = p => p.type === 'city' || p.type === 'village';
// v65/v66 (Kája t1333u, t1334u): kulaté mapové tokeny pro města, vesnice, lesy, hory, ostrovy na moři a 12 speciálních lokací.
const MAP_TOKENS = {
  city: 'assets/tokens/city.webp', village: 'assets/tokens/village.webp', forest: 'assets/tokens/forest.webp', mountain: 'assets/tokens/mountain.webp', island: 'assets/tokens/island.webp',
  ruin: 'assets/tokens/ruin.webp', broken_bridge: 'assets/tokens/broken_bridge.webp', volcano: 'assets/tokens/volcano.webp', mines: 'assets/tokens/mines.webp',
  hellgate: 'assets/tokens/hellgate.webp', sun_temple: 'assets/tokens/sun_temple.webp', black_tower: 'assets/tokens/black_tower.webp', vodnik_pond: 'assets/tokens/vodnik_pond.webp',
  crypt: 'assets/tokens/crypt.webp', soul_lake: 'assets/tokens/soul_lake.webp', shadow_border: 'assets/tokens/shadow_border.webp', abyss: 'assets/tokens/abyss.webp'
};
const MAP_TOKEN_BY_ID = {
  grimfort: 'ruin', elowen: 'broken_bridge', draci_sopka: 'volcano', dul_farunotre: 'mines',
  pekelna_brana: 'hellgate', chram_slunce: 'sun_temple', vez_kouzla: 'black_tower', vodnikova_tun: 'vodnik_pond',
  krypta: 'crypt', c26: 'crypt', jezero_dusi: 'soul_lake', hranice_stinu: 'shadow_border', propast: 'abyss'
};
function mapTokenOf(p) {
  if (!p) return null;
  if (MAP_TOKEN_BY_ID[p.id]) return MAP_TOKENS[MAP_TOKEN_BY_ID[p.id]];
  if (p.type === 'city' || p.type === 'village' || p.type === 'forest' || p.type === 'mountain') return MAP_TOKENS[p.type];
  if (p.type === 'water' && !p.cloud && !(typeof isCloud === 'function' && isCloud()) && OFFSHORE.has(p.id)) return MAP_TOKENS.island; // ostrovy na moři – nikdy v Oblačném městě
  return null;
}

const BOSSES = ['Obří troll', 'Víla kmotřička', 'Plazí bojovník', 'Krakenová matka', 'Houbový golem',
  'Rohatý gryf', 'Zlá víla', 'Žena s havranem', 'Parohatý stromový démon', 'Tauren se sekerami', 'Rytíř havranů'];

const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const d6 = () => 1 + rnd(6);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clampHp = p => { p.hp = Math.max(0, Math.min(MAX_HP, p.hp)); };

// ---------- TŘÍDY A TRÉNINK ----------
// Prozatímní statistiky hrdinů [Boj, Obrana, Inteligence, Charisma] – k doladění.
const ROLE = { conrad: 'tank', kragthar: 'tank', goro: 'tank', mordraga: 'tank', thorne: 'assassin', silvia: 'assassin', hargan: 'hunter',
  elara: 'diplomat', piddlewick: 'diplomat', everett: 'diplomat', josepho: 'mage', igiorio: 'mage', zara: 'mage', houbik: 'mage', vodicka: 'mage', olgrich: 'vampire', chadimpetro: 'fighter', finn: 'hybrid', rhina: 'hunter', snekryt: 'tank', anchelus: 'demigod', rubio: 'tank', varkhon: 'mage', laurencio: 'diplomat', zyrasha: 'assassin', grupta: 'assassin', erazmino: 'diplomat' };
const ROLE_NAME = { tank: 'Tank', assassin: 'Assassin', hunter: 'Lovec', diplomat: 'Diplomat', mage: 'Kouzelník', vampire: 'Upír', fighter: 'Bojovník', hybrid: 'Hybrid', demigod: 'Polobůh' };
const TRAIN_ALLOW = { tank: ['obr'], assassin: ['boj'], hunter: ['boj'], diplomat: ['cha'], mage: ['int'], vampire: ['int', 'cha'], fighter: ['boj', 'obr'], hybrid: ['boj', 'int', 'cha'], demigod: ['boj', 'int'] }; // v7: hlavní vlastnost(i) = jediné, co se dá placeně trénovat
const STAT_NAME = { boj: 'Boj', obr: 'Obrana', int: 'Inteligence', cha: 'Charisma' };
const STAT_IC = { boj: '⚔️', obr: '🛡️', int: '📖', cha: '💬' };
const HSTAT = {
  conrad: [1, 3, 0, 1], kragthar: [1, 3, 0, 1], goro: [1, 3, 0, 0], mordraga: [2, 2, 0, 1], // v64
  thorne: [3, 1, 1, 2], silvia: [3, 1, 0, 2], hargan: [3, 1, 1, 1], rhina: [3, 2, 1, 1], // v22 Rhina: Boj 3 (hlavní), Obrana 2 (hbitost)
  snekryt: [1, 3, 0, 0], // v23 Šnekryt: tank – Obrana 3 (hlavní, útočí jí), Boj 1, Charisma 0 (urazí každého)
  elara: [0, 0, 1, 4], piddlewick: [0, 0, 1, 4], everett: [1, 1, 1, 3], // v17 Everett: Charisma 3 (hlavní), ostatní 1
  josepho: [1, 1, 3, 2], igiorio: [0, 1, 4, 1], zara: [1, 1, 3, 2], houbik: [1, 2, 3, 0], vodicka: [0, 2, 4, 1], olgrich: [1, 1, 3, 3], chadimpetro: [3, 3, 0, 1], finn: [1, 2, 2, 2],
  rubio: [1, 3, 1, 1], // v27 Rubio: tank – Obrana 3 (hlavní, útočí jí), Boj 1, Inteligence 1 (magický štít), Charisma 1
  anchelus: [3, 1, 3, 0], // v34 Anchelus: polobůh – Boj 3 i Inteligence 3 (obojí hlavní), Obrana 1, Charisma 0
  varkhon: [0, 1, 4, 1], // v27 Varkhon: mág – Inteligence 4, Obrana 1, Charisma 1 (zdvořilý), Boj 0
  zyrasha: [3, 2, 1, 1], // v37 Zyrasha: rychlá bojovnice – Boj 3 (hlavní), Obrana 2 (hbitost), Inteligence 1, Charisma 1 (stejně jako Rhina)
  laurencio: [1, 1, 1, 4], // v34 Laurencio: diplomat bard – Charisma 4 (hlavní, volič Dluhu), ostatní 1
  grupta: [3, 2, 1, 1], // v70 Grupta: goblin assassin – Boj 3 (hlavní), Obrana 2, Inteligence 1, Charisma 1
  erazmino: [0, 1, 2, 4] // v77 Erazmino Pergamenin: kladný diplomat (právník a filozof) – Charisma 4 (hlavní), Inteligence 2, Obrana 1, Boj 0
};
const STAT_IDX = { boj: 0, obr: 1, int: 2, cha: 3 };
const roleOf = p => ROLE[p.hero] || 'hybrid';
const isMain = (p, s) => TRAIN_ALLOW[roleOf(p)].includes(s);
// Vedlejší vlastnosti rostou samy: +1 za každé 2 levely (L3, L5, L7…), jen celá čísla.
const autoBonus = (p, s) => (s === 'spec' || isMain(p, s)) ? 0 : Math.floor(((p.level || 1) - 1) / 2);
function stat(p, s) { const base = s === 'spec' ? 0 : (HSTAT[p.hero] || [1, 1, 1, 1])[STAT_IDX[s]]; const golemDef = (s === 'obr' && p && !isCloud() && p.creature === 'lesni_golem') ? Math.floor(stat(p, 'int') / 2) : 0; return base + ((p.train && p.train[s]) || 0) + autoBonus(p, s) + (p.equip ? itemBonus(p)[s] : 0) + (s === 'int' ? (p.evInt || 0) : 0) + tankBuff(p, s) + knightBonus(p, s) + wheelStat(p, s) + golemDef + (isCloud() ? clItemStat(p, s) : 0); } // v52 + v67 Lesní golem
// v31 karta osudu Těžkooděnci: tankové +1 Síla (Boj) a +1 Obrana jen v kole karty – bonus mizí sám s koncem kola (curEvent hlídá kolo)
function tankBuff(p, s) { if (s !== 'boj' && s !== 'obr') return 0; const f = roleOf(p) === 'tank' && eventFx('tank_buff'); return f ? (f.v || 1) : 0; }
function baseStat(p, s) { return (HSTAT[p.hero] || [1, 1, 1, 1])[STAT_IDX[s]] + ((p.train && p.train[s]) || 0) + autoBonus(p, s) + (s === 'int' ? (p.evInt || 0) : 0); }
// Bojová síla: tankové staví útok z Obrany; Finn z té silnější z Boje/Obrany.
const combatKey = p => roleOf(p) === 'tank' ? 'obr' : roleOf(p) === 'hybrid' ? (baseStat(p, 'boj') > baseStat(p, 'obr') ? 'boj' : 'obr') : roleOf(p) === 'fighter' ? (baseStat(p, 'obr') > baseStat(p, 'boj') ? 'obr' : 'boj') : 'boj'; // v16 Chadimpetro: silnější z Boje/Obrany (rovnost → Boj) // Finn: silnější z Boje/Obrany
function trainLock(p, s) {
  const r = roleOf(p);
  if (TRAIN_ALLOW[r].includes(s) && r === 'demigod') return (p.trainLv || {})[s] === (p.level || 1) ? `V levelu ${p.level} už jsi ${STAT_NAME[s]} trénoval – Anchelus může v každém levelu jednou Boj a jednou Inteligenci; další ${STAT_NAME[s]} až od levelu ${p.level + 1}.` : null; // v27
  if (TRAIN_ALLOW[r].includes(s)) { const done = Object.entries(p.trainLv || {}).find(([, v]) => v === (p.level || 1)); // v11: +1 vlastnost za level (jediný trénink v levelu)
    return done ? `V levelu ${p.level} už jsi trénoval (${STAT_NAME[done[0]]}) – další placený trénink až od levelu ${p.level + 1}.` : null; }
  return `${ROLE_NAME[r]} (${heroById(p.hero).name.split(' ')[0]}) může trénovat jen: ${TRAIN_ALLOW[r].map(x => STAT_NAME[x]).join(', ')}.`;
}
function markTrain(p, s) { p.trainLv = p.trainLv || {}; p.trainLv[s] = p.level || 1; }
// Zkušenosti (v11): level L od 10·(L−1) zkušeností celkem, strop level 10 (pak MAX)
const xpNeed = p => isCloud() ? clXpNeed(p.level || 1) : XP_PER_LEVEL * (p.level || 1); // v59: v Oblačném městě vlastní stupnice (clXpNeed)
const xpTxt = n => n === 1 ? '1 zkušenost' : n + ' zkušenosti'; // v59: Classic dál „1 zkušenost“
function addXp(p, n) {
  if (S && S.charm && p === S.players[S.charm.tgt]) { p = S.players[S.charm.mage]; S.charm.xp += n; } // v32 Uhranutí: zkušenosti mágovi
  if ((p.level || 1) >= MAX_LEVEL) return ''; // MAX – zkušenosti se už nesbírají
  p.xp = (p.xp || 0) + n; const msgs = [];
  while (p.level < MAX_LEVEL && p.xp >= xpNeed(p)) { p.level++; msgs.push(p.level); addLog(`⭐ ${p.name} postoupil na level ${p.level}!`); }
  if (p.level >= MAX_LEVEL) p.xp = isCloud() ? clXpNeed(MAX_LEVEL - 1) : XP_PER_LEVEL * (MAX_LEVEL - 1);
  /* v54: v Oblačném městě se nevítězí úrovní, ale 8 územími týmu (clTerrWin) */
  return msgs.length ? ` <b>⭐ Level ${p.level}!</b>` : '';
}

// Léčivý lektvar (v7): jen v boji – boj zatím není, proto ho mimo boj vypít nejde.
const POTION_MAX = 2, POTION_RULE = 'Léčivý lektvar: +4 životy a vyléčí Otravu i Nákazu. Pít jen v boji, max 1 za boj; nosit max 2.';
// ---------- SCHOPNOSTI LOKACÍ ----------
// classLock(p) -> důvod, proč to hrdinova třída nemůže; req(p, loc, opt) -> důvod blokace nebo null; apply(p, loc, opt) -> {log, html}
// v11 obtížnost: soupeř v aréně = level hrdiny + 1; průměrný hrdina potřebuje na kostce aspoň 3 (1–2 vždy neúspěch, 6 vždy úspěch).
const MIN_DIE = 3;
const arenaDiff = p => (p.level || 1) + 5; // soupeř = level + 1; hrdina s typickou hlavní vlastností (2 + level) potřebuje hodit 3
const ABILITIES = {
  krcma: { name: 'Krčma', img: 'krcma', text: 'Za 1Z vyléčí všechny životy. Bez peněz jen polovinu.',
    req: (p, l) => tlupyVillage(p, l) ? null : p.hp >= MAX_HP && !isShell(p) ? 'Máš plné životy.' : null,
    apply: (p, l) => { if (tlupyVillage(p, l)) return tlupyHelp(p); const b = p.hp, song = p.hero === 'laurencio' && !shipOf(p);
      if (p.gold >= px(1)) { const c = px(1); p.gold -= c; p.hp = MAX_HP; if (song) p.gold += 2; const f = feedShell(p); return { log: `se vyspal v krčmě (−${c}Z, +${p.hp - b} životů, plné zdraví)${song ? ', +2 🪙 za píseň' : ''}${f}`, html: `🍺 Pivo, pečínka a postel! Životy ${b} → <b>${p.hp}</b>, zaplaceno 1 zlaťák.${song ? ' 🎵 Za píseň v krčmě máš <b>+2 🪙</b>.' : ''}${f}` }; }
      p.hp = Math.min(MAX_HP, p.hp + MAX_HP / 2); if (song) p.gold += 2; const f = feedShell(p); return { log: `přespal v krčmě bez peněz (+${p.hp - b} životů)${song ? ', +2 🪙 za píseň' : ''}${f}`, html: `🍺 Hostinský tě nechal přespat ve stáji zadarmo. Životy ${b} → <b>${p.hp}</b> (bez peněz jen polovina).${song ? ' 🎵 Za píseň v krčmě máš <b>+2 🪙</b>.' : ''}${f}` }; } },
  kovarna: { name: 'Kovárna', img: 'kovarna', text: 'Nabídka se mění každé kolo. Žluté 3Z, oranžové 10Z (od levelu 3), fialové 20Z (od levelu 6). ✔ = kompatibilní, 🎒 = jen do brašny. Klikni na předmět pro kartu.',
    options: (p, l) => shopView(p, l.id + ':kovarna', SHOP_SLOTS.kovarna).map(id => itemOpt(id, shopPx(p, ITEM_BY_ID[id]), p, '', ITEM_BY_ID[id].price)),
    req: (p, l, o) => !o ? 'Vyber předmět.' : (p.gold < shopPx(p, ITEM_BY_ID[o]) ? `Potřebuješ ${shopPx(p, ITEM_BY_ID[o])} zlaťáků.` : null),
    apply: (p, l, o) => { const it = ITEM_BY_ID[o], c = shopPx(p, it); p.gold -= c; shopTake(l.id + ':kovarna', o); const r = giveItem(p, o);
      return { log: `koupil v kovárně „${it.name}“ (−${c}Z)`, html: `⚒️ Kovář ti podává <b>${it.name}</b> – ${r === 'equipped' ? 'hned si ho nasazuješ.' : r === 'bag' ? 'ukládáš ho do brašny.' : r === 'full' ? FULL_TXT() + '.' : 'tvoje třída ho nosit nemůže, putuje do brašny.'}<div class="loot">${itemCardHTML(it, p)}</div>` }; } },
  trziste: { name: 'Tržiště', img: 'trziste', text: 'Kup (nabídka se mění každé kolo; oranžové od levelu 3, fialové od levelu 6) nebo prodej předmět za výkupní cenu: žlutý 3Z, oranžový 5Z, fialový 10Z. (Prodávat můžeš i přes kartu předmětu – nestojí to akci.)',
    options: (p, l) => [...stealOpts(p, l), ...(l ? shopView(p, l.id + ':trziste', SHOP_SLOTS.trziste) : []).map(id => itemOpt(id, shopPx(p, ITEM_BY_ID[id]), p, 'buy:', ITEM_BY_ID[id].price)),
      ...(S.charm ? [] : ownedBy(p)).map(id => ({ id, label: `Prodat ${ITEM_BY_ID[id].name} +${PAWN[ITEM_BY_ID[id].tier]}Z`, cls: 't-' + ITEM_BY_ID[id].tier })),
      ...coalOpts(p)],
    req: (p, l, o) => !o ? 'Vyber, co koupit nebo prodat.' : o.startsWith('steal:') ? (!isThief(p) ? 'Krást umí jen Rhina.' : !stealReady(p) ? `Další krádež až v kole ${p.stealAt}.` : null) : o.startsWith('coal:') ? (!isMole(p) ? 'Uhlí smí prodávat jen Chadimpetro.' : (p.coal || 0) < 1 ? 'Nemáš žádný pytel uhlí.' : null) : (o.startsWith('buy:') && p.gold < shopPx(p, ITEM_BY_ID[o.slice(4)]) ? `Potřebuješ ${shopPx(p, ITEM_BY_ID[o.slice(4)])} zlaťáků.` : null),
    apply: (p, l, o) => {
      if (o.startsWith('buy:')) { const id = o.slice(4), it = ITEM_BY_ID[id], c = shopPx(p, it); p.gold -= c; shopTake(l.id + ':trziste', id); const r = giveItem(p, id);
        return { log: `koupil na tržišti „${it.name}“ (−${c}Z)`, html: `🛒 Kupec ti podává <b>${it.name}</b>${r === 'equipped' ? ' – hned ho máš na sobě' : r === 'full' ? ' – ' + FULL_TXT() : ' – do brašny'}.` }; }
      if (o.startsWith('steal:')) { const id = o.slice(6), it = ITEM_BY_ID[id]; shopTake(l.id + ':trziste', id); const r = giveItem(p, id); p.stealAt = S.round + STEAL_CD; p.steals = (p.steals || 0) + 1;
        return { log: `🤏💰 ukradla na tržišti „${it.name}“ (zdarma; další krádež v kole ${p.stealAt})`, html: `🤏💰 Rhina proklouzne mezi stánky, chvilku se kupci dívá zpříma do očí… a <b>${it.name}</b> už je její${r === 'equipped' ? ' – hned ho má na sobě' : r === 'full' ? ' – ' + FULL_TXT() : ' – do brašny'}. Nikdo nic neviděl. <small>Další krádež v kole ${p.stealAt}.</small><div class="loot">${itemCardHTML(it, p)}</div>` }; }
      if (o.startsWith('coal:')) return sellCoal(p, o);
      const it = ITEM_BY_ID[o], v = PAWN[it.tier]; removeItem(p, o); p.gold += v; return { log: `prodal na tržišti „${it.name}“ (+${v}Z)`, html: `💰 Prodáno: <b>${it.name}</b> za <b>${v}</b> zlaťáků.` };
    } },
  arena: { name: 'Aréna', img: 'arena', text: 'Souboj o zlato se soupeřem o level silnějším: d6 + bojová síla ≥ level + 5 (na kostce aspoň 3, šestka vždy vyhrává) → +3Z a +1 zkušenost, jinak −2 životy.', dice: true,
    classLock: p => isMole(p) ? 'Chadimpetro má do arény zákaz: minule prokopal písek až do sklepa a půlka diváků skončila v tunelu.' : null,
    req: p => p.hp <= 2 ? 'Jsi příliš zraněný na arénu.' : null,
    dieLabel: p => { const k = combatKey(p); return `d6 + ${STAT_NAME[k]} ${stat(p, k)}${hasStatus(p, 'fear') ? ' − 1 strach' : ''} ≥ ${arenaDiff(p)} (soupeř level ${(p.level || 1) + 1}; 1–2 vždy prohra)`; },
    resolve: (p, l, o, r) => { const k = combatKey(p), s = stat(p, k) - useFear(p), dm = (!isCloud() && p.creature === 'fialovy_demon') ? nextRoll() : 0, t = r + s + dm;
      const line = `Hod: <span class="dice">${r}</span> + ${s}${dm ? ' + 😈 ' + dm : ''} = <b>${t}</b>`;
      if (r === 6 || (r >= MIN_DIE && t >= arenaDiff(p))) { const ga = isCloud() ? CL60.ARENA_GOLD : 3; p.gold += ga; const xa = isCloud() ? CL60.ARENA_XP : 1, lv = addXp(p, xa); return { log: `zvítězil v aréně (hod ${r}+${s}${dm ? '+' + dm : ''} ≥ ${arenaDiff(p)}, +${ga}Z, +${xa} zk.)`, html: `⚔️ ${line} (potřeba ${arenaDiff(p)}) Vítězství! Dav šílí, <b>+${isCloud() ? ga + ' 🪙' : ga + ' zlaťáky'}, +${xpTxt(xa)}</b>.${lv}` }; }
      if (isShell(p)) return { log: `prohrál v aréně (hod ${r}+${s}), ale ulita vydržela – bez ztráty životů`, html: `⚔️ ${line} Prohra… 🐌 Šnekryt se schoval do ulity a soupeř si o ni málem zlomil meč. <b>Žádné životy neztrácí</b> – jen trochu hrdosti (té má ale na rozdávání).` };
      p.hp -= 2;
      const fr = frogRevive(p);
      if (fr) return { log: 'prohrál v aréně, ale Žába s houbami ho vzkřísila do plných životů', html: `⚔️ ${line} Prohra…<br>${fr}` };
      return { log: `prohrál v aréně (hod ${r}+${s}, −2 životy)`, html: `⚔️ ${line} Prohra… Odnášejí tě z písku, <b>−2 životy</b>.` }; } },
  zpoved: { name: 'Zpověď', img: 'zpoved', text: 'Náprava karmy: +1 karma.',
    apply: p => { p.karma += 1; let lg = '', h = '';
      if (mustConfess(p)) { evArr('confessed').push(pidx(p)); const g = givePotion(p); lg = ` – Zpytování svědomí splněno, ${g}`; h = `<div class="ev-free">⛪ <b>Zpytování svědomí</b>: zpověď přijata, žalář ti nehrozí. Kněz ti tajně podal bonus: <b>${g}</b>.</div>`; }
      return { log: `se vyzpovídal (+1 karma → ${p.karma})${lg}`, html: `🕯️ Hříchy odpuštěny. <b>+1 karma</b> (teď ${p.karma}).${h}` }; } },
  // ---- akce jen z karet osudu (nejsou v běžných nabídkách lokací) ----
  sutiny: { name: 'Prohledávání sutin', img: 'sutiny', eventOnly: true, dice: true, text: 'Popel a trosky: vesnice lehla popelem, běžné akce tu nejdou. Prohrabeš ohořelé trosky – hod d6: 1–2 peníze (+3 🪙), 3–4 předmět (žlutý), 5–6 léčivý lektvar (šance 1 : 1 : 1).',
    dieLabel: () => 'd6: 1–2 peníze · 3–4 předmět · 5–6 lektvar',
    resolve: (p, l, o, r) => { const line = `🔥 Hod: <span class="dice">${r}</span> → `;
      if (r >= 3 && r <= 4) { const it = pick(freeItems(['basic'])); if (it) { const g = giveItem(p, it.id);
        return { log: `prohledal sutiny (hod ${r}): předmět „${it.name}“`, html: `${line}pod ohořelým trámem leží <b>${it.name}</b>${g === 'equipped' ? ' – hned ho máš na sobě' : g === 'full' ? ' – ' + FULL_TXT() : ' – do brašny'}.` }; } }
      if (r >= 5) { const g = givePotion(p); return { log: `prohledal sutiny (hod ${r}): ${g}`, html: `${line}ve sklepě přežila zaprášená baňka: <b>${g}</b>.` }; }
      p.gold += 3; return { log: `prohledal sutiny (hod ${r}): +3Z`, html: `${line}v popelu cinkají mince: <b>+3 🪙</b>.` }; } },
  pulec: { name: 'Rybák pulec', img: 'pulec', eventOnly: true, dice: true, text: 'Probuzení jeskynních vod: přemnožený rybák pulec (slabý, stupeň I). Rychlý souboj zbraní nebo magií: d6 + silnější z bojové síly a Inteligence ≥ 6 (6 vždy vyhrává, 1 vždy prohrává) → pulec poražen, +1 zkušenost; jinak −1 život a pulec tu zůstává.',
    req: p => p.hp <= 1 ? 'Jsi příliš zraněný.' : null,
    dieLabel: p => { const t = tadStat(p); return `d6 + ${t.n} ${t.v} ≥ 6 (6 vždy vyhrává, 1 vždy prohrává)`; },
    resolve: (p, l, o, r) => { const t = tadStat(p), sum = r + t.v, line = `🐸 Hod: <span class="dice">${r}</span> + ${t.v} = <b>${sum}</b> – `, f = evArr('tadFight'); if (!f.includes(pidx(p))) f.push(pidx(p));
      if (r === 6 || (r > 1 && sum >= 6)) { evArr('tadDead').push(l.id); const lv = addXp(p, 1); const n = S.event.tadDead.length;
        return { log: `porazil rybáka pulce (hod ${r}+${t.v}; poraženo ${n}/5)`, html: `${line}pulec dostal na frak a odčvachtal zpět do hlubin. <b>+1 zkušenost</b>${lv || ''}. Poraženo <b>${n}/5</b> (aspoň 4 = odměna 7 🪙 pro všechny bojovníky).` }; }
      p.hp -= 1; return { log: `prohrál s rybákem pulcem (hod ${r}+${t.v}, −1 život)`, html: `${line}pulec tě opleskal ploutví a zmizel v bahně. <b>−1 život</b>, pulec tu zůstává.` }; } },
  mucirna: { name: 'Mučírna', img: 'mucirna', text: 'Pro záporáky: −1 karma (může jít do mínusu). Vyslýchaný vězeň navíc prozradí úkryt bosse.',
    classLock: p => heroById(p.hero).side === 'good' ? 'Dobrý hrdina do mučírny nevkročí – slouží záporákům.' : null,
    apply: p => { p.karma -= 1; const b = pick(BOSSES); const w = pick(PLACES.filter(x => !isSettlement(x)));
      p.intel.push(`${b} – ${w.name}`);
      return { log: `týral v mučírně vězně (−1 karma → ${p.karma}) a zjistil: ${b} se skrývá u místa ${w.name}`, html: `⛓️ Vězeň pod „přesvědčováním“ promluvil: <b>${b}</b> se prý skrývá u místa <b>${w.name}</b>.<br><b>−1 karma</b> (teď ${p.karma}).` }; } },
  knihovna: { name: 'Knihovna', img: 'act_knihovna', /* v78 */ text: 'Trénink Inteligence: 3Z → +1 Inteligence.',
    classLock: p => trainLock(p, 'int'),
    req: p => p.gold < px(3) ? `Potřebuješ ${px(3)} zlaťáky.` : null,
    apply: p => { const c = px(3); p.gold -= c; p.train.int++; markTrain(p, 'int'); return { log: `studoval v knihovně (−${c}Z, +1 Inteligence)`, html: '📖 Noc nad svitky. <b>+1 Inteligence</b> (trénink).' }; } },
  alchymista: { name: 'Alchymista', img: 'alchymista', text: 'Léčivý lektvar za 2Z: +4 životy a vyléčí Otravu i Nákazu. Pít jen v boji (max 1 za boj), nosit max 2.',
    req: p => p.gold < px(2) ? `Potřebuješ ${px(2)} zlaťáky.` : (p.potions >= POTION_MAX ? `Neseš už ${POTION_MAX} lektvary (víc se nevejde).` : null),
    apply: p => { const c = px(2); p.gold -= c; p.potions += 1; return { log: `koupil u alchymisty léčivý lektvar (−${c}Z, nese ${p.potions}/${POTION_MAX})`, html: `⚗️ Alchymista ti zazátkuje baňku: <b>léčivý lektvar</b> (${p.potions}/${POTION_MAX}).<br><small>${POTION_RULE}</small>` }; } },
  prace: { name: 'Práce', img: 'prace2', text: 'Vesnice +2Z, město +3Z.',
    apply: (p, l) => { const v = l.type === 'city' ? 3 : 2; p.gold += v; return { log: `si poctivě vydělal prací (+${v}Z)`, html: `⛏️ Poctivá dřina: <b>+${v} zlaťáky</b>.` }; } },
  mount: { name: 'Mount', img: 'mount', text: 'Koupit mounta za 10Z (až od levelu 3): kůň, dvouhlavý pštros, kanec nebo lední nosorožec. Každý tah přidá 1 krok navíc: 3 lokace, z nich vyhodnotíš nejvýš 2 akce lokací – klidně i až na konci 3. pochodu.', cityOnly: true, mountPick: true,
    classLock: p => isMole(p) ? 'Krtek nejezdí, krtek kope. (Chadimpetro si mounta pořídit nemůže.)' : null,
    reqText: p => isMole(p) ? [[false, 'Krtek nejezdí, krtek kope']] : isNatural(p) ? [[false, 'Je sám svým mountem']] : [[p.level >= 3, 'level 3 a výš'], [p.gp >= 2, '2 Grumpstone body'], [p.gold >= px(MOUNT_PRICE), px(MOUNT_PRICE) + ' zlaťáků']],
    req: p => isMole(p) ? 'Krtek nejezdí, krtek kope.' : isNatural(p) ? 'Je sám svým mountem.' : hasMount(p) ? `Mounta už máš (${MOUNTS[mountOf(p)].n}).` : (p.level < 3 || p.gp < 2 || p.gold < px(MOUNT_PRICE)) ? `Mount až od levelu 3 (a 2 Grumpstone body, ${px(MOUNT_PRICE)}Z).` : null,
    apply: (p, l, o) => { const m = MOUNTS[o] ? o : 'horse'; const c = px(MOUNT_PRICE); p.gold -= c; p.mount = m; p.horse = true;
      return { log: `koupil mounta: ${MOUNTS[m].n} (−${c}Z)`, html: `<div class="mount-got"><img src="${MOUNTS[m].tok}" alt=""><div>Máš vlastního mounta: <b>${MOUNTS[m].n}</b>!<br><small>Každý tah můžeš ujít 2 lokace + 1 krok navíc. Z těch 3 lokací vyhodnotíš nejvýš 2 akce – druhou klidně až na konci 3. pochodu.</small></div></div>` }; } },
  zbrojmistr: { name: 'Zbrojmistr', img: 'act_zbrojmistr', icon: '⚔️', /* v78 */ text: 'Trénink Boje a Obrany: 3Z → +1. Tankové trénují Obranu, assassini, lovec a Finn Boj, Chadimpetro Boj i Obranu. Jen +1 vlastnost za level (jeden placený trénink v levelu).', cityOnly: true,
    options: [{ id: 'boj', label: 'Boj' }, { id: 'obr', label: 'Obrana' }],
    classLock: p => (trainLock(p, 'boj') && trainLock(p, 'obr')) ? (isMain(p, 'obr') ? trainLock(p, 'obr') : trainLock(p, 'boj')) : null,
    optLock: (p, o) => trainLock(p, o),
    req: (p, l, o) => !o ? 'Vyber, co budeš trénovat.' : (trainLock(p, o) || (p.gold < px(3) ? `Potřebuješ ${px(3)} zlaťáky.` : null)),
    apply: (p, l, o) => { const c = px(3); p.gold -= c; p.train[o] = (p.train[o] || 0) + 1; markTrain(p, o); const n = STAT_NAME[o]; return { log: `trénoval u zbrojmistra (−${c}Z, +1 ${n})`, html: `🛡️ Pot a modřiny: <b>+1 ${n}</b> (trénink).` }; } },
  spolecensky: { name: 'Společenská událost', img: 'act_spolecensky', icon: '🎭', /* v78 */ text: 'Ples, hostina, salón: 3Z → +1 Charisma.', cityOnly: true,
    classLock: p => trainLock(p, 'cha'),
    req: p => p.gold < px(3) ? `Potřebuješ ${px(3)} zlaťáky.` : null,
    apply: p => { const c = px(3); p.gold -= c; p.train.cha++; markTrain(p, 'cha'); return { log: `zazářil na společenské události (−${c}Z, +1 Charisma)`, html: '🥂 Tanec, víno a drby. <b>+1 Charisma</b> (trénink).' }; } },
  // --- nové (v5) ---
  lecitel: { name: 'Léčitel', icon: '🌿', text: 'Bylinky a obvazy za 1Z: +4 životy.',
    req: p => p.hp >= MAX_HP ? 'Máš plné životy.' : (p.gold < px(1) ? `Potřebuješ ${px(1)} zlaťák(y).` : null),
    apply: p => { p.gold -= px(1); const b = p.hp; p.hp = Math.min(MAX_HP, p.hp + 4); return { log: `se nechal ošetřit u léčitele (−1Z, +${p.hp - b} životů)`, html: `🌿 Léčitel ti převázal rány. Životy ${b} → <b>${p.hp}</b>.` }; } },
  svatyne: { name: 'Svatyně', img: 'act_svatyne', icon: '🗿', /* v78 */ text: 'Obětuj 1Z: požehnání = +1 k příštímu hodu v NPC úkolu.',
    req: p => p.blessing ? 'Požehnání už máš.' : (p.gold < px(1) ? `Potřebuješ ${px(1)} zlaťák(y).` : null),
    apply: p => { p.gold -= px(1); p.blessing = true; return { log: 'obětoval ve svatyni (−1Z, požehnání +1 k hodu)', html: '🗿 Kadidlo stoupá k nebi. <b>Požehnání:</b> příští hod kostkou v NPC úkolu máš <b>+1</b>.' }; } },
  egg: { name: 'Bratrovo vajíčko', icon: '🥚', text: `Zahrab vajíčko mimo město a vesnici (do ${EGG_EVERY} kol od vyzvednutí) a po ${EGG_EVERY} kolech se pro něj vrať a vyhrab ho. Po lhůtě −${EGG_PEN} k útoku proti bossům i hráčům, dokud to nesplníš.`,
    classLock: p => isZyr(p) ? null : 'Vajíčko nosí jen Zyrasha.',
    options: (p, l) => { const e = eggOf(p); return e && e.s === 'buried' ? [{ id: 'dig', label: `⛏️ Vyhrabat vajíčko (${Math.min(eggAge(p), EGG_EVERY)}/${EGG_EVERY})` }] : [{ id: 'bury', label: `🥚 Zahrabat vajíčko sem (${Math.min(eggAge(p), EGG_EVERY)}/${EGG_EVERY})` }]; },
    req: (p, l, o) => { const e = eggOf(p); if (!e) return 'Vajíčko nosí jen Zyrasha.'; if (!o) return 'Vyber, co s vajíčkem.'; if (charmOn()) return 'Uhranutá hrdinka vajíčko nezahrabe.';
      if (o === 'bury') return e.s !== 'carry' ? `Vajíčko je už zahrabané (${BY_ID[e.loc].name}).` : isSettlement(l) ? 'Ve městě ani ve vesnici vajíčko zahrabat nelze – jen v divočině.' : shipOf(p) ? 'Na lodi nezahrabeš.' : bossAt(l.id) ? 'Tady hlídá boss – jámu ti nenechá vykopat.' : null;
      if (o === 'dig') return e.s !== 'buried' ? 'Vajíčko máš na zádech.' : e.loc !== l.id ? `Vajíčko je zahrabané v lokaci ${BY_ID[e.loc].name}.` : e.at >= S.round ? 'Právě jsi ho zahrabala – vyhrabat ho můžeš až od příštího kola.' : null;
      return 'Neplatná volba.'; },
    apply: (p, l, o) => { const e = eggOf(p), k = eggAge(p);
      if (o === 'bury') { p.egg = { s: 'buried', loc: l.id, at: S.round }; p.eggBuried = (p.eggBuried || 0) + 1;
        return { log: `🥚 zahrabala bratrovo vajíčko (${l.name}, kolo ${S.round}; vyhrabat do kola ${S.round + EGG_EVERY})`, html: `🥚 Zyrasha vyhrabe malou jámu a bratrovo vajíčko do ní opatrně zahrabe. „Buď hodný a nikam nechoď.“ <b>Na mapě je teď 🥚 označeno místo (${l.name}).</b> Vrať se pro něj v kole <b>${S.round + EGG_EVERY}</b> – jinak −${EGG_PEN} v boji.` }; }
      p.egg = { s: 'carry', since: S.round }; p.eggDug = (p.eggDug || 0) + 1;
      return { log: `🥚 vyhrabala bratrovo vajíčko (${l.name}, po ${k} kolech; zase na zádech do kola ${S.round + EGG_EVERY})`, html: `🥚 Zyrasha vyhrabe bratra z jámy, oklepe ho a připne zpátky do batohu. ${k >= EGG_EVERY ? `Trvalo to dlouho, ale <b>penalta −${EGG_PEN} v boji je pryč</b>.` : 'Lhůta ještě neuplynula, žádná penalta.'} Zahrab ho znovu nejpozději v kole <b>${S.round + EGG_EVERY}</b>.` }; } },
  zabrat: { name: 'Zabrat území', img: 'zabrat', icon: '🚩', dice: true, story: CLAIM_STORY, text: `Bojová akce (Boj nebo Obrana ≥ ${CLAIM_STAT}, ${CLAIM_COST}Z): hod 4–6 → lokace je tvoje na 2 kola. Cizí hrdinové tady a do 1 pochodu: −${CLAIM_FEE} 🪙 tobě, −${CLAIM_HURT1} ❤️, vystěhování o 2 lokace a příští kolo 1 pochod.`,
    classLock: p => claimCan(p) ? null : `Zabrat území umí jen postava s Bojem nebo Obranou ${CLAIM_STAT} a víc (Boj ${stat(p, 'boj')}, Obrana ${stat(p, 'obr')}).`,
    req: (p, l) => { const c = claimAt(l.id); return charmOn() ? 'Uhraněný hrdina území nezabírá.' : c ? (c.by === pidx(p) ? 'Tohle území už je tvoje.' : `Území už zabral ${S.players[c.by].name}.`) : p.gold < px(CLAIM_COST) ? `Potřebuješ ${px(CLAIM_COST)} zlaťáky na žoldáky.` : null; },
    dieLabel: () => `${CLAIM_COST}Z žoldákům – 4–6 území zabráno, 1–3 neúspěch (zlato propadá)`,
    resolve: (p, l, o, r) => { const c = px(CLAIM_COST); p.gold -= c;
      if (r <= 3) return { log: `se pokusil zabrat území ${l.name}, ale žoldáci utekli (hod ${r}, −${c}Z)`, html: `🚩 Hod: <span class="dice">${r}</span> Žoldáci vzali peníze a zmizeli – <b>zabrání se nepovedlo</b>. (−${c} 🪙)` };
      S.claims = (S.claims || []).filter(x => S.round <= x.to); const cl = { loc: l.id, by: pidx(p), from: S.round, to: S.round + 1 }; S.claims.push(cl);
      const D = distances(l.id), hit = S.players.filter(q => q !== p && (D[q.loc] ?? 99) <= 1 && !inBed(q) && !q.finale).map(q => ({ q, r: claimStrike(q, cl) }));
      const hs = hit.map(({ q, r: x }) => `<br>• <b>${q.name}</b>: −${x.fee} 🪙 (tobě), ${x.hb} → ${x.hp} ❤️${x.to ? `, vystěhován${FEMALE.has(q.hero) ? 'a' : ''} do lokace ${BY_ID[x.to].name}` : ''}, příští kolo 1 pochod`).join('');
      return { log: `zabral území ${l.name} na kola ${S.round}–${S.round + 1} (hod ${r}, −${c}Z${hit.length ? `; vyhnal: ${hit.map(x => x.q.name).join(', ')}` : ''})`,
        html: `🚩 Hod: <span class="dice">${r}</span> <b>Tahle lokace má odteď nového pána!</b> ${l.name} je tvoje území na <b>2 kola</b> (−${c} 🪙).${hs || '<br>Nikdo cizí poblíž nebyl.'}<br><i>Toto kolo kdo cizí vstoupí sem nebo na sousední lokaci, dopadne stejně; příští kolo platí jen vstup přímo sem (zavřené akce, −${CLAIM_HURT2} ❤️).</i>` }; } },
  uhranuti: { name: 'Uhranutí', img: 'uhranuti', icon: '🌀', dice: true, story: 'Mág roztáhne prsty a z konečků mu vyrazí fialové nitky. Soupeř ještě stihne překvapeně zamrkat – a už tančí, jak mág píská.',
    text: `Kouzelnická akce (Inteligence ≥ ${CHARM_INT}, jen příroda, ${CHARM_COST}Z): hod 4–6 → ovládneš soupeře na této lokaci na ${CHARM_STEPS} pochody a ${CHARM_USES} akce; nové zisky jsou tvoje.`,
    classLock: p => stat(p, 'int') >= CHARM_INT ? null : `Uhranout umí jen postava s Inteligencí ${CHARM_INT} a víc (máš ${stat(p, 'int')}).`,
    options: (p, l) => charmTargets(p, l).map(({ q, i }) => ({ id: 'tgt:' + i, label: `🌀 ${q.name} (${q.hp} ❤️)` })),
    req: (p, l, o) => { if (charmOn()) return 'Uhranutí už probíhá.'; if (!o) return charmTargets(p, l).length ? 'Vyber soupeře, kterého uhraneš.' : 'Na této lokaci není soupeř, kterého bys uhranul.';
      const q = S.players[+String(o).slice(4)]; return !q || !charmTargets(p, l).some(x => x.q === q) ? 'Cíl musí stát na stejné lokaci.' : p.gold < px(CHARM_COST) ? `Potřebuješ ${px(CHARM_COST)} zlaťáky.` : null; },
    dieLabel: () => `${CHARM_COST}Z na kouzlo – 4–6 uhranutí, 1–3 nic`,
    resolve: (p, l, o, r) => { const c = px(CHARM_COST), ti = +String(o).slice(4), q = S.players[ti]; p.gold -= c;
      if (!q || r <= 3) return { log: `se pokusil uhranout ${q ? q.name : ''}, ale kouzlo se rozplynulo (hod ${r}, −${c}Z)`, html: `🌀 Hod: <span class="dice">${r}</span> Nitky se přetrhly – <b>uhranutí se nepovedlo</b>. (−${c} 🪙)` };
      S.charmGo = ti; return { log: `uhranul ${q.name} (hod ${r}, −${c}Z)`, html: `🌀 Hod: <span class="dice">${r}</span> <b>${q.name} je uhranut${FEMALE.has(q.hero) ? 'a' : 'ý'}!</b> (−${c} 🪙)` }; } },
  pomluvy: { name: 'Pomluvy', img: 'pomluvy', icon: '🗣️', dice: true, text: `Opij drbany a pomluv soupeře (Charisma ≥ ${RUMOR_CHA}, ${RUMOR_COST}Z): hod 4–6 → pomluva na 3 kola.`,
    classLock: p => stat(p, 'cha') < RUMOR_CHA ? `Pomlouvat umí jen postava s Charismou ${RUMOR_CHA} a víc (máš ${stat(p, 'cha')}).` : null,
    options: p => S.players.map((q, i) => ({ q, i })).filter(x => x.q !== p).map(({ q, i }) => ({ id: 'tgt:' + i, label: `🗣️ ${q.name}${rumorOn(q) ? ` (${RUMORS[q.rumor.k].ic} ještě ${rumorLeft(q)})` : ''}` })),
    req: (p, l, o) => !o ? 'Vyber protihráče, kterého pomluvíš.' : p.gold < px(RUMOR_COST) ? `Potřebuješ ${px(RUMOR_COST)} zlaťáky.` : null,
    dieLabel: () => `${RUMOR_COST}Z drbanům – 4–6 pomluva se uchytí, 1–3 nic`,
    resolve: (p, l, o, r) => { const c = px(RUMOR_COST), ti = +String(o).slice(4), q = S.players[ti]; p.gold -= c;
      if (!q || r <= 3) return { log: `pomlouval v krčmě ${q ? q.name : ''}, ale nikdo mu nevěřil (hod ${r}, −${c}Z)`, html: `🗣️ Hod: <span class="dice">${r}</span> Drbani se jen smáli – <b>pomluva se neuchytila</b>. (−${c} 🪙)` };
      S.evq = { k: 'rumor', pi: S.cur, loc: l.id, t: ti };
      return { log: `pomlouval v krčmě ${q.name} – drbani to žerou (hod ${r}, −${c}Z)`, html: `🗣️ Hod: <span class="dice">${r}</span> <b>Drbani to žerou!</b> Vyber, co se o hrdinovi ${q.name} bude povídat. (−${c} 🪙)` }; } },
  herna: { name: 'Herna', img: 'act_herna', icon: '🎲', /* v78 */ text: 'Vsaď 2Z: padne-li 5 nebo 6, vyhraješ 5Z.', dice: true,
    classLock: p => isMole(p) ? 'Ke kostkám Chadimpetra nepustí – posledně je očichal a snědl, protože voněly jako hrášek.' : null,
    req: p => p.gold < 2 ? 'Potřebuješ 2 zlaťáky na sázku.' : null,
    dieLabel: p => (isCheat(p) ? 'Sázka 2Z – potřebuješ 5 nebo 6 · 🃏 podvádíš: +1 k hodu' : 'Sázka 2Z – potřebuješ 5 nebo 6') + (diceMul() > 1 ? ' · 🍀 Šťastná kostka: výhra ×2' : ''),
    resolve: (p, l, o, r) => { if (isCheat(p)) return cheatDice(p, r); p.gold -= 2; if (r >= 5) { const W = 5 * diceMul(); p.gold += W; return { log: `vyhrál v herně (hod ${r}, +${W - 2}Z čistého${diceMul() > 1 ? ', Šťastná kostka ×2' : ''})`, html: `🎲 Hod: <span class="dice">${r}</span> Výhra! <b>+${W} zlaťáků</b> (sázka 2Z).${diceMul() > 1 ? LUCKY_TXT : ''}` }; }
      return { log: `prohrál v herně (hod ${r}, −2Z)`, html: `🎲 Hod: <span class="dice">${r}</span> Kostky tě nemají rády. <b>−2 zlaťáky</b>.` }; } },
  vestkyne: { name: 'Věštkyně', img: 'act_vestkyne', icon: '🔮', /* v78 */ text: 'Nahlédni na příští NPC kartu (1Z), nebo ji odlož pod balíček (2Z).',
    options: [{ id: 'look', label: 'Nahlédnout 1Z' }, { id: 'change', label: 'Změnit osud 2Z' }],
    req: (p, l, o) => !o ? 'Vyber: nahlédnout, nebo změnit osud.' : (p.gold < px(o === 'look' ? 1 : 2) ? `Potřebuješ ${px(o === 'look' ? 1 : 2)} zlaťáky.` : null),
    apply: (p, l, o) => { ensureDeck(); const top = NPC_BY_ID[S.npcDeck[S.npcDeck.length - 1]];
      if (o === 'look') { p.gold -= px(1); return { log: 'nahlédl u věštkyně do osudu (−1Z)', html: `🔮 V křišťálové kouli se zjevuje: <b>${top.name}</b>${top.title ? ' – ' + top.title : ''}${top.is_boss ? ' <b style="color:#a21">(BOSS!)</b>' : ''}.` }; }
      p.gold -= px(2); S.npcDeck.unshift(S.npcDeck.pop()); return { log: 'změnil u věštkyně osud (−2Z, vrchní NPC karta pod balíček)', html: `🔮 Věštkyně zamíchala osudem: <b>${top.name}</b> zmizel(a) až na dno balíčku.` }; } },
  cech: { name: 'Cech dobrodruhů', img: 'act_cech', icon: '📜', /* v78 */ text: 'Vezmi zakázku: doruč zásilku do jiného sídla (odměna při doručení 2Z a 2 zkušenosti).',
    req: p => (p.quests || []).length >= 3 ? 'Máš už 3 rozpracované úkoly.' : null,
    apply: (p, l) => { const q = makeQuest(p, ['city', 'village'], 'Doruč cechovní zásilku', 'Cech dobrodruhů', { g: 2, xp: 2, gp: 0 });
      return { log: `přijal cechovní zakázku: ${q.goal} → ${BY_ID[q.target].name}`, html: `📜 Cechmistr ti podává zapečetěný balík: <b>doruč ho do ${BY_ID[q.target].name}</b> (${q.dist} ${q.dist === 1 ? 'pochod' : q.dist < 5 ? 'pochody' : 'pochodů'}). Odměna při doručení: 3Z a 2 zkušenosti.` }; } },
  cerny_trh: { name: 'Černý trh', icon: '🗝️', text: 'Kradené oranžové (od levelu 3) a fialové (od levelu 6) předměty o 1Z levněji – ale −1 karma. Lze zde i prodávat předměty (Grupta prodává 2× dráž!). Nabídka se mění každé kolo.', cityOnly: true,
    options: (p, l) => [
      ...shopView(p, l.id + ':cerny_trh', SHOP_SLOTS.cerny_trh).map(id => itemOpt(id, shopPx(p, ITEM_BY_ID[id], BM_PRICE(ITEM_BY_ID[id])), p, '', BM_PRICE(ITEM_BY_ID[id]))),
      ...(S.charm ? [] : ownedBy(p)).map(id => { const it = ITEM_BY_ID[id], px = sellPrice(p, it, true); return { id: 'sell:' + id, label: `Prodat ${it.name} +${px}Z${GRUPTA_HEROES.has(p.hero) ? ' (🗝️ 2×)' : ''}`, cls: 't-' + it.tier }; })
    ],
    req: (p, l, o) => !o ? 'Vyber, co koupit nebo prodat.' : o.startsWith('sell:') ? (!ownedBy(p).includes(o.slice(5)) ? 'Předmět už nemáš.' : null) : (p.gold < shopPx(p, ITEM_BY_ID[o], BM_PRICE(ITEM_BY_ID[o])) ? `Potřebuješ ${shopPx(p, ITEM_BY_ID[o], BM_PRICE(ITEM_BY_ID[o]))} zlaťáků.` : null),
    apply: (p, l, o) => {
      if (o.startsWith('sell:')) { const id = o.slice(5), it = ITEM_BY_ID[id], v = sellPrice(p, it, true); removeItem(p, id); p.gold += v;
        return { log: `prodal na černém trhu „${it.name}“ (+${v}Z${GRUPTA_HEROES.has(p.hero) ? ', Grupta 2×' : ''})`, html: `🗝️ Na černém trhu jsi prodal <b>${it.name}</b> za <b>+${v} 🪙</b>${GRUPTA_HEROES.has(p.hero) ? ' <i>(Gruptův bonus 2×!)</i>' : ''}.` }; }
      const it = ITEM_BY_ID[o], c = shopPx(p, it, BM_PRICE(it)); p.gold -= c; p.karma -= 1; shopTake(l.id + ':cerny_trh', o); const r = giveItem(p, o);
      return { log: `koupil na černém trhu „${it.name}“ (−${c}Z, −1 karma)`, html: `🗝️ Pod pláštěm ti podají <b>${it.name}</b>${r === 'equipped' ? ' – hned ho máš na sobě' : r === 'full' ? ' – ' + FULL_TXT() : ' – do brašny'}. Nikdo se neptá, odkud je. <b>−1 karma</b>.<div class="loot">${itemCardHTML(it, p)}</div>` }; } },
  explore: { name: 'Prozkoumat', text: 'Prohledej místo: hod d6 + Specializace. Nízký hod = nezdar, vysoký = nález (výjimečně předmět).', explore: true, dice: true,
    dieLabel: p => `Hledání: d6${stat(p, 'spec') ? ' + Specializace ' + stat(p, 'spec') : ''}${hasStatus(p, 'fear') ? ' − 1 strach' : ''}`,
    resolve: null },
  ohniste: { name: 'Ohniště', icon: '🔥', text: 'Zmrzlej kraj: rozdělej oheň a ohřej se – +4 ❤️ (jen mimo města a vesnice).', // v38
    req: p => wheelNoFire(p.loc) ? '🎡 Ledový vichr: toto kolo v lese oheň nerozděláš.' : p.hp >= MAX_HP ? 'Máš plné životy.' : null,
    apply: p => { const b = p.hp; p.hp = Math.min(MAX_HP, p.hp + FZ_FIRE_HP); return { log: `rozdělal ohniště a ohřál se (+${p.hp - b} ❤️)`, html: `🔥 Praskající oheň rozehřeje zkřehlé prsty. Životy ${b} → <b>${p.hp}</b>.` }; } }
};
// v16 Chadimpetro – uhlí: každé kolo (na konci jeho tahu, cestou podzemím) +1 🪨 pytel uhlí do vlastního počítadla (nezabírá brašnu). Prodat ho smí jen on, na Tržišti za 4Z/pytel.
const MOLE_HEROES = new Set(['chadimpetro']);
const isMole = p => !!p && MOLE_HEROES.has(p.hero) && !isCloud(); // v64
const COAL_PRICE = 4;
function coalOpts(p) { const n = isMole(p) ? (p.coal || 0) : 0; if (!n) return [];
  const o = [{ id: 'coal:1', label: `Prodat 1 🪨 pytel uhlí +${COAL_PRICE}Z`, cls: 't-coal' }]; if (n > 1) o.push({ id: 'coal:all', label: `Prodat všechno uhlí (${n}× 🪨) +${n * COAL_PRICE}Z`, cls: 't-coal' }); return o; }
function sellCoal(p, o) { const n = o === 'coal:all' ? (p.coal || 0) : 1, v = n * COAL_PRICE; p.coal -= n; p.gold += v;
  return { log: `prodal na tržišti ${n}× pytel uhlí (+${v}Z)`, html: `🪨 Kupec si promne zčernalé ruce: <b>${n}× pytel uhlí</b> za <b>${v}</b> zlaťáků.${p.coal ? ` Zbývá ti ${p.coal} 🪨.` : ''}<br><i>„Já nejsem lakomej. Já jenom vím, co má skutečnou cenu.“</i>` }; }
// v25 Kája: Krtek byl přesílený – sběr uhlí snížen na polovinu: za kolo nakope půl pytle, celý pytel 🪨 tedy každé 2. kolo (p.coalHalf = rozkopaná půlka).
function collectCoal(p) { if (!isMole(p) || p.coalRound === S.round) return; p.coalRound = S.round;
  if (!p.coalHalf) { p.coalHalf = 1; addLog(`🪨 ${p.name} cestou podzemím nakopal půl pytle uhlí (celý pytel bude příští kolo; má ${p.coal || 0}).`); return; }
  p.coalHalf = 0; p.coal = (p.coal || 0) + 1;
  addLog(`🪨 ${p.name} dokopal pytel uhlí (má ${p.coal}).`); }
// v17 Everett – Podvodník u kostek: v herně vždy +1 k hodu (podvádí). Výhra = 6Z (místo běžné výplaty 5Z, sázka 2Z platí), ale dostane přes hubu: −2 ❤️ (nikdy pod 1 – rána pěstí nezabíjí). Prohra jako obvykle.
const CHEAT_HEROES = new Set(['everett']);
// v22 Rhina – Krádež na tržišti: 1 předmět zdarma jednou za 3 kola; vybírá z nabídky, kterou vidí (oranžové od L3, fialové od L6).
const THIEF_HEROES = new Set(['rhina']), STEAL_CD = 3;
const isThief = p => !!p && THIEF_HEROES.has(p.hero);
const stealReady = p => isThief(p) && (p.stealAt || 0) <= S.round;
function stealOpts(p, l) {
  if (!stealReady(p) || !l) return [];
  return shopView(p, l.id + ':trziste', SHOP_SLOTS.trziste).map(id => { const it = ITEM_BY_ID[id], w = canWear(p, it);
    return { id: 'steal:' + id, item: id, price: 0, label: `🤏 Ukrást: ${it.name}${w ? ' 🎒' : ''}`, cls: 't-' + it.tier + ' steal', title: `Krádež zdarma (další až za ${STEAL_CD} kola) – ${TIER[it.tier].n}${w ? ', nekompatibilní' : ''}` }; });
}
const stealBadge = p => !isThief(p) ? '' : stealReady(p) ? ' · <span class="pc-steal ready" title="Rhina může na Tržišti zdarma ukrást 1 předmět">🤏💰 Krádež připravena</span>' : ` · <span class="pc-steal" title="Další krádež na Tržišti">🤏 Krádež v kole ${p.stealAt}</span>`;
// v23 Šnekryt – Ulita (prohra v aréně / s bossem bez ztráty životů, první zranění od bosse −1) a Únava (každé 4. kolo bez jídla v krčmě −5 ❤️, nejméně na 1).
const SHELL_HEROES = new Set(['snekryt']), FATIGUE_EVERY = 4, FATIGUE_HP = 5;
const isShell = p => !!p && SHELL_HEROES.has(p.hero);
const fatigueAt = p => p.fatAt || FATIGUE_EVERY;
const fatigueLeft = p => fatigueAt(p) - S.round; // počet kol do únavy (1 = na začátku tahu v příštím kole)
function fatigueTick(p) { if (!isShell(p) || S.round < fatigueAt(p)) return null;
  const b = p.hp; p.hp = Math.max(1, p.hp - FATIGUE_HP); p.fatAt = S.round + FATIGUE_EVERY; p.fatigued = (p.fatigued || 0) + 1;
  return `😴 Únava: ${p.name} se 4 kola nenajedl – životy ${b} → ${p.hp}. Hurá do krčmy!`; }
function feedShell(p) { if (!isShell(p)) return ''; p.fatAt = S.round + FATIGUE_EVERY; return ` 🐌 Šnekryt se najedl – únava až v kole ${p.fatAt}.`; }
// v37 Zyrasha Ocásková – 🪨 Schovat se pod kámen (neúspěch v NPC úkolu: ztráta ❤️ se zruší, pak 2 kola pauza) a 🥚 Bratrovo vajíčko:
// vajíčko je buď „carry“ (na zádech od kola `since`) – do 4 kol ho musí zahrabat mimo město a vesnici – nebo „buried“ (zahrabané v lokaci `loc` od kola `at`) – po 4 kolech se pro něj musí vrátit.
// Počítadlo k = kol od poslední změny. Od k ≥ 4 (a dokud vajíčko nezahrabe / nevyhrabe) má Zyrasha −2 v útoku proti bossům i hráčům. Místo zahrabání vidí na mapě každý.
const isZyr = p => !!p && ZYR_HEROES.has(p.hero);
const stoneReady = p => isZyr(p) && (p.stoneAt || 0) <= S.round;
// v64: Zyrasha – mechanika s Bratrovým vajíčkem úplně zrušena ve všech módech
const eggOf = () => null, eggAge = () => 0, eggLate = () => false, eggPen = () => 0;
const eggCan = () => false, eggSpots = () => [], eggBadge = () => '';
function npcFailDmg(c, o, dice) { const boss = c.is_boss || o.boss; return (dice ? (boss ? 3 : 2) : (boss ? 2 : 1)) + (c.onfail_extra_dmg || 0); }
const stoneBadge = p => !isZyr(p) ? '' : stoneReady(p) ? ' · <span class="pc-stone ready" title="Neúspěch v NPC úkolu, který by ubral životy, může zrušit schováním pod kámen">🪨 Kámen připraven</span>' : ` · <span class="pc-stone" title="Schovat se pod kámen lze zas v kole ${p.stoneAt}">🪨 Kámen v kole ${p.stoneAt}</span>`;
const eventBadge = p => { const b = [];
  if (isJailed(p)) b.push('<span class="pc-ev bad" title="Zpytování svědomí: nevyzpovídal se – celé kolo v žaláři, tahy přeskočeny">⛓️ V žaláři</span>');
  if (isGrumpy(p)) b.push('<span class="pc-ev bad" title="Čas na dvoření: nestrávil noc v krčmě – toto kolo jen 1 pochod a 1 akce lokace">😤 Nevrlý</span>');
  if (mustConfess(p)) b.push('<span class="pc-ev warn" title="Zpytování svědomí: navštiv zpovědnici (akce Zpověď), jinak celé příští kolo v žaláři">⛪ Ke zpovědi!</span>');
  if (charmOn() && p === charmTgt()) b.push(`<span class="pc-ev bad" title="Uhranutí: hrdinu teď ovládá ${charmMage().name}">🌀 Uhranut${FEMALE.has(p.hero) ? 'a' : 'ý'} · ovládá ${charmMage().name}</span>`);
  if (p.claimSlow === S.round) b.push('<span class="pc-ev bad" title="Zabrat území: vystěhován ze zabraného území – toto kolo jen 1 pochod">🚩 Vystěhován · 1 pochod</span>');
  claimsNow().filter(c => c.by === pidx(p)).forEach(c => { const n = claimLeft(c); b.push(`<span class="pc-ev claim" title="Zabrané území: ${BY_ID[c.loc].name}">🚩 ${BY_ID[c.loc].name} · ${n} ${n === 1 ? 'kolo' : 'kola'}</span>`); });
  if (rumorOn(p)) { const R0 = RUMORS[p.rumor.k], n = rumorLeft(p); b.push(`<span class="pc-ev bad rumor" title="Pomluva: ${R0.n} – ${R0.t}">${R0.ic} ${R0.n} · ${n} ${n === 1 ? 'kolo' : 'kola'}</span>`); }
  if (lawsuitOn(p)) { const lw = p.lawsuit, sc = lw.scope === 'city' ? 'město' : 'město/ves'; b.push(`<span class="pc-ev bad lawsuit" title="Žaloba (Erazmino): po dobu 1 kola platí ${lw.fee} 🪙 při každém vstupu do ${lw.scope === 'city' ? 'města' : 'města nebo vesnice'}">⚖️ Žaloba −${lw.fee} 🪙 (${sc})</span>`); }
  if (inBed(p)) b.push(`<span class="pc-ev" title="Zalezli do peřin: toto kolo v krčmě v posteli – 2 NPC příběhy, pak plné životy; nikdo na něj nesmí útočit">🛏️ ${(evS().bed || []).includes(pidx(p)) ? 'Vyspalý' : 'V peřinách'}</span>`);
  if (kingOpen(p)) b.push(`<span class="pc-ev" title="Král má plné zuby: skonči tah v Telgarionu → +4 🪙, nebo +1 k hlavní vlastnosti">👑 ${p.loc === KING_LOC ? 'Telgarion ✔' : 'Tah skonči v Telgarionu'}</span>`);
  if (courtFor(p) && !isJailed(p)) b.push(`<span class="pc-ev warn" title="Čas na dvoření: skonči tah v lokaci s krčmou (plné ❤️ + lektvar), jinak příští kolo nevrlý">💞 ${hasKrcma(p.loc) ? 'V krčmě ✔' : 'Večer do krčmy!'}</span>`);
  if (isFlyer(p)) { const n = flyLeft(p); b.push(`<span class="pc-ev fly${n ? '' : ' good'}" title="Teleport: kamkoli na mapě zdarma, každé druhé kolo">${n ? '🪽 ' + flyLabel(p) : '🪽 Teleport připraven'}</span>`); }
  if (luckyFor(p)) b.push('<span class="pc-ev good" title="Štěstí přeje poraženým: +1 pochod a +1 akce lokace">🍀 Štěstí</span>');
  if (eventFx('mage_tower') && roleOf(p) === 'mage' && !(evS().tower || []).includes(pidx(p))) b.push(`<span class="pc-ev good" title="Čarodějná věž: projdi 2 přírodními lokacemi → +1 Inteligence natrvalo">🗼 ${((evS().nat || {})[pidx(p)] || []).length}/2</span>`);
  if (eventFx('mayor_msg') && (evS().msg || []).includes(pidx(p))) b.push('<span class="pc-ev good" title="Starostův vzkaz předán – na konci tahu 2 NPC navíc">📜 Vzkaz ✔</span>');
  b.push(...knightBadges(p));
  return b.length ? ' · ' + b.join(' ') : ''; };
const fatigueBadge = p => { if (!isShell(p)) return ''; const n = fatigueLeft(p);
  return ` · <span class="pc-fat${n <= 1 ? ' warn' : ''}" title="Únava: každé ${FATIGUE_EVERY}. kolo bez jídla v krčmě −${FATIGUE_HP} ❤️">🐌😴 Únava ${n <= 1 ? 'příští kolo!' : `za ${n} kola`}</span>`; };

// ---------- v70 SPECIÁLNÍ SCHOPNOSTI: THORNE (Otrávené šípy), HARGAN (Věrný vlk), GRUPTA (Přepad) ----------
const ARROW_HEROES = new Set(['thorne']), ARROW_BOSS_DMG = 5, ARROW_HERO_DMG = 2;
const WOLF_HEROES = new Set(['hargan']), WOLF_CD = 2;
const GRUPTA_HEROES = new Set(['grupta']), GRUPTA_HP = 2, GRUPTA_GOLD = 1, GRUPTA_KNIFE_BOSS = 4, GRUPTA_KNIFE_PVP = 2;

function poisonArrowTargets(p) {
  if (!p || !ARROW_HEROES.has(p.hero) || !S || S.arrowUsed || S.combat || S.pending || S.evq || S.over) return [];
  const adj = [...(ADJ[p.loc] || [])];
  const out = [];
  adj.forEach(locId => {
    const loc = BY_ID[locId]; if (!loc) return;
    const b = bossAt(locId);
    if (b) {
      const st = bossState(b.id);
      if (st && !st.dead && st.hp > 0) {
        out.push({ kind: 'boss', id: b.id, loc: locId, locName: loc.name, name: b.name, hp: st.hp, maxHp: b.hp, img: b.token || b.image || '' });
      }
    }
    if (!isFrozen()) {
      (S.players || []).forEach((q, qi) => {
        if (q === p || q.loc !== locId || q.hp <= 0) return;
        if (isCloud() && clTeamOf(q) === clTeamOf(p)) return;
        const qh = heroById(q.hero);
        out.push({ kind: 'player', id: qi, loc: locId, locName: loc.name, name: q.name + ' (' + qh.name + ')', hp: q.hp, maxHp: MAX_HP, img: ASSETS[qh.img] || '' });
      });
    }
  });
  return out;
}

function usePoisonArrow(kind, id) {
  if (finaleBlock()) return false;
  const p = cur();
  const targets = poisonArrowTargets(p);
  const t = targets.find(x => x.kind === kind && String(x.id) === String(id));
  if (!t) { toast('🏹 Žádný platný cíl na sousední lokaci.'); return false; }
  const m = $('arrow-modal'); if (m) m.remove();
  S.arrowUsed = true;
  if (kind === 'boss') {
    const st = bossState(t.id), b = BOSS_BY_ID[t.id];
    const hp0 = st.hp;
    st.hp = Math.max(1, st.hp - ARROW_BOSS_DMG);
    const dmg = hp0 - st.hp;
    addLog(`🏹 ${p.name} (Otrávené šípy) zasáhl na sousední lokaci ${t.locName} bosse ${b.name}: −${dmg} ❤️ (${hp0} → ${st.hp}/${b.hp}).`, true);
    toast(`🏹 Otrávený šíp zasáhl ${b.name}: −${dmg} ❤️!`);
  } else {
    const q = S.players[Number(t.id)];
    const hp0 = q.hp;
    q.hp = Math.max(1, q.hp - ARROW_HERO_DMG);
    const dmg = hp0 - q.hp;
    addLog(`🏹 ${p.name} (Otrávené šípy) zasáhl na sousední lokaci ${t.locName} hráče ${q.name}: −${dmg} ❤️ (${hp0} → ${q.hp}/${MAX_HP}).`, true);
    toast(`🏹 Otrávený šíp zasáhl ${q.name}: −${dmg} ❤️!`);
  }
  renderAll(); save();
  if (panelLoc) renderPanel();
  return true;
}

function openArrowModal() {
  const p = cur(); const targets = poisonArrowTargets(p);
  const old = $('arrow-modal'); if (old) old.remove();
  if (!targets.length) { toast(S.arrowUsed ? '🏹 Otrávený šíp už byl v tomto tahu použit.' : '🏹 Na sousedních lokacích není žádný boss ani protihráč.'); return; }
  const m = el('div', 'mount-modal'); m.id = 'arrow-modal';
  m.innerHTML = `<div class="mount-sheet"><div class="mount-h">🏹 Otrávené šípy – vyber cíl</div>
    <div class="fin-sub">1× za tah zasáhneš protivníka na sousední lokaci ještě před přesunem (boss −${ARROW_BOSS_DMG} ❤️, hráč −${ARROW_HERO_DMG} ❤️; nestojí pochod ani akci lokace).</div>
    <div class="v70-target-list" id="arrow-list"></div>
    <div class="mount-act"><button class="btn btn-dark" id="arrow-cancel">Zavřít</button></div></div>`;
  document.body.appendChild(m);
  const list = $('arrow-list');
  targets.forEach(t => {
    const b = el('button', 'v70-target-row');
    b.dataset.kind = t.kind; b.dataset.tid = String(t.id);
    b.innerHTML = `${t.img ? `<img src="${t.img}" alt="">` : ''}<div><b>${t.kind === 'boss' ? '👹 ' : '⚔️ '}${t.name}</b><br><small>📍 ${t.locName} · ❤️ ${t.hp}/${t.maxHp} → −${t.kind === 'boss' ? ARROW_BOSS_DMG : ARROW_HERO_DMG} ❤️</small></div>`;
    b.onclick = () => usePoisonArrow(t.kind, t.id);
    list.appendChild(b);
  });
  $('arrow-cancel').onclick = () => m.remove();
}

const wolfPower = p => Math.max(1, stat(p, 'boj') - fightBoj(p) - 1);
const wolfReady = p => !!p && WOLF_HEROES.has(p.hero) && !!S && !isCloud() && (p.wolfAt || 1) <= S.round && !S.wolfUsed && !S.combat && !S.pending && !S.evq && !S.over;
const wolfTargets = p => (!p || !WOLF_HEROES.has(p.hero) || isCloud()) ? [] : activeBosses().filter(b => !b.chaOnly);
const wolfBadge = p => {
  if (!p || !WOLF_HEROES.has(p.hero) || isCloud()) return '';
  if (p.wolfLoc && BY_ID[p.wolfLoc]) {
    return ` · <span class="pc-wolf cd" title="Věrný vlk teď samostatně bojuje na lokaci ${BY_ID[p.wolfLoc].name}; další kolo se automaticky vrátí k Harganovi.">🐺 Vlk: ${BY_ID[p.wolfLoc].name}</span>`;
  }
  const rd = (p.wolfAt || 1) <= S.round && !S.wolfUsed;
  return ` · <span class="pc-wolf${rd ? '' : ' cd'}" title="Věrný vlk: každé 2. kolo bojuje samostatně proti bossovi (Boj ${wolfPower(p)}, Hargan neztrácí ❤️ ani akci lokace)">🐺 ${rd ? 'Vlk připraven' : 'Vlk v kole ' + (p.wolfAt || (S.round + WOLF_CD))}</span>`;
};

function sendHarganWolf(bossId) {
  if (finaleBlock()) return false;
  const p = cur();
  if (!wolfReady(p)) { toast('🐺 Věrný vlk teď není připraven.'); return false; }
  const b0 = wolfTargets(p).find(x => x.id === bossId);
  if (!b0) { toast('🐺 Neplatný boss pro vyslání vlka.'); return false; }
  const m = $('wolf-modal'); if (m) m.remove();
  let b = b0;
  const st = bossState(b.id), town = isSettlement(BY_ID[st.loc] || BY_ID[p.loc]);
  const hand = drawCards(p, 4), cards = hand.slice(0, 3);
  if (orcFx('pakt_temnoty') && sideOf(p) !== 'evil') {
    const ml = a => a.map(x => Math.round(x * 4 / 3));
    b = Object.assign({}, b, { atk: ml(b.atk), deff: ml(b.deff), rows: b.rows ? Object.fromEntries(Object.entries(b.rows).map(([k, r]) => [k, { deff: ml(r.deff), atk: ml(r.atk) }])) : b.rows });
  }
  const F = GSCombat.newFight({ hero: heroCtx(p, b, { wolf: true }), boss: b, sh: st.sh, hp: st.hp, cards, town });
  F.extra = hand[3] || null;
  p.wolfAt = S.round + WOLF_CD;
  p.wolfLoc = st.loc;
  p.wolfBoss = b.id;
  p.wolfFrom = p.loc;
  p.wolfRound = S.round;
  S.wolfUsed = true;
  S.wolfTurn = true;
  S.combat = { type: 'boss', boss: b.id, F, lines: [], hp0: p.hp, wolf: true, ownerHp0: p.hp };
  addLog(`🐺 ${p.name} vyslal Věrného vlka (Boj ${F.hero.atk}) samostatně na lokaci ${BY_ID[st.loc].name} proti bossovi ${b.name} – vlk se přesouvá sám, Hargan neztrácí životy ani akci lokace a může vyhodnotit 2 jiné lokace.`, true);
  renderAll(); save(); openCombat();
  return true;
}

function openWolfModal() {
  const p = cur(); const old = $('wolf-modal'); if (old) old.remove();
  if (!wolfReady(p)) { toast(`🐺 Věrný vlk odpočívá – znovu připraven v kole ${p.wolfAt || (S.round + WOLF_CD)}.`); return; }
  const targets = wolfTargets(p);
  if (!targets.length) { toast('🐺 Na mapě teď není žádný vhodný boss.'); return; }
  const m = el('div', 'mount-modal'); m.id = 'wolf-modal';
  m.innerHTML = `<div class="mount-sheet"><div class="mount-h">🐺 Věrný vlk – vyber bosse</div>
    <div class="v70-wolf-hdr"><img src="${ASSETS.hargan_wolf}" alt="Věrný vlk"><div><b>Krvavý Dráp (Věrný vlk)</b><br><small>Bojová síla: <b>${wolfPower(p)}</b> (o 1 nižší než Harganův Boj ${stat(p, 'boj')}) · Obrana: <b>${Math.max(1, stat(p, 'obr'))}</b><br>Bojuje samostatně (Hargan neztrácí ❤️ ani akci lokace; cooldown 2 kola).</small></div></div>
    <div class="v70-target-list" id="wolf-list"></div>
    <div class="mount-act"><button class="btn btn-dark" id="wolf-cancel">Zavřít</button></div></div>`;
  document.body.appendChild(m);
  const list = $('wolf-list');
  targets.forEach(b => {
    const st = bossState(b.id), loc = BY_ID[st.loc];
    const btn = el('button', 'v70-target-row');
    btn.dataset.boss = b.id;
    btn.innerHTML = `<img src="${b.token || b.image}" alt=""><div><b>👹 ${b.name}</b> <small>(${TIER_NAME[b.tier]})</small><br><small>📍 ${loc ? loc.name : '?'} · 🛡️ ${st.sh}/${b.sh} · ❤️ ${st.hp}/${b.hp}</small></div>`;
    btn.onclick = () => sendHarganWolf(b.id);
    list.appendChild(btn);
  });
  $('wolf-cancel').onclick = () => m.remove();
}

function gruptaVisit(p, locId) {
  if (!p || !GRUPTA_HEROES.has(p.hero) || isFrozen()) return '';
  const foes = (S.players || []).filter(q => q !== p && q.loc === locId && (!isCloud() || clTeamOf(q) !== clTeamOf(p)));
  if (!foes.length) return '';
  const msgs = [];
  foes.forEach(q => {
    const hp0 = q.hp;
    q.hp = Math.max(1, q.hp - GRUPTA_HP);
    const dmg = hp0 - q.hp;
    const stolen = Math.min(GRUPTA_GOLD, q.gold || 0);
    if (stolen) { q.gold -= stolen; p.gold += stolen; }
    addLog(`🩸 ${p.name} (Čepel Krvavého měsíce) přepadl na lokaci ${BY_ID[locId].name} hráče ${q.name}: −${dmg} ❤️${stolen ? ', ukradl 1 🪙' : ' (bez zlata)'}!`, true);
    msgs.push(`🩸 <b>Grupta přepadl ${q.name}:</b> −${dmg} ❤️${stolen ? ' a ukradl 1 🪙' : ''}.`);
  });
  return msgs.join('<br>');
}


// ---------- v82 SPECIÁLNÍ SCHOPNOSTI: HOUBÍK (Výtrusný oblak), ELARA (Svůdný pohled), JOSEPHO (Probuzení stromovce), PIDDLEWICK (Kompromitující skica), IGIORIO (Zapomenuté kouzlo), ZARA (Rituál plodnosti) ----------
// Kája (pt1384u): schopnosti podle simulace vyváženosti. Krag'thar, Goro, Conrad a Finn & Bruine zůstávají záměrně bez schopnosti.
const HAB = {
  houbik:     { ic: '🍄', name: 'Výtrusný oblak',      cd: 2, cost: true },
  elara:      { ic: '💋', name: 'Svůdný pohled',       cd: 3 },
  josepho:    { ic: '🌳', name: 'Probuzení stromovce', cd: 3 },
  piddlewick: { ic: '📸', name: 'Kompromitující skica', cd: 3 },
  igiorio:    { ic: '🔮', name: 'Zapomenuté kouzlo',    cd: 3 },
  zara:       { ic: '🌊', name: 'Rituál plodnosti',     cd: 3 },
};
const HAB_HOUBIK_HERO = 2, HAB_HOUBIK_BOSS = 3, HAB_HOUBIK_HEAL = 1;
const HAB_ELARA_STEAL = 3, HAB_ELARA_ADMIRERS = 2;
const HAB_JOSEPHO_HEAL = 3, HAB_JOSEPHO_BOSS = 3;
const HAB_PIDDLE_GOLD = 4;
const HAB_IGI_BOSS = 5, HAB_IGI_GOLD = 3, HAB_IGI_BACKFIRE = 2;
const HAB_ZARA_HEAL = 3, HAB_ZARA_GOLD = 2;
const habOf = p => (p && HAB[p.hero]) || null;
const habNear = (p, loc) => loc === p.loc || [...(ADJ[p.loc] || [])].includes(loc);
const habFoes = p => S.players.filter(q => q !== p && !inBed(q) && !(isCloud() && clTeamOf(q) === clTeamOf(p)));
const habBosses = p => activeBosses().filter(b => !b.isCreature && habNear(p, bossLoc(b)) && bossState(b.id).hp > 1);
function habReady(p) { const a = habOf(p); return !!a && (p.habR == null || S.round >= p.habR + a.cd); }
function habGp(p) { const g0 = p.gp || 0; if (g0 < WIN_GP - 1) addGp(p, 1); return (p.gp || 0) > g0; } // jako prototyp: +1 GB, ale schopnost sama nespustí Finální výzvu
function habElaraTarget(p) { return habFoes(p).filter(q => q.loc === p.loc && q.gold >= HAB_ELARA_STEAL).sort((a, b) => b.gold - a.gold)[0] || null; }
function habPiddleTarget(p) { return habFoes(p).filter(q => habNear(p, q.loc) && q.gold >= 1).sort((a, b) => b.gold - a.gold)[0] || null; }
function habWhy(p) { // null = lze použít, jinak důvod
  const a = habOf(p); if (!a) return 'Tento hrdina tuhle schopnost nemá.';
  if (!S || S.over) return 'Hra skončila.';
  if (p !== cur()) return 'Schopnost můžeš použít jen ve svém tahu.';
  if (isCloud()) return 'V Oblačném městě se tahle schopnost nepoužívá.';
  if (isFrozen()) return 'Ve Zmrzlém kraji jste jeden tým – tahle schopnost se tu nepoužívá.';
  if (S.finalePending) return '🏁 Ve Finální výzvě se schopnosti nepoužívají.';
  if (inBed(p)) return '🛏️ Ležíš v peřinách – toto kolo schopnost nepoužiješ.';
  if (S.combat || S.pending || S.evq || S.npc) return 'Nejdřív dokonči rozehranou akci.';
  if (!habReady(p)) return `${a.ic} ${a.name}: použito v ${p.habR}. kole – znovu až v ${p.habR + a.cd}. kole.`;
  if (a.cost && !S.canUse) return `${a.ic} ${a.name} stojí 1 akci lokace – tady ji teď nemáš.`;
  switch (p.hero) {
    case 'houbik': {
      const t = habFoes(p).filter(q => habNear(p, q.loc)), bs = habBosses(p);
      if (!t.length && !bs.length) return '🍄 V dosahu (tvá a sousední lokace) není žádný hrdina ani boss, kterého by výtrusy zasáhly.';
      return null; }
    case 'elara': if (!isSettlement(BY_ID[p.loc])) return '💋 Svůdný pohled funguje jen ve městě nebo vesnici.'; return null;
    case 'piddlewick': if (!habPiddleTarget(p)) return '📸 V dosahu (tvá a sousední lokace) není žádný hrdina se zlatem, kterého by šlo vydírat.'; return null;
  }
  return null;
}
function habHitBoss(b, dmg) { const st = bossState(b.id), h0 = st.hp; st.hp = Math.max(1, st.hp - dmg); return { d: h0 - st.hp, hp: st.hp }; }
function useHeroAbility(roll) {
  if (finaleBlock()) return false;
  const p = cur(), a = habOf(p), why = habWhy(p);
  if (why) { toast(why); return false; }
  const R = S.round, parts = [];
  let toastMsg = '';
  const heal = n => { const b = p.hp; p.hp = Math.min(MAX_HP, p.hp + n); return p.hp - b; };
  switch (p.hero) {
    case 'houbik': {
      habFoes(p).filter(q => habNear(p, q.loc)).forEach(q => { const b = q.hp; q.hp = Math.max(1, q.hp - HAB_HOUBIK_HERO); parts.push(`${q.name}${q.loc === p.loc ? '' : ' (' + BY_ID[q.loc].name + ')'} −${b - q.hp} ❤️`); });
      habBosses(p).forEach(b => { const r = habHitBoss(b, HAB_HOUBIK_BOSS); parts.push(`boss ${b.name} −${r.d} ❤️ (${r.hp}/${b.hp})`); });
      const h = heal(HAB_HOUBIK_HEAL); parts.push(`${p.name} +${h} ❤️`);
      spendUse('hab');
      toastMsg = `🍄 Výtrusný oblak! ${parts.join(', ')}`;
      break; }
    case 'elara': {
      const t = habElaraTarget(p);
      if (t) { t.gold -= HAB_ELARA_STEAL; p.gold += HAB_ELARA_STEAL; parts.push(`vymámila z ${t.name} ${HAB_ELARA_STEAL} 🪙 („Jen půjčka, drahoušku.“)`); }
      else { p.gold += HAB_ELARA_ADMIRERS; parts.push(`poblíž nikdo s ${HAB_ELARA_STEAL} 🪙 – obdivovatelé jí dali ${HAB_ELARA_ADMIRERS} 🪙`); }
      if (habGp(p)) parts.push('+1 GB');
      toastMsg = `💋 Svůdný pohled: ${parts.join(', ')}`;
      break; }
    case 'josepho': {
      const h = heal(HAB_JOSEPHO_HEAL); parts.push(`+${h} ❤️`);
      const b = habBosses(p)[0];
      if (b) { const r = habHitBoss(b, HAB_JOSEPHO_BOSS); parts.push(`stromovec praštil bosse ${b.name}: −${r.d} ❤️ (${r.hp}/${b.hp})`); }
      else { parts.push(habGp(p) ? 'žádný boss poblíž – stromovec aspoň zatleskal: +1 GB' : 'žádný boss poblíž'); }
      toastMsg = `🌳 Probuzení stromovce: ${parts.join(', ')}`;
      break; }
    case 'piddlewick': {
      const t = habPiddleTarget(p), g = Math.min(HAB_PIDDLE_GOLD, t.gold);
      t.gold -= g; p.gold += g; parts.push(`vydírá ${t.name}${t.loc === p.loc ? '' : ' (' + BY_ID[t.loc].name + ')'}: +${g} 🪙 („Zaplať, nebo to uvidí celá vesnice!“)`);
      if (habGp(p)) parts.push('+1 GB');
      toastMsg = `📸 Kompromitující skica: ${parts.join(', ')}`;
      break; }
    case 'igiorio': {
      const v = (typeof roll === 'number' && roll >= 1 && roll <= 6) ? roll : nextRoll(); // hod kostkou: 1–4 kouzlo vyjde (2/3), 5–6 selže (1/3)
      p.habRoll = v;
      if (v <= 4) {
        const b = habBosses(p)[0];
        if (b) { const r = habHitBoss(b, HAB_IGI_BOSS); parts.push(`kouzlo vyšlo (hod ${v}) a zasáhlo bosse ${b.name}: −${r.d} ❤️ (${r.hp}/${b.hp})`); }
        else { p.gold += HAB_IGI_GOLD; parts.push(`kouzlo vyšlo (hod ${v}), ale boss poblíž není – z klobouku vypadly ${HAB_IGI_GOLD} 🪙`); if (habGp(p)) parts.push('+1 GB'); }
      } else { const b = p.hp; p.hp = Math.max(1, p.hp - HAB_IGI_BACKFIRE); parts.push(`kouzlo se zvrtlo (hod ${v})! Igioriovi začaly hořet trenýrky se srdíčky: −${b - p.hp} ❤️`); }
      toastMsg = `🔮 Zapomenuté kouzlo: ${parts.join(', ')}`;
      break; }
    case 'zara': {
      const h = heal(HAB_ZARA_HEAL); p.gold += HAB_ZARA_GOLD; parts.push(`+${h} ❤️, +${HAB_ZARA_GOLD} 🪙 (rituál plodnosti přinesl úrodu… a pár mincí)`);
      toastMsg = `🌊 Rituál plodnosti: ${parts.join(', ')}`;
      break; }
  }
  p.habR = R;
  const msg = `${a.ic} ${p.name} (${a.name}): ${parts.join('; ')}. Další použití až v ${R + a.cd}. kole.`;
  addLog(msg, true); lastResult = `<div class="ev-free hab-res">${msg}</div>`;
  renderAll(); save();
  if (panelLoc) { openPanel(panelLoc); lastResult = `<div class="ev-free hab-res">${msg}</div>`; renderPanel(); }
  toast(toastMsg);
  return true;
}
const HAB_DESC = {
  houbik: '1× za 2 kola vypustí výtrusný oblak: všichni ostatní hrdinové na jeho a sousedních lokacích −2 ❤️ (nejméně na 1), boss v dosahu −3 ❤️ (nejméně na 1), sám +1 ❤️. Stojí 1 akci lokace.',
  elara: '1× za 3 kola ve městě nebo vesnici vymámí 3 🪙 z nejbohatšího hrdiny na stejné lokaci (musí mít aspoň 3 🪙); když tam nikdo takový není, dají jí obdivovatelé 2 🪙. Navíc +1 GB.',
  josepho: '1× za 3 kola probudí stromovce: sám se vyléčí o 3 ❤️ a stromovec praští bosse v dosahu (jeho a sousední lokace) za 3 ❤️; když boss poblíž není, +1 GB.',
  piddlewick: '1× za 3 kola vydírá nejbohatšího hrdinu na své nebo sousední lokaci a vezme mu až 4 🪙. Navíc +1 GB.',
  igiorio: '1× za 3 kola zkusí zapomenuté kouzlo a hodí kostkou: 1–4 kouzlo vyjde – boss v dosahu −5 ❤️, bez bosse +3 🪙 a +1 GB; 5–6 se kouzlo zvrtne a sám ztratí 2 ❤️ (nejméně na 1).',
  zara: '1× za 3 kola provede rituál plodnosti: +3 ❤️ a +2 🪙.',
};
function habRenderButtons(p) { // HUD tlačítko
  let hb = $('btn-hab');
  const show = !!habOf(p) && !p.ai;
  if (show && !hb) { hb = el('button', 'btn btn-v70 btn-sm'); hb.id = 'btn-hab'; hb.onclick = () => useHeroAbility(); $('btn-stay').before(hb); }
  if (!hb) return;
  hb.classList.toggle('hidden', !show);
  if (!show) return;
  const a = habOf(p), why = habWhy(p);
  hb.textContent = !habReady(p) ? `${a.ic} ${a.name} (k. ${p.habR + a.cd})` : `${a.ic} ${a.name}`;
  hb.disabled = !!why || !myTurnNet();
  hb.title = why || `${a.name}: ${HAB_DESC[p.hero]}`;
}
function habPanelButton(loc, p, stEl) { // tlačítko v panelu vlastní lokace
  if (!habOf(p) || loc.id !== p.loc || !myTurnNet() || p.ai) return;
  const a = habOf(p), why = habWhy(p);
  const b = el('button', 'btn btn-v70 btn-sm' + (why ? ' off' : ''), `${a.ic} ${a.name}${a.cost ? ' (1 akce lokace)' : ''}${!habReady(p) ? ' – znovu v kole ' + (p.habR + a.cd) : ''}`);
  b.id = 'btn-hab-panel'; b.style.marginTop = '6px'; b.disabled = !!why; b.title = why || HAB_DESC[p.hero];
  b.onclick = ev => { ev.stopPropagation(); useHeroAbility(); };
  stEl.appendChild(b);
}
function aiHeroAbility(p) { // AI používá nové schopnosti (podle prototypu simulace)
  if (!habOf(p) || habWhy(p)) return false;
  if (p.hero === 'igiorio' && p.hp <= 3 && !habBosses(p).length) return false; // zraněný neriskuje výbuch do obličeje jen kvůli pár mincím
  useHeroAbility();
  aiLog(`${p.name} použil schopnost ${HAB[p.hero].name}.`);
  return true;
}

// ---------- v77 SPECIÁLNÍ SCHOPNOST: ERAZMINO PERGAMENIN (Žaloba) ----------
const LAWSUIT_HEROES = new Set(['erazmino']);
const lawsuitOn = p => !!p && !!p.lawsuit && !!S && S.round <= p.lawsuit.until;
const lawsuitReady = p => !!p && LAWSUIT_HEROES.has(p.hero) && !!S && (p.lawsuitRound || 0) < S.round && !S.combat && !S.pending && !S.evq && !S.over;
function lawsuitRuleFor(q) {
  const side = heroById(q.hero).side;
  if (side === 'evil') return { fee: 2, scope: 'city', scopeTxt: 'města' };
  return { fee: 3, scope: 'settlement', scopeTxt: 'města nebo vesnice' };
}
function lawsuitTargets(p) {
  if (!lawsuitReady(p)) return [];
  const out = [];
  (S.players || []).forEach((q, qi) => {
    if (q === p || q.loc !== p.loc || q.hp <= 0) return;
    if (isCloud() && clTeamOf(q) === clTeamOf(p)) return;
    if ((q.karma || 0) >= 0) return;
    const qh = heroById(q.hero), r = lawsuitRuleFor(q);
    out.push({ id: qi, name: q.name + ' (' + qh.name + ')', playerName: q.name, side: qh.side, karma: q.karma || 0, fee: r.fee, scope: r.scope, scopeTxt: r.scopeTxt, gold: q.gold || 0, img: ASSETS[qh.img] || '' });
  });
  return out;
}
function useLawsuit(targetId) {
  if (finaleBlock()) return false;
  const p = cur();
  const targets = lawsuitTargets(p);
  const t = targets.find(x => String(x.id) === String(targetId));
  if (!t) { toast('⚖️ Žádný platný cíl k zažalování (musí být na stejné lokaci se zápornou karmou, 1× za kolo).'); return false; }
  const m = $('lawsuit-modal'); if (m) m.remove();
  const qi = Number(t.id), pi = pidx(p), q = S.players[qi];
  const until = qi > pi ? S.round : S.round + 1;
  p.lawsuitRound = S.round;
  q.lawsuit = { fee: t.fee, scope: t.scope, until, by: pi, round: S.round };
  addLog(`⚖️ ${p.name} (Žaloba) zažaloval hráče ${q.name} (karma ${t.karma}) na lokaci ${BY_ID[p.loc].name}! Po dobu 1 kola platí ${t.fee} 🪙 při každém vstupu do ${t.scopeTxt}.`, true);
  toast(`⚖️ Žaloba podána na ${q.name}: −${t.fee} 🪙 při vstupu do ${t.scopeTxt} (1 kolo)!`);
  renderAll(); save();
  if (panelLoc) renderPanel();
  return true;
}
function openLawsuitModal() {
  const p = cur(); const targets = lawsuitTargets(p);
  const old = $('lawsuit-modal'); if (old) old.remove();
  if (!targets.length) {
    toast((p.lawsuitRound || 0) >= S.round ? '⚖️ Žalobu už Erazmino v tomto kole použil.' : '⚖️ Na tvé lokaci není žádný hráč se zápornou karmou.');
    return;
  }
  const m = el('div', 'mount-modal'); m.id = 'lawsuit-modal';
  m.innerHTML = `<div class="mount-sheet"><div class="mount-h">⚖️ Žaloba – vyber cíl</div>
    <div class="fin-sub">1× za kolo můžeš zažalovat hráče na stejné lokaci, který má zápornou karmu. Kladný/neutrální platí 1 kolo <b>3 🪙</b> při vstupu do města či vesnice, záporný <b>2 🪙</b> při vstupu do města.</div>
    <div class="v70-target-list" id="lawsuit-list"></div>
    <div class="mount-act"><button class="btn btn-dark" id="lawsuit-cancel">Zavřít</button></div></div>`;
  document.body.appendChild(m);
  const list = $('lawsuit-list');
  targets.forEach(t => {
    const b = el('button', 'v70-target-row');
    b.dataset.tid = String(t.id);
    b.innerHTML = `${t.img ? `<img src="${t.img}" alt="">` : ''}<div><b>⚖️ ${t.name}</b><br><small>☯️ Karma ${t.karma} · 🪙 ${t.gold} · Sankce: <b>−${t.fee} 🪙</b> při vstupu do ${t.scopeTxt} (1 kolo)</small></div>`;
    b.onclick = () => useLawsuit(t.id);
    list.appendChild(b);
  });
  $('lawsuit-cancel').onclick = () => m.remove();
}
function lawsuitVisit(p, loc) {
  if (!p || !loc || !lawsuitOn(p)) return '';
  const lw = p.lawsuit;
  const hit = lw.scope === 'city' ? loc.type === 'city' : isSettlement(loc);
  if (!hit) return '';
  const fee = lw.fee, paid = Math.min(p.gold || 0, fee);
  p.gold = Math.max(0, (p.gold || 0) - fee);
  const kindTxt = loc.type === 'city' ? 'města' : 'vesnice';
  addLog(`⚖️ Žaloba (Erazmino): ${p.name} vstoupil do ${kindTxt} ${loc.name} a zaplatil sankci ${paid} 🪙${paid < fee ? ` (z ${fee} 🪙 – víc neměl)` : ''} (zbývá ${p.gold} 🪙).`, true);
  return `⚖️ <b>Sankce ze žaloby:</b> vstup do ${kindTxt} ${loc.name} stál <b>−${paid} 🪙</b>${paid < fee ? ` (z ${fee} 🪙)` : ''} (zbývá ${p.gold} 🪙).`;
}

const isCheat = p => !!p && CHEAT_HEROES.has(p.hero);
const CHEAT_WIN = 6, CHEAT_PUNCH = 2;
// ADDITIONS 23: Šťastná kostka – toto kolo je každá výhra v herně dvojnásobná
const diceMul = () => { const f = eventFx('lucky_dice'); return f ? (f.x || 2) : 1; };
const LUCKY_TXT = ' <span class="ev-lucky">🍀 Šťastná kostka: výhra ×2!</span>';
function cheatDice(p, r) { const t = Math.min(6, r) + 1; p.gold -= 2; const W = CHEAT_WIN * diceMul();
  if (t >= 5) { p.gold += W; const o = p.hp; p.hp = Math.max(1, p.hp - CHEAT_PUNCH);
    return { log: `vyhrál v herně podváděním (hod ${r}+1, +${W}Z${diceMul() > 1 ? ', Šťastná kostka ×2' : ''}) a dostal přes hubu (−${o - p.hp} ❤️)`, html: `🎲 Hod: <span class="dice">${r}</span> + 1 🃏 (kostka z rukávu) = <b>${t}</b> Výhra! <b>+${W} zlaťáků</b>${diceMul() > 1 ? LUCKY_TXT : ''}.<br>👊 …a pak si toho ostatní hráči všimli. <b>Dostal jsi přes hubu: −${o - p.hp} ❤️</b> (životy ${o} → ${p.hp}).<br><i>„Tohle je útok na šlechtu! Matka se o tom dozví!“</i>` }; }
  return { log: `prohrál v herně i s podváděním (hod ${r}+1, −2Z)`, html: `🎲 Hod: <span class="dice">${r}</span> + 1 🃏 = <b>${t}</b> Ani kostka z rukávu nepomohla. <b>−2 zlaťáky</b>.<br><i>„To je spiknutí. Ty kostky mě nenávidí.“</i>` }; }
const VILLAGE_POOL = ['krcma', 'prace', 'trziste', 'zpoved', 'alchymista', 'kovarna', 'lecitel', 'svatyne', 'herna', 'cech'];
// ---------- v64 KASÁRNA (jen Klasika) – 30 žoldáků pro diplomaty a charismatického Olgricha ----------
const KASARNA_COST = 8;
const MERC_RACES = [
  { id: 'skret', n: 'Skřeti', ic: '👺' },
  { id: 'tauren', n: 'Taureni', ic: '🐂' },
  { id: 'pulcik', n: 'Půlčíci', ic: '🗡️' },
  { id: 'elf', n: 'Elfové', ic: '🧝' },
  { id: 'trpaslik', n: 'Trpaslíci', ic: '🧔' }
];
const MERCENARIES = [
  { id: 'skret_01', race: 'skret', name: 'Krvavý Grishnak', type: 'combat', img: 'assets/kasarna/skret_01.webp', desc: 'Bojový žoldák s mečem' },
  { id: 'skret_02', race: 'skret', name: 'Jedooký Snaga', type: 'combat', img: 'assets/kasarna/skret_02.webp', desc: 'Bojový lučištník' },
  { id: 'skret_03', race: 'skret', name: 'Řetězový Bolg', type: 'combat', img: 'assets/kasarna/skret_03.webp', desc: 'Bojový žoldák s řemdihem' },
  { id: 'skret_04', race: 'skret', name: 'Šaman Zog-Kull', type: 'magic', img: 'assets/kasarna/skret_04.webp', desc: 'Kouzelný šaman s lebkou' },
  { id: 'skret_05', race: 'skret', name: 'Stínový Vrag', type: 'combat', img: 'assets/kasarna/skret_05.webp', desc: 'Bojový žoldák se dvěma dýkami' },
  { id: 'skret_06', race: 'skret', name: 'Kopiník Urgok', type: 'combat', img: 'assets/kasarna/skret_06.webp', desc: 'Bojový žoldák s kopím a štítem' },
  { id: 'tauren_01', race: 'tauren', name: 'Hromový Baine', type: 'combat', img: 'assets/kasarna/tauren_01.webp', desc: 'Bojový tauren se sekerou' },
  { id: 'tauren_02', race: 'tauren', name: 'Druid Zelený Roh', type: 'magic', img: 'assets/kasarna/tauren_02.webp', desc: 'Kouzelný druid s přírodní holí' },
  { id: 'tauren_03', race: 'tauren', name: 'Kladivář Torak', type: 'combat', img: 'assets/kasarna/tauren_03.webp', desc: 'Bojový tauren s kladivem' },
  { id: 'tauren_04', race: 'tauren', name: 'Mág Modrý Hrom', type: 'magic', img: 'assets/kasarna/tauren_04.webp', desc: 'Kouzelný modrý mág s holí' },
  { id: 'tauren_05', race: 'tauren', name: 'Střelec Karga', type: 'combat', img: 'assets/kasarna/tauren_05.webp', desc: 'Bojový tauren s lukem' },
  { id: 'tauren_06', race: 'tauren', name: 'Paladin Zlatý Štít', type: 'combat', img: 'assets/kasarna/tauren_06.webp', desc: 'Bojový paladin se štítem' },
  { id: 'pulcik_01', race: 'pulcik', name: 'Rychlý Pipin', type: 'combat', img: 'assets/kasarna/pulcik_01.webp', desc: 'Bojový půlčík s dýkou' },
  { id: 'pulcik_02', race: 'pulcik', name: 'Zrzka Berta', type: 'combat', img: 'assets/kasarna/pulcik_02.webp', desc: 'Bojová půlčice s kuší' },
  { id: 'pulcik_03', race: 'pulcik', name: 'Sekerník Bodo', type: 'combat', img: 'assets/kasarna/pulcik_03.webp', desc: 'Bojový půlčík se sekerou' },
  { id: 'pulcik_04', race: 'pulcik', name: 'Kladivářka Tilda', type: 'combat', img: 'assets/kasarna/pulcik_04.webp', desc: 'Bojová půlčice s kladívkem' },
  { id: 'pulcik_05', race: 'pulcik', name: 'Drtič Barnabáš', type: 'combat', img: 'assets/kasarna/pulcik_05.webp', desc: 'Bojový půlčík s palcátem' },
  { id: 'pulcik_06', race: 'pulcik', name: 'Dýkařka Mína', type: 'combat', img: 'assets/kasarna/pulcik_06.webp', desc: 'Bojová půlčice s dýkou' },
  { id: 'elf_01', race: 'elf', name: 'Kopiník Thalor', type: 'combat', img: 'assets/kasarna/elf_01.webp', desc: 'Bojový elfí paladin s kopím' },
  { id: 'elf_02', race: 'elf', name: 'Hraničář Lyraen', type: 'combat', img: 'assets/kasarna/elf_02.webp', desc: 'Bojový elfí hraničář s lukem' },
  { id: 'elf_03', race: 'elf', name: 'Kněz Solarius', type: 'magic', img: 'assets/kasarna/elf_03.webp', desc: 'Kouzelný kněz se sluneční holí' },
  { id: 'elf_04', race: 'elf', name: 'Vlčí lovec Fenril', type: 'combat', img: 'assets/kasarna/elf_04.webp', desc: 'Bojový lovec ve vlčí kůži' },
  { id: 'elf_05', race: 'elf', name: 'Čarodějka Nyxara', type: 'magic', img: 'assets/kasarna/elf_05.webp', desc: 'Kouzelná elfí čarodějka' },
  { id: 'elf_06', race: 'elf', name: 'Arcimág Aelindor', type: 'magic', img: 'assets/kasarna/elf_06.webp', desc: 'Kouzelný elfí mág s holí' },
  { id: 'trpaslik_01', race: 'trpaslik', name: 'Sekerník Thorin', type: 'combat', img: 'assets/kasarna/trpaslik_01.webp', desc: 'Bojový trpaslík se sekerou' },
  { id: 'trpaslik_02', race: 'trpaslik', name: 'Alchymista Brumbál', type: 'alchemist', img: 'assets/kasarna/trpaslik_02.webp', desc: 'Speciální alchymista: každé kolo +2 🪙 a +5 ❤️' },
  { id: 'trpaslik_03', race: 'trpaslik', name: 'Kladivář Dvalin', type: 'combat', img: 'assets/kasarna/trpaslik_03.webp', desc: 'Bojový trpaslík s kladivem' },
  { id: 'trpaslik_04', race: 'trpaslik', name: 'Runový kněz Runar', type: 'magic', img: 'assets/kasarna/trpaslik_04.webp', desc: 'Kouzelný trpasličí kněz s holí' },
  { id: 'trpaslik_05', race: 'trpaslik', name: 'Kušník Borin', type: 'combat', img: 'assets/kasarna/trpaslik_05.webp', desc: 'Bojový trpaslík s lukem' },
  { id: 'trpaslik_06', race: 'trpaslik', name: 'Korbelník Gloin', type: 'combat', img: 'assets/kasarna/trpaslik_06.webp', desc: 'Bojový trpaslík s korbelem' }
];
const MERC_BY_ID = Object.fromEntries(MERCENARIES.map(m => [m.id, m]));
const MERC_TYPE_LBL = { combat: '⚔️ Bojový', magic: '🔮 Kouzelný', alchemist: '🧪 Alchymista (+2 🪙, +5 ❤️/kolo)' };
const mercOf = p => (p && p.merc && !isCloud() && !isFrozen()) ? (MERC_BY_ID[p.merc] || null) : null;
function canHireMerc(p) {
  if (!p || isCloud() || isFrozen()) return false;
  if (roleOf(p) === 'diplomat') return true;
  if (roleOf(p) === 'vampire') return !p.creature && stat(p, 'cha') > stat(p, 'int'); // v73 výlučnost
  return false;
}
function kasarnaLock(p) {
  if (isCloud() || isFrozen()) return 'Kasárna platí jen pro klasickou hru.';
  if (roleOf(p) === 'diplomat') return null;
  if (roleOf(p) === 'vampire' && p.creature) return 'Upír Olgrich už má svázanou magickou bytost – může mít buď žoldáka, nebo bytost, ne obojí.';
  if (roleOf(p) === 'vampire') return stat(p, 'cha') > stat(p, 'int') ? null : 'Upír Olgrich může najmout žoldáka jen tehdy, když má Charismu vyšší než Inteligenci.';
  return 'Kasárna je jen pro diplomaty a charismatického upíra Olgricha.';
}
function mercBadge(p) {
  const m = mercOf(p); if (!m) return '';
  const st = m.type === 'alchemist' ? '+2 🪙, +5 ❤️/kolo' : 'Boj/Magie & Obrana = ' + stat(p, 'cha');
  return ' · <span class="pc-merc" title="Najatý žoldák: ' + m.name + ' (' + MERC_TYPE_LBL[m.type] + ') · ' + st + '"><img class="merc-mini" src="' + m.img + '" alt="">' + m.name + '</span>';
}
function mercTurnIncome(p) {
  const m = mercOf(p); if (!m || m.type !== 'alchemist') return;
  p.gold += 2; const b = p.hp; p.hp = Math.min(MAX_HP, p.hp + 5);
  addLog('🧪 ' + p.name + ' – ' + m.name + ': +2 🪙' + (p.hp > b ? ', vyléčil ❤️ ' + b + ' → ' + p.hp : '') + '.');
}
function openKasarnaModal() {
  const p = cur();
  let m = $('kasarna-modal'); if (m) m.remove();
  m = el('div', 'kasarna-modal'); m.id = 'kasarna-modal';
  let curRace = 'skret', pickId = null;
  const cha = stat(p, 'cha'), curM = mercOf(p);
  m.innerHTML = '<div class="kasarna-sheet">' +
    '<div class="kasarna-head"><img class="kasarna-banner" src="' + ASSETS.kasarna + '" alt="Kasárna">' +
    '<div class="kasarna-intro"><div class="kasarna-title">🏰 KASÁRNA – Najmout žoldáka (' + KASARNA_COST + ' 🪙)</div>' +
    '<div class="kasarna-sub">Najmi si jednoho žoldáka, který s tebou půjde po celou dobu hry. <b>Bojoví a kouzelní</b> žoldáci za tebe bojují s bossy (bojovými i inteligenčními) silou tvojí Charismy (<b>' + cha + '</b> útok i obrana). <b>Trpaslík alchymista</b> ti každé kolo přidá <b>+2 🪙</b> a vyléčí <b>+5 ❤️</b>.' + (curM ? '<br><span class="kasarna-cur">Aktuální žoldák: <b>' + curM.name + '</b> (nový ho nahradí).</span>' : '') + '</div></div></div>' +
    '<div class="kasarna-tabs">' + MERC_RACES.map(r => '<button class="btn btn-dark btn-sm ktab' + (r.id === curRace ? ' on' : '') + '" data-race="' + r.id + '">' + r.ic + ' ' + r.n + ' (6)</button>').join('') + '</div>' +
    '<div class="kasarna-grid" id="kasarna-grid"></div>' +
    '<div class="kasarna-act"><button class="btn btn-dark" id="kasarna-cancel">Zrušit</button><button class="btn btn-gold" id="kasarna-ok" disabled>Vyber žoldáka (−' + KASARNA_COST + ' 🪙)</button></div></div>';
  document.body.appendChild(m);
  const drawGrid = () => {
    const g = $('kasarna-grid'); g.innerHTML = '';
    MERCENARIES.filter(x => x.race === curRace).forEach(x => {
      const card = el('button', 'merc-card' + (pickId === x.id ? ' sel' : '') + (x.type === 'alchemist' ? ' alch' : ''));
      card.dataset.merc = x.id;
      const statLine = x.type === 'alchemist' ? '🧪 +2 🪙 & +5 ❤️ každé kolo' : (x.type === 'magic' ? '🔮 Magie ' : '⚔️ Boj ') + cha + ' · 🛡️ Obrana ' + cha;
      card.innerHTML = '<img src="' + x.img + '" alt="' + x.name + '"><div class="merc-n">' + x.name + '</div><div class="merc-t">' + MERC_TYPE_LBL[x.type] + '</div><div class="merc-s">' + statLine + '</div>';
      card.onclick = () => { pickId = x.id; drawGrid(); const ok = $('kasarna-ok'); ok.disabled = false; ok.textContent = 'Najmout: ' + x.name + ' (−' + KASARNA_COST + ' 🪙)'; };
      g.appendChild(card);
    });
  };
  m.querySelectorAll('.ktab').forEach(b => b.onclick = () => { curRace = b.dataset.race; m.querySelectorAll('.ktab').forEach(x => x.classList.toggle('on', x === b)); drawGrid(); });
  $('kasarna-cancel').onclick = () => { m.remove(); };
  $('kasarna-ok').onclick = () => { if (!pickId) return; m.remove(); panelLoc = cur().loc; selAbility = 'kasarna'; selOpt = pickId; confirmAbility(); };
  drawGrid();
}
ABILITIES.kasarna = { name: 'Kasárna', img: 'kasarna', mercPick: true, cityOnly: true,
  text: 'Najmout žoldáka za 8Z (jen pro diplomaty a Olgricha s vyšší Charismou než Inteligencí). Bojoví a kouzelní žoldáci bojují za hrdinu s bossy silou jeho Charismy; trpaslík alchymista dává každé kolo +2 🪙 a +5 ❤️.',
  classLock: p => kasarnaLock(p),
  req: (p, l, o) => p.gold < KASARNA_COST ? 'Potřebuješ ' + KASARNA_COST + ' zlaťáků.' : (o && !MERC_BY_ID[o] ? 'Neznámý žoldák.' : null),
  apply: (p, l, o) => {
    const m = MERC_BY_ID[o] || MERCENARIES[0]; p.gold -= KASARNA_COST; p.merc = m.id;
    const st = m.type === 'alchemist' ? 'každé kolo +2 🪙 a +5 ❤️' : 'bojuje s bossy za tebe (útok i obrana = tvoje Charisma ' + stat(p, 'cha') + ')';
    return { log: 'najal v Kasárně žoldáka „' + m.name + '“ (−' + KASARNA_COST + 'Z)',
      html: '<div class="merc-hired"><img src="' + m.img + '" alt="' + m.name + '"><div>🏰 Najal jsi žoldáka <b>' + m.name + '</b> (' + MERC_TYPE_LBL[m.type] + ') za <b>' + KASARNA_COST + ' 🪙</b>.<br><small>' + st + '.</small></div></div>' };
  }
};
const CITY_SPECIAL = ['mount', 'zbrojmistr', 'spolecensky', 'arena', 'knihovna', 'mucirna', 'cech', 'cerny_trh', 'vestkyne', 'kasarna'];
const CITY_ALL = Object.keys(ABILITIES).filter(k => k !== 'explore' && k !== 'zabrat' && k !== 'uhranuti' && k !== 'ohniste' && k !== 'egg' && !ABILITIES[k].eventOnly); // zabrat je na každé lokaci zvlášť (abilitiesOf); v44: Ohniště jen v Zmrzlém kraji (divočina), vajíčko jen pro Zyrashu (abilitiesOf)
const CITY_FIXED = { telgarion: ['mount', 'kasarna'], lunohvezd: ['knihovna'], rudohrad: ['kovarna'], stribrny_hradec: ['trziste'],
  vetrny_dvur: ['spolecensky'], kamenity_prusmyk: ['zbrojmistr'], zelezny_brod: ['kovarna'], cernovod: ['mucirna'] };
const N_CITY = [5, 6], N_VILLAGE = [4, 5]; // v5: města +2, vesnice +1

function rollAbilities() {
  const res = {};
  PLACES.forEach(p => {
    if (!isSettlement(p)) return;
    const [lo, hi] = p.type === 'city' ? N_CITY : N_VILLAGE, n = lo + rnd(hi - lo + 1);
    let list;
    if (p.type === 'city') {
      list = (CITY_FIXED[p.id] || []).slice();
      const want = 3 + rnd(2); // 3–4 městské "speciality"
      shuffle(CITY_SPECIAL).forEach(a => { if (list.length < want && !list.includes(a)) list.push(a); });
      shuffle(CITY_ALL).forEach(a => { if (list.length < n && !list.includes(a)) list.push(a); });
    } else {
      list = shuffle(VILLAGE_POOL).slice(0, n);
    }
    res[p.id] = list.slice(0, n);
  });
  return res;
}

// ---------- KOSTKA (znovupoužitelná komponenta) ----------
// Obsidiánová „krystalová“ kostka (izometrická kostka s osekanými rohy), zlaté runové oko. Hod spouští hráč klepnutím.
const DIE_PIPS = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]],
  5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.27, .2], [.27, .5], [.27, .8], [.73, .2], [.73, .5], [.73, .8]] };
const DIE_RUNES = ['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᛉ', 'ᛟ'];
let dieUid = 0;
function dieSVG(v, side1, side2) {
  const u = ++dieUid;
  const pips = DIE_PIPS[v].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${v === 1 ? .13 : .085}"/>`).join('');
  return `<svg viewBox="0 0 100 104" aria-hidden="true"><defs>
  <linearGradient id="dt${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4458"/><stop offset=".45" stop-color="#17141f"/><stop offset="1" stop-color="#05040a"/></linearGradient>
  <linearGradient id="dl${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1d1a26"/><stop offset="1" stop-color="#040306"/></linearGradient>
  <linearGradient id="dr${u}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2537"/><stop offset="1" stop-color="#08070c"/></linearGradient>
  <radialGradient id="dp${u}"><stop offset="0" stop-color="#fff6c2"/><stop offset=".55" stop-color="#ffcf4a"/><stop offset="1" stop-color="#b9781a"/></radialGradient>
  <filter id="dg${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  <polygon points="44,4 56,4 88,22 94,32 94,72 88,82 56,100 44,100 12,82 6,72 6,32 12,22" fill="#000" stroke="#c9a24a" stroke-width="1.6"/>
  <polygon points="50,7 87,28 50,49 13,28" fill="url(#dt${u})"/>
  <polygon points="10,32 48,53 48,96 10,74" fill="url(#dl${u})"/>
  <polygon points="52,53 90,32 90,74 52,96" fill="url(#dr${u})"/>
  <path d="M50,7 L87,28 L50,49 L13,28Z M10,32 L48,53 L48,96 M52,96 L52,53 L90,32" fill="none" stroke="#d9b25a" stroke-width=".9" opacity=".75"/>
  <path d="M22,26 L50,10 M78,26 L60,15 M16,40 L16,66 M84,40 L84,66" stroke="#ffffff" stroke-width=".6" opacity=".18"/>
  <g transform="matrix(37,21,-37,21,50,7)" fill="url(#dp${u})" filter="url(#dg${u})">${pips}</g>
  <g transform="matrix(38,21,0,43,10,32)"><text x=".5" y=".66" font-size=".55" text-anchor="middle" fill="#d9b25a" opacity=".55" font-family="serif">${side1}</text></g>
  <g transform="matrix(38,-21,0,43,52,53)"><text x=".5" y=".66" font-size=".55" text-anchor="middle" fill="#d9b25a" opacity=".55" font-family="serif">${side2}</text></g>
  </svg>`;
}
let FORCE_ROLLS = []; // testovací háček: GS.force([…])
const nextRoll = () => FORCE_ROLLS.length ? FORCE_ROLLS.shift() : 1 + rnd(6);
// opts: { label, id, onRoll(v), size }
function makeDie(opts) {
  const w = el('div', 'gdie-wrap'); if (opts.wrapId) w.id = opts.wrapId;
  const b = el('button', 'gdie', dieSVG(6, 'ᚱ', 'ᛟ')); b.type = 'button'; if (opts.id) b.id = opts.id;
  b.setAttribute('aria-label', 'Hodit kostkou'); b.title = 'Klepni a hoď kostkou';
  const cap = el('div', 'gdie-cap', opts.label || 'Klepni na kostku a hoď!');
  w.appendChild(b); w.appendChild(cap);
  b.onclick = () => {
    if (b.disabled) return; b.disabled = true;
    if (NET.role === 'guest' && netHostLive() && !netAsyncLocal()) { // online host: hodí hostitel, výsledek přijde se stavem hry (bez hostitele hází hráč sám)
      opts.onRoll(0); w.classList.add('rolling'); cap.textContent = 'Kostka se kutálí… (hází hostitel)'; if (window.Juice) Juice.play('dice'); let k = 0;
      const tt = setInterval(() => { if (!b.isConnected || ++k > 40) { clearInterval(tt); return; } b.innerHTML = dieSVG(1 + rnd(6), pick(DIE_RUNES), pick(DIE_RUNES)); }, 90); return; }
    const v = nextRoll(); w.classList.add('rolling'); cap.textContent = 'Kostka se kutálí…'; if (window.Juice) Juice.play('dice');
    let n = 0;
    const t = setInterval(() => {
      b.innerHTML = dieSVG(1 + rnd(6), pick(DIE_RUNES), pick(DIE_RUNES));
      if (++n >= 11) {
        clearInterval(t); b.innerHTML = dieSVG(v, pick(DIE_RUNES), pick(DIE_RUNES));
        w.classList.remove('rolling'); w.classList.add('landed'); cap.innerHTML = `Padlo <b>${v}</b>`;
        setTimeout(() => opts.onRoll(v), 280);
      }
    }, 90);
  };
  return w;
}

// ---------- PŘEDMĚTY ----------
const ITEMS = window.GS_ITEMS || [];
const ITEM_BY_ID = Object.fromEntries(ITEMS.map(i => [i.id, i]));
// v11 ceny a viditelnost v obchodech: žluté 3Z vždy, oranžové 10Z od levelu 3, fialové 20Z od levelu 6.
const PRICE = { basic: 3, mid: 10, epic: 20 }, TIER_LV = { basic: 1, mid: 3, epic: 6 };
ITEMS.forEach(i => { i.price = PRICE[i.tier] || i.price; });
const tierVisible = (p, t) => (p.level || 1) >= TIER_LV[t];
const TIER = { basic: { n: 'Základní', c: 'yellow', bonus: '+1 hlavní vlastnost' }, mid: { n: 'Střední', c: 'orange', bonus: '+1 hlavní vlastnost, +1 Specializace' }, epic: { n: 'Epický', c: 'purple', bonus: '+2 hlavní vlastnost' } };
// v8: místa výbavy (nasazeno) + místa v brašně. Typ předmětu smí být nasazen jen jednou; ruce řeší pravidla zbraní.
// v36 KMSU-23: 3 místa výbavy, bonusy všech nasazených předmětů se sčítají naplno (dřív strop +2).
const SLOT_NAME = { head: 'Hlava', body: 'Tělo', hands: 'Ruce', feet: 'Nohy', jewel: 'Šperk', trinket: 'Talisman', main: 'Zbraň / hlavní ruka', off: 'Druhá ruka' };
const SLOT_IC = { head: '🪖', body: '🥋', hands: '🧤', feet: '🥾', jewel: '💍', trinket: '💀', main: '🗡️', off: '🛡️' };
const ROLE_PL = { tank: 'Tankové', assassin: 'Assassini', hunter: 'Lovci', diplomat: 'Diplomaté', mage: 'Kouzelníci', vampire: 'Olgrich', fighter: 'Chadimpetro', hybrid: 'Finn & Bruine', demigod: 'Anchelus' };
const EQUIP_MAX = 3, BAG_MAX = 4;
const equipMaxOf = p => { const base = (p && (roleOf(p) === 'tank' || roleOf(p) === 'fighter')) ? 3 : 4; return (p && !isCloud() && p.creature === 'vodni_elemental') ? base * 2 : base; }; // v64 + v67 Vodní Elementál
const PAWN = { basic: 3, mid: 5, epic: 10 }; // výkupní cena (zastavárna)
const TRADE_MULT = 2; // mezi hráči nejvýš 2× cena z karty
// Typ = co nejde nosit dvakrát (dvoje boty, dva pásy, dva prsteny…)
const TYPE_BY_KIND = { 'pás': 'belt', 'plášť': 'cloak', 'nárameníky': 'shoulders', 'rukavice': 'gloves', 'náramky': 'bracers', 'náramek': 'bracers', 'prsten': 'ring', 'amulet': 'neck', 'náhrdelník': 'neck', 'náušnice': 'earring', 'štít': 'shield', 'kniha': 'book', 'fetiš': 'fetish' };
const TYPE_NAME = { head: 'pokrývka hlavy', chest: 'zbroj / šaty', belt: 'pás', cloak: 'plášť', shoulders: 'nárameníky', gloves: 'rukavice', bracers: 'náramky', feet: 'boty', ring: 'prsten', neck: 'amulet / náhrdelník', earring: 'náušnice', talisman: 'talisman', shield: 'štít', book: 'kniha', fetish: 'fetiš', weapon: 'zbraň' };
function itemType(it) { if (it.slot === 'main') return 'weapon'; if (TYPE_BY_KIND[it.kind]) return TYPE_BY_KIND[it.kind]; return it.slot === 'body' ? 'chest' : it.slot === 'trinket' ? 'talisman' : it.slot; }
const handsOf = it => it.slot === 'main' ? (it.hands === 2 ? 2 : 1) : it.slot === 'off' ? 1 : 0;
// v13 Olgrich: předmět dá bonus k Inteligenci (magický) nebo Charismě (diplomatický)
function vampKey(p, it) { if (it && (it.stat === 'cha' || it.stat === 'int')) return it.stat; if (it && it.classes.includes('diplomat') && !it.classes.includes('mage')) return 'cha'; if (it && it.classes.includes('mage')) return 'int'; return baseStat(p, 'int') > baseStat(p, 'cha') ? 'int' : 'cha'; }
// v16 Chadimpetro (bojovník): tankový předmět → Obrana, assassinský/lovecký → Boj, smíšený → jeho útočná vlastnost
function fighterKey(p, it) { if (it && (it.stat === 'boj' || it.stat === 'obr')) return it.stat; const c = it ? it.classes : []; const t = c.includes('tank'), a = c.includes('assassin') || c.includes('hunter');
  return t && !a ? 'obr' : a && !t ? 'boj' : combatKey(p); }
const DUAL_MAGE = new Set(['rubio']);
function demiKey(p, it) { if (it && (it.stat === 'boj' || it.stat === 'int')) return it.stat; const c = it ? it.classes : []; const m = c.includes('mage'), w = ['assassin', 'hunter', 'tank'].some(x => c.includes(x));
  return m && !w ? 'int' : w && !m ? 'boj' : (baseStat(p, 'int') > baseStat(p, 'boj') ? 'int' : 'boj'); } // v27 Anchelus: magický předmět → Inteligence, bojový → Boj
function mainKeyFor(p, it) { const r = roleOf(p); if (r === 'fighter') return fighterKey(p, it); if (r === 'demigod') return demiKey(p, it); if (DUAL_MAGE.has(p.hero) && it && it.classes.includes('mage') && !it.classes.includes('tank')) return it.stat === 'obr' ? 'obr' : 'int'; return r === 'tank' ? 'obr' : (r === 'assassin' || r === 'hunter') ? 'boj' : r === 'diplomat' ? 'cha' : r === 'mage' ? 'int' : r === 'vampire' ? vampKey(p, it) : (it && it.stat === 'cha' ? 'cha' : it && it.stat === 'int' ? 'int' : combatKey(p)); }
function equipped(p) { return (Array.isArray(p.equip) ? p.equip : []).map(id => ITEM_BY_ID[id]).filter(Boolean); }
function itemBonus(p) {
  const r = { boj: 0, obr: 0, int: 0, cha: 0, spec: 0, raw: 0, capped: false };
  equipped(p).forEach(it => { const v = it.tier === 'epic' ? 2 : 1, k = mainKeyFor(p, it); r.raw += v; r[k] += v; if (it.tier === 'mid') r.spec++; });
  return r;
}
function itemBonusLabel(ib) {
  const parts = ['boj', 'obr', 'int', 'cha'].filter(k => ib[k]).map(k => `${STAT_NAME[k]} +${ib[k]}`);
  if (ib.spec) parts.push(`Specializace +${ib.spec}`);
  return parts.length ? parts.join(' · ') : 'žádný';
}
const invCapTxt = p => `${p ? equipMaxOf(p) : '3–4'} nasazené + ${BAG_MAX} v brašně`;
function canWear(p, it) {
  const r = roleOf(p); if (it.classes.includes(r)) return null;
  if (r === 'fighter' && ['tank', 'assassin', 'hunter'].some(c => it.classes.includes(c))) return null; // v16 Chadimpetro nosí bojové předměty (tank, assassin, lovec) vč. štítů
  if ((r === 'hybrid' || r === 'vampire') && (it.classes.includes('diplomat') || it.classes.includes('mage'))) return null; // v13: Olgrich nosí magické i diplomatické // v11: Finn nosí i diplomatické a magické předměty
  if (DUAL_MAGE.has(p.hero) && it.classes.includes('mage')) return null; // v27 Rubio – Dvojí mistrovství: tankové i kouzelnické předměty
  if (r === 'demigod' && ['mage', 'assassin', 'hunter'].some(c => it.classes.includes(c))) return null; // v27 Anchelus nosí magické i bojové (assassin, lovec) předměty
  if (r === 'tank' && it.ranged) return 'Tankové nesmí používat luky ani kuše.';
  return `Tento předmět mohou nosit jen: ${it.classes.map(c => ROLE_PL[c]).join(', ')}.`;
}
// Platí sada nasazených předmětů? Vrací důvod, nebo null.
function loadoutProblem(ids, p) {
  const its = ids.map(i => ITEM_BY_ID[i]), cap = p ? equipMaxOf(p) : EQUIP_MAX;
  if (its.length > cap) return `Nasadit lze nejvýš ${cap} předmětů.`;
  const seen = {};
  for (const it of its) { const t = itemType(it); if (t === 'weapon') continue; if (seen[t]) return `Nemůžeš mít nasazené dva předměty stejného typu (${TYPE_NAME[t] || t}): ${seen[t].name} a ${it.name}.`; seen[t] = it; }
  const two = its.filter(it => it.slot === 'main' && it.hands === 2), sh = its.find(it => it.shield);
  if (two.length > 1) return 'Dvě obouruční zbraně najednou držet nejde.';
  if (two.length && sh) return 'Se štítem lze držet jen jednoruční zbraň.';
  if (its.reduce((a, it) => a + handsOf(it), 0) > 2) return two.length ? `${two[0].name} je obouruční – zabírá obě ruce.` : 'Máš jen dvě ruce (zbraň + štít/kniha, nebo dvě jednoruční zbraně).';
  return null;
}
function equipConflict(p, it, without) { return loadoutProblem([...p.equip.filter(x => x !== it.id && x !== without), it.id], p); }
function ownerOf(id) { for (const p of S.players) { if (p.bag.includes(id)) return { p, where: 'bag' }; if (p.equip.includes(id)) return { p, where: 'equip' }; } return null; }
const ownedBy = p => [...p.equip, ...p.bag];
function freeItems(tiers) {
  const taken = new Set(); S.players.forEach(p => ownedBy(p).forEach(i => taken.add(i)));
  Object.entries(S.shops || {}).forEach(([k, l]) => { if (!S.shopRound || S.shopRound[k] == null || S.shopRound[k] === S.round) (l || []).forEach(i => taken.add(i)); }); // staré nabídky (minulé kolo) už neblokují
  return ITEMS.filter(i => !taken.has(i.id) && (!tiers || tiers.includes(i.tier)));
}
function removeItem(p, id) { p.bag = p.bag.filter(x => x !== id); p.equip = p.equip.filter(x => x !== id); }
// Z brašny na tělo; swap = který nasazený předmět jde výměnou do brašny.
function equipItem(p, id, swap) {
  const it = ITEM_BY_ID[id]; if (!p.bag.includes(id)) return 'Předmět není v tvé brašně.';
  const why = canWear(p, it) || equipConflict(p, it, swap); if (why) return why;
  p.bag = p.bag.filter(x => x !== id);
  if (swap) { p.equip = p.equip.filter(x => x !== swap); p.bag.push(swap); }
  p.equip.push(id); return null;
}
// Které nasazené předměty by šlo vyměnit, aby se tenhle dal nasadit
const swapOptions = (p, it) => canWear(p, it) ? [] : p.equip.filter(x => !equipConflict(p, it, x));
function unequipItem(p, id) {
  if (!p.equip.includes(id)) return 'Předmět nemáš nasazený.';
  if (p.bag.length >= BAG_MAX) return `Brašna je plná (${BAG_MAX}/${BAG_MAX}) – nejdřív něco prodej nebo zahoď, nebo použij výměnu.`;
  p.equip = p.equip.filter(x => x !== id); p.bag.push(id); return null;
}
const hasRoom = (p, id) => p.bag.length < BAG_MAX || (p.equip.length < equipMaxOf(p) && !canWear(p, ITEM_BY_ID[id]) && !equipConflict(p, ITEM_BY_ID[id]));
// Nový předmět: když ho hrdina může nosit a je volné místo, rovnou si ho nasadí; jinak do brašny; když je všechno plné → volba (prodat/zahodit/vyměnit).
function giveItem(p, id) {
  if (S && S.charm && p === S.players[S.charm.tgt]) { p = S.players[S.charm.mage]; S.charm.items.push(id); } // v32 Uhranutí: nový předmět patří mágovi
  const it = ITEM_BY_ID[id];
  if (!canWear(p, it) && p.equip.length < equipMaxOf(p) && !equipConflict(p, it)) { p.equip.push(id); return 'equipped'; }
  if (p.bag.length < BAG_MAX) { p.bag.push(id); return canWear(p, it) ? 'bag-incompatible' : 'bag'; }
  S.overflow = { pi: S.players.indexOf(p), id }; setTimeout(() => renderOverflow(), 0); return 'full';
}
const FULL_TXT = () => `všechno je plné (${invCapTxt()}) – vyber, co s ním`;
function overflowDone(msg) { S.overflow = null; addLog(msg); $('item-modal').classList.add('hidden'); renderAll(); save(); }
function overflowSell() { const o = S.overflow; if (!o) return; const p = S.players[o.pi], it = ITEM_BY_ID[o.id], px = sellPrice(p, it); p.gold += px; overflowDone(`${p.name} prodal „${it.name}“ za ${px}Z (neměl místo).`); }
function renderOverflow() {
  const o = S.overflow; if (!o) return; const p = S.players[o.pi], it = ITEM_BY_ID[o.id];
  const box = $('item-body'); box.innerHTML = `<div class="ovf-h">🎒 Plná výbava i brašna!</div><p class="ovf-t"><b>${p.name}</b> získal <b>${it.name}</b>, ale nemá kam ho dát. Prodej ho, zahoď ho, nebo jím nahraď jiný předmět (ten se zahodí).</p>${itemCardHTML(it, p)}`;
  const act = el('div', 'item-actions');
  const done = msg => overflowDone(msg);
  const ovfPx = sellPrice(p, it); const sb = el('button', 'btn btn-gold', `💰 Prodat za ${ovfPx} 🪙${GRUPTA_HEROES.has(p.hero) && hasBlackMarketHere(p) ? ' (🗝️ 2×)' : ''}`); sb.id = 'ovf-sell'; sb.onclick = () => overflowSell(); act.appendChild(sb);
  const db = el('button', 'btn btn-dark', '🗑️ Zahodit'); db.id = 'ovf-drop'; db.onclick = () => itemAct('ovfDrop', it.id); act.appendChild(db);
  act.appendChild(el('div', 'item-owner', 'Nahradit (starý předmět se zahodí):'));
  const row = el('div', 'ovf-repl');
  ownedBy(p).forEach(x => { const X = ITEM_BY_ID[x], inEq = p.equip.includes(x);
    const ok = inEq ? !canWear(p, it) && !equipConflict(p, it, x) : true;
    const b = el('button', `ichip t-${X.tier}`, `${inEq ? '🧍' : '🎒'} ${X.name}`); b.dataset.repl = x; b.disabled = !ok; if (!ok) b.title = canWear(p, it) || equipConflict(p, it, x);
    b.onclick = () => { const r = itemAct('ovfReplace', it.id, x); if (r) toast(r); };
    row.appendChild(b); });
  act.appendChild(row); box.appendChild(act); $('item-modal').classList.remove('hidden');
}
// Kde se dá prodat za výkupní cenu (bez spotřeby akce): v sídle s tržištěm, kovárnou nebo černým trhem
const SELL_AT = ['trziste', 'kovarna', 'cerny_trh'];
const canSellHere = p => isSettlement(BY_ID[p.loc]) && abilitiesOf(BY_ID[p.loc]).some(a => SELL_AT.includes(a));
const hasBlackMarketHere = p => !!p && isSettlement(BY_ID[p.loc]) && abilitiesOf(BY_ID[p.loc]).includes('cerny_trh');
const sellPrice = (p, it, atBm) => { const base = PAWN[it.tier]; const bm = atBm !== undefined ? !!atBm : hasBlackMarketHere(p); return (p && GRUPTA_HEROES.has(p.hero) && bm) ? base * 2 : base; };
function sellItem(p, id) { const it = ITEM_BY_ID[id], bm = hasBlackMarketHere(p), px = sellPrice(p, it, bm); removeItem(p, id); p.gold += px; addLog(`💰 ${p.name} prodal „${it.name}“ za ${px}Z (${BY_ID[p.loc].name}${GRUPTA_HEROES.has(p.hero) && bm ? ' · 🗝️ Černý trh 2×' : ''}).`); return px; }
function itemChip(id, extra) {
  const it = ITEM_BY_ID[id]; return `<button class="ichip t-${it.tier}" data-item="${id}" title="${it.name} – ${TIER[it.tier].n}">${extra || ''}${it.name}</button>`;
}
function itemCardHTML(it, p) {
  const t = TIER[it.tier], wear = p ? canWear(p, it) : null;
  return `<div class="icard t-${it.tier}">
    <div class="icard-band"><span class="icard-name">${it.name}${it.name_placeholder ? ' <small title="Na kartě chybí jméno – zástupné jméno">*</small>' : ''}${it.added === 'v7' ? ' <small class="inew">NOVÉ</small>' : ''}</span><span class="icard-badge">${t.n}</span></div>
    <img class="${it.full_card ? 'full' : ''}" src="${it.image}" alt="${it.name}">${it.image_placeholder ? '<div class="icard-ph">Obrázek karty se doplní</div>' : ''}
    <div class="icard-body">
      <div class="icard-bonus">${t.bonus}</div>
      <div class="icard-row">${SLOT_IC[it.slot]} ${SLOT_NAME[it.slot]}${it.slot === 'main' || it.slot === 'off' ? (it.hands === 2 ? ' · obouruční' : ' · jednoruční') : ''} · ${it.kind}</div>
      <div class="icard-row">Mohou nosit: <b>${it.classes.map(c => ROLE_PL[c]).join(', ')}</b></div>
      ${p ? `<div class="icard-row icard-compat ${wear ? 'no' : 'yes'}">${wear ? '✖ Nekompatibilní – ' + wear : `✔ Kompatibilní s tvým hrdinou (${heroById(p.hero).name.split(' ')[0]}, bonus do: ${STAT_NAME[mainKeyFor(p, it)]})`}</div>` : ''}
      <div class="icard-flav">${it.origin || ''}${it.flavor ? `<br><i>${it.flavor}</i>` : ''}</div>
      <div class="icard-price">Cena: <b>${it.price} 🪙</b></div>
    </div></div>`;
}
// v20: akce s předměty jako funkce (UI, AI i online host je volají stejně)
function itemAct(kind, id, x) {
  const me = cur(), it = ITEM_BY_ID[id]; if (!it) return 'Neznámý předmět.';
  if (kind === 'ovfDrop' || kind === 'ovfReplace') {
    const o = S.overflow; if (!o || o.id !== id) return 'Není co řešit.'; const p = S.players[o.pi];
    if (kind === 'ovfDrop') { overflowDone(`${p.name} zahodil „${it.name}“ (neměl místo).`); return null; }
    const X = ITEM_BY_ID[x]; if (!X || !ownedBy(p).includes(x)) return 'Neplatná výměna.'; const inEq = p.equip.includes(x);
    if (inEq && (canWear(p, it) || equipConflict(p, it, x))) return canWear(p, it) || equipConflict(p, it, x);
    if (inEq) p.equip[p.equip.indexOf(x)] = it.id; else p.bag[p.bag.indexOf(x)] = it.id;
    overflowDone(`${p.name} zahodil „${X.name}“ a vzal si „${it.name}“.`); return null;
  }
  if (S.npc || S.pending || S.combat) return 'Teď ne – dokonči rozehranou akci.';
  if (S.charm && (kind === 'sell' || kind === 'drop')) return 'Uhraněný hrdina: jeho původní předměty prodat ani zahodit nesmíš.';
  if (!ownedBy(me).includes(id)) return 'Předmět nemáš.';
  let r = null;
  if (kind === 'equip' || kind === 'swap') { r = equipItem(me, id, kind === 'swap' ? x : undefined); if (!r) addLog(kind === 'swap' ? `${me.name} vyměnil „${ITEM_BY_ID[x].name}“ za „${it.name}“.` : `${me.name} si nasadil „${it.name}“.`); }
  else if (kind === 'unequip') r = unequipItem(me, id);
  else if (kind === 'sell') { if (!canSellHere(me)) return 'Tady se prodávat nedá.'; sellItem(me, id); }
  else if (kind === 'drop') { removeItem(me, id); addLog(`${me.name} zahodil „${it.name}“.`); }
  renderAll(); save(); return r;
}
function combatDrink() { const C = S.combat; if (!C || !C.F || C.F.done || C.rr) return; GSCombat.drink(C.F); save(); renderCombat(); }
function setNpcOn(v) { S.npcOn = !!v; $('menu-npc').textContent = 'NPC karty: ' + (S.npcOn === false ? 'vypnuto' : 'zapnuto'); save(); }
function openItem(id, shop) {
  if (S.overflow) return renderOverflow();
  const it = ITEM_BY_ID[id], o = ownerOf(id), me = cur();
  const box = $('item-body'); box.innerHTML = itemCardHTML(it, o ? o.p : me);
  const act = el('div', 'item-actions');
  if (shop && !o) act.appendChild(el('div', 'item-owner item-shop', shop.steal ? '🤏💰 Rhina ho může <b>ukrást zdarma</b> – vybráno; krádež potvrdíš tlačítkem v kartě Tržiště.' : `🛒 V nabídce za <b>${shop.price} 🪙</b> – vybráno; nákup potvrdíš tlačítkem v kartě obchodu.`));
  if (o) act.appendChild(el('div', 'item-owner', `Vlastní: <b>${o.p.name}</b> – ${o.where === 'bag' ? `🎒 v brašně (${o.p.bag.length}/${BAG_MAX})` : `🧍 nasazeno (${o.p.equip.length}/${equipMaxOf(o.p)})`}`));
  const busy = S.npc || S.pending || S.combat;
  const re = () => { renderAll(); save(); if (!NET.role || NET.role === 'host') openItem(id); else $('item-modal').classList.add('hidden'); };
  if (o && o.p === me && !busy) {
    if (o.where === 'bag') { const why = canWear(me, it) || equipConflict(me, it);
      const b = el('button', 'btn btn-gold', '⬆ Nasadit'); b.id = 'item-equip'; b.disabled = !!why;
      b.onclick = () => { const r = itemAct('equip', id); if (r) toast(r); re(); }; act.appendChild(b);
      if (why) { act.appendChild(el('div', 'item-why', '🚫 ' + why));
        const sw = swapOptions(me, it); if (sw.length) { act.appendChild(el('div', 'item-owner', 'Vyměnit za nasazený (ten půjde do brašny):'));
          const row = el('div', 'ovf-repl'); sw.forEach(x => { const X = ITEM_BY_ID[x]; const c = el('button', `ichip t-${X.tier}`, `⇄ ${X.name}`); c.dataset.swap = x;
            c.onclick = () => { const r = itemAct('swap', id, x); if (r) toast(r); re(); }; row.appendChild(c); }); act.appendChild(row); } } }
    else { const b = el('button', 'btn btn-dark', '⬇ Sundat do brašny'); b.id = 'item-unequip'; b.disabled = me.bag.length >= BAG_MAX; if (b.disabled) b.title = 'Brašna je plná.';
      b.onclick = () => { const r = itemAct('unequip', id); if (r) toast(r); re(); }; act.appendChild(b); }
    const spx = sellPrice(me, it), bmBonus = GRUPTA_HEROES.has(me.hero) && hasBlackMarketHere(me);
    const sell = el('button', 'btn btn-gold', `💰 Prodat za ${spx} 🪙${bmBonus ? ' (🗝️ Černý trh 2×)' : ''}`); sell.id = 'item-sell'; sell.disabled = !canSellHere(me);
    sell.title = canSellHere(me) ? (bmBonus ? 'Gruptův Černý trh 2×: žlutá 6Z, oranžová 10Z, fialová 20Z.' : 'Výkupní cena: žlutá 3Z, oranžová 5Z, fialová 10Z.') : 'Prodat lze ve městě/vesnici s tržištěm, kovárnou nebo černým trhem.';
    sell.onclick = () => { itemAct('sell', id); $('item-modal').classList.add('hidden'); toast(`Prodáno za ${spx} 🪙${bmBonus ? ' (🗝️ 2×)' : ''}`); }; act.appendChild(sell);
    const drop = el('button', 'btn btn-dark', '🗑️ Zahodit'); drop.id = 'item-drop';
    drop.onclick = () => { itemAct('drop', id); $('item-modal').classList.add('hidden'); }; act.appendChild(drop);
  } else if (o && o.p !== me) act.appendChild(el('div', 'item-why', 'Chceš ho? Domluv se – 🤝 Obchod (nabídku dělá kupující, potvrzuje majitel; nejvýš 2× cena z karty).'));
  const c = el('button', 'btn btn-dark', 'Zavřít'); c.onclick = () => $('item-modal').classList.add('hidden'); act.appendChild(c);
  box.appendChild(act); $('item-modal').classList.remove('hidden');
}
// v76: grafika karet hrdinů podle přesvědčení (zelená = kladní, modrá ocelová = neutrální, rudá = záporní)
const CARD_IMG = {
  arch_good: 'assets/cards/arch_good.webp',
  arch_neutral: 'assets/cards/arch_neutral.webp',
  arch_evil: 'assets/cards/arch_evil.webp',
  ic_heart: 'assets/cards/ic_heart.webp',
  ic_gold: 'assets/cards/ic_gold.webp',
  ic_karma: 'assets/cards/ic_karma.webp',
  ic_xp: 'assets/cards/ic_xp.webp',
  ic_boj: 'assets/cards/ic_boj.webp',
  ic_obr: 'assets/cards/ic_obr.webp',
  ic_int: 'assets/cards/ic_int.webp',
  ic_cha: 'assets/cards/ic_cha.webp',
  ic_bag: 'assets/cards/ic_bag.webp'
};
const CARD_STAT_IMG = { boj: 'ic_boj', obr: 'ic_obr', int: 'ic_int', cha: 'ic_cha' };
const heroCardAlign = (h, p) => { const s = (p && p.side) || (h && h.side) || 'neutral'; return s === 'good' || s === 'evil' ? s : 'neutral'; };

function clItemBonusLabel(p) {
  const parts = [];
  ['boj', 'obr', 'int', 'cha'].forEach(k => { const v = clItemStat(p, k); if (v) parts.push(`${STAT_NAME[k]} +${v}`); });
  const rg = clItems(p).reduce((a, it) => a + clRingGem(it), 0);
  if (rg) parts.push(`+${rg} 💎/kolo`);
  return parts.length ? parts.join(', ') : 'žádný';
}
function clItemAct(kind, id) {
  const me = cur(); if (!me || !isCloud()) return 'Jen v Oblačném městě.';
  if (S.npc || S.pending || S.combat) return 'Teď ne – dokonči rozehranou akci.';
  me.clit = me.clit || []; me.clbag = me.clbag || [];
  const it = CL_ITEM_BY[id]; if (!it) return 'Neznámý předmět.';
  if (kind === 'unequip') {
    if (!me.clit.includes(id)) return 'Předmět nemáš nasazený.';
    if (me.clbag.length >= BAG_MAX) return 'Brašna je plná.';
    me.clit = me.clit.filter(x => x !== id);
    me.clbag.push(id);
    addLog(`🎒 ${me.name} sundal „${it.n}“ do brašny.`);
    renderAll(); save(); return null;
  }
  if (kind === 'equip') {
    if (!me.clbag.includes(id)) return 'Předmět nemáš v brašně.';
    if (!clItemFits(me, it)) return 'Tenhle předmět tvému hrdinovi nesedí.';
    const eqCap = equipMaxOf(me);
    const conflict = me.clit.find(x => CL_ITEM_BY[x] && CL_ITEM_BY[x].slot === it.slot);
    if (conflict) {
      me.clit = me.clit.filter(x => x !== conflict);
      me.clbag = me.clbag.filter(x => x !== id);
      me.clbag.push(conflict);
      me.clit.push(id);
      addLog(`🧍 ${me.name} vyměnil „${CL_ITEM_BY[conflict].n}“ za „${it.n}“.`);
      renderAll(); save(); return null;
    }
    if (me.clit.length >= eqCap) return `Uneseš nejvýš ${eqCap} nasazených předmětů.`;
    me.clbag = me.clbag.filter(x => x !== id);
    me.clit.push(id);
    addLog(`🧍 ${me.name} si nasadil „${it.n}“.`);
    renderAll(); save(); return null;
  }
  return null;
}
function openCloudItem(id) {
  const it = CL_ITEM_BY[id], me = cur(); if (!it || !me) return;
  const owner = S.players.find(pl => (pl.clit || []).includes(id) || (pl.clbag || []).includes(id));
  const p = owner || me, inEq = !!(owner && (owner.clit || []).includes(id)), inBag = !!(owner && (owner.clbag || []).includes(id));
  const box = $('item-body'); box.innerHTML = clItemCardHTML(it, p);
  const act = el('div', 'item-actions');
  if (owner) act.appendChild(el('div', 'item-owner', `Vlastní: <b>${owner.name}</b> – ${inEq ? `🧍 nasazeno (${(owner.clit || []).length}/${equipMaxOf(owner)})` : `🎒 v brašně (${(owner.clbag || []).length}/${BAG_MAX})`}`));
  const busy = S.npc || S.pending || S.combat;
  if (owner === me && !busy) {
    if (inEq) {
      const b = el('button', 'btn btn-dark', '⬇ Sundat do brašny'); b.disabled = (me.clbag || []).length >= BAG_MAX;
      b.onclick = () => { const r = clItemAct('unequip', id); if (r) toast(r); else openCloudItem(id); };
      act.appendChild(b);
    } else if (inBag) {
      const b = el('button', 'btn btn-gold', '⬆ Nasadit'); b.disabled = !clItemFits(me, it);
      b.onclick = () => { const r = clItemAct('equip', id); if (r) toast(r); else openCloudItem(id); };
      act.appendChild(b);
    }
  }
  const c = el('button', 'btn btn-dark', 'Zavřít'); c.onclick = () => $('item-modal').classList.add('hidden'); act.appendChild(c);
  box.appendChild(act); $('item-modal').classList.remove('hidden');
}
function inventoryHTML(p, mine) {
  const eqCap = equipMaxOf(p);
  if (isCloud()) {
    const eq = (p.clit || []).filter(id => CL_ITEM_BY[id]), bag = (p.clbag || []).filter(id => CL_ITEM_BY[id]);
    const slot = (id, kind) => {
      if (!id) return `<div class="islot empty ${kind}">volné</div>`;
      const it = CL_ITEM_BY[id], T = CL_TIER[it.t], bad = kind === 'bag' && !clItemFits(p, it);
      const btn = !mine ? '' : kind === 'eq'
        ? `<button class="islot-btn" data-cl-unequip="${id}" title="Sundat do brašny"${bag.length >= BAG_MAX ? ' disabled' : ''}>⬇</button>`
        : `<button class="islot-btn" data-cl-equip="${id}" title="${bad ? 'Nemůžeš nosit' : 'Nasadit / vyměnit'}"${bad ? ' disabled' : ''}>⬆</button>`;
      return `<div class="islot filled ${kind}"><button class="ichip islot-card cl-islot ${T.c}${bad ? ' bad' : ''}" data-cl-item="${id}" title="${it.n} (${T.n}) · ${clItemTxt(p, it)}"><img class="islot-img" src="${it.img}" alt="${it.n}"><span class="islot-nm">${bad ? '🚫 ' : ''}${it.n}</span></button>${btn}</div>`;
    };
    const row = (arr, n, kind) => Array.from({ length: Math.max(n, arr.length) }, (_, i) => slot(arr[i], kind)).join('');
    return `<div class="inv-box"><div class="inv-h inv-h-orn"><span>Nasazeno ${eq.length}/${eqCap} <small>bonus: ${clItemBonusLabel(p)}</small></span></div>
      <div class="inv-grid inv-eq">${row(eq, eqCap, 'eq')}</div>
      <div class="inv-h inv-h-bag"><img class="pc-bag-ic" src="${CARD_IMG.ic_bag}" alt="" aria-hidden="true"><span>Brašna ${bag.length}/${BAG_MAX} <small>(nenasazené nic nedávají)</small></span></div>
      <div class="inv-grid inv-bag">${row(bag, BAG_MAX, 'bag')}</div></div>`;
  }
  const ib = itemBonus(p), slot = (id, kind) => {
    if (!id) return `<div class="islot empty ${kind}">volné</div>`;
    const it = ITEM_BY_ID[id], bad = kind === 'bag' && canWear(p, it);
    const btn = !mine ? '' : kind === 'eq' ? `<button class="islot-btn" data-unequip="${id}" title="Sundat do brašny"${p.bag.length >= BAG_MAX ? ' disabled' : ''}>⬇</button>`
      : `<button class="islot-btn" data-equip="${id}" title="${bad ? 'Nemůžeš nosit' : 'Nasadit / vyměnit'}"${bad ? ' disabled' : ''}>⬆</button>`;
    return `<div class="islot filled ${kind}"><button class="ichip islot-card t-${it.tier}${bad ? ' bad' : ''}" data-item="${id}" title="${it.name} – ${TIER[it.tier].n} (${TIER[it.tier].bonus})"><img class="islot-img" src="${it.image}" alt="${it.name}"><span class="islot-nm">${bad ? '🚫 ' : ''}${it.name}</span></button>${btn}</div>`; };
  const row = (arr, n, kind) => Array.from({ length: Math.max(n, arr.length) }, (_, i) => slot(arr[i], kind)).join('');
  return `<div class="inv-box"><div class="inv-h inv-h-orn"><span>Nasazeno ${p.equip.length}/${eqCap} <small>bonus: ${itemBonusLabel(ib)}</small></span></div>
    <div class="inv-grid inv-eq">${row(p.equip, eqCap, 'eq')}</div>
    <div class="inv-h inv-h-bag"><img class="pc-bag-ic" src="${CARD_IMG.ic_bag}" alt="" aria-hidden="true"><span>Brašna ${p.bag.length}/${BAG_MAX} <small>(nenasazené nic nedávají)</small></span></div>
    <div class="inv-grid inv-bag">${row(p.bag, BAG_MAX, 'bag')}</div></div>`;
}
// Obchody (v11): nabídka se obmění na začátku každého kola; v jedné nabídce nikdy dva předměty stejného typu.
// slots = úroveň pro každé místo v nabídce. Hrdina vidí jen úrovně, na které má level (TIER_LV).
const SHOP_SLOTS = { kovarna: ['basic', 'basic', 'mid', 'epic'], trziste: ['basic', 'mid', 'epic'], cerny_trh: ['mid', 'mid', 'epic'] };
function shopStock(key, slots) {
  S.shops = S.shops || {}; S.shopRound = S.shopRound || {};
  if (S.shopRound[key] == null && Array.isArray(S.shops[key])) S.shopRound[key] = S.round; // starší uložená hra: nabídka platí do konce kola
  if (S.shopRound[key] !== S.round || !Array.isArray(S.shops[key])) {
    S.shops[key] = []; S.shopRound[key] = S.round; const l = [];
    slots.forEach(t => { const used = new Set(l.map(id => itemType(ITEM_BY_ID[id])));
      const f = freeItems([t]).filter(i => !l.includes(i.id) && !used.has(itemType(i))); if (f.length) l.push(pick(f).id); });
    S.shops[key] = l;
  }
  return S.shops[key] = S.shops[key].filter(id => ITEM_BY_ID[id] && !ownerOf(id)); // v24: předměty odstraněné ze hry (stará uložená hra) se tiše zahodí
}
const shopView = (p, key, slots) => shopStock(key, slots).filter(id => tierVisible(p, ITEM_BY_ID[id].tier));
const shopTake = (key, id) => { S.shops[key] = (S.shops[key] || []).filter(x => x !== id); };
const LOCK_NOTE = p => (p.level || 1) >= 6 ? '' : ` <small>🔒 ${(p.level || 1) < 3 ? 'Oranžové (10Z) uvidíš od levelu 3, fialové (20Z) od levelu 6.' : 'Fialové (20Z) uvidíš od levelu 6.'}</small>`;
const itemOpt = (id, price, p, pre, old) => { const it = ITEM_BY_ID[id], w = canWear(p, it); return { id: (pre || '') + id, item: id, price, old, label: `${w ? '🎒' : '✔'} ${it.name} · ${old && old !== price ? `<s class="old-price">${old}Z</s> <b class="sale">${price}Z</b>` : price + 'Z'}`, cls: 't-' + it.tier, title: `${TIER[it.tier].n} – ${w ? 'nekompatibilní' : 'kompatibilní s tvým hrdinou'} (klikni pro kartu)` }; };
const BM_PRICE = it => Math.max(2, it.price - 1);
function lootItem(p) {
  const L = p.level, r = Math.random() * 100;
  const tier = L <= 3 ? (r < 85 ? 'basic' : 'mid') : L <= 5 ? (r < 45 ? 'basic' : r < 95 ? 'mid' : 'epic') : (r < 25 ? 'basic' : r < 70 ? 'mid' : 'epic');
  let f = freeItems([tier]); if (!f.length) f = freeItems(); if (!f.length) return null;
  return pick(f).id;
}

// ---------- STAVY (prokletí, otrava…) ----------
const STATUS = {
  curse: { ic: '👁️', n: 'Prokletí', t: 'Příští kolo jen 1 pochod.' },
  poison: { ic: '🤢', n: 'Otrava', t: 'Na začátku příštího tahu −1 život (nejméně na 1).' },
  disease: { ic: '🩹', n: 'Nákaza', t: 'Na začátku příštích tahů −1 život (nejméně na 1).' },
  fear: { ic: '😱', n: 'Strach', t: '−1 k příštímu hodu kostkou (hledání, NPC, aréna).' }
};
function addStatus(p, id, turns) { p.status = p.status || []; const s = p.status.find(x => x.id === id); if (s) s.turns = Math.max(s.turns, turns || 1); else p.status.push({ id, turns: turns || 1 }); }
const hasStatus = (p, id) => (p.status || []).some(x => x.id === id);
function useFear(p) { if (!hasStatus(p, 'fear')) return 0; p.status = p.status.filter(x => x.id !== 'fear'); return 1; }
function statusHTML(p) {
  const l = (p.status || []).map(s => `<span class="st" title="${STATUS[s.id].t}">${STATUS[s.id].ic} ${STATUS[s.id].n}${s.turns > 1 ? ` (${s.turns}×)` : ''}: <small>${STATUS[s.id].t}</small></span>`);
  if (p.blessing) l.push('<span class="st good">🗿 Požehnání: <small>+1 k příštímu hodu v NPC úkolu</small></span>');
  return l.length ? `<div class="status">${l.join('')}</div>` : '';
}
function startTurnStatus(p) {
  const out = [];
  (p.status || []).forEach(s => {
    if (s.id === 'curse') { S.noMount = true; S.steps = Math.max(S.steps, MAXST() - 1); s.turns--; out.push('👁️ Prokletí jednooké čarodějnice: toto kolo jen 1 pochod.'); }
    if (s.id === 'clarena') { S.noMount = true; S.steps = Math.max(S.steps, MAXST() - 1); s.turns--; out.push('🤕 Po prohře v aréně: toto kolo jen 1 pochod.'); } // v60 Oblačné město
    if (s.id === 'poison' || s.id === 'disease') { const b = p.hp; p.hp = Math.max(1, p.hp - 1); s.turns--; out.push(`${STATUS[s.id].ic} ${STATUS[s.id].n}: životy ${b} → ${p.hp}.`); }
  });
  p.status = (p.status || []).filter(s => s.id === 'fear' || s.turns > 0);
  const ft = fatigueTick(p); if (ft) out.push(ft); // v23 Šnekryt
  out.forEach(t => addLog(`${p.name} – ${t}`));
  if (out.length) setTimeout(() => toast(out.join(' ')), 900);
}

// ---------- HLEDÁNÍ (Prozkoumat) ----------
// Hod d6 + Specializace (− strach): 1 nebo méně = nezdar, 2–3 = setkání, 4 = drobnost, 5 = nález, 6+ = velký nález (výjimečně předmět podle levelu).
const BANDS = t => t <= 1 ? 'bad' : t <= 3 ? 'enc' : t === 4 ? 'meh' : t === 5 ? 'good' : 'great';
const BAND_NAME = { bad: 'Nezdar', enc: 'Setkání', meh: 'Drobnost', good: 'Nález', great: 'Velký nález' };
const SEARCH = [
  { id: 'witch', ic: '👁️', n: 'Jednooká čarodějnice', bands: ['bad'], w: 3, th: ['forest', 'other', 'ruin'],
    run: p => { addStatus(p, 'curse', 1); return ['proklela ho jednooká čarodějnice (příští kolo 1 pochod)', 'Z mlhy se vynoří shrbená stařena s jediným okem uprostřed čela. Zakvákne zaklínadlo… <b>Prokletí: příští kolo máš jen 1 pochod.</b>']; } },
  { id: 'bandits', ic: '🗡️', n: 'Tlupa banditů', bands: ['bad', 'enc'], w: 3,
    text: 'Z křoví vyskočí pět otrhaných banditů: „Měšec, nebo život!“',
    choices: [
      { id: 'pay', label: 'Zaplatit výpalné (2Z)', run: p => { const g = Math.min(2, p.gold); p.gold -= g; return [`zaplatil banditům ${g}Z`, `Bandité si přepočítají <b>${g} zlaťáky</b> a s posměchem zmizí.`]; } },
      { id: 'fight', label: 'Bránit se (hod: bojová síla ≥ 6)', check: { k: 'combat', d: 6 } }],
    ok: p => { p.gold += 1; const lv = addXp(p, 1); return ['rozprášil bandity (+1Z, +1 zk.)', `Bandité prchají a jeden v útěku ztratil měšec: <b>+1 zlaťák, +1 zkušenost</b>.${lv}`]; },
    ko: p => { p.hp -= 2; const g = Math.min(1, p.gold); p.gold -= g; return ['podlehl banditům (−2 životy)', `Přesila tě srazila k zemi: <b>−2 životy${g ? ', −1 zlaťák' : ''}</b>.`]; } },
  { id: 'wolves', ic: '🐺', n: 'Smečka vlků', bands: ['bad', 'enc'], w: 3, th: ['forest', 'mountain'],
    text: 'Za zády se ozve vytí. Mezi stromy se blýskají žluté oči – smečka vlků tě obkličuje!', check: { k: 'combat', d: 5 },
    ok: p => { const lv = addXp(p, 1); return ['odrazil vlky (+1 zk.)', `Vůdce smečky dostal ránu a vlci se stáhli. <b>+1 zkušenost</b>.${lv}`]; },
    ko: p => { p.hp -= 2; return ['pokousali ho vlci (−2 životy)', 'Vlčí tesáky tě dostihly: <b>−2 životy</b>.']; } },
  { id: 'leper', ic: '🧟', n: 'Malomocný poutník', bands: ['bad', 'enc'], w: 2,
    text: 'U cesty sedí malomocný v cárech a natahuje k tobě obvázanou ruku.',
    choices: [
      { id: 'alms', label: 'Dát almužnu (1Z)', run: p => { if (p.gold < 1) { return ['neměl ani na almužnu', 'Prohrábneš měšec – je prázdný. Poutník smutně pokývá hlavou.']; } p.gold -= 1; p.karma += 1; return ['dal almužnu malomocnému (−1Z, +1 karma)', 'Poutník ti požehná: <b>−1 zlaťák, +1 karma</b>.']; } },
      { id: 'heal', label: 'Ošetřit mu rány', run: p => { p.karma += 2; addStatus(p, 'disease', 2); return ['ošetřil malomocného (+2 karma, nákaza)', 'Vyčistíš a obvážeš mu rány. <b>+2 karma</b> – ale chytil jsi <b>Nákazu</b> (−1 život na začátku příštích 2 tahů).']; } },
      { id: 'chase', label: 'Odehnat ho', run: p => { p.karma -= 1; return ['odehnal malomocného (−1 karma)', 'Odeženeš ho kamením. <b>−1 karma</b>.']; } }] },
  { id: 'pit', ic: '🕳️', n: 'Zrádná jáma', bands: ['bad', 'enc'], w: 2, th: ['mountain', 'ruin'],
    run: p => { p.hp -= 2; return ['spadl do jámy (−2 životy)', 'Zem se pod tebou propadne a ty sletíš do zarostlé jámy. <b>−2 životy</b>.']; } },
  { id: 'shrooms', ic: '🍄', n: 'Jedovaté houby', bands: ['bad', 'enc'], w: 2, th: ['forest'],
    run: p => { p.hp -= 1; addStatus(p, 'poison', 1); return ['otrávil se houbami (−1 život, otrava)', 'Ty houby vypadaly tak chutně… <b>−1 život</b> a <b>Otrava</b> (−1 život na začátku příštího tahu).']; } },
  { id: 'bats', ic: '🦇', n: 'Netopýří roj', bands: ['bad'], w: 2, th: ['ruin', 'mountain'],
    run: p => { p.hp -= 1; const g = Math.min(1, p.gold); p.gold -= g; return ['napadl ho netopýří roj (−1 život)', `Z temnoty se vyvalí tisíce netopýrů. <b>−1 život</b>${g ? ' a v tom zmatku ti vypadl <b>1 zlaťák</b>' : ''}.`]; } },
  { id: 'fog', ic: '🌫️', n: 'Bludná mlha', bands: ['bad', 'enc'], w: 2, th: ['forest', 'water', 'other'],
    run: p => { S.noMount = true; const lost = MAXST() - S.steps; S.steps = MAXST(); return ['zabloudil v mlze (přišel o zbytek pochodů)', `Hustá mlha tě točí v kruhu až do setmění. ${lost > 0 ? '<b>Přicházíš o zbývající pochod tohoto kola.</b>' : 'Naštěstí už jsi stejně nikam nešel.'}`]; } },
  { id: 'wisp', ic: '👻', n: 'Bludička', bands: ['bad', 'enc'], w: 2, th: ['water', 'ruin', 'other'],
    text: 'Nad bažinou tančí modré světélko a láká tě k sobě…', check: { k: 'int', d: 6 },
    ok: p => { p.gold += 1; const lv = addXp(p, 1); return ['prohlédl kouzlo bludičky (+1Z, +1 zk.)', `Prohlédneš kouzlo – světélko tě dovede k utopenému měšci. <b>+1 zlaťák, +1 zkušenost</b>.${lv}`]; },
    ko: p => { addStatus(p, 'fear', 1); return ['vyděsila ho bludička (strach)', 'Světélko se změní v šklebící se lebku! <b>Strach:</b> −1 k příštímu hodu.']; } },
  { id: 'monster', ic: '👹', n: 'Nestvůra 1. stupně', bands: ['enc'], w: 3,
    text: 'Ze stínu se vyvalí slintající nestvůra!', check: { k: 'combat', d: 6 },
    ok: p => { p.gold += 1; const lv = addXp(p, 2); return ['porazil nestvůru (+1Z, +2 zk.)', `Nestvůra padla. <b>+1 zlaťák, +2 zkušenosti</b>.${lv}<br><small>(Zástupný souboj – později plný boj s kartami.)</small>`]; },
    ko: p => { p.hp -= 3; return ['prohrál s nestvůrou (−3 životy)', 'Nestvůra tě zřídila: <b>−3 životy</b>.']; } },
  { id: 'nothing', ic: '🍃', n: 'Nic', bands: ['meh'], w: 3, run: () => ['nenašel nic zajímavého', 'Vítr fouká, ptáci zpívají. <b>Nic se nestalo.</b>'] },
  { id: 'camp', ic: '🔥', n: 'Opuštěný tábor', bands: ['meh', 'good'], w: 2, run: p => { const b = p.hp; p.hp = Math.min(MAX_HP, p.hp + 2); return [`si odpočinul v táboře (+${p.hp - b} životy)`, `Chvíle u dohasínajícího ohně: životy ${b} → <b>${p.hp}</b>.`]; } },
  { id: 'pilgrim', ic: '🧙', n: 'Tajemný poutník', bands: ['meh'], w: 2, run: p => { p.karma += 1; return ['podělil se s poutníkem (+1 karma)', 'Podělíš se s tajemným poutníkem o chleba. <b>+1 karma</b>.']; } },
  { id: 'tracks', ic: '🐾', n: 'Stopy bosse', bands: ['meh'], w: 2, run: p => { const b = pick(BOSSES); p.intel.push(`${b} – stopy v divočině`); return [`našel stopy bosse: ${b}`, `Obří stopy… Někde poblíž se toulá <b>${b}</b>.`]; } },
  { id: 'herbs', ic: '🌿', n: 'Léčivé byliny', bands: ['meh', 'good'], w: 2, th: ['forest', 'water'], run: p => { if (p.potions >= POTION_MAX) { const b = p.hp; p.hp = Math.min(MAX_HP, p.hp + 2); return [`nasbíral byliny (lektvary plné, +${p.hp - b} životy)`, `Najdeš léčivé byliny, ale víc lektvarů neuneseš – rovnou je rozžvýkáš: životy ${b} → <b>${p.hp}</b>.`]; }
      p.potions += 1; return ['nasbíral byliny (+1 léčivý lektvar)', `Najdeš vzácné léčivé byliny a uvaříš z nich <b>léčivý lektvar</b> (${p.potions}/${POTION_MAX}).<br><small>${POTION_RULE}</small>`]; } },
  { id: 'purse', ic: '💰', n: 'Ztracený měšec', bands: ['good'], w: 3, run: p => { const g = 1 + rnd(2); p.gold += g; return [`našel měšec (+${g}Z)`, `V trávě u cesty leží ztracený měšec: <b>+${g} zlaťáky</b>.`]; } },
  { id: 'scroll', ic: '📜', n: 'Starý cvičební svitek', bands: ['good', 'great'], w: 1,
    run: p => { const k = pick(TRAIN_ALLOW[roleOf(p)]); p.train[k] = (p.train[k] || 0) + 1; return [`našel cvičební svitek (+1 ${STAT_NAME[k]})`, `V rozpadlé brašně najdeš svitek s tajnými cviky. <b>+1 ${STAT_NAME[k]}</b> (zlepšení dovednosti).`]; } },
  { id: 'shrine', ic: '🗿', n: 'Zapomenutá svatyně', bands: ['good'], w: 1, th: ['ruin', 'mountain', 'other'], run: p => { p.blessing = true; return ['pomodlil se v zapomenuté svatyni (požehnání)', 'Mechem zarostlý oltář ještě slabě září. <b>Požehnání:</b> +1 k příštímu hodu v NPC úkolu.']; } },
  { id: 'chest', ic: '🧰', n: 'Truhla s pokladem', bands: ['great'], w: 3, run: p => { p.gold += 3; return ['našel truhlu (+3Z)', 'Pod kořeny stromu je zakopaná truhla: <b>+3 zlaťáky</b>!']; } },
  { id: 'hero', ic: '🦸', n: 'Hrdinský čin', bands: ['great'], w: 2, run: p => { const lv = addXp(p, 3); p.karma += 1; return ['zachránil přepadené kupce (+3 zk., +1 karma)', `Zachráníš přepadené kupce před lapky. <b>+3 zkušenosti, +1 karma</b>.${lv}`]; } },
  { id: 'item', ic: '⚔️', n: 'Předmět!', bands: ['great'], w: 1,
    run: p => { const id = lootItem(p); if (!id) { p.gold += 3; return ['našel poklad (+3Z)', 'Všechny předměty už mají jiní – aspoň <b>+3 zlaťáky</b>.']; }
      const it = ITEM_BY_ID[id], r = giveItem(p, id);
      const where = r === 'equipped' ? 'a hned si ho nasazuješ' : r === 'bag' ? 'a ukládáš ho do brašny' : r === 'full' ? '– ale ' + FULL_TXT() : 'ale tvoje třída ho nosit nemůže – putuje do brašny (můžeš ho prodat)';
      return [`našel předmět „${it.name}“ (${TIER[it.tier].n})`, `Mezi kostmi padlého dobrodruha se něco zablýskne… Našel jsi <b>${it.name}</b> (${TIER[it.tier].n}) ${where}.<div class="loot">${itemCardHTML(it, p)}</div>`]; } }
];
const SEARCH_BY_ID = Object.fromEntries(SEARCH.map(s => [s.id, s]));
let FORCE_SEARCH = null; // testovací háček
function pickSearch(t, loc, nat) {
  if (FORCE_SEARCH) { const s = SEARCH_BY_ID[FORCE_SEARCH]; FORCE_SEARCH = null; return { s, band: nat === 1 ? 'bad' : BANDS(t) }; }
  if (isCloud()) return clPickSearch(t, loc, nat); // v60 Prozkoumat v Oblačném městě
  const band = nat === 1 ? 'bad' : BANDS(t);
  const list = SEARCH.filter(s => s.bands.includes(band) && !(isCloud() && CL_NO_SEARCH.has(s.id))).map(s => ({ s, w: s.w * (s.th ? (s.th.includes(loc.type) ? 2 : 0.4) : 1) * (s.id === 'item' && t >= 7 ? 2 : 1) }));
  let r = Math.random() * list.reduce((a, x) => a + x.w, 0);
  for (const x of list) { if ((r -= x.w) < 0) return { s: x.s, band }; }
  return { s: list[0].s, band };
}
const checkStat = (p, k) => k === 'combat' ? combatKey(p) : k;

// ---------- OBCHOD MEZI HRÁČI ----------
// Kupující dělá nabídku zlaťáků, prodávající (dává předmět) potvrzuje. Zlý ↔ dobrý obchodovat nemohou.
function tradeBlock(a, b) {
  if (S && S.charm) return 'Během uhranutí se neobchoduje.';
  if (a.side === 'neutral' || b.side === 'neutral' || a.side === b.side) return null;
  return `${SIDE_LABEL[a.side]} a ${SIDE_LABEL[b.side].toLowerCase()} hrdina spolu obchodovat nemohou.`;
}
let TR = null; // rozpracovaný obchod (jen v UI); odeslaná nabídka je ve stavu hry S.trade (online ji potvrzuje prodávající na svém zařízení)
const tradeSellerIdx = T => T.dir === 'buy' ? T.partner : T.from;
function tradePropose(partner, dir, item, offer) {
  if (isFrozen()) return; // v38: v Zmrzlém kraji jen Darovat
  const me = cur(), q = S.players[partner]; if (!q || q === me || tradeBlock(me, q) || S.npc || S.pending || S.combat) return;
  const seller = dir === 'buy' ? q : me, buyer = dir === 'buy' ? me : q, it = ITEM_BY_ID[item];
  offer = Math.max(0, Math.floor(+offer || 0));
  if (!it || !ownedBy(seller).includes(item) || offer > TRADE_MULT * it.price || offer > buyer.gold || !hasRoom(buyer, item)) { toast('Nabídka neplatí.'); return; }
  S.trade = { from: S.cur, partner, dir, item, offer }; save();
  if (isAI(seller)) return tradeAnswer(offer >= it.price);
  if (S && S.online && NET.role) { netCloudSave('trade', netTradePush()); }
  if (!$('trade').classList.contains('hidden') || !NET.role) { $('trade').classList.remove('hidden'); renderTrade(); }
}
function tradeAnswer(yes) {
  const T = S.trade; if (!T) return; S.trade = null;
  const A = S.players[T.from], seller = T.dir === 'buy' ? S.players[T.partner] : A, buyer = T.dir === 'buy' ? A : S.players[T.partner], it = ITEM_BY_ID[T.item];
  if (TR) TR.stage = 'form';
  if (!yes) { addLog(`🤝 ${seller.name} odmítl nabídku ${T.offer}Z za „${it.name}“.`); save(); renderAll(); if (TR) renderTrade(); toast('Nabídka odmítnuta.'); return; }
  if (buyer.gold < T.offer || !ownedBy(seller).includes(T.item) || T.offer > TRADE_MULT * it.price || !hasRoom(buyer, T.item)) { toast('Obchod už neplatí.'); save(); if (TR) renderTrade(); return; }
  removeItem(seller, T.item); giveItem(buyer, T.item); buyer.gold -= T.offer; seller.gold += T.offer;
  addLog(`🤝 ${seller.name} prodal „${it.name}“ hráči ${buyer.name} za ${T.offer}Z.`);
  renderAll(); save(); if (S && S.online && NET.role) netCloudSave('trade-ans'); $('trade').classList.add('hidden'); toast(`Obchod uzavřen: ${it.name} → ${buyer.name}`);
}
function openTrade() {
  if (S.charm) { toast('Uhraněný hrdina obchodovat nemůže.'); return; }
  if (S.npc || S.pending || S.combat) { toast('Obchodovat můžeš během svého tahu, ne uprostřed hodu nebo NPC karty.'); return; }
  TR = { partner: null, dir: 'buy', item: null, offer: 1, stage: 'form' }; if (S.trade && !NET.role) S.trade = null; renderTrade(); $('trade').classList.remove('hidden');
}
function renderTrade() {
  const me = cur(), box = $('trade-body'); box.innerHTML = '';
  box.appendChild(el('h3', '', '🤝 Obchod mezi hráči'));
  box.appendChild(el('p', 'tr-note', `Na tahu je <b>${me.name}</b> – obchodovat může s kýmkoli, kdykoli během svého tahu. Nabídku dělá kupující, předání potvrzuje ten, kdo předmět dává.`));
  if (S.trade) {
    const T = S.trade, A = S.players[T.from], seller = T.dir === 'buy' ? S.players[T.partner] : A, buyer = T.dir === 'buy' ? A : S.players[T.partner], it = ITEM_BY_ID[T.item];
    if (NET.role && S.players.indexOf(seller) !== NET.mySeat) { box.appendChild(el('div', 'tr-confirm', `⏳ Čeká se, až <b>${seller.name}</b> potvrdí obchod: <b>${it.name}</b> za <b>${T.offer} 🪙</b>.`)); return; }
    box.appendChild(el('div', 'tr-confirm', `<div class="tr-handover">📣 Předej zařízení hráči <b>${seller.name}</b></div>
      <b>${buyer.name}</b> nabízí <b>${T.offer} 🪙</b> za předmět:<div class="loot">${itemCardHTML(it, buyer)}</div>
      <b>${seller.name}</b>, souhlasíš s předáním?`));
    const row = el('div', 'npc-opts');
    const y = el('button', 'btn btn-gold', `✔ Ano, předávám za ${T.offer} 🪙`); y.id = 'trade-accept';
    y.onclick = () => tradeAnswer(true);
    const n = el('button', 'btn btn-dark', '✖ Odmítnout'); n.id = 'trade-decline';
    n.onclick = () => tradeAnswer(false);
    row.appendChild(y); row.appendChild(n); box.appendChild(row); return;
  }
  // partner
  const pl = el('div', 'tr-partners');
  S.players.forEach((q, i) => { if (q === me) return; const bl = tradeBlock(me, q);
    const b = el('button', 'tr-partner' + (TR.partner === i ? ' on' : '') + (bl ? ' blocked' : ''), `<b>${q.name}</b> · ${heroById(q.hero).name} ${sideTag(heroById(q.hero))}${bl ? `<div class="tr-why">🚫 ${bl}</div>` : ''}`);
    b.dataset.p = i; b.disabled = !!bl; b.onclick = () => { TR.partner = i; TR.item = null; renderTrade(); }; pl.appendChild(b); });
  box.appendChild(el('div', 'tr-lbl', '1. S kým?')); box.appendChild(pl);
  if (TR.partner == null) return;
  const q = S.players[TR.partner];
  const dr = el('div', 'seg tr-dir');
  [['buy', `Kupuji od ${q.name}`], ['sell', `Prodávám hráči ${q.name}`]].forEach(([k, t]) => { const b = el('button', TR.dir === k ? 'on' : '', t); b.dataset.dir = k; b.onclick = () => { TR.dir = k; TR.item = null; renderTrade(); }; dr.appendChild(b); });
  box.appendChild(el('div', 'tr-lbl', '2. Co děláš?')); box.appendChild(dr);
  const seller = TR.dir === 'buy' ? q : me, buyer = TR.dir === 'buy' ? me : q;
  const own = ownedBy(seller);
  box.appendChild(el('div', 'tr-lbl', `3. Který předmět (${seller.name})?`));
  const il = el('div', 'tr-items');
  if (!own.length) il.appendChild(el('span', 'inv-empty', `${seller.name} nemá žádné předměty.`));
  own.forEach(id => { const it = ITEM_BY_ID[id]; const b = el('button', `ichip t-${it.tier}` + (TR.item === id ? ' on' : ''), `${it.name} <small>(${it.price}Z)</small>`); b.dataset.item = id;
    b.onclick = () => { TR.item = id; TR.offer = Math.min(buyer.gold, it.price, TRADE_MULT * it.price) || 0; renderTrade(); }; il.appendChild(b); });
  box.appendChild(il);
  if (!TR.item) return;
  box.appendChild(el('div', 'tr-lbl', `4. Nabídka kupujícího (${buyer.name} má ${buyer.gold} 🪙)`));
  const row = el('div', 'tr-offer');
  const inp = el('input'); inp.type = 'number'; inp.min = 0; const cap = TRADE_MULT * ITEM_BY_ID[TR.item].price; inp.max = Math.min(buyer.gold, cap); inp.value = TR.offer; inp.id = 'trade-offer';
  inp.oninput = () => { TR.offer = Math.max(0, Math.min(cap, Math.floor(+inp.value || 0))); if (+inp.value > cap) inp.value = cap; };
  row.appendChild(inp); row.appendChild(el('span', '', `🪙 (cena z karty ${ITEM_BY_ID[TR.item].price}Z · nejvýš <b>${cap}Z</b> = 2×)`));
  const room = hasRoom(buyer, TR.item); if (!room) box.appendChild(el('div', 'item-why', `🚫 ${buyer.name} nemá místo (${invCapTxt()}) – nejdřív musí něco prodat nebo zahodit.`));
  box.appendChild(row);
  const go = el('button', 'btn btn-gold', '📨 Poslat nabídku k potvrzení'); go.id = 'trade-send';
  go.disabled = !room; go.onclick = () => { if (TR.offer > cap) { toast(`Nejvýš ${cap}Z (2× cena z karty).`); return; } if (TR.offer > buyer.gold) { toast(`${buyer.name} nemá dost zlaťáků.`); return; } tradePropose(TR.partner, TR.dir, TR.item, TR.offer); };
  box.appendChild(go);
}

// Starý formát (sloty jako objekt) → v8: seznam nasazených (bez konfliktů), zbytek do brašny.
// v24: starý stav (uložená hra / online) může obsahovat id předmětů, které už ve hře nejsou → zahodit, ať nic nespadne
// v36: uložená hra s 4 nasazenými (starý strop) – přebytek nad EQUIP_MAX do brašny
function sanitizeItems() { if (!S) return;
  (S.players || []).forEach(p => { if (Array.isArray(p.equip)) p.equip = p.equip.filter(id => ITEM_BY_ID[id]); if (Array.isArray(p.bag)) p.bag = p.bag.filter(id => ITEM_BY_ID[id]); });
  if (S.shops) Object.keys(S.shops).forEach(k => { if (Array.isArray(S.shops[k])) S.shops[k] = S.shops[k].filter(id => ITEM_BY_ID[id]); });
  if (S.trade && !ITEM_BY_ID[S.trade.item]) S.trade = null; }
function migrateGear(p) {
  if (!p.bag) p.bag = [];
  if (!Array.isArray(p.equip)) { const old = Object.values(p.equip || {}).filter((v, i, a) => v && a.indexOf(v) === i); p.equip = [];
    old.forEach(id => { if (ITEM_BY_ID[id] && !canWear(p, ITEM_BY_ID[id]) && p.equip.length < equipMaxOf(p) && !loadoutProblem([...p.equip, id], p)) p.equip.push(id); else p.bag.push(id); }); }
  p.equip = p.equip.filter(id => ITEM_BY_ID[id]); p.bag = p.bag.filter(id => ITEM_BY_ID[id] && !p.equip.includes(id));
  if (p.equip.length > equipMaxOf(p)) {
    const keep = [], rest = [], cap = equipMaxOf(p);
    p.equip.forEach(id => { if (keep.length < cap && !loadoutProblem([...keep, id], p)) keep.push(id); else rest.push(id); });
    p.equip = keep; p.bag = p.bag.concat(rest);
  }
}

// ---------- BOJ (v9): bossové na mapě, souboj se 3 kartami, PvP s 1 kartou ----------
const CB = window.GS_COMBAT || { cards: {}, bosses: [] };
// ---------- v67: 7 MAGICKÝCH BYTOSTÍ PRO MÁGY (Klasika + Zmrzlej kraj, NIKDY Oblačné město) ----------
const CREATURE_MAGES = new Set(['zara', 'igiorio', 'josepho', 'varkhon', 'vodicka']); // v73 + Velebníček Vodička
const CREATURE_MAX_MAP = 2, CREATURE_START_ROUND = 2;
const MAGICAL_CREATURES = [
  { id: 'mandrill', bossId: 'mc_mandrill', name: 'Mandrill', img: 'assets/creatures/mandrill.webp', short: 'Bojuje za mága proti bossům (síla = INT, mág neztrácí ❤️; umírá jen při prohře, ne při remíze)', desc: 'Bojuje za mága proti silným bossům silou rovnou mágově Inteligenci (mág v boji neztrácí životy). Pokud prohraje, Mandrill zemře a zmizí (při remíze neumírá).' },
  { id: 'fialovy_demon', bossId: 'mc_fialovy_demon', name: 'Fialový démon', img: 'assets/creatures/fialovy_demon.webp', short: '+1 hod kostkou (d6) na začátku každého souboje', desc: 'Přidává mágovi jeden bonusový hod kostkou (d6) na začátku každého souboje.' },
  { id: 'hloupy_had', bossId: 'mc_hloupy_had', name: 'Hloupý had s parohy', img: 'assets/creatures/hloupy_had.webp', short: '1× každé kolo další šance na NPC úkol (jiná volba / nový hod)', desc: 'Každé kolo dává mágovi jednu další šanci udělat NPC úkol znovu – rozhodnout se jinak nebo házet kostkou znovu.' },
  { id: 'zaba_houby', bossId: 'mc_zaba_houby', name: 'Žába s houbami na zádech', img: 'assets/creatures/zaba_houby.webp', short: 'Magické vzkříšení: po prohře v souboji plné ❤️ a bez postihu pochodů', desc: 'Když mág prohraje souboj, okamžitě se vyléčí do plna a nevztahuje se na něj žádný postih v ubrání pochodů.' },
  { id: 'magicky_kocour', bossId: 'mc_magicky_kocour', name: 'Magický kocour', img: 'assets/creatures/magicky_kocour.webp', short: '1× každé kolo teleport kamkoliv na mapě zdarma', desc: 'Každé kolo může mága 1× zdarma teleportovat kamkoliv na mapě (bez spotřeby pochodu).' },
  { id: 'lesni_golem', bossId: 'mc_lesni_golem', name: 'Lesní golem', img: 'assets/creatures/lesni_golem.webp', short: 'Obrana z Inteligence (+⌊INT/2⌋ k Obraně)', desc: 'Dává mágovi bonus k Obraně rovný polovině jeho Inteligence (např. Inteligence 6 → +3 Obrana).' },
  { id: 'vodni_elemental', bossId: 'mc_vodni_elemental', name: 'Vodní Elementál', img: 'assets/creatures/vodni_elemental.webp', short: 'Dvojnásobný počet nasazených předmětů (4 → 8)', desc: 'Dává mágovi možnost nosit dvojnásobný počet předmětů na sobě.' }
];
const CREATURE_BY_ID = Object.fromEntries(MAGICAL_CREATURES.map(c => [c.id, c]));
const CREATURE_BOSSES = MAGICAL_CREATURES.map(c => ({
  id: c.bossId, isCreature: true, creatureId: c.id, name: c.name, desc: '✨ Magická bytost (2. stupeň) · ' + c.short,
  tier: 2, focus: ['magic', 'combat'], evil: false, psychic: false, loc: null,
  sh: 10, hp: 18, deff: [2, 3, 2], atk: [5, 6, 6],
  rows: { magic: { deff: [2, 3, 2], atk: [5, 6, 6] }, combat: { deff: [2, 3, 2], atk: [5, 6, 6] } },
  specials: [{ n: 'Kouzlo poslušnosti', t: 'Oprávněný mág (Zara, Igiorio, Josepho, Varkhon, Velebníček Vodička; Anchelus Papa při INT > Boj; Olgrich při INT > Charisma a bez žoldáka – buď žoldák, nebo bytost) ji po vítězství sváže a získá její schopnost (max 1 bytost). Ostatní ji mohou zabít jako bosse 2. stupně.' }],
  chaOnly: false, reward: { gp: 2, g: 3, xp: 3, item: 'mid' }, token: c.img, figurine: c.img, image: c.img
}));
const creatureOf = p => (p && p.creature && !isCloud()) ? (CREATURE_BY_ID[p.creature] || null) : null;
function canBindCreature(p) {
  if (!p || isCloud()) return false;
  if (CREATURE_MAGES.has(p.hero)) return true;
  if (p.hero === 'olgrich') return !p.merc && stat(p, 'int') > stat(p, 'cha'); // v73: Olgrich buď žoldák, nebo bytost – ne obojí
  if (p.hero === 'anchelus') return stat(p, 'int') > stat(p, 'boj');
  return false;
}
function creatureBadge(p) {
  const c = creatureOf(p); if (!c) return '';
  return ' · <span class="pc-creature" title="✨ Magická bytost: ' + c.name + ' – ' + c.desc + '"><img class="merc-mini" src="' + c.img + '" alt="">✨ ' + c.name + '</span>';
}
const activeCreatures = () => isCloud() ? [] : CREATURE_BOSSES.filter(b => { const st = S && S.bosses && S.bosses[b.id]; return st && st.active && !st.dead; });
function spawnCreature(creatureId, forceLoc) {
  if (isCloud()) return null;
  if (activeCreatures().length >= CREATURE_MAX_MAP) return null;
  const owned = new Set((S.players || []).map(q => q.creature).filter(Boolean));
  const onMap = new Set(activeCreatures().map(b => b.creatureId));
  let b = null;
  if (creatureId) b = CREATURE_BOSSES.find(x => x.creatureId === creatureId && !onMap.has(x.creatureId));
  else { const pool = CREATURE_BOSSES.filter(x => !owned.has(x.creatureId) && !onMap.has(x.creatureId)); if (pool.length) b = pick(pool); }
  if (!b) return null;
  const occ = new Set([...activeBosses().map(bossLoc), ...S.players.map(q => q.loc)]);
  let loc = forceLoc && BY_ID[forceLoc] ? forceLoc : null;
  if (!loc) { const wild = PLACES.filter(x => !isSettlement(x) && x.type !== 'water' && !occ.has(x.id) && !(isFrozen() && fzFrozenAt(x.id))); if (!wild.length) return null; loc = pick(wild).id; }
  S.bosses = S.bosses || {};
  S.bosses[b.id] = { sh: b.sh, hp: b.hp, dead: false, active: true, loc, for: null, since: S.round, creature: true };
  addLog('✨ Na mapě se objevila magická bytost ' + b.name + ' (2. stupeň) – ' + BY_ID[loc].name + '.', true);
  return b;
}
function creatureRoundStart() {
  if (isCloud() || S.round < CREATURE_START_ROUND) return [];
  const curN = activeCreatures().length;
  if (curN >= CREATURE_MAX_MAP) return [];
  const out = [];
  if (curN === 0 || Math.random() < 0.6) { const b = spawnCreature(); if (b) out.push(b); }
  return out;
}
function frogRevive(p) {
  if (!p || isCloud() || p.creature !== 'zaba_houby') return null;
  p.hp = MAX_HP; p.restPending = false;
  if (S && p === cur()) S.noMount = false;
  addLog('🍄 Žába s houbami na zádech: magické vzkříšení pro ' + p.name + ' – plné životy (' + MAX_HP + ' ❤️) a bez postihu pochodů!', true);
  return '🍄 <b>Žába s houbami – magické vzkříšení!</b> Okamžitě se léčíš do plna (' + MAX_HP + ' ❤️) bez postihu v ubrání pochodů.';
}
const snakeReady = p => !!p && !isCloud() && p.creature === 'hloupy_had' && p.snakeR !== S.round;
function npcSnakeRetry() {
  const p = cur(); if (!S.npc || !S.npc.res || !snakeReady(p) || S.npc.snakeUsed) return;
  const sn = S.npc.snap;
  if (sn) { p.gold = sn.gold; p.xp = sn.xp; p.level = sn.level; p.gp = sn.gp; p.hp = sn.hp; p.karma = sn.karma; p.blessing = sn.blessing; p.restPending = sn.restPending; p.quests = (sn.quests || []).map(q => Object.assign({}, q)); p.status = (sn.status || []).map(x => Object.assign({}, x)); }
  p.snakeR = S.round; S.npc.snakeUsed = true; S.npc.pick = null; S.npc.res = null; S.npc.offer = null; S.npc.op = null; S.npc.hideAsk = null;
  addLog('🐍 ' + p.name + ' využil Hloupého hada s parohy – druhá šance na NPC úkol (jiná volba nebo nový hod)!', true);
  renderAll(); save(); renderNpcChoices(); renderNpcStage();
}
const catReady = p => !!p && !isCloud() && p.creature === 'magicky_kocour' && p.catR !== S.round;
function catWhy(p, to) {
  if (!p || isCloud() || p.creature !== 'magicky_kocour') return 'Teleportovat kocourem může jen mág s Magickým kocourem.';
  if (to && to === p.loc) return 'Tady už stojíš.';
  if (to && fzVillageBlock(to)) return '🧊 Guldarin zuří: toto kolo nelze cestovat do vesnic.';
  if (to && wheelRoadBlock(p, to)) return '🎡 Zasněžené cesty: nezaplatil jsi 3 🪙 – toto kolo do vesnic nesmíš.';
  if (to && taxWhy(p, to)) return taxWhy(p, to);
  if (!catReady(p)) return '🐈‍⬛ Magický kocour už tě toto kolo teleportoval – znovu příští kolo.';
  if (S.dayStay || S.hitched || S.bedTurn) return 'V tomto tahu už se nehýbe.';
  if (shipOf(p)) return 'Na palubě lodi se teleportovat nedá – počkej do přístavu.';
  return null;
}
function catTeleportTo(id) {
  if (finaleBlock()) return;
  const p = cur();
  if (S.combat) { toast('Nejdřív dokonči souboj.'); openCombat(); return; }
  if (S.pending) { toast('Nejdřív dokonči hod kostkou.'); openPanel(S.pending.loc); return; }
  if (S.evq) { maybeEvq(); return; }
  if (!BY_ID[id]) return;
  const why = catWhy(p, id); if (why) { toast(why); return; }
  const from = BY_ID[p.loc];
  if (window.Juice) { Juice._move = Juice._move || {}; Juice._move[pidx(p)] = { from: from.id, to: id, kind: 'fly' }; }
  p.catR = S.round; p.loc = id; lastResult = null;
  S.canUse = usesLeft() > 0; S.lock = S.canUse ? null : 'cap';
  addLog('🐈‍⬛ Magický kocour teleportoval mága ' + p.name + ': ' + from.name + ' → ' + BY_ID[id].name + ' (zdarma, bez pochodu).', true);
  const vx = [visitEvent(p, BY_ID[id]), titleIncome(p, BY_ID[id]), rumorVisit(p, BY_ID[id]), claimVisit(p, BY_ID[id]), orcVisit(p, id), wheelQuestVisit(p, id), gruptaVisit(p, id), lawsuitVisit(p, BY_ID[id])].filter(Boolean).join('<br>');
  keeperBonus(); const qd = completeQuests(p); renderAll(); save(); openPanel(p.loc);
  lastResult = '<div class="ev-free">🐈‍⬛ <b>Magický kocour – teleport:</b> ' + from.name + ' → <b>' + BY_ID[id].name + '</b> (zdarma, bez pochodu).</div>' + (vx ? '<div class="ev-free">' + vx + '</div>' : '') + (qd || '');
  renderPanel(); if (qd) toast('✅ Úkol splněn!'); maybeEvq();
}
function bindCreatureChoice(accept) {
  const C = S.combat; if (!C || !C.bindOffer) return;
  const p = cur(), cid = C.bindOffer, nc = CREATURE_BY_ID[cid], oc = creatureOf(p); C.bindOffer = null;
  if (accept && nc) {
    p.creature = cid;
    addLog('✨ ' + p.name + ' svázal kouzlem poslušnosti bytost ' + nc.name + (oc ? ' (nahradil ' + oc.name + ')' : '') + '.', true);
    C.summary = (C.summary ? C.summary + '<br>' : '') + '✨ <b>Kouzlo poslušnosti:</b> získáváš bytost <b>' + nc.name + '</b>!';
  } else {
    addLog('✨ ' + p.name + ' si ponechal svou stávající bytost (' + (oc ? oc.name : 'žádnou') + ').');
    C.summary = (C.summary ? C.summary + '<br>' : '') + '✨ Ponecháváš si bytost <b>' + (oc ? oc.name : '') + '</b>.';
  }
  save(); renderAll(); renderCombat();
}
const BOSS_BY_ID = Object.fromEntries([...CB.bosses, ...CREATURE_BOSSES].map(b => [b.id, b]));
const TIER_NAME = { 1: 'Úroveň I', 2: 'Úroveň II', 3: 'Úroveň III' };
const FOCUS_NAME = { combat: '⚔️ bojový', charisma: '💬 charismatický', magic: '🔮 magický' };
const FOCUS_BONUS = 1;
const focusList = b => Array.isArray(b.focus) ? b.focus : [b.focus || 'combat'];
const focusName = b => focusList(b).map(f => FOCUS_NAME[f] || f).join(' + ');
let FORCE_CARDS = null, FORCE_LOOT = null; // testovací háčky
function bossState(id) { S.bosses = S.bosses || {}; const b = BOSS_BY_ID[id]; return S.bosses[id] = S.bosses[id] || { sh: b.sh, hp: b.hp, dead: false, active: false, loc: null }; }
// v9b: bossové na začátku nejsou na mapě. Od 2. kola (po skončení 1. kola) je ve hře 1 boss na hráče,
// vybraný podle levelu hrdiny (L1–2 úroveň I, L3–5 II, L6+ III) a jeho zaměření (Finn & Bruine: jakékoli).
// Poražený boss je na začátku dalšího kola nahrazen novým podle stejného pravidla (pro téhož hráče).
const BOSS_START_ROUND = 2, BOSSES_PER_PLAYER = 1;
const tierForLevel = L => L <= 2 ? 1 : L <= 5 ? 2 : 3;
const FOCUS_OF_ROLE = { mage: 'magic', diplomat: 'charisma', hybrid: null, vampire: null, demigod: null };
const focusOfHero = p => FOCUS_OF_ROLE[roleOf(p)] !== undefined ? FOCUS_OF_ROLE[roleOf(p)] : 'combat';
const activeBosses = () => isCloud() ? [] : [...bossList(), ...CREATURE_BOSSES].filter(b => { const st = S.bosses && S.bosses[b.id]; return st && st.active && !st.dead; });
const bossLoc = b => (S.bosses && S.bosses[b.id] && S.bosses[b.id].loc) || null;
const bossAt = locId => activeBosses().find(b => bossLoc(b) === locId);
function spawnBossFor(pi) {
  const p = S.players[pi], t = tierForLevel(p.level || 1), f = focusOfHero(p);
  const taken = id => S.bosses && S.bosses[id] && (S.bosses[id].active || S.bosses[id].dead);
  const free = CB.bosses.filter(b => !taken(b.id));
  let cand = free.filter(b => b.tier === t && (!f || focusList(b).includes(f)));
  if (!cand.length) cand = free.filter(b => b.tier === t);
  if (!cand.length) cand = free.filter(b => Math.abs(b.tier - t) === 1);
  if (!cand.length) cand = free;
  if (!cand.length) return null;
  const b = pick(cand), occ = new Set([...activeBosses().map(bossLoc), ...S.players.map(q => q.loc)]);
  let loc = b.loc;
  if (occ.has(loc)) { const D = distances(p.loc), wild = PLACES.filter(x => !isSettlement(x) && !occ.has(x.id));
    const far = wild.filter(x => D[x.id] >= 2 && D[x.id] <= 4); loc = (far.length ? pick(far) : wild.length ? pick(wild) : pick(PLACES.filter(x => !occ.has(x.id)))).id; }
  S.bosses = S.bosses || {}; S.bosses[b.id] = { sh: b.sh, hp: b.hp, dead: false, active: true, loc, for: pi, since: S.round };
  addLog(`👹 Do hry vstupuje boss ${b.name} (${TIER_NAME[b.tier]}, ${focusName(b)}) – ${BY_ID[loc].name}. Přišel kvůli hrdinovi ${p.name} (level ${p.level || 1}).`, true);
  return b;
}
// v19: návrat bossů – poražený boss (vítězstvím hrdiny) se po BOSS_RESPAWN kolech vrátí na SVÉ místo s plnými štíty i životy a plnou odměnou.
// Uprchlý boss (útěk) se nevrací. Je-li jeho místo zrovna obsazené jiným bossem, počká, až se uvolní.
const BOSS_RESPAWN = 8;
const respawnLoc = b => b.loc;
function pendingRespawns() { return bossList().filter(b => { const st = S.bosses && S.bosses[b.id]; return st && st.dead && st.back != null; }); }
function bossRespawnAt(locId) { return pendingRespawns().find(b => respawnLoc(b) === locId) || null; }
function bossRespawnTick() {
  const out = [];
  pendingRespawns().forEach(b => { const st = S.bosses[b.id], loc = respawnLoc(b);
    if (S.round < st.back || !BY_ID[loc] || bossAt(loc)) return;
    S.bosses[b.id] = { sh: b.sh, hp: b.hp, dead: false, active: true, loc, for: null, since: S.round, returns: (st.returns || 0) + 1 };
    addLog(`👹↻ Boss ${b.name} se vrátil na své místo – ${BY_ID[loc].name} (${TIER_NAME[b.tier]}, plné štíty i životy, plná odměna).`, true);
    out.push(b); });
  if (out.length) setTimeout(() => toast(`👹↻ Vrátil${out.length > 1 ? 'i' : ''} se: ${out.map(b => b.name).join(', ')}`), 700);
  return out;
}
// ADDITIONS 22: Čas na lov – 3 bossové navíc (stupeň I, II, III) na náhodných horských lokacích; zůstávají na mapě podle běžných pravidel (nejsou vázaní na hráče)
function huntSpawn(tiers) {
  S.bosses = S.bosses || {}; const out = [];
  const occ = () => new Set([...activeBosses().map(bossLoc), ...pendingRespawns().map(respawnLoc)]);
  tiers.forEach(t => {
    const st = id => S.bosses[id];
    let cand = CB.bosses.filter(b => b.tier === t && !st(b.id));                          // nejlépe bossové, kteří ještě ve hře nebyli
    if (!cand.length) cand = CB.bosses.filter(b => b.tier === t && st(b.id) && !st(b.id).active && st(b.id).back == null); // jinak kdokoli, kdo není na mapě
    if (!cand.length) return;
    const O = occ(), mt = shuffle(PLACES.filter(x => x.type === 'mountain' && !O.has(x.id)));
    const wild = shuffle(PLACES.filter(x => !isSettlement(x) && x.type !== 'water' && !O.has(x.id)));
    const L = mt[0] || wild[0]; if (!L) return;
    const b = pick(cand); S.bosses[b.id] = { sh: b.sh, hp: b.hp, dead: false, active: true, loc: L.id, for: null, since: S.round, hunt: true }; out.push(b);
    addLog(`🏹 Čas na lov: v horách (${L.name}) se objevil boss ${b.name} (${TIER_NAME[b.tier]}, ${focusName(b)}).`, true); });
  if (S.event) S.event.hunt = out.map(b => b.id);
  return out;
}
function bossRoundStart() {
  if (isCloud()) return []; // v52 Oblačné město zatím bez bossů
  bossRespawnTick();
  if (S.round < BOSS_START_ROUND) return [];
  S.bossSlots = S.bossSlots || {}; const out = [];
  S.players.forEach((p, i) => { const have = S.bossSlots[i] || [];
    const alive = have.filter(id => S.bosses[id] && !S.bosses[id].dead);
    while (alive.length < BOSSES_PER_PLAYER) { const b = spawnBossFor(i); if (!b) break; alive.push(b.id); out.push(b); }
    S.bossSlots[i] = alive; });
  const cr = creatureRoundStart();
  if (out.length) setTimeout(() => toast(`👹 Do hry vstoupil${out.length > 1 ? 'i' : ''} boss${out.length > 1 ? 'ové' : ''}: ${out.map(b => b.name).join(', ')}`), 400);
  if (cr.length) setTimeout(() => toast('✨ Magická bytost na mapě: ' + cr.map(b => b.name).join(', ')), 900);
  return [...out, ...cr];
}
// v13 Olgrich útočí Charismou nebo Inteligencí: proti bossovi zaměřenému na magii Inteligencí, na charisma Charismou, jinak tou vyšší (při rovnosti Charismou).
function atkKeyOf(p, b) { const r = roleOf(p); if (r === 'vampire') { const f = b ? focusList(b) : [];
    if (f.includes('magic') && !f.includes('charisma')) return 'int'; if (f.includes('charisma') && !f.includes('magic')) return 'cha';
    return stat(p, 'int') > stat(p, 'cha') ? 'int' : 'cha'; }
  if (r === 'demigod') { const f = b ? focusList(b) : []; // v27 Anchelus: proti magickému bossovi Inteligencí, proti bojovému Bojem, jinak silnější z obou
    if (f.includes('magic') && !f.includes('combat')) return 'int'; if (f.includes('combat') && !f.includes('magic')) return 'boj';
    return stat(p, 'int') > stat(p, 'boj') ? 'int' : 'boj'; }
  return r === 'mage' ? 'int' : r === 'diplomat' ? 'cha' : combatKey(p); }
const approachOf = (p, b) => ({ int: 'magic', cha: 'charisma' }[atkKeyOf(p, b)] || 'combat');
const focusMatch = (p, b) => focusList(b).includes(approachOf(p, b));
const APPROACH_NAME = { combat: '⚔️ Boj', magic: '🔮 Magie', charisma: '💬 Charisma' };
const SEA_PORTS = ['cernovod', 'sedy_pristav', 'palmova_zatoka', 'rybarska_osada'];
const bossRow = (b, ap) => (b.rows && (b.rows[ap] || b.rows.combat || b.rows[focusList(b)[0]])) || { deff: b.deff, atk: b.atk };
function rewardLine(b) { const r = b.reward || {}, x = [`${r.gp} 🔷 GB`, `${r.g} 🪙`, `${r.xp} zk.`];
  if (r.item) x.push(`1/3 šance na předmět (${TIER[r.item].n.toLowerCase()})`); if (r.trophy) x.push(`trofej ${r.trophy.n} (${r.trophy.v} 🪙)`);
  if (r.potion) x.push('léčivý lektvar'); if (r.heal) x.push('plné vyléčení'); if (r.uncurse) x.push('sejme kletby'); if (r.karma) x.push(`+${r.karma} karma`);
  if (r.cha_karma) x.push('+1 karma za vítězství Charismatem'); if (r.magic_karma) x.push('+1 karma za vítězství magií');
  if (r.win_combat === 'potion') x.push('lektvar za vítězství Bojem'); if (r.win_combat === 'gold1') x.push('+1 🪙 za vítězství Bojem'); if (r.win_magic === 'heal1') x.push('+1 ❤️ za vítězství magií');
  [r.cha_text, r.win_magic_text, r.extra].filter(Boolean).forEach(t => x.push(t)); return x.join(' · '); }
const specHTML = b => (b.specials || []).map(s => `<div class="cb-spec">✴️ <b>${s.n}:</b> ${s.t}</div>`).join('');
const rowsHTML = b => Object.entries(b.rows || {}).length > 1 ? Object.entries(b.rows).map(([k, r]) => `${APPROACH_NAME[k]}: obrana <b>${r.deff.join(' / ')}</b> · útok <b>${r.atk.join(' / ')}</b>`).join('<br>') : `Obrana po kolech <b>${bossRow(b).deff.join(' / ')}</b> · Útok <b>${bossRow(b).atk.join(' / ')}</b>`;
const CARD_BY_ID = Object.fromEntries(Object.values(CB.cards).flat().map(c => [c.id, c]));
const cardLite = c => { const o = Object.assign({}, c); delete o.image; return o; };
const cardImg = c => (CARD_BY_ID[c.id] || {}).image || '';
function cardPool(p) { return (CB.cards[p.hero] || []).filter(c => !(c.once && (p.usedCards || []).includes(c.id))); }
function drawCards(p, n) {
  const pool = cardPool(p);
  if (FORCE_CARDS) { const f = FORCE_CARDS.map(id => pool.find(c => c.id === id)).filter(Boolean); FORCE_CARDS = FORCE_CARDS.filter(id => !f.some(c => c.id === id)); if (!FORCE_CARDS.length) FORCE_CARDS = null; if (!f.length) return shuffle(pool).slice(0, n).map(cardLite); const rest = shuffle(pool.filter(c => !f.includes(c))); return [...f, ...rest].slice(0, n).map(cardLite); }
  return shuffle(pool).slice(0, n).map(cardLite);
}
function bossBar(b, st) {
  return `<div class="cb-bars"><div class="cb-bar sh" data-juice="boss-sh" data-v="${st.sh}" data-max="${b.sh}" title="Štíty"><i style="width:${st.sh / b.sh * 100}%"></i><span>🛡️ Štíty ${Math.max(0, st.sh)}/${b.sh}</span></div>
    <div class="cb-bar hp" data-juice="boss-hp" data-v="${st.hp}" data-max="${b.hp}" title="Životy"><i style="width:${Math.max(0, st.hp) / b.hp * 100}%"></i><span>❤️ Životy ${Math.max(0, st.hp)}/${b.hp}</span></div></div>`;
}
function bossInfoHTML(b) {
  const st = bossState(b.id);
  return `<div class="cb-tier t${b.tier}">${TIER_NAME[b.tier]} · ${focusName(b)}</div>${bossBar(b, st)}
    <div class="cb-stats">${rowsHTML(b)} <small>(+ 🎲)</small></div>
    ${b.chaOnly ? '<div class="cb-chaonly">💬 Jen Charismou – silou ani magií je neporazíš.</div>' : ''}${specHTML(b)}${b.lore ? `<div class="cb-lore">„${b.lore}“</div>` : ''}
    ${st.for != null && S.players[st.for] ? `<div class="cb-for">Přišel kvůli: <b>${S.players[st.for].name}</b> (od ${st.since}. kola)</div>` : ''}${st.returns ? `<div class="cb-for">↻ Vrátil se na své místo (${st.returns}. návrat, od ${st.since}. kola)</div>` : ''}
    <div class="cb-rew">Odměna: ${rewardLine(b)}</div>`;
}
ABILITIES.boss = { name: 'Boss', icon: '👹', combat: true, text: 'Souboj s bossem: 3 kola, v každém jedna náhodná bojová karta.',
  req: (p, loc) => { if (p.hp <= 0) return 'Jsi vyčerpaný.'; const b = loc && bossAt(loc.id); return chaOnlyWhy(p, b); } };
// v14: někteří diplomatičtí bossové jdou porazit jen Charismou (b33 Bruclík a Firebeard)
function chaOnlyWhy(p, b) { return b && b.chaOnly && approachOf(p, b) !== 'charisma' ? `${b.name}: s nimi se dá utkat jen Charismou (diplomaté, Olgrich).` : null; }
// Souboj s bossem
function heroCtx(p, b, opts) {
  const useWolf = !!(opts && opts.wolf && b && !b.chaOnly);
  const mc = useWolf ? null : mercOf(p), useMerc = !!(mc && (mc.type === 'combat' || mc.type === 'magic') && b && !b.chaOnly);
  const fList = b ? focusList(b) : [];
  const useMandrill = !useWolf && !useMerc && !isCloud() && p.creature === 'mandrill' && !!b;
  const ap = useWolf ? 'combat' : useMerc ? (fList.includes('combat') && !fList.includes('magic') ? 'combat' : fList.includes('magic') && !fList.includes('combat') ? 'magic' : (mc.type === 'magic' ? 'magic' : 'combat')) : useMandrill ? 'magic' : approachOf(p, b);
  const chaV = stat(p, 'cha'), intV = stat(p, 'int');
  const atkV = useWolf ? wolfPower(p) : useMerc ? chaV : useMandrill ? intV : Math.max(0, stat(p, atkKeyOf(p, b)) - (atkKeyOf(p, b) === 'boj' ? fightBoj(p) : 0));
  const defV = useWolf ? Math.max(1, stat(p, 'obr')) : useMerc ? Math.max(stat(p, 'obr'), chaV) : useMandrill ? intV : stat(p, 'obr');
  const atkN = useWolf ? 'Věrný vlk (Boj −1)' : useMerc ? (ap === 'magic' ? 'Magie žoldáka (Cha)' : 'Boj žoldáka (Cha)') : useMandrill ? 'Mandrill (Int)' : STAT_NAME[atkKeyOf(p, b)];
  return { name: useWolf ? 'Věrný vlk (' + p.name + ')' : p.name, hp: (useMandrill || useWolf) ? MAX_HP : p.hp, maxHp: MAX_HP, atk: atkV, eggPen: 0, atkName: atkN, def: defV, approach: ap, fastSaber: p.hero === 'silvia' && !useMerc && !useMandrill && !useWolf, wolf: useWolf ? { name: 'Krvavý Dráp (Věrný vlk)', img: ASSETS.hargan_wolf } : null, merc: useMerc ? { id: mc.id, name: mc.name, img: mc.img, type: mc.type } : null, mandrill: useMandrill ? CREATURE_BY_ID.mandrill : null,
    focus: (b && fList.includes(ap)) ? FOCUS_BONUS : 0, potions: p.potions || 0, fear: !!useFear(p), gold: p.gold, karma: p.karma || 0, side: p.side, horse: hasMount(p),
    atSea: SEA_PORTS.includes(p.loc), intel: stat(p, 'int'), cha: stat(p, 'cha'), ranged: (p.equip || []).some(id => ITEM_BY_ID[id] && ITEM_BY_ID[id].ranged),
    bag: (p.bag || []).map(id => ({ id, name: ITEM_BY_ID[id].name, price: ITEM_BY_ID[id].price || 1 })), shell: isShell(p), vampire: roleOf(p) === 'vampire' };
}
const SHIELD_QUIPS = ['Zase se rveme? Já jsem byl stvořen pro trůn, ne pro modřiny.', 'Mohl bys mě aspoň jednou vyleštit, než do mě necháš mlátit?', 'Tohle je pod mou královskou úroveň.', 'Až budu králem, tohle si zapíšu.', 'Kryj se! Teda… kryj mě!', 'Já to říkal. Já to vždycky říkám.'];
function startBossFight(p, b) {
  const co = chaOnlyWhy(p, b); if (co) { toast(co); return; }
  const st = bossState(b.id), town = isSettlement(BY_ID[p.loc]);
  const hand = drawCards(p, 4), cards = hand.slice(0, 3);
  if (orcFx('pakt_temnoty') && sideOf(p) !== 'evil') { const m = a => a.map(x => Math.round(x * 4 / 3)); // v29 Pakt Temnoty: boss o 1/3 silnější
    b = Object.assign({}, b, { atk: m(b.atk), deff: m(b.deff), rows: b.rows ? Object.fromEntries(Object.entries(b.rows).map(([k, r]) => [k, { deff: m(r.deff), atk: m(r.atk) }])) : b.rows });
    addLog(`🌑 Pakt Temnoty: ${b.name} má podporu temných bytostí – útok i obrana o 1/3 vyšší.`); }
  const F = GSCombat.newFight({ hero: heroCtx(p, b), boss: b, sh: st.sh, hp: st.hp, cards, town });
  if (!isCloud() && p.creature === 'fialovy_demon') { const dr = nextRoll(); F.demonBonus = dr; F.log.unshift('😈 Fialový démon: +' + dr + ' (bonusový hod kostkou na začátku souboje)!'); addLog('😈 Fialový démon přidává mágovi ' + p.name + ' +' + dr + ' (hod kostkou na začátku souboje).'); }
  if (bratBonus(p) === 'dice') { F.m.rollMod += 2; addLog(`🗡️ Bratrstvo stínů: ${p.name} má +2 ke hodům v boji.`); }
  if (knightDice(p)) { F.m.rollMod += knightDice(p); F.log.unshift(`🐦 Rytíř Drozd: +${knightDice(p)} ke všem hodům v tomto boji.`); }
  F.extra = hand[3] || null;
  S.combat = { type: 'boss', boss: b.id, F, lines: [], hp0: p.hp, mandrill: !!F.hero.mandrill, mageHp0: p.hp };
  addLog(`⚔️ ${p.name} vyzval na souboj ${b.isCreature ? 'magickou bytost' : 'bosse'} ${b.name} (${BY_ID[p.loc].name})${F.hero.merc ? ' – za hrdinu bojuje žoldák ' + F.hero.merc.name + ' (útok/obrana ' + F.hero.atk + ')' : F.hero.mandrill ? ' – za mága bojuje Mandrill (síla/obrana ' + F.hero.atk + ', mág neztrácí životy)' : ''}.`);
  if (p.hero === 'rubio') addLog(`🛡️👁️ Štít Bastard: „${pick(SHIELD_QUIPS)}“`);
  save(); openCombat();
}
function combatSfxRole() { // v38: nahrávka podle role, pokud pro ni existuje (teď diplomat)
  const C = S && S.combat; if (!C || !window.Juice || !Juice.ROLE_COMBAT_SFX) return null;
  const roles = C.type === 'pvp' ? [roleOf(S.players[C.a]), roleOf(S.players[C.b])] : [roleOf(cur())];
  return roles.find(r => Juice.ROLE_COMBAT_SFX[r]) || null;
}
function combatSfxKey() {
  const C = S && S.combat; if (!C) return null;
  return C.type === 'pvp' ? 'pvp:' + C.a + ':' + C.b + ':' + ((C.ca && C.ca.id) || '') + ':' + ((C.cb && C.cb.id) || '') : 'boss:' + (C.boss || '') + ':' + S.cur + ':' + S.round;
}
function playCombatRoleSfx() {
  const r = combatSfxRole(); if (!r || !window.Juice || !Juice.playCombatRole) return;
  Juice.playCombatRole(r, combatSfxKey());
}
function canGruptaKnife() {
  const C = S && S.combat; if (!C || C.knifeUsed) return false;
  if (C.type === 'boss') {
    const p = cur(), F = C.F;
    return !!p && GRUPTA_HEROES.has(p.hero) && !C.recruit && !!F && F.r === 0 && !F.done && !C.rr;
  }
  if (C.type === 'pvp') {
    const A = S.players[C.a], B = S.players[C.b];
    if (!A || !B || !GRUPTA_HEROES.has(A.hero) || C.done || (C.finale && C.ex > 1)) return false;
    if (isFrozen() || (isCloud() && clTeamOf(A) === clTeamOf(B))) return false;
    return true;
  }
  return false;
}
function gruptaKnifeThrow() {
  if (!canGruptaKnife()) return false;
  const C = S.combat; C.knifeUsed = true;
  if (window.Juice) Juice.play('slash');
  if (C.type === 'boss') {
    const p = cur(), F = C.F, b = F.boss;
    const s = Math.min(Math.max(0, b.sh), GRUPTA_KNIFE_BOSS), rem = GRUPTA_KNIFE_BOSS - s;
    b.sh -= s; b.hp = Math.max(0, b.hp - rem);
    const detail = s && rem ? `${s} do štítů, ${rem} do životů` : s ? `${s} do štítů` : `${rem} do životů`;
    F.log.push(`🗡️ <b>Grupta hodil nůž před bojem:</b> −${GRUPTA_KNIFE_BOSS} zranění (${detail}; zbývá 🛡️ ${b.sh}, ❤️ ${b.hp}).`);
    addLog(`🗡️ ${p.name} hodil před bojem nůž na ${b.name}: −${GRUPTA_KNIFE_BOSS} zranění (${detail}).`, true);
    if (b.hp <= 0) {
      F.done = true; F.result = 'win';
      F.log.push(`🏆 <b>${b.name} padl hned po Gruptově hodu nožem!</b>`);
      finishBossFight();
    }
    save(); renderAll(); renderCombat(); return true;
  }
  if (C.type === 'pvp') {
    const A = S.players[C.a], B = S.players[C.b], hp0 = B.hp;
    B.hp = Math.max(1, B.hp - GRUPTA_KNIFE_PVP);
    const dmg = hp0 - B.hp;
    C.lines.push(`🗡️ <b>${A.name} hodil nůž před bojem na ${B.name}:</b> −${dmg} ❤️ (zbývá ${B.hp}/${MAX_HP} ❤️).`);
    addLog(`🗡️ ${A.name} hodil před soubojem nůž na ${B.name}: −${dmg} ❤️.`, true);
    save(); renderAll(); renderCombat(); return true;
  }
  return false;
}
function openCombat() { if (!S.combat) return; closePanel(true); renderCombat(); $('combat').classList.remove('hidden'); playCombatRoleSfx(); }
function renderCombat() {
  const C = S.combat, box = $('combat-body'); if (!C) return;
  if (C.type === 'pvp') return renderPvp();
  const F = C.F, b = BOSS_BY_ID[C.boss], p = cur(), st = { sh: F.boss.sh, hp: F.boss.hp };
  const c = F.done ? F.cards[F.r - 1] : F.cards[F.r];
  box.innerHTML = `<div class="cb-top">
      <div class="cb-boss" data-juice="boss"><img src="${b.image}" alt="${b.name}">${C.finale ? '<div class="cb-fin">🏁 FINÁLNÍ VÝZVA – boss 3. stupně</div>' : ''}<div class="cb-name">👹 ${b.name}</div><div class="cb-desc">${b.desc}</div>
        <div class="cb-tier t${b.tier}">${TIER_NAME[b.tier]} · ${focusName(b)}</div>${bossBar(b, st)}
        <div class="cb-stats">${APPROACH_NAME[F.hero.approach]}: obrana ${F.boss.deff.join('/')} · útok ${F.boss.atk.join('/')} + 🎲</div>${specHTML(b)}</div>
      <div class="cb-card">${c ? `<img id="cb-card-img" src="${cardImg(c)}" alt="${c.name}" title="${c.name}">${c.txt ? `<div class="cb-cardtxt">✨ ${c.txt}</div>` : ''}` : ''}
        <div class="cb-cardrow">${F.cards.map((x, i) => `<span class="cb-mini ${i < F.r ? 'used' : i === F.r && !F.done ? 'now' : ''}" title="${x.name} (+${x.att}/+${x.deff})${x.once ? ' · 1× za hru' : ''}${x.txt ? ' – ' + x.txt : ''}">${i + 1}. ${x.name}${x.once ? ' ①' : ''}</span>`).join('')}</div></div>
      <div class="cb-hero" data-juice="hero"><img src="${ASSETS[heroById(p.hero).img]}" alt=""><div class="cb-name">${p.name}</div>
        <div class="cb-bars"><div class="cb-bar hp hero" data-juice="hero-hp" data-v="${F.hero.hp}" data-max="${MAX_HP}"><i style="width:${F.hero.hp / MAX_HP * 100}%"></i><span>❤️ ${F.hero.hp}/${MAX_HP}</span></div></div>
        ${F.hero.merc ? `<div class="cb-merc"><img src="${F.hero.merc.img}" alt=""><span>🛡️ Bojuje žoldák <b>${F.hero.merc.name}</b></span></div>` : ''}${F.hero.mandrill ? `<div class="cb-creature"><img src="${F.hero.mandrill.img}" alt=""><span>🐒 Bojuje <b>Mandrill</b> (mág neztrácí ❤️)</span></div>` : ''}${F.hero.wolf ? `<div class="cb-wolf"><img src="${F.hero.wolf.img}" alt=""><span>🐺 Bojuje <b>Věrný vlk</b> (Boj ${F.hero.atk}, Hargan neztrácí ❤️)</span></div>` : ''}
        <div class="cb-stats">Útok: ${F.hero.atkName} <b>${F.hero.atk}</b>${F.hero.focus ? ` (+${F.hero.focus} zaměření)` : ''}<br>Obrana <b>${F.hero.def}</b>${F.m.def ? ` +${F.m.def}` : ''}${F.m.buffer ? ` · pohltí ${F.m.buffer}` : ''}${F.m.dodge ? ' · 💨 úhyb' : ''}</div></div></div>
    <div class="cb-log" id="cb-log">${F.log.map(l => `<div>${l}</div>`).join('')}</div>`;
  const act = el('div', 'cb-act');
  if (C.rr) { // v37 Zyrasha – Pod kamenem: rozhodnutí o opakování hodu
    act.appendChild(el('div', 'cb-rr', `🪨 <b>${C.rr.card}</b>: tvůj hod byl <b>${C.rr.v}</b>. Můžeš ho <b>jednou zopakovat</b> (boss i osud zůstávají, hodnotí se celé kolo znovu).`));
    act.appendChild(makeDie({ id: 'cb-rr-die', wrapId: 'cb-rr-wrap', label: '🪨 Klepni a zopakuj hod', onRoll: v => combatReroll(v) }));
    const kp = el('button', 'btn btn-dark', 'Nechat původní hod'); kp.id = 'cb-rr-keep'; kp.onclick = () => combatKeep(); act.appendChild(kp);
  } else if (!F.done) {
    const offs = GSCombat.offers(F), must = GSCombat.needsChoice(F);
    if (offs.length) { const ob = el('div', 'cb-offers'); offs.forEach(o => { const bt = el('button', 'btn ' + (o.req ? 'btn-gold' : 'btn-dark'), o.label); bt.dataset.offer = o.id; bt.onclick = () => combatChoose(o.id); ob.appendChild(bt); }); act.appendChild(ob); }
    if (c && (c.fx || []).some(f => f.t === 'cycle_card') && F.extra && F.cycledR !== F.r) {
      const cy = el('button', 'btn btn-gold', `📜 Kouzlo Slov: vyměnit za ${F.extra.name} (+${F.extra.att}/+${F.extra.deff})`);
      cy.id = 'cb-cycle'; cy.onclick = () => combatCycleCard(); act.appendChild(cy);
    }
    if (!must) act.appendChild(makeDie({ id: 'cb-die', wrapId: 'cb-die-wrap', label: `👆 Kolo ${F.r + 1}/${F.cards.length}: klepni a hoď (boss hází současně, 🎲 osud spouští jeho zvláštnosti)`, onRoll: v => combatRoll(v) }));
    if (canGruptaKnife()) { const kn = el('button', 'btn btn-gold', `🗡️ Hodit nůž (−${GRUPTA_KNIFE_BOSS} ❤️)`); kn.id = 'cb-knife'; kn.title = 'Grupta: před 1. kolem boje může hodit nůž a způsobit bossovi 4 zranění (1× za boj).'; kn.onclick = () => gruptaKnifeThrow(); act.appendChild(kn); }
    const pot = el('button', 'btn btn-dark', `🧪 Lektvar (${F.hero.potions})`); pot.id = 'cb-potion'; pot.disabled = F.potionUsed || !F.hero.potions || F.hero.hp >= MAX_HP;
    pot.title = 'Léčivý lektvar: +4 životy, vyléčí Otravu a Nákazu. Max 1 za boj.'; pot.onclick = () => combatDrink(); act.appendChild(pot);
  } else {
    const head = { win: `🏆 Vítězství nad bossem ${b.name}!`, loss: '☠️ Prohra – padl jsi.', timeout: `⏳ ${b.name} přežil – jeho zranění zůstávají.`,
      left: `🤝 Dohoda s bossem ${b.name} – odcházíš.`, fled: `💨 ${b.name} utekl!`, draw: `🍺 Remíza s bossem ${b.name}.`, passed: `🙏 ${b.name} tě nechal projít.` }[F.result];
    act.appendChild(el('div', `cb-result ${F.result}`, `<b>${head}</b>${C.summary ? '<br>' + C.summary : ''}`));
    if (C.bindOffer) { const nc = CREATURE_BY_ID[C.bindOffer], oc = creatureOf(p), brow = el('div', 'creature-bind-row'); const b1 = el('button', 'btn btn-cat', '✨ Svázat ' + nc.name + (oc ? ' (vyměnit za ' + oc.name + ')' : '')); b1.id = 'cb-bind-yes'; b1.onclick = () => bindCreatureChoice(true); const b2 = el('button', 'btn btn-dark', 'Ponechat si ' + (oc ? oc.name : 'stávající')); b2.id = 'cb-bind-no'; b2.onclick = () => bindCreatureChoice(false); brow.appendChild(b1); brow.appendChild(b2); act.appendChild(brow); } else { const ok = el('button', 'btn btn-gold', 'Pokračovat'); ok.id = 'cb-close'; ok.onclick = () => closeCombat(); act.appendChild(ok); }
  }
  box.appendChild(act);
  const lg = $('cb-log'); lg.scrollTop = lg.scrollHeight;
  if (window.Juice) Juice.afterCombat($('combat-body'));
}
function combatRoll(v) {
  const C = S.combat; if (!C || C.F.done || C.rr) return;
  if (window.Juice) Juice.play(syncChaTalk() ? 'talk' : 'slash');
  const F = C.F, br = nextRoll(), ad = nextRoll(), xd = nextRoll();
  const cd = F.cards[F.r], rrOk = !!(cd && (cd.fx || []).some(f => f.t === 'reroll')); // v37 Zyrasha – Pod kamenem: po kole nabídne opakování hodu hrdiny
  const snap = rrOk ? { F: structuredClone(F), v, br, ad, xd, boss0: F.boss.sh + F.boss.hp, hp0: F.hero.hp, card: cd.name } : null;
  GSCombat.round(F, v, br, ad, xd);
  if (snap) C.rr = snap;
  else if (F.done) finishBossFight();
  save(); renderCombat();
}
function combatReroll(v) { // v37 Zyrasha – Pod kamenem: stejné kolo znovu s novým hodem hrdiny (boss, osud i druhý hod zůstávají)
  const C = S.combat, R = C && C.rr; if (!R) return;
  C.rr = null; C.F = R.F; const F = C.F;
  F.log.push(`🪨 <b>${R.card}</b>: hod ${R.v} zahazuješ a házíš znovu → 🎲 ${v}.`);
  GSCombat.round(F, v, R.br, R.ad, R.xd);
  addLog(`🪨 ${cur().name} (${R.card}) zopakovala hod proti bossovi: ${R.v} → ${v}.`);
  if (F.done) finishBossFight();
  save(); renderCombat();
}
function combatKeep() { const C = S.combat; if (!C || !C.rr) return; C.rr = null; if (C.F.done) finishBossFight(); save(); renderCombat(); } // v37 Zyrasha: hod nechá
function combatCycleCard(idx) { const C = S.combat; if (!C || !C.F || C.F.done) return null; const r = GSCombat.cycleCard(C.F, idx); if (!r) return null; save(); renderCombat(); return r; } // v77 Erazmino: Kouzlo Slov
function combatChoose(id) {
  const C = S.combat; if (!C || C.F.done || C.rr) return;
  GSCombat.choose(C.F, id); if (C.F.done) finishBossFight(); save(); renderCombat();
}
function finishBossFight() {
  if (S.combat && S.combat.finale) return finishFinaleBoss(); // v27
  if (S.combat && S.combat.cl) return clFinishFight(); // v54 útok na území Oblačného města
  if (S.combat && S.combat.recruit) return finishRecruit(); // v39 verbování rytíře
  const C = S.combat, F = C.F, p = cur(), b = BOSS_BY_ID[C.boss], st = bossState(b.id), sm = [];
  p.hp = C.wolf ? C.ownerHp0 : C.mandrill ? C.mageHp0 : F.hero.hp; p.potions = F.hero.potions;
  if (isShell(p) && F.result !== 'win' && C.hp0 != null && p.hp < C.hp0) { sm.push(`🐌 Ulita: boj jsi nevyhrál, ale nepřišel jsi o žádné životy (${p.hp} → ${C.hp0}).`); addLog(`🐌 ${p.name} se po prohraném boji vyhrabal z ulity bez škrábnutí (${C.hp0} ❤️).`); p.hp = C.hp0; }
  if (F.curePoison) p.status = (p.status || []).filter(x => x.id !== 'poison' && x.id !== 'disease');
  st.sh = Math.max(0, F.boss.sh); st.hp = Math.max(0, F.boss.hp);
  p.usedCards = p.usedCards || []; F.cards.slice(0, F.r).forEach(c => { if (c.once && !p.usedCards.includes(c.id)) { p.usedCards.push(c.id); sm.push(`Karta „${c.name}“ je spotřebována (1× za hru).`); } });
  if (!C.wolf) [...new Set(F.status)].forEach(t => { addStatus(p, t, t === 'disease' ? 2 : 1); sm.push(`Stav: ${STATUS[t].ic} ${STATUS[t].n}.`); });
  const D = F.delta, r = F.result === 'win' ? halfR(b.reward || {}) : (b.reward || {}), ap = F.hero.approach; // v31 Drakobijec: poloviční odměna
  if (D.gold) { const g = D.gold < 0 ? -Math.min(p.gold, -D.gold) : D.gold; p.gold += g; sm.push(g >= 0 ? `+${g} 🪙.` : `Zaplatil jsi ${-g} 🪙.`); }
  if (D.payAfter) { const g = Math.min(p.gold, D.payAfter); p.gold -= g; sm.push(`Dlužní úpis: −${g} 🪙.`); }
  if (D.karma) { p.karma = (p.karma || 0) + D.karma; sm.push(`Karma ${D.karma > 0 ? '+' : ''}${D.karma} (teď ${p.karma}).`); }
  if (D.gift) { removeItem(p, D.gift); sm.push(`Daroval jsi ${ITEM_BY_ID[D.gift].name}.`); }
  if (F.result === 'loss' && D.loseHalfGold) { const g = Math.floor(p.gold / 2); p.gold -= g; sm.push(`Piráti ti vzali polovinu zlata (−${g} 🪙).`); }
  if (F.result === 'loss' && D.loseBagItem && p.bag.length) { const id = pick(p.bag); removeItem(p, id); sm.push(`Boss ti vzal z brašny: ${ITEM_BY_ID[id].name}.`); }
  if (D.potionsLost) sm.push(`Přišel jsi o ${D.potionsLost} lektvar(y).`);
  if (F.result === 'win') {
    st.dead = true; st.by = p.name; st.killed = S.round; st.back = b.ice ? null : S.round + BOSS_RESPAWN; if (b.ice) { S.fz.iceKills = (S.fz.iceKills || 0) + 1; sm.push(`🧊 Ledové srdce roztříštěno: Guldarin bude ve finále slabší o ${ICE_CUT} štíty (celkem −${S.fz.iceKills * ICE_CUT}).`); addLog(`🧊 ${p.name} porazil ledového bosse ${b.name} – Guldarin ztrácí ve finále ${ICE_CUT} štíty (celkem −${S.fz.iceKills * ICE_CUT}).`, true); } const fzGb = isFrozen() ? fzBossGb(p, b) : null, gbOk = fzGb == null || fzGb > 0, gpW = fzGb != null ? fzGb : r.gp, lv = giveReward(p, { g: r.g, xp: r.xp, gp: gpW, gbOk }); // v39: GB podle stupně a levelu
    { const df = orcFx('dluh_korune'); if (df && df.v === 'boss' && !df.killed.includes(pidx(p))) { df.killed.push(pidx(p)); sm.push('👑 Dluh koruně splněn – na konci kola +10 🪙.'); } }
    sm.push(`Odměna: <b>+${gbOk ? gpW : 0} Grumpstone body${gbOk ? '' : ` (Zmrzlej kraj: za boss ${b.tier}. stupně už na levelu ${p.level || 1} GB nejsou)`}, +${r.g} 🪙, +${r.xp} zk.</b>${r.halved ? ' <small>(🐉 Drakobijec: jen polovina)</small>' : ''}${lv}`);
    if (r.item && (FORCE_LOOT != null ? FORCE_LOOT : rnd(3) === 0)) { let f = freeItems([r.item]); if (!f.length) f = freeItems();
      if (f.length) { const id = pick(f).id, it = ITEM_BY_ID[id], res = giveItem(p, id); sm.push(`Kořist: <b>${it.name}</b> (${TIER[it.tier].n})${res === 'equipped' ? ' – hned nasazeno' : res === 'full' ? ' – ' + FULL_TXT() : ' – do brašny'}.`); } }
    else if (r.item) sm.push('Předmět tentokrát nepadl (šance 1/3).');
    if (r.trophy) { p.gold += r.trophy.v; sm.push(`Trofej ${r.trophy.n} prodána za ${r.trophy.v} 🪙.`); }
    if (r.potion || (r.win_combat === 'potion' && ap === 'combat')) { p.potions = (p.potions || 0) + 1; sm.push('+1 léčivý lektvar.'); }
    if (r.win_combat === 'gold1' && ap === 'combat') { p.gold += 1; sm.push('+1 🪙 (vítězství Bojem).'); }
    if (r.win_magic === 'heal1' && ap === 'magic') { p.hp = Math.min(MAX_HP, p.hp + 1); sm.push('+1 ❤️ (vítězství magií).'); }
    if (r.heal) { p.hp = MAX_HP; sm.push('Plně vyléčen.'); }
    if (r.uncurse) { p.status = (p.status || []).filter(x => x.id !== 'curse'); sm.push('Kletby sňaty.'); }
    let k = (r.karma || 0) + (r.cha_karma && ap === 'charisma' ? 1 : 0) + (r.magic_karma && ap === 'magic' ? 1 : 0);
    if (k) { p.karma = (p.karma || 0) + k; sm.push(`+${k} karma.`); }
    if (b.id === 'b27' && !F.potionUsed) { sm.push(`Bez lektvaru: +1 zk.${addXp(p, 1)}`); }
    [ap === 'charisma' && r.cha_text, ap === 'magic' && r.win_magic_text, r.extra].filter(Boolean).forEach(t => sm.push(`📝 ${t}`));
    if (b.isCreature) {
      st.back = null;
      if (canBindCreature(p)) {
        if (!p.creature) { p.creature = b.creatureId; sm.push('✨ <b>Kouzlo poslušnosti!</b> Svázal jsi magickou bytost <b>' + b.name + '</b> – ' + CREATURE_BY_ID[b.creatureId].short + '.'); addLog('✨ ' + p.name + ' svázal kouzlem poslušnosti magickou bytost ' + b.name + '!', true); }
        else { C.bindOffer = b.creatureId; sm.push('✨ Porazil jsi bytost <b>' + b.name + '</b>. Můžeš ji svázat kouzlem poslušnosti a vyměnit za <b>' + CREATURE_BY_ID[p.creature].name + '</b>, nebo si nechat stávající.'); }
      } else { sm.push('⚔️ Porazil jsi magickou bytost <b>' + b.name + '</b> jako bosse 2. stupně – zmizela z mapy (nemágové ji nemohou svázat).'); }
    } else if (!b.ice) sm.push(`↻ ${b.name} se vrátí na své místo (${BY_ID[respawnLoc(b)].name}) v kole ${st.back}.`);
    addLog(`🏆 ${p.name} porazil ${b.isCreature ? 'magickou bytost' : 'bosse'} ${b.name}! +${gbOk ? gpW : 0} GB, +${r.g}Z, +${r.xp} zk.${r.halved ? ' (🐉 Drakobijec: poloviční odměna)' : ''}${b.isCreature ? ' (magická bytost)' : b.ice ? ' (ledový boss – nevrací se)' : ` (Vrátí se v kole ${st.back}.)`}`);
  } else if (F.result === 'timeout') {
    if (C.mandrill) { sm.push('🐒 <b>Mandrill přežil</b> nerozhodný souboj a zůstává u tebe (mág neztratil žádné životy).'); addLog('🐒 Mandrill přežil nerozhodný souboj s ' + b.name + ' a zůstává mágovi ' + p.name + '.'); }
    else addLog(`⏳ ${p.name} bojoval s bossem ${b.name} – boss přežil (štíty ${st.sh}, životy ${st.hp}).`);
  } else if (F.result === 'fled') { const g = F.fleeGold || 0; p.gold += g; st.dead = true; st.by = null; sm.push(`Boss utekl a už se nevrátí${g ? `; získáváš ${g} 🪙` : ''}.`); addLog(`💨 ${b.name} utekl před hrdinou ${p.name}.`); }
  else if (F.result === 'left' || F.result === 'passed') addLog(`🤝 ${p.name} a ${b.name} se rozešli bez boje do konce.`);
  else if (F.result === 'draw') { if (C.mandrill) sm.push('🐒 <b>Mandrill přežil</b> remízu a zůstává u tebe.'); addLog(`🍺 ${p.name} a ${b.name} – remíza u rumu.`); }
  else {
    if (C.mandrill) { p.creature = null; sm.push('☠️ <b>Mandrill v souboji padl a zemřel!</b> Zmizel z tvého inventáře. (Tvůj mág neztratil žádné životy.)'); addLog('☠️ Mandrill mága ' + p.name + ' padl v souboji s ' + b.name + ' a zemřel (mág neztratil životy).', true); }
    else { const fr = frogRevive(p); if (fr) sm.push(fr); addLog(`☠️ ${p.name} padl v souboji s bossem ${b.name}.`); }
  }
  C.summary = sm.join('<br>');
}
function closeCombat() {
  const C = S.combat; if (!C || C.rr || (C.F && !C.F.done) || (C.type === 'pvp' && !C.done)) return;
  const p = cur(); S.combat = null; if (window.Juice && Juice.setChaTalk) Juice.setChaTalk(false); if (window.Juice && Juice.stopCombatSfx) Juice.stopCombatSfx(); $('combat').classList.add('hidden');
  if (C.cl && C.cl.next && p.hp > 0 && !S.over) { clStartAttack(p, BY_ID[C.cl.loc]); return; } // v54 další obránce území
  if (S.over) { renderAll(); save(); return showVictory(); }
  const ko = knockout(p);
  lastResult = (C.type === 'pvp' ? `⚔️ Souboj skončil.` : `⚔️ Souboj s bossem skončil.`) + (C.summary ? '<br>' + C.summary : '') + ko;
  renderAll(); save(); openPanel(p.loc); renderPanel();
}
// PvP: dva hrdinové na stejném poli, každý 1 náhodná karta, jedna výměna úderů
function pvpBlock(a, b) {
  if (isFrozen()) return 'Ve Zmrzlém kraji jsou všichni spojenci – hrdinové spolu nebojují.';
  if (isCloud()) return clPvpBlock(a, b); // v58 souboj jen o zabrané území
  if (S.charm) return 'Uhraněný hrdina s hrdiny nebojuje – jen s nestvůrami.';
  if (a === b) return 'Sám se sebou bojovat nemůžeš.';
  if (a.loc !== b.loc) return 'Souboj jen na stejném poli.';
  if (a.side === b.side && a.side !== 'neutral') return `${SIDE_LABEL[a.side]} hrdinové jsou spojenci – spolu nebojují.`;
  if (b.hp <= 0) return `${b.name} je vyčerpaný.`;
  if (inBed(b) || inBed(a)) return `🛏️ ${inBed(b) ? b.name : a.name} leží v krčmě v peřinách (Zalezli do peřin) – toto kolo se nebojuje.`; // v31
  return null;
}
function startPvp(p, q) {
  const why = pvpBlock(p, q); if (why) { toast(why); return; }
  spendUse('pvp');
  if (isFlyer(q) && !q.finale) { // v27 Anchelus: může uletět
    S.fleeAsk = { a: S.players.indexOf(p), b: S.players.indexOf(q) };
    addLog(`⚔️ ${p.name} napadl hráče ${q.name}! ${q.name} se rozhoduje: bojovat, nebo uletět?`);
    if (isAI(q)) return fleeAnswer(aiFleeChoice(q, p) ? 'fly' : 'fight');
    save(); renderAll(); return;
  }
  pvpBegin(p, q);
}
function pvpBegin(p, q) {
  const ca = drawCards(p, 1)[0], cbb = drawCards(q, 1)[0];
  S.combat = { type: 'pvp', a: S.players.indexOf(p), b: S.players.indexOf(q), ca, cb: cbb, done: false, lines: [] };
  addLog(`⚔️ ${p.name} vyzval na souboj hráče ${q.name}!`);
  save(); openCombat();
}
// v27 Anchelus – 💨 Uletět: neztratí životy, teleport na náhodné místo, v dalším kole o 1 pochod méně (ne ve finální výzvě)
function fleeAnswer(choice) {
  const F = S.fleeAsk; if (!F) return; const p = S.players[F.a], q = S.players[F.b]; S.fleeAsk = null; const m = $('flee-modal'); if (m) m.remove();
  if (choice !== 'fly') { addLog(`🪽 ${q.name} neuletí – přijímá souboj.`); return pvpBegin(p, q); }
  const opts = PLACES.filter(l => l.id !== q.loc && !bossAt(l.id)), to = pick(opts.length ? opts : PLACES);
  const from = BY_ID[q.loc]; q.loc = to.id; q.fleeLose = S.round + 1;
  if (S.ships) { const qi = S.players.indexOf(q); if (S.ships[qi]) delete S.ships[qi]; }
  addLog(`💨 ${q.name} uletěl před hráčem ${p.name}: ${from.name} → ${to.name}. Bez zranění, ale v kole ${S.round + 1} má o 1 pochod méně.`, true);
  lastResult = `<div class="ev-free">💨 <b>${q.name}</b> roztáhl křídla a uletěl – souboj se nekoná. Přistál v lokaci <b>${to.name}</b> (v příštím kole o 1 pochod méně).</div>`;
  renderAll(); save(); if (panelLoc) renderPanel();
}
function aiFleeChoice(q, p) { // uletí, když je zraněný nebo je útočník zjevně silnější
  const pw = x => stat(x, atkKeyOf(x)) + stat(x, 'obr') + x.hp / 2;
  return q.hp <= 5 || pw(p) > pw(q) + 1 || (q.gp >= p.gp && q.gold >= 3 && Math.random() < 0.3);
}
function maybeFleeAsk() {
  const F = S && S.fleeAsk; let m = $('flee-modal');
  if (!F || S.over) { if (m) m.remove(); return; }
  const p = S.players[F.a], q = S.players[F.b]; if (!p || !q || isAI(q)) { if (m) m.remove(); return; }
  if (NET.role && NET.mySeat !== F.b) { if (!m) { m = el('div', 'mount-modal'); m.id = 'flee-modal'; m.innerHTML = `<div class="mount-sheet"><div class="mount-h">🪽 ${q.name} se rozhoduje…</div><div class="fin-sub">${p.name} napadl hráče ${q.name}. Čeká se, jestli bude bojovat, nebo uletí.</div></div>`; document.body.appendChild(m); } return; }
  if (m && m.dataset.k === F.a + ':' + F.b) return; if (m) m.remove();
  m = el('div', 'mount-modal'); m.id = 'flee-modal'; m.dataset.k = F.a + ':' + F.b;
  m.innerHTML = `<div class="mount-sheet flee-box"><div class="mount-h">🪽 ${q.name}: napaden!</div>
    <div class="fin-sub"><img class="flee-por" src="${ASSETS[heroById(p.hero).img]}" alt=""> <b>${p.name}</b> (${heroById(p.hero).name}) tě vyzval na souboj v lokaci <b>${BY_ID[q.loc].name}</b>.<br>
    Můžeš <b>bojovat</b>, nebo <b>uletět</b>: neztratíš žádné životy, teleportuješ se na náhodné místo mapy, ale v příštím kole budeš mít o 1 pochod méně.</div>
    <div class="mount-act"><button class="btn btn-dark" id="flee-fight">⚔️ Bojovat</button><button class="btn btn-gold" id="flee-fly">💨 Uletět pryč</button></div></div>`;
  document.body.appendChild(m);
  $('flee-fight').onclick = () => { m.remove(); fleeAnswer('fight'); };
  $('flee-fly').onclick = () => { m.remove(); fleeAnswer('fly'); };
}
const fighter = (p, c) => ({ name: p.name, hp: p.hp, atk: Math.max(0, stat(p, atkKeyOf(p)) - (atkKeyOf(p) === 'boj' ? fightBoj(p) : 0) - eggPen(p)), eggPen: eggPen(p), atkName: STAT_NAME[atkKeyOf(p)], def: stat(p, 'obr'), card: c, town: isSettlement(BY_ID[p.loc]), evil: p.side === 'evil', vampire: roleOf(p) === 'vampire', fastSaber: p.hero === 'silvia' });
function renderPvp() {
  const C = S.combat, A = S.players[C.a], B = S.players[C.b], box = $('combat-body');
  const side = (p, c, tag) => `<div class="cb-pvp-side" data-juice="${tag}"><img class="cb-por" src="${ASSETS[heroById(p.hero).img]}" alt=""><div class="cb-name">${p.name}</div><div class="cb-bars"><div class="cb-bar hp hero" data-juice="${tag}-hp" data-v="${p.hp}" data-max="${MAX_HP}"><i style="width:${p.hp / MAX_HP * 100}%"></i><span>❤️ ${p.hp}/${MAX_HP}</span></div></div><div class="cb-stats">${STAT_NAME[atkKeyOf(p)]} ${stat(p, atkKeyOf(p))}${eggPen(p) ? ` <span class="cb-egg">(🥚 −${eggPen(p)})</span>` : ''} · Obrana ${stat(p, 'obr')}</div>
    <img class="cb-pvp-card" src="${cardImg(c)}" alt="${c.name}" title="${c.name}"><div class="cb-stats"><b>${c.name}</b> (+${c.att} / +${c.deff})${c.once ? ' · ① 1× za hru' : ''}${c.txt ? `<br><small>✨ ${c.txt}</small>` : ''}</div></div>`;
  box.innerHTML = `<h3 class="cb-h">${C.finale ? `🏁 FINÁLNÍ SOUBOJ o vítězství – výměna ${C.ex}` : `⚔️ Souboj hrdinů – ${BY_ID[A.loc].name}`}</h3><div class="cb-pvp">${side(A, C.ca, "a")}<div class="cb-vs">VS</div>${side(B, C.cb, "b")}</div>
    <div class="cb-log" id="cb-log">${C.lines.map(l => `<div>${l}</div>`).join('')}</div>`;
  const act = el('div', 'cb-act');
  if (!C.done) {
    if (canGruptaKnife()) { const kn = el('button', 'btn btn-gold', `🗡️ Hodit nůž (−${GRUPTA_KNIFE_PVP} ❤️)`); kn.id = 'cb-knife'; kn.title = 'Grupta: před soubojem může hodit nůž a způsobit soupeři 2 zranění (1× za boj).'; kn.onclick = () => gruptaKnifeThrow(); act.appendChild(kn); }
    act.appendChild(makeDie({ id: 'cb-die', wrapId: 'cb-die-wrap', label: C.finale ? `👆 Klepni a hoď – ${A.name} útočí první` : `👆 Klepni a hoď (${B.name} hází současně)`, onRoll: v => pvpRoll(v) }));
  }
  else { act.appendChild(el('div', 'cb-result', C.summary)); const ok = el('button', 'btn btn-gold', 'Pokračovat'); ok.id = 'cb-close'; ok.onclick = () => closeCombat(); act.appendChild(ok); }
  box.appendChild(act);
  if (window.Juice) Juice.afterCombat(box);
}
function pvpRoll(v) {
  const C = S.combat; if (!C || C.done) return;
  if (window.Juice) Juice.play('slash');
  if (C.finale) return finaleRoll(v);
  const A = S.players[C.a], B = S.players[C.b], rb = nextRoll();
  const dmA = (!isCloud() && A.creature === 'fialovy_demon') ? nextRoll() : 0;
  const dmB = (!isCloud() && B.creature === 'fialovy_demon') ? nextRoll() : 0;
  const r = GSCombat.pvp(fighter(A, C.ca), fighter(B, C.cb), v + dmA, rb + dmB);
  if (dmA) r.lines.unshift('😈 Fialový démon (' + A.name + '): +' + dmA + ' (hod kostkou na začátku souboje)!');
  if (dmB) r.lines.unshift('😈 Fialový démon (' + B.name + '): +' + dmB + ' (hod kostkou na začátku souboje)!');
  A.hp = Math.max(0, Math.min(MAX_HP, A.hp - r.dmgToA + (r.healA || 0))); B.hp = Math.max(0, Math.min(MAX_HP, B.hp - r.dmgToB + (r.healB || 0)));
  [[A, C.ca], [B, C.cb]].forEach(([p, c]) => { if (c.once) { p.usedCards = p.usedCards || []; if (!p.usedCards.includes(c.id)) p.usedCards.push(c.id); } });
  C.lines = r.lines; C.done = true;
  const sm = [];
  if (r.winner) { const w = r.winner === 'a' ? A : B, l = r.winner === 'a' ? B : A, g = Math.min(1, l.gold); l.gold -= g; w.gold += g; const xw = isCloud() ? CL59.XP_FIGHT : 1, lv = addXp(w, xw);
    sm.push(`🏆 Vítěz: <b>${w.name}</b> (+${xw} zk.${g ? ', vezme 1 🪙' : ''}).${lv}`); addLog(`⚔️ Souboj ${A.name} × ${B.name}: vyhrál ${w.name}.`); }
  else { sm.push('🤝 Nerozhodně.'); addLog(`⚔️ Souboj ${A.name} × ${B.name}: nerozhodně.`); }
  if (isCloud()) clPvpAfter(A, B, r.winner, sm); // v58 souboj o území
  if (r.goldA) { A.gold += r.goldA; sm.push(`🪙 ${A.name} +${r.goldA} 🪙 za útok.`); }
  if (r.goldB) { B.gold += r.goldB; sm.push(`🪙 ${B.name} +${r.goldB} 🪙 za útok.`); }
  [[A, r.statusToA], [B, r.statusToB]].forEach(([p, st]) => { if (st && STATUS[st]) { addStatus(p, st, 2); sm.push(`${STATUS[st].ic || '☠️'} ${p.name} dostává stav <b>${STATUS[st].n}</b>.`); } }); // v12 Houbík: Mykóza (Nákaza), Otrava
  if (r.winner === 'b' || A.hp <= 0) { const frA = frogRevive(A); if (frA) sm.push(frA); }
  if (r.winner === 'a' || B.hp <= 0) { const frB = frogRevive(B); if (frB) sm.push(frB); }
  if (B.hp <= 0) { B.restPending = true; sm.push(`☠️ ${B.name} klesl na 0 životů – odpočine si na začátku svého tahu.`); addLog(`☠️ ${B.name} klesl v souboji na 0 životů.`); }
  C.summary = sm.join('<br>');
  save(); renderAll(); renderCombat();
}

// ---------- STAV ----------
let S = null;          // stav hry
let zoom = 1;
let setup = { n: 2, players: [] };
const MAX_PLAYERS = 6; // v11
let panelLoc = null, selAbility = null, selOpt = null, lastResult = null;
const $ = id => document.getElementById(id);
const el = (t, cls, html) => { const e = document.createElement(t); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const cur = () => S.players[S.cur];

function save() {
  if (S && S.online && S.online.code && NET.role) {
    try { localStorage.setItem('grumpstone_async_' + S.online.code, JSON.stringify(S)); netMarkLocal(S.online.code); } catch (e) {}
  }
  if (NET.role === 'guest') return;
  try { localStorage.setItem('grumpstone_save', JSON.stringify(S)); } catch (e) {}
  if (NET.role === 'host') netBroadcast();
}
function loadSave() { try { const s = JSON.parse(localStorage.getItem('grumpstone_save')); return s && s.v === 1 ? s : null; } catch (e) { return null; } }

// ---------- OBRAZOVKY ----------
function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === id)); }

// ---------- v71: PŘEDFILMY A PRAVIDLA HERNÍCH MÓDŮ ----------
// Video se už nespouští automaticky po „Začít hru“, ale dobrovolně pod kulatými tlačítky „Pravidla k herním módům“ v hlavním menu.
const INTRO_CLASSIC_SRC = 'assets/intro.mp4';
const INTRO_CLOUD_SRC = 'assets/intro_cloud.mp4';
const INTRO_SRC = INTRO_CLASSIC_SRC;
let introOpen = false;
let introOnDone = null;
function introFinish() {
  if (!introOpen) return; introOpen = false;
  const ov = $('intro-overlay'), v = $('intro-video');
  try { v.pause(); } catch (e) {}
  try { v.currentTime = 0; } catch (e) {}
  try { v.removeAttribute('src'); v.load(); } catch (e) {}
  ov.classList.add('hidden'); ov.setAttribute('aria-hidden', 'true');
  document.removeEventListener('keydown', introKey, true);
  try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); } catch (e) {}
  const cb = introOnDone; introOnDone = null;
  if (cb) cb();
}
function introKey(e) { if (introOpen && (e.key === 'Escape' || e.key === 'Esc')) { e.preventDefault(); e.stopPropagation(); introFinish(); } }
function playModeVideo(src, onDone) {
  const ov = $('intro-overlay'), v = $('intro-video'), play = $('intro-play'), snd = $('intro-sound');
  if (!ov || !v) { if (onDone) onDone(); return; }
  introOnDone = typeof onDone === 'function' ? onDone : null;
  introOpen = true;
  play.classList.add('hidden'); snd.classList.add('hidden');
  ov.classList.remove('hidden'); ov.setAttribute('aria-hidden', 'false');
  document.addEventListener('keydown', introKey, true);
  v.muted = false; v.src = src;
  const tryPlay = () => {
    let pr; try { pr = v.play(); } catch (e) { pr = Promise.reject(e); }
    if (!pr || !pr.then) return;
    pr.catch(() => {
      if (!introOpen) return;
      v.muted = true;
      let p2; try { p2 = v.play(); } catch (e) { p2 = Promise.reject(e); }
      Promise.resolve(p2).then(() => { if (introOpen) snd.classList.remove('hidden'); })
        .catch(() => { if (introOpen) { v.muted = false; play.classList.remove('hidden'); } });
    });
  };
  tryPlay();
  try { $('intro-skip').focus({ preventScroll: true }); } catch (e) {}
}
function openModeRules(mode) {
  let old = $('mode-rules-modal'); if (old) old.remove();
  let oldFz = $('fz-rules'); if (oldFz) oldFz.remove();
  let title = '', body = '';
  if (mode === 'classic') {
    title = '🏰 Grumpstone – Pravidla klasické hry';
    body = `<p>🎯 <b>Cíl hry:</b> Jako první nasbírej <b>${WIN_GP} Grumpstone bodů (🔷 GB)</b>. Na začátku svého dalšího tahu pak vyvoláš <b>Finální výzvu</b> – souboj proti vybranému soupeři o celkové vítězství (prohra = −${FINALE_STEAL} GB, obránce +${FINALE_STEAL} GB).</p>`
      + `<p>🥾 <b>Tah a pochody:</b> Každé kolo máš <b>2 pochody</b> po silnicích nebo lodí (s jízdním zvířetem / mountem 3 pochody, ale stále nejvýš 2 akce lokací). Na každé navštívené lokaci můžeš provést jednu její akci, nebo na konci 1. pochodu zůstat na místě.</p>`
      + `<p>⚔️ <b>Vlastnosti a trénink:</b> Každý hrdina má 4 vlastnosti – <b>Boj, Obranu, Inteligenci a Charisma</b>. Hlavní vlastnost trénuješ za zlaťáky (1× za level), vedlejší rostou samy o +1 každé 2 levely (L3, L5, L7, L9). Většina hrdinů nese max 2 předměty (tankové a bojovník 3).</p>`
      + `<p>👹 <b>Bossové a odměny:</b> Na mapě se objevují bossové I., II. a III. stupně. Porážkou bosse získáváš <b>🔷 GB, zlaťáky a zkušenosti</b>; každé kolo přibývají i NPC karty s úkoly a karty osudu (včetně nájezdů orků).</p>`
      + `<p>🏛️ <b>Kasárna, žoldáci a magické bytosti:</b> V městech můžeš najmout žoldáky z Kasáren a na přírodních lokacích potkat magické bytosti (žába, had, kočka, mandril), které hrdinovi dávají silné pasivní či aktivní schopnosti.</p>`
      + `<p>☯️ <b>Karma a obchod:</b> Kladní, neutrální a záporní hrdinové získávají karmu podle svých činů. Na stejné lokaci mohou hráči obchodovat nebo spolu bojovat v PvP souboji.</p>`;
  } else if (mode === 'frozen') {
    const hasS = !!(S && S.mode === 'frozen');
    const shipTxt = hasS ? (fzShipsOn() ? 'teď plují' : 'teď stojí, poplují v kole ' + fzNextShip()) : 'lichá kola 1, 3, 5…';
    title = '❄️ Zmrzlej kraj, zmrzlej mrav! – Pravidla';
    body = `<p>🤝 <b>Kooperace – Dočasná aliance:</b> Dobří, zlí i neutrálové mohou hrát pospolu jako dočasná aliance – nikdo z nich nechce nechat zemi zmrznout! Všichni vyhrají nebo prohrají dohromady.</p>`
      + `<p>🥾 <b>3 pochody a mráz:</b> Každé kolo máš <b>3 pochody</b> a na každé zastávce akci lokace (s mountem 4 pochody, pořád nejvýš 3 akce). Každý pochod (i Zůstat), který skončí <b>mimo město nebo vesnici</b>, stojí <b>−1 ❤️</b> mrazem. V sídle se hrdinové ohřejí u krbu.</p>`
      + `<p>🔥 <b>Ohniště:</b> Na přírodních lokacích (ne na moři) můžeš rozdělat ohniště za akci lokace a vyléčit <b>+${FZ_FIRE_HP} ❤️</b>.</p>`
      + `<p>⛵ <b>Zamrzlé lodě:</b> Lodě mezi pevninou a ostrovy plují jen v <b>lichých kolech</b> (${shipTxt}). V sudých kolech lze za ${FZ_ISLE_PRICE} 🪙 plout loďkou jen mezi ostrovy.</p>`
      + `<p>🧊 <b>${GUL.name}:</b> Objeví se na konci 1. kola a každé kolo se náhodně přesune o 1–2 lokace. Jeho lokace i předchozí zastávka <b>zamrznou</b> (žádné akce, krb nehřeje). Do kola ${FZ_FINAL_ROUND} s ním bojovat nelze.</p>`
      + `<p>⚔️ <b>Finální boj po ${FZ_FINAL_ROUND}. kole:</b> Společný útok všech hrdinů na Guldarina (síla škáluje podle počtu hráčů, před odečtem za GB a ledové bosse). Každý 🔷 GB týmu ubere Guldarinovi ${FZ_GB_CUT} 🛡️ štítů; v 6 městech funguje <b>Cech bratrstva dobrodruhů</b> (rytíři za ${GUILD_COST} 🪙).</p>`
      + `<p>🎁 <b>Týmová pomoc:</b> Žádné PvP ani obchodování – na stejné lokaci si hrdinové mohou <b>Darovat</b> zlaťáky a předměty. Žádní orkové, Zabrat území, Pomluvy ani Uhranutí.</p>`;
  } else {
    title = '☁️ Oblačné město (Kor’Merinlas) – Pravidla';
    body = `<p>🚩 <b>Týmy a cíl hry:</b> Hrdinové bojují v týmech (<b>Modrý</b> vs. <b>Červený</b>; neutrální si tým zvolí při výběru). Vyhrává tým, který jako první ovládá <b>${CL54.WIN_TERR} území se strážní věží a oblačníkem na stráži</b>.</p>`
      + `<p>💎 <b>Kolonizace a strážní věže:</b> Každý hrdina začíná na Hlavním stanovišti s <b>${CL54.START_GEM} 💎</b>. Volné území zabereš akcí <b>Kolonizace</b> (1 akce + ${CL54.KOLON_GEM} 💎). Do skóre se počítá, jakmile na něm postavíš <b>Strážní věž</b> (${CL54.VEZ_GEM} 💎) a vysadíš na ni alespoň jednoho oblačníka.</p>`
      + `<p>🏛️ <b>Konkláve a oblačníci:</b> V Konkláve najímáš oblačníky podle karet (bojoví, ještěří a magičtí 1. stupeň za 1 💎, 2. stupeň za 2 💎; diplomaté za 3 💎 dávají +${CL54.DIPL_GEM} 💎 každé kolo; léčitelé za 3 💎 léčí +${CL54.HEAL_HP} ❤️ každé kolo). S sebou neseš max. ${CL54.CARRY} oblačníky, na věže jich můžeš vysadit kolik chceš.</p>`
      + `<p>⚔️ <b>Dobývání cizích území:</b> Cizí území můžeš kolonizovat, až když na něm porazíš přítomného soupeře v duelu a zdoláš všechny bránící oblačníky i strážní věž.</p>`
      + `<p>🦅 <b>Létající mounti a Lázně:</b> Létající mounti (Fialka, Růženka, Dupák, Chapadlouš) dávají <b>4 pochody za kolo</b> (stále max 2 akce lokací). Krčmy nahrazují <b>Lázně</b>. Nejsou zde lodě, orkové, bossové ani karty osudu.</p>`
      + `<p>🪙 <b>Směnárna a předměty:</b> V obchodech funguje bezplatná <b>směnárna ${CL54.GEM_GOLD} 🪙 ⇄ 1 💎</b> (nestojí akci). Na Tržišti a v Kovárně kupuješ speciální předměty Oblačného města za 💎 drahokamy (fialové +2 lze pořídit i za ${CL54.GB_ITEM} 🔷 GB).</p>`;
  }
  const m = el('div', 'mount-modal mode-rules-modal'); m.id = 'mode-rules-modal'; m.dataset.rmode = mode;
  m.innerHTML = `<div class="mount-sheet"><div class="mount-h">${title}</div><div class="mode-rules-body">${body}</div><div class="mount-act"><button class="btn btn-gold" id="mode-rules-ok">Rozumím</button></div></div>`;
  document.body.appendChild(m);
  const close = () => { m.remove(); document.removeEventListener('keydown', onKey, true); };
  const onKey = e => { if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); close(); } };
  $('mode-rules-ok').onclick = close;
  m.onclick = e => { if (e.target === m) close(); };
  document.addEventListener('keydown', onKey, true);
}
(function introInit() {
  const ov = $('intro-overlay'); if (!ov) return;
  const v = $('intro-video');
  $('intro-skip').onclick = e => { e.stopPropagation(); introFinish(); };
  $('intro-play').onclick = e => { e.stopPropagation(); $('intro-play').classList.add('hidden'); v.muted = false; try { const p = v.play(); if (p && p.catch) p.catch(() => { if (introOpen) $('intro-play').classList.remove('hidden'); }); } catch (er) {} };
  $('intro-sound').onclick = e => { e.stopPropagation(); v.muted = false; $('intro-sound').classList.add('hidden'); };
  v.addEventListener('ended', introFinish);
  v.addEventListener('error', () => { if (introOpen) introFinish(); });
})();

function initTitle() {
  $('title-img').src = ASSETS.title_menu; // v78 nová úvodní obrazovka (ASSETS.title zůstává pro pozadí vítězství)
  $('btn-continue').classList.toggle('hidden', !loadSave());
  $('btn-start').onclick = () => { initSetup(); show('screen-setup'); }; // v71: video přesunuto pod kulatá tlačítka pravidel v menu
  $('btn-continue').onclick = () => { S = loadSave(); if (S) startGame(); };
  let gs = netLoadGuest(); const hs = netLoadHost(), sv = loadSave(), rj = $('btn-rejoin');
  { const rq0 = netNorm(netQuery().get('room') || ''); if (rq0 && !(gs && gs.code === rq0 && gs.token)) { const s0 = netSeatFor(rq0); if (s0) gs = s0; } }
  const hostCode = (sv && sv.online && sv.online.code) || (hs && hs.code) || '';
  if (rj) {
    const canGuest = !!(gs && gs.code && gs.token);
    const canHost = !canGuest && !!hostCode;
    rj.classList.toggle('hidden', !(canGuest || canHost));
    if (canGuest) {
      rj.textContent = `🌐 Zpět do online hry ${gs.code}`;
      rj.onclick = () => { initSetup(); setGameMode('online'); show('screen-setup'); setup.players = []; netJoin(gs.code, gs.name); };
    } else if (canHost) {
      rj.textContent = `🌐 Zpět do online hry ${hostCode}`;
      rj.onclick = () => netHostResume(hostCode);
    }
  }
  const rq = netNorm(netQuery().get('room') || ''); if (rq && !NET.role && !initTitle.done) { initTitle.done = true;
    if (gs && gs.code === rq && gs.token) { initSetup(); setGameMode('online'); show('screen-setup'); setup.players = []; netJoin(gs.code, gs.name); }
    else if (hostCode === rq) { netHostResume(rq); }
    else { initSetup(); setGameMode('online'); show('screen-setup'); } }
}

function defaultPlayer(i) {
  const usedC = setup.players.map(p => p.color);
  return { name: 'Hráč ' + (i + 1), hero: null, color: COLORS.find(c => !usedC.includes(c.id)).id }; // v71: na začátku bez předvoleného hrdiny
}
function setupStartWhy() {
  const fz = fzSetupWhy(); if (fz) return fz;
  if (!setup || !setup.players || !setup.players.length) return 'Přidej alespoň jednoho hráče.';
  const miss = setup.players.find(pl => !pl.hero || !heroById(pl.hero));
  if (miss) return 'Vyber hrdinu pro všechny hráče (nebo klikni na 🎲 Náhodná sestava).';
  const ids = setup.players.map(p => p.hero);
  if (new Set(ids).size !== ids.length) return 'Dva hráči mají stejného hrdinu.';
  return null;
}
function randomizeAllHeroes() {
  if (!setup || !setup.players || !setup.players.length) return false;
  const lk = fzSideLock();
  if (lk === 'none') { toast('❄️ Zmrzlej kraj: nejdřív hlasujte o stranu.'); return false; }
  const pool = shuffle(HEROES.filter(h => !lk || h.side === lk));
  if (pool.length < setup.players.length) { toast('Není dost unikátních hrdinů pro všechny hráče.'); return false; }
  let blueN = 0, redN = 0;
  setup.players.forEach((pl, i) => {
    const h = pool[i];
    pl.hero = h.id;
    if (setup.gmode === 'cloud') {
      if (h.side === 'good') { pl.team = null; blueN++; }
      else if (h.side === 'evil') { pl.team = null; redN++; }
      else { pl.team = blueN <= redN ? 'blue' : 'red'; if (pl.team === 'blue') blueN++; else redN++; }
    } else { pl.team = null; }
  });
  setupAlignManual = false;
  renderSetup();
  if (isHostNet() && !netInGame()) netLobbyBroadcast();
  return true;
}
let setupTab = 0;
function initSetup() {
  setup = { n: 2, players: [], mode: 'hot', diff: (setup && setup.diff) || 'normal', gmode: (setup && setup.gmode) || 'classic', froll: null }; setupTab = 0;
  for (let i = 0; i < 2; i++) setup.players.push(defaultPlayer(i));
  renderSetup();
}
// v18: režim „1 hráč + počítač“ – hráč 1 je člověk, 1–5 soupeřů hraje počítač (náhodní různí hrdinové; dají se přepsat v záložkách).
function aiRandomize(pl, i) {
  const used = new Set(setup.players.filter(q => q !== pl).map(q => q.hero));
  { const lk = fzSideLock(), pool = HEROES.filter(h => !used.has(h.id) && (!lk || h.side === lk)); pl.hero = lk === 'none' ? null : pick(pool.length ? pool : HEROES.filter(h => !used.has(h.id))).id; } // v40: před hlasováním bez hrdiny
  if (!pl.name || /^Hráč \d+$/.test(pl.name) || /^Počítač \d+$/.test(pl.name)) pl.name = 'Počítač ' + i;
}
function setAiCount(k) {
  k = Math.max(1, Math.min(maxPl() - 1, k)); setup.mode = 'ai'; setup.n = 1 + k;
  while (setup.players.length < setup.n) setup.players.push(defaultPlayer(setup.players.length));
  setup.players.length = setup.n;
  setup.players.forEach((pl, i) => { const was = pl.ai; pl.ai = i > 0; if (i === 0 && /^Počítač \d+$/.test(pl.name)) pl.name = 'Hráč 1'; if (pl.ai && !was) aiRandomize(pl, i); });
  setupTab = Math.min(setupTab, setup.n - 1); renderSetup();
}
function setGameMode(m) {
  if (m === 'online') { setup.mode = 'online'; setup.players.forEach(pl => { pl.ai = false; }); setup.players.length = 1; setup.n = 1; setupTab = 0; return renderSetup(); }
  if (setup.mode === 'online' && !NET.role) { setup.mode = 'hot'; while (setup.players.length < 2) setup.players.push(defaultPlayer(setup.players.length)); setup.n = setup.players.length; }
  if (m === 'ai') return setAiCount(Math.max(1, (setup.players.filter(q => q.ai).length) || 3));
  setup.mode = 'hot'; setup.players.forEach((pl, i) => { if (pl.ai) { pl.ai = false; if (/^Počítač \d+$/.test(pl.name)) pl.name = 'Hráč ' + (i + 1); } }); renderSetup();
}
const loreHTML = lines => (lines || []).map(t => { const s = String(t == null ? '' : t).trim(); const m = s.match(/^##\s+(.+)$/); let title = m ? m[1] : null; if (title == null && /^<b>[\s\S]*<\/b>$/.test(s) && s.indexOf('</b>') === s.length - 4) title = s.slice(3, -4); return title != null ? `<h4 class="lore-h">${title}</h4>` : `<p>${s}</p>`; }).join('');
function setGType(k) { if (isGuest() || !GMODES[k]) return; const was = setup.gmode; setup.gmode = k; setup.froll = null;
  // v74: Zmrzlej kraj je dočasná aliance – dobří, zlí i neutrálové hrají pospolu bez hlasování o stranu
  if (setup.players.length > MAX_PLAYERS && k !== 'cloud' && !NET.role) { setup.players.length = MAX_PLAYERS; setup.n = MAX_PLAYERS; setupTab = Math.min(setupTab, MAX_PLAYERS - 1); } // v45: 7–8 hráčů jen v Oblačném městě
  { const six = COLORS.slice(0, k === 'cloud' ? 8 : 6).map(c => c.id); setup.players.forEach(pl => { if (!six.includes(pl.color)) pl.color = six.find(c => !setup.players.some(q => q.color === c)) || six[0]; }); }
  // v71: nevybraní hráči zůstávají prázdní, dokud si nevyberou nebo nekliknou na Náhodná sestava
  renderSetup(); if (isHostNet() && !netInGame()) netLobbyBroadcast(); }
// v68: nové menu obrázky (bannery, medailony Kladní/Neutrální/Záporní, pergamenový rám 2×5)
const MENU_IMG = { frame: 'assets/menu/hero_frame.webp', good: 'assets/menu/tab_good.webp', neutral: 'assets/menu/tab_neutral.webp', evil: 'assets/menu/tab_evil.webp', rules_classic: 'assets/menu/rules_classic.webp', rules_frozen: 'assets/menu/rules_frozen.webp', rules_cloud: 'assets/menu/rules_cloud.webp' };
const HERO_FRAME_SLOTS = [
  { l: 17.5, t: 15.95, w: 28.2, h: 12.05 }, { l: 53.2, t: 15.95, w: 28.2, h: 12.05 },
  { l: 17.5, t: 31.58, w: 28.2, h: 12.05 }, { l: 53.2, t: 31.58, w: 28.2, h: 12.05 },
  { l: 17.5, t: 47.20, w: 28.2, h: 12.10 }, { l: 53.2, t: 47.20, w: 28.2, h: 12.10 },
  { l: 17.5, t: 62.83, w: 28.2, h: 12.05 }, { l: 53.2, t: 62.83, w: 28.2, h: 12.05 },
  { l: 17.5, t: 78.55, w: 28.2, h: 12.05 }, { l: 53.2, t: 78.55, w: 28.2, h: 12.05 }
];
let setupAlign = 'good', setupAlignManual = false;
function setSetupAlign(side) { if (!['good', 'neutral', 'evil'].includes(side)) return; setupAlign = side; setupAlignManual = true; renderSetup(); }
function renderSetup() {
  { const gt = $('game-type'); if (gt) { gt.innerHTML = ''; Object.entries(GMODES).forEach(([k, m]) => { const b = el('button', 'gtile' + ((setup.gmode || 'classic') === k ? ' on' : ''), `<img src="${m.img}" alt=""><span><b>${m.n}</b><small>${m.d}</small></span>`); b.dataset.gmode = k; b.disabled = isGuest(); b.onclick = () => setGType(k); gt.appendChild(b); }); }
    const mr = $('mode-rules-btns'); if (mr && !mr.childElementCount) {
      [['classic', 'Klasická hra', 'Přehrát krátký film a zobrazit pravidla klasického Grumpstone'],
       ['frozen', 'Zmrzlej kraj', 'Zobrazit textová pravidla pro Zmrzlej kraj, zmrzlej mrav!'],
       ['cloud', 'Oblačné město', 'Přehrát film k Oblačnému městu a zobrazit pravidla']].forEach(([k, lbl, tip]) => {
        const b = el('button', 'rule-medallion', `<img src="${MENU_IMG['rules_' + k]}" alt="${lbl}"><span>${lbl}</span>`);
        b.type = 'button'; b.dataset.rmode = k; b.title = tip;
        b.onclick = () => {
          if (k === 'classic') playModeVideo(INTRO_CLASSIC_SRC, () => openModeRules('classic'));
          else if (k === 'cloud') playModeVideo(INTRO_CLOUD_SRC, () => openModeRules('cloud'));
          else openModeRules('frozen');
        };
        mr.appendChild(b);
      });
    }
    const fz = $('fz-setup'); if (fz) { fz.innerHTML = ''; const on = setup.gmode === 'frozen' && !(setup.mode === 'online' && (!NET.role || !setup.players.length)); fz.classList.toggle('hidden', !on); if (on) fzSetupPanel(fz); }
    const hint = document.querySelector('#screen-setup .setup-box > p.hint'); if (hint) { if (!hint.dataset.orig) hint.dataset.orig = hint.innerHTML; hint.innerHTML = setup.gmode === 'cloud' ? `Oblačné město: klasický Grumpstone na mapě létajících ostrovů – všichni začínají na Hlavním stanovišti s ${MAX_HP} ❤️ a ${CL_RULES.START_GOLD} 🪙. Bez bossů, orků a karet osudu; úroveň jen z úkolů.` : hint.dataset.orig; } }
  const gm = $('game-mode');
  if (gm) { gm.innerHTML = '';
    [['hot', '👥 Hra více hráčů u jednoho zařízení'], ['ai', '🤖 1 hráč + počítač'], ['online', '🌐 Online hra']].forEach(([m, t]) => { const b = el('button', setup.mode === m ? 'on' : '', t); b.dataset.mode = m;
      b.disabled = !!NET.role && m !== 'online'; b.onclick = () => setGameMode(m); gm.appendChild(b); });
    const ab = $('ai-setup'); ab.innerHTML = '';
    const onl = setup.mode === 'online';
    $('player-setup').classList.toggle('hidden', onl && (!NET.role || !setup.players.length));
    $('btn-play').classList.toggle('hidden', onl && !isHostNet());
    $('btn-play').textContent = onl ? '🌐 Spustit online hru' : 'Vyrazit na výpravu';
    if (onl) netSetupPanel(ab);
    const anyAI = setup.players.some(q => q.ai);
    if (setup.mode === 'ai') {
      ab.appendChild(el('h3', '', 'Počet počítačových soupeřů'));
      const sg = el('div', 'seg'); sg.id = 'ai-count';
      for (let k = 1; k < maxPl(); k++) { const b = el('button', setup.players.filter(q => q.ai).length === k ? 'on' : '', k); b.dataset.k = k; b.onclick = () => setAiCount(k); sg.appendChild(b); }
      ab.appendChild(sg);
    }
    if ((anyAI || setup.mode === 'ai') && !onl) {
      ab.appendChild(el('h3', '', 'Obtížnost počítače'));
      const dg = el('div', 'seg seg-wide'); dg.id = 'ai-diff';
      [['normal', '🙂 Normální'], ['hard', '😈 Těžká']].forEach(([d, t]) => { const b = el('button', setup.diff === d ? 'on' : '', t); b.dataset.diff = d; b.onclick = () => { setup.diff = d; renderSetup(); }; dg.appendChild(b); });
      ab.appendChild(dg);
      ab.appendChild(el('p', 'hint', setup.diff === 'hard' ? 'Těžká: počítač hraje chamtivě – lépe odhaduje souboje, jde tvrdě po Grumpstone bodech a brzdí vedoucího hráče.' : 'Normální: počítač hraje opatrně a občas se rozhodne trochu náhodně.'));
    }
    $('pc-h').classList.toggle('hidden', setup.mode === 'ai' || onl); $('player-count').classList.toggle('hidden', setup.mode === 'ai' || onl);
  }
  const pc = $('player-count'); pc.innerHTML = '';
  for (let n = 1; n <= maxPl(); n++) {
    const b = el('button', n === setup.n ? 'on' : '', n); b.dataset.n = n;
    b.onclick = () => { setup.n = n; while (setup.players.length < n) setup.players.push(defaultPlayer(setup.players.length)); setup.players.length = n; setupTab = Math.min(setupTab, n - 1); renderSetup(); };
    pc.appendChild(b);
  }
  const box = $('player-setup'); box.innerHTML = '';
  if (!setup.players.length) return;
  if (!isGuest()) {
    const rrow = el('div', 'setup-rand-row');
    rrow.appendChild(el('p', 'setup-rand-hint', 'Vyber každému hráči hrdinu, nebo vylosuj náhodnou sestavu:'));
    const rbAll = el('button', 'btn btn-gold', '🎲 Náhodná sestava'); rbAll.type = 'button'; rbAll.id = 'btn-random-party';
    rbAll.onclick = () => randomizeAllHeroes();
    rrow.appendChild(rbAll);
    box.appendChild(rrow);
  }
  // záložky hráčů
  const tabs = el('div', 'ptabs');
  if (!netCanEditSeat(setupTab)) setupTab = NET.mySeat;
  setup.players.forEach((pl, i) => {
    const h = heroById(pl.hero), col = COLORS.find(c => c.id === pl.color).c;
    const noLbl = (pl.ai && fzSideLock() === 'none') ? 'hrdina po hlasování' : 'Nevybráno';
    const t = el('button', 'ptab' + (i === setupTab ? ' on' : '') + (pl.ai ? ' ai' : '') + (h ? '' : ' nohero'), `<img src="${setupImg(pl)}" alt="" style="border-color:${col}"><span><b>${pl.ai ? '🤖 ' : ''}${pl.name || 'Hráč ' + (i + 1)}</b><small>${h ? h.name : noLbl}</small></span>`);
    t.dataset.tab = i; t.onclick = () => { if (!netCanEditSeat(i)) { toast(`${pl.name} si hrdinu vybírá sám na svém zařízení.`); return; } setupTab = i; setupAlignManual = false; renderSetup(); }; tabs.appendChild(t);
  });
  box.appendChild(tabs);
  const pl = setup.players[setupTab], i = setupTab;
  const d = el('div', 'pset');
  const head = el('div', 'pset-head');
  const inp = el('input'); inp.value = pl.name; inp.maxLength = 18; inp.setAttribute('aria-label', 'Jméno hráče');
  inp.oninput = () => { pl.name = inp.value; const tb = box.querySelector(`.ptab[data-tab="${i}"] b`); if (tb) tb.textContent = inp.value || 'Hráč ' + (i + 1); };
  inp.onchange = () => netSeatChanged(i);
  head.appendChild(el('b', '', `Hráč ${i + 1}`)); head.appendChild(inp);
  const cols = el('div', 'colors');
  COLORS.slice(0, setup.gmode === 'cloud' ? 8 : 6).forEach(c => { // v57
    const b = el('button', pl.color === c.id ? 'on' : ''); b.style.background = c.c; b.title = c.n;
    b.disabled = setup.players.some((o, j) => j !== i && o.color === c.id);
    b.onclick = () => { pl.color = c.id; renderSetup(); netSeatChanged(i); };
    cols.appendChild(b);
  });
  head.appendChild(cols);
  const aiL = el('label', 'ai-toggle', `<input type="checkbox" ${pl.ai ? 'checked' : ''}> 🤖 Hraje počítač`); aiL.title = 'Za tohoto hráče táhne počítač (lze kombinovat lidi a počítač).';
  aiL.querySelector('input').onchange = e => { pl.ai = e.target.checked; if (pl.ai) aiRandomize(pl, i); else if (/^Počítač \d+$/.test(pl.name)) pl.name = 'Hráč ' + (i + 1); renderSetup(); };
  if (setup.mode !== 'online') head.appendChild(aiL);
  if (pl.ai) { const rb = el('button', 'btn btn-dark btn-sm', '🎲 Náhodný hrdina'); rb.onclick = () => { aiRandomize(pl, i); renderSetup(); netSeatChanged(i); }; head.appendChild(rb); }
  if (pl.ai && isHostNet() && i > 0) { const xb = el('button', 'btn btn-dark btn-sm', '✖ Odebrat počítač'); xb.onclick = () => netRemoveSeat(i); head.appendChild(xb); }
  d.appendChild(head);
  d.appendChild(el('div', 'pick-hint', setup.gmode === 'frozen' ? '❄️ Zmrzlej kraj (Dočasná aliance): dobří, zlí i neutrálové mohou hrát pospolu! Vyber libovolného hrdinu (šedé karty už mají jiní hráči).' : 'Vyber hrdinu (klepnutím). Šedé karty už mají jiní hráči.'));
  const detail = el('div', 'hero-detail');
  d.appendChild(detail);
  const showDetail = h => { if (!h) { detail.innerHTML = `<div class="nohero-pick"><img src="${colorImg(pl.color)}" alt=""><span>${fzSideLock() === 'none' ? 'Po hlasování o stranu si tu vybereš hrdinu.' : fzSideLock() ? 'Klepni na hrdinu své strany – kdo dřív klikne, ten ho má.' : 'Zatím není vybraný žádný hrdina. Klepni na hrdinu v rámu níže, nebo použij tlačítko „🎲 Náhodná sestava“.'}</span></div>`; return; } detail.innerHTML = `<b>${h.name}</b> · ${h.cls} · ${alignBadge(h)} ${sideTag(h)}<br>${h.desc}${h.motto ? `<br><i>${h.motto}</i>` : ''}${h.note ? `<br><i>${h.note}</i>` : ''}${h.lore ? `<details class="hero-lore"><summary>📜 Příběh</summary><div class="lore-imgs">${ASSETS['art_' + h.id] ? `<img src="${ASSETS['art_' + h.id]}" alt="">` : ''}${ASSETS['fig_' + h.id] ? `<img class="fig" src="${ASSETS['fig_' + h.id]}" alt="figurka" title="Figurka">` : ''}</div><div class="lore-body">${loreHTML(h.lore)}</div></details>` : ''}<br><small>Statistiky (prozatímní): ${['boj', 'obr', 'int', 'cha'].map((k, i) => `${STAT_NAME[k]} ${HSTAT[h.id][i]}`).join(' · ')} · hlavní vlastnost: <b>${TRAIN_ALLOW[ROLE[h.id]].map(x => STAT_NAME[x]).join(' a ')}</b> (placený trénink 1× za level)</small>`; };
  // v68: 3 medailony (Kladní / Neutrální / Záporní) + pergamenový rám 2×5
  const lkNow = fzSideLock();
  if (!setupAlignManual) {
    if (lkNow && lkNow !== 'none') setupAlign = lkNow;
    else { const curH = heroById(pl.hero); if (curH && curH.side) setupAlign = curH.side; }
  }
  const alignLabels = { good: 'Kladní', neutral: 'Neutrální', evil: 'Záporní' };
  const atabs = el('div', 'align-tabs');
  SIDE_ORDER.forEach(side => {
    const offTab = !!lkNow && lkNow !== 'none' && side !== lkNow;
    const tb = el('button', 'align-tab' + (setupAlign === side ? ' on' : '') + (offTab ? ' off-side' : ''), '<img src="' + MENU_IMG[side] + '" alt="' + alignLabels[side] + '"><span class="sr-only">' + alignLabels[side] + '</span>');
    tb.type = 'button'; tb.dataset.align = side; tb.title = SIDE_GROUP[side];
    tb.setAttribute('aria-label', alignLabels[side]);
    tb.setAttribute('aria-pressed', setupAlign === side ? 'true' : 'false');
    tb.onclick = () => setSetupAlign(side);
    atabs.appendChild(tb);
  });
  d.appendChild(atabs);
  const frameWrap = el('div', 'hero-frame-wrap');
  const frameBg = el('img', 'hero-frame-bg'); frameBg.src = MENU_IMG.frame; frameBg.alt = 'Grumpstone – výběr hrdinů';
  frameWrap.appendChild(frameBg);
  SIDE_ORDER.forEach(side => {
    const hs = el('div', 'heroes hero-frame-grid' + (setupAlign === side ? ' active' : ' hidden'));
    hs.dataset.side = side;
    HEROES.filter(h => h.side === side).forEach((h, idx) => {
      const slot = HERO_FRAME_SLOTS[idx]; if (!slot) return;
      const owner = setup.players.findIndex((o, j) => j !== i && o.hero === h.id);
      const off = !!lkNow && h.side !== lkNow;
      const ownHtml = owner >= 0 ? ('<em>' + (setup.players[owner].name || ('Hráč ' + (owner + 1))) + '</em>') : '';
      const chkHtml = pl.hero === h.id ? '<i class="slot-check">✔</i>' : '';
      const b = el('button', 'hero hero-slot' + (pl.hero === h.id ? ' on' : '') + (owner >= 0 ? ' taken' : '') + (off ? ' off-side' : ''), '<span class="hp-img"><img src="' + ASSETS[h.img] + '" alt="' + h.name + '" loading="lazy">' + ownHtml + chkHtml + '</span><span class="h-txt"><b>' + h.name + '</b></span>');
      b.type = 'button'; b.style.left = slot.l + '%'; b.style.top = slot.t + '%'; b.style.width = slot.w + '%'; b.style.height = slot.h + '%';
      b.dataset.hero = h.id; b.title = h.name + ' · ' + h.cls + ' — ' + h.desc + (h.note ? ' ' + h.note : '');
      b.disabled = owner >= 0 || off;
      const hov = () => !window.matchMedia || window.matchMedia('(hover: hover)').matches;
      b.onmouseenter = () => { if (hov()) showDetail(h); }; b.onfocus = () => { if (hov()) showDetail(h); };
      b.onmouseleave = () => { if (hov()) showDetail(heroById(pl.hero)); };
      b.onclick = () => { pl.hero = h.id; if (setup.gmode === 'cloud') pl.team = null; setupAlign = h.side; setupAlignManual = true; renderSetup(); netSeatChanged(i); if (setup.gmode === 'cloud' && !pl.ai && h.side === 'neutral') clTeamAsk(i); };
      hs.appendChild(b);
    });
    frameWrap.appendChild(hs);
  });
  d.appendChild(frameWrap);
  showDetail(heroById(pl.hero));
  if (setup.gmode === 'cloud') d.appendChild(clTeamSetupBox(pl, i)); // v57 týmy
  box.appendChild(d);
}

function newGame() {
  applyMap('classic'); // v52: schopnosti měst a start vždy z klasické mapy; Oblačné město si mapu přepne v clNewGame/startGame
  const gmode = setup.gmode === 'frozen' ? 'frozen' : setup.gmode === 'cloud' ? 'cloud' : 'classic';
  S = {
    v: 1, round: 1, cur: 0, steps: 0, canUse: false, lock: 'start', stayed: false,
    abilities: rollAbilities(), log: [], shops: {}, pending: null, combat: null, bosses: {}, npcOn: true, npcDeck: null, npcDiscard: [], npc: null,
    players: setup.players.map((pl, i) => ({
      name: (pl.name || '').trim() || 'Hráč', hero: pl.hero, side: heroById(pl.hero).side, color: COLORS.find(c => c.id === pl.color).c,
      hp: MAX_HP, gold: gmode === 'classic' ? 3 + i : 5, karma: 0, level: 1, gp: 0, loc: START, items: [], potions: 0, horse: false, mount: null,
      train: { boj: 0, obr: 0, int: 0, cha: 0 }, intel: [], xp: 0, quests: [], blessing: false, equip: [], bag: [], status: [], usedCards: [], ai: !!pl.ai,
      team: setup.gmode === 'cloud' ? (pl.team || null) : undefined // v57
    }))
  };
  S.players.forEach(q => { if (isZyr(q)) q.egg = { s: 'carry', since: 1 }; }); // v37 Zyrasha: vajíčko na zádech od 1. kola
  S.aiDiff = setup.diff || 'normal';
  S.mode = setup.gmode === 'frozen' ? 'frozen' : setup.gmode === 'cloud' ? 'cloud' : 'classic'; // v38 herní mód (v45 + Oblačné město)
  if (S.mode === 'frozen') { S.orcsOn = false; S.fz = { side: 'alliance', gul: null, trail: [], gulMoves: 0 };
    fzGuildSetup();
    addLog(`❄️ Zmrzlej kraj, zmrzlej mrav! Kooperace – dočasná aliance (dobří, zlí i neutrálové společně proti mrazu). Po ${FZ_FINAL_ROUND}. kole přijde ${GUL.name}.`, true); }
  addLog('Výprava vyráží z Telgarionu! Schopnosti měst a vesnic byly náhodně rozdány.', true);
  if (S.players.some(isAI)) addLog(`🤖 Počítačoví soupeři: ${S.players.filter(isAI).map(q => q.name).join(', ')} – obtížnost ${aiCfg().n}.`, true);
  addLog(`Kolo 1 – na tahu ${S.players[0].name}.`, true);
  if (S.mode === 'cloud') clNewGame(); // v45
}

// ---------- HRA ----------
function startGame() {
  if (S.mode === 'cloud' && S.cl) { try { localStorage.removeItem('grumpstone_save'); } catch (e) {} S = null; toast('Uložená hra starého Oblačného města už nejde načíst – Oblačné město je nově na klasickém enginu. Začni novou hru.'); initSetup(); show('screen-setup'); return; } // v52
  if (S.mode !== 'frozen' && S.mode !== 'cloud') S.mode = 'classic'; // v38: starší uložení = Classic
  if (S.tutorial && S.mode === 'frozen') { S.mode = 'classic'; delete S.fz; delete S.orcsOn; S.log = (S.log || []).filter(l => !/^❄️/.test(l.t || '')); } // v38: tutoriál je vždy Classic
  if (isFrozen() && !S.fz) S.fz = { side: null, roll: [], gul: null, trail: [], gulMoves: 0 };
  if (isFrozen() && !S.fz.guilds) fzGuildSetup(); // v39 starší uložení
  mapMode = null; ensureMap(); // v52: mapa + NPC balíček režimu (klasika / Oblačné město)
  if (!S.gid) S.gid = Date.now().toString(36) + rnd(1000); // v26: id hry – kartu osudu ukáže každý klient jednou za kolo
  sanitizeItems();
  S.players.forEach(p => { migrateGear(p); p.mount = mountOf(p); p.horse = !!p.mount; if (p.potions > POTION_MAX) p.potions = POTION_MAX; if (!p.bag) p.bag = []; if (!p.status) p.status = []; delete p.items; });
  S.bosses = S.bosses || {}; S.players.forEach(p => { if (!p.usedCards) p.usedCards = []; if (p.xp == null) p.xp = 0; if (!p.quests) p.quests = []; p.train = Object.assign({ boj: 0, obr: 0, int: 0, cha: 0 }, p.train); if (isZyr(p) && !(p.egg && (p.egg.s === 'carry' || (p.egg.s === 'buried' && BY_ID[p.egg.loc])))) p.egg = { s: 'carry', since: S.round }; }); // v37 Zyrasha: starší / poškozené uložení = vajíčko nosí od teď
  if (Array.isArray(S.npcDeck) && S.npcDeck.length) { const seen = new Set([...S.npcDeck, ...(S.npcDiscard || [])]); NPC.forEach(c => { if (!seen.has(c.id)) S.npcDeck.splice(rnd(S.npcDeck.length + 1), 0, c.id); }); } // v38: nové NPC karty se zamíchají i do rozehraných her
  show('screen-game');
  $('map-img').src = isCloud() ? ASSETS.cl_map : isFrozen() ? ASSETS.map_frozen : ASSETS.map;
  document.body.classList.toggle('frozen-mode', isFrozen());
  $('btn-trade').innerHTML = isFrozen() ? '🎁 Darovat' : '🤝 Obchod mezi hráči'; $('btn-trade').title = isFrozen() ? 'Darovat zlaťáky nebo předmět spoluhráči na stejné lokaci' : 'Obchod s ostatními hráči';
  buildBoard();
  if (isCloud()) clAssignTeams(true); // v57
  renderAll();
  setTimeout(centerOnActive, 60);
  $('menu-npc').textContent = 'NPC karty: ' + (S.npcOn === false ? 'vypnuto' : 'zapnuto');
  $('npc').classList.add('hidden');
  if (S.npc) setTimeout(openNpc, 120);
  else if (S.pending) setTimeout(() => openPanel(S.pending.loc), 120);
  if (S.combat) setTimeout(openCombat, 150); else $('combat').classList.add('hidden');
  if (S.over && !S.combat) setTimeout(showVictory, 200); else if (S.finalePending && !S.combat && !isAI(cur())) setTimeout(openFinale, 200);
  save();
  aiGen++; aiBusy = false; aiKick(700);
  if (S.online && !NET.role) netHost(S.online.code); // hostitel po obnovení stránky znovu otevře místnost
  if (S.online && NET.role) { netStartPoll(); netFlushPending(); netCloudCheck(true); }
  netBar();
}

function buildBoard() {
  const svg = $('paths'); svg.innerHTML = '';
  const NS = 'http://www.w3.org/2000/svg';
  const done = new Set();
  PLACES.forEach(a => ADJ[a.id].forEach(bid => {
    const k = [a.id, bid].sort().join('|'); if (done.has(k)) return; done.add(k);
    const b = BY_ID[bid]; const ln = document.createElementNS(NS, 'line');
    ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y); ln.setAttribute('x2', b.x); ln.setAttribute('y2', b.y);
    ln.dataset.k = k; if (SEA.has(a.id + '|' + bid)) ln.classList.add('sea');
    svg.appendChild(ln);
  }));
  const tk = $('tokens'); tk.innerHTML = '';
  PLACES.forEach(p => {
    const kind = isSettlement(p) ? p.type : 'wild ' + p.type;
    const b = el('button', 'token ' + kind, (mapTokenOf(p) ? `<img class="ic tok65" src="${mapTokenOf(p)}" alt="" draggable="false">` : `<span class="ic">${iconOf(p)}</span>`) + `<span class="lbl">${p.name}</span>`);
    b.style.left = (p.x / MAP_W * 100) + '%'; b.style.top = (p.y / MAP_H * 100) + '%';
    if (mapTokenOf(p)) b.classList.add('tok65');
    b.dataset.id = p.id; b.title = `${p.name} – ${p.tl || TYPE_LABEL[p.type]}`; b.setAttribute('aria-label', p.name);
    b.onclick = () => openPanel(p.id);
    tk.appendChild(b);
  });
  requestAnimationFrame(fitUnits);
}
function fitUnits() {
  const b = $('board'), w = $('board-scroll'); if (!b || !w.clientWidth) return;
  let base = Math.min(w.clientWidth, w.clientHeight * MAP_W / MAP_H);
  if (w.clientWidth < 760 || (window.innerHeight <= 540 && window.innerWidth > window.innerHeight)) base = Math.max(base, 1100); // mobil (na výšku i na šířku): větší mapa, posouvá se prstem
  const W = Math.round(base * zoom);
  b.style.width = W + 'px';
  b.style.setProperty('--u', (W / MAP_W) + 'px');
}
window.addEventListener('resize', fitUnits);

// v11 pohyb: pozemní cesty volně; na moře jen na palubě lodi (zaplaceno v tomto kole) nebo nouzovým stopem (0 🪙, 1 sousední mořská cesta, zdržení).
const sideOf = p => p.side || heroById(p.hero).side;
const shipAllowed = (p, id) => !isMole(p) && SHIPS[id].sides.includes(sideOf(p));
// v15 Velebníček Vodička umí plavat: bez lodi a zdarma 1 sousední lokace po mořské cestě za pochod (ne skok lodí kamkoli).
const SWIM_HEROES = new Set(['vodicka']);
const canSwim = p => !!p && SWIM_HEROES.has(p.hero);
function shipOf(p) { const i = S.players.indexOf(p), s = S.ships && S.ships[i]; return s && s.round === S.round && SHIPS[s.id] ? s.id : null; }
// v16 Chadimpetro – Podzemní chodby: jedním pochodem až o 2 lokace po souši (prostřední lokaci podkope – žádná akce ani setkání). Nikdy na moře.
function tunnelVia(p, to) { if (!isMole(p) || !LADJ[p.loc] || LADJ[p.loc].has(to)) return null; return [...LADJ[p.loc]].find(m => LADJ[m].has(to) && m !== to) || null; }
// ADDITIONS 24: Královský výběrčí – toto kolo stojí každý vstup do MĚSTA (i průchod) 4 zlaté; s méně než 4 zlatými se do města nedostaneš
const cityTax = () => { const f = eventFx('city_tax'); return f ? (f.v || 4) : 0; };
const taxWhy = (p, to) => { const t = cityTax(); return t && BY_ID[to] && BY_ID[to].type === 'city' && to !== p.loc && p.gold < t ? `👑 Královský výběrčí: vstup do města ${BY_ID[to].name} stojí ${t} 🪙 – máš jen ${p.gold} 🪙, stráž tě nepustí dovnitř ani skrz.` : null; };
function moveKind(p, to) { return (S && S.bedTurn) || taxWhy(p, to) ? null : moveKindRaw(p, to); }
function moveKindRaw(p, to) {
  if (!BY_ID[to] || to === p.loc) return null;
  if (fzVillageBlock(to)) return null; // v39 Guldarin zuří: do vesnic ani přes ně
  if (wheelRoadBlock(p, to)) return null; // v40 kolo osudu: Zasněžené cesty (kdo nezaplatil 3 🪙)
  if (isMole(p)) return LADJ[p.loc] && LADJ[p.loc].has(to) ? 'land' : tunnelVia(p, to) && !OFFSHORE.has(to) ? 'tunnel' : null;
  if (LADJ[p.loc].has(to)) return 'land';
  const seaEdge = SEA.has(p.loc + '|' + to);
  if (!fzShipsOn()) return shipOf(p) && fzIsleSail(p) && OFFSHORE.has(to) ? 'ship' : null; // v38 sudá kola: led praská; v40: kdo je na ostrově, pluje za 1 🪙 jen mezi ostrovy
  if (shipOf(p) && isCoast(p.loc) && (seaEdge || isCoast(to))) return 'ship'; // na palubě: kterákoli mořská lokace i přístav
  if (seaEdge && canSwim(p)) return 'swim'; // v15 Vodička: plavání – 1 sousední lokace přes vodu za pochod, zdarma
  if (seaEdge && !shipOf(p) && p.gold < shipPrice(p) && !S.hitched) return 'hitch';
  return null;
}
// v34 Anchelus Papa: 🪽 Teleport – kamkoli na mapě zdarma (bez pochodu i bez akce lokace), jen každé druhé kolo (použije v kole N, pauza N+1, znovu N+2).
const FLY_HEROES = new Set(['anchelus']), FLY_CD = 2;
const isFlyer = p => !!p && FLY_HEROES.has(p.hero);
const flyReady = p => !!p && isFlyer(p) && (!p.flyR || S.round >= p.flyR + FLY_CD);
const flyLeft = p => (!p || flyReady(p)) ? 0 : Math.max(0, (p.flyR || 0) + FLY_CD - S.round);
function flyLabel(p) { const n = flyLeft(p); return n ? `Teleport za ${n} ${n === 1 ? 'kolo' : 'kola'}` : 'Teleport připraven'; }
function flyWhy(p, to) {
  if (!isFlyer(p)) return 'Teleportovat se umí jen Anchelus Papa.';
  if (to && to === p.loc) return 'Tady už stojíš.';
  if (to && fzVillageBlock(to)) return '🧊 Guldarin zuří: toto kolo nelze cestovat do vesnic.';
  if (to && wheelRoadBlock(p, to)) return '🎡 Zasněžené cesty: nezaplatil jsi 3 🪙 – toto kolo do vesnic nesmíš.';
  if (to && taxWhy(p, to)) return taxWhy(p, to);
  if (!flyReady(p)) return p.flyR === S.round ? `Teleport už v tomto kole použil – ${flyLabel(p)}.` : `🪽 ${flyLabel(p)} – létání ho v této dimenzi vyčerpává.`;
  if (S.dayStay || S.hitched || S.bedTurn) return 'V tomto tahu už se nehýbe.';
  if (shipOf(p)) return 'Na palubě lodi se teleportovat nedá – počkej do přístavu.';
  return null;
}
function flyTo(id) {
  if (finaleBlock()) return;
  const p = cur();
  if (S.combat) { toast('Nejdřív dokonči souboj.'); openCombat(); return; }
  if (S.pending) { toast('Nejdřív dokonči hod kostkou.'); openPanel(S.pending.loc); return; }
  if (S.evq) { maybeEvq(); return; }
  if (!BY_ID[id]) return;
  const why = flyWhy(p, id); if (why) { toast(why); return; }
  const from = BY_ID[p.loc];
  if (window.Juice) { Juice._move = Juice._move || {}; Juice._move[pidx(p)] = { from: from.id, to: id, kind: 'fly' }; }
  S.flown = true; p.flyR = S.round; // v34: zdarma – ani pochod, ani vyhodnocení lokace; pauza do kola flyR+2
  p.loc = id; lastResult = null;
  S.canUse = usesLeft() > 0; S.lock = S.canUse ? null : 'cap';
  addLog(`🪽 ${p.name} se zdarma teleportoval: ${from.name} → ${BY_ID[id].name} (pochody i akce mu zůstávají; ${flyLabel(p).toLowerCase()}).`);
  const vx = [visitEvent(p, BY_ID[id]), titleIncome(p, BY_ID[id]), rumorVisit(p, BY_ID[id]), claimVisit(p, BY_ID[id]), orcVisit(p, id), wheelQuestVisit(p, id), gruptaVisit(p, id), lawsuitVisit(p, BY_ID[id])].filter(Boolean).join('<br>');
  keeperBonus();
  const qd = completeQuests(p);
  renderAll(); save(); openPanel(p.loc);
  lastResult = `<div class="ev-free">🪽 Teleport: ${from.name} → <b>${BY_ID[id].name}</b> (zdarma). ${S.canUse ? 'Tady smíš využít akci lokace a pořád máš své pochody.' : 'Akci lokace tu už nevyužiješ, pochody ti ale zůstávají.'} <i>${flyLabel(p)}.</i></div>` + (vx ? `<div class="ev-free">${vx}</div>` : '') + (qd || '');
  renderPanel(); if (qd) toast('✅ Úkol splněn!');
  maybeEvq();
}
// v27 Varkhon Dušejed: Vysátí duše – 1× za 2 kola vysaje 4 ❤️ (v31: oslabeno z 8; jen hráči, nikdy bossové) z hrdiny na stejné/sousední lokaci, sám se vyléčí o tolik (stojí 1 akci lokace)
const DRAIN_HEROES = new Set(['varkhon']), DRAIN_HP = 4, DRAIN_CD = 2;
const isDrainer = p => !!p && DRAIN_HEROES.has(p.hero);
const drainNear = (p, q) => q.loc === p.loc || [...(ADJ[p.loc] || [])].includes(q.loc);
const drainReady = p => !p.drainR || S.round >= p.drainR + DRAIN_CD;
function drainWhy(p, q) {
  if (inBed(q)) return `🛏️ ${q.name} leží v krčmě v peřinách – toto kolo na něj nikdo nesmí.`; // v31 Zalezli do peřin
  if (!isDrainer(p)) return 'Vysávat duše umí jen Varkhon Dušejed.';
  if (isFrozen()) return 'Ve Zmrzlém kraji spoluhráčům duše nevysáváš – jste jeden tým.';
  if (!q || q === p) return 'Vyber jiného hrdinu.';
  if (!S.players.includes(q)) return 'Vysát lze jen duši hrdiny (hráče), ne bosse.'; // v31
  if (!drainReady(p)) return `Vysátí duše použil v ${p.drainR}. kole – znovu až v ${p.drainR + DRAIN_CD}. kole.`;
  if (!S.canUse || S.pending || S.combat) return 'Vysátí stojí jedno vyhodnocení akce lokace – tady už ho nemáš.';
  if (!drainNear(p, q)) return `${q.name} je příliš daleko (jen stejná nebo sousední lokace).`;
  if (q.hp <= 1) return `${q.name} už nemá co vysát (1 ❤️).`;
  return null;
}
function drainTargets(p) { return S.players.filter(q => q !== p && isDrainer(p) && drainNear(p, q)); }
function drainSoul(qi) {
  if (typeof qi !== 'number' || !S.players[qi]) return; // v31: jen index hráče
  if (finaleBlock()) return;
  const p = cur(), q = S.players[qi], why = drainWhy(p, q); if (why) { toast(why); return; }
  const take = Math.min(DRAIN_HP, q.hp - 1), o = p.hp, mx = MAX_HP;
  q.hp -= take; p.hp = Math.min(mx, p.hp + take); p.drainR = S.round;
  spendUse('drain');
  const msg = `💀 ${p.name} (Varkhon) vysál duši hráči ${q.name}${q.loc === p.loc ? '' : ' na sousední lokaci ' + BY_ID[q.loc].name}: ${q.name} −${take} ❤️ (zbývá ${q.hp}), ${p.name} ${o} → ${p.hp} ❤️. Další vysátí až v ${S.round + DRAIN_CD}. kole.`;
  addLog(msg); lastResult = `<div class="ev-free drain-res">${msg}</div>`;
  renderAll(); save(); if (panelLoc) { openPanel(panelLoc); lastResult = `<div class="ev-free drain-res">${msg}</div>`; renderPanel(); }
  toast(`💀 Vysátí duše: −${take} ❤️ ${q.name}, +${p.hp - o} ❤️`);
}
const MOLE_WATER = 'Chadimpetro do vody ani na loď nevleze – jakmile nemá půdu pod nohama, ztrácí hlavu.';
function seaWhy(p, to) {
  if (moveKind(p, to)) return null;
  if (!fzShipsOn() && !isMole(p) && (SEA.has(p.loc + '|' + to) || (isCoast(to) && isCoast(p.loc) && !(MAINLAND.has(to) && MAINLAND.has(p.loc))))) { if (fzIsleSail(p) && OFFSHORE.has(to)) return p.gold >= shipPrice(p) ? `🧊⛵ Zamrzlé kolo: z ostrova na ostrov tě loď sveze za ${shipPrice(p)} 🪙 – klikni na žeton lodi. Pevnina je toto kolo zamrzlá.` : `🧊 Na plavbu mezi ostrovy potřebuješ ${shipPrice(p)} 🪙.`; return fzIceWhy(p); }
  if (taxWhy(p, to) && moveKindRaw(p, to)) return taxWhy(p, to);
  if (isMole(p)) return (SEA.has(p.loc + '|' + to) || OFFSHORE.has(to)) ? MOLE_WATER : null;
  if (SEA.has(p.loc + '|' + to) || (isCoast(to) && isCoast(p.loc) && !(MAINLAND.has(to) && MAINLAND.has(p.loc)))) return p.gold >= shipPrice(p) ? `⛵ Na moře se dostaneš jen lodí – klikni na žeton lodi (${shipCostTxt(p)}, platí celé kolo).` : 'Nouzový stop už jsi v tomto tahu využil.';
  return null;
}
function reachable() { if (S.steps >= MAXST()) return new Set(); const p = cur(); return new Set(PLACES.map(x => x.id).filter(id => moveKind(p, id))); }
function shipWhy(p, id) {
  if (S.combat || S.pending || S.npc) return 'Nejdřív dokonči rozehranou akci.';
  if (!fzShipsOn() && !fzIsleSail(p)) return fzIceWhy(p);
  if (isMole(p)) return MOLE_WATER;
  if (!shipAllowed(p, id)) return `${SHIPS[id].n} vozí jen ${SHIPS[id].sides.map(x => SIDE_GROUP[x].toLowerCase()).join(' a ')} hrdiny.`;
  if (shipOf(p)) return `Na palubě už jsi (${SHIPS[shipOf(p)].n}) – platí do konce kola.`;
  if (!fzShipsOn() && !OFFSHORE.has(p.loc)) return fzIceWhy(p);
  if (!isCoast(p.loc)) return 'Nalodit se můžeš jen v přístavu (Černovod, Stříbrný Hradec, Rybářská osada, Šedý přístav) nebo na moři.';
  if (S.steps >= MAXST()) return 'Pochody máš vyčerpané.';
  if (p.gold < shipPrice(p)) return `Nemáš ${shipPrice(p)} 🪙 – zbývá nouzový stop na obchodní lodi (jen 1 sousední mořská lokace, zdržení).`;
  return null;
}
function boardShip(id) { if (isCloud()) return false; // v54 Oblačné město bez lodí
  const p = cur(), why = shipWhy(p, id); if (why) { toast(why); return false; }
  const cost = shipPrice(p); p.gold -= cost; S.ships = S.ships || {}; S.ships[S.cur] = { id, round: S.round };
  addLog(fzIsleSail(p) ? `⛵🧊 ${p.name} se nalodil na ${SHIPS[id].n} (−${cost}Z) – zamrzlé kolo: do konce kola pluje jen mezi ostrovy.` : `⛵ ${p.name} se nalodil na ${SHIPS[id].n} (${cost ? '−' + cost + 'Z' : 'zdarma – ' + curEvent().name}) – do konce kola může jedním pochodem na kteroukoli mořskou lokaci.`);
  seaProfit(p); renderAll(); save(); if (panelLoc) openPanel(panelLoc); return true;
}
// v31 karta osudu Zisk na otevřeném moři: kdo toto kolo pluje lodí (nalodí se a zaplatí běžnou cenu), vyléčí si zdarma 5 ❤️ (max MAX_HP), 1× za kolo
function seaProfit(p) { const f = eventFx('sea_profit'); if (!f) return 0; const i = pidx(p), H = evArr('seaHealed'); if (H.includes(i)) return 0; H.push(i);
  const o = p.hp; p.hp = Math.min(MAX_HP, p.hp + (f.v || 5)); addLog(`🌊 Zisk na otevřeném moři: ${p.name} si na palubě odpočinul – +${p.hp - o} ❤️ zdarma (${p.hp}/${MAX_HP}).`); return p.hp - o; }
function openShipModal(id) {
  const p = cur(), sh = SHIPS[id], why = shipWhy(p, id);
  let m = $('ship-modal'); if (m) m.remove();
  m = el('div', 'mount-modal ship-modal'); m.id = 'ship-modal';
  m.innerHTML = `<div class="mount-sheet"><div class="mount-h">⛵ ${sh.n}</div><div class="mount-sub">${sh.d}</div>
    <img class="ship-pic" src="${sh.img}" alt="${sh.n}">
    ${eventFx('sea_profit') && !(evS().seaHealed || []).includes(pidx(p)) ? `<div class="ev-free">🃏 <b>${curEvent().name}</b>: na palubě si zdarma vyléčíš <b>+5 ❤️</b> (máš ${p.hp}/${MAX_HP}); cena plavby se platí normálně.</div>` : ''}${freeShip(p) ? `<div class="ev-free">🃏 <b>${curEvent().name}</b>: tvoje karma odpovídá tvému charakteru – plavba je toto kolo <b>zdarma</b>.</div>` : ''}<div class="mount-sub">Za <b>${freeShip(p) ? '0 🪙 (zdarma)' : shipPrice(p) + ' 🪙'}</b> jsi na palubě celé kolo${fzIsleSail(p) ? ' – <b>🧊 zamrzlé kolo: pluješ jen mezi ostrovy</b>: na kterýkoli jiný ostrov se dostaneš jedním pochodem. Pevnina i přístavy jsou zamrzlé. Další kolo platíš znovu.<br><small>Nouzový stop ani plavání v zamrzlém kole nejdou.</small></div>' : `: otevřou se všechny mořské lokace a <b>na kteroukoli z nich (i do kteréhokoli přístavu) se dostaneš jedním pochodem</b>. Další kolo platíš znovu.<br><small>Bez peněz: nouzový stop na obchodní lodi – jen 1 sousední mořská lokace a zdržení (akci lokace využiješ v tahu jen jednu).</small></div>`}
    ${why ? `<div class="item-why">🚫 ${why}</div>` : ''}
    <div class="mount-act"><button class="btn btn-dark" id="ship-cancel">Zrušit</button><button class="btn btn-gold" id="ship-ok" ${why ? 'disabled' : ''}>Nastoupit (${shipCostTxt(p)})</button></div></div>`;
  document.body.appendChild(m);
  $('ship-cancel').onclick = () => m.remove();
  $('ship-ok').onclick = () => { if (boardShip(id)) m.remove(); };
}

function renderAll() { ensureMap(); renderCharmBar(); renderTop(); renderBoardState(); renderPlayers(); try { cl57Decorate(); } catch (e) { console.warn(e); } renderLog(); netDecorate(); netBar(); maybeShowEvent(); maybeEvq(); maybeFleeAsk(); renderOrcMeter(); renderOrc(); renderWheel(); }
// ---- Karta osudu: losování a překryv (obrázek → otočit → text → ✔ Přečteno) ----
function drawEvent() {
  if (!EVENTS.length || isCloud() || S.round < EVENT_START_ROUND || S.eventsOn === false || window.GS_NO_EVENTS) return null;
  // ADDITIONS 1: každá karta nejvýš 1× za hru, náhodné pořadí – zamíchaný balíček ve stavu hry (uložení i online); po vyčerpání už žádné události
  if (!Array.isArray(S.eventDeck)) S.eventDeck = shuffle(evPool().map(e => e.id));
  S.eventUsed = S.eventUsed || [];
  evPool().forEach(e => { if (!S.eventUsed.includes(e.id) && !S.eventDeck.includes(e.id)) S.eventDeck.splice(rnd(S.eventDeck.length + 1), 0, e.id); }); // nové karty v rozehrané hře
  S.eventDeck = S.eventDeck.filter(id => EVENT_BY_ID[id]);
  let id = null;
  if (FORCE_EVENT && EVENT_BY_ID[FORCE_EVENT]) { id = FORCE_EVENT; S.eventDeck = S.eventDeck.filter(x => x !== id); } else id = S.eventDeck.pop() || null;
  FORCE_EVENT = null;
  if (!id) { S.event = null; if (!S.eventEmpty) { S.eventEmpty = true; addLog('🃏 Balíček karet osudu je vyčerpán – další události už nepřijdou.', true); } return null; }
  if (!S.eventUsed.includes(id)) S.eventUsed.push(id);
  S.event = { id, round: S.round };
  const e = EVENT_BY_ID[id], has = t => (e.fx || []).some(f => f.t === t);
  S.eventRepeats = S.eventRepeats || {};
  if (e && e.repeatable && (S.eventRepeats[id] || 0) < 1 && S.eventDeck.length >= 5 && Math.random() < 0.6) { S.eventRepeats[id] = (S.eventRepeats[id] || 0) + 1; S.eventDeck.splice(rnd(Math.max(1, Math.floor(S.eventDeck.length / 2))), 0, id); }
  addLog(`🃏 Karta osudu – kolo ${S.round}: ${e.name}.`, true);
  fzEventDraw(e); // v39 Guldarinovy karty
  if (has('hunt')) huntSpawn((e.fx.find(f => f.t === 'hunt').tiers) || [1, 2, 3]); // ADDITIONS 22: Čas na lov
  if (has('gold_all')) { const v = (e.fx.find(f => f.t === 'gold_all').v) || 3; S.players.forEach(p => { p.gold += v; }); S.event.gold = v; // ADDITIONS 19: Krásný to den!
    addLog(`☀️ Krásný to den! Každý hráč dostává ${v} 🪙 (${S.players.map(p => p.name).join(', ')}).`); }
  const evalKarma = (sideType, label, stepPen) => {
    S.event.karmaBonus = []; S.event.karmaStepPen = []; S.event.karmaUsePen = []; S.event.karmaRows = [];
    S.players.forEach((p, i) => {
      if (sideOf(p) !== sideType) return;
      const k = p.karma || 0;
      const ok = sideType === 'evil' ? k < 0 : sideType === 'good' ? k > 0 : (k >= -2 && k <= 2);
      if (ok) { p.gold += 5; addXp(p, 2); S.event.karmaBonus.push(i); S.event.karmaRows.push({ pi: i, ok: true, k }); addLog(label + ' – ' + p.name + ' (karma ' + (k > 0 ? '+' + k : k) + ') splňuje: +5 🪙, +2 zk. a +1 akce lokace toto kolo.'); }
      else { p.gold = Math.max(0, p.gold - 2); p.gp = Math.max(0, (p.gp || 0) - 1); if (stepPen) S.event.karmaStepPen.push(i); else S.event.karmaUsePen.push(i); S.event.karmaRows.push({ pi: i, ok: false, k }); addLog(label + ' – ' + p.name + ' (karma ' + (k > 0 ? '+' + k : k) + ') nesplňuje: −2 🪙, −1 GB a ' + (stepPen ? '−1 pochod' : '−1 akce lokace') + ' toto kolo.'); }
    });
    if (!S.event.karmaRows.length) addLog(label + ': ve hře není žádný dotčený hrdina.');
  };
  if (has('karma_eval_evil')) evalKarma('evil', '😈 Démon', true);
  if (has('karma_eval_good')) evalKarma('good', '☀️ Světlonoš', false);
  if (has('karma_eval_neutral')) evalKarma('neutral', '🪙 Dvě strany mince', false);
  if (has('bed_rest')) { const t = S.players.filter(p => BED_HEROES.has(p.hero)); addLog(t.length ? `🛏️ Zalezli do peřin: ${t.map(p => p.name).join(', ')} toto kolo leží v krčmě – místo tahu 2 příběhy (NPC), pak plné životy; nikdo na ně nesmí útočit.` : '🛏️ Zalezli do peřin: nikdo z dotčených hrdinů (Finn & Bruine, Elara, Everett, Piddlewick) nehraje.'); }
  if (has('king_tired')) addLog(`👑 Král má plné zuby: kdo toto kolo skončí tah v Telgarionu, vybere si +${KING_GOLD} 🪙, nebo +1 k hlavní vlastnosti.`);
  if (has('half_rewards')) { const n = (e.fx.find(f => f.t === 'half_rewards').rounds) || 2; S.half = { from: S.round, to: S.round + n - 1 };
    addLog(`🐉 Drakobijec: kola ${S.half.from}–${S.half.to} dostávají všichni za splněné úkoly a zabité bosse jen polovinu odměn (zlato, zkušenosti, GB).`); }
  if (has('elections')) { const el2 = S.players.filter(titleElig); addLog(el2.length ? `🗳️ Volby: ${el2.map(p => p.name).join(', ')} si mohou toto kolo koupit šlechtický titul ve vesnici (${TITLE_PRICE} 🪙; tlačítko na panelu kterékoli vesnice).` : '🗳️ Volby: nikdo ze hry není diplomat ani charismatik.'); }
  if (has('sea_profit')) addLog('🌊 Zisk na otevřeném moři: kdo toto kolo popluje lodí (běžná cena), vyléčí si zdarma 5 ❤️.');
  if (has('tank_buff')) { const t = S.players.filter(p => roleOf(p) === 'tank'); // v31 Těžkooděnci
    addLog(t.length ? `🛡️ Těžkooděnci: ${t.map(p => p.name).join(', ')} – toto kolo +1 Síla a +1 Obrana.` : '🛡️ Těžkooděnci: ve hře není žádný tank – karta nemá efekt.'); }
  if (has('lucky_lowest')) { const sc = S.players.map(scoreOf), m = Math.min(...sc); S.event.lucky = sc.map((v, i) => v === m ? i : -1).filter(i => i >= 0);
    addLog(`🍀 Štěstí přeje poraženým: ${S.event.lucky.map(i => S.players[i].name).join(', ')} – +1 pochod a +1 akce lokace.`); }
  if (has('confession')) { S.event.sinners = S.players.map((p, i) => (p.karma || 0) < 0 ? i : -1).filter(i => i >= 0); S.event.confessed = [];
    if (!PLACES.some(l => (S.abilities[l.id] || []).includes('zpoved'))) { const v = pick(PLACES.filter(l => l.type === 'village')); S.abilities[v.id] = [...S.abilities[v.id], 'zpoved']; addLog(`⛪ Kněží otevřeli zpovědnici ve vesnici ${v.name}.`); }
    addLog(S.event.sinners.length ? `⛪ Ke zpovědi musí: ${S.event.sinners.map(i => S.players[i].name).join(', ')} (jinak žalář na celé příští kolo).` : '⛪ Nikdo nemá zápornou karmu – zpovědnice zůstanou prázdné.'); }
  if (has('tadpoles')) { const pool = shuffle(PLACES.filter(l => !isSettlement(l) && !bossAt(l.id))); S.event.tads = pool.slice(0, 5).map(l => l.id); S.event.tadDead = []; S.event.tadFight = [];
    addLog(`🐸 Rybáci pulci vylezli z jeskynních vod: ${S.event.tads.map(i => BY_ID[i].name).join(', ')}.`); }
  return id;
}
// Konec kola s kartou osudu (volá passTurn těsně po S.round++): tresty a odměny, které se vyhodnocují „na konci kola“
function eventRoundEnd(prev) {
  if (S.half && S.half.to === S.round - 1) addLog('🐉 Drakobijec odtáhl – odměny za úkoly a bosse jsou zase v plné výši.');
  if (!prev || prev.round !== S.round - 1) return;
  const e = EVENT_BY_ID[prev.id]; if (!e) return; const has = t => (e.fx || []).some(f => f.t === t);
  if (has('tank_buff')) addLog('🛡️ Těžkooděnci: kolo skončilo – bonus tanků +1 Síla / +1 Obrana se ruší.'); // v31
  if (has('confession')) (prev.sinners || []).filter(i => !(prev.confessed || []).includes(i)).forEach(i => { const p = S.players[i]; if (!p) return; p.jail = S.round;
    addLog(`⛓️ ${p.name} se nevyzpovídal – královská spravedlnost ho posílá na celé kolo ${S.round} do žaláře (tahy přeskočeny).`, true); });
  if (has('tadpoles')) { const n = (prev.tadDead || []).length, who = (prev.tadFight || []).map(i => S.players[i]).filter(Boolean);
    if (n >= 4) { who.forEach(p => { p.gold += 7; }); addLog(`🐸 Pulci zahnáni (${n}/5)! Odměna 7 🪙: ${who.map(p => p.name).join(', ') || 'nikdo'}.`, true); }
    else addLog(`🐸 Pulci nebyli zahnáni (${n}/5) – odměna propadá, zbylí pulci zalezli zpět do jeskyní.`, true); }
}
// Čas na dvoření: vyhodnocení na konci tahu hrdiny (jeho poslední pochod v kole)
function courtCheck(p) {
  if (!courtFor(p) || isJailed(p)) return;
  if (hasKrcma(p.loc)) { const b = p.hp; p.hp = MAX_HP; const g = givePotion(p); addLog(`💞 Čas na dvoření: ${p.name} strávil noc v krčmě (${BY_ID[p.loc].name}) – životy ${b} → ${p.hp}, ${g}.`); }
  else { p.grumpy = S.round + 1; addLog(`😤 Čas na dvoření: ${p.name} skončil tah mimo krčmu – v kole ${S.round + 1} je nevrlý (jen 1 pochod a 1 akce lokace).`); }
}
// Návštěva lokace (vstup pochodem) – efekty karet osudu. Vrací HTML zprávu (nebo '').
function visitEvent(p, loc) {
  if (!curEvent()) return '';
  const ev = S.event, i = pidx(p), town = loc.type === 'city', settl = isSettlement(loc), out = []; let f;
  const hurt = (n, why) => { const b = p.hp; p.hp = Math.max(1, p.hp - n); out.push(`${why}: životy ${b} → <b>${p.hp}</b>`); addLog(`${why}: ${p.name} (${loc.name}) ${b} → ${p.hp} ❤️.`); };
  if (town && (f = eventFx('city_tax'))) { const t = f.v || 4; p.gold = Math.max(0, p.gold - t); out.push(`👑 Královský výběrčí: zaplatil jsi daň <b>${t} 🪙</b> (zbývá ${p.gold} 🪙)`); addLog(`👑 Královský výběrčí: ${p.name} zaplatil při vstupu do města ${loc.name} daň ${t} 🪙 (zbývá ${p.gold}).`); }
  if (town && (f = eventFx('city_plague'))) hurt(f.v || 2, '☠️ Černá smrt');
  if (settl && (f = eventFx('cha_toll')) && chaHigh(p)) hurt(f.v || 2, '🩸 Krvavé účty');
  if (settl && (f = eventFx('cha_feast')) && chaHigh(p) && !evArr('feast').includes(i)) { ev.feast.push(i); p.gold += f.v || 5;
    out.push(`🎉 Slavnost pod širým nebem: <b>+${f.v || 5} 🪙</b>`); addLog(`🎉 Slavnost: ${p.name} okouzlil hodovníky v lokaci ${loc.name} (+${f.v || 5}Z).`); }
  if (!settl && eventFx('mage_tower') && roleOf(p) === 'mage' && !evArr('tower').includes(i)) { const nat = ev.nat = ev.nat || {}, l = nat[i] = nat[i] || [];
    if (!l.includes(loc.id)) l.push(loc.id);
    if (l.length >= 2) { ev.tower.push(i); p.evInt = (p.evInt || 0) + 1; out.push('🗼 Čarodějná věž: <b>+1 Inteligence</b> natrvalo'); addLog(`🗼 Čarodějná věž: ${p.name} prošel divočinou a jeho mysl posílila – +1 Inteligence natrvalo.`); }
    else out.push(`🗼 Čarodějná věž: přírodní lokace ${l.length}/2`); }
  if (town && eventFx('tavern_party')) S.players.forEach((q, j) => { if (q === p || q.loc !== loc.id) return; const k = Math.min(i, j) + ':' + Math.max(i, j); if (evArr('party').includes(k)) return; ev.party.push(k);
    const b = p.hp, bq = q.hp; p.hp = MAX_HP; q.hp = Math.max(1, q.hp - 2); const g = givePotion(q);
    out.push(`🍻 Radovánky s hrdinou ${q.name}: tvoje životy ${b} → <b>${p.hp}</b>; ${q.name} ${bq} → ${q.hp} ❤️ a ${g}`);
    addLog(`🍻 Radovánky (${loc.name}): ${p.name} a ${q.name} prohýřili noc v krčmě – ${p.name} plné životy, ${q.name} ${bq} → ${q.hp} ❤️ a ${g}.`); });
  if (settl && (f = eventFx('karma_jail')) && (p.karma || 0) <= (f.v || -3) && p === cur() && !evArr('jailed').includes(i)) { // ADDITIONS 20: Žalář
    if (S.canUse) { ev.jailed.push(i); S.acted = true; S.usedN = (S.usedN || 0) + 1; S.canUse = false; S.lock = 'jail';
      out.push(`⛓️ <b>Žalář</b>: stráž tě poznala (karma ${p.karma}) – jednu akci lokace strávíš ve vězení${usesLeft() ? '' : ' a tady už nic nevyhodnotíš'}.`);
      addLog(`⛓️ Žalář: ${p.name} (karma ${p.karma}) skončil po vstupu do lokace ${loc.name} ve vězení – přišel o jednu akci lokace.`); }
    else out.push(`⛓️ <b>Žalář</b>: stráž tě hlídá (karma ${p.karma}) – akci lokace tu stejně nemáš.`); }
  if (town && eventFx('neutral_guard') && sideOf(p) === 'neutral' && !evArr('guard').includes(i)) { S.evq = { k: 'guard', pi: i, loc: loc.id }; out.push('🛡️ Podezření: stráž tě zastavila u brány!'); }
  return out.join('<br>');
}
// Dotaz karty osudu (Zloději v ulicích = hod před akcí, Podezření = stráž u brány) – stav S.evq, odpověď evqAct (hostitel; host-only akce)
function evqAct(choice, v) {
  const Q = S.evq; if (!Q) return; const p = S.players[Q.pi]; if (p !== cur()) return;
  v = Math.max(1, Math.min(6, (v | 0) || 1 + rnd(6))); let html = '', cont = false;
  if (Q.k === 'thief') { evArr('thief').push(Q.pi + ':' + Q.loc);
    if (v <= 3) { const g = Math.min(2, p.gold), b = p.hp; p.gold -= g; p.hp = Math.max(1, p.hp - 1);
      html = `🗡️ <b>Zloději v ulicích</b> – hod <span class="dice">${v}</span>: kapsáři tě obrali a praštili. <b>−${g} 🪙, −${b - p.hp} ❤️</b>.`; addLog(`🗡️ Zloději v ulicích: ${p.name} hodil ${v} – okraden (−${g}Z, −${b - p.hp} ❤️).`); }
    else { p.gold += 4; html = `🗡️ <b>Zloději v ulicích</b> – hod <span class="dice">${v}</span>: chytil jsi zloděje za ruku, stráž ti vyplatila odměnu. <b>+4 🪙</b>.`; addLog(`🗡️ Zloději v ulicích: ${p.name} hodil ${v} – chytil zloděje (+4Z).`); }
    cont = true; }
  else if (Q.k === 'rumor') { if (!RUMORS[choice]) return; const q = S.players[Q.t], R0 = RUMORS[choice]; if (!q) return;
    q.rumor = { k: choice, until: S.round + RUMOR_ROUNDS - 1, by: Q.pi };
    html = `🗣️ <b>Pomluvy</b>: po kraji se šíří, že <b>${q.name}</b> je <b>${R0.ic} ${R0.n}</b> – ${R0.t} (kola ${S.round}–${q.rumor.until}).`;
    const fm = FEMALE.has(p.hero) || (HEROES.find(h => h.id === p.hero) || {}).female;
    addLog(`🗣️ Pomluvy: ${p.name} roznesl${fm ? 'a' : ''} po krčmách, že ${q.name} je ${R0.n} – ${R0.t} (do konce kola ${q.rumor.until}).`, true); }
  else if (Q.k === 'king') { if (choice !== 'gold' && choice !== 'stat') return; evArr('king').push(Q.pi);
    if (choice === 'stat') { const k = atkKeyOf(p); p.train = p.train || {}; p.train[k] = (p.train[k] || 0) + 1; html = `👑 <b>Král má plné zuby</b>: vyřešil jsi za krále pár prkotin a něco ses přiučil – <b>+1 ${STAT_NAME[k]}</b> natrvalo (teď ${stat(p, k)}).`; addLog(`👑 Král má plné zuby: ${p.name} pomohl králi v Telgarionu – +1 ${STAT_NAME[k]}.`); }
    else { p.gold += KING_GOLD; html = `👑 <b>Král má plné zuby</b>: král ti za pomoc s drobnými trably vysypal <b>+${KING_GOLD} 🪙</b>.`; addLog(`👑 Král má plné zuby: ${p.name} pomohl králi v Telgarionu – +${KING_GOLD} 🪙.`); } }
  else if (Q.k === 'guard') {
    if (choice === 'pay') { if (p.gold < 3) return; p.gold -= 3; html = '🛡️ <b>Podezření</b>: zaplatil jsi clo <b>−3 🪙</b>, stráž tě pustí dál bez omezení.'; addLog(`🛡️ Podezření: ${p.name} zaplatil strážím clo 3Z.`); }
    else { p.karma -= 1; if (v >= 4) { html = `🛡️ <b>Podezření</b>: rvačka se strážemi (<b>−1 karma</b>), hod <span class="dice">${v}</span> – prorazil jsi, akci lokace tu vyhodnotit můžeš.`; addLog(`🛡️ Podezření: ${p.name} se porval se strážemi (−1 karma), hod ${v} – prošel.`); }
      else { S.guardBan = Q.loc; html = `🛡️ <b>Podezření</b>: rvačka se strážemi (<b>−1 karma</b>), hod <span class="dice">${v}</span> – vyhodili tě, <b>v tomto městě akci lokace nevyhodnotíš</b>.`; addLog(`🛡️ Podezření: ${p.name} se porval se strážemi (−1 karma), hod ${v} – v ${BY_ID[Q.loc].name} nesmí vyhodnotit akci.`); } }
    evArr('guard').push(Q.pi); }
  S.evq = null; S.evqRes = { pi: Q.pi, k: Q.k, html, n: ((S.evqRes && S.evqRes.n) || 0) + 1 };
  if (cont) { panelLoc = Q.loc; selAbility = Q.aid; selOpt = Q.opt; mountChoice = Q.mount || null; confirmAbility(); mountChoice = null; lastResult = `<div class="ev-free">${html}</div>` + (lastResult || ''); }
  else lastResult = `<div class="ev-free">${html}</div>`;
  renderAll(); save(); if (panelLoc === Q.loc) renderPanel();
}
const evqMine = () => !!S && !isAI(cur()) && myTurnNet();
let evqSeenN = 0;
function maybeEvq() {
  let m = $('evq-modal');
  if (S.evq && evqMine()) { const key = 'q' + S.evq.k + S.evq.pi + S.evq.loc; if (!m || m.dataset.key !== key) openEvq(key); return; }
  if (m && S.evqRes && m.dataset.key !== 'r' + S.evqRes.n && evqMine()) showEvqRes();
  else if (m && !S.evq && !(S.evqRes && m.dataset.key === 'r' + S.evqRes.n)) m.remove();
}
function openEvq(key) {
  const Q = S.evq; if (!Q) return; const p = S.players[Q.pi]; let m = $('evq-modal'); if (m) m.remove();
  m = el('div', 'mount-modal evq-modal'); m.id = 'evq-modal'; m.dataset.key = key; const e = curEvent();
  m.innerHTML = `<div class="mount-sheet"><div class="mount-h">${Q.k === 'rumor' ? '🗣️ Pomluvy' : '🃏 ' + (e ? e.name : '')}</div><div class="evq-body" id="evq-body"></div></div>`; document.body.appendChild(m);
  const body = $('evq-body');
  const die = (choice, lbl) => { body.appendChild(makeDie({ id: 'evq-die', label: '👆 Klepni na kostku · ' + lbl, onRoll: v => evqAct(choice, v) })); };
  if (Q.k === 'thief') { body.innerHTML = `<p>Ulicemi města <b>${BY_ID[Q.loc].name}</b> se plíží kapsáři. Než provedeš akci lokace, hoď kostkou:<br><b>1–3</b> ztratíš 2 🪙 a 1 ❤️ · <b>4–6</b> chytíš zloděje a dostaneš 4 🪙.</p>`; die('roll', 'd6: 1–3 okraden, 4–6 +4 🪙'); }
  else if (Q.k === 'rumor') { const q = S.players[Q.t]; body.innerHTML = `<img class="evq-art" src="${ASSETS.pomluvy}" alt="Pomluvy"><p>Drbani v krčmě visí <b>${p.name}</b> na rtech. Co se bude o hrdinovi <b>${q.name}</b> povídat? (platí ${RUMOR_ROUNDS} kola)</p>`;
    const row = el('div', 'mount-act rumor-pick'); Object.entries(RUMORS).forEach(([k, R0]) => { const bt = el('button', 'btn btn-gold', `${R0.ic} ${R0.n}`); bt.id = 'evq-r-' + k; bt.title = R0.t; bt.onclick = () => evqAct(k); row.appendChild(bt); });
    body.appendChild(row); body.appendChild(el('div', 'rumor-help', Object.values(RUMORS).map(R0 => `<div>${R0.ic} <b>${R0.n}</b> – ${R0.t}</div>`).join(''))); }
  else if (Q.k === 'king') { const k = atkKeyOf(p); body.innerHTML = `<p>Král toho má plné zuby a <b>${p.name}</b> mu v Telgarionu pomohl s menšími trably. Odměna – vyber si:</p>`;
    const row = el('div', 'mount-act'), gb = el('button', 'btn btn-gold', `💰 +${KING_GOLD} zlaté`), sb = el('button', 'btn btn-gold', `📈 +1 ${STAT_NAME[k]} (teď ${stat(p, k)})`);
    gb.id = 'evq-gold'; sb.id = 'evq-stat'; gb.onclick = () => evqAct('gold'); sb.onclick = () => evqAct('stat'); row.append(gb, sb); body.appendChild(row); }
  else { body.innerHTML = `<p>Stráž u brány města <b>${BY_ID[Q.loc].name}</b> nevěří těm, kdo nestojí na žádné straně. <b>${p.name}</b> si musí vybrat:</p>`;
    const row = el('div', 'mount-act'); const pay = el('button', 'btn btn-gold', '💰 Zaplatit clo (−3 🪙)'); pay.id = 'evq-pay'; pay.disabled = p.gold < 3; if (p.gold < 3) pay.title = 'Nemáš 3 zlaťáky – zbývá jen boj.';
    const fight = el('button', 'btn btn-dark', '⚔️ Bojovat (−1 karma, hod d6)'); fight.id = 'evq-fight';
    pay.onclick = () => evqAct('pay'); fight.onclick = () => { row.remove(); body.appendChild(el('p', '', '<b>4–6</b> prorazíš a akci tu vyhodnotit smíš · <b>1–3</b> v tomto městě akci nevyhodnotíš.')); die('fight', 'd6: 4–6 projdeš, 1–3 bez akce'); };
    row.append(pay, fight); body.appendChild(row); }
}
function showEvqRes() {
  const m = $('evq-modal'), R = S.evqRes; if (!m || !R) return; m.dataset.key = 'r' + R.n;
  setTimeout(() => { const b = $('evq-body'); if (!b || m.dataset.key !== 'r' + R.n) return; b.innerHTML = `<div class="evq-res">${R.html}</div>`; const ok = el('button', 'btn btn-gold', 'Pokračovat'); ok.id = 'evq-ok'; ok.onclick = () => { m.remove(); if (R.k === 'king' && !S.evq && myTurnNet() && !isAI(cur())) endTurn(); }; if (R.k === 'king') ok.textContent = 'Pokračovat (konec tahu)'; b.appendChild(ok); }, 700);
}
// Starostův vzkaz: předání kapitánovi (na lodi nebo v přístavu) – nestojí akci lokace; na konci tahu pak 2 NPC karty navíc
function buyTitle(vid) {
  const p = cur(), v = BY_ID[vid]; if (!titleCan(p)) { toast('Šlechtický titul si teď koupit nemůžeš.'); return; }
  if (!v || v.type !== 'village') { toast('Titul lze získat jen ve vesnici.'); return; }
  if (p.gold < TITLE_PRICE) { toast(`Zápisné stojí ${TITLE_PRICE} 🪙 – máš jen ${p.gold}.`); return; }
  p.gold -= TITLE_PRICE; p.title = vid;
  const fm = FEMALE.has(p.hero) || (HEROES.find(h => h.id === p.hero) || {}).female;
  addLog(`👑 Volby: ${p.name} zaplatil${fm ? 'a' : ''} ${TITLE_PRICE} 🪙 zápisného a stal${fm ? 'a' : ''} se ${fm ? 'šlechtičnou' : 'šlechticem'} ve vesnici ${v.name} – při každém vstupu sem dostane ${TITLE_INCOME} 🪙 výpalného.`, true);
  renderAll(); save(); if (panelLoc) openPanel(panelLoc);
}
function claimVisit(p, loc) { if (!p || !loc) return ''; const h = claimHit(p, loc.id); if (!h) return ''; // v32 Zabrat území
  const o = S.players[h.c.by], cl = BY_ID[h.c.loc];
  if (h.hard) { const x = claimStrike(p, h.c); if (p === cur()) { S.steps = MAXST(); S.noMount = true; } // 1. kolo: vstup do zóny = vyhnání, pochody pro tento tah končí
    return `🚩 <b>Zabrané území</b> ${cl.name} (${o.name}): vstoupil${FEMALE.has(p.hero) ? 'a' : ''} jsi do zóny – platíš ${x.fee} 🪙, životy ${x.hb} → <b>${x.hp}</b>${x.to ? `, žoldáci tě vystěhovali do lokace <b>${BY_ID[x.to].name}</b>` : ''}. Pochody pro tento tah končí, příští kolo jen 1 pochod.`; }
  S.claimBan = [...new Set([...(S.claimBan || []), loc.id])]; const b = p.hp; p.hp = Math.max(1, p.hp - h.hurt);
  addLog(`🚩 Zabrané území (${o.name}, ${cl.name}): ${p.name} vstoupil${FEMALE.has(p.hero) ? 'a' : ''} do lokace ${loc.name} – akce lokace tu má zavřené, ${b} → ${p.hp} ❤️.`);
  return `🚩 <b>Zabrané území</b> (${o.name}): akce lokace tu máš <b>zavřené</b>, životy ${b} → <b>${p.hp}</b>`; }
function rumorVisit(p, loc) { if (!p || !loc || !isSettlement(loc) || !rumorOn(p, 'zlodej')) return ''; // v31 pomluva Zloděj
  const b = p.hp; p.hp = Math.max(1, p.hp - RUMOR_HURT); addLog(`🗡️ Pomluva „Zloděj“: v lokaci ${loc.name} na ${p.name} pokřikují a hážou kamení – ${b} → ${p.hp} ❤️.`);
  return `🗡️ Pomluva <b>Zloděj</b>: místní tě vyhnali kamením – životy ${b} → <b>${p.hp}</b>`; }
function titleIncome(p, loc) { if (!p || !loc || p.title !== loc.id) return '';
  p.gold += TITLE_INCOME; const fm = FEMALE.has(p.hero) || (HEROES.find(h => h.id === p.hero) || {}).female; addLog(`👑 Výpalné: ${p.name} vstoupil${fm ? 'a' : ''} do své vesnice ${loc.name} – +${TITLE_INCOME} 🪙 z domovské pokladny.`);
  return `👑 Šlechtický titul: výpalné <b>+${TITLE_INCOME} 🪙</b>`; }
function deliverMsg() { const p = cur(); if (!msgCan(p)) return; evArr('msg').push(pidx(p)); addLog(`📜 Starostův vzkaz: ${p.name} předal zapečetěný dopis kapitánovi – na konci tahu potká 2 NPC navíc.`);
  lastResult = '<div class="ev-free">📜 Vzkaz předán! Kapitán kývl a slíbil, že se o tobě rozkřikne – <b>na konci tahu tě čekají 2 NPC příběhy navíc</b>.</div>'; renderAll(); save(); if (panelLoc) renderPanel(); }
let evSeen = null; // klíč „hra:kolo“, které tento klient (zařízení) už zavřel – online si kartu zavírá každý sám
const evKey = () => (S.gid || '') + ':' + S.round;
const eventOpen = () => { const o = $('event'); return !!o && !o.classList.contains('hidden'); };
function eventWhoHTML(e) {
  const me = NET.role ? [S.players[NET.mySeat]].filter(Boolean) : S.players; // online: jen můj hrdina, hot-seat: všichni
  const has = t => (e.fx || []).some(f => f.t === t), row = (ok, a, b, p, x) => `<div class="${ok ? 'ok' : 'no'}">${ok ? a : b} · <b>${p.name}</b>${x ? ` <small>(${x})</small>` : ''}</div>`;
  let r = [];
  if (has('free_ship_karma')) r = me.map(p => { const k = p.karma || 0; return row(karmaFits(p), '⛵ zdarma', '✖ platí', p, `${SIDE_LABEL[sideOf(p)]}, karma ${k > 0 ? '+' + k : k}`); });
  if (has('karma_eval_evil') || has('karma_eval_good') || has('karma_eval_neutral')) {
    const rows = (evS().karmaRows || []).filter(x => me.includes(S.players[x.pi]));
    const penTxt = has('karma_eval_evil') ? '−2 🪙, −1 GB, −1 pochod' : '−2 🪙, −1 GB, −1 akce lokace';
    r = rows.length ? rows.map(x => row(x.ok, '✨ +5 🪙, +2 zk., +1 akce', '⚠️ ' + penTxt, S.players[x.pi], 'karma ' + (x.k > 0 ? '+' + x.k : x.k))) : ['<div class="ok">Žádný hrdina tohoto přesvědčení není ve hře.</div>'];
  }
  if (has('forest_lure')) r = me.map(p => row(forestSafe(p.loc), '🏘️ teď v bezpečí sídla', '🌲 v divočině: −5 ❤️, předmět nebo 4 🪙', p, `${BY_ID[p.loc] ? BY_ID[p.loc].name : ''}, ${p.hp} ❤️`));
  if (has('city_tax')) r = me.map(p => row(p.gold >= cityTax(), `👑 do města za ${cityTax()} 🪙`, '🚫 do měst nesmí', p, `má ${p.gold} 🪙`));
  if (has('hunt')) r = (evS().hunt || []).map(id => { const b = BOSS_BY_ID[id], l = bossLoc(b); return `<div class="ok">🏹 ${b.name} · <b>${TIER_NAME[b.tier]}</b> <small>(${l ? BY_ID[l].name : 'poražen'})</small></div>`; });
  if (has('karma_jail')) r = me.map(p => row((p.karma || 0) > -3, '✔ netýká se', '⛓️ ve městě/vesnici 1 akce ve vězení', p, `karma ${p.karma || 0}`));
  if (has('gold_all')) r = me.map(p => row(true, `☀️ +${(e.fx.find(f => f.t === 'gold_all').v) || 3} 🪙`, '', p, `má ${p.gold} 🪙`));
  if (has('bed_rest')) r = me.map(p => row(!BED_HEROES.has(p.hero), '— hraje normálně', '🛏️ v peřinách: 2 příběhy, pak plné ❤️', p, HEROES.find(h => h.id === p.hero).name));
  if (has('king_tired')) r = me.map(p => row(!kingOpen(p), (evS().king || []).includes(pidx(p)) ? '👑 králi už pomohl' : '— v žaláři', `👑 tah skonči v Telgarionu: +${KING_GOLD} 🪙 nebo +1 ${STAT_NAME[atkKeyOf(p)]}`, p, BY_ID[p.loc] ? BY_ID[p.loc].name : ''));
  if (has('half_rewards')) r = [`<div class="no">🐉 Poloviční odměny za úkoly a bosse: kola ${(S.half || {}).from}–${(S.half || {}).to}</div>`];
  if (has('elections')) r = me.map(p => row(titleElig(p), p.title ? `👑 šlechtic: ${BY_ID[p.title].name}` : `🗳️ může koupit titul ve vesnici (${TITLE_PRICE} 🪙)`, '— není diplomat ani charismatik', p, `${ROLE_NAME[roleOf(p)]}, Charisma ${stat(p, 'cha')}, má ${p.gold} 🪙`));
  if (has('sea_profit')) r = me.map(p => row((evS().seaHealed || []).includes(pidx(p)), '🌊 vyléčen +5 ❤️', '⛵ plavba lodí = +5 ❤️ zdarma', p, `${p.hp} ❤️`));
  if (has('tank_buff')) r = me.map(p => row(roleOf(p) === 'tank', '🛡️ +1 Síla, +1 Obrana', '— není tank', p, `${ROLE_NAME[roleOf(p)]}, Boj ${stat(p, 'boj')} · Obrana ${stat(p, 'obr')}`));
  if (has('lucky_lowest')) r = me.map(p => row(luckyFor(p), '🍀 +1 pochod, +1 akce', '— bez bonusu', p, `${p.gp || 0} GB`));
  if (has('cha_toll')) r = me.map(p => row(!chaHigh(p), '🛡️ v bezpečí', '🩸 −2 ❤️ za návštěvu', p, `Charisma ${stat(p, 'cha')}`));
  if (has('cha_feast')) r = me.map(p => row(chaHigh(p), '🎉 +5 🪙', '— bez odměny', p, `Charisma ${stat(p, 'cha')}`));
  if (has('confession')) r = me.map(p => row(!(evS().sinners || []).includes(pidx(p)) || !mustConfess(p), (evS().confessed || []).includes(pidx(p)) ? '✔ vyzpovídán' : '✔ netýká se', '⛪ musí ke zpovědi', p, `karma ${p.karma || 0}`));
  if (has('cha_court')) r = me.map(p => row(!courtFor(p), '— netýká se', '💞 večer do krčmy', p, `Charisma ${stat(p, 'cha')}`));
  if (has('mage_tower')) r = me.map(p => row(roleOf(p) === 'mage', '🗼 může získat +1 Int', '— není mág', p, ROLE_NAME[roleOf(p)]));
  if (has('neutral_guard')) r = me.map(p => row(sideOf(p) !== 'neutral', '✔ projde', '🛡️ stráž zastaví', p, SIDE_LABEL[sideOf(p)]));
  if (has('good_village')) r = me.map(p => row(sideOf(p) === 'good', '🛡️ akce navíc ve vesnici', '— netýká se', p, SIDE_LABEL[sideOf(p)]));
  if (has('tadpoles')) r = [`<div class="ok">🐸 Pulci: ${(evS().tads || []).map(id => `${BY_ID[id].name}${(evS().tadDead || []).includes(id) ? ' ✔' : ''}`).join(', ')}</div>`];
  return r.length ? `<div class="ev-who">${r.join('')}</div>` : '';
}
function effectHTML(e) { // řádky efektu doslova z .txt; za řádkem končícím „:“ jdou odrážky (krátké řádky nebo „Něco: …“)
  const L = Array.isArray(e.effect) ? e.effect : [e.effect, ...(e.lines || [])]; let h = '', list = false;
  L.forEach((x, i) => { const li = (list || (i > 0 && /:$/.test(L[i - 1]))) && (/^[^:]{1,30}:\s/.test(x) || x.length < 25);
    if (li) { if (!list) { h += '<ul>'; list = true; } h += `<li>${x}</li>`; } else { if (list) { h += '</ul>'; list = false; } h += `<p>${x}</p>`; } });
  return h + (list ? '</ul>' : '');
}
function openEvent(flipped) {
  const e = curEvent(); if (!e) return;
  let o = $('event'); if (!o) { o = el('div', 'event-ov hidden'); o.id = 'event'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Karta osudu'); document.body.appendChild(o); }
  o.innerHTML = `<div class="ev-head">🃏 Karta osudu · Kolo ${S.round}</div>
    <div class="ev-card${flipped ? ' flipped' : ''}${(e.ar || 1) > 1.1 ? ' wide' : ''}" id="ev-card" style="--ar:${e.ar || 1}"><div class="ev-inner">
      <div class="ev-face ev-front"><img src="${e.image}" alt="${e.name}"><div class="ev-tap">👆 Klepni a otoč kartu</div></div>
      <div class="ev-face ev-back"><div class="ev-type">${e.type || 'Událost'}</div><h2 class="ev-name">${e.name}</h2>
        <blockquote class="ev-quote">${/^[„"]/.test(e.quote) ? e.quote : `„${e.quote}“`}</blockquote>
        <div class="ev-eff"><b>Efekt:</b> ${effectHTML(e)}</div>
        ${eventWhoHTML(e)}
        <button class="btn btn-gold ev-read" id="ev-read">✔ Přečteno</button></div></div></div>`;
  o.classList.remove('hidden');
  $('ev-card').onclick = ev => { if (ev.target.closest('#ev-read')) return; $('ev-card').classList.add('flipped'); };
  $('ev-read').onclick = ev => { ev.stopPropagation(); closeEvent(); };
}
function closeEvent() { evSeen = evKey(); const o = $('event'); if (o) o.classList.add('hidden'); renderTop(); aiKick(); }
function maybeShowEvent() {
  if (!S || S.over || !curEvent() || evSeen === evKey() || eventOpen()) return;
  if (NET.role !== 'guest' && !S.players.some(p => !isAI(p))) { evSeen = evKey(); return; } // jen počítačoví hráči – není komu ukazovat
  openEvent(false);
}

function renderCharmBar() { let b = $('charm-bar'); // v32 Uhranutí: jasný banner, kdo koho ovládá
  if (!charmOn()) { if (b) b.classList.add('hidden'); document.body.classList.remove('charm-on'); return; }
  if (!b) { b = el('div', 'charm-bar'); b.id = 'charm-bar'; document.body.appendChild(b); }
  const q = charmTgt(), m = charmMage(), st = Math.max(0, CHARM_STEPS - (S.steps || 0)), us = usesLeft();
  b.classList.remove('hidden'); document.body.classList.add('charm-on');
  b.innerHTML = `<img src="${ASSETS.uhranuti}" alt=""><span>🌀 <b>Uhraněný hrdina: ${q.name}</b> – ovládá <b>${m.name}</b>, pochody <b>${st}/${CHARM_STEPS}</b>, akce <b>${us}/${CHARM_USES}</b> · kořist: ${Math.max(0, q.gold || 0)} 🪙${S.charm.items.length ? ` + ${S.charm.items.length} předm.` : ''}</span>`;
  if (myTurnNet() && !isAI(q)) { const x = el('button', 'btn btn-sm btn-gold', 'Ukončit uhranutí'); x.id = 'charm-end'; x.onclick = () => endTurn(); b.appendChild(x); } }
function renderTop() {
  const p = cur(), h = HEROES.find(x => x.id === p.hero);
  $('tb-round').textContent = 'Kolo ' + S.round;
  { let ec = $('tb-event'); const e = curEvent();
    if (e && !ec) { ec = el('button', 'pill tb-event'); ec.id = 'tb-event'; ec.onclick = () => openEvent(true); $('tb-round').after(ec); }
    if (ec) { ec.classList.toggle('hidden', !e); if (e) { ec.innerHTML = `🃏 ${e.name}`; ec.title = `Karta osudu tohoto kola: ${e.name} – klepni a přečti si ji znovu`; } } }
  { let hc = $('tb-half'); const n = halfLeft(); // v31 Drakobijec: ukazatel zbývajících kol polovičních odměn
    if (n && !hc) { hc = el('span', 'pill tb-half'); hc.id = 'tb-half'; ($('tb-event') || $('tb-round')).after(hc); }
    if (hc) { hc.classList.toggle('hidden', !n); if (n) { hc.textContent = `🐉 ½ odměny · ${n === 1 ? 'poslední kolo' : 'ještě ' + n + ' kola'}`; hc.title = `Drakobijec: za úkoly a bosse jen 50 % odměn do konce kola ${S.half.to}`; } } }
  { let fc = $('tb-fly'); const p = cur(), show = isFlyer(p); // v34 Anchelus: stav teleportu
    if (show && !fc) { fc = el('span', 'pill tb-fly'); fc.id = 'tb-fly'; ($('tb-half') || $('tb-event') || $('tb-round')).after(fc); }
    if (fc) { fc.classList.toggle('hidden', !show); if (show) { const n = flyLeft(p); fc.textContent = n ? '🪽 ' + flyLabel(p) : '🪽 Teleport připraven'; fc.classList.toggle('wait', !!n); fc.title = n ? `Anchelus může znovu teleportovat v kole ${p.flyR + FLY_CD}.` : 'Teleport kamkoli na mapě zdarma (bez pochodu i akce).'; } } }
  let dn = $('tb-daynight'); const anyV = S.players.some(q => DAY_HEROES.has(q.hero));
  if (anyV && !dn) { dn = el('span', 'pill daynight'); dn.id = 'tb-daynight'; $('tb-round').after(dn); }
  if (dn) { dn.classList.toggle('hidden', !anyV); dn.classList.toggle('day', isDayRound()); dn.textContent = isDayRound() ? '☀️ Den' : '🌙 Noc';
    dn.title = isDayRound() ? 'Sudé kolo = den pro upíra Olgricha: cesta −1 ❤️, nebo přečkat den a využít 2 schopnosti.' : 'Liché kolo = noc: Olgrich hraje normálně.'; }
  { let sp = $('tb-ships'), fp = $('tb-fz'); const on = isFrozen(); // v38 Zmrzlej kraj: lodě + odpočet do Guldarina
    if (on && !sp) { sp = el('span', 'pill tb-ships'); sp.id = 'tb-ships'; $('tb-round').after(sp); fp = el('button', 'pill tb-fz'); fp.id = 'tb-fz'; fp.onclick = () => openFzRules(); sp.after(fp); }
    if (sp) { sp.classList.toggle('hidden', !on); fp.classList.toggle('hidden', !on);
      if (on) { const sh = fzShipsOn(); sp.textContent = sh ? '⛵ Lodě plují' : fzIsleSail(cur()) ? `🧊⛵ Jen mezi ostrovy (${FZ_ISLE_PRICE} 🪙)` : `🧊 Lodě stojí · plují v kole ${fzNextShip()}`; sp.classList.toggle('ice', !sh); sp.title = sh ? 'Liché kolo: lodě plují.' : `Sudé kolo: led praská, z pevniny lodě nevyplouvají. Kdo stojí na ostrově, může za ${FZ_ISLE_PRICE} 🪙 plout na jiný ostrov.`;
        fp.innerHTML = `❄️ Guldarin ${S.round}/${FZ_FINAL_ROUND}`; fp.title = `Po ${FZ_FINAL_ROUND}. kole společný boj s Guldarinem – klepni pro pravidla módu`; } } }
  $('btn-stay').textContent = isDayFor(p) && S.steps === 0 && !S.acted ? '☀️ Přečkat den' : 'Zůstat';
  $('tb-player').innerHTML = `<img class="tb-por" src="${ASSETS[h.img]}" alt="" style="border-color:${p.color}">${p.ai ? '🤖 ' : ''}${p.name} · ${h.name}`;
  const st = $('tb-steps');
  if (S.steps >= MAXST()) { st.textContent = 'Pochody vyčerpány'; st.classList.add('done'); }
  else { st.textContent = `Pochod ${S.steps + 1}/${MAXST()}`; st.classList.remove('done'); }
  $('btn-stay').disabled = S.steps >= MAXST();
  { // v70: Thorne (Otrávené šípy) + Hargan (Věrný vlk) tlačítka v HUD
    let ab = $('btn-arrow');
    const showArrow = ARROW_HEROES.has(p.hero) && !p.ai;
    if (showArrow && !ab) { ab = el('button', 'btn btn-v70 btn-sm'); ab.id = 'btn-arrow'; ab.onclick = () => openArrowModal(); $('btn-stay').before(ab); }
    if (ab) {
      ab.classList.toggle('hidden', !showArrow);
      if (showArrow) {
        const tg = poisonArrowTargets(p);
        ab.textContent = S.arrowUsed ? '🏹 Šíp použit' : `🏹 Šíp (${tg.length})`;
        ab.disabled = !!S.arrowUsed || !tg.length || !!S.combat;
        ab.title = S.arrowUsed ? 'Otrávený šíp už byl v tomto tahu použit.' : tg.length ? 'Otrávený šíp: zasáhne bosse (−5 ❤️) nebo protihráče (−2 ❤️) na sousední lokaci.' : 'Na sousední lokaci není žádný cíl.';
      }
    }
    let wb = $('btn-wolf');
    const showWolf = WOLF_HEROES.has(p.hero) && !isCloud() && !p.ai;
    if (showWolf && !wb) { wb = el('button', 'btn btn-v70 wolf btn-sm'); wb.id = 'btn-wolf'; wb.onclick = () => openWolfModal(); $('btn-stay').before(wb); }
    if (wb) {
      wb.classList.toggle('hidden', !showWolf);
      if (showWolf) {
        const rd = wolfReady(p), tg = wolfTargets(p);
        wb.textContent = rd ? '🐺 Vyslat vlka' : `🐺 Vlk (k.${p.wolfAt || (S.round + WOLF_CD)})`;
        wb.disabled = !rd || !tg.length || !!S.combat;
        wb.title = rd ? `Vyslat Věrného vlka (Boj ${wolfPower(p)}) samostatně proti bossovi – nestojí akci lokace ani ❤️.` : `Věrný vlk odpočívá do kola ${p.wolfAt || (S.round + WOLF_CD)}.`;
      }
    }
    let lb = $('btn-lawsuit');
    const showLaw = LAWSUIT_HEROES.has(p.hero) && !p.ai;
    if (showLaw && !lb) { lb = el('button', 'btn btn-v70 btn-sm'); lb.id = 'btn-lawsuit'; lb.onclick = () => openLawsuitModal(); $('btn-stay').before(lb); }
    if (lb) {
      lb.classList.toggle('hidden', !showLaw);
      if (showLaw) {
        const used = (p.lawsuitRound || 0) >= S.round, tg = lawsuitTargets(p);
        lb.textContent = used ? '⚖️ Žaloba podána' : `⚖️ Žaloba (${tg.length})`;
        lb.disabled = used || !tg.length || !!S.combat;
        lb.title = used ? 'Žalobu už Erazmino v tomto kole použil.' : tg.length ? 'Zažalovat hráče na stejné lokaci se zápornou karmou (sankce 1 kolo).' : 'Na tvé lokaci není žádný hráč se zápornou karmou.';
      }
    }
    habRenderButtons(p); // v82 nové schopnosti 6 hrdinů
  }
}

let juiceKeptPawns = [];
function renderBoardState() {
  const r = reachable(), here = cur().loc;
  document.querySelectorAll('.token').forEach(t => {
    t.classList.toggle('reach', r.has(t.dataset.id));
    t.classList.toggle('swim', r.has(t.dataset.id) && moveKind(cur(), t.dataset.id) === 'swim');
    t.classList.toggle('tunnel', r.has(t.dataset.id) && moveKind(cur(), t.dataset.id) === 'tunnel');
    t.classList.toggle('here', t.dataset.id === here);
    t.classList.toggle('quest', (cur().quests || []).some(q => q.target === t.dataset.id));
  });
  document.querySelectorAll('#paths line').forEach(l => {
    const [a, b] = l.dataset.k.split('|');
    l.classList.toggle('reach', (a === here && r.has(b)) || (b === here && r.has(a)));
    l.classList.toggle('swim', l.classList.contains('reach') && moveKind(cur(), a === here ? b : a) === 'swim');
    const tun = isMole(cur()) && r.size && ((LADJ[here].has(a) && r.has(b) && moveKind(cur(), b) === 'tunnel' && LADJ[a].has(b)) || (LADJ[here].has(b) && r.has(a) && moveKind(cur(), a) === 'tunnel' && LADJ[b].has(a)));
    l.classList.toggle('tunnel', !!tun);
  });
  // pěšáci + bossové
  const pw = $('pawns');
  juiceKeptPawns = [...pw.querySelectorAll('.pawn[data-pi]')];
  juiceKeptPawns.forEach(d => d.remove());
  pw.innerHTML = ''; // v33: hráčské figurky se odloží a vrátí – animace chůze přežije překreslení
  activeBosses().forEach(b => { const st = bossState(b.id); const pl = BY_ID[st.loc]; if (!pl) return;
    const d = el('div', `boss-tok t${b.tier}${b.isCreature ? ' creature-tok' : ''}`); d.style.backgroundImage = `url(${b.token})`; d.dataset.boss = b.id;
    d.style.left = ((pl.x - 30) / MAP_W * 100) + '%'; d.style.top = ((pl.y + 26) / MAP_H * 100) + '%';
    d.title = b.isCreature ? ('✨ Magická bytost: ' + b.name + ' – ' + TIER_NAME[b.tier] + ' (' + CREATURE_BY_ID[b.creatureId].short + ')') : `👹 ${b.name} – ${TIER_NAME[b.tier]} (štíty ${st.sh}/${b.sh}, životy ${st.hp}/${b.hp})`;
    if (st.sh < b.sh || st.hp < b.hp) d.classList.add('hurt'); d.onclick = e => { e.stopPropagation(); openPanel(st.loc); }; pw.appendChild(d); });
  pendingRespawns().forEach(b => { const st = S.bosses[b.id], pl = BY_ID[respawnLoc(b)]; if (!pl || bossAt(pl.id)) return;
    const d = el('div', `boss-ghost t${b.tier}`, `↻${st.back}`); d.dataset.ghost = b.id;
    d.style.left = ((pl.x - 30) / MAP_W * 100) + '%'; d.style.top = ((pl.y + 26) / MAP_H * 100) + '%';
    d.title = `💀 ${b.name} byl poražen – vrátí se v kole ${st.back}`; d.onclick = e => { e.stopPropagation(); openPanel(pl.id); }; pw.appendChild(d); });
  if (isFrozen()) fzMapMarks(pw); // v38 Guldarin + zamrzlé lokace
  else if (isCloud()) clTerrMarks(pw); // v54 území, strážní věže a obránci (cech rytířů zrušen)
  (evS().tads || []).forEach(id => { if (!tadAt(id)) return; const pl = BY_ID[id]; const d = el('div', 'tad-tok'); d.dataset.tad = id; d.style.backgroundImage = `url(${ASSETS.pulec})`;
    d.style.left = ((pl.x + 26) / MAP_W * 100) + '%'; d.style.top = ((pl.y + 26) / MAP_H * 100) + '%'; d.title = `🐸 Rybák pulec (${pl.name}) – souboj = akce lokace`;
    d.onclick = e => { e.stopPropagation(); openPanel(id); }; pw.appendChild(d); });
  claimsNow().forEach(c => { const pl = BY_ID[c.loc], o = S.players[c.by]; if (!pl || !o) return; const n = claimLeft(c); // v32 Zabrat území: prapor s počtem zbývajících kol
    const d = el('div', 'claim-tok', `🚩${n}`); d.dataset.claim = c.loc; d.style.borderColor = o.color; d.style.left = ((pl.x + 24) / MAP_W * 100) + '%'; d.style.top = ((pl.y - 30) / MAP_H * 100) + '%';
    d.title = `🚩 ${o.name} zabral území ${pl.name} – ještě ${n} ${n === 1 ? 'kolo' : 'kola'}${S.round === c.from ? ' (toto kolo i sousední lokace)' : ''}`; d.onclick = e => { e.stopPropagation(); openPanel(pl.id); }; pw.appendChild(d);
    if (S.round === c.from) ADJ[c.loc].forEach(a => { const q = BY_ID[a]; if (!q) return; const r = el('div', 'claim-ring'); r.dataset.claimAdj = a; r.style.borderColor = o.color; r.style.left = (q.x / MAP_W * 100) + '%'; r.style.top = (q.y / MAP_H * 100) + '%'; pw.appendChild(r); }); });
  S.players.forEach(q => { const pl = q.title && BY_ID[q.title]; if (!pl) return; const n = S.players.filter(x => x.title === q.title).indexOf(q); // v31 Volby: korunka majitele titulu
    const d = el('div', 'title-tok', '👑'); d.dataset.title = q.title; d.style.borderColor = q.color; d.style.left = ((pl.x - 26 + n * 16) / MAP_W * 100) + '%'; d.style.top = ((pl.y - 30) / MAP_H * 100) + '%';
    d.title = `👑 ${q.name} – šlechtický titul (${pl.name}): +${TITLE_INCOME} 🪙 při každém vstupu`; d.onclick = e => { e.stopPropagation(); openPanel(pl.id); }; pw.appendChild(d); });
  eggSpots().forEach(({ q, i, e }) => { const pl = BY_ID[e.loc], late = eggLate(q), k = Math.min(eggAge(q), EGG_EVERY); // v37 Zyrasha: zahrabané vajíčko vždy vidět na mapě
    const d = el('div', 'egg-tok' + (late ? ' late' : ''), `🥚<i>${k}/${EGG_EVERY}</i>`); d.dataset.egg = e.loc; d.dataset.owner = i; d.style.borderColor = q.color; d.style.left = ((pl.x + 34) / MAP_W * 100) + '%'; d.style.top = ((pl.y - 4) / MAP_H * 100) + '%';
    d.title = `🥚 Bratrovo vajíčko – ${q.name} ho zahrabala v kole ${e.at} (${pl.name}); ${late ? 'lhůta vypršela, −' + EGG_PEN + ' v boji, dokud ho nevyhrabe' : 'vyhrabat do kola ' + (e.at + EGG_EVERY)}`;
    d.onclick = ev => { ev.stopPropagation(); openPanel(pl.id); }; pw.appendChild(d); });
  if (!isCloud()) Object.entries(SHIPS).forEach(([sid, sh]) => { const me = cur(), ok = shipAllowed(me, sid); // v54: Oblačné město bez lodí
    const d = el('button', 'ship-tok' + (ok ? '' : ' off') + (fzShipsOn() || fzIsleSail(me) ? '' : ' ice') + (shipOf(me) === sid ? ' aboard' : '')); d.dataset.ship = sid; d.style.backgroundImage = `url(${sh.tok})`;
    d.style.left = (sh.x / MAP_W * 100) + '%'; d.style.top = (sh.y / MAP_H * 100) + '%';
    d.title = ok ? `⛵ ${sh.n} – nalodit se (${shipCostTxt(me)}) na celé kolo` : `${sh.n}: ${shipWhy(me, sid)}`; d.setAttribute('aria-label', sh.n);
    d.disabled = !ok; d.onclick = e => { e.stopPropagation(); if (ok) openShipModal(sid); }; pw.appendChild(d); });
  renderHeroPawns();
}
function pawnSpot(i, loc, lone) {
  const pl = BY_ID[loc]; if (!pl) return { left: '0%', top: '0%' };
  const here = lone ? [i] : S.players.map((q, j) => q.loc === loc ? j : -1).filter(j => j >= 0);
  const k = Math.max(0, here.indexOf(i)), ang = -Math.PI / 2 + (k - (here.length - 1) / 2) * 1.2, R = 44;
  return { left: ((pl.x + Math.cos(ang) * R + 22) / MAP_W * 100) + '%', top: ((pl.y + Math.sin(ang) * R) / MAP_H * 100) + '%' };
}
function fillPawn(d, i) {
  const p = S.players[i], h = HEROES.find(x => x.id === p.hero);
  d.className = 'pawn' + (i === S.cur ? ' active' : '') + (d.classList.contains('pawn-walk') ? ' pawn-walk' : '');
  d.dataset.pi = i; d.style.borderColor = p.color; d.style.backgroundImage = `url(${ASSETS[h.img]})`;
  d.title = `${p.name} (${h.name})${hasMount(p) ? ' · ' + mountName(p) : ''}${shipOf(p) ? ' · ⛵ ' + SHIPS[shipOf(p)].n : ''}`;
  d.innerHTML = '';
  if (shipOf(p)) { const sb = el('i', 'pawn-ship'); sb.style.backgroundImage = `url(${SHIPS[shipOf(p)].tok})`; d.appendChild(sb); }
  if (mountOf(p)) { const mb = el('i', 'pawn-mount'); mb.style.backgroundImage = `url(${MOUNTS[mountOf(p)].tok})`; d.appendChild(mb); }
  if (isShell(p) && fatigueLeft(p) <= 1) { const fb = el('i', 'pawn-fat'); fb.textContent = '😴'; fb.title = 'Únava příští kolo – do krčmy!'; d.appendChild(fb); }
  if (stealReady(p)) { const sb = el('i', 'pawn-steal'); sb.textContent = '🤏💰'; sb.title = 'Krádež na Tržišti připravena'; d.appendChild(sb); d.title += ' · 🤏💰 krádež připravena'; }
}
function renderHeroPawns() { // v33: žetony zůstanou v #pawns (testy i animace), jen se nepřepisují
  const box = $('pawns') || $('heroes'); if (!box) return;
  if (!S || !S.players) { box.querySelectorAll('.pawn').forEach(d => d.remove()); return; }
  const keep = new Set();
  S.players.forEach((p, i) => {
    keep.add(String(i));
    let d = box.querySelector(`.pawn[data-pi="${i}"]`) || (juiceKeptPawns || []).find(x => x.dataset.pi === String(i));
    if (!d) { d = el('div', 'pawn'); }
    if (d.parentNode !== box) box.appendChild(d);
    fillPawn(d, i);
    const dest = pawnSpot(i, p.loc, false);
    const mv = window.Juice && Juice._move && Juice._move[i];
    const from = mv && mv.from, to = mv && mv.to === p.loc ? p.loc : (Juice._at && Juice._at[i] !== p.loc ? Juice._at[i] : null);
    const start = from || (Juice._at && Juice._at[i] !== p.loc ? Juice._at[i] : null);
    if (window.Juice) { Juice._at = Juice._at || {}; Juice._at[i] = p.loc; if (mv && mv.to === p.loc) delete Juice._move[i]; }
    if (start && start !== p.loc && window.Juice && !Juice.reduced()) {
      const kind = (mv && mv.kind) || 'land';
      let ids = (kind === 'fly' || kind === 'hitch') ? [start, p.loc] : Juice.pathBetween(ADJ, BY_ID, start, p.loc, 80);
      if (ids.length > 8) ids = [start, p.loc];
      const spots = ids.map((id, n) => pawnSpot(i, id, n < ids.length - 1));
      spots[spots.length - 1] = dest;
      const fast = (typeof aiDelay === 'number' && aiDelay <= 150 && isAI(p)) || (NET.role && !myTurnNet());
      const step = kind === 'fly' ? 420 : (fast ? 160 : 300);
      Juice.lastPath = { i, ids, kind };
      if (kind === 'fly') { d.classList.add('pawn-fly'); if (Juice.play) Juice.play('whoosh'); if (Juice.flash) Juice.flash(d); setTimeout(() => d.classList.remove('pawn-fly'), 650); }
      Juice.walkEl(i, d, spots, step, kind === 'fly' ? null : () => Juice.play('step'));
    } else if (!(window.Juice && Juice.walking[i])) {
      d.style.left = dest.left; d.style.top = dest.top;
    }
  });
  [...box.querySelectorAll('.pawn:not(.wolf-pawn)')].forEach(d => { if (!keep.has(d.dataset.pi)) d.remove(); });
  // v71: Harganův Věrný vlk – samostatné kulaté kolečko s vlastním přesunem na lokaci bosse
  const keepW = new Set();
  const wolfSpot = locId => {
    const l = BY_ID[locId]; if (!l) return { left: '50%', top: '50%' };
    return { left: (l.x + 22) / MAP_W * 100 + '%', top: (l.y - 20) / MAP_H * 100 + '%' };
  };
  S.players.forEach((p, i) => {
    if (!p.wolfLoc || !BY_ID[p.wolfLoc]) { if (window.Juice && Juice._wolfAt) delete Juice._wolfAt[i]; return; }
    keepW.add(String(i));
    let w = box.querySelector(`.wolf-pawn[data-wolf-pi="${i}"]`) || (juiceKeptPawns || []).find(x => x.dataset.wolfPi === String(i));
    if (!w) { w = el('div', 'pawn wolf-pawn'); w.dataset.wolfPi = String(i); }
    if (w.parentNode !== box) box.appendChild(w);
    w.style.backgroundImage = `url(${ASSETS.hargan_wolf})`;
    w.style.borderColor = p.color || '#f0c35a';
    w.title = `🐺 Věrný vlk (${p.name}) – samostatný boj na lokaci ${BY_ID[p.wolfLoc].name}`;
    if (!w.querySelector('.pawn-wolf-tag')) w.innerHTML = '<i class="pawn-wolf-tag">🐺</i>';
    const dest = wolfSpot(p.wolfLoc);
    const from = p.wolfFrom || (window.Juice && Juice._wolfAt && Juice._wolfAt[i] && Juice._wolfAt[i] !== p.wolfLoc ? Juice._wolfAt[i] : null);
    if (window.Juice) { Juice._wolfAt = Juice._wolfAt || {}; Juice._wolfAt[i] = p.wolfLoc; }
    if (p.wolfFrom) delete p.wolfFrom;
    if (from && from !== p.wolfLoc && window.Juice && !Juice.reduced()) {
      let ids = Juice.pathBetween(ADJ, BY_ID, from, p.wolfLoc, 80);
      if (ids.length > 8) ids = [from, p.wolfLoc];
      const spots = ids.map(id => wolfSpot(id));
      spots[spots.length - 1] = dest;
      w.style.transition = 'none';
      w.style.left = spots[0].left; w.style.top = spots[0].top;
      void w.offsetWidth;
      Juice.walkEl('wolf_' + i, w, spots.length > 1 ? spots.slice(1) : spots, 240, () => Juice.play('step'));
    } else if (!(window.Juice && Juice.walking['wolf_' + i]) || !w.style.left) {
      w.style.left = dest.left; w.style.top = dest.top;
    }
  });
  [...box.querySelectorAll('.wolf-pawn')].forEach(d => { if (!keepW.has(d.dataset.wolfPi)) d.remove(); });
  juiceKeptPawns = [];
}

function renderPlayers() {
  const box = $('players'); box.innerHTML = '';
  S.players.forEach((p, i) => {
    const h = HEROES.find(x => x.id === p.hero);
    const align = heroCardAlign(h, p);
    const c = el('div', 'pcard pcard-' + align + (i === S.cur ? ' active' : ''));
    c.dataset.align = align;
    const tr = Object.entries(p.train).filter(([, v]) => v).map(([k, v]) => `${STAT_NAME[k]} +${v}`).join(', ');
    c.innerHTML = `<div class="pc-arch"><div class="pc-porw"><img class="pc-por" src="${ASSETS[h.img]}" alt="${h.name}" title="${h.desc}" style="border-color:${p.color}"></div><img class="pc-arch-frame" src="${CARD_IMG['arch_' + align]}" alt="" aria-hidden="true">${shipOf(p) ? `<img class="pc-ship" data-ship="${shipOf(p)}" src="${SHIPS[shipOf(p)].tok}" alt="${SHIPS[shipOf(p)].n}" title="Na palubě: ${SHIPS[shipOf(p)].n} (do konce kola)">` : ''}${mountOf(p) ? `<img class="pc-mount" data-mount="${mountOf(p)}" src="${MOUNTS[mountOf(p)].tok}" alt="${MOUNTS[mountOf(p)].n}" title="Mount: ${MOUNTS[mountOf(p)].n} (2 lokace + 1 krok navíc)">` : ''}</div>
      <div class="pc-body">
      <div class="pc-top"><div class="nm"><span class="dot" style="background:${p.color}"></span>${p.ai ? '<span class="ai-badge" title="Hraje počítač">🤖</span> ' : ''}${p.name}${i === S.cur ? ' · na tahu' : ''}${DAY_HEROES.has(p.hero) ? `<span class="pc-day ${isDayRound() ? 'day' : 'night'}" title="${isDayRound() ? DAY_NOTE : 'Noc – Olgrich hraje normálně.'}">${isDayRound() ? '☀️ Den' : '🌙 Noc'}</span>` : ''}</div><div class="hr">${h.name} – ${h.cls}</div><div class="pc-aligns">${alignBadge(h)} ${sideTag(h)}</div></div>
      <div class="stats"><span class="pc-st" title="Životy"><img class="pc-sic" src="${CARD_IMG.ic_heart}" alt=""><b>${p.hp}/${MAX_HP}</b></span><span class="pc-st" title="Zlaťáky"><img class="pc-sic" src="${CARD_IMG.ic_gold}" alt=""><b>${p.gold}</b></span><span class="pc-st ${p.karma < 0 ? 'neg' : ''}" title="Karma (může být i záporná)"><img class="pc-sic" src="${CARD_IMG.ic_karma}" alt=""><b>${p.karma}</b></span><span class="pc-st" title="Level · zkušenosti${p.level >= MAX_LEVEL ? ' – maximální level' : ` (další level při ${xpNeed(p)}${isCloud() ? ', tj. ještě ' + (xpNeed(p) - (p.xp || 0)) + ' zk.' : ''})`}"><img class="pc-sic" src="${CARD_IMG.ic_xp}" alt=""><b>${p.level} <small class="xp">${p.level >= MAX_LEVEL ? 'MAX' : `(${p.xp || 0}/${xpNeed(p)} zk.)`}</small></b></span></div>
      <div class="hstats" title="Statistiky jsou prozatímní. Hlavní vlastnost (zvýrazněná): ${TRAIN_ALLOW[roleOf(p)].map(x => STAT_NAME[x]).join(', ')} – placený trénink 1× za level. Vedlejší rostou samy +1 každé 2 levely.">${['boj', 'obr', 'int', 'cha'].map(k => `<span class="pc-sbar${isMain(p, k) ? ' tr' : ''}"><img class="pc-bar-ic" src="${CARD_IMG[CARD_STAT_IMG[k]]}" alt=""><em class="pc-bar-lbl">${isMain(p, k) ? '★ ' : ''}${STAT_NAME[k]}</em><b>${stat(p, k)}</b></span>`).join('')}${stat(p, 'spec') ? `<span class="pc-sbar tr pc-spec"><em class="pc-bar-lbl">✦ Specializace</em><b>${stat(p, 'spec')}</b></span>` : ''}</div>
      <div class="hpbar" title="Životy ${p.hp}/${MAX_HP}"><i style="width:${p.hp / MAX_HP * 100}%"></i></div>
      <div class="pc-gb-row"><span class="pc-gp${p.gp >= WIN_GP ? ' win' : ''}" title="Grumpstone body – cíl ${WIN_GP}">GB <b>${p.gp}</b>/${WIN_GP}</span>${p.finale ? ' <span class="pc-finale">🏁 Finální výzva</span>' : ''}</div>
      <div class="loc">📍 ${BY_ID[p.loc].name}${hasMount(p) ? ` · 🐾 ${mountName(p)}` : ''}${shipOf(p) ? ` · ⛵ ${SHIPS[shipOf(p)].n}` : ''}${stealBadge(p)}${stoneBadge(p)}${mercBadge(p)}${creatureBadge(p)}${mordBadge(p)}${fatigueBadge(p)}${wolfBadge(p)}${eventBadge(p)}${isMole(p) ? ` · <span class="pc-coal" title="Pytle uhlí – prodej jen na Tržišti, ${COAL_PRICE}Z za pytel; nový pytel každé 2. kolo">🪨 <b>${p.coal || 0}</b>${p.coalHalf ? '½' : ''}</span>` : ''}</div>
      ${tr ? `<div class="inv">Trénink: ${tr}</div>` : ''}
      ${p.intel.length ? `<div class="inv">🔎 ${p.intel.slice(-2).join('; ')}</div>` : ''}
      ${statusHTML(p)}${inventoryHTML(p, i === S.cur && !S.npc && !S.pending && !S.combat)}
      ${(p.quests || []).length ? `<div class="quests">${p.quests.map(q => `<div class="q" data-target="${q.target}">📜 ${q.goal} → <b>${BY_ID[q.target].name}</b> <small>(${distances(p.loc)[q.target]} 🥾 · ${rewardText(q.reward).join(', ')})</small></div>`).join('')}</div>` : ''}
      </div>`;
    if (isCloud()) clDecorateCard(c, p); // v52 reputace, úkoly, předměty Oblačného města
    if (p.potions) {
      const b = el('button', 'btn btn-dark btn-sm potion-btn', `🧪 Léčivý lektvar ×${p.potions}/${POTION_MAX} <small>(jen v boji)</small>`);
      b.title = POTION_RULE; b.disabled = true; c.appendChild(b);
    }
    box.appendChild(c);
  });
}

function addLog(t, round) { S.log.push({ t, r: !!round }); if (S.log.length > 200) S.log.shift(); if (window.Juice) Juice.notify(t); } // v33 hlášky i pro ostatní hráče (log jde online se stavem)
function renderLog() {
  const ol = $('log'); ol.innerHTML = '';
  S.log.slice().reverse().forEach(e => ol.appendChild(el('li', e.r ? 'r' : '', e.t)));
}

let toastT = 0;
function toast(t) { if (window.Juice) { Juice.notify(t); return; } const d = $('toast'); d.textContent = t; d.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => d.classList.remove('show'), 2200); }

function centerOnActive() {
  const w = $('board-scroll'), b = $('board'), p = BY_ID[cur().loc];
  const x = p.x / MAP_W * b.clientWidth, y = p.y / MAP_H * b.clientHeight;
  w.scrollTo({ left: x - w.clientWidth / 2, top: y - w.clientHeight / 2, behavior: 'smooth' });
}


// ---------- KONEC HRY (v14): 30 Grumpstone bodů → Finální výzva ----------
// Kdo dosáhne 30 GB, dostane stav „Finální výzva“. Na ZAČÁTKU svého dalšího tahu (jeho poslední kolo) musí vyzvat jiného hráče –
// bez cestování, bez ohledu na přesvědčení. Souboj = PvP (1 náhodná karta každý), vyzyvatel útočí první:
// jeho úder se vyhodnotí dřív – srazí-li soupeře na 0, soupeř neodpoví; při stejném zranění vyhrává vyzyvatel; 0 : 0 = další výměna (nejvýš 3, pak se obránce ubránil).
// Výhra = vítězství ve hře. Prohra = vyzyvatel −5 GB, obránce +5 GB (dosáhne-li 30, má Finální výzvu on). Sólo hra: není koho vyzvat → vítězství.
const WIN_GP = 30, FINALE_STEAL = 5, FINALE_MAX_EX = 3;
function checkFinale(p) {
  if (isFrozen() || isCloud()) return false; // v52 Oblačné město: vítězí úroveň, ne Grumpstone body; v38: v kooperaci žádná finální výzva o 30 GB
  if (!S || S.over || p.finale || (p.gp || 0) < WIN_GP) return false;
  p.finale = true; addLog(`🏁 ${p.name} má ${p.gp} Grumpstone bodů – FINÁLNÍ VÝZVA! Na začátku svého dalšího tahu musí vyzvat jiného hráče na souboj.`, true);
  finaleBanner(`🏁 FINÁLNÍ VÝZVA`, `${p.name} má ${p.gp} Grumpstone bodů! Na začátku svého dalšího tahu musí vyzvat soupeře na souboj o vítězství.`);
  return true;
}
function finaleBanner(h, t) {
  let d = $('finale-banner'); if (!d) { d = el('div', ''); d.id = 'finale-banner'; document.body.appendChild(d); d.onclick = () => d.classList.remove('show'); }
  d.innerHTML = `<div class="fb-h">${h}</div><div class="fb-t">${t}</div>`; d.classList.add('show');
  clearTimeout(d._t); d._t = setTimeout(() => d.classList.remove('show'), 4500);
}
// v27 Kája: finální výzva jen podle zaměření – bojová zaměření (tank, assassin, lovec, bojovník, mág, upír, hybrid, polobůh) se vyzývají mezi sebou,
// diplomat jen diplomata. Z povolených soupeřů musí vyzvat toho s nejvíce GB (při shodě si vybere) – vedoucí hráč si nesmí vybrat nejslabšího.
// Když ve hře není nikdo povoleného zaměření, musí místo souboje porazit bosse 3. stupně (plné síly, bez cestování): výhra = vítězství, jinak −5 GB.
const finGroup = p => roleOf(p) === 'diplomat' ? 'diplomat' : 'combat';
const FIN_GROUP_NAME = { combat: 'bojová zaměření (bojovníci a mágové)', diplomat: 'diplomaté' };
function finaleTargets(p) { const g = finGroup(p), same = S.players.filter(q => q !== p && finGroup(q) === g); if (!same.length) return [];
  const top = Math.max(...same.map(q => q.gp || 0)); return same.filter(q => (q.gp || 0) === top); }
function finaleWhyNot(p, q) { if (finGroup(q) !== finGroup(p)) return `Jiné zaměření – ${finGroup(p) === 'diplomat' ? 'diplomat smí vyzvat jen diplomata' : 'bojovník / mág nesmí vyzvat diplomata'}.`;
  return finaleTargets(p).includes(q) ? null : 'Musíš vyzvat soupeře svého zaměření s nejvíce Grumpstone body.'; }
function finaleBosses(p) { return CB.bosses.filter(b => b.tier === 3 && !chaOnlyWhy(p, b)).sort((x, y) => (focusMatch(p, y) ? 1 : 0) - (focusMatch(p, x) ? 1 : 0) || (x.sh + x.hp) - (y.sh + y.hp)); }
function openFinale() {
  const p = cur(); if (!S.finalePending || S.over) return;
  if (NET.role && !myTurnNet()) return;
  const others = S.players.filter(q => q !== p);
  if (!others.length) { S.finalePending = false; addLog(`🏁 ${p.name}: sólo hra – není koho vyzvat, Finální výzva = vítězství.`, true); return declareWinner(p, 'Sólo hra: nebylo koho vyzvat – 30 Grumpstone bodů stačí.'); }
  let m = $('finale-modal'); if (m) m.remove(); const fb = $('finale-banner'); if (fb) fb.classList.remove('show');
  m = el('div', 'mount-modal'); m.id = 'finale-modal'; let pick = null;
  const tg = finaleTargets(p), bossMode = !tg.length, g = finGroup(p);
  const rule = `<div class="fin-rule">⚖️ <b>Pravidlo zaměření:</b> bojovníci a mágové se vyzývají mezi sebou, diplomat jen diplomata – a vždy soupeře svého zaměření s <b>nejvíce GB</b>. Tvoje skupina: <b>${FIN_GROUP_NAME[g]}</b>.</div>`;
  if (bossMode) {
    const bl = finaleBosses(p);
    m.innerHTML = `<div class="mount-sheet finale-box"><div class="mount-h">🏁 FINÁLNÍ VÝZVA</div>
      <div class="fin-sub"><b>${p.name}</b> (${heroById(p.hero).name}) má <b>${p.gp}</b> Grumpstone bodů. Ve hře není žádný soupeř tvého zaměření (${FIN_GROUP_NAME[g]}) – místo souboje musíš <b>porazit bosse 3. stupně</b> (v plné síle, nemusíš za ním cestovat).<br>
      Porazíš ho → <b>vítězíš celou hru</b>. Nepovede se → <b>−${FINALE_STEAL} GB</b>.</div>${rule}
      <div class="fin-who">${others.map(q => `<span class="fin-no" title="${finaleWhyNot(p, q)}">🚫 ${q.name} (${ROLE_NAME[roleOf(q)]})</span>`).join(' ')}</div>
      <div class="mount-grid fin-bosses">${bl.map(b => `<button class="mount-opt fin-boss" data-b="${b.id}"><img src="${b.token || b.image}" alt="${b.name}"><span><b>${b.name}</b><br><small>${TIER_NAME[b.tier]} · ${focusName(b)}${focusMatch(p, b) ? ' · ✔ tvé zaměření' : ''}<br>🛡️ ${b.sh} · ❤️ ${b.hp}</small></span></button>`).join('')}</div>
      <div class="mount-act"><button class="btn btn-gold" id="fin-ok" disabled>⚔️ Vyzvat bosse</button></div></div>`;
    document.body.appendChild(m);
    m.querySelectorAll('.fin-boss').forEach(b => b.onclick = () => { pick = b.dataset.b; m.querySelectorAll('.fin-boss').forEach(x => x.classList.toggle('sel', x === b)); $('fin-ok').disabled = false; $('fin-ok').textContent = `⚔️ Vyzvat: ${BOSS_BY_ID[pick].name}`; });
    $('fin-ok').onclick = () => { if (pick == null) return; m.remove(); startFinaleBoss(pick); };
    return;
  }
  m.innerHTML = `<div class="mount-sheet finale-box"><div class="mount-h">🏁 FINÁLNÍ VÝZVA</div>
    <div class="fin-sub"><b>${p.name}</b> (${heroById(p.hero).name}) má <b>${p.gp}</b> Grumpstone bodů. Vyzvi soupeře na souboj o vítězství – nemusíš za ním cestovat. <b>Útočíš první.</b><br>
    Vyhraješ → <b>vítězíš celou hru</b>. Prohraješ → soupeř ti sebere <b>${FINALE_STEAL} GB</b>.</div>${rule}
    <div class="mount-grid">${others.map(q => { const i = S.players.indexOf(q), h = heroById(q.hero), why = finaleWhyNot(p, q);
      return `<button class="mount-opt fin-opt${why ? ' off' : ''}" data-pi="${i}" ${why ? `disabled title="${why}"` : ''}><img src="${ASSETS[h.img]}" alt="${h.name}"><span><b>${q.name}</b><br><small>${h.name} · ${ROLE_NAME[roleOf(q)]}<br>❤️ ${q.hp}/${MAX_HP} · 🔷 ${q.gp} GB · ⭐ ${q.level}${why ? `<br>🚫 ${why}` : ''}</small></span></button>`; }).join('')}</div>
    <div class="mount-act"><button class="btn btn-gold" id="fin-ok" disabled>⚔️ Vyzvat na finální souboj</button></div></div>`;
  document.body.appendChild(m);
  m.querySelectorAll('.fin-opt:not(.off)').forEach(b => b.onclick = () => { pick = +b.dataset.pi; m.querySelectorAll('.fin-opt').forEach(x => x.classList.toggle('sel', x === b)); $('fin-ok').disabled = false; $('fin-ok').textContent = `⚔️ Vyzvat: ${S.players[pick].name}`; });
  if (tg.length === 1) m.querySelector(`.fin-opt[data-pi="${S.players.indexOf(tg[0])}"]`).click();
  $('fin-ok').onclick = () => { if (pick == null) return; m.remove(); startFinale(pick); };
}
function startFinaleBoss(id) {
  const p = cur(), b = BOSS_BY_ID[id]; if (!S.finalePending || !b || b.tier !== 3 || finaleTargets(p).length || chaOnlyWhy(p, b)) return;
  S.finalePending = false;
  const hand = drawCards(p, 4), F = GSCombat.newFight({ hero: heroCtx(p, b), boss: b, sh: b.sh, hp: b.hp, cards: hand.slice(0, 3), town: isSettlement(BY_ID[p.loc]) });
  if (bratBonus(p) === 'dice') { F.m.rollMod += 2; }
  F.extra = hand[3] || null;
  S.combat = { type: 'boss', boss: b.id, F, lines: [], hp0: p.hp, finale: true };
  addLog(`🏁 ${p.name} nemá soupeře svého zaměření – FINÁLNÍ VÝZVA proti bossovi 3. stupně: ${b.name}!`, true); save(); openCombat();
}
function finishFinaleBoss() {
  const C = S.combat, F = C.F, p = cur(), b = BOSS_BY_ID[C.boss], sm = [];
  p.hp = F.hero.hp; p.potions = F.hero.potions;
  p.usedCards = p.usedCards || []; F.cards.slice(0, F.r).forEach(c => { if (c.once && !p.usedCards.includes(c.id)) p.usedCards.push(c.id); });
  if (F.result === 'win') { S.over = { winner: S.cur, round: S.round, note: `Finální výzva: porazil bosse 3. stupně ${b.name}.` }; sm.push(`🏆 <b>${p.name} porazil ve finální výzvě bosse ${b.name} a VÍTĚZÍ ve hře!</b>`); addLog(`🏆 ${p.name} porazil ve finální výzvě bosse ${b.name} a VÍTĚZÍ ve hře GRUMPSTONE!`, true); }
  else { const g = Math.min(FINALE_STEAL, p.gp); p.gp -= g; p.finale = p.gp >= WIN_GP; if (p.hp <= 0) p.restPending = true;
    sm.push(`🛡️ ${b.name} odolal – finální výzva se nepovedla. ${p.name} −${g} GB (teď ${p.gp}).${p.finale ? ' Finální výzva znovu v příštím tahu.' : ''}`);
    addLog(`🏁 Finální výzva: ${p.name} neporazil bosse ${b.name} – −${g} GB (teď ${p.gp}).`, true); }
  C.summary = sm.join('<br>');
}
function startFinale(bi) {
  const p = cur(), q = S.players[bi]; if (!q || q === p || !S.finalePending) return;
  const why = finaleWhyNot(p, q); if (why) { toast('🏁 ' + why); return; }
  S.finalePending = false;
  if (q.hp <= 0) { q.hp = 1; addLog(`${q.name} se na finální souboj zvedá z prachu s 1 ❤️.`); }
  S.combat = { type: 'pvp', finale: true, a: S.cur, b: bi, ca: drawCards(p, 1)[0], cb: drawCards(q, 1)[0], done: false, lines: [], ex: 1 };
  addLog(`🏁 ${p.name} vyzývá ${q.name} na FINÁLNÍ SOUBOJ o vítězství!`, true); save(); openCombat();
}
function finaleRoll(v) {
  const C = S.combat, A = S.players[C.a], B = S.players[C.b], rb = nextRoll();
  const fa = fighter(A, C.ca), fb = fighter(B, C.cb); fb.hp = Math.max(1, fb.hp);
  const r = GSCombat.pvp(fa, fb, v, rb), ko = r.dmgToB >= fb.hp;
  const dA = ko ? 0 : r.dmgToA, dB = r.dmgToB;
  const L = [`<b>Výměna ${C.ex}</b> – ${A.name} útočí první.`, ...r.lines];
  if (ko) L.push(`⚡ První útok: ${B.name} padl dřív, než stihl odpovědět – jeho úder se nepočítá.`);
  A.hp = Math.max(0, Math.min(MAX_HP, A.hp - dA + (r.healA || 0))); B.hp = Math.max(0, Math.min(MAX_HP, B.hp - dB + (ko ? 0 : (r.healB || 0))));
  if (r.goldA) { A.gold += r.goldA; L.push(`🪙 ${A.name} +${r.goldA} 🪙 za útok.`); }
  if (r.goldB && !ko) { B.gold += r.goldB; L.push(`🪙 ${B.name} +${r.goldB} 🪙 za útok.`); }
  [[A, C.ca], [B, C.cb]].forEach(([p, c]) => { if (c.once) { p.usedCards = p.usedCards || []; if (!p.usedCards.includes(c.id)) p.usedCards.push(c.id); } });
  [[A, ko ? null : r.statusToA], [B, r.statusToB]].forEach(([p, st]) => { if (st && STATUS[st]) { addStatus(p, st, 2); L.push(`${STATUS[st].ic} ${p.name} dostává stav <b>${STATUS[st].n}</b>.`); } });
  C.lines = C.lines.concat(L);
  let win = ko || dB > dA ? 'a' : dA > dB ? 'b' : dB > 0 ? 'a' : null;
  if (win === 'a' && !ko && dA === dB) C.lines.push('⚡ Stejné zranění – rozhoduje první útok: vyhrává vyzyvatel.');
  if (!win) {
    if (C.ex >= FINALE_MAX_EX) { win = 'b'; C.lines.push(`🛡️ Ani ve ${FINALE_MAX_EX}. výměně nikdo nezasáhl – ${B.name} se ubránil.`); }
    else { C.ex++; C.lines.push('🤺 Nikdo nezasáhl – další výměna s novými kartami.'); C.ca = drawCards(A, 1)[0]; C.cb = drawCards(B, 1)[0]; save(); renderAll(); renderCombat(); return; }
  }
  C.done = true; const sm = [];
  if (win === 'a') { S.over = { winner: C.a, round: S.round, vs: C.b }; sm.push(`🏆 <b>${A.name} vyhrál finální souboj a s ním celou hru!</b>`); addLog(`🏆 ${A.name} porazil ve finálním souboji hráče ${B.name} a VÍTĚZÍ ve hře GRUMPSTONE!`, true); }
  else { const g = Math.min(FINALE_STEAL, A.gp); A.gp -= g; B.gp += g; A.finale = A.gp >= WIN_GP; addXp(B, 1);
    sm.push(`🛡️ <b>${B.name}</b> ubránil vítězství! ${A.name} −${g} GB (teď ${A.gp}), ${B.name} +${g} GB (teď ${B.gp}).`);
    addLog(`🏁 Finální souboj: ${B.name} porazil ${A.name} a sebral mu ${g} Grumpstone bodů (${A.name} ${A.gp}, ${B.name} ${B.gp}).`, true);
    setTimeout(() => toast(`🛡️ ${B.name} ubránil vítězství: ${A.name} −${g} GB, ${B.name} +${g} GB.`), 200);
    if (A.finale) sm.push(`🏁 ${A.name} má pořád ${A.gp} GB – Finální výzva znovu v příštím tahu.`);
    if (checkFinale(B)) sm.push(`🏁 ${B.name} má teď ${B.gp} GB – Finální výzvu má on!`);
    if (B.hp <= 0) { B.restPending = true; sm.push(`☠️ ${B.name} klesl na 0 životů – odpočine si na začátku svého tahu.`); } }
  C.summary = sm.join('<br>'); save(); renderAll(); renderCombat();
}
function declareWinner(p, note) {
  S.over = S.over || { winner: S.players.indexOf(p), round: S.round, note }; save(); renderAll(); showVictory();
  if (S && S.online && (!isGuest() || netAsyncLocal())) netTurnHandoff(p, 'over');
}
function showVictory() { if (window.Juice) Juice.play('victory');

  if (!S || !S.over) return; if (S.over.coop) return showCoopEnd(); const w = S.players[S.over.winner], h = heroById(w.hero);
  let v = $('victory'); if (v) v.remove();
  v = el('div', ''); v.id = 'victory';
  const rank = S.players.slice().sort((a, b) => isCloud() ? (b.level - a.level || (b.rep || 0) - (a.rep || 0)) : (b.gp - a.gp || b.level - a.level));
  v.innerHTML = `<div class="vic-bg" style="background-image:url('${ASSETS['art_' + w.hero] || ASSETS.title}')"></div><div class="vic-box">
    <div class="vic-h">VÍTĚZSTVÍ</div><img class="vic-por" src="${ASSETS[h.img]}" alt="${h.name}" style="border-color:${w.color}">
    <div class="vic-name">${w.name}</div><div class="vic-hero">${h.name} · ${h.cls}</div>
    <div class="vic-round">Kolo ${S.over.round} · ${isCloud() ? '⭐ úroveň ' + w.level + ' · 🏅 ' + (w.rep || 0) + ' % reputace' : '🔷 ' + w.gp + ' Grumpstone bodů'}${S.over.note ? `<br><small>${S.over.note}</small>` : S.over.vs != null ? `<br><small>Finální souboj vyhrán proti hráči ${S.players[S.over.vs].name}.</small>` : ''}</div>
    <table class="vic-tab"><tr><th>#</th><th>Hráč</th><th>Hrdina</th><th>${isCloud() ? '🏅 %' : '🔷 GB'}</th><th>⭐</th><th>🪙</th></tr>${rank.map((q, i) => `<tr class="${q === w ? 'win' : ''}"><td>${i + 1}.</td><td>${q.name}</td><td>${heroById(q.hero).name}</td><td>${isCloud() ? (q.rep || 0) : q.gp}</td><td>${q.level}</td><td>${q.gold}</td></tr>`).join('')}</table>
    <button class="btn btn-gold" id="vic-new">Nová hra</button></div>`;
  document.body.appendChild(v);
  $('vic-new').onclick = () => { const wasGuest = NET.role === 'guest'; netLeave(); aiGen++; clearTimeout(aiTimer); document.body.classList.remove('ai-turn'); if ($('ai-bar')) $('ai-bar').classList.add('hidden'); v.remove(); $('combat').classList.add('hidden'); closePanel(true); try { if (!wasGuest) localStorage.removeItem('grumpstone_save'); } catch (e) {} initSetup(); show('screen-setup'); };
}
const finaleBlock = () => { if (S && S.over) { showVictory(); return true; } if (S && S.fleeAsk) { toast(`🪽 Čeká se, jestli ${S.players[S.fleeAsk.b].name} bude bojovat, nebo uletí.`); maybeFleeAsk(); return true; } if (S && S.finalePending) { toast('🏁 Nejdřív vyzvi soupeře na finální souboj.'); openFinale(); return true; } return false; };
// ---------- POHYB A TAHY ----------
// v13 Olgrich – denní světlo: sudá kola (2, 4, 6…) jsou pro něj DEN, lichá NOC (normální).
// Ve dne: cesta (pochod, plavba, mount, nouzový stop) = −1 ❤️ jednou za kolo (nejméně na 1).
// Nebo „Přečkat den“ = Zůstat hned na začátku tahu: vzdá se pochodů, nic neztratí a smí tu využít 2 různé schopnosti lokace (i tam, kde tah začal).
const DAY_HEROES = new Set(['olgrich']);
const isDayRound = r => (r == null ? S.round : r) % 2 === 0;
const isDayFor = p => !!p && DAY_HEROES.has(p.hero) && isDayRound();
const DAY_NOTE = '☀️ Den — Olgrich může zůstat a využít 2 schopnosti, nebo cestovat za −1 ❤️';
const DAY_USES = 2;
function spendUse(aid) { // po využití schopnosti lokace: obvykle konec, při „Přečkat den“ ještě jedna další
  if (S.dayStay) { S.dayDone = S.dayDone || []; S.dayDone.push(aid); S.dayLeft = Math.max(0, (S.dayLeft || 0) - 1);
    if (S.dayLeft > 0) { S.canUse = true; S.lock = null; return; } }
  S.canUse = false; S.lock = 'used';
  keeperBonus();
}
// Strážce pořádku: kladná postava, která končí tah ve vesnici (pochody vyčerpány a akci už využila), dostane tu jedno vyhodnocení navíc (1× za kolo)
function keeperBonus() {
  const p = cur(); if (!eventFx('good_village') || sideOf(p) !== 'good' || BY_ID[p.loc].type !== 'village' || S.steps < MAXST() || S.canUse || S.pending) return;
  if (evArr('keeper').includes(S.cur)) return;
  S.event.keeper.push(S.cur); S.bonusUses = (S.bonusUses || 0) + 1; S.canUse = true; S.lock = null;
  addLog(`🛡️ Strážce pořádku: ${p.name} hlídá vesnici ${BY_ID[p.loc].name} – smí tu vyhodnotit ještě jednu akci lokace.`);
}
function mountNote() {
  const left = usesLeft(), step = S.steps, max = MAXST();
  if (!hasMount(cur()) || luckyFor(cur())) return `<div class="mount-note">🍀 Štěstí přeje poraženým: toto kolo máš <b>${max} pochody</b> a smíš vyhodnotit <b>${usesCap()} akce lokací</b> (zbývá ${left}).</div>`;
  if (step > baseSteps()) return `<div class="mount-note">🐾 Krok navíc na mountovi (${mountName(cur())}): akci lokace máš ještě k dispozici – <b>vyhodnoť ji tady</b> (${(S.usedN || 0) + 1}/${MOUNT_USES}).</div>`;
  return `<div class="mount-note">🐾 S mountem smíš za kolo vyhodnotit <b>${MOUNT_USES} akce lokací</b> (zbývá ${left}). ` + (step < max ? `Můžeš ji využít tady, nebo <b>pokračovat dál</b> a vyhodnotit ji až na další lokaci (i na konci ${max}. pochodu).` : '') + '</div>';
}
function sunBurn(p) {
  if (!isDayFor(p) || p.sunRound === S.round) return '';
  p.sunRound = S.round; const b = p.hp; p.hp = Math.max(1, p.hp - 1);
  addLog(`☀️ ${p.name} cestuje za denního světla: životy ${b} → ${p.hp}.`);
  return `☀️ Denní světlo pálí: −1 ❤️ (${b} → ${p.hp}).`;
}
function moveTo(id) {
  if (finaleBlock()) return;
  const p = cur();
  if (S.combat) { toast('Nejdřív dokonči souboj.'); openCombat(); return; }
  if (S.pending) { toast('Nejdřív dokonči hod kostkou.'); openPanel(S.pending.loc); return; }
  if (S.evq) { maybeEvq(); return; }
  if (S.steps >= MAXST()) return;
  const kind = moveKind(p, id); if (!kind) { const w = fzVillageBlock(id) ? '🧊 Guldarin zuří: toto kolo nelze cestovat do vesnic ani přes ně.' : wheelRoadBlock(p, id) ? '🎡 Zasněžené cesty: nezaplatil jsi 3 🪙 – toto kolo nesmíš do vesnic ani přes ně.' : seaWhy(p, id); if (w) toast(w); return; }
  const from = BY_ID[p.loc];
  if (window.Juice) { Juice._move = Juice._move || {}; Juice._move[pidx(p)] = { from: from.id, to: id, kind }; }
  p.loc = id; S.steps++; S.canUse = true; S.lock = null; lastResult = null;
  if (kind === 'hitch') { // nouzový stop = zdržení: pochody končí, akce lokace jen pokud v tahu ještě žádná nebyla
    S.hitched = true; S.noMount = true; S.steps = MAXST(); S.canUse = !S.acted; S.lock = S.acted ? 'hitch' : null;
    addLog(`🛶 ${p.name} nemá na loď – nouzově stopuje obchodní loď: ${from.name} → ${BY_ID[id].name}. Zdržení: pochody pro tento tah končí${S.acted ? ' a akci tu už nevyužije' : ''}.`);
  } else {
  const extra = isMountStep(p);
  if (!usesLeft()) { S.canUse = false; S.lock = extra ? 'mount' : 'cap'; }
  addLog(`${p.name} ${kind === 'ship' ? `se plaví na lodi ${SHIPS[shipOf(p)].n}` : kind === 'tunnel' ? `🕳️ se prokopal podzemím pod lokací ${BY_ID[tunnelVia({ hero: p.hero, loc: from.id }, id)].name}` : kind === 'swim' ? `🐸🌊 plave přes vodu${extra ? ` (krok navíc s mountem – ${mountName(p)} plave s ním)` : ''}` : extra ? `jede na mountovi (${mountName(p)})` : 'pochoduje'}: ${from.name} → ${BY_ID[id].name} (pochod ${S.steps}/${MAXST()})${extra ? (S.canUse ? ' – krok navíc s mountem, akci lokace tu ještě může využít (2 za kolo)' : ' – krok navíc s mountem, obě akce lokací už využil') : ''}.`);
  }
  const vx = [visitEvent(p, BY_ID[id]), titleIncome(p, BY_ID[id]), rumorVisit(p, BY_ID[id]), claimVisit(p, BY_ID[id]), orcVisit(p, id), fzCold(p), mrakVisit(p, id), wheelQuestVisit(p, id), gruptaVisit(p, id), lawsuitVisit(p, BY_ID[id])].filter(Boolean).join('<br>');
  keeperBonus();
  const sb = sunBurn(p);
  const qd = completeQuests(p);
  renderAll(); save();
  openPanel(p.loc); // v32: vystěhování ze zabraného území může hrdinu přesunout
  if (sb) setTimeout(() => toast(sb), 50);
  if (vx) { lastResult = `<div class="ev-free">${vx}</div>`; renderPanel(); setTimeout(() => toast('🃏 ' + vx.replace(/<[^>]+>/g, '').split('\n')[0]), 60); }
  if (qd) { lastResult = (vx ? lastResult : '') + qd; renderPanel(); toast('✅ Úkol splněn!'); }
  maybeEvq();
}
function stay() {
  if (finaleBlock()) return;
  if (S.evq) { maybeEvq(); return; }
  if (S.steps >= MAXST()) return;
  if (S.combat) { toast('Nejdřív dokonči souboj.'); openCombat(); return; }
  if (S.pending) { toast('Nejdřív dokonči hod kostkou.'); openPanel(S.pending.loc); return; }
  if (isDayFor(cur()) && S.steps === 0 && !S.dayStay && !S.acted) { const p = cur();
    S.dayStay = true; S.dayLeft = DAY_USES; S.dayDone = []; S.steps = MAXST(); S.noMount = true; S.canUse = true; S.lock = null; lastResult = null;
    addLog(`☀️ ${p.name} přečká den v lokaci ${BY_ID[p.loc].name} – vzdává se pochodů, neztrácí život a smí tu využít ${DAY_USES} různé schopnosti lokace.`);
    renderAll(); save(); openPanel(p.loc); toast(`☀️ Přečkáš den tady: bez ztráty ❤️ a můžeš využít ${DAY_USES} různé schopnosti lokace.`); return; }
  const p = cur(); S.steps++; S.canUse = false; S.lock = 'stayed'; lastResult = null;
  addLog(`${p.name} zůstává v lokaci ${BY_ID[p.loc].name} (pochod ${S.steps}/${MAXST()}) – schopnost lokace tu už nevyužije.`);
  const fc = fzCold(p); if (fc) setTimeout(() => toast(fc.replace(/<[^>]+>/g, '')), 40); // v38 mráz i při Zůstat
  keeperBonus(); renderAll(); save();
  if (panelLoc) openPanel(panelLoc);
  else if (S.steps >= MAXST() && !S.canUse) { toast('Pochody vyčerpány – na tahu je další hráč.'); setTimeout(endTurn, 900); }
  else toast('Zůstal jsi na místě. Schopnost lokace už tu nevyužiješ.');
}
// ---------- v29 ORČÍ RULETA + ORČÍ INVAZE (orcs_raw/SPEC.md, Kája 29.11.2026) ----------
// Na konci každého kola poslední hráč roztočí ruletu se 6 orčími hlavami → hodnota do počítadla hrozby (0/10) + 1 orčí karta (balíček bez opakování).
// Při hrozbě 10 přijde karta INVAZE a skupinová bitva všech hráčů; počítadlo se pak vynuluje. Efekty „toto kolo“ platí v NÁSLEDUJÍCÍM kole (S.orcFx).
// Stav: S.orcT (hrozba), S.orcDeck, S.orcWins (cyklus odměn), S.orcBattled (kdo bojoval v kartě Bitva), S.orcFx (efekt na další kolo), S.orc (běžící fáze), S.orcRound (kolo s hotovou ruletou).
const ORC_MAX = 10;
let ORC_ANIM = 2600, orcAnimN = null, orcAnimT = null, orcKey = null, FORCE_ORC = null, FORCE_HEAD = null, FORCE_INV = null;
const ORC_HEADS = [
  { v: 0, n: 'Ork s dudlíkem', x: 50, y: 17 }, { v: 0.5, n: 'Ork s vyplazeným jazykem', x: 75.7, y: 32 }, { v: 1, n: 'Ork s normálním výrazem', x: 75.7, y: 62.5 },
  { v: 1.5, n: 'Ork s nožem v puse', x: 50, y: 77.5 }, { v: 2, n: 'Řvoucí ork', x: 24.3, y: 62.5 }, { v: 3, n: 'Ork s ohnivýma očima', x: 24.3, y: 32 }];
const ORC_IMG = { ruleta: 'assets/orcs/ruleta.jpg', invaze: 'assets/orcs/invaze_boj.jpg' };
const ORC_CARDS = [
  { id: 'pakt_temnoty', n: 'Pakt Temnoty', img: 'assets/orcs/pakt_temnoty.jpg' },
  { id: 'dluh_korune', n: 'Dluh koruně', img: 'assets/orcs/dluh_korune.jpg' },
  { id: 'orkove_spi', n: 'Orkové nyní spí', img: 'assets/orcs/orkove_spi.jpg' },
  { id: 'porada_magu', n: 'Porada mágů', img: 'assets/orcs/porada_magu.jpg' },
  { id: 'orci_sarvatka', n: 'Orčí šarvátka', img: 'assets/orcs/orci_sarvatka.jpg' },
  { id: 'bitva', n: 'Bitva!', img: 'assets/orcs/bitva.jpg' },
  { id: 'orci_valka', n: 'Orčí válka', img: 'assets/orcs/orci_valka.jpg' },
  { id: 'dumporek', n: 'Orský špeh Dumporek vzkazuje', img: 'assets/orcs/dumporek.jpg' },
  { id: 'zbehle_tlupy', n: 'Zběhlé tlupy orků', img: 'assets/orcs/zbehle_tlupy.jpg' },
  { id: 'spal_jako_dudek', n: 'Včera jsi spal jako Dudek', img: 'assets/orcs/spal_jako_dudek.jpg' },
  { id: 'vyplenuji_vesnice', n: 'Orkové vypleňují vesnice', img: 'assets/orcs/vyplenuji_vesnice.jpg' },
  { id: 'orkove_za_humny', n: 'Orkové jsou za humny', img: 'assets/orcs/orkove_za_humny.jpg' },
  { id: 'bratrstvo_stinu', n: 'Bratrstvo stínů', img: 'assets/orcs/bratrstvo_stinu.jpg' }];
const ORC_BY_ID = Object.fromEntries(ORC_CARDS.map(c => [c.id, c]));
const ORC_REWARDS = ['gp', 'item', 'gold', 'xp'], ORC_REWARD_TXT = { gp: '+2 🔷 GB', item: 'kompatibilní předmět', gold: '+6 🪙', xp: '+1 ⭐ zkušenost' };
const VETRNY = 'vetrny_dvur';
const orcsOn = () => !!S && S.orcsOn !== false && !window.GS_NO_ORCS && S.mode !== 'frozen' && S.mode !== 'cloud'; // v38: Zmrzlej kraj bez orků; v52 Oblačné město bez orků
const orcT = () => S.orcT || 0;
const orcFx = id => S && S.orcFx && S.orcFx.round === S.round && S.orcFx.id === id ? S.orcFx : null;
const fmtT = v => String(Math.round(v * 10) / 10).replace('.', ',');
const isDipl = p => roleOf(p) === 'diplomat', isMageR = p => roleOf(p) === 'mage', isTank = p => roleOf(p) === 'tank';
const isChaCardHero = p => isDipl(p) || isChaHero(p) || roleOf(p) === 'vampire';
const INT_VOTE = 4, CHA_VOTE = 4, BOJ_VOTE = 5;
const isBojVoter = p => !!p && stat(p, 'boj') >= BOJ_VOTE;
const bratFx = () => orcFx('bratrstvo_stinu');
const bratBonus = p => { const f = bratFx(); if (!f || !p) return null; const i = S.players.indexOf(p); return (f.who || []).includes(i) ? f.v : null; };
const isIntVoter = p => !!p && stat(p, 'int') >= INT_VOTE;
const isChaVoter = p => !!p && stat(p, 'cha') >= CHA_VOTE;
const voteSeats = f => (S.players || []).map((p, i) => i).filter(i => f(S.players[i]));
const chaChatterOn = (p, b) => !!p && !!b && approachOf(p, b) === 'charisma' && focusList(b).includes('charisma');
function syncChaTalk() {
  if (!window.Juice || !Juice.setChaTalk) return false;
  const C = S && S.combat;
  if (!C || C.type !== 'boss') { Juice.setChaTalk(false); return false; }
  const p = cur(), b = BOSS_BY_ID[C.boss];
  const on = chaChatterOn(p, b);
  Juice.setChaTalk(on, heroSex(p));
  return on;
}
const mainKeyOf = p => atkKeyOf(p);
function compatItem(p, tiers) { const pool = freeItems(tiers || ['basic', 'mid']).filter(it => !canWear(p, it) && ((p.equip.length < equipMaxOf(p) && !equipConflict(p, it)) || p.bag.length < BAG_MAX)); return pool.length ? pick(pool) : null; }
function giveCompat(p, alt) { const it = compatItem(p); if (it) { giveItem(p, it.id); return `předmět „${it.name}“`; } p.gold += alt; return `${alt} 🪙 (předmět se nevešel)`; }
function bumpMain(p) { const k = mainKeyOf(p); p.train = p.train || {}; p.train[k] = (p.train[k] || 0) + 1; return `+1 ${STAT_NAME[k]}`; }
function loseGp(p, n) { const b = p.gp || 0; p.gp = Math.max(0, b - n); if (p.finale && p.gp < WIN_GP) p.finale = false; return b - p.gp; }
function addGp(p, n) { if (isFrozen()) return; p.gp = (p.gp || 0) + n; checkFinale(p); }
const hurt1 = (p, n) => { const b = p.hp; p.hp = Math.max(1, p.hp - n); return b - p.hp; };
// síla orků na 1 hráče: průměr (nejvyšší útok + nejvyšší obrana) bossů stupně pro průměrný level hráčů + 3 (jejich „hod“)
function orcPer() {
  const avgL = S.players.reduce((a, p) => a + (p.level || 1), 0) / S.players.length, t = tierForLevel(Math.round(avgL));
  const B = CB.bosses.filter(b => b.tier === t); const m = B.length ? B.reduce((a, b) => a + Math.max(...b.atk) + Math.max(...b.deff), 0) / B.length : 6 + 3 * t;
  return { t, per: Math.round(m) + 3, avgL: Math.round(avgL * 10) / 10 };
}
function orcBattleRows(bitva) {
  return S.players.map((p, i) => { const pool = cardPool(p), c = pool.length ? pick(pool) : null, d = 1 + rnd(6), k = atkKeyOf(p), s = stat(p, k);
    const zero = bitva && isDipl(p) && BY_ID[p.loc].type !== 'city';
    const att = zero ? 0 : (c ? c.att : 0), die = zero ? 0 : d;
    return { i, name: p.name, card: c ? c.name : '—', img: c ? c.image : '', att, die, stat: s, sk: STAT_NAME[k], zero, sum: att + die + s }; });
}
function orcRowsHTML(rows) { return `<table class="orc-tab"><tr><th>Hrdina</th><th>Karta (útok)</th><th>🎲</th><th>Vlastnost</th><th>Σ</th></tr>${rows.map(r => `<tr><td><b>${r.name}</b></td><td>${r.img ? `<img src="${r.img}" alt="">` : ''}${r.card} <b>+${r.att}</b>${r.zero ? ' <small>(diplomat mimo město = 0)</small>' : ''}</td><td>${r.die}</td><td>${r.sk} ${r.stat}</td><td><b>${r.sum}</b></td></tr>`).join('')}</table>`; }
// ---- začátek fáze: poslední hráč dokončil tah ----
function orcStart() {
  const R = S.round; orcSettle(R);
  aiOrcSteps = 0; S.orc = { round: R, by: S.cur, stage: 'spin', spin: null, card: null, ask: null, res: '', inv: null };
  addLog(`👹 Konec kola ${R}: ${cur().name} roztáčí orčí ruletu (hrozba ${fmtT(orcT())}/${ORC_MAX}).`, true);
  save(); renderAll();
}
// vyrovnání efektu, který platil v právě končícím kole (Dluh koruně – varianta „boss“)
function orcSettle(R) {
  const f = S.orcFx; if (!f || f.round !== R) return;
  if (f.id === 'dluh_korune' && f.v === 'boss') (f.who || []).forEach(i => { const p = S.players[i]; if (!p) return;
    if ((f.killed || []).includes(i)) { p.gold += 10; addLog(`👑 Dluh koruně: ${p.name} odstranil bosse – +10 🪙.`, true); }
    else { const g = loseGp(p, 2), z = Math.min(2, p.gold); p.gold -= z; addLog(`👑 Dluh koruně: ${p.name} bosse neodstranil – −${g} GB, −${z} 🪙.`, true); } });
}
function orcDraw() {
  if (FORCE_ORC && ORC_BY_ID[FORCE_ORC]) { const id = FORCE_ORC; FORCE_ORC = null; S.orcDeck = (S.orcDeck || []).filter(x => x !== id); return id; }
  if (!Array.isArray(S.orcDeck) || !S.orcDeck.length) { S.orcDeck = shuffle(ORC_CARDS.map(c => c.id)); if (S.orcDrawn) addLog('👹 Balíček orčích karet je vyčerpán – míchá se znovu.'); }
  S.orcDrawn = (S.orcDrawn || 0) + 1; return S.orcDeck.pop();
}
function orcSpin() {
  const O = S.orc; if (!O || O.stage !== 'spin' || O.spin) return;
  const idx = FORCE_HEAD != null ? FORCE_HEAD : rnd(6); FORCE_HEAD = null; const h = ORC_HEADS[idx];
  const from = orcT(); S.orcT = from + h.v;
  O.spin = { idx, v: h.v, n: (S.orcSpins = (S.orcSpins || 0) + 1), from };
  addLog(`🎡 Orčí ruleta: ${h.n} → +${fmtT(h.v)} (hrozba ${fmtT(from)} → ${fmtT(S.orcT)}/${ORC_MAX}).`, true);
  if (S.orcT >= ORC_MAX) { O.stage = 'inv'; O.card = null; invSetup(); return; } // v30: při 10 jen karta invaze, žádná běžná orčí karta
  O.card = orcDraw(); O.stage = 'card'; addLog(`👹 Orčí karta: ${ORC_BY_ID[O.card].n}.`, true);
  orcResolve(O.card);
}
const nextFx = (id, extra) => { S.orcFx = Object.assign({ id, round: S.orc.round + 1 }, extra || {}); };
function orcResolve(id) {
  const O = S.orc, P = S.players, L = [];
  const decider = f => { const c = P.map((p, i) => ({ p, i })).filter(x => f(x.p)); if (!c.length) return null; c.sort((a, b) => (b.p.gp || 0) - (a.p.gp || 0)); return c[0].i; };
  switch (id) {
    case 'orkove_spi': L.push('😴 Nic se nestalo.'); break;
    case 'pakt_temnoty': nextFx(id); L.push(`🌑 V kole ${O.round + 1} jsou bossové o 1/3 silnější (útok i obrana) proti všem hrdinům, kteří nejsou zlí.`); break;
    case 'spal_jako_dudek': nextFx(id); L.push(`😴 V kole ${O.round + 1} mají všichni hráči 1 pochod a 1 akci lokace navíc.`); break;
    case 'dumporek': nextFx(id, { done: [] }); L.push(`🏰 V kole ${O.round + 1}: kdo dorazí do města ${BY_ID[VETRNY].name} (nebo tam skončí tah), hází kostkou: 1–2 → 2 🪙, 3–4 → lektvar, 5–6 → náhodný předmět.`); break;
    case 'zbehle_tlupy': nextFx(id, { helped: [] }); L.push(`🔥 V kole ${O.round + 1}: Krčma ve vesnici nevyléčí tebe, ale zraněného vesničana (+2 karma). Dokud nikdo nepomůže, nevyplácí se zlato za splněné cestovní úkoly NPC.`); break;
    case 'orci_valka': { const W = [...new Set(S.orcBattled || [])].filter(i => P[i]);
      if (!W.length) { L.push('⚔️ Zatím nikdo nebojoval v kartě Bitva – bez efektu.'); break; }
      W.forEach(i => { const b = bumpMain(P[i]); L.push(`⚔️ ${P[i].name}: ${b} natrvalo, v kole ${O.round + 1} o 1 pochod méně.`); });
      nextFx(id, { who: W }); S.orcBattled = []; break; }
    case 'bitva': { const rows = orcBattleRows(true), o = orcPer(), sum = rows.reduce((a, r) => a + r.sum, 0), avg = Math.round(sum / rows.length * 10) / 10, win = avg >= o.per;
      S.orcBattled = [...new Set([...(S.orcBattled || []), ...rows.map(r => r.i)])];
      rows.forEach(r => { const p = P[r.i]; if (win) p.gold += 3; else hurt1(p, 2); });
      O.battle = { rows, avg, per: o.per, t: o.t, win };
      L.push(orcRowsHTML(rows) + `<div class="orc-sum">Průměr hrdinů <b>${fmtT(avg)}</b> proti orkům <b>${o.per}</b> (síla bosse ${TIER_NAME[o.t]} + hod) → ${win ? '<b class="ok">VÍTĚZSTVÍ – každý +3 🪙</b>' : '<b class="bad">PORÁŽKA – každý −2 ❤️ (min 1)</b>'}</div>`);
      addLog(`⚔️ Bitva s orky: průměr ${fmtT(avg)} vs ${o.per} → ${win ? 'výhra (+3 🪙 všem)' : 'prohra (−2 ❤️ všem)'}.`, true); break; }
    case 'dluh_korune': {
      const opts = [['boss', '⚔️ Příští kolo musí každý ostatní hráč odstranit bosse (+10 🪙), jinak −2 GB a −2 🪙'], ['item', '🎁 Ostatní musí hrdinům s Charismou ≥ 4 věnovat charismatický předmět, jinak karma opačně a −2 🪙']];
      L.push(orcBeginDecide(id, isChaVoter, '👑', 'Charismou ≥ 4', opts)); break; }
    case 'porada_magu': {
      const opts = [['gold', '💰 Ostatní zaplatí 3 🪙 do královské pokladny (jinak −1 GB)'], ['item', '🎁 Všichni věnují předmět armádě spásy (+1 karma), kdo nemá, −1 GB']];
      L.push(orcBeginDecide(id, isIntVoter, '🔮', 'Inteligencí ≥ 4', opts)); break; }
    case 'orci_sarvatka': {
      O.ask = { k: 'vote', typ: 'player', who: P.map((_, i) => i), card: id, votes: {}, noself: true };
      L.push('🍺 Všichni hráči hlasují, kdo se zapojí do šarvátky (nelze hlasovat pro sebe).'); break; }
    case 'orkove_za_humny': {
      const opts = [['shield', '🔮 Kouzelníci vytvoří magický štít: každý mág −2 GB a v příštím kole −1 pochod'], ['gold', '💬 Každý charismatický/diplomatický hrdina věnuje 6 🪙 na armádu (jinak −2 GB)']];
      L.push(orcBeginDecide(id, isTank, '🛡️', 'třídou tanka', opts, {
        none: 'Ve hře není žádný tank',
        one: n => `Rozhoduje tank <b>${n}</b>.`,
        many: n => `Hlasují tankové: <b>${n}</b>.`
      })); break; }
    case 'bratrstvo_stinu': {
      O.ask = { k: 'pledge', card: id, set: {} };
      P.forEach((p, i) => { if (isAI(p)) O.ask.set[i] = (p.gold || 0) >= 3; });
      L.push('🗡️ Každý hráč se rozhodne, zda zaplatí 3 🪙. Karta se aktivuje, jen pokud zaplatí alespoň polovina stolu; teprve pak bojovníci (Boj ≥ 5) zvolí bonus.'); break; }
    case 'vyplenuji_vesnice': { O.ask = { k: 'contrib', who: O.by, card: id, set: {} };
      P.forEach((p, i) => { if (isAI(p) || (p.gp || 0) < 1) O.ask.set[i] = (p.gp || 0) >= 1; });
      L.push(`🔥 Každý hráč se rozhodne, zda přispěje 1 GB na domobranu. Je potřeba ${Math.min(4, P.length)} přispěvatelů, jinak hrozba +2.`); break; }
  }
  O.res = L.join('<br>');
  if (O.ask && O.ask.k === 'vote') orcVoteCheck();
  else if (O.ask && O.ask.who != null && O.ask.k !== 'contrib' && O.ask.k !== 'pledge' && isAI(P[O.ask.who])) orcAutoAsk();
  if (O.ask && O.ask.k === 'contrib') orcContribCheck();
  if (O.ask && O.ask.k === 'pledge') orcPledgeCheck();
}
function orcBeginDecide(id, pred, ic, label, opts, ev) {
  const O = S.orc, P = S.players, voters = voteSeats(pred);
  ev = ev || {};
  const names = () => voters.map(i => P[i].name).join(', ');
  if (!voters.length) {
    O.ask = { k: 'variant', who: O.by, card: id, opts, fallback: true };
    return `${ic} ${ev.none || ('Nikdo nemá ' + label)} – rozhoduje <b>${P[O.by].name}</b> (točil ruletu).`;
  }
  if (voters.length === 1) {
    O.ask = { k: 'variant', who: voters[0], card: id, opts };
    return `${ic} ${ev.one ? ev.one(P[voters[0]].name) : ('Rozhoduje hrdina s ' + label + ': <b>' + P[voters[0]].name + '</b>.')}`;
  }
  O.ask = { k: 'vote', typ: 'variant', who: voters, card: id, opts, votes: {} };
  return `${ic} ${ev.many ? ev.many(names()) : ('Hlasují hrdinové s ' + label + ': <b>' + names() + '</b>.')}`;
}
function orcAiVote(i, A) {
  const P = S.players, me = P[i];
  if (A.typ === 'player') {
    let b = A.who.find(j => j !== i);
    if (b == null) b = 0;
    A.who.forEach(j => { if (j === i) return; const p = P[j], q = P[b]; if (p.hp > q.hp || (p.hp === q.hp && stat(p, mainKeyOf(p)) > stat(q, mainKeyOf(q)))) b = j; });
    return b;
  }
  if (A.card === 'dluh_korune') return activeBosses().length >= P.length - 1 ? 'boss' : 'item';
  if (A.card === 'orci_sarvatka') return (me.potions || 0) < 1 || (me.gold || 0) < 3 ? 'potion' : 'march';
  if (A.card === 'orkove_za_humny') { const m = P.filter(isMageR).length, c = P.filter(isChaCardHero).length; return m >= c ? 'shield' : 'gold'; }
  if (A.card === 'bratrstvo_stinu') return 'dice';
  return 'gold';
}
function orcMajority(votes, typ) {
  const cnt = {};
  Object.values(votes).forEach(v => { const k = String(v); cnt[k] = (cnt[k] || 0) + 1; });
  let best = 0, tied = [];
  Object.entries(cnt).forEach(([k, c]) => { if (c > best) { best = c; tied = [k]; } else if (c === best) tied.push(k); });
  const raw = tied.length <= 1 ? tied[0] : tied[rnd(tied.length)];
  return { v: typ === 'player' ? +raw : raw, tied: tied.length > 1, counts: cnt, n: best };
}
function orcVote(seat, v) {
  const O = S.orc, A = O && O.ask;
  if (!A || A.k !== 'vote') return;
  if (!A.who.includes(seat) || A.votes[seat] != null) return;
  if (A.noself && +v === seat) return;
  A.votes[seat] = A.typ === 'player' ? +v : v;
  orcVoteCheck();
}
function orcVoteCheck() {
  const O = S.orc, A = O && O.ask; if (!A || A.k !== 'vote') return;
  A.who.forEach(i => { if (A.votes[i] == null && isAI(S.players[i])) A.votes[i] = orcAiVote(i, A); });
  if (A.who.some(i => A.votes[i] == null)) { save(); renderAll(); return; }
  orcFinishVote();
}
function orcFinishVote() {
  const O = S.orc, A = O && O.ask, P = S.players; if (!A || A.k !== 'vote') return;
  const R = orcMajority(A.votes, A.typ);
  const tally = Object.entries(R.counts).map(([k, c]) => {
    const lab = A.typ === 'player' ? (P[+k] ? P[+k].name : k) : ((A.opts || []).find(o => o[0] === k) || [k, k])[0];
    return `${A.typ === 'player' && P[+k] ? P[+k].name : lab} ${c}`;
  }).join(', ');
  const tieNote = R.tied ? ' Remíza – o vítězi rozhodl los.' : '';
  if (A.typ === 'player') {
    const w = R.v, p = P[w];
    O.res = (O.res ? O.res + '<br>' : '') + `🍺 Nejvíc hlasů: <b>${p.name}</b> (${tally}).${tieNote} Vybraný hráč volí, jak se do bitky zapojí.`;
    addLog(`🍺 Orčí šarvátka: hráči zvolili ${p.name} (${tally}).${tieNote}`, true);
    O.ask = { k: 'variant', who: w, card: 'orci_sarvatka', opts: [['potion', 'A) Získá 1 léčivý lektvar a 1 🪙'], ['march', 'B) Ostatní hráči ztratí 1 pochod v příštím kole']] };
    if (isAI(p)) orcAutoAsk(); else { save(); renderAll(); }
    return;
  }
  const picked = R.v;
  O.res = (O.res ? O.res + '<br>' : '') + `🗳️ Většina zvolila variantu <b>${picked}</b> (${tally}).${tieNote}`;
  addLog(`🗳️ Hlasování (${ORC_BY_ID[A.card] ? ORC_BY_ID[A.card].n : A.card}): ${picked} (${tally}).${tieNote}`, true);
  orcChoose(picked, false);
}
function orcAutoAsk() { const O = S.orc, A = O.ask, P = S.players; if (!A) return;
  if (A.k === 'vote') return orcVoteCheck();
  if (A.k === 'variant') return orcChoose(orcAiVote(A.who, A));
  if (A.k === 'player') { let b = 0; P.forEach((p, i) => { if (p.hp > P[b].hp || (p.hp === P[b].hp && stat(p, mainKeyOf(p)) > stat(P[b], mainKeyOf(P[b])))) b = i; }); return orcChoose(b); }
}
function orcChoose(v, auto) {
  const O = S.orc, A = O && O.ask, P = S.players; if (!A) return; const L = [];
  if (A.card === 'dluh_korune') { const D = P.map((p, i) => i).filter(i => isChaVoter(P[i])), others = P.map((p, i) => i).filter(i => !isChaVoter(P[i]));
    if (auto || A.fallback) L.push('👑 Nikdo nemá Charisma ≥ 4 – variantu určil hráč, který točil ruletu.');
    if (v === 'boss') { nextFx('dluh_korune', { v: 'boss', who: others, killed: [] }); L.push(`⚔️ Varianta: v kole ${O.round + 1} musí každý z hráčů ${others.map(i => P[i].name).join(', ') || '—'} odstranit bosse → +10 🪙, jinak −2 GB a −2 🪙.`); }
    else { if (!D.length) L.push('🎁 Žádný diplomat, kterému by šlo darovat – každý ostatní hráč je bez postihu.');
      else others.forEach(i => { const g = P[i]; let done = false;
        for (const d of D) { const R = P[d]; const ids = ownedBy(g).filter(id => { const it = ITEM_BY_ID[id]; return it.classes.includes('diplomat') && !canWear(R, it); }).sort((a, b) => (ITEM_BY_ID[a].price || 0) - (ITEM_BY_ID[b].price || 0));
          if (ids.length && hasRoom(R, ids[0])) { removeItem(g, ids[0]); giveItem(R, ids[0]); L.push(`🎁 ${g.name} daroval hráči ${R.name}: ${ITEM_BY_ID[ids[0]].name}.`); done = true; break; } }
        if (!done) { const dk = sideOf(g) === 'evil' ? 1 : -1; g.karma = (g.karma || 0) + dk; const z = Math.min(2, g.gold); g.gold -= z; L.push(`🎁 ${g.name} nemá charismatický předmět – karma ${dk > 0 ? '+1' : '−1'} (proti svému přesvědčení), −${z} 🪙.`); } }); } }
  else if (A.card === 'porada_magu') { if (auto || A.fallback) L.push('🔮 Nikdo nemá Inteligenci ≥ 4 – variantu určil hráč, který točil ruletu.');
    if (v === 'gold') P.forEach(p => { if (isMageR(p)) return; if (p.gold >= 3) { p.gold -= 3; L.push(`💰 ${p.name} zaplatil 3 🪙 do královské pokladny.`); } else { const g = loseGp(p, 1); L.push(`💰 ${p.name} nemá 3 🪙 – −${g} GB.`); } });
    else P.forEach(p => { const ids = ownedBy(p).sort((a, b) => (ITEM_BY_ID[a].price || 0) - (ITEM_BY_ID[b].price || 0)); const id = ids.find(x => p.bag.includes(x)) || ids[0];
      if (id) { removeItem(p, id); p.karma = (p.karma || 0) + 1; L.push(`🎁 ${p.name} věnoval armádě „${ITEM_BY_ID[id].name}“ – +1 karma.`); } else { const g = loseGp(p, 1); L.push(`🎁 ${p.name} nemá žádný předmět – −${g} GB.`); } }); }
  else if (A.card === 'orkove_za_humny') {
    if (auto || A.fallback) L.push('🛡️ Ve hře není žádný tank – variantu určil hráč, který točil ruletu.');
    if (v === 'shield') {
      const mages = P.map((p, i) => i).filter(i => isMageR(P[i]));
      if (!mages.length) L.push('🔮 Žádný mág, který by zaplatil za magický štít – bez efektu.');
      else {
        mages.forEach(i => { const g = loseGp(P[i], 2); L.push(`🔮 ${P[i].name} zaplatil ${g} GB za magický štít.`); });
        nextFx('orkove_za_humny', { v: 'shield', who: mages });
        L.push(`V kole ${O.round + 1} mají tito mágové o 1 pochod méně: ${mages.map(i => P[i].name).join(', ')}.`);
      }
    } else {
      const chas = P.map((p, i) => i).filter(i => isChaCardHero(P[i]));
      if (!chas.length) L.push('💬 Žádný charismatický ani diplomatický hrdina – bez efektu.');
      else chas.forEach(i => { const q = P[i]; if ((q.gold || 0) >= 6) { q.gold -= 6; L.push(`💬 ${q.name} věnoval 6 🪙 na armádu a zásoby.`); } else { const g = loseGp(q, 2); L.push(`💬 ${q.name} nemá 6 🪙 – −${g} GB.`); } });
    }
  }
  else if (A.card === 'orci_sarvatka') { const p = P[A.who]; if (!p) return; let t;
    if (v === 'potion' || v === 'a') { const g = givePotion(p); p.gold += 1; t = `${g} a +1 🪙`; }
    else { const others = P.map((_, i) => i).filter(i => i !== A.who); nextFx('orci_sarvatka', { who: others }); t = `ostatní hráči (${others.map(i => P[i].name).join(', ') || '—'}) přijdou v kole ${O.round + 1} o 1 pochod`; }
    L.push(`🍺 Do šarvátky se zapojil <b>${p.name}</b> – ${t}.`); addLog(`🍺 Orčí šarvátka: ${p.name} – ${t.replace(/<[^>]+>/g, '')}.`, true); }
  else if (A.card === 'bratrstvo_stinu') {
    if (auto || A.fallback) L.push('🗡️ Nikdo nemá Boj ≥ 5 – bonus určil hráč, který točil ruletu.');
    const who = O.pledged || [];
    S.orcInvCut = 30;
    nextFx('bratrstvo_stinu', { v, who });
    const bonus = v === 'dice' ? '+2 ke hodům v boji' : '+1 pochod';
    const names = who.map(i => P[i] && P[i].name).filter(Boolean).join(', ') || '—';
    L.push(`🗡️ Varianta: v kole ${O.round + 1} mají zaplacení hráči (${names}) ${bonus}. Další orčí invaze: −30 štítů.`);
  }
  O.res = (O.res ? O.res + '<br>' : '') + L.join('<br>'); O.ask = null;
  L.forEach(x => { if (!/<table/.test(x) && A.card !== 'orci_sarvatka') addLog(x.replace(/<[^>]+>/g, ''), true); });
  save(); renderAll();
}
function orcPledgeCheck() {
  const O = S.orc, A = O && O.ask; if (!A || A.k !== 'pledge') return;
  const P = S.players; if (P.some((p, i) => A.set[i] == null)) return;
  const yes = P.map((p, i) => i).filter(i => A.set[i] && (P[i].gold || 0) >= 3);
  const n = P.length, ok = yes.length * 2 >= n;
  const listed = yes.map(i => P[i].name).join(', ') || 'nikdo';
  if (!ok) {
    const t = `🗡️ Zaplatit chtěli: ${listed} (${yes.length}/${n}). Ani polovina stolu – karta se <b>neaktivovala</b>, nikdo nezaplatil.`;
    O.res = (O.res ? O.res + '<br>' : '') + t; O.ask = null; O.pledged = []; addLog(t.replace(/<[^>]+>/g, ''), true); save(); renderAll(); return;
  }
  yes.forEach(i => { P[i].gold -= 3; });
  O.pledged = yes; S.orcInvCut = 30;
  const t = `🗡️ Zaplatili: ${listed} (${yes.length}/${n}, každý −3 🪙). Karta je <b>aktivní</b> – další orčí invaze bude mít o 30 štítů méně.`;
  O.res = (O.res ? O.res + '<br>' : '') + t; addLog(t.replace(/<[^>]+>/g, ''), true);
  const opts = [['dice', '⚔️ +2 ke hodům v boji v příštím kole (jen kdo zaplatil)'], ['march', '🚶 +1 pochod v příštím kole (jen kdo zaplatil)']];
  const msg = orcBeginDecide('bratrstvo_stinu', isBojVoter, '🗡️', 'Bojem ≥ 5', opts, {
    none: 'Nikdo nemá Boj ≥ 5',
    one: n => `Rozhoduje hrdina s Bojem ≥ 5: <b>${n}</b>.`,
    many: n => `Hlasují hrdinové s Bojem ≥ 5: <b>${n}</b>.`
  });
  O.res += '<br>' + msg;
  if (O.ask && O.ask.k === 'vote') orcVoteCheck();
  else if (O.ask && O.ask.who != null && isAI(P[O.ask.who])) orcAutoAsk();
  else { save(); renderAll(); }
}
function orcContribCheck() {
  const O = S.orc, A = O && O.ask; if (!A || A.k !== 'contrib') return;
  const P = S.players; if (P.some((p, i) => A.set[i] == null)) return;
  const yes = P.map((p, i) => i).filter(i => A.set[i]); yes.forEach(i => loseGp(P[i], 1));
  const need = Math.min(4, P.length), ok = yes.length >= need;
  if (!ok) S.orcT = orcT() + 2;
  const t = `🔥 Přispěli: ${yes.map(i => P[i].name).join(', ') || 'nikdo'} (${yes.length}/${need}, každý −1 GB) → ${ok ? '<b class="ok">orkové se stáhli do hor</b>' : `<b class="bad">domobrana nevydržela – hrozba +2 (${fmtT(orcT())}/${ORC_MAX})</b>`}.`;
  O.res = (O.res ? O.res + '<br>' : '') + t; O.ask = null; addLog(t.replace(/<[^>]+>/g, ''), true);
}
// ---- v30 ORČÍ INVAZE: společný boj všech hrdinů proti orčí armádě (stejná mechanika jako souboj s bossem) ----
// Síla armády = boss stupně, který se teď objevuje (podle průměrného levelu hrdinů, stejně jako u příchodu bossů) × počet hráčů:
// štíty i životy × počet hráčů, obrana a útok po kolech jako u 1 bosse (průměr bossů daného stupně). Životy armády jsou společné.
const ARMY_ID = 'orc_army';
function armyStats() {
  const n = S.players.length, avgL = S.players.reduce((a, p) => a + (p.level || 1), 0) / n, t = tierForLevel(Math.round(avgL));
  const B = CB.bosses.filter(b => b.tier === t), av = f => Math.round(B.reduce((a, b) => a + f(b), 0) / B.length);
  const one = { sh: av(b => b.sh), hp: av(b => b.hp), deff: [0, 1, 2].map(i => av(b => b.deff[i])), atk: [0, 1, 2].map(i => av(b => b.atk[i])) };
  return { t, n, avgL: Math.round(avgL * 10) / 10, one, sh: one.sh * n, hp: one.hp * n, deff: one.deff, atk: one.atk };
}
const armyBoss = I => ({ id: I.gul ? GUL.id : ARMY_ID, name: I.gul ? GUL.name : 'Orčí armáda', sh: I.maxSh, hp: I.maxHp, deff: I.deff, atk: I.atk, focus: 'combat', evil: true, reward: {} });
const isChaHero = p => approachOf(p, { focus: 'combat' }) === 'charisma';
const invNoDmg = p => isChaHero(p) && !isSettlement(BY_ID[p.loc]) && !(S.orc && S.orc.gul); // v38: proti Guldarinovi zraňují všichni
const invCardsLeft = (I, i) => cardPool(S.players[i]).filter(c => !(I.used[i] || []).includes(c.id)).length;
const invCan = (I, i) => S.players[i].hp > 0 && (I.gul || invCardsLeft(I, i) > 0); // v39 finále: karty se po vyčerpání zamíchají znovu
function invSetup() {
  const O = S.orc, A = armyStats();
  let sh = A.sh, cut = 0;
  if (S.orcInvCut) { cut = Math.min(sh, S.orcInvCut); sh -= cut; S.orcInvCut = 0; }
  O.inv = { t: A.t, n: A.n, avgL: A.avgL, one: A.one, maxSh: sh, maxHp: A.hp, sh, hp: A.hp, deff: A.deff, atk: A.atk,
    started: false, k: -1, pass: 0, used: {}, out: {}, dmg: {}, fight: null, res: null, cut };
  const cutTxt = cut ? `, 🗡️ Bratrstvo stínů −${cut} štítů (${A.sh} → ${sh})` : '';
  addLog(`🪓 ORČÍ INVAZE! Hrozba ${fmtT(orcT())}/${ORC_MAX} – místo orčí karty přichází orčí armáda (${TIER_NAME[A.t]} × ${A.n} hráčů): 🛡️ ${sh} štítů, ❤️ ${A.hp} životů${cutTxt}. Bojují všichni hrdinové společně.`, true);
}
function invStart() { const I = S.orc && S.orc.inv; if (!I || I.started) return; I.started = true;
  if (FORCE_INV != null) { const w = !!FORCE_INV; FORCE_INV = null; if (w) { I.sh = 0; I.hp = 0; } return invFinish(w); } // jen pro testy
  invNext(); }
function invNext() {
  const I = S.orc.inv, P = S.players; if (!I || I.res) return;
  if (I.sh + I.hp <= 0) return invFinish(true);
  for (let s = 1; s <= P.length; s++) { const k = I.k + s, i = k % P.length;
    if (invCan(I, i)) { I.k = k; I.pass = Math.floor(k / P.length) + 1; if (I.gul && I.pass > (I.max || FZ_FIN_MAX)) { addLog(`⏳ ${GUL.name} vydržel ${I.max || FZ_FIN_MAX} kol finále – hrdinové umrzli únavou.`); return invFinish(false); } return invFight(i); }
    if (!I.out[i]) I.out[i] = P[i].hp <= 0 ? 'ko' : 'cards'; }
  invFinish(false);
}
function invFight(i) {
  const I = S.orc.inv, p = S.players[i], gk = Math.min((I.pass || 1) - 1, I.deff.length - 1), b = I.gul ? Object.assign(armyBoss(I), { deff: [I.deff[gk]], atk: [I.atk[gk]] }) : armyBoss(I);
  let pool = cardPool(p).filter(c => !(I.used[i] || []).includes(c.id));
  if (I.gul && !pool.length) { I.used[i] = []; pool = cardPool(p); } // v39: vyčerpané karty se zamíchají znovu
  if (FORCE_CARDS) { const f = FORCE_CARDS.map(id => pool.find(c => c.id === id)).filter(Boolean); FORCE_CARDS = null; pool = f.concat(shuffle(pool.filter(c => !f.includes(c)))); } else pool = shuffle(pool);
  const cards = pool.slice(0, I.gul ? 1 : 3).map(cardLite), h = heroCtx(p, b); h.potions = 0; // v invazi žádné lektvary; v39 finále: 1 útok za kolo
  if (I.gul) gulHeroAtk(I, i, p, h);
  const defCut = I.gul && FZ_DEF_CAP != null && h.def > FZ_DEF_CAP ? h.def - FZ_DEF_CAP : 0; if (defCut) h.def = FZ_DEF_CAP; // v39 Mrazivý dech: zbroj nad limit nechrání
  const noDmg = invNoDmg(p);
  const F = GSCombat.newFight({ hero: h, boss: b, sh: I.sh, hp: I.hp, cards, town: isSettlement(BY_ID[p.loc]), noDmg, halfCap: Math.round(I.one.hp / 2) });
  if (bratBonus(p) === 'dice') { F.m.rollMod += 2; }
  if (defCut) F.log.push(`🥶 Mrazivý dech: Guldarinův mráz prostoupí každou zbroj – Obrana se počítá nejvýš ${FZ_DEF_CAP} (−${defCut}).`);
  if (I.gul && knightDice(p)) { F.m.rollMod += knightDice(p); F.log.push(`🐦 Rytíř Drozd: +${knightDice(p)} k hodu.`); }
  if (I.gul && I.shield && I.shield[i]) { F.m.buffer += I.shield[i] * FZ_SHIELD_ABS; F.log.push(`🔮 Ochranný štít: pohltí ${I.shield[i] * FZ_SHIELD_ABS} zranění v tomto kole.`); I.shield[i] = 0; }
  F.potionUsed = true;
  I.used[i] = (I.used[i] || []).concat(cards.map(c => c.id));
  if (noDmg) F.log.unshift('💬 <b>Bez podpory domobrany:</b> charismatický hrdina mimo město a vesnici orkům nezpůsobí žádné zranění.');
  F.log.unshift(`<b>${p.name}</b> nastupuje proti ${I.gul ? GUL.name + 'ovi' : 'orčí armádě'} (${I.pass}. ${I.gul ? 'kolo finále' : 'kolo invaze'}, karty: ${cards.map(c => c.name).join(', ')}).`);
  I.fight = { pi: i, F, t0: I.sh + I.hp, done: false, dealt: 0, noDmg };
  addLog(`⚔️ ${I.gul ? 'Finále' : 'Invaze'} (${I.pass}. kolo): proti ${armyN(I)} bojuje ${p.name}${noDmg ? ' – mimo město/vesnici bez podpory domobrany (0 zranění)' : ''}.`);
}
function invRoll(v) { const I = S.orc && S.orc.inv, f = I && I.fight; if (!f || f.done || f.F.done) return;
  const F = f.F; GSCombat.round(F, v || nextRoll(), nextRoll(), nextRoll(), nextRoll());
  I.sh = Math.max(0, F.boss.sh); I.hp = Math.max(0, F.boss.hp);
  if (F.done) invEndFight();
}
function invEndFight() { const I = S.orc.inv, f = I.fight, F = f.F, p = S.players[f.pi];
  p.hp = Math.max(0, F.hero.hp);
  p.usedCards = p.usedCards || []; F.cards.slice(0, F.r).forEach(c => { if (c.once && !p.usedCards.includes(c.id)) p.usedCards.push(c.id); });
  [...new Set(F.status)].forEach(t => { if (STATUS[t]) addStatus(p, t, t === 'disease' ? 2 : 1); });
  if (F.delta.gold) p.gold = Math.max(0, p.gold + F.delta.gold); if (F.delta.karma) p.karma = (p.karma || 0) + F.delta.karma;
  const d = Math.max(0, f.t0 - (I.sh + I.hp)); I.dmg[f.pi] = (I.dmg[f.pi] || 0) + d; f.dealt = d; f.done = true;
  if (p.hp <= 0) I.out[f.pi] = 'ko'; else if (!I.gul && !invCardsLeft(I, f.pi)) I.out[f.pi] = 'cards';
  addLog(`⚔️ ${p.name} způsobil ${armyN(I)} ${d} zranění (zbývá 🛡️ ${I.sh}, ❤️ ${I.hp})${p.hp <= 0 ? ' a padl – z boje vypadává (neumírá)' : ''}.`);
}
function invFinish(win) {
  const I = S.orc.inv, P = S.players, L = []; I.fight = null; I.started = true;
  if (I.gul) return gulFinish(win); // v38
  if (win) { const k = ORC_REWARDS[(S.orcWins || 0) % ORC_REWARDS.length]; S.orcWins = (S.orcWins || 0) + 1; I.reward = k;
    P.forEach(p => { p.hp = MAX_HP; let t; if (k === 'gp') { addGp(p, 2); t = '+2 GB'; } else if (k === 'item') t = giveCompat(p, 6); else if (k === 'gold') { p.gold += 6; t = '+6 🪙'; } else t = '+1 zk.' + addXp(p, 1);
      L.push(`🏆 ${p.name}: ❤️ plné zdraví (${MAX_HP}), ${t}`); }); }
  else P.forEach(p => { const g = loseGp(p, 1), z = Math.min(3, p.gold); p.gold -= z; p.hp = 5; L.push(`☠️ ${p.name}: ❤️ → 5, −${g} GB, −${z} 🪙`); });
  I.win = win; I.res = L; I.next = ORC_REWARDS[(S.orcWins || 0) % ORC_REWARDS.length];
  S.orcInvasions = (S.orcInvasions || 0) + 1; S.orcT = 0;
  addLog(`🪓 ORČÍ INVAZE ${win ? `ODRAŽENA! Všichni hrdinové plně vyléčeni a dostávají ${ORC_REWARD_TXT[I.reward]}` : 'PROHRÁNA: všichni hrdinové mají 5 ❤️, −1 GB a −3 🪙'}. Hrozba se vynulovala.`, true);
}
function orcOk() {
  const O = S.orc; if (!O || !O.spin || O.ask) return;
  if (O.stage === 'inv' && !(O.inv && O.inv.res)) return;
  if (O.gul) { S.orc = null; orcKey = null; renderOrc(); S.over = { coop: true, win: !!O.inv.win, round: O.round }; save(); renderAll(); showVictory(); return; } // v38 konec kooperace
  S.orcLast = O.stage === 'inv' ? { inv: true, round: O.round, win: O.inv.win } : { card: O.card, round: O.round, res: O.res };
  S.orc = null; S.orcRound = O.round; orcKey = null; renderOrc();
  advanceTurn();
}
function orcSeatOk(seat, kind, a) { const O = S.orc; if (!O) return false; const p = S.players[seat]; if (!p || p.ai) return false;
  if (kind === 'toggle') return O.ask && (O.ask.k === 'contrib' || O.ask.k === 'pledge') && seat === a;
  if (kind === 'vote') return O.ask && O.ask.k === 'vote' && O.ask.who.includes(seat) && O.ask.votes[seat] == null && seat === a;
  if (kind === 'choose') return O.ask && O.ask.k !== 'vote' && O.ask.k !== 'contrib' && O.ask.who === seat;
  if (kind === 'roll' || kind === 'next' || kind === 'knight' || kind === 'shield') { const f = O.inv && O.inv.fight; return !!f && f.pi === seat; }
  return seat === O.by; }
// kdo má teď v orčí fázi jednat (pro AI): index hráče, nebo null (čeká se na více hráčů)
function orcActor() { const O = S && S.orc; if (!O) return null;
  if (!O.spin) return O.by;
  if (O.stage === 'inv') { const I = O.inv; if (!I || I.res || !I.started) return O.by; return I.fight ? I.fight.pi : null; }
  if (O.ask) {
    if (O.ask.k === 'contrib' || O.ask.k === 'pledge' || O.ask.k === 'vote') return null;
    return O.ask.who;
  }
  return O.by; }
function orcAct(kind, a, b) {
  const O = S.orc; if (!O) return;
  const after = () => { save(); renderAll(); aiKick(); };
  if (kind === 'spin') { orcSpin(); return after(); }
  if (kind === 'vote' && O.ask && O.ask.k === 'vote') { orcVote(a, b); return after(); }
  if (kind === 'choose' && O.ask && O.ask.k === 'vote') { /* zpětně: choose bez sedadla jen v horkém křesle nedovolíme */ return; }
  if (kind === 'choose' && O.ask && O.ask.k !== 'contrib' && O.ask.k !== 'vote') { orcChoose(a); return aiKick(); }
  if (kind === 'toggle' && O.ask && (O.ask.k === 'contrib' || O.ask.k === 'pledge')) { if (O.ask.k === 'contrib' && b && (S.players[a].gp || 0) < 1) return; if (O.ask.k === 'pledge' && b && (S.players[a].gold || 0) < 3) return; O.ask.set[a] = !!b; if (O.ask.k === 'pledge') orcPledgeCheck(); else orcContribCheck(); return after(); }
  if (kind === 'fight' && O.stage === 'inv') { invStart(); return after(); }
  if ((kind === 'knight' || kind === 'shield') && O.stage === 'inv') { gulSupport(kind, a); return after(); } // v39
  if (kind === 'roll' && O.stage === 'inv') { if (window.Juice) Juice.play('slash'); invRoll(a); return after(); }
  if (kind === 'next' && O.stage === 'inv') { const f = O.inv && O.inv.fight; if (f && f.done) { O.inv.fight = null; invNext(); } return after(); }
  if (kind === 'ok') { orcOk(); aiKick(); }
}
const orcAnimating = () => !!(S.orc && !S.orc.gul && S.orc.spin && orcAnimN !== S.orc.spin.n);
const orcCan = (kind, a) => !NET.role || orcSeatOk(NET.mySeat, kind, a);
// ---- vykreslení ----
function renderOrc() {
  let o = $('orc'); const O = S && S.orc;
  if (!O) { if (o) o.remove(); orcKey = null; return; }
  if (!o) { o = el('div', 'orc-ov'); o.id = 'orc'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Orčí ruleta'); document.body.appendChild(o); }
  if (!O.gul && O.spin && orcAnimN !== O.spin.n && !orcAnimT) orcAnimate(O.spin);
  const anim = orcAnimating(), key = JSON.stringify([O, anim, orcT(), NET.mySeat]); if (key === orcKey) return; orcKey = key;
  const P = S.players, by = P[O.by], h = O.spin ? ORC_HEADS[O.spin.idx] : null, pct = Math.min(100, orcT() / ORC_MAX * 100);
  const wait = n => `<div class="orc-wait">⏳ Čeká se na hráče <b>${n}</b>…</div>`;
  const meter = `<div class="orc-meter-big"><span><img class="orc-shield-ic big" src="${ASSETS.orska_hrozba}" alt="">Orská hrozba</span><div class="orc-bar"><i style="width:${O.stage === 'inv' ? 100 : pct}%"></i></div><b>${O.stage === 'inv' ? 'ÚTOK!' : fmtT(orcT()) + '/' + ORC_MAX}</b></div>`;
  const wheel = `<div class="orc-wheel${anim ? ' spinning' : ''}"><img src="${ORC_IMG.ruleta}" alt="Orčí ruleta"><div class="orc-hl${h && !anim ? ' on' : ''}" id="orc-hl" style="${h && !anim ? `left:${h.x}%;top:${h.y}%` : ''}"></div>
    <button class="orc-gs" id="orc-spin" ${O.spin || !orcCan('spin') ? 'disabled' : ''} title="Roztočit ruletu">${O.spin ? '' : '<span>ROZTOČ</span>'}</button></div>`;
  let side = '';
  if (!O.spin) side = `<div class="orc-intro"><b>Konec kola ${O.round}</b><br>${by.name} klepne na prostřední kámen <b>Grumpstone</b> a roztočí orčí hlavy.<br><small>Hodnoty: dudlík 0 · jazyk 0,5 · normální 1 · nůž 1,5 · řev 2 · ohnivé oči 3. Při 10 přijde invaze.</small></div>${orcCan('spin') ? '' : wait(by.name)}`;
  else if (anim) side = `<div class="orc-intro">🎡 Hlavy se točí…</div>`;
  else if (O.stage === 'card') { const c = ORC_BY_ID[O.card], A = O.ask;
    let ask = '';
    if (A && A.k === 'variant') ask = orcCan('choose') ? `<div class="orc-ask">${A.opts.map(([v, t]) => `<button class="btn btn-gold orc-opt" data-v="${v}">${t}</button>`).join('')}</div>` : wait(P[A.who].name);
    if (A && A.k === 'player') ask = orcCan('choose') ? `<div class="orc-ask"><div>Koho pošlete uklidnit šarvátku?</div>${P.map((p, i) => `<button class="btn btn-dark orc-opt" data-v="${i}">${p.name} <small>(${p.hp} ❤️, ${p.gold} 🪙)</small></button>`).join('')}</div>` : wait(P[A.who].name);
    if (A && A.k === 'vote') ask = orcVoteHTML(A, wait);
    if (A && A.k === 'contrib') ask = `<div class="orc-ask">${P.map((p, i) => `<div class="orc-crow"><b>${p.name}</b> <small>(${p.gp || 0} GB)</small> ${A.set[i] != null ? (A.set[i] ? '✔ přispívá 1 GB' : '✖ nepřispívá') : orcCan('toggle', i) ? `<button class="btn btn-gold btn-sm orc-tg" data-i="${i}" data-v="1">Přispět 1 GB</button><button class="btn btn-dark btn-sm orc-tg" data-i="${i}" data-v="0">Nepřispět</button>` : '⏳'}</div>`).join('')}</div>`;
    if (A && A.k === 'pledge') {
      const need = Math.ceil(P.length / 2), got = P.map((p, i) => i).filter(i => A.set[i]).length, known = P.every((_, i) => A.set[i] != null);
      ask = `<div class="orc-ask"><div>Zaplatíte 3 🪙, aby se karta aktivovala? Je potřeba alespoň polovina stolu (${need} z ${P.length}).</div>${P.map((p, i) => `<div class="orc-crow"><b>${p.name}</b> <small>(${p.gold || 0} 🪙${isBojVoter(p) ? ', Boj ' + stat(p, 'boj') : ''})</small> ${A.set[i] != null ? (A.set[i] ? '✔ zaplatí 3 🪙' : '✖ nezaplatí') : orcCan('toggle', i) ? `${(p.gold || 0) >= 3 ? `<button class="btn btn-gold btn-sm orc-tg" data-i="${i}" data-v="1">Zaplatit 3 🪙</button>` : '<small>nemá 3 🪙</small>'}<button class="btn btn-dark btn-sm orc-tg" data-i="${i}" data-v="0">Nezaplatit</button>` : '⏳'}</div>`).join('')}<div class="orc-vote-n">Zatím ${got}${known ? '' : '…'} / ${P.length}</div></div>`;
    }
    side = `<div class="orc-head">${h.n}: <b>+${fmtT(h.v)}</b> → hrozba <b>${fmtT(orcT())}/${ORC_MAX}</b></div>
      <div class="orc-card"><img src="${c.img}" alt="${c.n}"></div><div class="orc-res"><b>${c.n}</b><br>${O.res || ''}</div>${ask}
      ${A ? '' : orcCan('ok') ? `<button class="btn btn-gold" id="orc-ok">${'✔ Přečteno – další kolo'}</button>` : wait(by.name)}`; }
  else if (O.stage === 'inv') side = invSideHTML(O, wait);
  o.className = 'orc-ov' + (O.stage === 'inv' ? ' inv' : '') + (O.gul ? ' gul' : '');
  const meterX = O.gul ? `<div class="orc-meter-big fz"><span>🧊 Poslední bitva</span><div class="orc-bar"><i style="width:100%"></i></div><b>po ${O.round}. kole</b></div>` : meter;
  o.innerHTML = `<div class="orc-box"><div class="orc-h">${O.gul ? '🧊 ' + GUL.name + ' · finální boj' : O.stage === 'inv' ? '🪓 Orčí invaze · konec kola ' + O.round : '👹 Orčí ruleta · konec kola ' + O.round}</div>${meterX}<div class="orc-cols">${O.stage === 'inv' && !anim ? `<div class="inv-left">${invArmyHTML(O.inv)}</div>` : wheel}<div class="orc-side">${side}</div></div></div>`;
  const sp = $('orc-spin'); if (sp) sp.onclick = () => { if (!orcCan('spin')) return; orcAct('spin'); };
  const ok = $('orc-ok'); if (ok) ok.onclick = () => orcAct('ok');
  const fb = $('orc-fight'); if (fb) fb.onclick = () => orcAct('fight');
  const nb = $('orc-next'); if (nb) nb.onclick = () => orcAct('next');
  o.querySelectorAll('.fz-kn').forEach(b => b.onclick = () => orcAct('knight')); o.querySelectorAll('.fz-sh').forEach(b => b.onclick = () => orcAct('shield', +b.dataset.t)); // v39
  const ds = $('orc-die-slot'); if (ds) { const I = O.inv, F = I.fight.F; ds.appendChild(makeDie({ id: 'orc-die', wrapId: 'orc-die-wrap', label: `👆 ${S.players[I.fight.pi].name} – kolo ${F.r + 1}/${F.cards.length}: klepni a hoď (${O.gul ? 'Guldarin hází' : 'orkové hází'} současně)`, onRoll: v => orcAct('roll', v) })); }
  const lg = $('inv-log'); if (lg) lg.scrollTop = lg.scrollHeight;
  if (window.Juice) Juice.afterCombat($('orc'));
  o.querySelectorAll('.orc-opt').forEach(b => b.onclick = () => { const v = b.dataset.v; orcAct('choose', /^\d+$/.test(v) ? +v : v); });
  o.querySelectorAll('.orc-vote').forEach(b => b.onclick = () => { const v = b.dataset.v; orcAct('vote', +b.dataset.seat, /^\d+$/.test(v) ? +v : v); });
  o.querySelectorAll('.orc-tg').forEach(b => b.onclick = () => orcAct('toggle', +b.dataset.i, b.dataset.v === '1'));
}
function orcVoteHTML(A, wait) {
  const P = S.players, n = A.who.length, done = A.who.filter(i => A.votes[i] != null).length;
  const optLabel = v => A.typ === 'player' ? (P[v] ? P[v].name : v) : ((A.opts || []).find(o => o[0] === v) || [v, v])[1];
  const rows = A.who.map(i => {
    const p = P[i], voted = A.votes[i] != null, mine = orcCan('vote', i);
    let ctrl = '';
    if (voted) ctrl = `<span class="ok">✔ ${optLabel(A.votes[i])}</span>`;
    else if (mine) {
      if (A.typ === 'player') ctrl = P.map((q, j) => (A.noself && j === i) ? '' : `<button class="btn btn-dark btn-sm orc-vote" data-seat="${i}" data-v="${j}">${q.name}</button>`).join('');
      else ctrl = (A.opts || []).map(([v, lab]) => `<button class="btn btn-gold btn-sm orc-vote" data-seat="${i}" data-v="${v}">${lab}</button>`).join('');
    } else ctrl = '⏳';
    const st = A.typ === 'player' ? '' : (isIntVoter(p) && A.card === 'porada_magu' ? ` <small>(Int ${stat(p, 'int')})</small>` : isChaVoter(p) && A.card === 'dluh_korune' ? ` <small>(Cha ${stat(p, 'cha')})</small>` : isTank(p) && A.card === 'orkove_za_humny' ? ` <small>(tank, Obr ${stat(p, 'obr')})</small>` : isBojVoter(p) && A.card === 'bratrstvo_stinu' ? ` <small>(Boj ${stat(p, 'boj')})</small>` : '');
    return `<div class="orc-crow"><b>${p.name}</b>${st} ${ctrl}</div>`;
  }).join('');
  const head = A.typ === 'player' ? 'Koho zapojíte do šarvátky? (nelze hlasovat pro sebe)' : 'Zvolte variantu karty:';
  return `<div class="orc-ask"><div>${head}</div>${rows}<div class="orc-vote-n">Sečteno hlasů: <b>${done}/${n}</b></div></div>`;
}
function invArmyHTML(I) {
  if (I.gul) return gulArmyHTML(I);
  const pct = (a, b) => b ? Math.max(0, a) / b * 100 : 0;
  return `<div class="inv-card"><img src="${ORC_IMG.invaze}" alt="Orčí invaze – boj"><div class="inv-badges"><span class="ib sh" title="Štíty armády">🛡️ ${I.maxSh}</span><span class="ib hp" title="Životy armády">❤️ ${I.maxHp}</span><span class="ib sw" title="Útok po kolech">⚔️ ${I.atk.join('/')}</span></div>
    <div class="inv-cap">🪓 Orčí armáda · ${TIER_NAME[I.t]} × ${I.n} ${I.n >= 5 ? 'hráčů' : 'hráči'}</div></div>
    <div class="cb-bars"><div class="cb-bar sh" data-juice="inv-sh" data-v="${I.sh}" data-max="${I.maxSh}"><i style="width:${pct(I.sh, I.maxSh)}%"></i><span>🛡️ Štíty ${I.sh}/${I.maxSh}</span></div><div class="cb-bar hp" data-juice="inv-hp" data-v="${I.hp}" data-max="${I.maxHp}"><i style="width:${pct(I.hp, I.maxHp)}%"></i><span>❤️ Životy ${I.hp}/${I.maxHp}</span></div></div>
    <div class="cb-stats inv-stats">Obrana po kolech <b>${I.deff.join(' / ')}</b> · Útok <b>${I.atk.join(' / ')}</b> + 🎲<br><small>1 boss ${TIER_NAME[I.t]} (průměr, průměrný level hrdinů ${fmtT(I.avgL)}): 🛡️ ${I.one.sh} · ❤️ ${I.one.hp} → × ${I.n} hráčů</small></div>`;
}
function invTeamHTML(I) {
  const P = S.players, f = I.fight;
  return `<table class="orc-tab inv-team"><tr><th>Hrdina</th><th>❤️</th><th>${I.gul ? '🔷' : '🃏'}</th><th>⚔️ Zranění</th><th></th></tr>${P.map((p, i) => { const cha = isChaHero(p) && !I.gul, nd = invNoDmg(p), gx = I.gul ? gulTeamNote(I, i, p) : '';
    const st = f && f.pi === i && !f.done ? '<b class="ok">⚔️ bojuje</b>' : I.out[i] === 'ko' ? '<span class="bad">padl</span>' : I.out[i] === 'cards' ? 'bez karet' : '';
    return `<tr class="${f && f.pi === i ? 'now' : ''}"><td><b>${p.name}</b>${cha ? `<br><small class="${nd ? 'bad' : 'ok'}">💬 ${nd ? 'mimo město/vesnici – 0 zranění' : 'domobrana ho podporuje'}</small>` : ''}${gx}</td><td>${p.hp}</td><td>${I.gul ? `${p.gp || 0} GB` : invCardsLeft(I, i)}</td><td>${I.dmg[i] || 0}</td><td>${st}</td></tr>`; }).join('')}</table>`;
}
const INV_RULES = () => `<div class="inv-rules">⚔️ Každý hrdina bojuje svými bojovými kartami (3 za nástup) a kostkou stejně jako proti bossovi; zranění všech se sčítá do společných štítů a životů armády. Hrdinové se střídají, dokud armáda nepadne nebo dokud mají životy a karty.<br>🚫 <b>Lektvary se v invazi nepoužívají.</b><br>💬 <b>Charismatičtí hrdinové</b> zraňují jen tehdy, když stojí ve <b>městě nebo vesnici</b> (podpora domobrany); jinde dávají 0 zranění.<br>🏆 Výhra: všichni plně vyléčeni + odměna (${ORC_REWARD_TXT[ORC_REWARDS[(S.orcWins || 0) % ORC_REWARDS.length]]}). ☠️ Prohra: všichni na 5 ❤️, −1 GB, −3 🪙.</div>`;
function invSideHTML(O, wait) {
  const I = O.inv, P = S.players, by = P[O.by];
  if (I.res && O.gul) return gulResHTML(O, wait);
  if (!I.started && O.gul) return gulIntroHTML(O, wait);
  if (I.res) return `<div class="orc-res inv-result ${I.win ? 'win' : 'loss'}"><div class="inv-head">${I.win ? '🏆 <b class="ok">ORČÍ ARMÁDA PORAŽENA!</b>' : '☠️ <b class="bad">Orčí armáda zvítězila…</b>'}</div>
      <div class="orc-lines">${I.res.join('<br>')}</div><small>Hrozba se vynulovala. Příští odměna za výhru: ${ORC_REWARD_TXT[I.next]}.</small></div>${invTeamHTML(I)}
      ${orcCan('ok') ? '<button class="btn btn-gold" id="orc-ok">✔ Pokračovat – další kolo</button>' : wait(by.name)}`;
  if (!I.started) return `<div class="orc-intro inv-intro">🪓 <b>Orkové útočí!</b> Hrozba dosáhla ${ORC_MAX}. Tohle kolo se nelosuje žádná orčí karta – všichni hrdinové musí společně odrazit orčí armádu.</div>${invTeamHTML(I)}${INV_RULES()}
      ${orcCan('fight') ? '<button class="btn btn-gold" id="orc-fight">⚔️ Do boje proti orčí armádě!</button>' : wait(by.name)}`;
  const f = I.fight; if (!f) return wait('…');
  const F = f.F, p = P[f.pi], c = F.done ? F.cards[F.r - 1] : F.cards[F.r];
  return `<div class="inv-fight"><div class="inv-fh"><img class="inv-hero" src="${ASSETS[heroById(p.hero).img]}" alt=""><div><div class="cb-name">${p.name}</div>
      <div class="cb-bars"><div class="cb-bar hp hero" data-juice="inv-hero-hp" data-v="${F.hero.hp}" data-max="${MAX_HP}"><i style="width:${Math.max(0, F.hero.hp) / MAX_HP * 100}%"></i><span>❤️ ${F.hero.hp}/${MAX_HP}</span></div></div>
      <div class="cb-stats">Útok: ${F.hero.atkName} <b>${F.hero.atk}</b> · Obrana <b>${F.hero.def}</b> · 🧪 lektvary zakázány</div></div>
      ${c ? `<img class="inv-cardimg" src="${cardImg(c)}" alt="${c.name}" title="${c.name}">` : ''}</div>
    ${f.noDmg ? '<div class="inv-note">💬 Mimo město a vesnici – bez podpory domobrany dává 0 zranění.</div>' : ''}
    <div class="cb-cardrow">${F.cards.map((x, i) => `<span class="cb-mini ${i < F.r ? 'used' : i === F.r && !F.done ? 'now' : ''}" title="${x.name} (+${x.att}/+${x.deff})">${i + 1}. ${x.name}</span>`).join('')}</div>
    <div class="cb-log inv-log" id="inv-log">${F.log.map(l => `<div>${l}</div>`).join('')}</div>
    ${F.done ? `<div class="cb-result ${F.result}"><b>${p.name}: ${f.dealt} zranění ${armyN(I)}${p.hp <= 0 ? ' – padl a vypadává z boje' : ''}.</b></div>${orcCan('next') ? '<button class="btn btn-gold" id="orc-next">Pokračovat – další hrdina</button>' : wait(p.name)}`
      : (I.gul ? gulSupHTML(I, f) : '') + (orcCan('roll') ? '<div id="orc-die-slot"></div>' : wait(p.name))}</div>`;
}
function orcAnimate(sp) { // světlo obíhá hlavy a zpomaluje, zastaví na výsledku
  const steps = 12 + sp.idx + 6 * 1, T = ORC_ANIM; let k = 0;
  const tick = () => { const hl = $('orc-hl');
    if (hl) { const H = ORC_HEADS[k % 6]; hl.style.left = H.x + '%'; hl.style.top = H.y + '%'; hl.classList.add('on'); }
    if (k >= steps || !S.orc || !S.orc.spin || S.orc.spin.n !== sp.n) { orcAnimT = null; orcAnimN = sp.n; renderOrc(); return; }
    k++; const f = k / steps; orcAnimT = setTimeout(tick, Math.max(20, T / steps * (0.35 + 1.3 * f * f))); };
  if (T <= 0) { orcAnimN = sp.n; return; }
  orcAnimT = setTimeout(tick, 30);
}
function orcShowLast() { const L = S.orcLast; if (!L || !L.card) return; let m = $('orc-last'); if (m) m.remove();
  const c = ORC_BY_ID[L.card]; m = el('div', 'orc-ov orc-last'); m.id = 'orc-last';
  m.innerHTML = `<div class="orc-box"><div class="orc-h">🃏 Orčí karta z konce kola ${L.round}</div><div class="orc-cols"><div class="orc-card"><img src="${c.img}" alt="${c.n}"></div><div class="orc-side"><div class="orc-res"><b>${c.n}</b><br>${L.res || ''}</div><button class="btn btn-gold" id="orc-last-close">✔ Zavřít</button></div></div></div>`;
  document.body.appendChild(m); m.onclick = e => { if (e.target === m || e.target.id === 'orc-last-close') m.remove(); }; }
function renderOrcMeter() {
  const w = $('board-wrap'); if (!w || !S || !S.players) return; let m = $('orc-meter');
  if (!orcsOn()) { if (m) m.remove(); return; }
  if (!m) { m = el('div', 'orc-meter'); m.id = 'orc-meter'; w.appendChild(m); }
  const t = orcT(), f = S.orcFx && S.orcFx.round === S.round ? ORC_BY_ID[S.orcFx.id] : null;
  m.innerHTML = `<div class="om-h"><img class="orc-shield-ic" src="${ASSETS.orska_hrozba}" alt="">Orská hrozba <b>${fmtT(t)}/${ORC_MAX}</b></div><div class="orc-bar"><i style="width:${Math.min(100, t / ORC_MAX * 100)}%"></i></div>${f ? `<div class="om-fx" title="Efekt orčí karty platí v tomto kole">🃏 ${f.n}</div>` : ''}`;
  const L = S.orcLast; if (L && L.card && ORC_BY_ID[L.card]) m.insertAdjacentHTML('beforeend', `<button class="om-last" id="om-last" title="Znovu si přečíst poslední orčí kartu">🃏 Kolo ${L.round}: ${ORC_BY_ID[L.card].n}</button>`);
  const lb = $('om-last'); if (lb) lb.onclick = orcShowLast;
  m.title = 'Na konci každého kola se točí orčí ruleta. Při 10 přijde orčí invaze.';
}
// ---- efekty orčích karet v kole (volané z jiných částí hry) ----
function aiOrc() { const O = S.orc, P = S.players, spAI = isAI(P[O.by]);
  if (!O.spin) { if (!spAI) return 'orc-wait'; aiLog(`${P[O.by].name} roztáčí orčí ruletu.`); orcAct('spin'); return 'orc'; }
  if (aiDelay > 0 && orcAnimating()) return 'orc-wait';
  if (O.stage === 'inv') { const I = O.inv;
    if (I.res || !I.started) { if (!spAI) return 'orc-wait'; orcAct(I.res ? 'ok' : 'fight'); return 'orc'; }
    const f = I.fight; if (!f || !isAI(P[f.pi])) return 'orc-wait';
    if (f.done) { orcAct('next'); return 'orc'; }
    if (O.gul && aiGulSupport(f)) return 'orc'; // v39 rytíři / magické štíty
    orcAct('roll', nextRoll()); return 'roll'; }
  if (O.ask) { if (O.ask.k === 'vote') { orcVoteCheck(); return O.ask && O.ask.k === 'vote' ? 'orc-wait' : 'orc'; } if (O.ask.k === 'pledge') { orcPledgeCheck(); return O.ask && O.ask.k === 'pledge' ? 'orc-wait' : 'orc'; } if (O.ask.k !== 'contrib' && O.ask.who != null && isAI(P[O.ask.who])) { orcAutoAsk(); return 'orc'; } return 'orc-wait'; }
  if (!spAI) return 'orc-wait'; orcAct('ok'); return 'orc';
}
function orcForce() { // pojistka: dotáhni orčí fázi včetně invaze (AI/zaseknutí)
  for (let k = 0; k < 600 && S.orc; k++) { const O = S.orc;
    if (!O.spin) { orcSpin(); continue; }
    if (O.stage === 'inv') { const I = O.inv;
      if (I.res) { orcOk(); continue; } if (!I.started) { invStart(); continue; }
      if (I.fight && !I.fight.done) { invRoll(nextRoll()); continue; } I.fight = null; invNext(); continue; }
    if (O.ask) { if (O.ask.k === 'contrib') { S.players.forEach((p, i) => { if (O.ask.set[i] == null) O.ask.set[i] = false; }); orcContribCheck(); } else if (O.ask.k === 'pledge') { S.players.forEach((p, i) => { if (O.ask.set[i] == null) O.ask.set[i] = (p.gold || 0) >= 3; }); orcPledgeCheck(); } else if (O.ask.k === 'vote') { O.ask.who.forEach(i => { if (O.ask.votes[i] == null) O.ask.votes[i] = orcAiVote(i, O.ask); }); orcVoteCheck(); } else orcAutoAsk(); continue; }
    orcOk(); }
  if (S.orc) { S.orc = null; advanceTurn(); }
}
function orcVisit(p, locId) { // Dumporek: pomoc ve Větrném Dvoře
  const f = orcFx('dumporek'); if (!f || locId !== VETRNY) return ''; const i = pidx(p); if (f.done.includes(i)) return ''; f.done.push(i);
  const d = 1 + rnd(6), t = d <= 2 ? (p.gold += 2, '+2 🪙') : d <= 4 ? givePotion(p) : giveCompat(p, 4);
  const msg = `🏰 Dumporek: ${p.name} přišel na pomoc do Větrného Dvora – 🎲 ${d}: ${t}.`; addLog(msg, true); return msg;
}
const tlupyVillage = (p, l) => !!orcFx('zbehle_tlupy') && !!l && BY_ID[l.id || l] && BY_ID[l.id || l].type === 'village';
function tlupyHelp(p) { const f = orcFx('zbehle_tlupy'); if (!f.helped.includes(pidx(p))) f.helped.push(pidx(p)); p.karma = (p.karma || 0) + 2;
  return { log: 'v krčmě ošetřil zraněného vesničana místo sebe (Zběhlé tlupy orků, +2 karma)', html: '🔥 Zběhlé tlupy orků: místo odpočinku ošetřuješ zraněného vesničana. Životy si neléčíš, ale <b>+2 karma</b>.' }; }

// ADDITIONS 21: Lesní svody – konec tahu mimo město/vesnici (přístav se počítá jako sídlo): −5 ❤️ (min 1) a náhodně 1 kompatibilní předmět, nebo 4 zlaté (plné sloty → 4 zlaté)
const forestSafe = id => isSettlement(BY_ID[id]) || PORTS.has(id);
function forestNight(p) {
  const f = eventFx('forest_lure'); if (!f || !p || S.over || isJailed(p) || S.bedTurn || forestSafe(p.loc)) return null;
  const i = pidx(p); if (evArr('forest').includes(i)) return null; S.event.forest.push(i);
  const b = p.hp; p.hp = Math.max(1, p.hp - (f.v || 5)); let got = null;
  if (Math.random() < 0.5) { const pool = freeItems(['basic', 'mid']).filter(it => !canWear(p, it) && ((p.equip.length < equipMaxOf(p) && !equipConflict(p, it)) || p.bag.length < BAG_MAX));
    if (pool.length) { const it = pick(pool); giveItem(p, it.id); got = `předmět „${it.name}“`; } }
  if (!got) { p.gold += f.gold || 4; got = `${f.gold || 4} 🪙`; }
  const loc = BY_ID[p.loc] ? BY_ID[p.loc].name : p.loc;
  const msg = `🌲 Lesní svody: ${p.name} končí tah v divočině (${loc}) – ${b} → ${p.hp} ❤️, ale v opuštěném povozu našel ${got}.`;
  addLog(msg, true); setTimeout(() => toast(msg), 30); return msg;
}
function passTurn() {
  closePanel(true);
  if (S.charm) return charmEnd();
  if (S.orc) { renderOrc(); return; } // v29: běží orčí ruleta – tah se posune až po ní
  if (S.wheel) { renderWheel(); return; } // v40: běží kolo osudu
  forestNight(cur());
  collectCoal(cur()); // v16: Chadimpetro – pytel uhlí za každé kolo (na konci jeho tahu)
  courtCheck(cur()); // Čas na dvoření – konec tahu v krčmě?
  if (orcFx('dumporek') && cur().loc === VETRNY) orcVisit(cur(), VETRNY);
  if (S.bedTurn) { const p = cur(), b = p.hp; S.bedTurn = false; p.hp = MAX_HP; addLog(`🛏️ ${p.name} se v krčmě vyspal do růžova – životy ${b} → ${MAX_HP}.`); } // v31 Zalezli do peřin
  if (S.cur === S.players.length - 1 && isFrozen() && S.round >= FZ_FINAL_ROUND && !S.over && !S.orc) { gulFinalStart(); aiKick(); return; } // v38: po 30. kole společný boj s Guldarinem
  if (S.cur === S.players.length - 1 && wheelOn() && S.wheelRound !== S.round && !S.over) { wheelStart(); aiKick(); return; } // v40: konec kola → kolo osudu Ledového krále
  if (S.cur === S.players.length - 1 && orcsOn() && S.orcRound !== S.round && !S.over) { orcStart(); aiKick(); return; } // v29: konec kola → orčí ruleta
  advanceTurn();
}
function bedTurn() { // v31 Zalezli do peřin: tah v posteli = 2 NPC příběhy, pak plné životy
  const p = cur(); evArr('bed').push(S.cur); S.bedTurn = true; S.canUse = false; S.lock = 'bed'; S.steps = MAXST(); S.noMount = true;
  addLog(`🛏️ Zalezli do peřin: ${p.name} zůstává v krčmě v posteli – místo tahu si přečte 2 příběhy (NPC) a na konci tahu se vyspí do plných životů.`, true);
  if (S.npcOn === false || !NPC.length) return passTurn();
  S.npc = { id: drawNpc(), pick: null, res: null }; S.npcMore = 1; addLog(`🃏 ${p.name} potkává NPC: ${NPC_BY_ID[S.npc.id].name}.`);
  renderAll(); save(); if (!isAI(p)) setTimeout(() => { if (S.npc && S.bedTurn) openNpc(); }, 60);
}
function advanceTurn() {
  const _prevP = S && S.players ? S.players[S.cur] : null;
  S.cur++;
  if (S.cur >= S.players.length) { S.cur = 0; const prev = S.event; S.round++; S.players.forEach((q, qi) => { if (q.wolfLoc && (q.wolfRound || 0) < S.round) { const fn = BY_ID[q.wolfLoc] ? BY_ID[q.wolfLoc].name : '?'; q.wolfLoc = null; q.wolfBoss = null; q.wolfFrom = null; q.wolfRound = null; if (window.Juice && Juice._wolfAt) delete Juice._wolfAt[qi]; addLog(`🐺 Věrný vlk se vrátil z lokace ${fn} zpět k ${q.name} (${BY_ID[q.loc] ? BY_ID[q.loc].name : '?'}).`); } }); if (S.claims) { (S.claims || []).filter(c => c.to === S.round - 1).forEach(c => addLog(`🚩 ${S.players[c.by].name}: zabrání území ${BY_ID[c.loc].name} skončilo – lokace se vrací do běžného režimu.`)); S.claims = S.claims.filter(c => S.round <= c.to); } eventRoundEnd(prev); gulRoundEnd(S.round - 1); wheelRoundStart(); bossRoundStart(); drawEvent(); clRoundIncome(); }
  S.steps = 0; S.usedN = 0; S.noMount = false; S.acted = false; S.hitched = false; S.canUse = false; S.lock = 'start'; lastResult = null;
  S.dayStay = false; S.dayLeft = 0; S.dayDone = []; S.bonusUses = 0; S.flown = false; S.fleeAsk = null; S.guardBan = null; S.claimBan = null; S.evq = null; S.npcMore = 0; S.bedTurn = false;
  addLog(`Kolo ${S.round} – na tahu ${cur().name}.`, true);
  if (isJailed(cur()) && !S.over) { addLog(`⛓️ ${cur().name} sedí v žaláři (Zpytování svědomí) – celý tah se přeskakuje.`, true); return passTurn(); }
  if (wheelSkip(cur()) && !S.over) { addLog(`🧊 ${cur().name} je zamrzlý v ledu (Kostka ledu) – celý tah se přeskakuje.`, true); return passTurn(); } // v40
  if (inBed(cur()) && !S.over && !cur().finale && !(evS().bed || []).includes(S.cur)) return bedTurn();
  if (isGrumpy(cur())) addLog(`😤 ${cur().name} je nevrlý (Čas na dvoření) – toto kolo jen 1 pochod a 1 akce lokace.`);
  if (mordTired(cur())) addLog(`🐴💤 ${cur().name} je unavená – toto kolo jen 2 pochody.`);
  mercTurnIncome(cur());
  if (isDayFor(cur())) addLog(`${DAY_NOTE.replace('Olgrich', cur().name + ' (Olgrich)')}.`);
  if (cur().restPending) { cur().restPending = false; S.noMount = true; S.steps = 1; restHeal(cur()); }
  if (cur().claimSlow === S.round) { S.noMount = true; S.steps = Math.max(S.steps, MAXST() - 1); addLog(`🚩 ${cur().name} se vzpamatovává z vystěhování ze zabraného území – toto kolo jen 1 pochod.`); }
  startTurnStatus(cur());
  if (cur().finale && !S.over) { S.finalePending = true; addLog(`🏁 ${cur().name} začíná svůj poslední tah – Finální výzva!`, true); setTimeout(openFinale, 250); }
  renderAll(); save();
  toast(isDayFor(cur()) ? `Na tahu: ${cur().name} · ${DAY_NOTE}` : `Na tahu: ${isAI(cur()) ? '🤖 ' : ''}${cur().name}`);
  setTimeout(centerOnActive, 80);
  if (S && S.online && (!isGuest() || netAsyncLocal()) && (!isAI(cur()) || S.over)) {
    netTurnHandoff(_prevP, 'turn');
    if (netAsyncLocal()) netSync();
  }
  aiKick();
}
// ---------- v38 ZMRZLEJ KRAJ, ZMRZLEJ MRAV! – kooperativní herní mód (Kája pt1277u) ----------
// S.mode = 'classic' | 'frozen' (starší uložení = classic). Stav módu: S.fz = { side, roll, gul, trail, gulMoves, finalDone }.
// Pravidla: 3 pochody za kolo; pochod (i Zůstat) mimo město/vesnici = −1 ❤️ mrazem (v sídle se hrdinové ohřejí u krbu);
// Ohniště (akce na přírodních lokacích) +4 ❤️; lodě jen v lichých kolech (led praská); žádní orkové; žádné obchodování – jen Darovat;
// v39: Grumpstone body podle stupně bosse a levelu (fzBossGb) (ve finále oslabí Guldarinovy štíty); Ledový Goblin Guldarin se objeví na konci 1. kola,
// každé kolo se náhodně přesune, kde zastaví, tam zamrzne (+ jeho předchozí zastávka); kdo stojí na jeho lokaci nebo vedle, ztrácí ❤️ navíc.
// Po 30. kole společný boj všech hrdinů s Guldarinem (35 ❤️ a 39 🛡️ × počet hráčů) – vyhrají všichni, nebo prohrají všichni.
const FZ_STEPS = 3, FZ_FIRE_HP = 4, FZ_GB_CUT = 2, FZ_SPAWN_ROUND = 1; let FZ_FINAL_ROUND = 30;
const GUL = { id: 'guldarin', name: 'Ledový Goblin Guldarin', tier: 4, hp: 49, sh: 57, deff: [4, 4, 5], atk: [9, 10, 11],
  img: 'assets/bosses/guldarin.webp', token: 'assets/bosses/guldarin_t.webp' };
const GMODES = {
  classic: { n: 'Classic game', img: 'assets/menu/mode_classic.webp', d: 'Původní hra: soupeření o Grumpstone body, orkové, obchod, finální výzva.' },
  frozen: { n: 'Zmrzlej kraj, zmrzlej mrav!', img: 'assets/menu/mode_frozen.webp', d: 'Kooperace: mráz, ohniště, Ledový Goblin Guldarin a po 30 kolech společný boj. Vyhrají všichni, nebo nikdo.' },
  cloud: { n: 'Oblačné město (Kor\'Merinlas)', img: 'assets/menu/mode_cloud.webp', d: 'Klasický Grumpstone na mapě létajících ostrovů: Konkláve s oblačníky, strážní věže a kolonizace – vyhrává tým, který první ovládá 8 území. Létající mounti (4 pochody), Lázně a NPC karty oblačníků. Bez lodí, orků, karet událostí a bossů.' } };
function isFrozen() { return !!(S && S.mode === 'frozen'); }
const fzShipsOn = r => !isFrozen() || ((r == null ? S.round : r) % 2 === 1); // lodě plují v lichých kolech (1, 3, 5…)
const fzNextShip = () => S.round % 2 === 1 ? S.round : S.round + 1;
const gulLoc = () => (isFrozen() && S.fz && S.fz.gul && BY_ID[S.fz.gul]) ? S.fz.gul : null;
const gulNear = id => { const g = gulLoc(); return !!g && (id === g || !!(ADJ[g] && ADJ[g].has(id))); };
const fzFrozenAt = id => isFrozen() && !!S.fz && (S.fz.trail || []).includes(id);
const fzWarm = loc => !!loc && isSettlement(loc) && !fzFrozenAt(loc.id);
const fzRoundsLeft = () => Math.max(0, FZ_FINAL_ROUND - S.round);
const fzTeamGb = () => S.players.reduce((a, p) => a + (p.gp || 0), 0);
// mráz po pochodu (moveTo, stay; ne teleport): mimo sídlo −1 ❤️, u Guldarina (jeho lokace / sousední) −1 ❤️ navíc; nikdy pod 1 ❤️
function fzCold(p) {
  if (!isFrozen() || !p || S.over) return '';
  const loc = BY_ID[p.loc], cold = fzWarm(loc) ? 0 : (eventFx('gul_wind') || wheelCold()) && !isSettlement(loc) ? 2 : 1, gul = gulNear(p.loc) ? 1 : 0; if (!cold && !gul) return '';
  const b = p.hp; p.hp = Math.max(1, p.hp - cold - gul);
  const why = [cold ? (fzFrozenAt(loc.id) ? 'zamrzlá lokace – krb nehřeje' : cold === 2 ? (eventFx('gul_wind') ? 'ledový vítr v divočině (−2)' : 'krutý mráz z kola osudu (−2)') : 'mráz v divočině') : '', gul ? 'ledový dech Guldarina' : ''].filter(Boolean).join(' + ');
  addLog(`❄️ ${p.name} (${loc.name}): ${why} – životy ${b} → ${p.hp}.`);
  return `❄️ <b>Mráz</b>: ${why} – ❤️ ${b} → <b>${p.hp}</b>.`;
}
// konec kola: Guldarin se objeví (po 1. kole) / náhodně přesune; kde zastaví, zamrzne; kdo je u něj, dostane ledový dech (−1 ❤️)
function gulRoundEnd(prev) {
  if (!isFrozen() || S.over) return;
  fzBuffEnd(prev); // v39
  S.fz = S.fz || {}; const F = S.fz, land = PLACES.filter(x => x.type !== 'water');
  if (!F.gul) { if (prev < FZ_SPAWN_ROUND) return;
    const far = land.filter(x => !S.players.some(q => q.loc === x.id || (ADJ[x.id] && ADJ[x.id].has(q.loc))));
    F.gul = pick(far.length ? far : land).id; F.trail = [F.gul]; F.gulMoves = 0;
    addLog(`🧊 Na konci ${prev}. kola se z ledových hor vyřítil ${GUL.name} na křišťálovém voze! Stojí v lokaci ${BY_ID[F.gul].name} – ta zamrzla.`, true);
  } else {
    let at = F.gul; const n = 1 + rnd(2);
    for (let k = 0; k < n; k++) { const nb = [...(LADJ[at] || ADJ[at] || [])].filter(id => BY_ID[id] && BY_ID[id].type !== 'water'); if (nb.length) at = pick(nb); }
    const old = F.gul; F.gul = at; F.trail = [at, old].filter((v, i, a) => a.indexOf(v) === i); F.gulMoves = (F.gulMoves || 0) + 1;
    addLog(`🧊 ${GUL.name} se přehnal ${old === at ? 'po okolí a vrátil se do' : 'z ' + BY_ID[old].name + ' do'} lokace ${BY_ID[at].name} – zamrzlé lokace: ${F.trail.map(id => BY_ID[id].name).join(', ')}.`, true);
  }
  S.players.forEach(q => { if (!gulNear(q.loc)) return; const b = q.hp; q.hp = Math.max(1, q.hp - 1); if (b !== q.hp) addLog(`❄️ Ledový dech: ${q.name} stojí u Guldarina (${BY_ID[q.loc].name}) – ❤️ ${b} → ${q.hp}.`); });
}
// ---- v40 strana pro všechny: HLASOVÁNÍ lidských hráčů (Kája pt1286u) – nahrazuje hod kostkou o stranu ----
// setup.froll = { votes: {seat: side}, side, by: 'vote'|'tie'|'ai'|'legacy', tie: null | { top: [...], d, side, n } }
// Hlasují jen lidé (počítač ne). Většina vyhrává; při shodě hodí kostkou jen hostitel (kdo hru založil): 1–2 Neutrální, 3–4 Kladní, 5–6 Záporní.
// Pak se všem otevřou jen hrdinové zvolené strany; každý člověk si hrdinu vybere sám (kdo dřív klikne, ten ho má), počítač dostane náhodného ze strany.
const FZ_TIE_FACE = ['neutral', 'neutral', 'good', 'good', 'evil', 'evil'];
const SIDE_VOTE_N = { neutral: 'Neutrální', good: 'Kladní', evil: 'Záporní' };
const fzVoters = () => setup.players.map((p, i) => p.ai ? -1 : i).filter(i => i >= 0);
const fzSideOk = s => HEROES.filter(h => h.side === s).length >= setup.players.length;
function fzVoteState() { if (!setup.froll || typeof setup.froll !== 'object') setup.froll = { votes: {}, side: null, tie: null, by: null }; if (!setup.froll.votes) setup.froll.votes = {}; return setup.froll; }
function fzTally(st) { const V = fzVoters(), c = {}; V.forEach(i => { const s = st.votes[i]; if (s) c[s] = (c[s] || 0) + 1; });
  const hi = Math.max(0, ...Object.values(c)); return { c, V, done: V.length > 0 && V.every(i => !!st.votes[i]), top: SIDE_ORDER.filter(s => c[s] === hi && hi > 0) }; }
function fzDecide(st, side, by) { st.side = side; st.by = by;
  setup.players.forEach((pl, i) => { if (pl.ai) { pl.hero = null; aiRandomize(pl, i); } else if (pl.hero && (!heroById(pl.hero) || heroById(pl.hero).side !== side)) pl.hero = null; }); }
function fzVoteCheck() { const st = fzVoteState(); if (st.side) return st; const V = fzVoters();
  if (!V.length) { fzDecide(st, fzAiSide(), 'ai'); return st; } // jen počítače (simulace) – strana náhodně
  const t = fzTally(st); if (!t.done) { st.tie = null; return st; }
  if (t.top.length === 1) { st.tie = null; fzDecide(st, t.top[0], 'vote'); } else if (!st.tie) st.tie = { top: t.top, d: null, side: null, n: 0 };
  return st; }
function fzVote(seat, side) { const st = fzVoteState(), pl = setup.players[seat];
  if (st.side || !pl || pl.ai || !SIDE_ORDER.includes(side) || !fzSideOk(side)) return false;
  st.votes[seat] = side; st.tie = null; fzVoteCheck(); return true; }
function fzTieRoll(force) { const st = fzVoteState(); if (st.side || !st.tie) return null;
  let d = force || 1 + rnd(6), side = FZ_TIE_FACE[d - 1];
  for (let g = 0; g < 30 && !fzSideOk(side); g++) { d = 1 + rnd(6); side = FZ_TIE_FACE[d - 1]; }
  st.tie = Object.assign({}, st.tie, { d, side, n: (st.tie.n || 0) + 1 }); fzDecide(st, side, 'tie'); return st; }
function fzVoteReset() { setup.froll = { votes: {}, side: null, tie: null, by: null }; setup.players.forEach(pl => { pl.hero = null; }); }
function fzAiSide() { const ok = SIDE_ORDER.filter(fzSideOk); return pick(ok.length ? ok : SIDE_ORDER); }
// zpětná kompatibilita (testy, simulace): strana se rozhodne hned a i lidé dostanou hrdinu ze strany automaticky
function fzFillHumans(side) { const used = new Set(setup.players.map(p => p.hero).filter(Boolean));
  setup.players.forEach(pl => { if (pl.hero && heroById(pl.hero) && heroById(pl.hero).side === side) return; const h = HEROES.find(x => x.side === side && !used.has(x.id)); if (h) { pl.hero = h.id; used.add(h.id); } }); }
function fzRollSides() { const st = { votes: {}, side: null, tie: null, by: null }; setup.froll = st; fzDecide(st, fzAiSide(), 'legacy'); fzFillHumans(st.side); return st; }
function fzSideSet(st, side) { if (!st || !SIDE_ORDER.includes(side)) return; fzDecide(st, side, st.by || 'legacy'); fzFillHumans(side); }
const colorImg = id => { const c = (COLORS.find(x => x.id === id) || COLORS[0]).c; // v40: místo hrdiny barva hráče (zatím bez hrdiny)
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="g" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="#111"/></radialGradient></defs><rect width="100" height="100" fill="url(#g)"/><circle cx="50" cy="38" r="17" fill="#000" fill-opacity=".38"/><path d="M18 96c3-24 16-36 32-36s29 12 32 36z" fill="#000" fill-opacity=".38"/><text x="50" y="47" font-size="22" text-anchor="middle" fill="#fff" fill-opacity=".9" font-family="serif" font-weight="bold">?</text></svg>`); };
const setupImg = pl => pl.hero && heroById(pl.hero) ? ASSETS[heroById(pl.hero).img] : colorImg(pl.color);
let fzTieAnimN = 0;
function fzSetupPanel(box) { // v74: Dočasná aliance – dobří, zlí i neutrálové mohou hrát pospolu
  box.appendChild(el('div', 'fz-head', '❄️ Zmrzlej kraj, zmrzlej mrav! – Dočasná aliance'));
  box.appendChild(el('div', 'fz-note', '🤝 Kooperace: dobří, zlí i neutrálové mohou hrát společně – nikdo z nich nechce nechat zemi zmrznout! Vyhráváte nebo prohráváte dohromady proti Guldarinovi. Vyberte si libovolné hrdiny ze všech stran.'));
}
function fzSetupWhy() { if (!setup || setup.gmode !== 'frozen') return null;
  const none = setup.players.find(pl => !pl.hero || !heroById(pl.hero)); if (none) return `❄️ ${none.name || 'Hráč'} si ještě nevybral(a) hrdinu.`;
  const ids = setup.players.map(p => p.hero); if (new Set(ids).size !== ids.length) return '❄️ Dva hráči mají stejného hrdinu.';
  return null; }
const fzSideLock = () => null;
// ---- Darovat (místo obchodu): předmět nebo zlaťáky hráči na stejné lokaci, zdarma během vlastního tahu ----
function giveWhy(me, q) {
  if (!isFrozen()) return 'Darovat se dá jen v módu Zmrzlej kraj.';
  if (!q || q === me) return 'Vyber jiného hrdinu.';
  if (S.npc || S.pending || S.combat || S.orc) return 'Darovat můžeš během svého tahu, ne uprostřed hodu, souboje nebo NPC karty.';
  if (q.loc !== me.loc) return `${q.name} stojí jinde (${BY_ID[q.loc].name}) – darovat jde jen hrdinovi na stejné lokaci.`;
  return null;
}
function giveGift(qi, kind, val) {
  if (typeof qi !== 'number' || !S.players[qi]) return;
  const me = cur(), q = S.players[qi], why = giveWhy(me, q); if (why) { toast(why); return; }
  let txt;
  if (kind === 'gold') { const n = Math.max(0, Math.min(me.gold, Math.floor(+val || 0))); if (!n) { toast('Nemáš co darovat.'); return; } me.gold -= n; q.gold += n; txt = `${n} 🪙`; }
  else if (kind === 'item') { const it = ITEM_BY_ID[val]; if (!it || !ownedBy(me).includes(val)) { toast('Ten předmět nemáš.'); return; } if (!hasRoom(q, val)) { toast(`${q.name} nemá místo (${invCapTxt()}).`); return; }
    removeItem(me, val); giveItem(q, val); txt = `„${it.name}“`; }
  else return;
  addLog(`🎁 ${me.name} daroval hráči ${q.name} ${txt}.`);
  S.gifts = (S.gifts || 0) + 1; renderAll(); save(); if (!$('trade').classList.contains('hidden')) renderGive(); toast(`🎁 Darováno: ${txt} → ${q.name}`);
}
let GV = null;
function openGive() { if (S.npc || S.pending || S.combat || S.orc) { toast('Darovat můžeš během svého tahu, ne uprostřed hodu, souboje nebo NPC karty.'); return; } GV = { q: null }; renderGive(); $('trade').classList.remove('hidden'); }
function renderGive() {
  const me = cur(), box = $('trade-body'); box.innerHTML = ''; GV = GV || { q: null };
  box.appendChild(el('h3', '', '🎁 Darovat'));
  box.appendChild(el('p', 'tr-note', `Ve Zmrzlém kraji se neobchoduje – spoluhráčům se pomáhá. <b>${me.name}</b> může během svého tahu zdarma darovat zlaťáky nebo předmět hrdinovi, který stojí <b>na stejné lokaci</b>.`));
  const pl = el('div', 'tr-partners');
  S.players.forEach((q, i) => { if (q === me) return; const bl = giveWhy(me, q);
    const b = el('button', 'tr-partner' + (GV.q === i ? ' on' : '') + (bl ? ' blocked' : ''), `<b>${q.name}</b> · ${heroById(q.hero).name} <small>(❤️ ${q.hp} · 🪙 ${q.gold})</small>${bl ? `<div class="tr-why">🚫 ${bl}</div>` : ''}`);
    b.dataset.p = i; b.disabled = !!bl; b.onclick = () => { GV.q = i; renderGive(); }; pl.appendChild(b); });
  box.appendChild(el('div', 'tr-lbl', '1. Komu?')); box.appendChild(pl);
  if (GV.q == null || giveWhy(me, S.players[GV.q])) return;
  const q = S.players[GV.q];
  box.appendChild(el('div', 'tr-lbl', `2. Zlaťáky (máš ${me.gold} 🪙)`));
  const gr = el('div', 'seg'); [1, 2, 5].concat(me.gold > 5 ? [me.gold] : []).forEach(n => { const b = el('button', '', n === me.gold && n > 5 ? `vše (${n})` : `${n} 🪙`); b.className = 'give-gold'; b.dataset.g = n; b.disabled = me.gold < n; b.onclick = () => giveGift(GV.q, 'gold', n); gr.appendChild(b); }); box.appendChild(gr);
  box.appendChild(el('div', 'tr-lbl', '3. Nebo předmět'));
  const il = el('div', 'tr-items'), own = ownedBy(me);
  if (!own.length) il.appendChild(el('span', 'inv-empty', 'Nemáš žádné předměty.'));
  own.forEach(id => { const it = ITEM_BY_ID[id], room = hasRoom(q, id), fit = !canWear(q, it); const b = el('button', `ichip t-${it.tier}`, `${it.name}${fit ? ' ✔' : ''}${room ? '' : ' 🚫'}`); b.dataset.item = id; b.title = room ? (fit ? `${q.name} ho může nosit` : `${q.name} ho nenasadí (jen do brašny)`) : `${q.name} nemá místo`; b.disabled = !room; b.onclick = () => giveGift(GV.q, 'item', id); il.appendChild(b); });
  box.appendChild(il);
}
// AI: daruje spoluhráči na stejné lokaci předmět, který samo nenosí a on ano; chudému spoluhráči pár zlaťáků
function aiGive(p) {
  if (!isFrozen() || S.npc || S.pending || S.combat || S.orc) return false;
  const mates = S.players.filter(q => q !== p && q.loc === p.loc); if (!mates.length) return false;
  for (const id of p.bag.slice()) { const it = ITEM_BY_ID[id]; if (!canWear(p, it)) continue; const q = mates.find(m => !canWear(m, it) && !equipConflict(m, it) && hasRoom(m, id)); if (q) { aiLog(`${p.name} daruje „${it.name}“ hráči ${q.name}.`); giveGift(S.players.indexOf(q), 'item', id); return true; } }
  const poor = mates.filter(q => q.gold <= 1).sort((a, b) => a.gold - b.gold)[0]; if (poor && p.gold >= 8) { aiLog(`${p.name} daruje 3 🪙 hráči ${poor.name}.`); giveGift(S.players.indexOf(poor), 'gold', 3); return true; }
  return false;
}
// ---- finální boj: všichni hrdinové proti Guldarinovi (sdílená mechanika orčí invaze) ----
function gulFinalStart() {
  const n = S.players.length, gb = fzTeamGb(), sc = fzScale(n), sh0 = Math.round(GUL.sh * sc), ice = (S.fz.iceKills || 0) * ICE_CUT, wcut = wheelCut(), cut = Math.min(sh0, gb * FZ_GB_CUT + ice + wcut), sh = sh0 - cut, hp = Math.round(GUL.hp * sc);
  const mil = milLocs(), milP = S.players.map((p, i) => isChaFz(p) && mil.includes(p.loc) ? i : -1).filter(i => i >= 0);
  S.players.forEach(p => { p.hp = MAX_HP; p.restPending = false; });
  S.orc = { round: S.round, by: Math.max(0, S.players.findIndex(q => !isAI(q))), stage: 'inv', spin: { n: -1, idx: 0, v: 0 }, card: null, ask: null, res: '', gul: true,
    inv: { t: 4, n, avgL: 0, one: { sh: GUL.sh, hp: GUL.hp, deff: GUL.deff, atk: GUL.atk }, maxSh: sh, maxHp: hp, sh, hp, deff: GUL.deff.slice(), atk: GUL.atk.slice(), sh0, gb, ice,
      started: false, k: -1, pass: 0, used: {}, out: {}, dmg: {}, fight: null, res: null, cut, wcut, gul: true, mil, milP, kn: {}, sd: {}, shield: {}, max: FZ_FIN_MAX } };
  addLog(`🧊⚔️ Po ${S.round}. kole přichází poslední bitva! Všichni hrdinové (plně ohřátí a vyléčení) se spojují proti ${GUL.name}ovi: 🛡️ ${sh} štítů${cut ? ` (${sh0} − ${cut}: ${gb} GB týmu × ${FZ_GB_CUT}${ice ? ` + ${S.fz.iceKills} ledových bossů × ${ICE_CUT}` : ''}${wcut ? ` + ${wcut} z kola osudu` : ''})` : ''}, ❤️ ${hp} životů. Domobrana: ${mil.map(id => BY_ID[id].name).join(', ') || '–'}${milP.length ? ` (${milP.map(i => S.players[i].name).join(', ')} útočí Charismou)` : ''}.`, true);
  save(); renderAll();
}
function gulFinish(win) {
  const I = S.orc.inv, P = S.players; I.fight = null; I.started = true; I.win = win;
  I.res = win ? P.map(p => `🏆 ${p.name}: zachránce Zmrzlého kraje (zranění ${I.dmg[P.indexOf(p)] || 0})`) : P.map(p => `☠️ ${p.name}: zmrzl na kost (zranění ${I.dmg[P.indexOf(p)] || 0})`);
  S.fzEnd = { sh: I.sh, hp: I.hp, dmg: Object.assign({}, I.dmg), win };
  addLog(win ? `🏆 ${GUL.name} padl! Led taje a všichni hrdinové vyhrávají společně.` : `☠️ ${GUL.name} přežil (zbývá 🛡️ ${I.sh}, ❤️ ${I.hp}) – Zmrzlý kraj zůstává v ledu. Všichni prohráli.`, true);
}
const fzIceWhy = p => p && fzIsleSail(p) ? `🧊 Zamrzlé kolo: z ostrova můžeš plout jen na jiný ostrov (loď za ${FZ_ISLE_PRICE} 🪙) – pevnina je zamrzlá do kola ${fzNextShip()}.` : `🧊 Led praská – toto kolo lodě z pevniny nevyplouvají a na ostrovy se nedostaneš. Lodě poplují v kole ${fzNextShip()}.`;
const FZ_ISLE_PRICE = 1; // v40
const fzIsleSail = p => !!p && isFrozen() && !fzShipsOn() && OFFSHORE.has(p.loc) && !isMole(p); // v40: v zamrzlém (sudém) kole pluje z ostrova jen na ostrovy
const FZ_OFF = new Set(['zabrat', 'pomluvy', 'uhranuti']); // soupeřivé akce v kooperaci nedávají smysl
const armyN = I => I && I.gul ? GUL.name + 'ovi' : 'orčí armádě';
function fzPen(p, id) { if (!isFrozen()) return 0; if (fzMilGoal(p) && milLocs().includes(id)) return 0; return (gulNear(id) ? 4 : 0) + (fzFrozenAt(id) ? 1 : 0) + (!fzWarm(BY_ID[id]) && p.hp <= 3 ? 1.2 : 0); }
function fzBanner(loc) {
  if (!isFrozen()) return [];
  const b = [];
  if (fzFrozenAt(loc.id)) b.push(`🧊 <b>Zamrzlá lokace</b> – ${gulLoc() === loc.id ? 'stojí tu' : 'prohnal se tudy'} Guldarin: žádné akce lokace a krb nehřeje (pochod sem −1 ❤️).`);
  else if (isSettlement(loc)) b.push('🔥 <b>Krb</b> – tady se ohřeješ: pochod sem tě mrazem nestojí ❤️.');
  else b.push(`❄️ <b>Divočina</b> – každý pochod sem (i Zůstat) −1 ❤️ mrazem.${loc.type !== 'water' ? ' 🔥 Ohniště tu vyléčí +4 ❤️ (akce lokace).' : ''}`);
  { const wb = wheelBadge(); if (wb) b.push(wb); } // v40 kolo osudu
  if (guildKnight(loc.id)) b.push(`🛡️ <b>Cech bratrstva dobrodruhů</b> – čeká tu ${KNIGHT_BY_ID[guildKnight(loc.id)].name} (${KNIGHT_BY_ID[guildKnight(loc.id)].txt}); charismatičtí diplomaté ho mohou za ${GUILD_COST} 🪙 přemlouvat.`);
  else if (guildCity(loc.id)) b.push('🛡️ Cech bratrstva dobrodruhů – rytíř už odešel s jiným hrdinou.');
  if (S.round >= FZ_FINAL_ROUND - 2 && milLocs().includes(loc.id)) b.push(`🏰 <b>Domobrana pro finále</b> – charismatický hrdina, který tu skončí ${FZ_FINAL_ROUND}. kolo, bojuje s Guldarinem Charismou.`);
  if (gulNear(loc.id)) b.push('🥶 <b>Guldarin je blízko</b> – na jeho lokaci a vedle ní −1 ❤️ navíc za každý pochod.');
  return b;
}
function gulArmyHTML(I) {
  const pct = (a, b) => b ? Math.max(0, a) / b * 100 : 0;
  return `<div class="inv-card gul-card"><img src="${GUL.img}" alt="${GUL.name}"><div class="inv-badges"><span class="ib sh" title="Štíty">🛡️ ${I.maxSh}</span><span class="ib hp" title="Životy">❤️ ${I.maxHp}</span><span class="ib sw" title="Útok po kolech">⚔️ ${I.atk.join('/')}</span></div>
    <div class="inv-cap">🧊 ${GUL.name} · ${TIER_NAME[4] || '4. stupeň'} × ${I.n} ${I.n === 1 ? 'hráč' : I.n >= 5 ? 'hráčů' : 'hráči'}</div></div>
    <div class="cb-bars"><div class="cb-bar sh" data-juice="inv-sh" data-v="${I.sh}" data-max="${I.maxSh}"><i style="width:${pct(I.sh, I.maxSh)}%"></i><span>🛡️ Štíty ${I.sh}/${I.maxSh}</span></div><div class="cb-bar hp" data-juice="inv-hp" data-v="${I.hp}" data-max="${I.maxHp}"><i style="width:${pct(I.hp, I.maxHp)}%"></i><span>❤️ Životy ${I.hp}/${I.maxHp}</span></div></div>
    <div class="cb-stats inv-stats">Obrana po kolech <b>${I.deff.join(' / ')}</b> · Útok <b>${I.atk.join(' / ')}</b> + 🎲<br><small>1 hráč: 🛡️ ${GUL.sh} · ❤️ ${GUL.hp} → × ${String(+fzScale(I.n).toFixed(2)).replace('.', ',')} (${I.n} ${I.n === 1 ? 'hráč' : I.n >= 5 ? 'hráčů' : 'hráči'})${I.cut ? ` · 🔷 ${I.gb} GB týmu${I.ice ? ` + 🧊 ${I.ice / ICE_CUT} ledoví bossové` : ''} = −${I.cut} štítů` : ''}${FZ_DEF_CAP != null ? ` · 🥶 Obrana max. ${FZ_DEF_CAP}` : ''}</small></div>`;
}
const GUL_RULES = () => `<div class="inv-rules">⚔️ Bojují <b>všichni hrdinové</b>: v každém kole finále má každý <b>jeden útok</b> (1 bojová karta + kostka) a Guldarin mu jednou odpoví; zranění se sčítá do společných štítů a životů. Max. ${FZ_FIN_MAX} kol.<br>💬 <b>Charismatičtí</b> (diplomati, Olgrich) útočí Charismou, jen když skončili ${FZ_FINAL_ROUND}. kolo v sídle nejblíž Guldarinovi (domobrana); jinak diplomat Bojem a Olgrich Inteligencí.<br>🛡️ Charismatický hrdina s rytíři: za 1 GB je povolá (+${FZ_KNIGHT_HELP} útok za útočného, +${FZ_KNIGHT_HELP} obrana za obranného rytíře).<br>🔮 Mágové, Olgrich a Anchelus: za 1 GB nabijí ochranný štít (pohltí ${FZ_SHIELD_ABS} zranění) sobě nebo spojenci.<br>🔷 GB týmu (za bosse 3. stupně) ubraly na začátku ${FZ_GB_CUT} štíty za bod, každý poražený ledový boss ${ICE_CUT} štíty. 🚫 Žádné lektvary.${FZ_DEF_CAP != null ? `<br>🥶 <b>Mrazivý dech</b>: Obrana hrdiny se proti Guldarinovi počítá nejvýš ${FZ_DEF_CAP} (rytíři a magické štíty pomáhají navíc).` : ''}<br>🏆 Padne-li Guldarin, <b>vyhrávají všichni</b>. Přežije-li, <b>prohrávají všichni</b>.</div>`;
function gulIntroHTML(O, wait) { const I = O.inv, by = S.players[O.by];
  return `<div class="orc-intro inv-intro">🧊 <b>Poslední bitva!</b> Uplynulo ${O.round} kol a ${GUL.name} se řítí na křišťálovém voze. Všichni hrdinové jsou ohřátí, vyléčení a bojují spolu.</div>${invTeamHTML(I)}${GUL_RULES()}
    ${orcCan('fight') ? '<button class="btn btn-gold" id="orc-fight">⚔️ Do boje proti Guldarinovi!</button>' : wait(by.name)}`; }
function gulResHTML(O, wait) { const I = O.inv, by = S.players[O.by];
  return `<div class="orc-res inv-result ${I.win ? 'win' : 'loss'}"><div class="inv-head">${I.win ? '🏆 <b class="ok">GULDARIN PADL! Vyhráli jste všichni.</b>' : '☠️ <b class="bad">Guldarin zvítězil… prohráli jste všichni.</b>'}</div>
    <div class="orc-lines">${I.res.join('<br>')}</div></div>${invTeamHTML(I)}
    ${orcCan('ok') ? '<button class="btn btn-gold" id="orc-ok">✔ Konec hry</button>' : wait(by.name)}`; }
function showCoopEnd() {
  let v = $('victory'); if (v) v.remove();
  v = el('div', ''); v.id = 'victory'; const O = S.over, I = S.fzEnd || {};
  v.innerHTML = `<div class="vic-bg" style="background-image:url('${GUL.img}')"></div><div class="vic-box fz-vic ${O.win ? 'win' : 'loss'}">
    <div class="vic-h">${O.win ? 'SPOLEČNÉ VÍTĚZSTVÍ' : 'SPOLEČNÁ PORÁŽKA'}</div><img class="vic-por vic-gul" src="${GUL.token}" alt="${GUL.name}">
    <div class="vic-name">${O.win ? 'Guldarin padl – led taje!' : 'Guldarin přežil – kraj zůstává v ledu'}</div><div class="vic-hero">❄️ Zmrzlej kraj, zmrzlej mrav! · kooperace</div>
    <div class="vic-round">Kolo ${O.round}${I.sh != null ? ` · Guldarinovi zbylo 🛡️ ${I.sh} / ❤️ ${I.hp}` : ''}</div>
    <table class="vic-tab"><tr><th>Hráč</th><th>Hrdina</th><th>⚔️ Zranění</th><th>🔷 GB</th><th>⭐</th></tr>${S.players.map((q, i) => `<tr class="${O.win ? 'win' : ''}"><td>${q.name}</td><td>${heroById(q.hero).name}</td><td>${(I.dmg || {})[i] || 0}</td><td>${q.gp || 0}</td><td>${q.level}</td></tr>`).join('')}</table>
    <button class="btn btn-gold" id="vic-new">Nová hra</button></div>`;
  document.body.appendChild(v);
  $('vic-new').onclick = () => { const wasGuest = NET.role === 'guest'; netLeave(); aiGen++; clearTimeout(aiTimer); document.body.classList.remove('ai-turn', 'frozen-mode'); if ($('ai-bar')) $('ai-bar').classList.add('hidden'); v.remove(); $('combat').classList.add('hidden'); closePanel(true); try { if (!wasGuest) localStorage.removeItem('grumpstone_save'); } catch (e) {} initSetup(); show('screen-setup'); };
}
function openFzRules() { openModeRules('frozen'); }
function fzMapMarks(pw) { // Guldarin + zamrzlé lokace na mapě
  fzGuildMarks(pw); wheelMarks(pw);
  const g = gulLoc(); if (!g) return;
  (S.fz.trail || []).forEach(id => { const q = BY_ID[id]; if (!q) return; const r = el('div', 'fz-ice' + (id === g ? ' gul' : ''), '❄️'); r.dataset.ice = id;
    r.style.left = (q.x / MAP_W * 100) + '%'; r.style.top = (q.y / MAP_H * 100) + '%'; r.title = `🧊 Zamrzlá lokace ${q.name} – žádné akce, krb nehřeje`; pw.appendChild(r); });
  [...(ADJ[g] || [])].forEach(id => { const q = BY_ID[id]; if (!q) return; const r = el('div', 'fz-near'); r.dataset.near = id; r.style.left = (q.x / MAP_W * 100) + '%'; r.style.top = (q.y / MAP_H * 100) + '%'; r.title = '🥶 Vedle Guldarina: −1 ❤️ navíc'; pw.appendChild(r); });
  const pl = BY_ID[g], d = el('div', 'gul-tok'); d.dataset.gul = g; d.style.backgroundImage = `url(${GUL.token})`;
  d.style.left = ((pl.x + 34) / MAP_W * 100) + '%'; d.style.top = ((pl.y - 38) / MAP_H * 100) + '%';
  d.title = `🧊 ${GUL.name} (${pl.name}) – nedá se napadnout; finální boj po ${FZ_FINAL_ROUND}. kole`; d.onclick = e => { e.stopPropagation(); openPanel(g); }; pw.appendChild(d);
}

// ===================== v39 Zmrzlej kraj II: rytíři, Guldarinovy karty, ledoví bossové, nové finále =====================
const FZ_USES = 3, GUILD_N = 6, GUILD_COST = 5, KNIGHT_MAX = 2, ICE_CUT = 2;
let FZ_SHIELD_ABS = 3, FZ_KNIGHT_HELP = 3, FZ_FIN_MAX = 12, FZ_SCALE = 0.8, FZ_DEF_CAP = 7;
const FZ_CHA = new Set(['diplomat', 'vampire']), FZ_INT = new Set(['mage', 'vampire', 'demigod']);
const isChaFz = p => !!p && FZ_CHA.has(roleOf(p));
const isIntFz = p => !!p && FZ_INT.has(roleOf(p));
let FZ_SCALE_T = { 1: 1, 2: 1.95, 3: 2.9, 4: 3.9 }; // v39: násobek síly Guldarina podle počtu hráčů (tabulka, sublineární); null = 1 + FZ_SCALE·(n−1)
const fzScale = n => { const T = FZ_SCALE_T; if (!T) return 1 + FZ_SCALE * (n - 1); if (T[n] != null) return T[n]; const k = Math.max(...Object.keys(T).map(Number)); return T[k] + (T[k] - (T[k - 1] || 1)) * (n - k); };
const KNIGHTS = [
  { id: 'kn_ruze', name: 'Rytíř Černé růže', txt: 'Boj +2', bonus: { boj: 2 }, help: 'att', img: 'assets/knights/ruze.webp', image: 'assets/knights/ruze_o.webp', token: 'assets/knights/ruze_t.webp' },
  { id: 'kn_slunce', name: 'Rytíř Zlatého slunce', txt: 'Obrana +2', bonus: { obr: 2 }, help: 'def', img: 'assets/knights/slunce.webp', image: 'assets/knights/slunce_o.webp', token: 'assets/knights/slunce_t.webp' },
  { id: 'kn_mrak', name: 'Rytíř Bouřkového mraku', txt: '+2 🪙 v každém městě', bonus: {}, help: 'att', mrak: true, img: 'assets/knights/mrak.webp', image: 'assets/knights/mrak_o.webp', token: 'assets/knights/mrak_t.webp' },
  { id: 'kn_drozd', name: 'Rytíř Drozd', txt: '+2 k hodům kostkou', bonus: {}, help: 'att', dice: 2, img: 'assets/knights/drozd.webp', image: 'assets/knights/drozd_o.webp', token: 'assets/knights/drozd_t.webp' },
  { id: 'kn_lilie', name: 'Rytíř Liliové elegance', txt: 'Boj +2', bonus: { boj: 2 }, help: 'att', img: 'assets/knights/lilie.webp', image: 'assets/knights/lilie_o.webp', token: 'assets/knights/lilie_t.webp' },
  { id: 'kn_hradba', name: 'Rytíř Pevné hradby', txt: 'Obrana +2', bonus: { obr: 2 }, help: 'def', img: 'assets/knights/hradba.webp', image: 'assets/knights/hradba_o.webp', token: 'assets/knights/hradba_t.webp' }];
const KNIGHT_BY_ID = Object.fromEntries(KNIGHTS.map(k => [k.id, k]));
const KNIGHT_STATS = { sh: 12, hp: 14, deff: [2, 3, 2], atk: [5, 6, 6] };
KNIGHTS.forEach(k => { BOSS_BY_ID[k.id] = { id: k.id, name: k.name, tier: 2, knight: true, focus: ['charisma'], evil: false, loc: null, sh: KNIGHT_STATS.sh, hp: KNIGHT_STATS.hp,
  rows: { charisma: { deff: KNIGHT_STATS.deff, atk: KNIGHT_STATS.atk } }, deff: KNIGHT_STATS.deff, atk: KNIGHT_STATS.atk, specials: [], reward: {}, image: k.image, token: k.token,
  desc: `Verbování v Cechu bratrstva dobrodruhů: přesvědč rytíře Charismou. Vítězství = ${k.name} tě provází do konce hry (${k.txt}).`, lore: '' }; });
const ICE_BOSSES = [
  { id: 'ice_kozel', name: 'Mrazorožec, ledový kozlodlak', focus: ['combat'], sh: 14, hp: 16, deff: [2, 3, 2], atk: [6, 6, 7], image: 'assets/bosses/ice_kozel_o.webp', token: 'assets/bosses/ice_kozel_t.webp' },
  { id: 'ice_pirat', name: 'Utonulý pirát Ledozob', focus: ['combat', 'magic'], sh: 12, hp: 18, deff: [2, 2, 3], atk: [6, 7, 6], image: 'assets/bosses/ice_pirat_o.webp', token: 'assets/bosses/ice_pirat_t.webp' },
  { id: 'ice_vlk', name: 'Vánicový vlkodlak Sněhozub', focus: ['combat'], sh: 16, hp: 14, deff: [2, 2, 3], atk: [6, 7, 5], image: 'assets/bosses/ice_vlk_o.webp', token: 'assets/bosses/ice_vlk_t.webp' },
  { id: 'ice_trpaslik', name: 'Ledový trpaslík Kladivoš', focus: ['combat', 'magic'], sh: 18, hp: 12, deff: [3, 2, 2], atk: [5, 6, 7], image: 'assets/bosses/ice_trpaslik_o.webp', token: 'assets/bosses/ice_trpaslik_t.webp' }
].map(b => Object.assign(b, { tier: 2, ice: true, evil: true, loc: null, rows: Object.fromEntries(b.focus.map(f => [f, { deff: b.deff, atk: b.atk }])), reward: { gp: 2, g: 4, xp: 3, item: 'mid' },
  specials: [{ n: 'Ledové srdce', t: 'Probuzen Guldarinovou kartou. Kdo ho porazí, trvale ubere Guldarinovi 2 štíty ve finálním boji. Po porážce se už nevrací.' }],
  desc: 'Ledový boss 2. stupně ze Zmrzlého kraje – utonulá duše, kterou Guldarin probudil z ledu.', lore: '' }));
ICE_BOSSES.forEach(b => { BOSS_BY_ID[b.id] = b; });
const bossList = () => isFrozen() ? CB.bosses.concat(ICE_BOSSES) : CB.bosses;
// ---- Guldarinovy karty osudu (jen Zmrzlej kraj) ----
const GUL_T = 'Guldarin · Zmrzlej kraj';
const FZ_EVENTS = [
  { id: 'gul_mesta', name: 'Mrazivý Ledový Goblin král', type: GUL_T, quote: '„Mrazivý Ledový Goblin král nechává zamrznout města.“', effect: ['V tomto kole nelze ve městech léčit v krčmě a tržiště má zavřeno.'], fx: [{ t: 'gul_cities' }], image: 'assets/events/gul_mesta.webp', ar: 1.39 },
  { id: 'gul_pomocnici', name: 'Guldarin si svolává pomocníky', type: GUL_T, quote: '„Guldarin posiluje své spojence.“', effect: ['Všichni bossové, kteří jsou teď na mapě, mají do konce tohoto kola +2 štíty a +1 život (bonus se v boji ztrácí jako první).', 'Nikdo nový se neobjeví.'], fx: [{ t: 'gul_buff' }], image: 'assets/events/gul_pomocnici.webp', ar: 1.31 },
  { id: 'gul_vesnice', name: 'Guldarin zuří', type: GUL_T, quote: '„Guldarin zuří a neustále útočí na vesnice.“', effect: ['V tomto kole nelze cestovat do vesnic ani přes ně.'], fx: [{ t: 'gul_villages' }], image: 'assets/events/gul_vesnice.webp', ar: 1.54 },
  { id: 'gul_pomsta', name: 'Králova pomsta', type: GUL_T, quote: '„Guldarinova pomsta je krutá.“', effect: ['Všichni hrdinové, kteří teď nestojí ve městě, jsou teleportováni na Ostrov Zapomenutých Přání a ztrácejí 4 ❤️ (nejméně zůstane 1).'], fx: [{ t: 'gul_revenge' }], image: 'assets/events/gul_pomsta.webp', ar: 1.45 },
  { id: 'gul_duse', name: 'Krajina zamrzlých duší', type: GUL_T, quote: '„Guldarin probouzí utonulé z ledu.“', effect: ['Do hry vstupují všichni 4 ledoví bossové 2. stupně, každý na jiné divoké lokaci. Už poražení se vrátí na nové místo, ti, co na mapě ještě jsou, zůstávají.', 'Každý poražený ledový boss trvale ubere Guldarinovi 2 štíty ve finálním boji.'], fx: [{ t: 'gul_summon' }], image: 'assets/events/gul_duse.webp', ar: 1.71 },
  { id: 'gul_duse2', name: 'Krajina zamrzlých duší', type: GUL_T, quote: '„Další utonulí se probouzejí.“', effect: ['Do hry vstupují všichni 4 ledoví bossové 2. stupně, každý na jiné divoké lokaci. Už poražení se vrátí na nové místo, ti, co na mapě ještě jsou, zůstávají.', 'Každý poražený ledový boss trvale ubere Guldarinovi 2 štíty ve finálním boji.'], fx: [{ t: 'gul_summon' }], image: 'assets/events/gul_duse.webp', ar: 1.71 },
  { id: 'gul_vitr', name: 'Ledový vítr', type: GUL_T, quote: '„Ledový vítr bičuje kraj.“', effect: ['V tomto kole stojí každý pochod mimo město a vesnici 2 ❤️ (místo 1 za mráz).'], fx: [{ t: 'gul_wind' }], image: 'assets/events/gul_vitr.webp', ar: 1.61 }];
FZ_EVENTS.forEach(e => { EVENT_BY_ID[e.id] = e; });
const evPool = () => isFrozen() ? EVENTS.concat(FZ_EVENTS) : EVENTS;
const FZ_ISLAND = 'ostrov_prani';
function fzEventDraw(e) {
  if (!isFrozen()) return;
  const has = t => (e.fx || []).some(f => f.t === t);
  if (has('gul_cities')) addLog('🧊 Mrazivý Ledový Goblin král: města zamrzla – toto kolo nefunguje krčma ani tržiště ve městech.', true);
  if (has('gul_villages')) addLog('🧊 Guldarin zuří: toto kolo nelze cestovat do vesnic ani přes ně.', true);
  if (has('gul_wind')) addLog('🌬️ Ledový vítr: toto kolo stojí každý pochod mimo město a vesnici 2 ❤️.', true);
  if (has('gul_buff')) { const l = activeBosses(); S.fz.buff = { round: S.round, o: {} }; l.forEach(b => { const st = bossState(b.id); S.fz.buff.o[b.id] = { sh: st.sh, hp: st.hp }; st.sh += 2; st.hp += 1; });
    addLog(l.length ? `🧊 Guldarin si svolává pomocníky: ${l.map(b => b.name).join(', ')} – do konce kola +2 štíty a +1 život.` : '🧊 Guldarin si svolává pomocníky – na mapě ale teď žádný boss není.', true); }
  if (has('gul_revenge')) { const isl = BY_ID[FZ_ISLAND] ? FZ_ISLAND : (PLACES.find(x => x.type === 'water') || {}).id; const hit = [];
    S.players.forEach((p, i) => { if (BY_ID[p.loc] && BY_ID[p.loc].type === 'city') return; const b = p.hp; p.loc = isl; p.hp = Math.max(1, p.hp - 4); if (S.ships) S.ships[i] = null; hit.push(`${p.name} (${b} → ${p.hp} ❤️)`); });
    addLog(hit.length ? `👑 Králova pomsta! Na Ostrov Zapomenutých Přání byli odvlečeni: ${hit.join(', ')}.` : '👑 Králova pomsta – všichni hrdinové stojí ve městech, nikoho nezasáhla.', true); }
  if (has('gul_summon')) { const l = iceSummonAll(); if (!l.length) addLog('🧊 Krajina zamrzlých duší – všichni ledoví bossové už jsou na mapě.', true); }
}
function fzBuffEnd(prev) { const B = S.fz && S.fz.buff; if (!B || B.round > prev) return; // konec kola karty „Guldarin si svolává pomocníky“: bonus mizí (v boji se ztrácel jako první)
  Object.entries(B.o).forEach(([id, o]) => { const st = S.bosses && S.bosses[id]; if (!st || st.dead) return; st.sh = Math.min(st.sh, o.sh); st.hp = Math.min(st.hp, o.hp); });
  S.fz.buff = null; }
function iceSummonAll() { const out = []; ICE_BOSSES.forEach(b => { const st = S.bosses && S.bosses[b.id]; if (st && st.active && !st.dead) return; const r = iceSummon(b.id, true); if (r) out.push(r); });
  if (out.length) addLog(`🧊👹 Krajina zamrzlých duší: z ledu se vynořili ${out.map(b => `${b.name} (${BY_ID[S.bosses[b.id].loc].name})`).join(', ')}. Každý poražený ubere Guldarinovi ve finále ${ICE_CUT} štíty.`, true);
  return out; }
function iceSummon(force, quiet) {
  S.bosses = S.bosses || {};
  const free = ICE_BOSSES.filter(b => !S.bosses[b.id] || S.bosses[b.id].dead); if (!free.length) return null;
  const b = force ? (ICE_BOSSES.find(x => x.id === force) || pick(free)) : pick(free);
  const occ = new Set([...activeBosses().map(bossLoc), ...S.players.map(q => q.loc), gulLoc()].filter(Boolean));
  const wild = PLACES.filter(x => !isSettlement(x) && x.type !== 'water' && !occ.has(x.id) && !fzFrozenAt(x.id));
  const loc = (wild.length ? pick(wild) : pick(PLACES.filter(x => x.type !== 'water' && !occ.has(x.id)))).id;
  S.bosses[b.id] = { sh: b.sh, hp: b.hp, dead: false, active: true, loc, for: null, since: S.round, ice: true };
  if (!quiet) addLog(`🧊👹 Krajina zamrzlých duší: z ledu se vynořil ${b.name} (ledový boss 2. stupně) – ${BY_ID[loc].name}. Jeho porážka ubere Guldarinovi 2 štíty ve finále.`, true);
  return b;
}
// ---- pohyb a akce ----
const fzVillageBlock = id => isFrozen() && !!eventFx('gul_villages') && !!BY_ID[id] && BY_ID[id].type === 'village';
const fzCityClosed = (loc, aid) => isFrozen() && !!eventFx('gul_cities') && loc && loc.type === 'city' && (aid === 'krcma' || aid === 'trziste');
// ---- Cech bratrstva dobrodruhů: 6 měst, v každém jeden konkrétní rytíř ----
function fzGuildSetup() { const F = GLD(); if (!F || F.guilds) return;
  const cities = shuffle(PLACES.filter(x => x.type === 'city').map(x => x.id)).slice(0, GUILD_N), ks = shuffle(KNIGHTS.map(k => k.id));
  F.guilds = Object.fromEntries(cities.map((c, i) => [c, ks[i]])); F.kst = {};
  addLog(`🛡️ Cech bratrstva dobrodruhů má pobočky v 6 městech: ${cities.map(c => `${BY_ID[c].name} (${KNIGHT_BY_ID[F.guilds[c]].name})`).join(', ')}. Charismatičtí diplomaté tu mohou za ${GUILD_COST} 🪙 naverbovat rytíře.`, true); }
const GLD = () => isCloud() ? S.clg : S.fz; // v52c: cech rytířů má i Oblačné město (S.clg)
const guildCity = id => (isFrozen() || isCloud()) && GLD() && GLD().guilds && Object.prototype.hasOwnProperty.call(GLD().guilds, id);
const guildKnight = id => guildCity(id) ? GLD().guilds[id] : null; // null = rytíř už odešel s hrdinou
const knightsOf = p => (p && p.knights) || [];
const hasKnight = (p, id) => knightsOf(p).includes(id);
const knightSt = kid => { const G = GLD(); G.kst = G.kst || {}; return G.kst[kid] = G.kst[kid] || { sh: KNIGHT_STATS.sh, hp: KNIGHT_STATS.hp }; };
function guildWhy(p, loc) {
  if (!isFrozen() && !isCloud()) return 'Cech bratrstva dobrodruhů je jen ve Zmrzlém kraji a v Oblačném městě.';
  if (!guildKnight(loc.id)) return 'Rytíř z tohoto cechu už odešel s jiným hrdinou.';
  if (!isChaFz(p)) return 'Rytíře verbují jen charismatičtí diplomaté (Elara, Piddlewick, Everett, Laurencio, Olgrich).';
  if (knightsOf(p).length >= KNIGHT_MAX) return `Už tě provázejí ${KNIGHT_MAX} rytíři – víc jich neutáhneš.`;
  if ((p.gold || 0) < GUILD_COST) return `Verbování stojí ${GUILD_COST} 🪙.`;
  return null; }
function knightBonus(p, s) { if (!p || !p.knights || !p.knights.length) return 0; return p.knights.reduce((a, id) => a + ((KNIGHT_BY_ID[id] && KNIGHT_BY_ID[id].bonus[s]) || 0), 0); }
const knightDice = p => knightsOf(p).reduce((a, id) => a + ((KNIGHT_BY_ID[id] && KNIGHT_BY_ID[id].dice) || 0), 0);
// Rytíř Bouřkového mraku: +2 🪙 při každém vstupu do města během pochodu; stejné město jen 1× za kolo
function mrakVisit(p, id) {
  if (!(isFrozen() || isCloud()) || !hasKnight(p, 'kn_mrak') || !BY_ID[id] || BY_ID[id].type !== 'city') return '';
  if (!p.mrak || p.mrak.r !== S.round) p.mrak = { r: S.round, ids: [] };
  if (p.mrak.ids.includes(id)) return '';
  p.mrak.ids.push(id); p.gold += 2;
  addLog(`⛈️ Rytíř Bouřkového mraku: ${p.name} vstoupil do města ${BY_ID[id].name} – +2 🪙.`);
  return `⛈️ <b>Rytíř Bouřkového mraku</b>: +2 🪙 za vstup do města ${BY_ID[id].name}.`; }
function startRecruit(p, kid) {
  const b = BOSS_BY_ID[kid], st = knightSt(kid);
  p.gold -= GUILD_COST;
  const hand = drawCards(p, 4), cards = hand.slice(0, 3);
  const F = GSCombat.newFight({ hero: heroCtx(p, b), boss: b, sh: st.sh, hp: st.hp, cards, town: true });
  const kd = knightDice(p); if (kd) F.m.rollMod += kd;
  F.extra = hand[3] || null;
  F.log.unshift(`🛡️ Cech bratrstva dobrodruhů: ${p.name} zaplatil ${GUILD_COST} 🪙 a přemlouvá rytíře (${b.name}) Charismou.`);
  S.combat = { type: 'boss', boss: kid, F, lines: [], hp0: p.hp, recruit: kid, city: p.loc };
  addLog(`🛡️ ${p.name} verbuje v cechu (${BY_ID[p.loc].name}): souboj přesvědčování s rytířem ${b.name} (−${GUILD_COST} 🪙).`);
  save(); openCombat(); }
function finishRecruit() {
  const C = S.combat, F = C.F, p = cur(), k = KNIGHT_BY_ID[C.recruit], st = knightSt(k.id), sm = [];
  p.hp = F.hero.hp; p.potions = F.hero.potions;
  p.usedCards = p.usedCards || []; F.cards.slice(0, F.r).forEach(c => { if (c.once && !p.usedCards.includes(c.id)) { p.usedCards.push(c.id); sm.push(`Karta „${c.name}“ je spotřebována (1× za hru).`); } });
  [...new Set(F.status)].forEach(t => { addStatus(p, t, t === 'disease' ? 2 : 1); sm.push(`Stav: ${STATUS[t].ic} ${STATUS[t].n}.`); });
  if (F.result === 'win') {
    p.knights = knightsOf(p).concat(k.id); p.hp = MAX_HP; if (GLD().guilds) GLD().guilds[C.city] = null; delete GLD().kst[k.id];
    sm.push(`🛡️ <b>${k.name}</b> se k tobě přidal do konce hry (${k.txt}). Životy doplněny na ${MAX_HP} ❤️.`);
    addLog(`🛡️ ${p.name} přesvědčil rytíře ${k.name} – provází ho do konce hry (${k.txt}); plné ❤️.`);
  } else {
    st.sh = Math.max(0, F.boss.sh); st.hp = Math.max(0, F.boss.hp);
    sm.push(`Rytíř tě zatím nepřesvědčil – zůstává v cechu (🛡️ ${st.sh}, ❤️ ${st.hp}). Dalších ${GUILD_COST} 🪙 a můžeš to zkusit znovu.`);
    addLog(`🛡️ ${p.name} rytíře ${k.name} nepřesvědčil – zůstává v cechu (${BY_ID[C.city].name}).`);
  }
  C.summary = sm.join('<br>'); }
function knightBadges(p) { return knightsOf(p).map(id => { const k = KNIGHT_BY_ID[id]; return k ? `<span class="pc-ev knight" title="${k.name}: ${k.txt}"><img class="kn-mini" src="${k.token}" alt="">${k.name.replace('Rytíř ', '')} · ${k.txt}</span>` : ''; }); }
// ---- domobrana pro finále: sídla nejblíž Guldarinovi ----
function milLocs() { const g = gulLoc(); if (!g) return [];
  const D = distances(g); let best = 99, out = [];
  PLACES.forEach(x => { if (!isSettlement(x) || x.id === g || D[x.id] == null) return; if (D[x.id] < best) { best = D[x.id]; out = [x.id]; } else if (D[x.id] === best) out.push(x.id); });
  return out; }
// ---- finále: podpora (rytíři, magické štíty) ----
function gulSupport(kind, t) { const O = S.orc, I = O && O.inv, f = I && I.fight; if (!I || !I.gul || !f || f.done || f.F.done || f.F.r > 0) return false;
  const P = S.players, p = P[f.pi], key = I.pass + ':' + f.pi, F = f.F; I.kn = I.kn || {}; I.sd = I.sd || {}; I.shield = I.shield || {};
  if (kind === 'knight') { if (!isChaFz(p) || !knightsOf(p).length || (p.gp || 0) < 1 || I.kn[key]) return false;
    p.gp -= 1; I.kn[key] = 1; let a = 0, d = 0; knightsOf(p).forEach(id => { if (KNIGHT_BY_ID[id].help === 'def') d += FZ_KNIGHT_HELP; else a += FZ_KNIGHT_HELP; });
    F.m.att += a; F.m.def += d; F.hero.atk += 0;
    const t2 = `🛡️ ${p.name} povolává rytíře (−1 GB): ${knightsOf(p).map(id => KNIGHT_BY_ID[id].name).join(', ')} – ${a ? '+' + a + ' útok' : ''}${a && d ? ', ' : ''}${d ? '+' + d + ' obrana' : ''} v tomto kole.`;
    F.log.push(t2); addLog(t2); return true; }
  if (kind === 'shield') { const tg = P[t]; if (!isIntFz(p) || (p.gp || 0) < 1 || I.sd[key] || !tg || tg.hp <= 0) return false;
    p.gp -= 1; I.sd[key] = 1;
    if (t === f.pi) F.m.buffer += FZ_SHIELD_ABS; else I.shield[t] = (I.shield[t] || 0) + 1;
    const t2 = `🔮 ${p.name} nabíjí ochranný štít (−1 GB) pro ${t === f.pi ? 'sebe' : tg.name}: pohltí ${FZ_SHIELD_ABS} zranění${t === f.pi ? ' hned v tomto kole' : ' při jeho příštím nástupu'}.`;
    F.log.push(t2); addLog(t2); return true; }
  return false; }
function gulSupHTML(I, f) { const F = f.F, P = S.players, p = P[f.pi]; if (F.done || F.r > 0) return '';
  const key = I.pass + ':' + f.pi, b = [];
  if (isChaFz(p) && knightsOf(p).length && orcCan('knight')) b.push(`<button class="btn fz-kn" ${(p.gp || 0) < 1 || (I.kn || {})[key] ? 'disabled' : ''}>🛡️ Povolat rytíře (−1 GB, máš ${p.gp || 0})</button>`);
  if (isIntFz(p) && orcCan('shield')) P.forEach((q, i) => { if (q.hp > 0) b.push(`<button class="btn fz-sh" data-t="${i}" ${(p.gp || 0) < 1 || (I.sd || {})[key] ? 'disabled' : ''}>🔮 Štít → ${i === f.pi ? 'sobě' : q.name} (−1 GB)</button>`); });
  return b.length ? `<div class="fz-sup">${b.join('')}</div>` : ''; }
function aiGulSupport(f) { const I = S.orc.inv, P = S.players, p = P[f.pi], key = I.pass + ':' + f.pi;
  if ((p.gp || 0) < 1 || f.F.done || f.F.r > 0) return false;
  if (isChaFz(p) && knightsOf(p).length && !(I.kn || {})[key]) { orcAct('knight'); return true; }
  if (isIntFz(p) && !(I.sd || {})[key]) { const al = P.map((q, i) => [q, i]).filter(([q]) => q.hp > 0).sort((a, b) => (a[0].hp + ((I.shield || {})[a[1]] || 0) * FZ_SHIELD_ABS) - (b[0].hp + ((I.shield || {})[b[1]] || 0) * FZ_SHIELD_ABS));
    if (al.length) { orcAct('shield', al[0][1]); return true; } }
  return false; }
// ---- AI: výběr hodnoty rytíře ----
function aiKnightVal(p, kid) { const k = KNIGHT_BY_ID[kid]; if (!k) return 0;
  const left = Math.max(0, FZ_FINAL_ROUND - S.round);
  if (k.mrak) return 2 + Math.min(4, left / 4); // ~+2–6 🪙/kolo, čím dřív, tím cennější
  if (k.dice) return 5.5; if (k.help === 'def') return 4.5; return 4; }
// ---- v39 GB za bosse v Zmrzlém kraji: I. stupeň 1 GB do levelu 3, II. stupeň (i ledoví) 1 GB do levelu 5, III. stupeň vždy 2 GB ----
function fzBossGb(p, b) { const L = (p && p.level) || 1, t = (b && b.tier) || 1; return t === 1 ? (L <= 3 ? 1 : 0) : t === 2 ? (L <= 5 ? 1 : 0) : 2; }
// ---- ladění (simulace) ----
function fzTune(o) { o = o || {}; ['hp', 'sh'].forEach(k => { if (o[k] != null) GUL[k] = o[k]; }); if (o.atk) GUL.atk = o.atk; if (o.deff) GUL.deff = o.deff;
  if (o.scale != null) FZ_SCALE = o.scale; if (o.shieldAbs != null) FZ_SHIELD_ABS = o.shieldAbs; if (o.knightHelp != null) FZ_KNIGHT_HELP = o.knightHelp; if (o.max != null) FZ_FIN_MAX = o.max; if (o.rounds != null) FZ_FINAL_ROUND = o.rounds; if (o.defCap !== undefined) FZ_DEF_CAP = o.defCap; if (o.scaleT !== undefined) FZ_SCALE_T = o.scaleT;
  return { GUL: Object.assign({}, GUL), FZ_FINAL_ROUND, FZ_DEF_CAP, FZ_SCALE_T, FZ_SCALE, FZ_SHIELD_ABS, FZ_KNIGHT_HELP, FZ_FIN_MAX }; }

ABILITIES.gilda = { name: 'Cech bratrstva dobrodruhů', img: 'gilda', recruit: true,
  text: `Zmrzlej kraj: zaplať ${GUILD_COST} 🪙 a přemlouvej rytíře tohoto cechu Charismou (souboj jako s bossem). Výhra = rytíř tě provází do konce hry a doplníš si ❤️. Prohra = rytíř zůstává v cechu (zkus to znovu). Nejvýš ${KNIGHT_MAX} rytíři na hrdinu.`,
  classLock: p => isChaFz(p) ? null : 'Rytíře verbují jen charismatičtí diplomaté (Elara, Piddlewick, Everett, Laurencio, Olgrich).',
  req: (p, l) => guildWhy(p, l) };
function knightInfoHTML(b) { const st = knightSt(b.id), k = KNIGHT_BY_ID[b.id];
  return `<div class="cb-tier t2">🛡️ Rytíř · ${TIER_NAME[2]} · ${focusName(b)}</div>${bossBar(b, st)}<div class="cb-stats">${rowsHTML(b)} <small>(+ 🎲)</small></div>
    <div class="kn-perk">🎖️ Po naverbování: <b>${k.txt}</b>${k.mrak ? ' (každé město nejvýš 1× za kolo)' : ''} · ve finále za 1 GB ${k.help === 'def' ? `+${FZ_KNIGHT_HELP} obrana` : `+${FZ_KNIGHT_HELP} útok`}</div>
    <div class="cb-for">Cena verbování: ${GUILD_COST} 🪙 · přemlouvá se Charismou</div>`; }
function gulHeroAtk(I, i, p, h) { if (!isChaFz(p)) return;
  if ((I.milP || []).includes(i)) { h.atk = Math.max(0, stat(p, 'cha') - eggPen(p)); h.atkName = 'Charisma (domobrana)'; return; }
  if (roleOf(p) === 'vampire') { h.atk = Math.max(0, stat(p, 'int') - eggPen(p)); h.atkName = 'Inteligence'; }
  else { h.atk = Math.max(0, stat(p, 'boj') - fightBoj(p) - eggPen(p)); h.atkName = 'Boj (bez domobrany)'; } }
function gulTeamNote(I, i, p) { const n = [];
  if (isChaFz(p)) n.push((I.milP || []).includes(i) ? '<span class="ok">💬 domobrana – Charisma</span>' : `<span class="bad">💬 bez domobrany – ${roleOf(p) === 'vampire' ? 'Inteligence' : 'Boj'}</span>`);
  if (knightsOf(p).length) n.push(`🛡️ ${knightsOf(p).map(id => KNIGHT_BY_ID[id].name.replace('Rytíř ', '')).join(', ')}`);
  if (isIntFz(p)) n.push('🔮 podpora štíty');
  if (I.shield && I.shield[i]) n.push(`<span class="ok">🔮 štít ×${I.shield[i]}</span>`);
  return n.length ? `<br><small>${n.join(' · ')}</small>` : ''; }
const fzMilGoal = p => isFrozen() && isChaFz(p) && S.round >= FZ_FINAL_ROUND - 2 && S.round <= FZ_FINAL_ROUND && !!gulLoc();
function aiFzLocValue(p, loc, v) {
  const gk = guildKnight(loc.id);
  if (gk && isChaFz(p) && knightsOf(p).length < KNIGHT_MAX && p.gold >= GUILD_COST + 1 && p.hp >= 6 && S.round <= FZ_FINAL_ROUND - 3) v = Math.max(v, 6 + aiKnightVal(p, gk));
  const b = bossAt(loc.id); if (b && b.ice && v > 0) v += 3;
  if (fzMilGoal(p)) { if (milLocs().includes(loc.id)) v = Math.max(v, 40); else v *= 0.2; }
  return v; }
function fzGuildMarks(pw) { const G = GLD() && GLD().guilds; if (!G) return;
  Object.keys(G).forEach(id => { const pl = BY_ID[id]; if (!pl) return; const kid = G[id];
    const d = el('div', 'kn-tok' + (kid ? '' : ' gone')); d.dataset.guild = id;
    if (kid) d.style.backgroundImage = `url(${KNIGHT_BY_ID[kid].token})`; else d.textContent = '🛡️';
    d.style.left = ((pl.x + 30) / MAP_W * 100) + '%'; d.style.top = ((pl.y + 26) / MAP_H * 100) + '%';
    d.title = kid ? `🛡️ Cech bratrstva dobrodruhů (${pl.name}): ${KNIGHT_BY_ID[kid].name} – ${KNIGHT_BY_ID[kid].txt}` : `🛡️ Cech bratrstva dobrodruhů (${pl.name}) – rytíř už odešel`;
    d.onclick = e => { e.stopPropagation(); openPanel(id); }; pw.appendChild(d); });
  if (S.round >= FZ_FINAL_ROUND - 2) milLocs().forEach(id => { const pl = BY_ID[id]; const d = el('div', 'fz-mil', '🏰'); d.dataset.mil = id;
    d.style.left = ((pl.x - 30) / MAP_W * 100) + '%'; d.style.top = ((pl.y - 34) / MAP_H * 100) + '%'; d.title = `🏰 Domobrana pro finále: ${pl.name}`; pw.appendChild(d); }); }

{ const t0 = ABILITIES.mount.text; Object.defineProperty(ABILITIES.mount, 'text', { get: () => isCloud() ? CL_AB.mount.text : isFrozen() ? `Koupit mounta za ${MOUNT_PRICE}Z (od levelu 3; potřebuješ aspoň 2 Grumpstone body – neutratí se): kůň, dvouhlavý pštros, kanec nebo lední nosorožec. Ve Zmrzlém kraji: 4 pochody za kolo, akce lokace pořád nejvýš 3.` : t0 }); }
// ---------- v40 KOLO OSUDU LEDOVÉHO KRÁLE (Zmrzlej kraj, konec každého kola) – Kája pt1286u ----------
// Na konci kola (kromě finálního) roztočí poslední lidský hráč v pořadí (ve hře 1 člověk + počítač ten člověk; jen počítače = automaticky)
// prstenec 12 šestiúhelníků kolem hlavy Ledového krále. Šestiúhelník, který se zastaví NAHOŘE, je výsledek (náhodně, 1/12).
// Hlava: výsledek dobrý pro hráče → král vztekle řve; špatný pro hráče → král se směje. Efekty „toto kolo“ platí v příštím kole (R+1).
// Ztráty ❤️ z kola osudu se řídí pravidlem mrazu: nikdy pod 1 ❤️.
const WHEEL_ANG = [0, 32, 62, 90, 118, 148, 180, 212, 242, 270, 298, 328]; // úhel šestiúhelníku na obrázku (ve směru hodinových ručiček od vrcholu)
const WHEEL = [
  { id: 'nemoc', n: 'Nemoc', icon: 'lebka', good: false, d: 'Hráč s nejmenším počtem Grumpstone bodů: −5 ❤️ hned a −1 ❤️ na začátku každého z dalších dvou kol.' },
  { id: 'vichr', n: 'Ledový vichr', icon: 'sněhová vločka', good: false, d: 'Příští kolo nejde v lesích rozdělat oheň – Ohniště na lesních lokacích nefunguje (hory, ruiny a jiná divočina ano).' },
  { id: 'slabiny', n: 'Slabiny nepřítele', icon: 'loď duchů', good: true, d: 'Vyberte jednoho hráče: do 3 kol musí dojít na označenou náhodnou lokaci (❓ na mapě) a vyptat se na slabiny Ledového krále. Když to stihne, Guldarin přijde ve finále o štíty.' },
  { id: 'predmet', n: 'Ztráta předmětu', icon: 'štít s lebkou', good: false, d: 'Každý hráč přijde o jeden předmět, který si sám vybere. Kdo žádný nemá, ztratí 2 ❤️.' },
  { id: 'cesty', n: 'Zasněžené cesty', icon: 'ledové věže', good: false, d: 'Příští kolo musí každý zaplatit 3 🪙 – kdo nezaplatí, nemůže do vesnic ani přes ně.' },
  { id: 'mraz', n: 'Krutý mráz', icon: 'přesýpací hodiny', good: false, d: 'Příští kolo stojí každý pochod (i Zůstat) mimo město a vesnici 2 ❤️ místo 1.' },
  { id: 'lovec', n: 'Lovec v ledu', icon: 'zkřížené meče', good: true, d: 'Každý hráč může zaplatit 2 GB (odečtou se) a srazit Ledovému králi štíty: 5 štítů za každou platbu – čím víc hráčů zaplatí, tím víc štítů padne.' },
  { id: 'zlato', n: 'Vlčí nájezd', icon: 'ledový vlk', good: false, d: 'Všichni hráči −2 🪙.' },
  { id: 'zivot', n: 'Nový dech', icon: 'povstávající mrtvý', good: true, d: 'Všichni hráči +1 ❤️.' },
  { id: 'diplomat', n: 'Přízeň dvora', icon: 'štít se sekerou', good: true, d: 'Diplomaté +1 GB.' },
  { id: 'ucenec', n: 'Učenec', icon: 'kometa', good: true, d: 'Vyberte jednoho hráče – jeho hlavní vlastnost se natrvalo zvýší o +1.' },
  { id: 'kostka', n: 'Kostka ledu', icon: 'ledový hrad', good: false, d: 'Všichni hráči postupně hodí kostkou: 4–6 nic, 1–3 zamrzne v ledu a příští kolo nehraje.' },
];
const WHEEL_HEX = ['assets/wheel/hex_0.webp', 'assets/wheel/hex_1.webp', 'assets/wheel/hex_2.webp', 'assets/wheel/hex_3.webp', 'assets/wheel/hex_4.webp', 'assets/wheel/hex_5.webp', 'assets/wheel/hex_6.webp', 'assets/wheel/hex_7.webp', 'assets/wheel/hex_8.webp', 'assets/wheel/hex_9.webp', 'assets/wheel/hex_10.webp', 'assets/wheel/hex_11.webp'];
const WHEEL_BY_ID = {}; WHEEL.forEach((w, k) => { w.k = k; w.img = WHEEL_HEX[k]; WHEEL_BY_ID[w.id] = w; });
const WHEEL_IMG = { base: 'assets/wheel/wheel_base.webp', ring: 'assets/wheel/wheel_ring.webp', head: 'assets/wheel/wheel_head.webp' };
const WHEEL_HUNT_GB = 2, WHEEL_HUNT_CUT = 5, WHEEL_QUEST_ROUNDS = 3, WHEEL_ROADS = 3, WHEEL_SICK = 5;
let WHEEL_ANIM = 3600, FORCE_WHEEL = null, wheelAnimN = null, wheelAnimT = null, wheelKey = null, wheelRot = 0;
const wheelQuestCut = () => Math.round(4 * fzScale(S.players.length)); // slabiny: −4 štíty na 1 hráče (× škála finále)
const wx = () => { S.fz.wx = S.fz.wx || { quests: [], cut: 0, hunt: 0 }; return S.fz.wx; };
const wheelOn = () => isFrozen() && !S.tutorial && !window.GS_NO_WHEEL; // GS_NO_WHEEL = testovací háček (starší testy v38/v39)
const wheelSpinner = () => { const P = S.players; for (let i = P.length - 1; i >= 0; i--) if (!P[i].ai) return i; return P.length - 1; };
const wheelHumans = () => S.players.map((p, i) => isAI(p) ? -1 : i).filter(i => i >= 0);
const hpLoss = (p, n) => { const b = p.hp; p.hp = Math.max(1, p.hp - n); return b - p.hp; }; // nikdy pod 1 ❤️
const mainStatOf = p => (TRAIN_ALLOW[roleOf(p)] || ['boj'])[0];
const wheelStat = (p, s) => (p && p.wstat && p.wstat[s]) || 0;
function wheelStart() {
  const R = S.round; wheelRot = wheelRot || 0;
  S.wheel = { round: R, by: wheelSpinner(), stage: 'spin', spin: null, k: null, ask: null, res: '', sum: [] };
  addLog(`🎡 Konec kola ${R}: ${S.players[S.wheel.by].name} roztáčí Kolo osudu Ledového krále.`, true);
  save(); renderAll();
}
function wheelSpin(force) {
  const W = S.wheel; if (!W || W.spin) return;
  let k = force != null ? force : FORCE_WHEEL != null ? FORCE_WHEEL : rnd(12); FORCE_WHEEL = null; k = ((k % 12) + 12) % 12;
  const prev = S.wheelPrevRot || 0, delta = (((prev + WHEEL_ANG[k]) % 360) + 360) % 360, rot = prev - 360 * (4 + rnd(2)) - delta; // slot k skončí nahoře
  W.spin = { n: (S.wheelN = (S.wheelN || 0) + 1), k, rot }; W.k = k; S.wheelPrevRot = rot;
  const w = WHEEL[k]; addLog(`🎡 Kolo osudu se zastavilo na šestiúhelníku ${w.icon}: ${w.n}. ${w.good ? '😡 Ledový král vztekle řve.' : '😂 Ledový král se směje.'}`, true);
  wheelApply(w);
}
function wheelApply(w) {
  const W = S.wheel, P = S.players, R = W.round, X = wx(), sum = W.sum = [];
  const note = t => { sum.push(t); addLog('🎡 ' + t); };
  W.stage = 'ask';
  if (w.id === 'zivot') P.forEach(p => { const b = p.hp; p.hp = Math.min(MAX_HP, p.hp + 1); note(`${p.name}: ❤️ ${b} → ${p.hp}`); });
  if (w.id === 'zlato') P.forEach(p => { const z = Math.min(2, p.gold); p.gold -= z; note(`${p.name}: −${z} 🪙 (zbývá ${p.gold})`); });
  if (w.id === 'diplomat') { const D = P.filter(isDipl); D.forEach(p => { p.gp = (p.gp || 0) + 1; note(`${p.name} (diplomat): +1 GB (má ${p.gp})`); }); if (!D.length) note('Ve výpravě není žádný diplomat – nic se neděje.'); }
  if (w.id === 'mraz') { X.cold = R + 1; note(`V kole ${R + 1} stojí každý pochod mimo město a vesnici 2 ❤️.`); }
  if (w.id === 'vichr') { X.nofire = R + 1; note(`V kole ${R + 1} nejde v lesích rozdělat Ohniště.`); }
  if (w.id === 'nemoc') { const lo = Math.min(...P.map(p => p.gp || 0)), cand = P.map((p, i) => (p.gp || 0) === lo ? i : -1).filter(i => i >= 0), i = cand[rnd(cand.length)], p = P[i];
    const l = hpLoss(p, WHEEL_SICK); X.sick = { pi: i, left: 2 }; note(`${p.name} (nejméně GB: ${lo}) onemocněl: −${l} ❤️ (zbývá ${p.hp}); další 2 kola −1 ❤️ na začátku kola${cand.length > 1 ? ' (při shodě rozhodl los)' : ''}.`); }
  if (w.id === 'slabiny' || w.id === 'ucenec') {
    let loc = null; if (w.id === 'slabiny') { loc = wheelQuestLoc(); W.loc = loc; }
    const who = wheelHumans(), voters = who.length ? who : P.map((_, i) => i);
    W.ask = { k: 'vote', who: voters, votes: {}, loc };
    voters.forEach(i => { if (isAI(P[i])) W.ask.votes[i] = wheelAiVote(w.id, loc); });
    return wheelCheck(); }
  if (w.id === 'lovec' || w.id === 'cesty') {
    const ok = p => w.id === 'lovec' ? (p.gp || 0) >= WHEEL_HUNT_GB : p.gold >= WHEEL_ROADS;
    W.ask = { k: 'toggle', what: w.id, who: P.map((p, i) => ok(p) ? i : -1).filter(i => i >= 0), set: {} };
    W.ask.who.forEach(i => { if (isAI(P[i])) W.ask.set[i] = wheelAiToggle(w.id, P[i]); });
    if (w.id === 'cesty') X.roads = { round: R + 1, paid: [] };
    return wheelCheck(); }
  if (w.id === 'predmet') {
    P.forEach(p => { if (!(p.equip || []).length && !(p.bag || []).length) { const l = hpLoss(p, 2); note(`${p.name} nemá žádný předmět: −${l} ❤️ (zbývá ${p.hp}).`); } });
    W.ask = { k: 'item', who: P.map((p, i) => (p.equip || []).length + (p.bag || []).length ? i : -1).filter(i => i >= 0), set: {} };
    W.ask.who.forEach(i => { if (isAI(P[i])) W.ask.set[i] = wheelAiItem(P[i]); });
    return wheelCheck(); }
  if (w.id === 'kostka') { W.ask = { k: 'dice', order: P.map((_, i) => i), rolls: {} }; wheelDiceAuto(); return wheelCheck(); }
  wheelCheck();
}
function wheelQuestLoc() { // náhodná lokace na pevnině: ne voda, ne Guldarin / zamrzlá, ne kde stojí hráč
  const g = typeof gulLoc === 'function' ? gulLoc() : null;
  const ok = PLACES.filter(l => l.type !== 'water' && MAINLAND.has(l.id) && l.id !== g && !fzFrozenAt(l.id) && !S.players.some(p => p.loc === l.id) && !(wx().quests || []).some(q => q.loc === l.id));
  return (ok.length ? pick(ok) : pick(PLACES.filter(l => l.type !== 'water'))).id;
}
function wheelAiVote(id, loc) { const P = S.players; let best = 0, bv = -1e9;
  P.forEach((p, i) => { let v;
    if (id === 'slabiny') { const D = aiDist(p, p.loc), d = D[loc] == null ? 99 : D[loc]; v = -d + (p.hp / 20); }
    else v = (isTank(p) ? 3 : 0) + (isChaFz(p) ? 1 : 0) + (p.level || 1) * 0.3; // učenec: posílit hlavní útočníky finále
    if (v > bv) { bv = v; best = i; } });
  return best; }
function wheelAiToggle(id, p) {
  if (id === 'lovec') return (p.gp || 0) >= (hasMount(p) ? WHEEL_HUNT_GB + 1 : (p.level || 1) >= 3 ? WHEEL_HUNT_GB + 2 : WHEEL_HUNT_GB + 1); // nechá si 2 GB na mounta
  return p.gold >= WHEEL_ROADS + 3; }
function wheelAiItem(p) { const all = [...(p.bag || []).map(id => ({ id, w: 0 })), ...(p.equip || []).map(id => ({ id, w: 3 }))];
  all.forEach(o => { const it = ITEM_BY_ID[o.id]; o.v = (it ? it.price || 1 : 1) + o.w; }); all.sort((a, b) => a.v - b.v); return all.length ? all[0].id : null; }
function wheelDiceAuto() { const A = S.wheel && S.wheel.ask; if (!A || A.k !== 'dice') return;
  for (;;) { const i = A.order.find(j => A.rolls[j] == null); if (i == null || !isAI(S.players[i])) break; wheelDiceRoll(i, 1 + rnd(6)); } }
function wheelDiceRoll(i, d) { const W = S.wheel, A = W.ask, p = S.players[i]; A.rolls[i] = d;
  if (d <= 3) { p.fzSkip = W.round + 1; addLog(`🧊 Kostka ledu: ${p.name} hodil ${d} – zamrzl v ledu a v kole ${W.round + 1} nehraje.`, true); W.sum.push(`${p.name}: 🎲 ${d} – zamrzl, kolo ${W.round + 1} nehraje`); }
  else { addLog(`🎲 Kostka ledu: ${p.name} hodil ${d} – led ho nezastavil.`); W.sum.push(`${p.name}: 🎲 ${d} – nic`); } }
function wheelCheck() { const W = S.wheel, A = W.ask, P = S.players, X = wx(); if (!A) { W.stage = 'res'; return; }
  if (A.k === 'vote') { if (!A.who.every(i => A.votes[i] != null)) return;
    const c = {}; A.who.forEach(i => { const v = A.votes[i]; c[v] = (c[v] || 0) + 1; }); const hi = Math.max(...Object.values(c)), top = Object.keys(c).filter(v => c[v] === hi).map(Number), t = top[rnd(top.length)], p = P[t];
    const w = WHEEL[W.k], tie = top.length > 1 ? ' (shoda hlasů – rozhodl los)' : '';
    if (w.id === 'slabiny') { const cut = wheelQuestCut(); X.quests = (X.quests || []).concat([{ pi: t, loc: A.loc, until: W.round + WHEEL_QUEST_ROUNDS, cut }]);
      W.sum.push(`Vybrán ${p.name}${tie}: do konce kola ${W.round + WHEEL_QUEST_ROUNDS} musí dojít do lokace ${BY_ID[A.loc].name} (❓) – odměna −${cut} štítů Guldarina ve finále.`);
      addLog(`❓ Slabiny nepřítele: ${p.name} se vydá do lokace ${BY_ID[A.loc].name} (do kola ${W.round + WHEEL_QUEST_ROUNDS}) – když dorazí, Guldarin přijde o ${cut} štítů.`, true); }
    else { const s = mainStatOf(p); p.wstat = p.wstat || {}; p.wstat[s] = (p.wstat[s] || 0) + 1;
      W.sum.push(`Učenec: ${p.name}${tie} – ${STAT_NAME[s]} +1 natrvalo (teď ${stat(p, s)}).`); addLog(`📚 Učenec: ${p.name} – hlavní vlastnost ${STAT_NAME[s]} +1 natrvalo.`, true); }
    W.ask = null; W.stage = 'res'; return; }
  if (A.k === 'toggle') { if (!A.who.every(i => A.set[i] != null)) return;
    if (A.what === 'lovec') { let n = 0; A.who.forEach(i => { if (!A.set[i]) return; const p = P[i]; if ((p.gp || 0) < WHEEL_HUNT_GB) return; p.gp -= WHEEL_HUNT_GB; n++; W.sum.push(`${p.name}: −${WHEEL_HUNT_GB} GB → −${WHEEL_HUNT_CUT} štítů Ledového krále`); });
      X.hunt = (X.hunt || 0) + n; X.cut = (X.cut || 0) + n * WHEEL_HUNT_CUT; if (!n) W.sum.push('Nikdo nezaplatil – štíty zůstávají.');
      addLog(`🏹 Lovec v ledu: ${n ? n + '× zaplaceno, Guldarin přijde ve finále o ' + n * WHEEL_HUNT_CUT + ' štítů (celkem z kola osudu −' + X.cut + ')' : 'nikdo nezaplatil'}.`, true); }
    else { const paid = []; A.who.forEach(i => { if (A.set[i] && P[i].gold >= WHEEL_ROADS) { P[i].gold -= WHEEL_ROADS; paid.push(i); } });
      X.roads = { round: W.round + 1, paid }; P.forEach((p, i) => W.sum.push(`${p.name}: ${paid.includes(i) ? `zaplatil ${WHEEL_ROADS} 🪙 – cesty volné` : 'nezaplatil – v kole ' + (W.round + 1) + ' nesmí do vesnic ani přes ně'}`));
      addLog(`❄️ Zasněžené cesty (kolo ${W.round + 1}): zaplatili ${paid.map(i => P[i].name).join(', ') || 'nikdo'}; ostatní nesmí do vesnic.`, true); }
    W.ask = null; W.stage = 'res'; return; }
  if (A.k === 'item') { if (!A.who.every(i => A.set[i] != null)) return;
    A.who.forEach(i => { const p = P[i], id = A.set[i]; if (!id) return; const it = ITEM_BY_ID[id];
      if ((p.equip || []).includes(id)) p.equip = p.equip.filter(x => x !== id); else if ((p.bag || []).includes(id)) p.bag.splice(p.bag.indexOf(id), 1); else return;
      W.sum.push(`${p.name} přišel o „${it ? it.name : id}“`); addLog(`🎒 Ztráta předmětu: ${p.name} přišel o „${it ? it.name : id}“.`); });
    W.ask = null; W.stage = 'res'; return; }
  if (A.k === 'dice') { if (!A.order.every(i => A.rolls[i] != null)) return; W.ask = null; W.stage = 'res'; return; }
}
function wheelOk() { const W = S.wheel; if (!W || W.stage !== 'res') return; S.wheelRound = W.round; S.wheelLast = { round: W.round, k: W.k, sum: W.sum }; S.wheel = null; advanceTurn(); }
// kdo smí jednat (síť): spin/ok = roztáčející hráč (odpojený → hraje za něj počítač), hlas/volba = vlastní místo, kostka = další na řadě
function wheelSeatOk(seat, kind, a) { const W = S && S.wheel; if (!W) return false; const A = W.ask;
  if (kind === 'spin') return !W.spin && seat === W.by;
  if (kind === 'ok') return W.stage === 'res' && seat === W.by;
  if (kind === 'vote') return !!A && A.k === 'vote' && a === seat && A.who.includes(seat) && A.votes[seat] == null;
  if (kind === 'toggle' || kind === 'item') return !!A && A.k === kind && a === seat && A.who.includes(seat) && A.set[seat] == null;
  if (kind === 'roll') return !!A && A.k === 'dice' && a === seat && A.order.find(j => A.rolls[j] == null) === seat;
  return false; }
const wheelCan = (kind, a) => !NET.role || wheelSeatOk(NET.mySeat, kind, a);
function wheelAct(kind, a, b) { const W = S.wheel; if (!W) return;
  const after = () => { save(); renderAll(); aiKick(); };
  if (kind === 'spin') { if (W.spin) return; wheelSpin(); return after(); }
  if (kind === 'vote' && W.ask && W.ask.k === 'vote' && W.ask.who.includes(a) && S.players[b]) { W.ask.votes[a] = b; wheelCheck(); return after(); }
  if ((kind === 'toggle' || kind === 'item') && W.ask && W.ask.k === kind && W.ask.who.includes(a)) {
    if (kind === 'item' && b && !(S.players[a].equip || []).includes(b) && !(S.players[a].bag || []).includes(b)) return;
    W.ask.set[a] = kind === 'item' ? b : !!b; wheelCheck(); return after(); }
  if (kind === 'roll' && W.ask && W.ask.k === 'dice' && W.ask.order.find(j => W.ask.rolls[j] == null) === a) { wheelDiceRoll(a, b && b >= 1 && b <= 6 ? b : 1 + rnd(6)); wheelDiceAuto(); wheelCheck(); return after(); }
  if (kind === 'ok') { wheelOk(); aiKick(); }
}
const wheelAnimating = () => WHEEL_ANIM > 0 && !!(S.wheel && S.wheel.spin && wheelAnimN !== S.wheel.spin.n);
function wheelActor() { const W = S && S.wheel; if (!W) return null; if (!W.spin || W.stage === 'res') return W.by;
  const A = W.ask; if (A && A.k === 'dice') { const i = A.order.find(j => A.rolls[j] == null); return i == null ? null : i; } return null; }
function aiWheel() { const W = S.wheel, P = S.players;
  if (!W.spin) { if (!isAI(P[W.by])) return 'orc-wait'; aiLog(`${P[W.by].name} roztáčí Kolo osudu.`); wheelAct('spin'); return 'wheel'; }
  if (aiDelay > 0 && wheelAnimating()) return 'orc-wait';
  const A = W.ask; if (A) { if (A.k === 'dice') { const i = A.order.find(j => A.rolls[j] == null); if (i != null && isAI(P[i])) { wheelAct('roll', i, 1 + rnd(6)); return 'wheel'; } }
    return 'orc-wait'; }
  if (W.stage === 'res') { if (!isAI(P[W.by])) return 'orc-wait'; wheelAct('ok'); return 'wheel'; }
  return 'orc-wait'; }
function wheelForce() { // pojistka (simulace / zaseknutí): doplň chybějící volby a pokračuj
  for (let g = 0; g < 50 && S.wheel; g++) { const W = S.wheel, P = S.players;
    if (!W.spin) { wheelSpin(); continue; } const A = W.ask;
    if (A && A.k === 'vote') { A.who.forEach(i => { if (A.votes[i] == null) A.votes[i] = wheelAiVote(WHEEL[W.k].id, A.loc); }); wheelCheck(); continue; }
    if (A && A.k === 'toggle') { A.who.forEach(i => { if (A.set[i] == null) A.set[i] = wheelAiToggle(A.what, P[i]); }); wheelCheck(); continue; }
    if (A && A.k === 'item') { A.who.forEach(i => { if (A.set[i] == null) A.set[i] = wheelAiItem(P[i]); }); wheelCheck(); continue; }
    if (A && A.k === 'dice') { A.order.forEach(i => { if (A.rolls[i] == null) wheelDiceRoll(i, 1 + rnd(6)); }); wheelCheck(); continue; }
    wheelOk(); } }
// ---- efekty v dalších kolech ----
function wheelRoundStart() { if (!isFrozen() || !S.fz) return; const X = wx(), P = S.players;
  if (X.sick && X.sick.left > 0) { const p = P[X.sick.pi]; if (p) { const l = hpLoss(p, 1); addLog(`🤒 Nemoc: ${p.name} −${l} ❤️ (zbývá ${p.hp}) – ještě ${X.sick.left - 1} ${X.sick.left - 1 === 1 ? 'kolo' : 'kol'}.`, true); } X.sick.left--; if (X.sick.left <= 0) X.sick = null; }
  (X.quests || []).filter(q => S.round > q.until).forEach(q => addLog(`❓ Slabiny nepřítele: ${P[q.pi] ? P[q.pi].name : '?'} nestihl dojít do lokace ${BY_ID[q.loc].name} – výprava se nic nedozvěděla.`, true));
  X.quests = (X.quests || []).filter(q => S.round <= q.until); }
function wheelQuestVisit(p, id) { if (!isFrozen() || !S.fz || !S.fz.wx) return ''; const X = S.fz.wx, i = pidx(p);
  const q = (X.quests || []).find(x => x.pi === i && x.loc === id && S.round <= x.until); if (!q) return '';
  X.quests = X.quests.filter(x => x !== q); X.cut = (X.cut || 0) + q.cut; X.qDone = (X.qDone || 0) + 1;
  const msg = `❓ Slabiny nepřítele: ${p.name} dorazil do lokace ${BY_ID[id].name} a vyptal se na slabiny Ledového krále – Guldarin přijde ve finále o ${q.cut} štítů!`;
  addLog(msg, true); return msg; }
const wheelCold = () => isFrozen() && S.fz && S.fz.wx && S.fz.wx.cold === S.round;
const wheelNoFire = loc => isFrozen() && S.fz && S.fz.wx && S.fz.wx.nofire === S.round && !!loc && BY_ID[loc.id || loc] && BY_ID[loc.id || loc].type === 'forest';
const wheelRoadBlock = (p, to) => { if (!isFrozen() || !S.fz || !S.fz.wx) return false; const r = S.fz.wx.roads; return !!r && r.round === S.round && !!BY_ID[to] && BY_ID[to].type === 'village' && to !== p.loc && !r.paid.includes(pidx(p)); };
const wheelSkip = p => isFrozen() && !!p && p.fzSkip === S.round;
const wheelCut = () => (S.fz && S.fz.wx && S.fz.wx.cut) || 0;
// ---- vykreslení ----
function wheelBadge() { if (!isFrozen() || !S.fz || !S.fz.wx) return ''; const X = S.fz.wx, P = S.players, o = [];
  if (X.cold === S.round) o.push('🎡 Krutý mráz: pochod mimo sídla −2 ❤️'); if (X.nofire === S.round) o.push('🎡 Ledový vichr: v lesích žádné ohniště');
  if (X.roads && X.roads.round === S.round) o.push(`🎡 Zasněžené cesty: do vesnic jen ${X.roads.paid.map(i => P[i].name).join(', ') || 'nikdo'}`);
  (X.quests || []).forEach(q => o.push(`❓ ${P[q.pi].name} → ${BY_ID[q.loc].name} (do kola ${q.until})`));
  if (X.sick) o.push(`🤒 ${P[X.sick.pi].name}: nemoc ještě ${X.sick.left}×`); if (X.cut) o.push(`🎡 Guldarin −${X.cut} štítů`);
  return o.join(' · '); }
function wheelMarks(pw) { if (!isFrozen() || !S.fz || !S.fz.wx) return; (S.fz.wx.quests || []).forEach(q => { const pl = BY_ID[q.loc], o = S.players[q.pi]; if (!pl || !o) return;
  const d = el('div', 'wq-tok', `❓<i>${q.until - S.round + 1}</i>`); d.dataset.wq = q.loc; d.style.borderColor = o.color; d.style.left = ((pl.x - 30) / MAP_W * 100) + '%'; d.style.top = ((pl.y - 28) / MAP_H * 100) + '%';
  d.title = `❓ Slabiny nepřítele: ${o.name} sem musí dojít do konce kola ${q.until} (−${q.cut} štítů Guldarina)`; d.onclick = e => { e.stopPropagation(); openPanel(pl.id); }; pw.appendChild(d); }); }
function wheelAnimate(sp) { // klient: roztočí prstenec z poslední polohy na sp.rot
  const ring = document.querySelector('#wheel .wh-ring'); if (!ring) { wheelAnimN = sp.n; return; }
  const ms = WHEEL_ANIM <= 0 ? 0 : WHEEL_ANIM;
  ring.style.transition = 'none'; ring.style.transform = `rotate(${wheelRot}deg)`; void ring.offsetWidth;
  ring.style.transition = ms ? `transform ${ms}ms cubic-bezier(.12,.62,.16,1)` : 'none'; ring.style.transform = `rotate(${sp.rot}deg)`;
  const ov = $('wheel'); if (ov) ov.classList.add('spinning');
  clearTimeout(wheelAnimT); wheelAnimT = setTimeout(() => { wheelAnimT = null; wheelAnimN = sp.n; wheelRot = sp.rot; wheelKey = null; renderWheel(); aiKick(); }, ms + 60);
}
function renderWheel() {
  let o = $('wheel'); const W = S && S.wheel;
  if (!W) { if (o) o.remove(); wheelKey = null; return; }
  if (!o) { o = el('div', 'wheel-ov'); o.id = 'wheel'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Kolo osudu Ledového krále'); document.body.appendChild(o); wheelKey = null; }
  const anim = wheelAnimating(); if (anim && wheelAnimT) return; // běží animace – nepřekreslovat
  const key = JSON.stringify([W, anim, NET.mySeat]); if (key === wheelKey) return; wheelKey = key;
  const P = S.players, by = P[W.by], w = W.k != null ? WHEEL[W.k] : null, show = w && !anim;
  if (W.spin && !anim) wheelRot = W.spin.rot; else if (!W.spin) wheelRot = S.wheelPrevRot || 0;
  const rotNow = anim ? wheelRot : W.spin ? W.spin.rot : (S.wheelPrevRot || 0);
  const wait = n => `<div class="orc-wait">⏳ Čeká se na hráče <b>${n}</b>…</div>`;
  const head = show ? (w.good ? 'roar' : 'laugh') : anim ? 'spin' : 'idle';
  let side = '';
  if (!W.spin) side = `<div class="wh-intro"><b>Konec kola ${W.round}</b><br>${by.name} roztočí <b>Kolo osudu</b>. Šestiúhelník, který se zastaví nahoře, rozhodne o události.</div>${wheelCan('spin') ? '<button class="btn btn-gold" id="wh-spin">🌀 Roztočit kolo</button>' : wait(by.name)}`;
  else if (anim) side = `<div class="wh-intro">🌀 Kolo se točí…</div>`;
  else { const A = W.ask; let ask = '';
    if (A && A.k === 'vote') { const loc = A.loc ? BY_ID[A.loc] : null;
      ask = `<div class="wh-ask"><div>${w.id === 'slabiny' ? `Koho pošlete do lokace <b>${loc.name}</b>? (do konce kola ${W.round + WHEEL_QUEST_ROUNDS})` : 'Komu se zvýší hlavní vlastnost?'}</div>${A.who.map(i => { const vt = A.votes[i];
        return `<div class="wh-vrow"><b>${P[i].name}</b>: ${vt != null ? (NET.role && i !== NET.mySeat ? '✅ hlasoval(a)' : '✅ ' + P[vt].name) : wheelCan('vote', i) ? P.map((q, j) => `<button class="btn btn-dark btn-sm wh-vote" data-i="${i}" data-v="${j}">${q.name}${w.id === 'ucenec' ? ` <small>(${STAT_NAME[mainStatOf(q)]} ${stat(q, mainStatOf(q))})</small>` : ''}</button>`).join('') : '⏳'}</div>`; }).join('')}</div>`; }
    if (A && A.k === 'toggle') ask = `<div class="wh-ask"><div>${A.what === 'lovec' ? `Zaplatíš ${WHEEL_HUNT_GB} GB za −${WHEEL_HUNT_CUT} štítů Ledového krále?` : `Zaplatíš ${WHEEL_ROADS} 🪙, abys mohl v příštím kole do vesnic?`}</div>${P.map((p, i) => `<div class="wh-vrow"><b>${p.name}</b> <small>(${A.what === 'lovec' ? (p.gp || 0) + ' GB' : p.gold + ' 🪙'})</small> ${!A.who.includes(i) ? `<small>${A.what === 'lovec' ? 'nemá 2 GB' : 'nemá 3 🪙'}</small>` : A.set[i] != null ? (A.set[i] ? '✔ platí' : '✖ neplatí') : wheelCan('toggle', i) ? `<button class="btn btn-gold btn-sm wh-tg" data-i="${i}" data-v="1">${A.what === 'lovec' ? 'Zaplatit 2 GB' : 'Zaplatit 3 🪙'}</button><button class="btn btn-dark btn-sm wh-tg" data-i="${i}" data-v="0">Nezaplatit</button>` : '⏳'}</div>`).join('')}</div>`;
    if (A && A.k === 'item') ask = `<div class="wh-ask"><div>Každý vybere předmět, o který přijde:</div>${A.who.map(i => { const p = P[i]; return `<div class="wh-vrow"><b>${p.name}</b>: ${A.set[i] != null ? '✔ vybráno' : wheelCan('item', i) ? [...(p.equip || []), ...(p.bag || [])].map(id => `<button class="btn btn-dark btn-sm wh-item" data-i="${i}" data-v="${id}">${ITEM_BY_ID[id] ? ITEM_BY_ID[id].name : id}${(p.equip || []).includes(id) ? ' <small>(nasazeno)</small>' : ''}</button>`).join('') : '⏳'}</div>`; }).join('')}</div>`;
    if (A && A.k === 'dice') { const nx = A.order.find(j => A.rolls[j] == null);
      ask = `<div class="wh-ask"><div>Kostka ledu – hází se postupně (4–6 nic, 1–3 zamrzne):</div>${A.order.map(i => `<div class="wh-vrow"><b>${P[i].name}</b>: ${A.rolls[i] != null ? `🎲 ${A.rolls[i]} ${A.rolls[i] <= 3 ? '🧊 zamrzl' : '✔'}` : i === nx ? (wheelCan('roll', i) ? `<button class="btn btn-gold btn-sm wh-roll" data-i="${i}">🎲 Hodit</button>` : '⏳ hází…') : '…'}</div>`).join('')}</div>`; }
    side = `<div class="wh-res ${w.good ? 'good' : 'bad'}"><img src="${ASSETS_W(w.img)}" alt=""><div><b>${w.n}</b><small>${w.good ? '😡 Ledový král zuří – dobré pro vás' : '😂 Ledový král se směje – špatné pro vás'}</small><p>${w.d}</p></div></div>${ask}${W.sum.length ? `<ul class="wh-sum">${W.sum.map(t => `<li>${t}</li>`).join('')}</ul>` : ''}
      ${W.stage === 'res' ? (wheelCan('ok') ? '<button class="btn btn-gold" id="wh-ok">✔ Pokračovat</button>' : wait(by.name)) : ''}`; }
  o.className = 'wheel-ov' + (anim ? ' spinning' : '') + (show ? ' stopped' : '');
  o.innerHTML = `<div class="wh-box"><div class="wh-title">🎡 Kolo osudu Ledového krále · konec kola ${W.round}</div>
    <div class="wh-wheel"><img class="wh-base" src="${ASSETS_W(WHEEL_IMG.base)}" alt=""><img class="wh-ring" src="${ASSETS_W(WHEEL_IMG.ring)}" alt="" style="transform:rotate(${rotNow}deg)"><div class="wh-head ${head}"><img src="${ASSETS_W(WHEEL_IMG.head)}" alt="Ledový král"></div><div class="wh-pin"></div><div class="wh-hl${show ? ' on' : ''}"></div></div>
    <div class="wh-side">${side}</div></div>`;
  const q = s => o.querySelector(s), qa = s => o.querySelectorAll(s);
  if (q('#wh-spin')) q('#wh-spin').onclick = () => wheelAct('spin');
  if (q('#wh-ok')) q('#wh-ok').onclick = () => wheelAct('ok');
  qa('.wh-vote').forEach(b => b.onclick = () => wheelAct('vote', +b.dataset.i, +b.dataset.v));
  qa('.wh-tg').forEach(b => b.onclick = () => wheelAct('toggle', +b.dataset.i, b.dataset.v === '1'));
  qa('.wh-item').forEach(b => b.onclick = () => wheelAct('item', +b.dataset.i, b.dataset.v));
  qa('.wh-roll').forEach(b => b.onclick = () => wheelAct('roll', +b.dataset.i, 0));
  if (W.spin && wheelAnimN !== W.spin.n && !wheelAnimT) wheelAnimate(W.spin);
}
const ASSETS_W = p => p; // build nahradí cesty k obrázkům za data URI
// ---------- NPC KARTY (fáze na konci tahu, po pochodech a akcích lokací) ----------
const NPC = window.GS_NPC || [];
const NPC_BY_ID = Object.fromEntries(NPC.map(c => [c.id, c]));
const FEMALE = new Set(HEROES.filter(h => h.sex === 'f' || h.female).map(h => h.id));
const heroSex = p => { const id = typeof p === 'string' ? p : (p && p.hero); const h = (id && heroById(id)) || (id && HEROES.find(x => x.id === id)) || {}; return (h.sex === 'f' || h.female || FEMALE.has(id)) ? 'f' : 'm'; };
const NPC_KIND = { boj: { n: 'Boj', ic: '⚔️' }, charisma: { n: 'Charisma', ic: '💬' }, magie: { n: 'Magie', ic: '🔮' } };
const npcStatKey = (p, kind) => kind === 'boj' ? combatKey(p) : kind === 'charisma' ? 'cha' : 'int';
const NPC_DIFF = 6, NPC_DIFF_BOSS = 8; // v11: + (level − 1) – úkoly rostou s hrdinou; na kostce aspoň 3
const npcDiff = (p, boss) => (boss ? NPC_DIFF_BOSS : NPC_DIFF) + Math.min(MAX_LEVEL, p.level || 1) - 1;
// Odměny (prozatímní): Grumpstone body jen za bossy a výjimečné cestovní úkoly.
const REW_OK = boss => boss ? { g: 3, xp: 4, gp: isFrozen() ? 0 : 2 } : { g: 1, xp: 2, gp: 0 }; // v11: zlato ~−35 % (dřív 4 / 2)
function heroStat(p, kind) { return stat(p, npcStatKey(p, kind)); }
function ensureDeck() {
  if (!S.npcDeck || !S.npcDeck.length) {
    const fresh = !S.npcDeck;
    S.npcDeck = shuffle(NPC.map(c => c.id)); S.npcDiscard = [];
    if (!fresh) addLog('🃏 Balíček NPC karet byl vyčerpán a znovu zamíchán.', true);
  }
}
// v42/v43: pokračování příběhů – když už padla předchozí karta, další díl má šanci přijít hned
const NPC_SEQS = [{ after: 138, id: 143, p: 0.5 }, { after: 143, id: 159, p: 0.5 }, { after: 139, id: 158, p: 0.5 }, { after: 153, id: 156, p: 0.25 }, { after: 146, id: 157, p: 0.25 }];
const NPC_LOC_P = 0.35; // v43: karty s afinitou k místu (c.loc = typy/ID lokací) přijdou na „své“ lokaci častěji
const npcLocFits = (c, l) => !!(c && c.loc && l && (c.loc.includes(l.type) || c.loc.includes(l.id)));
function drawNpc() { ensureDeck();
  const disc = S.npcDiscard || [];
  for (const q of NPC_SEQS) { const at = S.npcDeck.indexOf(q.id);
    if (at >= 0 && disc.includes(q.after) && Math.random() < q.p) { S.npcDeck.push(...S.npcDeck.splice(at, 1)); return npcTake(); } }
  const l = S.players && cur() ? BY_ID[cur().loc] : null;
  if (l && Math.random() < NPC_LOC_P) { for (let i = S.npcDeck.length - 1; i >= Math.max(0, S.npcDeck.length - 12); i--) if (npcLocFits(NPC_BY_ID[S.npcDeck[i]], l)) { S.npcDeck.push(...S.npcDeck.splice(i, 1)); break; } }
  return npcTake(); }
function npcTake() { const id = S.npcDeck.pop(); S.npcDiscard.push(id); return id; }
function endTurn() {
  if (finaleBlock()) return;
  if (S.combat) { toast('Nejdřív dokonči souboj.'); openCombat(); return; }
  if (S.pending) { toast('Nejdřív dokonči hod kostkou.'); openPanel(S.pending.loc); return; }
  if (S.evq) { maybeEvq(); return; }
  if (S.charm) return charmEnd(); // v32: konec uhranutí – NPC karta ani nic dalšího se cíli nevyhodnocuje
  if (kingCan(cur())) { S.evq = { k: 'king', pi: S.cur, loc: KING_LOC }; save(); renderAll(); maybeEvq(); return; } // v31 Král má plné zuby: volba před koncem tahu
  if (S.npcOn === false || !NPC.length) return passTurn();
  if (!S.npc) { closePanel(true); S.npc = { id: drawNpc(), pick: null, res: null }; addLog(`🃏 ${cur().name} potkává NPC: ${NPC_BY_ID[S.npc.id].name}.`);
    if (eventFx('mayor_msg') && (S.event.msg || []).includes(S.cur) && !evArr('msgDone').includes(S.cur)) { S.event.msgDone.push(S.cur); S.npcMore = 2; addLog(`📜 Starostův vzkaz: ${cur().name} dostává 2 NPC příběhy navíc.`); }
    save(); }
  openNpc();
}
function openNpc() {
  const c = NPC_BY_ID[S.npc.id], p = cur(); if (!c) { S.npc = null; return passTurn(); }
  $('npc-img').src = c.image; $('npc-img').alt = c.name;
  $('npc-name').textContent = c.name;
  $('npc-title').innerHTML = (c.title || '') + (c.is_boss ? ' <span class="npc-boss">BOSS</span>' : '');
  $('npc-story').textContent = c.story;
  const bardHere = c.bard_note && ['finn', 'laurencio'].includes(p.hero); // v43: bardi u Dragona a Vorla
  const sp = (c.special ? `<div>${c.cl ? '' : '⚠️ '}${c.special}</div>` : '') + (c.spoiler ? `<div class="npc-spoiler">😈 <b>SPOILER ALERT:</b> ${c.spoiler}</div>` : '') + (bardHere ? `<div class="npc-bard">🎻 ${c.bard_note}</div>` : '');
  $('npc-special').innerHTML = sp;
  $('npc-special').classList.toggle('hidden', !sp);
  $('npc-who').textContent = S.bedTurn ? `🛏️ ${p.name} (${heroById(p.hero).name}) si v posteli v krčmě čte příběh:` : `${p.name} (${heroById(p.hero).name}) na konci tahu potkává:`;
  renderNpcChoices(); renderNpcStage();
  $('npc').classList.remove('hidden');
}
function npcOptions(c, p) {
  const list = (c.cl ? Object.keys(c.choices) : ['boj', 'charisma', 'magie']).map(k => ({ key: k, kind: k, ...c.choices[k] })); // v52: karty Oblačného města mají 6 voleb (A/B/C × karma)
  if (c.extra && (c.extra.who === 'all' || heroById(p.hero).side === 'good'))
    list.push({ key: 'extra', kind: c.extra.stat, mode: 'dice', text: c.extra.label, success: c.extra.success, fail: c.extra.fail, karma: c.extra.karma, boss: true, extra: true });
  return list;
}
// v38: genderové varianty textu – text_female pro hrdinky, text_male pro hrdiny (Maruna Vrbová)
function npcText(o, p) { const f = heroSex(p) === 'f'; return (f && o.text_female) ? o.text_female : (!f && o.text_male) ? o.text_male : o.text; }
function renderNpcChoices() {
  const c = NPC_BY_ID[S.npc.id], p = cur(), box = $('npc-choices'); box.innerHTML = '';
  npcOptions(c, p).forEach(o => {
    const k = NPC_KIND[o.kind], d = npcDice(p, o, c), sk = d.sk, st = d.st, diff = d.diff;
    const txt = npcText(o, p);
    const how = o.mode === 'dice' ? npcDiffLine(p, o, c) : '🤔 Rozhodnutí: vybereš ze 2 možností'; // v81: bez číselného prahu
    const b = el('button', 'npc-ch ' + o.kind + (o.extra ? ' extra' : '') + (S.npc.pick === o.key ? ' sel' : ''),
      `<div class="npc-ch-h">${k.ic} ${o.extra ? 'Zvláštní volba – ' + k.n : k.n}${o.qtitle ? ` – <span class="npc-qt">${o.qtitle}</span>` : ''}</div><div class="npc-ch-t">${txt}</div><div class="npc-ch-f">${how}${o.quest ? '<br>📜 Po úspěchu lze přijmout cestovní úkol' : ''}</div>`);
    b.dataset.key = o.key; b.dataset.mode = o.mode;
    b.disabled = !!S.npc.pick;
    b.onclick = () => npcPick(o.key);
    box.appendChild(b);
  });
}
// ---- NPC akce (volá je UI i počítačový hráč) ----
const npcCur = () => { const c = NPC_BY_ID[S.npc.id]; return { c, p: cur(), o: S.npc.pick ? npcOptions(c, cur()).find(x => x.key === S.npc.pick) : null }; };
// v25 Kája: bojové postavy splnily charismatický úkol příliš snadno (Specializace z předmětů se přičítala i k cizí vlastnosti, assassini mají Charismu 2).
// Charisma mimo obor (Charisma není hlavní vlastnost hrdiny): Specializace se nepočítá a obtížnost +1 (CHA_OFF).
const CHA_OFF = 1;
const chaOff = (p, o) => o.kind === 'charisma' && !isMain(p, 'cha');
function npcDice(p, o, c) { const sk = npcStatKey(p, o.kind), off = chaOff(p, o); return { sk, off, st: stat(p, sk), bl: p.blessing ? 1 : 0, diff: npcDiff(p, c.is_boss || o.boss) + (off ? CHA_OFF : 0) + (c.diff_mod || 0), sp: off ? 0 : stat(p, 'spec'), fe: hasStatus(p, 'fear') ? 1 : 0 }; }
// v81 (Kája): příběhové úkoly bez číselného prahu – místo „potřebuješ X a víc“ se ukazuje obtížnost slovně a odměna.
// Pravidla hodu zůstávají stejná (6 vždy úspěch, 1–2 vždy neúspěch, jinak hod + vlastnosti ≥ obtížnost), takže vyvážení se nemění.
function npcChance(p, o, c) { const d = npcDice(p, o, c), s = d.st + d.sp + d.bl - d.fe; let k = 0; for (let r = 1; r <= 6; r++) if (r === 6 || (r >= MIN_DIE && r + s >= d.diff)) k++; return k; } // počet úspěšných stran kostky z 6
function npcDiffWord(k) { return k >= 5 ? ['Snadný', '☠'] : k >= 3 ? ['Střední', '☠☠'] : k === 2 ? ['Těžký', '☠☠☠'] : ['Velmi těžký', '☠☠☠☠']; }
function npcRewardOf(c, o) { return o.rew || REW_OK(!!(c.is_boss || o.boss)); }
function npcDiffLine(p, o, c) {
  const [w, sk] = npcDiffWord(npcChance(p, o, c)), rw = rewardText(npcRewardOf(c, o)), d = npcDice(p, o, c);
  return `<span class="npc-diff npc-diff-${w === 'Snadný' ? 'e' : w === 'Střední' ? 'm' : 'h'}">🎲 Obtížnost: <b>${w}</b> <span class="npc-skulls" aria-hidden="true">${sk}</span></span>${rw.length ? ` · 🎁 Odměna: ${rw.join(', ')}` : ''}${d.off ? ' <span class="npc-off">(mimo obor: těžší, bez Spec.)</span>' : ''}`;
}
function npcPick(key) { if (!S.npc || S.npc.pick || S.npc.res) return; S.npc.pick = key;
  const o = npcOptions(NPC_BY_ID[S.npc.id], cur()).find(x => x.key === key); if (o && o.mode !== 'dice' && o.options) S.npc.ord = shuffle(o.options.map((_, i) => i)); // v27: textové volby v náhodném pořadí (správná není vždy nahoře)
  save(); renderNpcChoices(); renderNpcStage(); }
function npcRoll(v) { if (!S.npc || S.npc.res || S.npc.hideAsk) return; const { c, p, o } = npcCur(); if (!o || o.mode !== 'dice') return; const d = npcDice(p, o, c); useFear(p); npcRollDone(o, d.st + d.sp + d.bl - d.fe, d.diff, v); }
function npcHide(yes) { const A = S.npc && S.npc.hideAsk; if (!A) return; const { o } = npcCur(); S.npc.hideAsk = null; npcResolve(o, A.result, A.karma, A.text, A.dice, yes && stoneReady(cur()) ? 'hide' : 'take'); } // v37 Zyrasha
function npcDecide(i) { if (!S.npc || S.npc.res || S.npc.hideAsk) return; const { o } = npcCur(); if (!o || o.mode === 'dice') return; const op = o.options[i]; S.npc.op = { rew: op.rew, fx: op.fx }; npcResolve(o, op.result, op.karma || 0, `<div class="npc-picked">Zvolil jsi: <i>${op.label}</i></div>${op.outcome}`, false); }
function renderNpcStage() {
  const c = NPC_BY_ID[S.npc.id], p = cur(), stg = $('npc-stage'), cont = $('npc-continue');
  stg.innerHTML = ''; cont.classList.toggle('hidden', !S.npc.res || !!S.npc.offer);
  if (S.npc.res) { stg.innerHTML = S.npc.res; if (S.npc.offer) renderOffer(stg); if (snakeReady(p) && !S.npc.snakeUsed) { const sb = el('button', 'btn npc-snake-btn', '🐍 Hloupý had: Zkusit NPC úkol znovu (jiná volba / nový hod)'); sb.id = 'npc-snake-retry'; sb.onclick = () => npcSnakeRetry(); stg.appendChild(sb); } return; }
  if (S.npc.hideAsk) { const A = S.npc.hideAsk; stg.innerHTML = `<div class="npc-res bad"><div class="npc-res-h">💥 Nepovedlo se</div><div>Hrozí ztráta <b>${A.dmg} ❤️</b>. Zyrasha je rychlá – <b>může se schovat pod kámen</b> a ztrátu zrušit. Kámen pak 2 kola nepůjde použít.</div></div>`;
    const row = el('div', 'npc-opts'), y = el('button', 'btn btn-gold', '🪨 Schovat se pod kámen'); y.id = 'npc-hide-yes'; y.onclick = () => npcHide(true);
    const n = el('button', 'btn btn-dark', `Nechat to být (−${A.dmg} ❤️)`); n.id = 'npc-hide-no'; n.onclick = () => npcHide(false); row.appendChild(y); row.appendChild(n); stg.appendChild(row); return; }
  if (!S.npc.pick) { stg.innerHTML = '<div class="npc-hint">Vyber, jak úkol vyřešíš: <b>Boj</b>, <b>Charisma</b> nebo <b>Magie</b>.</div>'; return; }
  const o = npcOptions(c, p).find(x => x.key === S.npc.pick);
  if (o.mode === 'dice') {
    const { sk, st, bl, diff, sp, fe, off } = npcDice(p, o, c);
    stg.innerHTML = `<div class="npc-hint">${npcDiffLine(p, o, c)}<br>Házíš s vlastností ${STAT_NAME[sk]} <b>${st}</b>${sp ? ` + Specializace <b>${sp}</b>` : ''}${bl ? ' + <b>1</b> (požehnání ze svatyně)' : ''}${fe ? ' − <b>1</b> (strach)' : ''}.${off ? '<br><small class="npc-off">💬 Charisma mimo tvůj obor: úkol je těžší a Specializace z předmětů se nepočítá.</small>' : ''}<br><small>O úspěchu rozhodne hod kostkou – čím těžší úkol, tím menší šance. Šestka uspěje vždy, 1 nebo 2 vždy selže. Obtížnost roste s levelem.</small></div>`;
    stg.appendChild(makeDie({ id: 'npc-roll', wrapId: 'npc-die', label: '👆 Klepni na kostku a hoď!', onRoll: v => npcRoll(v) }));
  } else {
    stg.appendChild(el('div', 'npc-hint', 'Rozhodni se – výsledek uvidíš až po volbě:'));
    const row = el('div', 'npc-opts');
    const ord = (S.npc.ord && S.npc.ord.length === o.options.length) ? S.npc.ord : o.options.map((_, i) => i);
    ord.forEach(i => { const op = o.options[i];
      const b = el('button', 'btn btn-dark npc-opt', op.label); b.dataset.i = i;
      b.onclick = () => npcDecide(i);
      row.appendChild(b);
    });
    stg.appendChild(row);
  }
}
function npcRollDone(o, st, diff, roll) {
  const tot = roll + st, ok = roll === 6 || (roll >= MIN_DIE && tot >= diff);
  const why = roll === 6 ? 'šestka uspěje vždy' : roll < MIN_DIE ? `na kostce padlo jen ${roll} – tak nízký hod vždy selže` : ok ? 'hod spolu s tvými vlastnostmi stačil' : 'hod spolu s tvými vlastnostmi nestačil'; // v81
  const line = `<div class="npc-roll-line">🎲 Padlo <b>${roll}</b> (${why}) → ${ok ? '<b class="ok">ÚSPĚCH</b>' : '<b class="ko">NEÚSPĚCH</b>'}</div>`;
  npcResolve(o, ok ? 'good' : 'bad', ok ? (o.karma || 0) : 0, line + (ok ? o.success : o.fail), true);
}
function rewardText(r) {
  const a = []; if (r.g) a.push(`+${r.g} 🪙`); if (r.gem) a.push(`+${r.gem} 💎`); if (r.xp) a.push(`+${r.xp} zk.`); if (r.gp) a.push(`+${r.gp} Grumpstone ${r.gp === 1 ? 'bod' : 'body'}`); return a;
}
function giveReward(p, r) { p.gold += r.g || 0; if (r.gem) p.gems = (p.gems || 0) + r.gem; /* v58 Cech úkolů v Oblačném městě */ p.gp += (isFrozen() && !r.gbOk) ? 0 : (r.gp || 0); // v39: v Zmrzlém kraji GB podle fzBossGb
  checkFinale(p); return addXp(p, r.xp || 0); }
function npcResolve(o, result, karma, text, dice, hide) {
  const c = NPC_BY_ID[S.npc.id], p = cur(), boss = c.is_boss || o.boss, ch = [];
  if (!S.npc.snap && hide == null) S.npc.snap = { gold: p.gold, xp: p.xp, level: p.level, gp: p.gp, hp: p.hp, karma: p.karma, blessing: p.blessing, restPending: p.restPending, quests: (p.quests || []).map(q => Object.assign({}, q)), status: (p.status || []).map(x => Object.assign({}, x)) };
  if (result === 'bad' && hide == null && stoneReady(p) && npcFailDmg(c, o, dice) > 0) { // v37 Zyrasha: ztráta ❤️ hrozí – nabídne schování pod kámen (výsledek se dopočítá po odpovědi)
    S.npc.hideAsk = { result, karma, text, dice: !!dice, dmg: npcFailDmg(c, o, dice) }; save(); renderNpcStage(); return; }
  if (dice && p.blessing) { p.blessing = false; ch.push('požehnání využito'); }
  if (rumorOn(p, 'podvodnik')) { const g = Math.min(RUMOR_NPC, p.gold); p.gold -= g; ch.push(`🃏 pomluva Podvodník: −${g} 🪙`); addLog(`🃏 Pomluva „Podvodník“: ${p.name} musí při NPC kartě zaplatit ${g} 🪙 navíc.`); } // v31
  let lv = '';
  const canQuest = result === 'good' && o.quest && (p.quests || []).length < 3;
  if (canQuest) {
    // odměna se vyplatí až podle volby: přijmout úkol, nebo vzít odměnu hned
    const q = makeQuest(p, o.quest.targets, o.quest.goal, c.name, null, true);
    S.npc.offer = { boss, gp: o.quest.gp, target: q.target, dist: q.dist, goal: o.quest.goal, task: o.quest.task, cl: o.quest.cl, path: o.quest.path, kr: o.quest.kr };
  } else if (result === 'good') { const pk = (!dice && S.npc.op) || {}, r = pk.rew || o.rew || REW_OK(boss); lv = giveReward(p, r); ch.push(...rewardText(r)); // v43: vlastní odměna karty
    const fx = pk.fx || o.fx; if (fx) { if (fx.blessing) { p.blessing = true; ch.push('🗿 požehnání (+1 k příštímu hodu)'); } if (fx.status) { addStatus(p, fx.status[0], fx.status[1]); ch.push(`${STATUS[fx.status[0]].ic} ${STATUS[fx.status[0]].n} (háček)`); } } }
  else if (result === 'neutral') { lv = giveReward(p, { g: 1, xp: 1 }); ch.push('+1 🪙', '+1 zk.'); }
  else {
    let dmg = npcFailDmg(c, o, dice);
    if (hide === 'hide') { p.stoneAt = S.round + STONE_CD; p.stoneUsed = (p.stoneUsed || 0) + 1; text += `<div class="npc-res good">🪨 <b>Zyrasha se schovala pod kámen</b> – ztráta ${dmg} ❤️ se ruší. Kámen je znovu k dispozici v kole ${p.stoneAt}.</div>`; ch.push(`🪨 pod kamenem: 0 ❤️ (zrušeno −${dmg})`); addLog(`🪨 ${p.name} se schovala pod kámen a zrušila ztrátu ${dmg} ❤️ (další kámen v kole ${p.stoneAt}).`); }
    else { const b = p.hp; p.hp = Math.max(0, p.hp - dmg); ch.push(`−${b - p.hp} ❤️`); }
  }
  if (karma) { p.karma += karma; ch.push(`${karma > 0 ? '+' : '−'}1 ☯️ karma`); }
  let extra = lv;
  if (p.hp <= 0) {
    p.restPending = true;
    addLog(`☠️ ${p.name} klesl po setkání s NPC na 0 životů – odpočinek proběhne na začátku jeho příštího tahu.`);
    extra += '<div class="ko">☠️ Klesl jsi na 0 životů! Na začátku příštího tahu odpočíváš (přijdeš o 1 pochod).</div>';
  }
  const cls = result === 'good' ? 'good' : result === 'neutral' ? 'neutral' : 'bad';
  const head = { good: '✨ Povedlo se', neutral: '😐 Napůl', bad: '💥 Nepovedlo se' }[cls];
  S.npc.res = `<div class="npc-res ${cls}"><div class="npc-res-h">${head}</div><div>${text}</div><div class="npc-rew">${ch.join(' · ') || (canQuest ? '' : 'Bez odměny')}</div>${extra}</div>`;
  addLog(`🃏 ${c.name} – ${NPC_KIND[o.kind].n} (${dice ? 'hod' : 'rozhodnutí'}): ${head.slice(2).trim()}. ${ch.join(', ')}.`);
  renderAll(); save(); renderNpcStage();
}
function offerRewards(f) { const now = REW_OK(f.boss); return { now, later: { g: now.g + 1, xp: now.xp + 2, gp: now.gp + (f.gp ? 1 : 0) } }; }
function npcQuest(accept) {
  const f = S.npc && S.npc.offer; if (!f) return; const p = cur(), c = NPC_BY_ID[S.npc.id], { now, later } = offerRewards(f);
  if (isCloud()) { clNpcQuest(accept, f, p, c); S.npc.offer = null; renderAll(); save(); renderNpcStage(); return; } // v52
  if (accept) {
    const lv = giveReward(p, { g: 1, xp: 1 });
    p.quests = p.quests || [];
    p.quests.push({ id: Date.now() + '' + rnd(1000), npc: c.name, goal: f.goal, target: f.target, reward: later });
    addLog(`📜 ${p.name} přijal úkol „${f.goal}“ → ${BY_ID[f.target].name}.`);
    S.npc.res += `<div class="npc-res good">📜 Úkol přijat: <b>${f.goal}</b> → <b>${BY_ID[f.target].name}</b>. Záloha +1 🪙, +1 zk.${lv}</div>`;
  } else {
    const lv = giveReward(p, now);
    addLog(`🃏 ${p.name} odmítl cestovní úkol a bere odměnu hned (${rewardText(now).join(', ')}).`);
    S.npc.res += `<div class="npc-res good">💰 Odměna hned: <b>${rewardText(now).join(' · ')}</b>${lv}</div>`;
  }
  S.npc.offer = null; renderAll(); save(); renderNpcStage();
}
function renderOffer(stg) {
  if (isCloud()) return clRenderOffer(stg); // v52
  const f = S.npc.offer, { now, later } = offerRewards(f);
  const box = el('div', 'npc-offer', `<div class="npc-offer-h">📜 Cestovní úkol: <b>${f.goal}</b> → <b>${BY_ID[f.target].name}</b> (${f.dist} ${f.dist === 1 ? 'pochod' : f.dist < 5 ? 'pochody' : 'pochodů'})</div>
    <div>Přijmeš-li úkol, dostaneš hned zálohu <b>+1 🪙, +1 zk.</b> a po příchodu na místo <b>${rewardText(later).join(', ')}</b>. Úkol je nepovinný – nic se nestane, když ho nesplníš.</div>`);
  const row = el('div', 'npc-opts');
  const a = el('button', 'btn btn-gold', '📜 Přijmout úkol'); a.id = 'npc-quest-accept'; a.onclick = () => npcQuest(true);
  const d = el('button', 'btn btn-dark', `💰 Odměnu hned (${rewardText(now).join(', ')})`); d.id = 'npc-quest-decline'; d.onclick = () => npcQuest(false);
  row.appendChild(a); row.appendChild(d); box.appendChild(row); stg.appendChild(box);
}
function finishNpc() { if (S.npc && S.npc.offer) return;
  if (S.npcMore > 0 && S.npc && S.npc.res) { S.npcMore--; S.npc = { id: drawNpc(), pick: null, res: null, bonus: true }; addLog(`${S.bedTurn ? '🛏️ Zalezli do peřin – další příběh' : '📜 Starostův vzkaz – další NPC'} pro ${cur().name}: ${NPC_BY_ID[S.npc.id].name}.`); save(); openNpc(); return; }
  $('npc').classList.add('hidden'); S.npc = null; passTurn(); }

// ---------- CESTOVNÍ ÚKOLY ----------
function distances(from) {
  const D = { [from]: 0 }, q = [from];
  while (q.length) { const a = q.shift(); ADJ[a].forEach(b => { if (D[b] == null) { D[b] = D[a] + 1; q.push(b); } }); }
  return D;
}
// targets: id míst nebo typy lokací; vybere cíl ve vzdálenosti 2–4 pochodů (jinak nejbližší)
function makeQuest(p, targets, goal, npc, reward, dry) {
  if (isCloud()) targets = clQuestTargets(targets, p); // v52
  const D = distances(p.loc);
  let cand = PLACES.filter(x => x.id !== p.loc && (targets.includes(x.id) || targets.includes(x.type)));
  if (!cand.length) cand = PLACES.filter(x => isSettlement(x) && x.id !== p.loc);
  const pref = cand.filter(x => D[x.id] >= 2 && D[x.id] <= 4);
  let t;
  if (pref.length) t = pick(pref);
  else { const m = Math.min(...cand.map(x => D[x.id])); t = pick(cand.filter(x => D[x.id] === m)); }
  const q = { id: Date.now() + '' + rnd(1000), npc, goal, target: t.id, dist: D[t.id], reward };
  if (!dry) { p.quests = p.quests || []; p.quests.push(q); }
  return q;
}
// v11: vzácně (10 %) splněný úkol naučí hrdinu něco nového: +1 hlavní vlastnost.
const QUEST_STAT_CHANCE = 0.1; let FORCE_QSTAT = null;
function questStatBonus(p) {
  const hit = FORCE_QSTAT != null ? FORCE_QSTAT : Math.random() < QUEST_STAT_CHANCE; FORCE_QSTAT = null; if (!hit) return '';
  const k = pick(TRAIN_ALLOW[roleOf(p)]); p.train[k] = (p.train[k] || 0) + 1; addLog(`✨ ${p.name} se na cestě něco naučil: +1 ${STAT_NAME[k]}.`);
  return `<br>✨ <b>Vzácné: +1 ${STAT_NAME[k]}</b> – cesta tě něco naučila.`;
}
function completeQuests(p) {
  if (isCloud()) return clCompleteQuests(p); // v52: cíl → zpět za zadavatelem → odměna a +1 úroveň
  const done = (p.quests || []).filter(q => q.target === p.loc); if (!done.length) return '';
  p.quests = p.quests.filter(q => q.target !== p.loc);
  return done.map(q0 => {
    const q = Object.assign({}, q0, { reward: halfR(q0.reward) }); // v31 Drakobijec: poloviční odměna za úkol
    const tl = orcFx('zbehle_tlupy'), noPay = !!(tl && !tl.helped.length && q.reward && q.reward.g); // v29 Zběhlé tlupy: dokud nikdo nepomohl vesničanům, úkoly se nevyplácejí
    const lv = giveReward(p, noPay ? Object.assign({}, q.reward, { g: 0 }) : q.reward);
    if (noPay) addLog(`🔥 Zběhlé tlupy orků: za úkol „${q.goal}“ nikdo nezaplatil – vesničanům zatím nikdo nepomohl (−${q.reward.g} 🪙 odměny).`);
    const bonus = questStatBonus(p);
    addLog(`✅ ${p.name} splnil úkol „${q.goal}“ (${q.npc}) v lokaci ${BY_ID[p.loc].name}: ${rewardText(q.reward).join(', ')}${q.reward && q.reward.halved ? ' (🐉 Drakobijec: jen polovina)' : ''}.`);
    return `<div class="quest-done">✅ <b>Úkol splněn:</b> ${q.goal} <small>(${q.npc})</small><br>Odměna: <b>${rewardText(q.reward).join(' · ')}</b>${q.reward && q.reward.halved ? ' <small>(🐉 Drakobijec: jen polovina)</small>' : ''}${lv}${bonus}</div>`;
  }).join('');
}
// Hrdina na 0 životech zůstává na místě; jeden z jeho dvou pochodů padne na odpočinek.
function restHeal(p) {
  const loc = BY_ID[p.loc], b = p.hp;
  let how;
  if ((isSettlement(loc) && (S.abilities[loc.id] || []).includes('krcma')) || (isCloud() && (S.abilities[loc.id] || []).includes('lazne'))) { // v52 Lázně místo krčmy
    if (p.gold >= 1) { p.gold -= 1; p.hp = MAX_HP; how = isCloud() ? `v Lázních za 1Z – plné zdraví` : `v krčmě za 1Z – plné zdraví`; }
    else { p.hp = Math.min(MAX_HP, p.hp + MAX_HP / 2); how = isCloud() ? `v Lázních bez peněz – jen polovina` : `v krčmě bez peněz – jen polovina`; }
  } else { p.hp = Math.min(MAX_HP, p.hp + 1); how = isSettlement(loc) ? (isCloud() ? 'bez lázní – jen 1 život' : 'bez krčmy – jen 1 život') : 'v divočině – jen 1 život'; }
  addLog(`${p.name} odpočívá (Odpočinek, spotřebován 1 pochod) – ${loc.name}, ${how}: životy ${b} → ${p.hp}.`);
  return `😴 <b>Odpočinek</b> (${how}): životy ${b} → <b>${p.hp}</b>. Spotřebován 1 pochod.`;
}
function knockout(p) {
  if (p.hp > 0) return '';
  const fr = frogRevive(p); if (fr) return '<br>' + fr;
  addLog(`☠️ ${p.name} klesl na 0 životů a zůstává v lokaci ${BY_ID[p.loc].name}.`);
  S.canUse = false; S.lock = 'used';
  S.noMount = true;
  if (S.steps < MAXST()) { S.steps++; return '<br><b style="color:#a21">☠️ Klesl jsi na 0 životů!</b><br>' + restHeal(p); }
  p.restPending = true;
  addLog(`${p.name} byl vyčerpán na posledním pochodu – odpočinek proběhne na začátku jeho příštího tahu.`);
  return '<br><b style="color:#a21">☠️ Klesl jsi na 0 životů na posledním pochodu!</b><br>Odpočineš si na začátku příštího tahu (přijdeš o 1 pochod).';
}

// v75 (Kája t1348u): obrázková tlačítka Prozkoumat podle lokace (1–10 jen Klasika/Zmrzlej kraj, ex_cloud jen Oblačné město)
const EXPLORE_IMG_BY_ID = { chram_slunce: 'ex_chram', dul_farunotre: 'ex_dul_les', propast: 'ex_dul_hory', grimfort: 'ex_ruiny', elowen: 'ex_ruiny', krypta: 'ex_ruiny',
  pekelna_brana: 'ex_peklo', vez_kouzla: 'ex_peklo', hranice_stinu: 'ex_peklo', dablova_koruna: 'ex_peklo', draci_sopka: 'ex_sopka',
  jezero_dusi: 'ex_jezero', vodnikova_tun: 'ex_jezero', ostrov_supinakuv: 'ex_more', mlzny_ostrov: 'ex_more', krvavy_utes: 'ex_more', ostrov_prani: 'ex_more' };
const EXPLORE_IMG_BY_TYPE = { forest: 'ex_les', mountain: 'ex_dul_hory', ruin: 'ex_ruiny', water: 'ex_jezero' };
function exploreImgKey(loc) {
  if (isCloud() || (loc && loc.cloud)) return 'ex_cloud';
  if (!loc) return 'ex_obecne';
  if (EXPLORE_IMG_BY_ID[loc.id]) return EXPLORE_IMG_BY_ID[loc.id];
  if (loc.type === 'water' && OFFSHORE.has(loc.id)) return 'ex_more';
  return EXPLORE_IMG_BY_TYPE[loc.type] || 'ex_obecne';
}
window.GS_exploreImgKey = id => exploreImgKey(BY_ID[id]);
// ---------- PANEL LOKACE ----------
function abilitiesOf(p) {
  let l = isSettlement(p) ? S.abilities[p.id] : ['explore'];
  l = l.filter(a => a !== 'ohniste' && a !== 'egg'); // v44: starší uložení mohla mít Ohniště / vajíčko vylosované ve městě – Ohniště přidá jen Zmrzlej kraj níže, vajíčko jen pro Zyrashu
  if (p.type === 'city' && eventFx('city_dark')) l = l.filter(a => a === 'krcma'); // Stíny války: ve městech funguje jen krčma (boss zůstává)
  if (p.type === 'village' && eventFx('village_rubble')) l = ['sutiny'];         // Popel a trosky: ve vesnicích jen Prohledávání sutin
  if (!isCloud() && !(p.type === 'city' && eventFx('city_dark')) && !(p.type === 'village' && eventFx('village_rubble'))) l = [...l, 'zabrat']; // v58: v Oblačném městě bez Zabrat území // v32 Zabrat území – na každé lokaci
  if (l.includes('krcma') && !l.includes('pomluvy') && !(p.type === 'city' && eventFx('city_dark'))) l = [...l, 'pomluvy']; // v31 Pomluvy – všude, kde je krčma (Stíny války: ve městě jen krčma)
  if (CHARM_TYPES.has(p.type)) l = [...l, 'uhranuti']; // v32 Uhranutí – jen přírodní lokace
  if (tadAt(p.id)) l = [...l, 'pulec'];
  if (isFrozen()) { if (fzFrozenAt(p.id)) return []; l = l.filter(a => a !== 'kasarna' && !FZ_OFF.has(a) && !fzCityClosed(p, a)); if (!isSettlement(p) && p.type !== 'water') l = [...l, 'ohniste']; if (guildKnight(p.id)) l = [...l, 'gilda']; } // v38 Zmrzlej kraj (v39: zamrzlá města, cech rytířů)
  if (isCloud()) l = clTerrAbs(p, l.filter(a => a !== 'kasarna')); // v54 + v64
  return bossAt(p.id) ? [...l, 'boss'] : l; }
const tadStat = p => { const k = combatKey(p), a = stat(p, k), b = stat(p, 'int'); return a >= b ? { n: STAT_NAME[k], v: a } : { n: 'Inteligence', v: b }; };
function eventBanner(loc) {
  const b = [], fzb = fzBanner(loc);
  if (loc.type === 'city' && eventFx('city_dark')) b.push('⚔️ <b>Stíny války – město nefunguje</b> (jen krčma; boss tu zůstává)');
  if (loc.type === 'village' && eventFx('village_rubble')) b.push('🔥 <b>Popel a trosky</b> – vesnice vypleněna, jde jen Prohledávání sutin');
  if (loc.type === 'city' && eventFx('city_thieves')) b.push('🗡️ <b>Zloději v ulicích</b> – před akcí lokace hodíš kostkou (1–3 −2 🪙 a −1 ❤️, 4–6 +4 🪙)');
  if (loc.type === 'city' && eventFx('city_tax')) b.push(`👑 <b>Královský výběrčí</b> – každý vstup do města stojí ${cityTax()} 🪙 (bez nich tě nepustí dovnitř ani skrz)`);
  if (loc.type === 'city' && eventFx('city_plague')) b.push('☠️ <b>Černá smrt</b> – každá návštěva města −2 ❤️');
  if (isSettlement(loc) && eventFx('cha_toll')) b.push('🩸 <b>Krvavé účty</b> – postavy s Charismou ≥ 3 tu ztratí 2 ❤️');
  if (isSettlement(loc) && eventFx('cha_feast')) b.push('🎉 <b>Slavnost</b> – postavy s Charismou ≥ 3 dostanou při příchodu 5 🪙 (1× za kolo)');
  if (!forestSafe(loc.id) && eventFx('forest_lure')) b.push('🌲 <b>Lesní svody</b> – kdo tu skončí tah, ztratí 5 ❤️ (min 1) a najde předmět pro svou třídu, nebo 4 🪙');
  if (isSettlement(loc) && eventFx('karma_jail')) b.push('⛓️ <b>Žalář</b> – postavy s karmou −3 a horší tu po vstupu stráví 1 akci lokace ve vězení (1× za kolo)');
  if (eventFx('lucky_dice') && (S.abilities[loc.id] || []).includes('herna')) b.push('🍀 <b>Šťastná kostka</b> – v herně je toto kolo každá výhra dvojnásobná');
  if (loc.type === 'city' && eventFx('neutral_guard')) b.push('🛡️ <b>Podezření</b> – neutrální postavy zastaví stráž (clo 3 🪙, nebo boj)');
  if (loc.type === 'city' && eventFx('tavern_party')) b.push('🍻 <b>Radovánky</b> – kdo sem přijde za jiným hrdinou, stráví s ním noc v krčmě');
  if (eventFx('confession') && (S.abilities[loc.id] || []).includes('zpoved')) b.push('⛪ <b>Zpytování svědomí</b> – tady je zpovědnice');
  if (eventFx('cha_court') && hasKrcma(loc.id)) b.push('💞 <b>Čas na dvoření</b> – tady je krčma: skonči tu tah');
  if (eventFx('mayor_msg') && PORTS.has(loc.id)) b.push('📜 <b>Starostův vzkaz</b> – přístav: tady předáš vzkaz kapitánovi');
  { const c = claimAt(loc.id), ca = claimsNow().find(x => x.loc !== loc.id && S.round === x.from && ADJ[x.loc].has(loc.id));
    if (c) b.push(`🚩 <b>Zabrané území</b> (${S.players[c.by].name}, ${S.round === c.from ? `1. kolo – vstup sem nebo na sousední lokaci: −${CLAIM_FEE} 🪙 pánovi, −${CLAIM_HURT1} ❤️, vystěhování o 2 lokace, příští kolo 1 pochod` : `2. kolo – vstup sem: zavřené akce, −${CLAIM_HURT2} ❤️`})`);
    else if (ca) b.push(`🚩 <b>Sousedí se zabraným územím</b> ${BY_ID[ca.loc].name} (${S.players[ca.by].name}) – toto kolo vstup sem: −${CLAIM_FEE} 🪙 pánovi, −${CLAIM_HURT1} ❤️, vystěhování o 2 lokace, příští kolo 1 pochod`); }
  if (loc.id === KING_LOC && eventFx('king_tired')) b.push(`👑 <b>Král má plné zuby</b> – kdo tu skončí tah, vybere si +${KING_GOLD} 🪙, nebo +1 k hlavní vlastnosti (1× za hrdinu)`);
  if (loc.type === 'village' && eventFx('elections')) b.push(`🗳️ <b>Volby</b> – diplomaté a charismatičtí (Charisma ≥ 3) tu mohou za ${TITLE_PRICE} 🪙 získat šlechtický titul (+${TITLE_INCOME} 🪙 při každém vstupu)`);
  if (tadAt(loc.id)) b.push('🐸 <b>Rybák pulec</b> – řádí tady (souboj = akce lokace)');
  if (eventFx('market_sale') && (S.abilities[loc.id] || []).some(a => ['kovarna', 'trziste', 'cerny_trh', 'alchymista', 'mount', 'knihovna', 'zbrojmistr', 'spolecensky'].includes(a))) b.push('🏷️ <b>Velké tržiště</b> – všechny nákupy zlevněné');
  return (fzb.length ? `<div class="ev-banner fz-banner">${fzb.map(x => `<div>${x}</div>`).join('')}</div>` : '') + (b.length ? `<div class="ev-banner">${b.map(x => `<div>🃏 ${x}</div>`).join('')}</div>` : '');
}

function openPanel(id) {
  panelLoc = id; selAbility = null; selOpt = null;
  renderPanel();
  $('panel').classList.remove('hidden'); $('panel-backdrop').classList.remove('hidden');
}
function closePanel(silent) {
  panelLoc = null; lastResult = null;
  $('panel').classList.add('hidden'); $('panel-backdrop').classList.add('hidden');
  if (!silent && S && S.steps >= MAXST() && !S.canUse && !S.pending && !S.combat) { toast('Pochody vyčerpány – na tahu je další hráč.'); setTimeout(endTurn, 700); }
}

function renderPanel() {
  const loc = BY_ID[panelLoc], p = cur();
  const isHere = p.loc === loc.id;
  const adj = !!moveKind(p, loc.id), seaW = !isHere ? seaWhy(p, loc.id) : null;
  const ic = $('panel-icon');
  ic.className = 'panel-icon token ' + (isSettlement(loc) ? loc.type : 'wild ' + loc.type);
  ic.innerHTML = `<span class="ic" style="font-size:30px">${iconOf(loc)}</span>`;
  $('panel-name').textContent = loc.name;
  const neigh = [...ADJ[loc.id]].map(i => BY_ID[i].name);
  $('panel-type').textContent = (loc.tl || TYPE_LABEL[loc.type]) + (isHere ? ' · tady stojíš' : '');
  const rsp = !bossAt(loc.id) && bossRespawnAt(loc.id);
  $('panel-desc').innerHTML = (loc.desc ? loc.desc + '<br>' : '') + `<small>Sousedí s: ${neigh.join(', ')}</small>` +
    eventBanner(loc) + (rsp ? `<div class="boss-back">💀 ${rsp.name} tu byl poražen (${S.bosses[rsp.id].by || 'hrdina'}) – <b>vrátí se v kole ${S.bosses[rsp.id].back}</b>.</div>` : '');

  // stav
  const stEl = $('panel-status');
  let usable = false;
  if (isHere) {
    if (S.canUse) { usable = true; stEl.className = 'panel-status ok'; stEl.innerHTML = isSettlement(loc) ? 'Vyber jednu schopnost lokace a potvrď zeleným ✔.' : 'Můžeš toto místo prozkoumat – vyber kartu a potvrď ✔.';
      if (!S.dayStay && mountTurn()) stEl.innerHTML += mountNote();
      if (S.dayStay) stEl.innerHTML = `☀️ <b>Přečkáváš den</b> – můžeš tu využít ještě <b>${S.dayLeft}</b> ${S.dayLeft === 1 ? 'schopnost' : 'různé schopnosti'} lokace${(S.dayDone || []).length ? ' (jinou než předtím)' : ''}.`; }
    else if (S.lock === 'start' && isDayFor(p)) { stEl.className = 'panel-status day'; stEl.innerHTML = `${DAY_NOTE}.<br><small>„☀️ Přečkat den tady“ = vzdáš se pochodů a využiješ tu 2 různé schopnosti. Pochod nebo plavba stojí 1 ❤️ (jednou za kolo).</small>`; }
    else if (S.lock === 'mount') { stEl.className = 'panel-status lock'; stEl.innerHTML = `🐾 Sem jsi dojel krokem navíc na mountovi (${mountName(cur())}) – <b>obě akce lokací (${MOUNT_USES}/${MOUNT_USES}) jsi v tomto kole už využil</b>.`; }
    else if (S.lock === 'jail') { stEl.className = 'panel-status lock'; stEl.innerHTML = '⛓️ Žalář: jednu akci lokace jsi strávil ve vězení – tady už nic nevyhodnotíš. Pokračuj v pochodu.'; }
    else if (S.lock === 'cap') { stEl.className = 'panel-status lock'; stEl.innerHTML = `Limit akcí lokací pro toto kolo je vyčerpán (${usesCap()}/${usesCap()}).`; }
    else if (S.lock === 'hitch') { stEl.className = 'panel-status lock'; stEl.innerHTML = '🛶 Nouzový stop = zdržení. Akci lokace jsi v tomto tahu už využil, tady ji použít nelze.'; }
    else if (S.lock === 'bed') { stEl.className = 'panel-status lock'; stEl.innerHTML = '🛏️ <b>Zalezli do peřin</b> – toto kolo ležíš v krčmě: žádný pochod ani akce lokace, jen 2 příběhy (NPC) a pak plné životy.'; }
    else if (S.lock === 'start') { stEl.className = 'panel-status lock'; stEl.innerHTML = 'Tah začínáš tady – schopnost lokace použiješ až po pochodu na další lokaci.'; }
    else if (S.dayStay) { stEl.className = 'panel-status day'; stEl.innerHTML = `☀️ Den přečkán – obě schopnosti lokace jsi využil (${(S.dayDone || []).map(x => x === 'pvp' ? 'souboj' : x === 'drain' ? 'vysátí duše' : (ABILITIES[x] || {}).name || x).join(' + ')}). Ukonči tah.`; }
    else { stEl.className = 'panel-status lock'; stEl.innerHTML = 'Tady už jsi schopnost využil – pokračuj v pochodu.' + (S.lock === 'stayed' ? '<br><small>(Zůstal jsi na místě, takže druhou schopnost tu použít nelze.)</small>' : ''); }
    if ((S.claimBan || []).includes(loc.id)) { usable = false; stEl.className = 'panel-status lock'; stEl.innerHTML = '🚩 <b>Zabrané území</b> – vstoupil jsi na cizí území: akce lokace tu máš zavřené, pokračuj v pochodu.'; }
    if (S.guardBan === loc.id) { usable = false; stEl.className = 'panel-status lock'; stEl.innerHTML = '🛡️ <b>Podezření</b>: stráž tě v tomto městě k akci lokace nepustí – pokračuj v pochodu.'; }
    if (mustConfess(p)) stEl.innerHTML += (S.abilities[loc.id] || []).includes('zpoved') ? '<div class="mount-note">⛪ Zpytování svědomí: tady je zpovědnice – <b>vyzpovídej se</b> (akce Zpověď), jinak tě čeká žalář.</div>' : '<div class="mount-note">⛪ Zpytování svědomí: musíš toto kolo do zpovědnice (akce Zpověď ve vesnici/městě), jinak celé příští kolo v žaláři.</div>';
    if (msgCan(p)) { const mb = el('button', 'btn btn-gold ev-msg', '📜 Předat vzkaz kapitánovi'); mb.id = 'ev-msg'; mb.title = 'Starostův vzkaz – nestojí akci lokace; na konci tahu 2 NPC příběhy navíc'; mb.onclick = ev => { ev.stopPropagation(); deliverMsg(); }; stEl.appendChild(mb); }
  } else {
    stEl.className = 'panel-status';
    stEl.innerHTML = adj && S.steps < MAXST() ? `Jen prohlížíš. Pochodem sem se dostaneš (zbývá ${MAXST() - S.steps} ${MAXST() - S.steps === 1 ? 'pochod' : 'pochody'}).`
      : S.steps >= MAXST() ? 'Jen prohlížíš – pochody pro toto kolo máš vyčerpané.' : seaW ? 'Jen prohlížíš. ' + seaW : 'Jen prohlížíš – sem se jedním pochodem nedostaneš.';
    if (adj && S.steps < MAXST() && moveKind(p, loc.id) === 'tunnel') stEl.innerHTML += `<br><small>🕳️ Podzemní chody: prokopeš se sem jedním pochodem pod lokací ${BY_ID[tunnelVia(p, loc.id)].name} (tam se nic nevyhodnocuje – akce jen tady v cíli).</small>`;
    if (adj && S.steps < MAXST() && moveKind(p, loc.id) === 'swim') stEl.innerHTML += '<br><small>🐸🌊 Plavání: přes vodu sem doplaveš zdarma jako obyčejným pochodem (bez lodi; jen do sousední lokace).</small>';
    if (adj && S.steps < MAXST() && moveKind(p, loc.id) === 'hitch') stEl.innerHTML += '<br><small>🛶 Bez peněz: nouzový stop na obchodní lodi – jen tahle sousední mořská lokace, pak tah končí (zdržení).</small>';
    if (ARROW_HEROES.has(p.hero) && !p.ai && !S.arrowUsed && ADJ[p.loc] && ADJ[p.loc].has(loc.id)) {
      const locTg = poisonArrowTargets(p).filter(t => t.loc === loc.id);
      locTg.forEach(t => {
        const ab = el('button', 'btn btn-v70 btn-sm', `🏹 Otrávený šíp → ${t.name} (−${t.kind === 'boss' ? ARROW_BOSS_DMG : ARROW_HERO_DMG} ❤️)`);
        ab.style.marginTop = '6px';
        ab.onclick = ev => { ev.stopPropagation(); usePoisonArrow(t.kind, t.id); };
        stEl.appendChild(ab);
      });
    }
  }
  if (loc.id === p.loc && LAWSUIT_HEROES.has(p.hero) && myTurnNet() && !p.ai && lawsuitReady(p)) {
    const lTg = lawsuitTargets(p);
    lTg.forEach(t => {
      const lb = el('button', 'btn btn-v70 btn-sm', `⚖️ Zažalovat ${t.playerName} (−${t.fee} 🪙 / ${t.scope === 'city' ? 'město' : 'město i ves'})`);
      lb.style.marginTop = '6px';
      lb.onclick = ev => { ev.stopPropagation(); useLawsuit(t.id); };
      stEl.appendChild(lb);
    });
  }

  habPanelButton(loc, p, stEl); // v82
  if (loc.type === 'village' && titleCan(p) && myTurnNet() && !p.ai) { const tb = el('button', 'btn btn-gold ev-title', `👑 Koupit šlechtický titul zde (${TITLE_PRICE} 🪙)`); tb.id = 'ev-title'; // v31 Volby – kterákoli vesnice, nestojí akci ani pochod
    tb.disabled = p.gold < TITLE_PRICE; tb.title = p.gold < TITLE_PRICE ? `Zápisné ${TITLE_PRICE} 🪙 – máš jen ${p.gold}` : `Volby: od teď při každém vstupu do vesnice ${loc.name} +${TITLE_INCOME} 🪙 (do konce hry)`;
    tb.onclick = ev => { ev.stopPropagation(); buyTitle(loc.id); }; stEl.appendChild(tb); }
  if (isCloud()) clPanelExtra(loc, p, stEl); // v54 území, věž, obránci, vysazení oblačníků

  // karty
  const box = $('panel-cards'); box.innerHTML = '';
  abilitiesOf(loc).forEach(aid => {
    const a = ABILITIES[aid];
    const opts = typeof a.options === 'function' ? a.options(p, loc) : a.options;
    const imgKey = aid === 'explore' ? exploreImgKey(loc) : isCloud() && CL_AIMG[aid] ? CL_AIMG[aid] : aid === 'prace' ? (loc.type === 'city' ? 'prace3' : 'prace2') : a.img;
    const text = aid === 'prace' && isCloud() ? 'Práce: +' + CL60.WORK_GOLD + ' 🪙 (ve vesnici i ve městě).' : aid === 'prace' ? (loc.type === 'city' ? 'Práce ve městě: +3 zlaťáky.' : 'Práce ve vesnici: +2 zlaťáky.') : a.text;
    const c = el('div', 'acard');
    c.dataset.ability = aid;
    const bo = aid === 'boss' ? bossAt(loc.id) : aid === 'gilda' ? BOSS_BY_ID[guildKnight(loc.id)] : null; // v39 rytíř v cechu jako karta bosse
    c.innerHTML = bo ? `<img class="boss-art" src="${bo.image}" alt="${bo.name}"><div class="t">${bo.knight ? '🛡️' : '👹'} ${bo.name}</div><div class="e">${bo.desc}${bo.knight ? knightInfoHTML(bo) : bossInfoHTML(bo)}</div>` :
      (imgKey ? `<img src="${ASSETS[imgKey]}" alt="${a.name}">` : `<div class="noimg">${a.icon || iconOf(loc)}</div>`) +
      `<div class="t">${a.name}</div><div class="e">${text}</div>`;
    if (bo) c.classList.add('boss-card');
    if (a.reqText) {
      c.innerHTML += `<div class="req">Vyžaduje: ${a.reqText(p).map(([ok, t]) => `<span class="${ok ? 'met' : ''}" style="color:${ok ? '#a8f0a0' : '#ffb3a8'}">${ok ? '✔' : '✖'} ${t}</span>`).join(', ')}</div>`;
    }
    const cl = a.classLock ? a.classLock(p) : null;
    if (cl) { c.classList.add('cls-lock'); c.innerHTML += `<div class="clslock">🚫 ${cl}</div>`; }
    else if (a.optLock) { const lk = opts.filter(op => a.optLock(p, op.id)); if (lk.length) c.innerHTML += `<div class="clsnote">🚫 ${lk.map(op => op.label).join(', ')}: ${a.optLock(p, lk[0].id)}</div>`; }
    if (opts && usable && selAbility === aid && !cl && !(S.dayStay && (S.dayDone || []).includes(aid))) {
      const o = el('div', 'opts');
      if (!opts.length) o.appendChild(el('span', 'inv-empty', 'Nic tu teď není.'));
      opts.forEach(op => { const lock = a.optLock && a.optLock(p, op.id);
        const b = el('button', (selOpt === op.id ? 'on' : '') + (lock ? ' lockd' : '') + (op.cls ? ' ' + op.cls : ''), (lock ? '🚫 ' : '') + op.label); b.dataset.opt = op.id;
        if (op.title) b.title = op.title;
        if (lock) { b.disabled = true; b.title = lock; }
        b.onclick = ev => { ev.stopPropagation(); if (lock) return; selOpt = op.id; renderPanel(); if (op.item) openItem(op.item, { price: op.price, steal: String(op.id).startsWith('steal:') }); else if (op.clItem || op.clCard) clCardModal(aid, op); /* v60 karty */ }; o.appendChild(b); });
      if (opts.some(op => op.item) || ['kovarna', 'trziste', 'cerny_trh'].includes(aid)) o.insertAdjacentHTML('beforeend', LOCK_NOTE(p));
      c.appendChild(o);
    }
    const dayUsed = S.dayStay && isHere && (S.dayDone || []).includes(aid);
    if (dayUsed) c.innerHTML += '<div class="clsnote">✔ Dnes už využito</div>';
    if (!usable || dayUsed) c.classList.add('dis');
    else if (cl || (a.req && !opts && a.req(p, loc, null))) c.classList.add('blocked');
    if (selAbility === aid) c.classList.add('sel');
    c.onclick = () => {
      if (!usable) { toast(isHere ? (S.lock === 'start' ? 'Nejdřív vyraž na pochod.' : S.lock === 'mount' ? 'S mountem vyhodnotíš za kolo nejvýš 2 akce lokací – obě už jsi využil.' : 'Tady už jsi schopnost využil – pokračuj v pochodu.') : 'Schopnost lze použít jen tam, kde stojíš.'); return; }
      if (selAbility !== aid) { selAbility = aid; selOpt = null; } renderPanel();
    };
    box.appendChild(c);
  });

  const rb = $('panel-result'); rb.classList.toggle('hidden', !lastResult || !isHere); rb.innerHTML = lastResult || '';
  const pend = S.pending && S.pending.loc === loc.id && isHere;
  if (pend) { renderPending(rb); stEl.className = 'panel-status ok'; stEl.innerHTML = S.pending.stage === 'choice' ? 'Rozhodni se:' : '🎲 Klepni na kostku a hoď!'; }

  // potvrzení
  const row = $('panel-confirm-row'), btn = $('btn-confirm');
  row.classList.toggle('hidden', !usable);
  let reason = null;
  if (usable) {
    if (!selAbility) reason = 'Vyber kartu schopnosti.';
    else { const a = ABILITIES[selAbility]; reason = (a.classLock && a.classLock(p)) || (a.req ? a.req(p, loc, selOpt) : null); }
    btn.disabled = !!reason;
    $('confirm-label').textContent = reason && selAbility ? reason : 'Chci použít schopnost lokace';
  }

  // akce
  const act = $('panel-actions'); act.innerHTML = '';
  if (S.pending) { const cl = el('button', 'btn btn-dark', 'Zavřít'); cl.onclick = () => closePanel(); act.appendChild(cl); return; }
  if (!isHere && isFlyer(p) && !S.combat) { const fw = flyWhy(p, loc.id), n = flyLeft(p); // v34: zdarma, každé 2. kolo
    const label = n ? `🪽 ${flyLabel(p)}` : '🪽 Teleportovat se sem · zdarma';
    const b = el('button', 'btn btn-fly' + (fw ? ' off' : ''), label); b.id = 'btn-fly'; b.disabled = !!fw;
    b.title = fw || 'Teleport připraven: kamkoli na mapě, bez pochodu i bez akce lokace.';
    b.onclick = () => flyTo(loc.id); act.appendChild(b); }
  if (!isHere && !isCloud() && p.creature === 'magicky_kocour' && !S.combat) { const cw = catWhy(p, loc.id);
    const b = el('button', 'btn btn-cat' + (cw ? ' off' : ''), catReady(p) ? '🐈‍⬛ Teleport sem (Magický kocour · zdarma)' : '🐈‍⬛ Kocour už toto kolo teleportoval');
    b.id = 'btn-cat-tp'; b.disabled = !!cw; b.title = cw || 'Magický kocour tě 1× každé kolo zdarma teleportuje kamkoliv na mapě.';
    b.onclick = () => catTeleportTo(loc.id); act.appendChild(b); }
  if (!isHere && adj && S.steps < MAXST()) {
    const mk = moveKind(p, loc.id);
    const b = el('button', 'btn btn-march', mk === 'hitch' ? '🛶 Nouzový stop sem (zdržení)' : mk === 'ship' ? `⛵ Plout sem (${S.steps + 1}/${MAXST()})` : mk === 'swim' ? `🐸🌊 Plavat sem (${S.steps + 1}/${MAXST()}, zdarma)` : mk === 'tunnel' ? `🕳️ Prokopat se sem (${S.steps + 1}/${MAXST()})` : `🥾 Pochodovat sem (${S.steps + 1}/${MAXST()})`); b.id = 'btn-march';
    b.onclick = () => moveTo(loc.id); act.appendChild(b);
  }
  if (isHere && isCoast(loc.id) && S.steps < MAXST() && !shipOf(p)) Object.entries(SHIPS).forEach(([sid, sh]) => {
    const ok = shipAllowed(p, sid), b = el('button', 'btn btn-dark ship-btn' + (ok ? '' : ' off'), `<img src="${sh.tok}" alt="">${sh.n} (${shipCostTxt(p)})`); b.dataset.ship = sid;
    b.disabled = !ok; b.title = ok ? 'Nalodit se na celé kolo' : shipWhy(p, sid); b.onclick = () => openShipModal(sid); act.appendChild(b); });
  if (isHere && S.steps < MAXST()) {
    const dayStart = isDayFor(p) && S.steps === 0 && !S.acted;
    const b = el('button', 'btn btn-dark' + (dayStart ? ' btn-day' : ''), dayStart ? '☀️ Přečkat den tady (2 schopnosti, bez ztráty ❤️)' : '⏸ Zůstat (spotřebuje pochod)'); b.id = 'btn-stay-panel';
    b.onclick = () => stay(); act.appendChild(b);
  }
  if (isHere && usable && isDrainer(p)) drainTargets(p).forEach(q => { const why = drainWhy(p, q); // v27 Varkhon
    const b = el('button', 'btn btn-drain' + (why ? ' off' : ''), `💀 Vysát duši: ${q.name}${q.loc === p.loc ? '' : ' (' + BY_ID[q.loc].name + ')'} (−${Math.max(0, Math.min(DRAIN_HP, q.hp - 1))} ❤️)`); b.dataset.drain = S.players.indexOf(q); b.disabled = !!why; if (why) b.title = why; b.onclick = () => drainSoul(S.players.indexOf(q)); act.appendChild(b); });
  if (isHere && usable) S.players.forEach(q => { if (q === p || q.loc !== loc.id) return; const why = pvpBlock(p, q);
    const b = el('button', 'btn btn-dark pvp-btn', isCloud() ? `⚔️ Vyzvat k souboji o území: ${q.name}` : `⚔️ Souboj s ${q.name}`); b.dataset.pvp = S.players.indexOf(q); b.disabled = !!why; if (why) b.title = why; b.onclick = () => startPvp(p, q); act.appendChild(b); });
  if (isHere && usable && !S.dayStay && mountTurn() && S.steps < MAXST()) { // v25: volba – vyhodnotit tady, nebo akci nechat na další lokaci
    const e = el('button', 'btn btn-gold', '✔ Vyhodnotit lokaci tady'); e.id = 'btn-eval-here'; e.onclick = () => { const g = document.getElementById('panel-cards'); if (g) g.scrollIntoView({ block: 'nearest' }); toast('Vyber schopnost lokace a potvrď zeleným ✔.'); }; act.appendChild(e);
    const c = el('button', 'btn btn-dark', `➡️ Pokračovat dál (akci využiješ na ${S.steps + 1}. lokaci)`); c.id = 'btn-skip-use'; c.onclick = () => { closePanel(); toast(`🐾 Akce lokace zůstává – vyber na mapě, kam pojedeš (pochod ${S.steps + 1}/${MAXST()}).`); }; act.appendChild(c);
  }
  if (isHere && S.steps < MAXST() && !usable) {
    const b = el('button', 'btn btn-gold', 'Pokračovat v pochodu'); b.onclick = () => closePanel(); act.appendChild(b);
  }
  if (isHere && S.steps >= MAXST()) {
    const b = el('button', 'btn btn-gold', 'Ukončit tah'); b.id = 'btn-end-panel'; b.onclick = () => endTurn(); act.appendChild(b);
  }
  const cl = el('button', 'btn btn-dark', 'Zavřít'); cl.onclick = () => closePanel(); act.appendChild(cl);
}

// výběr mounta při koupi (jen kosmetika – všichni mají stejný účinek)
let mountChoice = null;
function openMountModal() {
  let m = $('mount-modal'); if (m) m.remove();
  m = el('div', 'mount-modal'); m.id = 'mount-modal'; let pickId = null;
  m.innerHTML = `<div class="mount-sheet"><div class="mount-h">MOUNTS</div><div class="mount-sub">Vyber si mounta – klikni na jednoho a potvrď. Všichni mají stejný účinek (2 lokace + 1 krok navíc).</div>
    <div class="mount-grid">${Object.entries(MOUNTS).map(([k, v]) => `<button class="mount-opt" data-mount="${k}"><img src="${v.img}" alt="${v.n}"><span>${v.n}</span></button>`).join('')}</div>
    <div class="mount-act"><button class="btn btn-dark" id="mount-cancel">Zrušit</button><button class="btn btn-gold" id="mount-ok" disabled>Potvrdit (−${px(MOUNT_PRICE)} 🪙)</button></div></div>`;
  document.body.appendChild(m);
  m.querySelectorAll('.mount-opt').forEach(b => b.onclick = () => { pickId = b.dataset.mount; m.querySelectorAll('.mount-opt').forEach(x => x.classList.toggle('sel', x === b)); $('mount-ok').disabled = false; $('mount-ok').textContent = `Potvrdit: ${MOUNTS[pickId].n} (−${px(MOUNT_PRICE)} 🪙)`; });
  $('mount-cancel').onclick = () => { m.remove(); toast('Nákup mounta zrušen – nic jsi nezaplatil.'); };
  $('mount-ok').onclick = () => { if (!pickId) return; m.remove(); mountChoice = pickId; confirmAbility(); };
}
function confirmAbility() {
  const loc = BY_ID[panelLoc], p = cur();
  if (!selAbility || p.loc !== loc.id || !S.canUse || S.pending || S.combat) return;
  if (S.evq) { maybeEvq(); return; }
  if ((S.claimBan || []).includes(loc.id)) { toast('🚩 Zabrané území: akce lokace tu máš zavřené.'); return; }
  if (S.guardBan === loc.id) { toast('🛡️ Podezření: stráž tě v tomto městě k akci lokace nepustí.'); return; }
  if (S.dayStay && (S.dayDone || []).includes(selAbility)) { toast('Tuto schopnost jsi dnes už využil – vyber jinou.'); return; }
  const a = ABILITIES[selAbility];
  if ((a.classLock && a.classLock(p)) || (a.req && a.req(p, loc, selOpt))) return;
  if (a.mountPick && !mountChoice) { openMountModal(); return; }
  if (a.mercPick && !selOpt) { openKasarnaModal(); return; }
  if (eventFx('city_thieves') && loc.type === 'city' && !(S.event.thief || []).includes(S.cur + ':' + loc.id)) { // Zloději v ulicích: hod před akcí (1× za město a kolo)
    S.evq = { k: 'thief', pi: S.cur, loc: loc.id, aid: selAbility, opt: selOpt, mount: mountChoice || null }; mountChoice = null; save(); renderAll(); return; }
  S.acted = true; S.usedN = (S.usedN || 0) + 1;
  if (a.recruit) { const kid = guildKnight(loc.id); if (!kid) return; spendUse(selAbility); selAbility = null; selOpt = null; lastResult = null; renderAll(); startRecruit(p, kid); return; } // v39
  if (a.clCombat) { spendUse(selAbility); selAbility = null; selOpt = null; lastResult = null; renderAll(); clStartAttack(p, loc); return; } // v54 útok na území
  if (a.combat) { const b = bossAt(loc.id); if (!b) return; spendUse(selAbility); selAbility = null; selOpt = null; lastResult = null; renderAll(); startBossFight(p, b); return; }
  if (a.dice) {
    spendUse(selAbility); S.pending = { ab: selAbility, loc: loc.id, opt: selOpt, stage: 'main' };
    selAbility = null; selOpt = null; lastResult = null; renderAll(); save(); renderPanel(); return;
  }
  const r = a.apply(p, loc, a.mountPick ? mountChoice : selOpt); mountChoice = null;
  clampHp(p);
  spendUse(selAbility);
  addLog(`${p.name} (${loc.name}) ${r.log}.`);
  lastResult = r.html + knockout(p);
  panelLoc = p.loc; selAbility = null; selOpt = null;
  renderAll(); save(); renderPanel();
}

// ---------- HODY KOSTKOU V LOKACI (aréna, herna, hledání) ----------
function renderPending(rb) {
  const P = S.pending, p = cur(), a = ABILITIES[P.ab];
  rb.classList.remove('hidden'); rb.innerHTML = `<div class="pend-h">${a.icon || '🎲'} ${a.name}</div>` + (a.story && P.stage === 'main' ? `<div class="ab-story">${a.story}</div>` : '') + (P.pre || '');
  if (P.stage === 'choice') {
    const o = SEARCH_BY_ID[P.out], row = el('div', 'npc-opts');
    o.choices.forEach(c => { const b = el('button', 'btn btn-dark srch-choice', c.label); b.dataset.c = c.id; b.onclick = () => choosePending(c.id); row.appendChild(b); });
    rb.appendChild(row); return;
  }
  let label;
  if (P.stage === 'check') { const k = checkStat(p, P.check.k), sp = stat(p, 'spec'); label = `${STAT_NAME[k]}: d6 + ${stat(p, k)}${sp ? ' + Specializace ' + sp : ''}${hasStatus(p, 'fear') ? ' − 1 strach' : ''} ≥ ${P.check.d}`; }
  else label = a.dieLabel ? a.dieLabel(p) : 'Hoď kostkou';
  rb.appendChild(makeDie({ id: 'panel-die', label: '👆 Klepni na kostku · ' + label, onRoll: v => rollPending(v) }));
}
function finishPending(log, html) {
  const p = cur(), P = S.pending, loc = BY_ID[P.loc];
  clampHp(p); S.pending = null;
  addLog(`${p.name} (${loc.name}) ${log}.`);
  lastResult = (P.pre || '') + html + knockout(p);
  panelLoc = loc.id; renderAll(); save(); renderPanel();
}
function rollPending(v) {
  const P = S.pending; if (!P) return;
  const p = cur(), loc = BY_ID[P.loc], a = ABILITIES[P.ab];
  if (P.ab !== 'explore') { const r = a.resolve(p, loc, P.opt, v); finishPending(r.log, r.html); if (S.charmGo != null) { const t = S.charmGo; S.charmGo = null; charmStart(t); } return; }
  if (P.stage === 'check') return checkResolve(v);
  const sp = stat(p, 'spec'), f = useFear(p), t = v + sp - f;
  const { s: o, band } = pickSearch(t, loc, v);
  const head = `<div class="srch-roll">🎲 Hod <b>${v}</b>${sp ? ` + Specializace ${sp}` : ''}${f ? ' − 1 strach' : ''} = <b>${t}</b> → <b class="band band-${band}">${BAND_NAME[band]}</b></div><div class="srch-h">${o.ic} <b>${o.n}</b></div>`;
  if (o.run) { const [lg, h] = o.run(p, loc); return finishPending(`prohledává: ${o.n} – ${lg}`, head + h); }
  P.pre = head + `<p>${o.text}</p>`; P.out = o.id;
  if (o.check) { P.stage = 'check'; P.check = o.check; } else P.stage = 'choice';
  save(); renderPanel();
}
function checkResolve(v) {
  const P = S.pending, p = cur(), o = SEARCH_BY_ID[P.out], k = checkStat(p, P.check.k), sp = stat(p, 'spec'), f = useFear(p);
  const s = stat(p, k) + sp - f, t = v + s, ok = v === 6 || (v !== 1 && t >= P.check.d);
  const line = `<div class="srch-roll">🎲 ${STAT_NAME[k]}: hod <b>${v}</b> + ${s} = <b>${t}</b> (potřeba ${P.check.d}) → ${ok ? '<b class="ok">ÚSPĚCH</b>' : '<b class="ko">NEÚSPĚCH</b>'}</div>`;
  const [lg, h] = (ok ? o.ok : o.ko)(p, BY_ID[P.loc]);
  finishPending(`prohledává: ${o.n} – ${lg}`, line + h);
}
function choosePending(cid) {
  const P = S.pending, p = cur(), o = SEARCH_BY_ID[P.out], c = o.choices.find(x => x.id === cid);
  const pk = `<div class="npc-picked">Zvolil jsi: <i>${c.label}</i></div>`;
  if (c.check) { P.stage = 'check'; P.check = c.check; P.pre += pk; save(); renderPanel(); return; }
  const [lg, h] = c.run(p, BY_ID[P.loc]);
  finishPending(`prohledává: ${o.n} – ${lg}`, pk + h);
}

// ======================================================================
// ---------- v18 POČÍTAČOVÍ SOUPEŘI (AI) ----------
// Hráč s p.ai === true hraje sám. Stav zůstává čistě v S (JSON), AI jen volá stejné akční funkce jako UI:
// moveTo, stay, boardShip, useAbility, rollPending/choosePending, combatRoll/combatChoose/closeCombat, pvpRoll,
// startPvp, startFinale, endTurn, npcPick/npcRoll/npcDecide/npcQuest/finishNpc, overflowSell.
// Obtížnost (S.aiDiff): 'normal' = opatrná, s náhodou; 'hard' = chamtivá, lepší odhad boje, jde po GB a brzdí vedoucího.
// ======================================================================
const AI_DIFFS = { normal: { n: 'Normální', sims: 24, thr: 0.55, noise: 0.35, gbW: 10, heal: 5, pvp: false },
                   hard: { n: 'Těžká', sims: 60, thr: 0.4, noise: 0.08, gbW: 16, heal: 4, pvp: true } };
const aiCfg = () => AI_DIFFS[(S && S.aiDiff) || 'normal'] || AI_DIFFS.normal;
const isAI = p => !!(p && p.ai);
const aiTurnNow = () => !!(S && !S.over && S.players && (S.wheel ? wheelActor() != null && isAI(S.players[wheelActor()]) : S.orc ? orcActor() != null && isAI(S.players[orcActor()]) : isAI(cur())));
let aiOrcSteps = 0;
let aiDelay = (() => { try { return +localStorage.getItem('grumpstone_aispeed') || 650; } catch (e) { return 650; } })();
let aiGen = 0, aiBusy = false, aiTimer = null, aiStepsThisTurn = 0, aiTurnKey = null, aiCache = {}, aiSkipKey = null, aiFreeKey = null, aiStats = { stuck: 0, forced: 0, turns: 0, errors: [], fights: 0, finales: 0, pvp: 0 };
const aiSleep = ms => new Promise(r => setTimeout(r, ms));
function aiLog(t) { addLog(`🤖 ${t}`); }
const aiNoise = () => 1 + (Math.random() * 2 - 1) * aiCfg().noise;
// ---- odhad šance proti bossovi (Monte Carlo přes skutečný GSCombat, bez vedlejších efektů) ----
const aiSavingForMerc = p => !isCloud() && !isFrozen() && canHireMerc(p) && !p.merc && p.gold < KASARNA_COST;
const aiWantsCreature = (p, b) => !isCloud() && !!b && !!b.isCreature && canBindCreature(p) && !p.creature;
function aiCtx(p, b) {
  const mc = mercOf(p), useMerc = !!(mc && (mc.type === 'combat' || mc.type === 'magic') && b && !b.chaOnly);
  const useMandrill = !useMerc && !isCloud() && p.creature === 'mandrill' && !!b;
  const k = atkKeyOf(p, b);
  const atkV = useMerc ? stat(p, 'cha') : useMandrill ? stat(p, 'int') : Math.max(0, stat(p, k) - (k === 'boj' ? fightBoj(p) : 0) - eggPen(p));
  const defV = useMerc ? stat(p, 'cha') : useMandrill ? stat(p, 'int') : stat(p, 'obr');
  const ap = useMerc ? (mc.type === 'magic' ? 'magic' : 'combat') : useMandrill ? 'magic' : approachOf(p, b);
  return { name: p.name, hp: useMandrill ? MAX_HP : p.hp, maxHp: MAX_HP, atk: atkV, eggPen: (useMerc || useMandrill) ? 0 : eggPen(p), atkName: STAT_NAME[k], def: defV, approach: ap,
    merc: useMerc ? { id: mc.id, name: mc.name, type: mc.type } : null, mandrill: useMandrill ? { id: 'mandrill' } : null,
    focus: focusMatch(p, b) ? FOCUS_BONUS : 0, potions: p.potions || 0, fear: hasStatus(p, 'fear'), gold: p.gold, karma: p.karma || 0, side: p.side, horse: hasMount(p),
    atSea: SEA_PORTS.includes(bossLoc(b) || p.loc), intel: stat(p, 'int'), cha: stat(p, 'cha'), ranged: (p.equip || []).some(id => ITEM_BY_ID[id] && ITEM_BY_ID[id].ranged), bag: [] };
}
function aiEstimate(p, b) {
  if (chaOnlyWhy(p, b)) return { win: 0, loss: 1, dmg: 0 };
  const st = bossState(b.id), key = [b.id, S.round, S.players.indexOf(p), p.hp, p.potions, st.sh, st.hp, stat(p, atkKeyOf(p, b)), stat(p, 'obr'), p.merc || '', p.creature || ''].join(':');
  if (aiCache[key]) return aiCache[key];
  const n = aiCfg().sims, pool = cardPool(p), town = isSettlement(BY_ID[bossLoc(b)] || {});
  let win = 0, loss = 0, dmg = 0;
  for (let i = 0; i < n; i++) {
    let F; try {
      const hand = shuffle(pool).slice(0, 3).map(cardLite);
      F = GSCombat.newFight({ hero: aiCtx(p, b), boss: b, sh: st.sh, hp: st.hp, cards: hand, town });
      if (!isCloud() && p.creature === 'fialovy_demon') F.demonBonus = d6();
      for (let g = 0; g < 12 && !F.done; g++) {
        const offs = GSCombat.offers(F);
        if (GSCombat.needsChoice(F)) { const req = offs.filter(o => o.req); GSCombat.choose(F, pick(req.length ? req : offs).id); continue; }
        if (!F.potionUsed && F.hero.potions && F.hero.hp <= 4) GSCombat.drink(F);
        GSCombat.round(F, d6(), d6(), d6(), d6());
      }
    } catch (e) { continue; }
    if (F.result === 'win' || F.result === 'fled' || F.result === 'passed') win++;
    if (F.result === 'loss' || F.hero.hp <= 0) loss++;
    dmg += (st.sh + st.hp) - (Math.max(0, F.boss.sh) + Math.max(0, F.boss.hp));
  }
  return aiCache[key] = { win: win / n, loss: loss / n, dmg: dmg / n / Math.max(1, st.sh + st.hp) };
}
function aiBossWorth(p, b) { // vrací skóre (0 = nebojovat)
  const e = aiEstimate(p, b), c = aiCfg(), r = b.reward || {}, st = bossState(b.id);
  const hasMandrill = !isCloud() && p.creature === 'mandrill';
  const hasFrog = !isCloud() && p.creature === 'zaba_houby';
  if (p.hp <= 2 && !hasMandrill && !hasFrog) return 0;
  const wantCr = aiWantsCreature(p, b);
  const ok = wantCr
    ? (e.win * aiNoise() >= Math.min(c.thr, 0.22) || (e.loss <= 0.48 && e.dmg >= 0.22 && p.hp >= 5))
    : (e.win * aiNoise() >= c.thr || (e.loss <= (hasFrog ? 0.45 : c.pvp ? 0.25 : 0.12) && e.dmg >= 0.35 && (p.hp >= 6 || hasMandrill || hasFrog)));
  if (!ok) return 0;
  const lossPen = hasFrog ? 1.5 : hasMandrill ? 5 : 8;
  let v = e.win * ((isFrozen() ? fzBossGb(p, b) * 1.5 : (r.gp || b.tier)) * c.gbW + (r.g || 0)) + e.dmg * 4 - e.loss * lossPen;
  if (wantCr) v += 18;
  if (c.pvp) { const L = aiLeader(p); if (L && st.for === S.players.indexOf(L)) v *= 1.3; }
  return Math.max(0.5, v);
}
function aiLeader(p) { let L = null; S.players.forEach(q => { if (q !== p && (!L || q.gp > L.gp)) L = q; }); return L; }
// ---- cesty: BFS po grafu, který respektuje pravidla hrdiny (krtek tunely bez vody, Vodička plave, lodě) ----
const SEA_ADJ = {}; PLACES.forEach(x => SEA_ADJ[x.id] = []); window.GS_SEA.forEach(([a, b]) => { SEA_ADJ[a].push(b); SEA_ADJ[b].push(a); });
const COASTS = PLACES.map(x => x.id).filter(isCoast);
function aiCanShip(p) { return !isMole(p) && Object.keys(SHIPS).some(id => shipAllowed(p, id)) && p.gold >= shipPrice(p); }
function aiNeigh(p, id) { const nt = cityTax() && p.gold < cityTax(); const o0 = aiNeighRaw(p, id); return nt ? o0.filter(t => BY_ID[t].type !== 'city' || t === p.loc) : o0; }
function aiNeighRaw(p, id) {
  if (isMole(p)) { const o = new Set(LADJ[id]); LADJ[id].forEach(m => LADJ[m].forEach(t => { if (t !== id && !OFFSHORE.has(t)) o.add(t); })); return [...o]; }
  const o = new Set(LADJ[id]);
  if (isFrozen() && !fzShipsOn()) { if (OFFSHORE.has(id) && OFFSHORE.has(p.loc) && (shipOf(p) || p.gold >= FZ_ISLE_PRICE)) OFFSHORE.forEach(t => { if (t !== id) o.add(t); }); return [...o]; } // v40 zamrzlé kolo: jen ostrov ↔ ostrov
  if (canSwim(p) || p.gold < shipPrice(p)) SEA_ADJ[id].forEach(t => o.add(t));
  if (isCoast(id) && (aiCanShip(p) || shipOf(p))) COASTS.forEach(t => { if (t !== id) o.add(t); });
  return [...o];
}
function aiDist(p, from) {
  const D = { [from]: 0 }, q = [from];
  while (q.length) { const a = q.shift(); aiNeigh(p, a).forEach(b => { if (D[b] == null) { D[b] = D[a] + 1; q.push(b); } }); }
  return D;
}
// ---- hodnota cílů na mapě ----
function aiLocValue(p, loc) {
  const c = aiCfg(); let v = 0;
  const b = bossAt(loc.id); if (b) { const w = aiBossWorth(p, b); if (w > 0) v = Math.max(v, w + (aiWantsCreature(p, b) ? 10 : 2)); else if (aiWantsCreature(p, b) && p.hp >= 6) v = Math.max(v, 14); }
  (p.quests || []).forEach(q => { if (q.target === loc.id) v = Math.max(v, 6 + ((q.reward && q.reward.gp) || 0) * c.gbW / 2); });
  if (tadAt(loc.id) && p.hp >= 3) v = Math.max(v, 6);
  if (isZyr(p)) { const e = eggOf(p), k = eggAge(p); // v37 Zyrasha: zahrabat / vrátit se pro vajíčko
    if (e && e.s === 'buried' && e.loc === loc.id && S.round > e.at && k >= EGG_EVERY - 1) v = Math.max(v, k >= EGG_EVERY ? 17 : 9);
    if (e && e.s === 'carry' && !isSettlement(loc) && !bossAt(loc.id) && k >= EGG_EVERY - 1) v = Math.max(v, k >= EGG_EVERY ? 15 : 8); }
  if (eventFx('mayor_msg') && PORTS.has(loc.id) && msgCan({ ...p, loc: loc.id })) v = Math.max(v, 7);
  if (eventFx('mage_tower') && roleOf(p) === 'mage' && !isSettlement(loc) && !(evS().tower || []).includes(pidx(p))) v = Math.max(v, 5);
  if (isSettlement(loc)) {
    const ab = abilitiesOf(loc).filter(a => a !== 'boss');
    if (mustConfess(p) && ab.includes('zpoved')) v = Math.max(v, 16);
    if (courtFor(p) && hasKrcma(loc.id) && S.steps >= MAXST() - 1) v = Math.max(v, 12);
    if (kingOpen(p) && loc.id === KING_LOC && S.steps >= MAXST() - 1) v = Math.max(v, 8); // v31 Král má plné zuby
    if (eventFx('cha_feast') && chaHigh(p) && !(evS().feast || []).includes(pidx(p))) v = Math.max(v, 5);
    if (ab.includes('clshop') && CL_ITEMS.some(it => !clBuyWhy(p, it))) v = Math.max(v, 6.5); // v52
    if (p.hp <= c.heal + 1 && (ab.includes('krcma') || ab.includes('lazne') || (ab.includes('lecitel') && p.gold >= 1))) v = Math.max(v, 8 + (MAX_HP - p.hp) * 1.5);
    if (p.gold >= 3 && aiTrainOpt(p, ab)) v = Math.max(v, 7);
    if (ab.includes('mount') && !ABILITIES.mount.req(p) && !ABILITIES.mount.classLock(p)) v = Math.max(v, 9);
  if (ab.includes('kasarna') && canHireMerc(p) && !p.merc && p.gold >= KASARNA_COST) v = Math.max(v, 28);
    if (aiSavingForMerc(p) && ab.includes('prace')) v = Math.max(v, 8.5);
    if (p.gold >= 3 && p.equip.length < equipMaxOf(p) && ab.some(a => ['kovarna', 'trziste', 'cerny_trh'].includes(a))) v = Math.max(v, 4);
    if (isMole(p) && (p.coal || 0) >= 2 && ab.includes('trziste')) v = Math.max(v, 3 + p.coal);
    if (stealReady(p) && ab.includes('trziste')) v = Math.max(v, 6);
    if (isShell(p) && ab.includes('krcma') && fatigueLeft(p) <= 2) v = Math.max(v, 11 - fatigueLeft(p)); // v23 Šnekryt: najíst se před únavou // v22 Rhina míří na tržiště, když může krást
    if (p.gold < 4) v = Math.max(v, ab.includes('prace') ? 3.5 : 1.5);
    v = Math.max(v, 1.5);
  } else v = Math.max(v, 2.2);
  if (isFrozen()) { if (gulNear(loc.id)) v *= 0.15; if (fzFrozenAt(loc.id)) v *= 0.3; if (fzWarm(loc)) v = Math.max(v, 2 + (MAX_HP - p.hp) * 0.6); else if (p.hp <= 3) v *= 0.4; } // v38 AI: teplo, pryč od Guldarina
  if (isCloud()) v = clAiLocValue(p, loc, v); // v54 Konkláve, kolonizace, věže, útoky
  if (isFrozen()) v = aiFzLocValue(p, loc, v); // v39 cech rytířů, ledoví bossové, domobrana
  if (loc.type === 'city' && eventFx('city_plague')) v *= 0.25;          // Černá smrt: AI se městům vyhýbá
  if (isSettlement(loc) && eventFx('cha_toll') && chaHigh(p)) v *= 0.35; // Krvavé účty
  return v;
}
function aiTrainOpt(p, ab) {
  for (const k of TRAIN_ALLOW[roleOf(p)]) {
    if (trainLock(p, k)) continue;
    if ((k === 'boj' || k === 'obr') && ab.includes('zbrojmistr')) return { aid: 'zbrojmistr', opt: k };
    if (k === 'int' && ab.includes('knihovna')) return { aid: 'knihovna', opt: null };
    if (k === 'cha' && ab.includes('spolecensky')) return { aid: 'spolecensky', opt: null };
  }
  return null;
}
function aiGoal(p) {
  const D = aiDist(p, p.loc); let best = null, bs = -1;
  const zE = isZyr(p) ? eggOf(p) : null, zK = zE ? eggAge(p) : 0, zD = zE && zE.s === 'buried' && BY_ID[zE.loc] ? aiDist(p, zE.loc) : null; // v37 Zyrasha: nezajde dál, než se stihne vrátit pro vajíčko
  PLACES.forEach(loc => { const d = D[loc.id]; if (d == null) return;
    let s = aiLocValue(p, loc) * aiNoise() / (1 + 0.55 * Math.max(d, 1) + (d === 0 ? 0.6 : 0));
    if (zD && zK < EGG_EVERY && loc.id !== zE.loc && d + (zD[loc.id] == null ? 99 : zD[loc.id]) > STEPS * (EGG_EVERY - zK)) s *= 0.12;
    if (s > bs) { bs = s; best = loc.id; } });
  return best;
}
// ---- jeden pochod směrem k cíli ----
function aiMarch(p) {
  const goal = aiGoal(p); if (!goal) return false;
  if (goal === p.loc && fzMilGoal(p) && milLocs().includes(p.loc)) return false; // v39: diplomat drží pozici u domobrany
  const D = aiDist(p, goal), here = D[p.loc] == null ? 99 : D[p.loc];
  if (isFlyer(p) && here >= 2 && goal !== p.loc && flyReady(p) && !flyWhy(p, goal)) { aiLog(`${p.name} se zdarma teleportuje k cíli (${BY_ID[goal].name}, ${here} ${here===1?"pochod":"pochody"}).`); flyTo(goal); return true; }
  if (!isCloud() && p.creature === 'magicky_kocour' && here >= 2 && goal !== p.loc && catReady(p) && !catWhy(p, goal)) { aiLog(p.name + ' se teleportuje Magickým kocourem do ' + BY_ID[goal].name); catTeleportTo(goal); return true; } // v34 Anchelus: zdarma, když je cíl 2+ pochody daleko
  if (isDrainer(p) && drainReady(p) && p.hp <= 6 && !shipOf(p)) { // v27 Varkhon: zraněný jde k oběti, aby mohl vysávat
    const near = id => S.players.some(q => q !== p && q.hp >= 4 && (q.loc === id || (ADJ[id] && ADJ[id].has(q.loc))));
    const t = [...reachable()].find(near); if (t && !near(p.loc)) { aiLog(`${p.name} jde za obětí (${BY_ID[t].name}).`); moveTo(t); return true; } }
  const penC = id => { const h = claimHit(p, id); return h ? (h.hard ? 6 : p.hp <= 3 ? 4 : 2) : 0; }; const pen = id => penC(id) + (cityTax() && BY_ID[id].type === 'city' && id !== goal ? 1 : 0) + (eventFx('forest_lure') && p.hp <= 6 && S.steps + 1 >= MAXST() && !forestSafe(id) && id !== goal ? 2 : 0) + (isSettlement(BY_ID[id]) && eventFx('karma_jail') && (p.karma || 0) <= -3 && !evArr('jailed').includes(pidx(p)) && id !== goal ? 1.5 : 0) + (BY_ID[id].type === 'city' && eventFx('city_plague') && id !== goal ? 1.5 : 0) + (isSettlement(BY_ID[id]) && eventFx('cha_toll') && chaHigh(p) && id !== goal ? 1.2 : 0);
  const pickBest = () => { let b = null, bd = 1e9; reachable().forEach(id => { const d = (D[id] == null ? 99 : D[id]) + Math.random() * 0.3 + pen(id) + fzPen(p, id); if (d < bd) { bd = d; b = id; } }); return [b, bd]; };
  let [nx, nd] = pickBest();
  if ((!nx || nd >= here) && here > 0 && isCoast(p.loc) && !shipOf(p) && aiCanShip(p)) { // na moře: nalodit se
    const sid = Object.keys(SHIPS).find(id => !shipWhy(p, id));
    if (sid && COASTS.some(t => (D[t] == null ? 99 : D[t]) < here)) { boardShip(sid); aiLog(`${p.name} se nalodil (${SHIPS[sid].n}).`); [nx, nd] = pickBest(); }
  }
  if (!nx) return false;
  moveTo(nx); return true;
}
// ---- výběr akce v lokaci ----
function aiShopPick(p, aid, loc) {
  if (aiSavingForMerc(p)) return null;
  const a = ABILITIES[aid]; let best = null, bv = 0;
  (a.options(p, loc) || []).forEach(op => {
    if (op.id.startsWith && op.id.startsWith('coal:')) { if (op.id === 'coal:all' || (p.coal || 0) === 1) { const v = 3 + (p.coal || 0); if (v > bv) { bv = v; best = op.id; } } return; }
    if (!op.item || a.req(p, loc, op.id)) return;
    const it = ITEM_BY_ID[op.item]; if (aid === 'trziste' && !op.id.startsWith('buy:')) return;
    if (canWear(p, it) || p.equip.length >= equipMaxOf(p) || equipConflict(p, it)) return;
    if (p.gold - op.price < 1 && p.hp < 7) return;
    const v = (it.tier === 'epic' ? 6 : it.tier === 'mid' ? 5 : 4) - (aid === 'cerny_trh' && p.side === 'good' ? 1 : 0);
    if (v > bv) { bv = v; best = op.id; } });
  return best ? { aid, opt: best, v: bv } : null;
}
function aiActions(p) {
  const loc = BY_ID[p.loc], c = aiCfg(), out = [];
  if (S.guardBan === loc.id || (S.claimBan || []).includes(loc.id)) return out;
  const can = (aid, opt) => { const a = ABILITIES[aid]; if (!a) return false; if (S.dayStay && (S.dayDone || []).includes(aid)) return false; if (a.classLock && a.classLock(p)) return false; return !(a.req && a.req(p, loc, opt)); };
  abilitiesOf(loc).forEach(aid => {
    if (aid === 'boss') { const b = bossAt(loc.id), w = b && can('boss') ? aiBossWorth(p, b) : 0; if (w > 0) out.push({ aid, v: (aiWantsCreature(p, b) ? 26 : 10) + w + (b.ice ? 4 : 0) }); return; }
    if (aid === 'trziste' && stealReady(p)) { // v22 Rhina krade, kdykoli může – nejcennější kousek, raději kompatibilní
      const sc = o => { const it = ITEM_BY_ID[o.item]; return ({ epic: 3, mid: 2, basic: 1 }[it.tier]) * 2 + (canWear(p, it) ? 0 : 1); };
      const so = stealOpts(p, loc).filter(o => can('trziste', o.id)).sort((a, b) => sc(b) - sc(a));
      if (so.length) { out.push({ aid, opt: so[0].id, v: 9 + sc(so[0]) / 2 }); return; } }
    if (aid === 'egg') { if (!isZyr(p)) return; const e = eggOf(p); if (!e) return; const k = eggAge(p), opt = e && e.s === 'buried' ? 'dig' : 'bury'; // v65: e může být null (vajíčko zrušeno ve v64) // v37 Zyrasha: AI zahrabe / vyhrabe vajíčko včas (od 3. kola počítadla, po lhůtě přednostně)
      if (k >= EGG_EVERY - 1 && can('egg', opt)) out.push({ aid, opt, v: k >= EGG_EVERY ? 18 : 11 }); return; }
    if (aid === 'zabrat') { if (!can('zabrat') || p.gold < px(CLAIM_COST) + 2) return; const D = distances(loc.id); // v32: zabere, když jsou soupeři blízko (sousední lokace zasáhne hned)
      const opp = S.players.filter(q => q !== p && !inBed(q)), hitNow = opp.filter(q => (D[q.loc] ?? 99) <= 1).length, near = opp.filter(q => (D[q.loc] ?? 99) === 2).length, lead = opp.some(q => scoreOf(q) > scoreOf(p));
      if (hitNow || near) out.push({ aid, v: 3 + hitNow * 2.5 + near * 0.8 + (lead ? 1 : 0) }); return; } // v32: hod 4–6 (50 %) – hned zasáhne soupeře na lokaci a do 1 pochodu
    if (aid === 'uhranuti') { if (charmOn() || p.gold < px(CHARM_COST) + 1) return; // v32: AI uhrane nejsilnějšího soupeře, který má sílu něco vybojovat
      const T = charmTargets(p, loc).filter(x => can('uhranuti', 'tgt:' + x.i)).sort((a, b) => (b.q.hp - a.q.hp) || (scoreOf(b.q) - scoreOf(a.q)))[0];
      if (T && T.q.hp >= 5) out.push({ aid, opt: 'tgt:' + T.i, v: 6.5 + Math.min(3, T.q.hp / 4) }); return; }
    if (aid === 'pomluvy') { const me = scoreOf(p), T = S.players.map((q, i) => ({ q, i, s: scoreOf(q) })).filter(x => x.q !== p && !rumorOn(x.q)).sort((a, b) => b.s - a.s)[0]; // v31: pomluví vedoucího soupeře
      if (T && T.s >= me && p.gold >= px(RUMOR_COST) + 2 && can('pomluvy', 'tgt:' + T.i)) out.push({ aid, opt: 'tgt:' + T.i, v: 5 + Math.min(3, (T.s - me) / 1000) / 2 }); return; }
    if (aid === 'konklave') { const o = clAiRecruit(p); if (o && can(aid, o)) out.push({ aid, opt: o, v: 8.5 }); return; } // v54
    if (aid === 'clshop' || (isCloud() && ['kovarna', 'trziste', 'cerny_trh'].includes(aid))) { const s = clAiShop(p, aid); if (s && can(aid, s.opt)) out.push(s); return; } // v58 předměty Oblačného města za 💎 (směnárna je zdarma, clAiSwap)
    if (['kovarna', 'trziste', 'cerny_trh'].includes(aid)) { const s = aiShopPick(p, aid, loc); if (s && can(aid, s.opt)) out.push(s); return; }
    if (!can(aid, aid === 'zbrojmistr' ? (aiTrainOpt(p, ['zbrojmistr']) || {}).opt : aid === 'vestkyne' ? 'change' : null)) return;
    switch (aid) {
      case 'lazne': if (p.hp < MAX_HP && (p.hp <= c.heal + 1 || p.hp <= 6)) out.push({ aid, v: 6 + (MAX_HP - p.hp) }); break; // v52
      case 'clkolon': out.push({ aid, v: 11 + clTeamCount(p) }); break; // v54
      case 'clvez': out.push({ aid, v: clTeamCount(p) >= 2 ? 12 : 7.5 }); break;
      case 'clutok': if (p.hp >= 10 && (p.gems || 0) >= CL54.KOLON_GEM) out.push({ aid, v: 7 }); break;
      case 'krcma': if (isShell(p) && fatigueLeft(p) <= 2) { out.push({ aid, v: 12 + (MAX_HP - p.hp) }); break; } // v23 Šnekryt se jde najíst před únavou
        if (p.hp < MAX_HP && (p.hp <= c.heal + 1 || (p.hp <= 7 && p.gold >= 4))) out.push({ aid, v: 6 + (MAX_HP - p.hp) }); break;
      case 'lecitel': if (p.hp <= 6) out.push({ aid, v: 5 + (MAX_HP - p.hp) / 2 }); break;
      case 'zbrojmistr': { const t = aiTrainOpt(p, ['zbrojmistr']); if (t) out.push({ aid, opt: t.opt, v: 8 }); break; }
      case 'knihovna': case 'spolecensky': if (!aiSavingForMerc(p)) out.push({ aid, v: 8 }); break;
      case 'mount': if (!aiSavingForMerc(p)) out.push({ aid, v: 9, mount: pick(Object.keys(MOUNTS)) }); break;
      case 'kasarna': if (canHireMerc(p) && !p.merc && p.gold >= KASARNA_COST) { const pool = MERCENARIES.filter(m => m.type === 'combat' || m.type === 'magic'); out.push({ aid, opt: pick(pool).id, v: 28 }); } break;
      case 'alchymista': if (!aiSavingForMerc(p) && (p.potions || 0) < 1 && p.gold >= 4) out.push({ aid, v: 4.5 }); break;
      case 'prace': out.push({ aid, v: isCloud() ? ((p.gems || 0) < 8 ? 5.5 : 3) : (aiSavingForMerc(p) ? 8.5 : (p.gold < 4 ? 4 : 1.6)) }); break;
      case 'cech': if ((p.quests || []).length < 2) out.push({ aid, v: 3 }); break;
      case 'gilda': if (can('gilda') && p.gold >= GUILD_COST) out.push({ aid, v: 8 + aiKnightVal(p, guildKnight(loc.id)) }); break; // v39
      case 'svatyne': if (p.gold >= 4) out.push({ aid, v: 2 }); break;
      case 'zpoved': if (mustConfess(p)) out.push({ aid, v: 15 }); else if (p.side === 'good' && p.karma < 1) out.push({ aid, v: 1.8 }); break;
      case 'sutiny': out.push({ aid, v: 4 }); break;
      case 'pulec': if (p.hp >= 3) out.push({ aid, v: 6 }); break;
      case 'herna': if (isCheat(p) ? p.hp >= 5 : (p.gold >= (diceMul() > 1 ? 2 : 6) && Math.random() < (diceMul() > 1 ? 0.8 : c.pvp ? 0.1 : 0.25))) out.push({ aid, v: (isCheat(p) ? 4.2 : 1.5) + (diceMul() > 1 ? 1.5 : 0) }); break;
      case 'arena': { const s = stat(p, combatKey(p)) - (hasStatus(p, 'fear') ? 1 : 0), need = Math.max(MIN_DIE, arenaDiff(p) - s), pr = Math.max(1, 7 - need) / 6;
        if (isCloud() ? ((pr >= 0.5 && p.hp >= 8) || (isShell(p) && p.hp > 2)) : ((pr >= 0.5 && p.hp >= 6) || (isShell(p) && p.hp > 2))) out.push({ aid, v: isCloud() ? 4.5 + pr * 3 : 3 + pr * 2 }); break; } // v23 Šnekryt: prohra ho nic nestojí
      case 'ohniste': if (p.hp <= 7) out.push({ aid, v: 5 + (MAX_HP - p.hp) / 2 }); break; // v38
      case 'explore': out.push({ aid, v: 3 }); break;
      default: break;
    }
  });
  if (c.pvp && S.canUse) S.players.forEach(q => { // těžká: brzdí vedoucího hráče
    if (q === p || q.loc !== p.loc || pvpBlock(p, q)) return;
    const L = aiLeader(p); if (q !== L || q.gp < p.gp + 3 || p.hp < 6) return;
    if (stat(p, atkKeyOf(p)) + stat(p, 'obr') >= stat(q, atkKeyOf(q)) + stat(q, 'obr')) out.push({ aid: 'pvp', q: S.players.indexOf(q), v: 5 });
  });
  if (isDrainer(p) && S.canUse && drainReady(p)) { // v27 Varkhon: vysaje, když je zraněný, nebo oslabí vedoucího
    const L = aiLeader(p), mx = MAX_HP;
    drainTargets(p).forEach(q => { if (drainWhy(p, q)) return; const take = Math.min(DRAIN_HP, q.hp - 1), gain = Math.min(take, mx - p.hp);
      const v = take < 3 ? 0 : (gain >= 4 ? 4 + gain / 4 : 2) + (q === L ? 1.2 : 0) + (q.side !== p.side ? 0.4 : 0);
      if (v > 2.5) out.push({ aid: 'drain', q: S.players.indexOf(q), v }); });
  }
  return out.sort((a, b) => b.v - a.v);
}
// ---- akční funkce pro schopnost lokace (UI ji volá přes výběr karty + ✔) ----
function useAbility(aid, opt, mount) {
  const p = cur(), loc = BY_ID[p.loc], a = ABILITIES[aid];
  if (!a || !abilitiesOf(loc).includes(aid)) return; // jen schopnosti této lokace (ověření i pro online akce)
  if (opt != null && a.options) { const os = typeof a.options === 'function' ? a.options(p, loc) : a.options; if (!os.some(o => o.id === opt)) return; }
  if (mount != null && !MOUNTS[mount]) mount = null;
  panelLoc = p.loc; selAbility = aid; selOpt = opt == null ? null : opt;
  if (mount) mountChoice = mount;
  confirmAbility(); mountChoice = null;
}
function aiFreeActions(p) { // prodej nepoužitelných věcí (zdarma) + nasazení z brašny
  let did = false;
  p.bag.slice().forEach(id => { const it = ITEM_BY_ID[id]; if (!canWear(p, it) && p.equip.length < equipMaxOf(p) && !equipConflict(p, it)) { if (!equipItem(p, id)) { aiLog(`${p.name} si nasadil „${it.name}“.`); did = true; } } });
  if (aiGive(p)) did = true;
  if (isCloud() && clAiFree(p)) did = true; // v54 vysazení obránců na věž // v38 Zmrzlej kraj: darování spoluhráči
  if (canSellHere(p)) p.bag.slice().forEach(id => { const it = ITEM_BY_ID[id]; if (canWear(p, it) || equipConflict(p, it)) { sellItem(p, id); did = true; } });
  if (did) { renderAll(); save(); }
  return did;
}
function aiNpcChoice(p) {
  const c = NPC_BY_ID[S.npc.id], opts = npcOptions(c, p), cf = aiCfg();
  const pr = o => { if (o.mode !== 'dice') return 0.45; const d = npcDice(p, o, c), s = d.st + d.sp + d.bl - d.fe; let k = 0; for (let r = 1; r <= 6; r++) if (r === 6 || (r >= MIN_DIE && r + s >= d.diff)) k++; return k / 6; };
  const sc = opts.map(o => ({ o, s: pr(o) * (cf.pvp ? 1 : aiNoise()) + (o.quest && cf.pvp ? 0.05 : 0) }));
  sc.sort((a, b) => b.s - a.s);
  return sc[0].o;
}
function aiFinaleTarget(p) {
  const o = finaleTargets(p); if (!o.length) return null; // v27: jen povolení soupeři; žádný → boss 3. stupně
  if (aiCfg().pvp) return S.players.indexOf(o.slice().sort((a, b) => (a.hp + stat(a, 'obr') * 2) - (b.hp + stat(b, 'obr') * 2))[0]);
  return S.players.indexOf(pick(o));
}
// ---- krokový automat: vždy právě jedna viditelná akce ----
function aiStep() {
  if (S.wheel && !S.over) { const r = aiWheel(); return r === 'orc-wait' && !aiTurnNow() ? 'stop' : r; } // v40 kolo osudu
  if (S.orc && !S.over) { const r = aiOrc(); return r === 'orc-wait' && !aiTurnNow() ? 'stop' : r; }
  const p = cur(); if (!isAI(p) || S.over) return 'stop';
  if (!S.orc && !S.wheel && habOf(p) && !HAB[p.hero].cost && aiHeroAbility(p)) return 'hab'; // v82
  ['mount-modal', 'ship-modal', 'kasarna-modal', 'arrow-modal', 'wolf-modal'].forEach(id => { const m = $(id); if (m) m.remove(); });
  if (S.overflow) { const it = ITEM_BY_ID[S.overflow.id]; overflowSell(); aiLog(`${p.name} neměl místo – prodal „${it.name}“.`); return 'ovf'; }
  if (!$('item-modal').classList.contains('hidden')) $('item-modal').classList.add('hidden');
  const C = S.combat;
  if (C) {
    if (C.type === 'boss' && C.rr) { const bad = C.rr.v <= 3 || C.rr.hp0 - C.F.hero.hp >= 3 || (C.F.boss.sh + C.F.boss.hp) >= C.rr.boss0; // v37 Zyrasha Pod kamenem: opakuje slabý hod (1–3, průměr nového je 3,5), kolo bez zásahu nebo ztrátu ≥ 3 ❤️
      if (bad) { const v = nextRoll(); combatReroll(v); aiLog(`${p.name} zopakovala hod pod kamenem (nový hod ${v}).`); return 'reroll'; } combatKeep(); return 'keep'; }
    if (C.type === 'boss') { const F = C.F;
      if (F.done) { if (C.bindOffer) { bindCreatureChoice(!p.creature); return 'bind'; } closeCombat(); return 'close'; }
      const offs = GSCombat.offers(F);
      if (GSCombat.needsChoice(F)) { const req = offs.filter(o => o.req); const o = pick(req.length ? req : offs); combatChoose(o.id); aiLog(`${p.name} volí: ${o.label.replace(/<[^>]+>/g, '')}`); return 'choose'; }
      if (canGruptaKnife()) { gruptaKnifeThrow(); aiLog(`${p.name} hází před bojem nůž na bosse (−${GRUPTA_KNIFE_BOSS} zranění)!`); return 'knife'; }
      if (!F.potionUsed && F.hero.potions && F.hero.hp <= 4 && F.hero.hp < MAX_HP) { GSCombat.drink(F); save(); renderCombat(); aiLog(`${p.name} pije léčivý lektvar.`); return 'drink'; }
      combatRoll(nextRoll()); return 'roll';
    }
    if (!C.done) { if (canGruptaKnife()) { gruptaKnifeThrow(); aiLog(`${p.name} hází před soubojem nůž na soupeře (−${GRUPTA_KNIFE_PVP} ❤️)!`); return 'knife'; } pvpRoll(nextRoll()); return 'pvp'; }
    closeCombat(); return 'close';
  }
  if (S.finalePending) { const m = $('finale-modal'); if (m) m.remove(); const t = aiFinaleTarget(p);
    if (t == null) { const fb = finaleBosses(p)[0]; aiStats.finales++; aiLog(`${p.name} nemá soupeře svého zaměření – finální výzva proti bossovi ${fb.name}!`); startFinaleBoss(fb.id); return 'finale'; } aiStats.finales++; aiLog(`${p.name} vyzývá na finální souboj: ${S.players[t].name}!`); startFinale(t); return 'finale'; }
  if (S.evq && S.evq.k === 'rumor') { const q = S.players[S.evq.t]; // v31: AI volí pomluvu, která soupeře nejvíc bolí
    const k = q.gold >= 8 ? 'lakomec' : roleOf(q) === 'diplomat' || q.hp <= 5 ? 'zlodej' : ['tank', 'fighter', 'assassin', 'hunter', 'hybrid'].includes(roleOf(q)) && atkKeyOf(q) === 'boj' ? 'zbabelec' : 'podvodnik';
    evqAct(k); aiLog(`${p.name} pomlouvá: ${q.name} je ${RUMORS[k].n}.`); return 'rumor'; }
  if (S.evq && S.evq.k === 'king') { const c = p.gold < 3 ? 'gold' : 'stat'; evqAct(c); aiLog(`${p.name} pomohl králi: ${c === 'gold' ? '+4 🪙' : '+1 ' + STAT_NAME[atkKeyOf(p)]}.`); return 'king'; } // v31: trvalá vlastnost, jen chudák bere zlato
  if (S.evq) { const Q = S.evq; if (Q.k === 'guard') { const pay = p.gold >= 5 || (p.gold >= 3 && (p.karma || 0) <= 0 && Math.random() < 0.5); aiLog(`${p.name}: stráž u brány – ${pay ? 'platí clo' : 'bojuje'}.`); evqAct(pay ? 'pay' : 'fight', nextRoll()); }
    else { aiLog(`${p.name} hází kvůli zlodějům.`); evqAct('roll', nextRoll()); } return 'evq'; }
  if (S.npc) {
    if (S.npc.hideAsk) { npcHide(true); aiLog(`${p.name} se schovává pod kámen – ztráta ❤️ se ruší.`); return 'npc-hide'; } // v37 Zyrasha: AI kámen vždy použije
    if (!S.npc.pick) { const o = aiNpcChoice(p); aiLog(`${p.name} řeší NPC kartu: ${NPC_KIND[o.kind].n}${o.extra ? ' (zvláštní volba)' : ''}.`); npcPick(o.key); return 'npc-pick'; }
    if (!S.npc.res) { const { o } = npcCur(); if (o.mode === 'dice') npcRoll(nextRoll()); else npcDecide(rnd(o.options.length)); return 'npc-res'; }
    if (snakeReady(p) && !S.npc.snakeUsed && S.npc.res && S.npc.res.includes('npc-res bad')) { npcSnakeRetry(); aiLog(p.name + ' využil Hloupého hada s parohy – zkouší NPC úkol znovu.'); return 'snake'; }
    if (S.npc.offer) { const f = S.npc.offer, acc = (p.quests || []).length < 3 && (isCloud() || (aiCfg().pvp ? f.dist <= 4 || f.gp : Math.random() < 0.6)); npcQuest(acc); aiLog(`${p.name} ${acc ? 'přijímá cestovní úkol' : 'bere odměnu hned'}.`); return 'npc-offer'; }
    finishNpc(); return 'end';
  }
  if (S.pending) {
    const P = S.pending;
    if (P.stage === 'choice') { const o = SEARCH_BY_ID[P.out];
      const ch = o.choices.map(c => { if (!c.check) return { c, s: 0.5 }; const k = checkStat(p, c.check.k), s = stat(p, k) + stat(p, 'spec'); let n = 0; for (let r = 1; r <= 6; r++) if (r === 6 || (r !== 1 && r + s >= c.check.d)) n++; return { c, s: n / 6 + (p.hp <= 3 ? -0.3 : 0) }; }).sort((a, b) => b.s - a.s);
      choosePending(ch[0].c.id); return 'choice'; }
    rollPending(nextRoll()); return 'pend';
  }
  // v70 AI: Thorne – Otrávené šípy na sousedního bosse nebo protihráče
  if (ARROW_HEROES.has(p.hero) && !S.arrowUsed) {
    const tg = poisonArrowTargets(p).filter(t => t.hp > 1);
    if (tg.length) {
      const pickT = tg.find(t => t.kind === 'boss') || tg[0];
      usePoisonArrow(pickT.kind, pickT.id);
      aiLog(`${p.name} vystřelil otrávený šíp na ${pickT.name} (${pickT.locName}).`);
      return 'arrow';
    }
  }
  // v70 AI: Hargan – Věrný vlk každé 2. kolo na bosse
  if (lawsuitReady(p)) {
      const ltg = lawsuitTargets(p);
      if (ltg.length) {
        const pickL = ltg.slice().sort((a, b) => (b.gold - a.gold) || (a.karma - b.karma))[0];
        useLawsuit(pickL.id);
      }
    }
    if (wolfReady(p)) {
    const wt = wolfTargets(p).slice().sort((a, b) => (a.tier - b.tier) || ((bossState(a.id).hp + bossState(a.id).sh) - (bossState(b.id).hp + bossState(b.id).sh)));
    if (wt.length) {
      sendHarganWolf(wt[0].id);
      aiLog(`${p.name} vyslal Věrného vlka proti bossovi ${wt[0].name}.`);
      return 'wolf';
    }
  }
  // Olgrich ve dne: přečkat den, když je zraněný nebo stojí ve městě s dobrými akcemi
  if (isDayFor(p) && S.steps === 0 && !S.dayStay && !S.acted && (p.hp <= 4 || (isSettlement(BY_ID[p.loc]) && aiActions(p).length >= 2 && Math.random() < 0.5))) {
    stay(); aiLog(`${p.name} přečká den.`); return 'daystay'; }
  const key = S.round + ':' + S.steps + ':' + p.loc + ':' + (S.dayLeft || 0) + ':' + (S.usedN || 0) + ':' + (S.bonusUses || 0);
  if (titleCan(p) && p.gold >= TITLE_PRICE) { const D = distances(p.loc), v = PLACES.filter(l => l.type === 'village').sort((a, b) => (D[a.id] ?? 99) - (D[b.id] ?? 99))[0]; // v31 Volby: AI s ≥10 🪙 koupí titul v nejbližší vesnici
    if (v) { buyTitle(v.id); aiLog(`${p.name} kupuje šlechtický titul ve vesnici ${v.name}.`); return 'title'; } }
  if (msgCan(p)) { deliverMsg(); aiLog(`${p.name} předal starostův vzkaz kapitánovi.`); return 'msg'; }
  if (S.steps < MAXST() && kingCan(p) && !S.canUse && S.steps > 0) { stay(); aiLog(`${p.name} zůstává v Telgarionu – král potřebuje pomoct.`); return 'king-stay'; }
  if (S.steps < MAXST() && courtFor(p) && hasKrcma(p.loc) && !S.canUse && S.steps > 0) { stay(); aiLog(`${p.name} zůstává v krčmě (Čas na dvoření).`); return 'court'; }
  if (aiFreeKey !== key) { aiFreeKey = key; if (aiFreeActions(p)) return 'free'; }
  if (S.canUse && p.hero === 'houbik' && aiHeroAbility(p)) return 'hab'; // v82 Houbík: Výtrusný oblak za akci lokace
  if (S.canUse && aiSkipKey !== key) {
    aiSkipKey = key;
    const acts = aiActions(p), best = acts[0];
    const marchLeft = S.steps < MAXST();
    const keep = marchLeft && !S.dayStay && mountTurn() && usesLeft() === 1 && S.steps < MAXST(); // v25: poslední akci s mountem šetří, je-li tady slabá
    if (best && (best.v >= (keep ? 3.5 : 2.5) || !marchLeft || S.dayStay)) {
      if (best.aid === 'drain') { aiLog(`${p.name} vysává duši hráči ${S.players[best.q].name}.`); drainSoul(best.q); return 'act'; }
      if (best.aid === 'pvp') { aiLog(`${p.name} vyzývá vedoucího hráče ${S.players[best.q].name} na souboj!`); aiStats.pvp++; startPvp(p, S.players[best.q]); return 'pvp-start'; }
      aiLog(`${p.name} (${BY_ID[p.loc].name}): ${ABILITIES[best.aid].name}${best.opt && !String(best.opt).startsWith('coal') ? '' : ''}.`);
      if (best.aid === 'boss') aiStats.fights++;
      useAbility(best.aid, best.opt, best.mount); return 'act';
    }
  }
  if (S.steps < MAXST()) { if (aiMarch(p)) return 'march'; stay(); return 'stay'; }
  endTurn(); return 'endturn';
}
async function aiRun() {
  if (isGuest() && !netAsyncLocal()) return;
  if (aiBusy || !aiTurnNow()) return;
  aiBusy = true; const gen = aiGen; document.body.classList.add('ai-turn'); aiBar();
  try {
    while (S && !S.over && aiTurnNow() && gen === aiGen) {
      const tk = S.round + ':' + S.cur;
      if (tk !== aiTurnKey) { aiTurnKey = tk; aiStepsThisTurn = 0; aiCache = {}; aiStats.turns++; }
      if (eventOpen()) { await aiSleep(250); continue; }
      if (S.fleeAsk) { await aiSleep(250); continue; } // v27: napadený Anchelus (člověk) se rozhoduje // v26: karta osudu – AI počká, až ji hráč přečte
      if (S.orc ? ++aiOrcSteps > 400 : ++aiStepsThisTurn > 90) { aiForce(); continue; }
      let r;
      try { r = aiStep(); } catch (e) { aiStats.errors.push(String(e && e.stack || e).slice(0, 300)); console.error(e); aiForce(); continue; }
      if (r === 'stop') break;
      if (r === 'orc-wait') { aiStepsThisTurn--; await aiSleep(250); continue; }
      const d = aiDelay * (r === 'roll' || r === 'pvp' || r === 'npc-res' || r === 'pend' ? 1.2 : r === 'end' ? 1.3 : r === 'free' || r === 'ovf' ? 0.3 : 1);
      if (d > 0) await aiSleep(d); else await Promise.resolve();
      if (r === 'end') aiBar();
    }
  } finally { aiBusy = false; // vítěz finále (AI): chvíli ukázat výsledek, pak vítězná obrazovka
    if (S && S.over && S.combat && isAI(cur()) && gen === aiGen) setTimeout(() => { if (S && S.over && S.combat) closeCombat(); }, Math.max(0, aiDelay * 2.5));
    document.body.classList.toggle('ai-turn', aiTurnNow()); aiBar(); if (aiTurnNow() && gen === aiGen) aiKick(); }
}
function aiForce() { // pojistka proti zaseknutí: dotáhni tah do konce
  aiStats.forced++;
  const p = cur(); aiLog(`${p.name}: pojistka – tah ukončen.`);
  ['mount-modal', 'ship-modal', 'finale-modal'].forEach(id => { const m = $(id); if (m) m.remove(); });
  S.pending = null; S.overflow = null; $('item-modal').classList.add('hidden');
  if (S.orc) { orcForce(); return; }
  if (S.combat) { S.combat = null; $('combat').classList.add('hidden'); }
  if (S.finalePending) { S.finalePending = false; }
  $('npc').classList.add('hidden'); S.npc = null; passTurn();
}
function aiKick(ms) {
  if (isGuest() && !netAsyncLocal()) return;
  clearTimeout(aiTimer);
  if (!aiTurnNow()) { document.body.classList.remove('ai-turn'); aiBar(); return; }
  document.body.classList.add('ai-turn'); aiBar();
  aiTimer = setTimeout(() => aiRun(), ms != null ? ms : Math.max(0, aiDelay));
}
function aiBar() {
  let b = $('ai-bar');
  if (!S || !S.players || !S.players.some(isAI) || !$('screen-game').classList.contains('active') || NET.role) { if (b) b.classList.add('hidden'); return; }
  if (!b) { b = el('div', 'ai-bar'); b.id = 'ai-bar'; document.body.appendChild(b); }
  const p = cur(), on = aiTurnNow(), fast = aiDelay <= 150;
  b.classList.remove('hidden'); b.classList.toggle('idle', !on);
  b.innerHTML = on ? `<span class="ai-who">🤖 Hraje počítač: <b>${p.name}</b> · ${aiCfg().n}</span><button class="btn btn-sm ${fast ? 'btn-gold' : 'btn-dark'}" id="ai-fast" title="Zrychlit tahy počítače">⏩ ${fast ? 'Rychle' : 'Zrychlit'}</button>`
    : `<span class="ai-who">🤖 Soupeři: ${aiCfg().n} obtížnost</span><button class="btn btn-sm ${fast ? 'btn-gold' : 'btn-dark'}" id="ai-fast" title="Rychlost tahů počítače">⏩ ${fast ? 'Rychle' : 'Normálně'}</button>`;
  $('ai-fast').onclick = () => { aiSetSpeed(aiDelay <= 150 ? 650 : 120); };
}
function aiSetSpeed(ms) { aiDelay = ms; try { localStorage.setItem('grumpstone_aispeed', String(ms)); } catch (e) {} aiBar(); }

// ======================================================================
// ---------- v20 ONLINE HRA (WebRTC přes PeerJS; hostitel je autorita) ----------
// Hostitel drží stav S, hází kostkami a hraje za počítačové hráče. Hosté posílají jen AKCE (stejné funkce jako UI/AI),
// hostitel je ověří (je hráč na tahu?), provede a rozešle serializovaný stav. Hosté vidí ovládání jen ve svém tahu.
// ======================================================================
const NET_SITE = 'https://karelhalouka940507-ops.github.io/grumpstone/';
const NET_PREFIX = 'grumpstone-kh-', NET_PROTO = 1;
const NET = { role: null, peer: null, code: null, mySeat: 0, conns: {}, seatOf: new Map(), tokens: {}, hostConn: null, applying: false, bcastT: null, lobby: false,
  status: '', ui: {}, onList: [], left: false, turnFetched: null, retry: 0, name: '', notifyMap: {}, asyncReady: false, pollT: null, cloudBusy: false, cloudStatus: '' };
const isGuest = () => NET.role === 'guest';
const isHostNet = () => NET.role === 'host';
const netInGame = () => !!(S && S.online && !NET.lobby);
// v80: spojení je „živé“ až po uvítání od hostitele na TOMTO spojení – otevřené, ale ještě neuvítané spojení zahazovalo akce
const netHostLive = () => isGuest() && !!(NET.hostConn && NET.hostConn.open) && !NET.hostStale && NET.welcomedVia === NET.hostConn;
// v80: rozdělaný / neodeslaný lokální tah má přednost – dokud není v cloudu, hraje host tahově i při živém spojení (hostitel by jeho postup neznal)
const netAsyncLocal = () => isGuest() && netInGame() && (!netHostLive() || netLocalAhead(NET.code));
const myTurnNet = () => !NET.role || !S || !S.players || ctrlIdx() === NET.mySeat; // v32: při uhranutí ovládá mág
function netQuery() { try { return new URLSearchParams(location.search); } catch (e) { return new URLSearchParams(''); } }
function netIce() {
  const base = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
  const cfg = window.GRUMP_NET || {}; let extra = [];
  try { extra = JSON.parse(localStorage.getItem('grumpstone_turn') || 'null') || []; } catch (e) {}
  return base.concat(cfg.turn || [], NET.turnFetched || [], extra);
}
async function netFetchTurn() { // volitelné: vlastní bezplatný účet metered.ca (20 GB/měsíc) → TURN pro mobilní data / přísné NAT
  const c = window.GRUMP_NET || {}; if (!c.meteredApp || !c.meteredKey || NET.turnFetched) return;
  try { const r = await fetch(`https://${c.meteredApp}.metered.live/api/v1/turn/credentials?apiKey=${encodeURIComponent(c.meteredKey)}`); if (r.ok) NET.turnFetched = await r.json(); } catch (e) {}
}
function netPeerOpts() {
  const o = { debug: 0, config: { iceServers: netIce() } }, ph = netQuery().get('peerhost'); // ?peerhost=localhost:9000 = vlastní PeerJS server (testy)
  if (ph) { const [h, pt] = ph.split(':'); Object.assign(o, { host: h, port: +pt || 9000, path: '/', secure: false }); }
  if (netQuery().get('ice') === 'blocked') o.config = { iceServers: [], iceTransportPolicy: 'relay' }; // test: přímé spojení nikdy nevznikne
  return o;
}
const netNewCode = () => 'GRUM-' + String(1000 + rnd(9000));
const netNorm = c => { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (/^\d{4}$/.test(c)) c = 'GRUM' + c; return c.length === 8 ? c.slice(0, 4) + '-' + c.slice(4) : ''; };
const netPeerId = code => NET_PREFIX + code.toLowerCase();
const netToken = () => Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 10)).join('');
const netLink = code => NET_SITE + '?room=' + code;
function netStatus(t) { NET.status = t; const e = $('net-status'); if (e) e.innerHTML = t; netBar(); }
function netSaveHost() { try { localStorage.setItem('grumpstone_host', JSON.stringify({ code: NET.code, tokens: NET.tokens })); } catch (e) {} }
function netLoadHost() { try { return JSON.parse(localStorage.getItem('grumpstone_host') || 'null'); } catch (e) { return null; } }
function netSaveGuest(o) { try { localStorage.setItem('grumpstone_net', JSON.stringify(o)); } catch (e) {}
  try { if (o && o.code) { const all = JSON.parse(localStorage.getItem('grumpstone_seats') || '{}') || {}; all[o.code] = o; localStorage.setItem('grumpstone_seats', JSON.stringify(all)); } } catch (e) {} }
function netSeatFor(code) { // místo hráče v této místnosti (i když se mezitím připojil do jiné)
  const g = netLoadGuest(); if (g && g.code === code && g.token) return g;
  try { const all = JSON.parse(localStorage.getItem('grumpstone_seats') || '{}') || {}; return all[code] && all[code].token ? all[code] : null; } catch (e) { return null; } }
function netLoadGuest() { try { return JSON.parse(localStorage.getItem('grumpstone_net') || 'null'); } catch (e) { return null; } }
function netLeave() {
  NET.left = true; clearTimeout(NET.retryT); clearTimeout(NET.relayT); clearTimeout(NET.failT); netStopPoll(); netRelayStop(); netWakeLock(false); clearTimeout(NET.syncT); clearTimeout(NET.syncMsgT);
  Object.assign(NET, { welcomed: false, welcomedVia: null, via: null, relayOpen: false, p2pOpen: false, asyncReady: false, cloudStatus: '', notifyMap: {}, syncMsg: '' });
  try { if (NET.peer) NET.peer.destroy(); } catch (e) {}
  Object.assign(NET, { role: null, peer: null, conns: {}, seatOf: new Map(), hostConn: null, lobby: false, status: '', onList: [] });
  document.body.classList.remove('not-mine', 'net-on'); const b = $('net-bar'); if (b) b.classList.add('hidden');
}
// ---------- HOSTITEL ----------
async function netHost(resume) {
  netLeave(); NET.left = false; NET.lobby = typeof resume !== 'string'; await netFetchTurn();
  const saved = netLoadHost();
  NET.role = 'host'; NET.mySeat = 0; NET.gids = {}; NET.code = typeof resume === 'string' ? resume : (resume && saved ? saved.code : netNewCode());
  NET.tokens = resume && saved && saved.code === NET.code ? (saved.tokens || {}) : {};
  NET.notifyMap = {}; const _nt = netMyNotifyTopic(); if (_nt) NET.notifyMap[0] = _nt;
  document.body.classList.add('net-on');
  if (typeof resume === 'string') { netStartPoll(); netCloudCheck(true); }
  let tries = 0; netWakeLock(true);
  netRelayHost(); // záložní spojení přes server běží vždy souběžně
  const open = () => {
    if (NET.role !== 'host' || typeof Peer === 'undefined' || netMode() === 'relay') return;
    const peer = new Peer(netPeerId(NET.code), netPeerOpts()); NET.peer = peer;
    netStatus(resume ? `⏳ Obnovuji místnost ${NET.code}…` : '⏳ Zakládám místnost…');
    peer.on('open', () => { tries = 0; NET.p2pOpen = true; netHostReady(); });
    peer.on('connection', c => netHostConn(c));
    peer.on('disconnected', () => { if (NET.peer === peer && !peer.destroyed && NET.role === 'host') setTimeout(() => { try { peer.reconnect(); } catch (x) {} }, 2500); });
    peer.on('error', e => {
      if (NET.peer !== peer) return;
      if (e.type === 'unavailable-id') { try { peer.destroy(); } catch (x) {}
        if (!resume && !netInGame()) { NET.code = netNewCode(); NET.tokens = {}; NET.relayOpen = false; netRelayHost(); return setTimeout(open, 200); }
        if (tries++ < 40) { netStatus(`⏳ Server ještě drží kód ${NET.code} (po obnovení stránky) – zkouším znovu…`); return setTimeout(open, 3000); } }
      if (e.type === 'network' || e.type === 'server-error' || e.type === 'socket-error' || e.type === 'socket-closed') { NET.p2pOpen = false; if (!NET.relayOpen) netStatus('⚠️ Spojení se serverem pro párování vypadlo – zkouším znovu…'); try { peer.destroy(); } catch (x) {} return setTimeout(open, 4000); }
      if (!NET.relayOpen) netStatus('⚠️ ' + (e.type || e));
    });
  };
  open();
}
function netHostReady() {
  if (!isHostNet()) return; netSaveHost();
  netStatus(`✅ Místnost <b>${NET.code}</b> je otevřená – pošli kód nebo odkaz přátelům.`);
  if (netInGame()) netBroadcast(true); else netRenderSetup();
}
function netHostConn(c) {
  c.on('data', m => { try { netHostMsg(c, m); } catch (e) { console.error(e); } });
  c.on('close', () => { const s = NET.seatOf.get(c); NET.seatOf.delete(c);
    if (s != null && NET.conns[s] === c) { delete NET.conns[s]; if (netInGame()) { addLog(`🌐 ${S.players[s] ? S.players[s].name : 'Hráč'} se odpojil.`); netBroadcast(); renderAll(); } else netLobbyBroadcast(); } });
  c.on('error', () => {});
}
function netBind(c, seat) { const old = NET.conns[seat]; if (old && old !== c) { NET.seatOf.delete(old); try { old.close(); } catch (e) {} } NET.conns[seat] = c; NET.seatOf.set(c, seat); }
const netSend = (c, m) => { try { if (c && c.open) c.send(m); } catch (e) {} };
function netHostMsg(c, m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'hello') return netHostHello(c, m);
  const seat = NET.seatOf.get(c); if (seat == null) return;
  if (m.t === 'ping') return netSend(c, { t: 'pong' });
  if (m.t === 'seat') return netLobbySeat(seat, m);
  if (m.t === 'notify') {
    const t = typeof m.topic === 'string' && /^grumpstone-u-[a-z0-9]{8,32}$/.test(m.topic) ? m.topic : '';
    if (t) NET.notifyMap[seat] = t; else delete NET.notifyMap[seat];
    if (S && S.online) { S.online.notify = S.online.notify || {}; if (t) S.online.notify[seat] = t; else delete S.online.notify[seat]; save(); netCloudSave('notify'); }
    if (netInGame()) netBroadcast(); else netLobbyBroadcast();
    return;
  }
  if (m.t === 'act') { const a0 = String(m.a), ar0 = Array.isArray(m.args) ? m.args : []; // v80: před akcí hosta převezmi novější stav z cloudu (host hrál mezitím tahově)
    return netHostSyncCloud().catch(() => {}).then(() => { if (NET.seatOf.get(c) === seat) netApply(seat, a0, ar0); }); }
}
async function netHostHello(c, m) {
  const name = String(m.name || '').trim().slice(0, 18);
  NET.gids = NET.gids || {};
  let seat = m.token ? Object.keys(NET.tokens).map(Number).find(i => NET.tokens[i] === m.token) : undefined;
  if (seat == null && m.token && S && S.online && S.online.tokens) seat = Object.keys(S.online.tokens).map(Number).find(i => S.online.tokens[i] === m.token);
  if (seat == null && m.gid && NET.gids[m.gid] != null) seat = NET.gids[m.gid]; // stejné zařízení, jiná cesta (přímo / přes server)
  if (netInGame()) { // hra běží – jen návrat na vlastní místo
    if (seat != null && S.players[seat] && m.token && !NET.tokens[seat]) { NET.tokens[seat] = m.token; netSaveHost(); }
    if (seat == null || !S.players[seat]) return netSend(c, { t: 'reject', msg: 'Hra už běží – připojit se může jen hráč, který v ní sedí (ze stejného zařízení).' });
    await netHostSyncCloud();
    netBind(c, seat); const p = S.players[seat];
    if (p.aiTakeover) { p.ai = false; p.aiTakeover = false; }
    if (typeof m.notify === 'string' && /^grumpstone-u-[a-z0-9]{8,32}$/.test(m.notify)) { S.online.notify = S.online.notify || {}; S.online.notify[seat] = m.notify; NET.notifyMap[seat] = m.notify; }
    addLog(`🌐 ${p.name} je zase online.`);
    netSend(c, { t: 'welcome', seat, token: m.token, code: NET.code, started: true }); renderAll(); netBroadcast(true); return;
  }
  if (!NET.lobby) return netSend(c, { t: 'reject', msg: 'Hostitel zatím nemá otevřenou místnost.' });
  if (seat != null && setup.players[seat]) { netBind(c, seat); if (name) setup.players[seat].name = name; }
  else {
    if (setup.players.length >= maxPl()) return netSend(c, { t: 'reject', msg: `Místnost je plná (${maxPl()} hráčů).` });
    const pl = defaultPlayer(setup.players.length), used = new Set(setup.players.map(q => q.hero));
    { const lk = fzSideLock(), pool = HEROES.filter(h => !used.has(h.id)); pl.hero = lk ? null : pick(pool.length ? pool : HEROES).id; } pl.name = name || pl.name; pl.kind = 'guest'; pl.ai = false; // v40 frozen: host si hrdinu vybere sám
    setup.players.push(pl); setup.n = setup.players.length;
    const i = setup.players.length - 1; NET.tokens[i] = netToken(); netBind(c, i);
  }
  const i = NET.seatOf.get(c); if (m.gid) NET.gids[String(m.gid)] = i;
  if (typeof m.notify === 'string' && /^grumpstone-u-[a-z0-9]{8,32}$/.test(m.notify)) NET.notifyMap[i] = m.notify; else if (m.notify === '') delete NET.notifyMap[i];
  netSend(c, { t: 'welcome', seat: i, token: NET.tokens[i], code: NET.code, started: false });
  netSaveHost(); netLobbyBroadcast();
}
function netLobbyData() {
  return { code: NET.code, diff: setup.diff || 'normal', gmode: setup.gmode || 'classic', froll: setup.froll || null, seats: setup.players.map((p, i) => ({ name: p.name, hero: p.hero, color: p.color, team: p.team || null, ai: !!p.ai, kind: i === 0 ? 'host' : p.ai ? 'ai' : 'guest', on: i === 0 || !!p.ai || !!NET.conns[i], notify: !!(NET.notifyMap && NET.notifyMap[i]) })) };
}
function netLobbyBroadcast() { const d = netLobbyData(); Object.entries(NET.conns).forEach(([i, c]) => netSend(c, { t: 'lobby', you: +i, lobby: d })); netRenderSetup(); }
function netLobbySeat(seat, m) {
  const pl = setup.players[seat]; if (!pl || netInGame()) return;
  if (typeof m.name === 'string') pl.name = m.name.trim().slice(0, 18) || pl.name;
  if (m.hero && HEROES.some(h => h.id === m.hero) && !setup.players.some((q, j) => j !== seat && q.hero === m.hero) && (!fzSideLock() || heroById(m.hero).side === fzSideLock())) pl.hero = m.hero;
  if (m.vote && setup.gmode === 'frozen') fzVote(seat, String(m.vote)); // v40: hlas o stranu (jen vlastní místo)
  if (m.color && COLORS.some(c => c.id === m.color) && !setup.players.some((q, j) => j !== seat && q.color === m.color)) pl.color = m.color;
  if (setup.gmode === 'cloud') pl.team = (m.team === 'blue' || m.team === 'red') ? m.team : null; // v57
  netLobbyBroadcast();
}
function netRemoveSeat(i) { // jen počítačová místa
  if (!isHostNet() || i === 0 || !setup.players[i] || !setup.players[i].ai) return;
  setup.players.splice(i, 1); setup.n = setup.players.length;
  const t = {}, c = {}; Object.keys(NET.tokens).map(Number).forEach(k => { if (k !== i) t[k > i ? k - 1 : k] = NET.tokens[k]; });
  Object.keys(NET.conns).map(Number).forEach(k => { if (k !== i) { const cc = NET.conns[k], nk = k > i ? k - 1 : k; c[nk] = cc; NET.seatOf.set(cc, nk); } });
  Object.keys(NET.gids || {}).forEach(g => { if (NET.gids[g] === i) delete NET.gids[g]; else if (NET.gids[g] > i) NET.gids[g]--; });
  NET.tokens = t; NET.conns = c; setupTab = Math.min(setupTab, setup.n - 1); netSaveHost(); netLobbyBroadcast();
}
function netAddAI() {
  if (!isHostNet() || setup.players.length >= maxPl()) return;
  const pl = defaultPlayer(setup.players.length); pl.ai = true; pl.kind = 'ai'; setup.players.push(pl); setup.n = setup.players.length;
  aiRandomize(pl, setup.players.filter(q => q.ai).length); netLobbyBroadcast();
}
function netStart() {
  const why = setupStartWhy(); if (why) { toast(why); return; }
  if (!isHostNet() || setup.players.length < 2) { toast('Na online hru potřebuješ aspoň jednoho dalšího hráče (přítele nebo počítač).'); return; }
  NET.lobby = false;
  newGame();
  const _nt0 = netMyNotifyTopic(); if (_nt0) NET.notifyMap[0] = _nt0;
  S.online = { code: NET.code, v: NET_PROTO, seq: 1, tokens: Object.assign({}, NET.tokens), notify: Object.assign({}, NET.notifyMap), by: 0, at: Date.now(), notifiedSeq: 0 };
  S.players.forEach((p, i) => { p.remote = i !== 0 && !setup.players[i].ai; });
  addLog(`🌐 Online hra ${NET.code}: ${S.players.map(p => p.name + (p.ai ? ' 🤖' : '')).join(', ')}.`, true);
  netSaveHost(); startGame(); netBroadcast(true); netStartPoll(); netCloudSave('start');
}
const NET_DICE = new Set(['rollPending', 'combatRoll', 'pvpRoll', 'npcRoll', 'combatReroll']);
const NET_REAL = {};
function netApply(seat, a, args) {
  if (!netInGame() || S.over || !NET_REAL[a]) return;
  const p = S.players[seat];
  const ok = a === 'tradeAnswer' ? !!(S.trade && tradeSellerIdx(S.trade) === seat) : a === 'fleeAnswer' ? !!(S.fleeAsk && S.fleeAsk.b === seat && p && !p.ai) : a === 'orcAct' ? orcSeatOk(seat, args[0], args[1]) : a === 'wheelAct' ? wheelSeatOk(seat, args[0], args[1]) : seat === ctrlIdx() && p && !p.ai;
  if (!ok) { netSend(NET.conns[seat], { t: 'deny', msg: `Teď je na tahu ${charmOn() ? charmMage().name + ' (uhranutí)' : cur().name}.` }); return netBroadcast(); }
  if (NET_DICE.has(a)) args = [nextRoll()]; // náhoda jen u hostitele
  if (a === 'useHeroAbility') args = [nextRoll()]; // v82 Igiorio: hod určuje hostitel, výsledek přijde všem se stavem hry
  if (a === 'orcAct' && args[0] === 'roll') args = ['roll', nextRoll()];
  NET.applying = true;
  try { NET_REAL[a](...args.slice(0, 4)); } catch (e) { console.error('net act', a, e); } finally { NET.applying = false; }
  netBroadcast();
}
function netOnList() { return S && S.players ? S.players.map((p, i) => i === NET.mySeat || !p.remote || !!NET.conns[i]) : []; }
function netBroadcast(now) {
  if (!isHostNet() || !netInGame()) return;
  clearTimeout(NET.bcastT);
  const go = () => { const msg = { t: 'state', json: JSON.stringify(S), ui: { lastResult: lastResult || null }, on: netOnList() };
    Object.values(NET.conns).forEach(c => netSend(c, msg)); netTradeView(); netBar(); };
  if (now) go(); else NET.bcastT = setTimeout(go, 40);
}
function netHandover(i) {
  if (!isHostNet() || !S || !S.players[i] || !S.players[i].remote || NET.conns[i]) return;
  const p = S.players[i]; p.ai = true; p.aiTakeover = true; addLog(`🤖 Za odpojeného hráče ${p.name} teď hraje počítač (po návratu hraje zase sám).`);
  renderAll(); save(); if (S.cur === i) aiKick(300);
}
// ---------- HOST (připojený hráč) ----------
async function netJoin(code, name) {
  code = netNorm(code); if (!code) { netStatus('❌ Zadej kód hry, např. GRUM-4821.'); return; }
  netLeave(); NET.left = false; await netFetchTurn();
  NET.role = 'guest'; NET.code = code; NET.name = (name || '').trim().slice(0, 18); NET.retry = 0; NET.via = 'p2p'; document.body.classList.add('net-on');
  netStatus(`⏳ Připojuji se ke hře ${code}…`); netRenderSetup(); netWakeLock(true);
  netCloudResume(code);
  NET.failT = setTimeout(() => { if (isGuest() && !NET.welcomed && !NET.asyncReady) netStatus(`⏳ Hra ${code} se zatím nenačetla. Zkontroluj kód a připojení k internetu. Rozehraná hra se načte z cloudu, i když zakladatel není online. <button class="btn btn-gold btn-sm" id="net-retry">🔄 Zkusit znovu</button>`); }, 20000);
  if (typeof Peer === 'undefined' || netMode() === 'relay') return netRelayGuest();
  NET.relayT = setTimeout(() => { if (isGuest() && !NET.welcomed) netRelayGuest(); }, 6000); // přímé spojení se do 6 s neotevřelo → přes server
  const peer = new Peer(netPeerOpts()); NET.peer = peer;
  peer.on('open', () => netConnect());
  peer.on('disconnected', () => { if (NET.peer === peer && !peer.destroyed && isGuest()) setTimeout(() => { try { peer.reconnect(); } catch (x) {} }, 2500); });
  peer.on('error', e => { if (NET.peer !== peer || !isGuest()) return;
    if (netMode() !== 'p2p') { if (!NET.welcomed) netRelayGuest(); return; } // přímo to nejde → záložní spojení přes server
    if (e.type === 'peer-unavailable') { if (!NET.asyncReady && !netInGame()) netStatus(`⏳ Čekám na hru ${code} – zkouším znovu… (jakmile je hra rozehraná, načte se z cloudu i bez hostitele)`); clearTimeout(NET.retryT); NET.retryT = setTimeout(netConnect, 4000); return; }
    netStatus('⚠️ ' + (e.type || e)); clearTimeout(NET.retryT); NET.retryT = setTimeout(() => { if (isGuest() && peer.destroyed) netJoin(code, NET.name); }, 5000); });
}
function netConnect() {
  if (!isGuest() || !NET.peer || NET.peer.destroyed || NET.left || NET.via === 'relay') return;
  if (NET.peer.disconnected) { try { NET.peer.reconnect(); } catch (e) {} }
  const saved = netSeatFor(NET.code), token = saved ? saved.token : null;
  const c = NET.peer.connect(netPeerId(NET.code), { reliable: true }); NET.hostConn = c;
  c.on('open', () => { NET.retry = 0; c.send({ t: 'hello', name: NET.name || (saved && saved.name) || '', token, gid: NR.id, notify: netMyNotifyTopic(), v: NET_PROTO }); });
  c.on('data', m => { try { netGuestMsg(m); } catch (e) { console.error(e); } });
  c.on('close', () => { if (NET.hostConn !== c || !isGuest() || NET.left || NET.via === 'relay') return; NET.hostConn = null; if (NET.welcomedVia === c) NET.welcomedVia = null;
    if (netInGame()) { NET.asyncReady = true; netStatus('☁️ Hraje se na dálku – stav hry se ukládá do cloudu.'); netSync(); netCloudCheck(true); netFlushPending(); }
    else netStatus('⚠️ Spojení s hostitelem přerušeno – připojuji znovu…');
    clearTimeout(NET.retryT); NET.retryT = setTimeout(netConnect, 3000);
    if (netMode() !== 'p2p') { clearTimeout(NET.relayT); NET.relayT = setTimeout(() => { if (isGuest() && (!NET.hostConn || !NET.hostConn.open)) netRelayGuest(); }, 6000); } });
  c.on('error', () => {});
}
function netGuestMsg(m) {
  if (!m || typeof m !== 'object') return;
  if (m.t === 'welcome') { NET.mySeat = m.seat; NET.welcomed = true; NET.welcomedVia = NET.hostConn; clearTimeout(NET.failT); clearTimeout(NET.relayT);
    netSaveGuest({ code: m.code, token: m.token, seat: m.seat, name: NET.name });
    netStatus(`${netViaLabel()} · ` + (m.started ? `✅ Zpět ve hře ${m.code}.` : `ke hře <b>${m.code}</b> – vyber si hrdinu a počkej na start.`)); netRenderSetup(); return; }
  if (m.t === 'reject') {
    const keep = NET.code;
    netCloudResume(keep).then(ok => { if (ok || !isGuest() || NET.code !== keep) return;
      netStatus('❌ ' + m.msg); netLeave(); NET.code = keep; netStatus('❌ ' + m.msg); netRenderSetup(); });
    return;
  }
  if (m.t === 'pong') { NET.pongAt = Date.now(); if (NET.hostStale) { NET.hostStale = false; netBar(); } return; }
  NET.pongAt = Date.now();
  if (m.t === 'ping') return;
  if (m.t === 'deny') { toast('⏳ ' + m.msg); return; }
  if (m.t === 'lobby') { NET.mySeat = m.you; const L = m.lobby;
    setup = { n: L.seats.length, mode: 'online', diff: L.diff, gmode: L.gmode || 'classic', froll: L.froll || null, players: L.seats.map(s => ({ name: s.name, hero: s.hero, color: s.color, team: s.team || null, ai: s.ai, kind: s.kind, on: s.on, notify: !!s.notify })) };
    setupTab = m.you; if (!$('screen-setup').classList.contains('active') && !(S && $('screen-game').classList.contains('active'))) show('screen-setup'); renderSetup(); return; }
  if (m.t === 'state') {
    const incoming = JSON.parse(m.json);
    if (S && S.online && incoming.online && S.online.code === incoming.online.code) {
      const inSeq = incoming.online.seq || 0, mySeq = S.online.seq || 0;
      if (inSeq < mySeq) return;
      if (inSeq === mySeq && netLocalAhead(NET.code)) return; // rozdělaný tah / neodeslaný tah je novější
    }
    const first = !S || !S.online || !$('screen-game').classList.contains('active');
    const prevLog = S && S.log ? S.log.slice() : [];
    S = incoming; sanitizeItems(); NET.ui = m.ui || {}; NET.onList = m.on || []; NET.asyncReady = true;
    try { localStorage.setItem('grumpstone_async_' + NET.code, JSON.stringify(S)); } catch (e) {}
    if (window.Juice && !first) Juice.netLogs(prevLog, S.log);
    if (first) { panelLoc = null; startGame(); }
    netStartPoll();
    netSync();
  }
}
function netSendAct(a, args) {
  const c = NET.hostConn;
  if (!c || !c.open) {
    if (netAsyncLocal() && NET_REAL[a]) { if (!myTurnNet() && a !== 'tradeAnswer' && a !== 'fleeAnswer' && a !== 'orcAct' && a !== 'wheelAct') { toast(`⏳ Teď hraje ${cur().name}.`); return; } try { NET_REAL[a](...args.slice(0, 4)); } catch (e) { console.error('async act', a, e); } return; }
    toast('⏳ Připojuji se ke hře…'); return;
  }
  if (!myTurnNet() && a !== 'tradeAnswer') { toast(`⏳ Teď hraje ${cur().name}.`); return; }
  c.send({ t: 'act', a, args });
}
// Překreslení u hosta podle stavu od hostitele (modaly jen pro hráče na tahu)
function netSync() {
  if (!S || !S.players) return;
  const mine = myTurnNet();
  renderAll();
  if (S.over) { $('combat').classList.add('hidden'); $('npc').classList.add('hidden'); closePanel(true); showVictory(); return; }
  if (mine) {
    lastResult = NET.ui.lastResult || null;
    if (S.combat) { closePanel(true); renderCombat(); $('combat').classList.remove('hidden'); } else $('combat').classList.add('hidden');
    if (S.npc) openNpc(); else $('npc').classList.add('hidden');
    if (!S.combat && !S.npc) {
      if (S.pending) openPanel(S.pending.loc);
      else if (panelLoc) { const keepA = selAbility; renderPanel(); $('panel').classList.remove('hidden'); $('panel-backdrop').classList.remove('hidden'); selAbility = keepA; }
    }
    if (S.overflow && S.overflow.pi === NET.mySeat) renderOverflow(); else if (!S.overflow && $('item-body').querySelector('.ovf-h')) $('item-modal').classList.add('hidden');
    if (S.finalePending && !S.combat && !$('finale-modal')) openFinale();
  } else {
    if (panelLoc) closePanel(true); $('npc').classList.add('hidden'); $('combat').classList.add('hidden');
    const fm = $('finale-modal'); if (fm) fm.remove(); $('item-modal').classList.add('hidden');
  }
  netTradeView();
}
function netTradeView() {
  if (!NET.role || !S || !S.players) return;
  const tr = $('trade');
  if (S.trade && tradeSellerIdx(S.trade) === NET.mySeat) { TR = TR || { partner: null, dir: 'buy', item: null, offer: 1, stage: 'form' }; tr.classList.add('net-allow'); tr.classList.remove('hidden'); renderTrade(); }
  else if (tr.classList.contains('net-allow')) { tr.classList.remove('net-allow'); if (!myTurnNet() || !S.trade) tr.classList.add('hidden'); }
  else if (S.trade && myTurnNet() && !tr.classList.contains('hidden')) renderTrade();
  else if (!S.trade && myTurnNet() && !tr.classList.contains('hidden') && TR && TR.stage === 'confirm') { TR.stage = 'form'; renderTrade(); }
}
// Lišta stavu online hry + značky připojení u hráčů
function netBar() {
  const on = !!NET.role && S && S.players && S.online && $('screen-game').classList.contains('active');
  document.body.classList.toggle('not-mine', !!on && !myTurnNet() && !S.over);
  let b = $('net-bar');
  if (!on) { if (b) b.classList.add('hidden'); return; }
  if (!b) { b = el('div', 'net-bar'); b.id = 'net-bar'; document.body.appendChild(b); }
  const p = cur(), off = isHostNet() ? (p.remote && !NET.conns[S.cur]) : NET.onList[S.cur] === false;
  const conn = isGuest() && (!NET.hostConn || !NET.hostConn.open) && !NET.asyncReady;
  const asyncWait = !myTurnNet() && !S.over && !isAI(p);
  const nOn = netNotifyOn();
  b.classList.remove('hidden'); b.classList.toggle('mine', myTurnNet()); b.classList.toggle('warn', conn);
  b.innerHTML = `<span class="nb-code" title="Kód online hry">${netAsyncLocal() ? '☁️' : isGuest() && NET.via === 'relay' ? '🛰' : '🌐'} ${NET.code || ''}</span>` +
    (conn ? `<span>${NET.status || '⚠️ Připojuji…'}</span>` : S.over ? '<span>🏁 Hra skončila</span>' : myTurnNet() ? `<span class="nb-turn">🎲 <b>Jsi na tahu!</b>${netAsyncLocal() ? ' <small>(tahová)</small>' : ''}</span>` :
      isAI(p) ? `<span>🤖 Hraje počítač: <b>${p.name}</b></span>` : `<span>⏳ Čeká se na <b>${p.name}</b>${nOn ? ' <small>(přijde 🔔)</small>' : off ? ' <i>(mimo hru)</i>' : ''}</span>`) +
    (NET.syncMsg ? `<span class="nb-sync">${NET.syncMsg}</span>` : '') +
    (asyncWait ? `<button class="btn btn-dark btn-sm nb-btn" id="net-check" title="Zkontrolovat, zda protihráč dohrál">${NET.cloudBusy ? '⏳' : '🔄'}</button>` : '') +
    `<button class="btn btn-sm ${nOn ? 'btn-gold' : 'btn-dark'} nb-btn" id="net-notify-btn" title="Upozornění na mobil, když jsi na tahu">${nOn ? '🔔' : '🔕'}</button>`;
}
function netDecorate() {
  if (!NET.role || !S || !S.online) return;
  const on = isHostNet() ? netOnList() : NET.onList;
  document.querySelectorAll('#players .pcard').forEach((c, i) => { const p = S.players[i]; if (!p) return;
    const nm = c.querySelector('.nm'); if (!nm || nm.querySelector('.net-dot')) return;
    const me = i === NET.mySeat, ok = on[i] !== false;
    nm.insertAdjacentHTML('afterbegin', `<span class="net-dot ${ok ? 'on' : 'off'}" title="${me ? 'Ty' : ok ? 'Online' : 'Odpojen'}">${me ? '⭐' : ok ? '🟢' : '🔴'}</span>`);
    if (isHostNet() && p.remote && !ok && !p.ai) c.insertAdjacentHTML('beforeend', `<button class="btn btn-dark btn-sm net-hand" data-handover="${i}">🤖 Předat počítači</button>`);
    if (p.aiTakeover) c.insertAdjacentHTML('beforeend', '<div class="net-ai-note">🤖 Za odpojeného hraje počítač</div>'); });
}
// ---------- Setup: 3. režim „🌐 Online hra“ ----------
function netRenderSetup() { if ($('screen-setup').classList.contains('active') && setup && setup.mode === 'online') renderSetup(); netBar(); }
function netSetupPanel(ab) {
  const q = netQuery(), roomQ = netNorm(q.get('room') || '');
  const box = el('div', 'net-setup'); box.id = 'net-setup';
  if (!NET.role) {
    const saved = netLoadGuest();
    box.innerHTML = `<div class="net-cols"><div class="net-card"><h3>🏠 Založit hru</h3><p>Staneš se hostitelem: hra běží na tvém zařízení a přátelům pošleš kód nebo odkaz.</p><button class="btn btn-gold" id="net-host">🏠 Založit online hru</button></div>
      <div class="net-card"><h3>🔗 Připojit se</h3><label>Kód hry <input id="net-code" placeholder="GRUM-1234" maxlength="9" value="${roomQ || (saved && saved.code) || ''}"></label>
      <label>Tvoje jméno <input id="net-name" maxlength="18" value="${(saved && saved.name) || ''}" placeholder="Jméno"></label><button class="btn btn-gold" id="net-join">🔗 Připojit se ke hře</button></div></div>
      ${netNotifyStripHtml()}
      <div id="net-status" class="net-status">${NET.status || ''}</div>`;
    ab.appendChild(box);
    const nb0 = box.querySelector('#net-setup-notify'); if (nb0) nb0.onclick = () => openNotifyModal();
    box.querySelector('#net-host').onclick = () => { const me = setup.players[0]; me.ai = false; me.kind = 'host'; setup.players = [me]; setup.n = 1; setupTab = 0; netHost(false); renderSetup(); };
    box.querySelector('#net-join').onclick = () => { setup.players = []; netJoin(box.querySelector('#net-code').value, box.querySelector('#net-name').value); };
    return;
  }
  const link = netLink(NET.code || '');
  box.innerHTML = `<div class="net-room"><div class="net-room-l">Kód hry</div><div class="net-room-code" id="net-room-code">${NET.code || '…'}</div>
    ${isHostNet() ? `<div class="net-link" id="net-link">${link}</div><div class="net-btns"><button class="btn btn-gold btn-sm" id="net-copy">📋 Kopírovat odkaz</button>${navigator.share ? '<button class="btn btn-dark btn-sm" id="net-share">📤 Sdílet</button>' : ''}</div>` : ''}</div>
    ${netNotifyStripHtml()}
    <div id="net-status" class="net-status">${NET.status || ''}</div>
    <div class="net-seats">${setup.players.map((p, i) => `<span class="net-seat ${p.ai ? 'ai' : ''}">${i === 0 ? '👑' : p.ai ? '🤖' : isHostNet() ? (NET.conns[i] ? (NET.conns[i].relay ? '🛰' : '🟢') : '🔴') : p.on !== false ? '🟢' : '🔴'} ${p.name}${i === NET.mySeat ? ' (ty)' : ''}${(isHostNet() ? NET.notifyMap[i] : p.notify) ? ' 🔔' : ''}</span>`).join('')}</div>
    ${isHostNet() ? `<div class="net-btns"><button class="btn btn-dark btn-sm" id="net-add-ai" ${setup.players.length >= maxPl() ? 'disabled' : ''}>➕ 🤖 Přidat počítač</button><button class="btn btn-dark btn-sm" id="net-leave">✖ Zrušit místnost</button></div>` :
      `<p class="hint">${NET.welcomed ? 'Čeká se, až hostitel spustí hru…' : '⏳ Připojuji se k hostiteli…'}</p><div class="net-btns"><button class="btn btn-dark btn-sm" id="net-leave">✖ Odejít</button></div>`}`;
  ab.appendChild(box);
  const nb1 = box.querySelector('#net-setup-notify'); if (nb1) nb1.onclick = () => openNotifyModal();
  const cp = box.querySelector('#net-copy'); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(link); toast('Odkaz zkopírován.'); } catch (e) { toast(link); } };
  const sh = box.querySelector('#net-share'); if (sh) sh.onclick = () => navigator.share({ title: 'Grumpstone – online hra', text: `Pojď hrát Grumpstone! Kód hry: ${NET.code}`, url: link }).catch(() => {});
  const ad = box.querySelector('#net-add-ai'); if (ad) ad.onclick = () => netAddAI();
  box.querySelector('#net-leave').onclick = () => { netLeave(); initSetup(); setup.mode = 'online'; renderSetup(); };
  if (isHostNet() && setup.players.some(p => p.ai)) {
    ab.appendChild(el('h3', '', 'Obtížnost počítače'));
    const dg = el('div', 'seg seg-wide'); dg.id = 'ai-diff';
    [['normal', '🙂 Normální'], ['hard', '😈 Těžká']].forEach(([d, t]) => { const b = el('button', setup.diff === d ? 'on' : '', t); b.dataset.diff = d; b.onclick = () => { setup.diff = d; netLobbyBroadcast(); }; dg.appendChild(b); });
    ab.appendChild(dg);
  }
}
function netSeatChanged(i) {
  if (isGuest() && i === NET.mySeat) { const pl = setup.players[i]; netSend(NET.hostConn, { t: 'seat', name: pl.name, hero: pl.hero, color: pl.color, team: pl.team || null }); }
  else if (isHostNet() && !netInGame()) netLobbyBroadcast();
}
const netCanEditSeat = i => !NET.role ? true : isGuest() ? i === NET.mySeat : (i === 0 || !!(setup.players[i] && setup.players[i].ai));
// ---------- ZÁLOŽNÍ SPOJENÍ PŘES SERVER (MQTT přes WebSocket, bez účtu) ----------
// Když se telefony nespojí napřímo (WebRTC za NAT/CGNAT), jdou zprávy přes veřejný MQTT server. Obsah je zašifrovaný klíčem z kódu hry.
const NET_RELAYS = [
  { url: 'wss://public.cloud.shiftr.io', user: 'public', pass: 'public' }, // port 443 – projde i přísnými sítěmi
  { url: 'wss://broker.hivemq.com:8884/mqtt' },
  { url: 'wss://broker.emqx.io:8084/mqtt' },
  { url: 'wss://test.mosquitto.org:8081/mqtt' }];
const netMode = () => { const q = netQuery().get('net'); if (q) return q; try { return localStorage.getItem('grumpstone_netmode') || 'auto'; } catch (e) { return 'auto'; } };
const netRelayList = () => { const u = netQuery().get('relay'); return u ? [{ url: u }] : NET_RELAYS; };
class NetMQ { // minimální klient MQTT 3.1.1 (QoS 0) přes WebSocket
  constructor(cfg, onMsg, onClose) { Object.assign(this, { cfg, onMsg, onClose, buf: new Uint8Array(0), pid: 1, ok: false }); }
  connect(ms = 7000) {
    return new Promise((res, rej) => {
      let done = false; const fin = (e) => { if (done) return; done = true; clearTimeout(t); e ? rej(e) : res(this); };
      const t = setTimeout(() => { fin(new Error('timeout')); this.close(); }, ms);
      let ws; try { ws = new WebSocket(this.cfg.url, 'mqtt'); } catch (e) { return fin(e); }
      this.ws = ws; ws.binaryType = 'arraybuffer';
      ws.onopen = () => { const enc = new TextEncoder(), s = x => { const b = enc.encode(x); return [b.length >> 8, b.length & 255, ...b]; };
        const id = 'gs' + Math.random().toString(36).slice(2, 12); let fl = 2; const pl = [...s(id)];
        if (this.cfg.user) { fl |= 0xC0; pl.push(...s(this.cfg.user), ...s(this.cfg.pass || '')); }
        this.raw(0x10, [...s('MQTT'), 4, fl, 0, 40, ...pl]); };
      ws.onmessage = e => { const d = new Uint8Array(e.data), b = new Uint8Array(this.buf.length + d.length); b.set(this.buf); b.set(d, this.buf.length); this.buf = b; this.parse(fin); };
      ws.onerror = () => fin(new Error('ws'));
      ws.onclose = () => { const was = this.ok; this.ok = false; clearInterval(this.ping); fin(new Error('closed')); if (was && this.onClose) this.onClose(this); };
    });
  }
  parse(fin) {
    for (;;) {
      const b = this.buf; if (b.length < 2) return;
      let len = 0, mul = 1, i = 1, c; do { if (i >= b.length) return; c = b[i++]; len += (c & 127) * mul; mul *= 128; } while (c & 128);
      if (b.length < i + len) return;
      const ty = b[0] >> 4, body = b.subarray(i, i + len); this.buf = b.slice(i + len);
      if (ty === 2) { if (body[1] === 0) { this.ok = true; this.ping = setInterval(() => this.raw(0xC0, []), 20000); fin(); } else fin(new Error('connack ' + body[1])); }
      else if (ty === 3) { const tl = (body[0] << 8) | body[1], topic = new TextDecoder().decode(body.subarray(2, 2 + tl)); const q = (b[0] >> 1) & 3;
        try { this.onMsg(topic, body.slice(2 + tl + (q ? 2 : 0)), this); } catch (e) { console.error(e); } }
    }
  }
  raw(h, arr) { if (!this.ws || this.ws.readyState !== 1) return false; const L = []; let n = arr.length; do { let d = n & 127; n = Math.floor(n / 128); if (n) d |= 128; L.push(d); } while (n);
    const out = new Uint8Array(1 + L.length + arr.length); out[0] = h; out.set(L, 1); out.set(arr, 1 + L.length); this.ws.send(out); return true; }
  sub(topic) { const b = new TextEncoder().encode(topic), id = this.pid++; this.raw(0x82, [id >> 8, id & 255, b.length >> 8, b.length & 255, ...b, 0]); }
  pub(topic, data, retain) { const b = new TextEncoder().encode(topic), out = new Uint8Array(2 + b.length + data.length); out[0] = b.length >> 8; out[1] = b.length & 255; out.set(b, 2); out.set(data, 2 + b.length);
    if (!this.ws || this.ws.readyState !== 1) return false; const L = []; let n = out.length; do { let d = n & 127; n = Math.floor(n / 128); if (n) d |= 128; L.push(d); } while (n);
    const pk = new Uint8Array(1 + L.length + out.length); pk[0] = retain ? 0x31 : 0x30; pk.set(L, 1); pk.set(out, 1 + L.length); this.ws.send(pk); return true; }
  close() { this.ok = false; clearInterval(this.ping); try { this.raw(0xE0, []); this.ws.close(); } catch (e) {} }
}
// šifrování + komprese + dělení na kousky
const NR = { key: null, keyCode: null, base: '', id: 'r' + Math.random().toString(36).slice(2, 10), seq: 0, last: {}, parts: {}, q: Promise.resolve() };
const b64e = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function netRelayKey(code) {
  if (NR.keyCode === code) return; const enc = new TextEncoder();
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('grumpstone-kh|' + code)));
  const t = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('topic|' + code)));
  const st = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode('state|' + code)));
  NR.key = await crypto.subtle.importKey('raw', h, 'AES-GCM', false, ['encrypt', 'decrypt']); NR.keyCode = code;
  NR.base = 'grumpstone-kh/' + Array.from(t.subarray(0, 8), x => x.toString(16).padStart(2, '0')).join('');
  NR.stateTopic = 'grumpstone-s-' + Array.from(st.subarray(0, 8), x => x.toString(16).padStart(2, '0')).join('');
}
async function netPipe(data, stream) { if (typeof CompressionStream === 'undefined') return null; const s = new Blob([data]).stream().pipeThrough(stream); return new Uint8Array(await new Response(s).arrayBuffer()); }
async function netPack(m) {
  let raw = new TextEncoder().encode(JSON.stringify(m)), z = 0;
  if (raw.length > 600) { const c = await netPipe(raw, new CompressionStream('deflate-raw')).catch(() => null); if (c) { raw = c; z = 1; } }
  const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, NR.key, raw));
  const all = new Uint8Array(13 + ct.length); all[0] = z; all.set(iv, 1); all.set(ct, 13); return all;
}
async function netUnpack(all) {
  const ct = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.subarray(1, 13) }, NR.key, all.subarray(13));
  let raw = new Uint8Array(ct); if (all[0] === 1) raw = await netPipe(raw, new DecompressionStream('deflate-raw'));
  return JSON.parse(new TextDecoder().decode(raw));
}
// Spolehlivé doručení přes MQTT (QoS 0): pořadová čísla pro každý směr, potvrzení (ack), opakované odeslání, stará/zdvojená zpráva se zahodí.
const NET_CHUNK = 12000;
NR.out = {}; NR.buf = {};
const netInbox = () => NET.role === 'host' ? NR.base + '/h' : NR.base + '/g/' + NR.id;
const netPubJ = (mq, topic, o) => mq && mq.ok && mq.pub(topic, new TextEncoder().encode(JSON.stringify(o)));
function netRelayXmit(o, s) {
  const e = o.pend.get(s); if (!e || !e.d) return; e.t = Date.now(); e.tries++;
  const b = Math.min(...o.pend.keys()), r = netInbox();
  e.d.forEach((d, i) => netPubJ(o.mq, o.topic, { f: NR.id, r, s, b, i, n: e.d.length, d }));
}
function netRelaySend(mq, topic, m) {
  const o = NR.out[topic] = NR.out[topic] || { topic, seq: 0, pend: new Map() }; o.mq = mq;
  const s = ++o.seq, kind = m.t === 'state' ? 'state' : 'x';
  if (kind === 'state') o.pend.forEach((e, k) => { if (e.kind === 'state') o.pend.delete(k); }); // novější stav nahradí starší
  const e = { kind, tries: 0, t: Date.now(), d: null }; o.pend.set(s, e);
  NR.q = NR.q.then(async () => { if (!NR.key) return; const b = b64e(await netPack(m)), n = Math.max(1, Math.ceil(b.length / NET_CHUNK));
    e.d = Array.from({ length: n }, (_, i) => b.slice(i * NET_CHUNK, (i + 1) * NET_CHUNK)); if (o.pend.has(s)) netRelayXmit(o, s); }).catch(err => console.warn('relay send', err));
}
setInterval(() => { const now = Date.now(); Object.values(NR.out).forEach(o => o.pend.forEach((e, s) => {
  if (!e.d || now - e.t < 2500) return; if (e.tries >= 15) { o.pend.delete(s); return; } netRelayXmit(o, s); })); }, 1000);
function netRelayCtl(mq, topic, c) { netPubJ(mq, topic, { f: NR.id, r: netInbox(), c }); }
// příjem: cb(f, m, mq, r) pro zprávy v pořadí; ctl(f, c, mq, r) pro řídicí (ka/bye)
function netRelayRecv(payload, mq, cb, ctl) {
  if (NR.drop == null) NR.drop = +(netQuery().get('drop') || 0); if (NR.drop && Math.random() < NR.drop) return; // test: ztráta paketů
  let p; try { p = JSON.parse(new TextDecoder().decode(payload)); } catch (e) { return; }
  if (!p || !p.f || p.f === NR.id) return;
  if (p.c) return ctl && ctl(p.f, p.c, mq, p.r);
  if (p.a != null) { const o = NR.out[p.r]; if (o) { o.mq = mq; o.pend.forEach((e, k) => { if (k <= p.a) o.pend.delete(k); }); } if (ctl) ctl(p.f, 'ack', mq, p.r); return; }
  if (typeof p.s !== 'number' || typeof p.r !== 'string') return;
  const ack = () => netPubJ(mq, p.r, { f: NR.id, r: netInbox(), a: NR.last[p.f] || 0 });
  let L = NR.last[p.f] || 0; if (p.b - 1 > L) { L = NR.last[p.f] = p.b - 1; } // odesílatel to vzdal → přeskočit
  if (p.s <= L) return ack();
  const k = p.f + ':' + p.s, part = NR.parts[k] = NR.parts[k] || { got: 0, d: [], t: Date.now() };
  if (part.d[p.i] != null) return; part.d[p.i] = p.d; part.got++;
  if (part.got < p.n) return;
  delete NR.parts[k];
  Object.keys(NR.parts).forEach(x => { if (Date.now() - NR.parts[x].t > 60000) delete NR.parts[x]; });
  const data = part.d.join('');
  NR.rq = (NR.rq || Promise.resolve()).then(async () => {
    let m; try { m = await netUnpack(b64d(data)); } catch (e) { return; }
    const bf = NR.buf[p.f] = NR.buf[p.f] || new Map(); let L2 = NR.last[p.f] || 0;
    if (p.s <= L2) return ack(); bf.set(p.s, m);
    [...bf.keys()].forEach(x => { if (x <= L2) bf.delete(x); });
    while (bf.has(L2 + 1)) { const mm = bf.get(L2 + 1); bf.delete(L2 + 1); L2++; NR.last[p.f] = L2; cb(p.f, mm, mq, p.r); }
    if (!bf.size && L2 < p.s) { /* čeká se na chybějící */ }
    ack();
  });
}
class NetRelayConn { // vypadá jako PeerJS DataConnection (on/send/close/open)
  constructor(peerId, mq, topic) { Object.assign(this, { peer: peerId, mq, topic, open: true, relay: true, ev: {}, seen: Date.now() }); }
  on(e, f) { (this.ev[e] = this.ev[e] || []).push(f); return this; }
  emit(e, x) { (this.ev[e] || []).forEach(f => { try { f(x); } catch (er) { console.error(er); } }); }
  send(m) { if (this.open) netRelaySend(this.mq, this.topic, m); }
  ctl(c) { netRelayCtl(this.mq, this.topic, c); }
  close() { if (!this.open) return; this.ctl('bye'); this.open = false; this.emit('close'); }
}
async function netRelayConnectAny(onMsg, onClose, list) {
  for (const cfg of list || netRelayList()) {
    const mq = new NetMQ(cfg, onMsg, onClose);
    try { await mq.connect(); return mq; } catch (e) { mq.close(); }
  }
  return null;
}
function netRelayStop() { const R = NET.relay; NET.relay = null; if (!R) return; R.dead = true; clearInterval(R.ka); clearInterval(R.hello); clearTimeout(R.t); (R.mqs || []).forEach(m => m.close()); if (R.mq) R.mq.close(); }
// hostitel: poslouchá na všech serverech zároveň
async function netRelayHost() {
  netRelayStop(); if (netMode() === 'p2p' || !window.crypto || !crypto.subtle) return;
  const R = NET.relay = { mqs: [], conns: new Map(), code: NET.code, dead: false };
  await netRelayKey(NET.code); if (R.dead) return;
  const topicH = NR.base + '/h';
  const touch = (f, mq) => { const c = R.conns.get(f); if (c) { c.mq = mq; c.seen = Date.now(); } return c; };
  const onMsg = (topic, payload, mq) => netRelayRecv(payload, mq, (f, m, mq2, r) => {
    if (R.dead) return; let c = R.conns.get(f);
    if (!c || !c.open) { if (m.t !== 'hello') return; c = new NetRelayConn(f, mq2, r); R.conns.set(f, c); netHostConn(c); }
    touch(f, mq2); c.emit('data', m);
  }, (f, k, mq2) => { if (R.dead) return; const c = touch(f, mq2);
    if (k === 'bye' && c) { R.conns.delete(f); c.open = false; c.emit('close'); } });
  const start = cfg => { if (R.dead) return; const mq = new NetMQ(cfg, onMsg, () => { R.mqs = R.mqs.filter(x => x !== mq); if (!R.dead) setTimeout(() => start(cfg), 3000); });
    mq.connect().then(() => { if (R.dead) return mq.close(); R.mqs.push(mq); mq.sub(topicH); NET.relayOpen = true; netHostReady(); })
      .catch(() => { mq.close(); if (!R.dead) setTimeout(() => start(cfg), 15000); }); };
  netRelayList().forEach(start);
  R.ka = setInterval(() => { R.conns.forEach((c, f) => { if (!c.open) return R.conns.delete(f);
    if (Date.now() - c.seen > 30000) { R.conns.delete(f); c.open = false; c.emit('close'); } else c.ctl('ka'); }); }, 5000);
}
// host: přepnutí na záložní server
async function netRelayGuest() {
  if (!isGuest() || NET.left || (NET.relay && !NET.relay.dead)) return;
  if (netMode() === 'p2p' || !window.crypto || !crypto.subtle) return;
  NET.via = 'relay'; const code = NET.code;
  if (NET.hostConn && !NET.hostConn.relay) { const old = NET.hostConn; NET.hostConn = null; try { old.close(); } catch (e) {} }
  if (NET.peer) { const p = NET.peer; NET.peer = null; try { p.destroy(); } catch (e) {} }
  const R = NET.relay = { dead: false, code };
  await netRelayKey(code);
  netStatus(NET.welcomed ? '⏳ Obnovuji spojení přes server…' : `⏳ Přímé spojení nejde – zkouším záložní spojení přes server…`);
  let conn = null;
  const onMsg = (topic, payload, mq) => netRelayRecv(payload, mq, (f, m) => { if (R.dead || !conn) return; conn.seen = Date.now(); conn.emit('data', m); },
    (f, k) => { if (R.dead || !conn) return; conn.seen = Date.now(); if (k === 'bye') lost(); });
  const lost = () => { if (R.dead || NET.relay !== R) return; if (conn) conn.open = false; clearInterval(R.ka); clearInterval(R.hello);
    if (NET.hostConn === conn) NET.hostConn = null; netStatus('⚠️ Spojení přerušeno – připojuji znovu přes server…'); netBar();
    if (R.mq) R.mq.close(); R.mq = null; R.t = setTimeout(go, 2500); };
  const go = async () => {
    if (R.dead || NET.relay !== R) return;
    const mq = await netRelayConnectAny(onMsg, () => lost());
    if (R.dead || NET.relay !== R) { if (mq) mq.close(); return; }
    if (!mq) { netStatus('⚠️ Server pro záložní spojení je nedostupný – zkouším znovu…'); R.t = setTimeout(go, 4000); return; }
    R.mq = mq; mq.sub(NR.base + '/g/' + NR.id);
    const o = NR.out[NR.base + '/h']; if (o) o.mq = mq; // nedoručené zprávy půjdou novým spojením
    conn = new NetRelayConn('host', mq, NR.base + '/h'); conn.seen = Date.now(); NET.hostConn = conn;
    conn.on('data', m => { try { netGuestMsg(m); } catch (e) { console.error(e); } });
    const saved = netSeatFor(code), token = saved ? saved.token : null;
    const hello = () => conn.send({ t: 'hello', name: NET.name || (saved && saved.name) || '', token, gid: NR.id, notify: netMyNotifyTopic(), v: NET_PROTO });
    hello(); clearInterval(R.hello); R.hello = setInterval(() => { if (NET.welcomedVia !== conn) hello(); else clearInterval(R.hello); }, 30000);
    clearInterval(R.ka); R.ka = setInterval(() => { if (!conn.open) return; conn.ctl('ka'); if (NET.welcomedVia === conn && Date.now() - conn.seen > 30000) lost(); }, 5000);
  };
  go();
}
// stav pro hlášky
function netViaLabel() { return NET.via === 'relay' ? '🛰 Připojeno přes server' : '🌐 Připojeno (přímo)'; }
let netWake = null;
async function netWakeLock(on) { try { if (on && !netWake && navigator.wakeLock && document.visibilityState === 'visible') { netWake = await navigator.wakeLock.request('screen'); netWake.addEventListener('release', () => { netWake = null; }); } else if (!on && netWake) { netWake.release(); netWake = null; } } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && NET.role) { netWakeLock(true); if (!netOffline() && NET.code && netPendLoad(NET.code)) netFlushPending(); if (netInGame() && !netOffline()) netCloudCheck(true); } });
window.addEventListener('focus', () => { if (netInGame() && !myTurnNet() && !netHostLive()) netCloudCheck(true); });
function netWakeSync() { if (!NET.role || netOffline()) return; if (NET.code && netPendLoad(NET.code)) netFlushPending(); if (netInGame()) netCloudCheck(true); }
window.addEventListener('online', () => netWakeSync());
window.addEventListener('pageshow', () => netWakeSync());
window.addEventListener('offline', () => { if (NET.code && netPendLoad(NET.code)) netSyncStatus('⏳ Čeká na signál – tah se odešle automaticky', true); });

// v80: hlídání živého spojení – mobilní data často „usnou“ bez události close. Host bez odpovědi = hraje se tahově z cloudu.
setInterval(() => {
  if (!isGuest() || !netInGame() || NET.left) return;
  const c = NET.hostConn;
  if (!c || !c.open) { if (NET.hostStale) { NET.hostStale = false; } return; }
  const now = Date.now();
  try { c.send({ t: 'ping' }); } catch (e) {}
  if (!NET.pingSentAt || NET.pongAt >= NET.pingSentAt) NET.pingSentAt = now;
  if (!NET.hostStale && NET.pingSentAt && now - NET.pingSentAt > 9000 && (!NET.pongAt || NET.pongAt < NET.pingSentAt)) {
    NET.hostStale = true; NET.asyncReady = true;
    netStatus('☁️ Hraje se na dálku – stav hry se ukládá do cloudu.');
    netSync(); netBar(); if (!netOffline()) { netCloudCheck(true); netFlushPending(); }
  } else if (NET.hostStale && NET.pongAt && NET.pongAt >= NET.pingSentAt - 1) { NET.hostStale = false; netBar(); }
}, 4000);

// ======================================================================
// ---------- v79 ASYNCHRONNÍ HRA NA DÁLKU + PUSH UPOZORNĚNÍ (ntfy.sh) ----------
// Stav hry se při předání tahu zašifruje (AES-GCM z kódu místnosti), zkomprimuje a uloží do cloudové schránky
// (ntfy.sh stavový kanál + záloha jako MQTT retained zpráva). Hráči tak nemusí mít zapnutý mobil ani aplikaci.
// Osobní kanál upozornění (grumpstone-u-...) si hráč nastaví jednou v bezplatné aplikaci ntfy (bez účtu).
// ======================================================================
const NET_ASYNC_CHUNK = 3400;
const netNtfyBase = () => {
  const q = netQuery().get('ntfybase');
  if (q && /^https?:\/\//i.test(q)) return q.replace(/\/+$/, '');
  const cfg = window.GRUMP_NET || {};
  if (cfg.ntfyBase && /^https?:\/\//i.test(cfg.ntfyBase)) return cfg.ntfyBase.replace(/\/+$/, '');
  return 'https://ntfy.adminforge.de';
};
function netNotifyCfg() {
  let c = null;
  try { c = JSON.parse(localStorage.getItem('grumpstone_notify') || 'null'); } catch (e) {}
  if (!c || typeof c.topic !== 'string' || !/^grumpstone-u-[a-z0-9]{8,32}$/.test(c.topic)) {
    const rndBytes = new Uint8Array(8);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(rndBytes);
    else for (let i = 0; i < 8; i++) rndBytes[i] = Math.floor(Math.random() * 256);
    const hex = Array.from(rndBytes, x => x.toString(16).padStart(2, '0')).join('');
    c = { topic: 'grumpstone-u-' + hex, on: false };
    try { localStorage.setItem('grumpstone_notify', JSON.stringify(c)); } catch (e) {}
  }
  return c;
}
function netNotifySave(c) { try { localStorage.setItem('grumpstone_notify', JSON.stringify(c)); } catch (e) {} }
const netNotifyOn = () => !!netNotifyCfg().on;
const netMyNotifyTopic = () => { const c = netNotifyCfg(); return c.on ? c.topic : ''; };
function netSyncMyNotify() {
  const t = netMyNotifyTopic();
  if (isHostNet()) {
    if (t) NET.notifyMap[0] = t; else delete NET.notifyMap[0];
    if (S && S.online) { S.online.notify = S.online.notify || {}; if (t) S.online.notify[0] = t; else delete S.online.notify[0]; save(); netCloudSave('notify'); }
    if (!netInGame()) netLobbyBroadcast();
  } else if (isGuest()) {
    if (netHostLive()) netSend(NET.hostConn, { t: 'notify', topic: t });
    if (S && S.online) { S.online.notify = S.online.notify || {}; if (t) S.online.notify[NET.mySeat] = t; else delete S.online.notify[NET.mySeat]; if (netAsyncLocal() && myTurnNet()) netCloudSave('notify'); }
  }
  netBar(); netRenderSetup();
}
function netNotifyStripHtml() {
  const on = netNotifyOn();
  return `<div class="net-notify-strip ${on ? 'on' : ''}"><span>${on ? '🔔 Upozornění na tah: <b>Zapnuto</b>' : '🔕 Upozornění na tah: <b>Vypnuto</b> <small>(pro hru na dálku)</small>'}</span><button class="btn btn-sm ${on ? 'btn-dark' : 'btn-gold'}" id="net-setup-notify" type="button">${on ? '⚙️ Nastavit' : '🔔 Zapnout upozornění'}</button></div>`;
}
async function netPushNotify(topic, title, message, clickUrl) {
  if (!topic || !/^grumpstone-u-[a-z0-9]{8,32}$/.test(topic)) return false;
  try {
    const r = await fetch(netNtfyBase(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, title, message, click: clickUrl || NET_SITE, tags: ['game_die'], priority: 4 })
    });
    return r.ok;
  } catch (e) { console.warn('ntfy push failed', e); return false; }
}
// ---------- v80: odolnost proti výpadkům – tah se nejdřív uloží do telefonu, pak se odešle (s opakováním) ----------
const netPendKey = code => 'grumpstone_pending_' + code;
const netLocKey = code => 'grumpstone_loc_' + code;
function netPendLoad(code) { try { return code ? JSON.parse(localStorage.getItem(netPendKey(code)) || 'null') : null; } catch (e) { return null; } }
function netPendSave(code, p) { try { if (p) localStorage.setItem(netPendKey(code), JSON.stringify(p)); else localStorage.removeItem(netPendKey(code)); } catch (e) {} }
function netLocLoad(code) { try { return JSON.parse(localStorage.getItem(netLocKey(code)) || 'null') || {}; } catch (e) { return {}; } }
function netLocSave(code, o) { try { localStorage.setItem(netLocKey(code), JSON.stringify(o)); } catch (e) {} }
function netMarkLocal(code) { // hráč udělal něco lokálně (tahově) – jeho kopie je napřed před cloudem stejné verze
  if (!code || !S || !S.online) return;
  if (!(netAsyncLocal() || netPendLoad(code))) return;
  const L = netLocLoad(code); L.dirty = true; L.seq = S.online.seq || 0; L.at = Date.now(); netLocSave(code, L);
}
function netLocalAhead(code) { const L = netLocLoad(code); return !!(L.dirty && S && S.online && (L.seq || 0) === (S.online.seq || 0)) || !!netPendLoad(code); }
function netClearLocal(code) { const L = netLocLoad(code); if (L.dirty) { L.dirty = false; netLocSave(code, L); } }
function netSyncStatus(msg, sticky) {
  NET.syncMsg = msg || ''; netBar(); clearTimeout(NET.syncMsgT);
  if (msg && !sticky) NET.syncMsgT = setTimeout(() => { NET.syncMsg = ''; netBar(); }, 6000);
}
const netOffline = () => typeof navigator !== 'undefined' && navigator.onLine === false;
async function netCloudSave(reason, push) { // uloží stav lokálně (hned) a zařadí odeslání do cloudu
  if (!S || !S.online || !S.online.code) return false;
  const code = S.online.code;
  S.online.seq = (S.online.seq || 0) + 1;
  S.online.at = Date.now();
  S.online.by = NET.mySeat;
  S.online.tokens = Object.assign({}, S.online.tokens || {}, NET.tokens || {});
  S.online.notify = Object.assign({}, S.online.notify || {}, NET.notifyMap || {});
  const myT = netMyNotifyTopic();
  if (myT) S.online.notify[NET.mySeat] = myT;
  const seq = S.online.seq;
  const json = JSON.stringify(S);
  try { localStorage.setItem('grumpstone_async_' + code, json); } catch (e) {}
  if (isHostNet()) { try { localStorage.setItem('grumpstone_save', json); } catch (e) {} }
  netClearLocal(code);
  const prev = netPendLoad(code);
  const pushes = (prev && Array.isArray(prev.pushes) ? prev.pushes : []).concat(push ? (Array.isArray(push) ? push : [push]) : []);
  netPendSave(code, { code, seq, reason: reason || 'turn', json, ui: { lastResult: lastResult || null }, pushes, tries: 0, at: Date.now() });
  if (netOffline()) { netSyncStatus('⏳ Čeká na signál – tah se odešle automaticky', true); netScheduleFlush(4000); return false; }
  return netFlushPending();
}
async function netRemoteTop(code) { // nejnovější verze v cloudu (bez lokální kopie); null = nic / nedostupné
  try { const r = await netCloudLoad(code, true); return r; } catch (e) { return null; }
}
let netFlushing = null;
function netFlushPending() {
  if (netFlushing) return netFlushing;
  netFlushing = netFlushRun().finally(() => { netFlushing = null; });
  return netFlushing;
}
async function netFlushRun() {
  const code = NET.code || (S && S.online && S.online.code);
  let p = netPendLoad(code);
  if (!p || !window.crypto || !crypto.subtle) return !p;
  if (netOffline()) { netSyncStatus('⏳ Čeká na signál – tah se odešle automaticky', true); netScheduleFlush(5000); return false; }
  try {
    await netRelayKey(code);
    // ochrana proti přepsání novějšího stavu: když je v cloudu stejná nebo novější verze, nic nepřepisujeme
    const remote = await netRemoteTop(code);
    if (remote && remote.seq >= p.seq) {
      netPendSave(code, null);
      if (remote.seq > p.seq || (remote.S && remote.S.online && remote.S.online.by !== NET.mySeat)) netApplyCloud(remote, true);
      netSyncStatus('');
      return true;
    }
    const snap = { t: 'snap', seq: p.seq, reason: p.reason, json: p.json, ui: p.ui || {} };
    const packed = b64e(await netPack(snap));
    const n = Math.max(1, Math.ceil(packed.length / NET_ASYNC_CHUNK));
    let okAll = true;
    for (let i = 0; i < n; i++) {
      const part = JSON.stringify({ v: p.seq, i, n, d: packed.slice(i * NET_ASYNC_CHUNK, (i + 1) * NET_ASYNC_CHUNK) });
      const res = await fetch(netNtfyBase() + '/' + NR.stateTopic, { method: 'POST', body: part });
      if (!res.ok) okAll = false;
    }
    // Záloha do MQTT retained (vydrží i déle než 12 h cache na ntfy serveru)
    try {
      const rawSnap = new TextEncoder().encode(JSON.stringify({ v: p.seq, d: packed }));
      const R = NET.relay;
      if (R && R.mqs && R.mqs.length) R.mqs.forEach(m => m.pub(NR.base + '/snap', rawSnap, true));
      else if (R && R.mq && R.mq.ok) R.mq.pub(NR.base + '/snap', rawSnap, true);
      else netRelayConnectAny(() => {}, () => {}).then(mq => { if (!mq) return; mq.pub(NR.base + '/snap', rawSnap, true); setTimeout(() => mq.close(), 500); }).catch(() => {});
    } catch (e) {}
    if (!okAll) throw new Error('upload');
    const cur = netPendLoad(code);
    if (cur && cur.seq !== p.seq) { netScheduleFlush(50); return true; } // mezitím přibyl novější stav
    netPendSave(code, null);
    // upozornění až po úspěšném uložení stavu
    for (const q of (p.pushes || [])) { try { await netPushNotify(q.topic, q.title, q.message, q.click); } catch (e) {} }
    if ((p.pushes || []).length) { const names = p.pushes.map(q => q.name).filter(Boolean); if (names.length) toast(`🔔 Upozornění odesláno: ${names.join(', ')}`); }
    netSyncStatus('✅ Tah odeslán');
    return true;
  } catch (e) {
    p = netPendLoad(code) || p; p.tries = (p.tries || 0) + 1; netPendSave(code, p);
    netSyncStatus('⏳ Čeká na signál – tah se odešle automaticky', true);
    netScheduleFlush(Math.min(60000, 2000 * Math.pow(2, Math.min(5, p.tries - 1))));
    return false;
  }
}
function netScheduleFlush(ms) { clearTimeout(NET.syncT); NET.syncT = setTimeout(() => { netFlushPending(); }, ms); }
async function netHostSyncCloud() { // hostitel před odpovědí vracejícímu se hráči převezme novější stav z cloudu
  if (!isHostNet() || !netInGame() || !S.online.code) return;
  if (netPendLoad(S.online.code)) { await netFlushPending(); return; }
  try { const r = await netCloudLoad(S.online.code); if (r && r.S && r.S.online && r.seq > (S.online.seq || 0)) netApplyCloud(r, true); } catch (e) {}
}
async function netCloudLoadMqtt(code) {
  if (netMode() === 'p2p' || !window.crypto || !crypto.subtle) return null;
  await netRelayKey(code);
  return new Promise(resolve => {
    let done = false, mqRef = null;
    const fin = val => { if (done) return; done = true; clearTimeout(t); try { if (mqRef) mqRef.close(); } catch (e) {} resolve(val); };
    const t = setTimeout(() => fin(null), 3500);
    netRelayConnectAny(async (topic, payload) => {
      if (topic !== NR.base + '/snap') return;
      try {
        const o = JSON.parse(new TextDecoder().decode(payload));
        if (!o || !o.d) return;
        const m = await netUnpack(b64d(o.d));
        if (m && m.t === 'snap' && m.json) fin({ seq: m.seq || o.v || 0, S: JSON.parse(m.json), ui: m.ui || {} });
      } catch (e) {}
    }, () => {}).then(mq => {
      if (done) { if (mq) mq.close(); return; }
      if (!mq) return fin(null);
      mqRef = mq; mq.sub(NR.base + '/snap');
    });
  });
}
async function netCloudLoad(code, remoteOnly) {
  code = netNorm(code); if (!code || !window.crypto || !crypto.subtle) return null;
  await netRelayKey(code);
  let best = null;
  // 1. Lokální záloha (pro porovnání verze seq)
  try { if (remoteOnly) throw 0;
    const loc = JSON.parse(localStorage.getItem('grumpstone_async_' + code) || 'null');
    if (loc && loc.online && loc.online.code === code) best = { seq: loc.online.seq || 0, S: loc, ui: {} };
  } catch (e) {}
  // 2. ntfy.sh stavový kanál (rychlý HTTPS poll)
  try {
    const r = await fetch(netNtfyBase() + '/' + NR.stateTopic + '/json?poll=1&since=all', { cache: 'no-store' });
    if (r.ok) {
      const txt = await r.text();
      const byV = new Map();
      for (const line of txt.split('\n')) {
        if (!line.trim()) continue;
        let ev; try { ev = JSON.parse(line); } catch (e) { continue; }
        if (!ev || ev.event !== 'message' || typeof ev.message !== 'string') continue;
        let p; try { p = JSON.parse(ev.message); } catch (e) { continue; }
        if (!p || typeof p.v !== 'number' || typeof p.i !== 'number' || typeof p.n !== 'number' || typeof p.d !== 'string') continue;
        let rec = byV.get(p.v); if (!rec) { rec = { n: p.n, parts: [] }; byV.set(p.v, rec); }
        rec.parts[p.i] = p.d;
      }
      const versions = [...byV.keys()].sort((a, b) => b - a);
      for (const v of versions) {
        if (best && v <= best.seq) break;
        const rec = byV.get(v);
        if (rec.parts.filter(x => typeof x === 'string').length < rec.n) continue;
        try {
          const m = await netUnpack(b64d(rec.parts.join('')));
          if (m && m.t === 'snap' && m.json) { best = { seq: m.seq || v, S: JSON.parse(m.json), ui: m.ui || {} }; break; }
        } catch (e) {}
      }
    }
  } catch (e) { console.warn('cloud load ntfy failed', e); }
  // 3. Záloha z MQTT retained (když ntfy.sh 12h cache vypršela)
  if (!best || !best.seq) {
    const mqSnap = await netCloudLoadMqtt(code).catch(() => null);
    if (mqSnap && (!best || mqSnap.seq > best.seq)) best = mqSnap;
  }
  return best;
}
function netApplyCloud(snap, silent) {
  if (!snap || !snap.S || !snap.S.online) return false;
  const curSeq = (S && S.online && S.online.code === snap.S.online.code) ? (S.online.seq || 0) : 0;
  const inGameAlready = $('screen-game').classList.contains('active') && S && S.online && S.online.code === snap.S.online.code;
  if (inGameAlready && snap.seq < curSeq) return false;
  if (inGameAlready && snap.seq === curSeq) {
    // stejná verze: nepřepisuj rozdělaný tah ani neodeslaný stav; jinak převezmi, jen pokud je cloud od někoho jiného a liší se
    if (netLocalAhead(snap.S.online.code)) return false;
    if (!snap.S.online.by && snap.S.online.by !== 0) return false;
    if (snap.S.online.by === NET.mySeat) return false;
    if (JSON.stringify(snap.S) === JSON.stringify(S)) return false;
  }
  // neodeslaný vlastní stav s vyšší verzí má přednost
  const pend = netPendLoad(snap.S.online.code);
  if (pend && pend.seq > snap.seq) return false;
  const wasMine = inGameAlready && myTurnNet();
  const prevLog = S && S.log ? S.log.slice() : [];
  S = snap.S; sanitizeItems();
  if (S.online.tokens) NET.tokens = Object.assign({}, NET.tokens, S.online.tokens);
  if (S.online.notify) NET.notifyMap = Object.assign({}, NET.notifyMap, S.online.notify);
  NET.ui = snap.ui || {}; NET.asyncReady = true;
  netClearLocal(S.online.code);
  try { localStorage.setItem('grumpstone_async_' + S.online.code, JSON.stringify(S)); } catch (e) {}
  if (isHostNet()) { try { localStorage.setItem('grumpstone_save', JSON.stringify(S)); } catch (e) {} }
  if (window.Juice && inGameAlready) Juice.netLogs(prevLog, S.log);
  if (!inGameAlready) { panelLoc = null; startGame(); }
  netSync();
  if (isHostNet()) netBroadcast(true);
  if (!wasMine && myTurnNet() && !S.over) {
    toast('🎲 Jsi na tahu!');
    if (!silent && 'Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') {
      try { new Notification('Grumpstone: Jsi na tahu!', { body: `Kolo ${S.round} · ${NET.code}` }); } catch (e) {}
    }
  }
  return true;
}
async function netCloudCheck(silent) {
  if (!NET.code || NET.cloudBusy) return false;
  NET.cloudBusy = true; netBar();
  try {
    const snap = await netCloudLoad(NET.code);
    if (snap && snap.S && snap.S.online) {
      const applied = netApplyCloud(snap, silent);
      if (!applied && !silent) toast('Zatím žádný nový tah.');
      return applied;
    }
    if (!silent) toast('Zatím žádný uložený tah v cloudu.');
    return false;
  } finally { NET.cloudBusy = false; netBar(); }
}
async function netCloudResume(code) {
  const saved = netSeatFor(code);
  if (!saved || !saved.token) return false;
  const snap = await netCloudLoad(code);
  if (!isGuest() || NET.code !== code || NET.left || !snap || !snap.S || !snap.S.online) return false;
  const toks = snap.S.online.tokens || {};
  let seat = Object.keys(toks).map(Number).find(i => toks[i] === saved.token);
  if (seat == null && typeof saved.seat === 'number' && snap.S.players[saved.seat] && snap.S.players[saved.seat].remote) seat = saved.seat;
  if (seat == null) return false;
  NET.mySeat = seat; NET.welcomed = true; NET.asyncReady = true;
  clearTimeout(NET.failT);
  const pend = netPendLoad(code);
  if (pend && pend.seq >= snap.seq) { try { snap = { seq: pend.seq, S: JSON.parse(pend.json), ui: pend.ui || {} }; } catch (e) {} }
  netApplyCloud(snap, true);
  netStartPoll(); netFlushPending();
  return true;
}
async function netHostResume(code) {
  code = netNorm(code); if (!code) return;
  const sv = loadSave();
  if (sv && sv.online && sv.online.code === code) {
    S = sv; startGame();
    const pend = netPendLoad(code);
    if (pend && pend.seq >= ((S && S.online && S.online.seq) || 0)) { try { S = JSON.parse(pend.json); startGame(); } catch (e) {} }
    return;
  }
  await netHost(code);
  const snap = await netCloudLoad(code);
  if (snap && snap.S && snap.S.online) { NET.lobby = false; netApplyCloud(snap, true); }
  else { initSetup(); setGameMode('online'); show('screen-setup'); }
}
function netStartPoll() {
  netStopPoll();
  NET.pollT = setInterval(() => {
    if (!netInGame() || document.visibilityState !== 'visible') return;
    if (netOffline()) return;
    if (netPendLoad(NET.code)) { netFlushPending(); return; }
    if (S.over) return;
    netCloudCheck(true); // i během vlastního tahu (např. odpověď na obchod) – převezme se jen novější verze
  }, 12000);
}
function netStopPoll() { if (NET.pollT) { clearInterval(NET.pollT); NET.pollT = null; } }
async function netTurnHandoff(prevP, kind) {
  if (!S || !S.online || !NET.code) return;
  const prevName = (prevP && prevP.name) || 'Protihráč';
  const fem = prevP && prevP.hero && heroSex(prevP) === 'f';
  const link = netLink(NET.code);
  const nMap = Object.assign({}, S.online.notify || {}, NET.notifyMap || {});
  const pushes = [];
  if (S.over) {
    for (let i = 0; i < S.players.length; i++) {
      if (i === NET.mySeat || isAI(S.players[i]) || !nMap[i]) continue;
      pushes.push({ topic: nMap[i], name: S.players[i].name, title: 'Grumpstone: Hra skončila!', message: `${prevName} dohrál${fem ? 'a' : ''} hru (${NET.code}). Klepni a podívej se na výsledek.`, click: link });
    }
  } else {
    const nextSeat = ctrlIdx();
    const nextP = S.players[nextSeat];
    if (nextP && !isAI(nextP) && nextSeat !== NET.mySeat && nMap[nextSeat])
      pushes.push({ topic: nMap[nextSeat], name: nextP.name, title: 'Grumpstone: Jsi na tahu!', message: `${prevName} dohrál${fem ? 'a' : ''} kolo (${S.round}. kolo · ${NET.code}). Klepni a hraj!`, click: link });
  }
  await netCloudSave(kind || 'turn', pushes);
}
function netTradePush() {
  if (!S || !S.online || !S.trade) return null;
  const sellerSeat = tradeSellerIdx(S.trade);
  if (sellerSeat === NET.mySeat || !S.players[sellerSeat] || isAI(S.players[sellerSeat])) return null;
  const topic = (S.online.notify || {})[sellerSeat] || NET.notifyMap[sellerSeat];
  if (!topic) return null;
  const from = S.players[S.trade.from];
  return { topic, name: S.players[sellerSeat].name, title: 'Grumpstone: Nabídka obchodu!', message: `${from ? from.name : 'Spoluhráč'} ti posílá nabídku obchodu (${NET.code}). Klepni a odpověz.`, click: netLink(NET.code) };
}
function openNotifyModal() {
  let m = $('notify-modal'); if (m) m.remove();
  const cfg = netNotifyCfg();
  const ios = !!(window.GRUMP_PWA && GRUMP_PWA.ios);
  const base = netNtfyBase();
  const baseHost = base.replace(/^https?:\/\//i, '');
  const subApp = 'ntfy://' + baseHost + '/' + cfg.topic;
  const subWeb = base + '/' + cfg.topic;
  m = el('div', 'mount-modal'); m.id = 'notify-modal';
  m.innerHTML = `<div class="mount-sheet notify-sheet">
    <div class="mount-h">🔔 Upozornění na tah (hra na dálku)</div>
    <p class="notify-lead">Když protihráč ukončí kolo a jsi na řadě, přijde ti upozornění na mobil — i se zhasnutým displejem nebo mimo hru. Po klepnutí se otevře rovnou rozehraná hra. <b>Nastavuješ jen jednou</b> pro všechny další hry.</p>
    <div class="notify-toggle-row">
      <button class="btn ${cfg.on ? 'btn-gold' : 'btn-dark'}" id="nf-toggle">${cfg.on ? '✅ Upozornění ZAPNUTO' : '🔕 Upozornění VYPNUTO – zapnout'}</button>
    </div>
    <ol class="install-steps notify-steps">
      <li>Stáhni si zdarma aplikaci <b>ntfy</b> (bez účtu a registrace):
        <div class="notify-links">
          <a class="btn btn-dark btn-sm" href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener">${ios ? '' : '👉 '}Android (Google Play)</a>
          <a class="btn btn-dark btn-sm" href="https://apps.apple.com/app/ntfy/id1625396347" target="_blank" rel="noopener">${ios ? '👉 ' : ''}iPhone (App Store)</a>
        </div>
      </li>
      <li>Přihlas svůj osobní kanál jedním klepnutím:
        <div class="notify-links">
          <a class="btn btn-gold btn-sm" href="${subApp}" id="nf-open-app">📲 Otevřít v aplikaci ntfy</a>
          <a class="btn btn-dark btn-sm" href="${subWeb}" target="_blank" rel="noopener">🌐 Otevřít na webu</a>
        </div>
        <div class="notify-srv">Server v aplikaci ntfy: <code>${base}</code></div>
        <div class="notify-topic-row">
          <input id="nf-topic" readonly value="${cfg.topic}">
          <button class="btn btn-dark btn-sm" id="nf-copy" type="button">📋 Kopírovat</button>
        </div>
      </li>
      <li>Vyzkoušej, že upozornění dorazí na tvůj mobil:
        <div class="notify-links">
          <button class="btn btn-gold btn-sm" id="nf-test" type="button">📨 Poslat zkušební upozornění</button>
        </div>
        <div id="nf-msg" class="notify-msg"></div>
      </li>
    </ol>
    <p class="notify-note">💡 <b>Tip:</b> Hra se ukládá do cloudu automaticky po každém tahu – oba můžete klidně zavřít mobil a hrát třeba s hodinovým odstupem.</p>
    <div class="mount-act"><button class="btn btn-gold" id="nf-close" type="button">Hotovo</button></div>
  </div>`;
  document.body.appendChild(m);
  const updBtn = () => { const b = $('nf-toggle'); if (b) { b.textContent = cfg.on ? '✅ Upozornění ZAPNUTO' : '🔕 Upozornění VYPNUTO – zapnout'; b.className = 'btn ' + (cfg.on ? 'btn-gold' : 'btn-dark'); } };
  $('nf-toggle').onclick = () => { cfg.on = !cfg.on; netNotifySave(cfg); netSyncMyNotify(); updBtn(); if (cfg.on && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {}); };
  $('nf-open-app').onclick = () => { if (!cfg.on) { cfg.on = true; netNotifySave(cfg); netSyncMyNotify(); updBtn(); } };
  $('nf-copy').onclick = async () => { try { await navigator.clipboard.writeText(cfg.topic); toast('Název kanálu zkopírován.'); } catch (e) { $('nf-topic').select(); } };
  $('nf-test').onclick = async () => {
    if (!cfg.on) { cfg.on = true; netNotifySave(cfg); netSyncMyNotify(); updBtn(); }
    const msg = $('nf-msg'); msg.textContent = '⏳ Odesílám zkušební upozornění…';
    const url = NET.code ? netLink(NET.code) : NET_SITE;
    const ok = await netPushNotify(cfg.topic, 'Grumpstone: Upozornění funguje!', 'Skvělé! Takhle ti přijde zpráva na mobil, až budeš na tahu.', url);
    msg.textContent = ok ? '✅ Odesláno! Během pár vteřin by mělo cinknout v aplikaci ntfy.' : '❌ Nepodařilo se odeslat (zkontroluj internet).';
  };
  $('nf-close').onclick = () => m.remove();
  m.onclick = e => { if (e.target === m) m.remove(); };
}

// ---------- přesměrování akcí: u hosta se akce posílají hostiteli (pokud je online), jinak běží tahově lokálně ----------
function netWrap(name, fn, conv) { NET_REAL[name] = fn; return function (...a) {
  if (isGuest()) {
    if (!netAsyncLocal()) { netSendAct(name, conv ? conv(...a) : a); return name === 'boardShip' ? true : undefined; }
    if (!myTurnNet() && name !== 'tradeAnswer' && name !== 'fleeAnswer' && name !== 'orcAct' && name !== 'wheelAct') { toast(`⏳ Teď hraje ${cur().name}.`); return; }
  }
  return fn.apply(this, a);
}; }
moveTo = netWrap('moveTo', moveTo, id => { panelLoc = id; return [id]; });
stay = netWrap('stay', stay); endTurn = netWrap('endTurn', endTurn);
rollPending = netWrap('rollPending', rollPending); choosePending = netWrap('choosePending', choosePending);
combatRoll = netWrap('combatRoll', combatRoll); combatChoose = netWrap('combatChoose', combatChoose); combatDrink = netWrap('combatDrink', combatDrink); gruptaKnifeThrow = netWrap('gruptaKnifeThrow', gruptaKnifeThrow); combatReroll = netWrap('combatReroll', combatReroll); combatKeep = netWrap('combatKeep', combatKeep); npcHide = netWrap('npcHide', npcHide);
closeCombat = netWrap('closeCombat', closeCombat); pvpRoll = netWrap('pvpRoll', pvpRoll); startFinale = netWrap('startFinale', startFinale);
npcPick = netWrap('npcPick', npcPick); npcRoll = netWrap('npcRoll', npcRoll); npcDecide = netWrap('npcDecide', npcDecide); npcQuest = netWrap('npcQuest', npcQuest); finishNpc = netWrap('finishNpc', finishNpc);
boardShip = netWrap('boardShip', boardShip); overflowSell = netWrap('overflowSell', overflowSell); itemAct = netWrap('itemAct', itemAct);
tradePropose = netWrap('tradePropose', tradePropose); giveGift = netWrap('giveGift', giveGift); tradeAnswer = netWrap('tradeAnswer', tradeAnswer); useAbility = netWrap('useAbility', useAbility); evqAct = netWrap('evqAct', evqAct); buyTitle = netWrap('buyTitle', buyTitle); deliverMsg = netWrap('deliverMsg', deliverMsg); flyTo = netWrap('flyTo', flyTo); catTeleportTo = netWrap('catTeleportTo', catTeleportTo); npcSnakeRetry = netWrap('npcSnakeRetry', npcSnakeRetry); bindCreatureChoice = netWrap('bindCreatureChoice', bindCreatureChoice); orcAct = netWrap('orcAct', orcAct); wheelAct = netWrap('wheelAct', wheelAct); drainSoul = netWrap('drainSoul', drainSoul); fleeAnswer = netWrap('fleeAnswer', fleeAnswer); startFinaleBoss = netWrap('startFinaleBoss', startFinaleBoss); setNpcOn = netWrap('setNpcOn', setNpcOn);
{ const real = startPvp; NET_REAL.startPvp = qi => real(cur(), S.players[qi]); startPvp = (p, q) => (isGuest() && !netAsyncLocal()) ? netSendAct('startPvp', [S.players.indexOf(q)]) : real(p, q); }
{ const real = confirmAbility; confirmAbility = function () {
    if (!isGuest() || netAsyncLocal()) return real();
    const loc = BY_ID[panelLoc], p = cur(); if (!selAbility || !loc || p.loc !== loc.id || !S.canUse || S.pending || S.combat) return;
    const a = ABILITIES[selAbility]; if ((a.classLock && a.classLock(p)) || (a.req && a.req(p, loc, selOpt))) return;
    if (a.mountPick && !mountChoice) { openMountModal(); return; }
  if (a.mercPick && !selOpt) { openKasarnaModal(); return; }
    netSendAct('useAbility', [selAbility, selOpt, mountChoice]); mountChoice = null; }; }
{ const real = passTurn; passTurn = (...a) => (isGuest() && !netAsyncLocal()) ? undefined : real(...a); }

// ===== CLOUD v52 START =====
// v52 (Kája pt1303u): Oblačné město je režim KLASICKÉ hry Grumpstone – stejný engine, obrazovka, horní lišta, karty hrdinů, panel lokace,
// kostky, Kronika i průběh kola a tahu jako v Classicu. Jiné je jen: mapa (44 létajících ostrovů spojených mosty, assets/cloud/map.webp),
// NPC karty (43 karet Oblačného města – cesty A/B/C s dobrou / zlou karmou → cestovní úkol na cílový ostrov a zpět za zadavatelem),
// z akcí jen Zbrojmistr (trénink Boj/Obrana + obchod s 60 předměty), Knihovna, Společenská událost a Lázně (místo krčmy) + Prozkoumat
// na ostatních ostrovech. Bez bossů, orků a karet osudu. Úroveň = 1 + splněné úkoly (zkušenosti se nesbírají).
// v52c (Kája t1307u): VŠECHNO jako v klasice – klasické typy ostrovů a schopnosti lokací (vč. verbování v cechu), klasické pochody, zkušenosti, PvP;
// krčma = Lázně, mounti = létající, u Zbrojmistra obchod Oblačného města. Bez orků, karet událostí a bossů; NPC karty jen Oblačného města. (Popis výše platí z v52a.)
// Starý samostatný engine (v45–v51: #screen-cloud, S.cl, týmy, kolonizace, oblačníci, drahokamy) je smazaný.
const isCloud = () => !!(S && S.mode === 'cloud');
const maxPl = () => (setup && setup.gmode === 'cloud') ? 8 : MAX_PLAYERS; // v57: Oblačné město až 8 hráčů
const CL_ISLES = [ // souřadnice v pixelech mapy 1536×1024 (assets/cloud/map.webp)
  { id: 'staA', n: 'Hlavní stanoviště', x: 70, y: 318, sta: 'A' },
  { id: 'staB', n: 'Hlavní stanoviště', x: 1466, y: 384, sta: 'B' },
  { id: 'c01', n: 'Sluneční citadela', x: 169, y: 146 }, { id: 'c02', n: 'Věž větrů', x: 330, y: 70 }, { id: 'c03', n: 'Horní terasy', x: 461, y: 108 },
  { id: 'c04', n: 'Hvězdná katedrála', x: 768, y: 170 }, { id: 'c05', n: 'Měsíční bašta', x: 983, y: 85 }, { id: 'c06', n: 'Severní hrad', x: 1352, y: 116 },
  { id: 'c07', n: 'Červené tržiště', x: 384, y: 446 }, { id: 'c08', n: 'Náměstí fontán', x: 776, y: 361 }, { id: 'c09', n: 'Oblačná aréna', x: 1075, y: 315 },
  { id: 'c10', n: 'Modrá fontána', x: 1352, y: 515 }, { id: 'c11', n: 'Západní útes', x: 92, y: 560 }, { id: 'c12', n: 'Dolní město', x: 599, y: 476 },
  { id: 'c13', n: 'Vodopády', x: 776, y: 568 }, { id: 'c14', n: 'Měsíční zahrady', x: 138, y: 768 }, { id: 'c15', n: 'Dílna mistra Labaduna', x: 461, y: 691 },
  { id: 'c16', n: 'Hospoda U Opilé kachny', x: 384, y: 937 }, { id: 'c17', n: 'Ostrov slavnosti', x: 876, y: 860 }, { id: 'c18', n: 'Hospůdka U Torkeslava', x: 1167, y: 676 },
  { id: 'c19', n: 'Jihovýchodní hrad', x: 1413, y: 845 }, { id: 'c20', n: 'Přístav vzducholodí', x: 783, y: 753 },
  // v48: 16 nových ostrovů (pojmenované slouží jako zadavatelé/cíle karet)
  { id: 'c21', n: 'Východní zahrada', x: 1230, y: 235 },
  { id: 'c22', n: 'Hvězdárna', x: 640, y: 70 },
  { id: 'c23', n: 'Chrám strážců', x: 1160, y: 120 },
  { id: 'c24', n: 'Rokokova zahrada', x: 1450, y: 260 },
  { id: 'c25', n: 'Medová zahrada', x: 260, y: 215 },
  { id: 'c26', n: 'Krypta', x: 215, y: 655 },
  { id: 'c27', n: 'Kovárna', x: 560, y: 320 },
  { id: 'c28', n: 'Pošta', x: 950, y: 420 },
  { id: 'c29', n: 'Dílna mistra Lebedia', x: 1240, y: 780 },
  { id: 'c30', n: 'Hangár letců', x: 580, y: 840 },
  { id: 'c31', n: 'Kamenná terasa', x: 1480, y: 700 },
  { id: 'c32', n: 'Mlžný ostrůvek', x: 1250, y: 935 },
  { id: 'c33', n: 'Větrné útesy', x: 690, y: 945 },
  { id: 'c34', n: 'Kapradinový ostrůvek', x: 55, y: 895 },
  { id: 'c35', n: 'Stříbrná lávka', x: 1000, y: 580 },
  { id: 'c36', n: 'Horní zahrady', x: 420, y: 225 },
  // v49: pojmenované ostrovy pro karty v5
  { id: 'c37', n: 'ZOO', x: 220, y: 400 }, { id: 'c38', n: 'Vinné sklepy', x: 320, y: 780 }, { id: 'c39', n: 'Makovicové pole', x: 620, y: 640 }, { id: 'c40', n: 'Motýlí háj', x: 920, y: 240 }, { id: 'c41', n: 'Krystalové jeskyně', x: 1040, y: 800 }, { id: 'c42', n: 'Mágova věž', x: 1160, y: 480 } ];
const CL_BRIDGES = [['staA', 'c01'], ['staA', 'c11'], ['staA', 'c07'], ['c01', 'c02'], ['c02', 'c03'], ['c03', 'c04'], ['c04', 'c05'], ['c05', 'c06'], ['c06', 'staB'],
  ['c04', 'c08'], ['c07', 'c12'], ['c12', 'c08'], ['c08', 'c09'], ['c09', 'c05'], ['c09', 'staB'], ['c08', 'c13'], ['c13', 'c12'], ['c13', 'c20'], ['c13', 'c18'],
  ['c18', 'c10'], ['c10', 'staB'], ['c10', 'c19'], ['c19', 'c18'], ['c17', 'c20'], ['c17', 'c18'], ['c17', 'c19'], ['c15', 'c20'], ['c15', 'c12'], ['c15', 'c14'],
  ['c14', 'c11'], ['c11', 'c07'], ['c16', 'c15'], ['c16', 'c17'], ['c14', 'c16'],
  ['c21', 'c09'], ['c21', 'c23'], ['c21', 'c06'], ['c21', 'c24'], ['c23', 'c05'], ['c23', 'c06'], ['c22', 'c03'], ['c22', 'c04'], ['c24', 'c06'], ['c24', 'staB'], ['c25', 'c01'], ['c25', 'staA'], ['c25', 'c36'], ['c36', 'c03'], ['c36', 'c27'], ['c26', 'c11'], ['c26', 'c14'], ['c26', 'c15'], ['c27', 'c07'], ['c27', 'c12'], ['c27', 'c08'], ['c28', 'c09'], ['c28', 'c08'], ['c28', 'c13'], ['c28', 'c35'], ['c35', 'c13'], ['c35', 'c18'], ['c35', 'c10'], ['c29', 'c18'], ['c29', 'c19'], ['c29', 'c17'], ['c30', 'c15'], ['c30', 'c16'], ['c30', 'c20'], ['c30', 'c33'], ['c31', 'c10'], ['c31', 'c19'], ['c32', 'c19'], ['c32', 'c29'], ['c33', 'c17'], ['c33', 'c20'], ['c34', 'c14'], ['c34', 'c16'],
  ['c37', 'c07'], ['c37', 'staA'], ['c38', 'c26'], ['c38', 'c15'], ['c39', 'c12'], ['c39', 'c15'], ['c40', 'c05'], ['c40', 'c04'], ['c41', 'c17'], ['c41', 'c18'], ['c42', 'c09'], ['c42', 'c35']];
const CL_NAMED = ['c14', 'c15', 'c16', 'c17', 'c18', 'c21', 'c22', 'c23', 'c24', 'c25', 'c26', 'c27', 'c28', 'c29', 'c30', 'c36', 'c20', 'c37', 'c38', 'c39', 'c40', 'c41', 'c42']; // pojmenované ostrovy nikdy nedostanou unikátní lokaci ani náhodný cíl
const CL_BY = {}; CL_ISLES.forEach(i => { CL_BY[i.id] = i; });
const CL_ADJ = {}; CL_ISLES.forEach(i => { CL_ADJ[i.id] = []; }); CL_BRIDGES.forEach(([a, b]) => { CL_ADJ[a].push(b); CL_ADJ[b].push(a); });
const CL_NPC = [
  { id: 'ludwi', name: 'Měsíční poutník Ludwi', img: 'assets/cloud/npc_ludwi.webp', por: 'assets/cloud/npc_ludwi_p.webp',
    quote: '„Budeš mi pomoci sehnat všechny krystaly, přes které vypálím magickou energii a zkusíme jednu z těch hvězd rozbít?“',
    q: { A: { good: 'Sežeň všechny potřebné krystaly, ochraň Ludwiho při rituálu a pomoz mu bezpečně rozbít hvězdu.', bad: 'Získej krystaly násilím, pokud to bude třeba, a dokonči rituál i za cenu škody na okolí.' },
      B: { good: 'Přesvědč obyvatele města, aby ti pomohli sehnat krystaly pro Ludwiho. Získej jejich důvěru a podporu.', bad: 'Využij svůj šarm k manipulaci – slibuj odměny a falešné naděje, abys získal krystaly pro sebe.' },
      C: { good: 'Najdi všechny krystaly a vymysli, jak je nejlépe použít k bezpečnému rozbití hvězdy.', bad: 'Prozkoumej magické vlastnosti krystalů a pokus se vytvořit silnější kouzlo, které rozbije hvězdu efektivněji.' } },
    done: 'Vrať se za Měsíčním poutníkem Ludwi a předej mu všechny krystaly. Společně pak proveď rituál a sleduj, co se stane.' },
  { id: 'maleki', name: 'Maleki Raminu', img: 'assets/cloud/npc_maleki.webp', por: 'assets/cloud/npc_maleki_p.webp',
    quote: '„Nějaký zloděj mi včera sebral smaragdovou sošku bůžka úrody, Najdi ji, je pro mě velmi cenná.“',
    q: { A: { good: 'Vystopuj zloděje do starých městských sklepů, poraz jeho kumpány a vrať Malekimu sošku nepoškozenou.', bad: 'Dopadni zloděje, použij násilí a vezmi si kromě sošky i všechno cenné, co u něj najdeš.' },
      B: { good: 'Vyptávej se obchodníků a přesvědč zloděje, aby sošku vrátil. Nabídni mu možnost napravit svou chybu.', bad: 'Rozšiř mezi obchodníky obvinění proti podezřelému a využij jejich hněvu, abys ho donutil sošku vydat.' },
      C: { good: 'Prozkoumej místo krádeže, najdi magické stopy a odhal, kdo sošku ukryl. Získej ji zpět bez poškození.', bad: 'Nastraž falešnou smaragdovou sošku jako návnadu. Zloděje chyť do pasti a využij jeho tajemství k vlastnímu prospěchu.' } },
    done: 'Vrať se s nalezenou soškou do Malekiho obchodu se starožitnostmi a předej mu ji. Maleki rozhodne, jak se ti odmění a jak naloží s viníkem.' },
  { id: 'marhi', name: 'Marhi Grapuleta', img: 'assets/cloud/npc_marhi.webp', por: 'assets/cloud/npc_marhi_p.webp',
    quote: '„Snažili jsme se dostat na druhou stranu portem, ale známého kouzlo rozložilo a našly se jen boty na druhé straně města. Pomoz mi to napravit.“',
    q: { A: { good: 'Vydej se na místo, kde se objevily boty, a ochraň Marhiho před magickými pozůstatky portálu. Získej zpět všechny části jeho známého a pomoz ho zachránit.', bad: 'Najdi viníka pokaženého kouzla a přinuť ho, aby za každou cenu napravil, co způsobil. Pokud odmítne, použij násilí.' },
      B: { good: 'Přesvědč obyvatele města, aby pomohli s hledáním zmizelého. Získej jejich důvěru a společně najděte způsob, jak ho zachránit.', bad: 'Rozšiř mezi obyvateli falešné zprávy, že za neštěstí může starosta, Využij vzniklého chaosu a donuť ho zaplatit za nápravu.' },
      C: { good: 'Prozkoumej magické stopy a zjisti, co se při přenosu pokazilo. Vymysli způsob, jak bezpečně obnovit rozloženého člověka.', bad: 'Využij zbytky magické energie a experimentuj s nimi. Najdi způsob, jak člověka obnovit, ale zároveň si přivlastni část jeho magické síly.' } },
    done: 'Ať už zvolíš jakoukoli cestu, dojdi na náměstí města a promluv se starostou. Ten ti pomůže uzavřít případ a rozhodnout, jaké následky bude mít celé neštěstí.' } ];

// v46: dalších 5 karet (texty doslova z karet, včetně překlepů) + meta nového toku úkolů
CL_NPC.push(
  { id: 'dallula', name: 'Dallula Fu’k', img: 'assets/cloud/npc_dallula.webp', por: 'assets/cloud/npc_dallula_p.webp',
    quote: '„Jsem okouzlena, když vidím kultivovaného cizince, ale zároveň se mi líbí svalnatý barbar, akorát takový tu většinou dlouho nepobude. Za svůj zájem o cizáky jsem potrestána otcem, mám tu na 10 let domácí vězení. Zajdi na trh a dones mi lektvar neviditelnosti, velmi ráda se ti za to odměním, i jinak. Hihi.“',
    q: { A: { good: 'Kup lektvar neviditelnosti na trhu a přines ho Dallule.', bad: 'Odmáň ji, vezmi lektvar přímo z konzervy (například z krádeže) a přines ho jí.' },
      B: { good: 'Přesvědč ji, že lektvar seženeš pro ni čestně a s úctou k jejím přáním.', bad: 'Využij její slabosti, slibuj jí lásku a pak seber lektvar pod rouškou noci.' },
      C: { good: 'Najdi v knihovně recept na lektvar neviditelnosti a přines jí ho.', bad: 'Vymysli past a donuť alchymistu, aby jí vytvořil lektvar pod hrozbou odhalení.' } },
    done: 'Přines Dallule lektvar neviditelnosti.' },
  { id: 'remo', name: 'Remo Lotrando', img: 'assets/cloud/npc_remo.webp', por: 'assets/cloud/npc_remo_p.webp',
    quote: '„Zaleť se mnou na lov měsíčních můr, jsou velký a silný, ale vážně hrozně blbý, mágové z nich seškrabují prášek, prý na pokusy magické, ale já je viděl to šňupat. Je mi to fuk, ať si dělají, co chtějí, když to nedělají na veřejnosti, ale dobře za to platí. Co ty na to?“',
    q: { A: { good: 'Pomoz mi ulovit měsíční můru.', bad: 'Loviš s námi, ale po ulovení můry ji necháš trpět a využiješ ji k vlastním účelům.' },
      B: { good: 'Přesvědč mě, že lov měsíčních můr je pro mě bezpečný a výhodný podnik.', bad: 'Přesvědč mě, že lov měsíčních můr je nebezpečný, ať se k tomu přidám bez obav.' },
      C: { good: 'Zjisti více o měsíčních můrách a jejich využití u mágů.', bad: 'Zjisti, jak získat prášek z měsíčních můr nelegálně a prodat ho na trhu.' } },
    done: 'Pomoz Remu Lotrandovi s lovem měsíčních můr.' },
  { id: 'fidlido', name: 'Fidlido Lapidu', img: 'assets/cloud/npc_fidlido.webp', por: 'assets/cloud/npc_fidlido_p.webp',
    quote: '„ Zdravím tě, ty sem také nepatříš,co? Ve městě s oblačníky se žije vážně dobře,nemontují se do toho,co se děje tam dole a když dodržuješ jejich pravidla ,tak tě určitým způsobem respektují a chovají se mile s úctou, ale za tou skořápkou něco je, umí být i krutí ,velmi krutí. Já naštěstí jejich zvyky prostudoval, jako většina lidí ,co se sem přestěhovala. Každopádně,přijel sem můj lehkovážný bratranec, nechci s ním být viděný na ulici , protože je to opilec a trouba,prosím ,vyzvedni ho ty a dej pozor, ať nic neprovede. Já ho zasvětím ,až ho přivedeš sem nebo ho raději pošlu zpět domů.“',
    q: { A: { good: 'Najdi opilého bratrance a přived ho zpět do Fidlidovy vily. Fidlido ti poděkuje a odmění tě.', bad: 'Tvůj bratranec se opije ještě více a v hospodě způsobí rozruch. Zaplať pokutu a získej nepřátele.' },
      B: { good: 'Přesvědč opilého bratrance, aby změnil své chování. Fidlido ti dá vzácný medailon.', bad: 'Opilý bratranec tě v opilosti napadne. Ztratíš 1 život a Fidlido tě vyhodí ze svého domu.' },
      C: { good: 'Zjisti, kde se bratranec schovává a přines o něm Fidlidovi důkazy. Získáš jeho důvěru a cenné rady.', bad: 'Odhalíš nebezpečné tajemství o Fidlidově rodině. Zkomplikuješ si život a přijdeš o ochránce ve městě.' } },
    done: 'Přiveď opilého bratrance do Fidlidovy vily.' },
  { id: 'murtigun', name: 'Murtigun Blondet', img: 'assets/cloud/npc_murtigun.webp', por: 'assets/cloud/npc_murtigun_p.webp',
    quote: '„Jsem tu přestěhovaný krátce, oblačníci jsou pro mě zajímavější než můj rod. Jen musím říct, že jejich morální kompas je mi někdy záhadou. Viděl jsem ženu, jak léčila a krmila polámaného mamutpavouka, ale další den ta samá žena málem ukopala k smrti žebráka, který se sem dostal na výletní vzducholodi. Sežeň mi knihu o jejich počátcích, potřebuji je studovat, ale na určitá místa mám zapovězený vstup, protože nejsem mistr.“',
    q: { A: { good: 'Doprovod učence do uzavřeného archivu a ochraň ho před strážemi a nebezpečím. Získej povolení k nahlédnutí do knihy o počátcích oblačníků.', bad: 'Probij se do zakázaného archivu a vezmi knihu silou. Nenech nikoho, kdo tě spatřil, aby tě mohl udat.' },
      B: { good: 'Přesvědč správce archivu, že Murtigunův výzkum má význam pro celé město. Získej jeho důvěru a požádej o přístup ke knize.', bad: 'Vydávej se za vyslance významného rodu a zastraš správce. Vynuceným slibem si zajisti přístup do archivu.' },
      C: { good: 'Prostuduj veřejné kroniky a staré záznamy. Najdi důkaz, který ti umožní získat knihu legální cestou, aniž bys porušil zákaz vstupu.', bad: 'Padělej mistrovskou pečeť a obejdi zabezpečení archivu. Zkopíruj zakázanou knihu, aniž bys zanechal stopu.' } },
    done: 'Dones Murtigunovi knihu o počátcích oblačníků.' },
  { id: 'tingtong', name: 'Ting Tong', img: 'assets/cloud/npc_tingtong.webp', por: 'assets/cloud/npc_tingtong_p.webp',
    quote: '„Mám pro tebe zakázku, mistr Labadun mi právě teď sestavuje magickou oblační loutnu, hraní na ni ovlivňuje počasí, je to vzácný předmět a já se bojím pro ni jít sám, prosím vyzvedni mi ji a dones.“',
    q: { A: { good: 'Vydej se do dílny mistra Labaduna, přesvědč ho, aby ti svěřil oblační loutnu, a přines ji zpět Ting Tongovi.', bad: 'Ukradni oblační loutnu přímo z dílny, aniž by tě mistr Labadun přistihl.' },
      B: { good: 'Přesvědč mistra Labaduna, aby ti loutnu svěřil. Získej jeho důvěru a přines ji Ting Tongovi.', bad: 'Oklamej mistra Labaduna a vymámi si loutnu aniž falešným příslibem pomoci.' },
      C: { good: 'Najdi způsob, jak získat oblační loutnu bez konfliktu – třeba pomocí znalostí o magii počasí. Přines ji Ting Tongovi.', bad: 'Rozlušti staré pergameny v knihovně a objev slabinu mistra Labaduna. Využij ji k získání loutny.' } },
    done: 'Přines Ting Tongovi magickou oblační loutnu.' });
// tgt: 'random' = náhodný obyčejný ostrov · 'zbrojmistr'/'knihovna' = tam, kde je letos ten unikát · 'c..' = pevný ostrov. gv = ostrov zadavatele („Dokončení úkolu“).
// rw = rozsah odměny (reputace %, drahokamy) · fail = útěcha za nezdar (rep %, zk. = zkušenosti, karma, hp, gem)
const CL_QMETA = {
  ludwi: { gv: 'c05', tgt: 'random', tn: 'místo s krystaly', rw: { rep: [7, 10], gem: [2, 3] }, fail: { zk: 1, rep: 1 } },
  maleki: { gv: 'c07', tgt: 'c12', tn: 'staré městské sklepy', rw: { rep: [5, 8], gem: [1, 3] }, fail: { karma: -1, rep: 2 } },
  marhi: { gv: 'c08', tgt: 'random', tn: 'místo, kde se objevily boty', rw: { rep: [6, 9], gem: [2, 3] }, fail: { zk: 1, hp: -1 } },
  dallula: { gv: 'c03', tgt: 'zbrojmistr', tn: 'trh u Zbrojmistra', rw: { rep: [5, 7], gem: [2, 3] }, fail: { karma: 1, hp: -1 } },
  remo: { gv: 'c09', tgt: 'random', tn: 'loviště měsíčních můr', rw: { rep: [6, 10], gem: [1, 2] }, fail: { hp: -2 } },
  fidlido: { gv: 'c10', tgt: 'c16', tn: 'hospoda, kde se bratranec opíjí', rw: { rep: [5, 8], gem: [1, 3] }, fail: { zk: 1, karma: 1 } },
  murtigun: { gv: 'c02', tgt: 'knihovna', tn: 'archiv (Knihovna)', rw: { rep: [7, 10], gem: [1, 2] }, fail: { rep: 1, hp: -1 } },
  tingtong: { gv: 'c20', tgt: 'c15', tn: 'dílna mistra Labaduna', rw: { rep: [5, 9], gem: [2, 3] }, fail: { karma: -1, hp: -2 } } };
// v47: dalších 5 karet (texty doslova z karet, včetně překlepů a mezer)
CL_NPC.push(
  { id: 'gartai', name: 'Lady Gartai', img: 'assets/cloud/npc_gartai.webp', por: 'assets/cloud/npc_gartai_p.webp',
    quote: '„Ztratil se mi tu syn ,je někde ve městě, má si vzít Ruttanu Libos už zítra , je to velmi bohatá a vysoce postavená čistokrevná , domluvila jsem to. On se ale bojí, protože Ruttana dva své bývalé manžely prý sežrala. Já tomu nevěřím, vždyť je to jedna z nás a dala tomuto městu deset zdravých dětí.“',
    q: { A: { good: 'Najdi syna a ochraň ho před Ruttaninými příbuznými, kteří ho chtějí přivést na svatbu násilím. Doprovod ho bezpečně zpět k matce.', bad: 'Najdi syna, zlom jeho odpor a odvleč ho zpět domů. Na svatbu musí dorazit, ať se mu to líbí, nebo ne.' },
      B: { good: 'Přesvědč syna, aby si s matkou promluvil. Pomoz jim najít společnou řeč a připrav ho na setkání s nevěstou.', bad: 'Rozšiř mezi hosty zprávy, že syn je zbabělec a zbavuje rodinu cti. Zahanbený se vrátí domů, aby zachránil pověst.' },
      C: { good: 'Vypátrej, co se skutečně stalo dvěma předchozím manželům Ruttany. Zjisti pravdu a předej ji synovi.', bad: 'Zfalšuj důkazy o tom, že předchozí manželé uprchli s rodinným majetkem. Přiměj syna uvěřit, že jeho obavy jsou nesmyslné.' } },
    done: 'Najdi ztraceného syna a doprovod ho zpět k matce ještě před zítřejší svatbou.' },
  { id: 'luthar', name: 'Luthar Buldrogg', img: 'assets/cloud/npc_luthar.webp', por: 'assets/cloud/npc_luthar_p.webp',
    quote: '„Vím,co si říkáš, orský nájezdník, není to špión? Nejsem ,jsem Luthar , náhodou ork adoptovanej elfskou rodinou , celej život se vzdělávám a učím se i základům magie. Nesnáším násilí a jako jedinej z orků, jsem tady dostal stýpko u velmistra. Takže bacha ,nejsem žádnej primitivní vopičík, co se umí akorát ohánět sekyrou a zapalovat stodoly. Stejně bych ale potřeboval začlenit, vem mě na slavnost mezi oblačníka a předstírej ,že jsme velcí kámoši,ať si mě všimnou a nebojí se se mnou mluvit.“',
    q: { A: { good: 'Přiveď Luthara na slavnost a získej jeho přízeň mezi oblačníky.', bad: 'Luthara na slavnost nepusť, ať se drží zpátky ve svém sklepě.' },
      B: { good: 'Doporuč Luthara mezi oblačníky a představ ho jako svého přítele.', bad: 'Udělej z něj terč posměchu a nech ho být znovu stranou.' },
      C: { good: 'Zjisti, proč se Luthar bojí ukázat se ve společnosti a pomoz mu překonat jeho obavy.', bad: 'Použij jeho minulost a odhal, že je ork – a přesvědč ostatní, aby ho odmítli.' } },
    done: 'Luthar Buldrogg získá místo mezi oblačníky.' },
  { id: 'kedario', name: 'Kedario Fantário', img: 'assets/cloud/npc_kedario.webp', por: 'assets/cloud/npc_kedario_p.webp',
    quote: '„Vyrábím roztok na… no, rozpouštění splašků a vyrábím teď hnojiva do zahrádek. Jsou velmi silná a pomáhá to s obchody. Je lepší, když nikdo neví, z čeho přesně jsou, jestli mi rozumíš. Dole jim říkají ,tekutina vydatného růstu\' nebo tak… Ale chybí mi měsíční pampelišky, aby to… no, jak to říct… hezky aromaticky zapáchalo. Sežeň mi je nebo náhradu s podobným sladkým aromatem.“',
    q: { A: { good: 'Vydej se do měsíčních zahrad, najdi měsíční pampelišky a ochraň je před nočními škůdci.', bad: 'Vnikni do zahrad násilím, znič ochranu pěstitelů a ukradni jim všechny měsíční pampelišky.' },
      B: { good: 'Přesvědč zahradníky, aby ti měsíční pampelišky darovali nebo je vyměnili za jinou vzácnou bylinu.', bad: 'Vyhrožuj zahradníkům a vydírej je, dokud ti květiny nevydají.' },
      C: { good: 'Prozkoumej Kedariovy receptury a najdi bezpečnou bylinu se stejně sladkým aromatem.', bad: 'Ukradni konkurenční alchymistovi jeho tajnou recepturu a připiš mu následné potíže.' } },
    done: 'Dones Kedariovi měsíční pampelišky nebo vhodnou aromatickou náhradu.' },
  { id: 'torkeslav', name: 'Torkeslav Runda', img: 'assets/cloud/npc_torkeslav.webp', por: 'assets/cloud/npc_torkeslav_p.webp',
    quote: '„Postavil jsem si tu hospůdku , hošku. Tihle oblakáři si zamilovali naše víno a taky pivo, ale snaží se pít málo , snáší špatně následky alkoholu a mění se jim úplně jejich povaha. To mě ale netrápí , jen zásilka sudů s pivem ,kterou měl přivést na draku můj strýc ještě nepřiletěl. Potřebuju ,aby jsi zjistil , co se stalo,proč se zdrželi. Je to otázka vysokého zisku.“',
    q: { A: { good: 'Zjisti, co se stalo se zásilkou a zajisti, aby sudy s pivem dorazily do hospůdky.', bad: 'Zjisti, co se stalo se zásilkou a nech draka sudy přivézt do města sám.' },
      B: { good: 'Přesvědč draka, aby doručil sudy včas, nebo najdi jinou cestu, jak zásilku zajistit.', bad: 'Podplať draka, aby sudy přivezl, ale neříkej to nikomu.' },
      C: { good: 'Zjisti, proč se drak zdržel a najdi řešení, jak zajistit dodávku.', bad: 'Najdi způsob, jak sudy získat bez draka.' } },
    done: 'Dodávka sudů s pivem dorazí do hospůdky.' },
  { id: 'helios', name: 'Helios Prutto', img: 'assets/cloud/npc_helios.webp', por: 'assets/cloud/npc_helios_p.webp',
    quote: '„Přišly mi zprávy, že se tu skrývá v exilu zločinec ze zdola. Nebezpečný pro naše lidi, nejsi ho a toho, kdo mu poskytuje azyl. Dole u vás má být pověšen za zlé skutky, pokud ti natropí spoušť, budou k vám pak naši lidé méně vstřícní. Je třeba ho najít i toho, kdo ho skrývá a rychle eliminovat problém, řešení je na tobě.“',
    q: { A: { good: 'Najdi zločince a jeho ochránce. Zastraš je a přiveď je před soud.', bad: 'Zajmi zločince, ale nech ochránce na svobodě.' },
      B: { good: 'Přesvědč naše lidi, aby ti pomohli s hledáním zločince.', bad: 'Přiměj je, aby tě zločince nechali být a pomohli mu utéct.' },
      C: { good: 'Zjisti, kdo zločinci poskytl úkryt a odhal důkazy o jeho spojení.', bad: 'Zfalšuj důkazy a obviň nevinného, aby skutečný viník unikl.' } },
    done: 'Eliminuj zločince a jeho ochránce.' });
Object.assign(CL_QMETA, {
  gartai: { gv: 'c04', tgt: 'random', tn: 'místo, kde se skrývá ztracený syn', rw: { rep: [6, 9], gem: [1, 3] }, fail: { zk: 1, karma: 1 } },
  luthar: { gv: 'c11', tgt: 'c17', tn: 'slavnost oblačníků', rw: { rep: [5, 8], gem: [2, 3] }, fail: { rep: 1, karma: -1 } },
  kedario: { gv: 'c19', tgt: 'c14', tn: 'měsíční zahrady', rw: { rep: [5, 7], gem: [1, 2] }, fail: { zk: 1, hp: -1 } },
  torkeslav: { gv: 'c18', tgt: 'c06', tn: 'překladiště, kde uvízla zásilka sudů', rw: { rep: [7, 10], gem: [2, 3] }, fail: { hp: -2 } },
  helios: { gv: 'c01', tgt: 'random', tn: 'úkryt zločince', rw: { rep: [6, 10], gem: [1, 3] }, fail: { karma: -1, hp: -1 } } });
// v48: dalších 9 karet (texty doslova z karet v4, včetně překlepů a nářečí; generováno z cards48.json)
CL_NPC.push(
  { id: "bigllis", name: "Bigllis", img: 'assets/cloud/npc_bigllis.webp', por: 'assets/cloud/npc_bigllis_p.webp',
    quote: "„Tam dole nás moc nemusej, maj nás všechny’ za zloděje a vrahy, ale ne všichni jsou takoví, jen nás je málo a nejsme moc přátelští ani sami k sobě, ale tady mě fakt berou, váží si mejch schopností letce. Dostávám se na místa, kde by většina nepřežila. Doporučuju ti mamutpavouka, je tak bleej oproti ostatním zvířatům, co lítaj, ale když ho vedeš správně, má největší rychlost, daleko větší potvore dokáže vysávat mozek bez povšimnutí, takhle jsem sundal bahenního titána. Jenže už prý vykoupili posledního, potřebuju aby jsi mi pomohl jednoho ulovit.“",
    q: { A: { good: "Pomoz Bigllisovi ulovit mamutpavouka a získej jeho mozek.", bad: "Mamutpavouka ulov, ale Bigllise nech na pospas jeho vlastnímu osudu." }, B: { good: "Přesvědč Bigllise, že mu pomůžeš a získáš jeho důvěru.", bad: "Okrad’ Bigllise o jeho kořist a nech ho samotného." }, C: { good: "Najdi způsob, jak mamutpavouka přilákat do pasti, a chyť ho bez zbytečného krveprolití.", bad: "Připrav past, která mamutpavouka zraní, a Bigllise podveď." } },
    done: "Získej mamutpavouka a jeho mozek." },
  { id: "lumusino", name: "Černoprdelník Lumusino Huidada", img: 'assets/cloud/npc_lumusino.webp', por: 'assets/cloud/npc_lumusino_p.webp',
    quote: "„Tebe mi sem poslali ? Můžu ti věřit? Vyrábím takovou sloučeninu...neškodnou...heh, ovšem,že neškodnou... Už jsem najal dva ,ale ještě se nevrátili, možná jsou mrtví, Potřebuju dráp velkého predátora z možných oblačných lesů, taky vodu ze studny na náměstí, je nejvíce čistá, a pak Rokokovy koblihy ,to je takový hloupý kentaur.“",
    q: { A: { good: "Získej dráp velkého predátora a přines mi ho do krypty.", bad: "Získej dráp predátora, ale znič důkazy o svém původu." }, B: { good: "Přesvědč Lumusina, že tvé úlovky a voda z náměstí jsou přesně to, co potřebuje.", bad: "Oklamej čaroděje, přines mu falešné suroviny." }, C: { good: "Připrav Lumusinovi účinnou směs z bylin, drápů a čisté vody podle jeho receptu.", bad: "Použij znalosti alchymie a připrav slabší náhražku." } },
    done: "Přines Lumusinovi všechny požadované ingredience." },
  { id: "pampelus", name: "Pampelus", img: 'assets/cloud/npc_pampelus.webp', por: 'assets/cloud/npc_pampelus_p.webp',
    quote: "„Jezdím sem jednou ročně na pár týdnů, když chystají oblačníci slavnosti. Řeknu vám, něco na nich je , ve vzduchu je závan ,takového , nezajímá nás zbylý svět, ale nemyslím ,že je to pravda, jednou jsem v zahradě viděl dva známé předsedy vlády, kteří se tu bavili o tom, jak spálí nějakou vesnici z oblohy přes křišťál na zkoušku. Ovšem to není moje starost, jen potřebuju ,aby jsi východní zahradu zbavil těch obřích červů a já tu mohl dokončit práci a vrátit se domů.“",
    q: { A: { good: "Znič obří červy východní zahrady a ochraň Pampelusovy rostliny.", bad: "Použij jedy, pasti nebo cokoliv, abys se červů zbavil co nejrychleji, bez ohledu na škody v zahradě." }, B: { good: "Přesvědč zahradníky, aby ti pomohli s bojem proti červům a podpořili Pampeluse.", bad: "Podplať je, aby ti zahradu vyklidili a červy odstranili za tebe." }, C: { good: "Najdi v zahradě příčinu přemnožení červů a připrav řešení (např. magickou past).", bad: "Použij znalosti o magii, abys červy přelákal do pasti nebo je přeměnil na neškodné tvory." } },
    done: "Zbav východní zahradu obřích červů." },
  { id: "riklus", name: "Riklus Hintus", img: 'assets/cloud/npc_riklus.webp', por: 'assets/cloud/npc_riklus_p.webp',
    quote: "„Tenhle chrám střežil můj praděd, pak děd, pak otec, teď já... a já vždycky chtěl malovat obrazy a hrát na loutnu. Hochu, někdy si zabrnkám doma, ale už v mém věku nemám šanci stát se talentem. Dneska je ve městě zkušený bard mistr, mohl bys to za mě vzít? Chvíli to tu ohlídat? Apoň bych se podíval na pravého umělce...“",
    q: { A: { good: "Ohlídej chrám před vetřelci, zatímco Riklus navštíví mistra barda.", bad: "Přepadni chrám a odraz zloděje, kteří chtějí zničit posvátné relikvie." }, B: { good: "Přesvědč ostatní věřící, aby chrám byl v bezpečí i bez Riklusovy přítomnosti.", bad: "Získej od strážců chrámu výjimku a nech je, aby na chvíli opustili své místo." }, C: { good: "Najdi mistra barda a přiveď ho k chrámu, aby Riklus mohl být na chvíli klidný.", bad: "Ukraď mistrovi barda jeho vzácný nástroj a přineste ho Riklusovi místo něj." } },
    done: "Získej, že Riklus může na chvíli opustit chrám." },
  { id: "rokoko", name: "Rokoko", img: 'assets/cloud/npc_rokoko.webp', por: 'assets/cloud/npc_rokoko_p.webp',
    quote: "„Jsem tu jediný kentaur , byli ze mě tak nadšení, že mi udělali krásnou zahradu s výběhem a mrkve kolik sním, večer mě vedou do klece. A chodívají se na mě dívat, jejich děti mi nosí mrkev přímo nakrájenou na kolečka a hází ji po mně. Já pak panáčkuju ,delám íhahahááá a občas proběhnou rychle kolem mříží, aby viděli, jak jsem rychlej! Akorát by to chtělo nějakou kentauřici, zařídil bys ,aby mi sem nějakou ulovili? Pak bude nadšená jako já!“",
    q: { A: { good: "Ochraň Rokoka před výsměchem davu a dovez mu do zahrady vhodnou kentauřici.", bad: "Připrav Rokokovi falešnou kentauřici, která sežere mrkev a rozvrátí jeho zahradu." }, B: { good: "Přesvědč Rokoka, že není jediný kentaur a pomoz mu nalézt pravou lásku.", bad: "Rozšiř mezi obyvateli, že Rokoko je nebezpečný divoch, aby ho zahnali zpět do klece." }, C: { good: "Zjisti, proč je Rokoko večer zavírán do klece a kdo za tím stojí.", bad: "Ukradni z městského archivu seznam atrakcí a pomoz Rokokovi získat oficiální titul „Hrdina města“." } },
    done: "Dovez Rokokovi vhodnou kentauřici." },
  { id: "zahirja", name: "Kněžka Zahir'ja", img: 'assets/cloud/npc_zahirja.webp', por: 'assets/cloud/npc_zahirja_p.webp',
    quote: "„Další cizinec? Buď opatrný, naučil jsi se pravidla, která tu dodržujeme, pokud ano, pak vítej! Dnes vyrabíme svatý med do lázní, už docházel. Potřebuji od tebe radu, moji kněží mi ve všem pochlebují, myslím, že neposlouchají má slova a jejich oči jsou zaměřeny na moje zvony... Přitom jsou pro mě břímě, záda mě bolí v mém věku, to bys nevěřil. Chci tvoji radu a pomoc zazpívat včelám soustředěně, aby se uklidnily a vrátily do hnízd.“",
    q: { A: { good: "Pomoz kněžce Zahir'je ochránit posvátnou zahradu před vetřelci, kteří chtějí ukrást její med.", bad: "Znič úl nepřátelských včel a způsob, aby se včely vrátily do chtějících hnízd." }, B: { good: "Přesvědč kněze, aby poslouchali Zahir'ju a obnovili její autoritu mezi věřícími.", bad: "Získej si na svou stranu zbožné obyvatelstvo a přiměj je, aby Zahir'ju znovu uctívali jako prorokyni." }, C: { good: "Najdi způsob, jak uklidnit včely pomocí starých modliteb, bylin nebo magických rituálů.", bad: "Připrav magický prostředek, který včely na čas omámí a donutí je vrátit se do úlů." } },
    done: "Pomoz kněžce Zahir'je uklidnit včely a obnovit posvátnou zahradu." },
  { id: "levandulina", name: "Levandulína", img: 'assets/cloud/npc_levandulina.webp', por: 'assets/cloud/npc_levandulina_p.webp',
    quote: "„Tady se prostě daří, jenom jsi odříznutý od zbytku civilizace. Toto město bylo zařazeno mezi osm nejbezpečnějších míst na světě. Cesta tam dolů je celkem dlouhá a dost nákladná, rodiče jsem neviděla už dva roky, potřebuju, aby jsi zajistil, že dostanou tenhle balík a dopis, už půl roku jsem od nich nedostala žádný dopis, mám pocit, co když se balíky ztrácí...“",
    q: { A: { good: "Doprovod Levandulínu na poštu a zajisti, že balík dorazí v pořádku k jejím rodičům.", bad: "Podej cestu ozbrojeným lupičům a braň balík za každou cenu, i když to bude stát život." }, B: { good: "Přesvědč pošťáka, aby dal zásilku přednostně a ujisti Levandulínu, že vše proběhne v pořádku.", bad: "Získej na svou stranu pošťáka úplatkem a zajisti, že balík odletí dřív, než je pošta přetížená." }, C: { good: "Zjisti, proč se ztrácejí zásilky na cestě dolů, a najdi bezpečnější způsob doručení.", bad: "Vymysli falešné razítko, které bude balík chránit před kontrolou a odved see odesílatel z města." } },
    done: "Doruč balík s dopisem Levandulininým rodičům." },
  { id: "patrik", name: "Patrik Slanina", img: 'assets/cloud/npc_patrik.webp', por: 'assets/cloud/npc_patrik_p.webp',
    quote: "„Jsem místní kovář, konečně někde doceňují moje mistrovství, už žádné ,ukovej mi prostě něco těžkýho s čím udělám bum bum.‘ Tady si na zbraň milerádi počkají jen kvůli runovému znaku a platí se tu královsky. Ale tihle oblačkáři... nežerou maso, samá rostlinná strava, zelenina a tak... Nemohl bys picnout aspoň oblačného netopejra, rozporcovat a dovézt mi maso z něj?“",
    q: { A: { good: "Přiveď Patrikovi maso z oblačního netopejra a ochraň jeho kovárnu před hladovými konkurenty.", bad: "Získej maso silou – ulov netopejra a přineste ho Patrikovi, i kdyby to znamenalo vyhnat ostatní z jeho kovárny." }, B: { good: "Přesvědč místní lovce, aby ti pomohli obstarat oblačího netopejra pro Patrika.", bad: "Podplať lovce a přiměj je, aby ti maso dodali bez otázek, i když je to zakázané." }, C: { good: "Zjisti, kde se oblační netopýr vyskytuje a jak ho nejlépe ulovit. Připrav plán a přines Patrikovi maso.", bad: "Vymysli falešný příběh, že maso je z nebezpečné nemoci, a přiměj Patrika, aby ho vzal od jiného hráče." } },
    done: "Dovez Patrikovi maso z oblačního netopýra." },
  { id: "silvon", name: "Planetník Silvon", img: 'assets/cloud/npc_silvon.webp', por: 'assets/cloud/npc_silvon_p.webp',
    quote: "„Našel jsem novou , teď ji musíme dát jméno, než si ji všimne někdo další. Je přímo támhle. Potřebuju abys mi na ní rychle získal patent listinu, pergamen a doručil ho včas. Ten Lebedio na druhé straně města ,dělá to samé ,co já ,i když to měl bejt sochař, prostě si vybral to stejné povolání a je dotovaný otcem,takže má lepší výbavu,než já...tahle hvězda musí být moje!“",
    q: { A: { good: "Získej patent listinu na novou hvězdu a ochraň Silvona před konkurencí.", bad: "Ukradni patent listinu Lebediovi, ať už si ji vezme, nebo ne." }, B: { good: "Přesvědč Lebedia, že Silvonova hvězda je skutečně jeho a pomoz mu získat patent bez konfliktu.", bad: "Pomluv Lebedia u dvořanů a znič jeho pověst, aby ztratil podporu a patent mu nebyl udělen." }, C: { good: "Najdi důkazy o tom, že hvězda je skutečně Silvonovým objevem, a předlož je úředníkům.", bad: "Zfalšuj dokumenty a vyrob falešný patent pro Silvona, než si ho někdo jiný nárokuje." } },
    done: "Získej patent listinu pro Planetníka Silvona a doruč ji včas." });
Object.assign(CL_QMETA, {
  bigllis: { gv: 'c30', tgt: 'random', tn: "doupě mamutpavouka", rw: { rep: [6, 9], gem: [2, 3] }, fail: {karma: -1, hp: -1} },
  lumusino: { gv: 'c26', tgt: 'c08', tn: "studna na náměstí (Náměstí fontán)", rw: { rep: [5, 8], gem: [1, 3] }, fail: {zk: 1, hp: -1} },
  pampelus: { gv: 'c36', tgt: 'c21', tn: "východní zahrada s obřími červy", rw: { rep: [5, 7], gem: [1, 2] }, fail: {rep: 1, zk: 1} },
  riklus: { gv: 'c23', tgt: 'random', tn: "místo, kde vystupuje mistr bard", rw: { rep: [6, 9], gem: [1, 3] }, fail: {karma: 1, hp: -1} },
  rokoko: { gv: 'c24', tgt: 'random', tn: "pastviny, kde se zdržují kentauřice", rw: { rep: [5, 8], gem: [2, 3] }, fail: {hp: -2} },
  zahirja: { gv: 'c25', tgt: 'lazne', tn: "Lázně (svatý med a včelí úly)", rw: { rep: [7, 10], gem: [1, 2] }, fail: {karma: 1, zk: 1} },
  levandulina: { gv: 'c28', tgt: 'c12', tn: "Dolní město (rodiče Levandulíny)", rw: { rep: [5, 9], gem: [1, 3] }, fail: {rep: 1, hp: -1} },
  patrik: { gv: 'c27', tgt: 'random', tn: "hnízdo oblačného netopýra", rw: { rep: [6, 10], gem: [2, 3] }, fail: {zk: 1, hp: -2} },
  silvon: { gv: 'c22', tgt: 'c29', tn: "Lebediova dílna na druhé straně města", rw: { rep: [7, 10], gem: [2, 3] }, fail: {rep: 1, karma: -1} } });
// v49: dalších 7 karet (texty doslova z karet v5, včetně překlepů a nářečí; generováno z cards49.json)
CL_NPC.push(
  { id: "vorel", name: "Proklévačník Rezavý Vorel z Prdeláčova", img: 'assets/cloud/npc_vorel.webp', por: 'assets/cloud/npc_vorel_p.webp',
    quote: "„Tož „zase ty? Kurde Franz , to překvapnica, bo ty naživu. Zpráskal sem tudlenc ještěrku z rybníka, že tam aj děcka pod vodo stahovala. Tady majou zoo ,kam todlenc dávají a dobře za to kapsy obracajů. Pomož mi tu bestiu zkrotit, lebo zatuhla a hébat sa jí nechce. Blbému ještěrovi nevysvětlíš,že nejde do guláša, což?“",
    q: { A: { good: "Zkroťte ještěra vlastní silou – a ukažte, kdo je tady pánem.", bad: "Zkroťte ještěra lstí – použijte jed nebo past, aby se uklidnil." }, B: { good: "Přesvědčte Vorla, aby vám pomohl ještěra uklidnit a přemluvit.", bad: "Nabídněte mu úplatek, aby problém někdo jiný vyřešil." }, C: { good: "Najděte způsob, jak ještěra unavit (nebo přesvědčit, že mu hrozí větší nebezpečí).", bad: "Využijte jeho strachu z lidí a přimějte ho, aby se schoval sám." } },
    done: "Zkrocený ještěr zůstane v zoo." },
  { id: "vinoslav", name: "Vínoslav", img: 'assets/cloud/npc_vinoslav.webp', por: 'assets/cloud/npc_vinoslav_p.webp',
    quote: "„Jsem tu jen na skok, dovezl jsem pár sudů vína do města. Čeledín, co mi měl pomoct je vykládat , vypadl ze vzducholodě cestou sem. Myslím, že asi koštoval a přehnal to. (Troll nasadí šibalský úsměv, který mohl znamenat cokoliv.) Máš něco na práci? Nebo máš čas?“",
    q: { A: { good: "Najdi čeledína, který vyklouzl ze vzducholodě, a přiveď ho zpět.", bad: "Ztrať se v opilosti a přiveď místo čeledína nějakého nešťastníka z hospody." }, B: { good: "Přesvědč Vínoslava, aby se vrátil k práci a pomohl mu s vykládkou sudů.", bad: "Pomoz mu vypít sud vína a udržet ho v městě co nejdéle." }, C: { good: "Najdi čeledínovu stopu a zjisti, co se mu vlastně stalo na vzducholodi.", bad: "Využij Vínoslavovy opilosti a ukradni sudy vína pro sebe." } },
    done: "Vínoslav tě odmění výborným vínem." },
  { id: "elhius", name: "Elhius Brink", img: 'assets/cloud/npc_elhius.webp', por: 'assets/cloud/npc_elhius_p.webp',
    quote: "“ “Tady ty potvůrky krotíme , ale pomáhá , “ když máme odvary z mrakových makovic , uklidňuje je to a cvičí se líp, ty makovice rostou jen na jediném místě, akorát teď se to tam hemží nebezpečnými hadonoši. Tihle parchanti skoro nejdou vidět. Ty vypadáš ,že máš pro strach uděláno, nedovezl bys nám pár hlav makovic?”",
    q: { A: { good: "Získej pár hlav mrakových makovic z nebezpečného území.", bad: "Získej makovice, a přidej se k lovu hadonošů." }, B: { good: "Přesvědč hadonoše, aby se stáhli, a přines makovice bez boje.", bad: "Obejdi překážky a ukradni makovice." }, C: { good: "Najdi bezpečný způsob, jak se k makovicím dostat (např. pomocí odvaru, pastí nebo znalostí hadonošů).", bad: "Použij lst a podvod, abys získal makovice." } },
    done: "Přineseš pár hlav mrakových makovic." },
  { id: "lavastrio", name: "Lavastrio z Mrakova", img: 'assets/cloud/npc_lavastrio.webp', por: 'assets/cloud/npc_lavastrio_p.webp',
    quote: "„Moc nejsem nadšený s cizinců, ale na nich stojí náš kontakt s okolním světem. Ty se mi ale zamlouváš, pár vybraným tady věříme, jen už sem léta víc a víc cizinců, které neznáme a někteří už tu provedli pár nepravostí. Chtěl bych tě najmout, protože, kdo jiný se na to hodí, náš jiný cizinec, znáš vaše mravy, poznáš kdo je hoden tu být a kdo je ... jak to jen říct, společensky nebezpečný, rizikový... ano, rizikový. Zítra přiletí vzducholoď s asi stovkou cizinců, chci, aby jsi byl u kontrol a kohokoliv podezřelého prověřil.“",
    q: { A: { good: "Prohledej vzducholoď a zadrž podezřelé cizince.", bad: "Prohledej vzducholoď a zadrž podezřelé cizince, ale použij násilí." }, B: { good: "Vyprovokuj podezřelého, aby se prozradil.", bad: "Vystav podezřelého v očích ostatních jako zločince." }, C: { good: "Prozkoumej seznam cestujících, odhal skryté nebezpečí.", bad: "Podstrč falešné důkazy a obviň nevinného." } },
    done: "Zadržený podezřelý je předán lordovi." },
  { id: "edunerie", name: "Edunerie Hoštka", img: 'assets/cloud/npc_edunerie.webp', por: 'assets/cloud/npc_edunerie_p.webp',
    quote: "„Ahoj, neposlouchej ty páprdy nahoře, populace tu ubývá právě skrze to, že si sem pouštíme tak malé skupinky dolníků. Ty jsi jeden z nich, pověz mi, jsou tak nebezpeční, jak se tu traduje? Většina z vás snad nejsou hrdlořezové a blázni, modlící se k bohům? Tady jsme blízko nebi, na žádné božstva tu nevěříme, jen mocné bytosti, které jsou viděny okem, ale i ty z mých zkušeností je možné zabít.“",
    q: { A: { good: "Přesvědč ji, že dolníci nejsou všichni nepřátelé, a získej její důvěru.", bad: "Pod záminkou bezpečnosti odstraň nebezpečnou skupinu cizinců." }, B: { good: "Získej její přízeň a získej její podporu mezi oblačníky.", bad: "Rozšiř její nedůvěru k cizincům." }, C: { good: "Najdi důkazy, že některé skupiny dolníků skutečně plánují nebezpečné činy.", bad: "Rozšiř falešné důkazy o hrozbě." } },
    done: "Získaný přístup oblačníků." },
  { id: "tolkis", name: "Tolkis Dumpingo", img: 'assets/cloud/npc_tolkis.webp', por: 'assets/cloud/npc_tolkis_p.webp',
    quote: "„Tady maso není , příteli . Já vím ,že ti z vás, co tu jsou dýl trpí hlady, ale pojď vyzkoušet oblačné okurky s motýlím olejem , neboj není ze zabitých motýlů, je z jejich tekutin ,které nechávají na rostinách ,po tom ,co je opylují. Je to gurmánský zážitek á pa počistí to střeva. Pak by jsi mi mohl pomoct , je třeba se postarat o ochranu těchto velkých motýlů, žerou je bilý dráčci. Dráčky zaháníme sitěmi a naháníme je magickými píšťalami. Tady se zvěř nezabíjí,je posvátná, jsou za to tady samé tresty ,co u vás dole za zabití inteligentního humanoida.“",
    q: { A: { good: "Pomoz ochránit velké motýly před dráčky.", bad: "Znič dráčky a vezmi si vzácné motýlí křídlo." }, B: { good: "Přesvědč místní lovce, aby chránili motýly.", bad: "Získej od lovců zbraně na ochranu motýlů." }, C: { good: "Vymysli past na dráčky pomocí píšťaly.", bad: "Přichystej falešný rituál, který dráčky přiláká." } },
    done: "Získej motýlí olej." },
  { id: "vatar", name: "Vatar Dubatar", img: 'assets/cloud/npc_vatar.webp', por: 'assets/cloud/npc_vatar_p.webp',
    quote: "„Sešel jsi dovnitř? Tady sbíráme kousky uvolněných drahokamů, mají magickou moc, nikdo neví, co v atmosféře způsobuje, že naše město na vznášejících se kráterech léta. Každých pár set let se město posune o kilometry, ale nikdy nekleslo níže k zemi, většina věříře, že jsme nadnášeni díky magii těchto diamantů, pár bláznů tvrdí, že nás drží neviditelná ruka obra. Šel bys do knihovny se mnou, za nejslavnějším mágem naší země, dáme mu ty kameny a zeptáme se ho na podrobnosti jejich moci? Jen potřebuju ochranu před podzemními stonožkami, mají pořád hlad, ale zabíjet je nesmíme, chodíme sem na vlastní nebezpečí, jedna mrcha mi sežrala strejdu, ale pomsta tu nepřipadá v úvahu.“",
    q: { A: { good: "Zajisti bezpečný průchod chodbami a ochraň mága při hledání drahokamů.", bad: "Poraz podzemní stonožku, která napadá výpravu, a vezmi si část drahokamů." }, B: { good: "Přesvědč mága, aby ti pomohl s ochranou a dal ti cenné znalosti.", bad: "Přiměj mága, aby se s tebou podělil o drahokamy." }, C: { good: "Najdi způsob, jak bezpečně přivést mága do knihovny bez rizika útoku stonožek.", bad: "Použij podzemní stonožky jako zbraň proti mágu." } },
    done: "Získaný přístup do knihovny." });
Object.assign(CL_QMETA, {
  vorel: { gv: 'c37', tgt: 'random', tn: "rybník, kde řádí ještěrka", rw: { rep: [6, 9], gem: [1, 3] }, fail: {hp: -2} },
  vinoslav: { gv: 'c38', tgt: 'random', tn: "místo, kam vypadl čeledín ze vzducholodě", rw: { rep: [5, 8], gem: [2, 3] }, fail: {karma: -1, hp: -1} },
  elhius: { gv: 'c37', tgt: 'c39', tn: "Makovicové pole (mrakové makovice a hadonoši)", rw: { rep: [6, 10], gem: [1, 2] }, fail: {zk: 1, hp: -2} },
  lavastrio: { gv: 'c01', tgt: 'c20', tn: "Přístav vzducholodí (kontrola cizinců)", rw: { rep: [7, 10], gem: [1, 3] }, fail: {rep: 1, karma: -1} },
  edunerie: { gv: 'c03', tgt: 'c12', tn: "Dolní město (skupinky dolníků)", rw: { rep: [5, 8], gem: [1, 2] }, fail: {karma: 1, zk: 1} },
  tolkis: { gv: 'c07', tgt: 'c40', tn: "Motýlí háj (velcí motýli a bílí dráčci)", rw: { rep: [6, 9], gem: [2, 3] }, fail: {rep: 1, hp: -1} },
  vatar: { gv: 'c41', tgt: 'c42', tn: "Mágova věž (nejslavnější mág)", rw: { rep: [7, 10], gem: [2, 3] }, fail: {karma: -1, hp: -2} } });
// v50: dalších 14 karet (texty doslova z karet v6, včetně překlepů a uvozovek; generováno z cards50.json)
CL_NPC.push(
  { id: "antonio", name: "Antonio Bulldro", img: 'assets/cloud/npc_antonio.webp', por: 'assets/cloud/npc_antonio_p.webp',
    quote: "„Košíkářina je řemeslo mých předků, praděda jugolín je začal vyrábět, když nezvládal ve škole ani základní kmitopočty, od té doby si předáváme řemeslo. Košíky jsou něco, o čem vím úplně všecko. Neodcházej! Je to zajímavé!“",
    q: { A: { good: "Pomoz mi najít ztracený proutěný košík, který je prý kouzelný.", bad: "Nech ho, ať si o něj budu doma tvrdit, že je kouzelný sám." }, B: { good: "Pomoz mi splést košík podle starého vzoru.", bad: "Znič mé košíky, ať už je nikdy nevyrábím." }, C: { good: "Přines mi vzácné proutí z dalekých krajů.", bad: "Přesvědč mě, že košíky jsou k ničemu." } },
    done: "Antonio ti ukáže své mistrovské dílo." },
  { id: "endrunio", name: "Endrunio Huprdel", img: 'assets/cloud/npc_endrunio.webp', por: 'assets/cloud/npc_endrunio_p.webp',
    quote: "“Mezi mé koníčky patří zahrádkaření, houbaření, větronové závody. A dělání sabotáže na zahradě svého souseda. Štvou mě ty jeho ořešáky. To jsou ořechy jak noha.”",
    q: { A: { good: "Pomoz mi zlikvidovat sousedovy ořešáky.", bad: "Nech je, a pomoz mu s jeho zahrádkou." }, B: { good: "Připrav mi větrný závodní speciál.", bad: "Znič mi mého soupeře v závodech." }, C: { good: "Poraď mi, jak pěstovat obří dýni.", bad: "Znič moje zahradní experimenty." } },
    done: "Endrunio je spokojen a zve tě na šálek bylinkového čaje." },
  { id: "rubalin", name: "Rubalín Dubalín", img: 'assets/cloud/npc_rubalin.webp', por: 'assets/cloud/npc_rubalin_p.webp',
    quote: "„Mám rád stromy, moje práce je strašně důležitá. Vysadím stromy a celé dny se o ně chodím starat, řezu větve, co rostou špatně, chráním je a pouzívám na ne různá séra na růst. Tady to trvá pár dní u vás dole, to jsou dlouhé roky, nez strom naroste. Jenže naše stromy pak často kvůli séru a jiný atmosféře přestanou byti jen stromy a zacnou vyprávět fóry, ono by to bylo i fajn, kdyby ty fóry byly aspoň vtipný. Pak takový strom musíme vyrvat ze zeme a odvézt k vám do začarovaných lesů, kam nechodíte. Zrovna dva takové stromy tu teď mám, ale sám to nedám ,ty fóry jsou příšerný a ani vosk v uších mi nepomohl.“",
    q: { A: { good: "Přesvědč Rubalina, aby ti svěřil jeden z problémových stromů.", bad: "Nech ho, ať sám bojuje se svými stromy." }, B: { good: "Pomoz mu dopravit strom do lesa.", bad: "Ukraď strom a nech ho u sebe." }, C: { good: "Najdi pro něj speciální protisérum.", bad: "Použij sérum na sebe a začni mluvit jako strom." } },
    done: "Dostaň se k problémovým stromům." },
  { id: "radomilin", name: "Radomilín Bulilín", img: 'assets/cloud/npc_radomilin.webp', por: 'assets/cloud/npc_radomilin_p.webp',
    quote: "„Tohle je studna přání, jedno přáníčko mám. Moje sestra se vdala a odjela, už si na mě neudělá čas, má manžela a dvě děti. Mě ale žádná nechce... tak si tady přeju novou sestřičku, i když rodiče už nežijou.“",
    q: { A: { good: "Přesvědč Radomilina, že jeho přání má i jinou cestu.", bad: "Nech ho, ať si bez rozmyslu přeje a přitom něco pokazí." }, B: { good: "Najdi jiného, kdo by studnu potřeboval víc, a přiměj Radomilina, ať svou slotu vzdá.", bad: "Pomoz mu zneužít studnu k osobnímu prospěchu." }, C: { good: "Zjisti, co Radomilin opravdu chce, a najdi mu jiné řešení.", bad: "Využij jeho přání ve svůj prospěch." } },
    done: "Radomilinovo přání se splní. Nebo ne?" },
  { id: "amandina", name: "Amandína", img: 'assets/cloud/npc_amandina.webp', por: 'assets/cloud/npc_amandina_p.webp',
    quote: "„Zdá se mi to nebo na tobě něco je? Přijď večer do nálevny a pozdrav mě, roznáším tu večer pití. Pokud pak budeš chtít, můžeme jít do komůrky se sudy, tam ti předvedu, co žena tady v oblačném městě dovede.“",
    q: { A: { good: "Přijdi do nálevny a pozdrav Amandínu.", bad: "Ignoruj její pozvání." }, B: { good: "Pochval její krásu a šarm.", bad: "Řekni, že má příliš velké sebevědomí." }, C: { good: "Zjisti, co se v komůrce se sudy skrývá.", bad: "Vzbuď podezření na její úmysly." } },
    done: "Úspěšně jsi navštívil Amandínu." },
  { id: "sepotavy", name: "Hrabě Šepotavý", img: 'assets/cloud/npc_sepotavy.webp', por: 'assets/cloud/npc_sepotavy_p.webp',
    quote: "„Cizinče, mám pro tebe úkol. Zjistil jsem, že se v zámku ve sklepení, každý úplněk ozývají zvuky výkřiků. Je to slyšitelné jen na jednom místě, dostaň se tam dolů a zjisti, co se tam děje.“",
    q: { A: { good: "Zjisti, co se skrývá ve sklepních prostorách zámku.", bad: "Nech se chytit a mlč, co jsi tam viděl." }, B: { good: "Přesvědč hraběte, že jde o duchy, a získej jeho důvěru.", bad: "Na místě zanech důkazy, které mohou někoho obvinit." }, C: { good: "Najdi příčinu výkřiků a odhal pravdu.", bad: "Zfalšuj důkazy a obviň někoho jiného." } },
    done: "Úspěšně jsi odhalil tajemství sklepení." },
  { id: "kentanius", name: "Lord Kentánius", img: 'assets/cloud/npc_kentanius.webp', por: 'assets/cloud/npc_kentanius_p.webp',
    quote: "„Co mi to sem přivanulo za cukrouška. Ale copak, copak, ty se nějak motáš, to je asi z toho vína ...heh. Tak pojď dovnitř, zahřejeme se. Tvoje prdel pozná středověk!“",
    q: { A: { good: "Přechytračit Kentánia a uniknout z jeho komnat.", bad: "Nechat se chytit a skončit v jeho náručí." }, B: { good: "Přesvědčit Kentánia, že tě volá jiná šlechtična a zmizet.", bad: "Nechat se zlákat a zůstat." }, C: { good: "Vymyslet lest (např. uspávací lektvar) a utéct dřív, než si Kentánia všimne.", bad: "Příliš se zdržet a probudit jeho podezření." } },
    done: "Úspěšně jsi unikl z Kentánia sítí." },
  { id: "rumplcek", name: "Místní čaroděj Rumplček", img: 'assets/cloud/npc_rumplcek.webp', por: 'assets/cloud/npc_rumplcek_p.webp',
    quote: "„Vařím důležitý lektvar na zrychlený růst, je určený pro zalesňování a občas ho někdo využívá i na něco jiného... to se ale velmi často zvrtne. Dávej pozor, nedotýkej se raději ničeho . Je tu jeden vážený muž, nebudu jmenovat, pokusil se tím zvětšit jinou část těla, ale hodně přestřelil dávku, teď to tahá za sebou po podlaze, vypadá to jako dva pytle písku...“",
    q: { A: { good: "Znič zbytek lektvaru a pomoz čaroději uklidit následky nešťastného experimentu.", bad: "Využij situace a ukradni lektvar pro sebe." }, B: { good: "Přesvědč Rumplcka, aby ti prozradil, co se stalo a kdo za tím stojí.", bad: "Vyděraj čaroděje, že mu pomůžeš, pokud ti dá část lektvaru." }, C: { good: "Najdi příčinu neúspěchu lektvaru a zjisti, kdo je ten „vážený muž“.", bad: "Vymysli lepší recept na lektvar, který zabrání podobným nehodám." } },
    done: "Uklidni následky nešťastného experimentu." },
  { id: "belunek", name: "Bělunek Bazil", img: 'assets/cloud/npc_belunek.webp', por: 'assets/cloud/npc_belunek_p.webp',
    quote: "„Prodávám tu svoji kůži, platí se tu majlant, dělají z toho ozdoby a oděvy, je to divný, to jo, ale ceny za služby jsou tady úplně jinde, než tam dole. Vypadáš jako důvěryhodný člověk. Můžeš mi tu kárku pomoct uložit na bezpečné místo ?“",
    q: { A: { good: "Doprovod Bělunka Bazila na bezpečné místo a braň jeho kárku před zloději.", bad: "Znič skupinu zlodějů, kteří se pokusí ukrást Bělunkovu kárku." }, B: { good: "Přesvědč ochranku slavnosti, aby Bělunkovi umožnila uložit kárku do jejich trezoru.", bad: "Podplať strážné, aby kárku pustili dovnitř bez kontroly." }, C: { good: "Najdi bezpečné místo, kde kárku uschovat tak, aby o ní nikdo nevěděl.", bad: "Vymysli falešnou legendu, podle které bude kárka v bezpečí před zloději i úřady." } },
    done: "Ulož kárku na bezpečné místo." },
  { id: "gregorio", name: "Gregorio Smutkcme", img: 'assets/cloud/npc_gregorio.webp', por: 'assets/cloud/npc_gregorio_p.webp',
    quote: "„Jsem velvyslanec, putující mezi světem tam dole a nahoře v oblacích. Dokážete si představit, že dole jsou takoví, jak to říct, barbaři, ale jejich umění mě vždy fascinovalo. Přivezl jsem obrazy a sochy z dalekých míst, pomoz mi je dostat nepozorovaně na slavnost, ať je šlechta překvapená a v úžasu.“",
    q: { A: { good: "Přesvědí stráž slavnostního průvodu a ochraň cenné umělecké předměty.", bad: "Bojuj s lapky, kteří se pokusí ukrást sochy a obrazy od velvyslance." }, B: { good: "Přesvědeď organizátory slavnosti, že umělecké předmětaty jsou součástí programu.", bad: "Podplať hlídače, aby tě pustili s nákladem díky oficiálnímu „daru“ pro hosty." }, C: { good: "Najdi tajnou cestu přes městské zahrady a převěď náklad mimo hlavní kontrolu.", bad: "Odveď pozornost stráží falešnou stopou a ukryj umělecké poklady v bezpečné skrýši." } },
    done: "Doprav umělecké předměty na slavnost." },
  { id: "vinterspritt", name: "Lady Vinterspritt", img: 'assets/cloud/npc_vinterspritt.webp', por: 'assets/cloud/npc_vinterspritt_p.webp',
    quote: "„Jsem tu z jiných důvodů než většina, většina tu s oblačníky dělá obchod. Já obchod předstírám, ty vypadáš důvěryhodný. Poslyš, dějí se tu i věci nekalé. Oblačníci nezabijí neinteligentní bytosti, i ty životu nebezpečné, jejich přesvědčení jim to zakazuje, to zní sympaticky, že ? A co když ti řeknu, že už nezakazuje se k inteligentním humanoidům chovat zvráceně. Neříkám, že všichni, ale jsou tu tací, má známá, co se tu ztratila mi napsala dopis, na něm je, že se tu pořádaly hody, ne zelenina, ne chléb. I vysoce postavení oblačníci, tedy někteří se zúčastnili. Prý tu měli pár dolňáků. Upekli je a snědli...“",
    q: { A: { good: "Zjisti, co se na hodech skutečně odehrálo a odhal, kdo za tím stojí.", bad: "Přiznej se, že jsi nic neudělal/a a odejdi." }, B: { good: "Přesvědč Lady Vinterspritt, že o její příběh stojíš a pomoz jí najít zmizelou známou.", bad: "Zraď její důvěru a sděl pravdu o jejím podezření." }, C: { good: "Rozlušti dopis a odhal, co se na hodech skutečně odehrálo.", bad: "Nech dopis být a odejdi pryč." } },
    done: "Odhalení pravdy o hodech." },
  { id: "valacion", name: "Válácion z Valašského břehu", img: 'assets/cloud/npc_valacion.webp', por: 'assets/cloud/npc_valacion_p.webp',
    quote: "„Jsem tu poprvé ,město vůbec neznám , poslal mě náš král ,prý se tu dějí nekalé věci. Tihle oblačníci moc zvláštní prý kulturu mají. Na co si mám dávat pozor,vidím ,že ani ty sem nepatříš.“",
    q: { A: { good: "Odhal spiknutí, které se skrývá za podivnými událostmi ve městě.", bad: "Zastav podezřelého oblačníka, než způsobí další škody." }, B: { good: "Přesvědč Valáciona, aby ti svěřil důvěrné informace o dění v městě.", bad: "Získej si jeho přízeň lstí a polopravdami." }, C: { good: "Zjisti, co se skutečně děje v oblačném městě a kdo za tím stojí.", bad: "Prozkoumej městské archivy a odhal skrytou pravdu, i když to něco stojí." } },
    done: "Varuj Valáciona před hrozícím nebezpečím." },
  { id: "durany", name: "Kapela Durany Durany Bumcaca", img: 'assets/cloud/npc_durany.webp', por: 'assets/cloud/npc_durany_p.webp',
    quote: "„Bez hudby není život, příteli! Přidej se k nám, zahraj si s námi, zazpívej si a oslav s námi radost z obyčejných věcí. Durany Durany Bumcaca, kapela, která roztančí i mraky!“",
    q: { A: { good: "Ochraň kapelu před rozzuřenými strážemi, kteří jim chtějí zakázat vystoupení.", bad: "Vyhoď stráže z náměstí a dovol kapele hrát i přes zákaz." }, B: { good: "Přesvědč místní šlechtice, aby kapela mohla zahrát na slavnosti v oblačném městě.", bad: "Uspořádej bujarý koncert bez pozvání a vyvolej tím rozruch." }, C: { good: "Najdi starou píseň kapely, která přináší štěstí a přitáhne davy posluchačů.", bad: "Ukraď konkurenční kapele jejich noty, aby Durany Durany Bumcaca získala slávu jen ty." } },
    done: "Zahraj s kapelou na slavnostním koncertě." },
  { id: "arsenio", name: "Arsenio Lupe", img: 'assets/cloud/npc_arsenio.webp', por: 'assets/cloud/npc_arsenio_p.webp',
    quote: "„Mám to tu rád ,spousta ovoce , taky je oblíbený horolezectví. Jen ta jejich muzika a nedostatek alkoholu... Vyrazil bys se mnou na hromové pastviny? Jsou tam kytky, Zlatohřívnice Bujaré, dělá se z nich výborná pálenka.“",
    q: { A: { good: "Poraz nebezpečného horského skalního obra, který střeží Zlatohřívnice.", bad: "Přines Arsenio Lupeho 3 květy Zlatohřívnice z hromových pastvin." }, B: { good: "Přesvědč cestovatele, aby ti pomohl se sběrem Zlatohřívnic.", bad: "Okraď místního sběrače květin o jeho úrodu Zlatohřívnic." }, C: { good: "Najdi recept na výrobu pálenky ze Zlatohřívnic v knihovně oblačného města.", bad: "Znič všechny zásoby Zlatohřívnic v klášterní zahradě." } },
    done: "Získej květ Zlatohřívnice Bujaré." });
Object.assign(CL_QMETA, {
  antonio: { gv: 'c07', tgt: 'random', tn: "místo se ztraceným proutěným košíkem", rw: { rep: [5, 8], gem: [1, 2] }, fail: {hp: -1} },
  endrunio: { gv: 'c36', tgt: 'c21', tn: "sousedova zahrada (Východní zahrada)", rw: { rep: [5, 8], gem: [1, 3] }, fail: {karma: -1, hp: -1} },
  rubalin: { gv: 'c34', tgt: 'random', tn: "problémové stromy", rw: { rep: [6, 9], gem: [1, 2] }, fail: {zk: 1, hp: -1} },
  radomilin: { gv: 'c10', tgt: 'c08', tn: "studna přání (Náměstí fontán)", rw: { rep: [5, 8], gem: [1, 2] }, fail: {karma: 1, hp: -1} },
  amandina: { gv: 'c16', tgt: 'random', tn: "nálevna", rw: { rep: [5, 7], gem: [2, 3] }, fail: {rep: 1, hp: -1} },
  sepotavy: { gv: 'c06', tgt: 'c26', tn: "sklepení zámku (Krypta)", rw: { rep: [6, 9], gem: [1, 3] }, fail: {hp: -2} },
  kentanius: { gv: 'c38', tgt: 'random', tn: "Kentániovy komnaty", rw: { rep: [6, 9], gem: [2, 3] }, fail: {karma: -1, hp: -2} },
  rumplcek: { gv: 'c29', tgt: 'random', tn: "místo nešťastného experimentu", rw: { rep: [6, 10], gem: [1, 2] }, fail: {zk: 1, hp: -2} },
  belunek: { gv: 'c17', tgt: 'random', tn: "bezpečné místo pro kárku", rw: { rep: [5, 8], gem: [2, 3] }, fail: {hp: -2} },
  gregorio: { gv: 'c20', tgt: 'c17', tn: "slavnost oblačníků (Ostrov slavnosti)", rw: { rep: [6, 9], gem: [1, 3] }, fail: {rep: 1, karma: -1} },
  vinterspritt: { gv: 'c28', tgt: 'c12', tn: "místo hodů (Dolní město)", rw: { rep: [7, 10], gem: [2, 3] }, fail: {karma: -1, hp: -1} },
  valacion: { gv: 'c03', tgt: 'knihovna', tn: "archiv (Knihovna)", rw: { rep: [6, 9], gem: [1, 2] }, fail: {rep: 1, hp: -1} },
  durany: { gv: 'c08', tgt: 'c17', tn: "slavnostní koncert (Ostrov slavnosti)", rw: { rep: [5, 8], gem: [2, 3] }, fail: {karma: 1, zk: 1} },
  arsenio: { gv: 'c33', tgt: 'random', tn: "hromové pastviny se Zlatohřívnicemi", rw: { rep: [6, 9], gem: [1, 3] }, fail: {hp: -2} } });
// v53: dalších 16 karet (texty doslova z cloud_raw/v7/transcriptions.md, včetně překlepů, mezer a zkopírovaného řádku u Jindry Hlubokého C)
CL_NPC.push(
  { id: "lumpardio", name: "Lumpardio Dacanovitz", img: 'assets/cloud/npc_lumpardio.webp', por: 'assets/cloud/npc_lumpardio_p.webp',
    quote: "„Jsem královský jezdec, dělám teď obhlídku kolem království, preventivní. Nechceš se přidat?“",
    q: { A: { good: "Přidej se k Lumpardiovi a pomoz mu s hlídkou.", bad: "Nechceš se přidat, a tak tě Lumpardio nechá bez dozoru." }, B: { good: "Poslouchej Lumpardia, a dozvíš se zajímavé zprávy.", bad: "Ptáš se příliš mnoho, a on tě pošle pryč." }, C: { good: "Přenech si službu pro další chvíli.", bad: "Zmeškáš důležité události a Lumpardio si tě může zapamatovat." } },
    done: "Přidej se k Lumpardiovi na královské hlídce." },
  { id: "mojmir", name: "Mojmír Preclik", img: 'assets/cloud/npc_mojmir.webp', por: 'assets/cloud/npc_mojmir_p.webp',
    quote: "„Také letec s brašnou. Vozím balíky a zprávy ,někdy se dostanu i dolů k vám. Akorát to létám vzducholodí. Tenhle balík má být doručen do podzemí v kráteru, tam se bojím kvůli stonožkám, ty vypadáš jako zkušený dobrodruh, doručíš ho za mne?“",
    q: { A: { good: "Pospěš do kráteru a doruč balík do podzemí.", bad: "Ztratíš balík v kráteru a stonožky se na tebe vrhnou." }, B: { good: "Doprovodíš Mojmíra na cestě a pomůžeš mu s jeho zásilkou.", bad: "Necháš ho v nesnázích a on ti bude účtovat za další let." }, C: { good: "Odhalíš, co se skrývá v balíku.", bad: "Otevřeš ho a způsobíš velký průšvih." } },
    done: "Mojmír Preclik ti bude vděčný." },
  { id: "jindra", name: "Jindra Hluboký", img: 'assets/cloud/npc_jindra.webp', por: 'assets/cloud/npc_jindra_p.webp',
    quote: "„Ahoj, onemocněl nám chlap, co dělal strom, nechceš to vzít? Dostaneš pět procent výdělku za představení. Jo a strom musí trochu zpívat, vím, že je to kokotina, ale tak je psáno, tak je dáno.“",
    q: { A: { good: "Přijmi roli a zahraj strom, který zpívá.", bad: "Nechej se přemluvit, ale zpívej falešně." }, B: { good: "Zaujmi publikum svým šarmem.", bad: "Způsob, jakým zpíváš, urazí diváky." }, C: { good: "Doprovďdíš Mojmíra na cestě a pomůžeš mu s jeho zásilkou.", bad: "Hra se pokazí a obec se obrátí proti tobě." } },
    done: "Jindra Hluboký odehraje představení a získá svůj podíl." },
  { id: "pulmesicek", name: "Strejda Půlměsíček", img: 'assets/cloud/npc_pulmesicek.webp', por: 'assets/cloud/npc_pulmesicek_p.webp',
    quote: "„Dělají si ze mě prdel, prý jsem slezl z oblohy, abych tady nosil štěstí, plácají mě po hlavě a dělají si trefné poznámky. Šel bys jako doprovod se mnou a uličníkům napráskal?“",
    q: { A: { good: "Přidej se k Strejdovi a dej těm výsměchářům jasně najevo, že si z něj nebudou dělat legraci.", bad: "Nech je být, ať si z něj dál dělají legraci." }, B: { good: "Doprovod Strejdu a postarej se, aby se ve městě nově šířila úcta k oblačníkům.", bad: "Navrhni mu, aby to vzal s humorem." }, C: { good: "Pomoz Strejdovi usmířit si s místními, namísto násilí zvol moudřejší cestu.", bad: "Řekni mu, že ať si na to zvykne." } },
    done: "Strejda Půlměsíček ocení tvou pomoc." },
  { id: "elaravetroplach", name: "Elara Větroplach", img: 'assets/cloud/npc_elaravetroplach.webp', por: 'assets/cloud/npc_elaravetroplach_p.webp',
    quote: "„Chtěla jsem toho kočičáka, ale už měli jen tyhle rychlozmetky, těma křídlama kmitá jak blázen a já jsem na nervy, že spadnu a zabiju se. Pomoz mi ho trochu zkrotit!“",
    q: { A: { good: "Získáš zkušenost s létáním a +1 na další hod v této oblasti.", bad: "Ztrácíš kontrolu, letíš neřízeně a ztrácíš 1 život." }, B: { good: "Pomůžeš Eláře zkrotit mounta.", bad: "Mount se vzpurně vymkne kontrole a vyhodí tě z hřbetu." }, C: { good: "Létáš bezpečně a rychleji.", bad: "Vichr tě zpomalí a zdržuje o jedno kolo." } },
    done: "Elara se uklidní a bezpečně pokračuje v cestě." },
  { id: "bonifacingo", name: "Bonifácingo Kobliha", img: 'assets/cloud/npc_bonifacingo.webp', por: 'assets/cloud/npc_bonifacingo_p.webp',
    quote: "„Můj bratr mě chce otrávit! Je to paranoik, říkáte? Možná... ale radši mu to nedám najevo. Můžete mi pomoci ho sledovat? A hlavně... nezapomeňte na ten jed!“",
    q: { A: { good: "Získáš přístup k tajné informaci o bratrových plánech.", bad: "Bratr tě podvede a připraví tě o část majetku." }, B: { good: "Získáš podporu místních šlechticů.", bad: "Přijdeš o část svého bohatství." }, C: { good: "Odhalíš bratrovu léčku včas.", bad: "Budeš označen jako zrádce." } },
    done: "Bonifácingo se musí mít na pozoru..." },
  { id: "rubinacingo", name: "Rubinácingo Kobliha", img: 'assets/cloud/npc_rubinacingo.webp', por: 'assets/cloud/npc_rubinacingo_p.webp',
    quote: "„Brácha si pořád myslí, že jsem mu přivezl zkažený škeble! Bylo to omylem, měl jsem smůlu, a teď se mě bojí jak draka. Pomoz mi ho přesvědčit, že to není pravda!“",
    q: { A: { good: "Přesvědč bratra, že tvé úmysly jsou čisté.", bad: "Bratr tě začne podezřívat ještě víc." }, B: { good: "Přiznej omyl s ústřicí a nabídni nápravu.", bad: "Bratr ti nevěří a požaduje důkazy." }, C: { good: "Najdi pro bratra skutečný důkaz lži.", bad: "Bratr se ti vyhne a ukryje se ještě víc." } },
    done: "Rubinácingo ukáže, že i v rodině se dá najít porozumění... nebo alespoň klid na další výmluvu." },
  { id: "elbondo", name: "Elbondo Uruqwai", img: 'assets/cloud/npc_elbondo.webp', por: 'assets/cloud/npc_elbondo_p.webp',
    quote: "„Prsten je víc než jen ozdoba. Je to pouto, slib, nebo snad i prokletí. Řekněte mi, co vás tíží, a já vám poradím... třeba.“",
    q: { A: { good: "Získáš radu o prstenech – příští kolo si můžeš vybrat prsten z nabídky.", bad: "Dostaneš falešnou radu a vybereš si špatný prsten." }, B: { good: "Získáš +1 k Charismatu.", bad: "Snížíš si Charismu o 1." }, C: { good: "Odhalíš tajemství začarované zahrady.", bad: "Zůstaneš v zahradě až do konce kola." } },
    done: "Elbondo vám poradí – ale jen pokud mu věříte..." },
  { id: "laurencio", name: "Laurencio", img: 'assets/cloud/npc_laurencio.webp', por: 'assets/cloud/npc_laurencio_p.webp',
    quote: "„Ach, ty zatracené obláčky... Tady je tak málo lehkých děv a vína! Všude jen práce, povinnosti a ještě nějaké ty morální zásady...“",
    q: { A: { good: "Požádej o lehkou společnost a láhev vína.", bad: "Pojď si pro vino sám – a nezapomeň se u toho trochu odvázat." }, B: { good: "Stěžuj si s elegancí a šarmem.", bad: "Nadávej na celý svět a na okolnosti." }, C: { good: "Užij si život naplno.", bad: "Pij a chovej se, jako by ti patřilo celé nebe." } },
    done: "Laurencio si přece jen přál trochu vína... a lehké společnosti." },
  { id: "kuman", name: "Kumán Modrooký", img: 'assets/cloud/npc_kuman.webp', por: 'assets/cloud/npc_kuman_p.webp',
    quote: "„Síla, nebo chlast – vyber si!“ Poraz mě v páce, nebo vypij se mnou tři korbele. Když odmítneš, jsi jen další slaboch, na kterého si ani nevzpomenu.“",
    q: { A: { good: "Získáš respekt a možná i užitečný kontakt.", bad: "Prohra tě ztrapní před celou společností." }, B: { good: "Udržíš krok s Kumánem a získáš odměnu.", bad: "Otrávíš se alkoholem a ztratíš kontrolu." }, C: { good: "Ušetříš si riziko a zachováš si důstojnost.", bad: "Kumán si tě zapamatuje jako zbabělce." } },
    done: "Ať už zvítězíš, nebo ne, Kumán si tě bude pamatovat. A příště může chtít víc." },
  { id: "nemotorio", name: "Nemotorio Gulervouc", img: 'assets/cloud/npc_nemotorio.webp', por: 'assets/cloud/npc_nemotorio_p.webp',
    quote: "„Jsem atlet, předvádím to dlouho. Nebo jim nech chyb promluvit – polovina z nás už spadla. Pojď to zkusit se mnou, jestli máš odvahu...“",
    q: { A: { good: "Získáš respekt a možná i malou odměnu.", bad: "Spadneš a přijdeš o část zdraví." }, B: { good: "Získáš inspiraci a mírně vzroste atletika.", bad: "Nezískáš nic a on tě bude škádlit." }, C: { good: "Možná se ti snaží něco dokázat a poradí ti.", bad: "Rozzlobí se a ztratíš důvěru." } },
    done: "Nemotorio pokračuje ve své cestě nad oblaky a možná na tebe ještě zavolá z výšky." },
  { id: "delalania", name: "Delalania Monte Burgia", img: 'assets/cloud/npc_delalania.webp', por: 'assets/cloud/npc_delalania_p.webp',
    quote: "„Usmyslela jsem si, že je čas vystoupat výš. U dvora se na dobré skutky nezapomíná, ale na správné známosti... o ty je třeba pečovat. Pomozte mi zvýšit mou reputaci – a kdo ví, třeba tím otevřete dveře i sobě.“",
    q: { A: { good: "Získáš vlivné přátele a pozvání na ples.", bad: "Utratíš peníze, které bys mohl využít lépe." }, B: { good: "Delalania ti bude velmi vděčná a tvé jméno u dvora stoupne.", bad: "Pokud tě chytí, čeká tě skandál a ostuda." }, C: { good: "Delalania ocení tvé znalosti a odmění tě.", bad: "Tvá rada selže a staneš se terčem posměchu." } },
    done: "Delalania zaujme dvůr a tvé jméno se šíří v jejím světě. Jen nezapomeň – dvorská přízeň je vrtkavá jako vítr v oblacích." },
  { id: "rusanda", name: "Větronoška Rusanda", img: 'assets/cloud/npc_rusanda.webp', por: 'assets/cloud/npc_rusanda_p.webp',
    quote: "„Chci změnit počasí a rozfoukat ty nudné mraky! Ale vládce mi to zakázal – prý kvůli vzácnému výskytu slunečních netopýrů. Prý je jejich světlo pro město důležité... Pche! Obloha patří větru, ne netopýrům!“",
    q: { A: { good: "Změní počasí a vytvoří krásnou podívanou.", bad: "Vládce se rozzlobí a může tě potrestat." }, B: { good: "Rusanda tě ocení za rozvahu a důvěru.", bad: "Bude zklamaná a možná tě bude ignorovat." }, C: { good: "Vládce tě odmění a Rusanda získá částečnou svobodu.", bad: "Netopýra nenajdeš a oba budou naštvaní." } },
    done: "Větronoška Rusanda sní o svobodné obloze, ale musí respektovat křehkou rovnováhu mezi větrem a světlem. Možná najdeš způsob, jak pomoci jí i slunečním netopýrům." },
  { id: "kaelen", name: "Lovec odměn Káelen Vireth", img: 'assets/cloud/npc_kaelen.webp', por: 'assets/cloud/npc_kaelen_p.webp',
    quote: "„Jmenuji se Káelen Vireth, lovec odměn a stín lesů. Hledám muže jménem Kuroz Maldren. Je nebezpečný, lstivý a utekl skrze Azyl ze světa tam dole. Někdo ho tu viděl. Někdo vždy vidí. Pomoz mi ho najít dřív, než zase zmizí v oblacích.“",
    q: { A: { good: "Získáš užitečné informace a novou stopu.", bad: "Rozčílíš špatné lidi a můžeš si zadělat na potíže." }, B: { good: "Káelen ti bude vděčný a odmění tě.", bad: "Staneš se cílem Kurozových přátel." }, C: { good: "Odhalíš tajemství, které může změnit vše.", bad: "Některé pravdy je lepší neznat." } },
    done: "Káelen Vireth dopadne Kuroze Maldrena nebo odhalí pravdu o útěcích z Azylu. Je to lovec odměn, ale jeho vlastní cíle mohou být temnější, než se na první pohled zdá." },
  { id: "vhalor", name: "Strážmistr Vhalor Dylenn", img: 'assets/cloud/npc_vhalor.webp', por: 'assets/cloud/npc_vhalor_p.webp',
    quote: "„Dnes slavíme mír a hojnost. Ale mezi námi jsou i hosté ze světa tam dole – hluční, neotesaní a nepředvídatelní. Moje čest i čest našeho města stojí na tom, že tato slavnost proběhne bez jediné skvrny. Pomoz mi uhlídat pořádek a bezpečí. A nezapomeň – důvěřuj, ale prověřuj.“",
    q: { A: { good: "Zabráníš problémům a získáš Vhalorovu důvěru.", bad: "Cizinci se urazí a napětí na slavnosti vzroste." }, B: { good: "Získáš respekt cizinců a možná nové spojence.", bad: "Vhalor bude nespokojený, pokud se něco pokazí." }, C: { good: "Odhalíš hrozbu dřív, než udeří.", bad: "Pokud tě přistihnou, můžeš být obviněn z intrik." } },
    done: "Strážmistr Vhalor ocení tvou pomoc při ochraně slavnosti. Možná změní názor na cizince ze světa tam dole – nebo si v předsudcích utvrdí jen ještě víc." },
  { id: "buroslav", name: "Prokletý rytíř Buroslav", img: 'assets/cloud/npc_buroslav.webp', por: 'assets/cloud/npc_buroslav_p.webp',
    quote: "„Kdysi jsem byl hrdinou, věrným králi a ctí vedeným. Pak přišla zrada, temná magie a kletba, jež mě navždy spoutala. Můj osud je psán krví a železem – a má duše patří temnotě, dokud nenajdu mistra čaroděje, který kletbu zlomí a duši mou osvobodí. Pomoz mi ho najít, poutníku. Dřív, než mě temnota pohltí úplně.“",
    q: { A: { good: "Získáš informace o možných čarodějích a jejich místech.", bad: "Přilákáš pozornost temných sil, které kletbu posílí." }, B: { good: "Buroslav ocení tvou snahu a odmění tě.", bad: "Přísady jsou chráněné – můžeš se střetnout s jejich strážci." }, C: { good: "Kletba se oslabí a Buroslav ti bude více důvěřovat.", bad: "Pokud selžeš, kletba se rozzuří a Buroslav ztratí kontrolu." } },
    done: "Najdeš mistra čaroděje a Buroslav je zbaven kletby. Vděčný rytíř ti nabídne svou věrnost – nebo alespoň pevný meč, pokud nechceš věrnost." });
Object.assign(CL_QMETA, {
  lumpardio: { gv: 'c19', tgt: 'random', tn: "královská hlídka kolem království", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  mojmir: { gv: 'c20', tgt: 'c41', tn: "podzemí v kráteru (Krystalové jeskyně)", rw: {rep: [5, 9], gem: [1, 3]}, fail: {hp: -2} },
  jindra: { gv: 'c09', tgt: 'random', tn: "divadelní představení", rw: {rep: [5, 7], gem: [1, 2]}, fail: {karma: -1, hp: -1} },
  pulmesicek: { gv: 'c12', tgt: 'random', tn: "uličky, kde se mu posmívají", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  elaravetroplach: { gv: 'c30', tgt: 'random', tn: "místo zkušebního letu", rw: {rep: [5, 8], gem: [1, 3]}, fail: {hp: -1} },
  bonifacingo: { gv: 'c03', tgt: 'random', tn: "místo, kde se dá sledovat bratr", rw: {rep: [6, 9], gem: [2, 3]}, fail: {hp: -1} },
  rubinacingo: { gv: 'c04', tgt: 'c03', tn: "bratr Bonifácingo (Horní terasy)", rw: {rep: [6, 9], gem: [1, 3]}, fail: {karma: -1, hp: -1} },
  elbondo: { gv: 'c24', tgt: 'random', tn: "začarovaná zahrada", rw: {rep: [5, 8], gem: [1, 2]}, fail: {zk: 1, hp: -1} },
  laurencio: { gv: 'c38', tgt: 'c16', tn: "hospoda (Hospoda U Opilé kachny)", rw: {rep: [5, 7], gem: [2, 3]}, fail: {rep: 1, hp: -1} },
  kuman: { gv: 'c16', tgt: 'random', tn: "místo souboje v páce", rw: {rep: [5, 8], gem: [1, 3]}, fail: {hp: -2} },
  nemotorio: { gv: 'c31', tgt: 'random', tn: "atletická dráha nad oblaky", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -2} },
  delalania: { gv: 'c01', tgt: 'c17', tn: "charitativní ples (Ostrov slavnosti)", rw: {rep: [6, 9], gem: [2, 3]}, fail: {karma: -1, hp: -1} },
  rusanda: { gv: 'c13', tgt: 'random', tn: "místo výskytu slunečních netopýrů", rw: {rep: [6, 9], gem: [1, 2]}, fail: {zk: 1, hp: -1} },
  kaelen: { gv: 'c11', tgt: 'random', tn: "stopa Kuroze Maldrena", rw: {rep: [6, 10], gem: [1, 3]}, fail: {karma: -1, hp: -1} },
  vhalor: { gv: 'c17', tgt: 'random', tn: "místo hlídky na slavnosti", rw: {rep: [6, 9], gem: [1, 3]}, fail: {rep: 1, karma: -1} },
  buroslav: { gv: 'c26', tgt: 'c42', tn: "mistr čaroděj (Mágova věž)", rw: {rep: [7, 10], gem: [2, 3]}, fail: {hp: -2} } });
// v55: dalších 13 karet (texty doslova z cloud_raw/v9/transcriptions.md, včetně překlepů)
CL_NPC.push(
  { id: "hromotluk", name: "Dědek Hromotluk", img: 'assets/cloud/npc_hromotluk.webp', por: 'assets/cloud/npc_hromotluk_p.webp',
    quote: "„Já jsem kdysi zabil draka! ...nebo to byl tchán? Každopádně potřebuju, abys mi pomohl najít můj starý meč. Schoval jsem ho... někam. Myslím, že pod postel. Nebo do studny. Nebo jsem ho propil. Sakra.“",
    q: { A: { good: "Najdeš starý meč. Je možná zrezivělý, ale funkční.", bad: "Dědek začne vinit tebe, že mu ho bereš. Začne křičet. Probudí sousedy." }, B: { good: "Meč opravdu leží na dně. Zázrak!", bad: "Něco tě z té studny stáhne za nohu. A dědek se směje." }, C: { good: "Přizná se a dá ti mapu k pokladu jako omluvu.", bad: "Pošle tě pro další flašku. A pak ještě jednu. A ještě..." } },
    done: "Ať už meč najdeš, nebo ne, dědek na tebe bude vzpomínat jako na „toho dobrého chlápka“. Možná. Pokud si to do zítřka zase nepomění." },
  { id: "zofka", name: "Máma Žofka", img: 'assets/cloud/npc_zofka.webp', por: 'assets/cloud/npc_zofka_p.webp',
    quote: "„Všechny ty opuštěné děti potřebují domov. Já jim ho dávám. Někteří vesničané říkají, že jich mám moc. Že se ztrácejí. Ale to je jen závist. Chceš se podívat, jak krásně u mě spí?“",
    q: { A: { good: "Uvidíš, že o děti pečuje... po svém. Získáš její důvěru.", bad: "Uvěznění v jejím domě. Děti už odtud neodešly." }, B: { good: "Možná ti ukáže „místo, kde si hrají“. Nebo to, co z nich zbylo.", bad: "Urazíš ji. V noci tě přijde ukolébat – natrvalo." }, C: { good: "Odejdeš včas. Možná se zachrání další dítě.", bad: "Bude si tě pamatovat. A má dlouhou paměť." } },
    done: "Některé domovy nejsou místem, odkud se děti smějí. Někdy jsou to klece s ukolébavkami." },
  { id: "vittauren", name: "Hrabě Vít „Větroplach“ Tauren", img: 'assets/cloud/npc_vittauren.webp', por: 'assets/cloud/npc_vittauren_p.webp',
    quote: "„Kdysi jsme měli tři zámky. Teď mám jednu děravou střechu a dluhy po krk. Ale já mám plán! Stačí jen najít starou rodinnou hrobku... a to, co je v ní schované. Problém je, že tu hrobku střeží něco, co se nenechá jen tak vyrušit.“",
    q: { A: { good: "Pátrání po staré hrobce přinese odpovědi.", bad: "Místo hrobky najdeš jen prázdný sarkofág." }, B: { good: "Zkus získat to, co je v hrobce ukryto.", bad: "Při pokusu o poklad tě něco přepadne." }, C: { good: "Najdi spojence, kteří ti pomohou.", bad: "Tvůj plán se prozradí nepřátelům." } },
    done: "Velké sny někdy končí... velkým pádem." },
  { id: "amalie", name: "Sestra Amálie", img: 'assets/cloud/npc_amalie.webp', por: 'assets/cloud/npc_amalie_p.webp',
    quote: "„Přísahala jsem čistotu, chudobu a poslušnost. Jenže v noci pořád slyším hlas, který mi říká, abych to všechno posrala a vrátila se k tomu, co umím nejlíp. A já už nevím, jak dlouho ještě vydržím odolat.“",
    q: { A: { good: "Pomůžeš jí uprchnout a začít nový život daleko od kláštera.", bad: "Útěk se nepovede, stráže ji chytí a potrestají kvůli tobě i ji." }, B: { good: "Pomůžeš jí uzavřít minulost a ona najde klid v klášteře.", bad: "Pravda z minulosti ji zlomí a ztratí víru i vůli žít." }, C: { good: "Tvůj příklad ji posílí a stane se vzorem pro ostatní.", bad: "Potlačí své city příliš hluboko a jednoho dne exploduje." } },
    done: "Každé rozhodnutí zanechá stopu v její duši. Ať už si vybereš cokoliv, její budoucnost už nebude nikdy stejná." },
  { id: "bobinzeleny", name: "Bobin Zelený", img: 'assets/cloud/npc_bobinzeleny.webp', por: 'assets/cloud/npc_bobinzeleny_p.webp',
    quote: "„Moje dýně letos vyrostly tak velké, že se do nich vejde celý člověk. Problém je, že se do jedné z nich opravdu někdo vešel... a už nevylezl. Já jsem to samozřejmě nechtěl. Ale teď to musím nějak vyřešit, než to začne smrdět.“",
    q: { A: { good: "Najdeš uvnitř uvězněného člověka – je živý a vděčný.", bad: "Něco tě vystraší nebo napadne. Ztratíš vybavení nebo utrpíš zranění." }, B: { good: "Společně s Bobinem najdeš způsob, jak člověka dostat ven bez újmy.", bad: "Tvé řešení selže a situaci zhorší. Dýně se poškodí nebo praskne." }, C: { good: "Zachráníš člověka rychle, i když dýni zničíš.", bad: "Člověk zemře při vyprošťování a Bobin ztratí celou úrodu." } },
    done: "Vyřešení problému může přinést odměnu, ale i nové potíže – zvlášť pokud někdo začne klást otázky." },
  { id: "krystoftichoslapek", name: "Kryštof „Tichošlápek“", img: 'assets/cloud/npc_krystoftichoslapek.webp', por: 'assets/cloud/npc_krystoftichoslapek_p.webp',
    quote: "„Už dvacet let jsem nikoho nezabil. Sliboval jsem si, že už nikdy. Jenže teď mi někdo poslal dopis s jediným jménem... a je to jméno mého syna. Nechci znovu začínat. Ale jestli se ho někdo dotkne...“",
    q: { A: { good: "Pomůžeš Kryštofovi odhalit pravdu bez krveprolití.", bad: "Dopis tě zavede do pasti... a jeho syn už možná nežije." }, B: { good: "Zajistíš jeho synovi ochranu a Kryštof ti bude vděčný.", bad: "Tvůj zásah přitáhne nepřátele – a tebe podezírají z únosu." }, C: { good: "Pomůžeš mu najít vnitřní klid a ochránit syna jinak.", bad: "Odmítne tvou radu a vydá se cestou násilí – s tebou, nebo bez tebe." } },
    done: "Někdy je nejtěžší bitva ta, kterou svádíme sami se sebou. A někdy je ticho to nejnebezpečnější, co slyšíme." },
  { id: "lilithzmlhy", name: "Lilith z Mlhy", img: 'assets/cloud/npc_lilithzmlhy.webp', por: 'assets/cloud/npc_lilithzmlhy_p.webp',
    quote: "„Každou noc se vracím na stejné místo, kde mě zabili. Ne proto, že bych chtěla pomstu... Ale protože pořád čekám, až se ten zkurvenec vrátí, abych mu mohla říct, že mu odpouštím. Jenže on se nevrací. A já už jsem unavená.“",
    q: { A: { good: "Pomůžeš jí vypátrat vraha a přinést ho zpět.", bad: "Vraha zabiješ dřív, než stihne mluvit. Lilith zůstane uvězněná mezi světy." }, B: { good: "Najdeš způsob, jak mu předat Lilithin vzkaz. Možná ho to přiměje vrátit se.", bad: "Vzkaz upravíš nebo zfalšuješ. Naděje Lilith pohasne." }, C: { good: "Pomůžeš jí nalézt klid a osvobodit její duši.", bad: "Využiješ jejího utrpení pro vlastní prospěch. Její bolest tě bude pronásledovat." } },
    done: "Staneš se svědkem jejího příběhu a rozhodneš, zda její duše konečně najde klid... nebo zůstane navždy v Mlze." },
  { id: "brumbalsiskovy", name: "Brumbál Šiškový", img: 'assets/cloud/npc_brumbalsiskovy.webp', por: 'assets/cloud/npc_brumbalsiskovy_p.webp',
    quote: "„Já už padesát let piju jen trpasličí medovinu. Jenže teď mi někdo do sudu nalil vodu. Vodu! To je urážka, která se neoplácí jinak než krví... nebo aspoň pořádnou ostudou. Škyt!“",
    q: { A: { good: "Odhalíš viníka a přinutíš ho k veřejnému ponížení.", bad: "Přeháníš to s trestem a spustíš mezi trpaslíky krevní mstu." }, B: { good: "Najdeš důkazy, že to byla jen nešťastná náhoda, a Brumbál si to rozmyslí.", bad: "Důkazy zmanipuluješ a obviníš nevinného." }, C: { good: "Přineseš tu nejlepší trpasličí medovinu široko daleko.", bad: "Přineseš něco levného a budeš doufat, že si toho nevšimne." } },
    done: "Brumbál dopije poslední doušek, hlasitě odříhne a pokud je spokojený, odmění tě... nebo alespoň nabídne další medovinu. Škyt!" },
  { id: "stepankakukacka", name: "Štěpánka „Kukačka“", img: 'assets/cloud/npc_stepankakukacka.webp', por: 'assets/cloud/npc_stepankakukacka_p.webp',
    quote: "„Už třetí dítě mi letos umřelo hned po porodu. Všichni říkají, že jsem prokletá. Ale já vím, že to není pravda... aspoň doufám. Pomůžeš mi zjistit, co se tu ve vsi doopravdy děje, než mě upálí?“",
    q: { A: { good: "Odhalíš skutečnou příčinu a zachráníš další děti.", bad: "Vesničané tě obviní ze špionáže a nepřátelsky se k tobě obrátí." }, B: { good: "Najdeš způsob, jak kletbu (nebo jed) zlomit.", bad: "Něco pokazíš a přivodíš další neštěstí." }, C: { good: "Zachráníš ji před davem a získáš věrného spojence.", bad: "Uprchlíci jsou dopadeni a potrestáni mnohem hůř." } },
    done: "Odhalte pravdu a zachraň životy – ať už v této vesnici, nebo jinde. Pravda může léčit... nebo ničit." },
  { id: "faunpampeliska", name: "Faun Pampeliška", img: 'assets/cloud/npc_faunpampeliska.webp', por: 'assets/cloud/npc_faunpampeliska_p.webp',
    quote: "„Ááá, konečně někdo živý! Já jsem Faun Pampeliška a zrovna teď je ta nejlepší sezóna! Potřebuju výtažek z Velmi Vzácné Měsíční Pampelišky, která roste jen na jednom místě... Jenže je v tom háček. Ta květina totiž roste přímo uprostřed území, které si nárokují agresivní lesní víly. A ony nesnášejí, když jim někdo sahá na jejich květiny. Hlavně satyry. Pomůžeš mi ten výtažek získat? Odměním tě! ...asi.“",
    q: { A: { good: "Proplížit se k pampelišce a získat výtažek bez boje.", bad: "Odcizit květinu před očima víl a riskovat jejich hněv." }, B: { good: "Přesvědčit víly, že výtažek potřebuje pro léčivý účel.", bad: "Oklamat víly a utéct s květinou." }, C: { good: "Postavit se vílám a získat květinu silou.", bad: "Zničit jejich zahradu a vzít si, co chceš." } },
    done: "Získej výtažek z Měsíční Pampelišky a přines ho Faunovi Pampeliškovi." },
  { id: "kosteidolnimlhy", name: "Kostěj z Dolní Mlhy", img: 'assets/cloud/npc_kosteidolnimlhy.webp', por: 'assets/cloud/npc_kosteidolnimlhy_p.webp',
    quote: "„Lidi tady nahoře rádi zapomínají, co se děje dole pod mraky. Já nezapomněl. Potřebuju, abys někomu doručil malý balíček. Neotvírej ho. A hlavně se neptej, proč z něj jde takový chlad.“",
    q: { A: { good: "Příjemce ti dá štědrou odměnu a tajnou informaci.", bad: "Pokud balíček otevřeš, prokletí se přenese na tebe." }, B: { good: "Kostěj ti odhalí část minulosti a získáš jeho důvěru.", bad: "Kostěj zmizí v mlze a už tě nikdy nebude hledat." }, C: { good: "Získáš mocný, ale nebezpečný předmět.", bad: "Prokletí balíčku tě bude pomalu pohlcovat." } },
    done: "Ať už se rozhodneš jakkoliv, Kostěj si tvou pomoc zapamatuje. V mlze všechno zůstává – a nic nezmizí navždy." },
  { id: "lirasedekridlo", name: "Lira Šedé Křídlo", img: 'assets/cloud/npc_lirasedekridlo.webp', por: 'assets/cloud/npc_lirasedekridlo_p.webp',
    quote: "„Můj syn letěl jako posel před třemi týdny. Měl dorazit s dopisem od otce. Dopis nedorazil. On taky ne. Všichni říkají, že ho sežrali větrní draci... ale já pořád slyším jeho hlas v oblacích. Najdeš mi aspoň něco, co po něm zbylo?“",
    q: { A: { good: "Najdeš stopu nebo vzpomínku, která přinese útěchu.", bad: "Větrní draci si tě všimnou a budou tě pronásledovat." }, B: { good: "Získáš informace o poslední známé trase jeho letu.", bad: "Kolegia tě podezřívají a získáš špatnou pověst." }, C: { good: "Uslyšíš něco, co tě dovede blíž k pravdě.", bad: "Hlas tě může svést na nebezpečnou cestu." } },
    done: "Lira ti bude navždy vděčná za tvou citlivost a odhodlání. Možná nenajdeš odpověď, ale najdeš něco cennějšího – naději v oblacích." },
  { id: "skubanekvrtkoun", name: "Škubánek Vrtkoun", img: 'assets/cloud/npc_skubanekvrtkoun.webp', por: 'assets/cloud/npc_skubanekvrtkoun_p.webp',
    quote: "„Hele, já ti řeknu narovinu... já jsem měl hlídat zásilku praskajících sýrových koulí pro slavnost. Jenže jsem je ochutnal. Všechny. Teď mi hrozí, že mě hodí z vzducholodí dolů. Pomůžeš mi sehnat alespoň nějaké náhradní, než to praskne (doslova)?“",
    q: { A: { good: "Najdeš nebo vyrobíš náhradní sýrové koule.", bad: "Přineseš něco podezřelého – výbuch může být ještě větší." }, B: { good: "Dozorce uvěří tvoji lesti a nechá to být.", bad: "Dozorce tě prokoukne – Škubánka potrestá hned." }, C: { good: "Dostaneš gobliní vděk a možná užitečné kontakty.", bad: "Útěk selže a oba skončíte v problémech." } },
    done: "Škubánek ti bude dlužit do konce života (nebo alespoň do dalšího výbuchu). Nikdy nevíš – goblin s dluhopisem dokáže velké věci." });
Object.assign(CL_QMETA, {
  hromotluk: { gv: 'c18', tgt: 'random', tn: "místo, kde dědek schoval meč", rw: {rep: [5, 7], gem: [1, 2]}, fail: {hp: -1} },
  zofka: { gv: 'c12', tgt: 'random', tn: "dům Mámy Žofky", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -2} },
  vittauren: { gv: 'c06', tgt: 'c26', tn: "rodinná hrobka (Krypta)", rw: {rep: [6, 9], gem: [2, 3]}, fail: {hp: -2} },
  amalie: { gv: 'c04', tgt: 'random', tn: "místo rozhodnutí Sestry Amálie", rw: {rep: [5, 8], gem: [1, 2]}, fail: {karma: -1, hp: -1} },
  bobinzeleny: { gv: 'c21', tgt: 'random', tn: "dýňové pole Bobina Zeleného", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  krystoftichoslapek: { gv: 'c33', tgt: 'random', tn: "stopa pisatele dopisu", rw: {rep: [6, 9], gem: [1, 3]}, fail: {hp: -2} },
  lilithzmlhy: { gv: 'c32', tgt: 'random', tn: "místo, kde Lilith zabili", rw: {rep: [6, 9], gem: [1, 3]}, fail: {karma: -1, hp: -1} },
  brumbalsiskovy: { gv: 'c38', tgt: 'random', tn: "viník zředěné medoviny", rw: {rep: [5, 7], gem: [2, 3]}, fail: {rep: 1, hp: -1} },
  stepankakukacka: { gv: 'c31', tgt: 'random', tn: "vesnice Štěpánky Kukačky", rw: {rep: [6, 9], gem: [1, 2]}, fail: {hp: -2} },
  faunpampeliska: { gv: 'c40', tgt: 'c14', tn: "Měsíční zahrady (Velmi Vzácná Měsíční Pampeliška)", rw: {rep: [6, 9], gem: [1, 3]}, fail: {hp: -1} },
  kosteidolnimlhy: { gv: 'c35', tgt: 'c28', tn: "příjemce balíčku (Pošta)", rw: {rep: [6, 9], gem: [2, 3]}, fail: {hp: -2} },
  lirasedekridlo: { gv: 'c02', tgt: 'random', tn: "stopy v oblacích", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  skubanekvrtkoun: { gv: 'c17', tgt: 'random', tn: "náhradní praskající sýrové koule", rw: {rep: [5, 8], gem: [1, 3]}, fail: {hp: -2} } });
// v56: dalších 29 karet (texty doslova z cloud_raw/v10/transcriptions.md, včetně překlepů)
CL_NPC.push(
  { id: "panibozenahromosvod", name: "Paní Božena „Hromosvod“", img: 'assets/cloud/npc_panibozenahromosvod.webp', por: 'assets/cloud/npc_panibozenahromosvod_p.webp',
    quote: "„Od tý doby, co mě trefil blesk, tak pokaždý, když se vzruším, tak z prstů střílím jiskry. Minule jsem chtěla jen pohladit kocoura a opekla jsem ho na křupavo. Teď se bojím i prdět, protože naposledy mi to bouchlo tak, že jsem si spálila řity. Potřebuju někoho, kdo mi s tím pomůže... ideálně nehořlavýho.“",
    q: { A: { good: "Získáš speciální lektvar, který jí pomůže ovládat její výboje.", bad: "Nabídneš jí nesmysl. Výboje se zhorší a popálí tě." }, B: { good: "Najdeš prastarý uzemňovací talisman. Božena získá klid.", bad: "Použiješ obyčejný drát. Šlápne na něj a bouchne to ještě víc." }, C: { good: "Přežiješ test a získáš její důvěru (a možná víc).", bad: "Nejspíše shoříš. A ona bude mít zase výčitky." } },
    done: "Božena ti bude navždy vděčná (a bude se snažit tě občas nepopálit). Možná ti svěří i něco… intimního." },
  { id: "vencakulicka", name: "Venca „Kulička“", img: 'assets/cloud/npc_vencakulicka.webp', por: 'assets/cloud/npc_vencakulicka_p.webp',
    quote: "„Hele, já ti to řeknu na rovinu. Už tři dny seru jak hodiny. A pokaždý, když se posadím na záchod, tak mi z prdele vylítne zlatá mince. Nejdřív jsem byl nadšenej, teď už mám hemoroidy jak kravský vemeno a pořád mě bolí zadek. Pomůžeš mi zjistit, co to kurva je, než umřu na vykrvácení z prdele?“",
    q: { A: { good: "Odhalíš, že ho někdo proklel z závisti. Najdeš způsob, jak kletbu zlomit.", bad: "Využiješ kletby a přesvědčíš Vencu, aby ti nosil „měsíční daň“ v mincích." }, B: { good: "Přineseš mu vzácný lektvar nebo léčivou bylinu. Je mu lépe a přestane trpět.", bad: "Dáš mu něco, co průjem ještě zhorší. Výsledky budou… výživné." }, C: { good: "Pomůžeš mu prodat mince a vydělat slušný balík. Může začít nový život… třeba mimo město.", bad: "Všechny mince mu ukradneš a necháš ho v bolestech. A možná mu ještě přitížíš." } },
    done: "Ať už kletbu zlomíš, využiješ nebo se na ni jen přiživíš, Venca si tě bude pamatovat. Buď jako spasitel… nebo jako největší kunda v jeho životě." },
  { id: "alenavodni", name: "Alena „Vodní“", img: 'assets/cloud/npc_alenavodni.webp', por: 'assets/cloud/npc_alenavodni_p.webp',
    quote: "„Když se hodně rozčílím nebo… no, když se něco stane, tak se skoro celá proměním ve vodu. Už jsem takhle zničila dvě postele a jednoho nešťastného trpaslíka, kterej zrovna stál vedle. Potřebuju najít způsob, jak to ovládat, než se jednou rozplynu úplně.“",
    q: { A: { good: "Najdeš moudrou vodní bytost nebo životní kouzelnici, která jí naučí ovládat své emoce a sílu.", bad: "Mentorka zneužije její city a promění ji v nástroj pro vyvolání ničivých povodní." }, B: { good: "Přineseš jí vzácné přísady na lektvar, který jí pomůže udržet kontrolu nad vodní proměnou.", bad: "Lektvar má vedlejší účinky – po každé emoci se změní v kaluž na delší dobu." }, C: { good: "Získáš kouzelné zrcadlo odrážející její vnitřní klid. Pomůže jí přijmout sama sebe.", bad: "Zrcadlo odhalí její největší strachy – a ona se v nich může utopit." } },
    done: "Alena ti bude věčná a může se stát tvou spojenkyní. Možná tě naučí i pár vodních triků… pokud jí nezase něco nerozčílíš." },
  { id: "frantasprekvapenim", name: "Franta s překvapením", img: 'assets/cloud/npc_frantasprekvapenim.webp', por: 'assets/cloud/npc_frantasprekvapenim_p.webp',
    quote: "„Ráno jsem se probral a na čele jsem měl… něco navíc. Vypadá to jako třetí… no, radši to nebudu pojmenovávat. Teď na mě všichni zírají a děti utíkají. Sežeň mi někoho, kdo ví, jak se takový věci odstraňují, než si na mě začnou ukazovat prstem i dospělí.“",
    q: { A: { good: "Najdeš schopného chirurga nebo mága, který Frantovi bezpečně odstraní tu věc.", bad: "Léčitel je podvodník. Frantovi věc uřízne, ale narostou mu hned tři menší." }, B: { good: "Najdeš vzácnou bylinu nebo tinkturu, která věc rozpustí a nezanéchá jizvu.", bad: "Bylina tu věc rozpálí a Frantovi exploduje nos. Teď má problém i s dýcháním." }, C: { good: "Seženeš amulet, který tu věc stáhne a dá Frantovi ochranu před pohledy ostatních.", bad: "Amulet tu věc zdvojnásobí… a navíc začne mluvit. A má protivný hlas." } },
    done: "Ať už se věc odstraní jakkoli, Franta ti bude do konce života vděčný. A už na tebe ukazovat nebude… možná." },
  { id: "dedaslapka", name: "Děda Šlapka", img: 'assets/cloud/npc_dedaslapka.webp', por: 'assets/cloud/npc_dedaslapka_p.webp',
    quote: "„Ať jdu kam jdu, vždycky si šlápnu do něčeho nepříjemnýho. I když je cesta úplně čistá. Včera jsem byl v kostele a i tam to přišlo. Buď jsem prokletej, nebo se mi děje něco hodně divnýho. Pomoz mi na to přijít.“",
    q: { A: { good: "Zjistí, co má děda Šlapka za smůlu.", bad: "Ponech ho v jeho neštěstí." }, B: { good: "Najdi způsob, jak mu smůlu odčarovat.", bad: "Přesvědč ho, že je to jeho vina." }, C: { good: "Zjisti, proč se mu to děje.", bad: "Řekni mu, ať se s tím smíří." } },
    done: "Děda Šlapka stále hledá viníka své smůly… a možná ho najdeš i ty." },
  { id: "ruzenkakysela", name: "Růženka „Kyselá“", img: 'assets/cloud/npc_ruzenkakysela.webp', por: 'assets/cloud/npc_ruzenkakysela_p.webp',
    quote: "„Když někoho políbím na tvář, tak mu zůstane červená skvrna. Když se napiju z hrnku, tak se hrnek začne rozpouštět. Už se bojím i zívnout. Sežeň mi někoho, kdo ví, jak se takový věci léčí, než si rozpustím vlastní zuby.“",
    q: { A: { good: "Najdi alchymistu, který ví, jak léčit její potíže.", bad: "Přesvědč ji, že je to jen dočasné a ať se s tím smíří." }, B: { good: "Přines jí pomoc od milé osoby.", bad: "Využij její „speciální schopnosti“ pro vlastní prospěch." }, C: { good: "Najdi starou knihu o jedovatých rtech.", bad: "Řekni jí, že je to její osud." } },
    done: "Růženka se alespoň na chvíli uklidní… nebo ne." },
  { id: "panivenusezkanalu", name: "Paní Venuše z Kanálu", img: 'assets/cloud/npc_panivenusezkanalu.webp', por: 'assets/cloud/npc_panivenusezkanalu_p.webp',
    quote: "„Kdysi jsem byla uctívaná bohyně krásy. Teď bydlím v starým kanálu a lidi si ze mě dělají legraci. Pořád si myslí, že jim můžu splnit nějaký přání, ale jediný, co umím, je stěžovat si. Buď mi pomoz dostat se zpátky nahoru, nebo mi aspoň sežeň nějaký důstojnější bydlení než tuhle stoku.“",
    q: { A: { good: "Pomoz jí dostat se zpět do chrámu krásy.", bad: "Nech ji v kanále, ať si tam zvykne." }, B: { good: "Najdi jí důstojnější bydlení.", bad: "Nabídni jí jen další kanál." }, C: { good: "Ukaž jí, že krásu má i v duši.", bad: "Připomeň jí, že jen krása nestačí." } },
    done: "Paní Venuše se nevzdává – a vy také ne!" },
  { id: "hubertsiskovy", name: "Hubert Šiškový", img: 'assets/cloud/npc_hubertsiskovy.webp', por: 'assets/cloud/npc_hubertsiskovy_p.webp',
    quote: "„Já sbírám šišky. Ne ledajaký. Jen ty, který při pádu vydají přesně tón cis. Už jich mám 347 a pořád mi jedna chybí do dokonalý melodii. Pomoz mi ji najít, než zešílím a začnu házet šiškama po lidech.“",
    q: { A: { good: "Najdi šišku, která vydává tón cis.", bad: "Neznáš tón cis a vydáš falešný tón." }, B: { good: "Pomoz Hubertovi najít poslední šišku.", bad: "Ukradni mu ji pro sebe." }, C: { good: "Nauč Huberta, že i jiné tóny jsou krásné.", bad: "Přesvědč ho, že cis je přece přeceňovaný." } },
    done: "Hubert najde svou šišku… nebo se prostě zblázní." },
  { id: "slecnabrcalova", name: "Slečna Brčálová", img: 'assets/cloud/npc_slecnabrcalova.webp', por: 'assets/cloud/npc_slecnabrcalova_p.webp',
    quote: "„Mám problém. Když se leknu, tak mi jazyk vystřelí sám od sebe a přilepí se na první věc, kterou potká.“ Minule to byl starostův obličej. Teď se mi všichni vyhýbají. Zjisti, jak tohle ovládat, než někomu znovu přilepím jazyk na čelo.“",
    q: { A: { good: "Nauč ji nějakou písničku proti leknutí.", bad: "Zasměj se jí a napodob její jazyk." }, B: { good: "Poraď jí, jak si jazyk zkrotit.", bad: "Učiň z ní terč pro zlomyslnou legraci." }, C: { good: "Najdi jí ochranný amulet.", bad: "Dej jí lektvar, který jazyk ještě víc roztáhne." } },
    done: "Slečna Brčálová se konečně naučí, jak na to!" },
  { id: "panhromadka", name: "Pan Hromádka", img: 'assets/cloud/npc_panhromadka.webp', por: 'assets/cloud/npc_panhromadka_p.webp',
    quote: "„Lidi si myslí, že jsem socha. Tak si na mě odkládají pláště, sáčky a jednou i dítě! Já se ale hýbu. Pomalu, ale hýbu. Pomoz mi najít způsob, jak jim to vysvětlit, aniž bych někoho omylem zavalil.“",
    q: { A: { good: "Najdi někoho, kdo vyrobí ceduli jasným nápisem.", bad: "Znič ceduli konkurence." }, B: { good: "Přesvědč lidi, aby si věci neodkládali na golemy.", bad: "Uspořádej „Den hromádek“." }, C: { good: "Nauč ho kouzlo neviditelnosti.", bad: "Proměň se v další hromádku." } },
    done: "Pan Hromádka si konečně vyslouží respekt… nebo alespoň klid." },
  { id: "kvidopirkovy", name: "Kvído Pírkový", img: 'assets/cloud/npc_kvidopirkovy.webp', por: 'assets/cloud/npc_kvidopirkovy_p.webp',
    quote: "„Každé jaro mi vypadává peří. Jenže mně vypadává i v zimě, na podzim a občas i když jen kýchnu. Už po mně lidi zametají. Sežeň mi něco na pelichání, než zůstanu úplně nahatý a bude ze mě jen ošklivý kuře.“",
    q: { A: { good: "Najdi lék na pelichání.", bad: "Místo léku mu přines něco, co peří jen zhorší." }, B: { good: "Pomoz mu najít ztracené pero.", bad: "Ukradni mu pár per na jeho hnízdo." }, C: { good: "Najdi mu něco, co ho udrží v teple.", bad: "Roztrhej mu šál, ať je mu zima." } },
    done: "Kvído Pírkový se konečně cítí zase opeřený… alespoň trochu." },
  { id: "babickazasuvka", name: "Babička Zásuvka", img: 'assets/cloud/npc_babickazasuvka.webp', por: 'assets/cloud/npc_babickazasuvka_p.webp',
    quote: "„Už dvě stě let hledám svoje brýle. Vím, že jsem je někam dala. Možná do konvice. Možná do krbu. Možná do jinýho století. Pomoz mi je najít, než začnu podezírat i tebe, že sis je schoval.“",
    q: { A: { good: "Najdi babiččiny brýle.", bad: "Nech je najít někdo jiný." }, B: { good: "Přiznej, že jsi je našel.", bad: "Zkus ji přesvědčit, že je to tvá chyba." }, C: { good: "Pomoz jí projít starý majetek.", bad: "Rozptyl ji zbytečným hledáním." } },
    done: "Babička Zásuvka si zaslouží klid… aspoň na chvíli." },
  { id: "tondabubinek", name: "Tonda Bubínek", img: 'assets/cloud/npc_tondabubinek.webp', por: 'assets/cloud/npc_tondabubinek_p.webp',
    quote: "„Já mám v hlavě pořád nějakou hudbu. Bohužel je to vždycky jiná hudba, než kterou hrajou ostatní. Když se pokusím zatancovat, tak shodím stůl, tři židle a jednoho trpaslíka. Nauč mě aspoň základní krok, než mě zase vyhodí z hospody.“",
    q: { A: { good: "Nauč ho aspoň jeden rytmický krok.", bad: "Způsob mu ještě větší chaos na parketu." }, B: { good: "Přines mu nějaký hudební nástroj.", bad: "Pošli ho zpátky do hospody." }, C: { good: "Nauč ho alespoň základní takt.", bad: "Přesvědč ho, že ticho je nejlepší hudba." } },
    done: "Tonda Bubínek konečně tančí… aspoň trochu." },
  { id: "panikropenata", name: "Paní Kropenatá", img: 'assets/cloud/npc_panikropenata.webp', por: 'assets/cloud/npc_panikropenata_p.webp',
    quote: "„Když se stresuju, snesu vejce. Ne obyčejný. Obří. A hlasitě. Minule to bylo uprostřed bohoslužby. Pomoz mi najít způsob, jak to kontrolovat, než z kostela udělám kurník.“",
    q: { A: { good: "Najdi bylinky proti stresu.", bad: "Sněs vejce, než se rozbije o oltář." }, B: { good: "Nauč ji, jak mít slepice pod kontrolou.", bad: "Pomoz jí snést vejce v kostele." }, C: { good: "Najdi jí dietu, která zklidní její nervy.", bad: "Přesvědč ji, že vejce jsou zdravá, i když jsou obří." } },
    done: "Paní Kropenatá už nebude dělat z kostela kurník… alespoň ne dnes." },
  { id: "ladasvicka", name: "Láďa Svíčka", img: 'assets/cloud/npc_ladasvicka.webp', por: 'assets/cloud/npc_ladasvicka_p.webp',
    quote: "„Můj plamínek zhasíná, když jsem smutný, a naopak šlehá, když jsem naštvaný. Minule jsem málem zapálil záclony, jen protože mi došel čaj. Pomoz mi najít způsob, jak to stabilizovat, než spálím vlastní postel.“",
    q: { A: { good: "Najdi mu kouzelný amulet.", bad: "Přesvědč ho, ať se méně rozčiluje." }, B: { good: "Nauč ho, jak správně hasit.", bad: "Pošli ho hasit oheň do hospody." }, C: { good: "Najdi mu lepší čaj.", bad: "Přesvědč ho, že čaj není všechno." } },
    done: "Láďa Svíčka se naučí udržet svůj plamínek v rovnováze… alespoň na chvíli." },
  { id: "gertakamena", name: "Gerta Kamená", img: 'assets/cloud/npc_gertakamena.webp', por: 'assets/cloud/npc_gertakamena_p.webp',
    quote: "„Hadi na hlavě jsou hrozně hluční. Pořád se hádají mezi sebou a někdy křičí i v noci. A když se někdo lekne, tak omylem někoho zkamením. Už mám doma tři sochy bývalých nápadníků. Pomoz mi najít způsob, jak je aspoň ztišit.“",
    q: { A: { good: "Najdi magický amulet, který utiší hady.", bad: "Přesvědč ji, že je to jen další kousek šperků." }, B: { good: "Poraď jí, jak se s hady dohodnout.", bad: "Řekni jí, ať je vyhodí. (Ať si to raději vyřeší sama.)" }, C: { good: "Najdi místo, kde budou hadi v klidu.", bad: "Navrhni jí, aby se odstěhovala do jeskyně." } },
    done: "Gerta si konečně může užít klid… alespoň na chvíli." },
  { id: "slavomirvetroplach", name: "Slavomír Větroplach", img: 'assets/cloud/npc_slavomirvetroplach.webp', por: 'assets/cloud/npc_slavomirvetroplach_p.webp',
    quote: "„Mám problém s hustotou. Někdy jsem příliš pevný a někdy procházím skrz židle, postele a jednou i skrz starostu. Teď se bojím sednout si, protože nevím, jestli propadnu. Zjisti, jak tohle ovládat, než propadnu skrz zem až někam, odkud se nestoupá “",
    q: { A: { good: "Nauč ho, jak se správně zhmotnit.", bad: "Pošli ho skrz zeď, ať si to vyzkouší." }, B: { good: "Dej mu něco, co ho zpevní.", bad: "Pošli ho do mraku, ať se rozplyne." }, C: { good: "Nauč ho, jak udržet stabilní formu.", bad: "Zafoukni ho větrem, ať se rozptýlí." } },
    done: "Slavomír konečně našel rovnováhu… alespoň na chvíli." },
  { id: "bourislavtezkopadny", name: "Bouřislav Těžkopádný", img: 'assets/cloud/npc_bourislavtezkopadny.webp', por: 'assets/cloud/npc_bourislavtezkopadny_p.webp',
    quote: "„Já jsem měl být velký válečník. Místo toho mi ujel vozík se senem a teď ho honím už třetí den. Problém je, že čím víc běhám, tím víc se potím a tím víc na mě lezou mouchy. Pomoz mi ten vozík najít, než se z toho zblázním.“",
    q: { A: { good: "Najdi vozík se senem.", bad: "Vozík najdeš… ale plný vos." }, B: { good: "Přines mu něco na zchlazení.", bad: "Přines mu sůl – ať víc pije slanou vodu." }, C: { good: "Najdi způsob, jak se mouchám ubránit.", bad: "Přidej jim na to, ať se mu líhnou ještě víc." } },
    done: "Bouřislav konečně našel svůj vozík… a trochu i klid." },
  { id: "supinaostra", name: "Šupina Ostrá", img: 'assets/cloud/npc_supinaostra.webp', por: 'assets/cloud/npc_supinaostra_p.webp',
    quote: "„Já jsem válečník z pouště. Jenže tady v tom vlhkým podnebí mi pořád teče z nosu. A když kýchnu, tak mi vystřelí jedovatý sliny. Už jsem takhle omylem oplivl tři obchodníky. Sežeň mi něco na rýmu, než někoho opravdu otrávím.“",
    q: { A: { good: "Najdi minějaký kouzelný kapesník.", bad: "Pošli ho do prachu, ať si to zapamatuje." }, B: { good: "Najdi mi bylinky na rýmu.", bad: "Přesvědč ho, ať se sám vyléčí." }, C: { good: "Najdi mi něco na horký čaj.", bad: "Udělej mi z něj ledový nápoj." } },
    done: "Šupina Ostrá se konečně zbaví rýmy… alespoň doufá." },
  { id: "grumlamatkastada", name: "Grumla Matka Stáda", img: 'assets/cloud/npc_grumlamatkastada.webp', por: 'assets/cloud/npc_grumlamatkastada_p.webp',
    quote: "„Moje děti se zase zatoulaly. Všech dvanáct. Posledně jsem jednu našla, jak se snaží dojít krávu v cizím chlívě. Pomoz mi je najít, než zase někomu sežerou úrodu nebo omylem zbourají stodolu.“",
    q: { A: { good: "Najdi všech dvanáct telat.", bad: "Přesvědč je, ať se vrátí domů." }, B: { good: "Najdi, kdo jim dal zlou radu.", bad: "Zastav jejich neplechu." }, C: { good: "Najdi viníka krádeže.", bad: "Nech je, ať to někdo uklidí za tebe." } },
    done: "Grumla Matka Stáda si oddychne… alespoň na chvíli." },
  { id: "sycakrychly", name: "Syčák Rychlý", img: 'assets/cloud/npc_sycakrychly.webp', por: 'assets/cloud/npc_sycakrychly_p.webp',
    quote: "„Já jsem nejrychlejší šermíř v okolí. Bohužel mi při rychlých otočkách naskakuje mořská nemoc. Minule jsem při souboji zvracel přímo na soupeře a on se tak vyděsil, že utekl. Teď\" mám pověst neporazitelného… ale jen díky žaludku. Pomoz mi s tím, než mě někdo prokoukne.“",
    q: { A: { good: "Najdi lék na žaludek.", bad: "Zvracej i nadále, ale už do sebe." }, B: { good: "Nauč mě tančit bez závrati.", bad: "Roztoč se, až se mi zatočí hlava." }, C: { good: "Najdi mi způsob, jak se uklidnit.", bad: "Přesvědč mě, že závratě jsou výhoda." } },
    done: "Syčák Rychlý se konečně cítí stabilně… alespoň na chvíli." },
  { id: "hromotlukpomaly", name: "Hromotluk Pomalý", img: 'assets/cloud/npc_hromotlukpomaly.webp', por: 'assets/cloud/npc_hromotlukpomaly_p.webp',
    quote: "„Lidi si myslí, že jsem hrozivý. Ve skutečnosti usínámskoro při chůzi. Už jsem takhle usnul opřený o strom a probudil se až druhý den .s ptačím hnízdem na hlavě.. Pomoz mi najít způsob, jak zůstat vzhůru, než usnu uprostřed důležitý řeči. “",
    q: { A: { good: "Najdi mu silnou kávu.", bad: "Pošli ho do hospody pro pivo." }, B: { good: "Najdi mu magický amulet.", bad: "Nech ho počkat na další úsvit." }, C: { good: "Přesvědč ho, ať cvičí tělo i mysl.", bad: "Nech ho usnout v nevhodné chvíli." } },
    done: "Hromotluk Pomalý zůstane vzhůru… alespoň na chvíli." },
  { id: "jedovatazuzana", name: "Jedovatá Zuzana", img: 'assets/cloud/npc_jedovatazuzana.webp', por: 'assets/cloud/npc_jedovatazuzana_p.webp',
    quote: "„Já léčím jedem. Zní to divně, ale funguje to. Jenže když se zasním, tak místo kapek jedu omylem dám celou dávku. Už jsem takhle pacienta poslala do delšího spánku, než jsem chtěla. Pomoz mi najít způsob, jak se líp soustředit.“",
    q: { A: { good: "Najdi klid v mysli.", bad: "Ztrapníš se před pacienty." }, B: { good: "Najdi protijed.", bad: "Připravíš více jedu, než je třeba." }, C: { good: "Najdi bylinkový čaj.", bad: "Uvaříš si místo čaje lektvar omámení." } },
    done: "Jedovatá Zuzana se konečně naučí pít čaj… místo jedu." },
  { id: "kopytovetrne", name: "Kopyto Větrné", img: 'assets/cloud/npc_kopytovetrne.webp', por: 'assets/cloud/npc_kopytovetrne_p.webp',
    quote: "„Duchy volám pomocí peří na rozích. Jenže peří mi pořád ulétává. Minule jsem při rituálu přišel o půlku ozdob a duchové se mi vysmáli. Sežeň mi nějaký pořádný lepidlo nebo nové peří, než ztratím veškerou autoritu.“",
    q: { A: { good: "Najdi kvalitní lepidlo.", bad: "Peří už nikdy nebude držet." }, B: { good: "Najdi barevné peří duchů.", bad: "Peří bude padat ještě víc." }, C: { good: "Najdi nové ozdoby na rohy.", bad: "Duchové se budou smát ještě hlasitěji." } },
    done: "Kopyto Větrné se může konečně chlubit pořádnou výzdobou… a duchové se mezitím raději drží dál." },
  { id: "hadistin", name: "Hadí Stín", img: 'assets/cloud/npc_hadistin.webp', por: 'assets/cloud/npc_hadistin_p.webp',
    quote: "„Už pět let jsem nikoho nepřepadl. Snažím se žít normálně. Jenže pořád mám pocit, že mě někdo pozoruje… a pak zjistím, že je to moje vlastní kápě ve větru. Pomoz mi přestat bejt tak paranoidní, než zase začnu skákat po vlastním stínu.“",
    q: { A: { good: "Najdi si klid v hlavě.", bad: "Začni podezírat každého." }, B: { good: "Přiznej si, že to byl jen vítr.", bad: "Uteč před vlastním stínem." }, C: { good: "Najdi důvod, proč se nebát.", bad: "Přestaň věřit i vlastní kápi." } },
    done: "Hadí Stín se konečně přestane bát… aspoň na chvíli." },
  { id: "fidaprachovy", name: "Fíďa Prachový", img: 'assets/cloud/npc_fidaprachovy.webp', por: 'assets/cloud/npc_fidaprachovy_p.webp',
    quote: "„Já se pomalu rozpadám. Ne bolestivě, spíš… prašně. Kam přijdu, tam zůstane šedá stopa. Už mě majitelé hospod vykazují, protože po mně musí pořád zametat. Pomoz mi najít způsob, jak se míň drolit.“",
    q: { A: { good: "Najdi mi kouzlo, které mě ochrání.", bad: "Nech mě v prachu, je to můj osud." }, B: { good: "Najdi mi pevnější plášť.", bad: "Nech mě být, ať se klidně drolím." }, C: { good: "Najdi mi písek z pouště.", bad: "Nech mě v prachu, aspoň je to zdarma." } },
    done: "Fíďa Prachový se konečně cítí pevnější… alespoň na chvíli." },
  { id: "ladazvonkova", name: "Lada Zvonková", img: 'assets/cloud/npc_ladazvonkova.webp', por: 'assets/cloud/npc_ladazvonkova_p.webp',
    quote: "„Když mluvím, tak misto slov vycházejí zvuky. Někdy to je hezký zvonění, jindy to zní jako rozbitá harmonička. Minule jsem chtěla někomu říct ‚dobrý den‘ a misto toho jsem zahoukala jako parník. Nauč mě aspoň základní pozdrav, než mě někdo opravdu nepochopí.“",
    q: { A: { good: "Nauč Ladu říct „dobrý den“.", bad: "Nech ji zahoukat jako parník." }, B: { good: "Přines jí hudební nástroj.", bad: "Nech ji hrát rozbitou harmoniku." }, C: { good: "Nauč ji být chvíli v tichu.", bad: "Pošli ji do hlučného davu." } },
    done: "Lada Zvonková se naučí základní pozdrav a její zvuky konečně dávají smysl." },
  { id: "brckodlouhy", name: "Brčko Dlouhý", img: 'assets/cloud/npc_brckodlouhy.webp', por: 'assets/cloud/npc_brckodlouhy_p.webp',
    quote: "„Já se umím natáhnout. To je praktický, dokud se zase nezamotám do vlastních nohou. Už jsem se takhle zapletl do zábradlí, do závěsu a jednou i do vlastního kabátu. Pomoz mi najít způsob, jak se zase smrsknout, když to potřebuji.“",
    q: { A: { good: "Najdi způsob, jak se natáhnout ještě víc.", bad: "Nech se zase zamotat." }, B: { good: "Najdi způsob, jak se zmenšit.", bad: "Zůstaň zase natažený." }, C: { good: "Najdi, co tě brzdí.", bad: "Zase se zamotej do něčeho." } },
    done: "Brčko Dlouhý se konečně naučí, že někdy je méně víc." },
  { id: "panihoubova", name: "Paní Houbová", img: 'assets/cloud/npc_panihoubova.webp', por: 'assets/cloud/npc_panihoubova_p.webp',
    quote: "„Mně na hlavě rostou houby. Nejdřív to bylo roztomilý, teď jich mám tolik, že vypadám jako chodící polévka, A nejhorší je, že některé z nich v noci světélkují. Pomoz mi to nějak zkrotit, než si ze mě někdo udělá předkrm.“",
    q: { A: { good: "Najdi léčivou bylinu, která zastaví růst hub.", bad: "Nech ji v lese ať si žije po svém." }, B: { good: "Najdi způsob, jak houby zkrotit.", bad: "Nech si z nich uvařit polévku." }, C: { good: "Najdi zdroj světla, který je utiší.", bad: "Nech je svítit – aspoň budu mít lampu." } },
    done: "Paní Houbová se konečně cítí zase jako člověk, a ne jako polévka s přílohou." });
Object.assign(CL_QMETA, {
  panibozenahromosvod: { gv: 'c22', tgt: 'random', tn: "lék na bleskové výboje", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  vencakulicka: { gv: 'c12', tgt: 'random', tn: "původ Vencovy kletby", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  alenavodni: { gv: 'c13', tgt: 'random', tn: "vodní mentorka", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  frantasprekvapenim: { gv: 'c10', tgt: 'random', tn: "znalý léčitel", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  dedaslapka: { gv: 'c23', tgt: 'random', tn: "příčina dědovy smůly", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  ruzenkakysela: { gv: 'c29', tgt: 'random', tn: "alchymista pro Růženku", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  panivenusezkanalu: { gv: 'c11', tgt: 'random', tn: "důstojnější bydlení pro Venuši", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  hubertsiskovy: { gv: 'c36', tgt: 'random', tn: "šiška s tónem cis", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  slecnabrcalova: { gv: 'c08', tgt: 'random', tn: "způsob, jak ovládnout jazyk", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  panhromadka: { gv: 'c27', tgt: 'random', tn: "cedule pro pana Hromádku", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  kvidopirkovy: { gv: 'c37', tgt: 'random', tn: "lék na pelichání", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  babickazasuvka: { gv: 'c05', tgt: 'random', tn: "babiččiny brýle", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  tondabubinek: { gv: 'c16', tgt: 'random', tn: "taneční mistr", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  panikropenata: { gv: 'c04', tgt: 'random', tn: "bylinky proti stresu", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  ladasvicka: { gv: 'c16', tgt: 'random', tn: "kouzelný amulet pro plamínek", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  gertakamena: { gv: 'c41', tgt: 'random', tn: "ztišující amulet", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  slavomirvetroplach: { gv: 'c33', tgt: 'random', tn: "způsob, jak ovládat hustotu", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  bourislavtezkopadny: { gv: 'c39', tgt: 'random', tn: "vozík se senem", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  supinaostra: { gv: 'c07', tgt: 'random', tn: "lék na rýmu", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  grumlamatkastada: { gv: 'c25', tgt: 'random', tn: "zatoulaná telata", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  sycakrychly: { gv: 'c09', tgt: 'random', tn: "lék na žaludek", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  hromotlukpomaly: { gv: 'c34', tgt: 'random', tn: "silná káva", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  jedovatazuzana: { gv: 'c15', tgt: 'random', tn: "klid v mysli", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  kopytovetrne: { gv: 'c32', tgt: 'random', tn: "kvalitní lepidlo", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  hadistin: { gv: 'c19', tgt: 'random', tn: "klid v duši", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  fidaprachovy: { gv: 'c18', tgt: 'random', tn: "kouzlo proti prachu", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  ladazvonkova: { gv: 'c17', tgt: 'random', tn: "učitel pozdravu", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  brckodlouhy: { gv: 'c03', tgt: 'random', tn: "způsob, jak se zmenšit", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  panihoubova: { gv: 'c20', tgt: 'random', tn: "léčivá bylina proti houbám", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} } });
// v58: dalších 28 karet (texty doslova z cloud_raw/v11/transcriptions.md, včetně překlepů; qt = vlastní názvy cest A/B/C z karty)
CL_NPC.push(
  { id: "sovomuzhubert", name: "Sovomuž Hubert", img: 'assets/cloud/npc_sovomuzhubert.webp', por: 'assets/cloud/npc_sovomuzhubert_p.webp',
    quote: "„Já vidím ve tmě skvěle. Bohužel ve dne skoro nic. A když se leknu, tak mi hlava samovolně otočí dozadu. Minule jsem takhle mluvil k někomu a díval se úplně jinam. Pomoz mi najít způsob, jak to aspoň trochu kontrolovat.“",
    q: { A: { good: "Najdeš mistra akrobata nebo jogína, který mu pomůže zpevnit krční svaly a získat větší kontrolu nad otáčením hlavy.", bad: "Přetáhneš trénink a Hubertovi poškodíš krk. Už se nikdy neotočí dozadu… ani když by měl." }, B: { good: "Získáš amulet s runou soustředění, který mu pomůže udržet hlavu na správné straně.", bad: "Amulet funguje… ale jen v noci. Ve dne se hlava otáčí dvakrát rychleji." }, C: { good: "Namícháš mu speciální bylinné kapky, které zklidní jeho nervy a sníží časté otáčení hlavy.", bad: "Kapky ho udělají příliš pomalým. Otočí hlavu jen jednou za den." } },
    qt: { A: "Trénink sovího krku", B: "Soví amulet soustředění", C: "Bylinné kapky klidu" },
    done: "Hubert se ti vděčně ukloní (správnou stranou) a možná tě vezme na noční průzkum nebeských ostrovů." },
  { id: "zobakrychly", name: "Zobák Rychlý", img: 'assets/cloud/npc_zobakrychly.webp', por: 'assets/cloud/npc_zobakrychly_p.webp',
    quote: "„Mám problém se zobákem. Když se rozčílím, tak jím samovolně klepu do věcí. Už jsem takhle prokloval dva stoly a jednu hůl. Sežeň mi něco na uklidnění, než proklovu i něčí hůl.“",
    q: { A: { good: "Najdeš bylináře, který má bylinky uklidňující divoká zvířata. Připraví ti čaj, který zklidní tvůj zobák.", bad: "Čaj chutná strašně a tvůj zobák pak klepe nejen do věcí, ale začíná to i jejich lámat." }, B: { good: "Najdeš moudrého učitele trpělivosti, který tě naučí ovládat hněv a soustředit svou energii.", bad: "Učitel je strašně otravný a tvoje trpělivost dojde. Zobák pak klepe dvakrát rychleji." }, C: { good: "Seženeš speciální kožený náhubek na zobák, který ti pomůže udržet ho pod kontrolou.", bad: "Ochrana je těsná a stále ti připomíná, jak nebezpečný můžeš být. Cítíš se ponížený." } },
    qt: { A: "Bylinný čaj klidu", B: "Cvičení trpělivosti", C: "Zobáková ochrana" },
    done: "Zobák ti zůstane… ale už nebudeš klepat, jen když to bude nutné. A možná si z toho uděláš i výhodu." },
  { id: "pirkozmatene", name: "Pírko Zmatené", img: 'assets/cloud/npc_pirkozmatene.webp', por: 'assets/cloud/npc_pirkozmatene_p.webp',
    quote: "„Já pelichám i když není období pelichání. Kam přijdu, tam po mně zůstane peří. Už mě v hospodě nechtěj pouštět dál než ke dveřím. Pomoz mi to peří nějak udržet na místě.“",
    q: { A: { good: "Najdeš vzácnou mastičku z harpyjích tuků, která peří zklidní a udrží ho pevně na místě.", bad: "Mast je moc lepivá a přilepí mu i křídla k tělu. Nemůže pak lítat, dokud ji někdo nesmyje." }, B: { good: "Ušiješ mu speciální oblek z jemné látky, který zachytí volná pírka a vypadá i stylově.", bad: "Oblek je těžký a dusivý. Pírko se v něm potí a peří mu začne plesnivět." }, C: { good: "Najdeš kouzelný amulet, který jemně sváže peří, ale nechá mu volnost.", bad: "Kouzlo sváže všechno – i nová pírka. Pírko přestane růst a vypadá jak oškubané kuře." } },
    qt: { A: "Mast na zklidnění peří", B: "Ušít peřový oblek", C: "Kouzlo pevného peří" },
    done: "Pírko ti bude vděčné a rozmetá po tobě jen symbolických pár pírků na rozloučenou. Možná ti přinese i vzácné pírko štěstí." },
  { id: "gruborhromotluk", name: "Grubor Hromotluk", img: 'assets/cloud/npc_gruborhromotluk.webp', por: 'assets/cloud/npc_gruborhromotluk_p.webp',
    quote: "„Já jsem silný. Jenže když se snažím být opatrný, tak stejně něco zlomím. Minule jsem chtěl jen otevřít dveře a strhl jsem celý rám. Pomoz mi najít způsob, jak bejt míň ničivý.“",
    q: { A: { good: "Pomoz Gruborovi natrénovat ovládání síly. Ukaž mu, jak překonat překážky bez jejich zničení.", bad: "Vyzvi Grubora k souboji a přiměj ho, aby svou sílu používal bez zábran." }, B: { good: "Přesvědč Grubora, že jeho síla může být užitečná, a pomoz mu získat práci, při které nebude nic ničit.", bad: "Namluv Gruborovi, že se ho všichni bojí, a přesvědč ho, aby si vynucoval respekt." }, C: { good: "Vymysli způsob, jak Gruborovi pomoci regulovat sílu pomocí speciálních rukavic nebo kouzelného náramku.", bad: "Vyrob zařízení, které jeho sílu ještě znásobí, ale zamlč mu vedlejší účinky." } },
    done: "Grubor se naučí lépe ovládat svou obrovskou sílu." },
  { id: "mamakamen", name: "Máma Kámen", img: 'assets/cloud/npc_mamakamen.webp', por: 'assets/cloud/npc_mamakamen_p.webp',
    quote: "„Moje děti se zase zatoulaly. Obě dvě. Posledně jsem jednu našla, jak se snaží sníst celý jeden vůz se senem. Pomoz mi je najít dřív, než zase někomu sežerou zásoby.“",
    q: { A: { good: "Najdi děti a přiveď je zpět bez boje. Ukaž jim, že máma je miluje, ale musí poslouchat.", bad: "Přiveď je násilím nebo strašením. Možná ti to sice pomůže, ale mámě to udělá starosti." }, B: { good: "Promluv si s dětmi a zjisti, co je k zatoulání přimělo. Pomoz jim pochopit následky.", bad: "Podplať je dobrotami, aby šly domů. Zase utečou, jakmile sladkosti dojdou." }, C: { good: "Vymysli způsob, jak označit děti, aby se lépe našly, nebo jim připrav stopovací amulet.", bad: "Použij kouzlo nebo past, které je přivede zpět, ale způsobí vedlejší problémy." } },
    done: "Najdeš obě děti a vrátíš je Máma Kámen, než napáchají další škody." },
  { id: "chobotikfialovy", name: "Chobotík Fialový", img: 'assets/cloud/npc_chobotikfialovy.webp', por: 'assets/cloud/npc_chobotikfialovy_p.webp',
    quote: "„Můj chobot má vlastní hlavu. Občas si sám od sebe něco přičichne nebo někoho pošťouchne. Minule jsem takhle omylem vrazil chobot do cizího talíře. Pomoz mi ho aspoň trochu zkrotit.“",
    q: { A: { good: "Natrénuj Chobotíka, aby měl větší kontrolu nad svým chobotem. Ukaž mu dáš mu cvičení a disciplínu.", bad: "Vyzvi ho na souboj a přiměj ho, aby se spoléhal jen na chobot. Nech ho jednat bez rozmyslu." }, B: { good: "Přesvědč Chobotíka, aby si získal důvěru svého chobotu laskavostí a pochopením.", bad: "Podplať Chobotíkův chobot dobrotami, aby poslouchal jen tebe a ignoroval ostatní." }, C: { good: "Najdi nebo vyrob speciální chobotovou ohlávku nebo nosní kroužek, který chobotu omezí pohyb.", bad: "Vynalez sprej, který chobot dočasně ochromí – bez ohledu na následky." } },
    done: "Chobotík se naučí svého chobota ovládat, a ty zabráníš dalším nechtěným „chobotíním incidentům“." },
  { id: "tichybouchnik", name: "Tichý Bouchník", img: 'assets/cloud/npc_tichybouchnik.webp', por: 'assets/cloud/npc_tichybouchnik_p.webp',
    quote: "„Já mluvím potichu. Ale když kýchu, tak to vydá ranu jako z děla. Minule jsem takhle shodil tři police v obchodě. Sežeň mi něco na rýmu, než zase něco rozbořím.“",
    q: { A: { good: "Získej vzácné byliny, které ulevují od rýmy a posilují odolnost proti nachlazení.", bad: "Přines mu sílu hor bez varování před následky. Ať snese jeho kýchání celé údolí." }, B: { good: "Přesvědč lékárníka nebo alchymistu, aby mu připravil účinný lektvar na rýmu.", bad: "Přesvědč ostatní, že jeho kýchání je neškodné, ať mu nic nedávají – však to vždy přežije." }, C: { good: "Vymysli nebo najdi zařízení (např. nosní filtr, tlumič kýchnutí nebo magický kapesník), které zmírní sílu jeho kýchání.", bad: "Vyrob mu „kýchnoucí past“ – zařízení, které jeho kýchání pohltí a zničí… ale může vybouchnout." } },
    done: "Tichý Bouchník najde úlevu od rýmy a jeho kýchání přestane působit zkázu." },
  { id: "smatochfialka", name: "Šmatoch Fialka", img: 'assets/cloud/npc_smatochfialka.webp', por: 'assets/cloud/npc_smatochfialka_p.webp',
    quote: "„Já musím všechno osahat chobotem. Je to silnější než já. Už jsem takhle omylem převrhl tři džbány a jednu lampu. Nauč mě, jak ten chobot nechat na pokoji.“",
    q: { A: { good: "Natrénuj Šmatocha pomocí disciplíny a cvičení, aby měl lepší kontrolu nad svým chobotem.", bad: "Vyzvi Šmatocha k souboji, aby se vybil. Třeba se chobot unaví." }, B: { good: "Najdi mentora nebo moudrého skřeta, který Šmatochovi pomůže porozumět jeho chobotu.", bad: "Přesvědč ho, že chobot je jeho přítel a že má dělat, co chce. Posil jeho instinkty." }, C: { good: "Vymysli nebo najdi zařízení (např. lehký náhubek, poutko nebo amulet), které chobot zklidní a omezí jeho pohyb.", bad: "Vyrob předmět, který chobotu dodá ještě větší citlivost a zvědavost." } },
    done: "Šmatoch se naučí ovládat svůj chobot a přestane omylem ničit věci kolem sebe." },
  { id: "zobounmoudry", name: "Zoboun Moudrý", img: 'assets/cloud/npc_zobounmoudry.webp', por: 'assets/cloud/npc_zobounmoudry_p.webp',
    quote: "„Já vím skoro všechno. Bohužel to musím říkát zobákem, takže mi při delších větách třeští hlava. Minule jsem při přednášce omylem usnul ve stoje. Pomoz mi najít způsob, jak mluvit míň náročným způsobem.“",
    q: { A: { good: "Trénuj Zobouna v krátkých, úderných frázích. Pomoz mu naučit se mluvit stručně a efektivně.", bad: "Povzbuď ho, aby mluvil ještě složitěji a přidával zbytečně dlouhé příklady a odbočky." }, B: { good: "Pomoz mu vytvořit jednoduché pomůcky, jako jsou tabulky, piktogramy nebo krátká hesla, které nahradí dlouhé věty.", bad: "Přesvědč ho, že ho ostatní poslouchají jen kvůli délce jeho vět, ne kvůli smyslu." }, C: { good: "Vymysli zařízení nebo kouzelný amulet, který mu pomůže přenést myšlenky rychleji – třeba prostřednictvím symbolů nebo telepatie.", bad: "Vyrob mu nástroj, který jeho slova zpomalí a ještě víc prodlouží – třeba „zobákový ozvěnovač“." } },
    done: "Zoboun se naučí mluvit chytřeji a úsporněji, jeho hlava přestane bolet a už neusíná ve stoje." },
  { id: "stihlounmodry", name: "Štíhloun Modrý", img: 'assets/cloud/npc_stihlounmodry.webp', por: 'assets/cloud/npc_stihlounmodry_p.webp',
    quote: "„Mám čtyři ruce a pořád nevím, co s tou čtvrtou. Neustále mi s ní něco padá nebo do něceho vrážím. Minule jsem takhle omylem shodil celý stůl. Pomoz mi najít způsob, jak ty ruce líp koordinovat.“",
    q: { A: { good: "Trénuj se Štíhlounem techniky a cvičení, které posílí jeho koordinaci a kontrolu nad všemi čtyřmi rukama.", bad: "Vyzvi ho k nelítostnému souboji, kde bude muset použít všechny čtyři ruce najednou." }, B: { good: "Pomoz Štíhlounovi získat mentora, který ho naučí trpělivosti a správnému rozložení pozornosti.", bad: "Přesvědč ho, že čtvrtá ruka je jeho nejsilnější zbraň, a povzbuď ho ji používat za každou cenu." }, C: { good: "Vymysli nebo najdi speciální pomůcku (např. pásky, rukavice, závaží nebo magický náramek), která mu pomůže lépe koordinovat pohyby.", bad: "Vyrob zařízení, které dává iluzí, že je čtvrtá ruka nezávislá na něm – ale způsobí mu ještě větší chaos." } },
    done: "Štíhloun se naučí ovládat všechny čtyři ruce s lehkostí a elegancí." },
  { id: "zlutytenky", name: "Žlutý Tenký", img: 'assets/cloud/npc_zlutytenky.webp', por: 'assets/cloud/npc_zlutytenky_p.webp',
    quote: "„Moje tělo je tak úzké, že mě vítr málem odnese. A ocas se mi pořád plete mezi nohy. Už jsem takhle třikrát spadl ze schodů. Sežeň mi něco na stabilitu, než zase skončím na zemi.“",
    q: { A: { good: "Natrénuj Žlutého Tenkého v posilování a technikách pro zpevnění těla a zlepšení rovnováhy.", bad: "Vyzvi ho na souboj v poryvech větru, aby se naučil „bojovat“ s přírodou – silou proti síle." }, B: { good: "Pomoz mu získat důvěru staršího mistra stability nebo vynálezce, který zná způsoby, jak zpevnit tělo a zkrotit ocas.", bad: "Přesvědč ho, že je jeho štíhlost přednost, a že stabilitu nepotřebuje – ať se o to přestane snažit." }, C: { good: "Najdi nebo vyrob stabilizační pás, zátěžový opasek nebo vyvažovací pomůcku, která mu pomůže udržet rovnováhu a udrží ocas na místě.", bad: "Vyrob mu zařízení, které ho sice „ukotví“ k zemi, ale bude nepohodlné nebo nebezpečné při pohybu." } },
    done: "Žlutý Tenký získá stabilitu a naučí se lépe ovládat své tělo i ocas, takže už nespadne ani při silném větru." },
  { id: "ctyrrukynervak", name: "Čtyřruký Nervák", img: 'assets/cloud/npc_ctyrrukynervak.webp', por: 'assets/cloud/npc_ctyrrukynervak_p.webp',
    quote: "„Když jsem nervózní, všechny čtyři ruce začnou dělat něco jiného. Jedna si upravuje vlasy, druhá gestikuluje, třetí něco mačká a čtvrtá se třese. Vypadám při tom jako úplný blázen. Pomoz mi je aspoň trochu zklidnit.“",
    q: { A: { good: "Trénuj Čtyřrukého Nerváka v disciplínách, které vyžadují soustředění a klid – třeba v ovládání zbraní, práce s nářadím nebo jemných pohybech.", bad: "Pošli ho do nebezpečné situace, kde bude muset spoléhat jen na instinkt – stres jeho ruce ještě víc rozhází." }, B: { good: "Pomoz mu mluvit s někým moudrým o jeho úzkosti a nauč ho dechovým technikám nebo rituálům klidu.", bad: "Předstírej, že mu rozumíš, ale spíš ho rozčiluj – jeho nervozita poroste a ruce se ještě víc zblázní." }, C: { good: "Najdi nebo vymysli pomůcky, které jeho ruce zaměstnají smysluplně – antistresové míčky, hmatové kameny, nebo čtyřruké meditační pomůcky.", bad: "Daj mu nesmyslný nebo složitý úkol, kde budou všechny ruce potřebné – zmatek zaručený." } },
    done: "Čtyřruký Nervák najde klid a naučí se ovládat své ruce dřív, než z něj šílence udělá svět." },
  { id: "chlupackly", name: "Chlupáč Kly", img: 'assets/cloud/npc_chlupackly.webp', por: 'assets/cloud/npc_chlupackly_p.webp',
    quote: "„Já se pořád cešu. Srst mi leze všude – do jídla, do postele, do očí. A kly mi překážejí, když chci něco kousnout. Pomoz mi najít způsob, jak se míň línat a jak s těmi kly normálně jíst.“",
    q: { A: { good: "Přines speciální hřeben z dračích zubů, který zachytí uvolněnou srst a posílí její kvalitu.", bad: "Přines mu ostrý hřeben z kostí, který sice chlupy vytrhá, ale bolest ho naučí trpělivosti." }, B: { good: "Přesvědč moudrého kuchaře, aby mu ukázal techniky stolování pro klyaté tvory – bez rozlití a nepořádku.", bad: "Pošli ho na slavnostní hostinu mezi elitu a nauč ho „elegantně jíst“, ať už chce, nebo ne." }, C: { good: "Najdi bylinný elixír proti línání, který pročistí tělo, zklidní srst a osvěží dech.", bad: "Vyrob směs, která srst na čas spálí – odroste sice silnější, ale jen pokud to přežije." } },
    done: "Chlupáč Kly se naučí lépe pečovat o srst, jíst s menším nepořádkem a kly využívat místo neustálého zápasu s nimi." },
  { id: "chlupackly2", name: "Chlupáč Kly", img: 'assets/cloud/npc_chlupackly2.webp', por: 'assets/cloud/npc_chlupackly2_p.webp',
    quote: "„Já se pořád češu. Srst mi leze všude – do jídla, do postele, do očí. A kly mi překážejí, když chci něco kousnout. Pomoz mi najít způsob, jak se míň línat a jak s těmi kly normálně jíst.“",
    q: { A: { good: "Přines speciální olej z hnízda harpyjí, který zklidňuje srst a snižuje línání.", bad: "Zajdi do jeskyně chlupobijců a přines jejich hřeben – bolí to, ale chlupy přestanou padat." }, B: { good: "Přesvědč mistra kuchaře trpaslíků, aby ti poradil techniky stolování pro chlupáče s kly.", bad: "Přesvědč bohatého měšťana, aby ti nechal upravit vlastní jídelní potřeby – můžeš je zničit, ale naučíš se lépe jíst." }, C: { good: "Najdi staré svitky o péči o srst a způsobech stolování pro tvory s kly.", bad: "Vyrob si vlastní zařízení proti línání a nástroj na vedení jídla k tlamě – ale může to dopadnout všelijak." } },
    done: "Chlupáč Kly se naučí starat o svou srst a ovládat své kly tak, aby mohl jíst bez nepořádku." },
  { id: "korenovyelandor", name: "Kořenový Elandor", img: 'assets/cloud/npc_korenovyelandor.webp', por: 'assets/cloud/npc_korenovyelandor_p.webp',
    quote: "„Spodní část mého těla už skoro není moje. Strom mě pomalu pohlcuje a já cítím, jak mi rostou kořeny. Někdy se ráno nemůžu pohnout, protože jsem přirostl k zemi. Pomoz mi zjistit, jestli se to dá zastavit, nebo aspoň zpomalit.“",
    q: { A: { good: "Přines mízu z Větrného stromu, která zpomaluje růst kořenů – roste jen ve vysokých větvích a chrání ji lesní strážci.", bad: "Přines spálené jádro stromovcova srdce – jeho popel může proces splynutí zastavit, ale získání bude vyžadovat sílu." }, B: { good: "Promluv s prastarým duchem lesa, který zná rovnováhu mezi elfí a stromovci – přesvědč ho, aby tě naučil techniky oddělení, aniž by ses lesa zřekl.", bad: "Přesvědč bludné elfy, aby ti dali zakázané lektvary na dočasné odříznutí kořenů – mohou fungovat, ale mají vedlejší účinky." }, C: { good: "Najdi a prostuduj staré svitky o symbióze elfa a stromu, které popisují rituály udržení rovnováhy a zpomalení zakořeňování.", bad: "Vytvoř specialní směs a bariéru z kovu a magie, která brání růstu kořenů – vyžaduje přesné znalosti alchymie a run." } },
    done: "Elandor získá odpovědi a metodu, jak zpomalit nebo zastavit splynutí se stromem, případně se naučí žít v rovnováze mezi elfí svobodou a silou lesa." },
  { id: "polovicnilist", name: "Poloviční List", img: 'assets/cloud/npc_polovicnilist.webp', por: 'assets/cloud/npc_polovicnilist_p.webp',
    quote: "„Moje nohy už skoro neexistují. Místo nich mám kořeny a ty se mi pořád chtějí zakořenit. Když stojím moc dlouho na jednom místě, tak už se nehnú. Pomoz mi najít způsob, jak zůstat v pohybu.“",
    q: { A: { good: "Přines kořen Běžce – z rostliny, která roste na skalních výběžcích a nikdy se nezakoření natrvalo – její šťáva posílí tvé kořeny, ale zároveň jim dodá pružnost.", bad: "Ukradni kořen jinému stromovci – získáš sílu pohybu, ale riskuješ prokletí a trvalé vyčerpání." }, B: { good: "Přesvědč staré putující stromy, aby tě naučily své technice „tance kořenů“ – uvolňování a zadržování růstu.", bad: "Oklamej lesní duchy a přiměj je, aby ti pomohli – získáš jejich znalosti, ale ztratíš jejich důvěru." }, C: { good: "Najdi a prostuduj staré texty o cyklech růstu stromů, zvlášť o typech kořenů, které se dokážou stahovat zpět.", bad: "Vytvoř lektvar na zpomalení zakořeňování – účinný, ale může narušit tvé spojení s přírodou." } },
    done: "Poloviční List získá schopnost ovládat své kořeny tak, aby mohl zůstat v pohybu, aniž by ztratil spojení s lesem. Získá nový dar: Krok mezi stromy." },
  { id: "dvojiprirozenost", name: "Dvojí Přirozenost", img: 'assets/cloud/npc_dvojiprirozenost.webp', por: 'assets/cloud/npc_dvojiprirozenost_p.webp',
    quote: "„Horní půlka chce chodit a bojovat. Spodní půlka chce stát na místě a fotosyntetizovat. Pořád se hádáme sami se sebou. Pomoz mi najít kompromis, než se roztrhneme na dvě části.“",
    q: { A: { good: "Přines elixír Harmonie, který sladí bojový instinkt s trpělivostí stromu – umožní ti jednat bez ničení vlastních kořenů.", bad: "Přines Krev válečníka, která posílí tvou bojovou stránku – ale stromová část zeslábne a může začít usychat." }, B: { good: "Přesvědč duha lesa a strážce prastarých kořenů, aby ti ukázali pohybové techniky, které respektují rytmus stromu.", bad: "Přehrdej radami stromových moudrých a rozhodni se cestou síly – získáš jejich sílu, ale ztratíš jejich důvěru." }, C: { good: "Najdi a prostuduj svitky o rovnováze mezi pohybem a zakořeněním – naučí tě, jak střídat aktivitu s regenerací.", bad: "Najdi zakázané spisy o oddělení duše a těla – umožní ti potlačit jednu část, ale riskuješ rozštěpení své podstaty." } },
    done: "Dvojí Přirozenost najde rovnováhu mezi pohybem a zakořeněním. Naučí se bojovat bez zapomínání na kořeny a stát pevně, i když se vydává do světa." },
  { id: "endriushublicius", name: "Endrius Hublicius", img: 'assets/cloud/npc_endriushublicius.webp', por: 'assets/cloud/npc_endriushublicius_p.webp',
    quote: "„Můj plášť je příliš dlouhý. Pokáždé, když fouká, tak mě málem odnese i s ním. Minule jsem takhle přeletěl přes celé náměstí. Pomoz mi najít způsob, jak vypadat důstojně, aniž bych létal proti své vůli.“",
    q: { A: { good: "Zajisti prc Endria lehčí, ale odolný materiál – plášť, který se ve větru nezvedne.", bad: "Získej vzácné těžítko na plášť – ozdobnou sponu z hustého nebeského kovu, která ho udrží u země." }, B: { good: "Přesvědč nebeského krejčího, aby pro Endria upravil plášť do důstojného, kratšího střihu.", bad: "Přesvědč Endria, aby se vzdal přehnané délky pláště – ukáž mu, že elegnace není jen otázkou délky, ale i stylu." }, C: { good: "Najdi a vytvoř chytrý systém vnitřních závaží nebo skrytých řemínků, které plášť stabilizují i v silném větru.", bad: "Sestav malý vzdušný kompas, který předem varuje před poryvy větru, aby si Endrius mohl zvolit bezpečnější cestu." } },
    qt: { A: "Bojový úkol", B: "Charismatický úkol", C: "Inteligenční úkol" },
    done: "Endrius Hublicius získá plášť, který zachová jeho důstojnost, ale už ho nebude unášet vítr." },
  { id: "valuriagulopi", name: "Valuria Gulopi", img: 'assets/cloud/npc_valuriagulopi.webp', por: 'assets/cloud/npc_valuriagulopi_p.webp',
    quote: "„Moje kůže je příliš citlivá na změny tlaku. Když se přibliží bouřka, začnu se celá chvět a vypadám, jako když mi je zima. Už si o mně myslí, že jsem věčně nemocná. Sežeň mi něco na stabilizaci, než zase začnu cvakat zuby uprostřed audience.“",
    q: { A: { good: "Přines šupinu z Větrného leviatana – tvorem, který žije tam, kde tlak kolísá nejvíc. Její struktura odolává i nejprudším změnám tlaku.", bad: "Zabij tvora, který žije v oku bouře – jeho jádro stabilizuje tlak, ale jeho smrt může narušit rovnováhu oblačných proudů." }, B: { good: "Přesvědč mistry atmosféry z Topazové věže, aby ti svěřili vzácný tlakový šperk – používají ho jen při diplomatických setkáních s nevyzpytatelnými bytostmi.", bad: "Uplat svou noblesu a donuť je k daru – získáš šperk, ale ztratíš přístup k jejich budoucí pomoci." }, C: { good: "Vyrob elixír z oblačného lotosu a perel bouřkových draků – jejich esence harmonizuje citlivou pokožku na změny tlaku.", bad: "Použij zakázané alchymistické zkratky – elixír bude okamžitě účinný, ale může ti postupně poškodit pokožku natrvalo." } },
    done: "Valuria Gulopi získá ochranu, která udrží její kůži stabilní a umožní jí zůstat klidná i během bouří – bez chvění a bez podezření." },
  { id: "marcellusvetrokral", name: "Marcellus Větrokrál", img: 'assets/cloud/npc_marcellusvetrokral.webp', por: 'assets/cloud/npc_marcellusvetrokral_p.webp',
    quote: "„Moje vlasy mají vlastní počasí. I když je naprostý klid, tak mi vlají, jako by foukal vichr. Lidi si myslí, že se předvádím. Pomoz mi je aspoň na chvíli zklidnit.“",
    q: { A: { good: "Přines peří Zklidňujícího harpyje – jemné peří, které tlumí vzdušné víry kolem vlasů.", bad: "Uřízni vlasy Větrokrále – získáš ticho, ale ztratíš jeho důvěru a ochranu před bouřemi." }, B: { good: "Přesvědč Větrotkalkyni Sylfiu, aby vytvořila Olej klidného nebe – potře vlasy a utiší jejich živly.", bad: "Podplať dvořana, aby rozšířil klepy, že Větrokrál je posedlý módou – získáš posměch, ale ztratíš respekt." }, C: { good: "Najdi starý Grumpstoneanský hřeben – vyrobený z meteorického skla, harmonizuje vzdušné proudy.", bad: "Vytvoř přístroj na připoutání vlasů – technicky účinný, ale bolestivý a ponižující." } },
    done: "Marcellus Větrokrál získá klid ve vlasech a uznání jako ten, kdo ovládl vlastní vichr. Získáš jeho přátelství a přístup k větrným tajemstvím oblakosvěta." },
  { id: "octavianushusty", name: "Octavianus Hustý", img: 'assets/cloud/npc_octavianushusty.webp', por: 'assets/cloud/npc_octavianushusty_p.webp',
    quote: "„Všichni oblačníci jsou lehcí. Já jsem výjimka. Když si sednu na oblačnou lavici, tak se pod mnou prohne. Už se mi smějí, že jsem ‚přízemní‘. Pomoz mi najít způsob, jak bejt míň… hustý.“",
    q: { A: { good: "Získej Peří z Vzdušného gryfa – legendární peří, které je lehké jako nic a může ti odlehčit tělo.", bad: "Ukradni Lehkosti oblaků z Chrámu vznášení – okamžitě ztratíš váhu, ale přitáhneš pozornost nebeské stráže." }, B: { good: "Přesvědč Strážce větrů, aby ti poskytli lekce proudění a naučili tě, jak se rozptýlit a splývat s větrem.", bad: "Zaplať módnímu návrháři oblačným zlatem, aby ti ušil odlehčující oděv – budeš stylový, ale jen do prvního poryvu větru." }, C: { good: "Najdi Recept na nadýchanost v knihovně Éterických moudrostí – starý svitek obsahuje techniky rozvolnění tělesné hustoty.", bad: "Vytvoř vlastní lektvar z neověřených surovin – můžeš se stát lehčím, ale riskuješ, že se proměníš v mlhu… nebo v dešťový mrak." } },
    done: "Octavianus Hustý zjistí, že skutečná lehkost není jen o váze těla, ale i o duši – ať už díky moudrosti, odvaze, nebo špetce nebeské magie." },
  { id: "seraphinaoblacna", name: "Seraphina Oblačná", img: 'assets/cloud/npc_seraphinaoblacna.webp', por: 'assets/cloud/npc_seraphinaoblacna_p.webp',
    quote: "„Já jsem příliš lehká. Stačí silnější závan a už stoupám. Minule mě odneslo až nad třetí věž. Pomoz mi najít způsob, jak zůstat při zemi, když potřebuju.“",
    q: { A: { good: "Získej Závažový amulet z Chrámu Klidného vzduchu – kámen, který vytváří jemné gravitační pole kolem těla.", bad: "Ukradni Tíhové závaží strážcům vznášedlové pošty – je těžké, ošklivé a bude ti překážet, ale udrží tě při zemi." }, B: { good: "Přesvědč Mistra pozemských řemesel, aby ti ušil Kotvící přestřih z námornických lan – stylový pásek, který tě uzemní, ale neuváže tě.", bad: "Předstírej, že chceš vstoupit do Soutěže těžkých oblaků, a nechej si od poroty připnout olověné ozdoby „na zkoušku“." }, C: { good: "Sestroj Osobní kotvič oblaků – malý oblačný kotvící systém s háčkem do země, aktivovaný jemnou vůlí.", bad: "Vytvoř inverzní víričový plášť, který ti dodá opačný vztlak – budeš vypadat podezřele, ale gravitace tě bude milovat." } },
    done: "Seraphina Oblačná získá schopnost zvolit si, kdy se vznášet – a kdy zůstat při zemi jako ostatní. Získáš její vděčnost, jemný oblačný polibek na tvář a přístup k lehkým tajemstvím nebes." },
  { id: "lirielvzdusna", name: "Liriel Vzdušná", img: 'assets/cloud/npc_lirielvzdusna.webp', por: 'assets/cloud/npc_lirielvzdusna_p.webp',
    quote: "„Když jsem unavená, začnu být průhledná. Minule jsem takhle skoro zmizela uprostřed rozhovoru. Druhá strana si myslela, že jsem odešla. Pomoz mi udržet pevnější podobu.“",
    q: { A: { good: "Najdi mi amulet, který mě zpevní.", bad: "Nech mě ještě trochu vyčichnout." }, B: { good: "Najdi mi zrcadlo, které mi pomůže.", bad: "Nech mě jen tak zmizet." }, C: { good: "Najdi mi místo, kde budu v klidu.", bad: "Nech mě v tom chaosu." } },
    qt: { A: "Závoj pevnosti", B: "Kouzelné zrcadlo", C: "Klid v mysli" },
    done: "Liriel se konečně cítí pevnější, i když zůstává trochu průsvitná." },
  { id: "draveniusvyskovy", name: "Dravenius Výškový", img: 'assets/cloud/npc_draveniusvyskovy.webp', por: 'assets/cloud/npc_draveniusvyskovy_p.webp',
    quote: "„Já potřebuju výšku. Když jsem příliš dlouho nízko, začne se mi točit hlava a je mi mdlo. Už jsem takhle omdlel na tržišti. Sežeň mi něco, co mi pomůže vydržet i v nižších vrstvách.“",
    q: { A: { good: "Najdi mi lektvar, který mi pomůže", bad: "Nech mě podlézt nízkými průchody." }, B: { good: "Najdi mi něco,co mi pomůže dýchat", bad: "Nech mě celý den zadržet dech." }, C: { good: "Najdi mi plášť, který mi pomůže přežít", bad: "Nech mě jít do podzemí." } },
    qt: { A: "Výškový elixír", B: "Pevnější vzduch", C: "Ochranný plášť" },
    done: "Dravenius Výškový se konečně může nadechnout i v nižších výškách." },
  { id: "calistajiskriva", name: "Calista Jiskřivá", img: 'assets/cloud/npc_calistajiskriva.webp', por: 'assets/cloud/npc_calistajiskriva_p.webp',
    quote: "„Já jiskřím, když jsem nervózní. A já jsem nervózní dost často. Minule jsem takhle nechtěně osvítila celou chodbu. Pomoz mi to nějak ovládat, než zase někoho oslepim.“",
    q: { A: { good: "Najdi mi něco, co mě uklidní.", bad: "Nech mě prožít další záchvat." }, B: { good: "Najdi mi něco, co ztlumí mé jiskry.", bad: "Nech mě jiskřit, ať si mě všichni všimnou." }, C: { good: "Najdi mi způsob, jak jiskry ovládat.", bad: "Nech mě být, ať se to vyřeší samo." } },
    qt: { A: "Klid v duši", B: "Stínový závoj", C: "Ovládání jisker" },
    done: "Calista Jiskřivá se naučí své jiskry lépe ovládat." },
  { id: "tiberiuspevny", name: "Tiberius Pevný", img: 'assets/cloud/npc_tiberiuspevny.webp', por: 'assets/cloud/npc_tiberiuspevny_p.webp',
    quote: "„Ostatní se vznášejí s grácií. Já při vznášení vypadám, jako když se snažím netancovat. Pořád se trochu houpu a ztrácím rovnováhu. Nauč mě aspoň základní vznášecí postoj.“",
    q: { A: { good: "Najdi mi stabilní postoj při vznášení.", bad: "Nech mě se trochu houpat dál." }, B: { good: "Najdi mi způsob, jak udržet rovnováhu.", bad: "Nech mě se pořád kývat." }, C: { good: "Najdi mi místo s klidným vzduchem.", bad: "Nech mě padnout na zem." } },
    qt: { A: "Pevný postoj", B: "Rovnováha", C: "Lehčí vzduch" },
    done: "Tiberius Pevný se naučí základní vznášecí postoj." },
  { id: "aureliamlzna", name: "Aurelia Mlžná", img: 'assets/cloud/npc_aureliamlzna.webp', por: 'assets/cloud/npc_aureliamlzna_p.webp',
    quote: "„Kolem mě je pořád mlha. I když si to nepřeju. Lidi si myslí, že jsem tajemná, ale ve skutečnosti jen špatně vidím, kam jdu. Pomoz mi tu mlhu aspoň trochu rozptýlit.“",
    q: { A: { good: "Najdi mi amulet, který mlhu rozptýlí.", bad: "Nech mě v mlze, ať se ztratím ještě víc." }, B: { good: "Najdi mi bylinku, která čistí vzduch.", bad: "Nech mě v mlze, ať si nikdo nevšimne, kde jsem." }, C: { good: "Najdi mi závoj, který mlhu odhání.", bad: "Nech mě být, ať se nikdo nedívá." } },
    qt: { A: "Kouzelný amulet", B: "Vzácná bylinka", C: "Ochranný závoj" },
    done: "Aurelia Mlžná se konečně může nadechnout a vidí svět jasněji." },
  { id: "cassianvetrosecny", name: "Cassian Větrosečný", img: 'assets/cloud/npc_cassianvetrosecny.webp', por: 'assets/cloud/npc_cassianvetrosecny_p.webp',
    quote: "„Já bojuju jen proti těm, kteří to zaslouží. Zvířata miluju. Problém je, že když vidím někoho týrat zvíře, tak mě to dokáže vytočit víc než přímý útok na mě. Pomoz mi najít způsob, jak zasáhnout, aniž bych porušil naše zákony.“",
    q: { A: { good: "Najdi způsob, jak pomoci zvířatům.", bad: "Nech mě v tom, ať si každý dělá, co chce." }, B: { good: "Najdi způsob, jak na viníka upozornit zákon.", bad: "Nech mě v tom, ať si každý dělá, co chce." }, C: { good: "Najdi způsob, jak potrestat tyrana.", bad: "Nech mě v tom, ať si každý dělá, co chce." } },
    qt: { A: "Obrana zvířat", B: "Právní cesta", C: "Přísný postih" },
    done: "Cassian Větrosečný se naučí zasahovat, aniž by porušil zákony." });
Object.assign(CL_QMETA, {
  sovomuzhubert: { gv: 'c38', tgt: 'random', tn: "mistr akrobat", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  zobakrychly: { gv: 'c21', tgt: 'random', tn: "bylinný čaj klidu", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  pirkozmatene: { gv: 'c40', tgt: 'random', tn: "mast z harpyjích tuků", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  gruborhromotluk: { gv: 'c11', tgt: 'random', tn: "kouzelný náramek", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  mamakamen: { gv: 'c25', tgt: 'random', tn: "zatoulané děti", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  chobotikfialovy: { gv: 'c03', tgt: 'random', tn: "chobotová ohlávka", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  tichybouchnik: { gv: 'c09', tgt: 'random', tn: "lektvar na rýmu", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  smatochfialka: { gv: 'c27', tgt: 'random', tn: "lehký náhubek", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  zobounmoudry: { gv: 'c14', tgt: 'random', tn: "moudrý učitel", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  stihlounmodry: { gv: 'c30', tgt: 'random', tn: "magický náramek", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  zlutytenky: { gv: 'c02', tgt: 'random', tn: "stabilizační pás", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  ctyrrukynervak: { gv: 'c16', tgt: 'random', tn: "antistresové míčky", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  chlupackly: { gv: 'c24', tgt: 'random', tn: "hřeben z dračích zubů", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  chlupackly2: { gv: 'c34', tgt: 'random', tn: "olej z hnízda harpyjí", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  korenovyelandor: { gv: 'c36', tgt: 'random', tn: "míza z Větrného stromu", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  polovicnilist: { gv: 'c39', tgt: 'random', tn: "kořen Běžce", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  dvojiprirozenost: { gv: 'c14', tgt: 'random', tn: "elixír Harmonie", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  endriushublicius: { gv: 'c19', tgt: 'random', tn: "nebeský krejčí", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  valuriagulopi: { gv: 'c22', tgt: 'random', tn: "šupina Větrného leviatana", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  marcellusvetrokral: { gv: 'c01', tgt: 'random', tn: "peří Zklidňujícího harpyje", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  octavianushusty: { gv: 'c07', tgt: 'random', tn: "peří Vzdušného gryfa", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  seraphinaoblacna: { gv: 'c12', tgt: 'random', tn: "Závažový amulet", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  lirielvzdusna: { gv: 'c13', tgt: 'random', tn: "amulet pevnosti", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  draveniusvyskovy: { gv: 'c33', tgt: 'random', tn: "výškový elixír", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  calistajiskriva: { gv: 'c06', tgt: 'random', tn: "stínový závoj", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  tiberiuspevny: { gv: 'c31', tgt: 'random', tn: "místo s klidným vzduchem", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  aureliamlzna: { gv: 'c35', tgt: 'random', tn: "vzácná bylinka", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} },
  cassianvetrosecny: { gv: 'c37', tgt: 'random', tn: "způsob, jak pomoci zvířatům", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} } });
// v63: nová NPC karta Rytíř Pred z Bittu (jen Oblačné město; texty doslova z karty, včetně překlepů)
CL_NPC.push(
  { id: "rytirpredzbittu", name: "Rytíř Pred z Bittu", img: 'assets/cloud/npc_rytirpredzbittu.webp', por: 'assets/cloud/npc_rytirpredzbittu_p.webp',
    quote: "„Právě jsem dorazil porazit oblačníka Hektoria , aby každé věiděl, kdo je tady nej. Jenže ten dracan se schovámej za hradbama pod sukní svý starý. Pojď se mnou tvář před hradby jeho jméno, ať ho vyprovokujem.“",
    q: { A: { good: "Hektorius je vyprovokován a vyjde před hradby. Čeká tě čestný souboj, který vstoupí do legend.", bad: "Hektorius odmítne vyjít a schová se ještě hlouběji. Lidé se ti smějí i za zády." },
      B: { good: "Tvůj výzva je tak ostrá, že i jeho matka zrudne. Hektorius vyleze, aby bránil svou čest.", bad: "Přeháníš to a urazíš jeho matku. Stráže tě zatknou a odnese tě buřičková klec." },
      C: { good: "Slož báseň, která rozezvučí celé náměstí a Hektoriovo jméno zní z každých úst.", bad: "Báseň je tak špatná, že i vítr pláče. Oblačníci tě vypískají z náměstí." } },
    qt: { A: "Hrdinský úkol", B: "Provokační úkol", C: "Proslulý úkol" },
    done: "Ať už Hektorius vyjde, nebo ne, Rytíř Před z Bittu zůstane nejhlasitější postavou dne. Sláva, respekt... a možná i pár modřin." });
Object.assign(CL_QMETA, {
  rytirpredzbittu: { gv: 'c15', tgt: 'random', tn: "Hektorius před hradbami", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} } });
// v72: nová NPC karta Elfský knihovník (POUZE Oblačné město; texty doslova z karty)
CL_NPC.push(
  { id: "elfskyknihovnik", name: "Elfský knihovník", img: 'assets/cloud/npc_elfskyknihovnik.webp', por: 'assets/cloud/npc_elfskyknihovnik_p.webp',
    quote: "„Ach, poutníče... prosím, neruš mě.\nMám zde jistý problém, který se týká královského archivu a... ehm... mé osobní minulosti.\nChtěl jsem si užít s ručko... teda zavzpomínat na lásku a radost.\nJenže tu knihu si právě vyžádal samotný královský archivář!\nA jestli tu fotografii najde, přijdu nejen o zaměstnání, ale patrně i o poslední zbytky důstojnosti.\nTakže... mohl bys mi pomoci? A prosím tě, neotvírej třetí polici zleva.“",
    q3: {
      A: "Dostaň se do uzavřeného oddělení knihovny, najdi správnou botanickou knihu a získej fotografii.",
      B: "Přesvědč knihovníka, aby ti prozradil, kterou knihu hledáš. Musíš mu zároveň slíbit, že o jeho dávné lásce nepadne ani slovo.",
      C: "Zjisti, ve které knize je fotografie ukrytá. Prozkoumej stopy, poznámky a podivné výpůjční záznamy. Odhal také, proč je třetí police zleva tak přísně zakázaná."
    },
    q3s: {
      A: "Proklouzl jsi kolem stráží uzavřeného oddělení, našel botanickou knihu a fotografii včas ukryl. Knihovník málem omdlel úlevou.",
      B: "Knihovník se červenal až za špičky uší, ale za tvé čestné slovo ti prozradil přesný titul svazku i číslo regálu.",
      C: "Podle poznámek a výpůjčních záznamů jsi odhalil správnou knihu – a raději rychle zavřel třetí polici zleva, než se někdo podíval."
    },
    q3f: {
      A: "Zakopl jsi o žebřík v uzavřeném oddělení a vzbudil pozornost hlídačů. Fotografie zůstala mezi stránkami.",
      B: "Knihovník zpanikařil, přitiskl si knihu k hrudi a zapřel, že by kdy jakoukoliv lásku znal.",
      C: "Ztratil jsi se v katalogu a omylem nakoukl do třetí police zleva. Ten pohled už nikdy nevymažeš z paměti."
    },
    qt: { A: "Bojový úkol", B: "Charismatický úkol", C: "Inteligentní úkol" },
    done: "Fotografie je v bezpečí, královský archivář nic nezjistil a třetí police zleva zůstává navždy zahalena tajemstvím." });
Object.assign(CL_QMETA, {
  elfskyknihovnik: { gv: 'c04', tgt: 'random', tn: "tajná fotografie v královském archivu", rw: {rep: [5, 8], gem: [1, 2]}, fail: {hp: -1} } });
CL_NPC.forEach(c => Object.assign(c, CL_QMETA[c.id]));
const CL_NPC_BY = {}; CL_NPC.forEach(c => { CL_NPC_BY[c.id] = c; });
// v49 předměty Obchodu (cloud_raw/v5/10–20; generováno z items49.json): t = stupeň (1 = +1, 2 = fialové +2, 3 = žluté legendární), cp = pro koho (T tank, B bojovník, M mág, D diplomat), lea = kožené (tankům poloviční bonus)
const CL_ITEMS = [
  {"id": "i11_0", "n": "Aegis Věčného Strážce", "st": "Tankové – Štít", "slot": "štít", "t": 2, "cp": "TB", "cpn": "Tanky a bojovníky", "lea": 0, "b": 2, "img": "assets/cloud/items/i11_0.webp"},
  {"id": "i11_1", "n": "Hromobijec", "st": "Tankové – Obouruční zbraň", "slot": "zbraň", "t": 2, "cp": "TB", "cpn": "Tanky a bojovníky", "lea": 0, "b": 2, "img": "assets/cloud/items/i11_1.webp"},
  {"id": "i11_2", "n": "Koruna Nezlomné Vůle", "st": "Tankové – Helma", "slot": "helma", "t": 2, "cp": "TB", "cpn": "Tanky a bojovníky", "lea": 0, "b": 2, "img": "assets/cloud/items/i11_2.webp"},
  {"id": "i11_3", "n": "Pakt Královských Rodů", "st": "Diplomatické – Šperk", "slot": "šperk", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i11_3.webp"},
  {"id": "i11_4", "n": "Plášť Purpurového Vyjednavače", "st": "Diplomatické – Zámožné šaty", "slot": "oděv", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i11_4.webp"},
  {"id": "i11_5", "n": "Stínová Kožená Zbroj", "st": "Kožená – Zbroj (lehká)", "slot": "oděv", "t": 2, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 2, "img": "assets/cloud/items/i11_5.webp"},
  {"id": "i11_6", "n": "Rukavice Mlčenlivého Stíhače", "st": "Kožená – Rukavice (lehká)", "slot": "rukavice", "t": 2, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 2, "img": "assets/cloud/items/i11_6.webp"},
  {"id": "i11_7", "n": "Kořenový Talisman Živlů", "st": "Magické – Talisman", "slot": "talisman", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i11_7.webp"},
  {"id": "i12_0", "n": "Bastionovo Kladivo", "st": "Tanková – Obouruční zbraň", "slot": "zbraň", "t": 2, "cp": "TB", "cpn": "Tanky a bojovníky", "lea": 0, "b": 2, "img": "assets/cloud/items/i12_0.webp"},
  {"id": "i12_1", "n": "Aegis Nezlomných", "st": "Tankový – Štít", "slot": "štít", "t": 2, "cp": "T", "cpn": "Tanky", "lea": 0, "b": 2, "img": "assets/cloud/items/i12_1.webp"},
  {"id": "i12_2", "n": "Pečeť Železného Paktu", "st": "Diplomatický – Prsten", "slot": "šperk", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i12_2.webp"},
  {"id": "i12_3", "n": "Šaty Velvetských Rad", "st": "Diplomatické – Zámožné šaty", "slot": "oděv", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i12_3.webp"},
  {"id": "i12_4", "n": "Stínový Náramenník", "st": "Kožený – Náramenníky", "slot": "náramenníky", "t": 2, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 2, "img": "assets/cloud/items/i12_4.webp"},
  {"id": "i12_5", "n": "Rukavice Hadího Úderu", "st": "Kožené – Rukavice", "slot": "rukavice", "t": 2, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 2, "img": "assets/cloud/items/i12_5.webp"},
  {"id": "i12_6", "n": "Živý Tolmač", "st": "Magický – Hole", "slot": "hůl", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i12_6.webp"},
  {"id": "i12_7", "n": "Amulet Kořenů", "st": "Magický – Talisman", "slot": "talisman", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i12_7.webp"},
  {"id": "i13_0", "n": "Hůl Prastarého Háje", "st": "Magické – Kouzelná hůl", "slot": "hůl", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i13_0.webp"},
  {"id": "i13_1", "n": "Talisman Živého Kořene", "st": "Magické – Talisman", "slot": "talisman", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i13_1.webp"},
  {"id": "i13_2", "n": "Štafy Mlžného Věďce", "st": "Magické – Kouzelná hole", "slot": "hůl", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i13_2.webp"},
  {"id": "i13_3", "n": "Maska Lesního Ducha", "st": "Magické – Maska", "slot": "maska", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i13_3.webp"},
  {"id": "i13_4", "n": "Kniha Ztracených Zaříkadel", "st": "Magické – Kouzelná kniha", "slot": "kniha", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i13_4.webp"},
  {"id": "i13_5", "n": "Rouche Věčného Koloběhu", "st": "Magické – Roucho", "slot": "oděv", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i13_5.webp"},
  {"id": "i13_6", "n": "Prsten Měsíční Harmonie", "st": "Magické – Šperk", "slot": "šperk", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i13_6.webp"},
  {"id": "i13_7", "n": "Boty Kroku Stínů", "st": "Magické – Obuv", "slot": "obuv", "t": 2, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i13_7.webp"},
  {"id": "i14_0", "n": "Náramky Hedvábné Výmluvy", "st": "Diplomatické – Náramky", "slot": "náramky", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i14_0.webp"},
  {"id": "i14_1", "n": "Náhrdelník Stříbrného Jazyka", "st": "Diplomatické – Šperk", "slot": "šperk", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i14_1.webp"},
  {"id": "i14_2", "n": "Zámožné Roucho Dvora", "st": "Diplomatické – Zámožné šaty", "slot": "oděv", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i14_2.webp"},
  {"id": "i14_3", "n": "Klobouk Moudrých Rad", "st": "Diplomatické – Klobouk", "slot": "klobouk", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i14_3.webp"},
  {"id": "i14_4", "n": "Rukavice Urozeného Paktu", "st": "Diplomatické – Rukavice", "slot": "rukavice", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i14_4.webp"},
  {"id": "i14_5", "n": "Pevná Obuv Královských Poslů", "st": "Diplomatické – Obuv", "slot": "obuv", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i14_5.webp"},
  {"id": "i14_6", "n": "Opasek Pečetě Dohod", "st": "Diplomatické – Pásek", "slot": "pásek", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i14_6.webp"},
  {"id": "i14_7", "n": "Prsten Vznešené Přízně", "st": "Diplomatické – Šperk", "slot": "šperk", "t": 2, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i14_7.webp"},
  {"id": "i15_0", "n": "Stínový Kožený Zbroj", "st": "Kožená zbroj – Vesta", "slot": "oděv", "t": 1, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 1, "img": "assets/cloud/items/i15_0.webp"},
  {"id": "i15_1", "n": "Rukavice Stínové Záře", "st": "Kožená zbroj – Rukavice", "slot": "rukavice", "t": 1, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 1, "img": "assets/cloud/items/i15_1.webp"},
  {"id": "i15_2", "n": "Náramenníky Bleskového Sokola", "st": "Kožená zbroj – Náramenníky", "slot": "náramenníky", "t": 1, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 1, "img": "assets/cloud/items/i15_2.webp"},
  {"id": "i15_3", "n": "Zápěstní Chrániče Šelmy", "st": "Kožená zbroj – Náramky", "slot": "náramky", "t": 1, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 1, "img": "assets/cloud/items/i15_3.webp"},
  {"id": "i15_4", "n": "Pás Stínové Lišky", "st": "Kožená zbroj – Pásek", "slot": "pásek", "t": 1, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 1, "img": "assets/cloud/items/i15_4.webp"},
  {"id": "i15_5", "n": "Kalhoty Tichého Kroku", "st": "Kožená zbroj – Kalhoty", "slot": "kalhoty", "t": 1, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 1, "img": "assets/cloud/items/i15_5.webp"},
  {"id": "i15_6", "n": "Boty Nočního Lovce", "st": "Kožená zbroj – Boty", "slot": "obuv", "t": 1, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 1, "img": "assets/cloud/items/i15_6.webp"},
  {"id": "i15_7", "n": "Vázání Stínového Pouta", "st": "Kožená zbroj – Úvazy", "slot": "úvazy", "t": 1, "cp": "TB", "cpn": "Tanky a bojovníky (tankům jen poloviční bonus)", "lea": 1, "b": 1, "img": "assets/cloud/items/i15_7.webp"},
  {"id": "i16_0", "n": "Hůl Prvotního Plamene", "st": "Magické – Kouzelná hůl", "slot": "hůl", "t": 1, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i16_0.webp"},
  {"id": "i16_1", "n": "Talisman Věčné Rovnováhy", "st": "Magické – Talisman", "slot": "talisman", "t": 1, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i16_1.webp"},
  {"id": "i16_2", "n": "Kniha Ztracené Moudrosti", "st": "Magické – Kouzelná kniha", "slot": "kniha", "t": 1, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i16_2.webp"},
  {"id": "i16_3", "n": "Roucho Přírodní Harmonie", "st": "Magické – Roucho", "slot": "oděv", "t": 1, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i16_3.webp"},
  {"id": "i16_4", "n": "Štáf Zářivých Hvězd", "st": "Magické – Kouzelná hůl", "slot": "hůl", "t": 1, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i16_4.webp"},
  {"id": "i16_5", "n": "Prsten Astrálního Klidu", "st": "Magické – Šperk", "slot": "šperk", "t": 1, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i16_5.webp"},
  {"id": "i16_6", "n": "Maska Ducha Přírody", "st": "Magické – Maska", "slot": "maska", "t": 1, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i16_6.webp"},
  {"id": "i16_7", "n": "Boty Kroku Větru", "st": "Magické – Obuv", "slot": "obuv", "t": 1, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i16_7.webp"},
  {"id": "i17_0", "n": "Náramek Hedvábné Výmluvy", "st": "Diplomatické – Náramek", "slot": "náramky", "t": 1, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i17_0.webp"},
  {"id": "i17_1", "n": "Náhrdelník Stříbrného Jazyka", "st": "Diplomatické – Šperk", "slot": "šperk", "t": 1, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i17_1.webp"},
  {"id": "i17_2", "n": "Roucho Královského Dvora", "st": "Diplomatické – Zámožné šaty", "slot": "oděv", "t": 1, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i17_2.webp"},
  {"id": "i17_3", "n": "Klobouk Moudrých Rad", "st": "Diplomatické – Klobouk", "slot": "klobouk", "t": 1, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i17_3.webp"},
  {"id": "i17_4", "n": "Rukavice Urozeného Paktu", "st": "Diplomatické – Rukavice", "slot": "rukavice", "t": 1, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i17_4.webp"},
  {"id": "i17_5", "n": "Boty Královských Poslů", "st": "Diplomatické – Obuv", "slot": "obuv", "t": 1, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i17_5.webp"},
  {"id": "i17_6", "n": "Pásek Pečetě Dohod", "st": "Diplomatické – Pásek", "slot": "pásek", "t": 1, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i17_6.webp"},
  {"id": "i17_7", "n": "Prsten Vznešené Přízně", "st": "Diplomatické – Prsten", "slot": "šperk", "t": 1, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 1, "img": "assets/cloud/items/i17_7.webp"},
  {"id": "i10_0", "n": "Epický kouřový meč", "st": "Zbraň", "slot": "zbraň", "t": 2, "cp": "TB", "cpn": "Tanky a bojovníky", "lea": 0, "b": 2, "img": "assets/cloud/items/i10_0.webp"},
  {"id": "i18_0", "n": "Meč Věčného Přísahu", "st": "Legendární – Meč", "slot": "zbraň", "t": 3, "cp": "TB", "cpn": "Tanky a bojovníky", "lea": 0, "b": 3, "img": "assets/cloud/items/i18_0.webp", "x": {"cha": 1}},
  {"id": "i19_0", "n": "Hůl Prastaré Harmonie", "st": "Legendární – Hůl", "slot": "hůl", "t": 3, "cp": "M", "cpn": "Magické postavy", "lea": 0, "b": 3, "img": "assets/cloud/items/i19_0.webp", "x": {"roll": 1}},
  {"id": "i20_0", "n": "Prsten Vznešené Přízně", "st": "Legendární – Prsten", "slot": "šperk", "t": 3, "cp": "D", "cpn": "Diplomatické postavy", "lea": 0, "b": 2, "img": "assets/cloud/items/i20_0.webp", "x": {"gem": 2}}];
const CL_ITEM_BY = Object.fromEntries(CL_ITEMS.map(i => [i.id, i]));
const CL_TIER = { 1: { cost: 2, lv: 0, rep: 0, n: '+1', c: 'tier1' }, 2: { cost: 5, lv: 5, rep: 20, n: 'fialové +2', c: 'tier2' }, 3: { cost: 10, lv: 8, rep: 40, n: 'legendární (žluté)', c: 'tier3' } };
const CL_ITEM_MAX = 3; // nejvýš 3 předměty na hrdinu, každý v jiném slotu
const CL_RGRP = { tank: 'T', assassin: 'B', hunter: 'B', fighter: 'B', diplomat: 'D', mage: 'M', vampire: 'MD', hybrid: 'BMD', demigod: 'BM' };
const clGrp = p => CL_RGRP[roleOf(p)] || 'B';
const clItemFits = (p, it) => [...clGrp(p)].some(g => it.cp.includes(g));
const clItemB = (p, it) => !clItemFits(p, it) ? 0 : (clGrp(p) === 'T' && it.lea ? it.b / 2 : it.b); // kožené: tank jen polovinu
const clItems = p => ((p && p.clit) || []).map(id => CL_ITEM_BY[id]).filter(Boolean);
function clItemStat(p, s) { const its = clItems(p); if (!its.length) return 0; const main = mainStatOf(p); let n = 0;
  if (s === main) n += Math.floor(its.reduce((a, it) => a + clItemB(p, it) + ((it.x && it.x.roll) || 0), 0));
  its.forEach(it => { if (it.x && it.x[s]) n += it.x[s]; }); return n; }
const clLevel = p => Math.min(MAX_LEVEL, 1 + ((p && p.qdone) || 0)); // úroveň = 1 + splněné úkoly
function clBuyWhy(p, it) { const T = CL_TIER[it.t], its = clItems(p), lv = p.level || 1, rep = p.rep || 0;
  return !clItemFits(p, it) ? 'Tenhle předmět tvému hrdinovi nesedí.' : its.some(x => x.id === it.id) ? 'Tenhle předmět už máš.'
    : its.length >= equipMaxOf(p) ? `Uneseš nejvýš ${equipMaxOf(p)} předmětů.` : its.some(x => x.slot === it.slot) ? `Slot „${it.slot}“ už máš obsazený.`
    : lv < T.lv ? `Potřebuješ úroveň ${T.lv}+ (máš ${lv}).` : rep < T.rep ? `Potřebuješ ${T.rep} % reputace (máš ${rep} %).` : (p.gems || 0) < (T.gem || T.cost) ? `Stojí ${T.gem || T.cost} 💎 (máš ${p.gems || 0}).` : null; } // v58 předměty za 💎
const clItemTxt = (p, it) => { const b = clItemB(p, it); return `${STAT_NAME[mainStatOf(p)]} +${b % 1 ? (Math.floor(b) || '') + '½' : b}${b !== it.b ? ' (tank z kůže jen půlku)' : ''}${it.x && it.x.cha ? ', +1 Charisma' : ''}${it.x && it.x.roll ? ', +1 k hodu' : ''}${it.x && it.x.gem ? `, +${clRingGem(it)} 💎 každé kolo` : ''}`; };

// ---------- pravidla režimu ----------
const CL_START = 'staA';
const CL_RULES = { GOLD_PER_GEM: 2, BAD_BONUS: 1, QUEST_XP: 5, WIN_LEVEL: MAX_LEVEL }; // v52c: úrovně jako v klasice (zkušenosti); úkol z NPC karty = reputace + 🪙 + 5 zkušeností // k doladění: drahokamy z karet = 2 🪙, zlá cesta +1 🪙, vítězí první na úrovni 10
const CL_UNIQ = ['zbrojmistr', 'knihovna', 'spolecensky', 'lazne'];
const CL_UNAME = { zbrojmistr: 'Zbrojmistr', knihovna: 'Knihovna', spolecensky: 'Společenská událost', lazne: 'Lázně' };
const CL_UICON = { zbrojmistr: '⚔️', knihovna: '📚', spolecensky: '🎭', lazne: '♨️' };
const CL_UDESC = { zbrojmistr: 'Trénink Boje a Obrany a obchod s předměty Oblačného města.', knihovna: 'Trénink Inteligence.', spolecensky: 'Ples, hostina, salón – trénink Charismatu.', lazne: 'Místo krčmy: horké prameny, léčení a odpočinek.' };
const CL_TGT_KEY = { zbrojmistr: 'zbrojmistr', knihovna: 'knihovna', spolecenska: 'spolecensky', lazne: 'krcma' }; // v52c: Lázně = klasická krčma v oblačném kabátě
const CL_QN = { A: 'Bojový úkol', B: 'Charismatický úkol', C: 'Inteligentní úkol' };
const CL_KIND = { A: 'boj', B: 'charisma', C: 'magie' };
const CL_NO_SEARCH = new Set(['tracks']); // v52c Prozkoumat jako v klasice, jen bez stop bossů (bossové zatím nejsou)
Object.assign(ASSETS, { cl_map: 'assets/cloud/map.webp', cl_zbrojmistr: 'assets/cloud/act_zbrojmistr.webp', cl_knihovna: 'assets/cloud/act_knihovna.webp', cl_spolecensky: 'assets/cloud/act_spolecenska.webp', cl_lazne: 'assets/cloud/act_lazne.webp', cl_mount: 'assets/cloud/act_mount.webp' });
const CL_AIMG = { zbrojmistr: 'cl_zbrojmistr', clshop: 'cl_zbrojmistr', /* v78: knihovna + spolecensky → nové act_* obrázky */ lazne: 'cl_lazne', krcma: 'cl_lazne', mount: 'cl_mount' };
// NPC karty Oblačného města ve formátu klasických NPC karet: 6 voleb = cesta A/B/C (Boj / Charisma / Magie) × Dobrá / Zlá karma (texty doslova)
const CL_NPC_CARDS = CL_NPC.map(c => { const ch = {};
  if (c.q3) {
    ['A', 'B', 'C'].forEach(P => {
      const key = CL_KIND[P];
      ch[key] = { kind: key, mode: 'dice', qtitle: c.qt ? c.qt[P] : CL_QN[P], text: c.q3[P],
        success: (c.q3s && c.q3s[P]) || `${c.name} ti svěřuje úkol – vyraz na cestu!`,
        fail: (c.q3f && c.q3f[P]) || 'Tentokrát to nevyšlo – úkol ti nesvěřil.',
        quest: { targets: [c.tgt], goal: `${c.name} – ${c.qt ? c.qt[P] : CL_QN[P]}`, task: c.q3[P], gp: false, cl: c.id, path: P, kr: 'good' } };
    });
  } else {
    [['good', '☀️ Dobrá karma', 1], ['bad', '🌑 Zlá karma', -1]].forEach(([kr, lab, k]) => ['A', 'B', 'C'].forEach(P => {
      const key = CL_KIND[P] + (kr === 'bad' ? '_zla' : '');
      ch[key] = { kind: CL_KIND[P], mode: 'dice', qtitle: lab + (c.qt ? ' · ' + c.qt[P] : ''), text: c.q[P][kr], karma: k,
        success: `${c.name} ti svěřuje úkol – vyraz na cestu!`, fail: 'Tentokrát to nevyšlo – úkol ti nesvěřil.',
        quest: { targets: [c.tgt], goal: `${c.name} – ${c.qt ? c.qt[P] : CL_QN[P]}${kr === 'bad' ? ' (zlá karma)' : ''}`, task: c.q[P][kr], gp: false, cl: c.id, path: P, kr } };
    }));
  }
  return { id: 'cl_' + c.id, cl: c.id, name: c.name, title: `Zadavatel sídlí: ${CL_BY[c.gv] ? CL_BY[c.gv].n : '?'}`, image: c.img, story: c.quote, choices: ch, special: `📜 <b>Dokončení úkolu:</b> ${c.done}` };
});
const CLASSIC_MAP = { places: PLACES.slice(), edges: window.GS_EDGES, sea: window.GS_SEA };
const CLASSIC_NPC = NPC.slice();
let mapMode = 'classic';
// v52c (Kája t1307u): ostrovy mají klasické typy (města, vesnice, divočina) a klasické rozdělení schopností lokací
const CL_TYPE = { staA: 'city', staB: 'city', c01: 'city', c04: 'city', c05: 'city', c06: 'city', c07: 'city', c08: 'city', c12: 'city', c19: 'city', c20: 'city', c42: 'city',
  c02: 'village', c03: 'village', c09: 'village', c10: 'village', c15: 'village', c16: 'village', c18: 'village', c22: 'village', c23: 'village', c27: 'village', c28: 'village', c29: 'village', c30: 'village', c31: 'village', c37: 'village', c38: 'village',
  c11: 'mountain', c13: 'mountain', c33: 'mountain', c41: 'mountain', c26: 'ruin', c32: 'ruin', c35: 'ruin', c17: 'other',
  c14: 'forest', c21: 'forest', c24: 'forest', c25: 'forest', c34: 'forest', c36: 'forest', c39: 'forest', c40: 'forest' };
const CL_IC = { staA: '🛬', staB: '🛬', c09: '🏟️', c13: '💧', c17: '🎉', c20: '🎈', c22: '🔭', c26: '⚰️', c37: '🦁', c41: '💎', c42: '🗼' };
const CL_MUST = ['mount', 'zbrojmistr', 'knihovna', 'spolecensky', 'krcma', 'trziste', 'kovarna'];
function clAbilities() { const res = rollAbilities(); // klasické rozdělení schopností měst a vesnic (rollAbilities nad oblačnou mapou)
  CL_MUST.forEach(k => { if (!Object.values(res).some(l => l.includes(k))) { const c = pick(Object.keys(res).filter(id => BY_ID[id].type === (k === 'krcma' || k === 'trziste' ? 'village' : 'city'))); if (c) res[c] = res[c].concat(k); } });
  Object.keys(res).forEach(id => { if (['city', 'village'].includes(BY_ID[id].type) && !res[id].includes('prace')) res[id] = res[id].concat('prace'); }); // v60: Zbrojmistr jen trénuje (obchod zrušen), práce ve všech vesnicích a městech
  shuffle(Object.keys(res).filter(id => BY_ID[id].type === 'city' && id !== 'staA' && id !== 'staB')).slice(0, CL54.KONKLAVE_N).forEach(id => { res[id] = res[id].concat('konklave'); }); // v54 Konkláve ve 2 městech
  return res; }
const clAt = k => S && S.abilities ? Object.keys(S.abilities).filter(id => (S.abilities[id] || []).includes(k)) : [];
const clUniqAt = k => clAt(k === 'lazne' ? 'krcma' : k)[0] || null;
const clUniqOf = () => null;
const clSig = () => 'cloud';
function clPlaces() { return CL_ISLES.map(i => { const type = CL_TYPE[i.id] || 'forest';
  return { id: i.id, name: i.sta ? i.n + (i.sta === 'A' ? ' (západ)' : ' (východ)') : i.n, type, x: i.x, y: i.y, cloud: 1, ic: CL_IC[i.id],
    tl: TYPE_LABEL[type] + ' · oblačný ostrov', desc: '' }; }); }
const CL_MOUNT_SKIN = [ // v52c létací mounti Oblačného města místo klasických (kůň, pštros, kanec, nosorožec) – mechanika jako v klasice
  { n: 'Netopýrokočka Fialka', img: 'assets/cloud/mount1.webp', tok: 'assets/cloud/mount1.webp' },
  { n: 'Axolotlí drak Růženka', img: 'assets/cloud/mount2.webp', tok: 'assets/cloud/mount2.webp' },
  { n: 'Mamutopavouk Dupák', img: 'assets/cloud/mount3.webp', tok: 'assets/cloud/mount3.webp' },
  { n: 'Kolibřík Chapadlouš', img: 'assets/cloud/mount4.webp', tok: 'assets/cloud/mount4.webp' } ];
const CLASSIC_MOUNTS = JSON.parse(JSON.stringify(MOUNTS));
const CLASSIC_AB = { krcma: { name: ABILITIES.krcma.name, text: ABILITIES.krcma.text }, mount: { name: ABILITIES.mount.name, text: ABILITIES.mount.text } };
const CL_AB = { krcma: { name: 'Lázně', text: 'Horké prameny Oblačného města (místo krčmy): za 1Z vyléčí všechny životy. Bez peněz jen polovinu.' },
  mount: { name: 'Létající mount', text: ABILITIES.mount.text.replace('kůň, dvouhlavý pštros, kanec nebo lední nosorožec', CL_MOUNT_SKIN.map(m => m.n).join(', ').replace(/, ([^,]*)$/, ' nebo $1')).replace('Koupit mounta', 'Koupit létajícího mounta').replace('Každý tah přidá 1 krok navíc: 3 lokace', 'Každý tah přidá 2 kroky navíc: 4 lokace').replace('na konci 3. pochodu', 'na konci 4. pochodu') } };
function clWinCheck(p) { if (!S || S.over) return; queueMicrotask(() => { if (S && !S.over && isCloud()) declareWinner(p, `☁️ Oblačné město: první hrdina na úrovni ${p.level}.`); }); }
// přepne mapu a NPC balíček enginu (klasika ↔ oblaka) – mění obsah sdílených struktur na místě, takže zbytek enginu je stejný
function applyMap(mode) {
  const cl = mode === 'cloud', places = cl ? clPlaces() : CLASSIC_MAP.places, edges = cl ? CL_BRIDGES : CLASSIC_MAP.edges, sea = cl ? [] : CLASSIC_MAP.sea;
  PLACES.length = 0; places.forEach(p => PLACES.push(p));
  [BY_ID, ADJ, LADJ, SEA_ADJ].forEach(o => Object.keys(o).forEach(k => { delete o[k]; }));
  [SEA, MAINLAND, OFFSHORE, PORTS].forEach(s => s.clear());
  PLACES.forEach(p => { BY_ID[p.id] = p; ADJ[p.id] = new Set(); LADJ[p.id] = new Set(); SEA_ADJ[p.id] = []; });
  edges.forEach(([a, b]) => { ADJ[a].add(b); ADJ[b].add(a); LADJ[a].add(b); LADJ[b].add(a); });
  sea.forEach(([a, b]) => { ADJ[a].add(b); ADJ[b].add(a); SEA.add(a + '|' + b); SEA.add(b + '|' + a); SEA_ADJ[a].push(b); SEA_ADJ[b].push(a); });
  const st = [BY_ID.grimfort ? 'grimfort' : PLACES[0].id]; while (st.length) { const a = st.pop(); if (MAINLAND.has(a)) continue; MAINLAND.add(a); LADJ[a].forEach(b => st.push(b)); }
  PLACES.forEach(p => { if (!MAINLAND.has(p.id)) OFFSHORE.add(p.id); });
  sea.forEach(([a, b]) => [a, b].forEach(x => { if (MAINLAND.has(x)) PORTS.add(x); }));
  COASTS.length = 0; PLACES.forEach(p => { if (isCoast(p.id)) COASTS.push(p.id); });
  NPC.length = 0; (cl ? CL_NPC_CARDS : CLASSIC_NPC).forEach(c => NPC.push(c));
  Object.keys(NPC_BY_ID).forEach(k => { delete NPC_BY_ID[k]; }); NPC.forEach(c => { NPC_BY_ID[c.id] = c; });
  MAP_W = cl ? 1536 : 1600; MAP_H = cl ? 1024 : 895; START = cl ? CL_START : 'telgarion';
  const svg = $('paths'); if (svg) svg.setAttribute('viewBox', `0 0 ${MAP_W} ${MAP_H}`);
  const bd = $('board'); if (bd) bd.style.aspectRatio = MAP_W + '/' + MAP_H;
  document.body.classList.toggle('cloud-mode', cl);
  Object.keys(MOUNTS).forEach((k, i) => Object.assign(MOUNTS[k], cl ? CL_MOUNT_SKIN[i % CL_MOUNT_SKIN.length] : CLASSIC_MOUNTS[k])); // v52c létací mounti
  Object.assign(ABILITIES.krcma, cl ? CL_AB.krcma : CLASSIC_AB.krcma); clTextSwap(cl); /* v58 */ ABILITIES.mount.name = cl ? CL_AB.mount.name : CLASSIC_AB.mount.name; // v52c Lázně místo krčmy, létající mount
  mapMode = cl ? clSig() : 'classic';
}
// zajistí, že engine má načtenou mapu režimu rozehrané hry (načtení uložené hry, online host i host)
function ensureMap() { if (!S || !S.players) return false; const want = isCloud() ? clSig() : 'classic'; if (mapMode === want) return false;
  applyMap(isCloud() ? 'cloud' : 'classic'); const mi = $('map-img'); if (mi) mi.src = isCloud() ? ASSETS.cl_map : isFrozen() ? ASSETS.map_frozen : ASSETS.map;
  if ($('tokens')) buildBoard(); return true; }
function clNewGame() {
  applyMap('cloud'); mapMode = null; // mapa se po startu znovu vykreslí (ensureMap)
  S.abilities = clAbilities(); S.orcsOn = false; S.eventsOn = false; S.npcDeck = null; S.npcDiscard = []; S.bosses = {}; S.clg = {}; S.clt = {}; S.clKol = null;
  clAssignTeams(); // v57
  S.players.forEach(p => { p.loc = p.team === 'red' ? 'staB' : CL_START; p.rep = 0; p.qdone = 0; p.clit = []; p.gems = CL54.START_GEM; p.clu = []; });
  S.log = [];
  addLog('☁️ Oblačné město Kor’Merinlas! Výprava vyráží z Hlavního stanoviště. Hraje se jako klasický Grumpstone (pochody, akce lokací, souboje) – bez lodí, orků, karet událostí a bossů. Cíl: tvůj tým musí jako první ovládat ' + CL54.WIN_TERR + ' území se strážní věží a oblačníkem na stráži (Kolonizace = 1 akce + 2 💎).', true);
  addLog('🦅 Mounti jsou tu létající (Fialka, Růženka, Dupák, Chapadlouš): 4 pochody za kolo, ale stále nejvýš 2 akce lokací. Krčmy nahradily Lázně. Předměty: tržiště (diplomatické a magické) a kovárna (bojové a tankové); směnárna 4 🪙 ⇄ 1 💎 v obchodech.');
  addLog('🏛️ Konkláve (' + clAt('konklave').map(id => BY_ID[id].name).join(', ') + '): najmi oblačníky podle karet (bojoví, ještěří a magičtí 1. stupeň za 1 💎, 2. stupeň za 2 💎; léčitelé, diplomaté) – s sebou max. 2, na strážní věže kolik chceš. Každý hrdina začíná s ' + CL54.START_GEM + ' 💎.');
  addLog('Na konci každého tahu potkáš oblačníka s úkolem (NPC karta Oblačného města).');
  if (S.players.some(isAI)) addLog(`🤖 Počítačoví soupeři: ${S.players.filter(isAI).map(q => q.name).join(', ')} – obtížnost ${aiCfg().n}.`, true);
  addLog(`Kolo 1 – na tahu ${S.players[0].name}.`, true);
}
// cíle úkolu: pevný ostrov z karty, unikát (Zbrojmistr, Knihovna…) tam, kde letos leží, jinak náhodný obyčejný ostrov (makeQuest vybere 2–4 pochody daleko)
function clQuestTargets(targets, p) {
  const out = []; (targets || []).forEach(t => { const k = CL_TGT_KEY[t];
    if (k) clAt(k).forEach(id => { if (id !== p.loc) out.push(id); });
    else if (t !== 'random' && BY_ID[t] && t !== p.loc) out.push(t); });
  if (out.length) return out;
  return CL_ISLES.filter(i => !i.sta && !CL_NAMED.includes(i.id) && i.id !== p.loc).map(i => i.id);
}
const clRange = r => r[0] + rnd(r[1] - r[0] + 1);
function clRenderOffer(stg) {
  const f = S.npc.offer, c = CL_NPC_BY[f.cl], gv = c && BY_ID[c.gv];
  const box = el('div', 'npc-offer', `<div class="npc-offer-h">📜 Cestovní úkol: <b>${f.goal}</b><br><small>${f.task || ''}</small><br>🎯 Cíl: <b>${BY_ID[f.target].name}</b> (${f.dist} 🥾)${gv && c.gv !== f.target ? ' · pak zpět za zadavatelem: <b>' + gv.name + '</b>' : ''}</div>
    <div>Odměna po dokončení: <b>${CL54.NPC_REP} % reputace</b>, <b>${CL60.NPC_GOLD} 🪙</b>, <b>${CL60.NPC_GEM} 💎</b>, <b>${CL59.NPC_GB[0]}–${CL59.NPC_GB[1]} 🔷 GB</b> a <b>+${CL59.NPC_XP} ⭐ zkušeností</b>.</div>`);
  const row = el('div', 'npc-opts');
  const a = el('button', 'btn btn-gold', '📜 Přijmout úkol'); a.id = 'npc-quest-accept'; a.onclick = () => npcQuest(true);
  const d = el('button', 'btn btn-dark', '✖ Nechat být'); d.id = 'npc-quest-decline'; d.onclick = () => npcQuest(false);
  row.appendChild(a); row.appendChild(d); box.appendChild(row); stg.appendChild(box);
}
function clNpcQuest(accept, f, p, c) {
  if (accept) { p.quests = p.quests || [];
    p.quests.push({ id: Date.now() + '' + rnd(1000), npc: c.name, goal: f.goal, task: f.task, target: f.target, reward: {}, cl: f.cl, path: f.path, kr: f.kr, leg: 1 });
    addLog(`📜 ${p.name} přijal úkol „${f.goal}“ → ${BY_ID[f.target].name}.`);
    S.npc.res += `<div class="npc-res good">📜 Úkol přijat → 🎯 <b>${BY_ID[f.target].name}</b>. Cíl svítí na mapě; po splnění se vrať za zadavatelem.</div>`;
  } else { addLog(`📜 ${p.name} nechal úkol „${f.goal}“ být.`); S.npc.res += '<div class="npc-res neutral">✖ Úkol jsi nechal být.</div>'; }
}
function clCompleteQuests(p) {
  const here = (p.quests || []).filter(q => q.target === p.loc); if (!here.length) return '';
  return here.map(q => { const c = CL_NPC_BY[q.cl];
    if (!c) { p.quests = p.quests.filter(x => x !== q); return clGenericDone(p, q); } // v58 Cech úkolů: 1–2 💎 + 3–4 zk.
    if (q.leg !== 2 && c.gv && BY_ID[c.gv] && c.gv !== p.loc) { q.leg = 2; q.target = c.gv; q.goal = '✅ ' + c.name + ' – zpět pro odměnu';
      addLog(`🎯 ${p.name} splnil na místě úkol pro ${c.name} (${BY_ID[p.loc].name}) – teď se vrací za zadavatelem na ${BY_ID[c.gv].name}.`);
      return `<div class="quest-done">🎯 <b>Úkol na místě splněn:</b> ${q.task || ''} <small>(${c.name})</small><br>Teď se vrať za zadavatelem na <b>${BY_ID[c.gv].name}</b> – tam dostaneš odměnu.</div>`; }
    p.quests = p.quests.filter(x => x !== q);
    const rep = CL54.NPC_REP, gbN = clRange(CL59.NPC_GB), gemN = CL60.NPC_GEM, goldN = CL60.NPC_GOLD; // v60: 5 🪙 + 2 💎 // v59: 1–2 💎 NEBO 2–3 🪙 (náhodně 50/50) + 1–2 GB + 4 zk.
    p.rep = Math.min(100, (p.rep || 0) + rep); p.gold += goldN; p.gems = (p.gems || 0) + gemN; addGp(p, gbN); p.qdone = (p.qdone || 0) + 1;
    const gainTxt = [`+${rep} % reputace`, `+${goldN} 🪙`, `+${gemN} 💎`, `+${gbN} 🔷 GB`, `+${CL59.NPC_XP} ⭐ zk.`];
    addLog(`✅ ${p.name} dokončil úkol pro ${c.name}: ${gainTxt.join(', ')}.`, true);
    const xu = addXp(p, CL59.NPC_XP);
    return `<div class="quest-done">✅ <b>Úkol dokončen – ${c.name}</b><br><small>${c.done}</small><br>Odměna: <b>${gainTxt.join(' · ')}</b>${xu}</div>`;
  }).join('');
}
// v54: clRoundIncome je níže (prsten, diplomat +1 💎, léčitel +4 ❤️)
function clDecorateCard(c, p) {
  const stt = c.querySelector('.stats'); if (stt) stt.insertAdjacentHTML('beforeend', `<span class="cl-rep" title="Reputace v Oblačném městě (fialové předměty od 20 %, žluté od 40 %)">🏅 ${p.rep || 0} %</span>`);
  if (stt) stt.insertAdjacentHTML('beforeend', '<span class="cl-gem" title="Drahokamy (1 💎 = ' + CL54.GEM_GOLD + ' 🪙): Konkláve, strážní věž, Kolonizace">💎 ' + (p.gems || 0) + '</span><span class="cl-terrn" title="Území tvého týmu se strážní věží a oblačníkem na stráži – vítězí ' + CL54.WIN_TERR + ' (bez věže nebo oblačníka se nepočítá)">🗼 ' + clTeamCount(p) + '/' + CL54.WIN_TERR + '</span>'); // v54
  if (clComp(p).length) { const hb = c.querySelector('.hpbar'); if (hb) hb.insertAdjacentHTML('afterend', '<div class="cl-comp" title="Společníci (max. ' + CL54.CARRY + ')">' + clComp(p).map(u => clUnitChip(u)).join('') + '</div>'); } // v54 společníci
  c.querySelectorAll('.quests .q').forEach((d, k) => { const q = (p.quests || [])[k], sm = d.querySelector('small'); if (q && q.cl && sm) sm.textContent = '(' + (distances(p.loc)[q.target] ?? '?') + ' 🥾 · ' + (q.leg === 2 ? 'zpět pro odměnu' : 'cíl úkolu') + ')'; });
  // v76.1: předměty Oblačného města se teď vykreslují přímo v políčkách Nasazeno / Brašna v inventoryHTML()
}
ABILITIES.lazne = { name: 'Lázně', img: 'cl_lazne', cloudOnly: true, text: 'Místo krčmy: za 1 🪙 tě vyléčí do plna, bez peněz jen polovinu životů.',
  req: p => p.hp >= MAX_HP ? 'Máš plné životy.' : null,
  apply: p => { const b = p.hp;
    if (p.gold >= 1) { p.gold -= 1; p.hp = MAX_HP; return { log: `si odpočinul v Lázních (−1 🪙, ❤️ ${b} → ${p.hp})`, html: `♨️ Horké prameny a oblačné ručníky. Životy ${b} → <b>${p.hp}</b>, zaplaceno 1 🪙.` }; }
    p.hp = Math.min(MAX_HP, p.hp + MAX_HP / 2); return { log: `se bez peněz ohřál u pramene v Lázních (❤️ ${b} → ${p.hp})`, html: `♨️ Lazebník tě pustil jen k chladnějšímu prameni. Životy ${b} → <b>${p.hp}</b> (bez peněz jen polovina).` }; } };
// ===== v54 (Kája t1309u): bez lodí a cechu rytířů · Konkláve a oblačníci · strážní věže · kolonizace · vítězí tým s 8 územími =====
const CL54 = { WIN_TERR: 8, KOLON_GEM: 2, VEZ_GEM: 2, GEM_GOLD: 4, START_GEM: 4, KILL_GB: 2, TOWER_GB: 1, NPC_REP: 5, NPC_GB: 1, GB_ITEM: 10, CARRY: 2, DIPL_GEM: 1, HEAL_HP: 4, KONKLAVE_N: 2, NPC_GEM: 1, TERR_GOLD: 1 }; // k doladění (viz NOTES # v54)
const CL_US = { sh: 12, hp: 14, deff: [2, 3, 2], atk: [5, 6, 6] }; // oblačník = boss 2. stupně (stejné hodnoty jako rytíři cechu / ledoví bossové 2. stupně)
const CL_TS = { sh: 16, hp: 14, deff: [3, 3, 3], atk: [5, 5, 6] }; // strážní věž = boss 2. stupně (víc štítů, slabší útok)
const CL_UT = {
  bojovy: { n: 'Bojový oblačník', ic: '⚔️', gem: 2, focus: ['combat'], txt: 'Obránce území – vysaď ho na strážní věž.' },
  magicky: { n: 'Magický oblačník', ic: '🔮', gem: 2, focus: ['magic'], txt: 'Obránce území – vysaď ho na strážní věž.' },
  diplomaticky: { n: 'Diplomatický oblačník', ic: '💬', gem: 3, focus: ['charisma'], txt: 'Jako společník +1 💎 každé kolo.' },
  lecitel: { n: 'Oblačník léčitel', ic: '✚', gem: 3, focus: ['magic'], txt: 'Jako společník +4 ❤️ každé kolo.' } };
const CL_UPOR = [ // portréty oblačníků: [id, typ, jméno, obrázek] – o_* z archu 15 portrétů (t1309u), u_* ze starších archů (6 + 2 + 4 + 2 leopardí)
  ['o_01', 'bojovy', 'Kladivák Hromoš', 'assets/cloud/o_01.webp'], ['o_02', 'bojovy', 'Dýkařka Šíma', 'assets/cloud/o_02.webp'], ['o_03', 'bojovy', 'Plechový strážce Bran', 'assets/cloud/o_03.webp'],
  ['o_04', 'magicky', 'Věštec Fialoun', 'assets/cloud/o_04.webp'], ['o_05', 'bojovy', 'Dvojkladivnice Bára', 'assets/cloud/o_05.webp'], ['o_06', 'bojovy', 'Nožík Šála', 'assets/cloud/o_06.webp'],
  ['o_07', 'diplomaticky', 'Dvouhlavý vyslanec', 'assets/cloud/o_07.webp'], ['o_08', 'lecitel', 'Mechanik Cvaky', 'assets/cloud/o_08.webp'], ['o_09', 'diplomaticky', 'Kancléř Purpur', 'assets/cloud/o_09.webp'],
  ['o_10', 'magicky', 'Mág Modroočko', 'assets/cloud/o_10.webp'], ['o_11', 'lecitel', 'Kněžka Lilien', 'assets/cloud/o_11.webp'], ['o_12', 'lecitel', 'Bylinkář Kořínek', 'assets/cloud/o_12.webp'],
  ['o_13', 'lecitel', 'Lektvarník Bublin', 'assets/cloud/o_13.webp'], ['o_14', 'diplomaticky', 'Vyjednavač Smaragd', 'assets/cloud/o_14.webp'], ['o_15', 'magicky', 'Hvězdopravec Mračík', 'assets/cloud/o_15.webp'],
  ['u_01', 'lecitel', 'Bylinkářka Selvi', 'assets/cloud/u_01.webp'], ['u_02', 'lecitel', 'Lektvarník Oberon', 'assets/cloud/u_02.webp'], ['u_03', 'magicky', 'Mág Zirvaal', 'assets/cloud/u_03.webp'],
  ['u_04', 'bojovy', 'Kladivnice Brunka', 'assets/cloud/u_04.webp'], ['u_05', 'bojovy', 'Dýkař Šklíba', 'assets/cloud/u_05.webp'], ['u_06', 'diplomaticky', 'Bratři vyjednavači', 'assets/cloud/u_06.webp'],
  ['u_07', 'bojovy', 'Kladivník Bumbal', 'assets/cloud/u_07.webp'], ['u_08', 'bojovy', 'Zlodějka Pirka', 'assets/cloud/u_08.webp'], ['u_09', 'diplomaticky', 'Čajový vyslanec Ellio', 'assets/cloud/u_09.webp'],
  ['u_10', 'lecitel', 'Mechanik Šroubek', 'assets/cloud/u_10.webp'], ['u_11', 'bojovy', 'Strážce Gorm', 'assets/cloud/u_11.webp'], ['u_12', 'magicky', 'Hvězdář Ophir', 'assets/cloud/u_12.webp'],
  ['u_13', 'bojovy', 'Kovář Durmak', 'assets/cloud/u_13.webp'], ['u_14', 'bojovy', 'Šplhavka Nessa', 'assets/cloud/u_14.webp'], ['u_15', 'bojovy', 'Rytíř Oblačné stráže', 'assets/cloud/u_15.webp'],
  ['u_16', 'magicky', 'Arcimág Thalos', 'assets/cloud/u_16.webp'], ['u_17', 'diplomaticky', 'Dvorní dáma Seraphine', 'assets/cloud/u_17.webp'], ['u_18', 'magicky', 'Čarodějka Ilvi', 'assets/cloud/u_18.webp'],
  ['u_19', 'bojovy', 'Ještěří strážce Kessar', 'assets/cloud/u_19.webp'], ['u_20', 'bojovy', 'Ještěří kopinice Ssaya', 'assets/cloud/u_20.webp'] ];
const CL_UPOR_BY = Object.fromEntries(CL_UPOR.map(x => [x[0], x]));
Object.assign(ASSETS, { cl_konklave: 'assets/cloud/act_konklave.webp', cl_vez: 'assets/cloud/act_vez.webp', cl_kolon: 'assets/cloud/act_kolonizace.webp', cl_hlidka: 'assets/cloud/act_hlidka.webp' });
Object.assign(CL_AIMG, { konklave: 'cl_konklave', clvez: 'cl_vez', clkolon: 'cl_kolon' }); // Útok na území: bez obrázku (ikona 🏴), dodaný obrázek nemáme
const clRows = s => ({ combat: { deff: s.deff, atk: s.atk }, magic: { deff: s.deff, atk: s.atk }, charisma: { deff: s.deff, atk: s.atk } });
CL_UPOR.forEach(([pid, t, n, img]) => { const T = CL_UT[t];
  BOSS_BY_ID['clu_' + pid] = { id: 'clu_' + pid, name: n, tier: 2, clUnit: t, focus: T.focus, evil: false, loc: null, sh: CL_US.sh, hp: CL_US.hp, rows: clRows(CL_US), deff: CL_US.deff, atk: CL_US.atk,
    specials: [], reward: {}, image: img, token: img, desc: T.n + ' (síla bosse 2. stupně) – brání území, které mu svěřil jeho pán.', lore: '' }; });
BOSS_BY_ID.cl_tower = { id: 'cl_tower', name: 'Strážní věž', tier: 2, clTower: true, focus: ['combat'], evil: false, loc: null, sh: CL_TS.sh, hp: CL_TS.hp, rows: clRows(CL_TS), deff: CL_TS.deff, atk: CL_TS.atk,
  specials: [], reward: {}, image: 'assets/cloud/act_vez.webp', token: 'assets/cloud/act_vez.webp', desc: 'Strážní věž (síla bosse 2. stupně) – padne až po všech obráncích území.', lore: '' };
const clTeamOf = p => p ? (p.team === 'blue' || p.team === 'red' ? p.team : 'p' + S.players.indexOf(p)) : null; // v57: modrý / červený tým
const clTerr = id => (S && S.clt && S.clt[id]) || null;
const clOwner = id => { const t = clTerr(id); return t ? S.players[t.by] || null : null; };
const clMine = (p, id) => { const o = clOwner(id); return !!o && clTeamOf(o) === clTeamOf(p); };
const clColonizable = id => isCloud() && !!BY_ID[id] && id !== 'staA' && id !== 'staB';
const clDefended = id => { const t = clTerr(id); return !!t && ((t.def || []).some(clFights) || !!t.tower); }; // v60: diplomaté a léčitelé nebrání
const clTeamCount = p => { if (!p || !S || !S.clt) return 0; const tm = clTeamOf(p); return Object.values(S.clt).filter(t => S.players[t.by] && clTeamOf(S.players[t.by]) === tm && clCounts(t)).length; }; // v60: počítá se jen území se strážní věží A aspoň jedním oblačníkem
const clComp = p => (p && p.clu) || [];
const clUImg = u => (CL60_OC_BY[u.pid] || {}).img || (CL_UPOR_BY[u.pid] || [])[3] || '';
function clRingGem(it) { return it && it.x && it.x.gem ? Math.max(1, Math.round(it.x.gem / 2)) : 0; } // legendární prsten: dřív +2 drahokamy (= 4 🪙) → teď +1 💎 každé kolo
function clPickPor(t) { const used = new Set(); (S.players || []).forEach(q => clComp(q).forEach(u => used.add(u.pid))); Object.values(S.clt || {}).forEach(x => (x.def || []).forEach(u => used.add(u.pid)));
  const all = CL_UPOR.filter(x => x[1] === t).map(x => x[0]), free = all.filter(x => !used.has(x)); return pick(free.length ? free : all); }
const clUnitChip = (u, extra) => { const T = CL_UT[u.t], mx = clUMax(u); return '<span class="cl-unit t-' + u.t + '" title="' + T.n + (clFights(u) ? ' · ' + (u.tier || 2) + '. stupeň' : '') + ' – ' + clUEffect(u) + (clFights(u) ? ' (🛡️ ' + u.sh + '/' + mx.sh + ', ❤️ ' + u.hp + '/' + mx.hp + ')' : '') + '"><img src="' + clUImg(u) + '" alt="">' + T.ic + (u.tier ? '<sup>' + u.tier + '</sup>' : '') + ' ' + u.n + (extra || '') + '</span>'; }; // v60
function clTerrWin(p) { if (!S || S.over || !isCloud()) return false; const n = clTeamCount(p); if (n < CL54.WIN_TERR) return false;
  const tm = clTeamOf(p), names = S.players.filter(q => clTeamOf(q) === tm).map(q => q.name).join(' + ');
  queueMicrotask(() => { if (S && !S.over && isCloud()) declareWinner(p, '☁️ Oblačné město: ' + names + ' ovládá ' + n + ' území – vítězství!'); }); return true; }
function clTerrAbs(loc, l) { l = l.filter(a => a !== 'clshop'); /* v60 */ if (!S || !S.players || !clColonizable(loc.id)) return l; const p = cur(), t = clTerr(loc.id);
  if (t && clMine(p, loc.id)) return l.concat('clvez');
  if (t && clDefended(loc.id)) return l.concat('clutok');
  return l.concat('clkolon'); }
ABILITIES.konklave = { name: 'Konkláve', img: 'cl_konklave', cloudOnly: true,
  text: 'Najmi oblačníka se silou bosse 2. stupně: ⚔️ bojový a 🔮 magický za 2 💎 (obránci pro strážní věž), 💬 diplomatický za 3 💎 (+1 💎 každé kolo) a ✚ léčitel za 3 💎 (+4 ❤️ každé kolo). S sebou neseš nejvýš 2 oblačníky, na strážní věž jich vysadíš kolik chceš.',
  options: p => Object.entries(CL_UT).map(([k, T]) => ({ id: k, label: T.ic + ' ' + T.n + ' · ' + T.gem + ' 💎', title: T.txt })),
  req: (p, l, o) => !o ? 'Vyber, koho najmout.' : !CL_UT[o] ? 'Neznámý oblačník.' : clComp(p).length >= CL54.CARRY ? 'S sebou už máš ' + CL54.CARRY + ' oblačníky – nejdřív některého vysaď na strážní věž.' : (p.gems || 0) < CL_UT[o].gem ? 'Stojí ' + CL_UT[o].gem + ' 💎 (máš ' + (p.gems || 0) + ').' : null,
  apply: (p, l, o) => { const T = CL_UT[o]; p.gems -= T.gem; const u = clMakeUnit(o, clPickPor(o)); p.clu = clComp(p).concat(u);
    return { log: 'najal v Konkláve oblačníka ' + u.n + ' (' + T.n + ', −' + T.gem + ' 💎)', html: '<div class="cl-bought"><img src="' + clUImg(u) + '" alt=""><div>🏛️ <b>' + u.n + '</b> – ' + T.n + '<br><small>' + T.txt + ' Síla bosse 2. stupně (🛡️ ' + u.sh + ', ❤️ ' + u.hp + ').</small></div></div>' }; } };
ABILITIES.clvez = { name: 'Strážní věž', img: 'cl_vez', cloudOnly: true,
  text: 'Na území, které tvůj tým ovládá: za 2 💎 postav strážní věž (síla bosse 2. stupně). Na věž pak bez akce vysadíš libovolný počet oblačníků (tlačítka nahoře v panelu).',
  req: (p, l) => !clMine(p, l.id) ? 'Tohle území neovládáš.' : clTerr(l.id).tower ? 'Strážní věž tu už stojí – oblačníky vysadíš tlačítky nahoře.' : (p.gems || 0) < CL54.VEZ_GEM ? 'Stojí ' + CL54.VEZ_GEM + ' 💎 (máš ' + (p.gems || 0) + ').' : null,
  apply: (p, l) => { p.gems -= CL54.VEZ_GEM; clTerr(l.id).tower = { sh: CL_TS.sh, hp: CL_TS.hp }; const n58 = clTeamCount(p); clTerrWin(p);
    return { log: 'postavil strážní věž (' + l.name + ', −' + CL54.VEZ_GEM + ' 💎)', html: '🗼 <b>Strážní věž stojí!</b> (🛡️ ' + CL_TS.sh + ', ❤️ ' + CL_TS.hp + ') Teď na ni můžeš vysadit oblačníky. Území se teď počítá: tvůj tým má <b>' + n58 + '/' + CL54.WIN_TERR + '</b> území se strážní věží.' }; } };
ABILITIES.clkolon = { name: 'Kolonizace', img: 'cl_kolon', cloudOnly: true,
  text: 'Zaber toto území pro svůj tým: 1 akce a 2 💎. Do skóre se počítá, až na něm postavíš strážní věž. Cizí území jde zabrat, až když porazíš v souboji jeho majitele (stojí-li tu), padnou všichni obránci i strážní věž. Vítězí tým, který jako první má 8 území se strážní věží.',
  req: (p, l) => !clColonizable(l.id) ? 'Hlavní stanoviště kolonizovat nejde.' : clMine(p, l.id) ? 'Tohle území už je tvoje.' : clDuelWhy(p, l.id) ? clDuelWhy(p, l.id) : clDefended(l.id) ? 'Území ještě brání oblačníci nebo věž – nejdřív zaútoč.' : (p.gems || 0) < CL54.KOLON_GEM ? 'Stojí ' + CL54.KOLON_GEM + ' 💎 (máš ' + (p.gems || 0) + ').' : null,
  apply: (p, l) => { const o = clOwner(l.id); const won59 = !!(S.clKol && S.clKol.loc === l.id && S.clKol.round === S.round && S.clKol.pi === S.cur); p.gems -= CL54.KOLON_GEM; S.clt = S.clt || {}; S.clt[l.id] = { by: S.players.indexOf(p), tower: null, def: [], since: S.round }; S.clKol = null;
    const xk59 = won59 ? addXp(p, CL59.XP_FIGHT) : ''; if (won59) addLog('⭐ ' + p.name + ': +' + CL59.XP_FIGHT + ' zk. za boj o území a jeho převzetí (' + l.name + ').');
    const n = clTeamCount(p); clTerrWin(p);
    return { log: 'kolonizoval území ' + l.name + (o ? ' (vzal ho hráči ' + o.name + ')' : '') + ' – ' + n + '/' + CL54.WIN_TERR + ' území s věží, −' + CL54.KOLON_GEM + ' 💎', html: '🚩 <b>' + l.name + '</b> je tvoje! Postav tu <b>strážní věž</b> (' + CL54.VEZ_GEM + ' 💎) – teprve pak se území počítá. Tvůj tým má <b>' + n + '/' + CL54.WIN_TERR + '</b> území se strážní věží.' + (won59 ? '<br>⭐ Za vybojované území <b>+' + CL59.XP_FIGHT + ' zk.</b>' + xk59 : '') }; } };
ABILITIES.clutok = { name: 'Útok na území', icon: '🏴', cloudOnly: true, clCombat: true,
  text: 'Stojí-li na území jeho majitel (nebo spoluhráč), nejdřív ho vyzvi k souboji. Pak zaútoč na cizí území: postupně bojuješ s každým obráncem (oblačník = boss 2. stupně) a nakonec se strážní věží – jako s bossem. Padlý oblačník mizí navždy (+2 🔷 GB). Když padne celá obrana, můžeš tu ještě toto kolo použít Kolonizaci.',
  req: (p, l) => p.hp <= 0 ? 'Jsi vyčerpaný.' : !clTerr(l.id) || clMine(p, l.id) ? 'Tady není na koho útočit.' : !clDefended(l.id) ? 'Území už nikdo nebrání – použij Kolonizaci.' : clDuelWhy(p, l.id) };
function clStartAttack(p, loc) { const t = clTerr(loc.id), nx = clDefNext(loc.id); if (!t || !nx) return false;
  const b = nx.kind === 'unit' ? BOSS_BY_ID['clu_' + nx.u.pid] : BOSS_BY_ID.cl_tower, st = nx.kind === 'unit' ? nx.u : t.tower, o = S.players[t.by];
  const hand = drawCards(p, 4), cards = hand.slice(0, 3);
  const F = GSCombat.newFight({ hero: heroCtx(p, b), boss: b, sh: st.sh, hp: st.hp, cards, town: isSettlement(loc) });
  F.extra = hand[3] || null;
  F.log.unshift('🏴 Útok na území ' + loc.name + ' (' + (o ? o.name : '?') + '): ' + (nx.kind === 'unit' ? 'obránce ' + b.name : 'strážní věž') + '.');
  S.combat = { type: 'boss', boss: b.id, F, lines: [], hp0: p.hp, cl: { loc: loc.id, kind: nx.kind, uid: nx.kind === 'unit' ? nx.u.uid : null } };
  addLog('🏴 ' + p.name + ' útočí na území ' + loc.name + ' (' + (o ? o.name : '?') + ') – ' + (nx.kind === 'unit' ? 'souboj s oblačníkem ' + b.name : 'souboj se strážní věží') + '.');
  save(); openCombat(); return true; }
function clFinishFight() {
  const C = S.combat, F = C.F, p = cur(), K = C.cl, t = clTerr(K.loc), L = BY_ID[K.loc], sm = [];
  p.hp = F.hero.hp; p.potions = F.hero.potions;
  p.usedCards = p.usedCards || []; F.cards.slice(0, F.r).forEach(c => { if (c.once && !p.usedCards.includes(c.id)) { p.usedCards.push(c.id); sm.push('Karta „' + c.name + '“ je spotřebována (1× za hru).'); } });
  [...new Set(F.status)].forEach(s => { addStatus(p, s, s === 'disease' ? 2 : 1); sm.push('Stav: ' + STATUS[s].ic + ' ' + STATUS[s].n + '.'); });
  if (!t) { C.summary = sm.join('<br>'); return; }
  const o = S.players[t.by], u = K.kind === 'unit' ? (t.def || []).find(x => x.uid === K.uid) : null, st = K.kind === 'unit' ? u : t.tower;
  if (F.result === 'win') {
    if (K.kind === 'unit') { t.def = (t.def || []).filter(x => x.uid !== K.uid); addGp(p, CL54.KILL_GB);
      sm.push('💀 Oblačník <b>' + (u ? u.n : '?') + '</b> padl a mizí navždy. +' + CL54.KILL_GB + ' 🔷 GB.'); addLog('💀 ' + p.name + ' zabil oblačníka ' + (u ? u.n : '?') + ' (bránil území ' + L.name + ' pro ' + (o ? o.name : '?') + ') – mizí navždy, +' + CL54.KILL_GB + ' GB.'); }
    else { t.tower = null; if (CL54.TOWER_GB) addGp(p, CL54.TOWER_GB);
      sm.push('🗼 Strážní věž je zbořená!' + (CL54.TOWER_GB ? ' +' + CL54.TOWER_GB + ' 🔷 GB.' : '')); addLog('🗼 ' + p.name + ' zbořil strážní věž na území ' + L.name + ' (' + (o ? o.name : '?') + ').'); }
    const nx = clDefNext(K.loc);
    if (nx) { K.next = true; sm.push('Území ještě brání ' + (nx.kind === 'unit' ? 'oblačník ' + nx.u.n : 'strážní věž') + ' – útok pokračuje dalším soubojem.'); }
    else { S.clKol = { loc: K.loc, round: S.round, pi: S.cur }; if (usesLeft() <= 0) S.bonusUses = (S.bonusUses || 0) + 1; S.canUse = true; S.lock = null;
      sm.push('🏳️ Obrana území <b>' + L.name + '</b> padla! Ještě toto kolo tu můžeš použít <b>Kolonizaci</b> (1 akce + 2 💎).'); addLog('🏳️ Obrana území ' + L.name + ' padla – ' + p.name + ' ho může hned kolonizovat.'); }
  } else {
    if (st) { st.sh = Math.max(0, F.boss.sh); st.hp = Math.max(0, F.boss.hp); }
    sm.push('Útok odražen – ' + (K.kind === 'unit' ? 'oblačník ' + (u ? u.n : '') : 'strážní věž') + ' dál brání území (🛡️ ' + (st ? st.sh : 0) + ', ❤️ ' + (st ? st.hp : 0) + ').');
    addLog('🛡️ Útok hráče ' + p.name + ' na území ' + L.name + ' byl odražen.');
  }
  C.summary = sm.join('<br>');
}
function clStation(locId, uid, mode) { const p = cur(), t = clTerr(locId);
  if (!t || p.loc !== locId || !clMine(p, locId) || !t.tower) { toast('Oblačníky vysadíš jen na strážní věž na území svého týmu.'); return false; }
  if (mode === 'put') { const u = clComp(p).find(x => x.uid === uid); if (!u) return false; p.clu = clComp(p).filter(x => x !== u); t.def = (t.def || []).concat(u); clTerrWin(p); // v60: stráž → území se počítá
    addLog('🗼 ' + p.name + ' vysadil oblačníka ' + u.n + ' na strážní věž (' + BY_ID[locId].name + ').'); }
  else { if (clComp(p).length >= CL54.CARRY) { toast('S sebou uneseš nejvýš ' + CL54.CARRY + ' oblačníky.'); return false; }
    const u = (t.def || []).find(x => x.uid === uid); if (!u) return false; t.def = t.def.filter(x => x !== u); p.clu = clComp(p).concat(u);
    addLog('🗼 ' + p.name + ' si vzal oblačníka ' + u.n + ' ze strážní věže (' + BY_ID[locId].name + ').'); }
  renderAll(); save(); if (panelLoc === locId) renderPanel(); return true; }
function clPanelExtra(loc, p, stEl) { clExchangeRow(loc, p, stEl); // v58 směnárna bez akce
  if (!clColonizable(loc.id)) return; const t = clTerr(loc.id), box = el('div', 'cl-terr' + (t ? '' : ' free'));
  if (!t) box.innerHTML = '🏳️ <b>Volné území</b> – kdo sem dorazí, může ho kolonizovat (1 akce + 2 💎).';
  else { const o = S.players[t.by];
    box.style.borderColor = o.color;
    box.innerHTML = '🚩 Území hráče <b>' + o.name + '</b> (tým ' + clTeamCount(o) + '/' + CL54.WIN_TERR + ') · ' + (t.tower ? '🗼 strážní věž 🛡️ ' + t.tower.sh + '/' + CL_TS.sh + ' ❤️ ' + t.tower.hp + '/' + CL_TS.hp + (clCounts(t) ? ' · počítá se' : ' · bez oblačníka na stráži – zatím se nepočítá') : 'bez strážní věže – do skóre se zatím nepočítá') +
      '<div class="cl-defs">' + ((t.def || []).length ? t.def.map(u => clUnitChip(u)).join('') : '<small>Žádní oblačníci na stráži.</small>') + '</div>'; }
  const here = p.loc === loc.id && myTurnNet() && !p.ai && !S.combat;
  if (t && here && clMine(p, loc.id) && t.tower) { const row = el('div', 'cl-st-row');
    clComp(p).forEach(u => { const b = el('button', 'btn btn-gold btn-sm cl-st-put', '⬇️ Vysadit na věž: ' + u.n); b.dataset.uid = u.uid; b.onclick = ev => { ev.stopPropagation(); clStation(loc.id, u.uid, 'put'); }; row.appendChild(b); });
    if (clComp(p).length < CL54.CARRY) (t.def || []).forEach(u => { const b = el('button', 'btn btn-dark btn-sm cl-st-take', '⬆️ Vzít s sebou: ' + u.n); b.dataset.uid = u.uid; b.onclick = ev => { ev.stopPropagation(); clStation(loc.id, u.uid, 'take'); }; row.appendChild(b); });
    if (row.children.length) box.appendChild(row); }
  if (S.clKol && S.clKol.loc === loc.id && S.clKol.round === S.round && S.clKol.pi === S.cur && !clMine(p, loc.id)) box.insertAdjacentHTML('beforeend', '<div class="cl-kol-now">🏳️ Obrana padla – teď můžeš použít Kolonizaci.</div>');
  clDuelHint(loc, p, box); // v58
  stEl.appendChild(box); }
function clTerrMarks(pw) { Object.entries((S && S.clt) || {}).forEach(([id, t]) => { const pl = BY_ID[id], o = S.players[t.by]; if (!pl || !o) return; // v58: vlajka barvy týmu, kulatý obrázek strážní věže
  const n = (t.def || []).length, tm = o.team === 'red' ? 'red' : o.team === 'blue' ? 'blue' : 'solo', d = el('div', 'cl-terr-tok cl58 ' + tm + (t.tower ? ' towered' : ''), clFlagSvg(clTeamColor(o)) + (t.tower ? '<img class="cl58-tower" src="assets/cloud/act_vez.webp" alt="🗼">' : '') + (n ? '<i>' + n + '</i>' : ''));
  d.dataset.clt = id; d.style.borderColor = clTeamColor(o); d.style.left = ((pl.x - 30) / MAP_W * 100) + '%'; d.style.top = ((pl.y + 26) / MAP_H * 100) + '%'; // místo žetonu bosse (bossové v Oblačném městě nejsou), figurky hrdinů ho nezakryjí
  d.title = (tm === 'blue' ? '🔵 ' : tm === 'red' ? '🔴 ' : '🚩 ') + o.name + ' zabral ' + pl.name + (clCounts(t) ? ' · 🗼 věž + oblačník (počítá se)' : t.tower ? ' · 🗼 věž bez oblačníka (nepočítá se)' : ' · bez věže (nepočítá se)') + (n ? ' · obránci: ' + t.def.map(u => u.n).join(', ') : '');
  d.onclick = e => { e.stopPropagation(); openPanel(id); }; pw.appendChild(d); }); }
function clRoundIncome() { if (!isCloud()) return; S.players.forEach((p, i) => {
  const tn = Object.values(S.clt || {}).filter(t => t.by === i).length * CL54.TERR_GOLD; if (tn) { p.gold += tn; addLog('🚩 ' + p.name + ': daně z území +' + tn + ' 🪙.'); } // v54 k doladění: 1 🪙 za každé ovládané území
  const rg = clItems(p).reduce((a, it) => a + clRingGem(it), 0); if (rg) { p.gems = (p.gems || 0) + rg; addLog('💍 ' + p.name + ': legendární prsten +' + rg + ' 💎.'); }
  clComp(p).forEach(u => { if (u.t === 'diplomaticky') { p.gems = (p.gems || 0) + CL54.DIPL_GEM; addLog('💬 ' + u.n + ' vyjednal pro ' + p.name + ' +' + CL54.DIPL_GEM + ' 💎.'); }
    if (u.t === 'lecitel' && p.hp < MAX_HP) { const b = p.hp; p.hp = Math.min(MAX_HP, p.hp + CL54.HEAL_HP); addLog('✚ ' + u.n + ' léčí hrdinu ' + p.name + ' (❤️ ' + b + ' → ' + p.hp + ').'); } }); }); }
function clGbWhy(p, it) { const its = clItems(p);
  return it.t !== 2 ? 'Za Grumpstone body jen fialové +2.' : !clItemFits(p, it) ? 'Tenhle předmět tvému hrdinovi nesedí.' : its.some(x => x.id === it.id) ? 'Tenhle předmět už máš.'
    : its.length >= equipMaxOf(p) ? 'Uneseš nejvýš ' + equipMaxOf(p) + ' předmětů.' : its.some(x => x.slot === it.slot) ? 'Slot „' + it.slot + '“ už máš obsazený.' : (p.gp || 0) < CL54.GB_ITEM ? 'Stojí ' + CL54.GB_ITEM + ' 🔷 GB (máš ' + (p.gp || 0) + ').' : null; }
ABILITIES.clshop = { name: 'Zbrojmistr – obchod', img: 'cl_zbrojmistr', cloudOnly: true,
  text: 'Předměty Oblačného města: +1 za 2 🪙 · fialové +2 za 5 🪙 (úroveň 5+, 20 % reputace) nebo za 10 🔷 GB · žluté legendární za 10 🪙 (úroveň 8+, 40 % reputace). Směnárna: 1 💎 = 4 🪙. Nejvýš 3 předměty, každý v jiném slotu; kožené dávají tankům jen poloviční bonus.',
  options: p => [{ id: 'gem:buy', label: '💎 Koupit drahokam · ' + CL54.GEM_GOLD + ' 🪙', cls: 'clgem', title: 'Směnárna: 1 💎 za ' + CL54.GEM_GOLD + ' 🪙' }, { id: 'gem:sell', label: '💎 Prodat drahokam · ' + CL54.GEM_GOLD + ' 🪙', cls: 'clgem', title: 'Směnárna: 1 💎 → ' + CL54.GEM_GOLD + ' 🪙' }]
    .concat(CL_ITEMS.filter(it => clItemFits(p, it)).sort((a, b) => a.t - b.t).map(it => { const T = CL_TIER[it.t], w = clBuyWhy(p, it);
      return { id: it.id, label: '<img class="clit-ic" src="' + it.img + '" alt="">' + it.n + ' · ' + T.cost + ' 🪙', cls: 'clit ' + T.c + (w ? ' clit-no' : ''), title: (w ? '🚫 ' + w + ' · ' : '') + it.st + ' – ' + clItemTxt(p, it) }; }))
    .concat(CL_ITEMS.filter(it => it.t === 2 && clItemFits(p, it)).map(it => { const w = clGbWhy(p, it);
      return { id: 'gb:' + it.id, label: '<img class="clit-ic" src="' + it.img + '" alt="">' + it.n + ' · ' + CL54.GB_ITEM + ' 🔷 GB', cls: 'clit clgb tier2' + (w ? ' clit-no' : ''), title: (w ? '🚫 ' + w + ' · ' : '') + 'Platba Grumpstone body – ' + clItemTxt(p, it) }; })),
  req: (p, l, o) => !o ? 'Vyber předmět.' : o === 'gem:buy' ? (p.gold < CL54.GEM_GOLD ? 'Drahokam stojí ' + CL54.GEM_GOLD + ' 🪙 (máš ' + p.gold + ').' : null) : o === 'gem:sell' ? ((p.gems || 0) < 1 ? 'Nemáš žádný 💎.' : null)
    : String(o).startsWith('gb:') ? (CL_ITEM_BY[o.slice(3)] ? clGbWhy(p, CL_ITEM_BY[o.slice(3)]) : 'Neznámý předmět.') : !CL_ITEM_BY[o] ? 'Neznámý předmět.' : clBuyWhy(p, CL_ITEM_BY[o]),
  apply: (p, l, o) => {
    if (o === 'gem:buy') { p.gold -= CL54.GEM_GOLD; p.gems = (p.gems || 0) + 1; return { log: 'koupil ve směnárně 1 💎 (−' + CL54.GEM_GOLD + ' 🪙)', html: '💎 Směnárna: +1 drahokam za ' + CL54.GEM_GOLD + ' 🪙 (máš ' + p.gems + ' 💎).' }; }
    if (o === 'gem:sell') { p.gems -= 1; p.gold += CL54.GEM_GOLD; return { log: 'prodal ve směnárně 1 💎 (+' + CL54.GEM_GOLD + ' 🪙)', html: '💎 Směnárna: −1 drahokam, +' + CL54.GEM_GOLD + ' 🪙.' }; }
    const gb = String(o).startsWith('gb:'), it = CL_ITEM_BY[gb ? o.slice(3) : o], T = CL_TIER[it.t]; if (gb) p.gp -= CL54.GB_ITEM; else p.gold -= T.cost; p.clit = (p.clit || []).concat(it.id);
    const cost = gb ? CL54.GB_ITEM + ' 🔷 GB' : T.cost + ' 🪙';
    return { log: 'koupil u Zbrojmistra „' + it.n + '“ (−' + cost + ')', html: '<div class="cl-bought"><img src="' + it.img + '" alt=""><div>🛒 <b>' + it.n + '</b> (' + T.n + ') za ' + cost + '<br><small>' + clItemTxt(p, it) + '</small></div></div>' }; } };

// ===== v57: týmy Oblačného města (jen cloud) =====
const CL57_TEAM = { blue: { n: 'Modrý tým', ic: '🔵', c: '#2f6fe0', base: 'staA' }, red: { n: 'Červený tým', ic: '🔴', c: '#d83a2e', base: 'staB' } };
const cl57Side = pl => { const h = pl && pl.hero && heroById(pl.hero); return h ? h.side : null; };
function cl57Smaller(list, key) { const b = list.filter(x => key(x) === 'blue').length, r = list.filter(x => key(x) === 'red').length; return b <= r ? 'blue' : 'red'; }
// doplní týmy: kladní → modrý, záporní → červený, neutrálové → menší tým (AI i nerozhodnutí lidé)
function clAssignTeams(loaded) {
  if (!S || !isCloud()) return;
  const P = S.players;
  P.forEach(p => { const sd = sideOf(p); if (sd === 'good') p.team = 'blue'; else if (sd === 'evil') p.team = 'red'; else if (p.team !== 'blue' && p.team !== 'red') p.team = null; });
  P.forEach(p => { if (!p.team) p.team = cl57Smaller(P, q => q.team); });
  if (loaded) P.forEach(p => { if (!p.cl57based) { p.cl57based = 1; } });
  P.forEach(p => { p.cl57based = 1; });
  if (!S.cl57logged) { S.cl57logged = 1; addLog('🔵🔴 Týmy: ' + ['blue', 'red'].map(t => CL57_TEAM[t].ic + ' ' + CL57_TEAM[t].n + ' (' + (BY_ID[CL57_TEAM[t].base] ? BY_ID[CL57_TEAM[t].base].name + (t === 'blue' ? ', vlevo' : ', vpravo') : '') + '): ' + (P.filter(p => p.team === t).map(p => p.name).join(', ') || 'nikdo')).join(' · ') + '. Vyhrává celý tým s ' + CL54.WIN_TERR + ' územími (strážní věž + oblačník na stráži).', true); }
}
function clSetupTeamOf(pl, idx) { // tým v nastavení (pro zobrazení); neutrál bez volby = null
  const sd = cl57Side(pl); if (sd === 'good') return 'blue'; if (sd === 'evil') return 'red';
  if (pl.team === 'blue' || pl.team === 'red') return pl.team;
  return null;
}
function clTeamAsk(i) {
  const pl = setup.players[i]; if (!pl || setup.gmode !== 'cloud' || cl57Side(pl) !== 'neutral') return;
  let m = document.getElementById('cl57-ask'); if (m) m.remove();
  m = el('div', 'cl57-ask'); m.id = 'cl57-ask';
  const h = heroById(pl.hero);
  m.innerHTML = `<div class="cl57-box"><b>${h ? h.name : ''}</b> je neutrální hrdina.<br>Ke kterému týmu se přidáš?<div class="cl57-btns"><button class="btn cl57-blue" data-team="blue">🔵 Přidat se do modrého týmu</button><button class="btn cl57-red" data-team="red">🔴 Přidat se do červeného týmu</button></div><small>Když nevybereš, přidělí se ti menší tým.</small></div>`;
  m.querySelectorAll('button[data-team]').forEach(b => b.onclick = () => { pl.team = b.dataset.team; m.remove(); renderSetup(); netSeatChanged(i); });
  m.onclick = e => { if (e.target === m) m.remove(); };
  document.body.appendChild(m);
}
function clTeamSetupBox(pl, i) {
  const box = el('div', 'cl57-setup'); const t = clSetupTeamOf(pl, i), sd = cl57Side(pl);
  const cnt = tm => setup.players.filter((q, j) => clSetupTeamOf(q, j) === tm).length;
  box.innerHTML = `<div class="cl57-sum">🔵 Modrý tým: <b>${cnt('blue')}</b> · 🔴 Červený tým: <b>${cnt('red')}</b> · max. 8 hráčů</div>` +
    (!sd ? '' : t ? `<div class="cl57-mine ${t}">${CL57_TEAM[t].ic} ${pl.ai ? 'Počítač hraje' : 'Hraješ'} za <b>${CL57_TEAM[t].n}</b>${sd === 'neutral' ? ' (neutrální hrdina)' : sd === 'good' ? ' (kladný hrdina)' : ' (záporný hrdina)'} · start: ${t === 'blue' ? 'levé' : 'pravé'} Hlavní stanoviště</div>`
      : `<div class="cl57-mine none">⚪ Neutrální hrdina – ${pl.ai ? 'počítač se přidá k menšímu týmu' : 'vyber si tým'}</div>`);
  if (sd === 'neutral' && !pl.ai && netCanEditSeat(i)) {
    const row = el('div', 'cl57-btns');
    ['blue', 'red'].forEach(tm => { const b = el('button', 'btn btn-sm ' + (tm === 'blue' ? 'cl57-blue' : 'cl57-red') + (t === tm ? ' on' : ''), (tm === 'blue' ? '🔵 Přidat se do modrého týmu' : '🔴 Přidat se do červeného týmu')); b.dataset.team = tm; b.onclick = () => { pl.team = tm; renderSetup(); netSeatChanged(i); }; row.appendChild(b); });
    box.appendChild(row);
  }
  return box;
}
function clTeamBadge(p) { const t = p && p.team; if (t !== 'blue' && t !== 'red') return ''; return `<span class="cl57-badge ${t}" title="${CL57_TEAM[t].n}">${CL57_TEAM[t].ic} ${CL57_TEAM[t].n}</span>`; }
function cl57Decorate() {
  if (!S || !isCloud()) { const x = document.getElementById('tb-team'); if (x) x.classList.add('hidden'); document.body.classList.remove('cl57'); return; }
  document.body.classList.add('cl57');
  // HUD
  let tb = document.getElementById('tb-team'); if (!tb) { tb = el('span', 'pill tb-team'); tb.id = 'tb-team'; $('tb-round').after(tb); }
  tb.classList.remove('hidden');
  const cnt = t => Object.values(S.clt || {}).filter(x => S.players[x.by] && clTeamOf(S.players[x.by]) === t && clCounts(x)).length, cntU = t => Object.values(S.clt || {}).filter(x => S.players[x.by] && clTeamOf(S.players[x.by]) === t && !clCounts(x)).length; // v60 // v58 jen území s věží
  tb.innerHTML = `<span class="cl57-hb blue">🔵 ${cnt('blue')}/${CL54.WIN_TERR}${cntU('blue') ? '<small class="cl58-cl"> +' + cntU('blue') + '🚩</small>' : ''}</span> <span class="cl57-hb red">🔴 ${cnt('red')}/${CL54.WIN_TERR}${cntU('red') ? '<small class="cl58-cl"> +' + cntU('red') + '🚩</small>' : ''}</span>`;
  const me = cur(); tb.title = 'Území se strážní věží a aspoň jedním oblačníkem na stráži (vyhrává tým s ' + CL54.WIN_TERR + '); malé 🚩 = zabraná území, kterým chybí věž nebo oblačník (zatím se nepočítají). ' + (me.team ? 'Na tahu: ' + me.name + ' – ' + CL57_TEAM[me.team].n : '');
  tb.classList.toggle('turn-blue', me.team === 'blue'); tb.classList.toggle('turn-red', me.team === 'red');
  // seznam hráčů
  document.querySelectorAll('#players .pcard').forEach((c, i) => { const p = S.players[i]; if (!p) return; c.classList.remove('cl57-blue', 'cl57-red'); if (p.team) c.classList.add('cl57-' + p.team);
    if (!c.querySelector('.cl57-badge')) c.insertAdjacentHTML('afterbegin', '<div class="cl57-row">' + clTeamBadge(p) + '</div>'); // v57: vlastní řádek nahoře, aby se vešel do karty
  });
  // žetony hrdinů
  document.querySelectorAll('#pawns .pawn[data-pi]').forEach(d => { const p = S.players[+d.dataset.pi]; d.classList.remove('cl57-blue', 'cl57-red'); if (p && p.team) { d.classList.add('cl57-' + p.team); d.dataset.team = p.team; } });
}
// ===== v58 (Kája t1316u): bez Zabrat území · tržiště jen předměty Oblačného města za 💎 · Cech úkolů 1–2 💎 + 3–4 zk. · směnárna bez akce · území se počítá až se strážní věží · souboj o území =====
// ===== v59 (Kája t1318u): NPC odměny 1–2 💎 nebo 2–3 🪙 + 1–2 GB + 4 zk. · 2 zk. za arénu / souboj s hrdinou / uhranutí / vybojované území · vlastní stupnice levelů =====
const CL59 = { NPC_GEM: [1, 2], NPC_GOLD: [2, 3], NPC_GB: [1, 2], NPC_XP: 4, XP_FIGHT: 2, LV_FIRST: 8, LV_STEP: 2 }; // k doladění (viz NOTES # v59)
// stupnice: krok na level L+1 = 8 + 2·(L−1) zk. (8, 10, 12, …); počítá se celkem jako v klasice (xp se nenuluje): práh levelu L = součet kroků = L·(L+7)
const clXpStep = L => CL59.LV_FIRST + CL59.LV_STEP * (L - 1);
const clXpNeed = L => { let t = 0; for (let i = 1; i <= L; i++) t += clXpStep(i); return t; };
const CL58 = { CECH_GEM: [1, 2], CECH_XP: [3, 4], TIER_GEM: { 1: 1, 2: 2, 3: 3 } }; // k doladění (viz NOTES # v58)
Object.keys(CL58.TIER_GEM).forEach(t => { CL_TIER[t].gem = CL58.TIER_GEM[t]; });
CL_NO_SEARCH.add('item'); // v58: v Oblačném městě se klasické předměty nenacházejí (jen předměty Oblačného města za 💎)
const CL58_MKT = ['trziste', 'kovarna', 'cerny_trh'];
const CL58_SHOPS = ['trziste', 'kovarna', 'cerny_trh', 'clshop', 'zbrojmistr'];
const clShopAt = id => !!(S && S.abilities && (S.abilities[id] || []).some(a => CL58_SHOPS.includes(a)));
const clTeamClaimed = p => { if (!p || !S || !S.clt) return 0; const tm = clTeamOf(p); return Object.values(S.clt).filter(t => S.players[t.by] && clTeamOf(S.players[t.by]) === tm).length; };
const clUntowered = p => { if (!p || !S || !S.clt) return 0; const tm = clTeamOf(p); return Object.values(S.clt).filter(t => S.players[t.by] && clTeamOf(S.players[t.by]) === tm && !t.tower).length; };
const clTeamColor = p => p && p.team === 'red' ? '#d83a2e' : p && p.team === 'blue' ? '#2f6fe0' : (p && p.color) || '#888';
const clFlagSvg = c => '<svg class="cl58-flag" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 2v20" stroke="#3a2a12" stroke-width="2.2" stroke-linecap="round"/><path d="M6 3h14l-3.5 4.5L20 12H6z" fill="' + c + '" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>';
// texty akcí v Oblačném městě (Classic/Frozen dostanou své původní zpět)
const CL58_TXT = {
  trziste: { name: 'Tržiště', text: 'Tržiště Oblačného města: všechny předměty Oblačného města za 💎 drahokamy – +1 za 1 💎, fialové +2 za 2 💎 (úroveň 5+, 20 % reputace), žluté legendární za 3 💎 (úroveň 8+, 40 % reputace). Klasické předměty se tu neprodávají. Směnárna 4 🪙 → 1 💎 (tlačítko nahoře) nestojí akci.' },
  kovarna: { name: 'Kovárna', text: 'Oblačná kovárna: předměty Oblačného města za 💎 (stejná nabídka jako na tržišti). Směnárna 4 🪙 → 1 💎 nestojí akci.' },
  cerny_trh: { name: 'Černý trh', text: 'Černý trh Oblačného města: předměty Oblačného města za 💎 (stejná nabídka jako na tržišti). Směnárna 4 🪙 → 1 💎 nestojí akci.' },
  cech: { name: 'Cech úkolů', text: 'Vezmi zakázku: doruč zásilku na jiný ostrov. Odměna při doručení: 1–2 💎 a 3–4 zkušenosti (místo zlaťáků).' } };
CL58_TXT.arena = { name: 'Aréna', text: 'Souboj o zlato se soupeřem o level silnějším: d6 + bojová síla ≥ level + 5 (na kostce aspoň 3, šestka vždy vyhrává) → +3Z a +2 zkušenosti, jinak −2 životy.' }; // v59
const CL58_ORIG = {}; Object.keys(CL58_TXT).forEach(k => { CL58_ORIG[k] = { name: ABILITIES[k].name, text: ABILITIES[k].text }; });
function clTextSwap(cl) { Object.keys(CL58_TXT).forEach(k => Object.assign(ABILITIES[k], cl ? CL58_TXT[k] : CL58_ORIG[k])); }
// tržiště / kovárna / černý trh: v Oblačném městě jen předměty Oblačného města za 💎 (všechny, nekompatibilní zašedlé)
CL58_MKT.forEach(k => { const A = ABILITIES[k], o = { options: A.options, req: A.req, apply: A.apply };
  A.options = (p, l) => isCloud() ? clMarketOpts(p, k) : o.options(p, l);
  A.req = (p, l, x) => isCloud() ? clMarketReq(p, x, k) : (o.req ? o.req(p, l, x) : null);
  A.apply = (p, l, x) => isCloud() ? clMarketBuy(p, x, k) : o.apply(p, l, x); });
// Zbrojmistr – obchod: předměty za 💎 (kompatibilní) + fialové za 10 GB; směnárna je teď tlačítko bez akce
ABILITIES.clshop = { name: 'Zbrojmistr – obchod', img: 'cl_zbrojmistr', cloudOnly: true,
  text: 'Předměty Oblačného města za 💎: +1 za 1 💎 · fialové +2 za 2 💎 (úroveň 5+, 20 % reputace) nebo za 10 🔷 GB · žluté legendární za 3 💎 (úroveň 8+, 40 % reputace). Nejvýš 3 předměty, každý v jiném slotu; kožené dávají tankům jen poloviční bonus. Směnárna 4 🪙 → 1 💎 nestojí akci (tlačítko nahoře).',
  options: p => CL_ITEMS.filter(it => clItemFits(p, it)).sort((a, b) => a.t - b.t).map(it => { const T = CL_TIER[it.t], w = clBuyWhy(p, it);
      return { id: it.id, label: '<img class="clit-ic" src="' + it.img + '" alt="">' + it.n + ' · ' + T.gem + ' 💎', cls: 'clit ' + T.c + (w ? ' clit-no' : ''), title: (w ? '🚫 ' + w + ' · ' : '') + it.st + ' – ' + clItemTxt(p, it) }; })
    .concat(CL_ITEMS.filter(it => it.t === 2 && clItemFits(p, it)).map(it => { const w = clGbWhy(p, it);
      return { id: 'gb:' + it.id, label: '<img class="clit-ic" src="' + it.img + '" alt="">' + it.n + ' · ' + CL54.GB_ITEM + ' 🔷 GB', cls: 'clit clgb tier2' + (w ? ' clit-no' : ''), title: (w ? '🚫 ' + w + ' · ' : '') + 'Platba Grumpstone body – ' + clItemTxt(p, it) }; })),
  req: (p, l, o) => !o ? 'Vyber předmět.' : String(o).startsWith('gb:') ? (CL_ITEM_BY[o.slice(3)] ? clGbWhy(p, CL_ITEM_BY[o.slice(3)]) : 'Neznámý předmět.') : clMarketReq(p, o),
  apply: (p, l, o) => { if (!String(o).startsWith('gb:')) return clMarketBuy(p, o, 'clshop');
    const it = CL_ITEM_BY[o.slice(3)], T = CL_TIER[it.t]; p.gp -= CL54.GB_ITEM; p.clit = (p.clit || []).concat(it.id);
    return { log: 'koupil u Zbrojmistra „' + it.n + '“ (−' + CL54.GB_ITEM + ' 🔷 GB)', html: '<div class="cl-bought"><img src="' + it.img + '" alt=""><div>🛒 <b>' + it.n + '</b> (' + T.n + ') za ' + CL54.GB_ITEM + ' 🔷 GB<br><small>' + clItemTxt(p, it) + '</small></div></div>' }; } };
// směnárna v obchodech: 4 🪙 → 1 💎, nestojí akci lokace
// Cech úkolů: zakázka → doručení → 1–2 💎 + 3–4 zkušenosti
const _cechApply58 = ABILITIES.cech.apply;
ABILITIES.cech.apply = (p, l) => { if (!isCloud()) return _cechApply58(p, l);
  const gem = clRange(CL58.CECH_GEM), xp = clRange(CL58.CECH_XP), q = makeQuest(p, ['city', 'village'], 'Doruč cechovní zásilku', 'Cech úkolů', { gem, xp, gp: 0 });
  return { log: 'přijal zakázku Cechu úkolů: ' + q.goal + ' → ' + BY_ID[q.target].name + ' (odměna ' + gem + ' 💎 + ' + xp + ' zk.)', html: '📜 Cechmistr ti podává zapečetěný balík: <b>doruč ho na ' + BY_ID[q.target].name + '</b> (' + q.dist + ' 🥾). Odměna při doručení: <b>' + gem + ' 💎 a ' + xp + ' zkušenosti</b>.' }; };
// Lázně: vlastní text místo krčmy
const _krcmaApply58 = ABILITIES.krcma.apply;
ABILITIES.krcma.apply = (p, l) => { const r = _krcmaApply58(p, l); if (!isCloud() || !r) return r;
  const fx = s => String(s || '').replace('🍺 Pivo, pečínka a postel!', '♨️ Horké prameny, bylinková pára a nadýchané oblačné ručníky!').replace('🍺 Hostinský tě nechal přespat ve stáji zadarmo.', '♨️ Lazebník tě bez peněz pustil jen k vlažnému prameni.')
    .replace(/zaplaceno 1 zlaťák/g, 'zaplaceno 1 🪙').replace(/v krčmě/g, 'v Lázních').replace('se vyspal', 'si odpočinul').replace('přespal', 'se ohřál');
  return Object.assign({}, r, { log: fx(r.log), html: fx(r.html) }); };
// souboj o území: vyzvat jde jen soupeře, který stojí na svém zabraném území; než padne, nejde útočit na obránce ani kolonizovat
function clDuelBlockers(p, id) { if (!S || !p || !clTerr(id) || clMine(p, id)) return []; const D = S.clDuel, pi = S.players.indexOf(p);
  return S.players.filter(q => q !== p && q.loc === id && q.hp > 0 && clTeamOf(q) !== clTeamOf(p) && clMine(q, id) && !(D && D.round === S.round && D.pi === pi && D.loc === id && (D.beaten || []).includes(S.players.indexOf(q)))); }
function clDuelWhy(p, id) { const b = clDuelBlockers(p, id); return b.length ? '⚔️ Na svém území stojí ' + b.map(q => q.name).join(', ') + ' – nejdřív ' + (b.length > 1 ? 'je' : 'ho') + ' musíš vyzvat k souboji a porazit.' : null; }
function clPvpBlock(a, b) {
  if (a === b) return 'Sám se sebou bojovat nemůžeš.';
  if (a.loc !== b.loc) return 'Souboj jen na stejném poli.';
  if (clTeamOf(a) === clTeamOf(b)) return 'Spoluhráči z jednoho týmu spolu nebojují.';
  if (b.hp <= 0) return b.name + ' je vyčerpaný.';
  if (!clTerr(b.loc) || !clMine(b, b.loc)) return 'V Oblačném městě se mezi hrdiny bojuje jen o území: vyzvat můžeš soupeře, jen když stojí na svém zabraném území.';
  if (!clDuelBlockers(a, b.loc).includes(b)) return b.name + ' už tohle kolo prohrál – zaútoč na obránce území, nebo kolonizuj.';
  return null; }
function clPvpAfter(A, B, winner, sm) { const L = BY_ID[B.loc]; if (!L || !clTerr(B.loc) || !clMine(B, B.loc)) return;
  if (winner === 'a') { const ai = S.players.indexOf(A), D0 = S.clDuel, D = D0 && D0.round === S.round && D0.pi === ai && D0.loc === B.loc ? D0 : { loc: B.loc, round: S.round, pi: ai, beaten: [] };
    D.beaten = (D.beaten || []).concat(S.players.indexOf(B)); S.clDuel = D; const left = clDuelBlockers(A, B.loc);
    const nx = left.length ? '⚔️ Na území ještě stojí ' + left.map(q => q.name).join(', ') + ' – vyzvi i ' + (left.length > 1 ? 'je' : 'jeho') + '.' : clDefended(B.loc) ? '🏴 Obránce území poražen! Teď můžeš zaútočit na oblačníky a strážní věž (Útok na území).' : '🏳️ Obránce území poražen! Území už nic nebrání – můžeš použít Kolonizaci.';
    sm.push(nx); addLog('⚔️ ' + A.name + ' porazil v souboji o území ' + L.name + ' hráče ' + B.name + '.'); }
  else sm.push('🛡️ ' + B.name + ' ubránil své území ' + L.name + '.'); }
function clDuelHint(loc, p, box) { const t = clTerr(loc.id); if (!t || p.loc !== loc.id || clMine(p, loc.id)) return; const b = clDuelBlockers(p, loc.id);
  if (b.length) box.insertAdjacentHTML('beforeend', '<div class="cl58-duel">⚔️ Na svém území stojí <b>' + b.map(q => q.name).join(', ') + '</b>. Chceš-li území přebrat, musíš ' + (b.length > 1 ? 'je' : 'ho') + ' nejdřív <b>vyzvat k souboji</b> (tlačítko dole) a porazit. Pak teprve: obránci → strážní věž → Kolonizace.</div>'); }
// AI: předměty jen když zbudou 💎 na Kolonizaci + věž; směnárna zdarma
// ===== v60 (Kája t1323u + t1324u): jeden Zbrojmistr (jen výcvik) · tržiště = diplomatické + magické, kovárna = bojové + tankové · karty předmětů · 10 území (věž + oblačník) · ekonomika · Konkláve s kartami oblačníků (1./2. stupeň, ještěří žoldnéři, léčitelé, diplomaté) =====
const CL60 = { WIN_TERR: 10, NPC_GOLD: 5, NPC_GEM: 2, CECH_GOLD: 3, CECH_GEM: 2, ARENA_GOLD: 6, ARENA_XP: 4, WORK_GOLD: 4, HEAL_HP: 5,
  OC_GEM: { 1: 1, 2: 2 }, HEAL_GEM: 2, DIPL_GEM: 3, AI_GEM_RESERVE: 2,
  SEARCH_W: { gold: 30, gem: 20, stat: 10, item: 10, heal: 15, fail: 15 }, SEARCH_GOLD: [3, 6], SEARCH_GEM: [1, 2], SEARCH_ITEM_FALLBACK: 3,
  ST: { bojovy: { 1: { sh: 11, hp: 10, deff: [1, 2, 2], atk: [3, 4, 4] }, 2: { sh: 14, hp: 16, deff: [2, 3, 2], atk: [5, 6, 7] } },
        magicky: { 1: { sh: 10, hp: 10, deff: [2, 1, 2], atk: [3, 4, 4] }, 2: { sh: 12, hp: 16, deff: [2, 3, 2], atk: [5, 6, 7] } } } }; // k doladění (viz NOTES # v60); statistiky podle klasických bossů 1. a 2. stupně
CL54.WIN_TERR = CL60.WIN_TERR; CL54.HEAL_HP = CL60.HEAL_HP;
CL_UT.bojovy.txt = 'Obránce území – na strážní věži bojuje jako boss svého stupně.';
CL_UT.magicky.txt = 'Obránce území – na strážní věži čaruje jako boss svého stupně.';
CL_UT.lecitel.gem = CL60.HEAL_GEM; CL_UT.lecitel.txt = 'Když ho hrdina nosí s sebou, každé kolo mu vyléčí +' + CL60.HEAL_HP + ' ❤️ (jen když mu životy chybí). Nebojuje.';
CL_UT.diplomaticky.gem = CL60.DIPL_GEM; CL_UT.diplomaticky.txt = 'Když ho hrdina nosí s sebou, každé kolo mu vyjedná +' + CL54.DIPL_GEM + ' 💎. Nemá stupeň a nebojuje jako boss – na území ho vysadit jde (území se pak počítá), ale obranu nepřidá.';
CL_UDESC.zbrojmistr = 'Trénink Boje a Obrany.';
CL58_SHOPS.length = 0; CL58_SHOPS.push('trziste', 'kovarna', 'cerny_trh'); // směnárna jen v obchodech (Zbrojmistr už jen trénuje)
STATUS.clarena = { ic: '🤕', n: 'Po prohře v aréně', t: 'Příští kolo jen 1 pochod.' };
// ---------- karty oblačníků ----------
const CL60_OC = [ // [id karty, typ, stupeň (0 = bez stupně), jméno, obrázek, rasa]
  ['oc_u05', 'bojovy', 1, 'Dýkař Šklíba', 'assets/cloud/u_05.webp'], ['oc_u08', 'bojovy', 1, 'Zlodějka Pirka', 'assets/cloud/u_08.webp'], ['oc_u10', 'bojovy', 1, 'Opravář Šroubek', 'assets/cloud/u_10.webp'], ['oc_u14', 'bojovy', 1, 'Šplhavka Nessa', 'assets/cloud/u_14.webp'], ['oc_b2', 'bojovy', 1, 'Stínový zvěd Vael', 'assets/cloud/obl_b2.webp'],
  ['oc_u04', 'bojovy', 2, 'Kladivnice Brunka', 'assets/cloud/u_04.webp'], ['oc_u11', 'bojovy', 2, 'Strážce Gorm', 'assets/cloud/u_11.webp'], ['oc_u13', 'bojovy', 2, 'Kovář Durmak', 'assets/cloud/u_13.webp'], ['oc_u15', 'bojovy', 2, 'Rytíř Oblačné stráže', 'assets/cloud/u_15.webp'], ['oc_b3', 'bojovy', 2, 'Zlatý paladin Elandris', 'assets/cloud/obl_b3.webp'],
  ['oc_a1', 'bojovy', 1, 'Ještěr Kopiňák Zelíř', 'assets/cloud/obl_a1.webp', 'ještěr'], ['oc_a3', 'bojovy', 1, 'Chameleon Mimik', 'assets/cloud/obl_a3.webp', 'ještěr'], ['oc_a4', 'bojovy', 1, 'Kobří šaman Ssarak', 'assets/cloud/obl_a4.webp', 'ještěr'], ['oc_a6', 'bojovy', 1, 'Kobra Lučištnice Ssira', 'assets/cloud/obl_a6.webp', 'ještěr'],
  ['oc_a2', 'bojovy', 2, 'Kobra Šavlák Sykot', 'assets/cloud/obl_a2.webp', 'ještěr'], ['oc_a5', 'bojovy', 2, 'Krokodýl Mečoun Kroch', 'assets/cloud/obl_a5.webp', 'ještěr'], ['oc_u19', 'bojovy', 2, 'Ještěří strážce Kessar', 'assets/cloud/u_19.webp', 'ještěr'], ['oc_u20', 'bojovy', 2, 'Ještěří kopinice Ssaya', 'assets/cloud/u_20.webp', 'ještěr'],
  ['oc_u12', 'magicky', 1, 'Hvězdář Ophir', 'assets/cloud/u_12.webp'], ['oc_u18', 'magicky', 1, 'Čarodějka Ilvi', 'assets/cloud/u_18.webp'], ['oc_b6', 'magicky', 1, 'Čarodějka Lunara', 'assets/cloud/obl_b6.webp'],
  ['oc_u03', 'magicky', 2, 'Mág Zirvaal', 'assets/cloud/u_03.webp'], ['oc_u16', 'magicky', 2, 'Arcimág Thalos', 'assets/cloud/u_16.webp'], ['oc_b1', 'magicky', 2, 'Bitevní mágyně Zlatava', 'assets/cloud/obl_b1.webp'], ['oc_b4', 'magicky', 2, 'Arcimág Ithil', 'assets/cloud/obl_b4.webp'],
  ['oc_u01', 'lecitel', 0, 'Léčitelka Selvi', 'assets/cloud/u_01.webp'], ['oc_u02', 'lecitel', 0, 'Bylinkář Oberon', 'assets/cloud/u_02.webp'],
  ['oc_u06', 'diplomaticky', 0, 'Bratři vyjednavači', 'assets/cloud/u_06.webp'], ['oc_u07', 'diplomaticky', 0, 'Kupec Bumbal', 'assets/cloud/u_07.webp'], ['oc_u09', 'diplomaticky', 0, 'Čajový vyslanec Ellio', 'assets/cloud/u_09.webp'], ['oc_u17', 'diplomaticky', 0, 'Dvorní dáma Seraphine', 'assets/cloud/u_17.webp'], ['oc_b5', 'diplomaticky', 0, 'Vyslankyně Carmina', 'assets/cloud/obl_b5.webp']
].map(([id, t, tier, n, img, race]) => ({ id, t, tier, n, img, race: race || '' }));
const CL60_OC_BY = Object.fromEntries(CL60_OC.map(c => [c.id, c]));
const clUSt = (t, tier) => (CL60.ST[t] && CL60.ST[t][tier]) || null;
function clFights(u) { return !!u && (u.t === 'bojovy' || u.t === 'magicky'); }
function clCounts(t) { return !!(t && t.tower && (t.def || []).length > 0); } // v60: území se počítá s věží A aspoň jedním oblačníkem na stráži
function clUMax(u) { return (u && u.tier && clUSt(u.t, u.tier)) || CL_US; }
function clCardPrice(c) { return clFights(c) ? CL60.OC_GEM[c.tier] : CL_UT[c.t].gem; }
const CL60_KIND = { bojovy: 'Bojový oblačník', magicky: 'Magický oblačník', lecitel: 'Léčitel', diplomaticky: 'Diplomat' };
const clOcKind = c => c.race ? 'Ještěří žoldnéř (bojový)' : CL60_KIND[c.t];
function clUEffect(u) { return clFights(u) ? 'na strážní věži bojuje jako boss ' + (u.tier || 2) + '. stupně' : u.t === 'lecitel' ? 's sebou +' + CL60.HEAL_HP + ' ❤️ každé kolo (když chybí)' : 's sebou +' + CL54.DIPL_GEM + ' 💎 každé kolo · nebojuje'; }
CL60_OC.filter(c => clUSt(c.t, c.tier)).forEach(c => { const s = clUSt(c.t, c.tier), T = CL_UT[c.t];
  BOSS_BY_ID['clu_' + c.id] = { id: 'clu_' + c.id, name: c.n, tier: c.tier, clUnit: c.t, focus: T.focus, evil: false, loc: null, sh: s.sh, hp: s.hp, rows: clRows(s), deff: s.deff, atk: s.atk,
    specials: [], reward: {}, image: c.img, token: c.img, desc: clOcKind(c) + ' – síla bosse ' + c.tier + '. stupně, brání území, které mu svěřil jeho pán.', lore: '' }; });
const CL60_OC_SORTED = CL60_OC.slice().sort((a, b) => { const g = c => (c.t === 'bojovy' ? (c.race ? 2 : 0) : c.t === 'magicky' ? 4 : c.t === 'lecitel' ? 6 : 7) + (c.tier === 2 ? 1 : 0); return g(a) - g(b); });
function clMakeUnit(t, pid) { const uid = 'u' + S.round + '_' + rnd(1e9).toString(36);
  if (!CL60_OC_BY[pid] && CL_UPOR_BY[pid]) { const P = CL_UPOR_BY[pid]; return { uid, t: P[1], pid: P[0], n: P[2], sh: CL_US.sh, hp: CL_US.hp }; } // starší uložené hry
  const c = CL60_OC_BY[pid] || CL60_OC.find(x => x.t === t && x.tier !== 1) || CL60_OC.find(x => x.t === t), s = clUSt(c.t, c.tier);
  return { uid, t: c.t, pid: c.id, n: c.n, tier: c.tier, sh: s ? s.sh : 0, hp: s ? s.hp : 0 }; }
function clDefNext(id) { const t = clTerr(id); if (!t) return null; const f = (t.def || []).find(clFights); if (f) return { kind: 'unit', u: f }; if (t.tower) return { kind: 'tower' }; return null; }
function clOcLabel(c) { const T = CL_UT[c.t];
  return '<img class="cl60-oc-img" src="' + c.img + '" alt=""><span class="cl60-oc-n">' + c.n + '</span><span class="cl60-oc-m">' + (c.race ? '🦎' : T.ic) + ' ' + (c.race ? 'Ještěr' : CL60_KIND[c.t].replace(' oblačník', '')) + (c.tier ? ' · ' + c.tier + '. st.' : '') + '</span><span class="cl60-oc-p">' + clCardPrice(c) + ' 💎</span>'; }
function clKonklaveWhy(p, o) { const c = CL60_OC_BY[o];
  return !o ? 'Vyber kartu oblačníka.' : !c ? 'Neznámý oblačník.' : clComp(p).length >= CL54.CARRY ? 'S sebou už máš ' + CL54.CARRY + ' oblačníky – nejdřív některého vysaď na strážní věž.' : (p.gems || 0) < clCardPrice(c) ? 'Stojí ' + clCardPrice(c) + ' 💎 (máš ' + (p.gems || 0) + ').' : null; }
function clOcCardHTML(c, p) { const T = CL_UT[c.t], s = clUSt(c.t, c.tier);
  const rows = s ? '<div class="icard-row">🛡️ <b>' + s.sh + '</b> štítů · ❤️ <b>' + s.hp + '</b> životů</div><div class="icard-row">Obrana ' + s.deff.join(' / ') + ' · Útok ' + s.atk.join(' / ') + '</div><div class="icard-row">Na strážní věži bojuje jako <b>boss ' + c.tier + '. stupně</b>. Padne-li, mizí navždy (útočník +' + CL54.KILL_GB + ' 🔷 GB).</div>'
    : '<div class="icard-row">' + T.txt + '</div>';
  return '<div class="icard cl60-card cl60-ocard t-' + c.t + '"><div class="icard-band"><span class="icard-name">' + c.n + '</span><span class="icard-badge">' + (c.race ? '🦎' : T.ic) + ' ' + clOcKind(c) + (c.tier ? ' · ' + c.tier + '. stupeň' : '') + '</span></div>' +
    '<img class="full" src="' + c.img + '" alt="' + c.n + '"><div class="icard-body"><div class="icard-bonus">' + clUEffect(c) + '</div>' + rows +
    '<div class="icard-row">S sebou neseš nejvýš ' + CL54.CARRY + ' oblačníky, na strážní věž jich vysadíš kolik chceš (bez akce). Území se počítá, až na jeho věži hlídá aspoň jeden oblačník.</div>' +
    '<div class="icard-price">Cena: <b>' + clCardPrice(c) + ' 💎</b> <small>(máš ' + ((p && p.gems) || 0) + ' 💎)</small></div></div></div>'; }
ABILITIES.konklave = { name: 'Konkláve', img: 'cl_konklave', cloudOnly: true,
  text: 'Karty oblačníků – klikni na kartu a uvidíš, co umí. ⚔️ Bojoví, 🦎 ještěří žoldnéři a 🔮 magičtí: 1. stupeň za ' + CL60.OC_GEM[1] + ' 💎 (na věži boss 1. stupně), 2. stupeň za ' + CL60.OC_GEM[2] + ' 💎 (boss 2. stupně). ✚ Léčitel za ' + CL60.HEAL_GEM + ' 💎: s sebou +' + CL60.HEAL_HP + ' ❤️ každé kolo. 💬 Diplomat za ' + CL60.DIPL_GEM + ' 💎: s sebou +' + CL54.DIPL_GEM + ' 💎 každé kolo (nebojuje). S sebou nejvýš ' + CL54.CARRY + ', na strážní věž kolik chceš. Padlý oblačník mizí navždy.',
  options: p => CL60_OC_SORTED.map(c => { const w = clKonklaveWhy(p, c.id); return { id: c.id, label: clOcLabel(c), cls: 'cl60-oc t-' + c.t + (c.race ? ' race' : '') + (w ? ' clit-no' : ''), title: (w ? '🚫 ' + w + ' · ' : '') + c.n + ' – ' + clUEffect(c), clCard: c.id, priceTxt: clCardPrice(c) + ' 💎' }; }),
  req: (p, l, o) => clKonklaveWhy(p, o),
  apply: (p, l, o) => { const c = CL60_OC_BY[o], pr = clCardPrice(c); p.gems -= pr; const u = clMakeUnit(c.t, c.id); p.clu = clComp(p).concat(u);
    return { log: 'najal v Konkláve oblačníka ' + u.n + ' (' + clOcKind(c) + (c.tier ? ', ' + c.tier + '. stupeň' : '') + ', −' + pr + ' 💎)', html: '<div class="cl-bought"><img src="' + c.img + '" alt=""><div>🏛️ <b>' + u.n + '</b> – ' + clOcKind(c) + (c.tier ? ' ' + c.tier + '. stupně' : '') + '<br><small>' + CL_UT[c.t].txt + (clFights(u) ? ' (🛡️ ' + u.sh + ', ❤️ ' + u.hp + ')' : '') + '</small></div></div>' }; } };
// ---------- obchody a karty předmětů ----------
function clShopItems(k) { return k === 'kovarna' ? CL_ITEMS.filter(it => /[TB]/.test(it.cp)) : k === 'trziste' ? CL_ITEMS.filter(it => /[DM]/.test(it.cp)) : CL_ITEMS; }
function clItemGen(it) { return '+' + it.b + ' k hlavní vlastnosti nositele' + (it.lea ? ' (kožené – tank jen polovinu)' : '') + (it.x && it.x.cha ? ', +1 Charisma' : '') + (it.x && it.x.roll ? ', +1 k hodu' : '') + (it.x && it.x.gem ? ', +' + clRingGem(it) + ' 💎 každé kolo' : ''); }
function clMarketOpts(p, k) { const items = clShopItems(k).slice().sort((a, b) => a.t - b.t || (clItemFits(p, b) ? 1 : 0) - (clItemFits(p, a) ? 1 : 0));
  return items.map(it => { const T = CL_TIER[it.t], w = clBuyWhy(p, it);
    return { id: it.id, label: '<span class="cl60-in">' + it.n + '</span> · ' + T.gem + ' 💎', cls: 'clit cl60-it ' + T.c + (w ? ' clit-no' : ''), title: (w ? '🚫 ' + w + ' · ' : '') + it.st + ' – ' + (clItemFits(p, it) ? clItemTxt(p, it) : 'pro: ' + it.cpn), clItem: it.id, priceTxt: T.gem + ' 💎' }; })
    .concat(k === 'kovarna' || k === 'trziste' ? items.filter(it => it.t === 2 && clItemFits(p, it)).map(it => { const w = clGbWhy(p, it);
      return { id: 'gb:' + it.id, label: '<span class="cl60-in">' + it.n + '</span> · ' + CL54.GB_ITEM + ' 🔷 GB', cls: 'clit cl60-it clgb tier2' + (w ? ' clit-no' : ''), title: (w ? '🚫 ' + w + ' · ' : '') + 'Platba Grumpstone body – ' + clItemTxt(p, it), clItem: it.id, priceTxt: CL54.GB_ITEM + ' 🔷 GB' }; }) : []); }
function clMarketReq(p, o, k) { if (!o) return 'Vyber předmět.'; const gb = String(o).startsWith('gb:'), it = CL_ITEM_BY[gb ? String(o).slice(3) : o];
  if (!it) return 'Neznámý předmět.'; if (k && k !== 'clshop' && !clShopItems(k).includes(it)) return 'Tenhle předmět se tu neprodává.';
  return gb ? clGbWhy(p, it) : clBuyWhy(p, it); }
function clMarketBuy(p, o, k) { const gb = String(o).startsWith('gb:'), it = CL_ITEM_BY[gb ? String(o).slice(3) : o], T = CL_TIER[it.t];
  if (gb) p.gp -= CL54.GB_ITEM; else p.gems = (p.gems || 0) - T.gem; p.clit = (p.clit || []).concat(it.id);
  const where = k === 'kovarna' ? 'v kovárně' : k === 'cerny_trh' ? 'na černém trhu' : k === 'clshop' ? 'u Zbrojmistra' : 'na tržišti', cost = gb ? CL54.GB_ITEM + ' 🔷 GB' : T.gem + ' 💎';
  return { log: 'koupil ' + where + ' „' + it.n + '“ (−' + cost + ')', html: '<div class="cl-bought"><img src="' + it.img + '" alt=""><div>🛒 <b>' + it.n + '</b> (' + T.n + ') za ' + cost + '<br><small>' + clItemTxt(p, it) + '</small></div></div>' }; }
function clItemCardHTML(it, p, op) { const T = CL_TIER[it.t], fits = p && clItemFits(p, it);
  return '<div class="icard cl60-card cl60-icard cl60-' + T.c + '"><div class="icard-band"><span class="icard-name">' + it.n + '</span><span class="icard-badge">' + T.n + '</span></div>' +
    '<img class="full" src="' + it.img + '" alt="' + it.n + '"><div class="icard-body">' +
    '<div class="icard-bonus">' + (fits ? 'Tvému hrdinovi přidá: <b>' + clItemTxt(p, it) + '</b>' : 'Tvému hrdinovi nesedí – nic mu nepřidá') + '</div>' +
    '<div class="icard-row">Obecně: ' + clItemGen(it) + '</div>' +
    '<div class="icard-row">' + it.st + ' · slot: ' + it.slot + '</div>' +
    '<div class="icard-row">Mohou nosit: <b>' + it.cpn + '</b></div>' +
    (T.lv || T.rep ? '<div class="icard-row">Podmínky: úroveň ' + T.lv + '+ a ' + T.rep + ' % reputace' + (it.t === 2 ? ' (nebo zaplať ' + CL54.GB_ITEM + ' 🔷 GB)' : '') + '</div>' : '') +
    '<div class="icard-row">Nejvýš ' + equipMaxOf(p) + ' předmětů (tank/bojovník 3, ostatní 4), každý v jiném slotu.</div>' +
    '<div class="icard-price">Cena: <b>' + ((op && op.priceTxt) || T.gem + ' 💎') + '</b> <small>(máš ' + ((p && p.gems) || 0) + ' 💎)</small></div></div></div>'; }
function clCardModal(aid, op) { const p = cur(), box = $('item-body'); if (!box || !S || !isCloud()) return;
  const a = ABILITIES[aid], loc = BY_ID[panelLoc], why = a && a.req && loc ? a.req(p, loc, op.id) : null, it = op.clItem ? CL_ITEM_BY[op.clItem] : null, oc = op.clCard ? CL60_OC_BY[op.clCard] : null;
  if (!it && !oc) return;
  box.innerHTML = oc ? clOcCardHTML(oc, p) : clItemCardHTML(it, p, op);
  const act = el('div', 'item-actions'), here = !!loc && p.loc === loc.id && S.canUse && !S.pending && !S.combat && !p.ai && myTurnNet();
  const b = el('button', 'btn btn-gold cl60-buy', (oc ? '🏛️ Najmout za ' : '🛒 Koupit za ') + (op.priceTxt || '')); b.id = 'cl60-buy'; b.disabled = !!why || !here;
  b.onclick = () => { $('item-modal').classList.add('hidden'); selAbility = aid; selOpt = op.id; confirmAbility(); };
  act.appendChild(b); if (why) act.appendChild(el('div', 'item-why', '🚫 ' + why));
  const c = el('button', 'btn btn-dark', 'Zavřít'); c.onclick = () => $('item-modal').classList.add('hidden'); act.appendChild(c);
  box.appendChild(act); $('item-modal').classList.remove('hidden'); }
CL58_TXT.trziste.text = 'Tržiště Oblačného města: 💬 diplomatické a 🔮 magické předměty za 💎 – +1 za 1 💎, fialové +2 za 2 💎 (úroveň 5+, 20 % reputace, nebo 10 🔷 GB), žluté legendární za 3 💎 (úroveň 8+, 40 % reputace). Klikni na název – uvidíš kartu předmětu a co přidává. Směnárna 4 🪙 ⇄ 1 💎 (tlačítka nahoře) nestojí akci.';
CL58_TXT.kovarna.text = 'Oblačná kovárna: ⚔️ bojové a 🛡️ tankové předměty za 💎 – +1 za 1 💎, fialové +2 za 2 💎 (úroveň 5+, 20 % reputace, nebo 10 🔷 GB), žluté legendární za 3 💎 (úroveň 8+, 40 % reputace). Klikni na název – uvidíš kartu předmětu a co přidává. Směnárna 4 🪙 ⇄ 1 💎 nestojí akci.';
CL58_TXT.cerny_trh.text = 'Černý trh Oblačného města: všechny předměty Oblačného města za 💎. Klikni na název – uvidíš kartu předmětu. Směnárna 4 🪙 ⇄ 1 💎 nestojí akci.';
// ---------- směnárna oběma směry ----------
function clExchange(n, dir) { const p = cur(), sell = dir === 'sell'; n = Math.max(1, Math.floor(n || 1));
  if (!S || !isCloud() || !p || !clShopAt(p.loc) || S.combat) { toast('Směnárna je jen v obchodech (tržiště, kovárna, černý trh).'); return false; }
  if (sell) { if ((p.gems || 0) < n) { toast('Nemáš ' + n + ' 💎 (máš ' + (p.gems || 0) + ').'); return false; }
    p.gems -= n; p.gold += CL54.GEM_GOLD * n;
    addLog('💱 ' + p.name + ' směnil ' + n + ' 💎 → ' + CL54.GEM_GOLD * n + ' 🪙 (' + BY_ID[p.loc].name + ', bez akce).');
    lastResult = '<div class="ev-free">💱 Směnárna: −' + n + ' 💎, <b>+' + CL54.GEM_GOLD * n + ' 🪙</b> (máš ' + p.gold + ' 🪙). Nestojí akci lokace.</div>'; }
  else { if (p.gold < CL54.GEM_GOLD * n) { toast('Na ' + n + ' 💎 potřebuješ ' + CL54.GEM_GOLD * n + ' 🪙 (máš ' + p.gold + ').'); return false; }
    p.gold -= CL54.GEM_GOLD * n; p.gems = (p.gems || 0) + n;
    addLog('💱 ' + p.name + ' směnil ' + CL54.GEM_GOLD * n + ' 🪙 → ' + n + ' 💎 (' + BY_ID[p.loc].name + ', bez akce).');
    lastResult = '<div class="ev-free">💱 Směnárna: −' + CL54.GEM_GOLD * n + ' 🪙, <b>+' + n + ' 💎</b> (máš ' + p.gems + ' 💎). Nestojí akci lokace.</div>'; }
  renderAll(); save(); if (panelLoc === p.loc) renderPanel(); return true; }
function clExchangeRow(loc, p, stEl) { if (!clShopAt(loc.id)) return;
  const box = el('div', 'cl58-swap', '<span>💱 <b>Směnárna</b> (bez akce): ' + CL54.GEM_GOLD + ' 🪙 ⇄ 1 💎</span>');
  const here = p.loc === loc.id && myTurnNet() && !p.ai && !S.combat;
  if (here) { const mx = Math.floor(p.gold / CL54.GEM_GOLD);
    const b1 = el('button', 'btn btn-gold btn-sm cl58-swap1', '💱 ' + CL54.GEM_GOLD + ' 🪙 → 1 💎'); b1.disabled = mx < 1; b1.onclick = ev => { ev.stopPropagation(); clExchange(1); }; box.appendChild(b1);
    if (mx > 1) { const b2 = el('button', 'btn btn-dark btn-sm cl58-swapall', '💱 Vše: ' + mx * CL54.GEM_GOLD + ' 🪙 → ' + mx + ' 💎'); b2.onclick = ev => { ev.stopPropagation(); clExchange(mx); }; box.appendChild(b2); }
    const b3 = el('button', 'btn btn-gold btn-sm cl60-swapback', '💱 1 💎 → ' + CL54.GEM_GOLD + ' 🪙'); b3.disabled = (p.gems || 0) < 1; b3.onclick = ev => { ev.stopPropagation(); clExchange(1, 'sell'); }; box.appendChild(b3); }
  stEl.appendChild(box); }
// ---------- Cech úkolů (cestovní úkol): +3 🪙 NEBO 2 💎 (50/50) + 3–4 zk. ----------
CL58_TXT.cech.text = 'Vezmi zakázku: doruč zásilku na jiný ostrov. Odměna při doručení: +' + CL60.CECH_GOLD + ' 🪙 nebo ' + CL60.CECH_GEM + ' 💎 (náhodně) a 3–4 zkušenosti.';
ABILITIES.cech.apply = (p, l) => { if (!isCloud()) return _cechApply58(p, l);
  const xp = clRange(CL58.CECH_XP), q = makeQuest(p, ['city', 'village'], 'Doruč cechovní zásilku', 'Cech úkolů', { xp, gp: 0, cl60cech: 1 });
  return { log: 'přijal zakázku Cechu úkolů: ' + q.goal + ' → ' + BY_ID[q.target].name + ' (odměna ' + CL60.CECH_GOLD + ' 🪙 nebo ' + CL60.CECH_GEM + ' 💎 + ' + xp + ' zk.)', html: '📜 Cechmistr ti podává zapečetěný balík: <b>doruč ho na ' + BY_ID[q.target].name + '</b> (' + q.dist + ' 🥾). Odměna při doručení: <b>' + CL60.CECH_GOLD + ' 🪙 nebo ' + CL60.CECH_GEM + ' 💎</b> (rozhodne štěstí) a <b>' + xp + ' zkušenosti</b>.' }; };
function clGenericDone(p, q) { let r = q.reward || {};
  if (r.cl60cech) { const asGem = rnd(2) === 0; r = Object.assign({ xp: r.xp || 0, gp: 0 }, asGem ? { gem: CL60.CECH_GEM } : { g: CL60.CECH_GOLD }); }
  const lv = giveReward(p, r), tx = rewardText(r);
  addLog('✅ ' + p.name + ' splnil úkol „' + q.goal + '“ (' + q.npc + ') na ostrově ' + BY_ID[p.loc].name + ': ' + tx.join(', ') + '.', true);
  return '<div class="quest-done">✅ <b>Úkol splněn:</b> ' + q.goal + ' <small>(' + q.npc + ')</small><br>Odměna: <b>' + tx.join(' · ') + '</b>' + lv + '</div>'; }
// ---------- Prozkoumat: 3–6 🪙 · 1–2 💎 · +1 vlastnost · předmět · vyléčení · nezdar ----------
function clSearchItems(p) { const q = Object.assign({}, p, { gems: 99 }); return CL_ITEMS.filter(it => !clBuyWhy(q, it)); }
const CL60_SEARCH = [
  { id: 'cl60_gold', wk: 'gold', ic: '💰', n: 'Ztracený měšec', band: 'good', run: p => { const g = clRange(CL60.SEARCH_GOLD); p.gold += g; return ['našel ztracený měšec (+' + g + ' 🪙)', 'Mezi oblačnými balvany se zablýskne zapomenutý měšec: <b>+' + g + ' 🪙</b>.']; } },
  { id: 'cl60_gem', wk: 'gem', ic: '💎', n: 'Drahokamy v oblačné skále', band: 'great', run: p => { const g = clRange(CL60.SEARCH_GEM); p.gems = (p.gems || 0) + g; return ['vyloupl drahokamy ze skály (+' + g + ' 💎)', 'Z rozpraskané oblačné skály vyloupneš třpytivé kamínky: <b>+' + g + ' 💎</b>.']; } },
  { id: 'cl60_stat', wk: 'stat', ic: '💪', n: 'Poustevník v mlze', band: 'great', run: p => { const k = mainStatOf(p); p.train = p.train || {}; p.train[k] = (p.train[k] || 0) + 1; return ['naučil se něco od poustevníka (+1 ' + STAT_NAME[k] + ')', 'Starý poustevník v mlze ti ukáže pár triků: <b>+1 ' + STAT_NAME[k] + '</b> natrvalo.']; } },
  { id: 'cl60_item', wk: 'item', ic: '🎁', n: 'Předmět Oblačného města', band: 'great', run: p => { const c = clSearchItems(p);
      if (!c.length) { p.gold += CL60.SEARCH_ITEM_FALLBACK; return ['našel truhličku (+' + CL60.SEARCH_ITEM_FALLBACK + ' 🪙)', 'Předmět by ti nesedl – v truhličce jsou aspoň <b>+' + CL60.SEARCH_ITEM_FALLBACK + ' 🪙</b>.']; }
      const it = pick(c); p.clit = (p.clit || []).concat(it.id); return ['našel předmět „' + it.n + '“', '<div class="cl-bought"><img src="' + it.img + '" alt=""><div>🎁 Našel jsi <b>' + it.n + '</b> (' + CL_TIER[it.t].n + ')<br><small>' + clItemTxt(p, it) + '</small></div></div>']; } },
  { id: 'cl60_heal', wk: 'heal', ic: '✚', n: 'Léčivý pramen', band: 'good', run: p => { const b = p.hp; p.hp = MAX_HP; return ['vykoupal se v léčivém prameni (❤️ ' + b + ' → ' + p.hp + ')', 'Najdeš skrytý léčivý pramen: životy ' + b + ' → <b>' + p.hp + '</b>.']; } },
  { id: 'cl60_fail', wk: 'fail', ic: '🌫️', n: 'Nezdar', band: 'bad', run: p => ['nic nenašel (nezdar)', 'Jen mlha, holubí peří a díra v mostě. <b>Nic jsi nenašel.</b>'] } ];
CL60_SEARCH.forEach(s => { s.bands = [s.band]; s.w = 0; SEARCH_BY_ID[s.id] = s; });
function clSearchW(p) { const W = CL60.SEARCH_W; return CL60_SEARCH.map(s => ({ s, w: (s.wk === 'heal' && p.hp >= MAX_HP) || (s.wk === 'item' && !clSearchItems(p).length) ? 0 : W[s.wk] })); }
function clPickSearch(t, loc, nat) { const p = cur(); if (nat === 1) return { s: SEARCH_BY_ID.cl60_fail, band: 'bad' };
  const list = clSearchW(p); let r = Math.random() * list.reduce((a, x) => a + x.w, 0);
  for (const x of list) { if ((r -= x.w) < 0) return { s: x.s, band: x.s.band }; }
  return { s: list[0].s, band: list[0].s.band }; }
CL58_TXT.explore = { name: 'Prozkoumat', text: 'Prohledej ostrov (hod d6 + Specializace, jednička = vždy nezdar): ' + CL60.SEARCH_GOLD.join('–') + ' 🪙, ' + CL60.SEARCH_GEM.join('–') + ' 💎, +1 k hlavní vlastnosti, předmět Oblačného města, léčivý pramen (vyléčí do plna) – nebo nezdar.' };
CL58_ORIG.explore = { name: ABILITIES.explore.name, text: ABILITIES.explore.text };
// ---------- aréna: výhra +6 🪙 a +4 zk., prohra = životy na 1 a příští kolo 1 pochod ----------
CL58_TXT.arena.text = 'Souboj o zlato se soupeřem o level silnějším: d6 + bojová síla ≥ level + 5 (na kostce aspoň 3, šestka vždy vyhrává) → +' + CL60.ARENA_GOLD + ' 🪙 a +' + CL60.ARENA_XP + ' zkušenosti. Prohra: životy klesnou na 1 a příští kolo máš jen 1 pochod.';
const _arenaRes60 = ABILITIES.arena.resolve;
ABILITIES.arena.resolve = (p, l, o, r) => { const hp0 = p.hp, res = _arenaRes60(p, l, o, r); if (!isCloud() || !res || !/^prohrál/.test(res.log)) return res;
  if (p.hp < hp0) p.hp = 1; addStatus(p, 'clarena', 1);
  return { log: res.log.replace('−2 životy', 'životy na 1') + ' – příští kolo jen 1 pochod', html: res.html.replace('<b>−2 životy</b>', '<b>životy klesly na 1</b>') + '<br>🤕 <b>Příští kolo máš jen 1 pochod.</b>' }; };
// ---------- práce: všude ve vesnicích i městech, +4 🪙 ----------
const _praceApply60 = ABILITIES.prace.apply;
ABILITIES.prace.apply = (p, l) => { if (!isCloud()) return _praceApply60(p, l); const v = CL60.WORK_GOLD; p.gold += v;
  return { log: 'si poctivě vydělal prací (+' + v + ' 🪙)', html: '⛏️ Poctivá dřina na oblačném ostrově: <b>+' + v + ' 🪙</b>.' }; };
// ---------- území: věž + aspoň 1 oblačník ----------
ABILITIES.clkolon.text = 'Zaber toto území pro svůj tým: 1 akce a 2 💎. Do skóre se počítá, až na něm stojí strážní věž a hlídá ji aspoň jeden oblačník. Cizí území jde zabrat, až když porazíš v souboji jeho majitele (stojí-li tu), padnou všichni bojoví obránci i strážní věž. Vítězí tým, který jako první má ' + CL60.WIN_TERR + ' takových území.';
ABILITIES.clvez.text += ' Území se počítá, až na věži hlídá aspoň jeden oblačník (stačí i diplomat nebo léčitel – ti ale nebojují).';
ABILITIES.clutok.text = ABILITIES.clutok.text.replace('(oblačník = boss 2. stupně)', '(bojový nebo magický oblačník = boss svého stupně; diplomaté a léčitelé nebojují)');
const clTerrTxt60 = s => String(s || '').replace(/území s věží/g, 'počítaných území (věž + oblačník)').replace(/území se strážní věží/g, 'počítaných území (věž + oblačník)');
const _kolApply60 = ABILITIES.clkolon.apply;
ABILITIES.clkolon.apply = (p, l) => { const t0 = clTerr(l.id), fled = t0 ? (t0.def || []).filter(u => !clFights(u)) : []; const r = _kolApply60(p, l);
  r.log = clTerrTxt60(r.log); r.html = clTerrTxt60(r.html).replace('– teprve pak se území počítá', 'a vysaď na ni aspoň jednoho oblačníka – teprve pak se území počítá');
  if (fled.length) { addLog('🏃 ' + fled.map(u => u.n).join(', ') + ' z území ' + l.name + ' utekl(i) zpátky do Konkláve.'); r.html += '<br>🏃 ' + fled.map(u => u.n).join(', ') + ' (nebojující oblačník) utekl zpátky do Konkláve.'; }
  return r; };
const _vezApply60 = ABILITIES.clvez.apply;
ABILITIES.clvez.apply = (p, l) => { const r = _vezApply60(p, l); r.html = String(r.html).replace('Území se teď počítá: tvůj tým má', 'Vysaď na ni aspoň jednoho oblačníka – teprve pak se území počítá. Tvůj tým má').replace(/území se strážní věží\./, 'počítaných území.'); return r; };
// ---------- AI ----------
function clNeedGuard(p) { if (!p || !S || !S.clt) return 0; const tm = clTeamOf(p); return Object.values(S.clt).filter(t => S.players[t.by] && clTeamOf(S.players[t.by]) === tm && t.tower && !(t.def || []).length).length; }
const clNotCounting = p => clTeamClaimed(p) - clTeamCount(p);
function clAiPickCard(t, tier) { const c = CL60_OC.filter(x => x.t === t && (!tier || x.tier === tier)); return c.length ? pick(c).id : null; }
function clAiRecruit(p) { const g = p.gems || 0, c = clComp(p); if (c.length >= CL54.CARRY) return null;
  const hasF = c.some(clFights), need = clNeedGuard(p) + clUntowered(p);
  if (need > 0 && !hasF && g >= CL60.OC_GEM[1]) return clAiPickCard(rnd(3) ? 'bojovy' : 'magicky', g >= CL60.OC_GEM[2] + CL60.AI_GEM_RESERVE ? 2 : 1);
  if (!c.some(u => u.t === 'diplomaticky') && g >= CL_UT.diplomaticky.gem + 1 && S.round <= 12) return clAiPickCard('diplomaticky');
  if (p.hp <= 8 && !c.some(u => u.t === 'lecitel') && g >= CL_UT.lecitel.gem) return clAiPickCard('lecitel');
  if (clTeamClaimed(p) > 0 && !hasF && g >= CL60.OC_GEM[2] + CL54.KOLON_GEM) return clAiPickCard(rnd(3) ? 'bojovy' : 'magicky', 2);
  return null; }
function clAiLocValue(p, loc, v) { if (!S.abilities) return v; const ab = abilitiesOf(loc), g = p.gems || 0, t = clTerr(loc.id), c = clComp(p);
  if (ab.includes('konklave') && clAiRecruit(p)) v = Math.max(v, 8 + (clNeedGuard(p) && !c.some(clFights) ? 1.5 : 0));
  if (ab.includes('clkolon') && g >= CL54.KOLON_GEM && !clDuelWhy(p, loc.id)) v = Math.max(v, 8.5 + clTeamCount(p) * 0.4 - clNotCounting(p) * 0.9); // nejdřív dodělat věže a stráže
  if (ab.includes('clvez') && t && !t.tower && g >= CL54.VEZ_GEM) v = Math.max(v, 9.5);
  if (ab.includes('clvez') && t && t.tower && !(t.def || []).length && c.length) v = Math.max(v, 10); // v60: vysadit oblačníka → území se počítá
  if (ab.includes('clvez') && t && t.tower && c.some(clFights)) v = Math.max(v, 7);
  if (ab.includes('clutok') && t && p.hp >= 10 && g >= CL54.KOLON_GEM && !clDuelWhy(p, loc.id)) v = Math.max(v, 6 + clTeamCount(S.players[t.by]) * 0.5);
  if (clShopAt(loc.id) && g < CL54.KOLON_GEM + CL54.VEZ_GEM && p.gold >= CL54.GEM_GOLD + 1) v = Math.max(v, 7.5);
  return v; }
function clAiFree(p) { if (clAiSwap(p)) return true; const t = clTerr(p.loc); if (!t || !t.tower || !clMine(p, p.loc)) return false; let did = false; const c = clComp(p);
  if (!(t.def || []).length) { const u = c.find(clFights) || c.find(x => x.t === 'lecitel' && p.hp >= MAX_HP - 2) || c.find(x => x.t === 'diplomaticky') || c.find(x => x.t === 'lecitel'); if (u && clStation(p.loc, u.uid, 'put')) did = true; }
  else if (!clNeedGuard(p) && !clUntowered(p)) clComp(p).filter(clFights).forEach(u => { if (clStation(p.loc, u.uid, 'put')) did = true; });
  return did; }
function clAiShop(p, aid) { const g = p.gems || 0, items = clShopItems(aid);
  const it = items.filter(x => clItemFits(p, x) && !clBuyWhy(p, x) && g - CL_TIER[x.t].gem >= CL54.KOLON_GEM + CL54.VEZ_GEM).sort((a, b) => b.t - a.t)[0];
  if (it) return { aid, opt: it.id, v: 7 + it.t };
  if (aid === 'kovarna' || aid === 'trziste') { const gi = items.find(x => x.t === 2 && !clGbWhy(p, x)); if (gi) return { aid, opt: 'gb:' + gi.id, v: 8 }; }
  return null; }
function clAiSwap(p) { if (!clShopAt(p.loc)) return false;
  if ((p.gems || 0) < 10) { const n = Math.floor((p.gold - 1) / CL54.GEM_GOLD); if (n >= 1) return !!clExchange(n); }
  if (p.gold < 1 && (p.gems || 0) >= 8 && p.hp <= 6) return !!clExchange(1, 'sell');
  return false; }

// ===== v61 (Kája t1325u): zk. za splněný úkol karty (i na místě, 1. etapa NPC úkolu) · zk. za zabitého nepřátelského oblačníka / zbořenou věž · strážní věž za 4 💎 =====
const CL61 = { VEZ_GEM: 4, NPC_LEG1_XP: true, QUEST_XP_MIN: 3, KILL_XP: { 1: 2, 2: 3 }, TOWER_XP: 3 }; // k doladění (viz NOTES # v61)
CL54.VEZ_GEM = CL61.VEZ_GEM;
ABILITIES.clvez.text = ABILITIES.clvez.text.replace('za 2 💎 postav', 'za ' + CL54.VEZ_GEM + ' 💎 postav');
// ---------- úkoly ----------
const _clCompleteQuests61 = clCompleteQuests;
clCompleteQuests = function (p) {
  const here = (p.quests || []).filter(q => q.target === p.loc); if (!here.length) return '';
  return here.map(q => { const c = CL_NPC_BY[q.cl];
    if (c && CL61.NPC_LEG1_XP && q.leg !== 2 && c.gv && BY_ID[c.gv] && c.gv !== p.loc) { // 1. etapa: úkol na místě splněn → zk. hned
      q.leg = 2; q.target = c.gv; q.goal = '✅ ' + c.name + ' – zpět pro odměnu'; q.cl61xp = 1;
      const xu = addXp(p, CL59.NPC_XP);
      addLog('🎯 ' + p.name + ' splnil na místě úkol pro ' + c.name + ' (' + BY_ID[p.loc].name + '): +' + CL59.NPC_XP + ' ⭐ zk. – teď se vrací za zadavatelem na ' + BY_ID[c.gv].name + ' pro odměnu.', true);
      return '<div class="quest-done">🎯 <b>Úkol na místě splněn:</b> ' + (q.task || '') + ' <small>(' + c.name + ')</small><br>⭐ Za splněný úkol <b>+' + CL59.NPC_XP + ' zk.</b>' + xu + '<br>Teď se vrať za zadavatelem na <b>' + BY_ID[c.gv].name + '</b> – tam dostaneš odměnu.</div>'; }
    if (c && q.cl61xp) { // 2. etapa: zk. už byly na místě, tady jen odměna
      p.quests = p.quests.filter(x => x !== q);
      const rep = CL54.NPC_REP, gbN = clRange(CL59.NPC_GB), gemN = CL60.NPC_GEM, goldN = CL60.NPC_GOLD;
      p.rep = Math.min(100, (p.rep || 0) + rep); p.gold += goldN; p.gems = (p.gems || 0) + gemN; addGp(p, gbN); p.qdone = (p.qdone || 0) + 1;
      const gainTxt = ['+' + rep + ' % reputace', '+' + goldN + ' 🪙', '+' + gemN + ' 💎', '+' + gbN + ' 🔷 GB'];
      addLog('✅ ' + p.name + ' dokončil úkol pro ' + c.name + ': ' + gainTxt.join(', ') + ' (zk. už dostal na místě úkolu).', true);
      return '<div class="quest-done">✅ <b>Úkol dokončen – ' + c.name + '</b><br><small>' + c.done + '</small><br>Odměna: <b>' + gainTxt.join(' · ') + '</b> <small>(+' + CL59.NPC_XP + ' ⭐ zk. už za splnění úkolu na místě)</small></div>'; }
    if (!c) { const r = q.reward || {}; if (!(r.xp > 0)) q.reward = Object.assign({}, r, { xp: CL61.QUEST_XP_MIN }); } // každá úkolová karta dá aspoň zk.
    return _clCompleteQuests61(p);
  }).join('');
};
// ---------- boj o území: zk. za zabitého oblačníka a zbořenou věž ----------
const _clFinishFight61 = clFinishFight;
clFinishFight = function () {
  const C = S.combat, K = C && C.cl, t = K && clTerr(K.loc), p = cur();
  const won = !!(C && C.F && C.F.result === 'win' && t);
  const u = won && K.kind === 'unit' ? (t.def || []).find(x => x.uid === K.uid) : null;
  _clFinishFight61();
  if (!won || !C.cl) return;
  let xp = 0, what = '';
  if (K.kind === 'unit') { if (!u) return; const tier = u.tier === 1 ? 1 : 2; xp = CL61.KILL_XP[tier]; what = 'zabití oblačníka ' + u.n + ' (' + tier + '. stupeň)'; }
  else { if (t.tower) return; xp = CL61.TOWER_XP; what = 'zboření strážní věže'; }
  if (!(xp > 0)) return;
  const xu = addXp(p, xp);
  addLog('⭐ ' + p.name + ': +' + xp + ' zk. za ' + what + '.');
  C.summary = (C.summary || '') + '<br>⭐ Za ' + what + ': <b>+' + xp + ' zk.</b>' + xu;
};
// ---------- AI: šetří na věž za 4 💎 ----------
const clAiTowerSave = p => clUntowered(p) > 0 ? CL54.VEZ_GEM : 0;
const _clAiRecruit61 = clAiRecruit;
clAiRecruit = function (p) { const o = _clAiRecruit61(p); if (!o) return o; const c = CL60_OC_BY[o]; const price = c ? clCardPrice(c) : 0;
  return (p.gems || 0) - price >= clAiTowerSave(p) ? o : null; };
const _clAiShop61 = clAiShop;
clAiShop = function (p, aid) { const s = _clAiShop61(p, aid); if (!s || /^gb:/.test(s.opt)) return s; const it = CL_ITEM_BY[s.opt];
  return it && (p.gems || 0) - CL_TIER[it.t].gem < clAiTowerSave(p) ? null : s; };
// ===== CLOUD v52 END =====

// ---------- OVLÁDÁNÍ ----------
function setZoom(z) { zoom = Math.max(1, Math.min(3, z)); fitUnits(); }

function bind() {
  $('btn-back').onclick = () => { if (NET.role) netLeave(); show('screen-title'); initTitle(); };
  $('btn-play').onclick = () => { const why = setupStartWhy(); if (why) { toast(why); return; } if (setup.mode === 'online') return netStart(); newGame(); startGame(); };
  $('btn-end').onclick = () => endTurn();
  $('npc-continue').onclick = () => finishNpc();
  $('btn-trade').onclick = () => isFrozen() ? openGive() : openTrade();
  $('trade-close').onclick = () => $('trade').classList.add('hidden');
  document.addEventListener('click', e => { if (aiTurnNow() || !myTurnNet()) return;
    const clu = e.target.closest('[data-cl-unequip]'), clq = e.target.closest('[data-cl-equip]'), cli = e.target.closest('[data-cl-item]');
    if (clu) { const r = clItemAct('unequip', clu.dataset.clUnequip); if (r) toast(r); return; }
    if (clq) { const r = clItemAct('equip', clq.dataset.clEquip); if (r) toast(r); return; }
    if (cli && cli.isConnected && !cli.closest('#item-modal')) { openCloudItem(cli.dataset.clItem); return; }
    const c = e.target.closest('.ichip[data-item]'); if (c && c.isConnected && !c.closest('#trade') && !c.closest('#item-modal')) openItem(c.dataset.item);
    const u = e.target.closest('[data-unequip]'), q = e.target.closest('[data-equip]'); if (!u && !q) return; const me = cur();
    if (u) { const r = itemAct('unequip', u.dataset.unequip); if (r) toast(r); }
    if (q) { const id = q.dataset.equip, r = NET.role === 'guest' ? null : (canWear(me, ITEM_BY_ID[id]) || equipConflict(me, ITEM_BY_ID[id])); if (r) openItem(id); else itemAct('equip', id); } });
  $('npc-img').onclick = () => $('npc').classList.toggle('zoom-art');
  $('npc-help-btn').onclick = () => $('help').classList.remove('hidden');
  $('menu-help').onclick = () => { $('menu').classList.add('hidden'); $('help').classList.remove('hidden'); };
  $('help-close').onclick = () => $('help').classList.add('hidden');
  $('menu-npc').onclick = () => setNpcOn(S.npcOn === false);
  $('btn-stay').onclick = () => stay();
  $('btn-confirm').onclick = () => confirmAbility();
  $('panel-close').onclick = () => closePanel();
  $('panel-backdrop').onclick = () => closePanel();
  $('btn-zoom-in').onclick = () => setZoom(zoom + 0.5);
  $('btn-zoom-out').onclick = () => setZoom(zoom - 0.5);
  $('btn-labels').onclick = () => $('board').classList.toggle('hide-labels');
  $('btn-here').onclick = () => centerOnActive();
if ($('btn-side-toggle')) {
  $('btn-side-toggle').onclick = () => document.body.classList.toggle('side-open');
  $('board-wrap').addEventListener('pointerdown', () => document.body.classList.remove('side-open'));
}
  $('btn-menu').onclick = () => { $('menu').classList.remove('hidden'); if (window.Juice) Juice.syncUi(); };
  if (window.Juice) Juice.boot();
  $('menu-close').onclick = () => $('menu').classList.add('hidden');
  $('menu-new').onclick = () => { netLeave(); aiGen++; clearTimeout(aiTimer); document.body.classList.remove('ai-turn'); if ($('ai-bar')) $('ai-bar').classList.add('hidden'); $('menu').classList.add('hidden'); $('npc').classList.add('hidden'); closePanel(true); initSetup(); show('screen-setup'); };
  $('menu-title').onclick = () => { netLeave(); aiGen++; clearTimeout(aiTimer); document.body.classList.remove('ai-turn'); if ($('ai-bar')) $('ai-bar').classList.add('hidden'); $('menu').classList.add('hidden'); $('npc').classList.add('hidden'); closePanel(true); initTitle(); show('screen-title'); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !aiTurnNow() && myTurnNet()) closePanel(); });
  document.addEventListener('click', e => { if (e.target.closest('#net-retry')) { const c = NET.code, n = NET.name; e.stopPropagation(); netJoin(c, n); return; } if (e.target.closest('#net-check')) { e.stopPropagation(); netCloudCheck(false); return; } if (e.target.closest('#net-notify-btn')) { e.stopPropagation(); openNotifyModal(); return; } const h = e.target.closest('[data-handover]'); if (h) { e.stopPropagation(); netHandover(+h.dataset.handover); } }, true);
}

clStation = netWrap('clStation', clStation); // v54 vysazení oblačníků online
clExchange = netWrap('clExchange', clExchange); // v58 směnárna bez akce online
usePoisonArrow = netWrap('usePoisonArrow', usePoisonArrow);
  useLawsuit = netWrap('useLawsuit', useLawsuit);
  useHeroAbility = netWrap('useHeroAbility', useHeroAbility); // v82
  combatCycleCard = netWrap('combatCycleCard', combatCycleCard);
sendHarganWolf = netWrap('sendHarganWolf', sendHarganWolf);
bind(); initTitle();
window.GS = { get NET() { return NET; }, fzTune, fzScale, fzBossGb, iceSummon, iceSummonAll, fzBuffEnd, milLocs, guildWhy, knightBonus, mrakVisit, gulSupport, guildKnight, knightsOf, knightDice, knightSt, aiKnightVal, aiFzLocValue, fzMilGoal, fzVillageBlock, evPool, KNIGHT_BY_ID, KNIGHTS, ICE_BOSSES, FZ_EVENTS, get GUL() { return GUL; }, get FZ() { return { FZ_DEF_CAP, FZ_FINAL_ROUND, FZ_SHIELD_ABS, FZ_KNIGHT_HELP, FZ_FIN_MAX, FZ_SCALE, FZ_USES, GUILD_COST, ICE_CUT }; }, netLobbyBroadcast: () => netLobbyBroadcast(), fzSetupWhy, giveReward, REW_OK, addGp: (p, n) => addGp(p, n), ownedBy, pvpBlock, netLobbyData: () => netLobbyData(), save, npcText, isFrozen, fzShipsOn, fzNextShip, gulLoc, gulNear, fzFrozenAt, fzWarm, gulRoundEnd, gulFinalStart, giveGift: (...a) => giveGift(...a), giveWhy, openGive, fzRollSides, fzSideSet, fzSideLock, fzCold, aiGive, fzTeamGb, openFzRules, GUL, GMODES, FZ_FINAL_ROUND, FZ_STEPS, baseSteps, setGType, passTurn: () => passTurn(), advanceTurn: () => advanceTurn(), stay: () => stay(), get Juice() { return window.Juice; }, pawnSpot, renderHeroPawns, MAP_W, MAP_H, renderCombat, openCombat, charmOn, charmTgt, charmMage, ctrlIdx, charmTargets, charmEnd: () => charmEnd(), CHARM_TYPES, buyTitle: v => buyTitle(v), inBed, claimsNow, claimAt, claimHit, titleCan, titleElig, titleOwners, orcAct: (k, a, b) => orcAct(k, a, b), isIntVoter, isChaVoter, isTank, isMageR, isDipl, isChaCardHero, isBojVoter, bratBonus, BOJ_VOTE, heroSex, FEMALE, chaChatterOn, syncChaTalk, INT_VOTE, CHA_VOTE, orcVote: (s, v) => orcVote(s, v), orcMajority, forceOrc: id => { FORCE_ORC = id; }, forceHead: i => { FORCE_HEAD = i; }, forceInv: w => { FORCE_INV = w; }, orcSeatOk, armyStats, orcActor, invNoDmg, isChaHero, setOrcAnim: ms => { ORC_ANIM = ms; }, ORC_CARDS, ORC_HEADS, orcPer, orcFx, orcsOn, renderOrc, orcAnimating, taxWhy, aiNeigh: (p, id) => aiNeigh(p, id), moveKind: (p, t) => moveKind(p, t), huntSpawn: t => huntSpawn(t), forestNight: p => forestNight(p), forestSafe, drainSoul: qi => drainSoul(qi), drainWhy, drainTargets, isDrainer, openNpc: () => openNpc(), drawNpc, NPC_SEQ: { after: 138, id: 143, p: 0.5 }, NPC_SEQS, NPC_LOC_P, npcLocFits, flyTo: id => flyTo(id), flyWhy, isFlyer, flyReady, flyLeft, flyLabel, FLY_CD, fleeAnswer: c => fleeAnswer(c), aiFleeChoice, finaleTargets, finaleWhyNot, finaleBosses, startFinaleBoss: id => startFinaleBoss(id), finGroup, canWear, mainKeyFor, npcOptions, EVENTS, curEvent, drawEvent, openEvent, closeEvent, eventOpen, karmaFits, freeShip, shipPrice, eventFx, px, shopPx, bardOff, chaHigh, luckyFor, isJailed, isGrumpy, mustConfess, tadAt, msgCan, usesCap, abilitiesOf, eventRoundEnd, evqAct: (...a) => evqAct(...a), deliverMsg: () => deliverMsg(), stepsOf, scoreOf, PORTS, forceEvent: id => { FORCE_EVENT = id; }, npcDice, CHA_OFF, MOUNT_USES, usesLeft, NR, netMode, netRelayGuest, netHost, netJoin, netStart, netAddAI, netHandover, netLeave, netRemoveSeat, netIce, netNorm, isGuest, myTurnNet, itemAct, tradePropose, tradeAnswer, combatDrink, setNpcOn, BOSS_RESPAWN, bossRespawnTick, pendingRespawns, bossRespawnAt, finishBossFight, isAI, focusMatch, finishNpc, combatRoll, ROLE, HEROES, aiStep, aiRun, aiKick, aiSetSpeed, aiEstimate, aiActions, aiGoal, aiCfg, AI_DIFFS, get aiStats() { return aiStats; }, get aiDelay() { return aiDelay; }, useAbility, npcPick, npcRoll, npcDecide, npcQuest, overflowSell, setAiCount, setGameMode, get setup() { return setup; }, renderSetup, newGame, startGame, isCheat, CHEAT_WIN, CHEAT_PUNCH, rollPending, seaWhy, isMole, tunnelVia, COAL_PRICE, collectCoal, coalOpts, MOLE_WATER, LADJ, canSwim, SWIM_HEROES, heroById, WIN_GP, checkFinale, openFinale, startFinale, showVictory, declareWinner, chaOnlyWhy, SHIPS, SHIP_PRICE, shipOf, moveKind, boardShip, openShipModal, shipWhy, reachable, OFFSHORE, PORTS, MAINLAND, xpNeed, addXp, MAX_LEVEL, XP_PER_LEVEL, shopStock, shopView, SHOP_SLOTS, PRICE, TIER_LV, BM_PRICE, arenaDiff, npcDiff, MIN_DIE, mountName, isNatural, hasMount, MAX_PLAYERS, forceQuestStat: v => { FORCE_QSTAT = v; }, completeQuests, MOUNTS, stepsOf, openMountModal, closePanel, placeBoss: (id, loc, pi) => { S.bosses = S.bosses || {}; const b = BOSS_BY_ID[id]; S.bosses[id] = { sh: b.sh, hp: b.hp, dead: false, active: true, loc, for: pi == null ? null : pi, since: S.round }; renderAll(); }, bossRoundStart, spawnBossFor, activeBosses, tierForLevel, focusOfHero, unforce: () => { FORCE_ROLLS = []; }, CB, BOSS_BY_ID, bossState, bossAt, startBossFight, startPvp, pvpBlock, cardPool, atkKeyOf, closeCombat, forceCards: a => { FORCE_CARDS = a; }, forceLoot: v => { FORCE_LOOT = v; }, approachOf, heroCtx, combatChoose, EQUIP_MAX, BAG_MAX, PAWN, TRADE_MULT, loadoutProblem, itemType, unequipItem, sellItem, migrateGear, hasRoom, renderOverflow, swapOptions, force: a => FORCE_ROLLS.push(...a), forceSearch: id => { FORCE_SEARCH = id; }, ITEMS, ITEM_BY_ID, giveItem, equipItem, canWear, itemBonus, tradeBlock, openTrade, SEARCH, addStatus, openItem, makeDie, get S() { return S; }, ADJ, BY_ID, ABILITIES, NPC, moveTo, stay, endTurn, passTurn, heroStat, stat, combatKey, trainLock, makeQuest, distances, rollAbilities, renderAll, openPanel }; // pro testy // pro testy
Object.assign(window.GS, { fzVote, fzTieRoll, fzVoteCheck, fzVoteReset, fzTally, colorImg, setupImg, fzIsleSail, FZ_ISLE_PRICE, WHEEL, WHEEL_ANG, wheelStart, wheelSpin, wheelAct: (...a) => wheelAct(...a), wheelSeatOk, wheelActor, wheelForce, wheelRoundStart, wheelQuestVisit, wheelRoadBlock, wheelNoFire, wheelCold, wheelSkip, wheelCut, wheelStat, mainStatOf, wheelQuestCut, wheelOn, wheelAnimating, renderWheel, forceWheel: k => { FORCE_WHEEL = k; }, setWheelAnim: ms => { WHEEL_ANIM = ms; }, aiWheel, WHEEL_HUNT_CUT, WHEEL_HUNT_GB }); // v40
Object.assign(window.GS, { MAP_TOKENS, MAP_TOKEN_BY_ID, mapTokenOf, CL59, clXpNeed, charmStart, clRenderOffer, CL58, clExchange: (...a) => clExchange(...a), clShopAt, clTeamClaimed, clUntowered, clDuelBlockers, clDuelWhy, clPvpBlock, clMarketOpts, clBuyWhy, clTextSwap, CL_NO_SEARCH, pvpBlock, startPvp, CL54, CL_UT, CL_UPOR, CL_US, CL_TS, clTerr, clTeamCount, clTeamOf, clStation: (...a) => clStation(...a), clStartAttack, clTerrWin, clComp, clMakeUnit, clDefNext, clGbWhy, clMine, clDefended, clRoundIncome, clItemFits, clAt, CL_MOUNT_SKIN, isCloud, maxPl, CL_ISLES, CL_BRIDGES, CL_NAMED, CL_NPC, CL_NPC_BY, CL_NPC_CARDS, CL_ITEMS, CL_ITEM_BY, CL_TIER, CL_RULES, CL_UNIQ, CL_UNAME, CL_START, clBuyWhy, clLevel, clItemStat, clItems, clQuestTargets, clUniqAt, clUniqOf, applyMap, ensureMap, COLORS, PLACES, NPC_BY_ID, get mapMode() { return mapMode; } }); Object.defineProperty(window.GS, 'MAP_W', { get: () => MAP_W }); Object.defineProperty(window.GS, 'MAP_H', { get: () => MAP_H }); // v52 Oblačné město na klasickém enginu
Object.assign(window.GS, { CL61, CL60, CL60_OC, CL60_OC_BY, CL60_SEARCH, clCounts, clFights, clUSt, clUMax, clCardPrice, clKonklaveWhy, clShopItems, clMarketOpts, clMarketReq, clCardModal, clItemCardHTML, clOcCardHTML, clPickSearch, clSearchW, clSearchItems, clNeedGuard, clNotCounting, clAiRecruit, clAiFree, clAiShop, clAiSwap, clAiLocValue, clGenericDone, STATUS, startTurnStatus, addStatus }); // v60
Object.assign(window.GS, { randomizeAllHeroes, setupStartWhy, openModeRules, playModeVideo, INTRO_CLASSIC_SRC, INTRO_CLOUD_SRC, poisonArrowTargets, usePoisonArrow, wolfReady, wolfTargets, wolfPower, sendHarganWolf, gruptaVisit, MENU_IMG, setSetupAlign, HERO_FRAME_SLOTS, aiSavingForMerc, aiWantsCreature, MAGICAL_CREATURES, CREATURE_BY_ID, CREATURE_BOSSES, CREATURE_MAX_MAP, canBindCreature, creatureOf, activeCreatures, spawnCreature, creatureRoundStart, frogRevive, snakeReady, npcSnakeRetry, catReady, catWhy, catTeleportTo, bindCreatureChoice, ASSETS, equipMaxOf, isMordraga, mordTired, KASARNA_COST, MERCENARIES, MERC_BY_ID, mercOf, canHireMerc, kasarnaLock, openKasarnaModal, isMole, sanitizeItems, stealReady, stealOpts, STEAL_CD, isThief, isShell, fatigueAt, fatigueLeft, fatigueTick, startTurnStatus, FATIGUE_EVERY, FATIGUE_HP, finishBossFight, isZyr, stoneReady, eggOf, eggAge, eggLate, eggPen, eggSpots, eggBadge, STONE_CD, EGG_EVERY, EGG_PEN, npcHide, combatReroll, combatKeep, npcFailDmg, TRAIN_ALLOW, ROLE, aiLocValue, isDipl, combatSfxRole, combatSfxKey, playCombatRoleSfx, pvpRoll }); // v22/v23/v37 – pro testy
Object.assign(window.GS, { canGruptaKnife, gruptaKnifeThrow, sellPrice, hasBlackMarketHere }); // v74
Object.assign(window.GS, { LAWSUIT_HEROES, lawsuitOn, lawsuitReady, lawsuitTargets, useLawsuit, openLawsuitModal, lawsuitVisit, combatCycleCard }); // v77
Object.assign(window.GS, { netNotifyCfg, netNotifySave, netNotifyOn, netMyNotifyTopic, netSyncMyNotify, netPushNotify, netCloudSave, netCloudLoad, netCloudCheck, netCloudResume, netHostResume, netTurnHandoff, netAsyncLocal, netHostLive, openNotifyModal, netNtfyBase }); // v79
Object.assign(window.GS, { HAB, habWhy, habReady, useHeroAbility: (...a) => useHeroAbility(...a), aiHeroAbility, HAB_DESC }); // v82
})();
