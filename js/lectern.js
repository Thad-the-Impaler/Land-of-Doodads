/* ------------------------------------------------------------------
   Land of Doodads - THE JUNGLE / THE LECTERN (6-4)

   The white desk under the loft bed, next to the keyboard ("the Lectern"
   only because the house already has a Desk). Side-on, eye a hand above
   the desk top: his things stand along it in their real order - the bed's
   post, the four little wooden houses and the black sand tray, the fluffy
   cream thing and the pale sphere, the tall linen lamp (lit), the typed
   page, the black mesh organiser crammed with pens, the wooden marble
   game, the spiral notebook, the Newton's cradle on its maroon base, the
   camo toy safe, and the black frame leaning on the wall. THERE IS NO
   DOLLAR BILL AND NO COIN ANYWHERE IN THIS FILE: the owner said so in
   capitals, and the place the bill lay in the photographs is bare desk.
   No maker's name either: the notebook's cover is plain and the typed
   page is grey dashes.

   THE RULE: NOTHING MOVES UNLESS YOU DO. Steel balls hang on strings from
   the bed's rail all along the desk, one endless Newton's cradle, and they
   obey Newton: every time you FLAP, every ball on the screen comes DOWN a
   notch (16 px) with a clack. Glide, and they wind slowly back up
   (12 px/s). The hazards in this bay have no will and no timer: every one
   of them is run by the player's thumb (the engine's run.flap, E6).
     - only the BALL kills; its strings are thread and you fly through them,
       so a ball you have flapped low can be passed OVER;
     - a dotted line under each ball shows how far its string lets it come,
       with an end mark, and a pale crescent shows where the next flap
       will put it;
     - planks 1..3 carry TRAINERS on short strings (the first is already
       hanging on screen when the run begins, with the rule chalked by it),
       singles from 4, pairs from 10, whole cradles of five from 16 (the
       end balls swing out on every clack), and from 22 BRASS ones that
       run the other way: a flap sends them UP, a glide lets them sink;
     - a hot doodad knocks a ball it touches up into the slats instead of
       dying on it; the spin bounces off them (deflect).

   ONLY GIFTS FALL HERE. The balls are the bay's loose things, so the
   engine's drop timer is slow and everything it sheds is a present: the
   sand tray's little rake (the spin), a golden marble from the marble
   game (+5). The spare life is the smallest wooden house.

   AND ONE GIFT DOES NOT FALL: REEL IT IN. The red marker with its cap off
   (the heat) hangs on a thread of its own, tucked up under the slats, and
   it obeys the bay's one law like everything else here: every flap brings
   it down a notch, a glide winds it back. So for once the thumb WANTS to
   flap - and every flap spent fetching the marker brings every ball on
   the screen down with it. Catch it and the balls just pulled low are the
   ones a hot doodad knocks into the slats. The first hangs in a span of
   its own at plank 9, then one every fourteen to seventeen; from 30 it
   hangs between the two balls of a parted pair. It is a real `drop`, so
   the engine's catch, heat and gift glow are all its own; stepDrop moves it.

   The lid is the loft bed's rail and slats and KILLS; the floor is the
   desk and kills.

   Sounds are defined at the foot of the file and only ever played through
   run.ledger.cry. Everything is baked once in build(); nothing here rolls
   a die or moves a clock in a draw.
------------------------------------------------------------------ */
'use strict';

var Lectern = (function () {

  var J = Jungle.P;
  var CEIL = Jungle.CEIL, FLOOR = Jungle.FLOOR;
  var wrap = Jungle.wrap, hash = Jungle.hash, glow = Jungle.glow;
  var blitBelowCeil = Jungle.blitBelowCeil;
  var LANE_H = FLOOR - CEIL;

  /* This bay's own pigments. The wall is the room's sage seen in the
     bed's shade; the whites are warm because the lamp is on. */
  var P = {
    shut: '#d6d2c2', shutLit: '#e6e2d2', shutShade: '#b4b1a3', shutDeep: '#8e8b80', shutGlow: '#e9e2c2', shutFrame: '#cbc8ba',
    wall: '#a9a99c', wallLo: '#b2b2a4', wallShade: '#93938a', wallDeep: '#7f7f78', sunBand: '#c3c0a6',
    white: '#efede4', whiteLit: '#fbfaf5', whiteShade: '#cfcbbd', whiteDeep: '#aaa698',
    desk: '#e9e6dc', deskLit: '#f6f3ea', deskShade: '#c9c5b8', deskDeep: '#8f8b80',
    under: '#3d3a36', underDeep: '#262422',
    pine: '#d9bd8c', pineLit: '#ead4a6', pineShade: '#b0935f', pineDeep: '#7d6540',
    house: '#d9c39c', houseLit: '#ead7b3', houseShade: '#b79d74', houseDeep: '#5a4833',
    linen: J.linen, linenLit: '#fff6dc', linenShade: '#cfc5ab', linenThread: '#ddd3b8',
    black: '#1c1c1e', blackLit: '#3a3a3e', blackHi: '#66666c',
    mesh: '#232326', meshLit: '#47474c',
    fluff: '#ece5d3', fluffShade: '#cbc2ab', stone: '#8d8a86',
    wood: '#b07b45', woodLit: '#cf9a5e', woodShade: '#825631', woodDeep: '#553620',
    teal: '#57c4c0', elastic: '#2f8f6f',
    maroon: J.cradle, maroonLit: '#8a3443',
    safe: J.safe, safeLit: '#35a37f', safeCream: J.safeCream, safeCamo: J.safeCamo, safeShade: '#0f3a2f',
    kraft: '#a2835a', mat: '#e4e2d9',
    steelHi: '#ffffff', steel: J.steel, steelLit: '#c3ccd4', steelMid: J.steelMid, steelDark: '#4b5562',
    steelDeep: J.steelDark,
    brassHi: '#ffe2a0', brass: '#d9952e', brassLit: '#e9ad4c', brassMid: '#b06f1c', brassDark: '#7a4a12', brassDeep: '#2a2622',
    string: J.steelMid, stringShade: '#5f6873', stringHi: '#e6e8e2',
    marker: '#d2322d', markerLit: '#f0605a', markerDark: '#8a1b18', nib: '#3a1210',
    rake: '#c79a5c', rakeDark: '#7a5628',
    gold: '#f2cf6a', goldHi: '#fff4c2', goldDeep: '#b8862c',
    lifeJade: '#5fae9a', lifePale: '#93d8bd',
    outline: '#2a2622', void: '#14110d'
  };

  var FX = {
    motes: Jungle.AIR.motes, motesHi: Jungle.AIR.motesHi,
    puff: '#e6e2d6', puffHi: '#ffffff',              /* dust off the rail when a gift lets go */
    ground: '#e9e6dc', groundHi: '#ffffff',          /* chips of the white desk */
    splat: '#d8d6cc', splatHi: '#ffffff',
    hot: '#f0722c', hotMid: '#ff9a3c', hotHi: '#ffd88a', heat: '#f0722c', heatEdge: '#c8452a',
    glowCore: '255,216,138', glowEdge: '240,114,44'
  };

  /* The heads-ups. `ceil` is spoken by the engine on the FIRST FLAP of
     every run (the lid kills), which is exactly the moment the bay's rule
     first acts, so it carries the rule. `drop` comes with the first gift.
     The other three are said by the bay (ledger.warn) when the thing they
     are about first comes on screen. */
  var WARN = {
    ceil:  ['▲ YOU FLAP ▼ THEY DROP',  'THE SLATS END THE RUN TOO'],
    drop:  ['▼ ONLY GIFTS FALL ▼',     'THE BALLS ARE YOUR DOING'],
    balls: ['EQUAL AND OPPOSITE',      'FLY UNDER, OR FLAP IT LOW'],
    row:   ['▼ A WHOLE CRADLE ▼',      'THE END BALLS SWING OUT'],
    brass: ['▲ BRASS ▲',               'THESE GO THE OTHER WAY']
  };

  var PREVIEW = {
    back: P.wall, backAlt: P.wallShade, seam: P.wallDeep,
    beam: P.white, beamDark: P.outline, beamLight: P.whiteLit,
    ground: P.desk, groundDark: P.deskDeep, groundHi: P.deskLit,
    spike: P.steel, spikeHi: P.steelHi, air: P.linenLit, gloom: P.underDeep
  };

  var END_MIN = Jungle.END_MIN;
  var CEIL_KILLS = true;
  var BOON_NAME = 'LITTLE HOUSE';
  var GOLD_NAME = 'MARBLE';
  var DROP_GRAV = 150;          /* gifts only: a slow, catchable fall */
  var SPLAT_TIME = 1.4;

  /* ------------------------------------------------ the rule's numbers */
  var BALL_R = 9;               /* a ball is 19 px across */
  var PITCH = 18;               /* centre to centre in a pair or a cradle: touching */
  var NOTCH = 16;               /* px a ball comes down per flap */
  var NOTCH_T = 0.12;           /* seconds the notch takes */
  var WIND = 20;                /* px/s it winds back with no flap: a steady hover (1.8 flaps a second) still nets it 8 px/s DOWN */
  var STOP = 226;               /* a ball's centre never goes lower */
  var TOP = 44;                 /* a brass ball's centre never goes higher */
  var HOME_LO = 44, HOME_HI = 92;       /* where a steel ball hangs when it comes in */
  var BRASS_LO = 168, BRASS_HI = 204;   /* where a brass one does */
  var SW_T = 0.30, SW_A = 14;   /* a cradle's end ball: seconds out and back, px out */
  var KO_T = 0.5;               /* seconds a knocked ball takes to swing up into the slats */
  var SINGLE_AT = 4, PAIR_AT = 10, ROW_AT = 16, BRASS_AT = 22;
  var TRAIN_HOME = 36, TRAIN_REACH = 52;   /* the four trainers hang at the rail and have ONE notch of string: their
                                           lowest pixel is row 61, above the line of flight through the highest
                                           gap there can be - they show the rule and cannot punish it */
  var DEMO_X = 400;             /* the first trainer hangs here when the run begins */
  /* REEL IT IN: the marker on its thread. It hangs with its cap 4 px under
     the kill row, so taking it without a flap means skimming the slats; it
     has six notches of thread at most, and never more than the low road. */
  var HANG_HOME = 37, HANG_NOTCHES = 6;
  var HANG_AT = 9, HANG_GAP_LO = 14, HANG_GAP_HI = 17;  /* the first, and the planks between one and the next: measured - the run
                                                           is hot 5.5 s a minute (3.8 when the marker fell) and scores as it did */
  var SPLIT_AT = 30, SPLIT_PITCH = 48, SPLIT_UNDER = 24; /* from 30: between a parted pair, this far below their centres */
  var KNOB = {};                /* the harness may turn these: notch, wind */

  var PAR_WALL = 0.5, PAR_DESK = 0.75;
  var WALL_W = 600, DESK_W = 720, LID_W = 240, FLOOR_W = 960;
  var DESK_TOP = 204;           /* tile row (lane row 228) where the wall meets the desk top */

  var T = {};

  /* ============================================================ tools */
  function rect(c, x, y, w, h, col) { if (w > 0 && h > 0) { c.fillStyle = col; c.fillRect(x, y, w, h); } }
  function dot(c, x, y, col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  function hexRGB(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, k) {
    var A = hexRGB(a), B = hexRGB(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * k) + ',' + Math.round(A[1] + (B[1] - A[1]) * k) + ',' +
           Math.round(A[2] + (B[2] - A[2]) * k) + ')';
  }
  function alpha(hex, a) { var A = hexRGB(hex); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; }
  /* a filled disc of whole pixels */
  function disc(c, cx, cy, r, col) {
    c.fillStyle = col;
    for (var y = -r; y <= r; y++) {
      var hw = Math.floor(Math.sqrt(r * r + r * 0.8 - y * y));
      c.fillRect(cx - hw, cy + y, hw * 2 + 1, 1);
    }
  }
  /* a 2 px stroke from a to b, for pens and pencils */
  function stroke(c, x0, y0, x1, y1, col, th) {
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), t = th || 2;
    c.fillStyle = col;
    for (var i = 0; i <= n; i++) {
      c.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t);
    }
  }
  /* a soft radial pool of light or shade, baked (bake time only) */
  function pool(c, cx, cy, rx, ry, hex, peak) {
    var A = hexRGB(hex);
    for (var y = -ry; y <= ry; y++) {
      for (var x = -rx; x <= rx; x++) {
        var d = (x * x) / (rx * rx) + (y * y) / (ry * ry);
        if (d >= 1) continue;
        var a = peak * (1 - d) * (1 - d);
        /* quantised to sixteenths so the pool has the house's steps, not a blur */
        a = Math.round(a * 16) / 16;
        if (a <= 0) continue;
        c.fillStyle = 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')';
        c.fillRect(cx + x, cy + y, 1, 1);
      }
    }
  }

  /* THE PRINT (IMG_0744), the room's one rendition of it (published as
     Lectern.tiles.print, 119 x 77 - the size it hangs here, so it hangs
     pixel for pixel). It is HIS OWN DRAWING ("Lectern Poster" in
     Assets/Concept), pixelated: a black-and-white office, a cup monster
     glaring over the cubicle wall at a bored round doodad slumped in an
     office chair, the monitor on the desk, the clock on the wall. One
     character a pixel, in the drawing's own seven greys; it was made by
     shrinking the drawing so that a thin line keeps its pixel (a darker
     grey that covers a tenth of a pixel's patch wins it) and the monitor's
     photo is plainly averaged. No sprites, so nothing waits to load. */
  var PRINT_W = 119, PRINT_H = 77;
  var PRINT_GREY = { K: '#0e0e0e', F: '#353535', D: '#444444', C: '#5c5c5c', M: '#7a7a7a', L: '#d5d5d5', H: '#f5f5f5' };
  var PRINT_ROWS = [
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMMFMMMMMMMMMMMMMMMMMMMMFMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMDCCCMMMMMMMMMMMMMMMMCDCMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMDCCCCCCDCCCFFCCCCCCCCCCCMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMCCCCCCCCCCCCCCCCCCCCCFCCMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMDCCCCCCCCCCCCCCCCCCCFFCDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMDCCCCCCCCCCCCFDFCCCCFFCDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMCCCCCCCCCCCFFFFFFCCFFFFFMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMCCCCCCCCCCFFHHFFFFCFFFFFMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMMCCCCCCCCCFFHHHHFFFFFFHHFFMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMCCCCCCCCCCFFHHHHHFCFFFHHFFMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMCCCCCCCCCCFFHHHHFFCCCFFFFFMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMDCCCCCCCCCCFFHHFFFCCCCFFFCMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMDCCCCCCCCCCCFFFFFCCCCCCCCCMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMCCCCCCCCCCCCCCFCCCCCCCCCCCMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMMCCCCCCCCCCCCCCCCCCCCCCCCCCMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMDCCCCCCCCCCCCCCCCCCCCCCCCCCDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMDCCCCCCCCCCCCCCCCCCCCFFCFFCDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMDCCCCCCCCCCCCFFCCFFCFCCFFCFFMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'MMMMMMMMMMMMMMMMMMMMMDCCCCCCCCCCCCFCFFCCFFCCCCCCFMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMM',
    'KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK',
    'LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKKLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKKKLLLLLLLLL',
    'LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKKKKLLLLLLLLLKKDDKLLLLLLLLLLLLLLLLLLLLLLLLLLLLKKKKKKKKLLLLLL',
    'LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKDDDDKLLKKKKKKDDDDDKLLLLLLLLLLLLLLLLLLLLLLLLLLKKHHHHHHKKLLLLL',
    'LLLLLLLLLKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKLLLLLLLLLLLLLLLLLLLKDDDDKKKKHHHKKDDDDDKLLLLLLLLLLLLLCCCCCLLLLLLLKHHKHHHHHHKKLLLL',
    'LLLLLLLLLKCCCCCMMMMMMMMMMMCCCCCCMMFFCMKLLLLLLLLLLLLLLLLLLLKDDKKHHHHHHHKDDDDDDKKKLLLLLLLLLLCCCCCCCLLLLLKKHHHKHHHHHHKLLLL',
    'LLLLLLLLKKMMCCCCMMMMMMMMMCCCCMMFMMFFCMKLLLLLLLLLLLLLLLLLLLKKKHHHHHHHHHHDDDDDDKHHKKLLLLLLLLCCCCCCCLLLLLKHHHHKHHHHHHKKLLL',
    'LLLLLLLLKKCCCCCCCCCCCCCCCCCKFDMKMMFFCMKLLLLLLLLLLLLLLLLLLLKKHHHHHHHHHHHHHDDDDKHHHKKLLLLLLLCCCCCCCLLLLLKHHHHHKHHHHHHKLLL',
    'LLLLLLLLKKCDCDCCCCCDFCMMMMFKKKCKMCKKDCKLLLLLLLLLLLLLLLLLLKHHHHHHHHHHHHHHHHHHHHHHHHHKLLLLLLCCCCCCCLLLLKKHHHHHKKHHHHKKLLL',
    'LLLLLLLLKKCCCFCCCMMCCCMMMCKKKKCKMCKKDCKLLLLLLLLLLLLLLLLLKHHHHHHHHHHHHHHHHHHHHHHHHHHHKLLLLLCCCCCCCLLLLLKHHHHHHKKHHHHKLLL',
    'LLLLLLLLKKCDCFCCMMMMMMMMMCKKKKDKMMKKDCKLLLLLLLLLLLLLLLLKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKLLLLCCCCCCCLLLLLKHHHHHHHHKHHHKLLL',
    'LLLLLLLLKKCDCFDDMMMMFMMMMCKKKKDKMMKKDCKLLLLLLLLLLLLLLLKKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHKKLLLCCCCCCCLLLLLKHHHHHHHHHHKKLLLL',
    'LLLLLLLLKKCDCFFFMMMMFMMMMMFKKKDFMMKKDDKLLLLLLLLLLLLLLLKKKHHHHHHHHHKKKKHHHHHHHHHHHHHHHHKLLLCCCCCCCLLLLLLKHHHHHHHHHKKLLLL',
    'LLLLLLLLKKCDCDMMMMMMMMMMDFKKKKFFMMKKDDKLLLLLLLLLLLLLLKHHHHHHHHHHHHHHHHKHHHHHHHHHHHHHHHHKLLCCCCCCCLLLLLLKKHHHHHHHKKLLLLL',
    'LLLLLLLLKKDFCCMMMMMMMMCFKKKKKKKKCCKKCDKLLLLLLLLLLLLLLKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKLLCCCCCCCLLLLLLLKKKHKHKKKLLLLLL',
    'LLLLLLLLKKDFDDCCCMMMMMCFKKKKKKKKDCKKCDLLLLLLLLLLLLLLKHHKKDDHHHHHHHHHHHHHHHHHHHHHHHHKKKHHKLCCCCCCCLLLLLLLLLKKKKKLLLLLLLL',
    'LLLLLLLLKKDFDFDDFMMMMCCFKKKKKKKKFCKKDFLLLLLLLLLLLLLLKKKDDDDDDHHHHHHHHHHHHHHHHHHHHHKDDKHHKLCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLLKKDFDKKKDCMDCCDKKKKKKKKKFCKKDFLLLLLLLLLLLLLLKDDDDDDDDDHHHHHHHHHHHHHHHHHHHKDDDKHHKLCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLKKKDFDKKKDCCFKKFKKKKKKKKKFDKKDDLLLLLLLLLLLLLKKDDDDDDDDDDHHHHHHHHHHHHHHHHHHKHHDKHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLKKKDFFKKKDCCFKDKKKKKKKKKKFDKKFDLLLLLLLLLLLLLKDDDKKDDDDDDHHHHHHHHHHHHHHHHHHHHHHKHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLKCKDFFKKKDCCDFDKKKKKKKKKKFCKKFCLLLLLLLLLLLLLKDDDKDDDDDDDDHHHHHHHHHHHHHHHHHHHHKHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLKCKDFFKKKFCDFKFFDKKKKKKKKFCKKFCLLLLLLLLLLLLKDDDDKDDDDDDDDHHHHHHHHHHHHHHHHHHHHKHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLKCKDKFKKKFDFDFDFDKKKKKKKKCCKKFCLLLLLLLLLLLLKDDDDKDDDDDDDDHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLKCKDKKKKKFFFFFDFFKKKKKKKKCCKKFMLLLLLLLLLLLLKDDDDKKDDDDDDDDHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLKKKFKKKKFFDDCCCCFKKKKKKKKCCKKFMLLLLLLLLLLLLKDDDKHHKDDDDDDDHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLLLLLLLLMMMMMMCFCFFKKKKKKKCCKKFMLLLLLLLLLLLLKDDKKKKKKDDDDDDHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLLLLLLLLLLLLLLKKLLLLLLKKKKKKKKKKLLLLLLLLLLLLLKDKKKKKKKDDDDHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLLLLLLLLLLLLLLKKLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKDKKDDKKKDDDDHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'LLLLLLLLLLLLLLLLLKKKKKKKLLLLLLLLLLLLLLLLLLLLLLLLLLLLKDDDDDDDDDDDHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'KKKKKKKKKKKKKKKKKKCCCCCKKKKKKKKKKKKKKKKKKKKKKKKKKKKLKKDDDDDDDDDHHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'KKKKKKKKKKKKKKKKCCCCCCCCCKKKKKKKKKKKKKKKKKKKKKKKKKKLKKKDDDDDDDHHHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDKKKKKKKKKKCCKKDDDDDDDDDDDDDDDDDDDDDDKLLKKKKKDDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDKLLKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLKKHHHHHHHHHHHKKKHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLKKHHHHHHHHKKHHHHHHHHHHHHHHHHHHHHKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLKDKHHHHHHKHHHHHHHHHHHHHHHHHHHHHKKCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLKDDDKKHHHKDDHHHHHHHHHHHHHHHHHHHHKLCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLKDDDDKKKKDDDDHHHHHHHHHHHHHHHHHHKLLCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLKKKKKCCKDDDDHKKKKKKKKKKKKKKKKKCCCCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLLCCCCKKKKKCCCCCCCCCCCCCCCCCCCCCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLLCCCCCCCCCCCCCCCCCKCCCCCCCCCCCCCCCCCCLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLLLLLLLLLLLLLLLLLLLKKLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLLLLLLLLLLLLLLLLLLLKKLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLLLLLLLLLLLLLLLLLLLKKLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLLLLLLLLLLLLLLLLLLLKKLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKLLLLLLLLLLLLLLLLLLLLLLLLLLLKKLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK',
    'DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKFFFFFFFFFFFFFFFFFFFFFFFFFFFKKFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFF'
  ];
  function printArt() { return true; }
  function bakePrint() {
    var t = makeCanvas(PRINT_W, PRINT_H), c = t.ctx, x, y, a, row;
    for (y = 0; y < PRINT_H; y++) {
      row = PRINT_ROWS[y];
      for (x = 0; x < PRINT_W; x = a) {
        for (a = x + 1; a < PRINT_W && row.charAt(a) === row.charAt(x); a++);
        rect(c, x, y, a - x, 1, PRINT_GREY[row.charAt(x)]);
      }
    }
    return t;
  }

  /* ===================================================== THE WALL (0.5)

     The sage wall in the bed's shade, a little lighter toward the desk
     where the lamp and the room reach it. Under the lid, the shade the bed's
     rail throws. The one thing
     on this wall is the big black-and-white photo print (IMG_0744): a
     cluttered office, a wall clock, somebody in a white coat leaning back
     - redrawn here as greys only. And the afternoon coming through the
     shutters at the far end: a slanted patch of pale bands. */
  function bakeWall() {
    /* (No cable, clip or socket on this wall: the photographs show none.) */
    var t = makeCanvas(WALL_W, LANE_H), c = t.ctx, r = mulberry32(6401), i, x, y;
    for (y = 0; y < LANE_H; y++) rect(c, 0, y, WALL_W, 1, mix(P.wall, P.wallLo, y / LANE_H));
    for (i = 0; i < 520; i++) {
      x = (r() * WALL_W) | 0; y = (r() * LANE_H) | 0;
      rect(c, x, y, r() < 0.3 ? 2 : 1, 1, r() < 0.5 ? P.wallShade : P.wallLo);
    }
    /* THE SHUTTERS' LIGHT, the room's signature: each louvre's gap thrown
       along the wall as a long leaning bar, two panels' worth, fading at
       both ends - and dimmer than anything in the lane */
    function sunPatch(x0, y0, w, h, lean) {
      for (var b = 0; b * 10 < h; b++) {
        for (var q = 0; q < w; q++) {
          var kx = Math.sin(Math.PI * (q + 0.5) / w), ky = Math.sin(Math.PI * (b * 10 + 5) / h);
          var a = Math.round(kx * ky * 7) / 16;
          if (a <= 0) continue;
          c.fillStyle = alpha(P.sunBand, a.toFixed(3));
          c.fillRect((x0 + q) % WALL_W, y0 + b * 10 + Math.round(q * lean), 1, 5);
        }
      }
    }
    sunPatch(330, 30, 128, 120, 0.16);
    sunPatch(466, 44, 128, 120, 0.16);

    /* THE BED'S RAIL along the wall under the slats, bolted, and its shade */
    rect(c, 0, 0, WALL_W, 8, P.whiteShade);
    rect(c, 0, 0, WALL_W, 1, P.whiteDeep);
    rect(c, 0, 7, WALL_W, 1, P.whiteDeep);
    rect(c, 0, 8, WALL_W, 2, P.wallDeep);
    rect(c, 0, 10, WALL_W, 2, P.wallShade);
    for (x = 90; x < WALL_W; x += 180) { rect(c, x, 2, 3, 3, P.whiteDeep); dot(c, x + 1, 3, P.wallDeep); }

    /* THE PLANTATION SHUTTERS at the window end (IMG_0747, 0749): two
       panels of louvres, the afternoon bright between them - held a step
       down from white so the steel stays the brightest thing on screen */
    var sx0 = 6, sw = 76, sTop = 14, sBot = DESK_TOP - 2, pnl;
    rect(c, sx0 - 4, sTop - 4, sw * 2 + 14, sBot - sTop + 4, P.shutFrame);
    rect(c, sx0 - 4, sTop - 4, sw * 2 + 14, 1, P.shutLit);
    rect(c, sx0 + sw * 2 + 9, sTop - 4, 1, sBot - sTop + 4, P.shutDeep);
    for (pnl = 0; pnl < 2; pnl++) {
      var lx = sx0 + pnl * (sw + 6);
      rect(c, lx, sTop, sw, sBot - sTop - 4, P.shutGlow);
      for (y = sTop + 1; y < sBot - 8; y += 8) {
        rect(c, lx, y, sw, 5, P.shut);
        rect(c, lx, y, sw, 1, P.shutLit);
        rect(c, lx, y + 4, sw, 1, P.shutShade);
        rect(c, lx, y + 5, sw, 1, P.shutDeep);
      }
      rect(c, lx + (sw >> 1) - 1, sTop, 2, sBot - sTop - 4, P.shutShade);          /* the tilt rod */
      rect(c, lx - 1, sTop, 1, sBot - sTop - 4, P.shutDeep);
    }
    /* THE KEYBOARD next door, just past the desk's end: its black music
       rest with three slots standing against the louvres, the top of its
       body and keys, and the red-and-black headphones lying on them */
    var kx0 = 28, ky0 = 152;
    rect(c, kx0 + 26, ky0, 78, 34, P.black);
    rect(c, kx0 + 26, ky0, 78, 1, P.blackLit);
    for (i = 0; i < 3; i++) {
      rect(c, kx0 + 31, ky0 + 5 + i * 9, 24, 5, P.shutGlow); rect(c, kx0 + 31, ky0 + 5 + i * 9, 24, 1, P.shut);
      rect(c, kx0 + 75, ky0 + 5 + i * 9, 24, 5, P.shutGlow); rect(c, kx0 + 75, ky0 + 5 + i * 9, 24, 1, P.shut);
    }
    rect(c, kx0, ky0 + 34, 132, 5, P.black); rect(c, kx0, ky0 + 34, 132, 1, P.blackLit);
    for (x = kx0 + 2; x < kx0 + 20; x += 2) dot(c, x, ky0 + 36, P.blackHi);          /* the speaker grille */
    rect(c, kx0 + 40, ky0 + 35, 14, 3, '#5d7a66');                                 /* its little display */
    rect(c, kx0, ky0 + 39, 132, 6, '#e4e1d6');
    for (x = kx0 + 3; x < kx0 + 130; x += 4) { rect(c, x, ky0 + 39, 1, 6, '#b9b6aa'); if ((x >> 2) % 7 !== 2 && (x >> 2) % 7 !== 6) rect(c, x - 1, ky0 + 39, 2, 3, P.black); }
    rect(c, kx0, ky0 + 45, 132, 7, P.black); rect(c, kx0, ky0 + 45, 132, 1, P.blackLit);
    /* the headphones: the red band over, a red cup facing us, a black one behind */
    rect(c, kx0 + 74, ky0 + 22, 30, 3, '#b52a27'); rect(c, kx0 + 74, ky0 + 22, 30, 1, '#d9524e');
    rect(c, kx0 + 72, ky0 + 24, 3, 8, P.black); rect(c, kx0 + 103, ky0 + 24, 3, 8, P.black);
    disc(c, kx0 + 78, ky0 + 36, 7, P.black); disc(c, kx0 + 78, ky0 + 36, 5, '#b52a27'); disc(c, kx0 + 78, ky0 + 36, 2, '#d9524e');
    disc(c, kx0 + 102, ky0 + 36, 7, P.black); disc(c, kx0 + 102, ky0 + 36, 5, P.blackLit);
    /* the keyboard stands back a step, as the desk's things do: it is
       past the desk's end and the houses pass in front of it */
    rect(c, kx0, ky0, 132, 52, alpha(P.shut, 0.3));

    /* the print, hung pixel for pixel, and its shade on the wall */
    rect(c, 192, 41, 119, 77, P.wallShade);
    c.drawImage(T.print.canvas, 190, 38);
    return t;
  }

  /* ==================================================== THE DESK (0.75)

     His things, standing on the desk top. Each is drawn at 2.2 px to the
     centimetre off the photographs; the row is transparent above them so
     the wall shows through. Tile rows are lane rows (0 = CEIL). */
  function bakeHouse(c, x, base, w, h, roof, cols, rows) {
    var top = base - h, i, y;
    /* the gable: a peak one pixel a row */
    for (y = 0; y < roof; y++) {
      var hw = Math.round((w / 2) * (y + 1) / roof);
      rect(c, x + Math.round(w / 2) - hw, top + y, hw * 2, 1, y < 2 ? P.houseLit : P.house);
    }
    rect(c, x, top + roof, w, h - roof, P.house);
    rect(c, x, top + roof, 2, h - roof, P.houseLit);
    rect(c, x + w - 3, top + roof, 3, h - roof, P.houseShade);
    /* the grain of the pale ply, faint arcs */
    for (i = roof + 2; i < h - 2; i += 5) rect(c, x + 3, top + i + (i % 2), w - 7, 1, P.houseLit);
    for (i = 3; i < roof - 1; i += 4) { var gw = Math.round((w / 2) * i / roof) - 2; if (gw > 0) rect(c, x + Math.round(w / 2) - gw, top + i, gw * 2, 1, P.houseLit); }
    /* the cut-out windows, in ranks */
    var wy = top + roof + 3, cw = Math.max(2, Math.floor((w - 8) / cols) - 2);
    for (var ry = 0; ry < rows; ry++) {
      for (var cx = 0; cx < cols; cx++) {
        var wx = x + 4 + cx * (cw + 2) + 1, hw2 = Math.max(1, (cw - 1) >> 1);
        rect(c, wx, wy + ry * 9, hw2, 6, P.houseDeep);
        rect(c, wx + cw - hw2, wy + ry * 9, hw2, 6, P.houseDeep);
      }
    }
    rect(c, x + 1, base, w, 1, P.deskShade);
  }

  function bakeLampShade(c, x, top, w, h, r) {
    /* the linen drum, lit from inside: bright down its middle, the weave
       as short threads, a white trim at each rim */
    for (var i = 0; i < w; i++) {
      var k = Math.abs((i + 0.5) / w - 0.5) * 2;
      rect(c, x + i, top, 1, h, k > 0.86 ? P.linenShade : k > 0.55 ? P.linen : P.linenLit);
    }
    for (i = 0; i < w * h / 9; i++) {
      var tx = x + 1 + ((r() * (w - 2)) | 0), ty = top + 2 + ((r() * (h - 4)) | 0);
      if (r() < 0.6) rect(c, tx, ty, 1, 2 + ((r() * 3) | 0), P.linenThread);
      else rect(c, tx, ty, 2 + ((r() * 2) | 0), 1, P.linenThread);
    }
    rect(c, x, top, w, 2, P.whiteLit); rect(c, x, top + h - 2, w, 2, P.whiteLit);
  }

  function bakeDesk() {
    var t = makeCanvas(DESK_W, LANE_H), c = t.ctx, r = mulberry32(737), i, x, y;
    var B = 208;                       /* where the things at the back stand */

    /* the lamp's light on the wall first, under everything: a tall pool
       above and around the shade, as a drum lamp throws it */
    pool(c, 194, 150, 74, 78, P.linenLit, 0.42);
    pool(c, 194, 120, 40, 60, P.linenLit, 0.25);

    /* THE DESK TOP, seen nearly edge-on: fourteen rows of warm white,
       brighter by the lamp */
    for (y = DESK_TOP; y < LANE_H; y++) rect(c, 0, y, DESK_W, 1, mix(P.deskShade, P.desk, (y - DESK_TOP) / 9));
    rect(c, 0, DESK_TOP, DESK_W, 1, P.deskDeep);
    pool(c, 194, 211, 90, 8, P.whiteLit, 0.8);

    /* THE BED'S POST, hard against the wall at the desk's end */
    rect(c, 2, 0, 15, DESK_TOP + 1, P.whiteShade);
    rect(c, 2, 0, 3, DESK_TOP + 1, P.white);
    rect(c, 14, 0, 3, DESK_TOP + 1, P.whiteDeep);
    rect(c, 17, 0, 3, DESK_TOP, alpha(P.wallDeep, 0.5));
    for (y = 30; y < DESK_TOP - 20; y += 44) { rect(c, 8, y, 3, 3, P.whiteDeep); dot(c, 9, y + 1, P.wallDeep); }

    /* THE BLACK FRAME leaning at the other end (IMG_0739, 0740): white
       mount, kraft card, the pale lump of rock stuck to it */
    var fx = 652, fy = 126, fw = 56, fh = 84;
    rect(c, fx + 4, fy + 6, fw, fh - 4, alpha(P.wallDeep, 0.45));
    rect(c, fx, fy, fw, fh, P.black);
    rect(c, fx, fy, fw, 1, P.blackLit); rect(c, fx, fy, 1, fh, P.blackLit);
    rect(c, fx + 5, fy + 5, fw - 10, fh - 10, P.mat);
    rect(c, fx + 5, fy + 5, fw - 10, 1, P.whiteDeep);
    rect(c, fx + 14, fy + 17, fw - 28, fh - 36, P.kraft);
    for (i = 0; i < 40; i++) dot(c, fx + 15 + ((r() * (fw - 30)) | 0), fy + 18 + ((r() * (fh - 38)) | 0), '#8f7149');
    Jungle.rowsFill(c, [[5, 4], [3, 8], [2, 10], [1, 12], [0, 13], [0, 12], [1, 10], [3, 6]], fx + 23, fy + 34, '#f1f0ea');
    Jungle.rowsFill(c, [[9, 3], [10, 3], [9, 3], [7, 4]], fx + 23, fy + 38, '#c9c8c0');

    /* THE FOUR LITTLE HOUSES (IMG_0743): the tall one at the back, three
       smaller in front of it */
    bakeHouse(c, 60, B, 30, 58, 20, 2, 3);
    bakeHouse(c, 42, B + 3, 22, 40, 13, 2, 2);
    bakeHouse(c, 66, B + 5, 20, 30, 11, 2, 2);
    bakeHouse(c, 90, B + 1, 15, 22, 9, 1, 1);
    /* THE SAND TRAY in front of them: a low black box, a line of sand, the
       tiny rake's handle and two stones standing proud of it */
    rect(c, 36, 212, 32, 5, P.black); rect(c, 36, 212, 32, 1, P.blackLit);
    rect(c, 38, 211, 28, 1, '#b9a274');
    rect(c, 44, 210, 3, 1, P.stone); rect(c, 49, 210, 2, 1, '#6b4a3a');
    rect(c, 54, 209, 9, 1, P.black); rect(c, 54, 210, 2, 1, P.black);

    /* THE SHEEP (IMG_0743): a plush one lying between the houses and the
       sphere - a woolly cream body, the grey face low at the left with its
       dark eye and drooping ear, two round grey hooves. Wool is drawn as
       wool is read: a cloud of round curls with the light on their tops
       and the shade under them, never as strokes (strokes are quills). */
    var shx = 108, shy = 186;
    var WOOL = [[11, 9, 6], [18, 6, 6], [26, 6, 7], [33, 9, 6], [35, 14, 6], [29, 15, 7], [20, 15, 7], [12, 14, 6]];
    for (i = 0; i < WOOL.length; i++) disc(c, shx + WOOL[i][0], shy + WOOL[i][1] + 1, WOOL[i][2], P.fluffShade);
    for (i = 0; i < WOOL.length; i++) disc(c, shx + WOOL[i][0], shy + WOOL[i][1], WOOL[i][2] - (i > 3 ? 1 : 0), P.fluff);
    for (i = 0; i < 4; i++) disc(c, shx + WOOL[i][0] - 1, shy + WOOL[i][1] - 2, WOOL[i][2] - 3, P.whiteLit);
    /* the curls' own shade, where one tucks under the next */
    var CURL = [[14, 10], [22, 9], [30, 11], [17, 16], [25, 17], [33, 16], [21, 12], [28, 13]];
    for (i = 0; i < CURL.length; i++) { rect(c, shx + CURL[i][0], shy + CURL[i][1], 3, 1, P.fluffShade); dot(c, shx + CURL[i][0] + 3, shy + CURL[i][1] - 1, P.fluffShade); }
    /* the hooves, round and grey, on the desk */
    disc(c, shx + 15, shy + 20, 3, P.stone); rect(c, shx + 13, shy + 18, 4, 1, '#aaa7a2');
    disc(c, shx + 28, shy + 20, 3, P.stone); rect(c, shx + 26, shy + 18, 4, 1, '#aaa7a2');
    /* the face: grey plush, round, a dark eye, the ear, the topknot over it */
    disc(c, shx + 4, shy + 14, 5, P.stone); rect(c, shx + 1, shy + 10, 6, 1, '#aaa7a2'); rect(c, shx, shy + 11, 3, 1, '#aaa7a2');
    rect(c, shx + 2, shy + 13, 2, 2, P.outline);
    rect(c, shx - 1, shy + 16, 3, 1, '#6d6a66');
    rect(c, shx + 8, shy + 11, 3, 5, '#77746f'); rect(c, shx + 8, shy + 11, 3, 1, P.stone);
    disc(c, shx + 6, shy + 8, 3, P.fluff); rect(c, shx + 4, shy + 6, 4, 1, P.whiteLit);
    rect(c, shx + 2, shy + 24, 36, 1, P.deskShade);
    /* THE PALE SPHERE beside it, its near rim a step darker so the two part */
    disc(c, 157, 198, 12, '#c4c2b8');
    disc(c, 157, 198, 11, '#dedcd4');
    disc(c, 156, 197, 9, '#ebe9e2');
    for (y = -8; y <= 8; y += 2) for (x = -8; x <= 8; x += 2) {
      if (x * x + y * y < 78 && ((x + y) & 2)) dot(c, 157 + x, 198 + y, '#cfcdc4');
    }
    rect(c, 151, 187, 12, 2, '#f4f3ee');
    rect(c, 148, 209, 18, 1, P.deskShade);

    /* THE LAMP: the linen drum on its black base, lit */
    bakeLampShade(c, 180, 136, 29, 66, r);
    rect(c, 180, 202, 29, 8, P.black); rect(c, 180, 202, 29, 1, P.blackLit); rect(c, 181, 204, 2, 5, P.blackLit);
    rect(c, 179, 210, 32, 1, P.deskShade);
    rect(c, 209, 207, 9, 1, P.black); rect(c, 217, 204, 1, 4, P.black);      /* its cord to the wall */

    /* (here, in the photographs, lay a bill. It is not drawn. Bare desk.) */

    /* THE TYPED PAGE, lying flat: a sliver of white with rows of grey
       dashes, centred like a screenplay and quite unreadable */
    Jungle.rowsFill(c, [[8, 62], [6, 64], [4, 66], [3, 67], [1, 69], [0, 70]], 226, 211, '#f4f2ea');
    rect(c, 226, 217, 70, 1, P.deskShade);
    for (y = 0; y < 5; y++) {
      for (x = 238 - y; x < 286; x += 6 + ((r() * 5) | 0)) {
        if (r() < 0.75) rect(c, x, 212 + y, 2 + ((r() * 3) | 0), 1, y & 1 ? '#a9a9a6' : '#8e8e8c');
      }
    }

    /* THE MESH ORGANISER (IMG_0742): 73 x 62, black wire mesh, three bays
       across and four tiers, pens and markers leaning out of it, the teal
       notepad in its bottom tray */
    var ox = 304, oy = 146, ow = 73, oh = 62;
    rect(c, ox + 4, oy + 6, ow, oh - 4, alpha(P.wallDeep, 0.4));
    rect(c, ox, oy, ow, oh, P.mesh);
    for (y = oy + 1; y < oy + oh - 1; y++) for (x = ox + 1; x < ox + ow - 1; x++) {
      if (((x + y) & 1) === 0 && ((x - y) & 2)) dot(c, x, y, P.meshLit);
    }
    /* the open mouths of the bays, dark inside */
    var tiers = [[2, 16], [21, 14], [38, 11], [52, 8]];
    for (i = 0; i < tiers.length; i++) {
      for (var b = 0; b < 3; b++) rect(c, ox + 2 + b * 24, oy + tiers[i][0], 21, tiers[i][1] - (i > 1 ? 3 : 6), '#0f0f10');
      rect(c, ox, oy + tiers[i][0] + tiers[i][1], ow, 1, P.blackHi);
    }
    rect(c, ox, oy, ow, 1, P.blackHi); rect(c, ox, oy, 1, oh, P.blackHi); rect(c, ox + ow - 1, oy, 1, oh, P.black);
    /* what is in it: [x0, y0, x1, y1, body, cap] */
    var PENS = [
      [14, 12, 6, 2, '#f2d23c', '#f7e36a'], [20, 13, 12, -2, '#d2322d', '#8a1b18'], [30, 12, 34, 0, '#f2d23c', '#e9b91e'],
      [40, 12, 37, -3, '#f4f4f0', '#9a9a96'], [44, 13, 50, 1, '#63c45a', '#3f9a3a'], [8, 12, 2, 4, '#3f7fd6', '#274f9a'],
      [58, 12, 62, -4, '#1c1c1e', '#3a3a3e'], [66, 12, 69, 2, '#e85fa4', '#b03874'],
      [10, 30, 0, 24, '#e8c34a', '#d8a078'], [14, 31, 3, 27, '#63c45a', '#d8a078'], [18, 32, 7, 30, '#f0a0b4', '#d8a078'],
      [30, 30, 36, 24, '#f2d23c', '#e9b91e'], [40, 31, 46, 25, '#63c45a', '#3f9a3a'],
      [52, 30, 64, 27, '#f08a2c', '#c05a12'], [56, 33, 68, 31, '#f08a2c', '#f6b26a'], [50, 34, 58, 35, '#63c45a', '#3f9a3a'],
      [28, 44, 32, 40, '#f4f4f0', '#1c1c1e'], [36, 45, 39, 41, '#1c1c1e', '#66666c']
    ];
    for (i = 0; i < PENS.length; i++) {
      var pn = PENS[i];
      stroke(c, ox + pn[0], oy + pn[1], ox + pn[2], oy + pn[3], pn[4]);
      rect(c, ox + pn[2], oy + pn[3], 2, 2, pn[5]);
    }
    /* the black box and the paper slips standing in the top bays */
    rect(c, ox + 50, oy - 9, 20, 10, P.black); rect(c, ox + 50, oy - 9, 20, 1, P.blackLit); rect(c, ox + 62, oy - 5, 6, 4, '#d9d9d4');
    rect(c, ox + 24, oy - 5, 10, 6, '#e9e7df'); rect(c, ox + 26, oy - 3, 6, 1, '#a9a9a6');
    /* the teal pad sliding out of the bottom tray, a twist of foil, the chain */
    Jungle.rowsFill(c, [[4, 20], [2, 24], [0, 28], [0, 30]], ox + 22, oy + 52, P.teal);
    rect(c, ox + 22, oy + 55, 30, 1, '#3d9b97');
    rect(c, ox + 12, oy + 50, 9, 4, '#b9bcc0'); rect(c, ox + 13, oy + 51, 4, 1, '#e4e6e8');
    for (x = 0; x < 12; x += 2) dot(c, ox + 6 + x, oy + 62 + ((x >> 1) & 1), '#9aa0a6');
    rect(c, ox + 58, oy + 56, 5, 4, '#f08a2c'); rect(c, ox + 66, oy + 54, 4, 6, '#9a6ad0');
    rect(c, ox - 1, oy + oh, ow + 3, 1, P.deskShade);

    /* THE WOODEN MARBLE GAME (IMG_0738): a long low tray, its lane rail,
       marbles standing just proud of the rim, the green elastic at one end */
    var mx = 402, my = 199;
    rect(c, mx, my, 100, 12, P.wood);
    rect(c, mx, my, 100, 2, P.woodLit); rect(c, mx, my + 10, 100, 2, P.woodShade);
    rect(c, mx, my, 1, 12, P.woodLit); rect(c, mx + 99, my, 1, 12, P.woodDeep);
    for (i = 0; i < 26; i++) rect(c, mx + 3 + ((r() * 90) | 0), my + 3 + ((r() * 6) | 0), 5 + ((r() * 8) | 0), 1, r() < 0.5 ? P.woodShade : P.woodLit);
    rect(c, mx + 22, my - 2, 52, 2, P.woodShade); rect(c, mx + 22, my - 3, 52, 1, P.woodLit);
    var MARBLES = [[8, P.steelLit], [12, '#3f6fd0'], [16, '#d2322d'], [56, P.steelLit], [61, '#d2322d'], [78, '#3f6fd0'], [83, P.steelLit]];
    for (i = 0; i < MARBLES.length; i++) {
      rect(c, mx + MARBLES[i][0], my - 2, 3, 2, MARBLES[i][1]); dot(c, mx + MARBLES[i][0], my - 2, '#ffffff');
      if (MARBLES[i][0] > 20 && MARBLES[i][0] < 74) { rect(c, mx + MARBLES[i][0], my - 5, 3, 2, MARBLES[i][1]); dot(c, mx + MARBLES[i][0], my - 5, '#ffffff'); }
    }
    rect(c, mx + 80, my - 4, 2, 4, P.woodDeep); rect(c, mx + 96, my - 4, 2, 4, P.woodDeep);
    rect(c, mx + 80, my - 5, 18, 2, P.elastic); rect(c, mx + 80, my - 5, 18, 1, '#48b08c');
    rect(c, mx - 1, my + 12, 103, 1, P.deskShade);

    /* THE NEWTON'S CRADLE (IMG_0739, 0741), the one that started all this:
       chrome hoops on a maroon base, five balls on their threads */
    var nx = 544, ny = 166;
    rect(c, nx - 2, 204, 46, 6, P.maroon); rect(c, nx - 2, 204, 46, 1, P.maroonLit); rect(c, nx - 2, 209, 46, 1, '#3d131c');
    rect(c, nx, ny, 2, 39, P.steelLit); rect(c, nx + 40, ny, 2, 39, P.steelLit);
    rect(c, nx + 1, ny, 1, 39, P.steelMid); rect(c, nx + 41, ny, 1, 39, P.steelMid);
    rect(c, nx, ny, 42, 2, P.steelLit); rect(c, nx + 1, ny + 1, 40, 1, P.steelMid);
    dot(c, nx, ny, P.wall); dot(c, nx + 41, ny, P.wall);
    T.cradleAt = [nx + 7, ny + 2, 197];     /* first ball's x, the bar's row, the balls' row: drawn live */
    rect(c, nx - 3, 210, 48, 1, P.deskShade);

    /* THE TOY SAFE (IMG_0739, 0740): camo green and cream, a coin... no:
       a SLOT in its lid, the dial, the keypad */
    bakeSafe(c, 606, 166, r);
    rect(c, 590, 207, 18, 2, '#8fd0ca'); rect(c, 590, 209, 20, 1, '#6db8b2');        /* the teal sheets behind it */
    rect(c, 605, 210, 34, 1, P.deskShade);

    /* THE SPIRAL NOTEBOOK lying flat in front of the cradle: a plain
       black cover (no maker's name), its pages, the coil along the near edge */
    rect(c, 512, 213, 60, 1, P.black); rect(c, 510, 214, 62, 1, P.blackLit);
    rect(c, 509, 215, 64, 1, '#dcdcd6'); rect(c, 509, 216, 64, 1, '#a9a9a4');
    for (x = 510; x < 572; x += 3) dot(c, x, 217, '#8a8f96');
    /* THE BACKDROP STANDS BACK: everything on the desk is washed a fifth
       of the way to the wall, so nothing behind the lane is near-black and
       only pillars and balls carry a dark line */
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = alpha(P.wall, 0.2); c.fillRect(0, 0, DESK_W, LANE_H);
    c.globalCompositeOperation = 'source-over';
    return t;
  }

  /* the safe's body, 30 x 44, drawn at (x, y): shared by the desk's own
     safe and the pillar that stands one on a stack of notebooks */
  function bakeSafe(c, x, y, r) {
    rect(c, x - 1, y, 32, 8, P.safe); rect(c, x - 1, y, 32, 1, P.safeLit); rect(c, x - 1, y + 7, 32, 1, P.safeShade);
    rect(c, x + 9, y + 3, 12, 1, P.safeShade);                                    /* the slot */
    dot(c, x + 1, y + 2, P.safeLit); dot(c, x + 28, y + 2, P.safeLit); dot(c, x + 1, y + 5, P.safeLit); dot(c, x + 28, y + 5, P.safeLit);
    rect(c, x, y + 8, 30, 36, P.safeCream);
    /* the camo: soft blobs of two greens on the cream */
    for (var i = 0; i < 16; i++) {
      var bx = x + ((r() * 26) | 0), by = y + 9 + ((r() * 32) | 0), bw = 4 + ((r() * 6) | 0);
      rect(c, bx, by, Math.min(bw, x + 30 - bx), 2 + ((r() * 2) | 0), i % 3 ? P.safe : P.safeCamo);
      rect(c, bx + 1, by - 1, Math.max(1, Math.min(bw - 3, x + 29 - bx)), 1, i % 3 ? P.safe : P.safeCamo);
    }
    rect(c, x + 2, y + 11, 26, 5, P.safeCream); rect(c, x + 4, y + 13, 22, 1, P.safeShade);     /* the note slot */
    dot(c, x + 11, y + 11, P.safeShade); dot(c, x + 18, y + 11, P.safeShade);
    /* the door: a green frame, the cream dial, the black keypad */
    rect(c, x + 1, y + 19, 28, 19, P.safe); rect(c, x + 1, y + 19, 28, 1, P.safeLit); rect(c, x + 1, y + 37, 28, 1, P.safeShade);
    disc(c, x + 9, y + 28, 5, P.safeLit); disc(c, x + 9, y + 28, 4, P.safeCream); rect(c, x + 7, y + 27, 5, 3, '#fbf6d6');
    rect(c, x + 17, y + 22, 10, 13, P.black);
    for (var ky = 0; ky < 4; ky++) for (var kx = 0; kx < 3; kx++) dot(c, x + 18 + kx * 3 + 1, y + 23 + ky * 3 + 1, '#e9e7df');
    rect(c, x + 29, y + 8, 1, 36, P.safeShade); rect(c, x, y + 8, 1, 36, P.safeLit);
  }

  /* ======================================================== THE LID

     The loft bed from underneath, in section: the mattress's edge, the
     ends of the pine slats with the dark between them, and the white side
     rail the whole bed hangs its weight on - and the balls hang theirs.
     Its last row is the kill row, a dark arris. */
  /* paintSlats(ctx, W) paints rows 0..23 of a W-wide lid (W a multiple of
     30 or 120 tiles cleanly): published so THE KEYBOARD's lid is this one. */
  function paintSlats(c, W) {
    var x, LID_W = W;
    rect(c, 0, 0, LID_W, 5, '#55565e'); rect(c, 0, 4, LID_W, 1, '#3c3d44');
    rect(c, 0, 5, LID_W, 8, '#4d483f'); rect(c, 0, 5, LID_W, 2, '#8d8468');        /* the light that leaks between the slats */
    for (x = 4; x < LID_W; x += 30) {
      rect(c, x, 5, 16, 7, P.pine); rect(c, x, 5, 16, 1, P.pineLit); rect(c, x, 11, 16, 1, P.pineShade);
      rect(c, x + 15, 5, 1, 7, P.pineShade);
      rect(c, x + 4, 8, 7, 1, P.pineShade); rect(c, x + 6, 9, 3, 1, P.pineDeep);        /* the end grain */
    }
    rect(c, 0, 12, LID_W, 1, P.pineDeep);
    rect(c, 0, 13, LID_W, 10, P.white);
    rect(c, 0, 13, LID_W, 1, P.whiteLit);
    rect(c, 0, 20, LID_W, 2, P.whiteShade);
    rect(c, 0, 22, LID_W, 1, P.whiteDeep);
    rect(c, 0, 23, LID_W, 1, P.outline);
    for (x = 26; x < LID_W; x += 120) { rect(c, x, 16, 4, 4, P.whiteDeep); rect(c, x + 1, 17, 2, 2, P.steelMid); dot(c, x + 1, 17, P.steel); }
  }
  function bakeLid() {
    var t = makeCanvas(LID_W, CEIL);
    paintSlats(t.ctx, LID_W);
    return t;
  }

  /* ====================================================== THE FLOOR

     The desk's white top edge (the kill row), its thick front, the shadow
     under it, and the dark below. (The chair is pushed in under the desk,
     below the frame: its headrest read as a blob and is not drawn.) */
  function bakeFloor() {
    var H = VH - FLOOR, t = makeCanvas(FLOOR_W, H), c = t.ctx, r = mulberry32(746), x, y;
    rect(c, 0, 0, FLOOR_W, 1, P.whiteLit);
    for (y = 1; y < 15; y++) rect(c, 0, y, FLOOR_W, 1, mix(P.desk, P.deskShade, (y - 1) / 16));
    rect(c, 0, 1, FLOOR_W, 1, P.deskLit);
    rect(c, 0, 15, FLOOR_W, 1, P.deskDeep);
    for (y = 16; y < H; y++) rect(c, 0, y, FLOOR_W, 1, mix(P.under, P.underDeep, (y - 16) / (H - 16)));
    for (x = 0; x < 60; x++) rect(c, (r() * FLOOR_W) | 0, 3 + ((r() * 11) | 0), 3 + ((r() * 6) | 0), 1, P.deskLit);
    return t;
  }

  /* ====================================================== THE PILLARS

     The top half is always the bed's own white post, hanging from the
     rail, with a bolted collar where it is cut. The bottom half is the
     post again or a stack of spiral notebooks, under the same collar: THE
     COLLAR AND THE DARK OUTLINE ARE THE BAY'S ONE PILLAR TELL, and nothing
     in the backdrop wears either. Every pixel is inside its boxes. */
  function bakePillars() {
    var r = mulberry32(6464), x, y, i, t, c;
    /* the post, 34 x 48, repeating: paint-white, its edges, the bed's rows of holes */
    t = T.post = makeCanvas(34, 48); c = t.ctx;
    rect(c, 0, 0, 34, 48, P.white);
    rect(c, 1, 0, 3, 48, P.whiteLit);
    rect(c, 26, 0, 7, 48, P.whiteShade); rect(c, 30, 0, 3, 48, P.whiteDeep);
    rect(c, 0, 0, 1, 48, P.outline); rect(c, 33, 0, 1, 48, P.outline);
    for (i = 0; i < 10; i++) rect(c, 5 + ((r() * 18) | 0), (r() * 48) | 0, 1, 3 + ((r() * 5) | 0), P.whiteLit);
    rect(c, 14, 10, 4, 4, P.whiteDeep); rect(c, 15, 11, 2, 2, P.deskDeep);
    rect(c, 14, 34, 4, 4, P.whiteDeep); rect(c, 15, 35, 2, 2, P.deskDeep);

    /* the collar, 42 x 9: a white steel strap with two hex bolt heads */
    t = T.collar = makeCanvas(42, 9); c = t.ctx;
    rect(c, 0, 0, 42, 9, P.outline);
    rect(c, 1, 1, 40, 7, P.steelLit); rect(c, 1, 1, 40, 2, P.steel); rect(c, 1, 6, 40, 2, P.steelMid);
    for (i = 0; i < 2; i++) {
      x = 6 + i * 25;
      rect(c, x, 2, 5, 5, P.steelDeep); rect(c, x + 1, 2, 3, 5, P.steelDark); rect(c, x + 1, 3, 2, 2, P.steel);
    }
    rect(c, 18, 3, 6, 3, P.steelMid); rect(c, 19, 4, 4, 1, P.steelDark);

    /* a spiral notebook edge-on, 34 x 7 repeating: black cover, pages, coil */
    t = T.bookCol = makeCanvas(34, 7); c = t.ctx;
    rect(c, 0, 0, 34, 7, '#dcdcd6');
    rect(c, 0, 0, 34, 2, P.black); rect(c, 1, 0, 32, 1, P.blackLit);
    rect(c, 0, 4, 34, 1, '#bdbdb7'); rect(c, 0, 6, 34, 1, '#8f8f8a');
    for (x = 2; x < 9; x += 2) { rect(c, x, 1, 1, 5, '#8a8f96'); }
    rect(c, 0, 0, 1, 7, P.outline); rect(c, 33, 0, 1, 7, P.outline);
  }

  /* ======================================================= THE BALLS

     A ball is a chrome sphere 19 across, baked by shading each pixel off
     its normal: the pale rail and the lamp above, a dark band where the
     room's horizon bends round it, the white desk below, one hard
     highlight. Brass is the same sphere in brass with an arrow cut in it. */
  function bakeBall(pal, arrow) {
    var S = 21, t = makeCanvas(S, S), c = t.ctx, x, y;
    for (y = 0; y < S; y++) {
      for (x = 0; x < S; x++) {
        var dx = x - 10, dy = y - 10, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 9.6) continue;
        var nx = dx / 9.6, ny = dy / 9.6, col;
        if (d > 8.5) col = pal.deep;
        else if ((nx + 0.38) * (nx + 0.38) + (ny + 0.42) * (ny + 0.42) < 0.035) col = pal.hi;
        else if ((nx + 0.38) * (nx + 0.38) + (ny + 0.42) * (ny + 0.42) < 0.11) col = pal.base;
        else {
          /* the room, bent: the band rides up toward the rim */
          var band = ny + 0.22 * nx * nx;
          if (band < -0.5) col = pal.lit;
          else if (band < -0.12) col = pal.base;
          else if (band < 0.02) col = pal.lit;
          else if (band < 0.26) col = pal.dark;
          else if (band < 0.5) col = pal.mid;
          else if (band < 0.78) col = pal.lit;
          else col = pal.base;
          if (d > 7.4 && nx > 0.2) col = pal.dark;          /* the far side turns away */
        }
        dot(c, x, y, col);
      }
    }
    if (arrow) {
      rect(c, 9, 5, 3, 11, pal.deep);
      rect(c, 8, 6, 5, 1, pal.deep); rect(c, 7, 7, 7, 1, pal.deep); rect(c, 6, 8, 9, 1, pal.deep);
      rect(c, 10, 4, 1, 11, pal.hi); rect(c, 9, 6, 3, 1, pal.hi); rect(c, 8, 7, 5, 1, pal.hi);
    }
    return t;
  }
  function bakeBalls() {
    T.ball = bakeBall({ hi: P.steelHi, base: P.steel, lit: P.steelLit, mid: P.steelMid, dark: P.steelDark, deep: P.steelDeep });
    T.brass = bakeBall({ hi: P.brassHi, base: P.brass, lit: P.brassLit, mid: P.brassMid, dark: P.brassDark, deep: P.brassDeep }, true);
    /* the small ones on the desk's own cradle, 6 across */
    var t = T.ballTiny = makeCanvas(6, 6), c = t.ctx;
    rect(c, 1, 0, 4, 6, P.steelMid); rect(c, 0, 1, 6, 4, P.steelMid);
    rect(c, 1, 1, 3, 2, P.steel); dot(c, 1, 1, P.steelHi); rect(c, 2, 4, 3, 1, P.steelDark); dot(c, 4, 3, P.steelDark);
    /* THE GHOST: the lower rim of where the next flap puts a ball - a pale
       crescent, and for brass the upper rim */
    var mk = function (up) {
      var g = makeCanvas(21, 21), gc = g.ctx;
      for (var y = 0; y < 21; y++) for (var x = 0; x < 21; x++) {
        var dx = x - 10, dy = y - 10, d = Math.sqrt(dx * dx + dy * dy);
        if (d > 9.6 || d <= 8.5) continue;
        if ((up ? -dy : dy) < 3) continue;
        gc.fillStyle = 'rgba(255,255,255,0.62)'; gc.fillRect(x, y, 1, 1);
      }
      return g;
    };
    T.ghostDn = mk(false); T.ghostUp = mk(true);
    /* THE REACH: a dotted plumb line, and the end mark */
    t = T.dots = makeCanvas(1, 220); c = t.ctx;
    for (var y = 0; y < 220; y += 4) { c.fillStyle = 'rgba(42,38,34,0.42)'; c.fillRect(0, y, 1, 2); }
    t = T.endMark = makeCanvas(11, 3); c = t.ctx;
    c.fillStyle = 'rgba(42,38,34,0.7)'; c.fillRect(0, 1, 11, 2);
    /* THE CLACK: a four-point spark, two sizes */
    t = T.spark = makeCanvas(7, 7); c = t.ctx;
    rect(c, 3, 0, 1, 7, '#ffffff'); rect(c, 0, 3, 7, 1, '#ffffff'); rect(c, 2, 2, 3, 3, '#ffffff');
    t = T.sparkS = makeCanvas(5, 5); c = t.ctx;
    rect(c, 2, 0, 1, 5, '#ffffff'); rect(c, 0, 2, 5, 1, '#ffffff');
  }

  /* ======================================================= THE GIFTS */
  function bakeGifts() {
    var t, c, i;
    /* THE RED MARKER, cap off, nib down: 7 x 19 */
    t = T.marker = makeCanvas(7, 19); c = t.ctx;
    rect(c, 0, 0, 7, 13, P.outline);
    rect(c, 1, 1, 5, 11, P.marker); rect(c, 1, 1, 2, 11, P.markerLit); rect(c, 5, 1, 1, 11, P.markerDark);
    rect(c, 1, 4, 5, 2, '#f4f0e6');                                   /* its blank label band */
    rect(c, 1, 13, 5, 3, P.outline); rect(c, 2, 13, 3, 2, '#e9e7df');
    rect(c, 2, 16, 3, 2, P.outline); rect(c, 3, 16, 1, 2, P.marker); dot(c, 3, 18, P.nib);
    t = T.markerLying = makeCanvas(19, 7); c = t.ctx;
    c.translate(0, 7); c.rotate(-Math.PI / 2); c.drawImage(T.marker.canvas, 0, 0);
    /* THE RAKE from the sand tray, twirling: eight frames, 17 x 17 */
    T.rake = [];
    for (i = 0; i < 8; i++) {
      t = makeCanvas(17, 17); c = t.ctx;
      var a = i * TAU / 8, cs = Math.cos(a), sn = Math.sin(a);
      var pt = function (u, v) { return [Math.round(8 + u * cs - v * sn), Math.round(8 + u * sn + v * cs)]; };
      var h0 = pt(0, -7), h1 = pt(0, 5), b0 = pt(-5, 5), b1 = pt(5, 5), q;
      stroke(c, h0[0] - 1, h0[1] - 1, h1[0] - 1, h1[1] - 1, P.outline, 3);
      stroke(c, b0[0] - 1, b0[1] - 1, b1[0] - 1, b1[1] - 1, P.outline, 3);
      for (q = -5; q <= 5; q += 2.5) { var t0 = pt(q, 5), t1 = pt(q, 8); stroke(c, t0[0] - 1, t0[1] - 1, t1[0] - 1, t1[1] - 1, P.outline, 3); }
      stroke(c, h0[0], h0[1], h1[0], h1[1], P.rake, 1);
      stroke(c, b0[0], b0[1], b1[0], b1[1], P.rake, 1);
      for (q = -5; q <= 5; q += 2.5) { t0 = pt(q, 5); t1 = pt(q, 7); stroke(c, t0[0], t0[1], t1[0], t1[1], P.rakeDark, 1); }
      T.rake.push(t);
    }
    /* THE GOLDEN MARBLE: 11 across, a swirl in it, four frames of roll */
    T.marble = [];
    for (i = 0; i < 4; i++) {
      t = makeCanvas(11, 11); c = t.ctx;
      disc(c, 5, 5, 5, P.outline); disc(c, 5, 5, 4, P.gold);
      var sa = i * TAU / 4;
      for (var k = -3; k <= 3; k++) {
        var sx = 5 + Math.round(Math.cos(sa) * k + Math.sin(sa) * Math.sin(k * 0.9) * 1.6);
        var sy = 5 + Math.round(Math.sin(sa) * k - Math.cos(sa) * Math.sin(k * 0.9) * 1.6);
        dot(c, sx, sy, P.goldDeep);
      }
      rect(c, 3, 2, 2, 2, P.goldHi); dot(c, 7, 7, P.goldDeep); dot(c, 6, 8, P.goldDeep);
      T.marble.push(t);
    }
    /* THE LITTLE HOUSE: the smallest of the four, 11 x 15, for the spare life */
    t = T.house = makeCanvas(13, 17); c = t.ctx;
    var rows = [[5, 1], [4, 3], [3, 5], [2, 7], [1, 9], [0, 11], [0, 11], [0, 11], [0, 11], [0, 11], [0, 11], [0, 11], [0, 11], [0, 11], [0, 11]];
    Jungle.rowsOutline(c, rows, 1, 1, P.outline);
    Jungle.rowsFill(c, rows, 1, 1, P.house);
    rect(c, 1, 6, 2, 10, P.houseLit); rect(c, 10, 7, 2, 9, P.houseShade);
    rect(c, 6, 2, 1, 1, P.houseLit); rect(c, 5, 3, 2, 1, P.houseLit);
    rect(c, 4, 8, 2, 3, P.houseDeep); rect(c, 8, 8, 2, 3, P.houseDeep); rect(c, 6, 12, 2, 4, P.houseDeep);
    /* LITTER: a pen cap, a paper clip, pencil shavings, a marble */
    T.litter = [];
    t = makeCanvas(9, 4); c = t.ctx; rect(c, 0, 1, 9, 3, '#3f7fd6'); rect(c, 0, 1, 9, 1, '#7fb0f0'); rect(c, 6, 0, 3, 1, '#3f7fd6'); rect(c, 0, 3, 9, 1, '#274f9a'); T.litter.push(t);
    t = makeCanvas(10, 4); c = t.ctx; rect(c, 0, 1, 10, 1, '#9aa0a6'); rect(c, 0, 3, 10, 1, '#9aa0a6'); dot(c, 0, 2, '#9aa0a6'); dot(c, 9, 2, '#9aa0a6'); rect(c, 3, 2, 6, 1, '#c8ccd0'); T.litter.push(t);
    t = makeCanvas(12, 4); c = t.ctx; rect(c, 1, 2, 4, 2, '#e8c98a'); rect(c, 1, 2, 4, 1, '#d2322d'); rect(c, 6, 1, 5, 3, '#e8c98a'); rect(c, 6, 1, 5, 1, '#f2d23c'); dot(c, 3, 1, '#b79d74'); dot(c, 11, 3, '#5a4833'); T.litter.push(t);
    t = makeCanvas(5, 5); c = t.ctx; rect(c, 1, 0, 3, 5, '#3f6fd0'); rect(c, 0, 1, 5, 3, '#3f6fd0'); dot(c, 1, 1, '#ffffff'); dot(c, 3, 3, '#274f9a'); T.litter.push(t);
  }

  /* ========================================================== BUILD */
  function build() {
    if (T.wall) return;
    T.printLive = printArt();
    T.print = bakePrint(T.printLive);
    T.wall = bakeWall();
    T.desk = bakeDesk();
    T.lid = bakeLid();
    T.floor = bakeFloor();
    bakePillars();
    bakeBalls();
    bakeGifts();
    T.lidTile = T.lid; T.steelBall = T.ball; T.brassBall = T.brass;
  }

  /* ======================================================== DRAWING */

  /* THE DESK'S OWN CRADLE answers the thumb too: its five small balls are
     drawn live over the baked hoops, the end one kicking out for a third
     of a second after every flap and the far one answering it. `sw` is the
     seconds since the last flap, kept in the ledger by stepWorld; a menu
     has none and the cradle hangs still. */
  function drawDeskCradle(ctx, scroll, sw) {
    var off = wrap(scroll * PAR_DESK, DESK_W), A = T.cradleAt, i;
    for (var bx = A[0] - off; bx < VW + 40; bx += DESK_W) {
      if (bx < -60) continue;
      var x0 = Math.round(bx), bar = CEIL + A[1], row = CEIL + A[2];
      for (i = 0; i < 5; i++) {
        var dx = 0;
        if (sw < 0.3 && i === 4) dx = Math.round(6 * Math.sin(Math.PI * sw / 0.3));
        else if (sw >= 0.3 && sw < 0.6 && i === 0) dx = -Math.round(4 * Math.sin(Math.PI * (sw - 0.3) / 0.3));
        var cx = x0 + i * 6 + dx, cy = row - (dx ? 1 : 0);
        strand(ctx, x0 + i * 6 + 2, cx + 2, cy, bar, P.steelLit);
        ctx.drawImage(T.ballTiny.canvas, cx, cy);
      }
    }
  }

  function drawRoom(ctx, scroll, sw) {
    tileX(ctx, T.wall.canvas, scroll * PAR_WALL, CEIL);
    tileX(ctx, T.desk.canvas, scroll * PAR_DESK, CEIL);
    drawDeskCradle(ctx, scroll, sw);
  }
  /* The print once waited on two sprites and was repainted the first frame
     they had loaded. It is a map now (printArt() is always true), so this
     never repaints; it stays so a neighbour's call is unchanged. */
  function printLate() {
    if (T.printLive || !printArt()) return;
    T.printLive = true;
    var p = bakePrint(true);
    T.print.ctx.clearRect(0, 0, PRINT_W, PRINT_H); T.print.ctx.drawImage(p.canvas, 0, 0);
    var w = bakeWall();
    T.wall.ctx.clearRect(0, 0, WALL_W, LANE_H); T.wall.ctx.drawImage(w.canvas, 0, 0);
    for (var k in T.cover) if (k.charAt(0) === 'w') delete T.cover[k];
  }
  function drawBackdrop(ctx, scroll, obstacles, run) {
    printLate();
    var L = run && run.ledger;
    drawRoom(ctx, scroll, L && L.deskSw !== undefined ? L.deskSw : 9);
  }
  function drawCeiling(ctx, scroll) { tileX(ctx, T.lid.canvas, scroll, 0); }
  function drawFloor(ctx, scroll) { tileX(ctx, T.floor.canvas, scroll, FLOOR); }

  /* a tile laid up a column from yBot (anchored there), and down one from yTop */
  function colUp(ctx, tile, x, yTop, yBot) {
    var th = tile.h, y = yBot;
    while (y > yTop) {
      var s = Math.min(th, y - yTop);
      ctx.drawImage(tile.canvas, 0, th - s, tile.w, s, x, y - s, tile.w, s);
      y -= s;
    }
  }
  function colDown(ctx, tile, x, yTop, yBot) {
    var th = tile.h, y = yTop;
    while (y < yBot) {
      var s = Math.min(th, yBot - y);
      ctx.drawImage(tile.canvas, 0, 0, tile.w, s, x, y, tile.w, s);
      y += s;
    }
  }

  function drawPillar(ctx, ob) {
    var x = Math.round(ob.x), top = ob.gapY, bot = ob.gapY + ob.gapH, v = ob.variant || 0;
    if (x > VW + 8 || x + 46 < 0) return;
    /* the post from the rail, its collar at the cut, its shade on the wall */
    Tint.rect(ctx, x + 34, CEIL, 3, top - 9 - CEIL, P.void, 3);
    if (top - 9 > CEIL) colUp(ctx, T.post, x, CEIL, top - 9);
    ctx.drawImage(T.collar.canvas, x - 4, top - 9);
    Tint.rect(ctx, x + 34, bot + 9, 3, FLOOR - bot - 9, P.void, 3);
    ctx.drawImage(T.collar.canvas, x - 4, bot);
    if (FLOOR > bot + 9) { if (v === 1) colUp(ctx, T.bookCol, x, bot + 9, FLOOR); else colDown(ctx, T.post, x, bot + 9, FLOOR); }
  }

  /* --------------------------------------------------------- the balls

     ONE GEOMETRY for the picture and the boxes: ballX / ballY, off the
     obstacle's own numbers. Steel balls of a formation share y0, brass
     ones y1 (`mask` says which are brass). A cradle's end balls swing on
     `sw`, the seconds since its last clack: the right one out and back,
     then the left one answering, smaller. k0..k4 are each ball's seconds
     since a hot doodad knocked it away (0 = still hanging). */
  function isBrass(ob, i) { return (ob.mask >> i) & 1; }
  function swingDx(ob, i) {
    if (ob.n !== 5 || ob.sw >= 2 * SW_T) return 0;
    if (i === 4 && ob.sw < SW_T) return Math.round(SW_A * Math.sin(Math.PI * ob.sw / SW_T));
    if (i === 0 && ob.sw >= SW_T) return -Math.round(SW_A * 0.6 * Math.sin(Math.PI * (ob.sw - SW_T) / SW_T));
    return 0;
  }
  function anchorX(ob, i) { return Math.round(ob.x) + BALL_R + (ob.pitch || PITCH) * i; }
  function ballX(ob, i) { return anchorX(ob, i) + swingDx(ob, i); }
  function ballY(ob, i) {
    var y = isBrass(ob, i) ? ob.y1 : ob.y0, dx = swingDx(ob, i);
    return Math.round(y - dx * dx / (2 * Math.max(30, y - CEIL)));
  }
  function koOf(ob, i) { return i === 0 ? ob.k0 : i === 1 ? ob.k1 : i === 2 ? ob.k2 : i === 3 ? ob.k3 : ob.k4; }

  /* a thread from (x0, yTop) to (x1, yBot), one pixel wide, as short
     vertical runs: a dozen rects however long it is */
  function strand(ctx, x0, x1, yBot, yTop, col) {
    var h = yBot - yTop, dx = x1 - x0, n = Math.abs(dx) + 1, s = dx < 0 ? -1 : 1;
    if (h <= 0) return;
    ctx.fillStyle = col;
    for (var k = 0; k < n; k++) {
      var ya = yTop + Math.round(h * k / n), yb = yTop + Math.round(h * (k + 1) / n);
      ctx.fillRect(x0 + s * k, ya, 1, Math.max(1, yb - ya));
    }
    /* a bright pixel every six rows: a thread catches the light in beads */
    ctx.fillStyle = P.stringHi;
    for (var y = yTop + 3; y < yBot; y += 6) ctx.fillRect(x0 + s * Math.min(n - 1, Math.floor((y - yTop) * n / h)), y, 1, 1);
  }

  function drawBalls(ctx, ob) {
    if (!ob.n) return;
    var x = Math.round(ob.x), i;
    if (x > VW + 30 || x + ob.w < -30) return;
    for (i = 0; i < ob.n; i++) {
      var brass = isBrass(ob, i), ax = anchorX(ob, i), ko = koOf(ob, i);
      var sprite = brass ? T.brass : T.ball;
      if (ko > 0) {
        /* KNOCKED: it swings up on its threads and is gone into the slats */
        var len = (brass ? ob.y1 : ob.y0) - CEIL, th = 2.5 * Jungle.ease(Math.min(1, ko / KO_T));
        var kx = Math.round(ax + len * Math.sin(th)), ky = Math.round(CEIL + len * Math.cos(th));
        if (ky > CEIL - 10) {
          if (ky - 8 > CEIL) strand(ctx, ax, kx, ky - 8, CEIL, P.string);
          blitBelowCeil(ctx, sprite.canvas, kx - 10, ky - 10);
        }
        continue;
      }
      var cx = ballX(ob, i), cy = ballY(ob, i);
      /* its two threads, a V from the rail */
      strand(ctx, ax - 5, cx - 2, cy - 8, CEIL, P.string);
      strand(ctx, ax + 5, cx + 2, cy - 8, CEIL, P.stringShade);
      /* how far it can come: the plumb line and the end mark; for brass,
         how far it sinks */
      var end = ob.lim + BALL_R, from = cy + BALL_R + 3;
      if (brass) {
        /* brass goes UP: its line runs to the slats, its mark is up there */
        var up0 = TOP - BALL_R - 2, upH = cy - BALL_R - 3 - up0;
        if (upH > 3) { ctx.drawImage(T.dots.canvas, 0, 0, 1, upH, cx, up0, 1, upH); ctx.drawImage(T.endMark.canvas, cx - 5, up0 - 2); }
      } else if (end - from > 3) {
        ctx.drawImage(T.dots.canvas, 0, 0, 1, end - from, cx, from, 1, end - from);
        ctx.drawImage(T.endMark.canvas, cx - 5, end - 1);
      }
      /* where the next flap puts it */
      if (brass) { if (ob.t1 - NOTCH >= TOP) ctx.drawImage(T.ghostUp.canvas, cx - 10, Math.round(ob.t1) - NOTCH - 10); }
      else if (ob.t0 + NOTCH <= ob.lim) ctx.drawImage(T.ghostDn.canvas, cx - 10, Math.round(ob.t0) + NOTCH - 10);
      ctx.drawImage(sprite.canvas, cx - 10, cy - 10);
      /* coming down: two streaks over it */
      if (brass ? ob.y1 > ob.t1 : ob.y0 < ob.t0) {
        var sy = brass ? cy + 11 : cy - 16;
        Tint.rect(ctx, cx - 6, sy, 1, 5, '#ffffff', 9); Tint.rect(ctx, cx + 6, sy, 1, 5, '#ffffff', 9);
      }
      /* THE CLACK: a spark where steel meets steel (or at the knot) */
      if (ob.fl > 0) {
        var sp = ob.fl > 0.08 ? T.spark : T.sparkS, h = (sp.w - 1) >> 1;
        if (ob.pitch > PITCH) ctx.drawImage(sp.canvas, cx - h, cy - 9 - h);      /* a parted pair does not touch: the knot */
        else if (i < ob.n - 1 && !koOf(ob, i + 1) && isBrass(ob, i + 1) === brass) ctx.drawImage(sp.canvas, cx + 9 - h, cy - h);
        else if (ob.n === 1) ctx.drawImage(sp.canvas, cx - h, cy - 9 - h);
      }
    }
    /* the mid-swing answer of a cradle: a spark at the far end */
    if (ob.n === 5 && ob.sw >= SW_T && ob.sw < SW_T + 0.07 && !ob.k3 && !ob.k4) {
      ctx.drawImage(T.sparkS.canvas, anchorX(ob, 4) - 11, ballY(ob, 3) - 2);
    }
    if (ob.demo) {
      /* the rule, chalked on the wall by the first ball of every run */
      Font.draw(ctx, '▲ = ▼', anchorX(ob, 0) + 17, CEIL + 50, { scale: 2, colour: '#f4f3ee', shadow: P.wallDeep });
      Font.draw(ctx, 'FLAP = DROP', anchorX(ob, 0) + 17, CEIL + 68, { scale: 1, colour: '#f4f3ee', shadow: P.wallDeep });
    }
  }

  /* --------------------------------------------------------- the gifts */
  function kindOf(ob) { return ob.spicy ? 'marker' : ob.gold ? 'marble' : 'rake'; }

  /* No halo is drawn here: the house gift glow behind every gift is the
     engine's (the room's giftGlow), the same light in every bay. What is
     left is each gift's own life - the smoke, the sparkle, the twirl. */
  function drawDrop(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y), kind = kindOf(ob), age = ob.age || 0, i, k;
    if (kind === 'marker') {
      if (ob.hang) drawHang(ctx, ob, x, y);
      /* it smokes from the nib: the nib is down, so the smoke climbs past it */
      for (i = 0; i < 3; i++) {
        k = wrap(age * 0.7 + i * 0.41, 1);
        var fy = y - 11 - Math.round(k * 8);
        if (fy >= CEIL) dot(ctx, x - 3 + Math.round(Math.sin(age * 2 + i) * 4), fy, i % 2 ? FX.hotHi : '#d8d6cc');
      }
      /* a falling one shivers; one on a thread hangs plumb under it */
      blitBelowCeil(ctx, T.marker.canvas, x - 3 + (ob.hang ? 0 : Math.round(Math.sin(age * 9) * 0.6)), y - 9);
      return;
    }
    if (kind === 'rake') {
      var f = T.rake[Math.floor(wrap(ob.spin || 0, TAU) / TAU * 8) % 8];
      blitBelowCeil(ctx, f.canvas, x - 8, y - 8);
      return;
    }
    for (i = 0; i < 2; i++) {
      k = wrap(age * 0.9 + i * 0.5, 1);
      var sy = y - 8 - Math.round(k * 6);
      if (sy >= CEIL) dot(ctx, x - 6 + i * 12, sy, i ? P.goldHi : P.gold);
    }
    var m = T.marble[Math.floor(wrap(ob.spin || 0, TAU) / TAU * 4) % 4];
    blitBelowCeil(ctx, m.canvas, x - 5, y - 5);
  }

  /* THE MARKER'S THREAD, drawn under it: one strand from the rail (a ball
     has a V of two), and the balls' own grammar for how far it can come -
     the dotted plumb line and the end mark - so it reads as one of the
     things the thumb runs. Streaks while it travels, a spark at its knot
     on arrival, exactly as a ball's. */
  function drawHang(ctx, ob, x, y) {
    if (y - 9 > CEIL) strand(ctx, x, x, y - 9, CEIL, P.string);
    var end = ob.lim + 10, from = y + 13;
    if (end - from > 3) {
      ctx.drawImage(T.dots.canvas, 0, 0, 1, end - from, x, from, 1, end - from);
      ctx.drawImage(T.endMark.canvas, x - 5, end - 1);
    }
    if (ob.y < ob.ty) { Tint.rect(ctx, x - 5, y - 15, 1, 5, '#ffffff', 9); Tint.rect(ctx, x + 5, y - 15, 1, 5, '#ffffff', 9); }
    if (ob.fl > 0) { var sp = ob.fl > 0.08 ? T.spark : T.sparkS, h = (sp.w - 1) >> 1; ctx.drawImage(sp.canvas, x - h, y - 10 - h); }
  }

  function drawDropSpot(ctx, ob) {
    if (ob.broken > 0 || ob.hang) return;        /* a thing on a thread is not on its way to the desk */
    var k = clamp((ob.y - CEIL) / LANE_H, 0, 1), kind = kindOf(ob), w = 15 - Math.round(6 * k);
    var col = kind === 'marker' ? P.markerDark : kind === 'rake' ? '#5a2a8c' : P.goldDeep;
    Tint.rect(ctx, Math.round(ob.x - w / 2), FLOOR - 1, w, 2, col, 5 + Math.round(8 * k));
  }

  function drawDropSplat(ctx, ob) {
    var x = Math.round(ob.x), kind = kindOf(ob), a = ctx.globalAlpha;
    ctx.globalAlpha = a * clamp(ob.broken / 0.5, 0, 1);
    Tint.rect(ctx, x - 8, FLOOR, 16, 1, P.void, 5);
    if (kind === 'marker') ctx.drawImage(T.markerLying.canvas, x - 9, FLOOR - 7);
    else if (kind === 'rake') ctx.drawImage(T.rake[2].canvas, x - 8, FLOOR - 11);
    else ctx.drawImage(T.marble[0].canvas, x - 5, FLOOR - 11);
    ctx.globalAlpha = a;
  }

  /* THE LITTLE HOUSE, standing on the desk in the jade every spare life wears */
  function boonBob(ob) { return Math.sin((ob.age || 0) * 2 + ob.phase) > 0.35 ? -1 : 0; }
  function drawBoon(ctx, ob) {
    if (ob.taken) return;
    if (!ob.held) Tint.rect(ctx, Math.round(ob.x) - 8, FLOOR - 1, 16, 2, P.void, 6);
    var x = Math.round(ob.x + ob.dx), y = Math.round(FLOOR - 9 + ob.dy) + boonBob(ob);
    var pulse = 0.8 + 0.2 * Math.sin(ob.phase + (ob.age || 0) * 2.6);
    glow(ctx, x, y, Math.round(20 + pulse * 6), 'rgba(147,216,189,' + (0.72 * pulse).toFixed(3) + ')',
         'rgba(95,174,154,' + (0.34 * pulse).toFixed(3) + ')', 'rgba(47,107,98,0)');
    ctx.drawImage(T.house.canvas, x - 6, y - 8);
    for (var i = 0; i < 3; i++) {
      var k = wrap(ob.phase * 0.22 + (ob.age || 0) * 0.3 + i * 0.34, 1);
      dot(ctx, x - 6 + i * 6, y - 11 - Math.round(k * 10), i === 1 ? '#ffffff' : P.lifePale);
    }
  }

  function drawLitter(ctx, ob) {
    var t = T.litter[ob.kind] || T.litter[0];
    ctx.drawImage(t.canvas, Math.round(ob.x) - (t.w >> 1), FLOOR - t.h);
  }

  function drawObstacle(ctx, ob) {
    if (ob.type === 'pillar') drawPillar(ctx, ob);
    else if (ob.type === 'spike') drawBalls(ctx, ob);
    else if (ob.type === 'litter') drawLitter(ctx, ob);
    else if (ob.type === 'boon') drawBoon(ctx, ob);
  }

  /* THE CALM DESK, for the menus: the room at its play parallaxes, one
     cradle of five and one lone ball hanging still at their homes, two
     posts going by. Nothing clacks in a menu: nobody is flapping. */
  var MENU_BALLS = [[150, 5, 66], [520, 1, 84], [800, 2, 58]];
  function drawMenuBackdrop(ctx, scroll) {
    printLate();
    drawRoom(ctx, scroll, 9);
    for (var i = 0; i < MENU_BALLS.length; i++) {
      var m = MENU_BALLS[i], sx = Math.round(wrap(m[0] - scroll, 960) - 120);
      drawBalls(ctx, { n: m[1], x: sx, w: m[1] * PITCH, mask: 0, y0: m[2], t0: m[2], h0: m[2], lim: STOP,
                       y1: 0, t1: 0, h1: 0, sw: 9, fl: 0, k0: 0, k1: 0, k2: 0, k3: 0, k4: 0 });
    }
    drawPillar(ctx, { x: Math.round(wrap(380 - scroll, 960) - 120), gapY: 96, gapH: 92, variant: 1 });
    drawPillar(ctx, { x: Math.round(wrap(700 - scroll, 960) - 120), gapY: 116, gapH: 92, variant: 0 });
    drawCeiling(ctx, scroll);
    drawFloor(ctx, scroll);
  }

  /* ===================================================== GENERATION */

  var forceForm = null;
  function force(form) { forceForm = form || 'row'; }

  /* The running count for the headless checks (measure rates, not
     presence); reset when stepWorld sees a fresh ledger. */
  var TALLY = {};
  function resetTally() {
    TALLY.secs = 0; TALLY.flaps = 0; TALLY.clacks = 0; TALLY.notches = 0; TALLY.knocked = 0;
    TALLY.trainer = 0; TALLY.single = 0; TALLY.pair = 0; TALLY.row = 0; TALLY.brass = 0; TALLY.none = 0;
    TALLY.hung = 0; TALLY.heats = 0; TALLY.hotSecs = 0;
  }
  resetTally();
  function tally() { var o = {}; for (var k in TALLY) o[k] = TALLY[k]; return o; }

  /* Bottom halves: the post six times in ten, a stack of spiral notebooks
     the rest (he has a pile of them; he has ONE lamp and ONE safe, so
     neither is ever a pillar). Both wear the same bolted collar.
     `n` and the pillar's world x go in the ledger for makeSpikes, which
     the engine calls straight after for the span this pillar opens. */
  function makePillar(x, gapY, gapH, run) {
    var L = run && run.ledger, sc = run ? run.scroll || 0 : 0;
    if (L) {
      L.pn = (L.pn || 0) + 1;
      L.lpS = L.lpW !== undefined ? clamp(x + sc - L.lpW, 180, 260) : 236;
      L.lpW = x + sc;
      L.lpB = Math.round(gapY) + Math.round(gapH);
    }
    var v = chance(0.4) ? 1 : 0;
    return { type: 'pillar', x: x, w: 34, gapY: Math.round(gapY), gapH: Math.round(gapH), variant: v, scored: false };
  }

  /* A FORMATION, centred on cx. Every changing field is a number or a
     boolean from birth (Buster's tape). `lim` is how low its string lets
     a steel ball come; a trainer's is short. */
  function makeBalls(cx, form, reach, deep) {
    var n = form === 'pair' || form === 'pairMix' || form === 'split' ? 2 : form === 'row' || form === 'rowMix' ? 5 : 1;
    var pitch = form === 'split' ? SPLIT_PITCH : PITCH, w = (n - 1) * pitch + 2 * BALL_R;
    var mask = form === 'brass1' ? 1 : form === 'pairMix' ? (chance(0.5) ? 1 : 2) : form === 'rowMix' ? 4 : 0;
    var h0 = form === 'trainer' ? TRAIN_HOME : randInt(HOME_LO, Math.round(deep || HOME_HI));
    var h1 = randInt(BRASS_LO, BRASS_HI);
    var name = form === 'trainer' ? 'trainer' : mask ? 'brass' : n === 5 ? 'row' : n === 2 ? 'pair' : 'single';
    TALLY[name]++;
    return { type: 'spike', kind: 'ball', name: name, side: 'ceil', spikes: [],
             x: Math.round(cx - w / 2), w: w, n: n, mask: mask, pitch: pitch,
             y0: h0, t0: h0, h0: h0, lim: reach || STOP, y1: h1, t1: h1, h1: h1,
             sw: 9, fl: 0, k0: 0, k1: 0, k2: 0, k3: 0, k4: 0,
             train: form === 'trainer', demo: false, on: false, deflect: true };
  }

  /* THE MARKER ON ITS THREAD: the heat, as a drop the engine catches like
     any other, but one that stepDrop holds on a thread. `ty` is the row a
     flap has sent it to, `hy` its home, `lim` the end of its thread; every
     changing field is a number from birth. */
  function makeHang(cx, home, road) {
    var ob = makeDrop(cx, true, 0, null, 'plain');
    ob.hang = true; ob.y = home; ob.hy = home; ob.ty = home; ob.fl = 0; ob.spinRate = 0;
    ob.lim = Math.max(home + NOTCH, Math.min(road + BALL_R - 10, home + HANG_NOTCHES * NOTCH));
    TALLY.hung++;
    return ob;
  }
  function noBalls(x) { return { type: 'spike', x: Math.round(x), side: 'ceil', w: 1, spikes: [], n: 0 }; }
  /* the parted pair and the marker between them, a little lower than they
     hang, so it is reached from underneath and never through them */
  function splitPair(cx, road, deep, run) {
    var ob = makeBalls(cx, 'split', road, deep);
    run.born.push(makeHang(cx, ob.h0 + SPLIT_UNDER, road));
    return ob;
  }

  /* THE SPIKE SLOT IS THE BALLS. The engine asks once per span (the tune
     arms it from the first pillar with odds of one, so the say is all
     here); `x` is ignored for the span's true middle, so a formation is
     always as far from both planks as the span allows. By the count of
     pillars made: the three trainers, singles, then the ladder. */
  function makeSpikes(x, side, count, maxLen, run) {
    var L = run && run.ledger, n = L ? L.pn || 0 : 0;
    var cx = L && L.lpW !== undefined ? L.lpW - (run.scroll || 0) + 17 + L.lpS / 2 : x;
    var form;
    var deep = Math.min(KNOB.homeHi || HOME_HI, HOME_LO + 6 + (n - 3) * (KNOB.homeRamp || 2.5));
    /* THE LOW ROAD: no string is long enough to shut the lane under its
       ball at the height of the gap he has just come through - a doodad's
       width and a little more always stays open above that gap's floor.
       And the first singles hang on shorter strings still (five notches). */
    var road = L && L.lpB ? Math.min(STOP, L.lpB - 2 * 11 - BALL_R - 6) : STOP;
    if (forceForm) {
      form = forceForm; forceForm = null;
      if (form === 'hang') { run.born.push(makeHang(cx, HANG_HOME, road)); return noBalls(x); }
      if (form === 'split') return splitPair(cx, road, HOME_HI, run);
      return makeBalls(cx, form, road, HOME_HI);
    }
    if (n <= 3) return makeBalls(cx, 'trainer', TRAIN_REACH);
    /* REEL IT IN: this span is the marker's. Before 30 it hangs alone,
       where the balls would have; from 30, between a parted pair. */
    if (L && n >= (L.hangAt || KNOB.hangAt || HANG_AT)) {
      L.hangAt = n + randInt(KNOB.hangLo || HANG_GAP_LO, KNOB.hangHi || HANG_GAP_HI);
      if (n >= SPLIT_AT) return splitPair(cx, road, deep, run);
      run.born.push(makeHang(cx, HANG_HOME, road));
      return noBalls(x);
    }
    if (n >= SINGLE_AT && chance(n >= ROW_AT ? 0.08 : 0.14)) {
      TALLY.none++;
      return { type: 'spike', x: Math.round(x), side: 'ceil', w: 1, spikes: [], n: 0 };
    }
    var r = rand(0, 1);
    form = 'single';
    if (n >= ROW_AT) form = r < 0.34 ? 'row' : r < 0.70 ? 'pair' : 'single';
    else if (n >= PAIR_AT) form = r < 0.5 ? 'pair' : 'single';
    if (n >= BRASS_AT && chance(0.42)) form = form === 'row' ? 'rowMix' : form === 'pair' ? 'pairMix' : 'brass1';
    var ob = makeBalls(cx, form, road, deep);
    if (n < PAIR_AT) ob.lim = Math.min(ob.lim, ob.h0 + 5 * NOTCH);
    return ob;
  }

  /* EVERYTHING THAT FALLS IS A GIFT. The heat comes in as `spicy`; of the
     rest about a third are the golden marble (never for Crow's 'plain',
     always for his 'gold') and the others the rake, which is the spin -
     flagged here, not by the tune, so there is no such thing in this bay
     as a plain drop. Default physics: DROP_GRAV, the spin as its phase. */
  var GOLD_P = 0.34;
  function makeDrop(x, spicy, fall, run, want) {
    var gold = want === 'gold' || (!spicy && want !== 'plain' && chance(GOLD_P));
    var ob = { type: 'drop', x: x, y: CEIL + 3, vy: fall, w: 12, spicy: !!spicy, gold: gold,
               whirl: !spicy && !gold, broken: 0, spin: rand(0, TAU),
               spinRate: (gold ? rand(4, 6) : spicy ? 0 : rand(6, 8)) * (chance(0.5) ? -1 : 1),
               landCry: spicy ? 'tock' : gold ? 'clink' : 'pat', splat: SPLAT_TIME,
               burst: spicy ? [P.markerLit, P.marker] : gold ? [P.goldHi, P.gold] : [P.rake, P.rakeDark] };
    if (gold) ob.name = GOLD_NAME;
    return ob;
  }

  function makeLitter(x, run) { return { type: 'litter', x: x, w: 12, kind: randInt(0, 3) }; }

  function makeBoon(x, run) {
    return { type: 'boon', x: x, y: FLOOR - 12, w: 12, taken: false, phase: rand(0, TAU), dx: 0, dy: 0,
             name: BOON_NAME, burst: [P.houseLit, P.house, P.lifePale, P.lifeJade] };
  }

  /* ====================================================== THE WORLD

     The whole rule lives here, once a play frame. run.flap (E6) is true
     for exactly one frame per flap: every ball on screen takes a notch.
     A notch is a target (t0 / t1) the ball then travels to in NOTCH_T,
     and the clack is its arrival; with no notch owed it winds toward
     home. All of it is numbers on the obstacle, so the picture, the boxes
     and Buster's tape agree. Nothing here is aimed, timed or random. */
  function stepWorld(dt, obstacles, run) {
    var L = run.ledger, i, j, ob;
    if (!L) return;
    if (!L.lcInit) {
      L.lcInit = true; L.lcSaid = 0; L.deskSw = 9; L.windT = 0; L.goldLive = 0; L.goldNear = false;
      resetTally();
      /* THE FIRST BALL of every run is already hanging in sight, on the
         shortest string there is, with the rule chalked beside it */
      var demo = makeBalls(DEMO_X, 'trainer', TRAIN_REACH);
      demo.demo = true;
      run.born.push(demo);
    }
    var flap = run.flap === true, notch = KNOB.notch || NOTCH, wind = KNOB.wind === undefined ? WIND : KNOB.wind;
    var speed = notch / NOTCH_T;
    var arrived = 0, brassArr = 0, tink = false, winding = false, clang = false;
    TALLY.secs += dt;
    if (flap) { TALLY.flaps++; L.deskSw = 0; } else L.deskSw = Math.min(9, L.deskSw + dt);
    if (run.hot) { TALLY.hotSecs += dt; if (!L.wasHot) TALLY.heats++; }
    L.wasHot = !!run.hot;
    var hot = !!run.hot && !run.under, px = run.px, py = run.py + (run.pvy || 0) * dt;
    var reach = (run.hr || 11) + BALL_R + 10;

    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'spike' || !ob.n) continue;
      var on = ob.x < VW + 2 && ob.x + ob.w > -2;
      if (on && !ob.on) {
        ob.on = true;
        var say = ob.mask ? 4 : ob.n === 5 ? 2 : ob.train ? 0 : 1;
        if (say && !(L.lcSaid & say)) { L.lcSaid |= say; L.warn = say === 4 ? 'brass' : say === 2 ? 'row' : 'balls'; }
      }
      if (flap && on) {
        ob.t0 = Math.min(ob.lim, ob.t0 + notch);
        if (ob.mask) ob.t1 = Math.max(TOP, ob.t1 - notch);
        TALLY.notches += ob.n;
      }
      /* steel: down to the notch, else winding home */
      if (ob.y0 < ob.t0) {
        ob.y0 = Math.min(ob.t0, ob.y0 + speed * dt);
        if (ob.y0 >= ob.t0) { arrived += ob.n; ob.fl = 0.16; if (ob.n === 5) ob.sw = 0; }
      } else if (ob.y0 > ob.h0) {
        ob.y0 = ob.t0 = Math.max(ob.h0, ob.y0 - wind * dt);
        if (on) winding = true;
      }
      /* brass: up to the notch, else sinking home */
      if (ob.mask) {
        if (ob.y1 > ob.t1) {
          ob.y1 = Math.max(ob.t1, ob.y1 - speed * dt);
          if (ob.y1 <= ob.t1) { brassArr++; ob.fl = 0.16; }
        } else if (ob.y1 < ob.h1) ob.y1 = ob.t1 = Math.min(ob.h1, ob.y1 + wind * dt);
      }
      if (ob.fl > 0) ob.fl = Math.max(0, ob.fl - dt);
      if (ob.sw < 9) {
        var was = ob.sw;
        ob.sw = Math.min(9, ob.sw + dt);
        if (was < SW_T && ob.sw >= SW_T && on) tink = true;
      }
      if (ob.k0 > 0) ob.k0 = Math.min(9, ob.k0 + dt);
      if (ob.k1 > 0) ob.k1 = Math.min(9, ob.k1 + dt);
      if (ob.k2 > 0) ob.k2 = Math.min(9, ob.k2 + dt);
      if (ob.k3 > 0) ob.k3 = Math.min(9, ob.k3 + dt);
      if (ob.k4 > 0) ob.k4 = Math.min(9, ob.k4 + dt);
      /* THE HEAT: a hot doodad about to touch a ball knocks it away
         instead - decided here, a frame ahead of the engine's own test,
         with the room to be sure of it */
      if (hot && on && Math.abs(ob.x + ob.w / 2 - px) < ob.w / 2 + 60) {
        for (j = 0; j < ob.n; j++) {
          if (koOf(ob, j) > 0) continue;
          var dx = ballX(ob, j) - px, dy = ballY(ob, j) - py;
          if (dx * dx + dy * dy < reach * reach) {
            if (j === 0) ob.k0 = 0.001; else if (j === 1) ob.k1 = 0.001; else if (j === 2) ob.k2 = 0.001;
            else if (j === 3) ob.k3 = 0.001; else ob.k4 = 0.001;
            clang = true; TALLY.knocked++;
          }
        }
      }
    }

    /* a golden marble caught: the safe's three beeps. Caught = it was by
       him last frame and there is one fewer whole one now. */
    var live = 0, near = false;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type === 'drop' && ob.hang && ob.fl >= 0.16 && !ob.broken && !ob.gone) arrived++;   /* the marker took its notch this frame */
      if (ob.type !== 'drop' || !ob.gold || ob.broken > 0 || ob.gone) continue;
      live++;
      if (Math.abs(ob.x - run.px) < 34 && Math.abs(ob.y - run.py) < 34) near = true;
    }
    var caught = L.goldNear && live < L.goldLive;
    L.goldLive = live; L.goldNear = near;

    if (arrived) TALLY.clacks++;
    if (winding) L.windT += dt; else L.windT = 0;
    if (clang) { L.cry = 'lectern.clang'; L.shake = 1.5; }
    else if (caught) L.cry = 'lectern.safe';
    else if (arrived) { if (!L.cry) L.cry = 'lectern.clack' + Math.min(4, arrived - 1); }
    else if (brassArr) { if (!L.cry) L.cry = 'lectern.bong'; }
    else if (tink) { if (!L.cry) L.cry = 'lectern.tink'; }
    else if (L.windT > 0.5) { L.windT = 0; if (!L.cry) L.cry = 'lectern.wind'; }
  }

  /* ====================================================== THE DROPS

     Everything that falls does what a falling thing has always done here:
     the engine's own four lines, kept word for word. The one thing this
     step is for is the marker on its thread, which obeys the balls' law
     with the balls' numbers - a notch down on run.flap while it is in
     sight, travelled in NOTCH_T, else winding home - and never lands.
     Incremental and dice-free, so Pepper's copies and Gerald's pull are
     both safe; no sound from here (stepWorld hears `fl` and adds it to
     the clack). */
  function stepDrop(ob, dt, obstacles, run) {
    if (!ob.hang) {
      ob.vy += DROP_GRAV * dt;
      ob.y += ob.vy * dt;
      ob.spin += ob.spinRate * dt;
      return ob.y >= FLOOR - 4;
    }
    var notch = KNOB.notch || NOTCH, wind = KNOB.wind === undefined ? WIND : KNOB.wind;
    if (ob.fl > 0) ob.fl = Math.max(0, ob.fl - dt);
    if (run && run.flap === true && ob.x < VW + 2 && ob.x > -8) ob.ty = Math.min(ob.lim, Math.max(ob.ty, ob.y) + notch);
    if (ob.y < ob.ty) {
      ob.y = Math.min(ob.ty, ob.y + notch / NOTCH_T * dt);
      if (ob.y >= ob.ty) ob.fl = 0.16;
    } else if (ob.y > ob.hy) {
      ob.y = ob.ty = Math.max(ob.hy, ob.y - wind * dt);
    } else ob.ty = ob.y;                         /* Gerald has drawn it up past its home: it stays where he has it */
    ob.vy = 0;
    return false;
  }

  /* ====================================================== THE BOXES

     Every lethal pixel has a box and nothing harmless has one: the posts
     and his things (the lamp a straight drum), each hanging ball as a
     plus of two boxes inside its disc - not its threads, its plumb line,
     its ghost, or a ball already knocked away. */
  function rectsFor(ob, out) {
    if (ob.type === 'pillar') {
      var topH = ob.gapY - 9 - CEIL, botY = ob.gapY + ob.gapH;
      if (topH > 0) out.push([ob.x, CEIL, 34, topH]);
      out.push([ob.x - 4, ob.gapY - 9, 42, 9]);
      out.push([ob.x - 4, botY, 42, 9]);
      if (FLOOR - (botY + 9) > 0) out.push([ob.x, botY + 9, 34, FLOOR - (botY + 9)]);
    } else if (ob.type === 'spike') {
      for (var i = 0; i < (ob.n || 0); i++) {
        if (koOf(ob, i) > 0) continue;
        var cx = ballX(ob, i), cy = ballY(ob, i);
        out.push([cx - 8, cy - 5, 17, 11]);
        out.push([cx - 5, cy - 8, 11, 17]);
      }
    } else if (ob.type === 'drop') {
      if (ob.broken > 0) return out;
      var x = Math.round(ob.x), y = Math.round(ob.y), kind = kindOf(ob);
      if (kind === 'marker') out.push([x - 4, y - 9, 8, 18]);
      else if (kind === 'rake') out.push([x - 7, y - 7, 14, 14]);
      else out.push([x - 6, y - 6, 12, 12]);
    } else if (ob.type === 'boon') {
      if (!ob.taken) out.push([ob.x + ob.dx - 6, FLOOR - 17 + ob.dy + boonBob(ob), 12, 17]);
    }
    return out;
  }

  /* ====================================================== THE COVER

     The desk on a card: the wall and his things shrunk from their own
     bakes and sliding at the play parallaxes, white posts with collars
     for columns, the rail and the desk edge for the bands, and in the
     even spans the bay's own hazard: steel balls on their threads, coming
     down a notch at a time and winding back. A golden marble falls. On
     the big card the rule is written beside them. */
  T.cover = {};
  function coverLayer(src, lane, name) {
    var key = name + lane;
    if (T.cover[key]) return T.cover[key];
    var k = lane / LANE_H, w = Math.max(1, Math.round(src.w * k)), t = makeCanvas(w, lane);
    t.ctx.drawImage(src.canvas, 0, 0, src.w, src.h, 0, 0, w, lane);
    T.cover[key] = t;
    return t;
  }
  function coverTile(ctx, t, off, x0, x1, y) {
    for (var tx = x0 - wrap(off, t.w); tx < x1; tx += t.w) ctx.drawImage(t.canvas, Math.round(tx), y);
  }
  /* a span's balls on a card: how many, how big, and where they hang now */
  function coverBalls(S, sp) {
    var r = Math.max(2, Math.round(BALL_R * S.k)), w = sp.x1 - sp.x0;
    var n = w >= r * 2 * 5 + 8 ? 5 : w >= r * 2 * 3 + 6 ? 3 : 1;
    var ph = wrap(S.t * 0.9 + sp.i * 0.37, 1), step = Math.max(2, Math.round(NOTCH * S.k));
    var down = ph < 0.6 ? Math.floor(ph / 0.2) + 1 : 3 * (1 - (ph - 0.6) / 0.4);
    var y = S.top + r + 2 + Math.round(down * step);
    y = Math.min(y, sp.line.top - r - 2);
    return { r: r, n: n, y: Math.max(S.top + r + 1, y), x: Math.round((sp.x0 + sp.x1) / 2 - (n - 1) * r), tick: ph < 0.6 && wrap(ph, 0.2) < 0.05 };
  }
  var COVER = {
    ink: P.outline,
    back: function (ctx, S) {
      rect(ctx, S.x, S.y, S.w, S.h, P.wall);
      coverTile(ctx, coverLayer(T.wall, S.lane, 'w'), S.s * PAR_WALL, S.x, S.x + S.w, S.top);
      coverTile(ctx, coverLayer(T.desk, S.lane, 'd'), S.s * PAR_DESK + 150 * S.k, S.x, S.x + S.w, S.top);
    },
    pillar: function (ctx, x, y, w, h, end, p, S) {
      if (h <= 0) return;
      var ch = Math.max(2, Math.round(9 * S.k)), ov = Math.max(1, Math.round(4 * S.k));
      rect(ctx, x, y, w, h, P.outline);
      rect(ctx, x + 1, y, w - 2, h, P.white);
      rect(ctx, x + 1, y, 1, h, P.whiteLit);
      rect(ctx, x + w - 3, y, 2, h, P.whiteShade);
      var cy = end === 'top' ? y + h - ch : y;
      rect(ctx, x - ov, cy, w + 2 * ov, ch, P.outline);
      rect(ctx, x - ov + 1, cy + 1, w + 2 * ov - 2, Math.max(1, ch - 2), P.steelLit);
      if (ch >= 4) { dot(ctx, x, cy + (ch >> 1), P.steelDeep); dot(ctx, x + w - 1, cy + (ch >> 1), P.steelDeep); }
    },
    ceiling: function (ctx, S) {
      var h = S.top - S.y, slat = Math.max(1, Math.round(h * 0.45));
      rect(ctx, S.x, S.y, S.w, slat, P.underDeep);
      for (var x = S.x - wrap(S.s, 8); x < S.x + S.w; x += 8) rect(ctx, Math.round(x), S.y, 4, slat, P.pine);
      rect(ctx, S.x, S.y + slat, S.w, h - slat, P.white);
      rect(ctx, S.x, S.top - 1, S.w, 1, P.outline);
    },
    floor: function (ctx, S) {
      var f = S.floor, b = S.y + S.h, face = Math.max(2, Math.round((b - f) * 0.55));
      rect(ctx, S.x, f, S.w, b - f, P.underDeep);
      rect(ctx, S.x, f, S.w, face, P.desk);
      rect(ctx, S.x, f, S.w, 1, P.whiteLit);
      rect(ctx, S.x, f + face, S.w, 1, P.deskDeep);
    },
    props: function (ctx, S) {
      for (var i = 0; i < S.spans.length; i++) {
        var sp = S.spans[i];
        if (sp.i & 1) continue;
        var B = coverBalls(S, sp), r = B.r;
        for (var j = 0; j < B.n; j++) {
          var cx = B.x + j * 2 * r;
          rect(ctx, cx, S.top, 1, Math.max(0, B.y - r - S.top), P.string);
          disc(ctx, cx, B.y, r, P.steelDeep);
          if (r > 2) { disc(ctx, cx, B.y, r - 1, P.steelLit); rect(ctx, cx - r + 1, B.y, 2 * r - 1, 1, P.steelDark); }
          else rect(ctx, cx - 1, B.y - 1, 3, 3, P.steelLit);
          dot(ctx, cx - (r > 2 ? Math.round(r / 2) : 1), B.y - (r > 2 ? Math.round(r / 2) : 1), '#ffffff');
        }
        if (B.tick && S.big) for (j = 0; j < B.n - 1; j++) dot(ctx, B.x + j * 2 * r + r, B.y, '#ffffff');
      }
    },
    drop: function (ctx, d, S) {
      var r = S.k < 0.3 ? 1 : 2;
      Tint.rect(ctx, d.x - 2, S.floor - 1, 5, 1, P.goldDeep, 6 + Math.round(6 * d.f));
      disc(ctx, d.x, d.y, r + 1, P.goldDeep); disc(ctx, d.x, d.y, r, P.gold); dot(ctx, d.x - 1, d.y - 1, P.goldHi);
    },
    front: function (ctx, S) {
      if (!S.big) return;
      Font.draw(ctx, '▲', S.doodad.x - S.doodad.size - 3, S.doodad.y - 3, { scale: 1, colour: '#ffffff', shadow: P.outline });
      for (var i = 0; i < S.spans.length; i++) {
        var sp = S.spans[i];
        if (sp.i & 1) continue;
        var B = coverBalls(S, sp), tx = B.x + (B.n - 1) * 2 * B.r + B.r + 2;
        if (tx + 6 < S.x + S.w && tx > S.x) Font.draw(ctx, '▼', tx, B.y - 3, { scale: 1, colour: '#ffffff', shadow: P.outline });
      }
    }
  };

  /* ======================================================= THE TUNE

     The bay's numbers, for js/levels.js (`tune: Lectern.TUNE`). */
  var TUNE = {
    speedStart: 114, speedMax: 176, speedRamp: 0.84,   /* the Kitchen's pace: a thinker, not a sprint */
    gapStart: 106, gapMin: 82, gapRamp: 0.30,          /* never under 82 beneath a killing lid */
    spacingStart: 236, spacingMin: 212, spacingRamp: 0.40,   /* WIDE: a cradle of five is 90 px and needs a span around it */
    gapDrift: 50,                                      /* a climb is a clack or three: keep the climbs honest */
    /* no spikeScore: the slot is armed from the first pillar, and with odds
       of one the engine always asks; makeSpikes decides (trainers, ladder) */
    spikeChance: 1, spikeChanceMax: 1,
    dropScore: 6,                                      /* the first gift, with its "only gifts fall" line */
    /* slow: every drop here is a present. The marker left this timer for
       its thread (spicyChance 0), so the timer runs at two thirds of its
       old rate and the rake and the marble fall exactly as often as before */
    dropEvery: 19.5, dropEveryMin: 15, dropEveryRamp: 0.045,
    dropAheadMin: 110, dropAheadMax: 220,
    dropFallMin: 4, dropFallMax: 26,
    spicyChance: 0,                                    /* the marker hangs (makeSpikes); what falls is makeDrop's own (marble, rake) */
    boonChance: 0.03, boonGap: 10                      /* the little house */
  };

  return {
    P: P, FX: FX, WARN: WARN, PREVIEW: PREVIEW, COVER: COVER, TUNE: TUNE, tiles: T,
    CEIL: CEIL, FLOOR: FLOOR, CEIL_KILLS: CEIL_KILLS, END_MIN: END_MIN,
    DROP_GRAV: DROP_GRAV, SPLAT_TIME: SPLAT_TIME, BOON_NAME: BOON_NAME, GOLD_NAME: GOLD_NAME, GOLD_GIFT: true,
    build: build,
    drawBackdrop: drawBackdrop, drawMenuBackdrop: drawMenuBackdrop,
    drawCeiling: drawCeiling, drawFloor: drawFloor, drawObstacle: drawObstacle,
    drawDrop: drawDrop, drawDropSpot: drawDropSpot, drawDropSplat: drawDropSplat,
    makePillar: makePillar, makeSpikes: makeSpikes, makeDrop: makeDrop,
    makeLitter: makeLitter, makeBoon: makeBoon,
    stepWorld: stepWorld, stepDrop: stepDrop, rectsFor: rectsFor,
    /* for the headless checks */
    tally: tally, force: force, KNOB: KNOB, paintSlats: paintSlats,
    /* the room's print, finished (119 x 77), for a neighbour that hangs it
       too: built if need be */
    print: function () { build(); printLate(); return T.print; },
    NOTCH: NOTCH, WIND: WIND, STOP: STOP, SINGLE_AT: SINGLE_AT, PAIR_AT: PAIR_AT, ROW_AT: ROW_AT, BRASS_AT: BRASS_AT
  };
})();

/* ============================================================ SOUNDS

   Defined once at load, played only through run.ledger.cry.
   clack0..4: steel on steel, bright and short, a little lower the more
   balls arrive together. tink: a cradle's far ball answering. bong: a
   brass one arriving. wind: the faint ratchet of balls winding home.
   clang: a ball knocked into the slats. safe: the toy safe's keypad,
   three beeps, for a golden marble. */
(function () {
  if (typeof Audio3 === 'undefined' || !Audio3.define) return;
  var F = [3150, 2800, 2500, 2230, 1980];
  F.forEach(function (f, i) {
    Audio3.define('lectern.clack' + i, function () {
      Audio3.noise({ freq: 6800, dur: 0.02, vol: 0.2, q: 0.7, attack: 0.001 });
      Audio3.tone({ from: f, to: f * 0.985, dur: 0.11, type: 'sine', vol: 0.15, attack: 0.001 });
      Audio3.tone({ from: f * 2.71, dur: 0.05, type: 'sine', vol: 0.05, attack: 0.001 });
      if (i > 1) Audio3.tone({ from: f * 0.5, dur: 0.07, type: 'triangle', vol: 0.05, attack: 0.001 });
    });
  });
  Audio3.define('lectern.tink', function () {
    Audio3.noise({ freq: 7200, dur: 0.012, vol: 0.09, q: 0.7, attack: 0.001 });
    Audio3.tone({ from: 3500, to: 3460, dur: 0.08, type: 'sine', vol: 0.07, attack: 0.001 });
  });
  Audio3.define('lectern.bong', function () {
    Audio3.tone({ from: 990, to: 975, dur: 0.24, type: 'triangle', vol: 0.12, attack: 0.002 });
    Audio3.tone({ from: 1485, dur: 0.14, type: 'sine', vol: 0.06, attack: 0.002 });
    Audio3.noise({ freq: 3600, dur: 0.02, vol: 0.1, q: 0.8, attack: 0.001 });
  });
  Audio3.define('lectern.wind', function () {
    Audio3.noise({ freq: 2600, dur: 0.012, vol: 0.035, q: 2, attack: 0.001 });
    Audio3.noise({ freq: 2900, dur: 0.012, vol: 0.03, q: 2, delay: 0.09, attack: 0.001 });
  });
  Audio3.define('lectern.clang', function () {
    Audio3.noise({ freq: 3200, dur: 0.05, vol: 0.26, q: 0.8, attack: 0.001 });
    Audio3.tone({ from: 1480, to: 1320, dur: 0.55, type: 'sine', vol: 0.16, attack: 0.002 });
    Audio3.tone({ from: 2230, to: 2100, dur: 0.38, type: 'sine', vol: 0.08, attack: 0.002 });
    Audio3.tone({ from: 3720, dur: 0.2, type: 'sine', vol: 0.04, attack: 0.002 });
  });
  Audio3.define('lectern.safe', function () {
    Audio3.tone({ from: 1320, dur: 0.06, type: 'square', vol: 0.06 });
    Audio3.tone({ from: 1320, dur: 0.06, type: 'square', vol: 0.06, delay: 0.09 });
    Audio3.tone({ from: 1760, dur: 0.12, type: 'square', vol: 0.07, delay: 0.18 });
  });
})();
