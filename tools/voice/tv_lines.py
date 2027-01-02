"""Everything the two race commentators can say. A is the lead commentator, B is the expert next to him.
LINES: key: (who, excitement 0 to 2, [wordings]). NAMED: key: (who, excitement, wording with {N} for the driver), recorded for all 20 drivers.
TRACK_*: one line for each circuit, in the game's own order. Each line has to sound right on its own: the game often plays an A line with a B line after it.
They never say who the player is, because nobody can record every name: they talk about the move or the other car instead."""
LINES = {
    # before the start
    'grid': ('A', 0, ['The cars are on the grid, and we are nearly ready to go racing.', 'Engines running, and the grid is set.']),
    'gridx': ('B', 0, ['The first corner is going to be very busy. Nobody wants to lose a front wing there.', 'Cold tyres, full tanks. This is the hardest moment of the whole race.']),
    'form': ('A', 0, ['And off they go on the formation lap.', 'The formation lap is under way.']),
    'formx': ('B', 0, ['Watch them weave. They need heat in those tyres before the start.', 'Brakes and tyres, that is all this lap is about. Get them warm.']),
    'wetgrid': ('B', 0, ['It is wet out there. The spray is going to make it very hard to see.']),
    'go': ('A', 2, ['Lights out! The race is on!', 'The lights go out, and they are racing!', 'Green means go! Here we go!']),
    # overtakes: by the player, or on the player
    'move': ('A', 2, ['Oh, what a move!', 'That is brilliant! Straight through!', 'Down the inside, and it is done!']),
    'movex': ('B', 0, ['Lovely. Left the braking as late as possible.', 'So well judged. Got the run, and used it.', 'That is how you do it. Patient, and then decisive.']),
    'again': ('A', 2, ['And another one! This is some drive!', 'Another place gained! There is no stopping this!']),
    'top3': ('A', 2, ['And that is into the podium places!']),
    'plead': ('A', 2, ['Into the lead! What a drive this is!', 'We have a new leader! Absolutely superb!']),
    'lostx': ('B', 0, ['That one will sting. But there is time to fight back.', 'Got a much better exit, and that made it easy.']),
    'leadx': ('B', 0, ['Clean air now. That makes such a difference to the tyres.', 'Getting there is one thing. Staying there is much harder.']),
    # fights
    'fight': ('A', 1, ['This is so close! Nose to tail!', 'Look how close these two are!']),
    'fightx': ('B', 0, ['Just wait for the straight. Use the slipstream.', 'The dirty air makes it so hard to follow through the fast corners.', 'The car in front has to be perfect here. One mistake, and it is gone.']),
    # trouble
    'crashx': ('B', 0, ['Ouch. That was a big one. The important thing is that the driver is all right.', 'Just ran out of grip. At that speed there is nothing you can do.']),
    'spinx': ('B', 0, ['Just too early on the throttle. The rear tyres let go.']),
    'pcrash': ('A', 2, ['Oh no! That is a huge crash!', 'Into the barriers! Oh, what a shame!']),
    'pbump': ('A', 1, ['Oh, contact! Is there any damage?']),
    'pout': ('A', 1, ['And that is the end of the race for one of the stars of the day.']),
    'vsc': ('A', 1, ['The virtual safety car is out. Everybody has to slow down.']),
    'vscx': ('B', 0, ['This could be a cheap moment to make a pit stop.']),
    'green': ('A', 2, ['Green flag! We are racing again!']),
    # pit lane, tyres, weather
    'ppit': ('A', 1, ['Into the pits! The crew is ready and waiting.']),
    'ppitx': ('B', 0, ['Every tenth counts here. They practise this hundreds of times.']),
    'rain': ('A', 1, ['Here comes the rain! This changes everything!']),
    'rainx': ('B', 0, ['Big decision now. Stay out on slicks, or stop for the wet tyres?']),
    'dry': ('A', 0, ['The rain has stopped, and the track is starting to dry.']),
    # quiet moments
    'tyrex': ('B', 0, ['These tyres are getting old now. Watch the rear sliding out of the slow corners.', 'You can see the tyres going off. It is all about being smooth now.']),
    'freshx': ('B', 0, ['Fresh tyres, and it shows. There is so much more grip there.']),
    'calmx': ('B', 0, ['This is the part people do not see. Lap after lap, hitting the same marks.', 'Good rhythm now. Save the tyres, charge the battery, and wait.']),
    'comebackx': ('B', 0, ['What a recovery this is. So many places gained since the start.']),
    'half': ('A', 0, ['We are halfway through this race.']),
    'wetx': ('B', 0, ['So slippery out there. Stay away from the white lines and the kerbs.']),
    # you and your career rival, a made-up driver who is the same in every version. Each is said at most once in a race, in place of another line
    'rvgrid': ('B', 0, ['Keep an eye on Voss today. There is one driver he really wants to beat.', 'Voss has been talking all week. Now he has to do it on the track.']),
    'rvpast': ('A', 2, ['Straight past Voss! Oh, he is going to hate that!', 'And that is the big rival, done! Voss will be furious!']),
    'rvby': ('A', 2, ['Voss goes through! And he will have enjoyed that one!', 'Oh, Voss gets his rival! We are going to hear all about that!']),
    'rvfight': ('A', 1, ['Here we go again! Voss and his big rival, nose to tail!', 'These two cannot stand each other, and there is nothing between them!']),
    'rvwinx': ('B', 0, ['And finishing ahead of Voss. That will feel very good tonight.']),
    'rvlosex': ('B', 0, ['Beaten by Voss as well. He is not going to keep quiet about that.']),
    # the end
    'last': ('A', 2, ['This is it! The final lap!', 'Just one lap to go!']),
    'lastclose': ('A', 2, ['Final lap, and it is nose to tail! Who wants it more?']),
    'pwin': ('A', 2, ['Takes the flag! Wins the race! What a performance!', 'Across the line to win it! Sensational!']),
    'ppod': ('A', 2, ['Across the line, and that is a podium! What a result!']),
    'pend': ('A', 1, ['Across the line, and the race is done.', 'And there is the chequered flag.']),
    'winx': ('B', 0, ['That was special. Nobody else had an answer today.', 'Controlled, fast, and not a foot wrong. Brilliant.']),
    'endx': ('B', 0, ['A hard afternoon, but plenty to learn from.', 'They fought all the way to the end. You have to respect that.']),
}
NAMED = {
    'past': ('A', 2, 'Straight past {N}! What a move!'),
    'past2': ('A', 1, 'And {N} has no answer to that!'),
    'by': ('A', 1, '{N} goes through, and takes the place!'),
    'lead': ('A', 2, '{N} takes the lead of the race!'),
    'first': ('A', 1, '{N} leads the way!'),
    'pole': ('A', 0, 'Starting from the front today, {N}.'),
    'on': ('A', 0, '{N} still leads this race.'),
    'atk': ('A', 1, 'Right on the back of {N} now!'),
    'def': ('A', 1, '{N} is looking for a way through!'),
    'crash': ('A', 2, 'Oh! Big crash for {N}!'),
    'spin': ('A', 1, '{N} has spun it!'),
    'out': ('A', 1, '{N} is out of the race.'),
    'pit': ('A', 0, '{N} comes in from the lead to make a stop.'),
    'fast': ('A', 1, '{N} sets the fastest lap!'),
    'win': ('A', 2, '{N} wins the race!'),
}
RIVAL = 'vˈɒs' # the career rival gets the NAMED lines too (key.v), in tv.bin with the lines that have no real names
TRACK_REAL = ['Monaco', 'Silverstone', 'Spa', 'Monza', 'Suzuka', 'Interlagos', 'Singapore', 'the Red Bull Ring', 'Barcelona', 'Montreal']
TRACK_MADE = ['Port Azure', 'Ashfield Park', 'Hollowpine', 'Velora', 'Kazemori', 'Serra Verde', 'Neon Harbour', 'the Steinhorn Ring', 'Costa Brisa', 'Maple Island']
WELCOME = 'Hello, and welcome to {T}!'
TRACK_X = [ # the expert on the circuit. No names, so the same recording works for the made-up circuits
    'So narrow here. Overtaking is really hard, so be brave, but be patient.',
    'So fast, so flowing. You need total trust in the car here.',
    'The longest lap of them all, and that huge climb still takes your breath away.',
    'It is flat out nearly all the way round. The slipstream is everything here.',
    'Drivers love this place. Get one corner wrong, and the next three are wrong as well.',
    'A short lap, lots of climbing, and there is always drama here.',
    'The walls are close all the way round. Lose concentration once, and you are in them.',
    'Steep climbs and heavy braking. There are plenty of chances to overtake here.',
    'Everything gets tested here. And it is always very hard on the tyres.',
    'Long straights, big braking, and a wall waiting at the end of the lap.',
]
