/* ------------------------------------------------------------------
   Land of Doodads - THE KEYBOARD'S INSTRUMENTS: THE KEYS

   cookie (a parlour piano), pepper (a concert grand), buster (a grainy
   silent-film saloon piano), inari (a tubular bell), hatchling (a
   xylophone).

   One Instruments.define(id, recipe) per doodad. The machine they are
   played on, the contract a recipe keeps and the helper library H are in
   js/instruments.js (the comment over `define`).

   EVERYTHING HERE IS HIT, AND NOTHING HERE IS A STRING OF HARMONICS.
   That is the family resemblance and the whole trick: a struck wire, a
   struck tube and a struck bar all ring at frequencies that are NOT
   whole multiples of the lowest one, and the ear knows a piano from an
   organ by exactly that. So every voice in this file is a bank of
   decaying sines (H.partials), each put where the physics puts it, each
   dying at its own rate, with the noise of the blow laid over the first
   few milliseconds. No oscillator, no filter sweep.

   THE THREE PIANOS share one function, pianoTone, and differ in what
   they are made of. What a piano does, and how pianoTone gets it:

   - STIFF WIRE. A piano string is steel, and steel resists bending, so
     its overtones run sharp: partial n sits at n f sqrt(1 + B n^2). B is
     small in a long string and large in a short one - so the nine-foot
     grand is nearly pure and the parlour upright is audibly "stretched",
     and both get more so up the keyboard. The fundamental is kept on the
     written pitch (a tuner tunes that), the rest stretch away above it.
   - THE HAMMER. Felt on wire for a couple of milliseconds. Where it
     hits (an eighth of the way along) takes every eighth partial nearly
     out; how hard the felt is sets where the spectrum rolls off (`cut`,
     an exponential roll-off, higher up the keyboard); and the same
     hammer played softly is a softer hammer - the `soft` variant, which
     the tune's hummed and canon notes get, is duller, not just quieter.
   - TWO OR THREE STRINGS A NOTE, NEVER QUITE IN TUNE. The hammer starts
     them together; while they move together they pull on the bridge
     together and lose their sound to the soundboard fast - the PROMPT
     sound. What is left is the part where they move against each other,
     which the bridge hardly feels, so it dies slowly - the AFTERSOUND.
     Here: one sine per string per partial, the first dying fast, the
     others quieter, a hair off pitch and several times longer. The sum
     falls quickly, then turns a corner and sings, and beats slowly while
     it does. That corner is most of what "sounds like a piano".
   - THE BOX. The key hitting its bed and the hammer's shove go into the
     soundboard as a thump with no pitch (`thump`), and the case favours
     some bands (`eq` - worked into each partial's loudness rather than
     filtered afterwards, which is the same thing for a sine and costs
     nothing).
   - THE DAMPER. Let a key go and felt lands on a moving string: the
     note dies over a tenth of a second (`damp`) with a small soft thud
     (`off`).

   AND THEN THE THREE ARE THREE DIFFERENT PIANOS, told apart with the
   room and the film taken away:
     cookie   an upright in the front room. Short strings (stretched),
              soft felt (dark: little over 3 kHz), two strings all but in
              tune, a boxy bloom round 220 Hz, a felt thump you can hear.
     pepper   a concert grand. Long strings (pure), hard bright hammers
              (lit up to 8 kHz), three strings shimmering, a deep long
              ring, a half-pedal release - and a hall.
     buster   the saloon upright, tacks in the hammers, not tuned since
              the place opened: three strings a note, two of them a
              sixth of a semitone out either side, so every note
              jangles; a hard metal tick on the front, thin, quick, the
              tune doubled an octave up - and then the whole thing
              heard off a worn print of a silent comedy, with the
              film's grain in every note.
------------------------------------------------------------------ */
'use strict';

(function () {

  function cent(c) { return Math.pow(2, c / 1200); }
  function gain(db) { return Math.pow(10, db / 20); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function log2(v) { return Math.log(v) / Math.LN2; }

  /* What a case does to a partial at `f`, in dB: a list of gentle bumps
     and shelves, the shapes of the usual filters but worked out for one
     frequency instead of run over a buffer. */
  function eqDb(f, list) {
    var d = 0, i, e, x, r;
    for (i = 0; list && i < list.length; i++) {
      e = list[i];
      if (e.type === 'lowshelf') { r = f / e.f; d += e.db / (1 + r * r); }
      else if (e.type === 'highshelf') { r = f / e.f; d += e.db * r * r / (1 + r * r); }
      else { x = log2(f / e.f) * (e.q || 1) / 0.7; d += e.db / (1 + x * x); }
    }
    return d;
  }

  /* A short burst of band-passed noise dying away from its first sample:
     a hammer's thump, a tack's tick, a mallet's knock. Only as long as it
     needs to be, so the filter costs nothing. */
  function knock(H, sr, seed, sec, f, q, type) {
    var x = H.noise(Math.round(sec * sr), seed);
    x = H.biquad(x, sr, type || 'bandpass', f, q);
    return H.decay(x, sr, sec * 0.6, 0);
  }

  /* The last `sec` of a buffer eased down to nothing: a note that would
     outlive its buffer is let go gently instead of being cut. */
  function easeOut(x, sr, sec) {
    var n = Math.min(x.length, Math.round(sec * sr)), i, k;
    for (i = 0; i < n; i++) { k = i / n; x[x.length - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * k); }
    return x;
  }
  /* The first `sec` eased up: how long the hammer is on the string. */
  function easeIn(x, sr, sec) {
    var n = Math.min(x.length, Math.round(sec * sr)), i;
    for (i = 0; i < n; i++) x[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / n);
    return x;
  }

  /* ONE PIANO NOTE. P is the piano:
       B        stiffness of the wire at middle C (it grows up the keyboard)
       strike   the hammer hits 1/strike of the way along the string
       tilt     how fast the partials fall away, as n^-tilt
       cut      the felt: the spectrum rolls off as exp(-f / cut), Hz at
                MIDI 40, 30 Hz higher for every key above it
       softCut  what `cut` is multiplied by for a note played softly
       nMax     most partials ever made
       top      nothing is made above this, Hz (12 kHz if not given)
       strings  2 or 3;  detune: how far apart they are, cents
       lean     (two strings) how much of that the louder one takes
       three, two   the last partial given three strings, and two
       after    the level of the second and third strings beside the first
       third    (three strings) the third beside the second: 0.8 if not given
       even     (three strings) 1: the outer two exactly as far out as each
                other; not given: each its own distance
       long     how many times longer than the first they ring
       t60      seconds the first string's fundamental rings at middle C
       damp     how much faster each next partial dies
       rise     seconds the hammer is on the string
       wander   how far a whole note may sit off pitch, cents (0: tuned)
       thump    { db, f, q, sec } the blow going into the case
       click    { db, f, q, sec } anything hard on the hammer, or null
       eq       the case (eqDb)
       ease     seconds of the buffer's end eased away                   */
  function pianoTone(q, H, P) {
    var sr = q.sr, m = q.midi, f = q.f, rnd = H.rand(q.seed), soft = q.variant === 'soft',
        B = P.B * Math.pow(2, (m - 60) / 12 * 0.85),
        cut = (P.cut + 30 * (m - 40)) * (soft ? P.softCut : 1),
        top = Math.min(0.42 * sr, P.top || 12000), k0 = Math.sqrt(1 + B),
        det = P.detune * (0.8 + 0.2 * (rnd() + 1)), off = (P.wander || 0) * rnd(),
        w = P.lean !== undefined ? P.lean : P.after / (1 + P.after), d1 = det * (0.85 + 0.3 * (rnd() * 0.5 + 0.5)), d2 = det * (0.85 + 0.3 * (rnd() * 0.5 + 0.5)),
        list = [], amps = [], frq = [], n, fn, a, mx = 0, T, ph, i, x, pk, nz;
    if (P.even !== undefined) d2 = d1 + (d2 - d1) * (1 - P.even);       /* how nearly the two outer strings have slipped the same distance */
    for (n = 1; n <= P.nMax; n++) {
      fn = n * f * Math.sqrt(1 + B * n * n) / k0;
      if (fn > top) break;
      a = (Math.abs(Math.sin(Math.PI * n / P.strike)) + 0.06) * Math.pow(n, -P.tilt) * Math.exp(-fn / cut) *
          gain(eqDb(fn, P.eq) + 2.5 * rnd());          /* no two notes of a real soundboard have the same partials */
      frq.push(fn); amps.push(a);
      if (a > mx) mx = a;
    }
    for (i = 0; i < frq.length; i++) {
      a = amps[i]; n = i + 1;
      if (a < mx * 0.002) continue;                    /* 54 dB under the strongest: not there */
      fn = frq[i] * cent(off);
      T = clamp(P.t60 * Math.pow(2, -(m - 60) / 24) / (1 + P.damp * (n - 1)), 0.2, 8);
      ph = 0.35 * rnd();                               /* the strings start together, from rest */
      if (P.strings === 2) {
        list.push({ f: fn * cent(-det * w), a: a, t60: T, ph: ph });
        list.push({ f: fn * cent(det * (1 - w)), a: a * P.after, t60: T * P.long, ph: ph });
      } else {
        list.push({ f: fn * cent((d1 - d2) * w * -0.5), a: a, t60: T, ph: ph });
        if (n <= P.two) list.push({ f: fn * cent(d1), a: a * P.after, t60: T * P.long, ph: ph });
        /* three strings only where three can be heard, two a while longer:
           the top partials are gone before any aftersound could be told */
        if (n <= P.three) list.push({ f: fn * cent(-d2), a: a * P.after * (P.third === undefined ? 0.8 : P.third), t60: T * P.long * 0.8, ph: ph });
      }
    }
    x = H.partials(list, q.n, sr);
    easeIn(x, sr, P.rise * (soft ? 1.6 : 1) * Math.pow(2, -(m - 60) / 36));
    pk = H.peak(x);
    if (P.thump) {
      nz = knock(H, sr, q.seed + 11, P.thump.sec, P.thump.f, P.thump.q);
      H.mix(x, nz, pk * gain(P.thump.db - (soft ? 4 : 0)) / Math.max(H.peak(nz), 1e-6), 0);
    }
    if (P.click) {
      nz = knock(H, sr, q.seed + 23, P.click.sec, P.click.f, P.click.q);
      H.mix(x, nz, pk * gain(P.click.db - (soft ? 6 : 0)) / Math.max(H.peak(nz), 1e-6), 0);
    }
    easeOut(x, sr, P.ease);
    return H.normalize(x, 0.8);
  }

  /* felt coming down on a string that is still moving: a soft low thud,
     and a breath of the string's own buzz under the felt */
  function damperThud(q, H) {
    var x = knock(H, q.sr, q.seed, 0.07, 260, 0.9);
    H.mix(x, knock(H, q.sr, q.seed + 5, 0.03, 1400, 1.2), 0.12, 0);
    return H.normalize(x, 0.5);
  }
  /* a hummed note and the canon's second voice are played softly */
  function touch(role) { return role === 'hum' || role === 'canon' ? 'soft' : ''; }

  /* ---------------------------------------------------------- cookie
     CLASSIC PIANO: the upright in the front room. Everything about it is
     close and wooden. */
  var COOKIE = {
    B: 0.00042, strike: 8, tilt: 1.0, cut: 2000, softCut: 0.6, nMax: 30,
    strings: 2, detune: 0.7, after: 0.4, long: 2.8, t60: 5.0, damp: 0.2, rise: 0.0035, wander: 0,
    thump: { db: -19, f: 190, q: 0.9, sec: 0.06 },
    click: { db: -34, f: 2500, q: 1.2, sec: 0.006 },
    eq: [{ f: 220, q: 1, db: 4 }, { f: 520, q: 1.4, db: 2.5 }, { f: 1800, q: 1.2, db: 1.5 }, { type: 'highshelf', f: 5000, db: -8 }],
    ease: 0.7
  };
  Instruments.define('cookie', {
    name: 'classic piano',
    shift: 0, lo: 33, hi: 108, grid: 2, level: 0.1664,
    reverb: { ir: 'room', wet: 0.10 },
    variant: touch,
    sustain: false, tail: 2.6, damp: 0.16,
    off: { level: 0.05, tail: 0.08, render: damperThud },
    render: function (q, H) { return pianoTone(q, H, COOKIE); }
  });

  /* ---------------------------------------------------------- pepper
     THE CONCERT GRAND. Nine feet of it, lid up, in a hall: long pure
     strings, hard hammers, three strings a note, and a release that
     blooms instead of stopping (a foot resting on the pedal). */
  var PEPPER = {
    B: 0.00016, strike: 7.5, tilt: 0.85, cut: 4200, softCut: 0.55, nMax: 24,
    strings: 3, three: 4, two: 9, detune: 0.9, after: 0.38, long: 2.4, t60: 10, damp: 0.1, rise: 0.0018, wander: 0,
    thump: { db: -27, f: 120, q: 0.8, sec: 0.08 },
    click: null,
    eq: [{ type: 'lowshelf', f: 140, db: 3 }, { f: 3200, q: 0.9, db: 2.5 }, { type: 'highshelf', f: 8000, db: 2 }],
    ease: 0.9
  };
  Instruments.define('pepper', {
    name: 'concert grand piano',
    shift: 0, lo: 33, hi: 108, grid: 2, level: 0.1607,
    reverb: { ir: 'hall', wet: 0.28 },
    variant: touch,
    sustain: false, tail: 3.2, damp: 0.45,
    off: { level: 0.025, tail: 0.08, render: damperThud },
    render: function (q, H) { return pianoTone(q, H, PEPPER); }
  });

  /* ---------------------------------------------------------- buster
     THE PIANO UNDER A SILENT COMEDY, as everybody remembers it: a
     saloon upright rattling out a rag, heard off a print that has been
     through the projector ten thousand times. Two things, one on top of
     the other, and the second is not allowed to be polite.

     THE PIANO is a tired bar-room upright with thumbtacks pushed into
     its hammer felts (the old trick for making a parlour piano cut
     through a bar).
     - THREE STRINGS A NOTE AND NO TWO OF THEM TOGETHER. Nobody has tuned
       it since the place opened. The middle string has more or less
       held; one of its neighbours has gone a sixth of a semitone sharp
       and the other about as far flat (each note its own amounts, and
       the whole note a few cents off the next one). Together the two
       that slipped are nearly as loud as the one that held: a note does not
       beat, it JANGLES: they pull against the middle string four times
       a second at the A above middle C and against each other eight
       times, faster higher up, and the note all but vanishes and comes
       back as they do. The middle string is the loud one at the blow
       and dies first (`long`), so a note starts on the written pitch
       and sours as it rings. That is the honky-tonk; it is in the
       strings, not an effect, and it is centred on the written pitch
       so the tune is never in doubt.
     - TACKS. Metal on wire, not felt: the hammer is off the string
       almost before it arrives, the top of the spectrum is all there at
       the start, and there is a hard metal tick on the very front.
     - PLINK. Bright does not last: every partial dies much faster than
       the one below it (`damp`) and even the bottom one is gone in a
       couple of seconds, so a note is a bright spit and a short thin
       ring, the player's hand is off it the moment the next one lands,
       and a rag bounces instead of smearing.
     - OCTAVES. The right hand of a saloon player doubles the tune an
       octave up to be heard over the room; so does this one, quieter,
       on every note the tune plays out loud (saloonTone). Not on a
       hummed note, and not in the left hand.

     THE FILM is everything after that, and it is ON the notes, not
     under them.
     - GRAIN. The silver in a soundtrack is grains, and the light that
       reads it sees them go by: the louder the track, the more of them.
       So the noise of an old print is not a hiss beside the music, it
       is the music itself made rough - each note is multiplied by a
       band of slow noise (`grain`), which puts a skirt of grit round
       every partial that comes and goes with the note - and a little
       hiss is laid in that swells and dies with the note too (`dust`).
       And the track has a ceiling: the blow of each note goes into it
       and comes out flattened (`over`). All three are made into the
       note, so they are there on the left hand as well.
     - THE TRACK AND THE HORN (the insert, live, over everything): nothing
       under 330 Hz, nothing much over 3 kHz, a hard nasal honk at
       1.15 kHz and a second, smaller one where the tacks are; the
       track's own overload (`drive`), which is what turns two notes at
       once into a snarl; and the projector not holding speed - a slow
       sag and a quick, nervous flutter (`wow`).
     - THE PRINT ITSELF (the bed), running whether anyone plays or not:
       a surface noise that breathes rather than hisses, the crackle of
       dust and scratches going past the lamp - a lot of small ones, a
       few fat pops - the sprockets' 24-a-second shiver, and one soft
       thump where the reel was spliced. It is louder than a bed is
       meant to be (under 13 dB beneath the tune, not 14-20): on a worn
       print the crackle is part of the picture.

     It plays its own left hand too (`bass`): the same piano, lower, with
     the same grain in it, so the whole picture is one instrument on one
     worn print. No room: a film has none. */
  var BUSTER = {
    B: 0.00045, strike: 9, tilt: 0.55, cut: 5200, softCut: 0.6, nMax: 24, top: 6500,
    strings: 3, three: 24, two: 24, detune: 16, after: 0.5, third: 0.7, even: 0.75, long: 1.8, t60: 2.7, damp: 0.6, rise: 0.0005, wander: 3,
    thump: { db: -20, f: 300, q: 1, sec: 0.035 },
    click: { db: -5, f: 3000, q: 1.5, sec: 0.005 },
    eq: [{ f: 1100, q: 1, db: 3 }, { type: 'lowshelf', f: 250, db: -6 }],
    ease: 0.25,
    grain: 0.42, grainHz: 300,        /* how rough the print makes a note, and how fine the roughness is */
    dust: -21,                        /* the hiss that follows the note, dB under it */
    over: 0.1,                        /* how far into the track's ceiling a note's own blow goes (as H.shape's drive) */
    octave: -10, octaveTop: 88        /* the right hand's octave: its level, and the last key that gets one */
  };
  /* the same piano with a few things changed */
  function busterBut(over) {
    var o = {}, k;
    for (k in BUSTER) if (BUSTER.hasOwnProperty(k)) o[k] = BUSTER[k];
    for (k in over) if (over.hasOwnProperty(k)) o[k] = over[k];
    return o;
  }
  /* the octave string: two of its strings, no blow of its own */
  var BUSTER_8VA = busterBut({ nMax: 8, strings: 2, lean: 0.5, detune: 20, thump: null, click: null });
  /* the left hand: a bass string has thirty partials where a treble one
     has six, and `damp` counts partials - so down here the same number
     would shut the note like a lid (a "pyew"). The long strings keep
     their top a while. */
  var BUSTER_LH = busterBut({ damp: 0.2 });

  /* ONE NOTE OF THE SALOON PIANO, ALREADY ON FILM. pianoTone makes the
     strings; this adds the right hand's octave (`left` is true for the
     left hand, which has none) and then prints the note: the grain
     multiplied into it, and the hiss that rides it. */
  function saloonTone(q, H, P, left) {
    var sr = q.sr, x = pianoTone(q, H, P), n = x.length, i, j, q2, y, k, e, c, s, d, rnd, step, hi, lo, g0, g1, y1, y2, kk;
    if (!left && q.variant !== 'soft' && q.midi <= P.octaveTop) {
      q2 = { midi: q.midi + 12, f: q.f * 2, sr: sr, dur: q.dur, n: Math.min(n, Math.round(0.9 * sr)), role: q.role, variant: q.variant, seed: q.seed + 101, str: q.str };
      y = pianoTone(q2, H, BUSTER_8VA);
      H.mix(x, y, gain(P.octave), 0);
    }
    /* GRAIN: slow noise - a new value 2 * grainHz times a second and a
       straight line between them, which is as good as a filter and costs
       nothing - scaled to `grain` as a share of the note, times the
       note. What it adds is exactly as loud as the note is.
       DUST: hiss in the band the track carries (white noise through two
       one-pole filters), opened and shut by the note's own loudness (a
       follower that lets go in a fortieth of a second). */
    rnd = H.rand(q.seed + 31); d = H.noise(n, q.seed + 47);
    step = Math.max(8, Math.round(sr / (2 * P.grainHz))); k = P.grain * 2.12;        /* dice are 0.58 RMS and a ramp between two of them 0.47 */
    c = Math.exp(-1 / (0.025 * sr)); e = 0; s = gain(P.dust) * 3;
    hi = 1 - Math.exp(-2 * Math.PI * 3000 / sr); lo = 1 - Math.exp(-2 * Math.PI * 900 / sr);
    g0 = rnd(); g1 = rnd(); y1 = 0; y2 = 0;
    /* THE TRACK IS FULL. An optical track has a ceiling - the slit is
       only so wide - and a saloon piano's first instant goes straight
       into it: the blow is squashed flat and the ring behind it comes up
       beside it (tanh, as H.shape does it, against the 0.8 the strings
       were made at). The insert overloads again, live, on whatever is
       sounding together; this is each note's own share. */
    kk = (1 + 8 * P.over) / 0.8;
    for (i = 0, j = 0; i < n; i++, j++) {
      if (j === step) { j = 0; g0 = g1; g1 = rnd(); }
      y = x[i] < 0 ? -x[i] : x[i];
      e = y > e ? y : e * c;
      y1 += hi * (d[i] - y1); y2 += lo * (y1 - y2);
      y = (x[i] * (1 + k * (g0 + (g1 - g0) * j / step)) + s * e * (y1 - y2)) * kk;
      y = Math.exp(2 * y); x[i] = (y - 1) / (y + 1);
    }
    return H.normalize(x, 0.8);
  }

  Instruments.define('buster', {
    name: 'silent-film saloon piano',
    shift: 0, lo: 33, hi: 108, grid: 2, level: 0.0695,
    reverb: null,
    insert: {
      filters: [{ type: 'highpass', f: 330, q: 0.8 }, { type: 'lowpass', f: 3000, q: 0.9 },
                { type: 'peaking', f: 1150, q: 1.3, gain: 6 }, { type: 'peaking', f: 2400, q: 2, gain: 3 }],
      drive: 0.35,
      wow: { rate: 0.7, cents: 9, rate2: 10.5, cents2: 5 }
    },
    bed: { vol: 1.2, hold: 2.0, fade: 1.2, dur: 4, render: function (q, H) {
      var sr = q.sr, n = q.n, fold = Math.round(0.05 * sr), len = n - fold, rnd = H.rand(q.seed + 3),
          x, c = H.buf(n), b, i, k, at, a, rate = Math.round(24 * len / sr) / (len / sr), th;
      /* the surface of the emulsion, in the band the track can carry -
         and it breathes: a worn print is rougher in some feet than others */
      x = H.biquad(H.biquad(H.pink(n, q.seed), sr, 'highpass', 500, 0.7), sr, 'lowpass', 3000, 0.7);
      b = H.biquad(H.noise(n, q.seed + 5), sr, 'lowpass', 3, 0.7);
      H.normalize(b, 0.45);
      for (i = 0; i < n; i++) x[i] *= 0.10 * (1 + b[i]);
      /* dust and scratches: thirty a second, when they like, most of
         them small and a few of them fat */
      for (i = 0; i < Math.round(30 * n / sr); i++) {
        at = Math.floor((rnd() * 0.5 + 0.5) * (n - 3)); a = rnd(); a = a * a * a * (0.5 + 0.5 * Math.abs(rnd()));
        c[at] += a; if (rnd() > 0) c[at + 1] -= a * 0.6;
      }
      c = H.biquad(c, sr, 'bandpass', 1800, 1.2);
      H.mix(x, c, 0.8 / Math.max(H.peak(c), 1e-6), 0);
      /* the splice going through the gate, once a loop */
      th = knock(H, sr, q.seed + 9, 0.05, 110, 0.8, 'lowpass');
      H.mix(x, th, 0.25 / Math.max(H.peak(th), 1e-6), Math.round(2.63 * sr));
      /* the sprockets: a 24-a-second shiver, a whole number of them a loop */
      for (i = 0; i < n; i++) x[i] *= 1 + 0.15 * Math.sin(2 * Math.PI * rate * i / sr);
      for (i = 0; i < fold; i++) { k = i / fold; x[i] = x[i] * k + x[len + i] * (1 - k); }      /* the end folded under the start */
      return x.subarray(0, len);
    } },
    variant: touch,
    sustain: false, tail: 1.75, damp: 0.09,
    render: function (q, H) { return saloonTone(q, H, BUSTER, false); },
    bass: { tail: 1.4, level: 1.1, damp: 0.2, hold: 0.9, lo: 36, hi: 71, render: function (q, H) { return saloonTone(q, H, BUSTER_LH, true); } }
  });

  /* ----------------------------------------------------------- inari
     TUBULAR BELL: one of the long brass tubes that hang in a rack at the
     back of an orchestra and get hit on the cap with a rawhide hammer.

     THE NOTE YOU HEAR IS NOT THERE. A tube free at both ends rings at
     frequencies that go roughly as the squares of the odd numbers - 9,
     25, 49, 81, 121, 169 - which are nowhere near a harmonic series. But
     the fourth, fifth and sixth of them happen to stand almost exactly
     2 : 3 : 4 to each other, and three tones in that ratio are what the
     ear expects to find sitting on top of a note an octave under the
     lowest of them. So it supplies one. That STRIKE NOTE is the pitch a
     chime is tuned and named by, and there is no vibration of the tube
     at that frequency at all. So here: the modes are placed by ratio to
     the note asked for, the 2 : 3 : 4 trio loudest, and NOTHING is put at
     the note itself. (The ratios are a real chime's, whose capped end
     pulls the upper modes a little flat of the plain squares - that is
     what brings the trio so close to true.) The low modes that do not
     fit - the "hum" under the note - are there, quiet and long, and are
     why a chime sounds like a bell and not like an organ.

     EACH MODE IS TWO. No tube is perfectly round, so every mode exists
     twice, a hair apart, and the pair drifts in and out of step: the
     slow shimmer in the ring, a different speed for every mode. The
     hammer's own clank, and a blaze of high modes that is gone in a
     tenth of a second, are the strike. It is never damped: it rings its
     three and a half seconds whatever the tune does. */
  var BELL = {
    ratio: [0.24, 0.64, 1.23, 2.00, 2.98, 4.02, 5.20, 6.48, 7.86, 9.34, 10.9, 12.6],
    amp:   [0.10, 0.26, 0.42, 1.00, 0.85, 0.62, 0.42, 0.30, 0.20, 0.13, 0.08, 0.05],
    tune:  Math.pow(2, -7 / 1200),
    t60:   [4.6, 4.6, 4.2, 3.8, 3.2, 2.5, 1.7, 1.2, 0.8, 0.55, 0.4, 0.3]
  };
  Instruments.define('inari', {
    name: 'tubular bell',
    shift: 0, lo: 55, hi: 96, grid: 2, level: 0.3244,
    reverb: { ir: 'hall', wet: 0.30 },
    sustain: false, tail: 3.5, damp: null,
    render: function (q, H) {
      var sr = q.sr, rnd = H.rand(q.seed), k = Math.pow(2, -(q.midi - 67) / 24), list = [], i, fm, a, T, sp, x, nz;
      for (i = 0; i < BELL.ratio.length; i++) {
        fm = q.f * BELL.ratio[i] * BELL.tune;
        if (fm > 13000) break;
        a = BELL.amp[i] * (1 + 0.05 * rnd()) * Math.exp(-fm / 6000); T = BELL.t60[i] * k;
        sp = 0.00035 * (1 + 0.5 * rnd());                 /* how far from round the tube is, for this mode */
        list.push({ f: fm * (1 - sp), a: a * 0.62, t60: T, ph: 0 });
        list.push({ f: fm * (1 + sp), a: a * 0.38, t60: T * 0.94, ph: 0 });
        /* the blow: the upper modes start twice as loud and lose it at once */
        if (i >= 3) list.push({ f: fm * (1 + 0.5 * sp), a: a * (i > 3 ? 3.0 : 2.0), t60: 0.3, ph: 0 });
      }
      x = H.partials(list, q.n, sr);
      easeIn(x, sr, 0.0012);
      nz = knock(H, sr, q.seed + 7, 0.012, 1200, 1);
      H.mix(x, nz, H.peak(x) * gain(-15) / Math.max(H.peak(nz), 1e-6), 0);
      easeOut(x, sr, 0.8);
      return H.normalize(x, 0.8);
    }
  });

  /* ------------------------------------------------------- hatchling
     XYLOPHONE: a rosewood bar on two cords over a tube, hit with a hard
     mallet. Sounds an octave above the page, as a real one does.

     A plain bar would ring at 1 : 2.76 : 5.4, which is no chord at all,
     so the maker carves an arch out of the underside until the second
     mode comes down onto exactly 3 - a twelfth over the note. That
     hollow, woody fifth-on-top is the xylophone (a marimba is carved
     further, to 4, and sounds rounder). The third mode lands where it
     lands, a little over 6, and is gone in a twentieth of a second.
     Rosewood swallows its own sound: the fundamental lasts half a second
     at the bottom of the instrument and a tenth at the top, the twelfth
     far less. Under each bar hangs a tube closed at the bottom and cut
     to the note; it takes the bar's fundamental and throws it out
     louder and sooner - and, being stopped at one end, it answers the
     twelfth as well, which is why the maker tuned to 3 in the first
     place. Here the tube is a second, slightly sharp, quicker partial
     on the fundamental. The mallet is the rest: a click with no pitch,
     and the knock of wood. "Tok", not "bong". */
  Instruments.define('hatchling', {
    name: 'xylophone',
    shift: 12, lo: 65, hi: 110, grid: 2, level: 0.3682,
    reverb: { ir: 'room', wet: 0.06 },
    sustain: false, tail: 0.9, damp: null,
    render: function (q, H) {
      var sr = q.sr, f = q.f, rnd = H.rand(q.seed), T = clamp(0.6 * Math.pow(2, -(q.midi - 72) / 18), 0.12, 0.8), x, pk, nz,
          list = [
            { f: f, a: 1, t60: T, ph: 0.2 * rnd() },
            { f: f * cent(5), a: 0.35, t60: T * 0.45, ph: 0.2 * rnd() },          /* the tube */
            { f: f * 3.0, a: 0.45, t60: 0.12, ph: 0.3 * rnd() },
            { f: f * 3.0 * cent(-6), a: 0.12, t60: 0.2, ph: 0.3 * rnd() },         /* the tube answering the twelfth */
            { f: f * 6.27, a: 0.20, t60: 0.05, ph: 0.3 * rnd() },
            { f: f * 10.8, a: 0.06, t60: 0.03, ph: 0.3 * rnd() }
          ];
      x = H.partials(list, q.n, sr);
      easeIn(x, sr, 0.0004);
      pk = H.peak(x);
      nz = knock(H, sr, q.seed + 1, 0.004, 3000, 0.7, 'highpass');
      H.mix(x, nz, pk * gain(-10) / Math.max(H.peak(nz), 1e-6), 0);
      nz = knock(H, sr, q.seed + 2, 0.008, 900, 2);
      H.mix(x, nz, pk * gain(-14) / Math.max(H.peak(nz), 1e-6), 0);
      easeOut(x, sr, 0.1);
      return H.normalize(x, 0.8);
    }
  });

}());
