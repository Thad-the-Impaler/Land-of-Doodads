/* ------------------------------------------------------------------
   Land of Doodads - rooms and levels

   Thirty-five built bays in seven rooms, run in the order they are
   earned in, each one gated on the one before it: the BACKYARD's five,
   the LIVING ROOM's five, the DINING ROOM's five, the KITCHEN's five,
   and since 2026-11-13 HALL + BATH's, THE JUNGLE's and THE LAB's five
   (with THE HUM, which is not a bay, under the Lab's last).

   ONE locked placeholder is left, and it stands to the RIGHT of the
   last real room. The one that used to sit to the LEFT of the Backyard
   has retired: it was there to say "there will be more of these", which
   three rooms now say for themselves, and nothing can stand to the left
   of 1-1 once the row is a sequence rather than a shelf. The right-hand
   placeholder was the promise of the Bar and the Table, which are built
   now; it stays as the promise of whatever comes after them, and because
   the carousel wants a stop past the last thing you can play.

   A ROOM can now be gated on a score, exactly the way a level is and
   resolved by the same reachedOn(): `unlock: { room, level, score }`.
   `locked` still means NEVER BUILT and is only on the placeholder.
   The difference matters, and it is the whole of the Living Room's
   secrecy: a level behind a shut door shows NOTHING - not its name, not
   its cover, not its price - because Levels.levelsOf() does not hand the
   carousel the real bays at all until the room is open.
------------------------------------------------------------------ */
'use strict';

var Levels = (function () {

  var COOP = {
    id: 'coop',
    name: 'THE COOP',
    code: '1-1',
    locked: false,
    blurb: ['A DIY CHICKEN COOP THE SIZE', 'OF A BARN. MIND THE NAILS.'],
    art: Coop,
    /* tuning for the endless run */
    tune: {
      /* a flap lifts the doodad 48px and the hitbox is 22px across, so the
         room to time a flap in is gap - 22 - 48. at the old gapMin of 70
         that came to nothing at all: the flap had to land on the right
         pixel. these leave some slack at both ends of the run. */
      speedStart: 104, speedMax: 168, speedRamp: 0.8,     /* px/sec, +per second */
      gapStart: 106, gapMin: 80, gapRamp: 0.30,           /* px,     -per second */
      spacingStart: 232, spacingMin: 188, spacingRamp: 0.42,
      gapDrift: 52,                                       /* max shift between gaps */
      spikeChance: 0.28, spikeChanceMax: 0.62,
      /* Falling hazards - eggs here, tomatoes in the Garden - start once
         the score reaches dropScore, then arrive every dropEvery seconds
         or so, closing up as the run goes on. A level that leaves
         dropScore out never sheds any. spicyChance is how often one is
         the hot kind that grants the spicy power-up. */
      dropScore: 8,
      dropEvery: 2.6, dropEveryMin: 1.15, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,               /* px in from the right edge */
      dropFallMin: 4, dropFallMax: 30,                    /* speed leaving the rafter  */
      spicyChance: 0.07
    }
  };

  var GARDEN = {
    id: 'garden',
    name: 'THE GARDEN',
    code: '1-2',
    /* earned, not built-later: see `unlock` and Levels.isUnlocked */
    unlock: { room: 'backyard', level: 'coop', score: 20 },
    blurb: ['IT WAS NEAT ROWS, ONCE.', 'THE MINT HAD OTHER IDEAS.'],
    art: Garden,
    tune: {
      speedStart: 110, speedMax: 174, speedRamp: 0.82,
      gapStart: 104, gapMin: 78, gapRamp: 0.31,
      spacingStart: 228, spacingMin: 184, spacingRamp: 0.44,
      gapDrift: 54,
      /* the mint does not come up until the bed is well under way, and
         when it does it runs - it is mint */
      spikeScore: 15,
      spikeChance: 0.30, spikeChanceMax: 0.64,
      spikeCeilMin: 22, spikeCeilMax: 38,
      spikeFloorMin: 26, spikeFloorMax: 46,
      /* tomatoes from 7, and roughly one in twelve is a hot pepper */
      dropScore: 7,
      dropEvery: 2.5, dropEveryMin: 1.1, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 30,
      spicyChance: 0.08,
      /* the succulent: genuinely rare, and never twice in quick succession */
      boonChance: 0.028, boonGap: 10,
        /* Somebody is hiding behind the tenth stake. Which doodad is the
           roster's business, not this level's - PlayScene asks
           Doodads.meetable() - so this only says where to look. */
        meetAt: 10
    }
  };

  /* THE DECK sits between the Garden's pace and the Canopy's. Its second
     hazard is the only one in the game that switches itself off: a mister
     is lethal for about a quarter of its cycle, so it can reach further
     than the mint does and still be fair. */
  var DECK = {
    id: 'deck',
    name: 'THE DECK',
    code: '1-3',
    unlock: { room: 'backyard', level: 'garden', score: 20 },
    blurb: ['PATIO HEATERS AND MISTERS.', 'IT CANNOT PICK A SEASON.'],
    art: Deck,
    tune: {
      /* 111 and 176 are not arbitrary: js/deck.js keys the mister clock to
         250px of scroll and says in its own comment that this is 2.3
         seconds at speedStart and 1.4 at speedMax. Move these and that
         comment stops being true. */
      speedStart: 111, speedMax: 176, speedRamp: 0.83,
      gapStart: 103, gapMin: 78, gapRamp: 0.31,
      spacingStart: 227, spacingMin: 184, spacingRamp: 0.44,
      gapDrift: 56,
      /* the misters come on a shade earlier than the mint does */
      spikeScore: 14,
      spikeChance: 0.31, spikeChanceMax: 0.65,
      /* A mister's length INCLUDES its plumbing - the level takes 10px off
         a ceiling head and 14 off a floor one to get the jet - so these
         are the Garden's mint lengths with the riser added back on, and
         the water reaches about as far as the mint ever did. */
      spikeCeilMin: 24, spikeCeilMax: 38,
      spikeFloorMin: 30, spikeFloorMax: 46,
      /* apples from 7, the same as the tomatoes; the golden one is the
         level's own business and deliberately not a key here */
      dropScore: 7,
      dropEvery: 2.4, dropEveryMin: 1.05, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 30,
      spicyChance: 0.085,
      /* the same potted succulent the Garden grows, and just as rare */
      boonChance: 0.030, boonGap: 10
    }
  };

  var CANOPY = {
    id: 'canopy',
    name: 'THE CANOPY',
    code: '1-4',
    unlock: { room: 'backyard', level: 'deck', score: 20 },
    blurb: ['UP A TREE THAT GROWS APPLES.', 'AND ORANGES. AND LIMES.'],
    art: Canopy,
    /* straight from the numbers js/canopy.js asks for in its own header */
    tune: {
      speedStart: 114, speedMax: 178, speedRamp: 0.84,
      gapStart: 102, gapMin: 78, gapRamp: 0.31,
      spacingStart: 226, spacingMin: 184, spacingRamp: 0.44,
      gapDrift: 58,
      /* nobody pruned up here, so the twigs are in from early on */
      spikeScore: 12, spikeChance: 0.32, spikeChanceMax: 0.66,
      spikeCeilMin: 18, spikeCeilMax: 32,
      spikeFloorMin: 20, spikeFloorMax: 36,
      dropScore: 6,
      dropEvery: 2.3, dropEveryMin: 1.0, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 30,
      /* The power-up here is a LIME, and a lime is not a hot pepper wearing
         green: it is the sour one. It shrinks the doodad instead of doubling
         the score, and this level has no spicy at all - which is why there
         is no spicyChance here and why the engine's sour path exists. */
      sourChance: 0.09,
      /* and the spare life is a split pomegranate off the ceiling */
      boonChance: 0.032, boonGap: 10
    }
  };

  var CONSTRUCTION = {
    id: 'construction',
    name: 'THE CONSTRUCTION ZONE',
    code: '1-5',
    unlock: { room: 'backyard', level: 'canopy', score: 20 },
    blurb: ['THREE YEARS OF DECK MATERIALS.', 'THE SAWS ARE STILL PLUGGED IN.'],
    art: Construction,
    tune: {
      /* The last level leads on density rather than on raw speed, and the
         speed is pinned from below anyway: js/construction.js gears the
         blades to the world at one turn per 70px and states the result as
         1.6 turns a second at speedStart and 2.5 at speedMax, which is
         exactly 112 and 175. What makes this the hardest bay is that the
         gaps are the tightest, the bays the closest together, the saws
         never switch off and the lumber is heavy (DROP_GRAV 44). */
      speedStart: 112, speedMax: 175, speedRamp: 0.86,
      /* gapMin holds at 78 like the two levels before it. A flap lifts the
         doodad 48px and the hitbox is 22 across, so 78 leaves 8px to time
         it in; taking that lower is not difficulty, it is a coin toss. */
      gapStart: 100, gapMin: 78, gapRamp: 0.32,
      spacingStart: 224, spacingMin: 180, spacingRamp: 0.46,
      gapDrift: 60,
      /* Somebody left the saws running, and they never stop. This is the
         level's signature, so it leads on saws the way the Garden leads on
         mint: they start at 6 rather than 10, half the bays have one from
         the off, and by the end nine in ten do. One gap can still only hold
         a single blade - that limit is the engine's, and it is what keeps
         "nearly every bay" from meaning "a wall" - so the ceiling of 0.90
         is a saw you almost always have to fly around rather than a
         corridor that closes. */
      spikeScore: 6,
      spikeChance: 0.50, spikeChanceMax: 0.90,
      /* A blade shows at most 2R-3 of itself past the line and the level
         clamps to that, so anything past about 21 is a wasted roll. These
         ask for most of a blade and let the clamp have the rest. */
      spikeCeilMin: 14, spikeCeilMax: 20,
      spikeFloorMin: 16, spikeFloorMax: 21,
      /* the lid starts letting go earlier here than anywhere else */
      dropScore: 5,
      dropEvery: 2.2, dropEveryMin: 1.0, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 30,
      /* the butane can is the heat. The golden gear rides the very same
         spawner and is worth points rather than time, so the can sits at
         the Deck's rate rather than climbing again - between them this bay
         sheds more power-ups than any other. */
      spicyChance: 0.08,
      /* the heart of junk: a spare life, a little less rare than the
         pomegranate because everything else here is worse */
      boonChance: 0.034, boonGap: 10
    }
  };

  /* ================================================== THE LIVING ROOM

     Indoors, after dark, and the first room where the CEILING KILLS. That
     is one rule for five bays and it is published by js/livingroom.js as
     LivingRoom.CEIL_KILLS, which every one of the five art modules exports
     as its own CEIL_KILLS - so the engine reads a boolean off the level and
     never asks which level it is.

     What that rule costs, in numbers: gapMin holds at 80 to 82 rather than
     falling to the Backyard's 78. A flap lifts the doodad 48px and the
     hitbox is 22 across, so 78 leaves 8px to time a flap in - which is the
     tightest the game goes, and it was tuned for a room where overshooting
     upward merely bounced. Here overshooting upward ends the run, so the
     two or four pixels back are the room's entry fee, paid once, and the
     difficulty is spent on the hazards instead. */

  var DESK = {
    id: 'desk',
    name: 'THE DESK',
    code: '2-1',
    /* NO `unlock` of its own, deliberately. The room's gate IS this bay's
       price - 20 in the Construction Zone opens the door and the first bay
       behind it together - and two fields that both have to say "20 in the
       Construction Zone" would one day not. */
    blurb: ['THREE SCREENS, FOUR DRAWERS.', 'SOMETHING IS ALWAYS RINGING.'],
    art: Desk,
    tune: {
      /* the room's first bay opens at about the Garden's pace: the ceiling
         is the new thing to learn and it does not need company */
      speedStart: 110, speedMax: 172, speedRamp: 0.82,
      gapStart: 108, gapMin: 82, gapRamp: 0.30,
      spacingStart: 230, spacingMin: 186, spacingRamp: 0.43,
      gapDrift: 50,
      /* The app icons. They are spikes, because a spike is a thing fixed to
         an edge of the room that you fly past - and these pop out of the
         monitors, which is exactly that. They carry ob.stun rather than
         killing: see the ring in js/scene_play.js. */
      spikeScore: 10,
      spikeChance: 0.26, spikeChanceMax: 0.58,
      spikeCeilMin: 14, spikeCeilMax: 22,
      spikeFloorMin: 14, spikeFloorMax: 22,
      /* books off the shelves from 7, and one in twelve or so is a breath
         mint - the minty-spicy drop, which is the heat under another name */
      dropScore: 7,
      dropEvery: 2.5, dropEveryMin: 1.15, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 30,
      spicyChance: 0.08,
      /* the coffee cup: a spare life, as rare as the Deck's succulent. The
         quarter is worth +5 and is the ART's own roll, not a tune key, for
         the reason js/construction.js gives about its gear: a coin that the
         art does not know about gets a book's width and a book's shadow. */
      boonChance: 0.030, boonGap: 10
    }
  };

  var COUCH = {
    id: 'couch',
    name: 'THE COUCH',
    code: '2-2',
    unlock: { room: 'livingroom', level: 'desk', score: 20 },
    blurb: ['SOMEBODY MADE POPCORN.', 'NOBODY SWEPT UP.'],
    art: Couch,
    tune: {
      speedStart: 112, speedMax: 174, speedRamp: 0.83,
      gapStart: 106, gapMin: 82, gapRamp: 0.31,
      spacingStart: 228, spacingMin: 184, spacingRamp: 0.44,
      gapDrift: 52,
      /* The spikes are the quiet hazard here, because the popcorn is the
         loud one. 0.52 at the ceiling against the Desk's 0.58: the bottom
         of this room fills up on its own and does not need help. */
      spikeScore: 12,
      spikeChance: 0.24, spikeChanceMax: 0.52,
      spikeCeilMin: 14, spikeCeilMax: 22,
      spikeFloorMin: 16, spikeFloorMax: 24,
      /* THE POPCORN. The kernels do not splat - js/couch.js takes the
         drop's motion over with art.stepDrop and bounces them off the
         cushions, the floor, the pillars and each other. Which is why
         dropScore is 4: the level's signature has to start early enough
         to BE the level, the way the Construction Zone's saws start at 6.
         dropFallMax is 24 rather than 30 so a kernel arrives with
         something left to bounce with.

         WHY THESE NUMBERS AND NOT THE BACKYARD'S. The owner asked for
         popcorn "collecting at the bottom of the screen, bouncing off the
         floor, pillars, and each other", and the first tune delivered
         none of the three: measured on a 38s run, 2.09 kernels on screen
         and 0.72 of them landed, and over 300 simulated seconds exactly
         three kernel-on-kernel contacts totalling 0.05s. No carpet, and
         the bounce the request names by name was never once seen.

         THE SPAWN WINDOW IS THE FIX, NOT THE RATE. At the Backyard's
         dropAhead 104..200 a kernel is born at x 280..376, lands at x
         6..102 at speedMax and is culled at -77 half a second to a second
         later - so NO rate builds a carpet, it only puts more kernels in
         the AIR, and the air is where they kill: a kernel from 280 crosses
         the doodad's own column at y 60..90, which is head height for
         anything flying properly. 12..112 puts them down at x 80..180 at
         speedMax and 180..280 at speedStart, a full second AHEAD of the
         doodad, so each one hops for 1.5 to 3.2 seconds where the player
         is looking instead of 0.5 to 2.5 under their feet, and nothing
         crosses the lane at the player's x above about y 150.

         Then the rate, on top of that window: 0.9 down to 0.40 at 0.04 a
         second, so the floor arrives 12.5s into a run, about a second
         after the kernels arm at score 4. 0.40 rather than 0.25 or 0.32 -
         at 0.32 a non-dodging test doodad died at 16, 17 and 24 seconds
         against 18..38 at the old tune, with five kernels in the air at
         once, which is a different level and not a harsher one. Measured
         at 0.40 over two 38s runs: 5.7 on screen, 2.7 landed, 7.4 and 3.5
         in the last ten seconds, peaks of 11 and 7, and 86 kernel-kernel
         contacts a run totalling 1.4s. Harsh, which is what was asked
         for; the landed carpet is in front of the player, a kernel's box
         is 6x6 and the re-launch apex is fixed, so it is learnable. */
      dropScore: 4,
      dropEvery: 0.9, dropEveryMin: 0.40, dropEveryRamp: 0.04,
      dropAheadMin: 12, dropAheadMax: 112,
      dropFallMin: 4, dropFallMax: 24,
      /* Hot cheddar popcorn is the heat; the marshmallow is the art's own
         +5, like the quarter next door. 0.045 against the Desk's 0.075
         because the roll is per drop and the drops now come twice as
         often: one cheddar every ~9 seconds, which is where it was, and
         it is the escape hatch from the carpet because hot kernels smash
         on contact. The marshmallow's own gap is js/couch.js's. */
      spicyChance: 0.045,
      /* THE COASTERS ARE COMMONER THAN ANY OTHER SPARE LIFE, on purpose.
         A boon stands on the floor band, and on this level the floor band
         is the popcorn carpet: a coaster at FLOOR-9 is a dive through a
         crowd of hopping kernels, and a fair share of those dives fail.
         The engine's spacing is boonGap plus a geometric wait of
         1/boonChance planks, so the other Living Room bays run 10 + 1/0.030
         .. 1/0.034 = 39 to 43 planks between spare lives and the Backyard
         39 to 46. 0.045 puts this one at 10 + 22 = 32 planks, a fifth
         closer than the next commonest in the game - which, with maybe a
         third of them unreachable behind the kernels, lands the ones a
         player actually gets about where every other bay's are. boonGap
         stays at 10 so two can never arrive together. */
      boonChance: 0.045, boonGap: 10,
      /* Somebody is bouncing in the popcorn, somewhere between the fifth
         pillow and the twentieth. Which doodad that is remains the roster's
         business, the same as it is in the Garden - this only says where to
         look - but unlike the Garden's stake, WHICH pillow is rolled fresh
         every run, and that is what meetSpan is: the first one he may be at
         plus how many more the dice may add.

         WHY A WINDOW HERE AND A FIXED PLANK THERE. The Garden's hiding
         place is the same dive every run, so one number is honest. This
         floor is not: the kernels arm at dropScore 4 and the carpet above
         does not thicken until about 12.5 seconds in. At speedStart 112 and
         spacing 228 the fifth pillow is roughly 10 seconds out and the
         twentieth roughly 38, so an early draw is a dive onto nearly bare
         cushion and a late one is a dive into the full carpet. Pinning it to
         one pillow would have handed every player the same run of the two,
         and 5..20 is the honest spread between them - the easy end still
         asks for the dive, the hard end is the one worth telling somebody
         about. 20 and not higher because a run that long is not a given on
         this bay, and a hiding place nobody reaches is not a hiding place. */
      meetAt: 5, meetSpan: 15
    }
  };

  var MANTLE = {
    id: 'mantle',
    name: 'THE MANTLE',
    code: '2-3',
    unlock: { room: 'livingroom', level: 'couch', score: 20 },
    blurb: ['BLACK PAINT AND A BIG SCREEN.', 'THE REMOTES ARE STILL AIMING.'],
    art: Mantle,
    tune: {
      speedStart: 114, speedMax: 176, speedRamp: 0.84,
      gapStart: 104, gapMin: 80, gapRamp: 0.31,
      spacingStart: 226, spacingMin: 182, spacingRamp: 0.45,
      gapDrift: 54,
      /* The signal lasers. They lead the level the way the Garden leads on
         mint - in from 8, and by the end two bays in three have one -
         because they are slow, predictable and meant to be read rather
         than reacted to. Their reach is a spike length, so these are the
         Deck's numbers: a beam that can cross half the gap and switch off
         is fair in a way a beam that merely sits there is not.

         THE NUMBERS WERE WRONG AND THE OWNER SAW IT: "extend the range of
         the lasers so they have more of an effect on the player". The old
         16/26 and 18/28 were the shortest spikes in the game and the
         measurement says why they could not matter. spawnAhead keeps every
         gap inside CEIL+34 .. FLOOR-34, so with HIT_R 11 a doodad crossing
         a bay has its CENTRE somewhere in y 69..197 - a band 128px tall,
         and nowhere else. js/mantle.js adds the remote's own body back on
         (10 at the ceiling, 14 on the shelf) and draws the reach at
         rand(0.7*maxLen, maxLen). At the old tune the longest floor beam
         was 14+28 = 42, tip at y 200, lethal to a centre at 189 or below:
         8px of the 128, 6% of the band. The MEDIAN beam tipped out at 208
         and 52 - outside the band at both ends - so the typical remote was
         geometrically incapable of touching a doodad flying through any
         gap. It was a 25px stub with a thread of red on it.

         At 32/48 and 40/56: the longest floor beam is 14+56 = 70, tip 172,
         lethal from 161 down - 36px, 28% of the band; the median is 55,
         tip 187, 16%. The longest ceiling beam is 10+48 = 58, tip 82,
         lethal to 93 - 24px, 19%; the median 44, tip 68, 8%. The SHORTEST
         beam this tune can make (0.7*40+14 = 42) is the old tune's
         longest.

         WHAT IS LEFT TO FLY THROUGH. spawnAhead admits ONE makeSpikes per
         bay on ONE side, and Mantle.makeSpikes puts both heads of a pair on
         the side it was handed, so a ceiling beam and a floor beam never
         share a bay and the 90px of daylight the two longest would leave is
         hypothetical. The real worst case is one longest floor beam after
         the lowest gap: a centre at 197 has to be at 161 by the beam column
         about 100px (0.57s) later, a 36px climb inside one 48px flap; and
         the longest ceiling beam after the highest gap asks for a 24px
         drop, which gravity 1180 gives in 0.2s. It stays readable because
         the beam is keyed to ob.x - the same beam every frame - it is
         lethal for only 63px of every 300px of scroll, and the LED arms at
         0.50 with aim dots at 0.58 before it bites at 0.64. */
      spikeScore: 8,
      spikeChance: 0.34, spikeChanceMax: 0.68,
      spikeCeilMin: 32, spikeCeilMax: 48,
      spikeFloorMin: 40, spikeFloorMax: 56,
      /* RGB pixels off the screen from 6 */
      dropScore: 6,
      dropEvery: 2.3, dropEveryMin: 1.05, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 30,
      /* The owner asked for a sour and a bonus drop here and left the
         choice open. SOUR, and no spicy at all - the Canopy's shape. The
         reason is the lasers: this bay's hazard is a thin line that is
         either on you or not, so the power-up worth having is the one that
         makes the doodad SMALLER, and the one worth not having is the one
         that makes the room 1.55x faster while a beam is sweeping it. The
         +5 is the art's own roll again. */
      sourChance: 0.085,
      /* the spare life is a battery off the shelf */
      boonChance: 0.032, boonGap: 10,
      /* The controllers. Everything above this score is a remote: slow,
         straight, predictable. From here the game pads join in and their
         beams DRIFT, which is the first unpredictable hazard in the room -
         so it gets its own heads-up, art.WARN.late, and the makers learn
         about it through run.late. Nothing may get more lethal without
         that pair. 18 is late enough to be most of a good run in. */
      lateScore: 18
    }
  };

  var WHITEBOARD = {
    id: 'whiteboard',
    name: 'THE WHITEBOARD',
    code: '2-4',
    unlock: { room: 'livingroom', level: 'mantle', score: 20 },
    blurb: ['NOTHING ON IT WAS EVER ERASED.', 'THE MAGNETS HOLD IT ALL DOWN.'],
    art: Whiteboard,
    tune: {
      /* the fastest thing in the game alongside the Canopy's ceiling of
         178 - and the Fort after it, which matches this rather than
         passing it, because it leads on its shooters and not on speed */
      speedStart: 116, speedMax: 178, speedRamp: 0.86,
      gapStart: 102, gapMin: 80, gapRamp: 0.32,
      spacingStart: 224, spacingMin: 180, spacingRamp: 0.46,
      gapDrift: 56,
      /* the dry-erase lines, and there are a great many of them: 0.76 is
         second only to the Construction Zone's saws */
      spikeScore: 7,
      spikeChance: 0.40, spikeChanceMax: 0.76,
      spikeCeilMin: 16, spikeCeilMax: 26,
      spikeFloorMin: 18, spikeFloorMax: 28,
      /* the magnets, spinning flat, from 5 */
      dropScore: 5,
      dropEvery: 2.1, dropEveryMin: 0.98, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 30,
      /* THE FIRST LEVEL THAT SHEDS BOTH. Every power-up in the game is
         drawn on this board in marker - the pepper, the lime, the
         succulent and the golden apple - so it is the first bay where the
         heat and the sour can both be running, and drawGauge in
         js/scene_play.js grew a `y` for it: the lime's gauge moves to 92
         rather than standing down. Each is a shade rarer than it would be
         alone, because two power-ups at the same rate is twice as many
         power-ups. It is no longer the only one: the Fort after it sheds
         both as well, though not off its ceiling - its heat and its sour
         are pellets out of a Cupman's gun - so this is still the only
         bay whose LID drops them. */
      spicyChance: 0.07,
      sourChance: 0.07,
      /* and the drawn succulent, the least rare spare life in the game,
         because everything else here is worse */
      boonChance: 0.034, boonGap: 10,
      /* the markers come off the tray and start drawing */
      lateScore: 16,
      /* THERE IS A HOLE IN THIS BAY'S FLOOR, and this only says when it may
         open and for how long you are down there. warpAt is the first plank
         it may follow and warpSpan the spread above it, exactly as meetAt
         and meetSpan name a hiding place; warpStay is how many planks the
         stay lasts. The roll is start()'s, once per run, in js/scene_play.js
         beside the meet's - and it only happens while Doodads.chaseable
         says somebody is still behind this bay. Once he is caught the roll
         comes back 0 and the floor is a floor again. WHAT is down there is
         the roster's business and the art's, not this level's: nothing here
         names it, the same way meetAt never names who is hiding. */
      warpAt: 10, warpSpan: 10, warpStay: 10
    }
  };

  var FORT = {
    id: 'fort',
    name: 'THE FORT',
    code: '2-5',
    unlock: { room: 'livingroom', level: 'whiteboard', score: 20 },
    blurb: ['THE ROOM IS ALL CARDBOARD NOW.', 'THE CUPMEN HAVE TOY GUNS.'],
    art: Fort,
    tune: {
      /* The Whiteboard's speed, exactly, and on purpose: this bay leads on
         its shooters and not on its pace, the Construction Zone's argument
         again. Passing 178 would make it the fastest thing in the game AND
         the only one that shoots back, which is two difficulties stacked
         where one was asked for. 116 + 0.86 a second reaches 178 at 72s. */
      speedStart: 116, speedMax: 178, speedRamp: 0.86,
      /* 82, the room's entry fee, and two more than the Whiteboard's 80: a
         shooter standing on the rug is the squeeze in this bay, and a gap
         that is also the narrowest in the room would be a second squeeze
         on top of it. 104 down at 0.30 holds 82 from 73s. */
      gapStart: 104, gapMin: 82, gapRamp: 0.30,
      /* The widest planks in the game at the close: 190 against the Coop's
         188 and the Whiteboard's 180. A Cupman patrols the rug BETWEEN two
         planks, his window is 2 x (reach + 14) = 88 wide and sits 14px
         right of the bay's centre so Teef never surfaces into him (the
         reasoning is js/cupmen.js's, "Teef's surfacing rule"), and at 190
         that leaves 36px of rug between his right-hand reach and the next
         cap. Any tighter and the patrol would be standing in a plank. */
      spacingStart: 232, spacingMin: 190, spacingRamp: 0.40,
      gapDrift: 54,
      /* NO SPIKES, for good. Round one stood tripod light stands on the
         rug and hung ribbon pull-tabs off the roof from 8, and the owner
         took them out: "we already get our floor obstacles with the
         cupmen". A Cupman on nearly every rug IS this bay's floor hazard,
         and a tripod was only ever a Cupman that did not get that bay.
         The engine has no "none" for spikes - a level that leaves
         spikeScore out has them from the first pillar, the Coop's default -
         so the gate is shut instead: spikesReady() is false while pace <
         spikeScore, and no run reaches a billion, so they never arm,
         art.WARN.spike never shows and the dice are never thrown. Both
         chances are 0 as well, so lowering the gate alone turns nothing
         back on. The spike length keys went with them: the engine defaults
         any that are missing, and nothing here would be drawn. js/fort.js
         keeps a harmless makeSpikes stub because the engine still names
         art.makeSpikes. */
      spikeScore: 1e9,
      spikeChance: 0, spikeChanceMax: 0,
      /* THE BISCUITS: the black foam connectors working loose from the
         roof panels, from 5. RARER THAN ANY OTHER BAY'S DROPS, because the
         owner asked for exactly that - "less common than the other dropping
         obstacles, because of the other, harder obstacle of the level". 3.4
         falling to 1.7 at 0.03 a second against the Coop's 2.6/1.15, the
         Whiteboard's 2.1/0.98 and the Couch's 0.9/0.40: 1.6x rarer than the
         Whiteboard at the start and 1.7x at the floor, which is reached at
         57s rather than 37s. The engine's own jitter (x0.78..1.28) is
         unchanged, so the first twenty seconds see five to seven. They
         also STOP while the King Cupman holds the floor (the owner's round
         two: "stop coming down when the King Cupman is present"), which is
         no key here: js/cupmen.js raises run.ledger.holdDrops when he is
         summoned and lowers it when he falls, and the engine's drop
         spawner returns early while it is up. They resume, on these same
         numbers, once he is down. */
      dropScore: 5,
      dropEvery: 3.4, dropEveryMin: 1.7, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 26,
      /* NO spicyChance, goldChance or sourChance, and that absence is the
         decision. A biscuit is always a plain lethal puck; every gift in
         this bay is a PELLET out of a Cupman's gun - the Crimsons' red
         heat, the Greens' sour, the Golden Order's +5 coin and the King's
         crowns (js/cupmen.js). These three keys drive the CEILING spawner,
         so leaving them out is how the lid is told to shed nothing but
         hazards. */
      /* THE AMMO BAG (Ammo Bag ref): a canvas tote heaped with the plain
         Cupmen's yellow pellets, the owner's swap for round one's sloth
         plushie. The room's usual rate: 10 + 1/0.032 = 41 planks between
         spare lives. A bag on the rug takes that bay from a Cupman, so
         with foes on nearly every bay it is the one rug a Cupman is sure
         not to be standing on. */
      boonChance: 0.032, boonGap: 10,
      /* What Crow's escorts may carry here, said outright because the bay's
         gifts come out of the Cupmen's guns and not off these odds: the red
         heat, the green sour, the gold coin, and the ammo bag's spare life.
         Every other bay's list is worked out from its own odds. */
      ordnance: ['spicy', 'sour', 'gold', 'life'],
      /* THE CUPMEN, from 12, which is the owner's number: "they appear after
         the player reaches 12 pillars", and it stands: round two asked for
         more of them ("almost every pillar"), which is js/cupmen.js's dice
         per bay, not an earlier start. foeScore is an engine key - the
         engine rolls art.makeFoe once per bay from here and shows
         art.WARN.foe once, the way spikeScore gates a level's spikes and
         art.WARN.spike - and like every key here it is a number the engine
         reads without asking which level it is. A level without it never
         meets a foe. The Crimsons and the Greens come first. */
      foeScore: 12,
      /* The Silver Sentinels and the Golden Order, from 20 - the owner's
         round-two number ("Silver Sentinels/Golden Order to 20"), one on
         from round one's 19 - on the engine's existing late pair:
         art.WARN.late and run.late. Nothing may get more lethal without
         that pair. Eight pillars of Crimsons and Greens first, then ten of
         the full guard before the King.

         The King Cupman's 30 (round two's, up from 25) is deliberately NOT
         here, though he waits for run.late and so can never beat this 20.
         A maker is never handed tune, so a threshold only the art reads
         lives in the art, the way the quarter's roll lives in js/desk.js:
         it is Cupmen.tune.kingAt, and Cupmen.tune is left mutable so a
         headless test can call him at 0. */
      lateScore: 20
    }
  };

  /* ================================================== THE DINING ROOM

     The house again, one wall over, and the first room with FOUR bays
     rather than five - the owner's number. It runs from afternoon to
     evening across them, because that is how the photographs were taken
     (js/diningroom.js says more): THE TABLE and THE FLOOR in daylight,
     THE BAR and THE CEILING with the pendants on.

     THE LID IS NOT ONE RULE HERE, which is the first thing this room
     changes. In the Living Room the ceiling kills in every bay and that
     was a single field on the room module; here each bay's art says so
     for itself, because each bay's lid is a different object. The Table,
     the Bar and the Ceiling kill at both edges; THE FLOOR's lid is the
     underside of the table and it only stops you, Backyard-style, which
     is why it alone goes back to the Backyard's tight gaps. The other
     three pay the Living Room's entry fee (80 to 82) for the same reason
     the Living Room did.

     THE FOUR NEW HAZARDS, and where the engine meets each:
       the bottles  - the Table's spikes: squeezed on a clock keyed to
                      where they are on the screen, the Mantle's grammar
       the mop      - the Floor's FOE (foeScore): one machine at the left
                      edge, a wall and a weak pull (ledger.drift / wall)
       the mist     - the Bar's LATE phase: the humidifier, run by the
                      art's own stepWorld and drawn in its drawOverlay
       the pole     - the Ceiling's spikes, rare, keyed to screen x, and
                      `deflect` so the spin bounces off it
     and THE SPIN, the room's new power-up, is a tune key like the other
     three (whirlChance) and the engine's alone to run. */

  var TABLE = {
    id: 'table',
    name: 'THE TABLE',
    code: '3-1',
    /* no `unlock` of its own: the room's gate is this bay's price, the
       Desk's argument exactly */
    blurb: ['DINNER IS NOT OVER.', 'THE KETCHUP DISAGREES.'],
    art: Table,
    tune: {
      /* the Couch's pace exactly: a touch over the Desk, never past 2-2.
         The room's first bay teaches the new lid rules and the bottles;
         it does not need to be faster as well */
      speedStart: 112, speedMax: 174, speedRamp: 0.84,
      gapStart: 106, gapMin: 82, gapRamp: 0.30,
      spacingStart: 228, spacingMin: 184, spacingRamp: 0.44,
      gapDrift: 52,
      /* THE SQUEEZE BOTTLES, from 8. They are spikes because a spike is a
         thing standing at an edge of the room between two planks, and the
         engine's 42% ceiling rolls are bottles on the table all the same
         (js/table.js stands every one of them up). The length is the
         jet's apex, so both ranges are the same 40..60: the art takes 0.8
         to 1.0 of it, a 32..60px arc, and the table's own comment does the
         arithmetic for why that is always escapable. */
      spikeScore: 8,
      spikeChance: 0.26, spikeChanceMax: 0.56,
      spikeCeilMin: 40, spikeCeilMax: 60,
      spikeFloorMin: 40, spikeFloorMax: 60,
      /* silverware off the lid from 5; one in thirteen or so is a spicy
         brownie, and the paper crane is the art's own roll (js/table.js)
         because a crane glides and a fork does not */
      dropScore: 5,
      dropEvery: 2.3, dropEveryMin: 1.05, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 30,
      spicyChance: 0.075,
      /* no sour: the owner's "no sour drops for this level" */
      boonChance: 0.032, boonGap: 10,
      /* Somebody small is stuck in the ceiling. On the fifteenth pillar he
         lets go, lands on the player's back and holds on - heavy - for
         fifteen more, then hops off at thirty. A death while he is aboard
         loses him for that run. Who it is is the roster's business
         (Doodads.rescuable), exactly as meetAt leaves it; these are counted
         in PILLARS PASSED, not in score, so the heat cannot hurry him. */
      rescueAt: 15, rescueFor: 15
    }
  };

  var FLOOR_BAY = {
    id: 'floor',
    name: 'THE FLOOR',
    code: '3-2',
    unlock: { room: 'diningroom', level: 'table', score: 20 },
    blurb: ['NOBODY SWEPT UNDER THE TABLE.', 'SOMEBODY IS ABOUT TO.'],
    art: Floor,
    tune: {
      /* the Mantle's pace, one notch over the Couch's */
      speedStart: 114, speedMax: 176, speedRamp: 0.84,
      /* 82 although the lid does not kill: the crumbs' apex is the
         Couch's, and it is solved against exactly this gap - a crumb's box
         tops out at FLOOR-60, under the FLOOR-64 hitbox bottom of a doodad
         flying the lowest gap's centre line. Narrow the gap and that deal
         is gone. */
      gapStart: 106, gapMin: 82, gapRamp: 0.31,
      spacingStart: 226, spacingMin: 184, spacingRamp: 0.44,
      gapDrift: 52,
      /* NO SPIKES, the Fort's shut gate - see FORT */
      spikeScore: 1e9,
      spikeChance: 0, spikeChanceMax: 0,
      /* THE CRUMBS, from 4 - the Couch's start: the signature has to be
         the level - and a touch slower than the Couch's 0.9/0.40, because
         the mop eats the carpet from the left.

         THE SPAWN WINDOW IS NOT THE COUCH'S, AND THE MOP IS WHY. At the
         Couch's 12..112 every crumb landed 80..200px in front of a doodad
         the drift had parked on the mop's face at x 57, so the wall became
         the safest place in the bay - the opposite of the owner's "forcing
         them to repeatedly move forward". Measured over 16 seeds x 40s
         with an autopilot and spare lives: 0.19 hits a run against the
         Couch's 2.06. At 50..200 the crumbs come down over the wall too,
         and the mop's draft carries the droplets in to whoever is parked
         there: 2.69 hits a run, 1.31x the Couch, which is the brief's
         target band for a bay with a second hazard in it. */
      dropScore: 4,
      dropEvery: 1.0, dropEveryMin: 0.46, dropEveryRamp: 0.04,
      dropAheadMin: 50, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 24,
      /* the hot sauce and the lime juice, each about every 11 seconds */
      spicyChance: 0.06,
      sourChance: 0.06,
      /* LEAVES ARE COMMONER THAN COASTERS because the mop eats them: 10 +
         1/0.06 = 27 planks between leaves against the Couch's 32 */
      boonChance: 0.06, boonGap: 10,
      /* THE MOP, from 10: once the crumbs have been learned, before most
         runs end. It is a foe because it is the one thing in this bay that
         stands at an edge of the room and acts - the engine asks the art
         once a bay from here and the art builds it on the first ask. Its
         pull never grows: the owner asked for "a very slow and weak pull",
         so there is no late phase. */
      foeScore: 10
    }
  };

  var BAR_BAY = {
    id: 'bar',
    name: 'THE BAR',
    code: '3-3',
    unlock: { room: 'diningroom', level: 'floor', score: 20 },
    blurb: ['THE GOOD STUFF IS IN THE BOX.', 'THE HUMIDIFIER IS ON.'],
    art: Bar,
    tune: {
      speedStart: 114, speedMax: 176, speedRamp: 0.85,
      gapStart: 104, gapMin: 82, gapRamp: 0.31,
      spacingStart: 226, spacingMin: 182, spacingRamp: 0.45,
      gapDrift: 54,
      /* NO SPIKES - the corks and the mist are this bay */
      spikeScore: 1e9,
      spikeChance: 0, spikeChanceMax: 0,
      /* The corks, from 5, and they must CROSS THE LANE where the doodad
         is. The first tune spawned them far right (20..124 in) so the
         tock, the hop and the lie-still all happened on screen - and in
         four autopiloted minutes not one cork came within 22px of the
         doodad: every one landed ahead of him and lay down, which made
         the bay's hazard scenery. At 80..230, with js/bar.js's DROP_GRAV
         150, a cork is born at x 250..400, crosses the doodad's column in
         the air and still lands on screen (x 71..221 at speedStart):
         7-15 near passes a minute against the Coop's 16, the Mantle's 14
         and the Desk's 10, and 4-7 contacts - the Living Room's range.
         dropFallMax 28: a cork rolling off a ledge has a little pace and
         no more. */
      dropScore: 5,
      dropEvery: 2.2, dropEveryMin: 1.0, dropEveryRamp: 0.03,
      dropAheadMin: 80, dropAheadMax: 230,
      dropFallMin: 4, dropFallMax: 28,
      /* NO spicyChance, sourChance or goldChance, and that is the
         decision: the only thing worth catching from the sky here is the
         record. */
      /* the spin, as a falling record - one drop in twelve, about every
         20-27s: six seconds of bouncing off pillars is a lot of licence */
      whirlChance: 0.08,
      boonChance: 0.032, boonGap: 10,
      /* the humidifier starts misting */
      lateScore: 10
    }
  };

  var CEILING_BAY = {
    id: 'ceiling',
    name: 'THE CEILING',
    code: '3-4',
    unlock: { room: 'diningroom', level: 'bar', score: 20 },
    blurb: ['CEILING ABOVE, CEILING BELOW.', 'AND A POLE THAT WANTS A LOOK.'],
    art: Ceiling,
    tune: {
      /* THE HARDEST OF THE FOUR, BY READABLE MEANS ONLY: 118/180 is two
         px/s over the Whiteboard and the Fort, the fastest start and the
         fastest ceiling in the game, and spacing 180 / gap 80 are the
         Living Room's hardest pair. Nothing in here is harder because it
         is hidden. */
      speedStart: 118, speedMax: 180, speedRamp: 0.86,
      gapStart: 102, gapMin: 80, gapRamp: 0.32,
      spacingStart: 224, spacingMin: 180, spacingRamp: 0.46,
      gapDrift: 56,
      /* THE POLE, in the spike slot: "starts appearing later on", and
         "occasionally" - one bay in seven at 14, one in three by the end.
         The lengths are published for the record; a pole has one size and
         js/ceiling.js keys everything it does to its own screen x. */
      spikeScore: 14,
      spikeChance: 0.14, spikeChanceMax: 0.30,
      spikeCeilMin: 16, spikeCeilMax: 24,
      spikeFloorMin: 16, spikeFloorMax: 24,
      /* LINT AND DUST, slow, from 5, at the Whiteboard's density. They are
         let go of rather than thrown (dropFallMax 18) and they drift, so
         they are born further right (330..460) to reach the lower lane
         before they sweep past: the usual 104..200 would carry every tuft
         past the doodad above the lane at speedMax. */
      dropScore: 5,
      dropEvery: 2.0, dropEveryMin: 0.95, dropEveryRamp: 0.03,
      dropAheadMin: 20, dropAheadMax: 150,
      dropFallMin: 4, dropFallMax: 18,
      /* the two feathers, one drop in seven between them, half and half;
         no sour and no gold, which is the owner's list */
      spicyChance: 0.07,
      whirlChance: 0.07,
      boonChance: 0.034, boonGap: 10
    }
  };

  var TV_BAY = {
    id: 'tv',
    name: 'THE TV',
    code: '3-5',
    unlock: { room: 'diningroom', level: 'ceiling', score: 20 },
    blurb: ['THE SET IS ON. SO ARE YOU.', 'TRY NOT TO LOSE THE PICTURE.'],
    art: TV,
    tune: {
      /* THE BAR'S PACE, a shade quicker. What is hard in here is the
         reception, not the speed, so the Ceiling stays the fastest bay in
         the room and nothing about the pillars is new: the faults are the
         extra obstacle, and they are the art's (js/tv.js). */
      speedStart: 116, speedMax: 178, speedRamp: 0.85,
      gapStart: 104, gapMin: 82, gapRamp: 0.31,
      spacingStart: 226, spacingMin: 182, spacingRamp: 0.45,
      gapDrift: 54,
      /* no spike slot at all: the owner's extra obstacle is the set
         misbehaving, and it does that on its own clock */
      spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,
      /* DEAD PIXELS, "the same as the Mantle": its score, its density and
         its reach, falling out of the bottom of the top rail */
      dropScore: 6,
      dropEvery: 2.3, dropEveryMin: 1.05, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 30,
      /* ALL FIVE POWER-UPS, the owner's list, each a shade rarer than in a
         bay that sheds only one or two of them. They are BROADCAST - on the
         picture, bouncing - and caught by flying through them, exactly as
         anywhere else. The +5 is the engine's roll (goldChance); the art
         reads ob.gold live and only rolls one when a crow asks.
         A QUARTER RARER AGAIN after the owner's first play: "I get them
         really often and it's contributing to making the level a bit too
         easy". Four kinds at 0.06 was about 11.6 a minute with the stock
         pilot, near twice a bay that sheds two, and a broadcast never lands,
         so each one stays catchable for the whole width of the screen. */
      spicyChance: 0.045, sourChance: 0.045, goldChance: 0.026, whirlChance: 0.045,
      boonChance: 0.024, boonGap: 12,
      /* the set's faults begin here, inside the glass; they spill out
         into the room six points later, on the art's own warning */
      lateScore: 10,
      /* Somebody comes on air once a run, on a channel the set never tunes
         to otherwise: between the twelfth plank and the twenty-second, so
         always after the faults have begun and catching him is a race with
         them. Who it is is the roster's business (Doodads.meetable). */
      meetAt: 12, meetSpan: 10
    }
  };


  /* ===================================================== THE KITCHEN

     Through the doorway from the Dining Room, into the room the Table has
     been looking at all along (js/kitchen.js says more). FIVE bays: across
     the top of the island, along the back counter under the uppers, inside
     the fridge, inside the glass-front cabinets, and - the room's finale -
     inside the dishwasher, running. Evening throughout.

     THE LID KILLS IN ALL THREE - "lethal ceilings on all" - so it is one
     field on the room module again, the Living Room's way, and every bay
     pays the entry fee the killing lid has always cost: gapMin 80 at the
     least.

     WHAT EACH ONE ADDS, and where the engine meets it:
       the stove      - the Island's spikes: a cooktop set in the quartz
                        that comes past on the ground and throws fire up
                        at the player, and blasts whatever falls into it
                        back up (its own stepDrop and stepBoon)
       the appliances - the Counter's spikes: six machines along the
                        splash, one move each, taking turns
       the snap       - the Fridge's late phase: its own clock, and the
                        engine's ICE (ledger.freeze, tune.iceFor), which
                        holds the doodad for three pillars
     Every tune below was measured in autopiloted runs against the Dining
     Room's bays at the same settings, and each number says why it is what
     it is; the bays' own files carry the arithmetic. */

  var ISLAND = {
    id: 'island',
    name: 'THE ISLAND',
    code: '4-1',
    /* no `unlock` of its own: the room's gate is this bay's price */
    blurb: ['THE STOVE IS ON THE MOVE.', 'MIND THE PANS.'],
    art: Island,
    tune: {
      /* a notch over the Table: the room's first bay teaches the stove, and
         does not need to be faster as well */
      speedStart: 114, speedMax: 176, speedRamp: 0.84,
      /* never under 80 with a killing lid */
      gapStart: 106, gapMin: 82, gapRamp: 0.30,
      /* 184 is the spacing js/island.js's escape sums are solved at */
      spacingStart: 226, spacingMin: 184, spacingRamp: 0.44,
      gapDrift: 52,
      /* THE STOVE, in the spike slot, from 7 once the pans are learned. The
         owner's "occasionally": with the art's own rule of two clear bays
         between cooktops, these odds come to one about every 9-10s at first
         and every 6s from about 35s in (measured). The lengths are published
         for the record; the cooktop has one size and the art sizes each
         column off the neighbouring gaps */
      spikeScore: 7,
      spikeChance: 0.08, spikeChanceMax: 0.30,
      spikeCeilMin: 40, spikeCeilMax: 60, spikeFloorMin: 40, spikeFloorMax: 60,
      /* PANS from 4, at the Table's silverware density */
      dropScore: 4,
      dropEvery: 2.2, dropEveryMin: 1.05, dropEveryRamp: 0.03,
      dropAheadMin: 104, dropAheadMax: 200,
      dropFallMin: 4, dropFallMax: 30,
      /* the hot sauce about one drop in fourteen, the limed watermelon one
         in seventeen; NO goldChance - the gold pan is the art's own roll */
      spicyChance: 0.07,
      sourChance: 0.06,
      /* the Glutathione */
      boonChance: 0.032, boonGap: 10,
      /* from 14 a stove can light its left ring too (WARN.late) */
      lateScore: 14
    }
  };

  var COUNTER = {
    id: 'counter',
    name: 'THE COUNTER',
    code: '4-2',
    unlock: { room: 'kitchen', level: 'island', score: 20 },
    blurb: ['EVERY MACHINE IS PLUGGED IN.', 'THE KNIVES ARE OUT.'],
    art: Counter,
    tune: {
      /* the Ceiling's pace: every machine's move is telegraphed, so the
         speed does not have to be what is hard */
      speedStart: 118, speedMax: 180, speedRamp: 0.86,
      /* 81 at the least, never 80, under a killing lid */
      gapStart: 104, gapMin: 81, gapRamp: 0.31,
      /* 182: the microwave's sparks and the espresso's plume want about
         140px between two caps */
      spacingStart: 226, spacingMin: 182, spacingRamp: 0.45,
      gapDrift: 54,
      /* THE MACHINES, in the spike slot: one at most a bay, from 6, about
         one bay in 3.6 at first and one in 1.7 by the end. js/counter.js
         decides which (a new one first, then round the six) and ignores the
         lengths, which are published for the record */
      spikeScore: 6, spikeChance: 0.28, spikeChanceMax: 0.60,
      spikeCeilMin: 1, spikeCeilMax: 1, spikeFloorMin: 1, spikeFloorMax: 1,
      /* KNIVES from 4, a shade denser than the Table's silverware, and let
         go further right so they come down through the space in front of
         him: at the usual 104..200 they landed ahead and did 4% of hits */
      dropScore: 4,
      dropEvery: 1.8, dropEveryMin: 0.9, dropEveryRamp: 0.03,
      dropAheadMin: 140, dropAheadMax: 250,
      dropFallMin: 4, dropFallMax: 30,
      /* the Tabasco and the mixer heads; no sour, no gold (the gold bean is
         for crows only, js/counter.js GOLD_GIFT) */
      spicyChance: 0.065, whirlChance: 0.055,
      boonChance: 0.032, boonGap: 10,
      /* Somebody is popping in a microwave once a run, between the
         fourteenth plank spawned and the twenty-fourth: past the first few
         machines, and before most runs end. Who it is is the roster's
         business (Doodads.meetable); how is js/counter.js's makeMeet. */
      meetAt: 14, meetSpan: 10
    }
  };

  var FRIDGE = {
    id: 'fridge',
    name: 'THE FRIDGE',
    code: '4-3',
    unlock: { room: 'kitchen', level: 'counter', score: 20 },
    blurb: ['THE DOOR SWUNG SHUT.', 'IT IS VERY COLD IN HERE.'],
    art: Fridge,
    tune: {
      /* a step on the Counter's pace and no more: the ice and the mist are
         what is harder in here, not the speed */
      speedStart: 118, speedMax: 182, speedRamp: 0.86,
      /* 82, the killing lid's floor, and no lower: a frozen beat is 30px */
      gapStart: 104, gapMin: 82, gapRamp: 0.30,
      /* 184, so three stacks passed frozen are still a second apart at
         speedMax */
      spacingStart: 226, spacingMin: 184, spacingRamp: 0.44,
      /* 52: a frozen doodad changes height slowly */
      gapDrift: 52,
      /* NO SPIKES: the eggs, the mist and the ice are this bay */
      spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,
      /* FROZEN EGGS from 5. js/fridge.js lets them fall at 150, so they are
         born 120..230 in and cross his column in the air: at the usual 104..200
         and a heavier fall only two a minute came within 22px of him, and the
         eggs were scenery */
      dropScore: 5,
      dropEvery: 2.2, dropEveryMin: 1.0, dropEveryRamp: 0.03,
      dropAheadMin: 120, dropAheadMax: 230,
      dropFallMin: 4, dropFallMax: 30,
      /* the kimchi a shade common, because the heat is also the counter to
         the cold; and NO goldChance - the beef patty is the art's own roll */
      spicyChance: 0.065, sourChance: 0.07,
      boonChance: 0.034, boonGap: 10,
      /* banners at 5 (eggs), 8 (the mist, from the art) and 12: the cold
         snap, run by the art's own clock from here */
      lateScore: 12,
      /* THE ICE: how many pillars a freeze holds him for (the owner's three) */
      iceFor: 3
    }
  };

  var CABINETS = {
    id: 'cabinets',
    name: 'THE CABINETS',
    code: '4-4',
    unlock: { room: 'kitchen', level: 'fridge', score: 20 },
    blurb: ['BEHIND THE GLASS DOORS.', 'MIND THE GOOD MUGS.'],
    art: Cabinets,
    tune: {
      /* a hair over the Fridge's pace, at full speed by about 66 s: the
         let-go and the lid are the difficulty, not the speed */
      speedStart: 120, speedMax: 186, speedRamp: 1.0,
      /* 82 under a killing lid and never lower; a let-go moves a gap,
         never shrinks it */
      gapStart: 104, gapMin: 82, gapRamp: 0.32,
      /* 184 at speedMax; not reached inside a minute */
      spacingStart: 226, spacingMin: 184, spacingRamp: 0.44,
      /* the Counter's: the climb after a let-go is the art's, the drift
         between gaps is the engine's */
      gapDrift: 54,
      /* NO SPIKES: the let-go is this bay, on the art's own clock from 6 */
      spikeScore: 1e9, spikeChance: 0, spikeChanceMax: 0,
      /* GLASSES from 4. js/cabinets.js lets them fall at 190, so they
         cross his column in the air: at 300 they landed in front of him */
      dropScore: 4,
      dropEvery: 2.0, dropEveryMin: 0.85, dropEveryRamp: 0.03,
      dropAheadMin: 120, dropAheadMax: 230,
      dropFallMin: 4, dropFallMax: 30,
      /* the Verve, the pineapple glass and the origami fox; NO goldChance -
         the wood robot is the crows' only */
      spicyChance: 0.05, sourChance: 0.05, whirlChance: 0.036,
      /* the Smiski, about once in 45 stacks */
      boonChance: 0.028, boonGap: 10,
      /* from 14 any stack may let go, tall ones too and more often; from
         24 (the art's DOUBLE_AT) two in a row. The banners are the art's
         own (letgo, anyNow, twice): there is no WARN.late, so the engine
         says nothing at 14 before a late let-go has happened */
      lateScore: 14
    }
  };

  var DISHWASHER = {
    id: 'dishwasher',
    name: 'THE DISHWASHER',
    code: '4-5',
    unlock: { room: 'kitchen', level: 'cabinets', score: 20 },
    blurb: ['THE DOOR IS SHUT.', 'THE CYCLE HAS STARTED.'],
    art: Dishwasher,
    tune: {
      /* a hair over the Fridge's pace, ramping faster, so the HEAVY RINSE
         (about 55 s in) is flown at about 170 */
      speedStart: 118, speedMax: 184, speedRamp: 0.95,
      /* 82, the killing lid's floor, reached a minute in. gapStart is the
         touchiest number in the bay: 100 gave 16.2 hits a minute */
      gapStart: 104, gapMin: 82, gapRamp: 0.37,
      /* 184: the 104px lower spray arm fits the free span with 14px to
         each cap */
      spacingStart: 226, spacingMin: 184, spacingRamp: 0.44,
      gapDrift: 52,
      /* THE SPRAY ARMS ride the spike slot from when the pump primes (3);
         the art refuses the bay after one, so a station in about 43% of
         bays */
      spikeScore: 3, spikeChance: 0.9, spikeChanceMax: 0.9,
      spikeCeilMin: 1, spikeCeilMax: 1, spikeFloorMin: 1, spikeFloorMax: 1,
      /* loose cutlery from 4; from the first WASH the flying dishes share
         this one stream */
      dropScore: 4,
      dropEvery: 1.6, dropEveryMin: 0.85, dropEveryRamp: 0.035,
      dropAheadMin: 120, dropAheadMax: 230,
      dropFallMin: 4, dropFallMax: 30,
      /* all four gifts - the hot sauce, the lime, the beater, and the
         SPOTLESS GLASS as the art's own gold roll - each under the TV's
         0.045 because this stream runs about 35% faster */
      spicyChance: 0.035, sourChance: 0.035, whirlChance: 0.035,
      /* the TABLET, about once in forty stacks */
      boonChance: 0.024, boonGap: 12
      /* no lateScore: the program (PRE-RINSE .. CLEAN, then HEAVY, then
         POTS+PANS) is this bay's ladder, on the art's own clock */
    }
  };

  /* ------------------------------------------------------------------
     ROOMS 5, 6 AND 7 (2026-11-13): HALL + BATH, THE JUNGLE and THE LAB, built
     together on the owner's "surprise me". The house bends SPACE (the entry,
     the hall, the closet and the bathroom), then keeps TIME (the second
     bedroom), then turns into COLOUR (the toy room under its LED strip), and
     then there is nothing left to bend and you fall out of it, into the Land
     of the Lost - and under that, the Hum, which is not a level at all but a
     warp (js/hum.js), the Whiteboard -> Chalkboard grammar.

     Each bay's TUNE lives with its art while the rooms are being built (the
     bay file exports it); every number in it says why it is what it is. */

  var BENCH_BAY = {
    id: 'bench',
    name: 'THE BENCH',
    code: '5-1',
    /* no `unlock` of its own: the room's gate is this bay's price */
    blurb: ['SOMEBODY JUST GOT HOME.', 'THE MIRROR SAW IT COMING.'],
    art: Bench,
    tune: Bench.TUNE
  };

  var COATRACK_BAY = {
    id: 'coatrack',
    name: 'THE COAT RACK',
    code: '5-2',
    unlock: { room: 'hallbath', level: 'bench', score: 30 },
    blurb: ['THE COATS ARE SOFT.', 'THE HOOKS ARE NOT.'],
    art: CoatRack,
    tune: CoatRack.TUNE
  };

  var HALLWAY_BAY = {
    id: 'hallway',
    name: 'THE HALLWAY',
    code: '5-3',
    unlock: { room: 'hallbath', level: 'coatrack', score: 30 },
    blurb: ['IT IS A SHORT HALLWAY.', 'IT HAS BEEN A WHILE.'],
    art: Hallway,
    tune: Hallway.TUNE
  };

  var HALLCLOSET_BAY = {
    id: 'hallcloset',
    name: 'THE HALL CLOSET',
    code: '5-4',
    unlock: { room: 'hallbath', level: 'hallway', score: 30 },
    blurb: ['DO NOT OPEN THIS DOOR.', 'OH. YOU OPENED IT.'],
    art: HallCloset,
    tune: HallCloset.TUNE
  };

  var BATHROOM_BAY = {
    id: 'bathroom',
    name: 'THE BATHROOM',
    code: '5-5',
    unlock: { room: 'hallbath', level: 'hallcloset', score: 30 },
    blurb: ['SOMEBODY LEFT A TAP ON.', 'ALL OF THE TAPS, IN FACT.'],
    art: Bathroom,
    tune: Bathroom.TUNE
  };

  var BOOKSHELF_BAY = {
    id: 'bookshelf',
    name: 'THE BOOKSHELF',
    code: '6-1',
    /* no `unlock` of its own: the room's gate is this bay's price */
    blurb: ['THE GLOBE TURNS THE WORLD.', 'THE HOURGLASS DISAGREES.'],
    art: Bookshelf,
    tune: Bookshelf.TUNE
  };

  var CORNER_BAY = {
    id: 'corner',
    name: 'THE CORNER',
    code: '6-2',
    unlock: { room: 'jungle', level: 'bookshelf', score: 30 },
    blurb: ['THE PLANTS ARE FAKE.', 'THE GROWING IS REAL.'],
    art: Corner,
    tune: Corner.TUNE
  };

  var KEYBOARD_BAY = {
    id: 'keyboard',
    name: 'THE KEYBOARD',
    code: '6-3',
    unlock: { room: 'jungle', level: 'corner', score: 30 },
    blurb: ['THE GAPS ARE THE TUNE.', 'TRY NOT TO HIT A FLAT.'],
    art: Piano,
    tune: Piano.TUNE
  };

  var LECTERN_BAY = {
    id: 'lectern',
    name: 'THE LECTERN',
    code: '6-4',
    unlock: { room: 'jungle', level: 'keyboard', score: 30 },
    blurb: ['FOR EVERY FLAP, AN EQUAL', 'AND OPPOSITE CLACK.'],
    art: Lectern,
    tune: Lectern.TUNE
  };

  var CLOSET_BAY = {
    id: 'closet',
    name: 'THE CLOSET',
    code: '6-5',
    unlock: { room: 'jungle', level: 'lectern', score: 30 },
    blurb: ['SHIRTS, HANGERS, BOXES.', 'AND YES, A SKELETON.'],
    art: Closet,
    tune: Closet.TUNE
  };

  var TOYDESK_BAY = {
    id: 'toydesk',
    name: 'THE TOY DESK',
    code: '7-1',
    /* no `unlock` of its own: the room's gate is this bay's price */
    blurb: ['WHATEVER IS THE COLOUR OF', 'THE LIGHT IS NOT THERE.'],
    art: ToyDesk,
    tune: ToyDesk.TUNE
  };

  var DEN_BAY = {
    id: 'den',
    name: 'THE DEN',
    code: '7-2',
    unlock: { room: 'lab', level: 'toydesk', score: 30 },
    blurb: ['MARBLES HAVE RIGHT OF WAY.', 'LOOK BOTH WAYS. THEN UP.'],
    art: Den,
    tune: Den.TUNE
  };

  var BED_BAY = {
    id: 'bed',
    name: 'THE BED',
    code: '7-3',
    unlock: { room: 'lab', level: 'den', score: 30 },
    blurb: ['THE BED BOUNCES BACK.', 'SO DOES EVERYONE ON IT.'],
    art: Bed,
    tune: Bed.TUNE
  };

  var BRICKCITY_BAY = {
    id: 'brickcity',
    name: 'THE BRICK CITY',
    code: '7-4',
    unlock: { room: 'lab', level: 'bed', score: 30 },
    blurb: ['THE CITY BUILDS ITSELF.', 'YOU CARRY THE BRICKS.'],
    art: BrickCity,
    tune: BrickCity.TUNE
  };

  var LOST_BAY = {
    id: 'lost',
    name: 'THE LAND OF THE LOST',
    code: '7-5',
    unlock: { room: 'lab', level: 'brickcity', score: 30 },
    blurb: ['WHERE THE OTHER SOCK WENT.', 'DOWN IS A MATTER OF TIME.'],
    art: Lost,
    tune: Lost.TUNE
  };

  /* TWO THINGS THE OWNER ASKED OF THESE THREE ROOMS after he had played them
     (2026-11-21), and both are DATA on the room and never a check on a name.

     THIRTY, NOT TWENTY. "We are now in a later stage of the game": every
     bay in here opens at 30 on the bay before it, and so do the Jungle's
     and the Lab's own doors. HALL + BATH's door is the one exception and it
     is his: the Dishwasher still opens it at 20, because that price is paid
     in the Kitchen, which is the earlier stage.

     `giftGlow: true` - A GIFT GLOWS, AND A HAZARD NEVER DOES. That has been
     the house's rule since the Coop, and his first note on this batch was
     that gifts and lethal drops were hard to tell apart in it. In a room
     that carries this flag the engine lays the older bays' own light behind
     every power-up drop, one look for each kind (scene_play.js, THE GIFT
     GLOW), so the bays in here draw no halo of their own and the rule is
     kept in one place. The Hum is inside the Lost's room and is lit with
     it. The four older rooms do not carry the flag: their bays light their
     own gifts, as they always have. */
  var HALLBATH = {
    id: 'hallbath', name: 'HALL + BATH',
    unlock: { room: 'kitchen', level: 'dishwasher', score: 20 },
    giftGlow: true,
    levels: [BENCH_BAY, COATRACK_BAY, HALLWAY_BAY, HALLCLOSET_BAY, BATHROOM_BAY],
    startLevel: 0
  };

  var JUNGLE = {
    id: 'jungle', name: 'THE JUNGLE',
    unlock: { room: 'hallbath', level: 'bathroom', score: 30 },
    giftGlow: true,
    levels: [BOOKSHELF_BAY, CORNER_BAY, KEYBOARD_BAY, LECTERN_BAY, CLOSET_BAY],
    startLevel: 0
  };

  var LAB = {
    id: 'lab', name: 'THE LAB',
    unlock: { room: 'jungle', level: 'closet', score: 30 },
    giftGlow: true,
    levels: [TOYDESK_BAY, DEN_BAY, BED_BAY, BRICKCITY_BAY, LOST_BAY],
    startLevel: 0
  };

  var LOCKED_LEVEL = { id: 'locked', name: '? ? ?', code: '', locked: true,
                       blurb: ['SOMETHING IS BEING BUILT', 'OUT HERE. NOT YET.'] };

  /* What a shut room hands the carousel instead of its own bays. THREE of
     them, not four: the number of cards behind a door must not be readable
     off the front of it, and three is what every placeholder has always
     shown. Frozen once, because it is handed out on every frame the level
     select draws. */
  var LOCKED_THREE = [LOCKED_LEVEL, LOCKED_LEVEL, LOCKED_LEVEL];

  var BACKYARD = {
    id: 'backyard', name: 'BACKYARD', locked: false,
    levels: [COOP, GARDEN, DECK, CANOPY, CONSTRUCTION],
    /* startLevel is THE COOP, not the middle of the row: the carousel
       defaults to the middle of whatever it is given, which with five bays
       would open the room on a level nobody has earned yet. */
    startLevel: 0
  };

  var LIVINGROOM = {
    id: 'livingroom', name: 'LIVING ROOM',
    /* A room earned, not built-later: the same shape a level's gate has,
       resolved by the same reachedOn(). THE DESK carries no gate of its own
       because this IS its price - the room and its first bay open on one
       plank, and two fields that have to agree would one day not. */
    unlock: { room: 'backyard', level: 'construction', score: 20 },
    levels: [DESK, COUCH, MANTLE, WHITEBOARD, FORT],
    /* opens on THE DESK, as the Backyard opens on THE COOP */
    startLevel: 0
  };

  var DININGROOM = {
    id: 'diningroom', name: 'DINING ROOM',
    /* the Living Room's last bay is its key, as the Construction Zone is
       the Living Room's, and the room and THE TABLE open on one plank */
    unlock: { room: 'livingroom', level: 'fort', score: 20 },
    levels: [TABLE, FLOOR_BAY, BAR_BAY, CEILING_BAY, TV_BAY],
    startLevel: 0
  };

  var KITCHEN = {
    id: 'kitchen', name: 'KITCHEN',
    /* THE TV is the Dining Room's last bay and so its key, and the room and
       THE ISLAND open on one plank, as every room has */
    unlock: { room: 'diningroom', level: 'tv', score: 20 },
    levels: [ISLAND, COUNTER, FRIDGE, CABINETS, DISHWASHER],
    startLevel: 0
  };

  var ROOMS = [
    BACKYARD,
    LIVINGROOM,
    DININGROOM,
    KITCHEN,
    HALLBATH,
    JUNGLE,
    LAB,
    { id: 'locked-b', name: '? ? ?', locked: true, levels: LOCKED_THREE }
  ];

  /* ------------------------------------------------------------ unlocks

     A level opens on the score the player reached ON ANOTHER LEVEL, which
     is a different question from the doodads' "best anywhere", so it needs
     its own number per room+level.

     It is banked in its own save key rather than read back out of the score
     tables, for three reasons. A fresh table is seeded with the doodads'
     house scores (PEP 12), which would hand a new save 12 of the 30 for
     free. Scores.erase() - X on the High Scores screen - rewrites a table
     back to those house scores, and losing a level you had earned would be
     indefensible. And Scores.table() WRITES a table the first time it is
     read, so merely asking whether the Garden is open would quietly
     materialise a score table for a level nobody can reach yet.

     Personal bests are the player's own runs and survive an erase, so they
     are what an existing save is seeded from, once.                     */

  var reachedCache = {};

  function reachedKey(room, level) { return 'reached.' + room.id + '.' + level.id; }

  function reachedOn(room, level) {
    var k = reachedKey(room, level);
    if (reachedCache[k] !== undefined) return reachedCache[k];
    var v = Save.get(k, null);
    if (typeof v !== 'number') {
      v = 0;
      Doodads.list.forEach(function (d) {
        var pb = Scores.personalBest(room, level, d.id);
        if (pb > v) v = pb;
      });
      Save.set(k, v);
    }
    reachedCache[k] = v;
    return v;
  }

  /* Bank a run's score, and report everything it just opened.

     Asks what the jump CROSSED, not what it landed on: the spicy power-up
     scores +2 and the gold +5, either of which can step straight over a
     threshold.

     Returns a list of { kind: 'room' | 'level', it: object }, ROOMS FIRST.
     A score can open a room and a bay in the same instant - 20 in the
     Construction Zone opens the Living Room, and THE DESK comes with it -
     and the room is the bigger news, so it goes to the front of the banner
     queue. The shape is tagged rather than two lists because PlayScene's
     queue already carries ('level', lv) and ('doodad', d) pairs and knew
     how to announce a third kind the moment there was one. */
  function noteScore(room, level, score) {
    var before = reachedOn(room, level);
    if (score <= before) return [];
    var k = reachedKey(room, level);
    reachedCache[k] = score;
    Save.set(k, score);
    var out = [], seen = [];
    /* the rooms this score just unlocked */
    ROOMS.forEach(function (r) {
      var u = r.unlock;
      if (!u || u.room !== room.id || u.level !== level.id) return;
      if (u.score > before && u.score <= score) out.push({ kind: 'room', it: r });
    });
    /* then the bays, exactly as before */
    ROOMS.forEach(function (r) {
      r.levels.forEach(function (lv) {
        var u = lv.unlock;
        if (!u || u.room !== room.id || u.level !== level.id) return;
        if (u.score > before && u.score <= score && seen.indexOf(lv) < 0) {
          seen.push(lv);
          out.push({ kind: 'level', it: lv });
        }
      });
    });
    return out;
  }

  function roomById(id) {
    for (var i = 0; i < ROOMS.length; i++) if (ROOMS[i].id === id) return ROOMS[i];
    return null;
  }
  function levelById(room, id) {
    if (!room) return null;
    for (var i = 0; i < room.levels.length; i++) if (room.levels[i].id === id) return room.levels[i];
    return null;
  }

  /* which room a level belongs to. Private: nothing outside needs it, and
     every caller that thinks it does wants levelsOf() or roomOpen(). */
  function roomOf(level) {
    for (var i = 0; i < ROOMS.length; i++) {
      if (ROOMS[i].levels.indexOf(level) >= 0) return ROOMS[i];
    }
    return null;
  }

  /* ------------------------------------------------------------- rooms

     A room has the same two states a level has, and the same two fields
     say which: `locked` is NEVER BUILT - the one remaining placeholder -
     and `unlock` is built but not yet earned. One field, one source of
     truth: a room with an unlock it has not met is SECRET, and secret
     means the player can deduce nothing at all from the level select.

     IMP11 opens it along with everything else, because a passkey that
     opened every doodad and every level but left a room shut would be a
     passkey with an exception nobody could guess. */
  function roomOpen(room) {
    if (!room || room.locked) return false;
    if (!room.unlock) return true;
    if (Doodads.masterKey()) return true;
    return gateMet(room);
  }

  /* HAS THIS ROOM'S OWN PRICE ACTUALLY BEEN PAID? roomOpen() minus the
     passkey line, the way Doodads.meets() is isUnlocked() minus it, and for
     the same caller: VOYAGER is a record of a door the player opened, and
     IMP11 opens every door without anybody flying anywhere.

     It lives here rather than in js/achievements.js, which had its own copy
     along with private roomById and levelById of its own that shadowed
     these two - and whose levelById had quietly grown an extra guard, so
     the copies would have answered differently the first time a room was
     written without a `levels` array. One gate, one place, next to the
     generous version so the two can be read together.

     It differs from roomOpen on one more point, deliberately: an unlock
     naming a room or a level that cannot be resolved is FALSE here where
     roomOpen returns true. roomOpen is being generous about a door - better
     open than permanently shut on a typo - and a badge has to be the other
     way round, because a typo must not hand out something nobody earned. */
  function gateMet(room) {
    if (!room || !room.unlock) return !!room && !room.locked;
    var r = roomById(room.unlock.room);
    var lv = levelById(r, room.unlock.level);
    if (!r || !lv) return false;
    return reachedOn(r, lv) >= room.unlock.score;
  }

  /* What the level select may SHOW of a room. An open room hands over its
     real bays; a shut one hands over three placeholders, which is the whole
     of the secrecy - drawCard is never passed a Living Room level while the
     door is shut, so it cannot draw a cover, a name, a code, a high score
     or a price even by accident. */
  function levelsOf(room) {
    return roomOpen(room) ? room.levels : LOCKED_THREE;
  }

  /* `locked` means never built. `unlock` means built but not yet earned.
     And a bay in a shut room is shut whatever its own field says - THE DESK
     has no `unlock` of its own precisely because the room carries it. */
  function isUnlocked(level) {
    if (!level || level.locked) return false;
    var rm = roomOf(level);
    if (rm && !roomOpen(rm)) return false;
    if (!level.unlock) return true;
    if (Doodads.masterKey()) return true;
    var r = roomById(level.unlock.room);
    var lv = levelById(r, level.unlock.level);
    if (!r || !lv) return true;
    return reachedOn(r, lv) >= level.unlock.score;
  }

  /* IS THIS LEVEL SOMEBODY'S KEY?

     A shut room says nothing about itself, so the one clue in the game
     lives on the thing you have to beat rather than on the door: THE
     CONSTRUCTION ZONE's own card says SCORE 20 HERE / OPENS ? ? ?, and
     `? ? ?` is the same glyph as the plate to the right of the Backyard.
     That is the one connection the player is allowed to make, and it
     vanishes the frame the room opens.

     Returns the first room still shut whose gate names this level, as
     { score, have, room }, or null. */
  function keyFor(level) {
    if (!level) return null;
    var rm = roomOf(level);
    if (!rm) return null;
    for (var i = 0; i < ROOMS.length; i++) {
      var r = ROOMS[i], u = r.unlock;
      if (!u || u.room !== rm.id || u.level !== level.id) continue;
      if (roomOpen(r)) continue;
      return { score: u.score, have: reachedOn(rm, level), room: r };
    }
    return null;
  }

  /* What a locked-but-earnable level costs, for the level select card.
     The levels are a chain now - the Canopy is bought with a score in the
     Deck, which is itself bought with a score in the Garden - so `name` is
     regularly a level the player has not opened either. That still reads:
     the card says SCORE 25 IN THE DECK, and THE DECK is the card directly
     to its left saying what IT costs. `have` is 0 until the level in
     question has been played, which is the honest answer to "how close am
     I", and reachedOn writes no score table to find it out. */
  function requirement(level) {
    if (!level || !level.unlock) return null;
    var r = roomById(level.unlock.room);
    var lv = levelById(r, level.unlock.level);
    return { score: level.unlock.score, level: lv,
             have: (r && lv) ? reachedOn(r, lv) : 0,
             name: lv ? lv.name : '? ? ?' };
  }

  function refresh() { reachedCache = {}; }

  function playable() {
    var out = [];
    ROOMS.forEach(function (room, ri) {
      if (room.locked) return;
      room.levels.forEach(function (lv, li) {
        if (!lv.locked) out.push({ room: room, level: lv, roomIndex: ri, levelIndex: li });
      });
    });
    return out;
  }

  function shown() {
    return playable().filter(function (e) { return roomOpen(e.room); });
  }

  /* bake every built level's tiles once at boot */
  function buildArt() {
    var done = [];
    ROOMS.forEach(function (room) {
      room.levels.forEach(function (lv) {
        if (!lv.art || done.indexOf(lv.art) >= 0) return;
        done.push(lv.art);
        lv.art.build();
      });
    });
  }

  return {
    rooms: ROOMS,
    /* the BACKYARD, which is now the first room in the list rather than
       the middle one: the left-hand placeholder has gone */
    startRoom: 0,
    coop: COOP,
    garden: GARDEN,
    deck: DECK,
    canopy: CANOPY,
    construction: CONSTRUCTION,
    livingroom: LIVINGROOM,
    desk: DESK,
    couch: COUCH,
    mantle: MANTLE,
    whiteboard: WHITEBOARD,
    fort: FORT,
    diningroom: DININGROOM,
    table: TABLE,
    floor: FLOOR_BAY,
    bar: BAR_BAY,
    ceiling: CEILING_BAY,
    tv: TV_BAY,
    kitchen: KITCHEN,
    island: ISLAND,
    counter: COUNTER,
    fridge: FRIDGE,
    cabinets: CABINETS,
    dishwasher: DISHWASHER,
    hallbath: HALLBATH,
    bench: BENCH_BAY,
    coatrack: COATRACK_BAY,
    hallway: HALLWAY_BAY,
    hallcloset: HALLCLOSET_BAY,
    bathroom: BATHROOM_BAY,
    jungle: JUNGLE,
    bookshelf: BOOKSHELF_BAY,
    corner: CORNER_BAY,
    keyboard: KEYBOARD_BAY,
    lectern: LECTERN_BAY,
    closet: CLOSET_BAY,
    lab: LAB,
    toydesk: TOYDESK_BAY,
    den: DEN_BAY,
    bed: BED_BAY,
    brickcity: BRICKCITY_BAY,
    lost: LOST_BAY,
    reachedOn: reachedOn, noteScore: noteScore,
    roomOpen: roomOpen, gateMet: gateMet, roomById: roomById,
    levelsOf: levelsOf, keyFor: keyFor,
    isUnlocked: isUnlocked, requirement: requirement, refresh: refresh,
    buildArt: buildArt,
    /* Every level that is BUILT, in menu order - deliberately not filtered
       by whether it has been earned. Doodads.bestReached() seeds itself by
       walking this list, and gating it on isUnlocked would send it back
       through Doodads for the passkey and loop. Callers that want only the
       earned ones filter with Levels.isUnlocked themselves. */
    playable: playable,
    /* Every level the player is allowed to KNOW ABOUT: playable() minus
       the bays behind a shut door. The High Scores screen pages through
       this rather than through playable(), for two reasons - a table for a
       level nobody has heard of is a spoiler, and Scores.table() WRITES a
       table the first time it is read, so merely paging past THE DESK
       would materialise 'scores.livingroom.desk' in the save file and the
       secret would be sitting in localStorage. */
    shown: shown
  };
})();
