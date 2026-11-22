/* ------------------------------------------------------------------
   Land of Doodads - HALL + BATH / THE BENCH (5-1)

   SOMEBODY JUST GOT HOME. THE MIRROR SAW IT COMING.

   The entry of the house, standing where the front door is and facing
   the bench wall: the wall-hung white bench with its pale oak top, the
   basketball on its ring, the shoes in two rows on the
   sisal rug, the black cowboy boots at the far end - and over the bench
   the MIRROR, which shows what is behind the camera: the oak front door
   with its three lites, the white hall door, and the kitchen beyond.
   A flat elevation at 2 px to the centimetre: the rug's top is row 242,
   the bench's top 46 cm above it, the lid 109 cm - where the coats' hems
   hang. The lid is the whole rack's packed bottom, coat over coat, drawn
   dark and hard-edged: IT KILLS, as every ceiling in the house now does.
   (The tripod tote, its box, the goggles and the umbrellas are not on the
   wall: they are what the lane's columns and gifts are made of.)

   THE KICK is the bay, and it is the first thing in the house that comes
   FROM BEHIND. Whoever just got home kicks their shoes off at the door,
   and the door is behind you: the only place you can see it is the
   mirror. The reflected door opens and porch light falls across the
   glass, somebody steps in, draws a leg back and swings it, the shoe
   leaves the toe and sails out of the side of the glass, climbing or
   level - HIGH or LOW - (a pair is one shoe off each foot), a
   chevron blinks on the left edge at the row it will come in on, and
   then a sneaker sails in over your shoulder, crosses the whole room and
   lands on the rug beside its waiting mate.

   THE RULES OF A KICK, all of them on the drop itself (numbers and
   booleans from birth, so Buster's tape rewinds them, and so Pepper's
   copies of stepDrop tell the truth):
     st 0  WAITING, parked off the left edge with no box: for a quiet
           moment (never while he is graced or under the floor);
     st 1  THE TELL, 1.4 s, still no box: door, light, figure, chevron,
           landing shadow, the mate hopping on the rug;
     st 2  IN THE AIR, lethal, boxed on its body: 210 px/s across the
           screen (boots 170), over the home column 0.63 s after it
           appears, at row 60..90 (HIGH) or 170..200 (LOW), down to the
           rug in a free bay of the front row. Landed, it is a shoe on
           the rug: dark, behind the lane, harmless.
   A kick never crosses INSIDE the gap he will be threading: if a column
   will be at his x when the shoe gets there, the shoe goes over or under
   that column's gap, across its solid rows. It flies in front of the
   columns, as every drop in the house does.
   THE LADDER: from 6 one sneaker at a time; from 12 the pair, 0.45 s
   apart, one HIGH and one LOW, landing as a pair; from 18 cowboy boots
   (slower, bigger, the room shakes); from 24 slides, LOW, which skip
   once off the rug before they settle.

   Kicks ride the engine's own drop clock: every plain drop it sheds is a
   kick (the Dishwasher's flyers' grammar), and its gifts come off the
   coats and fall: the heat is a small basketball ON FIRE, the +5 the
   brass house KEY (rolled here, because it has its own sprite), the
   spare life the teal swim GOGGLES in the jade every spare life wears.
   No lime and no spin in this bay.

   No maker's name anywhere: the ball's lettering, every stripe, tick,
   patch and wordmark on every shoe, are gone.

   This file never calls Audio3.play: its six sounds are registered at
   load and spoken through run.ledger.cry and the drops' landCry.
------------------------------------------------------------------ */
'use strict';

var Bench = (function () {

  var H = HallBath.P;
  var CEIL = HallBath.CEIL, FLOOR = HallBath.FLOOR;
  var wrap = HallBath.wrap, hash = HallBath.hash, rgba = HallBath.rgba;
  var ease = HallBath.ease, blitBelowCeil = HallBath.blitBelowCeil;

  /* P: the bay's own pigments (the engine never reads these) */
  var P = {
    outline: '#241c16', void: '#0d0b0a',
    /* the mirror and what is in it */
    glass: '#aab6b4', glassDeep: '#8d9a99', sheen: '#eef6f4',
    doorOak: '#c58a4e', doorOakLit: '#dba266', doorOakDark: '#9a6332', lite: '#2b3034', liteGlint: '#56606a',
    nickel: '#b8bcc0', keypad: '#2c2e33', knob: '#c9a24a',
    night: '#1c2030', nightDeep: '#12141f', porch: '#ffe2a8', porchMid: '#e8b46a', porchBoards: '#5a4630',
    figure: '#15171e', figureRim: '#b48a52',
    kCab: '#ece8de', kCabShade: '#cbc6b9', kSplash: '#d6d0c2', kSteel: '#b4babf', kSteelDark: '#70777d',
    kIsland: '#d8cfb4', kOven: '#22242a', kPlant: '#3f7a3a', kPlantLit: '#6aa85a', kPot: '#8a3c2c',
    kScreen: '#4aa8ff', kScreenLit: '#bfe2ff',
    /* the wall, the bench, the things on it */
    white: H.trim, whiteShade: H.trimShade, whiteLine: H.trimLine, whiteDeep: '#8f8a7f',
    benchOak: H.benchOak, benchOakLit: '#f0d6a6', benchOakEdge: '#c9a66e', benchOakDark: '#a5834f',
    cleat: '#c9b088',
    ball: H.ball, ballLit: '#d2713c', ballDark: H.ballDark, ballSeam: '#2a1810', ring: '#e9e6dc', ringDark: '#2a2a2c',
    tote: '#1d1d21', toteLit: '#3a3b43', toteDeep: '#0f0f12', tube: '#24403a', tubeLit: '#3b5e55', tubeDeep: '#162a26',
    felt: '#6c6c70', feltLit: '#8b8b90', feltDark: '#4a4a4e', grommet: '#c8c8cc',
    card: '#c8a56a', cardLit: '#dfc189', cardDark: '#9a7a45', tape: '#e6d8b4',
    teal: '#3fb8b0', tealLit: '#8fe6dc', tealDark: '#1f7a76', lens: '#3a5a8a',
    tripod: '#e0b022', tripodDark: '#8a6a10',
    umb: '#18181c', umbLit: '#3d3e46', umbFold: '#2a2b31', umbOlive: '#3a4030', umbOliveLit: '#5a6248', ferrule: '#b9bec3',
    hood: H.hoodie, hoodLit: '#d6d1cb', hoodDark: '#948e88',
    /* the coats' hems */
    puffer: '#1c1c20', pufferLit: '#34353c', pufferSeam: '#0e0e11',
    olive: H.olive, oliveLit: '#5f6449', oliveDark: H.oliveDark,
    fleece: '#232327', fleeceLit: '#303136',
    /* the rug and the oak past its edge */
    sisal: H.sisal, sisalLit: '#c9a56c', sisalDark: H.sisalDark, sisalDeep: '#6f5330', binding: '#7a5a34',
    oak: H.oak, oakGrain: H.oakGrain, oakDark: H.oakDark,
    /* gifts */
    flame: '#ff9a2e', flameHi: '#ffe08a', flameDeep: '#e2501c',
    key: '#d9b040', keyLit: '#fff0a8', keyDark: '#8a6a18',
    life: '#5fae9a', lifePale: '#93d8bd',
    heart: '#ff7a8a', heartLit: '#ffd0d6',
    chev: '#ff5a3c', chevLit: '#fff1cf',
    sock: '#d8d4cc', sockStripe: '#c8423a'
  };

  /* FX: what the engine paints its own effects out of in here */
  var FX = {
    motes: HallBath.AIR.motes, motesHi: HallBath.AIR.motesHi,   /* dust in the entry's lamplight      */
    puff: '#d8d2c6', puffHi: '#f4f1ea',                         /* lint off a coat as a gift lets go  */
    ground: P.sisal, groundHi: P.sisalLit,                      /* fibres of the rug                  */
    splat: '#e6e2d8', splatHi: '#ffffff',                       /* a lace and a puff of dust          */
    hot: '#f0722c', hotMid: '#ff9a3c', hotHi: '#ffd88a',
    heat: '#f0722c', heatEdge: '#b8451c',
    glowCore: '255,216,138', glowEdge: '240,114,44'
  };

  /* banners: [heading, subline], 26 characters at most, the font's glyphs */
  var WARN = {
    ceil:  ['▲ THE COATS ▲', 'PACKED SOLID. NO WAY UP'],
    drop:  ['◀ BEHIND YOU ◀', 'CHECK THE MIRROR'],
    pair:  ['◀ THE OTHER SHOE ◀', 'ONE HIGH, ONE LOW'],
    boots: ['▲ BOOTS ▲', 'SOMEBODY ELSE IS HOME'],
    slide: ['◀ SLIDES ◀', 'THEY SKIP ONCE']
  };

  var PREVIEW = { back: H.wall, backAlt: P.glass, seam: P.whiteLine,
                  beam: P.tote, beamDark: P.toteDeep, beamLight: P.toteLit,
                  ground: P.sisal, groundDark: P.sisalDark, groundHi: P.sisalLit,
                  spike: P.ball, spikeHi: P.ballLit, air: '#fff1cf', gloom: P.void };

  var END_MIN = HallBath.END_MIN;
  var CEIL_KILLS = true;                  /* the rack's packed bottom: solid (see bakeLid) */
  var BOON_NAME = 'GOGGLES', GOLD_NAME = 'KEY';
  var DROP_GRAV = 190;                    /* a gift off a hem: the house's own fall */
  var SPLAT_TIME = 1.4;                   /* a gift's remains; a landed shoe says its own (KICK_STAY) */

  /* ------------------------------------------------------- geometry
     The wall is one plane at 0.80 and laps every 500 px (625 of scroll):
     70 px of white wall with the tote, the 300 px bench (150 cm) with the
     mirror over it, 130 px of wainscot with the boots. With a 286 px
     stretch between one glass and the next there are always at least
     97 px of mirror on a 480 px screen - the tell is never out of sight. */
  var PAR = 0.80, WL = 500;
  var GX0 = 136, GW = 214, GY0 = CEIL, GH = 104;      /* the glass, in the tile and on the screen */
  var BENCH_X0 = 70, BENCH_X1 = 370;
  var SCENE_W = 392, SLIDE = 0.25;                    /* the reflection is deeper: it slides in the glass */
  var DOOR_X = 150, DOOR_W = 88;                      /* the front door, in the scene */
  var FRONT_LAP = 480, FRONT_H = 26, BAY_PITCH = 96, BAY_MID = 72;

  var T = {};                                         /* baked tiles and sprites */

  /* --------------------------------------------------------- helpers */
  function rect(c, x, y, w, h, col) {
    if (w <= 0 || h <= 0) return;
    c.fillStyle = col; c.fillRect(x, y, w, h);
  }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function hexRGB(hex) {
    if (hex.charAt(0) !== '#') { var m = hex.match(/[\d.]+/g); return [+m[0], +m[1], +m[2]]; }
    var n = parseInt(hex.slice(1), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function mix(a, b, k) {
    var A = hexRGB(a), B = hexRGB(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * k) + ',' + Math.round(A[1] + (B[1] - A[1]) * k) + ',' +
           Math.round(A[2] + (B[2] - A[2]) * k) + ')';
  }
  /* a filled disc and a filled ellipse, by rows: at these sizes the shape IS its pixels */
  function disc(c, cx, cy, r, col) {
    c.fillStyle = col;
    for (var dy = -r; dy <= r; dy++) {
      var hw = Math.floor(Math.sqrt(r * r - dy * dy) + 0.35);
      c.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1);
    }
  }
  function oval(c, cx, cy, rx, ry, col) {
    c.fillStyle = col;
    for (var dy = -ry; dy <= ry; dy++) {
      var hw = Math.floor(rx * Math.sqrt(Math.max(0, 1 - dy * dy / (ry * ry + 0.01))) + 0.35);
      c.fillRect(cx - hw, cy + dy, hw * 2 + 1, 1);
    }
  }
  /* the 1 px outline laid UNDER everything painted on a sprite so far */
  function ringUnder(t, col) {
    var ring = makeCanvas(t.w, t.h), c = ring.ctx;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { c.drawImage(t.canvas, d[0], d[1]); });
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = col || P.outline;
    c.fillRect(0, 0, t.w, t.h);
    c.globalCompositeOperation = 'source-over';
    t.ctx.globalCompositeOperation = 'destination-over';
    t.ctx.drawImage(ring.canvas, 0, 0);
    t.ctx.globalCompositeOperation = 'source-over';
    return t;
  }
  /* lay a colour over the PAINTED pixels of a sheet only */
  function tintAtop(t, col, a) {
    t.ctx.globalCompositeOperation = 'source-atop';
    t.ctx.fillStyle = rgba(col, a);
    t.ctx.fillRect(0, 0, t.w, t.h);
    t.ctx.globalCompositeOperation = 'source-over';
    return t;
  }
  function copyOf(src) {
    var t = makeCanvas(src.w, src.h);
    t.ctx.drawImage(src.canvas, 0, 0);
    return t;
  }
  /* `n` frames of a sprite turned about its middle, by copying pixels at
     bake time: nothing is ever rotated while the game runs */
  function bakeTurns(src, cell, n) {
    var out = [], a = src.ctx.getImageData(0, 0, src.w, src.h).data;
    for (var f = 0; f < n; f++) {
      var t = makeCanvas(cell, cell), img = t.ctx.createImageData(cell, cell), d = img.data;
      var th = f / n * TAU, cs = Math.cos(th), sn = Math.sin(th);
      for (var y = 0; y < cell; y++) {
        for (var x = 0; x < cell; x++) {
          var dx = x + 0.5 - cell / 2, dy = y + 0.5 - cell / 2;
          var sx = Math.floor(dx * cs + dy * sn + src.w / 2), sy = Math.floor(-dx * sn + dy * cs + src.h / 2);
          if (sx < 0 || sy < 0 || sx >= src.w || sy >= src.h) continue;
          var si = (sy * src.w + sx) * 4, di = (y * cell + x) * 4;
          d[di] = a[si]; d[di + 1] = a[si + 1]; d[di + 2] = a[si + 2]; d[di + 3] = a[si + 3];
        }
      }
      t.ctx.putImageData(img, 0, 0);
      out.push(ringUnder(t, P.void));
    }
    return out;
  }

  /* ============================================================ SHOES

     Every shoe in the entry, from the photographs, with the makers taken
     off: no stripes, no ticks, no patches with words. The ROWS are seen
     from behind (toes to the wall), which is how they stand under the
     bench; a shoe in the AIR is seen from the side, tumbling. `style`:
     0 low shoe, 1 high-top, 2 slide, 3 sandal, 4 boot. */
  var SHOES = [
    /* the back row, under the bench, left to right */
    { style: 0, up: '#7a2f3a', dk: '#56202a', sole: '#e8e2d4', soleDk: '#bdb6a6', in: '#d8cfc0', tab: '#6a2532', lace: '#e8e2d4' },   /* 0 maroon low-tops     */
    { style: 0, up: '#3c4a2c', dk: '#283320', sole: '#2a2a26', soleDk: '#a8b83a', in: '#1c1c1a', tab: '#a8b83a', lace: '#1c1c1a' },   /* 1 green trail shoes   */
    { style: 1, up: '#222226', dk: '#141417', sole: '#e6e4de', soleDk: '#b9b6ae', in: '#34343a', tab: '#222226', lace: '#e6e4de' },   /* 2 black high-tops     */
    { style: 0, up: '#2e2522', dk: '#1e1816', sole: '#e9e5da', soleDk: '#3a302a', in: '#b98a55', tab: '#b98a55', lace: '#8a6238' },   /* 3 two-tone boat shoes */
    { style: 3, up: '#4a3526', dk: '#33241a', sole: '#3a2a1e', soleDk: '#241a12', in: '#5a4230', tab: '#33241a', lace: '#33241a' },   /* 4 brown sandals       */
    { style: 0, up: '#252a31', dk: '#171b20', sole: '#e9e7e2', soleDk: '#c8423a', in: '#15181c', tab: '#3a9a94', lace: '#171b20' },   /* 5 dark knit trainers  */
    { style: 0, up: '#cdb898', dk: '#a9946f', sole: '#b9782f', soleDk: '#8f5a20', in: '#c8423a', tab: '#9a958c', lace: '#e6dcc6' },   /* 6 tan gum-soles       */
    /* the front row, on the rug */
    { style: 1, up: '#6f7470', dk: '#4f5450', sole: '#e9e7e0', soleDk: '#b9b6ae', in: '#d8d8d0', tab: '#5c615d', lace: '#e9e7e0' },   /* 7 grey suede high-tops */
    { style: 0, up: '#e9e6dc', dk: '#c4c0b2', sole: '#d8cfae', soleDk: '#b3a984', in: '#c8423a', tab: '#26262a', lace: '#f6f4ee' },   /* 8 white knit, red insoles */
    { style: 2, up: '#8a9198', dk: '#6b7279', sole: '#8a9198', soleDk: '#5d646b', in: '#737a81', tab: '#e88a8a', lace: '#2a3050' },   /* 9 grey slides          */
    { style: 0, up: '#2a3350', dk: '#1b2238', sole: '#e9e7e0', soleDk: '#b9b6ae', in: '#20263a', tab: '#e9e7e0', lace: '#2a3350' },   /* 10 navy suede trainers */
    { style: 0, up: '#8d9092', dk: '#6a6d70', sole: '#e3e1dc', soleDk: '#a9a8a4', in: '#5a5d60', tab: '#74777a', lace: '#b9bbbd' },   /* 11 grey trainers       */
    /* by the wall past the bench */
    { style: 4, up: '#1a1a1d', dk: '#0e0e10', sole: '#2a211a', soleDk: '#15100c', in: '#c9a66e', tab: '#34353b', lace: '#34353b' }    /* 12 black cowboy boots  */
  ];
  /* what gets kicked: six sneakers, then the boots and the slides */
  var KICK_SHOE = [0, 1, 5, 10, 3, 0, 12, 9];        /* the dark and the coloured ones: a white shoe is lost on this wall */
  var K_BOOT = 6, K_SLIDE = 7;

  /* one shoe from behind, standing on row `yb`; returns its height */
  function heelShoe(c, x, yb, S, tall) {
    var st = S.style, i;
    if (st === 3) {                                   /* a sandal: a footbed and a thong */
      rect(c, x + 1, yb - 3, 15, 3, S.sole); rect(c, x + 1, yb - 1, 15, 1, S.soleDk);
      rect(c, x + 2, yb - 4, 13, 1, S.in);
      rect(c, x + 4, yb - 7, 2, 3, S.up); rect(c, x + 11, yb - 7, 2, 3, S.up);
      rect(c, x + 6, yb - 8, 5, 2, S.up); dot(c, x + 8, yb - 6, S.dk);
      return 8;
    }
    if (st === 2) {                                   /* a slide: thick footbed, the band over the far end */
      rect(c, x, yb - 5, 18, 5, S.sole); rect(c, x + 1, yb - 6, 16, 1, S.in);
      rect(c, x, yb - 1, 18, 1, S.soleDk); dot(c, x, yb - 5, S.dk); dot(c, x + 17, yb - 5, S.dk);
      rect(c, x + 2, yb - 11, 14, 5, S.up); rect(c, x + 3, yb - 12, 12, 1, S.up);
      rect(c, x + 2, yb - 7, 14, 1, S.dk);
      rect(c, x + 6, yb - 10, 3, 2, S.tab); rect(c, x + 9, yb - 10, 3, 2, S.lace);   /* the plain two-colour patch */
      return 12;
    }
    if (st === 4) {                                   /* a cowboy boot: stacked heel, tall stitched shaft */
      var bh = tall || 76;
      rect(c, x + 3, yb - 6, 14, 6, S.sole); rect(c, x + 3, yb - 2, 14, 2, S.soleDk);
      rect(c, x + 2, yb - 22, 16, 16, S.up); rect(c, x + 1, yb - 18, 1, 10, S.up); rect(c, x + 18, yb - 18, 1, 10, S.up);
      rect(c, x + 3, yb - bh + 3, 14, bh - 24, S.up);
      rect(c, x + 3, yb - bh, 4, 3, S.up); rect(c, x + 13, yb - bh, 4, 3, S.up);       /* the scalloped top */
      rect(c, x + 5, yb - bh + 1, 10, 2, S.in);                                       /* the pale lining */
      rect(c, x + 15, yb - bh + 3, 2, bh - 9, S.dk);
      for (i = 0; i < 3; i++) {                                                       /* the stitching */
        var sy = yb - bh + 12 + i * Math.floor((bh - 40) / 3);
        rect(c, x + 6, sy, 8, 1, S.tab); dot(c, x + 5, sy + 1, S.tab); dot(c, x + 14, sy + 1, S.tab);
        rect(c, x + 9, sy + 2, 2, 5, S.tab);
      }
      rect(c, x + 9, yb - bh - 2, 2, 4, S.in);                                        /* the pull strap */
      return bh + 2;
    }
    /* a shoe: sole, heel counter, the opening with its insole, the heel tab */
    var hgt = st === 1 ? 24 : 15, top = yb - hgt;
    rect(c, x + 1, yb - 4, 15, 4, S.sole); rect(c, x + 1, yb - 1, 15, 1, S.soleDk);
    if (st === 1) rect(c, x + 1, yb - 3, 15, 1, S.soleDk);
    rect(c, x + 1, top + 4, 15, hgt - 8, S.up);
    rect(c, x + 2, top + 2, 13, 2, S.up); rect(c, x + 4, top + 1, 9, 1, S.up);
    rect(c, x + 13, top + 4, 3, hgt - 8, S.dk);
    rect(c, x + 5, top, 7, 1, S.up);
    rect(c, x + 4, top + 1, 9, 3, S.in); rect(c, x + 5, top + 3, 7, 1, S.dk);         /* looking down into it */
    rect(c, x + 7, top + 5, 3, hgt - 10, S.tab);
    if (st === 1) { rect(c, x + 2, top + 9, 13, 1, S.dk); rect(c, x + 2, top + 14, 13, 1, S.dk); }
    dot(c, x + 1, top + 4, S.dk); dot(c, x + 1, yb - 1, S.dk); dot(c, x + 15, yb - 1, S.dk);
    return hgt;
  }
  function heelPair(c, x, yb, S, tall) {
    heelShoe(c, x, yb, S, tall);
    heelShoe(c, x + 20, yb - (S.style === 4 ? 0 : 1), S, tall);
  }

  /* one shoe from the side, toe to the right, on a sheet of its own */
  function sideShoe(S) {
    var t, c, x, y, top;
    if (S.style === 4) {                               /* the boot: 30 x 36 */
      t = makeCanvas(30, 36); c = t.ctx;
      rect(c, 3, 2, 13, 22, S.up);                                   /* the shaft */
      rect(c, 3, 0, 4, 3, S.up); rect(c, 12, 0, 4, 3, S.up); rect(c, 7, 1, 5, 2, S.in);
      rect(c, 13, 3, 3, 20, S.dk);
      rect(c, 5, 8, 7, 1, S.tab); rect(c, 8, 9, 1, 6, S.tab); rect(c, 5, 16, 7, 1, S.tab); rect(c, 6, 17, 1, 3, S.tab); rect(c, 10, 17, 1, 3, S.tab);
      rect(c, 8, -1, 2, 4, S.in);
      for (x = 3; x < 30; x++) {                                     /* the foot, to a pointed toe */
        top = x < 16 ? 22 : 22 + Math.round((x - 16) * 0.5);
        rect(c, x, top, 1, 31 - top, x > 26 ? S.dk : S.up);
      }
      rect(c, 16, 23, 8, 1, S.tab);
      rect(c, 3, 31, 26, 1, S.sole); rect(c, 3, 32, 8, 4, S.sole); rect(c, 3, 35, 8, 1, S.soleDk);
      rect(c, 11, 32, 17, 1, S.soleDk);
      return t;
    }
    if (S.style === 2) {                               /* the slide: 28 x 11 */
      t = makeCanvas(28, 11); c = t.ctx;
      rect(c, 0, 6, 27, 5, S.sole); rect(c, 1, 5, 25, 1, S.in); rect(c, 26, 5, 2, 4, S.sole);
      rect(c, 0, 10, 27, 1, S.soleDk); dot(c, 0, 6, S.dk);
      for (x = 11; x < 25; x++) { top = Math.round(1 + Math.abs(x - 17.5) * 0.45); rect(c, x, top, 1, 6 - top, S.up); }
      rect(c, 11, 4, 14, 1, S.dk);
      rect(c, 15, 2, 3, 2, S.tab); rect(c, 18, 2, 3, 2, S.lace);
      return t;
    }
    /* the sneaker: 32 x 15 (a high-top never flies) */
    t = makeCanvas(32, 15); c = t.ctx;
    for (x = 0; x < 32; x++) {
      top = x < 2 ? 4 : x < 9 ? 2 : x < 14 ? 4 : x < 17 ? 1 : Math.min(11, Math.round(2 + (x - 17) * 0.62));
      rect(c, x, top, 1, 12 - top, x > 27 ? mix(S.up, '#ffffff', 0.18) : (x < 4 ? S.dk : S.up));
    }
    rect(c, 9, 4, 5, 2, S.in);                                       /* the lining at the collar */
    rect(c, 3, 3, 2, 8, S.tab);                                      /* the heel tab */
    for (x = 17; x < 26; x += 2) dot(c, x, Math.round(3 + (x - 17) * 0.62), S.lace);   /* laces */
    rect(c, 14, 1, 3, 1, S.lace);
    rect(c, 0, 9, 14, 1, S.dk);                                      /* the quarter's seam */
    rect(c, 1, 12, 31, 1, S.sole); rect(c, 0, 13, 32, 1, S.sole); rect(c, 1, 14, 30, 1, S.soleDk);
    dot(c, 31, 12, S.soleDk);
    return t;
  }

  /* ===================================================== THE MIRROR'S ROOM

     What the glass shows, 392 x 104 at 1 px to the centimetre (it is
     across the entry, twice as far away): the white hall door with its
     black hinge, the panelled entry wall, THE FRONT DOOR - oak, three
     wide lites, the keypad deadbolt and the brass knob - the switch
     plate, and through the opening the kitchen: the island's end, white
     cabinets, the steel hood, bottles, the plant, the lit screen. Row r
     of it is 163 - r cm off the floor, so the knob (95 cm) is at row 68. */
  function paintSlab(c, x) {
    var y, i;
    rect(c, x, 0, DOOR_W, GH, P.doorOak);
    for (i = 0; i < 26; i++) {                         /* grain down the stiles */
      var gx = x + (hash(i * 31 + 5) % DOOR_W), gy = hash(i * 17 + 3) % GH;
      rect(c, gx, gy, 1, 6 + hash(i) % 12, i % 3 ? P.doorOakDark : P.doorOakLit);
    }
    rect(c, x, 0, 1, GH, P.doorOakLit); rect(c, x + DOOR_W - 1, 0, 1, GH, P.doorOakDark);
    var LITES = [[-12, 26], [30, 24], [70, 24]];
    for (i = 0; i < 3; i++) {
      y = LITES[i][0];
      rect(c, x + 10, y - 1, DOOR_W - 20, LITES[i][1] + 2, P.doorOakDark);
      rect(c, x + 11, y, DOOR_W - 22, LITES[i][1], P.lite);
      rect(c, x + 11, y, DOOR_W - 22, 1, P.void);
      rect(c, x + 16 + i * 9, y + 4, 9, 1, P.liteGlint); rect(c, x + 44 - i * 6, y + 12, 14, 1, P.liteGlint);
      dot(c, x + 58, y + 7, P.porchMid);               /* a light out in the street */
    }
    /* the keypad deadbolt beside the middle lite, the knob under it */
    rect(c, x + DOOR_W - 9, 36, 6, 13, P.nickel); rect(c, x + DOOR_W - 8, 38, 4, 7, P.keypad);
    dot(c, x + DOOR_W - 7, 40, P.kScreenLit); dot(c, x + DOOR_W - 6, 43, P.liteGlint);
    disc(c, x + DOOR_W - 6, 61, 3, P.knob); dot(c, x + DOOR_W - 7, 60, P.keyLit); dot(c, x + DOOR_W - 5, 63, P.keyDark);
  }
  function bakeScene() {
    var t = T.scene = makeCanvas(SCENE_W, GH), c = t.ctx, i, x;
    rect(c, 0, 0, SCENE_W, GH, P.white);
    /* the white hall door, x 20..92, and its casing */
    rect(c, 12, 0, 88, GH, P.whiteShade); rect(c, 18, 0, 76, GH, P.white);
    rect(c, 18, 0, 1, GH, P.whiteLine); rect(c, 93, 0, 1, GH, P.whiteLine);
    for (i = 0; i < 3; i++) {
      rect(c, 26, 6 + i * 36, 60, 28, P.whiteShade); rect(c, 27, 7 + i * 36, 58, 26, P.white);
      rect(c, 27, 7 + i * 36, 58, 1, P.whiteLine); rect(c, 27, 7 + i * 36, 1, 26, P.whiteLine);
    }
    rect(c, 19, 30, 2, 7, H.iron); rect(c, 19, 96, 2, 7, H.iron);            /* hinges */
    rect(c, 82, 68, 7, 2, H.iron); rect(c, 87, 66, 2, 5, H.iron);            /* the black lever */
    /* the panelled entry wall */
    rect(c, 104, 8, 32, 58, P.whiteShade); rect(c, 105, 9, 30, 56, P.white); rect(c, 105, 9, 30, 1, P.whiteLine);
    rect(c, 100, 70, 42, 3, P.whiteShade); rect(c, 100, 73, 42, 1, P.whiteLine);
    rect(c, 104, 80, 32, 24, P.whiteShade); rect(c, 105, 81, 30, 23, P.white);
    /* the front door in its casing */
    rect(c, DOOR_X - 8, 0, DOOR_W + 16, GH, P.white);
    rect(c, DOOR_X - 8, 0, 1, GH, P.whiteLine); rect(c, DOOR_X - 2, 0, 2, GH, P.whiteShade);
    rect(c, DOOR_X + DOOR_W, 0, 2, GH, P.whiteShade); rect(c, DOOR_X + DOOR_W + 7, 0, 1, GH, P.whiteLine);
    paintSlab(c, DOOR_X);
    /* the wall beside it: the switch plate, then the opening's casing */
    rect(c, 258, 44, 5, 8, '#f8f6f0'); rect(c, 258, 51, 5, 1, P.whiteLine); rect(c, 260, 46, 1, 3, P.whiteLine);
    rect(c, 274, 0, 10, GH, P.whiteShade); rect(c, 274, 0, 1, GH, P.whiteLine); rect(c, 283, 0, 1, GH, P.whiteDeep);
    /* the kitchen */
    x = 284;
    rect(c, x, 0, 108, GH, P.kSplash);
    rect(c, x, 0, 108, 27, P.kCab); rect(c, x, 27, 108, 2, P.kCabShade);
    for (i = 0; i < 6; i++) rect(c, x + 2 + i * 19, 0, 1, 27, P.kCabShade);
    rect(c, x + 44, 12, 44, 12, P.kSteel); rect(c, x + 50, 6, 32, 6, P.kSteel);          /* the hood */
    rect(c, x + 44, 22, 44, 3, P.kSteelDark); rect(c, x + 50, 6, 32, 1, '#e4e8ea');
    rect(c, x + 38, 70, 70, 3, '#f4f1e8'); rect(c, x + 38, 73, 70, 31, P.kCab);         /* the counter run */
    rect(c, x + 38, 73, 70, 1, P.kCabShade);
    for (i = 0; i < 4; i++) { rect(c, x + 40 + i * 18, 76, 1, 28, P.kCabShade); rect(c, x + 46 + i * 18, 80, 5, 1, H.iron); }
    rect(c, x + 58, 76, 22, 28, P.kOven); rect(c, x + 60, 79, 18, 1, P.kSteel); rect(c, x + 61, 84, 16, 14, '#14151a');
    /* bottles and jars along the back of the counter */
    var BOT = [['#3c5a34', 5, 13], ['#d9d6cc', 4, 9], ['#a8642a', 4, 11], ['#2a2a30', 5, 8], ['#c9c2a8', 4, 12]];
    for (i = 0; i < BOT.length; i++) {
      rect(c, x + 40 + i * 7, 70 - BOT[i][2], BOT[i][1], BOT[i][2], BOT[i][0]);
      rect(c, x + 41 + i * 7, 68 - BOT[i][2], BOT[i][1] - 2, 2, BOT[i][0]);
    }
    /* the plant, and the lit screen at the far end */
    rect(c, x + 86, 63, 9, 7, P.kPot); rect(c, x + 86, 63, 9, 1, '#a85040');
    for (i = 0; i < 9; i++) {
      var lx = x + 84 + (hash(i * 7 + 1) % 13), ly = 44 + (hash(i * 13 + 2) % 16);
      rect(c, lx, ly, 2, 5, i % 2 ? P.kPlant : P.kPlantLit); dot(c, lx + (i % 2 ? 2 : -1), ly + 1, P.kPlant);
    }
    rect(c, x + 97, 34, 11, 17, P.kOven); rect(c, x + 98, 35, 10, 14, P.kScreen);
    rect(c, x + 99, 36, 6, 3, P.kScreenLit); rect(c, x + 99, 42, 8, 1, P.kScreenLit);
    /* the island's end, nearer than all of it */
    rect(c, x, 62, 40, 3, '#f4f1e8'); rect(c, x, 65, 40, 39, P.kIsland); rect(c, x, 65, 40, 1, '#b9b096');
    rect(c, x + 39, 65, 1, 39, '#b9b096');
    /* it is a reflection across a room: a breath of the glass's own grey over all of it */
    rect(c, 0, 0, SCENE_W, GH, rgba('#7c9391', 0.46));
    for (i = 0; i < 40; i++) rect(c, 0, i, SCENE_W, 1, rgba('#3c4a4c', 0.16 * (1 - i / 40)));
  }

  /* the open doorway: the porch at night under its lamp */
  function bakeDoorway() {
    var t = T.doorway = makeCanvas(DOOR_W, GH), c = t.ctx, x, y;
    var img = c.createImageData(DOOR_W, GH), d = img.data;
    var N = hexRGB(P.night), ND = hexRGB(P.nightDeep), L = hexRGB(P.porch), M = hexRGB(P.porchMid);
    for (y = 0; y < GH; y++) {
      for (x = 0; x < DOOR_W; x++) {
        var dx = x - 66, dy = y - 6, r = Math.sqrt(dx * dx + dy * dy * 0.6);
        var k = clamp(1 - r / 86, 0, 1); k = k * k;
        /* a 4 px ordered step so the lamp's pool has an edge to it, not a smear */
        var q = Math.floor(k * 7 + ((x + y * 2) % 4) / 4) / 7;
        var base = y > 52 ? ND : N, lit = q > 0.6 ? L : M, i4 = (y * DOOR_W + x) * 4;
        d[i4] = base[0] + (lit[0] - base[0]) * q; d[i4 + 1] = base[1] + (lit[1] - base[1]) * q;
        d[i4 + 2] = base[2] + (lit[2] - base[2]) * q; d[i4 + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    disc(c, 68, 5, 4, P.porch); disc(c, 68, 5, 2, '#ffffff'); rect(c, 66, 0, 5, 2, H.iron);     /* the porch lamp */
    rect(c, 0, 92, DOOR_W, 12, P.porchBoards);                                                  /* the porch */
    for (x = 0; x < DOOR_W; x += 11) rect(c, x, 92, 1, 12, P.nightDeep);
    rect(c, 0, 92, DOOR_W, 1, P.porchMid);
    rect(c, 6, 40, 1, 52, P.nightDeep); rect(c, 6, 40, 30, 1, P.nightDeep);                       /* the porch rail */
    for (x = 10; x < 36; x += 6) rect(c, x, 41, 1, 51, P.nightDeep);
  }

  /* THE DOOR SWINGING IN: the slab seen ever more edge-on about its hinge
     (the left of the reflection), six widths baked, darker as it turns
     out of the entry's light, with its bright edge leading */
  var DOOR_FR = [88, 76, 60, 44, 30, 20];
  function bakeDoorFrames() {
    var slab = makeCanvas(DOOR_W, GH);
    paintSlab(slab.ctx, 0);
    T.doorFr = [];
    for (var i = 0; i < DOOR_FR.length; i++) {
      var w = DOOR_FR[i], t = makeCanvas(w + 3, GH), c = t.ctx;
      c.drawImage(slab.canvas, 0, 0, DOOR_W, GH, 0, 0, w, GH);
      rect(c, 0, 0, w, GH, rgba(P.void, 0.08 * i));
      rect(c, w, 0, 3, GH, P.doorOakLit); rect(c, w + 2, 0, 1, GH, P.doorOakDark);    /* the door's edge */
      T.doorFr.push(t);
    }
  }

  /* WHOEVER IT IS: only ever a shape against the porch light, from the
     thigh up (the glass stops at 59 cm) - and seen from the side, facing
     the way the shoe will go, because a kick is a thing you read in
     profile: a body, and TWO LEGS that are posed each on its own. A leg
     stands, is drawn back, swings up and forward with the shoe still on
     its toe, and is left out there in its sock when the shoe has gone.
     The near leg kicks a single shoe and the first of a pair; the far
     leg, a shade darker, kicks the second - and by then the near foot is
     back on the floor (readDoor), so it is plainly the OTHER leg that
     swings: one person, two feet, one shoe off each.
     A leg's sheet has the hip at (HIP_X, HIP_Y); FOOT is where the foot is
     from the hip in each pose - standing (under the glass), back, swung. */
  var HIP_X = 100, HIP_Y = 72, BODY_HIP = 18;
  var FOOT = [[0, 44], [36, 26], [-60, 16]];
  var KICKER_X = 50;                                  /* the body's left edge from the doorway's: they stand at its far side, the leg has the room */
  var FAR_LEG = '#0b0c11';                            /* the far leg: a shade darker than the body, so two legs are two */
  function limb(c, x0, y0, x1, y1, r0, r1, col) {
    var n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    for (var i = 0; i <= n; i++) {
      var k = i / Math.max(1, n);
      disc(c, Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k), Math.round(r0 + (r1 - r0) * k), col);
    }
  }
  function bakeFigure() {
    var t = T.body = makeCanvas(36, GH), c = t.ctx, col = P.figure, f, n;
    oval(c, 18, 2, 7, 9, col);                                   /* the head, mostly above the glass */
    rect(c, 9, 3, 3, 3, col);                                    /* a nose, to the left: which way they face */
    rect(c, 15, 10, 7, 5, col);
    rect(c, 10, 15, 18, 6, col); rect(c, 12, 14, 14, 1, col);    /* the shoulder */
    rect(c, 9, 21, 20, 46, col);                                 /* the coat */
    rect(c, 10, 67, 18, 8, col);
    rect(c, 15, 22, 7, 38, '#262a36'); rect(c, 15, 58, 7, 5, '#3a3f4e');   /* the near arm, and its hand */
    /* the porch lamp catches the back of them */
    rect(c, 29, 22, 1, 42, P.figureRim); rect(c, 28, 16, 1, 5, P.figureRim);
    rect(c, 25, 0, 1, 7, P.figureRim);
    T.leg = [];
    for (n = 0; n < 2; n++) {
      var set = [], lc = n ? FAR_LEG : P.figure;
      for (f = 0; f < 3; f++) {
        var q = makeCanvas(150, GH), g = q.ctx, fx = HIP_X + FOOT[f][0], fy = HIP_Y + FOOT[f][1];
        if (f === 0) limb(g, HIP_X, HIP_Y, fx, fy, 6, 5, lc);
        else if (f === 1) {                                      /* drawn back: the knee down and behind, the heel up */
          limb(g, HIP_X, HIP_Y, HIP_X + 12, HIP_Y + 38, 6, 5, lc);
          limb(g, HIP_X + 12, HIP_Y + 38, fx, fy, 5, 4, lc);
        } else {                                                 /* swung: the thigh up, the shin thrown out straight */
          limb(g, HIP_X, HIP_Y, HIP_X - 30, HIP_Y + 8, 6, 5, lc);
          limb(g, HIP_X - 30, HIP_Y + 8, fx + 8, fy - 1, 5, 4, lc);
          /* the foot in its sock (the shoe is drawn over it while it is still on) */
          oval(g, fx + 1, fy - 1, 7, 4, P.sock); rect(g, fx - 6, fy - 4, 5, 3, P.sock);
          rect(g, fx + 6, fy - 5, 2, 9, P.sockStripe);
          
        }
        set.push(q);
      }
      T.leg.push(set);
    }
    /* and the doodad's own reflection: a darker shape of it, no more */
    var gh = T.ghost = makeCanvas(26, 24);
    oval(gh.ctx, 12, 12, 11, 10, rgba('#20262a', 0.42));
    oval(gh.ctx, 11, 11, 8, 7, rgba('#20262a', 0.25));
    rect(gh.ctx, 22, 10, 3, 3, rgba('#20262a', 0.42));
    rect(gh.ctx, 8, 0, 5, 3, rgba('#20262a', 0.42));
  }

  /* WHAT LIES ON THE GLASS ITSELF and so moves with it: the backs of the
     coats along the top, the ball's own reflection at the lower left
     (it stands a hand from the glass), two streaks of sheen */
  function bakeGlassOver() {
    var t = T.glassOver = makeCanvas(GW, GH), c = t.ctx, x, i;
    /* the same coats' dark backs (HallBath.coats.back), their hems a hand into the glass */
    var BACKS = [[1, 20, 15], [0, 64, 10], [1, 108, 16], [3, 152, 11], [2, 196, 13]];
    for (i = 0; i < BACKS.length; i++) {
      var bk = HallBath.coats.back(BACKS[i][0], 120, '#7c9391');
      c.drawImage(bk.canvas, BACKS[i][1] - 26, BACKS[i][2] - bk.h);
    }
    /* the ball again, dimmer, cut by the frame's bottom board */
    /* (the ball's reflection is its own small sheet, T.ballRef: the ball
       is on one bench in two, and so is its reflection) */
    T.ballRef = shrink(HallBath.ball('#7c9391', 0.55), 28, 30);      /* the room's ball, 60%, in the glass's own tone */
    /* sheen: the thing that says GLASS */
    c.fillStyle = rgba(P.sheen, 0.10);
    for (i = 0; i < GH; i++) { c.fillRect(70 + Math.round((GH - i) * 0.5), i, 16, 1); c.fillRect(96 + Math.round((GH - i) * 0.5), i, 5, 1); }
    c.fillStyle = rgba(P.sheen, 0.07);
    for (i = 0; i < GH; i++) c.fillRect(168 + Math.round((GH - i) * 0.5), i, 9, 1);
    /* the glass sits a finger behind its boards */
    rect(c, 0, 0, 2, GH, rgba(P.void, 0.34)); rect(c, 2, 0, 1, GH, rgba(P.void, 0.12));
    rect(c, 0, GH - 1, GW, 1, rgba(P.sheen, 0.45));
    rect(c, GW - 1, 0, 1, GH, rgba(P.sheen, 0.35));
  }

  /* ========================================================= THE WALL */

  /* the white panelling: a flat board with a recessed field */
  function panel(c, x, y, w, h) {
    rect(c, x, y, w, h, P.whiteShade);
    rect(c, x + 1, y + 1, w - 2, h - 2, P.white);
    rect(c, x + 1, y + 1, w - 2, 1, P.whiteLine); rect(c, x + 1, y + 1, 1, h - 2, P.whiteLine);
    rect(c, x + 2, y + h - 2, w - 3, 1, '#f8f6f0');
  }

  function basketball(c, cx, cy, r) {
    disc(c, cx, cy, r, P.ballDark);
    disc(c, cx - 1, cy - 1, r - 1, P.ball);
    disc(c, cx - Math.round(r * 0.3), cy - Math.round(r * 0.32), Math.round(r * 0.5), P.ballLit);
    /* the seams: the upright one, the level one, and the two that bow */
    var x, y, s;
    for (y = -r + 1; y < r; y++) {
      dot(c, cx + Math.round(Math.sin(y / r * 1.2) * r * 0.12), cy + y, P.ballSeam);
      s = Math.sqrt(Math.max(0, 1 - y * y / (r * r)));
      dot(c, cx - Math.round(r * 0.62 * s) , cy + y, P.ballSeam);
      dot(c, cx + Math.round(r * 0.62 * s), cy + y, P.ballSeam);
    }
    for (x = -r + 1; x < r; x++) dot(c, cx + x, cy + Math.round(Math.sin(x / r * 1.3) * r * 0.10), P.ballSeam);
    /* pebbled leather */
    for (var i = 0; i < r * 5; i++) {
      var a = hash(i * 29 + r) % 628 / 100, q = (hash(i * 53 + 7) % 100) / 100 * (r - 2);
      dot(c, cx + Math.round(Math.cos(a) * q), cy + Math.round(Math.sin(a) * q), i % 2 ? P.ballDark : P.ballLit);
    }
  }

  /* the tripod tote, standing: a black bag and a dark green tube strapped
     together with grey felt (Bench_5, Bench_11) */
  function paintTote(c, x, y, h, wBag, wTube) {
    var i;
    rect(c, x, y, wBag, h, P.tote);
    rect(c, x + 2, y, 2, h, P.toteLit); rect(c, x + 5, y, 1, h, P.toteLit);
    rect(c, x + wBag - 3, y, 3, h, P.toteDeep);
    for (i = 9; i < wBag - 4; i += 5) rect(c, x + i, y, 1, h, P.toteDeep);          /* the bag's ribbing */
    rect(c, x + wBag, y, wTube, h, P.tube);
    rect(c, x + wBag + 2, y, 2, h, P.tubeLit); rect(c, x + wBag + wTube - 3, y, 3, h, P.tubeDeep);
    rect(c, x + wBag, y, 1, h, P.toteDeep);
  }
  function feltStrap(c, x, y, w) {
    rect(c, x, y, w, 7, P.felt); rect(c, x, y, w, 1, P.feltLit); rect(c, x, y + 6, w, 1, P.feltDark);
    for (var i = 2; i < w; i += 3) dot(c, x + i, y + 2 + (i % 2), P.feltDark);
  }

  /* one black cowboy boot in profile, toe to the right, standing on row
     `yb`: the underslung stacked heel, the thin sole and the toe turned
     up, the vamp, the tall shaft dipping at its side seam where the pull
     tab is, and the rows of stitching up it */
  function bigBoot(c, x, yb, far) {
    var S = SHOES[12], up = far ? '#101012' : S.up, lit = far ? '#2a2a30' : '#3c3d45', xx, top;
    for (xx = 0; xx < 27; xx++) {                                   /* the shaft */
      top = yb - 79 + Math.round(5 * Math.sin(Math.PI * xx / 26));
      rect(c, x + xx, top, 1, yb - 26 - top, up);
    }
    rect(c, x + 11, yb - 81, 5, 9, S.in); rect(c, x + 12, yb - 79, 3, 5, up);              /* the pull tab */
    for (xx = 0; xx < 58; xx++) {                                   /* the foot, to its toe */
      top = xx < 24 ? yb - 28 : yb - 28 + Math.round(Math.pow((xx - 24) / 33, 0.8) * 19);
      var b = xx < 14 ? yb - 9 : (xx > 52 ? yb - 4 - (xx - 52 >> 1) : yb - 3);
      if (b > top) rect(c, x + xx, top, 1, b - top, up);
    }
    rect(c, x + 14, yb - 3, 40, 2, S.sole); rect(c, x + 52, yb - 5, 5, 2, S.sole); rect(c, x + 14, yb - 1, 38, 1, S.soleDk);
    for (xx = 0; xx < 9; xx++) rect(c, x + 1 + Math.round(xx * 0.3), yb - 9 + xx, 12 - Math.round(xx * 0.3), 1, xx % 3 === 2 ? S.soleDk : S.sole);
    /* light down the shaft's front, along the vamp */
    rect(c, x + 2, yb - 70, 1, 42, lit); rect(c, x + 24, yb - 72, 1, 40, far ? up : '#0e0e10');
    for (xx = 26; xx < 50; xx += 2) dot(c, x + xx, yb - 26 + Math.round(Math.pow((xx - 24) / 33, 0.8) * 19), lit);
    if (far) return;
    /* the stitching: four rows of it up the shaft, the side seam, the toe's bug */
    rect(c, x + 13, yb - 72, 1, 44, '#0e0e10');
    for (var k = 0; k < 4; k++) for (xx = 4; xx < 23; xx++) {
      var sy = yb - 64 + k * 9 + Math.round(Math.abs(xx - 13) * 0.7);
      if (xx !== 13) dot(c, x + xx, sy, '#4a4b54');
      if (k < 3 && xx > 7 && xx < 19 && xx !== 13) dot(c, x + xx, sy + 4 - Math.round(Math.abs(xx - 13) * 0.5), '#35363d');
    }
    for (xx = 30; xx < 44; xx++) dot(c, x + xx, yb - 12 - Math.round(Math.sin((xx - 30) / 14 * Math.PI) * 4), '#4a4b54');
    rect(c, x + 3, yb - 29, 20, 1, '#4a4b54');
  }

  function bakeWall() {
    var t = T.wall = makeCanvas(WL, FLOOR), c = t.ctx, i, x, y, r = mulberry32(5101);

    /* ---- the left end: white wall, the casing, the little rail */
    rect(c, 0, 0, BENCH_X0 + 54, FLOOR, P.white);
    rect(c, 0, 0, 12, FLOOR, P.whiteShade); rect(c, 3, 0, 1, FLOOR, P.whiteLine); rect(c, 8, 0, 1, FLOOR, P.white);
    rect(c, 12, 0, 1, FLOOR, P.whiteLine);
    rect(c, 13, 56, 111, 5, P.white); rect(c, 13, 61, 111, 1, P.whiteLine); rect(c, 13, 55, 111, 1, '#f8f6f0');
    rect(c, 13, 62, 111, 2, rgba(P.whiteDeep, 0.25));
    /* over the rail the room's own greige, smooth, as it is over the wainscot at the other end */
    rect(c, 13, 0, 111, 55, H.wall); rect(c, 13, 0, 111, 26, rgba(H.wallLit, 0.35));

    /* ---- the right end: greige over white wainscot, one field, the baseboard */
    rect(c, BENCH_X1, 0, WL - BENCH_X1, 58, H.wall);
    rect(c, BENCH_X1, 0, WL - BENCH_X1, 26, rgba(H.wallLit, 0.35));
    rect(c, BENCH_X1, 58, WL - BENCH_X1, FLOOR - 58, P.white);
    rect(c, BENCH_X1, 56, WL - BENCH_X1, 5, P.white); rect(c, BENCH_X1, 55, WL - BENCH_X1, 1, '#f8f6f0');
    rect(c, BENCH_X1, 61, WL - BENCH_X1, 1, P.whiteLine); rect(c, BENCH_X1, 62, WL - BENCH_X1, 2, rgba(P.whiteDeep, 0.25));
    panel(c, BENCH_X1 + 10, 76, 52, 136); panel(c, BENCH_X1 + 68, 76, 52, 136);
    /* (the far end of the rack once hung a coat's tail, a sleeve and the cap
       over this wall: three grey shapes in the band the columns' umbrellas
       hang in. The wall here is the wainscot's and nothing else.) */
    rect(c, BENCH_X1, 222, WL - BENCH_X1, 20, P.white); rect(c, BENCH_X1, 221, WL - BENCH_X1, 1, P.whiteLine);
    rect(c, BENCH_X1, 224, WL - BENCH_X1, 1, P.whiteShade);
    rect(c, 0, 222, 16, 20, P.white); rect(c, 0, 221, 16, 1, P.whiteLine);

    /* ---- the wall over the bench, either side of the mirror */
    rect(c, BENCH_X0, 64, 54, 82, P.white);

    /* ---- the mirror's boards: left, right, and the wide one along the bottom */
    rect(c, GX0 - 12, 0, 12, 146, P.white); rect(c, GX0 - 12, 0, 1, 146, P.whiteLine); rect(c, GX0 - 2, 0, 2, 128, P.whiteShade);
    rect(c, GX0 + GW, 0, 20, 146, P.white); rect(c, GX0 + GW, 0, 2, 128, P.whiteShade); rect(c, GX0 + GW + 19, 0, 1, 146, P.whiteLine);
    rect(c, GX0 - 12, 128, GW + 32, 18, P.white); rect(c, GX0, 128, GW, 1, '#f8f6f0'); rect(c, GX0 - 12, 129, GW + 32, 1, P.whiteShade);
    /* (the board had scuffs: at 1x they were speckle. The dice are still
       rolled, so the oak's streaks below fall where they always fell.) */
    for (i = 0; i < 14; i++) { r(); r(); r(); }
    /* the glass above the lane: nothing but the coats' backs up there */
    rect(c, GX0, 0, GW, CEIL, mix(P.puffer, P.glass, 0.25));
    /* ...and the glass itself is a hole in this tile: the reflection is laid behind it */
    c.clearRect(GX0, GY0, GW, GH);

    /* ---- under the bench: the wall's boards in its shadow, and the cleat */
    rect(c, BENCH_X0, 186, 300, 56, P.whiteShade);
    rect(c, BENCH_X0, 204, 300, 1, P.whiteLine); rect(c, BENCH_X0, 222, 300, 1, P.whiteLine);
    rect(c, BENCH_X0, 223, 300, 19, P.white);
    for (y = 186; y < 242; y++) rect(c, BENCH_X0, y, 300, 1, rgba('#3a3024', 0.50 - (y - 186) * 0.006));
    rect(c, BENCH_X0 + 6, 186, 288, 5, P.cleat); rect(c, BENCH_X0 + 6, 190, 288, 1, P.benchOakDark);
    rect(c, BENCH_X0 + 6, 186, 288, 5, rgba('#3a3024', 0.35));
    /* the rug, running under it */
    rect(c, BENCH_X0 - 6, 238, 312, 4, P.sisalDeep);

    /* ---- THE BACK ROW: seven pairs, toes to the wall, in the bench's shade */
    var row = makeCanvas(300, 30);
    for (i = 0; i < 7; i++) heelPair(row.ctx, 6 + i * 41, 29, SHOES[i]);
    tintAtop(row, '#6e6354', 0.62);
    c.drawImage(row.canvas, BENCH_X0, 212);

    /* ---- the bench: the oak top (a sliver of its face, then the bullnose), the white apron */
    rect(c, BENCH_X0 - 2, 146, 304, 6, P.benchOakLit);
    for (i = 0; i < 40; i++) rect(c, BENCH_X0 + Math.floor(r() * 290), 147 + Math.floor(r() * 4), 4 + Math.floor(r() * 14), 1, r() < 0.5 ? P.benchOak : '#f6e2b8');
    rect(c, BENCH_X0 + 280, 146, 1, 6, P.benchOakEdge);                                      /* the mitred border */
    rect(c, BENCH_X0 - 3, 152, 306, 6, P.benchOak); rect(c, BENCH_X0 - 3, 152, 306, 1, P.benchOakLit);
    rect(c, BENCH_X0 - 3, 156, 306, 2, P.benchOakEdge); rect(c, BENCH_X0 - 2, 158, 304, 1, P.benchOakDark);
    rect(c, BENCH_X0, 159, 300, 27, P.white); rect(c, BENCH_X0, 159, 300, 2, P.whiteShade);
    rect(c, BENCH_X0, 185, 300, 1, P.whiteDeep); rect(c, BENCH_X0, 159, 1, 27, P.whiteLine); rect(c, BENCH_X0 + 299, 159, 1, 27, P.whiteLine);

    /* ---- THE TOTE IS NOT ON THIS WALL. It stood here, washed pale, with its
       box, the goggles and the crook umbrella - a twin of the very columns
       the lane is made of, 34 px wide like them, and the first thing that
       made the wall hard to tell from the lane. Every one of those things is
       still in the bay, where it can be flown into: the tote is the columns,
       its box their cap, the goggles the spare life. */

    /* ---- the basketball on its white ring, in front of the mirror's corner */
    /* THERE IS ONE BALL IN THE HOUSE: it is its own sheet (T.wallBall) and
       stands on every other bench that goes by, never on a column - and
       it is on the wall's plane, so it is cooled and paled like the wall */
    var sb = HallBath.ball(H.wall, 0.45), wb = T.wallBall = makeCanvas(51, 54);   /* the room's sprite is 1.8 px/cm: a size up for 2 */
    wb.ctx.drawImage(sb.canvas, 0, 0, sb.w, sb.h, 0, 0, 51, 54);

    /* ---- the cowboy boots, standing past the bench's end: 38 cm of shaft */
    var boots = makeCanvas(84, 86);
    bigBoot(boots.ctx, 20, 85, true); bigBoot(boots.ctx, 2, 85, false);
    tintAtop(boots, '#d9d2c2', 0.70);                 /* no outline, the wall's own value: they are not in the lane */
    c.drawImage(boots.canvas, BENCH_X1 + 4, 157);

    /* ---- IT IS THE WALL, NOT THE LANE: a breath of the room's air over
       all of it, so the tote and the boots standing back here are dark
       greys and only a column in the lane is ever truly black */
    c.globalCompositeOperation = 'source-atop';
    rect(c, 0, 0, WL, FLOOR, rgba('#d9d2c2', 0.34));
    /* ---- and the lamp over the entry: a little warmth high on everything */
    for (y = 0; y < 90; y++) rect(c, 0, y, WL, 1, rgba('#ffe9c0', 0.10 * (1 - y / 90)));
    c.globalCompositeOperation = 'source-over';
  }

  /* THE FRONT ROW, on the rug at the lane's own pace but behind it and
     darker: his five front pairs a bay apart, and in each open bay a kick
     will sooner or later land */
  var FRONT_KINDS = [7, 8, 9, 10, 11];
  var ROW_DIM = 0.30, ROW_HAZE = '#857a69';       /* the rows are behind the lane: mid-tones, no blacks */
  var ROW_RING = '#7a6e5e';                       /* ...and a soft edge: only what can hit him is edged dark */
  function bakeFront() {
    var t = T.front = makeCanvas(FRONT_LAP, FRONT_H), c = t.ctx;
    for (var i = 0; i < 5; i++) heelPair(c, i * BAY_PITCH + 5, FRONT_H, SHOES[FRONT_KINDS[i]]);
    ringUnder(t, ROW_RING);
    tintAtop(t, ROW_HAZE, ROW_DIM);
  }

  /* THE LID: the hems of the coats on the rack above (5-2's rack), and
     they are COATS: down baffles that end in a soft uneven roll with a
     drawcord and its toggle, the olive vest open on its paler lining and
     its zip, the grey hoodie's ribbed band, its pocket and its two
     drawstrings, a fleece with its zip pull, and sleeves hanging a little
     lower than the bodies they belong to. Soft: it stops him - and the
     stop line is honest, nothing of it is below row 24. Between two
     coats the wall shows through. */
  /* (the lid is now the room's shared coats: HallBath.coats.hem(k, 24),
     the bottom 24 rows of the very garments 5-2 hangs whole, mixed as
     they hang on his hooks - 0 olive vest, 1 long black puffer, 2 black
     fleece, 3 grey hoodie - a coat every 48 px, some an inch or two
     shorter than their neighbours. The sheet is 24 rows: nothing of it
     can be below the stop line.) */
  /* AND THE LID KILLS (2026-11-21: every ceiling in the house does now).
     What is at this height on his wall is the bottom of the whole rack,
     and in the photographs (Bench_6, Bench_7) that is not five coats but
     ONE PACKED MASS: coat over coat, no wall between, dark and heavy. So
     that is what is drawn, in the room's own hard grammar - the Coat
     Rack's lone coats are loose, rounded and fuzzy-rimmed, and soft; this
     is two rows deep, its fuzz taken off, darker than any of them, and it
     ends in one straight black edge. Nothing is invented: they are the
     same ten hems. */
  var LID_KINDS = [1, 0, 1, 3, 2, 1, 0, 3, 1, 2], LID_UP = [0, 3, 0, 2, 4, 1, 3, 0, 2, 4];
  function hardHem(k) {
    /* a hem with its soft dotted rim taken off: the rim is the only part of
       a coat's sprite that is not fully opaque */
    var h = copyOf(HallBath.coats.hem(k, 24)), img = h.ctx.getImageData(0, 0, h.w, h.h), d = img.data;
    for (var i = 3; i < d.length; i += 4) if (d[i] < 250) d[i] = 0;
    h.ctx.putImageData(img, 0, 0);
    return h;
  }
  function bakeLid() {
    var t = T.lid = makeCanvas(480, CEIL), c = t.ctx, i, h;
    var back = makeCanvas(480, CEIL);
    for (i = -1; i < 10; i++) {                        /* the coats behind, in the gaps between the front ones */
      h = hardHem(LID_KINDS[(i + 4) % 10]);
      back.ctx.drawImage(h.canvas, 48 + i * 48 - 26, -7 - LID_UP[(i + 7) % 10]);
    }
    tintAtop(back, P.void, 0.55);
    c.drawImage(back.canvas, 0, 0);
    for (i = 0; i < 10; i++) {
      h = hardHem(LID_KINDS[i]);
      c.drawImage(h.canvas, 24 + i * 48 - 26, -LID_UP[i]);
    }
    tintAtop(t, P.void, 0.30);                         /* darker and denser than any coat hanging alone in 5-2 */
    /* no wall shows anywhere in it, and it ends on a straight black edge */
    c.globalCompositeOperation = 'destination-over';
    rect(c, 0, 0, 480, CEIL, '#121215');
    c.globalCompositeOperation = 'source-over';
    rect(c, 0, CEIL - 3, 480, 1, rgba(P.void, 0.55));
    rect(c, 0, CEIL - 2, 480, 2, P.void);
  }

  /* THE RUG: sisal in a 2 px herringbone, its bound edge, and the oak
     boards past it. Legible weave beats a true one (the Island's rule). */
  function bakeRug() {
    var W = 240, t = T.rug = makeCanvas(W, VH - FLOOR), c = t.ctx, x, y, r = mulberry32(977);
    for (y = 0; y < 20; y++) {
      for (x = 0; x < W; x++) {
        var col8 = Math.floor(x / 8) % 2, d = col8 ? (x + y) : (x - y + 64);
        var on = (d >> 1) & 1;
        dot(c, x, y, on ? P.sisal : mix(P.sisal, P.sisalDark, 0.55));
      }
    }
    for (x = 0; x < 150; x++) dot(c, Math.floor(r() * W), Math.floor(r() * 20), r() < 0.5 ? P.sisalLit : P.sisalDeep);
    rect(c, 0, 0, W, 1, P.sisalLit); rect(c, 0, 1, W, 1, mix(P.sisalLit, P.sisal, 0.5));
    rect(c, 0, 20, W, 2, P.binding); rect(c, 0, 20, W, 1, mix(P.binding, P.sisalLit, 0.3));
    for (x = 0; x < W; x += 3) dot(c, x, 21, P.sisalDeep);
    rect(c, 0, 22, W, 6, P.oak); rect(c, 0, 22, W, 1, P.oakDark);
    for (x = 0; x < 30; x++) rect(c, Math.floor(r() * W), 23 + Math.floor(r() * 5), 5 + Math.floor(r() * 16), 1, P.oakGrain);
    rect(c, 70, 23, 1, 5, P.oakDark); rect(c, 190, 23, 1, 5, P.oakDark);
  }

  /* ======================================================= THE COLUMNS

     BELOW: the tripod tote stood on end with something on it - the
     cardboard box, a folded hoodie, THE BALL on its ring - or sneakers
     stacked sole to sole. ABOVE: umbrellas, hung tip down from the rack:
     two long furled ones (cut by the hems, tips staggered), or - where
     there is no room - two compact ones in their sleeves. Every box is
     cut to the picture (rectsFor), so a tip is as thin as it looks. */
  var UMB_H = 232, UMB_S = 66;
  function longUmbrella(c, x, tipY, body, lit, fold) {
    /* 16 wide; the last 26 rows: the canopy's end tapers 14 rows, then the ferrule 12 */
    var y, top = tipY - 26, i;
    rect(c, x, 0, 16, top, body);
    rect(c, x + 2, 0, 2, top, lit); rect(c, x + 12, 0, 3, top, fold);
    for (y = 6; y < top; y += 13) for (i = 0; i < 16; i++) dot(c, x + i, y + Math.round(i * 0.4), fold);    /* the furl */
    for (y = 8; y < top; y += 13) dot(c, x + 3, y, lit);
    /* the strap and its snap, a third of the way up */
    if (top > 80) { rect(c, x, top - 62, 16, 4, fold); rect(c, x, top - 62, 16, 1, lit); dot(c, x + 8, top - 60, P.ferrule); }
    for (i = 0; i < 14; i++) {
      var hw = Math.round(8 - i * 0.4);
      rect(c, x + 8 - hw, top + i, hw * 2, 1, body); dot(c, x + 8 - hw + 1, top + i, lit);
    }
    rect(c, x + 6, top + 12, 4, 2, fold);
    rect(c, x + 7, top + 14, 3, 12, P.ferrule); rect(c, x + 7, top + 14, 1, 12, '#e6eaec'); rect(c, x + 7, top + 25, 3, 1, P.kSteelDark);
  }
  function bakeColumns() {
    var v, t, c, i;
    /* the long umbrellas: the left one 12 px longer than the right */
    T.umb = [];
    for (v = 0; v < 2; v++) {
      t = makeCanvas(34, UMB_H); c = t.ctx;
      longUmbrella(c, 0, UMB_H, P.umb, P.umbLit, P.umbFold);
      if (v === 0) longUmbrella(c, 18, UMB_H - 12, P.umb, P.umbLit, P.umbFold);
      else longUmbrella(c, 18, UMB_H - 12, P.umbOlive, P.umbOliveLit, P.oliveDark);
      T.umb.push(ringUnder(t, P.void));
    }
    /* two compact umbrellas in their sleeves, handles up into the coats */
    t = T.umbS = makeCanvas(34, UMB_S); c = t.ctx;
    for (i = 0; i < 2; i++) {
      var ux = 1 + i * 17, body = i ? P.umbOlive : P.umb, lit = i ? P.umbOliveLit : P.umbLit;
      rect(c, ux, 0, 15, UMB_S - 3, body); rect(c, ux + 1, UMB_S - 3, 13, 2, body); rect(c, ux + 3, UMB_S - 1, 9, 1, body);
      rect(c, ux + 2, 0, 2, UMB_S - 4, lit); rect(c, ux + 11, 0, 3, UMB_S - 3, i ? P.oliveDark : P.umbFold);
      rect(c, ux, UMB_S - 22, 15, 3, i ? P.oliveDark : P.umbFold); dot(c, ux + 7, UMB_S - 21, P.ferrule);
      rect(c, ux, UMB_S - 44, 15, 1, i ? P.oliveDark : P.umbFold);
    }
    ringUnder(t, P.void);

    /* the tote as a column: 22 of bag, 12 of tube, a strap every 64 rows */
    t = T.tote = makeCanvas(34, 224); c = t.ctx;
    var lap = HallBath.tote.body();
    for (i = 0; i < 224; i += lap.h) c.drawImage(lap.canvas, 0, i);
    rect(c, 0, 0, 1, 224, P.void); rect(c, 33, 0, 1, 224, P.void);       /* in the lane it is outlined */
    /* its three caps */
    t = T.capBox = makeCanvas(42, 9); c = t.ctx;
    rect(c, 0, 0, 42, 9, P.card); rect(c, 0, 0, 42, 2, P.cardLit); rect(c, 0, 8, 42, 1, P.cardDark);
    rect(c, 19, 0, 4, 9, P.tape); rect(c, 0, 0, 1, 9, P.cardDark); rect(c, 41, 0, 1, 9, P.cardDark);
    rect(c, 5, 4, 8, 1, P.cardDark); rect(c, 28, 5, 9, 1, P.cardDark);
    ringUnder(t, P.void);
    t = T.capHood = makeCanvas(42, 9); c = t.ctx;
    rect(c, 1, 0, 40, 9, P.hood); rect(c, 0, 1, 42, 7, P.hood); rect(c, 1, 0, 40, 1, P.hoodLit);
    rect(c, 0, 4, 42, 1, P.hoodDark); rect(c, 2, 8, 38, 1, P.hoodDark); rect(c, 30, 1, 1, 3, P.hoodDark);
    rect(c, 6, 5, 9, 2, P.hoodLit); for (i = 33; i < 41; i += 2) rect(c, i, 5, 1, 3, P.hoodDark);
    t = T.capBall = makeCanvas(42, 46); c = t.ctx;
    oval(c, 21, 42, 19, 3, P.ringDark); oval(c, 21, 41, 19, 3, P.ring); oval(c, 21, 41, 15, 2, P.ringDark);
    basketball(c, 21, 21, 21);
    ringUnder(t, P.outline);

    /* the sneaker towers: three colourways, shoes stacked sole to sole */
    T.tower = []; T.towerCap = [];
    var WAYS = [[0, 8, 10], [11, 1, 6], [10, 0, 11]];
    for (v = 0; v < 3; v++) {
      t = makeCanvas(34, 90); c = t.ctx;
      for (i = 0; i < 6; i++) {
        var sh = sideShoe(SHOES[WAYS[v][i % 3]]);
        c.save();
        /* every other shoe is upside down, sole to sole with the one under it, and faces the other way */
        if (i % 2 === 0) { c.translate(0, i * 15 + 15); c.scale(1, -1); c.drawImage(sh.canvas, 0, 0, 32, 15, 1, 0, 32, 15); }
        else { c.translate(34, i * 15); c.scale(-1, 1); c.drawImage(sh.canvas, 0, 0, 32, 15, 1, 0, 32, 15); }
        c.restore();
      }
      rect(c, 0, 0, 1, 90, P.void); rect(c, 33, 0, 1, 90, P.void);
      T.tower.push(t);
      t = makeCanvas(42, 16); c = t.ctx;
      var top = sideShoe(SHOES[WAYS[v][2]]);
      c.drawImage(top.canvas, 0, 0, 32, 15, 0, 0, 42, 16);            /* the top shoe, a size up, at bake time */
      T.towerCap.push(ringUnder(t, P.outline));
    }
  }

  /* ============================================== THINGS THAT FLY AND LIE */
  var TURNS = 16;
  function bakeLoose() {
    var i, t, c;
    /* a kicked shoe: sixteen turns of it from the side; and from behind,
       alone, as it sits once it has landed (and as its mate waits) */
    T.fly = []; T.heel = [];
    for (i = 0; i < KICK_SHOE.length; i++) {
      var S = SHOES[KICK_SHOE[i]], side = sideShoe(S);
      T.fly.push(bakeTurns(side, i === K_BOOT ? 48 : 36, TURNS));
      t = makeCanvas(22, i === K_BOOT ? 40 : 26); c = t.ctx;
      heelShoe(c, 1, t.h - 1, S, 34);
      ringUnder(t, ROW_RING);
      T.heel.push(tintAtop(t, ROW_HAZE, ROW_DIM));
    }
    /* THE SAME SHOES AS THE MIRROR SEES THEM, across the entry and so smaller
       (six tenths: a little over the glass's true half, so a shoe is still a shoe at 1x): eight turns of
       each for its flight out of the glass, and one, toe to the left, for
       while it is still on the foot. Its own colours, a breath of the
       glass over them: the maroon shoe in the mirror is the maroon shoe
       that comes in over his shoulder. */
    T.mini = []; T.miniFoot = [];
    for (i = 0; i < KICK_SHOE.length; i++) {
      var cell = i === K_BOOT ? 30 : 22, turns = [];
      for (var m = 0; m < 8; m++) turns.push(tintAtop(ringUnder(shrink(T.fly[i][m * 2], cell, cell), P.void), '#7c9391', 0.22));
      T.mini.push(turns);
      var sd = sideShoe(SHOES[KICK_SHOE[i]]), fl = makeCanvas(sd.w, sd.h);
      fl.ctx.translate(sd.w, 0); fl.ctx.scale(-1, 1); fl.ctx.drawImage(sd.canvas, 0, 0);
      T.miniFoot.push(tintAtop(ringUnder(shrink(fl, Math.round(sd.w * 0.62), Math.round(sd.h * 0.62)), P.void), '#7c9391', 0.22));
    }
    /* the heat: a small basketball, on fire (three licks of flame) */
    T.fire = [];
    for (i = 0; i < 3; i++) {
      t = makeCanvas(17, 24); c = t.ctx;
      var F = [[8, 2, 7], [5, 4, 9], [11, 5, 8]];
      for (var f = 0; f < 3; f++) {
        var fx = F[(f + i) % 3][0], fy = F[(f + i) % 3][1], fh = F[(f + i) % 3][2];
        rect(c, fx - 1, fy + 2, 3, fh, P.flameDeep); rect(c, fx, fy, 1, fh, P.flame); dot(c, fx, fy + 3, P.flameHi);
      }
      rect(c, 3, 9, 11, 4, P.flame); rect(c, 5, 10, 7, 3, P.flameHi);
      basketball(c, 8, 16, 6);
      T.fire.push(ringUnder(t, P.flameDeep));
    }
    /* the +5: the brass house key, eight turns */
    t = makeCanvas(7, 15); c = t.ctx;
    disc(c, 3, 3, 3, P.key); disc(c, 3, 3, 1, P.keyDark); dot(c, 2, 1, P.keyLit);
    rect(c, 3, 6, 2, 9, P.key); rect(c, 3, 6, 1, 9, P.keyLit);
    rect(c, 5, 10, 2, 1, P.key); rect(c, 5, 12, 2, 2, P.key); dot(c, 4, 14, P.keyDark);
    T.key = bakeTurns(t, 18, 8);
    /* the spare life: the teal swim goggles */
    t = T.goggles = makeCanvas(22, 11); c = t.ctx;
    rect(c, 0, 4, 22, 2, P.void); rect(c, 0, 4, 1, 5, P.void); rect(c, 21, 4, 1, 5, P.void); rect(c, 1, 9, 3, 1, P.void); rect(c, 18, 9, 3, 1, P.void);
    oval(c, 6, 5, 5, 4, P.teal); oval(c, 15, 5, 5, 4, P.teal);
    oval(c, 6, 5, 3, 2, P.lens); oval(c, 15, 5, 3, 2, P.lens);
    rect(c, 4, 3, 3, 1, P.tealLit); rect(c, 13, 3, 3, 1, P.tealLit); rect(c, 10, 5, 2, 2, P.tealDark);
    ringUnder(t, P.tealDark);
    /* litter: sisal fibres, a lace, grit, one odd sock */
    T.litter = [];
    t = makeCanvas(18, 5); c = t.ctx;
    rect(c, 1, 3, 6, 1, P.sisalLit); rect(c, 6, 2, 5, 1, P.sisalLit); rect(c, 12, 4, 5, 1, P.sisalDark); dot(c, 3, 1, P.sisalLit); dot(c, 15, 2, P.sisalLit);
    T.litter.push(t);
    t = makeCanvas(22, 6); c = t.ctx;
    for (i = 0; i < 20; i++) dot(c, 1 + i, 3 + Math.round(Math.sin(i * 0.8) * 1.6), '#f1eee6');
    rect(c, 0, 3, 2, 1, '#8a8578'); rect(c, 20, 2, 2, 1, '#8a8578');
    T.litter.push(ringUnder(t, '#5a4a34'));
    t = makeCanvas(14, 3); c = t.ctx;
    for (i = 0; i < 7; i++) dot(c, hash(i * 9 + 1) % 14, hash(i * 5 + 2) % 3, i % 2 ? P.sisalDeep : '#8a8578');
    T.litter.push(t);
    t = makeCanvas(20, 8); c = t.ctx;
    rect(c, 0, 2, 14, 5, P.sock); rect(c, 12, 1, 7, 6, P.sock); rect(c, 14, 0, 5, 2, P.sock);
    rect(c, 0, 2, 2, 5, P.sockStripe); rect(c, 3, 2, 1, 5, P.sockStripe); rect(c, 13, 5, 6, 2, '#b9b4a8');
    T.litter.push(ringUnder(t, '#5a4a34'));
    /* a heart for a pair made whole, and the edge chevron */
    t = T.heart = makeCanvas(7, 6); c = t.ctx;
    rect(c, 1, 0, 2, 1, P.heart); rect(c, 4, 0, 2, 1, P.heart); rect(c, 0, 1, 7, 2, P.heart);
    rect(c, 1, 3, 5, 1, P.heart); rect(c, 2, 4, 3, 1, P.heart); dot(c, 3, 5, P.heart); dot(c, 1, 1, P.heartLit);
    ringUnder(t, '#7a2030');
    t = T.chev = makeCanvas(10, 15); c = t.ctx;
    for (i = 0; i < 7; i++) { rect(c, 1 + i, 1 + i, 3, 1, P.chev); rect(c, 1 + i, 13 - i, 3, 1, P.chev); dot(c, 1 + i, 1 + i, P.chevLit); }
    ringUnder(t, P.void);
    var big = makeCanvas(20, 30);
    big.ctx.drawImage(t.canvas, 0, 0, 10, 15, 0, 0, 20, 30);
    T.chev = big;
  }

  function build() {
    if (T.wall) return;
    bakeScene(); bakeDoorway(); bakeDoorFrames(); bakeFigure(); bakeGlassOver();
    bakeWall(); bakeFront(); bakeLid(); bakeRug(); bakeColumns(); bakeLoose();
    T.glass = makeCanvas(GW, GH);                 /* the one scratch sheet each mirror is composed on */
    bakeCover();
  }

  /* ======================================================= DRAWING */

  /* what the last backdrop was handed, for the draws that follow it in
     the same frame (the chevron on the HUD layer): drawing only, never
     timing */
  var seen = { list: null, run: null, scroll: 0 };

  /* HOW OPEN THE DOOR IS, and who is in it, read off every kick in the
     room: the tell swings it open in 0.35 s, the shoe's first half second
     in the air swings it shut again. */
  var TELL = 1.4;
  /* the beats of one kick, in seconds into its tell: they step in, the leg
     is drawn back, it swings (the shoe still on it), THE SHOE LEAVES */
  var T_IN = 0.22, T_BACK = 0.55, T_SWING = 0.76, T_OFF = 0.88;
  var door = { open: 0, fig: -1, n: 0, shoes: [], leg: [0, 0], shod: [-1, -1] };
  function readDoor(obstacles) {
    door.open = 0; door.fig = -1; door.n = 0;
    door.leg[0] = door.leg[1] = 0; door.shod[0] = door.shod[1] = -1;
    if (!obstacles) return;
    /* is a second shoe on its way (waiting its 0.45 s, or in its tell)? Then
       the first foot does not hang in the air for it: it comes down 0.15 s
       after its shoe has gone, and stands, while the other leg kicks */
    var pair = false, i;
    for (i = 0; i < obstacles.length; i++) {
      var o2 = obstacles[i];
      if (o2.kick && o2.second && !o2.gone && !(o2.broken > 0) && o2.st < 2) { pair = true; break; }
    }
    for (i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (!ob.kick || ob.gone || ob.broken > 0 || ob.st === 0) continue;
      /* EACH KICK MOVES ONE LEG: a pair's second shoe comes off the other foot */
      var op, fig = -1, pose = 0, shod = -1, n = ob.second ? 1 : 0;
      if (ob.st === 1) {
        var k = TELL - ob.tl;
        op = clamp(k / 0.35, 0, 1);
        if (k > T_IN) fig = 0;
        pose = k < T_BACK ? 0 : (k < T_SWING ? 1 : (k < T_OFF ? 2 : 3));
        if (pair && !ob.second && k > T_OFF + 0.15) pose = 0;
        if (k < T_OFF) shod = ob.kind;
        else if (door.n < 4) door.shoes[door.n++] = ob;
      } else {
        op = 1 - clamp((ob.ft - 0.35) / 0.45, 0, 1);
        if (ob.ft < 0.5) fig = 0;
        if (ob.ft < 0.2 && !(pair && !ob.second)) pose = 3;   /* the sock, a moment longer, then the foot comes down */
      }
      if (op > door.open) door.open = op;
      if (fig > door.fig) door.fig = fig;
      if (pose > door.leg[n]) { door.leg[n] = pose; door.shod[n] = shod; }
    }
  }
  /* one leg of whoever is in the doorway, the body's left edge at `bx` */
  function drawLeg(g, n, bx) {
    var pose = door.leg[n], f = pose === 3 ? 2 : pose;
    g.drawImage(T.leg[n][f].canvas, bx + BODY_HIP - HIP_X, 0);
    if (door.shod[n] >= 0 && f > 0) {
      var m = T.miniFoot[door.shod[n]];
      g.drawImage(m.canvas, bx + BODY_HIP + FOOT[f][0] - (m.w >> 1), HIP_Y + FOOT[f][1] - (m.h >> 1) - 1);
    }
  }
  function drawKicker(g, bx) {
    drawLeg(g, 1, bx);
    g.drawImage(T.body.canvas, bx, 0);
    drawLeg(g, 0, bx);
  }

  /* one mirror, composed on the scratch sheet and laid behind the wall's
     hole: the room across the entry sliding a little as the glass goes by,
     the door and whoever is in it, the shoe coming, his own reflection,
     and what lies on the glass */
  function drawGlass(ctx, gx, run, live, ball) {
    var g = T.glass.ctx, cx = gx + GW / 2;
    var o = Math.round(clamp(89 + (cx - 240) * SLIDE, 0, SCENE_W - GW));
    g.drawImage(T.scene.canvas, o, 0, GW, GH, 0, 0, GW, GH);
    var dx = DOOR_X - o;
    if (live && door.open > 0) {
      var fr = Math.min(DOOR_FR.length - 1, Math.round(door.open * (DOOR_FR.length - 1)));
      if (fr > 0) {
        g.drawImage(T.doorway.canvas, dx, 0);
        g.drawImage(T.doorFr[fr].canvas, dx, 0);
        /* the porch light, fallen in across the entry floor and up the glass */
        g.fillStyle = rgba(P.porch, 0.16 * door.open);
        g.fillRect(0, 0, GW, GH);
        g.fillStyle = rgba(P.porch, 0.20 * door.open);
        for (var y = 0; y < GH; y += 2) {
          var half = 8 + (GH - y) * 0.55;
          g.fillRect(Math.round(dx + 60 - half - (GH - y) * 0.5), y, Math.round(half * 2), 2);
        }
        /* whoever it is stands IN that light with their back to it: a dark
           shape, drawn over the light and never washed by it */
        if (door.fig >= 0 && fr >= 3) drawKicker(g, dx + KICKER_X);
      }
      /* THE SHOE, OFF THE FOOT: the shoe itself, at the one size a shoe
         across the entry is, turning, on a straight line from the toe out
         past the glass's LEFT edge - the edge of the room it is about to
         come in over - climbing if it will come in HIGH, level if LOW */
      for (var i = 0; i < door.n; i++) {
        var ob = door.shoes[i], u = clamp((TELL - ob.tl - T_OFF) / (TELL - T_OFF), 0, 1);
        var x0 = dx + KICKER_X + BODY_HIP + FOOT[2][0] - 6, y0 = HIP_Y + FOOT[2][1] - 1;
        var sx = x0 - 96 * u, sy = lerp(y0, ob.band ? 90 : 14, ease(Math.min(1, u * 1.25)));
        var s = T.mini[ob.kind][Math.floor(u * 9 + ob.kid) % 8];
        g.drawImage(s.canvas, Math.round(sx - s.w / 2), Math.round(sy - s.h / 2));
      }
    }
    if (live && run && run.py !== undefined && !run.under) {
      g.drawImage(T.ghost.canvas, Math.round(run.px - gx - 21), Math.round(run.py - GY0 - 19));
    }
    if (ball) g.drawImage(T.ballRef.canvas, 2, GH - 24);
    g.drawImage(T.glassOver.canvas, 0, 0);
    ctx.drawImage(T.glass.canvas, gx, GY0);
  }

  function drawRoom(ctx, scroll, run, live) {
    var start = -wrap(scroll * PAR, WL), x;
    var lap0 = Math.floor(scroll * PAR / WL), n;
    for (x = start, n = lap0; x < VW; x += WL, n++) {
      var gx = Math.round(x) + GX0;
      if (gx < VW && gx + GW > 0) drawGlass(ctx, gx, run, live, (n & 1) === 0);
    }
    tileX(ctx, T.wall.canvas, scroll * PAR, 0);
    for (x = start, n = lap0; x < VW; x += WL, n++) {
      var wx = Math.round(x);
      if ((n & 1) === 0) ctx.drawImage(T.wallBall.canvas, wx + 86, 98);
      /* THE PORCH LIGHT IS LIGHT: it spills out of the glass onto the white
         boards round it, so the tell shows even with a column across the mirror */
      if (live && door.open > 0) {
        /* (on the boards, not on the glass again: the glass has its own
           light, and whoever stands in it must stay a dark shape) */
        var pk = 3.2 * door.open, gl = wx + GX0;
        Tint.rect(ctx, gl - 40, CEIL, 40, 126, P.porch, pk);
        Tint.rect(ctx, gl + GW, CEIL, 50, 126, P.porch, pk);
        Tint.rect(ctx, gl, GY0 + GH, GW, 126 - GH, P.porch, pk);
      }
    }
    tileX(ctx, T.front.canvas, scroll, FLOOR - FRONT_H);
    /* A SHOE ON THE RUG IS BEHIND THE LANE: the mates and the landed kicks
       are drawn here, with the row, so a column's foot is in front of them */
    if (live && seen.list) {
      for (var q = 0; q < seen.list.length; q++) {
        var ob = seen.list[q];
        if (ob.gone) continue;
        if (ob.mate) drawMate(ctx, ob);
        else if (ob.kick && ob.broken > 0) drawLanded(ctx, ob);
      }
    }
    HallBath.warmLight(ctx, 1);
  }

  function drawBackdrop(ctx, scroll, obstacles, run) {
    seen.list = obstacles || null; seen.run = run || null; seen.scroll = scroll;
    readDoor(obstacles);
    drawRoom(ctx, scroll, run, !!obstacles);
  }
  function drawCeiling(ctx, scroll) {
    tileX(ctx, T.lid.canvas, scroll, 0);
    Tint.rect(ctx, 0, CEIL, VW, 2, P.void, 3);         /* the weight of it: a line of shade on whatever is just under */
  }
  function drawFloor(ctx, scroll) { tileX(ctx, T.rug.canvas, scroll, FLOOR); }

  /* THE CALM ENTRY, for any menu pointed at it: the wall, the mirror with
     its door shut, the rows, the hems, the rug - and two columns standing
     in it, still. A pure function of scroll. */
  var MENU_COLS = [[176, 96, 0, 0], [420, 122, 1, 2]];
  function drawMenuBackdrop(ctx, scroll) {
    door.open = 0; door.n = 0; door.fig = -1;
    drawRoom(ctx, scroll, null, false);
    drawCeiling(ctx, scroll);
    for (var i = 0; i < MENU_COLS.length; i++) {
      var m = MENU_COLS[i], sx = Math.round(wrap(m[0] - scroll, 560) - 60);
      if (sx < -50 || sx > VW + 10) continue;
      drawPillar(ctx, { x: sx, gapY: m[1], gapH: 92, vt: m[2], vb: m[3] });
    }
    drawFloor(ctx, scroll);
  }

  /* ------------------------------------------------------ the columns */
  function isShort(ob) { return ob.vt === 2 && ob.gapY - CEIL <= 62; }

  function drawPillar(ctx, ob) {
    var x = Math.round(ob.x), top = ob.gapY, bot = ob.gapY + ob.gapH, h;
    if (x > VW + 8 || x + 42 < 0) return;
    /* above: umbrellas, drawn up from their tips and cut at the hems */
    h = top - CEIL;
    /* the shade a column in the lane throws on the wall a pace behind it */
    if (h > 30) Tint.rect(ctx, x + 34, CEIL, 4, h - 30, P.void, 4);
    if (h > 0) {
      if (isShort(ob)) ctx.drawImage(T.umbS.canvas, 0, UMB_S - h, 34, h, x, CEIL, 34, h);
      else {
        var u = T.umb[ob.vt === 1 ? 1 : 0].canvas;
        ctx.drawImage(u, 0, UMB_H - h, 34, h, x, CEIL, 34, h);
      }
    }
    /* below: the cap at the gap's mouth, the column under it to the rug */
    var vb = ob.vb || 0, colY;
    Tint.rect(ctx, x + 34, bot + 9, 4, FLOOR - bot - 9, P.void, 4);
    if (vb >= 3) {
      colY = bot + 16;
      tileDown(ctx, T.tower[vb - 3].canvas, x, colY, FLOOR - colY);
      ctx.drawImage(T.towerCap[vb - 3].canvas, x - 4, bot);
    } else {
      colY = bot + (vb === 2 ? 46 : 9);
      if (FLOOR - colY > 0) ctx.drawImage(T.tote.canvas, 0, 0, 34, FLOOR - colY, x, colY, 34, FLOOR - colY);
      if (vb === 2) ctx.drawImage(T.capBall.canvas, x - 4, bot);
      else ctx.drawImage((vb === 1 ? T.capHood : T.capBox).canvas, x - 4, bot);
    }
  }
  function tileDown(ctx, tile, x, y, h) {
    var th = tile.height, drawn = 0, slice;
    while (drawn < h) {
      slice = Math.min(th, h - drawn);
      ctx.drawImage(tile, 0, 0, tile.width, slice, x, y + drawn, tile.width, slice);
      drawn += slice;
    }
  }

  /* ------------------------------------------------------- the drops */
  function turnOf(ob, n) { return Math.floor(wrap(ob.spin || 0, TAU) / TAU * n) % n; }

  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), f;
    if (ob.kick) {
      if (ob.st !== 2) return;                         /* waiting and telling, it is not in the room */
      f = T.fly[ob.kind][turnOf(ob, TURNS)];
      /* the air it is cutting: two streaks behind it */
      Tint.rect(ctx, x - 30, y - 2, 16, 2, P.void, 5); Tint.rect(ctx, x - 25, y + 3, 11, 1, P.void, 4);
      ctx.drawImage(f.canvas, x - (f.w >> 1), y - (f.h >> 1));
      return;
    }
    if (ob.spicy) {
      /* (the light behind a gift is the room's now: the engine lays the
         house's gift glow under the ball and the key - HALLBATH.giftGlow) */
      f = T.fire[Math.floor((ob.age || 0) * 9) % 3];
      blitBelowCeil(ctx, f.canvas, x - 8, y - 16);
      return;
    }
    if (ob.gold) {
      f = T.key[turnOf(ob, 8)];
      blitBelowCeil(ctx, f.canvas, x - 9, y - 9);
      return;
    }
    /* a plain thing off the lid (only ever a crow's): a shoe, falling */
    f = T.fly[ob.kind || 0][turnOf(ob, TURNS)];
    blitBelowCeil(ctx, f.canvas, x - (f.w >> 1), y - (f.h >> 1));
  }

  /* WHERE IT WILL LAND: from the first beat of the tell a shadow lies on
     the rug in the bay it is headed for, and gathers as the shoe comes */
  function drawDropSpot(ctx, ob) {
    if (ob.kick) {
      if (ob.st === 0) return;
      var k = ob.st === 1 ? 0.35 : 0.35 + 0.65 * clamp(ob.ft / Math.max(0.1, ob.T), 0, 1);
      var w = Math.round(10 + 14 * k), tx = Math.round(ob.tx);
      if (tx < -20 || tx > VW + 20) return;
      Tint.rect(ctx, tx - (w >> 1), FLOOR + 2, w, 3, P.void, 3 + 5 * k);
      Tint.rect(ctx, tx - (w >> 1) + 2, FLOOR + 1, w - 4, 5, P.void, 2 + 3 * k);
      return;
    }
    Tint.rect(ctx, Math.round(ob.x) - 4, FLOOR + 1, 8, 2, P.void, 5);
  }

  /* LANDED: a shoe on the rug with the rest, dark, behind the lane - and
     a heart over a pair made whole */
  function drawDropSplat(ctx, ob) {
    if (!ob.kick) return;                              /* a gift leaves nothing but its burst */
    var s = T.heel[ob.kind], x = Math.round(ob.x), since = (ob.splat || KICK_STAY) - ob.broken;
    if (ob.pairs && since < 0.9) {
      ctx.globalAlpha = since > 0.6 ? 0.5 : 1;
      ctx.drawImage(T.heart.canvas, x - 14, FLOOR - s.h - 8 - Math.round(since * 12));
      ctx.globalAlpha = 1;
    }
  }

  /* THE MATE, waiting on the rug: it hops as its other half comes, and
     once more when it lands */
  function drawLanded(ctx, ob) {
    var s = T.heel[ob.kind], since = (ob.splat || KICK_STAY) - ob.broken;
    ctx.drawImage(s.canvas, Math.round(ob.x) - 11, FLOOR - s.h + 1 + (since < 0.12 ? -2 : 0));
  }
  function drawMate(ctx, ob) {
    var s = T.heel[ob.kind], x = Math.round(ob.x), a = ob.age || 0, hop = 0;
    if (ob.joined === 0) hop = Math.round(Math.abs(Math.sin(a * 7.5)) * 3);
    else if (ob.joined === 1 && ob.since < 0.3) hop = Math.round(Math.sin(ob.since / 0.3 * Math.PI) * 4);
    ctx.drawImage(s.canvas, x - 11, FLOOR - s.h + 1 - hop);
  }

  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    if (!ob.held) Tint.rect(ctx, Math.round(ob.x) - 9, FLOOR + 1, 18, 2, P.void, 6);
    var bob = Math.sin((ob.age || 0) * 2 + ob.phase) > 0.35 ? -1 : 0;
    var x = Math.round(ob.x + ob.dx), y = Math.round(ob.y + ob.dy) + bob;
    /* THE GLOW SAYS SPARE LIFE: the jade every spare life wears */
    var pulse = 0.8 + 0.2 * Math.sin(ob.phase + (ob.age || 0) * 2.6);
    var r = Math.round(20 + pulse * 6);
    var g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')');
    g.addColorStop(0.6, 'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(47,107,98,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, Math.max(CEIL, y - r), r * 2, y + r - Math.max(CEIL, y - r));
    ctx.drawImage(T.goggles.canvas, x - 11, y - 5);
    for (var i = 0; i < 3; i++) {
      var k = wrap(ob.phase * 0.22 + (ob.age || 0) * 0.3 + i * 0.34, 1);
      dot(ctx, x - 7 + i * 7, y - 9 - Math.round(k * 10), i === 1 ? P.tealLit : P.lifePale);
    }
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'litter') {
      if (ob.mate) return;                             /* drawn with the row, behind the columns */
      var t = T.litter[ob.kind] || T.litter[0];
      ctx.drawImage(t.canvas, Math.round(ob.x) - (t.w >> 1), FLOOR - t.h + 2);
    }
    else if (ob.type === 'boon') drawBoon(ctx, ob);
    /* a spike is never armed in here and draws nothing */
  }

  /* THE CHEVRON: on the left edge, at the row the shoe will come in on,
     three blinks through the last second of the tell. It is on the HUD
     layer so that nothing in the room can ever stand in front of it. */
  function drawFront(ctx, run, state) {
    var list = seen.list;
    if (!list || state === 'ready') return;
    if (KNOB.boxes) {                                  /* the headless probe: every box, drawn */
      var bx = [];
      for (var b = 0; b < list.length; b++) { bx.length = 0; rectsFor(list[b], bx);
        for (var q = 0; q < bx.length; q++) Tint.rect(ctx, Math.round(bx[q][0]), Math.round(bx[q][1]), bx[q][2], bx[q][3], '#ff00ff', 7); }
    }
    for (var i = 0; i < list.length; i++) {
      var ob = list[i];
      if (!ob.kick || ob.st !== 1 || ob.gone || ob.broken > 0 || ob.tl > 1.05) continue;
      /* the last half second: the row it will take, right across the room */
      if (ob.tl < 0.5) Tint.rect(ctx, 0, Math.round(ob.ey) - 6, VW, 12, P.chev, 1.6);
      if (Math.floor(ob.tl / 0.175) % 2 === 1) continue;
      var y = Math.round(ob.ey) - 15, nudge = ob.tl < 0.35 ? 4 : 0;
      ctx.drawImage(T.chev.canvas, 1 + nudge, y);
      ctx.drawImage(T.chev.canvas, 15 + nudge, y);
    }
  }

  /* ======================================================= THE COVER

     The Bench's painters for its cover (js/cover.js lays it out and times
     it, the same on every card). The card is a window on the bay at the
     moment that IS the bay: the mirror with the front door standing open
     in it, the porch lamp, somebody's sole coming and a shoe already in
     the glass; the ball on the bench, the tote, the rows of shoes. That
     wall is the real one - the baked tile and a composed glass - shrunk
     by area to the card's lane the first time a card of that size is
     drawn, and slid by at the wall's own 0.80. The columns are the bay's
     (umbrellas tip-down over the tote under its box, or under THE BALL),
     the lid is the rack's packed bottom, the floor is sisal, and what comes down is a
     sneaker, turning. */
  T.cover = {};
  function bakeCover() {
    /* the lane's 218 rows of one lap of the wall, the door open in its glass */
    var src = T.coverSrc = makeCanvas(WL, FLOOR - CEIL), c = src.ctx, g = T.glass.ctx, o = 89, dx = DOOR_X - o, y;
    g.drawImage(T.scene.canvas, o, 0, GW, GH, 0, 0, GW, GH);
    g.drawImage(T.doorway.canvas, dx, 0);
    g.drawImage(T.doorFr[4].canvas, dx, 0);
    g.fillStyle = rgba(P.porch, 0.16); g.fillRect(0, 0, GW, GH);
    g.fillStyle = rgba(P.porch, 0.20);
    for (y = 0; y < GH; y += 2) {
      var half = 8 + (GH - y) * 0.55;
      g.fillRect(Math.round(dx + 60 - half - (GH - y) * 0.5), y, Math.round(half * 2), 2);
    }
    door.leg[0] = 3; door.leg[1] = 0; door.shod[0] = door.shod[1] = -1;
    drawKicker(g, dx + KICKER_X);
    door.leg[0] = 0;
    g.drawImage(T.mini[2][1].canvas, 22, 30);
    g.drawImage(T.glassOver.canvas, 0, 0);
    c.drawImage(T.glass.canvas, GX0, 0);
    c.drawImage(T.wall.canvas, 0, -CEIL);
    c.drawImage(T.wallBall.canvas, 86, 98 - CEIL);
    c.drawImage(T.front.canvas, 0, FLOOR - CEIL - FRONT_H);
    c.drawImage(T.front.canvas, FRONT_LAP, FLOOR - CEIL - FRONT_H);
  }
  /* a sheet shrunk by area: each pixel the average of what it covers,
     opaque where at least half of it is covered, so edges stay hard */
  function shrink(src, dw, dh) {
    var sw = src.w, sh = src.h, d = src.ctx.getImageData(0, 0, sw, sh).data;
    var t = makeCanvas(dw, dh), img = t.ctx.createImageData(dw, dh), o = img.data, kx = sw / dw, ky = sh / dh;
    for (var y = 0; y < dh; y++) {
      for (var x = 0; x < dw; x++) {
        var x0 = x * kx, x1 = x0 + kx, y0 = y * ky, y1 = y0 + ky, r = 0, g = 0, b = 0, a = 0, area = 0;
        for (var yy = Math.floor(y0); yy < Math.ceil(y1) && yy < sh; yy++) {
          var wy = Math.min(y1, yy + 1) - Math.max(y0, yy);
          for (var xx = Math.floor(x0); xx < Math.ceil(x1) && xx < sw; xx++) {
            var w = (Math.min(x1, xx + 1) - Math.max(x0, xx)) * wy, i = (yy * sw + xx) * 4, al = d[i + 3] / 255 * w;
            r += d[i] * al; g += d[i + 1] * al; b += d[i + 2] * al; a += al; area += w;
          }
        }
        if (a >= area * 0.5) {
          var q = (y * dw + x) * 4;
          o[q] = Math.round(r / a); o[q + 1] = Math.round(g / a); o[q + 2] = Math.round(b / a); o[q + 3] = 255;
        }
      }
    }
    t.ctx.putImageData(img, 0, 0);
    return t;
  }
  function coverWall(lane) {
    var key = 'w' + lane;
    if (!T.cover[key]) T.cover[key] = shrink(T.coverSrc, Math.max(8, Math.round(WL * lane / (FLOOR - CEIL))), lane);
    return T.cover[key];
  }
  function coverShoe(lane, f) {
    var key = 's' + lane + '_' + f;
    if (!T.cover[key]) {
      var n = Math.max(7, Math.round(36 * lane / (FLOOR - CEIL) * 1.5));
      T.cover[key] = ringUnder(shrink(T.fly[2][f * 4], n, n), P.outline);
    }
    return T.cover[key];
  }

  var COVER = {
    ink: P.outline,
    back: function (ctx, S) {
      rect(ctx, S.x, S.y, S.w, S.h, P.white);
      var wall = coverWall(S.lane), lap = wall.w, k = S.lane / (FLOOR - CEIL);
      /* at rest the open door sits a little right of the doodad */
      var off = wrap(S.s * PAR + Math.round((GX0 + GW / 2) * k - S.w * 0.62), lap);
      for (var tx = S.x - off; tx < S.x + S.w; tx += lap) {
        var x0 = Math.round(tx), sx = Math.max(0, S.x - x0), sw = Math.min(lap, S.x + S.w - x0) - sx;
        if (sw > 0) ctx.drawImage(wall.canvas, sx, 0, sw, S.lane, x0 + sx, S.top, sw, S.lane);
      }
    },

    /* above, two furled umbrellas hung tip down (the left one longer);
       below, the tote - black bag, green tube, a felt strap - under its
       cardboard box, or under THE BALL on one column in three */
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var hw = w >> 1, tip = Math.max(2, Math.round(12 * S.k)), ch = Math.max(2, Math.round(9 * S.k));
      var ov = Math.max(1, Math.round(4 * S.k));
      if (end === 'top') {
        var olive = (p.i % 3) === 1, b2 = olive ? P.umbOlive : P.umb, l2 = olive ? P.umbOliveLit : P.umbLit;
        var hl = Math.max(0, h - tip), hr = Math.max(0, h - tip * 2);
        rect(ctx, x, y, hw, hl, P.umb); rect(ctx, x + 1, y, 1, hl, P.umbLit);
        rect(ctx, x + hw, y, w - hw, hr, b2); rect(ctx, x + hw + 1, y, 1, hr, l2);
        rect(ctx, x + hw, y, 1, hr, P.void);
        rect(ctx, x + (hw >> 1), y + hl, 1, Math.min(tip, h), P.ferrule);
        if (hr > 0) rect(ctx, x + hw + ((w - hw) >> 1), y + hr, 1, tip, P.ferrule);
        for (var ry = y + h - tip - 3; ry > y; ry -= Math.max(3, Math.round(13 * S.k))) rect(ctx, x, ry, hw, 1, P.umbFold);
        return;
      }
      var ball = false, top = y;
      if (ball) {
        var r = (w + 2 * ov) >> 1, cx = x + hw, cy = y + r;
        disc(ctx, cx, cy, r, P.ballDark); disc(ctx, cx - 1, cy - 1, Math.max(1, r - 1), P.ball);
        if (r > 3) { disc(ctx, cx - (r >> 1), cy - (r >> 1), Math.max(1, r >> 2), P.ballLit); rect(ctx, cx, cy - r + 1, 1, r * 2 - 1, P.ballSeam); rect(ctx, cx - r + 1, cy, r * 2 - 1, 1, P.ballSeam); }
        rect(ctx, x - ov, y + r * 2 - 1, w + ov * 2, 1, P.ring);
        top = y + r * 2;
      } else {
        rect(ctx, x - ov, y, w + ov * 2, ch, P.card); rect(ctx, x - ov, y, w + ov * 2, 1, P.cardLit);
        rect(ctx, x - ov, y + ch - 1, w + ov * 2, 1, P.cardDark); rect(ctx, x + hw - 1, y, 2, ch, P.tape);
        top = y + ch;
      }
      var bh = y + h - top;
      if (bh <= 0) return;
      var tubeW = Math.max(2, Math.round(w * 0.35));
      rect(ctx, x, top, w - tubeW, bh, P.tote); rect(ctx, x + 1, top, 1, bh, P.toteLit);
      rect(ctx, x + w - tubeW, top, tubeW, bh, P.tube); rect(ctx, x + w - tubeW + 1, top, 1, bh, P.tubeLit);
      var sy = top + Math.round(bh * 0.3), sh2 = Math.max(1, Math.round(6 * S.k));
      if (bh > 8) { rect(ctx, x, sy, w, sh2, P.felt); rect(ctx, x, sy, w, 1, P.feltLit); }
    },

    /* the rack's packed bottom, going by with the lane: dark, no wall in
       it, a straight black edge (the lid kills) */
    ceiling: function (ctx, S) {
      var x = S.x, w = S.w, lidH = S.top - S.y, HEMS = [P.puffer, P.oliveDark, P.puffer, P.hoodDark, P.fleece, P.puffer];
      rect(ctx, x, S.y, w, lidH, '#121215');
      var LITS = [P.pufferLit, P.oliveLit, P.pufferLit, P.hoodLit, P.fleeceLit, P.pufferLit];
      var cw = Math.max(10, Math.round(76 * S.k)), off = wrap(S.s, cw * 6), n, cx;
      for (n = -1; n < Math.ceil(w / cw) + 7; n++) {
        cx = x + n * cw - Math.round(off);
        var i = ((n % 6) + 6) % 6, a = Math.max(x, cx), b = Math.min(x + w, cx + cw), hem = lidH - (i % 2);
        if (b <= a) continue;
        rect(ctx, a, S.y, b - a, hem, HEMS[i]);
        if (hem > 2) rect(ctx, a, S.y + hem - 2, b - a, 1, LITS[i]);
        if (lidH > 6) rect(ctx, a, S.y + hem - 1 - Math.max(2, Math.round(7 * S.k)), b - a, 1, i === 3 ? P.hoodDark : P.void);
      }
      rect(ctx, x, S.top - 1, w, 1, P.void);
    },

    /* the sisal, its lit lip, the bound edge and the oak past it */
    floor: function (ctx, S) {
      var x = S.x, w = S.w, f = S.floor, b = S.y + S.h, i;
      rect(ctx, x, f, w, b - f, P.sisal);
      rect(ctx, x, f, w, 1, P.sisalLit);
      for (i = 0; i < w; i += 2) {
        var wx = x + i, d = Math.round(wrap(i + S.s, 16));
        if (f + 2 < b) dot(ctx, wx, f + 2 + (d < 8 ? 0 : 1), P.sisalDark);
        if (f + 5 < b) dot(ctx, wx + 1, f + 5 - (d < 8 ? 0 : 1), P.sisalDark);
      }
      if (b - f > 9) { rect(ctx, x, b - 4, w, 1, P.binding); rect(ctx, x, b - 3, w, 3, P.oak); }
    },

    /* a sneaker, turning as it comes down, and where it will land */
    drop: function (ctx, d, S) {
      var sp = Math.max(2, Math.round(6 - 3 * d.f));
      Tint.rect(ctx, d.x - sp, S.floor + 1, sp * 2 + 1, 2, P.void, 4 + Math.round(6 * d.f));
      var t = coverShoe(S.lane, Math.floor(S.t * 6) % 4);
      ctx.drawImage(t.canvas, d.x - (t.w >> 1), d.y - (t.h >> 1));
    }
  };

  /* ======================================================= MAKERS */

  function makePillar(x, gapY, gapH, run) {
    gapY = Math.round(gapY); gapH = Math.round(gapH);
    var topH = gapY - CEIL, botH = FLOOR - (gapY + gapH);
    /* compact umbrellas only where there is no more room than they are long
       (and Alpha's aura only ever shortens a top); the ball only where its
       46 rows and a stub of tote fit under it */
    var vt = topH <= 54 && chance(0.6) ? 2 : (chance(0.4) ? 1 : 0);
    var r = rand(0, 1), vb = r < 0.28 ? 0 : (r < 0.50 ? 1 : 3 + randInt(0, 2));   /* never the ball: there is one, and it is on the bench */
    if (vb === 2 && botH < 70) vb = 0;
    /* and a short stub is the tote under its box: one shoe and a half is not a tower */
    if (vb >= 3 && botH < 54) vb = r < 0.8 ? 0 : 1;
    return { type: 'pillar', x: x, w: 34, gapY: gapY, gapH: gapH, scored: false, vt: vt, vb: vb };
  }

  /* no spikes in the entry: the slot is declined with an inert one */
  function makeSpikes(x, side, count, maxLen, run) {
    return { type: 'spike', x: Math.round(x), side: 'floor', w: 1, spikes: [] };
  }

  function makeLitter(x, run) {
    var r = rand(0, 10);
    return { type: 'litter', x: x, w: 22, kind: r < 4 ? 0 : (r < 6 ? 1 : (r < 9 ? 2 : 3)) };
  }

  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 7, w: 22, dx: 0, dy: 0, taken: false, phase: rand(0, TAU),
             name: BOON_NAME, burst: [P.teal, P.tealLit, P.lifePale] };
  }

  /* --------------------------------------------------------- THE KICK */
  var KICK_STAY = 8;                  /* a landed shoe stays until the rug has carried it off */
  var PARK_X = -16;                   /* off the left edge: where a kick waits, tells, and comes in */
  var VXS = 210, VXS_BOOT = 170;      /* px/s across the SCREEN (MASTER's numbers) */
  var HOME_X = 116;                   /* the rows below are the rows it has at the home column */
  /* (HIGH began at 60 and an aimed kick at 56 while the lid only stopped
     him. Under a lid that kills, a shoe that high leaves a 9 px slot over
     it that looks like a way and is not: the top rows are 6 and 8 lower.) */
  var HIGH = [66, 90], LOW = [170, 200];
  var ROW_MIN = 64, ROW_MAX = 204;    /* the rows an AIMED kick may take */
  var LAND = [250, 400];              /* where on the screen a kick may come down */
  var PAIR_AT = 12, BOOT_AT = 18, SLIDE_AT = 24;
  var PAIR_GAP = 0.45;
  var KNOB = { pair: 0.7, boot: 0.28, slide: 0.26, aim: 0.9, boxes: false };   /* read live, for the headless checks */
  var GOLD_CHANCE = 0.085, GOLD_GAP = 5;
  var goldGap = 0;
  var forced = null;                  /* the harness's hand on the next kick (force()) */
  var HIDE_ENTRY = [2, -80];          /* a kick lets go of nothing: its puff is born out of sight */
  var BURST_RUG = [P.sisalLit, P.sisal], BURST_HOT = [P.flameHi, P.flame], BURST_KEY = [P.keyLit, P.key];

  function makeKick(kind, wait) {
    var boot = kind === K_BOOT;
    return { type: 'drop', kick: true, kind: kind, st: 0, wait: wait || 0, waited: 0,
             tl: TELL, ft: 0, T: 1.6, T1: 1.6, tx: 330, ey: 80, band: 0, planned: false,
             x: PARK_X, y: 80, vy: 0, vy0: 0, grav: 0, w: boot ? 26 : 22,
             spin: rand(0, TAU), spinRate: (boot ? 5 : 8.5) * (chance(0.5) ? -1 : 1),
             twin: false, second: false, pairs: true, skipped: false, kid: 0, aimed: false,
             spicy: false, gold: false, broken: 0,
             entry: HIDE_ENTRY, landCry: boot ? 'bench.boot' : 'bench.pair',
             burst: BURST_RUG, splat: KICK_STAY };
  }

  function makeDrop(x, spicy, fall, run, want) {
    var gold = want === 'gold';
    if (!spicy && !gold && want !== 'plain') {
      if (goldGap > 0) goldGap--;
      else if (chance(GOLD_CHANCE)) { gold = true; goldGap = GOLD_GAP; }
    }
    if (spicy || gold || want === 'plain') {
      /* a gift off a coat's hem (or a crow's plain thing): it falls as drops fall everywhere */
      var ob = { type: 'drop', kick: false, kind: randInt(0, 5), x: x, y: CEIL + 5, vy: fall, w: 10,
                 spicy: !!spicy, gold: gold, broken: 0,
                 spin: rand(0, TAU), spinRate: gold ? 3.2 * (chance(0.5) ? -1 : 1) : rand(3, 5) * (chance(0.5) ? -1 : 1),
                 burst: spicy ? BURST_HOT : (gold ? BURST_KEY : BURST_RUG), splat: SPLAT_TIME };
      if (gold) { ob.name = GOLD_NAME; ob.landCry = 'clink'; }
      return ob;
    }
    /* every plain drop is A KICK. What is kicked grows with the run. */
    var s = run ? run.score || 0 : 0, kind = randInt(0, 5), twin = false;
    if (s >= SLIDE_AT && chance(KNOB.slide)) kind = K_SLIDE;
    else if (s >= BOOT_AT && chance(KNOB.boot)) kind = K_BOOT;
    else if (s >= PAIR_AT && chance(KNOB.pair)) twin = true;
    if (forced) {
      if (forced.kind !== undefined) kind = forced.kind;
      twin = !!forced.twin;
    }
    var k = makeKick(kind, 0);
    k.twin = twin;
    if (forced && forced.band !== undefined) k.band = forced.band + 2;      /* 2, 3: a band named by the harness */
    return k;
  }

  /* THE PLAN, made on the first beat of the tell (a step may read where
     he is; a maker may not): which band, which row, which bay, how long
     in the air. Everything the tell shows - the half of the glass, the
     chevron's row, the shadow's bay - is read off what is decided here. */
  function plan(ob, obstacles, run) {
    var sp = run.speed || 112, px = run.px !== undefined ? run.px : HOME_X, i, p;
    var vxs = ob.kind === K_BOOT ? VXS_BOOT : VXS;
    /* 1. the band. Whose column will he be in when it reaches him? */
    var tc = TELL + (px - PARK_X) / vxs, hiOK = true, loOK = true, hiMax = HIGH[1], loMin = LOW[0];
    var gapTop = 1e9, gapBot = -1e9, prevAt = -1e9, nextAt = 1e9, prevC = 0, nextC = 0;
    if (obstacles) {
      for (i = 0; i < obstacles.length; i++) {
        p = obstacles[i];
        if (p.type !== 'pillar') continue;
        var at = p.x - sp * tc;
        /* the columns either side of where he will be, for the aim below */
        if (at + 17 < px) { if (at > prevAt) { prevAt = at; prevC = p.gapY + p.gapH / 2; } }
        else if (at < nextAt) { nextAt = at; nextC = p.gapY + p.gapH / 2; }
        if (at > px + 34 || at + 34 < px - 34) continue;
        /* it must cross that column's SOLID rows, clear of the gap by its own half height */
        gapTop = Math.min(gapTop, p.gapY - 9); gapBot = Math.max(gapBot, p.gapY + p.gapH + 9);
        if (p.gapY - 9 < HIGH[0]) hiOK = false; else hiMax = Math.min(hiMax, p.gapY - 9);
        if (p.gapY + p.gapH + 9 > LOW[1]) loOK = false; else loMin = Math.max(loMin, p.gapY + p.gapH + 9);
      }
    }
    var band;
    if (ob.band >= 2) band = ob.band - 2;                       /* named: a twin's, or the harness's */
    else if (ob.kind === K_SLIDE) band = 1;
    else band = chance(0.5) ? 0 : 1;
    if (!ob.second && ob.band < 2) {
      if (band === 0 && !hiOK && loOK) band = 1;
      else if (band === 1 && !loOK && hiOK && ob.kind !== K_SLIDE) band = 0;
    }
    ob.band = band;
    var yc = band === 0 ? rand(HIGH[0], Math.max(HIGH[0], hiOK ? hiMax : HIGH[1]))
                        : rand(Math.min(LOW[1], loOK ? loMin : LOW[0]), LOW[1]);
    /* A SINGLE SHOE IS, MORE OFTEN THAN NOT, KICKED ACROSS HIS WAY: at the
       row the straight line from the gap behind him to the gap ahead has
       when the shoe gets there (the chevron says exactly which row), so
       for two seconds he knows to go over it or under it. Still never
       inside the gap he will be threading - it is moved to the nearer
       solid side of that column. */
    if (ob.aimed) {
      var py = run.py !== undefined ? run.py : 133, way = py;
      if (nextAt < 1e8 && prevAt > -1e8) way = lerp(prevC, nextC, ease(clamp((px - prevAt - 17) / Math.max(1, nextAt - prevAt), 0, 1)));
      else if (nextAt < 1e8) way = lerp(py, nextC, 0.6);
      yc = clamp(way + rand(-6, 6), ROW_MIN, ROW_MAX);
      if (gapTop < 1e8 && yc > gapTop && yc < gapBot) {
        var upOK = gapTop >= ROW_MIN, dnOK = gapBot <= ROW_MAX;
        if (upOK && (!dnOK || yc - gapTop < gapBot - yc)) yc = gapTop;
        else if (dnOK) yc = gapBot;
      }
      band = ob.band = yc < (CEIL + FLOOR) / 2 ? 0 : 1;
    }
    /* 2. the bay (a twin was handed its bay at birth) */
    if (!ob.planned) {
      var off = wrap(run.scroll || 0, FRONT_LAP), ratio = sp / vxs, best = 1e9, bx = 0, n;
      for (n = -1; n < 14; n++) {
        var b = n * BAY_PITCH + BAY_MID - off;                 /* a bay's middle, on the screen, now */
        var Lx = (b - sp * TELL + PARK_X * ratio) / (1 + ratio);   /* and where it will be when the shoe gets there */
        if (Lx < LAND[0] || Lx > LAND[1]) continue;
        var Tn = (Lx - PARK_X) / vxs, cost = Math.abs(Lx - 320);
        if (obstacles) {
          for (i = 0; i < obstacles.length; i++) {
            p = obstacles[i];
            if (p.type !== 'pillar') continue;
            var foot = p.x - sp * (TELL + Tn);
            if (Lx + 24 > foot - 6 && Lx - 24 < foot + 40) cost += 1000;   /* a column will be standing in it */
          }
        }
        if (cost < best) { best = cost; bx = b; }
      }
      if (best === 1e9) bx = 320 + sp * (TELL + 1.6);
      /* the single lands to the right of its waiting mate; a pair's first to the left of its second */
      ob.tx = bx + (ob.twin ? -10 : 10);
      ob.planned = true;
    }
    /* 3. the flight: down to the rug after T1 seconds, through row yc at the home column */
    var T = clamp((ob.tx - sp * TELL - PARK_X) / (vxs + sp), 1.0, 2.6);
    var hopT = ob.kind === K_SLIDE ? SKIP_T : 0, T1 = T - hopT;
    var tcr = (HOME_X - PARK_X) / vxs, v0 = band === 0 ? -60 : -36, yl = FLOOR - 5;
    var g = 2 * ((yl - yc) - v0 * (T1 - tcr)) / (T1 * T1 - tcr * tcr);
    ob.T = T; ob.T1 = T1; ob.grav = g; ob.vy0 = v0;
    ob.ey = yc - v0 * tcr - g * tcr * tcr / 2;
  }
  var SKIP_H = 26, SKIP_G = 900;
  var SKIP_T = 2 * Math.sqrt(2 * SKIP_H / SKIP_G);            /* 0.48 s: one skip off the rug */

  /* is another kick already being told or just in (not this one's twin)? */
  function busy(ob, obstacles) {
    if (!obstacles) return false;
    for (var i = 0; i < obstacles.length; i++) {
      var o = obstacles[i];
      if (o === ob || !o.kick || o.gone || o.broken > 0) continue;
      if (o.kid === ob.kid && ob.kid) continue;
      if (o.st === 1 || (o.st === 2 && o.ft < 0.6)) return true;
    }
    return false;
  }
  /* will he be in open air - no column at his x - at both of a pair's crossings? */
  function openAir(obstacles, run) {
    if (!obstacles) return true;
    var sp = run.speed || 112, px = run.px !== undefined ? run.px : HOME_X;
    var t0 = TELL + (px - PARK_X) / VXS, t1 = t0 + PAIR_GAP;
    for (var i = 0; i < obstacles.length; i++) {
      var p = obstacles[i];
      if (p.type !== 'pillar') continue;
      var a = p.x - sp * t0, b = p.x - sp * t1;
      if (b < px + 40 && a + 34 > px - 40) return false;
    }
    return true;
  }

  /* stepDrop owns every drop. CLONE-SAFE (Pepper runs it ahead on copies):
     dice only through rand/chance, it writes the drop it is handed, keys
     of the ledger and of the tally object directly on it, and run.born. */
  function stepDrop(ob, dt, obstacles, run) {
    if (!ob.kick) {
      ob.vy += DROP_GRAV * dt;
      ob.y += ob.vy * dt;
      ob.spin += ob.spinRate * dt;
      return ob.vy > 0 && ob.y >= FLOOR - 4;
    }
    var L = run.ledger || {}, C = L.bt, sp = run.speed || 0;
    if (ob.planned) ob.tx -= sp * dt;                  /* its bay is on the rug, and the rug is going by */

    if (ob.st === 0) {
      ob.x = PARK_X;
      if (ob.wait > 0) { ob.wait -= dt; return false; }
      ob.waited += dt;
      if (!ob.second) {
        /* never at a doodad who cannot be hit, never on top of another kick */
        if ((run.grace || run.under) && ob.waited < 4) return false;
        if (busy(ob, obstacles) && ob.waited < 4) return false;
        /* a pair is thrown at open air: both bands at once inside a gap would be a wall */
        if (ob.twin && !openAir(obstacles, run)) {
          if (ob.waited < 2.5) return false;
          ob.twin = false;
        }
        L.kid = (L.kid || 0) + 1; ob.kid = L.kid;
        ob.aimed = !ob.twin && ob.band < 2 && ob.kind !== K_SLIDE && chance(KNOB.aim);
      }
      plan(ob, obstacles, run);
      ob.st = 1; ob.tl = TELL;
      if (!ob.second) {
        if (!L.cry) L.cry = 'bench.door';
        if (ob.twin) {
          /* THE OTHER SHOE: born now, told 0.45 s behind, in the other band, into the same bay */
          var tw = makeKick(ob.kind, 0);
          tw.second = true; tw.kid = ob.kid; tw.band = (1 - ob.band) + 2;
          tw.st = 0; tw.wait = PAIR_GAP; tw.tx = ob.tx + 20; tw.planned = true;
          ob.pairs = false; ob.landCry = 'bench.land';
          run.born.push(tw);
          if (!L.saidPair) { L.saidPair = true; L.warn = 'pair'; }
        } else {
          /* THE MATE, already on the rug where this one will come down */
          run.born.push({ type: 'litter', mate: true, kind: ob.kind, kid: ob.kid, x: ob.tx - 20, w: 22,
                          joined: 0, since: 0 });
        }
        if (ob.kind === K_BOOT && !L.saidBoots) { L.saidBoots = true; L.warn = 'boots'; }
        if (ob.kind === K_SLIDE && !L.saidSlide) { L.saidSlide = true; L.warn = 'slide'; }
      }
      if (C) { C.told++; if (ob.second) C.twins++; C['k' + ob.kind] = (C['k' + ob.kind] || 0) + 1; C[ob.band ? 'low' : 'high']++; if (ob.aimed) C.aimed++; }
      return false;
    }

    if (ob.st === 1) {
      ob.x = PARK_X;
      ob.tl -= dt;
      if (ob.tl <= 0) {
        ob.st = 2; ob.ft = 0; ob.x = PARK_X; ob.y = ob.ey; ob.vy = ob.vy0;
        if (!L.cry) L.cry = 'bench.kick';
        if (C) C.launched++;
      }
      return false;
    }

    /* IN THE AIR. The engine has already carried it left with the room;
       it is thrown at a place ON THE RUG, so its closing speed is over the
       ground, and whatever nudges it (Gerald, Pickle) it still comes down
       in its bay. */
    var left = Math.max(ob.T - ob.ft, dt);
    ob.x += sp * dt + (ob.tx - ob.x) * Math.min(1, dt / left);
    ob.ft += dt;
    ob.vy += ob.grav * dt;
    ob.y += ob.vy * dt;
    ob.spin += ob.spinRate * dt;
    if (ob.vy > 0 && ob.y >= FLOOR - 5) {
      if (ob.kind === K_SLIDE && !ob.skipped) {
        /* a slide skips once: 26 px off the rug, and on */
        ob.skipped = true; ob.y = FLOOR - 5; ob.vy = -Math.sqrt(2 * SKIP_G * SKIP_H); ob.grav = SKIP_G;
        ob.bounced = true;
        if (!L.cry) L.cry = 'bench.skip';
        if (C) C.skips++;
        return false;
      }
      if (ob.ft > ob.T - 0.25) ob.x = ob.tx;
      if (ob.kind === K_BOOT) L.shake = 2;
      if (C) { C.landed++; if (ob.pairs) C.paired++; }
      return true;
    }
    return false;
  }

  /* THE ROOM'S OWN CLOCK: the tally, and the mates - each learns here
     whether its other half has come down beside it (it hops once more) or
     never will (eaten by the heat, flicked away: it stands still). */
  var tallyRef = null;
  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, i, j, ob;
    if (!L.bt) {
      L.bt = { told: 0, launched: 0, landed: 0, paired: 0, twins: 0, skips: 0, high: 0, low: 0, aimed: 0, time: 0 };
      tallyRef = L.bt;
    }
    L.bt.time += dt;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (!ob.mate) continue;
      if (ob.joined !== 0) { ob.since += dt; continue; }
      var found = false;
      for (j = 0; j < obstacles.length; j++) {
        var k = obstacles[j];
        if (!k.kick || k.kid !== ob.kid || k.gone) continue;
        found = true;
        if (k.broken > 0) { ob.joined = 1; ob.since = 0; }
      }
      if (!found && (ob.age || 0) > 0.2) { ob.joined = 2; ob.since = 0; }
    }
  }

  function tally() { return tallyRef; }
  /* the harness's hand: force({kind, band, twin}) names the next kicks; force(null) lets go */
  function force(f) { forced = f || null; }

  /* ---- boxes */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var x = ob.x, top = ob.gapY, bot = ob.gapY + ob.gapH, h = top - CEIL, y0;
      if (h > 0) {
        if (isShort(ob)) {
          if (h > 3) out.push([x + 1, CEIL, 32, h - 3]);
          out.push([x + 3, top - 3, 28, 3]);
        } else {
          /* two furled umbrellas: both bodies, then the left one's taper and
             tip beside the right one's, 12 rows shorter */
          y0 = Math.max(CEIL, top - 38);
          if (top - 38 > CEIL) out.push([x, CEIL, 34, top - 38 - CEIL]);
          out.push([x, y0, 16, Math.max(0, top - 26 - y0)]);
          out.push([x + 20, y0, 12, Math.max(0, top - 24 - y0)]);
          out.push([x + 3, top - 26, 10, 14]);
          out.push([x + 24, top - 24, 5, 12]);
          out.push([x + 6, top - 12, 5, 12]);
        }
      }
      var vb = ob.vb || 0;
      if (vb >= 3) {
        out.push([x - 4, bot, 30, 7]);
        out.push([x - 4, bot + 7, 42, 9]);
        if (FLOOR - (bot + 16) > 0) out.push([x, bot + 16, 34, FLOOR - (bot + 16)]);
      } else if (vb === 2) {
        out.push([x + 7, bot, 20, 4]);
        out.push([x + 1, bot + 4, 32, 7]);
        out.push([x - 4, bot + 11, 42, 20]);
        out.push([x + 1, bot + 31, 32, 7]);
        out.push([x - 2, bot + 38, 38, 8]);
        if (FLOOR - (bot + 46) > 0) out.push([x, bot + 46, 34, FLOOR - (bot + 46)]);
      } else {
        out.push([x - 4, bot, 42, 9]);
        if (FLOOR - (bot + 9) > 0) out.push([x, bot + 9, 34, FLOOR - (bot + 9)]);
      }
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      if (ob.kick) {
        if (ob.st !== 2) return out;                   /* a kick has a box only in the air */
        if (ob.kind === K_BOOT) out.push([ob.x - 10, ob.y - 12, 20, 24]);
        else if (ob.kind === K_SLIDE) out.push([ob.x - 11, ob.y - 4, 22, 8]);
        else out.push([ob.x - 11, ob.y - 5, 22, 11]);
      } else if (ob.spicy) out.push([ob.x - 6, ob.y - 5, 12, 12]);
      else if (ob.gold) out.push([ob.x - 5, ob.y - 6, 10, 12]);
      else out.push([ob.x - 10, ob.y - 5, 20, 10]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 10, ob.y + ob.dy - 5, 20, 10]);
    }
    return out;
  }

  /* ======================================================= SOUNDS
     Registered once at load; spoken through run.ledger.cry and landCry. */
  if (typeof Audio3 !== 'undefined' && Audio3.define) {
    /* the latch, dry, and the hinge's low creak after it */
    Audio3.define('bench.door', function () {
      Audio3.noise({ freq: 2600, dur: 0.035, vol: 0.30, q: 3 });
      Audio3.tone({ from: 190, to: 120, dur: 0.05, type: 'square', vol: 0.10, delay: 0.03 });
      Audio3.tone({ from: 92, to: 138, dur: 0.34, type: 'sawtooth', vol: 0.055, delay: 0.09, attack: 0.08 });
      Audio3.tone({ from: 140, to: 104, dur: 0.22, type: 'sawtooth', vol: 0.04, delay: 0.40, attack: 0.05 });
    });
    /* a short whoosh, rising as it goes by */
    Audio3.define('bench.kick', function () {
      Audio3.noise({ freq: 500, dur: 0.30, vol: 0.20, q: 0.8, attack: 0.10 });
      Audio3.tone({ from: 220, to: 620, dur: 0.30, type: 'sine', vol: 0.08, attack: 0.08 });
    });
    /* thump, thump, and the two rising notes of a pair made whole */
    Audio3.define('bench.pair', function () {
      Audio3.tone({ from: 150, to: 70, dur: 0.09, type: 'sine', vol: 0.30 });
      Audio3.noise({ freq: 320, dur: 0.06, vol: 0.16, q: 1 });
      Audio3.tone({ from: 130, to: 64, dur: 0.08, type: 'sine', vol: 0.20, delay: 0.11 });
      Audio3.tone({ from: 784, dur: 0.09, type: 'triangle', vol: 0.12, delay: 0.24 });
      Audio3.tone({ from: 1047, dur: 0.16, type: 'triangle', vol: 0.12, delay: 0.33 });
    });
    /* a shoe down on the rug, alone for the moment */
    Audio3.define('bench.land', function () {
      Audio3.tone({ from: 150, to: 70, dur: 0.09, type: 'sine', vol: 0.28 });
      Audio3.noise({ freq: 320, dur: 0.06, vol: 0.16, q: 1 });
    });
    /* a boot: a heavy double thud, heel then sole */
    Audio3.define('bench.boot', function () {
      Audio3.tone({ from: 110, to: 42, dur: 0.16, type: 'sine', vol: 0.42 });
      Audio3.noise({ freq: 180, dur: 0.10, vol: 0.26, q: 0.8 });
      Audio3.tone({ from: 96, to: 38, dur: 0.18, type: 'sine', vol: 0.34, delay: 0.13 });
      Audio3.noise({ freq: 900, dur: 0.03, vol: 0.10, q: 2, delay: 0.13 });
    });
    /* a slide skipping off the sisal */
    Audio3.define('bench.skip', function () {
      Audio3.noise({ freq: 1400, dur: 0.07, vol: 0.20, q: 1.4 });
      Audio3.tone({ from: 320, to: 520, dur: 0.07, type: 'triangle', vol: 0.10, delay: 0.02 });
    });
  }

  /* ======================================================= THE TUNE
     Target (MASTER section 5): 0.75 of the Kitchen's mean for the harness
     pilot, the room's approachable first bay. */
  var TUNE = {
    speedStart: 112, speedMax: 172, speedRamp: 0.85,     /* the Desk's pace: a first bay                         */
    gapStart: 108, gapMin: 82, gapRamp: 0.31,            /* wide: the kick asks for room to move                 */
    spacingStart: 232, spacingMin: 190, spacingRamp: 0.44,
    gapDrift: 52,
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,  /* no spikes: the hazard slot is unused                 */
    dropScore: 6,                                        /* the first kick, and the BEHIND YOU banner            */
    dropEvery: 3.8, dropEveryMin: 2.2, dropEveryRamp: 0.03,   /* a kick every 3..4.9 s, 1.7..2.8 s after 53 s      */
    dropAheadMin: 110, dropAheadMax: 230,                /* where on the hems a gift lets go                     */
    dropFallMin: 4, dropFallMax: 30,
    spicyChance: 0.2,                                    /* of so few drops, one in five-and-a-bit is the ball   */
    boonChance: 0.03, boonGap: 10
  };

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, tiles: T, TUNE: TUNE,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: CEIL_KILLS, END_MIN: END_MIN,
    DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME, GOLD_GIFT: true,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat, drawFront: drawFront,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop,
    makeLitter: makeLitter, makeBoon: makeBoon,
    stepDrop: stepDrop, stepWorld: stepWorld, rectsFor: rectsFor,
    tally: tally, force: force, KNOB: KNOB
  };
})();
