/* ------------------------------------------------------------------
   Land of Doodads - THE JUNGLE / THE CORNER   (6-2)

   The back left corner of the second bedroom, at seat height, in the
   last hour of sun. Drawn from IMG_0751..0756, Jungle_1 and IMG_0724:
   the sage wall with the STICKER POSTER (a white sheet gridded with
   about three hundred little icons - every one redrawn here as one of
   the game's own: doodad faces, eggs, peppers, limes, mugs, stars; no
   maker's mark anywhere) and the PALM-LEAF CANVAS beside it; the
   plantation shutters with the low sun in every slit and the pine
   planks under their sill; the two white boucle tub chairs on their
   dark feet; the black folding stool between them with the laptop on
   it, AND THE LAPTOP IS RUNNING THIS GAME; the fiddle-leaf fig going
   up out of the picture, the two areca palms, the black pot on its
   wire stand, the little white sphere on the floor with its cable.

   ONE CAMERA, FLAT AND SIDE-ON, at 1.15 px to the centimetre: the lane
   (rows 24..241) is 190 cm of wall, so the poster, the canvas, both
   chairs whole and most of a two-metre fig are IN the frame. Three
   sheets behind the chairs, each at one depth - the wall and what hangs
   on it (0.40), a deep row of tall figs and arecas (0.47), the corner's
   own plants and a dense row of their company (0.55) - and the chairs
   and the stool (0.65), which nothing stands in front of. One lap is
   1800 px of travel and every sheet is 1800 x its parallax long, so
   the corner comes back together once a lap exactly as it is on GET
   READY: one poster, one canvas, ONE window, two chairs, one stool,
   the fig and its three palms where the photographs have them.
   AND AN OVERWHELMING AMOUNT OF FAKE PLANTS: every screen of the lap is
   mostly leaves with the shutters glowing through them. All of them
   are soft - flat mid-greens washed toward the wall, no dark edge, less
   contrast than any pillar - and the pillars and the canopy are the
   only greens with a dark edge and a lime tip, so they read (the
   room's rule: a backdrop plane never carries a near-black outline; a
   pillar and anything that can hurt always does, plus one bright cap).
   On the wall lies THE SUN, in 6-1's own louvre-shaped bars.

   THE SIGNATURE: GROWTH. THE PLANTS ARE FAKE; THE GROWING IS REAL.
   Every pillar is a plant and its gap is a function of WHERE THE
   PILLAR IS ON THE SCREEN: it comes in at the right wide open and its
   leaves close on the gap as it crosses. Fly forward and every gap
   you meet is wider; hang back at the left and the room is a thicket.
   The one bay where LEFT and RIGHT matter as much as the flap.
     - the gap's extra height is k * (the pillar's x - about 150), never
       letting the gap under 80, never eating a plant down past a
       16 px stub, and THE GAP'S CENTRE NEVER MOVES;
     - within 60 px of the doodad a plant grows at most 10 px a second
       (five a side): a gap is as wide as it looks when you are in it.
       Past him it catches up - the jungle closes in behind you;
     - the ladder, by pace: k 0.12 from the start; 0.18 from 8; from 16
       the plants also FILL OUT, 34 px wide at the right and 46 by the
       left; from 24 OVERGROWTH, k 0.22 and a plant grows only when a
       beat comes round (every 37 px it travels), a step at a time,
       with a rustle and a flash of lime at its tips.
   A plant that is growing wears fresh light-green tips; one that is
   not is dark. Nothing here needs the engine: growth is written as a
   CHANGE to ob.gapY/ob.gapH each frame (and to the aura's own two
   numbers once Alpha Roostah has touched the plant), so his widening
   stays on top of it, and every number the growth keeps is a field of
   the pillar from birth, so Buster's tape has it.

   THE LID is the canopy and it KILLS (CEIL_KILLS), as every lid in the
   house does from the Hall on. So its underside is finished the way
   every leaf that can hurt in here is finished: the lime cap, two
   pixels deep, and the near-black edge under it, on the kill row - one
   long crown from wall to wall. Nothing hangs below that line.
   The floor (pale oak, the shag rug's edge) kills.

   THE DROPS are STICKERS that have let go: paper, so they side-slip
   26 px either way every 1.1 s, face-on at the ends of the swing and
   EDGE-ON through the middle of it (a white backing and a dark edge,
   so the thin one is still there to see; its box is as thin as it is).
   Fifteen pixels square, a near-black edge, one flat bright face.
   The gifts glow (the house's light, the engine's) and only sway, and
   they are DIE-CUT to their own shape where a sticker that hurts is a
   square: the HOT STICKER (a glossy chilli), the lime, the GOLD STAR (+5). The spare life is the smallest
   fake plant in the room, in the jade every spare life wears.

   SOUNDS, registered at the bottom of the file and played only through
   the ledger: corner.grow (a tick as a leaf comes out), corner.beat
   (the overgrowth's step), corner.peel.

   MEASURED, headless, the shared harness's stock pilot (who never
   steers, so a second pilot was held at x 220 as well):
     hits a minute, no lives   2.1 at home (8 seeds x 60 s; the Kitchen's
                               five average 2.5), 3.4 held at x 220
     hits a minute, 99 lives   12.2 at home, 11.2 at x 220, 9.8 at home
                               on a wobbling clock (the Island 6.8, the
                               Cabinets 11, the Dishwasher 12.3)
     the plants alone          (stickers off, 99 lives) 6.3 at home - the
                               Cabinets' stacks alone 6.5 - NONE AT ALL
                               at x 220, and 18.7 at x 50: flying ahead
                               is the way through the plants, and it is
                               where the stickers let go
     the gap he meets          at home, the tune's own gap -0.4 px on
                               average (never under 80); at x 220, +21
     growing beside him        8.4 to 10.0 px of gap a second, never more
     Alpha Roostah             14 px of aura on top of the growth on every
                               plant he touched, 7810 samples, no other value
     picture against boxes     24 pillar states: no pixel in a gap's rows;
                               leaf tips and the dark edge up to 8 px
                               outside a column's box sideways
------------------------------------------------------------------ */
'use strict';

var Corner = (function () {

  var J = Jungle.P;
  var CEIL = Jungle.CEIL, FLOOR = Jungle.FLOOR;
  var wrap = Jungle.wrap, hash = Jungle.hash, glow = Jungle.glow, blitBelowCeil = Jungle.blitBelowCeil;
  var LANE_H = FLOOR - CEIL;                       /* 218 */

  /* P: this bay's own pigments (the room's are J). The engine never reads P. */
  var P = {
    outline: '#0a160c',                            /* every pillar's dark edge */
    wall: J.wall, wallShade: J.wallShade, wallLit: '#c6c6b8',
    base: '#efeee6', baseShade: '#c9c8bd',
    pine: '#b48d5c', pineDark: '#8a683f', pineLit: '#c9a676', knot: '#6a4a2a',
    shutter: J.shutter, louvre: J.louvreShade, shutterHi: '#ffffff', sun: J.sun, sunGold: J.sunGold,
    /* a louvre with the sun behind it is in its own shade */
    slat: '#e2ddcc', backlight: '#ffdf9e', stile: '#f3f1e9', stileShade: '#cfcbbb',
    oak: J.oak, oakDark: '#b89868', oakLit: '#e4cba2', oakSeam: '#a5855a',
    rug: '#e6e1d6', rugShade: '#c4bdae', rugHi: '#f6f3ea',
    boucle: J.boucle, boucleShade: J.boucleShade, boucleDeep: '#c2bcab', boucleHi: '#fbfaf5',
    boucleEdge: '#a8a18c', foot: '#2a2018',
    stool: '#1c1c20', stoolHi: '#3c3c44', laptop: '#3a3c42', laptopHi: '#5b5e66', bezel: '#0e0e12',
    pink: '#ef6a8a',
    fig: J.fig, figDark: J.figDark, figLit: J.figLit, figFresh: '#b9e27c', figDeep: '#1c4022',
    palm: J.palm, palmDark: '#1f4a2a', palmLit: '#5c9a45', grass: J.grass, grassLit: '#93c765',
    trunk: '#6b5a48', trunkLit: '#8a7861',
    pot: '#1b1b1e', potHi: '#45454c', potWhite: '#f1efe8', potShade: '#c5c2b6',
    paper: '#fbfaf4', paperShade: '#d9d6ca', ink: '#26262c',
    chilli: '#e23a2e', chilliHi: '#ff9a84', chilliDeep: '#9c1f1c', stem: '#3f8a3a',
    lime: '#9fd447', limeDeep: '#5f9a2a', limeHi: '#e6f7a8',
    gold: '#f2cf6a', goldHi: '#fff3bf', goldDeep: '#b8862e',
    life: '#5fae9a', lifePale: '#93d8bd', lifeDeep: '#2f6b62',
    void: '#0b140d'
  };

  /* FX: the fifteen the engine paints its own effects out of. */
  var FX = { motes: '#fff0c2', motesHi: '#ffffff',            /* dust in the sunbeams         */
             puff: '#fbfaf4', puffHi: '#ffffff',              /* a sticker letting go: paper  */
             ground: '#d6b78a', groundHi: '#e4cba2',          /* chips of oak                 */
             splat: '#fbfaf4', splatHi: '#ffffff',
             hot: '#f0722c', hotMid: '#ff9a3c', hotHi: '#ffd88a',
             heat: '#f0722c', heatEdge: '#c8452a',
             glowCore: '255,216,138', glowEdge: '240,114,44' };

  var WARN = { ceil:  ['▲ THE CANOPY ▲', 'IT ENDS THE RUN'],
               grow:  ['THE PLANTS ARE GROWING', 'FLY AHEAD OF THEM ▶'],
               drop:  ['▼ STICKERS PEEL ▼', 'THEY SLIP SIDE TO SIDE'],
               thick: ['THEY ARE FILLING OUT', 'FATTER THE FURTHER LEFT'],
               over:  ['▲ OVERGROWTH ▲', 'GROWING IN FITS AND STARTS'] };

  var PREVIEW = { back: P.wall, backAlt: P.wallShade, seam: P.figDeep,
                  beam: P.fig, beamDark: P.figDark, beamLight: P.figLit,
                  ground: P.oak, groundDark: P.oakDark, groundHi: P.oakLit,
                  spike: P.paper, spikeHi: '#ffffff', air: P.sun, gloom: P.void };

  var END_MIN = Jungle.END_MIN;
  var BOON_NAME = 'SPARE SPROUT';
  var GOLD_NAME = 'GOLD STAR';
  var SPLAT_TIME = 2.2;                           /* a sticker lies on the boards a while */
  var DROP_GRAV = 190;                            /* unused by stepDrop's paper; here for the contract */

  /* --------------------------------------------------------- the space */
  var LAP = 1800;                                 /* px of travel between two corners */
  var PAR_BACK = 0.40, PAR_DEEP = 0.47, PAR_FAR = 0.55, PAR_MID = 0.65;
  var W_BACK = Math.round(LAP * PAR_BACK), W_MID = Math.round(LAP * PAR_MID), W_FAR = Math.round(LAP * PAR_FAR), W_DEEP = Math.round(LAP * PAR_DEEP);   /* 720, 1170, 1530 */
  var MID = 240;                                  /* a sheet's x for the middle of the corner */
  var STRIPE_GAP = 30, STRIPE_LEAN = 0.364, STRIPE_PAR = 0.2;   /* the overgrowth's beat grid */

  /* ---------------------------------------------------------- GROWTH */
  var K_STAGE = [0.12, 0.18, 0.18, 0.22];         /* px of gap per px of screen, by stage        */
  var STAGE_AT = [0, 8, 16, 24];                  /* the pace each stage starts at               */
  /* where on the screen the extra is nothing, by stage: set by measurement
     so that the gap he meets AT HOME (x 116) is the tune's own gap, give
     or take two pixels, after the slow growing beside him and (in the
     overgrowth) the wait for a stripe have had their say */
  var X0_STAGE = [150, 156, 160, 184];
  var NEAR = 60, NEAR_RATE = 10, FAR_RATE = 70;   /* px either side of him; px/s of gap          */
  var GAP_FLOOR = 80, STUB = 16, MARGIN = 40;     /* never under; left of a plant; a gap's room  */
  var FAT_MAX = 12, FAT_FROM = 300, FAT_RUN = 240, FAT_RATE = 8;

  var T = {};                                     /* baked tiles and sprites */

  /* --------------------------------------------------------- helpers */
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function hexRGB(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, k) {
    var A = hexRGB(a), B = hexRGB(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * k) + ',' + Math.round(A[1] + (B[1] - A[1]) * k) + ',' +
           Math.round(A[2] + (B[2] - A[2]) * k) + ')';
  }
  function line(c, x0, y0, x1, y1, col) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    var dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx - dy;
    c.fillStyle = col;
    for (var n = 0; n < 400; n++) {
      c.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      var e2 = 2 * e;
      if (e2 > -dy) { e -= dy; x0 += sx; }
      if (e2 < dx) { e += dx; y0 += sy; }
    }
  }
  /* a picture from rows of characters and a table of what each means */
  function grid(c, rows, x, y, pal) {
    for (var r = 0; r < rows.length; r++) {
      for (var q = 0; q < rows[r].length; q++) {
        var col = pal[rows[r].charAt(q)];
        if (col) { c.fillStyle = col; c.fillRect(x + q, y + r, 1, 1); }
      }
    }
  }

  /* =========================================================== LEAVES

     Three plotters, used by the plants behind, the pillars, the canopy
     and the leaves in front, so every leaf in the room is one family.
     All bake-time. A pal is { fill, lit, dark, rib }. */

  /* A FIDDLE LEAF: a paddle from its stem at (bx, by) along `ang`,
     `len` long and `wid` across at its widest, which is toward the tip;
     a pale midrib, side veins, the half toward the light a shade up,
     and a dark edge so two leaves lying on each other stay two. */
  function figLeaf(c, bx, by, len, wid, ang, pal) {
    var ca = Math.cos(ang), sa = Math.sin(ang), hl = len / 2, hw = wid / 2;
    var cx = bx + ca * hl, cy = by + sa * hl, R = Math.ceil(hl + 2);
    function inside(px, py) {
      var dx = px - cx, dy = py - cy, u = (dx * ca + dy * sa) / hl, v = (-dx * sa + dy * ca) / hw;
      if (u < -1 || u > 1) return false;
      return Math.abs(v) <= Math.sqrt(1 - u * u) * (0.66 + 0.34 * u) + 0.04;
    }
    for (var py = Math.floor(cy - R); py <= cy + R; py++) {
      for (var px = Math.floor(cx - R); px <= cx + R; px++) {
        if (!inside(px, py)) continue;
        var dx = px - cx, dy = py - cy, u = (dx * ca + dy * sa) / hl, v = (-dx * sa + dy * ca);
        var edge = !inside(px - 1, py) || !inside(px + 1, py) || !inside(px, py - 1) || !inside(px, py + 1);
        var along = Math.round((u + 1) * hl);
        var col = edge ? pal.dark
                : Math.abs(v) < 0.6 ? pal.rib
                : (along % 4 === 0 && Math.abs(v) > 1.4 && wid >= 8) ? pal.rib
                : v < 0 ? pal.lit : pal.fill;
        c.fillStyle = col; c.fillRect(px, py, 1, 1);
      }
    }
  }

  /* A PALM FROND: a rib from (x, y) along `ang`, bending by `bend` rad
     over its length, with leaflets swept forward off both sides,
     longest in the middle. */
  function palmFrond(c, x, y, len, ang, bend, leafLen, pal) {
    /* ONE SOLID BLADE in two tones about its rib, widest a third of the
       way out, its edge nicked every third pixel where the leaflets
       part. No lines, no stipple: nothing in it can shimmer as it
       scrolls. */
    var px = x, py = y, wid = leafLen * 0.8, s;
    for (var t = 0; t < len; t++) {
      var k = t / len, a = ang + bend * k * k;
      var hw = wid / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + k * 0.94)), 0.7) - (t % 3 === 2 ? 1 : 0);
      var nx = -Math.sin(a), ny = Math.cos(a);
      for (s = -hw; s <= hw; s += 0.5) dot(c, Math.round(px + nx * s), Math.round(py + ny * s), s < 0 ? pal.lit : pal.fill);
      dot(c, Math.round(px), Math.round(py), pal.rib);
      px += Math.cos(a); py += Math.sin(a);
    }
  }

  /* A BLADE OF GRASS, from its foot up, leaning. */
  function grassBlade(c, x, y, len, lean, col) {
    var px = x;
    for (var t = 0; t < len; t++) {
      dot(c, Math.round(px), y - t, col);
      px += lean * (t / len);
    }
  }

  /* THE ROOM'S RULE FOR WHAT IS SOLID: only the play plane wears the
     near-black edge. A pillar's leaves are the darkest, most saturated
     greens on the screen, edged in P.outline; the plants behind are in
     soft mid-greens with no dark in them at all, and washed further. */
  var PAL_FIG = { fill: '#2c7a2a', lit: '#43a035', dark: P.outline, rib: '#8fd45a' };
  var PAL_FIG_HI = { fill: '#43a035', lit: '#6cc246', dark: P.outline, rib: '#c2ee86' };
  var PAL_FIG_LOW = { fill: '#1d5a24', lit: '#2c7a2a', dark: P.outline, rib: '#5aa843' };
  var PAL_FIG_FRESH = { fill: '#86cf4c', lit: '#b6e86a', dark: P.outline, rib: '#eafcc0' };
  var PAL_PALM = { fill: '#1f6a34', lit: '#2f8a42', dark: P.outline, rib: '#7fc45a' };
  var PAL_PALM_HI = { fill: '#2f8a42', lit: '#55ae4a', dark: P.outline, rib: '#b2e07a' };
  var PAL_PALM_FRESH = { fill: '#86cf4c', lit: '#b6e86a', dark: P.outline, rib: '#eafcc0' };
  var SOFT_FIG = { fill: '#6f9a62', lit: '#84ad74', dark: '#628c57', rib: '#a3c592' };
  var SOFT_FIG_HI = { fill: '#84ad74', lit: '#98bd86', dark: '#6f9a62', rib: '#b5d2a4' };
  var SOFT_PALM = { fill: '#5f8f5e', lit: '#78a672', dark: '#5f8f5e', rib: '#9cc08e' };
  var LIME = '#b6e86a';

  /* ======================================================= THE ROOM */

  /* THE STICKERS on the poster, 5 x 5 each. Every one is the game's own:
     the doodad (the favicon's round bird), an egg, a pepper, a lime, a
     mug, a star, a heart, a drop of water, a moon, a flower, an eye, a
     bolt, a cherry, a leaf, a crown, a note. `o` is the sticker's own
     colour and is chosen per cell; the other letters are fixed. */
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
  var POSTER_COLS = 20, POSTER_ROWS = 14, CELL = 6;
  var POSTER_W = POSTER_COLS * CELL + 1, POSTER_H = POSTER_ROWS * CELL + 1;      /* 121 x 85 */

  function paintPoster(c, x, y) {
    var r = mulberry32(6202), i, j;
    rect(c, x + 1, y + 2, POSTER_W, POSTER_H, P.wallShade);           /* its shade on the wall, down-left of the sun */
    rect(c, x, y, POSTER_W, POSTER_H, '#bdbdb4');                     /* the grid lines */
    for (j = 0; j < POSTER_ROWS; j++) {
      for (i = 0; i < POSTER_COLS; i++) {
        var cx = x + 1 + i * CELL, cy = y + 1 + j * CELL, hue = STICKER_HUES[(r() * STICKER_HUES.length) | 0];
        var bg = P.paper, icon = ICONS[(r() * ICONS.length) | 0], inv = false;
        /* the real sheet's second row is a run of solid colour, and one
           cell in nine anywhere is printed on a colour */
        if (j === 1 && i > 2 && i < 3 + RAINBOW.length * 2) { bg = RAINBOW[(i - 3) >> 1]; inv = true; }
        else if (r() < 0.11) { bg = hue; inv = true; }
        rect(c, cx, cy, 5, 5, bg);
        grid(c, icon, cx, cy, inv
          ? { o: P.paper, k: P.ink, y: '#fff3bf', r: P.paper, g: '#d8f0b0', l: P.paper, L: '#d8f0b0', w: bg, b: P.paper, G: P.paper }
          : { o: hue, k: P.ink, y: '#e0a92c', r: '#e2443a', g: '#3f8a3a', l: '#5f9a2a', L: '#b5dc5a', w: '#f2f7d0', b: '#3f8fd4', G: '#2a6a2a' });
      }
    }
    rect(c, x + POSTER_W - 1, y, 1, POSTER_H, '#8f8f86');             /* the sheet's far edge */
    rect(c, x, y + POSTER_H - 1, POSTER_W, 1, '#8f8f86');
  }

  /* THE PALM-LEAF CANVAS: two greens meeting on a slant, a white-veined
     frond fanning up across it from the low left, a spatter of white. */
  var CANVAS_W = 64, CANVAS_H = 92;
  function paintCanvas(c, x, y) {
    var r = mulberry32(754), i, px, py;
    rect(c, x + 1, y + 2, CANVAS_W, CANVAS_H, P.wallShade);
    for (py = 0; py < CANVAS_H; py++) {
      for (px = 0; px < CANVAS_W; px++) {
        var d = px * 0.9 - py * 0.5 + 8 * Math.sin(py * 0.07);
        var n = (hash(px * 131 + py * 7919) & 255) / 255;
        var col = d < 6 ? (n < 0.3 ? '#2f7a45' : '#3a8a4e')
                : d < 30 ? (n < 0.35 ? '#4fa25a' : '#63b267')
                : (n < 0.3 ? '#2a6a3e' : '#23603a');
        dot(c, x + px, y + py, col);
      }
    }
    /* the frond's ribs: a fan out of the bottom left, and two arcs across it */
    for (i = 0; i < 13; i++) {
      var a = -1.50 + i * 0.085, L = 70 + 26 * Math.sin(i * 0.5);
      var ex = Math.min(CANVAS_W - 2, 4 + Math.cos(a) * L), ey = Math.max(1, CANVAS_H - 3 + Math.sin(a) * L);
      line(c, x + 4, y + CANVAS_H - 3, x + ex, y + ey, i % 3 === 0 ? '#f4f7ee' : '#cfe6c8');
    }
    for (i = 0; i < 2; i++) {
      var rr = 38 + i * 26;
      for (var th = -1.5; th < -0.45; th += 0.03) {
        px = Math.round(4 + Math.cos(th) * rr); py = Math.round(CANVAS_H - 3 + Math.sin(th) * rr);
        if (px >= 0 && px < CANVAS_W && py >= 0 && py < CANVAS_H && (hash(px * 3 + py * 57) & 3)) dot(c, x + px, y + py, '#f4f7ee');
      }
    }
    for (i = 0; i < 26; i++) {
      px = 30 + ((r() * 32) | 0); py = 20 + ((r() * 60) | 0);
      dot(c, x + px, y + py, '#f4f7ee');
      if (r() < 0.3) dot(c, x + px + 1, y + py, '#f4f7ee');
    }
    rect(c, x + CANVAS_W - 1, y, 1, CANVAS_H, '#1c4a2c');             /* the stretcher's far side */
    rect(c, x, y + CANVAS_H - 1, CANVAS_W, 1, '#1c4a2c');
  }

  /* THE SHUTTERS: the one window - its casing in the room's shutter
     white, three panels of louvres four rows apart, each a pale slat
     over one line of the warm light behind it (the room's backlight,
     #ffdf9e) - the sill, and the pine planks under it. */
  var SH_X = 316, SH_W = 250, SILL = 166, PANELS = 3;       /* sheet x, width, the sill's row on the sheet */
  function paintShutters(c) {
    var x = SH_X, i, y, pw = (SH_W - 10) / PANELS;
    rect(c, x, 0, SH_W, SILL, P.stile);
    rect(c, x, 0, 1, SILL, P.stileShade); rect(c, x + SH_W - 1, 0, 1, SILL, P.stileShade);
    rect(c, x + 3, 0, 1, SILL, P.shutterHi); rect(c, x + SH_W - 5, 0, 1, SILL, P.stileShade);
    for (i = 0; i < PANELS; i++) {
      var px = Math.round(x + 5 + i * pw), lw = Math.round(pw) - 14, lx = px + 7;
      rect(c, px, 0, 1, SILL - 2, P.stileShade);                       /* the panel's own edge */
      rect(c, px + 1, 0, 1, SILL - 2, P.shutterHi);
      rect(c, px + Math.round(pw) - 1, 0, 1, SILL - 2, P.stileShade);
      for (y = 0; y < SILL - 10; y += 4) {
        /* a louvre every four rows: one line of the low sun behind it,
           three of the slat in its own pale shade */
        rect(c, lx, y, lw, 1, P.backlight);
        rect(c, lx, y + 1, lw, 3, P.slat);
      }
      rect(c, lx - 1, 0, 1, SILL - 10, P.stileShade); rect(c, lx + lw, 0, 1, SILL - 10, P.stileShade);
      rect(c, px + 2, SILL - 10, Math.round(pw) - 4, 1, P.stileShade); /* the bottom rail's top edge */
    }
    /* the sill, and its shade on the planks */
    rect(c, x - 3, SILL, SH_W + 6, 4, P.base);
    rect(c, x - 3, SILL, SH_W + 6, 1, P.shutterHi);
    rect(c, x - 3, SILL + 3, SH_W + 6, 1, P.baseShade);
    /* the pine planks: three boards, their seams, the grain, a few knots */
    var r = mulberry32(751), top = SILL + 4, bh = Math.ceil((LANE_H - top) / 3);
    rect(c, x, top, SH_W, LANE_H - top, P.pine);
    for (i = 0; i < 3; i++) {
      var by = top + i * bh;
      for (var g = 0; g < 46; g++) {
        var gx = x + ((r() * (SH_W - 30)) | 0), gy = by + 2 + ((r() * (bh - 4)) | 0);
        rect(c, gx, gy, 8 + ((r() * 26) | 0), 1, r() < 0.5 ? P.pineLit : P.pineDark);
      }
      for (g = 0; g < 2; g++) {
        var kx = x + 20 + ((r() * (SH_W - 40)) | 0), ky = by + 4 + ((r() * (bh - 9)) | 0);
        rect(c, kx, ky, 4, 2, P.knot); rect(c, kx - 1, ky - 1, 6, 1, P.pineDark); rect(c, kx - 1, ky + 2, 6, 1, P.pineDark);
      }
      rect(c, x, by, SH_W, 1, i ? P.pineDark : '#8a6a42');
      rect(c, x + 60 + i * 97, by, 1, bh, P.pineDark);                 /* a butt joint */
    }
    rect(c, x, top, SH_W, 3, 'rgba(60,40,20,0.28)');
    rect(c, x, LANE_H - 2, SH_W, 2, 'rgba(60,40,20,0.30)');
  }

  /* L0, THE WALL and what hangs on it (720 x 218, at 0.40). */
  function bakeBack() {
    var t = makeCanvas(W_BACK, LANE_H), c = t.ctx, y;
    rect(c, 0, 0, W_BACK, LANE_H, P.wall);
    /* the canopy's shade down the top of the wall, and a breath of the
       window's light low on it: per-row alpha, baked */
    for (y = 0; y < 40; y++) rect(c, 0, y, W_BACK, 1, 'rgba(60,70,50,' + (0.16 * (1 - y / 40)).toFixed(3) + ')');
    for (y = 90; y < LANE_H; y++) rect(c, 0, y, W_BACK, 1, 'rgba(255,240,194,' + (0.10 * (y - 90) / (LANE_H - 90)).toFixed(3) + ')');
    /* the skirting, everywhere the planks are not */
    rect(c, 0, LANE_H - 11, W_BACK, 11, P.base);
    rect(c, 0, LANE_H - 11, W_BACK, 1, P.shutterHi);
    rect(c, 0, LANE_H - 12, W_BACK, 1, P.wallShade);
    rect(c, 0, LANE_H - 1, W_BACK, 1, P.baseShade);
    /* the socket and the two white cords down to the floor */
    rect(c, 170, 180, 7, 10, P.base); rect(c, 170, 189, 7, 1, P.baseShade); rect(c, 169, 180, 1, 10, P.wallShade);
    rect(c, 172, 182, 1, 2, P.ink); rect(c, 174, 182, 1, 2, P.ink);
    rect(c, 171, 185, 4, 4, '#ffffff'); rect(c, 171, 188, 4, 1, P.baseShade);
    line(c, 173, 189, 176, 200, '#ffffff'); line(c, 176, 200, 184, 206, '#ffffff');
    line(c, 172, 189, 167, 202, P.base); line(c, 167, 202, 156, 206, P.base);
    paintPoster(c, 44, 5);
    paintCanvas(c, 208, 8);
    paintShutters(c);
    /* a palm frond come across the top of the canvas, and leaves trailing
       along the sill: soft, like everything that is not a pillar */
    palmFrond(c, 286, 2, 74, Math.PI - 0.5, -0.5, 18, SOFT_PALM);
    palmFrond(c, 290, 0, 58, Math.PI - 0.9, -0.4, 15, SOFT_PALM);
    for (var s = 0; s < 22; s++) {
      var lx = SH_X + 6 + s * 11 + (hash(s * 7) % 5), ll = 9 + hash(s * 13) % 9;
      figLeaf(c, lx, SILL + 2, ll, ll * 0.6, Math.PI / 2 + ((hash(s * 31) % 9) - 4) * 0.12, s % 3 ? SOFT_FIG : SOFT_FIG_HI);
      rect(c, lx - 5, SILL + 1, 11, 1, '#6f9a62');
    }
    return t;
  }

  /* A TUB CHAIR, 92 x 86: one rounded shell of white boucle, the inside
     of the tub in its own shade, the seat cushion proud of it, two dark
     feet. `dir` is the way it faces (+1 right, -1 left): the two chairs
     are turned in toward the stool. The window side of each is warm. */
  var CHAIR_W = 92, CHAIR_H = 86;
  function bakeChair(dir) {
    var t = makeCanvas(CHAIR_W, CHAIR_H), c = t.ctx, x, y, hw, cx = 46, body = 80;
    function half(yy) {
      if (yy < 30) return 46 * Math.pow(1 - Math.pow((30 - yy) / 30, 2.6), 1 / 2.6);
      if (yy > 64) return 46 - Math.pow((yy - 64) / 16, 2) * 7;
      return 46;
    }
    /* FLAT BOUCLE: three creams, no grain. The pile is said with a few
       2 x 2 nubs down the side away from the window and along the
       bottom, and nowhere else - per-pixel grain shimmers as it scrolls. */
    for (y = 0; y < body; y++) {
      hw = Math.round(half(y));
      for (x = cx - hw; x < cx + hw; x++) {
        var inX = (x - (cx + dir * 7)) / 31, inY = (y - 30) / 25;
        var inTub = inX * inX + inY * inY < 1 && y < 50;
        var seat = x >= cx + dir * 7 - 30 && x < cx + dir * 7 + 30 && y >= 44 && y < 70;
        var col = seat ? (y > 66 ? P.boucleShade : P.boucleHi)
                : inTub ? (inY < -0.5 ? P.boucleDeep : P.boucleShade)
                : (y > 70 || x < cx - hw + 8) ? P.boucleShade : P.boucle;
        if (x === cx - hw || x === cx + hw - 1 || y === 0) col = P.boucleEdge;
        dot(c, x, y, col);
      }
    }
    var nr = mulberry32(dir > 0 ? 921 : 922);
    for (var nb = 0; nb < 26; nb++) {
      var ny = 10 + ((nr() * (body - 16)) | 0), nhw = Math.round(half(ny));
      var nx = cx - nhw + 2 + ((nr() * 6) | 0);
      if (nb % 3 === 0) { ny = 72 + ((nr() * 5) | 0); nhw = Math.round(half(ny)); nx = cx - nhw + 10 + ((nr() * (2 * nhw - 22)) | 0); }
      rect(c, nx, ny, 2, 2, P.boucleDeep);
    }
    /* the seat's front roll and the rim of the tub */
    rect(c, cx + dir * 7 - 30, 70, 60, 1, P.boucleEdge);
    rect(c, cx + dir * 7 - 30, 44, 60, 1, P.boucleHi);
    /* the sun on the window side (the window is to the right) */
    for (y = 6; y < body - 4; y++) { hw = Math.round(half(y)); rect(c, cx + hw - 4, y, 3, 1, 'rgba(255,224,150,0.45)'); }
    rect(c, cx - Math.round(half(body - 1)), body - 1, 2 * Math.round(half(body - 1)), 1, P.boucleEdge);
    /* the feet */
    rect(c, 16, body, 5, 6, P.foot); rect(c, 71, body, 5, 6, P.foot);
    rect(c, 16, body, 1, 6, '#4a3a2c'); rect(c, 71, body, 1, 6, '#4a3a2c');
    return t;
  }

  /* THE LAPTOP'S THREE SCREENS, 42 x 26, in a 3 x 5 face of our own. */
  var MICRO = {
    L: ['#..', '#..', '#..', '#..', '###'], A: ['.#.', '#.#', '###', '#.#', '#.#'], N: ['#.#', '###', '###', '###', '#.#'],
    D: ['##.', '#.#', '#.#', '#.#', '##.'], O: ['###', '#.#', '#.#', '#.#', '###'], F: ['###', '#..', '##.', '#..', '#..'],
    S: ['###', '#..', '###', '..#', '###'], P: ['###', '#.#', '###', '#..', '#..'], I: ['###', '.#.', '.#.', '.#.', '###'],
    C: ['###', '#..', '#..', '#..', '###'], Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
    E: ['###', '#..', '##.', '#..', '###'], '!': ['.#.', '.#.', '.#.', '...', '.#.'],
    0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#.', '##.', '.#.', '.#.', '###'], 2: ['###', '..#', '###', '#..', '###'],
    3: ['###', '..#', '.##', '..#', '###'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '###', '..#', '###'],
    6: ['###', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
    9: ['###', '#.#', '###', '..#', '###'], ' ': ['...', '...', '...', '...', '...']
  };
  function micro(c, text, x, y, col, s) {
    s = s || 1;
    c.fillStyle = col;
    for (var i = 0; i < text.length; i++) {
      var g = MICRO[text.charAt(i)] || MICRO[' '];
      for (var r = 0; r < 5; r++) for (var q = 0; q < 3; q++) if (g[r].charAt(q) === '#') c.fillRect(x + (i * 4 + q) * s, y + r * s, s, s);
    }
  }
  function microW(text, s) { return (text.length * 4 - 1) * (s || 1); }
  var SCR_W = 42, SCR_H = 26;
  /* THE TITLE SCREEN, small and clear: the name in its gold on the night,
     two tiers of the stands with a row of doodads on each, PLAY lit. */
  function bakeTitleScreen() {
    var t = makeCanvas(SCR_W, SCR_H), c = t.ctx, i;
    rect(c, 0, 0, SCR_W, SCR_H, '#12162a');
    for (i = 0; i < 9; i++) dot(c, hash(i * 77) % SCR_W, hash(i * 191) % 12, '#5a6a9a');
    micro(c, 'LAND OF', 8, 1, '#f2cf6a');
    micro(c, 'DOODADS', 8, 7, '#ffe9a6');
    var crowd = ['#c9873c', '#f1eee5', '#e2544a', '#3f7fc4', '#f2cf6a', '#7fc04a', '#8a5fc0', '#e08a2c', '#d8d3c6'];
    for (var tier = 0; tier < 2; tier++) {
      var ty = 14 + tier * 4;
      rect(c, 2, ty + 2, SCR_W - 4, 2, tier ? '#6c7284' : '#565c6e');
      for (i = 0; i < 9; i++) {
        var dx = 4 + i * 4 + tier;
        rect(c, dx, ty, 2, 2, crowd[(i + tier * 4) % crowd.length]);
      }
    }
    rect(c, 3, 22, 10, 3, '#f2cf6a'); rect(c, 4, 23, 8, 1, '#7a5a1c');
    rect(c, 15, 22, 12, 3, '#3a4058'); rect(c, 29, 22, 10, 3, '#3a4058');
    return t;
  }
  function bakeSpicyScreen() {
    var t = makeCanvas(SCR_W, SCR_H), c = t.ctx, y, i;
    for (y = 0; y < SCR_H; y++) rect(c, 0, y, SCR_W, 1, mix('#c8452a', '#f0922e', y / SCR_H));
    for (i = 0; i < 7; i++) { var fx = 1 + i * 6; rect(c, fx, SCR_H - 4 - (hash(i * 31) % 4), 3, 8, '#ffd88a'); rect(c, fx + 1, SCR_H - 2, 1, 2, '#ffffff'); }
    micro(c, 'SPICY', 3, 6, '#7a1c10', 2);
    micro(c, 'SPICY', 2, 5, '#fff3bf', 2);
    return t;
  }

  /* THE STOOL AND THE LAPTOP, 58 x 92: the black folding bench on its X
     legs, the laptop open on it, the little pink thing beside it. The
     screen's corner on this sprite is (LAP_SX, LAP_SY). */
  var STOOL_W = 58, STOOL_H = 92, LAP_SX = 8, LAP_SY = 3;
  function bakeStool() {
    var t = makeCanvas(STOOL_W, STOOL_H), c = t.ctx, i, seatY = 36;
    /* the X: two legs crossing, each three pixels thick, and their feet */
    for (i = 0; i < 3; i++) {
      line(c, 4 + i, seatY + 6, 48 + i, STOOL_H - 2, P.stool);
      line(c, 51 + i, seatY + 6, 7 + i, STOOL_H - 2, i === 0 ? P.stoolHi : P.stool);
    }
    rect(c, 2, STOOL_H - 2, 14, 2, P.stool); rect(c, 42, STOOL_H - 2, 14, 2, P.stool);
    rect(c, 27, seatY + 30, 4, 4, P.stoolHi);                           /* the pivot */
    /* the seat: a padded black slab */
    rect(c, 0, seatY, STOOL_W, 7, P.stool);
    rect(c, 1, seatY, STOOL_W - 2, 1, P.stoolHi);
    rect(c, 0, seatY + 6, STOOL_W, 1, '#0c0c0e');
    /* the laptop: its deck seen nearly edge-on, the lid up */
    rect(c, 5, seatY - 3, 46, 3, P.laptop); rect(c, 5, seatY - 3, 46, 1, P.laptopHi);
    rect(c, 9, seatY - 2, 38, 1, '#1c1c20');                            /* the keys */
    rect(c, LAP_SX - 2, LAP_SY - 2, SCR_W + 4, SCR_H + 4, P.bezel);
    rect(c, LAP_SX - 2, LAP_SY - 2, SCR_W + 4, 1, P.laptop);
    c.drawImage(T.scrTitle.canvas, LAP_SX, LAP_SY);
    rect(c, 5, seatY - 4, 46, 1, '#18181c');                            /* the hinge */
    /* the pink thing */
    rect(c, 52, seatY - 2, 4, 2, P.pink); dot(c, 52, seatY - 2, '#ffa0b8');
    return t;
  }

  /* L1, THE CHAIRS AND THE STOOL (1170 x 218, at 0.65). */
  var CHAIR_A = MID - 62, STOOL_X = MID + 40, CHAIR_B = MID + 112;
  function bakeMid() {
    var t = makeCanvas(W_MID, LANE_H), c = t.ctx;
    T.chairR = bakeChair(1); T.chairL = bakeChair(-1);
    T.scrTitle = bakeTitleScreen(); T.scrSpicy = bakeSpicyScreen();
    T.stool = bakeStool();
    /* each thing's contact shade on the boards' edge, then the thing */
    rect(c, CHAIR_A + 8, LANE_H - 2, CHAIR_W - 16, 2, 'rgba(40,30,20,0.25)');
    rect(c, CHAIR_B + 8, LANE_H - 2, CHAIR_W - 16, 2, 'rgba(40,30,20,0.25)');
    c.drawImage(T.chairR.canvas, CHAIR_A, LANE_H - CHAIR_H);
    c.drawImage(T.chairL.canvas, CHAIR_B, LANE_H - CHAIR_H);
    c.drawImage(T.stool.canvas, STOOL_X, LANE_H - STOOL_H);
    return t;
  }

  /* A POT, `w` x `h`, black or white, and the wire stand. */
  function paintPot(c, x, y, w, h, white, soft) {
    var body = soft ? '#5a5a56' : white ? P.potWhite : P.pot, hi = soft ? '#74746e' : white ? '#ffffff' : P.potHi, sh = soft ? '#4c4c48' : white ? P.potShade : '#000000';
    for (var r = 0; r < h; r++) {
      var inset = Math.round((r / h) * (w * 0.09));
      rect(c, x + inset, y + r, w - inset * 2, 1, body);
      rect(c, x + inset + 2, y + r, 2, 1, hi);
      rect(c, x + w - inset - 3, y + r, 3, 1, sh);
    }
    rect(c, x, y, w, 2, hi);
    rect(c, x, y + 2, w, 1, sh);
    rect(c, x, y, 1, h, soft ? sh : white ? P.potShade : '#000000'); rect(c, x + w - 1, y, 1, h, soft ? sh : white ? P.potShade : '#000000');
  }
  function paintStand(c, x, y, w, h) {            /* a ring and three legs of black wire */
    rect(c, x, y, w, 1, P.pot); rect(c, x + 1, y + 1, w - 2, 1, P.potHi);
    line(c, x + 1, y, x - 1, y + h - 1, P.pot); line(c, x + w - 2, y, x + w, y + h - 1, P.pot);
    line(c, x + (w >> 1), y, x + (w >> 1), y + h - 1, P.pot);
    rect(c, x + 1, y + h - 5, w - 2, 1, P.pot);
  }

  /* ====================================================== THE PLANTS

     An overwhelming amount of them, and every one fake. Four kinds, each
     painted from its foot on the floor: the FIDDLE-LEAF FIG (a leaning
     trunk and its paddles in a black planter), the ARECA PALM (a fan of
     fronds out of a black pot, on the floor or up on the wire stand),
     the TALL GRASS in its white pot, and the dark upright SWORD PLANT.
     They stand in two rows: the corner's own and their company along the
     wall at 0.55, behind the chairs; and a row of smaller ones at 0.85,
     in front of them. Both rows are painted in full colour and then
     washed toward the wall - the far row nearly half way, the near row a
     quarter - so that they sit back, and nothing in them can be taken
     for a pillar, which is in full colour with its own dark in it. */
  function plantFig(c, x, r, tall, big) {
    var i, top = LANE_H - tall;
    paintPot(c, x - 13, LANE_H - 22, 26, 22, false, true);
    function tx(y) { return x + Math.round(5 * Math.sin(y * 0.021 + x) - (LANE_H - y) * 0.03); }
    for (i = LANE_H - 22; i >= Math.max(0, top); i--) { rect(c, tx(i) - 1, i, 3, 1, P.trunk); dot(c, tx(i) - 1, i, P.trunkLit); }
    var n = Math.round((tall - 34) / 5.2);
    for (i = 0; i < n; i++) {
      var ly = LANE_H - 38 - i * 5.2 + (r() - 0.5) * 6, side = i % 2 ? 1 : -1;
      var ang = side > 0 ? -0.6 + r() * 1.5 : Math.PI + 0.6 - r() * 1.5;
      var len = (big ? 22 : 16) + r() * 12 - i * 0.15, lx = tx(ly);
      line(c, lx, ly, lx + Math.cos(ang) * 8, ly + Math.sin(ang) * 8, P.trunk);
      figLeaf(c, lx + Math.cos(ang) * 7, ly + Math.sin(ang) * 7, len, len * 0.66, ang,
              side > 0 ? SOFT_FIG_HI : SOFT_FIG);
    }
  }
  function plantPalm(c, x, r, size, stand) {
    var foot = LANE_H - (stand ? 52 : 20), i, n = 8 + ((r() * 2) | 0);
    if (stand) { paintStand(c, x - 13, LANE_H - 38, 26, 38); paintPot(c, x - 12, LANE_H - 52, 24, 16, false, true); }
    else paintPot(c, x - 12, LANE_H - 20, 24, 20, false, true);
    for (i = 0; i < n; i++) {
      var k = i / (n - 1) - 0.5, a = -Math.PI / 2 + k * 2.3 + (r() - 0.5) * 0.12;
      palmFrond(c, x, foot, size * (0.62 + r() * 0.42) * (1 - Math.abs(k) * 0.25), a, k * 1.1, size * 0.13,
                SOFT_PALM);
    }
  }
  function plantGrass(c, x, r, tall) {
    paintPot(c, x - 10, LANE_H - 18, 20, 18, false, true);
    for (var i = 0; i < 46; i++) {
      var gx = x - 8 + r() * 16, e = (gx - x) / 8;
      grassBlade(c, gx, LANE_H - 18, tall * (0.55 + r() * 0.45), e * 16 + (r() - 0.5) * 8,
                 i % 3 === 0 ? '#84ad74' : '#6f9a62');
    }
  }
  function plantSword(c, x, r, tall) {
    paintPot(c, x - 10, LANE_H - 16, 20, 16, false, true);
    for (var i = 0; i < 9; i++) {
      var bx = x - 8 + i * 2, h = tall * (0.55 + r() * 0.45), lean = (i - 4) * 1.6 + (r() - 0.5) * 3, px = bx;
      for (var t = 0; t < h; t++) {
        var wd = t > h - 5 ? 1 : t > h - 12 ? 2 : 3;
        rect(c, Math.round(px), LANE_H - 16 - t, wd, 1, '#5f8f5e');
        dot(c, Math.round(px) + wd - 1, LANE_H - 16 - t, '#93b884');
        px += lean / h;
      }
    }
  }
  function sitBack(c, w, a) {
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(185,185,171,' + a + ')';
    c.fillRect(0, 0, w, LANE_H);
    c.globalCompositeOperation = 'source-over';
  }

  /* L1, THE FAR ROW (990 x 218, at 0.55): the corner's own - the fig
     going up out of the picture, the areca palm on the floor to its
     left, the taller one behind it, the one in the black pot on the
     wire stand, the white sphere and its cable - and their company the
     rest of the way round the lap, one every hundred pixels or so. */
  function bakeFar() {
    var t = makeCanvas(W_FAR, LANE_H), c = t.ctx, r = mulberry32(756), i;
    plantPalm(c, MID - 78, r, 118, false);
    plantPalm(c, MID - 128, r, 92, false);
    plantFig(c, MID - 44, r, 250, true);
    plantPalm(c, MID + 44, r, 96, true);
    var sx = MID + 14;
    grid(c, ['..www..', '.wwwwW.', 'wwwwwWW', 'wwwwWWW', 'wwwWWWW', '.WWWWW.', '..WWW..'], sx, LANE_H - 7,
         { w: '#ffffff', W: '#d6d4cc' });
    line(c, sx + 7, LANE_H - 2, sx + 14, LANE_H - 1, '#f1efe8'); line(c, sx + 14, LANE_H - 1, sx + 20, LANE_H - 4, '#f1efe8');
    /* and their company the rest of the way round the lap, one every
       sixty-odd pixels; their pots are sunk behind the skirting line so
       no pot of theirs stands where a pillar's does */
    var ROW = [[128, 'sword', 96], [196, 'palm', 112], [262, 'fig', 186], [330, 'grass', 104], [392, 'palm', 128],
               [458, 'sword', 112], [520, 'fig', 214], [590, 'palm', 104], [652, 'grass', 92], [716, 'palm', 122],
               [782, 'fig', 170], [846, 'sword', 104]];
    c.save(); c.translate(0, 14);
    for (i = 0; i < ROW.length; i++) {
      var px = wrap(MID + ROW[i][0], W_FAR), kd = ROW[i][1];
      for (var o = -W_FAR; o <= W_FAR; o += W_FAR) {
        var rr = mulberry32(7000 + i);
        if (kd === 'palm') plantPalm(c, px + o, rr, ROW[i][2], false);
        else if (kd === 'fig') plantFig(c, px + o, rr, ROW[i][2], false);
        else if (kd === 'grass') plantGrass(c, px + o, rr, ROW[i][2]);
        else plantSword(c, px + o, rr, ROW[i][2]);
      }
    }
    c.restore();
    sitBack(c, W_FAR, '0.36');
    return t;
  }

  /* L0.5, THE DEEP ROW (846 x 218, at 0.47): the tall ones against the
     wall and the window - figs to the lid, arecas arching across the
     louvres - washed half way to the wall, so the shutters glow through
     a jungle and the row in front of it still reads as in front. */
  function bakeDeep() {
    var t = makeCanvas(W_DEEP, LANE_H), c = t.ctx, i;
    var ROW = [[40, 'palm', 168], [118, 'fig', 236], [196, 'palm', 150], [270, 'fig', 250], [352, 'palm', 176],
               [430, 'fig', 226], [508, 'palm', 158], [586, 'fig', 244], [664, 'palm', 172], [744, 'fig', 232], [806, 'palm', 150]];
    c.save(); c.translate(0, 18);
    for (i = 0; i < ROW.length; i++) {
      for (var o = -W_DEEP; o <= W_DEEP; o += W_DEEP) {
        var rr = mulberry32(9000 + i);
        if (ROW[i][1] === 'palm') plantPalm(c, ROW[i][0] + o, rr, ROW[i][2], false);
        else plantFig(c, ROW[i][0] + o, rr, ROW[i][2], true);
      }
    }
    c.restore();
    sitBack(c, W_DEEP, '0.52');
    return t;
  }

  /* THE CANOPY, the lid (240 x 24, at 1.0): fig paddles and palm tips
     hanging over the top of the picture, dense down to the kill line.
     IT KILLS, so it ends as a crown ends: the last leaves' tips and the
     two rows over the line in the lime every gap's edge wears, and the
     kill row itself (23) in the near-black edge, unbroken from wall to
     wall. Nothing is drawn under it: a leaf he could fly through below a
     line that ends the run would be a lie about where the line is. */
  var LID_H = CEIL;
  function bakeLid() {
    var t = makeCanvas(240, LID_H), c = t.ctx, r = mulberry32(2400), i, o, x, y;
    /* the dice the loose leaves used to roll (they hung under the line
       when the lid was soft), rolled and thrown away, so every leaf above
       the line is the leaf it has always been */
    for (i = 0; i < 9; i++) for (o = (i % 3 === 2 ? 9 : 3); o > 0; o--) r();
    rect(c, 0, 0, 240, CEIL - 4, P.figDeep);
    for (i = 0; i < 12; i++) {
      var fx = (r() * 240) | 0;
      for (o = -240; o <= 240; o += 240) palmFrond(c, fx + o, -2, 22 + (i % 3) * 3, Math.PI / 2 + (i % 2 ? 0.5 : -0.5), 0, 9, PAL_PALM);
    }
    for (i = 0; i < 30; i++) {
      var lx = (i * 8.1 + r() * 5) | 0, ly = ((r() * 8) | 0) - 3, ln = 15 + ((r() * 8) | 0), an = Math.PI / 2 + (r() - 0.5) * 1.5;
      /* the dense ones never come through the kill line */
      ln = Math.min(ln, (CEIL - ly) / Math.max(0.3, Math.sin(an)));
      var pal = i % 4 === 0 ? PAL_FIG_HI : i % 3 === 0 ? PAL_FIG_LOW : PAL_FIG;
      for (o = -240; o <= 240; o += 240) figLeaf(c, lx + o, ly, ln, ln * 0.62, an, pal);
    }
    /* THE HARD EDGE. A leaf that reaches the last rows is lime from row 19
       down (its tip, as a crown's tips are); between the leaves the cap
       is its two rows; the dark edge is laid over the leaf where the lime
       starts, so the cap is a cut line and never a light. */
    var d = c.getImageData(0, 0, 240, LID_H).data, deep = hexRGB(P.figDeep);
    function leafAt(px, py) {
      var q = (py * 240 + px) * 4;
      return d[q + 3] > 0 && !(d[q] === deep[0] && d[q + 1] === deep[1] && d[q + 2] === deep[2]) && !(d[q] < 24 && d[q + 1] < 24 && d[q + 2] < 24);
    }
    for (x = 0; x < 240; x++) {
      var top = CEIL - 3;
      for (y = CEIL - 5; y <= CEIL - 4; y++) if (leafAt(x, y) && leafAt(x, CEIL - 4)) { top = y; break; }
      rect(c, x, top, 1, CEIL - 1 - top, LIME);
      rect(c, x, top - 1, 1, 1, P.outline);
    }
    rect(c, 0, CEIL - 1, 240, 1, P.outline);
    return t;
  }

  /* THE BOARDS (240 x 28): pale oak, three planks deep, and along the
     bottom the edge of the shag rug. Row 0 is the kill line: the dark
     under the skirting. */
  function bakeGround() {
    var H = VH - FLOOR, t = makeCanvas(240, H), c = t.ctx, r = mulberry32(242), i;
    rect(c, 0, 0, 240, H, P.oak);
    for (i = 0; i < 70; i++) {
      var gx = (r() * 240) | 0, gy = 1 + ((r() * (H - 2)) | 0), gw = 10 + ((r() * 40) | 0), col = r() < 0.5 ? P.oakLit : P.oakDark;
      rect(c, gx, gy, gw, 1, col); if (gx + gw > 240) rect(c, 0, gy, gx + gw - 240, 1, col);
    }
    rect(c, 0, 8, 240, 1, P.oakSeam); rect(c, 0, 17, 240, 1, P.oakSeam);
    rect(c, 70, 1, 1, 7, P.oakSeam); rect(c, 190, 9, 1, 8, P.oakSeam); rect(c, 120, 18, 1, 10, P.oakSeam);
    rect(c, 0, 0, 240, 1, '#5e4a30'); rect(c, 0, 1, 240, 1, P.oakDark);
    /* the rug's edge: a flat cream band (a ragged one fringed the whole
       picture and fought the sun for the eye) */
    rect(c, 0, H - 7, 240, 7, P.rug); rect(c, 0, H - 7, 240, 1, P.rugHi); rect(c, 0, H - 8, 240, 1, P.oakDark);
    return t;
  }

  /* THE SUN ON THE WALL: 6-1's own sheet (Bookshelf.tiles.sun[0]) - the
     louvre-shaped bars, nine rows of fourteen, falling away to the left
     at 0.16 with the stile's dark between the two leaves - so the two
     bays' sun is one shape at one angle. If the Bookshelf has not baked
     one (a stand-in file in the test harness), the same sheet is baked
     here from the same numbers. Two patches a lap, on the wall's own
     sheet and at the wall's parallax; they lie over the wall, the
     plants behind and the chairs, and never over a pillar or a sticker. */
  var SUN_AT = [286, 646], SUN_A = 0.85;
  function bakeSunBars() {
    var t = makeCanvas(240, LANE_H), c = t.ctx, x, y;
    for (y = 0; y < LANE_H; y++) for (x = 0; x < 240; x++) {
      var u = x + (y - 109) * 0.30 - 120;
      if (Math.abs(u) > 78 || Math.abs(u) < 5) continue;
      var v = y - (240 - x) * 0.16 + 30;
      if (v < 26 || v > 196) continue;
      var m = ((v % 14) + 14) % 14;
      if (m >= 9) continue;
      var a = (m < 1 || m >= 8) ? 0.24 : 0.46;
      if (Math.abs(u) > 74) a *= 0.5;
      rect(c, x, y, 1, 1, 'rgba(255,243,204,' + a + ')');
    }
    return t;
  }
  function sunSheet() {
    var b = typeof Bookshelf !== 'undefined' && Bookshelf.tiles && Bookshelf.tiles.sun && Bookshelf.tiles.sun[0];
    return b || bakeSunBars();
  }
  /* THE OVERGROWTH'S BEAT is a grid 30 px apart, sliding at a fifth of
     the room's speed: a plant takes a new size each time it crosses a
     line of it (every 37 px it travels). */

  /* TWO LEAVES IN FRONT of the lens, out of focus: no rib, no edge, a
     big soft paddle each, hanging from above the picture. */
  function bakeFrontLeaf(flip) {
    var t = makeCanvas(84, 34), c = t.ctx, pal = { fill: '#1f4a26', lit: '#27572c', dark: '#1f4a26', rib: '#27572c' };
    figLeaf(c, flip ? 70 : 14, -6, 44, 30, flip ? 2.3 : 0.84, pal);
    figLeaf(c, flip ? 26 : 58, -10, 34, 24, flip ? 1.2 : 1.9, pal);
    return t;
  }

  /* ===================================================== THE PILLARS

     A pillar is a PLANT, and it has to be a wall at a glance in a room
     full of plants: so it is in the plants' full, unwashed greens with
     the dark of its own shade between its leaves, and every plant
     behind it is washed toward the wall.

     Its body is a looping column of leaves (96 rows; baked once for
     each width a plant can fill out to, with 8 px of air either side):
     a STANDING one grows up from its pot - fig paddles off a trunk,
     palm fronds arching off a cane, blades of grass - and a HANGING one
     comes down from the canopy, a bough of fig leaves or of fronds, all
     drooping. The silhouette is the leaves': tips stand a few pixels
     proud of the box and the gaps between them fall a pixel or two
     inside it, the window side of every plant in the light. A hanging
     one is tiled down from the lid and a standing one up from the
     floor, so growing uncovers new leaves at the gap's end and nothing
     slides. Each end is a CROWN of leaves reaching for the gap, whose
     tips stop on the gap's row exactly - in two arrangements (it flicks
     from one to the other with each pixel grown, a leaf unfurling) and
     two greens (FRESH while it is growing). Three pots for the standing
     ones: the fig's black planter, the black pot on the wire stand, the
     grass's squat one - all black with a highlight: a pale pot is
     a backdrop thing in this room. */
  var COL_H = 96, CAP_H = 16, CAP_LAP = CAP_H - 9, AIR = 8;
  var KINDS = ['fig', 'palm', 'grass'];

  function bakeColumn(kind, down, f) {
    var w = 34 + f, W = w + 2 * AIR, mid = W / 2;
    var t = makeCanvas(W, COL_H), c = t.ctx, i, o;
    var r = mulberry32(3400 + (kind === 'fig' ? 0 : kind === 'palm' ? 1 : 2) * 50 + (down ? 25 : 0) + f);
    var deep = kind === 'grass' ? '#17401c' : kind === 'palm' ? '#0f3018' : '#123016';
    /* the plant's own shade, a little inside the box: the leaves make the edge */
    rect(c, AIR + 1, 0, w - 2, COL_H, deep);
    if (kind === 'fig') {
      rect(c, mid - 1, 0, 3, COL_H, P.trunk); rect(c, mid - 1, 0, 1, COL_H, P.trunkLit);
      var n = 22;
      for (i = 0; i < n; i++) {
        var y = i * (COL_H / n) + r() * 2, side = i % 2 ? 1 : -1;
        var a = down ? 0.35 + r() * 0.85 : -0.85 + r() * 1.25;
        var reach = w / 2 + (r() < 0.45 ? 1 + r() * 3.5 : -2 + r() * 2);
        var len = clamp(reach / Math.max(0.35, Math.cos(a)), 12, 27);
        var ang = side > 0 ? a : Math.PI - a;
        var pal = side > 0 ? (i % 3 === 0 ? PAL_FIG : PAL_FIG_HI) : (i % 3 === 0 ? PAL_FIG : PAL_FIG_LOW);
        for (o = -COL_H; o <= COL_H; o += COL_H) {
          line(c, mid, y + o, mid + Math.cos(ang) * 4, y + o + Math.sin(ang) * 4, P.trunk);
          figLeaf(c, mid + Math.cos(ang) * 2, y + o + Math.sin(ang) * 2, len, len * 0.62, ang, pal);
        }
      }
    } else if (kind === 'palm') {
      for (i = 0; i < 8; i++) {
        var py = i * (COL_H / 8) + r() * 2, s = i % 2 ? 1 : -1;
        var a0 = down ? 0.2 : -0.8, bend = down ? 0.8 : 1.2;
        var flen = w / 2 + 5 + r() * 5;
        for (o = -COL_H; o <= COL_H; o += COL_H) {
          palmFrond(c, mid, py + o, flen, s > 0 ? a0 : Math.PI - a0, s * bend, 11,
                    s > 0 ? PAL_PALM_HI : PAL_PALM);
        }
      }
      rect(c, mid - 1, 0, 2, COL_H, '#4a6a30'); rect(c, mid, 0, 1, COL_H, '#86a852');   /* the cane */
      for (i = 6; i < COL_H; i += 12) rect(c, mid - 1, i, 2, 1, '#2c4a22');
    } else {
      for (i = 0; i < 90 + f * 3; i++) {
        var gx = AIR + 1 + r() * (w - 2), gy = (r() * COL_H) | 0, gl = 20 + ((r() * 30) | 0);
        var edge = (gx - mid) / (w / 2), lean = edge * 5 + (r() - 0.5) * 3;
        var col = gx > mid + 3 ? (i % 4 === 0 ? '#8fd45a' : i % 3 === 0 ? '#3f9a34' : '#62b842')
                               : (i % 4 === 0 ? '#62b842' : i % 3 === 0 ? '#1d5a24' : '#3f9a34');
        for (o = -COL_H; o <= COL_H; o += COL_H) grassBlade(c, gx, gy + o, gl, lean, col);
      }
    }
    return t;
  }

  /* one crown, its tips UP (row 0 is the gap's edge): the standing
     plant's; the hanging bough's is this turned over. The canvas has the
     same 8 px of air either side as the column; the box is the 42 + f
     in the middle of it and the first nine rows. */
  function paintCrown(c, w, kind, variant, fresh) {
    var W = w + 2 * (AIR - 4), x0 = AIR - 4, i;                 /* the cap's box starts 4 left of the column's */
    var r = mulberry32(5000 + (kind === 'fig' ? 0 : kind === 'palm' ? 100 : 200) + variant * 17 + w);
    var deep = kind === 'grass' ? '#17401c' : kind === 'palm' ? '#0f3018' : '#123016';
    rect(c, x0 + 3, 3, w - 6, CAP_H - 3, deep);
    rect(c, x0 + 1, 5, w - 2, CAP_H - 5, deep);
    rect(c, x0, 7, w, CAP_H - 7, deep);
    if (kind === 'fig') {
      var n = Math.max(3, Math.round(w / 12));
      /* behind: two paddles thrown out sideways; in front: the row reaching up */
      figLeaf(c, x0 + 8, CAP_H, 15, 9, Math.PI + 0.55, fresh ? PAL_FIG_FRESH : PAL_FIG_LOW);
      figLeaf(c, x0 + w - 8, CAP_H, 15, 9, -0.55, fresh ? PAL_FIG_FRESH : PAL_FIG_HI);
      for (i = 0; i < n; i++) {
        var k = (i + 0.5) / n, bx = x0 + 5 + k * (w - 10) + (variant ? 2 : -2) * (i % 2 ? 1 : -1);
        var ang = -Math.PI / 2 + (k - 0.5) * 1.1 + (variant ? 0.12 : -0.12) * (i % 2 ? 1 : -1);
        var len = (CAP_H + 0.4 - (i % 2 === variant ? 0 : 2.2)) / Math.max(0.6, -Math.sin(ang));
        figLeaf(c, bx, CAP_H + 0.4, len, 10.5, ang, fresh ? PAL_FIG_FRESH : k > 0.5 ? PAL_FIG_HI : PAL_FIG);
      }
    } else if (kind === 'palm') {
      var pal = fresh ? PAL_PALM_FRESH : PAL_PALM, n2 = Math.max(4, Math.round(w / 9));
      for (i = 0; i < n2; i++) {
        var k2 = (i + 0.5) / n2, a2 = -Math.PI / 2 + (k2 - 0.5) * 1.9 + (variant ? 0.08 : -0.08);
        var L2 = (CAP_H - (i % 2 === variant ? 0 : 2)) / Math.max(0.42, -Math.sin(a2));
        palmFrond(c, x0 + w / 2 + (k2 - 0.5) * (w - 14), CAP_H, L2, a2, (k2 - 0.5) * 0.5, 10,
                  fresh ? pal : k2 > 0.5 ? PAL_PALM_HI : PAL_PALM);
      }
    } else {
      for (i = 0; i < w + 4; i++) {
        var gx = x0 - 2 + i, edge = (i - (w + 4) / 2) / ((w + 4) / 2);
        var top = hash(i * 17 + variant * 5 + w) % 5 + Math.round(Math.abs(edge) * Math.abs(edge) * 6);
        var col = fresh ? (i % 3 === 0 ? '#eafcc0' : LIME)
                : edge > 0.1 ? (i % 3 === 0 ? '#8fd45a' : '#62b842') : (i % 4 === 0 ? '#62b842' : i % 3 === 0 ? '#1d5a24' : '#3f9a34');
        grassBlade(c, gx - edge * 3, CAP_H - 1, CAP_H - top, edge * 3, col);
      }
    }
  }
  /* THE DARK EDGE, all round a silhouette: the sheet smeared a pixel each
     way, less itself, in P.outline, laid back on it. `loop` is the
     sheet's height when it tiles down (the smear wraps with it). */
  function edgeSheet(t, loop) {
    var ring = makeCanvas(t.w, t.h), c = ring.ctx, d = [[-1, 0], [1, 0], [0, -1], [0, 1]], i, o;
    for (i = 0; i < 4; i++) for (o = -1; o <= 1; o++) if (o === 0 || loop) c.drawImage(t.canvas, d[i][0], d[i][1] + o * (loop || 0));
    c.globalCompositeOperation = 'destination-out'; c.drawImage(t.canvas, 0, 0);
    c.globalCompositeOperation = 'source-in'; c.fillStyle = P.outline; c.fillRect(0, 0, t.w, t.h);
    t.ctx.drawImage(ring.canvas, 0, 0);
  }
  /* THE BRIGHT CAP: the first `band` pixels of every column of a crown,
     counted down from its own top, in lime - two deep at rest, five
     while it is growing - so the edge of a gap is the brightest green
     on the screen and growth is a band of it. A tip already on the
     gap's row keeps that row for the dark edge. */
  function limeCap(t, band) {
    var d = t.ctx.getImageData(0, 0, t.w, t.h).data, x, y;
    for (x = 0; x < t.w; x++) {
      for (y = 0; y < t.h && d[(y * t.w + x) * 4 + 3] === 0; y++) { /* find the top */ }
      if (y >= t.h - 5) continue;
      if (y === 0) { rect(t.ctx, x, 0, 1, 1, P.outline); y = 1; }
      rect(t.ctx, x, y, 1, band, LIME);
      if (band > 2) rect(t.ctx, x, y, 1, 1, '#eafcc0');
    }
  }
  function bakePillars() {
    var cols = {}, caps = {}, k, f, v, fr;
    for (k = 0; k < KINDS.length; k++) {
      for (f = 0; f <= FAT_MAX; f += 2) {
        cols[KINDS[k] + '_u_' + f] = bakeColumn(KINDS[k], false, f); edgeSheet(cols[KINDS[k] + '_u_' + f], COL_H);
        if (KINDS[k] !== 'grass') { cols[KINDS[k] + '_d_' + f] = bakeColumn(KINDS[k], true, f); edgeSheet(cols[KINDS[k] + '_d_' + f], COL_H); }
        for (v = 0; v < 2; v++) {
          for (fr = 0; fr < 2; fr++) {
            var w = 42 + f, W = w + 2 * (AIR - 4), up = makeCanvas(W, CAP_H), dn = makeCanvas(W, CAP_H);
            paintCrown(up.ctx, w, KINDS[k], v, fr === 1);
            limeCap(up, fr ? 5 : 2); edgeSheet(up, 0);
            dn.ctx.translate(0, CAP_H); dn.ctx.scale(1, -1);
            dn.ctx.drawImage(up.canvas, 0, 0);
            dn.ctx.setTransform(1, 0, 0, 1, 0, 0);
            caps[KINDS[k] + '_' + f + '_' + v + '_' + fr + '_u'] = up;
            caps[KINDS[k] + '_' + f + '_' + v + '_' + fr + '_d'] = dn;
          }
        }
      }
    }
    T.col = cols; T.caps = caps;
  }
  var POT_H = 20;
  function bakePots() {
    var a = makeCanvas(34, POT_H), b = makeCanvas(34, POT_H), g = makeCanvas(34, POT_H);
    paintPot(a.ctx, 1, 0, 32, POT_H, false);                               /* the fig's planter */
    paintPot(b.ctx, 2, 0, 30, 11, false); paintStand(b.ctx, 3, 11, 28, 9); /* the pot on its stand */
    paintPot(g.ctx, 4, 3, 26, POT_H - 3, false);                           /* the grass's squat black pot */
    return [a, b, g];
  }

  /* ===================================================== THE STICKERS

     What falls. A plain one is a sticker off the sheet, 15 x 15 and
     made to be seen against white louvres and green leaves at 1x: a
     near-black edge, a white rim, ONE flat saturated face - blue,
     violet, teal, pink, indigo, cyan; never red, lime or gold, which
     are the gifts' - and one white mark on it. Baked at four widths
     for the turn: 3, 7, 11 and 15. */
  var ST_W = [3, 7, 11, 15], ST_H = 15, ST_HALF = 7;
  var ST_ICONS = [
    { rows: ['..ooo..', '.ooooo.', 'ookokoo', 'oooooyy', 'ooooooo', '.ooooo.', '..o.o..'], o: '#2f7fe0' },   /* the doodad */
    { rows: ['...o...', '..ooo..', '.ooooo.', '.ooooo.', 'ooooooo', '.ooooo.', '..ooo..'], o: '#8a4fe0' },   /* an egg */
    { rows: ['.......', 'ooooo..', 'ooooooo', 'ooooo.o', 'ooooooo', 'ooooo..', '.ooo...'], o: '#12a594' },   /* a mug */
    { rows: ['.o...o.', 'ooooooo', 'okoooko', 'ooooooo', 'okokoko', 'ooooooo', '.o.o.o.'], o: '#e0509a' },   /* a somebody */
    { rows: ['.......', '.ooooo.', 'ooooooo', 'ookkkoo', 'ooooooo', '.ooooo.', '.......'], o: '#3b4a9c' },   /* an eye */
    { rows: ['...o...', '..ooo..', '..ooo..', '.ooooo.', '.ooooo.', '.ooooo.', '..ooo..'], o: '#1f9bd8' }    /* a drop of water */
  ];
  function paintSticker(c, icon, hue) {
    rect(c, 1, 0, 13, 15, P.ink); rect(c, 0, 1, 15, 13, P.ink);
    rect(c, 1, 1, 13, 13, '#ffffff');
    rect(c, 2, 2, 11, 11, hue);
    grid(c, icon, 4, 4, { o: '#ffffff', k: P.ink, y: '#ffd98a' });
  }
  /* a sticker turned: its columns sampled down to `w`, the two edge
     columns kept, so the thin one is an edge, a sliver of white, an edge */
  function squeezeX(src, w) {
    var t = makeCanvas(w, src.h), c = t.ctx;
    for (var x = 0; x < w; x++) {
      var sx = x === 0 ? 0 : x === w - 1 ? src.w - 1 : Math.round(1 + (x - 0.5) * (src.w - 2) / (w - 2));
      c.drawImage(src.canvas, clamp(sx, 0, src.w - 1), 0, 1, src.h, x, 0, 1, src.h);
    }
    return t;
  }
  function bakeStickers() {
    var out = [], i, j;
    for (i = 0; i < ST_ICONS.length; i++) {
      var full = makeCanvas(15, 15);
      paintSticker(full.ctx, ST_ICONS[i].rows, ST_ICONS[i].o);
      var frames = [];
      for (j = 0; j < ST_W.length; j++) frames.push(j === ST_W.length - 1 ? full : squeezeX(full, ST_W[j]));
      /* and lying on the boards: seen nearly edge-on from the side */
      var flat = makeCanvas(15, 3);
      rect(flat.ctx, 0, 0, 15, 3, P.ink); rect(flat.ctx, 1, 0, 13, 2, '#ffffff'); rect(flat.ctx, 2, 0, 11, 1, ST_ICONS[i].o);
      out.push({ frames: frames, flat: flat });
    }
    return out;
  }
  /* THE GIFTS, 15 x 15: stickers too, and each in the one colour its
     gift wears everywhere in the house - but DIE-CUT, the way a pepper
     sticker or a star sticker is: the picture's own shape with the white
     border and the dark edge running round it. A sticker that hurts is a
     square; a gift never is, so the two are told apart by outline alone,
     before the colour or the light is read. Same size, same box. */
  function ringAround(t, col, corners) {
    var src = t.ctx.getImageData(0, 0, t.w, t.h).data, x, y;
    function on(px, py) { return px >= 0 && py >= 0 && px < t.w && py < t.h && src[(py * t.w + px) * 4 + 3] > 0; }
    for (y = 0; y < t.h; y++) for (x = 0; x < t.w; x++) {
      if (on(x, y)) continue;
      if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) ||
          (corners && (on(x - 1, y - 1) || on(x + 1, y - 1) || on(x - 1, y + 1) || on(x + 1, y + 1)))) dot(t.ctx, x, y, col);
    }
  }
  function dieCut(rows, pal) {
    var t = makeCanvas(15, 15);
    grid(t.ctx, rows, 2, 2, pal);
    ringAround(t, '#ffffff', true);
    ringAround(t, P.ink, false);
    return t;
  }
  function bakeGifts() {
    var ch = dieCut(['.........gg', '........gg.', '.....rrrg..', '...rrrrrr..', '..rhrrrrr..', '.rhrrrrr...', '.rrrrrrr...',
                     'rrrrrrr....', 'rrrrrr.....', 'drrrr......', '.ddd.......'],
                    { r: P.chilli, h: P.chilliHi, d: P.chilliDeep, g: P.stem });
    var lr = [], x, y;
    for (y = 0; y < 11; y++) {
      var row = '';
      for (x = 0; x < 11; x++) {
        var d2 = (x - 5) * (x - 5) + (y - 5) * (y - 5);
        row += d2 > 30 ? '.' : d2 > 19 ? 'd' : ((x === 5 || y === 5) && d2 <= 12) ? 'w' : (x === 3 && y === 3) ? 'h' : 'l';
      }
      lr.push(row);
    }
    var li = dieCut(lr, { d: P.limeDeep, l: P.lime, h: P.limeHi, w: '#f6fbd8' });
    var st = dieCut(['.....g.....', '....ghg....', '....ghg....', 'gghhhhhhhgg', '.ghhhhhhhg.', '..ghhhhhg..', '..ghhhhhg..',
                     '.ghhhghhhg.', '.ghhg.ghhg.', 'ghg.....ghg', 'gg.......gg'],
                    { g: P.goldDeep, h: P.gold });
    dot(st.ctx, 7, 6, P.goldHi); dot(st.ctx, 6, 7, P.goldHi);
    return { chilli: ch, lime: li, star: st };
  }

  /* THE SPARE SPROUT, 10 x 14, and the floor's three kinds of litter */
  function bakeSprout() {
    var t = makeCanvas(10, 14), c = t.ctx;
    grid(c, ['....L.....', '...LlL..L.', '.L.LlL.Ll.', 'LlL.l.Ll..', '.Ll.l.l...', '..lllll...', '...lll....',
             '.wwwwwwww.', '.wwwwwwWW.', '.wwwwwwWW.', '..wwwwWW..', '..wwwwWW..', '..wwwWWW..', '...WWWW...'],
         0, 0, { L: P.lifePale, l: P.life, w: '#ffffff', W: P.potShade });
    return t;
  }
  function bakeLitter() {
    var leaf = makeCanvas(10, 4), paper = makeCanvas(11, 4), cable = makeCanvas(20, 5);
    grid(leaf.ctx, ['..ggggg...', '.gGGGGGgg.', 'gggggggggd', '..ddddd...'], 0, 0, { g: P.fig, G: P.figLit, d: P.figDark });
    grid(paper.ctx, ['.wwwwww....', 'wwwwwwwww..', 'WwwwwwwwwwW', '.WWWWWWWWW.'], 0, 0, { w: P.paper, W: P.paperShade });
    grid(cable.ctx, ['....www.............', '..ww...ww.....www...', '.w.......ww..w...wWW', 'w..........ww....wWW', '....................'],
         0, 0, { w: '#f4f2ea', W: '#c9c6ba' });
    return [leaf, paper, cable];
  }

  /* ========================================================= BUILD */
  function build() {
    if (T.back) return;
    T.back = bakeBack();
    T.mid = bakeMid();
    T.deep = bakeDeep();
    T.far = bakeFar();
    T.lid = bakeLid();
    T.ground = bakeGround();
    T.front = [bakeFrontLeaf(false), bakeFrontLeaf(true)];
    bakePillars();
    T.pots = bakePots();
    T.st = bakeStickers();
    T.gift = bakeGifts();
    T.sprout = bakeSprout();
    T.litter = bakeLitter();
  }

  /* ======================================================= DRAWING */

  /* what the laptop is showing, for the picture only: set by stepScreen,
     never read by anything that can hurt */
  var lap = { dead: 0, score: 0 };

  function drawRoom(ctx, scroll, run) {
    tileX(ctx, T.back.canvas, Math.round(scroll * PAR_BACK), CEIL);
    tileX(ctx, T.deep.canvas, Math.round(scroll * PAR_DEEP), CEIL);
    tileX(ctx, T.far.canvas, Math.round(scroll * PAR_FAR), CEIL);
    tileX(ctx, T.mid.canvas, Math.round(scroll * PAR_MID), CEIL);
    /* THE LAPTOP IS LIVE: SPICY while he is hot, his score for a moment
       when he dies; the title (baked into the sheet) the rest of the time */
    var hot = run && run.hot, dead = lap.dead > 0;
    if (hot || dead) drawLaptop(ctx, scroll, dead);
    /* the sun's bars, on the wall's own sheet, over all of the above */
    var sun = T.sun || (T.sun = sunSheet()), a = ctx.globalAlpha;
    ctx.globalAlpha = a * SUN_A;
    for (var i = 0; i < SUN_AT.length; i++) {
      var sx = Math.round(wrap(SUN_AT[i] - 120 - Math.round(scroll * PAR_BACK) + 240, W_BACK)) - 240;
      if (sx < VW) ctx.drawImage(sun.canvas, sx, CEIL);
    }
    ctx.globalAlpha = a;
  }
  function drawLaptop(ctx, scroll, dead) {
    var sx = Math.round(wrap(STOOL_X + LAP_SX - Math.round(scroll * PAR_MID) + SCR_W, W_MID)) - SCR_W;
    if (sx > VW) return;
    var sy = FLOOR - STOOL_H + LAP_SY;
    if (dead) {
      rect(ctx, sx, sy, SCR_W, SCR_H, '#12162a');
      micro(ctx, 'SCORE', sx + ((SCR_W - microW('SCORE')) >> 1), sy + 2, '#8a94b8');
      var s = String(Math.min(999, lap.score));
      micro(ctx, s, sx + ((SCR_W - microW(s, 3)) >> 1), sy + 9, '#ffe9a6', 3);
    } else ctx.drawImage(T.scrSpicy.canvas, sx, sy);
  }
  function drawBackdrop(ctx, scroll, obstacles, run) { drawRoom(ctx, scroll, run); }
  function drawCeiling(ctx, scroll) { tileX(ctx, T.lid.canvas, scroll, 0); }
  function drawFloor(ctx, scroll) { tileX(ctx, T.ground.canvas, scroll, FLOOR); }

  /* a looping leaf column from row y for h rows, its air included;
     `anchor` is the screen row that shows the tile's row 0 */
  function leafColumn(ctx, tile, x, y, h, anchor) {
    var done = 0;
    while (done < h) {
      var sy = wrap(y + done - anchor, COL_H), n = Math.min(COL_H - sy, h - done);
      ctx.drawImage(tile.canvas, 0, sy, tile.w, n, x - AIR, y + done, tile.w, n);
      done += n;
    }
  }
  function fatOf(ob) { return (Math.round((ob.fat || 0) / 2) * 2) | 0; }
  function capOf(kind, f, ob, off, down) {
    return T.caps[kind + '_' + f + '_' + (Math.abs(off | 0) & 1) + '_' + (ob.beat > 0.3 ? 1 : 0) + (down ? '_d' : '_u')];
  }

  function drawPillar(ctx, ob) {
    var f = fatOf(ob), x = Math.round(ob.x) - f, w = 34 + f;       /* it fills out toward him: its far side stays put */
    if (x > VW + 12 || x + w + 12 < 0) return;
    var top = ob.gapY, bot = ob.gapY + ob.gapH;                       /* LIVE, every frame */
    var tk = KINDS[ob.top ? 1 : 0], bk = KINDS[ob.bot || 0];
    /* hanging: the bough down from the canopy, then its drooping crown */
    var th = top - 9 - CEIL;
    if (th > 0) leafColumn(ctx, T.col[tk + '_d_' + f], x, CEIL, th, CEIL - (ob.offT || 0));
    ctx.drawImage(capOf(tk, f, ob, ob.gt, true).canvas, x - AIR, top - CAP_H);
    /* standing: the plant up from its pot, the pot, then its crown */
    var by = bot + 9, bh = FLOOR - by;
    if (bh > 0) {
      leafColumn(ctx, T.col[bk + '_u_' + f], x, by, bh, FLOOR + (ob.offB || 0));
      if (bh >= 6) {
        var ph = Math.min(POT_H, bh);
        ctx.drawImage(T.pots[ob.bot || 0].canvas, 0, 0, 34, ph, x + (f >> 1), FLOOR - ph, 34, ph);
      }
    }
    ctx.drawImage(capOf(bk, f, ob, ob.gb, false).canvas, x - AIR, bot);
  }

  /* ------------------------------------------------------- the drops
     Everything that draws or boxes a drop reads its flags LIVE: the
     engine makes one sour after makeDrop has returned. */
  function kindOf(ob) { return ob.gold ? 'star' : ob.spicy ? 'chilli' : ob.sour ? 'lime' : 'plain'; }
  function frameOf(ob) {
    var a = Math.abs(Math.sin(ob.spin || 0));
    return a < 0.22 ? 0 : a < 0.5 ? 1 : a < 0.8 ? 2 : 3;
  }
  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), kind = kindOf(ob), age = ob.age || 0;
    if (kind === 'plain') {
      var f = T.st[ob.kind || 0].frames[frameOf(ob)];
      blitBelowCeil(ctx, f.canvas, x - (f.w >> 1), y - ST_HALF);
      return;
    }
    /* its light is the house's, laid behind it by the engine for every
       gift in the room (giftGlow): a gift glows, a sticker never does */
    blitBelowCeil(ctx, T.gift[kind].canvas, x - 7, y - 7);
    /* the gloss: a glint that crosses the sticker now and then */
    var gl = wrap(age * 0.9 + (ob.kind || 0) * 0.3, 1.6);
    if (gl < 0.3 && y - 4 >= CEIL) { var gx = Math.round(gl / 0.3 * 8); dot(ctx, x - 4 + gx, y - 4, '#ffffff'); dot(ctx, x - 5 + gx, y - 3, '#ffffff'); }
  }
  /* WHERE IT WILL LAND: a dark spot on the boards that tightens as the
     sticker comes down, with a line of the sticker's own colour in it */
  function spotCol(ob, kind) {
    return kind === 'chilli' ? P.chilli : kind === 'lime' ? P.lime : kind === 'star' ? P.gold : ST_ICONS[ob.kind || 0].o;
  }
  function drawDropSpot(ctx, ob) {
    if (ob.broken > 0) return;
    var k = clamp((ob.y - CEIL) / LANE_H, 0, 1), kind = kindOf(ob), w = 18 - Math.round(8 * k);
    var x = Math.round(ob.x - w / 2);
    Tint.rect(ctx, x, FLOOR, w, 3, '#2a1c0c', 5 + Math.round(8 * k));
    Tint.rect(ctx, x + 2, FLOOR + 1, w - 4, 1, spotCol(ob, kind), 6 + Math.round(8 * k));
  }
  function drawDropSplat(ctx, ob) {
    var x = Math.round(ob.x), kind = kindOf(ob), a = ctx.globalAlpha;
    ctx.globalAlpha = a * clamp(ob.broken / 0.5, 0, 1);
    Tint.rect(ctx, x - 7, FLOOR, 15, 1, '#2a1c0c', 6);
    if (kind === 'plain') ctx.drawImage(T.st[ob.kind || 0].flat.canvas, x - 7, FLOOR - 3);
    else {
      rect(ctx, x - 7, FLOOR - 3, 15, 3, P.ink); rect(ctx, x - 6, FLOOR - 3, 13, 2, '#ffffff');
      rect(ctx, x - 3, FLOOR - 3, 7, 1, spotCol(ob, kind));
    }
    ctx.globalAlpha = a;
  }

  /* --------------------------------------------------- the spare life */
  function boonBob(ob) { return Math.sin((ob.age || 0) * 2 + (ob.phase || 0)) > 0.35 ? -1 : 0; }
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    if (!ob.held) Tint.rect(ctx, Math.round(ob.x) - 6, FLOOR, 12, 2, '#3a2c1a', 6);
    var x = Math.round(ob.x + ob.dx), y = Math.round(FLOOR - 7 + ob.dy) + boonBob(ob);
    /* THE GLOW SAYS SPARE LIFE: the jade every spare life wears */
    var pulse = 0.8 + 0.2 * Math.sin((ob.phase || 0) + (ob.age || 0) * 2.6);
    glow(ctx, x, y, Math.round(20 + pulse * 6), 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')',
         'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    ctx.drawImage(T.sprout.canvas, x - 5, y - 7);
    for (var i = 0; i < 3; i++) {
      var k = wrap((ob.phase || 0) * 0.22 + (ob.age || 0) * 0.3 + i * 0.34, 1);
      dot(ctx, x - 6 + i * 6, y - 10 - Math.round(k * 10), i === 1 ? '#ffffff' : P.lifePale);
    }
  }
  function drawLitter(ctx, ob) {
    var t = T.litter[ob.kind] || T.litter[0];
    ctx.drawImage(t.canvas, Math.round(ob.x) - (t.w >> 1), FLOOR + 3 + (ob.row || 0));
  }
  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'litter') drawLitter(ctx, ob);
    else if (ob.type === 'boon') drawBoon(ctx, ob);
    /* no spike is ever armed in here */
  }

  /* THE HINT, until the second plant is behind him: three lime chevrons
     with the dark edge, walking right from his own beak, at his own
     height. Keyed to the run's own clock, so they hold still on GET
     READY and under a pause. */
  function drawOverlay(ctx, obstacles, run) {
    if (!run || (run.score || 0) >= 2 || run.px === undefined) return;
    var t = run.time || 0, i, r, px = Math.round(run.px), py = Math.round(clamp(run.py, CEIL + 16, FLOOR - 16));
    for (i = 0; i < 3; i++) {
      var ph = wrap(t * 1.4 - i * 0.22, 1), cx = px + 30 + i * 22 + Math.round(ph * 8);
      if (ph > 0.8) continue;                                       /* each blinks out as it steps */
      for (r = -7; r <= 7; r++) rect(ctx, cx - Math.abs(r) - 1, py + r, 8, 1, P.outline);
      rect(ctx, cx - 7, py - 8, 6, 1, P.outline); rect(ctx, cx - 7, py + 8, 6, 1, P.outline);
      for (r = -7; r <= 7; r++) rect(ctx, cx - Math.abs(r), py + r, 6, 1, Math.abs(r) < 2 ? '#eafcc0' : LIME);
    }
  }

  /* THE LEAVES IN FRONT: two soft paddles hanging from above the lens,
     going by at 1.2, never further than 26 px into the lane. */
  var FRONT_LAP = 960, FRONT_AT = [[210, 0], [690, 1]];
  function drawFront(ctx, run, state) {
    var scroll = run ? run.scroll || 0 : 0, a = ctx.globalAlpha;
    ctx.globalAlpha = a * 0.45;
    for (var i = 0; i < FRONT_AT.length; i++) {
      var x = Math.round(wrap(FRONT_AT[i][0] - scroll * 1.2 + 100, FRONT_LAP)) - 100;
      if (x < VW) ctx.drawImage(T.front[FRONT_AT[i][1]].canvas, x, CEIL - 8);
    }
    ctx.globalAlpha = a;
  }

  /* THE CALM CORNER, for a menu: the room, two plants standing in it
     part-grown, the canopy, the boards, the sun. */
  var MENU_PLANTS = [[150, 96, 96, 0, 0], [392, 70, 118, 1, 2]];
  function drawMenuBackdrop(ctx, scroll) {
    drawRoom(ctx, scroll, null);
    for (var i = 0; i < MENU_PLANTS.length; i++) {
      var m = MENU_PLANTS[i], sx = Math.round(wrap(m[0] - scroll + 60, 640)) - 60;
      drawPillar(ctx, { x: sx, gapY: m[1], gapH: m[2], top: m[3], bot: m[4], fat: 0, beat: 0, gt: 0, gb: 0, offT: 0, offB: 0 });
    }
    drawCeiling(ctx, scroll);
    drawFloor(ctx, scroll);
  }

  /* ======================================================= THE COVER

     The Corner's painters for its card (js/cover.js lays it out and
     times it). The sage wall with the sticker sheet and the window in
     its gold slits going by behind, a white tub chair on the boards,
     the canopy over the top; the columns are the plants in their pots -
     AND THEY GROW: a column is wide open as it comes in at the right
     and its leaves have closed on the gap by the time it leaves at the
     left, like a mouth. How far is worked out off where the column is
     on the card and nothing else, and it never closes past the doodad's
     own line. The sticker turns as it falls; the sun lies over it all. */
  function coverGrow(x, w, S) {
    var room = Math.max(0, Math.floor((S.gapH - S.doodad.size) / 2) - 2);
    return Math.round(room * clamp((S.x + S.w - (x + w / 2)) / S.w, 0, 1));
  }
  var COVER = {
    back: function (ctx, S) {
      var x = S.x, w = S.w, top = S.top, k = S.k, i, y;
      rect(ctx, x, S.y, w, S.h, P.wall);
      var loop = Math.round(w * 1.7), bx = x - Math.round(wrap(S.s * PAR_BACK, loop));
      for (var rep = 0; rep < 2; rep++, bx += loop) {
        /* the sticker sheet */
        var pw = Math.round(121 * k), ph = Math.round(85 * k), px = bx + 3, py = top + Math.max(1, Math.round(4 * k));
        rect(ctx, px, py, pw, ph, P.paper);
        for (i = 0; i < pw - 2; i += 2) for (y = 0; y < ph - 2; y += 2) {
          var hh = hash(i * 37 + y * 911);
          if (hh & 1) dot(ctx, px + 1 + i, py + 1 + y, STICKER_HUES[hh % STICKER_HUES.length]);
        }
        /* the canvas */
        var cx = px + pw + Math.round(8 * k), cw = Math.round(64 * k), chh = Math.round(92 * k);
        rect(ctx, cx, py, cw, chh, '#3a8a4e'); rect(ctx, cx, py, cw >> 1, chh, '#2a6a3e');
        for (i = 1; i < cw; i += 2) dot(ctx, cx + i, py + chh - 1 - Math.round(i * 1.2), '#f4f7ee');
        /* the window: the slits of sun, the sill, the planks */
        var sx = cx + cw + Math.round(12 * k), sw = Math.round(loop * 0.36), sill = top + Math.round(SILL * k);
        rect(ctx, sx, top, sw, sill - top, P.slat);
        var pitch = Math.max(2, Math.round(4 * k) + 1);
        for (y = top; y < sill - 1; y += pitch) rect(ctx, sx + 2, y, sw - 4, 1, P.backlight);
        for (i = 0; i < 4; i++) rect(ctx, Math.min(sx + sw - 2, sx + Math.round(i * sw / 3)), top, 2, sill - top, P.stile);
        rect(ctx, sx - 1, sill, sw + 2, 1, P.shutterHi);
        rect(ctx, sx, sill + 1, sw, S.floor - sill - 1, P.pine);
        rect(ctx, sx, sill + 1 + ((S.floor - sill) >> 1), sw, 1, P.pineDark);
      }
      /* a fig behind and a tub chair, nearer, at their own parallaxes */
      var mloop = Math.round(w * 1.7), fx = x + Math.round(wrap(w * 0.42 - S.s * PAR_FAR, mloop + 30)) - 30;
      for (i = 0; i < 9; i++) {
        var lh = hash(i * 53), lx = fx + (lh % Math.max(4, Math.round(40 * k))), ly = top + Math.round((i / 9) * S.lane * 0.8);
        rect(ctx, lx, ly, Math.max(3, Math.round(16 * k)), Math.max(2, Math.round(9 * k)), i % 3 ? '#6f9a5c' : '#8fb573');
      }
      var chx = x + Math.round(wrap(w * 0.5 - S.s * PAR_MID, mloop + 60)) - 60;
      var chw = Math.round(92 * k), chH = Math.round(80 * k), chy = S.floor - chH - Math.max(1, Math.round(6 * k));
      rect(ctx, chx + 2, chy, chw - 4, chH, P.boucle); rect(ctx, chx, chy + 3, chw, chH - 5, P.boucle);
      rect(ctx, chx + Math.round(chw * 0.2), chy + Math.round(chH * 0.15), Math.round(chw * 0.6), Math.round(chH * 0.4), P.boucleShade);
      rect(ctx, chx + Math.round(chw * 0.17), chy + Math.round(chH * 0.55), Math.round(chw * 0.66), Math.round(chH * 0.3), P.boucleHi);
      /* the stool and the laptop, running this game */
      var lx = chx + chw + Math.max(2, Math.round(10 * k)), lw = Math.max(6, Math.round(46 * k)), lh = Math.max(4, Math.round(30 * k)), ly = S.floor - Math.round(92 * k);
      rect(ctx, lx, ly, lw, lh, P.bezel); rect(ctx, lx + 1, ly + 1, lw - 2, lh - 2, '#12162a');
      rect(ctx, lx + 2, ly + 2, lw - 4, 1, '#f2cf6a'); if (lh > 6) rect(ctx, lx + 2, ly + lh - 3, Math.max(2, lw >> 2), 1, '#f2cf6a');
      rect(ctx, lx - 1, ly + lh, lw + 2, Math.max(1, Math.round(6 * k)), P.stool);
      rect(ctx, lx + (lw >> 1) - 1, ly + lh, 2, S.floor - ly - lh, P.stool);
      rect(ctx, chx + 3, chy + chH, 2, S.floor - chy - chH, P.foot); rect(ctx, chx + chw - 5, chy + chH, 2, S.floor - chy - chH, P.foot);
    },

    pillar: function (ctx, x, y, w, h, end, p, S) {
      var g = coverGrow(x, w, S), ov = Math.max(1, Math.round(4 * S.k)), ch = Math.max(2, Math.round(7 * S.k)), ry;
      var kind = end === 'top' ? (hash(p.i * 7 + 1) & 1) : hash(p.i * 13 + 5) % 3;
      var body = kind === 2 ? '#3f9a34' : kind === 1 ? '#1f6a34' : '#2c7a2a';
      var lit = kind === 2 ? '#62b842' : kind === 1 ? '#55ae4a' : '#6cc246';
      var y0 = end === 'top' ? y : y - g, hh = h + g;
      if (hh <= 0) return;
      rect(ctx, x, y0, w, hh, P.outline);
      rect(ctx, x + 1, y0, w - 2, hh, body);
      /* leaves: short light dashes, staggered row by row */
      for (ry = y0 + 1; ry < y0 + hh; ry += 2) {
        var o = hash(p.i * 101 + (ry - (end === 'top' ? S.top : S.floor)) * 7) % Math.max(2, w - 3);
        rect(ctx, x + 1 + o, ry, Math.max(1, w >> 2), 1, (ry & 2) ? lit : '#123016');
      }
      if (end === 'bottom') {
        /* its pot, and the crown */
        var ph = Math.min(hh - 1, Math.max(2, Math.round(POT_H * S.k)));
        if (ph > 1) { rect(ctx, x, y + h - ph, w, ph, P.pot); rect(ctx, x + 1, y + h - ph, 1, ph, P.potHi); }
        rect(ctx, x - ov, y0, w + 2 * ov, ch, P.outline);
        rect(ctx, x - ov + 1, y0, w + 2 * ov - 2, ch - 1, g > 0 ? '#eafcc0' : LIME);
        for (ry = x - ov + 1; ry < x + w + ov - 1; ry += 3) dot(ctx, ry, y0 + ch - 2, body);
      } else {
        rect(ctx, x - ov, y0 + hh - ch, w + 2 * ov, ch, P.outline);
        rect(ctx, x - ov + 1, y0 + hh - ch + 1, w + 2 * ov - 2, ch - 1, g > 0 ? '#eafcc0' : LIME);
        for (ry = x - ov + 1; ry < x + w + ov - 1; ry += 3) dot(ctx, ry, y0 + hh - ch + 1, body);
      }
    },

    ceiling: function (ctx, S) {
      var x = S.x, w = S.w, lidH = S.top - S.y, i;
      rect(ctx, x, S.y, w, lidH, P.figDeep);
      for (i = -8; i < w + 8; i += 5) {
        var lx = x + i - Math.round(wrap(S.s, 5)), hh = hash(Math.floor((i + S.s) / 5) * 19);
        rect(ctx, lx, S.y + (hh % Math.max(1, lidH - 3)), 4, 3, hh & 2 ? P.fig : hh & 4 ? P.figLit : P.figDark);
      }
      /* the lid's own finish: the lime cap, the near-black kill row */
      if (lidH > 3) rect(ctx, x, S.top - 2, w, 1, LIME);
      rect(ctx, x, S.top - 1, w, 1, P.outline);
    },

    floor: function (ctx, S) {
      var x = S.x, w = S.w, f = S.floor, b = S.y + S.h;
      rect(ctx, x, f, w, b - f, P.oak);
      rect(ctx, x, f, w, 1, '#5e4a30');
      if (b - f > 6) rect(ctx, x, f + ((b - f) >> 1), w, 1, P.oakSeam);
      if (b - f > 4) rect(ctx, x, b - Math.max(1, Math.round(8 * S.k)), w, Math.max(1, Math.round(8 * S.k)), P.rug);
    },

    /* a sticker, turning: face-on, then a sliver */
    drop: function (ctx, d, S) {
      var s = Math.max(4, Math.round(15 * S.k)), thin = (Math.floor(S.t * 4) & 1) === 1, w = thin ? Math.max(1, s >> 2) : s;
      var sx = d.x + Math.round(Math.sin(S.t * 5.7) * s * 0.8);
      rect(ctx, sx - (w >> 1) - 1, d.y - (s >> 1) - 1, w + 2, s + 2, P.ink);
      rect(ctx, sx - (w >> 1), d.y - (s >> 1), w, s, P.paper);
      if (!thin && s > 3) rect(ctx, sx - (w >> 1) + 1, d.y - (s >> 1) + 1, w - 2, s - 2, '#2f7fe0');
      Tint.rect(ctx, d.x - s, S.floor, s * 2, 1, '#2a1c0c', 4 + Math.round(8 * d.f));
    }


  };

  /* ==================================================== GENERATION */

  /* which rung of the ladder the run is on (and the harness may hold it
     on one with force()) */
  var forced = -1;
  function stageOf(score) {
    var s = 0;
    for (var i = 1; i < STAGE_AT.length; i++) if (score >= STAGE_AT[i]) s = i;
    return Math.max(s, forced);
  }
  /* the extra a plant may give or take: never a gap under 80, never a
     plant under its stub, the same both sides so the centre stays put */
  function clampE(y0, h0, e) {
    var room = Math.min(y0 - CEIL - STUB, FLOOR - (y0 + h0) - STUB);
    return clamp(e, Math.min(0, GAP_FLOOR - h0), Math.max(0, 2 * room));
  }
  function stripeIndex(cx, scroll) {
    return Math.floor((cx + scroll * STRIPE_PAR - (LANE_H / 2) * STRIPE_LEAN) / STRIPE_GAP);
  }

  /* A PLANT, born already as open as its place on the screen makes it.
     y0 and h0 are the gap the engine asked for (kept a little further
     from the lid and the boards than it asks, for room to open); ge is
     the extra it is wearing now, gq the extra it is growing toward in
     the overgrowth, gt and gb what has been put on the top and the
     bottom in whole pixels - and gapY/gapH are those applied. Every one
     a number from birth: Buster's tape has them all. */
  function makePillar(x, gapY, gapH, run) {
    var h0 = Math.round(gapH), y0 = Math.round(clamp(gapY, CEIL + MARGIN, FLOOR - MARGIN - h0));
    var stage = stageOf(run ? run.score || 0 : 0);
    var e = Math.round(clampE(y0, h0, K_STAGE[stage] * (x + 17 - X0_STAGE[stage])));
    var eT = Math.round(e / 2), eB = e - eT;
    return { type: 'pillar', x: x, w: 34, gapY: y0 - eT, gapH: h0 + e, scored: false,
             y0: y0, h0: h0, ge: e, gq: e, gt: eT, gb: eB,
             su: stripeIndex(x + 17, run ? run.scroll || 0 : 0),
             fat: 0, beat: 0, cp: false, cs: false,
             top: randInt(0, 1), bot: randInt(0, 2), offT: randInt(0, COL_H - 1), offB: randInt(0, COL_H - 1) };
  }

  /* NO SPIKES IN HERE (the tune's gate is shut); the contract's maker
     answers anyway, with nothing that draws or kills. */
  function makeSpikes(x, side, count, maxLen, run) {
    return { type: 'spike', x: Math.round(x), side: 'floor', w: 1, spikes: [] };
  }

  /* ONE MAKER FOR EVERY STICKER. The heat comes in as an argument; the
     gold star is this bay's own roll (never on a hot one, never when
     Crow asks for 'plain', always when he asks for 'gold'); the lime is
     the engine's, set after this returns - so nothing here decides what
     a sticker looks like: the draws read the flags. */
  var GOLD_P = 0.035;
  function makeDrop(x, spicy, fall, run, want) {
    var gold = want === 'gold' || (!spicy && want !== 'plain' && chance(GOLD_P));
    var ob = { type: 'drop', x: x, y: CEIL + 3, vy: fall, w: 16, spicy: !!spicy, gold: gold, broken: 0,
               kind: randInt(0, ST_ICONS.length - 1), spin: rand(0, TAU),
               spinRate: (TAU / 1.1) * (chance(0.5) ? -1 : 1),
               peeled: false, landCry: 'pat', splat: SPLAT_TIME,
               burst: spicy ? [P.chilliHi, P.chilli] : gold ? [P.goldHi, P.gold] : ['#ffffff', P.paper] };
    if (gold) ob.name = GOLD_NAME;
    return ob;
  }
  function makeLitter(x, run) {
    return { type: 'litter', x: x, w: 20, kind: randInt(0, 2), row: randInt(0, 8) };
  }
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 7, w: 12, dx: 0, dy: 0, taken: false, phase: rand(0, TAU),
             name: BOON_NAME, burst: [P.lifePale, P.life, '#ffffff', P.lifeDeep] };
  }

  /* ======================================================= PHYSICS

     stepDrop owns every sticker. CLONE-SAFE for Pepper: no dice, it
     writes only the drop it is handed (and one cry in the ledger), it
     moves by steps and never to a place worked out from the clock.
       A PLAIN STICKER is paper: its phase turns once every 1.1 s; it
         slips 26 px either side of its line with it (so x is 26 sin),
         stalls face-on at each end of the swing and drops fastest
         edge-on through the middle.
       A GIFT sways seven pixels and comes down steadily. */
  var SLIP = 26, V_FLAT = 62, V_EDGE = 128, GIFT_V = 96;
  function stepDrop(ob, dt, obstacles, run) {
    if (!ob.peeled) {
      ob.peeled = true;
      if (run && run.ledger && !run.ledger.cry) run.ledger.cry = 'corner.peel';
    }
    if (kindOf(ob) === 'plain') {
      ob.spin += ob.spinRate * dt;
      var c = Math.cos(ob.spin);
      ob.x += SLIP * ob.spinRate * c * dt;
      ob.vy = approach(ob.vy, V_FLAT + (V_EDGE - V_FLAT) * Math.abs(c), 420 * dt);
      ob.y += ob.vy * dt;
      return ob.y >= FLOOR - ST_HALF;
    }
    ob.spin += 2.6 * dt;
    ob.x += Math.cos(ob.spin) * 18 * dt;
    ob.vy = approach(ob.vy, GIFT_V, 200 * dt);
    ob.y += ob.vy * dt;
    return ob.y >= FLOOR - ST_HALF;
  }

  /* =================================================== GROWTH, RUN */

  /* the running count, for the headless checks: reset on a fresh ledger */
  var count = {};
  function resetTally() {
    count = { plants: 0, passes: 0, gapAtPass: 0, overBase: 0, minGapAtPass: 999, grown: 0, grownNear: 0, nearT: 0, beats: 0,
              ticks: 0, rustles: 0, t: [0, 0, 0, 0], underFloor: 0 };
  }
  resetTally();
  function tally() {
    var o = {};
    for (var k in count) o[k] = count[k];
    o.meanGapAtPass = count.passes ? +(count.gapAtPass / count.passes).toFixed(1) : 0;
    o.meanOverBase = count.passes ? +(count.overBase / count.passes).toFixed(1) : 0;
    o.nearPxPerSec = count.nearT ? +(count.grownNear / count.nearT).toFixed(2) : 0;
    return o;
  }
  function force(stage) { forced = stage === undefined ? -1 : stage; }

  /* THE ROOM'S OWN STEP: every plant's growth, once a frame. It splices
     nothing; it writes the pillars' own numbers and the ledger. */
  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, i, ob;
    if (!L) return;
    if (!L.cInit) {
      L.cInit = true; L.cThick = false; L.cOver = false; L.cTick = 0; L.cTickT = 0; L.cGrowT = 2.6;
      resetTally();
    }
    /* the first flap's banner is the canopy's (the engine says WARN.ceil
       for any lid that kills); the bay's own first word follows it */
    if (L.cGrowT > 0) { L.cGrowT -= dt; if (L.cGrowT <= 0) L.warn = 'grow'; }
    var stage = stageOf(run.score || 0), k = K_STAGE[stage], px = run.px, scroll = run.scroll || 0;
    count.t[stage] += dt;
    if (stage >= 2 && !L.cThick) { L.cThick = true; L.warn = 'thick'; }
    if (stage >= 3 && !L.cOver) { L.cOver = true; L.warn = 'over'; }
    L.cTickT -= dt;
    var beat = false;

    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'pillar' || ob.y0 === undefined) continue;
      var cx = ob.x + 17, tgt = clampE(ob.y0, ob.h0, k * (cx - X0_STAGE[stage]));
      var near = Math.abs(cx - px) < NEAR, onScreen = ob.x < VW && ob.x + 34 > 0;
      if (stage >= 3) {
        /* OVERGROWTH: it takes a new size only as a sun stripe crosses it */
        var su = stripeIndex(cx, scroll);
        if (su !== ob.su) {
          ob.su = su;
          if (Math.round(tgt) !== Math.round(ob.gq)) {
            ob.gq = tgt;
            if (onScreen) { beat = true; count.beats++; ob.beat = 1; }
          }
        }
        tgt = ob.gq;
      } else { ob.gq = tgt; ob.su = stripeIndex(cx, scroll); }

      /* ...and never faster than ten pixels a second while he is by it */
      var rate = near ? NEAR_RATE : stage >= 3 ? 600 : FAR_RATE;
      ob.ge = approach(ob.ge, tgt, rate * dt);
      var e = Math.round(ob.ge), eT = Math.round(e / 2), eB = e - eT;
      var dT = eT - ob.gt, dB = eB - ob.gb;
      if (dT || dB) {
        /* a CHANGE, not a value: whatever Alpha's aura has added stays */
        ob.gapY -= dT; ob.gapH += dT + dB;
        if (ob.auraK !== undefined) { ob.gy0 -= dT; ob.gb0 += dB; }
        ob.gt = eT; ob.gb = eB;
        var n = Math.abs(dT) + Math.abs(dB);
        if (onScreen) {
          ob.beat = 1;
          count.grown += n;
          if (near) count.grownNear += n;
          L.cTick += n * (1 + 2 * clamp(1 - Math.abs(cx - px) / 160, 0, 1));
        }
      }
      if (ob.gapH < GAP_FLOOR) count.underFloor++;
      if (near && onScreen) count.nearT += dt;

      /* FILLING OUT: wider the further left, eased so the rung arriving
         does not jump a plant on the screen */
      var fat = stage >= 2 ? FAT_MAX * clamp((FAT_FROM - cx) / FAT_RUN, 0, 1) : 0;
      ob.fat = approach(ob.fat, fat, FAT_RATE * dt);
      if (ob.beat > 0) ob.beat = Math.max(0, ob.beat - 4 * dt);

      if (!ob.cp && cx < px) {
        ob.cp = true; count.passes++; count.gapAtPass += ob.gapH; count.overBase += ob.gapH - ob.h0;
        count.minGapAtPass = Math.min(count.minGapAtPass, ob.gapH);
      }
    }
    for (i = 0; i < obstacles.length; i++) if (obstacles[i].type === 'pillar' && !obstacles[i].cs) { obstacles[i].cs = true; count.plants++; }

    /* the sounds: one slot a frame, the beat before the tick */
    if (beat && !L.cry) { L.cry = 'corner.beat'; L.cTick = 0; L.cTickT = 0.12; }
    else if (L.cTick >= 3 && L.cTickT <= 0 && !L.cry) { L.cry = 'corner.grow'; L.cTick = 0; L.cTickT = 0.07; count.ticks++; }
  }

  /* around the run: what the laptop shows when he goes down */
  function stepScreen(dt, state, run) {
    if (state === 'dying' || state === 'dead') {
      if (!lap.was) { lap.was = true; lap.dead = 1.6; lap.score = Math.round(run && run.score || 0); }
      else if (lap.dead > 0) lap.dead -= dt;
    } else { lap.was = false; lap.dead = 0; }
  }

  /* ===================================================== THE BOXES
     The Coop's four, as wide as the plant has filled out - and it fills
     out on its LEFT, toward him, so its far side is where ob.x + ob.w
     says it is and the point is paid as he clears it. The gap's two
     rows are exact; down the sides a leaf tip may stand a few pixels
     proud of its box (the light, thin ones) and never the other way by
     more than two. */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var f = fatOf(ob), x = ob.x - f, w = 34 + f;
      var topH = ob.gapY - 9 - CEIL, botY = ob.gapY + ob.gapH;
      if (topH > 0) out.push([x, CEIL, w, topH]);
      out.push([x - 4, ob.gapY - 9, w + 8, 9]);
      out.push([x - 4, botY, w + 8, 9]);
      if (FLOOR - (botY + 9) > 0) out.push([x, botY + 9, w, FLOOR - (botY + 9)]);
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      var dx = Math.round(ob.x), dy = Math.round(ob.y);
      if (kindOf(ob) === 'plain') {
        var sw = ST_W[frameOf(ob)];
        out.push([dx - (sw >> 1), dy - ST_HALF, sw, ST_H]);
      } else out.push([dx - 7, dy - 7, 15, 15]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 5, FLOOR - 14 + ob.dy + boonBob(ob), 10, 14]);
    }
    return out;
  }

  /* ========================================================== TUNE
     MASTER's row for 6-2 (0.95 of the Kitchen's mean), every number the
     engine reads. */
  var TUNE = {
    speedStart: 114, speedMax: 176, speedRamp: 0.85,     /* Kitchen pace: 6-2 is "Kitchen-level"            */
    gapStart: 104, gapMin: 82, gapRamp: 0.31,            /* the gap AT HOME (x 116); growth adds and takes  */
    spacingStart: 228, spacingMin: 186, spacingRamp: 0.44,
    gapDrift: 52,                                        /* the usual wander; the centre never moves after  */
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,  /* no spikes: the plants are the hazard            */
    dropScore: 5,                                        /* stickers from the fifth plant                   */
    dropEvery: 1.8, dropEveryMin: 0.9, dropEveryRamp: 0.03, 
    dropAheadMin: 70, dropAheadMax: 210,                 /* let go at x 270..410: over the forward flyer too */
    dropFallMin: 4, dropFallMax: 30,
    spicyChance: 0.06, sourChance: 0.05,                 /* the chilli and the lime; the star is makeDrop's  */
    boonChance: 0.03, boonGap: 10                        /* the spare sprout                                */
  };

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, tiles: T, TUNE: TUNE,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: true, END_MIN: END_MIN,
    DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME, GOLD_GIFT: true,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat,
    drawOverlay: drawOverlay, drawFront: drawFront,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop,
    makeLitter: makeLitter, makeBoon: makeBoon,
    stepDrop: stepDrop, stepWorld: stepWorld, stepScreen: stepScreen,
    rectsFor: rectsFor,
    /* for the headless checks, read-only */
    tally: tally, force: force,
    K_STAGE: K_STAGE, STAGE_AT: STAGE_AT, X0_STAGE: X0_STAGE, NEAR: NEAR, NEAR_RATE: NEAR_RATE, LAP: LAP
  };
})();

/* THE CORNER'S OWN SOUNDS. Played only through the ledger's cry. */
Audio3.define('corner.grow', function () {
  /* a leaf coming out: a dry tick with a little green creak under it */
  Audio3.noise({ freq: 3400, dur: 0.022, vol: 0.05, q: 2.2 });
  Audio3.tone({ from: 1500, to: 1050, dur: 0.03, type: 'triangle', vol: 0.035 });
});
Audio3.define('corner.beat', function () {
  /* the overgrowth's step: a whole plant shrugging out a size */
  Audio3.noise({ freq: 2400, dur: 0.16, vol: 0.13, q: 0.7, attack: 0.02 });
  Audio3.noise({ freq: 1300, dur: 0.12, vol: 0.07, q: 0.9, delay: 0.04 });
  Audio3.tone({ from: 190, to: 150, dur: 0.11, type: 'triangle', vol: 0.07 });
});
Audio3.define('corner.peel', function () {
  /* a sticker letting go of its sheet */
  Audio3.noise({ freq: 1900, dur: 0.07, vol: 0.10, q: 1.6, attack: 0.03 });
  Audio3.tone({ from: 520, to: 940, dur: 0.07, type: 'sine', vol: 0.05, delay: 0.03 });
});
