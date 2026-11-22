/* ------------------------------------------------------------------
   Land of Doodads - HALL + BATH / THE HALL CLOSET (5-4)

   DO NOT OPEN THIS DOOR. OH. YOU OPENED IT.

   The hall closet behind its two bifold doors, seen square-on from the
   doorway: the top shelf, and under it five deep white shelves on wooden
   cleats, packed with the real things in their real places - the
   flashlights, the MEDICAL KIT and the sunscreen; the clear bins of
   lotions, cotton swabs and first aid; the sponges, the box of trash
   bags, the dish wand and the rags; the towels, the tall green game and
   the row of board games; the jugs - and on the floor the boxes of bags,
   with the mop standing at one end and the vacuum at the other. The
   underside of the top shelf is the lid, and it kills; the oak is the
   floor.

   THE BIG IDEA: THE AVALANCHE STAYS WHERE IT LANDS. Whatever falls out
   of this closet piles up, and the pile is the floor: the lane gets
   shorter all run long, a shelf-load at a time. Then the all-too-familiar
   mop from the Dining Room rolls in - and this time it is the best thing
   that has happened all day.

   THE RULES
     * THE HEAP is a chain of wide mounds, each with its own height, and
       it is GROUND: the engine is told its line (groundAt), so it kills
       whoever lands on it as the floor does, Maximus trots along it and
       Teef dives into it. It is one baked jumble; a mound shows the top
       `hgt` rows of it, sloping to a lower neighbour.
     * THE COURSE IS SQUEEZED, NOT FLATTENED: a new plank's gap is the
       engine's own, mapped into what is left of the lane above the heap,
       its bottom edge at least 14 px clear; and a mound within reach of
       an OLDER plank stays 14 px under that plank's gap. The heap never
       buries a gap, on screen or off - it takes the room under them.
     * THE AVALANCHE is telegraphed for 1.2 s: a creak, dust, and things
       peeking under the lid right across the screen with ONE clear slot.
       Then they all fall. They are plain `drop`s (the heat cooks them,
       Saddam flicks one), held on the SCREEN, not the world: the slot
       stays where it was shown. Peeking, they have no box.
     * The heap rises only to the RIGHT of x 220 and in what is born after:
       nothing ever rises under the doodad.
     * THE MOP is never lethal. It is drawn in drawOverlay from the ledger,
       and all it does to the doodad is ledger.wall at its face - politely:
       the wall never comes within 60 px of a plank ahead of him.

   No art in here plays a sound itself: every noise goes out through
   run.ledger.cry or a born obstacle's `cry`.
------------------------------------------------------------------ */
'use strict';

var HallCloset = (function () {

  var H = HallBath.P;                          /* the room's shared pigments */
  var CEIL = HallBath.CEIL, FLOOR = HallBath.FLOOR;
  var wrap = HallBath.wrap, hash = HallBath.hash;
  var LANE_H = FLOOR - CEIL;                   /* 218 */

  /* P: the closet's own pigments (the engine never reads P). The things
     on the shelves carry their colours where they are painted; what is
     here is what more than one painter needs. */
  var P = {
    wall: '#b8ab8c', wallDark: '#8f8468', wallDeep: '#6a6048',
    shelf: '#ece8dc', shelfLit: '#fbf8ee', shelfShade: '#c4bfb0', shelfUnder: '#9a9482',
    cleat: '#b98a55', cleatDark: '#7d5a33',
    outline: '#2a2118', bgLine: '#4d4232', void: '#1a140e',
    white: '#f4f2ea', whiteShade: '#d2cec2', gloss: '#ffffff',
    binEdge: '#93a7ae', binLit: '#e6f0f2', bin: '#cfdadd',
    black: '#222228', blackLit: '#44444c',
    kit: '#2b4a8a', kitDark: '#1f3566', kitLit: '#4a6cb4',
    purple: '#5a3a86', purpleDark: '#43296a', purpleLit: '#7d5aae',
    red: '#c8362e', redDark: '#8f241f', blue: '#2f6fb8', blueDark: '#1f4c86', blueLit: '#5a94dc',
    yellow: '#e8c33a', yellowDark: '#b08a1e', green: '#3f8a4a', greenDark: '#2a6034',
    lime: '#a9cf62', limeLit: '#c4e184', limeDark: '#2f5a1e',
    wood: '#d9b47a', woodDark: '#a8824c',
    towel: '#b3a48c', towelDark: '#93856e', towelStripe: '#ebe5d6',
    sponge: '#f0d95a', spongeDark: '#c9b03a', scrub: '#3f8fd0', scrubDark: '#2a69a0',
    sour: '#8ed13a', sourDark: '#4f9a2a', sourLit: '#c9f07a',
    sun: '#f08a24', sunDark: '#c05f14', sunLit: '#ffc46a',
    gold: '#f2c744', goldLit: '#fff0a8', goldDark: '#b98a1e',
    amber: '#e08a2e', amberDark: '#a85f18',
    pawn: ['#d5392c', '#3a6fd0', '#f0c93a', '#3fa55a'],
    lifeJade: '#5fae9a', lifePale: '#93d8bd',
    dust: '#e9dfc4'
  };

  /* FX: the fifteen colours the engine paints its own effects in. Dust in
     a closet; chips of the doorway's oak; the sunscreen's orange heat. */
  var FX = {
    motes: '#d9cfb4', motesHi: '#f4ecd6',
    puff: '#e9dfc4', puffHi: '#fbf6e6',
    ground: H.oakGrain, groundHi: H.oak,
    splat: '#e4dfd0', splatHi: '#ffffff',
    hot: '#f08a24', hotMid: '#ffb347', hotHi: '#ffe08a',
    heat: '#f08a24', heatEdge: '#b84d12',
    glowCore: '255,224,138', glowEdge: '240,138,36'
  };

  /* WARN: the bay's sentences. `drop` is the engine's (pace 5); the rest
     are spoken through ledger.warn the first time each thing happens. */
  var WARN = {
    drop:   ['▼ THINGS FALL OUT ▼', 'IT WAS PACKED VERY BADLY'],
    aval:   ['▲ AVALANCHE ▲', 'STAND WHERE NOTHING IS'],
    higher: ['THE FLOOR IS HIGHER NOW', 'IT STAYS WHERE IT LANDS'],
    twice:  ['▲ AVALANCHE ▲', 'AND THEN ANOTHER ONE'],
    mop:    ['THE MOP', 'OH. YOU AGAIN'],
    gone:   ['ALL GONE', 'DO NOT GET USED TO IT']
  };

  var PREVIEW = {
    back: P.wall, backAlt: P.wallDark, seam: P.bgLine,
    beam: P.red, beamDark: P.redDark, beamLight: P.white,
    ground: H.oak, groundDark: H.oakDark, groundHi: P.shelfLit,
    spike: P.sponge, spikeHi: P.scrub, air: '#f4ecd6', gloom: P.void
  };

  var END_MIN = HallBath.END_MIN;
  var BOON_NAME = 'MEDICAL KIT';
  var GOLD_NAME = 'PAWN';
  var DROP_GRAV = 190;                         /* the house's slow fall for a single shed thing */
  var SPLAT_TIME = 1.6;

  /* ------------------------------------------------ THE BAY'S NUMBERS */

  /* the room: laps and parallaxes. Every lap is wider than the screen
     shows of it, so nothing in the closet is ever in view twice. */
  var LAP = 560, SHELF_W = 448, PAR = 0.70;     /* 448 of shelves, then the closet's side wall end-on: nothing is ever on screen twice */
  var LID_LAP = 640;
  var MOP_U = 5, VAC_U = 410;                  /* where the mop and the vacuum stand: the two ends of the shelves */
  var BACK_STEP = '#6f6349';                   /* the washed wall's own tone: the bake's last step back */
  var SHELF = [34, 62, 96, 140, 184];          /* shelf tops A..E, lane rows; the floor is the sixth line */

  /* the heap */
  var MW = 96;                                 /* a mound's width */
  var JW = 384, JH = 76;                       /* the jumble: four mounds round */
  var STEP = 14;                               /* one shelf-load */
  var RISE = 14, SINK = 23;                    /* px/s up after a crash, down into the mop */
  var CLEAR = 14;                              /* the heap's top under any gap's bottom edge */
  var LID_STUB = 24;                           /* the shortest hanging stack once the heap is deep */
  var NEAR = 130;                              /* how far a plank's gap rules the heap either side of it */
  var GROW_X = 220;                            /* nothing rises left of this */
  var STRIP = 4;                               /* box strips cut from the silhouette */

  /* the avalanche */
  var AV_AT = 9, AV_FAST = 15, AV_DOUBLE = 22;
  var AV_EVERY = [12, 10, 11];                 /* seconds between, by phase */
  var H_MAX = [42, 56, 70];
  var AV_TELE = 1.2, AV_STAG = 0.25, AV_SECOND = 1.2;
  var AV_G = 640, AV_V0 = 60;
  var AV_X0 = 36, AV_X1 = 296;                 /* the span: all of the doodad's reach */
  var SLOT = [62, 58, 58], REACH = [50, 66, 74];
  var AV_PITCH = 29;                           /* between pieces: nobody fits through */
  var AV_MIN_LAND = 3;                         /* fewer than this landed adds nothing */

  /* the mop */
  var MOP_PARK = 112, MOP_FROM = -70;
  var MOP_TELE = 1.5, MOP_ROLL = 1.5, MOP_OUT = 1.2, MOP_STAY = 0.7;
  var MOP_AFTER_MAX = 4.5, MOP_AT_MOST = 34;   /* s at the max, s since the heap began */
  var FIRST_MAX = 42, FIRST_EVERY = 7, FIRST_WAIT = 3;   /* the first heap of a run: two loads, quickly, then the mop */
  var MOP_POLITE = 60;

  var T = {};                                  /* baked tiles and sprites */

  /* the checks' running count: how often each thing really happens */
  var tallyN = {};
  function resetTally() {
    tallyN = { avalanches: 0, waves: 0, pieces: 0, landed: 0, crashes: 0, rises: 0, barren: 0,
               mops: 0, mopped: 0, held: 0, secAt: [0, 0, 0, 0, 0], maxH: 0, clamped: 0, dipped: 0 };
  }
  resetTally();
  var forced = '';                             /* the review sheets' hook */
  var hintX = 116;                             /* where a pilot should stand, for the checks */
  var dbg = { H: 0, wave: -1, mop: 0 };        /* the checks' window on the run's state */

  /* ---------------------------------------------------- bake helpers */

  function R(c, x, y, w, h, col) { if (w > 0 && h > 0) { c.fillStyle = col; c.fillRect(x, y, w, h); } }
  function D(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function A(c, x, y, w, h, col, a) { c.globalAlpha = a; R(c, x, y, w, h, col); c.globalAlpha = 1; }
  function rows(c, list, x, y, col) { c.fillStyle = col; for (var i = 0; i < list.length; i++) c.fillRect(x + list[i][0], y + i, list[i][1], 1); }

  /* a sheet with a 1 px line laid round everything opaque on it, the
     line UNDER the picture (the house's ringOf, in any colour) */
  function ringed(t, col) {
    var o = makeCanvas(t.w, t.h), c = o.ctx;
    c.drawImage(t.canvas, -1, 0); c.drawImage(t.canvas, 1, 0);
    c.drawImage(t.canvas, 0, -1); c.drawImage(t.canvas, 0, 1);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = col; c.fillRect(0, 0, t.w, t.h);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(t.canvas, 0, 0);
    return o;
  }
  /* a foreground sprite: painted w x h, baked (w+2) x (h+2) with its outline */
  function sprite(w, h, paint) {
    var t = makeCanvas(w + 2, h + 2);
    t.ctx.translate(1, 1); paint(t.ctx); t.ctx.setTransform(1, 0, 0, 1, 0, 0);
    return paint.bare ? t : ringed(t, P.outline);
  }
  /* a quarter turn clockwise: exact, pixel for pixel */
  function turned(src) {
    var t = makeCanvas(src.h, src.w), c = t.ctx;
    c.translate(src.h, 0); c.rotate(Math.PI / 2); c.drawImage(src.canvas, 0, 0);
    c.setTransform(1, 0, 0, 1, 0, 0);
    return t;
  }
  function turns(src) { var a = turned(src), b = turned(a); return [src, a, b, turned(b)]; }

  /* THE SMALL PRINT: a 3 x 5 alphabet for a spine or a pouch. No maker's
     name is written anywhere in here: the pouch says what it is, and the
     few packages big enough to carry a word carry the game's own nonsense
     (DOODOX, DOODADOSO, FLAPPY!...), each one once. Most packaging in a
     closet, seen from the doorway, is blocks of colour - and so it is here. */
  var F3 = { A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
             F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010',
             K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010',
             P: '110101110100100', Q: '010101101110011', R: '110101110101101', S: '011100010001110', T: '111010010010010',
             U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010',
             Z: '111001010100111', '!': '010010010000010' };
  function text3(c, str, x, y, col, down) {
    c.fillStyle = col;
    for (var i = 0; i < str.length; i++) {
      var g = F3[str.charAt(i)];
      if (!g) continue;
      for (var r = 0; r < 5; r++) for (var k = 0; k < 3; k++) {
        if (g.charAt(r * 3 + k) !== '1') continue;
        if (down) c.fillRect(x + 4 - r, y + i * 4 + k, 1, 1);     /* a spine: read from the top down */
        else c.fillRect(x + i * 4 + k, y + r, 1, 1);
      }
    }
  }
  /* the favicon's doodad, as small as it goes: where a logo was */
  function mark(c, x, y) { R(c, x, y + 1, 4, 3, '#c9873c'); R(c, x + 1, y, 2, 1, '#c9873c'); D(c, x + 3, y + 1, P.outline); D(c, x + 4, y + 2, '#e8b04a'); }

  /* ---- painters of standing things: x = left, f = the row under its foot */

  function bx(c, x, f, w, h, body, shade, hi) {
    R(c, x, f - h, w, h, body); R(c, x + w - 2, f - h, 2, h, shade);
    if (hi) R(c, x, f - h, w, 1, hi);
  }
  /* an upright bottle: cap, a shoulder row, body, a shade side, a gloss */
  function bottle(c, x, f, w, h, body, shade, cap, capH, capW) {
    var top = f - h, cw = capW || Math.max(3, w - 4), cx = x + ((w - cw) >> 1);
    R(c, cx, top, cw, capH, cap);
    R(c, x + 1, top + capH, w - 2, 1, body);
    R(c, x, top + capH + 1, w, h - capH - 1, body);
    R(c, x + w - 2, top + capH + 1, 2, h - capH - 1, shade);
    R(c, x + 1, top + capH + 2, 1, Math.max(1, h - capH - 5), P.gloss);
  }
  /* a gallon jug: cap, neck, sloped shoulders, a handle with a hole */
  function jug(c, x, f, w, h, body, shade, cap, label, band) {
    var top = f - h, cx = x + (w >> 1) - 6, i;
    R(c, cx, top, 7, 4, cap); R(c, cx + 1, top + 4, 5, 2, shade);
    for (i = 0; i < 6; i++) {
      var ww = 9 + Math.round((w - 9) * (i + 1) / 6);
      R(c, x + Math.round((w - ww) * 0.4), top + 6 + i, ww, 1, body);
    }
    R(c, x, top + 12, w, h - 12, body);
    R(c, x + w - 3, top + 12, 3, h - 12, shade);
    R(c, x + 1, top + 13, 1, h - 16, P.gloss);
    R(c, x + w - 9, top + 9, 5, 9, shade); R(c, x + w - 8, top + 10, 3, 7, P.wallDeep);
    if (label) { R(c, x + 2, f - 24, w - 7, 15, label); if (band) R(c, x + 2, f - 19, w - 7, 5, band); }
  }
  /* a clear acrylic bin, painted OVER what is in it: a wash of glass, its
     edges, the lit left arris and the handle slot of the photographs */
  function bin(c, x, f, w, h) {
    A(c, x + 1, f - h + 1, w - 2, h - 2, P.bin, 0.22);
    R(c, x, f - h, w, 1, P.binEdge); R(c, x, f - h, 1, h, P.binEdge);
    R(c, x + w - 1, f - h, 1, h, P.binEdge); R(c, x, f - 1, w, 1, P.binEdge);
    R(c, x + 2, f - h + 2, 1, h - 5, P.binLit);
    var hx = x + (w >> 1) - 6, hy = f - h + 4;
    R(c, hx, hy, 12, 1, P.binEdge); R(c, hx, hy + 3, 12, 1, P.binEdge);
    R(c, hx - 1, hy + 1, 1, 2, P.binEdge); R(c, hx + 12, hy + 1, 1, 2, P.binEdge);
  }
  function flashlight(c, x, f, w, h) {
    R(c, x, f - h, w, 4, P.black); R(c, x + 1, f - h + 4, w - 2, h - 4, P.black);
    R(c, x + 1, f - h + 5, 1, h - 7, P.blackLit); R(c, x, f - h, w, 1, P.blackLit);
  }
  /* a soft heap of something: a blob standing on f, w wide and h high */
  function lump(c, x, f, w, h, body, shade, hi) {
    for (var i = 0; i < h; i++) {
      var k = i / Math.max(1, h - 1), inset = Math.round((1 - Math.sqrt(1 - (1 - k) * (1 - k))) * Math.min(w / 3, h));
      R(c, x + inset, f - h + i, w - inset * 2, 1, body);
      if (shade) R(c, x + w - inset - 2, f - h + i, 2, 1, shade);
    }
    if (hi) R(c, x + (w >> 2), f - h + 1, w >> 1, 1, hi);
  }
  /* a paper-towel roll standing: quilted white, the core's ring on top */
  function towelRoll(c, x, f, w, h) {
    R(c, x, f - h, w, h, P.white); R(c, x + w - 3, f - h, 3, h, P.whiteShade);
    R(c, x + 1, f - h, w - 2, 1, P.whiteShade); R(c, x + (w >> 1) - 2, f - h, 4, 1, P.shelfUnder);
    for (var y = f - h + 5; y < f - 2; y += 5) for (var i = x + 2 + ((y / 5) & 1) * 2; i < x + w - 3; i += 4) D(c, i, y, P.whiteShade);
  }
  /* folded towels: greige layers with cream stripes and a fringe */
  function towels(c, x, f, w, n, lh) {
    for (var i = 0; i < n; i++) {
      var y = f - (i + 1) * lh, ins = (i * 3) % 5;
      R(c, x + ins, y, w - ins * 2, lh, i & 1 ? P.towelDark : P.towel);
      R(c, x + ins, y, w - ins * 2, 1, P.towelStripe);
      R(c, x + ins + 5, y + (lh >> 1), w - ins * 2 - 14, 1, P.towelStripe);
      R(c, x + ins, y + lh - 1, w - ins * 2, 1, P.towelDark);
      for (var k = 0; k < lh - 1; k += 2) D(c, x + w - ins - 1 + (k & 2 ? 1 : 0), y + k + 1, P.towelStripe);
    }
  }
  /* one striped scrub sponge, lying: cream scallops over a coloured band */
  function stripeSponge(c, x, f, w) {
    R(c, x, f - 9, w, 9, '#ecdfa0'); R(c, x, f - 5, w, 2, '#3e6fb5');
    for (var i = x + 1; i < x + w; i += 2) { D(c, i, f - 9, '#cfc282'); D(c, i, f - 1, '#cfc282'); }
    R(c, x + w - 1, f - 9, 1, 9, '#cfc282');
  }
  /* a board game on its end: a spine of plain colour, maybe a word */
  function spine(c, x, f, w, h, body, shade, word, ink) {
    R(c, x, f - h, w, h, body); R(c, x + w - 1, f - h, 1, h, shade); R(c, x, f - h, w, 1, shade);
    if (word && w >= 7) text3(c, word, x + ((w - 5) >> 1), f - h + ((h - word.length * 4) >> 1), ink, true);
  }
  /* a wipes tub: white drum, a teal and blue label, a flip lid */
  function tub(c, x, f, w, h) {
    R(c, x, f - h, w, h, P.white); R(c, x + w - 3, f - h, 3, h, P.whiteShade);
    R(c, x + 1, f - h - 2, w - 2, 2, P.whiteShade); R(c, x + 4, f - h - 3, w - 8, 1, P.white);
    R(c, x, f - h + 6, w, h - 12, '#2fa39c'); R(c, x, f - h + 6, w, 5, '#2f5fb0');
    R(c, x + 3, f - h + 14, w - 8, 6, '#bfe6d8'); R(c, x + w - 3, f - h + 6, 3, h - 12, '#1f7a76');
  }
  /* a trigger spray: body, neck, the trigger head pointing left */
  function spray(c, x, f, w, h, body, head) {
    R(c, x, f - h + 8, w, h - 8, body); R(c, x + w - 2, f - h + 8, 2, h - 8, P.whiteShade);
    R(c, x + 2, f - h + 4, w - 4, 4, body); R(c, x - 2, f - h, w + 1, 4, head); R(c, x - 3, f - h + 1, 2, 2, head);
    R(c, x, f - h + 4, 2, 3, head);
  }

  /* a gallon jug at the shelves' scale: cap, neck, four rows of shoulder,
     the handle's hole, a label and maybe a band across it */
  function jugS(c, x, f, w, h, body, shade, cap, label, band) {
    var top = f - h, cx = x + (w >> 1) - 5, i;
    R(c, cx, top, 5, 3, cap); R(c, cx + 1, top + 3, 3, 1, shade);
    for (i = 0; i < 4; i++) {
      var ww = 7 + Math.round((w - 7) * (i + 1) / 4);
      R(c, x + Math.round((w - ww) * 0.4), top + 4 + i, ww, 1, body);
    }
    R(c, x, top + 8, w, h - 8, body);
    R(c, x + w - 2, top + 8, 2, h - 8, shade);
    R(c, x + 1, top + 9, 1, h - 12, P.gloss);
    R(c, x + w - 7, top + 6, 4, 7, shade); R(c, x + w - 6, top + 7, 2, 5, P.wallDeep);
    if (label) { R(c, x + 2, f - 18, w - 5, 13, label); if (band) R(c, x + 2, f - 14, w - 5, 4, band); }
  }
  /* one striped scrub sponge at the shelves' scale */
  function stripeSpongeS(c, x, f, w) {
    R(c, x, f - 7, w, 7, '#ecdfa0'); R(c, x, f - 4, w, 2, '#3e6fb5');
    for (var i = x + 1; i < x + w; i += 2) D(c, i, f - 7, '#cfc282');
    R(c, x + w - 1, f - 7, 1, 7, '#cfc282');
  }

  /* ============================================================ THE ROOM

     ONE BAKE at 0.70: the wall, the cleats, the shelves and everything on
     them. The things stand against the wall, so they are one depth with
     it. It is the closet of the photographs, board for board: the top
     shelf is the lid, and under it FIVE shelves and the floor, at about
     1.2 px to the centimetre so that all of it is in the lane -

       A  the flashlights, the MEDICAL KIT in its bin, the sunscreen
       B  the clear bins of lotions, cotton swabs and first aid
       C  the sponges, the purple box of bags, the wand, the rags
       D  the towels, the tall green game, the board games, the wipes
       E  the jugs
       and on the floor only the blue boxes of bags and the pack of wipes.

     The lane's own things (stacks, the heap, what falls) are 1.6 to the
     centimetre: nearer, so bigger, and never mistaken for the shelves.
     Very few labels carry a word - packaging across a closet is blocks of
     colour - and no maker's name is written anywhere: the words that are
     here are the game's own nonsense. */

  /* SHELF A: the blue bottle, the four small flashlights and the tall
     one, the MEDICAL KIT in its clear bin, the bin of sunscreen sprays,
     the pump bottle; and along the rest of the board the pill pots and
     gauze in a bin, a little blue box, tape, a flashlight lying down. */
  function paintA(g) {
    var f = SHELF[0], i, x;
    bottle(g, 36, f, 8, 18, '#2d4f9e', '#1f3873', P.white, 3, 4); R(g, 37, f - 11, 5, 5, '#dfe6f2');
    for (i = 0; i < 4; i++) flashlight(g, 50 + i * 6, f, 4, 15 + (i & 1));
    flashlight(g, 76, f, 5, 28);
    /* the pouch: blue, its flap, the white ridge line and its two words */
    x = 92;
    R(g, x + 5, f - 21, 36, 20, P.kit); R(g, x + 5, f - 21, 36, 5, P.kitDark); R(g, x + 5, f - 21, 36, 1, P.kitLit);
    R(g, x + 18, f - 23, 10, 2, P.kitDark);
    for (i = 0; i < 7; i++) D(g, x + 10 + i, f - 17 - (i < 4 ? i : 6 - i), P.white);
    for (i = 0; i < 5; i++) D(g, x + 16 + i, f - 17 - (i < 3 ? i : 4 - i), P.white);
    text3(g, 'MEDICAL', x + 10, f - 14, P.white); text3(g, 'KIT', x + 18, f - 8, P.white);
    bin(g, x, f, 46, 26);
    /* the sprays and two pill pots */
    x = 150;
    bottle(g, x + 4, f - 1, 5, 19, P.black, '#111114', '#3a3a40', 4, 3); R(g, x + 4, f - 11, 5, 4, P.sun);
    bottle(g, x + 11, f - 1, 6, 21, P.sun, P.sunDark, '#2f62b8', 4, 4); R(g, x + 11, f - 12, 4, 5, '#f6dc5a');
    bottle(g, x + 19, f - 1, 6, 23, P.white, P.whiteShade, P.sun, 4, 4); R(g, x + 20, f - 11, 3, 5, '#e8793a');
    bx(g, x + 27, f - 1, 4, 7, P.white, P.whiteShade); R(g, x + 27, f - 9, 4, 2, P.red);
    bx(g, x + 32, f - 1, 4, 6, '#c9cdd2', '#9aa0a8'); R(g, x + 32, f - 8, 4, 2, P.white);
    bin(g, x, f, 40, 26);
    /* the pump bottle on its own */
    bottle(g, 200, f, 8, 15, P.white, P.whiteShade, P.whiteShade, 4, 2); R(g, 201, f - 17, 6, 1, P.white); R(g, 201, f - 9, 5, 4, '#9fc7e8');
    /* pill pots and rolls of gauze, in a low bin */
    x = 226;
    for (i = 0; i < 3; i++) { bx(g, x + 4 + i * 7, f - 1, 5, 9 + (i & 1) * 2, P.white, P.whiteShade); R(g, x + 4 + i * 7, f - 12 - (i & 1) * 2, 5, 2, i === 1 ? P.blue : P.red); }
    bx(g, x + 26, f - 1, 5, 10, P.amber, P.amberDark); R(g, x + 26, f - 13, 5, 3, P.white);
    R(g, x + 33, f - 7, 6, 6, P.white); D(g, x + 35, f - 5, P.whiteShade); D(g, x + 36, f - 4, P.whiteShade);
    bin(g, x, f, 42, 20);
    bx(g, 280, f, 8, 12, P.blue, P.blueDark, P.blueLit); R(g, 281, f - 7, 5, 4, P.white);
    R(g, 296, f - 5, 6, 5, P.white); R(g, 298, f - 3, 2, 1, P.whiteShade);
    R(g, 304, f - 5, 6, 5, '#e9dcc0'); R(g, 306, f - 3, 2, 1, P.wallDark);
    /* a flashlight lying down, its lens to the right */
    R(g, 324, f - 4, 12, 4, P.black); R(g, 324, f - 4, 12, 1, P.blackLit); R(g, 336, f - 5, 4, 5, '#33333a'); R(g, 339, f - 4, 1, 3, '#c9d3da');
    bottle(g, 356, f, 6, 17, P.sun, P.sunDark, P.white, 3, 4);
    bottle(g, 364, f, 6, 14, P.white, P.whiteShade, '#2f62b8', 3, 4); R(g, 365, f - 8, 3, 4, '#9fc7e8');
  }

  /* SHELF B: the three clear bins of the photographs - the lotions lying
     about; the cotton swabs (the green bag, the box with its window of
     white heads, the black pouch, the white box with its bar code); the
     first aid - then a small blue box, and two more bins of the same
     sort of thing further along. */
  function paintB(g) {
    var f = SHELF[1], i, x;
    x = 36;
    R(g, x + 3, f - 7, 21, 6, P.white); R(g, x + 24, f - 6, 4, 4, '#2f8a4e'); R(g, x + 7, f - 5, 10, 3, '#d9d5c8');
    R(g, x + 13, f - 14, 22, 6, P.white); R(g, x + 25, f - 14, 10, 6, '#27306b'); R(g, x + 13, f - 14, 22, 1, P.gloss);
    R(g, x + 35, f - 5, 4, 4, '#e8793a'); R(g, x + 39, f - 6, 2, 5, P.white);
    bottle(g, x + 5, f - 7, 5, 11, '#c8423c', '#8f2a26', P.white, 3, 3);
    bin(g, x, f, 46, 20);
    x = 92;
    lump(g, x + 3, f - 1, 16, 11, '#7fd04a', '#5fa834', '#b4ec7a');
    R(g, x + 16, f - 17, 28, 8, '#2b4fa3'); R(g, x + 18, f - 15, 12, 4, P.white);
    for (i = 0; i < 12; i += 2) { D(g, x + 18 + i, f - 14, P.whiteShade); D(g, x + 19 + i, f - 13, P.whiteShade); }
    mark(g, x + 35, f - 15);
    R(g, x + 21, f - 9, 20, 4, P.black);
    R(g, x + 20, f - 5, 24, 4, P.white); for (i = 0; i < 8; i += 2) R(g, x + 30 + i, f - 4, 1, 3, P.black);
    bin(g, x, f, 48, 20);
    x = 150;
    bx(g, x + 3, f - 1, 6, 15, P.white, P.whiteShade); R(g, x + 3, f - 12, 4, 3, P.blue);
    bx(g, x + 10, f - 1, 6, 13, '#dfe9f6', '#a9bcd6'); R(g, x + 10, f - 6, 4, 2, P.blue);
    bx(g, x + 18, f - 1, 9, 7, P.red, P.redDark, '#e0584e');
    bx(g, x + 19, f - 8, 10, 7, '#4f9a4a', '#35703a', '#e8d24a');
    lump(g, x + 29, f - 1, 10, 13, P.white, P.whiteShade, P.gloss);
    bin(g, x, f, 42, 20);
    bx(g, 202, f, 8, 12, P.blue, P.blueDark, P.blueLit); R(g, 203, f - 8, 5, 4, P.white);
    /* bandages: flat boxes, a rolled one, a strip of plasters */
    x = 226;
    bx(g, x + 3, f - 1, 16, 6, P.white, P.whiteShade); R(g, x + 3, f - 5, 6, 3, P.red);
    bx(g, x + 5, f - 7, 14, 6, '#dfe9f6', '#a9bcd6'); R(g, x + 12, f - 11, 6, 3, P.blue);
    lump(g, x + 23, f - 1, 9, 8, '#e9dcc0', '#c9b990');
    R(g, x + 34, f - 12, 5, 11, '#f0e2c4'); R(g, x + 34, f - 9, 5, 1, '#c9b990'); R(g, x + 34, f - 5, 5, 1, '#c9b990');
    bin(g, x, f, 44, 20);
    /* bottles standing: the brown one, a white one, a green tube */
    x = 284;
    bottle(g, x + 4, f - 1, 6, 15, '#6a4526', '#4a2e16', P.white, 3, 4); R(g, x + 4, f - 9, 5, 5, P.white);
    bottle(g, x + 12, f - 1, 7, 14, P.white, P.whiteShade, '#2f62b8', 3, 4); R(g, x + 13, f - 8, 4, 4, '#9fc7e8');
    R(g, x + 22, f - 5, 16, 4, '#4f9a4a'); R(g, x + 38, f - 4, 3, 2, P.white);
    bin(g, x, f, 44, 20);
    bx(g, 340, f, 12, 6, P.white, P.whiteShade); R(g, 342, f - 4, 5, 2, '#2f8a4e');
    bx(g, 341, f - 6, 10, 5, '#c9cdd2', '#9aa0a8');
    R(g, 362, f - 5, 6, 5, P.white); R(g, 364, f - 3, 2, 1, P.whiteShade);
  }

  /* SHELF C: the scrub pads in their four colours, the three striped
     sponges, the orange sponge, the purple box of trash bags with a clear
     bag spilling down its front, the blue dish wand on end, the white bag
     with the block of rags in it, the yellow and mint cloths; and along
     the board the folded rags, the lime cloths, a pack of sponges on end
     and a roll of white bags. */
  function paintC(g) {
    var f = SHELF[2], i, x, pads = ['#5f6f8a', '#d98a3a', '#c9627a', '#7a5a9a'];
    for (i = 0; i < 4; i++) { R(g, 36, f - 3 - i * 3, 13, 2, pads[i]); R(g, 36, f - 1 - i * 3, 13, 1, '#3a3a40'); }
    for (i = 0; i < 3; i++) stripeSpongeS(g, 53, f - i * 7, 14);
    lump(g, 71, f, 12, 11, '#e0a030', '#b87c1c', '#f4c25a'); R(g, 83, f - 3, 4, 3, '#e8d24a');
    x = 92;
    bx(g, x, f, 46, 27, P.purple, P.purpleDark, P.purpleLit);
    R(g, x + 2, f - 24, 4, 21, P.purpleLit);
    R(g, x + 25, f - 22, 18, 16, P.white); R(g, x + 27, f - 19, 13, 2, P.purpleLit); R(g, x + 27, f - 15, 9, 1, P.whiteShade);
    R(g, x + 27, f - 10, 12, 2, P.black);
    /* the clear bag draped over it */
    A(g, x + 8, f - 26, 30, 16, '#f2f2f6', 0.55); A(g, x + 10, f - 10, 22, 4, '#f2f2f6', 0.4);
    for (i = 0; i < 4; i++) A(g, x + 11 + i * 6, f - 25 + (i & 1) * 2, 1, 12 - i, P.gloss, 0.8);
    /* the wand */
    R(g, 143, f - 24, 5, 22, '#2f6fd0'); R(g, 143, f - 24, 5, 8, '#5a94e6'); R(g, 146, f - 24, 2, 22, '#1f4f9c');
    R(g, 142, f - 2, 7, 2, '#3f7fd8');
    /* the bag of rags */
    lump(g, 156, f, 50, 15, '#e6e3da', P.whiteShade, P.gloss);
    R(g, 166, f - 11, 29, 7, '#f7f5ee'); R(g, 166, f - 4, 29, 1, P.whiteShade);
    for (i = 0; i < 4; i++) D(g, 198 + i, f - 14 + i * 2, P.whiteShade);
    /* the cloths */
    R(g, 214, f - 4, 28, 4, '#a9d9b0'); R(g, 214, f - 2, 28, 1, '#84b98d');
    R(g, 214, f - 8, 28, 4, '#e6d77a'); R(g, 214, f - 6, 28, 1, '#c4b455'); R(g, 240, f - 8, 2, 8, '#c4b455');
    /* folded white rags */
    for (i = 0; i < 4; i++) { R(g, 254 + (i & 1), f - 4 - i * 4, 23, 4, P.white); R(g, 254 + (i & 1), f - 1 - i * 4, 23, 1, P.whiteShade); }
    /* lime cloths */
    for (i = 0; i < 3; i++) { R(g, 288, f - 3 - i * 3, 20, 3, P.lime); R(g, 288, f - 1 - i * 3, 20, 1, '#86ad44'); }
    /* a pack of three scrub sponges on end */
    for (i = 0; i < 3; i++) { R(g, 320 + i * 8, f - 13, 7, 13, P.sponge); R(g, 320 + i * 8, f - 13, 7, 4, '#4f9a4a'); R(g, 326 + i * 8, f - 13, 1, 13, P.spongeDark); }
    /* a roll of white bags with its blue band */
    R(g, 352, f - 16, 11, 16, P.white); R(g, 361, f - 16, 2, 16, P.whiteShade); R(g, 352, f - 10, 11, 4, P.blue);
    for (i = 0; i < 2; i++) stripeSpongeS(g, 372, f - i * 7, 14);
  }

  /* SHELF D: behind the mop's handle the white tub and the sprays; the
     paper-towel roll, the fringed towels on their block, the tall green
     game on end (the one name on this shelf), the row of board games
     under the little wooden shelf that lies on them, the wipes in front.
     The spines are plain colour: across a closet that is what they are. */
  function paintD(g) {
    var f = SHELF[3], i, x;
    R(g, 8, f - 18, 16, 18, P.white); R(g, 22, f - 18, 2, 18, P.whiteShade); R(g, 7, f - 21, 18, 3, '#3b6fb0'); R(g, 10, f - 12, 10, 6, '#c8dcf0');
    spray(g, 31, f, 7, 19, P.white, P.red);
    bottle(g, 40, f, 6, 16, P.white, P.whiteShade, '#2f8a4e', 4, 4);
    bottle(g, 47, f, 6, 15, P.white, P.whiteShade, '#2f8a4e', 4, 4);
    towelRoll(g, 58, f, 13, 30);
    R(g, 77, f - 4, 40, 4, '#c98a45'); R(g, 77, f - 1, 40, 1, '#9a6a30');
    towels(g, 76, f - 4, 42, 4, 6);
    /* the tall green game */
    x = 123;
    R(g, x, f - 38, 13, 38, P.lime); R(g, x + 11, f - 38, 2, 38, '#86ad44');
    R(g, x, f - 38, 13, 6, P.white); mark(g, x + 4, f - 37);
    R(g, x + 1, f - 31, 7, 24, '#86ad44'); text3(g, 'DOODIO', x + 2, f - 31, P.limeDark, true);
    for (i = 0; i < 3; i++) { R(g, x + 9, f - 30 + i * 7, 3, 4, P.limeLit); D(g, x + 10, f - 29 + i * 7, P.lime); }
    R(g, x + 1, f - 7, 11, 6, P.white);
    for (i = 0; i < 3; i++) D(g, x + 3 + i * 3, f - 5 + (i & 1) * 2, P.pawn[i]);
    /* the row */
    x = 140;
    spine(g, x, f, 5, 22, P.red, P.redDark);
    bx(g, x + 3, f, 10, 13, P.black, '#111114', P.blackLit); R(g, x + 5, f - 6, 6, 3, P.white);
    spine(g, x + 14, f, 9, 32, P.blue, P.blueDark); R(g, x + 14, f - 32, 9, 4, P.yellow); R(g, x + 16, f - 22, 4, 12, P.yellow);
    spine(g, x + 24, f, 8, 33, P.red, P.redDark); R(g, x + 26, f - 26, 3, 16, P.white);
    spine(g, x + 33, f, 16, 32, '#cf3f34', P.redDark); R(g, x + 35, f - 28, 11, 7, P.white); R(g, x + 37, f - 18, 8, 9, '#4f9a4a'); R(g, x + 39, f - 16, 4, 4, P.white);
    spine(g, x + 50, f, 10, 32, P.white, P.whiteShade); R(g, x + 51, f - 30, 7, 6, P.red); for (i = 0; i < 3; i++) R(g, x + 52 + i * 2, f - 20, 1, 14, P.black);
    spine(g, x + 61, f, 4, 32, P.red, P.redDark);
    spine(g, x + 66, f, 7, 31, P.white, P.whiteShade); for (i = 0; i < 3; i++) R(g, x + 68, f - 26 + i * 8, 2, 3, P.blue);
    spine(g, x + 74, f, 6, 31, '#6a4a9a', '#4a3274');
    spine(g, x + 81, f, 7, 30, '#3a62b0', P.blueDark);
    spine(g, x + 89, f, 8, 31, P.yellow, P.yellowDark); R(g, x + 91, f - 24, 3, 14, P.redDark);
    spine(g, x + 98, f, 9, 32, P.black, '#111114'); R(g, x + 100, f - 28, 5, 6, P.yellow);
    spine(g, x + 108, f, 6, 31, '#2fa39c', '#1f7a76');
    spine(g, x + 115, f, 9, 30, '#e0762e', '#a8521a'); R(g, x + 117, f - 15, 5, 6, P.white);
    /* the little wooden shelf across their tops */
    R(g, x + 12, f - 37, 114, 4, P.wood); R(g, x + 12, f - 34, 114, 1, P.woodDark); R(g, x + 12, f - 37, 114, 1, '#ecd09c');
    tub(g, x + 62, f, 15, 25);
    /* along the board: a second roll, more towels, the wipes again */
    towelRoll(g, 278, f, 13, 30);
    R(g, 299, f - 4, 38, 4, '#c98a45'); R(g, 299, f - 1, 38, 1, '#9a6a30');
    towels(g, 298, f - 4, 40, 3, 7);
    tub(g, 348, f, 15, 25);
    spray(g, 374, f, 7, 19, P.white, '#2f62b8');
  }

  /* SHELF E: the jugs. The blue box with a bag stuffed on top of it, the
     bleach, the purple cleaner, the vinegar, the blue dish soap, the pack
     of water bottles - and the same sort of thing along the board, with
     nothing written on it. */
  function paintE(g) {
    var f = SHELF[4], i, x;
    bx(g, 32, f, 24, 26, '#2f5fa8', P.blueDark, P.blueLit); R(g, 35, f - 20, 14, 10, P.white); R(g, 37, f - 17, 10, 2, '#2f5fa8');
    lump(g, 34, f - 26, 20, 6, P.white, P.whiteShade, P.gloss);
    /* the bleach, and its name */
    x = 62;
    jugS(g, x, f, 23, 32, '#eeece6', '#c9c6ba', '#2f62b8', '#3a72c8');
    text3(g, 'DOO', x + 6, f - 17, P.white); text3(g, 'DOX', x + 6, f - 11, P.white);
    /* the purple cleaner: a tall square bottle, its looped cap, its name */
    x = 91;
    R(g, x + 6, f - 34, 7, 4, P.white); R(g, x + 12, f - 34, 5, 2, P.white); R(g, x + 16, f - 34, 2, 4, P.white);
    R(g, x + 2, f - 30, 16, 3, '#8a6aa8'); R(g, x, f - 27, 20, 27, '#5b2f7a'); R(g, x + 18, f - 27, 2, 27, '#40205a');
    R(g, x + 1, f - 26, 1, 23, '#9a78b8'); R(g, x + 2, f - 25, 16, 3, P.yellow); R(g, x + 2, f - 22, 16, 19, '#b79ad0');
    text3(g, 'DOO', x + 5, f - 21, '#40205a'); text3(g, 'DAD', x + 5, f - 15, '#40205a'); text3(g, 'OSO', x + 5, f - 9, '#40205a');
    jugS(g, 117, f, 23, 32, '#d6dacb', '#aeb3a2', P.white, '#f0e9c0', P.red); R(g, 122, f - 9, 8, 2, '#4f9a4a');
    jugS(g, 145, f, 22, 30, '#6aa6dc', '#3f7fc4', P.white, '#274f9a', '#dfe9f6');
    /* the water bottles in their wrap */
    for (i = 0; i < 4; i++) { bottle(g, 174 + i * 9, f, 8, 23, '#8a9aa6', '#62727e', P.white, 2, 4); R(g, 175 + i * 9, f - 14, 6, 5, '#3f6fb0'); }
    A(g, 173, f - 18, 38, 18, '#dfe9f6', 0.22);
    /* further along */
    jugS(g, 232, f, 22, 30, '#eeece6', '#c9c6ba', P.red, '#d9dde2', P.red);
    spray(g, 262, f, 8, 22, '#dfe9f6', '#2f62b8');
    spray(g, 273, f, 8, 21, P.white, '#4f9a4a');
    jugS(g, 290, f, 23, 32, '#d6dacb', '#aeb3a2', P.white, '#f0e9c0', '#4f9a4a');
    for (i = 0; i < 3; i++) { bottle(g, 322 + i * 9, f, 8, 23, '#8a9aa6', '#62727e', P.white, 2, 4); R(g, 323 + i * 9, f - 14, 6, 5, '#3f6fb0'); }
    A(g, 321, f - 18, 29, 18, '#dfe9f6', 0.22);
    jugS(g, 358, f, 22, 30, '#6aa6dc', '#3f7fc4', P.white, '#274f9a', '#dfe9f6');
  }

  /* THE FLOOR, under the jug shelf: the two blue boxes of trash bags and
     the pack of wipes, and further along a box lying flat and one more of
     each. The mop and the vacuum stand at the two ends, in front. */
  function paintUnder(g) {
    var f = LANE_H, i, x;
    x = 40;
    bx(g, x, f, 30, 27, '#2a57a0', '#1c3c74', P.blueLit); R(g, x + 3, f - 24, 24, 6, P.white); R(g, x + 5, f - 22, 14, 2, '#1c3c74');
    lump(g, x + 7, f - 3, 16, 12, P.black, '#111114', P.blackLit); R(g, x + 13, f - 17, 4, 2, P.red);
    x = 74;
    bx(g, x, f, 30, 27, '#3f7cc8', '#2a57a0', '#7fb0ec'); R(g, x + 3, f - 24, 24, 6, P.white); R(g, x + 5, f - 22, 10, 2, '#2a57a0');
    R(g, x + 4, f - 16, 22, 12, '#e8793a'); R(g, x + 6, f - 14, 18, 8, P.white); R(g, x + 9, f - 12, 12, 3, '#e8793a');
    /* the pack of wipes: three yellow drums in a blue wrap */
    x = 112;
    R(g, x, f - 24, 50, 24, '#2f55a8'); R(g, x + 48, f - 24, 2, 24, '#1f3a7a');
    for (i = 0; i < 3; i++) { R(g, x + 2 + i * 16, f - 22, 14, 4, P.white); R(g, x + 2 + i * 16, f - 18, 14, 18, P.yellow); R(g, x + 14 + i * 16, f - 18, 2, 18, P.yellowDark); R(g, x + 5 + i * 16, f - 13, 7, 6, P.white); }
    A(g, x, f - 24, 50, 24, '#dfe9f6', 0.18); R(g, x + 15, f - 9, 20, 5, P.red);
    /* further along */
    x = 232;
    bx(g, x, f, 30, 27, '#2a57a0', '#1c3c74', P.blueLit); R(g, x + 3, f - 24, 24, 6, P.white); R(g, x + 5, f - 22, 14, 2, '#1c3c74');
    lump(g, x + 7, f - 3, 16, 12, P.black, '#111114', P.blackLit);
    bx(g, 268, f, 36, 13, '#3f7cc8', '#2a57a0', '#7fb0ec'); R(g, 272, f - 10, 20, 6, P.white); R(g, 295, f - 10, 5, 6, '#e8793a');
    tub(g, 314, f, 15, 24);
    tub(g, 331, f, 15, 24);
  }

  function bakeBack() {
    var t = makeCanvas(LAP, LANE_H), c = t.ctx, r = mulberry32(5406), i, k, s;
    /* the wall: greige in a closet's shade, a little tooth to it */
    R(c, 0, 0, LAP, LANE_H, P.wall);
    for (i = 0; i < 900; i++) D(c, (r() * LAP) | 0, (r() * LANE_H) | 0, r() < 0.5 ? P.wallDark : '#c4b898');
    var SW = SHELF_W;
    /* the shelves: a lit arris, the white edge, its shade; and under each
       one the wooden cleat it sits on, in the shelf's own shadow */
    for (s = 0; s < SHELF.length; s++) {
      var y = SHELF[s];
      R(c, 0, y + 3, SW, 2, P.cleat); R(c, 0, y + 4, SW, 1, P.cleatDark);
      for (i = 0; i < 40; i++) R(c, (r() * (SW - 12)) | 0, y + 3, 3 + ((r() * 9) | 0), 1, P.cleatDark);
      R(c, 0, y, SW, 1, P.shelfLit); R(c, 0, y + 1, SW, 1, P.shelf); R(c, 0, y + 2, SW, 1, P.shelfShade);
    }
    /* the things, ringed in one go so each stands off the wall */
    var g = makeCanvas(SHELF_W, LANE_H);
    paintA(g.ctx); paintB(g.ctx); paintC(g.ctx); paintD(g.ctx); paintE(g.ctx); paintUnder(g.ctx);
    /* a line of shadow at every foot, on the shelf */
    c.drawImage(ringed(g, '#75694f').canvas, 0, 0);
    /* the shade each shelf throws down its own bay, over the wall and the
       tops of the things alike */
    for (s = -1; s < SHELF.length; s++) {
      var under = s < 0 ? 0 : SHELF[s] + 5;
      for (k = 0; k < 12; k++) A(c, 0, under + k, SW, 1, P.void, 0.42 * (1 - k / 12));
    }
    /* and under the jug shelf it is darkest of all: the floor of a closet */
    for (k = 0; k < 29; k++) A(c, 0, SHELF[4] + 5 + k, SW, 1, P.void, 0.16);
    /* THE SIDE WALL, end on, between this closet's shelves and the next
       run of them: a white jamb either side of a pier of the same wall.
       It is what stops the shelves being an aisle - and with it the lap
       is wider than the screen, so no MEDICAL KIT is ever seen twice. */
    R(c, SW, 0, LAP - SW, LANE_H, P.wallDark);
    for (i = 0; i < 160; i++) D(c, SW + ((r() * (LAP - SW)) | 0), (r() * LANE_H) | 0, P.wallDeep);
    for (k = 0; k < 2; k++) {
      var jx = k ? LAP - 12 : SW;
      R(c, jx, 0, 12, LANE_H, H.trim); R(c, jx + (k ? 0 : 10), 0, 2, LANE_H, H.trimShade); R(c, jx + (k ? 11 : 0), 0, 1, LANE_H, H.trimLine);
    }
    for (k = 0; k < 10; k++) { A(c, SW + 12 + k, 0, 1, LANE_H, P.void, 0.3 * (1 - k / 10)); A(c, LAP - 13 - k, 0, 1, LANE_H, P.void, 0.3 * (1 - k / 10)); }
    /* AND THE WHOLE CLOSET A LONG STEP BACK FROM THE LANE. It is dark in
       here: everything is pulled toward the wall's own shadow (so nothing
       on a shelf is as loud as a stack in the lane) and then dimmed. Only
       what can hurt carries a black line; nothing in this bake does. */
    A(c, 0, 0, LAP, LANE_H, P.wallDark, 0.30);
    A(c, 0, 0, LAP, LANE_H, '#20170d', 0.40);
    /* and one step more toward the wall (round 3): the shelves' bottles
       are now the size of the ones that fall, and what falls must be the
       only thing at full strength */
    A(c, 0, 0, LAP, LANE_H, BACK_STEP, 0.24);
    return t;
  }

  /* THE LID: the top shelf from just under it. Rows 0..13 are what lies
     on it against the dark top of the closet - the black glove, the
     tissue over the red roll of wrapping paper, the brown bags lying
     flat; rows 14..17 its white edge; rows 18..23 its underside going
     back into shadow. The lane begins at its bottom row. */
  function bakeLid() {
    var t = makeCanvas(LID_LAP, CEIL), c = t.ctx, i, g = makeCanvas(LID_LAP, CEIL), q = g.ctx;
    R(c, 0, 0, LID_LAP, 14, P.wallDeep);
    for (i = 0; i < 6; i++) A(c, 0, i, LID_LAP, 1, P.void, 0.5 * (1 - i / 6));
    lump(q, 26, 14, 22, 9, P.black, '#111114', P.blackLit);
    R(q, 78, 10, 118, 4, P.red); R(q, 78, 10, 118, 1, '#e0584e'); R(q, 190, 10, 6, 4, '#e0762e');
    lump(q, 92, 10, 52, 5, P.white, P.whiteShade, P.gloss); R(q, 100, 8, 30, 1, P.whiteShade);
    for (i = 0; i < 3; i++) { R(q, 250 + i * 3, 12 - i * 3, 66 - i * 5, 3, i & 1 ? '#a07a4c' : '#b68d5c'); R(q, 250 + i * 3, 14 - i * 3, 66 - i * 5, 1, '#7d5c36'); }
    lump(q, 372, 14, 18, 8, P.black, '#111114', P.blackLit);
    for (i = 0; i < 2; i++) { R(q, 430 + i * 4, 11 - i * 3, 52 - i * 6, 3, '#b68d5c'); R(q, 430 + i * 4, 13 - i * 3, 52 - i * 6, 1, '#7d5c36'); }
    lump(q, 530, 14, 44, 6, P.white, P.whiteShade, P.gloss);
    R(q, 588, 11, 40, 3, P.red); R(q, 588, 11, 40, 1, '#e0584e');
    R(c, 0, 14, LID_LAP, 1, P.shelfLit); R(c, 0, 15, LID_LAP, 2, P.shelf); R(c, 0, 17, LID_LAP, 1, P.shelfShade);
    /* the things lie right at the front and hang 4 px over the edge: a
       loaded shelf, not a white bar */
    c.drawImage(ringed(g, P.bgLine).canvas, 0, 4);
    A(c, 0, 0, LID_LAP, 14, '#2c2114', 0.3);
    /* THE LID KILLS, and looks it: under the white edge a hard dark arris,
       the board's underside in deep shade, and a black line two rows thick
       where the lane begins - a plank of wood at head height */
    for (i = 0; i < 6; i++) R(c, 0, 18 + i, LID_LAP, 1, i < 1 ? P.outline : (i < 4 ? '#4a4336' : P.outline));
    return t;
  }

  /* THE FLOOR: the hall's oak, in the hall's own four values (5-3's
     boards are these: H.oak, its grain, its dark, one highlight) */
  function bakeFloor() {
    var W = 240, t = makeCanvas(W, VH - FLOOR), c = t.ctx, r = mulberry32(54), y, i, row = 0;
    R(c, 0, 0, W, VH - FLOOR, H.oak);
    R(c, 0, 0, W, 1, '#e2c08f'); R(c, 0, 1, W, 1, H.oak);
    /* boards nine rows deep, a dark seam and a lit one under it, their
       butt joints staggered, a little grain */
    for (y = 2; y < VH - FLOOR; y += 9, row++) {
      R(c, 0, y, W, 9, H.oak);
      R(c, 0, y + 8, W, 1, H.oakDark);

      for (i = 0; i < 2; i++) R(c, (row * 67 + i * 120 + 30) % W, y, 1, 8, H.oakDark);
      for (i = 0; i < 26; i++) R(c, (r() * W) | 0, y + 1 + ((r() * 7) | 0), 4 + ((r() * 10) | 0), 1, r() < 0.75 ? H.oakGrain : '#e2c08f');
    }
    return t;
  }

  /* a backdrop thing is baked BARE: no black line. Only what can hurt is outlined. */
  function bare(fn) { fn.bare = true; return fn; }

  /* THE MOP WHERE IT IS KEPT, from the front, in the Floor bay's own
     pigments: standing on the closet floor at the left end of the
     shelves, as the photographs have it - the lime loop of the handle up
     in front of the towels, the white pole with the cord wound on it, the
     body with its clear tank, the head on the boards. 26 x 136: 115 cm of
     it. It is drawn live so that it can shake, and so that it can be GONE
     while the real one is out in the lane. */
  function bakeMopStood() {
    var F = Floor.P;
    return sprite(26, 136, bare(function (c) {
      var i;
      /* the loop */
      R(c, 8, 0, 10, 2, F.mopGreen); R(c, 8, 0, 2, 18, F.mopGreen); R(c, 16, 0, 2, 18, F.mopGreen);
      R(c, 8, 16, 10, 2, F.mopGreenDeep); R(c, 8, 0, 10, 1, F.mopGreenLit); R(c, 8, 0, 1, 16, F.mopGreenLit);
      /* the pole */
      R(c, 11, 18, 4, 50, F.mopWhite); R(c, 14, 18, 1, 50, F.mopWhiteShade);
      /* the cord, wound over its two cleats */
      R(c, 8, 26, 2, 32, '#1c1c20'); R(c, 16, 26, 2, 32, '#1c1c20'); R(c, 8, 26, 10, 2, '#1c1c20'); R(c, 8, 56, 10, 2, '#1c1c20');
      /* the body: white shell, green band, the tank, the grey neck */
      R(c, 5, 68, 16, 11, F.mopWhite); R(c, 19, 68, 2, 11, F.mopWhiteShade);
      for (i = 0; i < 3; i++) R(c, 9, 71 + i * 2, 7, 1, F.mopGrey);
      R(c, 4, 79, 18, 4, F.mopGreen); R(c, 4, 79, 18, 1, F.mopGreenLit); R(c, 4, 82, 18, 1, F.mopGreenDeep);
      R(c, 4, 83, 18, 28, F.mopGreyDeep); R(c, 5, 84, 16, 26, F.mopTank); R(c, 6, 85, 1, 24, F.mopTankLit);
      R(c, 5, 100, 16, 10, F.mopWater); R(c, 5, 100, 16, 1, F.mopWaterLit);
      R(c, 9, 111, 8, 11, F.mopGrey); R(c, 15, 111, 2, 11, F.mopGreyDeep);
      /* the head */
      R(c, 0, 122, 26, 3, F.mopWhite); R(c, 0, 125, 26, 3, F.mopGreen); R(c, 0, 125, 26, 1, F.mopGreenLit);
      R(c, 0, 128, 26, 6, F.mopTank); for (i = 0; i < 26; i += 4) R(c, i, 128, 2, 6, F.mopGrey);
      R(c, 0, 134, 26, 2, F.mopGreyDeep);
    }));
  }

  /* THE VACUUM, standing where it stands, at the other end: black, its
     handle a tall loop, the ribbed grey hose hooked over its shoulder, the
     dust cup with the orange band. 32 x 130. */
  function bakeVacuum() {
    return sprite(32, 130, bare(function (c) {
      var i, bk = '#1d1d21', lit = '#3b3b42';
      /* the handle */
      for (i = 0; i < 22; i++) R(c, 6 + Math.round(i * 0.3), i, 4, 1, bk);
      R(c, 6, 0, 9, 3, bk); R(c, 13, 3, 3, 10, bk); R(c, 9, 13, 7, 3, bk);
      R(c, 10, 22, 6, 33, bk); R(c, 11, 22, 1, 33, lit);
      /* the body and the dust cup */
      R(c, 6, 55, 18, 46, bk); R(c, 7, 56, 1, 44, lit);
      R(c, 7, 67, 15, 25, '#5a5d62'); R(c, 7, 67, 15, 7, P.amber); R(c, 7, 67, 15, 1, '#f4b25a'); R(c, 19, 67, 3, 25, '#3d4045');
      R(c, 9, 76, 2, 14, '#8a8e94');
      /* the hose, up and over */
      for (i = 0; i < 52; i++) {
        var hx = 21 + Math.round(6 * Math.sin(i / 52 * Math.PI));
        R(c, hx, 41 + i, 5, 1, i & 1 ? '#77777c' : '#55555a'); D(c, hx, 41 + i, '#9a9aa0');
      }
      R(c, 18, 37, 9, 6, '#55555a'); R(c, 22, 92, 6, 4, bk);
      /* the head on the floor */
      R(c, 2, 100, 29, 22, bk); R(c, 0, 118, 32, 12, bk); R(c, 2, 119, 28, 1, lit); R(c, 4, 103, 22, 1, lit);
      R(c, 5, 124, 22, 2, '#6e1f1c');
    }));
  }

  /* ONE LEAF OF A BIFOLD DOOR, 120 x 270: white, five recessed panels
     down it as the photograph has them. Four of these close the screen. */
  function bakeDoor(knob) {
    var t = makeCanvas(120, VH), c = t.ctx, i;
    R(c, 0, 0, 120, VH, H.trim); R(c, 0, 0, 1, VH, H.trimLine); R(c, 119, 0, 1, VH, H.trimLine); R(c, 118, 0, 1, VH, H.trimShade);
    for (i = 0; i < 5; i++) {
      var y = 10 + i * 52;
      R(c, 16, y, 88, 42, H.trimShade); R(c, 17, y + 1, 87, 41, '#e6e2d8');
      R(c, 16, y, 88, 1, H.trimLine); R(c, 16, y, 1, 42, H.trimLine); R(c, 17, y + 41, 87, 1, '#f8f5ec');
    }
    if (knob) { R(c, 108, 168, 8, 8, '#8f8a7c'); R(c, 109, 169, 6, 6, '#b9b3a2'); R(c, 109, 169, 6, 1, '#d6d0c0'); }
    else for (i = 0; i < 3; i++) { R(c, 0, 24 + i * 108, 4, 14, H.iron); R(c, 1, 25 + i * 108, 1, 12, H.ironSheen); }
    return t;
  }

  /* ===================================================== THE LANE'S THINGS

     What falls, what is caught, what is left lying about - all at the
     shelves' own scale, each baked with its outline. A falling thing has
     four frames, a quarter turn apart (exact turns: nothing is rotated at
     draw time), and its box is its frame's own rectangle. */

  var KINDS = 9;                               /* sponge, gauze, pills, game, foil, torch; and the avalanche's big three */
  var SPONGE = 0, GAUZE = 1, PILLS = 2, GAME = 3, FOIL = 4, TORCH = 5, ROLL = 6, JUG = 7, LIDBOX = 8;
  var GAME_INK = [[P.red, P.redDark], [P.blue, P.blueDark], [P.green, P.greenDark], [P.yellow, P.yellowDark]];

  function bakeThings() {
    var i;
    T.thing = [];
    T.thing[SPONGE] = turns(sprite(13, 8, function (c) {
      R(c, 0, 0, 13, 3, P.scrub); R(c, 0, 0, 13, 1, '#6ab0e6'); R(c, 0, 3, 13, 5, P.sponge); R(c, 0, 7, 13, 1, P.spongeDark);
      D(c, 3, 5, P.spongeDark); D(c, 7, 4, P.spongeDark); D(c, 10, 6, P.spongeDark);
    }));
    T.thing[GAUZE] = turns(sprite(9, 9, function (c) {
      rows(c, [[2, 5], [1, 7], [0, 9], [0, 9], [0, 9], [0, 9], [0, 9], [1, 7], [2, 5]], 0, 0, P.white);
      R(c, 3, 3, 3, 3, '#c9d3da'); D(c, 4, 4, '#8e9aa4'); R(c, 6, 2, 1, 5, '#dfe5ea'); R(c, 2, 6, 5, 1, '#dfe5ea');
    }));
    /* the pill bottle is the white pot with the red cap, as on shelf A:
       an amber one beside the orange sunscreen was a hazard dressed as
       the gift */
    T.thing[PILLS] = turns(sprite(8, 12, function (c) {
      R(c, 1, 0, 6, 3, P.red); R(c, 1, 2, 6, 1, P.redDark); R(c, 0, 3, 8, 9, P.white); R(c, 6, 3, 2, 9, P.whiteShade);
      R(c, 0, 6, 8, 4, P.red); R(c, 1, 7, 4, 1, P.white); D(c, 1, 4, P.gloss);
    }));
    T.game = [];
    for (i = 0; i < 4; i++) T.game.push(turns(sprite(18, 10, (function (ink) {
      return function (c) {
        R(c, 0, 0, 18, 10, ink[0]); R(c, 0, 3, 18, 1, ink[1]); R(c, 16, 0, 2, 10, ink[1]);
        R(c, 3, 5, 10, 3, P.white); D(c, 4, 6, P.pawn[0]); D(c, 7, 6, P.pawn[1]); D(c, 10, 6, P.pawn[3]);
      };
    })(GAME_INK[i]))));
    T.thing[GAME] = T.game[0];
    T.thing[FOIL] = turns(sprite(20, 6, function (c) {
      R(c, 0, 0, 20, 6, P.blue); R(c, 0, 0, 20, 1, P.blueLit); R(c, 0, 5, 20, 1, P.blueDark);
      R(c, 3, 2, 11, 2, '#d9dde2'); R(c, 17, 0, 3, 6, P.red);
    }));
    T.thing[TORCH] = turns(sprite(15, 6, function (c) {
      R(c, 0, 1, 11, 4, P.black); R(c, 0, 1, 11, 1, P.blackLit); R(c, 11, 0, 4, 6, '#33333a'); R(c, 14, 1, 1, 4, '#c9d3da');
      D(c, 3, 3, P.blackLit); D(c, 6, 3, P.blackLit);
    }));

    /* only an avalanche brings these down: a roll of paper towels, a
       jug, the lid of a board game */
    T.thing[ROLL] = turns(sprite(17, 13, function (c) {
      R(c, 0, 0, 17, 13, P.white); R(c, 0, 10, 17, 3, P.whiteShade); R(c, 0, 1, 3, 11, P.whiteShade); R(c, 1, 4, 1, 5, P.shelfUnder);
      for (var k = 5; k < 16; k += 4) { D(c, k, 3, P.whiteShade); D(c, k + 2, 7, P.whiteShade); }
    }));
    T.thing[JUG] = turns(sprite(15, 19, function (c) {
      R(c, 4, 0, 5, 3, '#2f62b8'); R(c, 5, 3, 3, 2, '#c9c6ba'); rows(c, [[3, 8], [2, 10], [1, 12]], 0, 5, '#eeece6');
      R(c, 0, 8, 15, 11, '#eeece6'); R(c, 12, 8, 3, 11, '#c9c6ba'); R(c, 10, 6, 3, 5, '#c9c6ba'); R(c, 11, 7, 1, 3, P.outline);
      R(c, 2, 11, 9, 6, '#3a72c8'); R(c, 2, 13, 9, 2, P.white); R(c, 1, 9, 1, 8, P.gloss);
    }));
    T.thing[LIDBOX] = turns(sprite(24, 8, function (c) {
      R(c, 0, 0, 24, 8, P.yellow); R(c, 0, 0, 24, 1, '#f6dc7a'); R(c, 22, 0, 2, 8, P.yellowDark); R(c, 0, 7, 24, 1, P.yellowDark);
      R(c, 3, 2, 12, 4, P.white); D(c, 5, 3, P.pawn[0]); D(c, 8, 4, P.pawn[1]); D(c, 11, 3, P.pawn[3]); R(c, 17, 2, 3, 4, P.red);
    }));

    /* THE GIFTS wear a second, bright line outside their outline: the
       same thing in every colour says "catch me". */
    T.sun = ringed(pad(sprite(9, 19, function (c) {
      R(c, 2, 0, 5, 4, P.white); R(c, 0, 1, 3, 2, P.whiteShade); R(c, 1, 4, 7, 1, P.sunDark);
      R(c, 0, 5, 9, 14, P.sun); R(c, 7, 5, 2, 14, P.sunDark); R(c, 1, 6, 1, 11, P.sunLit);
      R(c, 3, 8, 3, 3, '#fff3c9'); D(c, 4, 7, '#fff3c9'); D(c, 4, 11, '#fff3c9'); D(c, 2, 9, '#fff3c9'); D(c, 6, 9, '#fff3c9');
      R(c, 0, 15, 9, 2, P.white);
    })), P.sunLit);
    T.sour = ringed(pad(sprite(12, 10, function (c) {
      rows(c, [[1, 10], [0, 12], [0, 12], [1, 10], [3, 6], [3, 6], [1, 10], [0, 12], [0, 12], [1, 10]], 0, 0, P.sour);
      R(c, 1, 0, 10, 2, P.sourDark); R(c, 1, 8, 10, 2, '#74b62c'); D(c, 2, 3, P.sourLit); D(c, 5, 5, P.sourLit); D(c, 8, 7, P.sourLit);
    })), P.sourLit);
    var PAWN9 = [[3, 3], [2, 5], [2, 5], [3, 3], [3, 3], [2, 5], [3, 3], [3, 3], [2, 5], [2, 5], [1, 7], [0, 9], [0, 9]];
    T.goldPawn = ringed(pad(sprite(9, 13, function (c) {
      rows(c, PAWN9, 0, 0, P.gold);
      for (var k = 0; k < PAWN9.length; k++) { D(c, PAWN9[k][0], k, P.goldLit); D(c, PAWN9[k][0] + PAWN9[k][1] - 1, k, P.goldDark); }
      R(c, 0, 12, 9, 1, P.goldDark);
    })), P.goldLit);
    /* THE MEDICAL KIT, pocket-sized: the pouch, its flap, its handle and a
       plain white cross (white on blue: nobody's emblem) */
    T.kit = sprite(18, 14, function (c) {
      R(c, 6, 0, 6, 2, P.kitDark); R(c, 0, 2, 18, 12, P.kit); R(c, 0, 2, 18, 4, P.kitDark); R(c, 0, 2, 18, 1, P.kitLit);
      R(c, 16, 2, 2, 12, P.kitDark); R(c, 8, 6, 2, 7, P.white); R(c, 5, 8, 8, 2, P.white);
    });

    /* the small change: pawns in the four colours, a die, a swab, a cloth */
    var PAWN5 = [[1, 3], [1, 3], [2, 1], [1, 3], [1, 3], [0, 5], [0, 5]];
    T.pawn = [];
    for (i = 0; i < 4; i++) T.pawn.push(sprite(5, 7, (function (col) {
      return function (c) { rows(c, PAWN5, 0, 0, col); D(c, 1, 0, P.gloss); };
    })(P.pawn[i])));
    T.die = sprite(5, 5, function (c) { R(c, 0, 0, 5, 5, P.white); D(c, 1, 1, P.black); D(c, 3, 3, P.black); R(c, 4, 0, 1, 5, P.whiteShade); });
    T.swab = sprite(9, 2, function (c) { R(c, 0, 0, 9, 2, '#8fc0ea'); R(c, 0, 0, 3, 2, P.white); R(c, 6, 0, 3, 2, P.white); });
    T.cloth = sprite(15, 4, function (c) { R(c, 0, 1, 15, 3, P.lime); R(c, 2, 0, 10, 1, P.limeLit); R(c, 0, 3, 15, 1, '#86ad44'); R(c, 7, 1, 1, 2, '#86ad44'); });
    T.litter = [T.pawn[0], T.die, T.swab, T.cloth, T.pawn[1], T.pawn[2]];
  }
  /* a sheet with one more pixel of margin all round, for a second ring */
  function pad(s) { var t = makeCanvas(s.w + 2, s.h + 2); t.ctx.drawImage(s.canvas, 1, 1); return t; }

  /* --------------------------------------------------------- THE STACKS

     A plank in here is a stack of the closet's own things, 34 wide: board
     games lying flat, jugs, paper towels, standing on the floor under a
     flat lid; clear bins or boxes of bags hanging from the top shelf.
     Columns are baked 224 tall and cut to length - the standing ones from
     their top (the cap end), the hanging ones from their bottom. The caps
     are the Coop's, 42 x 9. */
  var COL_H = 224;
  var GAME_NAMES = ['FLAPPY!', 'DADZEE', 'DOODUS', 'GO DAD'];
  /* where a standing stack starts in its column, a whole number of boxes
     down, so that no two stacks in a row show the same boxes: off fields
     the stack was born with (never the gap, which Alpha moves) */
  function colOff(ob) {
    var n = ((ob.capB || 0) * 2 + (ob.hang || 0)) % 3;
    return ob.v === 1 ? n * 28 : (ob.v === 2 ? 0 : n * 30);
  }
  function bakeColumn(kind) {
    var t = makeCanvas(34, COL_H), c = t.ctx, y = 0, i = 0, g, q;
    R(c, 0, 0, 34, COL_H, P.outline);
    if (kind === 0) {                          /* board games, flat */
      var inks = [[P.red, P.redDark, P.white], [P.blue, P.blueDark, P.yellow], ['#ebe6d6', P.whiteShade, P.red],
                  [P.yellow, P.yellowDark, P.redDark], [P.black, '#111114', P.white], [P.green, P.greenDark, P.white],
                  ['#6a4a9a', '#4a3274', P.white]];
      while (y < COL_H) {
        var h = 9 + ((i * 5) % 3), k = inks[(i * 3) % inks.length];
        R(c, 1, y + 1, 32, h - 1, k[0]); R(c, 1, y + 3, 32, 1, k[1]); R(c, 31, y + 1, 2, h - 1, k[1]); R(c, 1, y + 1, 32, 1, k[2] === P.white ? k[0] : k[0]);
        /* one box in six says what it is; the rest are a block and a dot */
        if (i % 6 === 1) text3(c, GAME_NAMES[((i / 6) | 0) % GAME_NAMES.length], 4, y + 5, k[2]);
        else { R(c, 5, y + 5, 12, 3, k[2]); R(c, 22, y + 5, 3, 3, k[2]); }
        y += h; i++;
      }
    } else if (kind === 1) {                   /* the floor's own: boxes of trash bags, dark blue and light */
      for (; y < COL_H; y += 28, i++) {
        var dk = i % 2 === 0, ink = dk ? '#1c3c74' : '#2a57a0';
        R(c, 1, y + 1, 32, 26, dk ? '#2a57a0' : '#3f7cc8'); R(c, 31, y + 1, 2, 26, ink); R(c, 1, y + 1, 32, 1, dk ? P.blueLit : '#7fb0ec');
        R(c, 1, y + 4, 32, 8, P.white);
        if (i % 5 === 0) text3(c, 'DOODLAND', 2, y + 6, ink);
        else { R(c, 4, y + 6, 14, 2, ink); R(c, 4, y + 9, 9, 1, ink); R(c, 24, y + 6, 5, 4, P.red); }
        if (dk) lump(c, 9, y + 26, 16, 11, P.black, '#111114', P.blackLit);
        else { R(c, 5, y + 15, 24, 9, '#e8793a'); R(c, 8, y + 17, 18, 5, P.white); }
      }
    } else if (kind === 2) {                   /* paper towels in their packs of two, and tubs of wipes */
      g = makeCanvas(34, COL_H); q = g.ctx;
      for (; y < COL_H; i++) {
        if (i % 3 === 2) { tub(q, 1, y + 34, 16, 31); tub(q, 17, y + 34, 16, 31); y += 34; }
        else {
          towelRoll(q, 1, y + 42, 16, 41); towelRoll(q, 17, y + 42, 16, 41);
          /* the pack's wrap, and its band */
          A(q, 1, y + 1, 32, 41, '#dfe9f6', 0.3); R(q, 1, y + 15, 32, 9, '#2f62b8'); R(q, 1, y + 15, 32, 1, P.blueLit);
          if (i % 3 === 0) text3(q, 'DADSORB', 4, y + 17, P.white);
          else { R(q, 5, y + 18, 14, 3, P.white); mark(q, 24, y + 17); }
          y += 42;
        }
      }
      c.drawImage(ringed(g, P.outline).canvas, 0, 0);
    } else if (kind === 3) {                   /* clear bins, what is in them showing */
      for (; y < COL_H; y += 28, i++) {
        R(c, 1, y + 1, 32, 26, '#b9c7cc');
        if (i % 4 === 0) { R(c, 5, y + 15, 24, 8, '#2b4fa3'); R(c, 7, y + 17, 12, 4, P.white); lump(c, 4, y + 15, 14, 9, '#7fd04a', '#5fa834'); }
        else if (i % 4 === 1) { bottle(c, 5, y + 26, 7, 17, P.sun, P.sunDark, P.white, 4, 5); bottle(c, 14, y + 26, 7, 19, P.white, P.whiteShade, P.sun, 4, 5); bottle(c, 23, y + 26, 6, 14, P.black, '#111114', '#3a3a40', 3, 4); }
        else if (i % 4 === 2) { bx(c, 4, y + 26, 8, 15, P.white, P.whiteShade); R(c, 4, y + 15, 6, 3, P.blue); bx(c, 14, y + 26, 12, 8, P.red, P.redDark); bx(c, 15, y + 18, 13, 8, '#4f9a4a', '#35703a', '#e8d24a'); }
        else { R(c, 4, y + 18, 24, 7, P.white); R(c, 20, y + 18, 8, 7, '#27306b'); R(c, 8, y + 10, 6, 6, '#c8423c'); R(c, 16, y + 9, 10, 7, P.kit); }
        A(c, 1, y + 1, 32, 26, '#dceaee', 0.3);
        R(c, 1, y + 1, 32, 1, P.binLit); R(c, 1, y + 1, 1, 26, P.binLit); R(c, 32, y + 1, 1, 26, P.binEdge); R(c, 1, y + 26, 32, 1, P.binEdge);
        R(c, 11, y + 4, 12, 1, P.binEdge); R(c, 11, y + 7, 12, 1, P.binEdge); D(c, 10, y + 5, P.binEdge); D(c, 10, y + 6, P.binEdge); D(c, 23, y + 5, P.binEdge); D(c, 23, y + 6, P.binEdge);
      }
    } else {                                   /* the purple boxes of bags, and long boxes of foil between */
      for (; y < COL_H; y += 28, i++) {
        var fo = i % 3 === 0 ? [P.blue, P.blueDark] : (i % 3 === 1 ? ['#4f9a4a', '#35703a'] : [P.red, P.redDark]);
        R(c, 1, y + 1, 32, 7, fo[0]); R(c, 1, y + 7, 32, 1, fo[1]); R(c, 5, y + 3, 14, 2, '#d9dde2'); R(c, 28, y + 1, 5, 7, P.yellow);
        R(c, 1, y + 9, 32, 18, P.purple); R(c, 30, y + 9, 3, 18, P.purpleDark); R(c, 1, y + 9, 32, 1, P.purpleLit);
        R(c, 4, y + 12, 3, 12, P.purpleLit); R(c, 10, y + 13, 18, 9, P.white); R(c, 12, y + 15, 12, 2, P.purpleLit); R(c, 12, y + 19, 9, 2, P.black);
      }
    }
    return t;
  }
  function bakeCap(kind) {
    var t = makeCanvas(42, 9), c = t.ctx, i;
    R(c, 0, 0, 42, 9, P.outline);
    if (kind === 0) { R(c, 1, 1, 40, 7, P.red); R(c, 1, 1, 40, 1, '#e0584e'); R(c, 39, 1, 2, 7, P.redDark); text3(c, 'DOODOPOLY', 3, 2, P.white); }
    else if (kind === 1) {
      R(c, 1, 1, 40, 7, P.wood); R(c, 1, 1, 40, 1, '#ecd09c'); R(c, 1, 7, 40, 1, P.woodDark);
      for (i = 0; i < 6; i++) { R(c, 5 + i * 6, 3, 3, 3, P.woodDark); if (i % 2) R(c, 5 + i * 6, 2, 3, 2, i % 4 === 1 ? P.white : P.black); }
    } else if (kind === 2) {
      R(c, 1, 1, 40, 7, P.towel); R(c, 1, 1, 40, 1, P.towelStripe); R(c, 1, 4, 34, 1, P.towelStripe); R(c, 1, 7, 40, 1, P.towelDark);
      for (i = 2; i < 8; i += 2) D(c, 40, i, P.towelStripe);
    } else {
      /* what an upper stack STANDS on: a short white shelf board on its
         wooden cleat, the closet's own. Nothing in here hangs. */
      R(c, 1, 1, 40, 5, P.shelf); R(c, 1, 1, 40, 1, P.shelfLit); R(c, 1, 5, 40, 1, P.shelfShade); R(c, 39, 2, 2, 3, P.shelfShade);
      R(c, 1, 6, 40, 2, P.cleat); R(c, 1, 7, 40, 1, P.cleatDark);
      for (i = 0; i < 5; i++) R(c, 3 + i * 8 + (kind === 4 ? 3 : 0), 6, 4, 1, P.cleatDark);
    }
    return t;
  }

  /* ------------------------------------------------------------ THE HEAP

     One jumble, 384 x 76, four mounds round and seamless: the big things
     underneath (jugs on their sides, games, a roll of towels, a tub, the
     blue box), the small change on top. A mound shows its top `hgt` rows,
     so a low heap is sponges and pawns and a high one has the jugs in it.
     T.jtop is the first painted row of every column: the heap's boxes are
     cut from it, and no column's top is more than 8 rows down. */
  function bakeJumble() {
    var t = makeCanvas(JW, JH), c = t.ctx, r = mulberry32(90541), x, i, s, big = [];
    function lying(body, shade, cap, label) {
      return sprite(40, 23, function (q) {
        R(q, 5, 0, 35, 23, body); R(q, 5, 20, 35, 3, shade); R(q, 0, 8, 5, 8, cap); R(q, 3, 6, 3, 12, shade);
        R(q, 9, 2, 8, 4, shade); R(q, 10, 3, 6, 2, P.void); R(q, 19, 5, 17, 13, label); R(q, 6, 1, 30, 1, P.gloss);
      });
    }
    function flat(k, w, word) {
      return sprite(w, 12, function (q) {
        R(q, 0, 0, w, 12, GAME_INK[k][0]); R(q, 0, 3, w, 1, GAME_INK[k][1]); R(q, w - 2, 0, 2, 12, GAME_INK[k][1]);
        if (word) text3(q, word, 4, 5, P.white);
        else { R(q, 4, 6, 14, 3, k === 3 ? P.redDark : P.white); R(q, w - 12, 6, 4, 3, k === 3 ? P.redDark : P.white); }
      });
    }
    big.push(lying('#eeece6', '#c9c6ba', '#2f62b8', '#3a72c8'), lying('#6a3a8a', '#40205a', P.white, '#b79ad0'),
             lying('#6aa6dc', '#3f7fc4', P.white, '#274f9a'), flat(0, 44), flat(3, 38),
             /* the purple box of bags, and a pack of scrub sponges */
             sprite(40, 20, function (q) { R(q, 0, 0, 40, 20, P.purple); R(q, 0, 0, 40, 1, P.purpleLit); R(q, 37, 0, 3, 20, P.purpleDark); R(q, 3, 3, 4, 14, P.purpleLit); R(q, 12, 4, 20, 11, P.white); R(q, 14, 7, 13, 2, P.purpleLit); R(q, 14, 11, 9, 2, P.black); }),
             sprite(38, 12, function (q) { for (var k = 0; k < 3; k++) { R(q, k * 13, 0, 12, 12, P.sponge); R(q, k * 13, 0, 12, 4, '#4f9a4a'); R(q, k * 13 + 10, 0, 2, 12, P.spongeDark); } R(q, 12, 0, 1, 12, P.outline); R(q, 25, 0, 1, 12, P.outline); }),
             sprite(30, 17, function (q) { R(q, 0, 0, 30, 17, P.white); R(q, 0, 13, 30, 4, P.whiteShade); R(q, 0, 2, 4, 13, P.whiteShade); R(q, 1, 6, 2, 5, P.shelfUnder); for (var k = 6; k < 28; k += 4) D(q, k, 5 + (k & 4), P.whiteShade); }),
             sprite(36, 10, function (q) { R(q, 0, 0, 36, 10, P.towel); R(q, 0, 0, 36, 1, P.towelStripe); R(q, 0, 5, 30, 1, P.towelStripe); R(q, 0, 9, 36, 1, P.towelDark); }),
             sprite(30, 24, function (q) { R(q, 0, 0, 30, 24, '#2a57a0'); R(q, 27, 0, 3, 24, '#1c3c74'); R(q, 4, 5, 20, 9, P.white); R(q, 6, 8, 16, 2, '#2a57a0'); }),
             sprite(32, 18, function (q) { R(q, 0, 0, 32, 18, P.white); R(q, 6, 0, 20, 18, '#2fa39c'); R(q, 6, 0, 6, 18, '#2f5fb0'); R(q, 0, 14, 32, 4, P.whiteShade); }));
    function stamp(sp, sx, sy) { c.drawImage(sp.canvas, sx, sy); if (sx + sp.w > JW) c.drawImage(sp.canvas, sx - JW, sy); }
    /* five courses of big things, the lowest first, each lapping over
       the one under it so there is very little dark between them */
    /* ONE game in the whole heap has its name showing, and it is the
       right one: the first red box of the top course */
    var oops = flat(0, 44, 'FLAPPY!'), said = false;
    for (i = 0; i < 5; i++) {
      x = -((r() * 30) | 0);
      while (x < JW) {
        s = big[(r() * big.length) | 0];
        if (i === 4 && s === big[3] && !said && x > 0 && x + 44 < JW) { s = oops; said = true; }
        stamp(s, x, 61 - i * 12 + ((r() * 4) | 0) - 2);
        x += s.w - 2 - ((r() * 4) | 0);
      }
    }
    /* one course of small things along the top, bottoms on row 14: the
       first shelf-load is all of these and nothing else */
    var small = [T.thing[0], T.thing[1], T.thing[2], T.game[0], T.thing[0], T.game[2], T.thing[6], T.thing[4], T.thing[5], T.thing[6], T.thing[7]];
    x = -((r() * 8) | 0);
    while (x < JW) {
      s = small[(r() * small.length) | 0];
      s = s[s[0].h <= 15 ? ((r() * 2) | 0) * 2 : 1];          /* lying flat, never on end */
      stamp(s, x, Math.max(0, 16 - s.h + ((r() * 3) | 0) - 1));
      x += s.w - 1 - ((r() * 3) | 0);
    }
    for (i = 0; i < 9; i++) {
      s = r() < 0.7 ? T.pawn[(r() * 4) | 0] : T.die;
      stamp(s, (r() * JW) | 0, 6 + ((r() * 8) | 0));
    }
    /* the silhouette, and the dark between the things */
    var d = c.getImageData(0, 0, JW, JH).data, top = [], y;
    for (x = 0; x < JW; x++) {
      for (y = 0; y < JH && d[(y * JW + x) * 4 + 3] < 128; y++) { /* find the first painted row */ }
      top.push(Math.min(y, 8));
    }
    var u = makeCanvas(JW, JH), q = u.ctx;
    for (x = 0; x < JW; x++) R(q, x, top[x], 1, JH - top[x], '#3a2a1c');
    q.drawImage(t.canvas, 0, 0);
    /* the lethal edge, drawn: one dark line along the whole silhouette */
    for (x = 0; x < JW; x++) R(q, x, top[x], 1, 1, P.outline);
    T.jtop = top;
    /* and the line a foot stands on: the same top with its pits filled so
       that it never climbs more than a pixel in a pixel (twice round, for
       the seam). Maximus walks this; everything that lands, lands on it. */
    var walk = top.slice(), n;
    for (n = 0; n < 2 * JW; n++) { x = n % JW; walk[x] = Math.min(walk[x], walk[(x + JW - 1) % JW] + 1); }
    for (n = 2 * JW - 1; n >= 0; n--) { x = n % JW; walk[x] = Math.min(walk[x], walk[(x + 1) % JW] + 1); }
    T.jwalk = walk;
    return u;
  }

  /* a wash over a sprite's own pixels only */
  function dimmed(s, col, a) {
    var t = makeCanvas(s.w, s.h), c = t.ctx;
    c.drawImage(s.canvas, 0, 0);
    c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.fillStyle = col; c.fillRect(0, 0, s.w, s.h);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    return t;
  }

  /* ============================================================== build */

  function build() {
    if (T.back) return;
    T.back = bakeBack();
    T.lid = bakeLid();
    T.floor = bakeFloor();
    /* the standing mop and the vacuum are FURNITURE, in the shelves' own
       depth: the things' wall-toned line round them (never the lane's
       black one) and the bake's own two washes, so they stand in the
       closet's shade exactly as the jugs beside them do */
    T.mopStood = dimmed(dimmed(dimmed(ringed(bakeMopStood(), '#75694f'), P.wallDark, 0.30), '#20170d', 0.40), BACK_STEP, 0.24);
    /* (the vacuum is black, and black in the lane means a stack: it takes
       one wash more than the rest, toward the wall) */
    T.vac = dimmed(dimmed(dimmed(dimmed(ringed(bakeVacuum(), '#75694f'), P.wallDark, 0.30), '#20170d', 0.40), P.wallDark, 0.25), BACK_STEP, 0.24);
    T.door = [bakeDoor(false), bakeDoor(true)];
    bakeThings();
    T.col = [bakeColumn(0), bakeColumn(1), bakeColumn(2), bakeColumn(3), bakeColumn(4)];
    T.cap = [bakeCap(0), bakeCap(1), bakeCap(2), bakeCap(3), bakeCap(4)];
    T.jumble = bakeJumble();
    T.floorShade = HallBath.bakeShade(P.void, 0.3, 7, false);
  }

  /* ============================================================ DRAWING */

  /* what drawBackdrop was handed this frame, kept for the draws after it
     in the SAME frame (the heap is painted in drawFloor, which is given
     neither). Drawing only: nothing lethal is ever read from here. */
  var seenObs = null, seenRun = null;

  function stateOf(run) { return run && run.ledger ? run.ledger.hc : null; }

  /* THE HEAP IS GROUND (round 3). The engine asks `groundAt` where the
     ground is under the doodad, and from the first time it asks, the heap
     is ground and not a row of boxes: it kills whoever lands on it as a
     floor does, Maximus trots along it and Teef dives into it. An engine
     that never asks gets the mounds' boxes, as before. */
  var groundAsked = false, liveObs = null;

  function moundAt(px, obs) {
    for (var i = 0; i < obs.length; i++) { var o = obs[i]; if (o.mound && px >= o.x && px < o.x + MW) return o; }
    return null;
  }
  /* how high the heap stands in a mound, `i` px in from its left edge,
     before its ragged top: the mound's own height, sloping away one in
     two toward a LOWER neighbour inside this mound - so the heap is never
     higher anywhere than its mounds say, and never a cliff a foot cannot
     climb. hl, hr: the neighbours' heights. */
  function slopeAt(h, hl, hr, i) {
    return Math.max(0, Math.min(h, hl + (i >> 1), hr + ((MW - 1 - i) >> 1)));
  }
  function sidesOf(m, obs, out) {
    var h = Math.round(m.hgt), l = groundAsked ? moundAt(m.x - 2, obs) : null, r = groundAsked ? moundAt(m.x + MW + 2, obs) : null;
    out[0] = h; out[1] = l ? Math.round(l.hgt) : h; out[2] = r ? Math.round(r.hgt) : h;
    return out;
  }
  var sideTmp = [0, 0, 0];

  /* the heap's top over screen x, in px above the floor: ONE line, which
     the heap is drawn to, things land on, and the engine is told */
  function heapAt(x, obs) {
    if (!obs) return 0;
    var m = moundAt(x, obs);
    if (!m || Math.round(m.hgt) <= 0) return 0;
    var i = clamp(Math.floor(x - m.x), 0, MW - 1), sd = sidesOf(m, obs, sideTmp), b = slopeAt(sd[0], sd[1], sd[2], i);
    if (b <= 0) return 0;
    return Math.max(0, b - (groundAsked ? T.jwalk : T.jtop)[wrap(m.u + Math.round(m.slide) + i, JW)]);
  }
  /* THE ENGINE'S QUESTION (E10): the y of the ground's top at screen x.
     Pure: it reads the list stepWorld last saw and writes nothing but the
     fact that it was asked. */
  function groundAt(x, run) {
    groundAsked = true;
    var h = liveObs ? heapAt(x, liveObs) : 0;
    return h > 0 ? FLOOR - h : FLOOR;
  }

  /* THE ROOM: the shelves and everything on them at 0.70, and in the
     same depth the mop and the vacuum, standing on the closet floor in
     front of the two ends of the shelves as they do. The standing mop
     SHAKES while the real one is on its way and is GONE while it is out:
     there is one mop. */
  function drawBackdrop(ctx, scroll, obstacles, run) {
    seenObs = obstacles || null; seenRun = run || null;
    tileX(ctx, T.back.canvas, scroll * PAR, CEIL);
    var S = stateOf(run), ph = S ? S.mop.ph : 0, off = wrap(scroll * PAR, LAP), x;
    /* the vacuum has seen the mop come in before. While the mop is eating
       it gives one start, and says so */
    var jolt = ph === 3 && S.mop.t < 0.9 ? Math.round(Math.abs(Math.sin(S.mop.t * 14)) * 3 * (1 - S.mop.t / 0.9)) : 0;
    for (x = VAC_U - off - LAP; x < VW; x += LAP) {
      if (x <= -40) continue;
      ctx.drawImage(T.vac.canvas, Math.round(x), FLOOR - 131 - jolt);
      if (ph === 3 && S.mop.t < 1.4) Font.draw(ctx, '!', Math.round(x) + 9, FLOOR - 150 - jolt, { scale: 2, colour: P.gloss, outline: P.outline });
    }
    if (ph < 2) for (x = MOP_U - off - LAP; x < VW; x += LAP) {
      if (x <= -34) continue;
      var mx = Math.round(x);
      if (ph === 1) mx += Math.round(Math.sin(S.mop.t * 46) * (1 + S.mop.t));
      ctx.drawImage(T.mopStood.canvas, mx, FLOOR - 137);
    }
    /* THE LIGHT: the hall's warm lamp falling in through the doorway and
       the dark closing round the frame's edges - over the room only, so
       everything in the lane is painted after it and stands in front */
    if (HallBath.warmLight) HallBath.warmLight(ctx, 1.2);
  }
  function drawCeiling(ctx, scroll) { tileX(ctx, T.lid.canvas, scroll, 0); }

  /* one mound: the top rows of the jumble, from its own place in it - in
     one piece where the heap is level, column by column where it slopes
     to a lower neighbour */
  var drawSides = [0, 0, 0];
  function drawMound(ctx, m, obs) {
    var h = Math.round(m.hgt);
    if (h <= 0) return;
    var x = Math.round(m.x);
    if (x > VW || x + MW < 0) return;
    var sx = wrap(m.u + Math.round(m.slide), JW), w1 = Math.min(MW, JW - sx), sd = sidesOf(m, obs, drawSides), i;
    if (sd[1] >= h && sd[2] >= h) {
      ctx.drawImage(T.jumble.canvas, sx, 0, w1, h, x, FLOOR - h, w1, h);
      if (w1 < MW) ctx.drawImage(T.jumble.canvas, 0, 0, MW - w1, h, x + w1, FLOOR - h, MW - w1, h);
      return;
    }
    for (i = 0; i < MW; i++) {
      var b = slopeAt(h, sd[1], sd[2], i);
      if (b > 0) ctx.drawImage(T.jumble.canvas, (sx + i) % JW, 0, 1, b, x + i, FLOOR - b, 1, b);
    }
  }
  /* THE FLOOR: the heap first (over the stacks' feet and whatever is
     falling into it), then the oak, then the oak's own soft edge. */
  function drawFloor(ctx, scroll) {
    var i;
    if (seenObs) for (i = 0; i < seenObs.length; i++) if (seenObs[i].mound) drawMound(ctx, seenObs[i], seenObs);
    tileX(ctx, T.floor.canvas, scroll, FLOOR);
    ctx.drawImage(T.floorShade.canvas, 0, FLOOR);
  }

  /* THE CALM CLOSET, for a menu: the room as it is in play, nothing
     falling, the mop on its hook. A pure function of scroll. */
  function drawMenuBackdrop(ctx, scroll) {
    drawBackdrop(ctx, scroll, null, null);
    drawCeiling(ctx, scroll);
    seenObs = null;
    drawFloor(ctx, scroll);
  }

  /* ---------------------------------------------------------- the stacks */
  function drawPillar(ctx, ob) {
    var x = Math.round(ob.x), top = ob.gapY, bot = ob.gapY + ob.gapH;   /* live: Alpha moves them */
    if (x > VW + 8 || x + 42 < -8) return;
    var th = Math.min(COL_H, top - 9 - CEIL), bh = Math.min(COL_H, FLOOR - (bot + 9));
    if (th > 0) {
      ctx.drawImage(T.col[ob.hang || 3].canvas, 0, COL_H - th, 34, th, x, CEIL, 34, th);
      Tint.rect(ctx, x + 34, CEIL, 7, th, P.void, 5); Tint.rect(ctx, x + 1, CEIL, 1, th, P.gloss, 5);
    }
    ctx.drawImage(T.cap[ob.capT || 3].canvas, x - 4, top - 9);
    ctx.drawImage(T.cap[ob.capB || 0].canvas, x - 4, bot);
    if (bh > 0) {
      ctx.drawImage(T.col[ob.v || 0].canvas, 0, colOff(ob), 34, bh, x, bot + 9, 34, bh);
      Tint.rect(ctx, x + 34, bot + 9, 7, bh, P.void, 5); Tint.rect(ctx, x + 1, bot + 9, 1, bh, P.gloss, 5);
    }
  }

  /* ---------------------------------------------------- what falls */

  function kindOf(ob) {
    if (ob.gold) return 'gold';
    if (ob.spicy) return 'sun';
    if (ob.sour) return 'sour';
    return 'plain';
  }
  function frameOf(ob) {
    var set = ob.kind === GAME ? T.game[ob.tint || 0] : (T.thing[ob.kind] || T.thing[0]);
    return set[Math.floor(wrap(ob.spin || 0, TAU) / TAU * 4) % 4];
  }
  function sheetOf(ob) {
    var k = kindOf(ob);
    return k === 'gold' ? T.goldPawn : (k === 'sun' ? T.sun : (k === 'sour' ? T.sour : frameOf(ob)));
  }
  /* an avalanche piece that has not let go yet */
  function peeking(ob) { return ob.av && ob.avT < ob.avAt; }

  /* THINGS COME OFF THE TOP SHELF, NOT THROUGH IT: what falls is drawn in
     front of the board's white edge, and cut only at LIP - the row its
     load lies on - so it is seen leaving the shelf. */
  var LIP = 8;
  function blitBelow(ctx, cv, x, y, line) {
    var cut = Math.max(0, line - y);
    if (cut >= cv.height) return;
    ctx.drawImage(cv, 0, cut, cv.width, cv.height - cut, x, y + cut, cv.width, cv.height - cut);
  }

  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), s = sheetOf(ob), k = kindOf(ob), i;
    if (peeking(ob)) {
      if (ob.avT < ob.show) return;
      /* it wobbles on the edge, faster as it goes, and dust sifts off the
         shelf either side of it */
      var near = ob.avT > ob.avAt - 0.45;
      var wob = Math.round(Math.sin(ob.avT * (near ? 52 : 26) + ob.ph) * (near ? 1.6 : 1));
      /* it works its way out of the shelf's load and over the front edge:
         drawn in FRONT of the board, never through it */
      var out = clamp((ob.avT - ob.show) / 0.2, 0, 1);
      blitBelow(ctx, s.canvas, x - (s.w >> 1) + wob, y - (s.h >> 1) - Math.round((1 - out) * s.h), LIP);
      for (i = 0; i < 3; i++) {
        var dy = wrap(ob.avT * 38 + i * 9 + ob.ph * 4, 28);
        Tint.rect(ctx, x - 6 + i * 6, CEIL + Math.round(dy), 1, 1 + (i & 1), P.dust, Math.round(13 * (1 - dy / 28)));
      }
      return;
    }
    if (k === 'plain' && ob.kind === GAUZE && !ob.av) {
      /* the gauze unrolls behind it: a ribbon, nothing more */
      var len = Math.min(34, y - 5 - CEIL);
      ctx.fillStyle = P.white;
      for (i = 0; i < len; i++) ctx.fillRect(x + Math.round(Math.sin((y - i) * 0.22 + (ob.age || 0) * 7) * 2), y - 5 - i, 1, 1);
    }
    if (ob.av) {
      /* an avalanche piece comes down FAST: two lines of air over it */
      Tint.rect(ctx, x - 2, Math.max(CEIL, y - (s.h >> 1) - 9), 1, Math.min(8, y - (s.h >> 1) - CEIL), P.gloss, 7);
      Tint.rect(ctx, x + 2, Math.max(CEIL, y - (s.h >> 1) - 6), 1, Math.min(5, y - (s.h >> 1) - CEIL), P.gloss, 5);
    }
    /* a thing shed on its own tips off the shelf's front edge too */
    var young = ob.av || ob.age === undefined ? 1 : clamp(ob.age / 0.25, 0, 1), ga = ctx.globalAlpha;
    if (young < 1) ctx.globalAlpha = ga * young;
    blitBelow(ctx, s.canvas, x - (s.w >> 1), y - (s.h >> 1), LIP);
    ctx.globalAlpha = ga;
    if (k === 'gold') {
      var tw = Math.floor((ob.age || 0) * 6) % 4;
      ctx.fillStyle = P.goldLit;
      ctx.fillRect(x - 7 + tw * 4, y - 9 + ((tw * 5) % 11), 1, 1); ctx.fillRect(x + 6 - tw * 3, y + 6 - tw * 3, 1, 1);
    } else if (k === 'sour') {
      /* squeezed: two drips coming off it */
      var dr = wrap((ob.age || 0) * 14, 9);
      Tint.rect(ctx, x - 3, y + 6 + Math.round(dr), 1, 2, P.sourLit, 14 - Math.round(dr)); Tint.rect(ctx, x + 2, y + 6 + Math.round(wrap(dr + 4, 9)), 1, 2, P.sourLit, 10);
    }
  }

  /* where it will come down: a mark on whatever is under it. A peeking
     piece shows its mark too, pulsing - the row of marks on the floor is
     the avalanche's telegraph a second time, at the doodad's own height. */
  function drawDropSpot(ctx, ob) {
    if (ob.broken > 0) return;
    var x = Math.round(ob.x), base = FLOOR - heapAt(ob.x, seenObs);
    if (peeking(ob)) {
      if (ob.avT < ob.show) return;
      var on = Math.floor(ob.avT * 7 + ob.ph) & 1;
      Tint.rect(ctx, x - 7, base - 2, 14, 3, P.red, on ? 12 : 7);
      Tint.rect(ctx, x - 3, base - 4, 6, 2, P.red, on ? 12 : 7);
      return;
    }
    var k = clamp((ob.y - CEIL) / LANE_H, 0, 1), w = 12 - Math.round(5 * k);
    Tint.rect(ctx, x - (w >> 1), base - 1, w, 2, P.void, 5 + Math.round(9 * k));
  }

  /* WHAT IS LEFT: the thing lying where it stopped, on the heap's top or
     the boards, and whatever it burst into. A game box throws its pawns
     and a die; a bottle its pills; the gauze rolls out. Timed off
     `broken`, which only the engine counts down. */
  function drawDropSplat(ctx, ob) {
    var x = Math.round(ob.x), base = FLOOR - heapAt(ob.x, seenObs), k = kindOf(ob), a = ctx.globalAlpha, i;
    var total = ob.splat || SPLAT_TIME, p = clamp(1 - ob.broken / total, 0, 1), fly = Math.min(1, p * 3.2);
    ctx.globalAlpha = a * clamp(ob.broken / 0.4, 0, 1);
    if (ob.av) {
      /* AN AVALANCHE PIECE DOES NOT LIE THERE LOOKING LIKE THE HEAP: what
         is whole in this bay hurts, so what is left of a piece is only
         small change - a pawn, a die, a puff of shelf dust - thrown out
         and gone. The heap itself comes up to the right of it. */
      for (i = 0; i < 3; i++) {
        var ad = (i - 1) * (5 + 9 * fly) + (i === 1 ? 2 : 0), asp = i === 1 ? T.die : T.pawn[((ob.tint || 0) + i) % 4];
        ctx.drawImage(asp.canvas, x + Math.round(ad) - 3, base - asp.h + 2 - Math.round(Math.sin(fly * Math.PI) * (6 + i * 3)));
      }
      Tint.rect(ctx, x - 8 - Math.round(6 * p), base - 3 - Math.round(5 * p), 5, 3, P.dust, Math.round(10 * (1 - p)));
      Tint.rect(ctx, x + 4 + Math.round(6 * p), base - 4 - Math.round(7 * p), 4, 3, P.dust, Math.round(10 * (1 - p)));
      ctx.globalAlpha = a;
      return;
    }
    var s = k === 'plain' ? (ob.kind === GAME ? T.game[ob.tint || 0] : T.thing[ob.kind] || T.thing[0])[ob.kind === PILLS ? 1 : 0] : sheetOf(ob);
    ctx.drawImage(s.canvas, x - (s.w >> 1), base - s.h + 2);
    if (k === 'plain' && ob.kind === GAME) {
      for (i = 0; i < 4; i++) {
        var dir = i < 2 ? -1 : 1, far = (8 + (i % 2) * 9) * fly;
        var sp = i === 3 ? T.die : T.pawn[((ob.tint || 0) + i) % 4];
        ctx.drawImage(sp.canvas, x + Math.round(dir * far) - 3, base - sp.h + 2 - Math.round(Math.sin(fly * Math.PI) * (7 + i * 2)));
      }
    } else if (k === 'plain' && ob.kind === PILLS) {
      ctx.fillStyle = P.white;
      for (i = 0; i < 4; i++) ctx.fillRect(x - 9 - Math.round(fly * (3 + i * 3)), base - 2 - Math.round(Math.sin(fly * Math.PI) * (3 + i)), 2, 2);
    } else if (k === 'plain' && ob.kind === GAUZE) {
      ctx.fillStyle = P.white; ctx.fillRect(x + 4, base - 2, Math.round(16 * fly), 2);
      ctx.fillStyle = P.whiteShade; ctx.fillRect(x + 4, base - 1, Math.round(16 * fly), 1);
    }
    ctx.globalAlpha = a;
  }

  /* --------------------------------------------------- the spare life */
  function boonBob(ob) { return Math.sin((ob.age || 0) * 2 + ob.phase) > 0.35 ? -1 : 0; }
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    var x = Math.round(ob.x + ob.dx), y = Math.round(ob.y + ob.dy) + boonBob(ob), i;
    if (!ob.held) Tint.rect(ctx, Math.round(ob.x) - 9, Math.round(ob.y) + 7, 18, 2, P.void, 7);
    /* THE GLOW SAYS SPARE LIFE: the jade every spare life wears */
    var pulse = 0.8 + 0.2 * Math.sin(ob.phase + (ob.age || 0) * 2.6), r = Math.round(20 + pulse * 6);
    var g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')');
    g.addColorStop(0.6, 'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(47,107,98,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, Math.max(CEIL, y - r), r * 2, y + r - Math.max(CEIL, y - r));
    ctx.drawImage(T.kit.canvas, x - 10, y - 8);
    for (i = 0; i < 3; i++) {
      var k = wrap(ob.phase * 0.22 + (ob.age || 0) * 0.3 + i * 0.34, 1);
      ctx.fillStyle = i === 1 ? P.gloss : P.lifePale;
      ctx.fillRect(x - 7 + i * 7, y - 11 - Math.round(k * 10), 1, 1);
    }
  }
  function drawLitter(ctx, ob) {
    var s = T.litter[ob.kind] || T.litter[0];
    ctx.drawImage(s.canvas, Math.round(ob.x) - (s.w >> 1), FLOOR - Math.round(ob.hy || 0) - s.h + 2);
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'litter') drawLitter(ctx, ob);
    else if (ob.type === 'boon') drawBoon(ctx, ob);
    /* a mound is painted by drawFloor, under the oak's edge */
  }

  /* ============================================================= THE MOP

     The Dining Room's wet-vac, the very one: the Floor bay's own baked
     head and body (Floor.tiles) in the Floor bay's own pigments, stood up
     and drawn the way that bay draws it - the leaning body, the tank that
     fills, the handle on up to the lid, the roller turning behind its
     window. Phased off M.t alone, which only stepWorld advances, so it
     holds still under a pause. It is never lethal: it has no box. */
  var HEAD_W = 64, LEAN = 11, LEAN_K = 10, BODY_H = 116, TANK_T = 54, TANK_B = 100;
  function leanAt(row) { return LEAN - Math.floor((BODY_H - 1 - row) / LEAN_K); }

  /* THE AVALANCHE'S TELEGRAPH, in the lane itself: danger hanging off the
     lid everywhere something is about to fall, and the one slot left
     clear - two dashed lines running down its edges and a bright strip on
     whatever is under it. It fades the moment the pieces let go: by then
     the pieces themselves are the picture. */
  function drawCurtain(ctx, slot, sw, t, at, floorY) {
    var k = t < at ? 1 : 1 - (t - at) / 0.3, i, y;
    if (k <= 0) return;
    var beat = t > at - 0.5 ? (Math.floor(t * 14) & 1) : (Math.floor(t * 6) & 1);
    var l = Math.round(slot - sw / 2), r = Math.round(slot + sw / 2), x0 = AV_X0 - 14, x1 = AV_X1 + 14;
    for (i = 0; i < 3; i++) {
      var st = Math.round((6 - i * 2 + beat * 2) * k);
      if (st <= 0) continue;
      Tint.rect(ctx, x0, CEIL + i * 10, l - x0, 10, P.red, st);
      Tint.rect(ctx, r, CEIL + i * 10, x1 - r, 10, P.red, st);
    }
    /* the slot: a column of clear, lit air */
    Tint.rect(ctx, l, CEIL, r - l, floorY - CEIL, '#ffe9b0', Math.round((3 + beat) * k));
    /* and three chevrons marching down it to the lit strip: HERE */
    for (i = 0; i < 3; i++) {
      var cy = floorY - 30 + i * 9 + (Math.floor(t * 8) % 3), cx = (l + r) >> 1;
      for (y = 0; y < 4; y++) Tint.rect(ctx, cx - 4 + y, cy + y, 9 - y * 2, 1, P.gloss, Math.round((6 + i * 3) * k));
    }
    var off = Math.floor(t * 30) % 8;
    for (y = CEIL - 8 + off; y < floorY; y += 8) {
      var y0 = Math.max(CEIL, y), hh = Math.min(4, floorY - y0, y + 4 - y0);
      if (hh <= 0) continue;
      Tint.rect(ctx, l, y0, 2, hh, P.gloss, Math.round(13 * k)); Tint.rect(ctx, r - 2, y0, 2, hh, P.gloss, Math.round(13 * k));
    }
    Tint.rect(ctx, l, floorY - 4, r - l, 4, '#fff3c9', Math.round((11 + beat * 4) * k));
  }

  function drawOverlay(ctx, obstacles, run) {
    var S = stateOf(run);
    if (S && S.wave) {
      var W = S.wave;
      drawCurtain(ctx, W.slot, W.sw, W.t, AV_TELE, FLOOR - heapAt(W.slot, obstacles));
      if (W.second && W.t > AV_TELE + 0.3) drawCurtain(ctx, W.slot2, W.sw, W.t, AV_TELE + AV_SECOND, FLOOR - heapAt(W.slot2, obstacles));
    }
    if (!S || S.mop.ph < 2) return;
    var M = S.mop, FT = Floor.tiles, F = Floor.P, face = Math.round(M.face), i, y;
    if (!FT || !FT.mopHead) return;

    /* what the roller is dragging in: streaks along the boards, and a
       few of the heap's own pawns and dice going into the mouth */
    if (M.ph === 3) {
      for (i = 0; i < 6; i++) {
        var k = wrap(M.t * 1.5 + i * 0.17, 1), sx = face + 4 + Math.round((1 - k) * 150);
        Tint.rect(ctx, sx, FLOOR - 3 - i * 4, 10 + i * 2, 1, P.dust, Math.round(10 * k));
      }
      for (i = 0; i < 5; i++) {
        var q = wrap(M.t * 1.1 + i * 0.21, 1), sp = i === 2 ? T.die : T.pawn[i % 4];
        ctx.drawImage(sp.canvas, face + 2 + Math.round((1 - q) * (1 - q) * 170), FLOOR - 9 - Math.round(Math.sin(q * 9 + i) * 3) - Math.round((1 - q) * 14));
      }
    }

    /* ITS ARRIVAL: a wake of shelf dust thrown out ahead of the head as it
       rolls in, and when the last of the heap has gone down, one puff out
       of the top of the tank */
    if (M.ph === 2) {
      for (i = 0; i < 7; i++) {
        var wk = wrap(M.t * 2.6 + i * 0.143, 1);
        Tint.rect(ctx, face + 2 + Math.round(wk * 34), FLOOR - 4 - Math.round(wk * (6 + i * 3)), 4 + (i & 1) * 2, 3, P.dust, Math.round(12 * (1 - wk)));
      }
    } else if (M.ph === 4) {
      var bp = M.t / MOP_STAY;
      for (i = 0; i < 3; i++) Tint.rect(ctx, face - 40 + i * 7 - Math.round(bp * 5), FLOOR - 150 - Math.round(bp * (14 + i * 5)), 5 - i, 4 - i, P.gloss, Math.round(11 * (1 - bp)));
    }

    /* THE BODY, leaning back, and the water in its tank */
    var bx = face - 38 - LEAN, by = FLOOR - 146;
    ctx.drawImage(FT.mopBody.canvas, bx, by);
    var level = 8 + Math.round(36 * M.fill), slosh = Math.floor(M.t / 0.3) % 2;
    ctx.fillStyle = F.mopWater;
    for (y = TANK_B - 2; y > TANK_B - 2 - level; y--) ctx.fillRect(bx + leanAt(y) + 2, by + y, 31, 1);
    var sy = by + TANK_B - 2 - level;
    ctx.fillStyle = F.mopWaterLit;
    for (i = 0; i < 31; i++) {
      var ly = sy + ((i >= 6 && i <= 12) ? (slosh ? 1 : -1) : ((i >= 20 && i <= 26) ? (slosh ? -1 : 1) : 0)), lr = ly - by;
      if (lr >= TANK_T + 1) ctx.fillRect(bx + leanAt(lr) + 2 + i, ly, 1, 1);
    }
    /* what it ate, floating: game pieces, by their colours */
    var specks = M.fill > 0.7 ? 7 : (M.fill > 0.3 ? 4 : (M.fill > 0.05 ? 2 : 0));
    for (i = 0; i < specks; i++) {
      var h = hash(i * 7919 + 31), srow = TANK_B - 4 - (h % Math.max(1, level - 3));
      ctx.fillStyle = P.pawn[(h >>> 5) & 3];
      ctx.fillRect(bx + leanAt(srow) + 4 + ((h >>> 9) % 25), by + srow, 2, 2);
    }
    ctx.fillStyle = F.mopTankLit;
    for (y = TANK_T + 2; y < TANK_B - 2; y++) if (y <= TANK_T + 14 || y >= TANK_B - 12) ctx.fillRect(bx + leanAt(y) + 5, by + y, 1, 1);

    /* THE TANK IS CLEAR LIME PLASTIC at its top, as the machine's is: a
       wash of the grip's green over the upper third, whatever is in it */
    for (y = TANK_T + 1; y < TANK_T + 15; y++) Tint.rect(ctx, bx + leanAt(y) + 2, by + y, 31, 1, F.mopGreen, y < TANK_T + 3 ? 9 : 4);
    /* and where the maker's badge was, the doodad */
    mark(ctx, bx + leanAt(49) + 15, by + 48);

    /* THE HANDLE, ALL OF IT: the white pole, and at the top of it - under
       the top shelf, in the frame - the lime loop of the grip with its
       trigger, which is how anybody knows this machine across a room. The
       black cord hangs slack down the back of the pole to its cleat on
       the body. */
    var HT = FLOOR - 188, GH = 20, hx = 0, CB = by + 24;
    for (y = HT + 2; y <= CB; y++) {
      var back = y < by ? bx + leanAt(0) + 10 - Math.floor((by - y) / LEAN_K) : bx + leanAt(y - by) + 1;
      var cx0 = back - 2 - Math.round(Math.sin((y - HT - 2) / (CB - HT - 2) * Math.PI) * 7);
      ctx.fillStyle = P.outline; ctx.fillRect(cx0 - 1, y, 4, 1);
      ctx.fillStyle = '#26262c'; ctx.fillRect(cx0, y, 2, 1);
    }
    ctx.fillStyle = P.outline; ctx.fillRect(bx + leanAt(24) - 2, CB - 1, 5, 4);
    ctx.fillStyle = F.mopGrey; ctx.fillRect(bx + leanAt(24) - 1, CB, 3, 2);
    for (y = by - 1; y >= HT; y--) {
      hx = bx + leanAt(0) + 10 - Math.floor((by - y) / LEAN_K);
      ctx.fillStyle = P.outline; ctx.fillRect(hx, y, 7, 1);
      ctx.fillStyle = F.mopWhite; ctx.fillRect(hx + 1, y, 3, 1);
      ctx.fillStyle = F.mopWhiteShade; ctx.fillRect(hx + 4, y, 2, 1);
    }
    var gx = hx - 3, gy = HT - GH;
    ctx.fillStyle = P.outline;
    ctx.fillRect(gx - 1, gy - 1, 15, 5); ctx.fillRect(gx - 1, gy + GH - 4, 15, 5);
    ctx.fillRect(gx - 1, gy - 1, 5, GH + 2); ctx.fillRect(gx + 9, gy - 1, 5, GH + 2);
    ctx.fillStyle = F.mopGreen;
    ctx.fillRect(gx, gy, 13, 3); ctx.fillRect(gx, gy, 3, GH); ctx.fillRect(gx + 10, gy, 3, GH);
    ctx.fillStyle = F.mopGreenDeep;
    ctx.fillRect(gx, gy + GH - 3, 13, 3); ctx.fillRect(gx + 12, gy + 1, 1, GH - 1);
    ctx.fillStyle = F.mopGreenLit;
    ctx.fillRect(gx, gy, 12, 1); ctx.fillRect(gx, gy, 1, GH - 3);
    /* the trigger, inside the loop */
    ctx.fillStyle = P.outline; ctx.fillRect(gx + 4, gy + 4, 3, 4);
    ctx.fillStyle = F.mopGrey; ctx.fillRect(gx + 4, gy + 4, 2, 3);

    /* its contact shadow, then THE HEAD, the roller racing while it eats */
    Tint.rect(ctx, face - 60, FLOOR + 2, 62, 3, P.void, 6);
    var fr = Math.floor(M.t * (M.ph === 3 || M.ph === 2 ? 18 : 8)) % 3;
    ctx.drawImage(FT.mopHead[fr].canvas, face - HEAD_W, FLOOR - 30);

    /* A STACK IS NEVER HIDDEN BEHIND THE MOP: the doodad stands right at
       its face, and a plank going by him goes by the mop too. Whatever
       stack overlaps the machine is painted again, in front of it. */
    for (i = 0; i < obstacles.length; i++) {
      if (obstacles[i].type === 'pillar' && obstacles[i].x - 4 < face + 2 && obstacles[i].x + 38 > face - 110) drawPillar(ctx, obstacles[i]);
    }
  }

  /* ============================================================ THE DOORS

     The two bifold doors: shut over the whole screen as a run is called,
     folding away to the edges as GET READY begins, folding shut again
     over the results. Presentation only - `door` is stepped by stepScreen
     (never under a pause) and read by drawFront. */
  var door = { k: 0, to: 0, hold: 0, was: '' };
  function stepScreen(dt, state, run) {
    if (state !== door.was) {
      if (state === 'ready') { door.k = 1; door.to = 0; door.hold = 0.3; if (run && run.ledger) run.ledger.cry = 'closet.fold'; }
      else if (state === 'dead') { door.to = 1; door.hold = 0.5; }
      door.was = state;
    }
    if (door.hold > 0) { door.hold -= dt; if (door.hold <= 0 && door.to === 1 && run && run.ledger) run.ledger.cry = 'closet.fold'; return; }
    if (door.k !== door.to) door.k = approach(door.k, door.to, dt / 0.75);
  }
  function drawFront(ctx, run, state) {
    if (door.k <= 0.01) return;
    var k = HallBath.ease(door.k), w = Math.round(120 * k), side, i;
    if (w < 2) return;
    for (side = 0; side < 2; side++) {
      ctx.save();
      if (side) { ctx.translate(VW, 0); ctx.scale(-1, 1); }
      for (i = 0; i < 2; i++) {
        ctx.drawImage(T.door[i].canvas, 0, 0, 120, VH, i * w, 0, w, VH);
        /* the fold: one leaf turns from the light, the other into it */
        if (k < 0.98) Tint.rect(ctx, i * w, 0, w, VH, P.void, Math.round((i ? 2 : 6) * (1 - k)));
      }
      Tint.rect(ctx, 2 * w, 0, 4, VH, P.void, 5);
      ctx.restore();
    }
  }

  /* ========================================================= GENERATION */

  /* A STACK. Standing: games, jugs or paper towels (v) under a lid
     (capB); hanging: bins under the swab box, or boxes of bags under a
     purple one. And THE HEAP'S FIRST RULE lives here: the engine hands in
     a gap somewhere in the whole lane, and it is MAPPED into the lane
     that is left - from a shorter hanging stack at the top (LID_STUB)
     down to CLEAR above the heap as it stands at this moment. Mapped, not
     clamped: a clamp sent every gap to the same row and made the deepest
     heap a straight corridor, the easiest stretch of the bay. This way
     the course still weaves, in less room, with the pile right under it.
     The engine's own walk goes on underneath, untouched; with no heap the
     map is the identity. */
  function makePillar(x, gapY, gapH, run) {
    var S = stateOf(run), gy = Math.round(gapY), gh = Math.round(gapH);
    if (S && S.H > 0) {
      var deep = Math.min(1, S.H / 28), lo0 = CEIL + 34, hi0 = FLOOR - 34 - gh;
      var lo = lo0 - Math.round((34 - LID_STUB) * deep);
      var hi = Math.max(lo, FLOOR - S.H - Math.round(34 - (34 - CLEAR) * deep) - gh);
      gy = Math.round(lo + clamp((gapY - lo0) / Math.max(1, hi0 - lo0), 0, 1) * (hi - lo));
      tallyN.clamped++;
    }
    var v = randInt(0, 2), hang = chance(0.6) ? 3 : 4;
    return { type: 'pillar', x: x, w: 34, gapY: gy, gapH: gh, scored: false,
             v: v, capB: v === 1 ? randInt(1, 2) : randInt(0, 2), hang: hang, capT: hang };
  }

  /* NO SPIKES OF THE ENGINE'S ASKING (the tune's gate is shut): the heap's
     mounds are born by stepWorld. The contract's maker answers anyway,
     with nothing that draws or kills. */
  function makeSpikes(x, side, count, maxLen, run) {
    return { type: 'spike', x: Math.round(x), side: 'floor', w: 1, spikes: [] };
  }

  /* one mound of the heap: a floor-side spike a spare life does not clear
     (`keep`: the heap is the floor). Every changing field is a number
     from birth, for Buster's tape. `u` is its place in the jumble. */
  function makeMound(x, n, h) {
    return { type: 'spike', side: 'floor', mound: true, keep: true, x: x, w: MW,
             u: wrap(n, 4) * MW, hgt: h, hTo: h, slide: 0, spikes: [] };
  }

  var BURST = [[P.sponge, P.scrub], [P.gloss, P.white], [P.white, P.red], [P.white, P.red], [P.blueLit, P.blue], [P.blackLit, P.black],
               [P.gloss, P.white], [P.white, P.blue], [P.white, P.yellow]];
  var GOLD_P = 0.03;
  /* ONE MAKER for everything the lid sheds one at a time. The sunscreen
     (hot) comes in as `spicy`; the squeezed sponge (sour) is the engine's
     flag, set after this returns, and is dressed by kindOf on every draw;
     the golden pawn is rolled HERE (never on a hot drop, never when Crow
     asked for a plain one, always when he asked for gold). */
  function makeDrop(x, spicy, fall, run, want) {
    var gold = want === 'gold' || (!spicy && want !== 'plain' && chance(GOLD_P));
    var roll = rand(0, 1), kind = roll < 0.30 ? SPONGE : (roll < 0.50 ? GAUZE : (roll < 0.70 ? PILLS : (roll < 0.90 ? GAME : FOIL)));
    var ob = { type: 'drop', x: x, y: CEIL + 2, vy: fall, w: 12, spicy: !!spicy, gold: gold, broken: 0,
               kind: kind, tint: randInt(0, 3), spin: rand(0, TAU), spinRate: rand(2.4, 4.4) * (chance(0.5) ? -1 : 1),
               av: false, wid: 0, avT: 0, avAt: 0, show: 0, ph: 0, hop: false, landed: false,
               splat: SPLAT_TIME, burst: spicy ? [P.sunLit, P.sun] : (gold ? [P.goldLit, P.gold] : BURST[kind]) };
    if (gold) ob.name = GOLD_NAME;
    return ob;
  }

  /* ONE PIECE OF AN AVALANCHE: a plain drop with a clock. Until avAt it
     peeks under the lid (no box); then it falls. `show` is when it first
     pokes out - the second wave's pieces come out later than the first's. */
  function makePiece(x, kind, wid, show, at) {
    return { type: 'drop', x: x, y: CEIL - 10, vy: AV_V0, w: 12, spicy: false, gold: false, broken: 0,
             kind: kind, tint: randInt(0, 3), spin: randInt(0, 3) * TAU / 4 + 0.05,
             spinRate: rand(3, 6) * (chance(0.5) ? -1 : 1),
             av: true, wid: wid, avT: 0, avAt: at, show: show, ph: rand(0, TAU), hop: false, landed: false,
             splat: 1.3, burst: BURST[kind] };
  }

  function makeLitter(x, run) { return { type: 'litter', x: x, w: 16, kind: randInt(0, 5), hy: 0 }; }

  /* THE MEDICAL KIT, the spare life: it stands on the heap's top, and
     stepWorld keeps it there as the heap comes and goes. */
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 12, w: 18, dx: 0, dy: 0, taken: false, phase: rand(0, TAU),
             hy: 0, name: BOON_NAME, burst: [P.white, P.kitLit, P.lifePale, P.lifeJade] };
  }

  /* ============================================================ PHYSICS */

  function halfH(ob) { return (sheetOf(ob).h - (kindOf(ob) === 'plain' ? 2 : 4)) / 2; }

  /* CLONE-SAFE (Pepper steps copies of these a second ahead): dice only
     through rand/chance, writes only the drop handed in and plain keys of
     the ledger, no module state, no sound but ledger.cry. Motion is
     incremental, so Gerald and Pickle may move a drop from outside.

     Everything lands on the heap's top, or on the boards if there is no
     heap there, and STOPS there (`pop`): its remains lie where it
     stopped. A sponge bounces once first. */
  function stepDrop(ob, dt, obstacles, run) {
    var L = run.ledger;
    if (ob.av) {
      ob.x += run.speed * dt;                  /* held on the SCREEN: the slot stays where it was shown */
      ob.avT += dt;
      if (ob.avT < ob.avAt) {
        if (ob.avT >= ob.show) {
          var hp = halfH(ob), depth = Math.min(1, (ob.avT - ob.show) / 0.3) * (ob.avT > ob.avAt - 0.85 ? 15 : 6);
          ob.y = CEIL - hp + Math.min(depth, hp * 2 - 2);
        }
        return false;
      }
      if (run.speed > 420 || run.under) { ob.gone = true; return false; }   /* Rocky's wave: it thinks better of it */
    }
    ob.vy += (ob.av ? AV_G : DROP_GRAV) * dt;
    ob.y += ob.vy * dt;
    ob.spin += ob.spinRate * dt;
    var hh = halfH(ob), top = FLOOR - heapAt(ob.x, obstacles) - hh;
    if (ob.y < top) return false;
    ob.y = top;
    if (!ob.av && !ob.hop && ob.kind === SPONGE && !ob.spicy && !ob.gold) {
      ob.hop = true; ob.landed = true; ob.bounced = true; ob.vy = -150;
      if (L && !L.cry) L.cry = 'closet.squish';
      return false;
    }
    ob.pop = true;
    if (L) {
      if (ob.av) { L.hcLand = (L.hcLand || 0) + 1; }
      else if (!L.cry) L.cry = ob.kind === PILLS ? 'closet.rattle' : (ob.kind === SPONGE ? 'closet.squish' : 'thunk');
    }
    return true;
  }

  /* ---------------------------------------------------------- the heap */

  /* how high a mound may stand: the heap's height, but CLEAR under
     the gap of any plank within NEAR of it. NEAR reaches the plank either
     side of an open span, so the heap between two stacks is never higher
     than the lower of their gaps allows: the pile steps UP only behind a
     stack whose gap was made for it, never in open air after a low gap.
     (At 50 px the autopilot left a low gap and met a 56 px wall of games
     a fifth of a second later, eleven times in six minutes.) */
  function allowed(m, obstacles, Hn) {
    var a = Hn;
    for (var i = 0; i < obstacles.length; i++) {
      var p = obstacles[i];
      if (p.type !== 'pillar' || p.x + 38 < m.x - NEAR || p.x - 4 > m.x + MW + NEAR) continue;
      a = Math.min(a, FLOOR - (p.gapY + p.gapH) - CLEAR);
    }
    return Math.max(0, a);
  }

  function freshState() {
    return { t: 0, H: 0, since: 0, atMax: 0, n: 0, slide: 0, mopN: 0,
             avT: 1.0, avN: 0, wave: null, waveId: 0,
             mop: { ph: 0, t: 0, face: MOP_FROM, fill: 0, slurp: 0 }, wallX: -99,
             saidHigher: 0, saidMop: false, saidGone: false, saidTwice: false };
  }

  /* the pieces of one wave: every AV_PITCH across the span but for the
     slot, the two at the slot's edges small ones so the slot is what it
     looks like */
  function spawnWave(run, slot, sw, wid, show, at) {
    var x, n = 0, edge;
    for (edge = 0, x = slot - sw / 2 - 8; x > AV_X0 - 12; x -= AV_PITCH, edge++) {
      run.born.push(makePiece(x, edge ? randInt(0, KINDS - 1) : randInt(0, 2), wid, show + rand(0, 0.2), at + rand(0, AV_STAG))); n++;
    }
    for (edge = 0, x = slot + sw / 2 + 8; x < AV_X1 + 12; x += AV_PITCH, edge++) {
      run.born.push(makePiece(x, edge ? randInt(0, KINDS - 1) : randInt(0, 2), wid, show + rand(0, 0.2), at + rand(0, AV_STAG))); n++;
    }
    tallyN.waves++; tallyN.pieces += n;
  }

  function startAvalanche(S, run, L, ph) {
    var sw = SLOT[ph], lo = AV_X0 + sw / 2, hi = AV_X1 - sw / 2;
    var slot = clamp((run.px || 116) + rand(-REACH[ph], REACH[ph]), lo, hi), second = ph === 2, slot2 = -1;
    S.waveId += 2;
    spawnWave(run, slot, sw, S.waveId, 0, AV_TELE);
    if (second) {
      /* the second wave's slot is next door: a short step, taken once
         the first wave's edge has gone by */
      slot2 = slot + (slot > (lo + hi) / 2 ? -1 : 1) * rand(40, 58);
      slot2 = clamp(slot2, lo, hi);
      spawnWave(run, slot2, sw, S.waveId + 1, 0.55, AV_TELE + AV_SECOND);
    }
    S.wave = { t: 0, id: S.waveId, slot: slot, slot2: slot2, sw: sw, second: second, let1: false, let2: false,
               hit1: false, hit2: false, land1: 0, end: AV_TELE + AV_STAG + 1.1 + (second ? AV_SECOND : 0) };
    L.hcLand = 0;
    L.cry = 'closet.creak';
    if (second && !S.saidTwice) { S.saidTwice = true; L.warn = 'twice'; }
    else if (S.avN < 2) L.warn = 'aval';
    S.avN++; tallyN.avalanches++;
  }

  /* a wave has come down: the noise, the shake, and - if enough of it
     really landed - one more shelf-load on the heap */
  function crash(S, run, L, obstacles, wid, hmax) {
    var i, n = 0;
    for (i = 0; i < obstacles.length; i++) if (obstacles[i].av && obstacles[i].wid === wid && !obstacles[i].gone) n++;
    L.cry = 'closet.crash'; L.shake = 3;
    tallyN.crashes++; tallyN.landed += n;
    if (n < AV_MIN_LAND) { tallyN.barren++; return; }
    if (S.H >= hmax) return;
    S.H = Math.min(hmax, S.H + STEP); tallyN.rises++;
    if (S.H > tallyN.maxH) tallyN.maxH = S.H;
    for (i = 0; i < obstacles.length; i++) {
      var m = obstacles[i];
      if (!m.mound || m.x < GROW_X) continue;
      var a = allowed(m, obstacles, S.H);
      if (a < S.H) tallyN.dipped++;
      if (a > m.hTo) m.hTo = a;
    }
    if (S.saidHigher < 2) { S.saidHigher++; L.warn = 'higher'; }
  }

  function stepWave(S, dt, obstacles, run, L, hmax) {
    var W = S.wave;
    W.t += dt;
    hintX = (W.second && W.t > AV_TELE + 0.7) ? W.slot2 : W.slot;
    if (!W.let1 && W.t >= AV_TELE) { W.let1 = true; if (!L.cry) L.cry = 'closet.drop'; }
    if (W.second && !W.let2 && W.t >= AV_TELE + AV_SECOND) { W.let2 = true; W.land1 = L.hcLand || 0; if (!L.cry) L.cry = 'closet.drop'; }
    if (!W.hit1 && (L.hcLand || 0) > 0) { W.hit1 = true; crash(S, run, L, obstacles, W.id, hmax); }
    if (W.second && W.let2 && !W.hit2 && W.t > AV_TELE + AV_SECOND + 0.4 && (L.hcLand || 0) > W.land1) {
      W.hit2 = true; crash(S, run, L, obstacles, W.id + 1, hmax);
    }
    if (W.t >= W.end) { S.wave = null; L.hcLand = 0; hintX = 116; }
  }

  /* ----------------------------------------------------------- the mop

     ph 1: it is coming (the whirr; the one on the hook shakes).
     ph 2: it rolls in to MOP_PARK. ph 3: it eats the heap. ph 4: a beat.
     ph 5: it backs out. ledger.wall follows its face, POLITELY: never
     within MOP_POLITE of a plank that is beside or ahead of the doodad,
     and never jumping forward faster than 90 px/s - a wall, not a shove
     into a stack. */
  function stepMop(S, dt, obstacles, run, L) {
    var M = S.mop, i, any;
    if (!M.ph) { L.wall = 0; return; }
    M.t += dt;
    if (M.ph === 1) {
      if (M.t >= MOP_TELE) { M.ph = 2; M.t = 0; M.face = MOP_FROM; }
    } else if (M.ph === 2) {
      var k = clamp(M.t / MOP_ROLL, 0, 1);
      M.face = MOP_FROM + (MOP_PARK - MOP_FROM) * easeOutCubic(k);
      if (k >= 1) {
        M.ph = 3; M.t = 0; M.face = MOP_PARK; M.slurp = 0;
        L.cry = 'thud'; L.shake = 2;
        S.H = 0; S.since = 0; S.atMax = 0;
        for (i = 0; i < obstacles.length; i++) if (obstacles[i].mound) obstacles[i].hTo = 0;
      }
    } else if (M.ph === 3) {
      S.slide += 130 * dt;
      M.fill = Math.min(1, M.fill + dt / 2.4);
      M.slurp -= dt;
      if (M.slurp <= 0 && !L.cry) { M.slurp = 0.42; L.cry = 'closet.slurp'; }
      for (any = false, i = 0; i < obstacles.length; i++) if (obstacles[i].mound && obstacles[i].hgt > 0 && obstacles[i].x < VW) any = true;
      if (!any && M.t > 1.0) {
        M.ph = 4; M.t = 0; S.mopN++; tallyN.mopped++;
        /* it missed one: a single pawn left standing on the boards */
        run.born.push({ type: 'litter', x: M.face + 16, w: 16, kind: (S.mopN * 3) % 6 === 2 ? 0 : 4, hy: 0 });
        L.cry = 'closet.gone';
        if (!S.saidGone) { S.saidGone = true; L.warn = 'gone'; }
      }
    } else if (M.ph === 4) {
      if (M.t >= MOP_STAY) { M.ph = 5; M.t = 0; }
    } else {
      var o = clamp(M.t / MOP_OUT, 0, 1);
      M.face = MOP_PARK + (MOP_FROM - MOP_PARK) * easeInCubic(o);
      if (o >= 1) { M.ph = 0; M.fill = 0; S.wallX = -99; S.avT = Math.max(S.avT, 5); L.wall = 0; return; }
    }
    var want = M.ph >= 2 ? M.face : -99, hr = run.hr || 11;
    for (i = 0; i < obstacles.length; i++) {
      var p = obstacles[i];
      if (p.type === 'pillar' && p.x + 38 + hr > (run.px || 116) - 2) want = Math.min(want, p.x - 4 - 2 * hr - MOP_POLITE);
    }
    S.wallX = want < S.wallX ? want : Math.min(want, S.wallX + 90 * dt);
    L.wall = S.wallX >= 8 ? S.wallX : 0;
  }

  /* THE ROOM'S OWN STEP, once a play frame: the heap's chain and its
     heights, the avalanche's clock, the mop's. It never splices the list:
     in through run.born only. */
  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, S, i, ob, m;
    if (!L) return;
    liveObs = obstacles;                        /* for groundAt, which is handed no list */
    if (!L.hc) { L.hc = freshState(); L.hcLand = 0; resetTally(); hintX = 116; }
    S = L.hc;
    S.t += dt;
    var score = run.score || 0, ph = score >= AV_DOUBLE ? 2 : (score >= AV_FAST ? 1 : 0);
    /* the first heap of a run tops out at two shelf-loads whatever the
       pace, so the mop's first visit comes at about the twentieth plank */
    var hmax = S.mopN ? H_MAX[ph] : Math.min(H_MAX[ph], FIRST_MAX);

    /* the review sheets' hook: jump to a state */
    if (forced) {
      if (forced === 'aval' || forced === 'double') { if (!S.wave && !S.mop.ph) startAvalanche(S, run, L, forced === 'double' ? 2 : ph); }
      else if (forced === 'mop') { if (!S.mop.ph) { S.mop.ph = 1; S.mop.t = 0; L.cry = 'whirr'; } }
      else if (forced.charAt(0) === 'h') {
        S.H = parseInt(forced.slice(1), 10) || 0;
        for (i = 0; i < obstacles.length; i++) if (obstacles[i].mound) obstacles[i].hgt = obstacles[i].hTo = allowed(obstacles[i], obstacles, S.H);
      }
      forced = '';
    }

    /* THE CHAIN: mounds edge to edge from off the left of the screen to
       well off its right, from the first frame - most of them 0 high and
       nothing at all - so that when the heap rises there is something
       everywhere to rise */
    var re = -1e9;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.mound) {
        if (ob.x + MW > re) re = ob.x + MW;
        ob.slide = S.slide;
        if (ob.hTo > S.H) ob.hTo = S.H;         /* Buster's tape may hand back an older, taller mound: the ledger rules */
        if (ob.hgt < ob.hTo) ob.hgt = Math.min(ob.hTo, ob.hgt + RISE * dt);
        else if (ob.hgt > ob.hTo) ob.hgt = Math.max(ob.hTo, ob.hgt - SINK * dt);
      } else if (ob.type === 'litter') ob.hy = heapAt(ob.x, obstacles);
      else if (ob.type === 'boon' && ob.hy !== undefined && !ob.held && !ob.away) { ob.hy = heapAt(ob.x, obstacles); ob.y = FLOOR - 12 - ob.hy; }
    }
    if (re < -1e8) re = -MW;
    while (re < VW + 260) {
      m = makeMound(re, S.n++, 0);
      m.hgt = m.hTo = allowed(m, obstacles, S.H);
      m.slide = S.slide;
      run.born.push(m);
      re += MW;
    }
    var bucket = Math.min(4, Math.round(S.H / STEP));
    tallyN.secAt[bucket] += dt;

    /* THE AVALANCHE */
    if (S.wave) stepWave(S, dt, obstacles, run, L, hmax);
    else if (score >= AV_AT && !S.mop.ph) {
      S.avT -= dt;
      if (S.avT <= 0) {
        if (!run.grace && !run.under && run.speed < 420) { startAvalanche(S, run, L, ph); S.avT = S.mopN ? AV_EVERY[ph] : FIRST_EVERY; }
        else tallyN.held += dt;
      }
    }

    /* THE MOP: called when the heap has stood at its full height a while,
       or has simply been there too long */
    if (S.H > 0 && !S.mop.ph) {
      S.since += dt;
      if (S.H >= hmax) S.atMax += dt;
      if (!S.wave && (S.atMax >= (S.mopN ? MOP_AFTER_MAX : FIRST_WAIT) || S.since >= MOP_AT_MOST)) {
        S.mop.ph = 1; S.mop.t = 0; tallyN.mops++;
        L.cry = 'whirr';
        if (!S.saidMop) { S.saidMop = true; L.warn = 'mop'; }
      }
    }
    stepMop(S, dt, obstacles, run, L);
    dbg.H = S.H; dbg.wave = S.wave ? S.wave.t : -1; dbg.mop = S.mop.ph;
  }

  /* ===================================================== THE BOXES

     Every lethal pixel has a box and nothing harmless has one: the
     stacks' four; a falling thing's frame; the pouch. THE HEAP is ground
     (groundAt, the line it is drawn to) and has no box - unless the
     engine has never asked for the ground, when it is boxed in 4 px
     strips cut from the jumble's own top edge, as it always was. A
     PEEKING piece, the mop, the doors, the litter: none. */
  function rectsFor(ob, out) {
    var i, k;
    if (ob.type === 'pillar') {
      var topH = ob.gapY - 9 - CEIL, botY = ob.gapY + ob.gapH;
      if (topH > 0) out.push([ob.x, CEIL, 34, topH]);
      out.push([ob.x - 4, ob.gapY - 9, 42, 9]);
      out.push([ob.x - 4, botY, 42, 9]);
      if (FLOOR - (botY + 9) > 0) out.push([ob.x, botY + 9, 34, FLOOR - (botY + 9)]);
    } else if (ob.type === 'spike') {
      if (!ob.mound || groundAsked) return out;  /* ground is not a box: the engine has the heap's line */
      var h = Math.round(ob.hgt);
      if (h <= 0) return out;
      var sx = wrap(ob.u + Math.round(ob.slide), JW), top = T.jtop;
      for (i = 0; i < MW; i += STRIP) {
        var d = 99;
        for (k = 0; k < STRIP; k++) { var tt = top[(sx + i + k) % JW]; if (tt < d) d = tt; }
        if (h - d > 0) out.push([ob.x + i, FLOOR - h + d, STRIP, h - d]);
      }
    } else if (ob.type === 'drop') {
      if (ob.broken > 0 || peeking(ob)) return out;
      var s = sheetOf(ob), w = s.w - 2, hh = s.h - 2;
      if (kindOf(ob) !== 'plain') { w -= 2; hh -= 2; }       /* a gift's bright ring is not its body */
      out.push([Math.round(ob.x) - w / 2, Math.round(ob.y) - hh / 2, w, hh]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 9, ob.y + ob.dy - 7 + boonBob(ob), 18, 14]);
    }
    return out;
  }

  /* ============================================================ THE COVER

     The bay's painters for its card (js/cover.js lays the scene out and
     times it). The closet through its doors: the shelves and his things
     going by behind (the bay's own bake, shrunk to the card once per card
     size), stacks of board games under bins, the heap lying along the
     floor in every other span with things peeking under the lid above it,
     a sponge coming down - and in front of it all the two bifold doors,
     half open at the card's edges. Nothing here rolls a die or changes
     anything but the cache of shrunk tiles. */
  T.cover = {};
  function coverBack(lane) {
    if (T.cover[lane]) return T.cover[lane];
    var k = lane / LANE_H, w = Math.max(8, Math.round(LAP * k)), t = makeCanvas(w, lane);
    t.ctx.imageSmoothingEnabled = true;
    t.ctx.drawImage(T.back.canvas, 0, 0, LAP, LANE_H, 0, 0, w, lane);
    T.cover[lane] = t;
    return t;
  }
  var COVER_BOX = [P.red, P.blue, '#ebe6d6', P.yellow, P.green, '#6a4a9a'];
  var COVER_HEAP = [P.sponge, P.red, P.white, P.blue, P.purple, P.lime, P.amber, P.white];

  var COVER = {
    ink: P.outline,
    halo: { colour: '#fbf6e6', pad: 3, strength: 4 },

    back: function (ctx, S) {
      R(ctx, S.x, S.y, S.w, S.h, P.wall);
      var t = coverBack(S.lane), off = wrap(Math.round(S.s * PAR), t.w);
      for (var x = S.x - off; x < S.x + S.w; x += t.w) ctx.drawImage(t.canvas, x, S.top);
    },

    /* standing: board games lying flat under a red lid; above: clear
       bins, or the purple boxes, standing on a shelf board */
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var ch = Math.max(2, Math.round(9 * S.k)), ov = Math.max(1, Math.round(4 * S.k)), u = Math.max(2, Math.round(10 * S.k)), ry, i = 0;
      Tint.rect(ctx, x + w, y, ov, h, P.void, 5);
      R(ctx, x, y, w, h, P.outline);
      if (end === 'bottom') {
        for (ry = y + ch; ry < y + h; ry += u, i++) {
          R(ctx, x + 1, ry, w - 2, Math.min(u - 1, y + h - ry), COVER_BOX[(p.i * 3 + i * 5 + 60) % 6]);
          if (S.big) R(ctx, x + 3, ry + 1, w - 7, 1, P.white);
        }
        R(ctx, x - ov, y, w + 2 * ov, ch, P.outline); R(ctx, x - ov + 1, y + 1, w + 2 * ov - 2, ch - 2, P.red);
        if (ch >= 4) R(ctx, x, y + 1 + ((ch - 2) >> 1), w - 2, 1, P.white);
        return;
      }
      var boxes = ((p.i % 3) + 3) % 3 === 0;
      u = Math.max(3, Math.round(28 * S.k));
      for (ry = y + h - ch - u, i = 0; ry > y - u; ry -= u, i++) {
        var ty = Math.max(y, ry), th = ry + u - 1 - ty;
        if (th <= 0) continue;
        R(ctx, x + 1, ty, w - 2, th, boxes ? P.purple : '#c3d2d6');
        if (boxes) R(ctx, x + 2, ty + (th >> 1), w - 5, 1, P.white);
        else { R(ctx, x + 2, Math.max(ty, ry + u - 4), w - 4, Math.min(th, 3), [P.sun, P.kit, '#7fd04a'][i % 3]); R(ctx, x + 1, ty, 1, th, P.binLit); }
      }
      R(ctx, x - ov, y + h - ch, w + 2 * ov, ch, P.outline);
      /* the short shelf board the upper stack stands on, and its cleat */
      R(ctx, x - ov + 1, y + h - ch + 1, w + 2 * ov - 2, ch - 2, P.shelf);
      if (ch >= 4) R(ctx, x - ov + 1, y + h - 2, w + 2 * ov - 2, 1, P.cleat);
    },

    /* the top shelf: what lies on it, its white edge, its underside */
    ceiling: function (ctx, S) {
      var h = S.top - S.y, lip = Math.max(1, Math.round(4 * S.k)), un = Math.max(1, Math.round(6 * S.k));
      R(ctx, S.x, S.y, S.w, h, P.wallDeep);
      var rx = S.x + Math.round(wrap(40 * S.k - S.s, S.w + 40)) - 20;
      R(ctx, rx, S.top - un - lip - 2, Math.round(60 * S.k) + 6, 2, P.red);
      R(ctx, S.x, S.top - un - lip, S.w, lip, P.shelf); R(ctx, S.x, S.top - un - lip, S.w, 1, P.shelfLit);
      R(ctx, S.x, S.top - un, S.w, un, P.shelfUnder); R(ctx, S.x, S.top - 1, S.w, 1, P.outline);
    },

    floor: function (ctx, S) {
      R(ctx, S.x, S.floor, S.w, S.y + S.h - S.floor, H.oak);
      R(ctx, S.x, S.floor, S.w, 1, P.shelfLit);
      for (var y = S.floor + 3; y < S.y + S.h; y += 4) R(ctx, S.x, y, S.w, 1, H.oakGrain);
    },

    /* THE HEAP in every other span, and over it the things peeking under
       the lid with their one empty slot in the middle */
    props: function (ctx, S) {
      for (var n = 0; n < S.spans.length; n++) {
        var sp = S.spans[n], w = sp.x1 - sp.x0, i;
        if (sp.i & 1 || w < 6) continue;
        /* the pile: the bay's own jumble, at the card's scale, its place
           in the bake picked off the span so it does not swim */
        var hi = Math.min(Math.round(42 * S.k) + 2, S.floor - sp.line.bottom - 2);
        if (hi > 1) {
          var sw0 = Math.min(JW - 1, Math.round(w / S.k)), sx0 = wrap(sp.i * 131, JW - sw0);
          ctx.drawImage(T.jumble.canvas, sx0, 0, sw0, Math.round(hi / S.k), sp.x0, S.floor - hi, w, hi);
          R(ctx, sp.x0, S.floor - hi, w, 1, P.outline);
        }
        var cnt = Math.max(3, Math.floor(w / Math.max(3, Math.round(9 * S.k)))), mid = cnt >> 1;
        for (i = 0; i < cnt; i++) {
          if (i === mid || (cnt > 4 && i === mid - 1)) continue;
          var px = sp.x0 + Math.round((i + 0.5) * w / cnt), wob = Math.round(Math.sin(S.t * 14 + i * 2 + sp.i));
          var pk = 1 + Math.round(2 * S.k) + (Math.floor(S.t * 3 + i) & 1);
          if (S.top + pk >= sp.line.top) continue;
          R(ctx, px - 2 + wob, S.top, 4, pk + 1, P.outline);
          R(ctx, px - 1 + wob, S.top, 2, pk, COVER_HEAP[hash(sp.i * 13 + i) % 8]);
        }
      }
    },

    /* a sponge, tumbling: yellow with its blue scrub side */
    drop: function (ctx, d, S) {
      var x = d.x, y = d.y, flat = Math.floor(S.t * 5) & 1;
      Tint.rect(ctx, x - 3, S.floor - 1, 7, 2, P.void, 5 + Math.round(8 * d.f));
      if (S.k < 0.2) { R(ctx, x - 2, y - 1, 4, 3, P.outline); R(ctx, x - 1, y - 1, 2, 2, P.sponge); return; }
      if (flat) { R(ctx, x - 4, y - 3, 9, 6, P.outline); R(ctx, x - 3, y - 2, 7, 4, P.sponge); R(ctx, x - 3, y - 2, 7, 1, P.scrub); }
      else { R(ctx, x - 3, y - 4, 6, 9, P.outline); R(ctx, x - 2, y - 3, 4, 7, P.sponge); R(ctx, x - 2, y - 3, 1, 7, P.scrub); }
    },

    /* THE DOORS, half open: a white leaf at each edge of the card, its
       recessed panels, the dark of the fold behind it */
    front: function (ctx, S) {
      var dw = Math.max(4, Math.round(S.w * 0.085)), n = S.big ? 5 : 4, ph = Math.floor((S.h - 4) / n), side, i;
      for (side = 0; side < 2; side++) {
        var x = side ? S.x + S.w - dw : S.x;
        Tint.rect(ctx, side ? x - 2 : x + dw, S.y, 2, S.h, P.void, 6);
        R(ctx, x, S.y, dw, S.h, H.trim);
        R(ctx, side ? x : x + dw - 1, S.y, 1, S.h, H.trimLine);
        for (i = 0; i < n; i++) {
          R(ctx, x + 2, S.y + 3 + i * ph, dw - 4, ph - 3, H.trimShade);
          R(ctx, x + 2, S.y + 3 + i * ph, dw - 4, 1, H.trimLine);
        }
        if (S.big) R(ctx, side ? x + 1 : x + dw - 3, S.y + Math.round(S.h * 0.62), 2, 2, '#8f8a7c');
      }
    }
  };

  /* ============================================================== SOUNDS

     Registered once, at load; played only by the engine, through
     ledger.cry. The mop's own two (`whirr`, `thud`) are the Floor bay's. */
  if (typeof Audio3 !== 'undefined' && Audio3.define) {
    /* a shelf taking a load it does not want */
    Audio3.define('closet.creak', function () {
      Audio3.tone({ from: 210, to: 150, dur: 0.34, type: 'sawtooth', vol: 0.05, attack: 0.05 });
      Audio3.tone({ from: 160, to: 230, dur: 0.3, type: 'sawtooth', vol: 0.045, delay: 0.36, attack: 0.04 });
      Audio3.tone({ from: 240, to: 120, dur: 0.5, type: 'sawtooth', vol: 0.05, delay: 0.7, attack: 0.05 });
      Audio3.noise({ freq: 2600, dur: 0.9, vol: 0.03, q: 3, attack: 0.3 });
    });
    /* it lets go */
    Audio3.define('closet.drop', function () {
      Audio3.noise({ freq: 420, dur: 0.28, vol: 0.16, q: 0.8 });
      Audio3.tone({ from: 300, to: 90, dur: 0.3, type: 'triangle', vol: 0.07 });
    });
    /* a pile of boxes and plastic arriving */
    Audio3.define('closet.crash', function () {
      Audio3.noise({ freq: 520, dur: 0.5, vol: 0.34, q: 0.7 });
      Audio3.tone({ from: 150, to: 52, dur: 0.34, type: 'square', vol: 0.12 });
      Audio3.noise({ freq: 2400, dur: 0.07, vol: 0.2, q: 2, delay: 0.06 });
      Audio3.noise({ freq: 3100, dur: 0.05, vol: 0.16, q: 3, delay: 0.15 });
      Audio3.tone({ from: 620, to: 410, dur: 0.06, type: 'triangle', vol: 0.09, delay: 0.21 });
      Audio3.noise({ freq: 1900, dur: 0.06, vol: 0.12, q: 2, delay: 0.29 });
      Audio3.tone({ from: 480, to: 300, dur: 0.05, type: 'triangle', vol: 0.06, delay: 0.38 });
    });
    /* pills in a bottle */
    Audio3.define('closet.rattle', function () {
      for (var i = 0; i < 6; i++) Audio3.noise({ freq: 3400 - i * 180, dur: 0.028, vol: 0.13 - i * 0.012, q: 4, delay: i * 0.036 });
    });
    /* a wet sponge */
    Audio3.define('closet.squish', function () {
      Audio3.tone({ from: 330, to: 170, dur: 0.1, type: 'sine', vol: 0.12 });
      Audio3.noise({ freq: 700, dur: 0.07, vol: 0.07, q: 1.5, delay: 0.02 });
    });
    /* the bifold doors: the run of the track, the two leaves clapping */
    Audio3.define('closet.fold', function () {
      Audio3.noise({ freq: 760, dur: 0.42, vol: 0.07, q: 1.4, attack: 0.08 });
      Audio3.tone({ from: 230, to: 170, dur: 0.07, type: 'triangle', vol: 0.12, delay: 0.3 });
      Audio3.noise({ freq: 1300, dur: 0.05, vol: 0.12, q: 2, delay: 0.3 });
      Audio3.tone({ from: 200, to: 150, dur: 0.07, type: 'triangle', vol: 0.1, delay: 0.43 });
      Audio3.noise({ freq: 1100, dur: 0.05, vol: 0.1, q: 2, delay: 0.43 });
    });
    /* the roller taking the heap in */
    Audio3.define('closet.slurp', function () {
      Audio3.tone({ from: 130, to: 460, dur: 0.24, type: 'sawtooth', vol: 0.05, attack: 0.03 });
      Audio3.noise({ freq: 1700, dur: 0.22, vol: 0.08, q: 2.4, attack: 0.05 });
      Audio3.noise({ freq: 3000, dur: 0.03, vol: 0.09, q: 4, delay: 0.2 });
    });
    /* the floor is the floor again: four bright steps up */
    Audio3.define('closet.gone', function () {
      var f = [523, 659, 784, 1047];
      for (var i = 0; i < 4; i++) Audio3.tone({ from: f[i], dur: i === 3 ? 0.3 : 0.12, type: 'triangle', vol: 0.1, delay: i * 0.085 });
      Audio3.noise({ freq: 5200, dur: 0.2, vol: 0.03, q: 3, delay: 0.26 });
    });
  }

  /* =============================================================== TUNE

     Every key the engine reads for this bay (js/levels.js takes it whole).
     The squeeze is the heap's, so the gaps themselves stay generous: the
     lane is 148 px at the heap's worst and no gap goes under 84. */
  var TUNE = {
    speedStart: 114, speedMax: 176, speedRamp: 0.84,     /* MASTER 5-4: the Kitchen's middle pace */
    gapStart: 106, gapMin: 84, gapRamp: 0.30,            /* never under 84: the heap takes the rest */
    spacingStart: 228, spacingMin: 186, spacingRamp: 0.44,
    gapDrift: 52,                                         /* the heap's clamp only ever lifts a gap */
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,   /* the mounds are born by the bay itself */
    dropScore: 5,                                         /* single things fall from 5; the avalanche from 9 */
    dropEvery: 1.8, dropEveryMin: 0.9, dropEveryRamp: 0.03,   /* the Counter's rain, and the avalanche on top of it */
    dropAheadMin: 110, dropAheadMax: 220,
    dropFallMin: 4, dropFallMax: 30,
    spicyChance: 0.06,                                    /* the sunscreen */
    sourChance: 0.05,                                     /* the squeezed sponge (gold is rolled by the bay: 3%) */
    boonChance: 0.032, boonGap: 10                        /* the MEDICAL KIT */
  };

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, TUNE: TUNE, tiles: T,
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
    rectsFor: rectsFor, groundAt: groundAt,
    /* for the headless checks, read-only: how often each thing really
       happened this run; a jump to a state ('aval', 'double', 'mop',
       'h28'...); where a pilot should stand */
    tally: function () { var o = {}; for (var k in tallyN) o[k] = tallyN[k]; return o; },
    force: function (what) { forced = what || ''; },
    hint: function () { return hintX; },
    peek: function () { return dbg; },
    LAP: LAP, MW: MW, AV_AT: AV_AT, AV_FAST: AV_FAST, AV_DOUBLE: AV_DOUBLE, H_MAX: H_MAX
  };
})();
