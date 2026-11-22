/* ------------------------------------------------------------------
   Land of Doodads - THE LAB / THE HUM

   THE PLACE UNDER THE LAND OF THE LOST. It is not a level. It has no
   entry in js/levels.js, no cover, no score key and no card on the select
   screen, and PlayScene never learns its name: it reaches this module
   through `ob.warp` on the one thing in 7-5 that "isn't loaded in", holds
   it in `warp.art` for twelve walls, and puts the rift back. It is to the
   Land of the Lost what js/chalkboard.js is to the Whiteboard, and it is
   built the same way: `Lost.build()` ends with `Hum.build();`, build()
   below is self-guarded, and this file is loaded AFTER js/lost.js.

   WHAT IT IS. One endless floor of empty rooms, side-on: mono-yellow
   wallpaper in a pattern of our own (a chevron and a dot), a suspended
   ceiling with a fluorescent panel every 96px, damp carpet, a baseboard,
   and nobody. Further rooms show through doorless openings, paler each
   time. It is the folklore of the endless empty office evoked in our own
   drawing, and it copies nothing: no creature, no numbering, no names,
   no words and no picture from anybody's telling of it.

   IT MUST FEEL EMPTY, so the rule of this file is RESTRAINT:
     - nothing falls, drifts, shoots or bounces. There is no drop, no
       spike, no litter, no mote in the air (FX.motes is transparent);
     - there are exactly three objects in the whole place, each alone on
       the carpet of an otherwise dim room under the one good panel: a
       CHEESE PUFF (the heat), a GLASS OF ICED COFFEE (the spin) and an
       INHALER (a spare life). They are the only colour down here;
     - three things in the far rooms are wrong (a doorway half the height
       it should be, a baseboard on a ceiling, a strip of wallpaper hung
       upside down) and nothing ever points at them.

   THE RULE OF THE PLACE:

     THE ROOMS MOVE WHEN THE LIGHTS GO.

   The tubes fail as you come up to a wall. A full second of warning
   first: the hum sags, the panels strobe twice from right to left, the
   room dips. Then the dark, for under half a second, and it always
   begins in the same place, 30px short of the wall. You go THROUGH THAT
   DOORWAY IN THE DARK. All you can see is yourself, the afterglow of the
   tubes, and the lit lips of the doorway you are in - which is exactly
   where it was, always. When the light comes back you are standing in
   the next room, and the doorway out of it is not where you saw it: it
   has slid 30..60px up or down, and deeper in it has changed height
   too. What you saw through the last door has stopped being true.
   Re-read the room every time the lights return.

   WHY THE DARK FALLS AT THE DOOR (a change from the design, which had it
   fall in the open room and move "the second wall ahead"). Walls stand
   190..230px apart and the doodad flies at x 116 of a 480px screen, so
   from the middle of a room the second wall ahead is OFF THE SCREEN: it
   would have moved unseen, and a rule nobody can see is a mood, not a
   rule. With the dark keyed to the doorway, "the second wall ahead" is
   the next room's way out - which has been on screen for the whole
   warning - and the design's promise is kept to the letter: the nearest
   wall never moves. The fairness is arithmetic, not luck (doMove):
     - the wall you are passing never moves, and its doorway stays lit;
     - a doorway moves only as far as the time left to reach it allows
       (80px for each second beyond the first 0.35), and not at all if
       that is under 22px - a blackout in which nothing moved is still a
       blackout you had to check;
     - it never lands more than 56px from the line of the doorway you
       are in, and the wall after it is re-seated to stay within reach;
     - where a doorway WAS stays on the wall, papered over (a seam and
       a cleaner patch): the only evidence, and it is wall;
     - no blackout in the grace after a save, on Rocky's wave, in a
       squall, or in the three rooms that hold an object.

   THE STAY, wall by wall (12 walls; `STAY` must equal 7-5's warpStay):
      2          the first blackout, a small move (30..40), and the banner
      5, 6, 7    two of these three: 30..52, and the doorway may change
                 height by 12 (never under 84)
      9, 10      both: 40..60, back to back
      4, 8, 11   never: the rooms after them hold the puff, the coffee
                 and the inhaler
      12         the last (or the wall that makes twelve PASSED, if a spare
                 life took one out: countWalls). It pays CLOCKED OUT +10, and beyond it the
                 place is simply not there: the wallpaper gives out in
                 slices, the carpet sags and tears off the baseboard,
                 and the rift is underneath.
   Every wall pays what a plank pays anywhere (the lead's call after the
   first build paid double: a stay was +44 at no measured risk). The stay
   is worth its twelve walls, the heat's doubling if you took the puff,
   and the 10. `ledger.hum.gain` is the stay's points so far, final on
   the frame `humOut` is raised, so 7-5 can pace itself on the score less
   the Hum.

   THE SEAMS. CEIL, FLOOR and CEIL_KILLS are aliases of the room's, as
   7-5's are: both edges kill on both sides. On arrival the engine has
   emptied the list, so this file never sees one of 7-5's planks; on the
   way back the engine leaves OUR walls standing and hands them to 7-5,
   which is why everything made here carries `hum: true` and why 7-5's
   drawObstacle and rectsFor begin by handing such a thing back to
   Hum.drawObstacle / Hum.rectsFor. A wall is drawn from its own fields
   alone - the dark is laid over the room afterwards, in postBg - so it
   draws the same in either place. Gravity is forced to normal on
   arrival (`ledger.phys` is deleted: the Turn does not follow you down).

   STATE. All of it under `run.ledger.hum`, one object, made lazily (the
   first makePillar of a stay comes before the first stepWorld). The
   ledger is 7-5's too; nothing else of it is written but `warn`, `cry`,
   `pay`, `deed`, `humOut`, and the three STATE keys cleared on arrival.
   Module scope holds baked tiles, a draw-only cache of the frame's list
   (drawBackdrop is handed it; drawCeiling and drawFloor are not), and
   the tally.

   SOUND. No art module calls Audio3.play: every sound here is a
   definition at load and a `ledger.cry`. The bed of the place
   (`hum.bed`, 120Hz with a 240Hz edge) is re-struck twice a second as
   long as the lights are on, and NOT in the dark: the silence is the
   sound of the blackout.

   Same discipline as every bay: all pixels generated and baked once in
   build(), nothing rotates a canvas, no Dither on anything that moves.
------------------------------------------------------------------ */

var Hum = (function () {
  'use strict';

  /* ---------------------------------------------------- the aliases */

  var CEIL = Lab.CEIL, FLOOR = Lab.FLOOR;      /* 24 and 242: the room's, never literals */
  var LANE = FLOOR - CEIL;
  var wrap = Lab.wrap, hash = Lab.hash, rgba = Lab.rgba;

  /* THE LENGTH OF A STAY, in walls. The engine counts the stay off 7-5's
     tune (`warpStay`), which a module is never handed; this is the same
     number, kept here because the twelfth wall is the one that pays the
     way out and the one the world ends behind. */
  var STAY = 12;

  /* ------------------------------------------------------- pigments

     ONE YELLOW, at four depths. The walls you can hit are the true
     colour at full strength with a hard dark edge; each room further
     back is the same paper washed toward the fog, so the play plane is
     the most saturated thing on the screen and never the backdrop. */
  var P = {
    paper: '#c8aa3e', paperMark: '#dcc55c', paperLit: '#ecd984', paperShade: '#9a7f24',
    trim: '#e2d6a0', trimLo: '#a8985a', edge: '#4d3f12', sill: '#fff4b4',
    stain: '#b99a35', stainEdge: '#8f7526',
    base: '#8a7434', baseHi: '#a89045', baseLo: '#5f4f20',
    midBase: '#a08a48', midBaseHi: '#b7a25c', midBaseLo: '#86723a',
    mid: '#dac872', midMark: '#e0d080', midSeam: '#c2ad54', midJamb: '#c4b05c',
    far: '#d6c67a', farMark: '#dbcc86', farBase: '#b9a868', farCarpet: '#c2ae6c', farJamb: '#cbb96e',
    third: '#dccf8a', thirdBase: '#b9aa72', thirdCarpet: '#c2b278',
    fog: '#e0d88c', cast: '#9fd24a', vignette: '#2a2606',
    tile: '#d8cf9e', tileDark: '#b9b083', tileSpeck: '#c6bc8a', lip: '#5e5632',
    panel: '#f6fbc0', panelHot: '#fdfff0', panelGrid: '#e2eba0',
    panelDead: '#9d976f', panelDeadDark: '#858058', afterglow: '#3a3c1e',
    tileStain: '#a98c4e',
    carpet: '#9a7e3a', carpetHi: '#a98d45', carpetLo: '#8a6f31', nap: '#b79a4e',
    wet: '#6b5522', wetLo: '#5a4619', wetShine: '#b3a468',
    outlet: '#e9e2c4', outletDark: '#6c6442',
    dark: '#070603', lit: '#e9df9a', dimRoom: '#3a2c08',
    /* the only three colours in the place */
    puff: '#ff8412', puffHi: '#ffb53a', puffLo: '#e2590a', puffDust: '#e3262e', puffLine: '#6e2a06',
    glass: '#eef6f4', glassLine: '#3a2714', coffee: '#a8703c', coffeeHi: '#c08e58', coffeeLo: '#7a4a24', cream: '#d9b488',
    ice: '#f4fbff', iceLo: '#b9d6e6',
    inhaler: '#e3262e', inhalerHi: '#ff7a72', inhalerLo: '#a3121c', inhalerMouth: '#4a0a12', canister: '#cdd6df',
    canisterLo: '#98a4b2', inhalerLine: '#3a0a10',
    lifeJade: '#5fae9a', lifePale: '#93d8bd',
    void0: Lab.P.rift0, void1: Lab.P.rift1, void2: Lab.P.rift2, voidStar: '#b89ae0'
  };

  /* FX: the engine's fifteen. THERE ARE NO MOTES IN THE HUM - nothing
     drifts - so the room's dust is painted in a colour with no alpha;
     `motesHi` is what the two seams burst in, and the few specks the
     engine marks "bright" wear the far wall's own colour and are lost
     on it. The heat is the puff's orange; the ground is carpet. */
  var FX = {
    motes: 'rgba(0,0,0,0)', motesHi: '#dbc978',
    puff: '#e9dfa6', puffHi: '#fff7c2',
    ground: '#9a7e3a', groundHi: '#b79a4e',
    splat: '#d8cf9e', splatHi: '#fff7c2',
    hot: '#ff8a1e', hotMid: '#ffb347', hotHi: '#ffe08a',
    heat: '#ff8a1e', heatEdge: '#b84d12',
    glowCore: '255,224,138', glowEdge: '255,138,30'
  };

  /* The seams, in this place's voice: a sick fluorescent yellow-white. */
  var WARP_FLASH = '#f6f3b0';
  var WARP_CRY_IN = 'hum.in', WARP_CRY_OUT = 'hum.out';

  /* Two sentences in the whole stay, and neither explains the three
     things that are wrong. */
  var WARN = {
    enter:  ['THE HUM',        'NOBODY ELSE IS HERE'],
    /* the place can be come back to, twice (2026-11-21): it is the same
       place, and all it has to say about that is one line each time */
    enter2: ['BACK IN THE HUM', 'STILL NOBODY ELSE'],
    enter3: ['THE HUM',        'YOU AGAIN'],
    lights: ['THE LIGHTS GO',  'THE ROOMS MOVE IN THE DARK']
  };

  var T = {};

  /* The draw-only cache: the frame's list and run, as drawBackdrop was
     handed them, for the draws that are handed neither (the lid, the
     floor) and for the dark, which has to find a doorway. Never read by
     a step and never by a box. */
  var seen = { obs: null, run: null, scroll: 0, live: false };

  /* how often the rule ACTS, for the harness (`tally()`): never reset,
     a stats run adds its seeds up */
  var TALLY = { stays: 0, walls: 0, blackouts: 0, moved: 0, held: 0, resized: 0,
                skipped: 0, objects: 0, clockedOut: 0, shiftSum: 0 };
  var DEV = { endless: false };

  /* ---------------------------------------------------- the numbers */

  var WALL_W = 34;
  var PANEL_BEAT = 96, PANEL_W = 44, PANEL_X = 26;   /* a panel every 96, 44 wide, centred */
  var BLOOM_H = 46;                                   /* how far a tube's glow pools down the paper */
  var LID_W = 960;                                    /* ten panels to the tile */
  var PANEL_DEAD = [0, 0, 1, 0, 0, 0, 0, 1, 0, 0];    /* one in five is dead */
  var PANEL_SICK = [0, 0, 0, 0, 1, 0, 0, 0, 0, 1];    /* and two flicker, 480px apart: one is always on screen */

  var TELE = 1.0;          /* seconds of warning, at the least */
  var DARK = 0.45;         /* seconds of dark, at the most */
  var DARK_REACH = 86;     /* px of travel the dark may cover: it shortens when the room is fast */
  var LEAD = 30;           /* the dark falls this far short of the wall's face, always */
  var MOVE_AT = 0.2;       /* the doorway moves this far into the dark */
  var RELIGHT = 0.16;      /* the tubes re-strike: on, dip, on */
  var REACT = 0.35;        /* seconds nobody is asked to do anything in after the light returns */
  var PER_SEC = 80;        /* px of doorway travel allowed per second of flight left after that */
  var MIN_MOVE = 22;       /* a move smaller than this is not worth making: hold instead */
  var KEEP = 56;           /* a moved doorway stays this near the line of the one you are in */
  var STUB = 16;           /* the least wall left above or below a doorway that has moved (the
                              spawner leaves 34: a moved doorway may sit nearer the lid or the
                              carpet than any doorway that was built there) */
  var MIN_GAP = 84;        /* a doorway never gets shorter than this (both edges kill) */
  var TOO_FAST = 320;      /* Rocky's wave and the squall: no blackout at all */
  var NEAR = 80;           /* an object starts to glow when you are this near */

  /* the ladder: [least, most, chance the height changes] by rung */
  var RUNG = [[30, 40, 0], [30, 52, 0.5], [40, 60, 0.6]];
  var RUNG0 = [[30, 40], [30, 52], [40, 60]];

  /* ============================================================ sound

     Registered once at load. Every one is played through `ledger.cry`
     (or by the engine, at the two seams). */
  Audio3.define('hum.bed', function () {
    /* the ballast: a 120Hz buzz with a 240Hz edge, swelling and dying
       over 1.1s and re-struck every half second, so it throbs faintly
       the way a bad tube does and stops dead when it is not re-struck */
    Audio3.tone({ from: 120, dur: 1.1, type: 'sawtooth', vol: 0.030, attack: 0.5 });
    Audio3.tone({ from: 240, dur: 1.1, type: 'square', vol: 0.010, attack: 0.5 });
  });
  Audio3.define('hum.bedLow', function () {
    /* the same bed a semitone down: the last room, before the rip */
    Audio3.tone({ from: 113.3, dur: 1.1, type: 'sawtooth', vol: 0.032, attack: 0.5 });
    Audio3.tone({ from: 226.6, dur: 1.1, type: 'square', vol: 0.010, attack: 0.5 });
  });
  Audio3.define('hum.sag', function () {
    /* the warning: the hum drops a third over a second, and the two
       strobes click in the starters */
    Audio3.tone({ from: 120, to: 80, dur: 1.0, type: 'sawtooth', vol: 0.07, attack: 0.04 });
    Audio3.tone({ from: 240, to: 160, dur: 1.0, type: 'square', vol: 0.022, attack: 0.04 });
    Audio3.noise({ freq: 5200, dur: 0.03, vol: 0.10, q: 3, delay: 0.14 });
    Audio3.noise({ freq: 5200, dur: 0.03, vol: 0.10, q: 3, delay: 0.56 });
  });
  Audio3.define('hum.off', function () {
    /* the breaker: a dull clunk, and then nothing at all */
    Audio3.noise({ freq: 190, dur: 0.14, vol: 0.34, q: 1.6 });
    Audio3.tone({ from: 62, to: 38, dur: 0.22, type: 'sine', vol: 0.16 });
  });
  Audio3.define('hum.on', function () {
    /* the starters tink twice and the hum climbs back to its note */
    Audio3.noise({ freq: 6000, dur: 0.02, vol: 0.12, q: 4 });
    Audio3.noise({ freq: 6400, dur: 0.02, vol: 0.10, q: 4, delay: 0.07 });
    Audio3.tone({ from: 92, to: 120, dur: 0.5, type: 'sawtooth', vol: 0.05, attack: 0.03 });
  });
  Audio3.define('hum.tick', function () {
    /* one sick tube's ballast */
    Audio3.noise({ freq: 6800, dur: 0.014, vol: 0.05, q: 5 });
  });
  Audio3.define('hum.in', function () {
    /* landing on wet carpet, and the hum arriving where the rift's wind was */
    Audio3.noise({ freq: 520, dur: 0.26, vol: 0.30, q: 2.6 });
    Audio3.noise({ freq: 1500, dur: 0.10, vol: 0.10, q: 1.2, delay: 0.05 });
    Audio3.tone({ from: 170, to: 70, dur: 0.28, type: 'sine', vol: 0.14 });
    Audio3.tone({ from: 60, to: 120, dur: 0.9, type: 'sawtooth', vol: 0.05, attack: 0.3, delay: 0.1 });
  });
  Audio3.define('hum.out', function () {
    /* the carpet tearing off the baseboard: a long wet rip, and the hum
       falling away underneath */
    Audio3.noise({ freq: 1500, dur: 0.5, vol: 0.32, q: 0.8, attack: 0.05 });
    Audio3.noise({ freq: 320, dur: 0.32, vol: 0.22, q: 2.2, delay: 0.1 });
    Audio3.tone({ from: 120, to: 44, dur: 0.62, type: 'sawtooth', vol: 0.07 });
  });

  /* ============================================================ baking */

  function mix(a, b, k) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
    var r = Math.round(lerp(x >> 16 & 255, y >> 16 & 255, k)),
        g = Math.round(lerp(x >> 8 & 255, y >> 8 & 255, k)),
        bl = Math.round(lerp(x & 255, y & 255, k));
    return '#' + (0x1000000 + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }

  /* THE WALLPAPER, and it is ours: a 12x16 cell holding a five-pixel
     chevron with one dot under it, every other column dropped half a
     cell. Plotted against the tile's own origin and clipped to the
     rectangle asked for, so two strips hung side by side with different
     `oy` are the same paper not quite meeting, and `flip` is a strip
     hung upside down. */
  function paper(c, x0, y0, w, h, base, mark, oy, flip) {
    c.fillStyle = base;
    c.fillRect(x0, y0, w, h);
    c.fillStyle = mark;
    var x1 = x0 + w, y1 = y0 + h;
    function dot(x, y) { if (x >= x0 && x < x1 && y >= y0 && y < y1) c.fillRect(x, y, 1, 1); }
    for (var cx = Math.floor(x0 / 12) * 12 - 12; cx < x1; cx += 12) {
      var drop = (Math.round(cx / 12) & 1) ? 8 : 0;
      for (var cy = Math.floor(y0 / 16) * 16 - 32; cy < y1; cy += 16) {
        var yy = cy + drop + (oy || 0);
        if (!flip) {
          dot(cx + 3, yy + 5); dot(cx + 4, yy + 4); dot(cx + 5, yy + 3);
          dot(cx + 6, yy + 4); dot(cx + 7, yy + 5); dot(cx + 5, yy + 9);
        } else {
          dot(cx + 3, yy + 7); dot(cx + 4, yy + 8); dot(cx + 5, yy + 9);
          dot(cx + 6, yy + 8); dot(cx + 7, yy + 7); dot(cx + 5, yy + 3);
        }
      }
    }
  }

  /* the scallop of light a panel throws down a wall: brightest at the
     ceiling, widening and dying over `depth` rows */
  function pool(c, cx, depth, half, peak) {
    for (var r = 0; r < depth; r++) {
      var k = 1 - r / depth, hw = Math.round(half + r * 0.42);
      c.fillStyle = 'rgba(240,250,184,' + (peak * k * k).toFixed(4) + ')';
      c.fillRect(cx - hw, r, hw * 2, 1);
    }
  }

  /* THE DAMP, rising out of the carpet: a ragged tide line, a wash below
     it, and a tongue here and there. The walk is pulled back to where it
     began over the last sixth of the tile so the wrap has no step. */
  function rising(c, w, top, floorY, r, wash, edge, washA, edgeA) {
    var y = 0, tongue = 0, tongueH = 0;
    for (var x = 0; x < w; x++) {
      y += (r() < 0.5 ? -1 : 1) * (r() < 0.42 ? 1 : 0);
      y = clamp(y, -5, 5);
      if (x > w * 5 / 6) y = Math.round(y * (w - x) / (w / 6));
      if (tongue <= 0 && r() < 0.012) { tongue = 6 + ((r() * 9) | 0); tongueH = 5 + ((r() * 11) | 0); }
      var lift = 0;
      if (tongue > 0) { lift = Math.round(tongueH * Math.sin(Math.PI * Math.min(1, tongue / 12))); tongue--; }
      var ty = top + y - lift;
      c.fillStyle = rgba(wash, washA);
      c.fillRect(x, ty, 1, floorY - ty);
      c.fillStyle = rgba(edge, edgeA);
      c.fillRect(x, ty, 1, 1);
    }
  }

  function outlet(c, x, y) {
    c.fillStyle = P.outletDark; c.fillRect(x - 1, y - 1, 7, 10);
    c.fillStyle = P.outlet;     c.fillRect(x, y, 5, 8);
    c.fillStyle = P.outletDark; c.fillRect(x + 1, y + 2, 1, 2); c.fillRect(x + 3, y + 2, 1, 2);
    c.fillRect(x + 2, y + 5, 1, 1);
  }

  /* THE WALL OF THE NEXT ROOMS OVER, at half the scroll: twenty strips
     of paper (one hung upside down, strip 13), a panel's scallop every
     120px with two of the eight out, the damp, the baseboard, two
     outlets, and four doorless openings cut clean through to the room
     behind - the third of them half the height it should be. */
  var MID_W = 960;
  var MID_DOORS = [{ x: 96, w: 58, top: 60 }, { x: 372, w: 58, top: 60 },
                   { x: 612, w: 58, top: 139 }, { x: 826, w: 58, top: 60 }];
  function bakeMid() {
    var t = makeCanvas(MID_W, LANE), c = t.ctx, r = mulberry32(7105), i, s;
    for (s = 0; s < 20; s++) {
      paper(c, s * 48, 0, 48, LANE, P.mid, P.midMark, (hash(s * 5 + 1) % 3) - 1, s === 13);
    }
    for (i = 0; i < 8; i++) if (i !== 3 && i !== 6) pool(c, 60 + i * 120, 96, 26, 0.34);
    /* the seams of the paper: a hairline of shade, and on every third a
       sliver of bare plaster where the strip has let go from the top */
    for (s = 0; s < 20; s++) {
      c.fillStyle = rgba(P.midSeam, 0.38);
      c.fillRect(s * 48, 0, 1, LANE);
      if (s % 3 === 1) {
        c.fillStyle = rgba('#f1e6ae', 0.6);
        c.fillRect(s * 48 + 1, 0, 1, 30 + (hash(s * 9) % 70));
      }
    }
    /* the ceiling's shadow on the head of the wall */
    for (i = 0; i < 4; i++) { c.fillStyle = rgba(P.edge, 0.22 - i * 0.05); c.fillRect(0, i, MID_W, 1); }
    rising(c, MID_W, LANE - 50, LANE - 8, r, P.stain, P.stainEdge, 0.34, 0.30);
    c.fillStyle = P.midBase;   c.fillRect(0, LANE - 8, MID_W, 8);
    c.fillStyle = P.midBaseHi; c.fillRect(0, LANE - 8, MID_W, 1);
    c.fillStyle = P.midBaseLo; c.fillRect(0, LANE - 1, MID_W, 1);
    for (i = 0; i < MID_W; i += 96) { c.fillStyle = P.midBaseLo; c.fillRect(i + 40, LANE - 7, 1, 6); }
    outlet(c, 250, LANE - 40);
    outlet(c, 742, LANE - 40);
    for (i = 0; i < MID_DOORS.length; i++) {
      var d = MID_DOORS[i];
      /* a frame of slightly darker paper, then the hole, then the
         thickness of the wall seen in it: the far jamb and the head */
      c.fillStyle = P.midSeam;
      c.fillRect(d.x - 4, d.top - 4, d.w + 8, LANE - d.top + 4);
      c.fillStyle = rgba(P.edge, 0.22);
      c.fillRect(d.x - 5, d.top - 5, d.w + 10, 1);
      c.fillRect(d.x - 5, d.top - 5, 1, LANE - d.top + 5);
      c.fillRect(d.x + d.w + 4, d.top - 5, 1, LANE - d.top + 5);
      c.clearRect(d.x, d.top, d.w, LANE - d.top);
      c.fillStyle = P.midJamb;
      c.fillRect(d.x + d.w - 5, d.top, 5, LANE - d.top);
      c.fillRect(d.x, d.top, d.w, 3);
      c.fillStyle = rgba(P.edge, 0.18);
      c.fillRect(d.x + d.w - 6, d.top + 3, 1, LANE - d.top - 3);
      c.fillRect(d.x, d.top + 3, d.w - 5, 1);
    }
    return t;
  }

  /* THE ROOM BEHIND THAT, at a quarter of the scroll, and what shows
     through ITS openings baked into it flat: a third room, palest of
     all. The middle one of those has its baseboard along the top. */
  var FAR_W = 720;
  var FAR_DOORS = [{ x: 110, w: 36, top: 84 }, { x: 388, w: 36, top: 84 }, { x: 604, w: 36, top: 84 }];
  function bakeFar() {
    var t = makeCanvas(FAR_W, LANE), c = t.ctx, r = mulberry32(7106), i, s;
    var floorY = LANE - 8, baseY = LANE - 14;
    for (s = 0; s < 15; s++) paper(c, s * 48, 0, 48, LANE, P.far, P.farMark, (hash(s * 7 + 3) % 3) - 1, false);
    for (i = 0; i < 8; i++) if (i !== 2 && i !== 5) pool(c, 45 + i * 90, 78, 20, 0.30);
    for (s = 0; s < 15; s++) { c.fillStyle = rgba(P.midSeam, 0.16); c.fillRect(s * 48, 0, 1, LANE); }
    rising(c, FAR_W, baseY - 34, baseY, r, P.stain, P.stainEdge, 0.22, 0.18);
    c.fillStyle = P.farBase;   c.fillRect(0, baseY, FAR_W, 6);
    c.fillStyle = P.farCarpet; c.fillRect(0, floorY, FAR_W, 8);
    for (i = 0; i < 260; i++) {
      c.fillStyle = r() < 0.5 ? mix(P.farCarpet, P.wet, 0.25) : mix(P.farCarpet, P.fog, 0.3);
      c.fillRect((r() * FAR_W) | 0, floorY + 1 + ((r() * 7) | 0), 2, 1);
    }
    c.fillStyle = mix(P.farCarpet, P.fog, 0.4); c.fillRect(0, floorY, FAR_W, 1);
    for (i = 0; i < FAR_DOORS.length; i++) {
      var d = FAR_DOORS[i], h = floorY - d.top;
      c.fillStyle = mix(P.far, P.midSeam, 0.35);
      c.fillRect(d.x - 3, d.top - 3, d.w + 6, h + 3);
      c.fillStyle = P.third;
      c.fillRect(d.x, d.top, d.w, h);
      /* the third room's one lit panel, as a wash down its wall */
      for (s = 0; s < 34; s++) {
        c.fillStyle = 'rgba(255,250,214,' + (0.12 * (1 - s / 34)).toFixed(3) + ')';
        c.fillRect(d.x, d.top + s, d.w, 1);
      }
      if (i === 1) {
        /* this room's baseboard is along the top of its wall */
        c.fillStyle = P.thirdBase; c.fillRect(d.x, d.top + 3, d.w, 5);
        c.fillStyle = P.thirdCarpet; c.fillRect(d.x, d.top + h - 4, d.w, 4);
      } else {
        c.fillStyle = P.thirdBase;   c.fillRect(d.x, d.top + h - 9, d.w, 4);
        c.fillStyle = P.thirdCarpet; c.fillRect(d.x, d.top + h - 5, d.w, 5);
      }
      c.fillStyle = P.farJamb;
      c.fillRect(d.x + d.w - 3, d.top, 3, h);
      c.fillRect(d.x, d.top, d.w, 2);
    }
    return t;
  }

  /* one square of the suspended ceiling, 24 wide, seen from below and
     to the side: two rows of tile, the T-bar between */
  function lidTiles(c, x0, w, r) {
    c.fillStyle = P.tile; c.fillRect(x0, 0, w, CEIL - 1);
    for (var i = 0; i < w * 1.6; i++) {
      c.fillStyle = r() < 0.7 ? P.tileSpeck : P.tileDark;
      c.fillRect(x0 + ((r() * w) | 0), (r() * (CEIL - 1)) | 0, 1, 1);
    }
    c.fillStyle = P.tileDark;
    c.fillRect(x0, 11, w, 1);
    for (var x = x0; x < x0 + w; x += 24) c.fillRect(x, 0, 1, CEIL - 1);
    /* the lip the lane ends on: the kill line is this row */
    c.fillStyle = P.lip; c.fillRect(x0, CEIL - 1, w, 1);
    c.fillStyle = P.tileDark; c.fillRect(x0, CEIL - 2, w, 1);
  }

  function panelArt(c, x, lit) {
    c.fillStyle = P.tileDark; c.fillRect(x - 1, 2, PANEL_W + 2, 19);
    c.fillStyle = lit ? P.panel : P.panelDead; c.fillRect(x, 3, PANEL_W, 17);
    /* the diffuser's ribs, and the two tubes behind it */
    c.fillStyle = lit ? P.panelGrid : P.panelDeadDark;
    for (var i = 5; i < PANEL_W; i += 6) c.fillRect(x + i, 3, 1, 17);
    c.fillStyle = lit ? P.panelHot : P.panelDeadDark;
    c.fillRect(x + 3, 7, PANEL_W - 6, 2);
    c.fillRect(x + 3, 14, PANEL_W - 6, 2);
  }

  function bakeLid() {
    var t = makeCanvas(LID_W, CEIL), c = t.ctx, r = mulberry32(7107), i;
    lidTiles(c, 0, LID_W, r);
    /* two tiles the damp has got into from above */
    [[212, 4], [668, 13]].forEach(function (s) {
      c.fillStyle = rgba(P.tileStain, 0.45); c.fillRect(s[0], s[1], 13, 6);
      c.fillStyle = rgba(P.tileStain, 0.5);
      c.fillRect(s[0] - 1, s[1] + 1, 1, 4); c.fillRect(s[0] + 13, s[1] + 1, 1, 4);
      c.fillRect(s[0] + 1, s[1] - 1, 11, 1); c.fillRect(s[0] + 1, s[1] + 6, 11, 1);
    });
    for (i = 0; i < 10; i++) panelArt(c, i * PANEL_BEAT + PANEL_X, !PANEL_DEAD[i]);
    return t;
  }

  /* the bloom under each lit panel, on the wall just below the lid */
  function bakeBloom() {
    var t = makeCanvas(LID_W, BLOOM_H), c = t.ctx;
    for (var i = 0; i < 10; i++) {
      if (PANEL_DEAD[i]) continue;
      for (var r = 0; r < BLOOM_H; r++) {
        var k = 1 - r / BLOOM_H;
        c.fillStyle = 'rgba(232,250,170,' + (0.40 * k * k).toFixed(4) + ')';
        c.fillRect(i * PANEL_BEAT + PANEL_X - 2 - Math.round(r * 0.3), r, PANEL_W + 4 + Math.round(r * 0.6), 1);
      }
    }
    return t;
  }
  /* and the same pool as shade, laid over a tube that is out this instant */
  function bakeUnlit() {
    var t = makeCanvas(PANEL_W + 60, BLOOM_H), c = t.ctx;
    for (var r = 0; r < BLOOM_H; r++) {
      var k = 1 - r / BLOOM_H;
      c.fillStyle = rgba(P.dimRoom, 0.36 * k * k);
      c.fillRect(28 - Math.round(r * 0.3), r, PANEL_W + 4 + Math.round(r * 0.6), 1);
    }
    return t;
  }

  /* DAMP CARPET. A loop pile in three close browns, darker toward the
     bottom of the screen, with pools where it has soaked through. */
  var FLOOR_W = 960;
  function bakeCarpet() {
    var h = VH - FLOOR, t = makeCanvas(FLOOR_W, h), c = t.ctx, r = mulberry32(7108), i, x, y;
    c.fillStyle = P.carpet; c.fillRect(0, 0, FLOOR_W, h);
    for (i = 0; i < FLOOR_W * h * 0.34; i++) {
      c.fillStyle = r() < 0.5 ? P.carpetHi : P.carpetLo;
      c.fillRect((r() * FLOOR_W) | 0, (r() * h) | 0, r() < 0.3 ? 2 : 1, 1);
    }
    /* THE DAMP IN THE CARPET: stains, not things. Each is three blobs run
       together, in two tones only a little darker than the pile, speckled
       out to nothing at the rim so it has no outline, with one short pale
       line where the wet catches a tube. */
    var stains = [[90, 10, 40], [318, 15, 58], [520, 8, 28], [700, 13, 64], [880, 19, 40], [200, 21, 32]];
    var t1 = mix(P.carpet, P.wet, 0.38), t2 = mix(P.carpet, P.wet, 0.62);
    for (i = 0; i < stains.length; i++) {
      var p = stains[i], b;
      for (b = 0; b < 3; b++) {
        var bx = p[0] + (b - 1) * p[2] * 0.3 + (r() - 0.5) * 8, by = p[1] + (r() - 0.5) * 5;
        var rx = p[2] * (0.26 + r() * 0.14), ry = 3 + r() * 3.5;
        for (y = -8; y <= 8; y++) {
          for (x = -Math.ceil(rx) - 3; x <= rx + 3; x++) {
            var dd = Math.sqrt((x * x) / (rx * rx) + (y * y) / (ry * ry));
            var yy = Math.round(by + y);
            if (yy < 2 || yy >= h) continue;
            if (dd < 0.6 || (dd < 1.15 && r() < (1.15 - dd) * 1.5)) {
              c.fillStyle = dd < 0.45 && r() < 0.6 ? t2 : t1;
              c.fillRect(wrap(Math.round(bx + x), FLOOR_W), yy, 1, 1);
            }
          }
        }
      }
      c.fillStyle = P.wetShine;
      c.fillRect(wrap(p[0] - 5, FLOOR_W), Math.max(2, p[1] - 2), 7 + ((r() * 5) | 0), 1);
    }
    for (y = 0; y < h; y++) {
      c.fillStyle = rgba(P.dark, 0.30 * Math.max(0, (y - 8) / (h - 8)));
      c.fillRect(0, y, FLOOR_W, 1);
    }
    /* the nap along the edge the lane ends on: the kill line is row 0 */
    c.fillStyle = P.nap;    c.fillRect(0, 0, FLOOR_W, 1);
    c.fillStyle = P.baseLo; c.fillRect(0, 1, FLOOR_W, 1);
    return t;
  }

  /* A WALL YOU CAN HIT, the whole height of the lane; the doorway is cut
     out of it at draw time. True paper at full strength, a lit left
     edge, a shaded right one, the damp, a baseboard run round its foot,
     and a hard dark line down both sides: against a room of the same
     yellow, that line and the shadow it throws are what make it solid. */
  function bakeSlab(v) {
    var t = makeCanvas(WALL_W, LANE), c = t.ctx, r = mulberry32(7110 + v), i;
    paper(c, 0, 0, WALL_W, LANE, P.paper, P.paperMark, v * 5, false);
    if (v === 1) { c.fillStyle = rgba(P.paperShade, 0.5); c.fillRect(19, 0, 1, LANE); }
    rising(c, WALL_W, LANE - 50, LANE - 8, r, P.stain, P.stainEdge, 0.62, 0.6);
    /* NO lit edge and no shaded one: two strips down the sides turned
       each half of the wall into a cabinet door. It is one flat wall. */
    for (i = 0; i < 5; i++) { c.fillStyle = rgba(P.edge, 0.34 - i * 0.06); c.fillRect(0, i, WALL_W, 1); }
    c.fillStyle = P.base;   c.fillRect(0, LANE - 8, WALL_W, 8);
    c.fillStyle = P.baseHi; c.fillRect(0, LANE - 8, WALL_W, 1);
    c.fillStyle = P.baseLo; c.fillRect(0, LANE - 1, WALL_W, 1);
    c.fillStyle = P.edge;   c.fillRect(0, 0, 1, LANE); c.fillRect(WALL_W - 1, 0, 1, LANE);
    return t;
  }

  /* the fog that hangs in front: ten parts in a hundred of yellow in the
     middle of the screen, thickening toward both edges */
  function bakeFog() {
    var t = makeCanvas(VW, VH), c = t.ctx;
    for (var x = 0; x < VW; x++) {
      var k = Math.abs(x - VW / 2) / (VW / 2);
      c.fillStyle = rgba(P.fog, 0.07 + 0.25 * Math.pow(k, 2.4));
      c.fillRect(x, 0, 1, VH);
    }
    /* the tubes' sick green over everything, very faintly, and a slight
       vignette: 8px cells, darkest in the corners */
    c.fillStyle = rgba(P.cast, 0.055);
    c.fillRect(0, 0, VW, VH);
    for (var gy = 0; gy < VH; gy += 6) {
      for (var gx = 0; gx < VW; gx += 6) {
        var dx = (gx + 3 - VW / 2) / (VW / 2), dy = (gy + 3 - VH / 2) / (VH / 2);
        var v = Math.max(0, Math.sqrt(dx * dx + dy * dy) - 0.72);
        if (v > 0) { c.fillStyle = rgba(P.vignette, Math.min(0.20, v * 0.34)); c.fillRect(gx, gy, 6, 6); }
      }
    }
    return t;
  }

  /* THE ONE GOOD PANEL'S LIGHT, for a room that holds an object: a cone
     from a panel's width at the lid to four times that at the carpet,
     and the pool it makes on the pile. */
  var CONE_W = 176;
  function bakeCone() {
    var t = makeCanvas(CONE_W, LANE), c = t.ctx;
    for (var r = 0; r < LANE; r++) {
      var hw = 22 + r * 0.29;
      c.fillStyle = 'rgba(240,250,184,0.15)';
      c.fillRect(Math.round(CONE_W / 2 - hw), r, Math.round(hw * 2), 1);
      c.fillStyle = 'rgba(240,250,184,0.15)';
      c.fillRect(Math.round(CONE_W / 2 - hw * 0.72), r, Math.round(hw * 1.44), 1);
    }
    return t;
  }
  function bakePool() {
    var t = makeCanvas(CONE_W, 16), c = t.ctx;
    for (var r = 0; r < 16; r++) {
      var hw = Math.round((CONE_W / 2 - 2) * Math.sqrt(1 - Math.pow(r / 16, 2)));
      c.fillStyle = 'rgba(240,250,184,' + (0.30 - r * 0.012).toFixed(3) + ')';
      c.fillRect(CONE_W / 2 - hw, r, hw * 2, 1);
      c.fillStyle = 'rgba(240,250,184,0.14)';
      c.fillRect(CONE_W / 2 - Math.round(hw * 0.6), r, Math.round(hw * 1.2), 1);
    }
    return t;
  }

  /* WHERE THE PLACE GIVES OUT, past the twelfth wall. Two tiles the full
     height of the screen: the rift itself, and 64px of it arriving in
     vertical slices, a slice at a time - the same wrongness the thing
     upstairs had, the other way round. */
  var EDGE_W = 64, VOID_W = 96;
  var SLICES = [];          /* the edge's slices as [dx, w], for the clip below */

  /* THE RIFT ITSELF, THROUGH THE HOLES. Past the last wall what shows is
     not a picture of the Land of the Lost but the Land of the Lost: its
     own backdrop, lid and floor, drawn by js/lost.js through a clip made
     of the edge's slices and everything beyond them, with the run's own
     ledger - so its shafts, its streams of specks and its churning edges
     are already exactly where they will be on the frame the engine swaps
     the module, and the way out is a fall and not a pop. `band` is which
     of the three draws is asking. If 7-5 is not there (a harness stub),
     the baked stand-in is used. */
  function riftBand(ctx, e, y, h, band, x0) {
    var L7 = (typeof Lost !== 'undefined' && Lost.tiles && Lost.tiles.voidT && !Lost.STUB) ? Lost : null;
    var i, x;
    if (!L7) {
      ctx.drawImage(T.edge.canvas, 0, y, EDGE_W, h, e - EDGE_W, y, EDGE_W, h);
      for (x = Math.min(e, x0 === undefined ? e : x0); x < VW; x += VOID_W) ctx.drawImage(T.rift.canvas, 0, y, VOID_W, h, x, y, VOID_W, h);
      return;
    }
    ctx.save();
    ctx.beginPath();
    for (i = 0; i < SLICES.length; i++) ctx.rect(e - EDGE_W + SLICES[i][0], y, SLICES[i][1], h);
    var from = x0 === undefined ? e : x0;
    ctx.rect(from, y, VW - from + 8, h);
    ctx.clip();
    try {
      if (band === 0) L7.drawBackdrop(ctx, seen.scroll, null, seen.run);
      else if (band === 1) L7.drawCeiling(ctx, seen.scroll);
      else L7.drawFloor(ctx, seen.scroll);
    } catch (err) {
      ctx.fillStyle = P.void0; ctx.fillRect(e - EDGE_W, y, VW, h);
    }
    ctx.restore();
  }
  function bakeVoid() {
    var t = makeCanvas(VOID_W, VH), c = t.ctx, r = mulberry32(7120), y;
    for (y = 0; y < VH; y++) {
      var k = Math.abs(y - VH * 0.55) / (VH * 0.55);
      c.fillStyle = mix(P.void1, P.void0, clamp(k, 0, 1));
      c.fillRect(0, y, VOID_W, 1);
    }
    for (y = 0; y < 26; y++) {
      c.fillStyle = r() < 0.3 ? P.voidStar : P.void2;
      c.fillRect((r() * VOID_W) | 0, (r() * VH) | 0, 1, 1);
    }
    return t;
  }
  function bakeEdge() {
    var t = makeCanvas(EDGE_W, VH), c = t.ctx, r = mulberry32(7121), x = 0;
    SLICES.length = 0;
    while (x < EDGE_W) {
      var w = 1 + ((r() * 5) | 0);
      if (r() < Math.pow(x / EDGE_W, 0.8)) {
        c.drawImage(T.rift.canvas, x, 0, w, VH, x, 0, w, VH);
        SLICES.push([x, w]);
      }
      x += w;
    }
    return t;
  }

  /* ----------------------------------------------- the three objects

     Each is drawn from a little table of rows, with a dark line round it:
     in a room that is one colour, an object needs an edge before it
     needs a glow. */
  /* (their looks are 7-5's, by the owner's note of 2026-11-22: the puff a
     knobbly crooked curl, the coffee the Kitchen's can glass with ice and
     no straw, the inhaler red) */
  function bakePuff() {
    /* a cheese puff lying on the carpet: a knobbly dog-legged curl, 18x10 */
    var t = makeCanvas(20, 12), c = t.ctx;
    var rows = [[12, 4], [10, 7], [8, 10], [2, 15], [0, 14], [0, 12], [1, 9], [3, 5]];
    Lab.rowsOutline(c, rows, 1, 2, P.puffLine);
    Lab.rowsFill(c, rows, 1, 2, P.puff);
    c.fillStyle = P.puffHi;
    c.fillRect(13, 2, 3, 1); c.fillRect(11, 3, 2, 1); c.fillRect(16, 3, 1, 1); c.fillRect(4, 5, 3, 1); c.fillRect(2, 6, 2, 1);
    c.fillRect(9, 6, 1, 1);
    c.fillStyle = P.puffLo;
    c.fillRect(12, 6, 4, 1); c.fillRect(3, 9, 6, 1); c.fillRect(9, 8, 3, 1); c.fillRect(6, 7, 1, 1); c.fillRect(13, 4, 1, 1);
    c.fillStyle = P.puffDust;
    c.fillRect(15, 4, 1, 1); c.fillRect(10, 5, 1, 1); c.fillRect(4, 7, 1, 1); c.fillRect(8, 8, 1, 1);
    return t;
  }
  function bakeCoffee() {
    /* a full glass of iced coffee, 14 wide and 20 tall: the Kitchen's
       straight can glass (a shoulder under the rim, a thick clear base),
       milk going down into the coffee, the ice not melted, and no straw */
    var t = makeCanvas(16, 26), c = t.ctx, y;
    var body = [P.cream, P.cream, P.cream, P.coffeeHi, P.coffeeHi, P.coffeeHi, P.coffee,
                P.coffee, P.coffee, P.coffee, P.coffee, P.coffeeLo, P.coffeeLo, P.coffeeLo];
    c.fillStyle = P.glassLine; c.fillRect(2, 6, 12, 1); c.fillRect(1, 7, 14, 19);
    c.fillStyle = P.glass;     c.fillRect(2, 8, 12, 17);
    c.fillStyle = '#ffffff';   c.fillRect(2, 7, 12, 1);
    c.fillStyle = P.iceLo;     c.fillRect(3, 8, 10, 1);
    for (y = 0; y < 14; y++) {
      c.fillStyle = body[y];
      c.fillRect(3, 9 + y, 10, 1);
    }
    c.fillStyle = P.ice;     c.fillRect(3, 23, 10, 1);
    c.fillStyle = P.iceLo;   c.fillRect(8, 23, 5, 1); c.fillRect(3, 24, 10, 1);
    c.fillStyle = P.iceLo;   c.fillRect(4, 9, 4, 4); c.fillRect(9, 10, 3, 4);
    c.fillStyle = P.ice;     c.fillRect(4, 9, 3, 3); c.fillRect(9, 10, 2, 3);
    c.fillStyle = '#ffffff'; c.fillRect(3, 14, 1, 7); c.fillRect(5, 10, 1, 1); c.fillRect(10, 11, 1, 1);
    return t;
  }
  function bakeInhaler() {
    /* a red inhaler standing on its mouthpiece: the silver canister up
       out of the boot, 13x19 */
    var t = makeCanvas(16, 20), c = t.ctx;
    c.fillStyle = P.inhalerLine;
    c.fillRect(4, 0, 6, 8); c.fillRect(2, 7, 10, 12); c.fillRect(2, 12, 13, 7);
    c.fillStyle = P.canister;   c.fillRect(5, 1, 4, 7);
    c.fillStyle = '#ffffff';    c.fillRect(6, 1, 1, 6);
    c.fillStyle = P.canisterLo; c.fillRect(8, 1, 1, 7);
    c.fillStyle = P.inhaler;    c.fillRect(3, 8, 8, 10); c.fillRect(3, 13, 11, 5);
    c.fillStyle = P.inhalerHi;  c.fillRect(4, 9, 1, 8);
    c.fillStyle = P.inhalerLo;  c.fillRect(9, 8, 2, 5); c.fillRect(3, 17, 11, 1);
    c.fillStyle = P.inhalerMouth; c.fillRect(11, 14, 2, 3);
    return t;
  }

  function build() {
    if (T.mid) return;
    T.paper = makeCanvas(48, 64);
    paper(T.paper.ctx, 0, 0, 48, 64, P.paper, P.paperMark, 0, false);
    T.mid = bakeMid();
    T.far = bakeFar();
    T.lid = bakeLid();
    T.bloom = bakeBloom();
    T.unlit = bakeUnlit();
    T.carpet = bakeCarpet();
    T.slab = [bakeSlab(0), bakeSlab(1)];
    T.fog = bakeFog();
    T.cone = bakeCone();
    T.pool = bakePool();
    T.rift = bakeVoid();
    T.edge = bakeEdge();
    T.plain = makeCanvas(24, CEIL);
    lidTiles(T.plain.ctx, 0, 24, mulberry32(7130));
    T.panelOn = makeCanvas(PANEL_W + 2, CEIL);
    T.panelOff = makeCanvas(PANEL_W + 2, CEIL);
    panelArt(T.panelOn.ctx, 1, true);
    panelArt(T.panelOff.ctx, 1, false);
    T.puff = bakePuff();
    T.coffee = bakeCoffee();
    T.inhaler = bakeInhaler();
  }

  /* ============================================================ state */

  /* The stay's notebook, on 7-5's ledger. Every field a number or a
     boolean. `n` walls made, `pc` the last made wall's doorway centre (so
     the next is never out of reach of one that moved), `pw` its world x,
     `s0` the pace on arrival and `gain` the points since,
     `passed` the walls really passed and `exit` the number of the wall
     the stay will end on, `ph` 0 lit / 1 warning / 2 dark / 3 re-striking, `at` the wall number
     the phase belongs to, `next` the wall the next blackout comes at,
     `k` how dark it is (0..1) and `dip` the warning's dimness, for the
     draws. */
  function st(L) {
    var H = L.hum;
    /* A SECOND AND A THIRD STAY (7-5's warpAgain / warpMax). 7-5 marks the
       notebook `done` on the frame it takes the way back, and the first
       wall made after that opens a clean one: the same twelve walls, the
       same rule, the same three objects, its own dice. `visit` counts the
       stays, and `toldLights` is carried so the rule is spoken once a run.
       The walls that came back with us to the rift are drawn from their
       own fields and never ask this notebook anything. */
    var visit = 1, toldLights = false;
    if (H && H.done) { visit = (H.visit || 1) + 1; toldLights = !!H.told; H = null; }
    if (!H) {
      /* two of walls 5, 6, 7 go dark: which one is spared is the stay's
         only dice besides the moves themselves */
      H = L.hum = { n: 0, pc: -1, pw: 0, t: 0, bed: 0, ph: 0, pt: 0, at: 0, next: 2,
                    spare: 5 + randInt(0, 2), k: 0, dip: 0, sweep: -1, did: false,
                    darkT: DARK, told: toldLights, in: false, out: false, tick: 0, passed: 0, exit: 0, s0: 0, gain: 0,
                    visit: visit, done: false };
      TALLY.stays++;
    }
    return H;
  }

  /* wall numbers run 1..12 in a stay; the harness's endless stay runs
     the same twelve round and round */
  function beat(n) { return ((n - 1) % STAY) + 1; }
  function goesDark(H, n) {
    var b = beat(n);
    return b === 2 || b === 9 || b === 10 || ((b === 5 || b === 6 || b === 7) && b !== H.spare);
  }
  function nextDark(H, n) {
    for (var m = n + 1; m < n + 14; m++) if (goesDark(H, m)) return m;
    return n + 12;
  }
  function rung(n) { var b = beat(n); return b < 5 ? 0 : b < 9 ? 1 : 2; }
  function holds(n) { var b = beat(n); return b === 4 ? 1 : b === 8 ? 2 : b === 11 ? 3 : 0; }

  function wallNo(obs, n) {
    for (var i = 0; i < obs.length; i++) {
      var o = obs[i];
      if (o.type === 'pillar' && o.hum && o.n === n && !o.gone) return o;
    }
    return null;
  }

  /* ====================================================== generation */

  /* A wall. `n` is its number in the stay, `v` which of the two slabs it
     is drawn from, `mv` whether the dark has moved its doorway (for the
     tally and the harness; nothing draws it), `pay` what it is worth.
     The engine's gapY wanders from the last one IT made, which knows
     nothing of a doorway that has moved since, so the centre is held
     within KEEP of where the last doorway really is. */
  function makePillar(x, gapY, gapH, run) {
    var L = run.ledger, H = st(L);
    var n = ++H.n;
    gapH = Math.round(gapH);
    var c = gapY + gapH / 2;
    if (H.pc >= 0) c = clamp(c, H.pc - KEEP, H.pc + KEEP);
    gapY = Math.round(clamp(c - gapH / 2, CEIL + 34, FLOOR - 34 - gapH));
    var ob = { type: 'pillar', hum: true, x: x, w: WALL_W, gapY: gapY, gapH: gapH, scored: false,
               n: n, v: hash(n * 13 + 5) & 1, mv: false, oy: 0, oh: 0, cnt: false, past: 0 };
    TALLY.walls++;
    /* THE ROOM THIS WALL CLOSES may be one of the three that hold an
       object: it stands in the middle of the room, on a ceiling-tile
       line so the one good panel can sit square over it. */
    var kind = n > 1 ? holds(n - 1) : 0;
    if (kind) {
      var a = H.pw - run.scroll + WALL_W;                 /* the room's near wall, far face */
      var wx = Math.round((run.scroll + (a + x) / 2) / 24) * 24;
      var ox = wx - run.scroll;
      run.born.push(makeObject(kind, ox, ox - a, x - ox));
    }
    H.pc = gapY + gapH / 2;
    H.pw = run.scroll + x;
    return ob;
  }

  /* One of the three. The puff and the coffee are 'drop's, because the
     heat and the spin are things the engine takes off a drop; the inhaler
     is a 'boon', which is what a spare life is. None of them ever moves.
     `ra` and `rb` are how far the room runs behind and ahead of it, for
     the draws that dim the room round it; `near` is its glow, 0..1. */
  function makeObject(kind, x, ra, rb) {
    TALLY.objects++;
    if (kind === 3) {
      return { type: 'boon', hum: true, kind: 3, x: x, y: FLOOR - 16, w: 16, dx: 0, dy: 0, taken: false,
               name: 'INHALER', burst: [P.lifePale, P.lifeJade, P.canister, P.inhalerHi],
               ra: ra, rb: rb, near: 0 };
    }
    return { type: 'drop', hum: true, kind: kind, x: x, y: FLOOR - 10, vy: 0, w: 18, broken: 0,
             spicy: kind === 1, whirl: kind === 2, spin: 0, spinRate: 0,
             burst: kind === 1 ? [P.puff, P.puffHi, P.puffDust] : [P.cream, P.ice, P.coffee],
             /* the room's gift glow is the engine's now (giftGlow), but down
                here a gift is dark until he is near and then lit by
                drawObject, in the same colours: the engine is told to leave it */
             noGlow: true,
             ra: ra, rb: rb, near: 0 };
  }

  /* ============================================================ steps */

  function nearer(ob, dt, run) {
    var want = (Math.abs(ob.x - run.px) < NEAR) ? 1 : 0;
    ob.near = approach(ob.near, want, dt * 3.2);
  }

  /* The puff and the coffee stand where they were put. Clone-safe: it
     writes one number on the drop it was handed, and never lands. */
  function stepDrop(ob, dt, obstacles, run) {
    nearer(ob, dt, run);
    return false;
  }
  function stepBoon(ob, dt, obstacles, run) {
    if (ob.hum && !ob.taken) nearer(ob, dt, run);
  }

  /* THE DOORWAY MOVES, a fifth of a second into the dark. `A` is the
     wall the doodad is passing and B the next one: the room's way out.
     Everything here is the fairness list in the header, as arithmetic. */
  function doMove(obs, run, H, A) {
    var B = wallNo(obs, A.n + 1);
    if (!B || B.scored || B.auraK !== undefined) { TALLY.held++; return; }
    var front = run.px + (run.hr || 11);
    var dist = B.x - front - run.speed * Math.max(0, H.darkT - H.pt);
    var room = Math.min(RUNG[rung(A.n)][1], (dist / Math.max(60, run.speed) - REACT) * PER_SEC);
    if (room < MIN_MOVE) { TALLY.held++; return; }
    var least = Math.min(RUNG[rung(A.n)][0], room * 0.85);
    var h = B.gapH, h0 = h;
    if (chance(RUNG[rung(A.n)][2])) {
      h = h0 + (chance(0.5) ? 12 : -12);
      if (h < MIN_GAP) h = h0 + 12;
      if (h > 112) h = h0 - 12;
    }
    var c0 = B.gapY + B.gapH / 2, line = A.gapY + A.gapH / 2;
    var lo = Math.max(CEIL + STUB + h / 2, line - KEEP), hi = Math.min(FLOOR - STUB - h / 2, line + KEEP);
    var upLo = Math.max(lo, c0 - room), upHi = Math.min(hi, c0 - least);
    var dnLo = Math.max(lo, c0 + least), dnHi = Math.min(hi, c0 + room);
    var up = upHi >= upLo, dn = dnHi >= dnLo;
    if (!up && !dn) { TALLY.held++; return; }
    var goUp = up && (!dn || chance(0.5));
    var c = goUp ? rand(upLo, upHi) : rand(dnLo, dnHi);
    B.oy = B.gapY; B.oh = B.gapH;      /* where it was: see papered() */
    B.gapH = h;
    B.gapY = Math.round(c - h / 2);
    B.mv = true;
    c = B.gapY + h / 2;
    TALLY.moved++;
    TALLY.shiftSum += Math.abs(c - c0);
    if (h !== h0) TALLY.resized++;
    /* and the wall after it, which nobody has seen yet, is kept within
       reach of where this one now is */
    var C = wallNo(obs, A.n + 2);
    if (C && C.auraK === undefined) {
      var cc = clamp(C.gapY + C.gapH / 2, c - KEEP, c + KEEP);
      C.gapY = Math.round(clamp(cc - C.gapH / 2, CEIL + 34, FLOOR - 34 - C.gapH));
      if (H.n === C.n) H.pc = C.gapY + C.gapH / 2;
    } else if (H.n === B.n) {
      H.pc = c;
    }
  }

  /* WHICH WALL IS THE LAST ONE. The engine ends the stay on the twelfth
     wall PASSED, and a spare life spent in here takes a wall out of the
     world unpassed - so the last wall is not always number twelve. Every
     frame: count the walls that have really been passed, and the wall
     that will make twelve is the way out. It carries the caption, the
     walls beyond it pay like anybody's, and the world ends behind it. */
  function countWalls(obs, H) {
    var i, j, o;
    for (i = 0; i < obs.length; i++) {
      o = obs[i];
      if (o.type === 'pillar' && o.hum && o.scored && !o.cnt) { o.cnt = true; H.passed++; }
    }
    if (DEV.endless) return;
    var left = STAY - H.passed;
    for (i = 0; i < obs.length; i++) {
      o = obs[i];
      if (o.type !== 'pillar' || !o.hum || o.scored || o.gone) continue;
      var rank = 1;
      for (j = 0; j < obs.length; j++) {
        var q = obs[j];
        if (q.type === 'pillar' && q.hum && !q.scored && !q.gone && q.n < o.n) rank++;
      }
      o.past = Math.max(0, rank - left);
      if (rank === left) { H.exit = o.n; o.payNote = 'CLOCKED OUT +10'; }
      else if (o.payNote) o.payNote = '';
    }
  }

  function stepWorld(dt, obs, run) {
    var L = run.ledger, H = st(L);
    if (!H.in) {
      /* ARRIVAL. Whatever 7-5 was doing to him stops at the door: down
         is down here. The banner goes up with the bed under it, so the
         arrival has the hum and not the warning beep. */
      H.in = true;
      H.s0 = run.score;
      delete L.phys;
      L.drift = 0; L.jetVy = 0;
      L.warn = H.visit === 2 ? 'enter2' : H.visit >= 3 ? 'enter3' : 'enter';
      L.cry = 'hum.bed';
      H.bed = 0.5;
    }
    H.t += dt;
    var front = run.px + (run.hr || 11);

    /* THE WAY OUT: the last wall, on the frame the engine scores it
       (this step runs after the walk that scored it and before the swap) */
    if (!H.out && !DEV.endless) {
      var Z = wallNo(obs, H.exit);
      if (Z && Z.scored) {
        H.out = true;
        /* THE STAY'S GAIN, final on this frame, for 7-5 to take off the
           score it paces its program by. `run` is a frame old here: it has
           not yet seen this last wall (1, or 2 hot) nor the 10 below. */
        H.gain = run.score - H.s0 + (run.hot ? 2 : 1) + 10;
        L.pay = (L.pay || 0) + 10;
        if (H.visit === 1) L.deed = 'hum-clocked-out';      /* the deed is for finding the way out, once */
        L.humOut = true;
        TALLY.clockedOut++;
      }
    }
    countWalls(obs, H);
    if (!H.out) H.gain = run.score - H.s0;

    if (H.ph === 0) {
      var A = wallNo(obs, H.next);
      if (A) {
        var d = A.x - front;
        if (A.scored || d < LEAD + 12) {
          /* too late to warn for a full second: this one does not happen */
          H.next = nextDark(H, H.next);
          TALLY.skipped++;
        } else if (d <= LEAD + run.speed * TELE) {
          if (run.grace || run.under || run.speed > TOO_FAST) {
            H.next = nextDark(H, H.next);
            TALLY.skipped++;
          } else {
            H.ph = 1; H.pt = 0; H.at = A.n;
            L.cry = 'hum.sag';
            if (!H.told) { H.told = true; L.warn = 'lights'; }
          }
        }
      } else if (H.n > H.next + 2) {
        H.next = nextDark(H, H.next);         /* a save took the wall away */
      }
    } else {
      H.pt += dt;
      var W = wallNo(obs, H.at);
      if (H.ph === 1) {
        /* the warning: two dips, each a band of dead panels crossing the
           lid from right to left */
        var u = H.pt / TELE;
        var s1 = (u - 0.10) / 0.22, s2 = (u - 0.52) / 0.22;
        var s = (s1 >= 0 && s1 <= 1) ? s1 : (s2 >= 0 && s2 <= 1) ? s2 : -1;
        H.sweep = s;
        H.dip = s < 0 ? 0 : 0.34 * Math.sin(s * Math.PI);
        if (!W || W.scored) { H.ph = 0; H.dip = 0; H.sweep = -1; H.next = nextDark(H, H.at); TALLY.skipped++; }
        else if (W.x - front <= LEAD || H.pt > TELE + 0.8) {
          H.ph = 2; H.pt = 0; H.did = false; H.dip = 0; H.sweep = -1;
          H.darkT = Math.min(DARK, DARK_REACH / Math.max(60, run.speed));
          H.k = 1;
          L.cry = 'hum.off';
          TALLY.blackouts++;
        }
      } else if (H.ph === 2) {
        H.k = 1;
        if (!H.did && H.pt >= Math.min(MOVE_AT, H.darkT * 0.5)) {
          H.did = true;
          if (W && !run.grace) doMove(obs, run, H, W); else TALLY.held++;
        }
        if (H.pt >= H.darkT) { H.ph = 3; H.pt = 0; L.cry = 'hum.on'; }
      } else {
        /* the tubes re-strike: light, a dip, light */
        var q = H.pt / RELIGHT;
        H.k = (q > 0.35 && q < 0.7) ? 0.55 : 0;
        if (q >= 1) { H.ph = 0; H.k = 0; H.next = nextDark(H, H.at); }
      }
    }

    /* the bed of the place, struck again every half second while the
       lights are on - and the sick tube's ballast, now and then */
    H.bed -= dt;
    if (H.ph !== 2) {
      if (H.bed <= 0 && !L.cry) { L.cry = (!DEV.endless && H.passed >= STAY - 1) ? 'hum.bedLow' : 'hum.bed'; H.bed = 0.5; }
      var f = Math.floor(H.t * 12);
      if (f !== H.tick) {
        H.tick = f;
        if (sickOff(f) && !sickOff(f - 1) && !L.cry && hash(f) % 3 === 0) L.cry = 'hum.tick';
      }
    }
  }

  /* Outside play the room is never left dark: a run that ends in a
     blackout ends with the lights coming back on over it. */
  function stepScreen(dt, state, run) {
    if (state === 'play' || !run || !run.ledger) return;
    var H = run.ledger.hum;
    if (!H) return;
    H.k = approach(H.k, 0, dt * 2.5);
    H.dip = 0; H.sweep = -1;
  }

  /* ============================================================ drawing */

  /* the sick tube is off for a twelfth of a second at a time, in fits */
  function sickOff(f) { return hash(f * 7 + 3) % 5 < 2 && hash((f >> 3) + 11) % 3 !== 0; }

  function note() { return seen.run && seen.run.ledger ? seen.run.ledger.hum : null; }

  /* where the place stops: the screen x past the twelfth wall, or a
     number off the right of the screen while that wall is not about */
  function edgeX() {
    var H = note();
    if (DEV.endless || !seen.obs || !H || !H.exit) return 9999;
    var Z = wallNo(seen.obs, H.exit);
    return Z ? Math.round(Z.x) + WALL_W + 44 : 9999;
  }

  /* the object on the list, if one is, for the room it dims */
  function objectOn() {
    if (!seen.obs) return null;
    for (var i = 0; i < seen.obs.length; i++) {
      var o = seen.obs[i];
      if (o.hum && o.kind && !o.gone && !o.taken && !(o.broken > 0) && o.type !== 'pillar') return o;
    }
    return null;
  }

  function drawBackdrop(ctx, scroll, obstacles, run) {
    seen.obs = obstacles || null; seen.run = run || null; seen.scroll = scroll; seen.live = true;
    tileX(ctx, T.far.canvas, scroll * 0.25, CEIL);
    tileX(ctx, T.mid.canvas, scroll * 0.5, CEIL);
    tileX(ctx, T.bloom.canvas, scroll, CEIL);
    var o = objectOn();
    if (o) {
      /* THE ROOM AN OBJECT STANDS IN has one good panel and no others:
         the room is dim from wall to wall, and the light comes down in
         one cone, on the thing */
      var ox = Math.round(o.x), a = Math.round(o.x - o.ra), b = Math.round(o.x + o.rb);
      Tint.rect(ctx, a, CEIL, b - a, LANE, P.dimRoom, 6);
      ctx.drawImage(T.cone.canvas, ox - CONE_W / 2, CEIL);
    }
    var e = edgeX();
    if (e < VW + EDGE_W) {
      riftBand(ctx, e, CEIL, LANE, 0);
      seen.obs = obstacles || null; seen.run = run || null;
    }
  }

  function drawCeiling(ctx, scroll) {
    tileX(ctx, T.lid.canvas, scroll, 0);
    var H = note(), i, px, o = objectOn();
    var ra = o ? o.x - o.ra - PANEL_W : 0, rb = o ? o.x + o.rb : 0;
    var first = Math.floor(scroll / PANEL_BEAT);
    var off = -wrap(scroll, PANEL_BEAT);
    var sick = H ? sickOff(Math.floor(H.t * 12)) : false;
    var sick2 = H ? sickOff(Math.floor(H.t * 12) + 977) : false;
    for (i = 0; i < 7; i++) {
      var idx = wrap(first + i, 10);
      if (PANEL_DEAD[idx]) continue;
      px = Math.round(off + i * PANEL_BEAT + PANEL_X);
      var out = PANEL_SICK[idx] && (idx === 4 ? sick : sick2);
      /* the warning's band of dead panels, crossing right to left */
      if (H && H.sweep >= 0) {
        var at = VW + 60 - H.sweep * (VW + 120);
        if (Math.abs(px + PANEL_W / 2 - at) < 90) out = true;
      }
      /* and no panel but the one good one lights a room with an object in it */
      if (o && px > ra && px < rb) out = true;
      if (out) {
        /* a dead tube throws no pool: the wall under it loses its glow */
        ctx.drawImage(T.panelOff.canvas, px - 1, 0);
        ctx.drawImage(T.unlit.canvas, px - 30, CEIL);
      }
    }
    if (o) {
      /* the room with an object in it: plain tile from wall to wall, and
         one panel, square over the thing */
      var a = Math.round(o.x - o.ra), b = Math.round(o.x + o.rb);
      var g0 = a - wrap(a + scroll, 24);
      for (px = g0; px < b; px += 24) {
        var cut = Math.max(0, a - px), w = Math.min(24, b - px) - cut;
        if (w > 0) ctx.drawImage(T.plain.canvas, cut, 0, w, CEIL, px + cut, 0, w, CEIL);
      }
      ctx.drawImage(T.panelOn.canvas, Math.round(o.x) - 24 + 1, 0);
    }
    var e = edgeX();
    if (e < VW + EDGE_W) {
      riftBand(ctx, e, 0, CEIL, 1);
    }
  }

  function drawFloor(ctx, scroll) {
    tileX(ctx, T.carpet.canvas, scroll, FLOOR);
    var o = objectOn(), h = VH - FLOOR;
    if (o) {
      var a = Math.round(o.x - o.ra), b = Math.round(o.x + o.rb);
      Tint.rect(ctx, a, FLOOR, b - a, h, P.dimRoom, 6);
      ctx.drawImage(T.pool.canvas, Math.round(o.x) - CONE_W / 2, FLOOR);
    }
    /* the light of the room beyond, lying on the carpet just past each wall */
    if (seen.obs) {
      for (var w = 0; w < seen.obs.length; w++) {
        var q = seen.obs[w];
        if (q.type !== 'pillar' || !q.hum || q.past > 0 || q.x > VW || q.x < -60) continue;
        Tint.rect(ctx, Math.round(q.x) + WALL_W, FLOOR, 22, 2, P.sill, 4);
        Tint.rect(ctx, Math.round(q.x) + WALL_W, FLOOR + 2, 14, 2, P.sill, 2);
      }
    }
    var e = edgeX();
    if (e < VW + EDGE_W) {
      /* THE CARPET LETS GO: the last 36px of it sag off the baseboard in
         steps, the rift showing over each, and past that there is no
         floor to draw. (The kill line does not sag: the doodad is through
         the twelfth wall, and gone, before he is over any of this.) */
      var x0 = e - 36, i;
      riftBand(ctx, e, FLOOR, h, 2, x0);
      for (i = 0; i < 6; i++) {
        var sx = x0 + i * 6, drop = Math.round((i + 1) * (i + 1) * 0.55);
        ctx.drawImage(T.carpet.canvas, wrap(sx + scroll, FLOOR_W - 6) | 0, 0, 6, h - drop, sx, FLOOR + drop, 6, h - drop);
      }
    }
  }

  /* A WALL AND ITS DOORWAY. The slab above the doorway and the slab
     below it, read off the live gapY/gapH - ONE flat wall of the room's
     own paper with a hole in it, a baseboard at its foot; a plain strip
     of door-frame trim at the head and the sill of the opening, no door
     and no panel; the next room's light lying on the sill;
     and a shadow down the wall behind, which is the thing that lifts it
     off a room the same colour. The opening is exactly gapY..gapY+gapH,
     as the boxes are. */
  function drawPillar(ctx, ob) {
    var x = Math.round(ob.x);
    if (x > VW + 8 || x + WALL_W + 8 < 0) return;
    var top = ob.gapY, bot = ob.gapY + ob.gapH, tile = T.slab[ob.v ? 1 : 0].canvas;
    var th = top - CEIL, bh = FLOOR - bot;
    /* the shadow falls on this place's wallpaper: not on the rift past
       the edge, and not once the wall is standing in 7-5 (`seen.live` is
       only true between this module's own backdrop and its overlay) */
    if (seen.live && x + WALL_W + 11 < edgeX() - EDGE_W / 2) {
      Tint.rect(ctx, x + WALL_W, CEIL, 5, th, P.edge, 6);
      Tint.rect(ctx, x + WALL_W + 5, CEIL, 6, th, P.edge, 3);
      Tint.rect(ctx, x + WALL_W, bot, 5, bh, P.edge, 6);
      Tint.rect(ctx, x + WALL_W + 5, bot, 6, bh, P.edge, 3);
      /* and a hairline down the room's wall behind the opening: the two
         slabs are one wall, and this is where it passes behind the hole */
      Tint.rect(ctx, x + WALL_W, top, 1, ob.gapH, P.edge, 2);
    }
    if (th > 0) {
      ctx.drawImage(tile, 0, 0, WALL_W, th, x, CEIL, WALL_W, th);
      /* the head of the door frame: a plain strip of trim, no more */
      var fh = Math.min(4, th);
      ctx.fillStyle = P.trim;   ctx.fillRect(x + 1, top - fh, WALL_W - 2, fh);
      ctx.fillStyle = P.trimLo; ctx.fillRect(x + 1, top - fh, WALL_W - 2, 1);
      ctx.fillStyle = P.edge;   ctx.fillRect(x, top - 1, WALL_W, 1);
    }
    if (bh > 0) {
      ctx.drawImage(tile, 0, bot - CEIL, WALL_W, bh, x, bot, WALL_W, bh);
      /* and its sill, with the next room's light lying on it */
      var sh = Math.min(4, bh);
      ctx.fillStyle = P.trim;   ctx.fillRect(x + 1, bot, WALL_W - 2, sh);
      ctx.fillStyle = P.trimLo; ctx.fillRect(x + 1, bot + sh - 1, WALL_W - 2, 1);
      ctx.fillStyle = P.edge;   ctx.fillRect(x, bot, WALL_W, 1);
      ctx.fillStyle = P.sill;   ctx.fillRect(x + 1, bot + 1, WALL_W - 2, Math.min(2, Math.max(1, sh - 2)));
    }
    /* A WALL THAT IS NOT ALL HERE: the ones standing past the edge, and
       so the ones 7-5 inherits. 5px slices of it are the rift's own
       compacted junk instead of paper, more with each wall further out -
       the trick of the thing upstairs that wasn't loaded in, reversed. */
    if (ob.past > 0) unloaded(ctx, ob, x, th, bot, bh);
    if (ob.oh > 0) {
      papered(ctx, x, ob, CEIL + 5, top - 5);
      papered(ctx, x, ob, bot + 5, FLOOR - 9);
    }
  }

  function unloaded(ctx, ob, x, th, bot, bh) {
    var junk = (typeof Lost !== 'undefined' && Lost.tiles && Lost.tiles.col) ? Lost.tiles.col[ob.n % 3] : null;
    var cv = junk ? junk.canvas : null, jh = cv ? cv.height : 0, k = Math.min(3, ob.past + 1), i;
    for (i = 0; i < 7; i++) {
      if (hash(ob.n * 31 + i * 7) % 4 >= k) continue;
      var sx = i * 5, sw = Math.min(5, WALL_W - sx);
      if (cv && jh > 0) {
        if (th > 0) ctx.drawImage(cv, sx, 0, sw, Math.min(th, jh), x + sx, CEIL, sw, Math.min(th, jh));
        if (bh > 0) ctx.drawImage(cv, sx, Math.max(0, jh - bh), sw, Math.min(bh, jh), x + sx, bot, sw, Math.min(bh, jh));
      } else {
        ctx.fillStyle = P.void1;
        if (th > 0) ctx.fillRect(x + sx, CEIL, sw, th);
        if (bh > 0) ctx.fillRect(x + sx, bot, sw, bh);
      }
    }
  }

  /* WHERE THE DOORWAY WAS. A wall whose doorway has moved keeps the old
     one, papered over: a hairline seam across the wall above and below it and
     paper a shade cleaner between, as if it had been closed up years ago. It is wall
     now and is drawn only where there is wall (the two solid runs, less
     the frame and the baseboard), so it can never be taken for a way
     through. Nothing ever points at it. */
  function papered(ctx, x, ob, a, b) {
    var y0 = Math.max(ob.oy, a), y1 = Math.min(ob.oy + ob.oh, b);
    if (y1 - y0 < 3) return;
    Tint.rect(ctx, x + 1, y0, WALL_W - 2, y1 - y0, P.paperLit, 3);
    if (y0 === ob.oy) Tint.rect(ctx, x + 1, y0, WALL_W - 2, 1, P.edge, 4);
    if (y1 === ob.oy + ob.oh) Tint.rect(ctx, x + 1, y1 - 1, WALL_W - 2, 1, P.edge, 4);
  }

  /* One of the three objects, standing on the carpet. No glow at all
     until the doodad is near; then the glow every bay gives that gift -
     the heat's orange, the spin's violet, the spare life's jade. */
  var GLOW = [null,
              ['rgba(255,214,120,', 'rgba(255,138,30,', 'rgba(184,77,18,0)'],
              ['rgba(214,170,255,', 'rgba(150,84,230,', 'rgba(70,30,140,0)'],
              ['rgba(147,216,189,', 'rgba(95,174,154,', 'rgba(47,107,98,0)']];
  function drawObject(ctx, ob) {
    var x = Math.round(ob.x + (ob.dx || 0)), y = Math.round(ob.y + (ob.dy || 0));
    if (x > VW + 30 || x < -30) return;
    var k = ob.near || 0;
    if (k > 0.02) {
      var pulse = 0.85 + 0.15 * Math.sin((ob.age || 0) * 3.1);
      var r = Math.round(14 + 12 * k * pulse), c = GLOW[ob.kind] || GLOW[3];
      var g = ctx.createRadialGradient(x, y - 2, 1, x, y - 2, r);
      g.addColorStop(0, c[0] + (0.75 * k * pulse).toFixed(3) + ')');
      g.addColorStop(0.6, c[1] + (0.32 * k * pulse).toFixed(3) + ')');
      g.addColorStop(1, c[2]);
      ctx.fillStyle = g;
      ctx.fillRect(x - r, Math.max(CEIL, y - 2 - r), r * 2, r * 2);
    }
    if (ob.kind === 1) ctx.drawImage(T.puff.canvas, x - 10, y - 2);
    else if (ob.kind === 2) ctx.drawImage(T.coffee.canvas, x - 8, y - 16);
    else {
      /* the inhaler stands on a ruck in the carpet, 6px up: the one
         object that matters is the one that can be reached with room to
         spare (its box tops out 28px over the floor) */
      if (!ob.held) {
        var gy = Math.round(ob.y) + 10;
        ctx.fillStyle = P.carpetLo; ctx.fillRect(Math.round(ob.x) - 13, gy + 4, 26, 2);
        ctx.fillStyle = P.carpet;   ctx.fillRect(Math.round(ob.x) - 11, gy + 2, 22, 2);
        ctx.fillStyle = P.nap;      ctx.fillRect(Math.round(ob.x) - 8, gy, 16, 2);
        ctx.fillStyle = P.carpetHi; ctx.fillRect(Math.round(ob.x) - 8, gy + 1, 16, 1);
      }
      ctx.drawImage(T.inhaler.canvas, x - 8, y - 10);
    }
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'boon' && ob.hum && !ob.taken) drawObject(ctx, ob);
  }
  function drawDrop(ctx, ob) { if (ob.hum) drawObject(ctx, ob); }
  function drawDropSpot(ctx, ob) {}
  function drawDropSplat(ctx, ob) {}

  /* the fog, in front of the walls and under the doodad */
  function drawOverlay(ctx, obstacles, run) {
    seen.live = false;
    /* ...but not over the rift: the fog is this place's, and stops where it does */
    var e = Math.min(VW, edgeX() - 24);
    if (e > 0) ctx.drawImage(T.fog.canvas, 0, 0, e, VH, 0, 0, e, VH);
  }

  /* THE DARK, laid over the whole room last. Not quite black, so the
     screen never reads as a dropped frame; then what a room of dead
     tubes still shows: the tubes' own afterglow along the lid, and the
     lit lips of the doorway the doodad is in or coming to. Lips and not
     a rectangle: a line down the open side of a doorway would read as
     something in the way. */
  function postBg(ctx, run, state) {
    var H = run && run.ledger ? run.ledger.hum : null;
    if (!H) return;
    var a = ctx.globalAlpha;
    if (H.dip > 0.01) {
      ctx.globalAlpha = a * H.dip;
      ctx.fillStyle = P.dark;
      ctx.fillRect(0, 0, VW, VH);
    }
    if (H.k > 0.01) {
      ctx.globalAlpha = a * 0.96 * H.k;
      ctx.fillStyle = P.dark;
      ctx.fillRect(-8, -8, VW + 16, VH + 16);
      ctx.globalAlpha = a * H.k;
      var off = -wrap(seen.scroll, PANEL_BEAT), first = Math.floor(seen.scroll / PANEL_BEAT), i;
      ctx.fillStyle = P.afterglow;
      for (i = 0; i < 7; i++) {
        if (PANEL_DEAD[wrap(first + i, 10)]) continue;
        var px = Math.round(off + i * PANEL_BEAT + PANEL_X);
        /* the afterglow goes out tube by tube, left to right, as the dark runs */
        if (H.ph === 2 && px + PANEL_W / 2 < VW * (H.pt / H.darkT) * 1.15 - 30) continue;
        ctx.fillRect(px + 3, 7, PANEL_W - 6, 2);
        ctx.fillRect(px + 3, 14, PANEL_W - 6, 2);
      }
      var W = nearestAhead(run);
      if (W) lips(ctx, W, a * H.k);
    }
    ctx.globalAlpha = a;
    /* PEPPER SEES IT COMING: during the warning, a faint `?` in the
       doorway that is about to stop being true */
    if (H.ph === 1 && seen.obs && watchful()) {
      var B = wallNo(seen.obs, H.at + 1);
      if (B && B.x < VW - 8 && Math.floor(H.pt * 6) % 2 === 0) {
        Font.draw(ctx, '?', Math.round(B.x) + WALL_W / 2, Math.round(B.gapY + B.gapH / 2) - 3,
                  { scale: 1, colour: P.edge, align: 'center' });
      }
    }
  }

  function watchful() {
    try {
      return typeof Game !== 'undefined' && typeof Doodads !== 'undefined' &&
             !!Doodads.get(Game.selection.doodad).watch;
    } catch (e) { return false; }
  }

  function nearestAhead(run) {
    if (!seen.obs) return null;
    var best = null, back = (run.px || 116) - (run.hr || 11);
    for (var i = 0; i < seen.obs.length; i++) {
      var o = seen.obs[i];
      if (o.type !== 'pillar' || !o.hum || o.gone) continue;
      if (o.x + WALL_W < back) continue;
      if (!best || o.x < best.x) best = o;
    }
    return best;
  }

  function lips(ctx, ob, alpha) {
    var x = Math.round(ob.x), top = ob.gapY, bot = ob.gapY + ob.gapH, i;
    ctx.fillStyle = P.lit;
    ctx.globalAlpha = alpha;
    ctx.fillRect(x, top - 1, WALL_W, 1);
    ctx.fillRect(x, bot, WALL_W, 1);
    for (i = 0; i < 4; i++) {
      ctx.globalAlpha = alpha * (0.8 - i * 0.2);
      ctx.fillRect(x, top - 4 - i * 3, 1, 3);
      ctx.fillRect(x + WALL_W - 1, top - 4 - i * 3, 1, 3);
      ctx.fillRect(x, bot + 1 + i * 3, 1, 3);
      ctx.fillRect(x + WALL_W - 1, bot + 1 + i * 3, 1, 3);
    }
    ctx.globalAlpha = alpha * 0.35;
    ctx.fillRect(x, top - 3, WALL_W, 2);
    ctx.fillRect(x, bot + 1, WALL_W, 2);
  }

  /* and the doodad in the dark: still there, dim. `source-atop` paints
     only where this layer already has paint, which is the doodad. */
  function postChars(ctx, run, state) {
    var H = run && run.ledger ? run.ledger.hum : null;
    if (!H || !(H.k > 0.01)) return;
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    /* halfway through, for a twentieth of a second, even he is gone */
    var gone = H.ph === 2 && H.pt > H.darkT * 0.5 && H.pt < H.darkT * 0.5 + 0.05;
    ctx.globalAlpha = (gone ? 0.94 : 0.42) * H.k;
    ctx.fillStyle = P.dark;
    ctx.fillRect(-8, -8, VW + 16, VH + 16);
    ctx.restore();
  }

  /* ---------------------------------------------------------- boxes */

  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      /* two plain boxes, the wall above the doorway and the wall below:
         there are no caps here, a doorway is cut flush */
      var th = ob.gapY - CEIL, by = ob.gapY + ob.gapH;
      if (th > 0) out.push([ob.x, CEIL, ob.w, th]);
      if (FLOOR - by > 0) out.push([ob.x, by, ob.w, FLOOR - by]);
    } else if (ob.type === 'drop') {
      if (!(ob.broken > 0)) out.push([ob.x - 9, ob.y - 12, 18, 22]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 8, ob.y + ob.dy - 12, 16, 22]);
    }
    return out;
  }

  /* ---------------------------------------------------- the harness */

  function tally() {
    var o = {};
    for (var k in TALLY) o[k] = TALLY[k];
    o.meanShift = TALLY.moved ? Math.round(TALLY.shiftSum / TALLY.moved) : 0;
    return o;
  }
  /* For the harness only. `Hum.force('endless')`: a stay with no last
     wall, the same twelve beats round and round, so the place itself can
     be measured; 'fair' and 'scale' sweep the fairness numbers. Nothing
     in the game calls this. */
  function force(what, a, b) {
    if (what === 'endless') DEV.endless = true;
    if (what === 'normal') DEV.endless = false;
    if (what === 'fair') { REACT = a; PER_SEC = b; }
    if (what === 'scale') { for (var i = 0; i < 3; i++) { RUNG[i][0] = RUNG0[i][0] * a; RUNG[i][1] = RUNG0[i][1] * a; } KEEP = b || KEEP; }
  }

  /* ========================================================= exports */
  return {
    P: P, FX: FX, WARN: WARN, tiles: T,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: true, STAY: STAY, STAY_WORD: 'WALLS',
    DROP_GRAV: 0, SPLAT_TIME: 0.1,
    WARP_FLASH: WARP_FLASH, WARP_CRY_IN: WARP_CRY_IN, WARP_CRY_OUT: WARP_CRY_OUT,
    /* what the HUD counts down, and the engine's own voice in here: no
       chirp on the flap, and a wall passed makes only the ballast's dull
       tick - nothing in this place is glad you came (the engine's sfx()) */
    STAY_WORD: 'WALLS',
    SFX_MAP: { flap: '', score: 'hum.tick', scoreHot: 'hum.tick' },
    build: build,
    drawBackdrop: drawBackdrop, drawCeiling: drawCeiling, drawFloor: drawFloor,
    drawObstacle: drawObstacle, drawDrop: drawDrop, drawDropSpot: drawDropSpot,
    drawDropSplat: drawDropSplat, drawOverlay: drawOverlay, postBg: postBg, postChars: postChars,
    makePillar: makePillar, rectsFor: rectsFor,
    stepDrop: stepDrop, stepBoon: stepBoon, stepWorld: stepWorld, stepScreen: stepScreen,
    tally: tally, force: force
  };
})();
