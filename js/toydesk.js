/* ------------------------------------------------------------------
   Land of Doodads - THE LAB / THE TOY DESK (7-1)

   Along the long white desk in the third bedroom, at night, under the
   LED strip. The desk is buried: brick sets, minifigures, a purple
   pirate ship, a truck, a cardboard rocket with blue tape for windows,
   two pegboards of ribbons and scissors and cups, the big blue painting
   and the letter board that says GOOD NIGHT BACON I MEAN PUG.

   THE RULE OF THE ROOM, ALONE ON STAGE:
       WHATEVER IS THE COLOUR OF THE LIGHT IS NOT THERE.
   The towers are bands of red, yellow, green and blue bricks (and white
   and grey, which are always there). The strip overhead changes colour,
   the whole room turns that colour with it, and every band of that
   colour becomes a GHOST: a dotted outline, a fifth of its colour,
   twinkling, and no box. Fly straight through it.
     - a ghost band beside the gap makes the gap bigger;
     - a ghost band anywhere else is a DOOR, a second way through, and
       taking it pays the plank twice (THROUGH THE WALL +1);
     - from 16 some planks are WALLS: the gap itself is bricked up with
       one colour, inside a frame of white bricks, and the strip turns
       that colour before the wall reaches you. Always. (THE APPOINTMENT.)
     - from 22, now and then, a PARTY: four stripes of colour run through
       the room and a band is a ghost only while its own stripe is on it.
   The rule only ever HELPS: everything it touches would otherwise kill.

   All of the light - the strip, the chase and the chime before a change,
   the front that sweeps right to left, the never-solid-on-the-doodad
   hold, the tint, the ghost's picture - is the room's (js/lab.js,
   Lab.led). This file owns the desk, the towers, the bricks that fall,
   the schedule, the walls' appointments and the letter board, which
   says good night to whatever colour the light on it has put to bed.

   THE LID IS THE STRIP AND IT KILLS. The floor is the desk and it kills.

   Gifts: the heat is a clear red FLAME PIECE, the sour a lime ONE BY ONE,
   the +5 a chrome GOLD BRICK, the spare life the teal TOY PALM. A gift is
   never a ghost.

   Same discipline as every other level file: everything is baked once
   in build(); nothing in a draw rolls a die or moves a clock.
------------------------------------------------------------------ */
'use strict';

var ToyDesk = (function () {

  var R = Lab.P, LED = Lab.LED, led = Lab.led;
  var CEIL = Lab.CEIL, FLOOR = Lab.FLOOR;
  var wrap = Lab.wrap, hash = Lab.hash, mix = Lab.mix, shades = Lab.shades;
  var glow = Lab.glow, blitBelowCeil = Lab.blitBelowCeil;
  var LANE_H = FLOOR - CEIL;                       /* 218 */

  /* P: this bay's own pigments (the engine never reads P) */
  var P = {
    outline: '#16101c', void: '#0c0814',
    wall: '#e6e2d8', wallLit: '#f6f3ec', wallShade: '#c4bfb2',
    desk: R.white, deskLit: '#ffffff', deskShade: R.whiteShade, deskDeep: '#9da1a8', deskGap: '#55585f',
    plate: R.plate, plateLit: '#c4c8cc', plateDark: R.plateDark,
    brickWhite: R.brickWhite, grey: '#8d9299',
    gold: '#f6c63a', goldHi: '#fff3b0', goldDeep: '#a8761a',
    flame: '#ff3b2a', flameHi: '#ffd08a', flameDeep: '#a01410',
    lime: '#b6f03a', limeHi: '#f0ffb0', limeDeep: '#5d9a12',
    palm: '#2fc9b0', palmHi: '#9af3e2', palmDeep: '#12806e', palmTrunk: '#b98a52',
    lifeJade: '#5fae9a', lifePale: '#93d8bd'
  };

  var FX = {
    motes: '#fff6dc', motesHi: '#ffffff',          /* dust in the strip's light        */
    puff: '#f4f4f4', puffHi: '#ffffff',            /* a brick letting go               */
    ground: '#e6e3da', groundHi: '#ffffff',        /* chips off the white desk         */
    splat: '#c8ccd2', splatHi: '#ffffff',          /* a brick bursting into studs      */
    hot: '#ff3b2a', hotMid: '#ff8a3a', hotHi: '#ffe08a',
    heat: '#ff5a2a', heatEdge: '#a01410',
    glowCore: '255,224,138', glowEdge: '255,90,42'
  };

  var WARN = {
    drop:   ['▼ LOOSE BRICKS ▼', 'THE LIGHT GHOSTS THEM TOO'],
    ceil:   ['▲ THE LED STRIP ▲', 'IT IS LIVE. DO NOT TOUCH.'],
    red:    ['THE LIGHT IS RED', 'RED IS NOT THERE'],
    blue:   ['THE LIGHT IS BLUE', 'BLUE IS NOT THERE'],
    yellow: ['THE LIGHT IS YELLOW', 'YELLOW IS NOT THERE'],
    green:  ['THE LIGHT IS GREEN', 'GREEN IS NOT THERE'],
    wall:   ['▲ WALL ▲', 'WAIT FOR YOUR COLOUR'],
    door:   ['A DOOR IN THE WALL', 'THROUGH IT PAYS ONE MORE'],
    party:  ['♪ PARTY ♪', 'EVERY COLOUR TAKES A TURN']
  };

  var PREVIEW = { back: P.wall, backAlt: P.wallShade, seam: P.outline,
                  beam: R.red, beamDark: '#8a1218', beamLight: '#ff8a8a',
                  ground: P.desk, groundDark: P.deskShade, groundHi: P.deskLit,
                  spike: R.blue, spikeHi: '#8ab4ff', air: '#fff6dc', gloom: P.void };

  var END_MIN = Lab.END_MIN, CEIL_KILLS = Lab.CEIL_KILLS;
  var BOON_NAME = 'TOY PALM', GOLD_NAME = 'GOLD BRICK';
  var DROP_GRAV = 190, SPLAT_TIME = 1.4;

  /* THE TUNE. The room's approachable first bay: 0.8 of the Kitchen's
     mean (MASTER section 5), because the rule only ever helps. */
  var TUNE = {
    speedStart: 112, speedMax: 174, speedRamp: 0.85,   /* a touch under the Kitchen's 114-120 start      */
    gapStart: 104, gapMin: 82, gapRamp: 0.31,          /* never under 82: the strip kills                 */
    spacingStart: 230, spacingMin: 188, spacingRamp: 0.44,
    gapDrift: 52,
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,  /* no spikes: the hazard slot is the towers' own */
    dropScore: 5, dropEvery: 1.6, dropEveryMin: 0.8, dropEveryRamp: 0.035,   /* loose bricks from 5      */
    dropAheadMin: 110, dropAheadMax: 220, dropFallMin: 4, dropFallMax: 30,
    spicyChance: 0.06, sourChance: 0.05, goldChance: 0.028,
    boonChance: 0.03, boonGap: 10
  };

  /* ---------------------------------------------------------- the numbers */
  var W = 34;                  /* a tower's width: four studs and a bit                     */
  var PLATE = 4;               /* the grey baseplate at each tower's root: never a ghost    */
  var COURSE = 8;              /* a brick is 8 px tall                                      */
  /* band colours: an index, so it is a number on the obstacle (Buster) */
  var NAMES = ['', 'red', 'yellow', 'green', 'blue', 'white', 'grey'];
  var HEX = ['', R.red, R.yellow, R.green, R.blue, R.brickWhite, P.grey];

  var RULE_AT = 4;             /* the strip's first colour                                  */
  var ALL_AT = 10;             /* yellow and green join; no white between                   */
  var FAST_AT = 16;            /* holds of 4.5 s; walls                                     */
  var PARTY_AT = 22, PARTY_EVERY = 30, PARTY_FOR = 6;
  var WALL_P = 0.46;           /* a plank from FAST_AT is a wall this often, if the strip can keep the promise... */
  var WALL_REST = 3;           /* ...but never within this many planks of the last          */
  var WALL_BY = 300;           /* THE APPOINTMENT: its colour is on it by this screen x     */
  var WALL_SNAP = 200;         /* ...and if anything has gone wrong, by here, at once       */
  var WALL_AGE = 3.0;          /* s a rule colour has been lit before a wall may ask for another (+ the chase = MIN_HOLD) */
  var NOTE_FOR = 2.5;          /* s one of the letter board's remarks stays up              */
  var CLATTER = 0.5;           /* s the board takes to re-letter                            */

  var T = {};                  /* baked tiles and sprites */

  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }

  /* =================================================== THE TOWERS, BAKED

     One texture per colour, 34 wide and 128 tall, with a period of 16 so
     any window of it is the same wall of bricks. EACH COLOUR IS BUILT OF
     ITS OWN SHAPE, so a band is told from its neighbour with no hue at
     all: red is square 2x2s, yellow round 1x1s, green flat plates, blue
     slopes; white and grey are plain 2x4s in running bond. */
  function bakeBand(ci) {
    var t = makeCanvas(W, 128), c = t.ctx, s = shades(HEX[ci]), y, x, i;
    rect(c, 0, 0, W, 128, s.base);
    if (ci === 1) {
      /* RED: square 2x2s, 17 px a brick, two courses tall, half-lapped */
      for (y = 0; y < 128; y += 16) {
        var off = (y / 16) & 1 ? -8 : 0;
        rect(c, 0, y, W, 1, s.lit); rect(c, 0, y + 15, W, 1, s.dark);
        for (x = off; x < W; x += 17) { rect(c, x + 16, y, 1, 16, s.dark); rect(c, x, y + 1, 1, 14, s.lit); }
        for (x = off + 4; x < W; x += 17) { rect(c, x, y + 5, 8, 6, s.shade); rect(c, x, y + 5, 7, 5, s.lit); rect(c, x + 1, y + 6, 6, 4, s.base); }
      }
    } else if (ci === 2) {
      /* YELLOW: round 1x1s, a stack of beads */
      rect(c, 0, 0, W, 128, s.dark);
      for (y = 0; y < 128; y += 8) for (i = 0; i < 4; i++) {
        x = 1 + i * 8 + (i > 1 ? 1 : 0);
        rect(c, x + 1, y, 6, 8, s.base); rect(c, x, y + 1, 8, 6, s.base);
        rect(c, x + 1, y + 1, 3, 2, s.lit); rect(c, x + 6, y + 3, 2, 4, s.shade); rect(c, x + 2, y + 7, 5, 1, s.shade);
      }
    } else if (ci === 3) {
      /* GREEN: plates, 4 px thick and long */
      for (y = 0; y < 128; y += 4) {
        rect(c, 0, y, W, 1, s.lit); rect(c, 0, y + 3, W, 1, s.dark);
        x = (hash(y * 7 + 3) % 3) * 9 + 6;
        rect(c, x, y, 1, 4, s.dark);
        if ((y / 4) % 4 === 0) rect(c, wrap(x + 17, W), y, 1, 4, s.dark);
      }
    } else if (ci === 4) {
      /* BLUE: slopes, a course of wedges leaning the same way */
      for (y = 0; y < 128; y += 8) {
        rect(c, 0, y + 7, W, 1, s.dark);
        for (x = -8 + ((y / 8) & 1) * 0; x < W; x += 11) {
          for (i = 0; i < 7; i++) { rect(c, x + 10 - i, y + i, i + 1, 1, s.shade); dot(c, x + 10 - i, y + i, s.lit); }
          rect(c, x + 11, y, 1, 7, s.dark);
        }
      }
    } else {
      /* WHITE and GREY: 2x4s in running bond, the plain wall */
      for (y = 0; y < 128; y += COURSE) {
        rect(c, 0, y, W, 1, s.lit); rect(c, 0, y + 7, W, 1, s.shade);
        for (x = ((y / COURSE) & 1) ? 8 : 25; x < W; x += 34) rect(c, x, y, 1, 8, s.shade);
      }
    }
    /* the tower's own edges: a lit left, a shaded right, inside the 34 */
    Tint.rect(c, 0, 0, 1, 128, '#ffffff', 5);
    Tint.rect(c, W - 2, 0, 2, 128, s.dark, 7);
    return t;
  }

  /* the row of studs along the top of a band: 4 studs, 2 px tall */
  function bakeStuds(ci) {
    var t = makeCanvas(W, 2), c = t.ctx, s = shades(HEX[ci]);
    for (var i = 0; i < 4; i++) {
      var x = 2 + i * 8 + (i > 1 ? 1 : 0);
      rect(c, x, 0, 6, 2, s.base); rect(c, x, 0, 5, 1, s.lit); rect(c, x + 5, 0, 1, 2, s.shade);
    }
    return t;
  }

  function bakePlate() {
    var t = makeCanvas(W + 8, PLATE), c = t.ctx;
    rect(c, 0, 0, W + 8, PLATE, P.plate);
    rect(c, 0, 0, W + 8, 1, P.plateLit); rect(c, 0, PLATE - 1, W + 8, 1, P.plateDark);
    rect(c, 0, 0, 1, PLATE, P.plateDark); rect(c, W + 7, 0, 1, PLATE, P.plateDark);
    return t;
  }

  /* ===================================================== THE ROOM, BAKED

     Side on along the desk, eye 15 cm above it, 1.4 px to the centimetre
     (the lane is 156 cm of wall). Three planes and the desk's own edge:

       the WALL (0.5)      the painting, the framed drawing with its note,
                           the rainbow, the letter board, the wall cube
       the PEGBOARDS (0.65) the white one and the cork one standing at the
                           back of the desk, the cardboard rocket over them
       the CLUTTER (0.85)  everything on the desk, dimmed a quarter so the
                           towers in front of it are never in doubt
       the DESK (1.0)      its top going away, its edge, the drawer fronts

     Tile widths are the one lap (960 px of scroll) times each plane's
     parallax, so the whole room comes round together and nothing pops. */
  var LAP = 960, PAR_WALL = 0.5, PAR_PEG = 0.65, PAR_CLUT = 0.85;
  var WALL_W = LAP * PAR_WALL, PEG_W = LAP * PAR_PEG, CLUT_W = LAP * PAR_CLUT;   /* 480, 624, 816 */
  var DESK_Y = LANE_H;                                  /* the desk's top, in a lane tile */
  var BOARD = { x: 306, y: 104, w: 76, h: 50 };         /* the letter board, in the wall tile */

  function frame(c, x, y, w, h, col) { rect(c, x, y, w, 1, col); rect(c, x, y + h - 1, w, 1, col); rect(c, x, y, 1, h, col); rect(c, x + w - 1, y, 1, h, col); }

  /* THE PAINTING (IMG_0658): a tall canvas, a blue field breaking into
     white spatter, fine dark-red arcs fanning out of the lower left
     corner, a green ground low on the right, and one fat red streak. */
  function paintPainting(c, x0, y0, w, h) {
    var r = mulberry32(658), u, v, d, col;
    var img = c.getImageData(x0, y0, w, h), px = img.data;
    /* spatter: clusters of white, thick across the upper middle */
    var sp = new Uint8Array(w * h), i, k;
    for (i = 0; i < 46; i++) {
      var cx = r() * w, cy = 10 + r() * (h * 0.62), n = 10 + (r() * 30 | 0), rad = 3 + r() * 9;
      for (k = 0; k < n; k++) {
        var ax = Math.round(cx + (r() - 0.5) * 2 * rad), ay = Math.round(cy + (r() - 0.5) * 2 * rad * 0.7);
        if (ax >= 0 && ay >= 0 && ax < w && ay < h) sp[ay * w + ax] = 1;
      }
    }
    for (v = 0; v < h; v++) for (u = 0; u < w; u++) {
      d = Math.sqrt(u * u + (h - v) * (h - v));
      var ang = Math.atan2(h - v, u);                 /* 0 along the bottom, PI/2 up the left */
      var blue = Lab.hexRGB(mix('#1556b8', '#3a9be6', clamp(v / (h * 0.8) + (r() - 0.5) * 0.2, 0, 1)));
      col = blue;
      /* the ground: green under a line that falls to the right, yellow low */
      var g = clamp((v - (h * 0.60 + u * 0.16)) / 22, 0, 1);
      if (g > 0) {
        var gr = Lab.hexRGB(mix('#2fae5a', '#c9d94a', clamp((v - h * 0.82) / (h * 0.18), 0, 1)));
        col = [blue[0] + (gr[0] - blue[0]) * g, blue[1] + (gr[1] - blue[1]) * g, blue[2] + (gr[2] - blue[2]) * g];
      }
      if (sp[v * w + u] && g < 0.7) col = r() < 0.75 ? [238, 246, 255] : [200, 226, 250];
      /* the arcs: thin, dark red, every 7 px of radius */
      if (d > 26 && (d % 7) < 1.0) col = [col[0] * 0.45 + 150 * 0.55, col[1] * 0.45 + 30 * 0.55, col[2] * 0.45 + 40 * 0.55];
      /* the streak: fat and red, rising out of the corner at about 35 degrees */
      var off = Math.abs(ang - 0.62) * d;
      if (d > 8 && d < w * 1.12 && off < 2.2 + d * 0.012) col = off < 1.2 ? [236, 70, 52] : [200, 40, 38];
      /* the corner itself, deep */
      if (d < 16) col = [col[0] * 0.5 + 60, col[1] * 0.4, col[2] * 0.5 + 30];
      i = (v * w + u) * 4;
      px[i] = col[0]; px[i + 1] = col[1]; px[i + 2] = col[2]; px[i + 3] = 255;
    }
    c.putImageData(img, x0, y0);
    /* the canvas's own edge: lit on top, a shade down its right side and under it */
    rect(c, x0, y0, w, 1, '#8cc4f2'); rect(c, x0 + w, y0 + 1, 2, h, '#9a968a'); rect(c, x0 + 1, y0 + h, w + 1, 2, '#9a968a');
  }

  function bakeWall() {
    var t = makeCanvas(WALL_W, LANE_H), c = t.ctx, y, i, r = mulberry32(7100);
    for (y = 0; y < LANE_H; y++) rect(c, 0, y, WALL_W, 1, mix(P.wallLit, P.wall, Math.min(1, y / 110)));
    for (i = 0; i < 260; i++) dot(c, (r() * WALL_W) | 0, (r() * LANE_H) | 0, r() < 0.5 ? P.wallLit : '#dbd6ca');

    /* the framed drawing, and the yellow note stuck over its corner */
    rect(c, 24, 76, 44, 36, '#aaa598');                               /* its shadow, down-right */
    rect(c, 22, 74, 44, 36, '#17161a'); rect(c, 24, 76, 40, 32, '#f3efe4');
    rect(c, 36, 82, 8, 7, '#8a4fd0'); rect(c, 37, 80, 6, 2, '#8a4fd0'); rect(c, 38, 89, 4, 9, '#f0c8a0');
    rect(c, 36, 98, 8, 3, '#e23b2e');                                  /* a figure in a purple hat */
    rect(c, 48, 90, 12, 12, '#ff8ab0'); rect(c, 50, 92, 8, 8, '#ffd21f'); rect(c, 52, 94, 4, 4, '#1e63d6');
    rect(c, 47, 93, 1, 6, '#ff8ab0'); rect(c, 60, 93, 1, 6, '#ff8ab0');
    rect(c, 12, 68, 17, 13, '#b9b28a'); rect(c, 11, 67, 17, 13, '#f3e27a');
    rect(c, 13, 70, 11, 1, '#8a8250'); rect(c, 13, 73, 12, 1, '#8a8250'); rect(c, 13, 76, 8, 1, '#8a8250');

    /* the rainbow, on blue paper */
    rect(c, 86, 98, 36, 26, '#aaa598'); rect(c, 84, 96, 36, 26, '#f4f2ec'); rect(c, 86, 98, 32, 22, '#4aa3ea');
    var RB = ['#e23b2e', '#ff8a1e', '#ffd21f', '#1fae4b', '#7b3fc4'];
    for (i = 0; i < 5; i++) {
      var rr = 12 - i * 2;
      for (var a = 0; a <= 40; a++) {
        var th = Math.PI * a / 40;
        dot(c, Math.round(102 + Math.cos(th) * rr), Math.round(116 - Math.sin(th) * rr * 0.9), RB[i]);
        dot(c, Math.round(102 + Math.cos(th) * (rr - 1)), Math.round(116 - Math.sin(th) * (rr - 1) * 0.9), RB[i]);
      }
    }
    rect(c, 88, 114, 9, 4, '#ffffff'); rect(c, 90, 112, 5, 2, '#ffffff');
    rect(c, 107, 114, 9, 4, '#ffffff'); rect(c, 109, 112, 5, 2, '#ffffff');

    paintPainting(c, 196, 16, 86, 128);

    /* THE LETTER BOARD: oak frame, cream felt in fine grooves. Its
       letters are set live (it answers back). */
    var B = BOARD;
    rect(c, B.x + 2, B.y + 3, B.w, B.h, '#a39d8f');
    rect(c, B.x, B.y, B.w, B.h, R.boardOak);
    rect(c, B.x, B.y, B.w, 1, '#dcb880'); rect(c, B.x, B.y + B.h - 1, B.w, 1, '#8a6a3c'); rect(c, B.x + B.w - 1, B.y, 1, B.h, '#8a6a3c');
    rect(c, B.x + 4, B.y + 4, B.w - 8, B.h - 8, R.felt);
    for (y = B.y + 5; y < B.y + B.h - 4; y += 2) rect(c, B.x + 4, y, B.w - 8, 1, '#d8cdaf');
    frame(c, B.x + 3, B.y + 3, B.w - 6, B.h - 6, '#8a6a3c');

    /* THE WALL CUBE at the right: two white cubbies, a bottle in one,
       the blue wheels and a wooden block on top */
    var X = 398, Y = 62;
    rect(c, X + 3, Y + 4, 80, 58, '#a39d8f');
    rect(c, X, Y, 80, 58, R.white); rect(c, X, Y, 80, 1, '#ffffff');
    rect(c, X + 4, Y + 4, 34, 50, '#bdb9ae'); rect(c, X + 42, Y + 4, 34, 50, '#bdb9ae');
    rect(c, X + 4, Y + 4, 34, 6, '#a8a498'); rect(c, X + 42, Y + 4, 34, 6, '#a8a498');
    rect(c, X + 4, Y + 4, 4, 50, '#a8a498'); rect(c, X + 42, Y + 4, 4, 50, '#a8a498');
    rect(c, X + 60, Y + 30, 8, 24, '#bfe0f4'); rect(c, X + 61, Y + 26, 6, 4, '#2a6bd8'); rect(c, X + 60, Y + 38, 8, 6, '#3a8fe0');
    rect(c, X + 12, Y + 40, 18, 14, '#6b7078'); rect(c, X + 12, Y + 40, 18, 2, '#8d9299');     /* a grey bin */
    for (i = 0; i < 3; i++) {
      var wx = X + 8 + i * 13;
      rect(c, wx + 1, Y - 10, 8, 10, '#16233f'); rect(c, wx, Y - 9, 10, 8, '#16233f');
      rect(c, wx + 2, Y - 8, 6, 6, R.blue); rect(c, wx + 4, Y - 6, 2, 2, '#9cc0ff');
    }
    rect(c, X + 50, Y - 7, 22, 7, '#c99a5b'); rect(c, X + 50, Y - 7, 22, 1, '#e6c08a'); rect(c, X + 56, Y - 12, 8, 5, '#c99a5b');
    return t;
  }

  /* a little generic figure, 5 wide and 11 tall, standing on yb */
  function figure(c, x, yb, torso, legs, hat) {
    rect(c, x + 1, yb - 11, 3, 3, '#ffd21f'); dot(c, x + 1, yb - 10, '#3a2a10'); dot(c, x + 3, yb - 10, '#3a2a10');
    if (hat) { rect(c, x, yb - 12, 5, 2, hat); }
    rect(c, x, yb - 8, 5, 4, torso); rect(c, x, yb - 4, 2, 4, legs); rect(c, x + 3, yb - 4, 2, 4, legs);
  }
  var LOOSE = [R.red, R.yellow, R.green, R.blue, R.orange, R.purple, R.brickWhite, '#22d0c0', '#ff5aa0', '#1c1c22'];
  function loose(c, r, x, yb) {
    var w = 3 + ((r() * 4) | 0) * 2, h = r() < 0.3 ? 2 : 4, col = LOOSE[(r() * LOOSE.length) | 0];
    Lab.brick(c, x, yb - h, w, h, col, h > 2 && r() < 0.6 ? Math.max(1, w >> 2) : 0);
  }

  /* THE BACK ROW, hard against the wall in the photographs: the tall red
     tower, the marker tray, the green bottle, THE BOX, the canister and
     the white storage brick with the jet parked on it */
  function backRow(c, D) {
    /* THE TALL RED TOWER, with its orange clips */
    var rd = shades(R.red), i;
    rect(c, 284, D - 60, 18, 60, R.red); rect(c, 284, D - 60, 1, 60, rd.lit); rect(c, 300, D - 60, 2, 60, rd.shade);
    for (i = D - 60; i < D; i += 8) rect(c, 284, i, 18, 1, rd.dark);
    rect(c, 286, D - 62, 5, 2, R.red); rect(c, 295, D - 62, 5, 2, R.red);
    for (i = 0; i < 3; i++) { rect(c, 302, D - 50 + i * 16, 6, 6, R.orange); rect(c, 302, D - 50 + i * 16, 6, 1, '#ffc080'); }

    /* the marker tray: black, two rows of caps */
    rect(c, 314, D - 14, 36, 14, '#1c1c22'); rect(c, 314, D - 14, 36, 1, '#4a4a54');
    for (i = 0; i < 11; i++) { rect(c, 315 + i * 3 + (i > 5 ? 1 : 0), D - 19 - (i & 1) * 3, 2, 6, LOOSE[i % 9]); }

    /* the green bottle */
    rect(c, 356, D - 30, 10, 30, '#2a7a4a'); rect(c, 357, D - 30, 2, 30, '#5ab080'); rect(c, 364, D - 30, 2, 30, '#1a5030');
    rect(c, 358, D - 36, 6, 6, '#c4c8cc'); rect(c, 358, D - 36, 6, 1, '#ffffff');

    /* (THE BOX stands at the FRONT of the desk, in the clutter's plane,
       where no heap can cover its words) a yellow car and a lime creature here */
    rect(c, 382, D - 8, 20, 6, R.yellow); rect(c, 386, D - 12, 10, 4, '#2a9ae0'); rect(c, 384, D - 3, 4, 3, '#1c1c22'); rect(c, 396, D - 3, 4, 3, '#1c1c22');
    rect(c, 414, D - 10, 12, 10, '#b6f03a'); rect(c, 416, D - 14, 8, 4, '#b6f03a'); rect(c, 417, D - 12, 2, 2, '#1c1c22'); rect(c, 421, D - 12, 2, 2, '#1c1c22');
    Lab.brick(c, 436, D - 8, 16, 8, R.blue, 4); Lab.brick(c, 440, D - 16, 8, 8, R.yellow, 2);

    /* the clear canister */
    rect(c, 468, D - 20, 14, 20, '#dfe9ee'); frame(c, 468, D - 20, 14, 20, '#9fb0b8'); rect(c, 467, D - 23, 16, 4, '#8d9299'); rect(c, 470, D - 16, 2, 12, '#ffffff');
    rect(c, 471, D - 7, 8, 6, R.red); rect(c, 473, D - 11, 6, 4, R.yellow);

    /* THE WHITE STORAGE BRICK, studs on its lid, and the black jet on it */
    rect(c, 492, D - 26, 70, 26, '#f4f4f4'); rect(c, 492, D - 26, 70, 1, '#ffffff'); rect(c, 560, D - 26, 2, 26, '#c4c6c8'); rect(c, 492, D - 1, 70, 1, '#b4b6b8');
    rect(c, 492, D - 19, 70, 1, '#c4c6c8'); rect(c, 522, D - 14, 10, 5, '#d8dadc');
    for (i = 0; i < 4; i++) { rect(c, 498 + i * 16, D - 30, 10, 4, '#f4f4f4'); rect(c, 498 + i * 16, D - 30, 10, 1, '#ffffff'); rect(c, 507 + i * 16, D - 30, 1, 4, '#c4c6c8'); }
    rect(c, 512, D - 36, 34, 4, '#1c1c22'); rect(c, 520, D - 40, 12, 4, '#1c1c22'); rect(c, 506, D - 34, 8, 2, '#1c1c22'); rect(c, 544, D - 38, 6, 6, '#1c1c22');
    rect(c, 524, D - 39, 4, 2, '#2a9ae0'); rect(c, 514, D - 32, 3, 2, '#5b6066'); rect(c, 540, D - 32, 3, 2, '#5b6066');

  }

  /* A MOUND OF LOOSE BRICKS between x0 and x1: every colour, bricks and
     plates, heaped hmin..hmax high. The desk is never bare. */
  function mound(c, r, x0, x1, hmin, hmax) {
    var x = x0, ph = r() * 6;
    while (x < x1) {
      var w = 5 + ((r() * 4) | 0) * 2, k = (x - x0) / Math.max(1, x1 - x0);
      var top = hmin + (hmax - hmin) * Math.sin(Math.PI * k) * (0.6 + 0.4 * Math.sin(k * 9 + ph)) + r() * 3;
      var y = DESK_Y;
      while (DESK_Y - y < top) {
        var h = r() < 0.3 ? 2 : 4;
        y -= h;
        Lab.brick(c, x + ((r() * 3) | 0) - 1, y, w, h, LOOSE[(r() * LOOSE.length) | 0], DESK_Y - y >= top && h > 2 ? Math.max(1, w >> 2) : 0);
      }
      x += w - 1;
    }
  }

  function bakePegs() {
    var t = makeCanvas(PEG_W, LANE_H), c = t.ctx, x, y, i;
    /* THE WHITE PEGBOARD, with its shelf, its cups and the green coil */
    var X = 60, Y = 126, S = 80;
    rect(c, X + 2, Y + 3, S, S, 'rgba(60,52,44,0.28)');
    rect(c, X, Y, S, S, '#f1efe9'); frame(c, X, Y, S, S, '#c9c6bd'); rect(c, X, Y, S, 1, '#ffffff');
    for (y = Y + 5; y < Y + S - 2; y += 6) for (x = X + 5; x < X + S - 2; x += 6) rect(c, x, y, 1, 2, '#9c988e');
    /* the rail of black cups along the top, and what stands in them */
    rect(c, X + 2, Y + 14, 58, 2, '#2a2a30');
    for (i = 0; i < 5; i++) { rect(c, X + 3 + i * 11, Y + 6, 9, 11, '#1c1c22'); rect(c, X + 3 + i * 11, Y + 6, 9, 1, '#4a4a54'); }
    rect(c, X + 3, Y - 12, 9, 18, '#2fbf5a'); rect(c, X + 2, Y - 13, 11, 2, '#7ae89a'); rect(c, X + 3, Y - 6, 9, 1, '#1f8f42'); rect(c, X + 3, Y, 9, 1, '#1f8f42');
    rect(c, X + 26, Y - 3, 7, 9, '#ff7ab0'); rect(c, X + 26, Y - 3, 7, 1, '#ffc0d8');
    rect(c, X + 37, Y + 1, 7, 5, '#d8d4c8');
    /* a feather on a stick, pink over blue, out of the last cup */
    rect(c, X + 51, Y - 14, 1, 20, '#7a5a34');
    rect(c, X + 49, Y - 22, 5, 9, '#ff5aa0'); rect(c, X + 50, Y - 25, 3, 4, '#2a9ae0'); rect(c, X + 48, Y - 17, 2, 4, '#2a9ae0');
    /* the shelf and the coiled green cord on it, one end hanging */
    rect(c, X + 6, Y + 48, 46, 3, '#ffffff'); rect(c, X + 6, Y + 51, 46, 1, '#b9b6ad');
    for (i = 0; i < 9; i++) { rect(c, X + 12 + i * 3, Y + 43 + (i & 1), 3, 4, i & 1 ? '#2a8f5a' : '#3fc47a'); }
    rect(c, X + 10, Y + 30, 2, 16, '#3fc47a'); rect(c, X + 9, Y + 28, 4, 3, '#2a8f5a');
    /* hooks, a pair of scissors on one */
    rect(c, X + 62, Y + 30, 2, 5, '#d8d4c8'); rect(c, X + 60, Y + 35, 3, 5, '#ff8a1e'); rect(c, X + 64, Y + 35, 3, 5, '#ff8a1e'); rect(c, X + 63, Y + 40, 1, 10, '#9aa0a8');
    rect(c, X + 30, Y + 60, 14, 2, '#1c1c22'); rect(c, X + 28, Y + 58, 3, 8, '#1c1c22');

    /* THE CORK PEGBOARD beside it */
    X = 146;
    rect(c, X + 2, Y + 3, S, S, 'rgba(60,52,44,0.28)');
    rect(c, X, Y, S, S, R.cork); frame(c, X, Y, S, S, '#8f6a3c'); rect(c, X, Y, S, 1, '#d8ab72');
    for (y = Y + 5; y < Y + S - 2; y += 6) for (x = X + 5; x < X + S - 2; x += 6) rect(c, x, y, 1, 2, '#7a5a30');
    /* medal ribbons, red and orange, hanging off the first peg */
    for (i = 0; i < 46; i++) {
      rect(c, X + 6 + (i >> 3), Y + 6 + i, 4, 1, i % 6 < 3 ? '#e3262e' : '#c21a22');
      rect(c, X + 13 + (i >> 4), Y + 6 + i, 4, 1, i % 6 < 3 ? '#ff8a1e' : '#e06a10');
    }
    rect(c, X + 9, Y + 52, 7, 7, '#f6c63a'); rect(c, X + 11, Y + 54, 3, 3, '#fff3b0');
    /* a blue lanyard, paper tags, a teal scrap */
    rect(c, X + 24, Y + 4, 2, 30, '#2a50c8'); rect(c, X + 22, Y + 34, 6, 8, '#2a50c8');
    rect(c, X + 30, Y + 24, 10, 12, '#f3efe4'); rect(c, X + 32, Y + 27, 6, 1, '#9a968a'); rect(c, X + 32, Y + 30, 5, 1, '#9a968a');
    rect(c, X + 28, Y + 40, 9, 9, '#3ac0c8');
    /* the black mesh bag on its two handles */
    rect(c, X + 46, Y + 8, 1, 14, '#1c1c22'); rect(c, X + 58, Y + 8, 1, 14, '#1c1c22');
    rect(c, X + 42, Y + 22, 22, 26, '#24242c');
    for (y = Y + 24; y < Y + 46; y += 3) rect(c, X + 43, y, 20, 1, '#3c3c48');
    for (x = X + 44; x < X + 63; x += 3) rect(c, x, Y + 23, 1, 24, '#3c3c48');
    /* sticky notes, yellow over purple, top right */
    rect(c, X + 66, Y + 8, 10, 10, '#8a4fd0'); rect(c, X + 63, Y + 12, 10, 10, '#f3e27a');
    /* white hooks */
    rect(c, X + 50, Y + 56, 2, 6, '#f4f2ec'); rect(c, X + 68, Y + 40, 2, 6, '#f4f2ec');
    /* the paper gift bag with the red flower, standing on the desk */
    var bx = X + 28, by = DESK_Y - 30;
    rect(c, bx + 4, by - 6, 1, 6, '#8f6a3c'); rect(c, bx + 15, by - 6, 1, 6, '#8f6a3c'); rect(c, bx + 4, by - 7, 12, 1, '#8f6a3c');
    rect(c, bx, by, 20, 30, '#cfa870'); rect(c, bx, by, 20, 1, '#e8c890'); rect(c, bx + 19, by, 1, 30, '#a07e4c');
    rect(c, bx + 6, by + 10, 8, 8, '#e3262e'); rect(c, bx + 4, by + 12, 12, 4, '#e3262e'); rect(c, bx + 8, by + 8, 4, 12, '#e3262e');
    rect(c, bx + 9, by + 13, 2, 2, '#ffd21f'); rect(c, bx + 3, by + 20, 4, 2, '#1fae4b'); rect(c, bx + 13, by + 20, 4, 2, '#1fae4b');

    /* THE CARDBOARD ROCKET (IMG_0656), standing over the join of the two
       boards: a tall box, two windows of blue tape, its flaps open at the top */
    var rx = 124, ry = 58, rw = 36, rh = 72;
    rect(c, rx + 2, ry + 3, rw, rh, 'rgba(60,52,44,0.28)');
    rect(c, rx, ry, rw, rh, R.cardboard); rect(c, rx, ry, 1, rh, '#d0a878'); rect(c, rx + rw - 1, ry, 1, rh, '#8a6638');
    rect(c, rx - 3, ry - 5, 14, 6, '#c49a66'); rect(c, rx + rw - 11, ry - 6, 14, 7, '#a67c48'); rect(c, rx, ry, rw, 1, '#8a6638');
    rect(c, rx + 3, ry + 5, rw - 6, 13, R.tape); rect(c, rx + 6, ry + 8, rw - 12, 7, '#1a2038');
    rect(c, rx + 3, ry + 22, rw - 6, 11, R.tape); rect(c, rx + 3, ry + 22, rw - 6, 1, '#5a7ae8');
    /* the box's own print, upside down as it stands: bars for the words,
       and where the maker's mark was, nothing */
    for (i = 0; i < 4; i++) rect(c, rx + 6, ry + 40 + i * 4, rw - 12 - (i & 1) * 6, 2, '#7a5a34');
    rect(c, rx + 11, ry + 58, 14, 9, '#e0a050'); rect(c, rx + 13, ry + 60, 10, 5, '#f4d8a0');
    c.save(); c.translate(-30, 0); backRow(c, DESK_Y); c.restore();
    /* rolls of ribbon and a sheaf of paper at the far end of the row */
    for (i = 0; i < 3; i++) { rect(c, 548 + i * 14, DESK_Y - 12, 12, 12, ['#ff5aa0', '#22d0c0', '#ffd21f'][i]); rect(c, 552 + i * 14, DESK_Y - 8, 4, 4, '#f4f2ec'); rect(c, 548 + i * 14, DESK_Y - 12, 12, 1, '#ffffff'); }
    rect(c, 592, DESK_Y - 4, 28, 4, '#f4f2ec'); rect(c, 594, DESK_Y - 7, 26, 3, '#ff8a1e'); rect(c, 590, DESK_Y - 9, 24, 2, '#4aa3ea');
    for (i = 0; i < 4; i++) rect(c, 6 + i * 5, DESK_Y - 16 - (i & 1) * 3, 3, 16 + (i & 1) * 3, ['#e3262e', '#1e63d6', '#1fae4b', '#ff8a1e'][i]);
    rect(c, 2, DESK_Y - 8, 28, 8, '#5b6066'); rect(c, 2, DESK_Y - 8, 28, 1, '#9ea3a8');
    return t;
  }

  function bakeClutter() {
    var t = makeCanvas(CLUT_W, LANE_H), c = t.ctx, r = mulberry32(646), x, i, D = DESK_Y;
    /* the loose bricks first, everywhere, so the big things stand in them */
    mound(c, r, 0, CLUT_W, 5, 9);
    for (x = 70; x < CLUT_W - 60; x += 150) mound(c, r, x + 40, x + 110, 8, 20);
    for (x = 2; x < CLUT_W - 4; x += 4 + ((r() * 6) | 0)) loose(c, r, x, D);

    /* THE PURPLE PIRATE SHIP on its wooden wheels, mast and all */
    var pl = shades(R.purple);
    rect(c, 6, D - 22, 62, 16, R.purple); rect(c, 6, D - 22, 62, 1, pl.lit); rect(c, 6, D - 7, 62, 1, pl.dark);
    rect(c, 2, D - 26, 12, 6, R.purple); rect(c, 58, D - 30, 12, 10, R.purple); rect(c, 58, D - 30, 12, 1, pl.lit);
    for (x = 12; x < 60; x += 12) { rect(c, x, D - 18, 6, 6, '#c9a0f0'); rect(c, x + 1, D - 17, 4, 4, '#4a2480'); }
    for (x = 8; x < 68; x += 8) rect(c, x, D - 22, 1, 16, pl.shade);
    rect(c, 34, D - 70, 3, 48, '#c99a5b'); rect(c, 34, D - 70, 1, 48, '#e6c08a');
    rect(c, 28, D - 58, 15, 2, '#c99a5b'); rect(c, 37, D - 68, 12, 8, R.purple); rect(c, 37, D - 68, 12, 1, pl.lit);
    rect(c, 14, D - 6, 8, 6, '#c99a5b'); rect(c, 16, D - 4, 4, 2, '#8a6638'); rect(c, 50, D - 6, 8, 6, '#c99a5b'); rect(c, 52, D - 4, 4, 2, '#8a6638');
    figure(c, 22, D - 22, R.red, '#1c1c22', '#1c1c22'); figure(c, 46, D - 22, R.blue, R.brickWhite, R.red);

    /* the wooden mallet car */
    rect(c, 82, D - 12, 24, 9, '#d8b078'); rect(c, 82, D - 12, 24, 1, '#f0d0a0'); rect(c, 92, D - 46, 3, 34, '#d8b078');
    rect(c, 88, D - 50, 11, 5, '#d8b078'); rect(c, 84, D - 5, 6, 5, '#3a3a44'); rect(c, 98, D - 5, 6, 5, '#3a3a44');

    /* a grey baseplate crowded with builds and figures */
    rect(c, 116, D - 3, 84, 3, R.plate); rect(c, 116, D - 3, 84, 1, '#c4c8cc');
    for (x = 118; x < 198; x += 4) rect(c, x, D - 4, 2, 1, '#c4c8cc');
    Lab.brick(c, 120, D - 19, 14, 16, R.orange, 2); Lab.brick(c, 122, D - 27, 10, 8, R.red, 2); rect(c, 124, D - 24, 2, 2, '#ffffff'); rect(c, 128, D - 24, 2, 2, '#ffffff');
    figure(c, 138, D - 3, R.green, '#1c1c22', 0); figure(c, 146, D - 3, R.red, R.blue, '#8a4a1a'); figure(c, 155, D - 3, '#1c1c22', '#5b6066', '#c4c8cc');
    Lab.brick(c, 163, D - 11, 16, 8, R.yellow, 4); Lab.brick(c, 167, D - 19, 8, 8, R.blue, 2);
    figure(c, 182, D - 3, R.orange, R.green, R.yellow); figure(c, 190, D - 3, R.blue, '#1c1c22', 0);

    /* THE TRUCK: yellow and blue, one big white wheel showing */
    rect(c, 212, D - 20, 44, 13, R.yellow); rect(c, 212, D - 20, 44, 1, '#fff0a0'); rect(c, 212, D - 8, 44, 1, '#b08a10');
    rect(c, 236, D - 20, 20, 9, '#2a9ae0'); rect(c, 236, D - 20, 20, 1, '#8ad0ff'); rect(c, 214, D - 26, 14, 6, '#1c1c22'); rect(c, 230, D - 24, 8, 4, '#f4f2ec');
    rect(c, 215, D - 11, 12, 11, '#1c1c22'); rect(c, 214, D - 10, 14, 9, '#1c1c22'); rect(c, 217, D - 9, 8, 7, '#f4f2ec'); rect(c, 220, D - 7, 2, 3, '#9aa0a8');
    rect(c, 243, D - 8, 9, 8, '#1c1c22'); rect(c, 245, D - 6, 5, 4, '#2a9ae0');

    /* the blue cone */
    for (i = 0; i < 14; i++) rect(c, 268 - (i >> 1), D - 14 + i, 1 + i, 1, i < 2 ? '#8ab4ff' : R.blue);

    /* where the back row used to be drawn: half-built things and crowds */
    /* a house with no roof yet: red walls, a window, a yellow door */
    Lab.brick(c, 280, D - 24, 34, 24, R.red, 4); for (i = D - 24; i < D; i += 6) rect(c, 280, i, 34, 1, '#a01820');
    rect(c, 286, D - 18, 9, 8, '#9ad8ff'); frame(c, 285, D - 19, 11, 10, '#f4f4f4'); rect(c, 301, D - 14, 8, 14, R.yellow); dot(c, 307, D - 7, '#1c1c22');
    Lab.brick(c, 280, D - 30, 10, 6, R.red, 2); Lab.brick(c, 304, D - 30, 10, 6, R.red, 2);
    /* baseplates stacked, and a crowd standing on the top one */
    for (i = 0; i < 4; i++) { rect(c, 322 + i * 2, D - 3 - i * 3, 64, 3, [R.plate, R.green, R.blue, R.plate][i]); rect(c, 322 + i * 2, D - 3 - i * 3, 64, 1, '#ffffff'); rect(c, 322 + i * 2, D - 1 - i * 3, 64, 1, 'rgba(10,6,18,0.35)'); }
    for (i = 0; i < 8; i++) figure(c, 332 + i * 7, D - 12, LOOSE[(i * 3) % 6], LOOSE[(i * 5 + 1) % 10], i % 3 ? LOOSE[(i + 4) % 9] : 0);
    /* a spaceship, grey and blue, nose up on a stand */
    rect(c, 398, D - 16, 46, 8, '#9ea3a8'); rect(c, 398, D - 16, 46, 1, '#d0d4d8'); rect(c, 406, D - 22, 22, 6, R.blue); rect(c, 410, D - 26, 10, 4, '#9ad8ff');
    rect(c, 392, D - 12, 8, 4, R.red); rect(c, 440, D - 20, 6, 12, '#5b6066'); rect(c, 444, D - 26, 4, 8, R.orange); rect(c, 414, D - 8, 12, 8, '#5b6066');
    /* a tower of rounds, a brick tree, a heap */
    for (i = 0; i < 7; i++) { rect(c, 456, D - 6 - i * 6, 8, 6, LOOSE[i % 6]); rect(c, 456, D - 6 - i * 6, 8, 1, '#ffffff'); rect(c, 455, D - 4 - i * 6, 10, 2, LOOSE[i % 6]); }
    rect(c, 478, D - 12, 4, 12, '#8a4a1a'); rect(c, 472, D - 22, 16, 10, R.green); rect(c, 475, D - 28, 10, 6, R.green); rect(c, 478, D - 32, 4, 4, R.green); rect(c, 472, D - 22, 16, 1, '#7ae89a');
    mound(c, r, 492, 566, 10, 30);
    figure(c, 520, D - 30, R.yellow, R.red, R.blue); Lab.brick(c, 540, D - 34, 14, 8, R.purple, 3);

    /* a second baseplate, lying flat, a red 2x2 alone on it */
    rect(c, 574, D - 2, 76, 2, R.plate); for (x = 576; x < 648; x += 4) rect(c, x, D - 3, 2, 1, '#c4c8cc');
    Lab.brick(c, 628, D - 10, 10, 8, R.red, 2);
    /* THE ROBOT with the rainbow sides */
    var rb = [R.red, R.orange, R.yellow, R.green, R.blue, R.purple];
    for (i = 0; i < 6; i++) rect(c, 584, D - 28 + i * 4, 24, 4, rb[i]);
    rect(c, 584, D - 28, 1, 24, '#ffffff'); rect(c, 606, D - 28, 2, 24, 'rgba(10,6,18,0.3)');
    rect(c, 588, D - 38, 16, 10, '#5b6066'); rect(c, 588, D - 38, 16, 1, '#9ea3a8'); rect(c, 591, D - 35, 3, 3, '#7af0ff'); rect(c, 598, D - 35, 3, 3, '#7af0ff');
    rect(c, 594, D - 41, 4, 3, '#1c1c22'); rect(c, 580, D - 24, 4, 10, '#5b6066'); rect(c, 608, D - 24, 4, 10, '#5b6066');

    /* THE BOX: dark blue, and it says so - in the game's words, not the
       real box's (those are its maker's): FLAP FALL WEAVE DODGE, THINK
       LIKE A DOODAD. Where the maker's round mark was, the game's own:
       the doodad off the favicon, as the Cabinets' navy mug wears it. */
    var bx = 654, by = D - 48, bw = 86, bh = 48;
    rect(c, bx, by, bw, bh, '#1c2f6a'); rect(c, bx, by, bw, 1, '#4a66b8'); rect(c, bx + bw - 2, by, 2, bh, '#101c44'); rect(c, bx, by + bh - 1, bw, 1, '#101c44');
    Font.draw(c, 'FLAP FALL', bx + 5, by + 5, { scale: 1, colour: '#f4f2ec' });
    Font.draw(c, 'WEAVE DODGE', bx + 5, by + 14, { scale: 1, colour: '#f4f2ec' });
    Font.draw(c, 'THINK LIKE A', bx + 5, by + 26, { scale: 1, colour: '#ffd21f' });
    Font.draw(c, 'DOODAD', bx + 5, by + 35, { scale: 1, colour: '#ffd21f' });
    var mx = bx + 72, my = by + 36;
    rect(c, mx, my, 3, 1, '#c9873c'); rect(c, mx, my + 1, 5, 4, '#c9873c'); rect(c, mx + 1, my + 3, 3, 1, '#7a4a1c');
    dot(c, mx + 3, my + 1, '#000000'); rect(c, mx + 5, my + 2, 2, 1, '#f3cc84');

    figure(c, 646, D, R.purple, '#1c1c22', R.orange);
    /* a heap of bricks, any colour, at the far end */
    for (i = 0; i < 5; i++) for (x = 0; x < 5 - i; x++) Lab.brick(c, 744 + i * 6 + x * 12, D - 6 - i * 6, 12, 6, LOOSE[(i * 3 + x * 2) % 7], 2);
    figure(c, 766, D - 30, R.red, R.blue, R.yellow);

    /* dimmed a touch: behind the towers, and it should look it */
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(20,14,30,0.10)'; c.fillRect(0, 0, CLUT_W, LANE_H);
    c.globalCompositeOperation = 'source-over';
    return t;
  }

  /* THE DESK, rows FLOOR..270: its white top going away (bricks lying on
     it), its edge, and under the edge the drawer fronts and an open cubby
     with the teal bins in it */
  function bakeDesk() {
    var Wd = 480, t = makeCanvas(Wd, VH - FLOOR), c = t.ctx, r = mulberry32(660), x, i;
    rect(c, 0, 0, Wd, 28, P.desk);
    rect(c, 0, 0, Wd, 1, P.deskLit); rect(c, 0, 1, Wd, 7, '#f7f5f0');
    for (x = 3; x < Wd - 8; x += 6 + ((r() * 9) | 0)) {
      var w = 4 + ((r() * 3) | 0) * 2, col = LOOSE[(r() * 9) | 0], yy = 2 + ((r() * 3) | 0);
      rect(c, x + 1, yy + 3, w, 1, '#cfd2d6'); Lab.brick(c, x, yy, w, 3, col, 0);
    }
    rect(c, 0, 8, Wd, 2, P.deskShade); rect(c, 0, 10, Wd, 1, P.deskDeep);
    rect(c, 0, 11, Wd, 17, '#e9e6de');
    /* drawer, drawer, cubby, door: 120 px a unit */
    for (x = 0; x < Wd; x += 240) {
      for (i = 0; i < 2; i++) {
        var dx = x + i * 82;
        rect(c, dx, 11, 1, 17, P.deskDeep); rect(c, dx + 81, 11, 1, 17, P.deskDeep);
        rect(c, dx + 28, 12, 26, 3, P.deskGap); rect(c, dx + 30, 15, 22, 1, P.deskGap); rect(c, dx + 2, 11, 78, 1, '#ffffff');
      }
      rect(c, x + 164, 11, 46, 17, '#3a3640'); rect(c, x + 164, 11, 46, 3, '#24202a');
      rect(c, x + 170, 16, 30, 5, '#3a9aa8'); rect(c, x + 170, 16, 30, 1, '#7ad0dc'); rect(c, x + 170, 22, 30, 6, '#2f8494'); rect(c, x + 170, 22, 30, 1, '#7ad0dc');
      rect(c, x + 210, 11, 1, 17, P.deskDeep); rect(c, x + 239, 11, 1, 17, P.deskDeep);
    }
    return t;
  }

  /* -------------------------------------------------- the small things */
  function grid(rows, pal) {
    var t = makeCanvas(rows[0].length, rows.length), c = t.ctx;
    for (var y = 0; y < rows.length; y++) for (var x = 0; x < rows[y].length; x++) {
      var ch = rows[y].charAt(x);
      if (pal[ch]) dot(c, x, y, pal[ch]);
    }
    return t;
  }
  /* a gift keeps a white keyline (the tint, and a red light, must never
     eat it): the sprite with a 1 px white ring under it */
  function keyed(t) {
    var o = makeCanvas(t.w + 2, t.h + 2), c = o.ctx;
    [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(function (d) { c.drawImage(t.canvas, d[0], d[1]); });
    c.globalCompositeOperation = 'source-in'; c.fillStyle = '#ffffff'; c.fillRect(0, 0, o.w, o.h);
    c.globalCompositeOperation = 'source-over'; c.drawImage(t.canvas, 1, 1);
    return o;
  }
  var FLAME = ['....h.....', '...hh.....', '...hfh....', '..hffh..h.', '..hfffh.hh', '.hfffffhfh', '.hfFFfffFh', 'hffFFFffFf',
               'hfFFyFFfFf', 'hfFyyyFFff', 'hfFyyyyFff', '.fFFyyFFf.', '.dfFFFFfd.', '..dddddd..', '.dfhhhhfd.', '.dddddddd.'];
  var LIME = ['..hhhh..', '.hllllL.', '.llllllL', '.LLLLLL.', 'hhhhhhhL', 'hllllllL', 'hllllllL', 'hllllllL', 'lllllllL', '.LLLLLL.'];
  var GOLD = ['..hhh...hhh...', '..hggD..hggD..', 'hhhhhhhhhhhhhh', 'hggwwgggggggDD', 'hgwwggggggggDD', 'hggggggggggwDD',
              'hgggggggggwwDD', 'hggggggggggggD', 'hDDDDDDDDDDDDD', 'DDDDDDDDDDDDDD'];
  var PALM = ['..pp...pp.....', '.pPPp.pPPpp...', 'pPPPPpPPPPPp..', 'pP.pPPPPp.pPp.', 'p..pPPPPPp.pP.', '..pPpttpPPp.p.', '.pPp.tT.pPPp..',
              '.pp..tt..pPp..', '.p...tT...pp..', '.....tt...p...', '.....tT.......', '.....tt.......', '.....tT.......', '.....tt.......',
              '....tttt......', '..gggggggg....', '.gGGGGGGGGg...', '.gggggggggg...'];

  function bakeBricks() {
    /* THE LOOSE BRICKS that fall: a 2x2 and a 2x4 in each of the six
       colours, eight turns each, with the box cut from each turn's own
       pixels. Turned once, here; nothing rotates a canvas in a draw. */
    T.brick = []; T.brickBox = [];
    for (var ci = 1; ci <= 6; ci++) {
      T.brick[ci] = [[], []]; T.brickBox[ci] = [[], []];
      for (var lg = 0; lg < 2; lg++) {
        var w = lg ? 16 : 10, src = makeCanvas(w + 2, 12), s = src.ctx;
        rect(s, 0, 2, w + 2, 10, P.outline);
        for (var k = 0; k < (lg ? 4 : 2); k++) rect(s, 1 + Math.round((w / (lg ? 4 : 2)) * (k + 0.5) - 2.5), 0, 5, 3, P.outline);
        Lab.brick(s, 1, 3, w, 8, HEX[ci], lg ? 4 : 2);
        for (var f = 0; f < 8; f++) {
          var N = 22, t = makeCanvas(N, N), c = t.ctx;
          c.save(); c.translate(N / 2, N / 2); c.rotate(f * TAU / 8); c.drawImage(src.canvas, -(w + 2) / 2, -6); c.restore();
          /* hard edges: a turned pixel is there or it is not */
          var img = c.getImageData(0, 0, N, N), d = img.data, x0 = N, y0 = N, x1 = 0, y1 = 0;
          for (var i = 0; i < N * N; i++) {
            if (d[i * 4 + 3] < 110) d[i * 4 + 3] = 0;
            else { d[i * 4 + 3] = 255; var px = i % N, py = (i / N) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
          }
          c.putImageData(img, 0, 0);
          T.brick[ci][lg][f] = t;
          T.brickBox[ci][lg][f] = [x0 - N / 2 + 1, y0 - N / 2 + 1, x1 - x0 - 1, y1 - y0 - 1];
        }
      }
    }
  }

  function bakeSmall() {
    T.flame = keyed(grid(FLAME, { h: '#ffb0a0', f: '#ff3b2a', F: '#ff7a2a', y: '#ffe08a', d: '#a01410' }));
    T.lime = keyed(grid(LIME, { h: P.limeHi, l: P.lime, L: P.limeDeep }));
    T.goldBrick = keyed(grid(GOLD, { h: P.goldHi, g: P.gold, w: '#ffffff', D: P.goldDeep }));
    T.palm = grid(PALM, { p: P.palmDeep, P: P.palm, t: P.palmTrunk, T: '#8a6638', g: '#1f8f42', G: '#3fc47a' });
    /* the litter: bricks, a wheel, a figure's hat, a rubber band */
    T.litter = [];
    var i, t;
    for (i = 0; i < 4; i++) { t = makeCanvas(10, 6); Lab.brick(t.ctx, 0, 2, 10, 4, HEX[1 + i], 2); T.litter.push(t); }
    t = makeCanvas(8, 8); rect(t.ctx, 1, 0, 6, 8, '#1c1c22'); rect(t.ctx, 0, 1, 8, 6, '#1c1c22'); rect(t.ctx, 2, 2, 4, 4, '#c4c8cc'); rect(t.ctx, 3, 3, 2, 2, '#5b6066'); T.litter.push(t);
    t = makeCanvas(9, 5); rect(t.ctx, 2, 0, 5, 3, '#8a4a1a'); rect(t.ctx, 0, 3, 9, 2, '#8a4a1a'); rect(t.ctx, 2, 0, 5, 1, '#c07a3a'); T.litter.push(t);
    t = makeCanvas(12, 4); rect(t.ctx, 1, 0, 10, 1, '#ff5aa0'); rect(t.ctx, 0, 1, 1, 2, '#ff5aa0'); rect(t.ctx, 11, 1, 1, 2, '#ff5aa0'); rect(t.ctx, 1, 3, 10, 1, '#c03a78'); T.litter.push(t);
    t = makeCanvas(6, 5); Lab.brick(t.ctx, 0, 2, 6, 3, R.orange, 1); T.litter.push(t);
  }

  function build() {
    if (T.wall) return;
    led.build();
    T.band = []; T.studs = [];
    for (var i = 1; i <= 6; i++) { T.band[i] = bakeBand(i); T.studs[i] = bakeStuds(i); }
    T.plate = bakePlate();
    T.wall = bakeWall();
    T.pegs = bakePegs();
    T.clutter = bakeClutter();
    T.pegsV = led.vivid(T.pegs); T.clutterV = led.vivid(T.clutter); T.wallV = led.vivid(T.wall, 0.45);
    T.deskTile = bakeDesk();
    bakeBricks();
    bakeSmall();
  }

  /* ======================================================= DRAWING */

  /* THE LETTER BOARD'S WORDS. Three lines, and THE BOARD ALWAYS TELLS
     THE TRUTH ABOUT THE LIGHT: its words are not remembered, they are
     read off the strip, where the board hangs, at the moment it is drawn.
     In plain light it says what the real one says. In a rule colour it
     says good night to that colour - which is the rule, in the board's
     own voice: red has gone to bed. (It used to keep its own note of
     "the last colour" and speak at most every 8 s, so it skipped changes
     and named colours two changes old.) While it is re-lettering each
     letter is some other letter, off a hash of the clock, so it clatters
     without a die. */
  var BOARD_ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var UPPER = { red: 'RED', yellow: 'YELLOW', green: 'GREEN', blue: 'BLUE' };
  /* the light on a board whose left edge is at screen x: the strip's
     colour at its middle ('party' in a party, whatever stripe is on it) */
  function boardLight(bx) {
    var st = led.state(), x = clamp(bx + BOARD.w / 2, 0, VW - 1);
    return st.phase === 2 && x < st.fx ? st.old : st.col;
  }
  function boardLines(st, light) {
    var w = st ? st.board : '';
    if (w === 'dead') return ['GOOD NIGHT', 'DOODAD', ''];
    if (w === 'nice') return ['', 'NICE', ''];
    if (w === 'door') return ['THROUGH', 'THE WALL', 'I MEAN DOOR'];
    if (light === 'party') return ['PARTY', 'PARTY', 'I MEAN PARTY'];
    if (UPPER[light]) return ['GOOD NIGHT', UPPER[light], 'I MEAN IT'];
    return ['GOOD NIGHT', 'BACON', 'I MEAN PUG'];
  }
  /* the wall's tile is one screen wide, so the board can be going off
     the left as its next lap comes on at the right: copy 0 and copy 1 */
  function boardX(scroll, k) { return Math.round(BOARD.x - wrap(scroll * PAR_WALL, WALL_W)) + k * WALL_W; }
  function drawBoardText(ctx, scroll, st, still) {
    for (var k = 0; k < 2; k++) {
      var bx = boardX(scroll, k);
      if (bx < -BOARD.w || bx > VW) continue;
      /* (a menu's steady light is its `still`; GET READY's is white) */
      var lines = boardLines(st, still ? still.col : st ? boardLight(bx) : 'white');
      var ct = st ? (k ? st.bt1 : st.bt0) : 0, clat = ct > 0, tick = Math.floor(ct * 24);
      for (var i = 0; i < 3; i++) {
        var s = lines[i];
        if (clat) {
          var o = '';
          for (var j = 0; j < s.length; j++) o += s.charAt(j) === ' ' ? ' ' : BOARD_ABC.charAt(hash(tick * 97 + i * 31 + j * 7) % 26);
          s = o;
        }
        if (s) Font.draw(ctx, s, bx + BOARD.w / 2, CEIL + BOARD.y + 9 + i * 11 + (clat ? (hash(tick + i) & 1) : 0), { scale: 1, colour: R.letters, align: 'center' });
      }
    }
  }

  function drawRoom(ctx, scroll, st, still) {
    tileX(ctx, T.wall.canvas, scroll * PAR_WALL, CEIL);
    drawBoardText(ctx, scroll, st, still);
    tileX(ctx, T.pegs.canvas, scroll * PAR_PEG, CEIL);
    tileX(ctx, T.clutter.canvas, scroll * PAR_CLUT, CEIL);
  }
  /* THE TOYS KEEP THEIR COLOURS. The wall, the boards and every white
     thing take the light's full tint; then the vivid pixels of the two
     toy planes are laid back over, only leaning toward the light - the
     pegboard's, cut away wherever the clutter stands in front of them. */
  var TOY_K = 0.24, toyScroll = 0;
  function paintToys(c) {
    tileX(c, T.pegsV.canvas, toyScroll * PAR_PEG, CEIL);
    c.globalCompositeOperation = 'destination-out';
    tileX(c, T.clutter.canvas, toyScroll * PAR_CLUT, CEIL);
    c.globalCompositeOperation = 'source-over';
    tileX(c, T.clutterV.canvas, toyScroll * PAR_CLUT, CEIL);
  }
  /* and the wall's own colour - THE PAINTING, the rainbow, the drawing -
     the same way, a little more lit (it hangs right under the strip),
     cut away wherever the desk's things stand in front of it */
  var ART_K = 0.35;
  function paintArt(c) {
    tileX(c, T.wallV.canvas, toyScroll * PAR_WALL, CEIL);
    c.globalCompositeOperation = 'destination-out';
    tileX(c, T.pegs.canvas, toyScroll * PAR_PEG, CEIL);
    tileX(c, T.clutter.canvas, toyScroll * PAR_CLUT, CEIL);
    c.globalCompositeOperation = 'source-over';
  }
  function drawBackdrop(ctx, scroll, obstacles, run) {
    drawRoom(ctx, scroll, S);
    led.tint(ctx, CEIL, LANE_H, led.GLOW_ROWS);
    toyScroll = scroll;
    led.layer(ctx, CEIL, LANE_H, paintArt, ART_K);
    led.layer(ctx, CEIL, LANE_H, paintToys, TOY_K);
    /* THE ROBOT IS WATCHING THE STRIP: its two eyes are whatever colour
       the light is where it stands */
    var rx = Math.round(591 - wrap(scroll * PAR_CLUT, CLUT_W));
    if (rx < -12) rx += CLUT_W;
    if (rx < VW) {
      var eye = led.at(rx + 5) === 'white' ? '#7af0ff' : led.hexAt(rx + 5);
      rect(ctx, rx, CEIL + DESK_Y - 35, 3, 3, eye); rect(ctx, rx + 7, CEIL + DESK_Y - 35, 3, 3, eye);
      dot(ctx, rx, CEIL + DESK_Y - 35, '#ffffff'); dot(ctx, rx + 7, CEIL + DESK_Y - 35, '#ffffff');
    }
  }
  function drawCeiling(ctx, scroll) { led.ceiling(ctx, scroll); }
  function drawFloor(ctx, scroll) {
    tileX(ctx, T.deskTile.canvas, scroll, FLOOR);
    led.tint(ctx, FLOOR, VH - FLOOR, 0);
  }
  /* THE CALM DESK, for a menu: the room under a steady blue strip, and
     two towers standing in it with their blue bands gone to ghosts */
  var MENU_STILL = { col: 'blue', t: 0.3 };
  var MENU_TOWERS = [{ x: 150, gapY: 92, gapH: 96, th: 40, bh: 48, t0: 4, t1: 1, b0: 2, b1: 4, g0: 1, g1: 0, g2: 0, g3: 1, g4: 0, wall: false, wc: 0, seed: 7 },
                     { x: 520, gapY: 70, gapH: 96, th: 0, bh: 48, t0: 3, t1: 0, b0: 4, b1: 5, g0: 0, g1: 0, g2: 1, g3: 0, g4: 0, wall: false, wc: 0, seed: 9 }];
  function drawMenuBackdrop(ctx, scroll) {
    drawRoom(ctx, scroll, null, MENU_STILL);
    led.tint(ctx, CEIL, LANE_H, led.GLOW_ROWS, MENU_STILL);
    toyScroll = scroll;
    led.layer(ctx, CEIL, LANE_H, paintArt, ART_K, MENU_STILL);
    led.layer(ctx, CEIL, LANE_H, paintToys, TOY_K, MENU_STILL);
    led.ceiling(ctx, scroll, MENU_STILL);
    for (var i = 0; i < MENU_TOWERS.length; i++) {
      var m = MENU_TOWERS[i], sx = Math.round(wrap(m.x - scroll, 760) - 80);
      if (sx < -50 || sx > VW + 10) continue;
      var x0 = m.x; m.x = sx; drawPillar(ctx, m, MENU_STILL); m.x = x0;
    }
    tileX(ctx, T.deskTile.canvas, scroll, FLOOR);
    led.tint(ctx, FLOOR, VH - FLOOR, 0, MENU_STILL);
  }

  /* ------------------------------------------------------- the towers

     A TOWER'S BANDS, live, off the pillar's own numbers: the top half
     hangs from its plate under the strip, an outer band `th` tall (0 =
     the half is one band) and an inner band down to the gap; the bottom
     half stands on its plate the same way. A WALL has a fifth band in
     the gap itself. The gap's edges are read live (Alpha's aura moves
     them), and it is always the band AT the gap that gives.
     Each entry: [y, h, colour index, ghost state, slot]. */
  var BANDS = [];
  function bandsOf(ob) {
    BANDS.length = 0;
    var gy = ob.gapY, gb = ob.gapY + ob.gapH, y0 = CEIL + PLATE, y1 = FLOOR - PLATE;
    if (ob.th > 0) {
      BANDS.push([y0, ob.th, ob.t0, ob.g0, 0]);
      if (gy - y0 - ob.th > 0) BANDS.push([y0 + ob.th, gy - y0 - ob.th, ob.t1, ob.g1, 1]);
    } else if (gy - y0 > 0) BANDS.push([y0, gy - y0, ob.t0, ob.g0, 0]);
    if (ob.bh > 0) {
      if (y1 - ob.bh - gb > 0) BANDS.push([gb, y1 - ob.bh - gb, ob.b1, ob.g3, 3]);
      BANDS.push([y1 - ob.bh, ob.bh, ob.b0, ob.g2, 2]);
    } else if (y1 - gb > 0) BANDS.push([gb, y1 - gb, ob.b0, ob.g2, 2]);
    if (ob.wall) BANDS.push([gy, ob.gapH, ob.wc, ob.g4, 4]);
    return BANDS;
  }

  function drawBand(ctx, x, y, h, ci, top) {
    var tile = T.band[ci].canvas, sy, done = 0, n;
    /* courses are counted from the root (the lid for a top band, the desk
       for a bottom one), so a band's bricks hold still when the gap moves */
    sy = top ? wrap(y - (CEIL + PLATE), 16) : wrap(16 - wrap(FLOOR - PLATE - y, 16), 16);
    while (done < h) {
      n = Math.min(h - done, 128 - sy);
      ctx.drawImage(tile, 0, sy, W, n, x, y + done, W, n);
      done += n; sy = 0;
    }
    var s = shades(HEX[ci]);
    rect(ctx, x, y + h - 1, W, 1, s.dark);
    if (!top) {
      /* studs up: the top two rows are the studs, the row under them lit */
      rect(ctx, x, y, W, 2, P.outline);
      ctx.drawImage(T.studs[ci].canvas, x, y);
      rect(ctx, x, y + 2, W, 1, s.lit);
    } else rect(ctx, x, y, W, 1, s.lit);
    rect(ctx, x, y, 1, h, P.outline); rect(ctx, x + W - 1, y, 1, h, P.outline);
  }

  function drawPillar(ctx, ob, still) {
    var x = Math.round(ob.x), i, b, gt = still ? still.t : undefined;
    if (x > VW + 8 || x + W + 8 < 0) return;
    var bs = bandsOf(ob);
    /* the two plates: under the strip, and on the desk */
    ctx.drawImage(T.plate.canvas, x - 4, CEIL);
    ctx.drawImage(T.plate.canvas, x - 4, FLOOR - PLATE);
    for (i = 0; i < bs.length; i++) {
      b = bs[i];
      if (b[3]) continue;
      drawBand(ctx, x, b[0], b[1], b[2], b[4] < 2 || (b[4] === 4));
    }
    /* A BAND ABOUT TO GO (its colour is the colour the strip has
       announced, and the front has not reached it) is still whole and
       still kills - and the ghost's dotted outline is already crawling
       round it. The room lays the sparkle on it (led.front). */
    if (!still) for (i = 0; i < bs.length; i++) {
      b = bs[i];
      if (!b[3] && b[2] <= 4 && led.going(NAMES[b[2]], x + W / 2)) led.dotRim(ctx, x, b[0], W, b[1], NAMES[b[2]]);
    }
    /* A WALL'S DOOR FRAME: white bricks round the bricked-up gap, there
       before it opens and after, so the way through is known from the
       moment the wall is in sight */
    if (ob.wall) {
      var gy = ob.gapY, gh = ob.gapH, k2, tt = still ? still.t : led.state().t;
      for (k2 = 0; k2 < 2; k2++) {
        var fy = k2 ? gy + gh : gy - 4;
        rect(ctx, x - 5, fy, W + 10, 4, P.brickWhite); rect(ctx, x - 5, fy, W + 10, 1, P.deskLit);
        rect(ctx, x - 5, fy + 3, W + 10, 1, P.deskDeep); frame(ctx, x - 6, fy - 1, W + 12, 6, P.outline);
        /* a stud at each corner: it is built, it is a doorway */
        rect(ctx, x - 5, fy + (k2 ? 5 : -3), 5, 2, P.brickWhite); rect(ctx, x + W, fy + (k2 ? 5 : -3), 5, 2, P.brickWhite);
      }
      if (!ob.g4) {
        /* STILL SHUT: its colour's own shape on a white plate in the
           middle of the door, and two arrows blinking at it */
        var my = Math.round(gy + gh / 2);
        rect(ctx, x + 9, my - 9, 16, 16, P.outline); rect(ctx, x + 10, my - 8, 14, 14, '#ffffff');
        led.icon(ctx, NAMES[ob.wc], x + 13, my - 6);
        if (Math.floor(tt * 4) & 1) {
          for (k2 = 0; k2 < 5; k2++) { rect(ctx, x - 14 + k2, my - 4 + k2, 1, 9 - k2 * 2, '#ffffff'); }
          rect(ctx, x - 15, my - 5, 1, 11, P.outline);
        }
      }
    }
    /* the ghosts over everything solid, so a dotted edge is never hidden */
    for (i = 0; i < bs.length; i++) {
      b = bs[i];
      if (!b[3]) continue;
      /* the ghost of the bricks themselves, faint, under the room's own
         ghost picture: what was there is still told */
      /* (2 = about to be solid again: the bricks are half way back) */
      var a = ctx.globalAlpha;
      ctx.globalAlpha = a * (b[3] === 2 ? 0.4 : 0.16);
      ctx.drawImage(T.band[b[2]].canvas, 0, 0, W, Math.min(128, b[1]), x, b[0], W, Math.min(128, b[1]));
      ctx.globalAlpha = a;
      led.ghostRect(ctx, x, b[0], W, b[1], NAMES[b[2]], b[3], ob.seed + b[4] * 13, gt);
      if (b[1] >= 20) {
        ctx.globalAlpha = a * 0.8;
        led.icon(ctx, NAMES[b[2]], x + 13, Math.round(b[0] + b[1] / 2) - 4);
        ctx.globalAlpha = a;
      }
    }
    /* the light's own rim down the tower's two edges, inside the 34 */
    var hx = still ? LED[still.col] : led.hexAt(x + W / 2);
    for (i = 0; i < bs.length; i++) {
      b = bs[i];
      if (!b[3]) { Tint.rect(ctx, x, b[0], 1, b[1], hx, 7); Tint.rect(ctx, x + W - 1, b[0], 1, b[1], hx, 7); }
    }
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'boon') drawBoon(ctx, ob);
    else if (ob.type === 'litter') drawLitter(ctx, ob);
  }

  /* ------------------------------------------------- the falling bricks */
  function kindOf(ob) { return ob.gold ? 'gold' : ob.spicy ? 'flame' : ob.sour ? 'lime' : 'brick'; }

  function frameOf(ob) { return Math.floor(wrap(ob.spin || 0, TAU) / TAU * 8) % 8; }
  function boxOf(ob) { return T.brickBox[ob.c][ob.long ? 1 : 0][frameOf(ob)]; }
  var GIFT = { gold: [P.goldHi, P.gold], flame: [P.flameHi, P.flame], lime: [P.limeHi, P.lime] };

  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), k = kindOf(ob), bx;
    if (k === 'brick') {
      if (ob.g) {
        bx = boxOf(ob);
        var gy = Math.max(CEIL, y + bx[1]);
        led.ghostRect(ctx, x + bx[0], gy, bx[2], y + bx[1] + bx[3] - gy, NAMES[ob.c], ob.g, ob.seed);
        return;
      }
      blitBelowCeil(ctx, T.brick[ob.c][ob.long ? 1 : 0][frameOf(ob)].canvas, x - 11, y - 11);
      return;
    }
    /* (A GIFT GLOWS, A HAZARD NEVER DOES: the light behind a gift is the
       house's, laid by the engine for the whole room - none of ours here.) */
    var t = k === 'gold' ? T.goldBrick : k === 'flame' ? T.flame : T.lime;
    var bob = k === 'flame' ? Math.round(Math.sin((ob.age || 0) * 9) * 0.6) : 0;
    blitBelowCeil(ctx, t.canvas, x - (t.w >> 1) + bob, y - (t.h >> 1));
  }
  /* the spot on the desk under whatever is coming: none under a ghost
     (it is not there), the gift's own colour under a gift */
  function drawDropSpot(ctx, ob) {
    if (ob.broken > 0 || ob.g) return;
    var k = clamp((ob.y - CEIL) / LANE_H, 0, 1), w = 13 - Math.round(6 * k), kind = kindOf(ob);
    Tint.rect(ctx, Math.round(ob.x - w / 2), FLOOR - 1, w, 2, kind === 'brick' ? P.void : GIFT[kind][1], 5 + Math.round(9 * k));
  }
  /* what is left: the brick lying flat on the desk; a gift sitting there */
  function drawDropSplat(ctx, ob) {
    var x = Math.round(ob.x), a = ctx.globalAlpha, k = kindOf(ob), t;
    ctx.globalAlpha = a * clamp(ob.broken / 0.5, 0, 1);
    if (k === 'brick') {
      t = T.brick[ob.c][ob.long ? 1 : 0][0];
      Tint.rect(ctx, x - 8, FLOOR, 16, 1, P.void, 5);
      ctx.drawImage(t.canvas, x - 11, FLOOR - 17);
    } else {
      t = k === 'gold' ? T.goldBrick : k === 'flame' ? T.flame : T.lime;
      ctx.drawImage(t.canvas, x - (t.w >> 1), FLOOR - t.h + 1);
    }
    ctx.globalAlpha = a;
  }

  /* THE TOY PALM, the spare life: the jade every spare life wears */
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    if (!ob.held) Tint.rect(ctx, Math.round(ob.x) - 7, FLOOR - 1, 14, 2, P.void, 6);
    var x = Math.round(ob.x + ob.dx), y = Math.round(FLOOR - 9 + ob.dy), i;
    var pulse = 0.8 + 0.2 * Math.sin(ob.phase + (ob.age || 0) * 2.6), r = Math.round(20 + pulse * 6);
    glow(ctx, x, y, r, 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')',
         'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    ctx.drawImage(T.palm.canvas, x - 7, y - 9);
    for (i = 0; i < 3; i++) {
      var k = wrap(ob.phase * 0.22 + (ob.age || 0) * 0.3 + i * 0.34, 1);
      dot(ctx, x - 6 + i * 6, y - 12 - Math.round(k * 10), i === 1 ? P.palmHi : P.lifePale);
    }
  }
  function drawLitter(ctx, ob) {
    var t = T.litter[ob.kind % T.litter.length];
    ctx.drawImage(t.canvas, Math.round(ob.x), FLOOR - t.h);
  }

  /* ==================================================== GENERATION */

  /* a band's colour: the four rule colours and the two that are always
     there. Early on (only red and blue are ever lit) the towers lean red
     and blue, so the rule is met at once and often. */
  function pickColour(score, a, b) {
    var w = score < ALL_AT ? [0, 3, 1, 1, 3, 1.2, 0.8] : [0, 2, 2, 2, 2, 1.2, 0.8];
    var sum = 0, i, r;
    for (i = 1; i <= 6; i++) { if (i === a || i === b) w[i] = 0; sum += w[i]; }
    r = rand(0, sum);
    for (i = 1; i <= 6; i++) { r -= w[i]; if (r <= 0) return i; }
    return 5;
  }
  /* how tall the OUTER band of a half is: 40..64 in whole courses when
     the half has room for a door AND a band at the gap of 28 or more;
     else 0, and the half is a single band */
  function outerOf(h) {
    if (h < 72) return 0;
    return COURSE * randInt(5, Math.min(8, Math.floor((h - 28) / COURSE)));
  }

  function makePillar(x, gapY, gapH, run) {
    var L = run && run.ledger, score = (run && run.score) || 0;
    gapY = Math.round(gapY); gapH = Math.round(gapH);
    var n = L ? (L.tdN = (L.tdN || 0) + 1) : 0;
    var th = outerOf(gapY - CEIL - PLATE), bh = outerOf(FLOOR - PLATE - gapY - gapH);
    var t0 = pickColour(score, 0, 0), t1 = th ? pickColour(score, t0, 0) : 0;
    var b0 = pickColour(score, 0, 0), b1 = bh ? pickColour(score, b0, 0) : 0;
    var wall = false, wc = 0;
    var can = L && score >= FAST_AT && n - (L.tdWallN || -99) >= WALL_REST && chance(WALL_P) ? wallCanBe(x, run) : 0;
    /* the door's colour: one of the four, and not its neighbours' - or,
       when the strip is already on its way to a colour, that colour */
    if (can > 0 && (can === (th ? t1 : t0) || can === (bh ? b1 : b0))) can = 0;
    if (can) {
      wall = true; L.tdWallN = n; L.td.wallHold = true;
      wc = can > 0 ? can : pickRule(th ? t1 : t0, bh ? b1 : b0);
      tally.walls++;
    }
    var ob = { type: 'pillar', x: x, w: W, gapY: gapY, gapH: gapH, scored: false,
               th: th, bh: bh, t0: t0, t1: t1, b0: b0, b1: b1, wall: wall, wc: wc,
               g0: 0, g1: 0, g2: 0, g3: 0, g4: 0,
               pay: 1, thru: 0, big: 0, n: n, seed: randInt(1, 100000) };
    /* born under whatever light is out there already */
    ob.g0 = led.born(NAMES[t0], x + W / 2); ob.g1 = led.born(NAMES[t1], x + W / 2);
    ob.g2 = led.born(NAMES[b0], x + W / 2); ob.g3 = led.born(NAMES[b1], x + W / 2);
    ob.g4 = wall ? led.born(NAMES[wc], x + W / 2) : 0;
    return ob;
  }
  /* MAY THIS PLANK BE A WALL? Only if the strip can keep the wall's
     appointment WITHOUT BREAKING ITS WORD TO ANYTHING ELSE. Two ways:
       - the strip has ALREADY ANNOUNCED a rule colour (it is chasing it,
         or its front is still crossing the room): the wall is built in
         that colour, and the change the player was told about is the one
         that opens it. Answer: that colour's index.
       - the strip is holding (nothing announced, nothing waiting), it is
         not a party, a rule colour up there has had WALL_AGE seconds (so
         with the chase it gets its full MIN_HOLD), and there is room for
         the WHOLE chase before WALL_BY at the room's speed now: the wall
         may be any colour and will ask for it. Answer: -1.
     Otherwise 0, and the plank is an ordinary tower. Never while another
     wall has the strip. (Walls used to be built regardless and the
     appointment forced: it cut colours off after half a second, and
     swapped a colour already announced for another - "often confusing on
     what's actually going to change".) */
  function wallCanBe(x, run) {
    var st = led.state(), td = run.ledger.td, to;
    if (!td || td.wallHold || st.pend) { tally.wallsNo++; return 0; }
    if (st.phase !== 0) {
      to = st.phase === 1 ? st.next : st.col;
      if (led.isRule(to) && (st.phase === 1 ? st.col : st.old) !== 'party') return NAMES.indexOf(to);
      tally.wallsNo++; return 0;
    }
    if (st.col === 'party' || (led.isRule(st.col) && run.time - td.colAt < WALL_AGE)) { tally.wallsNo++; return 0; }
    var sp = Math.max(40, run.speed || 0);
    if ((x - WALL_BY) / sp - (VW + 8 - WALL_BY) / led.FRONT_SPEED < led.TELE) { tally.wallsLate++; return 0; }
    return -1;
  }
  function pickRule(a, b) {
    var c = randInt(1, 4);
    while (c === a || c === b) c = c % 4 + 1;
    return c;
  }

  function makeSpikes(x, side, count, maxLen, run) {
    return { type: 'spike', x: Math.round(x), side: 'floor', w: 1, spikes: [] };
  }

  /* A LOOSE BRICK: a 2x2 or a 2x4, in the four colours or grey. Gold on
     request (Crow) or by the tune; the flame and the lime by their flags. */
  function makeDrop(x, spicy, fall, run, want) {
    var c = chance(0.45) ? 6 : randInt(1, 4);
    var ob = { type: 'drop', x: x, y: CEIL + 2, vy: fall, w: 12, spicy: !!spicy, gold: want === 'gold', broken: 0,
               c: c, long: chance(0.4), g: 0, seed: randInt(1, 100000),
               spin: rand(0, TAU), spinRate: rand(3, 6) * (chance(0.5) ? -1 : 1),
               landCry: 'tock', splat: SPLAT_TIME };
    if (ob.gold) ob.name = GOLD_NAME;
    return ob;
  }
  function makeLitter(x, run) { return { type: 'litter', x: x, w: 16, kind: randInt(0, 7) }; }
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 12, w: 14, dx: 0, dy: 0, taken: false, phase: rand(0, TAU),
             name: BOON_NAME, burst: [P.palmHi, P.palm, P.lifePale, P.lifeJade] };
  }

  /* ============================================================ THE RUN */

  /* the running count for the headless checks: everything since the page
     loaded (the harness restarts a run at each death and reads it once) */
  var tally = {};
  function resetTally() {
    tally.changes = 0; tally.red = 0; tally.yellow = 0; tally.green = 0; tally.blue = 0; tally.party = 0;
    tally.walls = 0; tally.wallsOpen = 0; tally.wallsSnap = 0; tally.wallsShut = 0;
    tally.doors = 0; tally.bigGaps = 0; tally.planks = 0; tally.lingers = 0; tally.ghostSeen = 0;
    tally.dropGhost = 0; tally.wallsNo = 0; tally.wallsLate = 0;
  }
  resetTally();
  var KNOB = {};
  var S = null;                /* this run's own state (run.ledger.td), aimed every stepWorld */

  /* THE SCHEDULE (Lab.led asks when the present hold has run out).
     WHITE until 4. From 4: red or blue for 8 s, then white for 2. From
     10: all four, 6 s each, no white between. From 16: 4.5 s. From 22 a
     PARTY for 6 s about every 30. A colour that is actually on the
     towers in sight is preferred, so the light always has work to do. */
  function plan(run, s) {
    var score = run.score || 0, c = s.col;
    if (KNOB.col) return { col: KNOB.col, hold: 1e9 };
    if (S.wallHold) return null;
    if (score < RULE_AT) return { col: 'white', hold: 0.25 };
    if (score >= PARTY_AT && run.time - S.partyAt >= PARTY_EVERY && c !== 'party') {
      S.partyAt = run.time;
      return { col: 'party', hold: PARTY_FOR };
    }
    if (score < ALL_AT && c !== 'white') return { col: 'white', hold: 2 };
    var names = score < ALL_AT ? ['red', 'blue'] : ['red', 'yellow', 'green', 'blue'], w = [], sum = 0, i, r;
    for (i = 0; i < names.length; i++) {
      w[i] = names[i] === c ? 0 : 1 + 2 * (S.seen[names[i]] || 0);
      sum += w[i];
    }
    r = rand(0, sum);
    for (i = 0; i < names.length; i++) { r -= w[i]; if (r <= 0) break; }
    i = Math.min(i, names.length - 1);
    return { col: names[i], hold: score < ALL_AT ? 8 : score < FAST_AT ? 6 : 4.5 };
  }

  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, i, j, ob, bs, b, g;
    if (!L) return;
    if (!L.td) {
      L.td = { seen: {}, wallHold: false, partyAt: -1e9 + 0, lastCol: 'white', said: {}, n: 0, colAt: -99,
               board: '', boardT: 0, bk0: 'white', bk1: 'white', bt0: 0, bt1: 0, bx: 1e9,
               wallSaid: false, doorSaid: false };
    }
    S = L.td;
    if (S.partyAt < -1e8 && (run.score || 0) >= PARTY_AT) S.partyAt = run.time - PARTY_EVERY + 4;

    led.step(dt, run, plan);
    var st = led.state();

    /* a new colour has left the wall: count it, and say it the first time */
    if (st.n !== S.n) {
      S.n = st.n; S.colAt = run.time; tally.changes++;
      if (tally[st.col] !== undefined) tally[st.col]++;
      if (WARN[st.col] && !S.said[st.col]) { S.said[st.col] = true; L.warn = st.col; }
    }

    /* THE WALLS' APPOINTMENTS. The nearest wall not yet passed owns the
       strip: its colour is asked for in time to be ON it by WALL_BY at
       the room's speed now (the chase shortens if the room is fast), it
       is held until the wall is behind him, and if all else fails the
       whole room snaps to it at WALL_SNAP. A wall is never shut on you. */
    var sp = Math.max(40, run.speed || 0), wallHold = false;
    S.seen.red = S.seen.yellow = S.seen.green = S.seen.blue = 0;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'pillar' || ob.th === undefined) continue;
      if (ob.x > (run.px || 116) && ob.x < VW + 60) {
        bs = bandsOf(ob);
        for (j = 0; j < bs.length; j++) if (bs[j][2] <= 4) S.seen[NAMES[bs[j][2]]]++;
      }
      if (!ob.wall || wallHold || ob.x + W < (run.px || 116) - 14) continue;
      wallHold = true;
      var wc = NAMES[ob.wc], sweep = (VW + 8 - WALL_BY) / led.FRONT_SPEED;
      if (!led.is(wc)) {
        /* (a wall is only ever built with room for the whole chase - see
           makePillar - so `need` arrives at TELE from above and the chase
           is the full one; the clamp is for a room that has been sped up
           under it since) */
        var need = (ob.x - WALL_BY) / sp - sweep;
        if (need <= led.TELE) {
          led.set(run, { col: wc, hold: 5, tele: clamp(need, 0.2, led.TELE) });
          if (!S.wallSaid) { S.wallSaid = true; L.warn = 'wall'; }
        }
      }
      if (ob.x < WALL_SNAP && ob.x + W > (run.px || 116) - 14 && !led.ghost(wc, ob.x + W / 2) && !ob.g4) {
        led.set(run, { col: wc, hold: 5, now: true }); tally.wallsSnap++;
      }
    }
    S.wallHold = wallHold;

    /* WHAT EVERY BAND IS, THIS FRAME (the room's rule and its fairness
       hold), kept in the pillar's own five numbers */
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type === 'pillar' && ob.th !== undefined) {
        bs = bandsOf(ob);
        var any = false;
        for (j = 0; j < bs.length; j++) {
          b = bs[j];
          g = b[2] <= 4 ? led.track(b[3], NAMES[b[2]], ob.x, b[0], W, b[1], run) : 0;
          if (g === 2 && b[3] !== 2 && !led.ghost(NAMES[b[2]], ob.x + W / 2)) tally.lingers++;
          /* the first DOOR of a run that is still ahead of him: say so
             (not on the very first change: that banner is the rule's) */
          if (g === 1 && (b[4] === 0 || b[4] === 2) && b[1] >= 40 && !S.doorSaid && S.n >= 2 && bs.length > 2 &&
              ob.x > (run.px || 116) + 120 && ob.x < VW - 40 && (b[4] === 0 ? ob.th > 0 && !ob.g1 : ob.bh > 0 && !ob.g3)) {
            S.doorSaid = true; if (!L.warn) L.warn = 'door';
          }
          if (g) any = true;
          if (b[4] === 0) ob.g0 = g; else if (b[4] === 1) ob.g1 = g; else if (b[4] === 2) ob.g2 = g;
          else if (b[4] === 3) ob.g3 = g; else ob.g4 = g;
        }
        /* THROUGH THE WALL: he is inside the tower's column and outside
           its gap, so he is in a door. The plank pays ONE more, flat (through
           the ledger, so the heat and NERVE do not multiply it: the score
           table has to compare with the rest of the house). */
        var px = run.px, py = run.py;
        if (!ob.thru && px !== undefined && px > ob.x + 4 && px < ob.x + W - 4 &&
            (py < ob.gapY - 2 || py > ob.gapY + ob.gapH + 2) && !run.grace && !run.under) {
          ob.thru = 1; ob.payNote = 'THROUGH THE WALL +1';
        }
        if (ob.scored && !ob.big) {
          ob.big = 1; tally.planks++;
          if (ob.thru) { tally.doors++; say(run, 'door'); L.pay = (L.pay || 0) + 1; }
          if (ob.wall) { if (ob.g4) tally.wallsOpen++; else tally.wallsShut++; }
          if (any) tally.ghostSeen++;
        }
      } else if (ob.type === 'drop' && !(ob.broken > 0) && ob.c !== undefined && !ob.held) {
        /* a loose brick of the light's colour is a ghost in the air too;
           a gift never is */
        if (ob.gold || ob.spicy || ob.sour || ob.whirl) ob.g = 0;
        else {
          var bx = boxOf(ob);
          g = ob.c <= 4 ? led.track(ob.g, NAMES[ob.c], ob.x + bx[0], ob.y + bx[1], bx[2], bx[3], run) : 0;
          if (g && !ob.g) tally.dropGhost++;
          ob.g = g;
        }
      }
    }
    if ((run.score || 0) >= 10 && !S.said.nice) { S.said.nice = true; say(run, 'nice'); }

    /* THE BOARD RE-LETTERS WHEN THE LIGHT ON IT CHANGES - as the front
       crosses the board itself, like everything else in the room - and
       when one of its remarks goes up or comes down. Each of the two laps
       of it keeps the light it last spelled (bk) and its clatter (bt);
       when the wall's tile comes round, lap 1 has become lap 0. */
    if (S.boardT > 0) { S.boardT -= dt; if (S.boardT <= 0) { S.board = ''; S.bt0 = S.bt1 = CLATTER; } }
    var b0 = boardX(run.scroll || 0, 0), k0, k1;
    if (b0 > S.bx + 100) { S.bk0 = S.bk1; S.bt0 = S.bt1; S.bk1 = boardLight(b0 + WALL_W); S.bt1 = 0; }
    S.bx = b0;
    k0 = boardLight(b0); k1 = boardLight(b0 + WALL_W);
    if (k0 !== S.bk0) { S.bk0 = k0; if (!S.board) { S.bt0 = CLATTER; if (b0 > -BOARD.w && b0 < VW && !L.cry) L.cry = 'toydesk.board'; } }
    if (k1 !== S.bk1) { S.bk1 = k1; if (!S.board) { S.bt1 = CLATTER; if (b0 + WALL_W < VW && !L.cry) L.cry = 'toydesk.board'; } }
    if (S.bt0 > 0) S.bt0 -= dt;
    if (S.bt1 > 0) S.bt1 -= dt;
  }

  /* THE LETTER BOARD'S REMARKS, the two that are not about the light:
     NICE at ten, and the line for a door. One stays up NOTE_FOR seconds
     and then the board goes back to the light. */
  function say(run, what) {
    if (!what || !S) return;
    S.board = what; S.boardT = NOTE_FOR; S.bt0 = S.bt1 = CLATTER;
    if (!run.ledger.cry) run.ledger.cry = 'toydesk.board';
  }

  function stepScreen(dt, state, run) {
    led.screen(dt, state, run);
    var L = run && run.ledger;
    S = (L && L.td) || null;
    if (!S) return;
    if (state !== 'play') { if (S.bt0 > 0) S.bt0 -= dt; if (S.bt1 > 0) S.bt1 -= dt; }
    /* the board has the last word */
    if (state === 'dying' && S.board !== 'dead') {
      S.board = 'dead'; S.boardT = 1e9; S.bt0 = S.bt1 = CLATTER;
      if (!L.cry) L.cry = 'toydesk.board';
    }
  }

  function drawOverlay(ctx, obstacles, run) {
    led.front(ctx, CEIL, LANE_H);
  }

  /* ===================================================== THE BOXES
     Every lethal pixel has a box and nothing harmless has one: the two
     plates always; a band only while it is solid; a brick in the air only
     while it is solid. */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      out.push([ob.x - 4, CEIL, W + 8, PLATE]);
      out.push([ob.x - 4, FLOOR - PLATE, W + 8, PLATE]);
      if (ob.th === undefined) {
        /* a pillar of some other module's making (never happens here, but
           a box is owed for anything that is drawn) */
        out.push([ob.x, CEIL, W, ob.gapY - CEIL]); out.push([ob.x, ob.gapY + ob.gapH, W, FLOOR - ob.gapY - ob.gapH]);
        return out;
      }
      var bs = bandsOf(ob);
      for (var i = 0; i < bs.length; i++) if (!bs[i][3]) out.push([ob.x, bs[i][0], W, bs[i][1]]);
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      var k = kindOf(ob), x = Math.round(ob.x), y = Math.round(ob.y);
      if (k === 'gold') out.push([x - 7, y - 5, 14, 10]);
      else if (k === 'flame') out.push([x - 5, y - 8, 10, 16]);
      else if (k === 'lime') out.push([x - 4, y - 5, 8, 10]);
      else if (!ob.g) { var bx = boxOf(ob); out.push([x + bx[0], y + bx[1], bx[2], bx[3]]); }
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 6, FLOOR - 18 + ob.dy, 12, 18]);
    }
    return out;
  }

  /* -------------------------------------------------------- the sounds */
  Audio3.define('toydesk.board', function () {
    for (var i = 0; i < 6; i++) Audio3.noise({ freq: 2600 + (i % 3) * 500, dur: 0.02, vol: 0.07, q: 3, delay: i * 0.045 });
    Audio3.tone({ from: 180, to: 140, dur: 0.05, type: 'square', vol: 0.04, delay: 0.27 });
  });

  /* ======================================================= THE COVER
     The desk under a steady BLUE strip: the wall and the painting going
     by, the heaped desk, towers of brick bands - and every blue band a
     dotted ghost, so the card says the rule before a word of it is read.
     A red brick tumbles down. No dice, no state: everything off S. */
  var COVER_SEQ = [[1, 4], [4, 2], [3, 4], [4, 1], [2, 4], [4, 3]];   /* [outer, at the gap] by column */
  function coverBand(ctx, x, y, w, h, ci, S) {
    if (h <= 0) return;
    var s = shades(HEX[ci]), i, st = Math.max(2, Math.round(8 * S.k * 1.6));
    if (ci === 4) {
      /* blue under the blue light: not there */
      Tint.rect(ctx, x, y, w, h, LED.blue, 3);
      for (i = 0; i < w; i += 2) { rect(ctx, x + i, y, 1, 1, '#dce8ff'); rect(ctx, x + i, y + h - 1, 1, 1, '#dce8ff'); }
      for (i = (Math.floor(S.t * 5) & 1); i < h; i += 2) { rect(ctx, x, y + i, 1, 1, '#dce8ff'); rect(ctx, x + w - 1, y + i, 1, 1, '#dce8ff'); }
      if (w >= 9 && h >= 7 && (Math.floor(S.t * 2.2 + x * 0.1) & 1)) rect(ctx, x + (w >> 1), y + (h >> 1), 1, 1, '#ffffff');
      return;
    }
    rect(ctx, x, y, w, h, s.base);
    for (i = y; i < y + h; i += st) rect(ctx, x, i, w, 1, s.lit);
    for (i = y + st - 1; i < y + h; i += st) rect(ctx, x, i, w, 1, s.dark);
    rect(ctx, x + w - 1, y, 1, h, s.shade);
    rect(ctx, x, y, 1, h, P.outline); rect(ctx, x + w - 1, y, 1, h, P.outline);
    rect(ctx, x, y, w, 1, P.outline); rect(ctx, x, y + h - 1, w, 1, P.outline);
  }
  var COVER = {
    ink: P.outline,
    back: function (ctx, S) {
      var x = S.x, w = S.w, k = S.lane / LANE_H, i;
      rect(ctx, x, S.y, w, S.h, P.wall);
      /* the wall with its painting and board, then the heaped desk, each
         shrunk to the card and sliding at its own rate */
      var ww = Math.max(8, Math.round(WALL_W * k)), cw = Math.max(8, Math.round(CLUT_W * k));
      for (i = x - Math.round(wrap(S.s * 0.3 + 150 * k, ww)); i < x + w; i += ww) ctx.drawImage(T.wall.canvas, 0, 0, WALL_W, LANE_H, i, S.top, ww, S.lane);
      for (i = x - Math.round(wrap(S.s * 0.6, cw)); i < x + w; i += cw) ctx.drawImage(T.clutter.canvas, 0, 0, CLUT_W, LANE_H, i, S.top, cw, S.lane);
      led.wash(ctx, x, S.top, w, S.lane, 'blue', 0.9);
      /* the toys keep their colours on the card too, and the board its three lines */
      var a = ctx.globalAlpha;
      ctx.globalAlpha = a * 0.85;
      for (i = x - Math.round(wrap(S.s * 0.6, cw)); i < x + w; i += cw) ctx.drawImage(T.clutterV.canvas, 0, 0, CLUT_W, LANE_H, i, S.top, cw, S.lane);
      ctx.globalAlpha = a;
      for (i = x - Math.round(wrap(S.s * 0.3 + 150 * k, ww)); i < x + w; i += ww) {
        var bx = i + Math.round(BOARD.x * k), by = S.top + Math.round(BOARD.y * k), bw = Math.round(BOARD.w * k), bh = Math.round(BOARD.h * k);
        for (var j = 1; j <= 3; j++) rect(ctx, bx + Math.round(bw * (j === 2 ? 0.3 : 0.18)), by + Math.round(bh * j / 4), Math.round(bw * (j === 2 ? 0.4 : 0.64)), 1, '#1c1c2a');
      }
      Tint.rect(ctx, x, S.top, w, Math.max(2, Math.round(10 * k)), LED.blue, 5);
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var q = COVER_SEQ[wrap(p.i + (end === 'top' ? 0 : 3), COVER_SEQ.length)];
      var inner = Math.min(h, Math.max(4, Math.round(h * 0.5)));
      if (h < 9) { coverBand(ctx, x, y, w, h, q[0], S); return; }
      if (end === 'top') { coverBand(ctx, x, y, w, h - inner, q[0], S); coverBand(ctx, x, y + h - inner, w, inner, q[1], S); }
      else { coverBand(ctx, x, y + inner, w, h - inner, q[0], S); coverBand(ctx, x, y, w, inner, q[1], S); }
    },
    ceiling: function (ctx, S) {
      var h = S.top - S.y, i;
      rect(ctx, S.x, S.y, S.w, h, '#b9c8ee');
      rect(ctx, S.x, S.top - 1, S.w, 1, LED.blue);
      for (i = S.x + (Math.floor(S.s) & 1); i < S.x + S.w; i += 2) rect(ctx, i, S.top - 1, 1, 1, '#ffffff');
      if (h > 3) rect(ctx, S.x, S.top - 2, S.w, 1, '#7fa2ff');
    },
    floor: function (ctx, S) {
      var h = S.y + S.h - S.floor;
      rect(ctx, S.x, S.floor, S.w, h, '#aebcf0'); rect(ctx, S.x, S.floor, S.w, 1, '#e6ecff');
      if (h > 3) rect(ctx, S.x, S.floor + Math.max(2, h >> 1), S.w, 1, '#7f8fd0');
    },
    drop: function (ctx, d, S) {
      var b = S.k < 0.25 ? 3 : 5, flip = Math.floor(S.t * 5) & 1, w = flip ? b : b + 2, h = flip ? b + 1 : b;
      rect(ctx, d.x - (w >> 1) - 1, d.y - (h >> 1) - 1, w + 2, h + 2, P.outline);
      rect(ctx, d.x - (w >> 1), d.y - (h >> 1), w, h, R.red);
      rect(ctx, d.x - (w >> 1), d.y - (h >> 1), w - 1, 1, '#ff8a8a');
    }
  };

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, tiles: T, TUNE: TUNE,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: CEIL_KILLS, END_MIN: END_MIN,
    DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME, GOLD_GIFT: true,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat,
    drawOverlay: drawOverlay,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop,
    makeLitter: makeLitter, makeBoon: makeBoon,
    stepWorld: stepWorld, stepScreen: stepScreen,
    rectsFor: rectsFor,
    /* for the headless checks */
    tally: function () { return tally; }, KNOB: KNOB,
    /* what the letter board says right now, lap k (0 or 1): { x, lines } */
    board: function (k) { var bx = (S ? S.bx : 1e9) + (k ? WALL_W : 0); return { x: bx, lines: boardLines(S, S ? boardLight(bx) : 'white') }; }
  };
})();
