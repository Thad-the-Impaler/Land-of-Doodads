/* ------------------------------------------------------------------
   Land of Doodads - THE LAB / THE BRICK CITY (7-4)

   A UTOPIA BUILT OF BRICKS ON THE BEDROOM FLOOR, and it is still going
   up. The camera is down at carpet level, looking across the Lab: the
   shag rug is a meadow, and the room's real furniture stands behind the
   city as landscape - the long white desk a mesa with a district of its
   own on top, the drawer unit its cliff, the loft bed a white viaduct
   with the den glowing warm under it and the plush on top like weather,
   the stairs, the shutters, the black chair a crag. The LED strip is
   the SKY, and its cycle is the city's day: white noon, amber evening,
   violet night (the windows and lamps come on), cyan dawn.

   YOU ARE THE CRANE. Bricks come down on little parachutes. Touch one
   and it does not hurt: it SNAPS ON to you, and every brick you carry
   makes you bigger (ledger.size, the engine's hook E8) and your flap a
   touch weaker. Thread the next tower and they all fly off you, a point
   apiece (five at once is a FULL LOAD and pays six), and BUILD
   THEMSELVES INTO THE SKYLINE: every brick delivered lays a whole floor
   on a building behind you. At a population of 12 the monorail opens,
   at 25 the windmill turns, at 40 a rocket stands on its gantry and at
   60 it goes. How greedy are you, at this gap?

   THE BRICKS COME IN STRINGS. Past a tower there hangs a line of three
   parachutes (five, from 12), clear of your way to the next gap and
   leading AWAY from it: up toward the strip, down toward the meadow,
   or out and back in an arch. Fly from gap to gap and you take none.
   Reach for it, and follow it as far as you dare: the first brick
   is one flap off your way; the third is a detour; the fifth leaves you off your
   line, half as big again, with one gap to get back through. (As first
   built a brick came about once a span and was delivered at the next
   tower, so nobody ever carried two.)

       PARACHUTE = YOURS.   NO PARACHUTE = RUN.
   Everything good in this bay comes down under a canopy (cargo, and all
   four gifts); the one thing that does not is RUBBLE, dark 2x4s that
   hang a third of a second at the strip, whistle, and drop like bricks.
   From 16 some cargo is a WIDE LOAD (a long plate on two parachutes: it
   takes two of your five places and pays three). From 22, RUSH HOUR:
   eight seconds in every thirty of everything at once.

   THE ROOM'S RULE is honoured: whatever is the colour of the light is
   not there. A rule colour arrives as WEATHER (RED SKY, BLUE HOUR...),
   and cargo of that colour is a ghost (it drifts through you and lands
   on the city by itself, unpaid), and so is the one coloured band in
   each tower: a door.

   HOW CARGO IS MADE. A cargo brick is a 'spike' with NO BOX, `cargo`
   and `keep` set, born from stepWorld and caught by this file's own
   circle test there. So nothing of the engine's can spoil it: the heat
   does not smash it, the tail does not swat it, a save does not clear
   it, and it never hurts. Rubble and the gifts are ordinary drops.

   THE LID IS THE STRIP AND IT KILLS. The meadow kills too.

   Everything is baked once in build(). The skyline is one canvas that
   stepScreen repaints when a run begins and that deliveries paint
   floors into; no draw rolls a die or moves a clock.
------------------------------------------------------------------ */
'use strict';

var BrickCity = (function () {

  var R = Lab.P, LED = Lab.LED, led = Lab.led;
  var CEIL = Lab.CEIL, FLOOR = Lab.FLOOR;
  var wrap = Lab.wrap, hash = Lab.hash, mix = Lab.mix, shades = Lab.shades;
  var glow = Lab.glow, blitBelowCeil = Lab.blitBelowCeil, rgba = Lab.rgba;
  var LANE_H = FLOOR - CEIL;                       /* 218 */

  /* P: this bay's own pigments (the engine never reads P) */
  var P = {
    outline: '#16101c', void: '#0c0814',
    wall: R.wall, wallLit: '#e6e2d8', wallShade: '#b3ad9f',
    white: R.white, whiteShade: R.whiteShade, whiteDeep: '#9da1a8',
    tower: '#f6f6f2', towerB: '#dfe3e8', glass: '#58c4f0', glassHi: '#d4f4ff', glassDeep: '#1f6fb0',
    beam: '#8d9299', beamLit: '#c4c8cc', beamDark: '#4a4e55',
    rubble: '#4a4d55', rubbleLit: '#7a7e88',
    /* THE LAB'S OWN RUG (Lab 1, IMG_0660, IMG_0716): a short shag of cool
       grey mottled with white in hand-sized clumps (a soft off-white: pure
       white tufts read as static at 1x). Not Lab.P.shag, which
       is the long cream pile of the Jungle's. */
    shag: '#bfc2c8', shagLit: '#dfe1e5', shagShade: '#969aa3', shagDeep: '#72767f',
    road: '#8a8f96', roadLit: '#b4b9bf', roadDark: '#585c63',
    gold: '#f6c63a', goldHi: '#fff3b0', goldDeep: '#a8761a',
    flame: '#ff5a1e', flameHi: '#ffd08a', flameDeep: '#a01410',
    lime: '#b6f03a', limeHi: '#f0ffb0', limeDeep: '#5d9a12',
    prop: R.purple, propHi: '#c9a0f0', propDeep: '#44207a',
    tree: '#1fae4b', treeHi: '#7ae89a', treeDeep: '#12703a', trunk: '#8a5a2c',
    lifeJade: '#5fae9a', lifePale: '#93d8bd',
    skin: '#ffd21f', lampLit: '#fff0a8', window: '#ffe98a'
  };

  var FX = {
    motes: '#fff6dc', motesHi: '#ffffff',          /* dust in the strip's light        */
    puff: '#f4f4f4', puffHi: '#ffffff',            /* a parachute opening              */
    ground: '#c9ccd2', groundHi: '#ffffff',        /* tufts off the shag               */
    splat: '#7a7e88', splatHi: '#c4c8cc',          /* rubble going to studs            */
    hot: '#ff5a1e', hotMid: '#ff9a3a', hotHi: '#ffe08a',
    heat: '#ff6a2a', heatEdge: '#a01410',
    glowCore: '255,224,138', glowEdge: '255,106,42'
  };

  var WARN = {
    cargo:  ['PARACHUTE = YOURS', 'CARRY IT THROUGH A TOWER'],
    drop:   ['▼ NO PARACHUTE = RUN ▼', 'RUBBLE. IT DROPS LIKE A BRICK'],
    ceil:   ['▲ THE LED STRIP ▲', 'IT IS LIVE. DO NOT TOUCH.'],
    full:   ['★ FULL LOAD ★', 'A FULL BACK PAYS SIX'],
    wide:   ['WIDE LOAD', 'IT TAKES TWO PLACES'],
    rush:   ['▲ RUSH HOUR ▲', 'EVERYTHING AT ONCE'],
    red:    ['RED SKY', 'RED BRICKS ARE GHOSTS'],
    yellow: ['GOLDEN HOUR', 'YELLOW BRICKS ARE GHOSTS'],
    green:  ['GREEN FLASH', 'GREEN BRICKS ARE GHOSTS'],
    blue:   ['BLUE HOUR', 'BLUE BRICKS ARE GHOSTS'],
    mill:   ['THE WINDMILL TURNS', 'POPULATION 30'],
    pad:    ['ROCKET ON THE PAD', 'POPULATION 40'],
    launch: ['★ LIFT OFF ★', 'POPULATION 55']
  };

  var PREVIEW = { back: '#8a6ad8', backAlt: '#5a3ab0', seam: P.outline,
                  beam: P.tower, beamDark: '#a8acb4', beamLight: '#ffffff',
                  ground: P.shag, groundDark: P.shagShade, groundHi: P.shagLit,
                  spike: R.red, spikeHi: '#ff8a8a', air: '#fff6dc', gloom: P.void };

  var END_MIN = Lab.END_MIN, CEIL_KILLS = Lab.CEIL_KILLS;
  var BOON_NAME = 'TREE', GOLD_NAME = 'CHROME BRICK';
  var DROP_GRAV = 190, SPLAT_TIME = 1.6;

  /* THE TUNE. "Greedy and hard": 1.1 of the Kitchen's mean (MASTER 5).
     The gaps are a touch wider than the Kitchen's because the player
     brings the squeeze himself - five bricks make an 11 px doodad 18. */
  var TUNE = {
    speedStart: 116, speedMax: 180, speedRamp: 0.85,     /* the Kitchen's own pace                          */
    gapStart: 108, gapMin: 84, gapRamp: 0.31,            /* 84 at worst: a full load still has to fit       */
    spacingStart: 228, spacingMin: 186, spacingRamp: 0.44,
    gapDrift: 52,
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,  /* the hazard slot is cargo, born by the bay       */
    dropScore: 6, dropEvery: 2.1, dropEveryMin: 1.1, dropEveryRamp: 0.03,   /* rubble (and the gifts) from 6 */
    dropAheadMin: 120, dropAheadMax: 260,                 /* rubble lets go from over him to well ahead      */
    dropFallMin: 4, dropFallMax: 30,
    spicyChance: 0.05, sourChance: 0.07, whirlChance: 0.04, goldChance: 0.028,   /* the lime is this bay's friend */
    boonChance: 0.03, boonGap: 10
  };

  /* ---------------------------------------------------------- the numbers */
  var W = 34;                  /* a tower's width                                           */
  var SLAB = 6;                /* the roof slab at the gap's lower edge (42 wide)           */
  var CAPH = 7;                /* the signal housing at the gap's upper edge (42 wide)      */
  var BASE = 16;               /* a tower's grey plinth; the accent band sits on it         */
  var NAMES = ['', 'red', 'yellow', 'green', 'blue'];
  var HEX = ['', R.red, R.yellow, R.green, R.blue];

  var CAP = 5;                 /* places on a doodad's back                                 */
  var GROW = 0.127;            /* ledger.size per place: 11 px -> 18 at five                */
  var FLAP_COST = 0.02;        /* of the flap, per place                                    */
  var CARGO_AT = 3;            /* cargo from here                                           */
  var FIVE_AT = 12;            /* strings of five                                           */
  var WIDE_AT = 16;            /* wide loads                                                */
  var RUSH_AT = 22, RUSH_EVERY = 30, RUSH_FOR = 8;
  var WEATHER_AT = 8;          /* rule colours may arrive as weather                        */
  var CARGO_FALL = 70;         /* px/s under a canopy                                       */
  var GIFT_FALL = 64;
  var HANG_FALL = 22;          /* px/s at most: a brick of a string hangs, so the line is READ */
  /* A STRING'S LINE: how far each brick hangs outside HIS WAY - the air
     between the gap he has left and the gap he is going to. The first
     is 46 px outside it: his body and the brick's reach 19 and a flap
     bobs him 24, so a doodad that simply flies from gap to gap does not
     touch a string. Cargo is a choice. The last is a long way out. */
  var LINE3 = [46, 52, 58], LINE5 = [46, 52, 58, 64, 68], ARCH5 = [46, 58, 62, 58, 46];
  var STR_LEAD = 22;           /* px of clear air after a tower before the first brick      */
  var STR_TAIL = 58;           /* and before the next tower after the last: room to get back */
  var STR_PITCH = 24;          /* px between two bricks of a string, at most                */
  var CARGO_CLEAR = 55;        /* px of clear air between a cargo's column and any tower    */
  var RUBBLE_G = 300;          /* px/s^2: it drops like a brick                             */
  var RUBBLE_FUSE = 0.35;      /* s hanging at the strip, wobbling, before it lets go       */
  var POP_START = 20;          /* the city is THERE on the first frame: this many live in it already */
  var POP_MILL = 30, POP_PAD = 40, POP_LAUNCH = 55, POP_AGAIN = 30;

  var T = {};                  /* baked tiles and sprites */

  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function frame(c, x, y, w, h, col) { rect(c, x, y, w, 1, col); rect(c, x, y + h - 1, w, 1, col); rect(c, x, y, 1, h, col); rect(c, x + w - 1, y, 1, h, col); }
  function grid(rows, pal) {
    var t = makeCanvas(rows[0].length, rows.length), c = t.ctx;
    for (var y = 0; y < rows.length; y++) for (var x = 0; x < rows[y].length; x++) {
      var ch = rows[y].charAt(x);
      if (pal[ch]) dot(c, x, y, pal[ch]);
    }
    return t;
  }
  /* a sprite with a 1 px ring of one colour under it (white for a gift,
     so no light can eat it; dark for a thing that must read on any sky) */
  function keyed(t, col) {
    var o = makeCanvas(t.w + 2, t.h + 2), c = o.ctx;
    [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(function (d) { c.drawImage(t.canvas, d[0], d[1]); });
    c.globalCompositeOperation = 'source-in'; c.fillStyle = col || '#ffffff'; c.fillRect(0, 0, o.w, o.h);
    c.globalCompositeOperation = 'source-over'; c.drawImage(t.canvas, 1, 1);
    return o;
  }

  /* ===================================================== THE ROOM, BAKED

     Side on across the floor, the eye on the carpet, 1.37 px to the
     centimetre (the lane is 159 cm of wall). Four planes:

       the FAR RANGE (0.25)  the wall and the Lab's own furniture, at its
                             true sizes, hazed a third toward the wall
       the SKYLINE (0.45)    the city: a canvas the run builds
       the STREET (0.75)     brick trees, lamp posts, a bus, a fountain
       the MEADOW (1.0)      the shag rug and the road of grey plates

     Tile widths are the one lap (1920 px of scroll) times each plane's
     parallax, so the whole view comes round together. */
  var LAP = 1920, PAR_FAR = 0.25, PAR_CITY = 0.45, PAR_ST = 0.75;
  var FAR_W = LAP * PAR_FAR, CITY_W = LAP * PAR_CITY, ST_W = LAP * PAR_ST;      /* 480, 864, 1440 */
  var FAR_G = 196;             /* where the furniture stands, in a lane tile   */
  var GY = 208;                /* where the city stands                        */
  var ST_Y = 154, ST_H = LANE_H - ST_Y;            /* the street tile's rows   */
  var LOT = 72, LOTS_N = 12, FLOOR_H = 6;          /* a lot; a floor of a building */
  var MILL_LOT = 4, PAD_LOT = 9;
  var MONO_H = 44;             /* the monorail's deck over the city's ground   */
  var DEN = { x: 302, y: 137 };                    /* the den lamp, in the far tile */

  var TOY = [R.red, R.yellow, R.green, R.blue, R.orange, R.purple, R.brickWhite, '#22c0b0', '#ff6aa8'];

  function bakeFar() {
    var t = makeCanvas(FAR_W, LANE_H), c = t.ctx, f = makeCanvas(FAR_W, LANE_H), g = f.ctx;
    var r = mulberry32(7400), x, y, i, G = FAR_G;
    /* NOON IS A SKY: in white light the wall behind the city is a clear
       blue-white, deepest under the strip, and the strip's tint makes of
       it whatever colour the hour is */
    for (y = 0; y < LANE_H; y++) rect(c, 0, y, FAR_W, 1, mix('#a9d8fb', '#eef5f3', Math.min(1, y / 150)));
    for (i = 0; i < 300; i++) dot(c, (r() * FAR_W) | 0, (r() * G) | 0, r() < 0.5 ? '#ffffff' : '#c4e2f6');

    /* THE BIG PAINTING: blue breaking into white spatter, a red streak
       out of the lower left corner, green low on the right */
    rect(g, 12, 10, 42, 64, '#9a968a');
    for (y = 0; y < 64; y++) rect(g, 10, 8 + y, 42, 1, mix('#1556b8', '#3a9be6', y / 64));
    for (i = 0; i < 150; i++) { x = (r() * 40) | 0; y = (r() * 40) | 0; dot(g, 11 + x, 12 + y, r() < 0.7 ? '#eef6ff' : '#c8e2fa'); }
    for (y = 0; y < 16; y++) rect(g, 30 + y, 56 + (y >> 1), 22 - y, 1, y > 8 ? '#c9d94a' : R.paintGreen);
    for (i = 0; i < 44; i++) { rect(g, 11 + i, 70 - Math.round(i * 0.78), 2, 2, R.paintStreak); }
    for (i = 1; i < 6; i++) for (x = 0; x < 40; x += 2) { y = Math.round(Math.sqrt(Math.max(0, (i * 9) * (i * 9) - x * x))); if (y < 62 && x < 40) dot(g, 11 + x, 71 - y, '#7a2a3a'); }
    rect(g, 10, 8, 42, 1, '#8cc4f2');

    /* the two pegboards at the back of the desk, white and cork */
    rect(g, 4, 82, 34, 35, '#f1efe9'); frame(g, 4, 82, 34, 35, '#c9c6bd');
    for (y = 86; y < 116; y += 4) for (x = 8; x < 36; x += 4) dot(g, x, y, '#9c988e');
    rect(g, 8, 90, 24, 2, '#2a2a30'); for (i = 0; i < 4; i++) rect(g, 9 + i * 6, 87, 4, 6, '#1c1c22');
    rect(g, 10, 80, 4, 8, '#2fbf5a'); rect(g, 22, 82, 3, 6, '#ff7ab0');
    rect(g, 40, 82, 30, 35, R.cork); frame(g, 40, 82, 30, 35, '#8f6a3c');
    for (y = 86; y < 116; y += 4) for (x = 44; x < 68; x += 4) dot(g, x, y, '#7a5a30');
    rect(g, 44, 86, 3, 20, R.red); rect(g, 48, 86, 3, 18, R.orange); rect(g, 58, 92, 9, 12, '#24242c');
    /* THE LETTER BOARD: oak, cream felt, three lines too small to read */
    rect(g, 98, 62, 40, 27, R.boardOak); rect(g, 98, 62, 40, 1, '#dcb880');
    rect(g, 101, 65, 34, 21, R.felt);
    /* GOOD NIGHT / BACON / I MEAN PUG, a dot a letter */
    [[104, 68, '1111 11111'], [111, 74, '11111'], [105, 80, '1 1111 111']].forEach(function (ln) { for (i = 0; i < ln[2].length; i++) if (ln[2].charAt(i) === '1') rect(g, ln[0] + i * 3, ln[1], 2, 3, R.letters); });

    /* THE LONG DESK, a mesa: its top at 74 cm, a side panel, the open
       cubby with the teal bins, and at its right end the drawer unit -
       the DRESSER, the mesa's cliff */
    Tint.rect(g, 5, 121, 113, G - 121, '#2a2430', 5);
    rect(g, 0, 117, 170, 4, P.white); rect(g, 0, 117, 170, 1, '#ffffff'); rect(g, 0, 120, 170, 1, P.whiteDeep);
    rect(g, 0, 121, 5, G - 121, P.white); rect(g, 4, 121, 1, G - 121, P.whiteShade);
    rect(g, 58, 121, 46, G - 121, P.white); rect(g, 58, 121, 1, G - 121, P.whiteShade); rect(g, 103, 121, 1, G - 121, P.whiteShade);
    rect(g, 62, 128, 38, 30, '#3a3640'); rect(g, 66, 138, 30, 8, '#3a9aa8'); rect(g, 66, 138, 30, 1, '#7ad0dc'); rect(g, 66, 148, 30, 10, '#2f8494');
    rect(g, 62, 162, 38, 30, '#e4e1d8'); rect(g, 78, 166, 6, 2, P.whiteDeep);
    rect(g, 118, 121, 52, G - 121, P.white); rect(g, 118, 121, 1, G - 121, P.whiteShade); rect(g, 169, 121, 1, G - 121, P.whiteDeep);
    for (i = 0; i < 5; i++) {
      y = 122 + i * 15;
      rect(g, 120, y, 48, 14, '#f9f8f4'); rect(g, 120, y + 13, 48, 1, P.whiteShade); rect(g, 136, y + 2, 16, 2, '#6a6e76');
    }
    /* THE DISTRICTS ON THE DESK: little brick blocks along the mesa's
       top, in front of the pegboards and on the dresser */
    for (x = 3; x < 164; x += 7 + ((r() * 7) | 0)) {
      var bw = 6 + ((r() * 3) | 0) * 2, bh = 4 * (1 + ((r() * (x > 72 && x < 96 ? 2 : 6)) | 0)), col = TOY[(r() * TOY.length) | 0];
      Lab.brick(g, x, 117 - bh, bw, bh, col, bw >> 2);
      for (y = 117 - bh + 2; y < 115; y += 4) for (i = x + 1; i < x + bw - 2; i += 3) dot(g, i, y, '#d4f4ff');
      if (bh >= 16 && r() < 0.6) rect(g, x + (bw >> 1), 117 - bh - 5, 1, 5, '#5b6066');
    }
    /* the cardboard rocket standing among them, blue tape for windows */
    rect(g, 76, 84, 14, 33, R.cardboard); rect(g, 76, 84, 1, 33, '#d0a878'); rect(g, 89, 84, 1, 33, '#8a6638');
    rect(g, 74, 81, 7, 4, '#c49a66'); rect(g, 85, 80, 7, 5, '#a67c48');
    rect(g, 78, 88, 10, 6, R.tape); rect(g, 78, 97, 10, 5, R.tape);

    /* the grey bean bag, a hill */
    for (y = 0; y < 30; y++) {
      var hw = Math.round(24 * Math.sqrt(1 - Math.pow(1 - (y + 1) / 30, 2)));
      rect(g, 193 - hw, G - 30 + y, hw * 2, 1, y < 3 ? '#6a6e78' : '#4a4d58');
    }
    rect(g, 184, G - 22, 10, 1, '#3a3d46'); rect(g, 198, G - 14, 12, 1, '#3a3d46');

    /* THE WALL CUBE, and the green castle box on top of it */
    rect(g, 152, 27, 78, 30, '#a39d8f');
    rect(g, 150, 24, 78, 30, P.white); rect(g, 150, 24, 78, 1, '#ffffff');
    for (i = 0; i < 3; i++) { rect(g, 153 + i * 25, 27, 22, 24, '#bdb9ae'); rect(g, 153 + i * 25, 27, 22, 3, '#a8a498'); }
    rect(g, 158, 39, 5, 12, '#bfe0f4'); rect(g, 158, 37, 5, 3, '#2a6bd8');
    rect(g, 182, 36, 14, 15, '#8a9098'); rect(g, 184, 33, 4, 4, '#8a9098'); rect(g, 191, 33, 4, 4, '#8a9098'); dot(g, 186, 40, '#1c1c22'); dot(g, 191, 40, '#1c1c22');
    rect(g, 162, 10, 24, 14, '#5ac46a'); for (i = 0; i < 4; i++) rect(g, 162 + i * 7, 6, 4, 4, '#5ac46a');
    rect(g, 171, 16, 6, 8, '#2a8a3e'); rect(g, 190, 15, 10, 9, '#1c2f6a'); rect(g, 204, 17, 12, 7, R.orange);

    /* THE PLANTATION SHUTTERS behind the bed: four panels of slats */
    rect(g, 236, 4, 170, 104, '#f4f2ec'); frame(g, 236, 4, 170, 104, '#c9c6bd');
    for (i = 0; i < 4; i++) {
      x = 240 + i * 41;
      frame(g, x, 8, 39, 96, '#d5d2c8');
      for (y = 11; y < 102; y += 3) rect(g, x + 3, y, 33, 1, '#cfccc2');
      rect(g, x + 19, 10, 1, 92, '#dedbd2'); rect(g, x + 1, 54, 37, 3, '#f4f2ec'); rect(g, x + 1, 57, 37, 1, '#c9c6bd');
    }

    /* THE DEN under the bed, in its own lamp's light: the pine bench,
       boxes of bricks on it, the kraft paper along the front, the blue
       horse (the lamp itself is put on after the haze, so it stays hot) */
    for (y = 86; y < G; y++) rect(g, 212, y, 160, 1, mix('#8a5e30', '#4a3020', Math.abs(y - 140) / 60));
    for (i = 0; i < 46; i++) {
      var rr = 46 - i;
      Tint.rect(g, DEN.x - rr, Math.max(86, DEN.y - Math.round(rr * 0.8)), rr * 2, Math.min(G, DEN.y + Math.round(rr * 0.8)) - Math.max(86, DEN.y - Math.round(rr * 0.8)), '#ffcf7a', 0.5);
    }
    rect(g, 246, 150, 92, 28, R.pine); rect(g, 246, 150, 92, 2, '#e6c08a'); rect(g, 246, 176, 92, 2, '#8a6638');
    rect(g, 290, 162, 2, 14, '#8a6638');
    rect(g, 254, 142, 18, 8, '#e4dcc8'); rect(g, 254, 142, 18, 1, '#ffffff'); rect(g, 318, 143, 14, 7, R.bin); rect(g, 276, 146, 10, 4, R.red);
    rect(g, 214, 168, 78, G - 168, '#d0b080'); rect(g, 214, 168, 78, 1, '#e8cfa0'); rect(g, 240, 172, 1, 22, '#b89868'); rect(g, 268, 170, 1, 24, '#b89868');
    rect(g, 316, 176, 12, 14, '#2a50c8'); rect(g, 324, 170, 6, 8, '#2a50c8'); rect(g, 316, 188, 3, 8, '#2a50c8'); rect(g, 325, 188, 3, 8, '#2a50c8'); rect(g, 322, 168, 2, 4, '#16233f');

    /* THE LOFT BED, a viaduct: two legs, the rails, the triangle-print
       sheet showing between them, the duvet thrown over the front */
    rect(g, 212, 50, 160, 12, R.duvet); rect(g, 212, 50, 160, 1, '#ffffff');
    for (x = 216; x < 370; x += 13) rect(g, x, 53 + (hash(x) & 3), 6, 1, '#d8d5cc');
    rect(g, 206, 60, 172, 4, P.white); rect(g, 206, 60, 172, 1, '#ffffff'); rect(g, 206, 63, 172, 1, P.whiteShade);
    rect(g, 212, 64, 160, 6, '#e9e6de');
    rect(g, 212, 70, 160, 8, R.sheetWhite);
    for (x = 212; x < 372; x += 4) { dot(g, x + 1, 72 + ((x >> 2) & 1) * 3, (x >> 2) % 3 ? R.sheetNavy : R.sheetRed); dot(g, x + 2, 73 + ((x >> 2) & 1) * 3, (x >> 2) % 3 ? R.sheetNavy : R.sheetRed); }
    rect(g, 206, 80, 172, 6, P.white); rect(g, 206, 80, 172, 1, '#ffffff'); rect(g, 206, 85, 172, 1, P.whiteDeep);
    rect(g, 206, 56, 6, G - 56, P.white); rect(g, 211, 56, 1, G - 56, P.whiteShade);
    rect(g, 372, 56, 6, G - 56, P.white); rect(g, 377, 56, 1, G - 56, P.whiteDeep);
    for (y = 0; y < 96; y++) {
      var dw = 30 - Math.round(y * 0.12) + (hash(y >> 3) & 1);
      rect(g, 320, 54 + y, dw, 1, R.duvet); dot(g, 320, 54 + y, '#d8d5cc'); dot(g, 319 + dw, 54 + y, '#c4c1b8');
      if (y > 6) { dot(g, 328 + (y >> 4), 54 + y, '#d8d5cc'); dot(g, 338 - (y >> 5), 54 + y, '#d8d5cc'); }
    }
    /* THE PLUSH on top: the penguin, the duck on the turtle, the shark,
       the seal, the orange-pink creature */
    rect(g, 226, 38, 10, 12, R.penguin); rect(g, 228, 42, 6, 8, '#f4f2ec'); rect(g, 230, 41, 3, 2, R.beak); dot(g, 228, 40, '#ffffff'); dot(g, 233, 40, '#ffffff');
    rect(g, 242, 45, 24, 5, R.turtle); rect(g, 240, 46, 4, 3, '#96a850');
    rect(g, 248, 37, 13, 9, R.duck); rect(g, 257, 34, 7, 7, R.duck); rect(g, 263, 37, 4, 2, R.duckOrange); dot(g, 260, 36, '#1c1c22');
    var bs = (typeof Bed !== 'undefined' && Bed.tiles && Bed.tiles.shark) ? Bed.tiles.shark : null;
    if (bs && bs.canvas) { var sw = 38, sh = Math.max(8, Math.round(sw * bs.canvas.height / bs.canvas.width)); g.drawImage(bs.canvas, 277, 51 - sh, sw, sh); }
    else { rect(g, 278, 41, 36, 9, R.shark); rect(g, 282, 44, 30, 6, '#d8dce0'); rect(g, 292, 35, 6, 6, R.shark); rect(g, 310, 38, 6, 5, R.shark); dot(g, 284, 43, '#1c1c22'); }
    rect(g, 352, 41, 16, 9, R.seal); rect(g, 362, 38, 7, 6, R.seal); rect(g, 364, 40, 2, 2, '#ffffff'); dot(g, 365, 41, '#1c1c22');
    rect(g, 338, 40, 11, 10, R.octo); rect(g, 340, 38, 7, 3, R.octoPink); dot(g, 341, 43, '#ffffff'); dot(g, 345, 43, '#ffffff');

    /* THE STAIRS with their slatted rail */
    rect(g, 382, 118, 44, G - 118, P.white); rect(g, 382, 118, 44, 1, '#ffffff'); rect(g, 425, 118, 1, G - 118, P.whiteDeep);
    for (i = 1; i < 4; i++) { rect(g, 382, 118 + i * 20, 44, 1, P.whiteShade); rect(g, 382 + i * 10, 118 + i * 20 - 20, 1, 20, '#e4e1d8'); }
    rect(g, 380, 74, 48, 4, P.white); rect(g, 380, 77, 48, 1, P.whiteShade);
    for (x = 384; x < 426; x += 6) { rect(g, x, 78, 3, 40, P.white); dot(g, x + 2, 78, P.whiteShade); rect(g, x + 2, 79, 1, 39, P.whiteShade); }

    /* THE BLACK MESH CHAIR, a crag */
    for (y = 0; y < 54; y++) {
      var cw = y < 6 ? 24 + y * 2 : 36 - Math.round(Math.max(0, y - 38) * 0.5);
      rect(g, 450 - (cw >> 1), 96 + y, cw, 1, y % 7 === 3 ? '#3c3c48' : '#1c1c22');
    }
    rect(g, 440, 100, 2, 44, '#3c3c48'); rect(g, 458, 100, 2, 44, '#3c3c48');
    rect(g, 428, 150, 44, 8, '#24242c'); rect(g, 428, 150, 44, 1, '#4a4a54');
    rect(g, 426, 138, 3, 14, '#24242c'); rect(g, 471, 138, 3, 14, '#24242c');
    rect(g, 448, 158, 4, 30, '#3c3c48'); rect(g, 432, 187, 36, 3, '#1c1c22'); rect(g, 430, 190, 5, 5, '#1c1c22'); rect(g, 465, 190, 5, 5, '#1c1c22'); rect(g, 447, 190, 6, 5, '#1c1c22');

    /* hazed a third toward the wall: a long way off, across a bedroom */
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = rgba('#e3eef4', 0.52); g.fillRect(0, 0, FAR_W, LANE_H);
    g.globalCompositeOperation = 'source-over';
    c.drawImage(f.canvas, 0, 0);
    /* the den lamp, hot */
    rect(c, DEN.x - 3, DEN.y - 11, 7, 22, '#ffe2a0'); rect(c, DEN.x - 2, DEN.y - 10, 5, 20, '#fff6d8'); rect(c, DEN.x - 3, DEN.y + 11, 7, 2, '#8a6638');

    /* THE FAR MEADOW: the shag going away, paler with distance */
    for (y = G; y < LANE_H; y++) rect(c, 0, y, FAR_W, 1, mix('#dfe1e5', P.shag, (y - G) / 22));
    for (i = 0; i < 520; i++) {
      x = (r() * FAR_W) | 0; y = G + ((r() * 21) | 0);
      rect(c, x, y, 1 + ((r() * 2) | 0), 1, r() < 0.5 ? P.shagLit : '#a9adb5');
    }
    rect(c, 0, G, FAR_W, 1, '#c2bcae');
    return t;
  }

  /* -------------------------------------------------------- THE CITY

     Twelve lots of 72 px. Ten are buildings: a width, a number of
     floors, a colour and a roof, fixed by a seed (the same city every
     boot). Six of them start three floors up - the "six low buildings"
     the run begins with. Lot 4 is the windmill's and lot 9 the rocket's. */
  var LOTS = [];
  var HAZE = '#e9e5db';        /* the air between here and the city: everything in it is paled this way */
  function hz(hex, k) { return mix(hex, HAZE, k === undefined ? 0.14 : k); }
  /* a sprite paled into the distance, with a soft keyline or none */
  function far(t, k) {
    var c = t.ctx; c.globalCompositeOperation = 'source-atop'; c.fillStyle = rgba(HAZE, k === undefined ? 0.14 : k); c.fillRect(0, 0, t.w, t.h);
    c.globalCompositeOperation = 'source-over'; return t;
  }
  var STARTERS = { 0: 1, 2: 1, 5: 1, 7: 1, 10: 1, 11: 1 };
  function planCity() {
    var r = mulberry32(7474), i;
    var BODY = [R.red, R.yellow, R.blue, R.orange, '#22c0b0', '#ff6aa8', '#a8e04a', R.purple, R.green, '#ffb020', R.blue, R.red];
    for (i = 0; i < LOTS_N; i++) {
      var lx = i * LOT;
      if (i === MILL_LOT) { LOTS.push({ kind: 'mill', cx: lx + 36 }); continue; }
      if (i === PAD_LOT) { LOTS.push({ kind: 'pad', cx: lx + 36 }); continue; }
      var w = [32, 40, 48][(r() * 3) | 0], n = 6 + ((r() * 6) | 0);
      if (i === 6) { w = 40; n = 13; }                 /* one tall one, mid-city */
      LOTS.push({ kind: 'b', x0: lx + ((LOT - w) >> 1), w: w, n: n, hex: mix(BODY[i], HAZE, 0.12), roof: i % 4,
                  start: STARTERS[i] ? ((i % 5) === 0 || i === 2 ? n + 1 : n - 3) : 3 + (i & 1), cx: lx + 36, seed: i * 37 + 5 });
    }
  }

  /* one block of a floor: 6 px tall, studs proud of it, a window if asked */
  function block(c, x, y, w, hex, win) {
    var s = shades(hex), sx;
    rect(c, x, y, w, FLOOR_H, s.base); rect(c, x, y, w - 1, 1, s.lit);
    rect(c, x + w - 1, y, 1, FLOOR_H, s.shade); rect(c, x, y + FLOOR_H - 1, w, 1, s.shade);
    for (sx = x + 1; sx < x + w - 2; sx += 4) rect(c, sx, y - 1, 2, 1, s.lit);
    if (win) { rect(c, x + 3, y + 1, w - 6, 4, hz(P.glassDeep, 0.25)); rect(c, x + 3, y + 1, w - 6, 1, hz(P.glass, 0.1)); rect(c, x + (w >> 1), y + 1, 1, 4, s.lit); }
  }
  /* FLOOR `ci` OF A LOT (0 = the ground floor): running bond, and every
     odd floor a row of windows */
  function paintFloor(c, lot, ci) {
    var y = GY - FLOOR_H * (ci + 1), x = lot.x0, x1 = lot.x0 + lot.w, odd = ci & 1;
    if (odd) { block(c, x, y, 8, lot.hex, false); x += 8; }
    while (x < x1) { var bw = Math.min(16, x1 - x); block(c, x, y, bw, lot.hex, odd && bw === 16); x += bw; }
    if (ci === 0) rect(c, lot.cx - 2, y + 1, 4, 5, hz('#5a3a20'));
  }
  /* THE ROOF, the last delivery a building takes: a red gable, a parapet
     with a water tank, a teal dome with a spire, a deck with a flag */
  function paintRoof(c, lot) {
    var y = GY - FLOOR_H * lot.n, x = lot.x0, w = lot.w, i;
    if (lot.roof === 0) {
      for (i = 0; w + 4 - i * 12 > 2; i++) Lab.brick(c, x - 2 + i * 6, y - 4 * (i + 1), w + 4 - i * 12, 4, hz(R.red), 0);
    } else if (lot.roof === 1) {
      Lab.brick(c, x - 2, y - 3, w + 4, 3, hz('#9ea3a8'), (w + 4) >> 2);
      rect(c, x + 5, y - 11, 7, 8, hz('#8a5a2c')); rect(c, x + 5, y - 11, 7, 1, hz('#c08a4a'));
    } else if (lot.roof === 2) {
      Lab.brick(c, x, y - 3, w, 3, hz('#22c0b0'), 0); Lab.brick(c, x + 4, y - 6, w - 8, 3, hz('#22c0b0'), 0); Lab.brick(c, x + 10, y - 9, w - 20, 3, hz('#22c0b0'), 0);
      rect(c, lot.cx - 1, y - 16, 1, 7, hz('#f6c63a'));
    } else {
      Lab.brick(c, x - 2, y - 3, w + 4, 3, hz(R.brickWhite), (w + 4) >> 2);
      rect(c, x + w - 6, y - 15, 1, 12, hz('#5b6066')); rect(c, x + w - 5, y - 15, 6, 4, hz(R.red));
    }
  }
  /* where a citizen stands on a finished roof (null: the roof is steep) */
  function roofSpot(lot) { return lot.roof === 1 || lot.roof === 3 ? GY - FLOOR_H * lot.n - 3 : lot.roof === 2 ? null : null; }

  /* a brick tree for the city and the street */
  function tree(c, x, yb, h, kind) {
    var i, tiers = Math.max(2, (h - 5) / 5 | 0);
    rect(c, x - 1, yb - 5, 3, 5, P.trunk); dot(c, x - 1, yb - 5, '#c08a4a');
    if (kind) {
      for (i = 0; i < tiers; i++) { var tw = 4 + (tiers - i) * 4; Lab.brick(c, x - (tw >> 1), yb - 5 - (i + 1) * 5, tw, 5, i & 1 ? '#27c257' : P.tree, 0); }
      rect(c, x - 1, yb - 7 - tiers * 5, 2, 2, P.treeHi);
    } else {
      var rw = [8, 12, 14, 14, 12, 8];
      for (i = 0; i < 6; i++) { rect(c, x - (rw[i] >> 1), yb - 5 - (6 - i) * 3, rw[i], 3, i < 2 ? '#27c257' : P.tree); rect(c, x - (rw[i] >> 1), yb - 5 - (6 - i) * 3, rw[i] - 1, 1, P.treeHi); rect(c, x + (rw[i] >> 1) - 1, yb - 5 - (6 - i) * 3, 1, 3, P.treeDeep); }
    }
  }
  /* A CITIZEN: a generic smiling figure, 5 px wide and 9 tall, standing
     on yb. `arm` 0 down, 1 waving, 2 both up (a gasp). */
  function citizen(c, x, yb, torso, arm) {
    rect(c, x + 1, yb - 9, 3, 3, P.skin); dot(c, x + 2, yb - 7, '#8a5a10');
    rect(c, x + 1, yb - 6, 3, 3, torso); rect(c, x + 1, yb - 3, 1, 3, '#2a2a34'); rect(c, x + 3, yb - 3, 1, 3, '#2a2a34');
    if (arm === 2) { dot(c, x, yb - 8, torso); dot(c, x + 4, yb - 8, torso); dot(c, x, yb - 9, P.skin); dot(c, x + 4, yb - 9, P.skin); }
    else { dot(c, x, yb - 5, torso); if (arm === 1) { dot(c, x + 4, yb - 7, torso); dot(c, x + 4, yb - 8, P.skin); } else dot(c, x + 4, yb - 5, torso); }
  }

  /* THE CITY'S GROUND, with nothing built: baseplates green and grey,
     little parks at the lot lines, the windmill's hill and the launch
     pad's apron. The buildings are painted over this, floor by floor. */
  function bakeGround() {
    var t = makeCanvas(CITY_W, LANE_H), c = t.ctx, i, x;
    for (i = 0; i < LOTS_N; i++) {
      var col = i === PAD_LOT ? '#8a8f96' : (i & 1) ? '#2fb85a' : '#27a850';
      rect(c, i * LOT, GY, LOT, 4, col); rect(c, i * LOT, GY, LOT, 1, mix(col, '#ffffff', 0.4)); rect(c, i * LOT, GY + 3, LOT, 1, mix(col, '#0a0612', 0.4));
      for (x = i * LOT + 1; x < (i + 1) * LOT; x += 4) rect(c, x, GY - 1, 2, 1, mix(col, '#ffffff', 0.3));
      if (i !== PAD_LOT && i !== MILL_LOT && (hash(i * 13) & 1)) tree(c, i * LOT + 3, GY, 14, 0);
      if (LOTS[i].kind === 'b' && LOTS[i].start < 5) {
        /* an empty lot: its corner markers, waiting */
        rect(c, LOTS[i].x0 - 3, GY - 2, 2, 2, R.yellow); rect(c, LOTS[i].x0 + LOTS[i].w + 1, GY - 2, 2, 2, R.yellow);
      }
    }
    rect(c, 0, GY + 4, CITY_W, LANE_H - GY - 4, P.shag);
    for (i = 0; i < 700; i++) rect(c, (hash(i * 3 + 1) % CITY_W), GY + 4 + hash(i * 5 + 2) % 6, 1, 2, hash(i) & 1 ? P.shagLit : P.shagShade);
    /* the windmill's green hill, the pad's striped apron */
    for (i = 0; i < 6; i++) rect(c, MILL_LOT * LOT + 36 - 22 + i * 3, GY - 6 + i, 44 - i * 6, 1, i ? '#27a850' : '#7ae89a');
    for (x = 0; x < 40; x += 8) rect(c, PAD_LOT * LOT + 16 + x, GY + 1, 4, 2, R.yellow);
    return far(t, 0.1);
  }

  /* THE MONORAIL: a white deck on grey pylons at every lot line */
  function bakeMono() {
    var t = makeCanvas(CITY_W, MONO_H), c = t.ctx, x;
    for (x = 0; x < CITY_W; x += LOT) { rect(c, x + 2, 2, 2, MONO_H - 2, '#aeb0b0'); rect(c, x, 2, 6, 1, '#aeb0b0'); }
    rect(c, 0, 0, CITY_W, 2, '#d0d0cc'); rect(c, 0, 2, CITY_W, 1, '#a4a6a6');
    return far(t, 0.2);
  }
  function bakeTrain() {
    var t = makeCanvas(50, 10), c = t.ctx, i;
    for (i = 0; i < 3; i++) {
      var x = i * 17;
      rect(c, x, 1, 16, 8, '#f4f4f4'); rect(c, x, 1, 16, 1, '#ffffff'); rect(c, x, 6, 16, 2, R.red); rect(c, x, 8, 16, 1, '#5b6066');
      rect(c, x + 2, 3, 12, 3, P.glassDeep); rect(c, x + 2, 3, 12, 1, P.glass); rect(c, x + 7, 3, 1, 3, '#f4f4f4');
      rect(c, x + 16, 5, 1, 2, '#5b6066');
    }
    rect(c, 48, 4, 2, 2, R.yellow);
    return far(t);
  }
  /* THE WINDMILL: a white tower with a red cap, and its four sails in
     six turns of 15 degrees (a quarter turn brings it round) */
  function bakeMill() {
    var t = makeCanvas(24, 50), c = t.ctx, y, i, f;
    for (y = 0; y < 44; y++) { var w = 12 + Math.round(y * 0.2); rect(c, 12 - (w >> 1), 6 + y, w, 1, y % 8 === 7 ? '#cfd2d6' : '#f6f6f2'); dot(c, 12 - (w >> 1), 6 + y, '#ffffff'); dot(c, 11 + w - (w >> 1), 6 + y, '#a8acb4'); }
    rect(c, 5, 2, 14, 5, R.red); rect(c, 7, 0, 10, 2, R.red); rect(c, 5, 2, 14, 1, '#ff8a8a');
    rect(c, 10, 40, 4, 10, '#3a2a20'); rect(c, 9, 20, 5, 5, P.glassDeep); rect(c, 9, 20, 5, 1, P.glass);
    T.mill = far(keyed(t, '#8a8c90'));
    T.sails = [];
    for (f = 0; f < 6; f++) {
      var s = makeCanvas(49, 49), g = s.ctx;
      for (i = 0; i < 4; i++) {
        var a = f * Math.PI / 12 + i * Math.PI / 2, d;
        for (d = 3; d <= 23; d++) {
          var px = 24 + Math.cos(a) * d, py = 24 + Math.sin(a) * d;
          rect(g, Math.round(px) - 1, Math.round(py) - 1, 3, 3, d > 19 ? R.red : d % 4 === 0 ? '#c4c8cc' : '#ffffff');
          if (d > 7) { var qx = px + Math.cos(a + Math.PI / 2) * 3, qy = py + Math.sin(a + Math.PI / 2) * 3; rect(g, Math.round(qx) - 1, Math.round(qy) - 1, 2, 2, d % 4 < 2 ? '#f4f4f4' : '#d8dce0'); }
        }
      }
      rect(g, 22, 22, 5, 5, R.yellow); rect(g, 23, 23, 3, 3, '#fff3b0');
      T.sails.push(far(keyed(s, '#8a8c90')));
    }
  }
  /* THE ROCKET and its gantry */
  function bakeRocket() {
    var t = makeCanvas(18, 46), c = t.ctx, y;
    for (y = 0; y < 10; y++) { var w = 2 + Math.round(y * 1.0); rect(c, 9 - (w >> 1), y, w, 1, y < 2 ? '#ff8a8a' : R.red); }
    rect(c, 3, 10, 12, 28, '#f6f6f2'); rect(c, 3, 10, 2, 28, '#ffffff'); rect(c, 13, 10, 2, 28, '#c4c8cc');
    rect(c, 3, 22, 12, 3, R.red); rect(c, 6, 13, 6, 6, P.glassDeep); rect(c, 6, 13, 6, 2, P.glass); frame(c, 5, 12, 8, 8, '#5b6066');
    rect(c, 0, 30, 3, 12, R.blue); rect(c, 15, 30, 3, 12, R.blue); rect(c, 0, 30, 3, 1, '#8ab4ff'); rect(c, 15, 30, 3, 1, '#8ab4ff');
    rect(c, 5, 38, 8, 4, '#5b6066'); rect(c, 6, 42, 6, 4, '#2a2a34');
    T.rocket = keyed(t, '#3a3d46');
    var g = makeCanvas(16, 54), k = g.ctx;
    rect(k, 0, 0, 2, 54, '#9ea3a8'); rect(k, 8, 0, 2, 54, '#9ea3a8'); rect(k, 0, 0, 1, 54, '#c4c8cc');
    for (y = 0; y < 54; y += 6) { rect(k, 0, y, 10, 1, '#8d9299'); rect(k, 2, y + 1, 2, 1, '#5b6066'); rect(k, 4, y + 2, 2, 1, '#5b6066'); rect(k, 6, y + 3, 2, 1, '#5b6066'); }
    rect(k, 8, 10, 8, 2, R.yellow); rect(k, 8, 30, 8, 2, R.yellow); rect(k, 3, 0, 4, 2, R.red);
    T.gantry = far(keyed(g, '#8a8c90'));
    /* one puff of the launch: a white round brick */
    var s = makeCanvas(8, 8), q = s.ctx;
    rect(q, 2, 0, 4, 8, '#f4f4f4'); rect(q, 0, 2, 8, 4, '#f4f4f4'); rect(q, 1, 1, 6, 6, '#f4f4f4'); rect(q, 2, 1, 3, 2, '#ffffff'); rect(q, 5, 4, 2, 3, '#c4c8cc'); rect(q, 3, 3, 2, 2, '#e4e6e8');
    T.smoke = s;
  }

  /* THE STREET (0.75): trees, lamp posts, two buses, the fountain of
     clear blue rounds, benches, flower beds and people. Dimmed a little:
     it stands behind the towers. T.lamps records the lamp heads for the
     night. */
  function bakeStreet() {
    var t = makeCanvas(ST_W, ST_H), c = t.ctx, r = mulberry32(7575), x, i, G = ST_H;
    T.lamps = [];
    var FIX = { 300: 'bus', 820: 'fountain', 1150: 'bus2', 560: 'kiosk' };
    function bus(x0, col) {
      rect(c, x0, G - 20, 38, 17, col); rect(c, x0, G - 20, 38, 1, mix(col, '#ffffff', 0.5)); rect(c, x0 + 37, G - 20, 1, 17, mix(col, '#0a0612', 0.4));
      for (var k = 0; k < 4; k++) { rect(c, x0 + 3 + k * 9, G - 17, 7, 5, P.glassDeep); rect(c, x0 + 3 + k * 9, G - 17, 7, 1, P.glass); }
      rect(c, x0, G - 9, 38, 2, '#f4f4f4'); rect(c, x0 + 4, G - 22, 30, 2, mix(col, '#0a0612', 0.25));
      rect(c, x0 + 5, G - 5, 7, 5, '#1c1c22'); rect(c, x0 + 26, G - 5, 7, 5, '#1c1c22'); rect(c, x0 + 7, G - 3, 3, 2, '#c4c8cc'); rect(c, x0 + 28, G - 3, 3, 2, '#c4c8cc');
      rect(c, x0 + 36, G - 8, 2, 2, R.yellow);
      for (k = 0; k < 4; k++) dot(c, x0 + 6 + k * 9, G - 14, P.skin);
    }
    for (x = 14; x < ST_W - 20; x += 26 + ((r() * 40) | 0)) {
      var hit = null, k;
      for (k in FIX) if (Math.abs(x - k) < 56) hit = k;
      if (hit) continue;
      var kind = (r() * 10) | 0;
      if (kind < 3) tree(c, x, G, 20 + ((r() * 3) | 0) * 5, 1);
      else if (kind < 5) tree(c, x, G, 23, 0);
      else if (kind < 7) {
        rect(c, x, G - 26, 2, 26, '#3a3d46'); rect(c, x - 3, G - 28, 8, 2, '#3a3d46'); rect(c, x - 2, G - 26, 6, 3, '#e8d890'); rect(c, x - 1, G - 2, 4, 2, '#3a3d46');
        T.lamps.push(x);
      } else if (kind < 8) {
        for (i = 0; i < 5; i++) { rect(c, x + i * 4, G - 3, 4, 3, '#27a850'); rect(c, x + i * 4 + 1, G - 5, 2, 2, TOY[(i * 3 + x) % 9]); }
      } else if (kind < 9) {
        rect(c, x, G - 5, 12, 2, '#c08a4a'); rect(c, x + 1, G - 3, 1, 3, '#5b6066'); rect(c, x + 10, G - 3, 1, 3, '#5b6066'); rect(c, x, G - 9, 12, 1, '#c08a4a'); rect(c, x, G - 9, 1, 5, '#8a5a2c');
        citizen(c, x + 14, G, TOY[x % 9], 0);
      } else { citizen(c, x, G, TOY[x % 9], 1); citizen(c, x + 7, G, TOY[(x + 4) % 9], 0); }
    }
    bus(300, R.red); bus(1150, '#22c0b0');
    /* THE FOUNTAIN: a grey basin, three tiers of clear blue rounds, spray */
    rect(c, 804, G - 6, 34, 6, '#9ea3a8'); rect(c, 804, G - 6, 34, 1, '#c4c8cc'); rect(c, 806, G - 5, 30, 2, P.glass);
    for (i = 0; i < 3; i++) { var fw = 14 - i * 4; rect(c, 821 - (fw >> 1), G - 11 - i * 5, fw, 5, i & 1 ? P.glass : '#7ad6f8'); rect(c, 821 - (fw >> 1), G - 11 - i * 5, fw, 1, P.glassHi); }
    dot(c, 815, G - 20, P.glassHi); dot(c, 826, G - 21, P.glassHi); dot(c, 812, G - 14, P.glassHi); dot(c, 830, G - 15, P.glassHi); dot(c, 820, G - 24, '#ffffff');
    /* the kiosk with its striped awning */
    rect(c, 548, G - 14, 22, 14, '#f4f4f4'); for (i = 0; i < 6; i++) rect(c, 546 + i * 4, G - 18, 4, 4, i & 1 ? '#f4f4f4' : R.red);
    rect(c, 552, G - 10, 14, 5, '#3a2a20'); citizen(c, 556, G - 5, R.blue, 0); citizen(c, 574, G, R.yellow, 1);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(20,14,30,0.10)'; c.fillRect(0, 0, ST_W, ST_H);
    c.globalCompositeOperation = 'source-over';
    return t;
  }

  /* THE MEADOW, rows FLOOR..270: the Lab's rug - short grey shag with
     white tufts standing in ragged clumps and darker grey between them -
     and a road of grey plates laid over it. */
  function bakeMeadow() {
    var Wd = 480, H = VH - FLOOR, t = makeCanvas(Wd, H), c = t.ctx, r = mulberry32(7676), x, i, j;
    rect(c, 0, 0, Wd, H, P.shag);
    /* the white clumps: a hand's width of 1-2 px tufts about one spot,
       with the grey of the pile's shade under it. Big enough to be
       CLUMPS at 1x: scattered single pixels read as static. */
    for (i = 0; i < 120; i++) {
      x = (r() * Wd) | 0; var y = (r() * H) | 0, n = 6 + ((r() * 5) | 0), cw = 4 + ((r() * 4) | 0);
      rect(c, x - cw + 1, Math.min(H - 1, y + 2), cw * 2 - 1, 1, P.shagShade);
      for (j = 0; j < n; j++) {
        var tx = wrap(x + ((r() * (cw * 2 + 1)) | 0) - cw, Wd), ty = clamp(y + ((r() * 4) | 0) - 2, 0, H - 2);
        rect(c, tx, ty, 1 + ((r() * 2) | 0), 1 + ((r() * 2) | 0), r() < 0.7 ? P.shagLit : '#d1d4d9');
      }
    }
    /* and a few deep strands between them */
    for (i = 0; i < 110; i++) rect(c, (r() * Wd) | 0, (r() * H) | 0, 2, 1, r() < 0.7 ? P.shagShade : P.shagDeep);
    /* the road */
    rect(c, 0, 9, Wd, 12, P.road); rect(c, 0, 9, Wd, 1, P.roadLit); rect(c, 0, 20, Wd, 1, P.roadDark); rect(c, 0, 21, Wd, 1, P.shagShade);
    for (x = 2; x < Wd; x += 6) { rect(c, x, 11, 2, 1, P.roadLit); rect(c, x, 18, 2, 1, P.roadLit); dot(c, x + 2, 11, P.roadDark); dot(c, x + 2, 18, P.roadDark); }
    for (x = 0; x < Wd; x += 24) rect(c, x + 4, 14, 12, 2, '#f4f4f4');
    for (x = 0; x < Wd; x += 48) rect(c, x, 9, 1, 12, P.roadDark);
    for (x = 0; x < Wd; x += 2) { if (hash(x * 5) % 3) rect(c, x, 8, 1, 1 + hash(x) % 2, P.shagLit); if (hash(x * 7) % 3 === 0) dot(c, x, 20, P.shagLit); }
    /* THE FRINGE: the rug's short pile standing 1..3 px over its own
       edge, drawn over the feet of everything that stands in it */
    var f = makeCanvas(Wd, 5), g = f.ctx;
    for (x = 0; x < Wd; x++) {
      var h = 1 + hash(x * 11 + 3) % 3, lit = hash((x >> 2) * 7 + 1) % 3 === 0;
      rect(g, x, 5 - h, 1, h, lit ? P.shagLit : P.shag); dot(g, x, 5 - h, lit ? '#e9ebee' : hash(x * 13) % 3 ? P.shag : P.shagShade);
    }
    T.fringe = f;
    return t;
  }

  /* =================================================== THE TOWERS, BAKED

     Textures 34 wide with a period of 16, so any window of one is the
     same wall. The skyscraper is white (or pale grey) brick with a course
     of clear blue windows every other course; the pylon is a stack of
     grey holed beams; the accent band is ONE of the four rule colours,
     each built of its own shape (the room's convention: red square 2x2s,
     yellow rounds, green plates, blue slopes), so no band is told from
     another by hue alone. */
  function bakeTower(hex) {
    var t = makeCanvas(W, 128), c = t.ctx, s = shades(hex), y, x;
    rect(c, 0, 0, W, 128, s.base);
    for (y = 0; y < 128; y += 16) {
      rect(c, 0, y, W, 1, s.lit); rect(c, 0, y + 7, W, 1, s.shade); rect(c, 17, y + 1, 1, 6, s.shade);
      rect(c, 0, y + 8, W, 1, s.lit); rect(c, 0, y + 15, W, 1, s.shade);
      for (x = 3; x < 30; x += 10) { rect(c, x, y + 9, 8, 6, P.glassDeep); rect(c, x, y + 9, 8, 2, P.glass); rect(c, x + 1, y + 10, 2, 2, P.glassHi); }
    }
    Tint.rect(c, W - 3, 0, 2, 128, s.dark, 4);
    return t;
  }
  function bakePylon() {
    var t = makeCanvas(W, 128), c = t.ctx, y, x;
    rect(c, 0, 0, W, 128, P.beam);
    for (y = 0; y < 128; y += 8) {
      rect(c, 0, y, W, 1, P.beamLit); rect(c, 0, y + 7, W, 1, P.beamDark);
      for (x = 3; x < 30; x += 8) { rect(c, x + 1, y + 2, 4, 4, P.beamDark); rect(c, x, y + 3, 6, 2, P.beamDark); rect(c, x + 2, y + 3, 2, 2, '#2a2c32'); dot(c, x + 4, y + 5, P.beamLit); }
    }
    Tint.rect(c, W - 3, 0, 2, 128, P.outline, 5);
    return t;
  }
  function bakeAccent(ci) {
    var H = 48, t = makeCanvas(W, H), c = t.ctx, s = shades(HEX[ci]), y, x, i;
    rect(c, 0, 0, W, H, s.base);
    if (ci === 1) {
      for (y = 0; y < H; y += 16) {
        var off = (y / 16) & 1 ? -8 : 0;
        rect(c, 0, y, W, 1, s.lit); rect(c, 0, y + 15, W, 1, s.dark);
        for (x = off; x < W; x += 17) { rect(c, x + 16, y, 1, 16, s.dark); rect(c, x, y + 1, 1, 14, s.lit); }
        for (x = off + 4; x < W; x += 17) { rect(c, x, y + 5, 8, 6, s.shade); rect(c, x, y + 5, 7, 5, s.lit); rect(c, x + 1, y + 6, 6, 4, s.base); }
      }
    } else if (ci === 2) {
      rect(c, 0, 0, W, H, s.dark);
      for (y = 0; y < H; y += 8) for (i = 0; i < 4; i++) {
        x = 1 + i * 8 + (i > 1 ? 1 : 0);
        rect(c, x + 1, y, 6, 8, s.base); rect(c, x, y + 1, 8, 6, s.base);
        rect(c, x + 1, y + 1, 3, 2, s.lit); rect(c, x + 6, y + 3, 2, 4, s.shade); rect(c, x + 2, y + 7, 5, 1, s.shade);
      }
    } else if (ci === 3) {
      for (y = 0; y < H; y += 4) {
        rect(c, 0, y, W, 1, s.lit); rect(c, 0, y + 3, W, 1, s.dark);
        rect(c, (hash(y * 7 + 3) % 3) * 9 + 6, y, 1, 4, s.dark);
      }
    } else {
      for (y = 0; y < H; y += 8) {
        rect(c, 0, y + 7, W, 1, s.dark);
        for (x = -8; x < W; x += 11) {
          for (i = 0; i < 7; i++) { rect(c, x + 10 - i, y + i, i + 1, 1, s.shade); dot(c, x + 10 - i, y + i, s.lit); }
          rect(c, x + 11, y, 1, 7, s.dark);
        }
      }
    }
    rect(c, 0, 0, W, 1, s.lit); rect(c, 0, H - 1, W, 1, s.dark);
    return t;
  }
  function bakeTowerBits() {
    var t, c, i;
    T.tw = [bakeTower(P.tower), bakeTower(P.towerB)];
    T.pylon = bakePylon();
    T.acc = [];
    for (i = 1; i <= 4; i++) T.acc[i] = bakeAccent(i);
    /* the plinth: dark stone, a door, a lit window either side */
    t = makeCanvas(W, BASE); c = t.ctx;
    rect(c, 0, 0, W, BASE, '#6a6e76'); rect(c, 0, 0, W, 1, '#9ea3a8'); rect(c, 0, 8, W, 1, '#565a62'); rect(c, 0, BASE - 1, W, 1, '#3a3d46');
    rect(c, 13, 5, 8, 11, '#2a2430'); rect(c, 14, 6, 6, 10, '#7a4a20'); dot(c, 18, 11, P.gold);
    rect(c, 3, 3, 6, 5, P.window); rect(c, 25, 3, 6, 5, P.window); rect(c, 3, 3, 6, 1, '#fff6c8'); rect(c, 25, 3, 6, 1, '#fff6c8');
    T.base = t;
    /* the three roofs, 42 wide: a garden, a helipad's hazard edge, a pool */
    T.roof = [];
    for (i = 0; i < 3; i++) {
      t = makeCanvas(W + 8, SLAB); c = t.ctx;
      rect(c, 0, 0, W + 8, SLAB, P.outline);
      rect(c, 1, 2, W + 6, SLAB - 3, '#eef0f2'); rect(c, 1, 2, W + 6, 1, '#ffffff'); rect(c, 1, SLAB - 2, W + 6, 1, '#a8acb4');
      if (i === 0) { rect(c, 1, 0, W + 6, 2, '#27a850'); for (var x = 2; x < W + 6; x += 3) dot(c, x, 0, x % 2 ? '#7ae89a' : (x % 5 ? R.red : R.yellow)); }
      else if (i === 1) { rect(c, 1, 0, W + 6, 2, '#5b6066'); for (x = 1; x < W + 6; x += 6) rect(c, x, 0, 3, 2, R.yellow); }
      else { rect(c, 1, 0, W + 6, 2, '#f4f4f4'); rect(c, 5, 0, W - 2, 2, P.glass); rect(c, 5, 0, W - 2, 1, P.glassHi); }
      T.roof.push(t);
    }
    /* the penthouse's own roof, in its colour */
    T.roofC = [];
    for (i = 1; i <= 4; i++) {
      t = makeCanvas(W + 8, SLAB); c = t.ctx;
      var sc = shades(HEX[i]);
      rect(c, 0, 0, W + 8, SLAB, P.outline);
      rect(c, 1, 2, W + 6, SLAB - 3, sc.base); rect(c, 1, 2, W + 6, 1, sc.lit); rect(c, 1, SLAB - 2, W + 6, 1, sc.shade);
      for (x = 3; x < W + 4; x += 8) { rect(c, x, 0, 5, 2, sc.base); rect(c, x, 0, 4, 1, sc.lit); }
      T.roofC[i] = t;
    }
    /* the signal housing under a pylon */
    t = makeCanvas(W + 8, CAPH); c = t.ctx;
    rect(c, 0, 0, W + 8, CAPH, P.outline); rect(c, 1, 0, W + 6, CAPH - 1, '#3a3d46'); rect(c, 1, 0, W + 6, 1, '#5b6066');
    for (i = 2; i < 12; i += 4) { rect(c, i, 2, 2, 3, R.yellow); rect(c, W + 6 - i - 1, 2, 2, 3, R.yellow); }
    rect(c, 16, 1, 10, 5, P.outline);
    T.sig = t;
  }

  /* --------------------------------------------------- THE SMALL THINGS */
  /* a brick side on, studs up, in a dark keyline */
  function brickSprite(w, h, hex, studs) {
    var t = makeCanvas(w, h + 2);
    Lab.brick(t.ctx, 0, 2, w, h, hex, studs);
    return keyed(t, P.outline);
  }
  /* A PARACHUTE: a dome of gores in two colours with a scalloped hem and
     two strings coming together under it. Everything good wears one. */
  function bakeChute(a, b) {
    var t = makeCanvas(20, 14), c = t.ctx, x, y, WD = [8, 12, 16, 18, 20, 20, 20];
    for (y = 0; y < 7; y++) for (x = 10 - WD[y] / 2; x < 10 + WD[y] / 2; x++) dot(c, x, y, (((x + 2) / 4) | 0) & 1 ? a : b);
    for (x = 0; x < 20; x++) if (x % 5 !== 2) dot(c, x, 7, (((x + 2) / 4) | 0) & 1 ? a : b);
    Tint.rect(c, 5, 0, 7, 2, '#ffffff', 8); Tint.rect(c, 2, 5, 16, 2, '#0a0612', 2);
    for (y = 8; y < 14; y++) { dot(c, Math.round(1 + (y - 8) * 1.3), y, '#3a3d46'); dot(c, Math.round(18 - (y - 8) * 1.3), y, '#3a3d46'); }
    return keyed(t, P.outline);
  }
  var FLAME = ['....h.....', '...hh.....', '...hfh....', '..hffh..h.', '..hfffh.hh', '.hfffffhfh', '.hfFFfffFh', 'hffFFFffFf',
               'hfFFyFFfFf', 'hfFyyyFFff', 'hfFyyyyFff', '.fFFyyFFf.', '.dfFFFFfd.', '..dddddd..', '.dfhhhhfd.', '.dddddddd.'];
  var LIME = ['..hhhh..', '.hllllL.', '.llllllL', '.LLLLLL.', 'hhhhhhhL', 'hllllllL', 'hllllllL', 'hllllllL', 'lllllllL', '.LLLLLL.'];
  var GOLD = ['..hhh...hhh...', '..hggD..hggD..', 'hhhhhhhhhhhhhh', 'hggwwgggggggDD', 'hgwwggggggggDD', 'hggggggggggwDD',
              'hgggggggggwwDD', 'hggggggggggggD', 'hDDDDDDDDDDDDD', 'DDDDDDDDDDDDDD'];

  function bakeSmall() {
    var i, t, c;
    T.cargo = []; T.cargoG = []; T.wide = []; T.wideG = []; T.carry = []; T.carryWide = []; T.chute = [];
    for (i = 1; i <= 4; i++) {
      T.cargo[i] = brickSprite(12, 7, HEX[i], 2);            /* 14 x 11 */
      T.wide[i] = brickSprite(24, 4, HEX[i], 5);             /* 26 x 8  */
      T.carry[i] = brickSprite(9, 4, HEX[i], 2);             /* 11 x 8  */
      T.carryWide[i] = brickSprite(18, 3, HEX[i], 4);        /* 20 x 7  */
      T.cargoG[i] = led.bakeGhost(T.cargo[i], NAMES[i]);
      T.wideG[i] = led.bakeGhost(T.wide[i], NAMES[i]);
      T.chute[i] = bakeChute('#ffffff', HEX[i]);
    }
    T.chuteG = led.bakeGhost(T.chute[1], 'white');
    T.gchute = { flame: bakeChute('#ff8a1e', '#ffd21f'), lime: bakeChute(P.lime, '#ffffff'),
                 gold: bakeChute(P.gold, '#ffffff'), prop: bakeChute(P.prop, '#ffffff') };
    /* a canopy lying on the rug */
    t = makeCanvas(16, 3); c = t.ctx;
    rect(c, 1, 0, 14, 1, P.outline); rect(c, 0, 1, 16, 2, P.outline); rect(c, 1, 1, 14, 2, '#f4f4f4'); rect(c, 4, 1, 3, 2, '#d0d4d8'); rect(c, 10, 1, 3, 2, '#d0d4d8');
    T.flat = t;

    /* RUBBLE: a dark 2x4 in eight turns, each with the box cut from its
       own pixels (turned once, here; nothing rotates a canvas in a draw) */
    T.rub = []; T.rubBox = [];
    var w = 16, src = makeCanvas(w + 2, 12), s = src.ctx, k, f;
    rect(s, 0, 2, w + 2, 10, P.outline);
    for (k = 0; k < 4; k++) rect(s, 1 + Math.round((w / 4) * (k + 0.5) - 2.5), 0, 5, 3, P.outline);
    Lab.brick(s, 1, 3, w, 8, P.rubble, 4);
    /* hazard tape round it, yellow and red: the one thing here that kills */
    for (k = 0; k < 4; k++) { rect(s, 2 + k * 4, 5, 2, 4, k & 1 ? R.red : R.yellow); }
    rect(s, 1, 9, w, 1, '#2a2c32');
    for (f = 0; f < 8; f++) {
      var N = 22; t = makeCanvas(N, N); c = t.ctx;
      c.save(); c.translate(N / 2, N / 2); c.rotate(f * TAU / 8); c.drawImage(src.canvas, -(w + 2) / 2, -6); c.restore();
      var img = c.getImageData(0, 0, N, N), d = img.data, x0 = N, y0 = N, x1 = 0, y1 = 0;
      for (i = 0; i < N * N; i++) {
        if (d[i * 4 + 3] < 110) d[i * 4 + 3] = 0;
        else { d[i * 4 + 3] = 255; var px = i % N, py = (i / N) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
      }
      c.putImageData(img, 0, 0);
      T.rub[f] = t;
      T.rubBox[f] = [x0 - N / 2 + 1, y0 - N / 2 + 1, x1 - x0 - 1, y1 - y0 - 1];
    }
    /* what rubble leaves on the rug: two halves */
    t = makeCanvas(22, 7); c = t.ctx;
    Lab.brick(c, 0, 3, 9, 4, P.rubble, 2); Lab.brick(c, 12, 2, 10, 5, P.rubble, 2); dot(c, 10, 6, P.rubbleLit); dot(c, 9, 4, P.rubbleLit);
    T.rubSplat = t;

    T.flame = keyed(grid(FLAME, { h: '#ffc0a0', f: '#ff5a1e', F: '#ff8a2a', y: '#ffe08a', d: '#a01410' }));
    T.lime = keyed(grid(LIME, { h: P.limeHi, l: P.lime, L: P.limeDeep }));
    T.goldBrick = keyed(grid(GOLD, { h: '#ffffff', g: '#e8e4d0', w: '#ffffff', D: '#9a968a' }));
    /* chrome: the gold brick's shape in silver-gold bands */
    c = T.goldBrick.ctx; c.globalCompositeOperation = 'source-atop';
    Tint.rect(c, 0, 0, 16, 5, P.goldHi, 9); Tint.rect(c, 0, 5, 16, 3, P.gold, 11); Tint.rect(c, 0, 8, 16, 4, P.goldDeep, 10);
    c.globalCompositeOperation = 'source-over';
    /* the propeller, two frames: blades out, blades edge-on */
    T.prop = [];
    for (i = 0; i < 2; i++) {
      t = makeCanvas(14, 8); c = t.ctx;
      rect(c, 6, 0, 2, 2, '#5b6066'); rect(c, 5, 2, 4, 5, P.prop); rect(c, 5, 2, 3, 1, P.propHi); rect(c, 8, 3, 1, 4, P.propDeep);
      if (i === 0) { rect(c, 0, 3, 5, 2, P.prop); rect(c, 9, 3, 5, 2, P.prop); rect(c, 0, 3, 5, 1, P.propHi); rect(c, 9, 3, 5, 1, P.propHi); }
      else { rect(c, 3, 2, 2, 4, P.prop); rect(c, 9, 2, 2, 4, P.prop); dot(c, 3, 2, P.propHi); dot(c, 9, 2, P.propHi); }
      T.prop.push(keyed(t));
    }
    /* THE TREE, the spare life: brick-built, three tiers on a trunk */
    t = makeCanvas(14, 20); c = t.ctx;
    rect(c, 5, 14, 4, 6, P.trunk); rect(c, 5, 14, 1, 6, '#c08a4a');
    Lab.brick(c, 0, 10, 14, 4, P.tree, 3); Lab.brick(c, 2, 6, 10, 4, '#27c257', 2); Lab.brick(c, 4, 2, 6, 4, P.tree, 1);
    T.tree = keyed(t, P.outline);
    /* a lamp's pool of light at night, and the den lamp's */
    T.lampGlow = bakeGlow(13, '#fff0a8', 0.5);
    T.cargoGlow = bakeGlow(14, '#ffffff', 0.6);
    T.denGlow = bakeGlow(26, '#ffcf7a', 0.42);
    /* the litter: bricks sunk in the shag, a wheel, a traffic cone, a hat */
    T.litter = [];
    for (i = 0; i < 4; i++) { t = makeCanvas(10, 5); Lab.brick(t.ctx, 0, 2, 10, 3, HEX[1 + i], 2); T.litter.push(t); }
    t = makeCanvas(8, 8); rect(t.ctx, 1, 0, 6, 8, '#1c1c22'); rect(t.ctx, 0, 1, 8, 6, '#1c1c22'); rect(t.ctx, 2, 2, 4, 4, '#c4c8cc'); rect(t.ctx, 3, 3, 2, 2, '#5b6066'); T.litter.push(t);
    t = makeCanvas(7, 8); c = t.ctx; rect(c, 3, 0, 1, 2, R.orange); rect(c, 2, 2, 3, 2, '#f4f4f4'); rect(c, 1, 4, 5, 2, R.orange); rect(c, 0, 6, 7, 2, R.orange); rect(c, 0, 7, 7, 1, '#b05a10'); T.litter.push(t);
    t = makeCanvas(9, 5); rect(t.ctx, 2, 0, 5, 3, R.red); rect(t.ctx, 0, 3, 9, 2, R.red); rect(t.ctx, 2, 0, 5, 1, '#ff8a8a'); T.litter.push(t);
  }
  function bakeGlow(r, hex, peak) {
    var n = r * 2 + 1, t = makeCanvas(n, n), c = t.ctx, x, y;
    for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
      var d = Math.sqrt((x - r) * (x - r) + (y - r) * (y - r)) / r;
      if (d < 1) { c.fillStyle = rgba(hex, peak * (1 - d) * (1 - d)); c.fillRect(x, y, 1, 1); }
    }
    return t;
  }

  /* THE WHOLE CITY at a given state of building, into `c`: the ground,
     then every lot's floors (and its roof once it has them all) */
  function paintCity(c, prog) {
    c.clearRect(0, 0, CITY_W, LANE_H);
    c.drawImage(T.ground.canvas, 0, 0);
    for (var i = 0; i < LOTS_N; i++) {
      var lot = LOTS[i];
      if (lot.kind !== 'b') continue;
      for (var f = 0; f < Math.min(prog[i], lot.n); f++) paintFloor(c, lot, f);
      if (prog[i] > lot.n) paintRoof(c, lot);
    }
  }
  var START = [], MENU_PROG = [];

  function build() {
    if (T.far) return;
    led.build();
    planCity();
    for (var i = 0; i < LOTS_N; i++) {
      var lot = LOTS[i];
      START.push(lot.kind === 'b' ? lot.start : 0);
      /* the menu's city: a good run's worth, most of it finished */
      MENU_PROG.push(lot.kind !== 'b' ? 0 : (i % 3 === 1 ? Math.max(lot.start, (lot.n * 0.6) | 0) : lot.n + 1));
    }
    T.far = bakeFar();
    T.ground = bakeGround();
    T.mono = bakeMono(); T.train = bakeTrain();
    bakeMill(); bakeRocket();
    T.street = bakeStreet();
    T.meadow = bakeMeadow();
    bakeTowerBits();
    bakeSmall();
    T.city = makeCanvas(CITY_W, LANE_H);          /* THIS RUN'S city: repainted at every start */
    paintCity(T.city.ctx, START);
    T.cityMenu = makeCanvas(CITY_W, LANE_H);
    paintCity(T.cityMenu.ctx, MENU_PROG);
  }

  /* ============================================================ THE RUN'S STATE
     Everything a run changes lives on its ledger (run.ledger.bc), so a
     RETRY starts with the six low buildings and an empty back. `S` is
     this module's pointer at it, re-aimed every frame by stepScreen, so
     the draws - which are handed no run - read what the steps wrote. */
  var S = null;
  function fresh() {
    return { t: 0, lot: START.slice(), res: START.map(function () { return 0; }), load: [], slots: 0, sz: 1, ph: { flap: 1 },
             pop: POP_START, planks: 0, cheer: 0, trainOn: false, fly: [], pops: [], spill: [],
             rush: 0, rushAt: -1, rushC: 0, rushR: 0, day: 3, weather: false, ledN: 0, said: { mono: true },
             night: 0, monoK: 1, millK: 0, padK: 0, rocket: 0, rocketT: 0, nextPad: POP_PAD, nextLaunch: POP_LAUNCH,
             trainX: 0, monoAt: -99, dead: false, gasp: 0, snapT: 0, seq: 0, gapNext: -1, gapLast: -1,
             px: 116, py: 130, pvy: 0, hr: 11 };
  }
  function stateOf(L) {
    if (!L.bc) { L.bc = fresh(); paintCity(T.city.ctx, L.bc.lot); }
    return L.bc;
  }
  /* the menu's stand-in: a finished evening, everything open, nothing moving */
  var MENU_ST = { t: 0.4, lot: MENU_PROG, pops: [], night: 1, monoK: 1, millK: 1, padK: 1, rocket: 1, rocketT: 0,
                  trainX: 250, gasp: 0, cheer: 0, rush: 0 };
  var MENU_STILL = { col: 'violet', t: 0.3 };

  /* a tile-space x on screen: the copy that is in view, if either is */
  function scr(tx, off, Wt, ow) {
    var s = wrap(tx - off, Wt);
    if (s >= VW && s - Wt + ow > 0) s -= Wt;
    return Math.round(s);
  }
  function slotsOf(load) { var n = 0; for (var i = 0; i < load.length; i++) n += load[i] > 10 ? 2 : 1; return n; }
  /* WHAT A LOAD PAYS on top of the plank's own point: a point a place,
     and six for a full back - every brick more must be worth more, or
     nobody reaches for it. It is paid flat (no heat, no nerve), and how
     OFTEN a string hangs is what keeps a run's score honest. Every
     brick still counts one on the POPULATION and lays its floor. */
  var PAY = [0, 1, 2, 3, 4, 6];
  function payOf(load) { return PAY[Math.min(CAP, slotsOf(load))]; }

  /* ======================================================= DRAWING */

  /* THE CITY and everything that lives in it. `st` is the run's state
     (or the menu's stand-in), `canvas` its skyline. */
  function drawCity(ctx, scroll, st, canvas) {
    var off = scroll * PAR_CITY, i, sx, h, lot, t = st.t;
    tileX(ctx, canvas, off, CEIL);
    var gy = CEIL + GY;
    /* the rocket's pad */
    if (st.padK > 0) {
      sx = scr(LOTS[PAD_LOT].cx, off, CITY_W, 40);
      if (sx > -40 && sx < VW + 40) {
        /* the pad's things are the city's landmark: twice the size */
        h = Math.round(56 * Math.min(1, st.padK));
        ctx.drawImage(T.gantry.canvas, 0, 0, 18, h, sx - 30, gy - h * 2, 36, h * 2);
        if ((st.rocket === 1 || st.rocket === 3) && st.padK >= 1) ctx.drawImage(T.rocket.canvas, sx - 4, gy - 96, 40, 96);
        else if (st.rocket === 2) drawLaunch(ctx, sx - 4, gy, st);
      }
    }
    /* the windmill on its hill */
    if (st.millK > 0) {
      sx = scr(LOTS[MILL_LOT].cx, off, CITY_W, 60);
      if (sx > -60 && sx < VW + 60) {
        h = Math.round(52 * Math.min(1, st.millK));
        ctx.drawImage(T.mill.canvas, 0, 0, 26, h, sx - 13, gy - 5 - h, 26, h);
        if (st.millK >= 1) ctx.drawImage(T.sails[Math.floor(t * 7) % 6].canvas, sx - 25, gy - 5 - 52 + 9 - 25);
      }
    }
    /* citizens out on every finished building, waving (or not) */
    for (i = 0; i < LOTS_N; i++) {
      lot = LOTS[i];
      if (lot.kind !== 'b' || st.lot[i] <= lot.n) continue;
      sx = scr(lot.x0, off, CITY_W, lot.w + 12);
      if (sx > VW + 8 || sx + lot.w < -12) continue;
      var up = st.gasp > 0 || st.cheer > 0, hop = st.cheer > 0 && (Math.floor(t * 8 + i) & 1) ? 2 : 0;
      var ry = roofSpot(lot), arm = up ? 2 : (Math.floor(t * 3 + i) & 1);
      if (ry !== null) { citizen(ctx, sx + 3, CEIL + ry - hop, TOY[(i * 2) % 9], arm); citizen(ctx, sx + lot.w - 9, CEIL + ry - (hop ? 0 : (st.cheer > 0 ? 2 : 0)), TOY[(i * 2 + 5) % 9], up ? 2 : 1 - arm); }
      else { citizen(ctx, sx - 7, gy - hop, TOY[(i * 2) % 9], arm); citizen(ctx, sx + lot.w + 2, gy, TOY[(i * 2 + 5) % 9], up ? 2 : 1 - arm); }
      if (st.gasp > 0) { rect(ctx, sx + (lot.w >> 1), CEIL + (ry === null ? GY - 16 : ry - 16), 1, 3, '#ffffff'); dot(ctx, sx + (lot.w >> 1), CEIL + (ry === null ? GY - 12 : ry - 12), '#ffffff'); }
    }
    /* the monorail, in front of the buildings, and its train */
    if (st.monoK > 0) {
      h = Math.round(MONO_H * Math.min(1, st.monoK));
      var start = Math.round(-wrap(off, CITY_W));
      for (sx = start; sx < VW; sx += CITY_W) ctx.drawImage(T.mono.canvas, 0, 0, CITY_W, h, sx, gy - h, CITY_W, h);
      if (st.monoK >= 1) {
        sx = scr(st.trainX, off, CITY_W, 52);
        if (sx > -52 && sx < VW) ctx.drawImage(T.train.canvas, sx, gy - MONO_H - 9);
      }
    }
    /* a floor that has just been laid: a white flash across it, sparks */
    for (i = 0; i < st.pops.length; i++) {
      var p = st.pops[i], k = p.t / 0.4;
      sx = scr(p.x, off, CITY_W, p.w + 8);
      if (sx > VW || sx + p.w < 0) continue;
      var a = ctx.globalAlpha;
      ctx.globalAlpha = a * (1 - k) * 0.9; rect(ctx, sx, CEIL + p.y, p.w, FLOOR_H, '#ffffff'); ctx.globalAlpha = a;
      var e = Math.round(k * 9);
      rect(ctx, sx - 2 - e, CEIL + p.y + 2, 2, 2, '#ffffff'); rect(ctx, sx + p.w + e, CEIL + p.y + 2, 2, 2, '#ffffff');
      rect(ctx, sx + (p.w >> 1) - 1, CEIL + p.y - 3 - e, 2, 2, '#fff3b0');
      dot(ctx, sx - e, CEIL + p.y - e, '#fff3b0'); dot(ctx, sx + p.w + e, CEIL + p.y - e, '#fff3b0');
    }
  }
  /* LIFT OFF: the rocket, twice life size, on a long flame and a fat
     column of white round bricks that billows out across the pad */
  function drawLaunch(ctx, x, gy, st) {
    var t = st.rocketT, lift = Math.round(t < 0.5 ? 0 : 90 * (t - 0.5) * (t - 0.5)), i, n = Math.min(34, 6 + ((lift / 6) | 0));
    for (i = 0; i < n; i++) {
      if (t > 3.0 && hash(i * 13 + 5) % 100 < (t - 3.0) * 90) continue;
      var w = hash(i * 7 + Math.floor(t * 8) * 3), spread = i < 6 ? 26 - i * 3 : 5 + (i >> 2);
      var jx = (w % (spread * 2 + 1)) - spread + Math.round(Math.sin(i * 0.9 + t * 3) * 2);
      var py = i < 6 ? gy - 8 - (w >> 4) % 6 : gy - 14 - (i - 6) * 6;
      if (py > CEIL) ctx.drawImage(T.smoke.canvas, x + 16 + jx, py);
      if (i & 1 && py > CEIL) ctx.drawImage(T.smoke.canvas, 0, 0, 8, 8, x + 12 + jx, py - 3, 12, 12);
    }
    var ry = gy - 96 - lift;
    if (ry + 96 > CEIL) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, CEIL, VW, LANE_H); ctx.clip();
      var fl = 14 + (hash(Math.floor(t * 30)) % 12) + Math.min(30, lift >> 2), sh = t < 0.5 ? (hash(Math.floor(t * 40)) & 1) : 0;
      rect(ctx, x + 12, ry + 94, 16, fl, '#ff7a1e'); rect(ctx, x + 15, ry + 94, 10, fl + 6, '#ffb020'); rect(ctx, x + 18, ry + 94, 4, fl + 10, '#fff3b0');
      ctx.drawImage(T.rocket.canvas, x + sh, ry, 40, 96);
      ctx.restore();
    }
  }
  /* THE LIGHTS: windows and lamps once the sky is dark (drawn after the
     tint, so they are the one thing in the backdrop the night does not
     dim); in RUSH HOUR every window flashes */
  function drawLights(ctx, scroll, st) {
    var n = st.night, off = scroll * PAR_CITY, i, f, k, sx, lot, rushing = st.rush > 0;
    if (rushing) n = 1;
    if (n > 0.05) {
      var a = ctx.globalAlpha;
      ctx.globalAlpha = a * n * 0.85;
      for (i = 0; i < LOTS_N; i++) {
        lot = LOTS[i];
        if (lot.kind !== 'b') continue;
        sx = scr(lot.x0, off, CITY_W, lot.w);
        if (sx > VW || sx + lot.w < 0) continue;
        for (f = 1; f < Math.min(st.lot[i], lot.n); f += 2) for (k = 8; k + 16 <= lot.w; k += 16) {
          if (rushing ? ((Math.floor(st.t * 6) + f + (k >> 4)) & 1) : hash(lot.seed + f * 7 + k) % 4 === 0) continue;
          rect(ctx, sx + k + 3, CEIL + GY - FLOOR_H * (f + 1) + 1, 10, 4, rushing && (f & 2) ? '#ff8a6a' : P.window);
        }
      }
      var so = scroll * PAR_ST;
      for (i = 0; i < T.lamps.length; i++) {
        sx = scr(T.lamps[i], so, ST_W, 16);
        if (sx > VW + 16 || sx < -16) continue;
        ctx.drawImage(T.lampGlow.canvas, sx + 1 - 13, FLOOR - 25 - 13);
        rect(ctx, sx - 2, FLOOR - 26, 6, 3, P.lampLit);
      }
      ctx.globalAlpha = a;
    }
    /* the den lamp never goes out */
    sx = scr(DEN.x, scroll * PAR_FAR, FAR_W, 30);
    if (sx > -30 && sx < VW + 30) ctx.drawImage(T.denGlow.canvas, sx - 26, CEIL + DEN.y - 26);
  }

  /* THE FAR ROOM takes the sky's full tint: it is wall and white
     furniture. THE CITY AND THE STREET go through the room's layer(),
     which leans them a quarter toward the light and no further: a red
     sky lights a blue tower, it does not make it red. */
  var LV = { scroll: 0, st: null, canvas: null };
  function paintVivid(c) {
    drawCity(c, LV.scroll, LV.st, LV.canvas);
    tileX(c, T.street.canvas, LV.scroll * PAR_ST, CEIL + ST_Y);
  }
  function drawView(ctx, scroll, st, canvas, still) {
    tileX(ctx, T.far.canvas, scroll * PAR_FAR, CEIL);
    led.tint(ctx, CEIL, LANE_H, led.GLOW_ROWS, still);
    LV.scroll = scroll; LV.st = st; LV.canvas = canvas;
    led.layer(ctx, CEIL, LANE_H, paintVivid, 0.25, still);
    drawLights(ctx, scroll, st);
  }
  function drawBackdrop(ctx, scroll, obstacles, run) {
    if (S) drawView(ctx, scroll, S, T.city.canvas);
    else drawView(ctx, scroll, MENU_ST, T.city.canvas, 'white');
  }
  function drawCeiling(ctx, scroll) { led.ceiling(ctx, scroll); }
  function drawMeadow(ctx, scroll, still) {
    tileX(ctx, T.meadow.canvas, scroll, FLOOR);
    tileX(ctx, T.fringe.canvas, scroll, FLOOR - 4);
    var a = ctx.globalAlpha;
    ctx.globalAlpha = a * 0.6; led.tint(ctx, FLOOR - 4, VH - FLOOR + 4, 0, still); ctx.globalAlpha = a;
  }
  function drawFloor(ctx, scroll) { drawMeadow(ctx, scroll); }

  /* THE CALM CITY, for a menu: a violet evening, the city well along,
     the monorail open, the windmill, the rocket waiting, two towers */
  var MENU_TOWERS = [{ x: 170, gapY: 86, gapH: 96, v: 0, roof: 0, ac: 1, ah: 40, g: 0, age: 0, seed: 3 },
                     { x: 560, gapY: 62, gapH: 96, v: 1, roof: 2, ac: 4, ah: 0, g: 0, age: 0.3, seed: 5 }];
  function drawMenuBackdrop(ctx, scroll) {
    drawView(ctx, scroll, MENU_ST, T.cityMenu.canvas, MENU_STILL);
    led.ceiling(ctx, scroll, MENU_STILL);
    for (var i = 0; i < MENU_TOWERS.length; i++) {
      var m = MENU_TOWERS[i], sx = Math.round(wrap(m.x - scroll, 780) - 80);
      if (sx < -50 || sx > VW + 10) continue;
      var x0 = m.x; m.x = sx; drawPillar(ctx, m, MENU_STILL); m.x = x0;
    }
    drawMeadow(ctx, scroll, MENU_STILL);
  }

  /* ------------------------------------------------------- the towers */
  function col(ctx, tile, x, y, h, sy) {
    var done = 0, n;
    sy = wrap(sy, 16);
    while (done < h) {
      n = Math.min(h - done, 128 - sy);
      ctx.drawImage(tile, 0, sy, W, n, x, y + done, W, n);
      done += n; sy = 0;
    }
  }
  /* A TOWER'S PENTHOUSE, this frame: [top, height] (height 0: it has
     none). The coloured band is the TOP of the skyscraper, roof and all,
     hard against the gap - so when the sky turns its colour the gap
     itself grows down by that much. It is cut short where the plinth
     begins (the gap's edges are read live: Alpha's aura moves them). */
  var BAND = [0, 0];
  function bandOf(ob) {
    var bot = ob.gapY + ob.gapH;
    BAND[0] = bot; BAND[1] = ob.ah ? Math.max(0, Math.min(ob.ah, FLOOR - BASE - bot)) : 0;
    return BAND;
  }
  function drawPillar(ctx, ob, still) {
    var x = Math.round(ob.x);
    if (x > VW + 8 || x + W + 8 < 0) return;
    var top = ob.gapY, bot = ob.gapY + ob.gapH, v = ob.v || 0, age = ob.age || 0;
    /* THE PYLON, hanging from the strip, and its signal */
    var ph = top - CAPH - CEIL;
    if (ph > 0) {
      col(ctx, T.pylon.canvas, x, CEIL, ph, 0);
      rect(ctx, x, CEIL, 2, ph, P.outline); rect(ctx, x + W - 2, CEIL, 2, ph, P.outline);
    }
    ctx.drawImage(T.sig.canvas, x - 4, top - CAPH);
    var on = Math.floor(age * 2.5) & 1;
    rect(ctx, x + 13, top - CAPH + 2, 8, 3, on ? '#ff5a4a' : '#6a1a1a'); if (on) rect(ctx, x + 14, top - CAPH + 2, 3, 1, '#ffd0c0');
    /* THE SKYSCRAPER: the plinth, the white wall with its window courses
       counted up from the plinth (so they hold still if the gap moves),
       and on top either a white roof or the coloured penthouse */
    var baseY = FLOOR - BASE, b = bandOf(ob), ah = b[1], wy = bot + Math.max(ah, SLAB);
    if (baseY > wy) {
      col(ctx, T.tw[v].canvas, x, wy, baseY - wy, wy - baseY);
      rect(ctx, x, wy, 2, baseY - wy, P.outline); rect(ctx, x + W - 2, wy, 2, baseY - wy, P.outline);
      if (ah > 0) rect(ctx, x, wy, W, 1, P.outline);
    }
    var bh = Math.min(BASE, FLOOR - wy);
    if (bh > 0) {
      ctx.drawImage(T.base.canvas, 0, BASE - bh, W, bh, x, FLOOR - bh, W, bh);
      rect(ctx, x, FLOOR - bh, 2, bh, P.outline); rect(ctx, x + W - 2, FLOOR - bh, 2, bh, P.outline);
    }
    if (!ah) { ctx.drawImage(T.roof[(ob.roof || 0) % 3].canvas, x - 4, bot); return; }
    var hb = ah - SLAB;
    if (!ob.g) {
      if (hb > 0) {
        ctx.drawImage(T.acc[ob.ac].canvas, 0, 0, W, hb, x, bot + SLAB, W, hb);
        rect(ctx, x, bot + SLAB, 2, hb, P.outline); rect(ctx, x + W - 2, bot + SLAB, 2, hb, P.outline);
      }
      ctx.drawImage(T.roofC[ob.ac].canvas, x - 4, bot);
    } else {
      var a = ctx.globalAlpha, gt = still ? still.t : undefined;
      if (hb > 0) {
        ctx.globalAlpha = a * 0.16;
        ctx.drawImage(T.acc[ob.ac].canvas, 0, 0, W, hb, x, bot + SLAB, W, hb);
        ctx.globalAlpha = a;
        led.ghostRect(ctx, x, bot + SLAB - 1, W, hb + 1, NAMES[ob.ac], ob.g, ob.seed || 1, gt);
      }
      led.ghostRect(ctx, x - 4, bot, W + 8, SLAB, NAMES[ob.ac], ob.g, (ob.seed || 1) + 7, gt);
      if (hb >= 16) { ctx.globalAlpha = a * 0.8; led.icon(ctx, NAMES[ob.ac], x + 13, bot + SLAB + (hb >> 1) - 4); ctx.globalAlpha = a; }
    }
  }

  /* --------------------------------------------------------- the cargo */
  function drawCargo(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), c = ob.c;
    if (x < -30 || x > VW + 30) return;
    if (ob.down) {
      /* on the rug, its canopy fallen beside it: nobody's now */
      ctx.drawImage(T.flat.canvas, x + 4, FLOOR - 3);
      if (ob.wide) ctx.drawImage(T.wide[c].canvas, x - 13, FLOOR - 7); else ctx.drawImage(T.cargo[c].canvas, x - 7, FLOOR - 9);
      return;
    }
    var sway = Math.round(Math.sin(ob.ph) * 1.5);
    if (!ob.g && y > CEIL + 14) ctx.drawImage(T.cargoGlow.canvas, x - 14, y - 14);
    if (ob.g) {
      if (ob.wide) { blitBelowCeil(ctx, T.chuteG.canvas, x - 22 + sway, y - 17); blitBelowCeil(ctx, T.chuteG.canvas, x - 2 + sway, y - 17); blitBelowCeil(ctx, T.wideG[c].canvas, x - 14, y - 5); }
      else { blitBelowCeil(ctx, T.chuteG.canvas, x - 12 + sway, y - 20); blitBelowCeil(ctx, T.cargoG[c].canvas, x - 8, y - 6); }
      if (y > CEIL + 12) led.twinkle(ctx, x - 6, y - 5, 12, 10, ob.seed);
      return;
    }
    if (ob.wide) {
      blitBelowCeil(ctx, T.chute[c].canvas, x - 21 + sway, y - 16); blitBelowCeil(ctx, T.chute[c].canvas, x - 1 + sway, y - 16);
      blitBelowCeil(ctx, T.wide[c].canvas, x - 13, y - 4);
    } else {
      blitBelowCeil(ctx, T.chute[c].canvas, x - 11 + sway, y - 19);
      blitBelowCeil(ctx, T.cargo[c].canvas, x - 7, y - 5);
    }
    /* IT WANTS TO BE CAUGHT: a four-point star that turns about it, big
       and bright, so cargo is told from rubble at any size */
    var k = wrap(ob.ph * 0.45, 1), q = Math.floor(ob.ph * 0.45) & 3, sx = x + (q & 1 ? 9 : -9), sy = y + (q & 2 ? 5 : -4);
    var r = k < 0.5 ? 1 + Math.round(k * 6) : Math.round((1 - k) * 6);
    if (sy - r > CEIL) { rect(ctx, sx - r, sy, r * 2 + 1, 1, '#ffffff'); rect(ctx, sx, sy - r, 1, r * 2 + 1, '#ffffff'); if (r > 1) rect(ctx, sx - 1, sy - 1, 3, 3, '#fff3b0'); dot(ctx, sx, sy, '#ffffff'); }
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.cargo) drawCargo(ctx, ob);
    else if (ob.type === 'boon') drawBoon(ctx, ob);
    else if (ob.type === 'litter') drawLitter(ctx, ob);
  }

  /* ------------------------------------------- what the engine drops */
  function kindOf(ob) { return ob.gold ? 'gold' : ob.spicy ? 'flame' : ob.sour ? 'lime' : ob.whirl ? 'prop' : 'rubble'; }
  function frameOf(ob) { return Math.floor(wrap(ob.spin || 0, TAU) / TAU * 8) % 8; }
  var GIFT = { gold: [P.goldHi, P.gold], flame: [P.flameHi, P.flame], lime: [P.limeHi, P.lime], prop: [P.propHi, P.prop] };
  function giftTile(ob, k) { return k === 'gold' ? T.goldBrick : k === 'flame' ? T.flame : k === 'lime' ? T.lime : T.prop[Math.floor((ob.ph || 0) * 4) & 1]; }

  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), k = kindOf(ob);
    if (k === 'rubble') {
      /* hanging at the strip it shudders; let go, it leaves two streaks */
      if (ob.fuse > 0) x += (hash(Math.floor(ob.fuse * 40)) & 1) * 2 - 1;
      else if (ob.vy > 120) { Tint.rect(ctx, x - 6, Math.max(CEIL, y - 22), 1, Math.min(12, y - 10 - CEIL), '#ffffff', 6); Tint.rect(ctx, x + 5, Math.max(CEIL, y - 26), 1, Math.min(14, y - 12 - CEIL), '#ffffff', 5); }
      if (!(ob.fuse > 0) && ob.vy > 120) {
        /* and its own smear, twice, behind it */
        var ga = ctx.globalAlpha, fr = T.rub[frameOf(ob)].canvas;
        ctx.globalAlpha = ga * 0.22; blitBelowCeil(ctx, fr, x - 11, y - 11 - Math.round(ob.vy * 0.05));
        ctx.globalAlpha = ga * 0.4; blitBelowCeil(ctx, fr, x - 11, y - 11 - Math.round(ob.vy * 0.025));
        ctx.globalAlpha = ga;
      }
      blitBelowCeil(ctx, T.rub[frameOf(ob)].canvas, x - 11, y - 11);
      return;
    }
    var t = giftTile(ob, k), sway = Math.round(Math.sin(ob.ph || 0) * 1.5);
    blitBelowCeil(ctx, T.gchute[k].canvas, x - 11 + sway, y - (t.h >> 1) - 14);
    if (k === 'flame') {
      /* a parachute on fire */
      var f = Math.floor((ob.ph || 0) * 8), fy = y - (t.h >> 1) - 15;
      if (fy > CEIL + 3) { rect(ctx, x - 6 + (f % 3) * 4 + sway, fy - 2 - (f & 1), 2, 3, '#ffb020'); dot(ctx, x - 5 + (f % 3) * 4 + sway, fy - 3 - (f & 1), '#fff3b0'); rect(ctx, x + 3 - (f % 2) * 5 + sway, fy - 1, 2, 2, '#ff5a1e'); }
    }
    /* (the light behind a gift is the engine's now: the house glow, the
       same in every room. A gift glows; rubble never does.) */
    blitBelowCeil(ctx, t.canvas, x - (t.w >> 1), y - (t.h >> 1));
  }
  /* on the meadow under whatever is coming. RUBBLE gets a hazard mark:
     a dark patch that tightens and three yellow chevrons that blink
     faster as it nears. A gift gets a soft spot of its own colour. */
  function drawDropSpot(ctx, ob) {
    if (ob.broken > 0) return;
    var k = clamp((ob.y - CEIL) / LANE_H, 0, 1), kind = kindOf(ob), x = Math.round(ob.x);
    if (kind !== 'rubble') { var w = 13 - Math.round(6 * k); Tint.rect(ctx, Math.round(x - w / 2), FLOOR, w, 2, GIFT[kind][1], 5 + Math.round(8 * k)); return; }
    var ww = 22 - Math.round(8 * k);
    Tint.rect(ctx, Math.round(x - ww / 2), FLOOR, ww, 3, P.void, 6 + Math.round(8 * k));
    if (Math.floor((ob.ph || 0) * (2 + 5 * k)) & 1) return;
    for (var i = -1; i <= 1; i++) { rect(ctx, x + i * 7 - 2, FLOOR + 4, 4, 1, R.yellow); rect(ctx, x + i * 7 - 1, FLOOR + 5, 2, 1, R.yellow); }
  }
  function drawDropSplat(ctx, ob) {
    var x = Math.round(ob.x), a = ctx.globalAlpha, k = kindOf(ob), t;
    ctx.globalAlpha = a * clamp(ob.broken / 0.5, 0, 1);
    if (k === 'rubble') { Tint.rect(ctx, x - 12, FLOOR, 24, 1, P.void, 5); ctx.drawImage(T.rubSplat.canvas, x - 11, FLOOR - 6); }
    else { t = giftTile(ob, k); ctx.drawImage(T.flat.canvas, x + 4, FLOOR - 3); ctx.drawImage(t.canvas, x - (t.w >> 1), FLOOR - t.h + 1); }
    ctx.globalAlpha = a;
  }

  /* THE TREE, the spare life: the jade every spare life wears */
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    if (!ob.held) Tint.rect(ctx, Math.round(ob.x) - 7, FLOOR, 14, 2, P.void, 5);
    var x = Math.round(ob.x + ob.dx), y = Math.round((ob.y || FLOOR - 12) + ob.dy), i;
    var pulse = 0.8 + 0.2 * Math.sin(ob.phase + (ob.age || 0) * 2.6), r = Math.round(20 + pulse * 6);
    glow(ctx, x, y, r, 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')',
         'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    ctx.drawImage(T.tree.canvas, x - 8, y - 10);
    for (i = 0; i < 3; i++) {
      var k = wrap(ob.phase * 0.22 + (ob.age || 0) * 0.3 + i * 0.34, 1);
      dot(ctx, x - 6 + i * 6, y - 13 - Math.round(k * 10), i === 1 ? P.treeHi : P.lifePale);
    }
  }
  function drawLitter(ctx, ob) {
    var t = T.litter[ob.kind % T.litter.length];
    ctx.drawImage(t.canvas, 0, 0, t.w, t.h - 2, Math.round(ob.x), FLOOR - t.h + 3, t.w, t.h - 2);
  }

  /* ==================================================== GENERATION */

  /* A TOWER. Seven in ten wear a coloured penthouse, 24..48 px of one
     rule colour under the gap: a ghost when the sky is that colour. */
  function makePillar(x, gapY, gapH, run) {
    gapY = Math.round(gapY); gapH = Math.round(gapH);
    /* THE BAY KEEPS ONE GAP IN HAND. The engine rolls each gap as its
       tower is born; this tower is given the gap rolled for the one
       before it, and the fresh roll is kept for the next. It is the same
       walk of gaps, one tower late - and it means that when a tower is
       born the bay already knows where the NEXT gap will be (`ny`), so a
       string can be hung clear of the way between the two. (After a
       rewind the gap in hand may be a stranger: it is held to within one
       ordinary step of the last.) */
    var st = run && run.ledger ? stateOf(run.ledger) : null, ny = gapY;
    if (st) {
      if (st.gapNext >= 0) {
        var mine = st.gapLast >= 0 ? clamp(st.gapNext, st.gapLast - TUNE.gapDrift, st.gapLast + TUNE.gapDrift) : st.gapNext;
        st.gapNext = gapY; gapY = Math.min(mine, FLOOR - 34 - gapH);
      } else st.gapNext = gapY;
      st.gapLast = gapY; ny = st.gapNext;
    }
    var ah = chance(0.7) ? 8 * randInt(3, 6) : 0, ac = randInt(1, 4);
    var ob = { type: 'pillar', x: x, w: W, gapY: gapY, gapH: gapH, scored: false,
               v: randInt(0, 1), roof: randInt(0, 2), ac: ac, ah: ah, g: 0,
               dlv: 0, str: 0, ny: ny + gapH / 2, thru: false, payNote: '', seed: randInt(1, 100000) };
    if (ah) ob.g = led.born(NAMES[ac], x + W / 2);
    return ob;
  }
  function makeSpikes(x, side, count, maxLen, run) {
    return { type: 'spike', x: Math.round(x), side: 'ceil', w: 1, spikes: [] };
  }
  /* WHAT THE ENGINE DROPS: rubble, unless its flags make it a gift (they
     are set after this returns, so every draw and box asks kindOf). The
     +5 is the tune's roll, or Crow's request. */
  function makeDrop(x, spicy, fall, run, want) {
    return { type: 'drop', x: x, y: CEIL + 3, vy: fall, w: 14, spicy: !!spicy, gold: want === 'gold', broken: 0,
             ph: rand(0, TAU), fuse: RUBBLE_FUSE, wh: false,
             spin: rand(0, TAU), spinRate: rand(4, 8) * (chance(0.5) ? -1 : 1),
             landCry: 'thud', splat: SPLAT_TIME, name: GOLD_NAME };
  }
  function makeLitter(x, run) { return { type: 'litter', x: x, w: 12, kind: randInt(0, 6) }; }
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 12, w: 14, dx: 0, dy: 0, taken: false, phase: rand(0, TAU),
             name: BOON_NAME, burst: [P.treeHi, P.tree, P.lifePale, P.lifeJade] };
  }

  /* A DROP'S FALL (clone-safe: it writes only the drop). A gift comes
     down under its canopy at a walk, swaying. Rubble hangs at the strip
     for its fuse, then drops like a brick. */
  function stepDrop(ob, dt, obstacles, run) {
    ob.ph += 1.6 * dt;
    if (ob.gold || ob.spicy || ob.sour || ob.whirl) {
      ob.vy = approach(ob.vy, GIFT_FALL, 260 * dt);
      ob.x += Math.cos(ob.ph) * 7 * dt;
      ob.landCry = 'tock';
    } else {
      if (ob.fuse > 0) { ob.fuse -= dt; return false; }
      ob.vy += RUBBLE_G * dt;
      ob.spin += ob.spinRate * dt;
    }
    ob.y += ob.vy * dt;
    return ob.y >= FLOOR - 5;
  }

  /* ============================================================ THE RUN */

  /* the running count for the headless checks (since the page loaded) */
  var tally = { cargo: 0, wide: 0, caught: 0, bounced: 0, ghosted: 0, landed: 0, deliveries: 0, bricks: 0, full: 0,
                loads: [0, 0, 0, 0, 0, 0], floors: 0, buildings: 0, rubble: 0, rushes: 0, rushRubble: 0, rushCargo: 0,
                weather: 0, planks: 0, doors: 0, mono: 0, mill: 0, pad: 0, launch: 0, maxPop: 0,
                strings: [0, 0, 0, 0, 0, 0], paid: 0, noRoom: 0 };
  var KNOB = {};
  /* HOW OFTEN A SPAN HANGS WHAT: before FIVE_AT a three (`early`) or a
     single; from it a five, a three or a single. The rest are empty air. */
  var ODDS = { early: 0.18, five: 0.12, three: 0.14, one: 0.15 };

  /* THE SKY'S DAY (Lab.led asks when the present hold has run out):
     white noon, amber evening, violet night, cyan dawn, round and round;
     and from WEATHER_AT a rule colour may blow in between two of them. */
  var DAY = ['white', 'amber', 'violet', 'cyan'], DAY_HOLD = [11, 8, 12, 7];
  function plan(run, s) {
    var score = S.planks;
    if (KNOB.col) return { col: KNOB.col, hold: 1e9 };
    if (score < CARGO_AT) return { col: 'white', hold: 0.5 };
    if (S.rush > 0) return null;
    if (score >= WEATHER_AT && !S.weather && chance(0.4)) {
      S.weather = true;
      var c = randInt(1, 4);
      return { col: NAMES[c], hold: 5.5 };
    }
    S.weather = false;
    S.day = (S.day + 1) % 4;
    return { col: DAY[S.day], hold: DAY_HOLD[S.day] };
  }

  /* WHICH LOT THE NEXT FLOOR GOES ON: a building in view ahead of him
     that is already going up, the furthest along first, so a tower is
     seen to FINISH; failing that any lot in view; failing that, any. */
  function chooseLot(scroll, need) {
    var off = scroll * PAR_CITY, best = -1, bestV = -1e9, i;
    for (i = 0; i < LOTS_N; i++) {
      var lot = LOTS[i];
      if (lot.kind !== 'b') continue;
      var prog = S.lot[i] + S.res[i];
      if (prog > lot.n) continue;
      var sx = scr(lot.cx, off, CITY_W, 40);
      var v = (sx > 150 && sx < 470 ? 1000 : 0) + (prog > lot.start ? 200 : 0) + prog * 6 - Math.abs(sx - 330) * 0.3;
      if (v > bestV) { bestV = v; best = i; }
    }
    if (best >= 0) S.res[best] += need;
    return best;
  }
  /* a flying brick lands: a floor (or the roof) is laid, with a flash */
  function arrive(f, L) {
    var topped = false;
    if (f.lot >= 0) {
      var lot = LOTS[f.lot], need = f.wide ? 2 : 1, k;
      for (k = 0; k < need; k++) {
        var ci = S.lot[f.lot];
        if (ci > lot.n) break;
        if (ci < lot.n) { paintFloor(T.city.ctx, lot, ci); S.pops.push({ x: lot.x0, y: GY - FLOOR_H * (ci + 1), w: lot.w, t: 0 }); }
        else { paintRoof(T.city.ctx, lot); S.pops.push({ x: lot.x0, y: GY - FLOOR_H * lot.n - FLOOR_H, w: lot.w, t: 0 }); topped = true; tally.buildings++; }
        S.lot[f.lot]++; tally.floors++;
      }
      S.res[f.lot] = Math.max(0, S.res[f.lot] - need);
    }
    if (L && (topped || !L.cry)) L.cry = topped ? 'city.top' : 'city.build' + (1 + f.n % 3);
  }
  /* THE CITY'S MILESTONES, by population */
  function landmarks(L) {
    var w = '';
    if (S.pop >= POP_MILL && !S.said.mill) { S.said.mill = true; S.millK = 0.001; w = 'mill'; tally.mill++; }
    if (S.pop >= S.nextPad && S.rocket === 0) {
      S.rocket = 1; if (S.padK <= 0) S.padK = 0.001;
      if (!S.said.pad) { S.said.pad = true; w = 'pad'; }
      tally.pad++;
    }
    if (S.pop >= S.nextLaunch && S.rocket === 1) {
      /* 3 = cleared to go: it waits for the pad to be in view (stepScreen) */
      S.rocket = 3; S.nextPad = S.nextLaunch + 20; S.nextLaunch += POP_AGAIN;
    }
    if (w && L) L.warn = w;
    if (S.pop > tally.maxPop) tally.maxPop = S.pop;
  }
  /* THE DELIVERY: everything on his back flies to the skyline */
  function deliver(run) {
    var L = run.ledger, n = S.load.length, slots = S.slots, i;
    for (i = 0; i < n; i++) {
      var it = S.load[i], wide = it > 10;
      S.fly.push({ c: wide ? it - 10 : it, wide: wide, x0: S.px - 4 + i * 2, y0: S.py - 14 - i * 4,
                   lot: chooseLot(run.scroll || 0, wide ? 2 : 1), t: -i * 0.09, dur: 0.72, n: i });
    }
    S.pop += slots;
    tally.deliveries++; tally.bricks += n; tally.loads[Math.min(5, slots)]++;
    if (slots >= CAP) {
      tally.full++;
      if (!S.said.full) { S.said.full = true; L.warn = 'full'; }
      L.cry = 'city.cheer'; S.cheer = 1.6;
    } else if (!L.cry) L.cry = 'city.send';
    S.load = []; S.slots = 0;
    landmarks(L);
  }

  /* a cargo's column must be clear of every tower in sight */
  function clearX(X, obstacles) {
    for (var k = 0; k < 3; k++) for (var i = 0; i < obstacles.length; i++) {
      var p = obstacles[i];
      if (p.type === 'pillar' && X > p.x - CARGO_CLEAR - 8 && X < p.x + W + CARGO_CLEAR + 8) X = p.x + W + CARGO_CLEAR + 9;
    }
    return X;
  }
  /* ONE BRICK IS BORN. Rained from the strip (a single, or rush hour) it
     falls at CARGO_FALL from the lid. A brick of a STRING is handed its
     own height, its own slow sink and the string's one sway. */
  function bornCargo(run, X, score, wide, y, fall, ph) {
    var L = run.ledger;
    if (wide === undefined) wide = score >= WIDE_AT && chance(0.18);
    if (fall === undefined) { y = CEIL + 12; fall = CARGO_FALL; ph = rand(0, TAU); }
    run.born.push({ type: 'spike', side: 'ceil', spikes: [], cargo: true, keep: true, x: X, y: y, w: 16,
                    vy: fall, fall: fall, vx: 0, c: randInt(1, 4), wide: wide, ph: ph, g: 0, cool: 0,
                    down: false, seed: randInt(1, 100000) });
    tally.cargo++;
    if (!S.said.cargo) { S.said.cargo = true; L.warn = 'cargo'; }
    if (wide) { tally.wide++; if (!S.said.wide) { S.said.wide = true; L.warn = 'wide'; } }
  }
  /* WHAT HANGS IN THE SPAN AFTER A TOWER, decided the frame the tower is
     born (it is still off the right edge, so a string comes into view
     whole, already hanging). `k` is how many towers he will have passed
     when he flies that span.

     HIS WAY through the span is the air between this gap and the next
     (`C.ny`: the bay keeps one gap in hand, see makePillar). A string
     hangs OUTSIDE it, above or below, whichever side has the room: it
     starts STR_LEAD past the tower, stops STR_TAIL short of the next,
     and each brick is further out than the one before. So flying from
     gap to gap takes nothing, the first brick is a deliberate reach,
     and the last is a long way from the gap he must still get through.
     Where there is no room to hang a string clear of his way, there is
     no string. Each brick sinks so slowly that the line he sees coming
     is the line he flies. */
  function planString(run, C, k) {
    var r = rand(0, 1), n;
    if (!S.said.cargo) n = 3;                                   /* the first cargo of a run shows him the stack */
    else if (k >= FIVE_AT) n = r < ODDS.five ? 5 : r < ODDS.five + ODDS.three ? 3 : r < ODDS.five + ODDS.three + ODDS.one ? 1 : 0;
    else n = r < ODDS.early ? 3 : r < ODDS.early + ODDS.one ? 1 : 0;
    if (n === 1) { C.str = 2; return; }                         /* a single is rained as he passes this tower */
    if (!n) return;
    var time = run.time || 0, speed = Math.max(60, run.speed || TUNE.speedStart);
    var sp = Math.max(TUNE.spacingMin, TUNE.spacingStart - TUNE.spacingRamp * time);
    var c = C.gapY + C.gapH / 2, d = C.ny, top = CEIL + 40, bot = FLOOR - 36;
    var roomUp = Math.min(c, d) - top, roomDn = bot - Math.max(c, d), room = Math.max(roomUp, roomDn);
    if (room < LINE3[0]) { tally.noRoom++; return; }
    if (n === 5 && room < LINE5[2]) n = 3;                      /* a five needs the room to lead somewhere */
    var line = n === 3 ? LINE3 : chance(0.35) ? ARCH5 : LINE5, far = Math.max.apply(null, line);
    var dir = roomUp >= far && roomDn >= far ? (chance(0.5) ? -1 : 1) : roomUp > roomDn ? -1 : 1;
    var squeeze = clamp((room - line[0]) / (far - line[0]), 0, 1);
    var x0 = C.x + W + STR_LEAD, pitch = Math.min(STR_PITCH, (C.x + sp - STR_TAIL - x0) / (n - 1));
    var ph = rand(0, TAU), px = S.px, i;
    var wideAt = k >= WIDE_AT && chance(0.18) ? randInt(0, n - 2) : -1;
    for (i = 0; i < n; i++) {
      var wide = i === wideAt, X = x0 + i * pitch, off = line[i];
      if (wide) { X += pitch / 2; off = (line[i] + line[i + 1]) / 2; }
      /* his way at this column: between the straight run from gap to gap
         and the next gap's own height; the brick hangs outside both */
      var run0 = c + (d - c) * clamp((X - C.x - W) / (sp - W), 0, 1);
      var edge = dir < 0 ? Math.min(run0, d) : Math.max(run0, d);
      var Y = edge + dir * (line[0] + (off - line[0]) * squeeze), T = Math.max(0.2, (X - px) / speed);
      var y0 = Math.max(CEIL + 14, Y - HANG_FALL * T);
      bornCargo(run, X, k, wide, y0, (Y - y0) / T, ph);
      if (wide) i++;
    }
    tally.strings[n]++;
  }
  /* ONE CARGO BRICK, a frame: it falls, it sways, it is caught */
  function stepCargo(ob, dt, run) {
    var L = run.ledger;
    if (ob.down) return;
    ob.ph += 1.6 * dt;
    if (ob.cool > 0) ob.cool -= dt;
    ob.vy = approach(ob.vy, ob.fall, 220 * dt);
    ob.y += ob.vy * dt;
    ob.x += (Math.cos(ob.ph) * 9 + ob.vx) * dt;
    ob.vx = approach(ob.vx, 0, 90 * dt);
    ob.g = Lab.ghost(NAMES[ob.c], ob.x) ? 1 : 0;
    if (ob.y >= FLOOR - 6) {
      ob.y = FLOOR - 6;
      if (ob.g) {
        /* a ghost goes on to the city by itself, and pays nobody */
        S.fly.push({ c: ob.c, wide: ob.wide, x0: ob.x, y0: ob.y, lot: chooseLot(run.scroll || 0, ob.wide ? 2 : 1), t: 0, dur: 0.8, n: 0 });
        ob.gone = true; tally.ghosted++;
      } else { ob.down = true; tally.landed++; if (!L.cry && ob.x > 0 && ob.x < VW) L.cry = 'city.land'; }
      return;
    }
    if (ob.g || run.under || run.px === undefined || ob.cool > 0) return;
    var hw = ob.wide ? 13 : 7;
    if (!circleHitsRect(run.px, run.py, (run.hr || 11) + 2, ob.x - hw, ob.y - 6, hw * 2, 12)) return;
    var need = ob.wide ? 2 : 1;
    if (S.slots + need > CAP) {
      /* no room: it bounces off him */
      ob.vy = -95; ob.vx = ob.x >= run.px ? 70 : -70; ob.cool = 0.7;
      L.cry = 'city.full'; tally.bounced++;
      return;
    }
    S.load = S.load.concat([ob.c + (ob.wide ? 10 : 0)]);
    S.slots += need; S.snapT = 0.22;
    ob.gone = true; tally.caught++;
    L.cry = 'city.snap' + Math.min(5, S.slots);
  }

  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, i, ob;
    if (!L) return;
    S = stateOf(L);
    led.step(dt, run, plan);
    var st = led.state(), score = S.planks, px = run.px === undefined ? 116 : run.px;
    S.px = px; S.py = run.py === undefined ? 130 : run.py; S.pvy = run.pvy || 0; S.hr = run.hr || 11;

    /* the harness's hands */
    if (KNOB.load) { S.load = []; for (i = 0; i < KNOB.load; i++) S.load.push(1 + i % 4); S.slots = S.load.length; KNOB.load = 0; }
    if (KNOB.pop) {
      for (i = 0; i < KNOB.pop; i++) arrive({ lot: chooseLot(run.scroll || 0, 1), wide: false, n: i }, null);
      S.pop = POP_START + KNOB.pop; KNOB.pop = 0; landmarks(null);
      if (S.monoK > 0) S.monoK = 1; if (S.millK > 0) S.millK = 1; if (S.padK > 0) S.padK = 1; landmarks(null);
    }

    /* a new sky has left the wall: weather is announced the first time */
    if (st.n !== S.ledN) {
      S.ledN = st.n;
      if (led.isRule(st.col)) { tally.weather++; if (!S.said[st.col]) { S.said[st.col] = true; L.warn = st.col; } }
    }

    /* RUSH HOUR */
    if (score >= RUSH_AT || KNOB.rush) {
      if (S.rushAt < 0) S.rushAt = run.time + 2.5;
      if (KNOB.rush) { S.rushAt = run.time; KNOB.rush = 0; }
      if (S.rush <= 0 && run.time >= S.rushAt) {
        S.rush = RUSH_FOR; S.rushAt = run.time + RUSH_EVERY; S.rushC = 0.3; S.rushR = 1.1;
        L.warn = 'rush'; L.cry = 'city.siren'; tally.rushes++;
        led.set(run, { col: 'magenta', hold: RUSH_FOR, tele: 0.6 });
      }
    }
    if (S.rush > 0) {
      S.rush -= dt; S.rushC -= dt; S.rushR -= dt;
      if (S.rushC <= 0) { S.rushC = 0.55; bornCargo(run, clearX(VW - rand(10, 230), obstacles), score); tally.rushCargo++; }
      if (S.rushR <= 0 && !run.grace) {
        S.rushR = 0.9;
        run.born.push(makeDrop(VW - rand(110, 300), false, rand(4, 30), run, 'plain')); tally.rushRubble++;
      }
      if (S.rush <= 0) led.set(run, { col: DAY[S.day], hold: 5 });
    }

    /* every tower, every cargo, every new piece of rubble */
    var next = null;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type === 'pillar' && ob.dlv !== undefined) {
        /* a tower just born: what will hang in the span after it */
        if (!ob.str) { ob.str = 1; S.seq++; if (S.seq >= CARGO_AT && ob.x > VW && S.rush <= 0) planString(run, ob, S.seq); }
        if (ob.ah) { var b = bandOf(ob); ob.g = b[1] > 0 ? led.track(ob.g, NAMES[ob.ac], ob.x - 4, b[0], W + 8, b[1], run) : 0; }
        if (!ob.scored) {
          if (ob.x + ob.w >= px - 1 && (!next || ob.x < next.x)) next = ob;
          /* through the door: counted, for the checks */
          if (ob.g && !ob.thru && px > ob.x && px < ob.x + W && S.py + S.hr > ob.gapY + ob.gapH) { ob.thru = true; tally.doors++; }
        } else if (!ob.dlv) {
          ob.dlv = 1; tally.planks++; S.planks++;
          if (S.load.length && ob.x + ob.w > px - 40) {
            L.pay = (L.pay || 0) + payOf(S.load); tally.paid += payOf(S.load);
            deliver(run);
          }
          /* a single: one brick out of the strip, as cargo has always come */
          if (ob.str === 2) { ob.str = 1; bornCargo(run, clearX(116 + Math.max(60, run.speed || 0) * rand(0.9, 1.6), obstacles), score); }
        }
      } else if (ob.cargo) stepCargo(ob, dt, run);
      else if (ob.type === 'drop' && !ob.wh && !(ob.broken > 0) && !ob.held) {
        ob.wh = true;
        if (kindOf(ob) === 'rubble') { tally.rubble++; if (!L.cry) L.cry = 'city.whistle'; }
      }
    }
    /* THE NEXT TOWER SAYS WHAT THE LOAD IS WORTH as it is passed (the
       engine's caption for a plank, E4). The pay itself goes through the
       ledger, flat: neither the heat nor Cookie's nerve multiplies it
       (stacked, a full hot load paid 24 a plank). */
    if (next) {
      var n = payOf(S.load);
      var note = n > 0 ? (S.slots >= CAP ? 'FULL LOAD +' : 'DELIVERED +') + n : '';
      if (next.payNote !== note) next.payNote = note;
    }
    /* what the load does to him: bigger, and a touch less flap */
    S.sz = approach(S.sz, 1 + GROW * S.slots, dt * 1.8);
    L.size = S.sz;
    S.ph.flap = 1 - FLAP_COST * S.slots;
    L.phys = S.ph;
  }

  /* everything that is only seen: runs in every state, so a brick in the
     air still lands and the rocket still goes after the run has ended */
  function stepScreen(dt, state, run) {
    led.screen(dt, state, run);
    var L = run && run.ledger, i;
    if (!L) { S = null; return; }
    S = stateOf(L);
    S.t += dt;
    var col = led.state().col;
    S.night = approach(S.night, col === 'violet' ? 1 : col === 'blue' ? 0.85 : col === 'magenta' ? 0.5 : 0, dt * 0.9);
    if (S.monoK > 0 && S.monoK < 1) S.monoK = Math.min(1, S.monoK + dt / 1.4);
    /* the windmill and the pad go up, and the rocket goes, only where he
       can watch: each waits until its lot is in view */
    var off = (run.scroll || 0) * PAR_CITY, mx = scr(LOTS[MILL_LOT].cx, off, CITY_W, 40), rx = scr(LOTS[PAD_LOT].cx, off, CITY_W, 40);
    if (S.millK > 0 && S.millK < 1 && (S.millK > 0.002 || (mx > 140 && mx < 450))) S.millK = Math.min(1, S.millK + dt / 1.4);
    if (S.padK > 0 && S.padK < 1 && (S.padK > 0.002 || (rx > 140 && rx < 450))) S.padK = Math.min(1, S.padK + dt / 1.4);
    if (S.rocket === 3 && S.padK >= 1 && rx > 200 && rx < 440 && state === 'play') {
      S.rocket = 2; S.rocketT = 0; tally.launch++;
      L.cry = 'city.launch'; L.shake = 6; S.cheer = 4;
      led.set(run, { col: 'white', hold: 1.2, now: true });
      if (!S.said.launch) { S.said.launch = true; L.warn = 'launch'; }
    }
    if (S.monoK >= 1) {
      S.trainX = wrap(S.trainX + 34 * dt, CITY_W);
      var sx = scr(S.trainX, (run.scroll || 0) * PAR_CITY, CITY_W, 52), on = sx > -40 && sx < VW;
      if (on && !S.trainOn && state === 'play' && S.t - S.monoAt > 8 && !L.cry) { L.cry = 'city.mono'; S.monoAt = S.t; }
      S.trainOn = on;
    }
    if (S.rocket === 2) { S.rocketT += dt; if (S.rocketT > 4.2) S.rocket = 0; }
    if (S.gasp > 0) S.gasp -= dt;
    if (S.cheer > 0) S.cheer -= dt;
    if (S.snapT > 0) S.snapT -= dt;
    for (i = S.fly.length - 1; i >= 0; i--) {
      var f = S.fly[i];
      f.t += dt;
      if (f.t >= f.dur) { arrive(f, L); S.fly.splice(i, 1); }
    }
    for (i = S.pops.length - 1; i >= 0; i--) { S.pops[i].t += dt; if (S.pops[i].t >= 0.4) S.pops.splice(i, 1); }
    for (i = 0; i < S.spill.length; i++) {
      var s = S.spill[i];
      if (s.rest) continue;
      s.vy += 760 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (s.y >= FLOOR - 3) { s.y = FLOOR - 3; if (s.vy > 90) { s.vy = -s.vy * 0.38; s.vx *= 0.6; } else s.rest = true; }
    }
    /* DIE CARRYING, and the bricks go everywhere and the city sees it */
    if (state === 'dying' && !S.dead) {
      S.dead = true; S.gasp = 3;
      for (i = 0; i < S.load.length; i++) {
        var it = S.load[i];
        S.spill.push({ c: it > 10 ? it - 10 : it, wide: it > 10, x: S.px, y: S.py - 8,
                       vx: (hash(i * 31 + 7) % 170) - 85, vy: -130 - hash(i * 17 + 3) % 150, rest: false });
      }
      if (S.load.length && !L.cry) L.cry = 'city.spill';
      S.load = []; S.slots = 0; S.sz = 1; L.size = 1; S.ph.flap = 1;
    }
  }

  /* the bricks in the air, and the front of a changing sky */
  function drawOverlay(ctx, obstacles, run) {
    /* every tower throws a hard shadow on the meadow: it is HERE */
    for (var j = 0; j < obstacles.length; j++) {
      var o = obstacles[j];
      if (o.type !== 'pillar') continue;
      var ox = Math.round(o.x);
      if (ox > VW || ox < -60) continue;
      Tint.rect(ctx, ox, FLOOR, W + 10, 3, P.void, 6); Tint.rect(ctx, ox + 6, FLOOR + 3, W + 10, 2, P.void, 4);
    }
    if (S) {
      var off = ((run && run.scroll) || 0) * PAR_CITY, i;
      for (i = 0; i < S.fly.length; i++) {
        var f = S.fly[i];
        if (f.t < 0) continue;
        var k = clamp(f.t / f.dur, 0, 1), e = k * k * (3 - 2 * k), tx, ty;
        if (f.lot >= 0) { tx = scr(LOTS[f.lot].cx, off, CITY_W, 40); ty = CEIL + GY - FLOOR_H * Math.min(LOTS[f.lot].n + 1, S.lot[f.lot] + 1) + 2; }
        else { tx = f.x0 + 120; ty = CEIL + 60; }
        var x = Math.round(lerp(f.x0, tx, e)), y = Math.round(lerp(f.y0, ty, e) - Math.sin(k * Math.PI) * 44);
        var t = f.wide ? T.carryWide[f.c] : T.carry[f.c];
        ctx.drawImage(t.canvas, x - (t.w >> 1), y - (t.h >> 1));
        dot(ctx, x - 7 - (f.n & 1), y + 2, '#ffffff'); dot(ctx, x - 11, y + 5 - (f.n & 1) * 3, '#fff3b0');
      }
      for (i = 0; i < S.spill.length; i++) {
        var s = S.spill[i], st = s.wide ? T.carryWide[s.c] : T.carry[s.c];
        ctx.drawImage(st.canvas, Math.round(s.x) - (st.w >> 1), Math.round(s.y) - st.h + 2);
      }
    }
    led.front(ctx, CEIL, LANE_H);
  }

  /* WHERE HE IS, THIS FRAME. A draw's `run` is last frame's, and a load
     drawn a frame behind the doodad it is stuck to visibly slides on him;
     the engine's inspect() has the live position. (Asked for in
     REQUESTS.md as a proper field; this falls back to the stale one.) */
  var PS = null;
  function who() {
    if (PS === null) PS = (typeof PlayScene !== 'undefined' && PlayScene.inspect) ? PlayScene : false;
    return PS ? PS.inspect().player : null;
  }
  /* OVER THE DOODAD: the load on his back, studs up - bricks two to a
     row, a wide load a row to itself - and the city's sign */
  function drawFront(ctx, run, state) {
    if (!S) return;
    /* the city's sign, top right under the strip, on its own dark plate */
    var txt = 'POPULATION ' + S.pop, tw = Font.measure(txt, 1);
    Tint.rect(ctx, VW - tw - 10, CEIL + 4, tw + 7, 11, P.void, 11);
    Font.draw(ctx, txt, VW - 6, CEIL + 6, { scale: 1, colour: S.cheer > 0 ? '#fff3b0' : '#ffffff', align: 'right' });
    var n = S.load.length;
    if (!n || state === 'dying' || state === 'dead' || (run && run.under)) return;
    var p = who(), px = p ? p.x : S.px, py = p ? p.y : S.py;
    var br = 13 * (S.hr / 11), lean = clamp(-(p ? p.vy : S.pvy) / 220, -1.5, 1.5);
    var y = Math.round(py - br + 9), x0 = Math.round(px) - 3, row = 0, inRow = 0, i, x;
    for (i = 0; i < n; i++) {
      var it = S.load[i];
      if (it > 10) {
        if (inRow) { inRow = 0; row++; }
        y -= 4; x = x0 - 10 + Math.round(lean * row);
        ctx.drawImage(T.carryWide[it - 10].canvas, x, y - 3);
        row++;
      } else {
        if (!inRow) y -= 5;
        var alone = !inRow && (i === n - 1 || S.load[i + 1] > 10);
        x = x0 + (alone ? -5 : -10 + inRow * 9) + Math.round(lean * row);
        ctx.drawImage(T.carry[it].canvas, x, y - 3);
        inRow = alone ? 0 : (inRow + 1) % 2;
        if (!inRow) row++;
      }
      if (i === n - 1 && S.snapT > 0) { rect(ctx, x + 2, y - 6, 7, 1, '#ffffff'); rect(ctx, x + 5, y - 9, 1, 7, '#ffffff'); }
    }
  }

  /* ===================================================== THE BOXES
     Every lethal pixel has a box and nothing harmless has one: a pylon
     and its signal; a roof slab; the white wall; the accent band only
     while it is solid; the plinth; rubble. Cargo has none, ever. */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var top = ob.gapY, bot = ob.gapY + ob.gapH;
      if (top - CAPH - CEIL > 0) out.push([ob.x, CEIL, W, top - CAPH - CEIL]);
      out.push([ob.x - 4, top - CAPH, W + 8, CAPH]);
      var ah = ob.ah ? bandOf(ob)[1] : 0, wy = bot + Math.max(ah, SLAB);
      if (!ah || !ob.g) {
        out.push([ob.x - 4, bot, W + 8, SLAB]);
        if (ah > SLAB) out.push([ob.x, bot + SLAB, W, ah - SLAB]);
      }
      if (FLOOR - wy > 0) out.push([ob.x, wy, W, FLOOR - wy]);
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      var k = kindOf(ob), x = Math.round(ob.x), y = Math.round(ob.y);
      if (k === 'gold') out.push([x - 7, y - 5, 14, 10]);
      else if (k === 'flame') out.push([x - 5, y - 8, 10, 16]);
      else if (k === 'lime') out.push([x - 4, y - 5, 8, 10]);
      else if (k === 'prop') out.push([x - 7, y - 4, 14, 8]);
      else { var bx = T.rubBox[frameOf(ob)]; out.push([x + bx[0], y + bx[1], bx[2], bx[3]]); }
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 6, (ob.y || FLOOR - 12) + ob.dy - 9, 12, 19]);
    }
    return out;
  }

  /* -------------------------------------------------------- the sounds */
  function click(delay, f, vol) {
    Audio3.tone({ from: f, to: f * 0.8, dur: 0.022, type: 'square', vol: vol || 0.08, delay: delay || 0 });
    Audio3.noise({ freq: 4200, dur: 0.018, vol: (vol || 0.08) * 0.8, delay: delay || 0 });
  }
  /* a stud going home: the click, and a note that climbs with the load */
  [523.25, 587.33, 659.25, 783.99, 880.0].forEach(function (f, i) {
    Audio3.define('city.snap' + (i + 1), function () {
      click(0, 2100, 0.09); click(0.03, 2700, 0.06);
      Audio3.tone({ from: f, dur: 0.16, type: 'triangle', vol: 0.15, delay: 0.02 });
      Audio3.tone({ from: f * 2, dur: 0.08, type: 'sine', vol: 0.06, delay: 0.02 });
    });
  });
  /* a floor laid on the skyline: far-off clicks and a pluck, three pitches */
  [392.0, 493.88, 587.33].forEach(function (f, i) {
    Audio3.define('city.build' + (i + 1), function () {
      click(0, 1700, 0.05); click(0.04, 2000, 0.05); click(0.08, 2400, 0.05);
      Audio3.tone({ from: f, dur: 0.2, type: 'triangle', vol: 0.11, delay: 0.05 });
    });
  });
  /* the load leaving him: a soft upward whoosh */
  Audio3.define('city.send', function () {
    Audio3.noise({ freq: 1800, dur: 0.22, vol: 0.09, q: 1.6, attack: 0.04 });
    Audio3.tone({ from: 440, to: 880, dur: 0.18, type: 'sine', vol: 0.07 });
  });
  /* a building topped out: four notes up */
  Audio3.define('city.top', function () {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { Audio3.tone({ from: f, dur: 0.2, type: 'triangle', vol: 0.13, delay: i * 0.07 }); });
    click(0.28, 2600, 0.06);
  });
  /* FULL LOAD: a very small crowd */
  Audio3.define('city.cheer', function () {
    Audio3.noise({ freq: 2400, dur: 0.7, vol: 0.12, q: 0.7, attack: 0.12 });
    Audio3.noise({ freq: 3400, dur: 0.5, vol: 0.07, q: 1.2, attack: 0.2, delay: 0.1 });
    [1318, 1568, 1760, 1480, 2093].forEach(function (f, i) { Audio3.tone({ from: f, to: f * 1.12, dur: 0.12, type: 'sine', vol: 0.05, delay: 0.05 + i * 0.09 }); });
    [523.25, 659.25, 783.99].forEach(function (f, i) { Audio3.tone({ from: f, dur: 0.3, type: 'triangle', vol: 0.1, delay: i * 0.05 }); });
  });
  /* no room on his back */
  Audio3.define('city.full', function () {
    Audio3.tone({ from: 300, to: 220, dur: 0.07, type: 'square', vol: 0.09 });
    Audio3.tone({ from: 240, to: 170, dur: 0.09, type: 'square', vol: 0.09, delay: 0.08 });
  });
  /* rubble let go: a falling whistle */
  Audio3.define('city.whistle', function () {
    Audio3.tone({ from: 2300, to: 520, dur: 1.0, type: 'sine', vol: 0.085, attack: 0.05 });
    Audio3.tone({ from: 2330, to: 540, dur: 1.0, type: 'sine', vol: 0.04, attack: 0.05 });
  });
  /* RUSH HOUR: a two-tone siren, four times */
  Audio3.define('city.siren', function () {
    for (var i = 0; i < 4; i++) {
      Audio3.tone({ from: 660, dur: 0.16, type: 'square', vol: 0.07, delay: i * 0.34 });
      Audio3.tone({ from: 880, dur: 0.16, type: 'square', vol: 0.07, delay: i * 0.34 + 0.17 });
    }
  });
  /* the monorail gliding in: a hum and its two-note door chime */
  Audio3.define('city.mono', function () {
    Audio3.noise({ freq: 700, dur: 0.9, vol: 0.05, q: 2.5, attack: 0.3 });
    Audio3.tone({ from: 783.99, dur: 0.22, type: 'sine', vol: 0.07, delay: 0.2 });
    Audio3.tone({ from: 587.33, dur: 0.3, type: 'sine', vol: 0.07, delay: 0.42 });
  });
  /* the load spilled: bricks on a floor, and a small "oh" */
  Audio3.define('city.spill', function () {
    for (var i = 0; i < 7; i++) click(i * 0.05 + (i % 3) * 0.012, 2400 - i * 180, 0.08);
    Audio3.tone({ from: 520, to: 330, dur: 0.35, type: 'triangle', vol: 0.08, delay: 0.3, attack: 0.05 });
  });
  Audio3.define('city.launch', function () {
    Audio3.noise({ freq: 240, dur: 2.4, vol: 0.2, q: 0.6, attack: 0.25 });
    Audio3.noise({ freq: 1400, dur: 1.6, vol: 0.07, q: 0.8, attack: 0.4, delay: 0.2 });
    Audio3.tone({ from: 70, to: 260, dur: 2.2, type: 'sawtooth', vol: 0.07, attack: 0.3 });
  });
  /* a brick nobody caught, into the shag */
  Audio3.define('city.land', function () {
    Audio3.noise({ freq: 500, dur: 0.06, vol: 0.07, q: 1 });
    Audio3.tone({ from: 190, to: 120, dur: 0.05, type: 'sine', vol: 0.06 });
  });

  /* ============================================================ THE COVER
     A violet evening: the skyline lit, the monorail's line across it,
     white towers with one coloured band, a parachute coming down, and
     three bricks on the doodad's back. */
  function coverBand(i) { return HEX[1 + (hash(i * 5 + 2) & 3)]; }
  var COVER = {
    ink: P.outline,
    back: function (ctx, S) {
      var x = S.x, w = S.w, y, i, k = S.k, h = S.floor - S.y;
      for (y = S.y; y < S.floor; y++) rect(ctx, x, y, w, 1, mix('#5a2ac8', '#ffa8d0', clamp((y - S.y) / h, 0, 1) * 0.9));
      for (i = 0; i < 14; i++) dot(ctx, x + hash(i * 7 + 1) % w, S.top + hash(i * 13 + 5) % Math.max(1, S.lane >> 1), '#ffffff');
      /* the skyline at 0.45, a building every `pitch` px */
      var pitch = Math.max(8, Math.round(64 * k)), fl = Math.max(2, Math.round(6 * k * 1.3)), off = S.s * 0.45;
      var n0 = Math.floor(off / pitch) - 1, n1 = n0 + Math.ceil(w / pitch) + 2, n;
      for (n = n0; n <= n1; n++) {
        var bx = Math.round(x + n * pitch - off), bw = pitch - Math.max(2, Math.round(pitch * 0.3));
        var floors = 3 + hash(n * 11 + 3) % 9, bh = floors * fl, hex = TOY[((n % 9) + 9) % 9], s = shades(hex), f;
        rect(ctx, bx, S.floor - bh, bw, bh, s.base); rect(ctx, bx, S.floor - bh, bw, 1, s.lit); rect(ctx, bx + bw - 1, S.floor - bh, 1, bh, s.shade);
        for (f = 1; f < floors; f += 2) for (i = 1; i + 2 < bw; i += 3) if (hash(n * 3 + f * 7 + i) % 4) rect(ctx, bx + i, S.floor - (f + 1) * fl + 1, 2, Math.max(1, fl - 2), P.window);
        if (hash(n * 17) & 1) rect(ctx, bx + (bw >> 1), S.floor - bh - Math.round(8 * k) - 1, 1, Math.round(8 * k) + 1, '#f4f4f4');
      }
      var my = S.floor - Math.round(56 * k * 1.1);
      rect(ctx, x, my, w, Math.max(1, Math.round(3 * k)), '#f4f4f4'); rect(ctx, x, my + Math.max(1, Math.round(3 * k)), w, 1, '#8d9299');
      var tx = x + Math.round(wrap(S.t * 14 - off, w + 30)) - 20;
      rect(ctx, tx, my - Math.max(2, Math.round(6 * k)), Math.max(6, Math.round(30 * k)), Math.max(2, Math.round(6 * k)), R.red);
      rect(ctx, tx, my - Math.max(2, Math.round(6 * k)), Math.max(6, Math.round(30 * k)), 1, '#ffffff');
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var ch = Math.max(2, Math.round(6 * S.k)), ov = Math.max(1, Math.round(4 * S.k)), ry, st = Math.max(2, Math.round(8 * S.k));
      if (end === 'bottom') {
        rect(ctx, x, y, w, h, P.outline); rect(ctx, x + 1, y, w - 2, h, P.tower);
        for (ry = y + h - st; ry > y + ch; ry -= st * 2) rect(ctx, x + 2, ry - st + 1, w - 4, Math.max(1, st - 1), P.glass);
        var pl = Math.max(1, Math.round(16 * S.k)), band = (p.i % 10) < 7 ? Math.min(Math.round((24 + (hash(p.i * 3) % 4) * 8) * S.k), h - pl) : 0;
        rect(ctx, x + 1, y + h - pl, w - 2, pl, '#6a6e76');
        rect(ctx, x - ov, y, w + 2 * ov, ch, P.outline);
        if (band > ch) {
          var bc = coverBand(p.i);
          rect(ctx, x + 1, y, w - 2, band, bc); rect(ctx, x + 1, y + band - 1, w - 2, 1, P.outline);
          rect(ctx, x - ov + 1, y, w + 2 * ov - 2, Math.max(1, ch - 1), mix(bc, '#ffffff', 0.35));
        } else rect(ctx, x - ov + 1, y, w + 2 * ov - 2, Math.max(1, ch - 1), '#27a850');
        return;
      }
      rect(ctx, x, y, w, h, P.outline); rect(ctx, x + 1, y, w - 2, h, P.beam);
      for (ry = y + 1; ry < y + h - ch; ry += st) { rect(ctx, x + 1, ry, w - 2, 1, P.beamLit); if (w > 6) { rect(ctx, x + 2, ry + 2, 2, Math.max(1, st - 4), P.beamDark); rect(ctx, x + w - 4, ry + 2, 2, Math.max(1, st - 4), P.beamDark); } }
      rect(ctx, x - ov, y + h - ch, w + 2 * ov, ch, P.outline);
      rect(ctx, x + (w >> 1) - 1, y + h - ch + 1, 3, Math.max(1, ch - 2), (Math.floor(S.t * 2.5) + p.i) & 1 ? '#ff5a4a' : '#6a1a1a');
    },
    ceiling: function (ctx, S) {
      rect(ctx, S.x, S.y, S.w, S.top - S.y, '#cfc8e8');
      var d = Math.max(1, Math.round(4 * S.k));
      rect(ctx, S.x, S.top - d, S.w, d, LED.violet);
      for (var i = S.x + 1; i < S.x + S.w; i += 3) dot(ctx, i, S.top - d, '#ffffff');
    },
    floor: function (ctx, S) {
      var h = S.y + S.h - S.floor, i;
      rect(ctx, S.x, S.floor, S.w, h, mix(P.shag, LED.violet, 0.2));
      for (i = 0; i < S.w; i += 2) dot(ctx, S.x + i, S.floor + (hash(i * 3) % Math.max(1, h)), P.shagShade);
      rect(ctx, S.x, S.floor, S.w, 1, P.shagLit);
      if (h > 6) { rect(ctx, S.x, S.floor + (h >> 1) - 1, S.w, Math.max(2, h >> 2), P.road); for (i = -wrap(Math.round(S.s), 12); i < S.w; i += 12) rect(ctx, S.x + i, S.floor + (h >> 1), 5, 1, '#f4f4f4'); }
    },
    /* cargo coming down under its canopy */
    drop: function (ctx, d, S) {
      var u = Math.max(1, Math.round(S.k * 2.2)), c = HEX[1 + (d.i & 3)], x = Math.round(d.x), y = Math.round(d.y);
      rect(ctx, x - 5 * u, y - 7 * u, 10 * u, 3 * u, P.outline);
      rect(ctx, x - 4 * u, y - 8 * u, 8 * u, 3 * u, '#ffffff'); rect(ctx, x - 5 * u + 1, y - 6 * u, 10 * u - 2, u, '#ffffff');
      rect(ctx, x - 2 * u, y - 8 * u, 2 * u, 3 * u, c); rect(ctx, x + 2 * u, y - 7 * u, 2 * u, 2 * u, c);
      rect(ctx, x - 4 * u, y - 4 * u, 1, 3 * u, '#3a3d46'); rect(ctx, x + 4 * u - 1, y - 4 * u, 1, 3 * u, '#3a3d46');
      rect(ctx, x - 3 * u - 1, y - u - 1, 6 * u + 2, 4 * u + 2, P.outline);
      rect(ctx, x - 3 * u, y - u, 6 * u, 4 * u, c); rect(ctx, x - 3 * u, y - u, 6 * u, 1, mix(c, '#ffffff', 0.5));
      rect(ctx, x - 2 * u, y - 2 * u, u, u, c); rect(ctx, x + u, y - 2 * u, u, u, c);
    },
    /* three bricks on his back */
    front: function (ctx, S) {
      var d = S.doodad, u = Math.max(1, Math.round(S.k * 2.4)), bw = 5 * u, bh = 3 * u, i;
      var y = d.y - (d.size >> 1) + u;
      for (i = 0; i < 3; i++) {
        var bx = i === 2 ? d.x - (bw >> 1) - u : d.x - bw - u + i * bw, by = y - (i === 2 ? bh * 2 : bh), c = HEX[[1, 4, 2][i]];
        rect(ctx, bx - 1, by - 1, bw + 2, bh + 2, P.outline);
        rect(ctx, bx, by, bw, bh, c); rect(ctx, bx, by, bw, 1, mix(c, '#ffffff', 0.5));
        rect(ctx, bx + u, by - u, u, u, c); rect(ctx, bx + bw - 2 * u, by - u, u, u, c);
      }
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
    drawOverlay: drawOverlay, drawFront: drawFront,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop,
    makeLitter: makeLitter, makeBoon: makeBoon,
    stepDrop: stepDrop, stepWorld: stepWorld, stepScreen: stepScreen,
    rectsFor: rectsFor,
    /* for the headless checks */
    tally: function () { return tally; }, KNOB: KNOB, ODDS: ODDS,
    force: function (what, n) { KNOB[what] = n === undefined ? 1 : n; }
  };
})();
