/* ------------------------------------------------------------------
   Land of Doodads - THE KEYBOARD'S INSTRUMENTS: THE STAGE

   saddam (a percussion organ), crow (a dramatic chapel organ), hotwing
   (a pyrophone, with flames), cobb (a film studio's fanfare), alpha (a
   beat box: sampler stabs, a whining synth lead, a drum machine).

   One Instruments.define(id, recipe) per doodad. The machine they are
   played on, the contract a recipe keeps and the helper library H are in
   js/instruments.js (the comment over `define`).

   THREE OF THESE ARE ORGANS, and the whole job of this file is that
   nobody could mix them up with the room and the swirl switched off:
     - Saddam's makes its tone by ADDING SINES. Nothing in it has a
       harmonic of its own, the note is on the instant the key is down
       (with a spit from the contacts) and a bell-like ping rides the
       front of it and is gone.
     - Crow's is PIPES: every rank a full harmonic series of its own, a
       little out of tune with the rank beside it, and each pipe coughs
       before it speaks - the big ones last. Air hisses under all of it.
     - Hot Wing's is a FLAME in a glass tube. It arrives flat on a whoomp,
       it hoots (odd harmonics), and it never once holds still.
   The other two are a brass section with its drums, and a bedroom
   studio: none of that could be mistaken for anything.

   Everything private to this file lives inside the function below; the
   only thing it does to the world is call Instruments.define five times.
------------------------------------------------------------------ */
'use strict';

(function () {

  var H = Instruments.H, PI2 = Math.PI * 2, TN = 2048;

  /* ============================================== PRIVATE HELPERS
     Things H does not have, or has at a price these recipes could not
     pay (eight organ ranks through H.osc and H.env one at a time is
     twice the budget; one loop that does a rank and its speech together
     is not). All of them pure, all of them seeded.                    */

  function dB(v) { return Math.pow(10, v / 20); }
  function unit01(r) { return r() * 0.5 + 0.5; }

  /* a table scaled so its RMS is 1: two tables that are cross-faded then
     change the COLOUR of a note and not its loudness */
  function unit(t) {
    var s = 0, i;
    for (i = 0; i < TN; i++) s += t[i] * t[i];
    s = Math.sqrt(s / TN) || 1;
    for (i = 0; i <= TN; i++) t[i] /= s;
    return t;
  }
  /* loudness by RMS, not by peak: ranks that beat against each other
     peak wherever their phases happen to meet, and a note scaled by
     that would be louder or softer than its neighbour for no reason */
  function settle(x, sr, rms, from, to, ceil) {
    var a = Math.min(x.length, Math.round(from * sr)), b = Math.min(x.length, Math.round(to * sr)), s = 0, i, g, p;
    for (i = a; i < b; i++) s += x[i] * x[i];
    s = Math.sqrt(s / Math.max(1, b - a));
    if (!(s > 0)) return x;
    g = rms / s; p = H.peak(x) * g;
    if (p > (ceil || 0.95)) g *= (ceil || 0.95) / p;
    return H.scale(x, g);
  }
  /* something that will not hold still: dice thrown `rate` times a
     second with straight lines between them. -1..1 */
  function wander(n, sr, rate, seed) {
    var y = new Float32Array(n), r = H.rand(seed), step = Math.max(1, Math.round(sr / rate)), a = r(), b = r(), i = 0, k, d;
    while (i < n) {
      d = (b - a) / step;
      for (k = 0; k < step && i < n; k++, i++) y[i] = a + d * k;
      a = b; b = r();
    }
    return y;
  }
  /* a source's spectrum with a ceiling on it: H.spectrum, then every
     partial above `fc` rolled off at 6 * pw dB an octave. Lips and
     reeds are bright up to a point and then they are not. */
  function capped(f, sr, tilt, fc, pw, formants, nMax) {
    var a = H.spectrum(f, sr, tilt, formants, nMax || 64), i;
    for (i = 0; i < a.length; i++) a[i] /= Math.sqrt(1 + Math.pow((i + 1) * f / fc, 2 * pw));
    return a;
  }

  /* ONE TONEWHEEL through one key contact. A wheel never stops turning,
     so the sine is already going, at whatever phase it happens to be,
     when the contact closes at sample `on` - and a contact is a bit of
     wire landing on a bar: it touches, bounces off (g0..g1), and lands.
     Those two cliffs in the wave are the key click; nobody adds it. */
  function wheel(out, sr, f, a, ph, on, g0, g1) {
    var w = PI2 * f / sr, c = 2 * Math.cos(w), y0 = Math.sin(ph) * a, y1 = Math.sin(ph - w) * a, y, i, n = out.length;
    for (i = on; i < n; i++) {
      if (i < g0 || i >= g1) out[i] += y0;
      y = c * y0 - y1; y1 = y0; y0 = y;
    }
  }

  /* ONE ORGAN PIPE, speaking. Silent until `at`; then its tone builds as
     1 - e^(-t / rise) (a big pipe has a lot of air to get moving), and
     while it builds it is `sharp` cents over its note, which is what an
     under-blown pipe coming up to pressure does. */
  function pipe(out, sr, table, f, amp, rise, at, sharp, phase) {
    var n = out.length, s = Math.round(at * sr), inc = f * TN / sr, ph = (phase % 1) * TN, k = Math.exp(-1 / (Math.max(0.001, rise) * sr)),
        e = 1, sh = Math.pow(2, sharp / 1200) - 1, i, j;
    for (i = s; i < n; i++) {
      j = ph | 0;
      out[i] += amp * (1 - e) * (table[j] + (table[j + 1] - table[j]) * (ph - j));
      ph += inc * (1 + sh * e);
      if (ph >= TN) ph -= TN;
      e *= k;
    }
  }
  /* THE CHIFF: what the pipe says before it says its note. For a few
     hundredths of a second the sheet of air at its mouth has not found
     the pipe's own pitch and flips at the octave above it instead, with
     the breath of the wind through it. Then the fundamental takes over. */
  function chiff(out, sr, f, amp, at, len, seed) {
    var n = Math.round(len * sr), s = Math.round(at * sr), x, i, u, e, w = PI2 * 2.02 * f / sr, tone = 2.02 * f < 0.4 * sr ? 0.5 : 0;
    if (s + n > out.length) n = out.length - s;
    if (n < 8) return;
    x = H.biquad(H.noise(n, seed), sr, 'bandpass', Math.min(2.5 * f, 0.4 * sr), 3);
    H.normalize(x, 0.5);
    for (i = 0; i < n; i++) {
      u = i / n; e = Math.sin(Math.PI * Math.pow(u, 0.55)); e *= e;          /* up fast, away slowly */
      out[s + i] += amp * e * (x[i] + tone * Math.sin(w * i));
    }
  }

  /* WIND: the air that did not turn into note. White noise between two
     one-pole filters (a broad band round `lo`..`hi`), added in place. */
  function wind(out, sr, lo, hi, amp, seed) {
    var r = H.rand(seed), a = 1 - Math.exp(-PI2 * hi / sr), b = 1 - Math.exp(-PI2 * lo / sr), y1 = 0, y2 = 0, i, n = out.length;
    for (i = 0; i < n; i++) { y1 += a * (r() - y1); y2 += b * (y1 - y2); out[i] += amp * (y1 - y2); }
  }

  /* A BRASS SECTION. Each player is his own oscillator: a few cents off
     the others, a few milliseconds late, his own vibrato that only blooms
     when the note is held, his own unsteady lip. And each one's tone is
     two tables cross-faded by how hard he is blowing, because that is
     what a brass instrument IS: at a whisper the lips move like a sine
     and the horn is round; blown hard they slam shut every cycle and the
     top of the spectrum arrives - the blare. So brightness follows
     loudness, a little behind it, through the tongued attack and through
     the swell.
       o.tau    how fast the note speaks (seconds; the attack is ~3 tau)
       o.swell  the fanfare's shape: hit, ease to 0.75, lean back in
       o.accent how much harder than that the hit itself is (sforzando)
     They all start their cycle together: a section that breathes
     together lands together, and it is only afterwards, each a few cents
     his own way, that they drift into the slow shimmer of several
     players on one note.
     Pitch, loudness and colour are worked out every 32 samples and
     ramped between, which is fifteen hundred times a second: faster
     than any lip.                                                     */
  function section(out, sr, f, dark, bright, players, o) {
    var n = out.length, B = 32, K = Math.LN2 / 1200, r = H.rand(o.seed), p, P, i, j, e, s0, ph, inc0, inc, t, a, sw, g, g1, dg, m, m1, dm, c, jit, k, a0, b0;
    for (p = 0; p < players.length; p++) {
      P = players[p];
      s0 = Math.round(P.late * sr); ph = 0; inc0 = f * TN / sr; g = 0; m = 0; jit = 0;
      for (i = s0; i < n; i += B) {
        t = (i - s0 + B) / sr;
        a = 1 - Math.exp(-t / o.tau);
        sw = !o.swell ? 1 : t < 0.15 ? 1 - 0.25 * t / 0.15 : t < 0.6 ? 0.75 + 0.25 * (t - 0.15) / 0.45 : 1;
        g1 = P.a * a * sw * (1 + o.accent * Math.exp(-t / 0.05));
        m1 = Math.pow(a, 1.6) * (0.55 + 0.45 * (sw - 0.75) / 0.25) * (P.bright || 1);
        if (m1 > 1) m1 = 1;
        jit = 0.9 * jit + 0.6 * r();                                           /* the lip: a couple of cents of wander */
        c = P.cents + jit + o.blip * Math.exp(-t / 0.011);
        if (t > 0.3) c += P.vib * Math.min(1, (t - 0.3) / 0.3) * Math.sin(PI2 * P.rate * t + P.ph);
        inc = inc0 * Math.exp(c * K);
        e = Math.min(n, i + B); dg = (g1 - g) / B; dm = (m1 - m) / B;
        for (j = i; j < e; j++) {
          k = ph | 0; t = ph - k;
          a0 = dark[k] + (dark[k + 1] - dark[k]) * t;
          b0 = bright[k] + (bright[k + 1] - bright[k]) * t;
          out[j] += (a0 + (b0 - a0) * m) * g;
          g += dg; m += dm; ph += inc;
          if (ph >= TN) ph -= TN;
        }
      }
    }
    return out;
  }

  /* a drum's worth of sine whose pitch FALLS: f1 at the stroke, sinking
     to f0 with time constant `drop`, dying in `t60`. Added at sample
     `at`. The pitch falls because a head struck hard is stretched tight
     and slackens as it settles. */
  function thud(out, sr, at, f0, f1, drop, t60, amp, len) {
    var n = Math.min(out.length - at, Math.round(len * sr)), ph = 0, i, kd = Math.exp(-1 / (drop * sr)), d = 1, ka = Math.exp(-6.907755 / (t60 * sr)), a = amp;
    for (i = 0; i < n; i++) {
      out[at + i] += a * Math.sin(ph);
      ph += PI2 * (f0 + (f1 - f0) * d) / sr;
      d *= kd; a *= ka;
    }
    return out;
  }
  /* the last 50 ms folded under the first 50, and the loop cut there:
     a bed has no seam */
  function seamless(x, sr) {
    var n = Math.round(0.05 * sr), L = x.length, i, k;
    for (i = 0; i < n; i++) { k = i / n; x[i] = x[i] * k + x[L - n + i] * (1 - k); }
    return x.subarray(0, L - n);
  }

  /* ======================================================== SADDAM
     A PERCUSSION ORGAN: the electric organ with ninety-one toothed steel
     wheels turning past ninety-one magnets, and a row of drawbars that
     say how much of each wheel a key lets through.

     WHAT IT IS MADE OF, AND SO WHAT IS HERE
     - SINES AND NOTHING ELSE. A wheel makes one pure tone. The "stops"
       are other WHEELS: the 16' is the wheel an octave under the key,
       the 5 1/3' the wheel a fifth over it, 4' the octave, and so on.
       And because they are wheels of the same tempered scale, the fifth
       is a TEMPERED fifth - two cents flat of the harmonic it is standing
       in for. A pipe organ's twelfth is pure. That beating-that-is-not-
       quite-a-harmonic is half of what this instrument sounds like.
       The registration is the jazz one: 16' 5 1/3' 8' pulled right out,
       a little 4', a breath of 2'.
     - FOLDBACK. There is no wheel above the ninety-first (5.9 kHz) and
       the bottom twelve belong to the pedals, so a drawbar that asks for
       one off either end is given the same note an octave nearer.
     - LEAKAGE. Each wheel shares its compartment with the wheel four
       octaves away, and its magnet hears a little of that one as well:
       forty decibels down there is a whistle over every low note and a
       murmur under every high one.
     - THE CLICK. Nine contacts under a key do not close together and do
       not close cleanly, and each catches its wheel wherever in its turn
       the wheel happens to be. The wave simply starts, half way up, and
       bounces once. See `wheel` above: the click is not a noise that is
       added, it is what switching a sine on does.
     - THE PERCUSSION. With the tab down, the wheel a twelfth above the
       key is not held: it is fed to a little amplifier whose gain is
       let fall from the moment the key goes down. A ping, at the third
       harmonic, on the front of the note, gone in a third of a second.
       (On the real thing it only fires again once every key is up. The
       engine here detaches every note - legato 0.85 - so each one gets
       its ping, which is how a player with the tab down plays anyway.)
     - THE ROTATING SPEAKER. The cabinet has a horn spinning in it, about
       seven turns a second on "fast": the sound comes toward you and
       goes away (Doppler: the pitch rocks) and points at you and away
       (the level rocks, a quarter-turn later). That is the engine's wow
       and tremolo, live, so the swirl carries on ACROSS notes as the
       real one does; the valve amplifier in the cabinet is the drive,
       which makes the pure sines growl against each other, and the horn
       has no top above 5 kHz.                                          */
  var BARS = [ { st: -12, a: 0.80 }, { st: 7, a: 0.62 }, { st: 0, a: 1.00 }, { st: 12, a: 0.35 }, { st: 24, a: 0.10 } ];
  function wheelHz(m) { while (m > 114) m -= 12; while (m < 36) m += 12; return H.hz(m); }

  var SADDAM_LEVEL = 0.1202;
  Instruments.define('saddam', {
    name: 'percussion organ',
    shift: 0, lo: 36, hi: 96, grid: 1, level: SADDAM_LEVEL,
    reverb: { ir: 'room', wet: 0.10 },
    insert: { filters: [{ type: 'lowpass', f: 5000, q: 0.7 }], drive: 0.15, wow: { rate: 6.7, cents: 14 }, trem: { rate: 6.7, depth: 0.3 } },
    sustain: true, tail: 2.6, attack: 0.002, release: 0.012, legato: 0.85,
    /* key up: the contacts part, as raggedly as they met */
    off: { level: 0.07, tail: 0.03, render: function (q, H) {
      return H.normalize(H.decay(H.biquad(H.noise(q.n, q.seed), q.sr, 'highpass', 1500, 0.7), q.sr, 0.008, 0), 0.8);
    } },
    render: function (q, H) {
      var n = q.n, sr = q.sr, x = H.buf(n), r = H.rand(q.seed), i, b, m, on, g0, g1, lk, p0, ping;
      for (i = 0; i < BARS.length; i++) {
        b = BARS[i]; m = q.midi + b.st;
        /* contacts land between 2.5 and 5.5 ms in (the engine's own
           two-millisecond fade is over by then, so the click is heard) */
        on = Math.round((0.0025 + 0.0030 * unit01(r)) * sr);
        g0 = on + Math.round((0.00025 + 0.00035 * unit01(r)) * sr);
        g1 = g0 + Math.round((0.00015 + 0.00025 * unit01(r)) * sr);
        wheel(x, sr, wheelHz(m), b.a, r() * Math.PI, on, g0, g1);
        while (m > 114) m -= 12;
        while (m < 36) m += 12;
        lk = m + 48 <= 114 ? m + 48 : m - 48;                     /* its neighbour on the shaft */
        if (lk >= 24) wheel(x, sr, H.hz(lk), b.a * 0.011, r() * Math.PI, on, on, on);
      }
      /* the ping: the 2 2/3' wheel (a tempered twelfth), let fall */
      p0 = Math.round((0.0025 + 0.0015 * unit01(r)) * sr);
      ping = H.partials([{ f: wheelHz(q.midi + 19), a: 1.25, t60: 0.42, ph: 0.6 + 0.8 * unit01(r) }], n - p0, sr);
      H.mix(x, ping, 1, p0);
      return H.scale(x, 0.8 / 4.1);                               /* every wheel at its crest at once is 4.1 */
    }
  });

  /* ========================================================== CROW
     A DRAMATIC CHAPEL ORGAN: full organ in a stone building.

     - RANKS. Pulling a stop adds a whole row of PIPES, one to a key,
       and each pipe is an instrument with a harmonic series of its own.
       Here: principals at 16', 8', 4', 2 2/3' (a PURE twelfth: a pipe is
       cut to the harmonic, not borrowed from a scale), 2', a two-rank
       mixture above that, and a trumpet reed. No two ranks are quite in
       tune - a few cents each way - so the whole thing shimmers slowly
       without anything that could be called vibrato. There is none.
     - THE MIXTURE BREAKS BACK. Nobody can make a pipe much shorter than
       a finger, so as the tune climbs the high ranks drop an octave.
     - SPEECH. A pipe does not start; it SPEAKS. First the wind, then the
       chiff (see above), then the note building - 30 ms for a pipe the
       size of a pencil, well over a tenth of a second for the 16'.
       So every note of full organ has a grain on its front: the top
       arrives first and the bottom rolls in under it.
     - THE REED is the opposite: a brass tongue beating in a boot. It is
       there first, with no cough, it buzzes (a shallow tilt, a ceiling near 4 kHz),
       and it drifts flat of the flues because that is what reeds do.
     - WIND. The air that does not turn into note comes out as hiss; it
       begins the moment the pallet opens, before any pipe has spoken.
     - STONE. Three seconds of dark reverberation, and a lot of it. The
       pipes stop at once (release 80 ms); the building does not.
     THE PEDAL plays the falling bars: a 16' open flue, the 8' over it
     and a 16' reed growling underneath, slow to speak, held, let go
     gently into the room.                                             */
  var STOPS = [                    /* k: the multiple of the key's pitch; c: cents out; rise: seconds of build; tilt */
    { k: 0.5, a: 0.62, c: -3, rise: 0.050, tilt: 1.65 },
    { k: 1, a: 1.00, c: 0, rise: 0.028, tilt: 1.40 },
    { k: 2, a: 0.70, c: 2, rise: 0.018, tilt: 1.35 },
    { k: 3, a: 0.34, c: 4, rise: 0.015, tilt: 1.30 },
    { k: 4, a: 0.48, c: -2, rise: 0.013, tilt: 1.30 },
    { k: 6, a: 0.24, c: 3, rise: 0.011, tilt: 1.20 },
    { k: 8, a: 0.20, c: -4, rise: 0.011, tilt: 1.20 }
  ];
  function reedTable(f, sr) {
    return unit(H.table(capped(f, sr, 0.6, 3800, 2, [{ f: 1200, q: 2, db: 6 }], 48), f, sr));
  }
  Instruments.define('crow', {
    name: 'dramatic chapel organ',
    shift: 0, lo: 36, hi: 98, grid: 1, level: 0.1364,
    reverb: { ir: 'chapel', wet: 0.45 },
    sustain: true, tail: 2.6, attack: 0.004, release: 0.08, legato: 0.97,
    render: function (q, H) {
      var n = q.n, sr = q.sr, x = H.buf(n), i, S, k, fr, t, w0 = 0.006;
      for (i = 0; i < STOPS.length; i++) {
        S = STOPS[i]; k = S.k;
        while (k * q.f > 4200) k /= 2;                             /* the break */
        fr = k * q.f * Math.pow(2, S.c / 1200);
        t = unit(H.table(H.spectrum(fr, sr, S.tilt, null, 20), fr, sr));
        pipe(x, sr, t, fr, S.a, S.rise, w0, 15, 0);
        chiff(x, sr, fr, S.a * 0.25, w0, 0.030 + S.rise * 1.6, q.seed + 11 * i);
      }
      /* the trumpet: no chiff, quick to speak, five cents flat */
      fr = q.f * Math.pow(2, -5 / 1200);
      pipe(x, sr, reedTable(fr, sr), fr, 0.5, 0.014, w0, 0, 0);
      /* wind */
      wind(x, sr, 900, 5000, 0.05, q.seed + 5);
      return settle(x, sr, 0.2, 0.3, 1.5);
    },
    bass: {
      sustain: true, tail: 1.6, attack: 0.06, release: 0.25, hold: 0.9, level: 0.94, lo: 36, hi: 55,
      render: function (q, H) {
        var n = q.n, sr = q.sr, x = H.buf(n), f = q.f, r = H.rand(q.seed), t;
        t = unit(H.table(H.spectrum(f / 2, sr, 1.5, null, 24), f / 2, sr));
        pipe(x, sr, t, f / 2, 1.0, 0.035, 0.004, 12, unit01(r));
        chiff(x, sr, f / 2, 0.30, 0.004, 0.09, q.seed + 3);
        t = unit(H.table(H.spectrum(f * 1.0015, sr, 1.4, null, 20), f * 1.0015, sr));
        pipe(x, sr, t, f * 1.0015, 0.7, 0.020, 0.006, 12, unit01(r));
        chiff(x, sr, f, 0.22, 0.004, 0.06, q.seed + 4);
        t = unit(H.table(capped(f / 2 * 0.997, sr, 0.7, 2200, 2, [{ f: 600, q: 2, db: 6 }], 64), f / 2 * 0.997, sr));
        pipe(x, sr, t, f / 2 * 0.997, 0.42, 0.012, 0.004, 0, unit01(r));
        wind(x, sr, 400, 2500, 0.05, q.seed + 5);
        return settle(x, sr, 0.2, 0.3, 1.2);
      }
    }
  });

  /* ======================================================= HOT WING
     A PYROPHONE: a fire organ. A gas flame burning part-way up a glass
     tube makes the column of air in the tube sing - heat is given to the
     air in step with its own pressure, so any tremor at the tube's pitch
     is fed until it is a roar. Nothing is blown and nothing is struck.

     - IT HOOTS. A hollow sound with the odd harmonics over the even
       ones, and nearly a pure tone while it is quiet: the harmonics only
       come as the oscillation grows and the flame starts being slapped
       flat every cycle. So there are two tables, soft and loud, and the
       mix follows the loudness.
     - IT ARRIVES. The valve opens, the gas catches (a WHOOMP: a thump
       that sinks, and a puff), and the tone grows out of nothing over a
       few hundredths of a second - an S-curve, slow then fast then
       settling, which is how anything that feeds itself begins.
     - IT ARRIVES FLAT. Pitch in a tube is the speed of sound in what
       fills it, and the flame has not heated the column yet: forty-five
       cents under, home inside a tenth of a second, and then creeping a
       few cents sharp for as long as it burns.
     - IT NEVER HOLDS STILL. The flame is turbulent. The level flickers
       (dice at 18 a second), the tone is hoarse (faster dice at 70: every
       harmonic gets a skirt of noise, which is what "breathy" is), there
       is the putter of the combustion itself at about 31 a second, and
       the pitch wanders with the flame once it is alight.
     - AND IT BURNS. Under the hoot is the flame's own roar, a band of
       low noise flickering with the tone, and the hiss of the jet.
     Under all the notes together, the BED: the row of burners left on
     between them.                                                     */
  var HOTWING_LEVEL = 0.1548, HOTWING_BED = 0.37;
  Instruments.define('hotwing', {
    name: 'pyrophone, with flames',
    shift: -12, lo: 36, hi: 86, grid: 1, level: HOTWING_LEVEL,
    reverb: { ir: 'hall', wet: 0.18 },
    bed: { vol: HOTWING_BED, hold: 2.0, fade: 1.2, dur: 4, render: function (q, H) {
      var n = q.n, sr = q.sr, wn = H.noise(n, q.seed), x = H.biquad(H.brown(n, q.seed + 1), sr, 'lowpass', 500, 0.7),
          fl = wander(n, sr, 4, q.seed + 2), fl2 = wander(n, sr, 23, q.seed + 3), lp = 0, i, g;
      for (i = 0; i < n; i++) {
        g = 1 + 0.4 * fl[i] + 0.15 * fl2[i];
        lp += 0.48 * (wn[i] - lp);
        x[i] = (x[i] * 2.2 + (wn[i] - lp) * 0.035) * g;
      }
      return seamless(H.normalize(x, 0.7), sr);
    } },
    sustain: true, tail: 2.6, attack: 0.004, release: 0.20, legato: 0.95,
    render: function (q, H) {
      var n = q.n, sr = q.sr, f = q.f, i, t, a, on, x, s, g,
          slow = wander(n, sr, 1.7, q.seed + 1), flick = wander(n, sr, 18, q.seed + 2), rough = wander(n, sr, 70, q.seed + 3),
          cents = H.buf(n), mix = H.buf(n), amp = H.buf(n), wn = H.noise(n, q.seed + 4), roar,
          soft = unit(H.table([1, 0.02, 0.09, 0, 0.02], f, sr)),
          loud = unit(H.table([1, 0.06, 0.40, 0.03, 0.15, 0.012, 0.06, 0, 0.028, 0, 0.012], f, sr)),
          eA = 1, kA = Math.exp(-1 / (0.035 * sr)), eW = 1, kW = Math.exp(-1 / (1.0 * sr)), ps = 0, pc = 1, w = PI2 * 31 / sr, cw = Math.cos(w), sw = Math.sin(w),
          nOn = Math.round(0.14 * sr), wob, lp = 0, wh, e;
      for (i = 0; i < n; i++) {
        on = i < nOn ? 1 / (1 + Math.exp(-(i / sr - 0.030) / 0.007)) : 1;
        wob = i < 0.6 * sr ? i / (0.6 * sr) : 1;
        cents[i] = -45 * eA + 4 * (1 - eW) + wob * (6 * slow[i] + 2 * flick[i]);
        a = on * (1 + 0.24 * flick[i] + 0.14 * rough[i]) * (1 + 0.08 * ps);
        amp[i] = a; mix[i] = a >= 1 ? 1 : a * a;
        eA *= kA; eW *= kW;
        t = pc * cw - ps * sw; ps = ps * cw + pc * sw; pc = t;
      }
      x = H.osc(soft, f, n, sr, { cents: cents, mixTable: loud, mix: mix });
      /* the flame: a band of roar (250-900 Hz) that flickers with the
         tone, and the hiss of the jet over it */
      roar = H.biquad(wn, sr, 'bandpass', 480, 0.6);
      s = 0;
      for (i = 0; i < 9600; i++) s += roar[i] * roar[i];
      g = 0.36 / (Math.sqrt(s / 9600) || 1);
      for (i = 0; i < n; i++) {
        lp += 0.45 * (wn[i] - lp);
        on = i < nOn ? amp[i] / (1 + 0.24 * flick[i] + 0.14 * rough[i]) : 1;
        x[i] = x[i] * amp[i] + on * (roar[i] * g * (1 + 0.5 * flick[i]) + (wn[i] - lp) * 0.07);
      }
      /* the whoomp: the gas catching */
      wh = H.buf(Math.round(0.11 * sr));
      thud(wh, sr, 0, 62, 165, 0.022, 0.16, 0.55, 0.11);
      roar = H.biquad(H.noise(wh.length, q.seed + 9), sr, 'lowpass', 220, 0.7);
      for (i = 0; i < wh.length; i++) { e = Math.sin(Math.PI * Math.pow(i / wh.length, 0.5)); x[i] += (wh[i] + roar[i] * 1.6) * e; }
      return settle(x, sr, 0.25, 0.3, 1.5);
    }
  });

  /* ========================================================== COBB
     A FILM STUDIO'S FANFARE: the one that plays over the searchlights
     before the picture starts. Trumpets on top, horns and trombones an
     octave under them, a snare drum rolling, timpani.

     - THE BRASS is `section` above: five players, none of them quite
       together or quite in tune, brightness following loudness. A
       fanfare note is TONGUED - the air is held behind the tongue and
       let go, so it starts with a spit of noise and a blip of pitch -
       hits, eases, and leans back in. The trumpets' ring is the two
       resonances near 1.2 and 2.5 kHz; the low brass has one, near 500,
       and takes three times as long to speak.
     - THE TIMPANI play the falling bars. A kettledrum is the one drum
       with a note, because the air in the kettle drags its modes into
       line: 1 : 1.5 : 2 : 2.44 : 2.89, near enough a harmonic series
       that the ear hears a pitch an octave under the first. The stroke
       stretches the head, so the note starts a quarter-tone sharp and
       settles; the felt goes "thup" (a low thump that is not part of the
       note, and gone at once).
     - THE SNARE keeps the beat: a strong stroke on the strong beats, and
       between them the quiet double-stroke that a roll is made of. A
       stroke is two sounds: the heads (two short low tones) and the
       wires under the bottom head rattling against it (bright noise
       that lasts longer than the drum does).
     All of it stands in the same hall.                                */
  function brassTables(f, sr, low) {
    return low ?
      { dark: unit(H.table(capped(f, sr, 1.9, 600, 2, null, 40), f, sr)),
        bright: unit(H.table(capped(f, sr, 0.9, 1500, 2, [{ f: 500, q: 2, db: 5 }], 60), f, sr)) } :
      { dark: unit(H.table(capped(f, sr, 1.6, 1100, 2, null, 40), f, sr)),
        bright: unit(H.table(capped(f, sr, 0.5, 2400, 2.2, [{ f: 1200, q: 2, db: 6 }, { f: 2500, q: 2.5, db: 5 }], 60), f, sr)) };
  }
  function spit(x, sr, len, fc, amp, seed) {              /* the tongue letting go */
    var n = Math.round(len * sr), b = H.normalize(H.biquad(H.noise(n, seed), sr, 'bandpass', fc, 1.2), 1), i;
    for (i = 0; i < n; i++) x[i] += b[i] * amp * Math.sin(Math.PI * i / n);
  }
  function snare(x, sr, at, amp, seed) {
    var s = Math.round(at * sr), n = Math.min(x.length - s, Math.round(0.22 * sr)), w = H.biquad(H.noise(n, seed), sr, 'highpass', 2200, 0.7), i, e, d = Math.exp(-6.907755 / (0.15 * sr)), k = Math.round(0.001 * sr);
    w = H.biquad(w, sr, 'peaking', 4800, 0.8, 5);
    thud(x, sr, s, 182, 215, 0.012, 0.085, amp * 0.55, 0.15);
    thud(x, sr, s, 331, 350, 0.010, 0.055, amp * 0.30, 0.10);
    e = 1;
    for (i = 0; i < n; i++) { x[s + i] += w[i] * amp * 0.50 * e * (i < k ? i / k : 1); e *= d; }
  }
  Instruments.define('cobb', {
    name: 'theatrical fanfare',
    shift: 0, lo: 52, hi: 96, grid: 1, level: 0.1618,
    reverb: { ir: 'hall', wet: 0.30 },
    layers: [
      { /* trumpets, three of them */
        sustain: true, tail: 2.0, attack: 0.003, release: 0.07, legato: 0.88, level: 1,
        render: function (q, H) {
          var x = H.buf(q.n), T = brassTables(q.f, q.sr, false);
          section(x, q.sr, q.f, T.dark, T.bright, [
            { cents: 0, late: 0.000, a: 1.00, rate: 5.7, vib: 8, ph: 0.0 },
            { cents: -6, late: 0.005, a: 0.85, rate: 5.3, vib: 6, ph: 2.1 },
            { cents: 7, late: 0.009, a: 0.80, rate: 6.1, vib: 7, ph: 4.0 }
          ], { tau: 0.006, swell: true, accent: 0.45, blip: 22, seed: q.seed });
          spit(x, q.sr, 0.014, 2000, 0.45, q.seed + 7);
          return settle(x, q.sr, 0.22, 0.3, 1.5);
        } },
      { /* horns and trombones, the octave under */
        sustain: true, tail: 2.0, attack: 0.006, release: 0.09, legato: 0.90, level: 0.63, shift: -12, lo: 40, hi: 84,
        render: function (q, H) {
          var x = H.buf(q.n), T = brassTables(q.f, q.sr, true);
          section(x, q.sr, q.f, T.dark, T.bright, [
            { cents: -4, late: 0.004, a: 1.00, rate: 5.1, vib: 4, ph: 1.0 },
            { cents: 5, late: 0.012, a: 0.90, rate: 5.5, vib: 5, ph: 3.3, bright: 1.2 }
          ], { tau: 0.011, swell: true, accent: 0.35, blip: 14, seed: q.seed });
          spit(x, q.sr, 0.020, 900, 0.30, q.seed + 7);
          return settle(x, q.sr, 0.22, 0.3, 1.5);
        } }
    ],
    bass: {
      sustain: false, tail: 2.0, level: 1.95, lo: 36, hi: 55,
      render: function (q, H) {
        var n = q.n, sr = q.sr, f = q.f, x = H.buf(n), R = [1, 1.5, 1.99, 2.44, 2.89], A = [1, 0.85, 0.7, 0.4, 0.25], T = [1.8, 1.2, 0.8, 0.6, 0.4],
            S = Math.round(0.14 * sr), k, i, ph, a, ka, d, kd = Math.exp(-1 / (0.028 * sr)), fk, list = [], m;
        for (k = 0; k < R.length; k++) {
          fk = f * R[k]; ph = 0; a = A[k]; ka = Math.exp(-6.907755 / (T[k] * sr)); d = 1;
          /* the stretched head settling: 25 cents sharp at the stroke */
          for (i = 0; i < S; i++) { x[i] += a * Math.sin(ph); ph += PI2 * fk * (1 + 0.01455 * d) / sr; d *= kd; a *= ka; }
          list.push({ f: fk * (1 + 0.01455 * d), a: a, t60: T[k], ph: ph });
        }
        H.mix(x, H.partials(list, n - S, sr), 1, S);
        /* the felt: a thump under the note, and the slap of it on the head */
        thud(x, sr, 0, f * 0.6, f * 0.75, 0.02, 0.11, 0.7, 0.2);
        m = H.decay(H.biquad(H.noise(Math.round(0.06 * sr), q.seed), sr, 'lowpass', 220, 0.7), sr, 0.05, 0);
        H.mix(x, m, 1.6, 0);
        m = H.decay(H.biquad(H.noise(Math.round(0.03 * sr), q.seed + 1), sr, 'bandpass', 1100, 0.8), sr, 0.02, 0);
        H.mix(x, m, 0.25, 0);
        return H.normalize(x, 0.85);
      }
    },
    beat: {
      tail: 0.3, level: 1,
      render: function (q, H) {
        var x = H.buf(q.n);
        if (q.str >= 3) snare(x, q.sr, 0, 1.0, q.seed);
        else if (q.str === 2) snare(x, q.sr, 0, 0.7, q.seed);
        else { snare(x, q.sr, 0, 0.27, q.seed); snare(x, q.sr, 0.030, 0.22, q.seed + 1); }
        return H.scale(x, 0.75);
      }
    }
  });

  /* ========================================================= ALPHA
     THE BEAT BOX: a bedroom studio at the end of the eighties. A drum
     machine, a sampler with almost no memory, a synthesizer, and a
     turntable, all going into a four-track.

     - THE LEAD is the whine that floats over the top of a west-coast
       record: one sawtooth through a low-pass turned up until it
       whistles at its corner (2.2 kHz, drawn into the table so it stays
       put whatever the note), an octave above the page, sliding from
       each note to the next (`porta`) and wobbling once it is held.
     - THE STAB lands with it on the downbeats: a chord of brass lifted
       off somebody else's record. Thirteen sawtooths over three octaves
       with the hit of the original band on the front, sagging in pitch
       the way a record does when the sample was grabbed off a turntable
       winding down - and then put through what a sampler of the day did
       to everything: eleven thousand samples a second, eight bits. The
       grit and the ring above 5 kHz are the machine, and they are the
       point.
     - THE SCRATCH (the sparkles). A record with somebody singing "ahh"
       on it, under a hand. A scratch is nothing but SPEED: the hand
       pushes the record forward (the pitch swoops up from nothing and
       back), drags it back (the same swoop, played backwards), and lets
       go, and the record runs on at its own speed for a moment - in the
       key of the note, so it is still part of the tune. A pickup makes
       voltage out of the groove's VELOCITY, so the slower the record
       the quieter as well as the lower, down to silence at the turn;
       and the surface noise is scratched along with the voice, which is
       the "shh" in every scratch.
     - THE BOOM plays the bars: the drum machine's bass drum with its
       decay turned all the way up, tuned to the bar. A sine that starts
       an octave high and drops in a few hundredths of a second (that is
       the knock), then hums for a second; overdriven, so that there is
       something of it left on a telephone's speaker.
     - THE BEAT is boom-bap: a kick on the strong beat with a hat over
       it, a snare with a handclap stacked on it for the backbeat, and
       hats in between that sit a hair late, which is where the swagger
       is. The snare has been through the sampler too. The hat is how
       the machines did it: six square waves at frequencies that have
       nothing to do with each other, and only the top of that kept.
       Drums and boom go straight to tape: no room on them.
     - THE BED is the record all of it was lifted from: surface hiss,
       crackle, mains hum, and one tick that comes round every 1.8
       seconds, because that is how long a long-player takes to turn.  */
  function whine(f, sr) {
    var a = [], top = Math.max(1, Math.floor(0.45 * sr / f)), k, x, g;
    for (k = 1; k <= top && k <= 60; k++) {
      x = k * f / 2200;
      g = 1 / Math.sqrt((1 - x * x) * (1 - x * x) + (x / 4) * (x / 4));        /* a two-pole low-pass, Q 4 */
      a.push((0.6 / k + (k === 1 ? 0.4 : 0)) * g);
    }
    return H.table(a, f, sr);
  }
  function scratch(q) {
    var sr = q.sr, f0 = q.f, L = Math.round(0.5 * sr), n = Math.round(0.30 * sr), tape, sp = H.buf(n), y, i, t, v,
        A = 0.058, B = 0.052, C = 0.050;                    /* push, drag, and the hand coming off */
    while (f0 > 330) f0 /= 2;
    /* the record: a voice on "ahh", and the surface it is cut in */
    tape = H.osc(H.table(H.spectrum(f0, sr, 1.1, [{ f: 760, q: 5, db: 16 }, { f: 1180, q: 6, db: 14 }, { f: 2700, q: 8, db: 9 }], 80), f0, sr), f0, L, sr, { cents: H.lfo(L, sr, 5.5, 14, 0, 0) });
    H.normalize(tape, 0.8);
    H.mix(tape, H.pink(L, q.seed), 0.22, 0);
    for (i = 0; i < n; i++) {
      t = i / sr;
      v = t < A ? 2.3 * Math.sin(Math.PI * t / A) :
          t < A + B ? -1.9 * Math.sin(Math.PI * (t - A) / B) :
          t < A + B + C ? 0.5 - 0.5 * Math.cos(Math.PI * (t - A - B) / C) : 1;
      sp[i] = v;
    }
    y = H.warp(tape, sr, 0, { speed: sp, n: n, start: 0.10 });
    for (i = 0; i < n; i++) { v = sp[i] < 0 ? -sp[i] : sp[i]; y[i] *= v >= 1 ? 1 : Math.pow(v, 0.7); }
    return H.normalize(y, 0.8);
  }
  /* six square waves that have nothing to do with each other: a cymbal,
     as a circuit understands one */
  function hat(x, sr, at, amp, t60, seed) {
    var F = [205.3, 304.4, 369.6, 522.7, 540.0, 800.0], n = Math.round(Math.max(0.08, t60 * 1.6) * sr), m = H.buf(n), s = Math.round(at * sr), i, k, ph, inc, r = H.rand(seed);
    for (k = 0; k < 6; k++) {
      ph = unit01(r); inc = F[k] * 7.1 / sr;
      for (i = 0; i < n; i++) { m[i] += ph < 0.5 ? 1 : -1; ph += inc; if (ph >= 1) ph -= 1; }
    }
    m = H.biquad(H.biquad(m, sr, 'bandpass', 9000, 1.2), sr, 'highpass', 6500, 0.7);
    H.decay(H.normalize(m, 1), sr, t60, 0);
    k = Math.round(0.0004 * sr);
    for (i = 0; i < n && s + i < x.length; i++) x[s + i] += m[i] * amp * (i < k ? i / k : 1);
  }
  var ALPHA_LEVEL = 0.0822, ALPHA_BED = 0.6;
  Instruments.define('alpha', {
    name: 'the beat box',
    shift: 0, lo: 48, hi: 103, grid: 1, level: ALPHA_LEVEL,
    reverb: { ir: 'room', wet: 0.05 },
    variant: function (role) { return role === 'spark' ? 'scratch' : ''; },
    bed: { vol: ALPHA_BED, hold: 2.0, fade: 1.0, dur: 3.65, render: function (q, H) {
      var n = q.n, sr = q.sr, r = H.rand(q.seed), x = H.buf(n), c = H.buf(n), p = H.buf(n), i, k, at, a, safe = Math.round(0.07 * sr), turn = Math.round(1.8 * sr), hiss;
      /* crackle: sixteen a second, most of them too small to count */
      for (k = 0; k < 58; k++) {
        at = safe + Math.floor(unit01(r) * (n - 2 * safe)); a = Math.pow(unit01(r), 3) * (r() < 0 ? -1 : 1);
        c[at] += a;
      }
      /* pops: bigger, duller, rarer - and one that is ON the record, so
         it comes round with it */
      for (k = 0; k < 3; k++) { at = safe + Math.floor(unit01(r) * (n - 2 * safe)); p[at] += 0.5 + 0.3 * r(); }
      at = Math.round(0.41 * sr); p[at] += 0.9; p[at + turn] += 0.9; c[at + 40] -= 0.7; c[at + 40 + turn] -= 0.7;
      c = H.biquad(c, sr, 'bandpass', 3400, 0.9);
      p = H.biquad(p, sr, 'bandpass', 900, 0.8);
      hiss = H.biquad(H.pink(n, q.seed + 1), sr, 'highpass', 400, 0.7);
      for (i = 0; i < n; i++) {
        x[i] = c[i] * 4 + p[i] * 2 + hiss[i] * 0.55 +
               0.02 * Math.sin(PI2 * 60 * i / sr) + 0.012 * Math.sin(PI2 * 120 * i / sr + 1) + 0.008 * Math.sin(PI2 * 180 * i / sr + 2);
      }
      return seamless(H.normalize(x, 0.8), sr);
    } },
    layers: [
      { /* the whining lead */
        sustain: true, tail: 2.6, attack: 0.004, release: 0.06, legato: 0.95, porta: 0.06, shift: 12, level: 1,
        render: function (q, H) {
          var x;
          if (q.variant === 'scratch') return scratch(q);
          x = H.osc(whine(q.f, q.sr), q.f, q.n, q.sr, { cents: H.lfo(q.n, q.sr, 6, 20, 0.2, 0.25) });
          return H.normalize(H.env(x, q.sr, [[0, 0], [0.006, 1]]), 0.8);
        } },
      { /* the sampler stab */
        sustain: false, tail: 0.5, damp: 0.05, level: 1.1, shift: 0, roles: ['lead', 'ferm', 'demo'],
        render: function (q, H) {
          var sr = q.sr, n = Math.min(q.n, Math.round(0.37 * sr)), f = q.f, x = H.buf(n), r = H.rand(q.seed), k, t, D = [-18, -11, -5, 0, 6, 12, 18], hit;
          t = H.table(H.spectrum(f / 2, sr, 1.0, [{ f: 1000, q: 1.5, db: 6 }], 120), f / 2, sr);
          for (k = 0; k < 4; k++) H.mix(x, H.osc(t, f / 2, n, sr, { cents: D[k * 2], phase: unit01(r) }), 0.8, 0);
          t = H.table(H.spectrum(f, sr, 0.85, [{ f: 1000, q: 1.5, db: 6 }], 80), f, sr);
          for (k = 0; k < 7; k++) H.mix(x, H.osc(t, f, n, sr, { cents: D[k], phase: unit01(r) }), 1, 0);
          t = H.table(H.spectrum(f * 2, sr, 1.2, null, 40), f * 2, sr);
          for (k = 0; k < 2; k++) H.mix(x, H.osc(t, f * 2, n, sr, { cents: k ? 9 : -8, phase: unit01(r) }), 0.5, 0);
          H.normalize(x, 0.7);
          /* the hit of the band it was lifted from */
          hit = H.decay(H.biquad(H.noise(Math.round(0.05 * sr), q.seed + 1), sr, 'bandpass', 1800, 0.6), sr, 0.035, 0);
          H.mix(x, hit, 0.9, 0);
          H.env(x, sr, [[0, 0], [0.002, 1], [0.10, 0.75], [0.19, 0.22], [0.34, 0]]);
          /* the turntable winding down under it: thirty cents in a fifth of a second */
          x = H.warp(x, sr, H.curve(n, sr, [[0, 0], [0.2, -0.30], [0.37, -0.42]]));
          /* the sampler */
          x = H.crush(x, sr, 11025, 8);
          x = H.biquad(x, sr, 'lowpass', 7500, 0.7);
          return H.normalize(x, 0.8);
        } }
    ],
    bass: {
      sustain: false, tail: 1.3, level: 1, lo: 36, hi: 55, send: false,
      render: function (q, H) {
        var n = q.n, sr = q.sr, x = H.buf(n), k;
        thud(x, sr, 0, q.f, q.f * 2, 0.012, 1.0, 0.95, q.dur);
        k = H.decay(H.biquad(H.noise(Math.round(0.006 * sr), q.seed), sr, 'lowpass', 3000, 0.7), sr, 0.004, 0);
        H.mix(x, k, 0.35, 0);
        return H.scale(H.shape(x, 0.5), 0.85);
      }
    },
    beat: {
      tail: 0.4, level: 1.5, send: false,
      render: function (q, H) {
        var n = q.n, sr = q.sr, x = H.buf(n), i, k, b, s, e, c;
        if (q.str >= 3) {
          /* the kick: 150 Hz sinking to 50, a click on the front, pushed
             into the tape; and a hat on top of it */
          thud(x, sr, 0, 50, 155, 0.030, 0.30, 1.0, 0.38);
          k = H.decay(H.biquad(H.noise(Math.round(0.004 * sr), q.seed), sr, 'lowpass', 4000, 0.7), sr, 0.003, 0);
          H.mix(x, k, 0.5, 0);
          x = H.shape(x, 0.3);
          hat(x, sr, 0, 0.25, 0.045, q.seed + 2);
        } else if (q.str === 2) {
          /* the snare, with the clap stacked on it */
          thud(x, sr, 0, 178, 235, 0.014, 0.10, 0.6, 0.16);
          b = H.biquad(H.noise(n, q.seed), sr, 'highpass', 1400, 0.7);
          e = Math.exp(-6.907755 / (0.17 * sr)); s = 1;
          for (i = 0; i < n; i++) { x[i] += b[i] * 0.38 * s; s *= e; }
          c = H.biquad(H.noise(n, q.seed + 1), sr, 'bandpass', 1200, 1.5);
          for (i = 0; i < n; i++) {
            k = i / sr;
            s = k < 0.030 ? Math.exp(-((k % 0.010) / 0.0035)) : Math.exp(-(k - 0.030) / 0.045);     /* three slaps, and the room of them */
            x[i] += c[i] * 1.5 * s;
          }
          x = H.biquad(H.crush(H.normalize(x, 0.9), sr, 22050, 10), sr, 'lowpass', 10000, 0.7);
        } else {
          hat(x, sr, 0.014, 0.42, 0.040, q.seed + 2);                 /* a hair behind the beat */
        }
        return H.normalize(x, q.str >= 2 ? 0.85 : 0.6);
      }
    }
  });

})();
