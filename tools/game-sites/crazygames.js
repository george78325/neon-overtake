// Runs inside the game, only in the CrazyGames build (node build.js --crazygames). It talks to the CrazyGames SDK:
// loading and gameplay events, their sound switch and the player's CrazyGames name. If the SDK is missing or slow,
// nothing waits for it and the game plays as normal. Progress is in localStorage, which CrazyGames saves by itself.
{ const sdk = () => CGS.ok && window.CrazyGames.SDK, tell = f => { const s = sdk(); if (s) try { f(s); } catch (e) { console.warn('CrazyGames', e); } };
  // ---- a driver without any typing: their CrazyGames name, or a guest name ----
  const AUTO = 'cgName';
  const setName = name => { const p = profile(), last = store.get(AUTO); if (!p || (last !== null && p.name === last)) { // never over a name they chose
    const used = Object.values(DRV).map(d => d[2]), free = Array.from({ length: 40 }, (_, i) => i + 50).filter(n => !used.includes(n)), reg = (navigator.language || '').split('-')[1], c = COUNTRIES.find(x => x[1] && x[1] === reg);
    name = String(name).replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 18); if (name.length < 2) return;
    store.set('profile', Object.assign({ country: c ? c[0] : 'GBR', num: pickR(free), stats: { races: 0, wins: 0, podiums: 0, poles: 0, best: 0 } }, p || {}, { name })); store.set('mpname', name); store.set(AUTO, name);
    applyProfile(); renderDriver(); } };
  const user = u => { if (u && u.username) setName(u.username); };
  // ---- PLAY GAME goes straight to the track the first time: no forms, and the lesson can be left whenever you like ----
  CGS.first = () => { if (!profile()) setName('Rookie ' + (100 + Math.random() * 900 | 0)); store.set('cgPlayed', 1); store.set('welcomed', 1); store.set('lsn', 'skip');
    S.assist = 1; S.diff = 0; store.set('set', S); // many people here have never played a racing game: some help, and the easiest rivals
    lessonStart(); };
  // ---- the dashboard shrinks in a small window: keep its smallest words at 11 pixels ----
  const _hl = hudLayout; hudLayout = function () { _hl(); const d = $('dash'), w = d && d.offsetWidth; if (w) d.style.setProperty('--mf', (11.1 * w / d.getBoundingClientRect().width).toFixed(2) + 'px'); };
  // ---- their sound switch wins over the game's own ----
  const sound = s => { CGS.mute = !!(s && s.muteAudio); if (au.cg) au.cg.gain.value = CGS.mute ? 0 : 1; };
  // ---- tell them when someone is really driving ----
  let on = false, won = false;
  setInterval(() => { if (!sdk()) return;
    const now = G.mode !== 'demo' && !G.paused && !G.replay && !G.photo && (G.state === 'race' || G.state === 'lights');
    if (now !== on) { on = now; tell(s => on ? s.game.gameplayStart() : s.game.gameplayStop()); }
    const w = G.state === 'results' && G.mode === 'race' && !!P && !P.dnf && finalOrder()[0] === P; if (w && !won) tell(s => s.game.happytime()); won = w;
  }, 250);
  CGS.ready.then(() => { if (!sdk()) return; tell(s => s.game.loadingStop());
    tell(s => { sound(s.game.settings); s.game.addSettingsChangeListener(sound); });
    tell(s => { s.user.addAuthListener(user); s.user.getUser().then(user).catch(() => {}); }); });
}
