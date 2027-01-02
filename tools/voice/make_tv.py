"""Records the two race commentators (see make.py for what to install).  python make_tv.py FOLDER_WITH_THE_TWO_MODEL_FILES
Writes public/voice/tv.bin (no names), public/voice/tv-names.bin (the website's drivers and circuits) and tools/game-sites/tv-names.bin (made-up ones).
Add --only key,key to record just those keys and put them in the files that are there already, without touching the other recordings."""
import json, os, struct, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import make
from lines import REAL, MADE_UP
from tv_lines import LINES, NAMED, TRACK_REAL, TRACK_MADE, WELCOME, TRACK_X, RIVAL
VOICE = {'A': 'bm_fable', 'B': 'bf_emma'}
SPEED = (1.1, 1.16, 1.2); PITCH = (1, 1.035, 1.07)  # more excited: quicker and higher
# a clean broadcast sound, so nobody mixes them up with the engineer's radio
FX = 'highpass=f=110,equalizer=f=3200:t=q:w=1.2:g=3,acompressor=threshold=-22dB:ratio=4:attack=6:release=120:makeup=6dB,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=22050'
WAV = os.environ.get('VOICE_WAVS')
def record(job):
    import numpy as np, soundfile as sf
    pack, key, who, ex, text, name = job
    kept = WAV and os.path.join(WAV, f'tv_{pack}_{key}.wav')
    if kept and os.path.exists(kept): a = sf.read(kept, dtype='float32')[0]
    else:
        ph = make.K.tokenizer.phonemize(text.replace('{N}', 'Bob'), 'en-gb')
        if name:
            assert ph.count('bˈɒb') == 1, (text, ph)
            ph = ph.replace('bˈɒb', name)
        a, _ = make.K.create(ph, voice=VOICE[who], speed=SPEED[ex], is_phonemes=True)
        a = np.asarray(a, dtype=np.float32).reshape(-1)
        n = 240; env = np.sqrt(np.convolve(a * a, np.ones(n) / n, 'same')); on = np.flatnonzero(env > max(0.006, env.max() * 0.03))
        a = a[max(0, on[0] - 360):on[-1] + 1400]; a[:120] *= np.linspace(0, 1, 120); a[-480:] *= np.linspace(1, 0, 480)
        if kept: sf.write(kept, a, make.RATE)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(round(make.RATE * PITCH[ex])), '-ac', '1', '-i', '-', '-af', FX, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '24k',
                        '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', '-'], input=a.tobytes(), capture_output=True, check=True)
    return pack, key, len(a) / make.RATE / PITCH[ex], r.stdout
def main():
    jobs = [('common', f'{k}~{i}', w, e, t, None) for k, (w, e, v) in LINES.items() for i, t in enumerate(v)]
    jobs += [('common', f'track.{i}~0', 'B', 0, t, None) for i, t in enumerate(TRACK_X)]
    jobs += [('common', f'{k}.v~0', w, e, t, RIVAL) for k, (w, e, t) in NAMED.items()]
    for pack, names, tracks in (('real', REAL, TRACK_REAL), ('made', MADE_UP, TRACK_MADE)):
        jobs += [(pack, f'{k}.{i}~0', w, e, t, n) for k, (w, e, t) in NAMED.items() for i, n in enumerate(names)]
        jobs += [(pack, f'hello.{i}~0', 'A', 1, WELCOME.replace('{T}', t), None) for i, t in enumerate(tracks)]
    only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
    if only: jobs = [j for j in jobs if j[1].split('~')[0] in only]
    with ProcessPoolExecutor(4, initializer=make.start, initargs=(sys.argv[1],)) as ex: got = list(ex.map(record, jobs, chunksize=4))
    for pack, path in (('common', 'public/voice/tv.bin'), ('real', 'public/voice/tv-names.bin'), ('made', 'tools/game-sites/tv-names.bin')):
        idx, blob = {}, b''; path = os.path.join(make.ROOT, path)
        if only:
            if not any(g[0] == pack for g in got): continue
            d = open(path, 'rb').read(); n = struct.unpack('<I', d[:4])[0]; idx = {k: v for k, v in json.loads(d[4:4 + n]).items() if k not in only}; blob = d[4 + n:]
        for p, key, sec, mp3 in got:
            if p == pack: idx.setdefault(key.split('~')[0], []).append([len(blob), len(mp3)]); blob += mp3
        head = json.dumps(idx, separators=(',', ':')).encode()
        with open(path, 'wb') as f: f.write(struct.pack('<I', len(head)) + head + blob)
        print(path, len(idx), 'lines', f'{sum(s for p, _, s, _ in got if p == pack):.0f} s', f'{(len(blob) + len(head)) / 1e6:.2f} MB')
if __name__ == '__main__': main()
