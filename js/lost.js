/* ------------------------------------------------------------------
   Land of Doodads - THE LAND OF THE LOST (7-5), the finale of THE LAB
   and of the whole house.

   Behind the dresser the room has no back wall. This is where every
   lost thing in the house has been falling to: a deep purple nowhere of
   single socks, lids with no tubs, remotes, odd mittens and keys,
   drifting each on its own heading, with shafts of light coming through
   from the world we left. There is no room here, so there is no LED and
   no rule of colour: the Lab's rule is gone, and that should be felt.

   THE RULE HERE IS THE LIGHT'S OTHER ONE. The shafts always shine from
   UP - and up is not a direction, it is a phase. When the shafts swing
   round to shine from underneath, everything loose falls the other way,
   the doodad included (THE TURN). The engine gives a bay its hand on
   his gravity (run.ledger.phys, g < 0 turns him over); everything that
   is loose in here reads the same schedule, so the junk, the dust, the
   forecast and the doodad all turn on the same frame.

   WHAT KILLS: the columns of compacted junk; BOTH edges (rows 0..24 and
   242..270 are churning drifts with pale teeth of forks and hanger
   hooks); and loose junk IN THE LANE - full size, with a bright lit
   rim. WHAT DOES NOT: everything behind (dim, smaller, slower), the
   shafts of light, the dust, the soft lint that passes the lens.

   THE PROGRAM (by pace; the phase's name is written in the dust of the
   widest shaft):
     ADRIFT            0   plain gravity; junk comes off the edge that is up
     THE TURN          6   a turn every 13..16 s
     EVERY WHICH WAY  12   junk also comes in from the right (fast,
                           through the gap ahead) and from BEHIND (slow),
                           each behind a chevron at the edge
     LOW TIDE         20   turns every 9 s; between them gravity may ease
                           to 0.6 for a while and the shafts go pale
     THE SPIRAL       30   the gaps lean toward up while they are far off;
                           a turn may be answered 3 s later by its echo
     LOST AND FOUND   40   and every 40 after: ten seconds of all of it
                           with the shafts strobing the Lab's LED colours
                           (the room calling us back), then four seconds
                           of perfect stillness and one gift held in a shaft

   THE WAY DOWN. Between planks 10 and 20 (and again thirty-odd planks
   after each way back, three times a run at most), a mass of junk
   stands alone that "isn't loaded in": slices of it keep swapping to
   flat yellow wallpaper. It is the door to THE HUM (js/hum.js), a warp
   exactly as the Whiteboard's funnel is. Gravity is always put back to
   normal before it can be reached, and there are three seconds without
   a turn after the fall back out. The Hum's own walls come back with us
   for a moment and are drawn and boxed by the Hum (ob.hum).

   Clone-safety (Pepper): stepDrop rolls only the game's dice, writes
   only the drop it is handed and counts on run.ledger.lostC, and reads
   gravity off the schedule on run.ledger.lost through the drop's own
   clock - so a forecast bends at a turn that has been announced.
   No draw advances a clock: the backdrop runs off run.ledger.lost.vis,
   which stepScreen steps.
------------------------------------------------------------------ */
'use strict';

var Lost = (function () {

  var L = Lab.P;
  var CEIL = Lab.CEIL, FLOOR = Lab.FLOOR;      /* 24, 242 */
  var LANE = FLOOR - CEIL, MIDY = (CEIL + FLOOR) / 2;
  var wrap = Lab.wrap, hash = Lab.hash, glow = Lab.glow;

  /* This bay's own pigments. The junk's true colours are GP, below: here
     is the nowhere they are lost in. */
  var P = {
    void0: L.rift0, void1: L.rift1, void2: L.rift2, void3: L.rift3,
    haze: L.haze, beam: L.beam, beamCold: '#c8f0ff',
    deep: '#170b28',            /* the dark every unlit side falls to */
    core: '#3a2458',            /* a column's dark core */
    rim: '#d9c8ff',             /* the pale lilac rim that keeps a column out of the purple */
    rimDim: '#8a6cc8',
    tooth: '#ece4f6', toothShade: '#9d8fb8',
    cable: '#15101c', cableLit: '#6a6a80',
    bucket: '#ff8a1e', bucketLit: '#ffb45a', bucketDark: '#b3560c',
    shade: '#e9dfc3', shadeLit: '#fff6dc', shadeDark: '#a8997a', shadeTrim: '#7a5a3a',
    brolly: '#1f9aa8', brollyAlt: '#147480', brollyRib: '#dff6f8',
    paper: '#cdb24a', paperLit: '#d9c366', lamp: '#fff7c2',
    lifeJade: '#5fae9a', lifePale: '#93d8bd',
    chevron: '#ffe9b0', chevronHot: '#ff8a5a',
    sil: '#0b0516', silRim: '#2a1648',
    outline: '#0b0516'
  };

  /* The neutral effect palette the engine paints its particles from:
     dust that is lilac in the dark and warm in the light, and a heat
     the colour of a cheese puff. */
  var FX = {
    motes: '#6a4aa0', motesHi: '#ffe9b0',
    puff: '#b79ae6', puffHi: '#efe4ff',
    ground: '#7d5cc0', groundHi: '#d9c8ff',
    splat: '#a88be0', splatHi: '#f4ecff',
    hot: '#ff5a1e', hotMid: '#ff9a3c', hotHi: '#ffe08a', heat: '#ff5a1e', heatEdge: '#8a1f3c',
    glowCore: '255,224,138', glowEdge: '255,90,30'
  };

  /* The heads-ups: two lines, 26 characters at most. The engine says the
     edges (first flap), the junk (score 4) and the mass (a funnel ahead);
     the program says the rest the first time each comes. */
  var WARN = {
    ceil:   ['▲ THE DRIFTS ▼',           'BOTH EDGES END THE RUN'],
    drop:   ['▼ LOST THINGS ▼',          'THEY FALL TOWARD DOWN'],
    turn:   ['▲ THE TURN ▲',             'UP IS DOWN'],
    every:  ['◀ EVERY WHICH WAY ▶',      'MIND THE CHEVRONS'],
    tide:   ['LOW TIDE',                  'HARDLY ANY DOWN AT ALL'],
    spiral: ['THE SPIRAL',                'THE GAPS LEAN TOWARD UP'],
    found:  ['★ LOST AND FOUND ★',       'THE ROOM IS CALLING']
  };
  /* the mass's two lines are NOT in WARN: the engine would print them across
     the middle of the screen, over the mass and the doodad. The bay writes
     them itself in the bottom third (drawFront) while the mass is coming. */
  var WARP_SAYS = ['THAT ONE ISN\'T LOADED IN', 'FLY INTO IT. OR DON\'T'];

  var PREVIEW = {
    back: P.void1, backAlt: P.void2, seam: P.void0,
    beam: '#6b4a9a', beamDark: P.core, beamLight: P.rim,
    ground: P.void2, groundDark: P.deep, groundHi: P.tooth,
    spike: P.tooth, spikeHi: '#ffffff', air: P.beam, gloom: P.void0
  };

  var END_MIN = Lab.END_MIN;
  var CEIL_KILLS = true;
  var BOON_NAME = 'INHALER';
  var GOLD_NAME = 'THE OTHER SOCK';
  var DROP_GRAV = 150, SPLAT_TIME = 0.6;

  /* THE TUNE (js/levels.js reads Lost.TUNE). The hardest bay in the game
     by design, 1.15 Dishwashers - but both edges kill, so the gaps never
     go under 84, and the spacing stays wide: a turn needs room. */
  var TUNE = {
    speedStart: 116, speedMax: 182, speedRamp: 0.85,   /* the Dishwasher's pace, a breath slower at the top */
    gapStart: 106, gapMin: 84, gapRamp: 0.31,          /* two killing edges: never under 84 */
    spacingStart: 232, spacingMin: 190, spacingRamp: 0.44,   /* 190 leaves a window for a fair turn (see okNow) */
    gapDrift: 50,                                      /* a touch calmer than the Kitchen's 52..54: the gaps also lean */
    spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,      /* no spikes: the hazard slot is the turn */
    dropScore: 4,                                      /* junk from 4, before the first turn at 6 */
    dropEvery: 2.5, dropEveryMin: 1.0,  dropEveryRamp: 0.03,     /* slow tumblers stay in the lane longer than the Kitchen's cutlery, so fewer of them */
    dropAheadMin: 110, dropAheadMax: 230,              /* well ahead: it has to be seen against the dark */
    dropFallMin: 6, dropFallMax: 30,
    spicyChance: 0.055,                                /* the HOT PUFF */
    sourChance: 0.045,                                 /* HALF A PUFF */
    whirlChance: 0.05,                                 /* the ICED COFFEE (the spin: columns bounce) */
    boonChance: 0.034, boonGap: 9,                     /* the INHALER: a little kinder than the Kitchen's .032/10 */
    lateScore: 30,                                     /* run.late = THE SPIRAL */
    warpAt: 10, warpSpan: 10, warpStay: 12, warpAlways: true,  /* the Hum, every run, planks 10..20, 12 walls */
    warpAgain: 30, warpMax: 3                          /* and again thirty-odd planks after the way back: three stays a run at most (his number) */
  };

  var T = {};                       /* baked tiles and sprites */
  var view = { run: null, obs: null, force: null };

  /* ====================================================== small tools */
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function hexRGB(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixRGB(a, b, k) {
    return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)];
  }
  function css(c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
  function mix(a, b, k) { return css(mixRGB(hexRGB(a), hexRGB(b), k)); }
  function smooth(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }

  /* ====================================================== THE JUNK

     Every lost thing is a little pixel map, drawn once the right way up
     in its true colours. build() turns each through sixteen frames (a
     3x3 majority sample per pixel, so a thin thing keeps its line) and
     then LIGHTS every frame twice - from above and from below - putting
     the thing's own colour, brightened, on the edge that faces the light
     and the dark on the far one. So a sock tumbling in the lane is lit
     from the same side in every frame, and when the light goes round at
     a turn every thing in the picture changes sides with it. */
  var GP = {
    w: '#f4f2ec', W: '#c9c6d6', k: '#2a2636', K: '#4a465c', g: '#8d93a0', G: '#b9bfca',
    r: '#e3262e', R: '#9c1820', o: '#ff8a1e', O: '#c85f10', y: '#ffd21f', Y: '#c9961a',
    n: '#1fae4b', N: '#147a36', b: '#1e63d6', B: '#153f96', c: '#5ad0e6', C: '#2a8ea6',
    p: '#ff6fae', P: '#7b3fc4', v: '#b48cf0', t: '#c99a5b', T: '#8a5a2e', s: '#f0dcae',
    S: '#aeb6c2', m: '#d03aa0', e: '#d9d4c8', l: '#9fd43a', x: '#6b3a1e', i: '#dff2fa'
  };

  var SOCK = [
    '..aaaa.....',
    '..abba.....',
    '..aaaa.....',
    '..aaaa.....',
    '..abba.....',
    '..aaaa.....',
    '..aaaa.....',
    '..abba.....',
    '..aaaaa....',
    '..aaaaaaa..',
    '..abbaaaaa.',
    '..aaaaaacc.',
    '...aaaaacc.',
    '....aaaac..'];
  var MAPS = {
    mitten: ['...rrrr....', '..rrrrrr...', '..rrrrrr.r.', '..rrrrrrrr.', '..rrrrrrrr.', '..rrrrrrr..',
             '..rrrrrr...', '..rrrrrr...', '..wwwwww...', '..wRwRwR...', '..wwwwww...'],
    remote: ['.KKKKK.', 'KgggggK', 'KgrgggK', 'KgggggK', 'KgkgkgK', 'KgggggK', 'KgkgkgK', 'KgggggK', 'KgkgkgK',
             'KgggggK', 'KggbggK', 'KgbgbgK', 'KggbggK', 'KgggggK', 'KgggggK', 'KgggggK', '.KKKKK.'],
    key:    ['.yyy.', 'y...y', 'y...y', 'y...y', '.yyy.', '..y..', '..y..', '..y..', '..y..', '..yy.', '..y..', '..yy.', '..y..'],
    shoe:   ['.....bbbb.......', '....bbbbbb......', '....bbwbbbb.....', '...bbbwbbbbbb...', '..bbbbbwbbbbbbb.',
             '.bbbbbbbbbbbbbbb', '.bbbbbbbbbbbbbbb', 'wwwwwwwwwwwwwwww', '.KKKKKKKKKKKKKK.'],
    umbrella: ['..K..', '..K..', '.nnn.', '.nNn.', '.nnn.', '.nNn.', '.nnn.', '.nNn.', '.nnn.', '.nNn.', '.nnn.', '.nNn.',
               '.nnn.', '.nNn.', '..n..', '..K..', '..K..', '..K..', '..K.K', '..K.K', '..KKK'],
    book:   ['ppppppppppppp', 'pmmmmmmmmmmmp', 'pmwwwwwwwwmmp', 'pmmmmmmmmmmmp', 'pmmwwwwwmmmmp', 'pmmmmmmmmmmmp',
             'pmmmmmmmmmmmp', 'pppppppppppwp', 'wwwwwwwwwwwwp'],
    flipflop: ['..ccc..', '.ccccc.', 'ccckccc', 'cckckcc', 'ckcccKc', 'ccccccc', 'ccccccc', '.ccccc.', '.ccccc.',
               '.ccccc.', '.ccccc.', 'ccccccc', 'ccccccc', '.ccccc.', '..ccc..'],
    pencap: ['.b.', 'bbb', 'bbb', 'bbb', 'bbb', 'bBb', 'bb.', 'b..'],
    hairtie: ['..ppp..', '.p...p.', 'p.....p', 'p.....p', 'p.....p', '.p...p.', '..ppp..'],
    retainer: ['.cccccccc.', 'cccccccccc', 'cciiiccccc', 'cccccccccc', 'CCCCCCCCCC', 'cccccccccc', '.cccccccc.'],
    jigsaw: ['...oo.....', '...oo.....', 'oooooooo..', 'oooooooo..', 'oooooooooo', 'oooooooooo', 'oooooooo..', 'oooooooo..',
             'ooo..ooo..', 'ooo..ooo..'],
    glove:  ['..y.y.y....', '..y.y.y.y..', '..y.y.y.y..', '..y.y.y.y..', '..yyyyyyy..', 'y.yyyyyyy..', 'yyyyyyyyy..',
             '.yyyyyyyy..', '..yyyyyy...', '..YYYYYY...', '..yyyyyy...'],
    /* the cameos: one of each, from the bays behind us */
    ketchup: ['..ww...', '..ww...', '.wwww..', '.rrrr..', 'rrrrrr.', 'rrrrrr.', 'rwwwwr.', 'rwwwwr.', 'rrrrrr.',
              'rrrrrr.', 'rrrrrr.', 'rrrrrr.', 'rRRRRr.', '.rrrr..'],
    kernel: ['..ss.s.', '.sswss.', 'sswwsss', '.sswsYs', 'ssssss.', '.sYss..', '..ss...'],
    partycup: ['wwwwwwwww', 'rrrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '.rRrrrrr.', '.rrrrrrr.', '.rrrrrrr.', '..rrrrr..',
               '..rrrrr..', '..rRRRr..'],
    mug:    ['kkkkkkk...', 'kKKKKKkkk.', 'kKKKKKk.k.', 'kKKKKKk.k.', 'kKKKKKk.k.', 'kKKKKKkkk.', 'kKKKKKk...', '.kkkkk....'],
    magnet: ['.rrrrrrr.', 'rrrrrrrrr', 'rrr...rrr', 'rrr...rrr', 'rrr...rrr', 'rrr...rrr', 'SSS...SSS', 'SSS...SSS'],
    potlid: ['......kk......', '.....kkkk.....', '...rrrrrrrr...', '.rrrrrrrrrrrr.', 'rrrrwwrrrrrrrr', 'RRRRRRRRRRRRRR'],
    apple:  ['....T....', '...nT....', '.rrr.rrr.', 'rrrrrrrrr', 'rwrrrrrrr', 'rwrrrrrrr', 'rrrrrrrrr', 'rrrrrrrrR', '.rrrrrRR.', '..rr.rr..'],
    egg:    ['..www..', '.wwwww.', '.wwwww.', 'wwwwwww', 'wwwwwww', 'wwwwwwW', 'wwwwwWW', '.wwwWW.', '..WWW..'],
    hanger: ['.......ww......', '......w..w.....', '.........w.....', '........w......', '.......w.......', '.....wwwww.....',
             '...ww.....ww...', '.ww.........ww.', 'wwwwwwwwwwwwwww'],
    ball:   ['....g....', '....g....', '....g....', '....g....', '....g....', '....g....', '...SSS...', '..SwSSS..', '..SSSSg..', '..SSSgg..', '...ggg...'],
    marble: ['.ccc.', 'cwcbc', 'ccbcc', 'cbccC', '.cCC.'],
    /* the far ones, tiny already */
    chair:  ['a............', 'a............', 'a............', 'a............', 'a............', 'a............', 'a............',
             'aaaaaaaaaaa..', 'aaaaaaaaaaa..', 'a.........a..', 'a.........a..', 'a.........a..', 'a.........a..', 'a.........a..', 'a.........a..'],
    mattress: ['.aaaaaaaaaaaaaaaaaaaaaaaa.', 'aaaaaaaaaaaaaaaaaaaaaaaaaa', 'aabaabaabaabaabaabaabaabaa', 'aaaaaaaaaaaaaaaaaaaaaaaaaa',
               'aabaabaabaabaabaabaabaabaa', 'aaaaaaaaaaaaaaaaaaaaaaaaaa', 'aaaaaaaaaaaaaaaaaaaaaaaaaa', '.aaaaaaaaaaaaaaaaaaaaaaaa.'],
    door:   ['aaaaaaaaaaa', 'abbbbabbbba', 'abbbbabbbba', 'abbbbabbbba', 'abbbbabbbba', 'abbbbabbbba', 'abbbbabbbba', 'aaaaaaaaaaa',
             'aaaaaaaaaaa', 'aaaaaaaawaa', 'aaaaaaaaaaa', 'abbbbabbbba', 'abbbbabbbba', 'abbbbabbbba', 'abbbbabbbba', 'abbbbabbbba',
             'abbbbabbbba', 'abbbbabbbba', 'abbbbabbbba', 'aaaaaaaaaaa'],
    mop:    ['...a...', '...a...', '...a...', '...a...', '...a...', '...a...', '...a...', '...a...', '...a...', '...a...', '...a...',
             '...a...', '...a...', '...a...', '...a...', '...a...', '...a...', '...a...', '..bbb..', '.bbbbb.', 'bcbcbcb', 'bcbcbcb',
             'bcbcbcb', 'bcbcbcb', 'b.b.b.b'],
    /* the gifts */
    /* (their looks are the owner's note of 2026-11-22: a cheese puff is a
       knobbly crooked curl and not an oval, the coffee is the Kitchen's can
       glass with ice and no straw, the inhaler is red) */
    puff:   ['..........oooo..', '.ooo....ooyyooo.', 'oyyoooooodyoooro', 'oyoroooooodoooo.', 'oooodooyooooo...',
             '.ooooorooodo....', '..odoooooo......', '....ooo.........'],
    half:   ['.oooo.....', 'oyyooos..s', 'oyodooss..', 'oooooooss.', '.odooos...', '..oooo....'],
    coffee: ['.wwwwwwww.', 'iggggggggi', 'igwwcgwwgi', 'iwwccwwcci', 'ihccmmccmi', 'ihmmmmmmxi', 'ihmxmmmxxi', 'ihxmmxxxxi',
             'ihxxxmxxxi', 'ihxxxxxxTi', 'ixxxxxxTTi', 'ixxxTxTTTi', 'ixTTTTTTTi', 'iTTTTTTTTi', 'iLLLLLDDDi', 'iiiiiiiiii'],
    inhaler: ['...SSSS....', '...SwSg....', '...SwSg....', '...SwSg....', '..rrrrrr...', '..rhrrRr...', '..rhrrRr...',
              '..rhrrRr...', '..rhrrRr...', '..rhrrrrrrr', '..rhrrrrKKr', '..rrrrrrKKr', '..RRRRRRRRR']
  };
  var SOCK_PALS = [
    { a: '#f4f2ec', b: '#e3262e', c: '#e3262e' },     /* white, red bands */
    { a: '#1e63d6', b: '#ffd21f', c: '#ffd21f' },     /* blue and yellow */
    { a: '#ff6fae', b: '#f4f2ec', c: '#d03aa0' },     /* pink */
    { a: '#1fae4b', b: '#2a2636', c: '#147a36' },     /* green, dark dots */
    { a: '#8d93a0', b: '#b9bfca', c: '#4a465c' }      /* the grey one everyone has */
  ];
  var GOLD_PAL = { a: '#ffd21f', b: '#fff3b0', c: '#c9961a' };
  var FAR_PAL = { a: '#6a48b0', b: '#4a2f86', c: '#8a66d0', w: '#9a7ae0' };

  function fromMap(rows, pal) {
    var w = 0, y, x;
    for (y = 0; y < rows.length; y++) w = Math.max(w, rows[y].length);
    var cv = makeCanvas(w, rows.length);
    for (y = 0; y < rows.length; y++) for (x = 0; x < rows[y].length; x++) {
      var ch = rows[y].charAt(x);
      if (ch === '.' || ch === ' ') continue;
      dot(cv.ctx, x, y, (pal && pal[ch]) || GP[ch] || '#ff00ff');
    }
    return cv;
  }
  /* the round things are plotted, not typed */
  function discMap(r, paint) {
    var d = r * 2 + 1, cv = makeCanvas(d, d), x, y;
    for (y = 0; y < d; y++) for (x = 0; x < d; x++) {
      var dx = x - r, dy = y - r, q = Math.sqrt(dx * dx + dy * dy), col = paint(dx, dy, q);
      if (col) dot(cv.ctx, x, y, col);
    }
    return cv;
  }
  function lidSprite() {       /* a tub's lid, no tub: pale blue, a raised rim, a tab */
    var cv = discMap(6, function (dx, dy, q) {
      if (q > 6.4) return null;
      if (q > 5.2) return '#3a86d8';
      if (q > 3.9 && q < 4.7) return '#8ec4f4';
      return (dx < -1 && dy < -1 && q < 3.4) ? '#eaf6ff' : '#5aa4ee';
    });
    rect(cv.ctx, 11, 5, 2, 3, '#3a86d8');
    return cv;
  }
  function bladeSprite() {     /* the Construction's saw, still */
    return discMap(7, function (dx, dy, q) {
      var a = Math.atan2(dy, dx), tooth = wrap(a, TAU / 10) < TAU / 20;
      if (q > (tooth ? 7.4 : 5.9)) return null;
      if (q < 1.3) return '#2a2636';
      if (q < 3) return '#8d93a0';
      return tooth && q > 5.5 ? '#e4e8ee' : '#b9bfca';
    });
  }
  function wheelSprite() {     /* a bicycle wheel, far off */
    return discMap(8, function (dx, dy, q) {
      if (q > 8.4) return null;
      if (q > 6.9) return FAR_PAL.a;
      if (q < 1.2) return FAR_PAL.c;
      var a = wrap(Math.atan2(dy, dx), TAU / 6);
      return (a < 0.16 || a > TAU / 6 - 0.16) ? FAR_PAL.b : null;
    });
  }

  var TURN_N = 16;
  function turnFrame(spin) { return Math.round(wrap(spin, TAU) / (TAU / TURN_N)) % TURN_N; }

  /* one sprite turned through TURN_N frames: D is the square cell, and
     each frame a D*D list of packed colours (0 = nothing there) */
  function turnRaw(src, scale, N, ss) {
    N = N || TURN_N; ss = ss || 3;
    var sw = src.w, sh = src.h, sd = src.ctx.getImageData(0, 0, sw, sh).data;
    var D = Math.ceil(Math.sqrt(sw * sw + sh * sh) * scale) + 2;
    if (D % 2) D++;
    var frames = [], f, x, y, i, j;
    for (f = 0; f < N; f++) {
      var a = f * TAU / N, ca = Math.cos(a), sa = Math.sin(a);
      var out = new Int32Array(D * D);
      for (y = 0; y < D; y++) for (x = 0; x < D; x++) {
        var votes = {}, best = 0, bestN = 0, solid = 0;
        for (j = 0; j < ss; j++) for (i = 0; i < ss; i++) {
          var dx = (x + (i + 0.5) / ss - D / 2) / scale, dy = (y + (j + 0.5) / ss - D / 2) / scale;
          var sx = Math.floor(dx * ca + dy * sa + sw / 2), sy = Math.floor(-dx * sa + dy * ca + sh / 2);
          if (sx < 0 || sy < 0 || sx >= sw || sy >= sh) continue;
          var o = (sy * sw + sx) * 4;
          if (sd[o + 3] < 128) continue;
          var key = (sd[o] << 16) | (sd[o + 1] << 8) | sd[o + 2] | 0x1000000;
          solid++;
          votes[key] = (votes[key] || 0) + 1;
          if (votes[key] > bestN) { bestN = votes[key]; best = key; }
        }
        if (solid * 2 > ss * ss) out[y * D + x] = best;
      }
      frames.push(out);
    }
    return { D: D, N: N, frames: frames };
  }

  /* HOW A THING IS LIT, by where it is. `to` is what its unlit colour
     falls toward, `base` how far; `lit` is [toward, how far] for the edge
     that faces the light; `shade` how far the far edge falls. The lane's
     junk is the only junk with a bright warm rim - that rim is what says
     "this one is in your way". */
  var MODES = {
    /* in the lane: all but full colour, and a hard near-white line all round */
    lane:  { to: '#170b28', base: 0.04, lit: ['#ffffff', 0.45], shade: 0.36, halo: [[255, 250, 236], [226, 214, 255]] },
    gift:  { to: '#170b28', base: 0.0,  lit: ['#ffffff', 0.40], shade: 0.30 },
    /* behind the lane, out of the light: never more than half as bright */
    mid:   { to: '#24103f', base: 0.70, lit: ['#24103f', 0.46], shade: 0.84 },
    /* behind the lane, IN a shaft: colour lives only in the light */
    shine: { to: '#24103f', base: 0.18, lit: ['#fff3d0', 0.40], shade: 0.50 },
    far:   { to: '#24103f', base: 0.45, lit: ['#b48cf0', 0.30], shade: 0.66 },
    big:   { to: '#2a1450', base: 0.62, lit: ['#8a66d0', 0.40], shade: 0.80 },         /* the nearest of the harmless: more of its own colour than the small things keep */
    /* (one more step toward the void, 2026-11-21: with the lethal junk smaller, nothing harmless may out-shout it) */
    bigShine: { to: '#2a1450', base: 0.58, lit: ['#fff3d0', 0.20], shade: 0.70 },     /* a step behind the lane's own junk, always */
    pile:  { to: '#170b28', base: 0.24, lit: ['#ffffff', 0.16], shade: 0.60 },
    edge:  { to: '#170b28', base: 0.66, lit: ['#170b28', 0.42], shade: 0.86 }
  };

  /* a sheet: TURN_N frames across, two rows - lit from above, from below */
  function litSheet(raw, mode) {
    var D = raw.D, NF = raw.N, M = MODES[mode], to = hexRGB(M.to), lt = hexRGB(M.lit[0]);
    var cv = makeCanvas(D * NF, D * 2), img = cv.ctx.createImageData(D * NF, D * 2), d = img.data;
    for (var row = 0; row < 2; row++) {
      var up = row === 0 ? -1 : 1;                 /* which way the light is, in y */
      for (var f = 0; f < NF; f++) {
        var fr = raw.frames[f];
        for (var y = 0; y < D; y++) for (var x = 0; x < D; x++) {
          var v = fr[y * D + x];
          if (!v) continue;
          var col = [(v >> 16) & 255, (v >> 8) & 255, v & 255], c;
          var yl = y + up, ys = y - up;
          var toLight = yl < 0 || yl >= D || !fr[yl * D + x];
          var toDark = ys < 0 || ys >= D || !fr[ys * D + x];
          if (toLight) c = mixRGB(col, lt, M.lit[1]);
          else if (toDark) c = mixRGB(col, to, M.shade);
          else c = mixRGB(col, to, M.base);
          var o = ((row * D + y) * D * NF + f * D + x) * 4;
          d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
        }
        /* the halo: a thing in the lane wears one pixel of light all
           round - warm on the side the shaft strikes, lilac on the rest -
           and nothing behind the lane does. It is how you tell them apart. */
        if (M.halo) for (y = 0; y < D; y++) for (x = 0; x < D; x++) {
          if (fr[y * D + x]) continue;
          var n = (x > 0 && fr[y * D + x - 1]) || (x < D - 1 && fr[y * D + x + 1]) ||
                  (y > 0 && fr[(y - 1) * D + x]) || (y < D - 1 && fr[(y + 1) * D + x]);
          if (!n) continue;
          var ya = y - up, faces = ya >= 0 && ya < D && fr[ya * D + x];     /* solid on the side away from the light */
          var hc = faces ? M.halo[0] : M.halo[1], o2 = ((row * D + y) * D * NF + f * D + x) * 4;
          d[o2] = hc[0]; d[o2 + 1] = hc[1]; d[o2 + 2] = hc[2]; d[o2 + 3] = 255;
        }
      }
    }
    cv.ctx.putImageData(img, 0, 0);
    return cv;
  }

  /* a frame's boxes: its pixels split across its longer side, each half
     boxed on its own and drawn in by a pixel, so a stick on the diagonal
     is two small boxes and not one big empty square */
  function boxesOf(raw) {
    var D = raw.D, list = [];
    for (var f = 0; f < raw.N; f++) {
      var fr = raw.frames[f], x, y, x0 = D, x1 = -1, y0 = D, y1 = -1;
      for (y = 0; y < D; y++) for (x = 0; x < D; x++) if (fr[y * D + x]) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      var wide = (x1 - x0) >= (y1 - y0), cut = wide ? (x0 + x1 + 1) / 2 : (y0 + y1 + 1) / 2, bs = [];
      for (var h = 0; h < 2; h++) {
        var a0 = D, a1 = -1, b0 = D, b1 = -1;
        for (y = 0; y < D; y++) for (x = 0; x < D; x++) if (fr[y * D + x]) {
          var side = (wide ? x : y) < cut ? 0 : 1;
          if (side !== h) continue;
          if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y;
        }
        if (a1 < a0) continue;
        var bw = a1 - a0 + 1, bh = b1 - b0 + 1, ix = bw > 4 ? 1 : 0, iy = bh > 4 ? 1 : 0;
        bs.push([a0 + ix - D / 2, b0 + iy - D / 2, bw - 2 * ix, bh - 2 * iy]);
      }
      list.push(bs);
    }
    return list;
  }

  /* THE CATALOGUE. SPR[name] = { D, lane, pile, edge, boxes, Dm, mid } or
     { D, far } or { D, gift, boxes }. */
  var SPR = {};
  var MID_NAMES = [], CAMEO_NAMES = [], PILE_NAMES = [];
  /* What kills is a quarter as big again as it was typed, and two thirds
     as big again as what does not. (It was half as big again until the
     owner's note of 2026-11-21, "the drops are a bit big": a lid was the
     size of the doodad.) The whole things strapped to a column and stuck
     in the mass were always drawn from the big bake and still are, at
     PILE_K, so no column changed by a pixel when the drops came down. */
  var LANE_K = 1.25, PILE_K = 1.5, GIFT_K = 1.1;
  function bakeJunk(name, src, cameo) {
    var raw = turnRaw(src, 1), rawL = turnRaw(src, LANE_K), rawP = turnRaw(src, PILE_K), rawM = turnRaw(src, 0.75);
    SPR[name] = { D: rawL.D, lane: litSheet(rawL, 'lane'), boxes: boxesOf(rawL),
                  Dp: raw.D, pile: litSheet(raw, 'pile'), edge: litSheet(raw, 'edge'),
                  Dl: rawP.D, pileL: litSheet(rawP, 'pile'),
                  Dm: rawM.D, mid: litSheet(rawM, 'mid'), shine: litSheet(rawM, 'shine') };
    (cameo ? CAMEO_NAMES : MID_NAMES).push(name);
    if (!cameo) PILE_NAMES.push(name);
  }
  function bakeFar(name, src) { var raw = turnRaw(src, 1); SPR[name] = { D: raw.D, far: litSheet(raw, 'far') }; }
  function bakeGift(name, src, k) {
    var raw = turnRaw(src, k || GIFT_K);
    SPR[name] = { D: raw.D, gift: litSheet(raw, 'gift'), boxes: boxesOf(raw) };
  }
  /* THE BIG ONES: clothes and furniture you can name from across the
     room, 28..60 px, turned through 32 frames so a slow tumble is smooth */
  var BIG_N = 32, BIG_NAMES = [];
  function bakeBig(name, src, scale) {
    var raw = turnRaw(src, scale || 1, BIG_N, 2);
    SPR[name] = { D: raw.D, big: litSheet(raw, 'big'), shine: litSheet(raw, 'bigShine') };
    BIG_NAMES.push(name);
  }
  function bigFrame(spin) { return Math.round(wrap(spin, TAU) / (TAU / BIG_N)) % BIG_N; }

  /* The big things are painted, not typed - and painted as THINGS: a
     silhouette with a curve to it, three tones (its colour, the side
     turned from the light, a lit seam), and the two or three details that
     name it across a room - a cuff, a lace, a zip. (They were a few flat
     rectangles each until the owner's note of 2026-11-21 asked the
     backdrop for "a little higher quality".) Hard pixels only: a soft
     edge would be turned to mud by the sixteen-way rotation. */
  function paintBig(w, h, fn) { var cv = makeCanvas(w, h); fn(cv.ctx); return cv; }
  function span(c, y, x0, x1, col) { if (x1 >= x0) rect(c, x0, y, x1 - x0 + 1, 1, col); }
  function ell(c, cx, cy, rx, ry, col) {
    for (var y = Math.ceil(cy - ry); y <= cy + ry; y++) {
      var k = 1 - (y - cy) * (y - cy) / (ry * ry);
      if (k < 0) continue;
      var hw = rx * Math.sqrt(k);
      span(c, y, Math.round(cx - hw), Math.round(cx + hw), col);
    }
  }
  /* a convex outline, filled row by row */
  function poly(c, pts, col) {
    var y0 = 1e9, y1 = -1e9, i;
    for (i = 0; i < pts.length; i++) { y0 = Math.min(y0, pts[i][1]); y1 = Math.max(y1, pts[i][1]); }
    for (var y = y0; y <= y1; y++) {
      var a = 1e9, b = -1e9;
      for (i = 0; i < pts.length; i++) {
        var p = pts[i], q = pts[(i + 1) % pts.length];
        if (p[1] === q[1]) { if (p[1] === y) { a = Math.min(a, p[0], q[0]); b = Math.max(b, p[0], q[0]); } continue; }
        if (y < Math.min(p[1], q[1]) || y > Math.max(p[1], q[1])) continue;
        var x = p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]);
        a = Math.min(a, x); b = Math.max(b, x);
      }
      span(c, y, Math.round(a), Math.round(b), col);
    }
  }
  /* a top with its arms out: `hood` makes it the hoodie */
  function tee(c, body, dark, lite, trim, hood) {
    var i;
    poly(c, [[14, 6], [14, 20], [3, 26], [0, 15]], body);              /* the sleeves, falling away from the shoulder */
    poly(c, [[37, 6], [51, 15], [48, 26], [37, 20]], body);
    poly(c, [[14, 17], [14, 20], [3, 26], [3, 24]], dark);              /* and the shade under each */
    poly(c, [[37, 17], [48, 24], [48, 26], [37, 20]], dark);
    poly(c, [[0, 15], [3, 14], [6, 24], [3, 26]], trim);                /* cuffs */
    poly(c, [[51, 15], [48, 14], [45, 24], [48, 26]], trim);
    rect(c, 12, 6, 28, 34, body);                                       /* the body */
    span(c, 5, 15, 36, body); span(c, 5, 15, 36, lite);                 /* the shoulders catch the light */
    rect(c, 36, 8, 4, 28, dark);                                        /* the side turned away */
    rect(c, 12, 8, 1, 28, lite);
    for (i = 0; i < 5; i++) dot(c, 14 + i, 20 + i, dark);               /* a fold from each armpit */
    for (i = 0; i < 5; i++) dot(c, 35 - i, 21 + i, dark);
    rect(c, 12, 36, 28, 4, trim);                                       /* the ribbed hem */
    for (i = 13; i < 40; i += 2) rect(c, i, 37, 1, 3, dark);
    if (hood) {
      poly(c, [[18, 8], [17, 3], [21, 0], [30, 0], [34, 3], [33, 8]], body);     /* the hood, and the dark inside it */
      poly(c, [[21, 8], [20, 4], [23, 2], [28, 2], [31, 4], [30, 8]], dark);
      span(c, 0, 21, 30, lite);
      poly(c, [[18, 25], [33, 25], [35, 33], [16, 33]], dark);                    /* the pocket */
      span(c, 25, 18, 33, lite);
      rect(c, 24, 9, 1, 9, '#f4f2ec'); rect(c, 27, 9, 1, 7, '#f4f2ec');           /* the cords, one longer */
      dot(c, 24, 18, '#c9c6d6'); dot(c, 27, 16, '#c9c6d6');
    } else {
      span(c, 6, 20, 31, trim); span(c, 7, 21, 30, trim); span(c, 8, 23, 28, trim);   /* a crew neck */
      span(c, 6, 22, 29, dark);
      rect(c, 12, 15, 28, 3, trim); rect(c, 12, 23, 28, 3, trim);                 /* two stripes, round the body */
      rect(c, 36, 15, 4, 3, '#c9c6d6'); rect(c, 36, 23, 4, 3, '#c9c6d6');
    }
  }
  var BIG = {
    sweater: function () { return paintBig(52, 40, function (c) { tee(c, '#e3262e', '#9c1820', '#ff6a5e', '#f4f2ec', false); }); },
    hoodie:  function () { return paintBig(52, 40, function (c) { tee(c, '#1fae4b', '#147a36', '#5fd47e', '#147a36', true); }); },
    jeans:   function () { return paintBig(30, 56, function (c) {
      var b = '#1e63d6', d = '#153f96', l = '#5a94ee', i;
      rect(c, 0, 0, 30, 18, b);                                         /* the seat */
      poly(c, [[0, 18], [13, 18], [11, 55], [1, 55]], b);               /* two legs, narrowing, a V of nothing between */
      poly(c, [[16, 18], [29, 18], [28, 55], [18, 55]], b);
      rect(c, 0, 0, 30, 4, d); rect(c, 13, 1, 3, 2, '#ffd21f');         /* waistband, the button */
      rect(c, 4, 0, 2, 5, b); rect(c, 24, 0, 2, 5, b);                  /* belt loops */
      for (i = 0; i < 6; i++) { dot(c, 2 + i, 9 - (i >> 1), d); dot(c, 27 - i, 9 - (i >> 1), d); }    /* the pockets' curves */
      rect(c, 14, 4, 1, 13, d); rect(c, 15, 6, 1, 8, l);                /* the fly */
      for (i = 18; i < 56; i++) {                                       /* the outer seams lit, the inner ones dark */
        dot(c, Math.round(0 + (i - 18) / 37), i, l); dot(c, Math.round(29 - (i - 18) / 37), i, d);
        dot(c, Math.round(13 - (i - 18) * 2 / 37), i, d); dot(c, Math.round(16 + (i - 18) * 2 / 37), i, l);
      }
      ell(c, 6, 33, 3, 4, l); ell(c, 23, 34, 3, 4, l);                  /* worn knees */
      rect(c, 3, 26, 5, 1, d); rect(c, 21, 27, 5, 1, d);                /* creases behind them */
      rect(c, 1, 51, 11, 4, l); rect(c, 18, 51, 11, 4, l);              /* turn-ups */
      rect(c, 1, 50, 11, 1, d); rect(c, 18, 50, 11, 1, d); }); },
    sneaker: function () { return paintBig(46, 24, function (c) {
      var w = '#f4f2ec', g = '#c9c6d6', r = '#e3262e', k = '#2a2636', i;
      poly(c, [[2, 19], [2, 7], [6, 2], [15, 2], [19, 8], [31, 11], [40, 13], [45, 17], [45, 19]], w);   /* the upper */
      rect(c, 6, 2, 9, 2, k);                                           /* the way in */
      rect(c, 1, 5, 2, 6, r);                                           /* the heel tab */
      ell(c, 40, 17, 5, 3, g); span(c, 14, 37, 42, w);                  /* the toe cap */
      poly(c, [[7, 18], [11, 9], [15, 9], [12, 18]], r);                /* two flashes down the side */
      poly(c, [[15, 18], [18, 11], [21, 12], [19, 18]], r);
      for (i = 0; i < 4; i++) { rect(c, 20 + i * 4, 8 + i, 1, 4, k); dot(c, 21 + i * 4, 8 + i, g); }     /* laces */
      rect(c, 2, 18, 43, 1, g);
      rect(c, 0, 19, 46, 5, w); dot(c, 0, 19, k); dot(c, 45, 19, g); dot(c, 0, 23, k); dot(c, 45, 23, k);   /* the sole */
      rect(c, 0, 21, 46, 1, r);
      for (i = 2; i < 45; i += 3) dot(c, i, 23, k); }); },
    beanie:  function () { return paintBig(28, 26, function (c) {
      var o = '#ff8a1e', d = '#c85f10', i, y;
      for (y = 5; y < 20; y++) {                                        /* the dome */
        var hw = Math.round(13 * Math.sqrt(1 - Math.pow((19 - y) / 15.5, 2)));
        span(c, y, 14 - hw, 13 + hw, o);
        rect(c, 13 + hw - 2, y, 3, 1, d); dot(c, 14 - hw, y, '#ffb45a');
        for (i = 14 - hw + 3; i < 13 + hw - 3; i += 4) if (y > 7) dot(c, i, y, d);     /* knit */
      }
      span(c, 12, 2, 25, '#ffd21f'); span(c, 13, 2, 25, '#ffd21f'); span(c, 14, 1, 26, '#c9961a');   /* a band of yellow */
      rect(c, 0, 20, 28, 6, '#2a2636'); rect(c, 0, 20, 28, 1, '#4a465c');     /* the turned-up cuff, ribbed */
      for (i = 1; i < 28; i += 3) rect(c, i, 21, 1, 5, '#4a465c');
      ell(c, 13.5, 3, 3.5, 3.2, '#f4f2ec'); dot(c, 15, 4, '#c9c6d6'); dot(c, 12, 2, '#c9c6d6'); dot(c, 14, 5, '#c9c6d6'); }); },
    scarf:   function () { return paintBig(60, 16, function (c) {
      for (var x = 3; x < 57; x++) {                                    /* a long band with a wave in it */
        var y = 3 + Math.round(Math.sin((x - 3) / 54 * TAU) * 2), yel = Math.floor((x - 3) / 6) % 2 === 0;
        rect(c, x, y, 1, 10, yel ? '#ffd21f' : '#7b3fc4');
        dot(c, x, y, yel ? '#fff3b0' : '#b48cf0'); rect(c, x, y + 8, 1, 2, yel ? '#c9961a' : '#4a2380');
      }
      for (var k = 0; k < 5; k++) { rect(c, 0, 3 + k * 2, 3, 1, '#ffd21f'); rect(c, 57, 4 + k * 2, 3, 1, '#7b3fc4'); } }); },   /* fringes */
    backpack: function () { return paintBig(32, 40, function (c) {
      var b = '#1e63d6', d = '#153f96', l = '#5a94ee', k = '#2a2636', y = '#ffd21f', i;
      rect(c, 12, 0, 8, 1, k); rect(c, 11, 1, 1, 5, k); rect(c, 20, 1, 1, 5, k);      /* the loop it hung by */
      span(c, 5, 8, 23, b); span(c, 6, 6, 25, b); span(c, 7, 5, 26, b);              /* a round-shouldered bag */
      rect(c, 3, 8, 26, 29, b); span(c, 37, 4, 27, b); span(c, 38, 5, 26, d);
      rect(c, 26, 9, 3, 28, d); rect(c, 3, 9, 1, 26, l); span(c, 5, 9, 22, l);
      for (i = 5; i < 27; i += 2) dot(c, i, 13 - (i < 9 || i > 22 ? 0 : 1), y);        /* the big zip, in an arc */
      span(c, 20, 8, 23, d); rect(c, 7, 21, 18, 13, d); span(c, 34, 8, 23, d);       /* the front pocket */
      span(c, 21, 8, 23, l); for (i = 8; i < 24; i += 2) dot(c, i, 23, y); rect(c, 23, 23, 1, 3, '#c9c6d6');
      rect(c, 0, 22, 3, 12, d); rect(c, 0, 22, 3, 1, l); rect(c, 29, 22, 3, 12, k);   /* a pocket on each side */
      rect(c, 1, 9, 2, 12, k); rect(c, 29, 9, 2, 12, k); }); },                       /* the straps, behind */
    brolly:  function () { return paintBig(56, 46, function (c) {
      for (var x = 0; x < 56; x++) {
        var k = (x - 27.5) / 28, top = Math.round(22 - 22 * Math.sqrt(Math.max(0, 1 - k * k))), seg = Math.floor(x / 8);
        var len = 24 - top - (x % 8 === 3 ? 0 : (Math.abs((x % 8) - 3.5) > 2 ? 2 : 1));
        rect(c, x, top, 1, len, seg % 2 ? '#1f9aa8' : '#ffd21f');
        rect(c, x, top + Math.max(0, len - 2), 1, Math.min(2, len), seg % 2 ? '#147480' : '#c9961a');     /* the scalloped hem in shade */
        if (x % 8 === 0 && x) rect(c, x, top, 1, len, seg % 2 ? '#147480' : '#c9961a');                    /* a rib between panels */
        dot(c, x, top, seg % 2 ? '#6fd0da' : '#fff3b0');
      }
      rect(c, 27, 0, 2, 44, '#2a2636'); rect(c, 27, 0, 2, 2, '#f4f2ec');
      rect(c, 27, 43, 8, 2, '#8a5a2e'); rect(c, 33, 39, 2, 5, '#8a5a2e'); dot(c, 33, 39, '#c99a5b'); }); },
    teddy:   function () { return paintBig(30, 38, function (c) {
      var f = '#c99a5b', d = '#8a5a2e', p = '#f0dcae', k = '#2a2636';
      /* each round part twice: its shade a pixel down and right, then itself */
      function ball(x, y, rx, ry) { ell(c, x + 1, y + 1, rx, ry, d); ell(c, x, y, rx, ry, f); }
      ball(3, 21, 3.4, 4.4); ball(26, 21, 3.4, 4.4);                    /* arms out */
      ball(8, 33, 4.4, 4.2); ball(21, 33, 4.4, 4.2);                    /* legs */
      ball(14.5, 25, 8.4, 8.4);                                         /* the body, and a pale belly */
      ell(c, 14.5, 26, 4.6, 5, p);
      ball(6, 4, 3.6, 3.6); ball(23, 4, 3.6, 3.6); ell(c, 6, 4, 1.6, 1.6, p); ell(c, 23, 4, 1.6, 1.6, p);   /* ears */
      ball(14.5, 10, 9.4, 7.6);                                         /* the head */
      ell(c, 14.5, 13, 4.4, 3.2, p);                                    /* muzzle, nose, two eyes */
      rect(c, 14, 11, 2, 2, k); dot(c, 14, 14, d); dot(c, 15, 14, d);
      rect(c, 10, 8, 2, 2, k); rect(c, 18, 8, 2, 2, k); dot(c, 10, 8, '#f4f2ec'); dot(c, 18, 8, '#f4f2ec');
      ell(c, 8, 34, 2, 2, p); ell(c, 21, 34, 2, 2, p); }); },           /* the pads of its feet */
    stool:   function () { return paintBig(40, 52, function (c) {
      var w = '#c99a5b', d = '#8a5a2e', l = '#e6c08a';
      rect(c, 2, 0, 5, 52, w); rect(c, 2, 0, 28, 5, w); rect(c, 2, 10, 28, 4, w); rect(c, 14, 5, 4, 5, w);   /* the back and its rails */
      rect(c, 26, 0, 4, 24, w); rect(c, 29, 0, 1, 24, d);
      rect(c, 2, 24, 36, 6, w); rect(c, 2, 24, 36, 1, l); rect(c, 2, 28, 36, 2, d);                          /* the seat */
      rect(c, 33, 30, 5, 22, w); rect(c, 37, 30, 1, 22, d); rect(c, 7, 40, 26, 3, w); rect(c, 7, 42, 26, 1, d);   /* front leg, a rung */
      rect(c, 2, 0, 28, 1, l); rect(c, 2, 10, 28, 1, l); rect(c, 2, 13, 28, 1, d);
      rect(c, 2, 0, 1, 52, l); rect(c, 6, 5, 1, 47, d); }); }
  };

  function bakeSprites() {
    var i;
    for (i = 0; i < SOCK_PALS.length; i++) bakeJunk('sock' + i, fromMap(SOCK, SOCK_PALS[i]));
    bakeJunk('lid', lidSprite());
    ['remote', 'key', 'mitten', 'shoe', 'umbrella', 'book', 'flipflop', 'pencap', 'hairtie', 'retainer', 'jigsaw', 'glove']
      .forEach(function (n) { bakeJunk(n, fromMap(MAPS[n])); });
    ['ketchup', 'kernel', 'partycup', 'mug', 'magnet', 'potlid', 'apple', 'egg', 'hanger', 'ball', 'marble']
      .forEach(function (n) { bakeJunk(n, fromMap(MAPS[n]), true); });
    bakeJunk('blade', bladeSprite(), true);
    bakeFar('chair', fromMap(MAPS.chair, FAR_PAL));
    bakeFar('mattress', fromMap(MAPS.mattress, FAR_PAL));
    bakeFar('door', fromMap(MAPS.door, FAR_PAL));
    bakeFar('wheel', wheelSprite());
    bakeFar('mop', fromMap(MAPS.mop, FAR_PAL));
    bakeGift('puff', fromMap(MAPS.puff, { o: '#ff8412', d: '#e2590a', r: '#e3262e', y: '#ffb53a' }));
    bakeGift('half', fromMap(MAPS.half, { o: '#ff9a2e', d: '#ee7a14', y: '#ffd070', s: '#ffe6b0' }));
    bakeGift('coffee', fromMap(MAPS.coffee, { i: '#cfeaf6', w: '#f6fcff', g: '#7f9cb4', c: '#bfe4f4', h: '#f6fcff', m: '#d9b488',
                                               x: '#a8703c', T: '#7a4a24', L: '#e6f4fa', D: '#9fc0d2' }));
    bakeGift('gsock', fromMap(SOCK, GOLD_PAL));
    Object.keys(BIG).forEach(function (n) { bakeBig(n, BIG[n]()); });
    /* the spare life is not a drop, and stays the size it was */
    bakeGift('inhaler', fromMap(MAPS.inhaler, { r: '#e3262e', R: '#a3121c', h: '#ff7a72', K: '#4a0a12', S: '#d4dae4', g: '#8d93a0', w: '#f4f8ff' }), 1.25);
  }

  /* one frame of a sheet, centred, whole pixels */
  function blit(ctx, sheet, D, frame, row, cx, cy) {
    ctx.drawImage(sheet.canvas, frame * D, row * D, D, D, Math.round(cx - D / 2), Math.round(cy - D / 2), D, D);
  }
  /* the same, cropped to the lane: a thing comes OUT of a drift and goes
     INTO one, it is never painted over the band */
  function blitLane(ctx, sheet, D, frame, row, cx, cy) {
    var x = Math.round(cx - D / 2), y = Math.round(cy - D / 2), top = Math.max(y, CEIL), bot = Math.min(y + D, FLOOR);
    if (bot <= top) return;
    ctx.drawImage(sheet.canvas, frame * D, row * D + (top - y), D, bot - top, x, top, D, bot - top);
  }

  /* ====================================================== THE NOWHERE */
  var VOID_W = 720;
  function bakeVoid() {
    var cv = T.voidT = makeCanvas(VOID_W, VH), c = cv.ctx, r = mulberry32(7501), i;
    /* dark at both edges, a shade lighter through the middle: the pit
       has no floor to be dark toward, so it is dark toward its drifts */
    /* (flat bands, no dither: a mesh shows as a screen door at 2x) */
    for (i = 0; i < 9; i++) {
      rect(c, 0, i * 15, VOID_W, 15, mix(P.void0, P.void1, i / 8));
      rect(c, 0, VH - (i + 1) * 15, VOID_W, 15, mix(P.void0, P.void1, i / 8));
    }
    /* the haze: slow magenta clouds, each painted three times a tile
       apart so the tile's seam is nowhere */
    for (i = 0; i < 9; i++) {
      var hx = r() * VOID_W, hy = 40 + r() * 190, hr = 60 + r() * 90, col = i % 3 === 0 ? '90,42,154' : '162,58,208';
      for (var u = -1; u <= 1; u++) {
        var g = c.createRadialGradient(hx + u * VOID_W, hy, 2, hx + u * VOID_W, hy, hr);
        g.addColorStop(0, 'rgba(' + col + ',0.13)');
        g.addColorStop(0.6, 'rgba(' + col + ',0.06)');
        g.addColorStop(1, 'rgba(' + col + ',0)');
        c.fillStyle = g;
        c.fillRect(hx + u * VOID_W - hr, hy - hr, hr * 2, hr * 2);
      }
    }
    /* far pinpricks */
    for (i = 0; i < 150; i++) {
      var px = (r() * VOID_W) | 0, py = (r() * VH) | 0, b = r();
      dot(c, px, py, b > 0.93 ? '#e6d8ff' : (b > 0.6 ? '#8a66d0' : '#5a3a98'));
      if (b > 0.97) { dot(c, px - 1, py, '#7a58c0'); dot(c, px + 1, py, '#7a58c0'); dot(c, px, py - 1, '#7a58c0'); dot(c, px, py + 1, '#7a58c0'); }
    }
    /* THE STREAMS: the junk too far away to be things - long loose
       ribbons of specks winding off in every direction, which is what
       makes the place go on for ever */
    var st = T.streams = makeCanvas(960, VH), s = st.ctx;
    for (var n = 0; n < 7; n++) {
      var y0 = 20 + r() * 230, amp = 20 + r() * 50, fr = (1 + (r() * 3 | 0)) * TAU / 960, ph = r() * TAU, th = 6 + r() * 16;
      var tones = n % 2 ? ['#4a2f86', '#6a48b0', '#8a5ad0'] : ['#5a2a7a', '#8a3aa8', '#b060c8'];
      for (i = 0; i < 520; i++) {
        var x = r() * 960, y = y0 + Math.sin(x * fr + ph) * amp + (r() + r() - 1) * th, q = r();
        if (y < 0 || y >= VH) continue;
        s.fillStyle = tones[q > 0.9 ? 2 : (q > 0.5 ? 1 : 0)];
        s.globalAlpha = 0.35 + q * 0.4;
        s.fillRect(x | 0, y | 0, q > 0.96 ? 2 : 1, 1);
      }
    }
    s.globalAlpha = 1;
  }

  /* THE DRIFTING THINGS, behind the lane. Each has a place on a loop of
     its own layer, a heading, a share of the general fall, and a tumble;
     all of it comes off the backdrop's clock, so a frame nobody steps
     holds still. */
  var FAR = [], MID = [], MOTES = [], BEAMS = [], CHURN = [];
  var MID_W = 720, MID_H = 330, FAR_W = 900, MOTE_W = 520, BEAM_W = 800, EDGE_W = 480;
  var BIGS = [], BIG_W = 1320, BIG_H = 360, LEAN = 0.26;
  function bakeDrifters() {
    var r = mulberry32(9917), i, far = ['chair', 'mattress', 'door', 'wheel'];
    for (i = 0; i < 14; i++) {
      FAR.push({ k: far[i % 4], x0: i * FAR_W / 14 + r() * 40, y0: r() * MID_H, vx: (r() - 0.5) * 3, vy: (r() - 0.5) * 2,
                 fall: 0.12 + r() * 0.12, ph: r() * TAU, rate: (0.1 + r() * 0.2) * (r() < 0.5 ? -1 : 1) });
    }
    for (i = 0; i < 60; i++) {
      var cameo = i % 10 === 9;
      var name = cameo ? CAMEO_NAMES[(i / 10 | 0) % CAMEO_NAMES.length]
                       : (r() < 0.5 ? 'sock' + (r() * SOCK_PALS.length | 0) : MID_NAMES[(r() * MID_NAMES.length) | 0]);
      MID.push({ k: name, x0: r() * MID_W, y0: r() * MID_H, vx: (r() - 0.5) * 12, vy: (r() - 0.5) * 7,
                 fall: 0.5 + r() * 0.7, ph: r() * TAU, rate: (0.3 + r() * 0.9) * (r() < 0.5 ? -1 : 1),
                 par: 0.30 + r() * 0.10 });
    }
    MID.sort(function (a, b) { return a.par - b.par; });
    /* the big ones: one of each, spread along their loop, turning slowly */
    for (i = 0; i < BIG_NAMES.length; i++) {
      BIGS.push({ k: BIG_NAMES[(i * 3) % BIG_NAMES.length], x0: i * BIG_W / BIG_NAMES.length + r() * 50, y0: 40 + r() * (BIG_H - 80),
                  vx: (r() - 0.5) * 7, vy: (r() - 0.5) * 4, fall: 0.3 + r() * 0.3, ph: r() * TAU,
                  rate: (0.12 + r() * 0.2) * (r() < 0.5 ? -1 : 1) });
    }
    for (i = 0; i < 120; i++) {
      MOTES.push({ x0: r() * MOTE_W, y0: r() * LANE, fall: 0.6 + r() * 0.9, sway: r() * TAU, big: r() < 0.18 });
    }
    /* the shafts: [x on the loop, the row they pivot about, width, lean, cold] */
    /* ONE LIGHT: it comes from one place a long way off, so the five lean
       alike and are one colour (they leaned five ways and one was cold
       until 2026-11-21). Only the storm's twins cross them, on purpose. */
    BEAMS = [{ x: 60, y: 150, w: 34, lean: LEAN, cold: false },
             { x: 215, y: 96, w: 46, lean: LEAN, cold: false },
             { x: 395, y: 170, w: 60, lean: LEAN, cold: false },      /* the widest: the still gift's is cut from it */
             { x: 560, y: 120, w: 30, lean: LEAN, cold: false },
             { x: 700, y: 140, w: 40, lean: LEAN, cold: false }];
    /* the churners: things half-sunk in each drift, turning over slowly */
    for (i = 0; i < 44; i++) {
      CHURN.push({ k: PILE_NAMES[(r() * PILE_NAMES.length) | 0], x0: (i >> 1) * (EDGE_W / 22) + r() * 14, y: 4 + r() * 9,
                   ph: r() * TAU, rate: (0.25 + r() * 0.5) * (r() < 0.5 ? -1 : 1), bottom: (i & 1) === 1 });
    }
  }

  /* A SHAFT OF LIGHT: a long soft slab, brightest where it comes in and
     fading down its length, with streaks. It is laid on additively and
     turned about its pivot at draw - the one thing in the bay that is
     rotated live, because it is light and has no pixels to keep. */
  var BEAM_LEN = 1040;
  var BEAM_COLS = { warm: '#ffdc94', cold: '#c8f0ff', red: Lab.LED.red, yellow: Lab.LED.yellow, green: Lab.LED.green, blue: Lab.LED.blue };
  var STROBE = ['red', 'yellow', 'green', 'blue'];
  function bakeBeam(w, hex, seed) {
    var cv = makeCanvas(w, BEAM_LEN), img = cv.ctx.createImageData(w, BEAM_LEN), d = img.data, rgb = hexRGB(hex), x, y;
    var streak = [];
    for (x = 0; x < w; x++) streak.push(0.72 + (hash(seed * 131 + (x >> 1) * 17) % 100) / 230);
    for (y = 0; y < BEAM_LEN; y++) {
      var along = 0.34 * Math.pow(1 - y / BEAM_LEN, 1.15) * Math.min(1, y / 90);      /* in from nothing, out to nothing: no end is ever seen */
      for (x = 0; x < w; x++) {
        var e = Math.min(x, w - 1 - x) / (w * 0.22), side = e >= 1 ? 1 : (e > 0.55 ? 0.7 : (e > 0.2 ? 0.42 : 0.2));
        var o = (y * w + x) * 4;
        d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2];
        /* THE HOT CORE: a few pixels down the middle at near-white, so a shaft pierces */
        var core = Math.abs(x - (w - 1) / 2) <= 1.6 ? 1 : 0;
        if (core) { d[o] = Math.min(255, rgb[0] + 40); d[o + 1] = Math.min(255, rgb[1] + 40); d[o + 2] = Math.min(255, rgb[2] + 50); }
        d[o + 3] = Math.round(255 * Math.min(1, along * (core ? 1.9 : side * streak[x])));
      }
    }
    cv.ctx.putImageData(img, 0, 0);
    return cv;
  }
  function bakeBeams() {
    T.beam = {};
    for (var i = 0; i < BEAMS.length; i++) {
      var b = BEAMS[i];
      T.beam[i] = { base: bakeBeam(b.w, b.cold ? BEAM_COLS.cold : BEAM_COLS.warm, i + 1) };
      for (var s = 0; s < STROBE.length; s++) T.beam[i][STROBE[s]] = bakeBeam(b.w, BEAM_COLS[STROBE[s]], i + 1);
    }
  }

  /* ====================================================== THE DRIFTS

     Both edges: a dense bank of lost things, 24 and 28 rows deep, with
     PALE TEETH - fork tines and hanger hooks - standing out of it on the
     rows that kill. The bank is baked; the churners turn over in it. */
  function bakeEdge(bottom) {
    var H = bottom ? VH - FLOOR : CEIL, cv = makeCanvas(EDGE_W, H), c = cv.ctx, r = mulberry32(bottom ? 4409 : 3301), i, u;
    rect(c, 0, 0, EDGE_W, H, P.deep);
    /* A HEAP, not static: first the bulk of it, dim and small, right
       through the bank's depth; `d` is rows from the kill line. (It was
       230 things at every angle under a dark wash, which nobody could
       read as things - the owner's "higher quality", 2026-11-21.) */
    for (i = 0; i < 90; i++) {
      var name = PILE_NAMES[(r() * PILE_NAMES.length) | 0], sp = SPR[name], f = (r() * TURN_N) | 0;
      var x = r() * EDGE_W, d = 9 + r() * (H - 9), y = bottom ? d : H - d;
      for (u = -1; u <= 1; u++) blit(c, sp.edge, sp.Dp, f, bottom ? 1 : 0, x + u * EDGE_W, y);
    }
    c.globalAlpha = 0.35; rect(c, 0, 0, EDGE_W, H, P.deep); c.globalAlpha = 1;
    /* five things you can NAME, lying half out of the bank: a sneaker
       sole-up, a hat, a bag, a sweater's sleeve, a teddy */
    var lie = [['sneaker', 16, 60], ['beanie', 5, 150], ['backpack', 9, 235], ['sweater', 3, 330], ['teddy', 22, 420]];
    for (i = 0; i < lie.length; i++) {
      var bs = SPR[lie[i][0]];
      for (u = -1; u <= 1; u++) blit(c, bs.shine, bs.D, (lie[i][1] + (bottom ? 7 : 0)) % BIG_N, bottom ? 1 : 0, lie[i][2] + (bottom ? 45 : 0) + u * EDGE_W, bottom ? H - 9 : 9);
    }
    /* and on top, along the lane's side, whole things LYING AT REST - flat
       or on their sides, never mid-tumble - each over the last */
    var lx = r() * 10, rest = [0, 4, 8, 12];
    while (lx < EDGE_W) {
      var nm = r() < 0.4 ? 'sock' + (r() * SOCK_PALS.length | 0) : PILE_NAMES[(r() * PILE_NAMES.length) | 0], ls = SPR[nm];
      var lf = (rest[(r() * 4) | 0] + (r() < 0.3 ? 1 : 0)) % TURN_N, ld = 7 + r() * 7, ly = bottom ? ld : H - ld;
      for (u = -1; u <= 1; u++) blit(c, ls.pile, ls.Dp, lf, bottom ? 1 : 0, lx + u * EDGE_W, ly);
      lx += 11 + r() * 12;
    }
    c.globalAlpha = 0.22; rect(c, 0, 0, EDGE_W, H, P.deep); c.globalAlpha = 1;
    /* the bank's skin at the lane side: a broken dark lip, so the teeth
       stand against something */
    for (i = 0; i < EDGE_W; i++) {
      var lip = 3 + (hash(i * 13 + (bottom ? 5 : 0)) % 3);
      rect(c, i, bottom ? 0 : H - lip, 1, lip, P.deep);
    }
    return cv;
  }
  function bakeTeeth(bottom) {
    var H = 9, cv = makeCanvas(EDGE_W, H), c = cv.ctx, r = mulberry32(bottom ? 881 : 613), x = 3;
    /* drawn for the lid (tips on the last row, pointing down), flipped for the floor */
    while (x < EDGE_W - 12) {
      var kind = r();
      if (kind < 0.55) {            /* a fork: three or four tines and the neck */
        var n = r() < 0.5 ? 3 : 4, len = 4 + (r() * 4 | 0);
        for (var t = 0; t < n; t++) { rect(c, x + t * 2, H - len, 1, len, P.tooth); }
        rect(c, x, H - len - 1, n * 2 - 1, 1, P.toothShade);
        x += n * 2 + 5 + (r() * 9 | 0);
      } else if (kind < 0.85) {     /* a hanger's hook */
        rect(c, x, H - 6, 1, 4, P.tooth); rect(c, x + 1, H - 2, 2, 1, P.tooth); rect(c, x + 3, H - 3, 1, 1, P.tooth);
        dot(c, x + 3, H - 1, P.tooth); dot(c, x, H - 7, P.toothShade);
        x += 9 + (r() * 10 | 0);
      } else {                      /* a single knife point */
        rect(c, x, H - 7, 2, 5, P.tooth); rect(c, x, H - 2, 1, 2, P.tooth); dot(c, x + 1, H - 7, P.toothShade);
        x += 8 + (r() * 12 | 0);
      }
    }
    if (!bottom) return cv;
    var fl = makeCanvas(EDGE_W, H);
    fl.ctx.translate(0, H); fl.ctx.scale(1, -1);
    fl.ctx.drawImage(cv.canvas, 0, 0);
    return fl;
  }

  /* ====================================================== THE COLUMNS

     Lost things compacted into a column and strapped with a tangle of
     charger cable: socks, a shoe, lids, a remote, a book. Dark-cored,
     every thing in its own colour, and a pale lilac rim down the edge so
     the purple cannot eat it. The caps: an orange bucket, a drum
     lampshade, an upturned umbrella. */
  var COL_H = 192;
  function bakeColumn(v) {
    var cv = makeCanvas(34, COL_H), c = cv.ctx, r = mulberry32(5100 + v * 77), i, u;
    rect(c, 0, 0, 34, COL_H, P.core);
    var big = ['shoe', 'book', 'remote', 'lid', 'mitten', 'umbrella', 'flipflop', 'glove'];
    for (i = 0; i < 120; i++) {
      var name = r() < 0.45 ? 'sock' + (r() * SOCK_PALS.length | 0) : big[(r() * big.length) | 0];
      var sp = SPR[name], f = (r() * TURN_N) | 0, x = r() * 34, y = r() * COL_H;
      for (u = -1; u <= 1; u++) blit(c, sp.pile, sp.Dp, f, 0, x, y + u * COL_H);
    }
    /* three WHOLE things on top of the crush, big enough to name: a shoe,
       a remote, a book (or an umbrella, a mitten) */
    var whole = [['shoe', 'remote', 'book'], ['mitten', 'umbrella', 'shoe'], ['book', 'flipflop', 'remote']][v];
    for (i = 0; i < 3; i++) {
      var ws = SPR[whole[i]], wy = 30 + i * 64 + v * 9;
      for (u = -1; u <= 1; u++) blit(c, ws.pileL, ws.Dl, [0, 3, 13, 4, 12, 1][(i + v * 2) % 6], 0, 17 + (i - 1) * 3, wy + u * COL_H);
    }
    /* the cable: three slack turns round the column and a plug hanging */
    for (i = 0; i < 3; i++) {
      var y0 = 20 + i * 64 + (v * 13) % 20, sag = 5 + (i + v) % 3 * 2, tilt = (i % 2 ? 1 : -1) * 7;
      for (var x2 = 0; x2 < 34; x2++) {
        var k = x2 / 33, yy = Math.round(y0 + tilt * (k - 0.5) + Math.sin(k * Math.PI) * sag);
        rect(c, x2, yy, 1, 3, P.cable); dot(c, x2, yy - 1, P.cableLit);
      }
      if (i === 1) { rect(c, 22, y0 + 9, 1, 9, P.cable); rect(c, 21, y0 + 18, 3, 4, P.cableLit); dot(c, 21, y0 + 22, P.tooth); dot(c, 23, y0 + 22, P.tooth); }
    }
    /* the rim: lit down the left, lost down the right */
    c.globalAlpha = 0.22; rect(c, 4, 0, 26, COL_H, P.deep);       /* the core a shade darker than its skin */
    c.globalAlpha = 0.9; rect(c, 0, 0, 1, COL_H, P.rim);
    c.globalAlpha = 0.45; rect(c, 1, 0, 1, COL_H, P.rim);
    c.globalAlpha = 0.5; rect(c, 32, 0, 1, COL_H, P.deep);
    c.globalAlpha = 1; rect(c, 33, 0, 1, COL_H, P.rimDim);
    return cv;
  }
  /* a cap, 42x9, drawn standing (its top row is the gap's edge) */
  function bakeCap(kind) {
    var cv = makeCanvas(42, 9), c = cv.ctx, x;
    if (kind === 0) {               /* the bucket: a rolled lip, ribs, a wire handle's ears */
      rect(c, 0, 0, 42, 9, P.bucket);
      rect(c, 0, 0, 42, 2, P.bucketLit); rect(c, 0, 2, 42, 1, P.bucketDark);
      rect(c, 0, 6, 42, 1, P.bucketDark);
      rect(c, 0, 0, 2, 9, P.bucketLit); rect(c, 39, 0, 3, 9, P.bucketDark);
      rect(c, 5, 3, 3, 2, P.tooth); rect(c, 34, 3, 3, 2, P.tooth);
    } else if (kind === 1) {        /* the lampshade: pleats, a trim at each hoop */
      rect(c, 0, 0, 42, 9, P.shade);
      for (x = 0; x < 42; x += 3) rect(c, x, 1, 1, 7, x % 6 ? P.shadeDark : P.shadeLit);
      rect(c, 0, 0, 42, 1, P.shadeTrim); rect(c, 0, 8, 42, 1, P.shadeTrim);
      rect(c, 0, 1, 1, 7, P.shadeLit); rect(c, 41, 1, 1, 7, P.shadeDark);
    } else {                        /* the umbrella, upturned: panels and rib tips */
      for (x = 0; x < 42; x += 7) {
        rect(c, x, 0, 7, 9, (x / 7) % 2 ? P.brollyAlt : P.brolly);
        rect(c, x, 0, 1, 9, P.brollyRib); dot(c, x, 0, '#ffffff');
        rect(c, x + 1, 7, 6, 2, P.brollyAlt);
      }
      rect(c, 41, 0, 1, 9, P.brollyRib);
      rect(c, 0, 0, 42, 1, mix(P.brolly, '#ffffff', 0.45));
    }
    c.globalAlpha = 0.8; rect(c, 0, 0, 1, 9, P.rim); c.globalAlpha = 1;
    return cv;
  }
  function flipV(src) {
    var cv = makeCanvas(src.w, src.h);
    cv.ctx.translate(0, src.h); cv.ctx.scale(1, -1);
    cv.ctx.drawImage(src.canvas, 0, 0);
    return cv;
  }

  /* ====================================================== THE MASS

     The way down. A lump of the same junk, 70 by 90 - but FLAT: no lit
     edge, no dark side, as if the light had not been told about it. Its
     twin is the same outline filled with the Hum's wallpaper; the draw
     swaps five-pixel slices between the two. */
  var MASS_W = 70, MASS_H = 90, MASS_PAD_X = 16, MASS_PAD_Y = 10;
  /* lopsided on purpose: a heavy shoulder top left, a belly low right */
  var LUMPS = [[30, 40, 27], [20, 22, 17], [44, 20, 13], [16, 50, 15], [50, 58, 19], [28, 72, 16], [46, 76, 12], [56, 36, 11], [24, 8, 7], [58, 70, 9]];
  function inMass(x, y) {
    for (var i = 0; i < LUMPS.length; i++) {
      var dx = x + 0.5 - LUMPS[i][0], dy = y + 0.5 - LUMPS[i][1], r = LUMPS[i][2] + ((hash((x >> 1) * 31 + (y >> 1) * 57 + i) % 3) - 1);
      if (dx * dx + dy * dy < r * r) return true;
    }
    return false;
  }
  function bakeMass() {
    var a = makeCanvas(MASS_W, MASS_H), c = a.ctx, r = mulberry32(6120), i, x, y;
    rect(c, 0, 0, MASS_W, MASS_H, '#3a2a58');
    for (i = 0; i < 90; i++) {
      var name = r() < 0.5 ? 'sock' + (r() * SOCK_PALS.length | 0) : PILE_NAMES[(r() * PILE_NAMES.length) | 0], sp = SPR[name];
      blit(c, sp.pile, sp.Dp, (r() * TURN_N) | 0, 0, r() * MASS_W, r() * MASS_H);
    }
    /* its twin: the Hum's own paper, a dado stain, and a strip of its
       baseboard - the two places are visibly one material */
    var b = makeCanvas(MASS_W, MASS_H), paper = (typeof Hum !== 'undefined' && Hum.tiles && Hum.tiles.paper) ? Hum.tiles.paper : null;
    if (paper && paper.canvas) {
      for (y = 0; y < MASS_H; y += paper.h) for (x = 0; x < MASS_W; x += paper.w) b.ctx.drawImage(paper.canvas, x, y);
    } else {
      rect(b.ctx, 0, 0, MASS_W, MASS_H, P.paper);
      for (y = 0; y < MASS_H; y += 8) for (x = (y / 8 % 2) * 4; x < MASS_W; x += 8) { dot(b.ctx, x, y, P.paperLit); dot(b.ctx, x + 1, y + 1, P.paperLit); dot(b.ctx, x - 1, y + 1, P.paperLit); }
    }
    b.ctx.globalAlpha = 0.35; rect(b.ctx, 0, 60, MASS_W, 12, '#b99a35'); b.ctx.globalAlpha = 1;
    rect(b.ctx, 0, 72, MASS_W, 5, '#8a7434'); rect(b.ctx, 0, 72, MASS_W, 1, '#a89040'); rect(b.ctx, 0, 77, MASS_W, 13, '#9a7e3a');
    /* cut both to the one outline */
    [a, b].forEach(function (cv) {
      var img = cv.ctx.getImageData(0, 0, MASS_W, MASS_H), d = img.data;
      for (y = 0; y < MASS_H; y++) for (x = 0; x < MASS_W; x++) if (!inMass(x, y)) d[(y * MASS_W + x) * 4 + 3] = 0;
      cv.ctx.putImageData(img, 0, 0);
    });
    /* and four WHOLE things sticking out of it, flat-lit like the rest: a
       shoe, a hanger, an umbrella's handle, a mitten. They are outside its
       box - it is a door, not a wall, and they are only its fringe. */
    var full = makeCanvas(MASS_W + 2 * MASS_PAD_X, MASS_H + 2 * MASS_PAD_Y), f = full.ctx;
    var out = [['umbrella', 2, 22, 6], ['hanger', 1, 74, 12], ['shoe', 14, 6, 82], ['mitten', 3, 86, 70]];
    for (i = 0; i < out.length; i++) { var os = SPR[out[i][0]]; blit(f, os.pileL, os.Dl, out[i][1], 0, out[i][2], out[i][3]); }
    f.drawImage(a.canvas, MASS_PAD_X, MASS_PAD_Y);
    T.mass = full; T.massY = b;
  }

  /* ====================================================== close to the lens */
  function bakeSilhouettes() {
    /* and the pit's own falloff: dark toward the corners, on the room
       layer only, so the doodad is the brightest thing in it */
    var v = T.vig = makeCanvas(VW, VH), g = v.ctx.createRadialGradient(VW / 2, VH / 2, 110, VW / 2, VH / 2, 300);
    g.addColorStop(0, 'rgba(11,5,22,0)');
    g.addColorStop(0.7, 'rgba(11,5,22,0.14)');        /* (0.22 and 0.5 until 2026-11-21: "it feels more heavy than */
    g.addColorStop(1, 'rgba(11,5,22,0.32)');          /*  most of the others" - the corners let go a little) */
    v.ctx.fillStyle = g; v.ctx.fillRect(0, 0, VW, VH);
  }

  /* the light's furniture: the glow a lit drift throws 20 px into the lane,
     the ragged hole a shaft comes in by, the pool it lands in, the swirl of
     THE SPIRAL, and a screen of the Hum's paper for the tear */
  function bakeLights() {
    var g, i, y, x;
    ['glowDown', 'glowUp'].forEach(function (n, up) {
      var cv = T[n] = makeCanvas(VW, 20);
      for (y = 0; y < 20; y++) {
        var k = up ? y / 19 : 1 - y / 19;
        cv.ctx.globalAlpha = 0.20 * k * k;
        rect(cv.ctx, 0, y, VW, 1, P.beam);
      }
      cv.ctx.globalAlpha = 1;
    });
    /* THE HOLE A SHAFT COMES IN BY, one for each shaft and as wide as its
       shaft: a gap in the drift with the light spilling round it. (It was
       one 64 px white bloom for all five, whatever their width, and read
       as a lamp bolted to the edge.) */
    T.holes = [];
    for (var hb = 0; hb < BEAMS.length; hb++) {
      var hw = BEAMS[hb].w + 22, h = T.holes[hb] = makeCanvas(hw, 36);
      h.ctx.save();
      h.ctx.translate(hw / 2, 18); h.ctx.scale(hw / 36, 1);
      g = h.ctx.createRadialGradient(0, 0, 1, 0, 0, 18);
      g.addColorStop(0, 'rgba(255,246,220,0.46)'); g.addColorStop(0.35, 'rgba(255,233,176,0.22)'); g.addColorStop(1, 'rgba(255,233,176,0)');
      h.ctx.fillStyle = g; h.ctx.fillRect(-18, -18, 36, 36);
      h.ctx.restore();
      for (i = 0; i < hw; i++) { var hh = hash(i * 811 + 5 + hb * 77); h.ctx.clearRect(hh % hw, (hh >>> 8) % 36, 1 + (hh >>> 16) % 3, 1); }
    }
    var pl = T.pool = makeCanvas(80, 28);
    g = pl.ctx.createRadialGradient(40, 14, 2, 40, 14, 38);
    g.addColorStop(0, 'rgba(255,233,176,0.34)'); g.addColorStop(1, 'rgba(255,233,176,0)');
    pl.ctx.fillStyle = g; pl.ctx.fillRect(0, 0, 80, 28);
    var sw = T.swirl = makeCanvas(600, 600), c = sw.ctx, r = mulberry32(4242);
    for (var arm = 0; arm < 4; arm++) {
      for (i = 0; i < 1100; i++) {
        var t = r(), rad = 20 + t * 270 + (r() + r() - 1) * 14, an = arm * TAU / 4 + t * 5.2 + (r() - 0.5) * 0.25, q = r();
        c.globalAlpha = 0.3 + q * 0.5;
        c.fillStyle = q > 0.9 ? '#e6d8ff' : (q > 0.5 ? '#b060c8' : '#7a52c4');
        c.fillRect(Math.round(300 + Math.cos(an) * rad), Math.round(300 + Math.sin(an) * rad), q > 0.8 ? 2 : 1, q > 0.93 ? 2 : 1);
      }
    }
    c.globalAlpha = 1;
    var pw = T.paperWide = makeCanvas(VW, VH), paper = (typeof Hum !== 'undefined' && Hum.tiles && Hum.tiles.paper) ? Hum.tiles.paper : null;
    rect(pw.ctx, 0, 0, VW, VH, P.paper);
    if (paper && paper.canvas) for (y = 0; y < VH; y += paper.h) for (x = 0; x < VW; x += paper.w) pw.ctx.drawImage(paper.canvas, x, y);
  }

  function build() {
    if (T.voidT) return;
    bakeSprites();
    bakeVoid();
    bakeDrifters();
    bakeBeams();
    T.lid = bakeEdge(false); T.ground = bakeEdge(true);
    T.teethLid = bakeTeeth(false); T.teethGround = bakeTeeth(true);
    T.col = [bakeColumn(0), bakeColumn(1), bakeColumn(2)];
    T.capStand = [bakeCap(0), bakeCap(1), bakeCap(2)];
    T.capHang = [flipV(T.capStand[0]), flipV(T.capStand[1]), flipV(T.capStand[2])];
    bakeSilhouettes();
    /* the Hum is in no level entry, so nobody else builds it; and the
       mass wears its wallpaper, so it is built first */
    if (typeof Hum !== 'undefined' && Hum.build) Hum.build();
    bakeMass();
    bakeLights();
  }

  /* ====================================================== THE STATE

     Everything the place knows about itself, flat numbers on the
     ledger: a forecast's copy of the ledger copies this one level deep,
     which is all there is of it. */
  var TEL = 1.6, EASE = 0.5;
  var PHASES = ['ADRIFT', 'THE TURN', 'EVERY WHICH WAY', 'LOW TIDE', 'THE SPIRAL', 'LOST AND FOUND'];
  var PHASE_AT = [0, 6, 12, 20, 30];
  var FALL_V = 22;                    /* how fast the far junk and the dust fall, px/s at g = 1 */
  var TL = {};
  function resetTally() {
    TL = { turns: 0, turnsHeld: 0, forcedBack: 0, echoes: 0, lights: 0, storms: 0, stills: 0,
           sideRight: 0, sideBack: 0, stormFallers: 0, sidePops: 0, sinks: 0, nudges: 0,
           humReturns: 0, invT: 0, lightT: 0, time: 0, phase: 0, beamCries: 0,
           hitsTurn: 0, hitsInv: 0, hitsNorm: 0, hitsLight: 0, wasGrace: false };
  }
  resetTally();
  function fresh() {
    return { clock: 0, vis: 0, frame: 0,
             g: 1, dir: 1, gFrom: 1, gTo: 1, t0: -1e9, easeLen: EASE, flip: false, crossed: true,
             tel: false, telK: 0, telDir: 1,
             aFrom: 0, aTo: 0, a0: -1e9, aLen: 1, beamA: 0,
             nextTurn: -1, echo: false, phase: 0, grace: 0, lastSettle: 0,
             fallD: 0, fallV: FALL_V, pale: 0, light: 0, lightEnd: 0, lightTried: false,
             lf: 0, lfT: 0, lfNext: 40, strobe: -1, stormT: 0,
             sideT: 3, windT: 1.5, beamT: 0, humT: 0, funnelX: -1,
             saidTurn: false, warnA: '', warnB: '', warnWait: 0, cryNext: '',
             humGain: 0, lastScore: 0, phaseAt: -1e9, crossAt: -1e9, crossX: 0, crossY: 0, crossDir: 1,
             stormD: 0, fadeAt: -1e9, pullT: 0, spiralK: 0, calm: 0, warpSay: 0, saidWarp: false, over: false,
             physOn: false, mopAt: 14 + (hash(((Math.random() * 1e6) | 0)) % 20) };
  }
  function ensure(Lg) {
    if (!Lg.lost) { Lg.lost = fresh(); Lg.lostC = { sidePops: 0, sinks: 0, nudges: 0 }; resetTally(); }
    return Lg.lost;
  }
  function stateNow() {
    var r = view.run;
    return r && r.ledger && r.ledger.lost ? r.ledger.lost : null;
  }

  /* GRAVITY AT A MOMENT, off the schedule: the one function the doodad's
     physics, every loose thing and Pepper's forecast all read */
  function gAt(S, clk) {
    if (!S) return 1;
    var k = (clk - S.t0) / S.easeLen;
    if (k <= 0) return S.gFrom;
    if (k >= 1) return S.gTo;
    return S.gFrom + (S.gTo - S.gFrom) * smooth(k);
  }
  function beamAt(S, clk) { return S.aFrom + (S.aTo - S.aFrom) * smooth((clk - S.a0) / S.aLen); }

  function say(S, key) {
    if (!S.warnA) S.warnA = key;
    else if (!S.warnB && S.warnA !== key) S.warnB = key;
  }
  function cry(Lg, S, name) {
    if (!Lg.cry) Lg.cry = name;
    else if (!S.cryNext) S.cryNext = name;
  }

  /* IS THIS A FAIR MOMENT TO BEGIN A TURN? The telegraph is fixed, so
     the instant gravity crosses zero is known now, and the rule is about
     that instant: HE HAS JUST CLEARED A COLUMN (its left edge 48..92 px
     behind him) and so the next one is as far off as it can ever be - a
     whole spacing less a stride. A turn is therefore always threaded
     THROUGH: the horn sounds as a column comes up, and down lets go just
     after its far side. With nothing on screen at all, any moment is fair. */
  function okNow(obstacles, run) {
    var ahead = (TEL + EASE / 2) * run.speed, just = false, any = false;
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type !== 'pillar' || ob.gone) continue;
      var xp = ob.x - ahead;
      if (ob.x > run.px - 60 && ob.x < VW + 60) any = true;
      if (xp > run.px - 48 && xp < run.px + 104) return false;
      if (xp <= run.px - 48 && xp > run.px - 92) just = true;
    }
    return just || !any;
  }

  function setG(S, to, lead, len, flip) {
    S.gFrom = gAt(S, S.clock); S.gTo = to; S.t0 = S.clock + lead; S.easeLen = len; S.flip = flip;
  }
  function startTurn(S, Lg) {
    var to = -S.dir;
    setG(S, to, TEL, EASE, true);
    S.tel = true; S.crossed = false; S.telDir = to;
    S.light = 0; S.lightTried = false;
    /* the shafts go round the same way every time, half a turn, and are
       level at the instant gravity is nothing */
    S.aFrom = beamAt(S, S.clock);
    var want = to < 0 ? Math.PI : 0;
    S.aTo = want + Math.ceil((S.aFrom - want) / TAU - 1e-6) * TAU;
    if (S.aTo - S.aFrom < 0.2) S.aTo += TAU;
    S.a0 = S.clock; S.aLen = 2 * (TEL + EASE / 2);
    TL.turns++;
    cry(Lg, S, 'lost.horn');
    if (!S.saidTurn) { S.saidTurn = true; say(S, 'turn'); }
  }
  function turnGap(S) {
    if (S.lf === 1) return 5;
    if (S.phase >= 4) return rand(8, 10);
    if (S.phase >= 3) return 9;
    if (S.phase >= 2) return rand(12, 15);
    return rand(13, 16);
  }

  /* ---- the side junk: born behind a chevron, at the edge, holding
     station until its tell runs out */
  var SIDE_KINDS = [5, 6, 7, 8, 2];           /* shoe, umbrella, book, flip-flop, remote */
  function makeSide(side, y, tell) {
    return { type: 'drop', x: side === 1 ? VW + 14 : -14, y: Math.round(y), vy: 0, vx: side === 1 ? -230 : 85,
             w: 12, spicy: false, gold: false, broken: 0, spin: rand(0, TAU), spinRate: (side === 1 ? 7 : 2.5) * (chance(0.5) ? -1 : 1),
             kind: choose(SIDE_KINDS), pat: 0, clk: 0, fr: -1, side: side, tell: tell, still: false, shot: true,
             sdir: 1, glide: 0, splat: 0.5, cry: side === 1 ? 'lost.chev' : 'lost.whistle' };
  }
  function gapAt(ob) { return Math.round(ob.gapY + (ob.lean || 0)); }
  function spawnSide(S, obstacles, run) {
    var side = chance(0.6) ? 1 : 2, i, ob, best = null, y;
    if (side === 1) {
      /* through the gap of the column it will cross on its way in */
      for (i = 0; i < obstacles.length; i++) {
        ob = obstacles[i];
        if (ob.type !== 'pillar' || ob.gone) continue;
        var xr = ob.x - run.speed * 1.0;
        if (xr > 270 && xr < VW + 20 && (!best || ob.x < best.x)) best = ob;
      }
      if (best) y = gapAt(best) + best.gapH / 2 + (chance(0.5) ? -1 : 1) * rand(0.2, 1) * (best.gapH / 2 - 16);
      else y = chance(0.5) ? rand(CEIL + 30, CEIL + 80) : rand(FLOOR - 80, FLOOR - 30);
      run.born.push(makeSide(1, y, 1.0));
      TL.sideRight++;
    } else {
      /* an overtaker: through the gap he is about to thread, hugging one side of it */
      for (i = 0; i < obstacles.length; i++) {
        ob = obstacles[i];
        if (ob.type !== 'pillar' || ob.gone) continue;
        if (ob.x + 34 > run.px - 20 && (!best || ob.x < best.x)) best = ob;
      }
      if (best) y = gapAt(best) + best.gapH / 2 + (chance(0.5) ? -1 : 1) * rand(0.3, 1) * (best.gapH / 2 - 14);
      else y = rand(CEIL + 50, FLOOR - 50);
      run.born.push(makeSide(2, y, 1.2));
      TL.sideBack++;
    }
  }
  /* the storm's extra fallers: off either edge, behind a chevron */
  function spawnFaller(S, run) {
    var top = chance(0.5), ob = makeDrop(VW - rand(70, 250), false, 0, run, 'plain');
    ob.sdir = top ? 1 : -1; ob.y = top ? CEIL + 5 : FLOOR - 5;
    /* thrown INTO the lane whichever way down is: one thrown against
       gravity goes a little way, stops, and falls back where it came from */
    ob.vy = (top ? 1 : -1) * (gAt(S, S.clock + 0.7) * (top ? 1 : -1) > 0 ? 30 : 150);
    ob.tell = 0.7; ob.shot = true;
    run.born.push(ob);
    TL.stormFallers++;
  }
  function spawnStillGift(S, obstacles, run) {
    var last = null, i;
    for (i = 0; i < obstacles.length; i++) if (obstacles[i].type === 'pillar' && (!last || obstacles[i].x > last.x)) last = obstacles[i];
    var x = Math.max(VW + 24, last ? last.x + 34 + 80 : 0), y = last ? gapAt(last) + last.gapH / 2 : MIDY;
    var ob = makeDrop(x, false, 0, run, chance(0.5) ? 'gold' : 'plain');
    if (!ob.gold) ob.whirl = true;
    ob.y = Math.round(clamp(y, CEIL + 50, FLOOR - 50)); ob.vy = 0; ob.still = true;
    run.born.push(ob);
    TL.stills++;
  }

  /* is a point in a shaft of light? (the doodad, for the choir) */
  function inBeam(S, scroll, px, py) {
    var A = S.beamA;
    for (var i = 0; i < BEAMS.length; i++) {
      var b = BEAMS[i], ax = wrap(b.x - scroll * 0.8, BEAM_W) - 160, th = b.lean + A;
      if (Math.abs((px - ax) * Math.cos(th) + (py - b.y) * Math.sin(th)) < b.w / 2) return true;
    }
    return false;
  }

  /* ====================================================== stepWorld */
  function stepWorld(dt, obstacles, run) {
    var Lg = run.ledger;
    if (!Lg) return;
    var S = ensure(Lg), i, ob;

    /* BACK FROM THE HUM (it raises humOut, and it deleted our phys on the
       way in): gravity is normal, and nothing turns for three seconds */
    if (Lg.humOut || (S.physOn && !Lg.phys)) {
      /* THE SCORE SEAM: what the stay paid is kept apart, and the program
         below runs on the planks passed in the rift, so it resumes where it
         left off instead of leaping three phases */
      S.humGain += (Lg.hum && typeof Lg.hum.gain === 'number') ? Lg.hum.gain : Math.max(0, (run.score || 0) - S.lastScore);
      S.fadeAt = S.vis;
      Lg.humOut = false;
      S.g = S.gFrom = S.gTo = 1; S.dir = 1; S.t0 = -1e9; S.tel = false; S.flip = false; S.crossed = true;
      S.aFrom = S.aTo = 0; S.a0 = -1e9; S.beamA = 0; S.light = 0; S.pale = 0;
      S.lf = 0; S.strobe = -1; Lg.holdDrops = false;
      S.grace = S.clock + 3; S.nextTurn = Math.max(S.nextTurn, S.clock + 3 + rand(1, 4));
      S.sideT = Math.max(S.sideT, 3); S.physOn = false;
      /* THE HUM CAN BE HAD AGAIN (three stays a run): its notebook is
         marked spent so the next stay opens a clean one, and the next
         mass gets its heads-up like the first */
      if (Lg.hum) Lg.hum.done = true;
      S.saidWarp = false;
      TL.humReturns++;
    }
    if (view.force) { applyForce(S, Lg, obstacles, run); view.force = null; }

    S.clock += dt; S.frame++;
    TL.time = run.time || 0;
    if (S.cryNext && !Lg.cry) { Lg.cry = S.cryNext; S.cryNext = ''; }

    /* ---- the program's phase, by pace */
    var sc = (run.score || 0) - S.humGain, ph = 0;
    S.lastScore = run.score || 0;
    for (i = 0; i < PHASE_AT.length; i++) if (sc >= PHASE_AT[i]) ph = i;
    if (ph > S.phase) {
      if (S.phase < 1 && ph >= 1 && S.nextTurn < 0) S.nextTurn = S.clock + 1.2;
      S.phase = ph; S.phaseAt = S.vis;
      if (ph === 2) say(S, 'every');
      else if (ph === 3) say(S, 'tide');
      else if (ph === 4) say(S, 'spiral');
    }
    TL.phase = S.phase;

    /* ---- the mass ahead? then no turn, and gravity goes home first */
    var funnel = null;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.warp && !ob.taken && !ob.gone && ob.x > run.px - 80) funnel = ob;
    }
    if (!funnel && S.funnelX >= 0) { S.nextTurn = Math.max(S.nextTurn, S.clock + 2.5); }
    S.funnelX = funnel ? funnel.x : -1;

    /* ---- LOST AND FOUND */
    if (S.lf === 0 && sc >= S.lfNext && !funnel && S.clock >= S.grace) {
      S.lf = 1; S.lfT = 10; S.lfNext = (Math.floor(sc / 40) + 1) * 40; S.stormT = 0.8;     /* the next one a whole forty on, however far the Hum's double pay jumped the count */
      S.nextTurn = Math.min(S.nextTurn < 0 ? 1e9 : S.nextTurn, S.clock + 1.5);
      /* its banner goes to the head of the queue: this one is never swallowed */
      S.warnB = S.warnA; S.warnA = 'found'; S.warnWait = 0; S.phaseAt = S.vis;
      cry(Lg, S, 'lost.found'); TL.storms++;
    } else if (S.lf === 1) {
      S.lfT -= dt;
      S.strobe = Math.floor(S.clock / 0.42) % STROBE.length;
      S.stormT -= dt;
      if (S.stormT <= 0 && !run.grace && !funnel) { spawnFaller(S, run); S.stormT = rand(1.1, 1.7); }     /* nothing is thrown at the way down */
      if (S.lfT <= 0 && !S.tel) {
        S.lf = 2; S.lfT = 4; S.strobe = -1; Lg.holdDrops = true;
        spawnStillGift(S, obstacles, run);
        cry(Lg, S, 'lost.beam');
      }
    } else if (S.lf === 2) {
      S.lfT -= dt;
      if (S.lfT <= 0) { S.lf = 0; Lg.holdDrops = false; S.nextTurn = S.clock + rand(3, 5); S.sideT = 2.5; }
    }

    /* ---- gravity now */
    S.g = gAt(S, S.clock);
    if (S.flip && !S.crossed && S.clock >= S.t0 + S.easeLen / 2) {
      S.crossed = true; cry(Lg, S, 'lost.float');
      /* the instant itself: a ring from him, a flash, a shudder, the drifts shedding */
      S.crossAt = S.clock; S.crossX = run.px; S.crossY = run.py; S.crossDir = S.gTo < 0 ? -1 : 1;
      Lg.shake = 1.5;                      /* a nudge, not a blow (2.2 until 2026-11-21) */
    }
    if (S.tel && S.clock >= S.t0 + S.easeLen) {
      S.tel = false; S.dir = S.gTo < 0 ? -1 : 1; S.lastSettle = S.clock;
      cry(Lg, S, 'lost.settle');
      if (!Lg.shake) Lg.shake = 1.2;
      if (S.echo) { S.echo = false; S.nextTurn = S.clock + turnGap(S); }
      else if (S.phase >= 4 && S.lf === 0 && chance(0.35)) { S.echo = true; S.nextTurn = S.t0 + 3 - TEL; TL.echoes++; }
      else S.nextTurn = S.clock + turnGap(S) - (TEL + EASE);
    }
    S.telK = S.tel ? clamp((S.clock - (S.t0 - TEL)) / TEL, 0, 1) : 0;
    if (S.g < 0) TL.invT += dt;

    /* ---- shall a turn begin? */
    if (!S.tel) {
      if (funnel) {
        if (S.dir < 0 && okNow(obstacles, run)) { startTurn(S, Lg); TL.forcedBack++; }
      } else if (S.phase >= 1 && S.lf !== 2 && S.nextTurn >= 0 && S.clock >= S.nextTurn && S.clock >= S.grace) {
        if (okNow(obstacles, run)) startTurn(S, Lg);
        else TL.turnsHeld++;
      }
    }

    /* ---- LOW TIDE's light spells: once between two turns, if there is room */
    if (S.phase >= 3 && S.lf === 0 && !S.tel && !funnel) {
      if (S.light === 0 && !S.lightTried && S.clock - S.lastSettle > 1.0 && S.nextTurn - S.clock > 5.4) {
        S.lightTried = true;
        if (chance(0.6)) { S.light = 1; S.lightEnd = S.clock + 4.3; setG(S, S.dir * 0.6, 0.3, 0.9, false); cry(Lg, S, 'lost.tide'); TL.lights++; }
      } else if (S.light === 1 && S.clock >= S.lightEnd) { S.light = 0; setG(S, S.dir, 0, 0.9, false); }
    }
    if (S.light === 1) TL.lightT += dt;
    S.pale = approach(S.pale, S.light === 1 ? 1 : 0, dt * 1.5);

    /* ---- his physics. Inside a turn's float the flap is gentled and a
       drag holds him, so the moment of nothing is a moment and not a
       launch; in a light spell the flap is scaled to rise what it always
       rises. Outside both, the ledger carries nothing at all. */
    var ag = Math.abs(S.g), easing = S.clock >= S.t0 && S.clock < S.t0 + S.easeLen;
    if (S.g === 1 && !S.tel && !easing) {
      if (Lg.phys) delete Lg.phys;
      S.physOn = false;
    } else {
      var ph2 = Lg.lostPhys || (Lg.lostPhys = { g: 1, flap: 1, drag: 0 });
      ph2.g = S.g;
      ph2.flap = ag < 1 ? Math.max(0.42, Math.sqrt(ag)) : 1;
      ph2.drag = (S.flip && easing) ? 3.2 * (1 - ag) : 0;
      Lg.phys = ph2; S.physOn = true;
    }

    /* ---- the picture's own numbers */
    S.beamA = beamAt(S, S.clock);
    var slow = (S.tel && S.clock < S.t0) ? 0.3 : (S.lf === 2 ? 0.06 : (S.light === 1 ? 0.12 : 1));
    S.spiralK = approach(S.spiralK, S.phase >= 4 ? 1 : 0, dt * 0.5);
    S.calm = approach(S.calm, S.lf === 2 ? 1 : 0, dt * 2.5);
    S.warpSay = (funnel && funnel.x < VW + 30 && funnel.x > run.px + 30) ? 1 : 0;
    if (S.warpSay && !S.saidWarp) { S.saidWarp = true; cry(Lg, S, 'funnelHint'); }
    S.fallV += (S.g * FALL_V * slow - S.fallV) * Math.min(1, dt * 3.5);

    /* ---- THE SPIRAL: the gaps lean toward up while they are far off */
    if (S.phase >= 4) {
      var up = S.g > 0 ? -1 : 1;
      for (i = 0; i < obstacles.length; i++) {
        ob = obstacles[i];
        if (ob.type !== 'pillar' || ob.hum || ob.lean === undefined) continue;
        if (ob.x < run.px + 140 || ob.x > VW + 30) continue;
        var lo = Math.max(-26, CEIL + 34 - ob.gapY), hi = Math.min(26, FLOOR - 34 - ob.gapH - ob.gapY);
        ob.lean = clamp(ob.lean + up * 14 * dt, Math.min(lo, 0), Math.max(hi, 0));
      }
    }

    /* ---- EVERY WHICH WAY */
    if (S.phase >= 2 && S.lf !== 2 && !funnel && S.clock >= S.grace) {
      S.sideT -= dt;
      if (S.sideT <= 0 && !run.grace && !run.under) {
        spawnSide(S, obstacles, run);
        S.sideT = S.lf === 1 ? rand(1.8, 2.6) : (S.phase >= 4 ? rand(2.6, 4.2) : (S.phase >= 3 ? rand(3.2, 5) : rand(5, 8)));
      }
    }

    /* ---- the place's own voice */
    S.windT -= dt;
    if (S.windT <= 0) { cry(Lg, S, 'lost.wind'); S.windT = rand(4.5, 7); }
    S.beamT -= dt;
    if (S.beamT <= 0 && inBeam(S, run.scroll, run.px, run.py)) { cry(Lg, S, 'lost.beam'); S.beamT = 5; TL.beamCries++; }
    if (funnel && funnel.x < VW + 40) {
      S.humT -= dt;
      if (S.humT <= 0) {
        var far = funnel.x - run.px;
        cry(Lg, S, far < 110 ? 'lost.hum3' : (far < 230 ? 'lost.hum2' : 'lost.hum1'));
        S.humT = 0.5;
      }
    }

    /* ---- the banners, one at a time */
    if (S.warnWait > 0) S.warnWait -= dt;
    else if (S.warnA) { Lg.warn = S.warnA; S.warnA = S.warnB; S.warnB = ''; S.warnWait = 2.7; }

    /* (the checks' count of saves, by what gravity was doing) */
    if (run.grace && !TL.wasGrace) {
      if (S.flip && S.clock > S.t0 - 0.2 && S.clock < S.t0 + S.easeLen + 1.6) TL.hitsTurn++;
      else if (S.light === 1) TL.hitsLight++;
      else if (S.g < 0) TL.hitsInv++;
      else TL.hitsNorm++;
    }
    TL.wasGrace = !!run.grace;

    var C = Lg.lostC;
    if (C) { TL.sidePops = C.sidePops; TL.sinks = C.sinks; TL.nudges = C.nudges; }
  }

  /* the backdrop's clock runs in every state, so the place is alive at
     GET READY and goes on drifting past a doodad who has just ended */
  function stepScreen(dt, state, run) {
    if (!run || !run.ledger) return;
    var S = ensure(run.ledger);
    S.vis += dt;
    S.fallD += S.fallV * dt;
    S.over = state === 'dying' || state === 'dead' || state === 'entry';     /* no arrows over a results card */
    if (S.lf === 1) S.stormD += 170 * dt;                 /* the storm's pour, behind the lane */
    /* the 0.42 s of the pull: nothing else is stepped then, so the tear runs here */
    var obs = view.obs, pull = false;
    if (obs) for (var i = 0; i < obs.length; i++) if (obs[i].warp && obs[i].taken && !obs[i].hum) pull = true;
    S.pullT = pull && state === 'play' ? S.pullT + dt : 0;
  }

  /* the headless review's hook: put the program somewhere */
  function applyForce(S, Lg, obstacles, run) {
    var f = view.force;
    if (f === 'turn') { S.phase = Math.max(S.phase, 1); S.nextTurn = S.clock; }
    else if (f === 'now') { S.phase = Math.max(S.phase, 1); startTurn(S, Lg); }
    else if (f === 'storm') { S.lfNext = 0; }
    else if (f === 'still') { S.lf = 1; S.lfT = 0; }
    else if (f === 'tide') { S.phase = Math.max(S.phase, 3); S.light = 1; S.lightEnd = S.clock + 4.6; setG(S, S.dir * 0.6, 0.3, 0.9, false); }
    else if (f === 'spiral') { S.phase = 4; }
    else if (f === 'side') { S.phase = Math.max(S.phase, 2); S.sideT = 0; }
    else if (f === 'mop') { S.mopAt = S.vis - 28; }
  }

  /* ====================================================== DRAWING */
  var MENU = fresh();
  function sceneFor(run, scroll) {
    var S = run && run.ledger && run.ledger.lost;
    if (S) return S;
    MENU.vis = scroll / 30; MENU.fallD = MENU.vis * FALL_V; MENU.beamA = 0; MENU.mopAt = 1e9; MENU.fadeAt = -1e9;
    return MENU;
  }

  /* WHERE THE SHAFTS ARE THIS FRAME, worked out once in the backdrop and
     read by everything that asks "is this in the light?" - the dust, the
     things behind the lane, the holes they come in by */
  var BX = [], BC = [], BSn = [], BN = 0;
  function shaftGeom(scroll, S) {
    var A = S.beamA, i, n = BEAMS.length, twice = S.lf === 1;
    BN = 0;
    for (i = 0; i < n; i++) {
      BX[BN] = wrap(BEAMS[i].x - scroll * 0.8, BEAM_W) - 160;
      BC[BN] = Math.cos(BEAMS[i].lean + A); BSn[BN] = Math.sin(BEAMS[i].lean + A); BN++;
    }
    /* LOST AND FOUND: every shaft has a twin, half a loop on */
    if (twice) for (i = 0; i < n; i++) {
      BX[BN] = wrap(BEAMS[i].x + BEAM_W / 2 + 37 - scroll * 0.8, BEAM_W) - 160;
      BC[BN] = Math.cos(-BEAMS[i].lean * 0.7 + A); BSn[BN] = Math.sin(-BEAMS[i].lean * 0.7 + A); BN++;
    }
  }
  function beamOf(j) { return BEAMS[j % BEAMS.length]; }
  function inShaft(x, y) {
    for (var j = 0; j < BN; j++) {
      var b = beamOf(j);
      if (Math.abs((x - BX[j]) * BC[j] + (y - b.y) * BSn[j]) < b.w / 2) return true;
    }
    return false;
  }

  function drawShafts(ctx, S) {
    var a0 = ctx.globalAlpha, op = ctx.globalCompositeOperation;
    var tone = S.strobe >= 0 ? STROBE[S.strobe] : 'base';
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a0 * (1 - 0.45 * (S.pale || 0)) * (1 - 0.4 * (S.calm || 0));
    for (var j = 0; j < BN; j++) {
      var b = beamOf(j), i = j % BEAMS.length;
      if ((BX[j] < -260 || BX[j] > VW + 260) && Math.abs(BSn[j]) < 0.5) continue;
      var tex = T.beam[i][tone] || T.beam[i].base;
      ctx.save();
      ctx.translate(Math.round(BX[j]), b.y);
      ctx.rotate(Math.atan2(BSn[j], BC[j]));
      ctx.drawImage(tex.canvas, -b.w / 2, -BEAM_LEN / 2);
      ctx.restore();
    }
    ctx.globalAlpha = a0;
    ctx.globalCompositeOperation = op;
  }

  /* the dust: a steady rain along gravity, each mote a short streak
     pointing the way it falls; warm in a shaft, dim out of one */
  function drawMotes(ctx, scroll, S) {
    var i, hot = S.strobe >= 0 ? BEAM_COLS[STROBE[S.strobe]] : '#fff3d0';
    /* at the instant down is nothing, half the dust in the place catches the light */
    var floatK = S.flip ? 1 - Math.min(1, Math.abs(S.g)) : 0;
    var len = Math.abs(S.fallV) > 8 ? 2 : 1;
    for (i = 0; i < MOTES.length; i++) {
      var m = MOTES[i];
      var x = wrap(m.x0 - scroll * 0.9 + Math.sin(S.vis * 0.7 + m.sway) * 5, MOTE_W) - 20;
      if (x < 0 || x >= VW) continue;
      var y = CEIL + wrap(m.y0 + S.fallD * m.fall * 2.4, LANE), lit = inShaft(x, y);
      if (!lit && floatK > 0.5 && (i & 1)) { ctx.fillStyle = '#d9c8ff'; ctx.fillRect(x | 0, y | 0, 1, 1); continue; }
      ctx.fillStyle = lit ? hot : '#5a3a98';
      ctx.fillRect(x | 0, y | 0, lit && m.big ? 2 : 1, len);
    }
  }

  /* the crossing: for a second after down is nothing, each drift sheds
     a line of specks that fall across the lane to the other side */
  function drawShed(ctx, S) {
    var age = S.clock - S.crossAt;
    if (!(age >= 0 && age < 1.3)) return;
    var from = S.crossDir < 0 ? FLOOR - 2 : CEIL + 2, to = S.crossDir < 0 ? CEIL + 2 : FLOOR - 2;
    for (var i = 0; i < 56; i++) {
      var h = hash(i * 7717 + 3), k = age / (0.7 + (h % 60) / 100);
      if (k >= 1) continue;
      var y = from + (to - from) * k * k, x = (h >>> 7) % VW;
      ctx.fillStyle = i % 3 ? '#d9c8ff' : '#fff3d0';
      ctx.fillRect(x, Math.round(y), 1, 3 + (i % 3));
    }
  }

  /* PAIRS. This is where the other sock went - so now and then, behind
     the lane, two socks of one pattern find each other: one comes in from
     each side, they turn once round one another, and they leave together
     toward the light. Small, unrimmed and silent like everything else
     back there; one pair at a time; never in the storm or the stillness.
     It is all a function of the backdrop's clock: nothing is stored, no
     dice are rolled, and a frame nobody steps holds it still. */
  var PAIR_EVERY = 26, PAIR_AT = 7, PAIR_MEET = 3.2, PAIR_TURN = 1.6, PAIR_LEN = 9;
  function drawPair(ctx, S, row) {
    var n = Math.floor(S.vis / PAIR_EVERY), t = S.vis - n * PAIR_EVERY - PAIR_AT;
    if (t < 0 || t >= PAIR_LEN || S.lf) return;
    var h = hash(n * 7919 + 13), sp = SPR['sock' + (h % SOCK_PALS.length)];
    var mx = 250 + (h >>> 4) % 130, my = CEIL + 62 + (h >>> 12) % (LANE - 124);
    var ax, ay, bx, by, fa, fb, k;
    if (t < PAIR_MEET) {
      /* each from its own side, tumbling, slowing as they near */
      k = smooth(t / PAIR_MEET);
      ax = lerp(-16, mx - 9, k); ay = my + 34 * (1 - k) + Math.sin(t * 2.2) * 3 * (1 - k);
      bx = lerp(VW + 16, mx + 9, k); by = my - 28 * (1 - k) + Math.cos(t * 1.9) * 3 * (1 - k);
      fa = turnFrame((1 - k) * 5.5); fb = turnFrame(-(1 - k) * 6.5);
    } else if (t < PAIR_MEET + PAIR_TURN) {
      /* once round each other, closing */
      k = (t - PAIR_MEET) / PAIR_TURN;
      var an = smooth(k) * TAU, rr = 9 - 3 * k;
      ax = mx - Math.cos(an) * rr; ay = my - Math.sin(an) * rr * 0.7;
      bx = mx + Math.cos(an) * rr; by = my + Math.sin(an) * rr * 0.7;
      fa = fb = 0;
    } else {
      /* and away, side by side, up the light */
      k = t - PAIR_MEET - PAIR_TURN;
      var d = k * 8 + k * k * 11, th = S.beamA + LEAN, bob = Math.sin(k * 5) * 1.5;
      ax = mx - 6 + Math.sin(th) * d; ay = my - Math.cos(th) * d + bob;
      bx = mx + 6 + Math.sin(th) * d; by = my - Math.cos(th) * d - bob;
      fa = fb = 0;
    }
    /* at the size they were typed (the small things round them are three
       quarters of it), so the two can be seen to be socks, and a pair;
       no rim - only what kills wears one - and faint until they are close */
    var a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * (t < PAIR_MEET ? 0.5 + 0.5 * smooth(t / PAIR_MEET) : 1);
    blitLane(ctx, sp.pile, sp.Dp, fa, row, ax, ay);
    blitLane(ctx, sp.pile, sp.Dp, fb, row, bx, by);
    ctx.globalAlpha = a0;
  }

  var STREAM_DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function drawBackdrop(ctx, scroll, obstacles, run) {
    view.run = run || null; view.obs = obstacles || null;
    var S = sceneFor(run, scroll), i, o, sp, x, y;
    var row = Math.cos(S.beamA) >= 0 ? 0 : 1;          /* lit from above, or from below */
    shaftGeom(scroll, S);
    tileX(ctx, T.voidT.canvas, scroll * 0.1, 0);
    /* LOW TIDE: the whole pit washes out to lilac while down is hardly there */
    if (S.pale > 0.02) Tint.rect(ctx, 0, 0, VW, VH, '#a890e0', 3.4 * S.pale);
    /* LOST AND FOUND: the void itself beats in the strobe's colour */
    if (S.strobe >= 0) Tint.rect(ctx, 0, 0, VW, VH, BEAM_COLS[STROBE[S.strobe]], 2.4 * (1 - wrap(S.clock / 0.42, 1)));
    tileX(ctx, T.streams.canvas, scroll * 0.18 + S.vis * 1.5, 0);
    /* THE SPIRAL: the far specks wind round the middle of the screen */
    if (S.spiralK > 0.02) {
      var a0 = ctx.globalAlpha;
      ctx.save();
      ctx.globalAlpha = a0 * S.spiralK;
      ctx.translate(VW / 2, VH / 2);
      ctx.rotate(S.vis * 0.22 * (row ? -1 : 1));
      ctx.drawImage(T.swirl.canvas, -T.swirl.w / 2, -T.swirl.h / 2);
      ctx.restore();
      ctx.globalAlpha = a0;
    }
    /* far: chairs, a mattress, doors, a wheel */
    for (i = 0; i < FAR.length; i++) {
      o = FAR[i]; sp = SPR[o.k];
      x = wrap(o.x0 - scroll * 0.25 + o.vx * S.vis, FAR_W) - 60;
      if (x < -30 || x > VW + 30) continue;
      blit(ctx, sp.far, sp.D, turnFrame(o.ph + S.vis * o.rate), row, x, wrap(o.y0 + o.vy * S.vis + S.fallD * o.fall, MID_H) - 30);
    }
    /* and once a run, very far off, the mop, end over end */
    var mt = S.vis - S.mopAt;
    if (mt > 0 && mt < 70) {
      sp = SPR.mop;
      blit(ctx, sp.far, sp.D, turnFrame(mt * 0.9), row, VW + 30 - mt * 8, 70 + Math.sin(mt * 0.2) * 30);
    }
    /* mid: the single socks and everything else, each on its own heading;
       in the storm they pour across from all four sides */
    var sd = S.stormD || 0;
    for (i = 0; i < MID.length; i++) {
      o = MID[i]; sp = SPR[o.k];
      var dir = STREAM_DIR[i & 3];
      x = wrap(o.x0 - scroll * o.par + o.vx * S.vis + dir[0] * sd, MID_W) - 120;
      if (x < -20 || x > VW + 20) continue;
      y = wrap(o.y0 + o.vy * S.vis + S.fallD * o.fall + dir[1] * sd, MID_H) - 30;
      blit(ctx, inShaft(x, y) ? sp.shine : sp.mid, sp.Dm, turnFrame(o.ph + S.vis * o.rate), row, x, y);
    }
    if (run) drawPair(ctx, S, row);
    /* THE BIG ONES, nearest of all that is behind the lane: a sweater with
       its arms out, jeans, a sneaker, a teddy... dim violet out of the
       light, their own colours in it. NEARER IS BIGGER AND GOES BY FASTER:
       the furniture is far and tiny (0.25), the small things between
       (0.30..0.40), and these pass at 0.55, in front of both. (They rode
       0.30, behind the small things, until 2026-11-21: the biggest things
       in the picture were its farthest.) */
    for (i = 0; i < BIGS.length; i++) {
      o = BIGS[i]; sp = SPR[o.k];
      x = wrap(o.x0 - scroll * 0.55 + o.vx * S.vis, BIG_W) - 120;
      if (x < -50 || x > VW + 50) continue;
      y = wrap(o.y0 + o.vy * S.vis + S.fallD * o.fall, BIG_H) - 70;
      blit(ctx, inShaft(x, y) ? sp.shine : sp.big, sp.D, bigFrame(o.ph + S.vis * o.rate), row, x, y);
    }
    drawShafts(ctx, S);
    drawMotes(ctx, scroll, S);
    drawShed(ctx, S);
    /* the stillness: everything but the one gift steps back */
    if (S.calm > 0.02) Tint.rect(ctx, 0, 0, VW, VH, P.void0, 5 * S.calm);
    /* (The phase's name used to be written here in dust for four seconds.
       The columns cut it in half - "EVERY W  H WAY" - and it read as a
       fault; every phase has its banner, so the dust says nothing now.) */
  }

  /* the arrows that say which way things are about to fall: big, just
     inside both edges, while the turn is being announced */
  function drawArrows(ctx, S, bottom) {
    if (S.over) return;
    var g, x;
    if (S.tel && S.telK > 0) {
      if (Math.floor(S.clock * 5) % 3 === 2) return;
      g = S.telDir < 0 ? '▲' : '▼';
      var off = Math.round(wrap(S.clock * 60, 60)), o = { scale: 3, colour: S.telK > 0.75 ? P.chevronHot : P.chevron, outline: P.outline };
      for (x = -off; x < VW + 8; x += 60) Font.draw(ctx, g, x + 20, bottom ? FLOOR - 24 : CEIL + 4, o);
    } else if (S.dir < 0 && !bottom) {
      /* and while down stays up: four small arrows on the edge that is now the floor */
      for (x = 60; x < VW; x += 120) Font.draw(ctx, '▲', x - 3, 3, { scale: 1, colour: P.chevron, outline: P.outline });
    }
  }
  function drawEdge(ctx, scroll, bottom) {
    var S = sceneFor(view.run, scroll), y0 = bottom ? FLOOR : 0, H = bottom ? VH - FLOOR : CEIL, i;
    var lit = (Math.cos(S.beamA) >= 0) !== bottom;      /* is this the edge the light comes in over? */
    var a0 = ctx.globalAlpha, fade = clamp((S.vis - S.fadeAt) / 0.4, 0, 1), op;
    /* back from the Hum the drifts come up out of nothing over 0.4 s */
    ctx.globalAlpha = a0 * fade;
    tileX(ctx, (bottom ? T.ground : T.lid).canvas, scroll, y0);
    for (i = 0; i < CHURN.length; i++) {
      var o = CHURN[i];
      if (o.bottom !== bottom) continue;
      var x = wrap(o.x0 - scroll, EDGE_W + 40) - 20, sp = SPR[o.k];
      blit(ctx, sp.edge, sp.Dp, turnFrame(o.ph + S.vis * o.rate), bottom ? 1 : 0, x, bottom ? FLOOR + 11 + o.y : CEIL - 11 - o.y);
    }
    var tone = S.strobe >= 0 ? BEAM_COLS[STROBE[S.strobe]] : P.beam;
    if (lit) {
      /* THE LIGHT'S EDGE: the whole drift glows, the glow reaches 20 px
         into the lane, and each shaft comes in by a bright ragged hole */
      Tint.rect(ctx, 0, y0, VW, H, tone, 1.8);
      ctx.drawImage((bottom ? T.glowUp : T.glowDown).canvas, 0, bottom ? FLOOR - 20 : CEIL);
      tileX(ctx, (bottom ? T.teethGround : T.teethLid).canvas, scroll, bottom ? FLOOR : CEIL - 9);
    } else {
      /* THE DOWN EDGE: dull teeth in a darker bank */
      tileX(ctx, (bottom ? T.teethGround : T.teethLid).canvas, scroll, bottom ? FLOOR : CEIL - 9);
      Tint.rect(ctx, 0, y0, VW, H, P.void0, 7);
    }
    /* where each shaft meets this edge: its hole (lit side) or its pool */
    op = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'lighter';
    var ey = bottom ? FLOOR : CEIL;
    for (i = 0; i < BN; i++) {
      if (Math.abs(BC[i]) < 0.3) continue;
      var b = beamOf(i), hx = Math.round(BX[i] - BSn[i] * (ey - b.y) / BC[i]);
      if (hx < -40 || hx > VW + 40) continue;
      var t = lit ? T.holes[i % BEAMS.length] : T.pool;
      ctx.drawImage(t.canvas, Math.round(hx - t.w / 2), bottom ? ey - (lit ? 18 : 6) : ey - t.h + (lit ? 18 : 6));
    }
    ctx.globalCompositeOperation = op;
    ctx.globalAlpha = a0;
    drawArrows(ctx, S, bottom);
  }
  function drawCeiling(ctx, scroll) { drawEdge(ctx, scroll, false); }
  function drawFloor(ctx, scroll) { drawEdge(ctx, scroll, true); }

  function drawMenuBackdrop(ctx, scroll) {
    var keepRun = view.run, keepObs = view.obs;
    drawBackdrop(ctx, scroll, null, null);
    view.run = null;
    drawCeiling(ctx, scroll);
    drawFloor(ctx, scroll);
    ctx.drawImage(T.vig.canvas, 0, 0);
    view.run = keepRun; view.obs = keepObs;
  }

  /* under the doodad: the ring that goes out from him at the instant
     down is nothing */
  function drawOverlay(ctx, obstacles, run) {
    var S = run && run.ledger && run.ledger.lost;
    if (!S) return;
    var age = S.clock - S.crossAt;
    if (age >= 0 && age < 0.7) {
      var a0 = ctx.globalAlpha, r = 12 + age * 260;
      ctx.globalAlpha = a0 * (1 - age / 0.7) * 0.8;
      ctx.strokeStyle = '#fff6dc'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(Math.round(S.crossX), Math.round(S.crossY), r, 0, TAU); ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = '#d9c8ff';
      ctx.beginPath(); ctx.arc(Math.round(S.crossX), Math.round(S.crossY), r * 0.72, 0, TAU); ctx.stroke();
      ctx.globalAlpha = a0;
    }
  }

  /* last on the room layer: the flash of a turn, the pit's falloff, and -
     on the way down into the Hum - the picture tearing into bands that
     slide apart, with the Hum's wallpaper behind them */
  var TEAR = 7;
  function postBg(ctx, run, state) {
    var S = run && run.ledger && run.ledger.lost;
    if (S) {
      var age = S.clock - S.crossAt;
      if (age >= 0 && age < 0.16) Tint.rect(ctx, 0, 0, VW, VH, '#fff6dc', 3 * (1 - age / 0.16));
    }
    ctx.drawImage(T.vig.canvas, 0, 0);
    if (S && S.pullT > 0) {
      var k = clamp(S.pullT / 0.4, 0, 1), bh = Math.ceil(VH / TEAR), paper = T.paperWide;
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      for (var i = 0; i < TEAR; i++) {
        var y = i * bh, h = Math.min(bh, VH - y), dx = Math.round(k * k * (VW + 20) * (0.55 + (hash(i * 97) % 40) / 100)) * (i % 2 ? 1 : -1);
        ctx.drawImage(ctx.canvas, 0, y, VW, h, dx, y, VW, h);
        if (dx > 0) ctx.drawImage(paper.canvas, 0, y, Math.min(VW, dx), h, 0, y, Math.min(VW, dx), h);
        else if (dx < 0) ctx.drawImage(paper.canvas, Math.max(0, VW + dx), y, Math.min(VW, -dx), h, Math.max(0, VW + dx), y, Math.min(VW, -dx), h);
        /* the torn edge */
        ctx.fillStyle = P.lamp;
        ctx.fillRect(dx > 0 ? Math.min(VW, dx) - 1 : Math.max(0, VW + dx), y, 1, h);
      }
      ctx.restore();
    }
  }

  /* over the doodad, under the HUD: lint close to the lens - a dozen soft
     flecks going by faster than the lane, harmless and pale - and, while
     the mass is coming, its two lines in the top third, clear of it */
  function drawFront(ctx, run, state) {
    var scroll = run && run.scroll ? run.scroll : 0, S = run && run.ledger && run.ledger.lost, fd = S ? S.fallD : 0;
    var a0 = ctx.globalAlpha;
    for (var i = 0; i < 12; i++) {
      var h = hash(i * 2713 + 11), x = Math.round(wrap((h % 700) - scroll * (1.25 + (i % 3) * 0.12), 700)) - 60;
      if (x < -6 || x > VW) continue;
      var y = CEIL + Math.round(wrap((h >>> 10) % LANE + fd * 1.6, LANE)), big = i % 4 === 0;
      ctx.globalAlpha = a0 * 0.16;
      rect(ctx, x - 1, y, big ? 6 : 4, big ? 3 : 2, '#b79ae6');
      rect(ctx, x, y - 1, big ? 4 : 2, big ? 5 : 4, '#b79ae6');
    }
    ctx.globalAlpha = a0;
    if (S && S.warpSay > 0 && state === 'play' && Math.floor(S.vis * 4) % 5 !== 4) {
      Font.draw(ctx, WARP_SAYS[0], VW / 2, 188, { scale: 2, colour: '#fff7c2', align: 'center', outline: P.outline });
      Font.draw(ctx, WARP_SAYS[1], VW / 2, 207, { scale: 1, colour: '#e9dfc3', align: 'center', outline: P.outline });
    }
  }

  /* ---------------------------------------------------- the columns */
  function drawColumnAt(ctx, tile, x, y, h, off) {
    var done = 0;
    while (done < h) {
      var sy = wrap(off + y + done, COL_H), n = Math.min(COL_H - sy, h - done);
      ctx.drawImage(tile, 0, sy, 34, n, x, y + done, 34, n);
      done += n;
    }
  }
  function drawPillar(ctx, ob) {
    var x = Math.round(ob.x);
    if (x > VW + 8 || x + 42 < 0) return;
    var gy = gapAt(ob), topEnd = gy - 9, botY = gy + ob.gapH, colY = botY + 9;
    var tile = T.col[(ob.v | 0) % 3].canvas, off = ob.off | 0;
    if (topEnd > CEIL) drawColumnAt(ctx, tile, x, CEIL, topEnd - CEIL, off);
    if (FLOOR > colY) drawColumnAt(ctx, tile, x, colY, FLOOR - colY, off + 71);
    ctx.drawImage(T.capHang[(ob.capT | 0) % 3].canvas, x - 4, topEnd);
    ctx.drawImage(T.capStand[(ob.capB | 0) % 3].canvas, x - 4, botY);
  }

  /* ---------------------------------------------------- the mass */
  function drawMass(ctx, ob) {
    var x = Math.round(ob.x + ob.dx), y = Math.round(ob.y + ob.dy);
    if (x - 70 > VW || x + 70 < 0) return;
    var age = ob.age || 0, left = x - MASS_W / 2, top = y - MASS_H / 2, s, tick = Math.floor(age * 7);
    /* the patch of tube light it stands in: hard-edged, off-square, wrong */
    Tint.rect(ctx, left - 22, top - 14, MASS_W + 36, MASS_H + 30, P.lamp, 1.5);
    Tint.rect(ctx, left - 6, top - 8, MASS_W + 22, MASS_H + 12, P.lamp, 1.3);
    ctx.drawImage(T.mass.canvas, left - MASS_PAD_X, top - MASS_PAD_Y);
    if (ob.taken) { ctx.drawImage(T.massY.canvas, left, top); return; }
    for (s = 0; s < MASS_W / 5; s++) {
      /* a slice holds for a few ticks, then is the other thing */
      var h = hash(s * 131 + Math.floor((tick + (hash(s * 17) % 5)) / 3) * 977 + (ob.seed | 0));
      if (h % 7 < 2) ctx.drawImage(T.massY.canvas, s * 5, 0, 5, MASS_H, left + s * 5, top, 5, MASS_H);
    }
    /* one whole row tears sideways now and then */
    var tr = hash(tick * 53 + 7);
    if (tr % 4 === 0) {
      var ry = (tr >>> 4) % (MASS_H - 6);
      ctx.drawImage(T.massY.canvas, 0, ry, MASS_W, 3, left + ((tr >>> 12) % 9) - 4, top + ry, MASS_W, 3);
    }
  }

  /* ---------------------------------------------------- the inhaler */
  function boonY(ob) { return ob.y + ob.dy + Math.sin((ob.phase || 0) + (ob.age || 0) * 2.1) * 5; }
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    var x = Math.round(ob.x + ob.dx), y = Math.round(boonY(ob));
    if (x < -30 || x > VW + 30) return;
    var pulse = 0.8 + 0.2 * Math.sin((ob.phase || 0) + (ob.age || 0) * 2.6), r = Math.round(18 + pulse * 6);
    glow(ctx, x, y, r, 'rgba(147,216,189,' + (0.7 * pulse).toFixed(3) + ')', 'rgba(95,174,154,' + (0.3 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    var sp = SPR.inhaler;
    blit(ctx, sp.gift, sp.D, 0, 0, x, y);
    /* a breath of mist off the mouthpiece now and then */
    var k = wrap((ob.age || 0) * 0.6 + (ob.phase || 0), 1);
    if (k < 0.5) { dot(ctx, x + 6 + Math.round(k * 10), y + 4 - Math.round(k * 4), P.lifePale); dot(ctx, x + 8 + Math.round(k * 12), y + 5, '#e8fff6'); }
  }

  function drawObstacle(ctx, ob) {
    if (ob.hum) { Hum.drawObstacle(ctx, ob); return; }
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'boon') { if (ob.warp) drawMass(ctx, ob); else drawBoon(ctx, ob); }
    else if (ob.type === 'drop') { if (ob.broken > 0) drawDropSplat(ctx, ob); else drawDrop(ctx, ob); }
  }

  /* ---------------------------------------------------- loose things */
  var JUNK = ['sock', 'lid', 'remote', 'key', 'mitten', 'shoe', 'umbrella', 'book', 'flipflop'];
  function giftOf(ob) {
    if (ob.gold) return 'gsock';
    if (ob.spicy) return 'puff';
    if (ob.sour) return 'half';
    if (ob.whirl) return 'coffee';
    return '';
  }
  function spriteOf(ob) {
    var k = JUNK[ob.kind | 0] || 'sock';
    return SPR[k === 'sock' ? 'sock' + ((ob.pat | 0) % SOCK_PALS.length) : k];
  }
  /* A GIFT GLOWS AND A HAZARD NEVER DOES, and the light is the house's
     own: the room says `giftGlow` and the engine lays the same soft glow
     behind every gift in rooms 5 to 7, kind by kind, just before drawDrop.
     So this bay lays none of its own (it did, until 2026-11-21). */
  function lightRow() { var S = stateNow(); return S && Math.cos(S.beamA) < 0 ? 1 : 0; }

  function drawDrop(ctx, ob) {
    if (ob.hum) { Hum.drawDrop(ctx, ob); return; }
    var x = Math.round(ob.x), y = Math.round(ob.y), g = giftOf(ob);
    if (ob.tell > 0) {
      /* not here yet: a chevron at the edge it is coming in over */
      var hot = ob.tell < 0.35, o = { scale: 2, colour: hot ? P.chevronHot : P.chevron, outline: P.outline };
      var on = Math.floor((ob.age || 0) * 9) % 2 === 0 || hot, i;
      if (ob.side === 1) {
        /* and a broken line along the row it will take, so the height is read at once */
        for (i = 0; i < 5; i++) rect(ctx, VW - 34 - i * 14 - Math.round(wrap((ob.age || 0) * 40, 14)), y, 6, 1, o.colour);
        if (on) Font.draw(ctx, '◀', VW - 14, y - 7, o);
      } else if (ob.side === 2) {
        for (i = 0; i < 4; i++) rect(ctx, 22 + i * 14 + Math.round(wrap((ob.age || 0) * 40, 14)), y, 6, 1, o.colour);
        if (on) Font.draw(ctx, '▶', 4, y - 7, o);
      } else if (on) Font.draw(ctx, ob.sdir > 0 ? '▼' : '▲', x - 5, ob.sdir > 0 ? CEIL + 3 : FLOOR - 17, o);
      return;
    }
    if (x < -24 || x > VW + 24) return;
    if (g) {
      var sp = SPR[g];
      if (ob.still) {
        /* held in a shaft of its own - the widest one's, standing straight -
           the one still thing in the place */
        var a0 = ctx.globalAlpha, op = ctx.globalCompositeOperation, bt = T.beam[2].base;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(bt.canvas, 0, 120, bt.w, LANE, x - bt.w / 2, CEIL, bt.w, LANE);
        for (var q = 0; q < 14; q++) {
          var hq = hash(q * 409 + (ob.seed | 0));
          dot(ctx, x - 24 + hq % 48, CEIL + Math.round(wrap((hq >>> 8) % LANE + (ob.age || 0) * (5 + q % 4), LANE)), '#fff3d0');
        }
        ctx.globalAlpha = a0; ctx.globalCompositeOperation = op;
      }
      blitLane(ctx, sp.gift, sp.D, g === 'coffee' || g === 'gsock' ? turnFrame(ob.spin) : turnFrame(Math.sin(ob.spin) * 0.5), lightRow(), x, y);
      return;
    }
    var s2 = spriteOf(ob), i2;
    /* a short streak behind it, the way it came: it is MOVING, and at you */
    if (ob.side) { for (i2 = 1; i2 <= 3; i2++) rect(ctx, x + (ob.vx < 0 ? 1 : -1) * (7 + i2 * 6), y - 1 + (i2 & 1), 4, 1, i2 === 1 ? '#fffaec' : '#b79ae6'); }
    else if (Math.abs(ob.vy) > 30) {
      var sg = ob.vy > 0 ? -1 : 1;
      for (i2 = 1; i2 <= 3; i2++) { var sy = y + sg * (8 + i2 * 5); if (sy > CEIL && sy < FLOOR - 3) rect(ctx, x - 2 + (i2 * 2) % 5, sy, 1, 3, i2 === 1 ? '#fffaec' : '#b79ae6'); }
    }
    blitLane(ctx, s2.lane, s2.D, turnFrame(ob.spin), lightRow(), x, y);
  }
  function drawDropSpot(ctx, ob) { if (ob.hum) Hum.drawDropSpot(ctx, ob); }
  /* what is left: a few specks of dust, drifting off where it went in */
  function drawDropSplat(ctx, ob) {
    if (ob.hum) { Hum.drawDropSplat(ctx, ob); return; }
    var e = (ob.splat || SPLAT_TIME) - ob.broken, a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * clamp(ob.broken / 0.3, 0, 1);
    for (var i = 0; i < 6; i++) {
      var h = hash((ob.seed | 0) * 31 + i * 977), vx = (h % 90) - 45, vy = ((h >>> 8) % 70) - 35;
      var px = Math.round(ob.x + vx * e), py = Math.round(ob.y + vy * e);
      if (py < CEIL || py >= FLOOR) continue;
      dot(ctx, px, py, i % 2 ? FX.puffHi : FX.puff);
    }
    ctx.globalAlpha = a0;
  }

  /* ====================================================== MAKERS */
  function makePillar(x, gapY, gapH, run) {
    return { type: 'pillar', x: x, w: 34, gapY: Math.round(gapY), gapH: Math.round(gapH), scored: false,
             v: randInt(0, 2), capT: randInt(0, 2), capB: randInt(0, 2), off: randInt(0, COL_H - 1), lean: 0 };
  }
  /* the hazard slot is the turn; a spike is asked for only if somebody
     changes the tune, and then it is nothing */
  function makeSpikes(x, side, count, maxLen, run) {
    return { type: 'spike', x: Math.round(x), side: 'ceil', w: 1, spikes: [] };
  }
  function makeLitter(x, run) { return { type: 'litter', x: Math.round(x), w: 1, kind: 0 }; }

  var GOLD_CHANCE = 0.03, GOLD_GAP = 6, goldGap = 0;
  /* the five that fall: socks most of all */
  function pickFaller() {
    var r = rand(0, 10);
    return r < 4 ? 0 : (r < 6 ? 1 : (r < 7.5 ? 2 : (r < 8.8 ? 3 : 4)));
  }
  function makeDrop(x, spicy, fall, run, want) {
    var gold = want === 'gold';
    if (!spicy && !gold && want !== 'plain') {
      if (goldGap > 0) goldGap--;
      else if (chance(GOLD_CHANCE)) { gold = true; goldGap = GOLD_GAP; }
    }
    /* it comes off whichever edge will be UP when it lets go (the engine
       makes a drop 1.1 s before it shows it) */
    var S = run && run.ledger && run.ledger.lost, top = gAt(S, S ? S.clock + 1.1 : 0) >= 0;
    var kind = pickFaller();
    var ob = { type: 'drop', x: x, y: top ? CEIL + 5 : FLOOR - 5, vy: (top ? 1 : -1) * (fall || 0), vx: 0,
               w: 12, spicy: !!spicy, gold: gold, broken: 0, spin: rand(0, TAU),
               spinRate: (kind === 2 ? rand(3, 5) : (kind === 3 ? rand(5, 8) : rand(1.5, 3))) * (chance(0.5) ? -1 : 1),
               kind: kind, pat: randInt(0, SOCK_PALS.length - 1), clk: 0, fr: -1, side: 0, tell: 0, still: false,
               sdir: top ? 1 : -1, glide: kind === 1 ? rand(22, 40) * (chance(0.5) ? -1 : 1) : 0,
               seed: randInt(1, 100000), splat: SPLAT_TIME, burst: [FX.puff, FX.puffHi] };
    if (gold) ob.name = GOLD_NAME;
    if (!top) ob.entry = [x, FLOOR - 2];
    return ob;
  }
  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: Math.round(MIDY + rand(-46, 46)), w: 14, dx: 0, dy: 0, taken: false,
             phase: rand(0, TAU), name: BOON_NAME, burst: ['#e8fff6', P.lifePale, P.lifeJade, '#e3262e'] };
  }
  /* THE WAY DOWN. `warp` is the Hum itself, looked up now: hum.js loads
     after this file. It floats at mid-lane with clear air over and under. */
  function makeWarp(x, run) {
    /* pullY: the engine draws the doodad into the hole's throat, which for
       a mass that floats at mid-lane is mid-lane, not the floor */
    return { type: 'boon', warp: Hum, x: x, y: Math.round(MIDY), w: 40, dx: 0, dy: 0, taken: false,
             pullY: Math.round(MIDY), phase: rand(0, TAU), gulp: 0, seed: randInt(1, 9999) };
  }

  /* ====================================================== PHYSICS

     stepDrop owns every loose thing. Its gravity is the schedule's, read
     through the drop's OWN clock: on a real frame the clock is set from
     the world's (the frame counter has moved on); on a forecast's second
     and later steps of the same frame it runs ahead by dt - so a
     forecast sees the turn that has been announced, and a thing a crow
     put down picks up the right time at once. */
  var GRAV = [105, 120, 150, 235, 130, 150, 150, 150, 150];     /* by kind: the key is the fast one */
  var DRAG = 0.9;
  var scr = [];
  function hitsColumn(ob, obstacles) {
    for (var i = 0; i < obstacles.length; i++) {
      var p = obstacles[i];
      if (p.type !== 'pillar' || p.gone || p.x > ob.x + 12 || p.x + 38 < ob.x - 12) continue;
      scr.length = 0;
      rectsFor(p, scr);
      for (var j = 0; j < scr.length; j++) {
        if (circleHitsRect(ob.x, ob.y, 5, scr[j][0], scr[j][1], scr[j][2], scr[j][3])) return true;
      }
    }
    return false;
  }
  function stepDrop(ob, dt, obstacles, run) {
    if (ob.hum) return Hum.stepDrop(ob, dt, obstacles, run);
    var Lg = run && run.ledger, S = Lg && Lg.lost, C = Lg && Lg.lostC, spd = run ? run.speed : 0;
    if (S && ob.fr !== S.frame) { ob.fr = S.frame; ob.clk = S.clock; } else ob.clk += dt;

    if (ob.tell > 0) {
      /* behind its chevron: it holds its place on the screen (and is not
         there to be lit, should it ever be a gift) */
      ob.tell -= dt; ob.x += spd * dt; ob.noGlow = ob.tell > 0;
      if (ob.tell <= 0 && ob.side === 1 && Lg && !Lg.cry) Lg.cry = 'lost.pass';
      return false;
    }
    if (ob.still) {
      ob.spin += 1.2 * dt;
      if (ob.x < -30) ob.gone = true;
      return false;
    }
    if (ob.side) {
      ob.x += (spd + ob.vx) * dt;
      ob.spin += ob.spinRate * dt;
      if (ob.side === 2) ob.y += gAt(S, ob.clk) * 9 * dt;
      if (hitsColumn(ob, obstacles)) { ob.pop = true; if (C) C.sidePops++; return true; }
      if (ob.y < CEIL + 4 || ob.y > FLOOR - 4) { ob.pop = true; return true; }
      if (ob.x > VW + 60 || ob.x < -40) ob.gone = true;
      return false;
    }

    var g = gAt(S, ob.clk), gift = !!giftOf(ob);
    ob.vy += g * (gift ? 110 : GRAV[ob.kind | 0]) * dt;
    ob.vy *= Math.max(0, 1 - DRAG * dt);
    ob.y += ob.vy * dt;
    if (!gift) {
      if (ob.kind === 0) { ob.x += Math.cos(ob.clk * 2.6 + ob.spin) * 16 * dt; ob.spin += Math.cos(ob.clk * 2.1) * 1.6 * dt; }
      else { ob.spin += ob.spinRate * dt; if (ob.glide) ob.x += ob.glide * dt; }
    } else ob.spin += (ob.gold || ob.whirl ? 2.4 : 1.6) * dt;
    /* nothing loose is beside him at the instant down is nothing: it is
       eased out of the way while the turn is being announced */
    if (S && S.flip && run) {
      var tz = S.t0 + S.easeLen / 2 - ob.clk;
      if (tz > -0.25 && tz < 1.2) {
        var dx = ob.x - run.px, dy = ob.y - run.py;
        if (dx * dx + dy * dy < 62 * 62) { ob.x += (dx >= 0 ? 1 : -1) * 75 * dt; if (C) C.nudges++; }
      }
    }
    /* into a drift, either one: it sinks where it is */
    if ((ob.vy > 0 && ob.y >= FLOOR - 4) || (ob.vy < 0 && ob.y <= CEIL + 4)) { ob.pop = true; if (C) C.sinks++; return true; }
    return false;
  }
  /* a boon is still; the mass is still; the Hum's own are the Hum's */
  function stepBoon(ob, dt, obstacles, run) {
    if (ob.hum && Hum.stepBoon) Hum.stepBoon(ob, dt, obstacles, run);
  }

  /* ====================================================== BOXES */
  var GIFT_BOX = { puff: [-9, -4, 17, 9], half: [-5, -4, 10, 9] };
  function rectsFor(ob, out) {
    if (ob.hum) return Hum.rectsFor(ob, out);
    if (ob.type === 'pillar') {
      var gy = gapAt(ob), topH = gy - 9 - CEIL, botY = gy + ob.gapH, botH = FLOOR - (botY + 9);
      if (topH > 0) out.push([ob.x, CEIL, 34, topH]);
      out.push([ob.x - 4, gy - 9, 42, 9]);
      out.push([ob.x - 4, botY, 42, 9]);
      if (botH > 0) out.push([ob.x, botY + 9, 34, botH]);
    } else if (ob.type === 'drop') {
      if (ob.broken > 0 || ob.tell > 0) return out;
      var g = giftOf(ob), b, i;
      if (g === 'puff' || g === 'half') { b = GIFT_BOX[g]; out.push([ob.x + b[0], ob.y + b[1], b[2], b[3]]); return out; }
      var bs = (g ? SPR[g] : spriteOf(ob)).boxes[turnFrame(ob.spin)];
      for (i = 0; i < bs.length; i++) out.push([ob.x + bs[i][0], ob.y + bs[i][1], bs[i][2], bs[i][3]]);
    } else if (ob.type === 'boon') {
      if (ob.taken) return out;
      if (ob.warp) out.push([ob.x + ob.dx - MASS_W / 2 + 3, ob.y + ob.dy - MASS_H / 2 + 3, MASS_W - 6, MASS_H - 6]);
      else out.push([ob.x + ob.dx - 7, boonY(ob) - 8, 14, 16]);
    }
    return out;
  }

  /* ====================================================== THE COVER

     The purple pit in miniature: the void with two shafts slanting in,
     small things adrift, the drifts with their pale teeth, and columns
     of socks under a bucket or a lampshade. A sock tumbles down. */
  var COVER_ROWS = ['#f4f2ec', '#e3262e', '#1e63d6', '#ffd21f', '#ff6fae', '#1fae4b', '#8d93a0'];
  var COVER = {
    ink: '#0b0516',
    back: function (ctx, S) {
      var x = S.x, w = S.w, i, half = Math.round(S.h / 2);
      rect(ctx, x, S.y, w, S.h, P.void0);
      rect(ctx, x, S.y + Math.round(S.h * 0.2), w, Math.round(S.h * 0.6), mix(P.void0, P.void1, 0.6));
      rect(ctx, x, S.y + Math.round(S.h * 0.36), w, Math.round(S.h * 0.28), P.void1);
      /* far pinpricks and small lost things, drifting at their own pace */
      for (i = 0; i < 26; i++) {
        var h = hash(i * 7919 + 5), px = x + Math.round(wrap((h % 997) / 997 * w * 1.4 - S.s * (0.1 + (i % 4) * 0.08), w * 1.4)) - Math.round(w * 0.2);
        var py = S.top + (h >>> 10) % Math.max(1, S.lane);
        if (px < x || px >= x + w - 1) continue;
        if (i % 3 === 0) { rect(ctx, px, py, 2, 3, mix(COVER_ROWS[i % COVER_ROWS.length], P.void1, 0.6)); dot(ctx, px, py, mix(COVER_ROWS[i % COVER_ROWS.length], P.void1, 0.25)); }
        else dot(ctx, px, py, i % 2 ? '#8a66d0' : '#5a3a98');
      }
      /* two shafts, slanting, as rows of light */
      var a0 = ctx.globalAlpha, bw = Math.max(5, Math.round(w * 0.13));
      for (var b = 0; b < 2; b++) {
        var bx = x + Math.round(wrap(w * (0.25 + b * 0.55) - S.s * 0.5, w * 1.5)) - Math.round(w * 0.25);
        for (var r = 0; r < S.lane; r += 2) {
          var sx = bx + Math.round(r * 0.3), x0 = Math.max(x, sx), x1 = Math.min(x + w, sx + bw);
          if (x1 <= x0) continue;
          ctx.globalAlpha = a0 * (0.34 - 0.24 * r / S.lane);
          rect(ctx, x0, S.top + r, x1 - x0, 2, b ? '#a8b8f0' : '#d8a8e8');
        }
      }
      ctx.globalAlpha = a0;
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var ch = Math.min(h, Math.max(2, Math.round(9 * S.k))), ov = Math.max(1, Math.round(4 * S.k)), ry, i = 0;
      var capCol = [P.bucket, P.shade, P.brolly][hash(p.i * 5 + (end === 'top' ? 1 : 0)) % 3];
      var y0 = end === 'top' ? y : y + ch, y1 = end === 'top' ? y + h - ch : y + h;
      rect(ctx, x, y0, w, Math.max(0, y1 - y0), P.core);
      for (ry = y0; ry < y1; ry += 3, i++) {
        var hh = hash(p.i * 31 + i * 7 + (end === 'top' ? 99 : 0));
        rect(ctx, x + 1, ry, w - 1, Math.min(2, y1 - ry), mix(COVER_ROWS[hh % COVER_ROWS.length], P.deep, 0.32));
        if (hh % 3 === 0 && w > 4) rect(ctx, x + 1 + (hh >>> 4) % (w - 3), ry, 2, Math.min(2, y1 - ry), mix(COVER_ROWS[(hh >>> 8) % COVER_ROWS.length], P.deep, 0.2));
      }
      rect(ctx, x, y0, 1, Math.max(0, y1 - y0), P.rim);
      var cy = end === 'top' ? y + h - ch : y;
      rect(ctx, x - ov, cy, w + 2 * ov, ch, capCol);
      rect(ctx, x - ov, end === 'top' ? cy + ch - 1 : cy, w + 2 * ov, 1, mix(capCol, '#ffffff', 0.45));
      rect(ctx, x - ov, cy, 1, ch, P.rim);
    },
    ceiling: function (ctx, S) {
      var x = S.x, w = S.w, i, o = Math.floor(wrap(S.s, 5));
      rect(ctx, x, S.y, w, S.top - S.y, P.deep);
      for (i = 0; i < w; i += 3) dot(ctx, x + i, S.y + (hash(i + Math.floor(S.s / 3) * 0) % Math.max(1, S.top - S.y - 2)), mix(COVER_ROWS[hash(i) % COVER_ROWS.length], P.deep, 0.6));
      for (i = -o; i < w; i += 5) if (i >= 0) rect(ctx, x + i, S.top - 2, 1, 2, P.tooth);
    },
    floor: function (ctx, S) {
      var x = S.x, w = S.w, i, o = Math.floor(wrap(S.s, 5)), H = S.y + S.h - S.floor;
      rect(ctx, x, S.floor, w, H, P.deep);
      for (i = 0; i < w; i += 3) dot(ctx, x + i, S.floor + 2 + (hash(i + 77) % Math.max(1, H - 2)), mix(COVER_ROWS[hash(i + 3) % COVER_ROWS.length], P.deep, 0.6));
      for (i = -o; i < w; i += 5) if (i >= 0) rect(ctx, x + i, S.floor, 1, 2, P.tooth);
    },
    drop: function (ctx, d, S) {
      var sp = SPR['sock' + (d.i % SOCK_PALS.length)];
      if (S.k > 0.36) blit(ctx, sp.lane, sp.D, turnFrame(S.t * 2 + d.i), 0, d.x, d.y);
      else { rect(ctx, d.x - 1, d.y - 2, 2, 4, SOCK_PALS[d.i % SOCK_PALS.length].a); rect(ctx, d.x, d.y + 1, 2, 1, SOCK_PALS[d.i % SOCK_PALS.length].c); }
    }
  };

  /* ====================================================== SOUNDS
     Registered once, here; played only through the ledger's cry and a
     born thing's own. */
  Audio3.define('lost.horn', function () {          /* the turn is coming: low, rising, a long way off */
    /* (it had a 55 Hz sawtooth under it until 2026-11-21: the same call
       without the growl - "it feels more heavy than most of the others") */
    Audio3.tone({ from: 82.5, to: 156, dur: 1.5, type: 'triangle', vol: 0.12, attack: 0.3 });
    Audio3.tone({ from: 165, to: 311, dur: 1.5, type: 'sine', vol: 0.05, attack: 0.5 });
  });
  Audio3.define('lost.float', function () {         /* the moment of nothing: a breath */
    Audio3.noise({ freq: 620, dur: 0.6, vol: 0.10, q: 0.7, attack: 0.22 });
    Audio3.tone({ from: 880, to: 660, dur: 0.5, type: 'sine', vol: 0.04, attack: 0.15 });
  });
  Audio3.define('lost.settle', function () {        /* down has arrived somewhere else */
    Audio3.tone({ from: 98, to: 46, dur: 0.3, type: 'sine', vol: 0.22 });
    Audio3.noise({ freq: 240, dur: 0.18, vol: 0.10, q: 0.8 });
  });
  Audio3.define('lost.wind', function () {          /* the bed: a long low gust */
    Audio3.noise({ freq: 260, dur: 2.6, vol: 0.045, q: 0.5, attack: 1.1 });
  });
  Audio3.define('lost.beam', function () {          /* inside a shaft: three voices, barely */
    Audio3.tone({ from: 392, dur: 1.4, type: 'sine', vol: 0.030, attack: 0.5 });
    Audio3.tone({ from: 493.9, dur: 1.4, type: 'sine', vol: 0.024, attack: 0.6, delay: 0.08 });
    Audio3.tone({ from: 587.3, dur: 1.5, type: 'triangle', vol: 0.016, attack: 0.7, delay: 0.16 });
  });
  Audio3.define('lost.chev', function () {          /* something is lined up on the right */
    Audio3.tone({ from: 740, dur: 0.07, type: 'square', vol: 0.06 });
    Audio3.tone({ from: 740, dur: 0.07, type: 'square', vol: 0.06, delay: 0.14 });
  });
  Audio3.define('lost.pass', function () {          /* and here it comes: a doppler whoosh */
    Audio3.noise({ freq: 1700, dur: 0.42, vol: 0.13, q: 1.0, attack: 0.08 });
    Audio3.tone({ from: 520, to: 180, dur: 0.42, type: 'triangle', vol: 0.06, attack: 0.05 });
  });
  Audio3.define('lost.whistle', function () {       /* behind you */
    Audio3.tone({ from: 880, to: 1320, dur: 0.16, type: 'sine', vol: 0.09 });
    Audio3.tone({ from: 1320, to: 990, dur: 0.22, type: 'sine', vol: 0.08, delay: 0.17 });
  });
  Audio3.define('lost.tide', function () {          /* hardly any down: a slow shimmer up */
    Audio3.tone({ from: 220, to: 330, dur: 0.9, type: 'sine', vol: 0.07, attack: 0.3 });
    Audio3.tone({ from: 331, to: 495, dur: 0.9, type: 'sine', vol: 0.04, attack: 0.4, delay: 0.1 });
  });
  Audio3.define('lost.found', function () {         /* the room calling: the LED's four chimes, C E G C */
    Audio3.tone({ from: 261.6, dur: 0.22, type: 'triangle', vol: 0.10 });
    Audio3.tone({ from: 329.6, dur: 0.22, type: 'triangle', vol: 0.10, delay: 0.14 });
    Audio3.tone({ from: 392.0, dur: 0.22, type: 'triangle', vol: 0.10, delay: 0.28 });
    Audio3.tone({ from: 523.3, dur: 0.5, type: 'triangle', vol: 0.11, delay: 0.42 });
  });
  [['lost.hum1', 0.03], ['lost.hum2', 0.06], ['lost.hum3', 0.10]].forEach(function (h) {
    Audio3.define(h[0], function () {               /* the mass hums at 120 Hz, louder as it nears */
      Audio3.tone({ from: 120, dur: 0.6, type: 'sawtooth', vol: h[1], attack: 0.1 });
      Audio3.tone({ from: 240, dur: 0.6, type: 'square', vol: h[1] * 0.3, attack: 0.1 });
    });
  });

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, CEIL: CEIL, FLOOR: FLOOR, tiles: T, TUNE: TUNE,
    END_MIN: END_MIN, DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, CEIL_KILLS: CEIL_KILLS,
    BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME, GOLD_GIFT: true,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat,
    drawOverlay: drawOverlay, drawFront: drawFront, postBg: postBg,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop,
    makeLitter: makeLitter, makeBoon: makeBoon, makeWarp: makeWarp,
    stepDrop: stepDrop, stepBoon: stepBoon, stepWorld: stepWorld, stepScreen: stepScreen,
    rectsFor: rectsFor,
    /* for the headless checks, read-only */
    tally: function () { return TL; },
    force: function (what) { view.force = what; },
    gAt: gAt, PHASES: PHASES, SPR: SPR
  };
})();
