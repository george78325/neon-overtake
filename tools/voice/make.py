"""Records the race engineer. Only needed when lines.py changes: the finished recordings are in the repository.
  pip install kokoro-onnx soundfile numpy        (plus ffmpeg)
  get kokoro-v1.0.onnx and voices-v1.0.bin from github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
  python make.py FOLDER_WITH_THOSE_TWO_FILES
The voice is Kokoro (Apache 2.0), a free model that runs on your own computer, so nothing costs money, here or in the game.
Writes public/voice/common.bin (no names), public/voice/names.bin (the website's drivers) and tools/game-sites/names.bin (made-up drivers)."""
import json, os, struct, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from lines import LINES, NAMED, UNNAMED, REAL, MADE_UP
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
VOICE, SPEED, RATE = 'bm_george', 1.14, 24000
WAV = os.environ.get('VOICE_WAVS')  # optional folder to keep the plain recordings in. Any that are there already are used again, so delete the ones you changed
# sounds like a pit wall radio: narrow, squashed and a little bit dirty
FX = ('highpass=f=320:p=2,lowpass=f=3900:p=2,equalizer=f=2200:t=q:w=1:g=4,acompressor=threshold=-24dB:ratio=6:attack=4:release=90:makeup=10dB,'
      'volume=5dB,asoftclip=type=tanh:threshold=0.7,highpass=f=280,lowpass=f=4200,loudnorm=I=-16:TP=-1.5:LRA=7,aresample=16000')
K = None
def start(d):
    global K
    import onnxruntime as rt
    from kokoro_onnx import Kokoro
    o = rt.SessionOptions(); o.intra_op_num_threads = 1; o.inter_op_num_threads = 1
    K = Kokoro.from_session(rt.InferenceSession(os.path.join(d, 'kokoro-v1.0.onnx'), o, providers=['CPUExecutionProvider']), os.path.join(d, 'voices-v1.0.bin'))
def record(job):
    import numpy as np, soundfile as sf
    pack, key, text, name = job
    kept = WAV and os.path.join(WAV, f'{pack}_{key}.wav')
    if kept and os.path.exists(kept): a = sf.read(kept, dtype='float32')[0]
    else:
        ph = K.tokenizer.phonemize(text.replace('{N}', 'Bob'), 'en-gb')
        if name:
            assert ph.count('bˈɒb') == 1, (text, ph)
            ph = ph.replace('bˈɒb', name)
        a, _ = K.create(ph, voice=VOICE, speed=SPEED, is_phonemes=True)
        a = np.asarray(a, dtype=np.float32).reshape(-1)
        n = 240; env = np.sqrt(np.convolve(a * a, np.ones(n) / n, 'same')); on = np.flatnonzero(env > max(0.006, env.max() * 0.03))
        a = a[max(0, on[0] - 480):on[-1] + 1400]; a[:120] *= np.linspace(0, 1, 120); a[-480:] *= np.linspace(1, 0, 480)
        if kept: sf.write(kept, a, RATE)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-af', FX, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '24k',
                        '-write_xing', '0', '-id3v2_version', '0', '-map_metadata', '-1', '-f', 'mp3', '-'], input=a.tobytes(), capture_output=True, check=True)
    return pack, key, len(a) / RATE, r.stdout
def main():
    jobs = [('common', f'{k}~{i}', t, None) for k, v in LINES.items() for i, t in enumerate(v)]
    for k, t in NAMED.items():
        jobs.append(('common', f'{k}.x~0', t.replace('{N}', UNNAMED.get(k.split('.')[0], 'The car ahead' if t.startswith('{N}') else 'another car')), None))
        for pack, names in (('real', REAL), ('made', MADE_UP)):
            jobs += [(pack, f'{k}.{i}~0', t, n) for i, n in enumerate(names)]
    with ProcessPoolExecutor(4, initializer=start, initargs=(sys.argv[1],)) as ex: got = list(ex.map(record, jobs, chunksize=4))
    for pack, path in (('common', 'public/voice/common.bin'), ('real', 'public/voice/names.bin'), ('made', 'tools/game-sites/names.bin')):
        idx, blob = {}, b''
        for p, key, sec, mp3 in got:
            if p == pack: idx.setdefault(key.split('~')[0], []).append([len(blob), len(mp3)]); blob += mp3
        head = json.dumps(idx, separators=(',', ':')).encode(); out = os.path.join(ROOT, path); os.makedirs(os.path.dirname(out), exist_ok=True)
        with open(out, 'wb') as f: f.write(struct.pack('<I', len(head)) + head + blob)
        print(path, len(idx), 'lines', f'{sum(s for p, _, s, _ in got if p == pack):.0f} s', f'{(len(blob) + len(head)) / 1e6:.2f} MB')
if __name__ == '__main__': main()
