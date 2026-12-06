/* ------------------------------------------------------------------
   Land of Doodads - THE KEYBOARD'S INSTRUMENTS: THE WINDS

   turd (an oboe), pickle (a deep raspy baritone sax), baby (an
   accordion), rocky (a jailbird's harmonica), koa (a didgeridoo), teef
   (a tuba with a fog horn in it).

   One Instruments.define(id, recipe) per doodad. The machine they are
   played on, the contract a recipe keeps and the helper library H are in
   js/instruments.js (the comment over `define`).

   WHY BLOWN THINGS ARE THE HARD ONES. A string is plucked and then left
   alone, so a formula for its decay is the whole instrument. A wind is
   never left alone: somebody is leaning on it for the whole of the note,
   and everything that makes it sound like itself is something that
   somebody is doing. So every voice in this file is built the same way,
   out of four things a real one has:

   - A SOURCE AND A PIPE. The reed (or the lips) makes a buzz with every
     harmonic in it; the bore and the bell then decide which of them get
     out. Those resonances sit at FIXED frequencies whatever note is
     fingered - that is what a formant is, and it is why an oboe is an
     oboe from one end to the other. So each note gets its own one-period
     table (H.spectrum + H.table), worked out for that pitch against the
     instrument's fixed resonances, and nothing is "a waveform".
   - TWO OF THEM, AND A HAND ON THE MIX. A wind blown harder is not the
     same sound louder, it is a BRIGHTER sound: the reed starts to shut,
     the lips start to slap. Every voice has a dark table and a bright
     one and slides between them with the breath - bright as the tongue
     lets go, settling as the note does, breathing with the vibrato.
   - AN ONSET THAT IS NOT A RAMP. The tongue comes off the reed: a puff
     of air first, the pitch a few cents out and finding itself, the
     brightness overshooting, all inside a fortieth of a second. Each
     recipe says what its own instrument does there.
   - A PLAYER WHO IS NOT A MACHINE. The pitch drifts a cent or three all
     the time; vibrato arrives late, only on a note long enough to want
     it, never quite at the same speed twice (`shake`); the air goes on
     hissing through the tone, and in the reeds it is chopped by the reed
     itself, so it sits inside the note instead of on top of it.

   All of that moves slowly compared with the sound, so it is worked out
   1500 times a second (`ctl`) and the oscillator (`blow`) draws straight
   lines between: one pass over the buffer does pitch, brightness and
   loudness together, which is what lets six instruments this fussy fit
   inside the engine's budget of a few milliseconds a note.

   PRIVATE HELPERS (H has no equivalents; all inside this file's own
   function, nothing leaks): sm, lp, ctl, spread, swell, blow, air,
   rough, shake, drift, tab, settle, squash, didge, teefPitch. Every roll of the dice comes from the
   note's own seed (H.rand(q.seed), and `air`, which runs its own small
   generator from that same seed because calling one a hundred thousand
   times a note is the single most expensive thing a recipe can do).
   Never Math.random: the same note is the same note everywhere.

   LEVELS ARE MEASURED, not chosen: tools/instruments_measure.sh plays
   the standard phrase through the real engine and says what `level`
   puts it on the house piano's -35.2 LUFS.
------------------------------------------------------------------ */
'use strict';

(function () {
  var PI2 = Math.PI * 2, CR = 32;      /* CR: samples between two control values */

  /* a smooth step: 0 at or below 0, 1 at or above 1 */
  function sm(v) { return v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v); }

  /* what a pipe does to everything above its cutoff: a roll-off of
     6 * p dB an octave, written as a function of frequency for `tab` */
  function lp(fc, p) { return function (fx) { return 1 / Math.sqrt(1 + Math.pow(fx / fc, 2 * p)); }; }

  /* a control signal: fn(seconds) asked once every CR samples (and two
     more past the end, so `blow` always has a next value to aim at) */
  function ctl(n, sr, fn) {
    var m = Math.ceil(n / CR) + 2, c = new Float32Array(m), i;
    for (i = 0; i < m; i++) c[i] = fn(i * CR / sr);
    return c;
  }
  /* a control signal drawn out to one value a sample (for H.svf) */
  function spread(c, n) {
    var y = new Float32Array(n), b, i, e, v, d, nb = Math.ceil(n / CR);
    for (b = 0; b < nb; b++) {
      i = b * CR; e = Math.min(n, i + CR); v = c[b]; d = (c[b + 1] - v) / CR;
      for (; i < e; i++) { y[i] = v; v += d; }
    }
    return y;
  }

  /* THE OSCILLATOR. One period (tA) read round and round at `f`, bent by
     `cents`, cross-faded toward a second, brighter period (tB) by `mix`
     (0 = all tA, 1 = all tB), and scaled by `amp` - the three of them
     control signals from `ctl`, or null. `phase` is 0..1. */
  function blow(tA, tB, f, n, sr, cents, mix, amp, phase) {
    var TN = tA.length - 1, out = new Float32Array(n), inc0 = f * TN / sr, K = Math.LN2 / 1200, ph = ((((phase || 0) % 1) + 1) % 1) * TN,
        nb = Math.ceil(n / CR), b, i, e, k, fr, a, v, inc, dinc = 0, m = 0, dm = 0, g = 1, dg = 0;
    for (b = 0; b < nb; b++) {
      i = b * CR; e = Math.min(n, i + CR);
      inc = inc0;
      if (cents) { inc = inc0 * Math.exp(cents[b] * K); dinc = (inc0 * Math.exp(cents[b + 1] * K) - inc) / CR; }
      if (mix) { m = mix[b]; dm = (mix[b + 1] - m) / CR; }
      if (amp) { g = amp[b]; dg = (amp[b + 1] - g) / CR; }
      if (tB) {
        for (; i < e; i++) {
          k = ph | 0; fr = ph - k;
          a = tA[k] + (tA[k + 1] - tA[k]) * fr;
          v = tB[k] + (tB[k + 1] - tB[k]) * fr;
          out[i] = (a + (v - a) * m) * g;
          ph += inc; if (ph >= TN) ph -= TN;
          inc += dinc; m += dm; g += dg;
        }
      } else {
        for (; i < e; i++) {
          k = ph | 0; fr = ph - k;
          out[i] = (tA[k] + (tA[k + 1] - tA[k]) * fr) * g;
          ph += inc; if (ph >= TN) ph -= TN;
          inc += dinc; g += dg;
        }
      }
    }
    return out;
  }

  /* a buffer multiplied by a control signal, in place */
  function swell(x, c) {
    var n = x.length, nb = Math.ceil(n / CR), b, i, e, v, d;
    for (b = 0; b < nb; b++) {
      i = b * CR; e = Math.min(n, i + CR); v = c[b]; d = (c[b + 1] - v) / CR;
      for (; i < e; i++) { x[i] *= v; v += d; }
    }
    return x;
  }

  /* AIR: white noise kept between `lo` and `hi` hertz (gentle slopes, as
     breath has), scaled to an RMS of 1 so "24 dB under the tone" can be
     written as a plain number. */
  function air(n, sr, seed, lo, hi) {
    var x = new Float32Array(n), s = (seed | 0) || 1, al = 1 - Math.exp(-PI2 * lo / sr), ah = 1 - Math.exp(-PI2 * hi / sr),
        l = 0, h1 = 0, h2 = 0, w, v, ss = 0, i;
    for (i = 0; i < n; i++) {
      s = (s * 1664525 + 1013904223) | 0; w = s / 2147483648;
      h1 += ah * (w - h1); h2 += ah * (h1 - h2); l += al * (h2 - l);
      v = h2 - l; x[i] = v; ss += v * v;
    }
    ss = Math.sqrt(ss / Math.max(1, n));
    if (ss > 0) { ss = 1 / ss; for (i = 0; i < n; i++) x[i] *= ss; }
    return x;
  }

  /* ROUGHNESS: a control signal that is noise between lo and hi hertz,
     peak 1 - a throat rattling, lips not quite closing the same way
     twice. Slower than a pitch, faster than a tremolo. */
  function rough(n, sr, r, lo, hi) {
    var m = Math.ceil(n / CR) + 2, c = new Float32Array(m), fs = sr / CR, al = 1 - Math.exp(-PI2 * lo / fs), ah = 1 - Math.exp(-PI2 * hi / fs),
        l = 0, h = 0, p = 0, i, v;
    for (i = 0; i < m; i++) { h += ah * (r() - h); l += al * (h - l); v = h - l; c[i] = v; if (v > p) p = v; else if (-v > p) p = -v; }
    if (p > 0) for (i = 0; i < m; i++) c[i] /= p;
    return c;
  }

  /* VIBRATO as a player makes it: nothing until `from` seconds, let in
     over `over`, and then never quite regular - the speed leans a little
     early and late and the depth breathes. Returns fn(t) in -1..1. */
  function shake(r, rate, from, over) {
    var p1 = r() * Math.PI, p2 = r() * Math.PI, w1 = PI2 * (0.29 + 0.06 * r()), w2 = PI2 * (0.47 + 0.08 * r()), z = 0.6 * Math.sin(w1 * from + p1);
    return function (t) {
      if (t <= from) return 0;
      return sm((t - from) / over) * (1 + 0.16 * Math.sin(w2 * t + p2)) * Math.sin(PI2 * rate * (t - from) + 0.6 * Math.sin(w1 * t + p1) - z);
    };
  }
  /* the pitch never standing quite still: fn(t) in about -1..1 */
  function drift(r) {
    var p1 = r() * Math.PI, p2 = r() * Math.PI, p3 = r() * Math.PI;
    return function (t) { return 0.5 * Math.sin(PI2 * 1.3 * t + p1) + 0.3 * Math.sin(PI2 * 3.1 * t + p2) + 0.2 * Math.sin(PI2 * 7.7 * t + p3); };
  }

  /* ONE PERIOD OF AN INSTRUMENT at pitch f: the source's tilt, the pipe's
     resonances (fixed in hertz), and `shape(hz, n)` for whatever else the
     pipe does (a roll-off, a weak fundamental, missing even harmonics).
     Scaled to an RMS of 1 so two tables can be cross-faded as brightness
     and not as loudness. */
  function tab(H, f, sr, tilt, formants, shape) {
    var a = H.spectrum(f, sr, tilt, formants), n, t, s = 0, i;
    if (shape) for (n = 0; n < a.length; n++) a[n] *= shape((n + 1) * f, n + 1);
    t = H.table(a, f, sr);
    for (i = 0; i < t.length - 1; i++) s += t[i] * t[i];
    s = Math.sqrt(s / (t.length - 1));
    if (s > 0) for (i = 0; i < t.length; i++) t[i] /= s;
    return t;
  }

  /* THE SAME LOUDNESS AT EVERY PITCH. A peak says little about how loud a
     note is (a buzz is all peak, a hoot is none), so a buffer is set by
     the RMS of its settled part, and only then held under `cap`. */
  function settle(H, x, sr, target, cap) {
    var a = Math.min(x.length, Math.round(0.15 * sr)), b = Math.min(x.length, Math.round(1.2 * sr)), s = 0, i, g, p;
    for (i = a; i < b; i++) s += x[i] * x[i];
    s = Math.sqrt(s / Math.max(1, b - a));
    if (!(s > 0)) return x;
    g = target / s; p = H.peak(x) * g;
    if (p > cap) g *= cap / p;
    return H.scale(x, g);
  }

  /* GRIT, and what it leaves behind. A reed running out of travel, an
     amplifier out of headroom: tanh(k x), k = 1 + 8 drive, as H.shape
     does it (`asym` leans it to one side), in place. Squashing a
     lopsided wave leaves it standing off-centre, and the offset follows
     the loudness - a thump under every note and a rumble under every
     growl - so two gentle high-passes at `hz` take that out in the same
     pass. (tanh by its usual rational stand-in, flat beyond 3: a few
     thousandths out, and several times as fast as the real thing.) */
  function squash(x, sr, drive, asym, hz) {
    var k = 1 + 8 * drive, b = (asym || 0) * 0.5, a = 1 - Math.exp(-PI2 * hz / sr), l1 = 0, l2 = 0, i, v,
        th = function (u) { return u >= 3 ? 1 : u <= -3 ? -1 : u * (27 + u * u) / (27 + 9 * u * u); },
        off = th(k * b), norm = 1 / (Math.max(Math.abs(th(k * (1 + b)) - off), Math.abs(th(k * (b - 1)) - off)) || 1);
    for (i = 0; i < x.length; i++) {
      v = k * (x[i] + b);
      v = ((v >= 3 ? 1 : v <= -3 ? -1 : v * (27 + v * v) / (27 + 9 * v * v)) - off) * norm;
      l1 += a * (v - l1); v -= l1; l2 += a * (v - l2); x[i] = v - l2;
    }
    return x;
  }

  /* ================================================================
     TURD THE BIRD - AN OBOE

     A double reed the width of a fingernail on a narrow cone. The reed
     shuts hard on every cycle, so the buzz is full of high harmonics,
     and the cone lets them out through two resonances that never move:
     a big one near 1150 Hz and a smaller one near 2950. Under the first
     of them the cone gives almost nothing back, so on the low notes the
     fundamental is the WEAKEST thing in the sound - ten or twelve dB
     under the third and fourth harmonics. That hole where the bottom
     should be, with the hump above it, is the nasal "honk"; the second
     hump is the edge that lets one oboe be heard through an orchestra.
     Higher up the fundamental climbs into the hump and the sound turns
     sweeter and plainer, as the real one does.

     The onset is tongued: a tick of air through the reed, the pitch a
     sixth of a semitone flat for a hundredth of a second, the tone
     brightest in its first fiftieth and then settling. Nothing is slow
     about an oboe's attack - a sixteenth is a complete note. Its
     vibrato comes from the breath, not the lip, so it is NARROW in
     pitch (a tenth of a semitone) and is heard as much in the loudness
     and the brightness, which swell together; it arrives a fifth of a
     second in and is not there at all on a short note.
  ================================================================ */
  Instruments.define('turd', {
    name: 'oboe',
    shift: 0, lo: 58, hi: 93, grid: 1, level: 0.174,
    reverb: { ir: 'hall', wet: 0.18 },
    sustain: true, tail: 2.6, attack: 0.003, release: 0.06, legato: 0.92,
    render: function (q, H) {
      var sr = q.sr, n = q.n, f = q.f, r = H.rand(q.seed), vib = shake(r, 5.3 + 0.3 * r(), 0.2, 0.28), dr = drift(r),
          F = [{ f: 1150, q: 3.2, db: 14 }, { f: 2950, q: 4.5, db: 10 }],
          hole = function (fc) { var roll = lp(fc, 2); return function (fx) { return (0.2 + 0.8 * fx * fx / (fx * fx + 600 * 600)) * roll(fx); }; },
          dark = tab(H, f, sr, 0.85, F, hole(3600)), bright = tab(H, f, sr, 0.5, F, hole(5200)),
          cents = ctl(n, sr, function (t) { return -17 * Math.exp(-t / 0.011) + 2.2 * dr(t) + 10 * vib(t); }),
          mix = ctl(n, sr, function (t) { return 0.18 + 0.7 * Math.exp(-t / 0.02) + 0.16 * vib(t) + 0.06 * sm((t - 0.15) / 0.6); }),
          amp = ctl(n, sr, function (t) {
            return sm(t / 0.02) * (0.84 + 0.16 * Math.exp(-t / 0.07) + 0.1 * sm((t - 0.15) / 0.6)) * (1 + 0.15 * vib(t));
          }),
          x = blow(dark, bright, f, n, sr, cents, mix, amp, 0),
          a = air(n, sr, q.seed, 1800, 6000), i, t, e, d1 = Math.exp(-1 / (0.006 * sr)), tk = 0.11;
      /* the tongue's tick, and the reed's hiss going on under the note */
      for (i = 0; i < n; i++) { x[i] += a[i] * (tk + 0.011) * (i < 96 ? i / 96 : 1); tk *= d1; }
      return settle(H, x, sr, 0.2, 0.9);
    }
  });

  /* ================================================================
     PICKLE - A DEEP, RASPY BARITONE SAX

     A single reed on a wide brass cone as long as a man. A cone gives
     every harmonic and a strong fundamental (unlike the oboe above), and
     the big bore passes them through broad humps near 500, 1100 and
     2400 Hz and gives up above that, so it is wide and warm where the
     oboe is thin and sharp. That is the instrument. The RASP is the
     player:
     - he blows hard enough that the reed beats shut (the tone is squashed
       - `squash` - after it is built, which is exactly a reed
       running out of travel: the peaks flatten and the top fills in);
     - he growls into it. The throat's own noise, somewhere between 40
       and 120 times a second, shakes the loudness AND the brightness,
       and every other cycle of the reed comes out a little different
       from the one before - a second tone an octave under, which is
       what "gravel" is;
     - a fifth of what you hear is breath, chopped by the reed so that it
       sits inside the tone, and loudest in the first fortieth of a
       second: the "thh" before the honk.
     Every note is scooped: tongued a third of a tone flat and pushed up
     to pitch inside a twentieth of a second (the engine scoops the
     downbeats a whole semitone more). The vibrato is the jaw's: slow,
     wide, late.
  ================================================================ */
  Instruments.define('pickle', {
    name: 'baritone sax',
    shift: -12, lo: 37, hi: 72, grid: 1, level: 0.2,
    reverb: { ir: 'room', wet: 0.14 },
    sustain: true, tail: 2.6, attack: 0.004, release: 0.07, legato: 0.95,
    scoop: { semis: -1, time: 0.09, roles: ['lead'] },
    render: function (q, H) {
      var sr = q.sr, n = q.n, f = q.f, r = H.rand(q.seed), vib = shake(r, 4.6 + 0.3 * r(), 0.26, 0.3), dr = drift(r),
          F = [{ f: 500, q: 2, db: 6 }, { f: 1100, q: 3, db: 5 }, { f: 2400, q: 3, db: 4 }],
          dark = tab(H, f, sr, 1.25, F, lp(1700, 1.5)), bright = tab(H, f, sr, 0.7, F, lp(4200, 1.5)),
          under = tab(H, f / 2, sr, 1.3, F, lp(1200, 1.5)),
          g = rough(n, sr, r, 40, 120), k = 0, grit = function (t) { return 0.18 + 0.3 * Math.exp(-t / 0.16); },
          body = function (t) { return sm(t / 0.035) * (0.82 + 0.18 * Math.exp(-t / 0.09)); },
          cents = ctl(n, sr, function (t) { return -55 * Math.exp(-t / 0.026) + 4 * dr(t) + 19 * vib(t) - 5 * sm((t - 0.26) / 0.3); }),
          mix, amp, sub, x, y, a, i, t, e, pk;
      mix = ctl(n, sr, function (t) { var v = 0.34 + 0.6 * Math.exp(-t / 0.05) + 0.22 * g[k++] + 0.1 * vib(t); return v < 0 ? 0 : v > 1 ? 1 : v; });
      k = 0;
      amp = ctl(n, sr, function (t) { return body(t) * (1 + grit(t) * g[k++]) * (1 + 0.06 * vib(t)); });
      k = 0;
      sub = ctl(n, sr, function (t) { return body(t) * (0.2 + 0.22 * Math.abs(g[k++])); });
      x = blow(dark, bright, f, n, sr, cents, mix, amp, 0);
      H.mix(x, blow(under, null, f / 2, n, sr, cents, null, sub, 0.25), 1, 0);
      /* the reed running out of travel. It is driven at a fixed size (the
         tables are RMS 1, their peaks about 3), so every pitch gets the
         same amount of dirt */
      H.scale(x, 0.26);
      y = squash(x, sr, 0.42, 0.15, Math.min(45, f / 4));
      /* breath, chopped by the reed: loud when it is open, less when shut */
      a = air(n, sr, q.seed, 700, 4200); e = 0.42; pk = Math.exp(-1 / (0.03 * sr));
      for (i = 0; i < n; i++) {
        t = y[i]; if (t < 0) t = -t;
        y[i] += a[i] * (0.03 + e) * (0.35 + 1.3 * t) * (i < 240 ? i / 240 : 1) * 0.3;
        e *= pk;
      }
      return settle(H, y, sr, 0.2, 0.9);
    }
  });

  /* ================================================================
     BABY BURRITO - AN ACCORDION

     Not one reed: FOUR, for every key. An accordion's reed is a tongue
     of steel riveted over a slot, and air through the slot sets it
     swinging through it - chopping the air into a buzz with thirty
     harmonics in it. One alone sounds like a toy. So the instrument
     stacks them: here three at the written pitch, tuned DELIBERATELY a
     few cycles a second apart (one true, one above, one below), and one
     an octave under them, mellower, for weight. The three slide in and
     out of step with each other all the time, and that slow shimmer -
     no two cycles of it alike, because three things are beating, not
     two - is the whole sound of a cafe accordion. It is not vibrato:
     nobody is doing it, and the pitch of each reed stands dead still.
     (The tuner sets the BEAT, not the interval, so the detuning in
     cents is wider at the bottom than at the top. All four are kicked
     off by the same puff of air, so a note STARTS with them in step,
     at its fullest, and the shimmer opens out from there.)

     A reed does not start at once. Each takes its own few hundredths of
     a second to swing up, the low one longest, and while it is still
     swinging small it sounds a hair sharp. Before any of them there is
     the pallet lifting off its hole: a small dull knock. And the air is
     the player's arm: the note swells a little into the bellows over
     the first half second and never sits perfectly level.
  ================================================================ */
  Instruments.define('baby', {
    name: 'accordion',
    shift: 0, lo: 41, hi: 96, grid: 2, level: 0.205,
    reverb: { ir: 'room', wet: 0.12 },
    sustain: true, tail: 2.6, attack: 0.012, release: 0.07, legato: 0.97,
    skip: { under: 0.2, offset: 0.022 },
    off: { level: 0.5, tail: 0.06, render: function (q, H) {      /* the pallet dropping back on its hole */
      var a = air(q.n, q.sr, q.seed, 250, 1400), i, d = Math.exp(-1 / (0.007 * q.sr)), e = 0.12;
      for (i = 0; i < q.n; i++) { a[i] *= e; e *= d; }
      return a;
    } },
    render: function (q, H) {
      var sr = q.sr, n = q.n, f = q.f, r = H.rand(q.seed),
          F = [{ f: 800, q: 1.5, db: 3 }, { f: 2200, q: 2, db: 4 }],
          reed = tab(H, f, sr, 0.75, F, lp(5200, 2)), low = tab(H, f / 2, sr, 1.05, F, lp(2600, 2)),
          beat = 3.0 * Math.pow(f / 440, 0.6),
          up = 1200 * Math.log(1 + beat / f) / Math.LN2, dn = -1200 * Math.log(1 + 0.78 * beat / f) / Math.LN2,
          ph = [0.03 * r(), 0.03 * r(), 0.03 * r(), 0.03 * r()],
          arm = drift(r),
          bellows = function (t) { return 0.86 + 0.14 * sm(t / 0.6) + 0.025 * arm(t * 0.4); },
          one = function (table, hz, det, late, tau, vol, phase) {
            var c = ctl(n, sr, function (t) { return det + 5 * Math.exp(-t / 0.05); }),
                a = ctl(n, sr, function (t) { return t <= late ? 0 : vol * (1 - Math.exp(-(t - late) / tau)) * bellows(t); });
            return blow(table, null, hz, n, sr, c, null, a, phase);
          },
          x = one(reed, f, 0, 0.004, 0.02, 1, ph[0]), a, i, e, d;
      H.mix(x, one(reed, f, up, 0.010, 0.027, 0.85, ph[1]), 1, 0);
      H.mix(x, one(reed, f, dn, 0.007, 0.024, 0.75, ph[2]), 1, 0);
      H.mix(x, one(low, f / 2, -1.5, 0.012, 0.042, 0.62, ph[3]), 1, 0);
      /* the pallet's knock, then the air through the reed block */
      a = air(n, sr, q.seed, 300, 3000); e = 0.2; d = Math.exp(-1 / (0.004 * sr));
      for (i = 0; i < n; i++) { x[i] += a[i] * (e + 0.014); e *= d; }
      return settle(H, x, sr, 0.2, 0.9);
    }
  });

  /* ================================================================
     ROCKY - A JAILBIRD'S HARMONICA

     The same steel reed as the accordion's, but ONE of them, a hand's
     width from the player's teeth, and everything that makes it the
     blues is done with the body:
     - THE BEND. A draw note is pulled flat with the shape of the mouth
       and let go, so every note arrives from underneath - a third of a
       tone here, baked into the note; on the downbeats the engine drags
       it a semitone and a half more.
     - THE HANDS. The harp is cupped in both hands and the hands open:
       a resonance that climbs from 800 Hz to past 2 kHz as the note
       starts - "wah" - and then flutters as the fingers do. On the
       downbeats (the `wah` variant) the hands open twice as slowly and
       twice as far: the long "waaah".
     - THE THROAT. The tremolo is the breath itself shaken in the
       throat, so it is LOUDNESS that wobbles, deeply, with only a trace
       of pitch - the opposite of the oboe's.
     - THE AIR. Half of the breath goes round the reed, not through it,
       and a note starts with a chuff of it.
     - THE MICROPHONE. Held in the cup with the harp, far too close,
       into a small amplifier turned far too high: the peaks squashed
       flat (in the note itself), no bottom and no top (the voice's
       `insert`). That and a long empty corridor of a reverb is the
       cell block.
  ================================================================ */
  Instruments.define('rocky', {
    name: 'blues harmonica',
    shift: 0, lo: 55, hi: 98, grid: 1, level: 0.124,
    reverb: { ir: 'hall', wet: 0.25 },
    insert: { filters: [{ type: 'highpass', f: 300, q: 0.7 }, { type: 'lowpass', f: 4500, q: 0.7 }] },
    variant: function (role) { return role === 'lead' ? 'wah' : ''; },
    sustain: true, tail: 2.6, attack: 0.003, release: 0.09, legato: 0.9,
    scoop: { semis: -1.5, time: 0.14, roles: ['lead'] },
    render: function (q, H) {
      var sr = q.sr, n = q.n, f = q.f, r = H.rand(q.seed), big = q.variant === 'wah',
          trem = shake(r, 5.3 + 0.5 * r(), 0.15, 0.2), dr = drift(r), bend = 38 + 18 * r(),
          F = [{ f: 1500, q: 1.2, db: 5 }],
          dark = tab(H, f, sr, 0.95, F, lp(3200, 2)), bright = tab(H, f, sr, 0.55, F, lp(5600, 2)),
          cents = ctl(n, sr, function (t) { return -bend * Math.exp(-t / 0.026) + 3 * dr(t) + 9 * trem(t); }),
          mix = ctl(n, sr, function (t) { return 0.25 + 0.5 * (1 - Math.exp(-t / 0.05)) + 0.2 * trem(t); }),
          amp = ctl(n, sr, function (t) { return sm(t / 0.02) * (0.9 + 0.1 * Math.exp(-t / 0.08)) * (1 + 0.24 * trem(t)); }),
          x = blow(dark, bright, f, n, sr, cents, mix, amp, 0),
          open = big ? 0.13 : 0.055, top = big ? 2500 : 2050,
          cup = spread(ctl(n, sr, function (t) { return 800 + (top - 800) * (1 - Math.exp(-t / open)) + 280 * trem(t) + 90 * dr(t * 0.7); }), n),
          w = H.svf(x, sr, 'bandpass', cup, 2.6),
          a = air(n, sr, q.seed, 1500, 7000), e = 0.3, d = Math.exp(-1 / (0.03 * sr)), i;
      for (i = 0; i < n; i++) {
        x[i] = 0.4 * x[i] + 1.5 * w[i] + a[i] * (0.085 + e) * (i < 144 ? i / 144 : 1);
        e *= d;
      }
      /* the amplifier. Baked into the note and not left to the engine's
         live `drive`: a harmonica's wave is lopsided, and squashing a
         lopsided wave live leaves a thump under every tremolo beat that
         nothing after it could take out */
      settle(H, x, sr, 0.2, 0.85);
      squash(x, sr, 0.4, 0, 120);
      /* an amplifier pushed that hard irons the tremolo flat; some of it
         is the hands, in front of the microphone, and comes back here */
      swell(x, ctl(n, sr, function (t) { return 1 + 0.16 * trem(t); }));
      return settle(H, x, sr, 0.22, 0.9);
    }
  });

  /* ================================================================
     KOA - A DIDGERIDOO

     A hollow branch as long as the player, with no reed, no holes and
     no valves: loose lips buzzing into one end. It has ONE note, deep,
     and it never stops - the player breathes in through the nose while
     the cheeks keep pushing air out. All of the music is in the MOUTH:
     the buzz is as rich as a brass instrument's, and the tongue and
     cheeks move two resonances through it (one from 400 Hz up to 900,
     one from 1.1 kHz up to 2 kHz), exactly as they do to make vowels,
     so the drone says "wah", "oo", "ee", "yow" over and over.

     THE DECISION (the plan's, kept): a tune cannot be played on one
     note. So the DRONE is a bed under everything, on the tune's tonic
     (the engine retunes it), mouthing a slow four-second chant with the
     snatched breaths in it; and the MELODY is the same instrument made
     to slide - every note two octaves under the page, each one a
     syllable: odd ones open and close ("wah-oo"), even ones close and
     open ("oo-ee"), so a run of notes talks instead of repeating one
     word. The notes join (legato 1, a long release), as circular
     breathing joins them.
       - downbeats BARK (`bark`): the player shouts into the pipe while
         buzzing it, and voice and lips beat against each other - a
         rough second tone a fifth above and an octave below.
       - sparkles TOOT (`toot`): the pipe overblown into its trumpet
         note, bright and short. A real one jumps about a tenth; here it
         jumps the octave, so that a sparkle is still in the tune's key.
     The pipe itself is a tube shut at the lips: it favours the odd
     harmonics, so the low even ones are held back, and there is a
     narrow ring near 2 kHz that every didgeridoo recording shows.
  ================================================================ */
  function didge(q, H, f, n, o) {
    /* o: { vowel(t) -> [F1, F2] hertz, bright: 0..1 extra, bark, pre } */
    var sr = q.sr, r = H.rand(q.seed), dr = drift(r),
        pipe = function (fc) { var roll = lp(fc, 2); return function (fx, k) { return (k <= 6 && !(k & 1) ? 0.45 : 1) * roll(fx); }; },
        F = [{ f: 2000, q: 8, db: 8 }],
        dark = tab(H, f, sr, 0.9, F, pipe(2300)), bright = tab(H, f, sr, 0.5, F, pipe(4200)),
        cents = o.cents || ctl(n, sr, function (t) { return -22 * Math.exp(-t / 0.02) + 6 * dr(t); }),
        mix = o.mix || ctl(n, sr, function (t) { return Math.min(1, 0.22 + (o.bright || 0) + 0.6 * Math.exp(-t / 0.05)); }),
        amp = o.amp || ctl(n, sr, function (t) { return sm(t / 0.02) * (0.86 + 0.14 * Math.exp(-t / 0.1)); }),
        x = blow(dark, bright, f, n, sr, cents, mix, amp, o.phase || 0),
        f1 = spread(ctl(n, sr, function (t) { return o.vowel(t)[0]; }), n),
        f2 = spread(ctl(n, sr, function (t) { return o.vowel(t)[1]; }), n),
        m1 = H.svf(x, sr, 'bandpass', f1, H.clamp(450 / (1.6 * f), 1.2, 4.5)), m2 = H.svf(x, sr, 'bandpass', f2, H.clamp(1500 / (1.6 * f), 2, 6.5)),
        a = air(n, sr, q.seed, 150, 900), w = PI2 * 1.5 * f / sr, d1 = Math.round(0.31 * sr / f), d2 = Math.round(0.64 * sr / f), i, v;
    for (i = 0; i < n; i++) {
      v = 0.3 * x[i] + (i >= d1 ? 1.5 * m1[i - d1] : 0) - (i >= d2 ? 1.3 * m2[i - d2] : 0);
      if (o.bark) v *= 1 - o.bark + o.bark * 1.6 * Math.sin(w * i);
      x[i] = v + a[i] * 0.05 * (o.amp ? 1 : (i < 480 ? i / 480 : 1));
    }
    return x;
  }

  Instruments.define('koa', {
    name: 'didgeridoo',
    shift: -24, lo: 31, hi: 60, grid: 1, level: 0.205,
    reverb: { ir: 'room', wet: 0.12 },
    variant: function (role) { return role === 'lead' ? 'bark' : role === 'spark' ? 'toot' : ''; },
    sustain: true, tail: 2.6, attack: 0.004, release: 0.18, legato: 1.0,
    skip: { under: 0.2, offset: 0.02 },
    render: function (q, H) {
      var n = q.n, r = H.rand(q.seed + 7), yow = shake(r, 2.7 + 0.4 * r(), 0.3, 0.25), x, V,
          wah = function (t) { V[0] = 400 + 480 * Math.exp(-t / 0.08) + 190 * yow(t); V[1] = 1150 + 650 * Math.exp(-t / 0.11) + 380 * yow(t); return V; },
          ooee = function (t) { var u = 1 - Math.exp(-t / 0.09); V[0] = 520 - 110 * u + 190 * yow(t); V[1] = 1050 + 850 * u + 380 * yow(t); return V; };
      V = [0, 0];
      if (q.variant === 'toot') {
        /* the trumpet note: an octave up, the lips tight, the mouth wide open */
        x = didge(q, H, q.f * 2, n, { bright: 0.5, vowel: function (t) { V[0] = 820 + 200 * Math.exp(-t / 0.05); V[1] = 1700; return V; } });
      } else if (q.variant === 'bark') {
        x = didge(q, H, q.f, n, { bright: 0.25, bark: 0.3, vowel: function (t) { V[0] = 430 + 600 * Math.exp(-t / 0.1) + 190 * yow(t); V[1] = 1200 + 800 * Math.exp(-t / 0.13) + 380 * yow(t); return V; } });
      } else {
        x = didge(q, H, q.f, n, { vowel: (q.midi & 1) ? wah : ooee });
      }
      return settle(H, x, q.sr, 0.2, 0.9);
    },
    /* THE DRONE. Four seconds that join end to end: the pitch is nudged
       (by a thousandth of a cent) so that a whole number of periods
       fits, every movement in it goes round a whole number of times in
       the four seconds, and it is rendered with a quarter of a second
       of run-up that is then thrown away, so the mouth's filters are
       already ringing at the seam exactly as they are at the far end.
       Twice in the loop the player snatches a breath: the cheeks
       squeeze, the tone dips and jumps bright and a shade sharp. */
    bed: { tuned: true, base: 36, vol: 0.15, hold: 2.0, fade: 1.5, dur: 4, render: function (q, H) {
      var sr = q.sr, N = q.n, pre = Math.round(0.25 * sr), n = N + pre, T = N / sr, f = Math.round(q.f * T) / T, t0 = pre / sr,
          snatch = function (t) { var u = ((t - t0) % 2 + 2) % 2 - 1.86; return u > 0 ? Math.sin(Math.PI * u / 0.14) : 0; },
          lurch = function (t) { var u = ((t - t0) % 2 + 2) % 2 - 1.86; return u > 0 ? Math.sin(PI2 * u / 0.14) : 0; },
          V = [0, 0], x, a, i, k, g;
      x = didge({ sr: sr, seed: q.seed }, H, f, n, {
        phase: 1 - ((pre * f / sr) % 1),
        cents: ctl(n, sr, function (t) { return 16 * lurch(t); }),
        mix: ctl(n, sr, function (t) { return 0.2 + 0.1 * Math.sin(PI2 * 1.0 * (t - t0)) + 0.5 * snatch(t); }),
        amp: ctl(n, sr, function (t) { return 0.9 + 0.1 * Math.sin(PI2 * 0.5 * (t - t0) + 1) - 0.3 * snatch(t); }),
        vowel: function (t) {
          var u = t - t0;
          V[0] = 520 + 190 * Math.sin(PI2 * 1.0 * u) + 90 * Math.sin(PI2 * 0.25 * u + 2) + 250 * snatch(t);
          V[1] = 1450 + 420 * Math.sin(PI2 * 0.5 * u + 0.6) + 180 * Math.sin(PI2 * 1.5 * u) + 300 * snatch(t);
          return V;
        }
      });
      /* A snatch lurches the pitch sharp and then as far flat, so the
         tone comes out of it exactly where it would have been and is
         still periodic in the loop. What is NOT periodic is the breath
         noise, so the end is folded under the start - over four whole
         periods of the drone, so that the tone being folded lies on
         itself and only the noise is cross-faded. */
      a = x.subarray(pre); k = Math.round(4 * sr / f); x = new Float32Array(N - k);
      for (i = 0; i < N - k; i++) x[i] = a[i];
      for (i = 0; i < k; i++) { g = i / k; x[i] = x[i] * g + a[N - k + i] * (1 - g); }
      return settle(H, x, sr, 0.2, 0.9);
    } }
  });

  /* ================================================================
     TEEF - A TUBA, WITH A FOG HORN IN IT

     Two notes, a semitone apart, low, slow, getting closer: that tune
     is played on a tuba, and it works because of what a tuba is. Five
     and a half metres of wide brass ending in a bell like a washtub:
     the lips buzz, and nearly everything above 400 Hz stays inside. So
     it is round, dark, mostly fundamental - until it is pushed, when
     the lips start to slap shut and the top pours out. Brass is the
     family where LOUD MEANS BRIGHT, and the start of a hard note is the
     loudest it gets: for a twentieth of a second it "blats", then
     settles back into the dark. It also speaks late. A column of air
     that long takes forty-odd milliseconds to make up its mind, sliding
     up into the pitch from a little under it, with a flutter of lip
     noise before the tone locks. Notes are played detached and heavy
     (legato 0.8): two of them in a row is already the shark.

     THE FOG HORN is a second layer under the same key, and it is a
     different machine: a slotted piston driven by compressed air,
     chopping it into a buzz far harsher than lips make, through a long
     horn that rings near 250 and 500 Hz. It does not start with the
     note. It swells in from a sixth of a second and is full at half a
     second - so a short note is a tuba, and any note that is HELD grows
     a horn in the fog behind it. And when the air is cut off the piston
     slows before it stops: the pitch sags as it dies. That grunt at the
     end is the most famous thing a fog horn does (the engine's `fall`,
     on the horn layer only, with a long release so that it is heard).

     Both sit two octaves under the page, where a phone's speaker has
     nothing to say; the bright blat, the horn's two rings and the
     tuba's own 300 Hz bell are what carry it there (the PHONE TEST).
  ================================================================ */
  /* The two layers are ONE player's breath, so they must not wander
     against each other: two tones at one pitch drifting separately swim
     in and out of step and the note pumps. Both take their pitch from
     here, seeded by the note and not by the layer, and stay locked -
     until the horn alone sags at the end, and then they do beat, which
     is the growl in the grunt. */
  function teefPitch(q, H, n) {
    var r = H.rand(q.midi * 7919 + 13), dr = drift(r), lips = rough(n, q.sr, r, 15, 60), k = 0;
    return ctl(n, q.sr, function (t) { return -32 * Math.exp(-t / 0.024) + 3 * dr(t) + 14 * lips[k++] * Math.exp(-t / 0.03); });
  }

  Instruments.define('teef', {
    name: 'tuba and fog horn',
    shift: -24, lo: 26, hi: 60, grid: 1, level: 0.174,
    reverb: { ir: 'hall', wet: 0.35 },
    layers: [
      { sustain: true, tail: 2.6, level: 1, attack: 0.004, release: 0.12, legato: 0.8,
        skip: { under: 0.2, offset: 0.02 },
        render: function (q, H) {
          var sr = q.sr, n = q.n, f = q.f,
              F = [{ f: 300, q: 1.4, db: 5 }],
              dark = tab(H, f, sr, 1.0, F, lp(420, 2)), bright = tab(H, f, sr, 0.8, F, lp(1300, 1.8)),
              cents = teefPitch(q, H, n),
              mix = ctl(n, sr, function (t) { return 0.3 + 0.7 * (t < 0.05 ? t / 0.05 : Math.exp(-(t - 0.05) / 0.1)); }),
              amp = ctl(n, sr, function (t) { return sm(t / 0.05) * (0.76 + 0.24 * Math.exp(-(t > 0.06 ? t - 0.06 : 0) / 0.09)); }),
              x = blow(dark, bright, f, n, sr, cents, mix, amp, 0),
              a = air(n, sr, q.seed, 90, 700), e = 0.45, d = Math.exp(-1 / (0.02 * sr)), i;
          for (i = 0; i < n; i++) { x[i] += a[i] * (e + 0.02) * (i < 240 ? i / 240 : 1); e *= d; }
          return settle(H, x, sr, 0.2, 0.9);
        } },
      { sustain: true, tail: 2.6, level: 0.75, attack: 0.004, release: 0.3, legato: 0.8,
        fall: { semis: -3, time: 0.25, minGate: 0.35 },
        render: function (q, H) {
          var sr = q.sr, n = q.n, f = q.f,
              F = [{ f: 250, q: 5, db: 10 }, { f: 500, q: 5, db: 8 }],
              horn = tab(H, f, sr, 0.7, F, lp(1900, 2)),
              cents = teefPitch(q, H, n),
              amp = ctl(n, sr, function (t) { return sm((t - 0.15) / 0.3) * (1 + 0.05 * Math.sin(PI2 * 0.7 * t)); }),
              x = blow(horn, null, f, n, sr, cents, null, amp, 0),
              a = air(n, sr, q.seed, 200, 1500), i;
          for (i = 0; i < n; i++) x[i] += a[i] * 0.04 * (x[i] < 0 ? -x[i] : x[i]);
          return H.scale(x, 0.2);
        } }
    ]
  });
})();
