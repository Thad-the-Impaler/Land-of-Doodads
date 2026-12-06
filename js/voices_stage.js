/* ------------------------------------------------------------------
   Land of Doodads - THE KEYBOARD'S INSTRUMENTS: THE STAGE

   saddam (a percussion organ), crow (a dramatic chapel organ), hotwing
   (a pyrophone, with flames), cobb (the pit orchestra of a big show),
   alpha (a beat box: a dusty piano off an old record, a sampler, hard
   drums).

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
   The other two are a theatre's pit band and a basement studio: none
   of that could be mistaken for anything.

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

  /* A SECTION OF PLAYERS. Each player is his own oscillator: a few cents off
     the others, a few milliseconds late, his own vibrato that only blooms
     when the note is held, his own unsteady lip. And each one's tone is
     two tables cross-faded by how hard he is blowing, because that is
     what a brass instrument IS: at a whisper the lips move like a sine
     and the horn is round; blown hard they slam shut every cycle and the
     top of the spectrum arrives - the blare. So brightness follows
     loudness, a little behind it, through the tongued attack and through
     the swell.
       o.tau    how fast the note speaks (seconds; the attack is ~3 tau)
       o.swell  the show band's shape, forte-piano and a crescendo: hit,
                drop to o.dip by o.dipAt seconds, grow back by o.back
       o.accent how much harder than that the hit itself is (sforzando)
       o.blip   cents the pitch is out for the first o.blipT seconds:
                over for a tongue letting go, under for a reed's scoop
       o.vibAt, o.vibIn   when each player's vibrato starts, and how
                long it takes to open (his own depth and rate: P.vib,
                P.rate)
       o.shake  { at, over, cents, rate }: the lip trill on the end of a
                held note. The player rocks the horn against his lips
                and the note flips up to the next one the tube has and
                back, seven times a second, the whole section together.
     They all start their cycle together: a section that breathes
     together lands together, and it is only afterwards, each a few cents
     his own way, that they drift into the slow shimmer of several
     players on one note.
     Pitch, loudness and colour are worked out every 32 samples and
     ramped between, which is fifteen hundred times a second: faster
     than any lip.                                                     */
  function section(out, sr, f, dark, bright, players, o) {
    var n = out.length, B = 32, K = Math.LN2 / 1200, r = H.rand(o.seed), p, P, i, j, e, s0, ph, inc0, inc, t, a, sw, g, g1, dg, m, m1, dm, c, jit, k, a0, b0,
        dip = o.dip === undefined ? 0.75 : o.dip, dipAt = o.dipAt || 0.15, back = o.back || 0.6, bt = o.blipT || 0.011,
        va = o.vibAt === undefined ? 0.3 : o.vibAt, vi = o.vibIn || 0.3, S = o.shake || null;
    for (p = 0; p < players.length; p++) {
      P = players[p];
      s0 = Math.round(P.late * sr); ph = 0; inc0 = f * TN / sr; g = 0; m = 0; jit = 0;
      for (i = s0; i < n; i += B) {
        t = (i - s0 + B) / sr;
        a = 1 - Math.exp(-t / o.tau);
        sw = !o.swell ? 1 : t < dipAt ? 1 - (1 - dip) * t / dipAt : t < back ? dip + (1 - dip) * (t - dipAt) / (back - dipAt) : 1;
        g1 = P.a * a * sw * (1 + o.accent * Math.exp(-t / 0.05));
        m1 = Math.pow(a, 1.6) * (0.55 + 0.45 * (sw - dip) / (1 - dip)) * (P.bright || 1);
        if (m1 > 1) m1 = 1;
        jit = 0.9 * jit + 0.6 * r();                                           /* the lip: a couple of cents of wander */
        c = P.cents + jit + o.blip * Math.exp(-t / bt);
        if (t > va) c += P.vib * Math.min(1, (t - va) / vi) * Math.sin(PI2 * P.rate * t + P.ph);
        if (S && t > S.at) c += S.cents * Math.min(1, (t - S.at) / S.over) * (0.5 - 0.5 * Math.cos(PI2 * S.rate * (t - S.at)));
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
     THE PIT ORCHESTRA OF A BIG SHOW: the overture, with the house lights
     going down. Twenty players in a trench under the lip of the stage,
     and every one of them playing to the back row of the balcony.

     - THE TRUMPETS carry the tune, three of them (`section` above). A
       show trumpet is not a fanfare trumpet. He hits the note and backs
       off it at once (forte-piano), then grows through it; his vibrato
       is there almost from the start, wide and quick, made with the
       lip; and when a note is long enough he SHAKES it - the horn rocked
       against the lips until the note flips up to the next one the tube
       has and back, seven times a second. The blare runs higher than a
       concert player lets it: the two rings near 1.2 and 2.5 kHz, and
       a ceiling at 2.7 kHz.
     - THE SAXOPHONES double them an octave under: an alto and a tenor.
       A reed in a cone, so every harmonic is there and the tone is
       thick in the middle (bumps near 600 and 1500 Hz) where a brass
       instrument is bright on top; each note is scooped up into from
       a third of a semitone under; the vibrato is slower and wider than
       the trumpets' and never stops; and there is breath in it.
     - THE STRINGS swell under the first note of every plank and under
       anything held: violins in octaves, bowed, so the note does not
       start, it GROWS - half a second from nothing much to full - and
       it is let go slowly into the house.
     - THE GLOCKENSPIEL glints on the sparkles: a steel bar struck with a
       brass-headed mallet, two octaves up. A bar is not a string: its
       second mode is 2.76 times its first and the third 5.4, so it has
       a pitch and a shimmer that belongs to no chord.
     - SONG CLEAR is the BUTTON, the last chord of a number: the
       trumpets rip up the chord with the glockenspiel on top of them,
       and each note they land on is taken up by the whole brass, held,
       shaken, with a cymbal rolled up under it, and cut off dead.
     - THE BASS plays the falling bars: a string bass, plucked. A fat
       gut-sounding string, the top of it gone in a tenth of a second,
       the wooden box under it booming near 190 Hz, and the pad of the
       finger leaving the string on the front of every note.
     - THE DRUMMER keeps a show two-beat: on the plank's own beat the
       bass drum, feathered, with a small crash cymbal over it; on its
       half the snare with the hi-hat's pedal "chick"; and between them
       a brush dragged across the snare head and a tick of closed hat,
       a hair behind the beat, which is the swing.
     All of it in a theatre: the same hall as before, but a pit is close
     and the house is full of coats, so there is much less of it.       */
  function brassTables(f, sr, low) {
    return low ?
      { dark: unit(H.table(capped(f, sr, 1.9, 600, 2, null, 40), f, sr)),
        bright: unit(H.table(capped(f, sr, 0.9, 1500, 2, [{ f: 500, q: 2, db: 5 }], 60), f, sr)) } :
      { dark: unit(H.table(capped(f, sr, 1.6, 1100, 2, null, 40), f, sr)),
        bright: unit(H.table(capped(f, sr, 0.45, 2700, 2.2, [{ f: 1200, q: 2, db: 6 }, { f: 2500, q: 2.5, db: 6 }], 60), f, sr)) };
  }
  function saxTables(f, sr) {
    return { dark: unit(H.table(capped(f, sr, 1.5, 900, 2, [{ f: 550, q: 2, db: 4 }], 40), f, sr)),
             bright: unit(H.table(capped(f, sr, 0.8, 2600, 1.6, [{ f: 600, q: 2.5, db: 6 }, { f: 1500, q: 2.5, db: 5 }, { f: 2900, q: 3, db: 4 }], 64), f, sr)) };
  }
  function bowTable(f, sr) {                               /* a violin section: the box's two low airs and the bridge's hill */
    return unit(H.table(capped(f, sr, 1.15, 4500, 1.5, [{ f: 290, q: 3, db: 4 }, { f: 500, q: 3, db: 3 }, { f: 2700, q: 1.2, db: 6 }], 64), f, sr));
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
  /* A CYMBAL is a plate with so many modes, so close together and so far
     from any series, that it is nearly noise - but not quite: a dozen of
     them stand out and ring on after the hiss has gone, and that is the
     difference between a cymbal and a burst of static. `rise` seconds
     to come up (0 = struck; longer = rolled up with soft sticks). */
  function cymbal(x, sr, at, amp, t60, seed, rise) {
    var s = Math.round(at * sr), n = Math.min(x.length - s, Math.round(t60 * 1.3 * sr)), r = H.rand(seed), list = [], k, m, w, i, a, up = Math.max(1, Math.round((rise || 0.001) * sr));
    if (n < 8) return;
    for (k = 0; k < 14; k++) list.push({ f: 2700 * Math.pow(4.1, unit01(r)), a: 0.5 + 0.5 * unit01(r), t60: t60 * (0.45 + 0.55 * unit01(r)), ph: r() * Math.PI });
    m = H.partials(list, n, sr);
    w = H.decay(H.biquad(H.noise(n, seed + 1), sr, 'highpass', 4200, 0.7), sr, t60 * 0.7, 0);
    for (i = 0; i < n; i++) { a = i < up ? i / up : 1; x[s + i] += amp * a * (m[i] * 0.11 + w[i] * 0.6); }
  }
  /* a wire brush dragged across the head: a hiss that swells and stops */
  function swish(x, sr, at, len, amp, seed) {
    var s = Math.round(at * sr), n = Math.min(x.length - s, Math.round(len * sr)), w, i, e;
    if (n < 8) return;
    w = H.biquad(H.noise(n, seed), sr, 'bandpass', 3600, 0.7);
    for (i = 0; i < n; i++) { e = Math.sin(Math.PI * Math.pow(i / n, 1.6)); x[s + i] += w[i] * amp * e * e; }
  }
  var COBB_TUNE = ['lead', 'note', 'hum', 'canon', 'ferm', 'rest', 'air', 'demo'];      /* everything but a sparkle */
  var COBB_LEVEL = 0.1879;
  Instruments.define('cobb', {
    name: 'show-tune pit orchestra',
    shift: 0, lo: 52, hi: 96, grid: 1, level: COBB_LEVEL,
    reverb: { ir: 'hall', wet: 0.20 },
    /* a sparkle is the glockenspiel's alone; nothing renders differently
       for it, but the name is what gets the bells made early, straight
       after the tune's own notes */
    variant: function (role) { return role === 'spark' ? 'glock' : ''; },
    layers: [
      { /* trumpets, three of them */
        sustain: true, tail: 1.6, attack: 0.003, release: 0.07, legato: 0.88, level: 1, roles: COBB_TUNE,
        render: function (q, H) {
          var x = H.buf(q.n), T = brassTables(q.f, q.sr, false);
          section(x, q.sr, q.f, T.dark, T.bright, [
            { cents: 0, late: 0.000, a: 1.00, rate: 5.8, vib: 17, ph: 0.0 },
            { cents: -6, late: 0.005, a: 0.85, rate: 5.5, vib: 13, ph: 0.9 },
            { cents: 7, late: 0.009, a: 0.80, rate: 6.1, vib: 15, ph: 5.6 }
          ], { tau: 0.006, swell: true, dip: 0.68, dipAt: 0.11, back: 0.75, accent: 0.5, blip: 22, vibAt: 0.16, vibIn: 0.28,
               shake: { at: 0.8, over: 0.25, cents: 150, rate: 7.2 }, seed: q.seed });
          spit(x, q.sr, 0.014, 2000, 0.45, q.seed + 7);
          return settle(x, q.sr, 0.22, 0.3, 1.4);
        } },
      { /* saxophones, the octave under: an alto and a tenor */
        sustain: true, tail: 1.6, attack: 0.008, release: 0.09, legato: 0.92, level: 0.72, shift: -12, lo: 40, hi: 84, roles: COBB_TUNE,
        render: function (q, H) {
          var x = H.buf(q.n), T = saxTables(q.f, q.sr);
          section(x, q.sr, q.f, T.dark, T.bright, [
            { cents: -5, late: 0.006, a: 1.00, rate: 5.2, vib: 16, ph: 1.0 },
            { cents: 6, late: 0.015, a: 0.60, rate: 4.9, vib: 19, ph: 2.2, bright: 1.15 }
          ], { tau: 0.016, swell: true, dip: 0.8, dipAt: 0.12, back: 0.6, accent: 0.2, blip: -38, blipT: 0.03, vibAt: 0.12, vibIn: 0.2, seed: q.seed });
          wind(x, q.sr, 1200, 6000, 0.03, q.seed + 5);
          return settle(x, q.sr, 0.22, 0.3, 1.4);
        } },
      { /* the strings' swell: violins in octaves under the plank's own note, and under anything held */
        sustain: true, tail: 1.8, attack: 0.03, release: 0.30, legato: 1.0, level: 0.5, roles: ['lead', 'ferm', 'rest'],
        render: function (q, H) {
          var x = H.buf(q.n), t = bowTable(q.f, q.sr), o = { tau: 0.035, swell: true, dip: 0.45, dipAt: 0.02, back: 0.55, accent: 0, blip: 0, vibAt: 0.10, vibIn: 0.25, seed: q.seed };
          section(x, q.sr, q.f, t, t, [
            { cents: -7, late: 0.000, a: 1.00, rate: 5.9, vib: 12, ph: 0.3 },
            { cents: 6, late: 0.012, a: 0.90, rate: 6.3, vib: 14, ph: 2.9 }
          ], o);
          t = bowTable(q.f * 2, q.sr); o.seed = q.seed + 1;
          section(x, q.sr, q.f * 2, t, t, [
            { cents: 4, late: 0.006, a: 0.60, rate: 6.1, vib: 11, ph: 4.4 },
            { cents: -9, late: 0.018, a: 0.50, rate: 5.7, vib: 13, ph: 1.6 }
          ], o);
          wind(x, q.sr, 2000, 7000, 0.02, q.seed + 5);                  /* rosin */
          return settle(x, q.sr, 0.2, 0.5, 1.5);
        } },
      { /* the glockenspiel */
        sustain: false, tail: 1.3, level: 0.85, shift: 12, lo: 79, hi: 108, roles: ['spark', 'demo'],
        render: function (q, H) {
          var sr = q.sr, f = q.f, T = 1.25 * Math.pow(1568 / f, 0.6), x, c;
          x = H.partials([{ f: f, a: 1, t60: T }, { f: f * 2.76, a: 0.45, t60: T * 0.28 }, { f: f * 5.4, a: 0.22, t60: T * 0.1 }], q.n, sr);
          c = H.decay(H.biquad(H.noise(Math.round(0.004 * sr), q.seed), sr, 'highpass', 5000, 0.7), sr, 0.003, 0);   /* brass on steel */
          H.mix(x, c, 0.5, 0);
          return H.normalize(x, 0.8);
        } },
      { /* the button: the whole brass on the chord, shaken, a cymbal rolled up under it, and off */
        sustain: false, tail: 1.25, level: 0.9, roles: ['demo'],
        render: function (q, H) {
          var sr = q.sr, n = Math.min(q.n, Math.round(1.15 * sr)), x = H.buf(n), y = H.buf(n), T = brassTables(q.f, sr, false), L = brassTables(q.f / 2, sr, true);
          section(x, sr, q.f, T.dark, T.bright, [
            { cents: 0, late: 0.000, a: 1.00, rate: 5.8, vib: 17, ph: 0.0 },
            { cents: -6, late: 0.004, a: 0.85, rate: 5.5, vib: 13, ph: 0.9 },
            { cents: 7, late: 0.007, a: 0.80, rate: 6.1, vib: 15, ph: 5.6 }
          ], { tau: 0.005, swell: true, dip: 0.7, dipAt: 0.10, back: 0.5, accent: 0.6, blip: 22, vibAt: 0.15, vibIn: 0.2,
               shake: { at: 0.40, over: 0.2, cents: 150, rate: 7.5 }, seed: q.seed });
          section(x, sr, q.f / 2, L.dark, L.bright, [
            { cents: -4, late: 0.004, a: 0.75, rate: 5.1, vib: 5, ph: 1.0 },
            { cents: 5, late: 0.010, a: 0.65, rate: 5.5, vib: 6, ph: 3.3, bright: 1.2 }
          ], { tau: 0.010, swell: true, dip: 0.7, dipAt: 0.10, back: 0.5, accent: 0.4, blip: 14, seed: q.seed + 1 });
          settle(x, sr, 0.2, 0.3, 0.9);
          cymbal(y, sr, 0, 0.16, 0.8, q.seed + 2, 0.09);
          H.mix(x, y, 1, 0);
          H.env(x, sr, [[0, 1], [0.98, 1], [1.06, 0]]);                  /* the conductor's hand */
          if (H.peak(x) > 0.95) H.normalize(x, 0.95);
          return x;
        } }
    ],
    bass: {
      sustain: false, tail: 1.6, level: 1.23, lo: 36, hi: 55,
      render: function (q, H) {
        var n = q.n, sr = q.sr, f = q.f, x, m;
        x = H.ks(f, n, sr, { t60: 1.5, damp: 0.5, pick: 0.2, pickLP: 0.85, seed: q.seed });
        x = H.biquad(x, sr, 'peaking', 190, 1.2, 5);                    /* the air in the box */
        x = H.biquad(x, sr, 'lowpass', 1500, 0.7);
        /* the pad of the finger leaving the string */
        thud(x, sr, 0, f, f * 1.5, 0.010, 0.08, 0.25, 0.1);
        m = H.decay(H.biquad(H.noise(Math.round(0.03 * sr), q.seed + 1), sr, 'bandpass', 900, 0.8), sr, 0.02, 0);
        H.mix(x, m, 0.2, 0);
        return H.normalize(x, 0.85);
      }
    },
    beat: {
      tail: 1.0, level: 1,
      render: function (q, H) {
        var sr = q.sr, x, m;
        if (q.str >= 3) {
          /* the bass drum, feathered - felt on a slack head - and the crash */
          x = H.buf(q.n);
          thud(x, sr, 0, 50, 92, 0.020, 0.20, 0.9, 0.3);
          m = H.decay(H.biquad(H.noise(Math.round(0.04 * sr), q.seed), sr, 'lowpass', 300, 0.7), sr, 0.03, 0);
          H.mix(x, m, 0.9, 0);
          cymbal(x, sr, 0, 0.40, 0.75, q.seed + 2, 0);
        } else if (q.str === 2) {
          /* the snare, and the two hi-hat cymbals shut on each other by the foot */
          x = H.buf(Math.min(q.n, Math.round(0.30 * sr)));
          snare(x, sr, 0, 0.62, q.seed);
          cymbal(x, sr, 0, 0.22, 0.06, q.seed + 3, 0);
        } else {
          /* the brush across the head, and a tick of closed hat a hair late */
          x = H.buf(Math.min(q.n, Math.round(0.30 * sr)));
          swish(x, sr, 0, 0.13, 0.16, q.seed);
          cymbal(x, sr, 0.018, 0.20, 0.045, q.seed + 3, 0);
        }
        return H.scale(x, q.str >= 3 ? 0.54 : q.str === 2 ? 0.78 : 0.92);
      }
    }
  });

  /* ========================================================= ALPHA
     THE BEAT BOX: a basement studio in the middle of the nineties, on
     the east coast, in winter. A sampler with a few seconds of memory, a
     turntable, a crate of old soul records and a shelf of kung-fu films
     on tape. Nothing here is played: all of it is LIFTED, slowed down,
     and hit hard.

     - THE PIANO is the tune: two bars of somebody's piano off a worn
       record, played back under the key it was sampled at. Slowing a
       sample does three things to a piano and all three are here: the
       hammer lands softer and later, the wooden boom of the case moves
       down with the note, and the two strings of a note - a few cents
       apart on a piano nobody had tuned - beat slowly and sourly. Then
       the machine: twelve bits, fourteen thousand samples a second with
       nothing to smooth the steps (the faint ring over the top), and a
       low-pass shut down to 3.4 kHz because that is how the hiss was
       got rid of. The record's surface noise was sampled with the note
       and rises and falls with it. A sampler has one voice to a pad:
       the next note cuts this one off.
     - THE CHOP lands with it on the first note of every plank: half a
       second off a film soundtrack. Strings in octaves, bowed tremolo
       (the bow shivering, eleven times a second - the sound of somebody
       about to be thrown through a paper wall), low horns under them,
       the pitch sagging because the tape was old; eight bits deep here,
       and stopped dead where the sample runs out. SONG CLEAR is the pad
       hit five times going up the chord.
     - THE BLADE (the sparkles): a sword leaving its scabbard. The edge
       scrapes the mouth of the sheath - a hiss that climbs - and then the
       steel is free and rings: a bar's modes, 1 : 2.76 : 5.4 : 8.9, each
       split in two because a blade bends more easily one way than the
       other, so it shimmers. The lowest of them is the note's own pitch
       class.
     - THE GONG (a fermata): struck once, soft mallet. A gong does the
       one thing no other instrument does - it gets BRIGHTER after it is
       hit, as the low modes shake the high ones awake - and it has no
       series at all.
     - THE BOOM plays the bars: a drum machine's bass drum with its
       decay turned all the way up, tuned to the bar. A sine that starts
       an octave high and drops in a few hundredths of a second (that is
       the knock), then hums for a second; overdriven, so that there is
       something of it left on a telephone's speaker.
     - THE BEAT is boom-bap, and none of it is a drum machine any more:
       every hit is a drum off a record. A KICK with a long low body,
       pushed until it flattens; a SNARE that was a big dry snare on the
       original and is fatter for being slowed down - two head tones, a
       long burst of wires, squashed so the tail is as loud as the crack;
       and a HAT that is hiss through too few samples a second, dragging
       a fortieth of a second behind the beat, which is where the
       swagger is. Drums and boom go straight to tape: no room on them.
     - THE BED is the record all of it was lifted from: surface hiss,
       crackle, mains hum, and one tick that comes round every 1.8
       seconds, because that is how long a long-player takes to turn.
       And the whole voice rides the record's WOW: a hole not quite in
       the middle, so the pitch leans seven cents up and back once a
       turn, across every note alike.                                  */

  /* WHAT THE SAMPLER DID. The record's surface under the sound (it was
     sampled along with it, so it follows the sound's own loudness), the
     input turned up until it squares off a little, then held down to
     `rate` samples a second at `bits` bits, and the low-pass after it. */
  function sampled(x, sr, drive, rate, bits, fc, hiss, seed) {
    var n = x.length, p, e = 0, k = 1 - Math.exp(-1 / (0.02 * sr)), i, v;
    if (hiss > 0) {
      p = H.pink(n, seed);
      for (i = 0; i < n; i++) { v = x[i] < 0 ? -x[i] : x[i]; e += k * (v - e); x[i] += p[i] * e * hiss; }
    }
    if (drive > 0) x = H.shape(x, drive);
    return H.biquad(H.crush(x, sr, rate, bits), sr, 'lowpass', fc, 0.9);
  }
  function dustyPiano(q) {
    var sr = q.sr, n = Math.min(q.n, Math.round(1.5 * sr)), f = q.f, r = H.rand(q.seed), list = [], k, fk, a, T, x, m,
        B = 0.00025 * f / 220, T1 = Math.min(3, 2.4 * Math.sqrt(261.6 / f)), d = 8 + 2 * unit01(r), lo = Math.pow(2, -0.45 * d / 1200), hi = Math.pow(2, 0.55 * d / 1200);
    for (k = 1; k <= 24; k++) {
      fk = k * f * Math.sqrt(1 + B * k * k);
      if (fk > 5200) break;
      a = Math.pow(k, -1.25) * (0.25 + Math.abs(Math.sin(k * Math.PI / 8.3))) * (k === 1 ? 1.5 : 1);
      T = T1 / (1 + 0.35 * (k - 1));
      list.push({ f: fk * lo, a: a, t60: T, ph: r() * 0.4 });
      if (k <= 10) list.push({ f: fk * hi, a: a * 0.7, t60: T * 1.15, ph: r() * 0.4 });
    }
    x = H.partials(list, n, sr);
    H.env(x, sr, [[0, 0], [0.007, 1]]);                               /* the hammer, slowed */
    H.normalize(x, 0.7);
    thud(x, sr, 0, 85, 130, 0.010, 0.06, 0.16, 0.08);                 /* and the case it knocks on */
    m = H.decay(H.biquad(H.noise(Math.round(0.03 * sr), q.seed + 1), sr, 'lowpass', 900, 0.7), sr, 0.025, 0);
    H.mix(x, m, 0.3, 0);
    return H.normalize(sampled(x, sr, 0.18, 14000, 12, 3400, 0.07, q.seed + 2), 0.8);
  }
  function blade(q) {
    var sr = q.sr, f = q.f, r = H.rand(q.seed), n = Math.round(0.9 * sr), at = Math.round(0.07 * sr), R = [1, 2.76, 5.40, 8.93, 13.34], A = [0.4, 1, 0.9, 0.6, 0.35],
        list = [], k, fk, x, s, sc, i, u;
    while (f < 700) f *= 2;
    while (f > 1400) f /= 2;
    for (k = 0; k < R.length; k++) {
      fk = f * R[k];
      list.push({ f: fk * 0.9984, a: A[k], t60: 0.75 / (1 + 0.3 * k), ph: r() * Math.PI });
      list.push({ f: fk * 1.0016, a: A[k] * 0.7, t60: 0.60 / (1 + 0.3 * k), ph: r() * Math.PI });
    }
    x = H.buf(n);
    H.mix(x, H.env(H.partials(list, n - at, sr), sr, [[0, 0], [0.003, 1]]), 0.2, at);
    /* the scrape: the edge along the scabbard's mouth, climbing */
    s = Math.round(0.095 * sr);
    sc = H.svf(H.noise(s, q.seed + 1), sr, 'bandpass', H.curve(s, sr, [[0, 2400], [0.095, 10000]]), 2.5);
    for (i = 0; i < s; i++) { u = i / s; x[i] += sc[i] * 0.8 * u * u * (u > 0.85 ? (1 - u) / 0.15 : 1); }
    return H.normalize(sampled(x, sr, 0, 32000, 12, 11000, 0.05, q.seed + 2), 0.8);
  }
  function gong(q) {
    var sr = q.sr, n = Math.min(q.n, Math.round(2.6 * sr)), f = q.f, r = H.rand(q.seed), R = [1, 1.48, 2.0, 2.41, 2.98, 3.52, 4.07, 4.83, 5.6, 6.71, 7.9, 9.3, 11.1, 13.2], lowL = [], hiL = [], k, x, y, i, m, e, ke = Math.exp(-1 / (0.13 * sr));
    while (f > 185) f /= 2;
    while (f < 92) f *= 2;
    for (k = 0; k < R.length; k++) {
      m = { f: f * R[k] * (1 + 0.004 * r()), a: k < 4 ? [1, 0.5, 0.7, 0.4][k] : 0.5 / (1 + 0.12 * k) * (0.6 + 0.4 * unit01(r)), t60: k < 4 ? 3.4 - 0.4 * k : 2.6 / (1 + 0.12 * k), ph: r() * Math.PI };
      (k < 4 ? lowL : hiL).push(m);
      if (k >= 9) continue;                                         /* the low ones beat; the top is too thick to tell */
      m = { f: m.f * 1.007, a: m.a * 0.6, t60: m.t60 * 0.9, ph: r() * Math.PI };
      (k < 4 ? lowL : hiL).push(m);
    }
    x = H.partials(lowL, n, sr); y = H.partials(hiL, n, sr);
    /* the bloom: the top of it is not there at the stroke; it comes */
    e = 1;
    for (i = 0; i < n; i++) { x[i] += y[i] * (1 - 0.85 * e); e *= ke; }
    H.env(x, sr, [[0, 0], [0.004, 1]]);
    H.normalize(x, 0.75);
    m = H.decay(H.biquad(H.noise(Math.round(0.06 * sr), q.seed + 1), sr, 'lowpass', 260, 0.7), sr, 0.05, 0);     /* the mallet's felt */
    H.mix(x, m, 0.8, 0);
    H.decay(x, sr, 1.2, 1.9);                                       /* a hand laid on it */
    return H.normalize(sampled(x, sr, 0.12, 20000, 12, 6000, 0, q.seed + 2), 0.8);
  }
  /* a hi-hat off a record, through the sampler: hiss with a ring in it,
     and the low sample rate folding the top of it back down as grit */
  function dustyHat(x, sr, at, amp, t60, seed) {
    var n = Math.round(Math.max(0.06, t60 * 1.5) * sr), s = Math.round(at * sr), m, i, k = Math.round(0.0005 * sr);
    m = H.biquad(H.biquad(H.noise(n, seed), sr, 'bandpass', 7200, 0.9), sr, 'highpass', 4500, 0.7);
    H.decay(H.normalize(m, 1), sr, t60, 0);
    m = H.biquad(H.crush(m, sr, 18000, 10), sr, 'lowpass', 9500, 0.7);
    for (i = 0; i < n && s + i < x.length; i++) x[s + i] += m[i] * amp * (i < k ? i / k : 1);
  }
  var ALPHA_LEVEL = 0.1513, ALPHA_BED = 0.36;
  Instruments.define('alpha', {
    name: 'the beat box',
    shift: 0, lo: 48, hi: 96, grid: 1, level: ALPHA_LEVEL,
    reverb: { ir: 'room', wet: 0.05 },
    insert: { wow: { rate: 0.556, cents: 7 } },
    variant: function (role) { return role === 'spark' ? 'blade' : role === 'ferm' ? 'gong' : ''; },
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
      { /* the piano off the record (and, by variant, the blade and the gong) */
        sustain: false, tail: 2.6, damp: 0.09, level: 1,
        render: function (q, H) {
          return q.variant === 'blade' ? blade(q) : q.variant === 'gong' ? gong(q) : dustyPiano(q);
        } },
      { /* the chop */
        sustain: false, tail: 0.5, damp: 0.05, level: 0.8, shift: 0, roles: ['lead', 'demo'],
        render: function (q, H) {
          var sr = q.sr, n = Math.min(q.n, Math.round(0.44 * sr)), f = q.f, x = H.buf(n), r = H.rand(q.seed), k, t, i, D = [-14, 0, 11, -9, 5, 16], hit, w = PI2 * 11 / sr;
          /* violins, and violins an octave over them */
          t = H.table(H.spectrum(f, sr, 1.0, [{ f: 500, q: 2, db: 3 }, { f: 2600, q: 1.5, db: 6 }], 80), f, sr);
          for (k = 0; k < 3; k++) H.mix(x, H.osc(t, f, n, sr, { cents: D[k], phase: unit01(r) }), 1, 0);
          t = H.table(H.spectrum(f * 2, sr, 1.1, [{ f: 2600, q: 1.5, db: 6 }], 40), f * 2, sr);
          for (k = 3; k < 6; k++) H.mix(x, H.osc(t, f * 2, n, sr, { cents: D[k], phase: unit01(r) }), 0.7, 0);
          /* the shivering bow */
          for (i = 0; i < n; i++) x[i] *= 0.7 + 0.3 * Math.sin(w * i);
          /* low horns under them */
          t = H.table(H.spectrum(f / 2, sr, 1.5, [{ f: 450, q: 2, db: 5 }], 60), f / 2, sr);
          for (k = 0; k < 2; k++) H.mix(x, H.osc(t, f / 2, n, sr, { cents: k ? 7 : -6, phase: unit01(r) }), 1.3, 0);
          H.normalize(x, 0.7);
          /* the hit of the band it was lifted from */
          hit = H.decay(H.biquad(H.noise(Math.round(0.05 * sr), q.seed + 1), sr, 'bandpass', 1500, 0.6), sr, 0.035, 0);
          H.mix(x, hit, 0.8, 0);
          H.env(x, sr, [[0, 0], [0.010, 1], [0.30, 0.8], [0.425, 0.7], [0.435, 0]]);    /* and where the sample runs out */
          /* old tape: a fifth of a semitone flat by the end */
          x = H.warp(x, sr, H.curve(n, sr, [[0, 0], [0.25, -0.14], [0.44, -0.22]]));
          return H.normalize(sampled(x, sr, 0.15, 12000, 8, 4200, 0.06, q.seed + 2), 0.8);
        } }
    ],
    bass: {
      sustain: false, tail: 1.3, level: 0.543, lo: 36, hi: 55, send: false,
      render: function (q, H) {
        var n = q.n, sr = q.sr, x = H.buf(n), k;
        thud(x, sr, 0, q.f, q.f * 2, 0.012, 1.0, 0.95, q.dur);
        k = H.decay(H.biquad(H.noise(Math.round(0.006 * sr), q.seed), sr, 'lowpass', 3000, 0.7), sr, 0.004, 0);
        H.mix(x, k, 0.35, 0);
        return H.scale(H.shape(x, 0.5), 0.85);
      }
    },
    beat: {
      tail: 0.5, level: 0.815, send: false,
      render: function (q, H) {
        var n = q.n, sr = q.sr, x = H.buf(n), i, k, b, s, e;
        if (q.str >= 3) {
          /* the kick: 135 Hz sinking to 46 and staying there, the beater's
             knock on the front, pushed flat, off a record; a hat on top */
          thud(x, sr, 0, 46, 135, 0.034, 0.42, 1.0, 0.48);
          k = H.decay(H.biquad(H.noise(Math.round(0.006 * sr), q.seed), sr, 'lowpass', 2500, 0.7), sr, 0.004, 0);
          H.mix(x, k, 0.5, 0);
          x = H.biquad(H.crush(H.shape(x, 0.5), sr, 20000, 12), sr, 'lowpass', 6000, 0.7);
          dustyHat(x, sr, 0, 0.16, 0.04, q.seed + 2);
        } else if (q.str === 2) {
          /* the snare: two head tones, a long burst of wires with a crack
             on the front of it, squashed, sampled, slowed */
          thud(x, sr, 0, 165, 215, 0.014, 0.14, 0.75, 0.2);
          thud(x, sr, 0, 268, 300, 0.010, 0.08, 0.35, 0.12);
          b = H.biquad(H.biquad(H.noise(n, q.seed), sr, 'highpass', 900, 0.7), sr, 'peaking', 2300, 0.9, 6);
          e = Math.exp(-6.907755 / (0.24 * sr)); s = 1; k = Math.round(0.004 * sr);
          for (i = 0; i < n; i++) { x[i] += b[i] * (0.42 + (i < k ? 0.5 * (1 - i / k) : 0)) * s; s *= e; }
          x = H.biquad(H.crush(H.shape(H.normalize(x, 0.95), 0.55), sr, 16000, 12), sr, 'lowpass', 7000, 0.7);
        } else {
          dustyHat(x, sr, 0.025, 0.42, 0.045, q.seed + 2);            /* dragging behind the beat */
        }
        return H.normalize(x, q.str === 2 ? 0.77 : 0.72);
      }
    }
  });

})();
