/* ------------------------------------------------------------------
   Land of Doodads - gameplay
   Flappy rules with room to manoeuvre: gravity plus a fixed impulse
   that only fires on a fresh key press, and left/right nudging inside
   the moving screen. The level never ends, it just gets meaner.
------------------------------------------------------------------ */
'use strict';

var PlayScene = (function () {

  /* The level's art module (js/coop.js, js/garden.js, ...) and the two
     numbers that define its playfield. Bound in enter(), because a second
     level can have a different ceiling and floor - these used to be read
     off the Coop once at load, which quietly made the Coop the only level
     this scene could ever run. FX is its neutral effect palette: PlayScene
     never reads a level's own pigment names. */
  var art = null, FX = null;
  var CEIL = 0, FLOOR = 0;

  /* Whether the ceiling ENDS THE RUN or merely stops the doodad. The
     Backyard's rafters are solid but survivable; every Living Room level
     publishes CEIL_KILLS and in there the lid is the floor upside down.
     Bound off the art in enter(), like CEIL and FLOOR, so the rule is a
     field on the level and never a check on its name - and so the five
     Backyard levels come out bit for bit the same, because !!undefined is
     false. `ceilHit` is set by updatePlayer and spent by collide(): a flag
     rather than a second test, so float error in CEIL + hr - hr can never
     lose a death the player has already seen happen. */
  var CEIL_KILLS = false;
  var ceilHit = false;

  /* EIGHT THINGS A BAY MAY ASK OF THE ENGINE, added 2026-11-13 for rooms 5
     to 7 (the Hall and Bath, the Jungle, the Lab) and every one of them
     OPT-IN: a level that publishes none of the fields and writes none of
     the keys gets the engine it had, to the float and to the dice roll.
     They are fields and never a check on a level's name, the CEIL_KILLS
     rule. Each has its own paragraph where it is read:

       E1  run.ledger.phys   the doodad's own physics      (physK, by down())
       E2  run.ledger.pace   the world's clock             (tempo)
       E3  art.WRAP          no floor, no lid: a ring      (wrapY, ghostDy)
       E4  ob.pay, payNote   what a plank pays             (moveObstacles)
       E5  run.ledger.hide   do not draw the doodad        (hidden)
       E6  run.flap          a flap was taken this frame   (update)
       E7  art.FLOOR_BOUNCE, ob.soft   soft things         (updatePlayer, collide)
       E8  run.ledger.size   a bigger doodad               (shrink)

     WRAP is bound off the art in enter() like CEIL_KILLS, and !!undefined
     is false. RING is the length of the lane as a ring: the Hallway (5-3)
     has no floor and no lid, and a doodad whose centre leaves one edge by
     a hit radius comes in at the other, so the ring is the lane plus one
     radius at each end - 240 with the usual rows. Full-size HIT_R on
     purpose: the seam is a place in the room and must not move when a
     lime shrinks him. */
  var WRAP = false, RING = 0;
  /* E6: flapPending is raised by flap() and spent by the next play frame,
     which hands it to `run` as flapNow - see the play branch of update(). */
  var flapPending = false, flapNow = false;
  /* E1: which way up he is DRAWN, eased from +1 to -1 and back so a turn
     of gravity turns him over like a card rather than cutting to it. */
  var flipK = 1;
  /* E4: the caption a plank's own pay may ask for (`ob.payNote`), thrown
     where it happened like NERVE's and for the same reason. */
  var payNote = null, payNoteT = 0, payNoteX = 0, payNoteY = 0;

  /* AND FOUR MORE, added 2026-11-21 after the owner had played rooms 5 to 7
     and sent his notes. The same rule as the eight above: every one is a
     FIELD - on the room, on the art, on the tune - and never a check on a
     name, and a bay that publishes none of them gets the engine it had, to
     the float and to the dice roll.

       E9   room.giftGlow     a gift glows, here too        (THE GIFT GLOW)
       E10  art.groundAt      a floor with a shape          (groundAt, ground)
       E11  art.WRAP_PLAYER   a ring for things, not him    (enter)
       E12  tune.warpAgain, warpMax   the hole, again       (endWarp)

     GIFT_GLOW is bound off the ROOM in enter() (levels.js says which rooms
     carry it), so a warp's stay - the Hum, which is inside the Lost's room
     - is lit with the bay that led to it.
     feetY is E10's: where a trotting doodad's feet were when the last frame
     ended, which is how a kerb he can step up is told from a wall he has
     walked into. warpVisits is E12's: the stays this run has begun. */
  var GIFT_GLOW = false;
  var feetY = -Infinity;
  var warpVisits = 0;

  var GRAVITY   = 1180;
  var FLAP      = -338;
  var MAX_FALL  = 545;
  var MOVE_SPD  = 116;
  var MOVE_ACC  = 880;
  var X_MIN     = 32, X_MAX = 304, X_START = 116;
  /* a bop's rebound, as a fraction of his own flap - see bop() */
  var BOP_LIFT  = 0.72;
  var BODY_R    = 13;          /* drawn body radius */
  var HIT_R     = 11;          /* forgiving hitbox  */

  /* one spicy egg buys this much heat: the coop runs faster and every
     plank is worth double. flying through an ordinary egg while it lasts
     cooks the egg instead of ending the run - without that the reward
     would just be a harder way to die. */
  /* The succulent: a rare pot on the ground that buys one mistake back.
     Its colours are the plant's, not the room's, so a life reads the same
     whichever level ever grows one. */
  var LIVES_MAX  = 2;
  var SAVE_GRACE = 1.7;        /* invulnerable seconds after a save         */
  var SAVE_AHEAD = 82, SAVE_BEHIND = 56;   /* px of world cleared around it  */
  var BOON_BONUS = 3;          /* points instead, when the pot is full       */
  var LIFE_LEAF  = '#5fae9a', LIFE_PALE = '#93d8bd', LIFE_TIP = '#e08a9a';

  /* Gerald's HUNGER. Power-ups inside his reach come to him; hazards do
     not, because a magnet that drags danger into you is a curse rather
     than a gift. The reach is per-doodad data (`pull`), not a check on
     his name, so the next ability can be another field rather than
     another branch. */
  var PULL_MIN = 34, PULL_MAX = 330;   /* px/sec at the rim, and up close */
  var PULL_EAT = 26;                   /* inside this he is mid-swallow   */

  var SPICY_TIME  = 6.5;
  var SPICY_SPEED = 1.55;
  var SPICY_MULT  = 2;

  /* The gold can: the only thing in the game that is worth points for being
     CAUGHT rather than flown past. Flat, like the succulent's consolation
     bonus - the heat doubles what you thread, not what you are handed. */
  var GOLD_BONUS = 5;

  /* The lime, on its own axis: size. No speed, no multiplier, no smashing
     through anything - the whole of the effect is a smaller doodad, which
     buys timing room instead of taking the danger away. Its colours live
     here for the same reason the succulent's do (LIFE_LEAF above): a lime
     reads the same on any level that ever grows one, and a level's neutral
     effect palette has no green in it at all.
     SOUR_SHRINK 0.62 takes the hitbox from 22px across to 14 and the drawn
     body from 13 to 8; in the tightest gap a level allows that roughly
     doubles the room to time a flap in. 0.55 to 0.70 is the useful range.
     Those figures are for a standard doodad; one with a `size` of its own
     starts below them and the lime takes the same fraction off whatever he
     is - see shrink(). */
  var SOUR_TIME   = 7.0;
  var SOUR_SHRINK = 0.62;
  var SOUR_HI = '#d6ff7a', SOUR_MID = '#8fd44a', SOUR_DARK = '#3f7a2a';
  /* the same two greens again, as gradient stops want them. FX carries its
     glow colours in this form for the same reason: a radial gradient needs
     the components, a fillRect needs the hex, and neither converts cheaply
     in a draw loop. */
  var SOUR_GLOW = '214,255,122', SOUR_GLOW_EDGE = '143,212,74';

  /* SPIN, the third timed power-up, and the first that changes what a
     pillar IS rather than how big the doodad is or how fast the room
     runs. The owner's words: it "causes the player to rapidly spin
     clockwise in the air; this does not affect flight dynamics, but
     causes the player to bounce off of pillars, creating sparks off
     them". So the whole of it is two things. A DRAW - the sprite turns
     at WHIRL_RATE, which is an angle added in drawChars and never seen
     by gravity, the flap, the hitbox or anything that measures the
     doodad. And a RULE in collide(): while it runs, a pillar - or any
     obstacle that carries `ob.deflect` - shoves him off instead of
     ending the run (deflect(), below). Everything else that kills still
     kills: "drops, lethal ground/ceiling, etc will still end the
     player", so the floor, a killing lid and every falling thing are
     untouched by it.

     6.0 seconds, against the heat's 6.5 and the lime's 7: a power-up
     that turns the most common way to die into a bounce is the
     strongest of the three, so it is the shortest. 2.6 turns a second
     reads as SPINNING rather than as tumbling - the death tumble is
     0.5 to 0.86 of a turn a second - and stays under the rate where a
     30fps phone draws the sprite in the same three poses every turn.

     Its colours live here for the reason the lime's do: purple reads
     the same on any level that ever sheds one, and the owner named the
     colour ("has purple effects"). */
  var WHIRL_TIME = 6.0;
  var WHIRL_RATE = TAU * 2.6;
  var WHIRL_HI = '#e6b3ff', WHIRL_MID = '#b061f0', WHIRL_DARK = '#5a2a8c';
  var WHIRL_GLOW = '214,160,255', WHIRL_GLOW_EDGE = '150,80,220';
  /* what comes off a pillar when he bounces: hot white and amber, the
     colours of a spark, with the purple of the spin thrown in a third of
     the time so the eye ties the sparks to the power-up and not to a
     hit. */
  var SPARK_HI = '#fff6dc', SPARK_MID = '#ffd27a';

  var state = 'ready';         /* ready | play | dying | dead | entry | paused */
  var t = 0, runTime = 0;
  var scroll = 0, speed = 0;
  var obstacles = [], particles = [], dust = [];
  var spawnCursor = 0, lastGapY = 0;
  var score = 0;
  /* What the run would have scored with nobody's flat rate on it, and the
     number the LEVEL paces itself against. spikesReady(), spawnDrops(), the
     late phase and run.score read THIS and never `score`. It is fed by the
     same five writes as score - zeroed in start(), BOON_BONUS, GOLD_BONUS,
     the art's ledger.pay and the plank - with the plank's `pay` left off. So for every doodad on
     the roster today (none carries `pay`; Donkey Joe did, and the field is
     kept for a later one) the two variables receive identical writes in identical
     order, and are equal at every point either of them can be read - the
     two lines of a pair sit together with no call between them, so no
     reader ever sees them apart; for a doodad with `pay`, `pace` is the
     score the same run would have had under anyone else. The heat's x2 and Cookie's
     tight pass DO go in, because they always did: a hot run has always met
     its spikes sooner, and that is not being changed. Only a permanent flat
     rate is kept out, because a level that armed its hazards off a doubled
     score would bring the drops, the spikes, the late phase and the
     Mantle's controllers at half the distance - a punishment bolted onto
     what the owner asked for as a reward. The high score tables,
     Levels.noteScore, Doodads.noteScore and the achievements all read
     `score`, on purpose: his points are real.

     The proof that the roster is untouched, and it is a proof rather than a
     hope: grepping this file for assignments to `score` finds the zeroing in
     start(), the full pot's 3, the can's 5, the ledger's pay (drainLedger)
     and the plank, and nothing else - five writes, plus this declaration,
     which the one below mirrors. Each of the five has a `pace` write on the
     next line taking the same
     operand, the plank excepted, where the operands are `worth * pay` and
     `worth` and `pay` is 1 for every doodad without the field. Same values,
     same order, and nothing runs between a pair, so after each pair the two
     totals are the same integer and no reader of either can tell them
     apart.

     What the doubled score DOES reach, said out loud so it reads as a
     decision: the score gates in the game are four doodads' unlockAt of
     15, 25, 35 and 50, every room's and bay's `unlock.score` (20, and 30 inside
     rooms 5 to 7 since 2026-11-21), and the two plates
     the badge check below calls THE SCORE-GATED BADGES - HATCHLING and
     PULLET in js/achievements.js, which probe the same
     Doodads.bestReached() the stalls price themselves against and finish at
     Scores.houseTop() + 1, 13 off today's seed, and at 26. No doodad carries
     `pay` today, so no gate arrives early; if one is given it again, the
     two a doubled score could bring early are whichever gates sit above
     the price that bought him.

     AND THE ONE DELIBERATE BREAK IN THE PROOF ABOVE, which gets its own
     paragraph because it is the only place the two totals are written apart.
     A PLANK PASSED UNDER - the dive, js/doodads.js's `dive` field - pays NO
     POINTS and still counts as DISTANCE. `score` is not written at all for
     it, so checkPassed() and checkUnlocks() do not run either; `pace` IS
     written, with the heat's multiplier on it exactly as a threaded plank
     has.

     Why, in the owner's terms: the plank he swam past does not pay, because
     he did not thread it. But the level must not get EASIER for the one
     doodad who can go round a plank - the spikes, the magnets and the late
     phase have to arrive on the plank they arrive on for everybody, and all
     three read `pace`. So for the roster without the field nothing whatever
     changes and the four-writes proof above holds to the integer; for the
     one with it, `pace` runs AHEAD of `score` by exactly the number of
     planks he swam under. A headless test reads that difference as the count
     of dived planks, which is the honest way to see the ability working.

     Note what is NOT in this exception. The planks of a WARP stay pay BOTH,
     through the untouched body below: they are the player's points because
     the owner said so, and they are distance because the stay is that many
     planks of level. Only the dive splits the pair. */
  var pace = 0;
  var board = [];              /* the high score table as it stood when the run began */
  var rank = -1;               /* where this run lands on the table, -1 if it misses */
  var entryPending = false;    /* a qualifying run waiting for its initials */
  var initials = ['A', 'A', 'A'], cursor = 0;
  var savedRow = -1;           /* row just written to the table, for highlighting */
  var pbNew = false;           /* beat this doodad's own best on this level */
  var worldNote = null;        /* this run on everyone's board, filled in as the server answers */
  var target = null, passedName = '', passedTimer = 0;
  var flash = 0, deadTimer = 0, scorePop = 0;
  var menuIndex = 0;
  var dropArmed = false;        /* the rafters have started shedding */
  var warnLines = null;        /* whose heads-up is on screen, from art.WARN */
  var dropTimer = 0, hazardWarn = 0, spicyGap = 0, goldGap = 0, sourGap = 0, whirlGap = 0;
  /* THE NEXT DROP, made SHED_LEAD seconds before it lets go and held off the
     list until then - see spawnDrops. `shedLive` is whether the spawner ran
     its timer this frame, i.e. whether that drop is really on its way.
     SHED_LEAD is one number for everybody: it is when every doodad's next
     drop is decided, and Pepper's star on the lid is lit for exactly that
     long. 0.8..1.3 is the sane band - shorter and the star is gone before
     she can turn toward it, longer and the gift lets go somewhere the star
     was a long time ago in a room that has scrolled on. */
  var nextDrop = null, shedLive = false;
  var SHED_LEAD = 1.1;
  var spicy = 0;               /* seconds of heat left */
  var heat = 0;                /* the same thing eased, for the visuals */
  var spicyFlash = 0, spicyBanner = 0;
  var sour = 0;                /* seconds of lime left */
  var shrivel = 0;             /* the same thing eased - and the ONE number
                                  both the hitbox and the drawn body read */
  var sourFlash = 0, sourBanner = 0;
  var whirl = 0;               /* seconds of spin left */
  var twirl = 0;               /* the same thing eased, for the aura */
  /* Where the spin has got to, in radians, 0..TAU. It is a DRAW and
     nothing else - added to player.angle in drawChars - and it is kept
     apart from player.angle so the tilt that follows the arc goes on
     doing its job underneath it. When the spin runs out it does not stop
     dead: it finishes the turn it is on (see update), so the doodad
     always comes out of it the right way up rather than snapping there. */
  var whirlAngle = 0;
  var whirlFlash = 0, whirlBanner = 0;
  /* the last bounce noise, so a doodad ground along a pillar's face for
     a quarter of a second is a few clanks and not fifteen */
  var clankAt = -1;
  /* Which row each gauge is standing in, 80, 92 or 104. There are rows
     because the Whiteboard is the first bay that sheds two drops, and
     the row is a FIXED PROPERTY of a running power-up rather than
     something recomputed off the others every frame - see freeSlot. */
  var spicySlot = 80, sourSlot = 80, whirlSlot = 80;
  var streaks = [];            /* speed lines, only drawn while hot */
  var squallWarned = false;    /* the SQUALL heads-up, once per run (start() resets) */
  var unlocked = [];           /* doodads this run has earned */
  var unlockBanner = 0;
  var wonLevels = [];          /* levels this run has opened up */
  /* What this run earned off the achievement roster, in the order the badges
     were pinned on. It is kept here for exactly the reason `unlocked` is kept
     rather than being read back off the roster at the end: the results board
     has one line to spend on the best news of the run, and the roster can
     only say what is earned, never what was earned on THIS flight. */
  var runAchv = [];
  /* ONE BADGE SOUND A FRAME. bank() has two call sites that a single pickup
     can reach together: takeGold runs checkUnlocks() - which ends in a
     bank() of its own - and then banks its 'gold' tally, and takeBoon does
     the same on a full pot. The fifth bonus drop whose +5 also carries the
     score past the house high score is an ordinary early-run event, and it
     fired the two-chord badge sound twice over itself and threw forty
     particles from one point. The BANNERS were always right - two badges
     take their turn in the queue - so only the flourish stands down. */
  var bankedFrame = -1;
  /* Rings taken this run. A stun costs no life and leaves no trace in the
     state - that is the whole point of it - so nothing in the engine was
     counting them, and MOSQUITOS is a thing that happens inside one run
     rather than across a save file. So the number lives out here with the
     rest of the run state and is zeroed by start() along with it; see
     runStat for why what gets written down is a high-water mark. */
  var stuns = 0;
  var lives = 0;               /* spare lives in hand */
  var invuln = 0;              /* grace after a save, in seconds */
  var saveFlash = 0, saveBanner = 0;
  var lifePop = 0, boonBanner = 0, boonGap = 0, boonBonus = false;
  /* What the level calls its spare life, and what it comes apart into. Three
     of the five are not succulents at all - a pomegranate off a branch, a
     heart of scrap on a pallet - and announcing those as SUCCULENT names a
     plant from a different level. The Garden's own defaults sit here. */
  var boonName = 'SUCCULENT';
  var spikeArmed = false;
  /* spikeArmed's twin for the things that stand on the floor and act: armed
     once by foesReady() when pace reaches tune.foeScore, which is the moment
     art.WARN.foe is spoken. A level without the key never arms it. */
  var foeArmed = false;
  /* THE FOE WARNING WAITS ITS TURN instead of being dropped. Every other
     arming sentence is spoken only if the slot is free (hazardWarn <= 0) and
     is lost otherwise, and for those that is a measured non-event: their
     scores sit planks apart. The foe sentence is the exception twice over -
     it is the one that names a thing that SHOOTS BACK, and it is asked at a
     bay's birth, where the slot can be full of the drop or spike sentence
     (a test tune of drop 0 / foe 2 lost it three runs out of three) or the
     sentence can be up but hidden behind an unlock banner, which does not
     stop hazardWarn counting down. So it is parked here and spoken on the
     first playing frame where the slot is free AND no banner is covering it
     - after the late sentence, which outranks it, and before the hole's
     hint, which yields to both. Only foesReady() writes it, so a level
     without tune.foeScore never touches it and hears exactly what it heard
     before. Cleared by start(). */
  var pendingWarn = null;
  /* The third armed slot, beside spikeArmed and dropArmed: a level may name
     a score at which it starts doing something WORSE than it has been doing
     (tune.lateScore), and `late` is how the makers find out. No maker may
     make a hazard more lethal than the ones before it without a warning;
     run.late is the licence, and art.WARN.late is the warning. A level
     without the key never sees either. */
  var late = false;
  /* How far along the run is, rebuilt once a frame and handed to every
     maker as its trailing argument. It is the ONLY way an art module learns
     this: a module may cache `scroll` in drawBackdrop to phase an animation,
     the way the Deck keys its misters off the world, but never to decide how
     hard to be. The five Backyard makers declare fewer parameters and ignore
     it entirely.

     `scroll` is in here for a reason worth writing down. A module that
     caches the scroll in drawBackdrop has cached it during RENDER, which is
     a frame behind anything that reads it from update - and the makers run
     in update. The Mantle shipped that mistake and it was not cosmetic:
     collision tested a laser against the previous frame's phase, so for
     1.1% of tested frames the beam you could be killed by and the beam
     drawn on the screen were on opposite sides of the lethal window. A
     maker that needs to know where the world is reads it HERE, from the
     live value, in the same pass that spawned it.

     `score` in here is `pace`, not `score`: the run scored at everybody's
     rate, which is what a maker deciding how hard to be is allowed to
     know. */
  var run = { score: 0, time: 0, late: false, scroll: 0 };
  /* THE BORN QUEUE AND THE LEDGER: how a step that is not allowed to touch
     the list still gets things into it, and how an art module that is not
     allowed to call Audio3 still gets a banner, a noise and a badge out of
     the engine. Both hang off `run` (run.ledger, run.born) and both are the
     SAME two objects for the whole run, reset in start() and nowhere else -
     `run` itself is rebuilt every frame, so anything an art module kept on it
     would be gone by the next one, and the ledger is the one place a level
     may keep per-run state of its own.

     ledger  the art's per-run notebook. Every key in it is the art's own
             business EXCEPT four the engine reads and clears in
             drainLedger(): warn (a key into art.WARN), cry (an Audio3 role),
             shake (an amplitude), deed (an achievement event string). A
             level that never writes them never meets drainLedger doing
             anything at all. A fifth it reads and clears there too:
             pay, a whole number of points the art is handing over for
             something done in its world (a foe bopped), paid exactly the
             way the can's GOLD_BONUS is - score and pace together, and
             the passed and unlock checks after. A sixth, knock: true
             throws the doodad home to X_START in one arc (drainLedger
             says how). And ONE the engine only reads: holdDrops,
             which spawnDrops() honours for as long as it is true - a level
             whose sky should go quiet while something else has the room
             says so here, and the drop timer waits where it was.
     born    obstacles a step asked for this frame. A step walks inside
             moveObstacles' backwards loop, where a push would be stepped
             again by nobody and a splice would double-step a neighbour, so
             it pushes HERE and admitBorn() lets them in once the walk has
             returned. A born thing may carry `cry`, the noise it is born
             with, played through the same rate limit for all of them.
     bopCool seconds during which a thing just bopped is not there to be
             bopped again - see bop().
     prevY   player.y as it stood before this frame's integration: the
             "came down from above" half of a bop.
     cryAt   the last time a born thing made its noise; bopAt's twin, so a
             volley born on one frame is one report and not three. */
  var ledger = {};
  var born = [];
  var bopCool = 0;
  /* THE TOSS HOME, the art's ledger.knock: seconds left of it, its length,
     and the x it set out from. See drainLedger and updatePlayer. */
  var knockT = 0, knockDur = 0, knockFrom = 0;
  var prevY = 0;
  var cryAt = -1;
  /* ob.stun: a hazard that punishes without killing.
     ringing  seconds of buzz left, topped up the way the heat is
     stunTime  what the current ringing started at, so the pulses decay
     ringAmp   how hard, in pixels, capped at 12 by stun()
     buzzTimer countdown to the next pulse - see the BUZZ note in update() */
  var ringing = 0, stunTime = 0, ringAmp = 0, buzzTimer = 0;
  var stunBanner = 0, stunSay = '', stunSub = '', stunFlash = 0;
  var BUZZ = 0.36;
  /* the last time a drop came off the floor, so a carpet of popcorn all
     landing in the same frame is one tick and not fifteen */
  var bopAt = -1;
  var hungry = 0;              /* things his hunger has hold of this frame */
  var nearestPull = 0;         /* how close the closest of them is, 0..1   */
  var planksUp = 0;            /* planks spawned, for the one he hides on  */
  /* WHICH plank that is, decided once in start() and never again.
     The Garden names a single plank (tune.meetAt 10) and that is all it has
     ever needed; the Couch names a WINDOW instead - somebody is in the
     popcorn between the fifth pillow and the twentieth - so the number has
     to be rolled. It is rolled ONCE PER RUN rather than being a coin
     flipped at every plank inside the window, because a per-plank coin
     makes the encounter a lottery that some runs simply do not hold, and
     the challenge the owner asked for is the dive through the carpet, not
     the draw. Held in a variable rather than recomputed from tune on each
     spawn for the same reason: a second read would roll a second number
     and the window would offer him over and over. */
  var meetPlank = 0;
  /* PILLARS PASSED this run, whichever way - threaded, swum under, or in a
     stay - and nothing else: not `score`, which the heat and a tight pass
     double, and not `pace`, which carries the heat as well. The rider's two
     numbers are counts of pillars because the owner's were ("upon passing
     pillar 15 ... until reaching 30 pillars"), and a hot run must not hurry
     a baby off your back. */
  var passedN = 0;
  /* THE RIDER, or null. See "the rider" below for the phases. */
  var rider = null;
  /* HOT DROPS CAUGHT IN A ROW: 1 on the catch that lights the heat, +1 for
     each caught while it is still burning, 0 the moment it goes out. And
     the streak still OWED, Doodads.streakable() asked once per run - null
     for everybody once it is paid. See "the streak" below. */
  var hotChain = 0;
  var streak = null;
  /* how much of Alpha Roostah's aura is showing, 0..1, eased - see "the aura" */
  var auraGlow = 0;
  /* Crow's escorts, or null; a tenth pillar's request for them; and the kinds
     of gift this level may hand them - see "the ordnance" */
  var escort = null, ordnanceDue = false, giftKinds = [];
  /* Buster's tape, or null for everybody else - see "the tape" */
  var tape = null;
  var streakPop = 0, streakX = 0, streakY = 0, streakText = '';

  /* THE KITCHEN'S FIVE, 2026-11-05 - each one's state for a run, zeroed in
     start(). `bails` and `bailPrice` are Pollos's bailouts spent and what
     the next one costs (bailNote the banner's clock); `pops` is what Cobb's
     popcorn has paid; `rinsedDeed` keeps the Dishwasher's deed to one ask a
     run; `brine` is the soak still owed in this room, if any
     (Doodads.brineable, asked once in start(), the streak's way). `cap*` is
     a small floating caption - the popcorn's point, the bailout's minus, the
     soak's count, the wave's pay, Mom - the streak's shape with a colour of
     its own. Rocky's wave and Hatchling's Mom keep their state in their own
     sections ("the wave", "the imprint"); RINSE_* is the wave's water and
     RINSE_INK the dark edge that lets it read in a white room. */
  var bails = 0, bailPrice = 0, bailNote = 0;
  var pops = 0;
  var rinsedDeed = false;
  var brine = null;
  var capPop = 0, capX = 0, capY = 0, capText = '', capCol = '#fff3d0';
  var POP_HI = '#fff8dc', POP_MID = '#f6e7a8', POP_DEEP = '#d9b64a';
  var RINSE_HI = '#eaf9ff', RINSE_MID = '#9fd8ee', RINSE_DEEP = '#3f8fb8', RINSE_INK = '#163a52';
  var BAIL_INK = '#ff5a4a';
  var flickCool = 0;           /* seconds until the tail is back under him */
  /* What the mid-flight banner is currently shouting about, and what is
     waiting behind it. A score can open a level AND a doodad on the very
     same plank - THE GARDEN and BILLY both sit at 25 - and reading the
     accumulated lists meant the level won and the doodad was never
     announced at all, even runs later. Each unlock takes its turn. */
  var BANNER_TIME = 3.2;
  var bannerQueue = [];
  var pottedLives = 0;         /* how many lives in hand came from a pot   */
  var spentPotted = false;     /* and whether the one just spent was one   */
  var nervePop = 0;            /* the shout for a plank taken close        */
  var nerveX = 0, nerveY = 0, nerveGain = 1;
  var goldPop = 0;             /* and the one for a gold can caught        */
  var goldX = 0, goldY = 0;
  /* And the opposite shout: the hider who was TOUCHED BY THE POPCORN while
     the player was diving for him and is gone. It is built exactly like the
     gold one - a pop, a clamped point, and the level's own word for what
     just happened - because it is the same kind of news: a thing that
     happened over there rather than in the contested middle of the screen,
     where SPICY!, SAVED! and the unlock queue already live. It needs its own
     pair of coordinates and cannot borrow goldX/goldY: the frame he is
     spooked is very often the frame a kernel was caught or smashed, so both
     captions can be up at once and sharing the point would put them on top
     of each other. */
  var fledPop = 0, fledX = 0, fledY = 0, fledName = '';
  /* and what the level calls it. A can, a gear, a quarter and a marshmallow
     are all the same +5, and shouting GOLD over a coin somebody just caught
     names a metal nobody saw. The art says so with ob.name; the Backyard's
     three levels say nothing and get the word they always had. */
  var goldName = 'GOLD';
  var trotting = 0;            /* seconds of floor under a doodad that can */

  /* ------------------------------------------------- THE HOLE IN THE FLOOR

     A level may publish a WARP: an obstacle carrying `ob.warp`, and what is
     on that field is ANOTHER ART MODULE. Fly into it and the engine swaps
     `art` for that module for a set number of planks, then swaps it back.
     This scene never learns the name of the place it leads to - it reaches
     it only through `ob.warp` on the way in and `warp.home` on the way out -
     so a second hole in a second bay is a field on an obstacle and not a
     branch in here.

     CEIL, FLOOR and CEIL_KILLS are deliberately NOT re-read across either
     seam. Both ends of a warp are the same room, and not re-reading them
     means a mis-authored module can never move a kill line out from under a
     doodad mid-flight.

     warp      null, or { art, home, need, scored } for as long as the stay
               is on - which is the one test everything else in this file
               asks: `if (warp)` means "we are somewhere else".
     warpIn    seconds left of the pull INTO the hole. The world goes on
               scrolling and nothing else updates at all.
     warpOut   seconds left before the way back, set either by the planks
               running out or by the catch that ends the stay early.
     warpDone  the flag that says the stay is over. RAISED inside a
               backwards walk over `obstacles` and SPENT by update() after
               that walk returns, because endWarp() splices and splicing
               under a live walk is the one thing this file legislates
               against - see spookMeet for the whole of that reasoning.
     warpHold  seconds the integrator is suspended on arrival, so a doodad
               set down in an unfamiliar room is not already falling.
     warpFlash the chalk clapped out of two erasers, at both seams.
     warpHint  the heads-up is OWED: a gift's sentence, waiting for the
               slot to be free while the hole is still ahead.
     warpPlank which plank the hole stands one spacing after. Rolled in
               start() exactly as meetPlank is, 0 if this run has none.
     funnelOb  the warp obstacle itself while it is in the world. The pull
               is drawn AT it, and it goes on scrolling with everything
               else, so the doodad follows a moving target down.
     dropHold  seconds of no falling hazards, so nothing is dropped into the
               empty gap the hole stands in.                               */
  var WARP_IN = 0.42, WARP_HOLD = 0.5, WARP_OUT = 1.0;
  /* the colour of the flash at both seams: the destination's WARP_FLASH if
     it publishes one, the Chalkboard's chalk-white if not */
  var warpTint = '#e9efe4';
  var warp = null;
  var warpIn = 0, warpOut = 0, warpDone = false, warpHold = 0;
  var warpFlash = 0, warpHint = false, warpPlank = 0;
  var funnelOb = null;
  var dropHold = 0;

  /* ------------------------------------------------------------- THE DIVE

     `doodad.dive` is a number of pixels: how far before a plank's left face
     the floor stops being floor, for the one doodad who can go under it.
     `diving` is the seconds left on a pass and `diveOb` is the plank being
     passed. DIVE_MAX is a GUARD and not a duration - the pass ends at the
     plank's far edge - and it is NEVER the thing that surfaces him. While a
     plank is still over him the under-branch RENEWS this number instead of
     spending it, because falling out of that branch under a plank is a
     death on that same frame rather than a late surface; its comment has
     the whole of that reasoning. And once he is clear of one, the far edge
     comes first by a long way: `past` is `player.x - hitR() >= span.hi + 2`
     and `span.hi` is `ob.x + 38`, so even a doodad pinned at X_MIN 32 has
     passed the plank by ob.x = -19, which is 85px before the cull at
     ob.x < -104. The plank culled out from under him therefore cannot
     happen; this number survives as the backstop for a diveOb that has
     stopped moving. */
  var DIVE_MAX = 3.0;
  var diving = 0, diveOb = null;

  var tune, level, roomRef, doodad;
  var readyPulse = 0;
  var prePause = 'play';

  var MENU = [
    { label: 'RETRY', act: function () { start(); } },
    { label: 'DOODADS', act: function () { Game.go(CharSelectScene, {}); } },
    { label: 'LEVELS', act: function () { Game.go(LevelSelectScene, { focus: 'level' }); } },
    { label: 'TITLE', act: function () { Game.go(TitleScene, {}); } }
  ];

  /* `spring` is how much of a rebound the last flap was, 0..1, for the one
     doodad whose flap can be one - see springV(). It is on the player and not
     in a module var because it is a fact about THIS flap, like flapTimer. */
  var player = { x: X_START, y: 0, vy: 0, vx: 0, angle: 0, flapTimer: 0, spin: 0, spring: 0 };

  /* The rectangles the panels drew, refilled inside drawFg and handed to
     Input by Game.render. A RUN itself never publishes any: a tap anywhere is
     a flap, and the two movement pads and the pause button belong to Input's
     own table. These are the boards on the panels that interrupt a run - the
     pause panel, the results rows, the initials board - which is exactly
     where a tap used to fire whatever the invisible cursor was sitting on. */
  var hot = [];

  /* ----------------------------------------------------------- init */

  function enter() {
    roomRef = Game.room();
    level = Game.level();
    art = level.art;
    FX = art.FX;
    CEIL = art.CEIL;
    FLOOR = art.FLOOR;
    CEIL_KILLS = !!art.CEIL_KILLS;
    /* E11, A RING FOR THINGS AND NOT FOR HIM (2026-11-21). The owner kept
       the Hallway's lapping drops and vetoed the doodad's own wrap: "it
       complicates many aspects, only for the player though". Everything
       the engine ever did with art.WRAP is about the DOODAD - his seam,
       his ghost, the trot, the dive and the bounce it refuses, the ground
       test it waives - and everything about the THINGS in a ring is the
       bay's own (its stepDrop laps them, its rectsFor and its painters put
       them at both edges, and Pepper forecasts through that same stepDrop).
       So `WRAP_PLAYER: false` beside `WRAP: true` turns this one variable
       off and the room is an ordinary room to him - a lid and a floor that
       stop and kill exactly as CEIL_KILLS says, a floor Maximus can trot
       and Teef can go under - while `run.ring` goes on being published
       for the bay's own arithmetic. Absent or true is E3 as it was. */
    WRAP = !!art.WRAP && art.WRAP_PLAYER !== false;
    RING = FLOOR - CEIL + 2 * HIT_R;
    GIFT_GLOW = !!(roomRef && roomRef.giftGlow);
    tune = level.tune;
    doodad = Game.doodad();
    prePause = 'play';
    start();
  }

  /* Never leave the keyboard stuck in typing mode - and never leave the
     room tilted. Screen.updateShake runs from game.js for every scene there
     is, so a roll this scene started would go on rolling the level select
     for the rest of its 1.6 seconds. */
  function exit() { Input.setTextMode(false); Screen.rollStop(); }

  function start() {
    state = 'ready';
    /* THE ART IS RE-BOUND FIRST, and this is not belt and braces. start() is
       what RETRY calls, and a run can end inside a warp: enterWarp() wrote
       `art` and `FX`, and a retry that did not put them back would open the
       next run in the other module's room - its backdrop up, its maker
       building this bay's planks. enter() binds these too, where the level
       is chosen; this is the line that survives a death in the hole.
       CEIL, FLOOR and CEIL_KILLS are not re-read here for the same reason
       they are not re-read across the swap: they never changed. */
    art = level.art; FX = art.FX;
    warp = null;
    warpIn = 0; warpOut = 0; warpDone = false; warpHold = 0;
    warpFlash = 0; warpHint = false; funnelOb = null; dropHold = 0;
    warpVisits = 0; feetY = -Infinity;
    diving = 0; diveOb = null;
    Input.setTouchMode('play');
    t = 0; runTime = 0;
    scroll = 0;
    speed = tune.speedStart;
    obstacles.length = 0; particles.length = 0;
    score = 0; pace = 0; flash = 0; deadTimer = 0; scorePop = 0;
    board = Scores.table(roomRef, level).slice();
    rank = -1; entryPending = false; savedRow = -1; pbNew = false; worldNote = null;
    dropArmed = false; dropTimer = 0; hazardWarn = 0; warnLines = null;
    nextDrop = null; shedLive = false;
    spicyGap = 0; goldGap = 0; sourGap = 0; whirlGap = 0;
    spicy = 0; heat = 0; spicyFlash = 0; spicyBanner = 0;
    sour = 0; shrivel = 0; sourFlash = 0; sourBanner = 0;
    whirl = 0; twirl = 0; whirlAngle = 0; whirlFlash = 0; whirlBanner = 0;
    clankAt = -1;
    spicySlot = 80; sourSlot = 80; whirlSlot = 80;
    squallWarned = false;
    unlocked.length = 0; unlockBanner = 0; wonLevels.length = 0;
    runAchv.length = 0; stuns = 0;
    /* Lives never carry between runs: start() is what RETRY calls, so a
       lucky run would otherwise hand every retry after it a free save.
       A doodad that brings its own spare starts with it every time -
       that is the ability, not a carry-over. */
    lives = doodad.lives || 0; invuln = 0; saveFlash = 0; saveBanner = 0;
    pottedLives = 0; spentPotted = false;
    planksUp = 0; flickCool = 0;
    /* a RETRY puts him back in the ceiling: a rescue is all of one run */
    passedN = 0; rider = null;
    /* and thaws him: the ice is all of one run too */
    ice = null; iceFlash = 0;
    hotChain = 0; streakPop = 0;
    streak = Doodads.streakable();
    bails = 0; bailPrice = doodad.bailout ? doodad.bailout.price : 0; bailNote = 0;
    pops = 0; rinsedDeed = false;
    brine = Doodads.brineable(level.id);
    surf = null; surfK = 0; surfOut = 0; surfFlash = 0; surfBanner = 0; surfSlot = 80;
    mom = null; momPop = 0; doses = 0; realHot = false; realSour = false; realSpin = false;
    capPop = 0;
    auraGlow = 0;
    escort = null; ordnanceDue = false;
    giftKinds = doodad.ordnance ? ordnanceKinds() : [];
    tapeReset();
    /* THE ONE ROLL OF THE RUN. tune.meetAt is the first plank he may be
       behind and tune.meetSpan is how many more the dice may add, so the
       Couch's 5 and 15 are a uniform 5..20 (randInt is inclusive at both
       ends) and the Garden's 10 with no span resolves to exactly 10 - bit
       for bit the plank Saddam has always been on. Rolled in start() and
       not in enter(), so RETRY puts him somewhere else and a player who
       lost him at plank 19 does not have to fly nineteen planks again to
       find out where he went. */
    meetPlank = tune.meetAt ? tune.meetAt + randInt(0, tune.meetSpan || 0) : 0;
    /* AND THE SAME ROLL FOR THE HOLE IN THE FLOOR, for the same two reasons
       meetPlank is rolled here: once per run, so it is not a per-plank
       lottery some runs simply do not hold, and in start() rather than
       enter(), so RETRY moves it.

       Doodads.chaseable(level.id) is half the condition and not an
       afterthought. The hole leads to a stay with no markers, no magnets and
       no litter, so with nobody left to catch down there it would be a
       once-per-run ten-plank holiday on this level's own high-score table
       for the price of a dip. Once he is caught the hole closes - exactly as
       a found hider's plank closes. */
    /* tune.warpAlways (2026-11-13, the Land of the Lost): a hole that is a
       landmark rather than a chase, open on every run whoever has or has not
       been caught. The Whiteboard carries no such key, so its condition and
       the dice it rolls are exactly what they were. */
    warpPlank = (tune.warpAt && (tune.warpAlways || Doodads.chaseable(level.id)))
              ? tune.warpAt + randInt(0, tune.warpSpan || 0) : 0;
    fledPop = 0; fledName = '';
    bannerQueue.length = 0;
    lifePop = 0; boonBanner = 0; boonGap = 0; boonBonus = false; spikeArmed = false;
    boonName = 'SUCCULENT';
    goldName = 'GOLD';
    ceilHit = false;
    late = false;
    /* A fresh notebook and an empty queue for every run, RETRY included:
       whatever a level wrote down about the last run - who has been met,
       what is still owed - must not leak into this one. New objects for the
       ledger (nothing outside this closure holds the old one but inspect()'s
       last answer), `.length = 0` for the queue for the same reason the
       obstacle list is never replaced. */
    ledger = {}; born.length = 0; bopCool = 0; prevY = (CEIL + FLOOR) / 2;
    knockT = 0;
    cryAt = -1; foeArmed = false; pendingWarn = null;
    flapPending = false; flapNow = false; flipK = 1; payNote = null; payNoteT = 0;
    run = { score: 0, time: 0, late: false, scroll: 0,
            speed: tune.speedStart, px: X_START, py: (CEIL + FLOOR) / 2,
            pvy: 0, hr: HIT_R, under: false, grace: false, frozen: 0, hot: false, whirl: 0,
            down: 1, pace: 1, ring: RING, flap: false, warpVisit: 0,
            ledger: ledger, born: born };
    ringing = 0; stunTime = 0; ringAmp = 0; buzzTimer = 0;
    /* the stage itself, which is a DOM transform and so is not reset by
       zeroing any of the above: RETRY during a ring must not start the
       next run tilted */
    Screen.rollStop();
    stunBanner = 0; stunSay = ''; stunSub = ''; stunFlash = 0;
    bopAt = -1;
    hungry = 0; nearestPull = 0;
    nervePop = 0; goldPop = 0; trotting = 0;
    watchMs = 0; watchTags.length = 0; watchStars.length = 0;
    watchClock = 0; sightSeen = false; sightDt = 1 / 60; watchTick = 0;
    paths.length = 0; watchDots.length = 0; watchFeet.length = 0; starCryAt = -9;
    target = nextTarget(); passedTimer = 0;
    Input.setTextMode(false);
    menuIndex = 0;
    readyPulse = 0;
    spawnCursor = VW + 90;
    lastGapY = (CEIL + FLOOR) / 2 - tune.gapStart / 2;

    player.x = X_START;
    player.y = (CEIL + FLOOR) / 2;
    player.vy = 0; player.vx = 0; player.angle = 0; player.flapTimer = 0; player.spin = 0;
    player.spring = 0;

    dust.length = 0;
    for (var i = 0; i < 26; i++) {
      dust.push({ x: rand(0, VW), y: rand(CEIL, FLOOR), vy: rand(-6, 2), phase: rand(0, TAU),
                  bright: chance(0.25) });
    }

    streaks.length = 0;
    /* 14 for the heat; a squall keeps its own count, 36 - a gale, not a
       shimmer. 36 fillRects a frame against 14, nothing beside the particle
       list, and at 208-356 px/s of room a streak crosses in 0.4-1.15 s.
       Rocky's wave has SURF_STREAKS of water, under his own draw. */
    var nStreaks = doodad.squall ? doodad.squall.streaks : (doodad.wave ? SURF_STREAKS : 14);
    for (var k = 0; k < nStreaks; k++) streaks.push(freshStreak(rand(0, VW)));
  }

  /* The wind's lines are longer and quicker than the heat's shimmer; for
     everyone without `squall` the draws are the same five, same ranges. */
  function freshStreak(x) {
    var sq = doodad.squall, wv = doodad.wave;
    /* the wave's lines are long and SLOW against the room: at 600 px/s of
       wave, 0.55-0.95 of it crosses the screen in about a second */
    return { x: x, y: rand(CEIL + 4, FLOOR - 4),
             len: sq ? randInt(18, 56) : (wv ? randInt(16, 48) : randInt(7, 26)),
             spd: sq ? rand(2.0, 3.4) : (wv ? rand(0.55, 0.95) : rand(1.4, 2.6)), bright: chance(0.3) };
  }

  /* Spikes - nails in the Coop, mint in the Garden. A level that leaves
     spikeScore out has them from the first pillar, the way the Coop always
     has; one that sets it gets its own heads-up when they arrive. */
  function spikesReady() {
    if (tune.spikeScore === undefined) return true;
    if (pace < tune.spikeScore) return false;
    if (!spikeArmed) {
      spikeArmed = true;
      var w = art.WARN && art.WARN.spike;
      if (w && hazardWarn <= 0) { warnLines = w; hazardWarn = 2.4; Audio3.play('warn'); }
    }
    return true;
  }

  /* spikesReady's twin for a level that publishes makeFoe, with one
     difference on purpose: a level that leaves tune.foeScore out has NO
     foes, rather than having them from the first pillar. Spikes predate the
     key and the Coop has always had them from the start; foes are new, and
     a level that grows a makeFoe without saying when it starts is a mistake
     better caught as nothing happening than as a shooter on plank one. */
  function foesReady() {
    if (tune.foeScore === undefined || pace < tune.foeScore) return false;
    if (!foeArmed) {
      foeArmed = true;
      var w = art.WARN && art.WARN.foe;
      if (w && hazardWarn <= 0 && unlockBanner <= 0) {
        warnLines = w; hazardWarn = 2.4; Audio3.play('warn');
      } else if (w) pendingWarn = w;     /* see pendingWarn */
    }
    return true;
  }

  /* ---------------------------------------------------- generation */

  function difficulty() {
    var e = runTime;
    return {
      speed: Math.min(tune.speedMax, tune.speedStart + tune.speedRamp * e),
      gap: Math.max(tune.gapMin, tune.gapStart - tune.gapRamp * e),
      spacing: Math.max(tune.spacingMin, tune.spacingStart - tune.spacingRamp * e),
      spikes: Math.min(tune.spikeChanceMax, tune.spikeChance + e * 0.006),
      dropEvery: tune.dropEvery === undefined ? 0
              : Math.max(tune.dropEveryMin, tune.dropEvery - tune.dropEveryRamp * e)
    };
  }

  /* ---------------------------------------------------------- the eggs

     Past a set score the rafters start shedding eggs. One tips off up
     ahead, falls the whole height of the coop and bursts in the hay, so
     it sweeps down through the flight path rather than sitting in it.
     They are spawned inside the right hand edge, not off screen, so the
     player actually sees one come loose - the straw puff and the spot
     it casts on the bedding are the warning.
     Roughly one in fourteen is a spicy egg, which is the opposite of
     a hazard.                                                         */

  function spawnDrops(dt, d) {
    /* NOTHING FALLS INTO THE HOLE'S GAP, and nothing falls during a stay.
       This spawner is called separately from spawnAhead and knows nothing
       about its `held`, so the hole buys its own quiet with a timer: the
       magnets have been shedding since pace 5, and a magnet dropped into
       the one gap the player has to get down into is a death in the middle
       of a gift. `dropTimer` is simply frozen by this return and resumes
       where it was, which is right - the magnets never left. */
    shedLive = false;
    if (warp || warpIn > 0 || dropHold > 0) return;
    /* and nothing falls while the art has asked for a quiet sky - see the
       ledger's note at the head of this file. A frozen timer, as above. */
    if (ledger.holdDrops) return;
    if (tune.dropScore === undefined) return;

    if (!dropArmed) {
      if (pace < tune.dropScore) return;
      dropArmed = true;
      warnLines = art.WARN && art.WARN.drop;
      hazardWarn = warnLines ? 2.4 : 0;
      dropTimer = 1.2;
      Audio3.play('warn');
      return;
    }

    /* THE STREAK'S HELP, ahead of the timer and independent of it: an extra
       drop, so the level's own rhythm is untouched. See streakHelp. */
    if (streakHelp()) { spicyGap = 4; shed(true, false, false, false); }

    shedLive = true;
    dropTimer -= dt;
    /* THE NEXT ONE IS DECIDED AND MADE SHED_LEAD SECONDS EARLY, and held off
       the list until its time - for everybody, so the odds, the spacing and
       the rhythm are the ones every level was tuned on whoever is flying.
       Only Pepper does anything with it: if it is a gift she sees a star
       on the lid where it will let go, a second early (starList). A frozen
       timer above freezes it with the timer and hides her star - `shedLive`
       stays false - and it was always going to fall, and it still will. */
    if (!nextDrop && dropTimer <= SHED_LEAD) nextDrop = rollDrop();
    if (dropTimer > 0) return;
    dropTimer = d.dropEvery * rand(0.78, 1.28);
    var due = nextDrop || rollDrop();
    nextDrop = null;
    letGo(due);
  }

  /* WHAT THE NEXT DROP IS: plain, hot, gold, sour or a spin. The dice and
     the spacing are exactly the ones spawnDrops always rolled, in the same
     order; they are rolled a little earlier, that is all. */
  function rollDrop() {
    /* never two spicy eggs close together, however the dice fall. A
       per-doodad multiplier on these rolls was built once (CRAVINGS, x1.5)
       and sent back because it could not be seen; `addict` is the owner's
       ask for Hot Wing, odds and spacing both, and is his to tune - x3 on
       the odds with the usual spacing of four today, after a day of playing
       it at other numbers (js/doodads.js has them all). Capped at 0.9
       so a generous level cannot make every drop a hot one. A level with no
       spicyChance stays at none: any multiple of nothing is nothing. */
    var add = doodad.addict;
    if (spicyGap > 0) spicyGap--;
    var odds = tune.spicyChance || 0;
    if (add) odds = Math.min(0.9, odds * add.odds);
    var spicy = spicyGap <= 0 && chance(odds);
    if (spicy) spicyGap = add ? add.gap : 4;

    /* The gold can and the lime ride the same spawner, and are spaced the
       same hardcoded way. A drop is exactly ONE of plain, spicy, gold or
       sour: the heat wins the roll because it is the one every level that
       sheds anything already has, so adding a can can never cost a level
       the power-up it was tuned around. */
    if (goldGap > 0) goldGap--;
    var gold = !spicy && goldGap <= 0 && chance(tune.goldChance || 0);
    if (gold) goldGap = 4;
    if (sourGap > 0) sourGap--;
    var lime = !spicy && !gold && sourGap <= 0 && chance(tune.sourChance || 0);
    if (lime) sourGap = 4;
    /* and the spin, last in the queue and spaced the same way. Last on
       purpose: it is the newest of the four, so every level that sheds the
       other three keeps exactly the odds it was tuned around, and a level
       without tune.whirlChance never rolls a die it did not roll before -
       the `> 0` short-circuits before chance() is asked for a number. */
    if (whirlGap > 0) whirlGap--;
    var spun = !spicy && !gold && !lime && whirlGap <= 0 &&
               tune.whirlChance > 0 && chance(tune.whirlChance);
    if (spun) whirlGap = 4;
    return makeShed(spicy, gold, lime, spun);
  }

  /* ONE DROP OFF THE LID, already decided: plain, hot, gold, sour or a spin.
     Pulled out of spawnDrops so the streak's help can shed a hot one
     through exactly the path every other drop takes - the same maker, the
     same slower fall for a gift, the same puff and the same sizzle. */
  function shed(spicy, gold, lime, spun) { letGo(makeShed(spicy, gold, lime, spun)); }

  /* made, and not yet let go: what comes back is the drop with the two
     things its letting-go needs riding beside it, off the drop itself so
     neither the art nor the rewind tape ever sees them */
  function makeShed(spicy, gold, lime, spun) {
    var x = VW - rand(tune.dropAheadMin, tune.dropAheadMax);
    var fall = rand(tune.dropFallMin, tune.dropFallMax);
    /* anything that is there to be CAUGHT drifts down slower, so it has a
       chance of being taken rather than merely dodged */
    var ob = art.makeDrop(x, spicy, (spicy || gold || lime || spun) ? fall * 0.78 : fall, run);
    /* Set after the maker returns, the way a plank's `meet` is: makeDrop
       keeps the signature it has, and a level that grows neither of these
       never learns they exist. `spicy` still goes IN because the art sizes
       the drop by it; these two only change how it is painted. */
    if (gold) ob.gold = true;
    /* An art module may roll its own gold - the three newest levels do,
       because the sprite has to know it is drawing a gear and not a beam.
       The engine must not then also make it sour: collide() takes gold
       first, so the lime would be swallowed with no banner, no gauge and
       no shrink, and the player would be owed an effect they never got. */
    if (lime && !ob.gold) ob.sour = true;
    /* the same guard for the spin, and for the same reason: collide()
       takes gold and the heat before it, so a gold record would be caught
       as five points and the spin it was painted as would never come */
    if (spun && !ob.gold && !ob.spicy) ob.whirl = true;
    return { ob: ob, x: x, spicy: spicy };
  }

  /* WHERE A DROP COMES IN. Everything ever shed came off the lid, so the
     puff that says "something has let go" was always born on the lid's
     row, over the x it let go of. A drop may now say otherwise: `ob.entry`
     is [x, y], the screen point it comes INTO the room at - the
     Dishwasher's flying dishes come in from the right edge at their own
     height, out of the spray, and a puff on the lid 200px from where the
     thing actually appeared would point the eye at the wrong place. With
     it the four specks are born there and blown inward, off the edge and
     into the room; the sound is the same knock. Pepper's star for a gift
     reads the same field (starList). A drop without `entry` takes the
     branch every drop has always taken, rolling the same dice in the same
     order, so nothing that sheds off a lid moves by a pixel. */
  function letGo(due) {
    var x = due.x, en = due.ob.entry;
    admit(due.ob);

    for (var i = 0; i < 4; i++) {
      if (Array.isArray(en)) {
        particles.push({ x: clamp(en[0], 2, VW - 2) + rand(-4, 4), y: en[1] + rand(-3, 3),
                         vx: rand(-40, -10) - speed * 0.3, vy: rand(-4, 18),
                         life: rand(0.2, 0.45), g: 90,
                         col: chance(0.5) ? FX.puffHi : FX.puff });
        continue;
      }
      particles.push({ x: x + rand(-4, 4), y: CEIL + rand(0, 3),
                       vx: rand(-20, 20) - speed * 0.3, vy: rand(-4, 18),
                       life: rand(0.2, 0.45), g: 90,
                       col: chance(0.5) ? FX.puffHi : FX.puff });
    }
    sfx(due.spicy ? 'sizzle' : 'crack');
  }

  /* an egg that made it all the way down - or, for a drop the level says has
     POPPED (ob.pop), one that met something on the way and bursts where it
     struck. Two optional fields ride with it: `splat`, how long the remains
     stay up in place of the bay's SPLAT_TIME, and `burst`, an [hi, body]
     colour pair for the splatter in place of the bay's FX pair. A popped
     drop is a small thing stopping, not a big thing landing, so it gets the
     quiet `bop` tick through the shared rate limit rather than a splat, and
     it is NOT moved to the floor: a thing that hit a wall at head height
     leaves its mess at head height. A drop without `pop` is exactly the
     egg it always was - `ob.splat` undefined reads as SPLAT_TIME. */
  function landDrop(ob) {
    ob.broken = ob.splat || art.SPLAT_TIME;
    if (ob.pop) {
      splatter(ob.x, ob.y, !!ob.spicy, 5, ob.burst);
      if (t - bopAt > 0.09) { bopAt = t; Audio3.play('bop'); }
      return;
    }
    /* on the ground where it fell (E10): FLOOR for every bay without a
       groundAt, and the top of the heap for the one that has it */
    var gl = groundAt(ob.x);
    ob.y = gl;
    /* in its own colours if it carries a pair, as the popped branch above
       always did - a fork landing on walnut throws steel, not egg */
    splatter(ob.x, gl - 1, ob.spicy, 9, ob.burst);
    /* AND IN ITS OWN VOICE, if the level gave it one. ob.landCry is the
       Audio3 role the thing lands with - a fork CLINKS, a cork TOCKS - and
       an empty string is a thing that lands without a sound at all, which
       is what a tuft of lint is. Undefined is everything that was here
       before it, and hears the splat it always heard. */
    var cry = ob.landCry !== undefined ? ob.landCry : (ob.spicy ? 'fizzle' : 'splat');
    if (cry) Audio3.play(cry);
  }

  /* an ordinary egg flown straight through while the run is hot */
  function smashDrop(ob) {
    /* a drop that carries its own burst colours bursts in them, whoever
       broke it; one without them is the heat's, as it always was */
    splatter(ob.x, ob.y, !ob.burst, 14, ob.burst);
    Screen.shake(1.6, 0.14);
    Audio3.play('splat');
  }

  /* `spiced` rather than `hot`: `hot` is this scene's target list.
     `cols` is an optional [hi, body] pair for a drop that carries its own
     colours (ob.burst): a bay may shed more than one kind of small thing and
     its FX pair can only be the colour of one of them. Every caller that
     passes four arguments gets the FX pair, and the dice are rolled in the
     same order either way, so nothing that was splattering before moves. */
  function splatter(x, y, spiced, n, cols) {
    var hi = cols ? cols[0] : FX.splatHi, body = cols ? cols[1] : FX.splat;
    for (var i = 0; i < n; i++) {
      particles.push({ x: x + rand(-3, 3), y: y + rand(-3, 3),
                       vx: rand(-64, 64) - speed * 0.12, vy: rand(-120, -20),
                       life: rand(0.3, 0.8), g: 380,
                       col: spiced ? (chance(0.5) ? FX.hotMid : FX.hot)
                                   : (chance(0.45) ? hi : body) });
    }
  }

  /* ---------------------------------------------------------- hunger */

  /* Where a boon is anchored before anything has moved it. The art module
     says so by putting `y` on what makeBoon returns - a pomegranate hangs
     off the ceiling - and a level that says nothing grows it out of the
     floor at the height the Garden's pot puts its rosette. */
  function boonY(ob) { return ob.y === undefined ? FLOOR - 12 : ob.y; }

  /* the point a power-up is grabbed by - for the succulent that is the
     plant, which is offset from the pot it was growing in */
  function grabX(ob) { return ob.type === 'boon' ? ob.x + ob.dx : ob.x; }
  function grabY(ob) { return ob.type === 'boon' ? boonY(ob) + ob.dy : ob.y; }

  function nudge(ob, mx, my) {
    if (ob.type === 'boon') { ob.dx += mx; ob.dy += my; }
    else { ob.x += mx; ob.y += my; }
  }

  /* how far Gerald's reach actually extends, for the ring he draws */
  function pullReach() { return doodad && doodad.pull ? doodad.pull : 0; }

  /* The one place the game says which falling things are gifts. Gerald's
     hunger and Saddam's tail read it in opposite directions, so a new kind
     of catchable drop goes in here once and both abilities learn about it
     together: he pulls it in, and the tail leaves it alone. */
  function isPowerUp(ob) {
    /* A HIDER IS NOT A GIFT, although he arrives wearing a boon's clothes.
       The Couch's koala is a 'boon' with `meet` on him, which buys him a
       grab point, a hitbox the art decides and contact in collide() for
       nothing - but it would also have put him inside Gerald's hunger, and
       reeling him out of the popcorn from 110px away is the unlock without
       the dive. The hunger also writes ob.dx/ob.dy, and for a hider those
       two belong to the art module that is hopping him about: two things
       moving one object argue with each other for as long as both are in
       reach. The tail reads this in the opposite direction and so leaves
       him alone too, which is also right - he is not a hazard to bat down. */
    /* AND A HOLE IN THE FLOOR IS NOT A GIFT EITHER, for the first of those
       two reasons raised to an absurdity: a magnet reach of 110px that reeled
       a WARP into the doodad would take the player somewhere else from across
       the room, and the sentence over the hole says LAND IN IT. The hunger
       would also write ob.dx/ob.dy on it, which belong to the module drawing
       the swirl. The tail reads this backwards and so leaves it alone too. */
    if (ob.type === 'boon') return !ob.taken && !ob.meet && !ob.warp;
    return ob.type === 'drop' && (ob.spicy || ob.gold || ob.sour || ob.whirl) && !ob.broken;
  }

  function updateHunger(dt) {
    hungry = 0; nearestPull = 0;
    var R = doodad.pull;
    if (!R) return;
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (!isPowerUp(ob)) continue;
      var dx = player.x - grabX(ob), dy = player.y - grabY(ob);
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d > R || d < 0.0001) continue;
      hungry++;
      var k = 1 - d / R;
      if (k > nearestPull) nearestPull = k;
      /* it comes faster the closer it gets, so the last stretch snaps */
      var sp = (PULL_MIN + k * k * (PULL_MAX - PULL_MIN)) * dt;
      if (sp > d) sp = d;
      nudge(ob, (dx / d) * sp, (dy / d) * sp);
      /* a falling tomato must stop falling once he has hold of it, or
         gravity and the hunger spend the whole time arguing */
      /* and a SHOT - a drop the level fires sideways rather than lets fall
         - must stop flying for the same reason, so its vx is damped too.
         Gated on `ob.shot` and NOT on `ob.vx`: a hopping kernel carries a vx
         of its own that is its bounce, and taking it off would flatten the
         hop of a thing that is not travelling anywhere. */
      if (ob.type === 'drop') { ob.vy *= 0.72; if (ob.shot) ob.vx *= 0.72; }
      /* the thread of motes between him and it */
      if (chance(dt * 26)) {
        var f = rand(0.15, 0.85);
        particles.push({ x: grabX(ob) + dx * f, y: grabY(ob) + dy * f,
                         vx: (dx / d) * 40, vy: (dy / d) * 40,
                         life: rand(0.12, 0.3), g: 0,
                         col: chance(0.5) ? doodad.accentLight : '#f3cc84' });
      }
    }
  }

  /* ------------------------------------------------------------- nerve

     How close the doodad came to an edge of the gap, measured every frame
     it is inside a plank's width. The smallest clearance of the whole pass
     is what counts, so one brave frame is enough - and it is kept on the
     plank rather than in a variable of its own, because the spacing
     tightens far enough that two planks can straddle the doodad at once.

     A pass that gets INSIDE the plank is not a skim, it is a pass-through.
     It is reachable: hurt() returns false for the grace after a save, so
     collide() waves the doodad straight through a plank, and the next one
     arrives well inside those 1.7 seconds because save() only clears the
     world out to SAVE_AHEAD. Treating that as a clearance of zero would
     score it as the tightest thread possible - the exact opposite of what
     the ability is paid for - so one overlapping frame disqualifies the
     plank for the whole pass. */

  var NO_NERVE = -1;

  function updateNerve() {
    if (!doodad.nerve) return;
    /* the clearance is what the real hitbox missed by, so it has to be the
       real hitbox: a shrivelled doodad genuinely does thread closer */
    var hr = hitR();
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type !== 'pillar' || ob.scored) continue;
      if (player.x + hr < ob.x || player.x - hr > ob.x + ob.w) continue;
      var over  = (player.y - hr) - ob.gapY;
      var under = (ob.gapY + ob.gapH) - (player.y + hr);
      if (ob.skim === NO_NERVE) continue;          /* already disqualified */
      var c = Math.min(over, under);
      if (c < 0) { ob.skim = NO_NERVE; continue; }
      if (ob.skim === undefined || c < ob.skim) { ob.skim = c; ob.skimTop = over < under; }
    }
  }

  /* E4's caption: the bay's words for what a plank just paid, thrown up
     beside him where NERVE's would be and a line lower, so both can show */
  function showPayNote(text) {
    payNote = String(text);
    payNoteT = 0.9;
    payNoteX = clamp(player.x, 40, VW - 40);
    payNoteY = clamp(player.y - 8, CEIL + 16, FLOOR - 8);
  }

  /* the sparks off the plank she just shaved, on the side she shaved it */
  function takeNerve(ob, gain) {
    nerveGain = gain;
    nervePop = 0.5;
    nerveX = clamp(player.x, 30, VW - 30);
    nerveY = Math.max(CEIL + 6, player.y - 20);
    Audio3.play('nerve');
    var edge = ob.skimTop ? ob.gapY : ob.gapY + ob.gapH;
    for (var i = 0; i < 12; i++) {
      particles.push({ x: player.x + rand(-6, 10), y: edge + rand(-1, 1),
                       vx: rand(-40, 30) - speed * 0.2, vy: rand(-40, 40),
                       life: rand(0.18, 0.5), g: 60,
                       col: chance(0.5) ? doodad.accentLight : '#fff3d0' });
    }
  }

  /* ------------------------------------------------------------- the meet

     Some doodads are not bought at all. They are FOUND, in the world, on one
     particular plank of one particular run, and the only way in is to fly
     close enough to touch them.

     There are two hiding places now and the engine knows the difference
     between them in exactly four places - the burst point, the draw, the
     collision path and the spook. THE LEVEL SAYS WHERE (tune.meetAt, and
     tune.meetSpan if it wants a window), THE ROSTER SAYS WHO
     (Doodads.meetable(level.id) - it takes the level id because with two
     found doodads the Garden must never offer the Couch's), and THE ART SAYS
     HOW, by publishing art.makeMeet.

       A PLANK HIDER, which is what a level without makeMeet gets for free:
       the doodad is behind the stake with just enough of himself showing to
       be noticed, and reaching him means hugging the bottom edge of a gap
       that would kill you nine pixels lower. The reward for looking, and for
       nerve. Saddam in the Garden.

       A GROUND HIDER, when the art makes one: an ordinary 'boon' with
       `meet` on it, which the art module moves itself - the Couch hops its
       koala about on the popcorn carpet. A boon already has a grab point, a
       hitbox the art decides, contact in collide() and, crucially, it is
       LEFT STANDING by save(), which is what makes "hit but survived" a real
       state the rule below can punish. The one wrong thing about a boon is
       that touching it means takeBoon, and that is a single fork on ob.meet.

     A hider marked `shy` by its art is one the world can scare off; see
     spookMeet. Nothing in here names a level or a doodad. */

  var MEET_R = 9;              /* his touchable bulge, above the cap    */
  var MEET_RISE = 14;          /* how much of him clears the cap - over
                                  half, so his eyes are on the near side
                                  of the cut and he reads as something
                                  looking back rather than a lump        */
  var MEET_BODY = 13;          /* drawn at a STANDARD flying doodad's size,
                                  deliberately not scaled by the hider's own
                                  `size`: MEET_R and MEET_RISE are tuned
                                  around a 13px body, and nobody small hides
                                  today. If one ever does, retune the three
                                  numbers together rather than scaling this
                                  one.                                   */

  /* where he is peeking from: the middle of the plank, just over the top
     of its lower half */
  function meetX(ob) { return ob.x + ob.w / 2; }
  function meetY(ob) { return ob.gapY + ob.gapH; }
  /* the middle of the part of him that is actually showing */
  function meetCy(ob) { return meetY(ob) - MEET_RISE / 2; }

  /* WHERE THE HIDER ACTUALLY IS, whichever kind of hiding place he is in -
     the one question four different pieces of this file ask (the fanfare's
     burst, the spook's burst, the shout's anchor and the draw), and the only
     reason any of them has to know there are two kinds. A plank hider has no
     position of his own: he is a flag on a pillar, so his point is worked out
     from the gap. A ground hider is an object, so his point is the point a
     boon is grabbed by - which is ob.x plus whatever the art has nudged him
     by, and the art for this one hops him, so it moves every frame. Written
     as two functions rather than inlined four times because getting the two
     branches out of step is exactly how a burst ends up somewhere the player
     was not looking. */
  function meetAtX(ob) { return ob.type === 'pillar' ? meetX(ob) : grabX(ob); }
  function meetAtY(ob) { return ob.type === 'pillar' ? meetCy(ob) : grabY(ob); }

  function updateMeet() {
    /* his bulge is his own size; a shrivelled doodad has to get closer to
       touch him, which is the same bargain the planks strike */
    var reach = MEET_R + hitR();
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type !== 'pillar' || !ob.meet || ob.met) continue;
      var dx = player.x - meetX(ob), dy = player.y - meetCy(ob);
      if (dx * dx + dy * dy > reach * reach) continue;
      takeMeet(ob);
      return;
    }
  }

  function takeMeet(ob) {
    var who = Doodads.noteMeet(ob.meet);
    ob.met = true;
    /* AND A CATCH ENDS THE STAY. The planks were the chase's time limit and
       not a sentence to be served after it, so catching him on plank four
       brings the player back a second later with the banner still up, and
       the rest of the planks are this bay's own and still count. One second
       is the burst and the first beat of the banner on the other room's
       floor; endWarp() does the rest. Above the `if (!who)` on purpose: he
       was caught either way, and a stay that went on after a catch nobody
       shouted about would be the same room with nothing left in it. */
    if (warp) warpOut = WARP_OUT;
    if (!who) return;                       /* already known; just the flinch */
    /* The passkey guard every other unlock site in this file has had since
       IMP11 was built - checkBoonUnlocks, checkLimeUnlocks and checkUnlocks
       all suppress the banner, the fanfare and the burst when the stall is
       already open, because announcing a door that is standing open is
       nonsense. This site never did, and got away with it only because
       meetable() asked isUnlocked() and so returned nobody at all while the
       passkey was on. Fixing that bug in js/doodads.js makes this one live:
       SADDAM is in the Garden again, and finding him with the passkey on
       would otherwise shout DOODAD UNLOCKED for a stall unlocked by typing.

       `ob.met` and the Achievements.check() below stay outside it. He was
       still found, the save still has to remember it, and POULTRY CATCHER
       counts the finding whether or not anything was shouted about it. */
    if (!Doodads.masterKey()) {
      unlocked.push(who);
      announce('doodad', who);
      Audio3.play('unlock');
      Screen.shake(3, 0.35);
      /* at the hider, not at the doodad: the whole event is that something
         over there has just come out of hiding. meetAtX/meetAtY because the
         over-there is a gap's lower cap for a plank hider and a spot on the
         cushion for a ground one, and this burst has never had any business
         knowing which. */
      for (var k = 0; k < 30; k++) {
        var a = rand(0, TAU), sp = rand(40, 170);
        particles.push({ x: meetAtX(ob), y: meetAtY(ob),
                         vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                         life: rand(0.5, 1.2), g: -50,
                         col: chance(0.45) ? UI.C.gold : (chance(0.5) ? who.accentLight : who.accent) });
      }
    }
    /* Finding him is the fourth way a doodad comes open, and the only one
       that no score and no tally can see, so POULTRY CATCHER needs its own
       look here. Below the `if (!who) return;` on purpose: meeting someone
       already known changes nothing and has nothing to check. */
    bank(Achievements.check());
  }

  /* ---------------------------------------------------------- the spook

     THE PRICE OF A HIDER THE WORLD CAN SCARE OFF. The owner's rule for the
     koala is "collect him WITHOUT BEING HIT BY THE POPCORN", and this is the
     whole of it: one hook, called from collide()'s drop branch, that sends
     away every hider who has said he is `shy`.

     WHAT COUNTS AS A HIT is decided by the CALL SITE and not in here, which
     is what keeps the rule the card's own words. It sits after the three gift
     lines - a kernel you CATCH is a gift and not a hit - and before the heat
     smashes anything, so every way of paying for a plain kernel counts the
     same: a death (moot, the run is over), a spare life, a save's grace where
     hurt() returns false and the kernel sails straight through you, and the
     hot run that bursts it. You touched popcorn; which of those paid for it
     is not the point. A kernel Saddam's tail knocked down never reaches that
     branch and so is not a hit, which is also right - it never touched you.
     A PILLOW is not a kernel and not a hit, because the owner said popcorn -
     but the grace a pillow buys does not shelter you either, so the carpet
     cannot be waded through on a spare life.

     WHY `shy` RATHER THAN A TYPE TEST. The art module is what knows whether
     its hiding place is dangerous, and a plank hider's plank sheds nothing -
     so Saddam's field is simply never set and the Garden comes out bit for
     bit as it was. The engine's rule is generic for any hider who ever says
     the word.

     WHY ob.met AND NOT A SPLICE. This is called from inside collide()'s
     backwards walk, which is holding an index and a list of rects, and
     removing a different object from under it is how that loop gets broken.
     Marking him met costs nothing anyway: the engine already skips a met
     hider for the test and the draw, the art skips it for the step, the box
     and the shadow, and he is culled off the left edge with the rest of the
     world. Nothing calls Doodads.noteMeet, so the save file never learns his
     name and the next run offers him again - he got away, he was not lost. */
  function spookMeet() {
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (!ob.meet || ob.met || !ob.shy) continue;
      /* AND HE HAS TO HAVE BEEN SEEN. `seen` is set by drawMeet on the first
         frame it actually draws him, which is the only authority on the
         question - the engine admits a hider at the middle of the plank
         spacing it is spawning, and on the Couch that is x 689..714, two
         hundred pixels off the right edge. drawMeet refuses anything past
         VW + 40, so without this he existed, had a box and was frightenable
         for the better part of two seconds while the player could not
         possibly know he was there: a kernel taken at the wrong moment lost
         a doodad nobody had been offered, and the GOT AWAY caption was
         pinned to the screen edge pointing at nothing.

         Reading drawMeet's own flag rather than repeating its coordinate
         test is deliberate: there is then one definition of "on screen" and
         the rule the card states - he is lost if you are hit WHILE HE IS
         THERE - is the rule the code runs. */
      if (!ob.seen) continue;
      var who = ob.meet;
      ob.met = true;
      var hx = meetAtX(ob), hy = meetAtY(ob);
      /* CUSHION FLUFF, FALLING - the opposite shape to every other burst in
         this file, which throw their particles up with a negative g because
         they are all celebrations. This one has g 260 and dies downward: he
         went INTO the bedding rather than out of it. Six of his own light
         accent among the twenty-four of the floor, which is just enough to
         say whose puff it was without reading as a reward. */
      for (var k = 0; k < 30; k++) {
        var a = rand(0, TAU), sp = rand(30, 150);
        particles.push({ x: hx, y: hy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
                         life: rand(0.3, 0.8), g: 260,
                         col: k < 24 ? (chance(0.5) ? FX.ground : FX.groundHi)
                                     : who.accentLight });
      }
      /* the carpet's own tick, rate limited through the same bopAt the
         bounces use: this lands in the middle of a kernel hit, which is
         already shaking the screen and shouting, and a second loud noise
         there would only muddy the one that matters */
      if (t - bopAt > 0.09) { bopAt = t; Audio3.play('bop'); }
      /* THE CAPTION IS THE WHOLE OF THE EXPLANATION, so it is measured and
         clamped the way the gold shout is - goldHalf's reasoning applies
         verbatim, and a name is a roster string that can be any length. It
         is anchored 22px above him rather than the gold's 14: he is on the
         floor, and a caption at 14 would be inside the fluff it is
         explaining. */
      fledName = who.name + ' GOT AWAY';
      var half = Math.min(VW / 2, Math.ceil(Font.measure(fledName, 1) / 2) + 2);
      fledX = clamp(hx, half, VW - half);
      fledY = Math.max(CEIL + 6, hy - 22);
      fledPop = 0.9;
    }
  }

  /* Both hiders are drawn HERE, on the smooth layer, and not by their art
     modules - for the reason the room layer exists at all: it is scaled
     nearest-neighbour, and a 377px koala PNG squeezed into 26px on it is
     noise. The art says where he is; the engine draws the sprite there,
     exactly as it already draws Saddam where the plank says he is.

     The plank hider is clipped to the air ABOVE the plank's lower cap, which
     is what makes him read as standing behind the stake rather than floating
     in front of it: the plank itself is painted on the room layer underneath
     and simply shows through. A ground hider needs no clip - he is standing
     on the bedding in the open, which is the whole danger of where he is -
     but he does get his art's squash, because something bouncing that does
     not flatten when it lands reads as something sliding. */
  function drawMeet(ctx) {
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (!ob.meet || ob.met) continue;
      if (ob.x > VW + 40 || ob.x + (ob.w || 40) < -40) continue;
      /* HE HAS NOW BEEN SEEN, and spookMeet reads this rather than repeating
         the test above: a hider can only be frightened off once the player
         has been shown him. It is set before the draw rather than after
         because the two branches below both return early in their own ways
         and the question is already settled by the line above. */
      ob.seen = true;
      /* AND A HIDER THE ART DRAWS ITSELF IS NOT DRAWN HERE. One line, for a
         hiding place that is not a hiding place at all: the thing in the
         other room is INKED ON THE ROOM LAYER by its own module, in its own
         medium, and the sprite of whoever he turns out to be is never shown
         until he is caught. `seen` is still set above it, so the spook rule
         and everything else that reads it work on him unchanged. */
      if (ob.selfDrawn) continue;
      if (ob.type === 'pillar') {
        var cut = meetY(ob);
        if (cut <= CEIL) continue;
        /* Always the neutral frame. A flap frame was flipped in here to make
           him twitch, but his two frames are pixel-identical above the cut
           except for the very tip of his tail, whose join to his body is
           below it - so the only thing that moved was a 3x3 scrap of red
           floating clear of him, which reads as a glitch rather than as
           something alive. He holds still, which is what a hider does. */
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, CEIL, VW, cut - CEIL);
        ctx.clip();
        Doodads.draw(ctx, ob.meet.id, meetX(ob), cut + MEET_BODY - MEET_RISE,
                     MEET_BODY, 0, false);
        ctx.restore();
        continue;
      }
      /* ob.squash is a field the art writes and the engine reads, the way
         ob.landed and ob.name are: one number, flatter than 1 on the frame he
         lands and eased back up. Undefined on anything that does not bother,
         which is why the test is explicit rather than `ob.squash || 1` - the
         neutral case should allocate no options object at all, and
         Doodads.draw is happy with a trailing undefined. */
      var o = null, gy = grabY(ob);
      if (ob.squash) {
        o = { squashX: 1 / ob.squash, squashY: ob.squash };
        /* AND THE SQUASH IS ANCHORED AT HIS FEET, not at his middle.
           Doodads.draw scales about the PIVOT, and a doodad's pivot is the
           centre of its body - his feet are footOffset body radii below it,
           which is why makeMeet puts him at FLOOR - 14 to stand him on the
           bedding. Scaling about the centre pulls the feet UP by that same
           offset times the squash, so the flattest frame of every landing
           drew him three pixels in the air: a bounce that ends with a hop
           rather than a contact. Pushing the draw point down by exactly the
           slack the squash introduces lands the feet on the cushion on every
           frame of the ease, which is what a landing looks like. */
        gy += MEET_BODY * Doodads.get(ob.meet.id).sprite.footOffset * (1 - ob.squash);
      }
      /* and his flap frame and a tilt, for a hider whose art flutters him
         (the Counter's): undefined on everybody else, so 0 and false */
      Doodads.draw(ctx, ob.meet.id, grabX(ob), gy, MEET_BODY, ob.tilt || 0, !!ob.flap, o);
    }
  }

  /* ---------------------------------------------------------- the rider

     THE EIGHTH WAY A DOODAD COMES OPEN, and the only one that happens TO
     the player rather than being reached: somebody small is stuck in the
     ceiling, and on the pillar the level names (tune.rescueAt) he lets go
     and lands on the player's back. He holds on for tune.rescueFor more
     pillars, weighing the carrier down, then hops off of his own accord and
     is free. A death while he is falling or aboard loses him for that run,
     and only for that run. THE LEVEL SAYS WHEN, THE ROSTER SAYS WHO
     (Doodads.rescuable) - nothing in here names either. A spare life is not
     a death: the run goes on and so does he, because the owner's word was
     "killed".

     The phases, in order:
       hang  clinging to the lid over the player for RIDER_HANG, wriggling -
             the telegraph, so a landing never comes out of nowhere
       fall  dropping onto the back for RIDER_FALL, homing on it
       ride  aboard; heavy() is true, and grav() and maxFall() read it
       hop   let go at the far count: an arc up and back down to the table
       sit   on the table, carried off to the left with the room
       lost  thrown off by a death, tumbling to the table
     hang, fall and ride are drawn off the PLAYER'S position at draw time,
     so he can never be a frame behind the back he is on; hop, sit and lost
     are free bodies with their own x, y and velocity. */

  /* his drawn body against a standard doodad's: 8px on 13. FIXED, not
     scaled by the carrier - a baby is the size he is, so on Turd he is
     nearly as big as the bird, which is the truth of it */
  var RIDER_R    = BODY_R * 0.62;
  var RIDER_HANG = 0.5;
  var RIDER_FALL = 0.55;
  var RIDER_G    = 900;
  /* THE WEIGHT, the owner's "noticeable" (2026-10-17): gravity x1.3 and the
     top fall speed x1.2, the flap untouched - so a beat lifts 338^2 /
     (2 x 1534) = 37px instead of 48, and he comes down at 654 rather than
     545. The flap is left alone on purpose: scaling it with the gravity is
     how Billy keeps a beat's height, and this is the opposite of Billy. At
     the 1/30 frame clamp the step is 654 / 30 + 0.5 x 1534 / 900 = 22.7px,
     against 18.8 for everyone else - only the floor and the lid are ever
     that close to a hitbox, and both are line tests that cannot be skipped. */
  var RIDE_GRAV = 1.3, RIDE_FALL = 1.2;

  function heavy() {
    return !!rider && rider.phase === 'ride' && (state === 'play' || state === 'paused');
  }

  /* ------------------------------------------------------------ the ice

     THE FRIDGE'S COLD SNAP, and the second thing that weighs a doodad down.
     The owner's words: "the temperature drops and the cold air concentrates
     around the player, freezing them in ice; this causes them to be weighed
     down (much more so than with Baby Burrito, but still playable) until
     they can break the ice by successfully completing three more pillars".

     THE LEVEL SAYS WHEN, THE ENGINE SAYS WHAT, exactly the rider's split:
     the art runs its own cold-snap clock and its telegraph, and when the
     cold has closed in it writes run.ledger.freeze once. drainLedger hands
     that to freezeUp(), which is the only way in, and which says no - and
     says nothing - while the heat burns (the art reads run.hot and shows
     its own fizzle), inside a save's grace, when he is frozen already or
     when the run is not live. tune.iceFor is how many pillars it holds him
     for; a level without it can never freeze anybody, so no bay before the
     Fridge can reach any of this.

     PILLARS PASSED, whichever way, for the rider's reason: a hot run must
     not hurry the ice. One crack a pillar, and the third breaks it.

     A death breaks it (he tumbles out of it) and so does a save (a save is
     the world's trouble taken away, and the ice is the world's trouble).

     THE WEIGHT: gravity x1.6 and the top fall speed x1.3, the flap left
     alone, Baby's grammar turned up - a beat lifts 338^2 / (2 x 1888) = 30px
     instead of 48 (Baby's 37), and he comes down at 709 rather than 545.
     Both stack with a rider: a frozen doodad carrying a baby is heavier
     still, which is the truth of it. At the 1/30 frame clamp the step is
     709 / 30 + 0.5 x 1888 / 900 = 24.7px; the floor and the lid are line
     tests, and nothing else is ever that close to a hitbox.

     Its colours live here for the reason the lime's do: ice reads the same
     in any bay that ever freezes anyone. */
  var ICE_GRAV = 1.6, ICE_FALL = 1.3;
  var ICE_HI = '#f4fdff', ICE_PALE = '#d4f1fb', ICE_MID = '#a9def2',
      ICE_DEEP = '#5fa9cc', ICE_EDGE = '#2f6f96';
  var ICE_GLOW = '196,236,250';
  /* null, or { left, of, t, cracks, jolt, seed } - pillars still to pass,
     how many it began with, seconds frozen, cracks showing, the shudder of
     the last crack, and a seed for the frost on its faces */
  var ice = null;
  var iceFlash = 0;

  function frozen() {
    return !!ice && (state === 'play' || state === 'paused');
  }

  function freezeUp() {
    if (state !== 'play' || ice || !(tune.iceFor > 0)) return;
    if (spicy > 0 || invuln > 0 || surf) return;
    ice = { left: tune.iceFor, of: tune.iceFor, t: 0, cracks: 0, jolt: 0, seed: randInt(1, 1e6) };
    iceFlash = 0.14;
    Audio3.play('freeze');
    Screen.shake(3, 0.3);
    /* frost blown off him as it takes: a ring of white thrown outward and
       slowed, so the cold reads as having arrived FROM the room */
    for (var i = 0; i < 18; i++) {
      var a = i / 18 * TAU;
      particles.push({ x: player.x + Math.cos(a) * 16, y: player.y + Math.sin(a) * 16,
                       vx: Math.cos(a) * rand(30, 70), vy: Math.sin(a) * rand(30, 70) - 10,
                       life: rand(0.3, 0.6), g: 40, col: chance(0.5) ? ICE_HI : ICE_MID });
    }
  }

  /* a pillar passed while frozen: one crack, and the last one lets go */
  function iceCrack() {
    if (!ice || state !== 'play') return;
    ice.left--;
    ice.cracks++;
    ice.jolt = 0.22;
    if (ice.left <= 0) { shatterIce(true); return; }
    Audio3.play('icecrack');
    for (var i = 0; i < 5; i++) {
      particles.push({ x: player.x + rand(-10, 10), y: player.y + rand(-10, 10),
                       vx: rand(-40, 40) - speed * 0.15, vy: rand(-60, -10),
                       life: rand(0.2, 0.4), g: 380, col: chance(0.5) ? ICE_HI : ICE_PALE });
    }
  }

  /* THE ICE GOING: free (the third pillar), or broken by a death or a save.
     Either way it is shards thrown off him, and only the earned way gets
     the bright run and the flash */
  function shatterIce(earned) {
    if (!ice) return;
    ice = null;
    if (earned) { Audio3.play('shatter'); iceFlash = 0.1; Screen.shake(2.5, 0.25); }
    /* HATCHLING'S DEED: out of the ice the hard way - three pillars passed
       in it. A save or a death breaks it too, and neither counts. It is
       wanted three times, so a break that does not finish it says how far
       along it is, checkBrine's way */
    if (earned) {
      if (checkDeed('ice-broken')) bank(Achievements.check());
      else {
        var owed = Doodads.deedOwed('ice-broken');
        if (owed && owed.have > 0) caption('BROKEN OUT ' + owed.have + ' OF ' + owed.need, player.x, player.y - 20, ICE_HI);
      }
    }
    for (var i = 0; i < (earned ? 22 : 12); i++) {
      particles.push({ x: player.x + rand(-12, 12), y: player.y + rand(-12, 12),
                       vx: rand(-110, 110) - speed * 0.2, vy: rand(-150, -20),
                       life: rand(0.35, 0.8), g: 520,
                       col: chance(0.4) ? ICE_HI : (chance(0.5) ? ICE_PALE : ICE_MID) });
    }
  }

  /* where the back is: up and behind the middle of him, turned with him,
     so a dive noses the baby down with it and the spin takes him round */
  function riderAnchor() {
    var R = bodyR(), a = player.angle + whirlAngle;
    var ox = -0.48 * R - 0.12 * RIDER_R, oy = -0.62 * R - 0.22 * RIDER_R;
    var c = Math.cos(a), s = Math.sin(a);
    return { x: player.x + ox * c - oy * s, y: player.y + ox * s + oy * c, a: a };
  }

  /* where he is during the fall: straight at the back, linear across and
     accelerating down, so the drop reads as a drop and still arrives */
  function riderFallAt() {
    var k = clamp(rider.t / RIDER_FALL, 0, 1), an = riderAnchor();
    return { x: lerp(rider.x0, an.x, k), y: lerp(rider.y0, an.y, k * k), a: lerp(rider.a0, an.a, k) };
  }

  /* called from the scoring block, once per pillar passed */
  function checkRescue() {
    if (state !== 'play') return;
    if (!rider) {
      if (passedN !== tune.rescueAt) return;
      var who = Doodads.rescuable(level.id);
      /* INCLUDING onto himself. rescuable() asks meets() and not
         isUnlocked(), so with IMP11 typed he can be flown before he has
         been carried - and he still drops, the way Saddam still hides
         behind the tenth stake and Koa still bounces in the popcorn for a
         player flying Saddam or Koa. The owner asked for exactly that
         (2026-10-17): the passkey opens his stall and takes nobody out of
         the world. The banner stays quiet under the passkey (hopOff), the
         save still learns his name. */
      if (!who) return;
      rider = { who: who, phase: 'hang', t: 0, x: player.x, y: CEIL + RIDER_R * 0.6,
                x0: 0, y0: 0, a0: 0, vx: 0, vy: 0, angle: 0, spin: 0, lag: 0, pop: 0 };
      Audio3.play('chirp');
      return;
    }
    if (rider.phase === 'ride' && passedN >= tune.rescueAt + (tune.rescueFor || 0)) hopOff();
  }

  function updateRider(dt) {
    var r = rider;
    r.t += dt;
    if (r.pop > 0) r.pop = Math.max(0, r.pop - dt * 4);
    if (r.phase === 'hang') {
      /* he shuffles along the lid to be over the player, and the shake is
         the struggle to let go. A few crumbs of plaster come down with him -
         FX.motes, the room's own dust, so the lid is whatever this bay's is */
      r.x = damp(r.x, player.x + 2, 0.002, dt);
      r.angle = Math.sin(r.t * 22) * 0.18;
      if (chance(dt * 16)) {
        particles.push({ x: r.x + rand(-6, 6), y: CEIL + 1, vx: rand(-10, 10), vy: rand(10, 40),
                         life: rand(0.3, 0.6), g: 300, col: chance(0.5) ? FX.motes : FX.motesHi });
      }
      /* only in play: a run that ends while he is still up there leaves
         him up there, wriggling, which is where he was */
      if (r.t >= RIDER_HANG && state === 'play') {
        r.phase = 'fall'; r.t = 0; r.x0 = r.x; r.y0 = r.y; r.a0 = r.angle;
      }
      return;
    }
    if (r.phase === 'fall') {
      if (r.t >= RIDER_FALL) landRider();
      return;
    }
    if (r.phase === 'ride') {
      /* pressed into the back when the carrier beats up, lifted off it a
         little when he drops - inertia, which is all that says he is a
         passenger and not a hat */
      r.lag = damp(r.lag, clamp(-player.vy / 340, -1, 1), 0.00002, dt);
      return;
    }
    if (r.phase === 'sit') {
      /* the room carries him off while the run is moving, and he bounces
         where he sits because he is pleased with himself */
      if (state === 'play') r.x -= speed * dt * tempo();
      r.y = FLOOR - RIDER_R * r.who.sprite.footOffset - Math.abs(Math.sin(r.t * 9)) * 2.5;
      if (r.x < -30) rider = null;
      return;
    }
    /* hop and lost: a free body falling to the table */
    r.vy += RIDER_G * dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    r.angle += r.spin * dt;
    var rest = FLOOR - RIDER_R * r.who.sprite.footOffset;
    if (r.y < rest || r.vy < 0) return;
    r.y = rest;
    if (r.phase === 'hop') {
      r.phase = 'sit'; r.t = 0; r.angle = 0; r.pop = 1;
      Audio3.play('bop');
    } else if (r.vy > 160) {
      /* one bounce and he lies where he fell */
      r.vy = -r.vy * 0.3; r.vx *= 0.5; r.spin *= 0.4;
    } else {
      r.vy = 0; r.vx = 0; r.spin = 0;
    }
  }

  /* ONTO THE BACK. The sentence says the whole rule, once: who, and for how
     long - the line under the score then counts it down. A gift's sentence,
     so it yields to a hazard's the way the hole's heads-up does: parked for
     the first free frame if the slot is busy, and only if nothing else is
     parked there already. */
  function landRider() {
    var r = rider, an = riderAnchor();
    r.phase = 'ride'; r.t = 0; r.pop = 1; r.lag = 1;
    Audio3.play('stomp');
    Screen.shake(1.5, 0.15);
    for (var i = 0; i < 10; i++) {
      particles.push({ x: an.x + rand(-6, 6), y: an.y + rand(-3, 3),
                       vx: rand(-50, 50), vy: rand(-60, -10), life: rand(0.25, 0.5), g: 200,
                       col: chance(0.5) ? r.who.accentLight : FX.puff });
    }
    var lines = [r.who.name + ' GRABS ON',                                   /* 21 ch at scale 2: 250px */
                 'KEEP HIM SAFE FOR ' + (tune.rescueFor || 0) + ' PILLARS'];  /* 28 ch, 167px */
    if (hazardWarn <= 0 && unlockBanner <= 0) { warnLines = lines; hazardWarn = 2.4; }
    else if (!pendingWarn) pendingWarn = lines;
  }

  /* SET DOWN SAFE: the count is reached, he lets go, and the stall opens.
     The unlock is takeMeet's to the letter - noteMeet remembers him in the
     same 'met' list, the passkey guard suppresses the banner and keeps the
     save, and the badge check runs either way. */
  function hopOff() {
    var r = rider, an = riderAnchor();
    r.phase = 'hop'; r.t = 0;
    r.x = an.x; r.y = an.y; r.angle = -0.25;
    r.vx = -45; r.vy = -320; r.spin = 0;
    Audio3.play('chirp');
    var who = Doodads.noteMeet(r.who);
    if (!who) return;
    if (!Doodads.masterKey()) {
      unlocked.push(who);
      announce('doodad', who);
      Audio3.play('unlock');
      Screen.shake(3, 0.35);
      for (var k = 0; k < 30; k++) {
        var a = rand(0, TAU), sp = rand(40, 170);
        particles.push({ x: an.x, y: an.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                         life: rand(0.5, 1.2), g: -50,
                         col: chance(0.45) ? UI.C.gold : (chance(0.5) ? who.accentLight : who.accent) });
      }
    }
    bank(Achievements.check());
  }

  /* THROWN OFF BY A DEATH, from die(). Nothing calls noteMeet, so the save
     never learns his name and the next run has him in the ceiling again.
     Still hanging is not lost - he had not let go - so that phase is left
     alone. The caption is the fled one, for the fled one's reasons, and it
     stays up longer because it lands inside a death's own flash and shake. */
  function loseRider() {
    var r = rider;
    if (!r || (r.phase !== 'fall' && r.phase !== 'ride')) return;
    var at = r.phase === 'fall' ? riderFallAt() : riderAnchor();
    r.phase = 'lost'; r.t = 0;
    r.x = at.x; r.y = at.y; r.angle = at.a;
    r.vx = rand(-60, -20); r.vy = -200; r.spin = rand(5, 8) * (chance(0.5) ? -1 : 1);
    fledName = r.who.name + ' FELL OFF';
    var half = Math.min(VW / 2, Math.ceil(Font.measure(fledName, 1) / 2) + 2);
    fledX = clamp(at.x, half, VW - half);
    fledY = Math.max(CEIL + 6, at.y - 22);
    fledPop = 1.6;
  }

  function drawRider(ctx) {
    var r = rider, x, y, a, frame = true, o = null;
    if (r.phase === 'fall') {
      var f = riderFallAt();
      x = f.x; y = f.y; a = f.a;
    } else if (r.phase === 'ride') {
      var an = riderAnchor();
      x = an.x; y = an.y + r.lag * 1.5; a = an.a;
      /* he cheers on the beat: his open mouth is his flap frame */
      frame = player.flapTimer > 0;
      var sq = 1 - r.lag * 0.12 - r.pop * 0.2;
      o = { squashX: 1 / sq, squashY: sq };
    } else {
      x = r.x; y = r.y; a = r.angle;
      frame = r.phase !== 'lost';
      if (r.pop > 0) o = { squashX: 1 + r.pop * 0.25, squashY: 1 - r.pop * 0.2 };
    }
    Doodads.draw(ctx, r.who.id, x, y, RIDER_R, a, frame, o);
  }

  /* the line under the score while he is aboard, in the stay's place and
     on the stay's terms: a PASSED banner still wins it, and it is clamped
     so the frame he lets go on cannot print a negative */
  function drawCarry(ctx, y) {
    if (state === 'dead' || state === 'entry') return;
    var left = Math.max(0, tune.rescueAt + (tune.rescueFor || 0) - passedN);
    UI.text(ctx, rider.who.name + ': ' + left + ' TO GO', VW / 2, y,
            { align: 'center', colour: rider.who.accentLight, shadow: UI.C.shadow });
  }

  /* THE ICE, SEEN. A block round him on the pixel layer, OVER the smooth
     doodad so he reads as inside it: a translucent cube a few pixels
     bigger than his drawn body all round, its top and left faces catching
     the light and its bottom and right going deep, frost speckled on it
     off its own seed, two glints, and one jagged crack per pillar passed
     running in from an edge. It never turns - he tilts inside it, the ice
     does not - and it shudders for a moment on each crack. Nothing about
     it is boxed: the hitbox is his, and a block that killed at its corners
     would be a bigger doodad, which is not what the owner asked for. */
  var ICE_CRACKS = [
    [[-1, -1], [-0.45, -0.3], [-0.55, 0.05], [-0.1, 0.2]],
    [[1, -0.6], [0.5, -0.35], [0.35, 0.15], [0.6, 0.45], [0.2, 0.7]],
    [[-0.2, 1], [-0.1, 0.55], [0.25, 0.4], [0.05, -0.05]]
  ];

  function drawIce(ctx) {
    if (state !== 'play' && state !== 'paused') return;
    var h = Math.round(bodyR() + 5);
    var j = ice.jolt > 0 ? (Math.floor(ice.t * 60) % 2 ? 1 : -1) : 0;
    var x0 = Math.round(player.x) - h + j, y0 = Math.round(player.y) - h, s = 2 * h;
    var a = ctx.globalAlpha, i, k;
    /* the body of it: pale, mostly clear */
    ctx.globalAlpha = a * 0.34;
    ctx.fillStyle = ICE_MID;
    ctx.fillRect(x0 + 1, y0 + 1, s - 2, s - 2);
    ctx.globalAlpha = a * 0.28;
    ctx.fillStyle = ICE_HI;
    ctx.fillRect(x0 + 2, y0 + 2, Math.round(s * 0.45), Math.round(s * 0.3));
    /* the faces: lit top and left, deep bottom and right, chamfered corners */
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle = ICE_HI;
    ctx.fillRect(x0 + 2, y0, s - 4, 1);
    ctx.fillRect(x0, y0 + 2, 1, s - 4);
    ctx.fillStyle = ICE_PALE;
    ctx.fillRect(x0 + 1, y0 + 1, 1, 1);
    ctx.fillStyle = ICE_DEEP;
    ctx.fillRect(x0 + 2, y0 + s - 1, s - 4, 1);
    ctx.fillRect(x0 + s - 1, y0 + 2, 1, s - 4);
    ctx.fillRect(x0 + s - 2, y0 + s - 2, 1, 1);
    ctx.globalAlpha = a * 0.55;
    ctx.fillStyle = ICE_EDGE;
    ctx.fillRect(x0 + 3, y0 + s, s - 6, 1);
    ctx.fillRect(x0 + s, y0 + 3, 1, s - 6);
    /* frost speckle, off the block's own seed so it holds still - a
       mulberry32 stream reseeded every frame, because the engine names no
       level's helpers and a paused frame drawn twice must look the same */
    ctx.globalAlpha = a * 0.8;
    ctx.fillStyle = ICE_HI;
    var rng = mulberry32(ice.seed);
    for (i = 0; i < 9; i++) {
      ctx.fillRect(x0 + 2 + Math.floor(rng() * (s - 4)), y0 + 2 + Math.floor(rng() * (s - 4)), 1, 1);
    }
    /* the glints: two short diagonals up on the lit corner */
    ctx.globalAlpha = a;
    for (k = 0; k < 4; k++) ctx.fillRect(x0 + 4 + k, y0 + 7 - k, 1, 1);
    for (k = 0; k < 2; k++) ctx.fillRect(x0 + 9 + k, y0 + 5 - k, 1, 1);
    /* the cracks, one a pillar, white on a dark hairline */
    for (i = 0; i < Math.min(ice.cracks, ICE_CRACKS.length); i++) {
      var c = ICE_CRACKS[i];
      for (k = 0; k + 1 < c.length; k++) {
        iceLine(ctx, x0 + h + c[k][0] * (h - 1), y0 + h + c[k][1] * (h - 1),
                x0 + h + c[k + 1][0] * (h - 1), y0 + h + c[k + 1][1] * (h - 1));
      }
    }
    ctx.globalAlpha = a;
  }

  function iceLine(ctx, ax, ay, bx, by) {
    var n = Math.max(1, Math.round(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (var i = 0; i <= n; i++) {
      var px = Math.round(lerp(ax, bx, i / n)), py = Math.round(lerp(ay, by, i / n));
      ctx.fillStyle = ICE_EDGE;
      ctx.fillRect(px + 1, py + 1, 1, 1);
      ctx.fillStyle = ICE_HI;
      ctx.fillRect(px, py, 1, 1);
    }
  }

  /* a cold light round the block, on the room layer behind him, as the
     lime's and the spin's are */
  function drawIceGlow(ctx) {
    if (state !== 'play' && state !== 'paused') return;
    var r = 30 + 3 * Math.sin(t * 5);
    var g = ctx.createRadialGradient(player.x, player.y, 2, player.x, player.y, r);
    g.addColorStop(0, 'rgba(' + ICE_GLOW + ',0.30)');
    g.addColorStop(0.6, 'rgba(' + ICE_GLOW + ',0.12)');
    g.addColorStop(1, 'rgba(' + ICE_GLOW + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(player.x - r, player.y - r, r * 2, r * 2);
  }

  /* the line under the score while he is frozen, in the rider's slot and
     on the rider's terms */
  function drawIceLine(ctx, y) {
    if (state === 'dead' || state === 'entry') return;
    UI.text(ctx, 'FROZEN: ' + ice.left + (ice.left === 1 ? ' PILLAR' : ' PILLARS') + ' TO BREAK OUT',
            VW / 2, y, { align: 'center', colour: ICE_MID, shadow: UI.C.shadow });
  }

  /* ---------------------------------------------------------- watchful

     SHE SEES IT COMING. Three marks, and each one says one thing:

       a `!` over a hazard that is going to hit her. It rides on the thing
         itself every frame, and it is lit only when the thing's REAL
         future comes within TAG_LIT px of where she is now: the level's
         own stepDrop, run ahead on a copy of the room with the thing's own
         dice (foresee). Move out of the way and it goes out.
       a white dotted line under everything loose near her, LAID ON THE
         ROOM: the thing's real route through the room from where it is
         now - the same forecast, drawn - standing still against the
         scenery and scrolling with it, while the thing travels along it
         and eats it as it goes. An egg's runs straight down to a small
         bracket on the floor where it will land; a kernel's runs down to
         where it first comes down and, once it is hopping, hops along the
         cushion; lint's wanders down, a feather's sways, a pellet's runs
         its flight line and a silver one's bends after her. It ends where
         its thing comes down, bursts or leaves - a falling thing's runs to
         its foot whichever side of her that is, and whether or not it is
         going to hit her, as the original's column did - or where the
         forecast has it meet something it would bounce off or be kicked
         sideways by (THE CUT, below); a hopping thing's and a pellet's
         stop 24px behind her, and a pellet's stops short of her while its
         `!` is up. It goes, as the original's did, once its thing is
         behind her.
       a star in a gift's own colour where a gift is about to appear,
         before it exists - on the lid where the next drop will let go, when
         that drop is a gift (it is decided SHED_LEAD seconds early, for
         everybody: see spawnDrops), with the fall it will take already
         hanging under it as a dotted line in the same colour; at the right
         edge at the height of a spare life still off screen; on a Cupman's
         gun when the pellet he has loaded is a gift. Once a gift is in the
         air its own line goes on in its colour until it is caught, so the
         heads-up runs from the star to her beak. The colour IS the news:
         red the heat, green the lime, yellow the bonus, purple the spin,
         blue a spare life - her own legend, the same on every bay.

     HOW SHE CAME TO THIS. Her first rework (2026-11-01) drew the forecast
     as strings of ringed beads across the room, five at once, with a
     bracket closing on her own column, a foot for each, a door at the right
     edge for the next gap and a sparkle for every gift: every mark true to
     the pixel, and sent back as hard to follow and as often in the way as
     helpful. The second (2026-11-02) drew only a `!` and a small mint star.
     The owner kept the `!` exactly as it is, found the star barely
     noticeable, and asked (2026-11-04) for two things more: a heads-up that
     says WHAT the gift will be, by colour, and her ORIGINAL dotted lines
     back - the faint white dashes she first had under every falling thing,
     which he had sent back only because they always ran straight down
     whatever the thing really did. The first true lines (that same day)
     were laid on the SCREEN: each dot was where the thing would be on the
     screen at a fixed moment, a bead every thirtieth of a second, so an
     egg falling straight down drew a diagonal sweeping left across the
     screen while the room scrolled under it, and a Couch full of popcorn
     shimmered. He sent them back the same day: "I would prefer stationary
     paths like the ones they had before, moving with the screen, and still
     accurately showing their route", with no glitching when the drops come
     thick. So the lines are the original's again, in the original's frame -
     the room's - and each one follows its thing's true route through it.

     WHY THE LINES LOOK THE WAY THEY DO. The original's dashes exactly: 1 x
     2 px, its white at its alpha, one every LINE_PITCH px, nothing round
     them, and its bracket on the floor where a thing comes down - the old
     dashes were never in anyone's way, the ringed beads were. Three at
     once at most, the nearest first (a gift's own coloured line besides).
     On the ROOM layer, so she, the `!`, the stars and the score are all
     over them and a line can never cover any of them.

     IN THE ROOM'S FRAME. The forecast steps its copy of the room exactly
     as moveObstacles steps the real one, scroll and all, and adds back what
     the copy has scrolled (S), so every sample it keeps is a point in the
     ROOM, measured from where the room stood at the pass (scroll0). A point
     is drawn at that, less what the room has scrolled since - so it slides
     left with the scenery, rounded the way the drops are rounded, and a
     dash and the kernel sitting on it move by the same pixel on the same
     frame. Between passes nothing is worked out again: the same points are
     slid on.

     AND BY DISTANCE, NEVER BY TIME. The dashes are laid along the route by
     how far the thing has travelled, on a ruler fixed to where it was born:
     every drop carries an odometer (ob.ruler, kept in updateWatch) that reads
     0 at the floor's rung straight under its birth, and a dash goes
     wherever the ruler reads a multiple of LINE_PITCH. A straight fall's
     dashes therefore sit on FLOOR - 4, FLOOR - 8 ... - the very rows the
     original stepped up from the ground, for the same reason it gave: a
     dotted line anchored to something that moves re-phases every frame and
     crawls. This is what holds a busy Couch still. The game's step is the
     real frame time and a real frame clock wobbles, so WHEN a kernel
     bounces shifts by up to a frame from one forecast to the next - but
     WHERE it bounces hardly at all, a pixel of drift at most. A dash laid
     by distance moves no more than the route under it; the screen-frame
     beads, laid by time, moved every later dot by a frame's travel (2-3 px)
     on one frame in ten on the Couch.

     THE CUT. A route is drawn only as far as the forecast's first meeting
     with something the thing would bounce off - within LINE_TOUCH of
     another drop, LINE_MEET of a hider, or a sideways kick in one step
     (LINE_KICK: a plank's side or cap, a stove's blast). What a collision
     does is chaotic (a tenth of a pixel either way and a kernel goes off
     the other way), so the forecast changes its mind about one from pass
     to pass, and a line drawn past it bent about with every change; beyond
     a collision nothing is promised, and the line simply stops there. And
     a cut HOLDS (layPath): no later forecast draws the line past it until
     the thing gets there, so a tail beyond a near miss does not blink on
     and off. A falling thing's line stops where it first comes down, at
     its foot: its hops are drawn once it is hopping. None of this ends the
     forecast while the `!` is still judging - the copy is stepped as it
     always was through the whole of TAG_T (cutSteps), so the `!` sees the
     same room it always saw.

     WHEN A ROUTE REALLY CHANGES - a kernel clicks another, grazes a cap or
     meets the koala, the mop pulls a crumb, a silver pellet re-aims, she
     catches a pepper and the room's pace bends a pellet's route - the next
     pass lays the new route and the dashes after the change move to it
     (the ones before it stay where they were: they are laid from the
     thing's side). No crossfade, and no holding on to a route known to be
     wrong - only to where it was last known to end: the line is the
     forecast, and the cut keeps the part of it most prone to changing its
     mind off the screen.

     What she sees is what will happen if she does nothing: everything is
     foreseen against her standing where she is now - a pellet that curves
     after her included - and a meeting the heat would cook is no hit
     (foresee). */

  var WATCH_INK  = '#1d3325';   /* her accentDark: the outline both marks share,
                                   so the two read as one hand's marks */
  var WATCH_HI   = '#f2fff8';   /* the ! itself, and the glint at a star's heart
                                   and tips: sight-white, never a gift's colour,
                                   and the one colour that stands off every wall
                                   in the game */
  /* (WATCH_STAR, her mint, was the old star's heart. A star is in its gift's
     colour now, and her own green beside the lime's would be the one pair a
     player could misread.) */
  var WATCH_A    = 0.9;         /* alpha of both marks: solid enough to read on
                                   the brightest plaster, a hair short of a sticker */
  var TAG_T      = 1.2;         /* seconds ahead a hazard is run. Long enough to
                                   steer away from, short enough that a tag is
                                   never a promise about a room that has moved on.
                                   Never above 2.0: the further out, the more a
                                   tag reads as a lie the moment she moves. Built
                                   at 1.5, where the Ceiling's slow lint kept a
                                   ! up on 0.71 of frames, most of them on tufts
                                   a flap would carry her clear of; 1.2 took that
                                   to 0.59 and still warned of every hit
                                   (headless, 8 seeds x 40s, 2026-11-02) */
                                /* (the step a hazard is run in is sightDt now -
                                   the real frame step, smoothed, see SIGHT_EASE
                                   - so read TAG_DT below as sightDt) */
  var TAG_CHECK  = 6;           /* nearest hazards forecast per pass - the cost
                                   of a pass is this times TAG_T / TAG_DT steps */
  var TAG_MAX    = 3;           /* ! on screen at once: more is a curtain */
  var TAG_LIT    = 20;          /* px from her centre that lights a tag: HIT_R 11,
                                   plus a small thing's half-width, plus a margin */
  var TAG_CLEAR  = 30;          /* px that clears it again. The gap between the
                                   two is the hysteresis that stops a tag
                                   flickering on a thing that grazes the edge */
  var TAG_HOLD   = 0.35;        /* seconds a lit tag stays lit at least, so a
                                   single good flap does not wink it out */
  var TAG_FADE   = 0.15;        /* seconds it fades out: going out, not vanishing */
  var TAG_POP    = 0.10;        /* seconds it sits 2px high when it appears - the
                                   only flourish, and the only one it needs */
  var TAG_NEAR   = 18;          /* px from her centre inside which a lit thing
                                   loses its ! - HIT_R 11, a small thing's
                                   half-width and a hair: it is touching her by
                                   then, not coming, and the block would stand
                                   over her own head and read as her alarm */
  var STAR_WINK  = 0.15;        /* seconds per twinkle phase of the star */
  var STAR_GUNS  = 2;           /* gun stars at once, nearest Cupman first */
  var STAR_MAX   = 3;           /* stars at once, all told: the lid's, the edge's,
                                   then the guns' with what is left */
  var STAR_LIFT  = 11;          /* px a gun's star sits above his muzzle. A star
                                   ON the muzzle sits on the barrel and drowns
                                   in its flash; 8 cleared both for the old 7px
                                   star, and the 13px one needs 3 more */
  var STAR_APART = 20;          /* px within which a Cupman's gun puts out the
                                   right edge's star: beside his gun it reads
                                   as his, the promise of a gift pellet */
  var STAR_POP   = 0.10;        /* seconds a new star sits 2px high - the `!`'s
                                   pop, so the two marks share one entrance */
  var STAR_CRY   = 'ready';     /* the soft blip when a star first appears for a
                                   gift (the 0.05s triangle, the quietest sound
                                   in the game). '' silences it - the one-word
                                   revert if it is not wanted */
  var STAR_CRY_GAP = 0.6;       /* seconds between two blips at least, so a fort
                                   full of loaded guns is not a chime */
  var STAR_CLEAR = 9;           /* px round the lid's star where no dot is drawn:
                                   the line hangs UNDER it, not through it */
  var STAR_HUD_Y = 15;          /* where the lid's star goes, at the same x, when
                                   the score is in the way: UP, onto the lid
                                   itself, right over the spot the gift will
                                   let go of. Stars are drawn over the HUD (so
                                   nothing hides a `!`), and on the Counter,
                                   where the lid lets go 140 to 250px in from
                                   the edge, a quarter of the lid's stars sat
                                   on the digits. Down was tried first and is
                                   all taken: the score pops to size 4 at every
                                   plank and pushes the chase line to rows
                                   66-73, the heat's and the lime's gauges own
                                   rows 79-98 while they count down, and the
                                   banners start at 94. Up, the score reaches
                                   no higher than row 23 (popped, outlined and
                                   waving with the heat), the lives sit in the
                                   far corner, and the star's rows are 7-21,
                                   its 2px entrance included. Its line hangs
                                   from it down behind the digits */
  var STAR_HUD_PAD = 12;        /* px either side of the popped score that move
                                   the lid's star down: the size-4 digits'
                                   outline (4), the star's half-width (6) and
                                   2 more, one of air and one for rounding */

  /* HER LEGEND, the same on every bay. Not the gifts' own paint, because
     that changes with the room - the heat is orange on most bays and GREEN
     on the Canopy - and a colour that means two things means nothing. The
     owner's five words, used as given; blue for a spare life rather than
     its own jade, because jade sits between her mint and the lime and is
     the one colour a player could misread. */
  var GIFT_COL = { spicy: '#ff4b3b',    /* red: the heat */
                   sour:  '#86f04c',    /* green: the lime - a saturated green,
                                           not her mint */
                   gold:  '#ffd942',    /* yellow: the +5 */
                   whirl: '#cf7bff',    /* purple: the spin */
                   life:  '#5ab4ff' };  /* blue: a spare life */

  var LINE_T     = 1.5;         /* seconds of hops or flight shown ahead of a
                                   thing already hopping, or a pellet. One hop
                                   is 1.0 to 1.6s, so about a hop and a half
                                   shows, and a kernel hopping nearly in place
                                   retraces its one arc at most twice - 4px
                                   dashes on an arc 20 to 46px high, which
                                   reads as one arc and not a scribble. Built
                                   at 2.0, where the Couch was three and four
                                   hop chains at once and her sight cost a
                                   phone four times what the `!` alone had;
                                   1.2 saves nothing measurable. Above TAG_T,
                                   always: no line's copy is let go before the
                                   `!`'s window is over (cutSteps), so the `!`
                                   sees the very room it saw before there were
                                   lines in the room's frame */
  var LINE_FALL  = 4.5;         /* seconds a FALLING thing is run to find where
                                   it comes down - its line goes the whole way,
                                   lid to foot, as the original's did. A Coop
                                   egg takes 3.5s and the Ceiling's lint about
                                   3.6; nothing in the game takes longer. (At
                                   LINE_T, the screen-frame lines cut a Coop egg
                                   to a 40px stub with no foot.) */
  var LINE_PITCH = 4;           /* px of route between one dash and the next: the
                                   original's 4. On a straight fall that is the
                                   original's rows exactly; on an arc it is 4px
                                   along the arc. 3 is denser and still the
                                   same family; 5 starts to read as beads */
  var LINE_TOUCH = 8;           /* px: a route is drawn only up to where the
                                   forecast has its thing this close to another
                                   loose drop - a kernel touches a kernel at 7
                                   (the Couch's PAIR_D), and 1 more. Beyond the
                                   meeting nothing is promised: the click is
                                   decided by a tenth of a pixel, the forecast
                                   changes its mind about it from pass to pass,
                                   and a line drawn past it bent with every
                                   change - the whole of what was left of the
                                   Couch's shimmer once the dashes were laid by
                                   distance (dashes still frame to frame
                                   96.9-98.5% before the cut, 99.9-100 with it,
                                   the kick and the hold, under a wobbling
                                   60Hz clock, 2026-11-04). 10
                                   cuts earlier and calmer, 6 lets more of the
                                   chaos through. Only where the level moves its
                                   own drops: under the engine's plain gravity
                                   nothing falling touches anything */
  var LINE_MEET  = 20;          /* px across: the same, for a hider standing in
                                   the thing's way (the Couch's koala, whom the
                                   popcorn clicks off - its own gate is 20) */
  var LINE_KICK  = 12;          /* px/s: and the same where the level KICKS the
                                   thing sideways in one step, up off the floor
                                   - off a plank's side or cap, out of a
                                   stove's blast. Whether a falling crumb
                                   grazes a stool's leg is decided by a tenth
                                   of a pixel exactly as a click is, and on the
                                   Floor, where the mop draws every crumb
                                   sideways into the stools, a route drawn past
                                   a graze swung by up to 20px from one
                                   forecast to the next. A kick off a plank
                                   sets the sideways speed to 18px/s at least;
                                   nothing smooth in the game changes it by
                                   more than 7.3 in a step (the mop's suction,
                                   at the slowest frame the game allows), and
                                   the levels that sway a thing (lint, a
                                   feather, the TV's bands) move it, not its
                                   speed. Like the others, only where the level
                                   moves its own drops */
  var LINE_MAX   = 3;           /* hazard lines at once, the nearest first. The
                                   original drew four; with the paths no longer
                                   straight, four on the Couch was a hop chain
                                   per kernel in the room, and at the real odds
                                   it averaged more than three lines a frame
                                   there. Three takes that to 2.4 and leaves
                                   every other bay as it was (none of them
                                   averages near three hazards at once) */
  var LINE_GIFTS = 2;           /* gift lines at once; a gift waiting on the lid
                                   takes the first */
  /* (LINE_BEAD and LINE_DOT_PX went with the screen-frame lines: a dot was
     a moment on her clock, a bead every 1/30s, thinned to about 5px apart
     by the thing's speed. Spaced by TIME, every dot after a bounce moved
     whenever the bounce's timing did, and a wobbling frame clock moves it
     by up to a frame on every forecast. The dashes are spaced by distance
     now - LINE_PITCH - and nothing about them hangs off a clock.) */
  var LINE_COL   = '#cfe9dd';   /* the original's white dashes, exactly */
  var LINE_A     = 0.4;         /* and their alpha, exactly */
  var LINE_GIFT_A = 0.6;        /* a gift's line is the heads-up, so a touch
                                   brighter than a hazard's */
  var LINE_SHADE_K = 0;         /* a pixel of ink beside each dash (and a row
                                   under each foot), as a part of its alpha: a
                                   drop shadow, not a ring. 0, because the
                                   owner asked for the original's dashes and
                                   the original had none. THE KNOB IS KEPT for
                                   the pale walls: the white is lost on the
                                   Island's marble and the Whiteboard's board
                                   exactly as the original's was (the foot
                                   still reads on the marble, and the wall
                                   part of the column does). The screen-frame
                                   lines ran at 0.75 (0.3 under a white dash),
                                   and that is the number to try if he asks */
  var LINE_FADE  = 0.4;         /* seconds over which the far end fades in, so a
                                   line never pops at its horizon */
  var LINE_GAP   = 8;           /* px kept clear round the thing at least (half
                                   its width and 2 more, if that is wider), so
                                   the line never sits on the egg */
  var LINE_PAST  = 24;          /* px past her column the forecast lets a thing
                                   go, the way it is going - the `!`'s own 24.
                                   A pellet's line ends there, and a hopping
                                   thing's, whether or not it meets her on
                                   the way; a falling thing's runs on to its
                                   foot, drawn only (ON PAST HER, foresee) */
  var FOOT_A     = 0.75;        /* the landing bracket's alpha: the original's */
  var FOOT_UP    = 24;          /* px over the floor a thing that LANDS can come
                                   to rest at and still be on the floor, and
                                   get its foot: the tallest thing that stands
                                   on the floor once down, the Counter's 43px
                                   knife on its point, has its middle 22.5px up
                                   (and a step's fall more, by where in a frame
                                   it got there). At 12 the foot under a knife
                                   came and went with that last step - about
                                   once a second on the Counter. Everything
                                   else comes to rest within 4px of the floor,
                                   and nothing lands on a shelf or a lid (that
                                   is a 'pop' - a burst, a stick - and has no
                                   foot), measured on every bay 2026-11-05 */
  var WATCH_EVERY = 1 / 30;     /* seconds between forecasts: every second frame
                                   at 60Hz, as before, every fourth at 120 */
  var WATCH_NEAR = 40;          /* px: a neighbour in the forecast (a loose
                                   thing with no line and no verdict owed) is
                                   run only while it is within this of
                                   something that has one, and is taken out of
                                   the copy the first step it is not. A kernel
                                   touches a kernel at 7px. Tried at 16, 24 and
                                   40 against running every one: 40 lost
                                   nothing - paths as true to the real thing,
                                   dots as still, the same `!` (Couch and
                                   Floor, 8 seeds, 2026-11-04) - and it saves
                                   a quarter of the Couch's forecast steps */
  var SIGHT_MIN  = 1 / 144;     /* the frame step she foresees in is the real */
  var SIGHT_MAX  = 1 / 30;      /* one, clamped to what the game allows and */
  var SIGHT_EASE = 0.1;         /* smoothed by this much a frame, so a bounce in
                                   the forecast lands on the step the real one
                                   will, on a 60Hz phone and a 120Hz one alike */

  var watchMs = 0;              /* what her sight cost this frame, in ms, for inspect() */
  var watchTags = [];           /* live drops wearing a !, nearest first */
  var watchStars = [];          /* { x, y, at: 'lid' | 'edge' | 'gun', kind, col, born } */
  var starPool = [];            /* the star records, reused so a frame makes no garbage */
  var watchDots = [], dotPool = [];    /* { x, y, rx, ry, pend, col, a, kind, b, ob }: the dashes to draw */
  var watchFeet = [], footPool = [];   /* { x, rx, col, a, kind, ob }: the landing brackets */
  /* the forecast's paths, one record per line: { ob, pre, kind, col, xs, ys,
     t0, ta, dt, scroll0, odo0, hops, tmax, cut, cutWhy, end, live, right,
     footX, footT, shown, dxs, dys, dts, dbs } - sample i of xs/ys is the
     ROOM point (x measured from where the room stood at the pass, scroll0)
     the thing will be at t0 + ta + i * dt on watchClock; samples past `cut`
     are forecast but not drawn; dxs/dys/dts/dbs are the dashes laid along
     the drawn part (layPath): room point, when the thing gets there, and
     the ruler mark it sits on */
  var paths = [], pathPool = [];
  var sightDt = 1 / 60;         /* the real frame step, smoothed: the forecast's step */
  var sightSeen = false;        /* has sightDt been given a first frame this run */
  var watchClock = 0;           /* seconds of play she has watched: what says how
                                   far along its line a thing has got (the
                                   dashes it has eaten) - never where a dash is */
  var watchTick = 0;            /* frames until the next forecast */
  var starCryAt = -9;           /* scene clock of the last blip */
  /* the forecast's scratch, kept between passes for the same reason */
  var tagPick = [], tagGhosts = [], tagSlot = [], gunPick = [];
  var tagLive = [], tagSeen = [], tagHitT = [], tagRight = [];
  var giftPick = [], ghostPath = [], touchIdx = [], meetIdx = [], actIdx = [];
  var contC = [], contT = [], contP = [];   /* the copies run on past her: copy, twin, path */
  var cutSteps = 0;             /* a cut line's copy is run at least this many steps:
                                   the `!`'s window and one more (foresee) */
  var sightPx = 0, sightPy = 0; /* where she is at the pass, for traceStep */

  /* WHAT CAN WEAR A `!`: a loose thing that can still hurt her. Not a gift
     (isPowerUp - she is never told to dodge a present), not a thing that
     has burst, been carried off by a crow or retired by its level. A SHOT
     counts anywhere on screen, behind her too, because a pellet fired by a
     Cupman she has already passed comes at her from behind; anything else
     counts from just behind her column on out past the right edge, where
     the next drops are already falling. A kernel that has reached the
     cushion and is still hopping counts like any other: its hops are as
     settled as its fall. The things the arts move in stepWorld - the pole,
     the mop, the ketchup, the cooktop, the machines - are not drops and are
     never tagged; they have the room's own warnings. */
  function tagCandidate(ob) {
    if (ob.type !== 'drop' || ob.broken > 0 || ob.held || ob.gone || isPowerUp(ob)) return false;
    if (ob.shot) return ob.x > -16 && ob.x < VW + 40;
    return ob.x > player.x - 12 && ob.x < VW + 40;
  }

  /* WHAT GETS A COLOURED LINE: a gift in the air, on tagCandidate's terms -
     a pellet anywhere on screen, anything else from just behind her on out
     past the right edge - and never one that has burst, is in a crow's
     talons or has been retired. */
  function giftCandidate(ob) {
    if (ob.type !== 'drop' || ob.broken > 0 || ob.held || ob.gone || !isPowerUp(ob)) return false;
    if (ob.shot) return ob.x > -16 && ob.x < VW + 40;
    return ob.x > player.x - 12 && ob.x < VW + 40;
  }

  /* what kind of gift a thing is, in collide()'s order (the heat, the gold,
     the lime, the spin - the first it has is what catching it does), 'life'
     for a spare life, '' for anything else; and that kind's colour in her
     legend, white for '' */
  function kindOf(ob) {
    if (ob.type === 'boon') return 'life';
    return ob.spicy ? 'spicy' : ob.gold ? 'gold' : ob.sour ? 'sour' : ob.whirl ? 'whirl' : '';
  }
  function kindCol(kind) { return GIFT_COL[kind] || LINE_COL; }

  /* A COPY OF THE ROOM, for a forecast to step. Shallow copies are enough:
     no stepDrop mutates an array or object hanging off a drop, it only
     replaces them (audited 2026-11-01, every bay). `run` gets its own born
     queue, which is thrown away, and its own LEDGER, copied one level deep,
     because the steps that count write into objects hanging off it (the
     Counter's stats, the Floor's mop). Nothing a forecast does reaches the
     real game. */
  function copyOf(ob) {
    var c = {};
    for (var k in ob) if (Object.prototype.hasOwnProperty.call(ob, k)) c[k] = ob[k];
    return c;
  }

  function ledgerCopy(L) {
    var c = {};
    for (var k in L) {
      if (!Object.prototype.hasOwnProperty.call(L, k)) continue;
      var v = L[k];
      c[k] = Array.isArray(v) ? v.slice() : (v && typeof v === 'object' ? copyOf(v) : v);
    }
    return c;
  }

  /* a fresh path record off the pool: a pass makes at most a handful, and
     the records and their sample arrays are reused pass after pass.

     How far it runs is decided here, by what the thing is doing now. A
     thing already HOPPING (ob.landed) or a PELLET is run LINE_T ahead and
     its line fades in at the far end. A thing still FALLING is run until
     it comes down, up to LINE_FALL. A line that is cut, or comes down,
     sooner is run on through the `!`'s window and no further (traceStep),
     so through that window every copy is stepped exactly as it always was.

     odo0 is where the thing's odometer stands now: the ruler the dashes are
     laid on (layPath). A thing with no reading yet - the gift still on the
     lid - starts where its odometer WILL start the frame it is born, so
     its dashes do not move when it lets go. */
  function newPath(ob, pre) {
    var p = pathPool[paths.length] ||
            (pathPool[paths.length] = { xs: [], ys: [], dxs: [], dys: [], dts: [], dbs: [] });
    p.ob = ob; p.pre = pre;
    p.kind = kindOf(ob); p.col = kindCol(p.kind);
    p.xs.length = 0; p.ys.length = 0;
    p.dxs.length = 0; p.dys.length = 0; p.dts.length = 0; p.dbs.length = 0;
    p.t0 = watchClock; p.ta = 0; p.dt = sightDt;
    p.scroll0 = scroll;
    p.odo0 = ob.ruler ? ob.ruler.s : ob.y - (FLOOR - 4);
    p.hops = !!ob.landed;
    p.tmax = (p.hops || ob.shot) ? LINE_T : LINE_FALL;
    p.kmax = Math.ceil(p.tmax / p.dt);      /* the same, in the forecast's steps */
    p.cut = 0; p.cutWhy = ''; p.shx = 0;
    p.end = ''; p.live = true; p.cont = false; p.contK = 0; p.right = true; p.footX = NaN; p.footT = 0; p.shown = false;
    p.herI = -1; p.nearI = 0; p.nearD2 = Infinity; p.litN = 0;
    paths.push(p);
    return p;
  }

  /* THE PELLET'S STOP. A pellet whose forecast reaches her stops short of
     her - once it has reached her it is out of her story - but only while
     its `!` is up (lineList), so its line's end changes when the `!` does
     and not before. Drawn at the raw forecast, as a falling thing's column
     was, the end went from short of her to 24px past her and back as she
     flapped, seven times a minute on the Fort, where the `!` it agreed with
     kept still (it is held on at least TAG_HOLD, and comes off only once
     the forecast is clear by TAG_CLEAR). So every pellet's route is run on
     through her to where one that misses her is let go of (THROUGH HER,
     below), and traceStep notes where along it the pellet first comes
     within TAG_LIT of her (herI) - or, if it never does, where it comes
     nearest (nearI) - and layPath how many dashes come before that (litN):
     the line while its `!` is up. The two meet as the forecast's nearest
     approach crosses TAG_LIT, so a `!` held on over a pellet that will now
     just miss her does not make its line jump. As the `!` judges, it is
     measured on the screen, against her standing where she is. */

  /* ONE STEP OF A LINE, after its copy has taken it: the sample written
     down, in the room (S, and shx - see THE BOUNCE'S PHASE), and the line's
     own ends looked for. `end` is what the step already ended it with, if
     anything; the line's end is returned. `twin` is the copy a thing run on
     past her leaves behind in the room, which it must not be cut against.

     THE CUT, where the level moves its own drops: the first sample at which
     the forecast has this thing within LINE_TOUCH of another loose drop
     still in the copy, within LINE_MEET across of a hider still in play, or
     kicked sideways (LINE_KICK), is the last one drawn. The x test first,
     because it throws out nearly everything. Once cut - or once a falling
     thing is down - the line has nothing left to show, so its copy is run
     no further than here, or than one step past the `!`'s whole window
     (cutSteps), whichever is later: through that window it is stepped
     exactly as it always was, so the room every verdict is reached in is
     the room it always was, and after it nobody is owed anything. (Run on
     to LINE_T as before, a cut line cost the Couch a fifth more steps for
     nothing anyone could see.) A copy run on past her (twin set) is read
     by nothing in the room, so it stops the step its line does.

     WHERE IT COMES DOWN: the step it comes off the floor - its y down there
     and the level's bounce flag up, so a kick off a cap or the koala is not
     taken for a landing. One foot per line, the first, and never past a
     cut. For a kernel already hopping that is its NEXT touchdown, and the
     foot hops on with each bounce. For a thing still falling it is where
     its line stops: its hops are drawn once it is hopping, from the
     cushion. (A thing that lands without a bounce flag - the Bar's cork,
     coming to rest - gets its foot from 'land'.)

     THE BOUNCE'S PHASE. A thing comes off the floor on the frame after it
     reaches it, so where in the room it bounces depends on where in a frame
     it got there: up to a whole frame's travel after the moment it
     touched. A real frame clock wobbles, so from one forecast to the next
     that guess moves, and every dash after the bounce moved with it. So the
     route is drawn bouncing where it touched (the part of this step it took
     to reach the floor, bf, from how far it fell against how far it was
     going to) plus HALF a step's travel - the bounce the real thing makes
     on average, whatever its frames do - and everything after the bounce
     is moved the same (shx). The copy itself bounces where it bounces: this
     is the drawing only. For popcorn, 56px/s across at most, it is under a
     pixel either way; it is there for anything quicker. */
  function traceStep(p, c, twin, k, dt, S, end, hop, y0, vx0, vy0) {
    var i, c2, tx, ty, bf, bs, bi, cut0 = p.cut;
    p.xs.push(c.x + S + p.shx); p.ys.push(c.y);
    if (c.shot && p.herI < 0) {              /* THE PELLET'S STOP, above */
      tx = c.x - sightPx; ty = c.y - sightPy; bs = tx * tx + ty * ty;
      if (bs < TAG_LIT * TAG_LIT) p.herI = p.xs.length - 1;
      else if (bs < p.nearD2) { p.nearD2 = bs; p.nearI = p.xs.length - 1; }
    }
    if (!p.cut && art.stepDrop && !c.shot) {
      for (i = 0; i < touchIdx.length; i++) {
        c2 = tagGhosts[touchIdx[i]];
        tx = c2.x - c.x;
        if (tx > LINE_TOUCH || tx < -LINE_TOUCH || c2 === c || c2 === twin) continue;
        ty = c2.y - c.y;
        if (ty > LINE_TOUCH || ty < -LINE_TOUCH || c2.broken > 0 || c2.gone) continue;
        if (tx * tx + ty * ty < LINE_TOUCH * LINE_TOUCH) {
          p.cut = p.xs.length - 1; p.cutWhy = 'touch'; break;
        }
      }
      for (i = 0; i < meetIdx.length && !p.cut; i++) {
        c2 = tagGhosts[meetIdx[i]];
        if (!c2.met && c2.x - c.x < LINE_MEET && c.x - c2.x < LINE_MEET) {
          p.cut = p.xs.length - 1; p.cutWhy = 'touch';
        }
      }
      tx = (c.vx || 0) - vx0;
      if (!p.cut && c.y < FLOOR - 5 && (tx > LINE_KICK || tx < -LINE_KICK)) {
        p.cut = p.xs.length - 1; p.cutWhy = 'kick';
      }
    }
    /* A HOPPING THING ALREADY A LITTLE BEHIND HER COLUMN at the pass (in
       the last 12px tagCandidate allows) is let go by the `!`'s rule for
       that side - 'past' only once it is 24px out in FRONT of her, which is
       how a pellet fired from behind her is let go of - so a kernel there,
       drifting left with the room, never ended, and its hops ran on to the
       horizon: a line twice as long for the few frames before it left the
       candidates. Its drawing stops LINE_PAST behind her column, as it does
       for one on her right. So does a hopping thing's run on THROUGH HER
       (twin set), so a kernel's hops end in the same place behind her
       whether it is going to bounce off her or miss her by a pixel. (A
       thing still falling runs on to its foot on either side: ON PAST HER,
       foresee.) */
    if (!p.cut && p.hops && (!p.right || twin) && !c.shot && c.x < sightPx - LINE_PAST) {
      p.cut = p.xs.length - 1; p.cutWhy = 'past';
    }
    if (p.cut && !cut0) {
      p.kmax = twin ? Math.min(p.kmax, k) : Math.max(cutSteps, Math.min(p.kmax, k));
      p.tmax = p.kmax * dt;
    }
    if (hop && !c.gone && c.y >= FLOOR - 5) {
      bf = vy0 > 0 ? clamp((c.y - y0) / (vy0 * dt), 0, 1) : 0.5;
      bi = p.xs.length - 1;
      bs = bi > 0 ? (p.xs[bi] - p.xs[bi - 1]) * (bf - 0.5) : 0;
      p.xs[bi] += bs; p.shx += bs;
      if (isNaN(p.footX) && !p.cut) { p.footX = p.xs[bi]; p.footT = k * dt; }
      if (!p.hops) {
        if (!p.cut) { p.cut = p.xs.length - 1; p.cutWhy = 'down'; }
        p.kmax = twin ? Math.min(p.kmax, k) : Math.max(cutSteps, Math.min(p.kmax, k));
        p.tmax = p.kmax * dt;
      }
    }
    /* the lid's gift is known only until something is rolled for it */
    if (!end && p.pre && (hop || c.dice !== 0)) end = 'bounce';
    /* and a line is run to its own horizon - counted in whole steps the
       way the forecast always counted LINE_T, so a line ends on the very
       step it always did */
    if (!end && k >= p.kmax) end = 'horizon';
    /* a foot where it comes down - on the floor only (FOOT_UP): a thing
       that "lands" up on a shelf or a lid has no floor bracket to mark */
    if (end === 'land' && c.y >= FLOOR - FOOT_UP && isNaN(p.footX) && !p.cut) {
      p.footX = c.x + S + p.shx; p.footT = k * dt;
    }
    return end;
  }

  /* THROUGH HER. A thing whose forecast reaches her - 'hit', the `!`'s own
     verdict, or 'reach', a gift she would catch or a drop the heat would
     smash - goes on being DRAWN through her, on a copy run on past her
     exactly as one that misses her is (ON PAST HER, foresee); the copy in
     the room stops there as it always did, so the room the `!` judges in
     is untouched. Cut short of her instead, as the screen-frame lines
     were, an egg's column ended in mid-air at her height with no foot -
     and since a flap is the difference between a hit and a miss, the
     bottom of the column and its foot went and came back as she flew,
     twenty to sixty times a minute on the falling bays (2026-11-05), and
     an egg falling onto her head had no line at all. The original never
     cut its column; nor does this. A pellet's line is run on too, but is
     DRAWN short of her while its `!` is up (THE PELLET'S STOP, above).
     Returns 1 if a copy was set running on. */
  function throughHer(p, c, k, dt, S, end, hop, y0, vx0, vy0, why) {
    end = traceStep(p, c, null, k, dt, S, end, hop, y0, vx0, vy0);
    if (!end && !p.cut) { runOn(p, c, k); return 1; }
    p.end = end || why;
    return 0;
  }

  /* a second copy of the thing, run on from here by itself, drawing only */
  function runOn(p, c, k) {
    contC.push(copyOf(c)); contT.push(c); contP.push(p);
    p.cont = true; p.contK = k;
  }

  /* the gifts that get a line: the ones in front of her column first, then
     the nearest. A gift already behind her column is on its way out (its
     line has 24px left to run), and it must not hold one of the two slots
     for the few frames it takes to leave while a new one in front waits */
  function byFrontNear(a, b) {
    var px = player.x;
    return ((a.x < px ? 1 : 0) - (b.x < px ? 1 : 0)) || (Math.abs(a.x - px) - Math.abs(b.x - px));
  }

  /* THE FORECAST, one pass for all three marks. The room is copied and run
     ahead, stepped exactly the way moveObstacles steps the real one -
     walked backwards, scrolled, aged, and handed to the level's stepDrop on
     each thing's OWN dice (Dice.own: the copy rolls the very numbers the
     real one will, because every falling thing rolls its own stream - see
     stepOwn). It is stepped in sightDt, the real frame step, so a bounce
     lands on the frame the real one will at 60Hz and at 120. The planks,
     boons and the rest are only scrolled, which is all a kernel needs of a
     plank to bounce off it; every other loose thing in front of her is run
     too, where the level moves its own, for as long as it is near enough
     to bump into something being forecast (see NOR IS ANYTHING ELSE below).

     WILL IT HIT HER? The nearest TAG_CHECK hazards are each given a verdict
     on the live drop: bangSeen 2 if the future comes within TAG_LIT of
     where she is now inside TAG_T (and bangAt, the seconds until it does),
     1 if only within TAG_CLEAR, 0 if neither. A thing stops being judged
     once it lands, retires, leaves the room, or is 24px past her the way it
     is going - it has missed. That is the `!`, and it is judged exactly as
     it was before there were lines.

     WHERE WILL IT GO? The nearest LINE_MAX of those hazards, up to
     LINE_GIFTS gifts in the air, and the gift waiting on the lid also have
     their path written down, a sample a step, IN THE ROOM'S FRAME: the
     copy is scrolled like the room, and S, what it has scrolled since the
     pass, is added back to each sample, so a sample is where in the room
     the thing will be (measured from where the room stood at the pass,
     scroll0) and not where on the screen. It is written until p.tmax (see
     newPath) or until it ends: 'land' (on the floor - a foot is drawn
     there), 'pop' (bursts on something), 'past', 'off', 'gone', 'bounce'
     (see below) or 'horizon'. Reaching HER is not an end of the line:
     'hit' (the `!`'s own verdict) and 'reach' (a gift she would catch, a
     plain drop the heat would smash, a hazard past TAG_T) end the copy in
     the room, as they always did, and the line runs on THROUGH HER.

     WHAT IS DRAWN OF IT, which is not always all of it. The line stops
     (p.cut, the last sample drawn) where the thing first comes down - its
     y on the floor, off a bounce or a landing: a foot goes there - if it
     is still falling now, and where the forecast first has it meet another
     loose thing on a bay that moves its own drops: within LINE_TOUCH of a
     drop, LINE_MEET across of a hider. Past a collision nothing is
     promised (see THE CUT at the head of this section). A cut ends the
     DRAWING; the copy goes on being stepped exactly as it would have been
     for as long as any verdict is owed - TAG_T and a step - so the room the
     `!` judges in, every neighbour, every prune, every verdict, is the room
     it always judged in.

     ON PAST HER. A thing passing 24px behind her is let go by the `!`
     ('past'), and by the copy, exactly as it always was; so is one scrolled
     off the left edge ('off'). But a line laid on the room has no reason to
     stop there: an egg falling well ahead of her takes three seconds to
     land and is behind her for the last of them, and its line is the whole
     column, lid to foot, as the original's was - cut where it passes her,
     it hung in mid-air. So at that end a line that is not yet cut goes on,
     DRAWN ONLY: a second copy of the thing is run on from there on its own
     (its dice and all), apart from the room's copy, read by nothing in it
     and writing only into a run of its own, to wherever its line would end
     anyway. The room the `!` judges in is untouched. Not a pellet: one
     that has missed her is gone from her story. And the same copy carries
     on a line whose thing would reach her (THROUGH HER) - a pellet's to
     where one that misses is let go of, a kernel's hops to LINE_PAST
     behind her, anything falling to its foot.

     THE GIFT ON THE LID is made SHED_LEAD seconds before it lets go, but
     it has no dice until admit() rolls them off the shared stream as it
     goes. So its copy joins the room the step its timer runs out, at the
     end of the list as admit() puts it, with dice of 0, and its path is
     kept only as long as nothing has been rolled for it - to its first
     bounce or its first roll of the dice, whichever is sooner. Everything
     before that is the same for any dice; after it, nothing is known yet.

     THE HEAT. While she is hot, collide() smashes any plain drop she
     touches, pellets included, so a meeting before the heat runs out is no
     hit and does not light a tag. The pace is worked out step by step the
     way update() works it - the ramp still climbing, and the 1.55 the heat
     adds dropping off the step it ends - because that is the biggest thing
     that would otherwise throw every forecast sideways at once.

     Every WATCH_EVERY seconds - every second frame at 60Hz, every fourth at
     120 - so a pass's cost is spread the same at either rate: the loose
     things in front of her for LINE_T, or a falling one to where it comes
     down (on the Couch, the busiest, about 135 drop steps a frame: 0.09ms
     a frame on a 2026 Mac at the gift-heavy test odds, and 0.075 at the
     real ones, where the `!` alone cost 0.055), plus one shallow copy of
     the room, and nothing at all while nothing loose is near. Between
     passes the last verdicts stand, the hysteresis in updateWatch rides
     over the gap, and the same room points are slid on with the room. */
  function foresee() {
    var px = player.x, py = player.y, dt = sightDt, spd = speed;
    var i, j, k, w, ob, c, n, nk, live, lines, down, dx, dy, d2, p, vw, vp, hop, end, near;
    /* S: what the copy of the room has scrolled since the pass, added back
       to every sample so it is a point in the room; y0, vx0, vy0: where a
       thing was and how it was going before its step (traceStep's kick and
       bounce); conts, gr2: the copies running on past her and their run */
    var S = 0, tx, c2, a, y0 = 0, vx0 = 0, vy0 = 0, conts = 0, nc = 0, gr2 = null;

    paths.length = 0;
    touchIdx.length = 0; meetIdx.length = 0; actIdx.length = 0;
    contC.length = 0; contT.length = 0; contP.length = 0;

    tagPick.length = 0;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (tagCandidate(ob)) tagPick.push(ob);
      else if (ob.bangSeen) ob.bangSeen = 0;
    }
    if (tagPick.length > 1) {
      tagPick.sort(function (a, b) { return Math.abs(a.x - px) - Math.abs(b.x - px); });
    }
    /* the ones not kept this pass have no verdict, which is a 0, not a
       leftover 2 from when they were nearer */
    for (i = TAG_CHECK; i < tagPick.length; i++) tagPick[i].bangSeen = 0;
    if (tagPick.length > TAG_CHECK) tagPick.length = TAG_CHECK;
    nk = tagPick.length;

    /* the gift on the lid, if the spawner's clock is really running */
    var pend = null, pendT = 0, pendP = null;
    if (nextDrop && shedLive && isPowerUp(nextDrop.ob)) {
      pend = copyOf(nextDrop.ob);
      pend.dice = 0;
      pendT = dropTimer;
    }
    /* and the gifts in the air, nearest first, one fewer if the lid has one */
    giftPick.length = 0;
    for (i = 0; i < obstacles.length; i++) {
      if (giftCandidate(obstacles[i])) giftPick.push(obstacles[i]);
    }
    if (giftPick.length > 1) giftPick.sort(byFrontNear);
    if (giftPick.length > LINE_GIFTS - (pend ? 1 : 0)) giftPick.length = LINE_GIFTS - (pend ? 1 : 0);
    if (!nk && !giftPick.length && !pend) return;

    for (w = 0; w < nk; w++) {
      tagLive[w] = false; tagSeen[w] = 0; tagHitT[w] = -1;
      tagRight[w] = tagPick[w].x >= px;
    }
    lines = 0;
    tagGhosts.length = 0; tagSlot.length = 0; ghostPath.length = 0;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.held || ob.gone || (ob.type === 'drop' && ob.broken > 0)) continue;
      w = tagPick.indexOf(ob);
      var drawn = w >= 0 ? w < LINE_MAX : giftPick.indexOf(ob) >= 0;
      /* a drop already well behind her can touch nothing she is watching -
         though a pellet fired at her from a Cupman she has passed is still
         run for its LINE, with no verdict, as before there were lines */
      var far = ob.type === 'drop' && ob.x < px - 60;
      if (far && !drawn) continue;
      if (far) w = -1;
      c = copyOf(ob);
      if (w >= 0) tagLive[w] = true;
      tagGhosts.push(c);
      tagSlot.push(w);
      /* what a line can meet (THE CUT): the loose drops - not a pellet,
         which passes through everything but her - and a hider */
      if (c.type === 'drop' && !c.shot) touchIdx.push(tagGhosts.length - 1);
      else if (c.type === 'boon' && c.meet) meetIdx.push(tagGhosts.length - 1);
      if (w >= 0 || drawn) actIdx.push(tagGhosts.length - 1);
      p = null;
      if (drawn) {
        p = newPath(ob, false);
        p.xs.push(ob.x); p.ys.push(ob.y);
        p.right = ob.x >= px;
        lines++;
      }
      ghostPath.push(p);
    }
    if (pend) { pendP = newPath(nextDrop.ob, true); lines++; }

    var gr = copyOf(run);
    gr.ledger = ledgerCopy(ledger);
    gr.born = [];
    gr.speed = spd; gr.px = px; gr.py = py;
    /* E6: nobody can forecast a thumb - the copies never see a flap */
    gr.flap = false;
    /* E2: the copy is stepped in the WORLD's time, which is what makes its
       lines true at any pace (the scroll and the fall slow together); only
       the two things below that are counted in REAL seconds - the ramp
       and the end of the heat - need to know how long a step really is.
       dt / 1 is dt. A stopped world is forecast as a very slow one. */
    var rdt = dt / Math.max(0.05, tempo());

    var base0 = Math.min(tune.speedMax, tune.speedStart + tune.speedRamp * runTime);
    var hotMul = spicy > 0 && base0 > 0 ? speed / base0 : 1;
    var LIT2 = TAG_LIT * TAG_LIT, CLEAR2 = TAG_CLEAR * TAG_CLEAR;
    /* as far as anything is ever run (a gift still on the lid is run
       LINE_FALL from when it lets go); each line stops itself at its own
       tmax, and the loop stops when nothing is left running */
    var steps = Math.ceil((LINE_FALL + (pend ? Math.max(0, pendT) : 0)) / dt), tagSteps = Math.ceil(TAG_T / dt);
    cutSteps = tagSteps + 1; sightPx = px; sightPy = py;
    n = tagGhosts.length;
    live = 0;
    for (w = 0; w < nk; w++) if (tagLive[w]) live++;

    Dice.roll = Dice.own;
    try {
      for (k = 1; k <= steps && (live > 0 || lines > 0 || conts > 0); k++) {
        /* past TAG_T no verdict is owed: what is still being run is run
           for its line alone */
        if (k > tagSteps && live > 0) {
          for (w = 0; w < nk; w++) tagLive[w] = false;
          live = 0;
        }
        gr.time += rdt;
        spd = Math.min(tune.speedMax, tune.speedStart + tune.speedRamp * (runTime + k * rdt)) *
              (spicy - k * rdt > 0 ? hotMul : 1);
        gr.speed = spd;
        /* the very pace the copy is scrolled by this step, so S is what the
           real room will have scrolled by then, the ramp and the heat's end
           included */
        S += spd * dt;
        var cool = spicy - k * rdt <= 0;
        nc = contC.length;                  /* the ones running on before this step */
        for (j = n - 1; j >= 0; j--) {
          c = tagGhosts[j];
          c.age = (c.age || 0) + dt;
          c.x -= spd * dt;
          w = tagSlot[j]; p = ghostPath[j];
          vw = w >= 0 && tagLive[w];          /* still owes a verdict */
          vp = p !== null && p.live;          /* still drawing a line */
          if (!vw && !vp) {
            /* NOR IS ANYTHING ELSE LOOSE LEFT HANGING. Every other drop in
               the copy is run too, on its own dice, for as long as anything
               is being forecast: a kernel bounces off its neighbours, and a
               neighbour frozen in mid-hop is a kernel that is not there -
               on the Couch that was one dot in a hundred shifting from pass
               to pass. Only where the level moves its own drops (under the
               engine's plain gravity nothing falling touches anything), and
               only until it is as far behind her as the copy reaches - 60px,
               the rule above - for the same reason: nothing she is watching
               is back there. That last is half the cost of it. */
            if (!art.stepDrop || c.type !== 'drop' || c.broken > 0 || c.gone || c.x < px - 60) continue;
            /* (the lid's gift, past what is known of it, is left where it
               is: run on made-up dice it would only be somewhere else) */
            if (p !== null && p.pre) continue;
            /* AND ONLY WHILE IT IS NEAR SOMETHING BEING FORECAST - within
               WATCH_NEAR of a thing still drawing a line or owed a verdict,
               or of the spot the lid's gift will let go of. A neighbour
               that is not near any of them can only matter by coming back
               to one, and over the second or so a forecast runs, measured
               on every seed, none did: so it is taken out of the copy (not
               left hanging, which is a kernel in mid-air that is not
               really there) and never stepped again this pass. On the
               Couch this is a quarter of all the forecast's steps. */
            near = pend !== null && Math.abs(pend.x - c.x) < WATCH_NEAR;
            /* (only the copies that can be owed a verdict or drawing a line
               are looked at - actIdx, the same answer without walking the
               whole room for every neighbour every step) */
            for (a = 0; a < actIdx.length && !near; a++) {
              i = actIdx[a];
              if (((tagSlot[i] >= 0 && tagLive[tagSlot[i]]) || (ghostPath[i] !== null && ghostPath[i].live)) &&
                  Math.abs(tagGhosts[i].x - c.x) < WATCH_NEAR) near = true;
            }
            if (!near) { c.broken = 1; continue; }
            Dice.ob = c;
            if (art.stepDrop(c, dt, tagGhosts, gr)) c.broken = 1;
            c.bounced = false;
            continue;
          }
          Dice.ob = c;
          y0 = c.y; vx0 = c.vx || 0; vy0 = c.vy;   /* for the kick and the bounce: read, never written */
          if (art.stepDrop) down = art.stepDrop(c, dt, tagGhosts, gr);
          else {
            c.vy += art.DROP_GRAV * dt;
            c.y += c.vy * dt;
            c.spin += c.spinRate * dt;
            down = c.y >= FLOOR - 4;
          }
          hop = c.bounced;
          c.bounced = false;
          dx = c.x - px; dy = c.y - py;
          d2 = dx * dx + dy * dy;
          if (vw && cool) {
            if (d2 < CLEAR2 && tagSeen[w] < 1) tagSeen[w] = 1;
            if (d2 < LIT2) {
              tagSeen[w] = 2; tagHitT[w] = k * dt;
              tagLive[w] = false; live--;
              if (vp) {
                /* THROUGH HER: the copy in the room stops here as it always
                   did, and the line goes on, drawn only */
                p.live = false; lines--;
                end = down ? (c.pop ? 'pop' : 'land') : c.gone ? 'gone' : '';
                conts += throughHer(p, c, k, dt, S, end, hop, y0, vx0, vy0, 'hit');
              }
              continue;
            }
          }
          end = down ? (c.pop ? 'pop' : 'land')
              : c.gone ? 'gone'
              : ((w >= 0 ? tagRight[w] : p.right) ? c.x < px - LINE_PAST : c.x > px + LINE_PAST) ? 'past'
              : (c.x < -20 || c.x > VW + 80 || c.y > VH + 20 || c.y < -40) ? 'off' : '';
          if (vw && end) { tagLive[w] = false; live--; }
          if (down) c.broken = 1;             /* landDrop's mark, for the rest */
          if (!vp) continue;
          if (!end && d2 < LIT2) {
            p.live = false; lines--;
            conts += throughHer(p, c, k, dt, S, '', hop, y0, vx0, vy0, 'reach');
            continue;
          }
          end = traceStep(p, c, null, k, dt, S, end, hop, y0, vx0, vy0);
          if (end) {
            p.live = false; lines--;
            /* AND ON, DRAWN ONLY (ON PAST HER, above) */
            if (!c.shot && !p.hops && !p.cut && k < p.kmax &&
                (end === 'past' || (end === 'off' && c.x < -20 && c.y <= VH + 20 && c.y >= -40))) {
              runOn(p, c, k); conts++;
            } else p.end = end;
          }
        }
        /* the copies running on past her, each on its own, after the rest
           of the room has taken this step - read by nothing, and reading
           the room exactly as its twin would, but for the twin itself
           (hidden from it for the call, so a thing never clicks off its
           own ghost), and writing only into a run of their own. One made
           this step has taken this step already, as its twin */
        for (j = 0; j < nc; j++) {
          p = contP[j];
          if (!p.cont) continue;
          c = contC[j];
          c.age = (c.age || 0) + dt;
          c.x -= spd * dt;
          Dice.ob = c;
          y0 = c.y; vx0 = c.vx || 0; vy0 = c.vy;
          if (art.stepDrop) {
            if (!gr2) { gr2 = copyOf(gr); gr2.ledger = ledgerCopy(gr.ledger); gr2.born = []; }
            gr2.time = gr.time; gr2.speed = gr.speed;
            c2 = contT[j]; tx = c2.broken; c2.broken = 1;
            down = art.stepDrop(c, dt, tagGhosts, gr2);
            c2.broken = tx;
          } else {
            c.vy += art.DROP_GRAV * dt;
            c.y += c.vy * dt;
            c.spin += c.spinRate * dt;
            down = c.y >= FLOOR - 4;
          }
          hop = c.bounced;
          c.bounced = false;
          /* (and nothing about her ends it: its line runs on through her
             as the original's column did - a pellet's to where one that
             misses her is let go of, 24px past her, or off the edge) */
          end = down ? (c.pop ? 'pop' : 'land')
              : c.gone ? 'gone'
              : c.shot && (p.right ? c.x < px - LINE_PAST : c.x > px + LINE_PAST) ? 'past'
              : (c.x > VW + 80 || c.y > VH + 20 || c.y < -40 || (c.shot && c.x < -20)) ? 'off' : '';
          end = traceStep(p, c, contT[j], k, dt, S, end, hop, y0, vx0, vy0);
          if (end) { p.end = end; p.cont = false; conts--; }
        }
        /* let go at the end of the frame its timer runs out, as admit()
           does after the walk - so it is first stepped on the next. The
           timer is run down by the same subtraction spawnDrops makes, not
           worked out as k * dt: the first drop's 1.2 runs out on a step
           exactly, and two ways of reaching zero disagree there by a frame */
        if (pend) pendT -= dt;
        if (pend && pendT <= 0) {
          tagGhosts.push(pend); tagSlot.push(-1); ghostPath.push(pendP);
          n++;
          touchIdx.push(n - 1); actIdx.push(n - 1);
          pendP.ta = k * dt;
          /* its fall is timed from here, not from the pass: a feather let
             go a second from now still takes its three seconds to land */
          pendP.kmax = k + Math.ceil(LINE_FALL / dt); pendP.tmax = pendP.kmax * dt;
          pendP.xs.push(pend.x + S); pendP.ys.push(pend.y);
          pendP.right = pend.x >= px;
          pend = null;
        }
      }
    } finally {
      Dice.roll = Math.random; Dice.ob = null;
    }
    for (i = 0; i < paths.length; i++) {
      if (paths[i].live || paths[i].cont) { paths[i].live = false; paths[i].cont = false; paths[i].end = 'horizon'; }
      layPath(paths[i]);
    }

    for (w = 0; w < nk; w++) {
      tagPick[w].bangSeen = tagSeen[w];
      tagPick[w].bangAt = tagHitT[w];
    }
  }

  /* LAY THE DASHES, once a pass, along the drawn part of a path (samples 0
     to the cut): walk it adding up the distance travelled IN THE ROOM,
     starting from the thing's odometer, and put a dash wherever that
     reading passes a multiple of LINE_PITCH, on the segment where it does.
     The ruler reads 0 at the floor's rung straight under the thing's birth
     (see the odometer in updateWatch), so a straight fall's dashes land on
     FLOOR - 4, FLOOR - 8 ... - the original's rows - and every other
     route gets one every 4px of its travel, wherever the pass happened to
     start it. Each dash is a room point (from scroll0), the moment the
     thing gets there (so lineList can leave out the ones it has eaten) and
     its mark on the ruler (b: the same dash pass after pass).

     A CUT HOLDS. Where a forecast cut a line at a meeting ('touch') or a
     kick, the reading there is kept on the thing (ob.ruler.cut), and no later
     forecast draws its line past it until the thing itself gets there
     (within LINE_GAP, where the gap round it would hide the dash anyway).
     A meeting is the one place a forecast changes its mind - a click on
     one pass, a near miss on the next, a click again - and drawn as it
     came, the tail beyond it blinked on and off. Held, the line only ever
     gets shorter until the thing reaches the meeting, and then it shows
     what comes after. A foot beyond a held cut goes with it. A BURST
     holds the same way ('pop', anything but a pellet): whether a knife's
     point is caught by a board's cap, whose top it must reach inside an
     8px window, or slips past it onto the machine below is decided by
     where in a frame it gets there, and on a wobbling 60Hz clock the
     forecast said one, then the other - the bottom 20px of its column
     came and went, three times a minute on the Counter (2026-11-05).

     AND A THING PUT DOWN AS IT LANDS is drawn coming down the way it fell:
     the Counter lays a knife on its point the frame it lands, a few px to
     the side, and that last step - how far it had to go depending on
     where in a frame it got there - drew a slanted last dash that moved
     from one forecast to the next. Its foot is still where it is put. (A
     forecast made a step before it lands has no step before the last to
     go on, so the thing's own last step across the room stands in: the
     knife's last two dashes slanted by its 2 to 3px on that one pass.)

     AND A ROUTE THAT ENDS AT ITS FOOT ENDS ON THE FLOOR'S FIRST RUNG,
     FLOOR - 4, the top of the bracket - where the original's column always
     ended. The forecast's last sample is wherever the landing step left
     the thing, which is up to a step's fall past where it touched (an egg
     at 300px/s at 60Hz: 5px), so by where in a frame it got there a dash
     came and went on the floor line under the foot; nothing is drawn below
     the rung. A knife stands on its point, its middle 13 to 22px up, so
     its column stopped short of its foot by that much and by that last
     step - two dashes coming and going with the foot; it is run on
     straight down to the rung (`tail`, one more segment, as it fell). */
  function layPath(p) {
    var ob = p.ob, n = p.cut ? p.cut + 1 : p.xs.length, i, x0, y0, x1, y1, f, s0, s1, m;
    var hold = Infinity, held = false, fi = -1, sFoot = 0, footSeen = false, put = false;
    var rung = FLOOR - 4, floorEnd = false, tail = 0, dy, dx0 = 0, lim;
    p.dxs.length = 0; p.dys.length = 0; p.dts.length = 0; p.dbs.length = 0;
    if (n > p.xs.length) n = p.xs.length;
    if (ob.ruler) {
      if (ob.ruler.cut > p.odo0 + LINE_GAP) hold = ob.ruler.cut;
      else ob.ruler.cut = -Infinity;
    }
    if (!isNaN(p.footX)) fi = Math.round((p.footT - p.ta) / p.dt);
    if (!p.cut && (p.end === 'land' || p.end === 'pop') && n >= 2) {
      dx0 = n >= 3 ? p.xs[n - 2] - p.xs[n - 3] : (ob.ruler && !p.pre ? ob.ruler.dx : 0);
      f = (p.xs[n - 1] - p.xs[n - 2]) - dx0;
      put = f > 1 || f < -1;
    }
    if (fi >= 0 && fi === n - 1) {
      floorEnd = true;
      if (p.ys[n - 1] < rung) tail = 1;
    }
    s1 = p.odo0; x1 = p.xs[0]; y1 = p.ys[0];
    for (i = 0; i + 1 < n + tail && !held; i++) {
      if (i + 1 < n) {
        x0 = p.xs[i]; y0 = p.ys[i]; x1 = p.xs[i + 1]; y1 = p.ys[i + 1];
        if (put && i + 2 === n) x1 = x0 + dx0;
      } else {
        x0 = x1; y0 = y1; y1 = rung;          /* the tail: straight down */
      }
      s0 = s1;
      s1 = s0 + Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0));
      if (i + 1 === fi) { sFoot = s1; footSeen = true; }
      if (s1 <= s0) continue;
      /* the last segment of a route that ends on the rung takes a dash a
         hair past its end: a straight fall's ruler reads 0 there, give or
         take the rounding of a few hundred sums, and the dash on the rung
         (the original's lowest, between the bracket's arms) came and went
         with that rounding - four times a second on the Counter */
      lim = floorEnd && i + 2 === n + tail ? s1 + 0.01 : s1;
      for (m = Math.floor(s0 / LINE_PITCH) + 1; m * LINE_PITCH <= lim; m++) {
        if (m * LINE_PITCH > hold) { held = true; break; }
        f = (m * LINE_PITCH - s0) / (s1 - s0);
        dy = y0 + (y1 - y0) * f;
        if (floorEnd && dy > rung + 0.01) continue;
        p.dxs.push(x0 + (x1 - x0) * f); p.dys.push(dy);
        p.dts.push(p.ta + (i + f) * p.dt); p.dbs.push(m);
      }
    }
    if (held) {
      p.cutWhy = 'held';
      if (fi >= 0 && (!footSeen || sFoot > hold)) p.footX = NaN;
    } else if ((p.cutWhy === 'touch' || p.cutWhy === 'kick' || (p.end === 'pop' && !p.cut && !ob.shot)) && ob.ruler) {
      ob.ruler.cut = s1;
    }
    /* a pellet's dashes up to its stop (THE PELLET'S STOP): those laid
       before the sample at which it first comes within TAG_LIT of her,
       or up to the one where it comes nearest */
    if (ob.shot) {
      m = p.herI >= 0 ? p.herI - 1 : p.nearI;
      for (i = 0; i < p.dts.length && (p.dts[i] - p.ta) / p.dt <= m + 1e-6; i++) {}
      p.litN = i;
    }
  }

  /* THE TAGS, every frame, over every drop: the forecast's verdicts (which
     may be a frame old) turned into a mark that goes on promptly and comes
     off unhurriedly. On at a 2; held at least TAG_HOLD; off only once the
     forecast says 0 - a 1, inside TAG_CLEAR, keeps it - and then faded.
     A thing that scrolls out behind her fades the same way. A thing that
     is no longer there to warn of - burst, carried off, retired - loses
     its tag that frame, unfaded: a `!` fading out over a splat would be
     warning of the splat. The fields live on the drop and leave with it.

     And before them her clock and her step: watchClock, which says how far
     along its line each thing has got, and sightDt, the real frame step
     smoothed, which the forecast runs in - so a 120Hz screen gets a
     forecast stepped at 120Hz and a phone that drops to 50 one stepped at
     50. And the odometers (below). */
  function updateWatch(dt) {
    /* the play branch calls this after updatePlayer, which can end the run
       on the same frame: a sight nobody will draw is not worth a forecast */
    if (!doodad.watch || state !== 'play') return;
    var t0 = performance.now(), i, ob, rx, ex, ey, R;
    watchClock += dt;

    /* AN ODOMETER ON EVERY DROP: how far it has travelled through the room
       since it was born, the ruler its line's dashes are laid on (layPath).
       It starts the first frame she sees the drop - always the frame it is
       born, unstepped, since spawnDrops and admitBorn both run before this
       - at the drop's height over the floor's first rung, negative and
       counting up, so it reads 0 at FLOOR - 4 straight under its birth;
       and every frame it adds the step the drop has just taken in the room
       (its x on the screen plus the room's scroll). Distance and not time,
       because distance does not care how the frames fell. One record on
       the drop, ob.ruler: s, the reading; x and y, where in the room it
       was last frame; bx, where in the room it was born, which a line laid
       before it let go hangs from until the next forecast; dx, its last
       step across the room (A THING PUT DOWN, layPath); cut, where its
       line was last cut (A CUT HOLDS, layPath). One field and not five, so
       the copies the forecast makes of every drop stay as cheap as they
       were. Her record, written only while she plays, and it leaves with
       the drop (a copy shares it and never writes it). */
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'drop') continue;
      rx = ob.x + scroll;
      R = ob.ruler;
      if (!R) ob.ruler = { s: ob.y - (FLOOR - 4), x: rx, y: ob.y, bx: rx, dx: 0, cut: -Infinity };
      else {
        ex = rx - R.x; ey = ob.y - R.y;
        R.s += Math.sqrt(ex * ex + ey * ey);
        R.x = rx; R.y = ob.y; R.dx = ex;
      }
    }

    var step = clamp(dt, SIGHT_MIN, SIGHT_MAX);
    if (!sightSeen) { sightDt = step; sightSeen = true; }
    else sightDt += (step - sightDt) * SIGHT_EASE;
    if (watchTick <= 0) {
      foresee();
      watchTick = Math.max(1, Math.round(WATCH_EVERY / sightDt));
    }
    watchTick--;

    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'drop') continue;
      if (ob.bang) { ob.bangT += dt; if (ob.bangHold > 0) ob.bangHold -= dt; }
      if (ob.bangFade > 0) ob.bangFade -= dt;
      if (ob.broken > 0 || ob.held || ob.gone) {
        if (ob.bang || ob.bangFade > 0) { ob.bang = 0; ob.bangFade = 0; }
        continue;
      }
      if (!tagCandidate(ob)) {
        if (ob.bang) { ob.bang = 0; ob.bangFade = TAG_FADE; }
        continue;
      }
      if (!ob.bang && ob.bangSeen === 2) {
        ob.bang = 1; ob.bangT = 0; ob.bangHold = TAG_HOLD; ob.bangFade = 0;
      } else if (ob.bang && ob.bangHold <= 0 && !ob.bangSeen) {
        ob.bang = 0; ob.bangFade = TAG_FADE;
      }
    }
    tagList();
    starList();
    lineList();
    /* the whole of her sight this frame, forecast or not, so the mean of
       this over a run is what she costs a phone per frame */
    watchMs = performance.now() - t0;
  }

  /* the drops wearing a `!` this frame, nearest her first, never more than
     TAG_MAX - a downpour must not curtain off the room it is warning about.
     Not one already within TAG_NEAR of her: it has arrived, and its `!`
     would sit on her head. Only the mark is left off; the tag's state is
     untouched, so a thing that grazes her and moves off again is marked
     exactly as it was until the forecast lets it go. */
  function tagList() {
    var px = player.x, py = player.y, N2 = TAG_NEAR * TAG_NEAR, dx, dy;
    watchTags.length = 0;
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type !== 'drop' || !(ob.bang || ob.bangFade > 0)) continue;
      dx = ob.x - px; dy = ob.y - py;
      if (dx * dx + dy * dy < N2) continue;
      watchTags.push(ob);
    }
    if (watchTags.length > 1) {
      watchTags.sort(function (a, b) { return Math.abs(a.x - px) - Math.abs(b.x - px); });
    }
    if (watchTags.length > TAG_MAX) watchTags.length = TAG_MAX;
  }

  /* a star this frame. `src` is the thing it speaks for - the drop on the
     lid, the Cupman, the spare life - and `key` which heads-up of that
     thing's it is (a Cupman's is the pellet he has loaded since his last
     shot). Both its entrance and its blip hang off the source: a star that
     comes back after a gap pops again; a source blips once per heads-up,
     and never two blips inside STAR_CRY_GAP. */
  function addStar(x, y, at, kind, src, key) {
    var s = starPool[watchStars.length] || (starPool[watchStars.length] = {});
    s.x = x; s.y = y; s.at = at; s.kind = kind; s.col = kindCol(kind);
    if (src.starLast === undefined || t - src.starLast > 0.1 || src.starKey !== key) src.starAt = t;
    src.starLast = t; src.starKey = key;
    s.born = src.starAt;
    if (src.starCried !== key) {
      src.starCried = key;
      if (STAR_CRY && t - starCryAt >= STAR_CRY_GAP) { starCryAt = t; Audio3.play(STAR_CRY); }
    }
    watchStars.push(s);
  }

  /* WHERE A GIFT IS ABOUT TO BE, before it is, and WHAT it will be - the
     star is in its kind's colour. Three places and no more:

       the LID, over the x the next drop will let go of, from the moment it
         is decided (SHED_LEAD seconds early) until the frame letGo admits
         it - only when it is a gift, so a plain drop shows nothing and the
         absence is itself the heads-up. Hidden while a hold has the timer
         frozen (shedLive is false) and back when it runs again. The
         streak's extra hot drop is not decided early and gets no star.
       the RIGHT EDGE, at the height of a spare life the room has built but
         not yet scrolled in - never the koala or a hole (isPowerUp says so).
       a CUPMAN'S GUN, when what he has loaded is a gift: just over his
         muzzle, which follows his aim. Only cupmen.js ever sets `gift`, and
         giftX/giftY are that muzzle (written for every Cupman, loaded or
         not). The edge's star gives way to ANY gun within STAR_APART of
         it - a Cupman just walking in at the very edge - because a star
         beside a gun reads as that gun's, and would promise a gift he has
         not loaded; the spare life is on screen a moment later anyway. */
  function starList() {
    var i, ob, px = player.x, ex = VW - 8, ey = 0, guns, lx;
    watchStars.length = 0;

    /* the lid's star keeps its x whatever happens - the x is what it says -
       and goes up to STAR_HUD_Y only when the score would be under it:
       within the digits' width and STAR_HUD_PAD more at their popped size,
       measured the way drawFg lays them out. Always the popped size, so a
       star does not hop up and down with every plank the score counts */
    if (nextDrop && shedLive && isPowerUp(nextDrop.ob)) {
      ob = nextDrop.ob;
      /* A GIFT THAT COMES IN FROM THE SIDE (ob.entry, see letGo) has its
         star where it will come in - at the edge, at its own height - not
         on the lid over an x it will never be at. It is held inside the
         lane (CEIL + 8 .. FLOOR - 8), so it never needs the score's
         avoidance: that is for a star on the lid's own row under the
         digits. No bay throws a gift in from the side today, so this is
         the lid star for every gift there is - written anyway, so the
         first one that does is already right. */
      if (Array.isArray(ob.entry)) {
        addStar(clamp(Math.round(ob.entry[0]), 7, VW - 7),
                clamp(Math.round(ob.entry[1]), CEIL + 8, FLOOR - 8),
                'lid', kindOf(ob), ob, 1);
      } else {
        lx = clamp(Math.round(ob.x), 7, VW - 7);
        addStar(lx, Math.abs(lx - VW / 2) < Font.measure(String(score), 4) / 2 + STAR_HUD_PAD
                    ? STAR_HUD_Y : CEIL + 8,
                'lid', kindOf(ob), ob, 1);
      }
    }

    /* the spare life first, so the guns know how many stars are left */
    var boon = null;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'boon' || !isPowerUp(ob) || grabX(ob) <= VW - 2) continue;
      if (!boon || grabX(ob) < grabX(boon)) boon = ob;
    }
    if (boon) {
      ey = Math.round(clamp(grabY(boon), CEIL + 8, FLOOR - 8));
      for (i = 0; i < obstacles.length; i++) {
        ob = obstacles[i];
        if (ob.giftX === undefined || ob.gone) continue;
        if (Math.abs(ob.giftX - ex) < STAR_APART && Math.abs(ob.giftY - ey) < STAR_APART) {
          boon = null; break;
        }
      }
    }

    /* the armed guns, in front of her first, and only the first STAR_GUNS -
       fewer if the lid and the edge already have theirs: a troop of
       Cupmen all loaded with gifts must not be a constellation */
    guns = Math.min(STAR_GUNS, STAR_MAX - watchStars.length - (boon ? 1 : 0));
    gunPick.length = 0;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (!ob.gift || ob.giftX === undefined || ob.gone) continue;
      if (ob.giftX <= 4 || ob.giftX >= VW - 4) continue;
      gunPick.push(ob);
    }
    /* the ones she is flying toward first, then the nearest: a Cupman she
       has passed is scrolling off behind her, and with the lid and the
       edge taken the one slot went to him while one in front of her fired
       a gift unannounced (the Fort at 120Hz) */
    if (gunPick.length > 1) {
      gunPick.sort(function (a, b) {
        return ((a.giftX < px - 12 ? 1 : 0) - (b.giftX < px - 12 ? 1 : 0)) ||
               (Math.abs(a.giftX - px) - Math.abs(b.giftX - px));
      });
    }
    for (i = 0; i < gunPick.length && i < guns; i++) {
      ob = gunPick[i];
      addStar(Math.round(ob.giftX), Math.max(CEIL + 8, Math.round(ob.giftY) - STAR_LIFT),
              'gun', ob.gift, ob, (ob.shots || 0) + 1);
    }

    if (boon) addStar(ex, ey, 'edge', 'life', boon, 1);
  }

  function addDot(x, y, rx, ry, pend, col, a, kind, b, ob) {
    var d = dotPool[watchDots.length] || (dotPool[watchDots.length] = {});
    d.x = x; d.y = y; d.rx = rx; d.ry = ry; d.pend = pend;
    d.col = col; d.a = a; d.kind = kind; d.b = b; d.ob = ob;
    watchDots.push(d);
  }

  /* THE DASHES, every frame, off the last forecast: each one laid by
     layPath, slid by what the room has scrolled since that pass - so it
     stands still on the scenery and goes left with it - and rounded as
     the drops are (Math.round of the screen x), so a dash and the thing
     travelling along it step by the same pixel on the same frame. Left
     out: the ones the thing has already reached (it eats its line), those
     within LINE_GAP of the thing itself, those within STAR_CLEAR of the
     lid's star. A line that stops at a moment rather than a place - a
     kernel already hopping, or a pellet, run LINE_T ahead - fades in over
     LINE_FADE at its far end so it never pops there; a line that stops at
     a place (a touchdown, a landing, a burst, a cut, her) is solid to it.
     A line whose thing has gone - burst, caught, carried off, retired -
     goes with it.

     THE GIFT STILL ON THE LID has no place in the room yet, so its line
     hangs from the star in the SCREEN's frame: every dash where it is
     relative to the spot the gift lets go of, which is the star's spot.
     The frame it lets go, its line hangs from the very point in the room it
     was born at (ob.ruler.bx) until the next forecast lays it afresh from there
     on the same ruler - so the dashes do not move at the seam. */
  function lineList() {
    var now = watchClock, i, j, p, ob, cx, cy, gap, gap2, base, offX, el, tt, x, y, ex, ey, a;
    var pend, fade, ft, nd;
    var lid = null, nd = nextDrop, SC2 = STAR_CLEAR * STAR_CLEAR;
    watchDots.length = 0; watchFeet.length = 0;
    for (i = 0; i < watchStars.length; i++) if (watchStars[i].at === 'lid') lid = watchStars[i];

    for (i = 0; i < paths.length; i++) {
      p = paths[i]; ob = p.ob; p.shown = false;
      pend = !!(p.pre && nd && nd.ob === ob);
      if (pend) {
        /* still waiting on the lid: hangs under its star, hidden with it */
        if (!shedLive || !lid) continue;
        cx = lid.x; cy = lid.y; gap2 = SC2;
        offX = ob.x - p.xs[0];
      } else {
        if (ob.broken > 0 || ob.gone || ob.held || obstacles.indexOf(ob) < 0) continue;
        cx = ob.x; cy = ob.y;
        gap = Math.max(LINE_GAP, (ob.w || 0) / 2 + 2); gap2 = gap * gap;
        offX = p.pre && ob.ruler ? ob.ruler.bx - scroll - p.xs[0] : p.scroll0 - scroll;
      }
      p.shown = true;
      el = now - p.t0;
      base = p.kind ? LINE_GIFT_A : LINE_A;
      fade = p.end === 'horizon' && !p.cut && (p.hops || ob.shot);
      /* a pellet with its `!` up stops short of her (THE PELLET'S STOP) */
      nd = !pend && ob.shot && ob.bang ? p.litN : p.dxs.length;
      for (j = 0; j < nd; j++) {
        tt = p.dts[j];
        if (tt <= el) continue;
        x = p.dxs[j] + offX; y = p.dys[j];
        ex = x - cx; ey = y - cy;
        if (ex * ex + ey * ey < gap2) continue;
        if (lid) { ex = x - lid.x; ey = y - lid.y; if (ex * ex + ey * ey < SC2) continue; }
        a = fade ? base * clamp((p.tmax + el - tt) / LINE_FADE, 0, 1) : base;
        if (a < 0.02) continue;
        addDot(Math.round(x), Math.round(y), x + scroll, y, pend, p.col, a, p.kind, p.dbs[j], ob);
      }
      /* the original's foot, where the thing comes down, until it has */
      if (!isNaN(p.footX) && p.footT > el && nd === p.dxs.length) {
        ft = footPool[watchFeet.length] || (footPool[watchFeet.length] = {});
        ft.x = Math.round(p.footX + offX); ft.rx = p.footX + offX + scroll;
        ft.col = p.kind ? p.col : WATCH_HI; ft.a = FOOT_A; ft.kind = p.kind; ft.ob = ob;
        watchFeet.push(ft);
      }
    }
  }

  /* THE `!`: a white exclamation in a solid block of her ink, sitting just
     above the thing - the block ends 10px above its centre, about 4px over
     an 11px biscuit and 7px over a 3px pellet. It pops 2px high for its
     first TAG_POP and is otherwise perfectly still on the thing: it never
     flashes and never pulses, because the only motion it should show is
     the thing's own.

     It is held on the SCREEN, not under the lid: a thing just let go of is
     a few pixels below the lid, and its mark goes up into the lid band
     above it, where it is drawn over the lid's own art like everything
     else she draws. Held under the lid instead, it came down on top of
     the very biscuit, knife or kernel it was warning of - two marks in
     five on the Counter - covering the thing in the moment it gives the
     most warning of. */
  function drawTag(ctx, ob, ga) {
    var cx = clamp(Math.round(ob.x), 3, VW - 3);
    var top = Math.round(ob.y) - 19;
    if (ob.bang && ob.bangT < TAG_POP) top -= 2;
    top = Math.max(top, 1);
    var a = WATCH_A * (ob.bang ? 1 : clamp(ob.bangFade / TAG_FADE, 0, 1));
    ctx.globalAlpha = ga * a;
    ctx.fillStyle = WATCH_INK;
    ctx.fillRect(cx - 2, top, 5, 9);
    ctx.fillStyle = WATCH_HI;
    ctx.fillRect(cx - 1, top + 1, 3, 4);     /* the bar */
    ctx.fillRect(cx - 1, top + 6, 3, 2);     /* the dot; row top+5 is the gap */
  }

  /* THE STAR: a four-point twinkle in its gift's colour - 3px arms on a
     5px halo of her ink, with a white glint at the heart and at each tip -
     swapping between a 13px and a 9px cross every STAR_WINK on the scene's
     clock: the one thing in her sight that moves of its own accord,
     because a gift that is not there yet has no motion of its own to show.

     It was 7px and white with a heart of her green, and the owner found it
     barely noticeable; on every bay it was a speck to hunt for, and it did
     not say what was coming. Now it is nearly twice the size, the colour
     says the kind, and the solid ink halo is what carries it off the pale
     walls (the Counter's stone, the Ceiling's plaster) as the `!`'s block
     carries the `!`. */
  function drawStar(ctx, x, y, col, ga, big) {
    var h = big ? 6 : 4;                         /* half-length of an arm */
    ctx.globalAlpha = ga * WATCH_A;
    ctx.fillStyle = WATCH_INK;                   /* the halo */
    ctx.fillRect(x - 2, y - h, 5, 2 * h + 1);
    ctx.fillRect(x - h, y - 2, 2 * h + 1, 5);
    ctx.fillStyle = col;                         /* the arms */
    ctx.fillRect(x - 1, y - h + 1, 3, 2 * h - 1);
    ctx.fillRect(x - h + 1, y - 1, 2 * h - 1, 3);
    ctx.fillStyle = WATCH_HI;                    /* the glint: heart and tips */
    ctx.fillRect(x, y, 1, 1);
    ctx.fillRect(x, y - h + 1, 1, 1); ctx.fillRect(x, y + h - 1, 1, 1);
    ctx.fillRect(x - h + 1, y, 1, 1); ctx.fillRect(x + h - 1, y, 1, 1);
  }

  /* Both lists were made in updateWatch, so what is drawn is exactly what
     a headless test reads off inspect(). Stars under tags: a hazard's
     warning is the one that must never be covered. */
  function drawWatch(ctx) {
    var ga = ctx.globalAlpha, i, s, big = Math.floor(t / STAR_WINK) % 2 === 0;
    for (i = 0; i < watchStars.length; i++) {
      s = watchStars[i];
      drawStar(ctx, s.x, t - s.born < STAR_POP ? s.y - 2 : s.y, s.col, ga, big);
    }
    for (i = 0; i < watchTags.length; i++) {
      if (!watchTags[i].gone) drawTag(ctx, watchTags[i], ga);
    }
    ctx.globalAlpha = ga;
  }

  /* THE LINES, on the room layer (drawBg calls this after the level's
     overlay and before the heat): each dash the original's, 1 x 2 px
     from its point down; then the landing brackets, the original's foot.
     A pixel of ink beside each (a row under each foot) only if
     LINE_SHADE_K is turned up. Everything was decided in lineList. The
     context's alpha AND fill are handed back as they were found: a pass
     drawn after this one that fills with whatever was last set (the Bar
     lays a faint wash that way) must not come out tinted by her dashes. */
  function drawLines(ctx) {
    var ga = ctx.globalAlpha, fs = ctx.fillStyle, i, d;
    for (i = 0; i < watchDots.length; i++) {
      d = watchDots[i];
      if (LINE_SHADE_K > 0) {
        ctx.globalAlpha = ga * d.a * LINE_SHADE_K;
        ctx.fillStyle = WATCH_INK;
        ctx.fillRect(d.x + 1, d.y, 1, 2);
      }
      ctx.globalAlpha = ga * d.a;
      ctx.fillStyle = d.col;
      ctx.fillRect(d.x, d.y, 1, 2);
    }
    for (i = 0; i < watchFeet.length; i++) {
      d = watchFeet[i];
      if (LINE_SHADE_K > 0) {
        ctx.globalAlpha = ga * d.a * LINE_SHADE_K;
        ctx.fillStyle = WATCH_INK;
        ctx.fillRect(d.x - 3, FLOOR - 1, 7, 1);
      }
      ctx.globalAlpha = ga * d.a;
      ctx.fillStyle = d.col;
      ctx.fillRect(d.x - 3, FLOOR - 2, 7, 1);
      ctx.fillRect(d.x - 3, FLOOR - 4, 1, 2);
      ctx.fillRect(d.x + 3, FLOOR - 4, 1, 2);
    }
    ctx.globalAlpha = ga;
    ctx.fillStyle = fs;
  }

  /* ----------------------------------------------------------- the flick

     Gerald's hunger drags power-ups in; the crawfish's tail knocks hazards
     out. Same shape, opposite sign, and deliberately blind to power-ups:
     batting the hot pepper away would be a curse dressed as a gift. The two
     abilities share isPowerUp() and read it in opposite directions, which
     is the whole of the symmetry. */

  /* `ob.girth` - A DROP THAT IS NOT A POINT (2026-11-21). The tail and the
     sour face both measure their reach to a drop's (x, y), which is right
     for an egg, a fork, a marble: things a hit radius across. The Coat
     Rack's open umbrella is 36 wide and hangs 21 below its own y, so its
     canopy's rim touched a doodad at 29px from that point while the tail
     reaches 28 - "Saddam is unable to break the umbrellas and Pickle does
     not seem to repel them", the owner wrote, and he was right: it killed
     him one pixel before he could reach it. A drop that says `girth: true`
     is reached by its BOXES instead - the nearest point of whatever
     rectsFor publishes for it, the same boxes collide() will test - and
     nothing else about either ability changes. Without the flag the two
     loops compute exactly the dx*dx + dy*dy they always did. */
  function girthD2(ob) {
    var r = [], best = Infinity, i, b, dx, dy, d;
    art.rectsFor(ob, r);
    for (i = 0; i < r.length; i++) {
      b = r[i];
      dx = Math.max(b[0] - player.x, 0, player.x - (b[0] + b[2]));
      dy = Math.max(b[1] - player.y, 0, player.y - (b[1] + b[3]));
      d = dx * dx + dy * dy;
      if (d < best) best = d;
    }
    if (best === Infinity) { dx = player.x - ob.x; dy = player.y - ob.y; best = dx * dx + dy * dy; }
    return best;
  }

  function updateFlick() {
    var f = doodad.flick;
    if (!f || flickCool > 0) return;
    var R = f.reach;
    for (var i = obstacles.length - 1; i >= 0; i--) {
      var ob = obstacles[i];
      if (ob.type !== 'drop' || ob.broken || isPowerUp(ob)) continue;
      var dx = player.x - ob.x, dy = player.y - ob.y;
      if ((ob.girth ? girthD2(ob) : dx * dx + dy * dy) > R * R) continue;
      lash(ob);
      smashDrop(ob);
      obstacles.splice(i, 1);
      /* one flick takes one thing, and then the tail has to come back:
         two arriving together is exactly the moment he should not get
         both, so stop looking rather than clearing the sky */
      flickCool = f.cool;
      return;
    }
  }

  /* the tail back under him. Quiet, but it has to be visible somewhere or
     the first drop that sails through reads as the ability being broken
     rather than spent. */
  function flickReady() {
    Audio3.play('ready');
    for (var i = 0; i < 5; i++) {
      particles.push({ x: player.x - 9 + rand(-2, 2), y: player.y + rand(-4, 6),
                       vx: rand(-40, -8), vy: rand(-26, 10),
                       life: rand(0.16, 0.36), g: 30,
                       col: chance(0.5) ? doodad.accentLight : '#fff3d0' });
    }
  }

  /* the flick of the tail, thrown at what it just knocked down */
  function lash(ob) {
    var a = Math.atan2(ob.y - player.y, ob.x - player.x);
    for (var i = 0; i < 9; i++) {
      var sp = rand(50, 150);
      particles.push({ x: player.x + Math.cos(a) * 8, y: player.y + Math.sin(a) * 8,
                       vx: Math.cos(a + rand(-0.4, 0.4)) * sp,
                       vy: Math.sin(a + rand(-0.4, 0.4)) * sp,
                       life: rand(0.12, 0.3), g: 40,
                       col: chance(0.5) ? doodad.accentLight : '#fff3d0' });
    }
  }

  /* ------------------------------------------------------ the sour face

     PICKLE'S: nothing wants to touch a pickle. Every plain drop inside
     `reach` of him is pushed sideways, AWAY from him, at up to `push` px/s -
     all of it at his edge and none at the rim - after the level has moved
     it this frame, so the level's own step never has to know. A drop dead
     above him goes the way the room is already carrying it, behind him.
     Gifts are not hazards and are left alone (isPowerUp, Saddam's test the
     other way round), and so is a gift in a crow's talons, a broken drop
     and a pellet in flight - a shot is aimed, and bending an aimed thing is
     Saddam's job, not this. It never removes anything: a fast drop square
     on him still arrives, just less often. The puff of green off each one
     it leans on is what says it is him doing it. */
  function updateRepel(dt) {
    var R = doodad.repel;
    if (!R || state !== 'play') return;
    var reach = R.reach + hitR();
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type !== 'drop' || ob.broken > 0 || ob.held || ob.away || ob.shot || isPowerUp(ob)) continue;
      var dx = ob.x - player.x, dy = ob.y - player.y;
      /* how near it is: to its point, or to its boxes if it has girth
         (see girthD2) - the puffs below still fly along the line to its
         point, which is where the thing is */
      var d2 = ob.girth ? girthD2(ob) : dx * dx + dy * dy;
      if (d2 > reach * reach) continue;
      var k = 1 - Math.sqrt(d2) / reach;
      var side = dx > 0.5 ? 1 : -1;
      ob.x += side * R.push * k * dt;
      /* the sour breath: a puff off his face toward the thing, and one off
         the thing's near side as it flinches, harder the closer it is */
      if (chance(dt * 40 * k)) {
        var dn = (ob.girth ? Math.sqrt(dx * dx + dy * dy) : Math.sqrt(d2)) || 1;
        var ux = dx / dn, uy = dy / dn, br = bodyR();
        particles.push({ x: player.x + ux * br, y: player.y + uy * br,
                         vx: ux * rand(50, 90) - speed * 0.2, vy: uy * rand(50, 90) - 10,
                         life: rand(0.18, 0.35), g: -20,
                         col: chance(0.5) ? SOUR_HI : SOUR_MID });
        particles.push({ x: ob.x - side * 4, y: ob.y + rand(-3, 3),
                         vx: side * rand(20, 60) - speed * 0.2, vy: rand(-30, -5),
                         life: rand(0.2, 0.45), g: -20,
                         col: chance(0.5) ? SOUR_HI : SOUR_MID });
      }
    }
  }

  /* ------------------------------------------------------ the popcorn

     COBB'S: a drop his heat bursts pays `pay` - to the score and never to
     the pace, for the reason `pay` gives on the plank: the level must not
     hurry for his points. Called from collide()'s smash, after smashDrop has
     made its own mess, so this is the popcorn on top of it and the point. */
  function popPay(ob) {
    var p = doodad.pop.pay;
    score += p; pops += p;
    scorePop = 0.36;
    Audio3.play('pop');
    for (var i = 0; i < 14; i++) {
      particles.push({ x: ob.x + rand(-4, 4), y: ob.y + rand(-4, 4),
                       vx: rand(-70, 70) - speed * 0.2, vy: rand(-140, -40),
                       life: rand(0.35, 0.7), g: 300,
                       col: chance(0.4) ? POP_HI : (chance(0.5) ? POP_MID : POP_DEEP) });
    }
    caption('POP +' + p, ob.x, ob.y - 14, POP_HI);
    /* the score moved, so both of takeGold's checks, in its order */
    checkPassed();
    checkUnlocks();
  }

  /* ------------------------------------------------------ the soak

     A PILLAR PASSED SOUR while somebody's soak is owed in this room: counted
     on the save, shown as a count over him, and the stall opened when it is
     full - checkLimeUnlocks' flourish, under its passkey rule. */
  function checkBrine() {
    var won = Doodads.noteBrine(level.id);
    var have = Doodads.brineTaken(brine.room);
    brine = Doodads.brineable(level.id);
    if (!won.length) {
      if (brine) caption('SOAKED ' + Math.min(have, brine.need) + ' OF ' + brine.need, player.x, player.y - 20, SOUR_HI);
      return;
    }
    if (!Doodads.masterKey()) {
      for (var i = 0; i < won.length; i++) { unlocked.push(won[i]); announce('doodad', won[i]); }
      sourBanner = 0; capPop = 0;
      Audio3.play('unlock');
      Screen.shake(2.5, 0.3);
      for (var k = 0; k < 30; k++) {
        var a = rand(0, TAU), sp = rand(40, 170);
        particles.push({ x: player.x, y: player.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                         life: rand(0.5, 1.2), g: -50,
                         col: chance(0.45) ? UI.C.gold : (chance(0.5) ? won[0].accentLight : '#fff3d0') });
      }
    }
    bank(Achievements.check());
  }

  /* THE SMALL CAPTION, the streak's shape: thrown where it happened,
     clamped on screen the way the gold's shout is, and the newest wins */
  function caption(text, x, y, col) {
    capText = text;
    var half = Math.min(VW / 2, Math.ceil(Font.measure(text, 1) / 2) + 2);
    capX = clamp(x, half, VW - half);
    capY = clamp(y, CEIL + 6, FLOOR - 10);
    capCol = col;
    capPop = 0.9;
  }

  function drawCap(ctx) {
    if (state === 'entry') return;
    var k = clamp(capPop / 0.6, 0, 1);
    var ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * (k > 0.6 ? 1 : k / 0.6);
    UI.text(ctx, capText, capX, capY - (1 - k) * 15,
            { align: 'center', colour: capCol, shadow: UI.C.shadow });
    ctx.globalAlpha = ga;
  }

  /* ----------------------------------------------------- the succulent */

  function takeBoon(ob) {
    ob.taken = true;
    boonName = ob.name || 'SUCCULENT';
    boonBanner = 1.4;
    lifePop = 0.45;
    if (lives >= LIVES_MAX) {
      /* The pot is full. Flying through a glowing pickup and having nothing
         happen reads as a bug, and the player had no way to know they were
         at the cap in the instant they committed to the dive. */
      boonBonus = true;
      score += BOON_BONUS;
      pace += BOON_BONUS;
      scorePop = 0.36;
      /* checkPassed BEFORE checkUnlocks, the pair and the order takeGold
         uses for its +5 and for the same reason: three points step over
         things. Only checkUnlocks was called here, so a succulent taken on
         a full pot could carry the score past a name on the table in total
         silence - no PASSED caption, no chirp - and leave `target` pointing
         at a row already behind, so the NEXT plank announced the wrong one
         too. A score that moves has to be offered to both. */
      checkPassed();
      checkUnlocks();
    } else {
      boonBonus = false;
      lives++;
      pottedLives++;
    }
    Audio3.play('life');
    /* at the plant, not at the thing it grew out of: once Gerald has lifted
       a rosette clear of its pot the burst belongs where he took it, and a
       fruit hanging off the ceiling is nowhere near the floor at all */
    for (var i = 0; i < 26; i++) {
      var a = rand(0, TAU), sp = rand(30, 140);
      particles.push({ x: grabX(ob), y: grabY(ob), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 50,
                       life: rand(0.4, 1.0), g: -60,
                       col: ob.burst ? ob.burst[randInt(0, ob.burst.length - 1)]
                          : (chance(0.4) ? LIFE_PALE : (chance(0.5) ? LIFE_LEAF : LIFE_TIP)) });
    }
    checkBoonUnlocks();
    /* 'boon' and 'boon.couch': every spare life on the Couch is a coaster, so
       DO YOU RESPECT WOOD? is the suffixed key. Note that THE SURVIVOR MAN is
       NOT on this tally - it reads the existing 'succulents' save key that
       checkBoonUnlocks just bumped, so a player who has already taken twenty
       earns it the moment the game next boots rather than having to go and
       take twenty more. Anything that can be counted out of the save file
       already is counted out of the save file. */
    bank(Achievements.note('boon', level));
    momGift(null);
  }

  /* Some doodads are bought with succulents rather than with a score, so
     taking one is its own unlock moment. It is banked even when the pot
     was already full and the plant paid out points instead: the player
     still went and got it, and a cap they could not see is no reason to
     lose the credit. The extra-life shout stands down when this lands -
     the two captions share the middle of the screen, and a doodad coming
     out of its stall is the bigger news. */
  function checkBoonUnlocks() {
    var won = Doodads.noteBoon();
    if (!won.length || Doodads.masterKey()) return;
    for (var i = 0; i < won.length; i++) { unlocked.push(won[i]); announce('doodad', won[i]); }
    boonBanner = 0;
    Audio3.play('unlock');
    Screen.shake(2.5, 0.3);
    for (var k = 0; k < 30; k++) {
      var a = rand(0, TAU), sp = rand(40, 170);
      particles.push({ x: player.x, y: player.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                       life: rand(0.5, 1.2), g: -50,
                       col: chance(0.45) ? UI.C.gold : (chance(0.5) ? won[0].accentLight : '#fff3d0') });
    }
  }

  /* ---------------------------------------------------------- the gold

     Five planks in one can, and nothing else changes - no heat, no size, no
     spare life. It is the reward for going and getting something, which is
     why the shout lands where it was caught rather than in the middle of
     the screen: that slot already belongs to SPICY!, SAVED!, EXTRA LIFE,
     the unlock queue and the hazard warning, and a can can be taken in the
     middle of any of them. */
  function takeGold(ob) {
    score += GOLD_BONUS;
    pace += GOLD_BONUS;
    scorePop = 0.42;
    goldPop = 0.6;
    /* THE CLAMP IS THE CAPTION'S OWN HALF WIDTH, not a flat 30. It was
       30, which is the right number for a six letter name and wrong for
       anything longer: the Couch had to shorten MARSHMALLOW to MALLOW
       for it, and the Mantle's CAPYBARA hit it next - 'CAPYBARA +5'
       measures 65, so a capybara caught at the left edge drew its C
       from x -2.5 and lost half the glyph. Measuring the string is the
       fix that holds for every level after this one as well: a bay may
       call its bonus whatever the thing in the photograph actually is
       and the shout stays on screen. The +2 is the drop shadow, and the
       lower bound keeps a caption wider than the screen centred rather
       than inverting the clamp. */
    var goldHalf = Math.min(VW / 2,
                            Math.ceil(Font.measure((ob.name || 'GOLD') + ' +' + GOLD_BONUS, 1) / 2) + 2);
    goldX = clamp(ob.x, goldHalf, VW - goldHalf);
    goldY = Math.max(CEIL + 6, ob.y - 14);
    goldName = ob.name || 'GOLD';
    Audio3.play('scoreHot');
    for (var i = 0; i < 20; i++) {
      var a = rand(0, TAU), sp = rand(30, 150);
      particles.push({ x: ob.x, y: ob.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                       life: rand(0.35, 0.95), g: -50,
                       col: chance(0.45) ? UI.C.gold
                          : (chance(0.5) ? '#fff3d0' : UI.C.goldDark) });
    }
    /* +5 steps clean over things. Both of these ask what the jump CROSSED
       rather than what it landed on, so a can is allowed to open a level and
       overtake a name on the table in the same instant. */
    checkPassed();
    checkUnlocks();
    /* AND THE +5 ITSELF IS A CURRENCY NOW. Two doodads are bought with
       particular gold drops - three quarters, three capybaras - so a can
       caught is a can counted, by THE ART'S OWN WORD FOR IT and never by the
       level: "collect 3 quarters" means three quarters, and a second bay that
       ever shed quarters would and should count toward the same three. The
       fallback matters for the Backyard, whose three levels name nothing and
       whose cans therefore all count as 'GOLD' together - which is the same
       sentence read the same way.
       AFTER checkUnlocks and BEFORE the note below, and both halves of that
       are deliberate. After, so a +5 that opens a level or a whole room gets
       into the banner queue ahead of the stall - the bigger news goes first.
       Before, so that by the time Achievements.note runs its check() the
       stall is already open and POULTRY CATCHER can see it. */
    checkGoldUnlocks(ob.name || 'GOLD');
    /* After the unlock bookkeeping, not before it: +5 can open a level, a
       room and a doodad all at once, and those are the bigger news and have
       to reach the banner queue first. 'gold' and 'gold.mantle' - every gold
       drop on the Mantle is a capybara, so DON'T WORRY, BE CAPY is the
       suffixed key and nothing here has to know what this bay calls its
       bonus. ob.name is the art's word for the thing, and it is for the
       shout; the tally is keyed on the LEVEL, because a bay's gold is
       whatever that bay says it is and the id cannot be renamed by art. */
    bank(Achievements.note('gold', level));
    momGift(null);
  }

  /* checkLimeUnlocks' twin, one axis over: a doodad bought with three of one
     particular +5 rather than with three limes. The roster owns the tally in
     its own save key and hands back only the stalls THIS catch opened, so
     this never has to know how many are needed or how many are in hand - and
     a second catch after the third returns an empty list, which is what stops
     the fanfare firing again on every quarter from then on.

     The +5 shout stands down, exactly as SOUR! and EXTRA LIFE do at their own
     unlock sites: 'QUARTER +5' is drawn out at the catch and the stall banner
     owns the middle of the screen, but the two are both news in the same
     instant and a doodad coming out of its stall is the bigger one. The score
     and the particles are untouched - the +5 still lands, it just stops
     shouting about itself. */
  function checkGoldUnlocks(name) {
    var won = Doodads.noteGold(name);
    if (!won.length || Doodads.masterKey()) return;
    for (var i = 0; i < won.length; i++) { unlocked.push(won[i]); announce('doodad', won[i]); }
    goldPop = 0;
    Audio3.play('unlock');
    Screen.shake(2.5, 0.3);
    for (var k = 0; k < 30; k++) {
      var a = rand(0, TAU), sp = rand(40, 170);
      particles.push({ x: player.x, y: player.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                       life: rand(0.5, 1.2), g: -50,
                       col: chance(0.45) ? UI.C.gold : (chance(0.5) ? won[0].accentLight : '#fff3d0') });
    }
  }

  /* A hit that might not be fatal. Returns true when collide() should stop
     looking - either the run ended, or the world just changed underneath it
     and the rects it is still holding are stale. */
  function hurt(cause) {
    /* nothing touches him on the wave - see "the wave" */
    if (invuln > 0 || surf) return false;
    if (lives > 0) { save(cause); return true; }
    /* POLLOS'S BAILOUT, after the spare lives (a life costs nothing, so it
       goes first) and only while he can cover it: an early mistake is still
       a death */
    var b = doodad.bailout;
    if (b && bails < b.max && score >= bailPrice) { bail(cause); return true; }
    die(cause);
    return true;
  }

  /* A MISTAKE BOUGHT OFF. The score pays for it where everybody can see -
     the digits drop and a red minus slides down off them - and the next one
     costs `grow` times as much. `pace` keeps every point: the level paced
     itself on work he did, and paying for a mistake does not undo the
     work. The rest is a save's to the letter (clearTrouble), the grace and
     the cleared column included, under its own banner. */
  function bail(cause) {
    var b = doodad.bailout, paid = bailPrice;
    score -= paid;
    bails++;
    bailPrice = Math.round(bailPrice * b.grow);
    bailNote = paid;
    target = nextTarget();
    saveBanner = 1.5;
    caption('-' + paid, VW / 2 + Font.measure(String(score), 3) / 2 + 14, 40, BAIL_INK);
    Audio3.play('save');
    Audio3.play('scoreHot');
    clearTrouble(cause);
  }

  /* One mistake bought back. The doodad is deliberately NOT moved out of
     trouble - putting it somewhere else can always put it somewhere worse.
     The trouble is taken out of the world instead. The run never leaves the
     'play' state, so pause, the results screen and the score submission all
     need to know nothing about any of this. */
  function save(cause) {
    lives--;
    /* Spend the ones out of a pot first, and remember which kind went, so
       the caption can say so. A doodad that brings its own spare can be
       holding one of each at once, and "ONE SUCCULENT SPENT" over a life
       she walked in with is a small lie the screen does not need to tell. */
    spentPotted = pottedLives > 0;
    if (spentPotted) pottedLives--;
    saveBanner = 1.5;
    bailNote = 0;
    lifePop = 0.45;
    Audio3.play('save');
    clearTrouble(cause);
  }

  /* WHAT A SAVE DOES TO THE WORLD, whoever paid for it - a spare life, or
     Pollos's points: the grace, the flash, the ice gone, the column cleared
     and the edges lifted. Split out of save() so the two can never drift. */
  function clearTrouble(cause) {
    invuln = SAVE_GRACE;
    saveFlash = 0.13;
    /* the world's trouble taken away, and the ice is the world's trouble */
    shatterIce(false);
    Screen.shake(5, 0.4);

    for (var i = obstacles.length - 1; i >= 0; i--) {
      var ob = obstacles[i];
      /* ob.keep: a thing the level says is too big to be taken out of the
         world by a spare life. It stays, and the grace is what protects him
         from it - the house rule bends here rather than breaks, because the
         trouble a keeper causes is what it SENDS, and that is cleared below
         like anything else in reach. */
      if (ob.keep) continue;
      /* nor a gift in a crow's talons: it is not trouble, and it is not
         the world's to take - see "the ordnance" */
      if (ob.held) continue;
      if (ob.type === 'litter' || ob.type === 'boon') continue;
      if (ob.type === 'drop' && ob.broken > 0) continue;
      /* A SHOT IS CLEARED WHEREVER IT IS, reach or no reach: the keeper's
         argument above made general - what a shooter SENT is the trouble.
         Not for safety: a shot in flight is at most ~230px out and crosses
         that in well under the 1.7s grace, so it could only pass through
         him harmlessly. For the read: a save is the world's trouble taken
         away, and shots sailing through a blinking doodad say it was not.
         Only a level that fires (ob.shot) ever reaches this line. */
      if (ob.shot) {
        splatter(ob.x, ob.y, !!ob.spicy, 8, ob.burst);
        obstacles.splice(i, 1);
        continue;
      }
      if (ob.x + (ob.w || 40) < player.x - SAVE_BEHIND) continue;
      if (ob.x > player.x + SAVE_AHEAD) continue;
      /* in its own colours if it carries a pair (ob.burst): see splatter */
      if (ob.type === 'drop') splatter(ob.x, ob.y, !!ob.spicy, 8, ob.burst);
      else clearBurst(ob.x + (ob.w || 20) / 2);
      obstacles.splice(i, 1);
    }

    /* The two edges of the room, in HIS frame rather than the room's. A
       save at the edge his own pull drives him INTO has to shove him off
       it, or he lands again next frame: 14px of lift and a 250px/s kick,
       which the thumb's reflex flap only adds to. A save at the edge his
       pull carries him AWAY from needs no kick - it needs ROOM, because the
       thumb that just put him there is already flapping again, flap() SETS
       vy rather than adding to it, and a flap from rest covers 48px toward
       that edge: 50 is one flap plus two, and from there the reflex leaves
       1.6px of hitbox clear. For the roster today the floor is the first
       edge and the lid the second; for a `helium` doodad (none today) it is
       the lid and the floor. Same four numbers either way - down() says which edge
       gets which pair. Full-size HIT_R on purpose: this is a lift clear of
       trouble and not a collision test, so a shrivelled doodad has no
       reason to be given the smaller, meaner one. The column has just
       been cleared by SAVE_BEHIND/SAVE_AHEAD, so there is nothing out
       there to be put onto. */
    var pulledIn = (cause === 'ground') === (down() > 0);
    if (cause === 'ground') {
      player.y = Math.min(player.y, ground() - HIT_R - (pulledIn ? 14 : 50));
      feetY = -Infinity;
      player.vy = pulledIn ? -250 : 0;
    }
    if (cause === 'ceiling') {
      player.y = Math.max(player.y, CEIL + HIT_R + (pulledIn ? 14 : 50));
      player.vy = pulledIn ? 250 : 0;
    }
    for (var k = 0; k < 22; k++) {
      var a = rand(0, TAU), sp = rand(40, 150);
      particles.push({ x: player.x, y: player.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                       life: rand(0.4, 1.0), g: -40,
                       col: chance(0.45) ? LIFE_PALE : LIFE_LEAF });
    }
  }

  /* what is left of an obstacle the succulent took out of the way */
  function clearBurst(x) {
    for (var i = 0; i < 10; i++) {
      particles.push({ x: x + rand(-10, 10), y: rand(CEIL, FLOOR),
                       vx: rand(-70, 70), vy: rand(-90, -10),
                       life: rand(0.3, 0.8), g: 300,
                       col: chance(0.5) ? FX.ground : FX.groundHi });
    }
  }

  /* --------------------------------------------------------- the ring

     A hazard that costs you nothing and ruins everything. An obstacle - any
     obstacle that is not a drop and not a boon - may carry

       ob.stun = { time: seconds, amp: px, say: 'HEADING', sub: 'second line' }

     and flying into it shakes the screen instead of ending the run. Nothing
     about lives, score or state changes; the doodad, gravity, the flap and
     the hitbox are all exactly as they were. What it takes is the player's
     ability to read the next three seconds of the level, which in a game
     where the whole skill is reading the next three seconds is plenty.

     The heat's top-up rule, because it is the right rule for anything that
     can arrive twice: a second one extends rather than restarting, the
     total is bounded, and a chain of them always ends. */
  function stun(ob) {
    ringing = ringing > 0 ? Math.min(ob.stun.time * 1.6, ringing + ob.stun.time * 0.6)
                          : ob.stun.time;
    ringAmp = Math.min(ob.stun.amp, 12);
    stunTime = ob.stun.time;
    buzzTimer = 0;
    /* THE ROLL, for a stun that asks for one with ob.stun.roll (degrees).
       The clamp above does NOT move, and the reason is the whole reason
       this field exists: beginFrame gives all three canvases the same
       (shakeX, shakeY), so a shake slides the doodad and the planks
       TOGETHER and the one number the player is reading - the doodad's
       height against the next gap - survives it untouched. That is why
       the ring cost about zero planks at an amp of 8 and would have cost
       about zero at 20. Screen.roll tilts the stage instead, which tilts
       the HORIZON: every pixel stays honest and collision never learns
       about it, but a gap dx ahead now sits dx*sin(theta) off where the
       eye puts it. It runs for what is LEFT of the ring, not for
       ob.stun.time, so the swing decays to exactly zero as the buzz
       stops - including on a top-up, where the ring is the longer
       number. Screen caps the angle itself, for the same reason the amp
       is capped: a punish must never make the game unplayable. */
    if (ob.stun.roll) Screen.roll(ob.stun.roll, ringing);
    stunBanner = 1.1;
    /* ONE TENANT FOR THE SLOT AT 112/138, AND THE NEWEST NEWS WINS.
       SPICY!, SOUR! and this all shout in the same two rows for the same
       1.1 seconds, and until the Living Room no level could shed two of
       them: the Whiteboard sheds both drops and the Desk is the first bay
       with a stun, so two captions landed on top of each other and read
       as mush. A banner is 1.1s of NEWS, and two pieces of news inside
       one second mean the player wants the later one - the gauges go on
       showing that both power-ups are still running, which is the part
       that is a state rather than an announcement. */
    spicyBanner = 0; sourBanner = 0; whirlBanner = 0; surfBanner = 0;
    stunSay = ob.stun.say || 'OOF!';
    stunSub = ob.stun.sub || '';
    stunFlash = 0.08;
    Audio3.play('ring');
    /* the thing coming apart where it was touched. `ob.y === undefined` is
       a pillar-or-spike-shaped obstacle, which has no centre height of its
       own, so the burst goes where the doodad is instead. */
    for (var i = 0; i < 12; i++) {
      particles.push({ x: ob.x + ob.w / 2, y: ob.y === undefined ? player.y : ob.y,
                       vx: rand(-70, 70), vy: rand(-60, -10),
                       life: rand(0.2, 0.5), g: 200,
                       col: chance(0.5) ? FX.splatHi : FX.splat });
    }
    /* A ring counted. collide() tests `invuln > 0` and leaves the icon
       standing before it ever gets here - a hazard you cannot be hurt by is
       a hazard you have not met yet - so anything that reaches this line is
       a ring the player actually took, which is what "SURVIVE 3
       NOTIFICATIONS IN ONE RUN" has to mean. And it is reached at the ring
       rather than at the end of the run on purpose: a doodad that takes its
       third ring and then flies into the next plank keeps the badge, because
       it did survive three notifications - it was something else that got
       it - and a run only has to reach the roster once, here. */
    stuns++;
    bank(runStat('run.stun', stuns));
  }

  /* --------------------------------------------------------- the bop

     A THING LANDED ON. collide() calls this only for a flagged rect struck
     from above (see the test there); everything about what the bop MEANS -
     a hit point, a reward, a fall - is the level's, through art.bopFoe, and
     everything about what it FEELS like is here, because it is the doodad
     that bounces and the doodad is the engine's.

     He is put on top of the rect, one pixel clear, so the frame after a bop
     cannot test him inside the thing he just came off. The rebound is
     BOP_LIFT of a flap through flapV(), so a light doodad bounces lightly,
     and the spring is zeroed - Koa's spring is about a flap taken while
     falling, and a bop is not a flap. For a balloon (down() < 0) only a
     nudge: his own gravity is already throwing him at the lid, and a full
     flap downward off a bop would be the room hitting him twice - -40 is
     0.43s to the lid from a surface 129px above the floor, the same as any
     doodad falling that far.

     WHY 0.72 AND NOT A FULL FLAP. The rebound is a movement he did not
     make, so it must never carry him somewhere he would not have gone. It
     was flapV() * 1.05, -355: a 53px rise in 0.30s, and off a surface whose
     top is at 176 that put his hitbox top at 100 - inside every upper
     column whose gap starts below 100, about a third of them at gapMin 82,
     a death by a plank that arrived during a bounce. -338 * 0.72 = -243
     rises 243^2 / 2360 = 25px and peaks at 0.21s (Billy: -199 over his 850,
     23px), so off that 176 the apex hitbox top is 176 - 1 - 11 - 25 - 11 =
     128, past the deepest gapY of 126: the bounce alone can no longer lift
     him into a column, and it only ever moves him away from a lower one.
     A surface set HIGHER than 175 gives that guarantee up. A level may buy
     it back by dropping the flagged rect while a plank is near, which it
     can see in the list and the engine cannot judge for it - or, as the
     tallest surface in the game now does, leave it there and let the
     rebound into a column be the player's risk: a bop is a landing the
     player chooses, and a surface that vanished half the time read as a
     bop that did not register. Either way it is the level's call.

     bopCool is the 0.3s in which the surface is not there, so one landing
     is one bop however many frames the hitbox spends overlapping it on the
     way back up. It is NOT a hurt: the grace after a save does not stop it,
     no life is spent and nothing is spliced.

     The particles are the thing's own colours when it carries a pair
     (ob.burst) and the bay's puff otherwise. Then the level is told, and
     because the level may have just pushed something into the born queue
     and written a deed, a banner and a cry into the ledger, both are
     emptied HERE: collide() runs after the per-frame drain, and this may be
     the last thing a run does before the same walk ends it. */
  function bop(ob, r) {
    bopCool = 0.3;
    player.y = r[1] - hitR() - 1;
    player.vy = down() > 0 ? flapV() * BOP_LIFT : -40;
    player.spring = 0;
    player.flapTimer = 0.22;
    player.angle = -0.36 * down();
    Audio3.play('stomp');
    Screen.shake(2.5, 0.2);
    for (var i = 0; i < 12; i++) {
      var a = rand(-TAU / 2, 0), sp = rand(40, 140);
      particles.push({ x: player.x + rand(-6, 6), y: r[1],
                       vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
                       life: rand(0.25, 0.6), g: 300,
                       col: ob.burst ? ob.burst[i % ob.burst.length]
                                     : (chance(0.5) ? FX.puffHi : FX.puff) });
    }
    if (art.bopFoe) art.bopFoe(ob, run);
    if (born.length) admitBorn();
    drainLedger();
  }

  /* --------------------------------------------------------- the heat */

  function grabSpicy(ob) {
    /* ROCKY NEVER GETS HOT: a hot drop puts him on a wave instead. Here,
       at the top of the one way in, so the heat is never lit at all - no
       flash, no hurry, no streak, no deed. See "the wave". */
    if (doodad.wave) { grabSurf(ob); return; }
    var sq = doodad.squall;
    /* spicyTime() and not SPICY_TIME, and the local is so that the FULL
       duration and the top-up cap built off it can never disagree: a doodad
       who makes what he picks up last longer has to carry the x1.6 ceiling
       and the x0.6 increment up with him, or the second drop of a pair would
       be capped at a number shorter than the first drop alone gave him. */
    var full = spicyTime();
    /* a second one part way through tops the heat up rather than
       restarting it, so a lucky pair is worth chasing - lightHeat() is that
       rule, and a dose of Hatchling's Mom goes through it too */
    var wasHot = lightHeat(full, full * 0.6);
    realHot = true;
    spicyFlash = 0.14;
    spicyBanner = 1.1;
    /* THE SQUALL HEADS-UP, once per run, at the instant it first matters - not on the
       first flap (abilityWarn's slot), because the hold starts mid-run and a sentence
       about not falling means nothing to a doodad still falling. 3.5 and not 2.4: the
       shout owns the slot for its 1.1 s (drawHazardWarning yields to spicyBanner), so
       this leaves the usual 2.4 s of warning after it. It overwrites whatever hazard
       sentence is up, the drop's precedent: stopping falling is the bigger news. */
    if (sq && !wasHot && !squallWarned) {
      squallWarned = true; warnLines = sq.warn; hazardWarn = 3.5;
    }
    /* the banner slot has one tenant - see stun() */
    sourBanner = 0; stunBanner = 0; whirlBanner = 0; surfBanner = 0;
    /* A GAUGE TAKES ITS ROW WHEN IT IS CAUGHT AND KEEPS IT UNTIL IT DIES.
       Both gauges used to work out their y every frame from whether the
       OTHER one was live, so on the Whiteboard the lime and its caption
       jumped 12px the moment the heat faded - a bar that moves while it
       is counting down reads as a glitch, not as a layout. The row is
       decided once, here, from what is on screen at the moment of the
       catch: take 80 unless the lime already has it, in which case drop
       to 92. A top-up does not re-decide, because the bar is already
       somewhere and the player is already watching it there.
       The test is `sour > 0` rather than the eased `shrivel`, which is
       what the drawing side reads: shrivel is a frame behind, and two
       drops taken in the SAME frame would otherwise both claim 80 and
       stay there for the whole seven seconds. The claim itself is made in
       lightHeat(), above, because a dose of Mom lights a heat with no catch
       and needs a row as much as a catch does. */
    /* THE DEED: both timers running at the same instant. This is the cheapest
       place in the whole file that cannot miss the moment - it is the exact
       line where the heat starts, so there is no frame in which both are up
       and nothing has looked. The alternative, a test in update(), would run
       once a frame forever to catch an event that can only begin here or in
       grabSour, and would still have to guard against reporting it on all
       four hundred frames that follow.
       Below spicyBanner, not above it: checkDeed stands the pickup captions
       down so the stall gets the middle of the screen, and it cannot stand
       down a banner that has not been set yet. The deed is reported BY NAME
       and the engine never learns which doodad it opens, or that anything
       opens at all on most bays. */
    /* REAL timers only: a lime or a spin that is only a dose of Hatchling's
       Mom is not one he caught - see "the imprint". For everybody else
       realSour is exactly `sour > 0`. */
    if (sour > 0 && realSour) checkDeed('hot-and-sour');
    /* and Crow's: the heat and the spin at the same instant, reported from
       both ends exactly as the sour one is */
    if (whirl > 0 && realSpin) checkDeed('hot-and-spun');
    Screen.shake(4.5, 0.4);
    Audio3.play('spicy');
    /* and the doodad's own shout on top, if he has one - Hot Wing's */
    if (doodad.hotCall) Audio3.play(doodad.hotCall);
    countStreak(ob, wasHot);
    for (var i = 0; i < 26; i++) {
      var a = rand(0, TAU), sp = rand(30, 150);
      particles.push({ x: ob.x, y: ob.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
                       life: rand(0.35, 0.95), g: -70,
                       /* blue off his own field for a squall; the same two
                          draws either way, so nobody else's dice move */
                       col: sq ? (chance(0.4) ? sq.hi : (chance(0.5) ? sq.mid : sq.low))
                          : (chance(0.4) ? FX.hotHi
                          : (chance(0.5) ? FX.hotMid : FX.hot)) });
    }
    /* The heat is the one pickup that banks nothing else - no score, no spare
       life, no doodad - so this is the whole of its bookkeeping, and it goes
       last for the same reason every other one of these does: the pickup has
       to have actually landed before anything is credited for it. note()
       bumps both 'spicy' and 'spicy.construction', which is how TOLERANCE
       (any hot drop, any bay) and BURN WITH THE FLAMES OF VICTORY (butane
       cans only) are two rows in a table and not two branches in here - the
       engine never learns that the Construction Zone's hot drop is a can. */
    bank(Achievements.note('spicy', level));
    momGift('spicy');
  }

  /* the wake of embers the doodad leaves while it is lit up */
  function emberTrail(dt) {
    if (spicy <= 0 || !chance(dt * 46)) return;
    var sq = doodad.squall;
    particles.push({ x: player.x - 7 + rand(-3, 3), y: player.y + rand(-6, 6),
                     vx: rand(-30, -8) - speed * 0.35, vy: rand(-26, -4),
                     life: rand(0.25, 0.6), g: -40,
                     col: sq ? (chance(0.45) ? sq.hi : (chance(0.5) ? sq.mid : sq.low))
                        : (chance(0.45) ? FX.hotHi
                        : (chance(0.5) ? FX.hotMid : FX.hot)) });
  }

  /* ---------------------------------------------------------- the wave

     ROCKY'S RINSE CYCLE (`doodad.wave`): a hot drop puts him on a wave that
     carries him `pillars` planks at `speed` px/s and sets him down again.
     It is a FAST-FORWARD of the real level and not a teleport: `speed` is
     the room's speed under him, so scroll, spawnCursor and moveObstacles
     run the bay's own planks, drops and machines past him at five times
     the pace, and every plank pays what it pays anyone, not the heat's
     double (the owner took that off, 2026-12-06).

     He is carried along the GAP LINE with his hands off - the gap centre of
     the plank ahead, from SURF_FLAT px before its face and flat across it,
     and a smooth curve to it from the last plank's trailing edge. hurt()
     says no, collide() walks past everything that is not a gift or a plain
     drop, and a plain drop on his line is washed, not felt. run.grace is
     up so nothing aims at him, and `invuln` is NOT used: that is the save's
     grace, and it blinks.

     The last plank is met at the room's own speed (SURF_OUT_PX), and he is
     set down at its gap centre under the warp's arrival hold, so control
     comes back to a doodad at rest with a full spacing to the next plank -
     the time everybody always has. For SURF_TAIL after that the wave is
     still running off him: a plain drop that touches him is still washed,
     nothing but a plank or the room's edges can hurt him, and run.grace
     stays up - because a thumb that has been off the screen for three
     seconds cannot dodge what was already falling, or already squeezing,
     at the moment it got him back. Measured without it: drops killed a
     pilot in the first 0.3 s of 1 set-down in 4, and the Table's bottle,
     ridden past before its tell could be read, squirted on 3 in 41. A
     second hot drop mid-ride tops the
     count up the heat's way: +0.6 of it, never more than 1.6 left.

     surf  null, or { left, of, passed, t, v, fromY, fromRoom, trail }:
           planks still to go, the most there were (the gauge's full), planks
           paid, seconds since the catch, the room's speed under him, where
           the line starts (a y, and an x in the ROOM frame, scroll + x, so it
           scrolls with the plank it came off) and the wake's samples. */
  var SURF_ACC     = 1800;  /* px/s^2 the wave gathers and sheds speed at: 0.27 s from 118 to 600 */
  var SURF_OUT_PX  = 176;   /* the last plank is slowed for from this far before its trailing edge (< spacingMin 180) */
  var SURF_FLAT    = 10;    /* px before a plank's face from which he is on its line */
  var SURF_CLIMB   = 720;   /* px/s at most the line moves him: a catch 160 px off it is on it in 0.22 s */
  var SURF_WAKE    = 110;   /* px of water laid behind him */
  var SURF_TAIL    = 0.75;  /* s after the set-down that drops are still washed off him */
  var SURF_STREAKS = 22;
  var surf = null, surfK = 0, surfOut = 0;
  var surfFlash = 0, surfBanner = 0, surfSlot = 80, surfSub = '';
  var SURF_GAUGE = { panel: '#0b1f2e', edge: '#1f4a66', base: '#2f6f96',
                     mid: '#5fb0d8', top: RINSE_HI, label: RINSE_MID };

  function grabSurf(ob) {
    var p = doodad.wave.pillars, was = surf ? surf.left : 0;
    if (surf) {
      surf.left = Math.min(Math.round(p * 1.6), surf.left + Math.round(p * 0.6));   /* 7: +4, never past 11 */
      surf.of = Math.max(surf.of, surf.left);
      surfSub = '+' + (surf.left - was) + ' PILLARS';
    } else {
      surf = { left: p, of: p, passed: 0, t: 0, v: speed,
               fromY: player.y, fromRoom: scroll + player.x, trail: [] };
      surfSlot = freeSlot('surf');
      shatterIce(false);          /* unearned: a ride buys nobody the Fridge's deed */
      knockT = 0;                 /* a toss home yields to the wave */
      player.vx = 0; player.vy = 0; player.spring = 0;
      surfSub = p + ' PILLARS. NO HANDS.';                          /* 20 ch, 119px */
    }
    surfFlash = 0.14; surfBanner = 1.1;
    /* the banner slot has one tenant - see stun() */
    spicyBanner = 0; sourBanner = 0; stunBanner = 0; whirlBanner = 0;
    Screen.shake(4.5, 0.4);
    Audio3.play('wave');
    for (var i = 0; i < 26; i++) {
      var a = rand(0, TAU), sp = rand(40, 170);
      particles.push({ x: ob.x, y: ob.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
                       life: rand(0.35, 0.9), g: 380,
                       col: chance(0.4) ? RINSE_HI : (chance(0.5) ? RINSE_MID : RINSE_DEEP) });
    }
    /* booked as what it was, a hot drop caught: TOLERANCE counts it */
    bank(Achievements.note('spicy', level));
  }

  /* the room's speed under him this frame: up to the wave's, and on the
     last plank back down to the room's own, linear in the distance left */
  function surfSpeed(base, dt) {
    var want = doodad.wave.speed;
    if (surf.left <= 1) {
      var last = nextPlank();
      if (last) want = lerp(base, want, clamp((last.x + last.w - player.x) / SURF_OUT_PX, 0, 1));
    }
    surf.v = approach(surf.v, want, SURF_ACC * dt);
    return surf.v;
  }

  /* the first plank he has not passed */
  function nextPlank() {
    var best = null;
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type === 'pillar' && !ob.scored && (!best || ob.x < best.x)) best = ob;
    }
    return best;
  }

  /* his whole flight while the wave has him: on the line, nose up, spray
     off his feet. x is held where it was - the planks come to him. */
  function surfStep(dt) {
    surf.t += dt;
    surf.trail.push({ rx: scroll + player.x, y: player.y });
    while (surf.trail.length && surf.trail[0].rx < scroll + player.x - SURF_WAKE - 8) surf.trail.shift();
    player.y = approach(player.y, surfLine(), SURF_CLIMB * dt);
    player.vy = 0; player.vx = 0; player.spring = 0; player.flapTimer = 0;
    player.angle = damp(player.angle, -0.2, 0.0004, dt);
    var br = bodyR();
    if (chance(dt * 70)) {
      particles.push({ x: player.x + rand(0, 10), y: player.y + br - 2,
                       vx: rand(60, 160), vy: rand(-150, -60), life: rand(0.25, 0.5), g: 480,
                       col: chance(0.6) ? RINSE_HI : RINSE_MID });
    }
    if (chance(dt * 50)) {
      particles.push({ x: player.x - rand(4, 14), y: player.y + br + rand(-4, 2),
                       vx: rand(-60, -10) - speed * 0.25, vy: rand(-70, -20), life: rand(0.3, 0.6), g: 300,
                       col: chance(0.5) ? RINSE_HI : RINSE_MID });
    }
  }

  /* the line: the gap centre of the plank ahead from SURF_FLAT px before its
     face, and a smoothstep to it from the last trailing edge (or from where
     he caught the drop) - flat across every plank. Gap centres sit at least
     73 px off either edge, so no spike reaches it. */
  function surfLine() {
    var ahead = nextPlank();
    if (!ahead) return surf.fromY;
    var ay = ahead.gapY + ahead.gapH / 2;
    var x0 = surf.fromRoom - scroll, x1 = ahead.x - SURF_FLAT;
    if (player.x >= x1 || x1 <= x0) return ay;
    var u = (player.x - x0) / (x1 - x0);
    return lerp(surf.fromY, ay, u * u * (3 - 2 * u));
  }

  /* a plank the wave carried him past: one fewer to go, the line's start
     moved to its trailing edge, and a slap of spray */
  function surfCrest(ob) {
    surf.left--; surf.passed++;
    surf.fromY = ob.gapY + ob.gapH / 2;
    surf.fromRoom = scroll + ob.x + ob.w;
    Screen.shake(2, 0.18);
    for (var i = 0; i < 10; i++) {
      particles.push({ x: player.x + rand(-8, 4), y: player.y + bodyR() + rand(-3, 3),
                       vx: rand(-40, 40) - speed * 0.3, vy: rand(-130, -40),
                       life: rand(0.3, 0.6), g: 400, col: chance(0.5) ? RINSE_HI : RINSE_MID });
    }
    if (surf.left <= 0) setDown();
  }

  /* THE SET-DOWN, inside moveObstacles' walk and splicing nothing: the wave
     runs off behind him and control comes back to a doodad at rest in the
     gap, under the warp's arrival hold - so he is not already falling
     through a room that was going past at five times its speed a moment
     ago. updatePlayer runs after the walk and finds the hold; collide finds
     him at the plank's own gap centre. */
  function setDown() {
    var paid = surf.passed * (doodad.pay || 1);
    surf = null;
    surfOut = SURF_TAIL;
    warpHold = WARP_HOLD;
    player.vy = 0; player.vx = 0; player.spring = 0;
    Audio3.play('wash');
    Screen.shake(3, 0.3);
    caption('CYCLE DONE +' + paid, player.x, player.y - 22, RINSE_HI);
    for (var i = 0; i < 30; i++) {
      particles.push({ x: player.x - rand(0, 10), y: player.y + bodyR(),
                       vx: rand(-170, -50) - speed * 0.3, vy: rand(-100, 0),
                       life: rand(0.35, 0.7), g: 380,
                       col: chance(0.4) ? RINSE_HI : (chance(0.5) ? RINSE_MID : RINSE_DEEP) });
    }
  }

  /* a plain drop on his line, washed away rather than felt */
  function washDrop(ob) {
    splatter(ob.x, ob.y, false, 10, [RINSE_HI, RINSE_MID]);
    Audio3.play('splashIn');
  }

  /* --------------------------------------------------------- the lime */

  function grabSour(ob) {
    /* a pair tops the lime up rather than restarting it, as the heat does -
       lightSour() is that rule and claims the gauge row, grabSpicy's mirror
       image, and a dose of Mom goes through it too */
    var full = sourTime();
    lightSour(full, full * 0.6);
    realSour = true;
    sourFlash = 0.14;
    sourBanner = 1.1;
    /* the banner slot has one tenant - see stun() */
    spicyBanner = 0; stunBanner = 0; whirlBanner = 0; surfBanner = 0;
    /* and the deed's other half - see grabSpicy. Both halves have to exist
       because the two drops can be caught in either order, and whichever
       lands second is the one that makes the pair. Reported the same way,
       and the second report returns an empty list, so holding both again
       next run shouts nothing. A heat that is only a dose of Mom is not one. */
    if (spicy > 0 && realHot) checkDeed('hot-and-sour');
    /* smaller and longer than a hit's shake. Screen.shake decays over its
       own time, so this reads as the whole room buzzing rather than as
       something having gone wrong - which is the point of a sour face. */
    Screen.shake(2.5, 0.55);
    Audio3.play('fizzle');
    for (var i = 0; i < 26; i++) {
      var a = rand(0, TAU), sp = rand(30, 150);
      particles.push({ x: ob.x, y: ob.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
                       life: rand(0.35, 0.95), g: -70,
                       col: chance(0.4) ? SOUR_HI : (chance(0.5) ? SOUR_MID : SOUR_DARK) });
    }
    checkLimeUnlocks();
    /* No achievement reads 'sour' today. It is wired anyway because the cost
       is one line and the alternative is a lime tally that starts at zero on
       the day the thirteenth achievement is written - the four pickups are a
       set, and an uncounted one is the kind of hole that is only ever found
       by shipping it and then telling players their limes did not count. */
    bank(Achievements.note('sour', level));
    momGift('sour');
  }

  /* checkBoonUnlocks' twin: one doodad is bought with limes rather than
     with succulents or a score, so a lime caught is a lime counted, and
     the SOUR! shout stands down for the same reason the extra-life one
     does - the two captions share the middle of the screen and a stall
     coming open is the bigger news. The lime itself still lands: the
     timer, the shrink and the gauge were set before this ran. */
  function checkLimeUnlocks() {
    var won = Doodads.noteLime();
    if (!won.length || Doodads.masterKey()) return;
    for (var i = 0; i < won.length; i++) { unlocked.push(won[i]); announce('doodad', won[i]); }
    sourBanner = 0;
    Audio3.play('unlock');
    Screen.shake(2.5, 0.3);
    for (var k = 0; k < 30; k++) {
      var a = rand(0, TAU), sp = rand(40, 170);
      particles.push({ x: player.x, y: player.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                       life: rand(0.5, 1.2), g: -50,
                       col: chance(0.45) ? UI.C.gold : (chance(0.5) ? won[0].accentLight : '#fff3d0') });
    }
  }

  /* A DEED: a doodad bought with something that is DONE rather than with
     something that is counted. "Be hot and sour at once" is not a tally - it
     either happened or it did not - so the roster remembers it in the same
     list it remembers a found doodad in, and the engine reports it by a plain
     string and never learns what it opens or whether it opens anything at
     all. Every bay but the two that shed both a heat and a sour calls this
     and gets an empty list back because nothing in the roster is waiting on
     that string, which costs one array walk at the instant a power-up is
     caught.

     SO THIS IS SAFE TO CALL AS OFTEN AS THE EVENT HAPPENS. noteDeed writes
     the doodad's id down the first time and returns [] every time after, so
     the flourish fires once ever even though the pair is reachable several
     times in one run and in every run after that.

     Both captions stand down, not just one: the deed can only land on the
     frame a second power-up is caught, so SPICY! or SOUR! is up by
     construction and the other one is up too (that is what the pair means),
     and both draw in the middle of the screen the banner wants.

     No bank(Achievements.check()) here, unlike takeMeet. takeMeet needs one
     because finding a doodad is an event nothing else looks at; this is
     called from inside grabSpicy and grabSour, and both of them end in a
     bank(Achievements.note(...)) which runs check() a few lines later. A
     second check() would re-read all twelve rows for nothing. */
  function checkDeed(name) {
    var won = Doodads.noteDeed(name);
    /* true when the save just learned a doodad, so a caller with no
       Achievements.note of its own to follow can run the badge check */
    if (!won.length) return false;
    if (Doodads.masterKey()) return true;
    for (var i = 0; i < won.length; i++) { unlocked.push(won[i]); announce('doodad', won[i]); }
    spicyBanner = 0; sourBanner = 0; whirlBanner = 0; surfBanner = 0;
    Audio3.play('unlock');
    Screen.shake(2.5, 0.3);
    for (var k = 0; k < 30; k++) {
      var a = rand(0, TAU), sp = rand(40, 170);
      particles.push({ x: player.x, y: player.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                       life: rand(0.5, 1.2), g: -50,
                       col: chance(0.45) ? UI.C.gold : (chance(0.5) ? won[0].accentLight : '#fff3d0') });
    }
    return true;
  }

  /* ---------------------------------------------------------- the streak

     HOT DROPS CAUGHT IN A ROW, which is the ninth way a doodad comes open:
     each catch while the heat from the last one is still burning is one
     more, and the heat going out - or a death, which puts it out - is the
     end of it. Counted for everybody, always, because it costs a line; it
     is only SHOWN, and only ever helped, while somebody's price is a streak
     (`streak`, Doodads.streakable() asked once in start()). Once he is
     earned this whole section goes quiet: the caption, the help and the
     unlock all hang off `streak`, which is null from then on.

     THE HELP, the owner's rule. As the levels shed them five in a row is a
     lottery - after any hot drop the sky must drop four ordinary things,
     and with a perfect catcher simulated over half an hour of every bay only
     the Couch and the Floor ever reached five. So once the room the price
     names is open (`streak.assist`), every hot catch makes the sky send the
     next one in time: while the heat has STREAK_SEND seconds or less to run
     and no hot drop is already on its way, one more is shed, through the
     same path as any other. The player still has to catch it. Before that
     room the odds are the level's own; after he is earned they are again. */

  var STREAK_SEND = 4.0;   /* a catch lights 6.5 s, so the next one leaves 2.5 s
                              later and has 4 s to fall and be caught - the
                              slowest level's drops reach the lane in about 2 */

  /* WHICH FRAME, for a doodad who wears the heat: his burning pair for as
     long as it lasts. `spicy`, not the eased `heat`, so the costume changes
     on the frame the heat does. Everybody else gets back what they passed. */
  function pose(flapping) {
    if (doodad.hotFrames && spicy > 0) return flapping ? 'fly_hot' : 'fall_hot';
    return flapping;
  }

  /* from grabSpicy, after the heat has been lit or topped up */
  function countStreak(ob, wasHot) {
    hotChain = wasHot ? hotChain + 1 : 1;
    if (!streak) return;
    if (hotChain >= 2) {
      /* thrown where it happened, clamped the way the gold's shout is */
      streakText = hotChain + ' OF ' + streak.need + ' IN A ROW';      /* 15 ch, 89px */
      var half = Math.min(VW / 2, Math.ceil(Font.measure(streakText, 1) / 2) + 2);
      streakX = clamp(ob.x, half, VW - half);
      streakY = Math.max(CEIL + 6, ob.y - 16);
      streakPop = 0.9;
    }
    if (hotChain < streak.need) return;
    var won = Doodads.noteStreak(hotChain);
    streak = Doodads.streakable();
    if (!won.length) return;
    /* checkDeed's flourish, and its passkey rule: the save learns it either
       way, the banner only when the stall was not already standing open */
    if (!Doodads.masterKey()) {
      for (var n = 0; n < won.length; n++) { unlocked.push(won[n]); announce('doodad', won[n]); }
      spicyBanner = 0; sourBanner = 0; whirlBanner = 0; surfBanner = 0; streakPop = 0;
      Audio3.play('unlock');
      Screen.shake(2.5, 0.3);
      for (var k = 0; k < 30; k++) {
        var a = rand(0, TAU), sp = rand(40, 170);
        particles.push({ x: player.x, y: player.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                         life: rand(0.5, 1.2), g: -50,
                         col: chance(0.45) ? UI.C.gold : (chance(0.5) ? won[0].accentLight : '#fff3d0') });
      }
    }
    bank(Achievements.check());
  }

  /* should the sky send the next hot one now? Only to keep a streak alive
     that somebody's price is waiting on, only once his room is open, only
     in a bay that sheds hot drops at all (the Fort's heat is the Cupmen's,
     and three bays shed none), and never while one is already falling. */
  function streakHelp() {
    if (!streak || !streak.assist || hotChain < 1) return false;
    if (spicy <= 0 || spicy > STREAK_SEND || !(tune.spicyChance > 0)) return false;
    /* one made and waiting on the lid is already on its way. This is the
       one line where deciding the next drop early (for Pepper's lid star,
       see spawnDrops) reaches anybody else's run: a hot drop now counts as
       on its way from the moment it is decided, not from the moment it
       falls, so the streak's help can be held back by up to SHED_LEAD
       seconds. Without it the help and an already-decided hot drop could
       fall back to back, which the help never did before; and the odds
       measured the same with it as without (headless, 2026-11-02). */
    if (nextDrop && nextDrop.ob.spicy) return false;
    for (var i = 0; i < obstacles.length; i++) {
      var o = obstacles[i];
      if (o.type === 'drop' && o.spicy && !o.broken && !o.gone) return false;
    }
    return true;
  }

  /* ---------------------------------------------------------- the aura

     ALPHA ROOSTAH'S, and the one ability that changes the LEVEL rather than
     the doodad: the planks make way. A plank whose face comes within
     `aura.reach` px of his front is TOUCHED - its gap as it stood is written
     down (gy0, gb0) - and over `aura.ease` seconds each cap eases back
     `aura.push` px, the top one up and the bottom one down. Every art module
     draws and collides a plank off ob.gapY/ob.gapH as they are on the frame
     (rectsFor, the cap draws, the hider's peek, the Cupmen's line of
     sight), so moving those two moves the plank everywhere
     at once, and nothing else has to know.

     IT ONLY EVER WIDENS, and only AHEAD of him: a plank is touched while it
     is still in front, and a cap moving away from the gap can never move
     into a doodad who is in it. Each side keeps AURA_STUB px of column above
     or below its cap, which the spawner's 34px margins always leave room
     for; a side with less simply gives less. Rounded to whole pixels,
     because the planks are drawn on the pixel layer and a cap at a fraction
     of a pixel smears. A plank already passed is left as it was. */

  var AURA_STUB = 12;

  function updateAura(dt) {
    var a = doodad.aura;
    if (!a) return;
    var hr = hitR(), front = player.x + hr, lit = false;
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type !== 'pillar') continue;
      var behind = ob.x + ob.w < player.x - hr;
      if (ob.auraK === undefined) {
        if (behind || ob.x - front > a.reach) continue;
        ob.auraK = 0;
        ob.gy0 = ob.gapY; ob.gb0 = ob.gapY + ob.gapH;
        ob.pushUp = clamp(ob.gy0 - CEIL - AURA_STUB, 0, a.push);
        ob.pushDn = clamp(FLOOR - ob.gb0 - AURA_STUB, 0, a.push);
      }
      if (!behind) lit = true;
      if (ob.auraK >= 1) continue;
      ob.auraK = Math.min(1, ob.auraK + dt / a.ease);
      var k = ob.auraK * ob.auraK * (3 - 2 * ob.auraK);
      var top = Math.round(ob.gy0 - ob.pushUp * k), bot = Math.round(ob.gb0 + ob.pushDn * k);
      ob.gapY = top; ob.gapH = bot - top;
      /* sparks off both edges as they go, pushed the way the cap is moving */
      if (chance(dt * 36)) {
        var up = chance(0.5), sx = ob.x + rand(0, ob.w);
        particles.push({ x: sx, y: up ? top - 1 : bot + 1,
                         vx: rand(-20, 20) - speed * 0.2, vy: (up ? -1 : 1) * rand(20, 60),
                         life: rand(0.2, 0.45), g: 0,
                         col: chance(0.5) ? AURA_HI : AURA_MID });
      }
    }
    /* on while a touched plank is still ahead of him or round him, off in
       the open air between planks - so it reads as something he does AT them */
    auraGlow = damp(auraGlow, lit ? 1 : 0, 0.002, dt);
  }

  var AURA_HI = '#ffc070', AURA_MID = '#ff8a24', AURA_RGB = '255,138,36', AURA_EDGE_RGB = '255,192,112';

  /* The aura, in the room, behind the sprite for the lime's reason: light,
     not a filter. THREE parts, because the first cut - a soft glow at the
     lime's strength - could not be seen on the Coop's dark boards at all:
       a glow about him with a bright ring at its edge;
       RIPPLES, arcs that leave his front every 0.6s and spread toward the
         planks, which is the "energy" pushing - the link between him and
         what moves;
       the same light on the gap faces of every plank he has touched and not
         yet passed, with a bright line on the edge itself, so what was
         pushed is plain.
     Gradients and arcs are fine here: this is the engine's light over the
     planks, not a level's tiled surface. */
  function drawAlphaAura(ctx) {
    var gl = auraGlow, pulse = 0.85 + 0.15 * Math.sin(t * 10);
    var px = player.x, py = player.y, br = bodyR();
    var r = br + 16 + 3 * Math.sin(t * 7);
    var g = ctx.createRadialGradient(px, py, 1, px, py, r);
    g.addColorStop(0, 'rgba(' + AURA_RGB + ',' + (0.55 * gl * pulse).toFixed(3) + ')');
    g.addColorStop(0.55, 'rgba(' + AURA_RGB + ',' + (0.30 * gl * pulse).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + AURA_RGB + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(px - r, py - r, r * 2, r * 2);
    ctx.save();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(' + AURA_EDGE_RGB + ',' + (0.7 * gl * pulse).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(px, py, br + 4 + 1.5 * Math.sin(t * 9), 0, TAU); ctx.stroke();
    /* the ripples: three in flight at once, each a 110-degree arc facing
       forward, growing from his ring out to about his reach and fading */
    var reach = doodad.aura.reach;
    for (var k = 0; k < 3; k++) {
      var ph = (t / 0.6 + k / 3) % 1;
      var rr = br + 6 + ph * (reach * 0.75);
      ctx.lineWidth = ph < 0.5 ? 2 : 1;
      ctx.strokeStyle = 'rgba(' + AURA_RGB + ',' + ((1 - ph) * 0.6 * gl).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(px, py, rr, -0.96, 0.96); ctx.stroke();
    }
    ctx.restore();
    var hr = hitR();
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type !== 'pillar' || ob.auraK === undefined || ob.x + ob.w < player.x - hr) continue;
      var a = 0.55 * gl * pulse, x = ob.x - 4, w = ob.w + 8;
      var top = ob.gapY, bot = ob.gapY + ob.gapH;
      var gt = ctx.createLinearGradient(0, top - 12, 0, top);
      gt.addColorStop(0, 'rgba(' + AURA_RGB + ',0)');
      gt.addColorStop(1, 'rgba(' + AURA_RGB + ',' + a.toFixed(3) + ')');
      ctx.fillStyle = gt;
      ctx.fillRect(x, top - 12, w, 12);
      var gb = ctx.createLinearGradient(0, bot, 0, bot + 12);
      gb.addColorStop(0, 'rgba(' + AURA_RGB + ',' + a.toFixed(3) + ')');
      gb.addColorStop(1, 'rgba(' + AURA_RGB + ',0)');
      ctx.fillStyle = gb;
      ctx.fillRect(x, bot, w, 12);
      /* and the edge itself, lit */
      ctx.fillStyle = 'rgba(' + AURA_EDGE_RGB + ',' + Math.min(1, a * 1.5).toFixed(3) + ')';
      ctx.fillRect(x, top - 1, w, 1);
      ctx.fillRect(x, bot, w, 1);
    }
  }

  /* ---------------------------------------------------------- the ordnance

     CROW'S, and the owner's words for it: every tenth pillar PASSED (not
     score) two smaller crows fly in and glide alongside him, one above and
     one below, each with a power-up in its talons - two DIFFERENT ones of
     the LEVEL'S OWN where it has two or more, both the same where it has
     only one. He flies up or down to take the one he wants; the moment
     either is taken both crows scatter and the other gift goes with them.
     They never stack: a tenth pillar that finds them still flying sends
     nobody.

     THE GIFTS ARE THE LEVEL'S OWN THINGS, made by its own makers and drawn
     and caught by its own code - a pepper in the Coop, a brownie on the
     Table, a pellet in the Fort - held still (ob.held) and moved by this
     section alone. What a level may hand over is worked out from what it
     sheds (ordnanceKinds); the bays whose +5 comes out of their own drop
     maker say so with GOLD_GIFT and make one on request ('gold') without
     touching their dice, and a bay whose gifts are not off its lid at all
     makes them itself (art.makeGift - the Fort's come out of the guns).

     THEY DRIFT WITH HIM, the owner's pick, and HOW they drift is measured,
     not guessed. Each gift is led toward `ordnance.gap` px above or below
     him at no more than `ordnance.follow` px/s: fast enough to keep station
     through the swing of ordinary flapping and the slide from one gap to
     the next, too slow to escape a deliberate climb or dive. The first cut
     (56 px, an eased follow) was grabbed by accident within a second or two
     - a flap's peak alone swings a doodad 48 px, and every move to the next
     gap is a burst - so the owner took 72 at 160 px/s (2026-10-18). Over
     ~50 crews on the Coop, Table and Couch with an autopilot flying the
     gaps and not trying for them, the median wait before one was brushed by
     accident was 13 s; flying AT one took it in 0.2 s upward, 0.6 s down.
     Each gift is kept CREW_EDGE px clear of the lid and the floor, so
     taking it never means touching either. */

  var CREW_R = BODY_R * 0.6;    /* the escorts' bodies, 8px against his 13 */
  var CREW_HANG = 9;            /* gift centre below its crow's centre     */
  var CREW_EDGE = 18;

  function ordnanceKinds() {
    var k = [];
    /* a level that names its own list says so; each kind counted once, so
       a list written with a repeat can never leave the pick below looking
       for a second kind that is not there */
    if (tune.ordnance) {
      tune.ordnance.forEach(function (n) { if (k.indexOf(n) < 0) k.push(n); });
      return k;
    }
    if (tune.spicyChance > 0) k.push('spicy');
    if (tune.sourChance > 0) k.push('sour');
    if (tune.whirlChance > 0) k.push('spin');
    if (tune.boonChance > 0 && art.makeBoon) k.push('life');
    if (art.GOLD_GIFT) k.push('gold');
    return k;
  }

  function makeGift(kind, x, y) {
    var ob;
    if (art.makeGift) ob = art.makeGift(kind, x, y, run);
    else if (kind === 'life') ob = art.makeBoon(x, run);
    else if (kind === 'spicy') ob = art.makeDrop(x, true, 0, run, 'plain');
    else if (kind === 'gold') ob = art.makeDrop(x, false, 0, run, 'gold');
    else {
      ob = art.makeDrop(x, false, 0, run, 'plain');
      if (kind === 'sour') ob.sour = true; else ob.whirl = true;
    }
    ob.held = true; ob.vy = 0; ob.vx = 0;
    holdAt(ob, x, y);
    return admit(ob);
  }

  /* PUT A HELD GIFT AT (x, y). A drop is where its x and y say. A boon is
     NOT: three bays (the Garden, the Deck, the Desk) draw and box theirs off
     the floor plus ob.dy, with no y of its own - the offset Gerald's hunger
     drags it by - and the rest off ob.y plus ob.dy. So a boon is moved the
     way the hunger moves one, by its offset from wherever its own bay
     stands it (boonY), and is drawn and caught there by every bay alike. */
  function holdAt(ob, x, y) {
    ob.x = x;
    if (ob.type === 'boon') { ob.dx = 0; ob.dy = y - boonY(ob); }
    else ob.y = y;
  }

  function giftY(side) {
    return clamp(player.y + side * doodad.ordnance.gap, CEIL + CREW_EDGE, FLOOR - CREW_EDGE);
  }

  function sendEscort() {
    if (!giftKinds.length) return;
    var a = giftKinds[randInt(0, giftKinds.length - 1)];
    /* the second from the OTHERS, never by re-rolling until it differs */
    var rest = giftKinds.filter(function (k) { return k !== a; });
    var b = rest.length ? rest[randInt(0, rest.length - 1)] : a;
    var kinds = chance(0.5) ? [a, b] : [b, a];
    escort = { t: 0, phase: 'in', crows: [] };
    for (var n = 0; n < 2; n++) {
      var side = n === 0 ? -1 : 1, gy = giftY(side);
      var c = { side: side, kind: kinds[n], x: -20 - n * 16, y: gy - CREW_HANG,
                vx: 0, vy: 0, flapT: rand(0, 0.5) };
      c.gift = makeGift(kinds[n], c.x, gy);
      escort.crows.push(c);
    }
    Audio3.play('chirp');
  }

  /* scatter: up and back, wings going, and a gift still held goes with its
     crow - marked `away` so it cannot be caught on the way out */
  function disperse() {
    escort.phase = 'off';
    for (var n = 0; n < escort.crows.length; n++) {
      var c = escort.crows[n];
      c.vx = -rand(70, 110);
      c.vy = c.side < 0 ? -rand(150, 190) : -rand(90, 130);
      if (c.gift) c.gift.away = true;
    }
  }

  function updateOrdnance(dt) {
    if (ordnanceDue) {
      ordnanceDue = false;
      /* never into a stay or down the pull: the crows' gifts are made by
         art.makeDrop/makeBoon, and the place at the other end of a hole need
         not have either */
      if (!escort && state === 'play' && !warp && !(warpIn > 0)) sendEscort();
    }
    if (!escort) return;
    var e = escort, n, c;
    e.t += dt;
    /* a gift gone from the list was TAKEN - collide() caught it and spliced
       it - and that is the signal for both of them to go */
    if (e.phase !== 'off') {
      var taken = false;
      for (n = 0; n < e.crows.length; n++) {
        c = e.crows[n];
        if (c.gift && obstacles.indexOf(c.gift) < 0) { c.gift = null; taken = true; }
      }
      if (taken) disperse();
    }
    var gone = 0;
    for (n = 0; n < e.crows.length; n++) {
      c = e.crows[n];
      c.flapT += dt;
      if (e.phase === 'off') {
        c.vy += 60 * dt;
        c.x += c.vx * dt; c.y += c.vy * dt;
        if (c.y < -30 || c.x < -40) {
          gone++;
          if (c.gift) { c.gift.gone = true; c.gift = null; }
        }
      } else if (state === 'play' || state === 'paused') {
        /* alongside him, the upper one a touch ahead, the lower a touch behind */
        var tx = player.x + (c.side < 0 ? 8 : -4);
        if (e.phase === 'in') {
          c.x = approach(c.x, tx, 280 * dt);
          if (e.t > 0.4 && Math.abs(c.x - tx) < 1) c.x = tx;
        } else {
          c.x = damp(c.x, tx, 0.02, dt);
        }
        c.y = approach(c.y, giftY(c.side) - CREW_HANG, doodad.ordnance.follow * dt);
      }
      if (c.gift) holdAt(c.gift, c.x, c.y + CREW_HANG);
    }
    if (e.phase === 'in' && e.crows[0].x >= player.x - 2 && e.crows[1].x >= player.x - 6) e.phase = 'glide';
    if (e.phase === 'off' && gone === e.crows.length) escort = null;
  }

  /* the crew on the smooth layer, same sprites at 0.6: gliding, which is
     the neutral frame with a beat every half second, and flapping hard on
     the way out */
  function drawEscort(ctx) {
    for (var n = 0; n < escort.crows.length; n++) {
      var c = escort.crows[n];
      var beat = escort.phase === 'off' ? (c.flapT % 0.16) < 0.08 : (c.flapT % 0.5) < 0.12;
      var tilt = escort.phase === 'off' ? -0.35 : 0.04 * Math.sin(c.flapT * 3 + c.side);
      Doodads.draw(ctx, 'crow', c.x, c.y, CREW_R, tilt, beat);
    }
  }

  /* ---------------------------------------------------------- the tape

     BUSTER'S REWIND, and the owner's design: "whenever he moves backwards,
     the level starts moving backwards ... the level is the same, it just
     goes backwards". So it is a RECORDING. While the level is live, every
     frame's obstacles are written onto a tape - each one's numbers (where
     it is, how it is turned, how broken, how old) and the scroll - and the
     tape keeps the last `rewind.span` seconds, the owner's 30. Holding LEFT
     plays the tape backwards: pillars back the way they came, drops back up
     to where they fell from, splats unsplatting, pellets back into guns.
     Letting go plays the SAME tape forward until it is level with where it
     was rewound from, and from that frame the level is live again.

     WHAT IS NOT ON THE TAPE is Buster. He flies, flaps, catches and dies on
     the played-back world exactly as on the live one; his power-up clocks
     keep running; the bay's own machinery (a mop, a set's faults, a mist)
     holds still while the tape plays, and nothing spawns.

     THE LOOPHOLES, closed by the owner's picks of 2026-10-22:
       a panic button - LEFT has to be held for `rewind.clunk` (0.3s) before
         the tape engages, a VCR's clunk, during which the world carries on
         forward; so it is something decided, not tapped at the last frame;
       point farming - a pillar pays once forward (as ever) and ONCE more the
         first time it is rewound back over him (ob.paidBack); replayed
         forward or rewound again it pays nothing, so going back pays the way
         going forward does and see-sawing earns nothing;
       gift farming - whatever he takes OUT of the world (a catch, a save's
         clearing, a drop smashed in the heat) is marked tapeGone and never
         plays again, backwards or forwards. The level's own exits (scrolled
         off, splat over, retired by its art) are tapeNatural and do;
       the start - the tape ends `span` seconds back (or where the run
         began) and stops there until LEFT is let go. */

  /* bookkeeping a playback must never put back: the pay flags, who has
     been met or seen, and the tape's own marks */
  var TAPE_SKIP = { scored: 1, paidBack: 1, met: 1, seen: 1, taken: 1, tapeGone: 1,
                    tapeNatural: 1, tapeStamp: 1, held: 1, away: 1, dived: 1,
                    skim: 1, skimTop: 1, auraK: 1, id: 1 };
  var TAPE_ACC = 6;              /* how fast the tape changes speed, per second */
  var tapeFrameNo = 0;

  function tapeReset() {
    tape = doodad.rewind ? { frames: [], last: [], mode: 'live', liveT: 0, playT: 0,
                             rate: 1, clunk: 0, fx: 0, paid: 0, atStart: false,
                             whirrT: 0, osdT: 0, applied: [] } : null;
  }

  function tapeSnap(ob) {
    var out = {};
    for (var k in ob) {
      if (!Object.prototype.hasOwnProperty.call(ob, k) || TAPE_SKIP[k]) continue;
      var v = ob[k];
      if (typeof v === 'number' || typeof v === 'boolean') out[k] = v;
    }
    return out;
  }

  /* LEFT held (and not RIGHT) is the request; the clunk, the rewind, and
     letting go are worked out here, before the frame decides whether the
     world steps. Never inside a stay, a dive, a pull or the toss home. */
  function tapeControl(dt) {
    var T = tape, R = doodad.rewind;
    var back = Input.down('left') && !Input.down('right') &&
               !warp && !(warpIn > 0) && !(warpOut > 0) && !(diving > 0) && !(knockT > 0);
    if (T.mode === 'rew') {
      if (!back) { T.mode = 'play'; Audio3.play('select'); }
    } else if (back) {
      if (T.clunk === 0) Audio3.play('tock');
      T.clunk += dt;
      if (T.clunk >= R.clunk) {
        T.mode = 'rew'; T.clunk = 0; T.whirrT = 0;
        /* THE ROOM LETS GO OF HIM. ledger.drift and ledger.wall are STATES
           the art rewrites every frame from stepWorld, and stepWorld is
           frozen for the whole playback - so a fryer blowing (or the mop
           pulling) at the instant the tape engaged would otherwise go on
           pushing him through every rewound second. The art writes them
           fresh on the first live frame after. The push (jetPush) is the
           same kind of key and is let go of for the same reason: a jet
           frozen under him would carry him up through the whole rewind. */
        ledger.drift = 0; ledger.wall = 0; ledger.jetVy = 0;
      }
    } else T.clunk = 0;
    T.rate = approach(T.rate, T.mode === 'rew' ? -R.rate : 1, TAPE_ACC * dt);
    if (T.mode === 'rew') {
      T.whirrT -= dt;
      if (T.whirrT <= 0) { Audio3.play('whirr'); T.whirrT = 0.62; }
    }
    /* how much of the VHS look is up: the clunk builds it, the rewind is all
       of it, the play-back is a little of it, live is none */
    var want = T.mode === 'rew' ? 1 : (T.mode === 'play' ? 0.35 : 0.45 * (T.clunk / R.clunk));
    T.fx = damp(T.fx, want, 0.002, dt);
    if (T.osdT > 0) T.osdT -= dt;
  }

  /* the last frame at or before time t */
  function tapeFrameAt(t) {
    var f = tape.frames, lo = 0, hi = f.length - 1;
    if (t <= f[0].t) return f[0];
    while (lo < hi) {
      var mid = (lo + hi + 1) >> 1;
      if (f[mid].t <= t) lo = mid; else hi = mid - 1;
    }
    return f[lo];
  }

  function tapeApply(fr) {
    obstacles.length = 0;
    for (var i = 0; i < fr.objs.length; i++) {
      var ob = fr.objs[i][0];
      if (ob.tapeGone) continue;
      var sn = fr.objs[i][1];
      for (var k in sn) ob[k] = sn[k];
      obstacles.push(ob);
    }
    scroll = fr.scroll;
  }

  /* one frame of playback; returns 'live' on the frame the tape catches up */
  function tapePlay(dt) {
    var T = tape;
    if (!T.frames.length) { T.mode = 'live'; T.rate = 1; return 'live'; }
    T.playT = Math.min(T.liveT, T.playT + T.rate * dt);
    var first = T.frames[0].t;
    T.atStart = T.playT <= first;
    if (T.atStart) { T.playT = first; if (T.rate < 0) T.rate = 0; }
    if (T.mode === 'play' && T.rate > 0 && T.playT >= T.liveT) {
      T.playT = T.liveT;
      tapeApply(T.frames[T.frames.length - 1]);
      T.mode = 'live'; T.rate = 1;
      return 'live';
    }
    tapeApply(tapeFrameAt(T.playT));
    if (T.rate < 0) payBack();
    T.applied = obstacles.slice();
    return 'play';
  }

  /* A PILLAR REWOUND BACK OVER HIM PAYS, once - the mirror of the forward
     pass in moveObstacles, at the same edge, worth what that pass is worth
     in the heat. `pace` is not touched: the level's distance did not grow. */
  function payBack() {
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type !== 'pillar' || !ob.scored || ob.paidBack || ob.x + ob.w < player.x) continue;
      ob.paidBack = true;
      var base = spicy > 0 ? SPICY_MULT : 1;
      score += base;
      tape.paid += base;
      scorePop = spicy > 0 ? 0.42 : 0.32;
      Audio3.play(spicy > 0 ? 'scoreHot' : 'score');
      checkPassed();
      checkUnlocks();
    }
  }

  /* after collide: in playback, whatever he took out this frame is gone
     for good; live, the frame goes onto the tape */
  function tapeAfter(dt, playback) {
    var T = tape, i, ob;
    if (playback) {
      for (i = 0; i < T.applied.length; i++) {
        ob = T.applied[i];
        if (obstacles.indexOf(ob) < 0) ob.tapeGone = true;
      }
      return;
    }
    tapeFrameNo++;
    for (i = 0; i < obstacles.length; i++) obstacles[i].tapeStamp = tapeFrameNo;
    for (i = 0; i < T.last.length; i++) {
      ob = T.last[i];
      if (ob.tapeStamp !== tapeFrameNo && !ob.tapeNatural) ob.tapeGone = true;
    }
    T.liveT += dt;
    var objs = new Array(obstacles.length);
    for (i = 0; i < obstacles.length; i++) objs[i] = [obstacles[i], tapeSnap(obstacles[i])];
    T.frames.push({ t: T.liveT, scroll: scroll, objs: objs });
    T.last = obstacles.slice();
    T.playT = T.liveT;
    var cut = T.liveT - doodad.rewind.span, n = 0;
    while (n < T.frames.length - 1 && T.frames[n].t < cut) n++;
    if (n) T.frames.splice(0, n);
  }

  /* THE VHS LOOK. The picture is cut into bands three rows deep and each
     band slid sideways by a wave that rolls up the screen, harder in a
     TRACKING band that drifts through it - and BOTH picture layers are slid
     by the same amount for the same row, the room here and the doodad's
     layer from drawFg, so whatever is lethal is drawn where its box is,
     row by row, which is the TV's rule for its faults. The HUD and the
     touch pads stand still on top. */
  var vhsScratch = null;
  function vhsOffset(row, k) {
    var wave = Math.sin(row * 0.11 + t * 13) * 2.2 + Math.sin(row * 0.031 - t * 5) * 1.6;
    var band = ((t * 46) % (VH + 60)) - 30;
    var tr = Math.abs(row - (VH - band)) < 9 ? (hashRow(row) - 0.5) * 10 : 0;
    return Math.round((wave + tr) * k);
  }
  function hashRow(row) {
    var h = (row * 374761393 + Math.floor(t * 30) * 668265263) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function vhsWarp(ctx) {
    var c = ctx.canvas, sc = c.width / VW, k = tape.fx;
    if (!vhsScratch) vhsScratch = document.createElement('canvas');
    if (vhsScratch.width !== c.width || vhsScratch.height !== c.height) {
      vhsScratch.width = c.width; vhsScratch.height = c.height;
    }
    var sx = vhsScratch.getContext('2d');
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.clearRect(0, 0, c.width, c.height);
    sx.drawImage(c, 0, 0);
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, c.width, c.height);
    for (var row = 0; row < VH; row += 3) {
      var off = vhsOffset(row, k) * sc, y = row * sc, h = 3 * sc;
      ctx.drawImage(vhsScratch, 0, y, c.width, h, off, y, c.width, h);
    }
    ctx.restore();
  }

  /* WHAT IS COMING BACK. Rewinding, the pillars return out of the LEFT
     edge, behind him, which no live run ever asks anyone to read. But the
     tape is a recording, so what is coming is known: every pillar that is
     on the tape LOOK seconds further back and not yet on the screen gets its
     gap drawn as a bracket on the left edge, in the readout's green,
     brightening as it nears - the same warning a live run gives by showing
     the next plank off to the right. Drawn on the steady layer, so the
     rewind's wave never moves it off the gap it marks. */
  var LOOK = 1.4;
  /* the gaps coming back, as [top, bottom, nearness 0..1] - one list for
     the brackets and for inspect(), so a test reads what a player sees */
  function comingBack() {
    var T = tape, out = [];
    if (!T || T.mode !== 'rew' || !T.frames.length) return out;
    var fr = tapeFrameAt(Math.max(T.frames[0].t, T.playT - LOOK));
    for (var i = 0; i < fr.objs.length; i++) {
      var ob = fr.objs[i][0], sn = fr.objs[i][1];
      if (ob.type !== 'pillar' || ob.tapeGone || obstacles.indexOf(ob) >= 0) continue;
      if (!(sn.x > -ob.w - 40)) continue;
      /* how near, by how far onto the screen it will have come by then:
         the further in it will be in LOOK seconds, the sooner it arrives */
      out.push([sn.gapY, sn.gapY + sn.gapH, clamp((sn.x + ob.w + 40) / 160, 0.25, 1)]);
    }
    return out;
  }
  function drawComingBack(ctx) {
    var list = comingBack(), ga = ctx.globalAlpha;
    for (var i = 0; i < list.length; i++) {
      var top = list[i][0], bot = list[i][1], near = list[i][2];
      ctx.globalAlpha = ga * (0.35 + 0.55 * near) * (Math.floor(t * 10) % 2 ? 1 : 0.8);
      ctx.fillStyle = UI.C.shadow;
      ctx.fillRect(1, top - 1, 9, 3); ctx.fillRect(1, bot - 1, 9, 3); ctx.fillRect(1, top - 1, 3, bot - top + 3);
      ctx.fillStyle = '#7dff9a';
      ctx.fillRect(0, top - 2, 9, 2); ctx.fillRect(0, bot, 9, 2); ctx.fillRect(0, top - 2, 2, bot - top + 4);
    }
    ctx.globalAlpha = ga;
  }

  /* and on the steady HUD layer: snow lines, the tracking band's static,
     and the VCR's own readout, which is the whole explanation */
  function drawTape(ctx) {
    var T = tape, k = T.fx, i;
    var ga = ctx.globalAlpha;
    for (i = 0; i < 7; i++) {
      var r = hashRow(i * 97 + 13);
      if (r > 0.25 + 0.6 * (1 - k)) continue;
      var y = CEIL + Math.floor(hashRow(i * 31 + 7) * (FLOOR - CEIL));
      ctx.globalAlpha = ga * (0.18 + 0.3 * k) * hashRow(i + 3);
      ctx.fillStyle = i & 1 ? '#ffffff' : '#9fb4c8';
      ctx.fillRect(0, y, VW, 1);
    }
    var band = ((t * 46) % (VH + 60)) - 30;
    ctx.globalAlpha = ga * 0.22 * k;
    for (i = 0; i < 18; i++) {
      ctx.fillStyle = hashRow(i * 11 + 5) > 0.5 ? '#e8eef4' : '#5a6470';
      ctx.fillRect(Math.floor(hashRow(i * 7 + 1) * VW), Math.round(VH - band + (i % 9) - 4),
                   2 + Math.floor(hashRow(i * 5 + 2) * 18), 1);
    }
    ctx.globalAlpha = ga;
    if (T.mode === 'rew') drawComingBack(ctx);
    /* the readout: top left, under the spare lives, in the set's green */
    var label = null, back = T.liveT - T.playT;
    if (T.mode === 'rew') label = T.atStart ? '◀◀ TAPE START' : '◀◀ REW';
    else if (T.mode === 'play') label = '▶ PLAY';
    else if (T.clunk > 0 && Math.floor(t * 8) % 2) label = '◀◀';
    if (label) {
      UI.text(ctx, label, 9, 24, { colour: '#7dff9a', shadow: UI.C.shadow });
      if (back > 0.05) {
        var secs = Math.round(back);
        UI.text(ctx, '-0:' + (secs < 10 ? '0' : '') + secs, 9, 34, { colour: '#c8ffd4', shadow: UI.C.shadow });
      }
    }
  }

  /* emberTrail's twin, and deliberately the other way up: the heat trails
     embers back behind the doodad, the lime fizzes up off it, so at a glance
     the two are never the same power-up even when both are running. */
  function sourTrail(dt) {
    if (sour <= 0 || !chance(dt * 46)) return;
    particles.push({ x: player.x + rand(-7, 7), y: player.y + rand(-5, 5),
                     vx: rand(-16, 4) - speed * 0.15, vy: rand(-46, -18),
                     life: rand(0.25, 0.6), g: -30,
                     col: chance(0.45) ? SOUR_HI
                        : (chance(0.5) ? SOUR_MID : SOUR_DARK) });
  }

  /* ---------------------------------------------------------- the spin */

  /* WHICH GAUGE ROW A POWER-UP TAKES WHEN IT IS CAUGHT: the first of 80,
     92 and 104 that no OTHER running power-up is standing in. It replaced
     two hand-written mirror images - `(sour > 0 && sourSlot === 80) ? 92 :
     80` and its twin - which were right for a game with two timers and
     would have needed a third and a fourth copy, each naming the other
     two, the day there were three. For the heat and the lime this returns
     exactly what those two lines returned on every input: with no spin
     running, the only row ever taken is the other one's, and the answer
     is 80 unless that is 80. The test is the timers and not the eased
     visuals, for grabSpicy's reason - two drops caught on the same frame
     must not both claim 80. */
  function freeSlot(self) {
    var rows = [80, 92, 104], i;
    for (i = 0; i < rows.length; i++) {
      var y = rows[i];
      if (self !== 'spicy' && spicy > 0 && spicySlot === y) continue;
      if (self !== 'sour' && sour > 0 && sourSlot === y) continue;
      if (self !== 'whirl' && whirl > 0 && whirlSlot === y) continue;
      if (self !== 'surf' && surf && surfSlot === y) continue;
      return y;
    }
    return rows[rows.length - 1];
  }

  /* through whirlTime(), and the local for the reason grabSpicy gives */
  function whirlTime() { return WHIRL_TIME * (doodad.carry || 1); }

  function grabWhirl(ob) {
    /* a pair tops it up rather than restarting it, as the other two do,
       through lightWhirl(), which claims the row and which a dose shares */
    var full = whirlTime();
    lightWhirl(full, full * 0.6);
    realSpin = true;
    whirlFlash = 0.14;
    whirlBanner = 1.1;
    /* the banner slot has one tenant - see stun() */
    spicyBanner = 0; sourBanner = 0; stunBanner = 0; surfBanner = 0;
    if (spicy > 0 && realHot) checkDeed('hot-and-spun');
    Screen.shake(3, 0.45);
    Audio3.play('spin');
    /* a ring thrown off SIDEWAYS, clockwise - tangential velocity rather
       than the radial burst the other pickups throw, because the one thing
       this power-up does that the player can see is turn */
    for (var i = 0; i < 28; i++) {
      var a = rand(0, TAU), sp = rand(50, 150);
      particles.push({ x: ob.x + Math.cos(a) * 6, y: ob.y + Math.sin(a) * 6,
                       vx: -Math.sin(a) * sp, vy: Math.cos(a) * sp - 20,
                       life: rand(0.35, 0.9), g: -40,
                       col: chance(0.4) ? WHIRL_HI : (chance(0.5) ? WHIRL_MID : WHIRL_DARK) });
    }
    /* No achievement reads 'whirl' today; it is wired for the reason
       grabSour's note gives - the pickups are a set */
    bank(Achievements.note('whirl', level));
    momGift('whirl');
  }

  /* The spin's wake: motes flung off the rim of the turning doodad along
     the tangent, clockwise, so the trail itself curls. The heat trails
     backwards and the lime fizzes upward; this one is thrown round, and
     at a glance the three are never the same thing. */
  function whirlTrail(dt) {
    if (whirl <= 0 || !chance(dt * 40)) return;
    var a = whirlAngle + rand(-0.4, 0.4), r = bodyR();
    var sp = rand(50, 90);
    particles.push({ x: player.x + Math.cos(a) * r, y: player.y + Math.sin(a) * r,
                     vx: -Math.sin(a) * sp - speed * 0.25, vy: Math.cos(a) * sp,
                     life: rand(0.2, 0.45), g: 0,
                     col: chance(0.45) ? WHIRL_HI : (chance(0.5) ? WHIRL_MID : WHIRL_DARK) });
  }

  /* ------------------------------------------------------- the imprint

     HATCHLING'S MOM (`doodad.imprint`): the first TIMED gift he catches in a
     run - the heat, the lime or the spin - is Mom, and every other gift he
     catches after it (the other two kinds, a +5, a spare life) brings
     `share` of Mom's full time with it: 2.6 s of heat, 2.8 of lime, 2.4 of
     spin, topping her up under the usual x1.6 cap if she is running. One of
     Mom's own kind is just itself. A +5 and a spare life can dose but can
     never BE Mom: they have no time to share.

     A DOSE IS NOT A CATCH: no banner, no streak, no deed, no Achievements
     note, no lime counted for anybody's price. It IS the thing itself while
     it runs - a dosed heat doubles, hurries and smashes, a dosed lime counts
     towards Pickle's soak - because sour is sour.

     THE REAL FLAGS. The two instant-pair deeds (HOT + SOUR, HOT + SPIN) and
     the Dishwasher's hot jet would be handed out by any cross-kind catch
     once a dose lights the other timer, so each timer remembers whether a
     REAL catch is in it: set by grabSpicy/grabSour/grabWhirl, cleared when
     the timer runs out and at a death. The deed tests ask for the real one.
     For every doodad without `imprint` a timer is only ever lit by a catch,
     so realHot is exactly `spicy > 0` and nothing about them moves. */
  var mom = null, momPop = 0, doses = 0;
  var realHot = false, realSour = false, realSpin = false;
  var MOM_HEART = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];

  /* THE TIMER AND ITS ROW, and nothing else: the top-up every catch has
     always used - `fresh` if nothing is running, `more` added under the x1.6
     cap if something is - and the gauge row claimed on a fresh light.
     Returns whether it was already running. */
  function lightHeat(fresh, more) {
    var was = spicy > 0, full = spicyTime();
    spicy = was ? Math.min(full * 1.6, spicy + more) : fresh;
    if (!was) spicySlot = freeSlot('spicy');
    return was;
  }
  function lightSour(fresh, more) {
    var was = sour > 0, full = sourTime();
    sour = was ? Math.min(full * 1.6, sour + more) : fresh;
    if (!was) sourSlot = freeSlot('sour');
    return was;
  }
  function lightWhirl(fresh, more) {
    var was = whirl > 0, full = whirlTime();
    whirl = was ? Math.min(full * 1.6, whirl + more) : fresh;
    if (!was) whirlSlot = freeSlot('whirl');
    return was;
  }

  /* every gift he catches ends here: 'spicy', 'sour', 'whirl', or null for
     a +5 or a spare life */
  function momGift(kind) {
    if (!doodad.imprint) return;
    if (!mom) {
      if (!kind) return;
      mom = kind;
      Audio3.play('chirp');
      caption('MOM!', player.x, player.y - 22, GIFT_COL[mom]);
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * TAU, r = bodyR() + 3;
        particles.push({ x: player.x + Math.cos(a) * r, y: player.y + Math.sin(a) * r,
                         vx: Math.cos(a) * 50, vy: Math.sin(a) * 50 - 30,
                         life: rand(0.4, 0.8), g: -40, col: GIFT_COL[mom] });
      }
      return;
    }
    if (kind === mom) return;
    doseMom();
  }

  /* a bit of Mom: her timer lit or topped up by `share`, half a catch's
     flash, and her heart thrown white for a beat */
  function doseMom() {
    var share = doodad.imprint.share, full;
    if (mom === 'spicy')     { full = spicyTime(); lightHeat(full * share, full * share);  spicyFlash = 0.07; }
    else if (mom === 'sour') { full = sourTime();  lightSour(full * share, full * share);  sourFlash = 0.07; }
    else                     { full = whirlTime(); lightWhirl(full * share, full * share); whirlFlash = 0.07; }
    doses++;
    momPop = 0.35;
    Audio3.play('chirp');
    caption('A BIT OF MOM', player.x, player.y - 22, GIFT_COL[mom]);
    for (var i = 0; i < 8; i++) {
      particles.push({ x: player.x - bodyR() - 3, y: player.y - bodyR() - 3,
                       vx: rand(20, 70), vy: rand(10, 50), life: 0.3, g: 0, col: GIFT_COL[mom] });
    }
  }

  /* THE BOUNCE. A pillar - or anything carrying ob.deflect - that the
     spinning doodad touches shoves him back out the way he came in, with
     sparks, instead of ending the run. `rects` is what collide() just
     asked the art for, so the face he comes off is exactly the face that
     would have killed him.

     WHICH WAY OUT. The deepest box he is in, and the shortest way out of
     it: the nearest point on the box gives a normal from the box to his
     centre, and he is put back on the surface along it. A centre that has
     got all the way inside a box (a 1/30s frame at speedMax is 18px, a
     column is 34) has no nearest point, so it leaves by the nearest face.

     WHAT THE BOUNCE IS, by face:
       the FACE of a column, coming at him - he is thrown back LEFT at the
       room's own speed plus 160. Anything less and the column, which is
       still coming at `speed`, catches him again inside a frame or two and
       the bounce reads as being dragged. At speedStart 114 that is -274:
       held RIGHT he is back to +116 in 0.45s having gone 48px left while
       the column came 51 - so he meets it again, softly, unless he has
       climbed or dived into the gap meanwhile, which is the point. A
       spinning doodad is SHOVED ALONG by a column until he finds its gap.
       the TOP of a lower column or cap - up, at least 250 (a 26px hop):
       a trampoline, the opposite of a death.
       the UNDERSIDE of an upper column - down, at least 170.
     The vertical ones keep 70% / 50% of what he arrived with if that is
     more, so a fast dive comes off a cap faster than a slow one.

     PINNED. A doodad already against the left edge of the room (X_MIN, or
     a level's ledger.wall) cannot be thrown left, and a column crossing
     him there would otherwise push him out of the room on one frame and
     have the clamp put him back inside it on the next. So he is moved
     along the face instead - DOWN out of a box that hangs off the lid,
     UP out of one that stands on the floor, otherwise whichever is nearer
     - which for a pillar is always toward its gap. It is a squeeze, and
     what it costs him is where he comes out.

     NOT A HURT, so no life is spent, nothing is spliced, and the grace
     after a save is not needed for it - collide() only calls this while
     the grace is off, because a doodad the grace is carrying THROUGH a
     plank must not be bounced around inside it. And a plank he has come
     off is not a plank he has threaded close, so Cookie's nerve forgets
     it. */
  function deflect(ob, rects, soft) {
    var hr = hitR(), best = -1, pen = 0, nx = 0, ny = 0, i;
    for (i = 0; i < rects.length; i++) {
      var r = rects[i];
      if (r[4]) continue;                    /* a bop surface is not a wall */
      var cx = clamp(player.x, r[0], r[0] + r[2]), cy = clamp(player.y, r[1], r[1] + r[3]);
      var dx = player.x - cx, dy = player.y - cy, d2 = dx * dx + dy * dy;
      if (d2 >= hr * hr) continue;
      var p, ux, uy;
      if (d2 > 0.0001) {
        var d = Math.sqrt(d2);
        ux = dx / d; uy = dy / d; p = hr - d;
      } else {
        var l = player.x - r[0], rr = r[0] + r[2] - player.x;
        var tp = player.y - r[1], bt = r[1] + r[3] - player.y;
        /* NEVER OUT THROUGH A FACE THAT IS THE EDGE OF THE ROOM. A column
           standing on the floor has its bottom face ON the floor, and a
           centre that got deep enough into one that the floor was its
           nearest face was being pushed out into the floor that kills -
           a bounce that ended the run. Found by the Bar's builder holding
           a spinning doodad at y >= 226. The same for a column hanging off
           the lid, whose top face is the lid. */
        if (r[1] + r[3] >= FLOOR - 1) bt = Infinity;
        if (r[1] <= CEIL + 1) tp = Infinity;
        var m = Math.min(l, rr, tp, bt);
        if (m === l) { ux = -1; uy = 0; } else if (m === rr) { ux = 1; uy = 0; }
        else if (m === tp) { ux = 0; uy = -1; } else { ux = 0; uy = 1; }
        p = m + hr;
      }
      if (best < 0 || p > pen) { best = i; pen = p; nx = ux; ny = uy; }
    }
    if (best < 0) return;
    var b = rects[best];

    var leftEdge = Math.max(X_MIN, ledger.wall ? ledger.wall + hr : X_MIN);
    if (Math.abs(nx) >= Math.abs(ny) && nx < 0 && player.x + nx * pen < leftEdge) {
      /* pinned: along the face instead - see above */
      var up = (player.y + hr) - b[1], down = (b[1] + b[3]) - (player.y - hr);
      if (b[1] <= CEIL + 1) { nx = 0; ny = 1; pen = down; }
      else if (b[1] + b[3] >= FLOOR - 1) { nx = 0; ny = -1; pen = up; }
      else if (up < down) { nx = 0; ny = -1; pen = up; }
      else { nx = 0; ny = 1; pen = down; }
    }
    player.x += nx * pen;
    player.y += ny * pen;
    /* and never out of the room. The pinned test above catches a square
       hit on a face; a CORNER, where the normal is diagonal, can still
       carry him left of the edge, and the clamp in updatePlayer would put
       him back inside the column next frame. Measured: held in a column's
       path by a test, he reached x 20.8 against an X_MIN of 32. */
    if (player.x < leftEdge) player.x = leftEdge;
    if (Math.abs(nx) >= Math.abs(ny)) {
      player.vx = nx < 0 ? -(speed + 160) : Math.max(player.vx, 120);
    } else if (ny < 0) {
      player.vy = -Math.max(250, Math.abs(player.vy) * 0.7);
    } else {
      player.vy = Math.max(170, Math.abs(player.vy) * 0.5);
    }
    if (ob.type === 'pillar') ob.skim = NO_NERVE;

    /* E7, A SOFT THING (2026-11-13), for the Bed's plush towers (7-3):
       `ob.soft` asks for exactly the resolution above whether or not he
       is spinning - collide() sends it here - and the bay is told it was
       touched and where: ob.boing = 1, a number for the bay to run down
       into its squash, and ob.boingFace, 'top', 'side' or 'under'. No
       sparks, no clank and no shake: those are a wall's, and what a plush
       animal does when it is landed on is the bay's to draw and to
       sound. */
    if (soft) {
      ob.boing = 1;
      ob.boingFace = Math.abs(nx) >= Math.abs(ny) ? 'side' : (ny < 0 ? 'top' : 'under');
      return;
    }

    /* sparks off the point of contact - which is on HIS surface, one
       radius back along the normal - thrown out along the normal and
       spread, so they come off the pillar's face and not out of him */
    var px = player.x - nx * hr, py = player.y - ny * hr;
    for (var k = 0; k < 12; k++) {
      var sa = Math.atan2(ny, nx) + rand(-1.1, 1.1), ss = rand(60, 210);
      particles.push({ x: px, y: py, vx: Math.cos(sa) * ss - speed * 0.2, vy: Math.sin(sa) * ss - 30,
                       life: rand(0.14, 0.42), g: 340,
                       col: k % 3 === 2 ? WHIRL_HI : (chance(0.5) ? SPARK_HI : SPARK_MID) });
    }
    if (t - clankAt > 0.09) { clankAt = t; Audio3.play('clank'); Screen.shake(1.6, 0.12); }
  }

  function updateStreaks(dt) {
    if (heat < 0.02 && surfK < 0.02) return;
    for (var i = 0; i < streaks.length; i++) {
      var s = streaks[i];
      s.x -= speed * s.spd * dt;
      if (s.x + s.len < 0) streaks[i] = freshStreak(VW + rand(0, 60));
    }
  }

  /* Everything enters the world through here, and enters it with a clock on
     it. Both spawners run AFTER moveObstacles in the play branch, so a brand
     new obstacle is drawn once before its first tick - and an art module
     that phases an animation off `ob.age` would read undefined on exactly
     that frame. Setting it at birth means a maker never has to remember to,
     and `ob.age` is a number every time anything is allowed to look. */
  function admit(ob) {
    if (ob.age === undefined) ob.age = 0;
    /* a falling thing brings its own dice - see Dice in js/core.js and
       stepOwn below - so what it will do was settled when it was made */
    if (ob.type === 'drop' && ob.dice === undefined) ob.dice = newDice();
    obstacles.push(ob);
    return ob;
  }

  function newDice() { return (Math.random() * 4294967296) | 0; }

  /* THE BORN QUEUE, LET IN. A step may not admit - it is inside a walk over
     the list - so it pushes into run.born and this runs once the walk has
     returned: everything goes through admit() and gets its clock like any
     other newcomer, at the END of the list, which the next backwards walk
     reaches first. A born thing that names a `cry` makes that noise, here
     and not in the art (no art module calls Audio3), rate limited through
     cryAt so a volley of three on one frame is one report. */
  function admitBorn() {
    for (var i = 0; i < born.length; i++) {
      var ob = admit(born[i]);
      if (ob.cry && t - cryAt > 0.05) { cryAt = t; Audio3.play(ob.cry); }
    }
    born.length = 0;
  }

  /* THE LEDGER DRAIN, a function because it is called from two places: once
     per frame after the obstacles have moved, and again at the end of bop(),
     which runs inside collide() - after the per-frame drain - and may be the
     last thing a run does. A deed written there and read next frame is a
     deed lost to the 'dying' state and the ledger reset on retry.

     Four keys, and then a fifth. `deed` is an achievement event, noted against
     THIS level object exactly as the pickups note theirs, so the roster
     sees both the event and the event-on-this-level and the engine names
     neither. `warn` is a key into art.WARN and it OVERWRITES the heads-up
     slot, which is the drop's precedent rather than the spikes' polite
     wait: the art asks only for its biggest news, and news that waits its
     turn behind a two-second banner has already happened. Its tone is
     'warn' unless the same frame named a `cry` of its own, in which case
     the cry is the tone - one noise per piece of news. `shake` is an
     amplitude for 0.4s. Each is cleared as it is read, so a level that
     writes one once hears it once. And a fifth, `pay`, added after the
     four: points for something done in the art's world, paid as the can
     pays its five - see the pace declaration's list of writes. */
  function drainLedger() {
    if (ledger.deed) { bank(Achievements.note(ledger.deed, level)); ledger.deed = null; }
    /* ledger.spook: the level says the world has just scared off whoever
       is hiding in it - the TV's picture breaking up while somebody is on
       air. spookMeet's own rules decide who that reaches (shy, and seen). */
    if (ledger.spook) { ledger.spook = false; spookMeet(); }
    /* ledger.freeze: the cold has closed in on him - see "the ice". The
       engine decides whether it takes; the art has already shown it coming */
    if (ledger.freeze) { ledger.freeze = false; freezeUp(); }
    var cry = null;
    if (ledger.cry) { cry = ledger.cry; ledger.cry = null; }
    if (ledger.warn) {
      var lw = art.WARN && art.WARN[ledger.warn];
      if (lw) { warnLines = lw; hazardWarn = 2.4; if (!cry) cry = 'warn'; }
      ledger.warn = null;
    }
    if (cry) Audio3.play(cry);
    if (ledger.shake) { Screen.shake(ledger.shake, 0.4); ledger.shake = 0; }
    /* THE TOSS HOME. ledger.knock asks for the doodad to be thrown back to
       where every run starts, X_START, on a bop that should not be followed
       straight away by another. It is ONE ARC, which is what makes it read
       as being thrown and not as being teleported: a full flap's lift,
       flapV() and not the bop's 0.72 of it, and a toss exactly as long as
       that lift takes to come back to the height it left -
       2 * |flapV| / |grav|, 0.57s for most doodads (338 against 1180) and
       0.47 for Billy's lighter fall - so he comes down on the start spot at
       the height he bopped from as the toss ends, and flies on. The flap
       stays his throughout; only LEFT and RIGHT are taken while it lasts.
       And he is untouchable for it and a beat after (the grace's blink),
       because a doodad thrown backwards at 460px/s across a room full of
       planks would otherwise be thrown INTO one, and a death the player
       did not steer is a broken game, not a hard one. The grace also tells
       anything aiming at him to wait (run.grace), which is the breather the
       throw is for. */
    if (ledger.knock) {
      ledger.knock = false;
      /* `|| 1`: a bay may hold gravity at exactly nothing (E1), and 0 / 0
         is not a length of time */
      knockDur = clamp(2 * Math.abs(flapV()) / (Math.abs(grav()) || 1), 0.4, 0.8);
      knockT = knockDur;
      knockFrom = player.x;
      /* under the hold the wind has him: the toss is sideways only, or a
         -338 kick would carry him 52 px up before approach() caught it,
         into whatever is above */
      player.vy = squalling() ? 0 : flapV();
      player.vx = 0;
      invuln = Math.max(invuln, knockDur + 0.15);
    }
    if (ledger.pay) {
      var n = ledger.pay;
      ledger.pay = 0;
      score += n;
      pace += n;
      scorePop = 0.32;
      checkPassed();
      checkUnlocks();
    }
  }

  function spawnAhead() {
    var d = difficulty();
    while (spawnCursor < VW + 120) {
      var gapH = Math.round(d.gap);
      /* keep a decent length of plank at both ends so they never spawn as
         stubs hanging off the rafters */
      var top = CEIL + 34;
      var bottom = FLOOR - 34 - gapH;
      var gapY = clamp(lastGapY + rand(-tune.gapDrift, tune.gapDrift), top, bottom);
      lastGapY = gapY;
      var plank = art.makePillar(spawnCursor, gapY, gapH, run);
      /* the middle of the gap AFTER this plank, hoisted above the meet test
         because a ground hider is put there - he stands in the clear space
         between two planks, where the hazards would otherwise go */
      var mid = spawnCursor + d.spacing * 0.5;

      /* SOMEBODY IS HIDING AT ONE PARTICULAR PLANK. Three modules decide it
         between them and none of them has to know about the others: THE LEVEL
         says where (meetPlank, rolled in start() out of tune.meetAt and
         tune.meetSpan), THE ROSTER says who (and is asked about THIS level,
         so the Garden can never offer the Couch's hider), and THE ART says
         how - a module that publishes makeMeet gets to build its own hiding
         place, and one that does not gets the plank hider it has always had
         for free. Which is why adding the second found doodad added one
         optional hook and no branch on a level name anywhere.
         `held` is the engine's one concession: a ground hider OWNS that patch
         of floor. The spike, the litter and the gift are all skipped for this
         gap, so the only things in there to read are him and whatever the
         level's own carpet is doing - which is the dive the unlock is for. */
      var held = false;
      /* THE COUNT IS ITS OWN LINE NOW. It used to be a ++ inside the meet
         test, so on a level with no tune.meetAt the test short-circuited and
         nothing was ever counted: planksUp stayed 0 for the whole run on
         seven of the then nine levels. Two things read it now and the second of
         them lives on a level with no hider, so the count has to happen
         everywhere - and a headless test that asserted planksUp === 0 on
         those seven was asserting a bug. The count is planks SPAWNED either
         way; nothing about where anything is placed has moved. */
      planksUp++;
      if (meetPlank && planksUp === meetPlank) {
        var who = Doodads.meetable(level.id);
        if (who) {
          if (art.makeMeet) {
            var m = admit(art.makeMeet(mid, run));
            /* set AFTER the maker returns, the way plank.meet and ob.gold
               are: makeMeet keeps the signature it has, and the art never
               learns which doodad it just built a hiding place for */
            m.meet = who;
            held = true;
          } else {
            plank.meet = who;
          }
        }
      }
      /* THE HOLE IN THE FLOOR, one spacing past this plank.

         ITS OWN `if` AND NOT AN `else` ON THE MEET. This bay has no hider
         today, so chaining it off the meet happened to work - and a hider
         added to this bay one day would then have silently eaten the hole,
         which is a bug nobody would have gone looking for. `held` from the
         meet still blocks it, because two things cannot own one gap.

         AND IT STANDS IN THE MIDDLE OF A DOUBLED SPACING: a full spacing to
         come down from the gap into it, and a full spacing of empty board
         behind it, so plank N is at S, the hole at S + spacing and plank
         N+1 at S + 2*spacing. The approach and the recovery are each
         180-224px, 1.0-1.9s. A HALF spacing was 90-112px - half a second at
         speedMax - and a player leaving a high gap with a flap just taken
         needs about three quarters of a second to get down to the tray: the
         hole could have been unreachable on the very run that offered it.
         A miss has to be a miss and not a death. `held` clears this gap's
         spike, litter and gift, and the extra spacing means no second
         hazard roll happens in the empty half either. */
      if (!held && warpPlank && planksUp === warpPlank && art.makeWarp && !warp) {
        funnelOb = admit(art.makeWarp(spawnCursor + d.spacing, run));
        held = true;
        warpHint = true;                                /* the heads-up is owed */
        /* and no magnet is dropped into that gap. Read BEFORE the cursor
           moves: this is the distance from the doodad to 60px past the hole,
           in seconds at the speed the room is running now. */
        dropHold = (spawnCursor + d.spacing + 60 - player.x) / speed;
        spawnCursor += d.spacing;                       /* the extra, empty spacing */
      }
      admit(plank);

      /* and a stay has none of this: no markers, no magnets, no litter and
         no gifts, which is the owner's "just 10 pillars" read as ONLY
         pillars. Both guards come off together if that ever changes. */
      if (!held && !warp) {
        /* hazards in the space between two pillars */
        if (spikesReady() && chance(d.spikes)) {
          var onCeiling = chance(0.42);
          /* how long a spike grows is the level's business: the Coop's nails
             are short and stubby, the Garden's mint runs away with itself */
          var lo = onCeiling ? (tune.spikeCeilMin || 13) : (tune.spikeFloorMin || 15);
          var hi = onCeiling ? (tune.spikeCeilMax || 21) : (tune.spikeFloorMax || 27);
          admit(art.makeSpikes(mid + rand(-14, 14), onCeiling ? 'ceil' : 'floor',
                               randInt(3, 6), randInt(lo, hi), run));
        }
        if (chance(0.55)) admit(art.makeLitter(mid + rand(-40, 40), run));

        /* the succulent: rare, never twice in quick succession, and only on
           a level whose art actually grows one */
        if (boonGap > 0) boonGap--;
        else if (art.makeBoon && tune.boonChance && chance(tune.boonChance)) {
          admit(art.makeBoon(mid + rand(-30, 30), run));
          boonGap = tune.boonGap || 5;
        }

        /* SOMETHING THAT STANDS IN THE BAY AND ACTS: a level that publishes
           makeFoe is asked once per bay, from tune.foeScore on, and may say
           no by returning null - the dice, the caps and what kind of thing
           it is are all the art's. LAST in the bay on purpose: the spike,
           the litter and the boon makers have already run, so a level that
           keeps one thing per floor can read its own notes about this bay
           off run.ledger before it decides. foesReady() is asked only when
           the hook exists, so a level without it never arms, never warns
           and never rolls a die it did not roll before. */
        if (art.makeFoe && foesReady()) {
          var foe = art.makeFoe(mid, d.spacing, run);
          if (foe) admit(foe);
        }
      }

      spawnCursor += d.spacing;
    }
  }

  /* -------------------------------------------------------- physics

     The three numbers a doodad's flight is made of, each run through its
     own `light` scale if it has one, and the two that have a direction
     SIGNED by down(): which way the room pulls him. Everything that moves
     the player asks for them rather than reading the constants, so a
     doodad that weighs less than the others is data and not a special
     case - and so is one the room pulls the other way.

     grav() and flapV() come back signed. maxFall() does not: it is a
     MAGNITUDE, because two of its four readers use it as a scale (the
     spring's normaliser in flap(), the tilt) and the other two bound with
     it - the integrator both ways, the dying branch downward only, since
     a popped balloon only ever falls. The FLIGHT MODEL is Billy's
     axis - the three scales - and the SIGN is `helium`'s; they compose
     and neither knows the other's name. */

  /* WHICH WAY IS DOWN for this doodad, right now: +1 for everyone on the
     roster today, -1 for a doodad with `helium` while the run is live
     (Donkey Joe carried it until 2026-10-10; the field stays for a later
     one). It is the sign and nothing else; `helium` is the multiplier
     on the reversed gravity, 1 for an exact mirror, and it is applied in
     grav() alone so that every other reader of down() gets a clean +-1.

     It is +1 outside play and pause, and that guard is the reason the
     ability can ship at all: the dying branch integrates with grav() and
     the run ends ONLY when land() sees him reach the floor. A dead
     balloon that still floated would rise off the top of the screen and
     the player would sit on a death animation with no results screen and
     no way out. A popped balloon falls - die() puts him into 'dying', and
     from that frame grav() is everyone's. In 'ready' vy is 0 and y is a
     sine, so the sign costs nothing there; the first flap of a run sets
     state = 'play' BEFORE it calls flap(), so that flap is already his. */
  function down() {
    var dn = doodad.helium && (state === 'play' || state === 'paused') ? -1 : 1;
    return physK('g', 1) < 0 ? -dn : dn;
  }

  /* E1, THE BAY'S HAND ON HIS PHYSICS (2026-11-13). run.ledger.phys is
     { g, flap, vmax, drag }, any subset, and a STATE key: it holds until
     the bay changes or deletes it, and a fresh ledger starts without it.
     Three bays asked: the Coat Rack (5-2) for a weak flap and a slow fall
     inside a coat, the Bathroom (5-5) for water - gravity 0.38, flap 0.72,
     max fall 0.30 and a drag - and the Lost and Found (7-5) for THE TURN,
     where g eases through zero and settles NEGATIVE.

     Every number is a MULTIPLIER on what the doodad already has, so it
     composes with `light`, the rider and the ice the way they compose
     with each other, and `drag` is a per-second damping (0 for nobody
     asking). physK is the one reader: it answers the default - 1, or 0
     for the drag - when the key is absent, and x * 1 is x to the float,
     which is the whole proof that the twenty bays before this are
     untouched.

     A NEGATIVE g IS A DIRECTION and not a strength, and it goes where
     `helium` already went: into down(). Everything that asks which way
     the room pulls him - grav(), flapV(), the tilt, the puff, the save's
     two edges, the bop - was written against down() for the balloon, so
     a bay that turns gravity over gets all of it for one line, and the
     two signs multiply (a balloon in a turned room falls like anyone).
     grav() takes |g| for the strength.

     ONLY WHILE THE RUN IS LIVE, the guard down() has always had and for
     its reason: the dying branch ends when land() sees him reach the
     FLOOR, so a dead doodad falls down the screen at everyone's weight
     whatever the room was doing to him when he died. */
  function physK(k, dflt) {
    var p = ledger.phys;
    if (!p || (state !== 'play' && state !== 'paused')) return dflt;
    var v = p[k];
    return typeof v === 'number' && v === v ? v : dflt;
  }

  /* and the RIDER's weight on top of whatever the doodad's own flight is -
     heavy() is false for everyone with nobody on their back, so for them
     both lines are what they were. The flap is not touched; see RIDE_GRAV.
     The ICE is the same grammar, heavier (ICE_GRAV), and frozen() is false
     in every bay but the Fridge and in there whenever he is not iced up. */
  function grav() {
    var g = doodad.light ? GRAVITY * doodad.light.gravity : GRAVITY;
    if (heavy()) g *= RIDE_GRAV;
    if (frozen()) g *= ICE_GRAV;
    /* the balloon's own multiplier, as before and only while he floats */
    if (doodad.helium && (state === 'play' || state === 'paused')) g *= doodad.helium;
    /* and the bay's (E1): |g| is how hard, down() is which way */
    g *= Math.abs(physK('g', 1));
    return down() < 0 ? -g : g;
  }
  function maxFall() {
    var f = doodad.light ? MAX_FALL * doodad.light.fall : MAX_FALL;
    if (frozen()) f *= ICE_FALL;
    return (heavy() ? f * RIDE_FALL : f) * physK('vmax', 1);
  }
  /* THE ENGINE'S OWN VOICE, re-voiced by a bay that asks (2026-11-13, THE
     KEYBOARD, where the flap, the plank chime and the crack of a drop let
     go sat out of key on top of the tune). `art.SFX_MAP` maps an engine
     sound to the bay's own name, or to '' for silence; a bay without one,
     or a sound it does not list, plays exactly what it always did. Only the
     three that happen every few seconds go through here - a life, a gold,
     a death keep the game's voice everywhere. */
  function sfx(n) {
    var m = art && art.SFX_MAP;
    if (m && m[n] !== undefined) n = m[n];
    if (n) Audio3.play(n);
  }

  function flapV()   { return (doodad.light ? FLAP * doodad.light.flap : FLAP) * down() * physK('flap', 1); }

  /* THE SPRING, Koa's: the one rule in the game about a flap taken while
     falling fast. Everyone's flap SETS vy to flapV() whatever the doodad was
     doing a frame ago, which is what makes the last-moment save the same
     moment for everybody; `bounce` leaves that alone and adds to the lift.
     A flap taken while falling faster than bounce.over px/s gets bounce.back
     of the excess on top, so from a full-speed fall (545 - 420 = 125 over,
     100 of it back) he leaves at -438 and rises 81px where the flap alone
     rises 48. It is read in flap() and nowhere in the integrator, because
     the bounce IS the flap: no gesture, no timer, no state, only what he was
     falling at when the thumb landed. For a doodad without the field, or for
     a flap taken from a hover or a rise, it is exactly 0.

     It reads vy in the room's frame; nobody carries both `bounce` and
     `helium` (nor `squall` and either), and if one ever does it wants
     player.vy * down() here and the
     spring added with the same sign in flap(). Not done now - code nobody
     can exercise is code nobody can test. */
  /* AND NOW SOMEBODY CAN (2026-11-13): a bay may turn gravity over under
     Koa (E1), so the spring reads his speed toward HIS OWN floor, flap()
     adds it with the flap's sign, and the bay's `flap` multiplier scales
     it with the flap it is part of. For down() +1 and no phys these are
     vy * 1 and * 1: the numbers above, to the float. */
  function springV() {
    var b = doodad.bounce;
    if (!b) return 0;
    var v = player.vy * down();
    if (v <= b.over) return 0;
    return (v - b.over) * b.back * physK('flap', 1);
  }

  /* HOW LONG A POWER-UP LASTS, on the same pattern and for the same reason:
     `carry` is the duration axis, and a doodad who packs what he picks up is
     data rather than a branch. 6.5s of heat becomes 8.8 at 1.35, 7.0s of lime
     becomes 9.45.
     EVERY read of the two constants goes through these, including the two
     GAUGES - and that last one is the whole point of making them accessors
     rather than scaling at the catch. The bars draw clamp(spicy / SPICY_TIME),
     so a longer heat read against the shipped constant would start the bar
     pinned at full for two and a half seconds and then fall: the player would
     see a bar that lies about how much is left for the first third of the
     ability they are paying for. */
  function spicyTime() { return SPICY_TIME * (doodad.carry || 1); }

  /* E2, THE WORLD'S CLOCK (2026-11-13), for the Bookshelf (6-1), whose
     hourglass slows the room and whose globe hurries it. run.ledger.pace
     is a state key, 1 for nobody asking, and it multiplies the WORLD: the
     dt the scroll is taken with, the dt moveObstacles hands to everything
     loose (the default fall, stepDrop, stepBoon, stepFoe, ob.age), the
     drop timer, the quiet before a hole, and the real seconds a step of
     Pepper's forecast stands for. It is done on dt and never on `speed`,
     so run.speed stays the room's own px/s and a step that holds station
     with `ob.x += run.speed * dt` still does.
     NOT the doodad - his gravity, his flap, his steering and his power-up
     clocks all run on the real dt, which is the whole of the mechanic -
     and not the difficulty ramp or run.time, which are seconds played.
     stepWorld and stepScreen get the real dt too: the bay owns the pace
     and eases it itself. (`pace` the variable is another thing entirely:
     the score at everybody's rate. Hence `tempo`.) */
  function tempo() {
    var p = ledger.pace;
    return typeof p === 'number' && p >= 0 ? p : 1;
  }

  /* THE HOLD. True while a doodad with `squall` is hot and the run is live: gravity
     is off and UP/DOWN steer him (updatePlayer). Not in 'paused' (nothing integrates)
     and not in 'dying' (die() zeroes spicy, so a dead squall falls like anyone). */
  function squalling() { return !!(doodad && doodad.squall) && spicy > 0 && state === 'play'; }
  /* the ▲▼ pads exist only while the hold does, and Input.setTouchMode drops the
     target list - harmless here, a run publishes none. It writes only on a change,
     and for a doodad without `squall` the wanted mode is 'play' on every frame it
     is asked, which is what start() and resume already set - so it never writes. */
  function syncTouch() { var m = squalling() ? 'squall' : 'play'; if (Input.touchMode() !== m) Input.setTouchMode(m); }
  function sourTime()  { return SOUR_TIME * (doodad.carry || 1); }

  /* And the size the doodad is right now, for the same reason: a lime makes
     it smaller, so everything that measures the doodad asks rather than
     reading the constant. Both accessors run off the SAME eased `shrivel`,
     updated once a frame before anything is drawn, so the box and the body
     shrink and regrow together and the hitbox can never lie about what the
     player can see. With shrivel 0 they return the constants exactly -
     times the doodad's own `size`, which is 1 for everyone who does not
     say otherwise. A doodad that is small is the base the lime multiplies,
     not an exception to it: 0.7 of a doodad with a lime in him is 0.43 of
     one, which is the point of him. */
  /* E8, AND WHAT HE IS CARRYING (2026-11-13). run.ledger.size is a state
     key, a number of 1 or more, for Brick City (7-4): every brick stuck to
     him makes him that much more doodad to get through a gap. One more
     factor on the same expression, so the lime still multiplies it and
     the box and the body still grow together; absent, the factor is 1. */
  function shrink()  {
    var s = (doodad && doodad.size ? doodad.size : 1) * (1 - shrivel * (1 - SOUR_SHRINK));
    var big = ledger.size;
    return typeof big === 'number' && big > 0 ? s * big : s;
  }

  function hitR()    { return HIT_R * shrink(); }
  function bodyR()   { return BODY_R * shrink(); }

  function flap() {
    /* AND THE ARRIVAL HOLD ENDS HERE. The hold exists so a doodad set down
       in an unfamiliar room is not already falling through it; the thumb
       taking over is exactly the moment it has done its job, and a player
       who knows where they are should never have to wait out the rest of it.
       Zeroed before the integrator sees it: update() calls flap() from its
       input block, above updatePlayer. */
    warpHold = 0;
    /* E6: and the frame knows a flap was taken - see flapPending */
    flapPending = true;
    var dn = down();
    var spring = springV();
    player.vy = flapV() - spring * dn;
    /* how much of a spring that was, against the most he can take off a
       full-speed fall: drawChars stretches him by it, so the rebound shows
       in the body as well as in the arc, and a bigger puff goes with it.
       updatePlayer runs it back down over a quarter of a second. */
    player.spring = spring > 0
      ? clamp(spring / ((maxFall() - doodad.bounce.over) * doodad.bounce.back), 0, 1) : 0;
    player.flapTimer = 0.22;
    player.angle = -0.36 * dn;
    sfx('flap');
    /* and the puff is the air the flap PUSHED, so it leaves him on the side
       opposite the shove: under a doodad who goes up, over one with `helium`
       who goes down. g stays 60 either way, because the puff is room air and not
       helium - over its 0.18-0.4s it slows and stalls, which is what a puff
       of air does, and a balloon's own gas is the one thing in this scene
       that never leaves him. The count and the spring scaling are the same
       for everybody. */
    for (var i = 0, n = 3 + Math.round(player.spring * 5); i < n; i++) {
      particles.push({ x: player.x - 6 + rand(-3, 3), y: player.y + dn * rand(2, 8),
                       vx: rand(-40, -14) - speed * 0.2, vy: dn * rand(-6, 22),
                       life: rand(0.18, 0.4), col: FX.puff, g: 60 });
    }
  }

  /* ------------------------------------------------------------- THE DIVE

     GOES UNDER. `doodad.dive` pixels before a plank's left face, the floor
     stops being floor: he flies into it, and he comes up the far side on his
     own. PASSIVE BY CONSTRUCTION - no input starts it and none is required
     to end it. The one input that touches it is the flap he already has,
     which surfaces him early where it is safe to, which is Koa's precedent.

     The axis is honestly named ROUTE: the thing he beats is the PLANK, not
     the floor. Its floor half overlaps the trot and the glossary says so
     rather than claiming a new verb; what no other doodad has is the way
     under one.

     "Near a plank" as a number: `dive` px before the face, through the 34px
     plank. 114px, which is 63% of the floor at spacing 180 and 51% at 224 -
     not "about half", and said so rather than rounded. It is NOT gated on
     "the gap is unreachable from here": that is more machinery than the
     ability is worth and would make the rule unpredictable from the
     player's seat. The waterline drawn on the floor is what makes it
     legible instead. */
  /* ------------------------------------------------- E10, RAISED GROUND

     `art.groundAt(x, run)` (2026-11-21), for the Hall Closet (5-4), whose
     heap of junk rises off the floor and squeezes the lane. Last round the
     heap was a chain of spike mounds, so all it could do was kill; the
     owner asked that "Maximus and Teef be able to perform their abilities
     on the raised ground". So the bay may now say that the heap IS ground.

     The art answers with the y of the ground's top at screen x - a number
     above FLOOR (smaller) - or with null, undefined, NaN or anything at or
     below FLOOR for "the floor, as usual". It is asked at the DOODAD'S x by
     every rule that used to read FLOOR about him, and at a thing's own x
     where the thing is not him:

       the floor death            collide(): `player.y + hitR() >= ground()`
       a spare life's lift        clearTrouble(), off the same line
       Maximus's trot             he stands on it, walks up it, and is
                                  stopped by a wall of it - see the trot
       Teef's dive                the kill test's own line, so the heap's
                                  top is water beside a plank exactly as
                                  the carpet is; he is held 4px under THAT
                                  line and comes up standing on it
       E7's FLOOR_BOUNCE          asked on the ground's line
       the dust, the splash, the tumble's landing and the waterline marks
       a default drop's landing   at the drop's x (a bay with a stepDrop of
                                  its own lands its own, as it always has)
       diveSpans                  "is this box standing in the water"
                                  measured from the ground under the box

     NOT asked: the art's own drawing (the bay draws its heap), rectsFor
     (ground is not a box - the bay DROPS the mounds' boxes when it
     publishes this, or he would die to the box before he could stand on
     the ground), spawnAhead's gap roll (the bay's makePillar keeps its gap
     clear of its own heap, as it did), and a rider's rest height.

     ONE FUNCTION so the two halves cannot disagree, and `g < FLOOR` is the
     whole of the validation: NaN fails it, and so does a module that
     answers from under the floor. In a warp's stay it is the destination
     that is asked, because `art` is. Without the hook this returns FLOOR
     itself, the same float every one of these lines read before. */
  function groundAt(x) {
    if (!art.groundAt) return FLOOR;
    var g = art.groundAt(x, run);
    return (typeof g === 'number' && g < FLOOR) ? g : FLOOR;
  }
  function ground() { return groundAt(player.x); }

  /* A KERB OR A WALL. A trotting doodad whose ground rises under him by
     this much or less between two frames steps up onto it; by more, he has
     walked into the face of something, and a face is not ground - the
     trot leaves him where he is and collide()'s floor test takes him the
     way it takes anyone who flies into the side of the heap. Ten pixels is
     a slope of about 56 degrees at 60Hz and the slowest room, and still 45
     at the 1/30 clamp and 200 px/s, so a bay that wants him to WALK a rise
     draws a ramp no steeper than one in one, and a bay that wants a wall
     draws a step taller than this. The same number is how far he will
     follow the ground DOWN without leaving it, so he walks down a ramp
     instead of skipping off every pixel of it. */
  var TROT_STEP = 10;

  function divePlank() {
    if (!doodad.dive) return null;
    var dp = null, i, ob;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type === 'pillar' && player.x >= ob.x - doodad.dive && player.x <= ob.x + ob.w) { dp = ob; break; }
    }
    if (!dp) return null;
    /* NOTHING STANDING IN THE WATER - one question, asked of diveSpans()
       below, which the waterline asks as well so that the gap in the marks
       IS this refusal. Without it the ability was simply false where it
       mattered most: the Whiteboard's makeSpikes takes `x` as the stroke's
       LEFT edge with `w` up to 30 and places it at mid +- 14, so a stroke
       can run to mid + 44 while the window opens at mid + 10 at spacing 180.
       With it, a diving doodad over a floor spike dies to it like anyone -
       and because the window always begins AFTER a spike's left edge, no
       submerged doodad ever reaches one from behind. */
    if (diveBlocked(diveSpans([]), player.x)) return null;
    return dp;
  }

  /* WHERE SOMETHING IS ACTUALLY STANDING IN THE WATER, in spans of screen x,
     asked by divePlank() with the doodad's own x and by the waterline with
     every mark it draws. ONE predicate for both, because the hole in the
     marks is the only warning this rule ever gets and a second, narrower
     drawing of it is a lie painted on the floor. It answers in spans rather
     than per point because the waterline asks about twenty times a plank,
     and a span list is one walk of the art's boxes a frame instead of
     twenty.

     Three things the obstacle's declared x-span could not answer, and all
     three of them were wrong on a real bay:

       A hazard that only RINGS is never the thing that refuses a dive. THE
       DESK's notification carries `ob.stun` - it cannot kill anybody - and
       it was taking the floor away from a doodad who then died on the
       ground it had just been denied.

       A hazard's HEIGHT is the ART'S to answer, so this asks rectsFor like
       everything else that wants a box: `ob.x` and `ob.w` are a cull range
       and not a body. That same notification's one box is 11px about an icon
       that comes to rest at y 162..174 and is born no lower than 183, so its
       bottom edge is 189 at the very worst against a diving doodad's hitbox
       top of 220 - 31px of clear air, and nothing was in the water at all.
       FLOOR - 2 * hitR() IS that top, because the dive is only offered
       to a doodad already at `player.y + hitR() >= FLOOR`, so a box that
       stops above the line is a box that could not have touched him down
       there - and it scales with Turd and the shrivel like every other
       threshold in this file instead of being a literal.

       The refusal is his HITBOX overlapping a box, so a span is that box
       swept by hitR(). A bare point test was 11px short at each end: on THE
       COOP the nails are 2px columns and the declared `w` runs 4-7px past
       the last of them, so there were bands either side of every heap where
       the game painted water, refused the dive, and then charged
       hurt('ground') with no nail standing near enough to kill him.

     The bay this was written for is unaffected: the Whiteboard's floor
     strokes are anchored at the tray and its rectsFor clips each box to
     FLOOR, so a box does reach the water and a diving doodad over one still
     dies to it, which is the sentence the brief wrote the rule for. Every
     other bay's floor hazard reaches the tray too - the Coop's and the
     Garden's and the Canopy's nails, the Construction blades, the Couch's
     lowest drift band, the Mantle's pad and remote bodies - and the Deck's
     mister stops at FLOOR - 14, which still crosses the 220. A mister that
     is not spraying publishes no box at all, and refusing nothing there is
     the honest answer: there is no spray to be standing in.

     `foes` narrows the walk to things that stand and act (ob.foe), for
     breach(): see the comment there for why only those. Every caller from
     before passes one argument and walks exactly what it always walked. */
  function diveSpans(out, foes) {
    var hr = hitR(), top = FLOOR - 2 * hr, i, k, r, b, ob;
    for (i = 0; i < obstacles.length; i++) {
      ob = obstacles[i];
      if (ob.type !== 'spike' || ob.side !== 'floor' || ob.stun) continue;
      if (foes && !ob.foe) continue;
      r = [];
      art.rectsFor(ob, r);
      for (k = 0; k < r.length; k++) {
        b = r[k];
        /* E10: the water is under whatever ground the box stands on */
        if (b[1] + b[3] > (art.groundAt ? groundAt(b[0] + b[2] / 2) - 2 * hr : top)) {
          out.push([b[0] - hr, b[0] + b[2] + hr]);
        }
      }
    }
    return out;
  }

  function diveBlocked(spans, x) {
    for (var i = 0; i < spans.length; i++) {
      if (x >= spans[i][0] && x <= spans[i][1]) return true;
    }
    return false;
  }

  /* THE PLANK'S REAL SPAN, ASKED OF THE ART. `ob.x` and `ob.x + ob.w` are
     the COLUMN's two edges and NOT the obstacle's: both modules' planks also
     publish CAP boxes, 42 wide at `x - 4`, so the thing collide() will test
     him against reaches `ob.x + 38`. A far-edge threshold derived from
     `ob.w` therefore surfaced him two pixels inside the lower cap and killed
     him on the frame he came up - measured in the browser, not reasoned
     about, and it killed him on every plank he swam under. Asking rectsFor
     is also the only version of this that stays true for a module nobody has
     written yet: the art owns its own boxes, and this is the engine asking
     rather than assuming. */
  function plankSpan(ob) {
    var r = [], lo = ob.x, hi = ob.x + (ob.w || 34), i, e;
    art.rectsFor(ob, r);
    for (i = 0; i < r.length; i++) {
      if (r[i][0] < lo) lo = r[i][0];
      e = r[i][0] + r[i][2];
      if (e > hi) hi = e;
    }
    return { lo: lo, hi: hi };
  }

  /* UP OUT OF THE FLOOR. Reached three ways and by no new gesture: the flap
     he already has, the plank's far edge, and the guard. */
  function breach() {
    /* A FLAP WHILE HE IS UNDER THE PLANK ITSELF IS SWALLOWED, because
       surfacing into a column is a death the thumb would read as a bug - he
       pressed the button he has always pressed and it killed him. The
       under-branch's far-edge threshold is hitR()-derived for the same
       reason: the lower column's box reaches FLOOR and circleHitsRect hits
       whenever his hitbox has not cleared it, so a bare "+ 10" surfaced him
       inside it one frame in several - and `ob.w` is not that edge either,
       which is what plankSpan() above is for. */
    var hr = hitR();
    if (diveOb) {
      var sp = plankSpan(diveOb);
      if (player.x + hr > sp.lo && player.x - hr < sp.hi) return;
    }
    /* NOR INTO SOMETHING STANDING ON THE FLOOR AND HOLDING ITS GROUND.
       divePlank() asks diveSpans() on the way IN only, and for a hazard that
       scrolls with the room that is enough: the window opens after its left
       edge, so a doodad under the sand never meets one. A thing that holds
       station on the SCREEN instead - it walks forward as fast as the room
       goes back - does not keep that promise: one standing at screen x
       238..258 with a box reaching the water 20px either side of its middle
       is passed at the entry test by a doodad diving at 180..206, who then
       holds RIGHT under the plank at 116 px/s for ~0.24s, covers 28px, and
       surfaces at FLOOR - bodyR() inside it - the death on the surfacing
       frame these comments call a bug when a plank does it. So he stays
       under (0.05s at a time, renewed) and is carried out of its LEFT side
       by updatePlayer, the one direction that is always open. Asked of
       ob.foe things only: those are the only floor hazards that move
       against the scroll, and every bay without them keeps the surfacing
       it has always had, bit for bit. */
    if (diveBlocked(diveSpans([], true), player.x)) {
      player.vx = Math.min(player.vx, 0);
      diving = Math.max(diving, 0.05);
      return;
    }
    diving = 0; diveOb = null;
    /* FLOOR - bodyR() against the kill test at FLOOR - hitR(): 229 + 11 =
       240 < 242 for a full doodad, 240.6 for Turd and 240.8 shrivelled. He
       comes up standing on the surface and from that frame he is everyone -
       a full flap's rise is 48px over 0.57s, and the next plank's face is at
       least 146px away, so he cannot chain planks under the sand. */
    var gb = ground();                    /* E10: FLOOR, or the heap's top */
    player.y = gb - bodyR();
    /* up out of the floor, whichever way the room is pulling him (E1): the
       water is under the floor and nowhere else. -|flapV| is flapV for
       everyone whose down is down. */
    player.vy = -Math.abs(flapV());
    player.flapTimer = 0.22;
    player.angle = -0.36;
    player.spring = 0;
    Audio3.play('breach');
    Screen.shake(1.5, 0.12);
    for (var i = 0; i < 14; i++) {
      particles.push({ x: player.x + rand(-8, 8), y: gb - 1,
                       vx: rand(-50, 50) - speed * 0.25, vy: rand(-140, -60),
                       life: rand(0.3, 0.8), g: 300,
                       col: chance(0.5) ? FX.ground : FX.groundHi });
    }
  }

  /* THE ROOM'S PULL, AND ITS WALL - two ledger keys a level may keep
     current for as long as something in its world is dragging at the
     doodad, and the first time the engine has let a level move HIM.

       ledger.drift  px/s the room pulls him LEFT, on top of his own
                     steering. He is not slowed: his steering is the same
                     approach() to the same 116 px/s, and the pull is
                     simply taken off where that leaves him - so holding
                     RIGHT against a drift of 9 nets 107 px/s, and letting
                     go drifts him back at 9. It is the owner's "very slow
                     and weak pull backwards" held in one number, and the
                     level says which.
       ledger.wall   a screen x his HITBOX may not pass on the left: a
                     thing standing at the edge of the room that he bumps
                     against and is not hurt by. He is put back on its
                     face, and if he came at it faster than 40 px/s he is
                     bounced off it gently, with a tick and two puffs of
                     the bay's own ground - the same two words the engine
                     says when a kernel comes off the cushion.

     Neither is cleared on reading, unlike every other key in the ledger:
     they describe a STATE (the mop is there and it is running), not an
     event, and the level writes whatever is true each frame - zero or
     undefined when nothing is pulling. The ledger is new every run, so a
     RETRY starts with neither. Not during the toss home, which owns his x
     outright and is followed by the grace anyway. */
  function pullAndWall(dt) {
    var pull = ledger.drift > 0 ? ledger.drift : 0;
    if (pull > 0) player.x = Math.max(X_MIN, player.x - pull * dt);
    if (!(ledger.wall > 0)) return;
    var face = Math.min(X_MAX, ledger.wall + hitR());
    if (player.x >= face) return;
    var into = pull - player.vx;           /* how fast he was going in */
    player.x = face;
    if (player.vx < 0) player.vx = 0;
    if (into > 40) {
      player.vx = 60;
      for (var i = 0; i < 2; i++) {
        particles.push({ x: face - hitR() + 1, y: player.y + rand(-6, 6),
                         vx: rand(-10, 30), vy: rand(-40, 10),
                         life: rand(0.15, 0.3), g: 200,
                         col: chance(0.5) ? FX.ground : FX.groundHi });
      }
      if (t - bopAt > 0.09) { bopAt = t; Audio3.play('bop'); }
    }
  }

  /* THE ROOM'S PUSH - the third STATE key, beside the pull and the wall,
     and the first that moves him UP or DOWN. The Dishwasher's spray arms
     throw columns of water at the lid and at the rack, and a doodad who
     flies into one is carried by it rather than killed by it.

       ledger.jetVy  the vertical speed the water is carrying him at, in
                     px/s down the screen: negative lifts him (a jet from
                     the floor arm), positive bears him down (a jet from
                     the arm under the upper rack), 0 or undefined when no
                     jet has him.

     APPROACHED, NOT IMPULSED. His vy is walked toward jetVy at JET_ACC a
     second, after gravity and after his own flap, every frame he is in
     the water - the steering's shape, turned on its side. A steady lift
     reads as water: from a fall of +300 he is rising inside a fifth of a
     second, and a flap's -338 inside a jet is pulled back to the jet's
     -150 in under a tenth, so flapping in a jet does not help and
     LEAVING it does, which is the thing the player has to learn. An
     impulse would read as a bop - a hit off something solid - and would
     stack with the flap into a launch.

     Like drift and wall it is a state the art rewrites every frame from
     stepWorld, so the frame he leaves the column it is 0 again; the tape
     zeroes it with the other two when a rewind engages (tapeControl). Not
     during the toss home, which owns his flight outright, and not under
     the floor (the dive's branch has returned before this is reached).
     A level that never writes the key never meets the branch: undefined
     is falsy, and nothing else in the engine reads it. */
  var JET_ACC = 2400;
  function jetPush(dt) {
    if (ledger.jetVy && !(knockT > 0) && !(diving > 0)) {
      player.vy = approach(player.vy, ledger.jetVy, JET_ACC * dt);
      /* ROCKY'S DEED: hot, and in the water. Asked once a run - noteDeed
         would answer [] every frame after the first anyway, but a jet holds
         him for many frames and there is no reason to ask on all of them */
      if (spicy > 0 && realHot && !rinsedDeed && state === 'play') {
        rinsedDeed = true;
        if (checkDeed('hot-and-rinsed')) bank(Achievements.check());
      }
    }
  }

  function updatePlayer(dt) {
    /* THE WAVE HAS HIM: no steering, no gravity, no jet, no lid - the line
       is his whole flight. See "the wave". */
    if (surf) { surfStep(dt); return; }
    /* horizontal nudging */
    var want = 0;
    if (Input.down('left')) want -= 1;
    if (Input.down('right')) want += 1;
    /* WHILE THE TAPE REWINDS, LEFT IS THE TAPE'S and not his: he holds the
       x he had, rather than sliding to the wall where every pillar coming
       back out of the left edge would be on him in a tenth of a second.
       During the clunk it is still his, which is how he backs off a little
       before the tape takes over. */
    if (tape && tape.mode === 'rew' && want < 0) want = 0;
    /* The same two constants for every doodad in the game, times `fling`.
       They were scaled per doodad for one round (BOUNCY, x1.5 on both) and
       the owner sent it back: a faster nudge was true to its word and could
       not be felt, and an ability nobody can see is not one. It came back
       for Baby Burrito at his own request, at 1.75 and DRAWN - the lean in
       the tilt below and the afterimage in drawChars - so it can be seen
       as well as felt. Both scale together, so full speed still arrives in
       the same 0.13 seconds and there is simply more of it. */
    var fl = doodad.fling || 1;
    if (knockT > 0) {
      /* the toss home (drainLedger): an ease-out across the screen - fast
         off the thing that threw him, 2d/T, about 460px/s from the middle of
         the room, and settling onto X_START with no speed left, so control
         comes back to a doodad at rest and not to one still sliding */
      knockT -= dt;
      var kk = 1 - Math.max(0, knockT) / knockDur;
      player.x = clamp(lerp(knockFrom, X_START, 1 - (1 - kk) * (1 - kk)), X_MIN, X_MAX);
      player.vx = 0;
      if (kk < 0.7 && chance(0.5)) {
        particles.push({ x: player.x + rand(4, 10), y: player.y + rand(-5, 5),
                         vx: rand(20, 60), vy: rand(-20, 20),
                         life: rand(0.15, 0.3), g: 0,
                         col: chance(0.5) ? FX.puffHi : FX.puff });
      }
    } else {
      player.vx = approach(player.vx, want * MOVE_SPD * fl, MOVE_ACC * fl * dt);
      player.x = clamp(player.x + player.vx * dt, X_MIN, X_MAX);
      if ((player.x <= X_MIN && player.vx < 0) || (player.x >= X_MAX && player.vx > 0)) player.vx = 0;
      pullAndWall(dt);
    }

    /* hoisted above the dive branch, which needs it and returns before the
       old declaration point further down. One call either way, and `var` is
       function-scoped, so there was never two of anything here. */
    var hr = hitR();

    /* UNDER THE FLOOR, TAKEN INSTEAD OF THE INTEGRATOR. He is held at a
       fixed depth and comes up on his own at the plank's far edge - or, if
       the plank stopped moving, on the guard once he is clear of it, which
       is the only thing the guard is ever allowed to do. The sideways nudge
       above still runs, because steering is everyone's; nothing below this
       does, because none of it is true down there. */
    if (diving > 0) {
      diving -= dt;
      /* four pixels under the ground AT HIS X (E10), so under a heap he
         follows its top as it scrolls over him rather than the floor
         that is somewhere beneath it */
      var gu = ground();
      player.y = gu - 4;
      feetY = -Infinity;
      player.vy = 0;
      player.angle = damp(player.angle, 0, 0.0008, dt);
      /* MARKED AT THE PASS AND NOT AT THE DIP. A doodad who dips at the
         window's near edge and flaps straight back up has threaded the gap
         honestly and is paid for it, so the flag that costs a plank its
         points is only raised once his leading edge is actually under the
         face. The scoring block reads it; see the pace declaration. */
      if (!diveOb.dived && player.x + hr > diveOb.x) diveOb.dived = true;
      /* CARRIED OUT FROM UNDER A FOE - breach()'s refusal above, and not
         optional: without it a doodad parked under one would stay submerged
         and therefore untouchable for as long as it stood there. MOVE_SPD,
         his own steering speed, out of its left side; his RIGHT is
         overruled while it lasts - vx pinned at 0 or below, or a held RIGHT
         at the same 116 would cancel the carry and park him there anyway.
         A bay with no foes asks and is told no, with no box ever built. */
      if (diveBlocked(diveSpans([], true), player.x)) {
        player.vx = Math.min(player.vx, 0);
        player.x = Math.max(X_MIN, player.x - MOVE_SPD * dt);
      }
      if (chance(dt * 30)) {
        particles.push({ x: player.x - 8, y: gu - 1,
                         vx: -speed * 0.4 + rand(-20, 0), vy: rand(-30, -5),
                         life: 0.3, g: 200, col: FX.groundHi });
      }
      /* BOTH EDGES OFF plankSpan() AND NOT OFF ob.w - see its comment: the
         caps stick out 4px each side, and a threshold two pixels short of
         them brought him up inside the lower one. The two tests have to
         agree on where the plank ends, so they ask the same question. */
      var span = plankSpan(diveOb);
      var overPlank = player.x + hr > span.lo && player.x - hr < span.hi;
      var past = player.x - hr >= span.hi + 2;
      /* AND THE GUARD MAY NOT PUT HIM DOWN UNDER A PLANK. He steers while
         he is under - the sideways nudge at the top of this function is
         still his - and MOVE_SPD 116 is the whole of the scroll: holding
         LEFT, the plank closes on him at `speed - 116`, which is nothing at
         all against the Whiteboard's speedStart of 116, about 3px/s once
         that ramp has had three seconds, and NEGATIVE against the Coop's 104
         until he is pinned at X_MIN. So a pass entered with the face still
         ahead of him outlasts these three seconds with the plank over him,
         and that is not a rare frame: replayed at 1/60 over every entry in
         the lane, holding LEFT from player.x 264 or further right did it on
         the Whiteboard and from 226 on the slower Coop.

         Falling out of here in that state is not a late surface, it is a
         death on this very frame. collide()'s own gate is `diving > 0` and
         it is already false by the time it runs, the two lines above are
         holding him at FLOOR - 4, and FLOOR - 4 + hitR() is 249 against a
         FLOOR of 242 - the ground kill, which is the whole reason breach()
         comes up at FLOOR - bodyR() and 240 instead. breach() would refuse
         to surface him into the column anyway, since its own test is this
         same overPlank, so inside the span there was no exit at all.

         While a plank is over him the guard therefore WAITS. Renewed to its
         full length and not to `dt`, because game.js clamps a frame delta
         that is zero or negative to exactly 0, and `diving = 0` fails the
         test above next frame and drops him out exactly as before. It cannot
         wait forever: the plank is scrolling, and a culled one sits at
         ob.x < -104, where `span.hi` is under -66 and overPlank would need
         him at player.x < -55, 87px below X_MIN. This is the guard deferred
         for the one case it was never meant to catch, not the guard
         disarmed - the two real exits above are untouched. */
      if (!overPlank && (past || diving <= 0)) breach();
      else if (diving <= 0) diving = DIVE_MAX;
      return;
    }

    /* gravity, integrated so a flap always reaches the same height. The
       clamp bounds him toward HIS OWN down. For everyone without `helium`
       it is the old
       Math.min(vy + g * dt, maxFall()) to the float, because nothing they do
       reaches the lower bound: the fastest anyone rises is Koa off a flap
       taken at the 545 cap, -338 - (545 - 420) * 0.8 = -438, against a floor
       of -545 (the ground save's -250 and Billy's -277 against his -425 are
       the next two). For a helium doodad it is the same cap on his drift
       toward the lid, without which a reversed gravity would never be
       clamped at all. At the cap with dt at its 1/30 clamp the first line
       moves him 545 / 30 + 0.5 * 1180 / 900 = 18.167 + 0.656 = 18.8px a
       frame, not 18.2: that is the step every thin-hitbox argument on the
       roster has to be measured against. */
    /* AND THE ARRIVAL HOLD, which is these two lines and nothing else. For
       half a second after a warp the integrator is suspended, so a doodad
       set down in the middle of an unfamiliar room is not already falling
       through it while the player works out where they are. It ends early on
       the first flap - flap() zeroes it - and it is SHOWN while it runs, by
       the ring below, because a game that quietly stops obeying gravity has
       to say so. From rest at mid-room the fall to the kill line is 0.41s,
       so this is 0.9s of thumb time at the outside and never a free ride.
       vy is already 0 here: enterWarp() set it, and nothing writes it during
       the hold except a flap, which ends the hold in the same frame. */
    var g = grav();
    if (warpHold > 0) {
      warpHold -= dt;
      /* A RING OF CHALK DUST THAT THINS AND COLLAPSES as the hold runs out:
         two specks a frame, one of them only in the last quarter second, so
         the tell gets quieter rather than stopping dead. Born on the ring
         and moving inward, which is the shape of something gathering. The
         wave's set-down borrows the hold, and its ring is spray. */
      for (var h = 0; h < (warpHold < 0.25 ? 1 : 2); h++) {
        var ha = rand(0, TAU), hc = Math.cos(ha), hs = Math.sin(ha);
        particles.push({ x: player.x + hc * 20, y: player.y + hs * 20,
                         vx: -hc * 30, vy: -hs * 30,
                         life: 0.2, g: 0, col: surfOut > 0 ? RINSE_HI : FX.motesHi });
      }
    } else if (squalling()) {
      /* THE HOLD: no gravity. Wanted vy is -rise, 0 or +rise off the held UP/DOWN
         (both held = 0, as LEFT+RIGHT is), reached by approach() at `accel` - the
         sideways nudge's shape, so a steer starts and stops the way the thumb
         already knows. 150 px/s and 1100 px/s^2: planks come every 0.51 s at
         speedMax 178 x 2.0 and the gap centre moves at most gapDrift 60 between
         them, so 76 px of reach clears the worst case by 16; full speed in 0.14 s
         and 10 px to stop, inside the 28 px a 78 px gap leaves a 22 px hitbox.
         Tested AFTER warpHold, so a hot doodad set down by a warp still gets
         the half-second ring first.
         What it does NOT change, on purpose: the floor and a killing lid still
         kill (collide() reads y, not gravity - he is steered into them, not
         pulled, so it is his death); the Backyard's rafters still clamp him,
         and their -0.18 bounce is eaten by approach() inside 0.03 s; a ground
         save's -250 runs down to the hold in 0.23 s, a 28 px rise; a bop's
         -243 in 0.22 s, and he can only bop by holding DOWN onto a head,
         which is the ability working. */
      var sq = doodad.squall, lift = 0;
      if (Input.down('up')) lift -= 1;
      if (Input.down('down')) lift += 1;
      player.vy = approach(player.vy, lift * sq.rise, sq.accel * dt);
      player.y += player.vy * dt;
      /* wings up while he climbs, so the hold reads as flying and not as hanging */
      if (lift < 0) player.flapTimer = Math.max(player.flapTimer, 0.05);
      /* and water is water: a jet carries a doodad in the hold as it
         carries anyone, after his own steering (THE ROOM'S PUSH) */
      jetPush(dt);
    } else {
      player.y += player.vy * dt + 0.5 * g * dt * dt;
      /* E1's two riders on the clamp. THE CAP IS ON THE FALL: a bay that
         scales the max fall down (water, 0.30) must not also cap the flap
         that climbs out of it - a 0.72 flap is 243 px/s against a scaled
         cap of 163 - so the bound AGAINST his own down stays the unscaled
         one. And the DRAG, per second, after gravity. Without phys both
         bounds are maxFall() and the drag is 0: the old line. */
      var mf = maxFall(), pv = physK('vmax', 1), mr = pv < 1 ? (pv > 0 ? mf / pv : MAX_FALL) : mf;
      var dnI = down();
      player.vy = clamp(player.vy + g * dt, dnI > 0 ? -mr : -mf, dnI > 0 ? mf : mr);
      var dg = physK('drag', 0);
      if (dg > 0) player.vy *= Math.max(0, 1 - dg * dt);
      /* THE ROOM'S PUSH, after gravity and the flap: see jetPush */
      jetPush(dt);
    }
    player.flapTimer -= dt;
    if (player.spring > 0) player.spring = Math.max(0, player.spring - dt * 4);
    /* which way up he is drawn (E1): a quarter of a second to turn over.
       Never moves off 1 unless a bay has turned gravity. */
    if (flipK !== 1 || ledger.phys) flipK = approach(flipK, physK('g', 1) < 0 ? -1 : 1, dt * 8);

    var br = bodyR();
    var dnE = down(), lidTrot = false;

    /* The lid. In the Backyard the rafters are solid but survivable; in the
       Living Room they end the run, and the two paths share exactly one
       thing - the doodad is stopped either way.

       The WALL is still here under CEIL_KILLS even though the death is in
       collide(), because during a save's grace hurt() returns false, and a
       doodad flapping under a ceiling with nothing holding it in would
       simply leave through the top of the screen. It stops at the HITBOX
       radius rather than the drawn one: the floor kills at the hitbox, and
       the two edges of the room have no business using different numbers -
       so both use the forgiving one. `hr` is the one hoisted to the top of
       this function for the dive branch; it was declared here. */
    /* E3, THE RING (2026-11-13), for the Hallway (5-3): with art.WRAP the
       floor and the lid neither kill nor stop. A centre past either edge
       by one hit radius comes in at the other with its speed kept, and
       prevY goes with it so the bop's "from above" never sees a 240px
       fall. Nothing below this is true in such a room - there is no lid
       to bump, no bedding to trot on, no water to go under - so the trot
       and the dive are refused for the bay (!WRAP) and the ground test in
       collide() is too.
       AND E1'S OTHER FLOOR: for a doodad who trots, the bedding is
       whichever edge gravity points at. In a turned room that is the lid,
       and he stands on it exactly as he stands on the floor - at the
       radius he is drawn at, which clears a killing lid's line the way it
       clears the floor's - while the floor, now over his head, is as
       deadly to him as it is to anyone. */
    if (WRAP) {
      ceilHit = false;
      if (player.y > FLOOR + HIT_R) { player.y -= RING; prevY -= RING; }
      else if (player.y < CEIL - HIT_R) { player.y += RING; prevY += RING; }
    } else if (doodad.trot && dnE < 0 && player.y - br < CEIL) {
      lidTrot = true;
      ceilHit = false;
      var landedUp = trotting <= 0;
      player.y = CEIL + br;
      if (player.vy < 0) {
        if (landedUp && player.vy < -140) { Audio3.play('thud'); Screen.shake(1.8, 0.12); }
        player.vy = 0;
      }
      trotting += dt;
    } else if (CEIL_KILLS) {
      ceilHit = player.y - hr < CEIL;
      if (ceilHit) {
        player.y = CEIL + hr;
        if (player.vy < 0) player.vy = 0;
      }
    } else if (player.y - br < CEIL) {
      player.y = CEIL + br;
      if (player.vy < 0) player.vy *= -0.18;
    }

    /* and for a doodad that can trot, so is the bedding. Done here rather
       than in collide() so the floor simply stops him the way the rafters
       do: by the time collide() looks he is already standing on it, and
       its ground check cannot fire. Planks and floor spikes still can.
       Both of these stand him at the radius he is DRAWN at: stood at the
       constant while shrivelled he would hover a clear five pixels above
       the bedding, with his feet in mid air. */
    /* E10: AND THE BEDDING MAY HAVE A SHAPE. `gnd` is the ground under him
       this frame - FLOOR itself for every bay without art.groundAt, so the
       three lines below are the three lines they were. With it there are
       two more things to say, and both are only ever reached with the hook:

       A WALL IS NOT GROUND. If his feet were more than TROT_STEP below this
       top when the last frame ended, he did not come down onto it and he
       did not walk up it - it arrived at him sideways - and the trot does
       not lift him through a cliff: he is left where he is, inside it, and
       collide()'s floor test a moment from now is the death anybody takes
       for flying into the heap's face. Asked of where his feet WERE and
       not of how deep he is now, because a doodad coming down at the 545
       cap is 18px into flat ground on the frame he lands and that is a
       landing.

       AND HE WALKS DOWN A RAMP. With his feet on it a frame ago and the
       ground now a step or less beneath them, he is put on it rather than
       left to fall to it - or every pixel of a down-slope is a little
       drop, a `trotting = 0`, a thud and a fresh cloud of dust. Not while
       he is rising (a flap leaves the ground as it always did). */
    var gnd = ground(), gShape = !!art.groundAt;
    /* (and never during a save's grace: the life that was just spent on
       this wall stands him on top of it instead of leaving him in it) */
    var wall = gShape && invuln <= 0 && feetY > gnd + TROT_STEP;
    if (gShape && doodad.trot && !WRAP && dnE > 0 && trotting > 0 && player.vy >= 0 &&
        player.y + br <= gnd && gnd - (player.y + br) <= TROT_STEP) {
      player.y = gnd - br + 0.001;
    }
    if (doodad.trot && !WRAP && dnE > 0 && player.y + br > gnd && !wall) {
      var landed = trotting <= 0;
      player.y = gnd - br;
      if (player.vy > 0) {
        if (landed && player.vy > 140) { Audio3.play('thud'); Screen.shake(1.8, 0.12); }
        player.vy = 0;
      }
      trotting += dt;
      /* he is heavy and the bedding knows it */
      if (chance(dt * (landed ? 40 : 16))) {
        particles.push({ x: player.x + rand(-6, 2), y: gnd - 1,
                         vx: rand(-70, -20) - speed * 0.25, vy: rand(-48, -8),
                         life: rand(0.2, 0.5), g: 260,
                         col: chance(0.5) ? FX.ground : FX.groundHi });
      }
    } else if (trotting > 0 && !lidTrot) {
      trotting = 0;
    }

    /* AND BESIDE A PLANK THE FLOOR IS WATER, for the one doodad it is water
       for. Here rather than in collide() for the trot's reason: by the time
       collide() looks he is already under, and its ground check cannot fire.

       The test is THE KILL TEST'S OWN LINE - `player.y + hr >= FLOOR` - so
       the dive is only ever an alternative to a death he was already taking.
       Away from a plank, or where something is actually standing in the
       water, nothing is written here and the ground kills him like anyone.

       AND IT IS AN ENTRY, which is why the sound, the shake and the ten
       specks are unconditional: the only states that reach it are a doodad
       who has never dived and one whose pass is over, because `diving <= 0`
       with `diveOb` still set cannot happen. The under-branch either keeps
       the timer above zero or breaches, breach() nulls `diveOb`, and die()
       clears both. That is worth knowing because it was once false: the
       guard could expire with a plank still over him, and this block then
       re-armed the same pass and played the dive a second time, and a third
       three seconds later. The fix is up there, where the question belongs,
       and not a `dp !== diveOb` here - a test here would answer a renewal
       with a refusal, and a refused dive at the floor is a death. */
    if (doodad.dive && !WRAP && diving <= 0 && player.y + hr >= gnd) {
      var dp = divePlank();
      if (dp) {
        diving = DIVE_MAX; diveOb = dp;
        player.y = gnd - 4; player.vy = 0; player.spring = 0;
        Audio3.play('dive');
        Screen.shake(1.2, 0.1);
        for (var sp = 0; sp < 10; sp++) {
          particles.push({ x: player.x + rand(-8, 8), y: gnd - 1,
                           vx: rand(-60, 40) - speed * 0.3, vy: rand(-120, -40),
                           life: rand(0.3, 0.7), g: 320,
                           col: chance(0.5) ? FX.ground : FX.groundHi });
        }
      }
    }

    /* E7, A FLOOR THAT GIVES (2026-11-13), for the Bed (7-3). A bay that
       publishes art.FLOOR_BOUNCE(vy, run) is asked, on the kill test's own
       line and so only ever instead of a death, what the floor does with
       him: a NUMBER is his new vy (negative is up) and he is put back on
       the line; anything else is the ordinary death, which collide()
       takes a moment from now exactly as it always has. The speed he
       arrived at is left in run.ledger.landed for the bay's dent and its
       sound - the bay reads it and clears it. Here and not in collide()
       for the trot's reason: by the time collide() looks he is off the
       line. Below the trot and the dive on purpose, so Maximus STANDS on
       a bed and Teef still goes under beside a plank. A hair above the
       line, not on it: collide() tests `>=`. */
    if (art.FLOOR_BOUNCE && !WRAP && diving <= 0 && player.y + hr >= gnd) {
      var fb = art.FLOOR_BOUNCE(player.vy, run);
      if (typeof fb === 'number' && fb === fb) {
        ledger.landed = Math.abs(player.vy);
        player.y = gnd - hr - 0.01;
        player.vy = fb;
        player.spring = 0;
      }
    }

    /* E10: where his feet ended this frame, for the next one's wall test.
       Written for everyone and read only under art.groundAt. */
    feetY = player.y + br;

    /* tilt follows the arc, in HIS frame - v is his speed toward his own
       floor - so a doodad dropping noses down and one thrown up noses up,
       and for a helium doodad the same two sentences hold with the room
       turned over: shoved down by a flap he noses down, drifting up at the
       cap he noses up to the same 1.05 everyone else plummets at. It is a
       rotation and never a flip; his feet stay under him at every speed.
       Except with his feet down, where it is a stand. */
    var dn = down(), v = player.vy * dn;
    var target = (v < 0 ? -0.36 : clamp(v / (maxFall() || 1) * 1.25, -0.36, 1.05)) * dn;
    if (trotting > 0) target = 0.06 * dn;
    /* THE THROW'S LEAN: into the move by up to 0.3 rad at his full sideways
       speed - nose down going right, nose up going left. Off vx, so it eases
       in and out with the nudge and is nothing at all while he is still. */
    if (doodad.fling) target += clamp(player.vx / (MOVE_SPD * doodad.fling), -1, 1) * 0.3;
    /* leaning into the wind: nose into the room at -0.2 and a touch more as he
       climbs or dives, in his own frame; the hold is a flight, not a hang */
    if (squalling()) target = -0.2 + clamp(player.vy / doodad.squall.rise, -1, 1) * 0.3;
    player.angle = damp(player.angle, target, 0.0008, dt);
  }

  function die(cause) {
    if (state !== 'play' || invuln > 0) return;
    /* first, while the back he was on is still where it was */
    loseRider();
    /* and the crew scatters: nothing was taken, but there is nobody left
       to bring it to */
    if (escort && escort.phase !== 'off') disperse();
    state = 'dying';
    /* he tumbles out of the ice - read while state was still 'play' would
       not matter, shatterIce does not ask */
    shatterIce(false);
    spicy = 0;                 /* the run is over; let the coop cool off */
    hotChain = 0;
    realHot = false; realSpin = false;
    surf = null;
    /* and the spin lets go: the tumble is player.spin's, and whirlAngle
       only finishes the turn it is on (see update) */
    whirl = 0;
    /* and a squall's ▲▼ pads go with the heat. syncTouch() only runs in the
       play branch, so a Joe killed mid-hold kept them drawn through the whole
       tumble; now he tumbles under the same ◀ ▶ as everyone else. For a doodad
       that was not squalling the mode is already 'play' and nothing writes. */
    syncTouch();
    /* and he is never under the floor on the way out. This is unreachable
       while diving - collide() returns on its first line, and the ground
       test is in there - but it is cleared anyway, because the dying branch
       integrates a tumble and drawChars would still be clipping him to the
       waterline: the player would watch an empty room while the results
       screen waited on a doodad falling somewhere nobody can see. */
    diving = 0; diveOb = null;
    /* and the spring goes with it. It is decayed in updatePlayer, which the
       dying and dead branches never reach - so a doodad killed on the frame
       after a rebound kept his 22% stretch for the whole tumble and the
       whole results screen behind it, frozen mid-squash. The stretch is a
       flourish on a flap; a death is not a flap. */
    player.spring = 0;
    /* and the room stands straight back up. The buzz may finish out - it is
       noise over a death that is already noisy - but a roll may not: the
       tumble and then the score panel would play out on a tilt, and the
       one frame it costs to snap upright lands inside this death's own
       flash and its shake of 5. */
    Screen.rollStop();
    flash = 0.09;
    /* Which way the body goes. Everything else in the game throws the
       doodad UP and lets it tumble back down; a head-bump cannot, because
       there is nowhere up to go - so it drops instead, and falls the whole
       height of the room to land(). Positive, not zero: a doodad that
       merely stops dead under the moulding reads as the game freezing. */
    player.vy = cause === 'ceiling' ? 60 : (cause === 'ground' ? -95 : -170);
    player.spin = rand(3.2, 5.4) * (chance(0.5) ? -1 : 1);
    Audio3.play('hit');
    Screen.shake(5, 0.4);
    for (var i = 0; i < 14; i++) {
      particles.push({ x: player.x + rand(-8, 8), y: player.y + rand(-8, 8),
                       vx: rand(-70, 40), vy: rand(-90, 20), life: rand(0.4, 1),
                       col: chance(0.5) ? doodad.accent : doodad.accentLight, g: 320 });
    }
    if (cause === 'drop') splatter(player.x, player.y, false, 10);
  }

  function land() {
    state = 'dead';
    Input.setTouchMode('menu');
    deadTimer = 0;
    var gd = ground();                    /* E10: he lands on the heap, not in it */
    player.y = gd - bodyR();
    Audio3.play('thud');
    Screen.shake(3, 0.3);
    for (var i = 0; i < 16; i++) {
      particles.push({ x: player.x + rand(-10, 10), y: gd - 2,
                       vx: rand(-60, 60), vy: rand(-110, -30), life: rand(0.4, 1.1),
                       col: chance(0.5) ? FX.ground : FX.groundHi, g: 420 });
    }
    pbNew = Scores.recordRun(roomRef, level, doodad.id, score);
    rank = Scores.rankFor(roomRef, level, score);
    entryPending = rank >= 0;
    if (entryPending) { initials = Scores.lastInitials().split(''); cursor = 0; }
  }

  /* ------------------------------------------------------- unlocking

     Doodads open up at a score, and the moment is worth having: the run
     is still going, so it lands mid-flight rather than being read off a
     results screen. Banked here rather than at the end of the run - you
     reached it, whatever happens next. A doubled score can step straight
     over a threshold, so this asks what the jump crossed, not what it
     landed on.                                                        */
  /* `opened` is a list of { kind, it } now, because a score can open a
     whole ROOM as well as a bay - 20 in the Construction Zone is the price
     of the Living Room - and rooms come first in the list so the bigger
     news is announced first. The results screen's own list stays what it
     always was: levels only, because 'LEVEL UNLOCKED' at the end of a run
     is a line about a card you can go and press. */
  function checkUnlocks() {
    var opened = Levels.noteScore(roomRef, level, score);
    for (var n = 0; n < opened.length; n++) {
      if (opened[n].kind === 'level' && wonLevels.indexOf(opened[n].it) < 0) {
        wonLevels.push(opened[n].it);
      }
    }
    if (opened.length && !Doodads.masterKey()) {
      for (var z = 0; z < opened.length; z++) announce(opened[z].kind, opened[z].it);
      /* A ROOM opening gets its own fanfare, and it takes precedence when a
         single score opens a room and a bay together - which is exactly what
         the Construction Zone's twentieth point does, since it is the key to
         both THE LIVING ROOM and the room's first bay. The bigger news wins
         the one slot there is.

         It is keyed on the KIND and not on which room it is: noteScore
         already reports a room opening separately, and its threshold test
         (crossed, not landed on) means this fires once ever. The day a
         second room is gated it will sound for that one too, which is
         right - this is the sound of a door, not the sound of one door. */
      var roomOpened = false;
      for (z = 0; z < opened.length; z++) if (opened[z].kind === 'room') roomOpened = true;
      Audio3.play(roomOpened ? 'room' : 'unlock');
      Screen.shake(2.5, 0.3);
      for (var q = 0; q < 26; q++) {
        var ang = rand(0, TAU), spd = rand(40, 160);
        particles.push({ x: player.x, y: player.y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 40,
                         life: rand(0.5, 1.2), g: -50,
                         col: chance(0.5) ? UI.C.gold : '#fff3d0' });
      }
    }
    var won = Doodads.noteScore(score);
    /* The score is still banked above either way - it is the honest
       record, and it is what the roster falls back on if the passkey is
       ever switched off. But there is nothing to announce when the
       passkey has already opened everything. */
    /* This used to be `if (!won.length || Doodads.masterKey()) return;` and
       it had to become a block, because an early return is a fine way to end
       a function and a trap for whatever is added below it later: on every
       run where no doodad comes open - which is nearly every run - the badge
       check underneath would never have run at all, and HATCHLING would have
       arrived only on the plank that happened to also open a stall. */
    if (won.length && !Doodads.masterKey()) {
      for (var i = 0; i < won.length; i++) { unlocked.push(won[i]); announce('doodad', won[i]); }
      Audio3.play('unlock');
      Screen.shake(2.5, 0.3);
      for (var k = 0; k < 30; k++) {
        var a = rand(0, TAU), sp = rand(40, 170);
        particles.push({ x: player.x, y: player.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                         life: rand(0.5, 1.2), g: -50,
                         col: chance(0.45) ? UI.C.gold : (chance(0.5) ? won[0].accentLight : '#fff3d0') });
      }
    }
    /* THE SCORE-GATED BADGES, ON THE PLANK THAT PAID FOR THEM.

       Everything above here has just written the honest record down -
       Levels.noteScore banked the reach that opens a room, Doodads.noteScore
       banked the best score the roster prices its stalls against - and all
       four of HATCHLING, PULLET, POULTRY CATCHER and VOYAGER are read back
       out of exactly that state. So the cheapest correct place to look is
       immediately after it was written, which also happens to be the place
       the player is looking: mid-flight, one plank after the one that did it,
       rather than on a results screen three seconds later.

       check() takes no argument because it is not told what changed; it
       re-reads all twelve rows, and that is on purpose. This function runs
       once per point, so twelve comparisons against values the roster keeps
       cached in module scope is the whole cost, and in exchange no caller
       anywhere has to know which achievements a score could possibly move.
       An achievement already banked never comes back out of check() again,
       so calling it on every point announces nothing twice. */
    bank(Achievements.check());
  }

  /* --------------------------------------------------- score chasing */

  /* the lowest score on the table that this run has not yet beaten */
  function nextTarget() {
    for (var i = board.length - 1; i >= 0; i--) if (board[i].score >= score) return board[i];
    return null;
  }

  function checkPassed() {
    var next = nextTarget();
    if (target && next !== target) {
      passedName = target.name;
      passedTimer = 1.4;
      Audio3.play('chirp');
    }
    target = next;
  }

  /* ----------------------------------------------------- name entry */

  var CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';

  function beginEntry() {
    entryPending = false;
    state = 'entry';
    Input.setTextMode(true);
    /* the touch mode stays 'menu' - no pads, no rest zone. The controls are
       the plates and pads this screen draws for itself, so a tap that lands
       on none of them does nothing rather than saving a name nobody chose. */
    Audio3.play(rank === 0 ? 'start' : 'select');
  }

  function updateEntry() {
    /* the tapped column becomes the cursor's column FIRST, so the ▲ and ▼
       a finger just pressed - which arrive below as nav('up')/nav('down'),
       exactly as the arrow keys do - act on the letter they sit under */
    var tg = Input.tapped();
    if (tg && tg.i !== undefined) cursor = tg.i;
    var keys = Input.typed();
    if (keys.length) {
      for (var i = 0; i < keys.length; i++) {
        if (keys[i] === '\b') { cursor = Math.max(0, cursor - 1); Audio3.play('back'); }
        else { initials[cursor] = keys[i]; cursor = Math.min(2, cursor + 1); Audio3.play('move'); }
      }
      return;
    }
    var at = CHARSET.indexOf(initials[cursor]);
    if (at < 0) at = 0;
    if (Input.nav('up')) { initials[cursor] = CHARSET.charAt((at + 1) % CHARSET.length); Audio3.play('move'); }
    if (Input.nav('down')) { initials[cursor] = CHARSET.charAt((at + CHARSET.length - 1) % CHARSET.length); Audio3.play('move'); }
    if (Input.nav('left') && cursor > 0) { cursor--; Audio3.play('move'); }
    if (Input.nav('right') && cursor < 2) { cursor++; Audio3.play('move'); }
    /* escape saves too - a high score is never thrown away by accident */
    if (Input.hit('confirm') || Input.hit('back')) finishEntry();
  }

  function finishEntry() {
    var name = initials.join('');
    if (!name.trim()) name = 'AAA';
    savedRow = Scores.submit(roomRef, level, name, score, doodad.id);
    /* A run that makes this table goes to everyone's, the moment it has
       its initials; one that misses it cannot make theirs, since every run
       on this table is on theirs too. It is named by when it was saved. */
    var saved = Scores.table(roomRef, level)[savedRow];
    worldNote = saved ? World.sync(roomRef, level, { when: saved.when, time: runTime }) : null;
    Input.setTextMode(false);
    Input.setTouchMode('menu');
    state = 'dead';
    menuIndex = 0;
    Audio3.play('select');
  }

  /* walked backwards, because catching or cooking an egg takes it out
     of the list mid-loop */
  /* E3'S OTHER HALF: THE GHOST (2026-11-13). In a room that is a ring, a
     doodad within 24px of the seam - one hit radius and one drawn radius,
     so from the frame any of him shows at the far edge - is in two places
     at once, and what kills him in either kills him. ghostDy() is where
     the second one is (0 for no second one, and always 0 without
     art.WRAP); collide() runs its one walk a second time with him stood
     there, and puts him back, carrying over whatever a bounce did to him
     in between. Boxes are NOT wrapped: a bay that wants a thing across
     the seam publishes two. drawDoodads draws him at the same offset, so
     the box and the picture cannot disagree. */
  function ghostDy() {
    if (!WRAP) return 0;
    if (player.y > FLOOR + HIT_R - 24) return -RING;
    if (player.y < CEIL - HIT_R + 24) return RING;
    return 0;
  }

  function collide() {
    collideAt();
    var gy = ghostDy();
    if (gy && state === 'play' && warpIn <= 0) {
      player.y += gy; prevY += gy;
      collideAt();
      player.y -= gy; prevY -= gy;
    }
  }

  function collideAt() {
    /* NOTHING ABOVE THE FLOOR CAN REACH HIM WHILE HE IS UNDER IT, including
       this function's own ground test and its ceiling flag. A falling magnet,
       a kernel, a pepper or a lime passes straight over a submerged doodad -
       and nothing is CAUGHT down there either, which is the other half of
       the same rule and the reason this is a return rather than a filter per
       obstacle: under is under. It is also why a dive can never reach hurt()
       and so can never reach save() - the trouble is not in the world he is
       in. See the pace declaration for what the pass costs him instead. */
    if (diving > 0) return;
    var rects = [];
    var hr = hitR();
    for (var i = obstacles.length - 1; i >= 0; i--) {
      var ob = obstacles[i];
      /* a thing its level has retired this frame is not there to be hit;
         moveObstacles takes it out of the list on the next walk */
      if (ob.gone) continue;
      /* a gift a crow is carrying off after its partner's was taken */
      if (ob.away) continue;
      if (ob.type === 'litter') continue;
      if (ob.type === 'drop' && ob.broken > 0) continue;
      if (ob.x > player.x + 46 || ob.x + (ob.w || 40) < player.x - 46) continue;
      rects.length = 0;
      art.rectsFor(ob, rects);
      var hit = false;
      for (var k = 0; k < rects.length && !hit; k++) {
        var r = rects[k];
        hit = circleHitsRect(player.x, player.y, hr, r[0], r[1], r[2], r[3]);
      }
      if (!hit) continue;
      /* A boon is a gift unless it is a HIDER wearing a boon's clothes, and
         that is the single fork the whole ground-hider mechanic costs the
         collision path. The splice runs either way: a hider that has been
         touched is out of the world, found or not, and a met one that somehow
         reached here has nothing left to give. */
      if (ob.type === 'boon') {
        /* A HOLE IN THE FLOOR IS NOT A GIFT EITHER, and it is read ABOVE the
           hider fork for the reason the hider fork is read above the gift:
           the most specific clothes win. Two things make it its own branch
           rather than a third case of the splice below. It DOES NOT SPLICE -
           the funnel stays in the world and goes on being drawn, and
           scrolling, for the whole of the pull, which is what the doodad
           follows down. And it RETURNS, as hurt() does rather than as the
           splice does: the world is about to change under the rects this
           loop is holding, so the loop has no further business. */
        /* the wave rides over a hole: it never takes him down one */
        if (ob.warp) { if (surf) continue; if (!ob.taken) takeWarp(ob); return; }
        if (ob.meet) { if (!ob.met) takeMeet(ob); }
        else takeBoon(ob);
        obstacles.splice(i, 1);
        continue;
      }
      if (ob.type !== 'drop') {
        /* the wave carries him past everything that is not a drop: planks,
           spikes, machines, stoves - and for its tail everything but a
           plank still does not touch him. See "the wave". */
        if (surf || (surfOut > 0 && ob.type !== 'pillar')) continue;
        /* E7: a soft thing never kills - it pushes back, as the spin's
           rule does and through the spin's own code (deflect). Not in the
           grace, for that rule's reason: the grace carries him THROUGH. */
        if (ob.soft) { if (invuln <= 0) deflect(ob, rects, true); continue; }
        /* THE BOP. An obstacle may carry ob.bop, and a rect of it may carry a
           fifth element, [x, y, w, h, 1]: that rect is a thing to be landed
           ON. ONLY A FLAGGED RECT IS A BOP SURFACE, and it is harmless from
           the side - a doodad flying past a face flies past a face.
           FROM ABOVE, IN THE ROOM'S FRAME: last frame's hitbox bottom was at
           or above the struck rect's top and he is moving down the screen.
           The room's frame and not his own on purpose: the thing is standing
           on the floor, and a `helium` doodad would reach its top the only way he
           can, by flapping down onto it. bopCool is the no-double-bop
           window; inside it the surface is simply not there. It is read
           ahead of the ring and of hurt() because it is neither: a bop is
           not a hurt, so it lands during the grace after a save as well. */
        if (ob.bop && r[4]) {
          if (bopCool <= 0 && player.vy > 0 && prevY + hr <= r[1] + 3) { bop(ob, r); continue; }
          /* Side contact with the bop surface hides nothing: the inner loop
             stopped at the first rect that hit, so look on for a LETHAL rect
             of the same thing under him - a head and a body are one object
             and the body still kills. `k` was left one past the rect that
             hit, which is exactly where the search has to start. */
          var lethal = null;
          for (var k2 = k; k2 < rects.length; k2++) {
            var q = rects[k2];
            if (!q[4] && circleHitsRect(player.x, player.y, hr, q[0], q[1], q[2], q[3])) { lethal = q; break; }
          }
          if (!lethal) continue;
          r = lethal;
        }
        /* THE SPIN'S RULE. A pillar, or anything the level has marked
           ob.deflect, is a wall to bounce off while the spin runs rather
           than a thing to die on - see deflect(). Read after the bop,
           which is its own kind of landing, and before the ring and the
           hurt, because it replaces the hurt. Not during the grace: the
           grace carries a doodad THROUGH a plank, and bouncing him about
           inside it would be the one way a gift could fight a save. */
        if (whirl > 0 && invuln <= 0 && (ob.type === 'pillar' || ob.deflect)) {
          deflect(ob, rects);
          continue;
        }
        /* an unflagged rect of a bop object, or any rect of anything else, is
           ordinary from here down: a ring or a hurt */
        /* A hazard that only RINGS. It is read before hurt(), so a level
           can have both kinds of obstacle in the air at once and the engine
           never has to ask which level it is; the grace after a save covers
           this one too, and during it the thing is left standing, because a
           hazard you cannot be hurt by is a hazard you have not met yet.
           Outside the grace it is consumed on contact - one icon, one ring. */
        if (ob.stun) {
          if (invuln > 0) continue;
          stun(ob);
          obstacles.splice(i, 1);
          continue;
        }
        /* POLLOS'S DEED: fried by a stove and walked away from it. Asked
           before hurt(), because it is the spare life about to be spent
           that makes this a save rather than a death - and not in the
           grace, which waves the fire straight through him */
        var fried = ob.stove && lives > 0 && invuln <= 0;
        if (hurt('obstacle')) {
          if (fried && state === 'play' && checkDeed('face-off')) bank(Achievements.check());
          return;
        }
        continue;
      }
      /* Every gift is taken before the heat gets a chance to smash through,
         or a hot run would destroy the very can and lime it is flying into -
         the reward for a good run turned into a way of losing one. */
      if (ob.spicy) { grabSpicy(ob); obstacles.splice(i, 1); continue; }
      if (ob.gold)  { takeGold(ob);  obstacles.splice(i, 1); continue; }
      if (ob.sour)  { grabSour(ob);  obstacles.splice(i, 1); continue; }
      if (ob.whirl) { grabWhirl(ob); obstacles.splice(i, 1); continue; }
      /* ANYTHING STILL HERE IS A PLAIN ONE, and a plain one touching you
         scares off whoever is hiding in the carpet it came out of. This line
         is the whole of "without being hit by the popcorn", and where it sits
         is the rule: below the three gifts, because catching something is not
         being hit by it, and above the smash and the hurt() below, because
         every way of PAYING for a plain drop counts the same - the heat that
         bursts it, the spare life, the grace that waves it straight through
         you, or the death. See spookMeet for the rest of the reasoning. */
      spookMeet();
      if (surf || surfOut > 0) { washDrop(ob); obstacles.splice(i, 1); continue; }
      if (spicy > 0) { smashDrop(ob); if (doodad.pop) popPay(ob); obstacles.splice(i, 1); continue; }
      if (hurt('drop')) return;
    }
    /* E10: the floor is the ground under him - FLOOR, or a heap's top */
    if (!WRAP && player.y + hr >= ground()) hurt('ground');
    /* and the other edge of the room, in the rooms that have one. The flag
       was set by updatePlayer this same frame; it is spent here so that a
       head-bump is one death and not one per frame spent held against the
       moulding. */
    if (ceilHit) { ceilHit = false; hurt('ceiling'); }
  }

  /* ------------------------------------------------------------- THE HOLE

     A WARP IS A GIFT THAT MOVES YOU. The engine knows three things about the
     place it leads to: it is an art module, it arrives on `ob.warp`, and the
     way home is `warp.home`. Everything else down there - the floor, the
     walls, the planks and whoever is swimming about in it - belongs to that
     module, and this scene never learns its name.

     NO LIFE IS SPENT ANYWHERE IN HERE. hurt() is never called and `invuln`
     is never touched at either seam: being swallowed is not being hit.

     Three functions and a timer between them. takeWarp() starts the pull and
     splices nothing. enterWarp() is the cut, called by the pull running out,
     from update() and nowhere else. endWarp() is the way back, called by the
     warpDone flag, from update() and nowhere else - see the comment on that
     flag at the head of this file for why it may never be called from
     inside a walk over `obstacles`. */

  function takeWarp(ob) {
    warpIn = WARP_IN;
    ob.taken = true;          /* the box is gone, and isPowerUp is false */
    ob.gulp = 1;              /* and the art spins its swirl up */
    funnelOb = ob;
    /* player.x, player.y and player.vy are NOT WRITTEN. The pull is a DRAW -
       see drawChars - so there is never a frame on which he has been put
       somewhere the collision path would disagree with, and a pull that was
       somehow interrupted leaves him exactly where he was. */
    Audio3.play('funnel');
    Screen.shake(1.5, 0.3);
  }

  /* The dust going down with him: a ring closing on the throat, half this
     bay's own puff and half THE DESTINATION'S - read off the module sitting
     on the obstacle, which is the only thing in this file that knows where
     the hole goes. Minus `speed` in x because the funnel is still scrolling
     and the dust has to travel with it rather than hang in the air behind. */
  function pullDust() {
    var k = 1 - warpIn / WARP_IN;
    var r = 22 - 16 * k;
    var far = funnelOb.warp && funnelOb.warp.FX ? funnelOb.warp.FX.motesHi : FX.motesHi;
    for (var i = 0; i < 5; i++) {
      var a = rand(0, TAU), ca = Math.cos(a), sa = Math.sin(a);
      /* the throat is on the floor for the Whiteboard's tray; a hole that
         floats (the Land of the Lost's unloaded mass, 2026-11-13) says where
         its throat is with `pullY` */
      var py = typeof funnelOb.pullY === 'number' ? funnelOb.pullY : FLOOR - 10;
      particles.push({ x: funnelOb.x + ca * r, y: py - 4 + sa * r * 0.5,
                       /* 60 tangential and 80 inward, the y of both halved
                          because the ring is drawn as an ellipse */
                       vx: -sa * 60 - ca * 80 - speed,
                       vy: (ca * 60 - sa * 80) * 0.5,
                       life: rand(0.25, 0.45), g: 0,
                       col: chance(0.5) ? FX.puffHi : far });
    }
  }

  function enterWarp(mod) {
    /* EVERY OBSTACLE GOES, all of them. A spike, a drop, a litter scrap and
       a boon all carry art-specific payloads, and the next rectsFor would be
       the wrong module asked about the wrong shape. The marker planks in
       flight go too, and that is not a loss: he is down at the tray and the
       next plank is a second away. `.length = 0` and not a fresh array,
       because inspect() is holding this one. */
    obstacles.length = 0;
    funnelOb = null;
    /* E12: `visit` is which stay of the run this is, 1 for the first - on
       the warp for the engine and on `run.warpVisit` for the two modules,
       which is how a second stay can open somewhere the first did not */
    warpVisits++;
    warp = { art: mod, home: level.art, need: tune.warpStay || 10, scored: 0, visit: warpVisits };
    /* THE SWAP, and it is `art` and `FX` only. CEIL, FLOOR and CEIL_KILLS
       are held: both ends are the same room, and not re-reading them means a
       mis-authored module cannot move a kill line out from under a doodad
       mid-flight. FX has to be re-bound because the room dust and the speed
       streaks read it live; particles already in the air keep the colour
       they were born with and expire inside a second, which is right - they
       are the old room's dust, and it went with him. */
    art = mod;
    FX = art.FX;
    player.y = (CEIL + FLOOR) / 2;
    player.vy = 0; player.vx = 0; player.angle = 0;
    player.flapTimer = 0; player.spring = 0;      /* x untouched */
    warpHold = WARP_HOLD;
    /* The first plank of the stay stands at x 540 - 2.4s away at speedMax,
       3.7s at speedStart - which is long enough for the arrival to be over
       before it arrives. `lastGapY` is CARRIED on purpose: the gap ladder
       goes on climbing from where it had got to, so the stay is the same
       level at the same difficulty in a different room. `scroll`, `runTime`
       and difficulty() are all carried for the same reason. */
    spawnCursor = VW + 60;
    warnLines = null; hazardWarn = 0; warpHint = false; dropHold = 0;
    warpFlash = 0.18;
    /* the seams speak in the destination's voice when it has one (the
       Chalkboard's is the clap of chalk, and the default) */
    warpTint = mod.WARP_FLASH || '#e9efe4';
    Audio3.play(mod.WARP_CRY_IN || 'chalk');
    Screen.shake(2.5, 0.25);
    /* AND WHOEVER IS DOWN THERE, through the same three-way split the plank
       hider has: THE ROSTER says who is behind this level, THE ART says how
       he is built, and the engine sets `meet` after the maker returns so the
       module never learns whose hiding place it just made. There is no
       arrival sentence of the engine's own: there is no stay without
       somebody to catch, so his is the only one there is to say. */
    var who = Doodads.chaseable(level.id);
    if (who && art.makeMeet) {
      var m = admit(art.makeMeet(VW + 48, run));
      m.meet = who;
    }
    var w = who && art.WARN && art.WARN.chase;
    if (w) { warnLines = w; hazardWarn = 2.4; }
  }

  function endWarp() {
    /* the room he is leaving, read BEFORE the swap puts this bay's own
       pigment back: the burst is made of the place that is going away */
    var dust = FX.motesHi;
    var outCry = art.WARP_CRY_OUT || 'erase';
    warpTint = art.WARP_FLASH || '#e9efe4';
    for (var i = obstacles.length - 1; i >= 0; i--) {
      var ob = obstacles[i];
      /* THE PLANKS STAY, and that is the whole of why this reads as a
         teleport and not as a crash. Both makePillar's produce the same
         fields, so this bay's drawPillar and rectsFor take the departing
         room's planks as their own on the very next frame: nothing on screen
         moves a pixel, it simply changes medium under the player. */
      if (ob.type === 'pillar') continue;
      /* and if he was still out there when the planks ran out, he GOT AWAY.
         The spook's caption, built the same way for the same reasons -
         measured, clamped, anchored above him - and Doodads.noteMeet is NOT
         called, so the save never learns his name and the next hole offers
         him again. He got away, he was not lost. */
      if (ob.meet && !ob.met && fledPop <= 0) {
        var who = ob.meet;
        fledName = who.name + ' GOT AWAY';
        var half = Math.min(VW / 2, Math.ceil(Font.measure(fledName, 1) / 2) + 2);
        fledX = clamp(meetAtX(ob), half, VW - half);
        fledY = Math.max(CEIL + 6, meetAtY(ob) - 22);
        fledPop = 0.9;
      }
      obstacles.splice(i, 1);
    }
    art = warp.home;
    FX = art.FX;
    warp = null;
    warpOut = 0;
    /* E12, THE HOLE AGAIN (2026-11-21), for the Land of the Lost: "I would
       like the Hum to be accessible more than once, but don't overdo it."
       Two tune keys and both absent everywhere else, so the Whiteboard's
       one hole a run and the dice it rolls are what they were:

         warpAgain  planks after the way back before the next way in
         warpMax    stays a run, 1 if it is not said

       The next hole is rolled HERE, the moment he is back, exactly as the
       first was rolled in start(): once, on the same warpSpan, so it is a
       place in the run and not a per-plank lottery. planksUp counts planks
       SPAWNED, the stay's included, and is two or three ahead of the one he
       is at, so "30 on" is 30 from the planks already standing in front of
       him. The gate is the one start() asked - an always-open landmark, or
       somebody still down there to chase - and every guard at the spawn
       site is untouched: `!held`, `!warp`, the doubled spacing, dropHold,
       and no escort carried into it. Buster cannot rewind his way back
       in: the funnel was cleared with everything else at the cut, so the
       tape has marked it gone for good. */
    if (tune.warpAgain > 0 && warpVisits < (tune.warpMax || 1) &&
        (tune.warpAlways || Doodads.chaseable(level.id))) {
      warpPlank = planksUp + tune.warpAgain + randInt(0, tune.warpSpan || 0);
    }
    /* The stay's sentence yields to this bay's own. No heads-up is given on
       the return, deliberately: the late phase arms on the next update() if
       `pace` crossed its threshold in the hole, spikesReady() was never
       called during the stay and spawnDrops returned on its first line, so
       all three resume on the first eligible gap - and the magnet sentence
       does not re-fire, because dropArmed latched long ago and the magnets
       never left. */
    warnLines = null; hazardWarn = 0;
    warpFlash = 0.14;
    Audio3.play(outCry);
    Screen.shake(2, 0.2);
    /* player.x, y, vy and angle are UNTOUCHED. Nothing swallowed him this
       time; he is simply somewhere else, in mid-flap, mid-arc. */
    for (var k = 0; k < 30; k++) {
      particles.push({ x: player.x, y: player.y,
                       vx: rand(-90, 90), vy: rand(-110, -20),
                       life: rand(0.4, 0.9), g: 120, col: dust });
    }
  }

  /* --------------------------------------------------------- update */

  function update(dt) {
    t += dt;
    /* a new frame, so the next bank() gets its sound back. t is the scene's
       own clock and is the only thing here that reliably says "later". */
    bankedFrame = -1;

    if (state === 'paused') {
      if (Game.locked()) return;
      /* the only other thing on the panel. Read before the resume lines
         below, because QUIT carries no action of its own and the paused
         mode's rest zone would otherwise resume out from under it. */
      var tg = Input.tapped();
      if (tg && tg.id === 'quit') {
        Audio3.play('back');
        Game.go(LevelSelectScene, { focus: 'level' });
        return;
      }
      if (Input.hit('pause') || Input.hit('confirm')) {
        state = prePause;
        /* 'play', or the hold's pads if he was paused mid-squall: state is
           already back, so squalling() answers for the run being resumed */
        syncTouch();
        Audio3.play('pause');
      }
      if (Input.hit('back')) { Audio3.play('back'); Game.go(LevelSelectScene, { focus: 'level' }); }
      return;
    }

    if (flash > 0) flash -= dt;
    if (spicyFlash > 0) spicyFlash -= dt;
    if (spicyBanner > 0) spicyBanner -= dt;
    if (sourFlash > 0) sourFlash -= dt;
    if (sourBanner > 0) sourBanner -= dt;
    if (whirlFlash > 0) whirlFlash -= dt;
    if (whirlBanner > 0) whirlBanner -= dt;
    if (surfFlash > 0) surfFlash -= dt;
    if (surfBanner > 0) surfBanner -= dt;
    if (surfOut > 0) surfOut -= dt;
    if (momPop > 0) momPop -= dt;
    if (stunFlash > 0) stunFlash -= dt;
    if (stunBanner > 0) stunBanner -= dt;
    if (hazardWarn > 0) hazardWarn -= dt;
    if (bopCool > 0) bopCool -= dt;
    if (unlockBanner > 0) {
      unlockBanner -= dt;
      if (unlockBanner <= 0) {
        bannerQueue.shift();
        if (bannerQueue.length) unlockBanner = BANNER_TIME;
      }
    }
    if (invuln > 0) invuln -= dt;
    if (saveFlash > 0) saveFlash -= dt;
    if (saveBanner > 0) saveBanner -= dt;
    if (boonBanner > 0) boonBanner -= dt;
    if (lifePop > 0) lifePop -= dt;
    if (nervePop > 0) nervePop -= dt;
    if (payNoteT > 0) payNoteT -= dt;
    if (goldPop > 0) goldPop -= dt;
    if (fledPop > 0) fledPop -= dt;
    if (streakPop > 0) streakPop -= dt;
    if (capPop > 0) capPop -= dt;
    if (iceFlash > 0) iceFlash -= dt;
    if (ice && state === 'play') {
      ice.t += dt;
      if (ice.jolt > 0) ice.jolt = Math.max(0, ice.jolt - dt);
    }
    /* the rider runs in every state but pause, as the timers above do: he
       has to finish a tumble the run has already ended */
    if (rider) updateRider(dt);
    /* the escorts too, for the same reason: they have to finish leaving */
    if (escort || ordnanceDue) updateOrdnance(dt);
    if (warpFlash > 0) warpFlash -= dt;
    /* the quiet before the hole. It runs down here with every other timer so
       that pause, the death tumble and the results screen all freeze it,
       which is the rule every one of these obeys. */
    if (dropHold > 0) dropHold -= dt * tempo();
    if (flickCool > 0) {
      flickCool -= dt;
      if (flickCool <= 0) { flickCool = 0; if (state === 'play') flickReady(); }
    }
    /* the heat eases in and out, so nothing about it snaps on or off */
    heat = damp(heat, spicy > 0 ? 1 : 0, 0.0004, dt);
    /* and so does the shrivel - which is also the hitbox, so this has to
       happen before collide() and before anything is drawn */
    shrivel = damp(shrivel, sour > 0 ? 1 : 0, 0.0004, dt);
    /* and the wave's water, for the draw and the streaks */
    surfK = damp(surfK, surf ? 1 : 0, 0.0004, dt);
    /* the spin's aura eases the same way. The turn itself does not: while
       it runs it goes round at WHIRL_RATE, and when it stops it FINISHES
       THE TURN IT IS ON, quickly at first and slowing into upright, so
       the doodad never snaps from forty degrees to none. The closing speed
       is five times what is left of the turn with a floor of 0.9 of a turn
       a second, which lands it inside about a third of a second from
       anywhere. Out here with the other eases so a pause freezes it and a
       death lets it come round under the tumble. */
    twirl = damp(twirl, whirl > 0 ? 1 : 0, 0.0004, dt);
    if (whirl > 0) {
      whirlAngle = (whirlAngle + WHIRL_RATE * dt) % TAU;
    } else if (whirlAngle > 0) {
      whirlAngle += Math.max(TAU * 0.9, (TAU - whirlAngle) * 5) * dt;
      if (whirlAngle >= TAU) whirlAngle = 0;
    }
    updateParticles(dt);
    updateDust(dt);
    updateStreaks(dt);

    /* THE LEVEL'S OWN PRESENTATION CLOCK, in every state but pause - which
       returned above, so a paused frame is a frozen frame here as it is
       everywhere else. stepWorld is the room's step and only ever runs
       during a run; this is for what a level does AROUND a run: a set that
       comes on while GET READY is up, goes off when the doodad comes down,
       and comes on again for RETRY. It may write run.ledger.cry, and
       outside 'play' nothing else would ever read it - drainLedger is a
       play-only call - so the cry is spent here for those states. In
       'play' it is left for drainLedger, a few lines on in this frame, so
       a cry and a warn written on the same frame are still one noise. A
       level without the hook costs one property read. */
    /* not while Buster's tape is playing back: the bay's machinery holds
       still while the level runs backwards and forwards over what it did */
    if (art.stepScreen && !(tape && tape.mode !== 'live')) {
      art.stepScreen(dt, state, run);
      if (state !== 'play' && ledger.cry) { Audio3.play(ledger.cry); ledger.cry = null; }
    }

    if (state === 'ready') {
      readyPulse += dt;
      scroll += speed * 0.34 * dt;
      player.y = (CEIL + FLOOR) / 2 + Math.sin(readyPulse * 2.6) * 7;
      player.angle = Math.sin(readyPulse * 2.6) * 0.06;
      player.flapTimer = Math.sin(readyPulse * 2.6) > 0.55 ? 0.1 : 0;
      if (!Game.locked()) {
        if (Input.hit('up')) {
          state = 'play'; player.vy = 0; flap();
          /* The one hazard in the game that is not spawned and therefore
             cannot arm: the room itself. It is said on the first flap of
             every run rather than once ever, because it is the rule that
             ends runs and a player coming back after a week has forgotten
             it. No 'warn' tone - the attention is already on the screen, the
             doodad has just left the ground, and a chime over GET READY
             ending reads as something having gone wrong. 2.4s is over well
             before the first plank arrives, which is about 3.8s at
             speedStart.

             AND A DOODAD WITH AN abilityWarn TAKES THE SLOT OFF THE ROOM.
             The slot shows one fact, so it shows the bigger one: the lid
             line reminds the player of a rule they have met on every Living
             Room run, where HELIUM's said the input they had had since the
             first run now worked the other way - and "keep him down" WAS the
             lid's warning read from the other side, so the room lost nothing
             by standing behind him. HELIUM used it, for the input working
             the other way; nobody carries one today. The sentence lives on
             the DOODAD and not in art.WARN, so no level has to know the
             ability exists, and it fires on the first flap of every run for
             the lid line's reason: it is the rule that ends runs. SQUALL
             does not want it - its sentence is spoken at the catch, where
             the rule starts (grabSpicy). */
          var w = doodad.abilityWarn || (CEIL_KILLS && art.WARN && art.WARN.ceil);
          if (w && hazardWarn <= 0) { warnLines = w; hazardWarn = 2.4; }
        }
        if (Input.hit('back')) { Audio3.play('back'); Game.go(CharSelectScene, {}); }
        if (Input.hit('pause')) {
          prePause = 'ready'; state = 'paused';
          Input.setTouchMode('paused');
          Audio3.play('pause');
        }
      }
      return;
    }

    if (state === 'play') {
      if (!Game.locked()) {
        if (Input.hit('pause')) {
          prePause = 'play'; state = 'paused';
          /* the run's rule - a tap anywhere flaps - is exactly wrong on a
             pause panel, so paused is its own mode where a tap anywhere
             resumes instead */
          Input.setTouchMode('paused');
          Audio3.play('pause');
          return;
        }
        /* THE ONE INPUT EITHER NEW THING TOUCHES, and neither of them adds a
           gesture to it. Under the floor the flap is a SURFACE - no new
           button, and the move is passive without it. Inside the pull it is
           NOTHING AT ALL: this line sits above where the warp block does its
           own return, and a wingbeat out of a doodad already spiralling down
           a hole reads as the game having lost track of him.
           AND UNDER THE HOLD IT IS SWALLOWED: a tap is a held UP for one
           frame, which the integrator reads; the flap's -338 would punch him
           up 48 px, which is exactly what the hold promises not to do. The
           tap still ends a warp's arrival ring, as flap() would have - the
           thumb taking over is the moment the ring has done its job. */
        if (Input.hit('up') && warpIn <= 0 && !surf) {
          if (diving > 0) breach();
          else if (!squalling()) flap();
          else warpHold = 0;
        }
      }
      /* E6, THIS FRAME'S FLAP (2026-11-13), for the Lectern (6-4), whose
         balls answer every flap. flap() raises flapPending; it is spent
         HERE, after the input block and before anything steps, so
         run.flap is true for every step of exactly one frame - stepDrop,
         stepBoon, stepFoe and stepWorld on the `run` they are about to be
         handed, and the makers and rectsFor on the one built below. The
         run's first flap is taken in 'ready', a frame before this branch
         first runs, and is still pending when it does: it is seen once,
         a frame late, like any other. stepScreen runs above the input
         and so sees the frame before's. A bop and a breach are not flaps. */
      flapNow = flapPending; flapPending = false;
      run.flap = flapNow;
      runTime += dt;
      var d = difficulty();
      if (spicy > 0) {
        spicy -= dt;
        if (spicy <= 0) {
          spicy = 0; Audio3.play('cooldown');
          hotChain = 0; realHot = false;
          /* the hold lets go from REST or from a climb, never from a descent: a vy of
             +150 handed straight to gravity hits the floor 0.2 s sooner than a fall from
             nothing, and the player was told the wind would drop, not that it would
             throw him down */
          if (doodad.squall) player.vy = Math.min(player.vy, 0);
        }
      }
      if (sour > 0) {
        sour -= dt;
        if (sour <= 0) { sour = 0; realSour = false; Audio3.play('cooldown'); }
      }
      if (whirl > 0) {
        whirl -= dt;
        if (whirl <= 0) { whirl = 0; realSpin = false; Audio3.play('cooldown'); }
      }
      /* the ▲▼ pads follow the hold, here and not below the pull's return, so
         they come and go with the heat even while a hole is taking him */
      syncTouch();
      /* The buzz, as a train of short pulses rather than one long shake.
         Screen.shake's amplitude decays as amount * shakeTime / 0.35, so a
         single 1.1-second call STARTS at three times its own amount and
         reads as something breaking; a pulse every 0.36s with a shakeTime
         of 0.36 reads as a vibration motor, which is the thing being
         imitated. Three of them over 1.1s, decaying with what is left of
         the ring: 8, 6 then 4px for an amp of 8.
         And they never swallow each other, although shake() keeps only the
         bigger amount: Screen.updateShake runs at js/game.js:85 and
         scene.update at :110, so by the time the next pulse is asked for
         the last one has already expired and zeroed shakeAmount. */
      if (ringing > 0) {
        ringing -= dt;
        buzzTimer -= dt;
        if (buzzTimer <= 0) {
          buzzTimer = BUZZ;
          Screen.shake(ringAmp * (0.35 / BUZZ) *
                       clamp(0.5 + 0.5 * ringing / stunTime, 0, 1), BUZZ);
        }
      }
      /* THE TEMPO AXIS. `calm` is the fraction of the heat's hurry a doodad
         refuses, so 0.5 turns 1.55 into 1 + 0.55 * 0.5 = 1.275 for him and
         nothing at all for everyone else (calm undefined reads as 0, which
         leaves this expression equal to SPICY_SPEED exactly). It is written
         off the EXCESS over 1 rather than as SPICY_SPEED * calm because the
         thing being halved is the hurry, not the speed - a doodad who halved
         the speed would be flying at 0.78 of normal while hot, which is a
         punishment for catching a reward.
         1.0 was rejected: the heat's entire cost is the speed, so refusing
         all of it would make every hot drop a free double. Half is the number
         at which a hot run is still a faster run. Nothing else about the heat
         moves - the streaks, the wash and the glow all read off `heat`, so it
         still looks exactly as hot as it is; it just does not run as hard.
         `squall.speed` stands in for SPICY_SPEED for the one doodad whose
         heat is a hold: 2.0, because the hurry is the whole of what the heat
         costs him. For the twelve without the field `hurry` IS the constant and
         the expression is unchanged. (Not named `hot`: that is this scene's
         target list, and a `var` here would hide it for all of update().) */
      var hurry = doodad.squall ? doodad.squall.speed : SPICY_SPEED;
      speed = d.speed * (spicy > 0 ? 1 + (hurry - 1) * (1 - (doodad.calm || 0)) : 1);
      /* and on Rocky's wave the room runs at the wave's speed - see "the wave" */
      if (surf) speed = surfSpeed(d.speed, dt);
      /* BUSTER'S TAPE decides, here, whether the world steps at all this
         frame: in playback it is put where the tape says instead, and the
         scroll, the spawners, the steps and the ledger all hold still */
      var playback = false;
      if (tape) { tapeControl(dt); playback = tape.mode !== 'live' && tapePlay(dt) !== 'live'; }
      /* E2: the world's dt. dt * 1 is dt, so for a bay with no pace
         every line below is the line it was. */
      var wdt = dt * tempo();
      if (!playback) {
      scroll += speed * wdt;
      spawnCursor -= speed * wdt;
      moveObstacles(wdt, speed);
      /* THE ROOM'S OWN STEP, for what belongs to a level's world rather
         than to any one thing in it: a humidifier's clock, a cry the
         bottles owe, a mop's pull. Once a frame, after everything has
         moved and before the ledger is read, so whatever it writes there
         - a warn, a cry, a shake, the drift - is drained on this frame and
         not the next. It may READ the list and nothing more, the stepDrop
         contract; per-run state goes in run.ledger, which is the only
         object that is new every run. `run` here is the one built last
         frame, so run.late and run.score are a frame stale, which is the
         staleness every step already accepts. A level without the hook
         costs one property read. */
      if (art.stepWorld) art.stepWorld(dt, obstacles, run);
      }
      /* What the steps asked for while they walked: the born queue let in
         and the ledger read. HERE, straight after the walk and BEFORE the
         pull's return below, so a thing born on the frame the hole takes
         him is still admitted (and then cleared by enterWarp with
         everything else) rather than left in the queue for a world it does
         not belong to. A level that writes neither costs one length test
         and four falsy reads. */
      if (!playback) {
        if (born.length) admitBorn();
        drainLedger();
      }

      /* THE PULL INTO THE HOLE. Everything below this is skipped for its
         0.42s: no late arm, no spawning, no player, no hunger, no collide.
         The world GOES ON SCROLLING, because the lines above this already
         ran - so the funnel slides left with everything else and the doodad,
         which is drawn and not moved, follows a moving target down.

         The two decays are repeated from the foot of this branch because
         this return would otherwise skip them, freezing a score pop and a
         PASSED banner for the length of the pull. */
      if (warpIn > 0) {
        warpIn -= dt;
        pullDust();
        if (scorePop > 0) scorePop -= dt;
        if (passedTimer > 0) passedTimer -= dt;
        if (warpIn <= 0) enterWarp(funnelOb.warp);
        return;
      }
      /* THE WAY BACK, AND THE ONE PLACE IT MAY BE TAKEN. warpDone is raised
         inside moveObstacles' backwards walk, by the last plank's scoring
         block, and warpOut is set inside collide()'s, by the catch that ends
         the stay early. endWarp() splices, so it runs HERE: after both of
         those loops have returned and nobody is holding an index. It is the
         hazard spookMeet documents, with a bigger blast radius - the thing
         being removed is at index 0, admitted before any plank of the stay,
         so splicing it from under the walk would double-step the plank just
         processed and cull by a stale index. */
      if (warpOut > 0) { warpOut -= dt; if (warpOut <= 0) warpDone = true; }
      if (warpDone) { warpDone = false; endWarp(); }

      /* The late phase, armed once and never disarmed. It is read AFTER
         moveObstacles, because that is what banks the plank that just
         crossed the threshold, and BEFORE `run` is built, so the very first
         maker call of the phase already knows. Not during a stay: the
         sentence is about this bay's own hazards, which do not follow the
         player down the hole - it arms on the first update() after the
         return instead, off the `pace` the stay was adding to all along. */
      if (!late && !warp && tune.lateScore !== undefined && pace >= tune.lateScore) {
        late = true;
        var wl = art.WARN && art.WARN.late;
        if (wl && hazardWarn <= 0) { warnLines = wl; hazardWarn = 2.4; Audio3.play('warn'); }
      }
      /* the parked foe sentence, on the first free and uncovered frame -
         see pendingWarn for why it alone is queued */
      if (pendingWarn && hazardWarn <= 0 && unlockBanner <= 0) {
        warnLines = pendingWarn; hazardWarn = 2.4; Audio3.play('warn');
        pendingWarn = null;
      }
      /* THE HEADS-UP FOR THE HOLE, which is a GIFT'S sentence and so yields
         to a hazard's. It is spoken on the first frame the slot is free
         while the hole is still ahead of the player, and DROPPED otherwise:
         a sentence pointing at something already behind you is worse than
         silence. THEY START WHERE YOU FLY arms at pace 16, inside the window
         the hole is rolled in, so the two do collide - and the spikes win,
         because one of them ends runs. */
      if (warpHint && hazardWarn <= 0) {
        if (funnelOb && !funnelOb.taken && funnelOb.x > player.x + 100) {
          var ww = art.WARN && art.WARN.warp;
          if (ww) { warnLines = ww; hazardWarn = 2.4; Audio3.play('funnelHint'); }
        }
        warpHint = false;
      }
      /* `speed`, `px` and `py` are for a hider that has to hold station or
         find the player - see the contract comment on stepBoon. Built after
         the loop, so an art module reads them one frame stale, which is the
         staleness the Deck already accepted.
         `pvy` and `hr` are for a thing that aims at him (where he is
         heading, and how big he is); `under` and `grace` are the two states
         in which nothing may be aimed at him at all - submerged, or inside
         the grace after a save. `ledger` and `born` are the same two
         objects every frame of the run: see their declaration. */
      run = { score: pace, time: runTime, late: late, scroll: scroll,
              speed: speed, px: player.x, py: player.y,
              pvy: player.vy, hr: hitR(), under: diving > 0, grace: invuln > 0 || !!surf || surfOut > 0,
              frozen: ice ? ice.left : 0, hot: spicy > 0,
              /* the spin, seconds of it left (0 when none), for a bay
                 whose pillars change what they are under it - the Coat
                 Rack's coats swallow a doodad but bounce a spinning one
                 (2026-11-13) */
              whirl: whirl,
              /* E1, E2, E3, E6 - read-only, like everything on `run`:
                 `down` is +1 or -1, his down right now (the balloon's
                 sign times the bay's); `pace` echoes ledger.pace as the
                 engine read it; `ring` is the lane's length as a ring
                 (art.WRAP); `flap`, see flapPending. */
              down: down(), pace: tempo(), ring: RING, flap: flapNow,
              /* E12: the stays this run has begun (0 before the first; 1
                 during and after it). Read-only. */
              warpVisit: warpVisits,
              ledger: ledger, born: born };
      if (!playback) {
        spawnAhead();
        spawnDrops(wdt, d);
      }
      /* where he was before he moved, for the bop's "from above" */
      prevY = player.y;
      updatePlayer(dt);
      updateHunger(dt);
      updateNerve();
      updateWatch(dt);
      updateFlick();
      updateRepel(dt);
      updateMeet();
      updateAura(dt);
      collide();
      if (tape && state === 'play') tapeAfter(dt, playback);
      emberTrail(dt);
      sourTrail(dt);
      whirlTrail(dt);
      if (scorePop > 0) scorePop -= dt;
      if (passedTimer > 0) passedTimer -= dt;
      return;
    }

    if (state === 'dying') {
      /* grav() is everyone's here - down() is +1 outside play - so a popped
         balloon falls, reaches the floor, and land() ends the run. That
         guard is the only reason this branch terminates for him. */
      player.vy = Math.min(player.vy + grav() * dt, maxFall());
      player.y += player.vy * dt;
      player.x -= 24 * dt;
      player.angle += player.spin * dt;
      if (player.y + bodyR() >= ground()) land();
      return;
    }

    if (state === 'entry') {
      deadTimer += dt;
      if (!Game.locked()) updateEntry();
      return;
    }

    if (state === 'dead') {
      deadTimer += dt;
      if (deadTimer < 0.45 || Game.locked()) return;
      if (entryPending) { if (deadTimer > 0.7) beginEntry(); return; }
      /* The rows ARE the buttons now. Tapping the word TITLE used to fire
         confirm on whatever the marker happened to be on - usually RETRY -
         so a player could press exactly what they wanted and reliably get
         something else. The row carries a:'confirm', so this only has to
         move the cursor onto it before the confirm line below reads it.

         `row`, not `tg`: the paused branch at the top of this same function
         already declares a `var tg`, and `var` is function-scoped, so the
         two were one variable with two meanings. Harmless while the two
         branches stay mutually exclusive and each assigns before it reads -
         which is exactly the kind of "harmless" that stops being harmless
         the day somebody moves a line. */
      var row = Input.tapped();
      if (row && row.id === 'row') menuIndex = row.i;
      if (Input.nav('up')) { menuIndex = (menuIndex + MENU.length - 1) % MENU.length; Audio3.play('move'); }
      if (Input.nav('down')) { menuIndex = (menuIndex + 1) % MENU.length; Audio3.play('move'); }
      if (Input.hit('confirm')) { Audio3.play('select'); MENU[menuIndex].act(); }
      if (Input.hit('back')) { Audio3.play('back'); Game.go(LevelSelectScene, { focus: 'level' }); }
    }
  }

  /* WHAT THE ENGINE DOES ABOUT A THING THE LEVEL SAYS HAS JUST COME OFF
     SOMETHING. ob.bounced is a flag an art module raises and this clears; the
     particles and the sound stay on this side of the line because no art
     module in this project calls Audio3 or touches the particle list, and
     because the rate limit has to be shared - a carpet of popcorn can land
     fifteen kernels in one frame and fifteen ticks at once is a crack, not a
     tick. And the born queue's cry, for the same reason: admitBorn plays it
     on this side of the line, through cryAt, this function's twin limit.

     Pulled out of moveObstacles because there are two callers now: the
     level's drop step and the level's boon step. They were one block inside
     the drop branch, and the second caller's choices were to duplicate it or
     to drift from it, which is how two kinds of bounce end up sounding
     different for no reason anybody wrote down.

     `ob.y + 3` is the floor-ward edge of the thing for both callers. A drop
     carries its height in ob.y; a hopping boon carries a fixed y and its
     height in ob.dy, and ob.dy is zero at exactly the instant it lands -
     which is the only instant this is ever called for one. */
  function bounced(ob) {
    ob.bounced = false;
    for (var b = 0; b < 2; b++) {
      particles.push({ x: ob.x, y: ob.y + 3,
                       vx: rand(-50, 50) - speed * 0.1, vy: rand(-50, -20),
                       life: rand(0.15, 0.3), g: 300,
                       col: chance(0.5) ? FX.ground : FX.groundHi });
    }
    if (t - bopAt > 0.09) { bopAt = t; Audio3.play('bop'); }
  }

  /* THE LEVEL'S STEP, ON THE DROP'S OWN DICE. Every rand, chance or choose a
     stepDrop makes while it moves this drop comes off the drop's own stream
     (ob.dice - see Dice in js/core.js) rather than off Math.random, so a
     kernel's next bounce was settled the moment it was made, and Pepper's
     copy of it, stepped ahead on the same stream, rolls the same numbers.
     The level never knows: it calls rand() exactly as it always has. */
  function stepOwn(ob, dt, list, r) {
    if (ob.dice === undefined) ob.dice = newDice();
    Dice.ob = ob; Dice.roll = Dice.own;
    try { return art.stepDrop(ob, dt, list, r); }
    finally { Dice.roll = Math.random; Dice.ob = null; }
  }

  function moveObstacles(dt, spd) {
    for (var i = obstacles.length - 1; i >= 0; i--) {
      var ob = obstacles[i];
      /* RETIRED BY ITS LEVEL. A step may not splice, so a thing that has
         finished - flown off the screen, fallen over, been called away - is
         marked ob.gone and taken out HERE, by the walk that owns the list,
         before it is scrolled, stepped or tested again. */
      if (ob.gone) { ob.tapeNatural = true; obstacles.splice(i, 1); continue; }
      /* A GIFT IN A CROW'S TALONS goes where the crow goes and nowhere else:
         no scroll, no fall, no landing, no cull. updateOrdnance puts it under
         its crow every frame and retires it (ob.gone) when the crow leaves. */
      if (ob.held) { ob.age = (ob.age || 0) + dt; continue; }
      /* The one clock an art module may read: seconds since this obstacle
         came into the world (admit() starts it). Per-obstacle rather than
         shared, so a deck of misters is never all in phase, and advanced
         only here - which means pause, dying and the results screen freeze
         every animation along with everything else, and a jet can never be
         waited out behind the scrim. The `|| 0` is for anything that
         reached the list without passing through admit(). */
      ob.age = (ob.age || 0) + dt;
      ob.x -= spd * dt;
      if (ob.type === 'drop') {
        if (ob.broken > 0) {
          ob.broken -= dt;
          if (ob.broken <= 0) { ob.tapeNatural = true; obstacles.splice(i, 1); continue; }
        } else if (art.stepDrop) {
          /* The level moves its own drop. Everything a falling thing does
             in the Backyard is four lines - gravity, position, spin, and
             splat on the ground - and the Couch's popcorn does not splat
             on the ground, it bounces off it. So the level may take the
             four lines over, for ONE drop at a time: the one it is handed.
             It may READ the other obstacles (and ask rectsFor for a
             pillar's boxes) but never splice or write them. The loop walks
             backwards and scrolls each obstacle as it reaches it, so a
             pillar at a lower index is at most one frame - 6px at the worst
             dt the game allows - stale to a drop testing against it; the
             Deck accepted exactly that staleness for its mister clock.
             Returning true lands the drop, which is the ordinary splat -
             or, with ob.pop raised, a burst where it struck (landDrop).
             The fourth argument is `run`, on the stepBoon contract below;
             a step that does not want it simply declares three. */
          if (stepOwn(ob, dt, obstacles, run)) landDrop(ob);
          /* a flag the level sets when its drop has just come off something -
             see bounced() for why the noise is on this side of the line */
          if (ob.bounced) bounced(ob);
        } else {
          ob.vy += art.DROP_GRAV * dt;
          ob.y += ob.vy * dt;
          ob.spin += ob.spinRate * dt;
          if (ob.y >= groundAt(ob.x) - 4) landDrop(ob);
        }
      }
      /* stepDrop's twin, on the same contract and for the same reason: a boon
         has always been a thing that sits still, and the Couch's hider is a
         boon that hops. The level moves the one it is handed, may read the
         list, and may never splice it or write to anything else in it - and it
         raises ob.bounced when its boon has come off the floor, which is the
         same flag with the same meaning as a kernel's. There is no landed()
         counterpart to stepDrop's return value because a boon has nowhere to
         land: a gift stays where it was put and a hopper goes on hopping, so
         the hook is a step and not a step-and-finish. No art module outside
         the Couch publishes this, and a level that does not simply has still
         boons, exactly as before.

         AND THE FOURTH ARGUMENT IS `run`, which is the same object a maker
         gets, with three fields on it that only a STEP has any use for.
         Three sentences, because getting any of them wrong is a boon that
         drifts out of the room:

         THE ENGINE TOOK THE ROOM'S SPEED OFF BEFORE YOU WERE CALLED. The
         `ob.x -= spd * dt` above runs on every obstacle as the walk reaches
         it, so by the time a step sees its boon the boon has already slid
         left this frame. A step that writes nothing holds still in the
         WORLD and travels left on the screen, which is what a gift does.

         SO A HIDER THAT HOLDS STATION ADDS `run.speed` BACK. Work in the
         SCREEN frame and say so: `ob.x += (run.speed + ob.vx) * dt`, where
         a vx of 0 holds station against the player and +130 opens 130px/s on
         him. A bare +-130 in the world frame was slower than the room and
         read as something being left behind.

         `px` AND `py` ARE FOR A HIDER THAT HAS TO FIND THE PLAYER, and they
         are one frame stale by design - `run` is rebuilt after this loop
         returns, which is at most a pixel on the frame it matters. A MAKER
         MAY NOT READ THEM: a maker runs at the right-hand edge of the world
         and the player's position there is an accident of when the spawner
         happened to catch up, so a thing placed off it would be placed
         differently at two framerates. Station-keeping is a step's job.

         The Couch ignores the fourth argument entirely, which is the test
         that this is additive.

         AND TWO THINGS A STEP MAY DO WITHOUT SPLICING. It may push NEW
         obstacles into run.born, which the engine admits after this walk
         returns (admitBorn), and it may set ob.gone to retire the one it was
         handed, which the next walk takes out at its top. Those are the only
         doors in and out of the list a step has; the list itself stays the
         engine's. */
      if (ob.type === 'boon' && art.stepBoon) {
        art.stepBoon(ob, dt, obstacles, run);
        if (ob.bounced) bounced(ob);
      }
      /* stepBoon's twin for a thing that STANDS IN THE BAY AND ACTS
         (ob.foe, made by art.makeFoe), on exactly the contract above: it is
         handed one obstacle, may read the list, writes only that obstacle
         and run.ledger, reaches the list only through run.born and ob.gone,
         and raises ob.bounced if it wants the engine's tick. A level that
         publishes no stepFoe never sets ob.foe and never reaches this line. */
      if (ob.foe && art.stepFoe) {
        art.stepFoe(ob, dt, obstacles, run);
        if (ob.bounced) bounced(ob);
      }
      if (ob.type === 'pillar' && !ob.scored && ob.x + ob.w < player.x) {
        ob.scored = true;
        passedN++;
        /* A PLANK PASSED UNDER PAYS NOTHING AND STILL COUNTS AS DISTANCE,
           which is the one deliberate break in the pace declaration's proof
           and has its own paragraph there. `score` is not written, so
           checkPassed() and checkUnlocks() never run for it - there is
           nothing for either of them to see. `pace` IS, with the heat's
           multiplier on it exactly as a threaded plank has, because a hot
           run has always met its spikes sooner and swimming does not change
           that. updateNerve already writes NO_NERVE that far under a gap, so
           a dive can never be a tight pass either.
           THE COST HAS A SOUND. Everyone else hears two notes here; silence
           would read as a dropped frame rather than as a decision, so a dull
           low note says the plank went by and paid nothing. No scorePop. */
        if (ob.dived) {
          pace += spicy > 0 ? SPICY_MULT : 1;
          Audio3.play('under');
        } else if (typeof ob.pay === 'number' && ob.pay <= 0) {
          /* E4, A PLANK THAT PAYS NOTHING (2026-11-13), for the Coat Rack
             (5-2): `ob.pay = 0` on a plank passed hidden inside its coat.
             The dive's grammar exactly - distance is distance, so `pace`
             takes it with the heat's multiplier and everything below the
             fork still counts the plank (a stay, the ice, Crow's ten,
             Buster's tape) - but `score` is not written, so nothing is
             unlocked and nothing is PASSED, and there is no chime: the
             bay says what happened in its own voice, and in its own words
             if it left some in ob.payNote. */
          pace += spicy > 0 ? SPICY_MULT : 1;
          if (ob.payNote) showPayNote(ob.payNote);
        } else {
          /* a plank the wave carried him past pays as any plank does */
          var base = spicy > 0 ? SPICY_MULT : 1;
          /* a plank threaded close is worth two of itself, and the heat still
             doubles on top of that - nerve and spicy stack, which is exactly
             the run you want to be having */
          var tight = doodad.nerve && ob.skim !== undefined &&
                      ob.skim >= 0 && ob.skim <= doodad.nerve;
          var worth = tight ? base * 2 : base;
          /* `pay` is a flat rate on the plank - HELIUM's hazard pay, no
             owner today: a plank is worth that many of
             itself to him, on top of the heat and on top of a tight pass -
             one more factor on the expression everyone's planks go through,
             not a different expression. It is THE PLANK AND ONLY THE PLANK.
             BOON_BONUS and GOLD_BONUS are not his to double: those are
             handed to him, a plank is threaded, and the plank is the thing
             the helium made hard - the owner's words were "for each
             pillar". Do not "fix" this. For a doodad without the field
             the rate is 1 and worth * 1 is worth, to the integer. `pace`
             takes the undoubled worth; its declaration says why the level
             must never learn his rate. */
          var pay = doodad.pay || 1;
          /* AND THE PLANK'S OWN RATE (E4): `ob.pay`, 1 for every plank
             that does not say, 2 for a wall of the Hum. One more factor
             on the same expression, after the heat and a tight pass, and
             `pace` does not see it for the reason it does not see his. */
          var op = typeof ob.pay === 'number' ? ob.pay : 1;
          score += worth * pay * op;
          pace += worth;
          scorePop = (spicy > 0 || tight) ? 0.42 : 0.32;
          sfx(spicy > 0 ? 'scoreHot' : 'score');
          if (tight) takeNerve(ob, base * pay * op);
          if (ob.payNote) showPayNote(ob.payNote);
          checkPassed();
          checkUnlocks();
        }
        /* THE PLANKS OF A STAY, COUNTED WHICHEVER WAY THEY WERE PASSED -
           outside the fork on purpose, because the stay is a distance and a
           plank swum under is distance travelled. Raising a flag is ALL this
           is allowed to do: endWarp() splices, and this is the inside of a
           backwards walk. update() spends the flag once this loop returns. */
        if (warp && ++warp.scored >= warp.need) warpDone = true;
        /* and the rider's two moments, outside the fork for the stay's
           reason: a pillar passed is a pillar passed. It touches the rider,
           the particles and the banner queue and never this list, so it is
           safe inside the walk - checkUnlocks above does as much. */
        if (tune.rescueAt) checkRescue();
        /* and the ice takes a crack, for the same reason: a pillar passed */
        if (ice) iceCrack();
        /* Pickle's soak counts a pillar passed sour, and the wave counts one
           it carried him past - both a pillar passed, whichever way */
        if (sour > 0 && brine) checkBrine();
        if (surf) surfCrest(ob);
        /* Crow's crew, every tenth pillar - asked for here, sent after the
           walk, because sending them admits two gifts into this list */
        if (doodad.ordnance && passedN % doodad.ordnance.every === 0 && !escort) ordnanceDue = true;
      }
      if (ob.x + (ob.w || 40) < -70) { ob.tapeNatural = true; obstacles.splice(i, 1); }
    }
  }

  function updateParticles(dt) {
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.life -= dt;
      p.vy += (p.g || 0) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0 || p.y > VH) particles.splice(i, 1);
    }
  }

  function updateDust(dt) {
    var drift = (state === 'play' || state === 'ready') ? speed * 0.35 : 0;
    for (var i = 0; i < dust.length; i++) {
      var p = dust[i];
      p.x -= drift * dt;
      p.y += p.vy * dt + Math.sin(t * 1.6 + p.phase) * 5 * dt;
      if (p.x < -2) { p.x = VW + 2; p.y = rand(CEIL, FLOOR); }
      if (p.y < CEIL) p.y = FLOOR - 3;
      if (p.y > FLOOR) p.y = CEIL + 3;
    }
  }

  /* -------------------------------------------------- E9, THE GIFT GLOW

     The owner's first note on rooms 5 to 7, over everything else he wrote
     (2026-11-21): "it is very hard to distinguish power-ups (gifts) from
     regular lethal drops much of the time. Find some way to fix this in a
     non-complex way." The house has had the answer since the Coop - "the
     hot one announces itself from across the coop" - and twenty bays have
     kept to it: A GIFT GLOWS, AND A HAZARD NEVER DOES. Rooms 5 to 7 each
     lit their gifts their own way, some brightly, some hardly, and one or
     two lit their hazards. So in a room whose object says `giftGlow: true`
     (levels.js) the light is the engine's, one look for each KIND, and it
     is the older bays' own (a little stronger - see GLOW_GAIN):

       the heat   the bay's FX.glowCore / glowEdge, 16..22px, and three
                  sparks shaken loose above it (the Coop's, the Fridge's)
       the lime   lime, 15..20px                    (the Fridge's)
       the spin   the house's purple, 16..21px      (the Cabinets')
       the +5     gold, 15..20px, and two sparkles  (the Fridge's patty)

     LIGHT AND NOTHING ELSE: a radial falloff to nothing, no rim, no disc,
     nothing drawn over the gift. It goes down immediately BEFORE the bay's
     own drawDrop, so the gift's picture is on top of it and the bay's
     floor, fog and lights lie over it as they lie over the gift. Cut at
     CEIL like every glow in the house, because light on the far side of a
     lid is light through a wall.

     WHO: a drop that isPowerUp() says is a gift - the same test the hunger
     and the tail read - that a crow has not flown off with (`gone`) and
     that does not say `noGlow`. One still in a crow's talons (`held`) IS
     lit: it is drawn by the bay at its own (x, y) like any other, and in
     the older bays it glows there. `noGlow` is the bay's
     word, read live every frame: a gift that is not in the room yet (a
     tell, a peek over a shelf) or one whose bay lays this same light at a
     place of its own says so, and the engine draws nothing for it. A spare
     life is NOT lit here: every bay draws its own in the jade every spare
     life wears, and always has. A forecast copy is never in the list.

     COST: one gradient a gift a frame, which is what every older bay's own
     drawDrop spends; no dice, no particles, nothing stored on the drop -
     `ob.age` is the clock, the one the engine already keeps for it. The
     sim never hears of any of this: a run with the light and a run without
     are the same run. */
  function glows(ob) {
    return !ob.gone && !ob.noGlow && isPowerUp(ob);
  }

  function glowAt(ctx, x, y, r, core, mid, edge) {
    var top = Math.max(CEIL, y - r);
    if (y + r <= top) return;
    var g = ctx.createRadialGradient(x, y, 1, x, y, r);
    g.addColorStop(0, core);
    g.addColorStop(0.55, mid);
    g.addColorStop(1, edge);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, top, r * 2, y + r - top);
  }

  /* GLOW_GAIN and GLOW_MID are how much of the older bays' light a gift in
     these rooms gets, at its heart and half way out. Measured at 1x on the
     Bathroom's beige tile and the Hallway's greige: at the older numbers
     the +5 and the lime did not show at all - a 14px sprite covers a 13px
     light's whole heart, and pale yellow on a pale wall is light on light.
     The older rooms' own answer to a pale wall was a stronger core and a
     little more reach (the Corner's and the Counter's 15..20), never a new
     shape, and that is all this is. The +5 and the lime also keep a deeper
     amber and a deeper green half way out than the Fridge's, for the same
     walls: seen on real drops in the Bathroom and the Corner, where the
     paler pair still washed out. The falloff still ends at nothing. */
  var GLOW_GAIN = 1.5, GLOW_MID = 1.6;

  function giftGlow(ctx, ob) {
    var x = Math.round(ob.x), y = Math.round(ob.y);
    lightGift(ctx, ob, x, y);
    /* in a ring (art.WRAP) a thing going out through the boards is already
       coming in through the crown, and its light comes with it */
    if (art.WRAP) {
      if (y > FLOOR - 30) lightGift(ctx, ob, x, y - RING);
      else if (y < CEIL + 30) lightGift(ctx, ob, x, y + RING);
    }
  }

  function lightGift(ctx, ob, x, y) {
    var age = ob.age || 0;
    var p = 0.72 + 0.28 * Math.sin(age * (ob.spicy || ob.gold || ob.sour ? 2.6 : 3.1));
    var a = GLOW_GAIN * p, m = GLOW_MID * p, i, k, sy;
    if (ob.spicy) {
      glowAt(ctx, x, y, Math.round(16 + p * 6),
             'rgba(' + FX.glowCore + ',' + Math.min(1, 0.50 * a).toFixed(3) + ')',
             'rgba(' + FX.glowEdge + ',' + (0.24 * m).toFixed(3) + ')', 'rgba(184,77,18,0)');
      for (i = 0; i < 3; i++) {
        k = (age * 0.7 + i * 0.41) % 1;
        sy = y - 9 - Math.round(k * 7);
        if (sy < CEIL) continue;
        ctx.fillStyle = i % 2 ? FX.hotHi : FX.hot;
        ctx.fillRect(x - 4 + Math.round(Math.sin(age * 2 + i) * 4), sy, 1, 1);
      }
    } else if (ob.gold) {
      glowAt(ctx, x, y, Math.round(15 + p * 5),
             'rgba(248,208,96,' + Math.min(1, 0.50 * a).toFixed(3) + ')',
             'rgba(232,164,48,' + (0.28 * m).toFixed(3) + ')', 'rgba(224,160,48,0)');
      for (i = 0; i < 2; i++) {
        k = (age * 0.9 + i * 0.5) % 1;
        sy = y - 8 - Math.round(k * 6);
        if (sy < CEIL) continue;
        ctx.fillStyle = i ? '#fff3c4' : '#f2cf6a';
        ctx.fillRect(x - 6 + i * 12, sy, 1, 1);
      }
    } else if (ob.sour) {
      glowAt(ctx, x, y, Math.round(15 + p * 5),
             'rgba(154,232,112,' + Math.min(1, 0.48 * a).toFixed(3) + ')',
             'rgba(96,196,64,' + (0.27 * m).toFixed(3) + ')', 'rgba(60,140,40,0)');
    } else {
      glowAt(ctx, x, y, Math.round(16 + p * 5),
             'rgba(230,179,255,' + Math.min(1, 0.46 * a).toFixed(3) + ')',
             'rgba(176,97,240,' + (0.22 * m).toFixed(3) + ')', 'rgba(90,42,140,0)');
    }
  }

  /* -------------------------------------------------------- drawing */

  function drawBg(ctx) {
    /* the list and the run ride along for a backdrop that has things IN it
       - a television whose picture carries the power-ups, painted before a
       pillar is laid over them. Every other backdrop declares two
       parameters and never sees the extra two. */
    art.drawBackdrop(ctx, scroll, obstacles, run);
    art.drawCeiling(ctx, scroll);

    var i, ty;
    for (i = 0; i < obstacles.length; i++) {
      ty = obstacles[i].type;
      if (ty === 'pillar' || ty === 'spike') art.drawObstacle(ctx, obstacles[i]);
    }
    /* eggs fall down the front of the coop, in front of the planks */
    /* E9: and in a room whose gifts the engine lights (GIFT_GLOW), the
       light goes down first, behind the gift's own picture */
    for (i = 0; i < obstacles.length; i++) {
      if (obstacles[i].type === 'drop' && !obstacles[i].broken) {
        if (GIFT_GLOW && glows(obstacles[i])) giftGlow(ctx, obstacles[i]);
        art.drawDrop(ctx, obstacles[i]);
      }
    }

    art.drawFloor(ctx, scroll);

    /* and everything that belongs on the bedding goes on top of it */
    for (i = 0; i < obstacles.length; i++) {
      ty = obstacles[i].type;
      if (ty === 'litter' || ty === 'boon') art.drawObstacle(ctx, obstacles[i]);
      else if (ty === 'drop') {
        if (obstacles[i].broken > 0) art.drawDropSplat(ctx, obstacles[i]);
        else art.drawDropSpot(ctx, obstacles[i]);
      }
    }

    /* and the rule the one doodad with it flies by, drawn on the floor it
       is a rule about - after everything standing on that floor, so the
       waterline is the last thing laid over it */
    if (doodad.dive) drawDiveWater(ctx);

    for (var d = 0; d < dust.length; d++) {
      var p = dust[d];
      ctx.fillStyle = p.bright ? FX.motesHi : FX.motes;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
    }
    for (var j = 0; j < particles.length; j++) {
      var q = particles[j];
      ctx.fillStyle = q.col;
      ctx.fillRect(Math.round(q.x), Math.round(q.y), 1, 1);
    }

    /* THE LEVEL'S OVERLAY: the last thing the room layer gets from the
       art, over everything that falls, hops and sparks and under the
       doodad, who is on another canvas. A fog that rolls across the room,
       a machine at the edge of the screen that the crumbs disappear into.
       `run` is the live object, so the overlay reads the same ledger the
       level's steps write. Called on every frame the scene draws - GET
       READY, the run, pause, the tumble and the results - so what it
       shows must hold still when nothing is stepping it. */
    if (art.drawOverlay) art.drawOverlay(ctx, obstacles, run);

    /* PEPPER'S LINES, and only her lines: they belong to the room - under
       her, under the score, over the level's fog and machines as her old
       dashes were, and under the heat's and the lime's tints like anything
       else in it. Her tags and stars are NOT drawn here: see drawFg. */
    if (doodad.watch && state === 'play') drawLines(ctx);

    /* E5: the lights that are ABOUT HIM go with him when a bay hides him
       (hidden); the heat's wash and the wave are the room's and stay */
    var hid = hidden();
    if (heat > 0.02) drawHeat(ctx);
    if (surfK > 0.02) drawSurf(ctx);
    if (shrivel > 0.02 && !hid) drawSourAura(ctx);
    if (twirl > 0.02 && !hid) drawWhirlAura(ctx);
    if (ice && !hid) drawIceGlow(ctx);
    if (auraGlow > 0.02 && state === 'play' && !hid) drawAlphaAura(ctx);

    /* AND THEN THE LEVEL MAY DO SOMETHING TO ALL OF IT. The last word on
       the room layer, after every light the engine laid: a whole-picture
       treatment - a set losing its colour, its vertical hold, its focus -
       that has to land on the pillars and the auras as well as on the
       wall. Before the touch pads (game.js paints those after this
       returns), so the controls are never what goes wrong. `state` comes
       with it because the treatment differs across GET READY, the run and
       the tumble, and nothing else on this side tells a draw which it is
       in. The art resets the shake transform itself if it needs to. */
    if (art.postBg) art.postBg(ctx, run, state);
    /* and Buster's rewind bends the room; drawFg bends the doodad layer by
       exactly the same rows, so nothing is ever drawn away from its box */
    if (tape && tape.fx > 0.02) vhsWarp(ctx);
  }

  /* The spin, in the room: a purple light round the doodad and three
     bright motes riding a ring about him at the angle he has turned to,
     so the turn is legible even on a doodad whose silhouette is nearly
     round - Cookie spinning is otherwise Cookie wobbling. Behind the
     sprite for the lime's reason: light in the room, not a filter. */
  function drawWhirlAura(ctx) {
    if (state !== 'play' && state !== 'dying') return;
    var pulse = 0.75 + 0.25 * Math.sin(t * 10);
    var r = 26 + pulse * 5;
    var g = ctx.createRadialGradient(player.x, player.y, 1, player.x, player.y, r);
    g.addColorStop(0, 'rgba(' + WHIRL_GLOW + ',' + (0.28 * twirl).toFixed(3) + ')');
    g.addColorStop(0.55, 'rgba(' + WHIRL_GLOW_EDGE + ',' + (0.15 * twirl).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + WHIRL_GLOW_EDGE + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(player.x - r, player.y - r, r * 2, r * 2);
    var ga = ctx.globalAlpha, ring = bodyR() + 5;
    ctx.globalAlpha = ga * twirl;
    for (var i = 0; i < 3; i++) {
      var a = whirlAngle + i * TAU / 3;
      var mx = Math.round(player.x + Math.cos(a) * ring), my = Math.round(player.y + Math.sin(a) * ring);
      ctx.fillStyle = WHIRL_HI; ctx.fillRect(mx, my, 2, 2);
      /* and the smear it leaves a few degrees behind it */
      var b = a - 0.35;
      ctx.fillStyle = WHIRL_MID;
      ctx.fillRect(Math.round(player.x + Math.cos(b) * ring), Math.round(player.y + Math.sin(b) * ring), 1, 1);
    }
    ctx.globalAlpha = ga;
  }

  /* SHOWING THE RULE. An ability the player cannot see is not one, so the
     stretch of floor that is water gets a broken waterline along it whenever
     he is low enough for the question to be live - 60px, about a flap and a
     half. Every other mark sits a pixel higher, which is what makes a row of
     3px dashes read as a surface rather than as a dotted line.

     IN FX.groundHi: THE BAY'S OWN GROUND HIGHLIGHT, never the destination's
     chalk and never the doodad's accent, because this ships to all ten bays
     and a mark on a floor has to belong to that floor. And NO MARK WHERE THE
     DIVE IS REFUSED, so the refusal is drawn as well as the permission - but
     asked of diveSpans(), the function divePlank() asks, and NOT of a second
     test of its own. That second test was a bare point against the hazard's
     declared span: 11px narrower than the rule at each end, where the game
     painted water, refused the dive and then charged hurt('ground'), and
     11px wider than the rule where the hazard was a harmless hovering thing
     that was never in the water at all. The gap in the marks is where the
     dive will not be given, hitR() halo and all, which is the only warning
     that rule ever gets. */
  function drawDiveWater(ctx) {
    var shaped = !!art.groundAt;
    if (!shaped && player.y <= FLOOR - 60) return;
    /* ONE walk of the art's boxes for the whole waterline rather than one
       per 6px mark: the marks are about twenty to a plank and rectsFor walks
       a polyline, so the question is asked once a frame and answered from
       the list. */
    var spans = diveSpans([]);
    ctx.fillStyle = FX.groundHi;
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.type !== 'pillar') continue;
      var x0 = ob.x - doodad.dive, x1 = ob.x + ob.w;
      if (x1 < 0 || x0 > VW) continue;
      for (var x = x0, n = 0; x <= x1; x += 6, n++) {
        if (x < -3 || x > VW) continue;
        if (diveBlocked(spans, x)) continue;
        /* E10: on the ground's own line where the ground has a shape */
        ctx.fillRect(Math.round(x), (shaped ? Math.round(groundAt(x)) : FLOOR) - (n % 2 ? 3 : 2), 3, 1);
      }
    }
  }

  /* The lime, in the room: a green light closing in on the doodad, and
     nothing else. No speed lines and no wash over the level, because size
     is the whole of this power-up - and the radius shrinks along with the
     shrivel, so it reads as the doodad being squeezed rather than as a
     second flavour of heat. Drawn behind the sprite for the same reason
     the glow is: light in the room, not a filter over the picture. */
  function drawSourAura(ctx) {
    if (state !== 'play' && state !== 'dying') return;
    var pulse = 0.75 + 0.25 * Math.sin(t * 12);
    var r = 30 - shrivel * 9 + pulse * 4;
    var g = ctx.createRadialGradient(player.x, player.y, 1, player.x, player.y, r);
    g.addColorStop(0, 'rgba(' + SOUR_GLOW + ',' + (0.26 * shrivel).toFixed(3) + ')');
    g.addColorStop(0.55, 'rgba(' + SOUR_GLOW_EDGE + ',' + (0.14 * shrivel).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(' + SOUR_GLOW_EDGE + ',0)');
    ctx.fillStyle = g;
    ctx.fillRect(player.x - r, player.y - r, r * 2, r * 2);
  }

  /* everything the room does while the run is hot: speed lines tearing
     past, a paprika wash over the coop, and a glow around the doodad.
     Drawn on the pixel layer behind the doodad, so it reads as light in
     the room rather than a filter over the picture. */
  function drawHeat(ctx) {
    var pulse = 0.75 + 0.25 * Math.sin(t * 9);
    var a = ctx.globalAlpha;
    /* Blue for the one doodad whose heat is a wind, off his own field; the
       room's FX for everyone, read live. And THE END MADE READABLE: over the
       last second of a squall the wind thins to nothing while the gauge
       blinks, so the player sees the thing holding him up going before it
       goes. `fade` is 1 for everyone else, and their streaks keep their
       0.7 / 0.4 to the bit. */
    var sq = doodad.squall;
    var fade = sq ? clamp(spicy / 1.0, 0, 1) : 1;
    for (var i = 0; i < streaks.length; i++) {
      var s = streaks[i];
      ctx.globalAlpha = sq ? a * heat * fade * (s.bright ? 0.85 : 0.5)
                           : a * heat * (s.bright ? 0.7 : 0.4);
      ctx.fillStyle = sq ? (s.bright ? sq.hi : sq.mid) : (s.bright ? FX.hotHi : FX.hotMid);
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.len, 1);
    }
    ctx.globalAlpha = a;

    var edge = sq ? sq.edge : FX.heatEdge;
    Tint.rect(ctx, 0, CEIL, VW, FLOOR - CEIL, sq ? sq.wash : FX.heat, heat * 2.4);
    Tint.rect(ctx, 0, CEIL, 54, FLOOR - CEIL, edge, heat * 3 * pulse);
    Tint.rect(ctx, VW - 54, CEIL, 54, FLOOR - CEIL, edge, heat * 3 * pulse);

    if (state === 'play') {
      var r = 34 + pulse * 6;
      var core = sq ? sq.glow : FX.glowCore, rim = sq ? sq.glowEdge : FX.glowEdge;
      var g = ctx.createRadialGradient(player.x, player.y, 2, player.x, player.y, r);
      g.addColorStop(0, 'rgba(' + core + ',' + (0.30 * heat).toFixed(3) + ')');
      g.addColorStop(0.5, 'rgba(' + rim + ',' + (0.16 * heat).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + rim + ',0)');
      ctx.fillStyle = g;
      ctx.fillRect(player.x - r, player.y - r, r * 2, r * 2);
    }
  }

  /* THE WAVE, in the room: water lines tearing past, a blue wash with the
     wave coming in off the left edge, and the WAKE - a band of water laid
     along the path he actually flew, so it threads every gap he threaded,
     3 px tall 110 px behind him and swelling to 22 at his back, with a
     running foam crest, a lip curling over him, and a dark line under it
     for the white rooms. After the set-down `surf` is null, so the band
     flattens under him and sinks as surfK eases out: that is the recede. */
  function drawSurf(ctx) {
    var k = surfK, pulse = 0.8 + 0.2 * Math.sin(t * 9), a = ctx.globalAlpha, i, x;
    for (i = 0; i < streaks.length; i++) {
      var s = streaks[i];
      ctx.globalAlpha = a * k * (s.bright ? 0.75 : 0.45);
      ctx.fillStyle = s.bright ? RINSE_HI : RINSE_MID;
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.len, 1);
    }
    ctx.globalAlpha = a;
    Tint.rect(ctx, 0, CEIL, VW, FLOOR - CEIL, RINSE_DEEP, k * 2.0);
    Tint.rect(ctx, 0, CEIL, 54, FLOOR - CEIL, RINSE_MID, k * 2.5 * pulse);
    if (state !== 'play') return;
    var br = bodyR(), x0 = Math.round(player.x) - SURF_WAKE, x1 = Math.round(player.x) + 14;
    var tr = surf ? surf.trail : null;
    for (x = x0; x < x1; x += 2) {
      var u = (x - x0) / (x1 - x0), v = Math.min(1, u / 0.85);
      var h = u < 0.85 ? 3 + 19 * v * v * (3 - 2 * v) : 22 * (1 - (u - 0.85) / 0.15);
      h = Math.max(0, Math.round(h * k + 1.5 * Math.sin(t * 11 + x * 0.09)));
      var base = clamp(Math.round(wakeY(tr, x) + br + 3), CEIL + 2, FLOOR - 1);
      var top = Math.max(CEIL, base - h);
      ctx.globalAlpha = a * k * 0.5;  ctx.fillStyle = RINSE_DEEP; ctx.fillRect(x, top, 2, base - top);
      ctx.globalAlpha = a * k * 0.85; ctx.fillStyle = RINSE_MID;  ctx.fillRect(x, top, 2, 2);
      if (((x >> 1) + Math.floor(t * 14)) % 3) {
        ctx.globalAlpha = a * k * 0.95; ctx.fillStyle = RINSE_HI; ctx.fillRect(x, top - 1, 2, 1);
      }
      ctx.globalAlpha = a * k * 0.35; ctx.fillStyle = RINSE_INK; ctx.fillRect(x, base, 2, 1);
    }
    /* the lip: six 2x2 foam squares arching from the crest's peak, 8 px
       behind him, forward over his back */
    var LIP = [[0, 0], [4, -3], [8, -4], [12, -3], [14, 0], [15, 4]];
    var lx = Math.round(player.x) - 8, ly = Math.round(player.y + br + 3) - 22;
    ctx.globalAlpha = a * k * 0.9; ctx.fillStyle = RINSE_HI;
    for (i = 0; i < LIP.length; i++) ctx.fillRect(lx + LIP[i][0], ly + LIP[i][1], 2, 2);
    ctx.globalAlpha = a;
  }

  /* the path's y at a screen x, off the wake's room-x samples; his own y
     ahead of them and once the wave has let him go */
  function wakeY(tr, x) {
    if (!tr || !tr.length) return player.y;
    var rx = scroll + x;
    if (rx >= tr[tr.length - 1].rx) return player.y;
    if (rx <= tr[0].rx) return tr[0].y;
    for (var i = tr.length - 2; i >= 0; i--) {
      if (rx >= tr[i].rx) {
        var span = tr[i + 1].rx - tr[i].rx;
        return span > 0 ? lerp(tr[i].y, tr[i + 1].y, (rx - tr[i].rx) / span) : tr[i].y;
      }
    }
    return player.y;
  }

  /* The smooth layer, and then whatever the level does to it. A wrapper,
     because drawDoodads below has five ways out and the treatment has to
     land after every one of them: a doodad being pulled down a hole, one
     under the water and one blinking through a grace are all still IN the
     picture the level is treating. Nothing else is different - the level
     sees the canvas at device resolution, with the scale and the shake on
     it (ctx.canvas.width / VW is device pixels per virtual pixel). */
  function drawChars(ctx) {
    drawDoodads(ctx);
    if (art.postChars) art.postChars(ctx, run, state);
  }

  function drawDoodads(ctx) {
    /* THE LEVEL'S ACTORS, on this smooth layer, before anything else and
       before every early return below: the pull, the dive and the grace
       blink are all about the doodad, and an actor that vanished whenever
       he dived or blinked would be the world blinking with him. The art
       leaves the context exactly as it found it (its own save/restore
       around the whole call); the engine does not wrap it. Drawn under the
       hider and the doodad, so the player always passes in front. */
    if (art.drawActors) art.drawActors(ctx, obstacles);

    /* whoever is hiding goes first, so the player passes in front of him */
    drawMeet(ctx);

    /* and a rider who is NOT on the back - up on the lid, hopping down, or
       sitting on the table - is part of the room, so he is drawn here, under
       the player and before every early return below. The two phases that
       are about the back (fall, ride) go on top of the player, further down. */
    if (rider && rider.phase !== 'fall' && rider.phase !== 'ride') drawRider(ctx);
    /* Crow's crew, behind him: they are flying alongside, not in front */
    if (escort) drawEscort(ctx);

    /* E5: the bay has him (hidden) - nothing of his is drawn from here
       down, the rider on his back included. The room's own people above
       this line are not his. */
    if (hidden()) return;

    /* THE PULL INTO THE HOLE IS A DRAW. player.x and player.y are never
       written by it, which is why there is no frame on which he is somewhere
       the collision path would disagree with. He follows the funnel - still
       scrolling left with the rest of the world - spins one and a half turns
       into the throat on a cubed ease, and is one fifth his size at the cut.
       Above everything below it, because none of the rest is about him any
       more: the blink, the heat throb and the rebound stretch all belong to
       a doodad who is still flying. */
    if (warpIn > 0 && funnelOb) {
      var pk = 1 - warpIn / WARP_IN, k = pk * pk * pk, sq = 1 - 0.8 * k;
      Doodads.draw(ctx, doodad.id,
                   lerp(player.x, funnelOb.x, k),
                   lerp(player.y, typeof funnelOb.pullY === 'number' ? funnelOb.pullY : FLOOR - 10, k),
                   bodyR(), player.angle + k * k * TAU * 1.5, pose(false),
                   { squashX: sq, squashY: sq });
      return;
    }

    /* UNDER THE FLOOR, clipped at the waterline - the plank hider's own clip,
       and the fin, the head and the teeth are what is left above it.

       ABOVE THE GRACE BLINK ON PURPOSE. A doodad who takes a save and then
       dives would otherwise show nothing at all above the water for 1.7s,
       and a save puts him near the floor, which is exactly where he dives.
       The blink becomes an alpha here instead: the same information without
       the absence. */
    if (diving > 0) {
      ctx.save();
      ctx.beginPath();
      var gw = ground();                  /* E10: the waterline is the ground's */
      ctx.rect(0, CEIL, VW, gw - CEIL);
      ctx.clip();
      Doodads.draw(ctx, doodad.id, player.x, gw + 5 + Math.sin(t * 7), bodyR(), -0.6, pose(false),
                   invuln > 0 ? { alpha: 0.5 } : undefined);
      /* a rider holds his breath and goes under with him, clipped by the
         same waterline - nobody carries `dive` and a rider at once today,
         but the room does not get to say which doodad flies it */
      if (rider && (rider.phase === 'fall' || rider.phase === 'ride')) drawRider(ctx);
      ctx.restore();
      return;
    }

    /* blink through the grace period, faster as it runs out */
    if (invuln > 0 && Math.floor(invuln * (invuln < 0.6 ? 22 : 12)) % 2 === 0) return;
    /* mouth open while his hunger has hold of something, and only if he
       actually has that frame - Doodads.draw falls back on its own */
    var frame = pose(player.flapTimer > 0);
    if (hungry > 0 && nearestPull > 0.12) frame = 'eat';
    /* a slight throb while it is lit up, as though the heat is getting to it */
    var o = null;
    if (heat > 0.02) {
      var th = 1 + heat * 0.05 * Math.sin(t * 16);
      o = { squashX: 1 / th, squashY: th };
    }
    /* and a faster, shallower one while shrivelled: the heat is a throb, the
       lime is a buzz, and both can be running at once */
    if (shrivel > 0.02) {
      var sh = 1 + shrivel * 0.04 * Math.sin(t * 23);
      if (o) { o.squashX /= sh; o.squashY *= sh; }
      else o = { squashX: 1 / sh, squashY: sh };
    }
    /* and stretched long into the speed while the wave has him */
    if (surfK > 0.02) {
      var sw = 1 + surfK * 0.06;
      if (o) { o.squashX *= sw; o.squashY /= sw; }
      else o = { squashX: sw, squashY: 1 / sw };
    }
    /* and the stretch of a rebound, for the one doodad whose flap can be
       one: a ball leaving the floor is taller than it is wide, and 22% at a
       full spring is enough to be read and not enough to look like a new
       sprite. It composes with the two above the way they compose with each
       other; player.spring is 0 for everybody else, so for them this is a
       comparison and nothing more. */
    if (player.spring > 0.01) {
      var sp = 1 + player.spring * 0.22;
      if (o) { o.squashX /= sp; o.squashY *= sp; }
      else o = { squashX: 1 / sp, squashY: sp };
    }
    /* the drawn size IS the current size - the sprite sits on the smooth
       layer, so any radius costs the same. And the spin is added HERE and
       nowhere else: it is a picture of the power-up, not a fact about the
       doodad, so nothing that integrates or collides him ever sees it.
       Positive is clockwise on a canvas whose y runs down, which is the
       way the owner asked for. */
    /* E1: UPSIDE DOWN IN A TURNED ROOM. flipK runs +1 to -1 and is a
       scale on his height, so a turn of gravity turns him over through
       edge-on in a quarter of a second - a mirror top to bottom, never a
       rotation, so he still faces the way he is going. The tilt needs
       nothing: it was already written in his own frame (updatePlayer).
       Never thinner than a sliver, because a squash of exactly 0 reads as
       "no squash" to Doodads.draw. Only while the run is live: a dead
       doodad tumbles the way the dead always have. */
    if (flipK !== 1 && (state === 'play' || state === 'paused')) {
      var fk = Math.abs(flipK) < 0.08 ? (flipK < 0 ? -0.08 : 0.08) : flipK;
      if (o) o.squashY *= fk;
      else o = { squashX: 1, squashY: fk };
    }
    if (doodad.fling) drawFling(ctx, frame, o);
    Doodads.draw(ctx, doodad.id, player.x, player.y, bodyR(), player.angle + whirlAngle, frame, o);
    /* ON THE BACK, so in front of the body: he is held, and a rider drawn
       behind the carrier at 8px is a pair of eyes and nothing else. Below the
       blink, so he blinks with the doodad who is carrying him. */
    if (rider && (rider.phase === 'fall' || rider.phase === 'ride')) drawRider(ctx);
    /* E3: AND AGAIN AT THE OTHER EDGE OF THE RING, the same picture one
       ring away, on the frames collide() is testing him there (ghostDy).
       The level clips its own lane if it wants the seam hidden. */
    var gy = ghostDy();
    if (gy) {
      ctx.save();
      ctx.translate(0, gy);
      if (doodad.fling) drawFling(ctx, frame, o);
      Doodads.draw(ctx, doodad.id, player.x, player.y, bodyR(), player.angle + whirlAngle, frame, o);
      if (rider && (rider.phase === 'fall' || rider.phase === 'ride')) drawRider(ctx);
      ctx.restore();
    }
  }

  /* E5, HIDDEN (2026-11-13), for the Coat Rack (5-2), where a doodad
     inside a coat is a lump in the quilting and the bay draws the lump.
     run.ledger.hide is a boolean state key: while it is true and the run
     is live, the engine draws nothing of the doodad - not the sprite, not
     the lights round him, not the ice on him, not his rider. Everything
     else is as it was: he still collides, falls, scores and reads on the
     HUD. Not in the death tumble, which the player has to see. */
  function hidden() {
    return !!ledger.hide && (state === 'play' || state === 'paused');
  }

  /* THE THROW, SEEN: three fading copies of him along the way he came,
     shown only for the part of his sideways speed nobody else has - so at
     116 px/s, which anyone can do, there is nothing, and at his full 203
     there is the whole trail. Spaced by his velocity, vertical included, so
     it follows the arc he is actually on. */
  function drawFling(ctx, frame, o) {
    var top = MOVE_SPD * doodad.fling, over = Math.abs(player.vx) - MOVE_SPD;
    if (over <= 0 || top <= MOVE_SPD) return;
    var k = clamp(over / (top - MOVE_SPD), 0, 1);
    for (var i = 3; i >= 1; i--) {
      var g = { alpha: (0.48 - i * 0.12) * k };
      if (o) { g.squashX = o.squashX; g.squashY = o.squashY; }
      Doodads.draw(ctx, doodad.id, player.x - player.vx * 0.028 * i, player.y - player.vy * 0.012 * i,
                   bodyR(), player.angle + whirlAngle, frame, g);
    }
  }

  function drawFg(ctx) {
    hot.length = 0;
    if (tape && tape.fx > 0.02) vhsWarp(Screen.ctxCh);
    /* THE LEVEL'S FRONT, first on this layer: over the doodad and under
       every flash, banner and number the engine puts up. For a level whose
       world has its OWN writing on the glass - a set's channel number and
       volume bars - and for anything that must lie over the doodad himself,
       like snow on a picture he is part of. Under the HUD on purpose: the
       score, the gauges and the warnings are the game talking, and nothing
       a level paints may get in their way. */
    if (ice && !hidden()) drawIce(ctx);
    if (mom && (state === 'play' || state === 'paused')) drawMom(ctx);
    if (art.drawFront) art.drawFront(ctx, run, state);
    if (flash > 0) { ctx.fillStyle = '#f7e6c0'; ctx.fillRect(0, 0, VW, VH); }
    if (iceFlash > 0) {
      var ia = ctx.globalAlpha;
      ctx.globalAlpha = ia * clamp(iceFlash / 0.14, 0, 1) * 0.5;
      ctx.fillStyle = ICE_PALE;
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = ia;
    }
    if (saveFlash > 0) {
      /* a wash, not a white-out: the run carries straight on and the player
         has to keep seeing the pillar they just got let off */
      var sa = ctx.globalAlpha;
      ctx.globalAlpha = sa * clamp(saveFlash / 0.13, 0, 1) * 0.42;
      ctx.fillStyle = '#c9f0dd';
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = sa;
      /* and a brighter rim, so it still lands as an event */
      var rim = clamp(saveFlash / 0.13, 0, 1);
      Tint.rect(ctx, 0, 0, VW, 6, '#c9f0dd', rim * 12);
      Tint.rect(ctx, 0, VH - 6, VW, 6, '#c9f0dd', rim * 12);
      Tint.rect(ctx, 0, 0, 6, VH, '#c9f0dd', rim * 12);
      Tint.rect(ctx, VW - 6, 0, 6, VH, '#c9f0dd', rim * 12);
    }
    /* CHALK CLAPPED OUT OF TWO ERASERS, at both seams of a warp. The save's
       own shape - a wash plus four rim tints - because it is the same kind
       of event: the run carries straight on underneath it and the player has
       to keep seeing the room they have just arrived in. The arrival is
       0.18s and the return 0.14s against the same divisor, so the way back
       is the quieter of the two, which is right: one of them is a surprise
       and the other is a thing the player has been counting down to. */
    if (warpFlash > 0) {
      var wa = ctx.globalAlpha;
      var wk = clamp(warpFlash / 0.18, 0, 1);
      ctx.globalAlpha = wa * wk * 0.55;
      ctx.fillStyle = warpTint;
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = wa;
      Tint.rect(ctx, 0, 0, VW, 6, warpTint, wk * 12);
      Tint.rect(ctx, 0, VH - 6, VW, 6, warpTint, wk * 12);
      Tint.rect(ctx, 0, 0, 6, VH, warpTint, wk * 12);
      Tint.rect(ctx, VW - 6, 0, 6, VH, warpTint, wk * 12);
    }
    if (spicyFlash > 0) {
      var fa = ctx.globalAlpha;
      ctx.globalAlpha = fa * clamp(spicyFlash / 0.14, 0, 1);
      ctx.fillStyle = doodad.squall ? doodad.squall.flash : '#ffd08a';
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = fa;
    }
    if (sourFlash > 0) {
      var qa = ctx.globalAlpha;
      ctx.globalAlpha = qa * clamp(sourFlash / 0.14, 0, 1);
      ctx.fillStyle = SOUR_HI;
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = qa;
    }
    if (whirlFlash > 0) {
      var wfa = ctx.globalAlpha;
      ctx.globalAlpha = wfa * clamp(whirlFlash / 0.14, 0, 1) * 0.8;
      ctx.fillStyle = WHIRL_HI;
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = wfa;
    }
    if (surfFlash > 0) {
      var sfa = ctx.globalAlpha;
      ctx.globalAlpha = sfa * clamp(surfFlash / 0.14, 0, 1) * 0.7;
      ctx.fillStyle = RINSE_HI;
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = sfa;
    }
    if (stunFlash > 0) {
      /* shorter and paler than the other three: this is a jolt, not an
         event, and the run is carrying straight on underneath it */
      var ra = ctx.globalAlpha;
      ctx.globalAlpha = ra * clamp(stunFlash / 0.08, 0, 1) * 0.6;
      ctx.fillStyle = '#ffe9e4';
      ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = ra;
    }

    /* score */
    if (state !== 'dead') {
      /* `spiced`, not `hot`: `hot` is this scene's target list and `var` is
         function-scoped, so a local of that name in here would hide it */
      var spiced = spicy > 0;
      /* and a squall's hot score in his blues, off the field; the wave's in
         its water */
      var sqs = doodad.squall, surfing = !!surf;
      var s = scorePop > 0 ? 4 : 3;
      UI.heading(ctx, String(score), VW / 2, 34 - (scorePop > 0 ? 3 : 0), s, {
        colour: surfing ? (scorePop > 0 ? RINSE_HI : RINSE_MID)
              : spiced ? (scorePop > 0 ? (sqs ? sqs.inkPop : '#ffe9bd') : (sqs ? sqs.ink : '#ffb45c'))
                       : (scorePop > 0 ? '#fff3d0' : UI.C.ink),
        outline: surfing ? RINSE_INK : spiced ? (sqs ? sqs.outline : '#5c1a08') : UI.C.shadow,
        wave: (spiced || surfing) ? t * 9 : undefined, waveAmp: 1
      });
      /* THE CHASE LINE'S SLOT, WHICH A STAY BORROWS. There is no table to
         chase down there - the place the hole leads to is not a level, has no
         scores and no card - so the slot shows the one number that is true
         instead. A PASSED banner still wins it: that is news about the table
         this run IS on, and it is gone in under two seconds. */
      var cy = 34 + s * 7 + 4;
      if (warp && passedTimer <= 0) drawStay(ctx, cy);
      else if (rider && rider.phase === 'ride' && passedTimer <= 0) drawCarry(ctx, cy);
      else if (ice && passedTimer <= 0) drawIceLine(ctx, cy);
      else drawChase(ctx, cy);
      drawLives(ctx);
      drawSpicy(ctx);
      drawSour(ctx);
      drawWhirl(ctx);
      drawSurfHud(ctx);
      if (stunBanner > 0) drawStun(ctx);
      if (nervePop > 0) drawNerve(ctx);
      if (payNoteT > 0 && payNote) drawPayNote(ctx);
      if (goldPop > 0) drawGold(ctx);
      /* not an `else`: the frame a hider is scared off is very often the frame
         a kernel was caught or burst, so both captions can be up at once -
         which is why they have their own clamped points and never share one */
      if (fledPop > 0) drawFled(ctx);
      if (streakPop > 0) drawStreak(ctx);
      if (capPop > 0) drawCap(ctx);
      if (tape && tape.fx > 0.02 && state === 'play') drawTape(ctx);
      if (boonBanner > 0 || saveBanner > 0) drawSaveBanner(ctx);
      if (unlockBanner > 0) drawUnlockBanner(ctx);
      else if (hazardWarn > 0) drawHazardWarning(ctx);

      /* PEPPER'S TAGS AND STARS, only while she is flying, and the very
         last thing on the glass. They used to go on the room layer, after
         the level's overlay so no fog could hide them - and then the score
         was painted over them up here. The big digits and the chase line
         under them stand in the middle of the lid band, which is exactly
         where a thing just let go of is, and the thing just let go of is
         the one her `!` gives the most warning of: a quarter of the frames
         with a tag on the Coop had it under the digits, and up to a fifth
         of the lid's stars on the Counter, the Bar and the Fridge. So they
         are here, over the score, the gauges, the banners, a level's own
         front (the set's snow) and the doodads themselves, where nothing
         can cover them. This is the same 480x270 pixel canvas as the room,
         so the one-pixel glyphs stay crisp; and they are small, so a
         number with a `!` across a corner of it still reads. */
      if (doodad.watch && state === 'play') drawWatch(ctx);
    }

    if (state === 'ready') drawReady(ctx);
    if (state === 'paused') drawPause(ctx);
    if ((state === 'dead' || state === 'entry') && deadTimer > 0.28) drawGameOver(ctx);
  }

  /* The spare lives, as little succulents in the top left corner - clear of
     the score (centred, y 31..62), the chase line and the SPICY gauge. */
  function drawLives(ctx) {
    if (lives <= 0 && lifePop <= 0) return;
    for (var i = 0; i < lives; i++) {
      var x = 9 + i * 13, y = 9;
      var pop = (lifePop > 0 && i === lives - 1) ? Math.round(Math.sin(lifePop / 0.45 * Math.PI) * 2) : 0;
      y -= pop;
      ctx.fillStyle = UI.C.shadow;
      ctx.fillRect(x - 1, y + 1, 10, 9);
      ctx.fillStyle = LIFE_LEAF;
      ctx.fillRect(x + 1, y + 3, 6, 3); ctx.fillRect(x + 2, y + 2, 4, 1);
      ctx.fillStyle = LIFE_PALE;
      ctx.fillRect(x + 3, y + 1, 2, 2); ctx.fillRect(x + 2, y + 3, 2, 1);
      ctx.fillStyle = LIFE_TIP;
      ctx.fillRect(x, y + 4, 1, 1); ctx.fillRect(x + 7, y + 4, 1, 1);
      ctx.fillStyle = '#b76a44';
      ctx.fillRect(x + 1, y + 6, 6, 3);
      ctx.fillStyle = '#d99a6a';
      ctx.fillRect(x + 1, y + 6, 6, 1);
      ctx.fillStyle = UI.C.shadow;
      ctx.fillRect(x + 1, y + 9, 6, 1);
    }
  }

  /* and the bay's caption for a plank's own pay (E4, showPayNote) */
  function drawPayNote(ctx) {
    if (state === 'entry') return;
    var k = clamp(payNoteT / 0.9, 0, 1);
    var ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * (k > 0.4 ? 1 : k / 0.4);
    UI.text(ctx, payNote, payNoteX, payNoteY - (1 - k) * 15,
            { align: 'center', colour: UI.C.ink, shadow: UI.C.shadow });
    ctx.globalAlpha = ga;
  }

  /* the shout for a plank taken close enough to count, thrown where she
     took it rather than into the middle of the screen */
  function drawNerve(ctx) {
    if (state === 'entry') return;
    var k = clamp(nervePop / 0.5, 0, 1);
    var ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * (k > 0.6 ? 1 : k / 0.6);
    UI.text(ctx, 'NERVE +' + nerveGain, nerveX, nerveY - (1 - k) * 15,
            { align: 'center', colour: doodad.accentLight, shadow: UI.C.shadow });
    ctx.globalAlpha = ga;
  }

  /* and the shout for a can caught, thrown the same way and for the same
     reason: where it happened, not into the contested middle of the screen */
  function drawGold(ctx) {
    if (state === 'entry') return;
    var k = clamp(goldPop / 0.6, 0, 1);
    var ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * (k > 0.6 ? 1 : k / 0.6);
    /* the level's own word for it, in the score's gold either way: the
       colour is what says "+5", the word is only what says what it was */
    UI.text(ctx, (goldName || 'GOLD') + ' +' + GOLD_BONUS, goldX, goldY - (1 - k) * 15,
            { align: 'center', colour: UI.C.gold, shadow: UI.C.shadow });
    ctx.globalAlpha = ga;
  }

  /* And the one shout in the game that is BAD NEWS thrown where it happened:
     the hider who has just been scared out of the carpet by a kernel. Same
     fade curve and same rise as the gold's, because it is the same kind of
     event - but in UI.C.ink and not in gold, deliberately. Gold means reward
     everywhere else in this file; a caption in gold over something you just
     lost would read as a prize for half a second, which is the half second
     the player is using to work out what went wrong.
     0.9 seconds rather than the gold's 0.6: it lands in the middle of a
     kernel hit, which has its own shake and its own SAVED! or splat, and the
     line explaining why the koala vanished has to still be there when the
     eye gets back to the spot it vanished from. */
  function drawFled(ctx) {
    if (state === 'entry') return;
    var k = clamp(fledPop / 0.9, 0, 1);
    var ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * (k > 0.6 ? 1 : k / 0.6);
    UI.text(ctx, fledName, fledX, fledY - (1 - k) * 15,
            { align: 'center', colour: UI.C.ink, shadow: UI.C.shadow });
    ctx.globalAlpha = ga;
  }

  /* and the streak's count, the gold shout's shape in the heat's own colours:
     it is progress toward something, not a reward yet */
  function drawStreak(ctx) {
    if (state === 'entry') return;
    var k = clamp(streakPop / 0.6, 0, 1);
    var ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * (k > 0.6 ? 1 : k / 0.6);
    UI.text(ctx, streakText, streakX, streakY - (1 - k) * 15,
            { align: 'center', colour: '#ffb45c', shadow: UI.C.shadow });
    ctx.globalAlpha = ga;
  }

  /* the shout when a succulent is taken, and when one is spent */
  function drawSaveBanner(ctx) {
    if (state === 'entry') return;
    var ga = ctx.globalAlpha;
    if (saveBanner > 0) {
      ctx.globalAlpha = ga * clamp(saveBanner / 0.6, 0, 1);
      /* a bailout is a save paid in points, so it takes the save's slot
         under its own words and in the minus's red */
      UI.heading(ctx, bailNote ? 'BAILED OUT' : 'SAVED!', VW / 2, 112 - (1.5 - saveBanner) * 9, 3,
                 bailNote ? { colour: '#ffd0c8', outline: '#5c1208', wave: t * 11, waveAmp: 1.4 }
                          : { colour: LIFE_PALE, outline: '#123a30', wave: t * 11, waveAmp: 1.4 });
      UI.text(ctx, bailNote ? 'MINUS ' + bailNote + '. BACK TO WORK.'
                            : (spentPotted ? 'ONE ' + boonName + ' SPENT' : 'ONE LIFE SPENT'),
              VW / 2, 140 - (1.5 - saveBanner) * 9,
              { align: 'center', colour: bailNote ? BAIL_INK : LIFE_LEAF, shadow: UI.C.shadow });
    } else if (boonBanner > 0) {
      ctx.globalAlpha = ga * clamp(boonBanner / 0.6, 0, 1);
      UI.heading(ctx, boonBonus ? '+' + BOON_BONUS : 'EXTRA LIFE', VW / 2,
                 112 - (1.4 - boonBanner) * 9, boonBonus ? 3 : 2,
                 { colour: LIFE_PALE, outline: '#123a30' });
      UI.text(ctx, boonBonus ? 'NO ROOM FOR IT' : boonName, VW / 2,
              136 - (1.4 - boonBanner) * 9,
              { align: 'center', colour: LIFE_LEAF, shadow: UI.C.shadow });
    }
    ctx.globalAlpha = ga;
  }

  /* the heat gauge under the score, and the shout when one is caught */
  function drawSpicy(ctx) {
    if (state === 'entry') return;
    /* a squall names itself and wears its own colours, all off the field;
       for everyone else every literal below is the one it always was */
    var sq = doodad.squall;
    if (spicyBanner > 0) {
      var a = ctx.globalAlpha;
      /* it rises as it fades, but never far enough to reach the gauge.
         it thins out early too: this is the point in a run where the
         coop speeds up, and a solid caption would hide the next plank */
      var lift = (1.1 - spicyBanner) * 11;
      ctx.globalAlpha = a * clamp(spicyBanner / 0.6, 0, 1);
      UI.heading(ctx, sq ? sq.shout : 'SPICY!', VW / 2, 112 - lift, 3,
                 { colour: sq ? sq.ink : '#ffb45c', outline: sq ? sq.outline : '#5c1a08',
                   wave: t * 11, waveAmp: 1.4 });
      UI.text(ctx, sq ? sq.sub : 'DOUBLE POINTS', VW / 2, 138 - lift,
              { align: 'center', colour: sq ? sq.mid : '#ff8a3c', shadow: UI.C.shadow });
      ctx.globalAlpha = a;
    }

    if (heat < 0.02) return;
    /* the last stretch blinks, so running out is never a surprise - and for
       a squall that is the warning gravity is coming back, with the wind
       thinning out under it in drawHeat over the final second */
    if (spicy > 0 && spicy < 1.8 && Math.floor(t * 8) % 2 === 0) return;
    /* The lime may be up too, and it no longer changes a word of this: the
       caption stands beside its own bar now, so each power-up names itself
       on its own row and neither has to know the other is there. */
    /* spicyTime(), not SPICY_TIME: the bar has to be a fraction of what THIS
       doodad's heat actually lasts, or a doodad who carries it longer watches
       a full bar sit still for the extra seconds and then drain */
    drawGauge(ctx, clamp(spicy / spicyTime(), 0, 1), heat, sq ? sq.gauge : SPICY_GAUGE,
              (sq ? sq.label : 'SPICY') + '  X' + SPICY_MULT, spicySlot);
  }

  /* The gauge body, shared by the heat and the lime: panel, three fill rows,
     a bright tip and a label beside it. `y` defaults to 80, which is the
     slot both used to share - and the old comment here said that a level
     wanting the pair at once should give the second one y 92 rather than
     stand it down. THE WHITEBOARD grows both, so there are rows now and
     each caller passes its own: spicySlot, sourSlot and - since THE
     CEILING sheds the heat and the spin together - whirlSlot, each
     claimed at the moment of the catch by freeSlot() and held until the
     power-up dies. A row worked out per frame from what else was live
     meant a bar that moved while it was counting down. */
  var SPICY_GAUGE = { panel: '#2a1008', edge: '#6b2a12', base: '#c8452a',
                      mid: '#f0722c', top: '#ffd08a', label: '#ff8a3c' };
  var SOUR_GAUGE  = { panel: '#10240a', edge: '#2d5c1c', base: '#3f7a2a',
                      mid: '#6fb838', top: '#d6ff7a', label: '#8fd44a' };

  function drawGauge(ctx, k, alpha, cols, label, y) {
    var w = 104, x = Math.round((VW - w) / 2);
    if (y === undefined) y = 80;
    var fill = Math.max(0, Math.round((w - 2) * k));
    var ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * clamp(alpha, 0, 1);
    UI.panel(ctx, x - 1, y - 1, w + 2, 8, { fill: cols.panel, edge: cols.edge });
    ctx.fillStyle = cols.base; ctx.fillRect(x + 1, y + 1, fill, 4);
    ctx.fillStyle = cols.mid;  ctx.fillRect(x + 1, y + 1, fill, 3);
    ctx.fillStyle = cols.top;  ctx.fillRect(x + 1, y + 1, fill, 1);
    ctx.fillStyle = '#fff3d0'; ctx.fillRect(x + 1, y + 1, Math.min(fill, 2), 4);
    /* THE CAPTION STANDS BESIDE ITS BAR, NOT UNDER IT, BECAUSE UNDER IT IS
       NOT FREE. Two things wanted the rows beneath the gauges. A caption at
       y + 11 is 7 rows tall, so two stacked bars could not both carry one -
       the upper caption landed exactly where the lower panel goes - and
       the pair worked around that by sharing a single line written by the
       LOWER bar. But the lower bar has no clear air under it either:
       SPICY!, SOUR! and RING RING! all shout at 112 and rise 11 rows as
       they fade, and a scale-3 heading with a 3px outline and a 3px wave
       owns rows 94..133 for the whole 1.1 seconds it is up. The pair's one
       caption sat at 103..109, dead inside it, and was mush exactly when
       the player looked at it; even the single bar's caption at 91 was
       grazed by the outline.
       Beside the bar nothing is contested. The panel is 104 wide and
       centred, so x 0..186 at gauge height is empty on every level and in
       every HUD state - the lives are at y 9, the score and the chase line
       stop at 73. Right-aligned at the panel's edge and on the bar's own
       rows, which means each bar names itself, two of them read as two
       labelled rows, there is no order to get wrong, and a caption never
       moves while its power-up is counting down. */
    if (label) {
      UI.text(ctx, label, x - 5, y,
              { align: 'right', colour: cols.label, shadow: UI.C.shadow });
    }
    ctx.globalAlpha = ga;
  }

  /* the lime's gauge and shout, the heat's twin in every respect but one:
     it says what it took away rather than what it gave */
  function drawSour(ctx) {
    if (state === 'entry') return;
    if (sourBanner > 0) {
      var a = ctx.globalAlpha;
      var lift = (1.1 - sourBanner) * 11;
      ctx.globalAlpha = a * clamp(sourBanner / 0.6, 0, 1);
      UI.heading(ctx, 'SOUR!', VW / 2, 112 - lift, 3,
                 { colour: SOUR_HI, outline: SOUR_DARK, wave: t * 11, waveAmp: 1.4 });
      UI.text(ctx, 'SMALLER HITBOX', VW / 2, 138 - lift,
              { align: 'center', colour: SOUR_MID, shadow: UI.C.shadow });
      ctx.globalAlpha = a;
    }

    if (shrivel < 0.02) return;
    if (sour > 0 && sour < 1.8 && Math.floor(t * 8) % 2 === 0) return;
    /* It no longer stands down for the heat, it takes the other row: a
       level that sheds both - the Whiteboard does - wants to be able to
       see both running out. The row was `both ? 92 : 80`, worked out
       afresh every frame, so the bar and its caption jumped 12px the
       instant the heat's alpha fell under 0.02 and left the lime looking
       like a glitch. It now stands wherever it was standing when it was
       caught, and only grabSour moves it. */
    /* sourTime(), for the reason drawSpicy's gauge gives */
    drawGauge(ctx, clamp(sour / sourTime(), 0, 1), shrivel, SOUR_GAUGE,
              'SOUR  SMALL', sourSlot);
  }

  /* the spin's gauge and shout. SPIN! and what it buys in the slot SPICY!
     and SOUR! use, and the bar in whichever row was free when it was
     caught (freeSlot), labelled with the two words the player needs: what
     it is and what it does. */
  var WHIRL_GAUGE = { panel: '#1c0f2a', edge: '#4a2a6e', base: '#6a35a8',
                      mid: '#9a58e0', top: WHIRL_HI, label: '#b98cf0' };

  function drawWhirl(ctx) {
    if (state === 'entry') return;
    if (whirlBanner > 0) {
      var a = ctx.globalAlpha;
      var lift = (1.1 - whirlBanner) * 11;
      ctx.globalAlpha = a * clamp(whirlBanner / 0.6, 0, 1);
      UI.heading(ctx, 'SPIN!', VW / 2, 112 - lift, 3,
                 { colour: WHIRL_HI, outline: '#2a1240', wave: t * 13, waveAmp: 1.4 });
      UI.text(ctx, 'BOUNCE OFF PILLARS', VW / 2, 138 - lift,
              { align: 'center', colour: '#c99af2', shadow: UI.C.shadow });
      ctx.globalAlpha = a;
    }
    if (twirl < 0.02) return;
    if (whirl > 0 && whirl < 1.8 && Math.floor(t * 8) % 2 === 0) return;
    drawGauge(ctx, clamp(whirl / whirlTime(), 0, 1), twirl, WHIRL_GAUGE,
              'SPIN  BOUNCE', whirlSlot);
  }

  /* The shout when something rings: the SPICY slot, with the same lift and
     the same fade, because it is the same kind of news - a thing just
     happened to you in the middle of the screen. The level supplies both
     lines, so RING RING! here and whatever the next one of these is
     elsewhere, and the engine never has to know which level it is in. */
  function drawStun(ctx) {
    if (state === 'entry') return;
    var lift = (1.1 - stunBanner) * 11;
    var a = ctx.globalAlpha;
    ctx.globalAlpha = a * clamp(stunBanner / 0.6, 0, 1);
    /* the wave is faster and shallower than SPICY!'s - it is a rattle,
       not a flourish */
    UI.heading(ctx, stunSay, VW / 2, 112 - lift, 3,
               { colour: '#ffe9e4', outline: '#5a1e1e', wave: t * 14, waveAmp: 1.6 });
    UI.text(ctx, stunSub, VW / 2, 138 - lift,
            { align: 'center', colour: '#ffb3a7', shadow: UI.C.shadow });
    ctx.globalAlpha = a;
  }

  /* something just came unlocked, mid-flight */
  function drawUnlockBanner(ctx) {
    if (state === 'entry') return;
    var head = bannerQueue[0];
    if (!head) return;
    var lvl = head.kind === 'level' ? head.it : null;
    var d = head.kind === 'doodad' ? head.it : null;
    var rm = head.kind === 'room' ? head.it : null;
    /* the fourth kind, and the first one that is not a thing you can go and
       press afterwards - which is why its third line is the method rather
       than a direction to a screen */
    var ach = head.kind === 'achievement' ? head.it : null;
    var a = clamp(unlockBanner / 0.6, 0, 1);
    var ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * a;
    if (rm) {
      /* A whole room, which is the biggest thing a score has ever opened -
         and it happens MID-RUN, which is where it belongs: the plank that
         paid for it is the one that just went past. Game.selection is
         deliberately not touched, so RETRY still retries the bay being
         played and the player goes and finds the new room themselves. */
      UI.heading(ctx, 'ROOM UNLOCKED', VW / 2, 96, 2, { colour: UI.C.gold, outline: UI.C.shadow });
      UI.heading(ctx, rm.name, VW / 2, 116, 3,
                 { colour: UI.C.ink, outline: UI.C.shadow, wave: t * 8, waveAmp: 1.2 });
      UI.text(ctx, 'OPEN ON THE LEVEL SELECT', VW / 2, 142,
              { align: 'center', colour: UI.C.inkDim, shadow: UI.C.shadow });
    } else if (lvl) {
      UI.heading(ctx, 'LEVEL UNLOCKED', VW / 2, 96, 2, { colour: UI.C.gold, outline: UI.C.shadow });
      UI.heading(ctx, lvl.name, VW / 2, 116, 3,
                 { colour: UI.C.ink, outline: UI.C.shadow, wave: t * 8, waveAmp: 1.2 });
      UI.text(ctx, 'OPEN ON THE LEVEL SELECT', VW / 2, 142,
              { align: 'center', colour: UI.C.inkDim, shadow: UI.C.shadow });
    } else if (ach) {
      UI.heading(ctx, 'ACHIEVEMENT EARNED', VW / 2, 96, 2, { colour: UI.C.gold, outline: UI.C.shadow });
      /* THE BADGE AT TWICE ITS SIZE BESIDE THE NAME, THE PAIR CENTRED AS ONE
         UNIT. The other three kinds centre a single string, so they can hand
         the centre of the screen to Font.draw and be done; a badge and a name
         have to be measured together or the name is centred and the badge
         hangs off its left, which reads as a layout accident.

         The name is scale 2 for EVERY achievement, where the other kinds use
         3. BURN WITH THE FLAMES OF VICTORY measures 370 at scale 2 and 555 at
         scale 3, and the screen is 480 - so one of the twelve would not fit,
         and a banner that silently shrinks its heading for one entry in a
         list is worse than a banner that is one size smaller for all of them.
         At scale 2 the widest unit is 36 + 8 + 370 = 414, which leaves 33px
         of margin each side.

         The rhythm 96 / 114 / 154 is the house 96 / 116 / 142 with the middle
         line grown to hold a 36px badge: the badge spans y 114..150 and the
         14px-tall name sits at 125..139, so both are centred on y 132.
         UI.heading passes `align` straight through to Font.draw, where
         anything that is not 'center' or 'right' is left-aligned, so 'left'
         is how the name is hung off the badge's right edge. */
      var nw = Font.measure(ach.name, 2);
      var unit = Badges.W * 2 + 8 + nw;
      var x0 = Math.round(VW / 2 - unit / 2);
      Badges.draw(ctx, ach.icon || ach.id, x0, 114, { scale: 2 });
      UI.heading(ctx, ach.name, x0 + Badges.W * 2 + 8, 125, 2,
                 { align: 'left', colour: UI.C.ink, outline: UI.C.shadow, wave: t * 8, waveAmp: 1.2 });
      /* the method, where the other kinds put the place to go and find the
         thing. There is nowhere to go: the badge is already on the wall. */
      UI.text(ctx, ach.how, VW / 2, 154, { align: 'center', colour: UI.C.inkDim, shadow: UI.C.shadow });
    } else {
      UI.heading(ctx, 'DOODAD UNLOCKED', VW / 2, 96, 2, { colour: UI.C.gold, outline: UI.C.shadow });
      UI.heading(ctx, d.name, VW / 2, 116, 3,
                 { colour: d.accentLight, outline: UI.C.shadow, wave: t * 8, waveAmp: 1.2 });
      UI.text(ctx, 'WAITING IN THE COOP', VW / 2, 142,
              { align: 'center', colour: UI.C.inkDim, shadow: UI.C.shadow });
    }
    ctx.globalAlpha = ga;
  }

  /* Put an unlock in the queue. It waits its turn rather than shoving the
     one on screen aside, so two landing together are both seen. */
  function announce(kind, it) {
    bannerQueue.push({ kind: kind, it: it });
    if (unlockBanner <= 0) unlockBanner = BANNER_TIME;
  }

  /* Achievements come out of the same events the unlocks do, and they take
     their turn in the same queue, so a plank that opens a doodad AND finishes
     POULTRY CATCHER reads the doodad out first and the badge follows it - the
     call order in each pickup is what guarantees that, not anything in here.

     The flourish is deliberately smaller than an unlock's: twenty particles
     against thirty, a 1.5 shake against 2.5, and its own two-chord sound
     instead of the stall fanfare. A doodad coming open is a new thing to fly;
     a badge is a receipt for something the player already did, and giving the
     receipt the same fanfare would make the fanfare mean nothing.

     Nothing here asks whether the master passkey is on, which every other
     announcement in this file has to. Achievements counts the honest state
     itself - the price actually paid for a doodad, the gate actually passed
     for a room - and refuses to grant anything to the passkey, so whatever
     comes back out of note(), noteRun() or check() was earned by flying and
     is always worth saying out loud. Repeating the masterKey test here would
     have been the kind of guard that silently hides a bug in the other file
     rather than one that prevents anything. */
  function bank(won) {
    if (!won || !won.length) return;
    var encore = bankedFrame === 1;
    bankedFrame = 1;
    /* THE ONE CAPTION SLOT, STOOD DOWN - the precedent is checkBoonUnlocks,
       which kills its own EXTRA LIFE the frame a doodad comes out of its
       stall. Five of the twelve badges are earned BY a pickup, so for those
       five the collision is not a coincidence that might happen, it is the
       guaranteed shape of the moment: SPICY! and the rest draw their heading
       at y 112 and their second line at 136..140, and the banner's badge
       spans 114..150 with the name through the middle of it. Without this
       the twentieth hot drop in the game draws SPICY! and TOLERANCE on top
       of one another, every time, for everybody.

       saveBanner is left alone on purpose. SAVED! is not a flourish, it is
       the player being told a life has just been spent, and the two can only
       land together by accident inside a second and a half - where the four
       above land together by construction. A badge is never worth standing
       on top of the news that you nearly died. */
    spicyBanner = 0; sourBanner = 0; stunBanner = 0; boonBanner = 0; whirlBanner = 0; surfBanner = 0;
    for (var i = 0; i < won.length; i++) { runAchv.push(won[i]); announce('achievement', won[i]); }
    /* everything above happens however many times this is reached; only the
       noise and the confetti are once a frame */
    if (encore) return;
    Audio3.play('badge');
    Screen.shake(1.5, 0.2);
    for (var k = 0; k < 20; k++) {
      var a = rand(0, TAU), sp = rand(30, 150);
      particles.push({ x: player.x, y: player.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
                       life: rand(0.35, 0.95), g: -50,
                       col: chance(0.45) ? UI.C.gold : (chance(0.5) ? '#fff3d0' : UI.C.goldDark) });
    }
  }

  /* A PER-RUN STATISTIC, WRITTEN TWICE THE WAY note() WRITES AN EVENT TWICE.

     The generic key is THE FACT THAT A STUN HAPPENED, and the level is a
     suffix on it - 'run.stun' and 'run.stun.desk' - and not the other way
     round. That choice is the reason this file, alone of everything the
     achievements touch, still names no bay anywhere. MOSQUITOS is a Desk
     achievement, so the obvious shape was `if (level.id === 'desk')` around
     a 'deskStun' counter; the cost of that shape is that the day the
     Whiteboard grows a hazard that rings, somebody has to come back into the
     engine and add a second branch for 'whiteboardStun' - and the engine is
     the one place in this project where a level's name has never been
     allowed to appear. The makers are handed `tune` and `art` precisely so
     they can be told apart without being named. This keeps that: a ring is a
     ring, PlayScene writes down both the event and the event-on-this-level,
     and which of the two a given achievement reads is one string in the
     roster table. "Survive three rings in one run on the Whiteboard" is then
     one more row and no code at all - the same discipline as the five
     obstacle type strings and the doodads' passive ability fields.

     HIGH-WATER, NOT INCREMENT. noteRun stores max(stored, n), so this is
     called with the running total rather than with a +1. That matters because
     every ring in a run calls it: an increment would turn eleven rings into a
     tally of eleven that then survives into the next run, where it would hand
     out MOSQUITOS for the first ring taken. A high-water mark of a per-run
     counter that start() zeroes says what it means - the worst one run ever
     got - and is idempotent if it is ever called twice for the same ring.

     BOTH KEYS GO IN ONE CALL. They did not: this was two noteRun calls
     concatenated, and noteRun writes 'achv.n' and re-evaluates the roster
     on every advancing call - so a run that took three rings on the Desk
     did six JSON.stringify, six synchronous localStorage writes and six
     full passes where three of each would do. note() had the shape right
     all along (two bumps, one write, one evaluation); this now matches it,
     and a badge still cannot be reported twice because a banked row never
     comes back out of check(). */
  function runStat(key, v) {
    return Achievements.noteRun(key, v, key + '.' + level.id);
  }

  /* the one-off heads up when the rafters start letting go */
  /* the wave's shout and its gauge: RINSE CYCLE! where every pickup shouts,
     and a bar that steps down a seventh per plank - a smooth one would lie
     about where the planks are - blinking on the last */
  function drawSurfHud(ctx) {
    if (state === 'entry') return;
    if (surfBanner > 0) {
      var a = ctx.globalAlpha, lift = (1.1 - surfBanner) * 11;
      ctx.globalAlpha = a * clamp(surfBanner / 0.6, 0, 1);
      UI.heading(ctx, 'RINSE CYCLE!', VW / 2, 112 - lift, 3,             /* 12 ch, 213px at scale 3 */
                 { colour: RINSE_HI, outline: RINSE_INK, wave: t * 11, waveAmp: 1.4 });
      UI.text(ctx, surfSub, VW / 2, 138 - lift, { align: 'center', colour: RINSE_MID, shadow: UI.C.shadow });
      ctx.globalAlpha = a;
    }
    if (surfK < 0.02) return;
    if (surf && surf.left <= 1 && Math.floor(t * 8) % 2 === 0) return;
    drawGauge(ctx, surf ? surf.left / surf.of : 0, surfK, SURF_GAUGE,
              'RINSE  ' + (surf ? surf.left : 0) + ' LEFT', surfSlot);    /* 13 ch, 77px */
  }

  /* THE MARK OF MOM: a 7x6 pixel heart in her gift's legend colour, perched
     at his shoulder and bobbing, with a one-pixel dark edge so it reads on a
     white wall as on the boards; white for the first beat of a dose */
  function drawMom(ctx) {
    var col = momPop > 0.22 ? '#fff3d0' : GIFT_COL[mom];
    var bx = Math.round(player.x - bodyR()) - 7, by = Math.round(player.y - bodyR() + Math.sin(t * 5) * 1.5) - 6;
    var a = ctx.globalAlpha, r, c;
    ctx.globalAlpha = a * 0.75; ctx.fillStyle = UI.C.shadow;
    for (r = 0; r < 6; r++) for (c = 0; c < 7; c++) if (MOM_HEART[r].charAt(c) === 'X') {
      ctx.fillRect(bx + c + 1, by + r, 1, 1); ctx.fillRect(bx + c - 1, by + r, 1, 1);
      ctx.fillRect(bx + c, by + r + 1, 1, 1); ctx.fillRect(bx + c, by + r - 1, 1, 1);
    }
    ctx.globalAlpha = a; ctx.fillStyle = col;
    for (r = 0; r < 6; r++) for (c = 0; c < 7; c++) if (MOM_HEART[r].charAt(c) === 'X') ctx.fillRect(bx + c, by + r, 1, 1);
  }

  function drawHazardWarning(ctx) {
    if (state === 'entry' || spicyBanner > 0 || sourBanner > 0 || stunBanner > 0 ||
        whirlBanner > 0 || surfBanner > 0) return;
    if (Math.floor(hazardWarn * 6) % 2) return;
    var w = warnLines;
    if (!w) return;
    UI.heading(ctx, w[0], VW / 2, 104, 2, { colour: UI.C.ink, outline: UI.C.shadow });
    UI.text(ctx, w[1], VW / 2, 124, { align: 'center', colour: UI.C.inkDim, shadow: UI.C.shadow });
  }

  /* The line under the score: who you are chasing on the table.

     Every line here carries a shadow. Without one the dim grey of NEXT
     sits on whatever the level's wall happens to be, and in a LIGHT room -
     a whiteboard, a plaster ceiling - it disappears entirely. The score
     above it has had an outline since the first level for the same reason;
     this is general, not the Whiteboard's special case. */
  /* and what stands in that line's place during a stay: how many planks are
     left of it. In gold with the shadow every line in this slot carries,
     because in a LIGHT room a dim grey disappears entirely - and the room a
     hole leads to may be any colour at all. Clamped at 0 so the frame
     between the last plank and endWarp() cannot print a negative. */
  function drawStay(ctx, y) {
    if (state === 'dead' || state === 'entry') return;
    /* the stay names what it counts: planks on the Chalkboard, walls in
       the Hum (a warp module's STAY_WORD, 2026-11-13) */
    UI.text(ctx, (art.STAY_WORD || 'PLANKS') + ' LEFT: ' + Math.max(0, warp.need - warp.scored), VW / 2, y,
            { align: 'center', colour: UI.C.gold, shadow: UI.C.shadow });
  }

  function drawChase(ctx, y) {
    if (state === 'dead' || state === 'entry') return;
    if (passedTimer > 0) {
      if (Math.floor(passedTimer * 8) % 2 || passedTimer < 1.0) {
        /* no triangle: one lives in a pad and means "move this way" */
        UI.text(ctx, 'PASSED ' + passedName, VW / 2, y,
                { align: 'center', colour: UI.C.gold, shadow: UI.C.shadow });
      }
      return;
    }
    if (target) {
      UI.text(ctx, 'NEXT  ' + target.name + ' ' + target.score, VW / 2, y,
              { align: 'center', colour: UI.C.inkDim, shadow: UI.C.shadow });
    } else if (board.length && score > 0) {
      UI.text(ctx, '\u2605 HIGH SCORE \u2605', VW / 2, y,
              { align: 'center', colour: UI.C.gold, shadow: UI.C.shadow });
    }
  }

  function drawReady(ctx) {
    var y = 168;
    UI.heading(ctx, 'GET READY', VW / 2, 74, 2, { colour: UI.C.gold });
    /* every doodad has one now, and every one of them is passive - so this
       is a reminder of what you are flying with, not a control to learn */
    UI.text(ctx, '\u2605 ' + doodad.ability, VW / 2, 156,
            { align: 'center', colour: doodad.accentLight, spacing: 2 });
    UI.panel(ctx, VW / 2 - 92, y, 184, 44, { fill: UI.C.darker, dither: 13, edge: UI.C.inkFaint });
    var rows = [
      ['FLY',   UI.forInput('SPACE / UP / W', 'SPACE / CLICK',  'TAP ANYWHERE')],
      ['MOVE',  UI.forInput('◀ ▶ / A D',      '◀ ▶ / THE PADS', '◀ ▶ PADS')],
      ['PAUSE', UI.forInput('P',              'P / II',         'II TOP RIGHT')]
    ];
    for (var i = 0; i < rows.length; i++) {
      UI.text(ctx, rows[i][1], VW / 2 - 84, y + 7 + i * 11, { colour: UI.C.ink });
      UI.text(ctx, rows[i][0], VW / 2 + 84, y + 7 + i * 11, { align: 'right', colour: UI.C.inkDim });
    }
    UI.hint(ctx, UI.forInput('PRESS UP TO FLY', 'CLICK OR PRESS UP TO FLY', 'TAP TO FLY'), 132, t);
  }

  function drawPause(ctx) {
    UI.scrim(ctx, 13);
    var w = 214, h = 122, x = (VW - w) / 2, y = (VH - h) / 2 - 4;
    UI.board(ctx, x, y, w, h, { highlight: UI.C.gold });
    UI.text(ctx, 'PAUSED', VW / 2, y + 9, { align: 'center', scale: 2, colour: UI.C.ink, shadow: UI.C.shadow });
    UI.rule(ctx, x + 12, y + 28, w - 24, UI.C.boardLo);

    /* On a phone the panel is two boards and nothing else. It used to be a
       list of key hints for keys the phone does not have, ending in "TAP II
       TO RESUME" - written across the middle of the screen, with the II
       outside the panel it was talking about. A tap anywhere resumes (the
       paused mode's rest zone), and RESUME is lit to say so; QUIT is the
       only other thing there is, which is also the way out of GET READY. */
    if (UI.touch()) {
      /* The panel itself, first and therefore underneath both boards: a tap
         that lands on the wood between them, or below QUIT, hits this and
         does nothing. Without it the paused mode's tap-anywhere-resumes rule
         reached inside the panel too, so a thumb that missed QUIT by a few
         pixels resumed the run instead - and a run resumed by accident is a
         doodad already falling. Outside the panel the rule still holds, which
         is what makes the big obvious gesture work. */
      hot.push({ x: x, y: y, w: w, h: h, id: 'panel' });
      UI.button(ctx, hot, x + 16, y + 38, w - 32, 32,
                { id: 'resume', a: 'confirm', label: 'RESUME', lit: true });
      UI.button(ctx, hot, x + 16, y + 76, w - 32, 32,
                { id: 'quit', label: 'QUIT TO LEVELS' });
      return;
    }

    /* a finger has no keys, so touch replaces the list; a cursor has the
       whole keyboard beside it, so it shares each line instead */
    var rows = UI.forInput([
      ['FLY', 'SPACE / UP / W'],
      ['MOVE', '◀ ▶  /  A  D'],
      ['PAUSE', 'P'],
      ['SOUND', 'M'],
      ['FULLSCREEN', 'F'],
      ['QUIT TO LEVELS', 'ESC']
    ], [
      ['FLY', 'SPACE / CLICK'],
      ['MOVE', '◀ ▶ / THE PADS'],
      ['PAUSE', 'P / II'],
      ['SOUND', 'M'],
      ['FULLSCREEN', 'F'],
      ['QUIT TO LEVELS', 'ESC']
    ], null);   /* touch never gets this far - it left with two boards above */
    for (var i = 0; i < rows.length; i++) {
      var ry = y + 36 + i * 11;
      UI.text(ctx, rows[i][0], x + 16, ry, { colour: UI.C.ink, shadow: UI.C.shadow });
      UI.text(ctx, rows[i][1], x + w - 16, ry, { align: 'right', colour: '#e8c98a', shadow: UI.C.shadow });
    }
    /* a click anywhere resumes too: the paused mode's rest zone is confirm,
       and the mouse runs through the very same zones a finger does */
    UI.hint(ctx, UI.forInput('PRESS P TO RESUME', 'CLICK ANYWHERE TO RESUME', ''),
            y + h + 8, t);
  }

  /* results (or initials entry) on the left, the table on the right */
  function drawGameOver(ctx) {
    UI.scrim(ctx, 11);
    /* The board grew from 156 tall to 210 so that four menu rows can be 30
       tall each - 42 CSS px on a phone - rather than the rows shrinking to
       fit a board sized for a list you only ever read. */
    var lx = 66, lw = 156, rx = 230, rw = 184, y = 30, h = 210;
    var entering = state === 'entry' || entryPending;
    var headline = rank === 0 ? 'HIGH SCORE!' : (rank > 0 ? 'RANKED ' + Scores.ordinal(rank) : 'GAME OVER');
    var flashing = rank === 0 && Math.floor(t * 4) % 2;

    UI.board(ctx, lx, y, lw, h, { highlight: rank >= 0 ? UI.C.gold : null });
    UI.text(ctx, headline, lx + lw / 2, y + 9, {
      align: 'center', scale: 2, colour: rank >= 0 && !flashing ? UI.C.gold : UI.C.ink, shadow: UI.C.shadow
    });
    UI.rule(ctx, lx + 10, y + 28, lw - 20, UI.C.boardLo);
    UI.text(ctx, 'SCORE', lx + 14, y + 38, { colour: UI.C.ink, shadow: UI.C.shadow });
    UI.text(ctx, String(score), lx + lw - 14, y + 36, { align: 'right', scale: 2, colour: UI.C.ink, shadow: UI.C.shadow });

    if (entering) drawEntry(ctx, lx, lw, y);
    else drawResultsMenu(ctx, lx, lw, y);

    drawBoard(ctx, rx, y, rw, h, entering);
  }

  function drawResultsMenu(ctx, lx, lw, y) {
    /* the HI line went: the table sitting beside this board already has the
       best score in it, on its own top row, in gold */
    if (unlocked.length) {
      var won = unlocked[unlocked.length - 1];
      UI.text(ctx, won.name + ' UNLOCKED!', lx + lw / 2, y + 54,
              { align: 'center', colour: Math.floor(t * 3) % 2 ? won.accentLight : UI.C.gold,
                shadow: UI.C.shadow });
    } else if (runAchv.length) {
      /* Third in a queue of three for one line, behind a doodad and ahead of
         a personal best: a stall coming open is a new thing to fly, a badge
         is a thing that will still be on the wall tomorrow, and a best is a
         number the table beside this board is already showing in gold.

         The NAME is deliberately not printed. BURN WITH THE FLAMES OF VICTORY
         is 185px at scale 1 and this board is 156 wide, so the long ones
         would have to be truncated and the short ones would not - the badge
         says which achievement it was, and the screen that lists them is two
         presses away. ACHIEVEMENT! is 71px, plus the 18px badge and 5px of
         air, which is 94 of the 136 between the board's margins; the worst
         case, 10 ACHIEVEMENTS!, is 118. The badge sits at y+47..y+64, one row
         of air above the rule at y+66, with the text centred on it. */
      var last = runAchv[runAchv.length - 1];
      var line = runAchv.length > 1 ? runAchv.length + ' ACHIEVEMENTS!' : 'ACHIEVEMENT!';
      var unit = Badges.W + 5 + Font.measure(line, 1);
      var x0 = Math.round(lx + lw / 2 - unit / 2);
      /* the earned badge at scale 1, so the fifth argument is the contract's
         `opts` passed explicitly as null rather than left off the end */
      Badges.draw(ctx, last.icon || last.id, x0, y + 47, null);
      UI.text(ctx, line, x0 + Badges.W + 5, y + 53,
              { colour: Math.floor(t * 3) % 2 ? UI.C.ink : UI.C.gold, shadow: UI.C.shadow });
    } else if (pbNew && score > 0) {
      UI.text(ctx, 'NEW ' + doodad.name + ' BEST!', lx + lw / 2, y + 54,
              { align: 'center', colour: doodad.accentLight, shadow: UI.C.shadow });
    }
    UI.rule(ctx, lx + 10, y + 66, lw - 20, UI.C.boardLo);

    /* Four boards, with the one you almost certainly want lit. This was the
       worst thing in the game: a vertical list navigated by two horizontal
       pads in the far corner, with the words themselves inert - so tapping
       TITLE started another run. */
    for (var i = 0; i < MENU.length; i++) {
      var my = y + 72 + i * 34;
      UI.button(ctx, hot, lx + 10, my, lw - 20, 30,
                { id: 'row', i: i, a: 'confirm', label: MENU[i].label, lit: i === menuIndex });
      /* the marker beside the chosen row, for the keyboard that moves it.
         A phone presses the row and needs nothing pointing at it. */
      if (i === menuIndex && !UI.touch()) UI.marker(ctx, lx + 2, my + 15, t);
    }
  }

  /* Three letters, each with its own pair of pads, and one SAVE board.

     This used to be a row of five identical pads in the bottom left corner -
     left, right, up, down and SAVE - driving three letters at the other end
     of the screen, with the letters themselves inert. The obvious thing to
     press did nothing at all. Now the column you want is the column you
     touch, the arrows sit directly above and below the letter they change,
     and the initials arrive pre-filled with the last name saved, so most of
     the time SAVE is the only thing anyone has to press. */
  function drawEntry(ctx, lx, lw, y) {
    var cx = lx + lw / 2;
    UI.text(ctx, 'ENTER YOUR INITIALS', cx, y + 54, { align: 'center', colour: UI.C.inkDim, shadow: UI.C.shadow });

    for (var i = 0; i < 3; i++) {
      var c = cx + (i - 1) * 36, x = c - 17;
      var active = i === cursor;
      UI.button(ctx, hot, x, y + 66, 34, 26, { id: 'up', i: i, a: 'up', label: '\u25B2', scale: 1 });
      /* the letter plate. Tapping it only moves the cursor here - a letter
         is not a verb, and nothing on this screen may lose a score. */
      UI.panel(ctx, x, y + 96, 34, 36, {
        fill: UI.C.darker, edge: active ? UI.C.gold : UI.C.inkFaint
      });
      hot.push({ x: x, y: y + 96, w: 34, h: 36, id: 'slot', i: i });
      UI.text(ctx, initials[i] === ' ' ? '_' : initials[i], c - 8, y + 103, {
        scale: 3, colour: active ? UI.C.gold : UI.C.ink, shadow: UI.C.shadow
      });
      ctx.fillStyle = active ? UI.C.gold : UI.C.boardLo;
      ctx.fillRect(x + 3, y + 128, 28, 2);
      UI.button(ctx, hot, x, y + 136, 34, 26, { id: 'down', i: i, a: 'down', label: '\u25BC', scale: 1 });
    }

    UI.button(ctx, hot, lx + 10, y + 172, lw - 20, 32,
              { id: 'save', a: 'confirm', label: 'SAVE', lit: true });

    /* a keyboard still has to be told it can just type; a phone is looking
       straight at every control it has */
    var line = UI.forInput('TYPE, OR \u25B2 \u25BC \u25C0 \u25B6    ENTER SAVES', 'TYPE, OR CLICK    ENTER SAVES', '');
    if (line) UI.text(ctx, line, cx, y + 218, { align: 'center', colour: UI.C.inkDim, shadow: UI.C.shadow });
  }

  /* the top ten, with this run slotted in live while initials are typed */
  function drawBoard(ctx, x, y, w, h, entering) {
    UI.panel(ctx, x, y, w, h, { fill: '#1b120a', edge: UI.C.inkFaint, corner: UI.C.gold });
    UI.text(ctx, 'HIGH SCORES', x + w / 2, y + 7, { align: 'center', colour: UI.C.gold, shadow: UI.C.shadow });
    UI.text(ctx, level.name, x + w / 2, y + 17, { align: 'center', colour: UI.C.inkFaint });

    var rows = entering ? Scores.table(roomRef, level).slice() : Scores.table(roomRef, level);
    var mark = entering ? rank : savedRow;
    if (entering) {
      rows.splice(rank, 0, { name: initials.join(''), score: score, doodad: doodad.id });
      if (rows.length > Scores.SIZE) rows.length = Scores.SIZE;
    }

    /* 16px rows rather than 12: the board beside this one grew to fit four
       pressable menu rows, so there is the height here to spend */
    for (var i = 0; i < Scores.SIZE; i++) {
      var ry = y + 32 + i * 16;
      var e = rows[i];
      var mine = i === mark && mark >= 0;
      if (mine && (entering || deadTimer < 4 ? Math.floor(t * 5) % 2 === 0 : true)) {
        ctx.fillStyle = '#4a3017';
        ctx.fillRect(x + 3, ry - 3, w - 6, 14);
      }
      var ink = mine ? UI.C.gold : (e ? Scores.rankColour(i) : UI.C.inkFaint);
      UI.text(ctx, Scores.ordinal(i), x + 8, ry, { colour: e ? Scores.rankColour(i) : UI.C.inkFaint });
      if (!e) {
        UI.text(ctx, '- - -', x + 40, ry, { colour: UI.C.inkFaint });
        continue;
      }
      UI.text(ctx, e.name.replace(/ /g, '_'), x + 40, ry, { colour: ink });
      var dd = e.doodad && Doodads.get(e.doodad);
      UI.text(ctx, dd ? dd.name : '?', x + 68, ry, { colour: dd ? dd.accentLight : UI.C.inkFaint });
      UI.text(ctx, String(e.score), x + w - 8, ry, { align: 'right', colour: ink });
    }

    /* and where the run stands among every run on everyone's board, in
       the 20px the ten rows leave at the foot of the panel. Only a run that
       made this table is sent, so a run that missed it says nothing here.
       A place in everyone's top ten is lit gold, and first flashes. */
    var wn = worldNote;
    if (wn && !entering) {
      var wline = wn.status === 'ok' ? 'EVERYONE: ' + Scores.ordinal(wn.rank - 1)
                : wn.status === 'sending' ? 'SENDING TO EVERYONE...'
                : wn.status === 'offline' ? 'OFFLINE - SENDS LATER' : '';
      var topTen = wn.status === 'ok' && wn.rank <= Scores.SIZE;
      var first = topTen && wn.rank === 1;
      if (wline) {
        UI.text(ctx, wline, x + w / 2, y + h - 15, {
          align: 'center', shadow: UI.C.shadow,
          colour: !topTen ? UI.C.inkDim : (first && Math.floor(t * 4) % 2 ? UI.C.ink : UI.C.gold)
        });
      }
    }
  }

  /* THE ONE THING IN A STAY NOTHING ELSE IN inspect() CAN SEE: the hider the
     art draws and moves itself. Reported in the art's own terms - the five
     fields it writes - because the thing a headless test has to assert is
     that a cruising hider HOLDS STATION, which is a fact about its x against
     the player's and nothing this scene computes. Null when there is none,
     which is also the answer after a catch. */
  function selfDrawnMeet() {
    for (var i = 0; i < obstacles.length; i++) {
      var ob = obstacles[i];
      if (ob.meet && ob.selfDrawn) {
        return { x: ob.x, y: ob.y, mode: ob.mode, under: !!ob.under, face: ob.face };
      }
    }
    return null;
  }

  return {
    enter: enter, exit: exit, update: update, drawBg: drawBg, drawChars: drawChars, drawFg: drawFg,
    targets: function () { return hot; },
    /* a window into the run, for tuning and for testing */
    inspect: function () { return { state: state, player: player, obstacles: obstacles,
                                    score: score, pace: pace,
                                    runTime: runTime, rank: rank,
                                    spicy: spicy, heat: heat, dropArmed: dropArmed,
                                    ceilKills: CEIL_KILLS, ringing: ringing,
                                    late: late,
                                    sour: sour, shrivel: shrivel, hitR: hitR(),
                                    /* the spin, off the run: how long is
                                       left, the eased aura, how far the
                                       sprite has turned and which gauge row
                                       it took */
                                    whirl: whirl, twirl: twirl, whirlAngle: whirlAngle,
                                    whirlSlot: whirlSlot, spicySlot: spicySlot, sourSlot: sourSlot,
                                    bodyR: bodyR(),
                                    unlocked: unlocked.map(function (d) { return d.id; }),
                                    wonLevels: wonLevels.map(function (l) { return l.id; }),
                                    achievements: runAchv.map(function (a) { return a.id; }),
                                    stuns: stuns,
                                    lives: lives, invuln: invuln,
                                    pottedLives: pottedLives, spentPotted: spentPotted,
                                    planksUp: planksUp, flickCool: flickCool,
                                    passed: passedN, rider: rider ? rider.phase : null,
                                    hotChain: hotChain, streakOwed: streak ? streak.d.id : null,
                                    streakAssist: !!(streak && streak.assist), auraGlow: auraGlow,
                                    giftKinds: giftKinds.slice(),
                                    tape: tape ? { mode: tape.mode, rate: +tape.rate.toFixed(2), back: +(tape.liveT - tape.playT).toFixed(2),
                                                   frames: tape.frames.length, paid: tape.paid, clunk: +tape.clunk.toFixed(2),
                                                   atStart: tape.atStart, fx: +tape.fx.toFixed(2), coming: comingBack() } : null,
                                    escort: escort ? { phase: escort.phase, kinds: escort.crows.map(function (c) { return c.kind; }),
                                                       ys: escort.crows.map(function (c) { return Math.round(c.y); }),
                                                       holding: escort.crows.map(function (c) { return !!c.gift; }) } : null,
                                    heavy: heavy(), grav: doodad ? grav() : 0, maxFall: doodad ? maxFall() : 0,
                                    /* the Fridge's ice: pillars left and cracks
                                       showing, or null when he is free */
                                    ice: ice ? { left: ice.left, of: ice.of, cracks: ice.cracks, t: +ice.t.toFixed(2) } : null,
                                    /* the plank this run rolled for the hider,
                                       so a headless test can read what it has
                                       to fly to rather than guessing, and
                                       whether the carpet has just scared him
                                       off - fledPop is the only trace the
                                       spook leaves anywhere */
                                    meetPlank: meetPlank, fled: fledPop > 0,
                                    /* and the same window onto the hole in
                                       the floor, because a headless test
                                       cannot see any of this any other way:
                                       whether we are down there, which plank
                                       this run rolled for it, how much of the
                                       stay is left, whether the floor has him
                                       at this instant, where the funnel is
                                       while it is still takeable, and what
                                       the art is doing with its own hider */
                                    warp: !!warp, warpPlank: warpPlank, warpVisits: warpVisits,
                                    ground: doodad ? ground() : FLOOR, giftGlow: GIFT_GLOW,
                                    stay: warp ? { need: warp.need, scored: warp.scored } : null,
                                    diving: diving,
                                    funnel: funnelOb && !funnelOb.taken ? { x: funnelOb.x } : null,
                                    shark: selfDrawnMeet(),
                                    flick: doodad && doodad.flick ? doodad.flick.reach : 0,
                                    banners: bannerQueue.map(function (b) { return b.kind + ':' + (b.it.id || b.it.name); }),
                                    meetOn: obstacles.filter(function (o) { return o.meet && !o.met; }).length,
                                    boonsTaken: Doodads.boonsTaken(),
                                    limesTaken: Doodads.limesTaken(),
                                    /* the +5s, by the art's own name for them,
                                       which is what a headless test of the
                                       quarter and capybara prices reads */
                                    quarters: Doodads.goldTaken('QUARTER'),
                                    capybaras: Doodads.goldTaken('CAPYBARA'),
                                    size: doodad && doodad.size ? doodad.size : 1,
                                    hungry: hungry, pull: doodad ? doodad.pull : 0,
                                    trotting: trotting,
                                    /* PEPPER'S SIGHT, off the run: the drops
                                       wearing a ! (nearest first, at most
                                       TAG_MAX; each carries bang, bangT,
                                       bangSeen and bangAt), the stars as
                                       {x, y, at: lid|edge|gun, kind}, the
                                       drop decided and waiting on the lid,
                                       the spawner's clock, what her sight
                                       cost this frame in ms; and the lines:
                                       each forecast path (sample i at
                                       t0 + ta + i * dt on `clock`; xs is
                                       the ROOM x from where the room stood
                                       at the pass, so rxs - the drawn part,
                                       to the cut - is xs + scroll0, the
                                       room x proper, as `foot` is), the
                                       dashes laid along it (dxs, dys, dts),
                                       the dots and feet drawn this frame
                                       with their room x (rx = x on the
                                       screen + scroll, unrounded), the
                                       room's scroll, the step the forecast
                                       runs in, and the Floor's mop - the
                                       one thing that moves drops the
                                       forecast does not step - for the
                                       stillness probes */
                                    watch: { tags: watchTags.slice(),
                                             stars: watchStars.map(function (q) { return { x: q.x, y: q.y, at: q.at, kind: q.kind, born: q.born }; }),
                                             nextDrop: nextDrop ? nextDrop.ob : null, shedLive: shedLive,
                                             dropTimer: dropTimer, ms: watchMs,
                                             lines: paths.map(function (p) {
                                               var n = p.cut ? Math.min(p.cut + 1, p.xs.length) : p.xs.length;
                                               return { kind: p.kind, pending: p.pre, ob: p.ob, t0: p.t0, ta: p.ta, dt: p.dt,
                                                        xs: p.xs.slice(), ys: p.ys.slice(), end: p.end,
                                                        foot: isNaN(p.footX) ? null : p.footX + p.scroll0, footT: p.footT,
                                                        shown: p.shown,
                                                        rxs: p.xs.slice(0, n).map(function (v) { return v + p.scroll0; }),
                                                        rys: p.ys.slice(0, n), scroll0: p.scroll0, odo0: p.odo0,
                                                        hops: p.hops, tmax: p.tmax, cut: p.cut, cutWhy: p.cutWhy, contK: p.contK,
                                                        herI: p.herI, nearI: p.nearI, litN: p.litN,
                                                        dxs: p.dxs.slice(), dys: p.dys.slice(), dts: p.dts.slice(), dbs: p.dbs.slice() };
                                             }),
                                             dots: watchDots.map(function (d) { return { x: d.x, y: d.y, rx: d.rx, ry: d.ry, pend: d.pend, kind: d.kind, a: d.a, b: d.b, ob: d.ob }; }),
                                             feet: watchFeet.map(function (d) { return { x: d.x, rx: d.rx, kind: d.kind, ob: d.ob }; }),
                                             sightDt: sightDt, clock: watchClock, scroll: scroll,
                                             mop: ledger && ledger.mop ? (ledger.mop.on || 0) : 0 },
                                    nervePop: nervePop, nerveGain: nerveGain,
                                    goldPop: goldPop,
                                    ability: doodad ? doodad.ability : null,
                                    /* which way the room pulls him this
                                       frame, so a headless test can read
                                       HELIUM off the run rather than infer
                                       it from vy: -1 for a live balloon, +1
                                       for everyone and for a popped one */
                                    down: doodad ? down() : 1,
                                    /* the 2026-11-13 hooks, off the run:
                                       the bay's physics as the engine
                                       reads it, the world's clock, the
                                       ring and where the wrap ghost is,
                                       this frame's flap, the hide and
                                       which way up he is drawn */
                                    phys: doodad ? { g: physK('g', 1), flap: physK('flap', 1),
                                                     vmax: physK('vmax', 1), drag: physK('drag', 0) } : null,
                                    tempo: tempo(), wrap: WRAP, ring: RING,
                                    ghostDy: doodad ? ghostDy() : 0,
                                    flap: flapNow, hidden: hidden(), flipK: flipK,
                                    payNote: payNoteT > 0 ? payNote : null,
                                    /* SQUALL off the run: the hold, its
                                       speed, the room's hot multiplier, the
                                       touch pads, the wind's line count and
                                       the heads-up on screen, so a headless
                                       test reads the hold, the pads and the
                                       warning without inferring any of it */
                                    squall: squalling(),
                                    squallRise: doodad && doodad.squall ? doodad.squall.rise : 0,
                                    hotSpeed: doodad && doodad.squall ? doodad.squall.speed : SPICY_SPEED,
                                    touchMode: Input.touchMode(),
                                    streaks: streaks.length,
                                    warn: hazardWarn > 0 ? warnLines : null,
                                    /* and how much his last flap sprang */
                                    spring: player.spring,
                                    /* the Kitchen's five: Rocky's wave,
                                       Hatchling's Mom and the real flags,
                                       Pollos's bailouts and the next one's
                                       price, Cobb's popcorn points, and the
                                       soak still owed here */
                                    surf: surf ? { left: surf.left, of: surf.of, passed: surf.passed,
                                                   v: Math.round(surf.v), t: +surf.t.toFixed(2) } : null,
                                    surfK: surfK, surfOut: surfOut,
                                    mom: mom, doses: doses, realHot: realHot, realSour: realSour, realSpin: realSpin,
                                    bails: bails, bailPrice: bailPrice,
                                    pops: pops, brine: brine ? Doodads.brineTaken(brine.room) : -1,
                                    passedN: passedN,
                                    /* the level's per-run notebook, live,
                                       and what stands and acts in the bays
                                       and what is in flight from them -
                                       the only way a headless test can see
                                       a march, an aim, a volley or a bop,
                                       because all of it is the art's */
                                    ledger: ledger,
                                    foes: obstacles.filter(function (o) { return o.foe && !o.gone; })
                                                   .map(function (o) {
                                                     return { kind: o.kind, x: o.x, y: o.y, w: o.w, off: o.off,
                                                              hp: o.hp, mode: o.mode, bop: !!o.bop,
                                                              keep: !!o.keep, shielded: !!o.shielded };
                                                   }),
                                    shots: obstacles.filter(function (o) { return o.shot && !o.broken && !o.gone; })
                                                    .map(function (o) {
                                                      return { kind: o.kind, x: o.x, y: o.y, vx: o.vx, vy: o.vy,
                                                               spicy: !!o.spicy, gold: !!o.gold, sour: !!o.sour,
                                                               homeT: o.homeT, name: o.name };
                                                    }),
                                    born: born.length, bopCool: bopCool, prevY: prevY, knockT: knockT,
                                    difficulty: tune ? difficulty() : null }; }
  };
})();
