#!/usr/bin/env python3
"""Cut THE HURM - Billy's instrument on the Keyboard - out of Thad's recording.

    python3 tools/make_hurm.py "Extra Sounds/Hurm.m4a" Assets/sounds/hurm.mp3 \
        [--map hurm_map.json] [--check hurm_check.wav] [--offset 0.0]

The recording is thirteen piano notes, C2 up to C3 (the white keys first, then
the black ones), each answered by a voiced noise in the manner of Billy's
select sound, sung an octave above the piano. This cuts out the thirteen
noises and lays them end to end in ONE file on a fixed grid (a slot every
SLOT seconds, the noise starting LEAD seconds into its slot), lowest note
first, so the game can play any one of them out of a single decoded buffer.

What happens to each noise, in order:
  * the whole recording is decoded by ffmpeg to mono 44.1 kHz with a high pass
    at 80 Hz, twice over (the room rumbles under 120 Hz; his lowest note is
    126 Hz, which that chain leaves within about 1 dB);
  * its edges are found from the level (5 ms frames) inside a rough window,
    with a little room left either side;
  * three of them (the ones answering B2, C3 and A#2) start while the piano
    is still ringing, about 20 dB under the voice. For those the piano's own
    partials are notched out (narrow biquads, at frequencies measured off the
    piano note, leaving alone any partial that sits on a harmonic of the
    voice). Nothing else is touched: no gate, no noise reduction - the room
    is 30 dB and more under the voice;
  * 12 ms fade in, 40 ms fade out, as tools/make_sound.sh does;
  * every noise is brought to the same RMS (over its loud part), then the
    whole file is scaled so its highest peak is -1 dB.

It also measures each noise's own pitch (YIN, the median over its loud, clearly
pitched frames) - he drifts sharp of the piano on several of them, so the map
records f0 and the game can retune by playback rate.

--offset is the distance, in seconds, between a position in the WAV that was
encoded and the same position in the buffer a browser's decodeAudioData hands
back (an mp3 encoder pads the start; a decoder may or may not take the pad off
again). It is MEASURED - see the note in tools/make_sound.sh - and added to
every `at` in the map.

Standard library and ffmpeg only: there is no numpy on this machine.
"""
import json
import math
import os
import struct
import subprocess
import sys
import tempfile
import wave
from operator import mul

SR = 44100
SLOT = 1.25        # seconds between the starts of two slots
LEAD = 0.10        # silence at the head of each slot
PRE = 'highpass=f=80,highpass=f=80'
NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

# (piano MIDI, rough window of the noise in the source, piano partials to notch)
NOTES = [
    (36, 3.80, 4.40, []),
    (38, 6.40, 7.10, []),
    (40, 9.00, 9.72, []),
    (41, 11.28, 12.12, []),
    (43, 13.80, 14.68, []),
    (45, 16.16, 16.92, []),
    (47, 18.32, 19.16, [123.5, 246.9, 370.0, 493.6, 617.0, 740.8]),
    (48, 20.52, 21.28, [130.8, 261.6, 391.9, 523.0]),
    (37, 25.04, 25.90, []),
    (39, 27.76, 28.56, []),
    (42, 30.76, 31.56, []),
    (44, 33.32, 34.28, []),
    (46, 35.84, 36.60, [116.5, 232.8, 349.1, 465.5, 581.8, 698.0]),
]
NOTCH_Q = 30.0


def decode(path):
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', path, '-af', PRE, '-ac', '1',
         '-ar', str(SR), '-f', 's16le', '-'],
        check=True, stdout=subprocess.PIPE).stdout
    n = len(raw) // 2
    return [v / 32768.0 for v in struct.unpack('<%dh' % n, raw[:n * 2])]


def rms_db(a):
    return 20 * math.log10(math.sqrt(sum(map(mul, a, a)) / max(1, len(a))) + 1e-9)


def notch(x, f, q):
    w = 2 * math.pi * f / SR
    al = math.sin(w) / (2 * q)
    c = math.cos(w)
    b0, b1, b2, a0, a1, a2 = 1.0, -2 * c, 1.0, 1 + al, -2 * c, 1 - al
    b0, b1, b2, a1, a2 = b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0
    y = [0.0] * len(x)
    x1 = x2 = y1 = y2 = 0.0
    for i, v in enumerate(x):
        o = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, v, y1, o
        y[i] = o
    return y


def edges(x, a, b):
    """Start and end (seconds) of the noise inside the rough window a..b."""
    h = int(SR * 0.005)
    f0 = int((a - 0.30) * SR) // h
    f1 = int((b + 0.40) * SR) // h
    db = [rms_db(x[k * h:(k + 1) * h]) for k in range(f0, f1)]
    ia, ib = int(a * SR) // h - f0, int(b * SR) // h - f0
    peak = max(db[ia:ib])
    pre = sorted(db[0:ia - 20])[(ia - 20) // 2]
    post = sorted(db[ib + 30:])[len(db[ib + 30:]) // 2]
    on_thr = max(peak - 24, pre + 8)
    off_thr = max(peak - 24, post + 8)
    start = None
    for k in range(max(0, ia - 30), ib):
        if all(d > on_thr for d in db[k:k + 4]):
            start = k
            break
    end = None
    for k in range(min(len(db) - 1, ib + 40), ia, -1):
        if all(d > off_thr for d in db[k - 3:k + 1]):
            end = k + 1
            break
    return (f0 + start) * h / SR - 0.015, (f0 + end) * h / SR + 0.030


def yin(x, sr, i, W, fmin=90.0, fmax=700.0, th=0.15):
    a = x[i:i + W]
    tmax, tmin = int(sr / fmin), int(sr / fmax)
    e0 = sum(map(mul, a, a))
    d = [0.0] * (tmax + 2)
    for t in range(1, tmax + 2):
        bb = x[i + t:i + t + W]
        d[t] = e0 + sum(map(mul, bb, bb)) - 2 * sum(map(mul, a, bb))
    c = [1.0] * (tmax + 2)
    run = 0.0
    for t in range(1, tmax + 2):
        run += d[t]
        c[t] = d[t] * t / run if run > 0 else 1.0
    best = None
    for t in range(tmin, tmax):
        if c[t] < th and c[t] <= c[t + 1] and c[t] <= c[t - 1]:
            best = t
            break
    if best is None:
        best = min(range(tmin, tmax), key=lambda t: c[t])
    t = best
    den = c[t - 1] - 2 * c[t] + c[t + 1]
    off = 0.5 * (c[t - 1] - c[t + 1]) / den if den else 0.0
    return sr / (t + off), c[t]


def pitch(clip):
    """Median f0 of the loud, clearly pitched frames; also the lowest and highest."""
    y = [(clip[i] + clip[i + 1] + clip[i + 2]) / 3.0 for i in range(0, len(clip) - 2, 3)]
    sr = SR / 3.0
    W, hop = int(sr * 0.04), int(sr * 0.01)
    need = W + int(sr / 90.0) + 2
    fr = []
    for i in range(0, len(y) - need, hop):
        f, c = yin(y, sr, i, W)
        fr.append((rms_db(y[i:i + W]), f, c))
    if not fr:
        return None, None, None
    top = max(d for d, _, _ in fr)
    good = sorted(f for d, f, c in fr if d > top - 10 and c < 0.1)
    if len(good) < 5:
        return None, None, None
    return good[len(good) // 2], good[0], good[-1]


def active_rms(clip):
    h = int(SR * 0.01)
    fr = [clip[i:i + h] for i in range(0, len(clip) - h, h)]
    e = [sum(map(mul, a, a)) / h for a in fr]
    top = max(e)
    keep = [v for v in e if v > top / 100.0]       # within 20 dB of the loudest frame
    return math.sqrt(sum(keep) / len(keep))


def write_wav(path, x):
    w = wave.open(path, 'wb')
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(struct.pack('<%dh' % len(x),
                              *[max(-32768, min(32767, int(round(v * 32767)))) for v in x]))
    w.close()


def main(argv):
    if len(argv) < 3:
        print(__doc__)
        return 1
    src, out = argv[1], argv[2]
    opt = dict(zip(argv[3::2], argv[4::2]))
    offset = float(opt.get('--offset', 0.0))
    x = decode(src)

    rows = []
    for piano, a, b, partials in NOTES:
        s, e = edges(x, a, b)
        i0, i1 = int(s * SR), int(e * SR)
        # filter a longer stretch than is kept, so the notches have settled
        lead = int(0.25 * SR) if partials else 0
        clip = x[i0 - lead:i1]
        for f in partials:
            clip = notch(clip, f, NOTCH_Q)
        clip = clip[lead:]
        n = len(clip)
        fi, fo = int(0.012 * SR), int(0.040 * SR)
        for k in range(fi):
            clip[k] *= k / fi
        for k in range(fo):
            clip[n - 1 - k] *= k / fo
        f0, lo, hi = pitch(clip)
        rows.append({'piano': piano, 'src': (s, e), 'clip': clip, 'f0': f0, 'lo': lo,
                     'hi': hi, 'rms': active_rms(clip), 'notched': partials})

    rows.sort(key=lambda r: r['piano'])
    target = sum(r['rms'] for r in rows) / len(rows)
    for r in rows:
        r['g'] = target / r['rms']
        r['clip'] = [v * r['g'] for v in r['clip']]
    peak = max(max(abs(v) for v in r['clip']) for r in rows)
    scale = 10 ** (-1.0 / 20) / peak
    grid = [0.0] * int(len(rows) * SLOT * SR)
    notes = []
    for k, r in enumerate(rows):
        r['clip'] = [v * scale for v in r['clip']]
        at = int(round((k * SLOT + LEAD) * SR))
        grid[at:at + len(r['clip'])] = r['clip']
        midi = r['piano'] + 12                      # he sings the octave above the piano
        f0 = r['f0']
        cents = round(1200 * math.log2(f0 / (440.0 * 2 ** ((midi - 69) / 12.0)))) if f0 else None
        notes.append({'midi': midi, 'name': NAMES[midi % 12] + str(midi // 12 - 1),
                      'f0': round(f0, 1) if f0 else None, 'cents': cents,
                      'at': round(at / SR + offset, 4),
                      'len': round(len(r['clip']) / SR, 4), 'gain': 1.0})
        print('%-3s piano %d  src %.3f-%.3f  len %.3f  f0 %s (%s..%s) %+5s c  '
              'rms %.1f -> %.1f dB  gain %+.1f dB  peak %.1f dB%s' % (
                  notes[-1]['name'], r['piano'], r['src'][0], r['src'][1], notes[-1]['len'],
                  notes[-1]['f0'], r['lo'] and round(r['lo'], 1), r['hi'] and round(r['hi'], 1),
                  cents, 20 * math.log10(r['rms']), 20 * math.log10(r['rms'] * r['g'] * scale),
                  20 * math.log10(r['g'] * scale),
                  20 * math.log10(max(abs(v) for v in r['clip'])),
                  '  notched' if r['notched'] else ''))

    tmp = tempfile.mktemp(suffix='.wav')
    write_wav(tmp, grid)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '1', '-ar', str(SR),
                    '-c:a', 'libmp3lame', '-q:a', '5', out], check=True)
    if '--check' in opt:
        write_wav(opt['--check'], grid)
    os.remove(tmp)
    if '--map' in opt:
        m = {'file': 'Assets/sounds/hurm.mp3', 'role': 'hurm', 'sampleRate': SR, 'notes': notes}
        with open(opt['--map'], 'w') as fh:
            json.dump(m, fh, indent=1)
            fh.write('\n')
    print('%s  %d notes  %.2f s  %d bytes  (offset %+.4f s)' % (
        out, len(notes), len(grid) / SR, os.path.getsize(out), offset))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
