"""Builds js/sound-data.js by layering real recordings into sound scenes.

    npm pack game-sound-effects      (997 recordings, all CC0) and unpack it
    npm pack sfxbrew                 (for its CC0 recordings: swords, arrow hits, staff) and unpack it elsewhere
    python3 tools/mix-sounds.py game-sound-effects/public/sounds sfxbrew/samples

Needs numpy and ffmpeg.
"""
import base64, json, os, subprocess, sys, tempfile
import numpy as np
SRC, SWORDS, SR = sys.argv[1], sys.argv[2], 44100
rng = np.random.default_rng(1066)
cache = {}

def load(name, folder=SRC):
    if name not in cache:
        raw = subprocess.run(['ffmpeg','-v','error','-i',f'{folder}/{name}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
        x = np.frombuffer(raw, np.float32).astype(float)
        loud = np.flatnonzero(np.abs(x) > .02 * np.abs(x).max())
        if folder == SRC: x = x[loud[0]:loud[-1] + 1]
        cache[name] = x / np.abs(x).max()
    return cache[name]

def pitch(x, k):  # k above 1: higher and shorter
    return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)

def cut(x, a, b, fade=.05):
    y = x[int(a * SR):int(b * SR)].copy(); n = min(int(fade * SR), len(y) // 2)
    y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n); return y

def low(x, hz):  # soft low-pass, to push things into the distance
    f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x) / (1 + (f / hz) ** 2), len(x))

class Scene:
    def __init__(s, seconds): s.y = np.zeros((int(seconds * SR), 2))
    def add(s, x, t, v=1., pan=0.):
        i = int(t * SR); x = x[:max(0, len(s.y) - i)]
        s.y[i:i + len(x), 0] += x * v * np.sqrt((1 - pan) / 2); s.y[i:i + len(x), 1] += x * v * np.sqrt((1 + pan) / 2)
    def many(s, names, count, a, b, v, k=(.85, 1.2)):
        for _ in range(count):
            s.add(pitch(load(rng.choice(names)), rng.uniform(*k)), rng.uniform(a, b), v * rng.uniform(.4, 1), rng.uniform(-.8, .8))
    def done(s, room=.18, peak=.89, fade=.35, drive=1.6):
        n = int(.7 * SR); tail = rng.normal(size=(n, 2)) * np.exp(-np.arange(n) / (.16 * SR))[:, None]; size = len(s.y) + n
        wet = np.fft.irfft(np.fft.rfft(s.y, size, axis=0) * np.fft.rfft(tail, size, axis=0), size, axis=0)[:len(s.y)]
        y = s.y / np.abs(s.y).max() + room * wet / np.abs(wet).max()
        y = np.tanh(drive * y / np.abs(y).max()); y *= peak / np.abs(y).max()
        f = int(fade * SR)
        if f: y[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5
        return y

I = 'impact-sounds/'; O = 'opengameart/'; P = 'rpg-audio/'
five = lambda n: [f'{I}{n}_00{i}' for i in range(5)]
STEEL = five('impactMetal_medium') + five('impactMetal_light') + five('impactPlate_light') + [O + 'clang-4', P + 'metalLatch']
BLADE = [P + 'drawKnife1', P + 'drawKnife2', P + 'drawKnife3', P + 'knifeSlice', P + 'knifeSlice2']
SHIELD = five('impactWood_heavy') + five('impactPlank_medium') + five('impactPlate_heavy')
BODY = five('impactPunch_heavy') + five('impactSoft_heavy')
STEP = five('footstep_grass') + [f'{P}footstep0{i}' for i in range(10)]
GEAR = [O + 'chain-2', O + 'chain-4', P + 'beltHandle1', P + 'beltHandle2', P + 'handleSmallLeather', P + 'clothBelt']
crowd = lambda a, b, k=.86: cut(pitch(load(O + 'crowd-1'), k), a, b, .25)   # slowed a little: deeper voices
drum = lambda i, k=.7: pitch(load(f'{O}drum-{i}'), k)

def clash(at):
    s = Scene(2.7); s.add(crowd(at, at + 2.7), 0, .55)
    s.many(SHIELD, 14, 0, 1.9, .8, (.7, 1)); s.many(STEEL, 34, .02, 2.2, .62, (.8, 1.35)); s.many(BLADE, 9, 0, 2, .5); s.many(BODY, 12, .1, 2.2, .7, (.7, 1))
    s.add(pitch(load(SHIELD[0]), .7), 0, 1.3); return s.done()

def arrows(which):
    s = Scene(2.3); x = load(O + which)
    for _ in range(9): s.add(pitch(cut(x, 0, min(1.3, len(x) / SR), .02), rng.uniform(.85, 1.2)), rng.uniform(0, .55), rng.uniform(.4, .9), rng.uniform(-.8, .8))
    s.many(BODY + SHIELD, 10, .7, 1.5, .5, (.9, 1.3)); return s.done()

def steps(s, seconds, men=9, v=.8):
    for i in range(int(seconds / .46)):
        for _ in range(men): s.add(pitch(load(rng.choice(STEP)), rng.uniform(.7, .95)), .02 + i * .46 + abs(rng.normal(0, .025)), v * rng.uniform(.3, 1), rng.uniform(-.8, .8))
        s.many(GEAR, 3, i * .46, i * .46 + .3, .3)

def hooves(s, seconds, horses=4, v=.9):
    for _ in range(horses):
        o, p = rng.uniform(0, .2), rng.uniform(-.7, .7)
        for i in range(int(seconds / .42)):
            for d, a in ((0, .7), (.1, .8), (.21, 1)):
                s.add(pitch(load(rng.choice(five('footstep_grass') + five('impactSoft_medium'))), rng.uniform(.6, .85)), o + i * .42 + d + abs(rng.normal(0, .008)), v * a * rng.uniform(.6, 1), p)

out = {}
out['clash1'], out['clash2'], out['clash3'] = clash(1), clash(5), clash(9)
out['arrows1'], out['arrows2'] = arrows('arrow-1'), arrows('arrow-2')
s = Scene(1.9); steps(s, 1.6); out['march'] = s.done(.1)
s = Scene(1.9); hooves(s, 1.5); s.many(GEAR, 8, 0, 1.4, .3); out['gallop1'] = s.done(.1)
s = Scene(2.1); hooves(s, 1.5); s.add(load(O + 'horse-1'), .3, .7, .3); out['gallop2'] = s.done(.12)
s = Scene(2.6); steps(s, 2.3, 14)
for i in range(5): s.add(drum(3), i * .46, 1.3); s.add(drum(5), i * .46, .8)
out['line'] = s.done()
s = Scene(2.6); s.add(crowd(3, 5.4), .1, .8); s.many(BODY, 12, 0, 1.1, 1, (.6, .9)); s.many(SHIELD, 9, .1, 1.3, .9, (.6, .9)); s.many(STEEL, 10, .2, 1.5, .5, (.6, .9)); s.add(drum(5, .5), 0, 1.4); out['destroyed'] = s.done(.25)
s = Scene(2.6); s.add(pitch(load('freesound/trumpet-3'), .8), .1, .7); s.add(pitch(load(O + 'roar-1'), .8), 0, .9)
for i in range(4): s.add(drum(5, .5), .2 + i * .4, 1)
out['elephant'] = s.done(.25)
s = Scene(1.4); s.many(SHIELD, 9, 0, .12, .9, (.7, 1)); s.many(SHIELD, 9, .45, .57, 1, (.7, 1)); s.many(GEAR, 8, 0, .8, .5); out['reform'] = s.done()
s = Scene(1.5)
for t in (0, .3, .45, .75): s.add(drum(3), t, 1); s.add(drum(5, .6), t, 1)
out['turn'] = s.done(.22)
s = Scene(4.4); s.add(pitch(load('freesound/trumpet-2'), .9), 0, .8, -.2); s.add(crowd(2, 5), 1.4, .9)
for t in (0, .7, 1.4, 1.75, 2.1, 2.45, 2.8): s.add(drum(3), t, .8); s.add(drum(5, .6), t, .8)
out['start'] = s.done(.25, fade=1)
s = Scene(3); s.add(pitch(load('freesound/trumpet-1'), .9), 0, .8); hooves(s, 2.4, 5, .8); out['reinforcements'] = s.done(.25, fade=.8)
s = Scene(5.5); s.add(crowd(0, 5.5, 1), 0, 1); s.add(load('freesound/trumpet-2'), .3, .7); s.many(SHIELD, 26, .3, 4, .4, (.8, 1.1))
out['victory'] = s.done(.22, fade=1.5)
s = Scene(4.6); s.add(pitch(load('freesound/trumpet-1'), .62), 0, .8); s.add(low(cut(load(O + 'wind-1'), 0, 4.6, .4), 1500), 0, .6)
for t in (0, 1.1, 2.2, 3.3): s.add(drum(5, .5), t, 1.2)
out['defeat'] = s.done(.3, fade=1.5)
s = Scene(.35); s.add(load(P + 'beltHandle1'), 0, 1); s.add(load(P + 'metalLatch'), .03, .35); out['tap'] = s.done(.04, .5, .08)
# distant battle, made to loop: the end is blended into the beginning
s = Scene(14); s.add(crowd(0, 14), 0, .7); s.many(STEEL, 110, 0, 13.6, .5, (.8, 1.3)); s.many(SHIELD, 60, 0, 13.6, .5, (.7, 1)); s.many(BODY, 30, 0, 13.6, .5); s.add(load(O + 'horse-1'), 4, .4, .6); s.add(load(O + 'horse-1'), 10.5, .3, -.6)
y = s.done(.6, fade=0); y = np.stack([low(y[:, c], 1500) for c in (0, 1)], 1); n = 2 * SR
r = np.linspace(0, 1, n)[:, None]; y[:n] = y[:n] * np.sqrt(r) + y[-n:] * np.sqrt(1 - r); y = y[:-n]; out['ambience'] = y * .8 / np.abs(y).max()

# weapons meeting: a real recording of sword against sword, eight hits of 0.9 s, nothing mixed in.
# Each hit is cut short so the steel cracks instead of ringing like a bell.
def sword(i):
    x = cut(load('sword-clash', SWORDS), i * .9, i * .9 + .5, .001); x = x[max(0, np.flatnonzero(np.abs(x) > .1 * np.abs(x).max())[0] - 60):]
    x = x - low(x, 500); x *= np.exp(-np.maximum(0, np.arange(len(x)) / SR - .06) / .1)
    return x / np.abs(x).max()
for take, hits in enumerate([[(0, 0, 1)], [(2, 0, 1), (5, .34, .8)], [(7, 0, 1), (4, .27, .75), (3, .6, .95)]], 1):
    s = Scene(hits[-1][1] + .5)
    for i, t, v in hits: s.add(sword(i), t, v, rng.uniform(-.25, .25))
    y = s.y * .89 / np.abs(s.y).max(); y[-2000:] *= np.linspace(1, 0, 2000)[:, None]; out[f'weapons{take}'] = y

# a volley: real arrows leaving real bows, one after the other, then hitting. In the recording each shot is the string, then the arrow flying past.
SHOTS = [(.63, 1.06), (2.23, 2.64), (2.74, 3.15), (3.25, 3.66)]
def shot(i, a=0.): return cut(load(O + 'arrow-2'), SHOTS[i % 4][0] + a, SHOTS[i % 4][1], .008)
def hit(i): return cut(load('arrow', SWORDS), (1.64, 2.44, 3.24)[i % 3], (1.64, 2.44, 3.24)[i % 3] + .2, .004)
def swing(i): return cut(load('whoosh-cuts', SWORDS), 1.2 + .6 * (i % 6), 1.4 + .6 * (i % 6), .02)   # a staff turning in the air
side = lambda: rng.uniform(-.7, .7)
def clean(s, peak=.89): y = s.y * peak / np.abs(s.y).max(); y[-4000:] *= np.linspace(1, 0, 4000)[:, None]; return y
for take, order in enumerate([[1, 2, 3, 0, 1, 3, 2], [2, 0, 1, 3, 2, 1, 3]], 1):
    s = Scene(1.35)
    for n, i in enumerate(order): s.add(pitch(shot(i), rng.uniform(.88, 1.1)), n * .085 + rng.uniform(0, .04), 1 if n == 0 else rng.uniform(.45, .8), side())
    for n in range(4): s.add(pitch(hit(n + take), rng.uniform(1, 1.3)), .62 + n * .11 + rng.uniform(0, .05), rng.uniform(.25, .45), side())
    out[f'arrows{take}'] = clean(s)
# slings: the straps turn faster and faster, then the stones fly off and hit. Pitched up: a phone cannot play the deepest sounds
s = Scene(1.65)
for n, t in enumerate((0, .25, .46, .63)):
    for who in range(3): s.add(pitch(swing(n + 2 * who), 1.7 + .17 * n + rng.uniform(-.1, .1)), t + who * .03, (.4 + .12 * n), (who - 1) * .6)
for n in range(4): s.add(pitch(shot(n, .17), rng.uniform(1.1, 1.35)), .76 + n * .06, rng.uniform(.6, 1), side()); s.add(pitch(load(five('impactPlank_medium')[n]), rng.uniform(1.1, 1.4)), 1.1 + n * .07, rng.uniform(.3, .5), side())
out['slings'] = clean(s)
# javelins: thrown by hand, so no string: a heavier flight, then the point in a shield
s = Scene(1.15)
for n in range(5): s.add(pitch(swing(n), 1.5), n * .1, .5, side()); s.add(pitch(shot(n, .14), rng.uniform(.65, .8)), .04 + n * .1, rng.uniform(.6, 1), side()); s.add(pitch(hit(n), rng.uniform(.9, 1.1)), .38 + n * .1, rng.uniform(.4, .7), side())
out['javelins'] = clean(s)

# the game uses only these; add a name here, and a play() call in js/game.js, to bring another scene back
USED = ('march', 'gallop1', 'gallop2', 'line', 'weapons1', 'weapons2', 'weapons3', 'arrows1', 'arrows2', 'slings', 'javelins')
data = {}
for name in USED:
    y = out[name]
    with tempfile.TemporaryDirectory() as d:
        rate = {'ambience': '56k', 'weapons': '128k', 'arrows': '96k', 'slings': '96k', 'javelins': '96k'}.get(name.rstrip('123'), '80k')
        subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-b:a',rate,'-map_metadata','-1',f'{d}/x.mp3'],input=y.astype(np.float32).tobytes(),check=True)
        data[name] = base64.b64encode(open(f'{d}/x.mp3','rb').read()).decode()
    print(f'{name:15} {len(y)/SR:4.1f}s  level {20*np.log10(np.sqrt((y**2).mean())):6.1f} dB  {len(data[name])//1024} KB')
target = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../js/sound-data.js')
with open(target, 'w') as f:
    f.write('/* Generated by tools/mix-sounds.py from CC0 recordings. MP3 files as text, so the game also works offline. */\nconst SOUND_DATA=' + json.dumps(data, indent=0) + ';\n')
