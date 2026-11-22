/* ------------------------------------------------------------------
   Land of Doodads - THE LAB / THE DEN (7-2)

   Under the loft bed in the third bedroom, at floor level, at night. The
   darkest bay of the room: the linen lamp glowing on the pine bench, the
   LED wire stapled along the bed's rail overhead, and everything else -
   the yellow bin of bricks, the air purifier, the cardboard, the black
   totes, the blue donkey - half seen in whatever colour the wire is.

   AND SOMEBODY HAS BUILT THE MARBLE RUN ALL THE WAY THROUGH IT.

   RUSH HOUR ON A MARBLE RUN. Between every pair of towers a clear CHUTE
   crosses the lane on the diagonal, from the funnel under one tower down
   to the bin under the one before it, and glass MARBLES roll down it in
   a convoy, evenly spaced, toward you.
     - THE CHUTE IS ONLY A TRACK. It is dim, see-through, has no box, and
       you fly straight through it.
     - THE MARBLES ARE THE TRAFFIC. Bright, round, hard-edged, and each
       one is a hit. You cross between them. NOTHING THAT HITS GLOWS.
     - THE ROOM'S RULE: a marble the colour of the light is not there.
       (So is a stack of YELLOW bins, under yellow light.) Clear marbles
       and steel ones are always there.
   The ladder: from 5 a chute in every other span, one colour to a chute;
   from 10 every span, mixed; from 14 the FAN, two chutes off one end
   with their convoys in anti-phase; from 20 the EXPRESS, a steel ball at
   1.7x announced by a bell and a streak down the whole chute a second
   ahead; from 26 the SKI-JUMP, a chute that stops short and throws its
   marbles across a dotted arc into the bin.

   HOW IT IS BUILT. A chute is a `spike` with no box. A marble on it is a
   `drop` (so the heat pops it, Saddam flicks it, a save clears it and
   Pepper draws where it is going) that carries its own direction and
   the distance it has left, and is moved by stepDrop a step at a time.
   A chute has to know BOTH its towers, and the engine only rolls a gap
   when its plank is born; so makePillar rolls the NEXT plank's gap
   itself, one ahead (the same clamp and the same drift the engine
   uses), and the chute over a span is whole, and running, before any of
   it is on the screen.

   All of the light is the room's (js/lab.js, Lab.led). THE WIRE IS THE
   LID AND IT KILLS. The floor is the striped duvet and it kills.

   Gifts: the heat is the FIREBALL (a red-hot marble with its flame
   standing off it), the spin a purple SWIRL whose arms leave the glass,
   the +5 the gold SHOOTER throwing four rays, the spare life the blue
   DONKEY. No sour here. A gift is never a ghost. A GIFT GLOWS (the
   house's gift glow, drawn by the engine for the whole room) AND IS
   NEVER A PLAIN DISC; the traffic is always a plain disc, and never
   glows.

   Same discipline as every other level file: everything is baked once
   in build(); nothing in a draw rolls a die or moves a clock.
------------------------------------------------------------------ */
'use strict';

var Den = (function () {

  var R = Lab.P, LED = Lab.LED, led = Lab.led;
  var CEIL = Lab.CEIL, FLOOR = Lab.FLOOR;
  var wrap = Lab.wrap, hash = Lab.hash, mix = Lab.mix, shades = Lab.shades;
  var glow = Lab.glow, blitBelowCeil = Lab.blitBelowCeil, rgba = Lab.rgba;
  var LANE_H = FLOOR - CEIL;                       /* 218 */
  var STRIP_Y = led.STRIP_Y;                       /* 20: the wire's top row */

  /* P: this bay's own pigments (the engine never reads P) */
  var P = {
    outline: '#120c1a', void: '#07061a',
    wall: '#6a6578', wallLow: '#474456', post: '#c9c6d0', postShade: '#8f8c9a',
    pine: R.pine, pineLit: '#e6bd80', pineShade: '#a57a42', pineDeep: '#74522a',
    lamp: R.denLamp, lampHot: '#fff6dc', lampWarm: R.denLampHot, lampBase: '#1c1a20',
    bin: R.bin, binLit: '#ffe46a', binShade: '#b88f0c', binDeep: '#7a5c06',
    navy: R.stripeNavy, navyDeep: '#142a6c', duvet: '#eef0f4', duvetShade: '#b9c0d4',
    slat: '#2a2622', slatLit: '#4a4238', slatDeep: '#14110f',
    /* the towers' three plastics: none of them a rule colour, so a tower
       never makes the light a promise it does not keep */
    tubeO: '#ff8a1e', tubeT: '#1fd0c0', tubeV: '#a05aff',
    chute: '#bfe6ff', steel: '#c9d0d8', steelDeep: '#5d6670',
    gold: '#f6c63a', goldHi: '#fff3b0', goldDeep: '#a8761a',
    fire: '#ff3b1e', fireHi: '#ffe08a', fireDeep: '#8a1208',
    swirl: '#a05aff', swirlHi: '#e9d8ff', swirlDeep: '#4a1f9a',
    donkey: '#2f6fe0', donkeyLit: '#7ab0ff', donkeyDeep: '#163a94',
    lifeJade: '#5fae9a', lifePale: '#93d8bd'
  };

  var FX = {
    motes: '#7a7488', motesHi: '#8f899c',          /* dust, barely: bright specks on a dark wall are stars */
    puff: '#d8d2c4', puffHi: '#ffffff',            /* something let go between the slats */
    ground: '#dfe4f2', groundHi: '#ffffff',        /* lint off the duvet                */
    splat: '#bfe6ff', splatHi: '#ffffff',          /* glass                             */
    hot: '#ff3b1e', hotMid: '#ff8a3a', hotHi: '#ffe08a',
    heat: '#ff5a2a', heatEdge: '#a01410',
    glowCore: '255,224,138', glowEdge: '255,90,42'
  };

  var WARN = {
    drop:    ['▼ THROUGH THE SLATS ▼', 'BRICKS AND STRAY MARBLES'],
    ceil:    ['▲ THE LED WIRE ▲', 'IT IS LIVE. DO NOT TOUCH.'],
    traffic: ['▲ TRAFFIC ▲', 'CROSS BETWEEN THE MARBLES'],
    light:   ['SAME COLOUR AS THE LIGHT', 'IS NOT THERE'],
    fan:     ['▲ TWO LANES ▲', 'ONE SPACE, THEN THE OTHER'],
    express: ['▲ EXPRESS ▲', 'IT DOES NOT STOP'],
    jump:    ['▲ SKI JUMP ▲', 'THE DOTS ARE THE ROAD']
  };

  var PREVIEW = { back: '#3a3350', backAlt: '#2a2440', seam: P.outline,
                  beam: P.tubeO, beamDark: '#8a4208', beamLight: '#ffc890',
                  ground: P.navy, groundDark: P.navyDeep, groundHi: P.duvet,
                  spike: R.red, spikeHi: '#ffb0b0', air: '#ffe2a8', gloom: P.void };

  var END_MIN = Lab.END_MIN, CEIL_KILLS = Lab.CEIL_KILLS;
  var BOON_NAME = 'DONKEY', GOLD_NAME = 'SHOOTER';
  var DROP_GRAV = 190, SPLAT_TIME = 1.6;

  /* THE TUNE. Kitchen-level (MASTER section 5: 1.0 K). The spacing is
     wide and stays wide - a chute needs a span to cross in. */
  var TUNE = {
    speedStart: 114, speedMax: 176, speedRamp: 0.85,   /* the Kitchen's own pace                          */
    gapStart: 106, gapMin: 82, gapRamp: 0.31,          /* never under 82: the wire kills                  */
    spacingStart: 236, spacingMin: 200, spacingRamp: 0.44,   /* 10 px wider than a Kitchen bay, all run   */
    gapDrift: 52,                                      /* (the bay rolls its own gaps with this number)   */
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,  /* the hazard slot is the traffic, built by makePillar */
    dropScore: 6, dropEvery: 2.6, dropEveryMin: 1.3, dropEveryRamp: 0.03,   /* sparse: the lane is busy   */
    dropAheadMin: 110, dropAheadMax: 220, dropFallMin: 4, dropFallMax: 30,
    spicyChance: 0.065, whirlChance: 0.05,             /* the gold is rolled by makeDrop (its own sprite) */
    boonChance: 0.03, boonGap: 10
  };

  /* ---------------------------------------------------------- the numbers */
  var W = 34;                  /* a tower's width                                           */
  var CAP = 9;                 /* the funnel tray / the bin's rim: 42 wide, this tall        */
  var SEG = 24;                /* a tube segment                                            */
  var V_OUT = 90, V_ON = 60;   /* px/s along the chute: outbound, and oncoming (it adds to the room's) */
  var D_OUT = 96, D_ON = 112;  /* px of chute between one train of marbles and the next     */
  var TRAIN_D = 12;            /* px between marbles in a train: nose to tail               */
  var EXPRESS_K = 1.7;         /* the steel ball's speed                                    */
  var TRAFFIC_AT = 5, EVERY_AT = 10, FAN_AT = 14, EXPRESS_AT = 20, JUMP_AT = 26;
  var OUT_P = 0.42, ON_P = 0.24;   /* a chute is outbound, or an oncoming crossing, this often (else over/under) */
  var FAN_P = 0.42, EXPRESS_P = 0.3, JUMP_P = 0.3;   /* (an express is asked for once per space, while the funnel is in reach) */
  var FAN_RISE = 42;           /* px between a fan's two chutes at their open end           */
  var JUMP_RUN = 48, JUMP_H = 13;   /* the ski-jump's hop: this far, this high              */
  var HOLD = 6;                /* s the wire holds a colour                                 */
  var GOLD_P = 0.03;
  var NEAR = 24;               /* px, heart to heart: a marble that passes this close is a near miss */
  var TOK_NEAR = 170, TOK_REST = 2.5;   /* a bin knocks only this close ahead of you (px), and this seldom (s) */
  /* marble colours: an index, so it is a number on the obstacle (Buster) */
  var NAMES = ['', 'red', 'yellow', 'green', 'blue', 'clear', 'steel'];
  var MHEX = ['', R.red, R.yellow, R.green, R.blue, '#dff3ff', P.steel];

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
  /* a 1 px ring of `col` under a sprite: a gift's keyline, a pillar's edge */
  function keyed(t, col) {
    var o = makeCanvas(t.w + 2, t.h + 2), c = o.ctx;
    [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(function (d) { c.drawImage(t.canvas, d[0], d[1]); });
    c.globalCompositeOperation = 'source-in'; c.fillStyle = col || '#ffffff'; c.fillRect(0, 0, o.w, o.h);
    c.globalCompositeOperation = 'source-over'; c.drawImage(t.canvas, 1, 1);
    return o;
  }

  /* ===================================================== THE ROOM, BAKED

     Side on, looking at the wall under the bed, eye at the bench's top,
     1.8 px to the centimetre (the lane is the 121 cm from the duvet to
     the slats). Planes, and one lap of 960 px of scroll brings them all
     round together:

       the WALL (0.4)       in shadow; the bed's white posts, the
                            baseboard, the yarn that hangs off the rail
       the FURNITURE (0.7)  the den as it stands, left to right: drawers,
                            cardboard, books, air purifier, the yellow
                            bin, THE BENCH and everything on it, the
                            bed's stair box
       two NEAR things (0.85) the black totes of bricks, the toy donkey

     THE DEN IS DARK. The furniture is baked once for every colour the
     wire can be - dimmed, and taken part of the way to a dark tone of
     that light - and drawn split at the moving front; then the LAMP puts
     its own warm pool back: a glow on the wall and a feathered patch of
     the furniture in its true colours. */
  var LAP = 960, PAR_WALL = 0.4, PAR_FUR = 0.7, PAR_NEAR = 0.85;
  var WALL_W = LAP * PAR_WALL, FUR_W = LAP * PAR_FUR, NEAR_W = LAP * PAR_NEAR;   /* 384, 672, 816 */
  var BENCH = { x: 292, y: LANE_H - 81, w: 268, h: 81 };
  var LAMP_X = 444, LAMP_Y = BENCH.y - 34;         /* the lamp's heart, in the furniture tile */
  var POOL_R = 160;

  function bakeWall() {
    var t = makeCanvas(WALL_W, LANE_H), c = t.ctx, y, i, r = mulberry32(7200);
    for (y = 0; y < LANE_H; y++) rect(c, 0, y, WALL_W, 1, mix(P.wall, P.wallLow, clamp((y - 40) / 160, 0, 1)));
    for (i = 0; i < 240; i++) dot(c, (r() * WALL_W) | 0, (r() * LANE_H) | 0, r() < 0.5 ? '#6e697c' : '#625e70');
    /* the baseboard: 10 cm of white along the bottom of the wall */
    rect(c, 0, LANE_H - 18, WALL_W, 18, '#5a5866'); rect(c, 0, LANE_H - 18, WALL_W, 1, '#7c7986'); rect(c, 0, LANE_H - 16, WALL_W, 1, '#3a3846');
    /* the bed's posts, white, 4 cm, floor to rail; a shade down each */
    var posts = [40, 232];
    for (i = 0; i < posts.length; i++) {
      rect(c, posts[i] + 7, 0, 3, LANE_H, 'rgba(20,16,30,0.20)');
      rect(c, posts[i], 0, 7, LANE_H, P.post); rect(c, posts[i], 0, 1, LANE_H, '#a9a6b4'); rect(c, posts[i] + 5, 0, 2, LANE_H, P.postShade);
    }
    /* the rail the slats sit on, seen from under: a pale band along the top */
    rect(c, 0, 0, WALL_W, 5, '#6e6b7a'); rect(c, 0, 5, WALL_W, 1, '#2a2832'); rect(c, 0, 6, WALL_W, 2, 'rgba(20,16,30,0.22)');
    for (i = 14; i < WALL_W; i += 48) rect(c, i, 2, 2, 2, '#4a4852');            /* its screw holes */
    /* the grey yarn loop that hangs off it (IMG_0669), and the black tuft */
    var yx = 150, pts = [[0, 0], [1, 6], [-2, 13], [-5, 19], [-3, 25], [2, 27], [5, 22], [7, 15], [5, 8], [8, 2]];
    for (i = 0; i < pts.length - 1; i++) {
      var a = pts[i], b = pts[i + 1], n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (var k = 0; k <= n; k++) dot(c, yx + Math.round(a[0] + (b[0] - a[0]) * k / n), 6 + Math.round(a[1] + (b[1] - a[1]) * k / n), '#2a2832');
    }
    /* the black mattress straps sagging off the slats, and the LED wire's
       slack looping down between its staples (IMG_0668, 0669) */
    var sag = [[20, 70, 26], [96, 60, 18], [176, 84, 34], [268, 72, 22], [330, 50, 16]];
    for (i = 0; i < sag.length; i++) for (var q = 0; q <= sag[i][1]; q++) {
      var sy = 6 + Math.round(Math.sin(q / sag[i][1] * Math.PI) * sag[i][2]);
      rect(c, sag[i][0] + q, sy, 1, i & 1 ? 1 : 3, i & 1 ? '#2a2832' : '#17151c');
    }
    rect(c, 122, 5, 3, 9, '#1c1a20'); rect(c, 121, 12, 5, 4, '#1c1a20'); dot(c, 120, 15, '#1c1a20'); dot(c, 126, 16, '#1c1a20');
    return t;
  }

  var LOOSE = [R.red, R.yellow, R.green, R.blue, R.orange, R.purple, R.brickWhite, '#22d0c0', '#ff5aa0'];
  /* a little generic figure, 5 wide and 11 tall, standing on yb */
  function figure(c, x, yb, torso, legs, hat) {
    rect(c, x + 1, yb - 11, 3, 3, '#ffd21f'); dot(c, x + 1, yb - 10, '#3a2a10'); dot(c, x + 3, yb - 10, '#3a2a10');
    if (hat) rect(c, x, yb - 12, 5, 2, hat);
    rect(c, x, yb - 8, 5, 4, torso); rect(c, x, yb - 4, 2, 4, legs); rect(c, x + 3, yb - 4, 2, 4, legs);
  }

  /* THE FURNITURE, in its true colours (the light is put on afterwards) */
  function paintFurniture(c) {
    var D = LANE_H, r = mulberry32(669), x, y, i;

    /* THE DRAWER UNIT at the desk's end: white, five drawers, a scoop for a handle */
    rect(c, 6, D - 126, 65, 126, R.white); rect(c, 6, D - 126, 65, 1, '#ffffff'); rect(c, 69, D - 126, 2, 126, R.whiteShade);
    for (i = 0; i < 5; i++) {
      y = D - 124 + i * 25;
      rect(c, 8, y + 23, 60, 1, '#b9bcc2'); rect(c, 30, y + 1, 18, 3, '#8f939a'); rect(c, 32, y + 4, 14, 1, '#8f939a');
    }

    var SB = [['#1e63d6', 40, 16], ['#e3262e', 34, 13], ['#ffd21f', 44, 12], ['#22b8a8', 30, 14], ['#7b3fc4', 38, 12]], sby = D - 126;
    for (i = 0; i < SB.length; i++) {
      var sbx = 8 + ((i * 13) % 20); sby -= SB[i][2];
      Lab.brick(c, sbx, sby, SB[i][1], SB[i][2], SB[i][0], 0);
      rect(c, sbx + 3, sby + 3, 10, SB[i][2] - 6, '#f4f2ec'); rect(c, sbx + 5, sby + 5, 4, 3, SB[(i + 2) % 5][0]); rect(c, sbx + 17, sby + 4, 9, 2, '#ffe23a');
    }
    Lab.brick(c, 50, D - 136, 14, 10, R.green, 2); Lab.brick(c, 52, D - 146, 10, 10, R.orange, 2); figure(c, 55, D - 148, R.red, R.blue, R.yellow);

    /* CARDBOARD SHEETS leaning on it: cut edges like a jigsaw, sticky notes */
    var cb = [[78, 142, 30], [84, 128, 30]];
    for (i = 0; i < cb.length; i++) {
      x = cb[i][0];
      for (y = 0; y < cb[i][1]; y++) {
        var lean = Math.round(y * 0.16), nib = ((y + i * 9) % 22) < 7 ? 3 : 0;
        rect(c, x + lean - nib, D - cb[i][1] + y, cb[i][2] + nib, 1, i ? R.cardboard : '#9a7446');
      }
      rect(c, x + 2, D - cb[i][1], cb[i][2] - 4, 1, '#d8b282');
    }
    for (y = D - 122; y < D - 6; y += 3) rect(c, 88 + Math.round((y - D + 128) * 0.16), y, 30, 1, '#a57c4c');
    rect(c, 98, D - 78, 7, 7, '#ff5aa0'); rect(c, 108, D - 62, 7, 7, '#ffe23a'); rect(c, 100, D - 44, 6, 6, '#22e06a'); rect(c, 111, D - 30, 6, 6, '#8a3dff'); rect(c, 96, D - 108, 7, 7, '#1fd8ff'); rect(c, 106, D - 94, 6, 6, '#ff8a1e');

    /* three PICTURE BOOKS standing against the purifier */
    rect(c, 122, D - 54, 4, 54, '#2fae5a'); rect(c, 126, D - 50, 4, 50, '#ffd21f'); rect(c, 130, D - 56, 4, 56, '#e3262e');
    rect(c, 122, D - 54, 1, 54, '#8ae0a8'); rect(c, 130, D - 56, 1, 56, '#ff8a8a'); rect(c, 127, D - 40, 2, 12, '#b08a10');

    /* THE AIR PURIFIER: a white shell with rounded shoulders, a charcoal grille */
    var ax = 138, aw = 72, ah = 108, ay = D - ah;
    rect(c, ax + 2, ay, aw - 4, ah, R.white); rect(c, ax, ay + 3, aw, ah - 3, R.white); rect(c, ax + 1, ay + 1, aw - 2, 2, R.white);
    rect(c, ax + 2, ay, aw - 4, 1, '#ffffff'); rect(c, ax + aw - 2, ay + 4, 2, ah - 4, R.whiteShade);
    rect(c, ax + 7, ay + 9, aw - 14, ah - 16, '#4a4c52'); rect(c, ax + 9, ay + 7, aw - 18, 2, '#4a4c52');
    rect(c, ax + 9, ay + 13, aw - 18, ah - 24, '#5d6066');
    for (y = ay + 15; y < ay + ah - 12; y += 2) for (x = ax + 10 + ((y >> 1) & 1); x < ax + aw - 10; x += 2) dot(c, x, y, '#44464c');
    rect(c, ax + aw / 2 - 5, ay + 3, 10, 3, '#c9ccd2'); rect(c, ax + aw / 2 - 2, ay - 2, 4, 3, '#b9bcc2');

    /* THE YELLOW BIN: zip bags of bricks heaped in it, the red-and-white
       tower standing up out of them */
    var bx = 218, bw = 72, by = D - 27;
    var rd = shades(R.red);
    rect(c, bx + 34, by - 54, 12, 20, R.red); rect(c, bx + 34, by - 54, 1, 20, rd.lit); rect(c, bx + 44, by - 54, 2, 20, rd.shade);
    rect(c, bx + 40, by - 60, 8, 6, R.red); rect(c, bx + 36, by - 56, 3, 2, R.red);
    rect(c, bx + 32, by - 34, 16, 14, R.brickWhite); rect(c, bx + 32, by - 34, 16, 1, '#ffffff');
    for (y = by - 32; y < by - 20; y += 2) rect(c, bx + 32, y, 16, 1, '#d2d2d2');
    rect(c, bx + 36, by - 20, 10, 8, R.orange);
    /* the bags: clear, crumpled, a pink zip across each */
    var bags = [[4, 20, 30, 20], [26, 26, 30, 26], [44, 16, 24, 16], [-10, 12, 22, 14], [58, 30, 20, 16]];
    for (i = 0; i < bags.length; i++) {
      var gx = bx + bags[i][0], gy = by - bags[i][1], gw = bags[i][2], gh = bags[i][3];
      rect(c, gx, gy, gw, gh, 'rgba(226,236,244,0.78)'); frame(c, gx, gy, gw, gh, '#c9d6e0');
      for (var q = 0; q < 46; q++) dot(c, gx + 2 + ((r() * (gw - 4)) | 0), gy + 6 + ((r() * (gh - 7)) | 0), LOOSE[(r() * LOOSE.length) | 0]);
      rect(c, gx, gy + 2, gw, 2, '#ff5a8a'); rect(c, gx + gw - 6, gy + 1, 6, 4, '#ff2a6a');
      dot(c, gx + 3, gy + 6, '#ffffff'); dot(c, gx + 4, gy + 7, '#ffffff');
    }
    rect(c, bx, by, bw, 27, P.bin); rect(c, bx - 2, by, bw + 4, 5, P.binLit); rect(c, bx - 2, by + 5, bw + 4, 1, P.binShade);
    rect(c, bx + bw - 3, by + 6, 3, 21, P.binShade); rect(c, bx, by + 25, bw, 2, P.binDeep);
    rect(c, bx + 10, by + 11, 22, 10, '#f4f2ec'); rect(c, bx + 13, by + 14, 14, 1, '#8a8780'); rect(c, bx + 13, by + 17, 10, 1, '#8a8780');

    /* THE PINE BENCH: a plain box of boards, its lid a board proud of the front */
    var B = BENCH;
    rect(c, B.x, B.y, B.w, B.h, P.pine);
    rect(c, B.x - 3, B.y, B.w + 6, 9, P.pineLit); rect(c, B.x - 3, B.y, B.w + 6, 1, '#f6d8a4'); rect(c, B.x - 3, B.y + 9, B.w + 6, 2, P.pineShade);
    rect(c, B.x, B.y + 11, B.w, 1, P.pineDeep);
    for (i = 0; i < 70; i++) { x = B.x + 2 + ((r() * (B.w - 30)) | 0); y = B.y + 14 + ((r() * (B.h - 18)) | 0); rect(c, x, y, 6 + ((r() * 22) | 0), 1, r() < 0.5 ? '#d8aa6a' : '#b88a4c'); }
    rect(c, B.x + 96, B.y + 30, 5, 3, '#8a6232'); rect(c, B.x + 200, B.y + 52, 4, 3, '#8a6232');      /* knots */
    rect(c, B.x, B.y + 44, B.w, 1, P.pineShade); rect(c, B.x + B.w - 2, B.y + 11, 2, B.h - 11, P.pineShade); rect(c, B.x, B.y + B.h - 2, B.w, 2, P.pineDeep);

    var by0 = B.y;
    /* the charger cube and its lead */
    rect(c, B.x + 12, by0 - 6, 6, 6, '#f4f2ec'); rect(c, B.x + 18, by0 - 4, 3, 1, '#b9b6ae');
    for (i = 0; i < 26; i++) dot(c, B.x + 21 + i, by0 - 2 - Math.round(Math.sin(i * 0.5) * 1.4), '#1c1a20');
    /* THE MARBLE RUN, in its two white boxes, one askew on the other */
    rect(c, B.x + 30, by0 - 12, 70, 12, '#f1efe9'); rect(c, B.x + 30, by0 - 12, 70, 1, '#ffffff'); rect(c, B.x + 98, by0 - 12, 2, 12, '#c4c2ba'); rect(c, B.x + 30, by0 - 1, 70, 1, '#a9a69e');
    Font.draw(c, 'MARBLE RUN', B.x + 34, by0 - 10, { scale: 1, colour: '#2a2630' });
    rect(c, B.x + 26, by0 - 23, 66, 11, '#f7f5f0'); rect(c, B.x + 26, by0 - 23, 66, 1, '#ffffff'); rect(c, B.x + 26, by0 - 13, 66, 1, '#b9b6ae');
    /* the maker's name is nobody's: where else would a doodad race marbles */
    Font.draw(c, 'DOODADROME', B.x + 30, by0 - 21, { scale: 1, colour: '#c8452a' });
    /* the yellow loader: blue beam arm up, black wheels */
    var lx = B.x + 108;
    rect(c, lx, by0 - 9, 14, 6, R.yellow); rect(c, lx, by0 - 9, 14, 1, '#fff0a0'); rect(c, lx + 1, by0 - 4, 5, 4, '#1c1a20'); rect(c, lx + 9, by0 - 4, 5, 4, '#1c1a20');
    rect(c, lx + 5, by0 - 21, 3, 12, R.blue); rect(c, lx + 2, by0 - 23, 10, 3, '#1c1a20'); rect(c, lx + 3, by0 - 24, 3, 1, R.green); rect(c, lx + 8, by0 - 15, 3, 3, R.yellow);
    /* THE LAMP: a slim cylinder of coarse linen on a black disc */
    var mx = LAMP_X - 12, my = by0 - 60;
    rect(c, mx + 2, by0 - 4, 20, 4, P.lampBase); rect(c, mx + 3, by0 - 5, 18, 1, '#3a3640'); rect(c, mx + 4, by0 - 1, 16, 1, '#8f939a');
    rect(c, mx, my, 24, 56, P.lamp); rect(c, mx + 4, my + 4, 16, 50, '#ffe9b8'); rect(c, mx + 7, my + 12, 10, 38, P.lampHot);
    for (y = my + 1; y < my + 56; y += 3) rect(c, mx, y, 24, 1, 'rgba(190,140,60,0.30)');
    for (x = mx + 1; x < mx + 24; x += 3) rect(c, x, my, 1, 56, 'rgba(190,140,60,0.22)');
    rect(c, mx, my, 24, 1, '#fff6dc'); rect(c, mx, my + 55, 24, 1, P.lampWarm); rect(c, mx, my, 1, 56, P.lampWarm); rect(c, mx + 23, my, 1, 56, P.lampWarm);
    /* its cord over the bench's edge, the switch a third of the way down */
    for (i = 0; i < 46; i++) dot(c, LAMP_X + 2 - Math.round(Math.sin(i * 0.11) * 5), by0 + i, '#1c1a20');
    rect(c, LAMP_X - 4, by0 + 22, 5, 11, '#1c1a20'); rect(c, LAMP_X - 3, by0 + 25, 3, 3, '#4a4852');
    for (i = 46; i < 81; i++) dot(c, LAMP_X - 3 + Math.round(Math.sin(i * 0.2) * 2), by0 + i, '#1c1a20');
    /* THE SET BOX, propped open: yellow tray, its lid stood up showing
       the picture (cars, at night, on a blue ground - and nobody's mark) */
    var sx = B.x + 172;
    rect(c, sx, by0 - 13, 46, 13, '#f2b81e'); rect(c, sx, by0 - 13, 46, 1, '#ffe08a'); rect(c, sx + 44, by0 - 13, 2, 13, '#b88208'); rect(c, sx + 4, by0 - 9, 9, 6, '#f4f2ec');
    for (y = 0; y < 30; y++) rect(c, sx + 6 + Math.round(y * 0.42), by0 - 43 + y, 34, 1, y < 2 ? '#8ab4ff' : '#1e4fb8');
    rect(c, sx + 14, by0 - 38, 12, 6, '#12203f'); rect(c, sx + 16, by0 - 36, 3, 2, '#ffd21f'); rect(c, sx + 22, by0 - 36, 3, 2, '#ff5aa0');
    rect(c, sx + 26, by0 - 28, 13, 6, '#22d0c0'); rect(c, sx + 28, by0 - 26, 3, 2, '#12203f'); rect(c, sx + 34, by0 - 26, 3, 2, '#12203f');
    rect(c, sx + 19, by0 - 20, 10, 5, '#e3262e'); rect(c, sx + 31, by0 - 19, 7, 4, '#ffd21f');
    /* the tray of sorted bits behind, and the scatter of little builds in front */
    rect(c, sx + 52, by0 - 9, 44, 9, '#2a2630'); rect(c, sx + 52, by0 - 9, 44, 1, '#c99a5b'); rect(c, sx + 52, by0 - 2, 44, 2, '#c99a5b');
    for (i = 0; i < 12; i++) rect(c, sx + 54 + i * 3 + (i > 5 ? 2 : 0), by0 - 12 - (hash(i * 7) & 1), 2, 4, LOOSE[i % LOOSE.length]);
    for (i = 0; i < 90; i++) {
      x = B.x + 8 + ((r() * (B.w - 50)) | 0);
      var lw = 2 + ((r() * 3) | 0);
      Lab.brick(c, x, by0 - 2 - ((r() * 3) | 0), lw + 2, 2 + ((r() * 3) | 0), LOOSE[(r() * LOOSE.length) | 0], r() < 0.3 ? 1 : 0);
    }
    figure(c, sx + 60, by0, R.red, '#1c1a20', '#1c1a20'); figure(c, sx + 74, by0, R.brickWhite, R.blue, R.orange); figure(c, sx + 88, by0, '#22d0c0', '#5b6066', 0);
    rect(c, sx + 96, by0 - 5, 6, 5, '#1c1a20'); rect(c, sx + 98, by0 - 3, 2, 2, '#8f939a');         /* a tyre */
    figure(c, sx + 104, by0, R.purple, '#1c1a20', R.yellow); figure(c, sx + 112, by0, R.orange, R.green, 0); figure(c, B.x + 140, by0, R.green, R.red, '#1c1a20'); figure(c, B.x + 6, by0, R.blue, R.yellow, R.red);
    /* a second set box behind the first (IMG_0669), red, its flap up */
    rect(c, sx + 60, by0 - 22, 28, 22, '#e3262e'); rect(c, sx + 60, by0 - 22, 28, 1, '#ff8a8a'); rect(c, sx + 63, by0 - 18, 12, 9, '#fff3d0'); rect(c, sx + 65, by0 - 16, 5, 4, R.blue); rect(c, sx + 78, by0 - 17, 7, 2, '#ffe23a');
    for (y = 0; y < 12; y++) rect(c, sx + 60 - Math.round(y * 0.5), by0 - 34 + y, 28, 1, '#c21a22');
    /* small builds standing in the scatter */
    Lab.brick(c, B.x + 124, by0 - 30, 12, 8, R.blue, 2); Lab.brick(c, sx + 118, by0 - 8, 10, 6, R.green, 2);
    /* THE BED'S STAIR BOX: white, a tread and a riser, slats up its side to the rail */
    var qx = 584, qw = 88;
    rect(c, qx, D - 118, qw, 118, R.white); rect(c, qx, D - 118, qw, 1, '#ffffff'); rect(c, qx, D - 118, 2, 118, '#ffffff');
    rect(c, qx + 4, D - 112, qw - 8, 50, '#e4e1d8'); frame(c, qx + 4, D - 112, qw - 8, 50, '#c4c2ba');
    rect(c, qx + 4, D - 56, qw - 8, 52, '#e4e1d8'); frame(c, qx + 4, D - 56, qw - 8, 52, '#c4c2ba');
    rect(c, qx + qw - 14, D - 90, 2, 2, '#8f939a'); rect(c, qx + qw - 14, D - 30, 2, 2, '#8f939a');
    for (x = qx + 6; x < qx + qw - 4; x += 14) { rect(c, x, 8, 7, D - 126, R.white); rect(c, x, 8, 1, D - 126, '#ffffff'); rect(c, x + 5, 8, 2, D - 126, R.whiteShade); }
    rect(c, qx, D - 124, qw, 6, R.white); rect(c, qx, D - 124, qw, 1, '#ffffff'); rect(c, qx, D - 119, qw, 1, R.whiteShade);
  }

  /* ONE COLOUR OF THE WIRE ON A PLANE: half its own colour, half a dark
     tone of the light, so a yellow bin is still a yellow bin in a blue room */
  function inLight(src, name, k) {
    var o = makeCanvas(src.w, src.h), c = o.ctx;
    c.drawImage(src.canvas, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = rgba(mix(P.void, LED[name], name === 'white' ? 0.18 : 0.36), k);
    c.fillRect(0, 0, o.w, o.h);
    c.globalCompositeOperation = 'source-over';
    return o;
  }

  function bakeRoom() {
    var name, i;
    T.wall = bakeWall();
    var art = makeCanvas(FUR_W, LANE_H);
    paintFurniture(art.ctx);
    T.furArt = art;
    T.fur = {};
    for (name in LED) T.fur[name] = inLight(art, name, 0.46);
    /* THE TOYS KEEP THEIR OWN COLOURS (the owner's "saturate the colors"):
       the furniture's truly saturated pixels alone - the bin, the bricks,
       the books, the set box, the loader - a touch dimmed for the dark,
       laid back over the dim plane through the room's led.layer() */
    T.furViv = led.vivid(art, 0.5);
    T.furViv.ctx.globalCompositeOperation = 'source-atop';
    T.furViv.ctx.fillStyle = rgba(P.void, 0.06); T.furViv.ctx.fillRect(0, 0, FUR_W, LANE_H);
    T.furViv.ctx.globalCompositeOperation = 'source-over';
    /* THE LAMP'S PATCH: the furniture round it in its true colours, warmed,
       feathered out to nothing at POOL_R */
    var pw = POOL_R * 2, ph = LANE_H, p = makeCanvas(pw, ph), c = p.ctx;
    c.drawImage(art.canvas, -(LAMP_X - POOL_R), 0);
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = 'rgba(255,200,110,0.12)'; c.fillRect(0, 0, pw, ph);
    c.globalCompositeOperation = 'destination-in';
    var g = c.createRadialGradient(POOL_R, LAMP_Y, 44, POOL_R, LAMP_Y, POOL_R);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.5, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, pw, ph);
    c.globalCompositeOperation = 'source-over';
    T.patch = p;
    /* THE POOL on the wall behind it (added), and the small hot halo a
       lamp PILLAR wears */
    T.pool = radial(POOL_R + 24, '255,196,110', 0.62);
    T.halo = radial(64, '255,214,140', 0.42);

    /* THE TWO NEAR THINGS */
    var tt = makeCanvas(150, 70);
    c = tt.ctx;
    for (i = 0; i < 2; i++) {
      var x = i * 62, w = 86;
      rect(c, x + 4, 12, w - 8, 58, '#17161c'); rect(c, x, 6, w, 8, '#24222a'); rect(c, x, 6, w, 1, '#4a4852'); rect(c, x, 13, w, 1, '#0c0b10');
      rect(c, x + w - 8, 14, 4, 56, '#0c0b10'); rect(c, x + 8, 30, 3, 26, '#24222a');
      var rr = mulberry32(700 + i);
      for (var q = 0; q < 40; q++) Lab.brick(c, x + 6 + ((rr() * (w - 20)) | 0), ((rr() * 6) | 0), 4 + ((rr() * 3) | 0) * 2, 3, q % 4 === 0 ? '#8d9299' : LOOSE[q % LOOSE.length], q % 5 === 0 ? 1 : 0);
    }
    rect(c, 96, 0, 14, 6, '#f2b81e'); rect(c, 96, 0, 14, 1, '#ffe08a');
    T.totes = lights(tt, 0.4);
    T.totesViv = led.vivid(tt, 0.5);
    /* the toy donkey, head and ears over the duvet: plain blue rubber
       (IMG_0718). No mane: it has none. */
    var hh = grid(['....b.b.......', '...bBbBb......', '...bBBBb......', '...bBBBBbb....', '...bBBBBBBbb..', '...bBwkBBBBBb.', '...bBBBBBBBBBb', '...bBBBBBBBkBb',
                   '...bBBBBBBBBb.', '...bBBBBbbbb..', '...bBBBBb.....', '...bBBBBb.....', '...bBBBBb.....', '..bBBBBBb.....', '..bBBBBBBb....', '..bBBBBBBb....'],
                  { b: '#1650b8', B: '#3a8fff', w: '#ffffff', k: '#12203f' });
    var big = makeCanvas(28, 32);
    big.ctx.imageSmoothingEnabled = false; big.ctx.drawImage(hh.canvas, 0, 0, 28, 32);
    T.horse = lights(big);
    T.horseArt = big;
  }
  function lights(src, k) { var o = {}; for (var name in LED) o[name] = inLight(src, name, k || 0.56); return o; }
  function radial(r, rgb, a) {
    var t = makeCanvas(r * 2, r * 2), g = t.ctx.createRadialGradient(r, r, 2, r, r, r);
    g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(0.5, 'rgba(' + rgb + ',' + (a * 0.42).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    t.ctx.fillStyle = g; t.ctx.fillRect(0, 0, r * 2, r * 2);
    return t;
  }

  /* THE LID, rows 0..19: the underside of the bed. The mattress's
     triangle sheet seen through the gaps, the slats in shadow at a
     22 px pitch, the black strap that sags across them, and the rail
     the wire is stapled to. The wire itself is the room's (led.diodes). */
  var LID_W = 264;
  function bakeLid() {
    var t = makeCanvas(LID_W, CEIL), c = t.ctx, x, y, i;
    var TRI = [R.sheetRed, R.sheetNavy, R.sheetWhite, '#8fb8c8'];
    for (y = 0; y < 14; y++) for (x = 0; x < LID_W; x++) {
      var cx = Math.floor(x / 8), cy = Math.floor(y / 7), u = x % 8, v = y % 7;
      var up = ((cx + cy) & 1) ? (u * 7 > v * 8) : (u * 7 + v * 8 < 56);
      dot(c, x, y, TRI[hash(cx * 13 + cy * 7 + (up ? 3 : 0)) % 4]);
    }
    Tint.rect(c, 0, 0, LID_W, 14, P.void, 9);
    for (x = 4; x < LID_W; x += 22) {
      rect(c, x, 0, 14, 15, P.slat); rect(c, x, 14, 14, 1, P.slatLit); rect(c, x, 0, 1, 15, P.slatLit); rect(c, x + 13, 0, 1, 15, P.slatDeep);
      rect(c, x + 3, 5, 6, 1, P.slatDeep); rect(c, x + 6, 10, 5, 1, P.slatDeep);
    }
    /* the strap: black webbing, sagging slat to slat */
    for (x = 0; x < LID_W; x++) { y = 8 + Math.round(Math.sin(x / LID_W * TAU * 3) * 3.4); rect(c, x, y, 1, 2, '#0a090c'); }
    /* the rail: a dark board, lit along its lower edge by the wire under it */
    rect(c, 0, 15, LID_W, 5, P.slat); rect(c, 0, 15, LID_W, 1, P.slatDeep); rect(c, 0, 19, LID_W, 1, P.slatLit);
    for (i = 10; i < LID_W; i += 33) { rect(c, i, 17, 3, 1, '#8f939a'); }          /* staples */
    return t;
  }

  /* THE DUVET, rows FLOOR..270: navy and white stripes 10 px wide,
     running away from us and bending over the folds; at one end the
     plain blue blanket's edge */
  function bakeDuvet() {
    var Wd = 480, H = VH - FLOOR, t = makeCanvas(Wd, H), c = t.ctx, x, y;
    for (y = 0; y < H; y++) for (x = 0; x < Wd; x++) {
      var fold = Math.sin(x * TAU / 160) * 4 + Math.sin(x * TAU / 60 + 1.3) * 1.5;
      var u = x + Math.sin((y + fold) * 0.2 + x * 0.013) * 1.1 + (y - 8) * 0.3 * Math.sin(x * TAU / 240);
      var navy = wrap(Math.floor(u / 10), 2) === 0;
      var sh = Math.cos(x * TAU / 160) * 0.5 + 0.5;            /* in the fold's shade */
      var col = navy ? mix(P.navy, P.navyDeep, sh * 0.7) : mix(P.duvet, P.duvetShade, sh * 0.8);
      dot(c, x, y, col);
    }
    /* the blanket: a lump of plain blue over the stripes */
    for (x = 356; x < 452; x++) {
      var top = 4 + Math.round(Math.abs(Math.sin((x - 356) / 96 * Math.PI)) * -3 + 3 + Math.sin(x * 0.3));
      rect(c, x, top, 1, H - top, '#1a44b8'); dot(c, x, top, '#4a7ae8');
      if ((x % 17) === 3) rect(c, x, top + 2, 1, H, '#12328c');
    }
    rect(c, 0, 0, Wd, 1, '#ffffff'); Tint.rect(c, 0, 1, Wd, 2, '#ffffff', 5);
    Tint.rect(c, 0, H - 8, Wd, 8, P.void, 5);
    return t;
  }

  /* ================================================== THE TOWERS, BAKED

     TOP: the marble run's own towers, hanging from the slats: 24 px
     lengths of clear tube in orange, teal and violet with a flange at
     every joint, and a funnel tray for a cap. Drawn as saturated,
     outlined, highlighted plastic: SOLID, at a glance.
     BOTTOM, four kinds: a stack of the yellow bins (v 0), set boxes on
     end (v 1), the lamp standing on a pile of boxes (v 2), the air
     purifier (v 3). */
  var TUBE = [P.tubeO, P.tubeT, P.tubeV];
  function bakeTube(hex) {
    var t = makeCanvas(W, SEG), c = t.ctx, s = shades(hex);
    rect(c, 3, 0, 28, SEG, P.outline);
    rect(c, 4, 0, 26, SEG, s.base);
    rect(c, 4, 0, 3, SEG, s.shade); rect(c, 25, 0, 5, SEG, s.shade); rect(c, 28, 0, 2, SEG, s.dark);
    rect(c, 9, 0, 4, SEG, s.lit); rect(c, 10, 0, 1, SEG, '#ffffff'); rect(c, 21, 0, 1, SEG, s.lit);
    /* the flange: the full 34, four rows, at the top of every length */
    rect(c, 0, 0, W, 5, P.outline); rect(c, 1, 0, W - 2, 4, s.base); rect(c, 1, 0, W - 2, 1, s.lit); rect(c, 1, 3, W - 2, 1, s.dark);
    rect(c, 9, 1, 5, 1, '#ffffff');
    /* a slot in the tube's side, and the dark of the bore behind it */
    rect(c, 14, 10, 6, 8, s.dark); rect(c, 15, 11, 4, 6, mix(hex, P.void, 0.78));
    return t;
  }
  function bakeTowers() {
    var c, t, i, y, x, s;
    T.tube = [bakeTube(TUBE[0]), bakeTube(TUBE[1]), bakeTube(TUBE[2])];
    /* the funnel tray: pale clear plastic, flaring to 42 at its lip */
    t = makeCanvas(W + 8, CAP); c = t.ctx;
    rect(c, 6, 0, 30, 3, P.outline); rect(c, 7, 0, 28, 3, '#9fc4dc'); rect(c, 7, 0, 28, 1, '#dff3ff');
    rect(c, 2, 3, 38, 3, P.outline); rect(c, 3, 3, 36, 3, '#c4e2f4'); rect(c, 3, 3, 36, 1, '#ffffff');
    rect(c, 0, 5, 42, 4, P.outline); rect(c, 1, 5, 40, 3, '#e9f6ff'); rect(c, 1, 7, 40, 1, '#8fb4cc'); rect(c, 4, 5, 10, 1, '#ffffff');
    T.funnel = t;

    /* v 0: THE YELLOW BIN, 22 px to a bin, lip up */
    t = makeCanvas(W, 22); c = t.ctx; s = shades(P.bin);
    rect(c, 0, 0, W, 22, P.outline); rect(c, 1, 0, W - 2, 21, P.bin);
    rect(c, 1, 0, W - 2, 4, P.binLit); rect(c, 1, 4, W - 2, 1, P.binShade); rect(c, W - 5, 5, 4, 16, P.binShade); rect(c, 1, 20, W - 2, 1, P.binDeep);
    rect(c, 3, 6, 2, 13, P.binLit); rect(c, 10, 6, 13, 13, '#f4f2ec'); c.drawImage(led.tiles.icon.yellow.canvas, 12, 8);
    T.binTile = t;
    t = makeCanvas(W + 8, CAP); c = t.ctx;
    rect(c, 0, 0, 42, CAP, P.outline); rect(c, 1, 1, 40, 7, P.bin); rect(c, 1, 1, 40, 2, P.binLit); rect(c, 1, 7, 40, 1, P.binDeep); rect(c, 14, 4, 14, 2, P.binShade);
    T.binCap = t;

    /* v 1: SET BOXES ON END: a 34 x 192 column of them, read from the floor up */
    t = makeCanvas(W, 192); c = t.ctx;
    var BOXC = ['#1e63d6', '#e3262e', '#22b8a8', '#7b3fc4', '#ff8a1e', '#1fae4b', '#e8508a'], r = mulberry32(7202);
    y = 192; i = 0;
    while (y > 0) {
      var h = 22 + ((r() * 4) | 0) * 6, col = BOXC[i % BOXC.length]; s = shades(col);
      y -= h;
      rect(c, 0, y, W, h, P.outline); rect(c, 1, y + 1, W - 2, h - 2, col); rect(c, 1, y + 1, W - 2, 1, s.lit); rect(c, W - 4, y + 2, 3, h - 3, s.shade);
      rect(c, 4, y + 4, 12, h - 8, mix(col, '#ffffff', 0.82)); rect(c, 6, y + 6, 5, 4, BOXC[(i + 3) % BOXC.length]); rect(c, 6, y + h - 9, 8, 2, s.shade);
      rect(c, 19, y + 5, 9, 2, '#ffe23a'); rect(c, 19, y + 9, 6, 1, s.lit);
      i++;
    }
    T.boxTile = t;
    t = makeCanvas(W + 8, CAP); c = t.ctx; s = shades('#e3262e');
    rect(c, 0, 0, 42, CAP, P.outline); rect(c, 1, 1, 40, 7, '#e3262e'); rect(c, 1, 1, 40, 1, s.lit); rect(c, 1, 7, 40, 1, s.dark); rect(c, 5, 3, 12, 3, '#fff3d0'); rect(c, 30, 3, 7, 3, '#ffe23a');
    T.boxCap = t;

    /* v 2: A PILE OF PICTURE BOOKS, flat, spines out: 6 px a book.
       (It was the lamp once; he has one lamp, and it is on the bench.) */
    t = makeCanvas(W, 96); c = t.ctx;
    var BK = ['#2fae5a', '#ffd21f', '#e3262e', '#1e63d6', '#ff8a1e', '#8a3dff', '#22b8a8', '#ff5aa0'];
    for (i = 0; i < 16; i++) {
      var bc = BK[(i * 3) % 8], bs = shades(bc), ins = hash(i * 11) % 3;
      rect(c, 0, i * 6, W, 6, P.outline); rect(c, 1 + ins, i * 6, W - 2 - ins, 5, bc); rect(c, 1 + ins, i * 6, W - 2 - ins, 1, bs.lit);
      rect(c, W - 5, i * 6 + 1, 4, 3, '#f4f2ec'); rect(c, 6 + ins, i * 6 + 2, 10, 1, bs.dark);
    }
    T.bookTile = t;
    t = makeCanvas(W + 8, CAP); c = t.ctx; s = shades('#1e63d6');
    rect(c, 0, 0, 42, CAP, P.outline); rect(c, 1, 1, 40, 7, '#1e63d6'); rect(c, 1, 1, 40, 1, s.lit); rect(c, 1, 7, 40, 1, '#f4f2ec'); rect(c, 6, 3, 14, 2, '#ffe23a');
    T.bookCap = t;

    /* v 3: THE AIR PURIFIER: white shell, charcoal grille, 48 px a panel */
    t = makeCanvas(W, 48); c = t.ctx;
    rect(c, 0, 0, W, 48, P.outline); rect(c, 1, 0, W - 2, 48, R.white); rect(c, 1, 0, 2, 48, '#ffffff'); rect(c, W - 4, 0, 3, 48, R.whiteShade);
    rect(c, 5, 3, W - 10, 42, '#4a4c52'); rect(c, 6, 5, W - 12, 38, '#5d6066');
    for (y = 6; y < 43; y += 2) for (x = 7 + ((y >> 1) & 1); x < W - 7; x += 2) dot(c, x, y, '#3a3c42');
    rect(c, 1, 47, W - 2, 1, '#b9bcc2');
    T.purTile = t;
    t = makeCanvas(W + 8, CAP); c = t.ctx;
    rect(c, 0, 0, 42, CAP, P.outline); rect(c, 1, 1, 40, 7, R.white); rect(c, 1, 1, 40, 2, '#ffffff'); rect(c, 1, 7, 40, 1, '#b9bcc2'); rect(c, 15, 3, 12, 3, '#8f939a'); rect(c, 34, 4, 3, 2, '#22e06a');
    T.purCap = t;
  }

  /* ================================================= THE MARBLES, BAKED

     Nine pixels of glass. EACH COLOUR HAS ITS OWN HEART, so a marble is
     told from its neighbour with no hue at all (the room's four shapes):
     red a square, yellow a ring, green a bar, blue a slash; a clear one
     has a white star in it and a steel one a hard band of sky. Four
     frames each: the glint goes round as it rolls. */
  var DISC9 = [[3, 3], [1, 7], [0, 9], [0, 9], [0, 9], [0, 9], [0, 9], [1, 7], [3, 3]];
  var DISC11 = [[4, 3], [2, 7], [1, 9], [1, 9], [0, 11], [0, 11], [0, 11], [1, 9], [1, 9], [2, 7], [4, 3]];
  var GLINT = [[2, 2], [6, 2], [6, 6], [2, 6]];
  function disc(c, rows, col, inset) {
    for (var y = inset; y < rows.length - inset; y++) {
      var a = rows[y][0] + inset, w = rows[y][1] - inset * 2;
      if (inset && (y === inset || y === rows.length - 1 - inset)) { a += 1; w -= 2; }
      if (w > 0) rect(c, a, y, w, 1, col);
    }
  }
  function bakeMarble(ci) {
    /* ELEVEN pixels, a hard dark rim, a white-hot glint two pixels wide:
       at 1x it has to read as the thing that hits */
    var out = [], hex = MHEX[ci], s = shades(hex), f, c, t, G11 = [[3, 2], [7, 3], [6, 7], [2, 6]];
    for (f = 0; f < 4; f++) {
      t = makeCanvas(11, 11); c = t.ctx;
      disc(c, DISC11, P.outline, 0);
      disc(c, DISC11, ci === 6 ? P.steel : ci === 5 ? '#9fd0ee' : s.base, 1);
      rect(c, 2, 6, 7, 2, ci === 6 ? P.steelDeep : ci === 5 ? '#6fa8cc' : s.shade); rect(c, 3, 8, 5, 1, ci === 6 ? P.steelDeep : ci === 5 ? '#6fa8cc' : s.shade);
      rect(c, 3, 2, 5, 3, ci === 5 ? '#dff3ff' : ci === 6 ? '#f4f8ff' : s.lit);
      var hot = mix(hex, '#ffffff', 0.85), ink = ci === 2 ? '#7a5c06' : s.dark;
      if (ci === 1) { rect(c, 4, 4, 4, 4, ink); rect(c, 4, 4, 3, 3, hot); }                 /* square */
      else if (ci === 2) { rect(c, 4, 3, 3, 5, hot); rect(c, 3, 4, 5, 3, hot); rect(c, 5, 5, 1, 1, ink); }   /* ring */
      else if (ci === 3) { rect(c, 2, 5, 7, 2, hot); rect(c, 3, 7, 5, 1, ink); }            /* bar    */
      else if (ci === 4) { for (var q = 0; q < 5; q++) { rect(c, 3 + q, 7 - q, 2, 1, hot); dot(c, 4 + q, 8 - q, ink); } }   /* slash */
      else if (ci === 5) { rect(c, 5, 2, 1, 7, '#ffffff'); rect(c, 2, 5, 7, 1, '#ffffff'); }  /* star */
      else { rect(c, 2, 4, 7, 2, '#ffffff'); }                                              /* steel */
      rect(c, G11[f][0], G11[f][1], 2, 1, '#ffffff'); dot(c, G11[f][0], G11[f][1] + 1, '#ffffff');
      out.push(t);
    }
    return out;
  }
  /* A GIFT: the 11 px marble in its white keyline, four frames - and
     something standing OFF the glass, so that it is never the plain disc
     the traffic is (`extra` paints it, round the marble's heart at 8,12
     of a 17 x 21 tile). */
  var GIFT_CX = 8, GIFT_CY = 12;
  function bakeGift(base, deep, hi, paint, extra) {
    var out = [];
    for (var f = 0; f < 4; f++) {
      var t = makeCanvas(11, 11), c = t.ctx;
      disc(c, DISC11, deep, 0); disc(c, DISC11, base, 1);
      rect(c, 3, 2, 3, 2, hi);
      paint(c, f);
      var g = makeCanvas(17, 21);
      g.ctx.drawImage(keyed(t, '#ffffff').canvas, GIFT_CX - 6, GIFT_CY - 6);
      extra(g.ctx, f);
      out.push(g);
    }
    return out;
  }
  function bakeMarbles() {
    var ci, f;
    T.marble = []; T.mGhost = [];
    for (ci = 1; ci <= 6; ci++) {
      T.marble[ci] = bakeMarble(ci);
      if (ci <= 4) T.mGhost[ci] = led.bakeGhost(T.marble[ci][0], NAMES[ci]);
    }
    T.fire = bakeGift(P.fire, P.fireDeep, '#ffb090', function (c, f) {
      var w = f & 1;
      rect(c, 4, 5 - w, 3, 4 + w, '#ff9a2a'); rect(c, 5, 3 - w, 1, 3, '#ff9a2a'); rect(c, 5, 6, 1, 3, P.fireHi); dot(c, 4 + (f >> 1), 4, P.fireHi);
    }, function (c, f) {
      /* THE FLAME, standing five pixels off the top of it: a teardrop */
      var w = f & 1, lean = f === 1 ? -1 : f === 3 ? 1 : 0;
      rect(c, 5, 4, 7, 3, P.fire); rect(c, 6, 2, 5, 2, P.fire); rect(c, 7 + lean, 1 - w, 2, 2, P.fire);
      rect(c, 6, 5, 5, 2, '#ff9a2a'); rect(c, 7, 3, 3, 2, '#ff9a2a'); dot(c, 8 + lean, 2 - w, '#ff9a2a');
      rect(c, 7, 5, 3, 2, P.fireHi); dot(c, 8, 4, P.fireHi);
    });
    T.swirl = bakeGift(P.swirl, P.swirlDeep, '#d8c0ff', function (c, f) {
      var a = f * TAU / 4, i;
      for (i = 0; i < 9; i++) {
        var k = i / 8, rr = 0.6 + k * 3.6, th = a + k * 4.4;
        dot(c, Math.round(5 + Math.cos(th) * rr), Math.round(5 + Math.sin(th) * rr), i < 5 ? '#ffffff' : P.swirlHi);
        dot(c, Math.round(5 - Math.cos(th) * rr), Math.round(5 - Math.sin(th) * rr), P.swirlHi);
      }
    }, function (c, f) {
      /* THE ARMS leave the glass and turn with it: a pinwheel */
      for (var s = 0; s < 2; s++) for (var i = 0; i < 5; i++) {
        var th = f * TAU / 4 + 0.5 + s * Math.PI + i * 0.3, rr = 6.4 + i * 0.45;
        var ax = Math.round(GIFT_CX + Math.cos(th) * rr), ay = Math.round(GIFT_CY + Math.sin(th) * rr);
        rect(c, ax, ay, 2, 2, i < 3 ? '#ffffff' : P.swirlHi);
      }
    });
    T.gold = bakeGift(P.gold, P.goldDeep, P.goldHi, function (c, f) {
      var pts = [[3, 6], [6, 3], [7, 7], [4, 4], [6, 6], [3, 3], [8, 5], [5, 8]];
      for (var i = 0; i < pts.length; i++) dot(c, pts[i][0], pts[i][1], ((i + f) & 3) === 0 ? '#ffffff' : (i & 1 ? P.goldHi : P.goldDeep));
    }, function (c, f) {
      /* FOUR RAYS off it, long and short by turns: a star */
      var n = f & 1 ? 2 : 3, x = GIFT_CX, y = GIFT_CY;
      rect(c, x, y - 6 - n, 1, n, P.goldHi); rect(c, x, y + 7, 1, n, P.goldHi); rect(c, x - 6 - n, y, n, 1, P.goldHi); rect(c, x + 7, y, n, 1, P.goldHi);
      dot(c, x, y - 6 - n, '#ffffff'); dot(c, x, y + 6 + n, '#ffffff'); dot(c, x - 6 - n, y, '#ffffff'); dot(c, x + 6 + n, y, '#ffffff');
      if (f & 1) { dot(c, x - 5, y - 5, P.goldHi); dot(c, x + 5, y - 5, P.goldHi); dot(c, x - 5, y + 5, P.goldHi); dot(c, x + 5, y + 5, P.goldHi); }
    });

    /* THE LOOSE BRICKS that come down between the slats: a 2x2 in the
       four colours and white, eight turns each, the box cut from each
       turn's own pixels. Turned once, here. */
    T.brick = []; T.brickBox = []; T.brickGhost = [];
    var BH = ['', R.red, R.yellow, R.green, R.blue, R.brickWhite];
    for (ci = 1; ci <= 5; ci++) {
      T.brick[ci] = []; T.brickBox[ci] = [];
      var src = makeCanvas(12, 12), s = src.ctx;
      rect(s, 0, 2, 12, 10, P.outline); rect(s, 1, 0, 4, 3, P.outline); rect(s, 7, 0, 4, 3, P.outline);
      Lab.brick(s, 1, 3, 10, 8, BH[ci], 2);
      for (f = 0; f < 8; f++) {
        var N = 18, t = makeCanvas(N, N), c = t.ctx;
        c.save(); c.translate(N / 2, N / 2); c.rotate(f * TAU / 8); c.drawImage(src.canvas, -6, -6); c.restore();
        var img = c.getImageData(0, 0, N, N), d = img.data, x0 = N, y0 = N, x1 = 0, y1 = 0;
        for (var i = 0; i < N * N; i++) {
          if (d[i * 4 + 3] < 110) d[i * 4 + 3] = 0;
          else { d[i * 4 + 3] = 255; var px = i % N, py = (i / N) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; }
        }
        c.putImageData(img, 0, 0);
        T.brick[ci][f] = t;
        T.brickBox[ci][f] = [x0 - N / 2 + 1, y0 - N / 2 + 1, x1 - x0 - 1, y1 - y0 - 1];
      }
    }

    /* THE DONKEY (the spare life): the blue rubber one, whole and small,
       standing side on with its ears up; the litter */
    T.donkey = grid(['.......bb.bb..', '.......bB.bB..', '.......bB.bB..', '.......bBBBBb.', '......bBBwkBBb', '......bBBBBBBB', '......bBBBBLLL', 'b.....bBBBBbb.',
                     'bbLLLLLBBBBb..', '.bBBBBBBBBBb..', '.bBBBBBBBBBb..', '.bBBBBBBBBBb..', '.bBBbbbbbBBb..', '.bBBb...bBBb..', '.bBBb...bBBb..', '.bbbb...bbbb..'],
                    { B: P.donkey, b: P.donkeyDeep, L: P.donkeyLit, w: '#ffffff', k: '#12203f' });
    T.litter = [];
    for (ci = 1; ci <= 5; ci++) { var m = makeCanvas(11, 8); m.ctx.drawImage(T.marble[ci][ci & 3].canvas, 0, 0); T.litter.push(m); }   /* a marble, sunk in a fold */
    var l = makeCanvas(10, 6); Lab.brick(l.ctx, 0, 2, 10, 4, R.red, 2); T.litter.push(l);
    l = makeCanvas(8, 6); Lab.brick(l.ctx, 0, 2, 8, 4, R.blue, 2); T.litter.push(l);
    l = makeCanvas(14, 5); rect(l.ctx, 0, 1, 14, 4, 'rgba(191,230,255,0.75)'); rect(l.ctx, 0, 1, 14, 1, '#ffffff'); rect(l.ctx, 5, 0, 4, 5, '#8fb4cc'); T.litter.push(l);   /* a track connector */
    l = makeCanvas(18, 4); rect(l.ctx, 0, 0, 18, 4, '#2fae5a'); rect(l.ctx, 0, 0, 18, 1, '#8ae0a8'); rect(l.ctx, 0, 3, 18, 1, '#f4f2ec'); rect(l.ctx, 4, 1, 6, 2, '#ffd21f'); T.litter.push(l);   /* a picture book */

    /* the bell that rings an express in: 9 x 9 */
    T.bell = keyed(grid(['...yy....', '..yYYy...', '.yYYYYy..', '.yYYYYy..', '.yYYYYy..', 'yYYYYYYy.', 'yyyyyyyy.', '...kk....'], { y: '#c8961a', Y: '#ffe23a', k: '#2a2630' }), P.outline);
  }

  /* ---------------------------------------------------------- the chutes

     A CHUTE'S PICTURE: a clear tube, drawn as two faint rails and a
     breath of fill. Dimmer than anything that rolls in it, on purpose:
     it is a track, not a thing. (Which WAY it runs is said live, by the
     little chevrons that flow down it: drawChute.)
     Painted with whole rectangles a row at a time (never a stroked
     path: the room layer is hard pixels). (x0, y0) is the low end. */
  function paintChute(c, x0, y0, x1, y1, k) {
    var dx = x1 - x0, x, y, py = 0, a = c.globalAlpha;
    if (dx <= 0) return;
    for (x = 0; x <= dx; x++) {
      y = Math.round(y0 + (y1 - y0) * x / dx);
      var top = x ? Math.min(y, py) : y, h = x ? Math.max(1, Math.abs(y - py)) : 1;
      c.globalAlpha = a * 0.10 * k; c.fillStyle = P.chute; c.fillRect(x0 + x, y - 3, 1, 7);
      c.globalAlpha = a * 0.46 * k; c.fillStyle = '#dff0ff'; c.fillRect(x0 + x, top - 4, 1, h);
      c.globalAlpha = a * 0.30 * k; c.fillStyle = '#8fc4e8'; c.fillRect(x0 + x, top + 4, 1, h);
      py = y;
    }
    c.globalAlpha = a;
  }
  var SLOTS = 8, SLOT_W = 264, SLOT_H = 208;
  function bakeSlots() {
    T.slot = [];
    for (var i = 0; i < SLOTS; i++) { var s = makeCanvas(SLOT_W, SLOT_H); s.sig = -1; T.slot.push(s); }
    /* the cup a chute empties into, and the collar it leaves a tower by */
    var t = makeCanvas(11, 9), c = t.ctx;
    rect(c, 0, 0, 11, 9, 'rgba(18,12,26,0.55)'); rect(c, 1, 0, 9, 8, 'rgba(191,230,255,0.50)'); rect(c, 2, 0, 7, 6, 'rgba(18,12,26,0.60)');
    rect(c, 1, 0, 1, 8, '#eaf6ff'); rect(c, 9, 0, 1, 8, '#8fc4e8'); rect(c, 1, 7, 9, 1, '#8fc4e8');
    T.cup = t;
    t = makeCanvas(7, 9); c = t.ctx;
    rect(c, 0, 0, 7, 9, 'rgba(18,12,26,0.55)'); rect(c, 1, 1, 5, 7, 'rgba(191,230,255,0.70)'); rect(c, 1, 1, 5, 1, '#ffffff'); rect(c, 2, 3, 3, 3, 'rgba(18,12,26,0.6)');
    T.collar = t;
  }

  function build() {
    if (T.wall) return;
    led.build();
    bakeRoom();
    T.lid = bakeLid();
    T.duvet = lights(bakeDuvet(), 0.26);
    bakeTowers();
    bakeMarbles();
    bakeSlots();
  }

  /* ======================================================= DRAWING */

  /* a tile laid across columns x0..x1 only (no clip left behind): how a
     plane is drawn in two lights either side of the front */
  function tileSpan(ctx, canvas, off, y, x0, x1) {
    var w = canvas.width, h = canvas.height, x = x0;
    while (x < x1) {
      var sx = wrap(x + off, w), n = Math.min(w - sx, x1 - x);
      ctx.drawImage(canvas, sx, 0, n, h, x, y, n, h);
      x += n;
    }
  }
  function lightName(n) { return LED[n] ? n : 'white'; }
  /* the light at screen x: the live strip, or a still's one colour */
  function lightAt(x, still) { return still ? still.col : lightName(led.at(clamp(x, 0, VW - 1))); }
  function drawSplit(ctx, set, off, y, still) {
    var st = still ? null : led.state();
    if (st && st.phase === 2) {
      var fx = clamp(Math.round(st.fx), 0, VW);
      if (fx > 0) tileSpan(ctx, set[lightName(st.old)].canvas, off, y, 0, fx);
      if (fx < VW) tileSpan(ctx, set[lightName(st.col)].canvas, off, y, fx, VW);
    } else if (st && st.fade > 0 && led.fadeK) {
      /* a mood DRIFTING into another (no front, the whole room at once):
         the old light's plane, and the new one coming up over it in step
         with the wall - never a pop */
      var a = ctx.globalAlpha;
      tileSpan(ctx, set[lightName(st.from)].canvas, off, y, 0, VW);
      ctx.globalAlpha = a * led.fadeK();
      tileSpan(ctx, set[lightName(st.col)].canvas, off, y, 0, VW);
      ctx.globalAlpha = a;
    } else tileSpan(ctx, set[lightName(still ? still.col : st.col)].canvas, off, y, 0, VW);
  }

  var VIV_FO = 0, VIV_NO = 0;
  function paintVivid(c) { tileSpan(c, T.furViv.canvas, VIV_FO, CEIL, 0, VW); }
  function paintHorse(c) {
    for (var k = 0; k < 2; k++) {
      var x = 646 - VIV_NO + k * NEAR_W;
      if (x > -160 && x < VW + 10) c.drawImage(T.totesViv.canvas, x, FLOOR - 70);
      x = 560 - VIV_NO + k * NEAR_W;
      if (x > -40 && x < VW + 10) c.drawImage(T.horseArt.canvas, x, FLOOR - 32);
    }
  }
  function drawRoom(ctx, scroll, still) {
    var fo = wrap(Math.round(scroll * PAR_FUR), FUR_W), no = wrap(Math.round(scroll * PAR_NEAR), NEAR_W), k, x, op;
    tileX(ctx, T.wall.canvas, scroll * PAR_WALL, CEIL);
    led.tint(ctx, CEIL, LANE_H, led.GLOW_ROWS, still);
    /* the lamp's pool on the wall, under the furniture */
    op = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'lighter';
    for (k = 0; k < 2; k++) {
      x = LAMP_X - fo + k * FUR_W;
      if (x > -POOL_R - 20 && x < VW + POOL_R + 20) ctx.drawImage(T.pool.canvas, x - T.pool.w / 2, CEIL + LAMP_Y - T.pool.h / 2);
    }
    ctx.globalCompositeOperation = op;
    /* the pool is the lamp's, not the lid's or the duvet's */
    drawSplit(ctx, T.fur, fo, CEIL, still);
    VIV_FO = fo; VIV_NO = no;
    led.layer(ctx, CEIL, LANE_H, paintVivid, 0.25, still);
    for (k = 0; k < 2; k++) {
      x = LAMP_X - fo + k * FUR_W;
      if (x > -POOL_R && x < VW + POOL_R) {
        /* the lamp dips for a blink as the wire's new colour leaves the wall */
        var dip = !still && led.state().phase === 2 && led.state().fx > VW - 70, al = ctx.globalAlpha;
        if (dip) ctx.globalAlpha = al * 0.55;
        ctx.drawImage(T.patch.canvas, x - POOL_R, CEIL);
        ctx.globalAlpha = al;
      }
    }
    /* the near things, each in the light that is on it */
    for (k = 0; k < 2; k++) {
      x = 646 - no + k * NEAR_W;
      if (x > -160 && x < VW + 10) {
        var ds = still ? null : led.state();
        if (ds && ds.fade > 0 && led.fadeK) {
          /* (drifting with the room: see drawSplit) */
          var ga = ctx.globalAlpha;
          ctx.drawImage(T.totes[lightName(ds.from)].canvas, x, FLOOR - 70);
          ctx.globalAlpha = ga * led.fadeK();
          ctx.drawImage(T.totes[lightName(ds.col)].canvas, x, FLOOR - 70);
          ctx.globalAlpha = ga;
        } else ctx.drawImage(T.totes[lightAt(x + 75, still)].canvas, x, FLOOR - 70);
      }
    }
    led.layer(ctx, CEIL, LANE_H, paintHorse, 0.3, still);
  }
  function drawBackdrop(ctx, scroll, obstacles, run) { drawRoom(ctx, scroll, null); }
  function drawLid(ctx, scroll, still) {
    tileX(ctx, T.lid.canvas, scroll, 0);
    led.tint(ctx, 0, STRIP_Y, 0, still);
    led.diodes(ctx, scroll, STRIP_Y, still);
  }
  function drawCeiling(ctx, scroll) { drawLid(ctx, scroll, null); }
  function drawDuvet(ctx, scroll, still) {
    drawSplit(ctx, T.duvet, wrap(Math.round(scroll), 480), FLOOR, still);
  }
  function drawFloor(ctx, scroll) { drawDuvet(ctx, scroll, null); }

  /* ------------------------------------------------------- the towers */
  function tileDown(ctx, tile, x, y, h, sy) {
    /* a texture down a column from its top, starting `sy` rows into it */
    var th = tile.height, done = 0;
    sy = wrap(sy, th);
    while (done < h) {
      var n = Math.min(h - done, th - sy);
      ctx.drawImage(tile, 0, sy, W, n, x, y + done, W, n);
      done += n; sy = 0;
    }
  }
  var CAPS = null;
  function drawPillar(ctx, ob, still) {
    var x = Math.round(ob.x), i;
    if (x > VW + 70 || x + W + 70 < 0) return;
    var gy = ob.gapY, gb = ob.gapY + ob.gapH, v = ob.v || 0;
    /* TOP: tube lengths from the slats down, then the funnel tray */
    var topH = gy - CAP - CEIL, y = CEIL, k = 0;
    while (y < CEIL + topH) {
      var n = Math.min(SEG, CEIL + topH - y);
      ctx.drawImage(T.tube[((ob.seed | 0) + k) % 3].canvas, 0, 0, W, n, x, y, W, n);
      y += n; k++;
    }
    ctx.drawImage(T.funnel.canvas, x - 4, gy - CAP);

    /* BOTTOM */
    var by = gb + CAP, bh = FLOOR - by;
    if (v === 0 && ob.gb) {
      /* yellow light on yellow bins: not there */
      led.ghostRect(ctx, x, by, W, bh, 'yellow', ob.gb, ob.seed, still ? still.t : undefined);
      led.ghostRect(ctx, x - 4, gb, W + 8, CAP, 'yellow', ob.gb, ob.seed + 5, still ? still.t : undefined);
      if (bh >= 20) led.icon(ctx, 'yellow', x + 13, Math.round(by + bh / 2) - 4);
    } else {
      if (!CAPS) CAPS = [T.binCap, T.boxCap, T.bookCap, T.purCap];
      if (bh > 0) {
        if (v === 0) tileDown(ctx, T.binTile.canvas, x, by, bh, 22 - wrap(bh, 22));
        else if (v === 1) tileDown(ctx, T.boxTile.canvas, x, by, bh, 192 - wrap(bh, 192));
        else if (v === 3) tileDown(ctx, T.purTile.canvas, x, by, bh, 48 - wrap(bh, 48));
        else tileDown(ctx, T.bookTile.canvas, x, by, bh, 96 - wrap(bh, 96));
      }
      ctx.drawImage(CAPS[v].canvas, x - 4, gb);
      /* the light's own rim down the stack's edges */
      var hx = still ? LED[still.col] : led.hexAt(clamp(x + W / 2, 0, VW - 1));
      if (bh > 0) { Tint.rect(ctx, x, by, 1, bh, hx, 8); Tint.rect(ctx, x + W - 1, by, 1, bh, hx, 8); }
    }
    var hx2 = still ? LED[still.col] : led.hexAt(clamp(x + W / 2, 0, VW - 1));
    if (topH > 0) { Tint.rect(ctx, x + 3, CEIL, 1, topH, hx2, 9); Tint.rect(ctx, x + 30, CEIL, 1, topH, hx2, 9); }
  }

  /* ------------------------------------------------------- the chutes */
  function slotOf(ob) {
    var s = T.slot[(ob.slot | 0) % SLOTS];
    if (s.sig !== ob.seed) {
      /* this slot last held some other chute's picture (it is repainted
         once, when a chute first shows - or comes back on Buster's tape) */
      var top = Math.min(ob.yl, ob.yr), we = ob.w - ob.jx;
      s.sig = ob.seed;
      s.ctx.clearRect(0, 0, SLOT_W, SLOT_H);
      paintChute(s.ctx, 4, 6 + ob.yl - top, 4 + we, 6 + ob.yl + Math.round((ob.yr - ob.yl) * we / Math.max(1, ob.w)) - top, 1);
    }
    return s;
  }
  function drawChute(ctx, ob) {
    var x = Math.round(ob.x), i, top = Math.min(ob.yl, ob.yr) - 6;
    if (x > VW + 8 || x + ob.w + 12 < 0) return;
    var s = slotOf(ob), sx = ob.dir < 0 ? x + ob.w : x, sy = ob.dir < 0 ? ob.yr : ob.yl;    /* the funnel end */
    ctx.drawImage(s.canvas, x - 4, top);
    /* WHICH WAY IT RUNS: chevrons flowing down the tube at the marbles'
       own speed, pointing where they go (look both ways) */
    var rail = ob.len * (1 - ob.jx / Math.max(1, ob.w)), off = wrap((ob.age || 0) * ob.v, 26), q, d = ob.dir;
    for (q = off; q < rail - 3; q += 26) {
      var cx = Math.round(sx + ob.ux * q), cy = Math.round(sy + ob.uy * q);
      if (cx < -4 || cx > VW + 4) continue;
      Tint.rect(ctx, cx, cy, 2, 1, '#ffffff', 12); Tint.rect(ctx, cx - d, cy - 1, 2, 1, '#ffffff', 9); Tint.rect(ctx, cx - d, cy + 1, 2, 1, '#ffffff', 9); Tint.rect(ctx, cx - 2 * d, cy - 2, 1, 1, '#ffffff', 6); Tint.rect(ctx, cx - 2 * d, cy + 2, 1, 1, '#ffffff', 6);
    }
    /* AN EXPRESS IS COMING: the whole chute lights, and the bell is at the funnel */
    if (ob.bell > 0) {
      var op = ctx.globalCompositeOperation, a = ctx.globalAlpha, bl = (Math.floor(ob.bell * 12) & 1);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (bl ? 1 : 0.55);
      ctx.drawImage(s.canvas, x - 4, top); ctx.drawImage(s.canvas, x - 4, top);
      ctx.globalCompositeOperation = op; ctx.globalAlpha = a;
      ctx.drawImage(T.bell.canvas, sx - 5 - (bl ? 1 : 0), Math.max(CEIL + 6, sy - 21));
    }
    if (ob.collar) ctx.drawImage(T.collar.canvas, sx - 3, sy - 4);
    if (ob.dir < 0) ctx.drawImage(T.cup.canvas, x - 1, ob.yl - 3);
    else ctx.drawImage(T.cup.canvas, x + ob.w - 9, ob.yr - 3);
    if (ob.jump) {
      /* THE SKI-JUMP: the lip turned up, and the road through the air in dots */
      var lx = x + ob.w - ob.jx, ly = ob.yr - (ob.yr - ob.yl) * ob.jx / Math.max(1, ob.w);
      rect(ctx, lx - 1, Math.round(ly) - 1, 4, 2, '#eaf6ff'); rect(ctx, lx + 3, Math.round(ly) - 3, 2, 3, '#eaf6ff');
      for (i = 1; i < 8; i++) {
        var k = i / 8;
        var ax = lx + (ob.jx - 4) * k, ay = ly + (ob.yr - ly) * k - 4 * JUMP_H * k * (1 - k);
        rect(ctx, Math.round(ax), Math.round(ay), 2, 2, i & 1 ? '#ffffff' : P.chute);
      }
    }
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'spike') { if (ob.chute) drawChute(ctx, ob); }
    else if (ob.type === 'boon') drawBoon(ctx, ob);
    else if (ob.type === 'litter') drawLitter(ctx, ob);
  }

  /* ----------------------------------------------- what rolls and falls */
  function kindOf(ob) {
    return ob.gold ? 'gold' : ob.spicy ? 'fire' : ob.whirl ? 'swirl' : ob.rail ? 'rail' : ob.brick ? 'brick' : 'stray';
  }
  function frame4(ob) { return Math.floor(wrap(ob.spin || 0, TAU) / TAU * 4) & 3; }
  function frame8(ob) { return Math.floor(wrap(ob.spin || 0, TAU) / TAU * 8) % 8; }
  var GIFT = { gold: [P.goldHi, P.gold], fire: [P.fireHi, P.fire], swirl: [P.swirlHi, P.swirl] };

  function drawMarble(ctx, x, y, ci, f, g, seed, ux, uy) {
    if (g) {
      /* the light's colour: a dotted ring where the marble is not */
      if (y - 6 < CEIL) return;
      ctx.drawImage(T.mGhost[ci].canvas, x - 6, y - 6);
      if (g === 2) {
        /* about to be there again: its rim closes, and holds STEADY (it
           used to strobe; a warning that blinks reads as a fault) */
        for (var r = 0; r < 11; r++) {
          var a0 = DISC11[r][0], w0 = DISC11[r][1];
          if (r === 0 || r === 10) rect(ctx, x - 5 + a0, y - 5 + r, w0, 1, '#ffffff');
          else { dot(ctx, x - 5 + a0, y - 5 + r, '#ffffff'); dot(ctx, x - 5 + a0 + w0 - 1, y - 5 + r, '#ffffff'); }
        }
      }
      led.twinkle(ctx, x - 3, y - 3, 7, 7, seed);
      return;
    }
    /* (No halo. A marble is a hard thing with a dark rim, and nothing
       that hits glows in this house: the light belongs to the gifts.) */
    if (ux) {
      /* four dots of where it has just been: it is MOVING, and that way.
         This is the weight a marble has: speed, not light. */
      for (var i = 1; i <= 4; i++) Tint.rect(ctx, Math.round(x - ux * (4 + i * 4)) - 1, Math.round(y - uy * (4 + i * 4)) - 1, 2, 2, MHEX[ci], 16 - i * 3);
    }
    blitBelowCeil(ctx, T.marble[ci][f].canvas, x - 5, y - 5);
  }
  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), k = kindOf(ob);
    if (x < -14 || x > VW + 14) return;
    if (k === 'rail' || k === 'stray') {
      if (k === 'rail' && ob.c === 6) {
        /* the express: a streak behind it, up the chute */
        Tint.rect(ctx, x + 5, y - 4, 9, 2, '#ffffff', 10); Tint.rect(ctx, x + 14, y - 8, 9, 2, '#ffffff', 6);
      }
      drawMarble(ctx, x, y, ob.c, frame4(ob), ob.g, ob.seed, k === 'rail' && ob.hk < 0 ? ob.ux : 0, ob.uy);
      return;
    }
    if (k === 'brick') {
      var bx = T.brickBox[ob.c][frame8(ob)];
      if (ob.g) {
        var gy = Math.max(CEIL, y + bx[1]);
        led.ghostRect(ctx, x + bx[0], gy, bx[2], y + bx[1] + bx[3] - gy, NAMES[ob.c], ob.g, ob.seed);
      } else blitBelowCeil(ctx, T.brick[ob.c][frame8(ob)].canvas, x - 9, y - 9);
      return;
    }
    /* a gift's light is the room's (the engine's gift glow, behind it) */
    var t = (k === 'gold' ? T.gold : k === 'fire' ? T.fire : T.swirl)[frame4(ob)];
    blitBelowCeil(ctx, t.canvas, x - GIFT_CX, y - GIFT_CY);
  }
  /* the spot on the duvet under whatever is coming down: none under a
     ghost (it is not there), none under a marble on its rail (it is not
     coming down), the gift's own colour under a gift */
  function drawDropSpot(ctx, ob) {
    if (ob.broken > 0 || ob.g || ob.rail) return;
    var k = clamp((ob.y - CEIL) / LANE_H, 0, 1), w = 12 - Math.round(5 * k), kind = kindOf(ob);
    Tint.rect(ctx, Math.round(ob.x - w / 2), FLOOR - 1, w, 2, GIFT[kind] ? GIFT[kind][1] : P.void, 6 + Math.round(8 * k));
  }
  /* what is left: a brick or a marble sunk in the duvet; nothing of a
     marble that reached its bin */
  function drawDropSplat(ctx, ob) {
    if (ob.rail) return;
    var x = Math.round(ob.x), a = ctx.globalAlpha, k = kindOf(ob);
    ctx.globalAlpha = a * clamp(ob.broken / 0.5, 0, 1);
    if (k === 'brick') ctx.drawImage(T.brick[ob.c][0].canvas, x - 9, FLOOR - 13);
    else if (k === 'stray') ctx.drawImage(T.marble[ob.c][0].canvas, 0, 0, 11, 8, x - 5, FLOOR - 7, 11, 8);
    else ctx.drawImage((k === 'gold' ? T.gold : k === 'fire' ? T.fire : T.swirl)[0].canvas, GIFT_CX - 6, GIFT_CY - 6, 13, 10, x - 6, FLOOR - 9, 13, 10);
    ctx.globalAlpha = a;
  }

  /* THE DONKEY, the spare life: standing on the duvet in the jade every
     spare life wears */
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    if (!ob.held) Tint.rect(ctx, Math.round(ob.x) - 7, FLOOR - 1, 14, 2, P.void, 6);
    var x = Math.round(ob.x + ob.dx), y = Math.round(FLOOR - 9 + ob.dy), i;
    var pulse = 0.8 + 0.2 * Math.sin(ob.phase + (ob.age || 0) * 2.6), r = Math.round(20 + pulse * 6);
    glow(ctx, x, y, r, 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')',
         'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    ctx.drawImage(T.donkey.canvas, x - 7, y - 7);
    for (i = 0; i < 3; i++) {
      var k = wrap(ob.phase * 0.22 + (ob.age || 0) * 0.3 + i * 0.34, 1);
      dot(ctx, x - 6 + i * 6, y - 11 - Math.round(k * 10), i === 1 ? '#ffffff' : P.lifePale);
    }
  }
  function drawLitter(ctx, ob) {
    var t = T.litter[ob.kind % T.litter.length];
    ctx.drawImage(t.canvas, Math.round(ob.x), FLOOR - t.h + 1);
  }

  /* ==================================================== GENERATION */

  /* the running count for the headless checks: everything since the page
     loaded (the harness restarts a run at each death and reads it once) */
  var tally = {};
  function resetTally() {
    tally.planks = 0; tally.spans = 0; tally.oncoming = 0; tally.outbound = 0; tally.over = 0; tally.under = 0;
    tally.fans = 0; tally.jumps = 0; tally.marbles = 0; tally.express = 0; tally.passed = 0;
    tally.whiz = 0; tally.tok = 0; tally.changes = 0; tally.ghosted = 0; tally.lingers = 0; tally.binGhost = 0; tally.retired = 0;
  }
  resetTally();
  var KNOB = {};               /* headless only: {col, score, express} */
  function scoreOf(run) { return Math.max((run && run.score) || 0, KNOB.score || 0); }

  /* this run's own notebook (run.ledger.den): fresh on every RETRY */
  function stateOf(L) {
    if (!L.den) {
      L.den = { n: 0, nextGap: -1, predX: -1e9, badN: -1, slot: 0, mood: 0, ledN: 0, rollT: 0, tokT: 0,
                saidTraffic: false, saidLight: false, saidFan: false, saidExpress: false, saidJump: false,
                trafficAt: -1, seen: [0, 0, 0, 0, 0] };
    }
    return L.den;
  }

  /* A PLANK. The gap it is handed is the engine's roll; from the second
     plank on it is ignored for the one this bay rolled a plank ago (the
     same clamp, the same drift), because the chute into this tower was
     built then, and has been running since. */
  function makePillar(x, gapY, gapH, run) {
    var L = run && run.ledger, S = L ? stateOf(L) : null;
    gapH = Math.round(gapH);
    var lo = CEIL + 34, hi = FLOOR - 34 - gapH, gy = Math.round(clamp(gapY, lo, hi));
    var r = rand(0, 1), v = r < 0.36 ? 0 : r < 0.62 ? 1 : r < 0.84 ? 2 : 3;
    var ob = { type: 'pillar', x: x, w: W, gapY: gy, gapH: gapH, scored: false,
               v: v, gb: 0, seed: randInt(1, 100000), n: 0, span: 0, nx: 0, ng: 0, big: 0 };
    if (!S) return ob;
    var world = x + (run.scroll || 0);
    if (S.nextGap >= 0) {
      ob.gapY = gy = Math.round(clamp(S.nextGap, lo, hi));
      /* the tower is not where the chute was told it would be (a tune
         changed under us): that chute is taken down rather than left
         pouring marbles at nothing */
      if (Math.abs(world - S.predX) > 3) { S.badN = S.n; tally.retired++; }
    }
    S.n++;
    ob.n = S.n;
    ob.gb = v === 0 ? led.born('yellow', x + W / 2) : 0;
    /* the next plank: its gap, and where it will stand */
    ob.ng = S.nextGap = Math.round(clamp(gy + rand(-TUNE.gapDrift, TUNE.gapDrift), lo, hi));
    ob.nx = Math.max(TUNE.spacingMin, TUNE.spacingStart - TUNE.spacingRamp * (run.time || 0));
    S.predX = world + ob.nx;
    ob.span = 1;               /* stepWorld builds the span on its next frame */
    return ob;
  }

  /* ONE CHUTE: a `spike` with no box, from (x, yl) at its left end to
     (x + w, yr) at its right. `dir` is which way its marbles roll: -1
     ONCOMING (down to the left, at you), +1 OUTBOUND (down to the right,
     away ahead of you). All numbers. */
  function mkChute(S, n, x0, y0, x1, y1, dir, kind, col, collar) {
    var w = x1 - x0, len = Math.sqrt(w * w + (y1 - y0) * (y1 - y0));
    return { type: 'spike', side: 'ceil', chute: true, keep: true, x: x0, w: w, yl: Math.round(y0), yr: Math.round(y1),
             dir: dir, kind: kind, collar: !!collar, col: col, len: len,
             ux: dir * w / len, uy: dir * (y1 - y0) / len,
             v: dir < 0 ? V_ON : V_OUT, d: dir < 0 ? D_ON : D_OUT, acc: 0, need: dir < 0 ? D_ON : D_OUT, tr: 0, solo: kind === 0,
             jump: false, fan: false, jx: 0, bell: 0, xp: 0, rest: 0, n: n, passed: false,
             slot: (S.slot++) % SLOTS, seed: randInt(1, 1000000), spikes: [] };
  }
  function pickColour() { return chance(0.26) ? 5 : randInt(1, 4); }
  function railOf(ch) { return ch.len * (1 - ch.jx / Math.max(1, ch.w)); }
  /* A MARBLE ON ITS RAIL, `s` px down the chute from the funnel. It
     carries its own heading and how far it has left to go, so stepDrop
     never has to find its chute (Pepper's copies have no chute). */
  function mkMarble(ch, s, c, k) {
    var sx = ch.dir < 0 ? ch.x + ch.w : ch.x, sy = ch.dir < 0 ? ch.yr : ch.yl;
    var ob = { type: 'drop', x: sx + ch.ux * s, y: sy + ch.uy * s, vy: 0, w: 9, spicy: false, gold: false, broken: 0,
               rail: true, shot: true, brick: false, kind: c === 6 ? 'steel' : ch.dir < 0 ? 'oncoming' : 'outbound', c: c, g: 0, seed: randInt(1, 100000),
               spin: rand(0, TAU), spinRate: 0, ux: ch.ux, uy: ch.uy, left: railOf(ch) - s, sp: ch.v * (k || 1),
               jump: ch.jump, hk: -1, hdx: 0, hdy: 0, hlen: 1, nm: 0, tk: 0,
               landCry: '', splat: 0.05, burst: ['#ffffff', MHEX[c]] };
    if (ch.jump) {
      var lipY = ch.yr - (ch.yr - ch.yl) * ch.jx / Math.max(1, ch.w);
      ob.hdx = ch.jx - 4; ob.hdy = ch.yr - lipY; ob.hlen = Math.sqrt(ob.hdx * ob.hdx + ob.hdy * ob.hdy);
    }
    ob.g = c <= 4 ? led.born(NAMES[c], ob.x) : 0;
    tally.marbles++;
    return ob;
  }
  /* A CONVOY IS MADE OF TRAINS: one, two or three marbles nose to tail,
     and then a clear space of chute before the next. The space you cross
     in is always the same; only what goes by between spaces grows. An
     oncoming CROSSING carries single marbles: they close on you fast.
     (The over and the under chute, which nobody has to cross, carry
     trains like the outbound ones: that is where the rush hour shows.) */
  function trainLen(score, ch) { return ch.solo ? 1 : score < EVERY_AT ? randInt(1, 2) : randInt(1, 3); }
  function seedChute(run, ch, acc) {
    var rail = railOf(ch), s, score = scoreOf(run), j, n;
    ch.acc = s = acc === undefined ? rand(0, ch.d) : acc;
    while (s < rail - 2) {
      n = trainLen(score, ch);
      for (j = 0; j < n; j++) if (s + j * TRAIN_D < rail - 2) run.born.push(mkMarble(ch, s + j * TRAIN_D, ch.col || pickColour()));
      s += (n - 1) * TRAIN_D + ch.d;
    }
    run.born.push(ch);
  }

  /* THE SPAN after plank `ob`, built whole one frame after the plank is
     born (both far off the right of the screen): which kind of chute,
     where its two ends are, and the convoy already on it.

       OUTBOUND (kind 3)  this tower's funnel -> the next tower's bin.
                          You come out UNDER it and must be OVER it by
                          the next gap: rise through a space. The marbles
                          run ahead of you, slow on the screen, in trains.
       ONCOMING (kind 0)  the next tower's funnel -> this tower's bin.
                          You come out OVER it and must get UNDER it:
                          drop through a space. Single marbles, at you.
       OVER / UNDER (1, 2) oncoming, along the top or the bottom of the
                          span: nothing to cross, something to respect. */
  function buildSpan(run, S, ob) {
    var score = scoreOf(run);
    if (score < TRAFFIC_AT) return;
    if (score < EVERY_AT && (ob.n & 1)) return;
    var xL = ob.x, gyL = ob.gapY, gbL = ob.gapY + ob.gapH, xR = ob.x + ob.nx, gyR = ob.ng, gbR = ob.ng + ob.gapH;
    var r = rand(0, 1), kind = r < OUT_P ? 3 : r < OUT_P + ON_P ? 0 : -1, A, B = null;
    var col = score < EVERY_AT ? pickColour() : 0;
    if (kind < 0) {
      /* OVER: off the next tower's side, down to this one's funnel tray.
         UNDER: off the next bin's rim, down the side of this stack.
         Either only if it has a real slope and both ends on plastic. */
      var oTop = Math.min(gyL - 7 - 30, gyR - CAP - 6), uLow = Math.max(gbR + 7 + 30, gbL + CAP + 6);
      var okO = oTop >= CEIL + 12, okU = uLow <= FLOOR - 10;
      if (okO && (!okU || chance(0.5))) kind = 1;
      else kind = okU ? 2 : 3;
    }
    if (kind === 3) A = mkChute(S, ob.n, xL + 38, gyL - 7, xR - 4, gbR + 7, 1, 3, col, false);
    else if (kind === 0) A = mkChute(S, ob.n, xL + 38, gbL + 7, xR - 4, gyR - 7, -1, 0, col, false);
    else if (kind === 1) A = mkChute(S, ob.n, xL + 38, gyL - 7, xR, clamp(oTop - rand(0, 26), CEIL + 12, oTop), -1, 1, col, true);
    else A = mkChute(S, ob.n, xL + 34, clamp(uLow + rand(0, 26), uLow, FLOOR - 10), xR - 4, gbR + 7, -1, 2, col, false);
    var rise = Math.abs(A.yl - A.yr);
    if (rise < 20 || rise > SLOT_H - 14 || A.w > SLOT_W - 10 || A.w < 60) return;
    tally.spans++;
    tally[['oncoming', 'over', 'under', 'outbound'][kind]]++;
    if (kind === 3) {
      /* THE SKI-JUMP: the bin's cup hangs lower on the stack, the tube
         stops short, and the marbles hop the last of it */
      if (score >= JUMP_AT && chance(JUMP_P) && A.yr + 18 <= FLOOR - 10 && (A.yr + 18 - A.yl) / A.w <= 0.62) {
        A = mkChute(S, ob.n, A.x, A.yl, A.x + A.w, A.yr + 18, 1, 3, col, false);
        A.jump = true; A.jx = JUMP_RUN;
        tally.jumps++;
      } else if (score >= FAN_AT && chance(FAN_P)) {
        /* THE FAN: a second chute into the same bin, off a spout higher
           up this tower - or, if the tower is too short for one, out of
           the same funnel and down to a second cup lower on the stack.
           Single marbles on both, half a space out of step. */
        if (A.yl - FAN_RISE >= CEIL + 12) B = mkChute(S, ob.n, xL + 34, A.yl - FAN_RISE, A.x + A.w, A.yr + 8 <= FLOOR - 8 ? A.yr + 8 : A.yr, 1, 3, col, true);
        else if (A.yr + FAN_RISE <= FLOOR - 10) B = mkChute(S, ob.n, A.x, A.yl + 1, xR, A.yr + FAN_RISE, 1, 3, col, false);
        if (B && Math.abs(B.yr - B.yl) > SLOT_H - 14) B = null;
      }
    }
    if (B) {
      A.solo = B.solo = true; B.fan = A.fan = true;
      seedChute(run, A);
      seedChute(run, B, wrap(A.acc + A.d / 2, A.d));
      tally.fans++;
    } else seedChute(run, A);
  }

  function makeSpikes(x, side, count, maxLen, run) {
    return { type: 'spike', x: Math.round(x), side: 'floor', w: 1, spikes: [] };
  }

  /* THROUGH THE SLATS: a loose brick, or a marble that got away. The
     gold SHOOTER is rolled here (it has its own sprite); the FIREBALL and
     the SWIRL come by their flags. */
  function makeDrop(x, spicy, fall, run, want) {
    var gold = want === 'gold' || (!spicy && want !== 'plain' && chance(GOLD_P));
    var brick = chance(0.55), c = randInt(1, 5);
    var ob = { type: 'drop', x: x, y: CEIL + 2, vy: fall, w: 10, spicy: !!spicy, gold: gold, broken: 0,
               rail: false, shot: false, brick: brick, kind: brick ? 'brick' : 'stray', c: c, g: 0, seed: randInt(1, 100000),
               spin: rand(0, TAU), spinRate: rand(3, 6) * (chance(0.5) ? -1 : 1),
               ux: 0, uy: 0, left: 0, sp: 0, jump: false, hk: -1, hdx: 0, hdy: 0, hlen: 1,
               landCry: brick && !gold && !spicy ? 'den.thud' : 'den.tink', splat: SPLAT_TIME,
               burst: [mix(MHEX[c], '#ffffff', 0.6), MHEX[c]] };
    if (gold) { ob.name = GOLD_NAME; ob.burst = [P.goldHi, P.gold]; }
    return ob;
  }
  function makeLitter(x, run) { return { type: 'litter', x: x, w: 18, kind: randInt(0, 8) }; }
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 12, w: 14, dx: 0, dy: 0, taken: false, phase: rand(0, TAU),
             name: BOON_NAME, burst: ['#ffffff', P.donkeyLit, P.lifePale, P.lifeJade] };
  }

  /* ============================================================ THE RUN */

  /* A MARBLE'S STEP (and a loose thing's). Clone-safe: it moves the one
     drop it is handed, by increments, and reads nothing else. */
  function stepDrop(ob, dt, obstacles, run) {
    if (ob.gone) return true;                      /* (a copy that has reached its bin) */
    if (ob.rail) {
      ob.spin -= ob.sp * dt / 4.5;
      if (ob.hk >= 0) {
        /* in the air off a ski-jump: along the dotted arc, to the cup */
        var k0 = ob.hk, k1 = Math.min(1, k0 + ob.sp * dt / ob.hlen);
        ob.x += ob.hdx * (k1 - k0);
        ob.y += ob.hdy * (k1 - k0) - 4 * JUMP_H * ((k1 - k1 * k1) - (k0 - k0 * k0));
        ob.hk = k1;
        if (k1 >= 1) ob.gone = true;
        return false;
      }
      var d = Math.min(ob.sp * dt, ob.left);
      ob.x += ob.ux * d; ob.y += ob.uy * d; ob.left -= d;
      if (ob.left <= 0.01) { if (ob.jump) ob.hk = 0; else ob.gone = true; }
      return false;
    }
    ob.vy += DROP_GRAV * dt;
    ob.y += ob.vy * dt;
    ob.spin += ob.spinRate * dt;
    return ob.y >= FLOOR - 4;
  }

  /* THE WIRE'S SCHEDULE. Until the traffic starts it only sets a mood
     (amber, violet, cyan, magenta: no rule). From then on a rule colour,
     6 s each, and it favours a colour that is actually rolling. */
  var MOOD = ['amber', 'violet', 'cyan', 'magenta'];
  var PS = null;               /* the state plan() is working for */
  function plan(run, s) {
    if (KNOB.col) return { col: KNOB.col, hold: 1e9 };
    if (!PS) return null;
    if (scoreOf(run) < TRAFFIC_AT || PS.trafficAt < 0) return { col: MOOD[(PS.mood++) % 4], hold: 5 };
    var w = [], sum = 0, i, r;
    for (i = 0; i < 4; i++) { w[i] = Lab.RULE[i] === s.col ? 0 : 1 + 2 * PS.seen[i + 1]; sum += w[i]; }
    r = rand(0, sum);
    for (i = 0; i < 4; i++) { r -= w[i]; if (r <= 0) break; }
    return { col: Lab.RULE[Math.min(i, 3)], hold: HOLD };
  }

  /* a chute lets a marble go (or, from 20, rings in an express) */
  function release(run, S, ch, s) {
    var L = run.ledger, hx = ch.dir < 0 ? ch.x + ch.w : ch.x, onScreen = hx > -10 && hx < VW + 6, m;
    if (ch.xp === 2) {
      ch.xp = 0; ch.rest = 4; ch.need = ch.d;
      m = mkMarble(ch, s * EXPRESS_K, 6, EXPRESS_K);
      tally.express++;
      if (onScreen && !L.cry) L.cry = 'den.plink.steel';
    } else if (ch.dir < 0 && ch.xp === 0 && ch.rest <= 0 && scoreOf(run) >= EXPRESS_AT &&
               hx > (run.px || 116) + 150 && hx < VW + 120 && chance(KNOB.express ? 1 : EXPRESS_P)) {
      /* this space in the convoy is left empty, the bell rings, the chute
         lights from end to end - and one space later the steel ball goes */
      ch.xp = 2; ch.bell = ch.d / ch.v;
      L.cry = 'den.bell';
      if (!S.saidExpress) { S.saidExpress = true; L.warn = 'express'; }
      return;
    } else {
      if (ch.tr > 0) ch.tr--; else { ch.tr = trainLen(scoreOf(run), ch) - 1; ch.rest--; }
      ch.need = ch.tr > 0 ? TRAIN_D : ch.d;
      m = mkMarble(ch, s, ch.col || pickColour());
      if (onScreen && !L.cry) L.cry = 'den.plink.' + NAMES[m.c];
    }
    run.born.push(m);
  }

  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, i, ob, g, on = 0;
    if (!L) return;
    var S = PS = stateOf(L), px = run.px === undefined ? 116 : run.px;

    led.step(dt, run, plan);
    var st = led.state();
    if (st.n !== S.ledN) {
      S.ledN = st.n; tally.changes++;
      if (led.isRule(st.col) && !S.saidLight) { S.saidLight = true; if (!L.warn) L.warn = 'light'; }
    }

    var s1 = 0, s2 = 0, s3 = 0, s4 = 0, whiz = false, tok = false, py = run.py === undefined ? 135 : run.py;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type === 'pillar') {
        if (ob.v === undefined) continue;
        if (ob.span === 1) { ob.span = 0; buildSpan(run, S, ob); }
        /* yellow bins under yellow light (the room's rule and its hold) */
        if (ob.v === 0) {
          g = led.track(ob.gb, 'yellow', ob.x - 4, ob.gapY + ob.gapH, W + 8, FLOOR - ob.gapY - ob.gapH, run);
          if (g && !ob.gb) tally.binGhost++;
          ob.gb = g;
        }
        if (ob.scored && !ob.big) { ob.big = 1; tally.planks++; }
      } else if (ob.type === 'spike') {
        if (!ob.chute) continue;
        if (ob.n === S.badN) { ob.gone = true; continue; }
        if (ob.bell > 0) ob.bell -= dt;
        ob.acc += ob.v * dt;
        while (ob.acc >= ob.need) { ob.acc -= ob.need; release(run, S, ob, ob.acc); }
        if (!ob.passed && ob.x + ob.w < px) { ob.passed = true; tally.passed++; }
        /* the first chute in sight: say what it is, and start the rule */
        if (ob.x < VW - 30) {
          if (S.trafficAt < 0) { S.trafficAt = run.time; S.saidTraffic = true; L.warn = 'traffic'; }
          if (ob.fan && !S.saidFan) { S.saidFan = true; L.warn = 'fan'; }
          if (ob.jump && !S.saidJump) { S.saidJump = true; L.warn = 'jump'; }
        }
      } else if (ob.type === 'drop' && !(ob.broken > 0) && !ob.held && ob.c !== undefined) {
        /* a marble or a loose brick of the light's colour is a ghost; a
           gift, a clear marble and a steel one never are */
        if (ob.gold || ob.spicy || ob.sour || ob.whirl || ob.c > 4) ob.g = 0;
        else {
          if (ob.brick) { var bx = T.brickBox[ob.c][frame8(ob)]; g = led.track(ob.g, NAMES[ob.c], ob.x + bx[0], ob.y + bx[1], bx[2], bx[3], run); }
          else g = led.track(ob.g, NAMES[ob.c], ob.x - 4, ob.y - 4, 8, 8, run);
          if (g && !ob.g) tally.ghosted++;
          if (g === 2 && ob.g !== 2) tally.lingers++;
          ob.g = g;
        }
        if (ob.rail && ob.x > 0 && ob.x < VW) {
          on++;
          if (!ob.g && !ob.gone) {
            /* THE TRAFFIC, FELT. A marble that came within a whisker of
               you and is now going away says so (once); and one that
               reaches its bin knocks in it (once). Here and never in
               stepDrop: Pepper's copies are silent. */
            var ddx = ob.x - px, ddy = ob.y - py, d2 = ddx * ddx + ddy * ddy;
            if (ob.nm === 0) { if (d2 < NEAR * NEAR) ob.nm = 1; }
            else if (ob.nm === 1 && d2 > (NEAR + 5) * (NEAR + 5)) { ob.nm = 2; whiz = true; tally.whiz++; }
            /* (an accent, not a metronome: only a bin on your side of the
               room, and never two inside TOK_REST seconds) */
            if (!ob.tk && (ob.hk >= 0 ? ob.hk > 0.85 : !ob.jump && ob.left < 5)) { ob.tk = 1; if (ob.x < px + TOK_NEAR && S.tokT <= 0) tok = true; }
          }
          if (!ob.g) { if (ob.c === 1) s1++; else if (ob.c === 2) s2++; else if (ob.c === 3) s3++; else if (ob.c === 4) s4++; }
        }
      }
    }
    S.seen = [0, s1, s2, s3, s4];
    if (S.tokT > 0) S.tokT -= dt;
    if (!L.cry && !run.grace) { if (whiz) L.cry = 'den.whiz'; else if (tok) { L.cry = 'den.tok'; S.tokT = TOK_REST; tally.tok++; } }
    /* the convoy's rumble: louder the more of it is in the room */
    S.rollT -= dt;
    if (S.rollT <= 0 && on >= 2 && !L.cry && !run.grace) { L.cry = on >= 7 ? 'den.roll3' : on >= 4 ? 'den.roll2' : 'den.roll1'; S.rollT = 0.62; }
  }

  function stepScreen(dt, state, run) { led.screen(dt, state, run); }
  function drawOverlay(ctx, obstacles, run) { led.front(ctx, CEIL, LANE_H); }

  /* ===================================================== THE BOXES
     Every lethal pixel has a box and nothing harmless has one: a tower's
     four (its bottom two only while its bins are there); a marble, a
     brick, only while it is solid; a chute, never. */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var topH = ob.gapY - CAP - CEIL, botY = ob.gapY + ob.gapH;
      if (topH > 0) out.push([ob.x, CEIL, W, topH]);
      out.push([ob.x - 4, ob.gapY - CAP, W + 8, CAP]);
      if (ob.v === 0 && ob.gb) return out;
      out.push([ob.x - 4, botY, W + 8, CAP]);
      if (FLOOR - (botY + CAP) > 0) out.push([ob.x, botY + CAP, W, FLOOR - (botY + CAP)]);
    } else if (ob.type === 'drop') {
      if (ob.broken > 0 || ob.gone) return out;
      var k = kindOf(ob), x = Math.round(ob.x), y = Math.round(ob.y);
      if (k === 'gold' || k === 'fire' || k === 'swirl') out.push([x - 5, y - 5, 10, 10]);
      else if (ob.g) return out;
      else if (k === 'brick') { var bx = T.brickBox[ob.c][frame8(ob)]; out.push([x + bx[0], y + bx[1], bx[2], bx[3]]); }
      else out.push([x - 4, y - 4, 8, 8]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 6, FLOOR - 18 + ob.dy, 12, 18]);
    }
    return out;
  }

  /* -------------------------------------------------------- the sounds
     GLASS ON PLASTIC, and every colour at its own pitch - the wire's own
     chord (red C, yellow E, green G, blue C) two octaves up, a clear
     marble the E above - so a mixed convoy plays the light's tune. */
  function plink(f) {
    return function () {
      Audio3.tone({ from: f * 4, dur: 0.10, type: 'sine', vol: 0.075 });
      Audio3.tone({ from: f * 8.03, dur: 0.05, type: 'sine', vol: 0.03 });
      Audio3.noise({ freq: 6400, dur: 0.014, vol: 0.045, q: 3 });
      Audio3.tone({ from: f * 4, dur: 0.05, type: 'sine', vol: 0.03, delay: 0.075 });
    };
  }
  Audio3.define('den.plink.red', plink(261.63));
  Audio3.define('den.plink.yellow', plink(329.63));
  Audio3.define('den.plink.green', plink(392.00));
  Audio3.define('den.plink.blue', plink(523.25));
  Audio3.define('den.plink.clear', plink(659.25));
  /* the steel ball: heavier, and it does not ring */
  Audio3.define('den.plink.steel', function () {
    Audio3.tone({ from: 880, to: 520, dur: 0.07, type: 'square', vol: 0.09 });
    Audio3.noise({ freq: 2400, dur: 0.05, vol: 0.12, q: 1.4 });
    Audio3.noise({ freq: 500, dur: 0.5, vol: 0.09, q: 0.8, attack: 0.05, delay: 0.04 });
  });
  /* the express bell: a bicycle bell, three rings in the second it gives you */
  Audio3.define('den.bell', function () {
    for (var i = 0; i < 3; i++) {
      Audio3.tone({ from: 2093, dur: 0.22, type: 'sine', vol: 0.11, delay: i * 0.17 });
      Audio3.tone({ from: 2637, dur: 0.16, type: 'triangle', vol: 0.07, delay: i * 0.17 + 0.012 });
      Audio3.noise({ freq: 7000, dur: 0.012, vol: 0.06, q: 4, delay: i * 0.17 });
    }
  });
  /* the convoy rolling: a soft rumble, in three sizes */
  function roll(v) { return function () { Audio3.noise({ freq: 240, dur: 0.66, vol: v, q: 0.7, attack: 0.2 }); }; }
  Audio3.define('den.roll1', roll(0.05));
  Audio3.define('den.roll2', roll(0.08));
  Audio3.define('den.roll3', roll(0.11));
  /* a near miss: glass going by your ear, and away */
  Audio3.define('den.whiz', function () {
    Audio3.tone({ from: 1760, to: 990, dur: 0.11, type: 'sine', vol: 0.07 });
    Audio3.noise({ freq: 3200, dur: 0.09, vol: 0.05, q: 2.2, attack: 0.02 });
  });
  /* a marble home in its bin: a hollow knock on plastic */
  Audio3.define('den.tok', function () {
    Audio3.tone({ from: 392, to: 300, dur: 0.06, type: 'triangle', vol: 0.045 });
    Audio3.noise({ freq: 900, dur: 0.03, vol: 0.03, q: 1.6 });
  });
  /* a stray marble on the bench; a brick in the duvet */
  Audio3.define('den.tink', function () {
    Audio3.tone({ from: 3136, dur: 0.12, type: 'sine', vol: 0.09 });
    Audio3.tone({ from: 3136, dur: 0.07, type: 'sine', vol: 0.05, delay: 0.11 });
    Audio3.tone({ from: 3136, dur: 0.04, type: 'sine', vol: 0.03, delay: 0.18 });
  });
  Audio3.define('den.thud', function () {
    Audio3.noise({ freq: 300, dur: 0.09, vol: 0.14, q: 0.9 });
    Audio3.tone({ from: 150, to: 80, dur: 0.10, type: 'sine', vol: 0.10 });
  });

  /* =================================================== THE MENU, THE COVER */

  /* THE CALM DEN, for a menu: the room under a steady violet wire (a
     mood: it promises nothing), two towers, and one chute between them
     with three marbles standing on it */
  var MENU = { col: 'violet', t: 0.3 };
  var MENU_T = [{ x: 150, gapY: 96, gapH: 96, v: 1, gb: 0, seed: 4 }, { x: 386, gapY: 62, gapH: 96, v: 0, gb: 0, seed: 8 }];
  function drawMenuBackdrop(ctx, scroll) {
    drawRoom(ctx, scroll, MENU);
    drawLid(ctx, scroll, MENU);
    var i, m, xs = [];
    for (i = 0; i < 2; i++) xs[i] = Math.round(wrap(MENU_T[i].x - scroll + 80, 760) - 80);
    for (i = 0; i < 2; i++) { m = MENU_T[i]; var x0 = m.x; m.x = xs[i]; drawPillar(ctx, m, MENU); m.x = x0; }
    if (xs[1] > xs[0]) {
      var lx = xs[0] + 38, ly = MENU_T[0].gapY - 7, hx = xs[1] - 4, hy = MENU_T[1].gapY + MENU_T[1].gapH + 7;
      paintChute(ctx, lx, ly, hx, hy, 1);
      ctx.drawImage(T.cup.canvas, hx - 9, hy - 3);
      for (i = 0; i < 4; i++) {
        var k = [0.2, 0.26, 0.62, 0.9][i];
        drawMarble(ctx, Math.round(lx + (hx - lx) * k), Math.round(ly + (hy - ly) * k) - 1, [4, 1, 2, 3][i], i, 0, 0, 0, 0);
      }
    }
    drawDuvet(ctx, scroll, MENU);
  }

  /* THE COVER: the dark den, the lamp, chutes criss-crossing under the
     slats with a convoy on each, and the wire changing colour as the
     card's clock runs - the marbles of its colour gone to dotted rings.
     Everything is sized off S; nothing here reads the live strip. */
  var CV_HEX = [R.red, R.yellow, R.green, R.blue];
  function cvLight(S) { return Math.floor(S.t / 1.5) & 3; }
  var COVER = {
    halo: { colour: '#ffd58a', pad: 3, strength: 4 },
    back: function (ctx, S) {
      var li = cvLight(S), name = Lab.RULE[li], k = S.k;
      ctx.fillStyle = mix('#1c1830', LED[name], 0.24); ctx.fillRect(S.x, S.y, S.w, S.h);
      /* the furniture, small, in that light; the lamp's pool with it */
      var src = T.fur[name].canvas, sw = S.w / k, sx = wrap(LAMP_X - sw * 0.55 + S.s * 0.3 / k, FUR_W), done = 0;
      var io = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
      while (done < sw - 0.5) {
        var n = Math.min(sw - done, FUR_W - sx);
        ctx.drawImage(src, sx, 0, n, LANE_H, S.x + Math.round(done * k), S.top, Math.ceil(n * k), S.lane);
        done += n; sx = wrap(sx + n, FUR_W);
      }
      var lampX = S.x + Math.round(wrap(sw * 0.55 - S.s * 0.3 / k, FUR_W) * k), pr = Math.round(POOL_R * k);
      if (lampX > S.x - pr && lampX < S.x + S.w + pr) {
        var op = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(T.pool.canvas, lampX - pr, S.top + Math.round(LAMP_Y * k) - pr, pr * 2, pr * 2);
        ctx.globalCompositeOperation = op;
        ctx.drawImage(T.patch.canvas, lampX - pr, S.top, pr * 2, S.lane);
      }
      ctx.imageSmoothingEnabled = io;
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var cap = Math.max(2, Math.round(CAP * S.k)), i;
      if (end === 'top') {
        var seg = Math.max(4, Math.round(SEG * S.k));
        for (i = 0; y + i * seg < y + h - cap; i++) {
          var hh = Math.min(seg, y + h - cap - (y + i * seg)), s = shades(TUBE[wrap(p.i + i, 3)]);
          rect(ctx, x + 1, y + i * seg, w - 2, hh, s.base); rect(ctx, x + 1, y + i * seg, 1, hh, P.outline); rect(ctx, x + w - 2, y + i * seg, 1, hh, s.dark);
          rect(ctx, x + Math.max(2, w >> 2), y + i * seg, 1, hh, s.lit); rect(ctx, x, y + i * seg, w, 1, s.dark);
        }
        rect(ctx, x - 1, y + h - cap, w + 2, cap, '#e9f6ff'); rect(ctx, x - 1, y + h - 1, w + 2, 1, '#8fb4cc'); rect(ctx, x - 1, y + h - cap, w + 2, 1, P.outline);
      } else {
        var v = wrap(p.i, 3), body = v === 0 ? P.bin : v === 1 ? '#1e63d6' : '#e3262e', s2 = shades(body);
        rect(ctx, x, y + cap, w, h - cap, body); rect(ctx, x, y + cap, 1, h - cap, P.outline); rect(ctx, x + w - 1, y + cap, 1, h - cap, s2.shade);
        for (i = y + cap + Math.max(3, Math.round(22 * S.k)); i < y + h; i += Math.max(3, Math.round(22 * S.k))) rect(ctx, x, i, w, 1, s2.dark);
        
        rect(ctx, x - 1, y, w + 2, cap, s2.lit); rect(ctx, x - 1, y + cap - 1, w + 2, 1, s2.dark); rect(ctx, x - 1, y, w + 2, 1, P.outline);
      }
    },
    ceiling: function (ctx, S) {
      var h = S.top - S.y, hex = LED[Lab.RULE[cvLight(S)]], x, p = Math.max(4, Math.round(22 * S.k)), o = Math.round(wrap(S.s, p));
      rect(ctx, S.x, S.y, S.w, h, P.slatDeep);
      for (x = S.x - o; x < S.x + S.w; x += p) rect(ctx, x, S.y, Math.max(2, Math.round(p * 0.62)), Math.max(1, h - 3), P.slat);
      rect(ctx, S.x, S.top - 2, S.w, 2, hex);
      for (x = S.x - Math.round(wrap(S.s, 3)); x < S.x + S.w; x += 3) rect(ctx, x, S.top - 2, 1, 1, '#ffffff');
      Tint.rect(ctx, S.x, S.top, S.w, Math.max(2, Math.round(10 * S.k)), hex, 4);
    },
    floor: function (ctx, S) {
      var h = S.y + S.h - S.floor, p = Math.max(2, Math.round(10 * S.k)), x, o = Math.round(wrap(S.s, p * 2));
      rect(ctx, S.x, S.floor, S.w, h, P.duvet);
      for (x = S.x - o; x < S.x + S.w; x += p * 2) rect(ctx, x, S.floor, p, h, P.navy);
      rect(ctx, S.x, S.floor, S.w, 1, '#ffffff');
      Tint.rect(ctx, S.x, S.floor, S.w, h, LED[Lab.RULE[cvLight(S)]], 4);
    },
    props: function (ctx, S) {
      var li = cvLight(S), i, j, a = ctx.globalAlpha, d = S.doodad, r = Math.max(2, Math.round(4.5 * S.k * 1.5));
      for (i = 0; i < S.spans.length; i++) {
        var sp = S.spans[i];
        if (sp.i & 1) continue;
        var out = (sp.i & 2) === 0, x0 = sp.x0, y0 = out ? sp.gaps[0] - r - 1 : sp.gaps[0] + S.gapH + r + 1, x1 = sp.x1, y1 = out ? sp.gaps[1] + S.gapH + r + 1 : sp.gaps[1] - r - 1, dx = x1 - x0;
        if (dx < 6) continue;
        for (j = 0; j <= dx; j++) {
          var yy = Math.round(y0 + (y1 - y0) * j / dx);
          ctx.globalAlpha = a * 0.55; rect(ctx, x0 + j, yy - r, 1, 1, '#eaf6ff'); rect(ctx, x0 + j, yy + r, 1, 1, '#8fc4e8');
        }
        ctx.globalAlpha = a;
        var len = Math.sqrt(dx * dx + (y1 - y0) * (y1 - y0)), gap = Math.max(14, 34 * S.k * 1.5);
        for (j = 0; j * gap < len + gap; j++) {
          var s = wrap(S.t * 22 + sp.i * 7, gap) + j * gap;
          if (s > len) continue;
          var mx = Math.round(out ? x0 + dx * s / len : x1 - dx * s / len), my = Math.round(out ? y0 + (y1 - y0) * s / len : y1 + (y0 - y1) * s / len), ci = wrap(sp.i * 3 + j - Math.floor((S.t * 22 + sp.i * 7) / gap), 4);
          if (Math.abs(mx - d.x) < d.size * 0.5 + r + 2 && Math.abs(my - d.y) < d.size * 0.5 + r + 2) continue;
          if (ci === li) { rect(ctx, mx - r, my, 1, 1, '#ffffff'); rect(ctx, mx + r, my, 1, 1, '#ffffff'); rect(ctx, mx, my - r, 1, 1, '#ffffff'); rect(ctx, mx, my + r, 1, 1, '#ffffff'); continue; }
          rect(ctx, mx - r + 1, my - r, r * 2 - 1, r * 2 + 1, CV_HEX[ci]); rect(ctx, mx - r, my - r + 1, r * 2 + 1, r * 2 - 1, CV_HEX[ci]);
          rect(ctx, mx - 1, my - 1, 1, 1, '#ffffff');
        }
      }
    },
    drop: function (ctx, d, S) {
      var r = Math.max(2, Math.round(4.5 * S.k * 1.5));
      Tint.rect(ctx, d.x - r - 1, d.y - r - 1, r * 2 + 3, r * 2 + 3, P.gold, 5);
      rect(ctx, d.x - r + 1, d.y - r, r * 2 - 1, r * 2 + 1, P.gold); rect(ctx, d.x - r, d.y - r + 1, r * 2 + 1, r * 2 - 1, P.gold);
      rect(ctx, d.x - 1, d.y - 1, 1, 1, '#ffffff'); rect(ctx, d.x + 1, d.y + 1, 1, 1, P.goldDeep);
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
    stepDrop: stepDrop, stepWorld: stepWorld, stepScreen: stepScreen,
    rectsFor: rectsFor,
    /* for the headless checks */
    tally: function () { return tally; }, KNOB: KNOB
  };
})();
