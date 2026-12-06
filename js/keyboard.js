/* ------------------------------------------------------------------
   Land of Doodads - THE JUNGLE / THE KEYBOARD (6-3)

   The electric keyboard on its X stand under the loft bed, seen from the
   player's stool: the shutters glowing behind it, the black music rest
   standing up off the body, the keys along the bottom of the screen and
   the bed's slats overhead.

   YOU ARE PLAYING IT. The lane is a sheet of music: a five-line treble
   staff is ruled across it and height IS pitch, ten pixels a step. Every
   plank stands on a downbeat of a real tune and its gap is that note;
   the notes between the planks are printed on the staff where they
   belong, so the printed line leads from one gap to the next. Thread a
   plank and the keyboard plays its note; fly through a printed note and
   you play that one too (miss it and the keyboard hums it under its
   breath, so the tune never stops and never depends on you being good).
   Four tunes, sixteen planks each, all long out of copyright:
   FRERE JACQUES, THE ENTERTAINER, FUR ELISE, IN THE HALL OF THE MOUNTAIN
   KING (which then comes round again a step higher, twice).

   AND PLAYING IT PAYS. Five printed notes played in a row are worth +3,
   and every five after that in the same row again. The staff keeps the
   count on its own five lines: each note played turns one more of them
   gold, bottom line first; the fifth flashes all five, a gold +3 goes up
   off the note, and the lines are ink again. What counts is every note
   he plays himself, the plank's own note in its gap as well: it lights
   like the rest, so it is one of the five he counts (round 3 left it out,
   and the +3 came on what looked like the sixth). A note the house plays
   for him while he cannot be hurt (the wave, the blink after a save)
   neither counts nor breaks the row. One thing breaks it: a printed
   note missed. The +3 is flat, as SONG CLEAR's +2 is, heat or no heat.

   WHAT FALLS IS THE LEFT HAND. Piano-roll NOTE BARS come off the slats,
   each over the key it belongs to, a thin line of its colour running down
   to that key from the moment it appears. A bar falls at a steady rate
   chosen so that it LANDS ON THE BEAT, sounds its bass note and presses
   its key. In the air it kills. From 12 they come as two-note chords,
   from 14 as three-note arpeggios (a staircase), and from 26 each tune
   has one FERMATA: the bars stop, four hang on the slats, and come down
   together, slowly, as one held chord - a slope to get over.

   THE RULES THIS FILE KEEPS
   - The slats KILL (CEIL_KILLS), and so do the keys.
   - The level is whole with the sound off: the staff, the printed notes,
     the drop lines and the keys that light say everything the ear would.
   - makePillar ignores the engine's rolled gapY (the engine keeps its
     own wander and never reads ours back) and sets the gap from the
     tune. Gap notes are chosen so neighbours are never more than 60 px
     apart, and usually 10..40.
   - stepDrop is clone-safe for Pepper: it reads the ledger, writes only
     the drop it is handed, and rolls only the drop's own dice.
   - SOUND. This is the one bay allowed to call Audio3.tone itself, and it
     does so ONLY from stepWorld (never a maker, a stepDrop or a draw):
     a tune needs several voices on one frame, each at its own pitch, and
     the ledger's single `cry` cannot carry that. Everything it sounds is
     scheduled at most a twentieth of a second ahead, so a pause cuts it.
   - THE LADDER DOES NOT HEAR THE BONUS. The engine pays ledger.pay into
     its pace as well as the score, and every rung in here is keyed to
     pace; so each rung reads the pace LESS what the fives have paid
     (S.bonus), the number it read before the bonus existed, and the bars
     are held until that number reaches the tune's dropScore. Playing the
     tune well never brings the left hand in early.
   - No maker's name anywhere: the body says DOODADIO and the headphone
     cups are plain red.
------------------------------------------------------------------ */
'use strict';

var Piano = (function () {

  var J = Jungle.P;
  var CEIL = Jungle.CEIL, FLOOR = Jungle.FLOOR, END_MIN = Jungle.END_MIN;
  var wrap = Jungle.wrap, hash = Jungle.hash, glow = Jungle.glow, blitBelowCeil = Jungle.blitBelowCeil;
  var LANE_H = FLOOR - CEIL;
  var HOME_X = 116;            /* where the doodad flies; the beat is counted against this column */

  /* ---------------------------------------------------------------- P */
  var P = {
    wall: J.wall, wallShade: J.wallShade, wallDeep: '#84847a',
    sun: J.sun, sunGold: J.sunGold,
    shutter: J.shutter, louvre: '#e6e3d8', louvreShade: J.louvreShade, louvreDeep: '#a9a99d',
    casing: '#f7f5ee', casingShade: '#c9c8bd',
    body: J.keyboard, bodyLit: '#2c2e34', bodyHi: '#4d515b', bodyEdge: '#07070a',
    rest: '#26282d', restLit: '#40434b', restDark: '#131417',          /* the PLANKS' strip of it: near black */
    farRest: '#8d8f8c', farRestLit: '#a8aaa5', farRestDark: '#7b7d7a', /* the rest itself, standing back: no dark edge */
    slatFace: '#d6d0bd', slatLip: '#ece7d6', slatUnder: '#b4ad98', stileShade: '#bfb9a6',
    key: J.keys, keyShade: '#d5d2c6', keyLine: '#8f8c82', keyFront: '#bcb8aa',
    black: '#17181b', blackHi: '#3a3d45',
    lcd: '#a9bd8f', lcdDark: '#7d9068', lcdInk: '#22301c',
    button: '#3a3d44', buttonHi: '#5b5f69', yellow: '#e6c62e',
    brand: '#b79b52',
    red: J.headphone, redHi: '#f0605a', redDark: '#8f1c1c',
    /* the loft bed, in THE LECTERN's pigments: it is the same bed */
    pine: '#d9bd8c', pineLit: '#ead4a6', pineShade: '#b0935f', pineDeep: '#7d6540',
    white: '#efede4', whiteLit: '#fbfaf5', whiteShade: '#cfcbbd', whiteDeep: '#aaa698', lidEdge: '#2a2622',
    slat: '#d9bd8c', slatGap: '#4d483f', rail: '#efede4',
    ink: '#221d1a', paper: '#fbf6e6',
    print1: '#2a2a2c', print2: '#5c5c5e', print3: '#8e8e8f', print4: '#c4c4c2', print5: '#ecece8',
    desk: '#f1efe8', deskShade: '#c9c6bb', house: '#d9b98a', houseDark: '#a88654',
    jade: '#5fae9a', jadeLit: '#93d8bd',
    gold: '#f2cf6a', goldHi: '#fff1b8', goldDeep: '#b8862c',
    outline: '#050506', void: '#0b0805'
  };

  /* one colour per letter name, C D E F G A B: the room's one rainbow */
  var HUE     = ['#e8413c', '#f08a2c', '#f2d13c', '#4fbf5a', '#3cc6d8', '#4a7df0', '#a45ee8'];
  var HUE_HI  = ['#ffa39c', '#ffc98a', '#fff3a0', '#aef0a8', '#aef2fa', '#a9c4ff', '#d9b6ff'];
  var HUE_LOW = ['#8a1f1c', '#96500f', '#96801a', '#22702c', '#167684', '#1f3f96', '#5a2a8c'];
  var HUE_RGB = ['232,65,60', '240,138,44', '242,209,60', '79,191,90', '60,198,216', '74,125,240', '164,94,232'];

  var FX = {
    motes: Jungle.AIR.motes, motesHi: Jungle.AIR.motesHi,
    puff: '#efe6cf', puffHi: '#ffffff',            /* a breath of dust off the slats as a bar lets go */
    ground: '#f5f3ec', groundHi: '#ffffff',         /* chips of ivory                                  */
    splat: '#cfd8d3', splatHi: '#ffffff',           /* every bar carries its own colours anyway        */
    hot: '#f0522e', hotMid: '#ff8a47', hotHi: '#ffd08a',
    heat: '#f0522e', heatEdge: '#b8321a',
    glowCore: '255,208,138', glowEdge: '240,82,46'
  };

  var WARN = {
    ceil:   ['♪ FRERE JACQUES ♪',  'MIND THE SLATS OVERHEAD'],
    drop:   ['▼ NOTE BARS ▼',      'THE LINE SHOWS THE KEY'],
    chord:  ['▼ CHORDS ▼',         'TWO BARS AT ONCE'],
    arp:    ['▼ ARPEGGIOS ▼',      'THREE BARS, A STAIRCASE'],
    rest:   ['▲ FERMATA ▲',        'A HELD CHORD: GET OVER IT'],
    five:   ['♪ 5 IN A ROW +3 ♪',  'PLAY THE PRINTED NOTES'],
    clear0: ['♪ SONG CLEAR +2 ♪',  'NEXT: FRERE JACQUES'],
    clear1: ['♪ SONG CLEAR +2 ♪',  'NEXT: THE ENTERTAINER'],
    clear2: ['♪ SONG CLEAR +2 ♪',  'NEXT: FUR ELISE'],
    clear3: ['♪ SONG CLEAR +2 ♪',  'NEXT: MOUNTAIN KING'],
    clearUp:['♪ SONG CLEAR +2 ♪',  'AGAIN, A STEP HIGHER']
  };

  var PREVIEW = { back: P.louvre, backAlt: P.wall, seam: P.louvreDeep,
                  beam: P.body, beamDark: P.bodyEdge, beamLight: P.bodyHi,
                  ground: P.key, groundDark: P.black, groundHi: '#ffffff',
                  spike: HUE[0], spikeHi: HUE_HI[0], air: P.sun, gloom: P.void };

  var DROP_GRAV = 150;          /* a GIFT's gravity; a note bar does not accelerate at all */
  var SPLAT_TIME = 0.45;        /* a landed bar is a flash on its key, not a mess          */
  var BOON_NAME = 'HEADPHONES', GOLD_NAME = 'WHOLE NOTE';

  /* ------------------------------------------------------------- TUNE
     levels.js reads this. The engine cannot hand a tune to its art, so
     the three spacing numbers are repeated below as SP_* and MUST match:
     the printed notes are laid out by them. */
  var SP_START = 222, SP_MIN = 192, SP_RAMP = 0.30;
  var TUNE = {
    speedStart: 114, speedMax: 178, speedRamp: 0.85,   /* MASTER's 114 -> 178; the ramp IS the accelerando            */
    gapStart: 104, gapMin: 82, gapRamp: 0.31,          /* Kitchen-level; never under 82 beneath slats that kill       */
    spacingStart: SP_START, spacingMin: SP_MIN, spacingRamp: SP_RAMP,  /* slow to close, so the beat stays steady     */
    gapDrift: 52,                                      /* unused by the picture (the tune sets the gaps); the engine's own wander still wants a number */
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,/* no spike slot: the hazard here is the left hand             */
    dropScore: 4,                                      /* the bars start once the first tune is under the fingers     */
    dropEvery: 1.35, dropEveryMin: 0.65, dropEveryRamp: 0.03,
    dropAheadMin: 96, dropAheadMax: 215,               /* where a bar lets go, in from the right edge                 */
    dropFallMin: 4, dropFallMax: 26,                   /* a gift's first speed; a bar ignores it                      */
    spicyChance: 0.06, sourChance: 0.05, whirlChance: 0.04,   /* SHARP, FLAT, CLEF. The WHOLE NOTE is rolled here (KNOB.goldP) */
    boonChance: 0.03, boonGap: 10                      /* the headphones                                              */
  };

  /* ------------------------------------------------- the bay's knobs */
  var STEP_PX = 10;             /* one scale step of height                                  */
  var MID_Y = 133, MID_POS = 34;/* the staff's middle line is B4                             */
  var EDGE = 14;                /* the least stub a plank keeps at either end                */
  var KNOB = { chordAt: 12, arpAt: 14, restAt: 26, chordP: 0.40, arpP: 0.30, restPlank: 13, goldP: 0.03 };   /* the ladder; an object so the headless checks can pull a rung down */
  var FALL_LO = 1.2, FALL_HI = 1.8, FALL_MID = 1.45;   /* seconds a bar may take to come down */
  var SPEED_CAP = 300;          /* a bar's fall follows the room's speed, but not Rocky's wave */
  var FERM_RATE = 0.5;          /* the held chord sinks at half the room's speed             */
  var TOUCH = 15;               /* how near a printed note he must fly to play it            */
  var LOOK = 0.05;              /* seconds ahead a note is handed to the audio clock         */
  var FIVE = 5, FIVE_PAY = 3;   /* printed notes in a row, and what the row is worth         */
  var FIVE_FLASH = 0.45;        /* seconds the five lines stay lit when it pays              */
  KNOB.touch = TOUCH;           /* for the headless checks: a player who never misses a note */
  KNOB.fivePay = FIVE_PAY;      /* and a five that pays nothing, to show the run is the same run */
  KNOB.dropAt = TUNE.dropScore; /* the bars' own rung, kept here because the bonus must not move it */

  /* -------------------------------------------------------- THE TUNES
     One string per PLANK: the notes of the stretch that starts on that
     plank, on an even grid (`-` holds or rests). The first note of each
     string is the plank's own - its gap. `ch` is the harmony under each
     plank as [root, third, fifth] pitch classes, for the bars. A plank
     whose downbeat falls inside a note tied over the bar line opens on
     that note with a `~` (C5~): its gap is the note still sounding, so it
     is printed and lights as he threads it, but it is not struck again. */
  var F_ = [5, 9, 0], G_ = [7, 11, 2], D_ = [2, 6, 9], Am = [9, 0, 4], E_ = [4, 8, 11],
      B_ = [11, 3, 6], Bb = [10, 2, 5], C_ = [0, 4, 7];
  var SONGS = [
    { name: 'FRERE JACQUES', canon: 8,           /* a bar to a plank, in eighths; second time round it is a round */
      planks: ['F4 - G4 - A4 - F4 -', 'F4 - G4 - A4 - F4 -',
               'A4 - Bb4 - C5 - - -', 'A4 - Bb4 - C5 - - -',
               'C5 D5 C5 Bb4 A4 - F4 -', 'C5 D5 C5 Bb4 A4 - F4 -',
               'F4 - C4 - F4 - - -', 'F4 - C4 - F4 - - -'],
      ch: [F_, F_, F_, F_, F_, F_, F_, F_] },
    { name: 'ENTERTAINER',                        /* Joplin, 1902: a bar of 2/4 to a plank, in sixteenths;
                                                     the A strain's first two phrases, pick-up and ties as he wrote them */
      planks: ['E4 C5 - E4 C5 - E4 C5', 'C5~ - - - - C5 D5 D#5',
               'E5 C5 D5 E5 - B4 D5 -', 'C5 - - - - - D4 D#4',
               'E4 C5 - E4 C5 - E4 C5', 'C5~ - - - - A4 G4 F#4',
               'A4 C5 E5 - D5 C5 A4 D5', 'D5~ - - - - - D4 D#4'],
      ch: [C_, C_, G_, C_, C_, C_, D_, G_] },
    { name: 'FUR ELISE',                          /* a bar of 3/8 to a plank, in sixteenths */
      planks: ['E5 D#5 E5 B4 D5 C5', 'A4 - - C4 E4 A4', 'B4 - - E4 G#4 B4', 'C5 - - E4 E5 D#5',
               'E5 D#5 E5 B4 D5 C5', 'A4 - - C4 E4 A4', 'B4 - - E4 C5 B4', 'A4 - - - E5 D#5'],
      ch: [Am, Am, E_, Am, Am, Am, E_, Am] },
    { name: 'MOUNTAIN KING',                      /* half a bar to a plank, in eighths */
      planks: ['A4 B4 C5 D5', 'E5 C5 E5 -', 'D#5 B4 D#5 -', 'D5 Bb4 D5 -',
               'A4 B4 C5 D5', 'E5 C5 E5 A5', 'G5 E5 C5 E5', 'G5 - - -'],
      ch: [Am, Am, B_, Bb, Am, Am, C_, C_] }
  ];
  /* the set list, sixteen planks a line: [song, semitones up] */
  var SET = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 2], [3, 4]];
  var SONG_LEN = 16;

  var LETTER = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 }, SEMI = [0, 2, 4, 5, 7, 9, 11];
  function parseNote(s) {
    if (s === '-') return null;
    var tie = s.charAt(s.length - 1) === '~';
    if (tie) s = s.slice(0, -1);
    var l = LETTER[s.charAt(0)], acc = s.charAt(1) === '#' ? 1 : s.charAt(1) === 'b' ? -1 : 0;
    var oct = +s.charAt(s.length - 1);
    return { midi: 12 * (oct + 1) + SEMI[l] + acc, pos: oct * 7 + l, acc: acc, hue: l, tie: tie };
  }
  (function () {
    for (var s = 0; s < SONGS.length; s++) {
      var sg = SONGS[s]; sg.bars = [];
      for (var i = 0; i < sg.planks.length; i++) {
        var tok = sg.planks[i].split(' '), bar = [];
        for (var k = 0; k < tok.length; k++) bar.push(parseNote(tok[k]));
        sg.bars.push(bar);
      }
      sg.n = sg.bars[0].length;
    }
  })();
  function yOfPos(pos) { return MID_Y - STEP_PX * (pos - MID_POS); }
  var forced = 0;               /* the headless checks may start further down the set list */
  function setAt(pn) { return SET[(Math.floor(pn / SONG_LEN) + forced) % SET.length]; }

  /* ------------------------------------------------------- THE VOICES
     An electric piano out of the three things Audio3 has: a sine for the
     body with a long soft tail, a quiet triangle an octave up for the
     bark of the tine, and a breath of a third voice two octaves up that
     is gone in a tenth of a second (the "ting"). Called from stepWorld
     only. `when` is seconds from now.                                  */
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function ep(m, vol, when, tail) {
    var f = hz(m);
    Audio3.tone({ from: f, dur: tail || 0.85, type: 'sine', vol: vol, delay: when, attack: 0.005 });
    Audio3.tone({ from: f * 2, dur: 0.26, type: 'triangle', vol: vol * 0.20, delay: when, attack: 0.004 });
    Audio3.tone({ from: f * 4, dur: 0.09, type: 'sine', vol: vol * 0.10, delay: when, attack: 0.003 });
  }
  /* the left hand: rounder and lower, with the small thump of the key bed */
  function bass(m, vol, when) {
    if (window.Instruments && Instruments.bass(vox(), m, vol, when)) return;
    var f = hz(m);
    Audio3.tone({ from: f, dur: 0.95, type: 'triangle', vol: vol, delay: when, attack: 0.008 });
    Audio3.tone({ from: f * 2, dur: 0.4, type: 'sine', vol: vol * 0.35, delay: when, attack: 0.006 });
    Audio3.noise({ freq: 260, dur: 0.05, vol: vol * 0.3, q: 0.8, delay: when });
  }
  function tick(when, strong, str) {
    if (window.Instruments && Instruments.beat(vox(), when, str || (strong ? 2 : 1))) return;
    Audio3.noise({ freq: 6400, dur: 0.022, vol: strong ? 0.030 : 0.016, q: 3, delay: when });
  }
  /* THE DOODAD'S OWN INSTRUMENT (js/instruments.js). Every note that was the
     electric piano's is offered to the instrument of whoever is flying; it
     says no for a doodad it has never heard of, with the sound off, or while
     a note is still being made, and then the piano above plays it exactly as
     it always did. `role` says what the note is for, `len` how long it is
     written to last (an organ holds what a piano only strikes). */
  function vox() { return (window.Game && Game.selection && Game.selection.doodad) || ''; }
  function sing(m, vol, when, tail, role, len) {
    if (window.Instruments && Instruments.note(vox(), m, vol, when, len || tail, role)) return;
    ep(m, vol, when, tail);
  }
  /* how long a note is written to last: on to the next one that is struck
     (a tied note is not), at the speed the room is going now */
  function heldFor(S, i, speed) {
    var n = S.notes[i], j, m;
    for (j = i + 1; j < S.notes.length; j++) { m = S.notes[j]; if (m.midi && !m.tie) return (m.wx - n.wx) / speed; }
    return 0.8;
  }
  /* every pitch the set list can ask an instrument for, the tune being
     played first, so the notes are made while GET READY is still up */
  function warmList() {
    var out = [], s, b, k, nt, o, add = [0, 12, -12, 24];
    for (o = 0; o < add.length; o++) for (s = 0; s < SET.length; s++) {
      var st = SET[(s + forced) % SET.length], sg = SONGS[st[0]];
      for (b = 0; b < sg.bars.length; b++) for (k = 0; k < sg.bars[b].length; k++) {
        nt = sg.bars[b][k]; if (nt) out.push(nt.midi + st[1] + add[o]);
      }
    }
    return out;
  }
  var warmed = null;
  var demoRoot = 65;            /* the tune just finished, for `keyboard.demo` (sound only) */
  Audio3.define('keyboard.demo', function () {       /* SONG CLEAR: a small run up the chord, high and light */
    var st = [0, 4, 7, 12, 16];
    for (var i = 0; i < st.length; i++) sing(demoRoot + 12 + st[i], 0.07, 0.02 + i * 0.07, 0.5, 'demo');
  });
  Audio3.define('keyboard.cluster', function () {    /* a forearm on the low keys */
    var st = [36, 37, 38, 40, 41, 43];
    for (var i = 0; i < st.length; i++) {
      Audio3.tone({ from: hz(st[i]), to: hz(st[i]) * 0.97, dur: 0.9, type: 'triangle', vol: 0.11, delay: i * 0.004 });
    }
    Audio3.noise({ freq: 240, dur: 0.16, vol: 0.16, q: 0.6 });
  });
  Audio3.define('keyboard.rest', function () {       /* the conductor's hand goes up: a held, hollow fifth */
    if (!(window.Instruments && Instruments.note(vox(), 69, 0.08, 0, 0.9, 'rest'))) Audio3.tone({ from: hz(69), dur: 0.9, type: 'sine', vol: 0.08, attack: 0.08 });
    if (!(window.Instruments && Instruments.note(vox(), 76, 0.06, 0, 0.9, 'rest'))) Audio3.tone({ from: hz(76), dur: 0.9, type: 'sine', vol: 0.06, attack: 0.12 });
  });
  Audio3.define('keyboard.flap', function () {       /* a damped key: offered to the engine, see SFX_MAP */
    Audio3.noise({ freq: 1500, dur: 0.05, vol: 0.035, q: 0.9 });
    Audio3.tone({ from: 240, to: 330, dur: 0.06, type: 'sine', vol: 0.035 });
  });
  Audio3.define('keyboard.hush', function () {});    /* a banner with music under it wants no warning beep */

  /* ============================================================ BAKING */
  var T = {};
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function hexRGB(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function mix(a, b, k) {
    var A = hexRGB(a), B = hexRGB(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * k) + ',' + Math.round(A[1] + (B[1] - A[1]) * k) + ',' +
           Math.round(A[2] + (B[2] - A[2]) * k) + ')';
  }
  /* a sprite from rows of characters and a palette keyed by character */
  function sprite(rows, pal) {
    var t = makeCanvas(rows[0].length, rows.length), y, x, ch;
    for (y = 0; y < rows.length; y++) for (x = 0; x < rows[y].length; x++) {
      ch = rows[y].charAt(x);
      if (pal[ch]) dot(t.ctx, x, y, pal[ch]);
    }
    return t;
  }
  /* a 1 px ring of `col` under everything already drawn on the sheet */
  function ringUnder(t, col) {
    var c = t.ctx, src = c.getImageData(0, 0, t.w, t.h).data, x, y;
    function on(px, py) { return px >= 0 && py >= 0 && px < t.w && py < t.h && src[(py * t.w + px) * 4 + 3] > 0; }
    c.fillStyle = col;
    for (y = 0; y < t.h; y++) for (x = 0; x < t.w; x++) {
      if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) c.fillRect(x, y, 1, 1);
    }
    return t;
  }
  /* a smooth path, made hard: anything over half covered is a pixel */
  function harden(t, col) {
    var c = t.ctx, img = c.getImageData(0, 0, t.w, t.h), d = img.data, C = hexRGB(col), i;
    for (i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 110) { d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; d[i + 3] = 255; } else d[i + 3] = 0;
    }
    c.putImageData(img, 0, 0);
    return t;
  }

  /* ---- the far wall: the shutters, the wall, the print, the desk's corner (0.4) */
  var FAR_W = 720, PAR_FAR = 0.4;
  /* the sun's bars on the wall: THE BOOKSHELF's shape and lean exactly
     (its bakeSun), so the room's signature is one drawing in every bay */
  function sunAlpha(x, y) {
    var u = x + (y - 109) * 0.30 - 120;
    if (Math.abs(u) > 78 || Math.abs(u) < 5) return 0;
    var v = y - (240 - x) * 0.16 + 30;
    if (v < 26 || v > 196) return 0;
    var m = ((v % 14) + 14) % 14;
    if (m >= 9) return 0;
    var a = (m < 1 || m >= 8) ? 0.24 : 0.46;
    return Math.abs(u) > 74 ? a * 0.5 : a;
  }
  function disc(c, cx, cy, r, col) {
    c.fillStyle = col;
    for (var y = -r; y <= r; y++) {
      var hw = Math.floor(Math.sqrt(r * r + r * 0.8 - y * y));
      c.fillRect(cx - hw, cy + y, hw * 2 + 1, 1);
    }
  }
  /* THE PRINT, as THE LECTERN draws it (the same canvas, seen from the
     other side of the desk), its greys lifted to the middle so it sits
     back on the wall: an office, a clock, somebody leaning back */
  function bakePrint() {
    var pw = 140, ph = 90, t = makeCanvas(pw, ph), c = t.ctx, r = mulberry32(6401), i, x, y, px = 0, py = 0;
    var g0 = '#55565a', g1 = '#696a6f', g2 = '#85868a', g3 = '#a9aaad', g4 = '#d2d2d2', g5 = '#eeede9';
    rect(c, 0, 0, pw, ph, '#4a4b4f');
    rect(c, 1, 1, pw - 2, ph - 2, g0);
    rect(c, px + 4, py + 6, 22, 16, g1); rect(c, px + 6, py + 8, 8, 5, g3); rect(c, px + 16, py + 9, 7, 9, g2);
    rect(c, px + 30, py + 4, 16, 20, g2); rect(c, px + 32, py + 6, 12, 3, g4); rect(c, px + 32, py + 11, 12, 2, g3);
    rect(c, px + 32, py + 15, 8, 2, g3);
    for (i = 0; i < 9; i++) rect(c, px + 96 + i * 4, py + 8, 3, 15, i % 3 ? g1 : g2);
    rect(c, px + 94, py + 23, 40, 2, g2);
    disc(c, px + 68, py + 16, 10, g4); disc(c, px + 68, py + 16, 8, g5);
    rect(c, px + 68, py + 10, 1, 7, g0); rect(c, px + 68, py + 16, 5, 1, g0);
    rect(c, px + 1, py + 60, pw - 2, 29, g1);
    for (i = 0; i < 12; i++) {
      x = px + 4 + ((r() * 60) | 0); y = py + 58 + ((r() * 24) | 0);
      rect(c, x, y, 8 + ((r() * 8) | 0), 4 + ((r() * 3) | 0), r() < 0.5 ? g4 : g3);
    }
    rect(c, px + 8, py + 44, 20, 15, g2); rect(c, px + 10, py + 46, 16, 10, g4);
    disc(c, px + 84, py + 40, 7, g3); rect(c, px + 78, py + 33, 12, 5, g0);
    rect(c, px + 84, py + 46, 34, 20, g5); rect(c, px + 90, py + 50, 26, 16, g4);
    rect(c, px + 112, py + 54, 20, 9, g4); rect(c, px + 124, py + 50, 10, 6, g3);
    rect(c, px + 86, py + 48, 3, 14, g3);
    rect(c, 0, 0, pw, 1, g1); rect(c, 0, 0, 1, ph, g1);
    return t;
  }
  var PRINT_X = 596, PRINT_Y = 18, PRINT_W = 112, PRINT_H = 72;   /* where the print hangs on the far sheet */
  function bakeFar() {
    var t = makeCanvas(FAR_W, LANE_H), c = t.ctx, x, y, i, p;
    /* the wall: plain, as on every other wall of the room */
    for (y = 0; y < LANE_H; y++) rect(c, 0, y, FAR_W, 1, mix('#c6c6b8', P.wall, y / LANE_H));
    /* the window, as THE CORNER draws it: white casing, three panels of
       louvres, the low sun in every slit - gold, then pale, then the
       slat's lit lip, its face in its own shade, the dark under it */
    var WX0 = 16, PW = 132, POST = 8;
    rect(c, WX0, 0, POST * 4 + PW * 3, LANE_H, P.shutter);
    for (p = 0; p < 3; p++) {
      var px = WX0 + POST + p * (PW + POST), lx = px + 7, lw = PW - 14;
      rect(c, px - 1, 0, 1, LANE_H, P.stileShade); rect(c, px + PW, 0, 1, LANE_H, P.stileShade);
      rect(c, px + 1, 0, 1, LANE_H, '#ffffff');
      for (y = -2; y < LANE_H; y += 8) {
        rect(c, lx, y, lw, 1, P.sunGold);
        rect(c, lx, y + 1, lw, 1, P.sun);
        rect(c, lx, y + 2, lw, 1, P.slatLip);
        rect(c, lx, y + 3, lw, 4, P.slatFace);
        rect(c, lx, y + 7, lw, 1, P.slatUnder);
        rect(c, lx + (lw >> 2), y + 1, lw >> 1, 1, '#ffffff');      /* the sun burns the slit out toward the middle */
      }
      rect(c, lx - 1, 0, 1, LANE_H, P.stileShade); rect(c, lx + lw, 0, 1, LANE_H, P.stileShade);
    }
    rect(c, WX0, 0, 1, LANE_H, P.stileShade);
    var WALL0 = WX0 + POST * 4 + PW * 3;
    rect(c, WALL0, 0, 2, LANE_H, P.wallShade);                       /* the casing's shade on the wall */
    /* the bars of sun the louvres throw along the wall */
    var S0 = WALL0 - 6;
    for (y = 0; y < LANE_H; y++) for (x = 0; x < 240; x++) {
      var a = sunAlpha(x, y);
      if (a > 0 && S0 + x > WALL0 + 2) { c.fillStyle = 'rgba(255,243,204,' + (a * 0.9).toFixed(3) + ')'; c.fillRect(S0 + x, y, 1, 1); }
    }
    /* the print, on the wall past the bars */
    var pr = bakePrint(), QX = PRINT_X, QY = PRINT_Y, QW = PRINT_W, QH = PRINT_H;
    rect(c, QX + 2, QY + 3, QW, QH, P.wallShade);
    c.drawImage(pr.canvas, 0, 0, pr.w, pr.h, QX, QY, QW, QH);
    /* the white desk's corner beyond (6-4), one of its little wooden houses on it */
    function deskAt(dx) {
      rect(c, dx, 172, 84, 7, P.desk); rect(c, dx, 178, 84, 2, P.deskShade); rect(c, dx, 171, 84, 1, '#ffffff');
      rect(c, dx + 6, 180, 9, LANE_H - 180, P.desk); rect(c, dx + 14, 180, 2, LANE_H - 180, P.deskShade);
      rect(c, dx + 40, 153, 16, 18, P.house); rect(c, dx + 40, 153, 2, 18, P.houseDark);
      for (i = 0; i < 9; i++) rect(c, dx + 47 - i, 144 + i, 2 + i * 2, 1, i < 2 ? P.houseDark : P.house);
      rect(c, dx + 46, 160, 4, 5, P.houseDark); rect(c, dx + 37, 152, 22, 1, P.houseDark);
    }
    deskAt(FAR_W - 70); deskAt(-70);
    /* the loft bed's shade, only right under it: the window stays warm */
    for (y = 0; y < 34; y++) { c.fillStyle = 'rgba(60,50,36,' + (0.22 * (1 - y / 34)).toFixed(3) + ')'; c.fillRect(0, y, FAR_W, 1); }
    return t;
  }

  /* ---- the keyboard itself, one instrument per KBW of floor (1.0): the
     body's panel behind the keys with the rest standing off it, and the
     keys along the floor band */
  var CHEEK = 12, KEY_W = 9, WHITES = 36, KBW = CHEEK * 2 + KEY_W * WHITES;   /* 348 */
  var BODY_H = 16, REST_W = 142, REST_H = 76, REST_X = 103;
  var LCD_X = 92, LCD_W = 98, LCD_Y = 3, LCD_H = 11;
  var HAS_SHARP = [1, 1, 0, 1, 1, 1, 0];       /* a black key to the right of this white one */
  /* THE MUSIC REST stands back from the keys by a hand's width, so it
     goes by a little slower (0.7) - and it is a pale silhouette with no
     dark edge, because nothing on a backdrop plane may look like a plank.
     Three rows of long openings either side of a solid middle; the
     shutters show through them. */
  var PAR_REST = 0.7, REST_LAP = 348;
  function bakeRest() {
    var t = makeCanvas(REST_LAP, REST_H), c = t.ctx, i, y;
    rect(c, REST_X + 2, 0, REST_W - 4, REST_H - 4, P.farRest); rect(c, REST_X, 2, REST_W, REST_H - 8, P.farRest);
    rect(c, REST_X + 2, 0, REST_W - 4, 1, P.farRestLit); rect(c, REST_X, 2, 1, REST_H - 8, P.farRestLit);
    rect(c, REST_X + REST_W - 1, 2, 1, REST_H - 8, P.farRestDark);
    for (i = 0; i < 3; i++) {
      y = 8 + i * 20;
      c.clearRect(REST_X + 9, y, 44, 12); c.clearRect(REST_X + REST_W - 53, y, 44, 12);
      rect(c, REST_X + 9, y + 12, 44, 1, P.farRestLit); rect(c, REST_X + REST_W - 53, y + 12, 44, 1, P.farRestLit);
      rect(c, REST_X + 8, y, 1, 12, P.farRestDark); rect(c, REST_X + REST_W - 54, y, 1, 12, P.farRestDark);
    }
    rect(c, REST_X - 5, REST_H - 6, REST_W + 10, 6, P.farRest);
    rect(c, REST_X - 5, REST_H - 6, REST_W + 10, 1, P.farRestLit);
    return t;
  }
  function bakeBody() {
    var H = BODY_H, t = makeCanvas(KBW, H), c = t.ctx, x, y, i, by = 0;
    /* the body's panel */
    rect(c, 2, by, KBW - 4, BODY_H, P.body); rect(c, 0, by + 3, KBW, BODY_H - 3, P.body);
    rect(c, 2, by, KBW - 4, 1, P.bodyHi); rect(c, 0, by + 3, 2, 1, P.bodyHi); rect(c, KBW - 2, by + 3, 2, 1, P.bodyHi);
    rect(c, 2, by + 1, KBW - 4, 1, P.bodyLit);
    for (y = by + 4; y < by + BODY_H - 2; y += 2) for (x = 8 + ((y >> 1) & 1); x < 80; x += 2) dot(c, x, y, P.bodyHi);   /* the speaker */
    for (y = by + 4; y < by + BODY_H - 2; y += 2) for (x = KBW - 46 + ((y >> 1) & 1); x < KBW - 8; x += 2) dot(c, x, y, P.bodyHi);
    rect(c, LCD_X - 2, by + LCD_Y - 1, LCD_W + 4, LCD_H + 2, P.bodyEdge);
    rect(c, 198, by + 5, 6, 6, P.yellow); rect(c, 198, by + 5, 6, 1, '#fff0a0');
    for (i = 0; i < 5; i++) { rect(c, 208 + i * 9, by + 5, 7, 6, P.button); rect(c, 208 + i * 9, by + 5, 7, 1, P.buttonHi); }
    Font.draw(c, 'DOODADIO', 254, by + 5, { scale: 1, colour: P.brand });
    return t;
  }
  function bakeKeys() {
    var H = VH - FLOOR, t = makeCanvas(KBW, H), c = t.ctx, i, x;
    rect(c, 0, 0, KBW, H, P.body);
    rect(c, 0, 0, KBW, 1, P.bodyEdge); rect(c, 0, 1, KBW, 1, P.bodyLit);
    rect(c, CHEEK - 1, 2, KBW - CHEEK * 2 + 2, H - 4, P.bodyEdge);
    for (i = 0; i < WHITES; i++) {
      x = CHEEK + i * KEY_W;
      rect(c, x, 2, KEY_W - 1, H - 5, P.key);
      rect(c, x, 2, KEY_W - 1, 2, P.keyShade);                 /* the body's shadow across their backs */
      rect(c, x + KEY_W - 1, 2, 1, H - 5, P.keyLine);
      rect(c, x, H - 5, KEY_W - 1, 2, P.keyFront);
    }
    for (i = 0; i < WHITES - 1; i++) {
      if (!HAS_SHARP[i % 7]) continue;
      x = CHEEK + (i + 1) * KEY_W - 3;
      rect(c, x, 2, 5, 15, P.black); rect(c, x + 1, 2, 2, 12, P.blackHi); rect(c, x + 1, 14, 3, 1, P.blackHi);
      rect(c, x - 1, 2, 1, 15, P.keyLine); rect(c, x, 17, 5, 1, P.keyLine);
    }
    rect(c, 0, H - 3, KBW, 3, P.body); rect(c, 0, H - 3, KBW, 1, P.bodyLit);
    /* the seam between one instrument and the next */
    rect(c, 0, 0, 1, H, P.bodyEdge); rect(c, KBW - 1, 0, 1, H, P.bodyEdge);
    rect(c, 3, 6, 6, 1, P.bodyHi); rect(c, KBW - 9, 6, 6, 1, P.bodyHi);
    return t;
  }
  /* the headphones lying on the top octaves, as he left them: the band a
     black hoop with its red pad, one cup face up (a plain red disc: no
     maker's mark), the other on its side, the lead going off the front */
  function bakePhones() {
    var t = makeCanvas(58, 27), c = t.ctx;
    c.lineWidth = 3; c.strokeStyle = P.body;
    c.beginPath(); c.ellipse(27, 13, 21, 10, 0, Math.PI, TAU); c.stroke();
    c.lineWidth = 2; c.strokeStyle = P.red;
    c.beginPath(); c.ellipse(27, 13, 21, 10, 0, Math.PI * 1.25, Math.PI * 1.75); c.stroke();
    c.fillStyle = P.body; c.beginPath(); c.ellipse(13, 16, 11, 9, 0, 0, TAU); c.fill();
    c.fillStyle = P.red; c.beginPath(); c.ellipse(13, 16, 7, 6, 0, 0, TAU); c.fill();
    c.fillStyle = P.body; c.beginPath(); c.ellipse(43, 16, 9, 9, 0, 0, TAU); c.fill();
    c.fillStyle = P.bodyLit; c.beginPath(); c.ellipse(45, 16, 5, 7, 0, 0, TAU); c.fill();
    /* hard pixels: snap every pixel to the nearest of the four pigments */
    var img = c.getImageData(0, 0, t.w, t.h), d = img.data, i, pal = [hexRGB(P.body), hexRGB(P.red), hexRGB(P.bodyLit)];
    for (i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 120) { d[i + 3] = 0; continue; }
      var best = 0, bd = 1e9, k;
      for (k = 0; k < pal.length; k++) {
        var dd = Math.abs(d[i] - pal[k][0]) + Math.abs(d[i + 1] - pal[k][1]) + Math.abs(d[i + 2] - pal[k][2]);
        if (dd < bd) { bd = dd; best = k; }
      }
      d[i] = pal[best][0]; d[i + 1] = pal[best][1]; d[i + 2] = pal[best][2]; d[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    dot(c, 10, 13, P.redHi); dot(c, 11, 12, P.redHi); dot(c, 12, 12, P.redHi);
    rect(c, 13, 24, 1, 3, P.body);                             /* the lead */
    return t;
  }
  var PHONES_X = 250;           /* where they lie, from the instrument's left end */

  /* ---- the lid: the loft bed from underneath, side-on. Slats on edge with
     the dark of the mattress between them, the white rail under them. */
  var LID_W = 240;
  /* THE LECTERN's lid, line for line: it is the same bed two metres along.
     The mattress's edge, the ends of the pine slats with the dark between
     them, the white side rail; its last row is the kill row. */
  function bakeLid() {
    var t = makeCanvas(LID_W, CEIL), c = t.ctx, x;
    rect(c, 0, 0, LID_W, 5, '#55565e'); rect(c, 0, 4, LID_W, 1, '#3c3d44');
    rect(c, 0, 5, LID_W, 8, '#4d483f'); rect(c, 0, 5, LID_W, 2, '#8d8468');
    for (x = 4; x < LID_W; x += 30) {
      rect(c, x, 5, 16, 7, P.pine); rect(c, x, 5, 16, 1, P.pineLit); rect(c, x, 11, 16, 1, P.pineShade);
      rect(c, x + 15, 5, 1, 7, P.pineShade);
      rect(c, x + 4, 8, 7, 1, P.pineShade); rect(c, x + 6, 9, 3, 1, P.pineDeep);
    }
    rect(c, 0, 12, LID_W, 1, P.pineDeep);
    rect(c, 0, 13, LID_W, 10, P.white);
    rect(c, 0, 13, LID_W, 1, P.whiteLit);
    rect(c, 0, 20, LID_W, 2, P.whiteShade);
    rect(c, 0, 22, LID_W, 1, P.whiteDeep);
    rect(c, 0, 23, LID_W, 1, P.lidEdge);
    for (x = 26; x < LID_W; x += 120) { rect(c, x, 16, 4, 4, P.whiteDeep); rect(c, x + 1, 17, 2, 2, J.steelMid); dot(c, x + 1, 17, J.steel); }
    return t;
  }

  /* ---- the planks. Standing: a tube of the X stand, its ribbed rubber end
     the cap. Hanging: a strip of the music rest, its ledge the cap. Each
     is one tall sheet cut to length; a cream note head rides each cap. */
  var COL_W = 34, CAP_W = 42, CAP_H = 9, COL_SHEET = 232;
  function bakeColumns() {
    var up = makeCanvas(COL_W, COL_SHEET), dn = makeCanvas(COL_W, COL_SHEET), c, y, x;
    /* the tube: round, lit from the window side */
    c = up.ctx;
    var shade = [P.outline, '#3d4048', '#585c66', '#3d4048', P.bodyLit, P.bodyLit, P.body, P.body];
    for (x = 0; x < COL_W; x++) {
      var k = x < 8 ? shade[x] : x > COL_W - 5 ? (x === COL_W - 1 ? P.outline : P.bodyEdge) : P.body;
      rect(c, x, 0, 1, COL_SHEET, k);
    }
    for (y = 30; y < COL_SHEET; y += 44) { rect(c, 1, y, COL_W - 2, 1, P.bodyEdge); rect(c, 1, y + 1, COL_W - 2, 1, P.bodyLit); }
    /* the rest's strip: flat, with its long slots as recesses */
    c = dn.ctx;
    rect(c, 0, 0, COL_W, COL_SHEET, P.rest);
    rect(c, 0, 0, 1, COL_SHEET, P.outline); rect(c, COL_W - 1, 0, 1, COL_SHEET, P.outline);
    rect(c, 1, 0, 1, COL_SHEET, P.bodyHi); rect(c, 2, 0, 1, COL_SHEET, P.restLit);
    rect(c, COL_W - 3, 0, 2, COL_SHEET, P.restDark);
    for (y = COL_SHEET - 16; y > -8; y -= 20) {
      rect(c, 7, y, 20, 9, P.restDark); rect(c, 7, y + 9, 20, 1, P.restLit); rect(c, 7, y, 20, 1, P.outline);
      rect(c, 8, y + 2, 18, 6, '#0c0d10');
    }
    T.colUp = up; T.colDn = dn;
    /* the rubber end, ribbed */
    var cu = makeCanvas(CAP_W, CAP_H); c = cu.ctx;
    rect(c, 0, 0, CAP_W, CAP_H, P.outline);
    for (x = 1; x < CAP_W - 1; x++) rect(c, x, 1, 1, CAP_H - 1, (x % 4) < 2 ? '#2a2c32' : '#111215');
    rect(c, 1, 1, CAP_W - 2, 1, '#6a6f7a'); rect(c, 1, 2, 4, CAP_H - 2, '#4d515b');
    /* the ledge */
    var cd = makeCanvas(CAP_W, CAP_H); c = cd.ctx;
    rect(c, 0, 0, CAP_W, CAP_H, P.outline);
    rect(c, 1, 0, CAP_W - 2, CAP_H - 1, P.rest); rect(c, 1, CAP_H - 3, CAP_W - 2, 1, P.restLit);
    rect(c, 1, CAP_H - 2, CAP_W - 2, 1, '#6a6f7a'); rect(c, 1, 0, 3, CAP_H - 2, P.bodyHi);
    /* the note head on each */
    var head = ['..xxxx.', '.xxxxxx', 'xxxxxxx', 'xxxxxx.', '.xxxx..'];
    cu.ctx.drawImage(sprite(head, { x: P.paper }).canvas, 18, 3);
    cd.ctx.drawImage(sprite(head, { x: P.paper }).canvas, 18, 1);
    T.capUp = cu; T.capDn = cd;
  }

  /* ---- the printed notes, the clef, the accidentals */
  var HEAD = ['...xxxx..', '.xxxxxxx.', 'xxxxxxxxx', 'xxxxxxxxx', 'xxxxxxxx.', '.xxxxx...'];
  var SHARP_S = ['.x.x.', '.x.xx', 'xxxx.', '.x.x.', '.x.xx', 'xxxx.', '.x.x.'];
  var FLAT_S  = ['x....', 'x....', 'x....', 'x.xx.', 'xx..x', 'x...x', 'x..x.', 'x.x..', 'xx...'];
  function bakeNote(body, ringCol, stemUp, alpha) {
    var t = makeCanvas(13, 30), c = t.ctx, hy = stemUp ? 22 : 2;
    c.drawImage(sprite(HEAD, { x: body }).canvas, 2, hy);
    if (stemUp) rect(c, 10, 3, 1, 21, body); else rect(c, 2, 6, 1, 21, body);
    ringUnder(t, ringCol);
    if (alpha < 1) {
      var img = c.getImageData(0, 0, t.w, t.h), d = img.data, i;
      for (i = 3; i < d.length; i += 4) d[i] = Math.round(d[i] * alpha);
      c.putImageData(img, 0, 0);
    }
    t.hy = hy + 3;               /* the row of the head's middle, for placing it on the staff */
    return t;
  }
  function bakeClef() {
    var t = makeCanvas(20, 52), c = t.ctx;
    c.lineWidth = 2.2; c.lineCap = 'round'; c.strokeStyle = '#000';
    c.beginPath();
    c.moveTo(5, 44); c.quadraticCurveTo(7, 50, 11.5, 45);
    c.lineTo(9, 6);
    c.bezierCurveTo(9, 0, 15.5, 1, 14.5, 9);
    c.bezierCurveTo(13, 16, 2.5, 20, 2.5, 30);
    c.bezierCurveTo(2.5, 39, 17, 40, 17, 31);
    c.bezierCurveTo(17, 23, 6.5, 23, 6.5, 30.5);
    c.bezierCurveTo(6.5, 34, 10.5, 35, 12, 32.5);
    c.stroke();
    return harden(t, P.ink);
  }
  function fade(t, a) {
    var o = makeCanvas(t.w, t.h);
    o.ctx.globalAlpha = a; o.ctx.drawImage(t.canvas, 0, 0); o.ctx.globalAlpha = 1;
    return o;
  }

  /* ---- what falls */
  var BAR_W = 18, BAR_H = 8;
  function bakeBars() {
    T.bar = []; T.barDim = [];
    for (var i = 0; i < 7; i++) {
      var t = makeCanvas(BAR_W, BAR_H), c = t.ctx;
      rect(c, 1, 0, BAR_W - 2, BAR_H, P.outline); rect(c, 0, 1, BAR_W, BAR_H - 2, P.outline);
      rect(c, 1, 1, BAR_W - 2, BAR_H - 2, HUE[i]);
      rect(c, 2, 1, BAR_W - 4, 1, HUE_HI[i]); rect(c, 1, 2, 1, 2, HUE_HI[i]);
      rect(c, 2, BAR_H - 2, BAR_W - 3, 1, HUE_LOW[i]); rect(c, BAR_W - 2, 3, 1, 3, HUE_LOW[i]);
      rect(c, 3, 3, 4, 1, '#ffffff');
      T.bar.push(t);
    }
  }
  /* the gifts, as notation: a red SHARP, a green FLAT, a purple CLEF, a
     gold WHOLE NOTE. All about the size of a gift in any other bay. */
  function bakeGifts() {
    var sh = makeCanvas(18, 20), c = sh.ctx, i;
    /* the sharp: two uprights, two bars that climb to the right */
    rect(c, 5, 2, 3, 16, '#e8413c'); rect(c, 11, 1, 3, 16, '#e8413c');
    for (i = 0; i < 14; i++) { rect(c, 2 + i, 8 - Math.round(i / 4), 1, 3, '#e8413c'); rect(c, 2 + i, 14 - Math.round(i / 4), 1, 3, '#e8413c'); }
    rect(c, 5, 2, 1, 5, '#ffb0a0'); rect(c, 11, 1, 1, 4, '#ffb0a0');
    for (i = 0; i < 14; i++) dot(c, 2 + i, 8 - Math.round(i / 4), '#ffb0a0');
    ringUnder(sh, '#5a0f0c');
    T.sharp = sh;
    var flat = ['xxx.........', 'xxx.........', 'xxx.........', 'xxx.........', 'xxx.........', 'xxx.........', 'xxx.........',
                'xxx..xxxx...', 'xxx.xxxxxxx.', 'xxxxxx.xxxxx', 'xxxx.....xxx', 'xxx......xxx', 'xxx.....xxxx', 'xxx....xxxx.',
                'xxx...xxxx..', 'xxx..xxxx...', 'xxx.xxxx....', 'xxxxxxx.....', 'xxxxx.......', 'xxx.........'];
    var fl = makeCanvas(14, 22);
    fl.ctx.drawImage(sprite(flat, { x: '#4fbf5a' }).canvas, 1, 1);
    rect(fl.ctx, 1, 1, 1, 17, '#c4f5b8'); rect(fl.ctx, 6, 9, 4, 1, '#c4f5b8');
    ringUnder(fl, '#14401c');
    T.flat = fl;
    /* the clef, five poses of a slow twirl: squeezed sideways */
    var src = bakeClef(), i;
    var pc = makeCanvas(src.w, src.h);
    pc.ctx.drawImage(src.canvas, 0, 0);
    pc.ctx.globalCompositeOperation = 'source-in'; rect(pc.ctx, 0, 0, pc.w, pc.h, '#b061f0');
    pc.ctx.globalCompositeOperation = 'source-over';
    T.clefGift = [];
    var widths = [14, 10, 5, 10, 14];
    for (i = 0; i < 5; i++) {
      var g = makeCanvas(16, 26), w = widths[i];
      g.ctx.imageSmoothingEnabled = false;
      if (i >= 3) { g.ctx.translate(16, 0); g.ctx.scale(-1, 1); }
      g.ctx.drawImage(pc.canvas, 0, 0, src.w, src.h, Math.round((16 - w) / 2), 1, w, 24);
      g.ctx.setTransform(1, 0, 0, 1, 0, 0);
      ringUnder(g, '#3b1466');
      T.clefGift.push(g);
    }
    /* the whole note: a fat gold ring, its hole leaning */
    var wh = makeCanvas(22, 15), w = wh.ctx;
    w.fillStyle = '#000'; w.beginPath(); w.ellipse(11, 7.5, 9.5, 6, 0, 0, TAU); w.fill();
    w.globalCompositeOperation = 'destination-out';
    w.beginPath(); w.ellipse(11, 7.5, 3.6, 4.4, -0.6, 0, TAU); w.fill();
    w.globalCompositeOperation = 'source-over';
    harden(wh, P.gold);
    rect(w, 6, 2, 8, 1, P.goldHi); rect(w, 3, 4, 2, 2, P.goldHi);
    rect(w, 8, 12, 9, 1, P.goldDeep);
    ringUnder(wh, '#7a5514');
    T.whole = wh;
    /* the spare life: the headphones stood up on the keys */
    var hp = ['.......kkkkkkkkkkk.......', '.....kkkrrrrrrrrrkkk.....', '....kkrrrrrrrrrrrrrkk....', '...kkrrkkkkkkkkkkkrrkk...',
              '..kkkkk...........kkkkk..', '..kkk...............kkk..', '..kk.................kk..', '..kk.................kk..',
              '.kkkk...............kkkk.', 'kkkkkk.............kkkkkk', 'krrrkk.............kkrrrk', 'krRrkk.............kkrRrk',
              'krrrkk.............kkrrrk', 'krrrkk.............kkrrrk', 'krrrkk.............kkrrrk', 'krrrkk.............kkrrrk',
              'kkkkkk.............kkkkkk', '.kkkk...............kkkk.'];
    var h = makeCanvas(27, 20);
    h.ctx.drawImage(sprite(hp, { k: P.body, r: P.red, R: P.redHi }).canvas, 1, 1);
    ringUnder(h, P.jadeLit);
    T.boon = h;
  }

  function build() {
    if (T.far) return;
    T.far = bakeFar();
    T.body = bakeBody();
    T.rest = bakeRest();
    T.keys = bakeKeys();
    T.phones = bakePhones();
    T.lid = bakeLid();
    bakeColumns();
    T.noteUp = bakeNote(P.ink, P.paper, true, 0.92);  T.noteDn = bakeNote(P.ink, P.paper, false, 0.92);
    T.ghostUp = bakeNote(P.ink, P.paper, true, 0.26); T.ghostDn = bakeNote(P.ink, P.paper, false, 0.26);
    T.litUp = []; T.litDn = [];
    for (var i = 0; i < 7; i++) { T.litUp.push(bakeNote(HUE[i], P.outline, true, 1)); T.litDn.push(bakeNote(HUE[i], P.outline, false, 1)); }
    T.clef = fade(ringUnder(bakeClef(), P.paper), 0.85);
    T.sharpInk = fade(ringUnder(sprite(SHARP_S, { x: P.ink }), P.paper), 0.92);
    T.flatInk = fade(ringUnder(sprite(FLAT_S, { x: P.ink }), P.paper), 0.92);
    T.lidShade = Jungle.bakeShade('#1c1814', 0.30, 9, false);
    bakeBars();
    bakeGifts();
  }

  /* =========================================================== DRAWING */
  var seen = null;              /* this frame's run, for the draws that are not handed one (drawing only) */
  var screenState = 'play';

  function kbOf(run) { return run && run.ledger && run.ledger.kb; }

  /* THE STAFF: five ruled lines right across the picture, and the clef
     fixed at the left like a mark on the glass. THE LINES KEEP THE COUNT:
     every printed note played in a row turns one more of them gold, from
     the bottom line up, and the fifth lights all five for a moment as it
     pays. A missed note puts them back to ink. A fermata lifts them to
     paper white, and that is said over the count while the chord is held. */
  function drawStaff(ctx, S) {
    var held = S && S.fermOut > 0, i;
    var paid = S && S.five && S.five.t < FIVE_FLASH, lit = !S || S.dead ? 0 : paid ? FIVE : S.streak % FIVE;
    for (i = -2; i <= 2; i++) {
      var y = MID_Y + i * 2 * STEP_PX;
      if (held) { Tint.rect(ctx, 0, y, VW, 1, P.paper, 13); Tint.rect(ctx, 0, y + 1, VW, 1, P.ink, 4); }
      else if (2 - i < lit) {
        if (paid) { rect(ctx, 0, y, VW, 1, S.five.t < 0.14 ? '#ffffff' : P.goldHi); Tint.rect(ctx, 0, y - 1, VW, 1, P.gold, 9); Tint.rect(ctx, 0, y + 1, VW, 1, P.gold, 9); }
        else { rect(ctx, 0, y, VW, 1, P.gold); Tint.rect(ctx, 0, y + 1, VW, 1, P.goldDeep, 10); }
      }
      else Tint.rect(ctx, 0, y, VW, 1, P.ink, 7);
    }
    ctx.drawImage(T.clef.canvas, 4, MID_Y - 22);
  }
  /* the fermata's own sign, large, over the lane while the chord is held */
  function drawFermata(ctx) {
    var cx = 372, y = CEIL + 8, i;         /* right of the score, which owns the middle */
    for (i = -44; i <= 44; i++) {
      var h = Math.round(16 * Math.sqrt(1 - (i * i) / (44 * 44)));
      rect(ctx, cx + i, y + 16 - h - 1, 1, 5, P.ink);
    }
    for (i = -42; i <= 42; i++) {
      var h2 = Math.round(16 * Math.sqrt(1 - (i * i) / (44 * 44)));
      rect(ctx, cx + i, y + 16 - h2, 1, 3, P.paper);
    }
    rect(ctx, cx - 4, y + 9, 9, 9, P.ink); rect(ctx, cx - 3, y + 10, 7, 7, P.paper);
  }

  var LCD_BACK = ['#a9bd8f', '#ecc76a', '#9cc8e8', '#eb9a86'];      /* a backlight a tune */
  function drawLcd(ctx, x, y, S) {
    var txt, n = 0, song = 0;
    if (S && S.dead) txt = 'ERR';
    else if (S) { var st = setAt(S.at); song = st[0]; txt = (st[0] + 1) + ' ' + SONGS[st[0]].name; n = (S.at % SONG_LEN) + (S.crossed ? 1 : 0); }
    else txt = '1 ' + SONGS[0].name;
    rect(ctx, x, y, LCD_W, LCD_H, S && S.dead ? '#d9756a' : LCD_BACK[song]);
    Tint.rect(ctx, x, y, LCD_W, 1, P.ink, 4);
    Font.draw(ctx, txt, x + 3, y + 1, { scale: 1, colour: P.lcdInk });
    /* sixteen ticks along the bottom: how far through the tune */
    for (var i = 0; i < n && i < SONG_LEN; i++) rect(ctx, x + 2 + i * 6, y + LCD_H - 2, 4, 1, P.lcdInk);
  }

  /* THE ROOM HAS ONE PRINT, and THE LECTERN paints it (Lectern.tiles.print,
     140 x 90). That file loads after this one and may repaint its tile
     after the first frame, so it is read here, at draw time, every frame,
     and laid over the copy baked into the far sheet: the same place, the
     same size, a breath of the wall over it because this wall is further
     off, and the loft bed's shade put back across its top. With no Lectern
     in the house the baked copy is what shows. */
  function drawPrint(ctx, scroll) {
    /* Lectern.print() builds the tile if nobody has yet and finishes it once
       its two doodads' sprites are in: a run that comes straight here gets
       the same print as one that came through the Lectern */
    var lp = typeof Lectern !== 'undefined' && (Lectern.print ? Lectern.print() : (Lectern.tiles && Lectern.tiles.print));
    if (!lp || !lp.canvas) return;
    var off = scroll * PAR_FAR, x = Math.round(-(((off % FAR_W) + FAR_W) % FAR_W)) + PRINT_X, y = CEIL + PRINT_Y, r;
    for (; x < VW; x += FAR_W) {
      if (x + PRINT_W <= 0) continue;
      ctx.drawImage(lp.canvas, 0, 0, lp.canvas.width, lp.canvas.height, x, y, PRINT_W, PRINT_H);
      Tint.rect(ctx, x, y, PRINT_W, PRINT_H, P.wall, 3);
      for (r = PRINT_Y; r < 34; r++) { ctx.fillStyle = 'rgba(60,50,36,' + (0.22 * (1 - r / 34)).toFixed(3) + ')'; ctx.fillRect(x, CEIL + r, PRINT_W, 1); }
    }
  }

  function drawBackdrop(ctx, scroll, obstacles, run) {
    seen = run || null;
    var S = kbOf(run), x;
    tileX(ctx, T.far.canvas, scroll * PAR_FAR, CEIL);
    drawPrint(ctx, scroll);
    tileX(ctx, T.rest.canvas, scroll * PAR_REST, FLOOR - BODY_H - REST_H + 2);
    /* the body's panel, with the keys (1.0) */
    var off = wrap(scroll, KBW);
    for (x = -Math.round(off); x < VW; x += KBW) {
      ctx.drawImage(T.body.canvas, x, FLOOR - BODY_H);
      if (x + LCD_X < VW && x + LCD_X + LCD_W > 0) drawLcd(ctx, x + LCD_X, FLOOR - BODY_H + LCD_Y, S);
    }
    ctx.drawImage(T.lidShade.canvas, 0, CEIL);
    drawStaff(ctx, S);
    if (S) {
      drawNotes(ctx, scroll, S);
      if (S.fermOut > 0) drawFermata(ctx);
      if (S.pop && S.pop.t < 0.7) {
        Font.draw(ctx, '♪', Math.round(S.pop.wx - scroll) + 8, Math.round(S.pop.y - 14 - S.pop.t * 26),
                  { scale: 2, colour: S.pop.t < 0.12 ? '#ffffff' : HUE_HI[S.pop.hue], outline: P.outline });
      }
      /* the five's +3, in gold, going up off the note that made it */
      if (S.five && S.five.t < 0.9) {
        Font.draw(ctx, '+' + KNOB.fivePay, Math.round(S.five.wx - scroll) + 6, Math.round(S.five.y - 27 - S.five.t * 22),
                  { scale: 2, colour: S.five.t < 0.14 ? '#ffffff' : P.gold, outline: P.outline });
      }
    }
  }

  /* The printed notes. Unplayed: ink, as if on the page. Played by him:
     its colour, with a small burst. Hummed (missed): a faint mark. */
  function drawNotes(ctx, scroll, S) {
    var ns = S.notes, i, n, x, y, t, up;
    for (i = 0; i < ns.length; i++) {
      n = ns[i];
      if (!n.midi) continue;
      x = Math.round(n.wx - scroll);
      if (x < -12 || x > VW + 12) continue;
      y = n.y; up = n.pos < MID_POS;
      if (n.lead) Tint.rect(ctx, x - 9, MID_Y - 4 * STEP_PX, 1, 8 * STEP_PX + 1, P.ink, 6);        /* the bar line */
      if (n.s === 1 && n.t < 2) {                                                              /* what he played stays, and glows a while */
        var tr = Math.round(9 * (1 - n.t / 2));
        Tint.rect(ctx, x - 9, y - 3, 19, 7, HUE[n.hue], tr); Tint.rect(ctx, x - 13, y - 1, 27, 3, HUE_HI[n.hue], tr);
      }
      if (n.pos <= 28 || n.pos >= 40) Tint.rect(ctx, x - 8, yOfPos(n.pos <= 28 ? 28 : 40), 17, 1, P.ink, 7);
      t = n.s === 1 ? (up ? T.litUp : T.litDn)[n.hue] : n.s === 2 ? (up ? T.ghostUp : T.ghostDn) : (up ? T.noteUp : T.noteDn);
      ctx.drawImage(t.canvas, x - 6, y - t.hy);
      if (n.acc) ctx.drawImage((n.acc > 0 ? T.sharpInk : T.flatInk).canvas, x - 14, y - (n.acc > 0 ? 4 : 7));
      if (n.s === 1 && n.t < 0.32) {
        var k = n.t / 0.32, rr = 5 + Math.round(k * 9);
        ctx.fillStyle = k < 0.5 ? '#ffffff' : HUE_HI[n.hue];
        ctx.fillRect(x - rr, y, 2, 1); ctx.fillRect(x + rr - 1, y, 2, 1);
        ctx.fillRect(x, y - rr, 1, 2); ctx.fillRect(x, y + rr - 1, 1, 2);
        ctx.fillRect(x - Math.round(rr * 0.7), y - Math.round(rr * 0.7), 1, 1); ctx.fillRect(x + Math.round(rr * 0.7), y - Math.round(rr * 0.7), 1, 1);
        ctx.fillRect(x - Math.round(rr * 0.7), y + Math.round(rr * 0.7), 1, 1); ctx.fillRect(x + Math.round(rr * 0.7), y + Math.round(rr * 0.7), 1, 1);
      }
    }
  }

  function drawCeiling(ctx, scroll) { tileX(ctx, T.lid.canvas, scroll, 0); }

  function drawFloor(ctx, scroll) {
    var off = Math.round(wrap(scroll, KBW)), x, i, S = kbOf(seen);
    for (x = -off; x < VW; x += KBW) ctx.drawImage(T.keys.canvas, x, FLOOR);
    /* the keys that are down: lit in their note's colour, sunk two pixels */
    if (S) {
      for (i = 0; i < S.lit.length; i++) {
        var k = S.lit[i], kx = Math.round(k.c - scroll - (k.black ? 2.5 : 4.5)), a = clamp(1 - k.t / k.dur, 0, 1);
        if (kx < -10 || kx > VW) continue;
        var str = 5 + Math.round(11 * a);
        if (k.black) {
          Tint.rect(ctx, kx, FLOOR + 2, 5, 15, HUE[k.hue], str);
          if (a > 0.4) rect(ctx, kx, FLOOR + 2, 5, 2, P.bodyEdge);
        } else {
          Tint.rect(ctx, kx, FLOOR + 18, 8, 5, HUE[k.hue], str);
          Tint.rect(ctx, kx + 2, FLOOR + 4, 4, 14, HUE[k.hue], str);
          if (a > 0.4) { rect(ctx, kx, FLOOR + 23, 8, 2, P.keyLine); rect(ctx, kx, FLOOR + 2, 8, 2, P.keyLine); }
        }
      }
    }
    for (x = -off; x < VW; x += KBW) {
      if (x + PHONES_X < VW && x + PHONES_X + 58 > 0) ctx.drawImage(T.phones.canvas, x + PHONES_X, FLOOR + 1);
    }
  }

  function drawMenuBackdrop(ctx, scroll) {
    drawBackdrop(ctx, scroll, null, null);
    /* three planks stepping up the staff, so the still says what the bay is */
    for (var i = 0; i < 3; i++) {
      var x = Math.round(wrap(150 + i * 170 - scroll, 640) - 60);
      if (x < -50 || x > VW + 10) continue;
      drawPillar(ctx, { x: x, gapY: 124 - i * 20, gapH: 96, hue: (3 + i * 2) % 7, flash: 0 });
    }
    drawCeiling(ctx, scroll);
    seen = null;
    drawFloor(ctx, scroll);
  }

  function drawPillar(ctx, ob) {
    var x = Math.round(ob.x), top = ob.gapY, bot = ob.gapY + ob.gapH;
    if (x > VW + 8 || x + CAP_W < -8) return;
    var topH = top - CAP_H - CEIL, botH = FLOOR - bot - CAP_H;
    if (topH > 0) ctx.drawImage(T.colDn.canvas, 0, COL_SHEET - topH, COL_W, topH, x, CEIL, COL_W, topH);
    ctx.drawImage(T.capDn.canvas, x - 4, top - CAP_H);
    ctx.drawImage(T.capUp.canvas, x - 4, bot);
    /* THE GAP IS A NOTE, and says which: both caps wear its letter's
       colour on the edge that faces the gap, and flash when it is played */
    var h = ob.hue || 0, f = ob.flash > 0;
    rect(ctx, x - 3, top - 4, CAP_W - 2, 3, f ? '#ffffff' : HUE[h]); rect(ctx, x - 3, top - 2, CAP_W - 2, 1, f ? HUE_HI[h] : HUE_HI[h]);
    rect(ctx, x - 3, bot + 1, CAP_W - 2, 3, f ? '#ffffff' : HUE[h]); rect(ctx, x - 3, bot + 1, CAP_W - 2, 1, HUE_HI[h]);
    if (f) { Tint.rect(ctx, x - 4, top - CAP_H, CAP_W, CAP_H, HUE_HI[h], 8); Tint.rect(ctx, x - 4, bot, CAP_W, CAP_H, HUE_HI[h], 8); }
    if (botH > 0) ctx.drawImage(T.colUp.canvas, 0, 0, COL_W, botH, x, bot + CAP_H, COL_W, botH);
  }

  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    var x = Math.round(ob.x + ob.dx), y = Math.round(ob.y + ob.dy) + boonBob(ob);
    var pulse = 0.8 + 0.2 * Math.sin(ob.phase + (ob.age || 0) * 2.6), r = Math.round(20 + pulse * 6);
    glow(ctx, x, y, r, 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')',
         'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    ctx.drawImage(T.boon.canvas, x - 13, y - 10);
    for (var i = 0; i < 3; i++) {
      var k = wrap(ob.phase * 0.22 + (ob.age || 0) * 0.3 + i * 0.34, 1);
      dot(ctx, x - 6 + i * 6, y - 11 - Math.round(k * 10), i === 1 ? P.jadeLit : '#d6f5e6');
    }
  }
  function boonBob(ob) { return Math.sin((ob.age || 0) * 2 + ob.phase) > 0.35 ? -1 : 0; }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'boon') drawBoon(ctx, ob);
  }

  function kindOf(ob) {
    if (ob.gold) return 'whole';
    if (ob.spicy) return 'sharp';
    if (ob.sour) return 'flat';
    if (ob.whirl) return 'clef';
    return 'bar';
  }

  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), kind = kindOf(ob), age = ob.age || 0, i;
    if (kind === 'bar') {
      if (!ob.armed) return;                      /* its one frame before it has found its key */
      /* THE LINE: from the bar down to its key, from the moment it is there */
      var ly = y + BAR_H / 2;
      if (FLOOR - ly > 0) {
        Tint.rect(ctx, x, ly, 1, FLOOR - ly, HUE_HI[ob.hue], 9);
        for (i = ly + ((age * 60) | 0) % 6; i < FLOOR; i += 6) rect(ctx, x, i, 1, 2, HUE_HI[ob.hue]);
      }
      /* its tail, as on a piano roll */
      if (!(ob.wait > 0)) for (i = 1; i <= 3; i++) {
        var ty = y - BAR_H / 2 - i * 4;
        if (ty > CEIL) Tint.rect(ctx, x - 7 + i, ty, BAR_W - 4 - i * 2, 2, HUE[ob.hue], 8 - i * 2);
      }
      /* no light round a bar, the fermata's four included: in this house
         a gift glows and a thing that kills never does */
      ctx.drawImage(T.bar[ob.hue].canvas, x - BAR_W / 2, y - BAR_H / 2);
      if (ob.wait > 0 && ob.fam === 3) {          /* the fermata: an arc and a dot over a bar being held */
        rect(ctx, x - 5, y + 7, 11, 1, P.paper); rect(ctx, x - 6, y + 8, 1, 2, P.paper); rect(ctx, x + 6, y + 8, 1, 2, P.paper);
        rect(ctx, x - 1, y + 9, 2, 2, P.paper);
      }
      return;
    }
    /* A gift's light is the house's, laid behind it by the engine for
       every gift in the room (giftGlow) with the heat's sparks and the
       gold's sparkles: nothing of the kind is drawn here. */
    if (kind === 'sharp') blitBelowCeil(ctx, T.sharp.canvas, x - 9 + Math.round(Math.sin(age * 9) * 0.6), y - 10);
    else if (kind === 'flat') blitBelowCeil(ctx, T.flat.canvas, x - 7, y - 11);
    else if (kind === 'clef') {
      var f = T.clefGift[Math.floor(wrap(ob.spin || 0, TAU) / TAU * 5) % 5];
      blitBelowCeil(ctx, f.canvas, x - 8, y - 13);
    } else blitBelowCeil(ctx, T.whole.canvas, x - 11, y - 7);
  }

  /* the key a bar is coming for wears its colour, brighter as it nears;
     a gift has the house's small shadow */
  function drawDropSpot(ctx, ob) {
    if (ob.broken > 0) return;
    var x = Math.round(ob.x), k = clamp((ob.y - CEIL) / LANE_H, 0, 1);
    if (kindOf(ob) === 'bar') {
      if (!ob.armed) return;
      Tint.rect(ctx, x - 4, FLOOR + 2, 8, 3, HUE[ob.hue], 8 + Math.round(8 * k));
      rect(ctx, x - 1, FLOOR, 3, 2, HUE_HI[ob.hue]);
      return;
    }
    var w = 13 - Math.round(6 * k);
    Tint.rect(ctx, Math.round(ob.x - w / 2), FLOOR + 2, w, 2, P.void, 5 + Math.round(8 * k));
  }

  function drawDropSplat(ctx, ob) {
    var x = Math.round(ob.x), kind = kindOf(ob), a = clamp(ob.broken / (ob.splat || SPLAT_TIME), 0, 1);
    if (kind === 'bar') {
      /* the bar flattens onto its key and a ring of its colour goes up */
      var h = ob.hue || 0, w = Math.round(BAR_W / 2 + (1 - a) * 8), yy = FLOOR - 2 - Math.round((1 - a) * 12);
      if (a > 0.5) { rect(ctx, x - 9, FLOOR - 3, 18, 3, HUE_HI[h]); rect(ctx, x - 7, FLOOR - 4, 14, 1, '#ffffff'); }
      Tint.rect(ctx, x - w, yy, 2, 2, HUE_HI[h], Math.round(14 * a)); Tint.rect(ctx, x + w - 2, yy, 2, 2, HUE_HI[h], Math.round(14 * a));
      Tint.rect(ctx, x - 1, yy - 4, 2, 2, HUE_HI[h], Math.round(14 * a));
      return;
    }
    var o = ctx.globalAlpha;
    ctx.globalAlpha = o * clamp(ob.broken / 0.4, 0, 1);
    var t = kind === 'sharp' ? T.sharp : kind === 'flat' ? T.flat : kind === 'clef' ? T.clefGift[0] : T.whole;
    ctx.drawImage(t.canvas, x - (t.w >> 1), FLOOR - t.h + 1);
    ctx.globalAlpha = o;
  }

  /* ======================================================= THE COVER */
  var COVER = {
    ink: P.outline,
    back: function (ctx, S) {
      var x = S.x, w = S.w, i, y, pitch = Math.max(3, Math.round(8 * S.k * 2.4));
      rect(ctx, x, S.y, w, S.h, P.slatFace);
      for (y = S.top; y < S.floor; y += pitch) {
        rect(ctx, x, y, w, 1, P.sunGold);
        if (pitch > 3) rect(ctx, x, y + 1, w, 1, P.sun);
        rect(ctx, x, y + pitch - 1, w, 1, P.slatUnder);
      }
      /* a stile going by, slowly */
      var loop = w + 30, sx = x + w - Math.round(wrap(S.s * 0.4, loop));
      if (sx > x - 6 && sx < x + w) { var cx = Math.max(x, sx), cw = Math.min(x + w, sx + 6) - cx; if (cw > 0) rect(ctx, cx, S.top, cw, S.lane, P.shutter); }
      /* the staff */
      var mid = Math.round((S.top + S.floor) / 2), st = Math.max(2, Math.round(S.lane / 11));
      for (i = -2; i <= 2; i++) Tint.rect(ctx, x, mid + i * st, w, 1, P.ink, 8);
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var cap = Math.max(2, Math.round(CAP_H * S.k * 1.6)), ov = Math.max(1, Math.round(w * 0.12));
      rect(ctx, x, y, w, h, P.body);
      rect(ctx, x, y, 1, h, P.outline); if (w > 6) rect(ctx, x + 1, y, 1, h, P.bodyHi);
      rect(ctx, x + w - 1, y, 1, h, P.outline);
      var cy = end === 'top' ? y + h - cap : y;
      if (cap <= h) {
        rect(ctx, x - ov, cy, w + ov * 2, cap, P.outline);
        rect(ctx, x - ov + 1, cy + (end === 'top' ? cap - 1 : 0), w + ov * 2 - 2, 1, '#6a6f7a');
        /* the gap's note, in its letter's colour, on the edge facing the gap */
        var hu = (((p.i * 2) % 7) + 7) % 7;
        rect(ctx, x - ov + 1, end === 'top' ? cy + cap - 2 : cy + 1, w + ov * 2 - 2, cap > 3 ? 2 : 1, HUE[hu]);
      }
    },
    ceiling: function (ctx, S) {
      /* the bed as the lid draws it: the dark with the pine slat ends in it, the white rail under */
      var h = S.top - S.y, x = S.x, w = S.w, i, sl = Math.max(1, Math.round(h * 0.45)), off = Math.round(wrap(S.s, 8));
      rect(ctx, x, S.y, w, sl, P.slatGap);
      for (i = x - off; i < x + w; i += 8) { var a = Math.max(x, i), b = Math.min(x + w, i + 4); if (b > a) rect(ctx, a, S.y, b - a, sl, P.pine); }
      rect(ctx, x, S.y + sl, w, h - sl, P.white);
      rect(ctx, x, S.top - 1, w, 1, P.lidEdge);
    },
    floor: function (ctx, S) {
      var y = S.floor, h = S.y + S.h - y, x = S.x, w = S.w, kw = Math.max(3, Math.round(KEY_W * S.k * 1.9)), i, n;
      var off = Math.round(wrap(S.s, kw * 7));
      rect(ctx, x, y, w, h, P.key);
      rect(ctx, x, y, w, 1, P.bodyEdge);
      for (i = x - off, n = 0; i < x + w; i += kw, n++) {
        if (i >= x) rect(ctx, i, y + 1, 1, h - 1, P.keyLine);
        if (HAS_SHARP[((n % 7) + 6) % 7]) {
          var bx = Math.max(x, i - 1), bw = Math.min(x + w, i + 2) - bx;
          if (bw > 0) rect(ctx, bx, y + 1, bw, Math.max(1, Math.round(h * 0.55)), P.black);
        }
      }
      /* the key under the doodad is down, in colour, a new one each beat */
      var lk = Math.round(S.doodad.x - wrap(S.doodad.x - (x - off), kw)), lh = Math.floor(S.t * 2.5) % 7;
      if (lk >= x && lk + kw <= x + w) rect(ctx, lk + 1, y + Math.round(h * 0.55) + 1, kw - 1, Math.max(1, h - Math.round(h * 0.55) - 1), HUE[lh]);
      /* and the red headphones lying on them */
      var loop = w + 40, hx = x + w - Math.round(wrap(S.s + 30, loop)), hw = Math.max(7, Math.round(16 * S.k * 1.9));
      if (hx >= x && hx + hw <= x + w && h >= 3) {
        var ch = Math.max(2, h - 2), cwd = Math.max(2, Math.round(hw * 0.36));
        rect(ctx, hx, y + 1, hw, 1, P.red);
        rect(ctx, hx, y + 1, cwd, ch, P.body); rect(ctx, hx + hw - cwd, y + 1, cwd, ch, P.body);
        if (cwd > 2 && ch > 2) rect(ctx, hx + 1, y + 2, cwd - 2, ch - 2, P.red);
      }
    },
    /* the printed tune, a note or two in each open stretch, off the doodad's line */
    props: function (ctx, S) {
      for (var i = 0; i < S.spans.length; i++) {
        var sp = S.spans[i], w = sp.x1 - sp.x0, j;
        if (sp.i & 1 || w < 10) continue;
        for (j = 0; j < 2; j++) {
          var nx = Math.round(sp.x0 + w * (0.3 + 0.4 * j)), up = ((sp.i >> 1) + j) & 1;
          var ny = up ? Math.max(S.top + 6, sp.line.top - 4 - j * 2) : Math.min(S.floor - 3, sp.line.bottom + 3 + j * 2);
          if (nx < S.x + 1 || nx > S.x + S.w - 4) continue;
          var hc = (((sp.i + j * 2) % 7) + 7) % 7;
          rect(ctx, nx - 1, ny - 1, 5, 4, P.outline);
          rect(ctx, nx, ny, 3, 2, HUE[hc]);
          rect(ctx, nx + 3, ny - 6, 1, 6, P.outline);
        }
      }
    },
    drop: function (ctx, d, S) {
      var h = (((d.i * 3) % 7) + 7) % 7, bw = S.big ? 12 : 9, bh = S.big ? 5 : 4, x = d.x - (bw >> 1), y = d.y - (bh >> 1);
      Tint.rect(ctx, d.x, d.y, 1, Math.max(0, S.floor - d.y), HUE_HI[h], 10);
      rect(ctx, x, y, bw, bh, P.outline);
      rect(ctx, x + 1, y + 1, bw - 2, bh - 2, HUE[h]);
      rect(ctx, x + 1, y + 1, bw - 2, 1, HUE_HI[h]);
    }
  };

  /* ====================================================== GENERATION */

  /* the run's notebook; makers may be asked before the first stepWorld */
  var uid = 0;
  var TALLY = {};
  function resetTally() {
    TALLY = { planks: 0, played: 0, hummed: 0, bars: 0, chords: 0, arps: 0, fermatas: 0, landed: 0, air: 0, songs: 0,
              fives: 0, bonus: 0 };
  }
  resetTally();
  function book(run) {
    var L = run.ledger;
    if (!L.kb) {
      L.kb = { at: 0,            /* the plank he is on (index of the last one threaded) */
               pn: 0,            /* planks made                                          */
               crossed: false,
               notes: [],        /* every grid slot ahead and just behind: {wx, y, midi, pos, acc, hue, s, t, str, lead, pn} */
               bars: [],         /* the planks' own records: {wx, sp, n, pn, c}          */
               lit: [],          /* keys that are down: {c, black, hue, t, dur}          */
               live: {},         /* the bars in the air last frame, by uid               */
               ferm: null,       /* a fermata asked for by makePillar                    */
               fermOut: 0,       /* fermata bars still in the air                        */
               said: {}, sour: 0, dead: false,
               streak: 0,        /* notes played in a row, the planks' own included */
               bonus: 0,         /* what the fives have paid: taken off the pace wherever the ladder reads it */
               five: null,       /* the last five: {wx, y, t}, for the flash and the +3 */
               quiet: 0,         /* seconds until this bay's last banner is off the screen */
               barred: false,    /* the first bar has fallen: the engine's NOTE BARS banner has been and gone */
               pop: null };      /* the little note off a dead-centre thread */
      resetTally();
    }
    return L.kb;
  }
  function spacingAt(time) { return Math.max(SP_MIN, SP_START - SP_RAMP * time); }
  /* THE RUNG HE IS ON: the pace as it would stand had no five ever paid.
     Every rung of the ladder reads this and never run.score itself. */
  function rungOf(run) {
    var S = run && run.ledger && run.ledger.kb;
    return run ? (run.score || 0) - (S ? S.bonus : 0) : 0;
  }

  /* THE GAP IS THE NOTE. The engine's rolled gapY is not used. */
  function makePillar(x, gapY, gapH, run) {
    var S = book(run), pn = S.pn++, st = setAt(pn), sg = SONGS[st[0]], bi = pn % sg.bars.length, bar = sg.bars[bi];
    var gh = Math.round(gapH), wx = x + COL_W / 2 + run.scroll, sp = spacingAt(run.time), i, n;
    /* the last plank's notes were laid out on a guess at this one's place:
       if the engine put it elsewhere (a doubled spacing), respace them */
    var prev = S.bars.length ? S.bars[S.bars.length - 1] : null;
    if (prev && Math.abs(wx - prev.wx - prev.sp) > 1) {
      var real = wx - prev.wx;
      for (i = 0; i < S.notes.length; i++) {
        n = S.notes[i];
        if (n.pn === prev.pn) n.wx = prev.wx + (n.wx - prev.wx) * real / prev.sp;
      }
      prev.sp = real;
    }
    var cy = clamp(yOfPos(bar[0].pos), CEIL + EDGE + CAP_H + gh / 2, FLOOR - EDGE - CAP_H - gh / 2);
    var gy = Math.round(cy - gh / 2);
    S.bars.push({ wx: wx, sp: sp, n: bar.length, pn: pn, c: gy + gh / 2 });
    if (S.bars.length > 8) S.bars.shift();
    var N = bar.length;
    for (i = 0; i < N; i++) {
      var nt = bar[i];
      /* how strong a beat this slot is: 3 the plank, 2 its half, 1 a quarter of it */
      var str = i === 0 ? 3 : (i * 2) % N === 0 ? 2 : (i * 4) % N === 0 ? 1 : (N === 6 && i % 2 === 0) ? 1 : 0;
      S.notes.push({ wx: wx + i * sp / N, y: nt ? yOfPos(nt.pos) : 0, midi: nt ? nt.midi + st[1] : 0,
                     pos: nt ? nt.pos : 0, acc: nt ? nt.acc : 0, hue: nt ? nt.hue : 0,
                     s: 0, t: 0, str: str, lead: i === 0, tie: !!(nt && nt.tie), pn: pn, k: i });
    }
    /* THE FERMATA: once a tune, over its fourteenth plank */
    if (rungOf(run) >= KNOB.restAt && pn % SONG_LEN === KNOB.restPlank && !S.ferm && !S.fermOut) S.ferm = { wx: wx, sp: sp, c: cy, pn: pn };
    TALLY.planks++;
    return { type: 'pillar', x: x, w: COL_W, gapY: gy, gapH: gh, scored: false, pn: pn, hue: bar[0].hue, flash: 0 };
  }

  function makeSpikes(x, side) { return { type: 'spike', x: Math.round(x), side: 'ceil', w: 1, spikes: [] }; }
  /* nothing lies on the keys: the bay's litter is a key that stays down
     (stepWorld), so this is a thing with no picture */
  function makeLitter(x) { return { type: 'litter', x: x, w: 1 }; }

  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 11, w: 26, dx: 0, dy: 0, taken: false, phase: rand(0, TAU),
             name: BOON_NAME, burst: [P.jadeLit, P.jade, P.red, '#ffffff'] };
  }

  /* A drop. Whether it is a bar or a gift is decided by flags the engine
     may set after this returns, so everything reads kindOf() every time.
     `fam`: 0 a single bar, 1 a chord's first, 2 an arpeggio's first,
     3 one of a fermata's four, 4 anybody's sibling. */
  function makeDrop(x, spicy, fall, run, want) {
    var gold = want === 'gold' || (!spicy && want !== 'plain' && chance(KNOB.goldP));
    var sc = rungOf(run), r = rand(0, 1), fam = 0;
    if (want !== 'plain') {
      if (sc >= KNOB.arpAt && r < KNOB.arpP) fam = 2;
      else if (sc >= KNOB.chordAt && r < KNOB.arpP + KNOB.chordP) fam = 1;
    }
    var ob = { type: 'drop', x: x, y: CEIL + 6, vy: fall, w: BAR_W, spicy: !!spicy, gold: gold, broken: 0,
               spin: 0, spinRate: 3.2,
               armed: false, rate: 0, wait: 0, hue: 0, midi: 0, fam: fam, sib: false, rung: false,
               uid: ++uid, landCry: '', splat: SPLAT_TIME };
    if (gold) { ob.name = GOLD_NAME; ob.landCry = 'ding'; }
    if (spicy) ob.landCry = 'fizzle';
    return ob;
  }
  /* a bar born whole by stepWorld (a sibling, a fermata's): already on its key */
  function bornBar(sx, y, rate, wait, key, midi, fam) {
    return { type: 'drop', x: sx, y: y, vy: 0, w: BAR_W, spicy: false, gold: false, broken: 0, spin: 0, spinRate: 0,
             armed: true, rate: rate, wait: wait, hue: key.hue, midi: midi, fam: fam, sib: true, rung: false,
             uid: ++uid, landCry: '', splat: SPLAT_TIME, burst: [HUE_HI[key.hue], HUE[key.hue]] };
  }

  /* ------------------------------------------------------- THE KEYS */
  var PC_WHITE = [0, -1, 1, -1, 2, 3, -1, 4, -1, 5, -1, 6];    /* pitch class -> white index, or -1 */
  var PC_HUE = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];           /* a sharp wears its natural's colour */
  function keyOff(pc) {         /* the centre of that key, from its octave's left edge */
    var w = PC_WHITE[pc];
    return w >= 0 ? w * KEY_W + 4.5 : (PC_WHITE[pc - 1] + 1) * KEY_W - 0.5;
  }
  /* The nearest key of pitch class `pc` to world x, optionally at least
     `far` away from it on the side `dir`, and not in a plank's column. */
  function nearestKey(S, wx, pc, dir, far) {
    var base = Math.floor(wx / KBW) * KBW, best = null, bd = 1e9, t, o, c, d, j, bad;
    for (t = -1; t <= 1; t++) for (o = 0; o < 5; o++) {
      c = base + t * KBW + CHEEK + o * 63 + keyOff(pc);
      d = c - wx;
      if (dir && (d * dir < (far || 0))) continue;
      bad = false;
      for (j = 0; S && j < S.bars.length; j++) if (Math.abs(c - S.bars[j].wx) < 44) { bad = true; break; }
      if (bad) continue;
      if (Math.abs(d) < bd) { bd = Math.abs(d); best = { c: c, oct: o, black: PC_WHITE[pc] < 0, hue: PC_HUE[pc], pc: pc }; }
    }
    return best;
  }
  /* the left hand's register: the bottom two octaves of the instrument,
     whichever of the five the key itself is in */
  function bassMidi(key) { return 36 + (key.oct % 2) * 12 + key.pc; }

  /* the harmony under world x (the plank whose stretch it is in) */
  function chordAt(S, wx) {
    var b = null, i;
    for (i = 0; i < S.bars.length; i++) if (S.bars[i].wx <= wx + 1) b = S.bars[i];
    if (!b) b = S.bars[0];
    var st = setAt(b ? b.pn : 0), sg = SONGS[st[0]], ch = sg.ch[(b ? b.pn : 0) % sg.ch.length];
    return [(ch[0] + st[1]) % 12, (ch[1] + st[1]) % 12, (ch[2] + st[1]) % 12];
  }

  /* ========================================================= PHYSICS

     stepDrop owns every drop, and is CLONE-SAFE for Pepper: it reads the
     notebook, writes only the drop in its hand, and rolls nothing.

     A GIFT falls under DROP_GRAV like anything in the house.
     A NOTE BAR does not accelerate. On its first step it finds its beat
     and its key (arm): of the grid slots that will reach the doodad's
     column between FALL_LO and FALL_HI seconds from now it takes the
     strongest, and falls at the one rate that lands it there. The rate is
     per pixel of SCROLL, not per second, so the heat's faster room brings
     the bar down faster and it still lands on the beat.                 */
  /* A step is handed LAST frame's run, but its obstacles have already
     moved this frame: the scroll that matches their x is one step on. */
  function nowScroll(run, dt, obstacles) {
    var S = run.ledger.kb, i, j, ob;
    /* exactly, off any plank still standing: its place in the world was
       written down when it was made */
    if (S && obstacles) for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'pillar' || ob.gone || ob.pn === undefined) continue;
      for (j = S.bars.length - 1; j >= 0; j--) if (S.bars[j].pn === ob.pn) return S.bars[j].wx - ob.x - COL_W / 2;
    }
    return run.scroll + run.speed * dt;
  }
  function arm(ob, run, scroll) {
    var S = run.ledger.kb, sp = Math.min(run.speed, 200), y0 = ob.y, D = FALL_MID * sp, i, n, d, best = -1, bs = -1;
    ob.armed = true;
    if (S) {
      for (i = 0; i < S.notes.length; i++) {
        n = S.notes[i];
        d = n.wx - scroll - HOME_X;
        if (d < FALL_LO * sp || d > FALL_HI * sp) continue;
        var score = n.str * 1000 - Math.abs(d - FALL_MID * sp);
        if (score > bs) { bs = score; best = d; }
      }
      if (best > 0) D = best;
      var wx = ob.x + scroll, ch = chordAt(S, HOME_X + scroll + D);
      var key = nearestKey(S, wx, ch[(ob.uid % 3) === 2 ? 2 : 0], 0, 0);
      if (key) { ob.x = key.c - scroll; ob.hue = key.hue; ob.midi = bassMidi(key); }
    }
    ob.rate = (FLOOR - BAR_H / 2 - y0) / D;
    ob.burst = [HUE_HI[ob.hue], HUE[ob.hue]];
  }

  function stepDrop(ob, dt, obstacles, run) {
    var kind = kindOf(ob);
    if (kind !== 'bar') {
      ob.vy += DROP_GRAV * dt;
      ob.y += ob.vy * dt;
      ob.spin += ob.spinRate * dt;
      return ob.y >= FLOOR - (kind === 'clef' ? 12 : kind === 'whole' ? 7 : 10);
    }
    if (!ob.armed) arm(ob, run, nowScroll(run, dt, obstacles));
    var adv = Math.min(run.speed, SPEED_CAP) * dt;
    if (ob.wait > 0) { ob.wait -= adv; return false; }
    ob.y += ob.rate * adv;
    return ob.y >= FLOOR - BAR_H / 2;
  }

  /* ============================================================ THE RUN

     stepWorld is the performance. Each frame:
       1. every grid slot reaching the doodad's column sounds: the plank's
          own note always; a printed note in full if he is on it, under
          the breath if not; a soft tick on the beats;
       2. a plank threaded moves the LCD on; the sixteenth pays SONG CLEAR;
       3. bars that have landed since last frame ring and press their key;
          bars that were in the air and are simply gone (cooked by the
          heat, flicked, washed) ring short, where they were;
       4. a chord's or arpeggio's first bar gets its siblings;
       5. the fermata is hung, held and let go.                          */
  var peekAt = null, peekScroll = 0;   /* the headless checks' window, read-only */
  function light(S, c, black, hue, dur) {
    for (var i = 0; i < S.lit.length; i++) if (Math.abs(S.lit[i].c - c) < 1) { S.lit[i].t = 0; S.lit[i].hue = hue; S.lit[i].dur = dur; return; }
    S.lit.push({ c: c, black: black, hue: hue, t: 0, dur: dur });
  }
  function say(L, S, key) {
    if (S.said[key]) return;
    S.said[key] = true;
    L.warn = key;
    S.quiet = 2.6;
  }

  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, S = book(run), i, n, ob, scroll = nowScroll(run, dt, obstacles), px = run.px, py = run.py, hr = run.hr || 11;
    var speed = Math.max(40, run.speed), octave = S.sour > 0 ? 12 : 0, voices = 0;
    if (window.Instruments) { Instruments.pulse(); Instruments.pump(1); }
    if (S.sour > 0) S.sour -= dt;

    /* 1. the tune */
    for (i = 0; i < S.notes.length; i++) {
      n = S.notes[i];
      if (n.s) { n.t += dt; continue; }
      var sx = n.wx - scroll, ahead = sx - px;
      if (ahead > speed * LOOK) break;                   /* they are in order: nothing further is due */
      var when = Math.max(0, ahead / speed);
      if (n.str && voices < 3) tick(when, n.str >= 2, n.str);
      if (!n.midi) { n.s = 2; continue; }
      var touched = n.lead || Math.abs(py - n.y) <= KNOB.touch + hr * 0.4, lent = !!run.grace;
      if (lent) touched = true;                          /* on the wave, or just saved: the house plays for him */
      n.s = touched ? 1 : 2;
      if (voices < 3) {
        voices++;
        if (touched) {
          if (!n.tie) sing(n.midi + octave, n.lead ? 0.17 : 0.15, when, n.lead ? 1.0 : 0.8, n.lead ? 'lead' : 'note', heldFor(S, i, speed));   /* a tied note is still sounding */
          var key = nearestKey(null, px + scroll, ((n.midi % 12) + 12) % 12, 0, 0);
          if (key) light(S, key.c, key.black, n.hue, 1.1);
          TALLY.played++;
          /* THE ROW: every note he plays himself, the plank's own
             included (it lights like the rest). A note the house lent
             him leaves the count where it was. */
          if (!lent) {
            S.streak++;
            if (S.streak % FIVE === 0) {
              L.pay = (L.pay || 0) + KNOB.fivePay;
              S.bonus += KNOB.fivePay;
              S.five = { wx: n.wx, y: n.y, t: 0 };
              /* the note again, an octave and two octaves up: in tune with any tune */
              sing(n.midi + 12 + octave, 0.07, when + 0.04, 0.5, 'spark');
              sing(n.midi + 24 + octave, 0.05, when + 0.10, 0.6, 'spark');
              TALLY.fives++; TALLY.bonus += KNOB.fivePay;
              /* said once a run, at the moment it first pays - and only into
                 a quiet moment: a banner already up is not talked over, nor is
                 it said in the two planks before the bars' own banner is due
                 (the engine's, which would cut it short); the next five says
                 it instead */
              var rung = rungOf(run) + KNOB.fivePay;   /* this five is in S.bonus already and not yet in the pace */
              if (!S.said.five && S.quiet <= 0 && !L.warn && (S.barred || rung <= KNOB.dropAt - 2)) {
                say(L, S, 'five'); if (!L.cry) L.cry = 'keyboard.hush';
              }
            }
          }
        } else {
          sing(n.midi + octave, 0.045, when, 0.5, 'hum', heldFor(S, i, speed));
          TALLY.hummed++;
          S.streak = 0;
        }
        /* FRERE JACQUES is a round: second time through, the second voice
           comes in two planks behind, an octave down and quiet */
        var st = setAt(n.pn), sg = SONGS[st[0]];
        if (n.lead && window.Instruments) Instruments.tonic((sg.ch[0][0] + st[1]) % 12);
        if (sg.canon && (n.pn % SONG_LEN) >= sg.canon) {
          var cb = sg.bars[((n.pn % sg.bars.length) + sg.bars.length - 2) % sg.bars.length][n.k];
          if (cb) sing(cb.midi - 12 + octave, 0.06, when, 0.7, 'canon', heldFor(S, i, speed));
        }
      }
      if (n.lead) {
        /* 2. a plank threaded */
        S.at = n.pn; S.crossed = true;
        /* a close shave rings the octave over it */
        for (var j = 0; j < obstacles.length; j++) {
          ob = obstacles[j];
          if (ob.type === 'pillar' && ob.pn === n.pn) {
            var room = Math.min(py - hr - ob.gapY, ob.gapY + ob.gapH - py - hr);
            if (room < 7 && room > -4) sing(n.midi + 12 + octave, 0.07, when + 0.03, 0.5, 'spark');
            /* and dead centre rings it clean, with a note off the cap */
            if (Math.abs(py - (ob.gapY + ob.gapH / 2)) < 6) {
              sing(n.midi + 12 + octave, 0.06, when + 0.06, 0.7, 'spark');
              S.pop = { wx: n.wx, y: py, t: 0, hue: n.hue };
              TALLY.centre = (TALLY.centre || 0) + 1;
            }
            ob.flash = 0.22;
            break;
          }
        }
        if (n.pn % SONG_LEN === SONG_LEN - 1) {
          var nx = setAt(n.pn + 1), cur = setAt(n.pn);
          L.pay = (L.pay || 0) + 2;
          L.warn = nx[1] > 0 ? 'clearUp' : 'clear' + nx[0];
          S.quiet = 2.6;
          demoRoot = 60 + SONGS[cur[0]].ch[0][0] + cur[1];
          if (demoRoot > 67) demoRoot -= 12;
          if (!L.cry) L.cry = 'keyboard.demo';
          TALLY.songs++;
        }
      }
    }
    if (S.pop) S.pop.t += dt;
    if (S.five) S.five.t += dt;
    if (S.quiet > 0) S.quiet -= dt;
    for (i = 0; i < obstacles.length; i++) if (obstacles[i].type === 'pillar' && obstacles[i].flash > 0) obstacles[i].flash -= dt;
    /* forget what is well behind */
    while (S.notes.length && S.notes[0].wx - scroll < -40) S.notes.shift();
    for (i = S.lit.length - 1; i >= 0; i--) { S.lit[i].t += dt; if (S.lit[i].t >= S.lit[i].dur) S.lit.splice(i, 1); }

    /* 3 and 4. the bars */
    var live = {}, was = S.live, rang = 0, fermOut = 0;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'drop' || ob.gone) continue;
      var kind = kindOf(ob);
      if (kind !== 'bar') {
        if (kind === 'flat' && !(ob.broken > 0)) live[ob.uid] = ob;
        continue;
      }
      if (ob.broken > 0) {
        if (!ob.rung) {
          ob.rung = true;
          if (ob.midi) {
            bass(ob.midi + octave, rang ? 0.09 : 0.15, 0);
            var pc = ((ob.midi % 12) + 12) % 12;
            light(S, ob.x + scroll, PC_WHITE[pc] < 0, ob.hue, 1.3);
          }
          if (ob.fam === 3 && !rang) { L.shake = 2; sing(ob.midi + 24 + octave, 0.08, 0, 1.4, 'ferm'); }
          rang++; TALLY.landed++;
        }
        continue;
      }
      if (!ob.armed) continue;
      live[ob.uid] = ob;
      if (ob.fam === 3) fermOut++;
      if (!was[ob.uid]) { if (!S.barred) { S.barred = true; S.quiet = Math.max(S.quiet, 2.6); } TALLY.bars++; }   /* the engine's NOTE BARS banner is up */
      if ((ob.fam === 1 || ob.fam === 2) && !ob.sib) {
        ob.sib = true;
        var wx = ob.x + scroll, left = (FLOOR - BAR_H / 2 - ob.y) / ob.rate;
        var ch = chordAt(S, HOME_X + scroll + left), k2;
        if (ob.fam === 1) {
          /* a chord: a second bar, the fifth, well clear to the right, landing with it */
          k2 = nearestKey(S, wx, ch[2], 1, 44);
          if (k2 && k2.c - scroll < VW + 40) { run.born.push(bornBar(k2.c - scroll, ob.y, ob.rate, 0, k2, bassMidi(k2), 4)); TALLY.chords++; say(L, S, 'chord'); }
        } else {
          /* an arpeggio: third and fifth to its right, each a step of the grid later */
          var bar = S.bars.length ? S.bars[S.bars.length - 1] : null, slot = bar ? bar.sp / bar.n : 40;
          while (slot > 44) slot /= 2;
          var k3 = nearestKey(S, wx, ch[1], 1, 17), k5 = k3 ? nearestKey(S, k3.c, ch[2], 1, 17) : null;
          if (k3 && k5 && k5.c - scroll < VW + 40) {
            run.born.push(bornBar(k3.c - scroll, CEIL + 6, ob.rate, slot + (ob.y - CEIL - 6) / ob.rate, k3, bassMidi(k3) + 12, 4));
            run.born.push(bornBar(k5.c - scroll, CEIL + 6, ob.rate, slot * 2 + (ob.y - CEIL - 6) / ob.rate, k5, bassMidi(k5) + 12, 4));
            TALLY.arps++; say(L, S, 'arp');
          }
        }
      }
    }
    /* gone from the air without landing: played where it was */
    for (var id in was) {
      if (live[id]) continue;
      ob = was[id];
      if (ob.broken > 0 || ob.x < -30) continue;
      if (kindOf(ob) === 'flat') { if (Math.abs(ob.x - px) < 40 && Math.abs(ob.y - py) < 40) S.sour = 7; continue; }
      if (ob.midi && rang < 3) { sing(ob.midi + 12 + octave, 0.10, 0, 0.18, 'air'); rang++; TALLY.air++; }
    }
    S.live = live;

    /* 5. the fermata */
    if (S.ferm) {
      /* four bars of the harmony, left to right up the keys, a doodad's
         width or so between them */
      var F = S.ferm, chF = chordAt(S, F.wx + 2), at = F.wx + F.sp * 0.20, keys = [], kk, q, cand;
      for (i = 0; i < 4; i++) {
        kk = null;
        for (q = 0; q < 3; q++) {
          cand = nearestKey(S, at, chF[q], 1, i ? 26 : 0);
          if (cand && (!kk || cand.c < kk.c)) kk = cand;
        }
        if (!kk) break;
        keys.push(kk); at = kk.c;
      }
      S.ferm = null;
      if (keys.length === 4 && keys[3].c < F.wx + F.sp - 30) {
        /* the first bar is passed a little under the gap's middle; all four
           share one wait and one rate, so they land as one */
        var yPass = clamp(F.c + 26, 140, 186), fallen = yPass - (CEIL + 6);
        var wait = (keys[0].c - scroll - HOME_X) - fallen / FERM_RATE;
        if (wait > 20) {
          for (i = 0; i < 4; i++) run.born.push(bornBar(keys[i].c - scroll, CEIL + 6, FERM_RATE, wait, keys[i], bassMidi(keys[i]) + (i === 3 ? 12 : 0), 3));
          TALLY.fermatas++;
          L.warn = 'rest';
          S.quiet = 2.6;
          if (!L.cry) L.cry = 'keyboard.rest';
          fermOut = 4;
        }
      }
    }
    S.fermOut = fermOut;
    peekAt = S; peekScroll = scroll;
    /* the rest: nothing else falls while the chord is held. AND the bars
       wait for their own rung: once a five has paid, the engine's pace is
       ahead of the planks, and it must not start the left hand early */
    L.holdDrops = fermOut > 0 || (S.bonus > 0 && rungOf(run) < KNOB.dropAt);
  }

  /* the forearm on the keys, once, when the run ends */
  function stepScreen(dt, state, run) {
    screenState = state;
    if (window.Instruments) {
      var v = vox();
      if (warmed !== v) { warmed = v; if (Instruments.use(v)) Instruments.prepare(v, warmList()); }
      Instruments.pump(state === 'ready' ? 10 : 0);
    }
    var S = kbOf(run);
    if (!S) return;
    if ((state === 'dying' || state === 'dead') && !S.dead) {
      if (window.Instruments) Instruments.hush();
      S.dead = true;
      if (!run.ledger.cry) run.ledger.cry = 'keyboard.cluster';
    }
  }

  /* ============================================================ BOXES */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var topH = ob.gapY - CAP_H - CEIL, botY = ob.gapY + ob.gapH;
      if (topH > 0) out.push([ob.x, CEIL, COL_W, topH]);
      out.push([ob.x - 4, ob.gapY - CAP_H, CAP_W, CAP_H]);
      out.push([ob.x - 4, botY, CAP_W, CAP_H]);
      if (FLOOR - (botY + CAP_H) > 0) out.push([ob.x, botY + CAP_H, COL_W, FLOOR - (botY + CAP_H)]);
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      var kind = kindOf(ob);
      if (kind === 'bar') { if (ob.armed) out.push([ob.x - BAR_W / 2, ob.y - BAR_H / 2, BAR_W, BAR_H]); }
      else if (kind === 'sharp') out.push([ob.x - 8, ob.y - 9, 16, 18]);
      else if (kind === 'flat') out.push([ob.x - 6, ob.y - 10, 12, 20]);
      else if (kind === 'clef') out.push([ob.x - 7, ob.y - 12, 14, 24]);
      else out.push([ob.x - 10, ob.y - 6, 20, 12]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 12, ob.y + ob.dy - 9 + boonBob(ob), 24, 18]);
    }
    return out;
  }

  /* for the headless checks: jump the set list (`Piano.force(2)` starts on FUR ELISE) */
  function force(song) { forced = song | 0; }

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, CEIL: CEIL, FLOOR: FLOOR, tiles: T,
    TUNE: TUNE, END_MIN: END_MIN, DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, CEIL_KILLS: true,
    BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME, GOLD_GIFT: true,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop,
    makeLitter: makeLitter, makeBoon: makeBoon,
    stepDrop: stepDrop, stepWorld: stepWorld, stepScreen: stepScreen,
    rectsFor: rectsFor,
    /* offered to the engine (see REQUESTS): which of its own sounds this
       bay would rather voice itself, or hush */
    SFX_MAP: { flap: 'keyboard.flap', score: '', scoreHot: '', crack: '' },
    /* for the headless checks, read-only */
    tally: function () { return TALLY; }, force: force, KNOB: KNOB,
    peek: function () { return { S: peekAt, scroll: peekScroll }; },
    SONGS: SONGS, SET: SET
  };
})();
