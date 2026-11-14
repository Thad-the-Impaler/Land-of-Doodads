/* ------------------------------------------------------------------
   Land of Doodads - HALL + BATH / THE HALLWAY (5-3)

   A short hallway, side-on to its long wall: greige paint over white
   wainscot, white five-panel doors with black levers, the round
   thermostat reading 71, the ON AIR sign over one door, the bifold
   closet with the return-air register beside it, the black-framed print
   between its two brass air-plant holders, and the open end where the
   kitchen shows. It is the real hall unrolled - closet, thermostat, the
   ON AIR door, the print, two more doors, the open end - and then it is
   the same hall again. And again.

   THE FLOOR IS THE CEILING. This bay publishes WRAP: there is no floor
   and no lid. Fall through the oak boards and you come down out of the
   top of the same hallway; the two edge bands are the same slab of
   house drawn twice (boards, joists, drywall, crown), so the top of the
   screen is visibly the floor of the hall again. Nothing at the edges
   can hurt, ever. What can:

     PLANKS   a column of wainscot under a strip of door, the usual way.
     SEAM DOORS (from 8)  one white door leaf hanging in the middle of
              the lane. The way past is under it or over it, which are
              the same place. From 16 they DRIFT down as they come, the
              two openings trading size; from 24 the planks drift too.
              The drift is a function of where the thing IS on screen
              (never of a clock), so it is the same door at the same
              place for everybody, rewinds for free, and has nothing a
              wobbling frame rate can shake.
     LOOSE THINGS (from 6)  the yellow ball and the black rubber door
              wedge that really lie on that floor. They fall through it
              and come down again, lap after lap, until they scroll away.

   GIFTS: the thermostat reading 99 (the heat), a brass diamond holder
   (+5, BRASS), an air plant floating at mid-lane (the spare life). A
   gift that is missed comes round once more.

   THE HALL IS SLIGHTLY WRONG. Each door opens as it goes by (keyed to
   the screen, at x = 300) onto the room behind it - the bathroom's blue
   mirror, the Jungle's striped sun, the Lab drenched in an LED colour
   that is a different colour every time. Every time the hall comes
   round the thermostat has crept, one word of the print has changed,
   and the walk counter in the corner is a little less honest. Once a
   run, past 30, one door opens on somewhere else. It is not explained.

   RULES THIS FILE KEEPS: every lethal pixel has a box and nothing
   harmless has one (rectsFor reads the same geo() the draws read);
   stepDrop is clone-safe; nothing here calls Audio3.play - the sounds
   are registered at the bottom and asked for through the ledger; all
   static art is baked once in build(); no draw advances a clock.
------------------------------------------------------------------ */
'use strict';

var Hallway = (function () {

  var H = HallBath.P;                                  /* the room's shared pigments */
  var CEIL = HallBath.CEIL, FLOOR = HallBath.FLOOR;    /* 24, 242 */
  var wrap = HallBath.wrap, hash = HallBath.hash, glow = HallBath.glow;

  var LANE = FLOOR - CEIL;          /* 218 */
  var HR = 11;                      /* the engine's hit radius: the ring is the lane plus one each end */
  var RING = LANE + 2 * HR;         /* 240: one lap, floor to floor */
  var EDGE = CEIL - HR;             /* 13: the row a centre comes in at */

  /* P: this bay's own pigments. The wall plane sits a step dimmer than
     the things you can hit, so a white plank reads off white wainscot. */
  var P = {
    wall: H.wall, wallLit: H.wallLit, wallShade: H.wallShade, wallDeep: '#8d8778',
    wain: '#e6e2d8', wainShade: '#d3cec1', wainLine: '#aea99b', wainHi: H.trim,
    leaf: '#e6e2d8', leafShade: '#d0cbbe', leafLine: '#a8a394',
    white: '#fffdf4', whiteShade: '#e4dfd0', whiteLine: '#b3ad9c', outline: '#35312a',
    iron: H.iron, ironSheen: H.ironSheen, nickel: '#9a9c9c', nickelHi: '#c9cbc8',
    oak: H.oak, oakHi: '#e2c08f', oakGrain: H.oakGrain, oakDark: H.oakDark,
    joist: '#c4a06c', joistShade: '#9a7a4c', cavity: '#5e4a38', cavityDeep: '#4a3929',
    drywall: '#d9d4c6',
    red: H.exitRed, redLit: '#ff6a55', redDeep: '#8f2018',
    brass: H.brass, brassHi: '#f0d27c', brassDeep: '#8a6a22',
    cup: '#f3f1ea', cupShade: '#cfccc2', plant: '#6f9a5a', plantHi: '#a8c98a', plantDeep: '#3f6a3a',
    frame: '#17161a', frameHi: '#3a3a42', mat: '#ece6d4', paper: '#f4efdf', ink: '#1d1b1c', inkSoft: '#a9a391',
    thermo: '#0d0f12', thermoRing: '#a9acad', thermoRingHi: '#d9dcdb', thermoInk: '#6fd0ff',
    hot: '#f0922e', hotHi: '#ffe08a', hotDeep: '#b84d12',
    ball: '#efd43a', ballHi: '#fff39a', ballShade: '#b9961e',
    wedge: '#222226', wedgeHi: '#4a4a52',
    jade: '#5fae9a', jadePale: '#93d8bd',
    dust: '#f4ecd6', chalk: '#f7f3e6',
    yellow: '#dcc75c', yellowStripe: '#cdb84e', yellowDeep: '#8f7d3a', yellowLit: '#fffbd6', yellowBase: '#a8963f',
    void: '#14110d'
  };

  /* FX: the engine's particles. Dust in a lit hall; chips are oak. */
  var FX = { motes: HallBath.AIR.motes, motesHi: HallBath.AIR.motesHi,
             puff: '#efece3', puffHi: '#ffffff',
             ground: H.oak, groundHi: '#e2c08f',
             splat: '#efd43a', splatHi: '#fff39a',
             hot: '#f0922e', hotMid: '#ffb347', hotHi: '#ffe08a',
             heat: '#f0922e', heatEdge: '#b84d12',
             glowCore: '255,224,138', glowEdge: '240,146,46' };

  /* WARN: two lines, 26 characters at most. `drop` is the engine's; the
     rest are said from stepWorld the first time each thing acts. */
  var WARN = { hall:  ['NO FLOOR',            'NO CEILING EITHER'],
               drop:  ['▼ LOOSE THINGS ▼',    'THEY COME ROUND AGAIN'],
               door:  ['▼ DOOR ▲',            'UNDER. OR OVER. SAME THING'],
               drift: ['▼ THE DOORS DRIFT ▼', 'THE OPENINGS TRADE SIZES'],
               all:   ['EVERYTHING DRIFTS',   'IT IS STILL THE HALLWAY'] };

  var PREVIEW = { back: P.wall, backAlt: P.wallShade, seam: P.wainLine,
                  beam: P.white, beamDark: P.outline, beamLight: '#ffffff',
                  ground: P.oak, groundDark: P.oakDark, groundHi: P.oakHi,
                  spike: P.ball, spikeHi: P.ballHi, air: P.wallLit, gloom: P.void };

  var SPLAT_TIME = 0.4, DROP_GRAV = 190;
  var BOON_NAME = 'AIR PLANT', GOLD_NAME = 'BRASS';

  /* ---- THE LADDER (pace) ---------------------------------------------- */
  var SEAM_AT = 8;          /* the first seam door, and one plank in four after it          */
  var DRIFT_AT = 16;        /* one in two, and seam doors drift                              */
  var ALL_AT = 24;          /* ordinary planks drift too                                     */
  var SEAM_P = [0.25, 0.5]; /* odds per plank before and after DRIFT_AT                      */
  var LOOK = 2;             /* a plank is made about two planks before it is flown           */
  var SEAM_SLOPE = 0.12;    /* px of drift per px scrolled: 18 px/s at a room speed of 150  */
  var PLANK_SLOPE = 0.06;   /* 9 px/s likewise                                               */
  var DRIFT_X = 160;        /* a drifting thing is exactly where it was rolled at this x     */
  var OPEN_MIN = 34, OPEN_MAX = 70;   /* a seam door's two openings, each                    */
  var WALK = 52;            /* the most a gap centre moves between neighbours (the house's)  */
  var STUB = 22;            /* the least plank left at either end beside a seam door         */
  var HUM_AT = 30;          /* past this, once, one door opens on somewhere else             */
  var LAP_MAX = 4, LAP_VMAX = 250, GIFT_VMAX = 170;
  var GOLD_P = 0.035;       /* the brass holder's own roll (no tune.goldChance)              */

  /* ---- THE WALL (drawn at 0.6) ----------------------------------------- */
  var PAR = 0.6;            /* the wall's parallax                                           */
  var VIEW_K = 0.25 / PAR;  /* how far a room behind (0.35) slides per px its doorway moves  */
  var SLOT = 300;           /* one opening per 300 px of wall                                */
  var HALL = 5;             /* five openings and the hall has come round                     */
  var OFF = 285;            /* at scroll 0 the ON AIR door stands at x 435, about to open    */
  var OPEN_X = 380, SHUT_X = 70, SWING = 38;   /* where a door opens and shuts, and over how far */
  var HUM_SHUT = 150;       /* the other door shuts sooner: about two seconds                */
  var DOOR_W = 68, DOOR_H = 183, DOOR_Y = FLOOR - DOOR_H;   /* 76 x 203 cm at 0.9 px/cm     */
  var CAP_Y = FLOOR - 82;   /* 160: the wainscot's cap rail                                  */
  var KIND = ['lab', 'jungle', 'bath', 'end', 'closet'];
  var READS = [71, 71, 72, 71, 17, 71, 70, 71, 27];
  var WORDS = [['RICH YEARS.', 'DRY YEARS.'], ['RICH YEARS.', 'LONG YEARS.'], ['HALL YEARS.', 'LONG YEARS.'],
               ['HALL YEARS.', 'MORE HALL.'], ['STILL HERE.', 'MORE HALL.'], ['STILL HERE.', 'STILL HERE.']];
  var LEDS = ['#3b6bff', '#ff3bd0', '#39e86b', '#ff8a2a', '#35d7ff', '#a14bff', '#ff3b3b'];

  var T = {};               /* baked tiles and sprites */

  /* ================================================== little helpers */
  function rect(c, x, y, w, h, col) { if (w > 0 && h > 0) { c.fillStyle = col; c.fillRect(x, y, w, h); } }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function hexRGB(hex) { return [parseInt(hex.substr(1, 2), 16), parseInt(hex.substr(3, 2), 16), parseInt(hex.substr(5, 2), 16)]; }
  function mix(a, b, k) {
    var A = hexRGB(a), B = hexRGB(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * k) + ',' + Math.round(A[1] + (B[1] - A[1]) * k) + ',' +
           Math.round(A[2] + (B[2] - A[2]) * k) + ')';
  }
  function rgbOf(hex) { var c = hexRGB(hex); return c[0] + ',' + c[1] + ',' + c[2]; }
  /* a vertical ramp of flat rows: baked only */
  function ramp(c, x, y, w, h, top, bottom) {
    for (var i = 0; i < h; i++) rect(c, x, y + i, w, 1, mix(top, bottom, h > 1 ? i / (h - 1) : 0));
  }
  function sprite(w, h, paint) { var t = makeCanvas(w, h); paint(t.ctx, w, h); return t; }

  /* TWO SMALL ALPHABETS OF THE BAY'S OWN. TINY (3x5) is the thermostat's
     digits and the sign; TALL (3x7, condensed) is the print's two big
     lines - the poster's stacked display type, and the only words of it
     that are drawn as words. */
  var TINY = { '0': '111 101 101 101 111', '1': '010 110 010 010 111', '2': '111 001 111 100 111',
               '3': '111 001 011 001 111', '4': '101 101 111 001 001', '5': '111 100 111 001 111',
               '6': '111 100 111 101 111', '7': '111 001 001 010 010', '8': '111 101 111 101 111',
               '9': '111 101 111 001 111', 'O': '111 101 101 101 111', 'N': '101 111 111 111 101',
               'A': '010 101 111 101 101', 'I': '1 1 1 1 1', 'R': '110 101 110 101 101', ' ': '0 0 0 0 0' };
  var TALL = { 'A': '010 101 101 111 101 101 101', 'C': '011 100 100 100 100 100 011',
               'D': '110 101 101 101 101 101 110', 'E': '111 100 100 110 100 100 111',
               'G': '011 100 100 101 101 101 011', 'H': '101 101 101 111 101 101 101',
               'I': '1 1 1 1 1 1 1', 'L': '100 100 100 100 100 100 111',
               'M': '10001 11011 10101 10001 10001 10001 10001', 'N': '1001 1101 1101 1011 1011 1001 1001',
               'O': '010 101 101 101 101 101 010', 'R': '110 101 101 110 101 101 101',
               'S': '011 100 100 010 001 001 110', 'T': '111 010 010 010 010 010 010',
               'Y': '101 101 101 010 010 010 010', '.': '0 0 0 0 0 0 1', ' ': '00 00 00 00 00 00 00' };
  function textW(font, s) {
    var w = 0;
    for (var i = 0; i < s.length; i++) w += font[s.charAt(i)].split(' ')[0].length + 1;
    return w - 1;
  }
  function text(c, font, s, x, y, col) {
    c.fillStyle = col;
    for (var i = 0; i < s.length; i++) {
      var rows = font[s.charAt(i)].split(' ');
      for (var r = 0; r < rows.length; r++) for (var k = 0; k < rows[r].length; k++) {
        if (rows[r].charAt(k) === '1') c.fillRect(x + k, y + r, 1, 1);
      }
      x += rows[0].length + 1;
    }
  }

  /* ================================================== BAKING: THE WALL */

  /* One slot of plain wall, 300 wide: greige over wainscot, five panels
     of 60, the can light's pool falling down the paint. Everything that
     is not plain wall (a door, the print, the open end) is laid over it
     at draw time, because what it is depends on how far you have walked. */
  function bakeWall() {
    var t = makeCanvas(SLOT, LANE), c = t.ctx, r = mulberry32(5301), i, y;
    var cap = CAP_Y - CEIL;                                   /* 136: rows of paint */
    rect(c, 0, 0, SLOT, cap, P.wall);
    /* THE POOL: a cone from the can above, brightest under the crown and
       gone by the rail; evening in the corners between two cans. Worked a
       pixel at a time into the tile, in ten flat steps - a baked tile may
       be as smooth as it likes, and nothing here is a dither to boil. */
    var img = c.getImageData(0, 0, SLOT, cap), d = img.data, W0 = hexRGB(P.wall), W1 = hexRGB('#ebe5d4'), W2 = hexRGB(P.wallShade), x;
    for (y = 0; y < cap; y++) for (x = 0; x < SLOT; x++) {
      var u = (x + 0.5 - 150) / (44 + y * 0.66), fall = 1 - y / cap;
      var lit = Math.max(0, 1 - u * u) * Math.pow(fall, 1.2);
      var dark = clamp((Math.abs(x - 150) - 96) / 54, 0, 1) * 0.55;
      lit = Math.round(lit * 10) / 10; dark = Math.round(dark * 8) / 8;
      var o = (y * SLOT + x) * 4;
      for (i = 0; i < 3; i++) {
        var v = W0[i] + (W1[i] - W0[i]) * lit;
        d[o + i] = Math.round(v + (W2[i] - v) * dark * (1 - lit));
      }
    }
    c.putImageData(img, 0, 0);
    /* the paint's own life: scuffs and roller marks, very quiet */
    for (i = 0; i < 70; i++) rect(c, (r() * SLOT) | 0, (r() * (cap - 4)) | 0, 1 + ((r() * 3) | 0), 1, r() < 0.5 ? P.wallLit : P.wallShade);
    /* THE WAINSCOT: the cap rail (a ledge with its shadow), the top rail,
       recessed panels between stiles, the bottom rail running into the
       baseboard (IMG_0604, 0606). */
    var y0 = cap;
    rect(c, 0, y0 - 1, SLOT, 1, P.wallDeep);                  /* the ledge's shadow line on the paint */
    rect(c, 0, y0, SLOT, 2, P.wainHi);
    rect(c, 0, y0 + 2, SLOT, 1, P.wainLine);
    rect(c, 0, y0 + 3, SLOT, LANE - y0 - 3, P.wain);
    rect(c, 0, y0 + 3, SLOT, 2, P.wainShade);                 /* the ledge's shade on the rail */
    for (i = 0; i < 5; i++) {
      var px = i * 60 + 5, pw = 51, py = y0 + 13, ph = 55;
      rect(c, px, py, pw, ph, P.wainShade);                   /* the recess */
      rect(c, px + 1, py + 2, pw - 2, ph - 3, mix(P.wain, P.wainShade, 0.45));
      rect(c, px, py, pw, 1, P.wainLine);                     /* shade under the top rail */
      rect(c, px, py, 1, ph, P.wainLine);
      rect(c, px + 1, py + ph - 1, pw - 1, 1, P.wainHi);      /* light on the bottom bevel */
      rect(c, px + pw - 1, py + 1, 1, ph - 1, P.wainHi);
    }
    rect(c, 0, LANE - 11, SLOT, 1, P.wainLine);               /* the baseboard's top edge */
    rect(c, 0, LANE - 10, SLOT, 1, P.wainHi);
    rect(c, 0, LANE - 2, SLOT, 2, P.wainShade);               /* where it meets the boards */
    for (i = 0; i < 40; i++) rect(c, (r() * SLOT) | 0, y0 + 4 + ((r() * 70) | 0), 1, 1, P.wainHi);
    return t;
  }

  /* A FIVE-PANEL DOOR LEAF (IMG_0607, 0611): five recessed panels one
     over another, stiles and rails of 7. `lev` puts the black lever on
     that side ('l'/'r'/''), `bolt` the deadbolt over it, `knob` a square
     nickel pull (the closet's). */
  function paintLeaf(c, x, y, w, h, o) {
    var body = o.body || P.leaf, shade = o.shade || P.leafShade, line = o.line || P.leafLine;
    rect(c, x, y, w, h, body);
    var st = o.stile || 7, n = 5, ph = (h - st * (n + 1)) / n, i;
    for (i = 0; i < n; i++) {
      var py = Math.round(y + st + i * (ph + st)), pb = Math.round(y + st + i * (ph + st) + ph);
      rect(c, x + st, py, w - 2 * st, pb - py, shade);
      rect(c, x + st + 1, py + 2, w - 2 * st - 2, pb - py - 3, mix(body, shade, 0.5));
      rect(c, x + st, py, w - 2 * st, 1, line);
      rect(c, x + st, py, 1, pb - py, line);
      rect(c, x + st + 1, pb - 1, w - 2 * st - 1, 1, o.hi || P.wainHi);
    }
    var ly = y + h - 86;                                      /* 95 cm off the floor */
    if (o.lev) {
      var lx = o.lev === 'l' ? x + 3 : x + w - 7;
      rect(c, lx, ly - 2, 4, 5, P.iron); dot(c, lx + 1, ly - 1, P.ironSheen);       /* the rose */
      if (o.lev === 'l') { rect(c, lx + 2, ly, 9, 2, P.iron); rect(c, lx + 9, ly + 1, 2, 2, P.iron); dot(c, lx + 4, ly, P.ironSheen); }
      else { rect(c, lx - 7, ly, 9, 2, P.iron); rect(c, lx - 7, ly + 1, 2, 2, P.iron); dot(c, lx - 3, ly, P.ironSheen); }
      if (o.bolt) { rect(c, lx, ly - 13, 4, 4, P.iron); dot(c, lx + 1, ly - 12, P.ironSheen); }
    }
    if (o.knob) {
      var kx = o.knob === 'l' ? x + 2 : x + w - 6;
      rect(c, kx, ly + 6, 4, 4, P.nickel); rect(c, kx, ly + 6, 4, 1, P.nickelHi); rect(c, kx, ly + 10, 4, 1, P.leafLine);
    }
  }

  /* the casing round a doorway, its inside left clear for the room or the leaf */
  function bakeCasing(w) {
    return sprite(w + 10, DOOR_H + 5, function (c, W, Hh) {
      rect(c, 0, 0, W, Hh, P.wainHi);
      rect(c, 0, 0, W, 1, P.wainLine); rect(c, 0, 0, 1, Hh, P.wainLine); rect(c, W - 1, 0, 1, Hh, P.wainLine);
      rect(c, 4, 4, W - 8, Hh - 4, P.leafLine);               /* the stop's shadow line */
      rect(c, 1, 2, W - 2, 1, P.wain);
      c.clearRect(5, 5, w, DOOR_H);
    });
  }

  /* a leaf as it swings in: squeezed toward its hinge and falling into the
     room's shade. Eight frames, baked: nothing scales at draw time. */
  function bakeSwing(leaf, n) {
    var out = [], i;
    for (i = 0; i <= n; i++) {
      var k = i / n, w = Math.max(6, Math.round(leaf.w * (1 - 0.88 * k))), t = makeCanvas(w, leaf.h);
      t.ctx.drawImage(leaf.canvas, 0, 0, leaf.w, leaf.h, 0, 0, w, leaf.h);
      if (i > 0) {
        t.ctx.globalAlpha = 0.10 + 0.34 * k; rect(t.ctx, 0, 0, w, leaf.h, P.void); t.ctx.globalAlpha = 1;
        rect(t.ctx, 0, 0, 1, leaf.h, P.leafLine);
      }
      out.push(t);
    }
    return out;
  }

  /* THE THERMOSTAT (Hallway_2): a steel ring, a black face, the reading
     in its cold blue. Drawn a little over life size - the number has to
     be read at 480 wide, and the number is the point. */
  function bakeThermo(n, hot) {
    return sprite(15, 15, function (c) {
      var rows = [[5, 5], [3, 9], [2, 11], [1, 13], [1, 13], [0, 15], [0, 15], [0, 15], [0, 15], [0, 15], [1, 13], [1, 13], [2, 11], [3, 9], [5, 5]], y;
      if (!hot) for (y = 0; y < 15; y++) rect(c, rows[y][0] + 1, y + 1, rows[y][1], 1, 'rgba(60,54,44,0.28)');   /* its shadow on the paint */
      for (y = 0; y < 13; y++) { var a = rows[y + 1]; rect(c, a[0], y, a[1] - 2 + (a[0] ? 0 : 0), 1, hot ? P.hotDeep : P.thermoRing); }
      var face = [[4, 5], [2, 9], [1, 11], [1, 11], [1, 11], [1, 11], [1, 11], [1, 11], [1, 11], [2, 9], [4, 5]];
      for (y = 0; y < 13; y++) rect(c, rows[y + 1][0], y, 1, 1, hot ? P.hot : P.thermoRingHi);
      for (y = 0; y < 11; y++) rect(c, face[y][0], y + 1, face[y][1], 1, P.thermo);
      var s = String(n);
      text(c, TINY, s, 7 - Math.ceil(textW(TINY, s) / 2), 4, hot ? P.hotHi : P.thermoInk);
      dot(c, 6, 2, hot ? P.hot : '#3b7ea8');                  /* the tick at the top of the dial */
    });
  }

  /* THE SIGN over the one door (IMG_0610): a white box, a lit red face */
  function bakeSign(words) {
    return sprite(32, 13, function (c) {
      rect(c, 0, 0, 32, 13, P.wainHi); rect(c, 0, 12, 32, 1, P.wainLine); rect(c, 31, 0, 1, 13, P.wainShade);
      rect(c, 2, 2, 28, 9, P.red); rect(c, 2, 2, 28, 1, P.redLit); rect(c, 2, 10, 28, 1, P.redDeep);
      text(c, TINY, words, 16 - Math.floor(textW(TINY, words) / 2), 4, '#fff4ea');
    });
  }

  /* THE PRINT (IMG_0609): the black frame, the cream mat, the paper. Its
     two big lines are set in TALL; every small line of it is a grey
     stroke and nothing more - it is somebody else's sentence. */
  function bakePrint(words) {
    return sprite(60, 70, function (c) {
      rect(c, 2, 3, 58, 67, 'rgba(60,54,44,0.25)');           /* the frame's shadow on the paint */
      rect(c, 0, 0, 58, 68, P.frame);
      rect(c, 1, 1, 56, 1, P.frameHi); rect(c, 1, 1, 1, 66, P.frameHi);
      rect(c, 4, 4, 50, 60, P.frameHi); rect(c, 5, 5, 48, 58, P.mat);
      rect(c, 9, 9, 40, 50, P.paper); rect(c, 9, 9, 40, 1, P.inkSoft);
      var cx = 29, i;
      function stroke(y, w, col) { for (i = 0; i < w; i += 3) rect(c, cx - (w >> 1) + i, y, 2, 1, col || P.inkSoft); }
      stroke(13, 30); stroke(16, 34, '#6f6a5c'); stroke(19, 22);
      text(c, TALL, words[0], cx - Math.floor(textW(TALL, words[0]) / 2), 22, P.ink);
      rect(c, cx - 12, 32, 9, 1, P.inkSoft); rect(c, cx - 1, 31, 3, 3, P.inkSoft); rect(c, cx + 4, 32, 9, 1, P.inkSoft);
      stroke(36, 30, '#6f6a5c'); stroke(39, 26);
      text(c, TALL, words[1], cx - Math.floor(textW(TALL, words[1]) / 2), 42, P.ink);
      stroke(52, 32, '#6f6a5c'); stroke(55, 14);
    });
  }

  /* A BRASS DIAMOND HOLDER (IMG_0609): a wire diamond, a white cup in its
     lower half, a tuft of air plant. `k` 0/1 are the two on the wall
     (left and right of the print: the plants differ). */
  var DIAMOND = [6, 5, 5, 4, 4, 3, 3, 2, 2, 1, 1, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6];   /* left edge per row, 13 wide */
  function paintHolder(c, x, y, k, gold) {
    var r, wire = gold ? P.brassHi : P.brass;
    for (r = 0; r < 24; r++) {
      var l = DIAMOND[r];
      dot(c, x + l, y + r, wire); dot(c, x + 12 - l, y + r, r % 3 ? P.brassDeep : wire);
    }
    rect(c, x + 6, y, 1, 24, r = P.brassDeep);                /* the wire down the middle, behind the cup */
    rect(c, x, y + 11, 13, 1, wire);
    for (r = 12; r < 22; r++) {                               /* the cup: a white cone in the lower half */
      var cl = DIAMOND[r] + 1, cw = 13 - 2 * cl;
      if (cw > 0) { rect(c, x + cl, y + r, cw, 1, P.cup); if (cw > 2) dot(c, x + 12 - cl - 1, y + r, P.cupShade); }
    }
    rect(c, x + 1, y + 11, 11, 1, P.cupShade);
    if (k === 0) { rect(c, x + 3, y + 8, 2, 3, P.plantDeep); rect(c, x + 5, y + 7, 3, 4, P.plant); dot(c, x + 2, y + 9, P.plant); dot(c, x + 6, y + 6, P.plantHi); dot(c, x + 8, y + 9, P.plantDeep); }
    else { rect(c, x + 3, y + 8, 7, 3, '#b9b08c'); rect(c, x + 4, y + 7, 3, 2, '#d0c8a6'); rect(c, x + 8, y + 9, 2, 2, P.plant); dot(c, x + 6, y + 6, '#c98f8f'); }
  }

  /* the return-air register set in the wainscot (IMG_0604): four banks of louvres */
  function bakeRegister() {
    return sprite(48, 24, function (c) {
      rect(c, 0, 0, 48, 24, P.wainHi); rect(c, 0, 0, 48, 1, P.wainLine); rect(c, 0, 0, 1, 24, P.wainLine);
      rect(c, 3, 3, 42, 19, '#f1efe8');
      for (var b = 0; b < 4; b++) for (var y = 4; y < 21; y += 2) rect(c, 4 + b * 10, y, 9, 1, y > 12 ? '#6f6b62' : '#8a867c');
    });
  }

  /* ================================================== BAKING: THE ROOMS BEHIND

     What you would see through an open door from the hall, flat-on, at
     the hall's own scale. Each is a little wider than its doorway and is
     slid behind it as the doorway crosses the screen, so the room sits
     deeper than the wall. */
  var VIEW_W = 170;

  /* THE BATHROOM: beige tile to the ceiling in long bands, the floating
     dark vanity and its white basin, and the mirror framed in blue light. */
  function bakeBath() {
    return sprite(VIEW_W, DOOR_H, function (c, W, Hh) {
      var r = mulberry32(88), y, i;
      rect(c, 0, 0, W, Hh, H.tile);
      for (y = 8; y < Hh; y += 11) { rect(c, 0, y, W, 1, H.tileBand); for (i = 0; i < 6; i++) rect(c, (r() * W) | 0, y - 2 - ((r() * 7) | 0), 6 + ((r() * 16) | 0), 1, H.tileVein); }
      for (i = 0; i < 4; i++) rect(c, 20 + i * 46, 0, 1, Hh, mix(H.tile, H.tileBand, 0.5));
      /* the mirror's light on the tile round it */
      for (i = 4; i >= 0; i--) { var gx = 52 - i * 5, gy = Math.max(0, 18 - i * 4), gw = 74 + i * 10, gh = 78 + i * 8, gc = mix(H.tile, H.ledGlow, 0.5 - i * 0.1);
        rect(c, gx, gy, gw, gh, gc); for (y = 8; y < Hh; y += 11) if (y >= gy && y < gy + gh) rect(c, gx, y, gw, 1, mix(H.tileBand, H.ledGlow, 0.4 - i * 0.08)); }
      rect(c, 56, 22, 66, 70, H.led); rect(c, 57, 23, 64, 68, H.ledGlow);
      ramp(c, 59, 25, 60, 64, '#dfeef2', '#a9bcc2');
      rect(c, 63, 29, 3, 40, '#f4fbfc'); rect(c, 68, 29, 1, 28, '#eef7f9');          /* the glass's own shine */
      rect(c, 96, 60, 22, 29, '#b3a58f');                     /* the far tile wall, in the glass */
      /* the vanity floats: a dark box off the floor, the basin a white slab on it */
      rect(c, 44, 112, 92, 5, H.porcelain); rect(c, 44, 116, 92, 1, '#cfcbc2');
      rect(c, 46, 117, 88, 30, H.vanity); rect(c, 46, 131, 88, 1, '#4a3d33'); rect(c, 60, 123, 14, 1, H.chromeDark); rect(c, 60, 137, 14, 1, H.chromeDark);
      rect(c, 46, 147, 88, 3, '#1a1512');
      rect(c, 86, 100, 3, 12, H.chrome); rect(c, 86, 100, 9, 2, H.chrome); rect(c, 88, 102, 1, 9, H.chromeDark);   /* the faucet */
      rect(c, 122, 103, 4, 9, '#e9e4d6'); rect(c, 123, 100, 2, 3, H.chromeDark);       /* the soap pump */
      /* the towel on its black stand */
      rect(c, 150, 96, 2, 80, P.iron); rect(c, 142, 176, 18, 2, P.iron); rect(c, 143, 98, 16, 2, P.iron);
      rect(c, 144, 99, 14, 44, '#e7e2d6'); rect(c, 144, 99, 14, 1, '#f6f3ea'); rect(c, 156, 100, 2, 43, '#c9c3b4');
      /* the toilet, side-on at the left; the ZZ plant on the vanity's end */
      rect(c, 4, 128, 12, 26, H.porcelain); rect(c, 4, 128, 12, 2, '#ffffff'); rect(c, 14, 130, 2, 24, '#cfcbc2');
      rect(c, 14, 148, 24, 8, H.porcelain); rect(c, 14, 146, 26, 3, '#ffffff'); rect(c, 18, 156, 16, 20, H.porcelain); rect(c, 30, 156, 4, 20, '#cfcbc2'); rect(c, 7, 124, 4, 2, H.chrome);
      rect(c, 50, 104, 8, 8, '#2f2f36'); for (i = 0; i < 5; i++) { rect(c, 49 + i * 2, 86 + Math.abs(i - 2) * 4, 1, 18 - Math.abs(i - 2) * 4, '#3f7f3f'); rect(c, 48 + i * 2, 88 + Math.abs(i - 2) * 4, 3, 2, '#5fa64f'); rect(c, 48 + i * 2, 94 + Math.abs(i - 2) * 3, 3, 2, '#4f8f45'); }
      /* the floor: the same tile, lying down */
      rect(c, 0, Hh - 6, W, 6, H.tileBand); rect(c, 0, Hh - 6, W, 1, '#8d7a63');
      /* blue on the porcelain and the floor */
      rect(c, 44, 112, 92, 1, H.ledGlow);
    });
  }

  /* THE JUNGLE: plantation shutters with the low sun in them, its stripes
     lying across the wall, and the fiddle-leaf fig. */
  function bakeJungle() {
    return sprite(VIEW_W, DOOR_H, function (c, W, Hh) {
      var y, i, r = mulberry32(61);
      ramp(c, 0, 0, W, Hh, '#ece3cc', '#d8ccb0');
      /* the shutters: two panels of louvres, the sun between every slat */
      rect(c, 8, 14, 76, 120, '#f6f1e2'); rect(c, 8, 14, 76, 1, '#bdb295'); rect(c, 8, 133, 76, 2, '#bdb295');
      for (i = 0; i < 2; i++) {
        var sx = 12 + i * 36;
        for (y = 19; y < 129; y += 5) { rect(c, sx, y, 32, 2, '#ffd98f'); rect(c, sx, y + 2, 32, 3, '#fbf7ec'); rect(c, sx, y + 4, 32, 1, '#cfc5a8'); }
        rect(c, sx + 15, 18, 2, 112, '#e9e2cf');
      }
      /* the stripes it throws: slanting down the wall and over the floor */
      for (i = 0; i < 11; i++) for (y = 0; y < 5; y++) rect(c, 92 + i * 2 + y, 30 + i * 13 + y * 2, 70 - i * 3, 2, y % 2 ? '#ffe2a6' : '#ffd07a');
      /* the fig: a thin trunk, big dark paddles of leaf, a white pot */
      rect(c, 128, 70, 2, 90, '#5a4630'); rect(c, 120, 158, 20, 20, '#f1ede2'); rect(c, 136, 159, 4, 19, '#cfc8b6'); rect(c, 120, 158, 20, 2, '#3b2d20');
      var leaves = [[112, 30], [128, 22], [140, 36], [106, 52], [124, 46], [142, 58], [114, 72], [134, 78], [146, 86], [108, 94], [126, 100], [138, 112], [116, 118]];
      for (i = 0; i < leaves.length; i++) {
        var lx = leaves[i][0], ly = leaves[i][1], col = i % 3 === 0 ? '#3f6a3a' : i % 3 === 1 ? '#2f5530' : '#4f7f45';
        rect(c, lx + 2, ly, 10, 16, col); rect(c, lx, ly + 3, 14, 10, col); rect(c, lx + 6, ly + 1, 1, 14, '#7fa866');
        rect(c, lx + 1, ly + 4, 3, 2, '#86b06c');
      }
      /* the white tub chair under the window, and the framed grid of stickers */
      rect(c, 26, 138, 44, 30, '#f4f1e8'); rect(c, 22, 128, 10, 40, '#f4f1e8'); rect(c, 64, 128, 10, 40, '#ebe7dc'); rect(c, 30, 122, 36, 20, '#fbf9f2'); rect(c, 32, 150, 32, 3, '#dcd7ca'); rect(c, 28, 168, 3, 8, '#5a4630'); rect(c, 66, 168, 3, 8, '#5a4630');
      for (i = 0; i < 30; i++) dot(c, 24 + ((r() * 48) | 0), 126 + ((r() * 40) | 0), '#dcd7ca');
      rect(c, 96, 4, 40, 22, '#17161a'); rect(c, 98, 6, 36, 18, '#f6f4ee'); for (i = 0; i < 18; i++) rect(c, 100 + (i % 6) * 6, 8 + ((i / 6) | 0) * 5, 3, 3, ['#d0392f', '#2f6fd0', '#f0c23a', '#2f9a5a', '#7a4f9a', '#f08a2a'][(i * 5) % 6]);
      /* a palm's fronds coming in from the left edge, and the shag rug */
      for (i = 0; i < 6; i++) rect(c, 0, 140 + i * 5, 20 - i * 2, 2, i % 2 ? '#4f7f45' : '#3f6a3a');
      rect(c, 0, Hh - 7, W, 7, H.oak); rect(c, 0, Hh - 7, W, 1, H.oakDark); rect(c, 30, Hh - 9, 110, 6, '#f3efe6');
      for (i = 0; i < 40; i++) dot(c, 30 + ((r() * 110) | 0), Hh - 9 + ((r() * 5) | 0), '#d8d2c4');
    });
  }

  /* THE LAB, IN GREY: the loft bed, the long desk and its clutter. It is
     baked without a colour because the colour is the LED strip's, and
     that is a different one every time the hall comes round - laid over
     this at draw time as one flat wash and a bright line at the ceiling. */
  function bakeLab() {
    return sprite(VIEW_W, DOOR_H, function (c, W, Hh) {
      var i, j, r = mulberry32(73), fl = Hh - 7;
      ramp(c, 0, 0, W, Hh, '#f2f0ea', '#d9d6cc');
      /* the big painting: blue, green and red dragged across a white ground */
      rect(c, 6, 26, 62, 46, '#f6f4ee'); rect(c, 6, 26, 62, 1, '#bdb8aa'); rect(c, 6, 71, 62, 1, '#9a958a');
      for (i = 0; i < 26; i++) { var by = 29 + ((r() * 40) | 0); rect(c, 8 + ((r() * 30) | 0), by, 12 + ((r() * 28) | 0), 2 + ((r() * 2) | 0), ['#2f6fd0', '#2f9a5a', '#d0392f', '#2f6fd0', '#3fb0c9'][i % 5]); }
      /* the corner of the long desk: a red brick tower, a blue box, a cardboard rocket, bricks everywhere */
      rect(c, 0, 118, 70, 4, '#fbfaf6'); rect(c, 0, 122, 70, 1, '#a9a498'); rect(c, 62, 122, 4, fl - 122, '#eeebe2'); rect(c, 4, 122, 4, fl - 122, '#eeebe2');
      for (j = 0; j < 9; j++) { rect(c, 40, 82 + j * 4, 10, 4, j % 2 ? '#c22f2a' : '#e0443c'); rect(c, 41, 82 + j * 4, 3, 1, '#f08a80'); }
      rect(c, 6, 98, 26, 20, '#2f6fd0'); rect(c, 6, 98, 26, 3, '#5f9af0'); rect(c, 10, 105, 18, 2, '#f6f4ee'); rect(c, 10, 110, 12, 2, '#f6f4ee');
      rect(c, 54, 92, 9, 26, '#c9a877'); rect(c, 55, 86, 7, 6, '#b08a58'); rect(c, 54, 100, 9, 2, '#3f8fd0'); rect(c, 54, 110, 9, 2, '#3f8fd0');
      var bricks = ['#e0443c', '#f0c23a', '#2f9a5a', '#2f6fd0', '#f08a2a', '#ffffff'];
      for (i = 0; i < 22; i++) rect(c, 2 + ((r() * 64) | 0), 114 + ((r() * 3) | 0), 3, 2, bricks[i % 6]);
      rect(c, 14, 140, 30, 18, '#f0c23a'); rect(c, 14, 140, 30, 2, '#fbe08a');                 /* a yellow bin of bricks under it */
      /* THE LOFT BED'S END: white posts, the guard rail, the ladder, the dark den under it */
      rect(c, 96, 60, 74, fl - 60, '#77757c');
      rect(c, 118, 120, 18, 24, '#f4ecd2'); rect(c, 118, 120, 18, 2, '#fffbe6'); rect(c, 126, 144, 3, fl - 144, '#1d1d22');   /* the den's lamp */
      rect(c, 100, 150, 60, 10, '#3f6fb5'); for (i = 0; i < 6; i++) rect(c, 100 + i * 10, 150, 5, 10, '#f1f1ec');             /* the striped duvet */
      rect(c, 92, 30, 5, fl - 30, '#fbfaf6'); rect(c, 96, 30, 1, fl - 30, '#b9b4a6'); rect(c, 164, 30, 5, fl - 30, '#fbfaf6');
      rect(c, 92, 56, 78, 8, '#fbfaf6'); rect(c, 92, 64, 78, 1, '#a9a498'); rect(c, 92, 38, 78, 3, '#f1eee6');
      for (i = 0; i < 6; i++) rect(c, 104 + i * 11, 41, 2, 15, '#e9e6dc');
      rect(c, 74, 64, 3, fl - 64, '#f1eee6'); rect(c, 89, 64, 3, fl - 64, '#f1eee6'); for (i = 0; i < 7; i++) rect(c, 74, 76 + i * 15, 18, 2, '#e4e0d6');
      /* on the bed: the grey shark, the orange duck, a penguin's head */
      rect(c, 100, 24, 30, 12, '#8d97a3'); rect(c, 104, 32, 24, 4, '#e9edf0'); rect(c, 112, 16, 6, 8, '#8d97a3'); rect(c, 96, 26, 6, 4, '#8d97a3'); rect(c, 124, 26, 2, 2, '#1d1d22');
      rect(c, 134, 22, 13, 14, '#f0a23a'); rect(c, 137, 16, 9, 8, '#f6b84a'); rect(c, 146, 20, 4, 2, '#e0643c'); dot(c, 142, 18, '#1d1d22');
      rect(c, 152, 20, 11, 16, '#2c2f3a'); rect(c, 154, 26, 7, 10, '#f6f4ee'); rect(c, 155, 22, 2, 2, '#ffffff'); rect(c, 158, 22, 2, 2, '#ffffff');
      /* the shag rug and the oak */
      rect(c, 0, fl, W, 7, H.oak); rect(c, 0, fl, W, 1, H.oakDark); rect(c, 8, fl - 2, 84, 6, '#f6f4ee');
      for (i = 0; i < 40; i++) dot(c, 8 + ((r() * 84) | 0), fl - 2 + ((r() * 5) | 0), '#d6d2c6');
    });
  }
  /* the Lab under one colour of its LED strip: the room multiplied by the
     colour (so its darks stay dark and its whites take the light), the
     strip a dotted line along the ceiling, its glow coming down the wall */
  function bakeLabLit(lab, led) {
    return sprite(VIEW_W, DOOR_H, function (c, W, Hh) {
      c.drawImage(lab.canvas, 0, 0);
      c.globalCompositeOperation = 'multiply';
      rect(c, 0, 0, W, Hh, mix(led, '#ffffff', 0.42));
      c.globalCompositeOperation = 'source-over';
      for (var y = 0; y < 34; y++) { c.globalAlpha = 0.5 * (1 - y / 34) * (1 - y / 34); rect(c, 0, 3 + y, W, 1, mix(led, '#ffffff', 0.35)); }
      c.globalAlpha = 1;
      rect(c, 0, 2, W, 2, led);
      for (var x = 1; x < W; x += 4) rect(c, x, 2, 2, 2, '#ffffff');
    });
  }

  /* THE OTHER ROOM. Flat, mono-yellow, one fluorescent panel, and a way
     further in. It is seen once and nobody says what it was. */
  function bakeYellow() {
    return sprite(VIEW_W, DOOR_H, function (c, W, Hh) {
      var i;
      rect(c, 0, 0, W, Hh, P.yellow);
      for (i = 0; i < W; i += 6) rect(c, i, 12, 1, Hh - 30, P.yellowStripe);
      for (i = 2; i < W; i += 12) rect(c, i, 12, 1, Hh - 30, mix(P.yellow, P.yellowLit, 0.18));
      rect(c, 0, 0, W, 12, '#d6cc98'); for (i = 0; i < W; i += 24) rect(c, i, 0, 1, 12, '#b7ad7c'); rect(c, 0, 11, W, 1, '#a89e6c');
      for (i = 0; i < 3; i++) { var px = 8 + i * 62; rect(c, px - 12, 12, 54, 40, mix(P.yellow, P.yellowLit, 0.12)); rect(c, px - 5, 12, 40, 20, mix(P.yellow, P.yellowLit, 0.26)); rect(c, px, 3, 30, 6, P.yellowLit); rect(c, px, 3, 30, 1, '#ffffff'); }
      for (i = 0; i < W; i += 6) rect(c, i, 12, 1, 40, P.yellowStripe);
      /* the way further in: a doorless opening, the same room past it, dimmer */
      rect(c, 96, 44, 44, Hh - 62, P.yellowDeep); rect(c, 100, 48, 36, Hh - 66, '#a8953f'); rect(c, 112, 70, 16, Hh - 88, '#7b6a2e');
      rect(c, 0, Hh - 22, W, 4, P.yellowBase); rect(c, 0, Hh - 18, W, 18, P.yellowDeep);
      for (i = 0; i < 60; i++) dot(c, hash(i * 7) % W, Hh - 17 + hash(i * 13) % 16, '#7d6c30');
    });
  }

  /* THE CLOSET (the bifold's inside): deep white shelves in the dark,
     lit from the doorway. Bins of medicine, the red kit bag, sponges,
     board games in a stack, the bleach and the purple jug, paper towels,
     the red roll of wrapping paper up top, and the mop. No names on
     anything. */
  function bakeCloset(w) {
    return sprite(w, DOOR_H, function (c, W, Hh) {
      var i, sh = [34, 72, 108, 142];
      ramp(c, 0, 0, W, Hh, '#4a443b', '#2c2822');
      for (i = 0; i < sh.length; i++) { rect(c, 0, sh[i], W, 3, '#e9e5da'); rect(c, 0, sh[i] + 3, W, 2, '#1e1b17'); }
      /* top: the wrapping paper lying along the shelf, paper towels */
      rect(c, 4, 26, 44, 8, '#c22f2a'); rect(c, 4, 26, 44, 2, '#e0564c'); rect(c, 4, 26, 2, 8, '#f1ead8');
      rect(c, 54, 16, 11, 18, '#f1eee6'); rect(c, 66, 16, 11, 18, '#e5e1d6'); rect(c, 54, 24, 23, 1, '#bdb8aa');
      /* the bins of medicine and first aid, and the red kit bag */
      rect(c, 3, 50, 24, 22, '#b9c7c9'); rect(c, 3, 50, 24, 3, '#f1f1ec'); rect(c, 6, 58, 6, 10, '#e8914a'); rect(c, 14, 56, 5, 12, '#f1f1ec'); rect(c, 20, 60, 4, 8, '#5f8fc9');
      rect(c, 30, 52, 22, 20, '#a9b9bb'); rect(c, 30, 52, 22, 3, '#f1f1ec'); rect(c, 33, 60, 5, 8, '#f1f1ec'); rect(c, 40, 58, 7, 10, '#d95f55');
      rect(c, 55, 54, 22, 18, '#c2362f'); rect(c, 55, 54, 22, 2, '#8f2018'); rect(c, 64, 59, 4, 10, '#f6efe6'); rect(c, 61, 62, 10, 4, '#f6efe6');
      /* board games in a stack, foil and wrap in their long boxes */
      var games = ['#3f6fb5', '#d9a43a', '#b9453a', '#4f8f5a', '#7a4f9a'];
      for (i = 0; i < 5; i++) { rect(c, 3 + (i % 2), 78 + i * 6, 40 - (i % 3) * 3, 5, games[i]); rect(c, 3 + (i % 2), 78 + i * 6, 40 - (i % 3) * 3, 1, '#f1ead8'); }
      rect(c, 48, 96, 30, 5, '#3a5fa8'); rect(c, 48, 102, 30, 5, '#c9c4b6'); rect(c, 50, 90, 26, 5, '#d0b04a');
      /* the jugs: bleach white with a blue cap, the purple cleaner; sponges */
      rect(c, 5, 120, 14, 22, '#f1f1ec'); rect(c, 9, 115, 6, 5, '#3f6fb5'); rect(c, 16, 124, 3, 10, '#cfcfc6');
      rect(c, 23, 118, 14, 24, '#7a3fa8'); rect(c, 27, 113, 6, 5, '#5a2a82'); rect(c, 25, 126, 10, 8, '#c9a2e6');
      rect(c, 42, 134, 12, 8, '#e6d14a'); rect(c, 42, 134, 12, 2, '#4f8f5a'); rect(c, 57, 130, 18, 12, '#e9e5da'); rect(c, 57, 136, 18, 1, '#b9b4a6');
      /* the floor of it: the vacuum, and the green-handled mop against the side */
      rect(c, 6, 150, 20, 30, '#34343a'); rect(c, 10, 146, 12, 6, '#55555c'); rect(c, 12, 158, 8, 12, '#8f2018'); rect(c, 4, 178, 26, 5, '#222226');
      rect(c, 58, 44, 2, 128, '#5fae5a'); rect(c, 60, 44, 1, 128, '#3f7f3f'); rect(c, 50, 170, 20, 10, '#d9d6cb'); rect(c, 50, 170, 20, 2, '#f6f4ec');
      for (i = 0; i < 5; i++) rect(c, 51 + i * 4, 172, 1, 8, '#a8a498');
      /* the hall's light gets a little way in */
      rect(c, 0, Hh - 3, W, 3, H.oak);
    });
  }

  /* THE KITCHEN, past the hall's open end (IMG_0605): the island with
     its cooktop and the red pot, the steel hood coming down out of the
     ceiling, the steel fridge shingled in photographs, cream cabinets,
     the wall oven, the oak going on. Brighter than the hall. */
  var END_W = 150, KITCHEN_W = 430;
  function bakeKitchen() {
    return sprite(KITCHEN_W, LANE, function (c, W, Hh) {
      var i, r = mulberry32(445), fl = Hh - 10;
      ramp(c, 0, 0, W, Hh, '#e9e3d2', '#d9d2bf');
      rect(c, 0, 0, W, 5, '#f4f1e8'); rect(c, 0, 5, W, 1, '#c9c3b2');                     /* the kitchen's own crown */
      /* the back run: uppers, the tiled splash, the counter, lowers */
      function cab(x, y, w, h) {
        rect(c, x, y, w, h, '#e6dfcc'); rect(c, x, y, w, 1, '#f4efe2'); rect(c, x + w - 1, y, 1, h, '#bdb5a0'); rect(c, x, y + h - 1, w, 1, '#bdb5a0');
        rect(c, x + 3, y + 3, w - 6, h - 6, '#dcd4bf'); rect(c, x + 4, y + 4, w - 8, h - 8, '#e6dfcc');
      }
      for (i = 0; i < 9; i++) if (i !== 3 && i !== 4) cab(4 + i * 48, 34, 46, 62);
      rect(c, 0, 96, W, 30, '#cfc9ba'); for (i = 100; i < 126; i += 5) rect(c, 0, i, W, 1, '#bdb7a8');
      rect(c, 0, 126, W, 4, '#f4f2ec'); rect(c, 0, 130, W, 1, '#aaa597');
      for (i = 0; i < 9; i++) { cab(4 + i * 48, 131, 46, fl - 131); rect(c, 24 + i * 48, 138, 8, 1, '#8d8f8f'); }
      /* the fridge: tall steel, a seam, long handles, his photographs on it */
      rect(c, 150, 30, 86, fl - 30, '#b9bec2'); rect(c, 150, 30, 86, 2, '#e0e4e6'); rect(c, 192, 32, 2, 100, '#7d858b'); rect(c, 150, 132, 86, 2, '#7d858b');
      rect(c, 187, 60, 2, 56, '#dfe3e5'); rect(c, 197, 60, 2, 56, '#dfe3e5'); rect(c, 233, 30, 3, fl - 30, '#8d959b');
      var mag = ['#d95f55', '#3f6fb5', '#e6c14a', '#4f8f5a', '#f1f1ec', '#7a4f9a', '#e8914a', '#2f2f36'];
      for (i = 0; i < 22; i++) { var mx = 153 + ((r() * 30) | 0), my = 62 + ((r() * 52) | 0); rect(c, mx, my, 5, 6, mag[i % 8]); rect(c, mx, my, 5, 1, '#f6f3ea'); }
      rect(c, 202, 70, 12, 14, '#f1f1ec'); rect(c, 204, 73, 8, 8, '#8a5fb0'); rect(c, 216, 96, 12, 9, '#f6efe6'); rect(c, 218, 98, 6, 4, '#7fb04a');
      /* a microwave in the uppers, the wall oven under it */
      rect(c, 290, 60, 50, 30, '#2a2a30'); rect(c, 292, 62, 36, 26, '#15151a'); rect(c, 330, 64, 8, 22, '#8d959b');
      /* things on the back counter */
      rect(c, 60, 108, 10, 18, '#2f2f36'); rect(c, 74, 114, 8, 12, '#b9bec2'); rect(c, 360, 112, 14, 14, '#2f2f36'); rect(c, 380, 116, 9, 10, '#e6dfcc');
      /* THE ISLAND, nearer: white top, cream body, the black oven, the hood over it */
      rect(c, 262, 0, 26, 64, '#aeb4b8'); rect(c, 262, 0, 3, 64, '#d6dadc'); rect(c, 285, 0, 3, 64, '#7d858b'); rect(c, 270, 14, 8, 3, '#7d858b');
      rect(c, 232, 64, 86, 4, '#c9ced3'); rect(c, 226, 68, 98, 3, '#dfeaea'); rect(c, 226, 71, 98, 1, '#8d959b');
      rect(c, 196, 132, 170, 5, '#fbfaf6'); rect(c, 196, 137, 170, 1, '#aaa597'); rect(c, 200, 138, 162, fl - 138, '#e2dbc8');
      rect(c, 200, 138, 162, 2, '#c9c1ac');
      rect(c, 250, 142, 50, fl - 146, '#1d1d22'); rect(c, 254, 150, 42, 26, '#0e0e12'); rect(c, 254, 145, 42, 2, '#8d959b'); rect(c, 256, 152, 20, 1, '#3a3a44');
      for (i = 0; i < 3; i++) { rect(c, 206, 144 + i * 20, 38, 17, '#d6ceb8'); rect(c, 220, 151 + i * 20, 10, 1, '#8d8f8f'); rect(c, 306, 144 + i * 20, 50, 17, '#d6ceb8'); rect(c, 326, 151 + i * 20, 10, 1, '#8d8f8f'); }
      rect(c, 258, 131, 34, 1, '#1d1d22');                                               /* the cooktop's glass */
      rect(c, 214, 122, 20, 10, '#b9302a'); rect(c, 212, 122, 24, 2, '#d9483f'); rect(c, 221, 119, 6, 3, '#1d1d22'); rect(c, 210, 125, 3, 2, '#8f2018'); rect(c, 235, 125, 3, 2, '#8f2018');
      rect(c, 330, 120, 5, 12, '#dfeaea'); dot(c, 331, 122, '#ffffff');                  /* a glass left out */
      /* the ZZ plant on the island's end */
      rect(c, 172, 118, 12, 14, '#2f2f36');
      for (i = 0; i < 7; i++) { var ax = 178 + (i - 3) * 5; rect(c, ax, 96 + Math.abs(i - 3) * 5, 2, 24 - Math.abs(i - 3) * 5, '#3f7f3f'); rect(c, ax - 2, 98 + Math.abs(i - 3) * 5, 6, 3, '#5fa64f'); rect(c, ax - 2, 106 + Math.abs(i - 3) * 5, 6, 3, '#4f8f45'); }
      /* the oak, going on, and the two black mats */
      rect(c, 0, fl, W, 10, H.oak); rect(c, 0, fl, W, 1, H.oakDark);
      for (i = 0; i < 30; i++) rect(c, (r() * W) | 0, fl + 2 + ((r() * 7) | 0), 10 + ((r() * 30) | 0), 1, H.oakGrain);
      rect(c, 236, fl + 3, 60, 4, '#2a2a30'); rect(c, 380, fl + 5, 40, 4, '#2a2a30');
    });
  }

  /* ================================================== BAKING: THE SLAB

     Rows 242..263 and rows 2..23 are THE SAME 22 ROWS: the floor you fall
     through and the ceiling you come out of, in section - oak boards, the
     subfloor's line, joists in the dark between, drywall, the crown. One
     tile, drawn twice, a ring apart. */
  var SLAB_W = 360, SLAB_H = 22;
  function bakeSlab() {
    return sprite(SLAB_W, SLAB_H, function (c, W) {
      var r = mulberry32(911), i;
      /* THE OAK, edge-on and lit: nine rows of the room's own boards */
      rect(c, 0, 0, W, 9, P.oak); rect(c, 0, 0, W, 1, P.oakHi); rect(c, 0, 1, W, 1, mix(P.oak, P.oakHi, 0.5));
      for (i = 0; i < 90; i++) rect(c, (r() * W) | 0, 2 + ((r() * 6) | 0), 5 + ((r() * 16) | 0), 1, P.oakGrain);
      for (i = 0; i < W; i += 72) rect(c, i + 30 + (hash(i) % 20), 0, 1, 9, P.oakDark);          /* where two boards butt */
      rect(c, 0, 8, W, 1, P.oakDark);
      /* the dark between this floor and the ceiling under it, a joist's end now and then */
      rect(c, 0, 9, W, 4, P.cavity); rect(c, 0, 9, W, 1, P.cavityDeep);
      for (i = 0; i < W; i += 36) { rect(c, i + 6, 10, 5, 3, P.joist); rect(c, i + 10, 10, 1, 3, P.joistShade); }
      rect(c, 0, 13, W, 1, P.drywall);
      /* the crown of the hall below, and the top of its wall, lit by its can */
      rect(c, 0, 14, W, 1, P.white); rect(c, 0, 15, W, 1, P.whiteShade); rect(c, 0, 16, W, 2, P.white);
      rect(c, 0, 18, W, 1, P.whiteShade); rect(c, 0, 19, W, 1, P.whiteLine);
      rect(c, 0, 20, W, 2, P.wallLit);
    });
  }

  /* ================================================== BAKING: THE PLANKS */

  /* The standing half: a pier of wainscot, 34 wide. One panel's worth,
     tiled down from under its cap. */
  function bakeWainCol() {
    return sprite(34, 60, function (c) {
      rect(c, 0, 0, 34, 60, P.white);
      rect(c, 5, 5, 24, 51, P.whiteShade); rect(c, 6, 7, 22, 48, mix(P.white, P.whiteShade, 0.5));
      rect(c, 5, 5, 24, 1, P.whiteLine); rect(c, 5, 5, 1, 51, P.whiteLine); rect(c, 6, 55, 23, 1, '#ffffff');
      rect(c, 0, 0, 1, 60, P.outline); rect(c, 33, 0, 1, 60, P.outline); rect(c, 31, 0, 2, 60, P.whiteShade);
    });
  }
  /* The hanging half: a strip of five-panel door, tiled up from its cap */
  function bakeDoorCol() {
    return sprite(34, 35, function (c) {
      rect(c, 0, 0, 34, 35, P.white);
      rect(c, 5, 0, 24, 28, P.whiteShade); rect(c, 6, 2, 22, 25, mix(P.white, P.whiteShade, 0.5));
      rect(c, 5, 0, 24, 1, P.whiteLine); rect(c, 5, 0, 1, 28, P.whiteLine); rect(c, 6, 27, 23, 1, '#ffffff');
      rect(c, 0, 0, 1, 35, P.outline); rect(c, 33, 0, 1, 35, P.outline); rect(c, 31, 0, 2, 35, P.whiteShade);
    });
  }
  /* the two caps, 42 x 9: the wainscot's ledge, and a door's bottom rail with its black lever */
  function bakeCapRail() {
    return sprite(42, 9, function (c) {
      rect(c, 0, 0, 42, 4, '#ffffff'); rect(c, 0, 3, 42, 1, P.whiteShade); rect(c, 0, 0, 42, 1, P.outline);
      rect(c, 0, 0, 1, 4, P.outline); rect(c, 41, 0, 1, 4, P.outline); rect(c, 0, 4, 42, 1, P.outline);
      rect(c, 4, 5, 34, 4, P.white); rect(c, 4, 5, 1, 4, P.outline); rect(c, 37, 5, 1, 4, P.outline); rect(c, 5, 5, 32, 1, P.whiteShade);
      rect(c, 1, 5, 3, 2, 'rgba(60,54,44,0.35)'); rect(c, 38, 5, 3, 2, 'rgba(60,54,44,0.35)');
    });
  }
  function bakeCapDoor() {
    return sprite(42, 9, function (c) {
      rect(c, 4, 0, 34, 4, P.white); rect(c, 4, 0, 1, 4, P.outline); rect(c, 37, 0, 1, 4, P.outline);
      rect(c, 0, 4, 42, 5, '#ffffff'); rect(c, 0, 4, 42, 1, P.outline); rect(c, 0, 8, 42, 1, P.outline);
      rect(c, 0, 4, 1, 5, P.outline); rect(c, 41, 0 + 4, 1, 5, P.outline); rect(c, 1, 7, 40, 1, P.whiteShade);
      rect(c, 8, 1, 4, 4, P.iron); rect(c, 10, 2, 10, 2, P.iron); rect(c, 18, 3, 2, 2, P.iron); dot(c, 12, 2, P.ironSheen);
    });
  }

  /* ================================================== BAKING: LOOSE THINGS */
  function disc(c, cx, cy, rows, col) { for (var i = 0; i < rows.length; i++) rect(c, cx - rows[i], cy - ((rows.length - 1) >> 1) + i, rows[i] * 2 + 1, 1, col); }
  function bakeBall() {
    return sprite(13, 13, function (c) {
      disc(c, 6, 6, [2, 4, 5, 6, 6, 6, 6, 6, 6, 6, 5, 4, 2], '#3a2e08'); disc(c, 6, 6, [2, 3, 4, 5, 5, 5, 5, 5, 4, 3, 2], P.ball);
      rect(c, 7, 7, 3, 3, P.ballShade); rect(c, 5, 9, 4, 1, P.ballShade); rect(c, 3, 3, 3, 2, P.ballHi); dot(c, 3, 5, P.ballHi);
    });
  }
  /* the rubber wedge, tumbling: eight frames turned at bake time */
  function bakeWedge() {
    var out = [], base = sprite(21, 21, function (c) {
      for (var i = 0; i < 9; i++) rect(c, 2, 6 + i, 3 + i * 2, 1, P.wedge);
      rect(c, 2, 15, 18, 1, '#060608'); rect(c, 3, 8, 2, 1, P.wedgeHi); rect(c, 4, 11, 6, 1, P.wedgeHi); rect(c, 5, 13, 10, 1, '#34343c');
      rect(c, 1, 6, 1, 10, '#060608');
    });
    for (var f = 0; f < 8; f++) {
      var t = makeCanvas(21, 21);
      t.ctx.translate(10.5, 10.5); t.ctx.rotate(f * TAU / 8); t.ctx.drawImage(base.canvas, -10.5, -10.5);
      out.push(t);
    }
    return out;
  }
  function bakeAirPlant() {
    return sprite(15, 13, function (c) {
      var L = [[7, 0, 1, 7], [5, 2, 1, 6], [9, 2, 1, 6], [3, 4, 1, 5], [11, 4, 1, 5], [1, 7, 2, 1], [12, 7, 2, 1], [2, 6, 1, 1], [12, 6, 1, 1]];
      for (var i = 0; i < L.length; i++) rect(c, L[i][0], L[i][1], L[i][2], L[i][3], i % 2 ? P.plant : P.plantHi);
      rect(c, 4, 8, 7, 3, P.plant); rect(c, 5, 10, 5, 2, P.plantDeep); rect(c, 6, 8, 3, 1, P.plantHi); rect(c, 6, 12, 3, 1, '#8a7a5c');
    });
  }
  function bakeHolder(gold) { return sprite(13, 24, function (c) { paintHolder(c, 0, 0, 0, gold); }); }

  /* ---- build(): once, at boot */
  function build() {
    if (T.wall) return;
    var i;
    T.wall = bakeWall();
    T.slab = bakeSlab();
    T.casing = bakeCasing(DOOR_W);
    T.casingCloset = bakeCasing(80);
    T.leaf = [sprite(DOOR_W, DOOR_H, function (c) { paintLeaf(c, 0, 0, DOOR_W, DOOR_H, { lev: 'l', bolt: true }); }),
              sprite(DOOR_W, DOOR_H, function (c) { paintLeaf(c, 0, 0, DOOR_W, DOOR_H, { lev: 'l' }); })];
    T.swing = [bakeSwing(T.leaf[0], 8), bakeSwing(T.leaf[1], 8)];
    T.fold = [bakeSwing(sprite(40, DOOR_H, function (c) { paintLeaf(c, 0, 0, 40, DOOR_H, { knob: 'r', stile: 6 }); }), 8),
              bakeSwing(sprite(40, DOOR_H, function (c) { paintLeaf(c, 0, 0, 40, DOOR_H, { knob: 'l', stile: 6 }); }), 8)];
    T.thermo = {}; for (i = 0; i < READS.length; i++) if (!T.thermo[READS[i]]) T.thermo[READS[i]] = bakeThermo(READS[i], false);
    T.thermoHot = bakeThermo(99, true);
    T.sign = [bakeSign('ON AIR'), bakeSign('NO AIR')];
    T.print = []; for (i = 0; i < WORDS.length; i++) T.print.push(bakePrint(WORDS[i]));
    T.holders = sprite(105, 24, function (c) { paintHolder(c, 0, 0, 0); paintHolder(c, 92, 0, 1); });
    T.register = bakeRegister();
    T.swtch = sprite(7, 11, function (c) { rect(c, 0, 0, 7, 11, P.wainHi); rect(c, 0, 10, 7, 1, P.wainLine); rect(c, 6, 0, 1, 11, P.wainShade); rect(c, 2, 2, 3, 7, P.wain); rect(c, 2, 2, 3, 3, '#ffffff'); rect(c, 2, 8, 3, 1, P.wainLine); });
    T.bath = bakeBath(); T.jungle = bakeJungle(); T.lab = bakeLab(); T.yellow = bakeYellow();
    T.labLit = []; for (i = 0; i < LEDS.length; i++) T.labLit.push(bakeLabLit(T.lab, LEDS[i]));
    T.closet = bakeCloset(80); T.kitchen = bakeKitchen();
    T.wainCol = bakeWainCol(); T.doorCol = bakeDoorCol(); T.capRail = bakeCapRail(); T.capDoor = bakeCapDoor();
    T.ball = bakeBall(); T.wedge = bakeWedge(); T.airPlant = bakeAirPlant();
    T.brass = bakeHolder(true);
  }

  /* ================================================== DRAWING: THE WALL */

  /* how far open a door is, 0..1, from where it stands on the screen and
     nothing else: so a paused hall holds still, a rewound one swings back,
     and every door opens in the same place */
  function openAt(dx, shutX) {
    if (dx >= OPEN_X) return 0;
    if (dx > OPEN_X - SWING) return (OPEN_X - dx) / SWING;
    if (dx > shutX) return 1;
    if (dx > shutX - SWING) return (dx - (shutX - SWING)) / SWING;
    return 0;
  }
  function easeS(k) { return k * k * (3 - 2 * k); }
  function wallOff(scroll) { return Math.round(scroll * PAR); }
  /* slot m's centre on screen */
  function slotX(m, wo) { return m * SLOT + SLOT / 2 + OFF - wo; }
  /* where slot m's opening is centred, and what stands in it */
  function doorX(m, wo) { return slotX(m, wo) + (KIND[wrap(m, HALL)] === 'closet' ? -20 : 0); }

  function drawView(ctx, tile, x, y, w, h, dx) {
    var sx = clamp(Math.round((dx - 20) * VIEW_K), 0, tile.w - w);
    ctx.drawImage(tile.canvas, sx, 0, w, h, x, y, w, h);
  }

  function drawSlot(ctx, m, wo, hum) {
    var kind = KIND[wrap(m, HALL)], lap = Math.floor(m / HALL), cx = slotX(m, wo), dx = doorX(m, wo), o, f, x;
    if (cx < -260 || cx > VW + 260) return;
    if (kind === 'end') {
      /* THE OPEN END: the wall stops, the kitchen is there, the wall begins again */
      x = cx - END_W / 2;
      var sx = clamp(Math.round((x + END_W) * VIEW_K), 0, KITCHEN_W - END_W);
      ctx.drawImage(T.kitchen.canvas, sx, 0, END_W, LANE, x, CEIL, END_W, LANE);
      rect(ctx, x - 3, CEIL, 3, LANE, P.wallShade); rect(ctx, x - 3, CAP_Y - 1, 3, FLOOR - CAP_Y + 1, P.wainShade); rect(ctx, x - 4, CAP_Y - 1, 5, 3, P.wainHi);
      rect(ctx, x + END_W, CEIL, 3, LANE, P.wallLit); rect(ctx, x + END_W, CAP_Y - 1, 3, FLOOR - CAP_Y + 1, P.wainHi); rect(ctx, x + END_W - 1, CAP_Y - 1, 5, 3, P.wainHi);
      Tint.rect(ctx, x, CEIL, 5, LANE, P.void, 3);
      return;
    }
    if (kind === 'closet') {
      x = dx - 40;
      o = easeS(openAt(dx, SHUT_X));
      f = Math.round(o * 8);
      if (f > 0) ctx.drawImage(T.closet.canvas, x, DOOR_Y);
      var l = T.fold[0][f], r = T.fold[1][f];
      ctx.drawImage(l.canvas, x, DOOR_Y);
      ctx.drawImage(r.canvas, x + 80 - r.w, DOOR_Y);
      if (f === 0) rect(ctx, x + 40, DOOR_Y, 1, DOOR_H, P.leafLine);
      ctx.drawImage(T.casingCloset.canvas, x - 5, DOOR_Y - 5);
      ctx.drawImage(T.register.canvas, cx + 36, FLOOR - 37);
      return;
    }
    /* A DOOR. The room first, then the leaf swung as far as it is, then the casing. */
    x = dx - DOOR_W / 2;
    var isHum = hum === m;
    o = easeS(openAt(dx, isHum ? HUM_SHUT : SHUT_X));
    f = Math.round(o * 8);
    if (f > 0) {
      var led = LEDS[wrap(lap, LEDS.length)];
      var view = isHum ? T.yellow : kind === 'lab' ? T.labLit[wrap(lap, LEDS.length)] : kind === 'jungle' ? T.jungle : T.bath;
      drawView(ctx, view, x, DOOR_Y, DOOR_W, DOOR_H, dx);
      /* what the room is lit with comes a little way out of the doorway */
      var spill = isHum ? P.yellowLit : kind === 'lab' ? led : kind === 'jungle' ? '#ffd07a' : H.ledGlow;
      if (o > 0.05) {
        /* a column at a time, falling off with the square of the distance: no edge to see */
        var ga0 = ctx.globalAlpha, sc;
        ctx.fillStyle = spill;
        for (sc = 0; sc < 30; sc++) {
          ctx.globalAlpha = ga0 * 0.26 * o * (1 - sc / 30) * (1 - sc / 30);
          ctx.fillRect(x - 6 - sc, DOOR_Y - 5, 1, DOOR_H + 5); ctx.fillRect(x + DOOR_W + 5 + sc, DOOR_Y - 5, 1, DOOR_H + 5);
        }
        ctx.globalAlpha = ga0;
      }
      Tint.rect(ctx, x, DOOR_Y, 4, DOOR_H, P.void, 4);        /* the jamb's depth */
    }
    var lf = T.swing[kind === 'lab' ? 0 : 1][f];
    ctx.drawImage(lf.canvas, x + DOOR_W - lf.w, DOOR_Y);
    ctx.drawImage(T.casing.canvas, x - 5, DOOR_Y - 5);
    /* three hinges on the jamb it swings from */
    for (var i = 0; i < 3; i++) rect(ctx, x + DOOR_W, DOOR_Y + 14 + i * 76, 2, 6, kind === 'lab' ? P.nickel : P.iron);
    if (kind === 'lab') {
      /* the hall's own wall, as photographed: thermostat, switch, the door
         under its sign, and the print past it between its two holders */
      var read = READS[wrap(lap, READS.length)];
      ctx.drawImage(T.thermo[read].canvas, cx - 107, 100);
      ctx.drawImage(T.swtch.canvas, cx - 52, 138);
      ctx.drawImage(T.sign[wrap(lap, 4) === 3 ? 1 : 0].canvas, cx - 16, DOOR_Y - 19);
      Tint.rect(ctx, cx - 18, DOOR_Y - 21, 36, 17, P.red, 2);
      var px = cx + SLOT / 2 - 29;
      ctx.drawImage(T.print[clamp(lap, 0, WORDS.length - 1)].canvas, px, 72);
      ctx.drawImage(T.holders.canvas, px - 23, 92);
    }
  }

  var seen = { obstacles: null, run: null, scroll: 0 };       /* this frame's, for the later draws only */

  function drawWall(ctx, scroll, hum) {
    var wo = wallOff(scroll);
    tileX(ctx, T.wall.canvas, wo - OFF, CEIL);
    var m0 = Math.floor((wo - OFF - 260) / SLOT), m1 = Math.floor((wo - OFF + VW + 260) / SLOT);
    for (var m = m0; m <= m1; m++) drawSlot(ctx, m, wo, hum);
  }

  function drawBackdrop(ctx, scroll, obstacles, run) {
    seen.obstacles = obstacles || null; seen.run = run || null; seen.scroll = scroll;
    var L = run && run.ledger;
    drawWall(ctx, scroll, L && L.humSlot !== undefined ? L.humSlot : null);
    if (HallBath.warmLight) HallBath.warmLight(ctx, 1);          /* the room's evening, over wall and furniture, under the planks */
  }

  /* THE TWO BANDS. Rows 0..1 are the foot of the baseboard of the hall
     above; rows 264..269 the top of the wall of the hall below. */
  function ripple(ctx, y) {
    var L = seen.run && seen.run.ledger;
    if (!L || !(L.ripT > 0)) return;
    var k = 1 - L.ripT / 0.45, d = Math.round(6 + k * 46), w = Math.max(2, Math.round(10 * (1 - k))), x = Math.round(L.ripX);
    rect(ctx, x - d - w, y, w, 1, '#ffffff'); rect(ctx, x + d, y, w, 1, '#ffffff');
    if (k < 0.4) rect(ctx, x - d, y, d * 2, 1, P.oakHi);
  }
  function drawCeiling(ctx, scroll) {
    rect(ctx, 0, 0, VW, 2, P.wainShade); rect(ctx, 0, 0, VW, 1, P.wain);
    tileX(ctx, T.slab.canvas, scroll, 2);
    ripple(ctx, 2); ripple(ctx, 21);
  }
  function drawFloor(ctx, scroll) {
    tileX(ctx, T.slab.canvas, scroll, FLOOR);
    rect(ctx, 0, FLOOR + SLAB_H, VW, VH - FLOOR - SLAB_H, P.wallLit);
    ripple(ctx, FLOOR); ripple(ctx, FLOOR + 19);
    /* whatever is going through the boards is in front of them */
    var obs = seen.obstacles;
    if (obs) for (var i = 0; i < obs.length; i++) {
      var ob = obs[i];
      if (ob.type === 'pillar' && ob.seam) drawSeamDoor(ctx, ob, true);
    }
  }

  /* ================================================== THE PLANKS */

  /* THE ONE GEOMETRY, read by the draw and the boxes alike, live.
     An ordinary plank: its gap's top row (the engine's gapY, plus the
     drift once planks drift, held off both ends).
     A seam door: the row its leaf starts at and how long it is. The
     engine's gapY/gapH on a seam door are its WIDER opening (so NERVE, the
     aura and the wave have a real gap to read) - the one under it if
     `low`, else the one over it - and `up` is the other opening's height. The leaf lives on the ring: y0 is in EDGE..EDGE+RING. */
  function driftOf(ob) { return ob.sl ? Math.round(ob.sl * (DRIFT_X - ob.x)) : 0; }
  function gapTop(ob) {
    return clamp(ob.gapY + driftOf(ob), CEIL + 12, Math.max(CEIL + 12, FLOOR - 12 - ob.gapH));
  }
  function leafLen(ob) { return Math.max(20, LANE - (ob.gapH + ob.up)); }
  function leafTop(ob) {
    var top = ob.low ? ob.gapY - leafLen(ob) : ob.gapY + ob.gapH;
    return EDGE + wrap(top + driftOf(ob) - EDGE, RING);
  }

  function columnDown(ctx, tile, x, y, h) {                   /* tiled down from y */
    for (var o = 0; o < h; o += tile.h) {
      var hh = Math.min(tile.h, h - o);
      ctx.drawImage(tile.canvas, 0, 0, tile.w, hh, x, y + o, tile.w, hh);
    }
  }
  function columnUp(ctx, tile, x, yBottom, h) {               /* tiled up from yBottom */
    for (var o = 0; o < h; o += tile.h) {
      var hh = Math.min(tile.h, h - o);
      ctx.drawImage(tile.canvas, 0, tile.h - hh, tile.w, hh, x, yBottom - o - hh, tile.w, hh);
    }
  }

  function drawPlank(ctx, x, top, bot) {
    var topH = top - 9 - CEIL, botH = FLOOR - (bot + 9);
    /* the shadow each half throws on the wall behind: a hard edge and a soft one */
    Tint.rect(ctx, x + 34, CEIL, 3, Math.max(0, top - CEIL), P.void, 6); Tint.rect(ctx, x + 37, CEIL, 5, Math.max(0, top - CEIL), P.void, 3);
    Tint.rect(ctx, x + 34, bot + 9, 3, Math.max(0, botH), P.void, 6); Tint.rect(ctx, x + 37, bot + 9, 5, Math.max(0, botH), P.void, 3);
    Tint.rect(ctx, x - 2, CEIL, 2, Math.max(0, top - CEIL), P.void, 3); Tint.rect(ctx, x - 2, bot + 9, 2, Math.max(0, botH), P.void, 3);
    if (topH > 0) columnUp(ctx, T.doorCol, x, top - 9, topH);
    ctx.drawImage(T.capDoor.canvas, x - 4, top - 9);
    ctx.drawImage(T.capRail.canvas, x - 4, bot);
    if (botH > 0) {
      columnDown(ctx, T.wainCol, x, bot + 9, botH);
      rect(ctx, x, FLOOR - 9, 34, 1, P.whiteLine); rect(ctx, x + 1, FLOOR - 8, 32, 1, '#ffffff');   /* its baseboard foot */
    }
  }

  /* one leaf, x..x+34 by y..y+len, wherever on the ring it has got to */
  function paintSeamLeaf(ctx, x, y, len) {
    rect(ctx, x, y, 34, len, P.white);
    var n = 5, st = 6, ph = (len - st * (n + 1)) / n, i;
    for (i = 0; i < n; i++) {
      var py = Math.round(y + st + i * (ph + st)), pb = Math.round(y + st + i * (ph + st) + ph);
      rect(ctx, x + 6, py, 22, pb - py, P.whiteShade);
      rect(ctx, x + 7, py + 1, 20, pb - py - 2, '#e9e6da');
      rect(ctx, x + 6, py, 22, 1, P.whiteLine); rect(ctx, x + 6, py, 1, pb - py, P.whiteLine);
    }
    rect(ctx, x, y, 34, 1, P.outline); rect(ctx, x, y + len - 1, 34, 1, P.outline);
    rect(ctx, x, y, 1, len, P.outline); rect(ctx, x + 33, y, 1, len, P.outline);
    /* the black lever, and three hinges on the far edge */
    var ly = y + Math.round(len * 0.56);
    rect(ctx, x + 2, ly - 2, 4, 5, P.iron); rect(ctx, x - 5, ly, 9, 2, P.iron); rect(ctx, x - 5, ly + 1, 2, 2, P.iron); dot(ctx, x + 3, ly - 1, P.ironSheen);
    for (i = 0; i < 3; i++) rect(ctx, x + 33, y + 8 + Math.round(i * (len - 22) / 2), 2, 6, P.iron);
  }
  /* A seam door is drawn at every place the ring puts it on the screen.
     `front` is the pass made after the floor band, for the part of it
     going through the boards. */
  function drawSeamDoor(ctx, ob, front) {
    var x = Math.round(ob.x);
    if (x > VW + 60 || x + 40 < 0) return;
    var y0 = leafTop(ob), len = leafLen(ob), k;
    for (k = -1; k <= 1; k++) {
      var y = y0 + k * RING;
      if (y + len <= 0 || y >= VH) continue;
      if (front) { if (y + len > FLOOR) paintSeamLeaf(ctx, x, y, len); continue; }
      /* its soft shadow on the wall behind, a little down and across */
      Tint.rect(ctx, x + 5, Math.max(CEIL, y + 6), 34, Math.min(FLOOR, y + 6 + len) - Math.max(CEIL, y + 6), P.void, 5);
      paintSeamLeaf(ctx, x, y, len);
    }
    if (!front && ob.first) {
      /* the first one of a run says how: chalked beside it, down and up */
      var ga = ctx.globalAlpha, cx0 = x - 28, i2;
      ctx.globalAlpha = ga * 0.85;
      for (i2 = 0; i2 < 5; i2++) { rect(ctx, cx0 - 4 + i2, FLOOR - 12 + i2, 9 - i2 * 2, 1, P.chalk); rect(ctx, cx0 - 4 + i2, CEIL + 11 - i2, 9 - i2 * 2, 1, P.chalk); }
      for (i2 = 0; i2 < 5; i2++) { rect(ctx, cx0, FLOOR - 16 - i2 * 5, 1, 3, P.chalk); rect(ctx, cx0, CEIL + 13 + i2 * 5, 1, 3, P.chalk); }
      ctx.globalAlpha = ga * 0.5;
      rect(ctx, cx0 - 6, FLOOR - 13, 1, 1, P.chalk); rect(ctx, cx0 + 6, FLOOR - 9, 2, 1, P.chalk); rect(ctx, cx0 - 5, CEIL + 13, 2, 1, P.chalk);
      ctx.globalAlpha = ga;
    }
  }

  function drawPillar(ctx, ob) {
    if (ob.seam) { drawSeamDoor(ctx, ob, false); return; }
    var x = Math.round(ob.x);
    if (x > VW + 8 || x + 42 < 0) return;
    var top = gapTop(ob);
    drawPlank(ctx, x, top, top + ob.gapH);
  }

  /* ================================================== LOOSE THINGS */
  function kindOf(ob) {
    if (ob.gold) return 'brass';
    if (ob.spicy) return 'thermo';
    if (ob.sour) return 'lime';
    if (ob.whirl) return 'spin';
    return ob.kind === 1 ? 'wedge' : 'ball';
  }
  var BOX = { ball: [-5, -5, 11, 11], wedge: [-7, -5, 14, 10], thermo: [-6, -6, 12, 12], brass: [-6, -11, 12, 22],
              lime: [-5, -5, 10, 10], spin: [-6, -5, 12, 10] };

  function paintDrop(ctx, ob, x, y) {
    var kind = kindOf(ob), age = ob.age || 0, pulse = 0.72 + 0.28 * Math.sin(age * 2.6), f;
    if (kind === 'ball' || kind === 'wedge') {
      /* its trail says how many times it has been round: longer every lap */
      var tl = 6 + 5 * (ob.laps || 0);
      Tint.rect(ctx, x - 1, y - 6 - tl, 3, tl, kind === 'ball' ? P.ballHi : P.void, 5); Tint.rect(ctx, x, y - 6 - tl - 4, 1, 4, kind === 'ball' ? P.ballHi : P.void, 3);
      if (kind === 'ball') ctx.drawImage(T.ball.canvas, x - 6, y - 6);
      else { f = T.wedge[Math.floor(wrap(ob.spin || 0, TAU) / TAU * 8) % 8]; ctx.drawImage(f.canvas, x - 10, y - 10); }
      return;
    }
    if (kind === 'thermo') {
      glow(ctx, x, y, Math.round(16 + pulse * 6), 'rgba(' + FX.glowCore + ',' + (0.5 * pulse).toFixed(3) + ')',
           'rgba(' + FX.glowEdge + ',' + (0.24 * pulse).toFixed(3) + ')', 'rgba(184,77,18,0)');
      ctx.drawImage(T.thermoHot.canvas, x - 7, y - 7);
      return;
    }
    if (kind === 'brass') {
      glow(ctx, x, y, Math.round(15 + pulse * 4), 'rgba(242,207,106,' + (0.45 * pulse).toFixed(3) + ')',
           'rgba(224,176,74,' + (0.2 * pulse).toFixed(3) + ')', 'rgba(224,176,74,0)');
      ctx.drawImage(T.brass.canvas, x - 6, y - 12);
      dot(ctx, x - 8 + Math.round(4 * Math.sin(age * 3)), y - 10, P.brassHi); dot(ctx, x + 8, y + Math.round(6 * Math.sin(age * 2.2)), '#ffffff');
      return;
    }
    if (kind === 'lime') {
      /* a crow's gift, here: the ball gone green and sharp */
      glow(ctx, x, y, Math.round(14 + pulse * 4), 'rgba(242,214,110,' + (0.42 * pulse).toFixed(3) + ')',
           'rgba(150,200,90,' + (0.2 * pulse).toFixed(3) + ')', 'rgba(60,120,40,0)');
      ctx.drawImage(T.ball.canvas, x - 6, y - 6); Tint.rect(ctx, x - 4, y - 4, 9, 9, '#5fd04a', 7);
      return;
    }
    glow(ctx, x, y, Math.round(16 + pulse * 5), 'rgba(230,179,255,' + (0.46 * pulse).toFixed(3) + ')',
         'rgba(176,97,240,' + (0.22 * pulse).toFixed(3) + ')', 'rgba(90,42,140,0)');
    f = T.wedge[Math.floor(wrap((ob.spin || 0) * 2, TAU) / TAU * 8) % 8]; ctx.drawImage(f.canvas, x - 10, y - 10);
  }
  /* a loose thing is drawn wherever the ring puts it: going out through
     the boards it is already coming in through the crown */
  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y);
    if (x < -30 || x > VW + 30) return;
    paintDrop(ctx, ob, x, y);
    if (y > FLOOR - 40) paintDrop(ctx, ob, x, y - RING);
    else if (y < CEIL + 40) paintDrop(ctx, ob, x, y + RING);
  }
  /* after the floor band: the part of it that is in the boards */
  function drawDropSpot(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y);
    if (x < -30 || x > VW + 30) return;
    if (y > FLOOR - 40) paintDrop(ctx, ob, x, y);
    else if (y < CEIL + 40) paintDrop(ctx, ob, x, y + RING);
  }
  function drawDropSplat(ctx, ob) { }                         /* nothing lands in here: there is nothing to land on */

  /* THE AIR PLANT, the spare life: afloat at mid-lane in the jade every spare life wears */
  function boonBob(ob) { return Math.round(3 * Math.sin((ob.age || 0) * 1.7 + ob.phase)); }
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    var x = Math.round(ob.x + ob.dx), y = Math.round(ob.y + ob.dy) + boonBob(ob);
    if (x < -30 || x > VW + 30) return;
    var pulse = 0.8 + 0.2 * Math.sin(ob.phase + (ob.age || 0) * 2.6), r = Math.round(20 + pulse * 6);
    glow(ctx, x, y, r, 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')', 'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    ctx.drawImage(T.airPlant.canvas, x - 7, y - 7);
    for (var i = 0; i < 3; i++) {
      var k = wrap(ob.phase * 0.22 + (ob.age || 0) * 0.3 + i * 0.34, 1);
      dot(ctx, x - 6 + i * 6, y - 10 - Math.round(k * 10), i === 1 ? P.plantHi : P.jadePale);
    }
  }

  /* DUST, the litter of a hall with no floor to lie on: a few motes
     sinking, through the boards and round again. Its place is a pure
     function of its age - nothing steps litter. */
  function drawLitter(ctx, ob) {
    var x = Math.round(ob.x);
    if (x < -20 || x > VW + 20) return;
    for (var i = 0; i < 4; i++) {
      var y = wrap(ob.y0 + i * 61 + (ob.age || 0) * (9 + i * 3), VH);
      dot(ctx, x + ((i * 7 + Math.round(2 * Math.sin((ob.age || 0) * 1.3 + i))) % 16), Math.round(y), i % 2 ? P.dust : '#ffffff');
    }
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'litter') drawLitter(ctx, ob);
    else if (ob.type === 'boon') drawBoon(ctx, ob);
  }

  /* THE WALK COUNTER, top right, over the doodad and under the score. It
     starts out honest. */
  function walked(scroll) {
    var ft = (scroll / 12) * (1 + scroll / 4000);
    if (ft < 528) return Math.max(0, Math.floor(ft)) + ' FT';
    return (ft / 5280 * 2.2).toFixed(1) + ' MI';
  }
  function drawFront(ctx, run, state) {
    if (!run || state === 'dead') return;
    var L = run.ledger, s = run.scroll || 0;
    /* while the other door is open the counter has nothing to say */
    var say = L && L.humT > 0 ? '0 FT' : L && L.fallN >= 4 && L.fallT > 0 ? L.fallN + ' FLOORS DOWN' : L && L.stillT > 0 ? 'STILL THE HALLWAY' : walked(s);
    Font.draw(ctx, say, VW - 8, CEIL + 6, { scale: 1, colour: P.wallLit, align: 'right', outline: P.outline });
  }

  /* THE CALM HALL, for a menu: the wall as it is, the bands, and one door
     hanging where a door should not be. */
  function drawMenuBackdrop(ctx, scroll) {
    seen.obstacles = null; seen.run = null;
    drawWall(ctx, scroll, null);
    if (HallBath.warmLight) HallBath.warmLight(ctx, 1);
    drawCeiling(ctx, scroll);
    var sx = Math.round(wrap(210 - scroll, 640) - 80);
    if (sx > -50 && sx < VW + 10) drawSeamDoor(ctx, { x: sx, gapY: FLOOR - 52, gapH: 52, up: 44, low: true, sl: 0, first: false }, false);
    drawFloor(ctx, scroll);
  }

  /* ================================================== MAKERS */
  var tallyN = {};
  function resetTally() {
    tallyN.planks = 0; tallyN.seamDoors = 0; tallyN.drifting = 0; tallyN.plankDrift = 0;
    tallyN.wraps = 0; tallyN.drops = 0; tallyN.doorsOpened = 0; tallyN.hum = 0;
    tallyN.seamPassed = 0; tallyN.time = 0;
  }
  resetTally();
  var forced = null;

  /* THE WALK OF THE GAPS IS THIS BAY'S OWN. The engine hands over a gapY
     from its own walk; in here a gap may also be the seam, and the plank
     either side of a seam door is brought toward an edge so the way from
     gap to gap, measured round the ring, stays short. `gc` is the last
     gap's centre (lane rows); `side` is which edge the last seam door's
     wide opening was on (+1 floor, -1 lid, 0 not a seam door). */
  function makePillar(x, gapY, gapH, run) {
    var L = run && run.ledger, score = run ? (run.score || 0) : 0;
    gapH = Math.round(gapH); gapY = Math.round(gapY);
    if (!L) return { type: 'pillar', x: x, w: 34, gapY: gapY, gapH: gapH, seam: false, up: 0, low: false, sl: 0, first: false, n: 0, scored: false };
    var n = (L.pn = (L.pn || 0) + 1);
    if (L.gc === undefined) { L.gc = gapY + gapH / 2; L.side = 0; L.nextSeam = false; L.seamRun = 0; L.seamEver = false; }
    var seam = L.nextSeam, at = score + LOOK;
    /* is the one AFTER this a seam door? Decided now, so this one can lean toward it. */
    var p = at + 1 >= DRIFT_AT ? SEAM_P[1] : at + 1 >= SEAM_AT ? SEAM_P[0] : 0;
    var next = p > 0 && (!L.seamEver && !seam ? true : chance(p));
    if (seam && (at < DRIFT_AT || L.seamRun >= 1)) next = false;   /* never three running, never two before the drift */
    if (forced === 'seam') { next = !seam; }
    L.nextSeam = next;
    var lo = CEIL + STUB + gapH / 2, hi = FLOOR - STUB - gapH / 2, ob;
    tallyN.planks++;
    if (seam) {
      /* the wide opening on the side the last gap was nearer */
      var side = L.side !== 0 ? L.side : (L.gc > (CEIL + FLOOR) / 2 ? 1 : -1);
      var wide = clamp(randInt(Math.ceil(gapH / 2), gapH - OPEN_MIN), OPEN_MIN, OPEN_MAX);
      var narrow = Math.max(OPEN_MIN, gapH - wide);
      var lower = side > 0 ? wide : narrow, upper = side > 0 ? narrow : wide;
      ob = { type: 'pillar', x: x, w: 34, gapY: side > 0 ? FLOOR - lower : CEIL, gapH: wide, seam: true, up: narrow, low: side > 0,
             sl: at >= DRIFT_AT ? SEAM_SLOPE : 0, first: !L.seamEver, n: n, scored: false };
      L.seamEver = true; L.seamRun = (L.seamRun || 0) + 1; L.side = side;
      L.gc = side > 0 ? FLOOR - lower / 2 : CEIL + upper / 2;
      tallyN.seamDoors++; if (ob.sl) tallyN.drifting++;
      return ob;
    }
    var c;
    if (L.side !== 0) {
      /* out of a seam door: the next gap is by an edge, more often the one its wide opening was on */
      c = (chance(0.65) ? L.side : -L.side) > 0 ? hi - rand(0, 26) : lo + rand(0, 26);
    } else {
      c = clamp(L.gc + rand(-WALK, WALK), CEIL + 34 + gapH / 2, FLOOR - 34 - gapH / 2);
      if (next) c = c > (CEIL + FLOOR) / 2 ? Math.min(hi, Math.max(c, hi - 30) ) : Math.max(lo, Math.min(c, lo + 30));
    }
    L.side = 0; L.seamRun = 0; L.gc = c;
    var sl = at >= ALL_AT && !next ? (n % 2 ? PLANK_SLOPE : -PLANK_SLOPE) : 0;
    if (sl) tallyN.plankDrift++;
    return { type: 'pillar', x: x, w: 34, gapY: Math.round(c - gapH / 2), gapH: gapH, seam: false, up: 0, low: false,
             sl: sl, first: false, n: n, scored: false };
  }

  /* no spikes in here: the gate is shut in the tune, and the maker answers with nothing */
  function makeSpikes(x, side, count, maxLen, run) {
    return { type: 'spike', x: Math.round(x), side: 'ceil', w: 1, spikes: [] };
  }

  /* THE BALL AND THE WEDGE, the thermostat at 99, the brass holder. The
     brass is rolled here (never on a hot one, never for 'plain', always
     for 'gold'). A drop starts just inside the crown and has `laps` to
     spend: four for a loose thing, one for a gift. */
  function makeDrop(x, spicy, fall, run, want) {
    var gold = !spicy && want !== 'plain' && (want === 'gold' || chance(GOLD_P));
    var kind = chance(0.6) ? 0 : 1;
    tallyN.drops++;
    var ob = { type: 'drop', x: x, y: CEIL + 2, vy: Math.max(fall, 20), w: 12, spicy: !!spicy, gold: gold, broken: 0,
               kind: kind, laps: 0, spin: rand(0, TAU), spinRate: rand(3, 5.5) * (chance(0.5) ? -1 : 1),
               landCry: '', splat: SPLAT_TIME };
    if (gold) ob.name = GOLD_NAME;
    return ob;
  }

  function makeLitter(x, run) { return { type: 'litter', x: x, w: 18, y0: randInt(0, VH) }; }

  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: Math.round((CEIL + FLOOR) / 2), w: 14, dx: 0, dy: 0, taken: false,
             phase: rand(0, TAU), name: BOON_NAME, burst: [P.plantHi, P.plant, P.jadePale, P.jade] };
  }

  /* ================================================== PHYSICS

     stepDrop owns every drop and is CLONE-SAFE for Pepper: no dice, no
     module state, writes only the drop and one ledger slot. A loose thing
     falls at DROP_GRAV to a top speed of 250 and, through the boards,
     comes in at the crown a lap older; a gift at 170 comes round once.
     Out of laps, it is simply gone at the boards (never "landed": there
     is nothing to land on). */
  function stepDrop(ob, dt, obstacles, run) {
    var gift = ob.spicy || ob.gold || ob.sour || ob.whirl;
    ob.vy = Math.min(ob.vy + DROP_GRAV * dt, gift ? GIFT_VMAX : LAP_VMAX);
    ob.y += ob.vy * dt;
    ob.spin += ob.spinRate * dt;
    if (ob.y > FLOOR + HR) {
      if (ob.laps >= (gift ? 1 : LAP_MAX)) { ob.gone = true; return false; }
      ob.y -= RING; ob.laps++;
      var L = run && run.ledger;
      if (L && !gift && ob.x > 0 && ob.x < VW && !L.cry) L.cry = 'hall.lap' + Math.min(4, ob.laps);
    }
    return false;
  }

  /* ================================================== THE HALL'S CLOCK */
  function force(what) { forced = what; }

  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, i, ob;
    if (!L) return;
    if (!L.hallInit) {
      L.hallInit = true; L.py0 = run.py; L.ripT = 0; L.ripX = 0; L.wo0 = wallOff(run.scroll);
      L.saidHall = false; L.saidDoor = false; L.saidDrift = false; L.saidAll = false; L.stillT = 0; L.lap0 = 0;
    }
    tallyN.time += dt;
    var score = run.score || 0;
    if (!L.saidHall && run.time > 0.5) { L.saidHall = true; L.warn = 'hall'; }

    /* THE WRAP: he was at one edge and is at the other. The whup, and a
       ripple along both bands from where he went through. */
    if (Math.abs(run.py - L.py0) > RING / 2) {
      L.ripT = 0.45; L.ripX = run.px; tallyN.wraps++;
      /* falls taken one after another are counted; a climb back through the lid starts over */
      if (run.py < L.py0) { L.fallN = (L.fallN || 0) + 1; L.fallT = 2.4; } else L.fallN = 0;
      if (!L.cry) L.cry = 'hall.wrap';
    }
    L.py0 = run.py;
    if (L.ripT > 0) L.ripT = Math.max(0, L.ripT - dt);

    /* the planks: the banners, the first time each thing is on its way */
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'pillar' || ob.x > VW - 30) continue;
      if (ob.seam && !L.saidDoor) { L.saidDoor = true; L.warn = 'door'; }
      else if (ob.seam && ob.sl && !L.saidDrift && L.saidDoor) { L.saidDrift = true; L.warn = 'drift'; }
      else if (!ob.seam && ob.sl && !L.saidAll) { L.saidAll = true; L.warn = 'all'; }
      if (ob.seam && ob.scored && !ob.counted) { ob.counted = true; tallyN.seamPassed++; }
    }

    /* THE DOORS ALONG THE WALL: the latch as each one opens, the click as
       it shuts, by where the wall has got to since last frame */
    var wo = wallOff(run.scroll), was = L.wo0;
    if (wo !== was) {
      var m0 = Math.floor((wo - OFF - 100) / SLOT), m1 = Math.floor((wo - OFF + VW) / SLOT), m;
      /* past HUM_AT, once: the next door still to open is the other door */
      if ((score >= HUM_AT || forced === 'hum') && L.humSlot === undefined) {
        for (m = m0; m <= m1 + 1; m++) {
          if (wrap(m, HALL) < 3 && doorX(m, wo) > OPEN_X + 4) { L.humSlot = m; if (forced === 'hum') forced = null; break; }
        }
      }
      for (m = m0; m <= m1; m++) {
        var kind = KIND[wrap(m, HALL)];
        if (kind === 'end') continue;
        var a = doorX(m, was), b = doorX(m, wo), shut = (L.humSlot === m ? HUM_SHUT : SHUT_X) - SWING + 6;
        if (a >= OPEN_X && b < OPEN_X) {
          tallyN.doorsOpened++;
          if (L.humSlot === m) { tallyN.hum++; L.cry = 'hall.hum'; L.humT = 2.2; }
          else if (!L.cry) L.cry = 'hall.open';
        } else if (a >= shut && b < shut && !L.cry) L.cry = 'hall.shut';
      }
      /* the hall has come round again */
      var lap = Math.floor((wo + 200) / (SLOT * HALL));
      if (lap > L.lap0) { L.lap0 = lap; L.stillT = 2.6; }
    }
    L.wo0 = wo;
    if (L.stillT > 0) L.stillT = Math.max(0, L.stillT - dt);
    if (L.humT > 0) L.humT = Math.max(0, L.humT - dt);
    if (L.fallT > 0) { L.fallT = Math.max(0, L.fallT - dt); if (L.fallT === 0) L.fallN = 0; }
  }

  /* ================================================== THE BOXES

     Every lethal pixel has a box and nothing harmless has one. The engine
     does not wrap boxes, so a leaf or a loose thing that straddles the
     seam publishes itself a ring away as well. */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      if (ob.seam) {
        var y0 = leafTop(ob), len = leafLen(ob);
        out.push([ob.x, y0, 34, len]);
        if (y0 + len > FLOOR - 2 * HR) out.push([ob.x, y0 - RING, 34, len]);
        return out;
      }
      var top = gapTop(ob), bot = top + ob.gapH, topH = top - 9 - CEIL;
      if (topH > 0) out.push([ob.x, CEIL, 34, topH]);
      out.push([ob.x - 4, top - 9, 42, 9]);
      out.push([ob.x - 4, bot, 42, 9]);
      if (FLOOR - (bot + 9) > 0) out.push([ob.x, bot + 9, 34, FLOOR - (bot + 9)]);
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      var b = BOX[kindOf(ob)], x = Math.round(ob.x), y = Math.round(ob.y);
      out.push([x + b[0], y + b[1], b[2], b[3]]);
      if (y > FLOOR - 40) out.push([x + b[0], y - RING + b[1], b[2], b[3]]);
      else if (y < CEIL + 40) out.push([x + b[0], y + RING + b[1], b[2], b[3]]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 7, ob.y + ob.dy + boonBob(ob) - 7, 14, 14]);
    }
    return out;
  }

  /* ================================================== THE COVER */
  var COVER = {
    ink: '#3a2414',
    /* the wall at the wall's own 0.6: paint over wainscot, and a door every
       so often - every other one open on the Lab's colour of the moment -
       with the print between them */
    back: function (ctx, S) {
      var k = S.k, x0 = S.x, w = S.w, cap = S.floor - Math.round(82 * k), i;
      rect(ctx, x0, S.y, w, S.h, P.wall);
      rect(ctx, x0, cap, w, S.floor - cap, P.wain); rect(ctx, x0, cap, w, 1, P.wainHi); rect(ctx, x0, cap + 1, w, 1, P.wainLine);
      var loop = Math.max(40, Math.round(190 * k)), off = S.s * PAR, m0 = Math.floor(off / loop);
      var pw = Math.max(6, Math.round(26 * k));
      for (i = -1; i * pw < w + loop; i++) {                  /* the panels */
        var px = x0 + i * pw - Math.round(wrap(off, pw));
        rect(ctx, Math.max(x0, px + 1), cap + Math.round(8 * k), Math.max(0, Math.min(px + pw - 1, x0 + w) - Math.max(x0, px + 1)), S.floor - cap - Math.round(14 * k), P.wainShade);
      }
      for (var m = m0 - 1; m <= m0 + Math.ceil(w / loop) + 1; m++) {
        var dx = x0 + m * loop - Math.round(off), dw = Math.round(68 * k), dh = Math.round(183 * k), dy = S.floor - dh;
        if (dx + dw + 2 < x0 || dx - 2 > x0 + w) continue;
        var cl = function (ax, ay, aw, ah, col) { var l = Math.max(ax, x0), r = Math.min(ax + aw, x0 + w); rect(ctx, l, ay, r - l, ah, col); };
        cl(dx - 2, dy - 2, dw + 4, dh + 2, P.wainHi);
        var open = wrap(m, 2) === 1;
        if (open) {
          var room = wrap(m, 4) === 1 ? LEDS[wrap(Math.floor(S.t / 2.4) + m, LEDS.length)] : '#ffd98f';
          cl(dx, dy, dw, dh, mix(room, '#3a3a44', 0.3)); cl(dx, dy + 1, dw, Math.max(2, Math.round(10 * k)), room); cl(dx, dy + 1, dw, 1, '#ffffff');
          cl(dx + Math.round(dw * 0.3), dy + Math.round(dh * 0.35), Math.round(dw * 0.5), 2, mix(room, '#ffffff', 0.5));
          cl(dx + Math.round(dw * 0.3), dy + Math.round(dh * 0.35), 2, dh - Math.round(dh * 0.35), mix(room, '#ffffff', 0.5));
          cl(dx + dw - Math.max(2, Math.round(8 * k)), dy, Math.max(2, Math.round(8 * k)), dh, P.leafShade);
        } else {
          cl(dx, dy, dw, dh, P.leaf);
          var st = Math.max(1, Math.round(7 * k)), ph = (dh - st * 6) / 5;
          for (var j = 0; j < 5; j++) cl(dx + st, Math.round(dy + st + j * (ph + st)), dw - 2 * st, Math.round(ph), P.leafShade);
          cl(dx + 1, dy + Math.round(dh * 0.53), Math.max(2, Math.round(9 * k)), 1, P.iron);
        }
        /* the print, between this door and the next */
        var fx = dx + Math.round(loop * 0.52), fw = Math.round(52 * k), fh = Math.round(62 * k), fy = S.floor - Math.round(168 * k);
        cl(fx, fy, fw, fh, P.frame); cl(fx + 2, fy + 2, fw - 4, fh - 4, P.paper);
        cl(fx + 4, fy + Math.round(fh * 0.34), fw - 8, 1, P.ink); cl(fx + 4, fy + Math.round(fh * 0.62), fw - 8, 1, P.ink);
        var tr = Math.max(2, Math.round(11 * k)); cl(fx - Math.round(40 * k), fy + Math.round(18 * k), tr, tr, P.thermo);
      }
    },
    /* two columns in three are planks: a strip of door over a pier of
       wainscot. The third is a seam door: a leaf hanging clear of the lid
       with nothing under it at all, and the doodad goes under. */
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var ch = Math.max(2, Math.round(9 * S.k)), ov = Math.max(1, Math.round(4 * S.k)), seam = wrap(p.i, 3) === 2, ry;
      if (seam) {
        if (end === 'bottom') return;
        var drop = Math.round(S.lane * 0.14), ly = y + Math.min(drop, Math.max(0, h - 8)), lh = y + h - ly;
        Tint.rect(ctx, x + 2, ly + 2, w, lh, P.void, 3);
        rect(ctx, x, ly, w, lh, P.outline); rect(ctx, x + 1, ly + 1, w - 2, lh - 2, P.white);
        var st = Math.max(2, Math.round(6 * S.k)), ph = (lh - st * 6) / 5;
        for (var j = 0; j < 5; j++) rect(ctx, x + 3, Math.round(ly + st + j * (ph + st)), w - 6, Math.max(1, Math.round(ph)), P.whiteShade);
        rect(ctx, x - 2, ly + Math.round(lh * 0.56), 4, 1, P.iron);
        return;
      }
      Tint.rect(ctx, x + w, y, ov, h, P.void, 3);
      rect(ctx, x, y, w, h, P.outline); rect(ctx, x + 1, y, w - 2, h, P.white);
      var pp = Math.max(4, Math.round((end === 'top' ? 35 : 60) * S.k));
      if (end === 'top') {
        for (ry = y + h - ch - pp; ry > y - pp; ry -= pp) rect(ctx, x + 3, Math.max(y, ry), w - 6, Math.min(pp - 2, ry + pp - 2 - Math.max(y, ry)), P.whiteShade);
        rect(ctx, x - ov, y + h - ch, w + 2 * ov, ch, P.outline); rect(ctx, x - ov + 1, y + h - ch + 1, w + 2 * ov - 2, ch - 2, '#ffffff');
        rect(ctx, x + 2, y + h - ch - 1, Math.max(3, Math.round(10 * S.k)), 1, P.iron);
      } else {
        for (ry = y + ch + 2; ry < y + h; ry += pp) rect(ctx, x + 3, ry, w - 6, Math.max(0, Math.min(pp - 3, y + h - ry - 1)), P.whiteShade);
        rect(ctx, x - ov, y, w + 2 * ov, ch, P.outline); rect(ctx, x - ov + 1, y + 1, w + 2 * ov - 2, ch - 2, '#ffffff');
      }
    },
    /* the same slab twice: that is the whole idea, and it has to read on a card */
    ceiling: function (ctx, S) { coverSlab(ctx, S, S.y, S.top - S.y); },
    floor: function (ctx, S) { coverSlab(ctx, S, S.floor, S.y + S.h - S.floor); },
    /* the yellow ball, on its way through */
    drop: function (ctx, d, S) {
      var r = S.big ? 2 : 1;
      rect(ctx, d.x - r - 1, d.y - r, r * 2 + 3, r * 2 + 1, '#7a6212'); rect(ctx, d.x - r, d.y - r - 1, r * 2 + 1, r * 2 + 3, '#7a6212');
      rect(ctx, d.x - r, d.y - r, r * 2 + 1, r * 2 + 1, P.ball); dot(ctx, d.x - r, d.y - r, P.ballHi);
    },
    /* the walk counter, on the big card only */
    front: function (ctx, S) {
      if (!S.big) return;
      Font.draw(ctx, walked(S.t * 420 + 300), S.x + S.w - 3, S.top + 3, { scale: 1, colour: P.wallLit, align: 'right', outline: P.outline });
    }
  };
  function coverSlab(ctx, S, y, h) {
    if (h <= 0) return;
    var a = Math.max(1, Math.round(h * 0.2)), cav = Math.max(1, Math.round(h * 0.42)), cr = Math.max(1, h - a - cav), jp = Math.max(6, Math.round(36 * S.k)), jx;
    rect(ctx, S.x, y, S.w, a, P.oak); rect(ctx, S.x, y, S.w, 1, P.oakHi);
    rect(ctx, S.x, y + a, S.w, cav, P.cavity);
    for (jx = S.x - Math.round(wrap(S.s, jp)); jx < S.x + S.w; jx += jp) if (jx >= S.x && jx + 2 <= S.x + S.w) rect(ctx, jx, y + a, 2, cav, P.joist);
    rect(ctx, S.x, y + a + cav, S.w, cr, P.white); rect(ctx, S.x, y + h - 1, S.w, 1, P.whiteLine);
  }

  /* ================================================== THE TUNE
     5-3: strange but gentle (0.85 K). No edge can kill, so the doors and
     the loose things are the whole test. */
  var TUNE = {
    speedStart: 114, speedMax: 176, speedRamp: 0.85,      /* MASTER's 114 -> 176 */
    gapStart: 106, gapMin: 80, gapRamp: 0.31,             /* 106 -> 80: there is no killing lid */
    spacingStart: 230, spacingMin: 188, spacingRamp: 0.44,
    gapDrift: WALK,                                       /* unused by this bay's own walk; kept honest */
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,   /* no spikes */
    dropScore: 6, dropEvery: 3.7, dropEveryMin: 1.8, dropEveryRamp: 0.03,   /* a loose thing is in play for several laps */
    dropAheadMin: 110, dropAheadMax: 220, dropFallMin: 20, dropFallMax: 50,
    spicyChance: 0.07,                                    /* the thermostat at 99 */
    boonChance: 0.03, boonGap: 10                         /* the air plant */
  };

  function tally() { var o = {}; for (var k in tallyN) o[k] = tallyN[k]; return o; }

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, tiles: T, TUNE: TUNE,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: false, WRAP: true, END_MIN: HallBath.END_MIN,
    DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME, GOLD_GIFT: true,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat, drawFront: drawFront,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop, makeLitter: makeLitter, makeBoon: makeBoon,
    stepDrop: stepDrop, stepWorld: stepWorld, rectsFor: rectsFor,
    /* for the headless checks */
    tally: tally, force: force, geo: { gapTop: gapTop, leafTop: leafTop, leafLen: leafLen }, RING: RING
  };
})();

/* ---- the bay's own sounds (played only through the ledger) */
(function () {
  if (!window.Audio3 || !Audio3.define) return;
  /* the wrap: a soft whup run backwards - the air closing behind him */
  Audio3.define('hall.wrap', function () {
    Audio3.noise({ freq: 500, dur: 0.16, vol: 0.10, q: 0.8, attack: 0.12 });
    Audio3.tone({ from: 150, to: 330, dur: 0.14, type: 'sine', vol: 0.12, attack: 0.09 });
  });
  /* a loose thing coming round: the same knock, a semitone lower each lap */
  [1, 2, 3, 4].forEach(function (n) {
    var f = 392 * Math.pow(2, -(n - 1) / 12);
    Audio3.define('hall.lap' + n, function () {
      Audio3.tone({ from: f, to: f * 0.985, dur: 0.11, type: 'triangle', vol: 0.09 });
      Audio3.noise({ freq: 1400, dur: 0.03, vol: 0.03 });
    });
  });
  /* a door along the wall: the latch and a breath of hinge; then the shut */
  Audio3.define('hall.open', function () {
    Audio3.noise({ freq: 2400, dur: 0.025, vol: 0.06, q: 3 });
    Audio3.tone({ from: 210, to: 300, dur: 0.22, type: 'sawtooth', vol: 0.018, delay: 0.03, attack: 0.08 });
  });
  Audio3.define('hall.shut', function () {
    Audio3.noise({ freq: 320, dur: 0.07, vol: 0.09, q: 1 });
    Audio3.noise({ freq: 2200, dur: 0.02, vol: 0.04, q: 3, delay: 0.05 });
  });
  /* the other room: mains hum and its octave, two seconds, under a latch */
  Audio3.define('hall.hum', function () {
    Audio3.noise({ freq: 2400, dur: 0.025, vol: 0.06, q: 3 });
    Audio3.tone({ from: 120, dur: 2.1, type: 'sawtooth', vol: 0.05, attack: 0.3 });
    Audio3.tone({ from: 240, dur: 2.1, type: 'square', vol: 0.014, attack: 0.4 });
    Audio3.tone({ from: 59, dur: 2.1, type: 'sine', vol: 0.08, attack: 0.3 });
  });
})();
