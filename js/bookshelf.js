/* ------------------------------------------------------------------
   Land of Doodads - THE JUNGLE / THE BOOKSHELF (6-1)

   The low cube bookcase against the bedroom wall, flown along its top
   board with the eye level with it (IMG_0726..0736, Jungle_1): the white
   pegboard and what is pinned to it, the BANANA STORE note, the comic in
   its clear holder, the framed drawing over them, the sticker poster, and
   at the far left FRANK - the skeleton in a cream coat and a yellow
   fedora - who watches you go by. On the shelf top, behind the lane:
   the potted grass, the boxed set, the sunglasses, the folio, the white
   noise machine, the walnut lamp, an eraser somebody drew eyebrows on,
   a pencil. Two metres of wall at 2 px to the centimetre.

   IT IS THE FIRST DAYLIGHT AFTER TWO ROOMS OF NIGHT: mid-afternoon, the
   sun through the plantation shutters lying on the wall in bars.

   THE RULE OF THE BAY - TWO ORNAMENTS OWN THE CLOCK. A brass HOURGLASS
   and a vintage GLOBE stand on the shelf top between planks, hard as any
   pillar. When an hourglass reaches x = 330 it hops, turns over, and the
   frame it comes down THE CLOCK STOPS: every book, pencil and chalk in
   the air hangs where it is until the sand has run out (three seconds,
   and you can watch it), and then it all drops at once. The tray lets a
   shower go ahead of every turn so that there is a still life to fly
   through, laid out so there is always a way (see THE SHOWER). When a
   globe reaches x = 330 it spins up, and until it is off the screen the
   world goes at 1.4 - and one whole DAY crosses the wall while it does:
   gold, dusk, night with the lamp lit and the moon through the louvres,
   dawn and a bird. The doodad never stops and never hurries. The world
   does. From 30, SECOND HAND: the sand runs in three short measures, and
   between them everything falls for half a second and stops again.

   The globe's pace is `run.ledger.pace` (the engine's E2): it multiplies
   the dt the scroll and everything loose are stepped with, never the
   doodad's, and it always EASES (1.25 a second). The stop is not a pace
   at all: it is a number on each falling thing (`hang`), handed out on
   one frame and counted down by the thing itself, so Pepper's copy and
   Buster's tape have all of it, and a save that clears a thing takes its
   hang with it.

   The lid is the face of a white pegboard tray with his board's black
   pegs along it, and it KILLS (every lid does from Hall + Bath on). The
   floor is the bookcase's top board and kills. Paperbacks flutter down
   off the tray, a pencil comes point first, chalk tumbles, and in a
   shower the hardbacks come too. The heat is a book with its pages on
   fire (PAGE-TURNER), the +5 the sunglasses gone gold (SHADES), the
   spare life the smallest pot of grass (GRASS).

   Sounds are registered here with Audio3.define and only ever played
   through the ledger's `cry` or a drop's `landCry`.

   Everything is generated and baked once in build(); any shade over a
   thing that scrolls is a flat Tint or a baked alpha sheet.
------------------------------------------------------------------ */
'use strict';

var Bookshelf = (function () {

  var J = Jungle.P;
  var CEIL = Jungle.CEIL, FLOOR = Jungle.FLOOR;
  var wrap = Jungle.wrap, hash = Jungle.hash, glow = Jungle.glow, rgba = Jungle.rgba;
  var blitBelowCeil = Jungle.blitBelowCeil, ease = Jungle.ease;
  var LANE_H = FLOOR - CEIL;

  /* ------------------------------------------------------- pigments */
  var P = {
    wallLit: '#cfcdbd', wall: '#c1bfae', wallShade: '#a9a797', wallDeep: '#8d8b7d',
    peg: '#eeece4', pegHi: '#fbfaf5', pegShade: '#d3d0c5', pegLine: '#a19e92', slot: '#8f8c82',
    black: '#2c2b2d', blackLit: '#55545a',
    wood: J.shelf, woodDark: J.shelfDark, woodLit: '#b3a28e', woodGrain: J.shelfGrain, woodDeep: '#463b33',
    recess: '#352c27', recessLit: '#4a3f38',
    paper: '#f4f2ea', paperShade: '#d9d6ca', rule: '#bccbe0', graphite: '#6f6b63', purpleInk: '#8a5fc0',
    banana: '#eccb3a', orangeNote: '#f09a3a', bead: '#d9b23a', ribbon: '#c8322a', ribbonGold: '#f2c84a',
    chalkBlue: '#3a62d0', chalkYellow: '#efe27a', rope: '#e6dcc0',
    comic: '#6b3fa0', comicDeep: '#4a2a78', comicOrange: '#f0a030', comicYellow: '#ffd75a',
    cop: '#2f55b8', copDeep: '#1e3a86', skin: '#e9b98a', beard: '#f1ede4', wrench: '#b8322a',
    frame: '#8f8f8a', frameLit: '#b4b4ae', frameDark: '#62625e', mat: '#d2d2ca', sky: '#4f8fe0',
    monster: '#7a4ab0', city: '#17171d', window: '#ffd95a',
    acrylic: '#e6eeee',
    coat: '#f1ece0', coatShade: '#d4ccba', coatLine: '#a1988a', bone: J.bone, boneShade: J.boneShade,
    boneDark: '#6a6252', hat: J.hardHat, hatShade: '#d9a514', hatHi: '#fff3a0', pole: '#8a8d90',
    grass: J.grass, grassDark: '#3d7436', grassLit: '#8cc06a', pot: '#f3f1ea', potShade: '#cfccc2',
    slip: '#3b2a22', spineA: '#6b2a34', spineB: '#d79a2b', spineC: '#8a5a2b', spineD: '#6a5a3a', gilt: '#e6c56a',
    taupe: '#8a7f76', lens: '#4a4258', lensHi: '#8a82a0',
    leather: '#a8562f', leatherLit: '#c9774a', leatherDark: '#6e3519',
    walnut: J.walnut, walnutLit: '#7a5440', linen: '#efe9d8', linenShade: '#d3ccb8', linenLit: '#fffaea',
    nickel: '#b9bcc0', ball: '#9a9a96',
    pencil: '#f2c230', pencilDark: '#c8961c', pink: '#e89aa0', ferrule: '#9aa39a', tip: '#d8b88a',
    eraserBlue: '#2f55c0', toy: '#d8322a',
    brass: J.brass, brassLit: '#f0d27a', brassDark: '#8a6c28', glass: '#e4eef2', glassHi: '#ffffff', sand: '#2f2530',
    sandLit: '#5a4a5a',
    globe: J.globe, sea: J.globeSea, bronze: '#6b5a3a', bronzeLit: '#9a8656', marble: '#ece8e0',
    marbleVein: '#bdb8ae', baseWood: '#b98a5a',
    cat: '#f6f4ee', catRed: '#c8322a', cup: '#3a6fd0', bin: '#8f9094', binDark: '#6e6f73',
    hotCover: '#b8322a', hotCoverLit: '#e2544a', gold: '#f2cf6a', goldHi: '#fff3b0', goldDeep: '#b8862a',
    life: '#5fae9a', lifePale: '#93d8bd',
    sun: J.sun, outline: '#2b2119', void: '#17110c'
  };

  var FX = {
    motes: Jungle.AIR.motes, motesHi: Jungle.AIR.motesHi,
    puff: '#efe9d8', puffHi: '#ffffff',                 /* a page let go */
    ground: P.wood, groundHi: P.woodLit,                /* chips of the top board */
    splat: P.paper, splatHi: '#ffffff',                 /* a book bursting into leaves */
    hot: '#f0922e', hotMid: '#ffb347', hotHi: '#ffe08a',
    heat: '#f0922e', heatEdge: '#b84d12',
    glowCore: '255,224,138', glowEdge: '240,146,46'
  };

  /* No `spike` line: the bay speaks for each ornament itself, the first
     time that ornament ACTS (ledger.warn), not when the gate opens. */
  var WARN = {
    drop:      ['▼ BOOKS FALL ▼', 'AND A PENCIL, POINT FIRST'],
    hourglass: ['HOURGLASS', 'TIME STOPS. YOU DO NOT.'],
    globe:     ['▲ GLOBE ▲', 'THE WORLD TURNS FASTER'],
    both:      ['BOTH AT ONCE', 'A STILL LIFE AT SPEED'],
    leap:      ['LEAP YEAR', 'THE GLOBES RUN AHEAD'],
    second:    ['SECOND HAND', 'TICK. STOP. TICK. STOP.']
  };

  var PREVIEW = { back: P.wall, backAlt: P.wallShade, seam: P.woodDeep,
                  beam: P.wood, beamDark: P.woodDark, beamLight: P.woodLit,
                  ground: P.wood, groundDark: P.woodDark, groundHi: P.woodLit,
                  spike: P.brass, spikeHi: P.brassLit, air: P.sun, gloom: P.void };

  var END_MIN = Jungle.END_MIN;
  var BOON_NAME = 'GRASS', GOLD_NAME = 'SHADES';
  var DROP_GRAV = 190, SPLAT_TIME = 1.6;

  /* THE TUNE. The room's opener: approachable, 0.8 of a Kitchen bay. */
  var TUNE = {
    speedStart: 112,      /* MASTER's 112: the gentlest start of the three new rooms            */
    speedMax: 168,        /* kept low on purpose - a globe multiplies it by 1.4 (235 px/s)      */
    speedRamp: 0.80,      /* the Coop's ramp: top speed after 70 s                              */
    gapStart: 106, gapMin: 82, gapRamp: 0.30,          /* the Desk's gaps, and its lid: 82 under one that kills */
    spacingStart: 232, spacingMin: 190, spacingRamp: 0.42,   /* long spans: an ornament needs one */
    gapDrift: 52,
    spikeScore: 6,        /* the ornaments' gate: the first hourglass stands in the next gap    */
    spikeChance: 1, spikeChanceMax: 1,   /* ask every gap: the bay keeps its own cadence (makeSpikes) */
    dropScore: 5,
    dropEvery: 2.0, dropEveryMin: 0.95, dropEveryRamp: 0.03,   /* a shade over the Desk's rain: a paperback is slow */
    dropAheadMin: 130, dropAheadMax: 240,   /* measured: at the Coop's 104-200 a fluttering book lands behind him (1.0 hits/min);
                                               let go this far ahead it crosses his line (2.1) */
    dropFallMin: 4, dropFallMax: 30,
    spicyChance: 0.07,    /* the PAGE-TURNER; the SHADES are rolled in makeDrop (GOLD_P)        */
    boonChance: 0.030, boonGap: 10
  };

  /* ---------------------------------------------- the bay's own knobs */
  var PX_CM = 2;
  var WALL_W = 880, PAR_WALL = 0.5;        /* the wall's lap, and how fast it goes by            */
  var THING_W = 704, PAR_THING = 0.8;      /* his things on the shelf top                        */
  var FLOOR_W = 420;                       /* six 70 px cubes                                    */
  var LAMP_U = 452, LAMP_SHADE_Y = 112;    /* the lamp's place in the things' lap (shade top, lane rows) */
  var SKULL_U = 72, SKULL_Y = 36;          /* Frank's face, in the wall's lap (lane rows)        */
  var SUN_U = 470;
  var WALL_OFF = 810;                      /* the lap starts 70 px in, so the framed drawing is clear of the score at the off */
  /* THE ROOM'S SUN BARS (6-2 matches these): how far the patch leans per row, how far a bar falls per
     pixel leftward, the louvres' pitch and the lit rows in each */
  var SUN_LEAN = 0.30, SUN_FALL = 0.16, SUN_PITCH = 14, SUN_BAR = 9;                         /* where the sun patch rests on the wall              */

  var HG_W = 24, HG_H = 42;                /* the hourglass: 12 x 21 cm                          */
  var GL_W = 34, GL_H = 50;                /* the globe on its stand: 17 x 25 cm                 */
  var ACT_X = 330;                         /* screen x at which an ornament acts                 */
  var TELL_X = 372;                        /* and from which it says it is about to              */
  var FLIP_T = 0.34, FLIP_HOP = 7;         /* the turn: seconds, and how high it hops            */
  var SAND_T = 3.0;                        /* seconds of sand                                    */
  /* THE STOP. While the sand runs nothing that is in the air moves: it hangs where it was when the
     hourglass came down off its hop. The room goes by at STOP_PACE - 1, because the scroll is the
     doodad's own flying and nobody stopped HIM; the still life has to come past him to be flown. */
  var STOP_PACE = 1.0;
  var TREMBLE_T = 0.35;                    /* the last of a hang: everything shivers, then goes  */
  var SECOND_AT = 30, TICKS = 3, TICK_T = 1.1, FALL_T = 0.5;   /* SECOND HAND: three short measures of sand, and half a
                                                                  second of falling between them while the glass turns  */
  var SHOWER = [9, 10, 11], SHOWER_TICK = 11, SHOWER_TAIL = 3, FILL = [0.85, 0.9, 1, 1];   /* how many PLACES there are for a thing over the room you can see ahead of a turn (at 6, 16, 22; from 30) - about half of them are at a plank's face and stay empty - and how many spans beyond the edge get one */
  var BAND_HALF = 38, BAND_PAD = 10;       /* the open line from gap to gap that nothing is ever hung in             */
  var KEEP_AHEAD = 46, KEEP_AFTER = 30;    /* nor this near a plank, before it and after                              */
  var LID_CLEAR = 26;                      /* nor in the rows under the tray, which kills                             */
  var SLOW = 0.6, FAST = 1.4, FAST_LEAP = 1.6;
  var FAST_HOT = 1.2, FAST_HOT_LEAP = 1.3; /* the heat already runs the room at 1.55             */
  var EASE_RATE = 1.25;                    /* pace per second: 1 -> 0.6 in 0.32 s, never a snap  */
  var COMMIT_BACK = 34, COMMIT_AHEAD = 90; /* a plank this near his x: he is committed to it     */
  var GLOBE_AT = 10, BOTH_AT = 16, LEAP_AT = 22;
  var PAIR_P = 0.30;
  var DAY_T = 4.0;                         /* one day, in seconds: about a globe's whole fast spell, a full second of it night */
  var DAY_FULL_FIRST = 3, DAY_FULL_EVERY = 3;   /* the first three globes turn a whole day; after that every third does,
                                                   and the others only blush to sunset and back - thirteen nights in 90 s was a strobe */
  var GOLD_P = 0.03;
  var GAP_LIFT = 14;

  var T = {};

  /* --------------------------------------------------------- helpers */
  function rect(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(x, y, w, h); }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function hexRGB(hex) {
    if (hex.charAt(0) !== '#') { var m = hex.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]]; }
    var n = parseInt(hex.slice(1), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function mixRGB(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function css(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
  function mix(a, b, k) { return css(mixRGB(hexRGB(a), hexRGB(b), k)); }
  function line(c, x0, y0, x1, y1, col, th) {
    var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), t = th || 1;
    c.fillStyle = col;
    for (var s = 0; s <= n; s++) c.fillRect(Math.round(x0 + (x1 - x0) * s / n), Math.round(y0 + (y1 - y0) * s / n), t, t);
  }
  function disc(c, cx, cy, r, col) {
    c.fillStyle = col;
    for (var y = -r; y <= r; y++) {
      var w = Math.floor(Math.sqrt(r * r - y * y + r * 0.8));
      c.fillRect(cx - w, cy + y, w * 2 + 1, 1);
    }
  }
  function paintGrid(c, rows, x, y, pal) {
    for (var j = 0; j < rows.length; j++) for (var i = 0; i < rows[j].length; i++) {
      var col = pal[rows[j].charAt(i)];
      if (col) dot(c, x + i, y + j, col);
    }
  }
  function pixelSheet(w, h, fn) {
    var t = makeCanvas(w, h), img = t.ctx.createImageData(w, h), d = img.data, i = 0, p;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      p = fn(x, y);
      if (p) { d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p.length > 3 ? Math.round(p[3] * 255) : 255; }
      i += 4;
    }
    t.ctx.putImageData(img, 0, 0);
    return t;
  }
  /* the 1 px outline laid UNDER whatever is painted on a sheet so far */
  function ringUnder(t, col) {
    var ring = makeCanvas(t.w, t.h), c = ring.ctx;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { c.drawImage(t.canvas, d[0], d[1]); });
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = col || P.outline; c.fillRect(0, 0, t.w, t.h);
    c.globalCompositeOperation = 'source-over';
    t.ctx.globalCompositeOperation = 'destination-over';
    t.ctx.drawImage(ring.canvas, 0, 0);
    t.ctx.globalCompositeOperation = 'source-over';
    return t;
  }
  function tintAtop(t, col, a) {
    t.ctx.globalCompositeOperation = 'source-atop';
    t.ctx.fillStyle = rgba(col, a); t.ctx.fillRect(0, 0, t.w, t.h);
    t.ctx.globalCompositeOperation = 'source-over';
  }
  /* the soft shadow a flat thing on the wall throws: the light is from
     the right, so it falls to the left and a little down */
  function wallShadow(c, x, y, w, h) {
    c.fillStyle = rgba(P.wallDeep, 0.30); c.fillRect(x - 2, y + 2, w, h);
    c.fillStyle = rgba(P.wallDeep, 0.18); c.fillRect(x - 3, y + 3, w, h);
  }
  /* wood-look laminate: a grey-brown board with fine level streaks */
  function woodFill(c, x, y, w, h, seed) {
    var r = mulberry32(seed);
    rect(c, x, y, w, h, P.wood);
    for (var i = 0; i < w * h / 7; i++) {
      var sx = x + Math.floor(r() * w), sy = y + Math.floor(r() * h), sw = 2 + Math.floor(r() * 7);
      rect(c, sx, sy, Math.min(sw, x + w - sx), 1, r() < 0.5 ? P.woodGrain : P.woodDark);
    }
  }

  /* =========================================================== THE WALL */

  var BOOK_COLS = ['#1d1d22', '#f1ede4', '#b8322a', '#2f3f6a', '#6b2a34', '#d8a23a', '#3d6a4a', '#8a5a2b',
                   '#e9e2d0', '#30303a', '#c9572f', '#5a4a7a'];

  function bakePegPanel(c, x, y, seed) {
    var w = 72, h = 112, i, j;
    wallShadow(c, x, y, w, h);
    rect(c, x, y, w, h, P.pegLine);
    /* in the wall's shade, half a room back: the strips in the lane are the white ones */
    rect(c, x + 1, y + 1, w - 2, h - 2, '#dcdcd0');
    rect(c, x + 1, y + 1, w - 2, 1, P.peg);
    rect(c, x + 1, y + 1, 1, h - 2, '#cbcbbf');
    dot(c, x, y, P.wall); dot(c, x + w - 1, y, P.wall); dot(c, x, y + h - 1, P.wallShade); dot(c, x + w - 1, y + h - 1, P.wall);
    /* the slots: upright dashes on a staggered grid */
    for (i = 0; i * 6 + 5 < w - 4; i++) for (j = 0; j * 9 + 5 < h - 6; j++) {
      rect(c, x + 5 + i * 6, y + 5 + j * 9 + (i & 1 ? 4 : 0), 1, 4, '#b9b9ab');
    }
  }
  function tray(c, x, y, w) {
    rect(c, x - 1, y - 1, w + 2, 8, P.pegLine);
    rect(c, x, y, w, 6, P.peg);
    rect(c, x, y, w, 1, P.pegHi);
    rect(c, x, y + 5, w, 1, P.pegShade);
    c.fillStyle = rgba(P.wallDeep, 0.25); c.fillRect(x - 2, y + 7, w, 3);
  }

  /* FRANK, the skeleton on his stand (Jungle_1): the cream coat hanging
     open off his shoulders and the yellow fedora, as the Closet draws him */
  function bakeFrank() {
    var t = makeCanvas(128, LANE_H), c = t.ctx, cx = 64, y, i;
    /* the stand's pole, behind everything */
    rect(c, cx + 2, 80, 2, LANE_H - 80, P.pole);
    /* THE COAT hangs open off his shoulders: two panels and two sleeves */
    wallShadow(c, cx - 44, 86, 88, LANE_H - 86);
    var coat = makeCanvas(100, LANE_H), k = coat.ctx;
    for (y = 84; y < LANE_H; y++) {
      var d = y - 84;
      /* the shoulders slope out over six rows, then the panels hang */
      var out = Math.min(40, 22 + d * 3), sl = Math.min(46, 30 + d * 0.6);
      var inL = d < 60 ? 12 + Math.max(0, 8 - d * 0.5) : 12 + (d - 60) * 0.05;
      rect(k, 50 - out, y, out - inL, 1, P.coat);
      rect(k, 50 + inL, y, out - inL, 1, P.coat);
      if (d > 8 && d < 118) {                       /* the sleeves, a little apart from the body */
        rect(k, 50 - sl - 3, y, 9, 1, P.coat); rect(k, 50 + sl - 6, y, 9, 1, P.coat);
        dot(k, 50 - sl + 5, y, P.coatShade); dot(k, 50 + sl - 6, y, P.coatShade);
      }
    }
    /* cuffs, lapels, the double row of knot buttons, the fall of shade */
    rect(k, 50 - 46 - 3, 84 + 112, 9, 6, P.coatShade); rect(k, 50 + 46 - 6, 84 + 112, 9, 6, P.coatShade);
    for (y = 86; y < 130; y++) { dot(k, 50 - 20 + Math.round((y - 86) * 0.2), y, P.coatLine); dot(k, 50 + 20 - Math.round((y - 86) * 0.2), y, P.coatLine); }
    for (i = 0; i < 5; i++) { rect(k, 50 + 20, 112 + i * 16, 2, 2, P.coatLine); rect(k, 50 + 30, 112 + i * 16, 2, 2, P.coatLine); }
    k.globalCompositeOperation = 'source-atop';
    k.fillStyle = rgba(P.coatShade, 0.55); k.fillRect(0, 0, 26, LANE_H);
    k.fillStyle = rgba(P.coatShade, 0.35); k.fillRect(26, 0, 10, LANE_H);
    k.fillStyle = rgba('#ffffff', 0.35); k.fillRect(78, 0, 12, LANE_H);
    k.globalCompositeOperation = 'source-over';
    ringUnder(coat, P.coatLine);
    /* THE BONES, under the coat: collar, spine, ribs, the hips */
    rect(c, cx - 3, 74, 6, 12, P.bone);
    for (y = 75; y < 86; y += 3) rect(c, cx - 3, y, 6, 1, P.boneShade);
    rect(c, cx - 20, 86, 40, 2, P.bone); rect(c, cx - 20, 88, 40, 1, P.boneShade);
    rect(c, cx - 1, 90, 3, 58, P.bone);                         /* the breastbone */
    for (i = 0; i < 10; i++) {
      var ry = 92 + i * 6, rw = i < 7 ? 14 + Math.min(i, 3) * 2 : 20 - (i - 6) * 3;
      rect(c, cx - rw, ry, rw * 2, 2, P.bone);
      rect(c, cx - rw, ry + 2, rw * 2, 1, P.boneDark);
      rect(c, cx - rw, ry, 4, 2, P.boneShade);
    }
    for (y = 152; y < 188; y += 5) { rect(c, cx - 3, y, 7, 4, P.bone); rect(c, cx - 3, y + 3, 7, 1, P.boneShade); }
    for (y = 188; y < LANE_H; y++) {
      var pw = Math.round(22 - Math.abs(y - 200) * 0.5);
      rect(c, cx - pw, y, pw * 2, 1, P.bone);
      if (y > 194 && y < 212) rect(c, cx - pw + 6, y, 7, 1, P.wallShade), rect(c, cx + pw - 13, y, 7, 1, P.wallShade);
    }
    rect(c, cx - 22, 188, 6, LANE_H - 188, P.boneShade);
    c.drawImage(coat.canvas, cx - 50, 0);
    /* THE SKULL (its face is drawn live, so it can turn) */
    var sk = makeCanvas(36, 44), s = sk.ctx;
    var ROWS = [[11, 12], [8, 18], [6, 22], [5, 24], [4, 26], [3, 28], [3, 28], [3, 28], [3, 28], [3, 28], [3, 28],
                [3, 28], [3, 28], [3, 28], [3, 28], [3, 28], [3, 28], [4, 26], [4, 26], [5, 24], [5, 24], [6, 22],
                [7, 20], [7, 20], [8, 18], [8, 18], [8, 18], [8, 18], [8, 18], [9, 16], [9, 16], [10, 14], [10, 14],
                [11, 12], [12, 10]];
    Jungle.rowsFill(s, ROWS, 1, 1, P.bone);
    s.globalCompositeOperation = 'source-atop';
    s.fillStyle = P.boneShade; s.fillRect(0, 0, 9, 44);
    s.fillStyle = rgba(P.boneShade, 0.5); s.fillRect(9, 0, 4, 44);
    s.fillStyle = rgba('#ffffff', 0.4); s.fillRect(25, 2, 4, 12);
    s.globalCompositeOperation = 'source-over';
    ringUnder(sk, P.boneDark);
    c.drawImage(sk.canvas, cx - 18, SKULL_Y - 1);
    /* THE HAT: his yellow FEDORA - the crown pinched in two at the top and
       dented between, straight sides (not a dome: a dome is a hard hat),
       a dark band, a snap brim all the way round. The Closet's, larger. */
    var hat = makeCanvas(52, 24), h = hat.ctx;
    var CROWN = [[14, 9], [12, 12], [11, 14], [11, 14], [10, 15], [10, 15], [10, 15], [10, 15], [10, 15], [10, 15],
                 [10, 15], [10, 15], [10, 15], [10, 15], [10, 15]];
    Jungle.rowsFill(h, CROWN, 1, 1, P.hat);                      /* the left half, and the pinch */
    var CROWN_R = [[28, 9], [27, 12], [26, 14], [26, 14], [26, 15], [26, 15], [26, 15], [26, 15], [26, 15], [26, 15],
                   [26, 15], [26, 15], [26, 15], [26, 15], [26, 15]];
    Jungle.rowsFill(h, CROWN_R, 1, 1, P.hat);                    /* the right half */
    rect(h, 25, 4, 2, 12, P.hat); rect(h, 25, 4, 2, 2, P.hatShade); rect(h, 25, 6, 1, 5, P.hatShade);   /* the dent between them */
    rect(h, 11, 12, 30, 4, '#6a5210');                           /* the band */
    rect(h, 11, 12, 30, 1, '#8a6a10');
    rect(h, 2, 16, 48, 3, P.hat); rect(h, 4, 19, 44, 1, P.hatShade); rect(h, 1, 17, 1, 1, P.hat); rect(h, 50, 17, 1, 1, P.hat);
    rect(h, 34, 3, 3, 8, P.hatHi); rect(h, 30, 16, 16, 1, P.hatHi);
    rect(h, 11, 3, 3, 9, P.hatShade);
    ringUnder(hat, '#8a6a10');
    c.drawImage(hat.canvas, cx - 26, 16);
    return t;
  }

  /* THE STICKER POSTER is one sheet on one wall, and the Corner (6-2)
     shows the same sheet: so this is the Corner's own painter - its
     sixteen 5 x 5 stickers, its hues, its dice (seed 6202, rolled in the
     same order), its rule (the second row a run of solid colour, one cell
     in nine printed on a colour) - at this bay's 7 px cell. Change one
     and change the other. */
  var ICONS = [
    ['.ooo.', 'okoko', 'oooyy', 'ooooo', '.o.o.'],          /* doodad */
    ['..o..', '.ooo.', 'ooooo', 'ooooo', '.ooo.'],          /* egg */
    ['...g.', '.rrg.', 'rrr..', 'rr...', 'r....'],          /* pepper */
    ['.lll.', 'lLLLl', 'lLwLl', 'lLLLl', '.lll.'],          /* lime */
    ['.....', 'oooo.', 'oooko', 'oooo.', '.oo..'],          /* mug */
    ['..y..', 'yyyyy', '.yyy.', '.y.y.', 'y...y'],          /* star */
    ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'],          /* heart */
    ['..b..', '.bbb.', 'bbwbb', 'bbbbb', '.bbb.'],          /* drop */
    ['.yy..', 'yy...', 'yy...', 'yy..y', '.yyy.'],          /* moon */
    ['.o.o.', 'ooyoo', '.yyy.', 'ooyoo', '.o.o.'],          /* flower */
    ['.....', '.ooo.', 'owkwo', '.ooo.', '.....'],          /* eye */
    ['..yy.', '.yy..', 'yyyy.', '..yy.', '.yy..'],          /* bolt */
    ['...g.', '..g..', '.r.r.', 'rr.rr', 'rr.rr'],          /* cherry */
    ['...gg', '.gggg', 'ggGg.', 'gGgg.', 'Gg...'],          /* leaf */
    ['y.y.y', 'yyyyy', 'yyyyy', 'yoyoy', 'yyyyy'],          /* crown */
    ['..kk.', '..k.k', '..k..', 'ook..', 'oo...']           /* note */
  ];
  var STICKER_HUES = ['#c9873c', '#e2544a', '#3f7fc4', '#8a5fc0', '#2f9e8f', '#e08a2c', '#d65a9a', '#5a6a7a',
                      '#f2cf6a', '#3d3d46'];
  var RAINBOW = ['#e2544a', '#e08a2c', '#f2cf6a', '#7fc04a', '#2f9e8f', '#3f7fc4', '#8a5fc0', '#d65a9a'];
  var POSTER_COLS = 20, POSTER_ROWS = 14, POSTER_CELL = 7;
  var POSTER_W = POSTER_COLS * POSTER_CELL + 1, POSTER_H = POSTER_ROWS * POSTER_CELL + 1;      /* 141 x 99 */
  function paintPoster(c, x, y) {
    var r = mulberry32(6202), i, j, paper = '#fbfaf4', ink = '#26262c';
    rect(c, x, y, POSTER_W, POSTER_H, '#bdbdb4');                     /* the grid lines */
    for (j = 0; j < POSTER_ROWS; j++) {
      for (i = 0; i < POSTER_COLS; i++) {
        var cx = x + 1 + i * POSTER_CELL, cy = y + 1 + j * POSTER_CELL, hue = STICKER_HUES[(r() * STICKER_HUES.length) | 0];
        var bg = paper, icon = ICONS[(r() * ICONS.length) | 0], inv = false;
        if (j === 1 && i > 2 && i < 3 + RAINBOW.length * 2) { bg = RAINBOW[(i - 3) >> 1]; inv = true; }
        else if (r() < 0.11) { bg = hue; inv = true; }
        rect(c, cx, cy, POSTER_CELL - 1, POSTER_CELL - 1, bg);
        paintGrid(c, icon, cx, cy, inv
          ? { o: paper, k: ink, y: '#fff3bf', r: paper, g: '#d8f0b0', l: paper, L: '#d8f0b0', w: bg, b: paper, G: paper }
          : { o: hue, k: ink, y: '#e0a92c', r: '#e2443a', g: '#3f8a3a', l: '#5f9a2a', L: '#b5dc5a', w: '#f2f7d0', b: '#3f8fd4', G: '#2a6a2a' });
      }
    }
    rect(c, x + POSTER_W - 1, y, 1, POSTER_H, '#8f8f86');             /* the sheet's far edge */
    rect(c, x, y + POSTER_H - 1, POSTER_W, 1, '#8f8f86');
  }

  function bakeWall() {
    var t = makeCanvas(WALL_W, LANE_H), c = t.ctx, r = mulberry32(6101), x, y, i, j;
    for (y = 0; y < LANE_H; y++) rect(c, 0, y, WALL_W, 1, mix(P.wallLit, P.wall, y / LANE_H));
    for (i = 0; i < 900; i++) dot(c, Math.floor(r() * WALL_W), Math.floor(r() * LANE_H), r() < 0.5 ? P.wallLit : rgba(P.wallShade, 0.5));
    /* the shade the tray overhead throws down the wall */
    for (y = 0; y < 12; y++) rect(c, 0, y, WALL_W, 1, rgba(P.wallDeep, 0.32 * (1 - y / 12)));

    /* ---- THE PEGBOARD: three panels, 36 x 56 cm each */
    bakePegPanel(c, 128, 76, 1); bakePegPanel(c, 202, 76, 2); bakePegPanel(c, 276, 76, 3);
    /* the white trays hooked along the top, and what is in them */
    tray(c, 124, 72, 26); rect(c, 134, 69, 5, 3, P.banana);
    tray(c, 156, 70, 62);
    rect(c, 166, 64, 22, 3, '#6a6a6e'); rect(c, 164, 67, 24, 3, '#56565a'); rect(c, 166, 64, 22, 1, '#8a8a8e');
    rect(c, 194, 56, 16, 14, '#9a9a98'); rect(c, 196, 59, 10, 1, '#6a6a68'); rect(c, 196, 62, 8, 1, '#6a6a68');
    tray(c, 268, 70, 64);
    rect(c, 274, 66, 9, 4, P.chalkYellow); rect(c, 276, 65, 5, 1, '#fffbc0');
    rect(c, 288, 66, 12, 3, P.chalkBlue); rect(c, 288, 66, 12, 1, '#6a8ae8');
    for (i = 0; i < 20; i++) dot(c, 304 + i, 67 - Math.round(Math.abs(Math.sin(i * 0.8)) * 3), P.rope);
    for (i = 0; i < 18; i++) dot(c, 305 + i, 68 - Math.round(Math.abs(Math.cos(i * 0.7)) * 2), '#c9bd9c');
    /* two clear cups, a pencil lying in the first */
    [[212, 84], [290, 84]].forEach(function (q, n) {
      rect(c, q[0], q[1], 20, 1, P.acrylic); rect(c, q[0], q[1], 1, 18, P.acrylic); rect(c, q[0] + 19, q[1], 1, 18, '#c2cccc');
      rect(c, q[0], q[1] + 17, 20, 1, '#c2cccc'); c.fillStyle = rgba('#ffffff', 0.25); c.fillRect(q[0] + 1, q[1] + 1, 18, 16);
      rect(c, q[0] + 3, q[1] + 2, 1, 12, '#ffffff');
      if (!n) { rect(c, q[0] + 3, q[1] + 15, 14, 1, P.black); dot(c, q[0] + 2, q[1] + 15, P.tip); }
    });
    /* black ledges, a white one, the hooks */
    [[226, 128, 18], [298, 122, 18], [236, 152, 18], [300, 150, 14]].forEach(function (q) {
      rect(c, q[0], q[1], q[2], 3, P.black); rect(c, q[0], q[1], q[2], 1, P.blackLit);
      c.fillStyle = rgba(P.wallDeep, 0.3); c.fillRect(q[0] - 2, q[1] + 3, q[2], 2);
    });
    rect(c, 242, 174, 18, 5, P.pegHi); rect(c, 242, 178, 18, 1, P.pegLine); rect(c, 310, 172, 16, 5, P.pegHi); rect(c, 310, 176, 16, 1, P.pegLine);
    rect(c, 186, 96, 3, 9, P.pegHi); rect(c, 186, 104, 3, 1, P.pegLine);
    /* the orange note and the yellow bead string beside the letter */
    rect(c, 133, 104, 14, 34, P.orangeNote);
    for (y = 108; y < 136; y += 3) rect(c, 135, y, 6 + (hash(y) % 5), 1, '#9a5a1a');
    for (y = 100; y < 186; y += 2) dot(c, 149 + Math.round(Math.sin(y * 0.12) * 1.5), y, y % 4 ? P.bead : '#f2d87a');
    /* THE LETTER: lined paper, purple block capitals, a signature box */
    c.fillStyle = rgba(P.wallDeep, 0.3); c.fillRect(151, 110, 48, 42);
    rect(c, 153, 106, 48, 42, P.paper); rect(c, 153, 147, 48, 1, P.paperShade); rect(c, 153, 106, 1, 42, P.paperShade);
    for (j = 0; j < 5; j++) for (x = 156; x < 197;) {
      var lw = 2 + (hash(x * 7 + j * 31) % 4);
      if (hash(x + j * 13) % 6) rect(c, x, 110 + j * 5, Math.min(lw, 197 - x), 3, P.purpleInk);
      x += lw + 1;
    }
    rect(c, 174, 136, 24, 9, P.purpleInk); rect(c, 175, 137, 22, 7, P.paper);
    for (x = 177; x < 195; x += 3) dot(c, x, 140 + (hash(x) & 1), P.purpleInk);
    rect(c, 172, 104, 8, 3, P.pegHi);
    /* the low tray: crumpled paper, the red-and-gold ribbon, a pin */
    tray(c, 140, 184, 56);
    rect(c, 146, 180, 8, 4, P.paper); rect(c, 152, 181, 7, 3, P.chalkYellow); rect(c, 176, 181, 9, 3, '#e9e2d0');
    for (y = 0; y < 22; y++) {
      rect(c, 160 + Math.round(Math.sin(y * 0.3) * 2), 180 + y, 4, 1, P.ribbon);
      if (y % 4 === 1) dot(c, 161 + Math.round(Math.sin(y * 0.3) * 2), 180 + y, P.ribbonGold);
      rect(c, 167 - Math.round(Math.sin(y * 0.25) * 2), 180 + y * 0.7 | 0, 4, 1, '#a82820');
    }
    disc(c, 181, 194, 3, '#f09a3a'); dot(c, 181, 194, '#fff3b0');

    /* ---- THE BANANA STORE: a pencilled sign on lined paper, taped up
       a little crooked (its right half sits one row lower) */
    var note = makeCanvas(44, 58), n = note.ctx;
    rect(n, 0, 0, 44, 58, P.paper);
    for (y = 10; y < 56; y += 4) rect(n, 1, y, 42, 1, P.rule);
    Font.draw(n, 'BANANA', 5, 2, { colour: P.graphite });
    Font.draw(n, 'STORE', 8, 11, { colour: P.graphite });
    line(n, 6, 22, 9, 30, P.banana, 2); line(n, 9, 30, 12, 33, P.banana, 2); dot(n, 6, 21, '#7a6a2a');
    line(n, 36, 22, 33, 30, P.banana, 2); line(n, 33, 30, 30, 33, P.banana, 2); dot(n, 37, 21, '#7a6a2a');
    Font.draw(n, 'BUY', 14, 24, { colour: P.graphite });
    Font.draw(n, 'NOW!!', 9, 33, { colour: P.graphite });
    for (y = 44; y < 54; y += 4) for (x = 4; x < 38;) { var gw = 2 + hash(x + y * 9) % 5; rect(n, x, y, gw, 1, P.graphite); x += gw + 2; }
    n.fillStyle = rgba(P.paperShade, 0.9); n.beginPath(); n.moveTo(44, 50); n.lineTo(44, 58); n.lineTo(36, 58); n.fill();
    wallShadow(c, 352, 68, 44, 58);
    c.drawImage(note.canvas, 0, 0, 22, 58, 352, 68, 22, 58);
    c.drawImage(note.canvas, 22, 0, 22, 58, 374, 69, 22, 58);
    rect(c, 370, 65, 8, 5, rgba('#f6f0d8', 0.85));

    /* ---- THE COMIC in its clear holder: purple border, an orange burst,
       four figures. Its title is re-lettered in the house's own nonsense:
       DR.DOOD. */
    var hx = 408, hy = 78;
    wallShadow(c, hx, hy, 50, 70);
    c.fillStyle = rgba('#ffffff', 0.35); c.fillRect(hx, hy, 50, 70);
    rect(c, hx, hy, 50, 1, P.acrylic); rect(c, hx, hy + 69, 50, 1, '#c2cccc'); rect(c, hx, hy, 1, 70, '#c2cccc'); rect(c, hx + 49, hy, 1, 70, P.acrylic);
    dot(c, hx + 4, hy + 2, P.wallDeep); dot(c, hx + 45, hy + 2, P.wallDeep);
    var cxp = hx + 3, cyp = hy + 5;
    rect(c, cxp, cyp, 44, 60, P.comic);
    rect(c, cxp + 2, cyp + 12, 40, 40, P.comicOrange);
    for (i = 0; i < 40; i++) for (j = 0; j < 40; j++) {
      var dd = Math.sqrt((i - 22) * (i - 22) + (j - 26) * (j - 26));
      if (dd < 17) dot(c, cxp + 2 + i, cyp + 12 + j, P.comicYellow);
      else if (dd > 26 && j < 20) dot(c, cxp + 2 + i, cyp + 12 + j, P.comic);
    }
    Font.draw(c, 'DR.DOOD', cxp + 3, cyp + 3, { colour: '#ffffff', shadow: P.comicDeep });
    /* the striped giant, the bald old man and his beard, the red wrench */
    disc(c, cxp + 11, cyp + 22, 7, '#f1ede4');
    for (y = -6; y <= 6; y += 3) rect(c, cxp + 5, cyp + 22 + y, 13, 1, P.monster);
    rect(c, cxp + 7, cyp + 21, 2, 2, P.comicDeep); rect(c, cxp + 13, cyp + 21, 2, 2, P.comicDeep);
    disc(c, cxp + 33, cyp + 20, 5, P.skin); rect(c, cxp + 29, cyp + 22, 9, 12, P.beard); rect(c, cxp + 31, cyp + 34, 5, 4, P.beard);
    rect(c, cxp + 31, cyp + 19, 2, 1, P.outline); rect(c, cxp + 35, cyp + 19, 2, 1, P.outline);
    rect(c, cxp + 38, cyp + 28, 4, 22, P.wrench); rect(c, cxp + 37, cyp + 26, 6, 4, P.wrench); rect(c, cxp + 39, cyp + 26, 2, 2, P.comicOrange);
    /* the two in blue, the one in front with a bat */
    rect(c, cxp + 19, cyp + 30, 8, 14, P.cop); rect(c, cxp + 19, cyp + 44, 3, 7, P.copDeep); rect(c, cxp + 24, cyp + 44, 3, 7, P.copDeep);
    rect(c, cxp + 20, cyp + 24, 6, 6, P.skin); rect(c, cxp + 19, cyp + 22, 8, 3, P.copDeep); line(c, cxp + 22, cyp + 18, cxp + 25, cyp + 32, '#b98a5a', 1);
    rect(c, cxp + 30, cyp + 38, 6, 9, P.cop); rect(c, cxp + 31, cyp + 34, 4, 4, P.skin); rect(c, cxp + 30, cyp + 33, 6, 2, P.copDeep);
    /* two burglars in stripes */
    [[8, 34], [10, 45]].forEach(function (q) {
      rect(c, cxp + q[0], cyp + q[1], 8, 8, '#f1ede4');
      rect(c, cxp + q[0], cyp + q[1] + 1, 8, 1, P.outline); rect(c, cxp + q[0], cyp + q[1] + 4, 8, 1, P.outline); rect(c, cxp + q[0], cyp + q[1] + 7, 8, 1, P.outline);
      rect(c, cxp + q[0] + 1, cyp + q[1] - 4, 6, 4, P.skin); rect(c, cxp + q[0] + 1, cyp + q[1] - 3, 6, 1, P.outline);
    });
    rect(c, cxp + 4, cyp + 53, 36, 4, P.comicOrange);
    for (x = cxp + 7; x < cxp + 37; x += 3) dot(c, x, cyp + 55, '#ffffff');
    rect(c, hx + 2, hy + 3, 1, 30, rgba('#ffffff', 0.6));

    /* ---- THE FRAMED DRAWING over them: a striped monster over a city */
    var fx = 372, fy = 6;
    wallShadow(c, fx, fy, 80, 52);
    rect(c, fx, fy, 80, 52, P.frame); rect(c, fx, fy, 80, 1, P.frameLit); rect(c, fx, fy + 51, 80, 1, P.frameDark); rect(c, fx, fy, 1, 52, P.frameDark);
    rect(c, fx + 3, fy + 3, 74, 46, P.mat); rect(c, fx + 3, fy + 3, 74, 1, P.frameDark);
    var ax = fx + 11, ay = fy + 9;
    rect(c, ax, ay, 58, 34, '#f4f2ea'); rect(c, ax + 2, ay + 2, 54, 30, P.sky);
    rect(c, ax + 2, ay + 22, 54, 10, P.city);
    for (i = 0; i < 9; i++) {
      var bh = 3 + hash(i * 17) % 7;
      rect(c, ax + 2 + i * 6, ay + 22 - bh, 5, bh, P.city);
      for (j = 0; j < bh + 6; j += 3) { dot(c, ax + 3 + i * 6, ay + 24 - bh + j, P.window); if (hash(i + j) & 1) dot(c, ax + 5 + i * 6, ay + 24 - bh + j, P.window); }
    }
    /* the monster: purple and white stripes, an arm up */
    for (y = 0; y < 13; y++) rect(c, ax + 30, ay + 5 + y, 15, 1, y % 3 === 1 ? '#f1ede4' : P.monster);
    rect(c, ax + 45, ay + 6, 6, 3, P.monster); rect(c, ax + 26, ay + 9, 4, 3, P.monster); rect(c, ax + 34, ay + 3, 7, 3, P.monster);
    rect(c, ax + 35, ay + 7, 2, 2, '#ffffff'); rect(c, ax + 39, ay + 7, 2, 2, '#ffffff');
    /* the one in blue with a hammer, and two pink clouds */
    rect(c, ax + 12, ay + 8, 5, 7, P.cop); rect(c, ax + 13, ay + 5, 3, 3, P.skin); line(c, ax + 17, ay + 9, ax + 22, ay + 5, P.outline, 1); rect(c, ax + 21, ay + 3, 4, 3, '#b0b0b8');
    rect(c, ax + 4, ay + 5, 6, 3, '#e8a0c8'); rect(c, ax + 48, ay + 13, 6, 3, '#e8a0c8');
    line(c, ax + 46, ay + 28, ax + 54, ay + 26, '#f1ede4', 1);

    /* ---- THE STICKER POSTER (paintPoster: the Corner's sheet), taped at its four corners */
    var px = 668, py = 20;
    wallShadow(c, px, py, POSTER_W, POSTER_H);
    paintPoster(c, px, py);
    c.fillStyle = rgba('#f6f5ef', 0.30); c.fillRect(px, py, POSTER_W, POSTER_H);      /* it is paper, and across the room */
    [[-2, -2], [POSTER_W - 5, -2], [-2, POSTER_H - 4], [POSTER_W - 5, POSTER_H - 4]].forEach(function (q) { rect(c, px + q[0], py + q[1], 7, 6, '#3a62d0'); });

    T.frank = T.foreman = bakeFrank();          /* (`foreman` is round 1's name for him, kept for whoever reads it) */
    c.drawImage(T.frank.canvas, SKULL_U - 64, 0);
    /* THE WALL IS BEHIND THE LANE: a breath of its own colour over all of
       it, so a white strip of pegboard in the lane is whiter than the
       pegboard on the wall and a plank always reads first */
    c.fillStyle = rgba(P.wall, 0.20); c.fillRect(0, 0, WALL_W, LANE_H);
    return t;
  }

  /* THE SUN ON THE WALL: what the plantation shutters let through, bars
     that fall away to the left because the window is on the wall to the
     right, with the dark of the stile between the two shutter leaves.
     One sheet per colour of the day; drawn with an alpha. */
  var SUN_COLS = ['#fff3cc', '#ffd27a', '#ff9a4a', '#ff6a5a', '#ffc0c8', '#b8ccff'];
  function bakeSun(col) {
    var rgb = hexRGB(col);
    return pixelSheet(240, LANE_H, function (x, y) {
      var u = x + (y - 109) * SUN_LEAN - 120;              /* the patch leans */
      if (Math.abs(u) > 78 || Math.abs(u) < 5) return null;
      var v = y - (240 - x) * SUN_FALL + 30;               /* the bars fall to the left */
      if (v < 26 || v > 196) return null;
      var m = ((v % SUN_PITCH) + SUN_PITCH) % SUN_PITCH;
      if (m >= SUN_BAR) return null;
      var a = (m < 1 || m >= SUN_BAR - 1) ? 0.24 : 0.46;
      if (Math.abs(u) > 74) a *= 0.5;
      return [rgb[0], rgb[1], rgb[2], a];
    });
  }

  /* ======================================== HIS THINGS ON THE SHELF TOP */

  function bakeLampInto(c, x, lit) {
    /* base: a walnut cage, 26 x 24 cm - a hexagon of sticks with a
       diamond of them inside; the grey holed ball that lives in it */
    var bx = x + 6, by = LANE_H - 48, W = lit ? P.walnutLit : P.walnut, i;
    disc(c, bx + 24, by + 39, 7, P.ball); dot(c, bx + 22, by + 37, P.wallDeep); dot(c, bx + 26, by + 40, P.wallDeep); dot(c, bx + 23, by + 42, P.wallDeep);
    var H = [[13, 0], [39, 0], [51, 24], [39, 47], [13, 47], [0, 24]];
    for (i = 0; i < 6; i++) line(c, bx + H[i][0], by + H[i][1], bx + H[(i + 1) % 6][0], by + H[(i + 1) % 6][1], W, 3);
    line(c, bx + 13, by, bx + 39, by + 47, W, 3); line(c, bx + 39, by, bx + 13, by + 47, W, 3);
    line(c, bx + 26, by + 2, bx + 2, by + 24, W, 2); line(c, bx + 26, by + 2, bx + 50, by + 24, W, 2);
    for (i = 0; i < 6; i++) dot(c, bx + H[i][0] + 1, by + H[i][1], P.walnutLit);
    rect(c, bx + 24, by - 8, 4, 8, P.nickel); rect(c, bx + 24, by - 8, 1, 8, '#e6e8ea');
    /* the gooseneck reading light off its side */
    for (i = 0; i <= 30; i++) dot(c, bx + 52 + i, by + 26 - Math.round(Math.sin(i / 30 * Math.PI * 0.9) * 12), P.black);
    rect(c, bx + 80, by + 21, 11, 4, P.black); rect(c, bx + 80, by + 21, 11, 1, P.blackLit);
    /* the shade: a cream drum, a little wider at the foot */
    var sy = LAMP_SHADE_Y;
    for (var y = 0; y < 50; y++) {
      var hw = 26 + Math.round(y * 6 / 49), sx = x + 32 - hw;
      rect(c, sx, sy + y, hw * 2, 1, lit ? '#fff0b8' : P.linen);
      if (!lit) { rect(c, sx, sy + y, 9, 1, P.linenShade); rect(c, sx + hw * 2 - 12, sy + y, 8, 1, P.linenLit); }
      else rect(c, sx + 8, sy + y, hw * 2 - 16, 1, '#fffbe0');
      dot(c, sx, sy + y, lit ? '#e0b860' : P.coatLine); dot(c, sx + hw * 2 - 1, sy + y, lit ? '#e0b860' : P.coatLine);
    }
    rect(c, x + 6, sy, 52, 1, lit ? '#e0b860' : P.coatLine); rect(c, x, sy + 49, 64, 1, lit ? '#e0b860' : P.coatLine);
  }

  function bakeThings() {
    var t = makeCanvas(THING_W, LANE_H), c = t.ctx, r = mulberry32(7711), i, x, y, B = LANE_H;

    /* THE POTTED GRASS: a white pot, blades to 60 cm */
    var gx = 52;
    for (i = 0; i < 64; i++) {
      var x0 = gx - 9 + r() * 18, lean = (r() - 0.5) * 1.1 + (x0 - gx) * 0.03, len = 60 + r() * 62;
      var col = r() < 0.3 ? P.grassDark : r() < 0.75 ? P.grass : P.grassLit, bend = (r() - 0.5) * 0.012;
      for (var s = 0; s < len; s++) {
        var bxp = x0 + lean * s * 0.42 + bend * s * s;
        dot(c, Math.round(bxp), B - 26 - s, col);
      }
    }
    for (y = 0; y < 28; y++) {
      var pw = y < 3 ? 14 : y > 23 ? 15 - (y - 23) : 15;
      rect(c, gx - pw, B - 28 + y, pw * 2, 1, P.pot);
      rect(c, gx - pw, B - 28 + y, 6, 1, P.potShade); rect(c, gx + pw - 5, B - 28 + y, 3, 1, '#ffffff');
      dot(c, gx - pw, B - 28 + y, P.coatLine); dot(c, gx + pw - 1, B - 28 + y, P.coatLine);
    }
    rect(c, gx - 13, B - 28, 26, 1, P.coatLine); rect(c, gx - 11, B - 1, 22, 1, P.coatLine);

    /* THE BOXED SET: four cloth spines in a dark slipcase. The lettering
       is gold ticks - no author, no titles. */
    var sx = 132;
    [P.spineA, P.spineB, P.spineC, P.spineD].forEach(function (col, n) {
      rect(c, sx + 2 + n * 6, B - 36, 5, 26, col);
      rect(c, sx + 2 + n * 6, B - 37, 5, 1, '#efe6cc');
      rect(c, sx + 2 + n * 6, B - 36, 1, 26, mix(col, '#000000', 0.25));
      for (y = B - 32; y < B - 14; y += 2) if (hash(n * 31 + y) % 3) dot(c, sx + 4 + n * 6, y, P.gilt);
    });
    rect(c, sx, B - 14, 28, 14, P.slip); rect(c, sx, B - 14, 28, 1, '#5a4336'); rect(c, sx, B - 38, 1, 24, P.slip); rect(c, sx + 27, B - 38, 1, 24, P.slip);
    for (x = sx + 5; x < sx + 23; x += 2) if (hash(x) % 4) dot(c, x, B - 8, P.gilt);
    rect(c, sx + 12, B - 5, 3, 2, P.gilt);

    /* THE SUNGLASSES: taupe frames, plum lenses, the double bridge */
    var ux = 226;
    rect(c, ux, B - 9, 28, 2, P.taupe);
    rect(c, ux + 1, B - 8, 11, 7, P.taupe); rect(c, ux + 16, B - 8, 11, 7, P.taupe);
    rect(c, ux + 2, B - 7, 9, 5, P.lens); rect(c, ux + 17, B - 7, 9, 5, P.lens);
    rect(c, ux + 3, B - 6, 3, 1, P.lensHi); rect(c, ux + 18, B - 6, 3, 1, P.lensHi);
    dot(c, ux + 1, B - 2, P.wallShade); dot(c, ux + 11, B - 2, P.wallShade); dot(c, ux + 16, B - 2, P.wallShade); dot(c, ux + 26, B - 2, P.wallShade);
    rect(c, ux + 12, B - 6, 4, 1, P.taupe);

    /* THE FOLIO: tan leather, lying shut */
    var lx = 296;
    rect(c, lx, B - 6, 62, 6, P.leather); rect(c, lx, B - 6, 62, 1, P.leatherLit); rect(c, lx, B - 1, 62, 1, P.leatherDark);
    for (x = lx + 3; x < lx + 60; x += 3) dot(c, x, B - 4, P.leatherLit);
    rect(c, lx + 60, B - 5, 2, 4, '#e6dcc0'); rect(c, lx + 26, B - 7, 8, 1, P.leatherDark);

    /* THE WHITE NOISE MACHINE: a dome with slanting slots. Its maker's
       name goes on the cap in the photo; the cap here is plain. */
    var nx = 400;
    rect(c, nx + 7, B - 19, 14, 2, P.pot); rect(c, nx + 3, B - 17, 22, 2, P.pot);
    rect(c, nx + 1, B - 15, 26, 2, P.pot); rect(c, nx, B - 13, 28, 10, P.pot); rect(c, nx + 2, B - 3, 24, 2, P.potShade);
    rect(c, nx, B - 13, 5, 10, P.potShade); rect(c, nx + 7, B - 17, 14, 1, P.potShade);
    [[7, 0], [14, 0], [21, 0]].forEach(function (q) { line(c, nx + q[0], B - 12, nx + q[0] + 2, B - 7, '#7a7a78', 1); });
    rect(c, nx + 23, B - 6, 3, 3, '#a8a8a4'); rect(c, nx + 3, B - 1, 3, 1, P.potShade); rect(c, nx + 22, B - 1, 3, 1, P.potShade);
    rect(c, nx + 7, B - 20, 14, 1, P.coatLine); dot(c, nx, B - 13, P.coatLine); dot(c, nx + 27, B - 13, P.coatLine);

    /* THE LAMP, the eraser with its eyebrows leaning on it, the pencil,
       the little red toy */
    bakeLampInto(c, LAMP_U, false);
    var ex = LAMP_U + 50;
    rect(c, ex, B - 13, 6, 13, '#f6f5ef'); rect(c, ex, B - 9, 6, 8, P.eraserBlue);
    dot(c, ex + 1, B - 7, '#ffffff'); dot(c, ex + 3, B - 7, '#ffffff'); dot(c, ex + 1, B - 5, '#ffffff'); dot(c, ex + 3, B - 5, '#ffffff'); rect(c, ex + 1, B - 3, 4, 1, '#ffffff');
    dot(c, ex + 1, B - 12, P.outline); dot(c, ex + 2, B - 11, P.outline); dot(c, ex + 4, B - 12, P.outline); dot(c, ex + 3, B - 11, P.outline);
    var px = 566;
    rect(c, px + 4, B - 3, 34, 3, P.pencil); rect(c, px + 4, B - 1, 34, 1, P.pencilDark);
    rect(c, px + 38, B - 3, 2, 3, P.ferrule); rect(c, px + 40, B - 3, 3, 3, P.pink);
    rect(c, px + 1, B - 3, 3, 3, P.tip); dot(c, px, B - 2, P.black);
    rect(c, 624, B - 3, 4, 3, P.toy); dot(c, 623, B - 2, P.toy); dot(c, 628, B - 1, P.toy);

    /* a hair of the wall's colour over all of it: they are a hand's
       breadth behind the lane, and the lane must read first */
    tintAtop(t, P.wall, 0.22);
    /* THEY STAND ON THE BACK OF THE BOARD, which goes by with them: a
       paler strip of it, so nothing slides on the front edge underfoot */
    c.globalCompositeOperation = 'destination-over';
    rect(c, 0, B - 3, THING_W, 3, mix(P.woodLit, P.wall, 0.45)); rect(c, 0, B - 4, THING_W, 1, mix(P.woodLit, P.wall, 0.7));
    c.globalCompositeOperation = 'source-over';
    return t;
  }

  /* the lamp lit, and the pool it throws on the wall: laid over the
     night with an alpha */
  function bakeLampLit() {
    var t = makeCanvas(260, LANE_H), c = t.ctx;
    var g = c.createRadialGradient(130, LAMP_SHADE_Y + 40, 8, 130, LAMP_SHADE_Y + 40, 128);
    g.addColorStop(0, 'rgba(255,226,150,0.62)'); g.addColorStop(0.45, 'rgba(255,196,110,0.26)'); g.addColorStop(1, 'rgba(255,180,90,0)');
    c.fillStyle = g; c.fillRect(0, 0, 260, LANE_H);
    bakeLampInto(c, 98, true);
    return t;
  }

  /* ================================================== THE FLOOR, THE LID */

  /* the tops of the cubbies under the top board: spines without titles,
     the spiral notebook, the rainbow cube, a grey bin's rim */
  function bakeFloor() {
    var H = VH - FLOOR, t = makeCanvas(FLOOR_W, H), c = t.ctx, r = mulberry32(4242), i, x;
    rect(c, 0, 0, FLOOR_W, H, P.recess);
    for (var cube = 0; cube < 6; cube++) {
      var x0 = cube * 70 + 4, x1 = cube * 70 + 70;
      if (cube === 4) {                                   /* a grey fabric bin fills this one */
        rect(c, x0 + 1, 10, x1 - x0 - 2, H - 10, P.bin); rect(c, x0 + 1, 10, x1 - x0 - 2, 1, '#b0b1b5');
        rect(c, x0 + 24, 16, 18, 5, P.binDark);
        for (x = x0 + 2; x < x1 - 2; x += 3) dot(c, x, 13 + (x & 1), P.binDark);
        continue;
      }
      for (x = x0 + 1; x < x1 - 3;) {
        var w = 3 + Math.floor(r() * 6), top = 9 + Math.floor(r() * 9), col = BOOK_COLS[Math.floor(r() * BOOK_COLS.length)];
        if (cube === 1 && x > x0 + 30 && x < x0 + 46) {    /* the rainbow cube on the leaning books */
          for (i = 0; i < 6; i++) rect(c, x, 11 + i * 2, 14, 2, ['#d8322a', '#f09a3a', '#eccb3a', '#3d8a4a', '#3a6fd0', '#7a4ab0'][i]);
          rect(c, x, 23, 14, 5, '#30303a'); x += 15; continue;
        }
        if (x + w > x1 - 1) break;
        rect(c, x, top, w, H - top, col); rect(c, x, top, 1, H - top, mix(col, '#000000', 0.3)); rect(c, x, top, w, 1, mix(col, '#ffffff', 0.35));
        if (w > 3 && r() < 0.7) for (i = top + 3; i < H - 2; i += 2) if (hash(x * 3 + i) % 3) dot(c, x + (w >> 1), i, r() < 0.5 ? P.gilt : '#f6f5ef');
        x += w + (r() < 0.2 ? 1 : 0);
      }
    }
    /* the shade under the top board, then the uprights and the board */
    rect(c, 0, 7, FLOOR_W, 2, rgba(P.void, 0.55)); rect(c, 0, 9, FLOOR_W, 2, rgba(P.void, 0.25));
    for (cube = 0; cube < 6; cube++) { woodFill(c, cube * 70, 7, 4, H - 7, 900 + cube); rect(c, cube * 70 + 3, 7, 1, H - 7, P.woodDeep); rect(c, cube * 70, 7, 1, H - 7, P.woodLit); }
    woodFill(c, 0, 0, FLOOR_W, 7, 77);
    rect(c, 0, 0, FLOOR_W, 1, P.woodLit); rect(c, 0, 6, FLOOR_W, 1, P.woodDeep);
    return t;
  }

  /* THE LID: the face of the long white tray overhead, the feet of the
     paperbacks standing in it, and the pegboard going on up behind */
  function bakeLid() {
    var t = makeCanvas(240, CEIL), c = t.ctx, r = mulberry32(555), x, i;
    rect(c, 0, 0, 240, CEIL, P.peg);
    for (i = 0; i * 6 + 3 < 240; i++) rect(c, 3 + i * 6, (i & 1) ? 0 : 3, 1, 4, P.slot);
    for (x = 2; x < 236;) {
      var w = 4 + Math.floor(r() * 7), col = BOOK_COLS[Math.floor(r() * BOOK_COLS.length)];
      if (r() < 0.22) { x += w + 6; continue; }
      rect(c, x, 2, w, 10, col); rect(c, x, 2, 1, 10, mix(col, '#000000', 0.3)); rect(c, x + 1, 10, w - 1, 2, '#efe6cc');
      x += w + 1;
    }
    rect(c, 0, 12, 240, 12, P.peg); rect(c, 0, 12, 240, 1, P.pegLine); rect(c, 0, 13, 240, 1, P.pegHi);
    /* IT KILLS NOW, so it is drawn as hard as it is, the Kitchen's way: a
       board with a heavy dark under-edge and its own shade on its face.
       And his pegboard's black steel pegs (IMG_0730, 0736), which the
       strips in the lane already carry, stand out of it on the board's
       own pitch - nothing here that is not on his wall. */
    rect(c, 0, 19, 240, 2, P.pegShade); rect(c, 0, 21, 240, 1, P.pegLine); rect(c, 0, 22, 240, 2, P.black);
    for (x = 28; x < 240; x += 80) { rect(c, x, 14, 2, 5, P.pegShade); rect(c, x + 40, 15, 6, 1, P.pegShade); }
    for (x = 10; x < 240; x += 20) { rect(c, x, 16, 2, 6, P.black); rect(c, x - 1, 16, 4, 1, P.black); dot(c, x, 17, P.blackLit); }
    return t;
  }

  /* ======================================================= THE PILLARS */

  var CAT = ['..w...w..', '.www.www.', '.wwwwwww.', '.wkwwwkw.', '.wwwpwww.', '..wwwww..', '.rrrrrrr.', '.wwwywww.',
             'wwwwwwwww', 'wwwwwwwww', '.wwwwwww.', '.ggggggg.', 'ggggggggg'];

  /* A TOWER OF CUBBIES, three to the tile: wood-look boards with a dark
     recess and something in each. Two towers, so neighbours differ. */
  function bakeTower(v) {
    var CH = 32, t = makeCanvas(34, CH * 3), c = t.ctx, r = mulberry32(300 + v * 17), n, x, i;
    for (n = 0; n < 3; n++) {
      var y0 = n * CH, what = (n + v * 2) % 4;
      rect(c, 0, y0, 34, CH, P.recess);
      rect(c, 4, y0 + 4, 26, 3, rgba(P.void, 0.5));
      if (what === 0 || what === 2) {
        for (x = 5; x < 29;) {
          var w = 3 + Math.floor(r() * 4), top = y0 + 6 + Math.floor(r() * 6), col = BOOK_COLS[Math.floor(r() * BOOK_COLS.length)];
          if (x + w > 30) w = 30 - x;
          rect(c, x, top, w, y0 + CH - top, col); rect(c, x, top, 1, y0 + CH - top, mix(col, '#000000', 0.3)); rect(c, x, top, w, 1, mix(col, '#ffffff', 0.4));
          if (w > 2) for (i = top + 4; i < y0 + CH - 3; i += 2) if (hash(x * 5 + i) % 3) dot(c, x + (w >> 1), i, P.gilt);
          x += w;
        }
      } else if (what === 1) {
        /* the waving cat and the blue cup */
        paintGrid(c, CAT, 6, y0 + CH - 13, { w: P.cat, k: P.outline, p: '#e89aa0', r: P.catRed, y: P.gilt, g: '#c9a54a' });
        rect(c, 5, y0 + CH - 16, 2, 5, P.cat);
        rect(c, 19, y0 + CH - 10, 9, 10, P.cup); rect(c, 19, y0 + CH - 10, 9, 1, '#7aa0f0'); rect(c, 19, y0 + CH - 10, 2, 10, '#2a52a8');
      } else {
        /* the rainbow cube on a lying book, and a grey bin behind */
        rect(c, 4, y0 + 10, 26, CH - 10, P.bin); rect(c, 4, y0 + 10, 26, 1, '#b0b1b5'); rect(c, 13, y0 + 14, 8, 3, P.binDark);
        for (i = 0; i < 6; i++) rect(c, 8, y0 + CH - 16 + i * 2, 12, 2, ['#d8322a', '#f09a3a', '#eccb3a', '#3d8a4a', '#3a6fd0', '#7a4ab0'][i]);
        rect(c, 6, y0 + CH - 4, 20, 4, '#30303a'); rect(c, 6, y0 + CH - 4, 20, 1, '#efe6cc');
      }
      /* the boards round it */
      woodFill(c, 0, y0, 34, 4, 40 + n + v * 9); rect(c, 0, y0 + 3, 34, 1, P.woodDeep); rect(c, 0, y0, 34, 1, P.woodLit);
      woodFill(c, 0, y0 + 4, 4, CH - 4, 60 + n); woodFill(c, 30, y0 + 4, 4, CH - 4, 70 + n);
      rect(c, 3, y0 + 4, 1, CH - 4, P.woodDeep); rect(c, 30, y0 + 4, 1, CH - 4, P.woodLit);
    }
    rect(c, 0, 0, 1, CH * 3, P.outline); rect(c, 33, 0, 1, CH * 3, P.outline);
    return t;
  }
  function bakeTowerCap() {
    var t = makeCanvas(42, 9), c = t.ctx;
    woodFill(c, 0, 0, 42, 9, 91);
    rect(c, 0, 0, 42, 1, P.outline); rect(c, 1, 1, 40, 2, '#ead9bf'); rect(c, 1, 3, 40, 1, P.woodLit); rect(c, 0, 8, 42, 1, P.outline);
    rect(c, 0, 0, 1, 9, P.outline); rect(c, 41, 0, 1, 9, P.outline); rect(c, 1, 7, 40, 1, P.woodDeep);
    return t;
  }
  /* A STRIP OF PEGBOARD hanging from the tray, a black hook on it */
  function bakeStrip() {
    var t = makeCanvas(34, 54), c = t.ctx, i, j;
    rect(c, 0, 0, 34, 54, '#ffffff');
    rect(c, 1, 0, 1, 54, P.pegLine); rect(c, 30, 0, 2, 54, P.pegShade); rect(c, 32, 0, 1, 54, P.pegLine);
    for (i = 0; i < 5; i++) for (j = 0; j < 6; j++) rect(c, 5 + i * 6, 2 + j * 9 + (i & 1 ? 4 : 0), 1, 4, P.slot);
    rect(c, 10, 24, 14, 3, P.black); rect(c, 10, 24, 14, 1, P.blackLit); rect(c, 16, 20, 2, 4, P.black);
    rect(c, 0, 0, 1, 54, P.outline); rect(c, 33, 0, 1, 54, P.outline);
    return t;
  }
  function bakeStripCap() {
    var t = makeCanvas(42, 9), c = t.ctx;
    rect(c, 0, 0, 42, 9, P.peg);
    rect(c, 1, 1, 40, 1, P.pegHi); rect(c, 1, 6, 40, 2, P.pegShade);
    rect(c, 0, 0, 42, 1, P.outline); rect(c, 0, 8, 42, 1, P.outline); rect(c, 0, 0, 1, 9, P.outline); rect(c, 41, 0, 1, 9, P.outline);
    /* THE ROOM'S RULE: every pillar wears a dark outline and one bright cap.
       Here the tray's lip is the orange of the sticky note. */
    rect(c, 1, 3, 40, 3, P.orangeNote); rect(c, 1, 3, 40, 1, '#ffc070');
    return t;
  }

  /* ==================================================== THE ORNAMENTS */

  /* The glass's inner half-width on each row of the hourglass (rows 7..35):
     two bulbs and a neck. The sand is poured into this. */
  function bulbHalf(row) {
    if (row < 7 || row > 35) return 0;
    var d = Math.abs(row - 21);                       /* 0 at the neck */
    return d === 0 ? 1 : Math.min(6, 1 + Math.round((d - 1) * 0.55 + (d > 2 ? 1 : 0)));
  }
  function bakeHourglass(withSand) {
    var t = makeCanvas(HG_W, HG_H), c = t.ctx, row, hw;
    /* the middle post, behind the glass */
    rect(c, 11, 6, 2, 30, P.brassDark);
    for (row = 7; row <= 35; row++) {
      hw = bulbHalf(row);
      c.fillStyle = rgba('#ffffff', 0.34); c.fillRect(12 - hw - 1, row, hw * 2 + 2, 1);
      dot(c, 12 - hw - 1, row, P.glass); dot(c, 12 + hw, row, '#b9c8d0');
      if (hw > 3 && row < 20) dot(c, 12 - hw + 1, row, P.glassHi);
      if (hw > 3 && row > 24) dot(c, 12 - hw + 1, row, P.glassHi);
    }
    if (withSand) for (row = 26; row <= 35; row++) { hw = bulbHalf(row); rect(c, 12 - hw, row, hw * 2, 1, P.sand); }
    /* the two outer posts, the plates, the three ball finials, the feet */
    rect(c, 2, 6, 2, 30, P.brass); rect(c, 2, 6, 1, 30, P.brassLit);
    rect(c, 20, 6, 2, 30, P.brass); rect(c, 21, 6, 1, 30, P.brassDark);
    rect(c, 1, 3, 22, 3, P.brass); rect(c, 1, 3, 22, 1, P.brassLit); rect(c, 1, 5, 22, 1, P.brassDark);
    rect(c, 1, 36, 22, 3, P.brass); rect(c, 1, 36, 22, 1, P.brassLit);
    rect(c, 0, 39, 24, 3, P.brass); rect(c, 0, 41, 24, 1, P.brassDark); rect(c, 0, 39, 24, 1, P.brassLit);
    [2, 11, 20].forEach(function (x) { rect(c, x, 1, 2, 2, P.brass); dot(c, x, 1, P.brassLit); });
    return ringUnder(t, P.outline);
  }
  /* THE ORNAMENTS KILL, AND A THING THAT KILLS DOES NOT GLOW. Round 1
     ringed every frame of both in pale light to lift them off the
     furniture; in this house light means a gift. They stand on their dark
     outline and their shadow on the board now, and the furniture behind
     them is the half-washed plane. (The sheet keeps its one-pixel margin,
     so no draw moved.) */
  function halo(t) {
    var p = makeCanvas(t.w + 2, t.h + 2);
    p.ctx.drawImage(t.canvas, 1, 1);
    return p;
  }
  /* the turn, nine frames from upright to upside down, each in a 52 px
     cell about the hourglass's middle; turned at bake time, never live */
  function bakeFlip(src) {
    var out = [];
    for (var f = 0; f <= 8; f++) {
      var t = makeCanvas(52, 52), c = t.ctx;
      c.save(); c.translate(26, 26); c.rotate(Math.PI * f / 8);
      c.drawImage(src.canvas, -HG_W / 2, -HG_H / 2);
      c.restore();
      out.push(t);
    }
    return out;
  }

  /* THE GLOBE: a vintage political globe, cream seas, countries in tan,
     rose, mustard and sage, tilted on a bronze arm over a marble foot.
     Sixteen frames of one turn; the map is periodic so the turn loops. */
  var LANDS = ['#b98a5a', '#d99a8a', '#e2c46a', '#9fb07a', '#d98a4a', '#c8a0b8'];
  function landAt(lon, lat) {
    var v = Math.sin(lon * 2 + 0.6) * Math.cos(lat * 2.2 - 0.3) + 0.6 * Math.sin(lon * 3 - lat * 2.6 + 1.9)
          + 0.45 * Math.cos(lon * 5 + lat * 4.1) + 0.3 * Math.sin(lat * 6.2 + lon);
    if (v < 0.42 || Math.abs(lat) > 1.25) return null;
    var id = Math.floor((Math.sin(lon * 4 + 1.3) + Math.cos(lat * 5 + lon * 2)) * 1.6 + 6) % LANDS.length;
    return LANDS[id];
  }
  function bakeGlobe(f) {
    var R = 14.5, cx = 17, cy = 17, tilt = 0.40, ct = Math.cos(tilt), st = Math.sin(tilt);
    var sea = hexRGB(P.globe), sea2 = hexRGB(P.sea);
    var t = pixelSheet(GL_W, GL_H, function (x, y) {
      var dx = (x + 0.5 - cx) / R, dy = (y + 0.5 - cy) / R, d2 = dx * dx + dy * dy;
      if (d2 > 1) return null;
      var dz = Math.sqrt(1 - d2);
      var ax = dx * ct + dy * st, ay = -dx * st + dy * ct;          /* onto the tilted axis */
      var lat = Math.asin(clamp(-ay, -1, 1)), lon = Math.atan2(ax, dz) + f * TAU / 16;
      var land = landAt(lon, lat), base = land ? hexRGB(land) : (Math.abs(((lat * 3.82) % 1 + 1) % 1 - 0.5) > 0.46 ? sea2 : sea);
      var light = 0.74 + 0.34 * (dx * 0.55 - dy * 0.5 + dz * 0.45);
      if (d2 > 0.86) light *= 0.82;
      return [clamp(base[0] * light, 0, 255) | 0, clamp(base[1] * light, 0, 255) | 0, clamp(base[2] * light, 0, 255) | 0];
    });
    var c = t.ctx, a;
    /* the glint, the meridian arm round its left, the finial */
    rect(c, 22, 7, 3, 2, '#fffbe8'); dot(c, 25, 9, '#fffbe8');
    for (a = 0.62 * Math.PI; a < 1.62 * Math.PI; a += 0.03) {
      dot(c, Math.round(cx + Math.cos(a - tilt) * 15.6), Math.round(cy + Math.sin(a - tilt) * 15.6), P.bronze);
    }
    rect(c, 22, 1, 3, 3, P.bronze); dot(c, 23, 0, P.bronzeLit);
    /* the hook of a stand, the marble foot on its band of wood */
    rect(c, 10, 31, 3, 3, P.bronze); rect(c, 9, 34, 3, 4, P.bronze); rect(c, 10, 37, 9, 3, P.bronze); rect(c, 16, 35, 3, 3, P.bronze);
    dot(c, 10, 34, P.bronzeLit); dot(c, 12, 37, P.bronzeLit);
    rect(c, 4, 40, 26, 6, P.marble); rect(c, 4, 40, 26, 1, '#ffffff'); rect(c, 4, 40, 3, 6, '#d2cdc2');
    line(c, 9, 41, 14, 45, P.marbleVein, 1); line(c, 20, 41, 23, 44, P.marbleVein, 1);
    rect(c, 4, 46, 26, 4, P.baseWood); rect(c, 4, 46, 26, 1, '#d2a878'); rect(c, 4, 49, 26, 1, '#8a6238');
    return ringUnder(t, P.outline);
  }

  /* ============================================ DROPS, GIFTS, LITTER */

  var BOOK_A = ['.cccccc..cccccc.', 'cppppppccppppppc', '.pppppppppppppp.', '..pppppppppppp..'];
  var BOOK_B = ['..cc......cc..', '.cppc....cppc.', '.cpppc..cpppc.', '..cpppccpppc..', '...cppppppc...', '....cppppc....', '.....cppc.....'];
  var BOOK_C = ['.cc....cc.', '.cpc..cpc.', '.cpc..cpc.', '.cppccppc.', '.cppccppc.', '..cppppc..', '..cppppc..', '...cppc...', '...cccc...'];
  var PENCIL = ['.kk.', 'kkkk', 'kkkk', 'ffff', 'ffff', 'yyyd', 'yyyd', 'yyyd', 'yyyd', 'yyyd', 'yyyd', 'yyyd', 'yyyd', 'yyyd', 'yyyd',
                'yyyd', 'tttt', '.tt.', '.gt.', '.g..'];
  var SHADES = ['oooooooooooooooooo', 'oGGGGGGGooGGGGGGGo', 'oGllllllGGllllllGo', 'oGlhhlllGGlhhlllGo', 'oGllllllooGlllllGo',
                '.oGllllGo.oGlllGo.', '..oGGGGo...oGGGo..', '...oooo.....ooo...'];
  var HOTBOOK = ['.oooooooooo.', 'oRRRRRRRRRRo', 'oRrrrrrrrrpo', 'oRrrrrrrrrpo', 'oRrrggggrrpo', 'oRrrrrrrrrpo', 'oRrrrggrrrpo',
                 'oRrrrrrrrrpo', 'oRrrrrrrrrpo', 'oRrrrrrrrrpo', 'oRrrrrrrrrpo', 'oRRRRRRRRRpo', 'oppppppppppo', '.oooooooooo.'];
  var POTLET = ['..g..g.g..g.', '.g.g.g.gg.g.', '.g.gg.gg.gg.', '..gg.ggg.g..', '..gggggggg..', '.oooooooooo.', '.owwwwwwwso.',
                '.owwwwwwwso.', '..owwwwwso..', '..owwwwwso..', '...oooooo...'];

  function bakeGrid(rows, pal, ring) {
    var t = makeCanvas(rows[0].length + 2, rows.length + 2);
    paintGrid(t.ctx, rows, 1, 1, pal);
    return ring ? ringUnder(t, ring) : t;
  }
  var COVERS = ['#3a5fa8', '#3d8a4a', '#c9572f'];
  function bakeChalk(col, hi) {
    var out = [], f, t, c;
    for (f = 0; f < 4; f++) {
      t = makeCanvas(11, 11); c = t.ctx;
      if (f === 0) { rect(c, 4, 1, 3, 9, col); rect(c, 4, 1, 1, 9, hi); }
      else if (f === 2) { rect(c, 1, 4, 9, 3, col); rect(c, 1, 4, 9, 1, hi); }
      else { for (var i = 0; i < 7; i++) { rect(c, f === 1 ? 2 + i : 8 - i, 2 + i, 2, 2, col); dot(c, f === 1 ? 3 + i : 8 - i, 2 + i, hi); } }
      out.push(ringUnder(t, P.outline));
    }
    return out;
  }
  /* A HARDBACK off the tray, shut: the heavy kind the cubbies are full of,
     cloth boards, a gilt band, the pages' edge. It only comes down in the
     shower an hourglass calls, and it is there to be SEEN hanging: twelve
     frames of one tumble, turned at bake time and outlined after. */
  /* Never red, never gold: the PAGE-TURNER is a red book with gilt on it, and a hazard must not be
     its twin. Navy, green, charcoal, plum; the bands are cream cloth tape. */
  var TOME_COLS = ['#2f3f6a', '#3d6a4a', '#30303a', '#5a4a7a'], TOME_BAND = '#e9e2d0';
  function bakeTome(col) {
    var src = makeCanvas(11, 15), c = src.ctx, out = [];
    rect(c, 0, 0, 11, 15, col);
    rect(c, 0, 0, 2, 15, mix(col, '#000000', 0.35));                   /* the spine */
    rect(c, 2, 0, 9, 1, mix(col, '#ffffff', 0.3));
    rect(c, 10, 1, 1, 13, '#f4eedc'); rect(c, 3, 14, 8, 1, '#d9d0b8');   /* the pages' edge */
    rect(c, 3, 3, 6, 1, TOME_BAND); rect(c, 3, 5, 6, 1, TOME_BAND); rect(c, 4, 11, 4, 1, TOME_BAND);
    for (var f = 0; f < 12; f++) {
      var t = makeCanvas(22, 22), k = t.ctx;
      k.imageSmoothingEnabled = false;
      k.save(); k.translate(11, 11); k.rotate(TAU * f / 12);
      k.drawImage(src.canvas, -5.5, -7.5);
      k.restore();
      /* a turned sheet has soft edges: harden them before the outline goes round */
      var img = k.getImageData(0, 0, 22, 22), d = img.data;
      for (var i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
      k.putImageData(img, 0, 0);
      out.push(ringUnder(t, P.outline));
    }
    return out;
  }
  function bakeLitter() {
    var out = [], t, c;
    t = makeCanvas(18, 4); c = t.ctx;                     /* a bookmark, its tassel */
    rect(c, 0, 1, 13, 2, '#b8322a'); rect(c, 0, 1, 13, 1, '#e2544a'); rect(c, 13, 2, 4, 1, P.gilt); dot(c, 17, 3, P.gilt);
    out.push(t);
    t = makeCanvas(9, 4); c = t.ctx;                      /* a paper clip */
    rect(c, 0, 1, 8, 1, '#c6cad0'); rect(c, 0, 3, 9, 1, '#9aa0a8'); dot(c, 0, 2, '#c6cad0'); dot(c, 8, 2, '#9aa0a8'); rect(c, 2, 2, 5, 1, '#e6e8ea');
    out.push(t);
    t = makeCanvas(14, 3); c = t.ctx;                     /* eraser crumbs */
    [[0, 2], [3, 1], [4, 2], [7, 2], [9, 1], [12, 2]].forEach(function (q, n) { dot(c, q[0], q[1], n & 1 ? P.pink : '#f6f5ef'); });
    out.push(t);
    return out;
  }
  /* the amber at the edges of the screen while the world runs slow */
  function bakeVignette() {
    return pixelSheet(VW / 2, VH / 2, function (x, y) {
      var dx = (x - VW / 4) / (VW / 4), dy = (y - VH / 4) / (VH / 4), d = dx * dx * 0.8 + dy * dy;
      var a = clamp((d - 0.45) * 0.55, 0, 0.42);
      return a > 0.01 ? [150, 92, 30, a] : null;
    });
  }

  function build() {
    if (T.wall) return;
    T.wall = bakeWall();
    T.sun = SUN_COLS.map(bakeSun);
    T.things = bakeThings();
    T.lampLit = bakeLampLit();
    T.ground = bakeFloor();
    T.lid = bakeLid();
    T.tower = [bakeTower(0), bakeTower(1)];
    T.towerCap = bakeTowerCap();
    T.strip = bakeStrip();
    T.stripCap = bakeStripCap();
    T.hourglass = halo(bakeHourglass(false));
    T.hourglassFull = halo(bakeHourglass(true));
    T.flip = bakeFlip(bakeHourglass(true)).map(halo);
    T.globe = []; for (var f = 0; f < 16; f++) T.globe.push(halo(bakeGlobe(f)));
    T.book = COVERS.map(function (col) {
      var pal = { c: col, p: '#f4eedc' };
      return [bakeGrid(BOOK_A, pal, P.outline), bakeGrid(BOOK_B, pal, P.outline), bakeGrid(BOOK_C, pal, P.outline)];
    });
    T.tome = TOME_COLS.map(bakeTome);
    T.pencil = bakeGrid(PENCIL, { k: P.pink, f: P.ferrule, y: P.pencil, d: P.pencilDark, t: P.tip, g: P.black }, P.outline);
    T.chalk = [bakeChalk(P.chalkYellow, '#fffbc0'), bakeChalk('#7a9af0', '#c0d0ff')];
    T.shades = bakeGrid(SHADES, { o: P.goldDeep, G: P.gold, l: '#3a3040', h: P.goldHi });
    T.hotBook = bakeGrid(HOTBOOK, { o: P.outline, R: P.hotCover, r: P.hotCoverLit, g: P.gilt, p: '#f4eedc' });
    T.potlet = bakeGrid(POTLET, { g: P.grass, o: '#6e9a8a', w: P.pot, s: P.potShade });
    T.litter = bakeLitter();
    T.vignette = bakeVignette();
  }

  /* ============================================================ THE DAY

     Where the afternoon is, 0..1, while a globe turns it (0 at rest).
     Everything the day changes is read off this one number in the draws:
     the wash on the room, where the sun's bars lie and what colour they
     are, the moon's, and how lit the lamp is. */
  var DAY_KEYS = [[0.00, '#ffd27a', 0], [0.12, '#ffbe55', 0.22], [0.26, '#ff7a3c', 0.36], [0.35, '#8a4a8a', 0.50],
                  [0.42, '#141f4a', 0.68], [0.67, '#141f4a', 0.68], [0.76, '#c9688a', 0.42], [0.88, '#ffd9a0', 0.16],
                  [1.00, '#ffd27a', 0]];
  var DAY_RGB = DAY_KEYS.map(function (k) { return hexRGB(k[1]); });
  var look = { col: 'rgb(0,0,0)', k: 0, night: 0 };
  function dayLook(d) {
    look.k = 0; look.night = 0;
    if (!(d > 0)) return look;
    for (var i = 1; i < DAY_KEYS.length; i++) {
      if (d <= DAY_KEYS[i][0]) {
        var a = DAY_KEYS[i - 1], b = DAY_KEYS[i], f = (d - a[0]) / (b[0] - a[0]);
        look.col = css(mixRGB(DAY_RGB[i - 1], DAY_RGB[i], f));
        look.k = a[2] + (b[2] - a[2]) * f;
        break;
      }
    }
    look.night = ease((d - 0.34) / 0.08) * (1 - ease((d - 0.66) / 0.08));
    return look;
  }
  function dayOf(run) {
    var L = run && run.ledger;
    if (!L || !(L.bkDay > 0)) return 0;
    /* a BLUSH: out to the red of sunset and back the way it came */
    return L.bkDayFull ? L.bkDay : 0.27 * Math.sin(L.bkDay * Math.PI);
  }

  function sunBlit(ctx, scroll, n, dx, alpha) {
    if (alpha <= 0.01) return;
    var a = ctx.globalAlpha, x0 = SUN_U - wrap(scroll * PAR_WALL + WALL_OFF, WALL_W) + dx;
    ctx.globalAlpha = a * Math.min(1, alpha);
    for (var x = x0 - WALL_W * 2; x < VW; x += WALL_W) if (x > -240) ctx.drawImage(T.sun[n].canvas, Math.round(x), CEIL);
    ctx.globalAlpha = a;
  }
  /* The sun's bars: resting where the afternoon leaves them; through a
     day they slide away left, redden and go out, the moon's cross in the
     night, and the morning's come back in from the right. */
  function drawSun(ctx, scroll, d) {
    if (!(d > 0)) { sunBlit(ctx, scroll, 0, 0, 1); return; }
    if (d < 0.38) {
      var k = d / 0.38, dx = -Math.round(ease(k) * 520), n = d < 0.12 ? 0 : d < 0.22 ? 1 : d < 0.30 ? 2 : 3;
      var edge = [0.12, 0.22, 0.30][n], f = n < 3 ? clamp((d - (edge - 0.05)) / 0.05, 0, 1) : 0;
      var out = 1 - ease((d - 0.27) / 0.11);
      sunBlit(ctx, scroll, n, dx, out * (1 - f));
      if (n < 3) sunBlit(ctx, scroll, n + 1, dx, out * f);
    } else if (d > 0.70) {
      var m = (d - 0.70) / 0.30, mdx = Math.round((1 - ease(m)) * 520), into = ease((d - 0.70) / 0.08);
      var q = d < 0.81 ? 4 : d < 0.92 ? 1 : 0, fe = d < 0.81 ? clamp((d - 0.76) / 0.05, 0, 1) : d < 0.92 ? clamp((d - 0.87) / 0.05, 0, 1) : 0;
      sunBlit(ctx, scroll, q, mdx, into * (1 - fe));
      if (fe > 0) sunBlit(ctx, scroll, q === 4 ? 1 : 0, mdx, into * fe);
    }
  }
  /* the moon's bars, laid over the night rather than under it */
  function drawMoon(ctx, scroll, d) {
    if (d > 0.40 && d < 0.70) {
      var mk = (d - 0.40) / 0.30;
      sunBlit(ctx, scroll, 5, Math.round(330 - mk * 660), 0.8 * Math.sin(mk * Math.PI));
    }
  }

  /* FRANK'S FACE, drawn live so it can turn: the sockets, the nose
     and the teeth slide a pixel or two toward whoever is flying past. */
  var jaw = 0;                         /* presentation only: it drops when you die (stepScreen) */
  function drawFace(ctx, scroll, run, night) {
    var x0 = SKULL_U - wrap(scroll * PAR_WALL + WALL_OFF, WALL_W);
    for (var x = x0; x < VW + 20; x += WALL_W) {
      if (x < -20) continue;
      var sx = Math.round(x), sy = CEIL + SKULL_Y, fx = 1, fy = 0;
      if (run && run.px !== undefined) {
        fx = clamp(Math.round((run.px - sx) / 60), -2, 2);
        fy = clamp(Math.round((run.py - (sy + 14)) / 70), -1, 1);
      }
      faceAt(ctx, sx, sy, fx, fy, jaw, night);
    }
  }
  function faceAt(ctx, sx, sy, fx, fy, jawK, night) {
    {
      var ex = sx + fx, ey = sy + 13 + fy, j = Math.round((jawK || 0) * 3);
      rect(ctx, ex - 10, ey, 7, 7, P.boneDark); rect(ctx, ex - 9, ey + 1, 5, 5, P.void);
      rect(ctx, ex + 3, ey, 7, 7, P.boneDark); rect(ctx, ex + 4, ey + 1, 5, 5, P.void);
      rect(ctx, ex - 1, ey + 9, 3, 1, P.void); rect(ctx, ex - 2, ey + 10, 5, 2, P.void);
      rect(ctx, ex - 7, ey + 16, 15, 1, P.boneDark);
      for (var i = 0; i < 7; i++) rect(ctx, ex - 6 + i * 2, ey + 17, 1, 2 + j, P.boneDark);
      if (j > 0) rect(ctx, ex - 6, ey + 17, 13, j, P.void);
      if (night > 0.3) {                                 /* somebody is home after dark */
        var a = ctx.globalAlpha; ctx.globalAlpha = a * night;
        rect(ctx, ex - 7 + fx, ey + 3 + fy, 2, 2, '#ffd27a'); rect(ctx, ex + 6 + fx, ey + 3 + fy, 2, 2, '#ffd27a');
        ctx.globalAlpha = a;
      }
    }
  }

  function drawRoom(ctx, scroll, run) {
    var d = dayOf(run), lk = dayLook(d);
    if (run && run.hot) lk.k *= 0.5;
    tileX(ctx, T.wall.canvas, scroll * PAR_WALL + WALL_OFF, CEIL);
    drawSun(ctx, scroll, d);
    drawFace(ctx, scroll, run, lk.night);
    tileX(ctx, T.things.canvas, scroll * PAR_THING, CEIL);
    if (lk.k > 0) {
      var a = ctx.globalAlpha;
      ctx.globalAlpha = a * lk.k; ctx.fillStyle = lk.col; ctx.fillRect(0, CEIL, VW, LANE_H);
      ctx.globalAlpha = a; drawMoon(ctx, scroll, d);
      if (lk.night > 0.02) {
        ctx.globalAlpha = a * lk.night;
        var x0 = LAMP_U - 98 - wrap(scroll * PAR_THING, THING_W);
        for (var x = x0; x < VW; x += THING_W) if (x > -260) ctx.drawImage(T.lampLit.canvas, Math.round(x), CEIL);
      }
      ctx.globalAlpha = a;
    }
  }
  function drawBackdrop(ctx, scroll, obstacles, run) { drawRoom(ctx, scroll, run); }
  function drawCeiling(ctx, scroll) { tileX(ctx, T.lid.canvas, scroll, 0); }
  function drawFloor(ctx, scroll) { tileX(ctx, T.ground.canvas, scroll, FLOOR); }

  /* the bay standing still, for the porch's row and the menus: the room,
     a tower and a strip, a globe and an hourglass at rest */
  var MENU_STANDS = [[150, 120], [430, 96]];
  function drawMenuBackdrop(ctx, scroll) {
    drawRoom(ctx, scroll, null);
    for (var i = 0; i < MENU_STANDS.length; i++) {
      var sx = Math.round(wrap(MENU_STANDS[i][0] - scroll, 560) - 60);
      if (sx < -50 || sx > VW + 10) continue;
      drawPillar(ctx, { x: sx, gapY: MENU_STANDS[i][1], gapH: 92, v: i });
    }
    var gx = Math.round(wrap(290 - scroll, 560) - 60), hx = Math.round(wrap(40 - scroll, 560) - 60);
    ctx.drawImage(T.globe[0].canvas, gx - 1, FLOOR - GL_H - 1);
    ctx.drawImage(T.hourglassFull.canvas, hx - 1, FLOOR - HG_H - 1);
    drawCeiling(ctx, scroll);
    drawFloor(ctx, scroll);
  }

  /* ------------------------------------------------------- the pillars */
  function drawPillar(ctx, ob) {
    var x = Math.round(ob.x), top = ob.gapY, bot = ob.gapY + ob.gapH;
    if (x > VW + 8 || x + 42 < -4) return;
    var th, drawn, slice, tile;
    /* the hanging strip: whole at its cap, cut at the lid */
    var h = top - 9 - CEIL;
    Tint.rect(ctx, x - 5, CEIL, 5, Math.max(0, top - CEIL), P.wallDeep, 5); Tint.rect(ctx, x - 8, CEIL, 3, Math.max(0, top - CEIL - 2), P.wallDeep, 2);
    if (h > 0) {
      tile = T.strip.canvas; th = tile.height; drawn = 0;
      while (drawn < h) {
        slice = Math.min(th, h - drawn);
        ctx.drawImage(tile, 0, th - slice, 34, slice, x, top - 9 - drawn - slice, 34, slice);
        drawn += slice;
      }
    }
    ctx.drawImage(T.stripCap.canvas, x - 4, top - 9);
    /* the tower: whole at its cap, cut at the top board */
    h = FLOOR - bot - 9;
    Tint.rect(ctx, x - 5, bot + 2, 5, Math.max(0, FLOOR - bot - 2), P.wallDeep, 5); Tint.rect(ctx, x - 8, bot + 4, 3, Math.max(0, FLOOR - bot - 4), P.wallDeep, 2);
    if (h > 0) {
      tile = T.tower[(ob.v | 0) & 1].canvas; th = tile.height; drawn = 0;
      while (drawn < h) {
        slice = Math.min(th, h - drawn);
        ctx.drawImage(tile, 0, 0, 34, slice, x, bot + 9 + drawn, 34, slice);
        drawn += slice;
      }
    }
    ctx.drawImage(T.towerCap.canvas, x - 4, bot);
  }

  /* ----------------------------------------------------- the ornaments */
  function flipK(ob) { return (ob.hs === 1 || ob.hs === 4) ? clamp(ob.ht / FLIP_T, 0, 1) : -1; }

  function drawSand(ctx, x, y, s, clock) {
    var row, hw, up = Math.round((1 - s) * 10), dn = Math.round(s * 10);
    ctx.fillStyle = P.sand;
    for (row = 20 - up; row < 20; row++) { hw = bulbHalf(row); ctx.fillRect(x + 12 - hw, y + row, hw * 2, 1); }
    for (row = 36 - dn; row <= 35; row++) {
      hw = Math.min(bulbHalf(row), 1 + (row - (36 - dn)) * 2);
      ctx.fillRect(x + 12 - hw, y + row, hw * 2, 1);
    }
    if (s > 0 && s < 1) {
      for (row = 20; row < 36 - dn; row++) if ((hash(row * 7 + Math.floor(clock * 30)) & 3) !== 0) ctx.fillRect(x + 11 + (row & 1), y + row, 1, 1);
      ctx.fillStyle = P.sandLit; ctx.fillRect(x + 11, y + 35 - dn, 2, 1);
    }
  }
  var drawClock = 0;                   /* the ledger's clock, cached by the backdrop for the same frame's draws */
  function drawHourglass(ctx, ob) {
    var x = Math.round(ob.x), k = flipK(ob);
    if (x > VW + 30 || x < -40) return;
    if (k >= 0) {
      var f = T.flip[Math.round(k * 8)], hop = Math.round(Math.sin(k * Math.PI) * FLIP_HOP);
      Tint.rect(ctx, x + 2, FLOOR - 1, 20, 1, P.void, 5);
      ctx.drawImage(f.canvas, x + 12 - 27, FLOOR - HG_H / 2 - 27 - hop);
      return;
    }
    var y = FLOOR - HG_H, dx = 0;
    /* about to turn: it rattles on its feet and its brass catches the light */
    if (ob.hs === 0 && ob.x <= TELL_X) dx = (Math.floor(ob.age * 22) & 1) ? 1 : -1;
    Tint.rect(ctx, x - 3, FLOOR - 2, HG_W + 6, 2, P.void, 6);
    ctx.drawImage(T.hourglass.canvas, x + dx - 1, y - 1);
    var s = ob.hs === 2 ? clamp(ob.sand, 0, 1) : 1;
    drawSand(ctx, x + dx, y, s, ob.age);
    /* its brass glints from the moment it is in the room, faster when it is about to turn */
    if (ob.hs === 0 && (ob.x <= TELL_X ? (Math.floor(ob.age * 11) & 1) : wrap(ob.age, 0.9) < 0.18)) { rect(ctx, x + 1, y + 3, 5, 1, '#ffffff'); rect(ctx, x + 3, y + 1, 1, 5, '#ffffff'); }
  }
  function drawGlobe(ctx, ob) {
    var x = Math.round(ob.x);
    if (x > VW + 30 || x < -50) return;
    var f = Math.floor(wrap(ob.ga, TAU) / TAU * 16) % 16, y = FLOOR - GL_H, dx = 0;
    if (ob.gs === 0 && ob.x <= TELL_X) dx = (Math.floor(ob.age * 22) & 1) ? 1 : 0;
    Tint.rect(ctx, x - 1, FLOOR - 2, GL_W + 2, 2, P.void, 6);
    ctx.drawImage(T.globe[f].canvas, x + dx - 1, y - 1);
    if (ob.gs !== 1) {
      /* idling, it already turns a little: a short line either side */
      var q = Math.floor(ob.age * 6) & 3;
      rect(ctx, x - 5 - q, y + 12, 3, 1, '#ffffff'); rect(ctx, x + GL_W + 2 + q, y + 20, 3, 1, '#ffffff');
    }
    if (ob.gs === 1) {
      /* the lines a spinning thing draws on the air either side of it */
      var a = ctx.globalAlpha, n = Math.floor(ob.ga * 1.3);
      ctx.globalAlpha = a * 0.75;
      for (var i = 0; i < 4; i++) {
        var hy = y + 6 + i * 7 + (hash(n + i) % 3), w = 5 + hash(n * 3 + i) % 7;
        rect(ctx, x - 3 - w, hy, w, 1, i & 1 ? P.sun : '#ffffff'); rect(ctx, x + GL_W + 5, hy + 3, w, 1, i & 1 ? '#ffffff' : P.sun);
      }
      ctx.globalAlpha = a;
    } else if (ob.gs === 0 && ob.x <= TELL_X && (Math.floor(ob.age * 11) & 1)) {
      rect(ctx, x + 22, y + 6, 5, 1, '#ffffff'); rect(ctx, x + 24, y + 4, 1, 5, '#ffffff');
    }
  }

  /* -------------------------------------------------- the falling things */
  function kindOf(ob) {
    if (ob.gold) return 'shades';
    if (ob.spicy) return 'hot';
    return ob.kind === 1 ? 'pencil' : ob.kind === 2 ? 'chalk' : ob.kind === 3 ? 'tome' : 'book';
  }
  function bookFrame(ob) { var s = Math.sin(ob.spin || 0); return s > 0.4 ? 0 : s > -0.4 ? 1 : 2; }
  var BOOK_BOX = [[-8, -3, 16, 6], [-7, -4, 14, 8], [-5, -5, 10, 10]];
  function tomeFrame(ob) { return Math.floor(wrap(ob.spin || 0, TAU) / TAU * 12) % 12; }
  function chalkFrame(ob) { return Math.floor(wrap(ob.spin || 0, Math.PI) / Math.PI * 4) % 4; }
  function swayOf(ob) { return Math.round(3 * Math.sin((ob.spin || 0) * 0.8)); }

  /* (The light behind a gift is the room's now - `giftGlow` on THE JUNGLE,
     drawn by the engine behind every power-up in rooms 5 to 7 - so the
     page-turner keeps only its flames and the shades their glint.) */
  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), kind = kindOf(ob), age = ob.age || 0, f, i, k;
    /* the last of a hang: it shivers where it is, a pixel either way, and then it goes */
    if (ob.hang > 0 && ob.hang < TREMBLE_T) x += (Math.floor(ob.hang * 40) & 1) ? 1 : -1;
    if (kind === 'book') {
      f = T.book[(ob.tint | 0) % 3][bookFrame(ob)];
      blitBelowCeil(ctx, f.canvas, x - (f.w >> 1), y - (f.h >> 1));
    } else if (kind === 'tome') {
      blitBelowCeil(ctx, T.tome[(ob.tint | 0) % 4][tomeFrame(ob)].canvas, x - 11, y - 11);
    } else if (kind === 'pencil') {
      blitBelowCeil(ctx, T.pencil.canvas, x - 3, y - 11);
    } else if (kind === 'chalk') {
      f = T.chalk[(ob.tint | 0) & 1][chalkFrame(ob)];
      blitBelowCeil(ctx, f.canvas, x - 6, y - 6);
    } else if (kind === 'hot') {
      /* THE PAGE-TURNER: a red book with its pages alight */
      blitBelowCeil(ctx, T.hotBook.canvas, x - 7, y - 8);
      for (i = 0; i < 5; i++) {
        k = wrap(age * 1.3 + i * 0.37, 1);
        var fy = y - 8 - Math.round(k * 9), fx = x - 5 + i * 2 + Math.round(Math.sin(age * 5 + i * 2) * 1.5);
        if (fy >= CEIL) { rect(ctx, fx, fy, 2, 2, k < 0.4 ? FX.hotHi : k < 0.75 ? FX.hotMid : FX.hot); }
      }
    } else {
      /* THE SHADES: gold rims in a gold light, a glint going across */
      var sx = x + swayOf(ob);
      blitBelowCeil(ctx, T.shades.canvas, sx - 10, y - 5);
      k = wrap(age * 0.8, 1);
      if (y - 2 >= CEIL) { dot(ctx, sx - 7 + Math.round(k * 14), y - 2, '#ffffff'); dot(ctx, sx - 8 + Math.round(k * 14), y - 1, '#ffffff'); }
      for (i = 0; i < 2; i++) {
        k = wrap(age * 0.9 + i * 0.5, 1);
        if (y - 8 - Math.round(k * 6) >= CEIL) dot(ctx, sx - 8 + i * 16, y - 8 - Math.round(k * 6), i ? P.goldHi : P.gold);
      }
    }
  }
  function drawDropSpot(ctx, ob) {
    if (ob.broken > 0) return;
    var k = clamp((ob.y - CEIL) / LANE_H, 0, 1), kind = kindOf(ob);
    var w = (kind === 'pencil' ? 7 : 14) - Math.round(4 * k);
    var col = kind === 'hot' ? FX.heatEdge : kind === 'shades' ? P.goldDeep : P.void;
    Tint.rect(ctx, Math.round(ob.x - w / 2), FLOOR + 1, w, 2, col, 4 + Math.round(8 * k));
  }
  function drawDropSplat(ctx, ob) {
    var x = Math.round(ob.x), kind = kindOf(ob), a = ctx.globalAlpha, f;
    ctx.globalAlpha = a * clamp(ob.broken / 0.5, 0, 1);
    if (kind === 'book') {
      /* face down on the board, a page or two sticking out */
      f = T.book[(ob.tint | 0) % 3][0];
      ctx.drawImage(f.canvas, x - (f.w >> 1), FLOOR - f.h + 1);
      rect(ctx, x + 6, FLOOR - 2, 5, 1, '#f4eedc');
    } else if (kind === 'tome') {
      /* flat on the board, spine to the room */
      var tc = TOME_COLS[(ob.tint | 0) % 4];
      rect(ctx, x - 8, FLOOR - 4, 16, 4, P.outline); rect(ctx, x - 7, FLOOR - 3, 14, 3, tc);
      rect(ctx, x - 7, FLOOR - 1, 14, 1, '#f4eedc'); rect(ctx, x - 4, FLOOR - 3, 1, 2, TOME_BAND); rect(ctx, x - 2, FLOOR - 3, 1, 2, TOME_BAND);
    } else if (kind === 'pencil') {
      /* stuck in the board by its point, still quivering */
      var q = ob.broken > SPLAT_TIME - 0.35 ? ((Math.floor(ob.broken * 40) & 1) ? 1 : -1) : 0;
      ctx.drawImage(T.pencil.canvas, 0, 0, 6, 19, x - 3 + q, FLOOR - 18, 6, 19);
    } else if (kind === 'chalk') {
      var col = (ob.tint | 0) & 1 ? '#7a9af0' : P.chalkYellow;
      rect(ctx, x - 5, FLOOR - 3, 4, 3, col); rect(ctx, x + 2, FLOOR - 2, 3, 2, col);
      rect(ctx, x - 8, FLOOR - 1, 17, 1, mix(col, '#ffffff', 0.5));
    } else if (kind === 'hot') {
      ctx.drawImage(T.hotBook.canvas, x - 7, FLOOR - 15);
    } else {
      ctx.drawImage(T.shades.canvas, x - 10, FLOOR - 9);
    }
    ctx.globalAlpha = a;
  }

  /* --------------------------------------------------- the spare life */
  function boonBob(ob) { return Math.sin((ob.age || 0) * 2 + (ob.phase || 0)) > 0.35 ? -1 : 0; }
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    if (!ob.held) Tint.rect(ctx, Math.round(ob.x) - 7, FLOOR + 1, 14, 2, P.void, 6);
    var x = Math.round(ob.x + ob.dx), y = Math.round(FLOOR - 8 + ob.dy) + boonBob(ob);
    var pulse = 0.8 + 0.2 * Math.sin((ob.phase || 0) + (ob.age || 0) * 2.6);
    glow(ctx, x, y, Math.round(20 + pulse * 6), 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')',
         'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    ctx.drawImage(T.potlet.canvas, x - 7, y - 6);
    for (var i = 0; i < 3; i++) {
      var k = wrap((ob.phase || 0) * 0.22 + (ob.age || 0) * 0.3 + i * 0.34, 1);
      dot(ctx, x - 6 + i * 6, y - 9 - Math.round(k * 10), i === 1 ? '#ffffff' : P.lifePale);
    }
  }
  function drawLitter(ctx, ob) {
    var t = T.litter[ob.kind] || T.litter[0];
    ctx.drawImage(t.canvas, Math.round(ob.x) - (t.w >> 1), FLOOR - t.h);
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'spike') { if (ob.orn === 1) drawHourglass(ctx, ob); else if (ob.orn === 2) drawGlobe(ctx, ob); }
    else if (ob.type === 'litter') drawLitter(ctx, ob);
    else if (ob.type === 'boon') drawBoon(ctx, ob);
  }

  /* DUST THAT HANGS IN THE AIR while the world runs slow: gold specks
     that barely drift, off the bay's own clock so a pause holds them. */
  function drawOverlay(ctx, obstacles, run) {
    var L = run && run.ledger, slow = L ? (L.bkSlowK || 0) : 0;
    if (slow <= 0.02) return;
    var clock = L.bkClock || 0, a = ctx.globalAlpha;
    for (var i = 0; i < 26; i++) {
      var h = hash(i * 977 + 13), x = wrap((h % 480) - clock * (3 + (h >>> 9) % 5), VW);
      var y = CEIL + 8 + (h >>> 12) % (LANE_H - 16) + Math.round(Math.sin(clock * 0.9 + i) * 3);
      var tw = 0.5 + 0.5 * Math.sin(clock * 2.2 + i * 1.7);
      ctx.globalAlpha = a * slow * (0.35 + 0.65 * tw);
      rect(ctx, Math.round(x), y, (h >>> 20) % 3 === 0 ? 2 : 1, 1, tw > 0.8 ? '#ffffff' : '#ffe9a8');
    }
    ctx.globalAlpha = a;
  }

  /* The amber comes in at the edges while the sand runs. The DAY is on
     the wall and his things only (drawRoom): the planks, the ornaments,
     whatever falls and the doodad keep their own colours through it, and
     under the heat's own wash the day is held to half. */
  function postBg(ctx, run, state) {
    var L = run && run.ledger;
    if (!L) return;
    var a = ctx.globalAlpha;
    var slow = L.bkSlowK || 0;
    if (slow > 0.02) { ctx.globalAlpha = a * slow; ctx.drawImage(T.vignette.canvas, 0, 0, VW, VH); }
    ctx.globalAlpha = a;
  }

  /* ====================================================== GENERATION */

  function makePillar(x, gapY, gapH, run) {
    /* fourteen rows higher than rolled (never past the engine's own top
       stub): the cubby towers are the bay's best pillar and deserve to be
       more than one cubby tall */
    return { type: 'pillar', x: x, w: 34, gapY: Math.max(CEIL + END_MIN, Math.round(gapY) - GAP_LIFT), gapH: Math.round(gapH),
             v: randInt(0, 1), scored: false };
  }

  /* THE ORNAMENTS' CADENCE. The engine asks in every gap from pace 6
     (spikeChance 1); the bay answers with an hourglass, a globe, or
     nothing that draws or kills. Counted in GAPS, which is what a player
     feels: an hourglass every six or seven at first (about 12 s), then
     globes too and closer together, then pairs - the globe first and the
     hourglass in the very next gap, so the two are on the screen at once -
     and from 22 one every other gap. */
  function gapsFor(score) {
    return score >= LEAP_AT ? 2 : score >= BOTH_AT ? randInt(2, 3) : score >= GLOBE_AT ? randInt(3, 4) : randInt(6, 7);
  }
  function makeSpikes(x, side, count, maxLen, run) {
    var L = run && run.ledger, score = run ? (run.score || 0) : 0, kind = 0;
    if (L) {
      L.bkGaps = (L.bkGaps || 0) + 1;
      if (L.bkNeed === undefined) L.bkNeed = 1;                /* the first one at once: the bay shows its hand */
      if (L.bkPair) { kind = 1; L.bkPair = false; tally.pairs++; }
      else if (score >= GLOBE_AT && !L.bkGlobed && L.bkGaps >= 2) kind = 2;
      else if (L.bkGaps >= L.bkNeed) {
        kind = score >= GLOBE_AT && chance(score >= LEAP_AT ? 0.70 : score >= BOTH_AT ? 0.65 : 0.60) ? 2 : 1;
      }
      if (forced) { kind = forced === 'hourglass' ? 1 : 2; if (forced === 'both') L.bkPair = true; forced = ''; }
      else if (kind === 2 && score >= BOTH_AT && chance(PAIR_P)) L.bkPair = true;
      if (kind) { L.bkGaps = 0; L.bkNeed = gapsFor(score); if (kind === 2) L.bkGlobed = true; }
    }
    if (!kind) return { type: 'spike', x: Math.round(x), side: 'floor', w: 1, orn: 0, spikes: [] };
    var w = kind === 1 ? HG_W : GL_W, sec = score >= SECOND_AT || (kind === 1 && forcedTicks);
    if (kind === 1) forcedTicks = false;
    return { type: 'spike', side: 'floor', x: Math.round(x - w / 2), w: w, orn: kind,
             /* the hourglass's state, all numbers from birth: where it is in its turn, how many measures of
                sand it has left and how long each is, and the shower it calls down (how many, which have gone) */
             hs: 0, ht: 0, sand: 0, left: sec ? TICKS : 1, len: sec ? TICK_T : SAND_T,
             vn: sec ? SHOWER_TICK : score >= LEAP_AT ? SHOWER[2] : score >= BOTH_AT ? SHOWER[1] : SHOWER[0],
             fill: sec ? FILL[3] : score >= LEAP_AT ? FILL[2] : score >= BOTH_AT ? FILL[1] : FILL[0],
             vol: 0, seed: randInt(1, 99999), fresh: 0,
             gs: 0, ga: rand(0, TAU), gv: 0, leap: score >= LEAP_AT };
  }

  function makeDrop(x, spicy, fall, run, want) {
    var gold = want === 'gold' || (!spicy && want !== 'plain' && chance(GOLD_P));
    var roll = rand(0, 1), kind = roll < 0.55 ? 0 : roll < 0.80 ? 1 : 2;
    /* `hang` is the seconds this thing has left to hang in a stopped clock (0: it is falling; -1: it was
       let through one), a number from birth so Pepper's copy and Buster's tape carry it */
    var ob = { type: 'drop', x: x, y: CEIL + 4, vy: fall, w: 16, spicy: !!spicy, gold: gold, broken: 0, hang: 0,
               kind: kind, tint: randInt(0, 2), spin: rand(0, TAU), spinRate: rand(3, 5) * (chance(0.5) ? -1 : 1) };
    return dress(ob);
  }
  function dress(ob) {
    var kind = ob.kind;
    if (ob.gold) { ob.name = GOLD_NAME; ob.burst = [P.goldHi, P.gold]; ob.landCry = ''; }
    else if (ob.spicy) ob.burst = [FX.hotHi, FX.hot];
    else if (kind === 0 || kind === 3) { ob.burst = ['#ffffff', '#f4eedc']; ob.landCry = 'bookshelf.thump'; }
    else if (kind === 1) { ob.burst = [P.pencil, P.tip]; ob.landCry = 'bookshelf.tack'; }
    else { ob.burst = ['#ffffff', ob.tint & 1 ? '#7a9af0' : P.chalkYellow]; ob.landCry = 'bookshelf.chalk'; ob.splat = 1.0; }
    return ob;
  }
  function makeLitter(x, run) { return { type: 'litter', x: Math.round(x), w: 18, kind: randInt(0, 2) }; }
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 12, w: 14, dx: 0, dy: 0, taken: false, name: BOON_NAME,
             phase: rand(0, TAU), burst: [P.lifePale, P.grassLit, '#ffffff'] };
  }

  /* HOW EACH THING FALLS (the dt is the WORLD's: the engine has already
     multiplied it by the pace). A paperback comes down open and slow,
     side-slipping as it flaps; a pencil comes point first and fast; chalk
     tumbles; the two gifts drift. Clone-safe: it writes only its drop. */
  function stepDrop(ob, dt, obstacles, run) {
    var kind = kindOf(ob), half = 5;
    /* HANGING IN A STOPPED CLOCK: no fall, no flutter, no turn. It counts
       its own hang down in real seconds (the dt it is handed is the
       world's, so the globe's hurry is taken back out), and when the hang
       is over it falls from rest - everything stopped on one frame was
       given the same number, so it all goes on one frame too. */
    if (ob.hang > 0) {
      var L = run && run.ledger, p = L && L.pace > 0 ? L.pace : 1;
      ob.hang -= dt / p;
      if (ob.hang > 0) return false;
      ob.hang = 0; ob.vy = 0;
      return false;
    }
    if (kind === 'book') {
      ob.vy = Math.min(ob.vy + 260 * dt, 126);
      ob.spin += 5.2 * dt;
      ob.x += Math.cos(ob.spin * 0.5) * 20 * dt;
    } else if (kind === 'tome') {
      /* as slow as a paperback (the shower's timing is one sum for both), turning over as it comes */
      ob.vy = Math.min(ob.vy + 260 * dt, 126);
      ob.spin += ob.spinRate * 0.8 * dt; half = 7;
    } else if (kind === 'pencil') {
      ob.vy += 500 * dt; half = 10;
    } else if (kind === 'chalk') {
      ob.vy += 230 * dt; ob.spin += ob.spinRate * dt;
    } else {
      ob.vy = Math.min(ob.vy + 170 * dt, 150); ob.spin += 2.6 * dt; half = kind === 'hot' ? 7 : 4;
    }
    ob.y += ob.vy * dt;
    return ob.y >= FLOOR - half;
  }

  /* ========================================================= THE TEMPO */

  var tally = {};
  function resetTally() {
    tally.hourglasses = 0; tally.turns = 0; tally.globes = 0; tally.spins = 0; tally.duds = 0; tally.days = 0;
    tally.pairs = 0; tally.ticks = 0; tally.shed = 0; tally.hung = 0; tally.through = 0; tally.inBand = 0; tally.blushes = 0; tally.bothT = 0; tally.slowT = 0; tally.fastT = 0; tally.playT = 0;
    tally.held = 0; tally.waited = 0; tally.minPace = 1; tally.maxPace = 1; tally.maxStep = 0;
  }
  resetTally();
  var forcedTicks = false;
  var forced = '';                     /* a test hook: the next gap gets this ornament */
  function force(what) {
    forcedTicks = what === 'second';
    forced = what === 'leap' ? 'globe' : what === 'second' ? 'hourglass' : (what || 'globe');
  }

  /* THE HOURGLASS. At 330 it hops and turns over (FLIP_T); the frame it
     comes down is the frame the clock stops (`fresh`, read by stepWorld,
     which is what stamps the things in the air), and it stays stopped for
     one measure of sand. From SECOND HAND it has three short measures: at
     the end of each but the last it turns again, and for the half second
     that takes everything falls. Returns the seconds of stop it has left. */
  function stepHourglass(ob, dt, run, L) {
    if (ob.hs === 0) {
      if (ob.x <= ACT_X) {
        ob.hs = 1; ob.ht = 0; tally.turns++;
        if (!L.cry) L.cry = 'bookshelf.turn';
        if (ob.left > 1 && !L.bkSaidSec) { L.bkSaidSec = true; L.bkSaidHg = true; L.warn = 'second'; }
        else if (!L.bkSaidHg) { L.bkSaidHg = true; L.warn = 'hourglass'; }
      }
      return 0;
    }
    if (ob.hs === 1 || ob.hs === 4) {
      ob.ht += dt;
      if (ob.ht >= (ob.hs === 1 ? FLIP_T : FALL_T)) { ob.hs = 2; ob.sand = 0; ob.fresh = 1; return ob.len; }
      return 0;
    }
    if (ob.hs === 2) {
      ob.sand += dt / ob.len;
      if (ob.sand >= 1) {
        ob.sand = 1;
        if (ob.left > 1) { ob.left--; ob.hs = 4; ob.ht = 0; tally.ticks++; if (!L.cry) L.cry = 'bookshelf.turn'; }
        else { ob.hs = 3; if (!L.cry) L.cry = 'bookshelf.out'; }
        return 0;
      }
      return (1 - ob.sand) * ob.len;
    }
    return 0;
  }

  /* ------------------------------------------------------ THE SHOWER
     One or two things in the air is not a still life, so as an hourglass
     comes in the tray lets go a volley: `vn` paperbacks, pencils and
     chalks, each let go at the moment that puts it at its own height when
     the glass comes down. It is LAID OUT, not rolled:
       - a band BAND_HALF either side of the straight line from the gap
         behind to the gap ahead is the way through, and nothing is hung
         in it or within BAND_PAD of it;
       - nothing in the LID_CLEAR rows under the tray, nothing over the
         hourglass itself, nothing on a plank;
       - the field runs on past where the doodad will be when the sand is
         out, so the last few are still AHEAD of him when they drop; out
         there the planks do not exist yet, so it is one thing a span, in
         the middle of the span, where any height leaves room either side.
     Every slot is worked out fresh each frame from the hourglass's own
     `seed`, and `vol` is the bits of the ones already let go: numbers. */
  function fallTime(kind, d) {
    if (d <= 0) return 0;
    if (kind === 3) kind = 0;
    if (kind === 1) return (-10 + Math.sqrt(100 + 1000 * d)) / 500;
    if (kind === 2) return (-10 + Math.sqrt(100 + 460 * d)) / 230;
    return d <= 30.3 ? (-10 + Math.sqrt(100 + 520 * d)) / 260 : 0.446 + (d - 30.3) / 126;
  }
  function fallDist(kind, t) {
    if (kind === 3) kind = 0;
    if (kind === 1) return 10 * t + 250 * t * t;
    if (kind === 2) return 10 * t + 115 * t * t;
    return t <= 0.446 ? 10 * t + 130 * t * t : 30.3 + (t - 0.446) * 126;
  }
  function unit(seed, i, k) { return (hash(seed * 31 + i * 7 + k * 131) % 1000) / 1000; }
  function shower(ob, obstacles, run, L) {
    var spd = run.speed * (L.bkPace || 1);
    if (!(ob.vn > 0) || run.speed >= 500 || spd < 40) return;
    var eta = (ob.x - ACT_X) / spd + FLIP_T;
    if (eta > 2.4 || eta < 0.12) return;
    L.bkHush = true;                       /* the tray sheds nothing of its own while the volley is in the air */
    var px = run.px === undefined ? 116 : run.px, i, j, q, last = null, prev = null;
    for (j = 0; j < obstacles.length; j++) {
      q = obstacles[j];
      if (q.type === 'pillar' && (!last || q.x > last.x)) { prev = last; last = q; }
      else if (q.type === 'pillar' && (!prev || q.x > prev.x)) prev = q;
    }
    var span = last && prev ? clamp(last.x - prev.x, 150, 260) : 210;
    var total = ob.len * ob.left + FALL_T * (ob.left - 1);
    var fx0 = px + 84, fx1 = px + spd * total + 110;
    for (var slot = 0; slot < (ob.vn + SHOWER_TAIL) * 2; slot++) {
      /* every place has two berths: one over the line through (even) and one under it (odd) */
      i = slot >> 1;
      if (ob.vol & (1 << slot)) continue;
      if (unit(ob.seed, slot, 7) > ob.fill || (i >= ob.vn && (slot & 1))) { ob.vol |= 1 << slot; continue; }
      /* where this one will hang (screen x on the frame the clock stops), and where that is now: the
         volley proper is spread over the room he can see, and the tail is one to a span past the edge */
      var fx = i < ob.vn ? fx0 + (i + 0.3 + 0.4 * unit(ob.seed, i, 0)) / ob.vn * (VW + 40 - fx0)
                         : VW + 70 + (i - ob.vn) * span;
      if (fx > fx1) { ob.vol |= 1 << slot; continue; }
      var xn = fx + spd * eta, lo = null, hi = null, y0, y1, c, side, mid = false;
      for (j = 0; j < obstacles.length; j++) {
        q = obstacles[j];
        if (q.type !== 'pillar') continue;
        if (q.x + 34 <= xn) { if (!lo || q.x > lo.x) lo = q; }
        else if (!hi || q.x < hi.x) hi = q;
      }
      /* a place that turns out to be on a plank is simply not used. (Beside one is fine: the band at a
         plank IS its gap, so whatever hangs there hangs in front of the strip or the tower.) */
      if ((hi && xn > hi.x - 14) || (lo && xn < lo.x + 34 + 14)) { ob.vol |= 1 << slot; continue; }
      if (!hi) {
        /* past the last plank there is: only the middle of a span that is still to come */
        if (!last) { ob.vol |= 1 << slot; continue; }
        var n = Math.max(1, Math.round((xn - (last.x + 17)) / span + 0.5)), mx = last.x + 17 + (n - 0.5) * span;
        if (i >= ob.vn) xn = mx + (unit(ob.seed, i, 1) - 0.5) * 40;
        else if (Math.abs(xn - mx) > 26) {
          if (eta > 0.5) continue;                               /* the plank may yet appear: wait for it */
          ob.vol |= 1 << slot; continue;
        }
        mid = true;
        y0 = CEIL + LID_CLEAR + 6; y1 = FLOOR - 44;
        side = 0;
      } else {
        var cl = lo ? lo.gapY + lo.gapH / 2 : hi.gapY + hi.gapH / 2, ch = hi.gapY + hi.gapH / 2;
        var f = lo ? clamp((xn - (lo.x + 34)) / Math.max(1, hi.x - (lo.x + 34)), 0, 1) : 1;
        c = cl + (ch - cl) * f;
        side = (slot & 1) ? 1 : -1;
        {
          if (side < 0) { y0 = CEIL + LID_CLEAR; y1 = c - BAND_HALF - BAND_PAD - 6; }
          else { y0 = c + BAND_HALF + BAND_PAD + 6; y1 = FLOOR - (Math.abs(fx - (ACT_X + 12)) < 34 ? HG_H + 24 : 18); }
        }
        if (y1 - y0 < 6) { ob.vol |= 1 << slot; continue; }
      }
      var y = y0 + (y1 - y0) * unit(ob.seed, slot, 3), d = y - (CEIL + 4);
      /* one thing to a place: not on top of another of the volley (`hy` is the height each was let go for) */
      var crowded = false;
      for (j = 0; j < obstacles.length && !crowded; j++) {
        q = obstacles[j];
        if (q.type === 'drop' && q.vol && !(q.broken > 0) && Math.abs(q.x - xn) < (mid ? 60 : 16) && (mid || Math.abs(q.hy - y) < 26)) crowded = true;
      }
      for (j = 0; j < run.born.length && !crowded; j++) {
        q = run.born[j];
        if (q.type === 'drop' && q.vol && Math.abs(q.x - xn) < (mid ? 60 : 16) && (mid || Math.abs(q.hy - y) < 26)) crowded = true;
      }
      if (crowded) { ob.vol |= 1 << slot; continue; }
      /* mostly paperbacks - they are what a still life of this shelf is made of - and a paperback is
         slow, so one that can no longer flutter down that far in the time there is goes as a pencil */
      var u = unit(ob.seed, slot, 4), kind = u < 0.55 ? 3 : u < 0.75 ? 0 : u < 0.90 ? 1 : 2;
      if ((kind === 0 || kind === 3) && fallTime(0, d) > eta + 0.06) kind = 1;
      var t = fallTime(kind, d);
      if (t < eta) continue;                                     /* not yet */
      ob.vol |= 1 << slot;
      if (t > eta + 0.06) {
        /* first seen too late to get that deep: it hangs as far down as it can reach, if that is still
           clear above the band, and otherwise it is not let go at all */
        d = fallDist(kind, eta); y = CEIL + 4 + d;
        if (side > 0 || y < CEIL + LID_CLEAR || (!mid && y > c - BAND_HALF - BAND_PAD - 6)) continue;
      }
      var drop = makeDrop(xn, false, 10, run, 'plain');
      drop.kind = kind; drop.vol = 1; drop.hy = y; dress(drop);
      if (kind === 3) drop.tint = Math.floor(unit(ob.seed, slot, 6) * 4);
      run.born.push(drop); tally.shed++;
    }
  }

  /* IN THE WAY: inside the band about the straight line from the gap
     behind to the gap ahead (the shower's own band, less its padding), or
     in the rows of a gap within KEEP_AHEAD of a plank's face / KEEP_AFTER
     of its back. Past the last plank there is no line yet, and nothing
     is in the way of it. */
  var wayLo = false;                   /* whether the last answer had a plank behind to draw the line from (the tally's) */
  function inTheWay(ob, obstacles, pad) {
    var lo = null, hi = null, j, q;
    wayLo = false;
    for (j = 0; j < obstacles.length; j++) {
      q = obstacles[j];
      if (q.type !== 'pillar') continue;
      if (ob.x > q.x - KEEP_AHEAD - 14 && ob.x < q.x + 34 + KEEP_AFTER && ob.y > q.gapY - 12 && ob.y < q.gapY + q.gapH + 12) return true;
      if (q.x + 34 <= ob.x) { if (!lo || q.x > lo.x) lo = q; }
      else if (!hi || q.x < hi.x) hi = q;
    }
    if (!hi) return false;
    wayLo = !!lo;
    var ch = hi.gapY + hi.gapH / 2, cl = lo ? lo.gapY + lo.gapH / 2 : ch;
    var f = lo ? clamp((ob.x - (lo.x + 34)) / Math.max(1, hi.x - (lo.x + 34)), 0, 1) : 1;
    return Math.abs(ob.y - (cl + (ch - cl) * f)) < BAND_HALF + (pad === undefined ? 8 : pad);
  }
  function stepGlobe(ob, dt, run, L, committed) {
    if (ob.gs === 0) {
      if (ob.x <= ACT_X) {
        if (ob.x + GL_W < (run.px || 116) + 20) { ob.gs = 2; tally.duds++; }       /* too late to be fair: it stays a globe */
        else if (committed || run.grace) { tally.waited += dt; ob.ga += 1.6 * dt; }
        else {
          ob.gs = 1; tally.spins++;
          if (L.bkDayGo) L.bkDayQ = true; else L.bkDayGo = true;
          L.bkDayN = (L.bkDayN || 0) + 1;
          if (!L.cry) L.cry = 'bookshelf.spin';
          if (ob.leap && !L.bkSaidLeap) { L.bkSaidLeap = true; L.bkSaidGl = true; L.warn = 'leap'; }
          else if (!L.bkSaidGl) { L.bkSaidGl = true; L.warn = 'globe'; }
        }
      }
      else ob.ga += 1.6 * dt;
      return 1;
    }
    if (ob.gs !== 1) { ob.ga += 1.6 * dt; return 1; }
    ob.gv = Math.min(15, ob.gv + 40 * dt);
    ob.ga += ob.gv * dt;
    if (ob.x + GL_W < 0) return 1;
    return run.hot ? (ob.leap ? FAST_HOT_LEAP : FAST_HOT) : (ob.leap ? FAST_LEAP : FAST);
  }

  /* THE ROOM'S OWN STEP, on real seconds: every ornament's state, then
     the pace they add up to, eased; the day; the ticking. */
  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, i, ob;
    if (!L) return;
    if (!L.bkInit) {
      L.bkInit = true; L.bkPace = 1; L.bkDay = 0; L.bkDayGo = false; L.bkDayQ = false; L.bkDayFull = true;
      L.bkClock = 0; L.bkTick = 0; L.bkTock = false; L.bkSlowK = 0;
      resetTally();
    }
    L.bkClock += dt; tally.playT += dt;
    var px = run.px === undefined ? 116 : run.px, committed = false;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type === 'pillar' && ob.x > px - COMMIT_BACK - 34 && ob.x < px + COMMIT_AHEAD) { committed = true; break; }
    }
    var stop = 0, fresh = 0, fast = 1, f;
    L.bkHush = false;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'spike' || !ob.orn || ob.gone) continue;
      if (ob.orn === 1) {
        if (ob.hs === 0 && ob.x > ACT_X) shower(ob, obstacles, run, L);
        f = stepHourglass(ob, dt, run, L);
        if (ob.fresh) { ob.fresh = 0; fresh = f; }
        if (f > stop) stop = f;
      }
      else { f = stepGlobe(ob, dt, run, L, committed); if (f > fast) fast = f; }
    }
    /* THE CLOCK STOPS, on one frame, for everything that is in the air:
       each falling thing is handed the seconds of sand there are, and
       hangs for exactly that. The one exception is a thing that is IN THE
       WAY (see inTheWay) - in the line through, or in the mouth of a
       plank's gap: it is let through (-1), falls on, and stops the moment
       it is clear. That holds at every stop, SECOND HAND's re-stops too,
       so nothing is ever hung in the way through. Anything the tray had
       already let go of stops as it appears. */
    L.bkStop = stop;
    if (stop > 0) {
      for (i = 0; i < obstacles.length; i++) {
        ob = obstacles[i];
        if (ob.type !== 'drop' || ob.broken > 0 || ob.held || ob.gone) continue;
        if (ob.hang > 0) {
          /* a plank that had not been built when this was hung may put it in the way after all: that
             only ever happens out past the last plank, at or beyond the right edge, and it is let go */
          if (ob.x > 300) { if (inTheWay(ob, obstacles)) { ob.hang = -1; ob.vy = 0; tally.through++; } }
          /* (the count the headless check reads: a thing hanging truly inside the band, which must never be) */
          else if (ob.x > px - 20 && inTheWay(ob, obstacles, 0) && wayLo) tally.inBand++;
          continue;
        }
        /* what stops: on the frame the glass comes down, everything; after it, a newcomer off the tray,
           and whatever was let through, the moment it is clear */
        if (!fresh && ob.hang === 0 && ob.y > CEIL + 12) continue;
        if (inTheWay(ob, obstacles)) { if (ob.hang === 0) tally.through++; ob.hang = -1; continue; }
        ob.hang = stop; tally.hung++;
      }
    } else {
      for (i = 0; i < obstacles.length; i++) if (obstacles[i].type === 'drop' && obstacles[i].hang < 0) obstacles[i].hang = 0;
    }
    L.holdDrops = stop > 0 || L.bkHush;
    if (stop > 0 && fast > 1) {
      tally.bothT += dt;
      if (!L.bkSaidBoth) { L.bkSaidBoth = true; L.warn = 'both'; }
    }
    /* Rocky's wave runs the room at 600 on its own: the ornaments stand down */
    var target = run.speed >= 500 ? 1 : fast * (stop > 0 ? STOP_PACE : 1), was = L.bkPace;
    L.bkPace = approach(L.bkPace, target, EASE_RATE * dt);
    L.pace = L.bkPace;
    /* the amber and the hanging dust are the look of the stop: in at once, out as the things fall */
    L.bkSlowK = approach(L.bkSlowK || 0, stop > 0 ? 1 : 0, dt * (stop > 0 ? 9 : 2.5));
    if (stop > 0) tally.slowT += dt; else if (L.bkPace > 1.03) tally.fastT += dt;
    tally.minPace = Math.min(tally.minPace, L.bkPace); tally.maxPace = Math.max(tally.maxPace, L.bkPace);
    tally.maxStep = Math.max(tally.maxStep, Math.abs(L.bkPace - was));

    /* THE DAY: one for every globe that spins */
    if (L.bkDayGo) {
      var before = L.bkDay;
      if (!(before > 0)) {
        var n = L.bkDayN || 1;
        L.bkDayFull = n <= DAY_FULL_FIRST || (n - DAY_FULL_FIRST) % DAY_FULL_EVERY === 0;
      }
      /* a blush is half a day long */
      /* (a stopped clock stops the sun too: the bars lie where they were until the sand is out) */
      L.bkDay += stop > 0 ? 0 : dt / (L.bkDayFull ? DAY_T : DAY_T * 0.5);
      if (L.bkDayFull && before < 0.38 && L.bkDay >= 0.38 && !L.cry) L.cry = 'bookshelf.lamp';
      if (L.bkDayFull && before < 0.74 && L.bkDay >= 0.74 && !L.cry) L.cry = 'bookshelf.day';
      if (L.bkDay >= 1) {
        L.bkDay = 0; if (L.bkDayFull) tally.days++; else tally.blushes++;
        if (L.bkDayQ) L.bkDayQ = false; else L.bkDayGo = false;
      }
    }

    /* the clock you can hear: a slow tick and tock, a fifth down, while
       the sand runs; a quick light one while a globe does */
    if (stop > 0 || L.bkPace > 1.1) {
      L.bkTick -= dt;
      if (L.bkTick <= 0 && !L.cry) {
        if (stop > 0) { L.cry = L.bkTock ? 'bookshelf.tock' : 'bookshelf.tick'; L.bkTock = !L.bkTock; L.bkTick = 0.62; }
        else { L.cry = 'bookshelf.tik'; L.bkTick = 0.19; }
      }
    } else L.bkTick = 0;
  }

  /* around a run: Frank's jaw drops when you die, and shuts again */
  function stepScreen(dt, state, run) {
    jaw = approach(jaw, state === 'dying' || state === 'dead' ? 1 : 0, dt * 6);
  }

  /* ======================================================== THE BOXES */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var topH = ob.gapY - 9 - CEIL, botY = ob.gapY + ob.gapH;
      if (topH > 0) out.push([ob.x, CEIL, 34, topH]);
      out.push([ob.x - 4, ob.gapY - 9, 42, 9]);
      out.push([ob.x - 4, botY, 42, 9]);
      if (FLOOR - (botY + 9) > 0) out.push([ob.x, botY + 9, 34, FLOOR - (botY + 9)]);
    } else if (ob.type === 'spike') {
      var x = Math.round(ob.x);
      if (ob.orn === 1) {
        var k = flipK(ob);
        if (k >= 0) {
          /* mid-turn: the turned frame's own bounds */
          var a = Math.PI * Math.round(k * 8) / 8, ca = Math.abs(Math.cos(a)), sa = Math.abs(Math.sin(a));
          var hw = ca * 12 + sa * 21, hh = ca * 21 + sa * 12, cy = FLOOR - HG_H / 2 - Math.round(Math.sin(k * Math.PI) * FLIP_HOP);
          out.push([x + 12 - hw, cy - hh, hw * 2, Math.min(hh * 2, FLOOR - (cy - hh))]);
        } else out.push([x, FLOOR - HG_H, HG_W, HG_H]);
      } else if (ob.orn === 2) {
        var y = FLOOR - GL_H;
        out.push([x + 8, y + 3, 20, 29]);          /* the ball, as a cross of two boxes */
        out.push([x + 4, y + 8, 28, 19]);
        out.push([x + 10, y + 32, 10, 8]);         /* the hook */
        out.push([x + 5, y + 40, 26, 10]);         /* the foot */
      }
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      var kind = kindOf(ob), dx = Math.round(ob.x), dy = Math.round(ob.y), b;
      if (kind === 'book') { b = BOOK_BOX[bookFrame(ob)]; out.push([dx + b[0], dy + b[1], b[2], b[3]]); }
      else if (kind === 'tome') out.push([dx - 5, dy - 5, 10, 10]);      /* the middle of it, whichever way up it hangs */
      else if (kind === 'pencil') out.push([dx - 2, dy - 10, 4, 20]);
      else if (kind === 'chalk') out.push([dx - 4, dy - 4, 8, 8]);
      else if (kind === 'hot') out.push([dx - 6, dy - 7, 12, 14]);
      else out.push([dx + swayOf(ob) - 9, dy - 4, 18, 8]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 6, FLOOR - 15 + ob.dy + boonBob(ob), 12, 15]);
    }
    return out;
  }

  /* ========================================================= THE COVER

     The card is a window on the bay itself: the real wall and his real
     things, box-filtered down to the card's lane and going by at the
     play parallaxes; a tower and a strip for every column; and in the
     open spans the two ornaments by turns - a globe SPINNING with its
     lines on the air, an hourglass with its sand running. The day goes
     round on the card as it does in the bay: half of every seven seconds
     is one afternoon to the next, off S.t. Nothing here rolls a die. */
  T.cover = {};
  function shrink(src, dw, dh) {
    var sw = src.w, sh = src.h, d = src.ctx.getImageData(0, 0, sw, sh).data, kx = sw / dw, ky = sh / dh;
    return pixelSheet(dw, dh, function (x, y) {
      var x0 = x * kx, x1 = x0 + kx, y0 = y * ky, y1 = y0 + ky, r = 0, g = 0, b = 0, a = 0, area = 0;
      for (var yy = Math.floor(y0); yy < Math.ceil(y1) && yy < sh; yy++) {
        var wy = Math.min(y1, yy + 1) - Math.max(y0, yy);
        for (var xx = Math.floor(x0); xx < Math.ceil(x1) && xx < sw; xx++) {
          var w = (Math.min(x1, xx + 1) - Math.max(x0, xx)) * wy, i = (yy * sw + xx) * 4, al = d[i + 3] / 255 * w;
          r += d[i] * al; g += d[i + 1] * al; b += d[i + 2] * al; a += al; area += w;
        }
      }
      return a >= area * 0.5 ? [Math.round(r / a), Math.round(g / a), Math.round(b / a)] : null;
    });
  }
  function coverSet(lane) {
    if (T.cover[lane]) return T.cover[lane];
    var k = lane / LANE_H, set = {}, f;
    function sm(t) { return shrink(t, Math.max(1, Math.round(t.w * k)), Math.max(1, Math.round(t.h * k))); }
    set.wall = sm(T.wall); set.things = sm(T.things); set.sun = sm(T.sun[0]); set.moon = sm(T.sun[5]); set.lamp = sm(T.lampLit);
    set.globe = []; for (f = 0; f < 16; f += 2) set.globe.push(sm(T.globe[f]));
    set.hg = sm(T.hourglass);
    T.cover[lane] = set;
    return set;
  }
  function coverDay(S) { return clamp((wrap(S.t, 7) - 0.9) / 3.6, 0, 1) % 1; }   /* 0 s day, 1.3 s gold, 2.7 s night */
  function tileCard(ctx, S, tile, off, y) {
    var w = tile.w, x = S.x - wrap(off, w);
    for (; x < S.x + S.w; x += w) {
      var sx = Math.max(0, S.x - x), dw = Math.min(w, S.x + S.w - x) - sx;
      if (dw > 0) ctx.drawImage(tile.canvas, sx, 0, dw, tile.h, Math.round(x + sx), y, dw, tile.h);
    }
  }
  var COVER = {
    ink: P.outline,
    back: function (ctx, S) {
      var set = coverSet(S.lane), k = S.lane / LANE_H, d = coverDay(S), lk = dayLook(d), a = ctx.globalAlpha;
      rect(ctx, S.x, S.y, S.w, S.h, P.wall);
      tileCard(ctx, S, set.wall, S.s * PAR_WALL, S.top);
      /* the sun's bars where the afternoon leaves them, gone by dusk */
      ctx.save(); ctx.beginPath(); ctx.rect(S.x, S.top, S.w, S.lane); ctx.clip();
      var sunA = d > 0 ? Math.max(1 - ease(d / 0.3), ease((d - 0.78) / 0.2)) : 1;
      var sx = S.x + Math.round(SUN_U * k - wrap(S.s * PAR_WALL, set.wall.w));
      ctx.globalAlpha = a * sunA;
      ctx.drawImage(set.sun.canvas, sx, S.top); ctx.drawImage(set.sun.canvas, sx + set.wall.w, S.top);
      ctx.globalAlpha = a;
      ctx.restore();
      tileCard(ctx, S, set.things, S.s * PAR_THING, S.top);
      if (lk.k > 0) {
        ctx.globalAlpha = a * lk.k; rect(ctx, S.x, S.top, S.w, S.lane, lk.col);
        ctx.save(); ctx.beginPath(); ctx.rect(S.x, S.top, S.w, S.lane); ctx.clip();
        ctx.globalAlpha = a * lk.night;
        var lx = S.x + Math.round((LAMP_U - 98) * k - wrap(S.s * PAR_THING, set.things.w));
        ctx.drawImage(set.lamp.canvas, lx, S.top); ctx.drawImage(set.lamp.canvas, lx + set.things.w, S.top);
        ctx.globalAlpha = a * lk.night * 0.8;
        ctx.drawImage(set.moon.canvas, S.x + Math.round(S.w * (0.9 - (d - 0.40) * 3)), S.top);
        ctx.restore();
        ctx.globalAlpha = a;
      }
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var ch = Math.max(2, Math.round(9 * S.k)), ov = Math.max(1, Math.round(4 * S.k)), ry, i;
      Tint.rect(ctx, x - ov, y, ov, h, P.wallDeep, 5);
      if (end === 'top') {
        rect(ctx, x, y, w, h, P.outline); rect(ctx, x + 1, y, w - 2, h, P.pegHi); rect(ctx, x + 1, y, 1, h, P.pegShade);
        for (ry = y + h - ch - 3; ry > y; ry -= 4) for (i = x + 2; i < x + w - 2; i += 3) dot(ctx, i, ry - ((i - x) & 1), P.slot);
        rect(ctx, x - ov, y + h - ch, w + ov * 2, ch, P.outline);
        rect(ctx, x - ov + 1, y + h - ch + 1, w + ov * 2 - 2, Math.max(1, ch - 2), P.peg);
        rect(ctx, x - ov + 1, y + h - ch + 1, w + ov * 2 - 2, 1, P.pegHi);
        rect(ctx, x - ov + 1, y + h - 2 - (ch > 3 ? 1 : 0), w + ov * 2 - 2, ch > 3 ? 2 : 1, P.orangeNote);   /* the bright cap */
        return;
      }
      rect(ctx, x, y, w, h, P.outline); rect(ctx, x + 1, y, w - 2, h, P.wood);
      /* the cubbies: a dark recess and three spines in each */
      var pitch = Math.max(7, Math.round(32 * S.k));
      for (ry = y + ch + 1, i = 0; ry < y + h; ry += pitch, i++) {
        var rh = Math.min(pitch - 2, y + h - ry);
        if (rh <= 0) break;
        rect(ctx, x + 2, ry, w - 4, rh, P.recess);
        for (var b = 0; b * 2 + 3 < w - 3; b++) {
          var bt = Math.min(rh, 1 + (hash(p.i * 7 + i * 13 + b) % 3));
          rect(ctx, x + 2 + b * 2, ry + bt, 2, rh - bt, BOOK_COLS[hash(p.i * 31 + i * 5 + b * 3) % BOOK_COLS.length]);
        }
      }
      rect(ctx, x - ov, y, w + ov * 2, ch, P.outline);
      rect(ctx, x - ov + 1, y + 1, w + ov * 2 - 2, Math.max(1, ch - 2), P.wood);
      rect(ctx, x - ov + 1, y + 1, w + ov * 2 - 2, 1, P.woodLit);
    },
    ceiling: function (ctx, S) {
      var h = S.top - S.y, half = Math.max(1, Math.floor(h / 2));
      rect(ctx, S.x, S.y, S.w, h, P.peg);
      for (var x = S.x - (Math.round(S.s) % 5); x < S.x + S.w; x += 5) {
        var col = BOOK_COLS[hash(Math.floor((x - S.x + Math.round(S.s)) / 5)) % BOOK_COLS.length];
        if (x >= S.x && x + 4 <= S.x + S.w && hash(Math.floor((x - S.x + Math.round(S.s)) / 5) + 9) % 4) rect(ctx, x, S.y + 1, 4, half - 1, col);
      }
      rect(ctx, S.x, S.y + half, S.w, 1, P.pegLine); rect(ctx, S.x, S.top - 1, S.w, 1, P.outline);
    },
    floor: function (ctx, S) {
      var f = S.floor, b = S.y + S.h, th = Math.max(2, Math.round(7 * S.k));
      rect(ctx, S.x, f, S.w, b - f, P.recess);
      for (var x = S.x - (Math.round(S.s) % 3); x < S.x + S.w; x += 3) {
        var n = Math.floor((x - S.x + Math.round(S.s)) / 3);
        if (x >= S.x && x + 3 <= S.x + S.w && n % 12 !== 0) rect(ctx, x, f + th + 1 + hash(n) % 3, 3, b - f, BOOK_COLS[hash(n * 5) % BOOK_COLS.length]);
        else if (x >= S.x && x + 3 <= S.x + S.w) rect(ctx, x, f + th, 2, b - f - th, P.wood);
      }
      rect(ctx, S.x, f, S.w, th, P.wood); rect(ctx, S.x, f, S.w, 1, P.woodLit); rect(ctx, S.x, f + th - 1, S.w, 1, P.woodDeep);
    },
    props: function (ctx, S) {
      var set = coverSet(S.lane), a = ctx.globalAlpha;
      for (var n = 0; n < S.spans.length; n++) {
        var sp = S.spans[n];
        if (sp.i & 1) continue;
        var mid = Math.round((sp.x0 + sp.x1) / 2);
        if (((sp.i % 4) + 4) % 4 === 0) {
          var g = set.globe[Math.floor(S.t * 14) & 7], gx = mid - (g.w >> 1), gy = S.floor - g.h;
          if (gy < sp.line.bottom + 1 || gx < S.x || gx + g.w > S.x + S.w) continue;
          ctx.drawImage(g.canvas, gx, gy);
          ctx.globalAlpha = a * 0.8;
          for (var i = 0; i < 3; i++) {
            var w = 2 + hash(Math.floor(S.t * 12) + i) % 3, ly = gy + 2 + i * Math.max(2, Math.round(g.w / 4));
            if (gx - 1 - w >= S.x) rect(ctx, gx - 1 - w, ly, w, 1, '#ffffff');
            if (gx + g.w + 1 + w <= S.x + S.w) rect(ctx, gx + g.w + 1, ly + 1, w, 1, P.sun);
          }
          ctx.globalAlpha = a;
        } else {
          var hgt = set.hg, hx = mid - (hgt.w >> 1), hy = S.floor - hgt.h;
          if (hy < sp.line.bottom + 1 || hx < S.x || hx + hgt.w > S.x + S.w) continue;
          ctx.drawImage(hgt.canvas, hx, hy);
          var fall = wrap(S.t / 3, 1), hh = hgt.h, cx = hx + (hgt.w >> 1), up = Math.round((1 - fall) * hh * 0.22), dn = Math.round(fall * hh * 0.22);
          rect(ctx, cx - 1, hy + Math.round(hh * 0.47) - up, 2, up, P.sand);
          rect(ctx, cx - 1, hy + Math.round(hh * 0.84) - dn, 2, dn, P.sand);
          if (S.big) rect(ctx, cx, hy + Math.round(hh * 0.47), 1, Math.round(hh * 0.37) - dn, P.sand);
        }
      }
    },
    /* a paperback coming down open, flapping */
    drop: function (ctx, d, S) {
      var open = Math.floor(S.t * 5) & 1, w = S.k < 0.2 ? 3 : open ? 7 : 5, h = S.k < 0.2 ? 2 : open ? 3 : 5;
      Tint.rect(ctx, d.x - 2, S.floor - 1, 5, 1, P.void, 4 + Math.round(6 * d.f));
      rect(ctx, d.x - (w >> 1) - 1, d.y - (h >> 1) - 1, w + 2, h + 2, P.outline);
      rect(ctx, d.x - (w >> 1), d.y - (h >> 1), w, h, COVERS[0]);
      rect(ctx, d.x - (w >> 1) + 1, d.y - (h >> 1) + 1, w - 2, Math.max(1, h - 1), '#f4eedc');
    },
    /* the day's colour over the columns too, a third as deep */
    over: function (ctx, S) {
      var lk = dayLook(coverDay(S));
      if (lk.k > 0) Tint.rect(ctx, S.x, S.y, S.w, S.h, lk.col, lk.k * 0.12 * 16);
    }
  };

  /* ========================================================== SOUNDS */
  if (typeof Audio3 !== 'undefined' && Audio3.define) {
    /* glass and brass, then the hiss of the sand starting */
    Audio3.define('bookshelf.turn', function () {
      Audio3.noise({ freq: 5200, dur: 0.05, vol: 0.16, q: 3 });
      Audio3.tone({ from: 1568, dur: 0.10, type: 'triangle', vol: 0.13 });
      Audio3.tone({ from: 1046, dur: 0.16, type: 'triangle', vol: 0.11, delay: 0.08 });
      Audio3.noise({ freq: 3800, dur: 0.55, vol: 0.05, q: 0.8, delay: 0.18, attack: 0.12 });
    });
    /* a whirr that climbs a fifth */
    Audio3.define('bookshelf.spin', function () {
      Audio3.tone({ from: 196, to: 294, dur: 0.6, type: 'sawtooth', vol: 0.06, attack: 0.05 });
      Audio3.tone({ from: 392, to: 588, dur: 0.6, type: 'triangle', vol: 0.09, attack: 0.05 });
      Audio3.noise({ freq: 1500, dur: 0.55, vol: 0.05, q: 2, attack: 0.1 });
    });
    Audio3.define('bookshelf.tick', function () {
      Audio3.tone({ from: 587, dur: 0.035, type: 'square', vol: 0.05 });
      Audio3.noise({ freq: 2600, dur: 0.02, vol: 0.05, q: 4 });
    });
    Audio3.define('bookshelf.tock', function () {
      Audio3.tone({ from: 392, dur: 0.045, type: 'square', vol: 0.05 });
      Audio3.noise({ freq: 1700, dur: 0.025, vol: 0.05, q: 4 });
    });
    Audio3.define('bookshelf.tik', function () {
      Audio3.tone({ from: 1320, dur: 0.02, type: 'square', vol: 0.03 });
    });
    /* the sand is out: two notes off the brass */
    Audio3.define('bookshelf.out', function () {
      Audio3.tone({ from: 784, dur: 0.09, type: 'triangle', vol: 0.11 });
      Audio3.tone({ from: 1175, dur: 0.16, type: 'triangle', vol: 0.11, delay: 0.09 });
    });
    /* one bird, at dawn */
    Audio3.define('bookshelf.day', function () {
      Audio3.tone({ from: 2500, to: 3300, dur: 0.07, type: 'sine', vol: 0.10 });
      Audio3.tone({ from: 3100, to: 2500, dur: 0.08, type: 'sine', vol: 0.09, delay: 0.10 });
      Audio3.tone({ from: 2700, to: 3500, dur: 0.06, type: 'sine', vol: 0.09, delay: 0.24 });
      Audio3.tone({ from: 3400, to: 2900, dur: 0.10, type: 'sine', vol: 0.08, delay: 0.31 });
    });
    /* the lamp's switch, at nightfall */
    Audio3.define('bookshelf.lamp', function () {
      Audio3.noise({ freq: 3200, dur: 0.02, vol: 0.16, q: 6 });
      Audio3.tone({ from: 660, to: 990, dur: 0.18, type: 'sine', vol: 0.06, delay: 0.02 });
    });
    Audio3.define('bookshelf.thump', function () {
      Audio3.noise({ freq: 240, dur: 0.09, vol: 0.26, q: 1 });
      Audio3.noise({ freq: 2600, dur: 0.06, vol: 0.07, q: 1.5, delay: 0.02 });
    });
    Audio3.define('bookshelf.tack', function () {
      Audio3.tone({ from: 1700, to: 800, dur: 0.045, type: 'square', vol: 0.09 });
      Audio3.tone({ from: 220, to: 160, dur: 0.12, type: 'triangle', vol: 0.10, delay: 0.02 });
    });
    Audio3.define('bookshelf.chalk', function () {
      Audio3.noise({ freq: 4400, dur: 0.04, vol: 0.14, q: 5 });
      Audio3.tone({ from: 2100, dur: 0.02, type: 'square', vol: 0.05 });
    });
  }

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, tiles: T, TUNE: TUNE,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: true, END_MIN: END_MIN,
    DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat,
    drawOverlay: drawOverlay, postBg: postBg,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop, GOLD_GIFT: true,
    makeLitter: makeLitter, makeBoon: makeBoon,
    stepDrop: stepDrop, stepWorld: stepWorld, stepScreen: stepScreen,
    rectsFor: rectsFor,
    /* for the headless checks, read-only */
    tally: function () { return tally; }, force: force,
    ACT_X: ACT_X, SLOW: SLOW, FAST: FAST, FAST_LEAP: FAST_LEAP, SAND_T: SAND_T, DAY_T: DAY_T,
    GLOBE_AT: GLOBE_AT, BOTH_AT: BOTH_AT, LEAP_AT: LEAP_AT,
    /* for the room: the sun bars' shape (tiles.sun are the six sheets, SUN_COLS their colours), and the
       Frank (tiles.frank, and tiles.foreman as round 1 named the same sheet; 128 x 218, his middle at x 64, faceless; drawFaceAt paints the face) */
    SUN: { lean: SUN_LEAN, fall: SUN_FALL, pitch: SUN_PITCH, bar: SUN_BAR, cols: SUN_COLS }, bakeSun: bakeSun,
    drawFaceAt: faceAt, SKULL_Y: SKULL_Y
  };
})();
