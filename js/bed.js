/* ------------------------------------------------------------------
   Land of Doodads - THE LAB / THE BED (7-3)

   Up on the loft bed in the third bedroom, at night, under the LED
   strip: the white duvet, the pillows, the red blanket, the triangle
   sheet showing at the mattress's edge, the shutters behind, the cube
   shelf with the green castle on it at the head end, the toy net in the
   corner - and everybody who lives up here. The grey shark, the blue
   seal with the enormous eyes, the penguin, the yellow one on the green
   turtle, the fluffy googly one, the cocoa mug, the pug in the bunny
   suit, the elephant, the mouse. And the hedgehog.

   THE BED BOUNCES BACK. SO DOES EVERYONE ON IT.
     - THE FLOOR IS THE DUVET AND IT NEVER KILLS: it throws the doodad
       back up, harder the harder he lands (FLOOR_BOUNCE). It dents under
       him and the dent runs out both ways as a ripple.
     - THE LOWER HALF OF EVERY PILLAR IS A TOWER OF STUFFED ANIMALS, and
       it is SOFT (ob.soft): its top is a trampoline, its side shoves
       him back, it squashes, its eyes go wide and it squeaks. Every
       animal watches him go by.
     - THE UPPER HALF IS HARD: a strip of the cube shelf, the blue tin,
       the green castle, hanging from the ceiling line with a coloured
       toy bin at its foot. That, and the strip, are what kill.
   ROUND AND FUZZY IS SAFE. SQUARE AND SHARP IS NOT. That is the whole
   grammar, and it holds for everything in the bay: plush falling out
   of the toy net bonks him down and squeaks (a peg or a toy car, small
   and square and glinting, does not forgive); the pillows of the pillow
   fight shove him; the shark only wants a hug and carries him off left.
   ONE PLUSH HAS A POINT: the hedgehog, on the duvet between towers from
   8, the only bristling thing on the bed. From 16 a bounce beside one
   throws it in the air too.

   THE ROOM'S RULE (js/lab.js): whatever is the colour of the light is
   not there. Here it is the toy bin at the foot of each hard top: under
   its own colour it is a ghost, and the gap is 40 px taller. Each
   colour's bin has its own face (red squares, yellow dots, green slats,
   blue slopes), so hue is never the only cue.

   HOW A PILLAR IS TWO OBSTACLES. `ob.soft` is the whole obstacle's, so
   the pillar proper is the plush tower (soft, boxes below the gap) and
   its hard top is a companion: a 'spike' with `cap: true`, born for it
   in stepWorld while the pillar is still off the right edge, carrying
   the pillar's number (`pid`) and following its x and its gap's top
   every frame. Each draws and boxes itself from its own numbers.

   THE LID IS THE STRIP AND IT KILLS.

   Gifts: the heat is the COCOA MUG, steaming; the sour a tiny grey
   MOUSE; the +5 the yellow one, in gold; the spare life the PUG in the
   bunny suit, asleep on a pillow (GOOD NIGHT BACON / I MEAN PUG).

   Same discipline as every other level file: everything is baked once
   in build(); no draw rolls a die or moves a clock. Sounds are defined
   here and played only through the ledger.
------------------------------------------------------------------ */
'use strict';

var Bed = (function () {

  var R = Lab.P, LED = Lab.LED, led = Lab.led;
  var CEIL = Lab.CEIL, FLOOR = Lab.FLOOR;
  var wrap = Lab.wrap, hash = Lab.hash, mix = Lab.mix, shades = Lab.shades;
  var glow = Lab.glow, blitBelowCeil = Lab.blitBelowCeil, rgba = Lab.rgba;
  var LANE_H = FLOOR - CEIL;                       /* 218 */

  /* P: this bay's own pigments (the engine never reads P) */
  var P = {
    outline: '#16101c', void: '#0c0814', fur: '#2a1e30',
    wall: R.wall, wallLit: '#dedacf', wallShade: '#b3ad9f',
    white: R.white, whiteLit: '#ffffff', whiteShade: R.whiteShade, whiteDeep: '#a9adb4',
    louver: '#f1efe9', louverLit: '#ffffff', louverShade: '#c2c4c8', louverGap: '#8f9198',
    duvet: R.duvet, duvetLit: '#ffffff', duvetShade: '#d5d2c8', duvetDeep: '#b4b0a4',
    blanket: R.blanket, blanketLit: '#d0343c', blanketDeep: '#7a1218',
    sheetRed: R.sheetRed, sheetNavy: R.sheetNavy, sheetWhite: R.sheetWhite, sheetSky: '#8fc6d8',
    shark: R.shark, sharkBelly: '#ddd8cc', sharkDark: '#2a2a32', sharkMouth: '#b3202a',
    seal: R.seal, sealLit: '#5f8ae8', sealWhite: '#eef0f4', sealNose: '#7f93a8',
    peng: '#1e1e26', pengWhite: '#f2f2f2', pengEye: '#3f8fe0', beak: R.beak,
    turtle: R.turtle, turtleLit: '#96a84c', chum: R.duck, chumOrange: R.duckOrange,
    octo: R.octo, octoPink: R.octoPink, octoFace: '#f2e23a', octoTop: '#ffc85a',
    mug: '#f6f4f0', cocoa: '#8a5a2e', cocoaLit: '#d9a868', carrot: '#f08a2a',
    pugSuit: '#f8f6f2', pugPink: '#ff9ab8', pugTan: '#d9a868', pugMask: '#1c1a1e',
    eleph: '#8a8f98', elephDark: '#6c7078', elephLit: '#a8adb6',
    mouse: '#9a9aa4', mousePink: '#f0a8c0',
    hog: '#7a5632', hogDark: '#3a2616', hogTip: '#f0e2c0', hogFace: '#e8d2a8',
    peg: R.blue, car: R.red,
    tin: '#1c2f6a', tinLit: '#4a66b8', tinDeep: '#101c44', clasp: '#ffd21f',
    castle: '#3fae5a', castleLit: '#8fdc8a', castleDeep: '#1f7a3c', castleSky: '#4aa8c8',
    bin: '#9a9da2', binLit: '#b8bbc0', binDeep: '#6e7178',
    gold: '#f6c63a', goldHi: '#fff3b0', goldDeep: '#a8761a',
    lifeJade: '#5fae9a', lifePale: '#93d8bd'
  };

  var FX = {
    motes: '#fff6dc', motesHi: '#ffffff',          /* lint in the strip's light        */
    puff: '#ffffff', puffHi: '#f4f0e6',            /* a plush letting go: stuffing     */
    ground: '#f2f0ea', groundHi: '#ffffff',        /* feathers off the duvet           */
    splat: '#e8e4da', splatHi: '#ffffff',          /* a toy bursting into fluff        */
    hot: '#8a5a2e', hotMid: '#d9a868', hotHi: '#fff0d0',   /* cocoa                    */
    heat: '#ff7a3a', heatEdge: '#8a3a1e',
    glowCore: '255,236,200', glowEdge: '255,138,58'
  };

  var WARN = {
    drop:   ['▼ THE TOY NET LEAKS ▼', 'SOFT IS SAFE. SQUARE HURTS'],
    spike:  ['▲ HEDGEHOG ▲', 'THE ONE PLUSH WITH A POINT'],
    ceil:   ['▲ THE LED STRIP ▲', 'IT IS LIVE. DO NOT TOUCH.'],
    round:  ['ROUND IS SAFE', 'SQUARE IS NOT'],
    light:  ['WATCH THE LIGHT', 'A BIN ITS COLOUR IS GONE'],
    shark:  ['▲ SHARK ▲', 'IT ONLY WANTS A HUG'],
    pop:    ['THE BED THROWS EVERYONE', 'HEDGEHOGS INCLUDED'],
    pillow: ['PILLOW FIGHT', 'SOFT. BUT THEY SHOVE.'],
    pug:    ['GOOD NIGHT BACON', 'I MEAN PUG']
  };

  var PREVIEW = { back: P.wall, backAlt: P.wallShade, seam: P.outline,
                  beam: P.seal, beamDark: '#1c3a80', beamLight: P.sealLit,
                  ground: P.duvet, groundDark: P.duvetShade, groundHi: P.duvetLit,
                  spike: P.hog, spikeHi: P.hogTip, air: '#fff6dc', gloom: P.void };

  var END_MIN = Lab.END_MIN, CEIL_KILLS = Lab.CEIL_KILLS;
  var BOON_NAME = 'PUG', GOLD_NAME = 'GOLD SQUISH';
  var DROP_GRAV = 230, SPLAT_TIME = 1.6;

  /* THE TUNE. A bouncy breather between the Den and the Brick City: 0.9
     of the Kitchen's mean (MASTER section 5). The floor cannot kill, so
     all of the difficulty is overhead. */
  var TUNE = {
    speedStart: 114, speedMax: 178, speedRamp: 0.85,   /* the Kitchen's pace                              */
    gapStart: 104, gapMin: 84, gapRamp: 0.31,          /* never under 84: a tower's top THROWS him at the
                                                          hard half, and 84 is what its hardest throw fits */
    spacingStart: 230, spacingMin: 188, spacingRamp: 0.44,
    gapDrift: 52,
    spikeScore: 8, spikeChance: 0.30, spikeChanceMax: 0.55,   /* the hedgehogs, from 8                    */
    dropScore: 5, dropEvery: 1.7, dropEveryMin: 0.8, dropEveryRamp: 0.03,   /* the toy net, from 5: it rains plush,
                                                          and two in five of them are not plush         */
    dropAheadMin: 150, dropAheadMax: 270, dropFallMin: 4, dropFallMax: 30,   /* let go well ahead, so they cross
                                                          his height at his column, not at the floor    */
    spicyChance: 0.06, sourChance: 0.05,               /* the +5 is rolled here (it has its own sprite)   */
    boonChance: 0.03, boonGap: 10
  };

  /* ---------------------------------------------------------- the numbers */
  var W = 34;                  /* a pillar's width                                           */
  var BIN_H = 40;              /* the coloured bin at a hard top's foot: the room's rule      */
  var NAMES = ['', 'red', 'yellow', 'green', 'blue'];
  var HEX = ['', R.red, R.yellow, R.green, R.blue];

  var BOUNCE_K = 0.9, BOUNCE_ADD = 110, BOUNCE_MIN = 300, BOUNCE_MAX = 520;   /* the duvet's figure */
  var TOWER_K = 0.8, TOWER_ADD = 110, TOWER_MAX = 420;                       /* a tower top's      */
  var RULE_AT = 3;             /* the strip's first rule colour                              */
  var HOLD = 6;                /* s a rule colour is held                                    */
  var HARD_P = 0.4;            /* a thing out of the net is a HARD toy this often             */
  var GOLD_P = 0.028;          /* ...or the gold one                                          */
  var POP_AT = 16;             /* from here a bounce beside a hedgehog throws it too          */
  var POP_NEAR = 70, POP_H = 36, POP_T = 0.5;
  var SHARK_AT = 14, SHARK_MIN = 16, SHARK_MAX = 22;
  var SHARK_TELL = 1.5;        /* s of fin and music before it swims in                       */
  var SHARK_HOLD = 1.2;        /* s it carries him                                            */
  var SHARK_FLAPS = 3;         /* flaps that shake it off                                     */
  var FIGHT_AT = 22, FIGHT_EVERY = 25, FIGHT_FOR = 6, FIGHT_GAP = 0.3;

  var T = {};                  /* baked tiles and sprites */

  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function frame(c, x, y, w, h, col) { rect(c, x, y, w, 1, col); rect(c, x, y + h - 1, w, 1, col); rect(c, x, y, 1, h, col); rect(c, x + w - 1, y, 1, h, col); }

  /* ====================================================== PLUSH, BAKED

     Every stuffed animal is painted the same way, so they are one
     family and nothing else in the bay is of it: BLOBS (ellipses, no
     straight edge anywhere), then fin(): a lit shoulder and a shaded
     underside off the silhouette itself, a speckle of nap, and a SOFT
     rim - the outline is the animal's own colour gone dark, broken, with
     tufts standing a pixel proud. A hard thing gets a ruled black line.
     Each painter takes a scale `k`, so the residents in the backdrop are
     the same animals as the ones in the towers, only bigger. */
  function blob(c, cx, cy, rx, ry, col) {
    c.fillStyle = col;
    var y0 = Math.floor(cy - ry), y1 = Math.ceil(cy + ry), y, x0, x1, d;
    for (y = y0; y <= y1; y++) {
      d = 1 - ((y + 0.5 - cy) * (y + 0.5 - cy)) / (ry * ry);
      if (d <= 0) continue;
      d = Math.sqrt(d) * rx;
      x0 = Math.round(cx - d); x1 = Math.round(cx + d);
      if (x1 > x0) c.fillRect(x0, y, x1 - x0, 1);
    }
  }
  function fin(t, seed, hard) {
    var w = t.w, h = t.h, c = t.ctx, img = c.getImageData(0, 0, w, h), d = img.data, r = mulberry32(seed);
    var a = new Uint8Array(w * h), x, y, i;
    for (i = 0; i < w * h; i++) a[i] = d[i * 4 + 3] > 40 ? 1 : 0;
    function A(px, py) { return px >= 0 && py >= 0 && px < w && py < h && a[py * w + px] === 1; }
    function mul(i4, k) { d[i4] = clamp(d[i4] * k, 0, 255); d[i4 + 1] = clamp(d[i4 + 1] * k, 0, 255); d[i4 + 2] = clamp(d[i4 + 2] * k, 0, 255); }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (!a[y * w + x]) continue;
      i = (y * w + x) * 4;
      if (!A(x + 1, y + 1) || !A(x + 2, y + 2) || !A(x, y + 2)) mul(i, 0.8);
      else if (!A(x - 1, y - 1) || !A(x, y - 2)) mul(i, 1.13);
      if (!hard) { var n = r(); if (n < 0.07) mul(i, 0.93); else if (n > 0.93) mul(i, 1.06); }
    }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (a[y * w + x]) continue;
      var nx = A(x - 1, y) ? x - 1 : A(x + 1, y) ? x + 1 : x, ny = nx !== x ? y : A(x, y - 1) ? y - 1 : A(x, y + 1) ? y + 1 : -1;
      if (ny < 0) continue;
      i = (y * w + x) * 4;
      var j = (ny * w + nx) * 4;
      if (hard) { d[i] = 22; d[i + 1] = 16; d[i + 2] = 28; d[i + 3] = 255; continue; }
      if (r() < 0.1) continue;                              /* a break in the rim: fuzz */
      d[i] = d[j] * 0.42 + 12; d[i + 1] = d[j + 1] * 0.42 + 8; d[i + 2] = d[j + 2] * 0.42 + 16; d[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    return t;
  }

  /* THE EYES ARE LIVE: every animal in a tower watches the doodad, goes
     wide when it is bounced on, and blinks. An eye is [x, y, r, style] in
     the sprite at k = 1:
       0 GLOSSY  one black disc, two white glints (the seal, the pug)
       1 IRIS    a coloured disc with a pupil in it (the penguin)
       2 GOOGLY  a white disc, a big loose pupil (the fluffy one)
       3 DOT     a bead (the elephant, the turtle, the mouse, the yellow one)
       4 ASLEEP  a closed lash - until it is bounced on (the cocoa mug) */
  var DISC = [];
  (function () {
    for (var r = 0; r <= 9; r++) {
      var rows = [];
      for (var y = -r; y <= r; y++) {
        var hw = Math.floor(Math.sqrt(Math.max(0, (r + 0.5) * (r + 0.5) - y * y)) - 0.01);
        rows.push([-hw, hw * 2 + 1]);
      }
      DISC[r] = rows;
    }
  })();
  function disc(c, cx, cy, r, col) {
    var rows = DISC[r];
    c.fillStyle = col;
    for (var i = 0; i < rows.length; i++) c.fillRect(cx + rows[i][0], cy - r + i, rows[i][1], 1);
  }
  /* mood: 0 as usual, 1 wide, 2 shut. lx, ly: -1..1, where it is looking */
  function eye(c, x, y, r, style, lx, ly, mood, iris) {
    if (mood === 2 && style !== 4) { rect(c, x - r, y, r * 2 + 1, 1, P.outline); return; }
    if (style === 4) {
      if (mood !== 1) { rect(c, x - 1, y + 1, 3, 1, P.outline); dot(c, x - 2, y, P.outline); dot(c, x + 2, y, P.outline); return; }
      style = 0; r = Math.max(2, r);
    }
    if (mood === 1 && style !== 3) r += 1;
    if (style === 0) {
      disc(c, x, y, r, P.outline);
      var gx = x - (r > 2 ? 1 : 0) + lx, gy = y - (r > 1 ? 1 : 0) + ly, gs = r >= 3 ? 2 : 1;
      rect(c, gx - (gs - 1), gy - (gs - 1), gs, gs, '#ffffff');
      if (r >= 3) dot(c, x + 1 + lx, y + 2 + ly, '#8a90a8');
    } else if (style === 1) {
      disc(c, x, y, r, P.outline); disc(c, x, y, r - 1, iris || P.pengEye);
      rect(c, x - 1 + lx, y - 1 + ly, 3, 3, P.outline);
      dot(c, x - 1 + lx, y - 1 + ly, '#ffffff');
    } else if (style === 2) {
      disc(c, x, y, r, P.outline); disc(c, x, y, r - 1, '#ffffff');
      var pr = Math.max(1, r - 2);
      disc(c, x + lx, y + ly, pr, P.outline);
      dot(c, x + lx, y + ly - (pr > 1 ? 1 : 0), '#ffffff');
    } else {
      var s = mood === 1 ? 3 : 2;
      rect(c, x - 1 + (lx > 0 ? 1 : 0) - (mood === 1 ? 1 : 0), y - 1 + (ly > 0 ? 1 : 0) - (mood === 1 ? 1 : 0), s, s, P.outline);
      dot(c, x - 1 + (lx > 0 ? 1 : 0), y - 1 + (ly > 0 ? 1 : 0), '#ffffff');
    }
  }

  /* THE ANIMALS. Each: a painter (c, k) on a canvas w*k by h*k with the
     animal standing on its bottom edge, a detail painter run after
     fin(), and its eyes. All at k = 1 are 40 wide (the 34 of the pillar
     and 3 px of fuzz a side) and squat: they are sat on. */
  var ANIMALS = [null,
    /* 1 THE SEAL (IMG_0674): blue plush, white muzzle and belly, a grey-blue
       nose, and two eyes like camera lenses */
    { name: 'seal', w: 40, h: 24, seed: 11,
      body: function (c, k) {
        blob(c, 6 * k, 20 * k, 5 * k, 3 * k, P.seal); blob(c, 34 * k, 20 * k, 5 * k, 3 * k, P.seal);
        blob(c, 20 * k, 13 * k, 16 * k, 10.5 * k, P.seal);
        blob(c, 20 * k, 8 * k, 11 * k, 5 * k, P.sealLit);
        blob(c, 20 * k, 18 * k, 10 * k, 5.5 * k, P.sealWhite);
      },
      detail: function (c, k) {
        blob(c, 20 * k, 15 * k, 4 * k, 2.6 * k, P.sealNose);
        rect(c, Math.round(19 * k), Math.round(13.4 * k), Math.max(2, Math.round(2 * k)), Math.max(1, Math.round(k)), '#3a4658');
        rect(c, Math.round(20 * k), Math.round(18 * k), 1, Math.max(2, Math.round(2 * k)), '#9aa2b0');
      },
      eyes: [[11, 11, 4, 0], [29, 11, 4, 0]] },
    /* 2 THE PENGUIN (IMG_0673): a black pom-pom, a white face, blue eyes,
       an orange beak. (The crest on its chest in the photo is a team's,
       so it is not there.) */
    { name: 'penguin', w: 40, h: 28, seed: 12,
      body: function (c, k) {
        blob(c, 6 * k, 18 * k, 4 * k, 7 * k, P.peng); blob(c, 34 * k, 18 * k, 4 * k, 7 * k, P.peng);
        blob(c, 20 * k, 14.5 * k, 14 * k, 13 * k, P.peng);
        blob(c, 20 * k, 16 * k, 9.5 * k, 9 * k, P.pengWhite);
        blob(c, 14 * k, 26.4 * k, 4 * k, 1.6 * k, P.beak); blob(c, 26 * k, 26.4 * k, 4 * k, 1.6 * k, P.beak);
      },
      detail: function (c, k) {
        blob(c, 20 * k, 18.5 * k, 3.4 * k, 2.4 * k, P.beak);
        rect(c, Math.round(17 * k), Math.round(18.5 * k), Math.round(6 * k), 1, '#c2520e');
      },
      eyes: [[15, 13, 3, 1], [25, 13, 3, 1]] },
    /* 3 THE YELLOW ONE ON THE TURTLE (IMG_0678): the big olive turtle in a
       ring, and sat in the middle of it the yellow one with the orange
       patches and the two pointed ears */
    { name: 'turtle', w: 40, h: 30, seed: 13,
      body: function (c, k) {
        blob(c, 5 * k, 24 * k, 4.5 * k, 4.5 * k, P.turtle); blob(c, 35 * k, 24 * k, 4.5 * k, 4.5 * k, P.turtle);
        blob(c, 20 * k, 22 * k, 16.5 * k, 7.5 * k, P.turtle);
        blob(c, 32 * k, 15 * k, 5.5 * k, 5 * k, P.turtleLit);
        chumBody(c, k, 8 * k, 0, P.chum, P.chumOrange);
      },
      detail: function (c, k) { chumFace(c, k, 8 * k, 0); },
      eyes: [[14, 9, 1, 3], [21, 9, 1, 3], [34, 14, 1, 3]] },
    /* 4 THE FLUFFY ONE (IMG_0683, IMG_0684): a ball of orange fur going pink,
       a yellow face with a red grin and one tooth, googly eyes, pink feet */
    { name: 'googly', w: 40, h: 24, seed: 14,
      body: function (c, k) {
        blob(c, 7 * k, 21 * k, 5.5 * k, 2.4 * k, P.octoPink); blob(c, 21 * k, 22 * k, 5 * k, 2 * k, P.octoPink); blob(c, 34 * k, 21 * k, 5 * k, 2.4 * k, P.octoPink);
        blob(c, 22 * k, 11 * k, 15 * k, 10.5 * k, P.octo);
        blob(c, 28 * k, 13 * k, 9 * k, 8 * k, mix(P.octo, P.octoPink, 0.6));
        blob(c, 20 * k, 5 * k, 9 * k, 3.5 * k, P.octoTop);
        blob(c, 11.5 * k, 13 * k, 8.5 * k, 7.5 * k, P.octoFace);
      },
      detail: function (c, k) {
        var mx = Math.round(8 * k), my = Math.round(17 * k), mw = Math.max(5, Math.round(7 * k));
        rect(c, mx, my, mw, Math.max(2, Math.round(1.6 * k)), '#d8283a'); dot(c, mx - 1, my - 1, '#d8283a'); dot(c, mx + mw, my - 1, '#d8283a');
        rect(c, mx + (mw >> 1), my, Math.max(1, Math.round(k)), Math.max(1, Math.round(k)), '#ffffff');
      },
      eyes: [[8, 11, 3, 2], [15, 11, 3, 2]] },
    /* 5 THE COCOA MUG (IMG_0677): a white mug asleep, a carrot nose, cocoa
       to the brim, whipped cream with sprinkles for a hat and a striped
       bow on it */
    { name: 'mug', w: 40, h: 30, seed: 15,
      body: function (c, k) {
        blob(c, 33 * k, 20 * k, 5 * k, 5.5 * k, P.mug);
        blob(c, 19 * k, 21 * k, 12.5 * k, 9 * k, P.mug); blob(c, 19 * k, 15 * k, 12.5 * k, 4 * k, P.mug);
        blob(c, 19 * k, 12.5 * k, 12.5 * k, 3 * k, P.cocoa);
        blob(c, 18 * k, 7 * k, 8 * k, 5.5 * k, '#fbfaf6'); blob(c, 19 * k, 3.5 * k, 4.5 * k, 3 * k, '#fbfaf6');
      },
      detail: function (c, k) {
        blob(c, 33.5 * k, 20 * k, 2 * k, 2.8 * k, '#cfcabd');
        rect(c, Math.round(9 * k), Math.round(13.4 * k), Math.round(20 * k), 1, P.cocoaLit);
        var sp = [[14, 5, '#3fae5a'], [20, 3, '#e3262e'], [22, 8, '#3fae5a'], [16, 9, '#e3262e'], [19, 6, '#2a9ae0']];
        for (var i = 0; i < sp.length; i++) dot(c, Math.round(sp[i][0] * k), Math.round(sp[i][1] * k), sp[i][2]);
        /* the bow: red and white stripes */
        for (i = 0; i < Math.round(6 * k); i++) rect(c, Math.round(7 * k) + i, Math.round(8 * k) + ((i >> 1) & 1), 1, Math.max(2, Math.round(3 * k)), (i / Math.max(1, Math.round(k)) | 0) & 1 ? '#ffffff' : '#e3262e');
        /* the carrot, and the smile under it */
        rect(c, Math.round(16 * k), Math.round(21.5 * k), Math.round(6 * k), Math.max(2, Math.round(2 * k)), P.carrot);
        rect(c, Math.round(21 * k), Math.round(22 * k), Math.max(1, Math.round(2 * k)), Math.max(1, Math.round(k)), P.carrot);
        rect(c, Math.round(16 * k), Math.round(26 * k), Math.round(5 * k), 1, P.outline); dot(c, Math.round(15 * k), Math.round(26 * k) - 1, P.outline);
      },
      eyes: [[14, 19, 2, 4], [23, 19, 2, 4]] },
    /* 6 THE PUG IN THE BUNNY SUIT (IMG_0675): a tan face and a black mask
       in a white fleece hood with two pink-lined ears */
    { name: 'pug', w: 40, h: 28, seed: 16,
      body: function (c, k) {
        blob(c, 11 * k, 6 * k, 3.4 * k, 6 * k, P.pugSuit); blob(c, 28 * k, 5.5 * k, 3.4 * k, 5.5 * k, P.pugSuit);
        blob(c, 8 * k, 25 * k, 5 * k, 2.6 * k, P.pugSuit); blob(c, 32 * k, 25 * k, 5 * k, 2.6 * k, P.pugSuit);
        blob(c, 20 * k, 17 * k, 14.5 * k, 10.5 * k, P.pugSuit);
        blob(c, 20 * k, 18 * k, 9.5 * k, 8 * k, P.pugTan);
        blob(c, 20 * k, 21 * k, 6 * k, 4.6 * k, P.pugMask);
      },
      detail: function (c, k) {
        blob(c, 11 * k, 6.5 * k, 1.4 * k, 3.6 * k, P.pugPink); blob(c, 28 * k, 6 * k, 1.4 * k, 3.4 * k, P.pugPink);
        rect(c, Math.round(19 * k), Math.round(19 * k), Math.max(2, Math.round(2 * k)), Math.max(1, Math.round(k)), '#4a4650');
        rect(c, Math.round(19 * k), Math.round(23 * k), Math.max(2, Math.round(2 * k)), Math.max(1, Math.round(k)), '#e8607a');
      },
      eyes: [[15, 16, 2, 0], [25, 16, 2, 0]] },
    /* 7 THE ELEPHANT (IMG_0679): big, grey, slumped, two small white tusks */
    { name: 'elephant', w: 40, h: 32, seed: 17,
      body: function (c, k) {
        blob(c, 8 * k, 28 * k, 6 * k, 3.4 * k, P.eleph); blob(c, 32 * k, 28 * k, 6 * k, 3.4 * k, P.eleph);
        blob(c, 20 * k, 21 * k, 17 * k, 10 * k, P.eleph);
        blob(c, 7 * k, 10 * k, 5.5 * k, 7.5 * k, P.elephDark); blob(c, 33 * k, 10 * k, 5.5 * k, 7.5 * k, P.elephDark);
        blob(c, 20 * k, 10 * k, 10 * k, 8.5 * k, P.eleph);
        blob(c, 20 * k, 18 * k, 3.2 * k, 6 * k, P.elephLit);
      },
      detail: function (c, k) {
        rect(c, Math.round(15 * k), Math.round(15 * k), Math.max(2, Math.round(2 * k)), Math.max(1, Math.round(k)), '#ffffff');
        rect(c, Math.round(24 * k), Math.round(15 * k), Math.max(2, Math.round(2 * k)), Math.max(1, Math.round(k)), '#ffffff');
        rect(c, Math.round(18.5 * k), Math.round(22.5 * k), Math.round(3 * k), 1, P.elephDark);
      },
      eyes: [[16, 10, 1, 3], [25, 10, 1, 3]] },
    /* 8 THE MOUSE (IMG_0675): tiny, grey, pink ears. Only ever on top. */
    { name: 'mouse', w: 40, h: 14, seed: 18,
      body: function (c, k) {
        blob(c, 13 * k, 4.5 * k, 3.6 * k, 3.6 * k, P.mousePink); blob(c, 27 * k, 4.5 * k, 3.6 * k, 3.6 * k, P.mousePink);
        blob(c, 20 * k, 9 * k, 8 * k, 5 * k, P.mouse);
      },
      detail: function (c, k) { rect(c, Math.round(19.5 * k), Math.round(10.5 * k), Math.max(1, Math.round(k)), Math.max(1, Math.round(k)), P.mousePink); },
      eyes: [[17, 8, 1, 3], [24, 8, 1, 3]] }
  ];
  /* the yellow one: an egg with two pointed ears, an orange bib and an
     orange patch over one eye, two whiskers a side */
  function chumBody(c, k, ox, oy, yel, org) {
    var i;
    for (i = 0; i < Math.round(4 * k); i++) {
      rect(c, Math.round(ox + 4 * k) + (i >> 1), Math.round(oy + 5 * k) - i, Math.max(1, Math.round(4 * k) - i), 1, yel);
      rect(c, Math.round(ox + 13 * k) + (i >> 1), Math.round(oy + 4 * k) - i, Math.max(1, Math.round(4 * k) - i), 1, yel);
    }
    blob(c, ox + 10 * k, oy + 11.5 * k, 9 * k, 9 * k, yel);
    blob(c, ox + 11 * k, oy + 15 * k, 6 * k, 4.6 * k, org);
    blob(c, ox + 14 * k, oy + 7 * k, 3.2 * k, 2.4 * k, org);
  }
  function chumFace(c, k, ox, oy) {
    rect(c, Math.round(ox + 2 * k), Math.round(oy + 11 * k), Math.max(2, Math.round(2 * k)), 1, '#b08a10');
    rect(c, Math.round(ox + 16 * k), Math.round(oy + 11 * k), Math.max(2, Math.round(2 * k)), 1, '#b08a10');
    rect(c, Math.round(ox + 9 * k), Math.round(oy + 11 * k), Math.max(1, Math.round(k)), Math.max(1, Math.round(k)), '#c2520e');
  }

  /* one animal baked at a scale: {t, w, h, eyes} - eyes scaled with it */
  function bakeAnimal(id, k, eyesIn) {
    var A = ANIMALS[id], t = makeCanvas(Math.round(A.w * k), Math.round(A.h * k) + 1), i;
    t.ctx.save(); t.ctx.translate(0, 1);
    A.body(t.ctx, k);
    t.ctx.restore();
    fin(t, A.seed * 97 + Math.round(k * 10));
    t.ctx.save(); t.ctx.translate(0, 1);
    A.detail(t.ctx, k);
    if (eyesIn) for (i = 0; i < A.eyes.length; i++) {
      var e = A.eyes[i];
      eye(t.ctx, Math.round(e[0] * k), Math.round(e[1] * k), Math.max(1, Math.round(e[2] * k)), e[3], 0, 0, eyesIn === 2 ? 1 : 0);
    }
    t.ctx.restore();
    return t;
  }

  /* a hard-edged polygon, scanline filled: no canvas path ever touches a
     sprite (its edges would be soft) */
  function poly(c, pts, col) {
    var y0 = 1e9, y1 = -1e9, i, y;
    for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    c.fillStyle = col;
    for (y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      var xs = [], yy = y + 0.5;
      for (i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= yy && b[1] > yy) || (b[1] <= yy && a[1] > yy)) xs.push(a[0] + (yy - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort(function (p, q) { return p - q; });
      for (i = 0; i + 1 < xs.length; i += 2) {
        var xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        if (xb > xa) c.fillRect(xa, y, xb - xa, 1);
      }
    }
  }

  /* THE SHARK (IMG_0681): long, grey, a pale belly, black tips to every
     fin, a red felt mouth full of white felt teeth. It faces LEFT here,
     the way it swims; the backdrop's is this one turned over. 84 x 36. */
  var SHARK_W = 84, SHARK_H = 36, SHARK_MX = 13, SHARK_MY = 22;    /* its mouth, in the sprite */
  function sharkBody(c, k) {
    poly(c, [[70 * k, 15 * k], [82 * k, 1 * k], [84 * k, 4 * k], [78 * k, 17 * k], [83 * k, 30 * k], [80 * k, 32 * k], [70 * k, 20 * k]], P.shark);
    poly(c, [[40 * k, 9 * k], [54 * k, 0], [57 * k, 2 * k], [56 * k, 10 * k]], P.shark);
    blob(c, 68 * k, 17.5 * k, 9 * k, 4 * k, P.shark);
    blob(c, 40 * k, 18 * k, 30 * k, 10.5 * k, P.shark);
    blob(c, 17 * k, 15 * k, 15 * k, 8.5 * k, P.shark);
    blob(c, 40 * k, 24 * k, 24 * k, 5 * k, P.sharkBelly);
    poly(c, [[40 * k, 25 * k], [56 * k, 27 * k], [52 * k, 35 * k], [46 * k, 34 * k]], P.shark);
  }
  function sharkDetail(c, k, jawOnly) {
    var i, n;
    if (!jawOnly) {
      /* the black tips */
      poly(c, [[80 * k, 3 * k], [82 * k, 1 * k], [84 * k, 4 * k], [81 * k, 7 * k]], P.sharkDark);
      poly(c, [[81 * k, 27 * k], [83 * k, 30 * k], [80 * k, 32 * k], [78 * k, 29 * k]], P.sharkDark);
      poly(c, [[51 * k, 2 * k], [54 * k, 0], [57 * k, 2 * k], [56 * k, 5 * k]], P.sharkDark);
      poly(c, [[48 * k, 31 * k], [53 * k, 31 * k], [52 * k, 35 * k], [46 * k, 34 * k]], P.sharkDark);
      /* gills */
      for (i = 0; i < 3; i++) rect(c, Math.round((33 + i * 3) * k), Math.round(14 * k), 1, Math.round(6 * k), '#6c727a');
      /* the mouth: red, open */
      poly(c, [[3 * k, 19 * k], [24 * k, 18 * k], [22 * k, 27 * k], [7 * k, 27 * k]], P.sharkMouth);
      poly(c, [[9 * k, 22 * k], [21 * k, 21 * k], [20 * k, 25 * k], [11 * k, 25 * k]], P.blanketDeep);
      /* upper teeth */
      n = Math.round(20 * k / 3);
      for (i = 0; i < n; i++) { var ux = Math.round(4 * k) + i * 3; rect(c, ux, Math.round(18.6 * k), 2, 2, '#ffffff'); dot(c, ux, Math.round(18.6 * k) + 2, '#ffffff'); }
    }
    /* the lower jaw and its teeth: drawn again OVER a doodad it has caught */
    blob(c, 15 * k, 28.5 * k, 10 * k, 3.2 * k, P.sharkBelly);
    n = Math.round(15 * k / 3);
    for (i = 0; i < n; i++) { var lx = Math.round(8 * k) + i * 3; rect(c, lx, Math.round(25.5 * k), 2, 2, '#ffffff'); dot(c, lx + 1, Math.round(25.5 * k) - 1, '#ffffff'); }
  }
  function bakeShark(k, eyesIn) {
    var t = makeCanvas(Math.round(SHARK_W * k) + 2, Math.round(SHARK_H * k) + 2), c = t.ctx;
    c.save(); c.translate(1, 1); sharkBody(c, k); c.restore();
    fin(t, 681 + Math.round(k * 10));
    c.save(); c.translate(1, 1); sharkDetail(c, k, false);
    if (eyesIn) eye(c, Math.round(25 * k), Math.round(12 * k), Math.max(2, Math.round(2 * k)), 0, 0, 0, 0);
    c.restore();
    return t;
  }
  function flipped(t) {
    var o = makeCanvas(t.w, t.h);
    o.ctx.translate(t.w, 0); o.ctx.scale(-1, 1); o.ctx.drawImage(t.canvas, 0, 0);
    return o;
  }
  /* a gift keeps a white keyline, so no light and no backdrop can eat it */
  function keyed(t) {
    var o = makeCanvas(t.w + 2, t.h + 2), c = o.ctx;
    [[0, 1], [2, 1], [1, 0], [1, 2]].forEach(function (d) { c.drawImage(t.canvas, d[0], d[1]); });
    c.globalCompositeOperation = 'source-in'; c.fillStyle = '#ffffff'; c.fillRect(0, 0, o.w, o.h);
    c.globalCompositeOperation = 'source-over'; c.drawImage(t.canvas, 1, 1);
    return o;
  }

  /* THE HEDGEHOG: the one plush with a point, so it is drawn as nothing
     else on the bed is - a fan of dark quills with pale tips, a ruled
     black outline, no nap, a bead for an eye. 30 x 21, nose to the left
     (it faces the doodad coming). */
  var HOG_W = 38, HOG_H = 27;
  function bakeHog(up) {
    var t = makeCanvas(HOG_W - 2, HOG_H - 2), c = t.ctx, i, cx = 21, cy = 18, tips = [];
    for (i = 0; i < 10; i++) {
      var a = Math.PI * (1.03 + i * 0.105), r1 = up ? 19 : 16.5, ca = Math.cos(a), sa = Math.sin(a);
      var tx = cx + ca * r1 * 1.05, ty = cy + sa * r1 * 0.95;
      poly(c, [[cx + ca * 7 - sa * 3.2, cy + sa * 6 + ca * 3.2], [tx, ty], [cx + ca * 7 + sa * 3.2, cy + sa * 6 - ca * 3.2]], i & 1 ? P.hog : P.hogDark);
      tips.push([Math.round(tx), Math.round(ty)]);
    }
    blob(c, cx, cy, 13, 6.8, P.hog);
    blob(c, 9, 19.5, 6.5, 4.6, P.hogFace);
    rect(c, 13, 23, 4, 2, P.hogDark); rect(c, 26, 23, 4, 2, P.hogDark);
    fin(t, 99, true);
    for (i = 0; i < tips.length; i++) { rect(c, clamp(tips[i][0], 1, t.w - 3), clamp(tips[i][1] + 1, 1, t.h - 3), 2, 2, i & 1 ? '#ff3a2a' : P.hogTip); }
    for (i = 0; i < 6; i++) rect(c, 15 + i * 3, 16 + (i & 1), 1, 4, P.hogDark);
    rect(c, 1, 18, 3, 3, P.outline);
    if (up) { rect(c, 7, 14, 4, 4, P.outline); dot(c, 7, 14, '#ffffff'); rect(c, 5, 22, 5, 1, P.outline); }
    else { rect(c, 8, 15, 3, 3, P.outline); dot(c, 8, 15, '#ffffff'); }
    /* a white keyline: it must never be lost against the blanket or a light */
    return keyed(t);
  }

  /* WHAT FALLS OUT OF THE TOY NET. The plush: four little round heads
     with ears (the yellow bear, the purple one, the orange pup, the
     black-and-white pup of IMG_0679's net), each also with its eyes wide
     for the moment it bonks him. The hard toys: a blue wooden peg off the
     peg toy and a red toy car - square, ruled, glinting. */
  var NET = [['#ffcf2e', '#f0b020', '#fff0b0'], ['#8a4fd0', '#7a3fc0', '#d9c0f8'],
             ['#ff8a1e', '#c2520e', '#ffe0c0'], ['#f2f2f2', '#1e1e26', '#ffffff']];
  function bakeNetPlush(v, wide) {
    var t = makeCanvas(20, 20), c = t.ctx, n = NET[v];
    blob(c, 5, 5, 3.6, 3.6, n[1]); blob(c, 15, 5, 3.6, 3.6, n[1]);
    blob(c, 10, 11, 8.5, 7.5, n[0]);
    blob(c, 10, 14, 4.2, 3, n[2]);
    if (v === 3) blob(c, 14, 8.5, 3.6, 3.4, n[1]);
    fin(t, 300 + v);
    rect(c, 9, 13, 2, 1, P.outline);
    if (wide) rect(c, 9, 15, 2, 2, P.outline);
    eye(c, 7, 10, 2, 0, 0, 0, wide ? 1 : 0); eye(c, 13, 10, 2, 0, 0, 0, wide ? 1 : 0);
    return t;
  }
  function bakeHard() {
    var t, c;
    T.hard = []; T.hardGhost = []; T.hardBox = [];
    /* the peg, standing: a head and a shank */
    t = makeCanvas(10, 18); c = t.ctx;
    rect(c, 1, 1, 8, 5, P.peg); rect(c, 2, 6, 6, 11, P.peg);
    rect(c, 1, 1, 8, 1, '#8ab4ff'); rect(c, 2, 2, 2, 14, '#5a8cf0'); rect(c, 7, 6, 1, 11, '#143f96'); rect(c, 2, 16, 6, 1, '#143f96');
    fin(t, 1, true); dot(c, 2, 2, '#ffffff'); dot(c, 3, 2, '#ffffff'); dot(c, 2, 3, '#ffffff');
    T.hard[0] = t; T.hardBox[0] = [-4, -8, 8, 16];
    /* the peg, lying */
    t = makeCanvas(18, 10); c = t.ctx;
    rect(c, 1, 1, 5, 8, P.peg); rect(c, 6, 2, 11, 6, P.peg);
    rect(c, 1, 1, 16, 1, '#8ab4ff'); rect(c, 6, 2, 11, 1, '#8ab4ff'); rect(c, 6, 7, 11, 1, '#143f96'); rect(c, 1, 8, 5, 1, '#143f96');
    fin(t, 2, true); dot(c, 2, 2, '#ffffff'); dot(c, 3, 2, '#ffffff'); dot(c, 2, 3, '#ffffff');
    T.hard[1] = t; T.hardBox[1] = [-8, -4, 16, 8];
    /* the toy car: red, a pale window, two black wheels */
    t = makeCanvas(18, 12); c = t.ctx;
    rect(c, 1, 4, 16, 5, P.car); rect(c, 4, 1, 9, 4, P.car);
    rect(c, 1, 4, 16, 1, '#ff8a8a'); rect(c, 4, 1, 9, 1, '#ff8a8a'); rect(c, 1, 8, 16, 1, '#8a1218');
    rect(c, 6, 2, 5, 2, '#bfe6ff');
    rect(c, 3, 8, 4, 3, '#1c1c22'); rect(c, 11, 8, 4, 3, '#1c1c22');
    fin(t, 3, true); dot(c, 4, 9, '#9aa0a8'); dot(c, 12, 9, '#9aa0a8'); dot(c, 2, 5, '#ffffff'); dot(c, 3, 5, '#ffffff'); dot(c, 5, 2, '#ffffff');
    T.hard[2] = t; T.hardBox[2] = [-8, -4, 16, 9];
    T.hardGhost[0] = led.bakeGhost(T.hard[0], 'blue'); T.hardGhost[1] = led.bakeGhost(T.hard[1], 'blue');
    T.hardGhost[2] = led.bakeGhost(T.hard[2], 'red');
  }

  function bakePillow(w, h, seed) {
    var t = makeCanvas(w, h), c = t.ctx, x;
    blob(c, w / 2, h / 2, w / 2 - 2, h / 2 - 1, '#f6f3ec');
    blob(c, 4, 3, 3, 2.4, '#f6f3ec'); blob(c, w - 4, 3, 3, 2.4, '#f6f3ec');
    blob(c, 4, h - 3, 3, 2.4, '#f6f3ec'); blob(c, w - 4, h - 3, 3, 2.4, '#f6f3ec');
    c.globalCompositeOperation = 'source-atop';
    for (x = 5; x < w - 3; x += 5) rect(c, x, 0, 1, h, '#e4dfd2');
    c.globalCompositeOperation = 'source-over';
    return fin(t, seed);
  }

  function bakeSmall() {
    var i, t, c, a;
    T.ani = [null]; T.aniWide = [null];
    /* the towers' own animals wear a dark plum line outside the fuzz, so
       they are never taken for the residents behind them */
    for (i = 1; i < ANIMALS.length; i++) {
      a = bakeAnimal(i, 1, 0);
      t = makeCanvas(a.w, a.h); c = t.ctx;
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (d) { c.drawImage(a.canvas, d[0], d[1]); });
      c.globalCompositeOperation = 'source-in'; c.fillStyle = P.fur; c.fillRect(0, 0, t.w, t.h);
      c.globalCompositeOperation = 'source-over'; c.drawImage(a.canvas, 0, 0);
      T.ani[i] = t;
    }
    /* by name, for another bay that wants them (the Brick City's far loft bed) */
    T.seal = bakeAnimal(1, 1, 1); T.penguin = bakeAnimal(2, 1, 1); T.duck = bakeAnimal(3, 1, 1);
    T.elephant = bakeAnimal(7, 1, 1); T.pug = bakeAnimal(6, 1, 1); T.sharkFar = flipped(bakeShark(1, 1));
    T.shark = bakeShark(1, 0);
    T.sharkJaw = makeCanvas(SHARK_W + 2, SHARK_H + 2);
    T.sharkJaw.ctx.translate(1, 1); sharkDetail(T.sharkJaw.ctx, 1, true);
    /* the fin that shows first: the shark's own dorsal, cut out */
    T.fin = makeCanvas(22, 14);
    poly(T.fin.ctx, [[1, 13], [15, 1], [19, 3], [18, 13]], P.shark);
    fin(T.fin, 7);
    poly(T.fin.ctx, [[12, 3], [15, 1], [19, 3], [18, 7]], P.sharkDark);
    T.hog = [bakeHog(false), bakeHog(true)];
    T.net = [];
    for (i = 0; i < 4; i++) T.net[i] = [bakeNetPlush(i, false), bakeNetPlush(i, true)];
    bakeHard();
    T.pillow = bakePillow(40, 16, 5);
    T.pillowBig = bakePillow(44, 26, 6);
    /* THE GIFTS. The cocoa mug, small, asleep (the steam is live). */
    a = bakeAnimal(5, 0.62, 1);
    T.cocoa = keyed(a);
    /* the mouse, alone */
    a = bakeAnimal(8, 1, 1);
    t = makeCanvas(20, 15); t.ctx.drawImage(a.canvas, -10, 0);
    T.mouse = keyed(t);
    /* the yellow one in gold */
    t = makeCanvas(22, 23); c = t.ctx;
    chumBody(c, 1, 1, 1, P.gold, '#ffe98a');
    fin(t, 44);
    chumFace(c, 1, 1, 1); eye(c, 7, 10, 1, 3, 0, 0, 0); eye(c, 14, 10, 1, 3, 0, 0, 0);
    dot(c, 5, 6, '#ffffff'); dot(c, 6, 6, '#ffffff'); dot(c, 5, 7, '#ffffff');
    T.goldChum = keyed(t);
    /* a spin, should a crow ever bring one: a pinwheel of the four colours */
    t = makeCanvas(13, 13); c = t.ctx;
    disc(c, 6, 6, 6, P.outline); disc(c, 6, 6, 5, R.yellow);
    rect(c, 2, 2, 4, 4, R.red); rect(c, 7, 7, 4, 4, R.blue); rect(c, 7, 2, 4, 4, R.green); rect(c, 5, 5, 3, 3, '#ffffff');
    T.whirl = keyed(t);
    /* THE PUG, asleep on a pillow: the spare life */
    t = makeCanvas(36, 26); c = t.ctx;
    c.drawImage(bakePillow(34, 12, 9).canvas, 1, 14);
    a = bakeAnimal(6, 0.72, 0);
    c.drawImage(a.canvas, 4, 0);
    var E = ANIMALS[6].eyes;
    for (i = 0; i < E.length; i++) eye(c, 4 + Math.round(E[i][0] * 0.72), 1 + Math.round(E[i][1] * 0.72), 2, 0, 0, 0, 2);
    T.boon = t;
    /* the litter: feathers, a sock, a plush ear, a peg */
    T.litter = [];
    t = makeCanvas(9, 4); c = t.ctx; rect(c, 1, 1, 7, 1, '#ffffff'); rect(c, 2, 0, 4, 1, '#f0ece2'); rect(c, 3, 2, 4, 1, '#d8d4c8'); dot(c, 0, 2, '#b8b2a4'); T.litter.push(t);
    t = makeCanvas(7, 5); c = t.ctx; rect(c, 1, 2, 5, 1, '#ffffff'); rect(c, 2, 1, 3, 1, '#f0ece2'); rect(c, 2, 3, 3, 1, '#d8d4c8'); dot(c, 6, 3, '#b8b2a4'); T.litter.push(t);
    t = makeCanvas(14, 8); c = t.ctx; rect(c, 1, 1, 5, 6, '#4a7ad8'); rect(c, 1, 5, 12, 2, '#4a7ad8'); rect(c, 1, 1, 5, 2, '#f4f2ec'); rect(c, 11, 5, 2, 2, '#f4f2ec'); fin(t, 31); T.litter.push(t);
    t = makeCanvas(10, 8); c = t.ctx; blob(c, 5, 5, 4, 3.5, P.pugSuit); blob(c, 5, 5, 2, 2, P.pugPink); fin(t, 32); T.litter.push(t);
    t = makeCanvas(18, 10); c = t.ctx; c.drawImage(T.hard[1].canvas, 0, 0); c.globalCompositeOperation = 'source-atop'; rect(c, 0, 0, 18, 10, 'rgba(240,236,226,0.55)'); c.globalCompositeOperation = 'source-over'; T.litter.push(t);
  }

  /* ================================================ THE HARD TOPS, BAKED

     Three bodies, 34 wide and 160 tall, drawn from the lid down and cut
     at the lid (so the part that shows is always the bottom): a strip of
     the white cube shelf with its grey fabric bins, a stack of the blue
     tins, the green castle's wall. All ruled, square and edged. And at
     the foot of each, a toy bin in one of the four colours of the light,
     38 wide: THE ROOM'S RULE. Each colour's bin has its own face. */
  function bakeTops() {
    var t, c, y, x, i, r;
    T.top = [];
    /* 0 the cube shelf */
    t = makeCanvas(W, 160); c = t.ctx;
    rect(c, 0, 0, W, 160, P.white);
    for (y = 160 - 34, i = 0; y > -34; y -= 34, i++) {
      rect(c, 3, y + 3, 28, 28, '#b9b5aa'); rect(c, 3, y + 3, 28, 4, '#8f8b82'); rect(c, 3, y + 3, 3, 28, '#a09c92');
      rect(c, 5, y + 8, 24, 23, P.bin); rect(c, 5, y + 8, 24, 1, P.binLit); rect(c, 28, y + 8, 1, 23, P.binDeep);
      for (x = 6; x < 28; x += 2) dot(c, x + ((y >> 1) & 1), y + 14 + (x % 5), P.binLit);
      rect(c, 12, y + 12, 10, 3, P.outline);
      rect(c, 0, y, W, 1, P.whiteLit); rect(c, 0, y + 33, W, 1, P.whiteShade);
    }
    rect(c, 0, 0, 1, 160, P.outline); rect(c, W - 1, 0, 1, 160, P.outline); rect(c, 1, 0, 1, 160, P.whiteLit); rect(c, W - 2, 0, 1, 160, P.whiteDeep);
    T.top.push(t);
    /* 1 the blue tins */
    t = makeCanvas(W, 160); c = t.ctx;
    rect(c, 0, 0, W, 160, P.tin);
    for (y = 160 - 26; y > -26; y -= 26) {
      rect(c, 0, y, W, 1, P.tinLit); rect(c, 0, y + 25, W, 1, P.tinDeep); rect(c, 0, y + 7, W, 1, P.tinDeep); rect(c, 0, y + 8, W, 1, P.tinLit);
      rect(c, 13, y + 3, 8, 9, P.clasp); rect(c, 13, y + 3, 8, 1, '#fff0a0'); rect(c, 15, y + 6, 4, 3, P.tinDeep); frame(c, 12, y + 2, 10, 11, P.outline);
      rect(c, 4, y + 14, 26, 1, '#2a4590'); rect(c, 4, y + 20, 26, 1, '#2a4590');
    }
    rect(c, 0, 0, 1, 160, P.outline); rect(c, W - 1, 0, 1, 160, P.outline); rect(c, 1, 0, 1, 160, P.tinLit); rect(c, W - 2, 0, 1, 160, P.tinDeep);
    T.top.push(t);
    /* 2 the castle: crayon greens laid on in strokes, a window with an
       eye in it every 44 px (IMG_0679's castle looks back) */
    t = makeCanvas(W, 160); c = t.ctx; r = mulberry32(679);
    rect(c, 0, 0, W, 160, P.castle);
    for (i = 0; i < 260; i++) {
      var n = r();
      rect(c, (r() * W) | 0, (r() * 160) | 0, 1, 3 + ((r() * 8) | 0), n < 0.4 ? P.castleLit : n < 0.8 ? P.castleDeep : P.castleSky);
    }
    for (y = 160 - 40; y > -30; y -= 44) {
      rect(c, 11, y + 4, 12, 18, P.outline); rect(c, 12, y + 2, 10, 2, P.outline); rect(c, 14, y + 1, 6, 1, P.outline);
      rect(c, 12, y + 5, 10, 16, '#2a2420'); rect(c, 13, y + 3, 8, 2, '#2a2420');
      disc(c, 17, y + 12, 4, '#f4f2ec'); disc(c, 17, y + 13, 2, '#2a9ae0'); rect(c, 16, y + 12, 2, 2, P.outline); dot(c, 16, y + 11, '#ffffff');
    }
    rect(c, 0, 0, 1, 160, P.outline); rect(c, W - 1, 0, 1, 160, P.outline); rect(c, 1, 0, 1, 160, P.castleLit); rect(c, W - 2, 0, 1, 160, P.castleDeep);
    T.top.push(t);

    T.binTile = [null]; T.binGhostBody = [null];
    for (i = 1; i <= 4; i++) {
      var s = shades(HEX[i]), bw = W + 4;
      t = makeCanvas(bw, BIN_H); c = t.ctx;
      rect(c, 0, 0, bw, BIN_H, s.base);
      if (i === 1) {                     /* RED: squares */
        for (y = 6; y < BIN_H - 2; y += 9) for (x = 2; x < bw - 6; x += 9) { rect(c, x, y, 7, 7, s.shade); rect(c, x, y, 6, 6, s.lit); rect(c, x + 1, y + 1, 5, 5, s.base); }
      } else if (i === 2) {              /* YELLOW: dots */
        for (y = 9; y < BIN_H - 2; y += 9) for (x = 6; x < bw - 3; x += 9) { disc(c, x + 1, y + 1, 2, s.dark); disc(c, x, y, 2, s.lit); dot(c, x, y, s.base); dot(c, x + 1, y, s.base); dot(c, x, y + 1, s.base); dot(c, x + 1, y + 1, s.base); }
      } else if (i === 3) {              /* GREEN: slats */
        for (y = 6; y < BIN_H - 2; y += 5) { rect(c, 2, y, bw - 4, 1, s.lit); rect(c, 2, y + 3, bw - 4, 1, s.dark); }
      } else {                           /* BLUE: slopes */
        for (y = 5; y < BIN_H - 1; y++) for (x = 1; x < bw - 1; x++) { var m = wrap(x + y, 8); if (m === 0) dot(c, x, y, s.lit); else if (m > 4) dot(c, x, y, s.shade); }
      }
      /* the bin's rolled lip, its edges, and the glint that says HARD */
      rect(c, 0, 0, bw, 5, s.base); rect(c, 0, 0, bw, 2, s.lit); rect(c, 0, 4, bw, 1, s.dark);
      rect(c, 1, 5, 1, BIN_H - 5, s.lit); rect(c, bw - 3, 5, 2, BIN_H - 5, s.shade);
      frame(c, 0, 0, bw, BIN_H, P.outline);
      rect(c, 3, 2, 3, 1, '#ffffff'); dot(c, 3, 3, '#ffffff');
      /* its label: the colour's own brick shape on white */
      rect(c, 12, 22, 14, 14, P.outline); rect(c, 13, 23, 12, 12, '#ffffff');
      led.icon(c, NAMES[i], 14, 24);
      T.binTile[i] = t;
    }
  }

  /* ===================================================== THE ROOM, BAKED

     On top of the loft bed, eye at mattress height, facing the window
     wall, 1.9 px to the centimetre (the lane is 115 cm, duvet to strip).
     Flat and side on, three planes and the bed itself:

       the WALL (0.4)       the four shutter panels in their casing, the
                            toy net sagging out of the corner, and under
                            the sill the white surround of the bed
       the SHELF (0.65)     the white cube shelf at the head end: the peg
                            toy, the blue tin and the green castle on it,
                            bins and bottles in it, the elephant sat
                            against it
       the RESIDENTS (0.85) everybody else, where they sit in the photos,
                            on the far side of the bedding, a size
                            smaller and dimmed a quarter - NOT the hedgehog: on this bed a
                            hedgehog is always the one that hurts
       the BED (1.0)        the duvet (which gives), the triangle sheet
                            at the mattress's edge, the guard rail

     One lap is 1200 px of scroll; each tile is the lap times its
     parallax, so the room comes round together. */
  var LAP = 1200, PAR_WALL = 0.4, PAR_SHELF = 0.65, PAR_RES = 0.85;
  var WALL_W = LAP * PAR_WALL, SHELF_W = LAP * PAR_SHELF, RES_W = LAP * PAR_RES;   /* 480, 780, 1020 */

  function bakeWall() {
    var t = makeCanvas(WALL_W, LANE_H), c = t.ctx, x, y, i, r = mulberry32(672);
    for (y = 0; y < LANE_H; y++) rect(c, 0, y, WALL_W, 1, mix(P.wallLit, P.wall, Math.min(1, y / 120)));
    for (i = 0; i < 240; i++) dot(c, (r() * WALL_W) | 0, (r() * LANE_H) | 0, r() < 0.5 ? P.wallLit : '#c6c1b3');

    /* THE SHUTTERS: a casing, and four panels of louvers */
    var X0 = 140, Y0 = 12, PW = 82, Y1 = 170;
    rect(c, X0 - 4, Y0 - 3, PW * 4 + 16, Y1 - Y0 + 6, '#a39d8f');                 /* the casing's shadow on the wall */
    rect(c, X0 - 7, Y0 - 7, PW * 4 + 14, Y1 - Y0 + 7, P.white);
    rect(c, X0 - 7, Y0 - 7, PW * 4 + 14, 1, P.whiteLit); rect(c, X0 - 7, Y0 - 1, PW * 4 + 14, 1, P.whiteShade);
    for (i = 0; i < 4; i++) {
      var px = X0 + i * PW;
      rect(c, px, Y0, PW, Y1 - Y0, P.white);
      rect(c, px, Y0, 1, Y1 - Y0, P.whiteDeep); rect(c, px + 1, Y0, 1, Y1 - Y0, P.whiteLit); rect(c, px + PW - 1, Y0, 1, Y1 - Y0, P.whiteShade);
      rect(c, px + 7, Y0 + 7, PW - 14, Y1 - Y0 - 14, P.louverGap);
      for (y = Y0 + 7; y < Y1 - 8; y += 9) {
        var lh = Math.min(8, Y1 - 7 - y);
        rect(c, px + 7, y, PW - 14, lh, P.louver);
        rect(c, px + 7, y, PW - 14, 1, P.louverLit);
        if (lh > 6) rect(c, px + 7, y + lh - 2, PW - 14, 2, P.louverShade);
      }
      rect(c, px + 7, Y0 + 7, 1, Y1 - Y0 - 14, P.whiteDeep);
    }
    /* THE BED'S SURROUND under the sill, the whole length of the wall */
    rect(c, 0, Y1, WALL_W, 3, P.whiteShade);
    rect(c, 0, Y1 + 3, WALL_W, LANE_H - Y1 - 3, P.white);
    rect(c, 0, Y1 + 3, WALL_W, 1, P.whiteLit);
    rect(c, 0, Y1 + 17, WALL_W, 1, P.whiteShade); rect(c, 0, Y1 + 18, WALL_W, LANE_H - Y1 - 18, '#e4e1d8');

    /* THE TOY NET (IMG_0672): a white mesh hammock hung across the corner,
       bulging with plush */
    var NX = 2, NW = 128;
    function sag(u) { return 16 + 46 * Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), 0.8); }
    var lumps = [[30, 30, 9, '#ffcf2e'], [48, 40, 10, '#ff8a1e'], [66, 44, 10, '#8a4fd0'], [84, 38, 9, '#ffcf2e'], [58, 28, 8, '#f2f2f2'],
                 [100, 30, 8, '#ff5aa0'], [42, 22, 7, '#1e1e26'], [76, 26, 8, '#e3262e'], [92, 20, 6, '#8a4fd0']];
    for (i = 0; i < lumps.length; i++) {
      var L = lumps[i], lt = makeCanvas(L[2] * 2 + 6, L[2] * 2 + 6);
      blob(lt.ctx, L[2] + 3, L[2] + 3, L[2], L[2] * 0.9, L[3]);
      blob(lt.ctx, L[2] - 1, 5, 3, 3, L[3]); blob(lt.ctx, L[2] + 7, 5, 3, 3, L[3]);
      fin(lt, 700 + i);
      dot(lt.ctx, L[2] + 1, L[2] + 2, P.outline); dot(lt.ctx, L[2] + 5, L[2] + 2, P.outline);
      c.drawImage(lt.canvas, NX + L[0] - L[2] - 3, L[1] - L[2] - 3);
    }
    for (x = 0; x < NW; x++) {
      var s = Math.round(sag(x / NW));
      for (y = 0; y <= s; y++) {
        var onRim = y === s || y === s - 1;
        if (onRim) dot(c, NX + x, y, '#ffffff');
        else if (wrap(x + y, 5) === 0 || wrap(x - y, 5) === 0) dot(c, NX + x, y, 'rgba(255,255,255,0.62)');
        else if (y > 2) dot(c, NX + x, y, 'rgba(255,255,255,0.10)');
      }
    }
    T.wallV = led.vivid(t, 0.3);                     /* the net's plush keep their colours */
    return t;
  }

  function bakeShelf() {
    var t = makeCanvas(SHELF_W, LANE_H), c = t.ctx, i, x, y, r = mulberry32(679);
    var X = 60, Y = 80, SW = 284, SH = 78, CW = 64;
    rect(c, X + 4, Y + 5, SW, SH, 'rgba(70,62,54,0.30)');                         /* its shadow on the wall */
    rect(c, X, Y, SW, SH, P.white);
    rect(c, X, Y, SW, 1, P.whiteLit); rect(c, X, Y + SH - 1, SW, 1, P.whiteDeep); rect(c, X + SW - 1, Y, 1, SH, P.whiteShade);
    for (i = 0; i < 4; i++) {
      var cx = X + 6 + i * (CW + 6), cy = Y + 6, ch = SH - 12;
      rect(c, cx, cy, CW, ch, '#bdb9ae'); rect(c, cx, cy, CW, 6, '#a39f94'); rect(c, cx, cy, 5, ch, '#aeaa9f');
      if (i === 1 || i === 2) {
        /* a grey fabric bin, its black handle slot */
        rect(c, cx + 2, cy + 6, CW - 4, ch - 6, P.bin); rect(c, cx + 2, cy + 6, CW - 4, 1, P.binLit); rect(c, cx + CW - 4, cy + 6, 2, ch - 6, P.binDeep);
        for (y = cy + 10; y < cy + ch - 2; y += 3) for (x = cx + 4 + (y & 1); x < cx + CW - 5; x += 4) dot(c, x, y, P.binLit);
        if (i === 1) rect(c, cx + 20, cy + 12, 24, 6, P.outline);
        else {                            /* the black strap slung in this one */
          blob(c, cx + 24, cy + 20, 12, 7, '#1c1c22'); rect(c, cx + 34, cy + 6, 14, 3, '#1c1c22'); rect(c, cx + 44, cy + 6, 3, 16, '#1c1c22');
          rect(c, cx + 18, cy + 18, 10, 2, '#4a4a54');
        }
      } else if (i === 0) {
        /* the bracket, the bottle, the ball of green yarn, the power strip */
        rect(c, cx + 40, cy + 2, 4, 26, P.white); rect(c, cx + 40, cy + 2, 14, 3, P.white); rect(c, cx + 43, cy + 5, 1, 23, P.whiteShade);
        rect(c, cx + 14, cy + 34, 10, 30, '#dfeef6'); rect(c, cx + 15, cy + 34, 2, 30, '#ffffff'); rect(c, cx + 14, cy + 44, 10, 12, '#f4f8fa');
        rect(c, cx + 15, cy + 28, 8, 6, '#2a6bd8'); rect(c, cx + 13, cy + 60, 12, 6, '#2a6bd8'); rect(c, cx + 13, cy + 60, 12, 1, '#6a9cf0');
        blob(c, cx + 42, cy + 54, 11, 10, '#5fb872');
        for (x = 0; x < 9; x++) rect(c, cx + 33 + x * 2, cy + 47 + ((x * 5) % 7), 1, 12, x & 1 ? '#3f9a56' : '#8fd89c');
        rect(c, cx + 26, cy + 62, 26, 4, '#f4f2ec'); rect(c, cx + 26, cy + 65, 26, 1, P.whiteDeep);
        for (x = 0; x < 4; x++) rect(c, cx + 29 + x * 5, cy + 63, 3, 1, ['#e3262e', '#2a6bd8', '#e3262e', '#2a6bd8'][x]);
      } else {
        /* the far cubby: a water bottle, a black mug (blank), something orange */
        rect(c, cx + 34, cy + 16, 10, 34, '#dfeef6'); rect(c, cx + 35, cy + 16, 2, 34, '#ffffff'); rect(c, cx + 35, cy + 10, 8, 6, '#f4f2ec');
        rect(c, cx + 34, cy + 28, 10, 10, '#2a6bd8');
        rect(c, cx + 36, cy + 46, 16, 20, '#1c1c22'); rect(c, cx + 52, cy + 50, 5, 10, '#1c1c22'); rect(c, cx + 53, cy + 53, 2, 4, '#bdb9ae');
        disc(c, cx + 43, cy + 56, 4, '#f4f2ec'); disc(c, cx + 43, cy + 56, 2, '#1c1c22');
        rect(c, cx + 8, cy + 58, 14, 8, '#ff7a1e'); rect(c, cx + 8, cy + 58, 14, 1, '#ffc080'); rect(c, cx + 4, cy + 61, 5, 4, '#1c1c22');
      }
    }
    /* ON TOP. The peg toy: a board on feet, blue pegs through red washers */
    var px = X + 12, top = Y;
    rect(c, px, top - 14, 54, 10, '#c99a5b'); rect(c, px, top - 14, 54, 1, '#e6c08a'); rect(c, px + 53, top - 14, 1, 10, '#8a6638');
    rect(c, px + 3, top - 4, 5, 4, '#a67c48'); rect(c, px + 46, top - 4, 5, 4, '#a67c48');
    for (i = 0; i < 6; i++) {
      var gx = px + 5 + i * 8 + (i & 1), gh = 14 + ((i * 7) % 9);
      rect(c, gx, top - 14 - gh, 5, gh, R.blue); rect(c, gx, top - 14 - gh, 1, gh, '#6a9cf0'); rect(c, gx - 1, top - 15 - gh, 7, 3, R.blue); rect(c, gx - 1, top - 15 - gh, 7, 1, '#8ab4ff');
      rect(c, gx - 1, top - 17, 7, 3, '#e3262e');
    }
    /* a small wooden toy behind it, then THE BLUE TIN with its yellow clasp */
    rect(c, X + 72, top - 22, 16, 22, '#d8b078'); rect(c, X + 76, top - 16, 6, 6, '#8a6638');
    rect(c, X + 92, top - 28, 58, 28, P.tin); rect(c, X + 92, top - 28, 58, 1, P.tinLit); rect(c, X + 92, top - 20, 58, 1, P.tinDeep); rect(c, X + 148, top - 28, 2, 28, P.tinDeep);
    rect(c, X + 140, top - 20, 12, 12, P.clasp); rect(c, X + 143, top - 17, 6, 6, P.tinDeep); rect(c, X + 140, top - 20, 12, 1, '#fff0a0');
    /* THE GREEN CASTLE: a crayoned cardboard keep, two towers, and eyes
       in its windows */
    var KX = X + 158, KW = 76, KH = 66, ky = top - KH;
    var kt = makeCanvas(KW, KH), k = kt.ctx;
    rect(k, 0, 12, KW, KH - 12, P.castle); rect(k, 0, 0, 22, KH, P.castle); rect(k, KW - 22, 4, 22, KH - 4, P.castle);
    for (i = 0; i < 4; i++) { k.clearRect(2 + i * 6, 0, 3, 4); k.clearRect(KW - 20 + i * 6, 4, 3, 4); }
    for (i = 0; i < 6; i++) k.clearRect(24 + i * 6, 12, 3, 4);
    k.globalCompositeOperation = 'source-atop';
    for (i = 0; i < 420; i++) { var n = r(); rect(k, (r() * KW) | 0, (r() * KH) | 0, 1, 4 + ((r() * 10) | 0), n < 0.4 ? P.castleLit : n < 0.75 ? P.castleDeep : P.castleSky); }
    rect(k, 0, KH - 14, KW, 14, 'rgba(74,168,200,0.45)');
    k.globalCompositeOperation = 'source-over';
    function win(wx, wy, eyeIn) {
      rect(k, wx, wy + 2, 10, 14, '#2a2420'); rect(k, wx + 1, wy + 1, 8, 1, '#2a2420'); rect(k, wx + 2, wy, 6, 1, '#2a2420');
      if (eyeIn) { disc(k, wx + 5, wy + 8, 4, '#f4f2ec'); disc(k, wx + 5, wy + 9, 2, '#2a9ae0'); rect(k, wx + 4, wy + 8, 2, 2, P.outline); }
    }
    win(6, 10, true); win(KW - 17, 14, true); win(KW - 17, 40, false);
    rect(k, 30, KH - 22, 16, 22, '#e8d8a0'); rect(k, 31, KH - 24, 14, 2, '#e8d8a0'); rect(k, 33, KH - 25, 10, 1, '#e8d8a0');
    rect(c, KX + 3, ky + 16, KW, KH - 16, 'rgba(70,62,54,0.30)');
    c.drawImage(kt.canvas, KX, ky);
    rect(c, KX, ky + KH - 1, KW, 1, P.castleDeep);
    /* a spool and a wooden mallet lying at the end */
    rect(c, X + 244, top - 8, 10, 8, '#c99a5b'); rect(c, X + 244, top - 8, 10, 2, '#2a6bd8');
    rect(c, X + 256, top - 5, 22, 3, '#c99a5b'); rect(c, X + 272, top - 9, 8, 9, '#e3262e');
    /* THE ELEPHANT, sat on the bed against the second cubby */
    /* WHAT KEEPS ITS OWN COLOUR UNDER THE LIGHT (Lab.led.layer): every
       saturated thing on and in the shelf, and THE ELEPHANT, sat on the
       bed against the second cubby. The white carcass takes the full tint. */
    T.shelfV = led.vivid(t, 0.3);
    var el = bakeAnimal(7, 2.0, 1);
    T.shelfV.ctx.drawImage(el.canvas, X + 66, LANE_H - el.h + 6);
    return t;
  }

  /* the fitted sheet's print (IMG_0677): small triangles, point up and
     point down, red, navy, white and a pale sky */
  var TRI = [P.sheetRed, P.sheetNavy, P.sheetWhite, P.sheetSky, P.sheetWhite, P.sheetRed, P.sheetNavy];
  function triSheet(c, x0, y0, w, h) {
    rect(c, x0, y0, w, h, P.sheetWhite);
    for (var y = 0; y < h; y += 5) for (var x = -3; x < w; x += 3) {
      var up = ((x / 3 + y / 5) & 1) === 0, col = TRI[hash((x + 300) * 31 + y * 7) % TRI.length];
      for (var i = 0; i < 5; i++) {
        var hw = up ? i * 0.6 : (4 - i) * 0.6, a = Math.round(x + 3 - hw), b = Math.round(x + 3 + hw) + 1;
        a = Math.max(0, a); b = Math.min(w, b);
        if (b > a && y + i < h) rect(c, x0 + a, y0 + y + i, b - a, 1, col);
      }
    }
  }

  function bakeResidents() {
    var g = makeCanvas(RES_W, LANE_H), t = makeCanvas(RES_W, LANE_H), c = g.ctx, x, y, i, D = LANE_H;
    function gh(x) {
      var u = x / RES_W * TAU;
      return 22 + 6 * Math.sin(u * 3) + 4 * Math.sin(u * 8 + 1) + 2 * Math.sin(u * 19 + 2);
    }
    /* the far bedding: the duvet in soft hills, lit along its crest */
    for (x = 0; x < RES_W; x++) {
      var h = Math.round(gh(x)), slope = gh(x + 2) - gh(x - 2);
      rect(c, x, D - h, 1, h, slope < -0.5 ? P.duvetShade : P.duvet);
      dot(c, x, D - h, '#a8a498'); dot(c, x, D - h + 1, P.duvetLit);
      if (wrap(x, 46) === 0) rect(c, x, D - h + 3, 1, h - 3, P.duvetShade);
    }
    for (i = 0; i < 26; i++) {                               /* creases */
      var fx = hash(i * 71) % RES_W, fy = D - 4 - hash(i * 13) % 14;
      for (x = 0; x < 12 + hash(i) % 16; x++) dot(c, wrap(fx + x, RES_W), fy + (x >> 2), P.duvetShade);
    }
    T.resG = g; c = t.ctx;                       /* the white bedding is tinted; all below keeps its colour */
    /* where the duvet is thrown back, the triangle sheet */
    triSheet(c, 336, D - 13, 96, 13); rect(c, 336, D - 14, 96, 1, '#8a8478');
    /* the red blanket in a heap, for the shark to lie on */
    var bt = makeCanvas(210, 46);
    blob(bt.ctx, 105, 30, 100, 17, P.blanket); blob(bt.ctx, 70, 20, 50, 14, P.blanket); blob(bt.ctx, 150, 24, 44, 13, P.blanket);
    fin(bt, 681);
    for (i = 0; i < 9; i++) for (x = 0; x < 22; x++) dot(bt.ctx, 20 + i * 20 + x, 22 + Math.round(6 * Math.sin(x / 7 + i)) + (i & 1) * 8, x < 11 ? P.blanketLit : P.blanketDeep);
    c.drawImage(bt.canvas, 610, D - 44);
    /* two pillows */
    g.ctx.drawImage(bakePillow(84, 24, 21).canvas, 116, D - 32);
    g.ctx.drawImage(bakePillow(116, 36, 22).canvas, 430, D - 42);
    /* EVERYBODY, where they sit - each dimmed a quarter (they are across
       the bed, behind the towers, and should look it; the bedding itself
       stays white) and a size smaller than the towers' own animals */
    function far(t) {
      t.ctx.globalCompositeOperation = 'source-atop';
      t.ctx.fillStyle = 'rgba(24,16,34,0.18)'; t.ctx.fillRect(0, 0, t.w, t.h);
      t.ctx.globalCompositeOperation = 'source-over';
      return t;
    }
    function sit(id, k, px, sink) { var a = far(bakeAnimal(id, k, 1)); c.drawImage(a.canvas, px, D - Math.round(gh(px + a.w / 2)) - a.h + sink); }
    sit(2, 1.25, 40, 7);                                     /* the penguin by the rail      */
    sit(3, 1.5, 128, 0);                                     /* the yellow one on the turtle */
    sit(5, 1.3, 250, 6);                                     /* the cocoa mug                */
    sit(8, 1.2, 452, -8);                                    /* the mouse, tucked in         */
    sit(6, 1.4, 490, -6);                                    /* the pug on the big pillow    */
    /* the shark on the red blanket is its own sprite: when THE SHARK
       comes, it is this one that has gone (there is only one shark) */
    T.resShark = far(flipped(bakeShark(1.3, 1)));
    /* and the little ones out of the net, piled along the far bedding */
    var pile = [[12, 0], [88, 2], [104, 1], [212, 3], [318, 0], [352, 2], [388, 1], [566, 3], [590, 0], [806, 1], [900, 2], [996, 3]];
    for (i = 0; i < pile.length; i++) { var np = far(bakeNetPlush(pile[i][1], false)); c.drawImage(np.canvas, pile[i][0], D - Math.round(gh(pile[i][0] + 10)) - 14); }
    sit(1, 1.4, 842, 6);                                     /* the seal                     */
    sit(4, 1.3, 944, 6);                                     /* the fluffy one               */
    return t;
  }

  /* THE BED, at 1.0. Two tiles, because one of them moves: the DUVET - a
     quilted edge of puffs standing 5 px above the floor line, drawn in
     2 px strips so it can dent and ripple - and under its ragged hem the
     triangle sheet and the white guard rail, which stay put. */
  var DUV_UP = 5, DUV_H = 26, PUFF = 40;
  function duvTop(x) { return DUV_UP - Math.round(4.6 * Math.pow(Math.abs(Math.sin(Math.PI * x / PUFF)), 0.7)); }
  function bakeBed() {
    var t = makeCanvas(VW + 2, DUV_H), c = t.ctx, x, y;
    for (x = 0; x < VW + 2; x++) {
      var u = wrap(x, VW), e = duvTop(u), hem = 20 + Math.round(2 * Math.sin(u / VW * TAU * 5) + 1.5 * Math.sin(u / VW * TAU * 11 + 1));
      var seam = Math.min(wrap(u, PUFF), PUFF - wrap(u, PUFF));
      rect(c, x, e, 1, hem - e, P.duvet);
      dot(c, x, e, '#9a968c'); dot(c, x, e + 1, P.duvetLit); dot(c, x, e + 2, P.duvetLit);
      if (seam < 1) rect(c, x, e + 1, 1, 9, P.duvetDeep); else if (seam < 3) rect(c, x, e + 2, 1, 7 - seam, P.duvetShade);
      if (wrap(u, 4) < 2) dot(c, x, 12, P.duvetShade);                  /* the quilting stitch */
      rect(c, x, hem - 3, 1, 2, P.duvetShade); dot(c, x, hem - 1, P.duvetDeep);
    }
    T.duvet = t;
    t = makeCanvas(VW, VH - FLOOR - 8); c = t.ctx;
    triSheet(c, 0, 0, VW, 11);
    rect(c, 0, 10, VW, 1, '#6e6a60');
    rect(c, 0, 11, VW, 9, P.white); rect(c, 0, 11, VW, 1, P.whiteLit); rect(c, 0, 12, VW, 1, '#fbfaf6'); rect(c, 0, 19, VW, 1, P.whiteShade);
    for (x = 60; x < VW; x += 160) { rect(c, x, 13, 1, 7, P.whiteShade); rect(c, x + 1, 13, 1, 7, P.whiteLit); }
    T.rail = t;
  }

  function build() {
    if (T.wall) return;
    led.build();
    bakeSmall();
    bakeTops();
    T.wall = bakeWall();
    T.shelf = bakeShelf();
    T.res = bakeResidents();
    bakeBed();
  }

  /* ======================================================= DRAWING */

  var S = null;                /* this run's own state (run.ledger.bed), aimed every stepScreen */
  var VIEW = { px: 116, py: 120 };   /* where the animals are looking: the doodad, as last stepped */

  /* THE ROOM, IN TWO PASSES. First everything white - the wall, the
     shutters, the shelf's carcass, the far bedding - which takes the
     light's full tint. Then, through Lab.led.layer, everything with a
     colour of its own: the net's plush, the castle and the tin, the
     elephant, every resident, the red blanket, the sheet. They are LIT by
     the strip (a sixth of the way to its colour) and stay what they
     are: a blue seal under a red light. */
  var RS = { scroll: 0, jig: 0, shark: true, sharkDx: 0 };
  var SHARK_AT_X = 655, SHARK_AT_Y = LANE_H - 76;
  function paintVivid(c) {
    tileX(c, T.wallV.canvas, RS.scroll * PAR_WALL, CEIL);
    tileX(c, T.shelfV.canvas, RS.scroll * PAR_SHELF, CEIL);
    tileX(c, T.res.canvas, RS.scroll * PAR_RES, CEIL + RS.jig);
    if (RS.shark) {
      var sx = SHARK_AT_X - wrap(RS.scroll * PAR_RES, RES_W);
      if (sx < -150) sx += RES_W;
      if (sx < VW) c.drawImage(T.resShark.canvas, Math.round(sx + RS.sharkDx), CEIL + SHARK_AT_Y + RS.jig - (RS.sharkDx > 0 ? Math.round(Math.abs(Math.sin(RS.sharkDx * 0.09)) * 5) : 0));
    }
  }
  function drawRoom(ctx, scroll, jig, still, shark, sharkDx) {
    tileX(ctx, T.wall.canvas, scroll * PAR_WALL, CEIL);
    tileX(ctx, T.shelf.canvas, scroll * PAR_SHELF, CEIL);
    tileX(ctx, T.resG.canvas, scroll * PAR_RES, CEIL + (jig || 0));
    led.tint(ctx, CEIL, LANE_H, led.GLOW_ROWS, still);
    RS.scroll = scroll; RS.jig = jig || 0; RS.shark = shark !== false; RS.sharkDx = sharkDx || 0;
    led.layer(ctx, CEIL, LANE_H, paintVivid, 0.16, still);
  }
  function drawBackdrop(ctx, scroll, obstacles, run) {
    /* THE BED THROWS EVERYONE: when he lands on it, everybody sat on the
       far side of it goes up a pixel or two and comes down again */
    var j = S && S.jig < 0.7 ? Math.round(-S.jigA * Math.exp(-5 * S.jig) * Math.sin(S.jig * 22)) : 0;
    /* the shark on the blanket is THE shark: while it is out hunting for
       a hug its place is empty, and it leaves by the right as the music plays */
    var home = !S || S.sh.home, dx = 0;
    if (S && !S.sh.home && S.sh.ph === 1) { home = true; dx = Math.pow(1 - S.sh.t / SHARK_TELL, 2) * 520; }
    drawRoom(ctx, scroll, j, undefined, home, dx);
    drawFeathers(ctx);
  }
  function drawCeiling(ctx, scroll) { led.ceiling(ctx, scroll); }

  /* THE DUVET'S GIVE at screen x: the sum of the live dents, each a
     hollow under where he landed that fills as a ripple runs out both
     ways. Positive is down. */
  function give(x) {
    if (!S || !S.dents.length) return 0;
    var d = 0;
    for (var i = 0; i < S.dents.length; i++) {
      var q = S.dents[i], r = Math.abs(x - q.x), reach = 26 + 150 * q.t;
      if (r > reach * 2.2) continue;
      d += q.a * Math.exp(-3.4 * q.t) * Math.cos(r * 0.11 - 13 * q.t) * Math.exp(-r / reach) * Math.min(1, q.t * 30);
    }
    return d;
  }
  function drawDuvet(ctx, scroll) {
    var off = Math.floor(wrap(scroll, VW)), x, d, sx;
    if (!S || !S.dents.length) { ctx.drawImage(T.duvet.canvas, off, 0, VW - off, DUV_H, 0, FLOOR - DUV_UP, VW - off, DUV_H); if (off) ctx.drawImage(T.duvet.canvas, 0, 0, off, DUV_H, VW - off, FLOOR - DUV_UP, off, DUV_H); return; }
    for (x = 0; x < VW; x += 2) {
      d = Math.round(give(x + 1));
      sx = x + off; if (sx >= VW) sx -= VW;
      ctx.drawImage(T.duvet.canvas, sx, 0, 2, DUV_H, x, FLOOR - DUV_UP + d, 2, DUV_H);
    }
  }
  function drawFloor(ctx, scroll) {
    tileX(ctx, T.rail.canvas, scroll, FLOOR + 8);
    drawDuvet(ctx, scroll);
    led.tint(ctx, FLOOR - DUV_UP, VH - FLOOR + DUV_UP, 0);
  }

  /* feathers: behind everything hard (they are drawn with the backdrop),
     a third there, never a thing to read */
  function drawFeathers(ctx) {
    if (!S || !S.fe.length) return;
    var a = ctx.globalAlpha;
    for (var i = 0; i < S.fe.length; i++) {
      var f = S.fe[i], x = Math.round(f.x), y = Math.round(f.y);
      if (y < CEIL + 2 || y > FLOOR - 1) continue;
      ctx.globalAlpha = a * 0.55 * clamp(f.life * 2, 0, 1);
      var tip = Math.sin(f.ph) > 0 ? 1 : -1;
      rect(ctx, x - 2, y, 5, 1, '#ffffff'); rect(ctx, x - 1, y - tip, 3, 1, '#ffffff'); dot(ctx, x + 3 * tip, y + tip, '#e8e4da');
    }
    ctx.globalAlpha = a;
  }

  /* ------------------------------------------------------- the towers */
  function memberAt(ob, i) { return i === 0 ? ob.m0 : i === 1 ? ob.m1 : i === 2 ? ob.m2 : i === 3 ? ob.m3 : ob.m4; }
  /* THE SQUASH: to 68% at the touch, back through 110%, and still */
  function sqOf(t) { return t < 0.8 ? 1 - 0.32 * Math.exp(-7 * t) * Math.cos(20 * t) : 1; }
  var TY = [0, 0, 0, 0, 0];

  function drawMember(ctx, id, x, y, s, look, mood, still) {
    var A = ANIMALS[id], t = T.ani[id], w = t.w, h = t.h, X = x - 3, Y = y - 1, i;
    if (s !== 1) {
      var w2 = Math.round(w * (1 + (1 - s) * 0.7)), y2 = Math.round(FLOOR - (FLOOR - Y) * s), h2 = Math.max(2, Math.round(h * s));
      ctx.drawImage(t.canvas, 0, 0, w, h, X - ((w2 - w) >> 1), y2, w2, h2);
      for (i = 0; i < A.eyes.length; i++) {
        var e = A.eyes[i];
        eye(ctx, X - ((w2 - w) >> 1) + Math.round(e[0] * w2 / w), y2 + Math.round((e[1] + 1) * s), e[2], e[3], 0, 0, mood);
      }
      return;
    }
    ctx.drawImage(t.canvas, X, Y);
    for (i = 0; i < A.eyes.length; i++) {
      e = A.eyes[i];
      var ex = X + e[0], ey = Y + 1 + e[1];
      var lx = still ? -1 : clamp(Math.round((look.px - ex) / 44), -1, 1), ly = still ? -1 : clamp(Math.round((look.py - ey) / 44), -1, 1);
      eye(ctx, ex, ey, e[2], e[3], lx, ly, mood);
    }
  }
  function drawTower(ctx, ob, still) {
    var x = Math.round(ob.x), i, id, y, n = ob.n;
    if (x > VW + 8 || x + W + 8 < 0) return;
    var top = ob.gapY + ob.gapH, s = still ? 1 : sqOf(ob.sqT);
    for (i = 0, y = top; i < n; i++) { TY[i] = y; y += ANIMALS[memberAt(ob, i)].h - ob.ov; }
    y += ob.ov - 4;
    /* the pillow they are all sat on, plumped to whatever is left */
    if (ob.pb > 0 && FLOOR + 3 - y > 2) {
      var py = Math.round(FLOOR - (FLOOR - y) * s);
      ctx.drawImage(T.pillow.canvas, 0, 0, 40, 16, x - 3, py, 40, FLOOR + 4 - py);
    }
    for (i = n - 1; i >= 0; i--) {
      id = memberAt(ob, i);
      var age = ob.age || 0, blink = wrap(age + i * 1.37 + (ob.seed % 7) * 0.5, 3.4) < 0.11;
      var mood = !still && (ob.sqT < 0.5 || (S && S.fight.on)) ? 1 : blink ? 2 : 0;
      drawMember(ctx, id, x, TY[i], s, VIEW, mood, still);
    }
  }

  /* --------------------------------------------------- the hard tops */
  function drawCap(ctx, ob, still) {
    var x = Math.round(ob.x), gy = ob.gy, bh = ob.bh, hh = gy - bh - CEIL;
    if (x > VW + 8 || x + W + 8 < 0) return;
    if (hh > 0) {
      ctx.drawImage(T.top[ob.tv].canvas, 0, 160 - hh, W, hh, x, CEIL, W, hh);
      rect(ctx, x, CEIL + hh - 1, W, 1, P.outline);
      Tint.rect(ctx, x + W, CEIL, 3, hh, P.void, 4);
    }
    var by = gy - bh, tile = T.binTile[ob.bc].canvas;
    if (!ob.g) {
      ctx.drawImage(tile, 0, BIN_H - bh, W + 4, bh, x - 2, by, W + 4, bh);
      rect(ctx, x - 2, by, W + 4, 1, P.outline);
      Tint.rect(ctx, x + W + 2, by + 2, 3, bh - 2, P.void, 4);
      /* the light's own rim on the bin: this is the part that listens to it */
      var hx = still ? LED[still.col] : led.hexAt(x + W / 2);
      Tint.rect(ctx, x - 1, by + 1, 1, bh - 2, hx, 7); Tint.rect(ctx, x + W, by + 1, 1, bh - 2, hx, 7);
    } else {
      var a = ctx.globalAlpha;
      ctx.globalAlpha = a * 0.16;
      ctx.drawImage(tile, 0, BIN_H - bh, W + 4, bh, x - 2, by, W + 4, bh);
      ctx.globalAlpha = a;
      led.ghostRect(ctx, x - 2, by, W + 4, bh, NAMES[ob.bc], ob.g, ob.seed, still ? still.t : undefined);
      ctx.globalAlpha = a * 0.8;
      led.icon(ctx, NAMES[ob.bc], x + 13, by + (bh >> 1) - 4);
      ctx.globalAlpha = a;
    }
  }

  function hopOf(ob) { if (!(ob.pt > 0)) return 0; var k = 1 - ob.pt / POP_T; return Math.round(POP_H * 4 * k * (1 - k)); }
  function drawHog(ctx, ob) {
    var x = Math.round(ob.x), hop = hopOf(ob);
    if (x > VW + 8 || x + HOG_W + 8 < 0) return;
    var j = ob.qv > 0 ? ((Math.floor(ob.qv * 30) & 1) ? 1 : -1) : 0;
    ctx.drawImage(T.hog[hop > 0 || ob.qv > 0 ? 1 : 0].canvas, x + j, FLOOR - HOG_H + 2 - hop);
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawTower(ctx, ob);
    else if (ob.type === 'spike') { if (ob.cap) drawCap(ctx, ob); else if (ob.hog) drawHog(ctx, ob); }
    else if (ob.type === 'boon') drawBoon(ctx, ob);
    else if (ob.type === 'litter') drawLitter(ctx, ob);
  }

  /* ------------------------------------------------ out of the toy net */
  function kindOf(ob) { return ob.gold ? 'gold' : ob.spicy ? 'cocoa' : ob.sour ? 'mouse' : ob.whirl ? 'whirl' : ob.hard ? 'hard' : 'plush'; }
  function hardFrame(ob) { return ob.v ? 2 : (Math.floor(wrap(ob.spin || 0, TAU) / (TAU / 4)) & 1); }
  var GIFT = { gold: [P.goldHi, P.gold], cocoa: ['#fff0d0', '#ff8a3a'], mouse: ['#e8ffb0', '#8fd83a'], whirl: ['#ffffff', '#8ab4ff'] };
  function giftTile(k) { return k === 'gold' ? T.goldChum : k === 'cocoa' ? T.cocoa : k === 'mouse' ? T.mouse : T.whirl; }

  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), k = kindOf(ob), t;
    if (k === 'plush') {
      t = T.net[ob.v & 3][ob.bonk ? 1 : 0].canvas;
      if (ob.sq > 0) {
        var s = 1 - 0.4 * ob.sq / 0.18, w2 = Math.round(20 * (2 - s)), h2 = Math.round(20 * s);
        ctx.drawImage(t, 0, 0, 20, 20, x - (w2 >> 1), y + 10 - h2, w2, h2);
      } else blitBelowCeil(ctx, t, x - 10, y - 10);
      return;
    }
    if (k === 'hard') {
      var f = hardFrame(ob);
      t = T.hard[f];
      if (ob.g) {
        blitBelowCeil(ctx, T.hardGhost[f].canvas, x - (t.w >> 1) - 1, y - (t.h >> 1) - 1);
        if (y - 6 > CEIL) led.twinkle(ctx, x - 6, y - 6, 12, 12, ob.seed);
        return;
      }
      blitBelowCeil(ctx, t.canvas, x - (t.w >> 1), y - (t.h >> 1));
      /* the glint: square things catch the light */
      if (y - 8 > CEIL && wrap((ob.age || 0) * 2.2 + ob.seed % 3, 1) < 0.3) { dot(ctx, x - 4, y - (t.h >> 1) - 1, '#ffffff'); rect(ctx, x - 5, y - (t.h >> 1), 3, 1, '#ffffff'); dot(ctx, x - 4, y - (t.h >> 1) + 1, '#ffffff'); }
      return;
    }
    var pulse = 0.72 + 0.28 * Math.sin((ob.age || 0) * 2.6);
    t = giftTile(k);
    glow(ctx, x, y, Math.round(14 + pulse * 5), rgba(GIFT[k][0], 0.55 * pulse), rgba(GIFT[k][1], 0.24 * pulse), rgba(GIFT[k][1], 0));
    blitBelowCeil(ctx, t.canvas, x - (t.w >> 1), y - (t.h >> 1));
    if (k === 'cocoa') {
      for (var i = 0; i < 3; i++) {
        var u = wrap((ob.age || 0) * 0.9 + i * 0.33, 1), sy = y - 10 - Math.round(u * 9);
        if (sy > CEIL) dot(ctx, x - 3 + i * 2 + Math.round(Math.sin(u * 6 + i) * 1.4), sy, u < 0.6 ? '#ffffff' : '#e8e0d0');
      }
    } else if (k === 'gold') {
      var kk = wrap((ob.age || 0) * 0.9, 1), gy = y - 9 - Math.round(kk * 6);
      if (gy >= CEIL) { dot(ctx, x - 8, gy, P.goldHi); dot(ctx, x + 7, gy + 3, '#ffffff'); }
    }
  }
  function drawDropSpot(ctx, ob) {
    if (ob.broken > 0 || ob.g) return;
    var k = clamp((ob.y - CEIL) / LANE_H, 0, 1), w = 13 - Math.round(6 * k), kind = kindOf(ob);
    Tint.rect(ctx, Math.round(ob.x - w / 2), FLOOR, w, 2, kind === 'plush' || kind === 'hard' ? P.void : GIFT[kind][1], 4 + Math.round(6 * k));
  }
  /* what is left: it sits on the duvet a moment, and goes */
  function drawDropSplat(ctx, ob) {
    var x = Math.round(ob.x), a = ctx.globalAlpha, k = kindOf(ob), t;
    ctx.globalAlpha = a * clamp(ob.broken / 0.5, 0, 1);
    if (k === 'plush') ctx.drawImage(T.net[ob.v & 3][0].canvas, x - 10, FLOOR - 17);
    else if (k === 'hard') { t = T.hard[ob.v ? 2 : 1]; ctx.drawImage(t.canvas, x - (t.w >> 1), FLOOR - t.h + 2); }
    else { t = giftTile(k); ctx.drawImage(t.canvas, x - (t.w >> 1), FLOOR - t.h + 3); }
    ctx.globalAlpha = a;
  }

  /* THE PUG, asleep on its pillow: the jade every spare life wears, and
     a z or two going up */
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    var x = Math.round(ob.x + ob.dx), y = Math.round(FLOOR - 10 + ob.dy), i;
    var pulse = 0.8 + 0.2 * Math.sin(ob.phase + (ob.age || 0) * 2.6), r = Math.round(22 + pulse * 6);
    glow(ctx, x, y, r, 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')',
         'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    ctx.drawImage(T.boon.canvas, x - 18, y - 14);
    for (i = 0; i < 2; i++) {
      var k = wrap(ob.phase * 0.2 + (ob.age || 0) * 0.45 + i * 0.5, 1), zx = x + 10 + Math.round(k * 5) + i * 2, zy = y - 16 - Math.round(k * 12);
      var col = i ? P.lifePale : '#ffffff';
      rect(ctx, zx, zy, 3, 1, col); dot(ctx, zx + 1, zy + 1, col); rect(ctx, zx, zy + 2, 3, 1, col);
    }
  }
  function drawLitter(ctx, ob) {
    var t = T.litter[ob.kind % T.litter.length];
    ctx.drawImage(t.canvas, Math.round(ob.x), FLOOR - t.h + 2);
  }

  /* ==================================================== GENERATION */

  /* A TOWER for a height: animals from the top down, each sat 5 px into
     the one below, until what is left can be a pillow. The mouse only on
     top, the elephant only at the bottom. If they overshoot, they sink
     further into each other (up to 12), and then into the duvet. */
  var PICK = [0, 0, 0, 0, 0];
  function pickTower(H) {
    var n = 0, sum = 0, prev = 0, id, need, guard;
    while (n < 5) {
      need = H - (sum - 5 * Math.max(0, n - 1)) + (n ? 5 : 0);
      if (n > 0 && need <= 18) break;
      if (n === 0 && H >= 46 && chance(0.2)) id = 8;
      else if (n > 0 && need >= 26 && need <= 44 && prev !== 7 && chance(0.45)) id = 7;
      else { guard = 0; do { id = randInt(1, 6); } while (id === prev && guard++ < 12); }
      PICK[n++] = id; sum += ANIMALS[id].h; prev = id;
      if (id === 7) break;
    }
    var covered = sum - 5 * (n - 1), pb = H - covered, ov = 5;
    if (pb < 0 && n > 1) { ov = Math.min(12, 5 + Math.ceil(-pb / (n - 1))); pb = H - (sum - ov * (n - 1)); }
    return { n: n, ov: ov, pb: Math.max(0, pb) };
  }

  function makePillar(x, gapY, gapH, run) {
    var L = run && run.ledger;
    gapY = Math.round(gapY); gapH = Math.round(gapH);
    var pid = L ? (L.bedN = (L.bedN || 0) + 1) : 0;
    var tw = pickTower(FLOOR - gapY - gapH);
    return { type: 'pillar', x: x, w: W, gapY: gapY, gapH: gapH, scored: false,
             soft: true, boing: 0, sqT: 9, capSeen: false,
             n: tw.n, m0: PICK[0], m1: tw.n > 1 ? PICK[1] : 0, m2: tw.n > 2 ? PICK[2] : 0, m3: tw.n > 3 ? PICK[3] : 0, m4: tw.n > 4 ? PICK[4] : 0,
             ov: tw.ov, pb: tw.pb, pid: pid, big: 0, seed: randInt(1, 100000) };
  }
  /* THE HARD TOP of a pillar: its companion (see the header). Its bin is
     40 tall where the top has room, never under 20. */
  function binOf(topH) { return topH >= 56 ? BIN_H : clamp(topH - 14, 20, BIN_H); }
  function makeCap(p) {
    var bc = randInt(1, 4);
    return { type: 'spike', side: 'ceil', kind: 'cap', cap: true, deflect: true, spikes: [],
             x: p.x, w: W, gy: p.gapY, bh: binOf(p.gapY - CEIL), bc: bc, tv: randInt(0, 2),
             g: led.born(NAMES[bc], p.x + W / 2), pid: p.pid, done: false, seed: randInt(1, 100000) };
  }

  /* THE HEDGEHOG, in the hazard slot: on the duvet in the open span */
  function makeSpikes(x, side, count, maxLen, run) {
    tally.hogs++;
    return { type: 'spike', side: 'floor', kind: 'hog', hog: true, spikes: [],
             x: Math.round(x) - 19, w: HOG_W, pt: 0, qv: 0, seed: randInt(1, 100000) };
  }

  /* OUT OF THE NET: a little plush (soft: no box), or two times in five
     a hard toy. Gold on request (Crow) or by this roll; the cocoa and the
     mouse by the engine's flags. */
  function makeDrop(x, spicy, fall, run, want) {
    var gold = want === 'gold' || (!spicy && want !== 'plain' && chance(GOLD_P));
    var hard = !spicy && !gold && want === undefined && chance(KNOB.hardP === undefined ? HARD_P : KNOB.hardP);
    var ob = { type: 'drop', x: x, y: CEIL + 2, vy: fall, vx: 0, w: 12, spicy: !!spicy, gold: gold, broken: 0,
               hard: hard, v: hard ? randInt(0, 1) : randInt(0, 3), g: 0, bn: 0, bonk: 0, sq: 0, landed: false,
               seed: randInt(1, 100000), spin: rand(0, TAU), spinRate: rand(3, 6) * (chance(0.5) ? -1 : 1),
               landCry: hard ? 'tock' : 'bed.pff', splat: SPLAT_TIME };
    if (gold) ob.name = GOLD_NAME;
    return ob;
  }
  function makeLitter(x, run) { return { type: 'litter', x: x, w: 18, kind: randInt(0, 4) }; }
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 12, w: 30, dx: 0, dy: 0, taken: false, phase: rand(0, TAU),
             name: BOON_NAME, burst: ['#ffffff', P.pugPink, P.lifePale, P.lifeJade] };
  }

  /* A THING FROM THE NET, FALLING. Clone-safe: it writes itself only, and
     rolls nothing. A plush bounces on the bed twice before it settles; a
     hard toy and a gift land where they land. */
  function stepDrop(ob, dt, obstacles, run) {
    ob.vy += DROP_GRAV * dt;
    ob.y += ob.vy * dt;
    if (ob.vx) { ob.x += ob.vx * dt; ob.vx *= Math.max(0, 1 - 2 * dt); }
    ob.spin += ob.spinRate * dt;
    if (ob.y >= FLOOR - 8) {
      if (ob.bn < 2 && !ob.hard && !ob.gold && !ob.spicy && !ob.sour && !ob.whirl) {
        ob.y = FLOOR - 8; ob.vy = -Math.max(70, Math.abs(ob.vy) * 0.5);
        ob.bn++; ob.bounced = true; ob.landed = true; ob.sq = 0.18;
        return false;
      }
      return true;
    }
    return false;
  }

  /* THE DUVET'S FIGURE: a gentle landing pops him, a full fall throws him */
  function FLOOR_BOUNCE(vy, run) {
    return -clamp(BOUNCE_K * Math.abs(vy) + BOUNCE_ADD, BOUNCE_MIN, BOUNCE_MAX);
  }

  /* ============================================================ THE RUN */

  var tally = {};
  function resetTally() {
    tally.bounces = 0; tally.boings = 0; tally.bonks = 0; tally.hogs = 0; tally.pops = 0;
    tally.sharks = 0; tally.hugs = 0; tally.shook = 0; tally.fights = 0; tally.pillows = 0; tally.pillowHits = 0;
    tally.why = {}; tally.kicks = 0; tally.changes = 0; tally.caps = 0; tally.ghostPassed = 0; tally.planks = 0; tally.lingers = 0;
  }
  resetTally();
  var KNOB = {};

  function fresh() {
    return { dents: [], fe: [], pil: [], seen: { red: 0, yellow: 0, green: 0, blue: 0 }, said: {}, n: 0,
             push: 0, shove: 0, kick: 0, kickV: 0, jig: 9, jigA: 2, boonD: 1e9, tBounce: -9, tBoing: -9, tBonk: -9, tPil: -9, tHug: -9, wasGrace: false, dead: false,
             sh: { ph: 0, t: 0, x: 0, y: 0, flaps: 0, next: 0, home: true },
             fight: { on: false, t: 0, gapT: 0, next: 0, side: 0 } };
  }
  /* WHAT WAS GOING ON WHEN HE WAS HIT (for the headless checks only):
     the nearest of his own bounces and the bay's shoves, by time */
  function why(run, where) {
    var t = run.time, k = where;
    if (t - S.tHug < 1.6) k += '+hug'; if (t - S.tPil < 0.8) k += '+pillow'; if (t - S.tBonk < 0.8) k += '+bonk';
    if (t - S.tBoing < 0.7) k += '+boing'; else if (t - S.tBounce < 0.9) k += '+bounce';
    if (S.fight.on) k += '+fight';
    tally.why[k] = (tally.why[k] || 0) + 1;
  }
  function whereOf(run) { return run.py < CEIL + 18 ? 'strip' : run.py > FLOOR - 30 ? 'low' : 'mid'; }
  function cry(L, name, force) { if (force || !L.cry) L.cry = name; }
  function feather(x, y, vx, vy) {
    if (!S || S.fe.length >= 110) return;
    S.fe.push({ x: x, y: y, vx: vx, vy: vy, life: rand(1.6, 3.2), ph: rand(0, TAU) });
  }

  /* THE STRIP'S SCHEDULE. White until 3. Then a rule colour for 6 s at a
     time - one that is on a bin in sight, for choice, so the light always
     has work to do - with, before 10, a breath of a colour that means
     nothing between them. A pillow fight is a PARTY. */
  var MOODS = ['magenta', 'cyan', 'violet', 'amber'];
  function plan(run, s) {
    var score = run.score || 0, c = s.col;
    if (KNOB.col) return { col: KNOB.col, hold: 1e9 };
    if (S.fight.on) return null;
    if (score < RULE_AT) return { col: c === 'white' ? MOODS[s.n & 3] : 'white', hold: c === 'white' && s.n === 0 ? 2.5 : 2 };
    if (score < 10 && led.isRule(c)) return { col: MOODS[s.n & 3], hold: 2.2 };
    var w = [], sum = 0, i, r;
    for (i = 1; i <= 4; i++) { w[i] = NAMES[i] === c ? 0 : 1 + 2 * (S.seen[NAMES[i]] || 0); sum += w[i]; }
    r = rand(0, sum);
    for (i = 1; i <= 4; i++) { r -= w[i]; if (r <= 0) break; }
    return { col: NAMES[Math.min(i, 4)], hold: HOLD };
  }

  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, i, j, ob, p;
    if (!L) return;
    if (!L.bed) L.bed = fresh();
    S = L.bed;
    var score = run.score || 0, px = run.px, py = run.py, hr = run.hr || 11, sp = run.speed || 0;
    var free = !run.grace && !run.under && px !== undefined;
    if (px !== undefined) { VIEW.px = px; VIEW.py = py; }

    led.step(dt, run, plan);
    var st = led.state();
    if (st.n !== S.n) {
      S.n = st.n; tally.changes++;
      if (led.isRule(st.col) && !S.said.light) { S.said.light = true; L.warn = 'light'; }
    }
    if (run.grace && !S.wasGrace && run.time > 0.5) why(run, whereOf(run));
    S.wasGrace = !!run.grace;
    if (!S.said.round && run.time > 3.4) { S.said.round = true; L.warn = 'round'; }

    /* HE HAS LANDED ON THE BED (the engine leaves his speed): a dent, two
       feathers, the spring - and every hedgehog near enough feels it */
    var landed = L.landed || 0;
    if (landed) {
      L.landed = 0; tally.bounces++; S.tBounce = run.time;
      if (S.dents.length >= 3) S.dents.shift();
      S.dents.push({ x: px, a: 3.5 + 4.5 * clamp(landed / 545, 0, 1), t: 0 });
      S.jig = 0; S.jigA = 2 + 3.5 * clamp(landed / 545, 0, 1);
      feather(px - 12, FLOOR - 5, -sp * 0.5 - rand(30, 70), -rand(70, 120));
      feather(px + 12, FLOOR - 5, -sp * 0.5 + rand(40, 90), -rand(70, 130));
      feather(px - 6, FLOOR - 4, -sp * 0.5 - rand(10, 40), -rand(50, 90));
      feather(px + 6, FLOOR - 4, -sp * 0.5 + rand(10, 50), -rand(60, 110));
      cry(L, 'bed.boing' + (landed < 260 ? 0 : landed < 380 ? 1 : landed < 480 ? 2 : 3), true);
    }
    if (S.jig < 2) S.jig += dt;
    for (i = S.dents.length - 1; i >= 0; i--) {
      S.dents[i].t += dt; S.dents[i].x -= sp * dt;
      if (S.dents[i].t > 1.3) S.dents.splice(i, 1);
    }

    /* THE TOWERS, THEIR HARD TOPS, THE HEDGEHOGS, THE NET'S LEAVINGS */
    S.seen.red = S.seen.yellow = S.seen.green = S.seen.blue = 0;
    var boonD = 1e9;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type === 'pillar' && ob.pid !== undefined) {
        ob.capSeen = false;
        if (ob.boing >= 1) {
          if (ob.sqT > 0.14) {
            ob.sqT = 0; tally.boings++; S.tBoing = run.time;
            /* the one he touched squeaks: the top one from above, else whoever is level with him */
            var who = ob.m0, y = ob.gapY + ob.gapH;
            if (ob.boingFace !== 'top') for (j = 0; j < ob.n; j++) { if (py >= y) who = memberAt(ob, j); y += ANIMALS[memberAt(ob, j)].h - ob.ov; }
            cry(L, 'bed.squeak' + who, true);
            /* A TOWER'S TOP IS A TRAMPOLINE WITH THE BED'S OWN TEMPER: the
               harder he lands, the harder it throws him - at the hard top
               over it. (The engine's soft bounce is the spin's, 250 at
               least and 0.7 of his fall; the rest of the throw is a jet
               for a tenth of a second. Never while he is hot.) */
            if (ob.boingFace === 'top' && !run.hot) {
              S.kickV = clamp(TOWER_K * Math.abs(run.pvy || 0) + TOWER_ADD, 250, TOWER_MAX);
              if (S.kickV > 262) { S.kick = 0.1; tally.kicks++; }
            }
            feather(px, py + hr, -sp * 0.4 + rand(-30, 30), -rand(30, 80));
          }
          ob.boing = 0;
        }
        if (ob.sqT < 9) ob.sqT += dt;
        if (ob.scored && !ob.big) { ob.big = 1; tally.planks++; }
      } else if (ob.hog) {
        if (ob.pt > 0) ob.pt = Math.max(0, ob.pt - dt);
        if (ob.qv > 0) ob.qv = Math.max(0, ob.qv - dt);
        if (landed && Math.abs(ob.x + 19 - px) < POP_NEAR) {
          if (score >= (KNOB.popAt === undefined ? POP_AT : KNOB.popAt) && ob.pt <= 0) {
            ob.pt = POP_T; tally.pops++;
            cry(L, 'bed.pop', true);
            if (!S.said.pop) { S.said.pop = true; L.warn = 'pop'; }
          } else if (ob.pt <= 0) ob.qv = 0.3;
        }
      } else if (ob.type === 'boon' && !ob.meet && !ob.warp && !ob.taken && px !== undefined) {
        boonD = Math.min(boonD, Math.abs(ob.x + ob.dx - px) + Math.abs(FLOOR - 12 + ob.dy - py));
      } else if (ob.type === 'drop' && !(ob.broken > 0) && !ob.held && !ob.away && ob.bn !== undefined) {
        var k = kindOf(ob);
        if (k === 'hard') {
          var bx = T.hardBox[hardFrame(ob)];
          ob.g = led.track(ob.g, ob.v ? 'red' : 'blue', ob.x + bx[0], ob.y + bx[1], bx[2], bx[3], run);
        } else ob.g = 0;
        if (k === 'plush') {
          if (ob.sq > 0) ob.sq = Math.max(0, ob.sq - dt);
          /* THE BONK: soft, so it has no box; it squashes him down and
             bounces off. (Never while he is hot: the push is a jet, and a
             hot doodad in a jet is somebody else's deed.) */
          if (!ob.bonk && free && circleHitsRect(px, py, hr, ob.x - 8, ob.y - 7, 16, 15)) {
            ob.bonk = 1; ob.vy = -150; ob.vx = 60; ob.sq = 0.18; tally.bonks++; S.tBonk = run.time;
            if (!run.hot) S.push = 0.14;
            cry(L, 'bed.squeak0', true);
            feather(ob.x, ob.y, rand(-40, 40), -rand(20, 70));
          }
        }
      }
    }
    /* the pug has been taken: the letter board's joke, paid off */
    if (S.boonD < 34 && boonD > 200 && !run.under) { L.warn = 'pug'; }
    S.boonD = boonD;

    /* every hard top follows its tower, and listens to the light */
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (!ob.cap) continue;
      p = null;
      for (j = 0; j < obstacles.length; j++) if (obstacles[j].type === 'pillar' && obstacles[j].pid === ob.pid && !obstacles[j].gone) { p = obstacles[j]; break; }
      if (!p) { ob.gone = true; continue; }
      p.capSeen = true;
      ob.x = p.x; ob.gy = p.gapY;
      var g = led.track(ob.g, NAMES[ob.bc], ob.x - 2, ob.gy - ob.bh, W + 4, ob.bh, run);
      if (g === 2 && ob.g !== 2) tally.lingers++;
      ob.g = g;
      if (ob.x > (px || 116) && ob.x < VW + 60) S.seen[NAMES[ob.bc]]++;
      if (p.scored && !ob.done) { ob.done = true; if (g) tally.ghostPassed++; }
    }
    /* a tower with no top yet (it has just been made, off the right edge) gets one */
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type === 'pillar' && ob.pid !== undefined && !ob.capSeen && ob.x > (px || 116) + 150) {
        run.born.push(makeCap(ob)); ob.capSeen = true; tally.caps++;
      }
    }

    stepShark(dt, run, L, free);
    stepFight(dt, run, L, free);

    /* feathers: they fall slowly, and the room goes by under them */
    for (i = S.fe.length - 1; i >= 0; i--) {
      var f = S.fe[i];
      f.ph += dt * 5; f.life -= dt;
      f.vy = Math.min(f.vy + 90 * dt, 26); f.vx += (-sp * 0.45 - f.vx) * Math.min(1, 1.6 * dt);
      f.x += (f.vx + Math.sin(f.ph) * 14) * dt; f.y += f.vy * dt;
      if (f.life <= 0 || f.y > FLOOR + 2 || f.x < -8) S.fe.splice(i, 1);
    }

    /* what all of it does to HIM: the three state keys, written every frame */
    if (S.push > 0) S.push -= dt;
    if (S.shove > 0) S.shove -= dt;
    if (S.kick > 0) S.kick -= dt;
    L.jetVy = run.hot ? 0 : S.push > 0 ? 230 : S.kick > 0 ? -S.kickV : 0;
    L.drift = (S.sh.ph === 3 ? sp + 40 : 0) + (S.shove > 0 ? 160 : 0);
  }

  /* THE SHARK. Plush: it has no box and it never hurts. It CATCHES: the
     music and a fin at the right edge at the height it will come (1.5 s),
     then it glides in at 0.8 of the room's speed, leaning toward him, and
     if its mouth reaches him it clamps on with a squeak and carries him
     left for 1.2 s. Three flaps shake it off. It takes his place, never
     his life.
       ph 0 away, 1 the fin, 2 swimming, 3 hugging, 4 leaving */
  function stepShark(dt, run, L, free) {
    var sh = S.sh, px = run.px, py = run.py, sp = run.speed || 0;
    if (KNOB.force === 'shark') { KNOB.force = ''; sh.next = run.time; if (sh.ph !== 0) sh.ph = 0; }
    else if ((run.score || 0) >= SHARK_AT && sh.next === 0) sh.next = run.time + 3;
    if (sh.ph === 0) {
      /* it is back on its blanket once the blanket is out of sight */
      if (!sh.home) { var bx = SHARK_AT_X - wrap(run.scroll * PAR_RES, RES_W); if (bx < -150) bx += RES_W; if (bx > VW + 4) sh.home = true; }
      if (sh.next > 0 && run.time >= sh.next && !S.fight.on && px !== undefined) {
        sh.home = false;
        sh.ph = 1; sh.t = SHARK_TELL; sh.y = clamp(py, CEIL + 56, FLOOR - 44); sh.x = VW + 14; tally.sharks++;
        cry(L, 'bed.dun', true);
        if (!S.said.shark) { S.said.shark = true; L.warn = 'shark'; }
      }
    } else if (sh.ph === 1) {
      sh.t -= dt;
      if (sh.t <= 0) sh.ph = 2;
    } else if (sh.ph === 2) {
      sh.x -= 0.8 * Math.min(sp, 260) * dt;
      if (free) sh.y += clamp(py - sh.y, -1, 1) * 20 * dt;
      if (free && Math.abs(px - sh.x) < 13 && Math.abs(py - sh.y) < 12) {
        sh.ph = 3; sh.t = SHARK_HOLD; sh.flaps = 0; tally.hugs++; S.tHug = run.time;
        cry(L, 'bed.chomp', true);
      } else if (sh.x < -SHARK_W) { sh.ph = 0; sh.next = run.time + rand(SHARK_MIN, SHARK_MAX); }
    } else if (sh.ph === 3) {
      sh.t -= dt;
      if (run.flap) sh.flaps++;
      sh.x = px; sh.y = py;
      if (sh.t <= 0 || sh.flaps >= SHARK_FLAPS || !free) {
        if (sh.flaps >= SHARK_FLAPS) tally.shook++;
        sh.ph = 4; cry(L, 'bed.burp', true);
      }
    } else {
      sh.x -= (sp * 0.6 + 150) * dt; sh.y += 26 * dt;
      if (sh.x < -SHARK_W) { sh.ph = 0; sh.next = run.time + rand(SHARK_MIN, SHARK_MAX); }
    }
  }

  /* THE PILLOW FIGHT, every 25 s from 22, for 6 s, under a PARTY of
     light: pillows lobbed across the lane from both ends. Soft, so no
     box: one that meets him bursts into feathers and shoves him 40 px -
     back, if it came from the right; DOWN, toward the bed, if it came
     from behind him (the room can only ever pull a doodad left, and a
     thing he could not see coming must never push him at anything
     hard). */
  function stepFight(dt, run, L, free) {
    var F = S.fight, px = run.px, py = run.py, hr = run.hr || 11, i, p;
    if (KNOB.force === 'fight') { KNOB.force = ''; F.next = run.time; }
    else if ((run.score || 0) >= FIGHT_AT && F.next === 0) F.next = run.time + 4;
    if (!F.on && F.next > 0 && run.time >= F.next && S.sh.ph === 0) {
      F.on = true; F.t = FIGHT_FOR; F.gapT = 1.0; tally.fights++;
      led.set(run, { col: 'party', hold: FIGHT_FOR });
      L.warn = 'pillow';
    }
    if (F.on) {
      F.t -= dt; F.gapT -= dt;
      if (F.gapT <= 0 && F.t > 0.9) {
        F.gapT = FIGHT_GAP * rand(0.8, 1.25); F.side = 1 - F.side; tally.pillows++;
        if (F.side) S.pil.push({ x: VW + 18, y: rand(110, 200), vx: -rand(150, 210), vy: -rand(170, 270), hit: false, ph: rand(0, TAU) });
        else S.pil.push({ x: -18, y: rand(120, 200), vx: rand(190, 250), vy: -rand(190, 280), hit: false, ph: rand(0, TAU) });
        cry(L, 'bed.pff');
      }
      if (chance(dt * 5)) feather(rand(40, VW), CEIL + 6, rand(-30, 30), rand(4, 20));
      if (F.t <= 0) { F.on = false; F.next = run.time + FIGHT_EVERY; }
    }
    for (i = S.pil.length - 1; i >= 0; i--) {
      p = S.pil[i];
      p.vy += 330 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.ph += dt * 7;
      if (chance(dt * 14)) feather(p.x, p.y, p.vx * 0.2 + rand(-20, 20), rand(-20, 20));       /* its trail */
      if (!p.hit && free && circleHitsRect(px, py, hr, p.x - 19, p.y - 11, 38, 22)) {
        p.hit = true; tally.pillowHits++;
        if (p.vx < 0) S.shove = 0.25; else if (!run.hot) S.push = 0.14;
        S.tPil = run.time;
        for (var k = 0; k < 10; k++) feather(p.x + rand(-8, 8), p.y + rand(-5, 5), p.vx * 0.3 + rand(-50, 50), -rand(10, 90));
        p.vx *= -0.25; p.vy = -110;
        cry(L, 'bed.pff', true);
      }
      if (p.y > FLOOR - 4 || p.x < -40 || p.x > VW + 40) {
        if (p.y > FLOOR - 4) { for (var q = 0; q < 5; q++) feather(p.x + rand(-10, 10), FLOOR - 6, rand(-70, 60), -rand(40, 110)); cry(L, 'bed.pff'); }
        S.pil.splice(i, 1);
      }
    }
  }

  function stepScreen(dt, state, run) {
    led.screen(dt, state, run);
    var L = run && run.ledger;
    S = (L && L.bed) || null;
    if (state === 'ready') { VIEW.px = 116; VIEW.py = 120; }
    if (S && state === 'dying' && !S.dead) { S.dead = true; why(run, whereOf(run)); }
  }

  /* over the towers, under the doodad: the light's front, the pillows,
     the shark and the fin that comes before it */
  function drawOverlay(ctx, obstacles, run) {
    led.front(ctx, CEIL, LANE_H);
    if (!S) return;
    var i, p, sh = S.sh;
    for (i = 0; i < S.pil.length; i++) {
      p = S.pil[i];
      var tilt = Math.sin(p.ph) > 0;
      if (tilt) ctx.drawImage(T.pillowBig.canvas, Math.round(p.x) - 22, Math.round(p.y) - 13);
      else ctx.drawImage(T.pillowBig.canvas, 0, 0, 44, 26, Math.round(p.x) - 19, Math.round(p.y) - 15, 38, 30);
    }
    if (sh.ph === 1) {
      /* THE FIN: it rises into view at the right edge, and waits */
      var k = clamp((SHARK_TELL - sh.t) / 0.35, 0, 1), bob = Math.round(Math.sin(sh.t * 9) * 1.5);
      ctx.drawImage(T.fin.canvas, VW - Math.round(20 * k), Math.round(sh.y) - 16 + bob);
      if (Math.floor(sh.t * 6) & 1) Font.draw(ctx, '!', VW - 30, Math.round(sh.y) - 14, { scale: 1, colour: '#ffffff', outline: P.outline });
    } else if (sh.ph >= 2) {
      var sx = Math.round(sh.x) - SHARK_MX - 1, sy = Math.round(sh.y) - SHARK_MY - 1 + (sh.ph === 2 ? Math.round(Math.sin(sh.x * 0.05) * 2) : 0);
      ctx.drawImage(T.shark.canvas, sx, sy);
      eye(ctx, sx + 26, sy + 13, 2, 0, -1, 0, sh.ph === 3 ? 2 : sh.ph === 4 ? 0 : 1);
    }
  }
  /* over the doodad: only ever the shark's lower jaw, while it has him */
  function drawFront(ctx, run, state) {
    if (!S || S.sh.ph !== 3) return;
    ctx.drawImage(T.sharkJaw.canvas, Math.round(S.sh.x) - SHARK_MX - 1, Math.round(S.sh.y) - SHARK_MY - 1);
  }

  /* ===================================================== THE BOXES
     ROUND AND FUZZY HAS NO BOX THAT HURTS. The tower's one box is soft
     (the engine bounces him off it); a plush from the net, a pillow and
     the shark have none at all. What has a box that kills: the hard top's
     body, its bin unless the light has ghosted it, a hard toy unless
     likewise, and the hedgehog. */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var top = ob.gapY + ob.gapH;
      out.push([ob.x + 2, top + 2, W - 4, FLOOR - top - 2]);
    } else if (ob.type === 'spike') {
      if (ob.cap) {
        var hh = ob.gy - ob.bh - CEIL;
        if (hh > 0) out.push([ob.x, CEIL, W, hh]);
        if (!ob.g) out.push([ob.x - 2, ob.gy - ob.bh, W + 4, ob.bh]);
      } else if (ob.hog) {
        var hop = hopOf(ob);
        out.push([ob.x + 6, FLOOR - 18 - hop, 27, hop > 0 ? 15 : 18]);
      }
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      var k = kindOf(ob), x = Math.round(ob.x), y = Math.round(ob.y);
      if (k === 'hard') { if (!ob.g) { var bx = T.hardBox[hardFrame(ob)]; out.push([x + bx[0], y + bx[1], bx[2], bx[3]]); } }
      else if (k === 'gold') out.push([x - 9, y - 10, 18, 20]);
      else if (k === 'cocoa') out.push([x - 10, y - 9, 20, 18]);
      else if (k === 'mouse') out.push([x - 8, y - 6, 16, 12]);
      else if (k === 'whirl') out.push([x - 6, y - 6, 12, 12]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 13, FLOOR - 22 + ob.dy, 26, 20]);
    }
    return out;
  }

  /* -------------------------------------------------------- the sounds
     Soft things, so soft sounds: sines and triangles, nothing clanks. */
  function defBoing(i, f) {
    Audio3.define('bed.boing' + i, function () {
      Audio3.tone({ from: f, to: f * 2.2, dur: 0.15, type: 'sine', vol: 0.20 });
      Audio3.tone({ from: f * 2.2, to: f * 1.5, dur: 0.20, type: 'triangle', vol: 0.09, delay: 0.13 });
      Audio3.noise({ freq: 420, dur: 0.07, vol: 0.10, q: 0.8 });
    });
  }
  [118, 140, 166, 198].forEach(function (f, i) { defBoing(i, f); });
  /* every animal has its own squeaker: 0 is the net's little ones, then
     the seal, the penguin, the turtle (a honk), the fluffy one, the mug,
     the pug (a snort in it), the elephant (a toot), the mouse */
  function defSqueak(i, f) {
    Audio3.define('bed.squeak' + i, function () {
      Audio3.tone({ from: f, to: f * 1.55, dur: 0.07, type: f < 800 ? 'triangle' : 'sawtooth', vol: f < 800 ? 0.17 : 0.085 });
      Audio3.tone({ from: f * 1.55, to: f * 0.85, dur: 0.13, type: f < 800 ? 'triangle' : 'sawtooth', vol: f < 800 ? 0.13 : 0.06, delay: 0.07 });
      if (i === 6) Audio3.noise({ freq: 600, dur: 0.09, vol: 0.10, q: 2 });
    });
  }
  [1500, 1100, 1750, 640, 1950, 1320, 900, 470, 2350].forEach(function (f, i) { defSqueak(i, f); });
  Audio3.define('bed.pff', function () {
    Audio3.noise({ freq: 620, dur: 0.20, vol: 0.20, q: 0.7, attack: 0.012 });
    Audio3.tone({ from: 120, to: 70, dur: 0.12, type: 'sine', vol: 0.12 });
  });
  /* THE SHARK'S MUSIC: two low notes a FOURTH apart, rising (E to A), and
     then the pair again, twice as fast. A fourth, so it is nobody's theme. */
  Audio3.define('bed.dun', function () {
    var E = 82.41, A = 110, seq = [[E, 0, 0.30], [A, 0.36, 0.30], [E, 0.82, 0.15], [A, 1.00, 0.15], [E, 1.18, 0.13], [A, 1.33, 0.26]];
    for (var i = 0; i < seq.length; i++) {
      Audio3.tone({ from: seq[i][0], dur: seq[i][2], type: 'sawtooth', vol: 0.15, delay: seq[i][1], attack: 0.02 });
      Audio3.tone({ from: seq[i][0] * 2, dur: seq[i][2], type: 'triangle', vol: 0.10, delay: seq[i][1], attack: 0.02 });
    }
  });
  Audio3.define('bed.chomp', function () {
    Audio3.tone({ from: 700, to: 1300, dur: 0.06, type: 'sawtooth', vol: 0.09 });
    Audio3.tone({ from: 1300, to: 600, dur: 0.16, type: 'sawtooth', vol: 0.07, delay: 0.06 });
    Audio3.noise({ freq: 500, dur: 0.12, vol: 0.14, q: 0.7 });
  });
  Audio3.define('bed.burp', function () {
    Audio3.tone({ from: 150, to: 95, dur: 0.10, type: 'sawtooth', vol: 0.14 });
    Audio3.tone({ from: 110, to: 62, dur: 0.20, type: 'sawtooth', vol: 0.13, delay: 0.09 });
    Audio3.noise({ freq: 260, dur: 0.22, vol: 0.10, q: 1.6, delay: 0.02 });
  });
  Audio3.define('bed.pop', function () {
    Audio3.tone({ from: 260, to: 980, dur: 0.13, type: 'sine', vol: 0.16 });
    Audio3.tone({ from: 1500, to: 1900, dur: 0.05, type: 'square', vol: 0.04, delay: 0.10 });
  });

  /* ============================================== THE MENU AND THE COVER */

  /* THE CALM BED, for a menu: the room under a steady magenta strip (a
     colour with no rule), two towers of residents and their hard tops */
  var MENU_STILL = { col: 'magenta', t: 0.3 };
  var MENU = [
    { t: { x: 150, gapY: 86, gapH: 96, n: 3, m0: 8, m1: 1, m2: 7, m3: 0, m4: 0, ov: 5, pb: 0, sqT: 9, seed: 3, age: 0.5 },
      c: { x: 150, gy: 86, bh: 40, bc: 4, tv: 0, g: 0, seed: 5 } },
    { t: { x: 520, gapY: 62, gapH: 96, n: 3, m0: 2, m1: 4, m2: 5, m3: 0, m4: 0, ov: 7, pb: 12, sqT: 9, seed: 4, age: 0.5 },
      c: { x: 520, gy: 62, bh: 24, bc: 1, tv: 2, g: 0, seed: 6 } }];
  function drawStillFloor(ctx, scroll, still) {
    var off = Math.floor(wrap(scroll, VW));
    tileX(ctx, T.rail.canvas, scroll, FLOOR + 8);
    ctx.drawImage(T.duvet.canvas, off, 0, VW - off, DUV_H, 0, FLOOR - DUV_UP, VW - off, DUV_H);
    if (off) ctx.drawImage(T.duvet.canvas, 0, 0, off, DUV_H, VW - off, FLOOR - DUV_UP, off, DUV_H);
    led.tint(ctx, FLOOR - DUV_UP, VH - FLOOR + DUV_UP, 0, still);
  }
  function drawMenuBackdrop(ctx, scroll) {
    drawRoom(ctx, scroll, 0, MENU_STILL, true, 0);
    led.ceiling(ctx, scroll, MENU_STILL);
    for (var i = 0; i < MENU.length; i++) {
      var m = MENU[i], sx = Math.round(wrap(m.t.x - scroll, 760) - 80);
      if (sx < -50 || sx > VW + 10) continue;
      var x0 = m.t.x; m.t.x = m.c.x = sx;
      drawTower(ctx, m.t, MENU_STILL); drawCap(ctx, m.c, MENU_STILL);
      m.t.x = m.c.x = x0;
    }
    drawStillFloor(ctx, scroll, MENU_STILL);
  }

  /* THE COVER: the bed under a magenta strip, towers of big-eyed plush
     under square white tops, the duvet dented under the doodad, the fin
     at the edge. The room is the game's own bake, shrunk once per card
     size the first time that size is drawn. */
  T.cv = {};
  function shrunk(key, src, dw, dh) {
    if (T.cv[key]) return T.cv[key];
    var t = makeCanvas(Math.max(1, dw), Math.max(1, dh));
    t.ctx.imageSmoothingEnabled = true; t.ctx.imageSmoothingQuality = 'high';
    t.ctx.drawImage(src.canvas || src, 0, 0, src.w || src.width, src.h || src.height, 0, 0, t.w, t.h);
    T.cv[key] = t;
    return t;
  }
  function card() {
    if (T.card) return T.card;
    var t = makeCanvas(VW, LANE_H), c = t.ctx;
    c.translate(0, -CEIL);
    drawRoom(c, 30, 0, 'magenta', true, 0);
    c.setTransform(1, 0, 0, 1, 0, 0);
    T.card = t;
    return t;
  }
  /* a tile laid at dx, cut to the card's own columns */
  function blitIn(ctx, t, dx, dy, S) {
    var a = Math.max(dx, S.x), b = Math.min(dx + t.w, S.x + S.w);
    if (b > a) ctx.drawImage(t.canvas, a - dx, 0, b - a, t.h, a, dy, b - a, t.h);
  }
  var COVER_FUR = [[P.seal, P.sealWhite], [P.peng, P.pengWhite], [P.chum, P.chumOrange], [P.octo, P.octoFace],
                   [P.mug, P.cocoa], [P.pugSuit, P.pugTan], [P.eleph, P.elephLit]];
  var COVER_MAG = mix('#ebe6de', LED.magenta, 0.42);
  var COVER = {
    back: function (ctx, S) {
      rect(ctx, S.x, S.y, S.w, S.h, mix(P.wall, LED.magenta, 0.4));
      var rm = shrunk('room' + S.lane, card(), Math.round(VW * S.lane / LANE_H), S.lane);
      var off = Math.floor(wrap(S.s * 0.6, rm.w));
      for (var tx = S.x - off; tx < S.x + S.w; tx += rm.w) blitIn(ctx, rm, tx, S.top, S);
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var i, yy;
      if (end === 'bottom') {
        /* the plush: round heads sat on each other, every one looking up */
        var u = Math.max(6, Math.round(24 * S.k)), j = 0;
        for (yy = y; yy < y + h; yy += u - 1, j++) {
          var f = COVER_FUR[hash(p.i * 31 + j * 17 + 5) % COVER_FUR.length], hh = Math.min(u, y + h - yy);
          /* ROUND: corners cut two deep, and a pair of ears */
          if (hh > 4 && w >= 9) { rect(ctx, x + 2, yy, w - 4, hh, f[0]); rect(ctx, x + 1, yy + 1, w - 2, hh - 2, f[0]); rect(ctx, x, yy + 2, w, hh - 4, f[0]);
            rect(ctx, x + 1, yy - 1, 2, 2, f[0]); rect(ctx, x + w - 3, yy - 1, 2, 2, f[0]); }
          else { rect(ctx, x + 1, yy, w - 2, hh, f[0]); if (hh > 2) rect(ctx, x, yy + 1, w, hh - 2, f[0]); }
          rect(ctx, x + 2, yy + hh - 1, w - 4, 1, mix(f[0], P.fur, 0.45));
          if (hh >= 5) {
            var es = w >= 12 ? 2 : 1, ex = Math.max(1, Math.round(w * 0.2)), ey = yy + Math.max(1, Math.round(hh * 0.36));
            /* a muzzle, and two big eyes looking up */
            rect(ctx, x + (w >> 1) - es, ey + es, es * 2 + (w & 1), Math.max(1, hh - Math.round(hh * 0.36) - es - 2), f[1]);
            rect(ctx, x + ex, ey, es + 1, es + 1, P.outline); rect(ctx, x + w - ex - es - 1, ey, es + 1, es + 1, P.outline);
            dot(ctx, x + ex, ey, '#ffffff'); dot(ctx, x + w - ex - es - 1, ey, '#ffffff');
          }
        }
        return;
      }
      /* the hard top: white shelf, grey bins, and the coloured bin at its foot */
      var ci = 1 + (hash(p.i * 13 + 5) & 3), s = shades(HEX[ci]), bh = Math.min(h, Math.max(4, Math.round(BIN_H * S.k)));
      rect(ctx, x, y, w, h - bh, P.white); rect(ctx, x, y, 1, h - bh, P.outline); rect(ctx, x + w - 1, y, 1, h - bh, P.outline);
      var cu = Math.max(5, Math.round(34 * S.k));
      for (yy = y + h - bh - cu; yy > y - cu; yy -= cu) { var a = Math.max(yy + 1, y), b = Math.min(yy + cu - 1, y + h - bh); if (b > a) rect(ctx, x + 2, a, w - 4, b - a, P.bin); }
      rect(ctx, x - 1, y + h - bh, w + 2, bh, P.outline);
      rect(ctx, x, y + h - bh + 1, w, bh - 2, s.base); rect(ctx, x, y + h - bh + 1, w, 1, s.lit); rect(ctx, x + w - 2, y + h - bh + 2, 2, bh - 3, s.shade);
      if (bh >= 9 && w >= 9) { rect(ctx, x + (w >> 1) - 2, y + h - (bh >> 1) - 2, 5, 5, '#ffffff'); rect(ctx, x + (w >> 1) - 1, y + h - (bh >> 1) - 1, 3, 3, s.base); }
    },
    ceiling: function (ctx, S) {
      var h = S.top - S.y, x;
      rect(ctx, S.x, S.y, S.w, h, COVER_MAG);
      rect(ctx, S.x, S.top - Math.min(2, h), S.w, Math.min(2, h), LED.magenta);
      for (x = S.x + 1; x < S.x + S.w; x += 3) dot(ctx, x, S.top - Math.min(2, h), '#ffffff');
    },
    floor: function (ctx, S) {
      var h = S.y + S.h - S.floor, x, pf = Math.max(6, Math.round(PUFF * S.k)), off = Math.floor(wrap(S.s, pf));
      var white = mix(P.duvet, LED.magenta, 0.22), shade = mix(P.duvetShade, LED.magenta, 0.3), dz = Math.ceil(S.doodad.size * 0.8);
      rect(ctx, S.x, S.floor, S.w, h, white);
      /* the puffs' seams, and the dent under the doodad with its two ripples */
      for (x = S.x; x < S.x + S.w; x++) {
        var d = Math.abs(x - S.doodad.x);
        if (wrap(x - S.x + off, pf) === 0) rect(ctx, x, S.floor, 1, Math.min(h, 3), shade);
        if (d < dz) dot(ctx, x, S.floor, shade); else if (d < dz + 2) rect(ctx, x, S.floor - 1, 1, 1, '#ffffff');
        else dot(ctx, x, S.floor, '#ffffff');
      }
      if (h >= 6) {
        var ry = S.y + S.h - Math.max(2, Math.round(h * 0.3)), sy = ry - Math.max(1, Math.round(h * 0.22));
        for (x = S.x; x < S.x + S.w; x++) dot(ctx, x, sy, TRI[hash((x - S.x + Math.floor(S.s)) * 3) % 3]);
        if (ry - sy > 1) rect(ctx, S.x, sy + 1, S.w, ry - sy - 1, P.sheetWhite);
        rect(ctx, S.x, ry, S.w, S.y + S.h - ry, P.white); rect(ctx, S.x, ry, S.w, 1, '#8a8478');
      }
    },
    props: function (ctx, S) {
      var i, sp, k = S.big ? 0.5 : 0.36;
      var hog = shrunk('hog' + S.big, T.hog[0], Math.round(HOG_W * k), Math.round(HOG_H * k));
      for (i = 0; i < S.spans.length; i++) {
        sp = S.spans[i];
        if (sp.i & 1 || ((sp.i / 2) & 1)) continue;
        var hx = Math.round((sp.x0 + sp.x1) / 2 - hog.w / 2);
        if (hx >= S.x && hx + hog.w <= S.x + S.w) ctx.drawImage(hog.canvas, hx, S.floor - hog.h + 1);
      }
      /* the fin at the right-hand edge, waiting */
      var fn = shrunk('fin' + S.big, T.fin, Math.round(22 * k * 1.6), Math.round(14 * k * 1.6));
      ctx.drawImage(fn.canvas, S.x + S.w - fn.w + 2 - 2, S.top + Math.round(S.lane * 0.42) + Math.round(Math.sin(S.t * 3) * 1.5));
    },
    drop: function (ctx, d, S) {
      var k = S.big ? 0.7 : 0.5, t = shrunk('net' + (d.i & 3) + S.big, T.net[d.i & 3][0], Math.round(20 * k), Math.round(20 * k));
      ctx.drawImage(t.canvas, Math.round(d.x - t.w / 2), Math.round(d.y - t.h / 2));
    },
    halo: { colour: LED.magenta, pad: 1, strength: 0.5 }
  };

  /* for the headless checks: jump to the shark or the pillow fight */
  function force(what) { KNOB.force = what; }

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, tiles: T, TUNE: TUNE,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: CEIL_KILLS, END_MIN: END_MIN,
    DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME, GOLD_GIFT: true,
    FLOOR_BOUNCE: FLOOR_BOUNCE,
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
    tally: function () { return tally; }, KNOB: KNOB, force: force
  };
})();
