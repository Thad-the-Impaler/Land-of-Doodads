/* ------------------------------------------------------------------
   Land of Doodads - HALL + BATH / THE COAT RACK (5-2)

   The row of black iron hooks over the entry bench, straight on at
   shoulder height. IT IS THE BENCH'S WALL (5-1), the same unit seen
   from the bench's top up to the hooks: the white board with its rail
   of hooks along the top (the LID, and it KILLS), and under it, a hand
   below the hooks to a hand above the bench, HIS MIRROR - the coats
   hang in front of it - with the entry reflected in it: the oak front
   door, the white hall door; the greige wall and its tall wainscot
   between one unit and the next; and underfoot the bench's pale oak
   top (the FLOOR, and it kills too).

   YOU ARE THE LUMP IN THE COAT. Every upper pillar is one winter coat
   on one hook - the olive puffer vest, the black hooded puffer, the
   black fleece, the grey hoodie - and a coat does not kill. Fly into
   one and you vanish inside it: a round lump under the quilting, two
   eyes in the collar, carried along with the coat (ledger.drift),
   sinking slowly through the down (ledger.phys) until you drop out of
   the hem. It saves your life and it pays you NOTHING: the plank whose
   coat you hid in is worth 0 (ob.pay, "HID IN IT +0").

   THE RULES OF THE BAY
     soft   every coat. No box. Hanging, rounded, fuzzy-rimmed, swaying.
     hard   the lid of hooks (flap up inside a coat and you reach the
            hook it hangs from); everything STANDING on the bench - the
            green tripod tote, the cardboard box on it, the crook
            umbrella stood in it, the cowboy boots - crisp and edged;
            and an umbrella in the air.
     8      UMBRELLAS: a compact umbrella lets go of a hook, falls shut
            for a quarter second, POPS open and parachutes down.
     14     THE DRAUGHT: somebody opens the front door. A latch, every
            coat leans toward it for a second, then two and a half
            seconds of wind: you are pushed left, the coats flap, and
            every open umbrella lifts and slides.
     22     umbrellas in twos; the door every ten seconds.
     gifts  the pocket hand-warmer (the heat), a purple umbrella
            twirling open (the spin), and THE CAP on a hook up at the
            lid (the spare life).

   WHAT THE ENGINE IS ASKED FOR: ledger.hide, ledger.phys, ob.pay and
   ob.payNote (hooks E5, E1, E4), ledger.drift, and run.whirl if the
   engine publishes it (then a spinning doodad bounces off a coat like
   any pillar - ob.hard; without it the coat simply swallows him).

   EVERYTHING THAT CHANGES ON A PILLAR IS A NUMBER OR A BOOLEAN FROM
   BIRTH (Buster's tape), the gap is read live every frame (Alpha's
   aura), stepDrop is clone-safe (Pepper), and no sound is played from
   here: the bay's eight voices are defined at the bottom and asked for
   through ledger.cry and landCry.
------------------------------------------------------------------ */
'use strict';

var CoatRack = (function () {

  var H = HallBath.P;
  var CEIL = HallBath.CEIL, FLOOR = HallBath.FLOOR, END_MIN = HallBath.END_MIN;
  var wrap = HallBath.wrap, hash = HallBath.hash, glow = HallBath.glow;
  var blitBelowCeil = HallBath.blitBelowCeil;

  /* P: the bay's own pigments. The engine never reads these. */
  var P = {
    void: '#0b0a0c', outline: '#08080a',
    /* the mirror and the entry in it: the Bench's (5-1's) own pigments,
       value for value - it is the same glass and the same front door */
    glass: '#aab6b4', glassCast: '#7c9391', glassLit: '#eef6f4', frame: '#19191c',
    doorOak: '#c58a4e', doorOakLit: '#dba266', doorOakDark: '#9a6332', lite: '#2b3034', liteGlint: '#56606a',
    nickel: '#b8bcc0', keypad: '#2c2e33', knob: '#c9a24a', porchMid: '#e8b46a',
    kCab: '#ece8de', kCabShade: '#cbc6b9', kSplash: '#d6d0c2', kSteel: '#b4babf', kSteelDark: '#70777d',
    kIsland: '#d8cfb4', kOven: '#22242a', kPlant: '#3f7a3a', kPlantLit: '#6aa85a', kPot: '#8a3c2c',
    kScreen: '#4aa8ff', kScreenLit: '#bfe2ff', whiteDeep: '#8f8a7f',
    /* the tripod tote is the room's (HallBath.tote): black-green nylon, grey felt strap */
    tote: HallBath.tote.P.tote, toteLit: HallBath.tote.P.toteLit, toteDark: HallBath.tote.P.toteDark, toteLine: HallBath.tote.P.toteLine,
    strap: HallBath.tote.P.felt, strapDark: HallBath.tote.P.feltDark, buckle: HallBath.tote.P.grommet,
    card: '#c8a26a', cardLit: '#e0bf8a', cardDark: '#8a6a3c', tape: '#ead9ae',
    crook: '#7a4a28', crookLit: '#a86c3e', crookDark: '#4a2a14',
    /* the cowboy boots */
    boot: '#1c1b1d', bootLit: '#4a474c', bootStitch: '#6a655f', sole: '#8a6a48',
    /* an umbrella */
    brolly: '#1e1f24', brollyAlt: '#2b2c34', brollyRib: '#565966', shaft: '#8b949c',
    twirl: '#b061f0', twirlAlt: '#8a3fd0', twirlLit: '#e6b3ff', twirlDeep: '#5a2a8c',
    /* the hand-warmer */
    warm: '#f0922e', warmLit: '#ffe08a', warmDeep: '#b84d12',
    /* the cap, and the spare life's jade */
    cap: '#1d1d21', capLit: '#3f4048', mark: '#c9873c',
    lifeJade: '#5fae9a', lifePale: '#93d8bd',
    /* eyes */
    eye: '#fbf7ea', pupil: '#0b0a0c',
    lint: '#e4e0d8', lintDark: '#b9b4aa',
    wind: '#f4f1e8'
  };

  /* The four coats are the ROOM's (HallBath.coats): the Bench's lid is
     their hems and both mirrors show their backs, so they are painted
     there, once. hi/mid/lo are the cloth, seam the stitching, rim the
     fuzzy dotted edge (how SOFT reads at a glance), inner the dark
     inside a collar or a hood, pitch the baffle's height (0: none). */
  var RC = HallBath.coats, COATS = RC.KINDS;

  /* FX: what the engine paints its particles and the heat out of. */
  var FX = {
    motes: HallBath.AIR.motes, motesHi: HallBath.AIR.motesHi,
    puff: P.lint, puffHi: '#ffffff',                 /* lint                    */
    ground: H.benchOak, groundHi: '#f3dfb6',         /* chips of the bench top  */
    splat: P.brollyRib, splatHi: P.shaft,            /* an umbrella knocked out */
    hot: '#f0922e', hotMid: '#ffb347', hotHi: '#ffe08a',
    heat: '#f0922e', heatEdge: '#b84d12',
    glowCore: '255,224,138', glowEdge: '240,146,46'
  };

  /* The lid's line is the bay's rule, so the first flap of every run
     says it (WARN.ceil is spoken for a killing lid). */
  var WARN = {
    ceil:    ['COATS ARE SOFT', 'HOOKS ARE NOT'],
    drop:    ['▼ UMBRELLAS ▼', 'THEY OPEN ON THE WAY DOWN'],
    draught: ['◀ DRAUGHT ◀', 'WHO LEFT THE DOOR OPEN']
  };

  var PREVIEW = {
    back: H.wall, backAlt: P.glass, seam: H.trimLine,
    beam: COATS[0].mid, beamDark: COATS[0].lo, beamLight: COATS[0].hi,
    ground: H.benchOak, groundDark: H.oakDark, groundHi: '#f3dfb6',
    spike: H.iron, spikeHi: H.ironSheen, air: H.wallLit, gloom: P.void
  };

  var BOON_NAME = 'CAP';
  var DROP_GRAV = 170;         /* the hand-warmer's fall; umbrellas have their own */
  var SPLAT_TIME = 1.6;        /* a folded umbrella lies on the bench this long     */

  /* ---- the picture's numbers */
  var LANE_H = FLOOR - CEIL;                  /* 218 */
  /* THE WALL IS THE BENCH'S WALL (5-1), the same unit seen from the bench
     top up to the hooks, at 0.9 of its numbers (1.8 px/cm against 2): 49 px
     of white wall, an 11 px board, 192 px of glass, an 18 px board - 270,
     his 150 cm - and then 110 px of greige over the wainscot before the
     next. It goes by at the Bench's own 0.80 because it is the same wall.
     The glass is his whole mirror: it starts a hand under the hooks and
     stops a hand over the bench (57..157 cm), 184 rows. */
  var BACK_LAP = 380, PAR_BACK = 0.80, UNIT_W = 270;
  var REFL_W = 392, SLIDE = 0.25;             /* what the glass shows is deeper: it slides in the glass, 5-1's way */
  var GLASS_X = 60, GLASS_W = 192, GLASS_Y = 14, GLASS_H = 184;   /* in the tile; on the screen rows 38..222 */
  var HOOK_PITCH = 40;                        /* 22 cm at 1.8 px/cm             */
  var COAT_W = 44, SPR_W = RC.W, NECK = RC.NECK; /* a coat, its sprite, rows above the lid's line */
  var COAT_DX = -5;                           /* coat's left edge from the pillar's x */
  var COAT_MIN = 68, FORM_MIN = 16;           /* the shortest coat; the shortest standing thing */

  /* ---- THE LUMP's numbers */
  var PHYS_IN = { g: 0.5, flap: 0.6, vmax: 0.5, drag: 5 };  /* in the down: sinks ~118 px/s, a flap lifts ~17 px */
  var HYST = 2;                               /* px of stickiness on the coat's edge   */
  var PAY_NOTE = 'HID IN IT +0';
  var GHOST_T = 1.7;                          /* the first coat's demonstration, s     */
  var HOOK_NEAR = 16;                         /* px under the lid at which a hook tinks */

  /* ---- the umbrellas' numbers */
  var SHUT_T = 0.25, SHUT_G = 520;            /* falls shut this long, at this gravity */
  var CHUTE_V = 55, SWAY_A = 10, SWAY_W = 2.1;/* then parachutes, swaying +-10 px      */
  var KEEP_OFF = 58;                          /* an umbrella never comes down this close to a pillar's middle */
  var BROLLY_FOOT = 22;                       /* its handle's end below ob.y           */
  var TWIN_AT = 22, TWIN_P = 0.5;
  /* SAIL: how much further an open umbrella is carried by a shove than the
     shove itself (see stepDrop). Measured, not guessed: with umbrellas every
     second Pickle is hit 0.61 as often as Cookie in the Coop; in here, 0.89
     at 0, 0.70 at 0.4, 0.57..0.64 at 0.5 (4 and 8 seeds). */
  var KNOB = { sail: 0.5 };                   /* read live (the harness measures with it) */

  /* ---- the draught's numbers */
  var GUST_TELL = 1.0, GUST_BLOW = 2.5;
  var GUST_PUSH = 25;                         /* px/s left on the doodad               */
  var GUST_RISE = 8, GUST_SLIDE = 60;         /* an open umbrella: up 8 px/s, left 60  */
  var GUST_FIRST = 2.0, GUST_GAP = [14, 18], GUST_GAP_LATE = 10;
  var LEAN_TELL = 9, LEAN_BLOW = -27;          /* -27 at a 100 px hem is a coat swung out to about 20 degrees */          /* px at a 100 px hem: toward the door, then away */

  var REFL_WASH = '132,152,150,0.64';         /* the glass's grey over its reflection (5-1's is 0.46 of a darker one) */

  var T = {};                                 /* baked tiles and sprites */

  /* ============================================================ BAKING */

  function rect(c, x, y, w, h, col) { if (w > 0 && h > 0) { c.fillStyle = col; c.fillRect(x, y, w, h); } }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function hexRGB(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, k) {
    var A = hexRGB(a), B = hexRGB(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * k) + ',' + Math.round(A[1] + (B[1] - A[1]) * k) + ',' +
           Math.round(A[2] + (B[2] - A[2]) * k) + ')';
  }

  /* a soft dotted rim laid round whatever is on the sheet: every other
     pixel of the 1 px outline strong, the ones between faint - fuzz */
  function fuzzRim(t, col) {
    var w = t.w, h = t.h, d = t.ctx.getImageData(0, 0, w, h).data, x, y;
    function on(xx, yy) { return xx >= 0 && yy >= 0 && xx < w && yy < h && d[(yy * w + xx) * 4 + 3] > 0; }
    var a = t.ctx.globalAlpha;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (on(x, y)) continue;
      if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) {
        t.ctx.globalAlpha = ((x + y) & 1) ? 0.9 : 0.4;
        dot(t.ctx, x, y, col);
      }
    }
    t.ctx.globalAlpha = a;
  }
  /* a hard 1 px outline, for the things that are not soft */
  function hardRim(t, col) {
    var w = t.w, h = t.h, d = t.ctx.getImageData(0, 0, w, h).data, x, y;
    function on(xx, yy) { return xx >= 0 && yy >= 0 && xx < w && yy < h && d[(yy * w + xx) * 4 + 3] > 0; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) dot(t.ctx, x, y, col);
    }
  }

  /* THE LUMP: a ball under the cloth, the coat's own stitching bowed
     round it, lit from the lamp, with the crease it makes down its
     shadowed side. One sheet per baffle phase, so its seams meet the
     coat's wherever in the coat it is. */
  var LUMP_R = 12.5, LUMP_S = 30;
  function bakeLump(k, phase) {
    var c = COATS[k], t = makeCanvas(LUMP_S, LUMP_S), g = t.ctx, x, y, a = g.globalAlpha;
    for (y = 0; y < LUMP_S; y++) for (x = 0; x < LUMP_S; x++) {
      var dx = x - 14.5, dy = y - 14.5, d = Math.sqrt(dx * dx + dy * dy);
      var lit = (-0.55 * dx - 0.78 * dy) / LUMP_R;
      if (d > LUMP_R) {
        /* the crease: a soft shadow hugging its lower right */
        if (d < LUMP_R + 2.2 && lit < -0.25) { g.globalAlpha = d < LUMP_R + 1.1 ? 0.5 : 0.22; dot(g, x, y, P.void); g.globalAlpha = a; }
        else if (d < LUMP_R + 1 && lit > 0.55) { g.globalAlpha = 0.5; dot(g, x, y, c.hi); g.globalAlpha = a; }
        continue;
      }
      var bow = (1 - (dx / LUMP_R) * (dx / LUMP_R)) * 3.2 * (dy <= 0 ? 1 : -1);
      var band = Math.round(phase + dy + bow);
      var col = RC.cloth(k, lit > 0.3 ? -0.8 : lit < -0.35 ? 0.8 : 0, band, 0);
      if (lit > 0.62 && col !== c.seam) col = mix(c.hi, '#ffffff', k === 3 ? 0.5 : 0.28);
      else if (lit > 0.3 && col === c.mid) col = c.hi;
      if (d > LUMP_R - 1.2 && lit < -0.2) col = c.seam;
      if (!c.pitch && Math.abs(d - 8) < 0.5 && lit < -0.3) col = c.lo;      /* a stretch wrinkle */
      dot(g, x, y, col);
    }
    return t;
  }

  /* the eyes in the collar: [open, blink, wide] */
  function bakeEyes() {
    var out = [], i;
    for (i = 0; i < 3; i++) {
      var t = makeCanvas(10, 5), g = t.ctx;
      if (i === 1) { rect(g, 1, 3, 3, 1, P.eye); rect(g, 6, 3, 3, 1, P.eye); }
      else {
        var hh = i === 2 ? 5 : 4, y0 = 5 - hh;
        rect(g, 1, y0, 3, hh, P.eye); rect(g, 6, y0, 3, hh, P.eye);
        rect(g, 2, 3, 1, i === 2 ? 1 : 2, P.pupil); rect(g, 7, 3, 1, i === 2 ? 1 : 2, P.pupil);
      }
      out.push(t);
    }
    return out;
  }

  /* --------------------------------------------------------- the hooks
     The square back plate, the peg standing off it, and the lower prong
     of the double hook coming down to the lid's line. */
  function paintHook(g, x, y, big) {
    var s = big ? 1 : 0;
    Tint.rect(g, x + 2, y + 6, 9 + s * 2, 9 + s * 2, H.trimLine, 9);          /* its shadow on the rail */
    rect(g, x, y + 4, 9 + s * 2, 9 + s * 2, H.iron);                          /* the plate              */
    rect(g, x, y + 4, 9 + s * 2, 1, H.ironSheen); rect(g, x, y + 4, 1, 9 + s * 2, H.ironSheen);
    rect(g, x + 3, y, 3 + s * 2, 11 + s, H.iron);                             /* the peg                */
    rect(g, x + 3, y, 1, 11 + s, '#6a6c78'); rect(g, x + 4, y, 2 + s, 1, H.ironSheen);
    rect(g, x + 3 + s, y + 13 + s * 2, 3, 24 - (y + 13 + s * 2), H.iron);     /* the lower prong        */
    rect(g, x + 3 + s, y + 13 + s * 2, 1, 24 - (y + 13 + s * 2), H.ironSheen);
    rect(g, x + 1 + s, 22, 7, 2, H.iron);                                     /* its foot on the line   */
  }
  function bakeLid() {
    var t = makeCanvas(HOOK_PITCH * 6, CEIL), g = t.ctx;
    /* the foot of the board's recessed panel, its bevel, then the rail */
    rect(g, 0, 0, t.w, 4, H.trimShade); rect(g, 0, 4, t.w, 1, H.trimLine); rect(g, 0, 5, t.w, 1, '#ffffff');
    rect(g, 0, 6, t.w, 14, H.trim); rect(g, 0, 20, t.w, 2, H.trimShade);
    /* the iron-dark line the lane ends on: the mirror's frame, the rail's shadow */
    rect(g, 0, 22, t.w, 2, H.iron); rect(g, 0, 22, t.w, 1, P.frame);
    T.lid = t;
    T.hookSmall = makeCanvas(13, CEIL); paintHook(T.hookSmall.ctx, 1, 5, false);
    T.hookBig = makeCanvas(15, CEIL); paintHook(T.hookBig.ctx, 1, 2, true);
  }

  /* ------------------------------------------------------ the backdrop

     THE MIRROR IS THE BENCH'S MIRROR (5-1), seen from a step further
     back: the same thin white boards round it, the same room in it -
     the white hall door, the panelled entry wall, THE FRONT DOOR in
     oak with its three lites, the keypad deadbolt and the brass knob,
     and the kitchen through the opening - under the same breath of the
     glass's grey. The numbers of the scene are 5-1's own. */
  function disc(c, cx, cy, r, col) {
    for (var y = -r; y <= r; y++) { var w = Math.round(Math.sqrt(r * r - y * y)); rect(c, cx - w, cy + y, w * 2 + 1, 1, col); }
  }
  function bakeReflection() {
    /* 5-1's scene, the same things at the same x, carried on down: this
       glass is the whole mirror, so row r of it is 200 - r cm off the
       entry's floor (5-1's rows are these less 37) and the doors show
       nearly whole - the hall door all five panels, the front door four
       lites. Paler than 5-1's: coats hang in front of this one. */
    var GH = GLASS_H, t = makeCanvas(REFL_W, GH), c = t.ctx, i, x, y, DX = 150, DW = 88;
    rect(c, 0, 0, REFL_W, GH, H.trim);
    /* the white hall door and its casing */
    rect(c, 12, 0, 88, GH, H.trimShade); rect(c, 18, 0, 76, GH, H.trim);
    rect(c, 18, 0, 1, GH, H.trimLine); rect(c, 93, 0, 1, GH, H.trimLine);
    for (i = 0; i < 5; i++) {
      rect(c, 26, 7 + i * 36, 60, 28, H.trimShade); rect(c, 27, 8 + i * 36, 58, 26, H.trim);
      rect(c, 27, 8 + i * 36, 58, 1, H.trimLine); rect(c, 27, 8 + i * 36, 1, 26, H.trimLine);
    }
    rect(c, 19, 14, 2, 7, H.iron); rect(c, 19, 67, 2, 7, H.iron); rect(c, 19, 133, 2, 7, H.iron);
    rect(c, 82, 105, 7, 2, H.iron); rect(c, 87, 103, 2, 5, H.iron);
    /* the panelled entry wall */
    rect(c, 104, 4, 32, 34, H.trimShade); rect(c, 105, 5, 30, 32, H.trim); rect(c, 105, 5, 30, 1, H.trimLine);
    rect(c, 104, 45, 32, 58, H.trimShade); rect(c, 105, 46, 30, 56, H.trim); rect(c, 105, 46, 30, 1, H.trimLine);
    rect(c, 100, 107, 42, 3, H.trimShade); rect(c, 100, 110, 42, 1, H.trimLine);
    rect(c, 104, 117, 32, GH - 117, H.trimShade); rect(c, 105, 118, 30, GH - 118, H.trim);
    /* THE FRONT DOOR in its casing: oak, four wide lites, keypad, knob */
    rect(c, DX - 8, 0, DW + 16, GH, H.trim);
    rect(c, DX - 8, 0, 1, GH, H.trimLine); rect(c, DX - 2, 0, 2, GH, H.trimShade);
    rect(c, DX + DW, 0, 2, GH, H.trimShade); rect(c, DX + DW + 7, 0, 1, GH, H.trimLine);
    rect(c, DX, 0, DW, GH, P.doorOak);
    for (i = 0; i < 44; i++) rect(c, DX + (hash(i * 31 + 5) % DW), hash(i * 17 + 3) % GH, 1, 6 + hash(i) % 12, i % 3 ? P.doorOakDark : P.doorOakLit);
    rect(c, DX, 0, 1, GH, P.doorOakLit); rect(c, DX + DW - 1, 0, 1, GH, P.doorOakDark);
    var LITES = [[25, 26], [67, 24], [107, 24], [147, 24]];
    for (i = 0; i < 4; i++) {
      y = LITES[i][0];
      rect(c, DX + 10, y - 1, DW - 20, LITES[i][1] + 2, P.doorOakDark);
      rect(c, DX + 11, y, DW - 22, LITES[i][1], P.lite); rect(c, DX + 11, y, DW - 22, 1, P.void);
      rect(c, DX + 16 + i * 7, y + 4, 9, 1, P.liteGlint); rect(c, DX + 44 - i * 5, y + 12, 14, 1, P.liteGlint);
      dot(c, DX + 58, y + 7, P.porchMid);
    }
    rect(c, DX + DW - 9, 73, 6, 13, P.nickel); rect(c, DX + DW - 8, 75, 4, 7, P.keypad);
    dot(c, DX + DW - 7, 77, P.kScreenLit); dot(c, DX + DW - 6, 80, P.liteGlint);
    disc(c, DX + DW - 6, 98, 3, P.knob);
    /* the switch plate, the opening's casing, and the kitchen through it */
    rect(c, 258, 81, 5, 8, '#f8f6f0'); rect(c, 258, 88, 5, 1, H.trimLine);
    rect(c, 274, 0, 10, GH, H.trimShade); rect(c, 274, 0, 1, GH, H.trimLine); rect(c, 283, 0, 1, GH, P.whiteDeep);
    x = 284;
    rect(c, x, 0, 108, GH, P.kSplash);
    rect(c, x, 0, 108, 64, P.kCab); rect(c, x, 64, 108, 2, P.kCabShade);
    for (i = 0; i < 6; i++) rect(c, x + 2 + i * 19, 0, 1, 64, P.kCabShade);
    rect(c, x + 44, 49, 44, 12, P.kSteel); rect(c, x + 50, 43, 32, 6, P.kSteel);
    rect(c, x + 44, 59, 44, 3, P.kSteelDark); rect(c, x + 50, 43, 32, 1, '#e4e8ea');
    rect(c, x + 38, 107, 70, 3, '#f4f1e8'); rect(c, x + 38, 110, 70, GH - 110, P.kCab); rect(c, x + 38, 110, 70, 1, P.kCabShade);
    for (i = 0; i < 4; i++) { rect(c, x + 40 + i * 18, 113, 1, GH - 113, P.kCabShade); rect(c, x + 46 + i * 18, 117, 5, 1, H.iron); }
    rect(c, x + 58, 113, 22, GH - 113, P.kOven); rect(c, x + 60, 116, 18, 1, P.kSteel); rect(c, x + 61, 121, 16, 14, '#14151a');
    var BOT = [['#3c5a34', 5, 13], ['#d9d6cc', 4, 9], ['#a8642a', 4, 11], ['#2a2a30', 5, 8], ['#c9c2a8', 4, 12]];
    for (i = 0; i < BOT.length; i++) rect(c, x + 40 + i * 7, 107 - BOT[i][2], BOT[i][1], BOT[i][2], BOT[i][0]);
    rect(c, x + 86, 100, 9, 7, P.kPot);
    for (i = 0; i < 9; i++) rect(c, x + 84 + (hash(i * 7 + 1) % 13), 81 + (hash(i * 13 + 2) % 16), 2, 5, i % 2 ? P.kPlant : P.kPlantLit);
    rect(c, x + 97, 71, 11, 17, P.kOven); rect(c, x + 98, 72, 10, 14, P.kScreen); rect(c, x + 99, 73, 6, 3, P.kScreenLit);
    rect(c, x, 99, 40, 3, '#f4f1e8'); rect(c, x, 102, 40, GH - 102, P.kIsland); rect(c, x, 102, 40, 1, '#b9b096');
    /* a reflection across a room: the glass's own grey breathed over all of
       it - more of it than 5-1's, so the room in here stays a pale, calm
       ground for the dark coats in front - and its shade at the top */
    c.fillStyle = 'rgba(' + REFL_WASH + ')'; c.fillRect(0, 0, REFL_W, GH);
    for (i = 0; i < 40; i++) { c.fillStyle = 'rgba(60,74,76,' + (0.12 * (1 - i / 40)).toFixed(3) + ')'; c.fillRect(0, i, REFL_W, 1); }
    T.refl = t;
  }

  function wainscot(g, x0, w, yCap, yEnd) {
    rect(g, x0, yCap, w, yEnd - yCap, H.trim);
    rect(g, x0, yCap, w, 1, '#ffffff'); rect(g, x0, yCap + 3, w, 1, H.trimLine); rect(g, x0, yCap + 4, w, 2, H.trimShade);
    var pw = 62, n = Math.max(1, Math.floor(w / (pw + 12))), gap = (w - n * pw) / (n + 1), i;
    for (i = 0; i < n; i++) {
      var px = Math.round(x0 + gap + i * (pw + gap)), py = yCap + 14, ph = yEnd - py - 10;
      rect(g, px, py, pw, ph, H.trimShade); rect(g, px + 1, py + 1, pw - 1, ph - 1, '#f8f6f0');
      rect(g, px + 1, py + 1, pw - 2, ph - 2, H.trim); rect(g, px, py, pw, 1, H.trimLine); rect(g, px, py, 1, ph, H.trimLine);
    }
  }
  /* RULE OF THE ROOM: nothing in the backdrop is outlined, and nothing in
     it is far from the wall's own value - only what can kill is black-edged. */
  function bakeBack() {
    var t = makeCanvas(BACK_LAP, LANE_H), g = t.ctx, y, GB = GLASS_Y + GLASS_H;      /* the glass ends on tile row 198 */
    /* between one unit and the next: the greige wall, smooth, the can's
       pool of light down it, over the tall wainscot (Coat_Rack_4) */
    for (y = 0; y < LANE_H; y++) rect(g, UNIT_W, y, BACK_LAP - UNIT_W, 1, mix(H.wallLit, H.wall, clamp(y / 100, 0, 1)));
    wainscot(g, UNIT_W, BACK_LAP - UNIT_W, 135, LANE_H + 12);
    Tint.rect(g, UNIT_W, 0, 4, LANE_H, H.wallShade, 6);                         /* the unit stands proud of the wall */
    /* THE UNIT, 5-1's: white wall at its left end (the ball stands in front
       of it), the mirror's narrow board, the glass, its wider board; the
       hook board across the top, which the rail of the lid is the foot of;
       and the wide board along the bottom, down to the bench */
    rect(g, 0, 0, UNIT_W, LANE_H, H.trim);
    rect(g, 0, 0, 1, LANE_H, H.trimLine); rect(g, UNIT_W - 1, 0, 1, LANE_H, H.trimLine);
    rect(g, GLASS_X - 11, GLASS_Y, 1, GLASS_H, H.trimLine);
    rect(g, GLASS_X - 2, GLASS_Y, 2, GLASS_H, H.trimShade); rect(g, GLASS_X + GLASS_W, GLASS_Y, 2, GLASS_H, H.trimShade);
    rect(g, GLASS_X - 11, GLASS_Y - 1, GLASS_W + 29, 1, H.trimLine);            /* the hook board's lower edge */
    rect(g, GLASS_X, GB, GLASS_W, 1, '#f8f6f0'); rect(g, GLASS_X - 11, GB + 1, GLASS_W + 29, 1, H.trimShade);
    /* the glass is a hole in this tile (the reflection is laid in behind
       it, deeper); what is baked over it moves with the glass: two streaks
       of sheen and the shade of its boards. NOTHING ELSE: the coats that
       hang in front of it are the lane's, and a second, paler row of them
       in the glass would be coats nobody can fly into. */
    g.clearRect(GLASS_X, GLASS_Y, GLASS_W, GLASS_H);
    g.fillStyle = 'rgba(238,246,244,0.10)';
    for (y = 0; y < GLASS_H; y++) { g.fillRect(GLASS_X + 20 + Math.round((GLASS_H - y) * 0.5), GLASS_Y + y, 15, 1); g.fillRect(GLASS_X + 44 + Math.round((GLASS_H - y) * 0.5), GLASS_Y + y, 5, 1); }
    g.fillStyle = 'rgba(238,246,244,0.07)';
    for (y = 0; y < GLASS_H; y++) { var sx = GLASS_X + 96 + Math.round((GLASS_H - y) * 0.5); if (sx + 8 <= GLASS_X + GLASS_W) g.fillRect(sx, GLASS_Y + y, 8, 1); }
    g.fillStyle = 'rgba(13,11,10,0.30)'; g.fillRect(GLASS_X, GLASS_Y, 2, GLASS_H); g.fillRect(GLASS_X, GLASS_Y, GLASS_W, 2);
    g.fillStyle = 'rgba(13,11,10,0.10)'; g.fillRect(GLASS_X, GLASS_Y + 2, GLASS_W, 3);
    g.fillStyle = 'rgba(238,246,244,0.4)'; g.fillRect(GLASS_X, GB - 1, GLASS_W, 1); g.fillRect(GLASS_X + GLASS_W - 1, GLASS_Y, 1, GLASS_H);
    /* the shade under the rail */
    Tint.rect(g, 0, 0, BACK_LAP, 3, H.trimLine, 7);
    T.back = t;
    /* THE basketball on its white ring, on the bench in front of the unit's
       white end: sunk toward the white behind it, no outline. There is one
       in the house: it stands at every other unit (5-1's rule). */
    T.ball = HallBath.ball(H.trim, 0.5);
  }

  function bakeFloor() {
    var t = makeCanvas(240, VH - FLOOR), g = t.ctx, r = mulberry32(5203), i;
    /* the oak top, seen at its front edge: lit lip, face, the mitred
       border's seam, the bullnose turning under, then the white box */
    rect(g, 0, 0, 240, 10, H.benchOak); rect(g, 0, 0, 240, 1, '#f6e4bc'); rect(g, 0, 1, 240, 1, '#ecd3a2');
    for (i = 0; i < 40; i++) rect(g, (r() * 240) | 0, 2 + ((r() * 7) | 0), 6 + ((r() * 26) | 0), 1, r() < 0.5 ? '#d3b27c' : '#ead09c');
    rect(g, 0, 6, 240, 1, '#c9a56f');
    rect(g, 0, 10, 240, 2, '#d0ad77'); rect(g, 0, 12, 240, 1, '#a8844f'); rect(g, 0, 13, 240, 1, H.oakDark);
    rect(g, 0, 14, 240, 3, H.trimShade); rect(g, 0, 17, 240, 11, H.trim);
    for (i = 0; i < 11; i++) Tint.rect(g, 0, 17 + i, 240, 1, H.trimLine, i * 0.5);
    T.floor = t;
  }

  /* -------------------------------------------------- the hard things */
  function bakeForms() {
    var t, g, x, y, i;
    /* the tote's body, one 32-row lap of it: green nylon round a tube,
       the grey webbing strap down it, a band and a steel buckle */
    T.toteBody = HallBath.tote.body();
    /* its tops. 0: the zipped lid and its grab handle */
    t = makeCanvas(34, 9); g = t.ctx; g.drawImage(HallBath.tote.lid().canvas, 0, 0);
    hardRim(t, P.outline); T.cap0 = t;
    /* 1: the cardboard box that lives on top of it */
    t = makeCanvas(34, 20); g = t.ctx;
    rect(g, 1, 1, 32, 14, P.card); rect(g, 1, 1, 32, 2, P.cardLit); rect(g, 27, 3, 6, 12, P.cardDark);
    rect(g, 14, 1, 5, 14, P.tape); rect(g, 1, 6, 32, 1, P.cardDark); rect(g, 4, 9, 7, 1, P.cardDark); rect(g, 4, 11, 5, 1, P.cardDark);
    rect(g, 0, 15, 34, 5, P.toteDark); rect(g, 2, 15, 30, 1, P.toteLit); rect(g, 1, 18, 32, 1, P.toteLine);
    hardRim(t, P.outline); T.cap1 = t;
    /* 2: the crook umbrella stood in it, handle up */
    t = makeCanvas(34, 50); g = t.ctx;
    rect(g, 12, 1, 9, 3, P.crook); rect(g, 11, 2, 3, 8, P.crook); rect(g, 19, 2, 3, 16, P.crook);
    rect(g, 12, 1, 8, 1, P.crookLit); rect(g, 19, 3, 1, 14, P.crookLit); rect(g, 21, 3, 1, 15, P.crookDark); rect(g, 11, 9, 3, 1, P.crookDark);
    rect(g, 19, 18, 3, 2, P.buckle);
    for (y = 20; y < 46; y++) { var hw = 2 + Math.min(4, (y - 20) * 0.22); rect(g, Math.round(20.5 - hw), y, Math.round(hw * 2), 1, P.brolly);
                                rect(g, Math.round(20.5 - hw), y, 1, 1, P.brollyRib); if ((y & 3) === 0) rect(g, 20, y, 2, 1, P.brollyAlt); }
    rect(g, 16, 30, 9, 2, P.brollyRib);                                        /* its tie */
    rect(g, 0, 45, 34, 5, P.toteDark); rect(g, 2, 45, 30, 1, P.toteLit); rect(g, 1, 48, 32, 1, P.toteLine); rect(g, 15, 44, 11, 2, P.toteLine);
    hardRim(t, P.outline); T.cap2 = t;
    /* the cowboy boots, a pair, shafts up, toes to the right: the
       scalloped tops with their pull straps, a lap of stitched shaft,
       and the feet */
    var BOOTS = ['#131214', P.boot];
    t = makeCanvas(36, 10); g = t.ctx;
    for (i = 0; i < 2; i++) {
      var bx = 2 + i * 17;
      rect(g, bx, 4, 13, 6, BOOTS[i]); rect(g, bx, 2, 4, 2, BOOTS[i]); rect(g, bx + 9, 2, 4, 2, BOOTS[i]);
      rect(g, bx + 1, 3, 11, 1, BOOTS[i]); g.clearRect(bx + 5, 3, 3, 1);       /* the dip of the scallop */
      rect(g, bx, 0, 2, 3, P.bootLit); rect(g, bx + 11, 0, 2, 3, P.bootLit);   /* the pull straps        */
      rect(g, bx + 1, 5, 11, 1, P.bootStitch); rect(g, bx + 1, 4, 1, 6, P.bootLit);
    }
    hardRim(t, P.outline); T.bootTop = t;
    t = makeCanvas(36, 16); g = t.ctx;
    for (i = 0; i < 2; i++) {
      bx = 2 + i * 17;
      rect(g, bx, 0, 13, 16, BOOTS[i]); rect(g, bx + 1, 0, 1, 16, P.bootLit); rect(g, bx + 11, 0, 2, 16, '#0d0c0e');
      /* the western stitching: a soft wave down the shaft, lap after lap */
      for (y = 0; y < 16; y++) dot(g, bx + 6 + Math.round(Math.sin(y / 16 * TAU) * 2), y, P.bootStitch);
      rect(g, bx - 1, 0, 1, 16, P.outline); rect(g, bx + 13, 0, 1, 16, P.outline);
    }
    T.bootShaft = t;
    t = makeCanvas(38, 14); g = t.ctx;
    for (i = 0; i < 2; i++) {
      bx = 2 + i * 17;
      rect(g, bx, 0, 13, 11, BOOTS[i]); rect(g, bx + 12, 5, 6, 6, BOOTS[i]);
      rect(g, bx + 13, 4, 3, 1, BOOTS[i]); rect(g, bx + 18, 8, 1, 3, BOOTS[i]);
      rect(g, bx + 1, 0, 1, 9, P.bootLit); rect(g, bx + 13, 6, 4, 1, P.bootLit); rect(g, bx + 2, 3, 9, 1, P.bootStitch);
      rect(g, bx, 11, 19, 1, P.sole); rect(g, bx, 12, 5, 2, P.sole); rect(g, bx, 12, 5, 1, '#6a4e32');   /* the welt and the heel */
    }
    hardRim(t, P.outline); T.bootFoot = t;
  }

  /* ------------------------------------------------------ the umbrellas */
  function paintCanopy(g, cx, top, hw, hh, body, alt, rib, turn) {
    var y, x;
    for (y = 0; y < hh; y++) {
      var k = (hh - y) / hh, w = Math.round(hw * Math.sqrt(1 - k * k * 0.96));
      for (x = -w; x <= w; x++) {
        /* eight panels, four of them showing; `turn` slides the ribs round */
        var a = Math.asin(clamp(x / (w + 0.5), -1, 1)) / Math.PI * 4 + turn, p = Math.floor(a), f = a - p;
        dot(g, cx + x, top + y, f < 0.14 ? rib : (wrap(p, 2) ? alt : body));
      }
      dot(g, cx - w, top + y, rib); dot(g, cx + w, top + y, rib);
    }
    /* the scalloped edge: a bite out of the bottom of every panel */
    for (x = -hw + 2; x < hw - 1; x++) {
      var aa = Math.asin(clamp(x / hw, -1, 1)) / Math.PI * 4 + turn, ff = aa - Math.floor(aa);
      if (ff > 0.4 && ff < 0.78) g.clearRect(cx + x, top + hh - 1, 1, 1);
    }
  }
  function bakeBrollies() {
    var t, g, i;
    /* shut, hanging by its wrist loop */
    t = makeCanvas(11, 26); g = t.ctx;
    rect(g, 4, 0, 1, 5, P.brollyRib); rect(g, 6, 0, 1, 5, P.brollyRib); rect(g, 4, 0, 3, 1, P.brollyRib);
    rect(g, 3, 5, 5, 3, '#34353d');
    rect(g, 2, 8, 7, 13, P.brolly); rect(g, 2, 8, 1, 13, P.brollyRib); rect(g, 5, 9, 1, 11, P.brollyAlt); rect(g, 7, 9, 1, 11, P.brollyAlt);
    rect(g, 1, 12, 9, 2, P.brollyRib); rect(g, 3, 21, 5, 4, '#34353d'); rect(g, 4, 21, 1, 4, P.brollyRib);
    hardRim(t, P.outline); T.brollyShut = t;
    /* open: the canopy 41 across, the ferrule, the shaft, the handle */
    function open(hw, hh) {
      var s = makeCanvas(45, 32), c = s.ctx;
      rect(c, 21, 0, 3, 3, P.shaft);
      paintCanopy(c, 22, 2, hw, hh, P.brolly, P.brollyAlt, P.brollyRib, 0);
      rect(c, 22, 2 + hh - 1, 1, 26 - hh - 1, P.shaft); rect(c, 21, 25, 3, 5, '#34353d'); rect(c, 21, 25, 1, 5, P.brollyRib);
      hardRim(s, P.outline);
      return s;
    }
    T.brolly = open(20, 11);
    T.brollyHalf = open(11, 14);
    /* folded on the bench */
    t = makeCanvas(30, 8); g = t.ctx;
    rect(g, 1, 3, 20, 4, P.brolly); rect(g, 1, 3, 20, 1, P.brollyRib); rect(g, 21, 4, 5, 2, P.shaft); rect(g, 25, 3, 4, 4, '#34353d');
    rect(g, 8, 2, 2, 6, P.brollyRib);
    hardRim(t, P.outline); T.brollyFlat = t;
    /* THE SPIN: a small purple one twirling open, three turns of its ribs */
    T.twirl = [];
    for (i = 0; i < 4; i++) {
      t = makeCanvas(25, 20); g = t.ctx;
      rect(g, 11, 0, 3, 2, P.twirlLit);
      paintCanopy(g, 12, 1, 10, 8, P.twirl, P.twirlAlt, P.twirlLit, i / 4);
      rect(g, 12, 8, 1, 8, P.twirlLit); rect(g, 11, 15, 3, 4, P.twirlDeep);
      hardRim(t, P.twirlDeep); T.twirl.push(t);
    }
    /* THE HEAT: the pocket hand-warmer, a little quilted sachet glowing */
    t = makeCanvas(13, 15); g = t.ctx;
    rect(g, 2, 1, 9, 13, P.warm); rect(g, 1, 2, 11, 11, P.warm); rect(g, 3, 3, 7, 9, '#ffb347'); rect(g, 4, 5, 5, 5, P.warmLit);
    rect(g, 2, 1, 9, 1, P.warmDeep); rect(g, 2, 13, 9, 1, P.warmDeep); rect(g, 6, 2, 1, 11, P.warm);
    hardRim(t, P.warmDeep); T.warmer = t;
    T.capSprite = HallBath.coats.cap();
  }

  /* WHAT ELSE HANGS ON THE RACK. His rack is buried: every hook carries
     something. The hooks no coat is on carry short things - the two
     compact umbrellas by their wrist loops, a lanyard, a scarf's end, a
     tote's felt strap - none longer than 20 rows, none outlined, all
     quiet: dressing, with no box, up where the lid would have killed
     you anyway. */
  function bakeDressing() {
    var t, g, i;
    T.dress = [];
    t = makeCanvas(13, 20); g = t.ctx;                                   /* two umbrellas by their loops */
    for (i = 0; i < 2; i++) {
      var ux = 1 + i * 6, uy = i * 2;
      rect(g, ux + 2, 0, 1, 5 + uy, '#6b6d78'); rect(g, ux + 1, 5 + uy, 4, 2, '#4a4b54');
      rect(g, ux, 7 + uy, 5, 10, '#3a3b43'); rect(g, ux, 7 + uy, 1, 10, '#5a5c68'); rect(g, ux, 10 + uy, 5, 1, '#5a5c68');
      rect(g, ux + 1, 17 + uy, 3, 1, '#4a4b54');
    }
    T.dress.push(t);
    t = makeCanvas(9, 20); g = t.ctx;                                    /* a lanyard and its card */
    for (i = 0; i < 13; i++) { dot(g, 1 + (i >> 2), i, '#6f8494'); dot(g, 7 - (i >> 2), i, '#5d7181'); }
    rect(g, 2, 13, 5, 6, '#e6e3da'); rect(g, 2, 13, 5, 1, '#8fa0ac'); rect(g, 3, 16, 3, 1, '#b9b4aa');
    T.dress.push(t);
    t = makeCanvas(9, 20); g = t.ctx;                                    /* a scarf's end */
    rect(g, 1, 0, 7, 17, '#9a9590'); rect(g, 1, 0, 2, 17, '#b0aba6'); rect(g, 6, 0, 2, 17, '#847f7b');
    rect(g, 1, 6, 7, 1, '#75706c'); rect(g, 1, 12, 7, 1, '#75706c');
    for (i = 0; i < 4; i++) rect(g, 1 + i * 2, 17, 1, 3, '#9a9590');
    T.dress.push(t);
    t = makeCanvas(9, 18); g = t.ctx;                                    /* a felt strap, looped */
    rect(g, 1, 0, 2, 15, HallBath.tote.P.felt); rect(g, 6, 0, 2, 13, HallBath.tote.P.feltDark);
    rect(g, 2, 15, 5, 2, HallBath.tote.P.felt); rect(g, 6, 13, 1, 2, HallBath.tote.P.feltDark); rect(g, 3, 9, 3, 3, HallBath.tote.P.grommet);
    T.dress.push(t);
  }

  function bakeLitter() {
    var t, g;
    T.litter = [];
    t = makeCanvas(7, 3); g = t.ctx; rect(g, 1, 1, 5, 2, P.lint); rect(g, 2, 0, 2, 1, P.lint); dot(g, 5, 2, P.lintDark); T.litter.push(t);
    t = makeCanvas(11, 5); g = t.ctx; rect(g, 0, 2, 8, 3, '#2a2a2f'); rect(g, 7, 1, 4, 1, '#2a2a2f'); rect(g, 7, 3, 4, 1, '#2a2a2f');
    rect(g, 0, 2, 2, 3, '#4a4b54'); rect(g, 2, 2, 5, 1, '#3d3e46'); T.litter.push(t);
    t = makeCanvas(10, 3); g = t.ctx; rect(g, 1, 0, 8, 1, P.brollyRib); rect(g, 0, 1, 1, 1, P.brollyRib); rect(g, 9, 1, 1, 1, P.brollyRib);
    rect(g, 1, 2, 8, 1, '#34353d'); T.litter.push(t);
    t = makeCanvas(6, 2); g = t.ctx; rect(g, 0, 0, 4, 2, P.buckle); rect(g, 4, 0, 2, 1, P.strap); dot(g, 1, 0, '#ffffff'); T.litter.push(t);
  }

  function build() {
    if (T.lid) return;
    var k, p;
    bakeLid(); bakeReflection(); bakeBack(); bakeFloor(); bakeForms(); bakeBrollies(); bakeLitter(); bakeDressing();
    T.lump = [];
    for (k = 0; k < COATS.length; k++) {
      var set = [], n = COATS[k].pitch || 1;
      for (p = 0; p < n; p++) set.push(bakeLump(k, p));
      T.lump.push(set);
    }
    T.eyes = bakeEyes();
  }

  /* =========================================================== DRAWING */

  /* What the draws of one frame share: the list and the run handed to
     drawBackdrop (the first draw of every frame), for DRAWING ONLY. */
  var scr = { obs: null, L: null, scroll: 0, state: 'play', px: -999, py: 999 };
  function Lnum(key) { var L = scr.L; return L && typeof L[key] === 'number' ? L[key] : 0; }

  /* how far a coat's cloth is pushed sideways `rows` below the lid: the
     draught's lean (both the picture and the test for being inside it
     read this), which grows down the coat */
  function leanPx(lean, rows) { return lean * Math.pow(clamp(rows, 0, 140) / 100, 1.3); }

  function drawRoom(ctx, scroll) {
    var off = wrap(scroll * PAR_BACK, BACK_LAP), lap0 = Math.floor(scroll * PAR_BACK / BACK_LAP), x0, n, gx;
    /* the reflection first, into each glass on screen: the room across the
       entry, sliding a little in the glass as the glass goes by (5-1's way,
       so the oak door stands in every mirror, as it does in his) */
    for (x0 = -off; x0 < VW; x0 += BACK_LAP) {
      gx = Math.round(x0) + GLASS_X;
      var a = Math.max(0, gx), b = Math.min(VW, gx + GLASS_W);
      if (b <= a) continue;
      var o = Math.round(clamp(98 + (gx + GLASS_W / 2 - 240) * SLIDE, 0, REFL_W - GLASS_W));
      ctx.drawImage(T.refl.canvas, o + a - gx, 0, b - a, GLASS_H, a, CEIL + GLASS_Y, b - a, GLASS_H);
    }
    tileX(ctx, T.back.canvas, scroll * PAR_BACK, CEIL);
    for (x0 = -off, n = lap0; x0 < VW; x0 += BACK_LAP, n++) {
      if (n & 1) continue;
      Tint.rect(ctx, Math.round(x0) + 3, FLOOR - 5, 44, 5, H.trimLine, 6);
      ctx.drawImage(T.ball.canvas, Math.round(x0) + 2, FLOOR - 49);
    }
  }

  function drawBackdrop(ctx, scroll, obstacles, run) {
    scr.obs = obstacles || null; scr.L = run ? run.ledger : null; scr.scroll = scroll;
    scr.px = run ? run.px : -999; scr.py = run ? run.py : 999;
    /* HIDDEN IS WHATEVER THE PILLARS SAY IT IS. stepWorld writes
       ledger.hide too, but it does not run while Buster's tape plays,
       and the pillars' `lump` is on the tape: said again here, off the
       obstacles alone, the doodad comes back the moment the tape has
       him out of the coat. A pure function of the list, so drawing a
       frame twice changes nothing. */
    if (run && run.ledger && obstacles) {
      var any = false;
      for (var i = 0; i < obstacles.length; i++) if (obstacles[i].type === 'pillar' && obstacles[i].lump > 0 && !obstacles[i].gone) { any = true; break; }
      run.ledger.hide = any;
    }
    drawRoom(ctx, scroll);
    HallBath.warmLight(ctx, 1);
  }

  /* The lid: the rail, then a hook every 22 cm - but not where a coat
     hangs, which has its own larger hook and would crowd it.
     WHETHER A HOOK IS THERE IS A FACT ABOUT THE ROOM, so it is asked in
     the room's own coordinates (the hook's place on the rail against the
     coat's, both less the scroll): asked of rounded screen positions, as
     it once was, a hook that stood right at a coat's shoulder was there
     one frame and gone the next all the way across the screen. */
  function drawLid(ctx, scroll, obs) {
    tileX(ctx, T.lid.canvas, scroll, 0);
    var first = Math.floor(scroll / HOOK_PITCH), k, i;
    for (k = first; k * HOOK_PITCH - scroll < VW + 8; k++) {
      var hx = Math.round(k * HOOK_PITCH - scroll) + 13, hw = k * HOOK_PITCH + 13, clear = true;
      if (obs) for (i = 0; i < obs.length; i++) {
        var ob = obs[i], ow = Math.round(ob.x + scroll);
        if ((ob.type === 'pillar' && hw + 12 > ow - 9 && hw < ow + 43) ||
            (ob.type === 'boon' && !ob.warp && hw + 12 > ow - 12 && hw < ow + 12)) { clear = false; break; }
      }
      if (!clear) continue;
      ctx.drawImage(T.hookSmall.canvas, hx, 0);
      /* three hooks in four carry something */
      var hh = hash(k * 7919 + 11), d = T.dress[(hh >>> 3) % 4];
      if (hh % 4) ctx.drawImage(d.canvas, hx + 6 - (d.w >> 1), 21);
    }
  }
  function drawCeiling(ctx, scroll) { drawLid(ctx, scroll, scr.obs); }
  function drawFloor(ctx, scroll) { tileX(ctx, T.floor.canvas, scroll, FLOOR); }

  /* one coat, `rows` long from the lid's line, in slices so it can lean
     and sway; `sx` is the sprite's left edge */
  function drawCoat(ctx, k, sx, rows, lean, sway) {
    var t = RC.sprite(k, rows), y, h, dx, total = rows + 1;
    ctx.drawImage(t.canvas, 0, 0, SPR_W, NECK, sx, CEIL - NECK, SPR_W, NECK);
    for (y = 0; y < total; y += 6) {
      h = Math.min(6, total - y);
      dx = Math.round(leanPx(lean, y + 3) + sway * (y + 3) / rows);
      ctx.drawImage(t.canvas, 0, NECK + y, SPR_W, h, sx + dx, CEIL + y, SPR_W, h);
    }
  }

  function drawForm(ctx, ob, x, bot) {
    var h = FLOOR - bot, y, cut;
    if (h <= 0) return;
    Tint.rect(ctx, x + 34, bot + 2, 3, h - 2, P.void, 3);
    if (ob.form === 4 || h < 22) {
      /* too low for a boot: the cardboard box on its own, flat on the bench */
      rect(ctx, x, bot, 34, h, P.outline);
      rect(ctx, x + 1, bot + 1, 32, h - 1, P.card); rect(ctx, x + 1, bot + 1, 32, 2, P.cardLit); rect(ctx, x + 27, bot + 3, 6, h - 3, P.cardDark);
      rect(ctx, x + 14, bot + 1, 5, h - 1, P.tape); rect(ctx, x + 4, bot + 7, 7, 1, P.cardDark); rect(ctx, x + 4, bot + 9, 5, 1, P.cardDark);
      return;
    }
    if (ob.form === 3) {
      /* the boots: feet on the bench, tops at the gap, shaft between */
      for (y = FLOOR - 14 - 16; y > bot + 10 - 16; y -= 16) {
        cut = Math.max(0, bot + 10 - y);
        ctx.drawImage(T.bootShaft.canvas, 0, cut, 36, 16 - cut, x - 1, y + cut, 36, 16 - cut);
      }
      ctx.drawImage(T.bootFoot.canvas, x - 1, FLOOR - 14);
      ctx.drawImage(T.bootTop.canvas, x - 1, bot);
      return;
    }
    var cap = ob.form === 2 ? T.cap2 : ob.form === 1 ? T.cap1 : T.cap0, top = bot + cap.h;
    for (y = FLOOR - 32; y > top - 32; y -= 32) {
      cut = Math.max(0, top - y);
      ctx.drawImage(T.toteBody.canvas, 0, cut, 34, 32 - cut, x, y + cut, 34, 32 - cut);
    }
    ctx.drawImage(cap.canvas, x, bot);
  }

  function drawPillar(ctx, ob) {
    var x = Math.round(ob.x);
    if (x > VW + 12 || x + 46 < 0) return;
    var top = ob.gapY, bot = ob.gapY + ob.gapH, rows = top - CEIL;   /* LIVE: Alpha's aura moves them */
    var k = ob.kind || 0, c = COATS[k], clock = Lnum('crClock'), lean = Lnum('crLean'), gk = Lnum('crGK');
    drawForm(ctx, ob, x, bot);
    if (rows < 6) return;
    var ghost = ob.first && ob.ghost > 0 && ob.ghost < GHOST_T && !(ob.lump > 0);
    /* A COAT NOBODY IS TOUCHING HANGS STILL. It jiggles when somebody goes
       in or out or flaps inside it, and it flutters in the draught. (It
       once swayed a pixel at rest and shivered while it showed the ghost:
       drawn in slices that each round alone, a pixel of sway is not a sway
       but its slices stepping sideways at different moments - a shimmer.) */
    var sway = (ob.sw || 0) * Math.sin(clock * 15) * 3.5 + gk * Math.sin(clock * 9 + (ob.seed || 0)) * 2.5;
    Tint.rect(ctx, x + COAT_DX + COAT_W + Math.round(leanPx(lean, rows / 2)), CEIL, 3, rows - 5, P.void, 3);
    ctx.drawImage(T.hookBig.canvas, x + 10, 0);
    drawCoat(ctx, k, x + 17 - (SPR_W >> 1), rows, lean, sway);
    var live = scr.state === 'play' || scr.state === 'paused';
    if (ghost) {
      /* THE GHOST LUMP: what the coat would look like with you in it,
         shown once, on the first coat of the run */
      var gt = ob.ghost / GHOST_T, a = ctx.globalAlpha, gy = CEIL + Math.round(rows * (0.35 + 0.3 * gt));
      ctx.globalAlpha = a * Math.sin(gt * Math.PI) * 0.85;
      drawLump(ctx, k, x + 17 + Math.round(leanPx(lean, gy - CEIL)), gy);
      ctx.drawImage(T.eyes[0].canvas, x + 12, CEIL + c.eyeY - 2);
      ctx.globalAlpha = a;
    } else if (ob.lump > 0 && live) {
      /* the lump is drawn drawn in toward the coat's middle - cloth
         gathers round whatever is in it - though he is where he is */
      var ly = Math.round(ob.ly), lx = x + Math.round(17 + (ob.lx - 17) * 0.55 + leanPx(lean, ly - CEIL));
      drawLump(ctx, k, lx, ly);
      /* the eyes: wide when the hook is close, blinking now and then */
      var danger = ly - CEIL < 34, bl = wrap(clock * 0.9 + (ob.seed || 0) * 0.37, 2.6) < 0.12;
      var look = clamp(Math.round((ob.lx - 17) / 9), -1, 1);
      ctx.drawImage(T.eyes[danger ? 2 : bl ? 1 : 0].canvas, x + 12 + look, CEIL + c.eyeY - 2);
    }
    /* THE HOOK GLINTS as you rise toward it, in the coat or beside it:
       the one hard thing up here saying so. A steady glint: iron catches
       the light, it does not strobe. */
    if (live && scr.py - CEIL < 46 && Math.abs(scr.px - (x + 17)) < 44) {
      var gl = '#ffffff';
      rect(ctx, x + 14, 1, 1, 7, gl); rect(ctx, x + 11, 4, 7, 1, gl); dot(ctx, x + 12, 2, gl); dot(ctx, x + 16, 6, gl);
    }
  }
  function drawLump(ctx, k, lx, ly) {
    var set = T.lump[k], t = set[wrap(ly - CEIL, set.length)];
    ctx.drawImage(t.canvas, lx - 15, ly - 15);
  }

  /* ----------------------------------------------------------- drops */
  function kindOf(ob) { return ob.spicy ? 'warmer' : ob.whirl ? 'twirl' : 'brolly'; }

  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), kind = kindOf(ob), age = ob.age || 0;
    /* A GIFT GLOWS, AND THE LIGHT IS THE ROOM'S: the engine lays the house's
       gift glow (and the heat's three sparks) behind both gifts in here
       (HALLBATH.giftGlow), so this file draws only the things themselves.
       An umbrella is a hazard and has never had any light on it. */
    if (kind === 'warmer') {
      blitBelowCeil(ctx, T.warmer.canvas, x - 6, y - 7);
      return;
    }
    if (kind === 'twirl') {
      var f = T.twirl[Math.floor(wrap(age * 9, 4))];
      blitBelowCeil(ctx, f.canvas, x - 12, y - 9);
      return;
    }
    if (!(ob.st > 0)) { blitBelowCeil(ctx, T.brollyShut.canvas, x - 5, y - 12); return; }
    /* just popped: half open for a twelfth of a second */
    blitBelowCeil(ctx, (ob.openT < 0.08 ? T.brollyHalf : T.brolly).canvas, x - 22, y - 8);
  }
  function drawDropSpot(ctx, ob) {
    if (ob.broken > 0) return;
    var k = clamp((ob.y - CEIL) / (FLOOR - CEIL), 0, 1), kind = kindOf(ob);
    var w = (kind === 'brolly' ? (ob.st > 0 ? 30 : 12) : 14) - Math.round(6 * k);
    Tint.rect(ctx, Math.round(ob.x - w / 2), FLOOR, w, 2,
              kind === 'warmer' ? P.warmDeep : kind === 'twirl' ? P.twirlDeep : H.oakDark, 5 + Math.round(8 * k));
  }
  function drawDropSplat(ctx, ob) {
    var x = Math.round(ob.x), kind = kindOf(ob), a = ctx.globalAlpha;
    ctx.globalAlpha = a * clamp(ob.broken / 0.5, 0, 1);
    Tint.rect(ctx, x - 12, FLOOR, 24, 1, H.oakDark, 7);
    if (kind === 'warmer') ctx.drawImage(T.warmer.canvas, x - 6, FLOOR - 14);
    else if (kind === 'twirl') ctx.drawImage(T.twirl[0].canvas, x - 12, FLOOR - 19);
    else ctx.drawImage(T.brollyFlat.canvas, x - 15, FLOOR - 7);
    ctx.globalAlpha = a;
  }

  /* THE CAP on its hook: the spare life, wearing the jade every spare
     life wears. In a crow's talons (held) there is no hook to draw. */
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    var x = Math.round(ob.x + ob.dx), y = Math.round(ob.y + ob.dy), age = ob.age || 0;
    var onHook = !ob.held && !ob.away && ob.dx === 0 && ob.dy === 0;
    if (onHook) ctx.drawImage(T.hookBig.canvas, Math.round(ob.x) - 7, 0);
    var pulse = 0.8 + 0.2 * Math.sin((ob.phase || 0) + age * 2.6), r = Math.round(20 + pulse * 6);
    glow(ctx, x, y, r, 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')',
         'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    var sw = onHook ? Math.round(Math.sin(age * 2 + (ob.phase || 0)) * 1) : 0;
    ctx.drawImage(T.capSprite.canvas, x - 9 + sw, y - 7);
    for (var i = 0; i < 3; i++) {
      var k = wrap((ob.phase || 0) * 0.22 + age * 0.3 + i * 0.34, 1);
      dot(ctx, x - 6 + i * 6, y + 9 + Math.round(k * 8), i === 1 ? P.lifePale : P.lifeJade);
    }
  }

  function drawLitter(ctx, ob) {
    var t = T.litter[ob.kind] || T.litter[0];
    ctx.drawImage(t.canvas, Math.round(ob.x), FLOOR - t.h + 1);
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'litter') drawLitter(ctx, ob);
    else if (ob.type === 'boon') drawBoon(ctx, ob);
    else if (ob.type === 'drop') { if (ob.broken > 0) drawDropSplat(ctx, ob); else drawDrop(ctx, ob); }
  }

  /* Over the room, under the doodad: the hush of being inside a coat,
     the lint he leaves coming out, and the draught made visible. */
  function drawOverlay(ctx, obstacles, run) {
    var L = run && run.ledger; if (!L) return;
    var clock = L.crClock || 0, gk = L.crGK || 0, i;
    if (L.crHush > 0.02) Tint.rect(ctx, 0, 0, VW, VH, P.void, 2.2 * L.crHush);
    if (L.crPt > 0) {
      /* the puff of lint: eight flecks opening out and sinking, pinned to
         the room (it goes by with the coat it came out of) */
      var k = 1 - L.crPt / 0.6, px = L.crPx - ((run.scroll || 0) - L.crPs), a = ctx.globalAlpha;
      ctx.globalAlpha = a * (1 - k * k);
      for (i = 0; i < 8; i++) {
        var an = i / 8 * TAU + 0.4, rr = 5 + k * 16;
        rect(ctx, Math.round(px + Math.cos(an) * rr), Math.round(L.crPy + Math.sin(an) * rr * 0.7 + k * k * 10), (i & 1) + 1, 1, i % 3 ? P.lint : '#ffffff');
      }
      ctx.globalAlpha = a;
    }
    if (gk > 0.02 || L.crGPh === 1) {
      /* the door's light coming in from the right: brightest at the edge */
      var lk = L.crGPh === 1 ? 0.6 + 0.4 * Math.sin(clock * 16) : gk;
      for (i = 0; i < 5; i++) Tint.rect(ctx, VW - 150 + i * 30, CEIL, 30, LANE_H, '#ffe2a8', lk * (0.5 + i * 0.75));
    }
    if (gk > 0.02) {
      /* THE DRAUGHT: long pale streaks going left across the lane, lint
         streaming on it, and a scarf off somebody's hook tumbling through
         (pale, see-through, harmless: it has no edge and no box) */
      var a2 = ctx.globalAlpha;
      for (i = 0; i < 26; i++) {
        var hh = hash(i * 977 + 13), y = CEIL + 8 + (hh % (LANE_H - 16)), sp = 520 + (hh >>> 8) % 300;
        var x = VW + 60 - wrap(clock * sp + (hh >>> 4) % 700, VW + 160), len = 22 + (hh >>> 12) % 34;
        ctx.globalAlpha = a2 * gk * (i % 3 ? 0.5 : 0.85);
        rect(ctx, Math.round(x), y, len, 1, P.wind);
        if (i % 3 === 0) rect(ctx, Math.round(x) + 4, y + 1, len - 10, 1, '#ffffff');
        rect(ctx, Math.round(x) - 6 - (i % 5) * 3, y + 3 + Math.round(Math.sin(clock * 12 + i) * 3), 2, 1, P.lint);
      }
      var gc = L.crGC || 0, sx = VW + 30 - gc * 300, sy = CEIL + 70 + Math.sin(gc * 5) * 26;
      ctx.globalAlpha = a2 * gk * 0.55;
      for (i = 0; i < 16; i++) {
        var wy = Math.round(sy + Math.sin(gc * 11 + i * 0.55) * 5 + i * 0.6);
        rect(ctx, Math.round(sx) + i * 2, wy, 2, 5, i % 5 === 2 ? '#75706c' : '#b0aba6');
      }
      ctx.globalAlpha = a2;
    }
  }

  /* The porch's still of the room, and the picture behind the level
     select: the board, three coats on their hooks, a tote, the bench. A
     pure function of scroll. */
  var MENU = [[70, 0, 104, 0], [210, 1, 122, 3], [356, 3, 110, 3], [560, 2, 96, 1]];
  function drawMenuBackdrop(ctx, scroll) {
    drawRoom(ctx, scroll);
    HallBath.warmLight(ctx, 1);
    drawLid(ctx, scroll, null);
    for (var i = 0; i < MENU.length; i++) {
      var m = MENU[i], x = Math.round(wrap(m[0] - scroll, 720)) - 120;
      if (x > VW + 12 || x + 46 < 0) continue;
      var rows = m[2], bot = CEIL + rows + 84;
      drawForm(ctx, { form: m[3] }, x, bot);
      ctx.drawImage(T.hookBig.canvas, x + 10, 0);
      drawCoat(ctx, m[1], x + 17 - (SPR_W >> 1), rows, 0, 0);
    }
    drawFloor(ctx, scroll);
  }

  /* ========================================================= THE COVER
     The rail and its hooks, the mirror's glass behind, the bench below;
     the coats are the columns' upper halves and the green tote their
     lower; and in one coat in three there is ALREADY SOMEBODY: the lump
     and two eyes in the collar, which is the whole bay in one picture.
     A black umbrella parachutes down the odd spans. */
  /* a garment shrunk by area to a card's size, baked the first time that
     size is asked for (a cover never rolls dice; a bake is not one) */
  T.card = {};
  function shrinkTo(src, sx, sy, sw, sh, dw, dh) {
    var d = src.ctx.getImageData(sx, sy, sw, sh).data, t = makeCanvas(dw, dh), g = t.ctx, x, y;
    var kx = sw / dw, ky = sh / dh;
    for (y = 0; y < dh; y++) for (x = 0; x < dw; x++) {
      var x0 = Math.floor(x * kx), x1 = Math.max(x0 + 1, Math.floor((x + 1) * kx)), y0 = Math.floor(y * ky), y1 = Math.max(y0 + 1, Math.floor((y + 1) * ky));
      var r = 0, gg = 0, b = 0, a = 0, n = 0;
      for (var yy = y0; yy < y1 && yy < sh; yy++) for (var xx = x0; xx < x1 && xx < sw; xx++) {
        var i = (yy * sw + xx) * 4, al = d[i + 3] / 255; r += d[i] * al; gg += d[i + 1] * al; b += d[i + 2] * al; a += al; n++;
      }
      if (n && a >= n * 0.5) { g.fillStyle = 'rgb(' + Math.round(r / a) + ',' + Math.round(gg / a) + ',' + Math.round(b / a) + ')'; g.fillRect(x, y, 1, 1); }
    }
    return t;
  }
  function cardCoat(k, dw, dh) {
    var key = 'c' + k + '_' + dw + '_' + dh;
    if (T.card[key]) return T.card[key];
    var rows = clamp(Math.round(dh * 44 / Math.max(6, dw - 2)), 46, 190), src = RC.sprite(k, rows);
    return (T.card[key] = shrinkTo(src, 2, NECK, SPR_W - 4, rows + 1, dw, dh));
  }
  function heroCoat(k, lane, big) {
    var key = 'h' + k + '_' + lane;
    if (T.card[key]) return T.card[key];
    var rows = 112, sc = Math.min(1, (lane * 0.86) / rows), src = RC.sprite(k, rows);
    var t = shrinkTo(src, 0, 0, SPR_W, rows + NECK + 1, Math.max(8, Math.round(SPR_W * sc)), Math.max(10, Math.round((rows + NECK + 1) * sc)));
    t.sc = sc; t.neck = Math.round(NECK * sc); t.rows = Math.round(rows * sc); t.lr = Math.max(2, Math.round(11 * sc));
    return (T.card[key] = t);
  }

  var COVER = {
    ink: '#3a2412',
    halo: { colour: '#f6f1e2', pad: 3, strength: 5 },
    back: function (ctx, S) {
      var x = S.x, w = S.w, i, cap = S.top + Math.round(S.lane * 0.62);
      /* the bay's own wall: greige over the white wainscot, the bench's back board */
      rect(ctx, x, S.y, w, S.h, H.wall);
      for (i = S.top; i < cap; i++) rect(ctx, x, i, w, 1, mix(H.wallLit, H.wall, (i - S.top) / Math.max(1, cap - S.top)));
      rect(ctx, x, cap, w, S.floor - cap, H.trim); rect(ctx, x, cap, w, 1, H.trimLine);
      /* the mirror under the rail, going by at the backdrop's depth: white
         boards, the cool glass, the oak door in it with its three lites */
      var lap = Math.round(w * 1.9), mw = Math.round(w * 0.62), mh = Math.round(S.lane * 0.84);
      var my = S.top + Math.max(1, Math.round(S.lane * 0.065));              /* his whole mirror: a hand under the hooks to a hand over the bench */
      var mx = x + Math.round(w * 0.5) - Math.round(wrap(S.s * 0.5, lap));
      for (i = 0; i < 2; i++, mx += lap) {
        var a = Math.max(x, mx), b = Math.min(x + w, mx + mw);
        if (b <= a) continue;
        rect(ctx, a, S.top, b - a, S.floor - S.top, H.trim);
        var ga = Math.max(x, mx + 2), gb = Math.min(x + w, mx + mw - 3);
        if (gb > ga) {
          rect(ctx, ga, my, gb - ga, mh, '#a3b3b1');
          var da = Math.max(ga, mx + Math.round(mw * 0.42)), db = Math.min(gb, mx + Math.round(mw * 0.72));
          if (db > da) {
            rect(ctx, da, my, db - da, mh, '#b09a7c');
            for (var li = 0; li < 4; li++) rect(ctx, da + 1, my + 1 + Math.round((li + 0.3) * mh / 4.3), Math.max(0, db - da - 2), Math.max(1, Math.round(mh / 4.3) - 2), '#75868a');
          }
          Tint.rect(ctx, ga, my, gb - ga, 1, P.void, 5);
        }
      }
      /* SOMEBODY IS ALREADY IN ONE: a whole coat on the rail behind the
         lane, as tall as the card allows, with the lump in it and two eyes
         in its collar - the bay in one picture */
      /* it crosses the card slowly, right to left, and a new one follows it in */
      var hl = w + Math.round(SPR_W * Math.min(1, S.lane * 0.86 / 112)) + 6, hs = S.s * 0.3 + w * 0.45;
      var hk = ((Math.floor(hs / hl) % 4) + 4) % 4;
      var hero = heroCoat(hk, S.lane, S.big), hx = x + w - Math.round(wrap(hs, hl));
      if (hx + hero.w > x && hx < x + w) {
        var bob = Math.round(Math.sin(S.t * 2.2) * 1.5), hc = COATS[hk];
        ctx.drawImage(hero.canvas, hx, S.top - hero.neck);
        var lr = hero.lr, lcx = hx + (hero.w >> 1), lcy = S.top + Math.round(hero.rows * 0.6) + bob;
        rect(ctx, lcx - lr + 1, lcy - lr, lr * 2 - 2, lr * 2, hc.hi); rect(ctx, lcx - lr, lcy - lr + 1, lr * 2, lr * 2 - 2, hc.hi);
        rect(ctx, lcx - lr + 2, lcy - lr + 2, lr * 2 - 3, lr * 2 - 3, hc.mid);
        rect(ctx, lcx - lr + 1, lcy - lr + 1, Math.max(1, lr - 1), Math.max(1, lr - 1), hk === 3 ? '#f2efea' : mix(hc.hi, '#ffffff', 0.3));
        rect(ctx, lcx - lr + 2, lcy + lr - 1, lr * 2 - 3, 1, hc.seam); rect(ctx, lcx + lr - 1, lcy - lr + 2, 1, lr * 2 - 3, hc.seam);
        Tint.rect(ctx, lcx - lr + 2, lcy + lr, lr * 2 - 2, 1, P.void, 6);
        if (wrap(S.t * 0.7, 2.4) > 0.1) {
          var es = Math.max(1, Math.round(hero.sc * 3)), ey = S.top + Math.round(hc.eyeY * hero.sc) - (es >> 1);
          rect(ctx, lcx - es - 1, ey, es, es + 1, P.eye); rect(ctx, lcx + 1, ey, es, es + 1, P.eye);
          if (es > 1) { rect(ctx, lcx - es, ey + es - 1, 1, 2, P.pupil); rect(ctx, lcx + 2, ey + es - 1, 1, 2, P.pupil); }
        }
      }
      var bb = Math.max(2, Math.round(20 * S.k));
      rect(ctx, x, S.floor - bb, w, bb, H.trim); rect(ctx, x, S.floor - bb, w, 1, H.trimLine);
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var ov = Math.max(1, Math.round(5 * S.k));
      if (end === 'bottom') {
        /* the tote: black-green, its felt strap, the box on its lid; hard-edged */
        Tint.rect(ctx, x + w, y, ov, h, P.void, 4);
        rect(ctx, x, y, w, h, P.outline); rect(ctx, x + 1, y + 1, w - 2, h - 1, P.tote);
        rect(ctx, x + 2, y + 1, Math.max(1, Math.round(w * 0.2)), h - 1, P.toteLit);
        rect(ctx, x + w - 2 - Math.max(1, Math.round(w * 0.2)), y + 1, Math.max(1, Math.round(w * 0.2)), h - 1, P.toteDark);
        rect(ctx, x + Math.round(w * 0.55), y + 1, Math.max(1, Math.round(w * 0.14)), h - 1, P.strap);
        var ch = Math.min(h, Math.max(2, Math.round(14 * S.k)));
        if (p.i & 1) { rect(ctx, x, y, w, ch, P.outline); rect(ctx, x + 1, y + 1, w - 2, ch - 1, P.card); rect(ctx, x + 1, y + 1, w - 2, 1, P.cardLit); }
        return;
      }
      /* the coat: the room's own garment, shrunk to the card - hood,
         shoulders, sleeves and hem - on its hook */
      var k = ((p.i % 4) + 4) % 4, t = cardCoat(k, w + ov * 2 + 2, h);
      Tint.rect(ctx, x + w + ov, y, Math.max(1, ov - 1), h - 1, P.void, 3);
      ctx.drawImage(t.canvas, x - ov - 1, y);
    },
    ceiling: function (ctx, S) {
      var x = S.x, w = S.w, lid = S.top - S.y, i;
      rect(ctx, x, S.y, w, lid, H.trim); rect(ctx, x, S.y, w, 1, H.trimShade);
      rect(ctx, x, S.top - 1, w, 1, H.iron);
      /* a hook over every coat, and one between */
      var hw = Math.max(2, Math.round(9 * S.k)), hh = Math.max(3, lid - 2);
      for (i = 0; i < S.pillars.length; i++) {
        var px = S.pillars[i].x + ((S.pw - hw) >> 1);
        rect(ctx, px, S.top - hh, hw, hh, H.iron); rect(ctx, px, S.top - hh, 1, hh, H.ironSheen);
        var mid = px + Math.round(S.period / 2);
        rect(ctx, mid, S.top - hh + 1, hw, hh - 1, H.iron); rect(ctx, mid, S.top - hh + 1, 1, hh - 1, H.ironSheen);
      }
    },
    floor: function (ctx, S) {
      var x = S.x, w = S.w, f = S.floor, b = S.y + S.h, oak = Math.max(2, Math.round((b - f) * 0.45));
      rect(ctx, x, f, w, b - f, H.trim);
      rect(ctx, x, f, w, oak, H.benchOak); rect(ctx, x, f, w, 1, '#f6e4bc'); rect(ctx, x, f + oak - 1, w, 1, H.oakDark);
      if (f + oak + 1 < b) rect(ctx, x, f + oak, w, 1, H.trimShade);
    },
    /* an open black umbrella coming down, swaying, and its shadow on the oak */
    drop: function (ctx, d, S) {
      var ex = d.x + Math.round(Math.sin(S.t * 2.1 + d.i) * 2), ey = d.y, hw = Math.max(3, Math.round(20 * S.k * 1.1));
      Tint.rect(ctx, ex - hw + 1, S.floor - 1, hw * 2 - 1, 1, P.void, 4 + Math.round(6 * d.f));
      if (d.f < 0.12) { rect(ctx, ex - 1, ey - 2, 3, 6, P.brolly); return; }
      rect(ctx, ex - hw + 2, ey - 3, hw * 2 - 3, 1, P.brollyRib);
      rect(ctx, ex - hw + 1, ey - 2, hw * 2 - 1, 1, P.brolly);
      rect(ctx, ex - hw, ey - 1, hw * 2 + 1, 2, P.brolly);
      rect(ctx, ex - hw, ey - 1, 1, 2, P.brollyRib); rect(ctx, ex + hw, ey - 1, 1, 2, P.brollyRib); rect(ctx, ex, ey - 2, 1, 3, P.brollyRib);
      rect(ctx, ex, ey + 1, 1, Math.max(3, Math.round(14 * S.k * 1.1)), P.shaft);
    }
  };

  /* ======================================================= GENERATION */

  /* One coat over one hard thing. The coat's kind and the form are
     rolled here; a short column is the boots (a boot is not a metre
     tall), a tall one may be the tote with the crook umbrella in it.
     EVERY field that will ever change is here from birth, as a number
     or a boolean: lump/inK/lx/ly/sw are THE LUMP, pay is the plank's
     worth, hard is the spin's answer, ghost the first coat's show. */
  function makePillar(x, gapY, gapH, run) {
    var L = run && run.ledger, n = L ? (L.crN = (L.crN || 0) + 1) : 0;
    /* A COAT IS NEVER A STUB. The engine rolls the gap's top anywhere
       from 34 rows under the lid, and a 34-row coat is a collar: nothing
       you could be a lump in. Its roll is mapped, in order and in
       proportion, onto a lane whose coats are at least COAT_MIN long and
       whose standing things may be as short as FORM_MIN (a boot is). */
    gapH = Math.round(gapH);
    var lo = CEIL + END_MIN, hi = FLOOR - END_MIN - gapH;
    var k01 = hi > lo ? clamp((gapY - lo) / (hi - lo), 0, 1) : 0.5;
    gapY = Math.round(CEIL + COAT_MIN + k01 * (FLOOR - FORM_MIN - gapH - (CEIL + COAT_MIN)));
    var h = FLOOR - (gapY + gapH);
    /* a hood alone is 22 rows: a short coat is the vest or the fleece,
       which are shoulders by row 14 and read as a coat at any length */
    /* the four kinds come round evenly: each pillar takes the next from a
       shuffled bag of four, so no screen is three black coats in a row */
    var kind = randInt(0, 3);
    if (L) {
      if (!L.crBag || !L.crBag.length) {
        L.crBag = [0, 1, 2, 3];
        for (var bi = 3; bi > 0; bi--) { var bj = randInt(0, bi), bt = L.crBag[bi]; L.crBag[bi] = L.crBag[bj]; L.crBag[bj] = bt; }
      }
      kind = L.crBag.pop();
    }
    var form = h < 26 ? 4 : h <= 46 ? 3 : (h >= 72 && chance(0.3)) ? 2 : chance(0.5) ? 0 : 1;
    return { type: 'pillar', x: x, w: 34, gapY: Math.round(gapY), gapH: Math.round(gapH),
             kind: kind, form: form, seed: randInt(1, 997),
             lump: 0, inK: 0, lx: 0, ly: 0, sw: 0, pay: 1, hard: false,
             first: n === 1, ghost: 0, scored: false };
  }

  /* No spikes in here (the tune shuts the gate); the maker still answers. */
  function makeSpikes(x, side, count, maxLen, run) {
    return { type: 'spike', x: Math.round(x), side: 'floor', w: 1, spikes: [] };
  }

  /* One maker for the umbrella and the hand-warmer (the purple twirl is
     the engine's flag, set after this returns, and read by kindOf on
     every draw and step). There is no gold in here. st: 0 shut, 1 open. */
  function makeDrop(x, spicy, fall, run, want) {
    return { type: 'drop', x: x, y: CEIL + 4, vy: fall, w: 10, spicy: !!spicy, gold: false, broken: 0,
             st: 0, t: 0, openT: 0, sp: rand(0, TAU), spin: 0, spinRate: 0,
             placed: false, tw: 0, girth: false, lx: x,
             landCry: spicy ? 'pat' : 'rack.fold',
             burst: spicy ? [P.warmLit, P.warm] : [P.brollyRib, P.brolly], splat: SPLAT_TIME };
  }

  function makeLitter(x, run) { return { type: 'litter', x: Math.round(x), w: 12, kind: randInt(0, 3) }; }

  /* THE CAP hangs on a hook up at the lid, between planks: the spare
     life is the one gift you fetch from beside the thing that kills. */
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: CEIL + 18, w: 14, dx: 0, dy: 0, taken: false, phase: rand(0, TAU),
             name: BOON_NAME, burst: [P.lifePale, P.lifeJade, P.capLit, '#ffffff'] };
  }

  /* ============================================================ BOXES
     A coat has NO BOX (unless the spin has made it a wall: ob.hard).
     Everything standing on the bench has, drawn to the pixel: the tote
     and the boots the full 34, the crook umbrella a 12 px post over the
     tote. An umbrella in the air: its canopy, its ferrule, its shaft. */
  var CROOK_H = 46;
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var bot = ob.gapY + ob.gapH, h = FLOOR - bot;
      if (ob.hard && ob.gapY - CEIL > 4) out.push([ob.x - 1, CEIL, 36, ob.gapY - CEIL - 2]);
      if (h > 0) {
        if (ob.form === 2 && h > CROOK_H) {
          out.push([ob.x + 11, bot, 12, CROOK_H]);
          out.push([ob.x, bot + CROOK_H - 1, 34, h - CROOK_H + 1]);
        } else out.push([ob.x, bot, 34, h]);
      }
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      if (ob.spicy) out.push([ob.x - 5, ob.y - 6, 10, 12]);
      else if (ob.whirl) out.push([ob.x - 9, ob.y - 8, 18, 16]);
      else if (!(ob.st > 0)) out.push([ob.x - 3, ob.y - 7, 6, 20]);
      else {
        out.push([ob.x - 18, ob.y - 4, 36, 8]);
        out.push([ob.x - 8, ob.y - 7, 16, 3]);
        out.push([ob.x - 1, ob.y + 4, 3, 17]);
      }
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 8, ob.y + ob.dy - 6, 16, 12]);
    }
    return out;
  }

  /* ========================================================== PHYSICS
     stepDrop owns every drop and is CLONE-SAFE for Pepper: no dice but
     the drop's own, it writes only the drop it is handed (and
     ledger.cry), it moves by increments, and it reads the draught from
     the ledger's own numbers.
       THE HAND-WARMER falls at DROP_GRAV.
       THE PURPLE UMBRELLA floats down at 70, swaying.
       AN UMBRELLA falls shut for SHUT_T, pops, then parachutes at
       CHUTE_V swaying +-SWAY_A; in the draught it lifts and slides left.
       On its first step it is moved clear of any coat's hook, so one
       never comes down the middle of a gap. */
  function stepDrop(ob, dt, obstacles, run) {
    var kind = kindOf(ob), L = run && run.ledger, gk = (L && L.crGK) || 0;
    if (kind === 'warmer') {
      ob.vy += DROP_GRAV * dt; ob.y += ob.vy * dt;
      return ob.y >= FLOOR - 7;
    }
    ob.sp += SWAY_W * dt;
    if (kind === 'twirl') {
      ob.vy = approach(ob.vy, 70, 300 * dt); ob.y += ob.vy * dt;
      ob.x += Math.cos(ob.sp) * 7 * SWAY_W * dt;
      return ob.y >= FLOOR - 11;
    }
    if (!ob.placed) {
      ob.placed = true;
      for (var i = 0; i < obstacles.length; i++) {
        var p = obstacles[i];
        if (p.type !== 'pillar') continue;
        var d = ob.x - (p.x + 17);
        if (Math.abs(d) < KEEP_OFF) { ob.x = p.x + 17 + (d < 0 ? -KEEP_OFF : KEEP_OFF); break; }
      }
    }
    if (!(ob.st > 0)) {
      ob.t += dt; ob.vy += SHUT_G * dt; ob.y += ob.vy * dt;
      if (ob.t >= SHUT_T) {
        ob.st = 1; ob.openT = 0; ob.vy = Math.min(ob.vy, 90); if (L && !L.cry) L.cry = 'rack.pop';
        /* AN OPEN UMBRELLA IS NOT A POINT. Saddam's tail and Pickle's face
           both reach for a drop's (x, y), and an open canopy's rim is 20 px
           from its own: it touched him before the tail could find it, and
           the push on it was never more than half strength. `girth` has the
           engine measure to its boxes instead, so it is flicked and shoved
           exactly as any drop is. Shut, it is small, and stays a point. */
        ob.girth = !ob.whirl && !ob.spicy;
      }
    } else {
      /* AN OPEN UMBRELLA IS A SAIL. `lx` is where this step left it, so
         whatever it has moved by since - less the room's own scroll, which
         the engine has just taken off it - is somebody's shove: Pickle's face. A thing this wide and
         this slow is in his way for two seconds, and a shove that sends a
         falling crumb wide of him only leans on it; so the canopy takes the
         shove as the wind it is and is carried SAIL times further. */
      var shove = ob.openT > 0 ? ob.x - ob.lx + ((run && run.speed) || 0) * dt : 0;
      if (shove > 0.01 || shove < -0.01) ob.x += shove * KNOB.sail;
      ob.openT += dt;
      ob.vy = approach(ob.vy, CHUTE_V - (CHUTE_V + GUST_RISE) * gk, 260 * dt);
      ob.y += ob.vy * dt;
      ob.x += (Math.cos(ob.sp) * SWAY_A * SWAY_W - GUST_SLIDE * gk) * dt;
      /* the lid is iron: an umbrella lifted into it stops there */
      if (ob.y < CEIL + 9) { ob.y = CEIL + 9; if (ob.vy < 0) ob.vy = 0; }
      ob.lx = ob.x;
    }
    return ob.y >= FLOOR - BROLLY_FOOT;
  }

  /* ======================================================== THE WORLD */

  var tallyN = {};
  function resetTally() {
    tallyN.lumps = 0; tallyN.hidTime = 0; tallyN.hidPlanks = 0; tallyN.planks = 0;
    tallyN.gusts = 0; tallyN.gustTime = 0; tallyN.twins = 0; tallyN.hookTinks = 0;
    tallyN.exitHem = 0; tallyN.exitSide = 0; tallyN.time = 0;
  }
  resetTally();
  var forceGust = false;

  /* is the doodad's centre inside this coat? The coat's silhouette as a
     box, pushed over by the draught's lean at his height, with `m` px
     of give (positive while he is already in: it does not flicker). */
  function inCoat(ob, px, py, lean, m) {
    var x0 = ob.x + COAT_DX + leanPx(lean, py - CEIL);
    return px >= x0 - m && px <= x0 + COAT_W + m && py <= ob.gapY + m && py >= CEIL - 4;
  }

  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, i, ob;
    if (!L.crInit) {
      L.crInit = true; L.crClock = 0; L.crLean = 0; L.crGK = 0; L.crGPh = 0; L.crGT = GUST_FIRST; L.crGC = 0;
      L.crHush = 0; L.crPt = 0; L.crPx = 0; L.crPy = 0; L.crPs = 0; L.crHookT = 0; L.crWas = false;
      if (!(run.time > 1)) resetTally();
    }
    L.crClock += dt; tallyN.time += dt;
    var px = run.px, py = run.py, lean = L.crLean;
    /* the spin makes a coat a wall, like any pillar - if the engine says
       he is spinning (run.whirl; see the header). The margin keeps the
       last frames of a spin from closing a wall on a doodad the coat
       would have swallowed a frame later. */
    var spinning = run.whirl > 0.15;
    var can = !spinning && !run.under && !run.grace;
    var inOb = null;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'pillar' || ob.gone) continue;
      ob.hard = !!spinning;
      var was = ob.lump > 0;
      var now = can && !inOb && inCoat(ob, px, py, lean, was ? HYST : -1);
      if (now) {
        inOb = ob;
        if (!was) {
          ob.lump = 1; ob.sw = 1; tallyN.lumps++;
          if (ob.pay !== 0) { ob.pay = 0; tallyN.hidPlanks++; }
          if (!L.cry) L.cry = 'rack.in';
        } else if (run.flap) {
          /* a flap inside a coat: the whole coat jumps, and it sounds like it */
          ob.sw = Math.max(ob.sw, 0.6);
          if (!L.cry) L.cry = 'rack.muff';
        }
        /* where the lump is IN the coat: his x against the coat's, from
           before this frame's scroll took the coat left (he follows it) */
        ob.lx = clamp(px - (ob.x + run.speed * dt), COAT_DX + 2, COAT_DX + COAT_W - 2);
        ob.ly = py;
        tallyN.hidTime += dt;
      } else if (was) {
        ob.lump = 0; ob.sw = 1;
        if (py > ob.gapY) tallyN.exitHem++; else tallyN.exitSide++;
        if (!L.cry) L.cry = 'rack.out';
        L.crPt = 0.6; L.crPx = px; L.crPy = Math.min(py, ob.gapY + 4); L.crPs = run.scroll;
      }
      ob.inK = approach(ob.inK, ob.lump, dt * 8);
      ob.sw = Math.max(0, ob.sw - dt * 1.6);
      /* the caption is a string and strings are not on Buster's tape, so
         it is said again from `pay` (which is) every frame */
      ob.payNote = ob.pay === 0 ? PAY_NOTE : '';
      if (ob.first && ob.ghost < GHOST_T && ob.x < 452) ob.ghost += dt;
    }
    /* what the engine is told: he is not to be drawn, he is in the down,
       and the coat is carrying him. STATE keys, so said every frame. */
    L.hide = !!inOb;
    if (inOb) L.phys = PHYS_IN; else if (L.phys) delete L.phys;
    L.crHush = approach(L.crHush, inOb ? 1 : 0, dt * 5);
    if (L.crPt > 0) L.crPt -= dt;

    /* THE HOOK TINKS when he comes up under the lid, in a coat or not */
    var near = py - (run.hr || 11) < CEIL + HOOK_NEAR;
    if (near && !L.crWas && L.crHookT <= 0 && !run.grace) { if (!L.cry) L.cry = 'rack.hook'; L.crHookT = 0.5; tallyN.hookTinks++; }
    L.crWas = near; if (L.crHookT > 0) L.crHookT -= dt;

    /* THE DRAUGHT. 0: waiting; 1: the door (latch, the coats lean toward
       it, its light at the edge) for GUST_TELL; 2: the wind for GUST_BLOW. */
    if (L.crGPh === 0) {
      if (run.late || forceGust) {
        L.crGT -= dt;
        /* not while a save's banner is up (run.grace): the door waits its turn */
        if ((L.crGT <= 0 || forceGust) && !run.grace) {
          forceGust = false; L.crGPh = 1; L.crGC = 0;
          L.cry = 'rack.door'; L.warn = 'draught';
        }
      }
    } else {
      L.crGC += dt;
      if (L.crGPh === 1 && L.crGC >= GUST_TELL) { L.crGPh = 2; L.crGC = 0; tallyN.gusts++; if (!L.cry) L.cry = 'rack.gust'; }
      else if (L.crGPh === 2 && L.crGC >= GUST_BLOW) {
        L.crGPh = 0;
        L.crGT = run.score >= TWIN_AT ? GUST_GAP_LATE : rand(GUST_GAP[0], GUST_GAP[1]);
      }
    }
    var blowing = L.crGPh === 2;
    if (blowing) tallyN.gustTime += dt;
    L.crGK = approach(L.crGK, blowing ? 1 : 0, dt * (blowing ? 4 : 2.2));
    L.crLean = approach(L.crLean, L.crGPh === 1 ? LEAN_TELL : blowing ? LEAN_BLOW + Math.sin(L.crClock * 7) * 1.5 : 0,
                        dt * (blowing ? 60 : 9));
    L.drift = (inOb ? run.speed : 0) + (run.grace ? 0 : GUST_PUSH * L.crGK);

    /* UMBRELLAS IN TWOS, from TWIN_AT: a new plain umbrella brings a
       second down beside it. `tw` marks one that has been counted. */
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'drop' || ob.tw !== 0) continue;
      ob.tw = 1;
      if (run.score >= TWIN_AT && !ob.spicy && !ob.whirl && !ob.sour && !ob.gold && !ob.held && !(ob.broken > 0) &&
          !(ob.st > 0) && ob.y < CEIL + 40 && chance(TWIN_P)) {
        var twin = makeDrop(ob.x + (chance(0.5) ? -1 : 1) * rand(74, 104), false, rand(4, 24), run, 'plain');
        twin.tw = 1;
        if (twin.x < VW + 20 && twin.x > 200) { run.born.push(twin); tallyN.twins++; }
      }
    }
  }

  /* the state, for the draws (a dying doodad is drawn by the engine, so
     the lump must not be) */
  function stepScreen(dt, state, run) { scr.state = state; }

  /* ============================================================= TUNE
     The room's "forgiving joke": the lowest bar in the Hall. */
  var TUNE = {
    speedStart: 112, speedMax: 174, speedRamp: 0.83,   /* MASTER's 112 -> 174; the ramp is the Couch's           */
    gapStart: 106, gapMin: 82, gapRamp: 0.30,          /* never under 82: the lid kills                           */
    spacingStart: 230, spacingMin: 188, spacingRamp: 0.43,
    gapDrift: 52,
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,  /* no spikes: the hooks are the lid                      */
    dropScore: 8,                                      /* umbrellas from 8                                        */
    dropEvery: 5.0, dropEveryMin: 2.5, dropEveryRamp: 0.04,   /* sparse: an umbrella is in the air four seconds, 41 px wide */
    dropAheadMin: 10, dropAheadMax: 300,               /* from the right edge to just ahead of him: they cross him at every height */
    dropFallMin: 4, dropFallMax: 30,
    spicyChance: 0.07, whirlChance: 0.06,              /* the hand-warmer; the purple umbrella                    */
    boonChance: 0.032, boonGap: 10,                    /* the cap                                                 */
    lateScore: 14                                      /* the draught arms (run.late)                             */
  };

  /* test hooks for the harness */
  function force(what) { if (what === 'gust') forceGust = true; }
  function tally() { return tallyN; }

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, tiles: T, TUNE: TUNE,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: true, END_MIN: END_MIN,
    DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, BOON_NAME: BOON_NAME,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat,
    drawOverlay: drawOverlay,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop,
    makeLitter: makeLitter, makeBoon: makeBoon,
    rectsFor: rectsFor, stepDrop: stepDrop, stepWorld: stepWorld, stepScreen: stepScreen,
    force: force, tally: tally, KNOB: KNOB
  };
})();

/* THE BAY'S OWN VOICES. Registered once, at load; played only through
   ledger.cry and landCry. */
(function () {
  if (!window.Audio3 || !Audio3.define) return;
  /* going in: a soft fwump, all low */
  Audio3.define('rack.in', function () {
    Audio3.noise({ freq: 240, dur: 0.18, vol: 0.36, q: 0.7 });
    Audio3.tone({ from: 150, to: 62, dur: 0.16, type: 'sine', vol: 0.3 });
  });
  /* coming out: a pop and a breath of lint */
  Audio3.define('rack.out', function () {
    Audio3.tone({ from: 300, to: 820, dur: 0.07, type: 'triangle', vol: 0.22 });
    Audio3.noise({ freq: 2000, dur: 0.07, vol: 0.1, delay: 0.03 });
  });
  /* a flap with a coat round it */
  Audio3.define('rack.muff', function () {
    Audio3.noise({ freq: 170, dur: 0.09, vol: 0.3, q: 0.8 });
    Audio3.tone({ from: 110, to: 80, dur: 0.07, type: 'sine', vol: 0.2 });
  });
  /* an umbrella snapping open */
  Audio3.define('rack.pop', function () {
    Audio3.noise({ freq: 1500, dur: 0.05, vol: 0.26, q: 0.8 });
    Audio3.tone({ from: 560, to: 190, dur: 0.1, type: 'triangle', vol: 0.18 });
    Audio3.noise({ freq: 500, dur: 0.12, vol: 0.12, q: 0.6, delay: 0.03 });
  });
  /* and folding up on the bench */
  Audio3.define('rack.fold', function () {
    Audio3.noise({ freq: 700, dur: 0.09, vol: 0.2 });
    Audio3.tone({ from: 170, to: 105, dur: 0.09, type: 'sine', vol: 0.18, delay: 0.02 });
  });
  /* the front door: the latch, then the hinge */
  Audio3.define('rack.door', function () {
    Audio3.noise({ freq: 2400, dur: 0.03, vol: 0.26 });
    Audio3.tone({ from: 900, to: 500, dur: 0.03, type: 'square', vol: 0.08, delay: 0.02 });
    Audio3.tone({ from: 92, to: 150, dur: 0.5, type: 'sawtooth', vol: 0.07, delay: 0.08, attack: 0.12 });
  });
  /* the wind through the coats */
  Audio3.define('rack.gust', function () {
    Audio3.noise({ freq: 480, dur: 1.7, vol: 0.2, q: 0.4, attack: 0.5 });
    Audio3.noise({ freq: 950, dur: 1.3, vol: 0.1, q: 0.5, delay: 0.7, attack: 0.5 });
  });
  /* iron, close by */
  Audio3.define('rack.hook', function () {
    Audio3.tone({ from: 2500, to: 2380, dur: 0.1, type: 'triangle', vol: 0.11 });
    Audio3.tone({ from: 3750, dur: 0.05, type: 'sine', vol: 0.05, delay: 0.01 });
  });
})();
