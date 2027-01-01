// The made-up names for game sites such as itch.io. Order matters: teams, drivers and tracks sit in the same order as in the game,
// so online races and leaderboards still match the main website (both use positions and ids, not names).
exports.TEAMS = [ // id of the car in the game, then the made-up team. c, a, k = body, accent and dark colours; n = neon
  { id: 't_am', name: 'Fernhill',    full: 'Fernhill Racing',        car: 'Fernhill FH-3',   c: 0x6b1230, a: 0xf2e6c8, k: 0x1c060e, n: [0xffd9a0, 0xffd9a0] },
  { id: 't_wi', name: 'Nordhaven',   full: 'Nordhaven Racing',       car: 'Nordhaven N5',    c: 0x38566b, a: 0xffa600, k: 0x0f1a22, n: [0xffa600, 0xffffff] },
  { id: 't_au', name: 'Korvane',     full: 'Korvane Motorsport',     car: 'Korvane KM-9',    c: 0x40349a, a: 0xd7ff3d, k: 0x120e2e, n: [0xd7ff3d, 0xd7ff3d] },
  { id: 't_ha', name: 'Ironwood',    full: 'Ironwood Racing Team',   car: 'Ironwood IR-2',   c: 0x6a4326, a: 0x7fe0ff, k: 0x1d120a, n: [0x7fe0ff, 0xffffff] },
  { id: 't_al', name: 'Lumière',     full: 'Lumière Racing',         car: 'Lumière L12',     c: 0xf2b8d2, a: 0x7a1fa2, k: 0x2a0a38, n: [0xd05cff, 0xff9ad0] },
  { id: 't_rb', name: 'Skylark',     full: 'Skylark Racing',         car: 'Skylark S4',      c: 0xf3ecc0, a: 0xe0563a, k: 0x2b1c14, n: [0xff7a55, 0xfff2b0] },
  { id: 't_mc', name: 'Solstice',    full: 'Solstice Racing',        car: 'Solstice SL-7',   c: 0x00a860, a: 0xfff04d, k: 0x04261a, n: [0x6dffb0, 0xfff04d] },
  { id: 't_re', name: 'Ravenmoor',   full: 'Ravenmoor Racing',       car: 'Ravenmoor RM-X',  c: 0x17191e, a: 0x9dff2e, k: 0x08090b, n: [0x9dff2e, 0x9dff2e] },
  { id: 't_fe', name: 'Ostermark',   full: 'Ostermark Motorsport',   car: 'Ostermark OM1',   c: 0xffd000, a: 0x2436c8, k: 0x14160f, n: [0x5f7bff, 0xffffff] },
  { id: 't_me', name: 'Halden',      full: 'Halden Works Team',      car: 'Halden H-One',    c: 0x6a1fd6, a: 0xff5ccf, k: 0x160630, n: [0xff5ccf, 0xff5ccf] },
];
exports.DRIVERS = [ // two per team: surname, first name, country, race number (not 50 to 89: the game suggests those to new players)
  ['Valen', 'Luca', 'ITA', 21], ['Moreau', 'Théo', 'FRA', 34], ['Kruger', 'Jonas', 'GER', 8], ['Desai', 'Arjun', 'IND', 28], ['Castell', 'Nico', 'ESP', 29],
  ['Virtanen', 'Aleksi', 'FIN', 41], ['Okafor', 'Daniel', 'NGR', 36], ['Lindqvist', 'Erik', 'SWE', 48], ['Whitaker', 'James', 'GBR', 15], ['Romero', 'Diego', 'ARG', 17],
  ['Braga', 'Rafael', 'BRA', 93], ['Hale', 'Oliver', 'GBR', 39], ['Novak', 'Tomas', 'CZE', 11], ['Morikawa', 'Kenji', 'JPN', 97], ['Bauer', 'Felix', 'AUT', 9],
  ['Fraser', 'Callum', 'NZL', 26], ['Ferro', 'Mateo', 'ITA', 47], ['Ishikawa', 'Ren', 'JPN', 5], ['Dlamini', 'Sipho', 'RSA', 19], ['Larsen', 'Anders', 'DEN', 2],
];
exports.TRACKS = [ // full name, short name, line underneath, name of the race
  ['Port Azure Street Circuit', 'Port Azure', 'Seaside · tight streets and a tunnel', 'Port Azure Grand Prix'],
  ['Ashfield Park', 'Ashfield', 'Old airfield · fast, flowing corners', 'Ashfield Grand Prix'],
  ['Hollowpine Forest Circuit', 'Hollowpine', 'Forest · long lap with a huge climb', 'Hollowpine Grand Prix'],
  ['Velora Speedway Park', 'Velora', 'Parkland · flat out nearly all the way', 'Velora Grand Prix'],
  ['Kazemori Circuit', 'Kazemori', 'Hills · figure-eight with a crossover bridge', 'Kazemori Grand Prix'],
  ['Serra Verde Circuit', 'Serra Verde', 'City hills · short lap with big climbs', 'Serra Verde Grand Prix'],
  ['Neon Harbour Street Circuit', 'Neon Harbour', 'City streets · walls close all the way round', 'Neon Harbour Grand Prix'],
  ['Steinhorn Ring', 'Steinhorn', 'Mountains · steep climbs and heavy braking', 'Steinhorn Grand Prix'],
  ['Costa Brisa Circuit', 'Costa Brisa', 'Sunny coast · technical corners', 'Costa Brisa Grand Prix'],
  ['Maple Island Circuit', 'Maple Island', 'River island · long straights and a wall to miss', 'Maple Island Grand Prix'],
];
// The upload must not contain any of these. The build stops if it finds one, so a real name added to the game later can't slip through.
exports.REAL = ['Formula 1', 'Formula One', 'Formula-style', 'F1 (?:driver|team|car|TV|circuit)', '2026 SEASON', 'FIA', 'Pirelli', 'real circuits', 'REAL CIRCUITS', 'real-world',
  'Aston Martin', 'AMR26', 'Williams', 'FW48', 'Audi', 'Haas', 'VF-26', 'Alpine', 'A526', 'Racing Bulls', 'VCARB', 'McLaren', 'MCL40', 'Red Bull', 'RB22', 'Ferrari', 'SF-26', 'Mercedes', 'W17', 'Cadillac',
  'Alonso', 'Stroll', 'Sainz', 'Albon', 'Bortoleto', 'H[üu]lkenberg', 'Bearman', 'Ocon', 'Gasly', 'Colapinto', 'Lawson', 'Lindblad', 'Norris', 'Piastri', 'Verstappen', 'Hadjar', 'Hamilton', 'Leclerc', 'Antonelli', 'Russell', 'P[ée]rez', 'Bottas',
  'Monte Carlo', 'Silverstone', 'Maggotts', 'Becketts', 'Spa', 'Francorchamps', 'Eau Rouge', 'Raidillon', 'Monza', 'Suzuka', 'Interlagos', 'Carlos Pace', 'Marina Bay', 'Spielberg', 'Barcelona', 'Catalunya', 'Montreal', 'Villeneuve',
  'Wall of Champions', 'Temple of Speed', '(?:British|Belgian|Italian|Japanese|São Paulo|Singapore|Austrian|Canadian|Monaco) Grand Prix'];
