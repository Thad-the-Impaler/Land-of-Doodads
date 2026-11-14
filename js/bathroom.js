/* ------------------------------------------------------------------
   Land of Doodads - HALL + BATH / THE BATHROOM   (5-5)

   The finale of the Hall. Somebody left a tap on - all of the taps, in
   fact - and the guest bathroom FILLS UP while you are in it. Drawn
   from IMG_0627..0644: the beige linear porcelain laid floor to ceiling
   in a running bond, the dark floating vanity under its white slab, the
   square chrome tap, the black T-stand with the waffle towel, the soap
   pump, the outlet with its charger, the tray with the white sphere and
   the ZZ plant, the white toilet with its lid up and the grey bin and
   the two brush canisters beside it, the chrome robe hook, the brushed
   steel shower panel with its flat rain head, its wand and its round
   body jets, the steel-trimmed niche with its four little things, the
   frameless glass with the square chrome bar, the white five-panel
   door with the black lever - and over the vanity THE MIRROR, with the
   blue LED band set into its glass.

   THE ROOM UNROLLED, FLAT AND SIDE-ON (the Dishwasher's way with a small
   box). The camera goes round the walls: the door wall, the vanity
   wall, the far wall with the toilet seen from the front, the wall with
   the hook, the shower, and the door again - one loop of 624 px, on ONE
   plane at 0.75 of the lane's pace (a lap is 832 px of travel), at
   0.9 px to the centimetre, so the lane's 218 rows are the room's true
   242 cm from the floor tile to the ceiling. Tile and fixtures share
   the plane: a mirror that slid over its own wall would be a mirror
   floating a metre off it. The depth is the MIRROR's - what it reflects
   goes by at its own pace, as a reflection does - and the WATER's: a
   body behind the pillars, a veil and the surface line in front.

   THE ROOM FILLS, AND THERE ARE TWO WORLDS. The water stands W pixels
   deep. Above the waterline you fly as always. Below it you SWIM: a
   third of the weight, a soft stroke, a slow sink (the engine's
   ledger.phys, blended over your own height so the line is a place and
   not a switch). Under a running RAIN HEAD you are HEAVY: the flap that
   lifts 48 px lifts 26. NOTHING HERE PUSHES YOU - the Dishwasher's jets
   are the Dishwasher's; in here only the MEDIUM changes with where you
   are - and the boundary is where the trouble is: THE SURFACE CARRIES
   THINGS. Rolls, the soap pump, the bin, a brush canister, the white
   sphere, a rolled towel ride it, hard, and you go over or under them.

   THE MIRROR IS THE READOUT. The room steams up, the mirror fogs, and
   A FINGER WRITES THE NEXT PART IN THE FOG a second and a half before it
   starts: DRIP, RUN, OVERFLOW, DEEP END, FLUSH. The program WAITS FOR THE
   MIRROR TO BE ON THE SCREEN to write it, so the word is always seen
   being written; and the FLUSH waits for the toilet. Its LED band goes
   blue, cyan, white, and strobes for the flush. See THE PROGRAM.

   THE FLUSH is the climax: a roar, the room shaking, a whirlpool over
   the toilet that drags at you, and THE SURFACE COMES DOWN THROUGH THE
   WHOLE LANE at 54 px a second with everything that was floating on it
   - so everybody has to cross the dangerous place once, in a hurry -
   and then the floor is dry, the mirror is wiped, and it all starts
   again HOT, with waves; and then SCALDING.

   Sounds are this file's own (Audio3.define, 'bath.*'), played through
   the ledger's cry like every bay's.
------------------------------------------------------------------ */
'use strict';

var Bathroom = (function () {

  var H = HallBath.P;
  var CEIL = HallBath.CEIL, FLOOR = HallBath.FLOOR;
  var LANE = FLOOR - CEIL;                    /* 218 */
  var wrap = HallBath.wrap, hash = HallBath.hash, glow = HallBath.glow;
  var ease = HallBath.ease, rgba = HallBath.rgba;

  /* ---------------------------------------------------------- pigments */
  var P = {
    outline: '#2a2019', void: '#0c1418',
    /* the porcelain tile: the room's three, a shadowed one for the pier
       and the reflection, the grout */
    tile: H.tile, tileBand: H.tileBand, tileVein: H.tileVein,
    tileLit: '#c4b199', tileShade: '#93806a', tileDeep: '#7a6955', grout: '#8c7862',
    floorTile: '#c2ae93', floorLit: '#dccbb0', floorShade: '#a08b72', floorDeep: '#7d6b57',
    /* the ceiling */
    ceil: '#e6e2d8', ceilLit: '#f3f0e8', ceilShade: '#c4bfb2', ceilLine: '#8d8474',
    can: '#fff3cf', canRing: '#b9b3a4',
    /* the vanity and its slab */
    wood: H.vanity, woodLit: '#40352d', woodDark: '#1a1411', woodGap: '#0e0a08',
    slab: H.porcelain, slabShade: '#d2cec4', slabDeep: '#a9a498',
    /* porcelain, chrome, brushed steel, black iron */
    white: H.porcelain, whiteShade: '#d6d2c8', whiteDeep: '#aaa598',
    chrome: H.chrome, chromeLit: '#f4f7f9', chromeDark: H.chromeDark, chromeDeep: '#4a5259',
    steel: '#a7abae', steelLit: '#d3d6d8', steelShade: '#7d8386', steelDeep: '#565b5f', steelDot: '#3b3f43',
    iron: H.iron, ironSheen: H.ironSheen,
    /* towels, paper, the soap, the bin, the brushes */
    towel: '#f4f1ea', towelLit: '#ffffff', towelWaffle: '#dcd6ca', towelShade: '#b8b1a3', towelBand: '#cfc6b4',
    paper: '#f7f5f0', paperShade: '#d5d0c5', paperCore: '#b39a78',
    label: '#b9a6cf', labelDark: '#8a76a6', pump: '#23201f',
    bin: '#5f5e5c', binLit: '#807f7c', binDark: '#3a3938',
    amber: '#c98a3a', amberLit: '#e6b566', jar: '#d9e3e0',
    soap: '#f1e9d8', soapShade: '#cbbfa8', sliver: '#8fd65a', sliverLit: '#c8f08a', sliverDark: '#4f9a36',
    /* the plant */
    leaf: '#2f6b3a', leafMid: '#4c9549', leafLit: '#8fcf6a', stem: '#3f7a3c', soil: '#4a3a2c', pot: '#f1efe9', potSpeck: '#8d8474',
    /* the door */
    door: H.trim, doorShade: H.trimShade, doorLine: H.trimLine, doorLit: '#fbfaf5',
    /* the mirror */
    led: H.led, ledGlow: H.ledGlow, ledCore: '#e6fbff',
    ledCyan: '#52f2de', ledCyanGlow: '#b4fff2',
    ledWhite: '#f4fbff', ledWhiteGlow: '#ffffff',
    glassEdge: '#bfeaf6', refl: '#857a69', reflLit: '#978b78', reflDark: '#6c6254', reflCeil: '#b9b6ac',
    fog: '#dfeaec', fogWrite: '#4d5a5e', fogDrip: '#63747a',
    /* the water */
    water: H.water, waterLine: H.waterLine, waterDeep: '#1d5f86', waterDark: '#0f3550',
    waterLit: '#8fdcf0', foam: '#eefbff', rain: '#cfeaf6', rainLit: '#ffffff', rainShade: '#7fb7cf',
    dropBody: '#bfe9f8', dropLit: '#ffffff', dropEdge: '#2a6a8c',
    steam: '#ffffff', ledHot: '#ffb48c', ledHotGlow: '#ff9a6e',
    /* the gifts: the heat's orange, the spin's purple, gold, the life's jade */
    hot: '#f0722c', hotLit: '#ffb347', hotHi: '#ffe08a', hotDark: '#b84d12',
    spin: '#9a6ad6', spinLit: '#c9a8f2', spinDark: '#5d3a94',
    gold: '#f2c230', goldLit: '#fff0a0', goldDark: '#a8791a',
    lifeJade: '#5fae9a', lifePale: '#93d8bd'
  };

  var FX = {
    motes: '#f3ecd9', motesHi: '#ffffff',             /* the room's steam in the air      */
    puff: '#eaf6fa', puffHi: '#ffffff',               /* a drop letting go of the ceiling */
    ground: P.floorTile, groundHi: P.floorLit,        /* chips of the floor tile          */
    splat: '#bfe9f8', splatHi: '#ffffff',             /* water bursting                   */
    hot: P.hot, hotMid: P.hotLit, hotHi: P.hotHi,
    heat: P.hot, heatEdge: P.hotDark,
    glowCore: '255,224,138', glowEdge: '240,114,44'
  };

  var WARN = {
    drop:  ['▼ DRIP. DRIP. DRIP. ▼', 'SOMEBODY LEFT A TAP ON'],
    run:   ['▼ THE SHOWERS RUN ▼',   'RAIN MAKES YOU HEAVY'],
    over:  ['▲ OVERFLOW ▲',          'THE SURFACE BITES'],
    deep:  ['DEEP END',                        'BREATHE OUT'],
    flush: ['▼ FLUSH ▼',             'HOLD ON'],
    hot:   ['▲ HOT WATER ▲',         'NOW WITH WAVES'],
    scald: ['▲ SCALDING ▲',          'WHO PAYS FOR THIS?']
  };

  var PREVIEW = {
    back: P.tile, backAlt: P.tileBand, seam: P.grout,
    beam: P.towel, beamDark: P.towelShade, beamLight: P.towelLit,
    ground: P.floorTile, groundDark: P.floorDeep, groundHi: P.floorLit,
    spike: P.water, spikeHi: P.waterLine, air: '#f3ecd9', gloom: P.waterDark
  };

  var END_MIN = HallBath.END_MIN;
  var BOON_NAME = 'ZZ PLANT';
  var GOLD_NAME = 'BUBBLE';
  var SPLAT_TIME = 1.1;
  var T = {};                               /* baked tiles and sprites */

  /* ------------------------------------------------------- little tools */
  function rect(c, x, y, w, h, col) { if (w > 0 && h > 0) { c.fillStyle = col; c.fillRect(x, y, w, h); } }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function hexRGB(hex) {
    if (hex.charAt(0) !== '#') { var m = hex.match(/\d+/g); return [+m[0], +m[1], +m[2]]; }   /* mix()'s own 'rgb(r,g,b)' */
    var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function mix(a, b, k) {
    var A = hexRGB(a), B = hexRGB(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * k) + ',' + Math.round(A[1] + (B[1] - A[1]) * k) + ',' +
           Math.round(A[2] + (B[2] - A[2]) * k) + ')';
  }
  /* a box with the house's 1 px outline */
  function box(c, x, y, w, h, col, edge) { rect(c, x, y, w, h, edge || P.outline); rect(c, x + 1, y + 1, w - 2, h - 2, col); }
  /* an ellipse of whole pixels, filled */
  function oval(c, cx, cy, rx, ry, col) {
    c.fillStyle = col;
    for (var y = -ry; y <= ry; y++) {
      var hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01))));
      c.fillRect(Math.round(cx - hw), Math.round(cy + y), hw * 2 + 1, 1);
    }
  }
  /* an alpha sheet of one colour: fn(x, y) answers 0..1 */
  function alphaSheet(w, h, hex, fn) {
    var t = makeCanvas(w, h), img = t.ctx.createImageData(w, h), d = img.data, C = hexRGB(hex);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var i = (y * w + x) * 4, a = fn(x, y);
      d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; d[i + 3] = Math.round(255 * clamp(a, 0, 1));
    }
    t.ctx.putImageData(img, 0, 0);
    return t;
  }
  /* smooth value noise off the house hash, for fog and steam */
  function vnoise(x, y, s, seed) {
    var xi = Math.floor(x / s), yi = Math.floor(y / s), fx = x / s - xi, fy = y / s - yi;
    function h(i, j) { return (hash(i * 7919 + j * 104729 + seed) & 1023) / 1023; }
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    return lerp(lerp(h(xi, yi), h(xi + 1, yi), fx), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), fx), fy);
  }

  /* =========================================================== THE ROOM

     The loop, in wall pixels (0.9 to the centimetre; row 0 is the lane's
     top row, row 218 the floor):                                        */
  var FIXW = 624, PAR = 0.75, LAP = FIXW / PAR;           /* 832 px of travel a lap */
  var TW = 52, TH = 26;                                    /* a tile: 58 x 29 cm     */
  var DOOR_X = 20, DOOR_W = 72;
  var VAN_X = 122, VAN_W = 116, SLAB_Y = 141;              /* the counter's top row  */
  var MIR_X = 130, MIR_Y = 43, MIR_W = 100, MIR_H = 76;    /* the mirror, on the wall */
  var TOI_X = 302;                                         /* the toilet's centre    */
  var BOWL_Y = 184;                                        /* the seat's row         */
  var SHW_X0 = 404, SHW_X1 = 570, PANEL_X = 440, NICHE_X = 492, NICHE_Y = 83;
  var BASIN_X = VAN_X + 64;                                /* under the tap's spout  */

  /* ONE TILE'S FACE: the linear porcelain - a tone of its own and long
     horizontal veins, light and dark, low in contrast so everything in
     front of it stands out (the Island's lesson about quartz) */
  function paintTile(c, x, y, w, h, r, base, lit, band, vein) {
    var tone = r();
    rect(c, x, y, w, h, tone < 0.33 ? mix(base, lit, 0.22) : (tone < 0.66 ? base : mix(base, band, 0.22)));
    var n = 3 + Math.floor(r() * 3), i;
    for (i = 0; i < n; i++) {
      var vy = y + 1 + Math.floor(r() * (h - 2)), vx = x + Math.floor(r() * w * 0.6), vw = 8 + Math.floor(r() * (w - 8));
      vw = Math.min(vw, x + w - vx);
      rect(c, vx, vy, vw, 1, r() < 0.55 ? mix(base, vein, 0.38) : mix(base, band, 0.45));
    }
  }
  /* A WALL OF IT, running bond from the floor up, grout between */
  function paintTiles(c, x0, y0, w, h, seed, pal) {
    var r = mulberry32(seed), row = 0, y, x;
    pal = pal || [P.tile, P.tileLit, P.tileBand, P.tileVein, P.grout];
    rect(c, x0, y0, w, h, pal[4]);
    for (y = y0 + h - TH; y > y0 - TH; y -= TH, row++) {
      var off = (row & 1) ? -TW / 2 : 0;
      for (x = x0 + off; x < x0 + w; x += TW) {
        var tx = Math.max(x0, x), tx1 = Math.min(x0 + w, x + TW - 1), ty = Math.max(y0, y), ty1 = Math.min(y0 + h, y + TH - 1);
        if (tx1 > tx && ty1 > ty) paintTile(c, tx, ty, tx1 - tx, ty1 - ty, r, pal[0], pal[1], pal[2], pal[3]);
      }
    }
  }

  /* an inside corner of the room, where one wall meets the next */
  function paintCorner(c, x) {
    var a0 = c.globalAlpha, i;
    for (i = 0; i < 7; i++) {
      c.globalAlpha = 0.20 * (1 - i / 7);
      rect(c, x - i, 0, 1, LANE, P.tileDeep);
      rect(c, x + 1 + i, 0, 1, LANE, P.tileDeep);
    }
    c.globalAlpha = 0.5; rect(c, x, 0, 1, LANE, P.tileDeep);
    c.globalAlpha = a0;
  }

  /* THE DOOR: white, five panels, the black lever, three black hinges */
  function paintDoor(c) {
    var x = DOOR_X, y = 35, w = DOOR_W, h = LANE - y - 1, i;
    /* the casing */
    rect(c, x - 7, y - 8, w + 14, LANE - y + 8, P.doorLine);
    rect(c, x - 6, y - 7, w + 12, LANE - y + 7, P.door);
    rect(c, x - 6, y - 7, w + 12, 1, P.doorLit);
    rect(c, x - 1, y - 1, w + 2, h + 2, P.doorShade);
    /* the leaf */
    rect(c, x, y, w, h, P.door);
    rect(c, x, y + h, w, 1, P.void);                    /* the gap under it */
    var py = y + 6, ph = [30, 30, 30, 30, 30];
    for (i = 0; i < 5; i++) {
      rect(c, x + 7, py, w - 14, ph[i], P.doorLine);
      rect(c, x + 8, py + 1, w - 15, ph[i] - 1, P.doorLit);
      rect(c, x + 8, py + 1, w - 16, ph[i] - 2, mix(P.door, P.doorShade, 0.35));
      rect(c, x + 10, py + 3, w - 20, ph[i] - 6, P.door);
      rect(c, x + 10, py + 3, w - 20, 1, P.doorShade);
      rect(c, x + 10, py + 3, 1, ph[i] - 6, P.doorShade);
      py += ph[i] + 5;
    }
    /* the lever, 90 cm up */
    oval(c, x + 9, 137, 3, 3, P.iron);
    rect(c, x + 9, 136, 11, 2, P.iron); rect(c, x + 18, 137, 3, 2, P.iron);
    dot(c, x + 8, 136, P.ironSheen); rect(c, x + 11, 136, 6, 1, P.ironSheen);
    /* the hinges */
    for (i = 0; i < 3; i++) rect(c, x + w - 1, [48, 125, 200][i], 2, 7, P.iron);
    /* the bathroom scale by the door */
    rect(c, 100, LANE - 3, 17, 3, P.whiteShade); rect(c, 100, LANE - 3, 17, 1, P.white);
    rect(c, 106, LANE - 3, 5, 1, P.steelShade);
  }

  /* THE VANITY: the dark cabinet floating 35 cm off the floor, two rows of
     drawers with brushed bar pulls, the white slab on it; the white bin
     under it, the paper on its end. What STANDS on the slab is a sprite
     of its own (T.counter), because it stands in front of the mirror. */
  function paintVanity(c) {
    var x = VAN_X, w = VAN_W, y = SLAB_Y, r = mulberry32(77), i;
    /* its shadow on the wall and under it */
    var a0 = c.globalAlpha;
    for (i = 0; i < 10; i++) { c.globalAlpha = 0.28 * (1 - i / 10); rect(c, x + 2, y + 45 + i, w - 2, 1, P.tileDeep); }
    c.globalAlpha = a0;
    /* the white bin under it */
    rect(c, x + 28, LANE - 20, 22, 20, P.whiteDeep);
    rect(c, x + 29, LANE - 19, 20, 19, P.white); rect(c, x + 29, LANE - 19, 20, 2, P.whiteShade);
    rect(c, x + 45, LANE - 17, 4, 17, P.whiteShade);
    /* the cabinet */
    rect(c, x, y + 4, w, 41, P.woodGap);
    rect(c, x + 1, y + 5, w - 2, 39, P.wood);
    for (i = 0; i < 70; i++) {
      var gx = x + 1 + Math.floor(r() * (w - 12)), gy = y + 5 + Math.floor(r() * 39);
      rect(c, gx, gy, 4 + Math.floor(r() * 16), 1, r() < 0.5 ? P.woodLit : P.woodDark);
    }
    rect(c, x + 1, y + 24, w - 2, 1, P.woodGap);         /* between the rows   */
    rect(c, x + 78, y + 5, 1, 39, P.woodGap);            /* between the fronts */
    rect(c, x + 1, y + 5, w - 2, 1, P.woodDark);
    /* the bar pulls */
    [[18, 12, 42], [86, 12, 20], [18, 31, 42], [86, 31, 20]].forEach(function (b) {
      rect(c, x + b[0], y + b[1], b[2], 2, P.steelLit);
      rect(c, x + b[0], y + b[1] + 2, b[2], 1, P.woodGap);
      rect(c, x + b[0], y + b[1] + 1, b[2], 1, P.steel);
    });
    /* the slab */
    rect(c, x - 1, y, w + 2, 4, P.slab);
    rect(c, x - 1, y + 3, w + 2, 1, P.slabShade);
    rect(c, x - 1, y + 4, w + 2, 1, P.slabDeep);
    rect(c, x - 1, y, w + 2, 1, P.towelLit);
    /* the basin's lip showing in the slab's edge */
    rect(c, BASIN_X - 20, y + 1, 44, 1, P.slabShade);
    /* the paper holder on the vanity's end, the roll seen end on */
    rect(c, x + w, y + 17, 4, 2, P.chrome); rect(c, x + w, y + 19, 4, 1, P.chromeDark);
    oval(c, x + w + 6, y + 19, 5, 5, P.paperShade); oval(c, x + w + 6, y + 19, 4, 4, P.paper);
    oval(c, x + w + 6, y + 19, 1, 1, P.paperCore);
    rect(c, x + w + 10, y + 19, 1, 8, P.paper);         /* the loose end */
  }

  /* WHAT STANDS ON THE SLAB (116 x 62, its bottom row the slab's top):
     the T-stand and the towel, the pump, the tap, the charger's cord, the
     tray with the sphere and the ZZ plant */
  var CT_H = 62;
  function bakeCounter() {
    var t = makeCanvas(VAN_W + 24, CT_H), c = t.ctx, B = CT_H, r = mulberry32(5), i, j;
    /* the T-stand */
    rect(c, 7, B - 2, 15, 2, P.iron); rect(c, 9, B - 3, 11, 1, P.iron); rect(c, 10, B - 2, 6, 1, P.ironSheen);
    rect(c, 14, B - 36, 2, 34, P.iron);
    rect(c, 5, B - 37, 20, 2, P.iron); dot(c, 5, B - 37, P.ironSheen);
    /* the towel over its bar */
    rect(c, 6, B - 39, 15, 28, P.towelShade);
    rect(c, 7, B - 39, 13, 27, P.towel);
    for (j = 0; j < 27; j++) for (i = 0; i < 13; i++) if (((i + j) & 1) === 0 && (j % 3) !== 0) dot(c, 7 + i, B - 39 + j, P.towelWaffle);
    rect(c, 7, B - 39, 13, 2, P.towelLit);
    rect(c, 7, B - 17, 13, 2, P.towelBand);              /* its woven band */
    rect(c, 12, B - 38, 1, 26, P.towelShade);            /* the fold       */
    /* the soap pump */
    rect(c, 30, B - 12, 7, 12, P.whiteDeep); rect(c, 31, B - 11, 5, 11, P.white);
    rect(c, 31, B - 8, 5, 5, P.label); rect(c, 31, B - 4, 5, 1, P.labelDark);
    rect(c, 32, B - 15, 3, 3, P.pump); rect(c, 33, B - 18, 1, 3, P.pump); rect(c, 33, B - 18, 4, 1, P.pump);
    /* the tap: a square chrome body, the flat spout, the lever */
    rect(c, 48, B - 15, 5, 15, P.chromeDark); rect(c, 49, B - 15, 3, 15, P.chrome); rect(c, 49, B - 15, 1, 15, P.chromeLit);
    rect(c, 52, B - 13, 11, 3, P.chromeDark); rect(c, 52, B - 13, 11, 2, P.chrome); rect(c, 52, B - 13, 11, 1, P.chromeLit);
    rect(c, 46, B - 18, 9, 3, P.chromeDark); rect(c, 46, B - 18, 9, 2, P.chrome); rect(c, 46, B - 18, 9, 1, P.chromeLit);
    /* the tray */
    rect(c, 85, B - 3, 29, 3, P.iron); rect(c, 86, B - 3, 27, 1, P.white);
    /* the white sphere */
    oval(c, 91, B - 8, 5, 5, P.whiteDeep); oval(c, 91, B - 8, 4, 4, P.white);
    for (i = 0; i < 6; i++) dot(c, 88 + (i * 3) % 7, B - 10 + (i * 2) % 5, P.whiteShade);
    dot(c, 89, B - 10, P.towelLit);
    /* the ZZ plant's pot */
    rect(c, 100, B - 13, 11, 10, P.whiteDeep); rect(c, 101, B - 13, 9, 10, P.pot);
    rect(c, 100, B - 13, 11, 2, P.white); rect(c, 101, B - 12, 9, 1, P.soil);
    for (i = 0; i < 7; i++) dot(c, 101 + Math.floor(r() * 9), B - 10 + Math.floor(r() * 6), P.potSpeck);
    rect(c, 109, B - 11, 1, 8, P.whiteShade);
    /* its stems, arching, a pair of glossy leaves every few pixels */
    paintZZ(c, 105, B - 13, 1);
    c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.28; c.fillStyle = P.tile; c.fillRect(0, 0, t.w, t.h);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    return t;
  }
  /* the ZZ: [lean, height] a stem - stout, arching - with its glossy oval
     leaves in opposite pairs up it, a little smaller toward the tip, and
     one leaf standing on the end */
  var ZZ = [[-30, 42], [-13, 47], [3, 37], [17, 44], [-22, 24]];
  function zzLeaf(c, x, y, dir, big) {
    var n = big ? 5 : 3;
    rect(c, dir > 0 ? x + 1 : x - n, y - 1, n, 1, P.leafMid);
    rect(c, dir > 0 ? x + 2 : x - n + (big ? 1 : 0), y - 2, n - 2, 1, P.leafLit);
    rect(c, dir > 0 ? x + 1 : x - n + 1, y, n - 1, 1, P.leaf);
  }
  function paintZZ(c, bx, by, s) {
    var gap = s < 1 ? 4 : 6;
    ZZ.forEach(function (st, n) {
      var steps = Math.round(st[1] * s), k, px, py, lx = bx, ly = by;
      for (k = 1; k <= steps; k++) {
        var u = k / steps;
        px = Math.round(bx + st[0] * s * u * u); py = Math.round(by - st[1] * s * (u - 0.2 * u * u));
        rect(c, Math.min(px, lx), py, Math.abs(px - lx) + 1, Math.max(1, ly - py), P.stem);
        if (k > gap && (k + n * 2) % gap === 0 && k < steps - 1) {
          zzLeaf(c, px, py, -1, s >= 1 && u < 0.75); zzLeaf(c, px, py, 1, s >= 1 && u < 0.75);
        }
        lx = px; ly = py;
      }
      rect(c, lx - 1, ly - 4, 3, 3, P.leafMid); rect(c, lx, ly - 5, 1, 1, P.leafMid); dot(c, lx - 1, ly - 4, P.leafLit); rect(c, lx - 1, ly - 1, 3, 1, P.leaf);
    });
  }

  /* the outlet with the charger, and the switch under the mirror */
  function paintPlates(c) {
    /* double rocker, under the mirror by the towel */
    rect(c, VAN_X + 27, 123, 12, 13, P.whiteDeep); rect(c, VAN_X + 28, 124, 10, 11, P.white);
    rect(c, VAN_X + 29, 126, 3, 7, P.whiteShade); rect(c, VAN_X + 34, 126, 3, 7, P.whiteShade);
    /* the outlet */
    rect(c, VAN_X + 74, 123, 10, 13, P.whiteDeep); rect(c, VAN_X + 75, 124, 8, 11, P.white);
    rect(c, VAN_X + 77, 126, 1, 2, P.steelDeep); rect(c, VAN_X + 80, 126, 1, 2, P.steelDeep);
    /* the charger and its cord down to the tray */
    rect(c, VAN_X + 76, 129, 6, 5, P.white); rect(c, VAN_X + 76, 133, 6, 1, P.whiteDeep);
    var px = VAN_X + 82, py = 132, k;
    for (k = 0; k < 9; k++) { dot(c, px + k, py + Math.round(k * k * 0.1), P.white); }
  }

  /* THE TOILET, from the front, its lid up; the grey bin; the brushes */
  function paintToilet(c) {
    var x = TOI_X, a0 = c.globalAlpha, i;
    /* the bin */
    rect(c, 256, LANE - 24, 22, 24, P.binDark);
    for (i = 0; i < 24; i++) rect(c, 257 + Math.round(i * 0.08), LANE - 24 + i, 20 - Math.round(i * 0.16), 1, i < 2 ? P.binLit : P.bin);
    rect(c, 259, LANE - 22, 3, 20, P.binLit); rect(c, 273, LANE - 22, 3, 22, P.binDark);
    /* shadows on the wall behind the toilet */
    c.globalAlpha = 0.22; rect(c, x - 20, 152, 48, 66, P.tileDeep); c.globalAlpha = a0;
    /* the tank and its lid */
    rect(c, x - 23, 150, 46, 34, P.whiteDeep);
    rect(c, x - 22, 151, 44, 33, P.white);
    rect(c, x - 22, 153, 44, 1, P.whiteShade);
    rect(c, x + 16, 154, 6, 30, P.whiteShade);
    rect(c, x - 24, 149, 48, 4, P.whiteDeep); rect(c, x - 23, 149, 46, 3, P.white); rect(c, x - 23, 149, 46, 1, P.towelLit);
    rect(c, x - 3, 148, 6, 1, P.chromeDark); rect(c, x - 2, 148, 4, 1, P.chrome);
    /* the lid, up: a tall oval standing in front of the tank */
    oval(c, x, 162, 17, 22, P.whiteDeep); oval(c, x, 162, 16, 21, P.white);
    oval(c, x - 1, 161, 12, 17, mix(P.white, P.whiteShade, 0.45)); oval(c, x - 2, 160, 11, 16, P.white);
    /* the hinge */
    rect(c, x - 8, 182, 16, 3, P.whiteShade);
    /* the bowl: the seat's ring, the body tapering to the foot */
    for (i = 0; i < 22; i++) {
      var hw = Math.round(18 - i * i * 0.022 - i * 0.12);
      rect(c, x - hw - 1, 190 + i, hw * 2 + 2, 1, P.whiteDeep);
      rect(c, x - hw, 190 + i, hw * 2, 1, P.white);
      rect(c, x + hw - 4, 190 + i, 4, 1, P.whiteShade);
    }
    rect(c, x - 13, 211, 26, 7, P.whiteDeep); rect(c, x - 12, 211, 24, 7, P.white); rect(c, x + 8, 211, 4, 7, P.whiteShade);
    oval(c, x, BOWL_Y + 3, 19, 5, P.whiteDeep); oval(c, x, BOWL_Y + 3, 18, 4, P.white);
    oval(c, x, BOWL_Y + 3, 13, 2, P.whiteShade); oval(c, x, BOWL_Y + 4, 11, 1, mix(P.water, P.white, 0.55));
    /* the two brush canisters */
    [330, 341].forEach(function (bx) {
      rect(c, bx, LANE - 14, 9, 14, P.bin); rect(c, bx + 1, LANE - 13, 2, 12, P.binLit);
      rect(c, bx + 3, LANE - 42, 2, 28, P.steelShade); rect(c, bx + 3, LANE - 42, 1, 28, P.steelLit);
      rect(c, bx + 2, LANE - 44, 4, 2, P.steel);
    });
  }

  /* the chrome robe hook */
  function paintHook(c, x, y) {
    rect(c, x - 2, y, 5, 10, P.chromeDark); rect(c, x - 1, y, 3, 9, P.chrome); rect(c, x - 1, y, 1, 9, P.chromeLit);
    rect(c, x - 6, y + 1, 4, 2, P.chrome); rect(c, x - 7, y - 1, 2, 3, P.chrome); dot(c, x - 7, y - 1, P.chromeLit);
    rect(c, x + 3, y + 5, 4, 2, P.chrome); rect(c, x + 6, y + 3, 2, 3, P.chrome); dot(c, x + 6, y + 3, P.chromeLit);
    rect(c, x - 6, y + 3, 4, 1, P.chromeDark); rect(c, x + 3, y + 7, 4, 1, P.chromeDark);
  }

  /* a round body jet of the panel: a bright ring, a dark dotted face */
  function paintJet(c, cx, cy, r) {
    oval(c, cx, cy, r, r, P.steelDeep); oval(c, cx, cy, r - 1, r - 1, P.steelLit);
    oval(c, cx, cy, r - 2, r - 2, P.steelShade);
    if (r > 3) { dot(c, cx, cy, P.steelDot); dot(c, cx - 1, cy - 1, P.steelLit); dot(c, cx + 1, cy + 1, P.steelDot); }
  }
  /* brushed steel, 1 px of light on the left edge and of shade on the right */
  function paintSteel(c, x, y, w, h, seed) {
    var r = mulberry32(seed), i;
    rect(c, x, y, w, h, P.steel);
    for (i = 0; i < w * h / 14; i++) { var sy0 = Math.floor(r() * (h - 2)), sl = Math.min(2 + Math.floor(r() * 6), h - sy0); rect(c, x + 1 + Math.floor(r() * (w - 2)), y + sy0, 1, sl, r() < 0.5 ? P.steelLit : P.steelShade); }
    rect(c, x, y, 1, h, P.steelLit); rect(c, x + 1, y, 1, h, mix(P.steel, P.steelLit, 0.5));
    rect(c, x + w - 1, y, 1, h, P.steelDeep); rect(c, x + w - 2, y, 1, h, P.steelShade);
  }

  /* THE SHOWER: the glass's two edges, the kerb, the steel panel with its
     rain head, the niche, the drain, the door pane's square bar */
  function paintShower(c) {
    var a0 = c.globalAlpha, i, x = PANEL_X;
    /* inside the glass the tile is a shade cooler and darker */
    c.globalAlpha = 0.16; rect(c, SHW_X0, 0, SHW_X1 - SHW_X0, LANE, '#3f5a58'); c.globalAlpha = a0;
    /* the kerb and the linear drain */
    rect(c, SHW_X0, LANE - 5, SHW_X1 - SHW_X0, 5, P.tileLit); rect(c, SHW_X0, LANE - 5, SHW_X1 - SHW_X0, 1, P.tileVein);
    rect(c, SHW_X0 + 8, LANE - 7, 62, 2, P.steelDeep);
    for (i = 0; i < 62; i += 3) dot(c, SHW_X0 + 8 + i, LANE - 7, P.steelDot);
    /* the panel's shadow on the tile */
    c.globalAlpha = 0.25; rect(c, x + 9, 44, 5, 126, P.tileDeep); rect(c, x - 14, 44, 34, 3, P.tileDeep); c.globalAlpha = a0;
    /* the panel, 20 cm wide, 60..200 cm up */
    paintSteel(c, x - 9, 38, 18, 126, 31);
    /* the rain head: a flat slab coming out at you, its underside dark */
    rect(c, x - 14, 34, 28, 3, P.steelLit); rect(c, x - 14, 37, 28, 3, P.steelShade);
    for (i = 0; i < 26; i += 2) dot(c, x - 13 + i, 39, P.steelDot);
    /* the display */
    rect(c, x - 5, 60, 10, 7, P.iron); rect(c, x - 4, 61, 3, 2, '#2f6f8a');
    /* the big jets, the small ones, the two knobs */
    paintJet(c, x, 84, 6); paintJet(c, x, 100, 3);
    oval(c, x - 1, 112, 4, 4, P.steelDeep); oval(c, x - 1, 112, 3, 3, P.chromeLit); oval(c, x, 113, 2, 2, P.chrome);
    oval(c, x + 2, 123, 4, 4, P.steelDeep); oval(c, x + 2, 123, 3, 3, P.chromeLit); oval(c, x + 3, 124, 2, 2, P.chrome);
    paintJet(c, x, 136, 3); paintJet(c, x, 151, 6);
    /* the wand in its holder and the hose looping down */
    rect(c, x + 9, 72, 5, 2, P.chromeDark);
    rect(c, x + 13, 66, 9, 5, P.chromeDark); rect(c, x + 14, 67, 7, 3, P.chrome); rect(c, x + 14, 67, 7, 1, P.chromeLit);
    for (i = 0; i < 46; i++) {
      var hx = x + 12 + Math.round(Math.sin(i / 46 * Math.PI) * 5);
      dot(c, hx, 74 + i, (i & 3) === 0 ? P.chromeDark : P.chrome);
    }
    /* the niche: steel trim, a shadowed back, four little things */
    var nx = NICHE_X, ny = NICHE_Y;
    rect(c, nx - 1, ny - 1, 29, 29, P.chrome);
    rect(c, nx, ny, 27, 27, P.tileShade);
    rect(c, nx, ny, 27, 6, P.tileDeep); rect(c, nx, ny, 4, 27, P.tileDeep);
    rect(c, nx, ny + 26, 27, 1, P.tileLit);
    rect(c, nx - 1, ny - 1, 29, 1, P.chromeDark); rect(c, nx - 1, ny - 1, 1, 29, P.chromeDark);
    rect(c, nx + 5, ny + 16, 4, 10, P.white); rect(c, nx + 6, ny + 13, 2, 3, P.chrome); rect(c, nx + 5, ny + 20, 4, 3, P.whiteShade);
    rect(c, nx + 11, ny + 23, 3, 3, P.chrome);
    rect(c, nx + 15, ny + 18, 5, 8, P.amber); rect(c, nx + 16, ny + 19, 1, 6, P.amberLit); rect(c, nx + 16, ny + 15, 3, 3, P.chrome);
    rect(c, nx + 21, ny + 17, 5, 9, P.white); rect(c, nx + 22, ny + 18, 3, 5, P.iron);
    /* the glass: two fixed edges, greenish where the pane is thick; the
       door pane between x 520 and the right edge, with its hinges */
    [SHW_X0, 520, SHW_X1].forEach(function (gx, n) {
      c.globalAlpha = 0.75; rect(c, gx, 0, 1, LANE, '#cfe9dc');
      c.globalAlpha = 0.5; rect(c, gx + 1, 0, 1, LANE, '#5f8f80');
      c.globalAlpha = a0;
    });
    c.globalAlpha = 0.07; rect(c, 521, 0, SHW_X1 - 521, LANE, '#ffffff'); c.globalAlpha = a0;
    [36, 196].forEach(function (hy) { rect(c, 517, hy, 7, 6, P.chromeDark); rect(c, 518, hy, 5, 5, P.chrome); dot(c, 518, hy, P.chromeLit); });
    /* the square chrome bar, 100 cm up */
    rect(c, 527, 126, 40, 4, P.chromeDark); rect(c, 527, 126, 40, 3, P.chrome); rect(c, 527, 126, 40, 1, P.chromeLit);
    rect(c, 527, 126, 3, 5, P.chromeDark); rect(c, 564, 126, 3, 5, P.chromeDark);
    rect(c, 530, 130, 3, 14, P.chromeDark); rect(c, 530, 130, 2, 13, P.chrome);
    /* the control and the double switch on the tile beyond */
    rect(c, 584, 96, 9, 12, P.whiteDeep); rect(c, 585, 97, 7, 10, P.white); rect(c, 586, 98, 5, 4, P.steelDeep);
    rect(c, 597, 97, 12, 13, P.whiteDeep); rect(c, 598, 98, 10, 11, P.white);
    rect(c, 599, 100, 3, 7, P.whiteShade); rect(c, 604, 100, 3, 7, P.whiteShade);
  }

  /* THE WALL SHEET: the whole lap, tile and everything fixed to it */
  function bakeWall() {
    var t = makeCanvas(FIXW, LANE), c = t.ctx, y, a0;
    paintTiles(c, 0, 0, FIXW, LANE, 4401);
    /* the cans' light on the upper courses, the floor's dusk on the lowest */
    a0 = c.globalAlpha;
    for (y = 0; y < 70; y++) { c.globalAlpha = 0.10 * (1 - y / 70); rect(c, 0, y, FIXW, 1, '#fff6dc'); }
    for (y = 0; y < 40; y++) { c.globalAlpha = 0.16 * (y / 40); rect(c, 0, LANE - 40 + y, FIXW, 1, P.tileDeep); }
    c.globalAlpha = 0.35; rect(c, 0, 0, FIXW, 1, P.tileDeep); c.globalAlpha = 0.15; rect(c, 0, 1, FIXW, 2, P.tileDeep);
    c.globalAlpha = a0;
    [119, 246, 350, 612].forEach(function (x) { paintCorner(c, x); });
    /* RULE 6: NOTHING ON THE WALL MAY READ AS A PILLAR. Every fixture is
       painted on a sheet of its own and faded toward the tile behind it
       before it goes on the wall - the dark vanity most of all, the steel
       panel, the bin, the brushes - so the backdrop keeps within about
       15% of the wall's value and carries no outline; black edges and
       full contrast belong to the things that can hurt. */
    function demoted(k, paint) {
      var f = makeCanvas(FIXW, LANE), fc = f.ctx;
      paint(fc);
      fc.globalCompositeOperation = 'source-atop';
      fc.globalAlpha = k; fc.fillStyle = P.tile; fc.fillRect(0, 0, FIXW, LANE);
      c.drawImage(f.canvas, 0, 0);
    }
    demoted(0.30, paintDoor);
    demoted(0.74, paintVanity);
    demoted(0.25, paintPlates);
    demoted(0.34, paintToilet);
    demoted(0.20, function (fc) { paintHook(fc, 372, 62); });
    demoted(0.50, paintShower);
    return t;
  }

  /* ========================================================= THE MIRROR

     A sheet of glass 100 x 76 with the LED band set INTO it, 6 px in from
     the edge and 6 wide; the glass outside the band reflects like the
     glass inside it. Drawn in layers every frame, because all of them
     change: the REFLECTION (the far wall - shadowed tile, the hook, the
     ceiling and its grille at the top, as in IMG_0629 - sliding at its own
     pace), the FOG, the WORD a finger wrote in it, and the BAND with its
     glow, one baked sheet per colour. */
  var BAND_IN = 6, BAND_W = 6, GLOW_R = 18;
  var REFL_W = 220;
  function bakeReflection() {
    var t = makeCanvas(REFL_W, MIR_H), c = t.ctx, a0;
    paintTiles(c, 0, 0, REFL_W, MIR_H, 911, [P.refl, P.reflLit, P.reflDark, P.reflLit, P.reflDark]);
    /* the ceiling and the fan's grille, seen at the top of the glass */
    rect(c, 0, 0, REFL_W, 9, P.reflCeil); rect(c, 0, 9, REFL_W, 1, P.reflDark);
    rect(c, 96, 2, 26, 5, '#8f8c84');
    for (var i = 0; i < 24; i += 3) rect(c, 97 + i, 3, 2, 3, '#77746c');
    /* the hook on the far wall */
    paintHook(c, 150, 30);
    /* the shower glass's edge */
    a0 = c.globalAlpha; c.globalAlpha = 0.5; rect(c, 40, 10, 1, MIR_H, '#9fc7b8'); c.globalAlpha = a0;
    /* glass is darker than the room it shows, and a touch blue */
    c.globalAlpha = 0.16; rect(c, 0, 0, REFL_W, MIR_H, '#16304a'); c.globalAlpha = a0;
    return t;
  }
  /* distance from (x, y) to the band's centre line, in the mirror's box */
  function bandDist(x, y) {
    var m = BAND_IN + BAND_W / 2, x0 = m, y0 = m, x1 = MIR_W - m, y1 = MIR_H - m;
    var cx = clamp(x, x0, x1), cy = clamp(y, y0, y1);
    if (x > x0 && x < x1 && y > y0 && y < y1) return Math.min(x - x0, x1 - x, y - y0, y1 - y);
    var dx = x - cx, dy = y - cy;
    return Math.sqrt(dx * dx + dy * dy);
  }
  function bakeLed(core, body, halo) {
    var W2 = MIR_W + GLOW_R * 2, H2 = MIR_H + GLOW_R * 2;
    var t = alphaSheet(W2, H2, halo, function (x, y) {
      var d = bandDist(x - GLOW_R + 0.5, y - GLOW_R + 0.5);
      return d < BAND_W / 2 ? 0 : 0.62 * Math.exp(-(d - BAND_W / 2) / 5.5);
    });
    var c = t.ctx, m = GLOW_R + BAND_IN;
    /* the band: frosted, brightest along its middle */
    c.fillStyle = body;
    c.fillRect(m, m, MIR_W - BAND_IN * 2, BAND_W); c.fillRect(m, GLOW_R + MIR_H - BAND_IN - BAND_W, MIR_W - BAND_IN * 2, BAND_W);
    c.fillRect(m, m, BAND_W, MIR_H - BAND_IN * 2); c.fillRect(GLOW_R + MIR_W - BAND_IN - BAND_W, m, BAND_W, MIR_H - BAND_IN * 2);
    c.fillStyle = core;
    c.fillRect(m + 2, m + 2, MIR_W - BAND_IN * 2 - 4, 2); c.fillRect(m + 2, GLOW_R + MIR_H - BAND_IN - BAND_W + 2, MIR_W - BAND_IN * 2 - 4, 2);
    c.fillRect(m + 2, m + 2, 2, MIR_H - BAND_IN * 2 - 4); c.fillRect(GLOW_R + MIR_W - BAND_IN - BAND_W + 2, m + 2, 2, MIR_H - BAND_IN * 2 - 4);
    /* the glass's own edge catches it */
    c.fillStyle = P.glassEdge;
    c.fillRect(GLOW_R, GLOW_R, MIR_W, 1); c.fillRect(GLOW_R, GLOW_R + MIR_H - 1, MIR_W, 1);
    c.fillRect(GLOW_R, GLOW_R, 1, MIR_H); c.fillRect(GLOW_R + MIR_W - 1, GLOW_R, 1, MIR_H);
    return t;
  }
  /* the fog: thick in the middle, thin toward the warm band */
  function bakeFog() {
    return alphaSheet(MIR_W, MIR_H, P.fog, function (x, y) {
      var d = bandDist(x + 0.5, y + 0.5), inside = x > BAND_IN + BAND_W && x < MIR_W - BAND_IN - BAND_W && y > BAND_IN + BAND_W && y < MIR_H - BAND_IN - BAND_W;
      var n = 0.72 + 0.28 * vnoise(x, y, 9, 31);
      return (inside ? clamp((d - 2) / 7, 0.25, 1) : 0.35) * n * 0.9;
    });
  }
  /* A WORD IN THE FOG: the house font at twice its size, fattened to a
     fingertip, on one line or two, and DRIPS running from the bottoms of
     the strokes. `[sheet, drips]`: the strokes are revealed left to
     right as the finger goes; the drips grow afterwards. */
  var WORDS = {
    drip: ['DRIP'], run: ['RUN'], over: ['OVER', 'FLOW'], deep: ['DEEP', 'END'], flush: ['FLUSH'],
    hot: ['HOT'], scald: ['SCALD', 'ING'], oops: ['OOPS'], sorry: ['SORRY']
  };
  var WORD_W = MIR_W - (BAND_IN + BAND_W) * 2 - 4, WORD_H = MIR_H - (BAND_IN + BAND_W) * 2 - 2;   /* 72 x 50 */
  function bakeWord(lines, seed) {
    var m = makeCanvas(WORD_W, WORD_H), c = m.ctx, r = mulberry32(seed), i, x, y;
    var lh = 16, y0 = Math.round((WORD_H - lines.length * lh) / 2) - (lines.length > 1 ? 1 : 3);
    for (i = 0; i < lines.length; i++) {
      var dy = [];
      for (x = 0; x < lines[i].length; x++) dy.push(Math.round(r() * 2 - 1));
      Font.draw(c, lines[i], Math.round(WORD_W / 2) + (i ? 3 : -1), y0 + i * lh, { scale: 2, colour: '#ffffff', align: 'center', dy: dy });
    }
    /* fatten by a pixel right and down: a fingertip is not a nib */
    var src = c.getImageData(0, 0, WORD_W, WORD_H), s = src.data;
    var t = makeCanvas(WORD_W, WORD_H), img = t.ctx.createImageData(WORD_W, WORD_H), d = img.data;
    var C = hexRGB(P.fogWrite), D = hexRGB(P.fogDrip);
    function on(px, py) { return px >= 0 && py >= 0 && px < WORD_W && py < WORD_H && s[(py * WORD_W + px) * 4 + 3] > 0; }
    var mask = [];
    for (y = 0; y < WORD_H; y++) for (x = 0; x < WORD_W; x++) {
      var k = on(x, y) || on(x - 1, y) || on(x, y - 1);
      mask[y * WORD_W + x] = k;
      if (k) { i = (y * WORD_W + x) * 4; d[i] = C[0]; d[i + 1] = C[1]; d[i + 2] = C[2]; d[i + 3] = 235; }
    }
    t.ctx.putImageData(img, 0, 0);
    /* the drips: under some of the strokes' bottom pixels */
    var drips = [];
    for (x = 1; x < WORD_W - 1; x++) for (y = 2; y < WORD_H - 3; y++) {
      if (mask[y * WORD_W + x] && !mask[(y + 1) * WORD_W + x] && !mask[(y + 2) * WORD_W + x] && r() < 0.16) {
        var free = 0;
        while (y + 1 + free < WORD_H && !mask[(y + 1 + free) * WORD_W + x]) free++;
        drips.push([x, y + 1, Math.min(free, 3 + Math.floor(r() * 9)), r()]);
      }
    }
    return { sheet: t, drips: drips, D: D };
  }

  /* ====================================================== LID AND FLOOR */
  var LID_W = LAP;
  function bakeLid() {
    var t = makeCanvas(LID_W, CEIL), c = t.ctx, i;
    rect(c, 0, 0, LID_W, CEIL, P.ceil);
    rect(c, 0, 0, LID_W, 6, P.ceilLit);
    rect(c, 0, CEIL - 5, LID_W, 2, P.ceilShade);
    /* over the shower the ceiling is tiled */
    paintTiles(c, 520, 0, 190, CEIL - 3, 88, [P.tileBand, P.tile, P.tileShade, P.tileVein, P.grout]);
    rect(c, 519, 0, 1, CEIL - 3, P.ceilShade); rect(c, 710, 0, 1, CEIL - 3, P.ceilShade);
    /* the line the room stops at */
    rect(c, 0, CEIL - 3, LID_W, 1, P.ceilLine); rect(c, 0, CEIL - 2, LID_W, 2, P.outline);
    /* the recessed cans */
    [90, 330, 790].forEach(function (x) {
      oval(c, x, CEIL - 9, 9, 3, P.canRing); oval(c, x, CEIL - 9, 7, 2, P.can); oval(c, x, CEIL - 9, 4, 1, '#ffffff');
    });
    /* the exhaust fan's grille */
    rect(c, 196, 5, 44, 13, P.ceilShade); rect(c, 197, 6, 42, 11, P.ceilLit);
    for (i = 0; i < 38; i += 3) rect(c, 199 + i, 8, 2, 7, P.canRing);
    /* the shower's round light */
    oval(c, 610, CEIL - 10, 15, 4, P.canRing); oval(c, 610, CEIL - 10, 13, 3, '#f7f4ea'); oval(c, 610, CEIL - 10, 8, 2, '#ffffff');
    return t;
  }
  /* a can's cone of light on the air under it */
  function bakeCone() {
    return alphaSheet(70, 56, '#fff3cf', function (x, y) {
      var u = y / 56, hw = 8 + u * 27, dx = Math.abs(x - 35) / hw;
      return dx >= 1 ? 0 : 0.13 * (1 - u) * (1 - dx * dx);
    });
  }
  var FLOOR_W = 528, FLOOR_H = VH - FLOOR;
  function bakeFloor() {
    var t = makeCanvas(FLOOR_W, FLOOR_H), c = t.ctx, r = mulberry32(606), x, i;
    for (x = 0; x < FLOOR_W; x += 66) {
      paintTile(c, x, 0, 66, 11, r, P.floorTile, P.floorLit, P.floorShade, P.tileVein);
      paintTile(c, x - 33, 12, 66, 16, r, mix(P.floorTile, P.floorShade, 0.3), P.floorTile, P.floorShade, P.floorTile);
      paintTile(c, x + 33, 12, 66, 16, r, mix(P.floorTile, P.floorShade, 0.3), P.floorTile, P.floorShade, P.floorTile);
      rect(c, x, 0, 1, 11, P.floorShade); rect(c, x + 33, 12, 1, 16, P.floorShade); rect(c, x - 33, 12, 1, 16, P.floorShade);
    }
    rect(c, 0, 11, FLOOR_W, 1, P.floorShade);
    rect(c, 0, 0, FLOOR_W, 1, P.outline); rect(c, 0, 1, FLOOR_W, 1, P.floorLit);
    var a0 = c.globalAlpha;
    for (i = 0; i < 14; i++) { c.globalAlpha = 0.3 * (i / 14); rect(c, 0, FLOOR_H - 14 + i, FLOOR_W, 1, P.floorDeep); }
    c.globalAlpha = a0;
    return t;
  }

  /* ========================================================= THE PILLARS

     The Coop's four boxes: a column 34 wide, a cap 42 by 9 at each lip of
     the gap. STANDING: (0) folded waffle towels under a wider folded one,
     (1) a tower of the vanity's drawers under a white slab, (2) toilet
     rolls two abreast under one lying across. HANGING: (0) the steel
     shower panel ending in its RAIN HEAD - the one that rains - and (1) a
     pier of shadowed tile ending in the glass door's chrome bar. Every
     one has the house's dark outline: in a room of beige tile a pillar
     has to be a thing at a glance. */
  var COL_H = 132;
  function edgeCol(c, h) { rect(c, 0, 0, 1, h, P.outline); rect(c, 33, 0, 1, h, P.outline); }
  function waffle(c, x, y, w, h) {
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) if (((i + j) & 1) === 0 && (j & 3) !== 3) dot(c, x + i, y + j, P.towelWaffle);
  }
  function bakeTowels(banded) {
    var t = makeCanvas(34, COL_H), c = t.ctx, y = 0, n = 0;
    while (y < COL_H) {
      var h = 11, off = [0, 1, 0, -1][n & 3];
      rect(c, 0, y, 34, h, P.towelShade);
      rect(c, 1 + Math.max(0, off), y, 32 - Math.abs(off), h - 1, banded ? ((n & 1) ? '#e4dccb' : '#f0ebe0') : ((n % 3) === 2 ? '#ebe5d8' : P.towel));
      waffle(c, 3 + Math.max(0, off), y + 2, 28 - Math.abs(off), h - 4);
      rect(c, 1 + Math.max(0, off), y, 32 - Math.abs(off), 1, P.towelLit);
      /* the fold's round at the left, the leaves' edges at the right */
      rect(c, 1, y + 2, 2, h - 5, P.towelLit); rect(c, 29, y + 3, 4, 1, P.towelShade); rect(c, 29, y + 6, 4, 1, P.towelShade);
      if (banded || (n % 4) === 1) rect(c, 3, y + 4, 26, banded ? 3 : 2, banded ? '#9fb7c4' : P.towelBand);
      y += h; n++;
    }
    edgeCol(c, COL_H);
    return t;
  }
  function bakeDrawers() {
    var t = makeCanvas(34, COL_H), c = t.ctx, r = mulberry32(19), y, i;
    rect(c, 0, 0, 34, COL_H, P.wood);
    for (i = 0; i < 130; i++) rect(c, 1 + Math.floor(r() * 26), Math.floor(r() * COL_H), 3 + Math.floor(r() * 9), 1, r() < 0.55 ? P.woodLit : P.woodDark);
    for (y = 0; y < COL_H; y += 22) {
      rect(c, 0, y + 21, 34, 1, P.woodGap); rect(c, 1, y, 32, 1, P.woodLit);
      rect(c, 8, y + 9, 18, 2, P.steelLit); rect(c, 8, y + 10, 18, 1, P.steel); rect(c, 8, y + 11, 18, 1, P.woodGap);
    }
    rect(c, 1, 0, 1, COL_H, P.woodLit);
    edgeCol(c, COL_H);
    return t;
  }
  function bakeRolls() {
    var t = makeCanvas(34, COL_H), c = t.ctx, y, k;
    rect(c, 0, 0, 34, COL_H, P.paperShade);
    for (y = 0; y < COL_H; y += 14) {
      for (k = 0; k < 2; k++) {
        var x = 1 + k * 16;
        rect(c, x, y, 16, 14, P.paperShade);
        rect(c, x + 1, y + 1, 14, 12, P.paper);
        rect(c, x + 1, y + 1, 3, 12, P.towelLit); rect(c, x + 12, y + 1, 3, 12, P.paperShade);
        rect(c, x + 2, y, 12, 1, P.towelLit);
        rect(c, x + 5, y + 6, 6, 1, P.paperShade);      /* the sheet's edge */
        dot(c, x + 7, y + 9, P.paperShade); dot(c, x + 9, y + 3, P.paperShade);
      }
    }
    edgeCol(c, COL_H);
    return t;
  }
  function bakePanel() {
    var t = makeCanvas(34, COL_H), c = t.ctx;
    paintSteel(c, 0, 0, 34, COL_H, 57);
    /* THE PILLAR'S STEEL IS NOT THE WALL'S: brighter, with a hard stripe
       of light down it, inside the black edge */
    var a0 = c.globalAlpha; c.globalAlpha = 0.28; rect(c, 1, 0, 32, COL_H, '#ffffff'); c.globalAlpha = a0;
    rect(c, 5, 0, 3, COL_H, '#ffffff'); rect(c, 9, 0, 1, COL_H, P.steelLit); rect(c, 27, 0, 4, COL_H, P.steelShade);
    /* from the cap (the bottom of the sheet) upward: a big jet, a knob,
       a small jet, the display - and again */
    paintJet(c, 17, COL_H - 20, 8); paintJet(c, 17, COL_H - 44, 4);
    oval(c, 16, COL_H - 62, 5, 5, P.steelDeep); oval(c, 16, COL_H - 62, 4, 4, P.chromeLit); oval(c, 17, COL_H - 61, 3, 3, P.chrome);
    rect(c, 9, COL_H - 86, 16, 9, P.iron); rect(c, 11, COL_H - 84, 5, 3, '#2f6f8a');
    paintJet(c, 17, COL_H - 106, 8); paintJet(c, 17, COL_H - 124, 4);
    edgeCol(c, COL_H);
    return t;
  }
  function bakePier() {
    var t = makeCanvas(34, COL_H), c = t.ctx, a0;
    paintTiles(c, -9, 0, 60, COL_H + 2, 245, [P.tileDeep, P.tileShade, '#665746', P.tileShade, '#544637']);
    a0 = c.globalAlpha; c.globalAlpha = 0.35; rect(c, 26, 0, 8, COL_H, P.tileDeep); c.globalAlpha = 0.25; rect(c, 1, 0, 3, COL_H, P.tileLit); c.globalAlpha = a0;
    edgeCol(c, COL_H);
    return t;
  }
  /* the caps, 42 x 9. A standing one's top row is the gap's bottom row;
     a hanging one's bottom row is the gap's top. */
  function bakeCapStand(k) {
    var t = makeCanvas(42, 9), c = t.ctx, i;
    if (k === 0) {                            /* the wider folded towel */
      box(c, 0, 0, 42, 9, P.towel); waffle(c, 3, 2, 36, 5);
      rect(c, 1, 1, 40, 1, P.towelLit); rect(c, 1, 7, 40, 1, P.towelShade); rect(c, 1, 2, 2, 4, P.towelLit);
      rect(c, 4, 4, 34, 1, P.towelBand); rect(c, 36, 3, 5, 1, P.towelShade); rect(c, 36, 5, 5, 1, P.towelShade);
    } else if (k === 1) {                     /* the white slab */
      box(c, 0, 0, 42, 9, P.slab); rect(c, 1, 1, 40, 1, P.towelLit); rect(c, 1, 5, 40, 2, P.slabShade); rect(c, 1, 7, 40, 1, P.slabDeep);
      rect(c, 6, 2, 12, 1, P.towelLit);
    } else {                                  /* a roll lying across */
      box(c, 0, 0, 42, 9, P.paper); rect(c, 1, 1, 40, 2, P.towelLit); rect(c, 1, 6, 40, 2, P.paperShade);
      oval(c, 4, 4, 3, 3, P.paperShade); oval(c, 4, 4, 1, 1, P.paperCore);
      for (i = 10; i < 40; i += 9) rect(c, i, 2, 1, 5, P.paperShade);
    }
    return t;
  }
  function bakeCapHang(k) {
    var t = makeCanvas(42, 9), c = t.ctx, i;
    if (k === 0) {                            /* the rain head: bright slab, dark underside, the nozzles */
      box(c, 0, 0, 42, 9, P.steel); rect(c, 1, 1, 40, 2, P.steelLit); rect(c, 1, 4, 40, 4, P.steelDeep);
      for (i = 0; i < 38; i += 3) { dot(c, 2 + i, 6, P.steelLit); dot(c, 3 + i, 7, P.rain); }
    } else {                                  /* the square chrome bar */
      box(c, 0, 0, 42, 9, P.chrome); rect(c, 1, 1, 40, 2, P.chromeLit); rect(c, 1, 6, 40, 2, P.chromeDark);
      rect(c, 1, 1, 3, 7, P.chromeDark); rect(c, 38, 1, 3, 7, P.chromeDark); rect(c, 10, 3, 14, 1, P.chromeLit);
    }
    return t;
  }
  /* a standing column hangs its sheet from the cap down; a hanging one
     stands its sheet on the cap and goes up: the cut end is always the
     far one, under the floor band or the lid */
  function columnDown(ctx, tile, x, y, h) {
    var d = 0;
    while (d < h) { var s = Math.min(COL_H, h - d); ctx.drawImage(tile, 0, 0, 34, s, x, y + d, 34, s); d += s; }
  }
  function columnUp(ctx, tile, x, yBottom, h) {
    var d = 0;
    while (d < h) { var s = Math.min(COL_H, h - d); ctx.drawImage(tile, 0, COL_H - s, 34, s, x, yBottom - d - s, 34, s); d += s; }
  }

  /* ================================================== THE LOOSE THINGS */

  /* a sprite with the house's 1 px outline laid under it (the Living
     Room's ringOf, in this bay's ink) */
  function sprite(w, h, paint, ink) {
    var m = makeCanvas(w + 2, h + 2);
    m.ctx.translate(1, 1); paint(m.ctx); m.ctx.setTransform(1, 0, 0, 1, 0, 0);
    var t = makeCanvas(w + 2, h + 2), c = t.ctx;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { c.drawImage(m.canvas, d[0], d[1]); });
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = ink || P.outline; c.fillRect(0, 0, w + 2, h + 2);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(m.canvas, 0, 0);
    return t;
  }
  /* eight turns of a sprite, for a thing that tumbles as it falls: baked,
     never rotated at draw time */
  var TURNS = 8;
  function turns(w, h, paint) {
    var out = [], S = Math.ceil(Math.sqrt(w * w + h * h)) + 4, k;
    for (k = 0; k < TURNS; k++) {
      var m = makeCanvas(S, S), mc = m.ctx;
      mc.translate(S / 2, S / 2); mc.rotate(k * TAU / TURNS); mc.translate(-w / 2, -h / 2);
      paint(mc); mc.setTransform(1, 0, 0, 1, 0, 0);
      /* hard edges: a turned pixel is a pixel or it is not */
      var img = mc.getImageData(0, 0, S, S), d = img.data, i;
      for (i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
      mc.putImageData(img, 0, 0);
      out.push(sprite(S, S, function (c) { c.drawImage(m.canvas, 0, 0); }));
    }
    return out;
  }

  /* THE FLOATERS: [w, h, sub] - its size and how much of it is under the
     waterline. Hard things, every one: they kill. */
  var FLOAT = [
    { w: 18, h: 17, sub: 6,  name: 'roll' },
    { w: 28, h: 12, sub: 5,  name: 'pump' },
    { w: 22, h: 22, sub: 9,  name: 'bin' },
    { w: 11, h: 28, sub: 11, name: 'brush' },
    { w: 16, h: 16, sub: 6,  name: 'sphere' },
    { w: 26, h: 13, sub: 5,  name: 'towel' },
    { w: 38, h: 7,  sub: 4,  name: 'flat towel' },
    { w: 26, h: 20, sub: 8,  name: 'bin on its side' }
  ];
  function paintFloater(c, k) {
    var i;
    if (k === 0) {                     /* a toilet roll, end on, turning in the water */
      oval(c, 8, 8, 8, 8, P.paperShade); oval(c, 8, 8, 7, 7, P.paper);
      oval(c, 7, 7, 5, 5, P.towelLit); oval(c, 8, 8, 4, 4, P.paper);
      oval(c, 8, 8, 2, 2, P.paperCore); dot(c, 8, 8, P.outline);
      rect(c, 14, 3, 4, 2, P.paper); rect(c, 16, 5, 2, 3, P.paperShade);     /* its loose end */
    } else if (k === 1) {              /* the soap pump, on its side */
      rect(c, 0, 1, 18, 10, P.whiteDeep); rect(c, 1, 2, 16, 8, P.white); rect(c, 1, 2, 16, 2, P.towelLit);
      rect(c, 5, 2, 8, 8, P.label); rect(c, 5, 8, 8, 2, P.labelDark);
      rect(c, 18, 4, 4, 4, P.pump); rect(c, 22, 5, 4, 2, P.pump); rect(c, 25, 5, 3, 6, P.pump);
    } else if (k === 2) {              /* the grey bin, upright, low in the water */
      for (i = 0; i < 22; i++) rect(c, Math.round(i * 0.09), i, 22 - Math.round(i * 0.18), 1, i < 2 ? P.binLit : P.bin);
      rect(c, 2, 2, 3, 19, P.binLit); rect(c, 16, 2, 4, 20, P.binDark); rect(c, 3, 0, 16, 1, P.binDark);
    } else if (k === 3) {              /* a brush canister, bobbing like a buoy */
      rect(c, 1, 14, 9, 14, P.iron); rect(c, 2, 15, 2, 12, P.ironSheen);
      rect(c, 4, 2, 3, 12, P.steelShade); rect(c, 4, 2, 1, 12, P.steelLit); rect(c, 3, 0, 5, 2, P.steel);
    } else if (k === 4) {              /* the white sphere off the tray */
      oval(c, 8, 8, 8, 8, P.whiteDeep); oval(c, 8, 8, 7, 7, P.white); oval(c, 6, 6, 4, 4, P.towelLit);
      for (i = 0; i < 9; i++) dot(c, 4 + (i * 5) % 9, 5 + (i * 3) % 8, P.whiteShade);
      rect(c, 5, 13, 7, 1, P.whiteShade);
    } else if (k === 6) {              /* the waffle towel, spread flat on the water */
      rect(c, 0, 1, 38, 6, P.towelShade); rect(c, 1, 0, 36, 6, P.towel); waffle(c, 2, 1, 34, 4);
      rect(c, 1, 0, 36, 1, P.towelLit); rect(c, 4, 3, 30, 1, P.towelBand); rect(c, 30, 5, 7, 2, P.towelShade);
    } else if (k === 7) {              /* the grey bin, over on its side, mouth to the left */
      for (i = 0; i < 26; i++) rect(c, i, Math.round(i * 0.07), 1, 20 - Math.round(i * 0.14), i < 2 ? P.binDark : P.bin);
      rect(c, 2, 1, 22, 3, P.binLit); rect(c, 2, 15, 22, 4, P.binDark); oval(c, 2, 10, 2, 8, P.binDark); oval(c, 3, 10, 1, 6, P.outline);
    } else {                           /* a rolled towel */
      rect(c, 3, 0, 23, 13, P.towelShade); rect(c, 4, 1, 21, 11, P.towel); waffle(c, 6, 2, 18, 9);
      rect(c, 4, 1, 21, 1, P.towelLit); rect(c, 4, 10, 21, 2, P.towelShade);
      oval(c, 5, 6, 5, 6, P.towelShade); oval(c, 5, 6, 4, 5, P.towel); oval(c, 5, 6, 2, 3, P.towelBand); dot(c, 5, 6, P.towelShade);
    }
  }

  /* THE DROPS. 0 a water drop; 1 2 3 the niche's little things - the white
     bottle, the amber one, the white gadget; 4 a bar of soap. */
  var DROP = [
    { w: 7,  h: 10, name: 'water' },
    { w: 7,  h: 15, name: 'bottle' },
    { w: 8,  h: 13, name: 'amber' },
    { w: 8,  h: 12, name: 'gadget' },
    { w: 14, h: 8,  name: 'soap' }
  ];
  var WATER_ROWS = [[3, 1], [3, 1], [2, 3], [2, 3], [1, 5], [0, 7], [0, 7], [0, 7], [1, 5], [2, 3]];
  function paintDropKind(c, k) {
    if (k === 0) {
      HallBath.rowsFill(c, WATER_ROWS, 0, 0, P.dropBody);
      rect(c, 1, 5, 2, 3, P.dropLit); dot(c, 4, 8, P.water); dot(c, 5, 7, P.water);
    } else if (k === 1) {
      rect(c, 2, 0, 3, 3, P.chrome); rect(c, 2, 0, 1, 3, P.chromeLit);
      rect(c, 0, 3, 7, 12, P.whiteDeep); rect(c, 1, 4, 5, 10, P.white); rect(c, 1, 4, 2, 10, P.towelLit);
      rect(c, 1, 8, 5, 4, P.whiteShade);
    } else if (k === 2) {
      rect(c, 2, 0, 4, 3, P.chrome); rect(c, 2, 0, 1, 3, P.chromeLit);
      rect(c, 0, 3, 8, 10, P.goldDark); rect(c, 1, 4, 6, 8, P.amber); rect(c, 2, 4, 1, 8, P.amberLit);
    } else if (k === 3) {
      rect(c, 0, 0, 8, 12, P.whiteDeep); rect(c, 1, 1, 6, 10, P.white); rect(c, 2, 2, 4, 6, P.iron); dot(c, 3, 3, '#3fb6e0');
    } else {
      rect(c, 1, 0, 12, 8, P.soapShade); rect(c, 0, 1, 14, 6, P.soapShade);
      rect(c, 1, 1, 12, 5, P.soap); rect(c, 2, 1, 9, 1, P.towelLit); rect(c, 4, 3, 6, 1, P.soapShade);
    }
  }

  /* THE GIFTS */
  function paintHotTowel(c) {          /* 17 x 11: a rolled towel, steaming */
    rect(c, 2, 0, 15, 11, P.hotDark); rect(c, 3, 1, 13, 9, '#ffe9c9'); waffle(c, 5, 2, 10, 7);
    rect(c, 3, 1, 13, 1, P.towelLit); rect(c, 3, 8, 13, 2, P.hotLit);
    oval(c, 4, 5, 4, 5, P.hot); oval(c, 4, 5, 3, 4, '#ffe9c9'); oval(c, 4, 5, 1, 2, P.hotLit);
  }
  function paintSliver(c) {            /* 13 x 7: what is left of the green soap */
    HallBath.rowsFill(c, [[3, 7], [1, 11], [0, 13], [0, 13], [1, 11], [2, 9], [4, 5]], 0, 0, P.sliverDark);
    HallBath.rowsFill(c, [[3, 7], [1, 11], [1, 11], [2, 9], [4, 5]], 0, 0, P.sliver);
    rect(c, 3, 1, 6, 1, P.sliverLit);
  }
  function paintSpinRoll(c) {          /* 13 x 13: a roll, purple, end on */
    oval(c, 6, 6, 6, 6, P.spinDark); oval(c, 6, 6, 5, 5, P.spin); oval(c, 5, 5, 3, 3, P.spinLit); oval(c, 6, 6, 3, 3, P.spin);
    oval(c, 6, 6, 1, 1, P.spinDark);
  }
  function paintBubble(c) {            /* 13 x 13: the gold bubble */
    oval(c, 6, 6, 6, 6, P.goldDark); oval(c, 6, 6, 5, 5, P.gold);
    oval(c, 6, 6, 4, 4, '#ffe46a'); oval(c, 7, 7, 3, 3, P.gold);
    rect(c, 3, 3, 3, 2, P.goldLit); dot(c, 3, 5, P.goldLit); dot(c, 9, 9, P.goldLit);
  }
  function bakeBoon() {                /* the ZZ plant in its white pot, 30 x 30, its base at the bottom */
    return sprite(30, 30, function (c) {
      rect(c, 10, 21, 11, 9, P.whiteDeep); rect(c, 11, 21, 9, 9, P.pot); rect(c, 10, 21, 11, 2, P.white);
      rect(c, 11, 22, 9, 1, P.soil); rect(c, 19, 23, 1, 7, P.whiteShade);
      dot(c, 13, 25, P.potSpeck); dot(c, 16, 27, P.potSpeck); dot(c, 12, 28, P.potSpeck); dot(c, 17, 24, P.potSpeck);
      paintZZ(c, 15, 21, 0.44);
    });
  }
  var LITTER = [
    function (c) {                     /* the bath mat's corner, 24 x 4 */
      rect(c, 0, 1, 24, 3, P.towelShade); rect(c, 0, 0, 22, 3, P.towel); waffle(c, 1, 0, 20, 3);
      for (var i = 0; i < 24; i += 3) dot(c, i, 3, P.towelBand);
    },
    function (c) { rect(c, 8, 1, 5, 3, P.pump); rect(c, 8, 1, 5, 1, P.ironSheen); },       /* a cap */
    function (c) { rect(c, 6, 2, 7, 2, P.iron); rect(c, 8, 2, 3, 1, P.floorTile); },       /* a hair tie */
    function (c) { oval(c, 5, 2, 3, 2, P.foam); oval(c, 10, 3, 3, 1, P.foam); oval(c, 15, 2, 2, 2, P.foam); dot(c, 5, 1, '#ffffff'); }   /* suds */
  ];

  /* ============================================== THE WATER'S OWN SHEETS */

  /* value noise that repeats every `px` pixels across, for a sheet that tiles */
  function pnoise(x, y, s, px, seed) {
    var nx = Math.round(px / s), xi = Math.floor(x / s), yi = Math.floor(y / s), fx = x / s - xi, fy = y / s - yi;
    function h(i, j) { return (hash(wrap(i, nx) * 7919 + j * 104729 + seed) & 1023) / 1023; }
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    return lerp(lerp(h(xi, yi), h(xi + 1, yi), fx), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), fx), fy);
  }
  /* the caustic net: bright threads where the noise crosses its middle */
  var CAU_W = 160, CAU_H = 80;
  function bakeCaustics(seed) {
    return alphaSheet(CAU_W, CAU_H, '#dff8ff', function (x, y) {
      var v = pnoise(x, y * 1.4, 16, CAU_W, seed) + 0.35 * pnoise(x, y * 1.4, 8, CAU_W, seed + 9);
      var d = Math.abs(v - 0.68);
      return (d < 0.03 ? 0.13 : (d < 0.06 ? 0.05 : 0)) * (1 - 0.75 * y / CAU_H);
    });
  }
  /* the body: how blue the water is by how far under the surface you look */
  function bakeBody(a0, a1, top, bottom) {
    var t = makeCanvas(4, LANE + 20), c = t.ctx, A = hexRGB(top), B = hexRGB(bottom), y;
    for (y = 0; y < LANE + 20; y++) {
      var k = Math.min(1, y / 150);
      c.fillStyle = 'rgba(' + Math.round(A[0] + (B[0] - A[0]) * k) + ',' + Math.round(A[1] + (B[1] - A[1]) * k) + ',' +
                    Math.round(A[2] + (B[2] - A[2]) * k) + ',' + (a0 + (a1 - a0) * k).toFixed(3) + ')';
      c.fillRect(0, y, 4, 1);
    }
    return t;
  }
  /* rain: bright streaks on nothing, tiled down a column */
  var RAIN_W = 44, RAIN_H = 64;
  function bakeRain(seed, n, col, hi) {
    var t = makeCanvas(RAIN_W, RAIN_H), c = t.ctx, r = mulberry32(seed), i;
    for (i = 0; i < n; i++) {
      var x = Math.floor(r() * RAIN_W), y = Math.floor(r() * RAIN_H), len = 5 + Math.floor(r() * 9), col2 = r() < 0.35 ? hi : col;
      c.globalAlpha = 0.4 + r() * 0.4; c.fillStyle = col2;
      c.fillRect(x, y, 1, len); if (y + len > RAIN_H) c.fillRect(x, y - RAIN_H, 1, len);
    }
    c.globalAlpha = 1;
    return t;
  }
  /* steam: a drifting haze, tiling across the screen */
  function bakeSteam() {
    return alphaSheet(VW, 150, P.steam, function (x, y) {
      var n = pnoise(x, y, 40, VW, 5) * 0.6 + pnoise(x, y, 16, VW, 23) * 0.4;
      var edge = Math.min(1, y / 24) * Math.min(1, (150 - y) / 50);
      return clamp((n - 0.3) * 1.8, 0, 1) * 0.62 * edge;
    });
  }
  /* the shower's glass door, going by in FRONT of everything: two edges
     and a diagonal glare, nearly nothing - glass */
  var GLASS_W = 150, GLASS_PAR = 1.2, GLASS_LOOP = LAP * GLASS_PAR;
  function bakeGlass() {
    var t = alphaSheet(GLASS_W, LANE, '#ffffff', function (x, y) {
      var d = wrap(x + y * 0.55, 190);
      return (d > 40 && d < 58) ? 0.07 : ((d > 66 && d < 71) ? 0.05 : 0.018);
    });
    var c = t.ctx;
    c.globalAlpha = 0.55; rect(c, 0, 0, 1, LANE, '#d8f2e6'); rect(c, GLASS_W - 1, 0, 1, LANE, '#d8f2e6');
    c.globalAlpha = 0.35; rect(c, 1, 0, 1, LANE, '#5f9f8a'); rect(c, GLASS_W - 2, 0, 1, LANE, '#5f9f8a');
    c.globalAlpha = 1;
    return t;
  }
  /* the mirror's light in deep water: a wide soft bloom */
  function bakeBloom(hex) {
    return alphaSheet(240, 180, hex, function (x, y) {
      var dx = (x - 120) / 120, dy = (y - 90) / 90, d = Math.sqrt(dx * dx + dy * dy);
      return d >= 1 ? 0 : 0.34 * (1 - d) * (1 - d);
    });
  }

  /* HOT: the tile sweats - beads standing on it, the big ones running */
  function bakeSweat() {
    var t = makeCanvas(FIXW, LANE), c = t.ctx, r = mulberry32(808), i;
    for (i = 0; i < 520; i++) {
      var x = Math.floor(r() * FIXW), y = Math.floor(r() * (LANE - 6)), big = r() < 0.22;
      c.globalAlpha = 0.5 + r() * 0.4;
      c.fillStyle = '#ffffff'; c.fillRect(x, y, 1, 1);
      if (big) { c.fillRect(x, y + 1, 1, 1); c.globalAlpha = 0.22; c.fillRect(x, y - 3 - Math.floor(r() * 14), 1, 16); c.fillStyle = P.tileDeep; c.globalAlpha = 0.3; c.fillRect(x + 1, y + 1, 1, 1); }
    }
    c.globalAlpha = 1;
    return t;
  }
  /* a puff of steam, three sizes on one sheet */
  function bakePuff() {
    return alphaSheet(24, 24, '#ffffff', function (x, y) {
      var dx = (x - 11.5) / 12, dy = (y - 11.5) / 12, d = Math.sqrt(dx * dx + dy * dy);
      return d >= 1 ? 0 : 0.8 * (1 - d * d);
    });
  }

  /* ============================================================== BUILD */
  function build() {
    if (T.wall) return;
    var k;
    T.wall = bakeWall();
    T.counter = bakeCounter();
    T.refl = bakeReflection();
    T.led = [bakeLed(P.ledCore, P.led, P.ledGlow), bakeLed('#f2fffb', P.ledCyan, P.ledCyanGlow),
             bakeLed('#ffffff', P.ledWhite, P.ledWhiteGlow), bakeLed('#fff6ea', P.ledHot, P.ledHotGlow)];
    T.fog = bakeFog();
    T.word = {};
    for (k in WORDS) T.word[k] = bakeWord(WORDS[k], 1000 + k.length * 37 + k.charCodeAt(0));
    T.lid = bakeLid(); T.cone = bakeCone(); T.ground = bakeFloor();
    T.col = [bakeTowels(false), bakeTowels(true), bakeRolls()];
    T.colHang = [bakePanel(), bakePier()];
    T.capStand = [bakeCapStand(0), bakeCapStand(0), bakeCapStand(2)];
    T.capHang = [bakeCapHang(0), bakeCapHang(1)];
    T.floater = FLOAT.map(function (F, i) { return sprite(F.w, F.h, function (c) { paintFloater(c, i); }); });
    T.drop = DROP.map(function (D, i) {
      return i === 0 ? [sprite(D.w, D.h, function (c) { paintDropKind(c, 0); }, P.dropEdge)]
                     : turns(D.w, D.h, function (c) { paintDropKind(c, i); });
    });
    T.hotTowel = sprite(17, 11, paintHotTowel, P.hotDark);
    T.sliver = sprite(13, 7, paintSliver, '#2c5a1e');
    T.spinRoll = sprite(13, 13, paintSpinRoll, '#2e1a52');
    T.bubble = sprite(13, 13, paintBubble, '#6a4a0c');
    T.boon = bakeBoon();
    T.litter = LITTER.map(function (f, i) { return sprite(i === 0 ? 24 : 20, 5, f, P.floorDeep); });
    T.caust = [bakeCaustics(3), bakeCaustics(41)];
    T.body = bakeBody(0.34, 0.56, P.water, P.waterDeep);
    T.veil = bakeBody(0.10, 0.20, P.water, P.waterDeep);
    T.rain = [bakeRain(7, 70, P.rain, P.rainLit), bakeRain(8, 70, P.rain, P.rainLit)];
    T.mist = bakeRain(9, 26, P.rainShade, P.rain);
    T.steam = bakeSteam();
    T.glass = bakeGlass();
    T.bloom = [bakeBloom(P.led), bakeBloom(P.ledCyan), bakeBloom('#dff6ff'), bakeBloom(P.ledHotGlow)];
    T.sweat = bakeSweat(); T.puff = bakePuff();
  }

  /* ======================================================== THE PROGRAM

     The ladder is the room filling, on a clock from the third pillar
     (PRIME_SCORE), with the CYCLE as the escalation:

                     DRIP  RUN  OVERFLOW  DEEP END        FLUSH
       1             4     7    9         rise + 4 held   5.5      ~37 s
       2 HOT         -     5    8         rise + 3.5      5.5      ~29 s
       3+ SCALDING   -     4    8         rise + 3        5.5      ~27 s

       DRIP      W 0. The taps drip: the bay's drops begin.
       RUN       W -> 18. Every RAIN HEAD on the screen rains, and under it
                 you are heavy. The tap runs, the shower runs.
       OVERFLOW  W -> 78. The basin brims over. FLOATERS ride the surface.
       DEEP END  W -> 218 at 22 px/s, and held: the whole room under water,
                 blue, slow, the little things sinking; the floaters hang
                 under the lid.
       FLUSH     half a second of roar, then W -> 0 at 54 px/s: the surface
                 and all that is on it come down through the lane; a
                 whirlpool over the toilet drags left and makes the water
                 heavy; the room shakes. Then a breath on a dry floor.

     PUNCTUAL TO THE MIRROR, NOT TO THE SECOND. A part is due when its
     length is up, and then the program WAITS UNTIL THE MIRROR IS ON THE
     SCREEN (its left edge between x 110 and 372: wholly in view, with
     ANN seconds of view left) - the room is a lap, the mirror comes round
     every 4.6..7.2 s, so the wait is a second or so, never more than
     WAIT_MAX - and the finger writes the next part's name; ANN seconds
     later the part begins. For the FLUSH the window is tighter (from
     x 215) so that the toilet, 170 px behind the mirror on the wall, is
     coming onto the screen as it goes off. */
  var PRIME_SCORE = 0, DROP_SCORE = 3, ANN = 1.5, WAIT_MAX = 5, W_FULL = LANE;
  var CYC = [
    { word: 'run',   len: { drip: 4, run: 7, over: 9, flush: 5.5 }, hold: 4.0, wRun: 18, wOver: 78,  rise: 22,
      wave: 0,  floatP: 0.72, pair: 0,    rainG: 1.35 },
    { word: 'hot',   len: { drip: 0, run: 5, over: 8, flush: 5.5 }, hold: 3.5, wRun: 26, wOver: 96,  rise: 24,
      wave: 8,  floatP: 0.88, pair: 0.3,  rainG: 1.35 },
    { word: 'scald', len: { drip: 0, run: 4, over: 8, flush: 5.5 }, hold: 3.0, wRun: 30, wOver: 104, rise: 24,
      wave: 13, floatP: 0.96, pair: 0.6,  rainG: 1.6 }
  ];
  var NEXT = { off: 'drip', drip: 'run', run: 'over', over: 'deep', deep: 'flush', flush: 'run' };
  var FLUSH_RATE = 54, FLUSH_WIND = 0.5;
  function cycOf(n) { return CYC[Math.min(n, CYC.length) - 1]; }

  /* THE MEDIA, as multipliers on the doodad's own flight (ledger.phys):
     under water a stroke lifts ~39 px in 0.37 s and he sinks at 164 px/s
     at most; under a rain head a flap lifts 26 px instead of 48. */
  var WATER = { g: 0.38, flap: 0.72, vmax: 0.30, drag: 2.0 };
  var RAIN_FLAP = 0.85;
  var VORT_REACH = 150, VORT_DRIFT = 34, VORT_G = 1.3, FLUSH_DRIFT = 10;
  var SINK = 55;                              /* a little thing's speed down through water */

  var tallyNow = {};
  function resetTally() {
    tallyNow = { time: 0, phaseT: { off: 0, drip: 0, run: 0, over: 0, deep: 0, flush: 0 },
                 primeAt: -1, overAt: -1, deepAt: -1, fullAt: -1, flushAt: -1, flushes: 0, cycle: 1,
                 waits: 0, waitT: 0, forced: 0,
                 floatersAsked: 0, floatersBorn: 0, flotsam: 0, floatersLanded: 0, floatersBoiled: 0, floaterNear: 0,
                 rainHeads: 0, rainT: 0, swimT: 0, plunges: 0, breaches: 0, vortT: 0,
                 drops: 0, sinkers: 0, gold: 0 };
  }
  resetTally();

  function freshState() {
    return { cycle: 1, phase: 'off', t: 0, clock: 0, W: 0, full: 0,
             ann: -1, next: '', word: '', old: '', wordT: 9, sq: 0,
             fog: 0, led: 0, wet: 0,
             waveA: 0, waveX: 0, rainOn: 0, tap: 0, brim: 0, steam: 0, steamX: 0, bloom: 0,
             vort: 0, vortX: -999, rumbleT: 0, landed: false, flotT: 0, gulpT: -1, roarT: 0, dark: 0, sweat: 0, sorry: -1, saidSorry: false,
             sub: 0, underT: 0, rainCryT: 0, plinkT: 0, oops: false,
             saidOver: false, saidDeep: false, saidScald: false,
             warnA: '', warnB: '', warnWait: 0, cryNext: '' };
  }
  var REST = freshState(); REST.tap = 0.12;                    /* what the draws see when no run has stepped yet */
  var view = { run: null, scroll: 0, force: null };
  function stateOf(run) { return run && run.ledger && run.ledger.bath ? run.ledger.bath : REST; }

  /* the banners queue two deep so one never cuts another short (the
     Dishwasher's), and a second cry in a frame waits for the next */
  function say(S, key) { if (!S.warnA) S.warnA = key; else if (!S.warnB && S.warnA !== key) S.warnB = key; }
  function stepWarn(dt, L, S) {
    if (S.warnWait > 0) { S.warnWait -= dt; return; }
    if (!S.warnA) return;
    L.warn = S.warnA; S.warnA = S.warnB; S.warnB = ''; S.warnWait = 2.7;
  }
  function cry(L, S, name) { if (!L.cry) L.cry = name; else if (!S.cryNext) S.cryNext = name; }

  /* where a thing on the wall is on the screen now */
  function fixX(scroll, lx) { var x = lx - wrap(scroll * PAR, FIXW); return x < -150 ? x + FIXW : x; }

  /* THE SURFACE's row at screen x. Flat in the first cycle but for a
     ripple; from HOT on a travelling swell; in the flush a dimple over
     the toilet. No water at all answers a row far under the floor, so
     "is it under the surface" is one comparison everywhere. */
  function surfaceAt(S, x) {
    var W = S.W;
    if (W < 0.5) return FLOOR + 60;
    var y = FLOOR - W;
    var A = S.waveA * clamp(W / 30, 0, 1) * clamp((W_FULL - W + 4) / 26, 0, 1);
    if (A > 0.05) y += A * Math.sin((x + S.waveX) * TAU / 170) + A * 0.3 * Math.sin((x + S.waveX * 1.6) * TAU / 67);
    if (S.vort > 0.01) {
      /* the flush: the whole surface leans into the hole, and the hole is a cone */
      var d = (x - S.vortX) / 54;
      y += S.vort * (Math.min(74, W * 0.62) * Math.exp(-d * d) - 9 * clamp(Math.abs(x - S.vortX) / 260, 0, 1));
    }
    return y;
  }

  function wordFor(phase, cycle) { return phase === 'run' ? cycOf(cycle).word : phase; }

  function enter(S, L, run, phase) {
    if (S.phase === 'flush') { S.cycle++; tallyNow.cycle = S.cycle; }
    S.phase = phase; S.t = 0; S.full = 0;
    S.warnWait = Math.max(S.warnWait, 1.0);        /* the mirror's word first, then the banner */
    var T0 = run.time || 0;
    if (phase === 'drip') { tallyNow.primeAt = T0; }
    else if (phase === 'run') {
      cry(L, S, 'bath.tap');
      if (S.cycle === 1) say(S, 'run');
      else if (S.cycle === 2) say(S, 'hot');
      else if (!S.saidScald) { S.saidScald = true; say(S, 'scald'); }
      S.led = 0;
    } else if (phase === 'over') {
      if (!S.saidOver) { S.saidOver = true; say(S, 'over'); }
      if (tallyNow.overAt < 0) tallyNow.overAt = T0;
      S.led = 1; cry(L, S, 'bath.pour');
    } else if (phase === 'deep') {
      if (!S.saidDeep) { S.saidDeep = true; say(S, 'deep'); }
      if (tallyNow.deepAt < 0) tallyNow.deepAt = T0;
      S.led = 0; cry(L, S, 'bath.under');
    } else if (phase === 'flush') {
      say(S, 'flush'); cry(L, S, 'bath.flush');
      L.shake = 3.6; S.landed = false; S.rumbleT = 0.3; S.roarT = 1.2; S.gulpT = -1;
      if (tallyNow.flushAt < 0) tallyNow.flushAt = T0;
      tallyNow.flushes++;
    }
  }

  function stepProgram(dt, run, L, S) {
    if (S.cryNext && !L.cry) { L.cry = S.cryNext; S.cryNext = ''; }
    var cy = cycOf(S.cycle), sp = run.speed || 0;
    if (S.phase !== 'off' || (run.score || 0) >= PRIME_SCORE) {
      S.t += dt;
      if (S.ann < 0) {
        /* is the next part due? the DEEP END is due when it has been held */
        var due = S.phase === 'off' ? true
                : (S.phase === 'deep' ? S.full >= cy.hold - ANN
                : (S.t >= cy.len[S.phase] - ANN && (S.phase !== 'drip' || (run.score || 0) >= DROP_SCORE)));
        if (due) {
          var nx = NEXT[S.phase], mx = fixX(run.scroll || 0, MIR_X);
          var inView = mx >= (nx === 'flush' ? 215 : 110) && mx <= 372;
          S.sq += dt;
          if (inView || S.sq >= WAIT_MAX) {
            if (!inView) tallyNow.forced++;
            tallyNow.waits++; tallyNow.waitT += S.sq;
            S.ann = 0; S.sq = 0; S.next = nx;
            S.old = S.word; S.word = wordFor(nx, S.phase === 'flush' ? S.cycle + 1 : S.cycle); S.wordT = 0;
            cry(L, S, 'bath.squeak');
          }
        }
      } else {
        S.ann += dt;
        /* the finger squeaks again at each stroke's turn */
        if (S.ann < 0.9 && Math.floor(S.ann / 0.3) !== Math.floor((S.ann - dt) / 0.3)) cry(L, S, 'bath.squeak');
        if (S.ann >= ANN) { S.ann = -1; enter(S, L, run, S.next); cy = cycOf(S.cycle); }
      }
    }
    S.wordT += dt;

    /* THE WATER. It moves only in a named part and never rises faster
       than 24 px/s; it leaves at the flush's 54. */
    var ph = S.phase, target = 0, rate = 30;
    if (ph === 'run') { target = cy.wRun; rate = cy.wRun / (cy.len.run * 0.8); }
    else if (ph === 'over') { target = cy.wOver; rate = (cy.wOver - cy.wRun) / (cy.len.over - 1); }
    else if (ph === 'deep') { target = W_FULL; rate = cy.rise; }
    else if (ph === 'flush') { target = S.t >= FLUSH_WIND ? 0 : S.W; rate = S.W < 34 ? 150 : FLUSH_RATE; }   /* the last of it goes in one gulp */
    S.W = approach(S.W, target, rate * dt);
    if (ph === 'deep' && S.W >= W_FULL) {
      if (S.full === 0 && tallyNow.fullAt < 0) tallyNow.fullAt = run.time || 0;
      S.full += dt;
    }

    /* the dials the drawing and the media read, all eased */
    var wet = ph === 'run' || ph === 'over' || ph === 'deep';
    S.rainOn = approach(S.rainOn, wet ? 1 : 0, dt * 1.4);
    S.tap = approach(S.tap, wet ? 1 : (ph === 'drip' || ph === 'off' ? 0.12 : 0), dt * 1.2);
    S.brim = approach(S.brim, ph === 'over' || ph === 'deep' ? 1 : 0, dt * 0.8);
    S.wet = approach(S.wet, ph === 'off' || ph === 'drip' ? S.wet : 1, dt * 0.5);
    S.waveA = approach(S.waveA, ph === 'over' || ph === 'deep' ? cy.wave : (ph === 'flush' ? Math.max(cy.wave, 7) + 4 : 0), dt * 6);
    S.waveX += (sp + 46) * dt;
    S.steam = approach(S.steam, S.cycle >= 2 && wet ? 1 : 0, dt * 0.5);
    S.steamX += (sp * 0.4 + 10) * dt;
    S.bloom = approach(S.bloom, S.W > 150 ? 1 : 0, dt * 0.6);
    /* THE DEEP END'S ONE EVENT: held at full, the room's lights go out and
       there is only the mirror */
    S.dark = approach(S.dark, ph === 'deep' && S.full > 0.4 ? 1 : 0, dt * (ph === 'deep' ? 1.1 : 2.5));
    S.sweat = approach(S.sweat, S.cycle >= 2 ? 1 : (ph === 'over' || ph === 'deep' ? 0.3 : S.sweat), dt * 0.4);
    /* the fog comes with the first drip, and the flush shakes it off */
    /* after the first SCALDING flush the finger has something to say */
    if (ph === 'flush' && S.cycle >= 3 && !S.saidSorry && S.t > 3.2 && S.ann < 0) { S.saidSorry = true; S.sorry = 0; S.old = S.word; S.word = 'sorry'; S.wordT = 0; cry(L, S, 'bath.squeak'); }
    if (S.sorry >= 0) { S.sorry += dt; if (S.sorry > 2.4 || ph !== 'flush') S.sorry = -1; }
    var wipe = ph === 'flush' && S.t > 2.5 && S.ann < 0 && S.sorry < 0;
    S.fog = approach(S.fog, ph === 'off' && S.ann < 0 ? 0 : (wipe ? 0 : (S.cycle >= 2 ? 1 : 0.92)), dt * (ph === 'flush' ? 0.7 : 1.6));
    if (wipe && S.fog < 0.05) { S.word = ''; S.old = ''; }

    /* THE FLUSH's own business */
    if (ph === 'flush') {
      var going = S.W > 0.5;
      S.vortX = fixX(run.scroll || 0, TOI_X);
      S.vort = approach(S.vort, going && S.t >= FLUSH_WIND * 0.5 ? clamp(S.W / 40, 0, 1) : 0, dt * 2.2);
      if (going) {
        S.rumbleT -= dt;
        /* it shakes all the way down, and harder as it goes */
        if (S.rumbleT <= 0) { S.rumbleT = 0.3; L.shake = Math.max(L.shake || 0, 1.4 + 2.0 * (1 - S.W / W_FULL)); }
        S.roarT -= dt;
        if (S.roarT <= 0) { S.roarT = 1.1; cry(L, S, 'bath.roar'); }
      } else if (!S.landed) {
        /* THE GULP: the last of it gone at once, and the pan spits */
        S.landed = true; S.gulpT = 0; cry(L, S, 'bath.gulp'); L.shake = Math.max(L.shake || 0, 4.6);
      }
      if (S.gulpT >= 0) S.gulpT += dt;
    } else S.vort = approach(S.vort, 0, dt * 3);
    /* the sky is held for the breath after the water has gone */
    L.holdDrops = ph === 'flush' && S.t > 2.2;
  }

  /* THE DOODAD'S MEDIUM, every frame: how far under he is (0 clear of the
     water, 1 wholly in it, blended over his own height), whether a rain
     head is on him, whether the whirlpool has him. */
  function stepSwim(dt, obstacles, run, L, S) {
    var ph = L.phys || (L.phys = { g: 1, flap: 1, vmax: 1, drag: 0 });
    var px = run.px, py = run.py, hr = run.hr || 11;
    if (px === undefined || run.under) { ph.g = 1; ph.flap = 1; ph.vmax = 1; ph.drag = 0; L.drift = 0; return; }
    var cy = cycOf(S.cycle), sy = surfaceAt(S, px), i;
    var k = clamp((py - sy) / (2 * hr) + 0.5, 0, 1);
    var rn = 0;
    for (i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type !== 'pillar' || !(ob.rain > 0.05)) continue;
      if (Math.abs(px - (ob.x + 17)) < RAIN_W / 2 + hr * 0.5 && py > ob.gapY - 6) rn = Math.max(rn, ob.rain);
    }
    rn *= 1 - k;
    var v = 0;
    if (S.vort > 0.01) v = S.vort * clamp(1 - Math.abs(px - S.vortX) / VORT_REACH, 0, 1) * k;
    ph.g = lerp(1, WATER.g, k) * (1 + (cy.rainG - 1) * rn) * (1 + VORT_G * v);
    ph.flap = lerp(1, WATER.flap, k) * (1 - (1 - RAIN_FLAP) * rn);
    ph.vmax = lerp(1, WATER.vmax + 0.3 * v, k);
    ph.drag = WATER.drag * k;
    L.drift = VORT_DRIFT * v + (S.phase === 'flush' ? FLUSH_DRIFT * S.vort * k : 0);

    /* the plunge and the breach: a ring on the surface, and a sound */
    var was = S.sub >= 0.5, is = k >= 0.5;
    if (was !== is && S.W > 8 && !run.grace) {
      if (is) { tallyNow.plunges++; if (Math.abs(run.pvy || 0) > 60) cry(L, S, 'bath.plunge'); }
      else { tallyNow.breaches++; cry(L, S, 'bath.breach'); }
      ring(L, S, px + (run.scroll || 0));
    }
    S.sub = k;
    if (k > 0.9) {
      tallyNow.swimT += dt;
      S.underT -= dt;
      if (S.underT <= 0) { S.underT = 2.6; cry(L, S, 'bath.bloop'); }
    } else S.underT = 0.8;
    if (rn > 0.5) {
      tallyNow.rainT += dt;
      S.rainCryT -= dt;
      if (S.rainCryT <= 0) { S.rainCryT = 0.9; cry(L, S, 'bath.rain'); }
    } else S.rainCryT = 0;
    if (v > 0.2) tallyNow.vortT += dt;
  }
  /* a ring on the surface at a world x, [x, born] pairs, the old ones let go */
  function ring(L, S, wx) {
    var R = L.rings || [], out = [], i;
    for (i = 0; i < R.length; i += 2) if (S.clock - R[i + 1] < 0.8) out.push(R[i], R[i + 1]);
    out.push(wx, S.clock);
    L.rings = out;
  }

  /* THE RAIN HEADS and THE FLOATERS, every frame. A head rains while the
     program says so, it is on the screen, and the surface is still under
     it; its rain grows over 0.7 s, so no gap turns heavy that was not
     seen raining first. A floater is decided as it comes onto the screen:
     it is there if there is water for it to float in. From then on it is
     where the surface is, and it never leaves it. */
  function stepThings(dt, obstacles, run, L, S) {
    var i, thud = false;
    for (i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type === 'pillar') {
        if (ob.vt !== 0 || ob.rain === undefined) continue;
        var want = ob.x < VW - 6 && S.rainOn > 0 && surfaceAt(S, ob.x + 17) > ob.gapY + 10 ? S.rainOn : 0;
        if (want > 0 && ob.rain === 0) tallyNow.rainHeads++;
        ob.rain = approach(ob.rain, want, dt / 0.7);
      } else if (ob.fl) {
        if (ob.on === 0) {
          if (ob.x > VW + 14) continue;
          var okPh = S.phase === 'over' || S.phase === 'deep' || (S.phase === 'flush' && S.W > 50);
          if (okPh && S.W >= 14) { ob.on = 1; tallyNow.floatersBorn++; }
          else { ob.on = -1; ob.gone = true; continue; }
        }
        if (ob.on !== 1) continue;
        var F = FLOAT[ob.kind], cx = ob.x + 15;
        /* the flush drags everything that floats toward the pan */
        if (S.vort > 0.05 && Math.abs(S.vortX - cx) > 12) ob.x += (S.vortX > cx ? 1 : -1) * SUCK * S.vort * dt;
        ob.fy = Math.min(surfaceAt(S, cx) + Math.sin(S.clock * 2.6 + ob.ph) * 1.6, FLOOR - F.sub);
        if (ob.n > 1) ob.fy2 = Math.min(surfaceAt(S, cx + PAIR_DX) + Math.sin(S.clock * 2.6 + ob.ph + 2) * 1.6, FLOOR - FLOAT[ob.kind2].sub);
        if (!ob.down && S.W < 1) { ob.down = true; thud = true; tallyNow.floatersLanded++; }
        if (ob.boil > 0) { ob.boil += dt; if (ob.boil > 0.5) ob.gone = true; }
        else if (run.hot && run.px !== undefined && !run.under) {
          /* THE HEAT BOILS IT: a hot doodad about to touch one turns it to steam */
          var bx = scratch; bx.length = 0; floaterRects(ob, bx);
          for (var j = 0; j < bx.length; j++) {
            if (circleHitsRect(run.px, run.py, (run.hr || 11) + 12, bx[j][0], bx[j][1], bx[j][2], bx[j][3])) {
              ob.boil = 0.001; tallyNow.floatersBoiled++; cry(L, S, 'bath.boil'); break;
            }
          }
        }
        if (run.px !== undefined && Math.abs(cx - run.px) < 6 && Math.abs(ob.fy - run.py) < 40) tallyNow.floaterNear++;
      }
    }
    if (thud) cry(L, S, 'bath.thud');
    /* THE FLUSH BRINGS FLOTSAM: while the surface is coming down, more of
       what floats comes in on it from the right - never within 50 px of
       the last, never within 24 px of a cap - so the line that sweeps the lane
       is a line with things on it, and holes between them */
    if (S.phase === 'flush' && S.W > 50) {
      S.flotT -= dt;
      if (S.flotT <= 0) {
        S.flotT = FLOT_EVERY[Math.min(S.cycle, 3) - 1];
        var clear = true;
        for (i = 0; i < obstacles.length; i++) {
          var o = obstacles[i];
          if ((o.fl && o.on >= 0 && o.x > VW - 66 && o.x < VW + 96) || (o.type === 'pillar' && o.x > VW - 46 && o.x < VW + 62)) { clear = false; break; }
        }
        if (clear) {
          run.born.push({ type: 'spike', side: 'ceil', fl: true, x: VW + 16, w: 30,
                          kind: hash(Math.floor(S.clock * 997) + tallyNow.flotsam * 31) % FLOAT.length, kind2: 0, n: 1, on: 1,
                          fy: surfaceAt(S, VW + 31), fy2: FLOOR + 60, ph: rand(0, TAU), boil: 0, down: false,
                          seed: randInt(1, 100000), spikes: [] });
          tallyNow.flotsam++; tallyNow.floatersBorn++;
        } else S.flotT = 0.15;
      }
    } else S.flotT = 0.2;
  }
  var FLOT_EVERY = [0.6, 0.5, 0.42];
  var scratch = [], SUCK = 26;

  function stepWorld(dt, obstacles, run) {
    var L = run.ledger;
    if (!L) return;
    if (!L.bath) { L.bath = freshState(); L.rings = []; L.goldGap = 3; resetTally(); }
    var S = L.bath;
    if (view.force) {
      var f = view.force; view.force = null;
      S.phase = f.phase; S.cycle = f.cycle || 1; S.t = f.t || 0; S.ann = -1;
      if (f.W !== undefined) S.W = f.W;
      S.word = wordFor(f.phase, S.cycle); S.wordT = 9; S.fog = 0.92;
    }
    S.clock += dt;
    tallyNow.time = run.time || 0;
    tallyNow.phaseT[S.phase] += dt;
    stepProgram(dt, run, L, S);
    stepThings(dt, obstacles, run, L, S);
    stepSwim(dt, obstacles, run, L, S);
    stepWarn(dt, L, S);
    tallyNow.phase = S.phase; tallyNow.W = S.W; tallyNow.sub = S.sub; tallyNow.rain = L.phys ? L.phys.flap : 1;
  }

  /* around the run: when it ends with the mirror fogged, the finger has
     one more thing to say */
  function stepScreen(dt, state, run) {
    var S = run && run.ledger && run.ledger.bath;
    if (!S) return;
    if ((state === 'dying' || state === 'dead')) {
      if (!S.oops && S.fog > 0.4) { S.oops = true; S.old = S.word; S.word = 'oops'; S.wordT = 0; }
      S.wordT += dt; S.clock += dt;
    }
  }

  /* ============================================================ DRAWING */

  /* the water's outline as a clip: the surface, sampled every 8 px, down
     to the floor */
  function waterPath(ctx, S) {
    ctx.beginPath();
    ctx.moveTo(0, FLOOR);
    for (var x = 0; x <= VW; x += 8) ctx.lineTo(x, Math.max(CEIL, Math.round(surfaceAt(S, x))));
    ctx.lineTo(VW, FLOOR);
    ctx.closePath();
  }
  /* a column of falling water out of a tiling sheet, rows y0..y1 */
  function fallCol(ctx, tile, x, y0, y1, off, w) {
    var y = y0, o = Math.floor(wrap(-off, RAIN_H));
    w = w || RAIN_W;
    while (y < y1) {
      var sy = wrap(y - y0 + o, RAIN_H), s = Math.min(RAIN_H - sy, y1 - y);
      ctx.drawImage(tile, 0, sy, w, s, x, y, w, s);
      y += s;
    }
  }

  /* THE BAND'S COLOUR: blue; cyan for the overflow; from HOT on WHITE-HOT,
     and in SCALDING a white that has gone warm. The flush strobes it. */
  function ledOf(S) {
    var base = S.cycle >= 3 ? 3 : (S.cycle === 2 ? 2 : (S.phase === 'over' ? 1 : 0));
    if (S.phase === 'flush' && S.W > 0.5) return (Math.floor(S.clock * 5) & 1) ? 2 : (base === 2 ? 0 : base);
    return base;
  }
  function drawMirror(ctx, x, y, S) {
    x = Math.round(x);
    if (x > VW + GLOW_R || x + MIR_W < -GLOW_R) return;
    var a0 = ctx.globalAlpha, i;
    /* what it reflects goes by at its own pace */
    var rx = Math.round(clamp(60 + (x - 190) * 0.22, 0, REFL_W - MIR_W));
    ctx.drawImage(T.refl.canvas, rx, 0, MIR_W, MIR_H, x, y, MIR_W, MIR_H);
    /* and it reflects YOU, going by: smaller, as far behind the glass as
       you are in front of it - until the fog takes it */
    var rn = view.run;
    if (rn && rn.px !== undefined && S.fog < 0.6 && S.W < LANE - MIR_Y - MIR_H) {
      var qx = Math.round(x + MIR_W / 2 + (rn.px - x - MIR_W / 2) * 0.62), qy = Math.round(y + MIR_H / 2 + (rn.py - y - MIR_H / 2) * 0.62);
      var m = BAND_IN + BAND_W + 5;
      if (qx > x + m && qx < x + MIR_W - m && qy > y + m && qy < y + MIR_H - m) {
        ctx.globalAlpha = a0 * 0.5 * (1 - S.fog / 0.6);
        oval(ctx, qx, qy, 6, 6, P.reflDark); oval(ctx, qx, qy, 5, 5, '#8a5a34'); oval(ctx, qx - 1, qy - 1, 3, 3, '#a8733f');
        dot(ctx, qx + 3, qy - 2, P.outline); rect(ctx, qx + 5, qy - 1, 2, 1, '#e0b060');
        ctx.globalAlpha = a0;
      }
    }
    if (S.fog > 0.01) {
      ctx.globalAlpha = a0 * S.fog;
      ctx.drawImage(T.fog.canvas, x, y);
      if (S.cycle >= 2) { ctx.globalAlpha = a0 * S.fog * 0.6; ctx.drawImage(T.fog.canvas, x, y); ctx.globalAlpha = a0 * S.fog; }   /* HOT: fogged right over */
      var wx = x + BAND_IN + BAND_W + 2, wy = y + BAND_IN + BAND_W + 1;
      /* the last word heals over as the new one is written */
      var old = T.word[S.old];
      if (old && S.wordT < 0.6) {
        ctx.globalAlpha = a0 * S.fog * (1 - S.wordT / 0.6) * 0.8;
        ctx.drawImage(old.sheet.canvas, wx, wy);
      }
      var wd = T.word[S.word];
      if (wd) {
        var k = clamp(S.wordT / 0.9, 0, 1), cw = Math.round(WORD_W * k);
        ctx.globalAlpha = a0 * S.fog;
        if (cw > 0) ctx.drawImage(wd.sheet.canvas, 0, 0, cw, WORD_H, wx, wy, cw, WORD_H);
        ctx.fillStyle = P.fogDrip;
        for (i = 0; i < wd.drips.length; i++) {
          var d = wd.drips[i];
          if (d[0] >= cw) continue;
          var len = Math.min(d[2], Math.floor((S.wordT - 0.9 * d[0] / WORD_W - 0.3 - d[3] * 2.5) * 4));
          if (len > 0) ctx.fillRect(wx + d[0], wy + d[1], 1, len);
        }
      }
      ctx.globalAlpha = a0;
    }
    ctx.drawImage(T.led[ledOf(S)].canvas, x - GLOW_R, y - GLOW_R);
    /* before anything has happened it breathes */
    if (S.phase === 'off' || S.phase === 'drip') {
      ctx.globalAlpha = a0 * 0.3 * (0.5 + 0.5 * Math.sin(S.clock * 2.4));
      ctx.drawImage(T.led[0].canvas, x - GLOW_R, y - GLOW_R);
      ctx.globalAlpha = a0;
    }
  }

  /* THE WHIRLPOOL. The whole body of water wheels round the pan: three
     arms of foam spiralling in across the full width of the frame, the
     small stuff of the room going round with them (paper, flecks -
     nothing with an edge: what can hurt is on the surface, outlined), and
     in the middle the dark cone from the hole in the surface down to the
     bowl. `front` is the thin pass over the lane's things. */
  function drawWhirl(ctx, S, front) {
    var x0 = S.vortX, a0 = ctx.globalAlpha, v = S.vort, i, j;
    var top = surfaceAt(S, x0), bot = CEIL + BOWL_Y + 4, yc = (Math.min(top, bot - 10) + bot) / 2 + 6;
    var RX = 330, RY = Math.max(16, S.W * 0.6);
    for (j = 0; j < 3; j++) for (i = 2; i < 40; i++) {
      var u = i / 40, th = j * TAU / 3 + u * 6.2 - S.clock * 4.6;
      var x = x0 + Math.cos(th) * u * RX, y = yc + Math.sin(th) * u * RY - (1 - u) * 6;
      if (x < -12 || x > VW + 12) continue;
      ctx.globalAlpha = a0 * v * (front ? 0.45 : 0.9) * (1 - u * 0.45);
      var w = Math.round(4 + u * 13);
      rect(ctx, Math.round(x - w / 2), Math.round(y), w, front ? 1 : 3, (i + j) % 3 ? P.foam : P.waterLine);
      if (!front) rect(ctx, Math.round(x - w / 2), Math.round(y) + 3, w, 1, P.waterDark);
    }
    if (front) { ctx.globalAlpha = a0; return; }
    /* what the water carries, going round and in */
    for (i = 0; i < 46; i++) {
      var h = hash(i * 613 + 5), p = wrap(S.clock * (0.22 + (h % 7) * 0.02) + (h >>> 8) % 100 / 100, 1);
      var r = 1 - p * p, t2 = (h >>> 4) % 628 / 100 - S.clock * (1.6 + 3.2 * p);
      var dx = x0 + Math.cos(t2) * r * RX * 0.9, dy = yc + Math.sin(t2) * r * RY * 0.9;
      if (dx < -6 || dx > VW + 6) continue;
      ctx.globalAlpha = a0 * v * 0.75;
      rect(ctx, Math.round(dx), Math.round(dy), 2 + (h >>> 16) % 3, 1 + (h >>> 19) % 2, (h >>> 21) % 3 ? P.paper : P.towelBand);
    }
    /* the cone */
    if (bot - top > 6) for (var y2 = Math.round(top); y2 < bot; y2 += 2) {
      var k = (y2 - top) / (bot - top), hw = lerp(34, 5, Math.pow(k, 0.5)) * v + 1;
      var tw = Math.sin(S.clock * 9 - y2 * 0.16) * (1 + (1 - k) * 6);
      ctx.globalAlpha = a0 * 0.42 * v;
      rect(ctx, Math.round(x0 + tw - hw), y2, Math.round(hw * 2), 2, P.waterDark);
      ctx.globalAlpha = a0 * 0.7 * v;
      rect(ctx, Math.round(x0 + tw - hw), y2, 3, 2, P.foam);
      rect(ctx, Math.round(x0 + tw + hw - 2), y2, 2, 2, P.waterLine);
      rect(ctx, Math.round(x0 + tw + hw * Math.cos(S.clock * 12 + y2 * 0.3)), y2, 3, 1, '#ffffff');
    }
    ctx.globalAlpha = a0;
  }

  function drawBackdrop(ctx, scroll, obstacles, run) {
    view.run = run || null; view.scroll = scroll;
    var S = stateOf(run), a0 = ctx.globalAlpha, off = wrap(scroll * PAR, FIXW), n, i;
    tileX(ctx, T.wall.canvas, scroll * PAR, CEIL);
    /* the house's evening light, at the bathroom's brighter cans; the
       mirror's blue goes on after it and stays the room's own */
    if (HallBath.warmLight) HallBath.warmLight(ctx, 0.6);
    /* HOT: the tile sweats, and the top of the room whites out */
    if (S.sweat > 0.02) {
      ctx.globalAlpha = a0 * S.sweat * 0.85;
      tileX(ctx, T.sweat.canvas, scroll * PAR, CEIL);
      ctx.globalAlpha = a0;
    }
    if (S.steam > 0.02) for (i = 0; i < 6; i++) Tint.rect(ctx, 0, CEIL + i * 11, VW, 11, '#ffffff', S.steam * (S.cycle >= 3 ? 5.5 : 4) * (1 - i / 6));
    /* the flush: the lights flicker */
    if (S.vort > 0.3 && (hash(Math.floor(S.clock * 8)) & 3) === 0) Tint.rect(ctx, 0, CEIL, VW, LANE, P.void, 2.5);
    for (n = 0; n < 2; n++) {
      var bx = Math.round(-off + n * FIXW);
      /* the shower running behind its glass */
      if (S.tap > 0.02 && bx + PANEL_X > -30 && bx + PANEL_X < VW + 30) {
        ctx.globalAlpha = a0 * 0.75 * S.tap;
        fallCol(ctx, T.mist.canvas, bx + PANEL_X - 13, CEIL + 41, Math.min(FLOOR, Math.round(FLOOR - S.W)), S.clock * 190, 26);
        ctx.globalAlpha = a0;
      }
      if (bx + VAN_X < VW + 20 && bx + VAN_X + VAN_W > -30) {
        drawMirror(ctx, bx + MIR_X, CEIL + MIR_Y, S);
        /* the basin brims over and comes down the cabinet's front */
        if (S.brim > 0.02) {
          var by0 = CEIL + SLAB_Y + 1, by1 = Math.min(Math.round(FLOOR - S.W), Math.round(by0 + (FLOOR - by0) * Math.min(1, S.brim * 1.6)));
          ctx.globalAlpha = a0 * 0.9;
          if (by1 > by0) fallCol(ctx, T.rain[1].canvas, bx + BASIN_X - 24, by0, by1, S.clock * 150, 44);
          ctx.globalAlpha = a0 * 0.16; rect(ctx, bx + BASIN_X - 24, by0, 44, by1 - by0, P.rain);
          ctx.globalAlpha = a0; if (by1 > by0) rect(ctx, bx + BASIN_X - 25, by0 - 1, 46, 2, P.foam);
        }
        ctx.drawImage(T.counter.canvas, bx + VAN_X + 1, CEIL + SLAB_Y - CT_H);
        /* the tap: a drip, then a stream */
        if (S.tap > 0.02) {
          var tx = bx + BASIN_X - 1, ty = CEIL + SLAB_Y - 10;
          if (S.tap < 0.3) { if (wrap(S.clock, 0.8) < 0.5) rect(ctx, tx, ty + Math.round(wrap(S.clock, 0.8) * 16), 1, 2, P.dropBody); }
          else { rect(ctx, tx, ty, 2, 10, P.rain); rect(ctx, tx, ty + Math.floor(wrap(S.clock * 30, 8)), 1, 3, '#ffffff'); }
        }
      }
    }
    /* HOT: the steam hangs over the water, behind everything in the lane */
    if (S.steam > 0.02) {
      var sTop = Math.max(CEIL, Math.round(FLOOR - S.W - 150)), sH = Math.round(FLOOR - S.W) - sTop;
      if (sH > 4) {
        ctx.globalAlpha = a0 * S.steam;
        var sx = -Math.round(wrap(S.steamX, VW));
        ctx.drawImage(T.steam.canvas, 0, 150 - sH, VW, sH, sx, sTop, VW, sH);
        ctx.drawImage(T.steam.canvas, 0, 150 - sH, VW, sH, sx + VW, sTop, VW, sH);
        ctx.globalAlpha = a0;
      }
    }
    /* and it comes off the whole surface in puffs: more of them, and
       bigger, when it is SCALDING */
    if (S.steam > 0.02 && S.W > 6 && S.W < W_FULL - 20) {
      var np = S.cycle >= 3 ? 30 : 16;
      for (i = 0; i < np; i++) {
        var hp = hash(i * 331 + 77), up = wrap(S.clock * (0.34 + (hp % 5) * 0.05) + (hp >>> 8) % 100 / 100, 1);
        var pxx = wrap((hp >>> 3) % 640 - scroll * 0.9, 640) - 80, sz = Math.round((S.cycle >= 3 ? 14 : 9) + up * 22);
        var pyy = surfaceAt(S, pxx) - 4 - up * (S.cycle >= 3 ? 74 : 52) - sz / 2;
        if (pyy < CEIL - 4) continue;
        ctx.globalAlpha = a0 * S.steam * Math.min(1, (1 - up) * 1.6);
        ctx.drawImage(T.puff.canvas, 0, 0, 24, 24, Math.round(pxx - sz / 2 + Math.sin(S.clock + i) * 4), Math.round(pyy), sz, sz);
      }
      ctx.globalAlpha = a0;
    }
    /* THE WATER'S BODY, behind the pillars */
    if (S.W >= 0.5) {
      var y0 = Math.round(FLOOR - S.W - 18);
      ctx.save();
      waterPath(ctx, S); ctx.clip();
      ctx.drawImage(T.body.canvas, 0, 0, 4, LANE + 20, 0, y0, VW, LANE + 20);
      if (S.W > 150) Tint.rect(ctx, 0, CEIL, VW, LANE, P.waterDark, (S.W - 150) / 68 * 3);
      if (S.steam > 0.02) Tint.rect(ctx, 0, CEIL, VW, LANE, '#eaf6f2', S.steam * (S.cycle >= 3 ? 2.6 : 1.7));    /* hot water is milky */
      if (S.dark > 0.02) Tint.rect(ctx, 0, CEIL, VW, LANE, P.void, S.dark * 7);                                  /* lights out */
      /* the caustic net, two sheets sliding across each other */
      for (i = 0; i < 2; i++) {
        var co = wrap(scroll * PAR * 0.9 + S.clock * (i ? -9 : 14), CAU_W), cyy;
        ctx.globalAlpha = a0 * (i ? 0.7 : 1);
        cyy = Math.max(CEIL - 10, y0 + 14) + i * 9;
        for (var cx = -co; cx < VW; cx += CAU_W) ctx.drawImage(T.caust[i].canvas, Math.round(cx), cyy);
      }
      ctx.globalAlpha = a0;
      if (S.vort > 0.02) drawWhirl(ctx, S, false);
      ctx.restore();
      ctx.globalAlpha = a0;
      /* the far edge of the surface */
      ctx.globalAlpha = a0 * 0.55;
      for (i = 0; i < VW; i += 4) { var fy = Math.round(surfaceAt(S, i + 2)) - 2; if (fy >= CEIL) rect(ctx, i, fy, 4, 2, P.waterLit); }
      ctx.globalAlpha = a0;
      /* the mirror's light comes through the water */
      if (S.W > LANE - MIR_Y - MIR_H) {
        var mx = Math.round(fixX(scroll, MIR_X));
        if (mx < VW + 120 && mx > -MIR_W - 120) {
          var li = ledOf(S);
          if (S.bloom > 0.02) { ctx.globalAlpha = a0 * S.bloom; ctx.drawImage(T.bloom[li].canvas, mx + MIR_W / 2 - 120, CEIL + MIR_Y + MIR_H / 2 - 90); }
          ctx.globalAlpha = a0 * 0.6;
          ctx.drawImage(T.led[li].canvas, mx - GLOW_R, CEIL + MIR_Y - GLOW_R);
          ctx.globalAlpha = a0;
        }
      }
    }
  }

  /* THE GULP: the pan spits what it could not swallow */
  function drawGulp(ctx, S) {
    if (S.gulpT < 0 || S.gulpT > 0.9) return;
    var x0 = S.vortX, y0 = CEIL + BOWL_Y, t = S.gulpT, a0 = ctx.globalAlpha, i;
    if (x0 < -60 || x0 > VW + 60) return;
    ctx.globalAlpha = a0 * (1 - t / 0.9);
    for (i = 0; i < 26; i++) {
      var h = hash(i * 211 + 9), vx = ((h % 140) - 70), vy = 150 + (h >>> 8) % 190;
      var x = x0 + vx * t, y = y0 - vy * t + 420 * t * t;
      if (y > FLOOR - 1 || y < CEIL) continue;
      rect(ctx, Math.round(x), Math.round(y), 1 + (h >>> 16) % 2, 2 + (h >>> 18) % 3, i % 3 ? P.waterLine : '#ffffff');
    }
    ctx.globalAlpha = a0;
  }
  var CANS = [90, 330, 790];
  function drawCeiling(ctx, scroll) {
    var S = stateOf(view.run), a0 = ctx.globalAlpha, i, n;
    tileX(ctx, T.lid.canvas, scroll, 0);
    drawGulp(ctx, S);
    var k = (1 - clamp(S.W / 160, 0, 1)) * (S.vort > 0.3 && (hash(Math.floor(S.clock * 8)) & 3) === 0 ? 0.2 : 1);
    if (k > 0.02) {
      ctx.globalAlpha = a0 * k;
      var off = wrap(scroll, LID_W);
      for (n = 0; n < 2; n++) for (i = 0; i < CANS.length; i++) {
        var x = Math.round(CANS[i] - off + n * LID_W);
        if (x > -40 && x < VW + 40) ctx.drawImage(T.cone.canvas, x - 35, CEIL);
      }
      ctx.globalAlpha = a0;
    }
  }
  function drawFloor(ctx, scroll) {
    var S = stateOf(view.run), i;
    tileX(ctx, T.ground.canvas, scroll, FLOOR);
    if (S.W >= 0.5) {
      Tint.rect(ctx, 0, FLOOR, VW, VH - FLOOR, P.waterDeep, Math.min(8, 3 + S.W / 30));
      rect(ctx, 0, FLOOR, VW, 1, P.waterDark);
    } else if (S.wet > 0.05) {
      /* a wet floor: a few standing gleams */
      var a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * 0.5 * S.wet;
      for (i = 0; i < 9; i++) { var h = hash(i * 131 + 7); rect(ctx, Math.round(wrap(h % 700 - scroll, 700)) - 60, FLOOR + 3 + (h >>> 12) % 20, 14 + (h >>> 8) % 30, 1, P.waterLine); }
      ctx.globalAlpha = a0;
    }
  }
  function drawMenuBackdrop(ctx, scroll) {
    var keep = view.run;
    view.run = null;
    drawBackdrop(ctx, scroll + 120, null, null);
    drawCeiling(ctx, scroll + 120);
    drawFloor(ctx, scroll + 120);
    view.run = keep;
  }

  function drawPillar(ctx, ob) {
    var x = Math.round(ob.x), top = ob.gapY, bot = ob.gapY + ob.gapH;
    if (x > VW + 8 || x + 46 < 0) return;
    var vt = ob.vt || 0, vb = ob.vb || 0;
    if (top - 9 - CEIL > 0) columnUp(ctx, T.colHang[vt].canvas, x, top - 9, top - 9 - CEIL);
    ctx.drawImage(T.capHang[vt].canvas, x - 4, top - 9);
    if (FLOOR - bot - 9 > 0) columnDown(ctx, T.col[vb].canvas, x, bot + 9, FLOOR - bot - 9);
    ctx.drawImage(T.capStand[vb].canvas, x - 4, bot);
    /* THE RAIN under a running head: down through the gap onto the cap
       below, or onto the water if that is nearer */
    if (ob.rain > 0.02) {
      var S = stateOf(view.run), a0 = ctx.globalAlpha;
      var end = Math.min(bot, Math.round(surfaceAt(S, x + 17)));
      var y1 = Math.round(top + (end - top) * Math.min(1, ob.rain * 1.5));
      if (y1 > top + 1) {
        ctx.globalAlpha = a0 * 0.06 * ob.rain; rect(ctx, x - 5, top, RAIN_W, y1 - top, P.rain);
        ctx.globalAlpha = a0 * Math.min(1, ob.rain * 1.3) * 0.62;
        fallCol(ctx, T.rain[0].canvas, x - 5, top, y1, S.clock * 330);
        fallCol(ctx, T.rain[1].canvas, x - 5, top, y1, S.clock * 250 + 20);
        /* where it lands */
        if (ob.rain > 0.6) for (var i = 0; i < 7; i++) {
          var h = hash(i * 31 + Math.floor(S.clock * 14) * 7 + (ob.seed || 0));
          rect(ctx, x - 5 + h % RAIN_W, y1 - 1 - (h >>> 8) % 4, 1 + (h >>> 5) % 2, 1, '#ffffff');
        }
        ctx.globalAlpha = a0;
      }
    }
  }

  function floaterAt(ob, second) {
    var k = second ? ob.kind2 : ob.kind, F = FLOAT[k], cx = ob.x + 15 + (second ? PAIR_DX : 0);
    FA.k = k; FA.F = F; FA.left = Math.round(cx - F.w / 2); FA.top = Math.round((second ? ob.fy2 : ob.fy) - (F.h - F.sub));
    return FA;
  }
  var FA = { k: 0, F: null, left: 0, top: 0 };
  function drawFloater(ctx, ob) {
    if (ob.on !== 1 || ob.x > VW + 40 || ob.x + ob.w < -40) return;
    var a0 = ctx.globalAlpha, n, i;
    for (n = 0; n < ob.n; n++) {
      var A = floaterAt(ob, n === 1);
      if (ob.boil > 0) {
        /* boiled off: a burst of steam where it was */
        var u = ob.boil / 0.5;
        ctx.globalAlpha = a0 * (1 - u);
        for (i = 0; i < 9; i++) {
          var h = hash(i * 53 + (ob.seed || 0));
          rect(ctx, A.left + h % A.F.w - 1 + Math.round(((h >>> 6) % 9 - 4) * u), Math.max(CEIL, A.top + (h >>> 9) % A.F.h - Math.round(u * (10 + (h >>> 3) % 14))), 3, 3, i & 1 ? P.steam : '#ffffff');
        }
        ctx.globalAlpha = a0;
        continue;
      }
      HallBath.blitBelowCeil(ctx, T.floater[A.k].canvas, A.left - 1, A.top - 1);
      /* wet: a gleam on it, and its wake on the line */
      var wl = A.top + A.F.h - A.F.sub;
      if (wl > CEIL + 2 && wl < FLOOR - 2 && !ob.down) {
        rect(ctx, A.left - 4, wl, 3, 1, '#ffffff'); rect(ctx, A.left + A.F.w + 1, wl, 4, 1, '#ffffff');
        rect(ctx, A.left + A.F.w + 6, wl + 1, 3, 1, P.waterLine);
      }
    }
  }

  function giftOf(ob) { return ob.spicy ? 'hot' : (ob.gold ? 'gold' : (ob.sour ? 'sour' : (ob.whirl ? 'spin' : ''))); }
  function turnFrame(spin) { return Math.round(wrap(spin, TAU) / (TAU / TURNS)) % TURNS; }

  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), g = giftOf(ob), a0 = ctx.globalAlpha, i, age = ob.age || 0;
    if (x < -30 || x > VW + 30) return;
    if (g === 'hot') {
      if (y > CEIL + 8) glow(ctx, x, y, 17, 'rgba(255,224,138,0.55)', 'rgba(240,114,44,0.22)', 'rgba(240,114,44,0)');
      HallBath.blitBelowCeil(ctx, T.hotTowel.canvas, x - 9, y - 6);
      for (i = 0; i < 3; i++) {                      /* it steams */
        var u = wrap(age * 1.3 + i / 3, 1);
        ctx.globalAlpha = a0 * (1 - u) * 0.9;
        if (y - 8 - u * 12 > CEIL) rect(ctx, x - 5 + i * 5 + Math.round(Math.sin(age * 5 + i * 2) * 1.5), Math.round(y - 8 - u * 12), 2, 2, P.steam);
      }
      ctx.globalAlpha = a0;
    } else if (g === 'gold') {
      if (y > CEIL + 8 && y < FLOOR) glow(ctx, x, y, 15, 'rgba(255,240,160,0.55)', 'rgba(242,194,48,0.22)', 'rgba(242,194,48,0)');
      if (y < FLOOR + 8) ctx.drawImage(T.bubble.canvas, x - 7 + Math.round(Math.sin(age * 6) * 1), y - 7);
    } else if (g === 'sour') {
      if (y > CEIL + 8) glow(ctx, x, y, 14, 'rgba(200,240,138,0.5)', 'rgba(143,214,90,0.2)', 'rgba(143,214,90,0)');
      HallBath.blitBelowCeil(ctx, T.sliver.canvas, x - 7, y - 4);
    } else if (g === 'spin') {
      if (y > CEIL + 8) glow(ctx, x, y, 15, 'rgba(201,168,242,0.5)', 'rgba(154,106,214,0.2)', 'rgba(154,106,214,0)');
      /* it unspools as it comes down: the paper trails up behind it */
      var len = Math.min(34, y - CEIL - 8);
      for (i = 0; i < len; i++) rect(ctx, x + 4 + Math.round(Math.sin(i * 0.33 - age * 9) * (1 + i * 0.09)), y - 6 - i, 2, 1, i & 4 ? P.spinLit : P.paper);
      HallBath.blitBelowCeil(ctx, T.spinRoll.canvas, x - 7, y - 7);
    } else {
      var D = DROP[ob.kind], fr = ob.kind === 0 ? T.drop[0][0] : T.drop[ob.kind][turnFrame(ob.spin)];
      HallBath.blitBelowCeil(ctx, fr.canvas, x - (fr.w >> 1), y - (fr.h >> 1));
      /* sinking, it leaves a bead or two of air behind */
      if (ob.wet) for (i = 0; i < 2; i++) {
        var b = wrap(age * 1.1 + i * 0.5, 1);
        rect(ctx, x - 2 + i * 4, Math.round(y - D.h / 2 - 3 - b * 12), 1, 1, P.waterLine);
      }
    }
    /* the ring it made going in */
    if (ob.spT >= 0 && ob.spT < 0.5) {
      var S = stateOf(view.run), sy = Math.round(surfaceAt(S, x)), rw = Math.round(3 + ob.spT * 30);
      ctx.globalAlpha = a0 * (1 - ob.spT / 0.5);
      rect(ctx, x - rw, sy, 3, 1, '#ffffff'); rect(ctx, x + rw - 3, sy, 3, 1, '#ffffff');
      if (ob.spT < 0.2) { rect(ctx, x - 2, sy - 4, 1, 4, P.waterLine); rect(ctx, x + 2, sy - 3, 1, 3, P.waterLine); }
      ctx.globalAlpha = a0;
    }
  }
  function drawDropSpot(ctx, ob) {
    if (ob.rise || ob.kind === 0 || stateOf(view.run).W > 3 || ob.y < CEIL + 30) return;
    Tint.rect(ctx, Math.round(ob.x) - 4, FLOOR + 1, 8, 2, P.floorDeep, 5);
  }
  function drawDropSplat(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), tot = ob.splat || SPLAT_TIME, u = 1 - ob.broken / tot, a0 = ctx.globalAlpha;
    if (x < -30 || x > VW + 30) return;
    ctx.globalAlpha = a0 * Math.min(1, ob.broken / 0.3);
    if (giftOf(ob) === 'gold' || ob.kind === 0 || giftOf(ob)) {
      /* water, or a bubble: a crown, then a ring going out */
      var rw = Math.round(3 + u * 16), col = ob.gold ? P.goldLit : P.waterLine;
      if (ob.pop && y <= CEIL + 12) y = CEIL + 3;
      else if (!ob.pop) y = FLOOR - 1;
      rect(ctx, x - rw, y, 4, 1, col); rect(ctx, x + rw - 4, y, 4, 1, col);
      if (u < 0.3) { var hgt = Math.round(5 * (1 - u / 0.3)); rect(ctx, x - 3, y - hgt, 1, hgt, col); rect(ctx, x, y - hgt - 1, 1, hgt + 1, '#ffffff'); rect(ctx, x + 3, y - hgt, 1, hgt, col); }
    } else {
      /* a little thing lying where it came down; the soap skids */
      var fr = T.drop[ob.kind][ob.kind === 4 ? 0 : 2];
      var sk = ob.kind === 4 && stateOf(view.run).W < 3 ? Math.round((1 - Math.exp(-u * 5)) * 26) : 0;
      ctx.drawImage(fr.canvas, x - (fr.w >> 1) - sk, FLOOR - (fr.h >> 1) - (ob.kind === 4 ? 4 : 3));
    }
    ctx.globalAlpha = a0;
  }

  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    var x = Math.round(ob.x + ob.dx), y = Math.round(ob.y + ob.dy);
    if (x < -30 || x > VW + 30) return;
    glow(ctx, x, y, 19, 'rgba(147,216,189,0.55)', 'rgba(95,174,154,0.25)', 'rgba(95,174,154,0)');
    HallBath.blitBelowCeil(ctx, T.boon.canvas, x - 16, y - 18);
  }
  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'spike') { if (ob.fl) drawFloater(ctx, ob); }
    else if (ob.type === 'litter') {
      var x = Math.round(ob.x);
      if (x < VW + 4 && x > -30) ctx.drawImage(T.litter[ob.kind].canvas, x, FLOOR - 5);
    } else if (ob.type === 'boon') drawBoon(ctx, ob);
  }

  /* THE OVERLAY, over everything in the lane and under the doodad: the
     water's veil (thin: a pillar under water is still a pillar at a
     glance), THE SURFACE LINE - the brightest line in the room - the
     rings, the bubbles. Off the ledger's clock: a paused frame is still. */
  function drawOverlay(ctx, obstacles, run) {
    var S = stateOf(run), L = run && run.ledger, a0 = ctx.globalAlpha, i, x, y;
    if (view.boxes && obstacles) {
      /* the headless review's lens: every box, drawn on its thing */
      ctx.fillStyle = 'rgba(255,0,255,0.45)';
      for (i = 0; i < obstacles.length; i++) {
        if (obstacles[i].type === 'litter') continue;
        var bs = rectsFor(obstacles[i], []);
        for (x = 0; x < bs.length; x++) ctx.fillRect(Math.round(bs[x][0]), Math.round(bs[x][1]), bs[x][2], bs[x][3]);
      }
    }
    if (S.W < 0.5) return;
    var scroll = (run && run.scroll !== undefined) ? run.scroll : view.scroll;
    ctx.save();
    waterPath(ctx, S); ctx.clip();
    ctx.drawImage(T.veil.canvas, 0, 0, 4, LANE + 20, 0, Math.round(FLOOR - S.W - 18), VW, LANE + 20);
    /* the bubbles: each its own column in the room, rising for ever */
    var nb = Math.round(8 + 26 * S.W / W_FULL + 30 * S.vort);
    for (i = 0; i < nb; i++) {
      var h = hash(i * 977 + 3), sp = 16 + (h >>> 9) % 26;
      x = wrap((h % 640) - scroll, 640) - 80 + Math.sin(S.clock * 2 + i) * 2;
      if (S.vort > 0.05) x += (S.vortX - x) * 0.25 * S.vort * wrap(S.clock * 0.7 + i * 0.37, 1);
      y = FLOOR - wrap(S.clock * sp + (h >>> 4) % 300, 300);
      if (y < surfaceAt(S, x) + 3) continue;
      if ((h >>> 20) % 3 === 0) { rect(ctx, Math.round(x), Math.round(y), 3, 3, P.waterLit); rect(ctx, Math.round(x) + 1, Math.round(y) + 1, 1, 1, P.water); }
      else rect(ctx, Math.round(x), Math.round(y), (h >>> 22) % 2 + 1, 1, P.waterLine);
    }
    /* THE FLUSH: the whole body of water streaming for the pan */
    if (S.vort > 0.03) {
      ctx.globalAlpha = a0 * 0.4 * S.vort;
      for (i = 0; i < 26; i++) {
        var hs = hash(i * 409 + 11);
        x = wrap((hs % 560) - S.clock * (170 + (hs >>> 10) % 120), 560) - 40; y = FLOOR - 3 - (hs >>> 5) % Math.max(4, Math.round(S.W));
        if (y > surfaceAt(S, x) + 4) rect(ctx, Math.round(x), Math.round(y), 7 + (hs >>> 16) % 8, 1, P.waterLine);
      }
      ctx.globalAlpha = a0;
    }
    if (S.vort > 0.03) drawWhirl(ctx, S, true);
    /* he breathes out */
    if (S.sub > 0.6 && run && run.px !== undefined) {
      for (i = 0; i < 3; i++) {
        var u = wrap(S.clock * 1.4 + i / 3, 1);
        ctx.globalAlpha = a0 * (1 - u);
        rect(ctx, Math.round(run.px + 8 + Math.sin(S.clock * 6 + i * 2) * 2), Math.round(run.py - 8 - u * 24), 2, 2, P.waterLine);
      }
      ctx.globalAlpha = a0;
    }
    ctx.restore();
    ctx.globalAlpha = a0;
    /* THE SURFACE */
    for (x = 0; x < VW; x += 4) {
      y = Math.round(surfaceAt(S, x + 2));
      if (y < CEIL + 1 || y >= FLOOR) continue;
      rect(ctx, x, y, 4, 1, P.waterLine);
      var hh = hash(Math.floor((x + scroll) / 4) * 13 + Math.floor(S.clock * 5));
      if ((hh & 15) === 0) rect(ctx, x, y, 3, 1, '#ffffff');
      if (S.waveA > 4 && (hh & 7) === 1) rect(ctx, x, y - 1, 2, 1, P.foam);
      /* SCALDING: the line simmers */
      if (S.cycle >= 3 && S.steam > 0.3 && ((hh >>> 4) & 7) === 2) { rect(ctx, x + 1, y - 3, 2, 1, '#ffffff'); rect(ctx, x, y - 2, 1, 1, P.foam); rect(ctx, x + 3, y - 2, 1, 1, P.foam); }
      if (S.vort > 0.03) {
        /* the flush froths: foam on the line, spray off it */
        if ((hh & 3) !== 0) rect(ctx, x, y - 1, 4, 2, P.foam);
        if ((hh & 31) < 5) rect(ctx, x + (hh >>> 6) % 4, y - 3 - (hh >>> 9) % 11, 1, 1 + (hh >>> 13) % 2, '#ffffff');
      }
    }
    /* the rings */
    var R = L && L.rings;
    for (i = 0; R && i < R.length; i += 2) {
      var age = S.clock - R[i + 1];
      if (age < 0 || age > 0.7) continue;
      x = Math.round(R[i] - scroll); y = Math.round(surfaceAt(S, x));
      if (y < CEIL + 2) continue;
      var rw = Math.round(5 + age * 46);
      ctx.globalAlpha = a0 * (1 - age / 0.7);
      rect(ctx, x - rw, y - 1, 5, 1, '#ffffff'); rect(ctx, x + rw - 5, y - 1, 5, 1, '#ffffff');
      if (age < 0.25) { rect(ctx, x - 4, y - 7 + Math.round(age * 20), 1, 5, '#ffffff'); rect(ctx, x + 3, y - 9 + Math.round(age * 24), 1, 6, P.waterLine); rect(ctx, x, y - 11 + Math.round(age * 30), 1, 6, '#ffffff'); }
    }
    ctx.globalAlpha = a0;
  }

  /* the doodad's own layer: what of him is under the surface is seen
     through the water (source-atop: only where something is drawn) */
  function postChars(ctx, run, state) {
    var S = stateOf(run);
    if (S.W < 0.5 || !run || run.px === undefined) return;
    var sy = surfaceAt(S, run.px);
    if (sy >= FLOOR + 20) return;
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(40,128,178,0.18)';
    ctx.fillRect(-20, sy, VW + 40, VH - sy + 20);
    ctx.restore();
  }

  /* THE FRONT: the shower's glass door going by between the camera and
     everything - two edges and a glare, nearly nothing */
  var GLASS_X0 = 653;
  function drawFront(ctx, run, state) {
    var scroll = (run && run.scroll !== undefined) ? run.scroll : view.scroll;
    var x = GLASS_X0 - wrap(scroll * GLASS_PAR, GLASS_LOOP);
    if (x < -GLASS_W) x += GLASS_LOOP;
    if (x < VW) ctx.drawImage(T.glass.canvas, Math.round(x), CEIL);
  }

  /* ============================================================= MAKERS */
  var GOLD_CHANCE = 0.03, GOLD_GAP = 6, PAIR_DX = 40;

  function makePillar(x, gapY, gapH, run) {
    var ob = { type: 'pillar', x: x, w: 34, gapY: Math.round(gapY), gapH: Math.round(gapH),
               vt: chance(0.6) ? 0 : 1, vb: randInt(0, 2), rain: 0,
               seed: randInt(1, 100000), scored: false };
    return ob;
  }

  /* A FLOATER, in the spike slot: mid-span, where the engine stands it
     (within 14 px of the middle of the open span - 57 px or more from
     either cap at the tightest spacing). Whether it is really there is
     decided when it reaches the screen (stepThings). SCALDING brings
     them in pairs. Not `keep`: a spare life sweeps the water clear. */
  function makeSpikes(x, side, count, maxLen, run) {
    var S = run && run.ledger && run.ledger.bath;
    var none = { type: 'spike', x: Math.round(x), side: 'ceil', w: 1, spikes: [] };
    if (!S) return none;
    var cy = cycOf(S.cycle + (S.phase === 'flush' ? 1 : 0));
    tallyNow.floatersAsked++;
    if (!chance(cy.floatP)) return none;
    var pair = chance(cy.pair);
    return { type: 'spike', side: 'ceil', fl: true, x: Math.round(x) - 15 - (pair ? PAIR_DX / 2 : 0), w: pair ? 30 + PAIR_DX : 30,
             kind: randInt(0, FLOAT.length - 1), kind2: randInt(0, FLOAT.length - 1), n: pair ? 2 : 1,
             on: 0, fy: FLOOR + 60, fy2: FLOOR + 60, ph: rand(0, TAU), boil: 0, down: false,
             seed: randInt(1, 100000), spikes: [] };
  }

  /* ONE MAKER FOR EVERYTHING THAT FALLS. A plain drop is a water drop or
     one of the niche's little things or the soap; under deep water it is
     never a water drop. The gifts are dressed off their flags at every
     draw (the engine names the lime and the spin after this returns).
     THE GOLD is this bay's own roll, with its own sprite: a BUBBLE that
     comes UP out of the floor. */
  function makeDrop(x, spicy, fall, run, want) {
    var L = run && run.ledger, S = L && L.bath;
    var gold = want === 'gold';
    if (!spicy && !gold && want !== 'plain' && L) {
      if (L.goldGap > 0) L.goldGap--;
      else if (chance(GOLD_CHANCE)) { gold = true; L.goldGap = GOLD_GAP; }
    }
    var deep = S && (S.W > 110 || S.phase === 'deep'), r = rand(0, 1);
    var kind = deep ? (r < 0.3 ? 1 : (r < 0.55 ? 2 : (r < 0.78 ? 3 : 4)))
                    : (r < 0.52 ? 0 : (r < 0.66 ? 1 : (r < 0.78 ? 2 : (r < 0.88 ? 3 : 4))));
    var ob = { type: 'drop', kind: kind, x: x, y: CEIL + 5, vy: fall, w: 10,
               spicy: !!spicy, gold: gold, broken: 0, rise: false, wet: false, spT: -1,
               spin: rand(0, TAU), spinRate: kind === 0 ? 0 : rand(2, 4.5) * (chance(0.5) ? -1 : 1),
               seed: randInt(1, 99999), splat: SPLAT_TIME,
               landCry: kind === 0 ? PLINKS[randInt(0, 2)] : (kind === 4 ? 'pat' : 'clink'),
               burst: kind === 0 ? [P.dropLit, P.dropBody] : (kind === 2 ? [P.amberLit, P.amber] : [P.white, P.whiteShade]) };
    if (gold) {
      ob.name = GOLD_NAME; ob.burst = [P.goldLit, P.gold]; ob.landCry = ''; ob.spinRate = 0;
      if (fall !== 0) { ob.rise = true; ob.y = FLOOR + 9; ob.vy = -30; ob.entry = [x, FLOOR - 3]; }
      else ob.rise = true;
      tallyNow.gold++;
    } else if (spicy) { ob.landCry = 'fizzle'; ob.burst = [P.hotHi, P.hot]; ob.spinRate = 0; }
    tallyNow.drops++;
    if (kind !== 0) tallyNow.sinkers++;
    return ob;
  }
  var PLINKS = ['bath.plink1', 'bath.plink2', 'bath.plink3'];

  function makeLitter(x, run) { return { type: 'litter', x: Math.round(x), w: 24, kind: randInt(0, 3) }; }

  /* THE ZZ PLANT in its white pot, on the floor - and on the water once
     there is any */
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 13, w: 16, dx: 0, dy: 0, taken: false, phase: rand(0, TAU),
             name: BOON_NAME, burst: [P.leafLit, P.leafMid, P.lifePale, P.lifeJade] };
  }
  function stepBoon(ob, dt, obstacles, run) {
    if (ob.warp || ob.meet || ob.y === undefined) return;
    var S = stateOf(run);
    var want = S.W > 10 ? clamp(surfaceAt(S, ob.x) - 8, CEIL + 20, FLOOR - 13) : FLOOR - 13;
    ob.y = approach(ob.y, want, 90 * dt);
  }

  /* ============================================================ PHYSICS

     stepDrop owns every drop and is CLONE-SAFE (Pepper runs it ahead on
     copies): dice only off rand/chance, it writes the drop it is handed
     and nothing else, and what it reads of the water it reads off the
     ledger's flat state - so her forecast sinks a bottle at the water's
     own speed, and ends a water drop on the surface. */
  var DROP_GRAV = 150;
  function stepDrop(ob, dt, obstacles, run) {
    var S = run && run.ledger && run.ledger.bath ? run.ledger.bath : REST;
    var sy = surfaceAt(S, ob.x), under = ob.y > sy, gift = giftOf(ob);
    if (ob.spT >= 0) ob.spT += dt;
    if (ob.rise) {
      /* the bubble: up, faster through water, wobbling; it bursts on the lid */
      ob.vy = approach(ob.vy, under ? -105 : -72, 400 * dt);
      ob.y += ob.vy * dt;
      ob.x += Math.cos((ob.age || 0) * 4) * 10 * dt;
      if (ob.y <= CEIL + 7) { ob.pop = true; return true; }
      return false;
    }
    if (under) {
      if (!ob.wet) {
        ob.wet = true; ob.spT = 0;
        /* water into water: it is gone, with a ring */
        if (ob.kind === 0 && !gift) { ob.pop = true; ob.y = sy; return true; }
      }
      ob.vy = approach(ob.vy, SINK, 900 * dt);
    } else {
      ob.wet = false;
      ob.vy += DROP_GRAV * dt;
    }
    ob.y += ob.vy * dt;
    if (ob.sour) ob.x += Math.cos((ob.age || 0) * 3) * 9 * dt;
    ob.spin += ob.spinRate * dt * (under ? 0.4 : 1);
    return ob.vy > 0 && ob.y >= FLOOR - 4;
  }

  /* ============================================================== BOXES */
  function floaterRects(ob, out) {
    if (ob.on !== 1 || ob.boil > 0) return out;
    for (var n = 0; n < ob.n; n++) {
      var A = floaterAt(ob, n === 1), l = A.left, t = A.top, F = A.F;
      if (A.k === 1) { pushBelow(out, l + 1, t + 2, 16, 8); pushBelow(out, l + 18, t + 5, 9, 6); }
      else if (A.k === 3) { pushBelow(out, l + 4, t + 1, 3, 13); pushBelow(out, l + 1, t + 14, 9, 13); }
      else pushBelow(out, l + 1, t + 1, F.w - 2, F.h - 2);
    }
    return out;
  }
  /* a box, cut off at the lid: what is behind the ceiling is not in the room */
  function pushBelow(out, x, y, w, h) {
    if (y < CEIL) { h -= CEIL - y; y = CEIL; }
    if (h > 0) out.push([x, y, w, h]);
  }
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var topH = ob.gapY - 9 - CEIL, botY = ob.gapY + ob.gapH;
      if (topH > 0) out.push([ob.x, CEIL, 34, topH]);
      out.push([ob.x - 4, ob.gapY - 9, 42, 9]);
      out.push([ob.x - 4, botY, 42, 9]);
      if (FLOOR - (botY + 9) > 0) out.push([ob.x, botY + 9, 34, FLOOR - (botY + 9)]);
    } else if (ob.type === 'spike') {
      if (ob.fl) floaterRects(ob, out);
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      var g = giftOf(ob), x = ob.x, y = ob.y;
      if (g === 'hot') out.push([x - 8, y - 5, 16, 11]);
      else if (g === 'gold') out.push([x - 6, y - 6, 12, 12]);
      else if (g === 'sour') out.push([x - 6, y - 3, 13, 7]);
      else if (g === 'spin') out.push([x - 6, y - 6, 12, 12]);
      else if (ob.kind === 0) out.push([x - 3, y - 4, 6, 9]);
      else {
        /* a tumbling thing's box turns with it: upright, across, or on the slant */
        var D = DROP[ob.kind], f = turnFrame(ob.spin) % 4, w = D.w, h = D.h;
        if (f === 2) { w = D.h; h = D.w; }
        else if (f !== 0) { w = h = Math.round((D.w + D.h) * 0.42); }
        out.push([x - w / 2, y - h / 2, w, h]);
      }
    } else if (ob.type === 'boon') {
      if (!ob.taken && !ob.warp) out.push([ob.x + ob.dx - 7, ob.y + ob.dy - 9, 14, 22]);
    }
    return out;
  }

  /* ============================================================= SOUNDS

     This bay's own, registered at load and played through the ledger's
     cry (never from here): the tuned plinks of three drips, the finger
     on the glass, the tap coming on, the basin going over, the rain on
     your back, going under and coming up, the hush of the deep, and THE
     FLUSH - three seconds of it, with the gurgle after. */
  (function () {
    if (typeof Audio3 === 'undefined' || !Audio3.define) return;
    var tone = Audio3.tone, noise = Audio3.noise;
    [1319, 1568, 1976].forEach(function (f, i) {
      Audio3.define('bath.plink' + (i + 1), function () {
        tone({ from: f * 1.6, to: f, dur: 0.06, type: 'sine', vol: 0.15 });
        tone({ from: f, to: f * 0.98, dur: 0.16, type: 'sine', vol: 0.09, delay: 0.04 });
      });
    });
    Audio3.define('bath.squeak', function () {
      tone({ from: 1500, to: 2350, dur: 0.11, type: 'triangle', vol: 0.06 });
      tone({ from: 2350, to: 1750, dur: 0.08, type: 'triangle', vol: 0.045, delay: 0.1 });
    });
    Audio3.define('bath.tap', function () {
      tone({ from: 520, to: 880, dur: 0.07, type: 'square', vol: 0.04 });
      tone({ from: 560, to: 940, dur: 0.07, type: 'square', vol: 0.04, delay: 0.11 });
      noise({ freq: 4200, dur: 0.6, vol: 0.12, q: 0.8, delay: 0.16, attack: 0.08 });
    });
    Audio3.define('bath.pour', function () {
      noise({ freq: 1900, dur: 0.8, vol: 0.15, q: 0.9, attack: 0.1 });
      noise({ freq: 620, dur: 1.0, vol: 0.12, q: 0.8, delay: 0.1, attack: 0.1 });
      tone({ from: 300, to: 190, dur: 0.5, type: 'sine', vol: 0.08, delay: 0.1 });
    });
    Audio3.define('bath.rain', function () {
      noise({ freq: 5200, dur: 0.5, vol: 0.085, q: 0.7, attack: 0.05 });
      noise({ freq: 2400, dur: 0.35, vol: 0.05, q: 0.9, delay: 0.05 });
    });
    Audio3.define('bath.plunge', function () {
      noise({ freq: 1300, dur: 0.24, vol: 0.2, q: 0.9 });
      tone({ from: 330, to: 78, dur: 0.3, type: 'sine', vol: 0.2 });
      tone({ from: 520, to: 900, dur: 0.07, type: 'sine', vol: 0.06, delay: 0.2 });
    });
    Audio3.define('bath.breach', function () {
      noise({ freq: 2800, dur: 0.2, vol: 0.15, q: 0.8 });
      tone({ from: 170, to: 540, dur: 0.15, type: 'sine', vol: 0.13 });
    });
    Audio3.define('bath.under', function () {
      tone({ from: 96, to: 52, dur: 1.5, type: 'sine', vol: 0.2, attack: 0.25 });
      noise({ freq: 240, dur: 1.3, vol: 0.12, q: 0.7, attack: 0.2 });
      tone({ from: 280, to: 640, dur: 0.09, type: 'sine', vol: 0.07, delay: 0.5 });
      tone({ from: 340, to: 760, dur: 0.08, type: 'sine', vol: 0.06, delay: 0.72 });
    });
    Audio3.define('bath.bloop', function () {
      tone({ from: 260, to: 640, dur: 0.09, type: 'sine', vol: 0.085 });
      tone({ from: 350, to: 780, dur: 0.07, type: 'sine', vol: 0.06, delay: 0.13 });
    });
    Audio3.define('bath.flush', function () {
      var i;
      tone({ from: 700, to: 300, dur: 0.12, type: 'square', vol: 0.07 });               /* the lever */
      noise({ freq: 3400, dur: 0.6, vol: 0.28, q: 0.7, delay: 0.08 });
      noise({ freq: 1500, dur: 2.7, vol: 0.3, q: 0.8, delay: 0.15, attack: 0.15 });
      noise({ freq: 520, dur: 3.3, vol: 0.3, q: 0.7, delay: 0.25, attack: 0.2 });
      tone({ from: 150, to: 44, dur: 3.1, type: 'sawtooth', vol: 0.1, delay: 0.15, attack: 0.2 });
      for (i = 0; i < 7; i++) {                                                          /* the gurgle */
        tone({ from: 230 - i * 17, to: 105 - i * 6, dur: 0.15, type: 'sine', vol: 0.14, delay: 3.0 + i * 0.16 });
      }
    });
    Audio3.define('bath.roar', function () {
      noise({ freq: 900, dur: 1.3, vol: 0.26, q: 0.6, attack: 0.15 });
      noise({ freq: 260, dur: 1.3, vol: 0.24, q: 0.7, attack: 0.15 });
      tone({ from: 70, to: 48, dur: 1.2, type: 'sawtooth', vol: 0.09, attack: 0.2 });
    });
    Audio3.define('bath.gulp', function () {
      tone({ from: 240, to: 60, dur: 0.22, type: 'sine', vol: 0.26 });
      tone({ from: 120, to: 300, dur: 0.12, type: 'sine', vol: 0.2, delay: 0.24 });
      noise({ freq: 2600, dur: 0.35, vol: 0.2, q: 0.8, delay: 0.26 });
      for (var i = 0; i < 4; i++) tone({ from: 200 - i * 22, to: 96 - i * 8, dur: 0.14, type: 'sine', vol: 0.12, delay: 0.6 + i * 0.17 });
    });
    Audio3.define('bath.thud', function () {
      tone({ from: 150, to: 58, dur: 0.13, type: 'sine', vol: 0.2 });
      noise({ freq: 420, dur: 0.1, vol: 0.12 });
    });
    Audio3.define('bath.boil', function () {
      noise({ freq: 5400, dur: 0.4, vol: 0.14, q: 0.8 });
      tone({ from: 900, to: 1900, dur: 0.2, type: 'sine', vol: 0.04 });
    });
  })();

  /* ============================================================ THE COVER

     The room half full: the tile going by, the mirror glowing blue with
     OVERFLOW in its fog (the word on the big card only - on a small one
     it is a blue frame, which is the mirror), towels standing and steel
     hanging, the water over the lower lane with a thing bobbing on it. */
  function coverSurf(S, x) {
    return S.floor - Math.round(S.lane * 0.3) + Math.round(Math.sin((x + S.t * 26) * 0.16 / Math.max(0.3, S.k)) * Math.max(1, 3 * S.k));
  }
  var COVER = {
    ink: '#3a2a1c',
    back: function (ctx, S) {
      var x = S.x, w = S.w, top = S.top, lane = S.lane, k = S.k, i, y;
      rect(ctx, x, S.y, w, S.h, P.tile);
      /* the courses, and their joints sliding by */
      var th = Math.max(4, Math.round(TH * k)), tw = th * 2, off = Math.round(wrap(S.s * 0.5, tw)), row = 0;
      for (y = S.floor - th; y > top - th; y -= th, row++) {
        if (row % 3 === 1) rect(ctx, x, Math.max(top, y), w, Math.min(th, S.floor - y), P.tileLit);
        else if (row % 3 === 2) rect(ctx, x, Math.max(top, y), w, Math.min(th, S.floor - y), mix(P.tile, P.tileBand, 0.5));
        if (y > top) rect(ctx, x, y, w, 1, P.grout);
        for (i = -off - ((row & 1) ? th : 0); i < w; i += tw) if (i >= 0) rect(ctx, x + i, Math.max(top, y), 1, Math.min(th, S.floor - y), P.grout);
      }
      /* THE MIRROR, coming round on a lap a little longer than the card:
         its glow on the tile, the dark glass, the band, the fog inside */
      var mw = Math.round(w * 0.47), mh = Math.round(mw * 0.74), loop = Math.round(w * 1.6);
      var mx = x + Math.round(w * 0.34) - Math.round(wrap(S.s * 0.5, loop)), my = top + Math.round(lane * 0.09);
      var surf = S.floor - Math.round(lane * 0.3);
      for (i = 0; i < 2; i++, mx += loop) {
        if (mx > x + w + 8 || mx + mw < x - 8) continue;
        var b = Math.max(1, Math.round(3 * k)), g = Math.max(1, Math.round(3 * k));
        Tint.rect(ctx, mx - g * 2, my - g * 2, mw + g * 4, mh + g * 4, P.ledGlow, 3);
        Tint.rect(ctx, mx - g, my - g, mw + g * 2, mh + g * 2, P.ledGlow, 5);
        rect(ctx, mx, my, mw, mh, P.glassEdge);
        rect(ctx, mx + 1, my + 1, mw - 2, mh - 2, P.reflDark);
        rect(ctx, mx + g, my + g, mw - g * 2, mh - g * 2, P.led);
        if (b > 2) { rect(ctx, mx + g + 1, my + g + 1, mw - g * 2 - 2, mh - g * 2 - 2, P.ledCore); rect(ctx, mx + g + b - 1, my + g + b - 1, mw - (g + b) * 2 + 2, mh - (g + b) * 2 + 2, P.led); }
        rect(ctx, mx + g + b, my + g + b, mw - (g + b) * 2, mh - (g + b) * 2, mix(P.refl, P.fog, 0.7));
        Tint.rect(ctx, mx + g + b, my + g + b, mw - (g + b) * 2, Math.max(1, Math.round(mh * 0.2)), P.ledGlow, 4);
        if (S.big) {
          Font.draw(ctx, 'OVER', mx + Math.round(mw / 2) - 1, my + Math.round(mh / 2) - 8, { scale: 1, colour: P.fogWrite, align: 'center' });
          Font.draw(ctx, 'FLOW', mx + Math.round(mw / 2) + 2, my + Math.round(mh / 2) + 1, { scale: 1, colour: P.fogWrite, align: 'center' });
          rect(ctx, mx + Math.round(mw / 2) - 6, my + Math.round(mh / 2) + 8, 1, 3, P.fogDrip);
          rect(ctx, mx + Math.round(mw / 2) + 9, my + Math.round(mh / 2) + 8, 1, 5, P.fogDrip);
        }
        /* the vanity under it: the white slab, the dark cabinet, floating */
        var sh = Math.max(1, Math.round(4 * k)), vy = Math.min(surf - sh - 1, my + mh + Math.round(22 * k));
        rect(ctx, mx - g + 1, vy + sh, mw + g * 2 - 2, Math.round(41 * k), P.wood);
        rect(ctx, mx - g - 1, vy, mw + g * 2 + 2, sh, P.slab);
        rect(ctx, mx - g + 1, vy + sh + Math.round(20 * k), mw + g * 2 - 2, 1, P.woodGap);
      }
      /* the water's body behind the columns */
      for (i = 0; i < w; i += 2) {
        var sy = coverSurf(S, i);
        Tint.rect(ctx, x + i, sy, 2, S.floor - sy, P.water, 7);
        Tint.rect(ctx, x + i, sy + Math.round((S.floor - sy) / 2), 2, S.floor - sy - Math.round((S.floor - sy) / 2), P.waterDeep, 4);
      }
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var ch = Math.min(h, Math.max(2, Math.round(9 * S.k))), ov = Math.max(1, Math.round(4 * S.k)), ry;
      var v = hash(p.i * 7 + 3) % 3, pitch;
      if (end === 'top') {
        var cb = y + h - ch;
        rect(ctx, x, y, w, cb - y, P.steel);
        rect(ctx, x, y, 1, cb - y, P.outline); rect(ctx, x + w - 1, y, 1, cb - y, P.outline);
        rect(ctx, x + 1, y, 1, cb - y, P.steelLit); rect(ctx, x + w - 2, y, 1, cb - y, P.steelDeep);
        pitch = Math.max(5, Math.round(26 * S.k));
        for (ry = cb - Math.round(pitch * 0.6); ry > y + 1; ry -= pitch) {
          rect(ctx, x + Math.floor(w / 2) - 1, ry - 1, 3, 3, P.steelDeep); dot(ctx, x + Math.floor(w / 2), ry, P.steelLit);
        }
        rect(ctx, x - ov, cb, w + ov * 2, ch, P.outline);
        rect(ctx, x - ov + 1, cb + 1, w + ov * 2 - 2, Math.max(1, ch - 2), P.steelDeep);
        rect(ctx, x - ov + 1, cb + 1, w + ov * 2 - 2, 1, P.steelLit);
        return;
      }
      var body = v === 1 ? '#ebe5d8' : P.towel, line = v === 1 ? '#9fb7c4' : P.towelShade;
      rect(ctx, x, y + ch, w, h - ch, body);
      pitch = Math.max(3, Math.round((v === 2 ? 14 : 11) * S.k));
      for (ry = y + ch + pitch - 1; ry < y + h; ry += pitch) rect(ctx, x, ry, w, 1, line);
      if (v === 2) rect(ctx, x + Math.floor(w / 2), y + ch, 1, h - ch, line);
      rect(ctx, x, y + ch, 1, Math.max(0, h - ch), P.outline); rect(ctx, x + w - 1, y + ch, 1, Math.max(0, h - ch), P.outline);
      rect(ctx, x - ov, y, w + ov * 2, ch, P.outline);
      rect(ctx, x - ov + 1, y + 1, w + ov * 2 - 2, Math.max(1, ch - 2), P.towel);
      if (ch > 3) rect(ctx, x - ov + 1, y + ch - 2, w + ov * 2 - 2, 1, P.towelShade);
    },
    ceiling: function (ctx, S) {
      var x = S.x, w = S.w, i, loop = Math.round(w * 0.9), off = Math.round(wrap(S.s, loop));
      rect(ctx, x, S.y, w, S.top - S.y, P.ceil);
      rect(ctx, x, S.top - 1, w, 1, P.outline);
      if (S.top - S.y > 4) {
        rect(ctx, x, S.top - 2, w, 1, P.ceilLine);
        for (i = -off + Math.round(loop / 2); i < w; i += loop) if (i >= 2 && i < w - 4) rect(ctx, x + i, S.top - 4, 4, 1, P.can);
      }
    },
    floor: function (ctx, S) {
      var x = S.x, w = S.w, f = S.floor, b = S.y + S.h, i, tw = Math.max(8, Math.round(66 * S.k)), off = Math.round(wrap(S.s, tw));
      rect(ctx, x, f, w, b - f, P.floorTile);
      for (i = -off; i < w; i += tw) if (i >= 0) rect(ctx, x + i, f, 1, b - f, P.floorDeep);
      Tint.rect(ctx, x, f, w, b - f, P.waterDeep, 6);
      rect(ctx, x, f, w, 1, P.waterDark);
    },
    /* a thing bobbing on the water, where the doodad's line leaves room */
    props: function (ctx, S) {
      for (var n = 0; n < S.spans.length; n++) {
        var sp = S.spans[n];
        if (sp.i & 1) continue;
        var k = ((sp.i >> 1) % 3 + 3) % 3, kind = [0, 4, 5][k], F = FLOAT[kind];
        if (S.k < 0.3 || sp.x1 - sp.x0 < F.w + 4) continue;
        var cx = Math.round((sp.x0 + sp.x1) / 2), sy = coverSurf(S, cx - S.x);
        var topY = sy - (F.h - F.sub) + Math.round(Math.sin(S.t * 3 + sp.i));
        if (topY < sp.line.bottom && topY + F.h > sp.line.top) continue;
        ctx.drawImage(T.floater[kind].canvas, cx - Math.round(F.w / 2) - 1, topY - 1);
      }
    },
    drop: function (ctx, d, S) {
      var sy = coverSurf(S, d.x - S.x);
      if (d.y < sy - 4) {
        if (S.k >= 0.3) ctx.drawImage(T.drop[0][0].canvas, d.x - 4, d.y - 6);
        else { rect(ctx, d.x - 1, d.y - 2, 2, 4, P.dropBody); dot(ctx, d.x, d.y - 3, P.dropEdge); }
      } else {
        var u = clamp((d.y - sy + 4) / Math.max(4, S.floor - sy), 0, 1), rw = Math.round(2 + u * 9 * Math.max(0.5, S.k * 2));
        var a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * (1 - u);
        rect(ctx, d.x - rw, sy, 2, 1, '#ffffff'); rect(ctx, d.x + rw - 2, sy, 2, 1, '#ffffff');
        ctx.globalAlpha = a0;
      }
    },
    /* the veil over what stands in the water, and the surface line */
    over: function (ctx, S) {
      for (var i = 0; i < S.w; i += 2) {
        var sy = coverSurf(S, i);
        Tint.rect(ctx, S.x + i, sy, 2, S.floor - sy, P.water, 3);
        rect(ctx, S.x + i, sy, 2, 1, P.waterLine);
      }
    }
  };

  /* ============================================================== TUNE

     The finale's numbers: MASTER's ladder (the Dishwasher's equal, not
     above it), every key the engine reads. */
  var TUNE = {
    speedStart: 116,       /* a touch under the Dishwasher's 118: there is a new way of flying to learn */
    speedMax: 180,         /* MASTER's cap; the heat takes it to 279 and the floaters must still be seen */
    speedRamp: 0.85,       /* 180 by 75 s: the third cycle is at full pace */
    gapStart: 104,         /* the Kitchen's opening gap */
    gapMin: 82,            /* never under 82: a gap half in water is flown at two weights */
    gapRamp: 0.31,         /* 82 by 71 s */
    spacingStart: 226,     /* the house's */
    spacingMin: 184,       /* at 184 the open span is 142: a floater sits 57 px from either cap */
    spacingRamp: 0.44,
    gapDrift: 52,          /* neighbours' gaps: a swim between them is 52 px at most */
    spikeScore: 3,         /* the slot is the FLOATERS'; the program, not the score, decides if one is real */
    spikeChance: 1,        /* ask every gap: makeSpikes rolls its own odds by cycle (0.72, 0.88, 0.96) */
    spikeChanceMax: 1,
    dropScore: 3,          /* DRIP: with the program's first word */
    dropEvery: 1.7,        /* a drip every second and a half or so: measured, 1.9 left the finale under the Dishwasher */
    dropEveryMin: 0.9,     /* under water they sink for four seconds each: more than one a second is a wall */
    dropEveryRamp: 0.03,
    dropAheadMin: 110,     /* let go 110..230 px in from the right, the Kitchen's */
    dropAheadMax: 230,
    dropFallMin: 4,
    dropFallMax: 30,
    spicyChance: 0.05,     /* the HOT TOWEL */
    sourChance: 0.045,     /* the SLIVER */
    whirlChance: 0.04,     /* the unspooling roll */
    /* no goldChance: the BUBBLE is this bay's own roll (it comes up, not down) */
    boonChance: 0.026,     /* the ZZ plant: a finale's ration */
    boonGap: 11
  };

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, TUNE: TUNE, tiles: T,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: false, END_MIN: END_MIN,
    DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME, GOLD_GIFT: true,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat,
    drawOverlay: drawOverlay, drawFront: drawFront, postChars: postChars,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop,
    makeLitter: makeLitter, makeBoon: makeBoon,
    stepDrop: stepDrop, stepBoon: stepBoon, stepWorld: stepWorld, stepScreen: stepScreen,
    rectsFor: rectsFor,
    /* for the headless checks, read-only */
    tally: function () { return tallyNow; },
    force: function (phase, cycle, W, t) { view.force = { phase: phase, cycle: cycle || 1, W: W, t: t || 0 }; },
    boxes: function (on) { view.boxes = !!on; },
    surfaceAt: surfaceAt, CYC: CYC, WATER: WATER, FLOAT: FLOAT
  };
})();
