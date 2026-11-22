/* ------------------------------------------------------------------
   Land of Doodads - THE JUNGLE / THE CLOSET   (6-5)

   The finale of the Jungle. The room has kept time all afternoon - the
   globe, the plants, the keyboard, the cradle - and here, behind the
   bedroom's last door, is who has been keeping it. We are INSIDE the
   reach-in closet at rail height, under its one warm light, looking at
   the walls side-on. Drawn from IMG_0757..0764: the cream-yellow
   knockdown wall, the white wire shelving on its braces, the high shelf
   on the back wall (the blue box, the red enamel bowl and the round
   striped shadow it throws, the spare white hangers hooked on the wire,
   the black cap), the wood-look cube unit with its fabric bins, the
   four-volume box set, the blue toy car, the brick puzzle in its black
   tray, the beaded turtle; the white hamper with the folded sheets on
   it; and along the side wall the shelf with the dome-headed toy robot
   and the boxes, and under it the rail with the shirts edge-on - the
   one printed all over with little snowmen first.

   ONE CAMERA, FLAT AND SIDE-ON. The closet is unrolled: the back wall,
   then the side wall, and round again. Three sheets, each one flat at
   one scale and one parallax: the wall (0.45), the shelving and
   everything on it (0.70), and the lane (1.0), which is the near rail.
   THE LID IS THAT RAIL - the wire shelf's lip and the rod under it, with
   the hooks of every hanger on it - AND IT KILLS. The floor is the
   closet's carpet.

   THE STACKS. From the rail: a garment edge-on on its white hanger, the
   hanger's shoulder showing, a stiff straight hem (these are not the
   Coat Rack's coats: there is a hanger in every one and they are hard).
   From the floor: fabric cube bins, capped by a shelf board, the puzzle
   tray, the box set lying down, or the hamper's lid.

   THE SIGNATURE: THE RETURN. Everything thrown in this bay COMES BACK,
   and the only safe place is inside the loop. A white hanger on the
   rail rattles; a dotted ellipse appears, fixed to the screen, its
   inside lit; the hanger flies the ellipse once - out along one arc
   under (or over) you, round the far end behind you, home along the
   other - and hooks itself back on the rail. The loop is laid so your
   line through the gaps is inside it at both passes (see THE LOOP).

   AND AT EIGHT, FRANK: the skeleton model from the corner of the
   room, yellow fedora and white coat, hanging on a hanger of his own.
   He keeps station at the right of the picture, BEHIND the lane and
   dimmer than anything in it, where no doodad can fly (they turn back
   at x 304; he hangs at 404), and the stacks pass in front of him. He
   cannot be touched and cannot touch: he CONDUCTS. Every bar of eight
   beats he counts three and makes a move on four -
     TOSS (8)        a hanger of his own, on a tighter loop
     DUET (12)       two hangers on one loop, a quarter-lap apart
     RIBS (15)       he plays three ribs like a xylophone and flings
                     them, one a beat, out and back along three dotted
                     leaves that bracket your line
     HEADS UP (19)   he bowls his own skull, hat on: bounces along the
                     floor, a clonk off the left edge, and home low
     FALL APART (23, then every twenty-six seconds)
                     he collapses in a heap with a slide-whistle; his
                     bones skitter out along the carpet and shoot back
                     up to the rail one a beat, left to right, on a
                     rising scale, each from a spot shown two beats
                     early. ONE BEAT IS MISSING: that column is lit, and
                     nothing comes up it. He reassembles a part a bone
                     (his head goes on backwards; he turns it round),
                     bows, throws you his hat, and the hangers on the
                     rail applaud.
   After the first FALL APART it is the ENCORE: two moves to a bar and
   the loops tighter.

   LETHAL: a hanger, rib, skull or bone IN FLIGHT - white, hard-edged,
   dark-outlined, spinning. HARMLESS: Frank, the dotted paths, the
   lit insides, the hooks on the rail, a thing still in its tell. Every
   thrown thing is a `drop` with `shot`, moved only by stepDrop from its
   own numbers: so Pepper's lines trace the true path, the heat cooks
   one it touches, Saddam can flick one, a spare life clears them all,
   and Buster's tape rewinds them. The conductor's own state (the beat,
   the bar, Frank's pose) is on the ledger and is theatre: nothing
   lethal is timed off it once thrown.

   SOUNDS are this file's own (Audio3.define, 'closet.*'), played only
   through run.ledger.cry and a born thing's `cry`.

   MEASURED: see the table over TUNE at the foot of the file. Headless
   hooks: Closet.tally(), Closet.force('frank'|'toss'|'duet'|'ribs'|'skull'|
   'fall'|'encore'|'off').
------------------------------------------------------------------ */
'use strict';

var Closet = (function () {

  var J = Jungle.P;
  var CEIL = Jungle.CEIL, FLOOR = Jungle.FLOOR;
  var LANE = FLOOR - CEIL;
  var wrap = Jungle.wrap, hash = Jungle.hash, ease = Jungle.ease, rgba = Jungle.rgba;
  var glow = Jungle.glow, blitBelowCeil = Jungle.blitBelowCeil;

  /* P: this bay's own pigments (the engine never reads them). */
  var P = {
    wall: J.closetWall, wallLit: '#f2e4b6', wallDim: J.closetShade, wallDeep: '#b9a566',
    shadow: '#8f7c46',
    wire: J.wire, wireLit: '#ffffff', wireShade: '#b9b7a8',
    hanger: J.hanger, hangerShade: '#c4c4bb',
    outline: '#2a1f14',
    wood: J.shelf, woodDark: J.shelfDark, woodGrain: J.shelfGrain, woodLit: '#b7a591',
    bin: '#b9ad9a', binLit: '#d6cbb8', binShade: '#94887a', binSlot: '#2e2620',
    binPale: '#ddd2bd', binPaleShade: '#b5a98f',
    hamper: '#f3f2ec', hamperShade: '#cfcdc4',
    carpet: '#b3a586', carpetLit: '#c9bc9c', carpetDark: '#8e8168', carpetDeep: '#6e634f',
    /* the garments */
    snow: '#f3ecd9', snowShade: '#d9cfb6', carrot: '#f08a24', snowman: '#ffffff', coal: '#7d8087',
    navy: '#27324f', navyLit: '#3a4a74', navyDark: '#182036',
    marl: '#a9a59b', marlLit: '#c6c2b8', marlDark: '#85817a',
    quilt: '#25252c', quiltLit: '#43434f', quiltDark: '#141418',
    olive: '#6f7a45', maroon: '#5d2a33', strap: '#c9d94a',
    /* the shelf's things */
    boxBlue: '#2f4f86', boxBlueLit: '#4a72b4', enamel: '#d5332b', enamelLit: '#ef6a5c', enamelWhite: '#f4f1ea',
    black: '#1c1b1e', blackLit: '#3a383d', gold: '#d9b24a', goldLit: '#ffe08a',
    caseOrange: '#a8562a', carBlue: '#2a56b8', carLit: '#6f9ae8', foil: '#c9ced3',
    puzR: '#d8362b', puzY: '#f2c21a', puzB: '#2b62c9', tub: '#eeeadf',
    turtle: '#2a8f9c', turtleLit: '#63c5c9',
    boxGreen: '#c8d3a4', boxGreenDark: '#7d8c5a', boxRed: '#c8382c', boxYellow: '#e8c530',
    robotTin: '#3f9a94', robotTinLit: '#7fd0c4', robotTinDark: '#236660',
    robot: '#e8e8e4', robotShade: '#aeb1b3', robotRed: '#c8423a', robotDark: '#3c4047', lens: '#16181c', lensLit: '#7fe0ff',
    helmet: '#a9aaa6', sheet: '#d8d6cf', pileGreen: '#2f4a35', pilePink: '#d9a3ac', pack: '#1f1e22',
    /* Frank, already dimmed toward the wall: he is BEHIND the lane */
    bone: '#fbf7e8', boneShade: '#bdb18c', boneEdge: '#3a2a18', hat: '#ffd21e', hatShade: '#d9a514',
    coat: '#f4ecd2', coatShade: '#c4b48a', lining: '#5a4a34',
    /* the thrown things: full white, hard-edged */
    hangRed: '#e8382c', hangRedShade: '#a81f1a', hangRedLit: '#ff8a70',
    flyBone: '#fbf6e4', flyShade: '#c9bf9c', hardHat: J.hardHat, hardHatLit: '#fff07a', hardHatDark: '#c79a10',
    /* the gifts */
    patch: '#e2452a', patchLit: '#ffb347', patchHi: '#ffe08a', patchDark: '#7e1f12',
    shrunk: '#5fbf4a', shrunkLit: '#a8e87a', shrunkDark: '#2f7a2c',
    spin: '#a05bd6', spinLit: '#d7a8ff', spinDark: '#5a2b86',
    lifeJade: '#5fae9a', lifePale: '#93d8bd', lifeDark: '#2f6f62',
    /* the telegraphs */
    dot: '#ffffff', dotDim: '#ffffff', safe: '#fffbe0', mark: '#ffe08a', markHot: '#ff7a3c',
    sock: '#eeeeea', sockShade: '#b9b9b2', sockStripe: '#d8362b',
    void: '#1a140c'
  };

  /* FX: the engine's particles and its heat, in this closet's colours. */
  var FX = { motes: Jungle.AIR.motes, motesHi: Jungle.AIR.motesHi,
             puff: '#f1ead2', puffHi: '#ffffff',
             ground: P.carpet, groundHi: P.carpetLit,
             splat: '#e8e2cc', splatHi: '#ffffff',
             hot: '#f0722c', hotMid: '#ffb347', hotHi: '#ffe08a',
             heat: '#f0722c', heatEdge: '#b84d12',
             glowCore: '255,224,138', glowEdge: '240,114,44' };

  var WARN = {
    ceil:    ['▲ THE RAIL ▲', 'IT ENDS THE RUN'],
    drop:    ['▼ LOOSE THINGS ▼', 'BLOCKS, SOCKS, A HANGER'],
    hangers: ['RED HANGERS COME BACK', 'FLY INSIDE THE LOOP'],
    frank:   ['FRANK', 'HE WAS IN THE CLOSET'],
    duet:    ['DUET', 'TWO ON ONE LOOP'],
    ribs:    ['RIBS', 'KEEP OFF THE DOTTED LINES'],
    skull:   ['HEADS UP', 'HIS. ALONG THE FLOOR'],
    fall:    ['▲ FALL APART ▲', 'STAND ON THE MISSING BEAT'],
    encore:  ['ENCORE!', 'TWO AT A TIME NOW']
  };

  var PREVIEW = { back: P.wall, backAlt: P.wallDim, seam: P.outline,
                  beam: P.bin, beamDark: P.binShade, beamLight: P.binLit,
                  ground: P.carpet, groundDark: P.carpetDark, groundHi: P.carpetLit,
                  spike: P.hanger, spikeHi: '#ffffff', air: P.wallLit, gloom: P.void };

  var END_MIN = Jungle.END_MIN;
  var CEIL_KILLS = true;
  var BOON_NAME = 'TURTLE';
  var GOLD_NAME = 'FEDORA';
  var DROP_GRAV = 170;           /* a puzzle block off a wire shelf: the Kitchen's steel is 150 */
  var SPLAT_TIME = 1.3;

  var T = {};                    /* baked tiles and sprites */
  var view = { run: null, force: null };   /* this frame's run, for the draws that are not handed one */

  /* ============================================================ helpers */

  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function hexRGB(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, k) {
    var A = hexRGB(a), B = hexRGB(b);
    var v = (Math.round(A[0] + (B[0] - A[0]) * k) << 16) | (Math.round(A[1] + (B[1] - A[1]) * k) << 8) |
            Math.round(A[2] + (B[2] - A[2]) * k);
    return '#' + ('000000' + v.toString(16)).slice(-6);
  }
  /* a filled box with a one-pixel line round it */
  function boxed(c, x, y, w, h, fill, line) {
    rect(c, x, y, w, h, line); rect(c, x + 1, y + 1, w - 2, h - 2, fill);
  }
  /* a line of square dots, `th` thick: every bone, wire and hanger arm */
  function pline(c, x0, y0, x1, y1, th, col) {
    var dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    var o = Math.floor(th / 2);
    c.fillStyle = col;
    for (var i = 0; i <= n; i++) c.fillRect(Math.round(x0 + dx * i / n) - o, Math.round(y0 + dy * i / n) - o, th, th);
  }
  /* a filled ellipse and its ring, in whole rows */
  function oval(c, cx, cy, rx, ry, col) {
    c.fillStyle = col;
    for (var y = -ry; y <= ry; y++) {
      var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01))));
      if (w > 0 || y === 0) c.fillRect(cx - w, cy + y, w * 2 + 1, 1);
    }
  }
  /* turn a little master picture through N frames, nearest-neighbour, at
     bake time (nothing is ever ctx.rotate'd while the game runs) */
  function bakeRot(master, N) {
    var w = master.w, h = master.h, S = Math.ceil(Math.sqrt(w * w + h * h)) + 2;
    if (S % 2 === 0) S++;
    var src = master.ctx.getImageData(0, 0, w, h).data, out = [];
    for (var f = 0; f < N; f++) {
      var t = makeCanvas(S, S), img = t.ctx.createImageData(S, S), d = img.data;
      var a = f * TAU / N, ca = Math.cos(a), sa = Math.sin(a), h2 = (S - 1) / 2;
      for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) {
        var u = x - h2, v = y - h2;
        var sx = Math.round(u * ca + v * sa + (w - 1) / 2), sy = Math.round(-u * sa + v * ca + (h - 1) / 2);
        if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
        var si = (sy * w + sx) * 4, di = (y * S + x) * 4;
        d[di] = src[si]; d[di + 1] = src[si + 1]; d[di + 2] = src[si + 2]; d[di + 3] = src[si + 3];
      }
      t.ctx.putImageData(img, 0, 0);
      out.push(t);
    }
    return out;
  }
  function frameOf(spin, N) { return Math.round(wrap(spin, TAU) / (TAU / N)) % N; }
  /* a dark line all round whatever is painted on a sheet */
  function outlined(t, col) {
    var o = makeCanvas(t.w, t.h), c = o.ctx;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { c.drawImage(t.canvas, d[0], d[1]); });
    c.globalCompositeOperation = 'source-in';
    rect(c, 0, 0, t.w, t.h, col);
    c.globalCompositeOperation = 'source-over';
    c.drawImage(t.canvas, 0, 0);
    return o;
  }
  /* a column of a texture that starts at its top row and is cut at the far end */
  function colDown(ctx, tile, x, y, h) {
    var th = tile.height, d = 0;
    while (d < h) { var s = Math.min(th, h - d); ctx.drawImage(tile, 0, 0, tile.width, s, x, y + d, tile.width, s); d += s; }
  }

  /* ============================================================ THE ROOM

     THE WALL (0.45): the closet's cream-yellow knockdown texture, a touch
     warmer and brighter up by the light and dimmer toward the carpet, and
     nothing else: every shadow in the closet is baked with the thing that
     throws it, on the shelving's sheet. */
  var WALL_W = 320, WALL_PAR = 0.45;
  function bakeWall() {
    var t = makeCanvas(WALL_W, LANE), c = t.ctx, r = mulberry32(65001), i, y;
    rect(c, 0, 0, WALL_W, LANE, P.wall);
    for (y = 0; y < LANE; y++) {
      var k = y / LANE;
      if (k < 0.4) rect(c, 0, y, WALL_W, 1, rgba(P.wallLit, 0.5 * (1 - k / 0.4)));
      else rect(c, 0, y, WALL_W, 1, rgba(P.wallDeep, 0.22 * ease((k - 0.4) / 0.6)));
    }
    /* knockdown: flat little islands of plaster, lit on top, shaded under */
    for (i = 0; i < 300; i++) {
      var x = (r() * WALL_W) | 0, yy = (r() * LANE) | 0, w = 3 + ((r() * 7) | 0), h = 1 + ((r() * 3) | 0);
      for (var xo = -WALL_W; xo <= 0; xo += WALL_W) {
        rect(c, x + xo, yy, w, h, rgba(P.wallLit, 0.30));
        rect(c, x + xo + 1, yy + h, w, 1, rgba(P.wallDeep, 0.14));
      }
    }
    for (i = 0; i < 260; i++) rect(c, (r() * WALL_W) | 0, (r() * LANE) | 0, 1 + ((r() * 2) | 0), 1, rgba(P.wallDeep, 0.13));
    return t;
  }

  /* a wire shelf seen from the front: its lip (two wires and the ticks
     between), its braces, and the striped shadow it lays on the wall */
  function wireShelf(c, x0, x1, y, braces) {
    var x, i;
    /* (a soft band, as in the photographs: the ticks that used to stand
       in it were a picket fence at the game's size) */
    for (i = 0; i < 14; i++) rect(c, x0 + 2, y + 5 + i, x1 - x0 - 2, 1, rgba(P.shadow, 0.24 * (1 - i / 14)));
    for (i = 0; i < braces.length; i++) {
      var bx = braces[i];
      pline(c, bx, y + 4, bx, y + 24, 2, P.wire);
      pline(c, bx + 16, y + 5, bx + 1, y + 23, 1, P.wireShade);
      rect(c, bx + 1, y + 4, 1, 21, P.wireShade);
    }
    rect(c, x0, y, x1 - x0, 1, P.wireLit);
    rect(c, x0, y + 1, x1 - x0, 1, P.wireShade);
    for (x = x0 + 1; x < x1; x += 3) rect(c, x, y + 2, 1, 2, P.wire);
    rect(c, x0, y + 4, x1 - x0, 1, P.wire);
  }
  /* a white plastic hanger hanging still, small and far: harmless dressing */
  function farHanger(c, x, y, col) {
    pline(c, x, y, x, y + 4, 1, col);
    pline(c, x, y + 4, x - 9, y + 11, 1, col); pline(c, x, y + 4, x + 9, y + 11, 1, col);
    rect(c, x - 9, y + 12, 19, 1, col);
  }
  /* a fabric cube bin, face on: soft, a little bowed, linen, with an oval
     finger hole */
  function farBin(c, x, y, w, h, pale) {
    var body = pale ? P.binPale : P.bin, shade = pale ? P.binPaleShade : P.binShade;
    rect(c, x + 1, y, w - 2, h, body); rect(c, x, y + 2, w, h - 4, body);
    for (var j = 0; j < h; j += 2) for (var i = (j % 4 ? 1 : 2); i < w - 1; i += 3) rect(c, x + i, y + j, 1, 1, shade);
    rect(c, x + 1, y, w - 2, 2, P.binLit); rect(c, x, y + 2, 1, h - 4, shade); rect(c, x + w - 1, y + 2, 1, h - 4, shade);
    rect(c, x + 1, y + h - 1, w - 2, 1, shade);
    oval(c, x + (w >> 1), y + 8, 5, 2, P.binSlot);
  }

  /* one garment on the far rail, EDGE-ON, as the row really hangs
     (IMG_0757, 0760): shoulder to shoulder, no wall between one and the
     next, each on a chunky white hanger whose hook stands over the rod
     and whose shoulder shows white along the top of the cloth. Flat cloth
     with one lit edge and one shaded side - a row of thin speckled sticks
     read as a barcode at the game's size - and a dark line down its left
     where it tucks behind its neighbour. */
  function garment(c, x, w, y0, y1, body, shade, pat) {
    var m = x + (w >> 1), edge = mix(body, P.outline, 0.55);
    rect(c, m, y0 - 8, 2, 7, P.hanger); rect(c, m - 2, y0 - 9, 4, 1, P.hanger); rect(c, m - 2, y0 - 8, 1, 2, P.hanger);
    rect(c, m + 1, y0 - 7, 1, 6, P.hangerShade);
    rect(c, x + 3, y0 - 1, w - 6, 1, P.hanger); rect(c, x + 1, y0, w - 2, 1, P.hanger);
    rect(c, x + 1, y0 + 1, w - 2, 1, body); rect(c, x, y0 + 2, w, y1 - y0 - 2, body);
    rect(c, x + 1, y0 + 2, 2, y1 - y0 - 4, mix(body, '#ffffff', 0.16));
    rect(c, x + w - 3, y0 + 2, 3, y1 - y0 - 2, shade);
    rect(c, x, y1 - 2, w, 2, shade);
    if (pat) pat(c, x, w, y0 + 4, y1);
    rect(c, x, y0 + 2, 1, y1 - y0 - 2, edge); rect(c, x, y1 - 1, w, 1, edge);
  }

  /* THE SHELVING AND EVERYTHING ON IT (0.70), the closet unrolled: the
     back wall is x 0..270 of the sheet, the side wall the rest. Painted in
     screen rows (the sheet is the lane, so row 0 here is CEIL). Then the
     whole sheet is washed a fifth of the way to the wall: it is behind the
     lane, and nothing in the lane is. */
  var BACK_W = 640, BACK_PAR = 0.70, CORNER = 270;
  var ROBOT_X = 362;                           /* the toy robot's place along the side wall's shelf */
  var ROBOT_LAMPS = [[359, 50], [367, 53]];    /* its two lamps, on the sheet (screen rows) */
  function bakeThings() {
    var t = makeCanvas(BACK_W, LANE), c = t.ctx, i, x, y;
    c.save(); c.translate(0, -CEIL);

    /* the two corners of the closet: a soft upright shade */
    for (i = 0; i < 6; i++) {
      rect(c, CORNER - 3 + i, CEIL, 1, LANE, rgba(P.wallDeep, 0.30 - 0.05 * Math.abs(i - 2.5)));
      rect(c, wrap(-3 + i, BACK_W), CEIL, 1, LANE, rgba(P.wallDeep, 0.30 - 0.05 * Math.abs(i - 2.5)));
    }

    /* ---------------- THE BACK WALL: the high shelf */
    var SY = 72;
    /* the bowl's round shadow, striped by the wires over it (IMG_0758) */
    oval(c, 112, SY + 21, 14, 12, rgba(P.shadow, 0.17));
    for (x = 101; x < 126; x += 5) rect(c, x, SY + 12, 1, 20, rgba(P.wallLit, 0.20));
    wireShelf(c, 8, 262, SY, [26, 140, 244]);
    /* a white box behind, the blue box lying on it tipped */
    boxed(c, 62, SY - 24, 26, 10, P.enamelWhite, P.wireShade);
    rect(c, 64, SY - 22, 8, 6, P.boxBlue);
    boxed(c, 56, SY - 15, 46, 15, P.boxBlue, mix(P.boxBlue, P.black, 0.5));
    rect(c, 58, SY - 13, 42, 3, P.boxBlueLit);
    rect(c, 84, SY - 8, 14, 6, P.enamelWhite); rect(c, 86, SY - 6, 10, 2, P.boxBlue);
    rect(c, 58, SY - 3, 42, 1, mix(P.boxBlue, P.black, 0.3));
    /* the red enamel bowl, white band, loop handle */
    oval(c, 124, SY - 9, 15, 8, mix(P.enamel, P.black, 0.35));
    oval(c, 124, SY - 10, 14, 7, P.enamel);
    rect(c, 112, SY - 14, 24, 2, P.enamelWhite);
    rect(c, 113, SY - 9, 10, 2, P.enamelLit);
    rect(c, 111, SY - 3, 26, 2, P.enamelWhite);
    pline(c, 139, SY - 10, 145, SY - 10, 2, P.enamel); pline(c, 145, SY - 10, 145, SY - 5, 2, P.enamel);
    pline(c, 145, SY - 5, 139, SY - 5, 2, P.enamel);
    /* the black-and-white box, its words gone */
    boxed(c, 196, SY - 24, 52, 24, P.enamelWhite, P.blackLit);
    oval(c, 208, SY - 15, 6, 4, P.black); oval(c, 226, SY - 8, 8, 4, P.black); oval(c, 240, SY - 19, 4, 3, P.black);
    rect(c, 197, SY - 24, 50, 3, P.black);
    /* three spare hangers hooked on the wire, and the cap under them */
    for (i = 0; i < 3; i++) farHanger(c, 40 + i * 7, SY + 4, i === 1 ? P.hangerShade : P.hanger);
    /* (a cap, hung by its strap, side-on: the crown, its button, the peak
       out to one side - IMG_0758) */
    rect(c, 62, SY + 17, 1, 8, P.black);
    oval(c, 63, SY + 31, 8, 7, P.black); rect(c, 55, SY + 32, 17, 6, P.black);
    rect(c, 62, SY + 23, 3, 1, P.blackLit); rect(c, 59, SY + 26, 1, 10, P.blackLit); rect(c, 66, SY + 26, 1, 10, P.blackLit);
    rect(c, 56, SY + 36, 15, 2, P.blackLit);
    rect(c, 70, SY + 36, 10, 2, P.black); rect(c, 72, SY + 38, 8, 1, P.blackLit);
    /* the dry-cleaner's bunch on the next wire along, their paper covers blank */
    for (i = 0; i < 4; i++) farHanger(c, 196 + i * 6, SY + 4, i % 2 ? P.hangerShade : P.hanger);
    rect(c, 190, SY + 13, 28, 12, '#f4f2ea'); rect(c, 190, SY + 24, 28, 1, P.hamperShade); rect(c, 194, SY + 17, 14, 1, P.enamel);

    /* ---------------- the cube unit, wood-look, two by three */
    var UX = 124, UY = 138, UW = 86;
    /* (weathered grey-brown, as it is: round 1 had it near black) */
    rect(c, UX, UY, UW, FLOOR - UY, mix(P.wood, P.woodDark, 0.45));
    rect(c, UX - 2, UY, UW + 4, 4, P.wood); rect(c, UX - 2, UY, UW + 4, 1, P.woodLit);
    for (i = 0; i < 16; i++) rect(c, UX + (hash(i * 5 + 3) % (UW - 8)), UY + 1 + (i % 3), 5 + (hash(i) % 6), 1, P.woodGrain);
    for (var row = 0; row < 3; row++) for (var col = 0; col < 2; col++) {
      var qx = UX + 4 + col * 41, qy = UY + 6 + row * 33;
      rect(c, qx, qy, 37, 29, mix(P.woodDark, P.black, 0.32));
      rect(c, qx, qy, 37, 3, mix(P.woodDark, P.black, 0.5));
      rect(c, qx - 1, qy + 29, 39, 2, P.wood); rect(c, qx - 1, qy + 29, 39, 1, P.woodGrain);
      if (row === 0 && col === 0) farBin(c, qx + 1, qy + 2, 35, 27, true);
      else if (row === 0 && col === 1) {
        /* the clear tub, the orange folder, and the beaded turtle in front */
        rect(c, qx + 22, qy + 9, 11, 20, '#e8892c'); rect(c, qx + 22, qy + 9, 11, 1, '#f4a54a');
        boxed(c, qx + 5, qy + 10, 20, 13, P.tub, P.binPaleShade); rect(c, qx + 4, qy + 9, 22, 2, P.wireLit);
        rect(c, qx + 8, qy + 4, 12, 6, rgba('#ffffff', 0.35));
        oval(c, qx + 9, qy + 26, 5, 2, P.turtle); rect(c, qx + 7, qy + 25, 4, 1, P.turtleLit);
        rect(c, qx + 14, qy + 26, 3, 2, '#d8c98a'); rect(c, qx + 3, qy + 27, 2, 1, '#d8c98a');
      }
      else if (row === 1 && col === 0) { boxed(c, qx + 4, qy + 5, 28, 24, P.robotShade, P.robotDark); rect(c, qx + 6, qy + 7, 24, 2, P.robot); }
      else if (row === 1 && col === 1) farBin(c, qx + 1, qy + 2, 35, 27, false);
      else if (row === 2 && col === 1) { boxed(c, qx + 3, qy + 12, 30, 17, '#d8642c', '#8a3a18'); rect(c, qx + 5, qy + 14, 26, 3, '#f08a4a'); }
      else { oval(c, qx + 16, qy + 22, 12, 7, P.pack); rect(c, qx + 8, qy + 16, 14, 3, P.blackLit); }
    }
    for (i = 0; i < 3; i++) rect(c, UX + [0, 41, 82][i], UY + 4, 4, FLOOR - UY - 4, P.wood);
    rect(c, UX + 1, UY + 4, 1, FLOOR - UY - 4, P.woodLit);

    /* on top of it: the box set, the car, the foil, the boxed set, the puzzle */
    var TY = UY;      /* things stand on row TY - 1 */
    boxed(c, UX + 4, TY - 28, 27, 28, P.caseOrange, mix(P.caseOrange, P.black, 0.5));
    for (i = 0; i < 4; i++) {
      rect(c, UX + 6 + i * 6, TY - 26, 5, 25, P.black);
      rect(c, UX + 8 + i * 6, TY - 23, 1, 7, P.gold); rect(c, UX + 8 + i * 6, TY - 12, 1, 3, P.gold);
      rect(c, UX + 7 + i * 6, TY - 5, 3, 2, P.gold);
    }
    /* the blue toy car on its clear wheels */
    oval(c, UX + 38, TY - 4, 3, 3, P.foil); oval(c, UX + 50, TY - 4, 3, 3, P.foil);
    rect(c, UX + 35, TY - 12, 18, 7, P.carBlue); rect(c, UX + 39, TY - 15, 10, 4, P.carBlue);
    rect(c, UX + 40, TY - 14, 8, 2, P.black); rect(c, UX + 36, TY - 11, 16, 1, P.carLit);
    rect(c, UX + 44, TY - 20, 1, 5, P.black);
    /* the bag in foil */
    oval(c, UX + 60, TY - 5, 5, 5, P.foil); rect(c, UX + 57, TY - 8, 3, 2, '#ffffff'); rect(c, UX + 62, TY - 4, 2, 2, mix(P.foil, P.black, 0.3));
    /* the boxed set, re-lettered (50 wide, so its name has room) */
    boxed(c, UX + 52, TY - 34, 50, 26, '#5b5f73', '#3d4050');
    oval(c, UX + 66, TY - 22, 7, 6, '#9aa66a'); rect(c, UX + 64, TY - 24, 3, 3, '#f0a030');
    pline(c, UX + 72, TY - 22, UX + 88, TY - 28, 1, '#9aa66a'); pline(c, UX + 72, TY - 20, UX + 90, TY - 16, 1, '#9aa66a');
    rect(c, UX + 53, TY - 33, 9, 5, P.enamel);
    rect(c, UX + 53, TY - 18, 48, 9, P.black);
    Font.draw(c, 'DOODBRIK', UX + 77, TY - 17, { scale: 1, colour: P.gold, align: 'center' });
    /* the brick puzzle in its black tray, leaning on the box */
    boxed(c, UX + 58, TY - 7, 32, 7, P.black, P.blackLit);
    var PZ = [P.puzB, P.puzY, P.puzR, P.puzR, P.puzY, P.puzB];
    for (i = 0; i < 6; i++) { rect(c, UX + 60 + i * 5, TY - 6, 4, 4, PZ[i]); rect(c, UX + 60 + i * 5, TY - 6, 4, 1, rgba('#ffffff', 0.4)); }

    /* ---------------- the hamper, what is on it, and the backpack */
    var HX = 24, HY = 186;
    boxed(c, HX - 2, HY - 26, 40, 26, '#b9bcc0', '#8b8f95');            /* the grey patterned bin */
    for (i = 0; i < 6; i++) pline(c, HX + i * 7, HY - 24, HX + i * 7 + 5, HY - 2, 1, '#cfd2d6');
    oval(c, HX + 30, HY - 16, 2, 2, P.binSlot);
    rect(c, HX - 6, HY, 78, FLOOR - HY, P.hamper);
    rect(c, HX - 8, HY, 82, 5, P.hamper); rect(c, HX - 8, HY + 5, 82, 1, P.hamperShade);
    rect(c, HX - 8, HY, 82, 1, '#ffffff'); rect(c, HX + 66, HY + 6, 6, FLOOR - HY - 6, P.hamperShade);
    rect(c, HX + 2, HY + 14, 56, 1, P.hamperShade);
    rect(c, HX - 6, HY + 6, 1, FLOOR - HY - 6, P.hamperShade);
    /* the black strap loop hanging over its lid's lip (IMG_0762) */
    rect(c, HX + 22, HY + 4, 1, 6, P.black); rect(c, HX + 27, HY + 4, 1, 6, P.black); rect(c, HX + 22, HY + 10, 6, 1, P.black);
    oval(c, HX + 20, HY - 7, 20, 7, P.sheet); oval(c, HX + 10, HY - 9, 9, 6, '#e6e4de');   /* folded sheets */
    for (i = 0; i < 5; i++) rect(c, HX + 6 + i * 7, HY - 6 + (i % 2), 5, 1, '#bdbbb4');
    oval(c, HX + 52, HY - 8, 16, 8, P.pileGreen); rect(c, HX + 40, HY - 3, 30, 3, P.pilePink);
    rect(c, HX + 44, HY - 12, 12, 2, mix(P.pileGreen, '#ffffff', 0.18));
    /* the black roller bag with its silver handle, and the backpack by it */
    /* (the bag's handle stands up out of it; the backpack is black, with
       its grab loop and a pocket - IMG_0757, bottom right) */
    rect(c, 227, FLOOR - 44, 2, 14, P.foil); rect(c, 237, FLOOR - 44, 2, 14, P.foil); rect(c, 226, FLOOR - 46, 14, 3, P.black);
    rect(c, 227, FLOOR - 45, 12, 1, P.blackLit);
    rect(c, 221, FLOOR - 31, 24, 31, P.black); rect(c, 220, FLOOR - 29, 26, 27, P.black);
    rect(c, 221, FLOOR - 30, 24, 28, P.pack); rect(c, 222, FLOOR - 30, 22, 2, P.blackLit);
    rect(c, 224, FLOOR - 22, 18, 1, P.blackLit); rect(c, 224, FLOOR - 22, 1, 14, P.blackLit); rect(c, 241, FLOOR - 22, 1, 14, P.blackLit); rect(c, 224, FLOOR - 9, 18, 1, P.blackLit);
    rect(c, 222, FLOOR - 2, 5, 2, P.black); rect(c, 239, FLOOR - 2, 5, 2, P.black);
    oval(c, 257, FLOOR - 12, 9, 12, P.black); oval(c, 257, FLOOR - 12, 8, 11, P.pack);
    rect(c, 254, FLOOR - 27, 1, 4, P.black); rect(c, 259, FLOOR - 27, 1, 4, P.black); rect(c, 254, FLOOR - 28, 6, 1, P.black);
    rect(c, 252, FLOOR - 19, 10, 1, P.blackLit); oval(c, 257, FLOOR - 7, 5, 4, P.black); rect(c, 253, FLOOR - 10, 9, 1, P.blackLit);

    /* ---------------- THE SIDE WALL: its shelf, and what stands on it */
    var ZY = 92;
    wireShelf(c, CORNER + 14, BACK_W - 12, ZY, [CORNER + 30, CORNER + 150, CORNER + 262, CORNER + 340]);
    /* the grey bowl of a helmet */
    oval(c, 312, ZY - 9, 19, 9, P.helmet); rect(c, 294, ZY - 16, 37, 3, mix(P.helmet, '#ffffff', 0.4));
    rect(c, 298, ZY - 6, 16, 2, P.robotRed); rect(c, 294, ZY - 2, 37, 2, mix(P.helmet, P.black, 0.3));
    /* THE TOY ROBOT, as it really stands on his shelf (IMG_0759, 0760): a
       wide drum of a body under a wide dome, the whole of it TILTED BACK
       on two blue side legs and a little wheeled foot in the middle, with
       a brown claw arm standing up out of the dome. Nobody's name or mark
       on it. The drum and dome are worked out upright, (u across, v up the
       axis), and laid down turned; the legs and the arm are drawn square.
       Its two lamps are ROBOT_LAMPS: they blink the count-in. */
    var RX = ROBOT_X, RB = '#2f55b0', RBl = '#5f86dc', RBd = '#1d3572', RBr = '#b0683c', RBrL = '#d08c58';
    var RPX = RX - 6, RPY = ZY - 12, RCA = Math.cos(0.30), RSA = Math.sin(0.30);
    var robotAt = function (u, v) {
      var k, col;
      if (v < 0) {                                   /* the underside, seen from below */
        if (u * u / 256 + v * v / 25 > 1) return null;
        return ((u + 2) * (u + 2) / 80 + (v + 1) * (v + 1) / 6 <= 1) ? P.robotDark : '#a3a6a8';
      }
      if (v < 22) {                                  /* the drum */
        if (Math.abs(u) > (v < 5 ? 16 : 15)) return null;
        col = u <= -12 ? '#ffffff' : u >= 11 ? P.robotShade : P.robot;
        if (v < 5) return u >= 12 ? P.robotShade : '#f6f6f3';          /* the skirt */
        if (v === 5 || v === 21) return P.robotShade;
        if (v >= 9 && v <= 13 && u >= -14 && u <= -5) return '#9da1a4';  /* the grey band */
        if (v >= 7 && v <= 14 && u >= 0 && u <= 7) {                  /* the vent and its two cans */
          if (v === 7 || v === 14 || u === 0 || u === 7) return P.robotDark;
          return (u === 3 || u === 4) ? P.robotDark : (v === 13 ? '#ffffff' : '#c3c7ca');
        }
        if (v >= 7 && v <= 16 && (u === -3 || u === 9)) return P.robotShade;   /* panel lines */
                if (v >= 18 && v <= 19 && u >= -10 && u <= 5) return ((u >= -8 && u <= -5) || (u >= -2 && u <= 3)) ? RBr : P.robotDark;
        return col;
      }
      k = v - 22;                                    /* the dome: a white rim, the band, a silver crown */
      if (u * u / 240 + k * k / 240 > 1) return null;
      if (k >= 14 && u >= -2 && u <= 2) return P.robotDark;
      if (k >= 4 && k <= 9) {                        /* the black band and its red panels */
        if (u >= -10 && u <= -1) return P.robotRed;
        if (u >= 6 && u <= 10 && k <= 8) return P.robotRed;
        return P.robotDark;
      }
      if (k === 10 && u >= -8 && u <= -2) return '#e8776c';
      if (k >= 10) return u <= -4 ? '#d4d6d6' : u >= 6 ? '#8f9396' : P.robotShade;
      return u <= -9 ? '#ffffff' : u >= 9 ? P.robotShade : P.robot;
    };
    /* the far leg's foot, behind everything, and a sliver of its shoulder */
    rect(c, RX - 20, ZY - 5, 13, 5, RBd); rect(c, RX - 20, ZY - 5, 13, 1, RB);
    rect(c, RX - 20, ZY - 24, 3, 8, RBd);
    /* the claw arm, up out of the dome behind it: an elbow, a forearm, two fingers */
    pline(c, RX + 19, ZY - 38, RX + 14, ZY - 49, 2, RBr); pline(c, RX + 18, ZY - 38, RX + 13, ZY - 49, 1, RBrL);
    rect(c, RX + 17, ZY - 40, 4, 4, RBr); rect(c, RX + 18, ZY - 39, 2, 2, RBrL);
    rect(c, RX + 10, ZY - 53, 2, 5, RBr); rect(c, RX + 14, ZY - 53, 2, 4, RBr); rect(c, RX + 12, ZY - 50, 2, 2, RBr);
    rect(c, RX + 10, ZY - 53, 1, 1, RBrL); rect(c, RX + 14, ZY - 53, 1, 1, RBrL);
    /* the drum and the dome, turned */
    var RG = [], gx, gy, gu, gv, gc;
    for (gy = -44; gy <= 12; gy++) for (gx = -24; gx <= 26; gx++) {
      gu = Math.round(gx * RCA + gy * RSA); gv = Math.round(gx * RSA - gy * RCA);
      RG[(gy + 44) * 51 + gx + 24] = robotAt(gu, gv);
    }
    for (gy = -44; gy <= 12; gy++) for (gx = -24; gx <= 26; gx++) {
      gc = RG[(gy + 44) * 51 + gx + 24]; if (!gc) continue;
      if (!(gx > -24 && RG[(gy + 44) * 51 + gx + 23]) || !(gx < 26 && RG[(gy + 44) * 51 + gx + 25]) ||
          !(gy > -44 && RG[(gy + 43) * 51 + gx + 24]) || !(gy < 12 && RG[(gy + 45) * 51 + gx + 24])) gc = mix(gc, P.robotDark, 0.42);
      rect(c, RPX + gx, RPY + gy, 1, 1, gc);
    }
    /* the two lamps on the dome's band: an eye in the red, a pale one by it */
    rect(c, ROBOT_LAMPS[0][0] - 1, ROBOT_LAMPS[0][1] - 1, 3, 3, P.lens); rect(c, ROBOT_LAMPS[0][0] - 1, ROBOT_LAMPS[0][1] - 1, 1, 1, '#5a6068');
    rect(c, ROBOT_LAMPS[1][0] - 1, ROBOT_LAMPS[1][1] - 1, 3, 3, '#f0c4c8');
    /* the middle foot: a grey bracket down from the underside, and its wheel */
    rect(c, RX - 13, ZY - 9, 9, 3, '#7b8085'); rect(c, RX - 12, ZY - 6, 7, 3, '#8f9396'); rect(c, RX - 13, ZY - 9, 9, 1, P.robotDark);
    oval(c, RX - 9, ZY - 3, 3, 3, P.robotDark); rect(c, RX - 9, ZY - 3, 1, 1, P.robotShade);
    /* the near leg: a grey shoulder with its blue boss, a blue shin with a
       silver rod beside it, and the long blue foot flat on the wires */
    rect(c, RX + 12, ZY - 31, 8, 27, RB); rect(c, RX + 12, ZY - 31, 2, 27, RBl); rect(c, RX + 19, ZY - 31, 1, 27, RBd);
    rect(c, RX + 13, ZY - 33, 6, 2, RB);
    rect(c, RX + 14, ZY - 31, 5, 8, P.robotShade); rect(c, RX + 15, ZY - 28, 3, 3, RB); rect(c, RX + 16, ZY - 27, 1, 1, RBd);
    rect(c, RX + 13, ZY - 19, 2, 13, '#c3c7ca'); rect(c, RX + 16, ZY - 17, 3, 1, RBd); rect(c, RX + 16, ZY - 13, 3, 1, RBd);
    rect(c, RX + 7, ZY - 7, 16, 7, RB); rect(c, RX + 7, ZY - 7, 16, 1, RBl); rect(c, RX + 7, ZY - 1, 16, 1, RBd); rect(c, RX + 22, ZY - 7, 1, 7, RBd);
    /* the pale green box, leaning; the red-and-yellow box; the blue art box */
    boxed(c, 386, ZY - 42, 26, 42, P.boxGreen, P.boxGreenDark);
    boxed(c, 389, ZY - 39, 20, 36, P.boxGreen, P.boxGreenDark);
    oval(c, 399, ZY - 14, 6, 5, P.boxGreenDark); rect(c, 392, ZY - 35, 14, 2, P.boxGreenDark); rect(c, 392, ZY - 31, 14, 2, P.boxGreenDark);
    boxed(c, 416, ZY - 24, 30, 24, P.boxRed, mix(P.boxRed, P.black, 0.5));
    rect(c, 438, ZY - 23, 7, 22, P.boxYellow); oval(c, 426, ZY - 12, 6, 7, P.enamelWhite);
    boxed(c, 450, ZY - 36, 52, 36, P.boxBlueLit, P.boxBlue);
    rect(c, 451, ZY - 35, 50, 18, P.enamelWhite);
    Font.draw(c, 'FLAPPING', 476, ZY - 34, { scale: 1, colour: P.boxBlue, align: 'center' });
    Font.draw(c, 'IN ART', 476, ZY - 26, { scale: 1, colour: P.boxBlue, align: 'center' });
    for (i = 0; i < 9; i++) oval(c, 456 + i * 5, ZY - 9 - (hash(i * 3) % 6), 4, 3, i % 2 ? '#ffffff' : '#9fc0ee');
    /* the black box with the gold print, the speaker, the white bowl */
    boxed(c, 508, ZY - 27, 40, 27, P.black, P.blackLit);
    oval(c, 534, ZY - 11, 7, 7, P.gold); oval(c, 534, ZY - 11, 4, 4, P.black); rect(c, 512, ZY - 22, 14, 2, P.gold);
    rect(c, 513, ZY - 12, 10, 6, P.gold); rect(c, 515, ZY - 10, 6, 2, P.black);
    boxed(c, 554, ZY - 8, 36, 8, P.black, P.blackLit); rect(c, 560, ZY - 11, 20, 3, P.blackLit);
    oval(c, 608, ZY - 6, 12, 6, P.enamelWhite); rect(c, 596, ZY - 11, 25, 2, '#ffffff'); rect(c, 600, ZY - 2, 17, 2, P.hamperShade);

    /* the rail under it, and the garments EDGE-ON: the real row, first to last */
    var RY = ZY + 10;
    rect(c, CORNER + 18, RY, BACK_W - CORNER - 34, 2, P.wire); rect(c, CORNER + 18, RY + 2, BACK_W - CORNER - 34, 1, P.wireShade);
    /* THE ROW, ONCE, as it hangs in the photographs, first to last: the
       lime strap; the shirt with the snowmen on it, broad, the first thing
       anyone sees in this closet; the navy blazer; two white shirts; the
       grey marl; the olive; the cream fleece; the maroon; two greys; and
       the black quilted jacket, the longest. Then the rail's great bunch
       of EMPTY white hangers (IMG_0759), the pale garment bag, and the
       last dark coats in the corner. No garment is here twice. */
    var snowPat = function (cc, sx, w, y0, y1) {
      for (var yy = y0 + 2, n = 0; yy < y1 - 9; yy += 9, n++) {
        for (var xx = sx + 3 + (n % 2) * 6; xx < sx + w - 7; xx += 12) {
          oval(cc, xx + 2, yy + 3, 2, 2, P.snowShade); oval(cc, xx + 3, yy + 2, 2, 2, P.snowShade);
          oval(cc, xx + 2, yy + 2, 2, 2, P.snowman); rect(cc, xx + 1, yy + 1, 1, 1, P.coal); rect(cc, xx + 3, yy + 1, 1, 1, P.coal);
          rect(cc, xx + 2, yy + 3, 4, 1, P.carrot); rect(cc, xx + 5, yy + 6, 3, 2, P.carrot);
        }
      }
    };
    var quiltPat = function (cc, sx, w, y0, y1) {
      for (var yy = y0 - 8; yy < y1 - 2; yy += 9) {
        for (var k = 0; k < w - 4; k++) {
          var ya = yy + (k >> 1), yb = yy + 9 - (k >> 1);
          if (ya > y0 && ya < y1 - 3) rect(cc, sx + 2 + k, ya, 1, 1, P.quiltLit);
          if (yb > y0 && yb < y1 - 3 && k % 2) rect(cc, sx + 2 + k, yb, 1, 1, P.quiltLit);
        }
      }
    };
    var marlPat = function (cc, sx, w, y0, y1) {       /* a few soft flecks in rows: marl, not static */
      for (var yy = y0 + 3, n = 0; yy < y1 - 4; yy += 5, n++) rect(cc, sx + 3 + ((n * 5) % Math.max(1, w - 8)), yy, 3, 1, P.marlLit);
    };
    var cuffPat = function (cc, sx, w, y0, y1) {       /* the fleece's ribbed hem */
      for (var xx = sx + 2; xx < sx + w - 3; xx += 2) rect(cc, xx, y1 - 7, 1, 5, '#c9c2a8');
    };
    var weavePat = function (cc, sx, w, y0, y1) {      /* the blazer's hopsack, sparse */
      for (var yy = y0 + 2; yy < y1 - 3; yy += 4) for (var xx = sx + 3 + ((yy >> 2) % 2) * 2; xx < sx + w - 4; xx += 4) rect(cc, xx, yy, 1, 1, P.navyLit);
    };
    var W1 = '#f1efe8', W1s = '#cfcdc4', W2 = '#e9e6dc', W2s = '#c6c3b8';
    /* the lime strap with its black marks, hanging from the first hanger */
    rect(c, 290, RY + 4, 5, 104, P.strap); rect(c, 294, RY + 4, 1, 104, mix(P.strap, P.black, 0.3));
    for (i = 0; i < 4; i++) { rect(c, 291, RY + 22 + i * 24, 3, 2, P.black); rect(c, 292, RY + 25 + i * 24, 2, 1, P.black); }
    var ROW = [  /* width, bottom, body, shade, pattern */
      [26, 214, P.snow, P.snowShade, snowPat], [18, 206, P.navy, P.navyDark, weavePat],
      [14, 200, W1, W1s, null], [13, 204, W2, W2s, null],
      [16, 196, P.marl, P.marlDark, marlPat], [15, 204, P.olive, mix(P.olive, P.black, 0.35), null],
      [17, 198, '#e6dfc8', '#c4bc9f', cuffPat], [11, 192, P.maroon, mix(P.maroon, P.black, 0.4), null],
      [13, 190, '#8f918f', '#6c6e6c', null], [13, 200, '#55575c', '#3a3c40', null],
      [24, 222, P.quilt, P.quiltDark, quiltPat]
    ];
    /* hung back to front, so each tucks behind the one before it */
    var gx = 296, GX = [];
    for (i = 0; i < ROW.length; i++) { GX.push(gx); gx += ROW[i][0] - 1; }
    for (i = ROW.length - 1; i >= 0; i--) garment(c, GX[i], ROW[i][0], RY + 8, ROW[i][1], ROW[i][2], ROW[i][3], ROW[i][4]);
    /* the bunch of empty hangers: twenty-two of them, packed */
    for (i = 21; i >= 0; i--) {
      farHanger(c, gx + 12 + i * 4, RY, mix(P.wallDeep, P.shadow, 0.5));      /* each one's own shade, so white reads on cream */
      farHanger(c, gx + 12 + i * 4, RY - 1, i % 3 === 1 ? P.hangerShade : P.hanger);
    }
    /* the pale garment bag, and the last coats in the corner */
    var bx = gx + 108;
    garment(c, bx + 34, 14, RY + 8, 208, '#2b2f3a', '#1b1e26', null);
    garment(c, bx + 21, 14, RY + 8, 198, '#3f4a4c', '#2a3234', null);
    garment(c, bx, 22, RY + 8, 178, '#dcdad2', '#b9b7ae', null);
    rect(c, bx + 10, RY + 12, 1, 62, '#c9c7be');                                /* its zip */
    c.restore();

    /* behind the lane: a fifth of the way to the wall, the painted pixels only */
    c.globalCompositeOperation = 'source-atop';
    rect(c, 0, 0, BACK_W, LANE, rgba(P.wall, 0.20));
    c.globalCompositeOperation = 'source-over';
    return t;
  }

  /* THE LID: the near wire shelf and its rail, rows 0..23. What stands on
     the shelf is cut off by the top of the picture; its lip is two bright
     wires; the rail is the brightest line in the room, and the row under
     it is dark - the kill edge. The hooks of the hangers on it are part
     of the lid: they never hang into the lane. */
  var LID_W = 240;
  function bakeLid() {
    var t = makeCanvas(LID_W, CEIL), c = t.ctx, x, i;
    rect(c, 0, 0, LID_W, CEIL, mix(P.wallDim, P.wallDeep, 0.6));
    /* the wire shelf from under it: wires running back, a cross wire */
    for (x = 1; x < LID_W; x += 4) rect(c, x, 0, 1, 11, mix(P.wire, P.wallDeep, 0.45));
    rect(c, 0, 4, LID_W, 1, mix(P.wire, P.wallDeep, 0.3));
    rect(c, 0, 11, LID_W, 1, P.wireLit); rect(c, 0, 12, LID_W, 1, P.wireShade);
    for (x = 1; x < LID_W; x += 4) rect(c, x, 13, 1, 3, P.wire);
    rect(c, 0, 16, LID_W, 1, P.wire);
    rect(c, 0, 17, LID_W, 2, mix(P.wallDeep, P.black, 0.35));
    /* the braces down to the rod, every 120 */
    for (x = 30; x < LID_W; x += 120) { rect(c, x, 12, 3, 9, P.wire); rect(c, x + 2, 12, 1, 9, P.wireShade); }
    rect(c, 0, 19, LID_W, 1, P.wireLit); rect(c, 0, 20, LID_W, 2, P.wire); rect(c, 0, 22, LID_W, 1, P.wireShade);
    rect(c, 0, 23, LID_W, 1, P.outline);
    /* hooks over the rod */
    var r = mulberry32(65023);
    for (x = 5; x < LID_W - 4; x += 7 + ((r() * 9) | 0)) {
      var col = r() < 0.3 ? P.hangerShade : P.hanger;
      rect(c, x, 17, 3, 1, col); rect(c, x, 17, 1, 3, col); rect(c, x + 2, 17, 1, 6, col);
    }
    return t;
  }

  /* THE FLOOR: the closet's carpet, a short loop pile, its top row lit. */
  var GROUND_W = 192;
  function bakeGround() {
    var t = makeCanvas(GROUND_W, VH - FLOOR), c = t.ctx, r = mulberry32(65031), i;
    rect(c, 0, 0, GROUND_W, VH - FLOOR, P.carpet);
    for (i = 0; i < 420; i++) {
      var x = (r() * GROUND_W) | 0, y = 1 + ((r() * (VH - FLOOR - 1)) | 0);
      rect(c, x, y, 1 + ((r() * 2) | 0), 1, r() < 0.5 ? P.carpetLit : P.carpetDark);
    }
    for (i = 0; i < VH - FLOOR; i++) rect(c, 0, i, GROUND_W, 1, rgba(P.carpetDeep, 0.5 * i / (VH - FLOOR)));
    rect(c, 0, 0, GROUND_W, 1, P.outline); rect(c, 0, 1, GROUND_W, 1, P.carpetLit);
    return t;
  }

  /* ============================================================ THE STACKS

     A garment's cloth is a 34-wide strip, 48 rows to the repeat, hung
     from the rail (cut at the hem); a bin is a 34x30 tile stacked down
     from the cap (cut at the carpet). Edges dark, a lit left side: the
     hardest outlines in the room after the rail. */
  var GARMENTS = 4, BINS = 2, CAPS = 4;
  function bakeCloth(v) {
    var t = makeCanvas(34, 48), c = t.ctx, x, y, i, r = mulberry32(65100 + v);
    var body = [P.snow, P.navy, P.marl, P.quilt][v], lit = ['#fffaea', P.navyLit, P.marlLit, P.quiltLit][v];
    var dark = [P.snowShade, P.navyDark, P.marlDark, P.quiltDark][v];
    rect(c, 0, 0, 34, 48, body);
    if (v === 0) {
      /* the snowmen: a white head, two coal eyes, a carrot */
      for (i = 0; i < 6; i++) {
        x = [3, 17, 10, 24, 5, 19][i]; y = [2, 6, 18, 22, 34, 38][i];
        oval(c, x + 3, y + 3, 3, 3, P.snowman); rect(c, x + 2, y + 2, 1, 1, P.coal); rect(c, x + 4, y + 2, 1, 1, P.coal);
        rect(c, x + 3, y + 4, 4, 1, P.carrot); rect(c, x + 3, y + 5, 2, 1, P.carrot);
        rect(c, (x + 9) % 30, (y + 11) % 46, 4, 2, P.carrot); rect(c, (x + 10) % 30, (y + 13) % 46, 2, 1, P.carrot);
      }
    } else if (v === 1) {
      for (y = 0; y < 48; y++) for (x = (y % 2); x < 34; x += 2) if ((x + y) % 4 === 0) rect(c, x, y, 1, 1, P.navyLit);
    } else if (v === 2) {
      for (i = 0; i < 520; i++) rect(c, (r() * 34) | 0, (r() * 48) | 0, 1 + ((r() * 2) | 0), 1, r() < 0.5 ? P.marlLit : P.marlDark);
    } else {
      for (i = -4; i < 8; i++) { pline(c, -2, i * 12, 36, i * 12 + 24, 1, P.quiltLit); pline(c, -2, i * 12 + 24, 36, i * 12, 1, P.quiltDark); }
    }
    /* front on: a sleeve down each side (a seam and the shade inside
       it), and whatever closes the front */
    rect(c, 6, 0, 1, 48, dark); rect(c, 27, 0, 1, 48, dark);
    rect(c, 1, 0, 5, 48, rgba(lit, 0.35)); rect(c, 28, 0, 5, 48, rgba(dark, 0.45));
    if (v === 0) { rect(c, 16, 0, 2, 48, P.snowShade); for (i = 0; i < 4; i++) rect(c, 16, 5 + i * 12, 2, 2, P.coal); }
    else if (v === 1) { rect(c, 17, 0, 1, 48, P.navyDark); for (i = 0; i < 2; i++) { oval(c, 14, 10 + i * 24, 1, 1, P.gold); } }
    else if (v === 2) { rect(c, 10, 30, 14, 1, P.marlDark); rect(c, 10, 30, 1, 12, P.marlDark); rect(c, 23, 30, 1, 12, P.marlDark); }
    else { rect(c, 16, 0, 2, 48, P.quiltDark); rect(c, 17, 0, 1, 48, '#8a8a96'); }
    rect(c, 0, 0, 1, 48, P.outline); rect(c, 33, 0, 1, 48, P.outline);
    return t;
  }
  /* the stiff straight hem, 42x9, cap of a hanging garment */
  function bakeHem(v) {
    var t = makeCanvas(42, 9), c = t.ctx;
    var body = [P.snow, P.navy, P.marl, P.quilt][v], lit = ['#fffaea', P.navyLit, P.marlLit, P.quiltLit][v];
    var dark = [P.snowShade, P.navyDark, P.marlDark, P.quiltDark][v];
    boxed(c, 0, 0, 42, 9, body, P.outline);
    rect(c, 1, 1, 40, 1, lit); rect(c, 1, 5, 40, 1, dark); rect(c, 1, 7, 40, 1, dark);
    for (var x = 2; x < 40; x += 3) rect(c, x, 6, 1, 1, lit);
    if (v === 0) { rect(c, 6, 2, 4, 2, P.carrot); rect(c, 24, 3, 4, 2, P.carrot); }
    if (v === 3) for (x = 3; x < 40; x += 4) rect(c, x, 2, 1, 6, P.quiltDark);
    return t;
  }
  /* THE TOP OF A GARMENT, 34 wide: rows 0..8 are in the lid (the white
     hook over the rod), the 22 under them are the garment's shoulders
     sloping off the hanger, the hanger showing white at the neck, and its
     own collar - a shirt's, a blazer's lapels, a crew neck, a puffer's
     stand collar. The cloth under it is the cloth tile's own. */
  var TOP_H = 22, HOOK_H = 9;
  var SLOPE = [[11, 12], [7, 20], [4, 26], [2, 30], [1, 32]];
  function bakeTop(v) {
    var t = makeCanvas(34, HOOK_H + TOP_H), c = t.ctx, i, y;
    var body = [P.snow, P.navy, P.marl, P.quilt][v], lit = ['#fffaea', P.navyLit, P.marlLit, P.quiltLit][v];
    var dark = [P.snowShade, P.navyDark, P.marlDark, P.quiltDark][v];
    c.save(); c.translate(0, HOOK_H);
    /* the cloth, cut to the shoulders */
    for (y = 0; y < TOP_H; y++) {
      var s = y < SLOPE.length ? SLOPE[y] : [0, 34];
      c.drawImage(T.cloth[v].canvas, s[0], y, s[1], 1, s[0], y, s[1], 1);
      rect(c, s[0], y, 1, 1, P.outline); rect(c, s[0] + s[1] - 1, y, 1, 1, P.outline);
      if (y < SLOPE.length) { rect(c, s[0], y, s[1], 1, y === 0 ? P.outline : body); if (y > 0) { rect(c, s[0], y, y < 4 ? 4 : 1, 1, P.outline); rect(c, s[0] + s[1] - (y < 4 ? 4 : 1), y, y < 4 ? 4 : 1, 1, P.outline); } }
    }
    rect(c, 4, 4, 26, 2, rgba(lit, 0.5));
    /* the neck: the hanger shows white in it */
    if (v === 0) {
      rect(c, 13, 1, 8, 3, P.hanger);
      for (i = 0; i < 6; i++) { rect(c, 10 + i, 1 + i, 3, 1, '#ffffff'); rect(c, 21 - i, 1 + i, 3, 1, '#ffffff'); rect(c, 10 + i, 2 + i, 2, 1, P.snowShade); rect(c, 22 - i, 2 + i, 2, 1, P.snowShade); }
      rect(c, 16, 7, 2, TOP_H - 7, P.snowShade); rect(c, 16, 10, 2, 2, P.coal); rect(c, 16, 18, 2, 2, P.coal);
    } else if (v === 1) {
      rect(c, 13, 1, 8, 2, P.hanger);
      for (i = 0; i < 14; i++) { var w = Math.max(0, 7 - (i >> 1)); rect(c, 17 - w, 2 + i, w * 2, 1, '#10172a'); rect(c, 17 - w - 2, 2 + i, 2, 1, P.navyLit); rect(c, 17 + w, 2 + i, 2, 1, P.navyLit); }
      rect(c, 8, 9, 3, 1, P.navyLit); rect(c, 23, 9, 3, 1, P.navyLit);
      oval(c, 14, 19, 1, 1, P.gold);
    } else if (v === 2) {
      rect(c, 13, 1, 8, 2, P.hanger);
      for (i = 0; i < 5; i++) { var ww = 6 - i; rect(c, 17 - ww - 2, 2 + i, 2, 1, P.marlDark); rect(c, 17 + ww, 2 + i, 2, 1, P.marlDark); }
      rect(c, 13, 7, 8, 2, P.marlDark); rect(c, 14, 6, 6, 1, mix(P.marl, P.black, 0.55));
      for (i = 0; i < 4; i++) rect(c, 13 + i * 2, 7, 1, 2, P.marlLit);
    } else {
      rect(c, 14, 0, 6, 2, P.hanger);
      rect(c, 10, 1, 14, 5, P.quiltDark); rect(c, 10, 1, 14, 1, P.outline); rect(c, 11, 2, 12, 1, P.quiltLit);
      rect(c, 16, 2, 2, TOP_H - 2, P.quiltDark); rect(c, 17, 2, 1, TOP_H - 2, '#8a8a96');
    }
    c.restore();
    /* the hook, up over the rod */
    rect(c, 15, 0, 4, 1, P.outline); rect(c, 14, 1, 1, 3, P.outline); rect(c, 19, 1, 1, 9, P.outline); rect(c, 16, 3, 1, 7, P.outline);
    rect(c, 15, 1, 4, 1, P.hanger); rect(c, 15, 2, 1, 2, P.hanger); rect(c, 17, 2, 2, 8, P.hanger); rect(c, 18, 2, 1, 8, P.hangerShade);
    return t;
  }
  /* A FABRIC CUBE, 34x30: warm linen, its top corners soft, a stitched
     oval finger hole with the dark of the inside in it - and each one
     sits a pixel off the one under it (the tile is drawn nudged, row by
     row of cubes), so a stack reads as soft things piled, not drawers. */
  function bakeBin(v) {
    var t = makeCanvas(34, 30), c = t.ctx, i, j;
    var body = v ? P.binPale : P.bin, shade = v ? P.binPaleShade : P.binShade, lit = v ? '#efe6d2' : P.binLit;
    rect(c, 0, 0, 34, 30, P.outline);
    rect(c, 2, 1, 30, 28, body); rect(c, 1, 3, 32, 25, body);
    /* linen: crossed threads */
    for (j = 2; j < 28; j += 2) for (i = 2 + (j % 4); i < 32; i += 4) { rect(c, i, j, 2, 1, lit); rect(c, i + 2, j + 1, 1, 1, shade); }
    /* the cloth bows: light down the left, shade down the right and under */
    rect(c, 2, 3, 3, 24, rgba(lit, 0.7)); rect(c, 27, 3, 5, 25, rgba(shade, 0.6)); rect(c, 2, 25, 30, 3, rgba(shade, 0.55));
    /* the rolled top edge, soft at the corners */
    rect(c, 3, 1, 28, 2, lit); rect(c, 2, 2, 1, 1, lit);
    /* the finger hole: an oval, stitched round, dark inside */
    oval(c, 17, 11, 7, 4, shade); oval(c, 17, 11, 5, 2, P.binSlot);
    for (i = 0; i < 8; i++) { var a = i * TAU / 8; rect(c, Math.round(17 + 7 * Math.cos(a)), Math.round(11 + 4 * Math.sin(a)), 1, 1, lit); }
    return t;
  }
  /* what caps a stack of bins, 42x9: the shelf board, the brick puzzle in
     its tray, the box set lying down, the hamper's lid */
  function bakeCap(v) {
    var t = makeCanvas(42, 9), c = t.ctx, i;
    if (v === 0) {
      boxed(c, 0, 0, 42, 9, P.wood, P.outline); rect(c, 1, 1, 40, 1, P.woodLit);
      for (i = 0; i < 9; i++) rect(c, 2 + (hash(i * 9) % 30), 3 + (i % 4), 6 + (hash(i) % 5), 1, i % 2 ? P.woodGrain : P.woodDark);
    } else if (v === 1) {
      boxed(c, 0, 0, 42, 9, P.black, P.outline); rect(c, 1, 1, 40, 1, P.blackLit);
      var cols = [P.puzR, P.puzY, P.puzB, P.puzY, P.puzR, P.puzB, P.puzY];
      for (i = 0; i < 7; i++) { rect(c, 3 + i * 5, 2, 4, 5, cols[i]); rect(c, 3 + i * 5, 2, 4, 1, rgba('#ffffff', 0.45)); rect(c, 3 + i * 5, 6, 4, 1, rgba('#000000', 0.25)); }
      rect(c, 38, 3, 2, 2, P.puzR);
    } else if (v === 2) {
      boxed(c, 0, 0, 42, 9, P.black, P.outline);
      rect(c, 1, 1, 6, 7, P.caseOrange); rect(c, 1, 1, 6, 1, '#c97a44');
      for (i = 0; i < 2; i++) { rect(c, 8, 4, 33, 1, P.blackLit); }
      for (i = 0; i < 2; i++) { rect(c, 12, 2 + i * 4, 9, 1, P.gold); rect(c, 26, 2 + i * 4, 4, 1, P.gold); rect(c, 36, 2 + i * 4, 3, 2, P.gold); }
    } else {
      boxed(c, 0, 0, 42, 9, P.hamper, P.outline); rect(c, 1, 1, 40, 1, '#ffffff');
      rect(c, 1, 6, 40, 2, P.hamperShade); rect(c, 4, 3, 34, 1, P.hamperShade);
    }
    return t;
  }

  /* ============================================================ THE LOOSE THINGS, BAKED

     Sixteen turn frames of everything that spins (nothing is rotated
     while the game runs). A thrown thing is full white with the room's
     darkest line round it: the hardest edge in the picture after the rail. */
  var TURN_N = 16;

  /* THE HANGER, as lines about its own middle: the bar, the two
     shoulders, the neck and the hook. Turned by turning its points. */
  var HANGER_SEGS = [[-11, 4, 11, 4], [-11, 4, 0, -3], [11, 4, 0, -3], [0, -3, 0, -6],
                     [0, -6, 2, -8], [2, -8, 1, -10], [1, -10, -1, -10]];
  var HANGER_S = 31, HANGER_H = 15;
  function bakeHanger(body, shade, line) {
    var out = [];
    for (var f = 0; f < TURN_N; f++) {
      var t = makeCanvas(HANGER_S, HANGER_S), c = t.ctx, a = f * TAU / TURN_N, ca = Math.cos(a), sa = Math.sin(a), i, s;
      for (var pass = 0; pass < 2; pass++) for (i = 0; i < HANGER_SEGS.length; i++) {
        s = HANGER_SEGS[i];
        var x0 = HANGER_H + s[0] * ca - s[1] * sa, y0 = HANGER_H + s[0] * sa + s[1] * ca;
        var x1 = HANGER_H + s[2] * ca - s[3] * sa, y1 = HANGER_H + s[2] * sa + s[3] * ca;
        if (pass === 0) pline(c, x0, y0, x1, y1, 4, line);
        else { pline(c, x0, y0, x1, y1, 2, i === 0 ? shade : body); }
      }
      out.push(t);
    }
    return out;
  }
  /* the same frames at a third strength: the trail a thrown hanger leaves */
  function ghosts(frames, a) {
    return frames.map(function (f) { var t = makeCanvas(f.w, f.h); t.ctx.globalAlpha = a; t.ctx.drawImage(f.canvas, 0, 0); return t; });
  }
  /* where a turning hanger is solid: three squares along its bar and one
     at its neck, at the frame's own angle */
  function hangerBoxes(out, x, y, spin) {
    var a = frameOf(spin, TURN_N) * TAU / TURN_N, ca = Math.cos(a), sa = Math.sin(a);
    out.push([x - 4 * sa - 4, y + 4 * ca - 4, 8, 8]);
    out.push([x + 8 * ca - 4 * sa - 3, y + 8 * sa + 4 * ca - 3, 6, 6]);
    out.push([x - 8 * ca - 4 * sa - 3, y - 8 * sa + 4 * ca - 3, 6, 6]);
    out.push([x + 5 * sa - 2, y - 5 * ca - 2, 5, 5]);
    return out;
  }

  /* THE SKULL IN ITS FEDORA, 15x18: Frank's own (dim, `far`) and
     the one he bowls (white, outlined). */
  function paintSkull(c, x, y, far, hat, jaw) {
    var bone = far ? P.bone : P.flyBone, shade = far ? P.boneShade : P.flyShade, dark = far ? P.boneEdge : P.outline;
    /* the cranium, rows 6..14 */
    rect(c, x + 2, y + 6, 11, 9, bone); rect(c, x + 1, y + 8, 13, 5, bone);
    rect(c, x + 11, y + 7, 2, 7, shade);
    rect(c, x + 3, y + 9, 3, 3, dark); rect(c, x + 8, y + 9, 3, 3, dark);
    rect(c, x + 7, y + 12, 1, 2, dark);
    /* the jaw and its teeth */
    var jy = y + 15 + (jaw ? 1 : 0);
    rect(c, x + 3, jy, 9, 2, bone); rect(c, x + 4, jy + 2, 7, 1, shade);
    for (var i = 0; i < 4; i++) rect(c, x + 4 + i * 2, jy, 1, 2, dark);
    if (hat) paintHat(c, x, y, far);
  }
  /* THE BACK OF HIS HEAD (FALL APART's last part goes on the wrong way
     round): the same cranium with no face on it - no sockets, no nose, no
     teeth; the seam up the back of a skull, and the stub of the neck
     where the jaw should be. And the head SIDE-ON, for the one moment it
     is being twisted round to the front. Both his own (dim, behind the
     lane); the hat goes on over either as it always does. */
  function paintSkullBack(c, x, y) {
    rect(c, x + 2, y + 6, 11, 9, P.bone); rect(c, x + 1, y + 8, 13, 5, P.bone);
    rect(c, x + 11, y + 7, 2, 7, P.boneShade); rect(c, x + 2, y + 13, 11, 2, P.boneShade);
    rect(c, x + 7, y + 7, 1, 5, P.boneEdge);                                   /* the seam */
    rect(c, x + 6, y + 12, 1, 1, P.boneEdge); rect(c, x + 8, y + 12, 1, 1, P.boneEdge);
    rect(c, x + 5, y + 13, 1, 1, P.boneEdge); rect(c, x + 9, y + 13, 1, 1, P.boneEdge);
    rect(c, x + 6, y + 15, 3, 3, P.bone); rect(c, x + 8, y + 15, 1, 3, P.boneShade);   /* the neck */
  }
  function paintSkullSide(c, x, y) {
    rect(c, x + 4, y + 6, 8, 9, P.bone); rect(c, x + 3, y + 8, 10, 5, P.bone);
    rect(c, x + 10, y + 7, 2, 7, P.boneShade);
    rect(c, x + 4, y + 9, 3, 3, P.boneEdge); rect(c, x + 3, y + 12, 1, 2, P.boneEdge);
    rect(c, x + 4, y + 15, 6, 2, P.bone); rect(c, x + 5, y + 17, 5, 1, P.boneShade);
    rect(c, x + 5, y + 15, 1, 2, P.boneEdge); rect(c, x + 7, y + 15, 1, 2, P.boneEdge);
  }
  /* HIS HAT: the yellow fedora of the photograph (and of 6-1's portrait
     of him) - a pinched crown, a darker band, a brim all the way round,
     17 wide, drawn from x - 1 */
  function paintHat(c, x, y, far) {
    var h = far ? P.hat : P.hardHat, s = far ? P.hatShade : P.hardHatDark, l = far ? '#fff3a0' : P.hardHatLit;
    rect(c, x + 4, y, 3, 1, h); rect(c, x + 8, y, 3, 1, h);          /* the pinch */
    rect(c, x + 3, y + 1, 9, 3, h); rect(c, x + 3, y + 1, 2, 3, l); rect(c, x + 10, y + 1, 2, 3, s);
    rect(c, x + 3, y + 4, 9, 2, s);                                   /* the band */
    rect(c, x - 1, y + 6, 17, 2, h); rect(c, x - 1, y + 7, 17, 1, s); rect(c, x, y + 6, 5, 1, l);
  }
  /* one rib: a curved bone, 15x7 */
  function paintRib(c, x, y, far) {
    var bone = far ? P.bone : P.flyBone, shade = far ? P.boneShade : P.flyShade;
    rect(c, x + 3, y, 9, 2, bone); rect(c, x + 1, y + 1, 3, 2, bone); rect(c, x + 11, y + 1, 3, 2, bone);
    rect(c, x, y + 3, 2, 3, bone); rect(c, x + 13, y + 3, 2, 3, bone);
    rect(c, x + 4, y + 2, 7, 1, shade); rect(c, x, y + 6, 2, 1, shade); rect(c, x + 13, y + 6, 2, 1, shade);
  }
  /* a long bone, upright, 7x25: knobs at both ends */
  function paintFemur(c, x, y, far) {
    var bone = far ? P.bone : P.flyBone, shade = far ? P.boneShade : P.flyShade;
    rect(c, x + 2, y + 2, 3, 21, bone); rect(c, x + 4, y + 3, 1, 19, shade);
    rect(c, x, y, 3, 4, bone); rect(c, x + 4, y, 3, 4, bone); rect(c, x + 1, y + 3, 5, 2, bone);
    rect(c, x, y + 21, 3, 4, bone); rect(c, x + 4, y + 21, 3, 4, bone); rect(c, x + 1, y + 20, 5, 2, bone);
  }

  /* the brick puzzle's blocks: three shapes on a grid of 5 px cells */
  var BLOCKS = [{ cells: [[0, 0], [0, 1], [0, 2], [1, 2]], col: P.puzR },
                { cells: [[0, 0], [1, 0], [2, 0], [1, 1]], col: P.puzY },
                { cells: [[0, 0], [1, 0], [1, 1], [2, 1]], col: P.puzB }];
  function bakeBlock(k) {
    var B = BLOCKS[k], m = makeCanvas(15, 15), c = m.ctx, i;
    for (i = 0; i < B.cells.length; i++) {
      var x = B.cells[i][0] * 5, y = B.cells[i][1] * 5;
      rect(c, x, y, 5, 5, B.col); rect(c, x, y, 5, 1, mix(B.col, '#ffffff', 0.5)); rect(c, x, y, 1, 5, mix(B.col, '#ffffff', 0.3));
      rect(c, x, y + 4, 5, 1, mix(B.col, '#000000', 0.35)); rect(c, x + 4, y, 1, 5, mix(B.col, '#000000', 0.25));
    }
    return bakeRot(outlined(m, P.outline), TURN_N);
  }
  function bakeSock() {
    var m = makeCanvas(13, 11), c = m.ctx;
    oval(c, 6, 5, 5, 4, P.sock); rect(c, 3, 2, 6, 1, '#ffffff');
    oval(c, 6, 5, 2, 2, P.sockShade); rect(c, 9, 3, 2, 5, P.sockStripe); rect(c, 2, 7, 6, 1, P.sockShade);
    return bakeRot(outlined(m, P.outline), TURN_N);
  }

  /* THE GIFTS. The heat is a red-hot IRON-ON patch; the lime is a shirt
     that SHRUNK in the wash; the spin is a hanger gone purple; the +5 is
     a FEDORA; the spare life is the beaded TURTLE, jade like every
     spare life in the house. Each about a dozen pixels: the usual size. */
  function bakePatch() {
    var t = makeCanvas(15, 15), c = t.ctx;
    boxed(c, 1, 1, 13, 13, P.patch, P.patchDark);
    for (var i = 2; i < 13; i += 2) { rect(c, i, 2, 1, 1, P.patchHi); rect(c, i, 12, 1, 1, P.patchHi); rect(c, 2, i, 1, 1, P.patchHi); rect(c, 12, i, 1, 1, P.patchHi); }
    /* a flame, stitched */
    rect(c, 7, 4, 1, 2, P.patchHi); rect(c, 6, 5, 3, 2, P.patchLit); rect(c, 5, 7, 5, 3, P.patchLit);
    rect(c, 6, 8, 3, 2, P.patchHi); rect(c, 6, 10, 3, 1, P.patchLit);
    return outlined(t, P.outline);
  }
  function bakeShrunk() {
    var t = makeCanvas(15, 13), c = t.ctx;
    rect(c, 4, 2, 7, 10, P.shrunk); rect(c, 1, 2, 3, 4, P.shrunk); rect(c, 11, 2, 3, 4, P.shrunk);
    rect(c, 6, 2, 3, 2, P.shrunkDark); rect(c, 4, 4, 2, 7, P.shrunkLit); rect(c, 4, 11, 7, 1, P.shrunkDark);
    rect(c, 1, 5, 3, 1, P.shrunkDark); rect(c, 11, 5, 3, 1, P.shrunkDark);
    return outlined(t, P.outline);
  }
  function bakeHatGift() {
    var m = makeCanvas(17, 8), c = m.ctx;
    paintHat(c, 1, 0, false);
    return bakeRot(outlined(m, P.outline), TURN_N);
  }
  function bakeTurtle() {
    var t = makeCanvas(20, 12), c = t.ctx;
    oval(c, 9, 6, 6, 4, P.lifeJade);
    rect(c, 5, 3, 8, 1, P.lifePale); rect(c, 4, 4, 4, 2, P.lifePale);
    /* the beads */
    rect(c, 7, 5, 2, 2, P.lifeDark); rect(c, 11, 5, 2, 2, P.lifeDark); rect(c, 9, 8, 2, 1, P.lifeDark); rect(c, 9, 3, 2, 1, P.lifeDark);
    rect(c, 15, 4, 4, 3, P.lifePale); rect(c, 18, 5, 1, 1, P.outline);          /* head */
    rect(c, 3, 9, 3, 2, P.lifePale); rect(c, 12, 9, 3, 2, P.lifePale); rect(c, 1, 5, 2, 2, P.lifePale);
    return outlined(t, P.outline);
  }

  /* THE DOTTED LOOP: the hanger's whole path, baked for each height a
     loop can be. Its INSIDE IS LIT (the one safe place); its ring is dots
     nine pixels apart, every third one bright, and the three baked phases
     make the bright ones march the way the hanger will go. */
  var LOOP_A = 150, LOOP_BS = [54, 52, 48], LOOP_PAD = 3;
  function bakeLoop(b) {
    var W = LOOP_A * 2 + 1 + LOOP_PAD * 2, H = b * 2 + 1 + LOOP_PAD * 2, cx = LOOP_A + LOOP_PAD, cy = b + LOOP_PAD;
    var fill = makeCanvas(W, H), i, p, y;
    for (y = -b + 2; y <= b - 2; y++) {
      var w = Math.round(LOOP_A * Math.sqrt(1 - (y * y) / (b * b))) - 2;
      if (w > 0) rect(fill.ctx, cx - w, cy + y, w * 2 + 1, 1, rgba('#ffffff', 0.30));
    }
    /* walk the ring by arc length */
    var pts = [], th = 0, acc = 0, STEP = 9, d = 0.002;
    pts.push(0);
    while (th < TAU) {
      var s = Math.sin(th), co = Math.cos(th);
      acc += Math.sqrt(LOOP_A * LOOP_A * s * s + b * b * co * co) * d; th += d;
      if (acc >= STEP) { acc -= STEP; pts.push(th); }
    }
    while (pts.length % 3) pts.pop();
    var ring = [];
    for (p = 0; p < 3; p++) {
      var t = makeCanvas(W, H), c = t.ctx;
      for (i = 0; i < pts.length; i++) {
        var x = Math.round(cx + LOOP_A * Math.cos(pts[i])), yy = Math.round(cy + b * Math.sin(pts[i]));
        if ((i - p + 300) % 3 === 0) { rect(c, x - 2, yy - 2, 5, 5, rgba(P.outline, 0.85)); rect(c, x - 1, yy - 1, 3, 3, P.dot); }
        else { rect(c, x - 1, yy - 1, 4, 4, rgba(P.outline, 0.6)); rect(c, x, yy, 2, 2, P.dotDim); }
      }
      ring.push(t);
    }
    return { fill: fill, ring: ring, b: b };
  }
  function loopOf(b) { for (var i = 0; i < T.loops.length; i++) if (T.loops[i].b === b) return T.loops[i]; return T.loops[0]; }
  /* one dot of a dotted path drawn live (a rib's leaf, the skull's hops) */
  function pathDot(ctx, x, y, bright) {
    x = Math.round(x); y = Math.round(y);
    if (y < CEIL + 1 || y > FLOOR - 2) return;
    if (bright) { ctx.fillStyle = rgba(P.outline, 0.85); ctx.fillRect(x - 2, y - 2, 5, 5); ctx.fillStyle = P.dot; ctx.fillRect(x - 1, y - 1, 3, 3); }
    else { ctx.fillStyle = rgba(P.outline, 0.6); ctx.fillRect(x - 1, y - 1, 4, 4); ctx.fillStyle = P.dotDim; ctx.fillRect(x, y, 2, 2); }
  }

  /* FRANK'S OWN PARTS, dim (he is behind the lane): his ribcage in
     the open white coat - with none, one, two or three ribs missing - and
     his pelvis. His limbs are drawn live, as lines. */
  var TORSO_W = 31, TORSO_H = 44;
  function bakeTorso(ribsOut, coat, ribs) {
    var t = makeCanvas(TORSO_W, TORSO_H), c = t.ctx, i, m = 15;
    if (coat) {
      /* the coat: two fronts hanging open, a collar, the lining between */
      rect(c, 6, 0, 19, 40, P.lining);
      rect(c, 1, 1, 9, 42, P.coat); rect(c, 21, 1, 9, 42, P.coat);
      rect(c, 0, 4, 2, 36, P.coat); rect(c, 29, 4, 2, 36, P.coat);
      rect(c, 9, 1, 1, 42, P.coatShade); rect(c, 21, 1, 1, 42, P.coatShade);
      rect(c, 1, 42, 9, 1, P.coatShade); rect(c, 21, 42, 9, 1, P.coatShade);
      rect(c, 7, 0, 4, 7, P.coat); rect(c, 20, 0, 4, 7, P.coat);          /* lapels */
      rect(c, 3, 24, 4, 1, P.coatShade); rect(c, 24, 24, 4, 1, P.coatShade);   /* pockets */
      for (i = 0; i < 4; i++) { rect(c, 4, 10 + i * 7, 1, 1, P.lining); rect(c, 26, 10 + i * 7, 1, 1, P.lining); }   /* the trench's two rows of buttons */
      rect(c, 1, 20, 8, 1, P.coatShade); rect(c, 22, 20, 8, 1, P.coatShade);      /* its belt, hanging open */
      rect(c, 0, 4, 1, 36, P.boneEdge); rect(c, 30, 4, 1, 36, P.boneEdge);
    }
    if (ribs) {
      /* the spine, the breastbone, and five ribs a side: the three he
         plays are the 2nd, 3rd and 4th */
      rect(c, m, 0, 2, 34, P.bone); rect(c, m, 2, 2, 20, P.boneShade);
      for (i = 0; i < 5; i++) {
        var gone = i >= 1 && i <= 3 && (i - 1) < ribsOut;
        if (gone) continue;
        var y = 3 + i * 4, w = [6, 8, 8, 7, 5][i];
        rect(c, m - w, y, w * 2 + 2, 2, P.bone); rect(c, m - w, y + 1, 1, 2, P.bone); rect(c, m + w + 1, y + 1, 1, 2, P.bone);
        rect(c, m - w + 1, y + 2, w * 2, 1, P.boneEdge);
      }
      for (i = 0; i < 4; i++) rect(c, m, 24 + i * 3, 2, 2, P.bone);
    }
    return coat ? outlined(t, P.boneEdge) : t;
  }
  function bakePelvis() {
    var t = makeCanvas(17, 9), c = t.ctx;
    rect(c, 1, 0, 15, 3, P.bone); rect(c, 0, 1, 4, 6, P.bone); rect(c, 13, 1, 4, 6, P.bone);
    rect(c, 6, 3, 5, 3, P.bone); rect(c, 7, 6, 3, 2, P.boneShade);
    rect(c, 4, 4, 2, 2, P.boneEdge); rect(c, 11, 4, 2, 2, P.boneEdge); rect(c, 1, 7, 2, 1, P.boneShade); rect(c, 14, 7, 2, 1, P.boneShade);
    return outlined(t, P.boneEdge);
  }
  function bakeFarSkull(hat, jaw) {
    var t = makeCanvas(17, 19), c = t.ctx;
    paintSkull(c, 1, 0, true, hat, jaw);
    return outlined(t, P.boneEdge);
  }
  /* the heap he falls into: a little hill of bones with the hat on top */
  function bakeHeap() {
    var t = makeCanvas(40, 22), c = t.ctx, r = mulberry32(65400), i;
    for (i = 0; i < 14; i++) {
      var x = 4 + ((r() * 26) | 0), y = 10 + ((r() * 8) | 0);
      pline(c, x, y, x + 6 + ((r() * 5) | 0), y + ((r() * 5) | 0) - 2, 2, i % 3 ? P.bone : P.boneShade);
      rect(c, x - 1, y - 1, 3, 3, P.bone);
    }
    rect(c, 2, 19, 36, 3, P.coat); rect(c, 6, 17, 26, 2, P.coat); rect(c, 2, 21, 36, 1, P.coatShade);
    paintSkull(c, 12, 0, true, true, true);
    return outlined(t, P.boneEdge);
  }

  /* ============================================================ THE SOUNDS

     This file's own, registered once at load. A dry xylophone for every
     bone (a triangle with a short bright partial), a doppler whup for a
     hanger on its way, knuckles on wood from inside the closet. */
  function xylo(f, vol, delay) {
    Audio3.tone({ from: f, dur: 0.16, type: 'triangle', vol: vol || 0.2, delay: delay || 0, attack: 0.002 });
    Audio3.tone({ from: f * 4, dur: 0.04, type: 'sine', vol: (vol || 0.2) * 0.45, delay: delay || 0, attack: 0.001 });
  }
  var SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 1174.66];
  (function () {
    var D = function (n, f) { Audio3.define('closet.' + n, f); }, i;
    D('rattle', function () {
      for (var k = 0; k < 7; k++) Audio3.noise({ freq: 2600 + (k % 3) * 500, dur: 0.03, vol: 0.13, q: 3, delay: k * 0.085 });
      Audio3.tone({ from: 1500, to: 1700, dur: 0.5, type: 'sine', vol: 0.03 });
    });
    D('whirl', function () {
      for (var k = 0; k < 4; k++) {
        Audio3.tone({ from: 340 - k * 20, to: 190, dur: 0.11, type: 'sine', vol: 0.13, delay: k * 0.15 });
        Audio3.noise({ freq: 700, dur: 0.09, vol: 0.07, q: 0.8, delay: k * 0.15 });
      }
    });
    D('tink', function () {
      Audio3.tone({ from: 2093, to: 1975, dur: 0.07, type: 'triangle', vol: 0.16, attack: 0.001 });
      Audio3.tone({ from: 3136, dur: 0.05, type: 'sine', vol: 0.08, delay: 0.03 });
    });
    D('knock', function () {
      for (var k = 0; k < 2; k++) {
        Audio3.tone({ from: 150, to: 84, dur: 0.09, type: 'sine', vol: 0.32, delay: k * 0.17, attack: 0.002 });
        Audio3.noise({ freq: 420, dur: 0.05, vol: 0.2, q: 1.5, delay: k * 0.17 });
      }
    });
    D('beep', function () { Audio3.tone({ from: 880, dur: 0.07, type: 'square', vol: 0.09 }); Audio3.tone({ from: 1760, dur: 0.03, type: 'square', vol: 0.04 }); });
    D('go', function () { Audio3.tone({ from: 1318.5, dur: 0.14, type: 'square', vol: 0.11 }); Audio3.noise({ freq: 900, dur: 0.16, vol: 0.12, q: 0.7 }); });
    D('rib1', function () { xylo(659.25, 0.22); });
    D('rib2', function () { xylo(783.99, 0.22); });
    D('rib3', function () { xylo(1046.5, 0.22); });
    D('clonk', function () {
      Audio3.tone({ from: 240, to: 120, dur: 0.11, type: 'square', vol: 0.2, attack: 0.002 });
      Audio3.noise({ freq: 900, dur: 0.06, vol: 0.2, q: 2 });
      Audio3.tone({ from: 620, dur: 0.05, type: 'triangle', vol: 0.12, delay: 0.02 });
    });
    D('heap', function () {
      /* a slide-whistle down, then the clatter */
      Audio3.tone({ from: 1500, to: 280, dur: 0.55, type: 'sine', vol: 0.2 });
      var F = [900, 1400, 700, 1700, 1100, 800, 1500, 600, 1200];
      for (var k = 0; k < F.length; k++) Audio3.noise({ freq: F[k], dur: 0.05, vol: 0.2 - k * 0.012, q: 2.5, delay: 0.55 + k * 0.06 });
      xylo(330, 0.14, 0.62); xylo(262, 0.14, 0.8); xylo(196, 0.16, 0.98);
    });
    for (i = 0; i < SCALE.length; i++) (function (f) { D('bone' + i, function () { xylo(f, 0.24); Audio3.noise({ freq: 1800, dur: 0.05, vol: 0.06, q: 1 }); }); })(SCALE[i]);
    D('bow', function () {
      xylo(523.25, 0.16); xylo(659.25, 0.16, 0.01); xylo(783.99, 0.16, 0.02);
      xylo(1046.5, 0.22, 0.2); Audio3.tone({ from: 1046.5, dur: 0.4, type: 'triangle', vol: 0.1, delay: 0.2 });
    });
    D('clap', function () {
      var at = [0, 0.1, 0.19, 0.3, 0.38, 0.5, 0.58, 0.7];
      for (var k = 0; k < at.length; k++) Audio3.noise({ freq: 1900 + (k % 2) * 500, dur: 0.035, vol: 0.14, q: 1.6, delay: at[k] });
    });
    /* his head turned round to the front: a ratchet of three quick clicks
       up into the bow's chord */
    D('twist', function () {
      for (var k = 0; k < 3; k++) { Audio3.noise({ freq: 1500 + k * 500, dur: 0.025, vol: 0.16, q: 3, delay: k * 0.045 }); xylo(392 + k * 131, 0.1, k * 0.045); }
    });
    D('hat', function () { Audio3.tone({ from: 520, to: 980, dur: 0.1, type: 'sine', vol: 0.16 }); });
    D('catch', function () { Audio3.tone({ from: 700, to: 500, dur: 0.05, type: 'triangle', vol: 0.12 }); });
  })();

  /* ============================================================ THE RETURN

     THE BEAT. Two to the second; eight to the bar. The conductor's clock
     is his own (the ledger's, stepped in stepWorld): everything he does
     starts on a beat, and a thing once thrown runs on its own numbers. */
  var BEAT = 0.5, BAR = 8;
  var HANG_AT = 3, FORE_AT = 8, DUET_AT = 12, RIBS_AT = 15, SKULL_AT = 19, FALL_AT = 23, FALL_EVERY = 26;
  var FX0 = 404, FX_OFF = 548, HY0 = CEIL - 2;         /* where he hangs; where he waits; his hook's row */
  var M_TOSS = 1, M_DUET = 2, M_RIBS = 3, M_SKULL = 4, M_FALL = 5;
  var MOVE_NAME = ['', 'TOSS', 'DUET', 'RIBS', 'HEADS UP', 'FALL APART'];
  var COUNT_IN = 1.5;                                  /* three beats of telegraph before a throw */

  /* the kinds of loose thing (`fk`): the first three fall off the shelf */
  var K_BLOCK = 0, K_SOCK = 1, K_LOOSE = 2, K_HANGER = 3, K_RIB = 4, K_SKULL = 5, K_BONE = 6;
  var LOOP_V = 260;                                    /* a hanger's pace round its loop */
  var HANG_R = 6;                                      /* half a hanger, for clearances */
  var RIB_DUR = 1.4, RIB_EX = 26, RIB_BULGE = 3, RIB_OFF = 52, RIB_FAR = 100;
  var SK_VX = 200, SK_BACK = 300, SK_G = 900, SK_R = 8, SK_LOW = 24, SK_CLEAR = 20;
  var COLS = 9, COL_X0 = 50, COL_DX = 33, BONE_V = 430, BONE_TELL = 1.0;

  /* THE RUNNING COUNT, for the headless checks: reset on a fresh ledger. */
  var tl = {}, TOT = {};
  var SUMS = ['time', 'bars', 'rail', 'toss', 'duet', 'ribs', 'skull', 'falls', 'bones', 'hats', 'bowHats', 'tight', 'ribsRefused', 'restBars', 'encoreBars', 'held',
              'hitRail', 'hitToss', 'hitDuet', 'hitRib', 'hitSkull', 'hitBone', 'hitOther'];
  function resetTally() {
    /* every run this session, added up (a harness run is many lives), and the last one on its own */
    for (var i = 0; i < SUMS.length; i++) TOT[SUMS[i]] = (TOT[SUMS[i]] || 0) + (tl[SUMS[i]] || 0);
    TOT.runs = (TOT.runs || 0) + 1;
    tl = { time: 0, bars: 0, rail: 0, toss: 0, duet: 0, ribs: 0, skull: 0, falls: 0, bones: 0, hats: 0,
           tight: 0, ribsRefused: 0, restBars: 0, encoreBars: 0, held: 0, bowHats: 0, frankAt: -1, fallAt: -1, encoreAt: -1, safeX: -1,
           hitRail: 0, hitToss: 0, hitDuet: 0, hitRib: 0, hitSkull: 0, hitBone: 0, hitOther: 0 };
  }
  resetTally();
  function tally() {
    var o = { last: {} }, k, i;
    for (k in tl) o.last[k] = tl[k];
    for (i = 0; i < SUMS.length; i++) o[SUMS[i]] = +((TOT[SUMS[i]] || 0) + tl[SUMS[i]]).toFixed(1);
    o.runs = TOT.runs;
    var m = Math.max(1 / 60, o.time / 60);
    o.perMin = { rail: +(o.rail / m).toFixed(2), toss: +(o.toss / m).toFixed(2), duet: +(o.duet / m).toFixed(2), ribs: +(o.ribs / m).toFixed(2),
                 skull: +(o.skull / m).toFixed(2), falls: +(o.falls / m).toFixed(2) };
    return o;
  }

  function freshCl() {
    return { t: 0, n: -1, on: 0, onT: 0, fx: FX_OFF, sw: 0, swv: 0, mode: 0, mt: 0, m2: 0, last: 0,
             fa0: -1, safe: -1, asm: 99, falls: 0, encore: false, nextFall: 0,
             hat: 1, hatBack: 0, headOut: 0, ribsOut: 0, hangers: 0, goldUp: false,
             hLo: 0, hHi: 999, hEnd: -1, dark: 0, bloom: 0,
             wHang: false, wDuet: false, wRibs: false, wSkull: false,
             warnA: '', warnB: '', warnWait: 0, cryNext: '', force: 0, clap: 0, mourn: false, nd: 1e9, nk: 0, nd2: 1e9, nk2: 0, wg: false };
  }
  /* banners queue two deep and never cut each other short; one cry a frame */
  function say(S, key) { if (!S.warnA) S.warnA = key; else if (!S.warnB && S.warnA !== key) S.warnB = key; }
  function stepWarn(dt, L, S) {
    if (S.warnWait > 0) { S.warnWait -= dt; return; }
    if (!S.warnA) return;
    L.warn = S.warnA; S.warnA = S.warnB; S.warnB = ''; S.warnWait = 2.7;
  }
  function cry(L, S, name) { if (!L.cry) L.cry = name; else if (!S.cryNext) S.cryNext = name; }

  /* WHERE HIS LINE WILL BE, `t` seconds on: the middle of the gap of the
     stack he will be heading for then (the first whose far edge is not
     yet behind him), and - for a breath after he clears one - that one's
     too, since he is still on his way across. Read off the stacks as they
     stand; the ones not yet made are held to it (see THE HOLD). */
  function linePts(obstacles, run, t, out) {
    var sp = run.speed || 120, px = run.px, next = null, prev = null, i, p;
    for (i = 0; i < obstacles.length; i++) {
      p = obstacles[i];
      if (p.type !== 'pillar') continue;
      if (p.x + 38 - sp * t >= px - 11) { if (!next || p.x < next.x) next = p; }
      else if (!prev || p.x > prev.x) prev = p;
    }
    if (next) out.push(next.gapY + next.gapH / 2);
    if (prev && (!next || (px - 11 - (prev.x + 38 - sp * t)) / sp < 0.45)) out.push(prev.gapY + prev.gapH / 2);
    if (!out.length) out.push(run.py);
    return out;
  }
  function maxOf(a) { var m = -1e9; for (var i = 0; i < a.length; i++) if (a[i] > m) m = a[i]; return m; }
  function minOf(a) { var m = 1e9; for (var i = 0; i < a.length; i++) if (a[i] < m) m = a[i]; return m; }

  /* THE HOLD. A stack made while something is in the air is made with its
     gap where that thing leaves room for it: the middle of its gap is
     kept inside [lo, hi] if it will reach him before `end`. This is what
     makes "the inside of the loop always contains your line" true of the
     stacks that did not exist when the loop was laid. */
  function addHold(S, lo, hi, end) {
    if (S.hEnd > S.t) { lo = Math.max(lo, S.hLo); hi = Math.min(hi, S.hHi); if (lo > hi) lo = hi = (lo + hi) / 2; end = Math.max(end, S.hEnd); }
    S.hLo = lo; S.hHi = hi; S.hEnd = end;
  }

  /* how long a hanger takes round its loop from angle 0 to `to` */
  function arcTime(b, to) {
    var s = 0, d = 0.02;
    for (var th = 0; th < to; th += d) { var si = Math.sin(th), co = Math.cos(th); s += Math.sqrt(LOOP_A * LOOP_A * si * si + b * b * co * co) * d; }
    return s / LOOP_V;
  }

  /* THE LOOP, laid. It is 300 long and fixed to the screen, its middle 74
     px ahead of him (so its far end is behind him and its near end well
     short of Frank); its height is `b` either side of `cy`. The
     hanger passes his column twice: once along one arc, once along the
     other. WHICH ARC FIRST, AND HOW HIGH, are chosen here so that his line
     is inside the loop at both passes - over the arc that goes under him,
     under the one that goes over - for every hanger that will fly it
     (`lags`: a duet's second is half a lap behind). When no height serves
     both, the nearer miss is taken and counted (`tight`). */
  function planLoop(obstacles, run, tell, b, ox, oy, lags) {
    var px = run.px, cx = clamp(px + 74, 190, 262);
    var u = clamp((px - cx) / LOOP_A, -0.98, 0.98), h = b * Math.sqrt(1 - u * u);
    var slack = h - (HANG_R + (run.hr || 11) + 4);
    var cyG = clamp(run.py, CEIL + b + 8, FLOOR - b - 8);
    var t0 = Math.sqrt((cx + LOOP_A - ox) * (cx + LOOP_A - ox) + (cyG - oy) * (cyG - oy)) / LOOP_V;
    var th1 = Math.acos(u), tA = tell + t0 + arcTime(b, th1), tB = tell + t0 + arcTime(b, TAU - th1);
    var first = [], second = [], i;
    for (i = 0; i < lags.length; i++) { linePts(obstacles, run, tA + lags[i], first); linePts(obstacles, run, tB + lags[i], second); }
    /* bottom-first: he must be over the first pass and under the second */
    var loA = maxOf(first) - slack, hiA = minOf(second) + slack;
    var loB = maxOf(second) - slack, hiB = minOf(first) + slack;
    var dir = (hiA - loA) > (hiB - loB) ? 1 : ((hiA - loA) < (hiB - loB) ? -1 : (chance(0.5) ? 1 : -1));
    var lo = dir > 0 ? loA : loB, hi = dir > 0 ? hiA : hiB, tight = lo > hi;
    var want = (first[0] + second[0]) / 2;
    var cy = tight ? (lo + hi) / 2 : clamp(want, lo, hi);
    var cyc = clamp(cy, CEIL + b + 8, FLOOR - b - 8);
    if (!tight && (cyc < lo - 1 || cyc > hi + 1)) tight = true;
    return { cx: cx, cy: Math.round(cyc), dir: dir, slack: slack, tight: tight,
             end: tB + lags[lags.length - 1] + 0.25 };
  }

  function makeHanger(o) {
    return { type: 'drop', shot: true, fk: K_HANGER, kind: o.kind, name: o.name,
             x: o.ox, y: o.oy, sx: o.ox, sy: o.oy, ox: o.ox, oy: o.oy, vy: 0, w: 16,
             spicy: false, gold: false, broken: 0, spin: 0, spinRate: 13 * o.dir,
             tell: o.tell, ph: 0, th: 0, dir: o.dir, cx: o.cx, cy: o.cy, b: o.b, lead: !!o.lead, rail: !!o.rail,
             burst: [P.hanger, P.hangerShade], landCry: '', splat: 0.25, cry: o.cry };
  }
  function throwLoop(S, obstacles, run, kind) {
    var rail = kind === 1, duet = kind === 3;
    /* EVERY LOOP IS TALLER THAN ONE FLAP. A doodad holding a line bobs 48
       px; between the two arcs at his column there is 2 x 0.87b less the
       hanger and himself (34). At 54 / 52 / 48 that is 60 / 56 / 50 px:
       "fly inside the loop" can be obeyed. (At round 1's 42 / 36 / 32 it
       was 39 / 29 / 22, and could only be crossed.) A duet's second
       hanger is a QUARTER-lap behind the first: half a lap put four
       crossings 0.4 s apart and hit one doodad in two. */
    var b = rail ? 54 : (S.encore ? 48 : (duet ? 54 : 52));
    var tell = rail ? 1.0 : COUNT_IN, lag = arcTime(b, Math.PI) / 2;
    var ox = rail ? 352 : Math.round(S.fx) - 24, oy = rail ? CEIL + 9 : HY0 + 30;
    var pl = planLoop(obstacles, run, tell, b, ox, oy, duet ? [0, lag] : [0]);
    if (pl.tight) tl.tight++;
    addHold(S, pl.cy - pl.slack, pl.cy + pl.slack, S.t + pl.end);
    run.born.push(makeHanger({ kind: kind, name: rail ? 'rail' : (duet ? 'duet' : 'toss'), ox: ox, oy: oy, tell: tell,
                               dir: pl.dir, cx: pl.cx, cy: pl.cy, b: b, lead: true, rail: rail, cry: rail ? 'closet.rattle' : undefined }));
    if (duet) run.born.push(makeHanger({ kind: kind, name: 'duet', ox: Math.round(S.fx) - 12, oy: HY0 + 108, tell: tell + lag,
                                         dir: pl.dir, cx: pl.cx, cy: pl.cy, b: b }));
    if (rail) tl.rail++; else if (duet) tl.duet++; else tl.toss++;
    return true;
  }

  /* RIBS. Three leaves from his chest, one a beat. Two bracket his line
     (RIB_OFF over it and under it where they cross his column) and the
     third goes wide on the roomier side. RIB_OFF leaves more than one
     flap of room between the two (a doodad holding a line bobs 48 px: at
     38 the bracket was thinner than that, and three ribs in four hit).
     Refused - he throws a hanger instead - when the stacks that will pass
     him while they fly do not agree on a line to within 16. */
  function throwRibs(S, obstacles, run) {
    var px = run.px, ox = Math.round(S.fx) - 6, oy = HY0 + 44, pts = [], i;
    var fp = clamp((ox - px) / (ox - RIB_EX), 0.05, 1), s1 = Math.asin(fp) / Math.PI;
    for (i = 0; i < 3; i++) {
      linePts(obstacles, run, COUNT_IN + i * BEAT + RIB_DUR * s1, pts);
      linePts(obstacles, run, COUNT_IN + i * BEAT + RIB_DUR * (1 - s1), pts);
    }
    var lo = minOf(pts), hi = maxOf(pts);
    if (hi - lo > 16) { tl.ribsRefused++; return false; }
    /* (and when his line is too near the rail or the carpet for a rib to
       pass on both sides of it: a bracket pushed off his line is no bracket) */
    var mid = (lo + hi) / 2;
    if (mid < CEIL + RIB_OFF + 14 || mid > FLOOR - RIB_OFF - 14) { tl.ribsRefused++; return false; }
    var ys = [mid + (mid <= 133 ? RIB_FAR : -RIB_FAR), mid - RIB_OFF, mid + RIB_OFF];
    for (i = 0; i < 3; i++) {
      var ex = RIB_EX, ey = oy + (ys[i] - oy) * (ox - ex) / Math.max(1, ox - px);
      var bound = ey < CEIL + 8 ? CEIL + 8 : (ey > FLOOR - 8 ? FLOOR - 8 : ey);
      if (bound !== ey) { var k = (bound - oy) / (ey - oy); ex = ox + (ex - ox) * k; ey = bound; }
      run.born.push({ type: 'drop', shot: true, fk: K_RIB, kind: 4, name: 'rib',
                      x: ox, y: oy, sx: ox, sy: oy, ox: ox, oy: oy, ex: ex, ey: ey, vy: 0, w: 14,
                      spicy: false, gold: false, broken: 0, spin: 0, spinRate: 16, tell: COUNT_IN + i * BEAT, s: 0,
                      bw: i % 2 ? RIB_BULGE : -RIB_BULGE, note: i + 1,
                      burst: [P.flyBone, P.flyShade], landCry: '', splat: 0.25 });
    }
    addHold(S, mid - 14, mid + 14, S.t + COUNT_IN + 2 * BEAT + RIB_DUR + 0.2);
    tl.ribs++;
    return true;
  }

  /* HEADS UP. The hop that goes over his column is the tallest that still
     clears his line; the hops after it are lower, and the way home lower
     still. */
  function hopLen(a) { return SK_VX * 2 * Math.sqrt(2 * a / SK_G); }
  function throwSkull(S, obstacles, run) {
    var px = run.px, ox = Math.round(S.fx) - 16, oy = HY0 + 66, pts = [];
    var tp = COUNT_IN + (ox - px) / SK_VX;
    linePts(obstacles, run, tp - 0.2, pts); linePts(obstacles, run, tp + 0.25, pts);
    /* as tall as will clear him on his line with SK_CLEAR to spare: he
       bobs, and at 5 a doodad sagging at that moment was under a skull */
    var room = FLOOR - 2 * SK_R - SK_CLEAR - (run.hr || 11) - maxOf(pts);
    var a0 = Math.round(clamp(room, 18, 118));
    var seq = [a0, Math.round(a0 * 0.62), Math.round(a0 * 0.4)];
    var x1 = Math.min(ox - 30, px + hopLen(a0) / 2);
    run.born.push({ type: 'drop', shot: true, fk: K_SKULL, kind: 5, name: 'skull',
                    x: ox, y: oy, sx: ox, sy: oy, ox: ox, oy: oy, x1: x1, vy: 0, w: 14,
                    spicy: false, gold: false, broken: 0, spin: 0, spinRate: -9, tell: COUNT_IN, ph: 0, hop: -1,
                    a0: seq[0], a1: seq[1], a2: seq[2], hatOn: S.hat === 1,
                    burst: [P.flyBone, P.hardHat], landCry: '', splat: 0.25 });
    addHold(S, 0, FLOOR - 2 * SK_R - SK_CLEAR - (run.hr || 11) - a0, S.t + tp + 0.5);
    tl.skull++;
    return true;
  }

  function colX(i) { return COL_X0 + COL_DX * i; }
  function makeBone(i, tell) {
    return { type: 'drop', shot: true, fk: K_BONE, kind: 6, name: 'bone', col: i,
             x: colX(i), y: FLOOR + 8, sx: colX(i), sy: FLOOR + 8, vy: 0, w: 8,
             spicy: false, gold: false, broken: 0, spin: 0, spinRate: 0, tell: tell, ph: 0,
             burst: [P.flyBone, P.flyShade], landCry: '', splat: 0.25 };
  }

  /* FALL APART, beat by beat from its first (k). Sixteen beats: two bars. */
  function fallBeat(S, k, obstacles, run, L) {
    if (k === 2) {
      /* the missing beat: the column NEXT to his, never his own - one step
         to the side, on a side he can reach (they turn back at 32 and 304) */
      var c0 = clamp(Math.round((run.px - COL_X0) / COL_DX), 0, COLS - 1), opts = [], d;
      for (d = -1; d <= 1; d += 2) if (colX(c0 + d) >= 44 && colX(c0 + d) <= 292) opts.push(c0 + d);
      S.safe = choose(opts);
      tl.safeX = colX(S.safe);
    }
    /* every bone is on its spot at once, and each knows its beat */
    if (k === 2) for (var bi = 0; bi < COLS; bi++) if (bi !== S.safe) { run.born.push(makeBone(bi, 2 * BEAT + bi * BEAT)); tl.bones++; }
    if (k >= 4 && k <= 12) S.asm++;
    if (k === 13) { S.asm = 99; cry(L, S, 'closet.twist'); cry(L, S, 'closet.bow'); S.swv += 2.2; S.bloom = 1; }
    if (k === 14 && S.hat === 1 && !S.goldUp) {
      /* THE BOW PAYS: the hat he has just tipped, he throws - the bay's own
         +5 fedora, to whoever is still flying when the bones have stopped */
      var hat = makeFaller(Math.round(S.fx) - 4, false, true, -100);
      hat.y = HY0 + 12; hat.vx = 22; hat.cry = 'closet.hat';
      run.born.push(hat);
      S.hat = 0; S.hatBack = S.n + 9; tl.hats++; tl.bowHats++;
    }
    if (k === 14) { cry(L, S, 'closet.clap'); S.clap = 1.6; if (!S.encore) { S.encore = true; say(S, 'encore'); tl.encoreAt = +S.t.toFixed(1); } }
    if (k >= 16) { S.fa0 = -1; S.safe = -1; tl.safeX = -1; S.mode = 0; S.nextFall = S.t + FALL_EVERY; return true; }
    return false;
  }

  function pickMove(S, pace, not) {
    if (S.force && S.force !== M_FALL && S.force !== not) return S.force;
    /* each new move is shown the first bar it is allowed */
    if (pace >= DUET_AT && !S.wDuet && not !== M_TOSS) return M_DUET;
    if (pace >= RIBS_AT && !S.wRibs) return M_RIBS;
    if (pace >= SKULL_AT && !S.wSkull) return M_SKULL;
    var a = [];
    if (not !== M_DUET) a.push(M_TOSS);
    if (pace >= DUET_AT && not !== M_TOSS) a.push(M_DUET);
    if (pace >= RIBS_AT) a.push(M_RIBS);
    if (pace >= SKULL_AT) a.push(M_SKULL);
    for (var tries = 0; tries < 6; tries++) { var m = choose(a); if (m !== S.last && m !== not) return m; }
    return a[0] === not ? a[a.length - 1] : a[0];
  }
  function startMove(S, m, obstacles, run, L) {
    var ok = true;
    if (m === M_TOSS) throwLoop(S, obstacles, run, 2);
    else if (m === M_DUET) { throwLoop(S, obstacles, run, 3); if (!S.wDuet) { S.wDuet = true; say(S, 'duet'); } }
    else if (m === M_RIBS) {
      ok = throwRibs(S, obstacles, run);
      if (ok && !S.wRibs) { S.wRibs = true; say(S, 'ribs'); }
      if (!ok) { m = M_TOSS; throwLoop(S, obstacles, run, 2); }
    }
    else if (m === M_SKULL) { throwSkull(S, obstacles, run); if (!S.wSkull) { S.wSkull = true; say(S, 'skull'); } }
    return m;
  }

  function onBeat(S, n, obstacles, run, L) {
    var b = n % BAR, pace = run.score || 0, calm = !(run.grace || run.under);
    if (S.fa0 >= 0 && !fallBeat(S, n - S.fa0, obstacles, run, L)) return;
    if (S.on === 0) {
      if (b !== 0) return;
      if (pace >= FORE_AT || S.force) {
        S.on = 1; S.onT = S.t; S.swv = 1.6; say(S, 'frank'); cry(L, S, 'closet.knock');
        tl.frankAt = +S.t.toFixed(1);
      } else if (pace >= HANG_AT && calm && S.hangers === 0) {
        throwLoop(S, obstacles, run, 1);
        if (!S.wHang) { S.wHang = true; say(S, 'hangers'); }
      }
      return;
    }
    if (S.on === 1) return;
    if (b === 0) {
      S.mode = 0; S.m2 = 0; tl.bars++;
      if (S.hat === 0 && n >= S.hatBack) S.hat = 1;
      if (!calm) { tl.restBars++; return; }
      if ((pace >= FALL_AT || S.force === M_FALL) && S.t >= S.nextFall) {
        S.fa0 = n; S.mode = M_FALL; S.mt = 0; S.asm = 0; S.falls++; tl.falls++;
        if (tl.fallAt < 0) tl.fallAt = +S.t.toFixed(1);
        say(S, 'fall'); cry(L, S, 'closet.heap'); L.shake = 2;
        return;
      }
      var m = startMove(S, pickMove(S, pace, 0), obstacles, run, L);
      S.mode = m; S.last = m; S.mt = 0;
      if (S.encore) { S.m2 = pickMove(S, pace, m); tl.encoreBars++; }
    }
    if (b === 2 && S.m2 && calm) { startMove(S, S.m2, obstacles, run, L); S.m2 = 0; }
    if (S.mode >= M_TOSS && S.mode <= M_SKULL) {
      if (b < 3) cry(L, S, S.mode === M_RIBS ? 'closet.rib' + (b + 1) : 'closet.beep');
      else if (b === 3) {
        cry(L, S, 'closet.go'); S.swv -= 1.1;
        /* now and then the throw takes his hat off: the +5, falling fast */
        if (S.hat === 1 && !S.goldUp && S.mode !== M_SKULL && chance(0.22)) {
          var hat = makeFaller(Math.round(S.fx) - 4, false, true, -100);
          hat.y = HY0 + 12; hat.vx = 22; hat.cry = 'closet.hat';
          run.born.push(hat);
          S.hat = 0; S.hatBack = n + 9; tl.hats++;
        }
      }
    }
  }

  var HIT_KEY = { 1: 'hitRail', 2: 'hitToss', 3: 'hitDuet', 4: 'hitRib', 5: 'hitSkull', 6: 'hitBone' };
  function stepWorld(dt, obstacles, run) {
    var L = run.ledger;
    if (!L) return;
    if (!L.cl) { L.cl = freshCl(); resetTally(); }
    var S = L.cl, i, ob;
    if (view.off) return;
    if (view.force) {
      /* the headless review's hook: he is here, and makes this move */
      S.force = view.force; view.force = 0;
      if (S.on !== 2) { S.on = 2; S.fx = FX0; }
      if (S.force === 9) { S.encore = true; S.force = 0; }
    }
    S.t += dt; S.mt += dt; tl.time = S.t;
    /* A QUIET SKY while he lies in a heap: nine lit columns are a reading
       test, and a sock coming down the one safe column in the middle of
       it is nobody's idea of fair. The drop timer waits where it was. */
    L.holdDrops = S.fa0 >= 0;
    if (S.clap > 0) S.clap -= dt;
    /* THE HOUSE LIGHTS: down when he is on, lower while he lies in a heap, a bloom on the bow */
    S.dark = approach(S.dark, S.on === 0 ? 0 : (S.fa0 >= 0 && S.n - S.fa0 < 13 ? 1.35 : 1), dt * 1.2);
    if (S.bloom > 0) S.bloom = Math.max(0, S.bloom - dt * 1.4);
    if (S.cryNext && !L.cry) { L.cry = S.cryNext; S.cryNext = ''; }
    /* what of his is out in the room (read off the list: a thing the heat
       cooked or a spare life cleared is simply not there, and he grows it back) */
    var head = 0, ribs = 0, hangers = 0, gold = false, nd = 1e9, nk = 0;
    /* a spare life has just gone: was it to something of his? */
    if (run.grace && !S.wg) { if (S.nd2 < 40 * 40) tl[HIT_KEY[S.nk2]]++; else if (S.nd < 40 * 40) tl[HIT_KEY[S.nk]]++; else tl.hitOther++; }
    S.wg = !!run.grace;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'drop' || ob.broken > 0 || ob.gone) continue;
      if (ob.gold) gold = true;
      /* (the count: the thrown thing nearest him, for the frame a spare life goes) */
      if (ob.fk >= K_HANGER && !(ob.tell > 0)) {
        var ddx = ob.x - run.px, ddy = ob.y - run.py, dd = ddx * ddx + ddy * ddy;
        if (dd < nd) { nd = dd; nk = ob.kind; }
      }
      if (ob.fk === K_SKULL) head = 1;
      else if (ob.fk === K_RIB && !(ob.tell > 0)) ribs++;
      else if (ob.fk === K_HANGER) hangers++;
    }
    S.nd2 = S.nd; S.nk2 = S.nk; S.nd = nd; S.nk = nk;
    S.headOut = head; S.ribsOut = ribs; S.hangers = hangers; S.goldUp = gold;
    if (S.on === 1) {
      var k = Math.min(1, (S.t - S.onT - 0.6) / 1.6);
      if (k > 0) S.fx = FX_OFF + (FX0 - FX_OFF) * easeOutCubic(k);
      if (k >= 1) { S.on = 2; S.fx = FX0; }
    }
    /* he swings on his hook: a damped pendulum, kicked by what he does */
    S.swv += (-S.sw * 30 - S.swv * 2.2) * dt; S.sw = clamp(S.sw + S.swv * dt, -0.5, 0.5);
    var n = Math.floor(S.t / BEAT);
    while (S.n < n) { S.n++; onBeat(S, S.n, obstacles, run, L); }
    stepWarn(dt, L, S);
  }

  /* AROUND THE RUN: when it ends he takes his hat off and holds it to his
     chest. (Presentation only; `state` is the engine's.) */
  function stepScreen(dt, state, run) {
    var S = run && run.ledger && run.ledger.cl;
    if (S) S.mourn = state === 'dying' || state === 'dead' || state === 'entry';
  }

  /* ============================================================ THE MAKERS */

  function makePillar(x, gapY, gapH, run) {
    gapY = Math.round(gapY); gapH = Math.round(gapH);
    var S = run && run.ledger && run.ledger.cl;
    if (S && S.hEnd > S.t) {
      /* THE HOLD: this stack will reach him while something is in the air */
      var at = S.t + (x - 116) / Math.max(60, run.speed || 120);
      if (at < S.hEnd + 0.3) {
        var c = clamp(gapY + gapH / 2, S.hLo, S.hHi);
        var g2 = clamp(Math.round(c - gapH / 2), CEIL + END_MIN, FLOOR - END_MIN - gapH);
        if (g2 !== gapY) { gapY = g2; tl.held++; }
      }
    }
    return { type: 'pillar', x: x, w: 34, gapY: gapY, gapH: gapH, scored: false,
             vT: randInt(0, GARMENTS - 1), vB: randInt(0, BINS - 1), vC: randInt(0, CAPS - 1) };
  }
  /* no spikes in the closet: an empty slot */
  function makeSpikes(x) { return { type: 'spike', x: Math.round(x), side: 'floor', w: 1, spikes: [] }; }

  function giftOf(ob) { return ob.spicy ? 'patch' : (ob.gold ? 'hat' : (ob.sour ? 'shrunk' : (ob.whirl ? 'spin' : ''))); }

  function makeFaller(x, spicy, gold, fall) {
    var r = rand(0, 10), fk = r < 5 ? K_BLOCK : (r < 8 ? K_SOCK : K_LOOSE);
    return { type: 'drop', fk: fk, shape: randInt(0, 2), kind: 0, x: x, y: CEIL + 5, vy: fall, vx: 0, w: 12,
             spicy: !!spicy, gold: !!gold, broken: 0, name: GOLD_NAME,
             spin: rand(0, TAU), spinRate: rand(2.5, 5) * (chance(0.5) ? -1 : 1), seed: rand(0, TAU),
             tell: 0, landCry: fk === K_SOCK ? 'pat' : (fk === K_LOOSE ? 'clink' : 'tock'), splat: SPLAT_TIME,
             burst: fk === K_BLOCK ? [mix(BLOCKS[0].col, '#ffffff', 0.4), P.puzY] : [P.sock, P.sockShade] };
  }
  /* (the engine names a lime or a spin after this returns: every draw and
     box reads the flags, never the kind, for what a gift is) */
  function makeDrop(x, spicy, fall, run, want) { return makeFaller(x, spicy, want === 'gold', fall); }

  /* LITTER on the carpet: buttons, a sock, a hanger clip, puzzle blocks */
  function makeLitter(x, run) { return { type: 'litter', x: Math.round(x), w: 14, kind: randInt(0, 3), seed: randInt(1, 99999) }; }

  /* THE TURTLE, on the carpet */
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 7, w: 20, dx: 0, dy: 0, taken: false, name: BOON_NAME, phase: rand(0, TAU),
             burst: [P.lifeJade, P.lifePale, '#ffffff', P.turtleLit] };
  }

  /* ============================================================ PHYSICS

     stepDrop owns every drop and is CLONE-SAFE (Pepper runs it ahead on
     copies): engine dice only, it writes the drop it is handed and
     ledger.cry, and nothing else. A thrown thing keeps its own screen
     position (sx, sy) and writes ob.x from it every step: the room scrolls
     under it and it does not care - so the forecast, which scrolls its
     copies the same way, sees the same loop. */
  function looseSpin(ob) { return Math.sin((ob.age || 0) * 3 + (ob.seed || 0)) * 0.42; }

  function stepDrop(ob, dt, obstacles, run) {
    var L = run && run.ledger;
    if (ob.fk >= K_HANGER && !giftOf(ob)) return stepThrown(ob, dt, run, L);
    ob.vy += DROP_GRAV * dt;
    ob.y += ob.vy * dt;
    if (ob.vx) ob.x += ob.vx * dt;
    ob.spin += ob.spinRate * dt;
    if (ob.fk === K_LOOSE && !giftOf(ob)) ob.x += Math.cos((ob.age || 0) * 3 + (ob.seed || 0)) * 14 * dt;
    if (ob.sour) ob.x += Math.cos((ob.age || 0) * 3) * 8 * dt;
    return ob.vy > 0 && ob.y >= FLOOR - 4;
  }

  function stepThrown(ob, dt, run, L) {
    var d, m;
    if (ob.tell > 0) {
      ob.tell -= dt; ob.x = ob.sx; ob.y = ob.sy;
      if (ob.tell <= 0 && L && ob.fk === K_BONE) L.shake = 2;
      if (ob.tell <= 0 && L && !L.cry) L.cry = ob.fk === K_HANGER ? 'closet.whirl' : (ob.fk === K_BONE ? 'closet.bone' + ob.col : (ob.fk === K_RIB ? 'closet.rib' + ob.note : 'closet.clonk'));
      return false;
    }
    ob.spin += ob.spinRate * dt;
    if (ob.fk === K_HANGER) {
      if (ob.ph === 0) ob.ph = 1;
      if (ob.ph === 1 || ob.ph === 3) {
        var tx = ob.ph === 1 ? ob.cx + LOOP_A : ob.ox, ty = ob.ph === 1 ? ob.cy : ob.oy;
        d = Math.sqrt((tx - ob.sx) * (tx - ob.sx) + (ty - ob.sy) * (ty - ob.sy)); m = LOOP_V * dt;
        if (d <= m) {
          ob.sx = tx; ob.sy = ty;
          if (ob.ph === 1) { ob.ph = 2; ob.th = 0; }
          else { ob.gone = true; if (L && !L.cry) L.cry = 'closet.tink'; }
        } else { ob.sx += (tx - ob.sx) / d * m; ob.sy += (ty - ob.sy) / d * m; }
      } else {
        var si = Math.sin(ob.th), co = Math.cos(ob.th);
        ob.th += LOOP_V * dt / Math.sqrt(LOOP_A * LOOP_A * si * si + ob.b * ob.b * co * co);
        if (ob.th >= TAU) { ob.th = TAU; ob.ph = 3; }
        ob.sx = ob.cx + LOOP_A * Math.cos(ob.th); ob.sy = ob.cy + ob.dir * ob.b * Math.sin(ob.th);
      }
    } else if (ob.fk === K_RIB) {
      ob.s += dt / RIB_DUR;
      if (ob.s >= 1) { ob.gone = true; if (L && !L.cry) L.cry = 'closet.catch'; return false; }
      ribAt(ob, ob.s, ob);
    } else if (ob.fk === K_SKULL) {
      var fy = FLOOR - SK_R;
      if (ob.ph === 0) ob.ph = 1;
      if (ob.ph === 1) {
        /* the bowl: straight down to its first touch */
        ob.sx -= SK_VX * dt;
        ob.sy = ob.oy + (fy - ob.oy) * clamp((ob.ox - ob.sx) / Math.max(1, ob.ox - ob.x1), 0, 1);
        if (ob.sx <= ob.x1) { ob.ph = 2; ob.hop = 0; ob.sy = fy; ob.vy = -Math.sqrt(2 * SK_G * ob.a0); ob.bounced = true; }
      } else {
        ob.vy += SK_G * dt; ob.sy += ob.vy * dt;
        ob.sx += (ob.ph === 2 ? -SK_VX : SK_BACK) * dt;
        if (ob.sy >= fy && ob.vy > 0) {
          ob.sy = fy; ob.hop++; ob.bounced = true;
          var a = ob.ph === 3 ? SK_LOW : (ob.hop === 1 ? ob.a1 : (ob.hop === 2 ? ob.a2 : SK_LOW));
          ob.vy = -Math.sqrt(2 * SK_G * a);
        }
        if (ob.ph === 2 && ob.sx <= 10) { ob.ph = 3; ob.spinRate = 12; if (L) { if (!L.cry) L.cry = 'closet.clonk'; L.shake = 2; } }
        if (ob.ph === 3 && ob.sx >= ob.ox) { ob.gone = true; if (L && !L.cry) L.cry = 'closet.catch'; }
      }
    } else {
      /* a bone, straight up its column to the rail */
      ob.sy -= BONE_V * dt;
      if (ob.sy < CEIL + 6) { ob.gone = true; if (L && !L.cry) L.cry = 'closet.tink'; }
    }
    ob.x = ob.sx; ob.y = ob.sy;
    return false;
  }
  /* where a rib is at `s` of its flight: out along its line and back, on
     a thin leaf (out one side, home the other) */
  function ribAt(ob, s, out) {
    var dx = ob.ex - ob.ox, dy = ob.ey - ob.oy, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var f = Math.sin(Math.PI * s), g = Math.sin(TAU * s) * ob.bw;
    out.sx = ob.ox + dx * f - dy / len * g; out.sy = ob.oy + dy * f + dx / len * g;
  }

  /* ============================================================ THE BOXES

     Every lethal pixel has a box and nothing harmless has one. A stack is
     the Coop's four. A thrown thing has none in its tell and its own all
     the way after; a gift is a gift's. */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var topH = ob.gapY - 9 - CEIL, botY = ob.gapY + ob.gapH;
      if (topH > 0) out.push([ob.x, CEIL, 34, topH]);
      out.push([ob.x - 4, ob.gapY - 9, 42, 9]);
      out.push([ob.x - 4, botY, 42, 9]);
      if (FLOOR - (botY + 9) > 0) out.push([ob.x, botY + 9, 34, FLOOR - (botY + 9)]);
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      var g = giftOf(ob), x = ob.x, y = ob.y;
      if (g === 'patch') out.push([x - 6, y - 6, 13, 13]);
      else if (g === 'hat') out.push([x - 7, y - 4, 14, 9]);
      else if (g === 'shrunk') out.push([x - 6, y - 5, 13, 11]);
      else if (g === 'spin') hangerBoxes(out, x, y, ob.spin);
      else if (ob.fk === K_BLOCK) out.push([x - 6, y - 6, 12, 12]);
      else if (ob.fk === K_SOCK) out.push([x - 5, y - 4, 11, 9]);
      else if (ob.fk === K_LOOSE) hangerBoxes(out, x, y, looseSpin(ob));
      else if (ob.tell > 0) return out;
      else if (ob.fk === K_HANGER) hangerBoxes(out, x, y, ob.spin);
      else if (ob.fk === K_RIB) out.push([x - 5, y - 5, 11, 11]);
      else if (ob.fk === K_SKULL) out.push([x - 7, y - 7, 14, 14]);
      else if (ob.fk === K_BONE) out.push([x - 3, y - 12, 7, 25]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 9, ob.y + ob.dy - 5, 18, 11]);
    }
    return out;
  }

  /* ============================================================ FRANK, DRAWN

     On the room layer, after the shelving and BEFORE the stacks: he is
     behind the lane, every stack passes in front of him, and his colours
     are already a third of the way to the wall. He hangs from his own
     hook at (S.fx, the rail) and everything of him turns about it by
     S.sw. His pose is a function of the conductor's numbers alone, so a
     paused frame holds still. `asm` is how much of him is on the hanger
     (FALL APART puts him back a part a bone). */
  function reach(ax, ay, bx, by, l1, l2, side, out) {
    var dx = bx - ax, dy = by - ay, d = Math.sqrt(dx * dx + dy * dy) || 1, m = l1 + l2 - 0.5;
    if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; d = m; }
    var a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    var ux = (bx - ax) / d, uy = (by - ay) / d;
    out[0] = ax + ux * a - uy * h * side; out[1] = ay + uy * a + ux * h * side; out[2] = bx; out[3] = by;
    return out;
  }
  var CONDUCT = [[-30, 58], [-39, 45], [-22, 44], [-30, 31]];
  var J4 = [0, 0, 0, 0];
  function drawFrank(ctx, S) {
    if (!S || S.on === 0) return;
    var hx = Math.round(S.fx), th = S.sw, ca = Math.cos(th), sa = Math.sin(th);
    if (hx > VW + 60) return;
    var X = function (dx, dy) { return Math.round(hx + dx * ca - dy * sa); };
    var Y = function (dx, dy) { return Math.round(HY0 + dx * sa + dy * ca); };
    var ph = S.t / BEAT, bi = Math.floor(ph), bp = ph - bi, bob = bp < 0.22 ? 1 : 0;
    var falling = S.fa0 >= 0, k = falling ? S.n - S.fa0 : -1;
    var asm = falling ? S.asm : 99, drop = 0, i;
    /* the collapse: for its first second everything of him is still on
       the hanger, and falling off it */
    if (falling && asm === 0 && S.mt < 0.9) { asm = 99; drop = S.mt < 0.25 ? 0 : Math.round(700 * (S.mt - 0.25) * (S.mt - 0.25)); }
    var cut = FLOOR - 16;       /* a falling part is gone once it is in the heap */
    var line = function (x0, y0, x1, y1, t, col) {
      if (Math.max(y0, y1) + drop > cut) return;
      pline(ctx, X(x0, y0), Y(x0, y0) + drop, X(x1, y1), Y(x1, y1) + drop, t, col);
    };
    var blit = function (tile, dx, dy) {
      var yy = Y(dx + tile.w / 2, dy) + drop;
      if (yy + tile.h > cut + 10) return;
      ctx.drawImage(tile.canvas, X(dx + tile.w / 2, dy) - (tile.w >> 1), yy);
    };

    /* the heap on the carpet, while there is one */
    if (falling && S.asm < 8 && S.mt > 0.6) ctx.drawImage(T.heap.canvas, FX0 - 20, FLOOR - 21);

    /* his hanger: the hook over the rod, and the shoulders the coat is on */
    pline(ctx, hx, CEIL - 4, hx, CEIL + 4, 2, P.hangerShade);
    pline(ctx, X(0, 6), Y(0, 6), X(0, 12), Y(0, 12), 2, P.hangerShade);
    pline(ctx, X(0, 30), Y(0, 30), X(-13, 34), Y(-13, 34), 2, P.hangerShade);
    pline(ctx, X(0, 30), Y(0, 30), X(13, 34), Y(13, 34), 2, P.hangerShade);

    /* the legs dance: a swing to the beat, a bend at the knee */
    var sw = Math.sin(Math.PI * ph), aL = 0.24 * sw, aR = -0.2 * sw + 0.06;
    if (S.mode === M_DUET && S.mt > COUNT_IN && S.mt < COUNT_IN + 2.0) aL = -0.5;     /* the kick */
    var legs = [[-5, aL, 5], [5, aR, 4]];
    for (i = 0; i < 2; i++) {
      if (asm < legs[i][2]) continue;
      var hxl = legs[i][0], a = legs[i][1], kx = hxl + Math.sin(a) * 21, ky = 72 + Math.cos(a) * 21 + bob;
      var a2 = a * 0.3 + 0.28 * Math.abs(sw) * (i ? -1 : 1), fx2 = kx + Math.sin(a2) * 19, fy2 = ky + Math.cos(a2) * 19;
      line(hxl, 72 + bob, kx, ky, 4, P.boneEdge); line(kx, ky, fx2, fy2, 4, P.boneEdge); line(fx2, fy2, fx2 - 5, fy2 + 1, 4, P.boneEdge);
      line(hxl, 72 + bob, kx, ky, 2, P.bone); line(kx, ky, fx2, fy2, 2, P.bone);
      line(kx, ky, kx, ky, 3, P.boneShade); line(fx2, fy2, fx2 - 5, fy2 + 1, 2, P.bone);
    }
    if (asm >= 3) blit(T.pelvis, -8, 64 + bob);
    if (asm >= 2) blit(T.coat, -16, 29 + bob);
    if (asm >= 1) blit(T.ribs[Math.min(3, S.ribsOut)], -15, 32 + bob);

    /* the arms: the near one keeps the beat (or makes the move), the far
       one rests on his hip */
    var c0 = CONDUCT[(bi + 3) % 4], c1 = CONDUCT[bi % 4], kk = ease(Math.min(1, bp * 2.6));
    var lx = c0[0] + (c1[0] - c0[0]) * kk, ly = c0[1] + (c1[1] - c0[1]) * kk, rx = 17, ry = 60 + bob;
    var baton = true, m = S.mode, mt = S.mt;
    if (m === M_TOSS || m === M_DUET) {
      if (mt < COUNT_IN) { var w = ease(mt / 0.4); lx += (-24 - lx) * w; ly += (30 - ly) * w; baton = false; }
      else if (mt < COUNT_IN + 0.35) { lx = -42; ly = 52; baton = false; }
    } else if (m === M_RIBS) {
      if (mt < COUNT_IN) { var tap = bp < 0.3 ? 0 : 3; if (bi % 2) { lx = -7 - tap; ly = 38 + (bi % 3) * 4; } else { lx = -34; ly = 40; rx = 6 + tap; ry = 40 + (bi % 3) * 4; } baton = false; }
      else if (mt < COUNT_IN + 3 * BEAT) { lx = bp < 0.4 ? -40 : -12; ly = 42; baton = false; }
    } else if (m === M_SKULL && mt < COUNT_IN) {
      baton = false;
      if (mt < 1.0) { lx = -7; ly = 20 - (mt > 0.5 ? 5 : 0); rx = 7; ry = ly; }
      else { var q = ease((mt - 1.0) / 0.4); lx = -7 + (-16 + 7) * q; ly = 15 + (66 - 15) * q; }
    } else if (falling && k === 12) { lx = -5 + (bp < 0.5 ? 0 : 3); ly = 3; baton = false; }   /* he scratches his hat: something is wrong */
    else if (falling && k === 13 && bp < 0.3) { lx = -11; ly = 17; rx = 11; ry = 17; baton = false; }   /* both hands, and round it comes */
    else if (falling && k >= 13) { lx = -6; ly = 6; baton = false; }       /* the bow: he tips his hat */
    if (S.mourn && !falling) { lx = -3; ly = 44; baton = false; }             /* hat to his chest */
    if (asm >= 6) {
      reach(-11, 35 + bob, lx, ly, 15, 15, 1, J4);
      line(-11, 35 + bob, J4[0], J4[1], 6, P.boneEdge); line(J4[0], J4[1], J4[2], J4[3], 4, P.boneEdge);
      line(-11, 35 + bob, J4[0], J4[1], 4, P.coat); line(-11, 35 + bob, J4[0], J4[1], 1, P.coatShade);
      line(J4[0], J4[1], J4[2], J4[3], 2, P.bone); line(J4[2], J4[3], J4[2], J4[3], 3, P.bone);
      if (baton) line(J4[2], J4[3], J4[2] - 7, J4[3] - 5, 1, P.wireLit);
    }
    if (asm >= 7) {
      reach(11, 35 + bob, rx, ry, 15, 15, -1, J4);
      line(11, 35 + bob, J4[0], J4[1], 6, P.boneEdge); line(J4[0], J4[1], J4[2], J4[3], 4, P.boneEdge);
      line(11, 35 + bob, J4[0], J4[1], 4, P.coat); line(11, 35 + bob, J4[0], J4[1], 1, P.coatShade);
      line(J4[0], J4[1], J4[2], J4[3], 2, P.bone); line(J4[2], J4[3], J4[2], J4[3], 3, P.bone);
    }

    /* the skull: on his neck, in his hands, or out in the room */
    var hatOn = S.hat === 1 && asm >= 9, jaw = (m >= M_TOSS && m <= M_SKULL && mt < COUNT_IN && bp < 0.3) ? 1 : 0;
    var sdx = -8 + Math.round(1.4 * Math.sin(Math.PI * ph)), sdy = 9 + bob, lift = 0;
    var held = m === M_SKULL && mt < COUNT_IN;
    if (held) { if (mt < 0.5) { sdx = -8; } else if (mt < 1.0) { sdx = -8; sdy -= 5; } else { var q2 = ease((mt - 1.0) / 0.4); sdx = -8 + (-17 + 8) * q2; sdy = 4 + (56 - 4) * q2; } }
    if (falling && k >= 13) lift = 4;
    /* HIS HEAD GOES ON BACKWARDS. The skull is the last part home, and it
       lands facing the wall: two beats of the back of his head (the hat
       goes on it all the same), then on the bow's beat he takes it in
       both hands and turns it round - side-on for a moment - to face us. */
    var skullTile = T.fskull[0][jaw];
    if (falling && asm < 99 && (k === 11 || k === 12)) skullTile = T.fskullBack;
    else if (falling && k === 13 && bp < 0.3) skullTile = T.fskullSide;
    if (asm >= 8 && (held || !S.headOut)) {
      blit(skullTile, sdx - 2, sdy);
      if (hatOn && !(S.mourn && !falling)) blit(T.fhat, sdx - 2, sdy - lift);
      else if (hatOn) blit(T.fhat, -12, 38 + bob);
    } else if (asm >= 8) {
      /* headless: the neck, and a little surprise */
      line(0, 26 + bob, 0, 30 + bob, 2, P.bone);
    }
  }

  /* ============================================================ THE DRAWS */

  function clOf(run) { return run && run.ledger ? run.ledger.cl : null; }

  function drawBackdrop(ctx, scroll, obstacles, run) {
    view.run = run || null;
    tileX(ctx, T.wall.canvas, Math.round(scroll * WALL_PAR), CEIL);
    var off = wrap(Math.round(scroll * BACK_PAR), BACK_W);
    tileX(ctx, T.things.canvas, off, CEIL);
    var S = clOf(run);
    if (S && S.dark > 0.01) {
      /* THE HOUSE LIGHTS GO DOWN and one spot is on him, swinging with
         him. Over the wall and the shelving only: the stacks and
         everything thrown are drawn after this, at full strength. */
      ctx.globalAlpha = Math.min(1, S.dark * 0.74);
      ctx.drawImage(T.spot.canvas, Math.round(S.fx + S.sw * 60) - SPOT_CX, CEIL);
      ctx.globalAlpha = 1;
      if (S.bloom > 0) { ctx.fillStyle = 'rgba(255,244,200,' + (0.5 * S.bloom).toFixed(3) + ')'; ctx.fillRect(0, CEIL, VW, LANE); }
    }
    if (S) {
      /* the toy robot counts him in: its eyes light on the beat */
      if (S.mode >= M_TOSS && S.mode <= M_SKULL && S.mt < COUNT_IN && (S.t / BEAT) % 1 < 0.35) {
        var rx = ROBOT_X - off; if (rx < -20) rx += BACK_W;
        if (rx < VW + 10) {
          rect(ctx, rx + ROBOT_LAMPS[0][0] - ROBOT_X - 1, ROBOT_LAMPS[0][1] - 1, 3, 3, P.lensLit);
          rect(ctx, rx + ROBOT_LAMPS[1][0] - ROBOT_X - 1, ROBOT_LAMPS[1][1] - 1, 3, 3, P.lensLit);
        }
      }
      drawFrank(ctx, S);
    }
  }
  function drawCeiling(ctx, scroll) {
    tileX(ctx, T.lid.canvas, Math.round(scroll), 0);
    /* the hangers on the rail applaud: their hooks hop, inside the lid */
    var S = clOf(view.run);
    if (S && S.clap > 0) {
      var up = Math.floor(S.clap * 10) % 2;
      for (var i = 0; i < 12; i++) { var x = 14 + i * 40 + (i % 2) * 9; rect(ctx, x, 14 - up * 3, 3, 1, P.wireLit); rect(ctx, x, 14 - up * 3, 1, 4, P.wireLit); rect(ctx, x + 2, 14 - up * 3, 1, 7, P.wireLit); }
    }
  }
  function drawFloor(ctx, scroll) { tileX(ctx, T.ground.canvas, Math.round(scroll), FLOOR); }

  var MENU_S = { on: 2, fx: FX0, sw: 0.04, t: 0.3, n: 0, mode: 0, mt: 9, fa0: -1, asm: 99, hat: 1, headOut: 0, ribsOut: 0 };
  function drawMenuBackdrop(ctx, scroll) {
    drawBackdrop(ctx, scroll, null, null);
    drawFrank(ctx, MENU_S);
    drawCeiling(ctx, scroll); drawFloor(ctx, scroll);
  }

  function drawPillar(ctx, ob) {
    var x = Math.round(ob.x), top = ob.gapY, bot = ob.gapY + ob.gapH;
    if (x > VW + 8 || x + 42 < -8) return;
    var vT = ob.vT || 0, vB = ob.vB || 0, vC = ob.vC || 0;
    var hT = top - 9 - CEIL, cloth = T.cloth[vT].canvas, th = Math.min(TOP_H, hT);
    if (hT > TOP_H) { var s = Math.min(48 - TOP_H, hT - TOP_H); ctx.drawImage(cloth, 0, TOP_H, 34, s, x, CEIL + TOP_H, 34, s); }
    if (hT > 48) colDown(ctx, cloth, x, CEIL + 48, hT - 48);
    ctx.drawImage(T.hem[vT].canvas, x - 4, top - 9);
    if (th > 0) ctx.drawImage(T.top[vT].canvas, 0, 0, 34, HOOK_H + th, x, CEIL - HOOK_H, 34, HOOK_H + th);
    ctx.drawImage(T.cap[vC].canvas, x - 4, bot);
    var hB = FLOOR - (bot + 9);
    if (hB > 0) colDown(ctx, T.bin[vB].canvas, x, bot + 9, hB);
  }

  function drawLitter(ctx, ob) {
    var x = Math.round(ob.x), y = FLOOR;
    if (x > VW + 4 || x < -20) return;
    if (ob.kind === 0) {            /* buttons */
      for (var i = 0; i < 3; i++) { var bx = x + i * 5 + (hash(ob.seed + i) % 3), c = [P.navy, P.enamelWhite, P.caseOrange][(ob.seed + i) % 3];
        rect(ctx, bx, y + 3 + (i % 2) * 3, 3, 2, c); rect(ctx, bx + 1, y + 3 + (i % 2) * 3, 1, 1, P.outline); }
    } else if (ob.kind === 1) {     /* a sock, flat */
      rect(ctx, x, y + 2, 11, 4, P.sock); rect(ctx, x + 8, y + 2, 3, 7, P.sock); rect(ctx, x, y + 2, 2, 4, P.sockStripe); rect(ctx, x, y + 6, 8, 1, P.sockShade);
    } else if (ob.kind === 2) {     /* a hanger clip */
      rect(ctx, x, y + 3, 7, 3, P.hanger); rect(ctx, x + 2, y + 2, 3, 1, P.wireShade); rect(ctx, x, y + 6, 7, 1, P.hangerShade);
    } else {                        /* two puzzle blocks */
      rect(ctx, x, y + 2, 5, 5, P.puzB); rect(ctx, x, y + 2, 5, 1, mix(P.puzB, '#ffffff', 0.5));
      rect(ctx, x + 7, y + 4, 5, 5, P.puzY); rect(ctx, x + 7, y + 4, 5, 1, mix(P.puzY, '#ffffff', 0.5));
    }
  }
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    var x = Math.round(ob.x + ob.dx), y = Math.round(ob.y + ob.dy);
    if (x > VW + 30 || x < -30) return;
    var pulse = 0.5 + 0.5 * Math.sin((ob.age || 0) * 4 + (ob.phase || 0));
    glow(ctx, x, y, 15, 'rgba(147,216,189,' + (0.34 + 0.22 * pulse).toFixed(3) + ')', 'rgba(95,174,154,0.16)', 'rgba(95,174,154,0)');
    ctx.drawImage(T.turtle.canvas, x - 10, y - 6);
  }
  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'litter') drawLitter(ctx, ob);
    else if (ob.type === 'boon') drawBoon(ctx, ob);
  }

  function spr(ctx, frames, spin, x, y) {
    var t = frames[frameOf(spin, frames.length)];
    blitBelowCeil(ctx, t.canvas, Math.round(x) - (t.w >> 1), Math.round(y) - (t.h >> 1));
  }
  /* (A GIFT GLOWS, and the glow is the house's: the engine lays it behind
     every power-up drop in this room - `giftGlow` - so the sprites here
     wear none of their own. Nothing lethal in this closet has a light.) */
  function drawGift(ctx, ob, g) {
    var x = Math.round(ob.x), y = Math.round(ob.y), a = ob.age || 0;
    if (g === 'patch') {
      blitBelowCeil(ctx, T.patch.canvas, x - 8, y - 8);
    } else if (g === 'hat') {
      spr(ctx, T.hatGift, Math.sin(a * 5) * 0.5, x, y);
    } else if (g === 'shrunk') {
      blitBelowCeil(ctx, T.shrunk.canvas, x - 8, y - 7 + Math.round(Math.sin(a * 6)));
    } else {
      spr(ctx, T.hangerSpin, ob.spin, x, y);
    }
  }

  /* the dotted loop of a hanger, its inside lit; the bright dots march
     the way it will go */
  function drawLoop(ctx, ob) {
    var lp = loopOf(ob.b), x = Math.round(ob.cx) - LOOP_A - LOOP_PAD, y = Math.round(ob.cy) - ob.b - LOOP_PAD;
    var p = Math.floor((ob.age || 0) * 9) % 3;
    ctx.drawImage(lp.fill.canvas, x, y);
    ctx.drawImage(lp.ring[ob.dir > 0 ? p : 2 - p].canvas, x, y);
  }
  var RP = { sx: 0, sy: 0 };
  function drawThrown(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), a = ob.age || 0, i, telling = ob.tell > 0;
    var march = Math.floor(a * 9);
    if (ob.fk === K_HANGER) {
      if (ob.lead) drawLoop(ctx, ob);
      if (telling) {
        /* on the rail (or in his hand), rattling: still harmless */
        var j = ob.rail ? (hash(Math.floor(a * 30)) % 3) - 1 : 0;
        ctx.drawImage(T.hangerDim[ob.rail ? 0 : 2].canvas, x - HANGER_H + j, y - HANGER_H);
      } else {
        if (ob.ph === 2) for (i = 3; i >= 1; i--) {
          var gt = ob.th - i * 0.085;
          if (gt > 0) spr(ctx, T.hangerGhost, ob.spin - i * 0.7 * ob.dir, ob.cx + LOOP_A * Math.cos(gt), ob.cy + ob.dir * ob.b * Math.sin(gt));
        }
        spr(ctx, T.hangerRed, ob.spin, x, y);
      }
    } else if (ob.fk === K_RIB) {
      /* its line, dotted evenly from his chest to its far end; the bright
         dots run out along it */
      var ldx = ob.ex - ob.ox, ldy = ob.ey - ob.oy, ln = Math.sqrt(ldx * ldx + ldy * ldy) || 1, nd = Math.floor(ln / 11);
      for (i = 2; i <= nd; i++) pathDot(ctx, ob.ox + ldx * i / nd, ob.oy + ldy * i / nd, (i - march + 3000) % 4 === 0);
      if (!telling) spr(ctx, T.rib, ob.spin, x, y);
    } else if (ob.fk === K_SKULL) {
      drawSkullPath(ctx, ob, march);
      if (!telling) spr(ctx, ob.hatOn ? T.skull : T.skullBare, ob.spin, x, y);
    } else if (ob.fk === K_BONE) {
      if (telling) {
        /* its column, dotted, the bright dot climbing; its spot on the carpet */
        for (i = 0; i < 16; i++) pathDot(ctx, x, FLOOR - 8 - i * 13, (i + march) % 4 === 0);
        var hot = ob.tell < 0.5;
        rect(ctx, x - 5, FLOOR - 3, 11, 2, hot ? P.markHot : P.mark); rect(ctx, x - 3, FLOOR - 5, 7, 2, hot ? P.markHot : P.mark); rect(ctx, x - 1, FLOOR - 7, 3, 2, hot ? P.markHot : P.mark);
      } else {
        /* up its column in a streak, the column flashing as it goes */
        ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x - 12, CEIL, 25, LANE);
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(x - 1, y + 10, 3, Math.max(0, FLOOR - y - 10));
        ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x - 3, y + 10, 7, Math.max(0, Math.min(40, FLOOR - y - 10)));
        blitBelowCeil(ctx, T.femur.canvas, x - 4, y - 13);
      }
    }
  }
  function drawSkullPath(ctx, ob, march) {
    var fy = FLOOR - SK_R, n = 0, x, y, j, seq = [ob.a0, ob.a1, ob.a2, SK_LOW, SK_LOW];
    if (ob.ph < 2) for (x = ob.ox; x > ob.x1; x -= 9) { y = ob.oy + (fy - ob.oy) * (ob.ox - x) / Math.max(1, ob.ox - ob.x1); pathDot(ctx, x, y, (n++ + march) % 3 === 0); }
    var x0 = ob.x1;
    for (j = 0; j < seq.length && x0 > 10; j++) {
      var len = hopLen(seq[j]);
      if (ob.ph < 3) for (x = x0; x > Math.max(10, x0 - len); x -= 9) { var u = (x0 - x) / len; pathDot(ctx, x, fy - seq[j] * 4 * u * (1 - u), (n++ + march) % 3 === 0); }
      x0 -= len;
    }
    /* and home, low */
    var lenB = SK_BACK * 2 * Math.sqrt(2 * SK_LOW / SK_G);
    for (x = 10; x < ob.ox; x += 12) { var ub = ((x - 10) % lenB) / lenB; pathDot(ctx, x, fy - SK_LOW * 4 * ub * (1 - ub), false); }
  }

  function drawDrop(ctx, ob) {
    var g = giftOf(ob);
    if (g) { drawGift(ctx, ob, g); return; }
    if (ob.fk >= K_HANGER) { drawThrown(ctx, ob); return; }
    if (ob.fk === K_BLOCK) spr(ctx, T.block[ob.shape || 0], ob.spin, ob.x, ob.y);
    else if (ob.fk === K_SOCK) spr(ctx, T.sock, ob.spin, ob.x, ob.y);
    /* a hanger that simply fell off the rail is the closet's own WHITE:
       red is Frank's, and red comes back */
    else spr(ctx, T.hanger, looseSpin(ob), ob.x, ob.y);
  }
  /* on the carpet: a faller's shadow; a bone waiting on its spot (in the
     floor band, where nothing can touch it) */
  function drawDropSpot(ctx, ob) {
    var x = Math.round(ob.x);
    if (ob.fk === K_BONE && !giftOf(ob)) {
      if (ob.tell > 0) { var j = ob.tell < 0.5 ? (hash(Math.floor((ob.age || 0) * 30)) % 3) - 1 : 0; ctx.drawImage(T.femurFlat.canvas, x - 13 + j, FLOOR + 5); }
      return;
    }
    if (ob.fk === K_SKULL && !giftOf(ob) && !(ob.tell > 0)) { Tint.rect(ctx, x - 9, FLOOR + 2, 18, 3, P.carpetDeep, 9); return; }
    if (ob.fk >= K_HANGER && !giftOf(ob)) return;
    var k = clamp((ob.y - CEIL) / LANE, 0, 1), w = 3 + Math.round(5 * k);
    Tint.rect(ctx, x - w, FLOOR + 2, w * 2, 2, P.carpetDeep, 3 + Math.round(5 * k));
  }
  function drawDropSplat(ctx, ob) {
    if (ob.fk >= K_HANGER || ob.pop) return;
    var x = Math.round(ob.x), g = giftOf(ob);
    if (g) return;
    if (ob.fk === K_BLOCK) ctx.drawImage(T.block[ob.shape || 0][(ob.shape || 0) * 4 % TURN_N].canvas, x - 11, FLOOR - 13);
    else if (ob.fk === K_SOCK) ctx.drawImage(T.sock[0].canvas, x - 9, FLOOR - 11);
    else ctx.drawImage(T.hanger[0].canvas, x - HANGER_H, FLOOR - 21);
  }

  /* THE OVERLAY: FALL APART's theatre on the carpet and in its lit column */
  function drawOverlay(ctx, obstacles, run) {
    var S = clOf(run);
    if (!S || S.fa0 < 0) return;
    var k = S.n - S.fa0, i;
    if (k <= 12) {
      /* ALL NINE COLUMNS, floor to rail, from the moment he falls: eight
         warm (a bone is coming up each), and THE MISSING BEAT cool and
         bright, named, once it is chosen */
      for (i = 0; i < COLS; i++) {
        var cx = colX(i), fired = k - 4 > i;
        if (i === S.safe) {
          ctx.fillStyle = 'rgba(190,255,220,0.42)'; ctx.fillRect(cx - 15, CEIL, 31, LANE);
          ctx.fillStyle = '#eafff2'; ctx.fillRect(cx - 15, CEIL, 1, LANE); ctx.fillRect(cx + 15, CEIL, 1, LANE);
          rect(ctx, cx - 12, FLOOR - 2, 25, 2, '#eafff2');
          Font.draw(ctx, 'SAFE', cx + 1, CEIL + 5, { scale: 1, colour: '#ffffff', align: 'center', shadow: P.outline });
        } else if (!fired) {
          var pulse = (Math.floor(S.t * 8) + i) % 2;
          ctx.fillStyle = 'rgba(255,150,60,' + (S.safe < 0 ? 0.10 : (pulse ? 0.20 : 0.13)) + ')'; ctx.fillRect(cx - 12, CEIL, 25, LANE);
        }
      }
    }
    /* his bones skitter out along the carpet to their spots */
    for (i = 0; i < COLS; i++) {
      if (i === S.safe) continue;
      var t0 = 0.6, t1 = 1.0 + i * BEAT;
      if (S.mt < t0 || S.mt >= t1) continue;
      var u = ease((S.mt - t0) / (t1 - t0)), bx = Math.round(FX0 + (colX(i) - FX0) * u);
      ctx.drawImage(T.femurFlat.canvas, bx - 13, FLOOR + 5 + (Math.floor(S.mt * 14 + i) % 2));
    }
  }

  /* THE FRONT: the move's name over him, in the lid, and three pips for
     the count */
  function drawFront(ctx, run, state) {
    var S = clOf(run);
    if (!S || S.on !== 2 || !S.mode || state !== 'play') return;
    var name = MOVE_NAME[S.mode], x = Math.round(S.fx);
    if (S.mode !== M_FALL && S.mt < COUNT_IN && !(S.warnWait > 0.2)) {     /* (not over a banner of his own) */
      /* THE DANCE CARD: the move, big, for the count-in, and three pips */
      Font.draw(ctx, '♪ ' + name + ' ♪', 240, 78, { scale: 2, colour: P.hardHat, align: 'center', outline: P.outline });
      var b = Math.min(3, Math.floor(S.mt / BEAT) + 1);
      for (var i = 0; i < 3; i++) { rect(ctx, 225 + i * 12 - 1, 96, 8, 6, P.outline); rect(ctx, 225 + i * 12, 97, 6, 4, i < b ? P.hardHat : '#5a4a34'); }
      return;
    }
    Font.draw(ctx, '♪ ' + name, x, 2, { scale: 1, colour: P.hardHat, align: 'center', shadow: P.outline });
  }

  /* ============================================================ THE COVER

     The shelving going by, Frank on his hanger between the shirts
     tipping his fedora, one white hanger looping round the doodad. The
     scenery is the bay's own baked sheets at the card's scale; nothing
     here rolls dice or keeps a clock but S.t. */
  function scaled(ctx, canvas, sx, sy, sw, sh, dx, dy, k) {
    var w = Math.max(1, Math.round(sw * k)), h = Math.max(1, Math.round(sh * k));
    var was = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(canvas, sx, sy, sw, sh, Math.round(dx), Math.round(dy), w, h);
    ctx.imageSmoothingEnabled = was;
  }
  var CLOTH_COL = [[P.snow, P.snowShade, P.carrot], [P.navy, P.navyDark, P.gold], [P.marl, P.marlDark, P.marlLit], [P.quilt, P.quiltDark, P.quiltLit]];
  var COVER = {
    ink: P.outline,
    halo: { colour: '#fffbe0', strength: 4 },
    back: function (ctx, S) {
      var k = S.k, tw = Math.round(BACK_W * k), off = wrap(Math.round(S.s * BACK_PAR), tw);
      rect(ctx, S.x, S.y, S.w, S.h, P.wall);
      rect(ctx, S.x, S.top, S.w, Math.round(S.lane * 0.4), rgba(P.wallLit, 0.35));
      for (var x = S.x - off; x < S.x + S.w; x += tw) scaled(ctx, T.things.canvas, 0, 0, BACK_W, LANE, x, S.top, k);
      /* Frank, keeping station at the right; he tips his hat every other second */
      var f = T.coverFore[(S.t % 2.4) < 0.7 ? 1 : 0];
      scaled(ctx, f.canvas, 0, 0, f.w, f.h, S.x + S.w - Math.round(64 * k) - 2, S.top - Math.round(4 * k), k * 1.25);
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var ch = Math.max(2, Math.round(9 * S.k)), ov = Math.max(1, Math.round(4 * S.k));
      if (end === 'top') {
        var C = CLOTH_COL[((p.i % 4) + 4) % 4];
        rect(ctx, x, y, w, h, P.outline); rect(ctx, x + 1, y, w - 2, h, C[0]);
        rect(ctx, x + w - 3, y, 2, h, C[1]);
        for (var yy = y + 4; yy < y + h - ch; yy += 5) rect(ctx, x + 2 + ((yy * 7) % Math.max(1, w - 5)), yy, 2, 1, C[2]);
        rect(ctx, x + 2, y, w - 4, 1, P.hanger);
        rect(ctx, x - ov, y + h - ch, w + ov * 2, ch, P.outline); rect(ctx, x - ov + 1, y + h - ch + 1, w + ov * 2 - 2, Math.max(1, ch - 2), C[0]);
      } else {
        var pale = p.i & 1, body = pale ? P.binPale : P.bin, sh = pale ? P.binPaleShade : P.binShade;
        rect(ctx, x, y, w, h, P.outline); rect(ctx, x + 1, y, w - 2, h, body); rect(ctx, x + w - 3, y, 2, h, sh);
        var bh = Math.max(5, Math.round(30 * S.k));
        for (var by = y + ch; by < y + h; by += bh) { rect(ctx, x + 1, by, w - 2, 1, '#ffffff'); if (by + 3 < y + h) rect(ctx, x + (w >> 1) - 2, by + 2 + (S.big ? 1 : 0), 4, S.big ? 2 : 1, P.binSlot); }
        var cc = [P.wood, P.black, P.black, P.hamper][((p.i % 4) + 4) % 4];
        rect(ctx, x - ov, y, w + ov * 2, ch, P.outline); rect(ctx, x - ov + 1, y + 1, w + ov * 2 - 2, Math.max(1, ch - 2), cc);
        if (((p.i % 4) + 4) % 4 === 1) for (var i = 0; i < 3; i++) rect(ctx, x - ov + 2 + i * Math.max(2, (w >> 2)), y + 1, Math.max(1, (w >> 2) - 1), Math.max(1, ch - 2), [P.puzR, P.puzY, P.puzB][i]);
      }
    },
    ceiling: function (ctx, S) {
      var h = S.top - S.y;
      rect(ctx, S.x, S.y, S.w, h, mix(P.wallDim, P.wallDeep, 0.6));
      rect(ctx, S.x, S.y + Math.max(0, h - 4), S.w, 1, P.wireShade);
      rect(ctx, S.x, S.y + Math.max(0, h - 3), S.w, 2, P.wireLit);
      rect(ctx, S.x, S.top - 1, S.w, 1, P.outline);
    },
    floor: function (ctx, S) {
      rect(ctx, S.x, S.floor, S.w, S.y + S.h - S.floor, P.carpet);
      rect(ctx, S.x, S.floor, S.w, 1, P.outline);
      if (S.y + S.h - S.floor > 2) rect(ctx, S.x, S.floor + 1, S.w, 1, P.carpetLit);
    },
    drop: function (ctx, d, S) {
      var z = Math.max(2, Math.round(5 * S.k * 1.3));
      rect(ctx, d.x - z - 1, d.y - z - 1, z * 2 + 2, z + 2, P.outline); rect(ctx, d.x - z - 1, d.y - 1, z + 2, z + 2, P.outline);
      rect(ctx, d.x - z, d.y - z, z * 2, z, P.puzR); rect(ctx, d.x - z, d.y, z, z, P.puzR);
    },
    /* the loop round the doodad, and the hanger on it */
    over: function (ctx, S) {
      var d = S.doodad, rx = Math.round(S.w * 0.36), ry = Math.max(4, Math.round(S.gapH * 0.42)), cx = d.x + Math.round(rx * 0.35), cy = d.y, i;
      var n = S.big ? 22 : 14, yy;
      for (yy = -ry + 1; yy < ry; yy++) { var ww = Math.round(rx * Math.sqrt(1 - yy * yy / (ry * ry))) - 1, y0 = cy + yy; if (ww > 0 && y0 > S.top && y0 < S.floor) rect(ctx, Math.max(S.x, cx - ww), y0, Math.min(S.x + S.w, cx + ww) - Math.max(S.x, cx - ww), 1, 'rgba(255,255,255,0.22)'); }
      for (i = 0; i < n; i++) {
        var a = i * TAU / n, px = Math.round(cx + rx * Math.cos(a)), py = Math.round(cy + ry * Math.sin(a));
        if (py <= S.top || py >= S.floor - 1) continue;
        if (S.big) rect(ctx, px - 1, py - 1, 3, 3, P.outline);
        rect(ctx, px, py, 1, 1, '#ffffff');
      }
      var ha = S.t * 2.2, hx = Math.round(cx + rx * Math.cos(ha)), hy = Math.round(cy + ry * Math.sin(ha));
      var z = Math.max(3, Math.round(11 * S.k)), sp = S.t * 9, ca = Math.cos(sp), sa = Math.sin(sp);
      if (hy - z > S.top && hy + z < S.floor) {
        var pts = [[-z, z * 0.4], [z, z * 0.4], [0, -z * 0.3]], q = [];
        for (i = 0; i < 3; i++) q.push([hx + pts[i][0] * ca - pts[i][1] * sa, hy + pts[i][0] * sa + pts[i][1] * ca]);
        for (i = 0; i < 3; i++) pline(ctx, q[i][0], q[i][1], q[(i + 1) % 3][0], q[(i + 1) % 3][1], S.big ? 3 : 2, P.outline);
        for (i = 0; i < 3; i++) pline(ctx, q[i][0], q[i][1], q[(i + 1) % 3][0], q[(i + 1) % 3][1], 1, '#ffffff');
      }
    }
  };

  /* THE SPOT: the house lights as one sheet - dusk over the whole lane
     but for a cone from the rail down onto him, warm at its heart. Wide
     enough to follow him as he swings. */
  var SPOT_W = 1100, SPOT_CX = 550;
  function bakeSpot() {
    var t = makeCanvas(SPOT_W, LANE), c = t.ctx, y, x;
    for (y = 0; y < LANE; y++) {
      var half = 20 + y * 0.30, soft = 16 + y * 0.10;
      c.fillStyle = 'rgba(40,24,52,0.62)';
      c.fillRect(0, y, SPOT_CX - half - soft, 1); c.fillRect(SPOT_CX + half + soft, y, SPOT_W - SPOT_CX - half - soft, 1);
      for (x = 0; x < soft; x += 2) {
        c.fillStyle = 'rgba(40,24,52,' + (0.62 * (1 - x / soft)).toFixed(3) + ')';
        c.fillRect(Math.round(SPOT_CX - half - soft + x), y, 2, 1); c.fillRect(Math.round(SPOT_CX + half + soft - x - 2), y, 2, 1);
      }
      c.fillStyle = 'rgba(255,236,170,0.20)'; c.fillRect(Math.round(SPOT_CX - half), y, Math.round(half * 2), 1);
    }
    return t;
  }

  /* ============================================================ BUILD */

  function build() {
    if (T.wall) return;
    var i;
    T.wall = bakeWall(); T.things = bakeThings(); T.lid = bakeLid(); T.ground = bakeGround();
    T.cloth = []; T.hem = []; T.top = []; T.bin = []; T.cap = [];
    for (i = 0; i < GARMENTS; i++) { T.cloth.push(bakeCloth(i)); T.hem.push(bakeHem(i)); }
    for (i = 0; i < GARMENTS; i++) T.top.push(bakeTop(i));
    for (i = 0; i < BINS; i++) T.bin.push(bakeBin(i));
    for (i = 0; i < CAPS; i++) T.cap.push(bakeCap(i));
    T.hanger = bakeHanger('#ffffff', P.hangerShade, P.outline);
    T.hangerRed = bakeHanger(P.hangRed, P.hangRedShade, P.outline);
    T.hangerGhost = ghosts(T.hangerRed, 0.32);
    T.hangerDim = bakeHanger(P.hangRed, P.hangRedShade, P.wallDeep);
    T.spot = bakeSpot();
    T.hangerSpin = bakeHanger(P.spinLit, P.spin, P.spinDark);
    T.block = [bakeBlock(0), bakeBlock(1), bakeBlock(2)];
    T.sock = bakeSock();
    var m = makeCanvas(17, 18); paintSkull(m.ctx, 1, 0, false, true, false); T.skull = bakeRot(outlined(m, P.outline), TURN_N);
    m = makeCanvas(15, 18); paintSkull(m.ctx, 0, 0, false, false, false); T.skullBare = bakeRot(outlined(m, P.outline), TURN_N);
    m = makeCanvas(17, 9); paintRib(m.ctx, 1, 1, false); T.rib = bakeRot(outlined(m, P.outline), TURN_N);
    m = makeCanvas(9, 27); paintFemur(m.ctx, 1, 1, false); T.femur = outlined(m, P.outline);
    m = makeCanvas(9, 27); paintFemur(m.ctx, 1, 1, true); T.femurFlat = bakeRot(outlined(m, P.boneEdge), 4)[1];
    T.patch = bakePatch(); T.shrunk = bakeShrunk(); T.hatGift = bakeHatGift(); T.turtle = bakeTurtle();
    T.loops = []; for (i = 0; i < LOOP_BS.length; i++) T.loops.push(bakeLoop(LOOP_BS[i]));
    T.coat = bakeTorso(0, true, false);
    T.ribs = []; for (i = 0; i < 4; i++) T.ribs.push(bakeTorso(i, false, true));
    T.pelvis = bakePelvis();
    T.fskull = [[bakeFarSkull(false, false), bakeFarSkull(false, true)]];
    m = makeCanvas(17, 19); paintSkullBack(m.ctx, 1, 0); T.fskullBack = outlined(m, P.boneEdge);
    m = makeCanvas(17, 19); paintSkullSide(m.ctx, 1, 0); T.fskullSide = outlined(m, P.boneEdge);
    m = makeCanvas(17, 9); paintHat(m.ctx, 1, 0, true); T.fhat = outlined(m, P.boneEdge);
    T.heap = bakeHeap();
    /* Frank for the cover, standing still: hat on, and hat tipped */
    T.coverFore = [];
    for (i = 0; i < 2; i++) {
      var f = makeCanvas(64, 150), S = { on: 2, fx: 40, sw: i ? 0.12 : 0.03, t: i ? 0.05 : 0.3, n: 14, mode: i ? M_FALL : 0, mt: 9, fa0: i ? 0 : -1, asm: 99, hat: 1, headOut: 0, ribsOut: 0 };
      f.ctx.translate(0, -CEIL + 10);
      drawFrank(f.ctx, S);
      T.coverFore.push(f);
    }
  }

  /* ============================================================ THE TUNE

     The finale of the Jungle. MEASURED, headless, the shared harness's
     stock pilot (it threads the gaps, never dodges, never steers):
       lives 0, 60 s    about 1.6 hits a minute over twelve seeds, best
                        scores 9-50 (round 1: 2.7, best 14-20, and never
                        once as far as FALL APART)
       lives 99, 90 s   about 9 (round 1: 13.3)
       per throw        toss about 1 in 5, duet 1 in 4, ribs 1 in 5, the
                        skull 1 in 14, at top speed, for a pilot that
                        holds its line; FALL APART 0 in 8 for one that
                        steps to the SAFE column
       the conductor    rail hangers from 3, Frank at 8, DUET 12, RIBS 15,
                        HEADS UP 19, FALL APART 23 and every 26 s after.
       speed    116 -> 180;  gap 104 -> 82 (never under 82 beneath a
                killing rail);  spacing 228 -> 186
       drops    from 5, 3.0 s -> 1.9: LESS FALLS HERE than anywhere else
                this deep in the house (round 1: from 3, 1.8 -> 0.95, and
                the fallers were the bay's biggest killer) - the air is
                already full of what he throws - and nothing falls at all
                while he lies in a heap
       gifts    per drop the patch .09, the shrunk shirt .07, the purple
                hanger .065, a fedora off the shelf .032: the same gifts a
                minute as before, out of fewer drops. His own fedora is
                knocked off about one throw in five, and thrown to you on
                every bow; the turtle .028 */
  var TUNE = {
    speedStart: 116, speedMax: 180, speedRamp: 0.85,
    gapStart: 104, gapMin: 82, gapRamp: 0.31,
    spacingStart: 228, spacingMin: 186, spacingRamp: 0.44,
    gapDrift: 52,
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,
    dropScore: 5, dropEvery: 3.0, dropEveryMin: 1.9, dropEveryRamp: 0.03,
    dropAheadMin: 110, dropAheadMax: 220, dropFallMin: 4, dropFallMax: 30,
    spicyChance: 0.09, sourChance: 0.07, whirlChance: 0.065, goldChance: 0.032,
    boonChance: 0.028, boonGap: 10
  };

  var FORCE = { frank: M_TOSS, bones: M_TOSS, toss: M_TOSS, duet: M_DUET, ribs: M_RIBS, skull: M_SKULL, fall: M_FALL, encore: 9 };

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, tiles: T,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: CEIL_KILLS, END_MIN: END_MIN,
    DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME, GOLD_GIFT: true,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat,
    drawOverlay: drawOverlay, drawFront: drawFront,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop,
    makeLitter: makeLitter, makeBoon: makeBoon,
    stepDrop: stepDrop, stepWorld: stepWorld, stepScreen: stepScreen, rectsFor: rectsFor,
    TUNE: TUNE,
    /* for the headless checks */
    tally: tally,
    force: function (what) { if (what === 'off') view.off = true; else view.force = FORCE[what] || 0; }
  };
})();
