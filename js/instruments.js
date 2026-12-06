/* ------------------------------------------------------------------
   Land of Doodads - THE KEYBOARD'S INSTRUMENTS

   In THE KEYBOARD (6-3, js/keyboard.js) every doodad plays the tune on an
   instrument of its own: Cookie a parlour piano, Gerald a guitar, Crow a
   chapel organ, Billy the noise Billy makes. This file is the machine
   they are all played on; the instruments themselves are RECIPES, one to
   a doodad, in js/voices_*.js, and a doodad nobody has written a recipe
   for simply gets the house's electric piano, as before.

   THE IDEA. Audio3 (js/audio.js) is a blip synth: one oscillator and an
   envelope. A guitar is not an oscillator. So every note here is MADE
   AHEAD OF TIME in plain arithmetic - a plucked string is a delay line
   with a filter in it, a piano a few dozen decaying sines, an oboe one
   period of a wave with its formants drawn in - into a Float32Array,
   kept as an AudioBuffer, and played back with two nodes: a source and a
   gain. Nothing runs on the audio thread but playback, so twenty notes
   ringing cost what twenty blips cost. Only the doodad who is flying has
   his notes made and kept; choosing another throws the last one's away.

   WHAT A RECIPE IS (the whole contract is in the comment over `define`):
   a function `render(q, H)` that returns the samples of ONE note at the
   pitch `q.f`, built only from `q` and the helper library `H` below, with
   seeded noise and no globals - so the very same function runs in node,
   where tools/instruments_render.js times it, tunes it and measures it
   without a browser in sight. Around it, plain numbers say how the note
   is to be played: struck (the buffer is the whole note, perhaps damped
   at the next one) or sustained (held for as long as the note is written
   and then let go), which register it lives in, how loud, which room it
   stands in.

   THE RULES THIS FILE KEEPS
   - It touches nothing at load time: no Audio3, no window, no document.
     Node loads it bare. Everything that needs a context asks for it at
     the moment of use.
   - It plays INTO Audio3's master gain, so M mutes it with everything
     else, and it refuses outright while the sound is off: note(), bass()
     and beat() answer `false`, which is the Keyboard's cue to play the
     note on its own electric piano - whose tone() says nothing when
     muted. `false` always means "not mine: play yours".
   - A note the instrument has not finished making is played from the
     nearest one it has (retuned, within a fifth); with none that near it
     answers false and the house piano covers that one note. So the tune
     never has a hole in it, whatever the machine it runs on.
   - Making notes takes time, and the time is taken where nobody is
     flying: the Keyboard hands this file ten milliseconds a frame while
     GET READY is up, and one note a frame after that (pump).
   - A struck note rings out, as the electric piano's always did. A HELD
     note is another matter - an organ pipe left sounding over the pause
     menu is a bug you can hear - so while anything sustained is sounding
     a watchdog checks that the Keyboard is still calling pulse(), and
     lets go of everything held a quarter of a second after it stops.
   - No maker's name anywhere: the instruments are described by what they
     are, never by who built the famous one.
------------------------------------------------------------------ */
'use strict';

var Instruments = (function () {

  var PI2 = Math.PI * 2;

  /* =============================================================== H
     THE HELPER LIBRARY. Everything a recipe is made of. Every function is
     pure arithmetic on Float32Arrays with the sample rate passed in, so
     node can run it. The ones that MAKE PITCH (partials, table + osc, ks,
     warp) are tested from MIDI 28 to 100 and land within 3 cents
     (tools/instruments_render.js --helpers).

     Which of them write on what they are given: mix, scale, normalize,
     env, decay and fade change `x` in place and hand it back; every
     filter and shaper (biquad, svf, formants, shape, warp, delay, crush)
     returns a NEW array and leaves its input alone.                    */
  var H = {};

  function tanh(v) { if (v > 20) return 1; if (v < -20) return -1; var e = Math.exp(2 * v); return (e - 1) / (e + 1); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  H.hz = function (midi) { return 440 * Math.pow(2, (midi - 69) / 12); };
  H.clamp = clamp;

  /* the only dice a recipe may roll: the same seed is the same note, on
     every machine and in node, so a measurement is a measurement */
  H.rand = function (seed) {
    var a = (seed | 0) || 1;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul ? Math.imul(a ^ a >>> 15, 1 | a) : mul32(a ^ a >>> 15, 1 | a);
      t = t + (Math.imul ? Math.imul(t ^ t >>> 7, 61 | t) : mul32(t ^ t >>> 7, 61 | t)) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 2147483648 - 1;
    };
  };
  function mul32(a, b) {
    var ah = (a >>> 16) & 0xffff, al = a & 0xffff, bh = (b >>> 16) & 0xffff, bl = b & 0xffff;
    return ((al * bl) + (((ah * bl + al * bh) << 16) >>> 0)) | 0;
  }

  H.buf = function (n) { return new Float32Array(Math.max(0, n | 0)); };

  H.noise = function (n, seed) {
    var x = new Float32Array(n), r = H.rand(seed), i;
    for (i = 0; i < n; i++) x[i] = r();
    return x;
  };
  /* pink: white through the usual three-pole approximation of 3 dB an
     octave, scaled so it peaks just under 1 (RMS about 0.23) */
  H.pink = function (n, seed) {
    var x = new Float32Array(n), r = H.rand(seed), i, w, b0 = 0, b1 = 0, b2 = 0;
    for (i = 0; i < n; i++) {
      w = r();
      b0 = 0.99765 * b0 + w * 0.0990460;
      b1 = 0.96300 * b1 + w * 0.2965164;
      b2 = 0.57000 * b2 + w * 1.0526913;
      x[i] = (b0 + b1 + b2 + w * 0.1848) * 0.135;
    }
    return x;
  };
  /* brown: a leaky running sum, 6 dB an octave (peak about 0.9, RMS 0.2) */
  H.brown = function (n, seed) {
    var x = new Float32Array(n), r = H.rand(seed), i, y = 0;
    for (i = 0; i < n; i++) { y = (y + 0.02 * r()) / 1.02; x[i] = y * 3.5; }
    return x;
  };

  H.mix = function (dst, src, gain, atSample) {
    var g = gain === undefined ? 1 : gain, o = atSample | 0, i = o < 0 ? -o : 0, n = Math.min(src.length, dst.length - o);
    for (; i < n; i++) dst[o + i] += src[i] * g;
    return dst;
  };
  H.scale = function (x, g) { for (var i = 0; i < x.length; i++) x[i] *= g; return x; };
  H.peak = function (x) { var p = 0, i, v; for (i = 0; i < x.length; i++) { v = x[i] < 0 ? -x[i] : x[i]; if (v > p) p = v; } return p; };
  H.normalize = function (x, peak) {
    var p = H.peak(x);
    return p > 0 ? H.scale(x, (peak === undefined ? 0.8 : peak) / p) : x;
  };

  /* a control signal drawn through points [[seconds, value], ...]: straight
     lines between them, the first value before the first, the last after */
  H.curve = function (n, sr, pts) {
    var y = new Float32Array(n), k = 0, i, t, a, b;
    if (!pts || !pts.length) return y;
    for (i = 0; i < n; i++) {
      t = i / sr;
      while (k < pts.length - 1 && t >= pts[k + 1][0]) k++;
      a = pts[k]; b = pts[k + 1];
      y[i] = (!b || t <= a[0]) ? a[1] : a[1] + (b[1] - a[1]) * (t - a[0]) / Math.max(1e-9, b[0] - a[0]);
    }
    return y;
  };
  H.env = function (x, sr, pts) {
    var c = H.curve(x.length, sr, pts), i;
    for (i = 0; i < x.length; i++) x[i] *= c[i];
    return x;
  };
  /* an exponential decay that takes `t60` seconds to fall 60 dB, starting
     `fromSec` in (the note is left alone before that) */
  H.decay = function (x, sr, t60, fromSec) {
    var s = Math.max(0, Math.round((fromSec || 0) * sr)), d = Math.pow(10, -3 / (Math.max(1e-4, t60) * sr)), g = 1, i;
    for (i = s; i < x.length; i++) { x[i] *= g; g *= d; }
    return x;
  };
  /* raised-cosine edges */
  H.fade = function (x, sr, inSec, outSec) {
    var n = x.length, a = Math.min(n, Math.round((inSec || 0) * sr)), b = Math.min(n, Math.round((outSec || 0) * sr)), i;
    for (i = 0; i < a; i++) x[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / a);
    for (i = 0; i < b; i++) x[n - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / b);
    return x;
  };
  /* depth * sin, silent until `delaySec` and then let in over `fadeSec`:
     a vibrato that blooms on a held note and is not there on a short one */
  H.lfo = function (n, sr, rate, depth, delaySec, fadeSec, phase) {
    var y = new Float32Array(n), d = delaySec || 0, f = fadeSec || 0, p = phase || 0, w = PI2 * rate / sr, i, t, g;
    for (i = 0; i < n; i++) {
      t = i / sr;
      g = t < d ? 0 : (f > 0 ? Math.min(1, (t - d) / f) : 1);
      y[i] = depth * g * Math.sin(w * i + p);
    }
    return y;
  };

  /* A BANK OF DECAYING SINES: list of { f, a, t60, ph }. Each is a
     two-multiply recursion (y = c y1 - d y2) with the decay folded into
     its coefficients, which is exact - the partial lands on its frequency
     to a hundredth of a cent - and fast enough for a piano's sixty. A
     partial above 0.45 of the sample rate is left out; one with no t60
     does not decay. */
  H.partials = function (list, n, sr) {
    var acc = new Float64Array(n), out = new Float32Array(n), use = [], k, P, w, d, i, m, y,
        a0, a1, b0, b1, c0, c1, e0, e1, ca, da, cb, db, cc, dc, ce, de;
    for (k = 0; k < list.length; k++) {
      P = list[k];
      if (!(P.f > 0) || P.f > sr * 0.45 || !P.a) continue;
      w = PI2 * P.f / sr;
      d = P.t60 > 0 && isFinite(P.t60) ? Math.exp(-6.907755 / (P.t60 * sr)) : 1;
      /* a partial 100 dB down is not there: stop adding it (a piano's top
         partials are gone in half a second of a three-second note) */
      use.push({ c: 2 * Math.cos(w) * d, d: d * d, y0: Math.sin(P.ph || 0) * P.a, y1: Math.sin((P.ph || 0) - w) / d * P.a,
                 m: d < 1 ? Math.min(n, Math.ceil(P.t60 * sr * 100 / 60)) : n });
    }
    /* longest first, then four at a time: four recursions that do not
       wait on each other run in the time of one */
    use.sort(function (p, q) { return q.m - p.m; });
    while (use.length % 4) use.push({ c: 0, d: 0, y0: 0, y1: 0, m: 0 });
    for (k = 0; k < use.length; k += 4) {
      P = use[k]; ca = P.c; da = P.d; a0 = P.y0; a1 = P.y1; m = P.m;
      P = use[k + 1]; cb = P.c; db = P.d; b0 = P.y0; b1 = P.y1;
      P = use[k + 2]; cc = P.c; dc = P.d; c0 = P.y0; c1 = P.y1;
      P = use[k + 3]; ce = P.c; de = P.d; e0 = P.y0; e1 = P.y1;
      for (i = 0; i < m; i++) {
        acc[i] += a0 + b0 + c0 + e0;
        y = ca * a0 - da * a1; a1 = a0; a0 = y;
        y = cb * b0 - db * b1; b1 = b0; b0 = y;
        y = cc * c0 - dc * c1; c1 = c0; c0 = y;
        y = ce * e0 - de * e1; e1 = e0; e0 = y;
      }
    }
    for (i = 0; i < n; i++) out[i] = acc[i];
    return out;
  };

  /* ONE PERIOD OF A WAVE, 2048 points and a guard point, from the
     amplitudes of its harmonics (harm[0] is the fundamental). Built for
     the pitch it will be played at, so nothing above 0.45 of the sample
     rate is ever in it: no aliasing, whatever the note. */
  var TN = 2048;
  function ifftImag(re) {            /* imaginary part of the inverse DFT of a real spectrum: a sum of sines */
    var n = re.length, im = new Float64Array(n), ar = new Float64Array(n), i, j = 0, k, m, t, len, ang, wr, wi, ur, ui, xr, xi, a, b;
    for (i = 0; i < n; i++) ar[i] = re[i];
    for (i = 1; i < n; i++) {
      m = n >> 1;
      while (j & m) { j ^= m; m >>= 1; }
      j |= m;
      if (i < j) { t = ar[i]; ar[i] = ar[j]; ar[j] = t; }
    }
    for (len = 2; len <= n; len <<= 1) {
      ang = PI2 / len; wr = Math.cos(ang); wi = Math.sin(ang);
      for (i = 0; i < n; i += len) {
        ur = 1; ui = 0;
        for (k = 0; k < len / 2; k++) {
          a = i + k; b = a + len / 2;
          xr = ar[b] * ur - im[b] * ui; xi = ar[b] * ui + im[b] * ur;
          ar[b] = ar[a] - xr; im[b] = im[a] - xi; ar[a] += xr; im[a] += xi;
          t = ur * wr - ui * wi; ui = ur * wi + ui * wr; ur = t;
        }
      }
    }
    return im;
  }
  H.table = function (harm, f, sr) {
    var spec = new Float64Array(TN), k, top = Math.min(harm.length, 400, Math.floor(0.45 * sr / Math.max(1, f))), t = new Float32Array(TN + 1), im;
    for (k = 1; k <= top; k++) spec[k] = harm[k - 1] || 0;
    im = ifftImag(spec);
    for (k = 0; k < TN; k++) t[k] = im[k];
    t[TN] = t[0];
    return t;
  };
  /* THE SOURCE AND THE FILTER, in the table. a_n = n^-tilt for the reed or
     the lips, times what the instrument's body does to a partial at n f
     hertz: 1 + the sum of the resonances' gains there. So a formant stays
     at its own frequency whatever note is played, which is exactly what
     makes an oboe an oboe from one end of it to the other.
     formants = [{ f, q, db }]; db is the lift AT the centre. */
  H.spectrum = function (f, sr, tilt, formants, nMax) {
    var top = Math.max(1, Math.min(nMax || 400, Math.floor(0.45 * sr / Math.max(1, f)))), a = [], n, k, fx, F, r, g;
    for (n = 1; n <= top; n++) {
      fx = n * f; F = 1;
      if (formants) for (k = 0; k < formants.length; k++) {
        r = formants[k]; g = Math.pow(10, (r.db || 0) / 20) - 1;
        F += g / Math.sqrt(1 + Math.pow((r.q || 1) * (fx / r.f - r.f / fx), 2));
      }
      a.push(Math.pow(n, -(tilt || 0)) * Math.max(0, F));
    }
    return a;
  };
  /* The wavetable oscillator. o.cents bends the pitch (a number, or a
     curve a sample long: vibrato, a scoop, a reed finding its note);
     o.mixTable + o.mix cross-fade to a second table (a bright attack
     settling into a dark note); o.phase is 0..1. */
  H.osc = function (table, f, n, sr, o) {
    o = o || {};
    var out = new Float32Array(n), inc0 = f * TN / sr, ph = ((o.phase || 0) % 1) * TN, cents = o.cents, cArr = cents && cents.length ? cents : null,
        c0 = cArr ? 0 : (cents || 0), K = Math.LN2 / 1200, t2 = o.mixTable || null, mx = o.mix, mArr = mx && mx.length ? mx : null,
        m0 = mArr ? 0 : (mx || 0), i, x, inc = inc0 * Math.exp(c0 * K), k, fr, a, b, m;
    for (i = 0; i < n; i++) {
      if (cArr) {
        x = (i < cArr.length ? cArr[i] : cArr[cArr.length - 1]) * K;
        inc = inc0 * (x > -0.1 && x < 0.1 ? 1 + x * (1 + x * (0.5 + x * (0.16666667 + x * 0.041666667))) : Math.exp(x));
      }
      k = ph | 0; fr = ph - k;
      a = table[k] + (table[k + 1] - table[k]) * fr;
      if (t2) {
        m = mArr ? (i < mArr.length ? mArr[i] : mArr[mArr.length - 1]) : m0;
        b = t2[k] + (t2[k + 1] - t2[k]) * fr;
        a += (b - a) * m;
      }
      out[i] = a;
      ph += inc;
      while (ph >= TN) ph -= TN;
      while (ph < 0) ph += TN;
    }
    return out;
  };

  /* A PLUCKED STRING (Karplus-Strong, tuned). A delay line one period
     long, fed back through a gentle low-pass: the string loses its top
     first, as a string does. Three things make it an instrument instead
     of a toy:
       - TUNING. A whole number of samples is not a pitch. The loop's
         length is the period LESS the delay of everything else in the
         loop (the low-pass, the stiffness all-passes), each worked out
         exactly at the fundamental, and the fraction left over is made up
         by one more all-pass whose coefficient is solved for that delay
         at that frequency. It lands within a cent from E1 to E7.
       - THE PLUCK. `pick` is where along the string it is plucked (0.5 =
         the middle, hollow, every even harmonic missing; 0.08 = hard by
         the bridge, a twang), `pickLP` how soft the thing plucking it is
         (0 = a quill, 1 = the pad of a thumb).
       - `t60` is honoured at the fundamental whatever `damp` is; `damp`
         only says how much faster the upper harmonics die (0 = steel,
         0.5 = nylon and felt). `stiff` (0..0.1) spreads the partials
         sharp, as a stiff string's are.
     o.excite replaces the seeded noise the string starts from. The result
     is peak-normalised to 0.8.                                         */
  H.ks = function (f, n, sr, o) {
    o = o || {};
    var out = new Float32Array(n), s = o.damp === undefined ? 0.3 : clamp(o.damp, 0, 0.5),
        w = PI2 * f / sr, st = clamp(o.stiff || 0, 0, 0.1), a = -Math.min(0.8, st * 8),
        lpDelay = s > 0 ? Math.atan2(s * Math.sin(w), (1 - s) + s * Math.cos(w)) / w : 0,
        lpGain = Math.sqrt((1 - s) * (1 - s) + s * s + 2 * s * (1 - s) * Math.cos(w)),
        apDelay = a ? (1 - (2 / w) * Math.atan2(a * Math.sin(w), 1 + a * Math.cos(w))) : 0,
        D = sr / f - lpDelay - 2 * apDelay, N = Math.floor(D - 0.2), i;
    if (N < 2) { N = 2; }
    var frac = clamp(D - N, 0.05, 1.95), C = Math.sin((1 - frac) * w / 2) / Math.sin((1 + frac) * w / 2),
        rho = Math.min(1, Math.pow(10, -3 / (Math.max(0.01, o.t60 || 2) * f)) / lpGain),
        dl = new Float64Array(N), ex = new Float64Array(N), r = H.rand(o.seed || 1),
        k = o.pickLP === undefined ? 0.5 : clamp(o.pickLP, 0, 0.98), lp = 0, mean = 0, pp, p = 0, x, y, v,
        x1 = 0, s1x = 0, s1y = 0, s2x = 0, s2y = 0, tx = 0, ty = 0;
    if (o.excite) for (i = 0; i < N; i++) ex[i] = i < o.excite.length ? o.excite[i] : 0;
    else {
      for (i = 0; i < N; i++) ex[i] = r();
      /* twice round, so the one-pole has settled and the loop of noise
         closes on itself without a seam */
      for (i = 0; i < 2 * N; i++) { lp = (1 - k) * ex[i % N] + k * lp; if (i >= N) ex[i - N] = lp; }
    }
    pp = Math.max(1, Math.round(N * clamp(o.pick === undefined ? 0.13 : o.pick, 0.01, 0.5)));
    for (i = 0; i < N; i++) { dl[i] = ex[i] - ex[(i - pp + N) % N]; mean += dl[i]; }
    mean /= N;
    for (i = 0; i < N; i++) dl[i] -= mean;
    for (i = 0; i < n; i++) {
      x = dl[p];
      y = ((1 - s) * x + s * x1) * rho; x1 = x;
      if (a) {
        v = a * y + s1x - a * s1y; s1x = y; s1y = v; y = v;
        v = a * y + s2x - a * s2y; s2x = y; s2y = v; y = v;
      }
      v = C * y + tx - C * ty; tx = y; ty = v;
      dl[p] = v;
      out[i] = x;
      if (++p >= N) p = 0;
    }
    return H.normalize(out, 0.8);
  };

  /* A BIQUAD (the cookbook's): lowpass, highpass, bandpass (0 dB at the
     centre), peaking, notch, lowshelf, highshelf. Returns a new array. */
  H.biquad = function (x, sr, type, f, q, db) {
    var w = PI2 * clamp(f, 1, sr * 0.49) / sr, cs = Math.cos(w), sn = Math.sin(w), Q = q || 0.7071, al = sn / (2 * Q),
        A = Math.pow(10, (db || 0) / 40), b0, b1, b2, a0, a1, a2, sq;
    if (type === 'lowpass') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else if (type === 'highpass') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else if (type === 'bandpass') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else if (type === 'notch') { b0 = 1; b1 = -2 * cs; b2 = 1; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
    else if (type === 'peaking') { b0 = 1 + al * A; b1 = -2 * cs; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cs; a2 = 1 - al / A; }
    else if (type === 'lowshelf') {
      sq = 2 * Math.sqrt(A) * al;
      b0 = A * ((A + 1) - (A - 1) * cs + sq); b1 = 2 * A * ((A - 1) - (A + 1) * cs); b2 = A * ((A + 1) - (A - 1) * cs - sq);
      a0 = (A + 1) + (A - 1) * cs + sq; a1 = -2 * ((A - 1) + (A + 1) * cs); a2 = (A + 1) + (A - 1) * cs - sq;
    } else if (type === 'highshelf') {
      sq = 2 * Math.sqrt(A) * al;
      b0 = A * ((A + 1) + (A - 1) * cs + sq); b1 = -2 * A * ((A - 1) + (A + 1) * cs); b2 = A * ((A + 1) + (A - 1) * cs - sq);
      a0 = (A + 1) - (A - 1) * cs + sq; a1 = 2 * ((A - 1) - (A + 1) * cs); a2 = (A + 1) - (A - 1) * cs - sq;
    } else { b0 = 1; b1 = 0; b2 = 0; a0 = 1; a1 = 0; a2 = 0; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
    var y = new Float32Array(x.length), x1 = 0, x2 = 0, y1 = 0, y2 = 0, i, v, u;
    for (i = 0; i < x.length; i++) {
      u = x[i];
      v = b0 * u + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      if (v < 1e-30 && v > -1e-30) v = 0;
      x2 = x1; x1 = u; y2 = y1; y1 = v; y[i] = v;
    }
    return y;
  };

  /* A FILTER THAT MOVES. `fc` is a number or a curve a sample long - a
     mouth opening, hands cupped round a harmonica, a wah. It is the
     trapezoidal state-variable filter, which stays in tune and stays
     stable however fast it is swept; the cutoff is read every sixteenth
     sample, which is 3 kHz and faster than any mouth. Types: lowpass,
     highpass, bandpass (0 dB at the centre), notch. */
  H.svf = function (x, sr, type, fc, q) {
    var y = new Float32Array(x.length), arr = fc && fc.length ? fc : null, k = 1 / (q || 0.7071), g = 0, a1 = 0, a2 = 0, a3 = 0,
        ic1 = 0, ic2 = 0, v1, v2, v3, i, u, mode = type === 'lowpass' ? 0 : type === 'highpass' ? 1 : type === 'notch' ? 3 : 2;
    function set(f) { g = Math.tan(Math.PI * clamp(f, 5, sr * 0.45) / sr); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; }
    if (!arr) set(fc);
    for (i = 0; i < x.length; i++) {
      if (arr && !(i & 15)) set(i < arr.length ? arr[i] : arr[arr.length - 1]);
      u = x[i];
      v3 = u - ic2; v1 = a1 * ic1 + a2 * v3; v2 = ic2 + a2 * ic1 + a3 * v3;
      ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2;
      if (ic1 < 1e-30 && ic1 > -1e-30) ic1 = 0;
      if (ic2 < 1e-30 && ic2 > -1e-30) ic2 = 0;
      y[i] = mode === 0 ? v2 : mode === 1 ? u - k * v1 - v2 : mode === 3 ? u - k * v1 : k * v1;
    }
    return y;
  };
  /* resonances side by side: `dry` of the input plus each band-pass at its
     own gain (db, 0 if left out). list = [{ f, q, db }] */
  H.formants = function (x, sr, list, dry) {
    var y = new Float32Array(x.length), i, k, b, g;
    if (dry) for (i = 0; i < x.length; i++) y[i] = x[i] * dry;
    for (k = 0; k < list.length; k++) {
      b = H.biquad(x, sr, 'bandpass', list[k].f, list[k].q || 2, 0);
      g = Math.pow(10, (list[k].db || 0) / 20);
      for (i = 0; i < x.length; i++) y[i] += b[i] * g;
    }
    return y;
  };
  /* GRIT. tanh(k x), k = 1 + 8 drive, scaled so a full-scale input still
     peaks at 1; `asym` (0..1) leans it to one side, which is where a
     valve's even harmonics come from. The quieter the signal the cleaner
     it stays, as with the real thing: drive what is near full scale. */
  function shaper(drive, asym) {
    var k = 1 + 8 * clamp(drive || 0, 0, 1), b = (asym || 0) * 0.5, off = tanh(k * b),
        norm = Math.max(Math.abs(tanh(k * (1 + b)) - off), Math.abs(tanh(k * (-1 + b)) - off)) || 1;
    return function (v) { return (tanh(k * (v + b)) - off) / norm; };
  }
  H.shape = function (x, drive, asym) {
    var y = new Float32Array(x.length), f = shaper(drive, asym), i;
    for (i = 0; i < x.length; i++) y[i] = f(x[i]);
    return y;
  };
  /* PLAYING IT AT ANOTHER SPEED. `semis` (a number or a curve) is how far
     to shift the pitch; o.speed (a number or a curve, and it may go
     NEGATIVE) replaces it with a tape speed outright - a record dragged
     back and forth under the needle. o.n is how many samples to make
     (the input's own length if left out), o.start where on the tape to
     begin, in seconds. Past either end of the tape there is silence. */
  H.warp = function (x, sr, semis, o) {
    o = o || {};
    var n = o.n || x.length, y = new Float32Array(n), pos = (o.start || 0) * sr, sp = o.speed, spArr = sp && sp.length ? sp : null,
        seArr = semis && semis.length ? semis : null, r0 = sp !== undefined && !spArr ? sp : Math.pow(2, (seArr ? 0 : (semis || 0)) / 12),
        L = x.length, i, k, fr, xm, x0, x1, x2, c1, c2, c3, r = r0;
    for (i = 0; i < n; i++) {
      k = Math.floor(pos); fr = pos - k;
      if (k >= 0 && k < L - 1) {
        xm = k > 0 ? x[k - 1] : x[k]; x0 = x[k]; x1 = x[k + 1]; x2 = k + 2 < L ? x[k + 2] : x1;
        c1 = 0.5 * (x1 - xm); c2 = xm - 2.5 * x0 + 2 * x1 - 0.5 * x2; c3 = 0.5 * (x2 - xm) + 1.5 * (x0 - x1);
        y[i] = ((c3 * fr + c2) * fr + c1) * fr + x0;
      }
      if (spArr) r = i < spArr.length ? spArr[i] : spArr[spArr.length - 1];
      else if (seArr) r = Math.exp((i < seArr.length ? seArr[i] : seArr[seArr.length - 1]) * 0.057762265);
      pos += r;
    }
    return y;
  };
  /* an echo: the input plus `mix` of itself `sec` late, each echo fed
     back at `feedback` */
  H.delay = function (x, sr, sec, feedback, mix) {
    var D = Math.max(1, Math.round(sec * sr)), n = x.length, d = new Float32Array(n), y = new Float32Array(n), fb = feedback || 0,
        m = mix === undefined ? 0.5 : mix, i;
    for (i = 0; i < n; i++) {
      d[i] = i >= D ? x[i - D] + fb * d[i - D] : 0;
      y[i] = x[i] + m * d[i];
    }
    return y;
  };
  /* LO-FI: held down to `toRate` samples a second and rounded to `bits`
     bits, the way an early sampler heard the world */
  H.crush = function (x, sr, toRate, bits) {
    var y = new Float32Array(x.length), step = sr / Math.max(100, toRate || sr), acc = step, hold = 0, q = Math.pow(2, (bits || 8) - 1), i;
    for (i = 0; i < x.length; i++) {
      if (acc >= step) { acc -= step; hold = Math.round(x[i] * q) / q; }
      acc += 1;
      y[i] = hold;
    }
    return y;
  };

  /* THE ROOMS. An impulse response is a room clapped in once: play a dry
     note through it and the note is standing in that room. These four
     are drawn, not recorded - decaying noise, with the first few echoes
     put in by hand - from a fixed seed, left and right from different
     dice so the room has width. Each is scaled to unit energy, so a
     recipe's `wet` means the same amount of room whichever room it is.
       room    a parlour: under half a second, six early echoes
       hall    a concert hall: 1.8 s, the top of it dying first
       chapel  stone: 3.4 s, a long gap before it answers, dark
       spring  a guitar amplifier's spring tank: forty echoes, every one
               of them a little falling chirp - the "boing"            */
  function irChannel(kind, sr, ch) {
    var seed = 9001 + ch * 131, r = H.rand(seed + 7), T, pre, len, x, i, k, t, a, b, n;
    function tail(t60, lpHz, seedK, from, build) {
      var m = H.noise(len, seed + seedK), d = Math.pow(10, -3 / (t60 * sr)), g = 1, j, s0 = Math.round(from * sr), bl = Math.round((build || 0.002) * sr);
      for (j = 0; j < len; j++) {
        if (j < s0) { m[j] = 0; continue; }
        m[j] *= g * (j - s0 < bl ? (j - s0) / bl : 1);
        g *= d;
      }
      return H.biquad(m, sr, 'lowpass', lpHz, 0.7);
    }
    function taps(count, t0, t1, amp) {
      for (k = 0; k < count; k++) {
        t = t0 + (t1 - t0) * ((k + 0.3 + 0.5 * (r() * 0.5 + 0.5)) / count);
        x[Math.round(t * sr)] += amp * (1 - 0.6 * k / count) * (r() < 0 ? -1 : 1);
      }
    }
    if (kind === 'hall') {
      pre = 0.018; len = Math.round(2.1 * sr);
      x = tail(1.1, 5000, 1, pre, 0.01); H.mix(x, tail(1.8, 2500, 2, pre, 0.03), 0.8, 0);
      taps(5, 0.006, pre + 0.04, 0.5);
    } else if (kind === 'chapel') {
      pre = 0.035; len = Math.round(3.7 * sr);
      x = tail(2.2, 3500, 1, pre, 0.04); H.mix(x, tail(3.4, 1500, 2, pre, 0.08), 0.9, 0);
      taps(8, 0.020, 0.110, 0.45);
      x = H.biquad(x, sr, 'lowpass', 5000, 0.7);
    } else if (kind === 'spring') {
      len = Math.round(1.8 * sr); x = new Float32Array(len);
      n = Math.round(0.022 * sr);
      for (k = 1; k <= 40; k++) {
        T = k <= 20 ? 0.031 * k : 0.047 * (k - 20);
        T += ch * 0.0007 + 0.0015 * (r() * 0.5 + 0.5);
        a = Math.pow(10, -3 * T / 1.6) * (0.7 + 0.3 * (r() * 0.5 + 0.5)) * (k % 2 ? 1 : -1);
        b = 0;
        for (i = 0; i < n; i++) {
          t = i / n;
          b += PI2 * (4000 * Math.pow(0.1, t)) / sr;             /* 4 kHz falling to 400 Hz */
          if (Math.round(T * sr) + i < len) x[Math.round(T * sr) + i] += a * Math.sin(b) * (0.5 - 0.5 * Math.cos(PI2 * t));
        }
      }
      H.mix(x, tail(1.6, 1200, 3, 0.02, 0.05), 0.12, 0);
      x = H.biquad(H.biquad(x, sr, 'highpass', 250, 0.7), sr, 'lowpass', 4200, 0.7);
    } else {                                                      /* room */
      len = Math.round(0.5 * sr);
      x = tail(0.45, 6000, 1, 0.001, 0.003);
      taps(6, 0.003, 0.025, 0.7);
      x = H.biquad(x, sr, 'lowpass', 6000, 0.7);
    }
    H.fade(x, sr, 0, 0.03);
    var e = 0;
    for (i = 0; i < x.length; i++) e += x[i] * x[i];
    return H.scale(x, e > 0 ? 1 / Math.sqrt(e) : 0);
  }
  H.ir = function (kind, sr) { return [irChannel(kind, sr, 0), irChannel(kind, sr, 1)]; };

  /* ========================================================= REGISTRY */
  var VOICES = {}, ORDER = [];
  var att = null;               /* attach(): a context and an output of the tests' own */
  var cur = null;               /* the voice in use: its notes, its effects, what is sounding */
  var tonicPc = 0;              /* the key of the tune being played, for a tuned bed */
  var fed = {};                 /* feed(): a recording handed over as bare samples (node) */
  var MELODY = { lead: 1, note: 1, hum: 1, canon: 1 };
  var LIVE_MAX = 28;            /* sources sounding at once; the 29th retires the oldest */
  var lastPulse = 0, timer = null;

  function say(msg) { if (typeof console !== 'undefined' && console.warn) console.warn('Instruments: ' + msg); }
  function clock() { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : +new Date(); }
  function A3() { return typeof Audio3 !== 'undefined' ? Audio3 : null; }
  function context() { var a = A3(); return att ? att.ctx : (a && a.context ? a.context() : null); }
  function output() { var a = A3(); return att ? att.out : (a && a.output ? a.output() : null); }
  function isMuted() {
    var a = A3();
    if (att && att.opts.muted) return !!att.opts.muted();
    return !!(a && a.isMuted && a.isMuted());
  }
  function recording(name) {
    var a = A3();
    if (att && att.opts.buffer) return att.opts.buffer(name);
    return a && a.buffer ? a.buffer(name) : null;
  }

  /* A RECIPE.
       Instruments.define('gerald', {
         name: 'classical guitar',          for the audition page
         shift: -12, lo: 40, hi: 88,        the register, in SOUNDING midi: what is asked for is moved by
                                            `shift`, then folded an octave at a time into lo..hi
         grid: 2,                           notes are made only at every `grid`th semitone and the ones
                                            between played a semitone fast or slow (1 = every pitch)
         level: 1.0,                        calibrated so the standard phrase reads -35.2 LUFS
         reverb: { ir: 'room', wet: 0.14 }, or null. ir: room | hall | chapel | spring
         insert: { filters: [{ type, f, q, gain }], drive: 0..1, wow: { rate, cents, rate2, cents2 },
                   trem: { rate, depth } }, what the whole voice is played THROUGH, live
         bed: { render: function (q, H), vol, hold, fade, tuned, base },   a loop under the notes
         variant: function (role) { return ''; },   a different buffer for some roles ('harm' for a spark)
         EITHER one layer, written flat:
         sustain: false,                    false = struck: the buffer is the whole note
         tail: 2.4,                         seconds of buffer asked for (q.dur)
         damp: null,                        struck: seconds to die away at the next note, or null to ring
         attack: 0, release: 0.08, legato: 0.92, minGate: 0.07,            sustained
         scoop: { semis, time, roles }, porta: seconds, fall: { semis, time, minGate },
         skip: { under, offset }, off: { render, level, tail },
         render: function (q, H) { return Float32Array; },
         OR layers: [{ the same fields, + level, shift (added to the voice's), roles: [...], send }, ...]
         bass: { render, tail, level, damp, sustain, attack, release, hold, send, lo, hi },
         beat: { render, tail, level, send }            q.str is 1, 2 or 3
       });
     q = { midi, f, sr, dur, n, role, variant, seed, str }. A buffer is
     kept per PITCH AND VARIANT, never per role, so a render that wants
     to differ by role must do it through `variant`.

     The gain of a note is (vol / 0.17) * level * layer.level, nothing
     hidden: 0.17 is what the Keyboard gives a plank's own note. A bass
     bar is the same sum with the part's level; a beat is level *
     part.level (the Keyboard's tick has no volume of its own to pass).

     A recording played as an instrument is a recipe too:
       { sample: 'hurm', notes: [{ at, len, f0, sharp, pen }], shift, level, reverb }
     and js/voices_billy.js is the one there is.                        */
  function define(id, recipe) {
    if (VOICES[id]) { say('"' + id + '" is taken'); return false; }
    if (!recipe || !(recipe.render || recipe.layers || recipe.sample)) { say('"' + id + '" has nothing to play'); return false; }
    var V = { id: id, recipe: recipe, layers: recipe.layers || [recipe], flat: !recipe.layers, warned: false };
    if (recipe.sample) {
      V.refs = []; V.minRef = 1e9; V.maxRef = -1e9;
      for (var i = 0; i < recipe.notes.length; i++) {
        var ref = 69 + 12 * Math.log(recipe.notes[i].f0 / 440) / Math.LN2 + (recipe.notes[i].sharp || 0) / 100;
        V.refs.push(ref);
        if (ref < V.minRef) V.minRef = ref;
        if (ref > V.maxRef) V.maxRef = ref;
      }
    }
    VOICES[id] = V; ORDER.push(id);
    return true;
  }
  function has(id) { return !!VOICES[id]; }
  function list() { return ORDER.slice(); }
  function info(id) { return VOICES[id] ? VOICES[id].recipe : null; }

  function num(v, d) { return v === undefined || v === null ? d : v; }
  function levelOf(V) { return num(V.recipe.level, 1); }
  function gridOf(V) { return Math.max(1, V.recipe.grid || 2); }
  function tailOf(L) { return L.tail || (L.sustain ? 2.6 : 2.0); }
  /* where a note asked for at `midi` actually sounds on this layer */
  function sounding(V, L, midi) {
    var m = midi + (V.recipe.shift || 0) + (!V.flat && L.shift ? L.shift : 0),
        lo = num(L.lo, num(V.recipe.lo, 0)), hi = num(L.hi, num(V.recipe.hi, 127));
    while (m > hi) m -= 12;
    while (m < lo) m += 12;
    return m;
  }
  function variantOf(V, role) { return (V.recipe.variant && V.recipe.variant(role)) || ''; }
  function plays(L, role) {
    if (!L.roles) return true;
    for (var i = 0; i < L.roles.length; i++) if (L.roles[i] === role) return true;
    return false;
  }
  function hash(s) {
    var h = 2166136261, i;
    for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) | 0; }
    return (h >>> 1) || 1;
  }

  /* ----------------------------------------------------- making a note
     An ITEM names one buffer: a layer's note at a pitch on the grid in a
     variant, a bass note, a beat, a layer's key-up, the bed. make() calls
     the recipe and then does the four things no recipe should have to
     remember: anything that is not a number becomes silence (and the
     console is told, once a voice), the standing offset is taken out, the
     first two-thirds of a millisecond and the last thirty are faded so no
     buffer can start or stop on a click, and a tail that has decayed into
     denormals is flushed to true zero.                                 */
  function itemKey(it) {
    return it.kind === 'layer' ? it.li + '|' + it.g + '|' + it.variant :
           it.kind === 'bass' ? 'bass|' + it.g :
           it.kind === 'beat' ? 'beat|' + it.str :
           it.kind === 'off' ? 'off|' + it.li : it.kind;
  }
  function finish(x, n, sr, V, loop) {
    if (!x || !x.length) return new Float32Array(1);
    if (x.length > n) x = new Float32Array(x.subarray(0, n));
    var len = x.length, i, v, bad = 0, x1 = 0, y1 = 0, R = 1 - PI2 * 8 / sr, a, b;
    for (i = 0; i < len; i++) { v = x[i]; if (!(v === v) || v === Infinity || v === -Infinity) { x[i] = 0; bad++; } }
    if (bad && !V.warned) { V.warned = true; say('"' + V.id + '" rendered ' + bad + ' samples that are not numbers'); }
    if (loop) return x;                       /* a bed is a seamless loop: its ends are its own business */
    for (i = 0; i < len; i++) { v = x[i] - x1 + R * y1; x1 = x[i]; y1 = v; x[i] = v; }
    a = Math.min(len, Math.max(1, Math.round(0.0007 * sr))); b = Math.min(len, Math.round(0.030 * sr));
    for (i = 0; i < a; i++) x[i] *= i / a;
    for (i = 0; i < b; i++) x[len - 1 - i] *= i / b;
    for (i = 0; i < len; i++) if (x[i] < 1e-15 && x[i] > -1e-15) x[i] = 0;
    return x;
  }
  function make(V, it, sr) {
    var R = V.recipe, L, P, q = { sr: sr, role: it.role || 'note', variant: it.variant || '', str: it.str || 0 }, fn, t0 = clock(), x;
    if (it.kind === 'layer') { L = V.layers[it.li]; q.midi = it.g; q.dur = tailOf(L); fn = L.render; }
    else if (it.kind === 'bass') { P = R.bass; q.midi = it.g; q.dur = tailOf(P); q.role = 'bass'; fn = P.render; }
    else if (it.kind === 'beat') { P = R.beat; q.midi = 0; q.dur = P.tail || 0.5; q.role = 'beat'; fn = P.render; }
    else if (it.kind === 'off') { P = V.layers[it.li].off; q.midi = 60; q.dur = P.tail || 0.25; q.role = 'off'; fn = P.render; }
    else { P = R.bed; q.midi = num(P.base, 36); q.dur = P.dur || 4; q.role = 'bed'; fn = P.render; }
    q.f = q.midi ? H.hz(q.midi) : 0;
    q.n = Math.round(q.dur * sr);
    q.seed = hash(V.id + '|' + itemKey(it));
    x = finish(fn(q, H), q.n, sr, V, it.kind === 'bed');
    it.ms = clock() - t0;
    return x;
  }

  /* ---------------------------------------------- how a note is shaped
     One place works out the envelope, for the live player and for the
     tests alike. `ring` is how long the buffer can sound at the speed it
     is being played. What comes back, in seconds from the note's start:
       attack   the gain's rise (never under 2 ms: that is the declick)
       gate     when it is let go (null: never - a struck note ringing)
       tau      the time constant of the letting go
       stop     when the source is stopped
       offset   how far into the buffer it starts (skip)               */
  function shapeOf(L, role, len, rate, bufDur) {
    var sh = { attack: Math.max(0.002, L.attack || 0), gate: null, tau: 0, stop: 0, offset: 0 }, ln, rel, ring;
    if (!L.sustain) {
      ring = bufDur / rate;
      if (role === 'air') { sh.gate = len > 0 ? len : 0.18; sh.tau = 0.02; sh.stop = sh.gate + 0.12; }
      else if (L.damp && MELODY[role] && len > 0) { sh.gate = Math.max(len, 0.06); sh.tau = L.damp / 3; sh.stop = sh.gate + L.damp * 2; }
      if (sh.gate === null || sh.gate >= ring) { sh.gate = null; sh.stop = ring; }
      else if (sh.stop > ring) sh.stop = ring;
      return sh;
    }
    ln = len > 0 ? len : 0.5; rel = num(L.release, 0.08);
    sh.gate = (role === 'spark' || role === 'demo') ? Math.min(ln, 0.22) :
              role === 'air' ? ln :
              clamp(ln * num(L.legato, 0.92), num(L.minGate, 0.07), Math.max(0.07, tailOf(L) - rel));
    if (L.skip && sh.gate < L.skip.under) sh.offset = L.skip.offset || 0;
    ring = (bufDur - sh.offset) / rate;
    sh.gate = Math.max(0.02, Math.min(sh.gate, ring - rel));
    sh.tau = rel / 3;
    sh.stop = Math.min(sh.gate + rel * 2, ring);
    return sh;
  }

  /* ----------------------------------------- Billy: which noise to use
     A recording cannot be re-made at another pitch, only played faster
     or slower, and a voice played far from where it was sung stops being
     that voice. So: find the noise whose TRUE pitch (from its measured
     f0, never from the key it was meant to answer) is nearest under the
     note wanted - pitching up a little is kinder than slowing down, so
     down counts half as much again - and if the note is out of reach of
     all of them, fold it an octave at a time until it is not. A sparkle
     may be pushed further (a chipmunk hurm is the joke landing). Among
     takes that are as good as each other, the one used longest ago is
     taken, so two notes in a row are not the same recording twice.     */
  function pickTake(V, T, role, used) {
    var R = V.recipe, lo = num(R.capLo, -4), cap = (MELODY[role] || role === 'rest') ? num(R.capHi, 8) : num(R.capSpark, 14),
        best = -1, bc = 1e9, i, d, c, ok;
    while (T > V.maxRef + cap) T -= 12;
    while (T < V.minRef + lo) T += 12;
    for (i = 0; i < V.refs.length; i++) {
      d = T - V.refs[i]; ok = d >= lo && d <= cap;
      c = (d >= 0 ? d : 1.5 * -d) + (R.notes[i].pen || 0) + (ok ? 0 : 100);
      if (c < bc) { bc = c; best = i; }
    }
    if (used) for (i = 0; i < V.refs.length; i++) {
      d = T - V.refs[i]; ok = d >= lo && d <= cap;
      c = (d >= 0 ? d : 1.5 * -d) + (R.notes[i].pen || 0) + (ok ? 0 : 100);
      if (c <= bc + 0.3 && (used[i] || 0) < (used[best] || 0)) best = i;
    }
    return { i: best, T: T, d: T - V.refs[best] };
  }
  function sampleShape(V, role, len, rate, take) {
    var R = V.recipe, ln = len > 0 ? len : 0.5, rel = num(R.release, 0.05),
        offset = ln < num(R.skipUnder, 0.25) ? num(R.skipOffset, 0.07) : 0, ring = (take.len - offset) / rate,
        gate = (role === 'spark' || role === 'demo') ? Math.min(ln, 0.22) : role === 'air' ? ln : ln * 0.95;
    gate = Math.max(0.03, Math.min(gate, ring - rel));
    return { attack: 0.004, gate: gate, tau: rel / 3, stop: gate + rel * 2, offset: offset, span: take.len - offset + 0.06 };
  }

  /* =========================================================== IN USE */
  function fresh(id) {
    return { id: id, V: VOICES[id], ctx: null, cache: {}, have: {}, queue: [], queued: {}, graph: null, live: [], dying: [],
             bed: null, bedEnd: 0, last: {}, used: {}, uses: 0, throat: null };
  }
  /* one thing sounding: the source, its gain, when it will have ended,
     and whether it is HELD (which is what the watchdog cares about) */
  function fadeParam(p, t, tau) {
    try {
      if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else p.cancelScheduledValues(t);
      p.setTargetAtTime(0, t, tau);
    } catch (e) {}
  }
  function drop(rec) {
    try { rec.g.disconnect(); } catch (e) {}
    try { rec.src.disconnect(); } catch (e2) {}
  }
  function retire(rec, now, sec) {
    if (rec.t0 > now + 0.001) {                      /* not begun: it never will */
      try { rec.g.gain.cancelScheduledValues(0); rec.g.gain.setValueAtTime(0, 0); } catch (e) {}
      try { rec.src.stop(0); } catch (e2) {}
      rec.end = now;
    } else {
      fadeParam(rec.g.gain, now, sec / 3);
      try { rec.src.stop(now + sec * 2 + 0.01); } catch (e3) {}
      rec.end = Math.min(rec.end, now + sec * 2 + 0.02);
    }
    rec.held = false;
  }
  function prune(now) {
    if (!cur) return;
    var i;
    for (i = cur.live.length - 1; i >= 0; i--) if (cur.live[i].end <= now) { drop(cur.live[i]); cur.live.splice(i, 1); }
    for (i = cur.dying.length - 1; i >= 0; i--) if (cur.dying[i].end <= now) { drop(cur.dying[i]); cur.dying.splice(i, 1); }
    if (cur.bed && cur.bedEnd <= now) stopBed(now, 0.02);
  }
  function anyHeld(now) {
    if (!cur) return false;
    if (cur.bed) return true;
    for (var i = 0; i < cur.live.length; i++) if (cur.live[i].held && cur.live[i].end > now) return true;
    return false;
  }
  function stopBed(now, sec) {
    if (!cur || !cur.bed) return;
    var b = cur.bed;
    fadeParam(b.g.gain, now, sec / 3);
    try { b.src.stop(now + sec * 2 + 0.02); } catch (e) {}
    cur.dying.push({ src: b.src, g: b.g, t0: 0, end: now + sec * 2 + 0.05, held: false });   /* so it is unplugged when it has gone */
    cur.bed = null;
  }

  /* THE WATCHDOG. See the head of the file. One interval, only while
     something is held; it lets go of it all a quarter of a second after
     the Keyboard stops calling pulse(), and stops itself when there is
     nothing held left to watch. */
  function watch() {
    if (timer || (att && att.opts.watchdog === false) || typeof setInterval === 'undefined') return;
    lastPulse = clock();
    timer = setInterval(function () {
      var ctx = cur && cur.ctx, now = ctx ? ctx.currentTime : 0;
      prune(now);
      if (!anyHeld(now)) { clearInterval(timer); timer = null; return; }
      if (clock() - lastPulse > 250) hush(0.06);
    }, 100);
  }
  function pulse() { lastPulse = clock(); }

  /* Everything HELD is let go over `sec`: sustained notes and the bed.
     Struck notes are left to ring, as the electric piano's always were -
     unless `all` is true, which is for changing instrument and for the
     audition page's STOP. */
  function hush(sec, all) {
    if (!cur || !cur.ctx) return;
    var now = cur.ctx.currentTime, s = sec > 0 ? sec : 0.06, i, rec;
    for (i = 0; i < cur.live.length; i++) {
      rec = cur.live[i];
      if ((all || rec.held) && rec.end > now) retire(rec, now, s);
    }
    stopBed(now, s);
    cur.throat = null;
  }

  /* ------------------------------------------------------- the graph
       note: source -> gain --+
       bed:  source -> gain --+--> in -> [filters -> drive -> wow -> trem] -> post
       post -> OUT (dry)          post -> send(wet) -> convolver -> OUT
       a part with send: false:   gain -> direct -> OUT   (no insert, no room)
     Built once for the voice in use and unplugged whole when another is
     chosen.                                                            */
  var irFor = null, irBufs = {};
  function irBuffer(ctx, kind) {
    if (irFor !== ctx) { irFor = ctx; irBufs = {}; }
    if (!irBufs[kind]) {
      var lr = H.ir(kind, ctx.sampleRate), b = ctx.createBuffer(2, lr[0].length, ctx.sampleRate);
      b.getChannelData(0).set(lr[0]); b.getChannelData(1).set(lr[1].length === lr[0].length ? lr[1] : lr[1].subarray(0, lr[0].length));
      irBufs[kind] = b;
    }
    return irBufs[kind];
  }
  function build(c) {
    var ctx = c.ctx, out = output(), R = c.V.recipe, I = R.insert || {}, G = { nodes: [], oscs: [] }, at, i, f, n, o, g, lv = levelOf(c.V) || 1;
    function node(x) { G.nodes.push(x); return x; }
    function lfo(rate, depth, param) {
      o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = rate;
      g = node(ctx.createGain()); g.gain.value = depth;
      o.connect(g); g.connect(param); o.start(0);
      G.oscs.push(o); G.nodes.push(o);
    }
    G.input = node(ctx.createGain());
    G.direct = node(ctx.createGain());
    G.post = node(ctx.createGain());
    at = G.input;
    if (I.filters) for (i = 0; i < I.filters.length; i++) {
      f = I.filters[i]; n = node(ctx.createBiquadFilter());
      n.type = f.type; n.frequency.value = f.f; n.Q.value = num(f.q, 0.7071); n.gain.value = f.gain || 0;
      at.connect(n); at = n;
    }
    if (I.drive > 0) {
      /* THE DRIVE HEARS THE NOTE AT FULL SIZE. A note reaches this point
         multiplied by the voice's `level`, a small number, and a tanh
         does nothing at all to a small number; so the level is taken
         off going in and put back coming out. `drive` then means what
         it means in H.shape - against the buffer's own full scale - and
         re-calibrating `level` never changes how dirty the voice is. */
      var pre = node(ctx.createGain()), ws = node(ctx.createWaveShaper()), mk = node(ctx.createGain()),
          curve = new Float32Array(2049), fn = shaper(I.drive, 0);
      for (i = 0; i < 2049; i++) curve[i] = fn(i / 1024 - 1);
      pre.gain.value = 1 / lv; mk.gain.value = lv;
      ws.curve = curve; try { ws.oversample = '2x'; } catch (e) {}
      at.connect(pre); pre.connect(ws); ws.connect(mk); at = mk;
    }
    if (I.wow) {
      n = node(ctx.createDelay(0.1)); n.delayTime.value = 0.012;
      if (I.wow.rate && I.wow.cents) lfo(I.wow.rate, Math.min(0.005, I.wow.cents / 1200 * Math.LN2 / (PI2 * I.wow.rate)), n.delayTime);
      if (I.wow.rate2 && I.wow.cents2) lfo(I.wow.rate2, Math.min(0.005, I.wow.cents2 / 1200 * Math.LN2 / (PI2 * I.wow.rate2)), n.delayTime);
      at.connect(n); at = n;
    }
    if (I.trem && I.trem.depth) {
      n = node(ctx.createGain()); n.gain.value = 1 - I.trem.depth / 2;
      lfo(I.trem.rate, I.trem.depth / 2, n.gain);
      at.connect(n); at = n;
    }
    at.connect(G.post);
    G.post.connect(out);
    G.direct.connect(out);
    if (R.reverb && R.reverb.wet > 0) {
      var send = node(ctx.createGain()), cv = node(ctx.createConvolver());
      send.gain.value = R.reverb.wet;
      cv.normalize = false;
      cv.buffer = irBuffer(ctx, R.reverb.ir || 'room');
      G.post.connect(send); send.connect(cv); cv.connect(out);
    }
    c.graph = G;
    return G;
  }
  function teardown() {
    if (!cur) return;
    var i, G = cur.graph;
    if (cur.ctx) {
      for (i = 0; i < cur.live.length; i++) { try { cur.live[i].src.stop(0); } catch (e) {} drop(cur.live[i]); }
      for (i = 0; i < cur.dying.length; i++) { try { cur.dying[i].src.stop(0); } catch (e5) {} drop(cur.dying[i]); }
      if (cur.bed) { try { cur.bed.src.stop(0); } catch (e2) {} drop(cur.bed); }
    }
    if (G) {
      for (i = 0; i < G.oscs.length; i++) { try { G.oscs[i].stop(0); } catch (e3) {} }
      for (i = 0; i < G.nodes.length; i++) { try { G.nodes[i].disconnect(); } catch (e4) {} }
    }
    cur.live = []; cur.dying = []; cur.bed = null; cur.graph = null; cur.cache = {}; cur.have = {}; cur.queue = []; cur.queued = {};
    if (timer) { clearInterval(timer); timer = null; }
  }

  function use(id) {
    if (cur && cur.id === id) return true;
    teardown();
    cur = VOICES[id] ? fresh(id) : null;
    return !!cur;
  }
  /* the voice asked for, in use, on the context there is now - or null,
     which is every reason to answer `false` rolled into one */
  function bind(ctx) {
    if (cur.ctx === ctx) return;
    /* a different context from the one the notes were made for: they
       are no use on this one, but what was still to be made still is */
    if (cur.ctx) { var q = cur.queue, qd = cur.queued; teardown(); cur.queue = q; cur.queued = qd; }
    cur.ctx = ctx;
  }
  function ready(id) {
    var ctx = context();
    if (!ctx || !output() || isMuted() || !VOICES[id]) return null;
    if (!cur || cur.id !== id) use(id);
    bind(ctx);
    return cur;
  }

  /* ------------------------------------------------- queue and cache */
  function want(c, it, front) {
    var key = itemKey(it);
    if (c.cache[key] || c.queued[key]) return;
    it.key = key; c.queued[key] = 1;
    if (front) c.queue.unshift(it); else c.queue.push(it);
  }
  function keep(c, it, data) {
    var b = c.ctx.createBuffer(1, data.length, c.ctx.sampleRate), hk;
    b.getChannelData(0).set(data);
    c.cache[it.key] = b;
    if (it.kind === 'layer' || it.kind === 'bass') {
      hk = it.kind === 'bass' ? 'bass' : it.li + '|' + it.variant;
      (c.have[hk] = c.have[hk] || []).push(it.g);
    }
  }
  /* the buffer for a pitch, or the nearest there is within a fifth */
  function nearest(c, hk, prefix, suffix, m, g) {
    var b = c.cache[prefix + g + suffix], arr, i, best = null, bd = 7.01;
    if (b) return { buf: b, g: g };
    arr = c.have[hk];
    if (arr) for (i = 0; i < arr.length; i++) if (Math.abs(arr[i] - m) < bd) { bd = Math.abs(arr[i] - m); best = arr[i]; }
    return best === null ? null : { buf: c.cache[prefix + best + suffix], g: best };
  }

  /* WHAT ELSE THE KEYBOARD ASKS FOR, and at which pitches (js/keyboard.js):
       hum, canon, air   the tune's own pitches, which are the ones given
       demo   SONG CLEAR: a run up the chord, root + 12 + [0 4 7 12 16],
              the root anywhere from 56 to 67
       ferm   the held chord: a bar's pitch (36..71) two octaves up
       rest   the hollow fifth, always A4 and E5
     Nearly all of it is a pitch and a variant the tune has had made
     already, and `want` drops those; what is left is what a voice does
     differently for one of these (a gong, a last chord, a soft touch),
     which would otherwise be made in the middle of the run, the first
     time it was wanted, with something else played in its place. */
  var ALSO = ['hum', 'canon', 'air', 'demo', 'ferm', 'rest'];
  function alsoAt(role, midis) {
    var out = [], m;
    if (role === 'demo') for (m = 68; m <= 95; m++) out.push(m);
    else if (role === 'ferm') for (m = 60; m <= 95; m++) out.push(m);
    else if (role === 'rest') out.push(69, 76);
    else return midis;
    return out;
  }
  function prepare(id, midis) {
    if (!VOICES[id]) return;
    if (!cur || cur.id !== id) use(id);
    var c = cur, V = c.V, R = V.recipe, grid = gridOf(V), pass, i, li, L, m, g, v, vr, s, P, lo, hi, at;
    if (R.sample) return;                                   /* a recording is already made */
    if (!c.graph) want(c, { kind: 'graph' });
    if (R.bed) want(c, { kind: 'bed' });
    /* first every note as the tune itself will ask for it, in the order
       given; then the same pitches again as a sparkle would want them */
    for (pass = 0; pass < 2; pass++) for (i = 0; i < midis.length; i++) for (li = 0; li < V.layers.length; li++) {
      L = V.layers[li];
      vr = pass ? ['spark'] : ['lead', 'note'];
      for (s = 0; s < vr.length; s++) {
        if (!plays(L, vr[s])) continue;
        v = variantOf(V, vr[s]);
        if (pass && v === variantOf(V, 'note') ) continue;
        m = sounding(V, L, midis[i]); g = Math.round(m / grid) * grid;
        want(c, { kind: 'layer', li: li, g: g, variant: v, role: vr[s] });
      }
      if (!pass && i === 0 && L.off) want(c, { kind: 'off', li: li });
    }
    if (R.beat) for (s = 1; s <= 3; s++) want(c, { kind: 'beat', str: s });
    if (R.bass) {
      P = R.bass; lo = num(P.lo, 36); hi = num(P.hi, 71);
      for (m = Math.max(lo, 36); m <= Math.min(hi, 71); m++) { g = Math.round(m / grid) * grid; want(c, { kind: 'bass', g: g }); }
    }
    /* and last of all, behind everything the tune needs: the rest of
       what may be asked for (see ALSO) */
    for (s = 0; s < ALSO.length; s++) {
      at = alsoAt(ALSO[s], midis); v = variantOf(V, ALSO[s]);
      for (i = 0; i < at.length; i++) for (li = 0; li < V.layers.length; li++) {
        L = V.layers[li];
        if (!plays(L, ALSO[s])) continue;
        m = sounding(V, L, at[i]); g = Math.round(m / grid) * grid;
        want(c, { kind: 'layer', li: li, g: g, variant: v, role: ALSO[s] });
      }
    }
  }
  function pump(ms) {
    if (!cur) return 0;
    var ctx = context(), c = cur, t0, it;
    if (!ctx || !output()) return c.queue.length;
    bind(ctx);
    if (!(ms > 0)) return c.queue.length;
    t0 = clock();
    while (c.queue.length) {
      it = c.queue.shift(); delete c.queued[it.key];
      if (it.kind === 'graph') { if (!c.graph) build(c); }
      else keep(c, it, make(c.V, it, ctx.sampleRate));
      if (clock() - t0 >= ms) break;
    }
    return c.queue.length;
  }

  /* ------------------------------------------------------ the player */
  function startBed(c, t) {
    var B = c.V.recipe.bed, buf, src, g, vol, hold, fade;
    if (!B) return;
    buf = c.cache.bed;
    if (!buf) { want(c, { kind: 'bed' }, true); return; }
    vol = levelOf(c.V) * num(B.vol, 0.02); hold = num(B.hold, 2); fade = num(B.fade, 1.2);
    if (!c.bed) {
      src = c.ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      g = c.ctx.createGain(); g.gain.value = 0;        /* its own value, NOT an event: the cancel below would take an event away and leave the gain at 1 */
      src.connect(g); g.connect(c.graph.input);
      if (B.tuned) src.playbackRate.value = bedRate(B);
      src.start(t);
      c.bed = { src: src, g: g };
      watch();
    }
    g = c.bed.g.gain;
    try { g.cancelScheduledValues(t); } catch (e) {}
    g.setTargetAtTime(vol, t, 0.05);
    g.setTargetAtTime(0, t + hold, fade / 3);
    c.bedEnd = t + hold + fade * 2;
  }
  function bedRate(B) {
    var s = (((tonicPc - num(B.base, 36)) % 12) + 12) % 12;
    if (s > 6) s -= 12;
    return Math.pow(2, s / 12);
  }
  function tonic(pc) {
    pc = ((pc % 12) + 12) % 12;
    if (pc === tonicPc) return;
    tonicPc = pc;
    var B = cur && cur.V.recipe.bed;
    if (B && B.tuned && cur.bed && cur.ctx) {
      try { cur.bed.src.playbackRate.setTargetAtTime(bedRate(B), cur.ctx.currentTime, 0.1); } catch (e) {}
    }
  }

  /* one source and one gain, with the envelope and the pitch gestures
     written onto the audio clock before it starts */
  function sound(c, buf, rate, G, t, sh, o) {
    var ctx = c.ctx, now = ctx.currentTime, src, g, rec, old, r = rate, pr = null, from;
    prune(now);
    while (c.live.length >= LIVE_MAX) { old = c.live.shift(); retire(old, now, 0.02); c.dying.push(old); }
    /* a context that has been suspended under a running game never
       reaches the moment these were told to stop: unplug the oldest by
       hand rather than keep a list that only grows */
    while (c.dying.length > 64) drop(c.dying.shift());
    src = ctx.createBufferSource(); src.buffer = buf;
    g = ctx.createGain();
    pr = src.playbackRate;
    pr.setValueAtTime(r, t);
    if (o.scoop) { pr.setValueAtTime(r * Math.pow(2, o.scoop.semis / 12), t); pr.exponentialRampToValueAtTime(r, t + Math.max(0.005, o.scoop.time || 0.1)); }
    else if (o.portaFrom) { pr.setValueAtTime(r * Math.pow(2, o.portaFrom / 12), t); pr.exponentialRampToValueAtTime(r, t + o.portaTime); }
    if (o.fall && sh.gate !== null && sh.gate >= (o.fall.minGate || 0)) {
      from = t + sh.gate;
      pr.setValueAtTime(r, from);
      pr.exponentialRampToValueAtTime(r * Math.pow(2, o.fall.semis / 12), from + Math.max(0.01, o.fall.time || 0.2));
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(G, t + sh.attack);
    if (sh.gate !== null) g.gain.setTargetAtTime(0, t + Math.max(sh.gate, sh.attack), Math.max(0.001, sh.tau));
    src.connect(g); g.connect(o.direct ? c.graph.direct : c.graph.input);
    if (o.span) src.start(t, o.at + sh.offset, o.span); else src.start(t, sh.offset);
    src.stop(t + sh.stop + 0.005);
    rec = { src: src, g: g, t0: t, end: t + sh.stop + 0.01, held: !!o.held };
    c.live.push(rec);
    if (o.held) watch();
    return rec;
  }

  function playLayer(c, li, midi, vol, t, len, role) {
    var V = c.V, L = V.layers[li], grid = gridOf(V), m = sounding(V, L, midi), g = Math.round(m / grid) * grid,
        v = variantOf(V, role), hit, rate, sh, G, o, prev, key = li + '|' + g + '|' + v;
    hit = nearest(c, li + '|' + v, li + '|', '|' + v, m, g);
    if (!c.cache[key]) want(c, { kind: 'layer', li: li, g: g, variant: v, role: role }, true);
    if (!hit && v) hit = nearest(c, li + '|', li + '|', '|', m, g);      /* no such variant yet: the plain note will do */
    if (!hit) return false;
    rate = Math.pow(2, (m - hit.g) / 12);
    sh = shapeOf(L, role, len, rate, hit.buf.duration);
    G = (vol / 0.17) * levelOf(V) * (V.flat ? 1 : num(L.level, 1));
    o = { held: !!L.sustain, direct: L.send === false };
    if (L.scoop && (!L.scoop.roles || L.scoop.roles.indexOf(role) >= 0)) o.scoop = L.scoop;
    prev = c.last[li];
    if (L.porta > 0 && prev && t - prev.t < 0.7 && prev.m !== m) { o.portaFrom = prev.m - m; o.portaTime = L.porta; }
    if (L.fall) o.fall = L.fall;
    c.last[li] = { t: t, m: m };
    sound(c, hit.buf, rate, G, t, sh, o);
    if (L.off && sh.gate !== null) {
      if (c.cache['off|' + li]) sound(c, c.cache['off|' + li], 1, G * num(L.off.level, 1), t + sh.gate,
                                     { attack: 0.002, gate: null, tau: 0, stop: c.cache['off|' + li].duration, offset: 0 }, { direct: L.send === false });
      else want(c, { kind: 'off', li: li });
    }
    return true;
  }
  function playSample(c, midi, vol, t, len, role) {
    var V = c.V, R = V.recipe, buf = recording(R.sample), pk, take, rate, sh, rec;
    if (!buf) return false;
    pk = pickTake(V, midi + (R.shift || 0), role, c.used);
    take = R.notes[pk.i]; c.used[pk.i] = ++c.uses;
    rate = Math.pow(2, pk.d / 12);
    sh = sampleShape(V, role, len, rate, take);
    /* ONE THROAT: the tune's next note cuts the last one short. The round's
       second voice and the sparkles are a second and a third Billy. */
    if (MELODY[role] && role !== 'canon') {
      if (c.throat && c.throat.end > t) { fadeParam(c.throat.g.gain, t, 0.01); try { c.throat.src.stop(t + 0.07); } catch (e) {} c.throat.end = Math.min(c.throat.end, t + 0.08); }
    }
    rec = sound(c, buf, rate, (vol / 0.17) * levelOf(V) * num(take.gain, 1), t, sh, { held: true, at: take.at, span: sh.span });
    if (MELODY[role] && role !== 'canon') c.throat = rec;
    return true;
  }

  function note(id, midi, vol, when, len, role) {
    var c = ready(id), t, li, any = false, V;
    if (!c) return false;
    V = c.V; role = role || 'note';
    t = c.ctx.currentTime + (when || 0);
    if (!c.graph) build(c);
    if (V.recipe.sample) any = playSample(c, midi, vol, t, len || 0, role);
    else for (li = 0; li < V.layers.length; li++) {
      if (plays(V.layers[li], role) && playLayer(c, li, midi, vol, t, len || 0, role)) any = true;
    }
    if (any) startBed(c, t);
    return any;
  }
  /* a part: the voice's own left hand, or its own drum */
  function part(c, kind, P, key, hk, m, g, G, t, len) {
    var hit = hk ? nearest(c, hk, kind + '|', '', m, g) : (c.cache[key] ? { buf: c.cache[key], g: g } : null), rate, sh;
    if (!hit) return false;
    rate = hk ? Math.pow(2, (m - hit.g) / 12) : 1;
    sh = shapeOf(P, 'note', len, rate, hit.buf.duration);
    sound(c, hit.buf, rate, G, t, sh, { held: !!P.sustain, direct: P.send === false });
    return true;
  }
  function bass(id, midi, vol, when) {
    var V = VOICES[id], P = V && V.recipe.bass, c, grid, m, g, lo, hi, key;
    if (!P) return false;
    c = ready(id);
    if (!c) return false;
    if (!c.graph) build(c);
    grid = gridOf(V); lo = num(P.lo, 0); hi = num(P.hi, 127); m = midi;
    while (m > hi) m -= 12;
    while (m < lo) m += 12;
    g = Math.round(m / grid) * grid; key = 'bass|' + g;
    if (!c.cache[key]) want(c, { kind: 'bass', g: g }, true);
    return part(c, 'bass', P, key, 'bass', m, g, (vol / 0.17) * levelOf(V) * num(P.level, 1), c.ctx.currentTime + (when || 0), num(P.hold, 0.9));
  }
  function beat(id, when, str) {
    var V = VOICES[id], P = V && V.recipe.beat, c, s, key;
    if (!P) return false;
    c = ready(id);
    if (!c) return false;
    if (!c.graph) build(c);
    s = str >= 3 ? 3 : str >= 2 ? 2 : 1; key = 'beat|' + s;
    if (!c.cache[key]) { want(c, { kind: 'beat', str: s }, true); return false; }
    return part(c, 'beat', P, key, null, 0, 0, levelOf(V) * num(P.level, 1), c.ctx.currentTime + (when || 0), 0);
  }

  /* --------------------------------------------------------- for tests
     attach() swaps Audio3's context and master for the tests' own (an
     OfflineAudioContext and a gain of 0.5, say); opts.watchdog === false
     turns the watchdog off, opts.muted and opts.buffer stand in for
     Audio3.isMuted and Audio3.buffer. Anything left out of opts still
     comes from Audio3 if there is one. attach(null) lets go.

     render() makes a note exactly as note() would play it - sounding
     pitch resolved, the engine's own fades on - with no context at all,
     and says how it would be played: for each layer
       { data, rate, gain, sustain, attack, gate, tau, stop, offset,
         midi (sounding), grid (the pitch it was made at), variant, send,
         ms (how long the recipe took), off: { data, gain } }
     gain is for a plank's note (vol 0.17); `len` is the written length
     (0 = let it ring / half a second held). part = 'bass' | 'beat1'..3.

     feed() hands over a recording as bare samples, which is how node
     plays Billy. stats() counts what is sounding.                      */
  function attach(ctx, out, opts) {
    teardown(); cur = null;
    att = ctx ? { ctx: ctx, out: out, opts: opts || {} } : null;
  }
  function feed(name, data, sr) { fed[name] = { data: data, sr: sr }; }
  function render(id, midi, role, sr, partName, len) {
    var V = VOICES[id], R, out = { id: id, layers: [] }, li, L, m, g, v, it, data, rate, sh, grid, P, s, pk, take, f, a, n;
    if (!V) return null;
    R = V.recipe; sr = sr || 48000; role = role || 'note'; len = len || 0; grid = gridOf(V);
    if (partName === 'bass') {
      P = R.bass; if (!P) return out;
      m = midi; while (m > num(P.hi, 127)) m -= 12; while (m < num(P.lo, 0)) m += 12;
      g = Math.round(m / grid) * grid; it = { kind: 'bass', g: g }; data = make(V, it, sr); rate = Math.pow(2, (m - g) / 12);
      sh = shapeOf(P, 'note', num(P.hold, 0.9), rate, data.length / sr);
      out.layers.push(describe(data, rate, (0.15 / 0.17) * levelOf(V) * num(P.level, 1), P, sh, m, g, '', it.ms));
      return out;
    }
    if (partName && partName.indexOf('beat') === 0) {
      P = R.beat; if (!P) return out;
      s = +partName.charAt(4) || 1; it = { kind: 'beat', str: s }; data = make(V, it, sr);
      sh = shapeOf(P, 'note', 0, 1, data.length / sr);
      out.layers.push(describe(data, 1, levelOf(V) * num(P.level, 1), P, sh, 0, 0, '', it.ms));
      return out;
    }
    if (R.sample) {
      f = fed[R.sample]; if (!f) return out;
      pk = pickTake(V, midi + (R.shift || 0), role, V.testUsed = V.testUsed || {});
      take = R.notes[pk.i]; V.testUsed[pk.i] = (V.testUses = (V.testUses || 0) + 1);
      rate = Math.pow(2, pk.d / 12); sh = sampleShape(V, role, len, rate, take);
      a = Math.round((take.at + sh.offset) * f.sr); n = Math.min(f.data.length - a, Math.round(sh.span * f.sr));
      data = new Float32Array(f.data.subarray(a, a + Math.max(0, n)));
      sh.offset = 0;
      L = describe(data, rate * f.sr / sr, levelOf(V) * num(take.gain, 1), { sustain: true }, sh, pk.T, pk.T - pk.d, '', 0);
      L.take = pk.i; L.ref = V.refs[pk.i]; L.d = pk.d;
      out.layers.push(L);
      return out;
    }
    for (li = 0; li < V.layers.length; li++) {
      L = V.layers[li];
      if (!plays(L, role)) continue;
      m = sounding(V, L, midi); g = Math.round(m / grid) * grid; v = variantOf(V, role);
      it = { kind: 'layer', li: li, g: g, variant: v, role: role }; data = make(V, it, sr);
      rate = Math.pow(2, (m - g) / 12);
      sh = shapeOf(L, role, len, rate, data.length / sr);
      P = describe(data, rate, levelOf(V) * (V.flat ? 1 : num(L.level, 1)), L, sh, m, g, v, it.ms);
      P.layer = li;
      if (L.off && sh.gate !== null) { it = { kind: 'off', li: li }; P.off = { data: make(V, it, sr), gain: P.gain * num(L.off.level, 1) }; P.ms += it.ms; }
      out.layers.push(P);
    }
    return out;
  }
  function describe(data, rate, gain, L, sh, m, g, v, ms) {
    return { data: data, rate: rate, gain: gain, sustain: !!L.sustain, attack: sh.attack, gate: sh.gate, tau: sh.tau, stop: sh.stop,
             offset: sh.offset, midi: m, grid: g, variant: v, send: L.send !== false, ms: ms };
  }
  /* the bed, as it would loop, for the tools */
  function renderBed(id, sr) {
    var V = VOICES[id];
    if (!V || !V.recipe.bed) return null;
    var it = { kind: 'bed' }, data = make(V, it, sr || 48000);
    return { data: data, gain: levelOf(V) * num(V.recipe.bed.vol, 0.02), ms: it.ms };
  }
  function stats() {
    var now = cur && cur.ctx ? cur.ctx.currentTime : 0, held = 0, i, n = 0;
    if (cur) { prune(now); for (i = 0; i < cur.live.length; i++) if (cur.live[i].held) held++; for (i in cur.cache) n++; }
    return { id: cur ? cur.id : '', live: cur ? cur.live.length : 0, dying: cur ? cur.dying.length : 0, held: held, bed: !!(cur && cur.bed), graph: !!(cur && cur.graph),
             cached: n, queued: cur ? cur.queue.length : 0, watching: !!timer, nodes: cur && cur.graph ? cur.graph.nodes.length : 0 };
  }

  return { define: define, has: has, list: list, info: info,
           use: use, prepare: prepare, pump: pump,
           note: note, bass: bass, beat: beat, tonic: tonic,
           pulse: pulse, hush: hush,
           attach: attach, render: render, renderBed: renderBed, feed: feed, stats: stats,
           H: H };
})();
