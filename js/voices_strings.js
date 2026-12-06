/* ------------------------------------------------------------------
   Land of Doodads - THE KEYBOARD'S INSTRUMENTS: THE STRINGS

   gerald (a classical guitar), pollos (a desert slide guitar),
   capybara (a five-string banjo), donkey (a harp and a string section),
   roller (a bass guitar), maximus (a harpsichord).

   One Instruments.define(id, recipe) per doodad. The machine they are
   played on, the contract a recipe keeps and the helper library H are in
   js/instruments.js (the comment over `define`).

   SIX PLUCKED STRINGS, AND WHY THEY ARE NOT ONE STRING SIX TIMES.
   A plucked string is the same physics whoever plucks it, so the
   instrument is in everything else, and each of those things is a number
   in here:

   - WHERE it is plucked. Pull a string aside a fifth of the way along
     and let go, and every fifth harmonic is missing: there is no way to
     start a wave that has a still point exactly where your finger was.
     That comb is the first thing an ear reads. A guitarist's hand sits
     over the soundhole (0.22), a banjo's picks and a harpsichord's quill
     are hard by the bridge (0.08-0.17: thin, nasal, buzzing), a harpist
     takes the string near its middle (0.42: the even harmonics all but
     gone, which is the hollow bell of a harp).
   - WHAT plucks it. A quill or a steel pick lets go in an instant and
     leaves a sharp corner in the string - harmonics all the way up. The
     pad of a finger is a centimetre wide and rounds the corner off:
     nothing much above a couple of kilohertz was ever put in.
   - HOW FAST THE TOP DIES. Nylon and gut eat their own high harmonics in
     a third of a second and leave a round hum; steel and brass keep
     them for seconds. A banjo's string stands on a drum skin, which
     drinks the whole note in under a second.
   - WHAT IT STANDS ON. A guitar's box has an air resonance near 105 Hz
     and a top-plate one near 205; a banjo's head has no bass at all and
     three nasal peaks; a bass guitar has no body, only a magnet under
     the string a fifth of the way along (a second comb) and an amplifier.
     And every body is knocked as well as driven: the pluck thumps it,
     and for a twentieth of a second it rings at its OWN pitch, not the
     note's.

   HOW THAT IS MADE CHEAPLY. H.ks starts its string from noise and loses
   the top through a two-point average, which at a low note takes many
   seconds to do anything - a low nylon string comes out of it as piano
   wire. So this file has a string of its own (`string`, below): the same
   tuned loop, but
     - it starts from ONE PERIOD DRAWN FROM A SPECTRUM, the way the reeds
       draw theirs: a_k = (1/k) * the pluck-point comb * the finger's
       softness * the body's resonances at k f hertz. The string loop is a
       linear thing, so shaping what goes round it is exactly the same as
       filtering what comes out of it - and it costs nothing a sample,
       where six filters on three seconds of sound would cost the whole
       budget. It also means every note of an instrument has the same
       harmonics, where a string started from dice has a different
       timbre on every key.
     - its loop filter is a one-pole low-pass SOLVED for two decay times,
       the fundamental's and the one at a couple of kilohertz, so "nylon
       forgets its top in 0.4 s" is a number in the recipe and is true at
       every pitch.
   What the spectrum cannot hold - the body ringing at its own pitch, the
   click of the nail, the other strings humming along - is added on top
   as a few short sounds.
------------------------------------------------------------------ */
'use strict';

(function () {
  var PI = Math.PI, PI2 = Math.PI * 2, TN = 2048;

  function db(v) { return Math.pow(10, v / 20); }

  /* THE HARMONICS OF A PLUCK. a_k for one period of the string as it is
     let go:
       tilt    the slope of an ideal pluck (1: a_k = 1/k)
       pick    where it is plucked, 0..0.5 of its length: * sin(k pi pick)
       pickup  where the magnet sits (an electric): * sin(k pi pickup)
       soft    the corner, Hz, above which the plucking thing put nothing
               in, and `order` how steeply (1 = a nail, 2 = flesh)
       body    resonances [{ f, q, db }], fixed in Hz whatever the note
       hp, lp  what the body cannot carry at all (second-order corners) */
  function harmonics(H, f, sr, o) {
    var a = H.spectrum(f, sr, o.tilt === undefined ? 1 : o.tilt, o.body || null), k, F, v, r;
    for (k = 0; k < a.length; k++) {
      F = (k + 1) * f; v = a[k];
      if (o.pick) v *= Math.sin((k + 1) * PI * o.pick);
      if (o.pickup) v *= Math.sin((k + 1) * PI * o.pickup);
      if (o.soft) v /= Math.pow(1 + (F / o.soft) * (F / o.soft), (o.order || 1) / 2);
      if (o.hp) { r = F / o.hp; r *= r; v *= r / Math.sqrt(1 + r * r); }
      if (o.lp) { r = F / o.lp; r *= r; v /= Math.sqrt(1 + r * r); }
      a[k] = v;
    }
    return a;
  }

  /* THE STRING. A delay line one period long, going round through a
     one-pole low-pass (the string losing its top), two all-passes if it
     is stiff (a stiff string's harmonics run sharp), and one more
     all-pass that makes up the fraction of a sample a whole-number delay
     cannot - the same tuning H.ks does, worked out for this loop filter.
       harm    what it starts as (from `harmonics`)
       t1      seconds for the FUNDAMENTAL to fall 60 dB
       th, fh  seconds for a harmonic at fh hertz to fall 60 dB. The
               low-pass's one coefficient is found by halving until the
               loop loses exactly that much more at fh than at f. Above a
               note whose third harmonic is past fh, fh moves up to it.
     Not normalised: the caller mixes strings before it does that. */
  function string(H, harm, f, n, sr, o) {
    var w = PI2 * f / sr, st = H.clamp(o.stiff || 0, 0, 0.1), a = -Math.min(0.8, st * 8),
        fh = Math.min(Math.max(o.fh || 2500, 3 * f), 0.4 * sr), wh = PI2 * fh / sr,
        want = Math.max(0, 60 / o.th - 60 / o.t1) / f,          /* dB a period more at fh than at f */
        lo = 0, hi = 0.995, b = 0, i, out = new Float32Array(n);
    function g(bb, ww) { return (1 - bb) / Math.sqrt(1 - 2 * bb * Math.cos(ww) + bb * bb); }
    for (i = 0; i < 40; i++) {
      b = (lo + hi) / 2;
      if (-20 * Math.log(g(b, wh) / g(b, w)) / Math.LN10 < want) lo = b; else hi = b;
    }
    var lpDelay = Math.atan2(b * Math.sin(w), 1 - b * Math.cos(w)) / w,
        apDelay = a ? (1 - (2 / w) * Math.atan2(a * Math.sin(w), 1 + a * Math.cos(w))) : 0,
        D = sr / f - lpDelay - 2 * apDelay, N = Math.floor(D - 0.2);
    if (N < 2) N = 2;
    var frac = H.clamp(D - N, 0.05, 1.95), C = Math.sin((1 - frac) * w / 2) / Math.sin((1 + frac) * w / 2),
        rho = Math.min(1, Math.pow(10, -3 / (Math.max(0.01, o.t1) * f)) / g(b, w)),
        tb = H.table(harm, f, sr), dl = new Float64Array(N), mean = 0, p = 0, x, y, v, k, fr,
        lp, s1x = 0, s1y = 0, s2x = 0, s2y = 0, tx = 0, ty = 0, c1 = 1 - b;
    for (i = 0; i < N; i++) {                       /* the drawn period, laid along the string */
      x = i * TN / N; k = x | 0; fr = x - k;
      dl[i] = tb[k] + (tb[k + 1] - tb[k]) * fr; mean += dl[i];
    }
    mean /= N;
    for (i = 0; i < N; i++) dl[i] -= mean;
    lp = dl[N - 1];
    for (i = 0; i < n; i++) {
      x = dl[p];
      lp = c1 * x + b * lp;
      if (lp < 1e-30 && lp > -1e-30) lp = 0;
      y = lp * rho;
      if (a) {
        v = a * y + s1x - a * s1y; s1x = y; s1y = v; y = v;
        v = a * y + s2x - a * s2y; s2x = y; s2y = v; y = v;
      }
      v = C * y + tx - C * ty; tx = y; ty = v;
      dl[p] = v;
      out[i] = x;
      if (++p >= N) p = 0;
    }
    return out;
  }

  /* a short burst of noise through one filter, dying away: a nail, a
     pick, a quill, a jack falling back on its felt */
  function burst(H, sr, sec, seed, type, f, q, t60) {
    var n = Math.round(sec * sr);
    return H.decay(H.biquad(H.noise(n, seed), sr, type, f, q), sr, t60 || sec, 0);
  }
  /* THE BODY, KNOCKED. modes = [{ f, a, t60 }]: what the box, the skin or
     the soundboard rings at for a moment when the pluck jolts it. Cosine
     phase would click, so they start at zero and swing. */
  function knock(H, x, sr, modes) {
    var t = 0, k;
    for (k = 0; k < modes.length; k++) if (modes[k].t60 > t) t = modes[k].t60;
    return H.mix(x, H.partials(modes, Math.min(x.length, Math.round(t * 1.2 * sr)), sr), 1, 0);
  }

  /* THE OTHER STRINGS HUM ALONG. A guitar's five idle strings are not
     damped, and any of them that has a harmonic within a quarter-tone of
     one of the note's is shaken through the bridge and goes on sounding
     at ITS pitch - a hair off the note's, so the halo beats slowly. It
     comes up over a tenth of a second and outlasts the note. `open` is
     the tuning in midi; `level` the whole halo against a string at 0.8. */
  function sympathy(H, x, f, sr, open, level) {
    var list = [], i, h, k, F, c, n = x.length, y, up = Math.round(0.1 * sr), e;
    for (i = 0; i < open.length; i++) {
      F = H.hz(open[i]);
      for (h = 1; h <= 6; h++) for (k = 1; k <= 6; k++) {
        c = Math.abs(1200 * Math.log(h * F / (k * f)) / Math.LN2);
        if (c > 25 || (h === 1 && k === 1 && c < 2) || h * F > 5000) continue;
        list.push({ f: h * F, a: (1 - c / 30) / (h * k), t60: 3.2 / Math.sqrt(h), ph: i + h });
      }
    }
    if (!list.length) return x;
    list.sort(function (p, q) { return q.a - p.a; });
    if (list.length > 8) list.length = 8;
    for (e = 0, i = 0; i < list.length; i++) e += list[i].a;
    y = H.partials(list, n, sr);
    for (i = 0; i < up && i < n; i++) y[i] *= i / up;
    return H.mix(x, y, level / Math.max(e, 0.5), 0);
  }

  /* ================================================================
     GERALD - a classical guitar.
     Nylon, and a fingertip with a little nail behind it, over the edge of
     the soundhole. Everything about it is ROUND: the flesh leaves a soft
     corner (nothing much put in above 2.6 kHz), nylon forgets what top
     there was in under half a second, and the cedar box under it blooms
     at 105 Hz (the air in it, breathing through the hole) and 205 Hz (the
     top plate) - so every pluck has a small soft "tun" under it at those
     two pitches whatever note it is. Plucked at 0.22: the fourth and
     fifth harmonics are thin, the ninth is gone. It sounds an octave
     under its page, like every guitar, and the five strings he is not
     playing hum along. A five-in-a-row sparkle is a HARMONIC: the string
     touched at its middle, a bare chime of odd partials.
  ================================================================ */
  var GUITAR = [40, 45, 50, 55, 59, 64];
  Instruments.define('gerald', {
    name: 'classical guitar',
    shift: -12, lo: 40, hi: 88, grid: 2, level: 0.208,
    reverb: { ir: 'room', wet: 0.14 },
    variant: function (role) { return role === 'spark' ? 'harm' : ''; },
    sustain: false, tail: 2.4, damp: null,
    render: function (q, H) {
      var sr = q.sr, hm = q.variant === 'harm',
          a = harmonics(H, q.f, sr, { pick: hm ? 0.5 : 0.22, soft: hm ? 1500 : 2600, order: 2,
                body: [{ f: 105, q: 4, db: 6 }, { f: 205, q: 5, db: 5 }, { f: 400, q: 3, db: 2.5 }, { f: 2900, q: 2.5, db: 2 }] }),
          x = string(H, a, q.f, q.n, sr, { t1: 2.6 * Math.pow(2, -(q.midi - 52) / 30), th: hm ? 0.7 : 0.42, fh: 2500 });
      H.normalize(x, 0.8);
      H.fade(x, sr, 0.004, 0);                                  /* flesh first, then the nail lets go */
      knock(H, x, sr, [{ f: 105, a: 0.085, t60: 0.16 }, { f: 205, a: 0.06, t60: 0.11 }, { f: 410, a: 0.02, t60: 0.06 }]);
      H.mix(x, burst(H, sr, 0.012, q.seed, 'bandpass', 1900, 1.2, 0.008), hm ? 0.02 : 0.045, 0);
      sympathy(H, x, q.f, sr, GUITAR, 0.035);
      return H.normalize(x, 0.8);
    }
  });

  /* ================================================================
     POLLOS - a desert guitar: a steel-bodied slide guitar through a
     small hot amplifier, and the empty country it is played in.
     The other guitar, and its opposite in every number. STEEL, hit with a
     hard pick a few centimetres from the bridge (0.09), heard by a magnet
     that is itself hard by the bridge (0.14): two combs that between them
     keep the top and thin the bottom - the twang. Steel holds its high
     harmonics for seconds and runs them a little sharp.
     THE BODY is metal too: the bridge stands on a spun aluminium cone,
     which honks through its nose near 1 kHz and clanks at its own pitch
     for a moment each time the pick lands. It is what makes the note
     sound like tin and dust instead of wood.
     THE BAR. The left hand holds a steel bar, not a fret. No note starts
     where it is going: every one lands a shade flat and is pulled up in
     a twentieth of a second, every downbeat is slid up to from three
     frets below, and once a note has stood for a moment the bar rocks -
     a slow wide wobble, a fifth of a semitone each way. The bar hisses
     on the windings as it lands.
     THE AMPLIFIER: a small valve amp pushed until it barks (the grit is
     baked in, lopsided, the way a valve clips - it fuzzes the pick and
     cleans up as the note dies), its tremolo throbbing five times a
     second, a spring tank splashing behind it, turned well up.
     THE COUNTRY. One quick slap off the near wall, and then the far one:
     an echo a third of a second out that comes back again and again,
     each time fainter and duller, until it is only haze over the road.
     And under all of it one low string left droning on the key note and
     its fifth, slowly beating against itself - the dark thing under the
     heat. It comes up with the first note and outstays the last.
     The speaker (nothing above 4.8 kHz), the tremolo and the drone are
     live; the cone, the bar, the grit and the echoes are in the note.
  ================================================================ */
  var POLLOS = {
    pick: 0.09, pickup: 0.14,
    cone: [{ f: 420, q: 2.5, db: 2.5 }, { f: 1050, q: 3.5, db: 6.5 }, { f: 2500, q: 3, db: 6 }, { f: 3500, q: 4, db: 2.5 }],
    clank: [{ f: 330, a: 0.05, t60: 0.09 }, { f: 1050, a: 0.045, t60: 0.07 }, { f: 1720, a: 0.02, t60: 0.05 }],
    grit: 0.36, lean: 0.3,                       /* the valve: how hard, how lopsided */
    land: 38, landIn: 0.055,                     /* cents flat as the bar lands, seconds to pull it true */
    rock: 20, rockRate: 4.9, rockFrom: 0.17, rockIn: 0.4,
    slap: 0.115, slapMix: 0.3,                   /* the near wall */
    far: 0.345, farMix: 0.33, farBack: 0.44, farDull: 1700,
    drone: [[1, 0, 0.55], [1, 1, 0.3], [2, 0, 1], [2, -1, 0.55], [3, 0, 0.6], [3, 2, 0.3], [4, 1, 0.3], [6, -1, 0.12]]
  };
  /* THE BAR AND THE VALVE, in one pass over a finished note. The note is
     read back through a delay that moves: growing while the bar is still
     flat of the note (a delay that grows plays slow), then swinging once
     the bar begins to rock. What is read is pushed through the valve - a
     lopsided soft clip, tanh drawn as a ratio of two small polynomials -
     on the way out. `x` is brought to a peak of 0.85 first, so `grit`
     means the same on every note. */
  function barAndValve(x, sr, P) {
    var n = x.length, y = new Float32Array(n), K = Math.LN2 / 1200 * sr, BLK = 32,
        B = P.land * K * P.landIn / 3, A = P.rock * K / (PI2 * P.rockRate),
        k = 1 + 8 * P.grit, b = P.lean * 0.5, pk = 0, i, j, end, t, u, r, d0, d1, d, dd, pos, q, fr, v, g, off, norm;
    function th(z) { return z >= 3 ? 1 : z <= -3 ? -1 : z * (27 + z * z) / (27 + 9 * z * z); }
    function at(tt) {
      u = tt < P.landIn ? 1 - tt / P.landIn : 0;
      r = tt < P.rockFrom ? 0 : tt > P.rockFrom + P.rockIn ? 1 : (tt - P.rockFrom) / P.rockIn;
      return B * (1 - u * u * u) + A * r * (1 - Math.cos(PI2 * P.rockRate * (tt - P.rockFrom)));
    }
    for (i = 0; i < n; i++) { v = x[i]; if (v < 0) v = -v; if (v > pk) pk = v; }
    g = pk > 0 ? 0.85 / pk : 0;
    off = th(k * b); norm = Math.max(Math.abs(th(k * (1 + b)) - off), Math.abs(th(k * (b - 1)) - off)) || 1;
    k *= g; b *= k / g;
    d1 = at(0);
    for (i = 0; i < n; i += BLK) {
      d0 = d1; d1 = at((i + BLK) / sr); dd = (d1 - d0) / BLK; d = d0;
      end = i + BLK < n ? i + BLK : n;
      for (j = i; j < end; j++) {
        pos = j - d; d += dd; q = pos | 0; fr = pos - q;
        v = q + 1 < n ? x[q] + (x[q + 1] - x[q]) * fr : x[n - 1];
        v = k * v + b;
        y[j] = ((v >= 3 ? 1 : v <= -3 ? -1 : v * (27 + v * v) / (27 + 9 * v * v)) - off) / norm;
      }
    }
    return y;
  }
  /* THE COUNTRY: the slap off the near wall, once, and the far wall's
     echo going round and round through a one-pole low-pass, so every
     return is duller than the one before. Comes back at a peak of 0.8. */
  function canyon(x, sr, P) {
    var n = x.length, y = new Float32Array(n), e = new Float32Array(n), D1 = Math.round(P.slap * sr), D2 = Math.round(P.far * sr),
        c = 1 - Math.exp(-PI2 * P.farDull / sr), lp = 0, pk = 0, i, s, v;
    for (i = 0; i < n; i++) {
      s = x[i];
      if (i >= D1) s += P.slapMix * x[i - D1];
      if (i >= D2) { lp += c * (x[i - D2] + P.farBack * e[i - D2] - lp); e[i] = lp; s += P.farMix * lp; }
      y[i] = s;
      if (s < 0) s = -s;
      if (s > pk) pk = s;
    }
    s = pk > 0 ? 0.8 / pk : 0;
    for (i = 0; i < n; i++) y[i] *= s;
    return y;
  }
  Instruments.define('pollos', {
    name: 'desert slide guitar',
    shift: -12, lo: 35, hi: 86, grid: 2, level: 0.1848,
    reverb: { ir: 'spring', wet: 0.46 },
    insert: { filters: [{ type: 'lowpass', f: 4800, q: 0.9 }], trem: { rate: 5.2, depth: 0.45 } },
    /* THE DRONE. A low string on the key note (the loop is made on E and
       played faster or slower to follow the tune), with its octave and
       its fifth, each a pair a hair apart so the whole thing turns over
       slowly. Every sine makes a whole number of turns in the loop, so
       the loop has no seam to hide. */
    bed: { vol: 0.165, hold: 2.4, fade: 1.8, tuned: true, base: 40, dur: 4, render: function (q, H) {
      var n = q.n, T = n / q.sr, x = new Float32Array(n), D = POLLOS.drone, k, i, w, a;
      for (k = 0; k < D.length; k++) {
        w = PI2 * (Math.round(D[k][0] * q.f * T) + D[k][1]) / n; a = D[k][2];
        for (i = 0; i < n; i++) x[i] += a * Math.sin(w * i + k);
      }
      w = PI2 / n;
      for (i = 0; i < n; i++) x[i] *= 0.8 + 0.2 * Math.sin(w * i);
      return H.normalize(x, 0.8);
    } },
    variant: function (role) { return role === 'spark' ? 'harm' : ''; },
    sustain: false, tail: 3.0, damp: null,
    scoop: { semis: -3, time: 0.15, roles: ['lead'] },
    render: function (q, H) {
      var sr = q.sr, hm = q.variant === 'harm', P = POLLOS,
          a = harmonics(H, q.f, sr, { pick: hm ? 0.5 : P.pick, pickup: P.pickup, soft: 6000, order: 1, hp: 95, lp: 5500, body: P.cone }),
          x = string(H, a, q.f, q.n, sr, { t1: 3.8 * Math.pow(2, -(q.midi - 45) / 36), th: 1.7, fh: 3000, stiff: 0.02 });
      H.normalize(x, 0.8);
      H.mix(x, burst(H, sr, 0.004, q.seed, 'highpass', 2500, 0.7, 0.003), 0.12, 0);              /* the pick */
      H.mix(x, burst(H, sr, 0.008, q.seed + 1, 'bandpass', 1400, 1.2, 0.005), 0.06, 0);           /* and its knuckle */
      H.mix(x, burst(H, sr, 0.07, q.seed + 2, 'bandpass', 2900, 2, 0.05), hm ? 0 : 0.022, 0);     /* the bar on the windings */
      knock(H, x, sr, P.clank);
      sympathy(H, x, q.f, sr, GUITAR, 0.03);
      return canyon(barAndValve(x, sr, P), sr, P);
    }
  });

  /* ================================================================
     CAPYBARA - a five-string banjo.
     A banjo is a string standing on a DRUM. The bridge sits on a skin
     pulled tight over a hoop, and a skin is so light that the string
     pours its whole note into it at once: a loud crack, most of it gone
     in a fifteenth of a second, the rest in under a second. That is the
     "plunk", and it is an envelope no guitar has. The skin carries no
     bass at all and has three nasal peaks (600, 1400, 2900 Hz - what
     makes it sound like somebody talking through their nose), it is hit
     with steel fingerpicks hard by the bridge so every harmonic is
     there, and the pluck knocks the head itself, which answers like the
     small drum it is, at its own pitch. On a downbeat the thumb and a
     finger PINCH two strings an octave apart.
  ================================================================ */
  function banjoString(q, H, f, midi, seed) {
    var sr = q.sr, n = q.n, i,
        a = harmonics(H, f, sr, { pick: 0.11, soft: 9000, order: 1, hp: 230,
              body: [{ f: 600, q: 2.5, db: 9 }, { f: 1400, q: 3, db: 7 }, { f: 2900, q: 3, db: 8 }] }),
        x = string(H, a, f, n, sr, { t1: 1.7 * Math.pow(2, -(midi - 60) / 24), th: 1.0, fh: 3000, stiff: 0.012 }),
        k = Math.exp(-1 / (0.065 * sr)), e = 1;
    for (i = 0; i < n; i++) { x[i] *= 0.4 + 0.6 * e; e *= k; }          /* the skin drinks the string */
    H.normalize(x, 0.8);
    H.mix(x, burst(H, sr, 0.003, seed, 'highpass', 3000, 0.7, 0.002), 0.12, 0);     /* a steel pick */
    return x;
  }
  Instruments.define('capybara', {
    name: 'five-string banjo',
    shift: 0, lo: 48, hi: 98, grid: 2, level: 0.577,
    reverb: { ir: 'room', wet: 0.08 },
    variant: function (role) { return role === 'lead' ? 'pinch' : ''; },
    sustain: false, tail: 1.3, damp: null,
    render: function (q, H) {
      var x = banjoString(q, H, q.f, q.midi, q.seed);
      if (q.variant === 'pinch' && q.midi + 12 <= 98) H.mix(x, banjoString(q, H, q.f * 2 * 1.0012, q.midi + 12, q.seed + 5), 0.36, Math.round(0.006 * q.sr));
      knock(H, x, q.sr, [{ f: 285, a: 0.16, t60: 0.07 }, { f: 520, a: 0.10, t60: 0.05 }, { f: 760, a: 0.05, t60: 0.035 }]);
      return H.normalize(x, 0.8);
    }
  });

  /* ================================================================
     DONKEY JOE - a concert harp, and a string section under it.
     THE HARP. Gut, taken near the middle with the pad of a finger: the
     even harmonics are all but missing (pluck a string at its middle and
     there is no way to start a wave with a still point there), the top
     was never put in, and nothing damps it - a harp's note is left to
     ring three seconds into the next ones. Hollow, soft, bell-like, with
     the tall soundboard knocking faintly under each.
     THE SECTION. Six players, four on the note and two an octave under,
     no two of them in tune (a few cents each way, and drifting), each
     with a vibrato of their own speed that only starts once the note has
     stood a moment - nobody shakes a note they have not found yet. A
     bowed string is a sawtooth (the bow grips and slips once a period)
     heard through a small varnished box with peaks near 280, 460, 1100
     and 2700 Hz; the rosin hisses, most at the start of the stroke. They
     come in SLOWLY: on a sixteenth they have barely spoken and the harp
     is alone; under a held note they swell up and stay, and they let go
     over half a second, into the next note. An arpeggio over a pad.
  ================================================================ */
  function bowTable(H, f, sr) {
    var a = H.spectrum(f, sr, 1.0, [{ f: 280, q: 3, db: 5 }, { f: 460, q: 4, db: 4 }, { f: 1100, q: 2, db: 3 }, { f: 2700, q: 2, db: 7 }]), k, r;
    for (k = 0; k < a.length; k++) { r = (k + 1) * f / 4600; r *= r; a[k] /= Math.sqrt(1 + r * r); }
    return H.table(a, f, sr);
  }
  function section(q, H) {
    var sr = q.sr, n = q.n, f = q.f, out = new Float32Array(n), rnd = H.rand(q.seed + 77), K = Math.LN2 / 1200, BLK = 16,
        hi = bowTable(H, f, sr), lo = bowTable(H, f / 2, sr),
        P = [[hi, 1, -10, 1], [hi, 1, -4, 1], [hi, 1, 3, 1], [hi, 1, 11, 1], [lo, 0.5, -6, 0.62], [lo, 0.5, 7, 0.62]],
        p, i, j, end, tb, ph, inc, g, c, t, ramp, rate, depth, vph, on, dr, dph, k, fr, u;
    function R() { return rnd() * 0.5 + 0.5; }
    for (p = 0; p < P.length; p++) {
      tb = P[p][0]; g = P[p][3]; ph = R() * TN;
      rate = 5.0 + 1.1 * R(); depth = 12 + 8 * R(); vph = PI2 * R(); on = 0.16 + 0.18 * R(); dr = 0.25 + 0.45 * R(); dph = PI2 * R();
      for (i = 0; i < n; i += BLK) {
        t = i / sr; ramp = H.clamp((t - on) / 0.4, 0, 1);
        c = P[p][2] + depth * ramp * Math.sin(PI2 * rate * t + vph) + 3 * Math.sin(PI2 * dr * t + dph);
        inc = f * P[p][1] * TN / sr * Math.exp(c * K);
        end = i + BLK < n ? i + BLK : n;
        for (j = i; j < end; j++) {
          k = ph | 0; fr = ph - k;
          out[j] += g * (tb[k] + (tb[k + 1] - tb[k]) * fr);
          ph += inc; if (ph >= TN) ph -= TN;
        }
      }
    }
    H.normalize(out, 0.8);
    /* the rosin: hiss between 2 and 6 kHz, three times as much while the
       bow bites; then the stroke itself, swelling */
    var z = 0, z2 = 0, prev = 0, w, e = 1, ke = Math.exp(-1 / (0.07 * sr)), s = 1, ks = Math.exp(-1 / (0.2 * sr));
    for (i = 0; i < n; i++) {
      w = rnd(); u = w - prev; prev = w;
      z += 0.36 * (u - z); z2 += 0.36 * (z - z2);
      out[i] = (out[i] + z2 * 0.03 * (1 + 2.5 * e)) * (1 - 0.8 * s);
      e *= ke; s *= ks;
    }
    return H.normalize(out, 0.8);
  }
  Instruments.define('donkey', {
    name: 'harp and strings',
    shift: 0, lo: 36, hi: 100, grid: 2, level: 0.134,
    reverb: { ir: 'hall', wet: 0.30 },
    layers: [
      { sustain: false, tail: 2.7, damp: null, level: 1, render: function (q, H) {
        var sr = q.sr,
            a = harmonics(H, q.f, sr, { pick: 0.42, soft: 1900, order: 2, body: [{ f: 190, q: 2, db: 3 }, { f: 320, q: 2, db: 3 }, { f: 900, q: 2, db: 1.5 }] }),
            x = string(H, a, q.f, q.n, sr, { t1: 3.6 * Math.pow(2, -(q.midi - 60) / 36), th: 0.6, fh: 2500 });
        H.normalize(x, 0.8);
        H.fade(x, sr, 0.005, 0);
        knock(H, x, sr, [{ f: 175, a: 0.05, t60: 0.14 }, { f: 330, a: 0.03, t60: 0.09 }]);
        H.mix(x, burst(H, sr, 0.012, q.seed, 'bandpass', 1300, 1, 0.008), 0.03, 0);
        return H.normalize(x, 0.8);
      } },
      { sustain: true, tail: 2.4, attack: 0.09, release: 0.45, legato: 1.0, level: 0.55, render: section }
    ]
  });

  /* ================================================================
     ROLLER - a bass guitar, played with two fingers.
     The only one of the six with no box: a thick wound steel string, a
     magnet under it a fifth of the way from the bridge, an amplifier. Two
     octaves under the page. The finger is fat and soft, so the note
     starts as a THUD (and the string slaps a fret on the way: a tick at
     1.8 kHz); the windings make the string stiff, so its upper harmonics
     run sharp and give it that slightly metallic growl; the amp leans on
     it. Most of a bass is below what a telephone's speaker can make at
     all, so the part of it a phone plays - the "burp" around 700 Hz,
     and the growl above it - is pushed forward on purpose. Each note is
     stopped by the next finger: damped, not left to ring.
  ================================================================ */
  Instruments.define('roller', {
    name: 'bass guitar',
    shift: -24, lo: 28, hi: 67, grid: 2, level: 0.1285,
    reverb: { ir: 'room', wet: 0.03 },
    variant: function (role) { return role === 'spark' ? 'harm' : ''; },
    sustain: false, tail: 2.2, damp: 0.09,
    render: function (q, H) {
      var sr = q.sr, hm = q.variant === 'harm',
          a = harmonics(H, q.f, sr, { pick: hm ? 0.5 : 0.15, pickup: 0.2, soft: 1500, order: 1, lp: 3300,
                body: [{ f: 75, q: 0.8, db: 4 }, { f: 220, q: 1, db: 3 }, { f: 700, q: 1.2, db: 6 }] }),
          x = string(H, a, q.f, q.n, sr, { t1: 5 * Math.pow(2, -(q.midi - 40) / 30), th: 1.1, fh: 1500, stiff: 0.03 });
      H.normalize(x, 0.8);
      H.fade(x, sr, 0.003, 0);
      knock(H, x, sr, [{ f: 62, a: 0.16, t60: 0.07 }]);                                     /* the finger's thud */
      H.mix(x, burst(H, sr, 0.008, q.seed, 'bandpass', 1800, 1.5, 0.005), 0.07, Math.round(0.002 * sr));   /* string on fret */
      x = H.shape(H.normalize(x, 0.85), 0.2, 0.15);
      return H.normalize(x, 0.8);
    }
  });

  /* ================================================================
     MAXIMUS - a harpsichord.
     One key lifts three jacks, and each jack carries a quill past a
     string of its own: two at the written pitch (the "eight-foot"
     choirs, plucked at different points, so one is rounder and one more
     nasal, and never quite in tune with each other) and one an octave
     above (the "four-foot"). The quills are set to let go one after the
     other, a hundredth of a second apart, so the key is not too heavy -
     which is why a harpsichord's attack is a tiny RIP and not a point.
     The strings are thin brass and iron: they buzz with harmonics right
     up to the top and keep them. There is no soft and no loud; the quill
     plucks the same however the key is struck. And when the key comes
     up the jack falls back, the quill clicks past the string again and a
     felt stops it dead: a clack on EVERY release, as much a part of the
     sound as the notes.
  ================================================================ */
  var BOARD = [{ f: 350, q: 2, db: 3 }, { f: 1100, q: 2, db: 2 }, { f: 2300, q: 1.5, db: 5 }, { f: 4200, q: 2, db: 3 }];
  function choir(q, H, f, midi, pick, cents) {
    var ff = f * Math.pow(2, cents / 1200),
        a = harmonics(H, ff, q.sr, { pick: pick, soft: 11000, order: 1, hp: 80, body: BOARD });
    return H.normalize(string(H, a, ff, q.n, q.sr, { t1: 2.6 * Math.pow(2, -(midi - 60) / 30), th: 1.25, fh: 3000, stiff: 0.004 }), 0.8);
  }
  Instruments.define('maximus', {
    name: 'harpsichord',
    shift: 0, lo: 36, hi: 96, grid: 2, level: 0.246,
    reverb: { ir: 'room', wet: 0.16 },
    sustain: false, tail: 2.4, damp: 0.06,
    off: { level: 0.17, tail: 0.06, render: function (q, H) {
      /* the quill ticking back past the string, then the jack on its felt */
      var x = burst(H, q.sr, 0.05, q.seed + 3, 'bandpass', 1500, 1.5, 0.012);
      H.scale(x, 0.5);
      H.mix(x, burst(H, q.sr, 0.04, q.seed + 4, 'bandpass', 420, 1.2, 0.03), 1, Math.round(0.006 * q.sr));
      return H.normalize(x, 0.8);
    } },
    render: function (q, H) {
      var sr = q.sr, x = choir(q, H, q.f, q.midi, 0.10, -0.6);
      H.mix(x, choir(q, H, q.f, q.midi, 0.17, 1.1), 0.7, Math.round(0.009 * sr));
      if (q.midi + 12 <= 108) H.mix(x, choir(q, H, q.f * 2, q.midi + 12, 0.07, 0.8), 0.45, Math.round(0.017 * sr));
      H.mix(x, burst(H, sr, 0.003, q.seed, 'highpass', 2000, 0.7, 0.002), 0.14, 0);
      H.mix(x, burst(H, sr, 0.003, q.seed + 1, 'highpass', 2000, 0.7, 0.002), 0.10, Math.round(0.009 * sr));
      H.mix(x, burst(H, sr, 0.003, q.seed + 2, 'highpass', 3000, 0.7, 0.002), 0.07, Math.round(0.017 * sr));
      H.mix(x, burst(H, sr, 0.02, q.seed + 6, 'bandpass', 380, 1.5, 0.015), 0.05, 0);     /* the key reaching the bottom of its travel */
      return H.normalize(x, 0.8);
    }
  });
}());
