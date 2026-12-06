/* ------------------------------------------------------------------
   Land of Doodads - two THROWAWAY voices that exist only to prove the
   engine in js/instruments.js. They are loaded by the tools
   (instruments_render.js with --test, instruments_phrase.html with
   ?test=1) and by nothing else: they are not in index.html, not in the
   build, and no doodad has these ids.

     _struck   a plucked string: struck, damped, on the grid of 2, with a
               key-up click (`off`), a variant for sparkles, in a room
     _held     a reed: sustained, every pitch, vibrato, a scoop on the
               downbeats, skip, fall, the whole insert chain (filter,
               drive, wow, tremolo), a hall, a bed, and its own bass and
               beat - so every path in the engine has something on it
------------------------------------------------------------------ */
'use strict';

Instruments.define('_struck', {
  name: 'test: plucked string',
  shift: 0, lo: 36, hi: 100, grid: 2, level: 0.19,
  reverb: { ir: 'room', wet: 0.10 },
  variant: function (role) { return role === 'spark' ? 'harm' : ''; },
  sustain: false, tail: 2.0, damp: 0.10,
  off: { level: 0.25, tail: 0.05, render: function (q, H) {
    return H.decay(H.biquad(H.noise(q.n, q.seed), q.sr, 'bandpass', 1500, 1.5), q.sr, 0.02, 0);
  } },
  render: function (q, H) {
    return H.ks(q.f, q.n, q.sr, { t60: 2.2, damp: 0.3, pick: q.variant === 'harm' ? 0.5 : 0.18, pickLP: 0.5, seed: q.seed });
  }
});

Instruments.define('_held', {
  name: 'test: reed',
  shift: 0, lo: 48, hi: 96, grid: 1, level: 0.085,
  reverb: { ir: 'hall', wet: 0.20 },
  insert: { filters: [{ type: 'lowpass', f: 6000, q: 0.7 }], drive: 0.2, wow: { rate: 0.7, cents: 4 }, trem: { rate: 5, depth: 0.15 } },
  bed: { vol: 0.25, hold: 2.0, fade: 1.2, render: function (q, H) {
    var x = H.biquad(H.pink(q.n, q.seed), q.sr, 'bandpass', 1200, 0.7), n = Math.round(0.05 * q.sr), i, k;
    for (i = 0; i < n; i++) { k = i / n; x[i] = x[i] * k + x[q.n - n + i] * (1 - k); }      /* the end folded under the start */
    return x.subarray(0, q.n - n);
  } },
  sustain: true, tail: 2.6, attack: 0.004, release: 0.08, legato: 0.92,
  scoop: { semis: -1, time: 0.08, roles: ['lead'] },
  skip: { under: 0.2, offset: 0.02 },
  fall: { semis: -2, time: 0.2, minGate: 1.0 },
  render: function (q, H) {
    var t = H.table(H.spectrum(q.f, q.sr, 0.8, [{ f: 1100, q: 3, db: 9 }]), q.f, q.sr),
        x = H.osc(t, q.f, q.n, q.sr, { cents: H.lfo(q.n, q.sr, 5.2, 12, 0.25, 0.2) });
    H.mix(x, H.biquad(H.noise(q.n, q.seed), q.sr, 'bandpass', 3000, 1), 0.01, 0);
    return H.normalize(H.env(x, q.sr, [[0, 0], [0.025, 1]]), 0.8);
  },
  bass: { tail: 1.4, level: 2.2, damp: 0.15, lo: 36, hi: 71, render: function (q, H) {
    return H.ks(q.f, q.n, q.sr, { t60: 2.5, damp: 0.4, pick: 0.2, pickLP: 0.7, seed: q.seed });
  } },
  beat: { tail: 0.12, level: 0.5, send: false, render: function (q, H) {
    return H.scale(H.decay(H.biquad(H.noise(q.n, q.seed), q.sr, 'highpass', 5000, 0.7), q.sr, 0.05, 0), q.str === 3 ? 0.8 : q.str === 2 ? 0.55 : 0.3);
  } }
});

/* _both: a plucked layer and a held layer with no room at all, so a test
   can see hush() let go of the one and leave the other ringing */
Instruments.define('_both', {
  name: 'test: a string and a reed together',
  shift: 0, lo: 36, hi: 100, grid: 1, level: 0.15, reverb: null,
  layers: [
    { sustain: false, tail: 2.5, level: 1, render: function (q, H) { return H.ks(q.f * 1.5, q.n, q.sr, { t60: 8, damp: 0.2, seed: q.seed }); } },
    { sustain: true, tail: 2.6, level: 0.6, attack: 0.01, release: 0.05, legato: 1, render: function (q, H) {
      return H.normalize(H.osc(H.table(H.spectrum(q.f, q.sr, 1.2, null), q.f, q.sr), q.f, q.n, q.sr, {}), 0.8);
    } }
  ]
});
