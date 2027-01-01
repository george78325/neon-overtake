"""Everything the race engineer can say.
LINES: one list of wordings per key (the game picks a different one each time).
NAMED: the same, with {N} for the driver. Each is recorded for all 20 drivers (key.0 to key.19) and once without a name (key.x)."""

LINES = {
    # driving tips
    'sm': ['Straight Mode now.', 'Straight Mode available. Use it.', 'You can open Straight Mode here.'],
    # race control
    'vsc': ['Virtual safety car. Slow down, and no overtaking.', 'Virtual safety car, virtual safety car. Stay under the limit.'],
    'vscend': ['Virtual safety car is ending. Get ready.'],
    'green': ['Green flag. Go, go, go!', 'We are racing again. Push now.'],
    'limits': ['Careful with track limits. One more, and it is a penalty.'],
    'pen': ['That is a five second penalty for track limits.', 'Five second penalty. Keep it inside the white lines.'],
    # laps, tyres, pit stops
    'final': ['Final lap. Bring it home.', 'Last lap. Give it everything.', 'This is the final lap. Stay focused.'],
    'tyres': ['The tyres are going off. Think about a stop this lap.', 'Those tyres are nearly finished. We can box this lap.'],
    'twotyres': ['Reminder. We still need to run a different tyre, so we have to make a stop.'],
    'box': ['Box this lap. Box, box.', 'Copy. We are ready for you. Box, box.'],
    'stayout': ['Understood. Stay out, stay out.'],
    'outlap': ['Good stop. Keep the limiter on until the line.', 'That is a good stop. New tyres, so build them up.'],
    # weather
    'rainsoon': ['Rain is coming. About twenty five seconds.'],
    'rainstop': ['The rain is stopping. The track will start to dry.'],
    'drying': ['The track is drying. Box now for slicks?'],
    'wet': ['The track is wet now. Box for intermediates?'],
    'wetrace': ['It is a wet race. Be gentle on the throttle.'],
    'maybe': ['Conditions could change today. Rain is possible.'],
    # your car
    'wing': ['We have front wing damage. You will have less grip in the corners.', 'The front wing is damaged. We can change it at a stop.'],
    'puncture': ['You have a puncture. Bring it back to the pits.'],
    'out': ['Okay, that is the end of our race. Are you all right?', 'That is it for today. We have to stop the car.'],
    # your race
    'start': ['Great start.', 'Brilliant start, well done.'],
    'pass': ['Nice move.', 'Great overtake.', 'Good job, keep pushing.', 'Lovely pass.'],
    'lead': ['That is first place! Now control it.', 'You are leading the race! Brilliant.'],
    'fast': ['That is the fastest lap of the race!', 'Fastest lap. Great pace.'],
    'pb': ['That is your personal best. Great lap.', 'New personal best. Well done.'],
    'deleted': ['That lap is deleted. Track limits.'],
    'rivalstart': ['Your rival is in this race. Let us beat them today.'],
    'rivalup': ['You are ahead of your rival. Keep it that way.'],
    'rivaldown': ['Your rival has got past. Go and get them back.'],
    'check': ['Radio check, all good here. Have a good race.', 'Radio check. I can hear you. Have a good one.'],
    'bonus': ['Remember the bonus in your contract today.'],
    'tired': ['You sound tired. Keep it clean today, and look after the car.'],
    'win': ['Yes! You have won the race! Fantastic drive!', 'And that is the win! Incredible job, thank you!'],
    'podium': ['That is a podium! Fantastic drive.', 'You are on the podium! Brilliant work today.'],
    'points': ['Good points today. Well done.', 'That is the flag. Solid points, nice job.'],
    'nopoints': ['That is the flag. Thanks for the effort. We will come back stronger.', 'Okay, that is the end of the race. We will learn from this one.'],
}
NAMED = {
    'atk.l': '{N} is just ahead. Overtake now, go left.',
    'atk.r': '{N} is just ahead. Overtake now, go right.',
    'def.l': '{N} is right behind you. Cover the left.',
    'def.r': '{N} is right behind you. Cover the right.',
    'det': 'Get within a second of {N} by the last corner.',
    'spin': '{N} has spun!',
    'wide': '{N} ran wide. Go for it!',
    'lock': '{N} locked up. Go for it!',
    'crash': 'Big crash for {N}! Be careful.',
    'retired': '{N} is out of the race.',
    'gapto': 'The gap to {N} is',
    'lost': '{N} got past. Stay with them.',
}
UNNAMED = {'atk': 'The next car', 'def': 'Another car', 'det': 'the car ahead', 'gapto': 'the car ahead', 'lost': 'They'}  # spoken instead of {N} in key.x

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split()
for n in range(1, 21): LINES[f'pos.{n}'] = [f'P {ONES[n]}.']
LINES['pos.21'] = ['P twenty one.']
for n in range(1, 50): LINES[f'num.{n}'] = [f'{ONES[n // 10]} point {ONES[n % 10]}.' if n % 10 else f'{ONES[n // 10]} second{"" if n == 10 else "s"}.']  # tenths of a second
for n in range(5, 21): LINES[f'sec.{n}'] = [f'{ONES[n]} seconds.']
LINES['sec.21'] = ['more than twenty seconds.']

# how to say the surnames (British English sounds), in the game's own order
REAL = ['alˈɒnsəʊ', 'stɹˈəʊl', 'sˈaɪnθ', 'ˈalbɒn', 'bˌɔːtəlˈɛtəʊ', 'hˈʊlkənbˌɜːɡ', 'bˈeəmən', 'ˈɒkɒn', 'ɡˈasli', 'kˌɒləpˈɪntəʊ',
        'lˈɔːsən', 'lˈɪndblad', 'nˈɒɹɪs', 'piˈastɹi', 'vɜːstˈapən', 'hˈadʒɑː', 'hˈamɪltən', 'ləklˈeə', 'ˌantənˈɛli', 'ɹˈʌsəl']
MADE_UP = ['vˈalən', 'mɒɹˈəʊ', 'kɹˈuːɡə', 'dɪsˈaɪ', 'kastˈɛl', 'vˈɜːtənən', 'əkˈɑːfɔː', 'lˈɪndkvɪst', 'wˈɪtɪkə', 'ɹəmˈeəɹəʊ',
           'bɹˈɑːɡə', 'hˈeɪl', 'nˈəʊvak', 'mˌɒɹɪkˈɑːwə', 'bˈaʊə', 'fɹˈeɪzə', 'fˈɛɹəʊ', 'ˌɪʃɪkˈɑːwə', 'dlamˈiːni', 'lˈɑːsən']
