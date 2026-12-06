// v33 „šťáva“: zvuky (WebAudio), fronta hlášek, animace souboje a chůze po mapě.
// Čistě prezentační – stav hry S nemění. Respektuje prefers-reduced-motion a zákaz autoplay.
(function (w) {
  const KEY = 'grumpstone_sfx';
  const J = {
    vol: 0.65, mute: false, unlocked: false, ctx: null, master: null,
    played: [], last: null, toasts: [], forceReduced: false,
    walking: {}, bars: {}, fx: [], lastLog: 0, _toastAt: {}, _res: '', chaTalk: null, lastVoice: null, lastBabble: null,
    _walkT: {}, _listen: false
  };

  const reduced = () => !!(J.forceReduced || (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches));

  function load() {
    try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') { if (typeof o.vol === 'number') J.vol = Math.max(0, Math.min(1, o.vol)); J.mute = !!o.mute; } } catch (e) {}
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ vol: J.vol, mute: J.mute })); } catch (e) {} }

  function ensureCtx() {
    if (J.ctx) return J.ctx;
    const AC = w.AudioContext || w.webkitAudioContext; if (!AC) return null;
    J.ctx = new AC();
    J.master = J.ctx.createGain();
    J.master.gain.value = J.mute ? 0 : J.vol;
    J.master.connect(J.ctx.destination);
    return J.ctx;
  }
  function applyGain() { if (J.master) J.master.gain.setValueAtTime(J.mute ? 0 : J.vol, J.ctx ? J.ctx.currentTime : 0); }

  function unlock() {
    J.unlocked = true;
    const c = ensureCtx(); if (!c) return;
    if (c.state === 'suspended') c.resume().catch(() => {});
    try {
      const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource(); s.buffer = b; s.connect(J.master); s.start(0);
    } catch (e) {}
    preloadRoleSfx();
  }

  function env(g, t, a, d, r, peak) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * 0.55), t + a + d);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d + r);
  }
  function osc(type, freq, dur, peak, slide) {
    const c = J.ctx; if (!c || !J.master) return;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(1, slide), t + dur);
    env(g, t, 0.012, dur * 0.35, dur * 0.6, peak);
    o.connect(g); g.connect(J.master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, peak, type, freq, q) {
    const c = J.ctx; if (!c || !J.master) return;
    const n = Math.max(1, Math.floor(c.sampleRate * dur)), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq || 800, c.currentTime); f.Q.value = q || 0.7;
    const g = c.createGain(); env(g, c.currentTime, 0.005, dur * 0.2, dur * 0.75, peak);
    src.connect(f); f.connect(g); g.connect(J.master); src.start(); src.stop(c.currentTime + dur + 0.02);
  }

  const FX = {
    click: () => osc('square', 1400, 0.03, 0.07),
    coin: () => { osc('sine', 1400, 0.08, 0.22); setTimeout(() => osc('sine', 1900, 0.1, 0.18), 50); },
    step: () => { osc('triangle', 170, 0.06, 0.14, 90); noise(0.05, 0.08, 'lowpass', 500); },
    dice: () => { noise(0.04, 0.1, 'highpass', 1800); osc('square', 700, 0.04, 0.06); },
    whoosh: () => { noise(0.18, 0.22, 'bandpass', 1400, 1.2); osc('sine', 720, 0.16, 0.14, 280); },
    slash: () => { noise(0.12, 0.32, 'bandpass', 2200, 2.2); osc('sawtooth', 900, 0.11, 0.16, 180); },
    hit: () => { osc('sine', 90, 0.14, 0.4, 40); noise(0.08, 0.28, 'lowpass', 700); },
    heal: () => { osc('sine', 523, 0.12, 0.16); setTimeout(() => osc('sine', 784, 0.14, 0.14), 80); },
    success: () => { osc('sine', 880, 0.1, 0.2); setTimeout(() => osc('sine', 1320, 0.14, 0.18), 90); },
    failure: () => { osc('square', 220, 0.14, 0.16, 110); noise(0.12, 0.12, 'lowpass', 400); },
    victory: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => osc('triangle', f, 0.22, 0.22), i * 130)); },
    defeat: () => { [196, 155, 130].forEach((f, i) => setTimeout(() => osc('sawtooth', f, 0.32, 0.2, f * 0.7), i * 180)); },
    // v34 KMSU-20: charisma vs charisma boss – Animal-Crossing-like blablabla (no copyrighted samples)
    talk: () => babble('talk', (J.chaTalk && J.chaTalk.gender) || 'm'),
    laugh: () => babble('laugh', (J.chaTalk && J.chaTalk.gender) || 'm'),
    hmph: () => babble('hmph', (J.chaTalk && J.chaTalk.gender) || 'm')
  };

  function formant(t0, dur, f0, f1, f2, peak) {
    const c = J.ctx; if (!c || !J.master) return;
    const o = c.createOscillator(), g = c.createGain();
    const bp1 = c.createBiquadFilter(), bp2 = c.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t0);
    bp1.type = 'bandpass'; bp1.frequency.setValueAtTime(f1, t0); bp1.Q.value = 6;
    bp2.type = 'bandpass'; bp2.frequency.setValueAtTime(f2, t0); bp2.Q.value = 5;
    env(g, t0, 0.012, dur * 0.35, dur * 0.55, peak);
    o.connect(bp1); bp1.connect(bp2); bp2.connect(g); g.connect(J.master);
    o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function voiceF0(gender, who) {
    const f = gender === 'f';
    if (who === 'boss') return f ? 190 : 95;
    return f ? 245 : 125;
  }
  const VOWELS = [[750, 1200], [500, 900], [430, 800], [320, 2300], [550, 1700]];
  function babble(kind, gender) {
    const c = ensureCtx(); if (!c) return;
    J.lastVoice = gender === 'f' ? 'f' : 'm';
    J.lastBabble = kind;
    const t0 = c.currentTime;
    if (kind === 'talk') {
      const f0b = voiceF0(gender, 'hero'), n = 5 + (Math.random() * 3 | 0);
      let t = t0;
      for (let i = 0; i < n; i++) {
        const v = VOWELS[Math.floor(Math.random() * VOWELS.length)];
        const dur = 0.055 + Math.random() * 0.05;
        const f0 = f0b * (0.9 + Math.random() * 0.22);
        const sc = gender === 'f' ? 1.22 : 1;
        formant(t, dur, f0, v[0] * sc, v[1] * sc, 0.2);
        t += dur + 0.018 + Math.random() * 0.03;
      }
      return;
    }
    if (kind === 'laugh') {
      const f0b = voiceF0(gender, 'hero'), n = 3 + (Math.random() * 2 | 0);
      for (let i = 0; i < n; i++) {
        const t = t0 + i * 0.13;
        const f0 = f0b * (1.05 + i * 0.08);
        const sc = gender === 'f' ? 1.25 : 1;
        formant(t, 0.07, f0, 700 * sc, 1400 * sc, 0.24);
        // breathy "h"
        const srcN = Math.max(1, Math.floor(c.sampleRate * 0.04)), buf = c.createBuffer(1, srcN, c.sampleRate), d = buf.getChannelData(0);
        for (let k = 0; k < srcN; k++) d[k] = Math.random() * 2 - 1;
        const src = c.createBufferSource(); src.buffer = buf;
        const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(1800 * sc, t); f.Q.value = 0.8;
        const g = c.createGain(); env(g, t, 0.005, 0.02, 0.04, 0.12);
        src.connect(f); f.connect(g); g.connect(J.master); src.start(t); src.stop(t + 0.06);
      }
      return;
    }
    // hmph / pfff – boss talks back (a bit lower)
    const f0 = voiceF0(gender, 'boss');
    formant(t0, 0.11, f0 * 0.85, 400, 900, 0.2);
    noise(0.14, 0.16, 'bandpass', gender === 'f' ? 1600 : 900, 0.8);
  }
  function setChaTalk(on, gender) {
    J.chaTalk = on ? { gender: gender === 'f' ? 'f' : 'm' } : null;
  }

  // v38: bojové nahrávky podle role (diplomat teď; mág, bojovník/asasín a tank, až přijdou soubory)
  const ROLE_COMBAT_SFX = {
    diplomat: ['assets/sfx/diplomat_combat.mp3', 'assets/sfx/diplomat_combat.m4a']
  };
  const CLIP = { bufs: {}, loading: {}, src: null, playing: null, pending: null, fightKey: null };

  function fetchBuf(url) {
    return fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.arrayBuffer(); })
      .then(ab => { const c = ensureCtx(); if (!c) throw new Error('noctx'); return c.decodeAudioData(ab.slice(0)); });
  }
  function preloadRoleSfx() {
    if (!ensureCtx()) return;
    Object.keys(ROLE_COMBAT_SFX).forEach(role => {
      if (CLIP.bufs[role] || CLIP.loading[role]) return;
      const urls = ROLE_COMBAT_SFX[role];
      const tryN = i => {
        if (i >= urls.length) { CLIP.loading[role] = false; return Promise.resolve(null); }
        return fetchBuf(urls[i]).then(b => { CLIP.bufs[role] = b; CLIP.loading[role] = false; return b; }).catch(() => tryN(i + 1));
      };
      CLIP.loading[role] = true;
      CLIP._load = (CLIP._load || Promise.resolve()).then(() => tryN(0));
    });
  }
  function stopCombatSfx() {
    try { if (CLIP.src) { CLIP.src.onended = null; CLIP.src.stop(); } } catch (e) {}
    CLIP.src = null; CLIP.playing = null; CLIP.pending = null; CLIP.fightKey = null;
  }
  function playCombatRole(role, fightKey) {
    if (fightKey && CLIP.fightKey === fightKey) return; // jednou za souboj – nepřekrývat ani neopakovat
    J.last = role; J.played.push(role); if (J.played.length > 80) J.played.shift();
    if (fightKey) CLIP.fightKey = fightKey;
    if (J.mute || !J.unlocked) return;
    const start = buf => {
      if (!buf || J.mute || !J.unlocked) return;
      if (CLIP.src) { try { CLIP.src.onended = null; CLIP.src.stop(); } catch (e) {} }
      const src = J.ctx.createBufferSource(); src.buffer = buf; src.connect(J.master);
      src.onended = () => { if (CLIP.src === src) { CLIP.src = null; CLIP.playing = null; } };
      CLIP.src = src; CLIP.playing = role;
      try { src.start(0); } catch (e) {}
    };
    preloadRoleSfx();
    if (CLIP.bufs[role]) return start(CLIP.bufs[role]);
    CLIP.pending = role;
    (CLIP._load || Promise.resolve()).then(() => { if (CLIP.pending === role) { CLIP.pending = null; start(CLIP.bufs[role]); } });
  }

  function play(name) {
    if (ROLE_COMBAT_SFX[name]) { playCombatRole(name, null); return; }
    J.last = name; J.played.push(name); if (J.played.length > 80) J.played.shift();
    if (J.mute || !J.unlocked) return;
    if (!ensureCtx()) return;
    if (J.ctx.state === 'suspended') J.ctx.resume().catch(() => {});
    const fn = FX[name]; if (fn) try { fn(); } catch (e) {}
  }

  function plain(s) { return String(s == null ? '' : s).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); }

  function classify(t) {
    if (/🏆|porazil bosse|vyhrál|Vítězství nad/.test(t)) return 'victory';
    if (/☠️ .*(padl v souboji|klesl v souboji)|padl jsi|Prohra –/.test(t)) return 'defeat';
    if (/neúspěch|se nepovedlo|neuchytila|prohrál v herně|žoldáci utekli|nikdo mu nevěřil|kouzlo se rozplynulo/.test(t)) return 'failure';
    if (/koupil |zabral území|uhranul |Výhra!|povedlo|odměna:|\+1 léčivý/.test(t)) return 'success';
    if (/\+\d+\s*🪙|zlaťák/.test(t) && !(/−\d+|prohrál|zaplatil/i.test(t))) return 'coin';
    return null;
  }

  function ensureTray() {
    let t = document.getElementById('juice-toasts');
    if (!t) {
      t = document.createElement('div'); t.id = 'juice-toasts'; t.setAttribute('aria-live', 'polite');
      const host = document.getElementById('board-wrap') || document.body; host.appendChild(t);
    }
    return t;
  }
  function notify(text, kind) {
    const t = plain(text); if (!t) return;
    const now = Date.now();
    if (J._toastAt[t] && now - J._toastAt[t] < 400) return;
    J._toastAt[t] = now;
    const snd = kind === 'silent' ? null : (kind && FX[kind] ? kind : classify(t));
    if (snd) play(snd);
    const tray = ensureTray(), d = document.createElement('div');
    d.className = 'juice-toast' + (snd === 'victory' ? ' ok' : snd === 'defeat' || snd === 'failure' ? ' bad' : snd === 'success' || snd === 'coin' ? ' ok' : '');
    d.textContent = t;
    tray.appendChild(d);
    J.toasts.push(t);
    if (J.toasts.length > 24) J.toasts.shift();
    while (tray.children.length > 4) tray.removeChild(tray.firstChild);
    const ms = reduced() ? 1600 : (/→|pochod|se plaví|teleport|stopuje/.test(t) ? 1600 : 2400);
    setTimeout(() => { d.classList.add('out'); setTimeout(() => d.remove(), 280); }, ms);
  }

  function shake(el) {
    if (!el || reduced()) return;
    el.classList.remove('juice-shake'); void el.offsetWidth; el.classList.add('juice-shake');
    J.fx.push('shake'); setTimeout(() => el.classList.remove('juice-shake'), 400);
  }
  function flash(el) {
    if (!el || reduced()) return;
    el.classList.remove('juice-flash'); void el.offsetWidth; el.classList.add('juice-flash');
    J.fx.push('flash'); setTimeout(() => el.classList.remove('juice-flash'), 400);
  }
  function floatNum(el, n, kind) {
    if (!el || !n || reduced()) return;
    const f = document.createElement('div');
    f.className = 'cb-float ' + (kind || (n > 0 ? 'heal' : 'dmg'));
    f.textContent = (n > 0 ? '+' : '') + n;
    const host = el.closest('.cb-hero, .cb-boss, .cb-pvp-side, .inv-card, .inv-fight, .cb-bar') || el;
    const box = host; if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    box.appendChild(f); J.fx.push('float:' + n);
    setTimeout(() => f.remove(), 1000);
  }

  function scanBars(root) {
    if (!root) return;
    root.querySelectorAll('.cb-bar').forEach((bar, i) => {
      const fill = bar.querySelector('i:not(.ghost)') || bar.querySelector('i'); if (!fill) return;
      let ghost = bar.querySelector('i.ghost');
      if (!ghost) { ghost = document.createElement('i'); ghost.className = 'ghost'; fill.classList.add('fill'); bar.insertBefore(ghost, fill); }
      const w = parseFloat(fill.style.width);
      if (isNaN(w)) return;
      const key = (root.id || 'r') + ':' + (bar.getAttribute('data-juice') || bar.className) + ':' + i;
      const prev = J.bars[key]; J.bars[key] = w;
      if (prev == null || prev === w || reduced()) { ghost.style.width = w + '%'; fill.style.width = w + '%'; return; }
      fill.style.transition = 'none'; ghost.style.transition = 'none';
      fill.style.width = prev + '%'; ghost.style.width = prev + '%';
      void fill.offsetWidth;
      fill.style.transition = ''; ghost.style.transition = '';
      fill.style.width = w + '%';
      setTimeout(() => { if (ghost.parentNode) ghost.style.width = w + '%'; }, 180);
      const max = +bar.getAttribute('data-max') || 0, v0 = max ? Math.round(prev / 100 * max) : 0, v1 = +bar.getAttribute('data-v');
      const delta = (max && !isNaN(v1)) ? (v1 - v0) : 0;
      if (delta < 0) { floatNum(bar, delta, 'dmg'); const box = bar.closest('.cb-hero, .cb-boss, .cb-pvp-side, .inv-card, .inv-fh, .inv-fight') || bar; shake(box); flash(box); const cha = J.chaTalk, bossHit = !!(box && (box.classList.contains('cb-boss') || (box.closest && box.closest('.cb-boss')))); play(cha ? (bossHit ? 'laugh' : 'hmph') : 'hit'); }
      else if (delta > 0) { floatNum(bar, delta, 'heal'); play('heal'); }
    });
  }
  function scanResult(root) {
    if (!root) return;
    const res = root.querySelector('.cb-result, .inv-result, .orc-res'); if (!res) { J._res = ''; return; }
    const key = plain(res.textContent).slice(0, 80); if (!key || key === J._res) return; J._res = key;
    if (/Vítěz|poražena|🏆/.test(key) && !/Remíza/.test(key)) play('victory');
    else if (/Prohra|padl jsi|☠️|armádě nepodařilo|ORČÍ ARMÁDA/.test(key) && /padl|Prohra|nepodařilo|poražen/i.test(key) && /☠️|Prohra|nepodařilo|padl jsi/.test(key)) play('defeat');
    else if (/Prohra|padl jsi|☠️ orčí|armádu nepodařilo|ORČÍ ARMÁDA P/.test(key)) play(/Poražena|🏆/.test(key) ? 'victory' : 'defeat');
  }
  function afterCombat(root) { const r = root || document.getElementById('combat-body') || document.getElementById('combat'); if (!r) return; scanBars(r); scanResult(r); }

  function pathBetween(ADJ, BY_ID, from, to, limit) {
    if (!from || !to || from === to) return [from || to];
    const prev = { [from]: null }, q = [from];
    while (q.length) {
      const a = q.shift(); const n = ADJ[a]; if (!n) continue;
      for (const b of n) {
        if (prev[b] !== undefined || !BY_ID[b]) continue;
        prev[b] = a; q.push(b);
        if (b === to) {
          const p = [to]; let x = to; while (prev[x] != null) { x = prev[x]; p.push(x); } p.reverse();
          return p;
        }
      }
      if (limit && Object.keys(prev).length > limit) break;
    }
    return [from, to];
  }

  function walkEl(id, el, spots, stepMs, onStep) {
    if (J._walkT[id]) { clearTimeout(J._walkT[id]); J._walkT[id] = 0; }
    if (!el || !spots || !spots.length) { delete J.walking[id]; return; }
    if (reduced() || spots.length === 1) {
      const g = spots[spots.length - 1]; el.style.transition = 'none'; el.style.left = g.left; el.style.top = g.top;
      el.classList.remove('pawn-walk'); delete J.walking[id]; return;
    }
    J.walking[id] = { spots, i: 0 };
    el.classList.add('pawn-walk');
    const hop = () => {
      const W = J.walking[id]; if (!W || !el.isConnected) { delete J.walking[id]; return; }
      if (W.i >= W.spots.length) { el.classList.remove('pawn-walk'); el.style.transition = ''; delete J.walking[id]; return; }
      const s = W.spots[W.i++];
      el.style.transition = `left ${stepMs * 0.92}ms ease-in-out, top ${stepMs * 0.92}ms ease-in-out`;
      el.style.left = s.left; el.style.top = s.top;
      if (W.i > 1 && onStep) onStep();
      J._walkT[id] = setTimeout(hop, stepMs);
    };
    const first = spots[0];
    el.style.transition = 'none'; el.style.left = first.left; el.style.top = first.top; void el.offsetWidth;
    J.walking[id].i = 1; hop();
  }

  function setMute(on) { J.mute = !!on; applyGain(); save(); syncUi(); }
  function setVol(v) { J.vol = Math.max(0, Math.min(1, +v || 0)); if (J.vol === 0) J.mute = true; applyGain(); save(); syncUi(); }
  function syncUi() {
    const b = document.getElementById('menu-mute'), sl = document.getElementById('menu-vol');
    if (b) { b.textContent = J.mute ? '🔇 Ztlumeno' : '🔊 Zvuky'; b.setAttribute('aria-pressed', J.mute ? 'true' : 'false'); }
    if (sl) sl.value = String(Math.round(J.vol * 100));
  }
  function boot() {
    load();
    if (J._listen) return syncUi();
    J._listen = true;
    const u = () => unlock();
    ['pointerdown', 'keydown', 'touchstart'].forEach(ev => document.addEventListener(ev, u, { capture: true, passive: true }));
    document.addEventListener('click', e => {
      const b = e.target.closest('button, .btn');
      if (b && !b.disabled && !b.classList.contains('gdie') && !b.closest('#juice-toasts')) play('click');
    }, true);
    syncUi();
    const b = document.getElementById('menu-mute'), sl = document.getElementById('menu-vol');
    if (b) b.onclick = ev => { ev.stopPropagation(); unlock(); setMute(!J.mute); };
    if (sl) sl.oninput = () => { unlock(); J.mute = false; setVol((+sl.value) / 100); };
  }

  function netLogs(oldArr, newArr) {
    if (!newArr || !newArr.length) return;
    const oldN = oldArr ? oldArr.length : 0, oldLast = oldN ? plain(oldArr[oldN - 1].t || oldArr[oldN - 1]) : '';
    let start = 0;
    if (oldN && newArr.length >= oldN && plain(newArr[oldN - 1].t || newArr[oldN - 1]) === oldLast) start = oldN;
    else if (oldLast) { const i = newArr.findIndex((e, k) => k >= newArr.length - 12 && plain(e.t || e) === oldLast); start = i >= 0 ? i + 1 : Math.max(0, newArr.length - 6); }
    else start = Math.max(0, newArr.length - 4);
    newArr.slice(start).forEach(e => notify(e.t || e));
  }

  w.Juice = J;
  w.createJuice = () => J;
  Object.assign(J, { boot, play, notify, unlock, setMute, setVol, setChaTalk, reduced, plain, classify, afterCombat, scanBars, scanResult, pathBetween, walkEl, shake, flash, floatNum, netLogs, syncUi, save, load, KEY, ROLE_COMBAT_SFX, playCombatRole, stopCombatSfx, preloadRoleSfx, combatSfxPlaying: () => CLIP.playing || null });
})(window);
