/* ------------------------------------------------------------------
   Land of Doodads - render and measure THE KEYBOARD's instruments in
   node, with no browser. Loads js/instruments.js and every
   js/voices_*.js exactly as the page does and calls the recipes
   directly, then plays them through a copy of the engine's own envelope
   arithmetic (no insert chain, no reverb: this is the DRY instrument -
   tools/instruments_measure.sh renders the wet one in headless Chrome).

     node tools/instruments_render.js <id|id,id|all> <outdir> [--test]
     node tools/instruments_render.js --helpers
     node tools/instruments_render.js --hurm      (rewrites tools/instruments_hurm.js)

   Per voice it writes into <outdir>/<id>/ :
     n<midi>_<len>.wav   requested MIDI 60 69 81 93, written 0.14 0.48 1.6 s
     phrase.wav          the standard phrase, dry, through master 0.5
     bass.wav beat<n>.wav bed.wav   if the voice has them
     report.json         every number below
   and prints, per voice: render ms (mean / max), pitch error in cents,
   the click / not-a-number / denormal checks, whether a sixteenth SPEAKS
   and a long note HOLDS, dry loudness and the level that would put it at
   -35.2 LUFS, and the seven-number fingerprint. With `all` (or more than
   one id) it ends with the distinctness matrix, the house electric piano
   included as `ep`.

   --test also defines the two throwaway voices in
   tools/instruments_testvoice.js (ids _struck and _held).
   --helpers tunes every pitch-making helper from MIDI 28 to 100.
   Billy (a recording) needs ffmpeg: his mp3 is decoded to bare samples
   and handed to the engine with Instruments.feed().
------------------------------------------------------------------ */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
var ROOT = path.resolve(__dirname, '..'), SR = 48000, REF_LUFS = -35.2;

function load(rel) { vm.runInThisContext(fs.readFileSync(path.join(ROOT, rel), 'utf8'), { filename: rel }); }
var warned = 0, realWarn = console.warn;
console.warn = function () { warned++; realWarn.apply(console, arguments); };
load('js/instruments.js');
fs.readdirSync(path.join(ROOT, 'js')).filter(function (f) { return /^voices_.*\.js$/.test(f); }).sort().forEach(function (f) { load('js/' + f); });

var args = process.argv.slice(2), flags = {}, pos = [];
args.forEach(function (a) { if (a.indexOf('--') === 0) flags[a.slice(2)] = true; else pos.push(a); });
if (flags.test) load('tools/instruments_testvoice.js');
var H = Instruments.H, hz = H.hz;

/* ------------------------------------------------------------ files */
function wav(file, x) {
  var n = x.length, b = Buffer.alloc(44 + n * 2), i, v;
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (i = 0; i < n; i++) { v = Math.max(-1, Math.min(1, x[i])); b.writeInt16LE(Math.round(v * 32767), 44 + i * 2); }
  fs.writeFileSync(file, b);
}
/* integrated loudness and true-ish peak, by ffmpeg (float in, so a quiet
   phrase is not measured through sixteen bits of rounding) */
function lufs(x) {
  var raw = Buffer.from(new Float32Array(x).buffer), r;
  r = cp.spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-f', 'f32le', '-ar', '' + SR, '-ac', '1', '-i', 'pipe:0', '-af', 'ebur128', '-f', 'null', '-'],
                   { input: raw, maxBuffer: 1 << 26 });
  var m = /Integrated loudness:\s*I:\s*(-?[\d.]+) LUFS/.exec(String(r.stderr));
  return m ? +m[1] : null;
}
function decodeHurm() {
  var r = cp.spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', path.join(ROOT, 'Assets/sounds/hurm.mp3'), '-f', 'f32le', '-ac', '1', '-ar', '' + SR, 'pipe:1'],
                       { maxBuffer: 1 << 27 });
  if (r.status !== 0 || !r.stdout.length) return null;
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length));
}

/* ----------------------------------------------------------- playing
   The engine's envelope, in arithmetic: a linear attack, and from the
   gate on an exponential fall with the time constant it would give
   setTargetAtTime. Pitch gestures (scoop, porta, fall) are NOT played
   here - they are playbackRate automation and live in the browser. */
function play(out, t0, lay, vol, master) {
  var G = lay.gain * (vol / 0.17) * master, s0 = Math.round(t0 * SR), n = Math.min(out.length - s0, Math.ceil(lay.stop * SR)),
      d = lay.data, L = d.length, i, tt, p, k, e, g0 = Math.max(lay.gate === null ? 1e9 : lay.gate, lay.attack);
  for (i = 0; i < n; i++) {
    tt = i / SR; p = lay.offset * SR + i * lay.rate; k = Math.floor(p);
    if (k >= L - 1) break;
    e = tt < lay.attack ? tt / lay.attack : 1;
    if (tt > g0) e *= Math.exp(-(tt - g0) / lay.tau);
    out[s0 + i] += G * e * (d[k] + (d[k + 1] - d[k]) * (p - k));
  }
  if (lay.off && lay.gate !== null) play(out, t0 + lay.gate, { data: lay.off.data, gain: lay.off.gain, rate: 1, attack: 0.002, gate: null, tau: 1, stop: lay.off.data.length / SR, offset: 0 }, vol, master);
}
function playNote(out, t0, id, midi, vol, len, role, part) {
  var r = Instruments.render(id, midi, role, SR, part, len), i;
  for (i = 0; i < r.layers.length; i++) play(out, t0, r.layers[i], vol, 0.5);
  return r;
}
var PHRASE = [65, 67, 69, 65, 65, 67, 69, 65], SLOT = 0.48;
function phraseOf(id) {
  var out = new Float32Array(Math.round(7 * SR)), i, rs = [];
  for (i = 0; i < PHRASE.length; i++) rs.push(playNote(out, i * SLOT, id, PHRASE[i], i % 4 === 0 ? 0.17 : 0.15, 0.48, i % 4 === 0 ? 'lead' : 'note'));
  return { x: out, notes: rs };
}
/* today's electric piano and bass, exactly as Audio3.tone draws them */
function toneInto(out, t0, f, dur, type, vol, attack) {
  var s0 = Math.floor(t0 * SR), n = Math.floor(dur * SR), a = attack || 0.006, i, t, g, ph, p, v;
  for (i = 0; i < n && s0 + i < out.length; i++) {
    t = i / SR;
    g = t < a ? 0.0001 * Math.pow(vol / 0.0001, t / a) : vol * Math.pow(0.0001 / vol, (t - a) / (dur - a));
    ph = f * t;
    if (type === 'sine') v = Math.sin(2 * Math.PI * ph); else { p = ph - Math.floor(ph); v = p < 0.25 ? 4 * p : p < 0.75 ? 2 - 4 * p : 4 * p - 4; }
    out[s0 + i] += 0.5 * g * v;
  }
}
function ep(out, t0, m, vol, tail) {
  var f = hz(m);
  toneInto(out, t0, f, tail || 0.85, 'sine', vol, 0.005); toneInto(out, t0, f * 2, 0.26, 'tri', vol * 0.2, 0.004); toneInto(out, t0, f * 4, 0.09, 'sine', vol * 0.1, 0.003);
}
function houseBass(out, t0, m, vol) {
  var f = hz(m), n = Math.floor(0.05 * SR), nz = H.noise(n, 77), i, b;
  toneInto(out, t0, f, 0.95, 'tri', vol, 0.008); toneInto(out, t0, f * 2, 0.4, 'sine', vol * 0.35, 0.006);
  for (i = 0; i < n; i++) nz[i] *= (1 - i / n) * vol * 0.3 * Math.pow(0.0001 / (vol * 0.3), i / n) * 0.5;
  b = H.biquad(nz, SR, 'bandpass', 200, 0.8);
  H.mix(out, b, 1, Math.floor(t0 * SR));
}

/* ---------------------------------------------------------- measuring */
function rms(x, a, b) {
  var s = Math.max(0, Math.round(a * SR)), e = Math.min(x.length, Math.round(b * SR)), t = 0, i;
  for (i = s; i < e; i++) t += x[i] * x[i];
  return e > s ? Math.sqrt(t / (e - s)) : 0;
}
function dB(v) { return 20 * Math.log(Math.max(v, 1e-12)) / Math.LN10; }
function cents(f, target) { return 1200 * Math.log(f / target) / Math.LN2; }
function median(a) { var b = a.slice().sort(function (p, q) { return p - q; }); return b.length ? b[b.length >> 1] : NaN; }
/* pitch by normalised autocorrelation, the peak fitted with a parabola */
function f0auto(x, target, from, len) {
  var s = Math.round(from * SR), n = Math.round(len * SR), l0 = Math.floor(SR / (target * 1.25)), l1 = Math.ceil(SR / (target / 1.25)), r = [], l, i, a, e1, e2, best = -2, bl = 0, d;
  if (s + n + l1 + 2 > x.length) n = x.length - s - l1 - 2;
  if (n < l1) return NaN;
  for (l = l0 - 1; l <= l1 + 1; l++) {
    a = 0; e1 = 0; e2 = 0;
    for (i = 0; i < n; i++) { a += x[s + i] * x[s + i + l]; e1 += x[s + i] * x[s + i]; e2 += x[s + i + l] * x[s + i + l]; }
    r[l] = a / Math.sqrt(e1 * e2 + 1e-30);
  }
  for (l = l0; l <= l1; l++) if (r[l] > best && r[l] >= r[l - 1] && r[l] >= r[l + 1]) { best = r[l]; bl = l; }
  if (!bl || best < 0.3) return NaN;
  d = (r[bl - 1] - r[bl + 1]) / (2 * (r[bl - 1] - 2 * r[bl] + r[bl + 1]));
  return SR / (bl + (isFinite(d) ? d : 0));
}
function f0median(x, target, from, to) {
  var w = Math.max(0.03, 2.5 / target), out = [], t, f;
  for (t = from; t + w <= to + 1e-9; t += 0.02) { f = f0auto(x, target, t, w); if (isFinite(f)) out.push(f); }
  return out.length ? median(out) : NaN;
}
/* the frequency of ONE partial near `target`: a windowed Fourier sum
   scanned in 2-cent steps and the top fitted (good to a tenth of a cent) */
function partialHz(x, target, from, len, span) {
  var s = Math.round(from * SR), n = Math.min(x.length - s, Math.round(len * SR)), sp = span || 80, mags = [], c, f, w, re, im, i, h, bi = 0, d, best = -1;
  for (c = -sp; c <= sp; c += 2) {
    f = target * Math.pow(2, c / 1200); w = 2 * Math.PI * f / SR; re = 0; im = 0;
    for (i = 0; i < n; i++) { h = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n); re += x[s + i] * h * Math.cos(w * i); im -= x[s + i] * h * Math.sin(w * i); }
    mags.push(Math.log(re * re + im * im + 1e-30));
    if (mags[mags.length - 1] > best || best === -1) { best = mags[mags.length - 1]; bi = mags.length - 1; }
  }
  if (bi === 0 || bi === mags.length - 1) return NaN;
  d = (mags[bi - 1] - mags[bi + 1]) / (2 * (mags[bi - 1] - 2 * mags[bi] + mags[bi + 1]));
  return target * Math.pow(2, (-sp + 2 * (bi + d)) / 1200);
}
function fft(re, im) {
  var n = re.length, i, j = 0, m, t, len, ang, wr, wi, ur, ui, k, a, b, xr, xi;
  for (i = 1; i < n; i++) { m = n >> 1; while (j & m) { j ^= m; m >>= 1; } j |= m; if (i < j) { t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (len = 2; len <= n; len <<= 1) {
    ang = -2 * Math.PI / len; wr = Math.cos(ang); wi = Math.sin(ang);
    for (i = 0; i < n; i += len) { ur = 1; ui = 0;
      for (k = 0; k < len / 2; k++) { a = i + k; b = a + len / 2; xr = re[b] * ur - im[b] * ui; xi = re[b] * ui + im[b] * ur;
        re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; t = ur * wr - ui * wi; ui = ur * wi + ui * wr; ur = t; } }
  }
}
/* the average power spectrum of the loud part of a signal */
function spectrum(x) {
  var N = 4096, P = new Float64Array(N / 2), re = new Float64Array(N), im = new Float64Array(N), s, i, frames = 0, pk = H.peak(x), e;
  for (s = 0; s + N <= x.length; s += N / 2) {
    e = 0;
    for (i = 0; i < N; i++) { re[i] = x[s + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / N)); im[i] = 0; e += x[s + i] * x[s + i]; }
    if (Math.sqrt(e / N) < pk * 0.01) continue;
    fft(re, im);
    for (i = 0; i < N / 2; i++) P[i] += re[i] * re[i] + im[i] * im[i];
    frames++;
  }
  for (i = 0; i < N / 2; i++) P[i] /= Math.max(1, frames);
  return { P: P, hzPerBin: SR / N };
}
function envelope(x, hop) {            /* RMS in 4 ms windows every `hop` seconds */
  var w = Math.round(0.004 * SR), h = Math.round(hop * SR), out = [], s, i, t;
  for (s = 0; s + w <= x.length; s += h) { t = 0; for (i = 0; i < w; i++) t += x[s + i] * x[s + i]; out.push(Math.sqrt(t / w)); }
  return out;
}
/* THE FINGERPRINT: seven numbers that say what kind of sound this is,
   from the dry phrase and one long note. Two voices are DISTINCT when at
   least two of them differ by the margins in `distinct`. */
function fingerprint(phrase, longNote, f0midi) {
  var S = spectrum(phrase), P = S.P, hb = S.hzPerBin, i, f, num = 0, den = 0, fp = {}, bands = [], lo = 90, ratio = Math.pow(8000 / 90, 1 / 12), b, e, mean = 0,
      g = 0, a = 0, cnt = 0, env, mx = 0, t10 = -1, t90 = -1, seg, m, k, re, im, pw, lin;
  for (i = 1; i < P.length; i++) { f = i * hb; if (f < 50 || f > 12000) continue; num += f * Math.sqrt(P[i]); den += Math.sqrt(P[i]); }
  fp.centroid = Math.round(num / Math.max(den, 1e-30));
  for (b = 0; b < 12; b++) {
    e = 0;
    for (i = Math.ceil(lo * Math.pow(ratio, b) / hb); i < lo * Math.pow(ratio, b + 1) / hb && i < P.length; i++) e += P[i];
    bands.push(10 * Math.log(Math.max(e, 1e-30)) / Math.LN10);
  }
  for (b = 0; b < 12; b++) bands[b] = Math.max(bands[b], Math.max.apply(null, bands) - 70);
  for (b = 0; b < 12; b++) mean += bands[b] / 12;
  fp.bands = bands.map(function (v) { return +(v - mean).toFixed(1); });
  for (i = Math.ceil(2000 / hb); i < 12000 / hb; i++) { g += Math.log(P[i] + 1e-30); a += P[i]; cnt++; }
  fp.flatness = +(10 * (g / cnt - Math.log(a / cnt + 1e-30)) / Math.LN10).toFixed(1);
  env = envelope(longNote, 0.0005);
  for (i = 0; i < env.length && i < 1000; i++) if (env[i] > mx) mx = env[i];
  for (i = 0; i < env.length && i < 1000; i++) { if (t10 < 0 && env[i] >= 0.1 * mx) t10 = i; if (t90 < 0 && env[i] >= 0.9 * mx) { t90 = i; break; } }
  fp.attackMs = +((t90 - t10) * 0.5 + 0.25).toFixed(1);
  fp.sustain = +(dB(rms(longNote, 0.30, 0.45)) - dB(rms(longNote, 0.02, 0.12))).toFixed(1);
  /* 3-9 Hz wobble of the level between 0.3 and 1.5 s, the note's own
     decay (a straight line in dB) taken out first */
  env = envelope(longNote, 0.005); seg = env.slice(60, 300); m = seg.length; fp.am = 0;
  if (m > 100 && Math.min.apply(null, seg) > H.peak(longNote) * 0.001) {
    lin = seg.map(function (v) { return Math.log(v); });
    var sx = 0, sy = 0, sxx = 0, sxy = 0, sl, ic;
    for (i = 0; i < m; i++) { sx += i; sy += lin[i]; sxx += i * i; sxy += i * lin[i]; }
    sl = (m * sxy - sx * sy) / (m * sxx - sx * sx); ic = (sy - sl * sx) / m;
    for (i = 0; i < m; i++) seg[i] = Math.exp(lin[i] - (ic + sl * i)) - 1;
    pw = 0;
    for (f = 3; f <= 9.01; f += 0.25) {
      re = 0; im = 0;
      for (k = 0; k < m; k++) { re += seg[k] * Math.cos(2 * Math.PI * f * k * 0.005); im += seg[k] * Math.sin(2 * Math.PI * f * k * 0.005); }
      pw = Math.max(pw, 2 * Math.sqrt(re * re + im * im) / m);
    }
    fp.am = +(pw * 100).toFixed(1);
  }
  fp.f0 = f0midi;
  return fp;
}
function distinct(A, B) {
  var hits = [], i, d = 0;
  if (Math.abs(A.centroid - B.centroid) / Math.min(A.centroid, B.centroid) >= 0.25) hits.push('centroid');
  if (Math.max(A.attackMs, B.attackMs) / Math.max(0.25, Math.min(A.attackMs, B.attackMs)) >= 2) hits.push('attack');
  if (Math.abs(A.sustain - B.sustain) >= 6) hits.push('sustain');
  for (i = 0; i < 12; i++) d += Math.pow(A.bands[i] - B.bands[i], 2);
  if (Math.sqrt(d / 12) >= 5) hits.push('bands');
  if (Math.abs(A.am - B.am) >= 8) hits.push('am');
  if (Math.abs(A.flatness - B.flatness) >= 6) hits.push('flatness');
  if (Math.abs(A.f0 - B.f0) >= 7) hits.push('register');
  return hits;
}

/* ------------------------------------------------------- the helpers */
function helpers() {
  var rows = [], m, f, n = SR, worst = {};
  function put(name, got, want, mm) {
    var c = Math.abs(cents(got, want));
    if (!(c <= (worst[name] ? worst[name].c : -1))) worst[name] = { c: isFinite(c) ? c : 999, m: mm };
  }
  for (m = 28; m <= 100; m++) {
    f = hz(m);
    put('partials', partialHz(H.partials([{ f: f, a: 1, t60: 2 }], n, SR), f, 0.05, 0.6), f, m);
    var tab = H.table(H.spectrum(f, SR, 1, null), f, SR);
    put('table+osc', partialHz(H.osc(tab, f, n, SR, {}), f, 0.05, 0.6), f, m);
    put('table+osc (autocorrelation)', f0auto(H.osc(tab, f, n, SR, {}), f, 0.1, 0.15), f, m);
    put('osc cents:+50', partialHz(H.osc(tab, f, n, SR, { cents: 50 }), f * Math.pow(2, 50 / 1200), 0.05, 0.6), f * Math.pow(2, 50 / 1200), m);
    put('osc cents curve -30', partialHz(H.osc(tab, f, n, SR, { cents: H.curve(n, SR, [[0, -30], [1, -30]]) }), f * Math.pow(2, -30 / 1200), 0.05, 0.6), f * Math.pow(2, -30 / 1200), m);
    put('ks default', partialHz(H.ks(f, n, SR, { t60: 3, seed: m }), f, 0.05, 0.6), f, m);
    put('ks damp 0.5 (nylon)', partialHz(H.ks(f, n, SR, { t60: 3, damp: 0.5, pick: 0.22, pickLP: 0.75, seed: m }), f, 0.05, 0.6), f, m);
    put('ks damp 0 (steel)', partialHz(H.ks(f, n, SR, { t60: 3, damp: 0, pick: 0.08, pickLP: 0.1, seed: m }), f, 0.05, 0.6), f, m);
    put('ks stiff 0.03', partialHz(H.ks(f, n, SR, { t60: 3, damp: 0.3, stiff: 0.03, pick: 0.14, seed: m }), f, 0.05, 0.6), f, m);
    put('ks stiff 0.1 pick 0.5', partialHz(H.ks(f, n, SR, { t60: 3, damp: 0.12, stiff: 0.1, pick: 0.5, seed: m }), f, 0.05, 0.6), f, m);
    put('ks (autocorrelation)', f0auto(H.ks(f, n, SR, { t60: 3, damp: 0.3, seed: m }), f, 0.03, 0.15), f, m);
    put('warp +7 semis', partialHz(H.warp(H.partials([{ f: f / 1.4983070768766815, a: 1 }], n, SR), SR, 7), f, 0.05, 0.4), f, m);
    put('warp speed 0.5', partialHz(H.warp(H.partials([{ f: f * 2, a: 1 }], n, SR), SR, 0, { speed: 0.5 }), f, 0.05, 0.4), f, m);
  }
  console.log('HELPER TUNING, MIDI 28..100 (worst case, cents)   limit 3');
  var bad = 0, name;
  for (name in worst) {
    var lim = name.indexOf('autocorrelation') >= 0 ? 5 : 3;       /* those two rows are the ESTIMATOR's own error (it is what measures the voices): the helper is the row above */
    if (worst[name].c > lim) bad++;
    console.log('  ' + (worst[name].c <= lim ? 'ok  ' : 'FAIL') + '  ' + (name + '                              ').slice(0, 30) + worst[name].c.toFixed(2) + '  (at MIDI ' + worst[name].m + ')');
  }
  /* the rest: each helper does what it says */
  var x = H.noise(SR, 5), y, e = 0, i, ir, ok = true;
  function check(label, cond) { if (!cond) { ok = false; bad++; } console.log('  ' + (cond ? 'ok  ' : 'FAIL') + '  ' + label); }
  check('rand is seeded and in [-1, 1)', H.rand(7)() === H.rand(7)() && H.peak(x) < 1 && H.peak(x) > 0.99);
  check('pink and brown are level-safe', H.peak(H.pink(SR * 10, 3)) < 1 && H.peak(H.brown(SR * 10, 3)) < 1);
  y = H.biquad(H.partials([{ f: 1000, a: 1 }], SR, SR), SR, 'peaking', 1000, 2, 6);
  check('biquad peaking +6 dB at centre: ' + dB(rms(y, 0.5, 1) / Math.SQRT1_2).toFixed(2), Math.abs(dB(rms(y, 0.5, 1) / Math.SQRT1_2) - 6) < 0.1);
  y = H.biquad(H.partials([{ f: 4000, a: 1 }], SR, SR), SR, 'lowpass', 1000, 0.7071);
  check('biquad lowpass 1 kHz at 4 kHz: ' + dB(rms(y, 0.5, 1) / Math.SQRT1_2).toFixed(1) + ' dB', dB(rms(y, 0.5, 1) / Math.SQRT1_2) < -22);
  y = H.svf(H.partials([{ f: 1000, a: 1 }], SR, SR), SR, 'bandpass', 1000, 4);
  check('svf bandpass unity at centre: ' + dB(rms(y, 0.5, 1) / Math.SQRT1_2).toFixed(2), Math.abs(dB(rms(y, 0.5, 1) / Math.SQRT1_2)) < 0.1);
  y = H.shape(H.partials([{ f: 200, a: 1 }], SR, SR), 0.5, 0);
  check('shape keeps a full-scale peak: ' + H.peak(y).toFixed(3), Math.abs(H.peak(y) - 1) < 0.01);
  y = H.decay(H.partials([{ f: 500, a: 1 }], SR * 2, SR), SR, 1, 0);
  check('decay t60 1 s is -60 dB at 1 s: ' + dB(rms(y, 0.99, 1.01) / Math.SQRT1_2).toFixed(1), Math.abs(dB(rms(y, 0.99, 1.01) / Math.SQRT1_2) + 60) < 0.5);
  y = H.partials([{ f: 500, a: 1, t60: 1 }], SR * 2, SR);
  check('partials t60 1 s is -60 dB at 1 s: ' + dB(rms(y, 0.99, 1.01) / Math.SQRT1_2).toFixed(1), Math.abs(dB(rms(y, 0.99, 1.01) / Math.SQRT1_2) + 60) < 0.5);
  y = H.ks(220, SR * 3, SR, { t60: 2, damp: 0.3 });
  check('ks t60 2 s: level at 2 s vs 0.1 s ' + (dB(rms(y, 1.95, 2.05)) - dB(rms(y, 0.05, 0.15))).toFixed(1) + ' dB', (dB(rms(y, 1.95, 2.05)) - dB(rms(y, 0.05, 0.15))) < -40);
  y = H.spectrum(200, SR, 0, [{ f: 1000, q: 4, db: 12 }]);
  check('spectrum lifts the 5th harmonic 12 dB: ' + dB(y[4]).toFixed(2), Math.abs(dB(y[4]) - 12) < 0.01 && Math.abs(dB(y[0])) < 2);
  y = H.lfo(SR, SR, 5, 10, 0.25, 0.2);
  check('lfo is silent before its delay and full after its fade', H.peak(y.subarray(0, SR * 0.25)) === 0 && Math.abs(H.peak(y.subarray(SR * 0.5)) - 10) < 0.01);
  y = H.delay(H.fade(H.noise(4800, 2), SR, 0.01, 0.01), SR, 0.05, 0, 0.5);
  check('delay', y.length === 4800);
  y = H.crush(H.partials([{ f: 100, a: 0.9 }], SR, SR), SR, 11025, 8);
  check('crush holds and rounds', y[1] === y[0] && Math.abs(y[0] * 128 - Math.round(y[0] * 128)) < 1e-6);
  y = H.env(H.partials([{ f: 100, a: 1 }], SR, SR), SR, [[0, 0], [0.5, 1]]);
  check('env / curve', Math.abs(H.curve(SR, SR, [[0, 0], [0.5, 1]])[SR / 4] - 0.5) < 1e-3 && H.curve(SR, SR, [[0.1, 2], [0.5, 1]])[0] === 2);
  ['room', 'hall', 'chapel', 'spring'].forEach(function (kind) {
    var t0 = process.hrtime.bigint(); ir = H.ir(kind, SR); var ms = Number(process.hrtime.bigint() - t0) / 1e6;
    e = 0; for (i = 0; i < ir[0].length; i++) e += ir[0][i] * ir[0][i];
    var c = 0, ea = 0, eb = 0; for (i = 0; i < ir[0].length; i++) { c += ir[0][i] * ir[1][i]; ea += ir[0][i] * ir[0][i]; eb += ir[1][i] * ir[1][i]; }
    /* T60 from the backward-integrated energy, -5 to -35 dB */
    var sch = new Float64Array(ir[0].length), acc = 0, a5 = -1, a35 = -1;
    for (i = ir[0].length - 1; i >= 0; i--) { acc += ir[0][i] * ir[0][i]; sch[i] = acc; }
    for (i = 0; i < sch.length; i++) { var d = 10 * Math.log(sch[i] / sch[0] + 1e-30) / Math.LN10; if (a5 < 0 && d <= -5) a5 = i; if (a35 < 0 && d <= -35) { a35 = i; break; } }
    check('ir ' + kind + ': ' + (ir[0].length / SR).toFixed(2) + ' s, energy ' + e.toFixed(4) + ', T60 ' + ((a35 - a5) / SR * 2).toFixed(2) + ' s, L/R correlation ' + (c / Math.sqrt(ea * eb)).toFixed(2) + ', ' + ms.toFixed(1) + ' ms',
          Math.abs(e - 1) < 1e-3 && Math.abs(c / Math.sqrt(ea * eb)) < 0.5);
  });
  console.log(bad ? 'HELPERS: ' + bad + ' FAILED' : 'HELPERS: all pass');
  process.exit(bad ? 1 : 0);
}

/* --------------------------------------------------------- one voice */
function measure(id, outdir) {
  var R = Instruments.info(id), dir = path.join(outdir, id), rep = { id: id, name: R.name, notes: [], fail: [] }, MIDIS = [60, 69, 81, 93], LENS = [0.14, 0.48, 1.6],
      i, j, r, out, times = [], t, f, c, sustained, lay, d, k, mj, w0 = warned, ph, I, raw = {};
  fs.mkdirSync(dir, { recursive: true });
  function fail(s) { rep.fail.push(s); }
  /* once round to warm the JIT, then the round that is timed */
  for (i = 0; i < MIDIS.length; i++) Instruments.render(id, MIDIS[i], 'note', SR, null, 0.48);
  for (i = 0; i < MIDIS.length; i++) for (j = 0; j < LENS.length; j++) {
    out = new Float32Array(Math.round(4.2 * SR));
    r = playNote(out, 0, id, MIDIS[i], 0.17, LENS[j], 'note');
    if (!r.layers.length) { fail('nothing rendered for ' + MIDIS[i]); continue; }
    raw[MIDIS[i] + '_' + LENS[j]] = out;
    wav(path.join(dir, 'n' + MIDIS[i] + '_' + LENS[j] + '.wav'), out);
    t = 0; for (k = 0; k < r.layers.length; k++) t += r.layers[k].ms;
    times.push(t);
    lay = r.layers[0]; sustained = lay.sustain; f = hz(lay.midi);
    var N = { midi: MIDIS[i], len: LENS[j], sounding: lay.midi, ms: +t.toFixed(2), peakBuf: 0 };
    for (k = 0; k < r.layers.length; k++) {
      d = r.layers[k].data; mj = 0;
      N.peakBuf = Math.max(N.peakBuf, +H.peak(d).toFixed(3));
      if (R.sample) continue;                 /* a slice of a recording: its edges are the engine's envelope's business */
      var s, near = 0;
      for (s = 1; s < d.length; s++) { if (Math.abs(d[s] - d[s - 1]) > mj) mj = Math.abs(d[s] - d[s - 1]); if (d[s] !== 0 && Math.abs(d[s]) < 1e-15) N.denormal = true; }
      if (Math.abs(d[0]) >= 0.001 || Math.abs(d[d.length - 1]) >= 0.001) { N.edge = true; fail('edge not silent ' + MIDIS[i]); }
      /* A CLICK is a jump that happens ONCE. A bright string at a peak of
         0.8 moves 0.8 between samples all the time and a band-limited
         sawtooth does it every period, so "any jump over 0.5" is not the
         test; "a jump over 0.5 with nothing else like it" is. */
      N.jump = +mj.toFixed(3);
      if (mj > 0.5) { for (s = 1; s < d.length; s++) if (Math.abs(d[s] - d[s - 1]) > 0.5 * mj) near++; if (near < 3) fail('a lone jump of ' + mj.toFixed(2) + ' at ' + MIDIS[i]); }
      if (N.denormal) fail('denormal tail ' + MIDIS[i]);
      if (H.peak(d) > 1.0001) fail('buffer peak over 1.0 at ' + MIDIS[i]);
    }
    if (lay.midi <= 96 && LENS[j] !== 0.14) {
      c = sustained ? f0median(out, f, 0.10, Math.min(0.25, LENS[j] * 0.9)) : f0median(out, f, 0.03, 0.18);
      N.cents = isFinite(c) ? +cents(c, f).toFixed(1) : null;
      c = partialHz(out, f, sustained ? 0.10 : 0.03, sustained ? Math.min(0.3, LENS[j] * 0.8) : 0.25, 120);
      N.centsPartial = isFinite(c) ? +cents(c, f).toFixed(1) : null;
    }
    rep.notes.push(N);
  }
  rep.sustained = !!sustained; rep.sample = !!R.sample;
  rep.ms = { mean: +(times.reduce(function (a, b) { return a + b; }, 0) / times.length).toFixed(2), max: +Math.max.apply(null, times).toFixed(2) };
  if (rep.ms.mean > 6) fail('render mean ' + rep.ms.mean + ' ms > 6');
  if (rep.ms.max > 12) fail('render max ' + rep.ms.max + ' ms > 12');
  /* pitch: within 10 cents by either measure (an inharmonic voice is
     judged on its lowest partial, a harmonic one on its period) */
  rep.cents = { worst: 0, worstPartial: 0 };
  rep.notes.forEach(function (N) {
    if (N.cents === undefined) return;
    var a = N.cents === null ? 999 : Math.abs(N.cents), b = N.centsPartial === null ? 999 : Math.abs(N.centsPartial);
    rep.cents.worst = Math.max(rep.cents.worst, a); rep.cents.worstPartial = Math.max(rep.cents.worstPartial, b);
    if (Math.min(a, b) > 10 && !R.sample) fail('pitch ' + N.midi + '/' + N.len + ': ' + N.cents + ' (period) ' + N.centsPartial + ' (partial) cents');
  });
  /* a sixteenth SPEAKS; a long note HOLDS */
  rep.speaks = 0; rep.holds = null;
  MIDIS.forEach(function (m) {
    var a = raw[m + '_0.14'], b = raw[m + '_0.48'], c2 = raw[m + '_1.6'], v;
    if (a && b) { v = dB(rms(a, 0.02, 0.14)) - dB(rms(b, 0.02, 0.14)); rep.speaks = Math.min(rep.speaks, +v.toFixed(1)); }
    if (c2 && sustained) { v = dB(rms(c2, 1.2, 1.5)) - dB(rms(c2, 0.2, 0.5)); rep.holds = rep.holds === null ? +v.toFixed(1) : (Math.abs(v) > Math.abs(rep.holds) ? +v.toFixed(1) : rep.holds); }
  });
  if (rep.speaks < -9) fail('a sixteenth is ' + rep.speaks + ' dB under the same note held');
  if (sustained && !R.sample && Math.abs(rep.holds) > 6) fail('a long note moves ' + rep.holds + ' dB');
  if (warned > w0) fail('the engine warned (not-a-number samples?)');
  /* the phrase */
  ph = phraseOf(id);
  wav(path.join(dir, 'phrase.wav'), ph.x);
  I = lufs(ph.x);
  rep.dry = { lufs: I, peak: +dB(H.peak(ph.x)).toFixed(1), level: R.level === undefined ? 1 : R.level };
  rep.dry.setLevel = I === null ? null : +(rep.dry.level * Math.pow(10, (REF_LUFS - I) / 20)).toFixed(4);
  rep.fingerprint = fingerprint(ph.x, raw['69_1.6'] || ph.x, median(ph.notes.map(function (n) { return n.layers.length ? n.layers[0].midi : 0; })));
  /* parts */
  if (R.bed) {
    var bed = Instruments.renderBed(id, SR); out = new Float32Array(7 * SR);
    for (i = 0; i < out.length; i++) out[i] = bed.data[i % bed.data.length] * bed.gain * 0.5;
    wav(path.join(dir, 'bed.wav'), out);
    rep.bed = { lufs: lufs(out), ms: +bed.ms.toFixed(1), seam: +Math.abs(bed.data[0] - bed.data[bed.data.length - 1]).toFixed(4), seconds: +(bed.data.length / SR).toFixed(2) };
    rep.bed.under = rep.bed.lufs === null || I === null ? null : +(I - rep.bed.lufs).toFixed(1);
  }
  if (R.bass) {
    out = new Float32Array(4 * SR); var ref = new Float32Array(4 * SR);
    for (i = 0; i < 4; i++) { r = playNote(out, i * 0.8, id, 43, 0.17, 0, 'note', 'bass'); houseBass(ref, i * 0.8, 43, 0.15); }
    wav(path.join(dir, 'bass.wav'), out);
    rep.bass = { lufs: lufs(out), house: lufs(ref), ms: +r.layers[0].ms.toFixed(2) };
    rep.bass.delta = +(rep.bass.lufs - rep.bass.house).toFixed(1);
    c = f0median(out, hz(r.layers[0].midi), 0.05, 0.3);
    rep.bass.cents = isFinite(c) ? +cents(c, hz(r.layers[0].midi)).toFixed(1) : null;
  }
  if (R.beat) {
    rep.beat = {};
    var hum = new Float32Array(4 * SR);
    for (i = 0; i < 8; i++) playNote(hum, i * 0.4, id, 65, 0.045, 0.4, 'hum');
    rep.beat.humLufs = lufs(hum);
    for (k = 1; k <= 3; k++) {
      out = new Float32Array(4 * SR);
      for (i = 0; i < 8; i++) r = playNote(out, i * 0.4, id, 0, 0.17, 0, 'note', 'beat' + k);
      wav(path.join(dir, 'beat' + k + '.wav'), out);
      rep.beat['str' + k] = { lufs: lufs(out), peak: +dB(H.peak(out)).toFixed(1), ms: +r.layers[0].ms.toFixed(2) };
    }
  }
  fs.writeFileSync(path.join(dir, 'report.json'), JSON.stringify(rep, null, 1));
  return rep;
}
function show(rep) {
  var fp = rep.fingerprint;
  console.log('\n' + rep.id + '  (' + rep.name + ')  ' + (rep.fail.length ? 'FAIL: ' + rep.fail.join('; ') : 'PASS'));
  console.log('  render ms   mean ' + rep.ms.mean + '  max ' + rep.ms.max + '      (limits 6 / 12)');
  if (rep.sample) console.log('  pitch       a recording: see the table of noises below (he is judged against his own true pitch, and never looped)');
  else console.log('  pitch       worst ' + rep.cents.worst.toFixed(1) + ' cents by period, ' + rep.cents.worstPartial.toFixed(1) + ' by lowest partial   (limit 10)');
  console.log('  speaks      ' + rep.speaks + ' dB (limit -9)' + (rep.sample ? '' : rep.sustained ? '     holds ' + rep.holds + ' dB (limit +-6)' : '     struck'));
  console.log('  dry phrase  ' + rep.dry.lufs + ' LUFS, peak ' + rep.dry.peak + ' dBFS, level ' + rep.dry.level + '   -> set level to ' + rep.dry.setLevel + ' for ' + REF_LUFS + ' (DRY: trust instruments_measure.sh for the wet chain)');
  if (rep.bed) console.log('  bed         ' + rep.bed.lufs + ' LUFS = ' + rep.bed.under + ' dB under the phrase; ' + rep.bed.seconds + ' s loop, seam ' + rep.bed.seam + ', ' + rep.bed.ms + ' ms');
  if (rep.bass) console.log('  bass        ' + rep.bass.lufs + ' LUFS vs house ' + rep.bass.house + ' (' + rep.bass.delta + ' dB), ' + rep.bass.cents + ' cents, ' + rep.bass.ms + ' ms');
  if (rep.beat) console.log('  beat        str3 ' + rep.beat.str3.lufs + '  str2 ' + rep.beat.str2.lufs + '  str1 ' + rep.beat.str1.lufs + ' LUFS   (a hummed note: ' + rep.beat.humLufs + ')');
  console.log('  fingerprint centroid ' + fp.centroid + ' Hz, attack ' + fp.attackMs + ' ms, sustain ' + fp.sustain + ' dB, AM ' + fp.am + ' %, flatness ' + fp.flatness + ' dB, f0 MIDI ' + fp.f0);
  console.log('              bands ' + fp.bands.join(' '));
}

/* Billy: is every noise where the table says, and which does each note get */
function billy(outdir) {
  var R = Instruments.info('billy'), i, r, lay, out, f, rows = [], m, picks = [];
  console.log('\nBILLY: each noise off the tape (rate 1), measured against its f0');
  for (i = 0; i < R.notes.length; i++) {
    var ref = 69 + 12 * Math.log(R.notes[i].f0 / 440) / Math.LN2 + (R.notes[i].sharp || 0) / 100;
    out = new Float32Array(hurm.subarray(Math.round(R.notes[i].at * SR), Math.round((R.notes[i].at + R.notes[i].len) * SR)));     /* straight off the tape: no picking */
    f = f0median(out, R.notes[i].f0, 0.10, R.notes[i].len - 0.12);
    var fh = f0median(out, R.notes[i].f0, 0.07, 0.45);
    rows.push({ take: i, ref: +ref.toFixed(2), f0: R.notes[i].f0, measured: +f.toFixed(1), cents: +cents(f, R.notes[i].f0).toFixed(0), firstHalfSecondCents: +cents(fh, R.notes[i].f0).toFixed(0), sharp: R.notes[i].sharp || 0,
                rms: +dB(rms(out, 0.10, R.notes[i].len - 0.1)).toFixed(1) });
    console.log('  noise ' + i + '  filed at MIDI ' + ref.toFixed(2) + '  f0 ' + R.notes[i].f0 + ' Hz  whole noise ' + f.toFixed(1) + ' Hz = ' + cents(f, R.notes[i].f0).toFixed(0) + ' cents; first half second ' + cents(fh, R.notes[i].f0).toFixed(0) + ' cents (sharp: ' + (R.notes[i].sharp || 0) + ')   rms ' + dB(rms(out, 0.10, R.notes[i].len - 0.1)).toFixed(1) + ' dBFS');
  }
  console.log('BILLY: the tune\'s range, requested MIDI -> the noise taken, how far it is moved, where it lands');
  for (m = 55; m <= 96; m++) {
    out = new Float32Array(2 * SR);
    r = Instruments.render('billy', m, 'note', SR, null, 0.48); lay = r.layers[0];
    play(out, 0, lay, 0.17, 0.5);
    f = f0median(out, hz(lay.midi), 0.12, 0.40);
    picks.push({ midi: m, target: +lay.midi.toFixed(2), take: lay.take, d: +lay.d.toFixed(2), rate: +lay.rate.toFixed(3), cents: isFinite(f) ? +cents(f, hz(lay.midi)).toFixed(0) : null });
    console.log('  ' + m + ' -> sounds ' + lay.midi + '  noise ' + lay.take + '  moved ' + (lay.d >= 0 ? '+' : '') + lay.d.toFixed(2) + ' st (rate ' + lay.rate.toFixed(3) + ')  lands ' + (isFinite(f) ? cents(f, hz(lay.midi)).toFixed(0) : '?') + ' cents');
  }
  r = Instruments.render('billy', 81, 'spark', SR, null, 0.5); lay = r.layers[0];
  console.log('  sparkle 81 -> sounds ' + lay.midi + '  noise ' + lay.take + '  moved +' + lay.d.toFixed(2) + ' st (rate ' + lay.rate.toFixed(3) + '), gate ' + lay.gate.toFixed(2) + ' s');
  r = Instruments.render('billy', 65, 'note', SR, null, 0.14); lay = r.layers[0];
  console.log('  a sixteenth (0.14 s): gate ' + lay.gate.toFixed(3) + ' s, taken up 70 ms into the noise (the scoop skipped)');
  fs.writeFileSync(path.join(outdir, 'billy', 'billy.json'), JSON.stringify({ takes: rows, picks: picks }, null, 1));
}

/* --hurm: Billy's recording as a data uri, for the audition page */
function writeHurm() {
  var b64 = fs.readFileSync(path.join(ROOT, 'Assets/sounds/hurm.mp3')).toString('base64'), file = path.join(ROOT, 'tools/instruments_hurm.js');
  fs.writeFileSync(file, [
    '/* ------------------------------------------------------------------',
    "   Land of Doodads - Billy's recording, for tools/instruments.html ONLY.",
    '',
    '   GENERATED from Assets/sounds/hurm.mp3: do not edit, regenerate, from',
    '   the project folder, whenever that file is cut again:',
    '',
    '     node tools/instruments_render.js --hurm',
    '',
    '   Why it exists: the audition page is opened by double-click, a file://',
    '   page may not fetch its neighbours, and js/audio.js already knows to',
    '   take a sound from window.DOODAD_SOUNDS when it is there - which is',
    '   exactly how the single-file build carries every recording. So this',
    '   file sets that, and must be loaded BEFORE js/audio.js. The game itself',
    '   never loads it: the build inlines the mp3 on its own.',
    '------------------------------------------------------------------ */',
    "window.DOODAD_SOUNDS = { hurm: 'data:audio/mpeg;base64," + b64 + "' };", ''].join('\n'));
  console.log('wrote ' + file + ' (' + b64.length + ' characters of base64)');
  process.exit(0);
}

/* -------------------------------------------------------------- main */
if (flags.hurm) writeHurm();
if (flags.helpers) helpers();
if (pos.length < 2) { console.log('usage: node tools/instruments_render.js <id|id,id|all> <outdir> [--test]\n       node tools/instruments_render.js --helpers'); process.exit(2); }
var ids = pos[0] === 'all' ? Instruments.list().filter(function (id) { return id.charAt(0) !== '_'; }) : pos[0].split(','), OUT = path.resolve(pos[1]), reps = [], bad = 0;
fs.mkdirSync(OUT, { recursive: true });
var hurm = null;
if (ids.indexOf('billy') >= 0) {
  hurm = decodeHurm();
  if (hurm) Instruments.feed('hurm', hurm, SR); else console.log('billy: ffmpeg could not decode Assets/sounds/hurm.mp3');
}
/* the reference: today's electric piano on the same phrase */
(function () {
  var x = new Float32Array(7 * SR), i, lone = new Float32Array(Math.round(4.2 * SR)), I;
  for (i = 0; i < PHRASE.length; i++) ep(x, i * SLOT, PHRASE[i], i % 4 === 0 ? 0.17 : 0.15, i % 4 === 0 ? 1.0 : 0.8);
  ep(lone, 0, 69, 0.17, 0.8);
  wav(path.join(OUT, 'ref_ep.wav'), x);
  I = lufs(x);
  console.log('reference: the house electric piano on the standard phrase = ' + I + ' LUFS (the plan measured ' + REF_LUFS + '), peak ' + dB(H.peak(x)).toFixed(1) + ' dBFS');
  reps.push({ id: 'ep', name: 'house electric piano', fingerprint: fingerprint(x, lone, 67), ref: true });
})();
ids.forEach(function (id) {
  if (!Instruments.has(id)) { console.log('\n' + id + ': no such voice (defined: ' + Instruments.list().join(' ') + ')'); bad++; return; }
  var rep = measure(id, OUT);
  show(rep); reps.push(rep);
  if (rep.fail.length) bad++;
  if (id === 'billy') billy(OUT);
});
if (reps.length > 2) {
  console.log('\nDISTINCTNESS (a pair needs two differences; * = fewer)');
  var i, j, hits, poor = 0;
  for (i = 0; i < reps.length; i++) for (j = i + 1; j < reps.length; j++) {
    hits = distinct(reps[i].fingerprint, reps[j].fingerprint);
    if (hits.length < 2) { poor++; console.log('  * ' + reps[i].id + ' / ' + reps[j].id + ': ' + (hits.join(', ') || 'nothing')); }
  }
  console.log(poor ? '  ' + poor + ' pair(s) too alike' : '  every pair is distinct (' + (reps.length * (reps.length - 1) / 2) + ' pairs)');
  fs.writeFileSync(path.join(OUT, 'fingerprints.json'), JSON.stringify(reps.map(function (r) { return { id: r.id, fingerprint: r.fingerprint }; }), null, 1));
}
process.exit(bad ? 1 : 0);
