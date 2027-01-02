// Builds the version of Overtake for itch.io and other game sites: the same game with made-up teams, drivers and tracks.
//   npm install && npm run build            -> dist/overtake-game-site.zip
//   node build.js --server https://...      -> play online against another server (for testing)
//   node build.js --crazygames              -> dist/overtake-crazygames.zip: no online, CrazyGames SDK, straight to the track
//   node build.js --no-online               -> no online races or shared leaderboards, so it never talks to the server
// It reads public/ and never changes it. Every replacement must match exactly the expected number of times: if the game
// has changed so that one doesn't, the build stops and says which, instead of quietly uploading real names.
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { minify_sync } = require('terser');
const { TEAMS, DRIVERS, TRACKS, REAL } = require('./names.js');
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const CRAZY = process.argv.includes('--crazygames'), SDK = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';
const ONLINE = !CRAZY && !process.argv.includes('--no-online'), SERVER = (arg('--server') || 'https://neon-overtake.onrender.com').replace(/\/+$/, '');
const PUB = path.join(__dirname, '../../public'), MOD = path.join(__dirname, 'node_modules'), DIST = path.join(__dirname, 'dist'), OUT = path.join(DIST, CRAZY ? 'crazygames' : 'game');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });

let h = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
const q = s => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'", hx = n => '0x' + n.toString(16).padStart(6, '0');
function swap(what, from, to, times = 1) { // replace exactly `times` matches (0 = one or more)
  const re = from instanceof RegExp ? from : new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
  const n = (h.match(re) || []).length; if (times ? n !== times : !n) throw new Error(`${what}: expected ${times || 'some'}, found ${n}. The game has changed, so update tools/game-sites/build.js`);
  h = h.replace(re, typeof to === 'function' ? to : () => to);
}

// ---- page head: no links to the website, no search engine text, no app install, everything loaded from the upload itself ----
swap('old-save import', /<script>\(function\(\)\{try\{var O='apex'[\s\S]*?<\/script>\n/g, '');
swap('page info', /<(?:meta (?:name="(?:description|keywords|author|robots|claude:search|twitter:[a-z]+|apple-mobile-web-app-[a-z-]+|mobile-web-app-capable)"|property="og:[^"]+")|link rel="(?:manifest|apple-touch-icon|canonical|preconnect)")[^>]*>\n?/g, '', 0);
swap('search data', /<script type="application\/ld\+json">[\s\S]*?<\/script>\n/g, '');
swap('title', /<title>[^<]*<\/title>/g, '<title>Overtake</title>');
swap('fonts', /<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g, '<link href="fonts/fonts.css" rel="stylesheet">');
swap('3D engine', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', 'three.min.js', 0);
swap('install button', /<button id="instBtn"[^>]*>[^<]*<\/button>/g, '');
swap('install script', /<script>\(function\(\)\{var b=document\.getElementById\('instBtn'\)[\s\S]*?<\/script>\n/g, '');

// ---- teams ----
const teamId = /\{name:'[^']*',full:'[^']*',(spon:[^\n]*?)c:0x\w+,a:0x\w+,k:0x\w+,car:\{id:'(t_\w+)',name:'[^']*'/g, seen = [], old = [];
h.replace(teamId, (m, r, id) => { old.push(/name:'([^']*)'/.exec(m)[1]); return m; });
swap('teams', teamId, (m, rest, id) => { const t = TEAMS[seen.length]; if (t.id !== id) throw new Error('teams are in a different order: ' + id); seen.push(id);
  return `{name:${q(t.name)},full:${q(t.full)},${rest}c:${hx(t.c)},a:${hx(t.a)},k:${hx(t.k)},car:{id:'${id}',name:${q(t.car)}`; }, 10);
swap('team colours', /^ (t_\w+):\{c:0x\w+,a:0x\w+,k:0x\w+,(.*?)neon:0x\w+,neon2:0x\w+,/gm, (m, id, rest) => { const t = TEAMS.find(x => x.id === id);
  return ` ${id}:{c:${hx(t.c)},a:${hx(t.a)},k:${hx(t.k)},${rest}neon:${hx(t.n[0])},neon2:${hx(t.n[1])},`; }, 10);
const css = n => '#' + n.toString(16).padStart(6, '0');
const SHAPES = [ // simple badges: b = body colour, a = accent
  (b, a) => `<path d="M12 1 23 12 12 23 1 12Z" fill="${b}"/><path d="M12 5v14M7 9l5 4 5-4M8 14l4 3 4-3" fill="none" stroke="${a}" stroke-width="2"/>`,
  (b, a) => `<rect x="1" y="1" width="22" height="22" rx="4" fill="${b}"/><path d="M6 18V6l12 12V6" fill="none" stroke="${a}" stroke-width="3"/>`,
  (b, a) => `<rect x="1" y="1" width="22" height="22" rx="11" fill="${b}"/><path d="M8 5v14M17 5l-8 7 8 7" fill="none" stroke="${a}" stroke-width="3"/>`,
  (b, a) => `<path d="M7 1h10l6 6v10l-6 6H7l-6-6V7Z" fill="${b}"/><path d="M12 4 18 13H6ZM10.500 13h3v6h-3Z" fill="${a}"/>`,
  (b, a) => `<circle cx="12" cy="12" r="11" fill="${b}"/><circle cx="12" cy="12" r="4.500" fill="${a}"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="${a}" stroke-width="2"/>`,
  (b, a) => `<path d="M2 2h20v11q0 6-10 10Q2 19 2 13Z" fill="${b}"/><path d="M4 9q5 0 8 6 3-6 8-6" fill="none" stroke="${a}" stroke-width="3"/>`,
  (b, a) => `<rect x="1" y="1" width="22" height="22" rx="4" fill="${b}"/><path d="M5 17a7 7 0 0 1 14 0Z" fill="${a}"/><path d="M3 20h18" stroke="${a}" stroke-width="2"/>`,
  (b, a) => `<rect x="1" y="1" width="22" height="22" rx="4" fill="${b}"/><path d="M5 19 19 5M9 15V8M13 11V5M9 15h7M13 11h6" stroke="${a}" stroke-width="2"/>`,
  (b, a) => `<path d="M12 1 22 6.500v11L12 23 2 17.500v-11Z" fill="${b}"/><path d="M8 18V7h9M8 12.500h7" fill="none" stroke="${a}" stroke-width="3"/>`,
  (b, a) => `<path d="M5 2h18l-4 20H1Z" fill="${b}"/><path d="M8.500 6v12M15.500 6v12M8.500 12h7" stroke="${a}" stroke-width="3"/>`];
old.forEach((n, i) => swap('badge of team ' + (i + 1), new RegExp(`^ '${n}':'<[^\\n]*?'(,|\\}\\)\\);)$`, 'gm'), (m, end) => ` ${q(TEAMS[i].name)}:'${SHAPES[i](css(TEAMS[i].c), css(TEAMS[i].a))}'${end}`));

// ---- drivers ----
const oldDrv = /const DRIVERS=\[([^\]]*)\]/.exec(h)[1].split(',').map(s => s.trim().slice(1, -1));
if (oldDrv.length !== 20) throw new Error('expected 20 drivers, found ' + oldDrv.length);
swap('drivers', /const DRIVERS=\[[^\]]*\];/g, `const DRIVERS=[${DRIVERS.map(d => q(d[0])).join(',')}];`);
swap('driver details', /const DRV=\{[\s\S]*?\]\};/g, `const DRV={${DRIVERS.map(d => `${d[0]}:[${q(d[1])},${q(d[2])},${d[3]}]`).join(',')}};`);
swap('old driver names', /const DRVOLD=\{[\s\S]*?\]\};/g, 'const DRVOLD={};');
swap('driver talent', /const TALENT=\{([^}]*)\}/g, (m, body) => { const t = Object.fromEntries(body.split(',').map(x => x.split(':').map(s => s.trim())));
  return `const TALENT={${oldDrv.map((n, i) => { if (!(n in t)) throw new Error('no talent for ' + n); return DRIVERS[i][0] + ':' + t[n]; }).join(',')}}`; });
swap('old team names', /const TEAM7=\[\[.*\]\];/g, 'const TEAM7=[];');

// ---- tracks ----
let ti = 0; swap('tracks', /\{"name":"[^"]*","sub":"[^"]*",(?="th":)/g, () => { const t = TRACKS[ti++]; return `{"name":${JSON.stringify(t[0])},"sub":${JSON.stringify(t[2])},`; }, 10);
swap('track ids', /"real":"[a-z]{2}-\d{4}",/g, '', 10);
swap('short track names', /trkS=i=>\[[^\]]*\]/g, `trkS=i=>[${TRACKS.map(t => q(t[1])).join(',')}]`);
swap('race names', /const GPN=\[[^\]]*\]/g, `const GPN=[${TRACKS.map(t => q(t[3])).join(',')}]`);
swap('harbour skyline', "neon:true,lm:'mbs'", "neon:true,lm:'wheel'"); // a plain big wheel instead of a famous hotel

// ---- words on screen ----
swap('splash text', 'on ten real circuits, from Monaco to Suzuka.', 'on ten circuits, from Port Azure to Kazemori.');
swap('circuit wording', /on ten real circuits/g, 'on ten circuits', 0);
swap('yacht', 'Yacht in Monaco', 'Yacht in Port Azure');
swap('film', 'about life in Formula 1', 'about life in top-level racing');
swap('an F1 driver', /\ban F1 driver/g, 'a racing driver', 0);
swap('F1 teams', /ten F1 teams/g, 'ten teams', 0);
swap('the grid', 'on the Formula 1 grid', 'on the World Series grid');
swap('the title', 'the Formula 1 world champion', 'the World Series champion');
swap('Formula 1', /(?<![\w-])Formula 1(?![\w-])/g, 'the World Series', 0);
h = h.replace(/Our the World Series/g, 'Our World Series').replace(/Your the World Series/g, 'Your World Series');
// shared leaderboards can hold car names from the website: show a car only if this version has it
swap('leaderboard car', "${e.car&&k!=='rt'?", "${e.car&&k!=='rt'&&(CARS.some(x=>x.name===e.car)||TEAMS.some(x=>x.car.name===e.car))?");
swap('leaderboard note', 'Everyone who plays on this website.', 'Everyone who plays Overtake, here and on other sites.');

// ---- the game server is on another address now, and may need up to a minute to wake up ----
if (ONLINE) {
  swap('server calls', "fetch('/api/", `fetch(${q(SERVER)}+'/api/`, 0);
  swap('online address', "(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws'", q(SERVER.replace(/^http/, 'ws') + '/ws'));
  swap('online wait', "reject(new Error('timeout'))}},8000)", "reject(new Error('timeout'))}},70000)");
  swap('connecting text', "mpStatus('Connecting…')", "mpStatus('Connecting… the first time can take up to a minute')", 0);
  swap('leaderboard check', /try\{const r=await fetch\(([^;]*?)\/api\/lb\/ping',\{cache:'no-store'\}\);if\(r\.ok\)\{LB\.mode='srv';return\}\}catch\(e\)\{\}/g, (m, a) =>
    `const up=fetch(${a}/api/lb/ping',{cache:'no-store'}).then(r=>!!r.ok).catch(()=>false);if(await Promise.race([up,new Promise(r=>setTimeout(()=>r(false),4000))])){LB.mode='srv';return}` +
    `up.then(ok=>{if(ok){LB.mode='srv';LB.cache={};REC.at=0;lbSync().catch(()=>{})}});`); // don't hold the game up: play with your own records until the server answers
} else {
  swap('online off', "if(this.kind)return this.kind;", "return this.kind='none';");
  swap('server check off', /try\{const r=await fetch\('\/api\/lb\/ping',\{cache:'no-store'\}\);if\(r\.ok\)\{LB\.mode='srv';return\}\}catch\(e\)\{\}/g, '');
}

// ---- CrazyGames: what their rules ask for (docs.crazygames.com/requirements) ----
if (CRAZY) {
  swap('SDK', '<script src="three.min.js"></script>', `<script src="${SDK}"></script>
<script>const CGS={ok:false,mute:false};CGS.ready=(async()=>{try{const s=window.CrazyGames.SDK;await s.init();CGS.ok=s.environment!=='disabled';if(CGS.ok)s.game.loadingStart()}catch(e){console.warn('CrazyGames',e)}})();</script>
<script src="three.min.js"></script>`);
  swap('SDK events', /\$\('load'\)\.classList\.add\('hide'\);\nrequestAnimationFrame\(loop\);/g, m => fs.readFileSync(path.join(__dirname, 'crazygames.js'), 'utf8') + m);
  swap('SDK sound', '.connect(sc).connect(x.destination);', '.connect(sc).connect(this.cg=G0(CGS.mute?0:1)).connect(x.destination);');
  swap('SDK sound for the voices', '.connect(c).connect(x.destination)', '.connect(c).connect(au.cg||x.destination)', 2); // the engineer and the commentators have their own way out
  swap('first play', 'if(!profile())openProfile(true)}', 'if(!store.get(\'cgPlayed\'))CGS.first()}');
  swap('welcome page', "if(!store.get('welcomed')){const iv=", "if(false){const iv="); // it is still in Settings, About the game
  // no online races, chat or shared leaderboards here, so nothing may promise them
  swap('online button', /<button id="mpOpen"/g, '<button id="mpOpen" style="display:none"');
  swap('bottom buttons', '</body>', '<style>#menu .mrow3{grid-template-columns:repeat(2,minmax(0,1fr))!important}#spdU,#batS,#tyL{font-size:max(12px,var(--mf,0px))!important}#batT small{font-size:max(15px,var(--mf,0px))!important}#tyre,#aero,#ovt{font-size:max(14px,var(--mf,0px))!important}#tyre{gap:5px!important}@media(max-height:620px) and (min-width:761px){#map{width:140px!important;height:140px!important}}</style></body>');
  swap('about: online', /\n  <div><b>Multiplayer<\/b>[^\n]*/g, '');
  swap('about: daily board', 'Beat the clock and climb today’s leaderboard.', 'Beat the clock and keep your streak going.');
  swap('rating tab', /<button data-t="lb">[^<]*<\/button>/g, ''); swap('leaderboards button', /<button class="hb" data-hub="lb"[\s\S]*?<\/button>/g, '');
  swap('practice text 1', 'Your best lap goes on that track’s leaderboard', 'Your best lap on every track is saved');
  swap('practice text 2', 'Race other players’ ghosts from the leaderboards', 'Race the ghost of your own best lap');
  swap('daily rush text', "and set the best lap on today\\'s leaderboard.", 'then try to beat your own best lap.');
  swap('weekly text', 'silver or gold and climb the weekly leaderboard.', 'silver or gold.'); swap('weekly text 2', ' Your best lap goes on the weekly leaderboard.', '');
  swap('daily rush result', /Your best lap today counts on the leaderboard\. Keep driving to climb it/g, 'Keep driving to beat your best lap today');
  swap('daily rush board', '<div id="drTop" class="drtop">', '<div id="drTop" class="drtop" style="display:none">');
  swap('rating words', 'fewer than 3 online races', 'fewer than 3 ranked races'); swap('rating words 2', 'more online race', 'more ranked race'); swap('ranked text', 'exactly like an online race:', 'with every race:', 0);
  swap('empty daily board', "No laps on today\\'s leaderboard yet. Be the first!", 'No lap yet today.');
  swap('no-script text 2', 'race AI rivals or friends online on ten circuits, with a career mode, daily challenges and leaderboards.', 'race AI rivals on ten circuits, with a career mode and daily challenges.');
  swap('own record', 'Online leaderboards are not available here, so this shows your own record.', 'This is your own record.');
  swap('rating text', 'goes up when you beat other players in online races. ', 'goes up when you finish well in Ranked races. ');
  swap('rating name', 'Online rating', 'Rating', 0);
  swap('online stats', /\[s\.onlW\+'\/'\+s\.onl,'Online wins'\],/g, '');
  swap('online badge', /\n ?\['online','net'[^\n]*/g, '');
  swap('livery text', ', including online.', '.');
  // Esc leaves CrazyGames' full screen, so the game shows P for pause (Esc still works)
  swap('pause key', '<kbd>Esc</kbd>', '<kbd>P</kbd>'); swap('pause text', 'Esc pauses,', 'P pauses,'); swap('practice text', 'Esc to skip ahead', 'P to skip ahead');
  h = h.replace(/font-size:10(?:\.5)?px/g, 'font-size:11px'); // their smallest allowed text
}

// ---- take the comments out (they talk about the real teams) and check nothing real is left ----
h = h.replace(/<!--[\s\S]*?-->/g, '').replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (m, a, b, c) => a + b.replace(/\/\*[\s\S]*?\*\//g, '') + c)
  .replace(/(<script>)([\s\S]*?)(<\/script>)/g, (m, a, b, c) => a + minify_sync(b, { compress: false, mangle: false, format: { comments: false, inline_script: true } }).code + c);
const left = []; for (const r of REAL) for (const m of h.matchAll(new RegExp(`(?<![\\p{L}\\d_])${r}(?![\\p{L}\\d_])`, 'gu'))) left.push(`${m[0]}: …${h.slice(Math.max(0, m.index - 50), m.index + 60).replace(/\n/g, ' ')}…`);
if (left.length) throw new Error('Real names are still in the game:\n' + left.join('\n'));
const out = [...new Set((h.match(/(?:https?|wss?):\/\/[^"'`\s)<]+/g) || []))].filter(u => !u.includes('www.w3.org'));
if (out.some(u => u !== SDK && !u.startsWith(SERVER) && !u.startsWith(SERVER.replace(/^http/, 'ws')))) throw new Error('Unexpected web addresses in the game: ' + out.join(', '));
if (/(?:src|href)="\//.test(h)) throw new Error('A file is loaded with an absolute path, which game sites do not allow');

// ---- write the upload ----
fs.writeFileSync(path.join(OUT, 'index.html'), h);
fs.copyFileSync(path.join(PUB, 'people.js'), path.join(OUT, 'people.js'));
fs.mkdirSync(path.join(OUT, 'title'), { recursive: true }); for (const n of ['p1.jpg', 'l1.jpg']) fs.copyFileSync(path.join(__dirname, 'title', n), path.join(OUT, 'title', n)); // the picture behind the title while the game loads, with the made-up teams
fs.mkdirSync(path.join(OUT, 'voice')); // the race engineer: the same recordings, but saying the made-up drivers' names
fs.copyFileSync(path.join(PUB, 'voice/common.bin'), path.join(OUT, 'voice/common.bin'));
fs.copyFileSync(path.join(__dirname, 'names.bin'), path.join(OUT, 'voice/names.bin'));
fs.copyFileSync(path.join(PUB, 'voice/tv.bin'), path.join(OUT, 'voice/tv.bin')); // the commentators
fs.copyFileSync(path.join(__dirname, 'tv-names.bin'), path.join(OUT, 'voice/tv-names.bin'));
fs.copyFileSync(path.join(MOD, 'three/build/three.min.js'), path.join(OUT, 'three.min.js'));
const F = path.join(MOD, '@fontsource/titillium-web'); let fcss = '';
for (const f of ['400', '600', '700', '900']) fcss += fs.readFileSync(path.join(F, f + '.css'), 'utf8').replace(/\/\*.*?\*\//g, '').replace(/url\(\.\/files\/([^)]*\.woff2)\)( format\('woff2'\)), url\([^)]*\) format\('woff'\)/g, (m, n, x) => {
  fs.copyFileSync(path.join(F, 'files', n), path.join(OUT, 'fonts', n)); return `url(${n})${x}`; });
fs.writeFileSync(path.join(OUT, 'fonts/fonts.css'), fcss);
const src = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8'), mit = /Copyright \(c\) [^\n]*Bacinger[\s\S]*?SOFTWARE\.\n(?=\*\/)/.exec(src); if (!mit) throw new Error('track licence text not found');
fs.writeFileSync(path.join(OUT, 'LICENSES.txt'), 'Overtake uses these free works.\n\n== Track layouts: based on the open circuit data by Tomislav Bacinger, MIT licence ==\n\n' + mit[0] +
  '\n== three.js, MIT licence ==\n\n' + fs.readFileSync(path.join(MOD, 'three/LICENSE'), 'utf8') + '\n== Titillium Web font, SIL Open Font License ==\n\n' + fs.readFileSync(path.join(F, 'LICENSE'), 'utf8') +
  '\n== People ==\n\nBodies, faces, skin and hair are from MakeHuman (makehumancommunity.org), CC0 public domain.\n\n== Race engineer and commentators ==\n\nComputer voices made with Kokoro-82M by hexgrad, Apache License 2.0 (apache.org/licenses/LICENSE-2.0).\n');
const zip = path.join(DIST, CRAZY ? 'overtake-crazygames.zip' : 'overtake-game-site.zip'); fs.rmSync(zip, { force: true }); execFileSync('zip', ['-q', '-r', '-9', '-X', zip, '.'], { cwd: OUT });
console.log(`Built ${zip} (${(fs.statSync(zip).size / 1e6).toFixed(1)} MB), online play ${ONLINE ? 'through ' + SERVER : 'off'}`);
