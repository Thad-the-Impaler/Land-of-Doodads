/* ------------------------------------------------------------------
   Land of Doodads - the doodads (playable characters)
   The sprite metadata below is measured from the source art: pivot is
   the centre of the body in the neutral (fall) frame, bodyR is that
   body's radius, and footOffset is how far below the pivot the feet
   sit (in body radii) - so every doodad can be drawn, stood on the
   ground and collided at a consistent size whatever its art. Run
   tools/trim_sprites.py to regenerate it; do not hand-edit.

   unlockAt is the score the player has to have reached before a doodad
   can be flown. No unlockAt means it was always there. There are TEN kinds
   of price, and meets() is the one place all ten are written down:
     unlockAt     a score reached with anyone, on any level
     unlockBoons  succulents collected, any level, ever
     unlockLimes  limes caught, which only the Canopy grows
     unlockGold   { name, need, where } - that many of a level's +5 pickup,
                  counted on the PICKUP'S NAME rather than on the level, so
                  a second bay that one day shed capybaras would count
                  toward the same three. `where` is only for the price line.
     unlockMeet   the id of the level he is HIDING in. Not bought: found.
     unlockDeed   the id of a deed the engine reports by name - something
                  the player DID, rather than something collected. With
                  `deedTimes` it has to be done that many times, ever, and
                  is counted in its own save key ('deeds', by deed) until it
                  lands in 'met' like any other deed. See noteDeed().
     unlockChase  the id of the level with a hole in its floor. He is
                  swimming behind it, and he is CAUGHT rather than found.
     unlockRescue the id of the level he drops into a run in. He lands on
                  the player's back and is CARRIED, and only a carry that
                  lasts until he lets go of his own accord pays.
     unlockStreak { need, assistAfter } - that many hot drops caught IN A
                  ROW, each one before the heat from the last has run out.
                  Once the room `assistAfter` names is open the sky helps:
                  while the streak is unpaid, PlayScene sends the next hot
                  drop in time. See streakable().
     unlockBrine  { need, room } - pillars passed WHILE SOUR in that room's
                  bays, ever. A total, like the succulents, so it has a bar;
                  its own save key ('brine', by room). See noteBrine().
   The five before it share one save key ('met', a list of doodad ids), because
   they are the same shape of answer: one event that either happened or did
   not, with nothing to total up and nothing to half-finish. A found doodad,
   a deed doodad, a chased one, a rescued one and a streak are one list for
   that reason and no other.
   The same list is also where a stall that has been opened stays opened: an
   id in it is a price PAID, whatever the roster asks for that doodad today,
   which is what let two prices move on 2026-10-10 without anybody losing a
   doodad - see metIds().
   title says how the doodad behaves in the coop on the title screen.

   Every doodad has an ability, and every one of them is PASSIVE: it needs
   no button of its own. The one that did (a dash on a double-tap) was cut,
   because asking for a gesture mid-flight fights the hand already flapping.
   Each ability is a plain field PlayScene reads - `nerve`, `watch`, `pull`,
   `trot`, `light`, `lives`, `flick`, `size`, `bounce`, `carry`, `helium`,
   `calm`, `pay`, `dive`, `squall`, `fling`, `addict`, `aura`, `ordnance`,
   and the Kitchen's five, `pop`, `wave`, `imprint`, `bailout`, `repel` -
   so a new one
   is a new field rather than a new branch on an id, and each sits on its own
   axis: points, sight, pickups, survival, handling, room, spring, duration,
   direction, tempo, route, hold, lane, odds, berth, choice - and then what a
   smashed drop is worth, what a hot drop IS (a ride, not a heat), who Mom
   is, the price of a mistake, and where the falling things go. `aura` is the
   only one that changes the LEVEL rather than the doodad: the planks
   themselves give way as he comes at them (Alpha Roostah's, see his
   entry). `ordnance` is Crow's: escorts that bring him two of the level's
   own power-ups to choose between. `squall` is the HOLD - while the heat runs, gravity is
   suspended and UP/DOWN steer him vertically, at the price of a faster room.
   Nobody carries two fields today. Donkey Joe did (`helium` + `pay`,
   HELIUM's hazard pay); both stay supported by the engine as data for a
   later doodad and nobody on the roster sets them.

   SQUALL is the one ability that reads an input - DOWN while the heat runs.
   The owner asked for it by name on 2026-10-10 ('can be moved up or down
   ... the first time down has been an input'), after refusing the dash for
   a gesture mid-flight. The difference he drew: the dash wanted a
   double-tap on the flapping hand; this wants the hand's OTHER thumb on a
   key it already has, for the few seconds the room has stopped pulling. It
   is still no gesture: a held direction, read the way LEFT and RIGHT are.

   The five newest axes, because their words are less obvious than the rest:
   `bounce` is the SPRING - a flap taken from a fast fall gets part of the
   fall back as lift, which is a rule about the flap and not a weight.
   `carry` is DURATION - how long a power-up lasts, which nothing had ever
   scaled. `calm` is TEMPO - how much of the heat's hurry a doodad declines,
   where the points it pays out are untouched. (Unowned today - kept for a
   later doodad:) `helium` is the DIRECTION -
   the sign of the pull: the room draws him toward the lid and the flap
   pushes him down, with the three flight numbers the same 1180, 545 and
   338 under the turned sign, so the integrator still never learns a name -
   it asks down() the way it asks grav(). `dive` is the ROUTE - the only
   ability that is a WAY PAST A PLANK rather than a number on the flight:
   beside a plank the floor is water for that many pixels before its face,
   and under the plank he is safe and paid nothing. Its floor half overlaps
   `trot`, which also makes the floor survivable; its plank half, which is
   the half that matters, is his alone.
   `carry` and `calm` are each one multiplier read where a constant used to
   be read, which is the shape grav(), maxFall() and flapV() already set;
   `bounce` is a rule the flap carries, so the integrator still never learns
   a name. Four axes were held and given back in between - the LANE (a
   faster sideways nudge), the ODDS (more hot and sour drops), HOT AIR
   (Billy's three numbers on a timer the heat wound up) and FLAT OUT (a
   hitbox that went wide with speed). The first two went because neither
   could be SEEN in a run, and an ability the player cannot see is not one;
   the third because what it COULD be seen doing was already somebody
   else's; the fourth was refused by the owner on sight, and his word is the
   test the other two stand in for.

   THE LANE CAME BACK, on 2026-10-17, because the owner asked for it by name
   for Baby Burrito ("he moves faster horizontally"), knowing it had been
   Koa's once. What sent it back the first time was that x1.5 could not be
   felt, so `fling` returns at 1.75 and, more to the point, it is DRAWN: he
   leans into the move and leaves an afterimage whenever he is crossing the
   room faster than anybody else could. Speed and acceleration scale
   together, so full speed still arrives in the same 0.13 seconds.

   AND THE ODDS CAME BACK the same day, for Hot Wing ("spicy drops are much
   more frequent"). The owner tuned it by playing it, all on 2026-10-18, and
   landed on x3 on the level's hot odds with the usual spacing and the usual
   6.5s of heat; his entry keeps the measurements of every step. He also
   WEARS it: `hotFrames` swaps him into his burning pair for as long as the
   heat lasts, and `hotCall` names the recording played on every hot catch.

   `voice` is the sound a doodad makes when the character select lands on
   it: the ROLE js/audio.js plays, not a path, so a doodad that borrows
   another's call just names the same role. A doodad that says nothing has
   no field, and the select screen's own click is all you hear - which is
   what every one of them did until there were recordings for three.
   `hotCall` is the same idea in the run: the ROLE played, over the heat's
   own sound, whenever this doodad catches a hot drop.

   `size` is the one field the OTHER scenes read too: it is how big the
   doodad is against a standard one, and a doodad that is small is small
   wherever it stands - the rail, the coop, the score table - because it is
   what he is, not something that happens to him in the run. A doodad that
   says nothing is size 1.
------------------------------------------------------------------ */
'use strict';

var Doodads = (function () {

  var LIST = [
    {
      id: 'cookie',
      name: 'COOKIE',
      tagline: 'FIRST TO THE FEEDER',
      about: ['SOFT, ROUND AND FULL OF NERVE.', 'FLIES LIKE A THROWN BISCUIT.'],
      /* she is the one with the nerve, so threading a plank close is
         what she is paid for. `nerve` is the clearance, in pixels, that
         counts as a skim - measured from the hitbox to the nearer edge
         of the gap, so 7 is about a quarter of the room in a tight gap. */
      ability: 'NERVE',
      abilityLive: true,
      abilityAbout: ['THREAD A PLANK CLOSE', 'AND IT SCORES DOUBLE.'],
      nerve: 7,
      accent: '#c9873c', accentDark: '#7a4a1c', accentLight: '#eab873',
      sprite: { w: 381, h: 384, pivotX: 219.6, pivotY: 222.8, bodyR: 161.1, footOffset: 1.00 },
      voice: 'voiceCookie',
      /* title: how this doodad lives on the title screens. Both read role and
         r. homeX/homeY/spanX/spanY belong to the Coop title alone - the porch
         (js/scene_porch.js) places everyone by stage order and ignores them. */
      title: { role: 'perch', r: 19 }
    },
    {
      id: 'pepper',
      name: 'PEPPER',
      tagline: 'HOLDS A GRUDGE',
      about: ['OILY GREEN SHINE, SHORT TEMPER.', 'ALWAYS WATCHING THE DOOR.'],
      /* always watching the door, so she is the one who sees what is
         coming - three marks, each one idea: a `!` riding over anything
         loose whose real path, run ahead on a copy with the level's own
         dice, reaches where she is now; a faint white dotted line under
         everything loose near her, her original dashes laid on the room and
         scrolling with it, now following where each thing will really go -
         an egg's column to its foot, a kernel's hops, lint's drift, a
         pellet's flight - from the same forecast; and a star in the gift's
         own colour (red the heat, green the lime, yellow the bonus, purple
         the spin, blue a spare life) where a gift is about to appear before
         it exists - on the lid over the next drop when that drop is a gift,
         with its fall hanging under it, at the right edge for a spare life
         still off screen, on a Cupman's gun when his loaded pellet is a
         red, a green or a gold - and the gift's line in that colour until
         it is caught.
         Reworked 2026-11-02 at the owner's ask, after a busier forecast was
         sent back as too much to follow; again 2026-11-04, when he kept the
         `!` as it was and asked for gift heads-ups that say what the gift
         is, and for her original dotted lines back, made true; and once
         more that same day, when the first true lines came drawn across the
         screen and he asked for the original's again - laid on the room and
         scrolling with it, as they had been before - only following each
         thing's true route. `watch` is a flag - the sight lines are
         PlayScene's business. */
      ability: 'WATCHFUL',
      abilityLive: true,
      abilityAbout: ['SHE SEES WHERE THINGS WILL GO', 'AND WHAT THE NEXT GIFT WILL BE.'],
      watch: true,
      accent: '#3f6b52', accentDark: '#1d3325', accentLight: '#7fb28d',
      sprite: { w: 384, h: 349, pivotX: 228.4, pivotY: 193.7, bodyR: 155.3, footOffset: 1.00 },
      /* spanY 16 rather than the default 34, because the title screen's
         menu grew a third board and the column now starts at y 144 instead
         of 182. updateFlyer's figure of eight is explicitly "sized to keep
         off the sign and the menu boards", and at the default she wandered
         to y 158 with an 18px body - 32px of her behind the top board. 16
         puts her lowest centre at 140, so her BODY is always above the
         boards and only the bottom of the sprite can pass behind one. She
         keeps all 78 of her horizontal travel; moving her sideways instead
         cannot work, since clearing the boards' right edge at x 326 needs a
         centre past 344 and 344 + 78 is off the stage. */
      voice: 'voicePepper',
      title: { role: 'patrol', r: 18, homeX: 340, homeY: 124, spanY: 16 }
    },
    {
      id: 'gerald',
      name: 'GERALD',
      tagline: 'TECHNICALLY FLIGHTLESS',
      about: ['HAS NOT ACCEPTED THIS.', 'KICKS OFF THE AIR OUT OF SPITE.'],
      /* the first ability in the game. `pull` is its reach in pixels;
         PlayScene reads the field rather than the name, so the next
         doodad's ability does not have to be an if on an id. */
      ability: 'HUNGER',
      abilityLive: true,
      abilityAbout: ['POWER-UPS DRIFT TO HIM.', 'HE DOES NOT CHASE. HE WAITS.'],
      /* 110px. The succulent sits ON the floor and the gap centres put a
          doodad around 86px above it, so a reach much shorter than this
          could never actually take one and the ability would be for the
          hot drop only. */
      pull: 110,
      accent: '#a3803f', accentDark: '#5d4720', accentLight: '#d8b878',
      sprite: { w: 384, h: 365, pivotX: 178.2, pivotY: 161.7, bodyR: 161.7, footOffset: 1.00 },
      voice: 'voiceGerald',
      title: { role: 'walk', r: 21, homeX: 118 }
    },
    {
      id: 'maximus',
      name: 'MAXIMUS',
      tagline: 'WINGS SOLD SEPARATELY',
      about: ['A PUG WITH TWO SMALL WINGS', 'AND ENORMOUS CONFIDENCE.'],
      lockedAbout: ['SOMETHING HEAVY IS ASLEEP', 'BEHIND THESE BOARDS.'],
      /* two small wings and a lot of dog: he was never really flying, so
         the ground does not end him. `trot` turns the floor from the
         thing that kills you into a thing you can stand on - planks and
         floor spikes still do, and a plank's lower half reaches the
         floor, so he cannot simply run the whole level. */
      ability: 'TROT',
      abilityLive: true,
      abilityAbout: ['THE GROUND CANNOT END HIM.', 'HE JUST TROTS IT OFF.'],
      trot: true,
      unlockAt: 15,
      accent: '#c2a072', accentDark: '#6a4c25', accentLight: '#e8d2aa',
      sprite: { w: 361, h: 384, pivotX: 180.7, pivotY: 192.0, bodyR: 180.7, footOffset: 1.06 },
      voice: 'voiceMaximus',
      title: { role: 'walk', r: 22, homeX: 392 }
    },
    {
      id: 'billy',
      name: 'BILLY',
      tagline: 'DRAWN ANGRY, STAYED ANGRY',
      about: ['BIRO ON RULED PAPER.', 'ESCAPED THE MARGIN. FURIOUS.'],
      lockedAbout: ['SOMETHING IN HERE HAS CLAWS', 'AND A GRUDGE ABOUT IT.'],
      /* he is a drawing, and drawings weigh nothing. `light` scales the
         three numbers his flight is made of. The flap is softened along
         with the gravity so a beat still lifts him about as far (45px
         against the standard 48) - what changes is the time it takes,
         which is the whole point: longer hang, gentler arcs, more room
         to change your mind. */
      ability: 'PAPER-LIGHT',
      abilityLive: true,
      abilityAbout: ['BIRO ON PAPER WEIGHS NOTHING.', 'HE FALLS SLOW AND FLIES SOFT.'],
      light: { gravity: 0.72, flap: 0.82, fall: 0.78 },
      unlockAt: 25,
      /* the biro, not the paper: every other doodad is warm brown or green
         against a dim brown coop, and giving him the near-white paper as an
         accent would put a white light shaft behind a white sprite */
      accent: '#4f8fd0', accentDark: '#2c5680', accentLight: '#9fc8ee',
      sprite: { w: 384, h: 360, pivotX: 192.0, pivotY: 178.2, bodyR: 178.2, footOffset: 1.00 },
      voice: 'voiceBilly',
      title: { role: 'patrol', r: 19, homeX: 96, homeY: 104, spanX: 54, spanY: 24 }
    },
    {
      id: 'inari',
      name: 'INARI',
      tagline: 'LET HERSELF IN',
      about: ['A GREY CAT, MILDLY DISGUSTED.', 'LANDED HERE ON PURPOSE.'],
      lockedAbout: ['TWO GREEN EYES IN THE DARK,', 'IN NO HURRY WHATSOEVER.'],
      /* the cat brings her own spare life, which is the whole ability:
         `lives` is what a run starts with, and the succulent system
         already knows how to spend one, draw it and shout about it.
         Named for the one spare she actually has and not for the nine a
         cat is supposed to: the joke was not worth the player expecting
         eight more saves than the code gives them. */
      ability: 'SPARE LIFE',
      abilityLive: true,
      abilityAbout: ['SHE BRINGS HER OWN SPARE.', 'THE FIRST MISTAKE IS FREE.'],
      lives: 1,
      /* not a score: nine succulents, which only the Garden grows */
      unlockBoons: 9,
      /* grey, because she is grey. Nothing else in the coop is cool and
         desaturated, and Billy already owns the saturated blue. */
      accent: '#8d95a6', accentDark: '#4a5263', accentLight: '#cdd6e6',
      sprite: { w: 384, h: 358, pivotX: 195.4, pivotY: 179.0, bodyR: 179.0, footOffset: 1.00 },
      voice: 'voiceInari',
      title: { role: 'perch', r: 20 }
    },
    {
      id: 'saddam',
      name: 'SADDAM',
      tagline: 'WAS ALWAYS THERE',
      about: ['A CRAWFISH THE SIZE OF A PLUM.', 'ALL TAIL, CLAWS AND PATIENCE.'],
      lockedAbout: ["HE'S HIDING.", 'CAN YOU FIND HIM?'],
      /* The mirror of Gerald's hunger, and the only other doodad who does
         anything about what falls: the hunger drags power-ups IN, the tail
         knocks hazards OUT. A crawfish tail is the fastest thing on him, so
         it is the part that gets there. It is deliberately blind to
         power-ups - a crawfish that batted the hot pepper away would be a
         curse wearing a gift's clothes.

         `reach` is how far it gets, and `cool` is how long it takes to come
         back. One flick takes ONE thing, and 2.5s is set against the rate
         the levels actually shed at: they start around 2.2-2.5s apart and
         floor out at 1.0-1.1, so early on he still gets nearly all of them
         and late on he gets roughly one in three and has to fly the rest
         himself. The ability thins out exactly as the pressure comes on,
         which is the right way round - 1.8s left him taking half of them at
         the floor, which was most of the danger of the last level gone. */
      ability: 'TAIL FLICK',
      abilityLive: true,
      abilityAbout: ['THE TAIL GETS THERE FIRST.', 'THEN IT NEEDS A MOMENT.'],
      flick: { reach: 28, cool: 2.5 },
      /* Not a price at all: he is FOUND. The level says WHICH plank he is
         hiding behind (tune.meetAt) and the roster says WHO is behind it;
         touching him is what opens the stall.

         It names the level now, where it used to be a bare `true`, because
         there is a second found doodad: KOA is in the popcorn on the Couch,
         and meetable() is handed the level that is asking so that it can
         tell whose world is whose. Without it the Garden's tenth stake
         would offer whichever of the two was still shut and first in the
         roster, which is to say the Garden would hand over the koala. */
      unlockMeet: 'garden',
      /* boiled-crawfish red - the one warm red in a roster of browns,
         greens, a grey and a blue, and it reads against the Garden's green
         as well as the coop's timber */
      accent: '#a4432a', accentDark: '#5e2415', accentLight: '#d4775a',
      sprite: { w: 384, h: 329, pivotX: 179.9, pivotY: 143.9, bodyR: 143.9, footOffset: 1.00 },
      /* Measured in SPRITE width, not body radius: his art is 2.67 body
         radii across, so at r 19 he is 51px wide (23.8 left of the pivot,
         26.9 right). The default wander of 26 then put him at -3.8 and
         walked him off the stage, and into Gerald's 68.9..170.7 besides.
         A shorter span and a home of 34 gives him 4.2..66.9 - on screen,
         and clear of where Gerald's art begins at 68.9. (250, the first
         guess, was behind the PLAY board, which is painted over him.) */
      voice: 'voiceSaddam',
      title: { role: 'walk', r: 19, homeX: 34, spanX: 6 }
    },
    {
      id: 'turd',
      name: 'TURD THE BIRD',
      tagline: 'EASY TO MISS',
      about: ['A SMALL BROWN BIRD.', 'THE NAME WAS NOT HIS IDEA.'],
      lockedAbout: ['SOMETHING SMALL IS IN HERE.', 'YOU MAY HAVE TO SQUINT.'],
      /* He is drawn smaller than everyone else, and that is the whole of
         his ability: there is less of him to hit. `size` scales both the
         hitbox and the body, together, so what the player sees is always
         what the planks test - and it is the base the lime multiplies, so
         a lime makes him smaller still (0.7 x 0.62 = 0.43: a 9px hitbox
         and an 11px body, still comfortably above anything that could
         tunnel through a cap or a twig).

         0.7 is the art, not a tuning choice: his source drawing is 0.693
         of Cookie's, and the trim tool normalises that away, so this puts
         it back. It is also the number that earns his keep as his ONLY
         ability. The room to time a flap in at the tightest gap is
         gap - hitbox - 48px of lift: 78 - 22 - 48 = 8px for everyone else,
         78 - 15 - 48 = 15px for him - more than Billy's slow fall and soft
         flap come to between them, which is 78 - 22 - 45.2 = 10.8. 0.85 -
         the "slightly" reading - would be 11px, a third of what a lime
         does, permanently, and the hardest unlock in the game paying out
         something you could not feel. And the bargain the lime already
         strikes applies to him all day: a smaller circle catches less, so a
         succulent, a can or a lime is about a fifth harder to take, and he
         has to hug a plank closer to meet anyone hiding behind one. */
      ability: 'PINT-SIZED',
      abilityLive: true,
      abilityAbout: ['LESS OF HIM TO HIT.', 'A LIME LEAVES EVEN LESS.'],
      size: 0.7,
      /* Three limes, and limes only grow in the Canopy: one eligible drop
         in eleven there is a lime. The price says where, because a player
         who cannot see where limes come from cannot chase them - and three
         is about one good run's worth once you are up there, which is the
         point of a price you can see the end of. */
      unlockLimes: 3,
      /* Cocoa: his art is one flat #805830 brown, and taken straight it is
         a third sandy brown on a rail that already has Gerald's and
         Maximus's. Pushed darker and redder it stays honest to the bird and
         reads as its own thing, warm against the canopy's green and dark
         enough not to be another tan. */
      accent: '#7b4f2c', accentDark: '#3f2612', accentLight: '#c48c5a',
      sprite: { w: 384, h: 330, pivotX: 219.0, pivotY: 165.0, bodyR: 165.0, footOffset: 1.00 },
      /* 13 is Cookie's 19 at 0.7: the perches are where he stands next to
         her, so this is where the difference has to hold up */
      title: { role: 'perch', r: 13 }
    },
    {
      id: 'koa',
      name: 'KOA',
      tagline: 'CAME OUT OF THE POPCORN',
      about: ['A KOALA. NOT A BEAR.', 'ASLEEP FOR MOST OF THIS.'],
      /* The RULE of his unlock lives here, on his own card, and not in
         requirement(): the price line stays one generic 'FIND HIM' for both
         of the found doodads, and each of them says in his own words what
         finding him actually asks. His asks for a clean dive, and the
         player is told so before they go, which is what makes the rule
         fair - nothing about it is hidden. */
      lockedAbout: ['SOMEBODY IS BOUNCING IN THE POPCORN.', 'GET HIM OUT WITHOUT TAKING A HIT.'],
      /* The SPRING, which is the literal reading of the word and the one
         the first pass talked itself out of. `bounce` is a rule about the
         flap and about nothing else: a flap taken while he is falling
         faster than `over` px/s gets `back` of the excess added to its
         lift. Everyone's flap SETS vy to -338 whatever he was doing a frame
         ago; his sets it to -338 minus 0.8 of whatever he was falling at
         over 420. A hover flap - the rhythm that holds a height, where he
         comes back down through his own line at 338 - is exactly everyone's
         flap, 48px of lift. Let him drop 50px under that line before the
         beat and he arrives at 480: 60 of excess, 48 of it back, a lift of
         63. A full-speed fall (545, which he reaches about 80px under the
         line) springs him 81 - a little short of double. That is how a
         rubber ball behaves, what it gets back being a share of what it
         came down with, and 0.8 is about what a good one keeps. It needs no
         gesture, because it is the same flap the thumb was already taking;
         and the player can see it, because he stretches on the rebound and
         the arc after it is plainly not the arc everyone else gets.

         It is NOT a death removed, and the reason is WHEN a flap acts. A
         flap turns him upward on the frame it lands, for him as for anyone;
         the spring only changes how high the arc after it goes. So the last
         moment he can save himself off the floor or a plank's cap is the
         same moment as everyone's, and what the extra buys him is
         altitude - which he had to dive to earn, and which, in a tight gap,
         kills him: 81px of spring in a gap with 56px of clearance is the
         upper plank. He dives where the air above him is open and flaps
         early where it is not, and that is a thing a player works out in
         one run. (The faster rise does clear a plank's face a hair sooner -
         about a pixel at room speed - which is the whole of its survival
         value, and it is only there after a dive that has put him under the
         top plank anyway.)

         What was rejected, across both passes. x1.5 on the sideways nudge
         went first: true to the word and invisible in play, and the owner
         said so. A bounce off the floor is Maximus's trot with a spring on
         it, and a bounce off the Living Room's lid deletes that room's whole
         novelty - each is a death removed, however it is dressed, and a
         death removed is Inari's spare life in another coat. A hard rebound
         off the Backyard's rafters is real and literal and has nowhere to
         happen in the Living Room, whose five bays end the run at the lid
         instead, so nearly half the game would never see it - and in the
         Backyard everybody already gets a small one (vy x -0.18 off the
         wall). A flap that ADDED to a rise, so that quick taps climbed
         faster, is the cut dash in a new coat: sudden, and pointed at the
         next plank. */
      ability: 'BOUNCE BACK',
      abilityLive: true,
      abilityAbout: ['THE HARDER HE FALLS,', 'THE HIGHER HE SPRINGS BACK UP.'],
      bounce: { over: 420, back: 0.8 },
      /* FOUND, like Saddam, and the value is the level he is found in -
         see meetable(). The Couch is the one bay with a floor worth hiding
         on: he is down in the popcorn, which is the only place the carpet
         can make a dive cost something. */
      unlockMeet: 'couch',
      /* Eucalyptus, NOT his grey. His art is 71% #afaca9, and a cool pale
         grey is already Inari's (#8d95a6) - a second grey light shaft on
         the rail would simply read as hers, and the accent's whole job is
         telling the stalls apart at a glance. A koala's one other colour is
         the leaf he is holding, and a silvery blue-green is clear of
         Pepper's bottle green (#3f6b52, which is darker and yellower) and
         of Billy's blue. */
      accent: '#5c9d94', accentDark: '#2f5a54', accentLight: '#9fd4cb',
      sprite: { w: 377, h: 384, pivotX: 191.6, pivotY: 192.0, bodyR: 179.9, footOffset: 1.07 },
      title: { role: 'perch', r: 19 }
    },
    {
      id: 'roller',
      name: 'ROLLER',
      tagline: 'NEVER CHECKED, NEVER CLAIMED',
      about: ['A CARRY-ON WITH ONE GOOD WHEEL.', 'KNOWS EVERY CAROUSEL BY NAME.'],
      lockedAbout: ['SOMETHING ON WHEELS IS PARKED HERE.', 'IT WANTS IT HOT AND IT WANTS IT SOUR.'],
      /* The DURATION axis: nobody had ever scaled how LONG a power-up
         lasts. `carry` multiplies both timers - the heat's 6.5s becomes 8.8
         and the lime's 7.0 becomes 9.45 - and because PlayScene reads those
         times through accessors rather than the constants, the x1.6 top-up
         caps scale with them for free. That matters more than it sounds:
         without it his gauge would start past the end of its own bar and a
         second pickup would clip his first seconds off.

         1.35 and not 1.5, because the two power-ups are not worth the same
         to him. The heat is double-edged - longer heat is longer at 1.55x
         room speed, so stretching it is as much a dare as a gift - while
         the lime is pure gain and costs nothing at all. So the number is
         set against the LIME: 35% of seven seconds is about what Billy's
         slow fall is worth in a tight gap, for a few more planks. And
         nothing here survives a mistake, which is what keeps it clear of
         Inari's axis. */
      ability: 'CARRY-ON',
      abilityLive: true,
      abilityAbout: ['WHAT HE PICKS UP, HE PACKS.', 'THE HEAT AND THE LIME LAST LONGER.'],
      carry: 1.35,
      /* Neither collected nor scored: DONE. The engine reports the deed by
         this name and knows nothing whatever about what it opens, so the
         roster keeps the only copy of that fact - and the save remembers
         the DOODAD, in the same list the found ones use, because holding
         both at once either happened or it did not. It suits a carry-on
         more than it suited the donkey: the deed is holding two power-ups
         at once, and holding on to things is his whole ability.
         His until 2026-10-10 was three QUARTERs off the Desk; a save that
         paid them keeps him - metIds() says how. */
      unlockDeed: 'hot-and-sour',
      /* the room the deed can actually be done in - both bays that shed a
         heat and a sour are the Living Room's - so his price line can say
         YOU ARE NOT THERE YET until its door is open, as the found ones do.
         Data rather than a lookup, because a deed names no level. */
      deedRoom: 'livingroom',
      /* The HANDLE, and the quarter. His art is 83% one near-black,
         #2c2c2c, and 96% near-black all told, so a near-black accent is a
         hole in the coop's dim brown and an invisible light shaft behind
         him. The first pass tied a pink ribbon to him instead - the bag
         nobody can find on the carousel - and the owner did not get it,
         which is the one test an accent has to pass: it reads at a glance
         or it is not working. So this one is motivated by what is actually
         on him. The only thing on the sprite that is not black is the
         telescoping handle, #dad9d3, and the quarter he used to cost - the
         Desk still sheds them; both are silver.

         Billy's note turns the other way here. His near-white was refused
         because a white shaft behind a white sprite is no shaft at all;
         behind a BLACK sprite it is the sharpest silhouette on the rail. It
         is kept clear of the two pale things it could be mistaken for by
         temperature: UI.C.ink (#f2e6c8) is cream and Inari's #cdd6e6 is
         cold and blue, and this is neither - a neutral steel, a shade
         lighter than the handle so it reads as light and not as more
         suitcase. */
      accent: '#a7a6a0', accentDark: '#55544f', accentLight: '#e4e3dd',
      sprite: { w: 315, h: 384, pivotX: 158.9, pivotY: 197.8, bodyR: 155.8, footOffset: 1.13 },
      /* Measured the way Saddam's was, in SPRITE width rather than body
         radius: at r 17 his art reaches 17.3 left and 17.0 right of the
         pivot, so a home of 460 with a span of 2 keeps him inside
         440.7..479 - on the stage, and clear of Maximus, whose r 22 art
         reaches x 440 at the far end of his own wander. The floor to the
         left of the menu column is full (Saddam 4..67, Gerald 69..171) and
         the column paints its boards over anybody standing in it, so the
         right edge is the only floor left to give him. */
      title: { role: 'walk', r: 17, homeX: 460, spanX: 2 }
    },
    {
      id: 'donkey',
      /* Ten characters, which at the card's heading scale of 3 measures
         177px against drawOpenCard's NAME_SPAN of 168 - so his name DOES
         step down to scale 2, the same step TURD THE BIRD's 231px already
         takes, and the heading band is sized for it. Nine characters or
         fewer (159px) would have held scale 3; the name is worth more than
         the size. */
      name: 'DONKEY JOE',
      tagline: 'LOUD IN BOTH DIRECTIONS',
      about: ['AN INFLATABLE DONKEY WITH A LOT OF TEETH.', 'HAS NEVER ONCE BEEN WRONG.'],
      lockedAbout: ['SOMETHING IN HERE IS GRINNING.', 'IT WANTS A SCORE WORTH GRINNING AT.'],
      /* SQUALL. An inflatable donkey in a strong wind does not fall: he is
         carried. `squall` is the HOLD - while the heat runs (spicy > 0)
         gravity does not apply to him at all, he keeps the height he was
         caught at, and UP and DOWN steer him: held UP climbs, held DOWN
         sinks, both or neither holds. LEFT and RIGHT nudge as they always
         do. A tap of flap is not a flap under the hold - its 338 off a tap
         would punch him 48px up, which is the one thing the hold promises
         not to do. When the heat runs out the wind drops and the fall comes
         back, from rest or a climb and never from a descent.

         It is on the HEAT because the heat is the one timed event every
         bay sheds, so the ability is level-agnostic, and the gauge already
         counts it down - the end of the hold is a thing the player can see
         coming, which a rule that takes gravity away has to be. The heat is
         otherwise the heat: it still doubles the plank and still smashes a
         plain drop, and its length is the same 6.5s everyone's is.

         The numbers, which PlayScene reads off this field and nowhere else.
         `rise` 150px/s: at speedMax 178 x 2.0 = 356px/s planks come every
         0.51s, and between two of them the gap's centre moves at most
         gapDrift 60, so 76px of reach clears the worst case by 16. `accel`
         1100px/s^2 is the sideways nudge's shape - full speed in 0.14s and
         10px to stop - inside the 28px a 78px gap leaves around a 22px
         hitbox, so a steer starts and stops where the thumb meant it to.
         `speed` 2.0 stands in for SPICY_SPEED 1.55 for him alone: the
         room's hurry is the WHOLE price of a heat that no longer threatens
         to drop him, so it has to be felt - and not 2.1, because 72px of
         reach against a 60px drift is too thin to call fair.

         Nothing is made safe. The floor still kills, and a killing lid
         still kills: he is steered into them now rather than pulled, so
         the death is his. A dead Joe falls like anyone - die() puts the
         heat out, and the hold goes with it.

         Blue, because it is a wind and the owner said so: every colour the
         heat paints - the wash, its edges, the glow, the streaks, the
         embers, the catch's flash, the hot score, the shout and the gauge -
         is a key on this field, his accent and its two tints, so PlayScene
         swaps them in with `sq ? sq.x : FX.y` and never learns whose they
         are. More streaks (36 against 14), longer and faster, is the STRONG
         in strong wind. The warn is spoken at the catch, not at the first
         flap (abilityWarn's slot): the hold starts mid-run, and a sentence
         about not falling means nothing to a doodad still falling.

         It reads an input, the one ability that does - the header says why
         the owner allowed it where he cut the dash.

         HELIUM WAS HIS UNTIL 2026-10-10 - the pull turned over, the flap
         pushing down, and `pay` 2 on every plank as hazard pay for a thumb
         that had to unlearn itself. The owner took it off him. Both fields
         live on in the engine as data for a later doodad, and the reasons
         they were built are still written beside them in js/scene_play.js. */
      ability: 'SQUALL',
      abilityLive: true,
      abilityAbout: ['WHEN IT GETS HOT HE STOPS FALLING.', 'UP, DOWN, AND THE ROOM FLIES BY.'],
      squall: {
        speed: 2.0,            /* room multiplier while hot, in SPICY_SPEED's place */
        rise:  150,            /* px/s, the vertical hold's full speed            */
        accel: 1100,           /* px/s^2, approach() step toward the wanted vy    */
        streaks: 36,           /* wind lines kept alive, against the heat's 14    */
        hi:   '#dcd8ff', mid: '#a39cf0', low: '#5b4de0',   /* streaks, embers, burst */
        wash: '#2c2380', edge: '#5b4de0',                   /* the room wash and its two edges */
        glow: '163,156,240', glowEdge: '91,77,224',         /* r,g,b for the radial gradient */
        flash: '#dcd8ff',                                   /* the catch's one-frame wash */
        ink: '#a39cf0', inkPop: '#dcd8ff', outline: '#1a1450',  /* the hot score */
        gauge: { panel: '#120f3a', edge: '#2c2380', base: '#5b4de0',
                 mid: '#8f85f2', top: '#dcd8ff', label: '#a39cf0' },
        label: 'SQUALL',                                    /* gauge caption: 'SQUALL  X2' */
        shout: 'SQUALL!', sub: 'DOUBLE POINTS. NO FALLING.',
        warn: ['\u25B2\u25BC SQUALL \u25B2\u25BC', 'NO FALLING. UP AND DOWN.']
      },
      /* A score: 35, between Billy's 25 and Alpha Roostah's 50. He used to
         cost the hot-and-sour deed (Roller's now);
         a save that did the deed keeps him - metIds() says how. */
      unlockAt: 35,
      /* His own blue, pushed to indigo. The art is 78% #2d00fe, and taken
         straight it sits on the rail beside Billy's #4f8fd0 as a second
         blue with nothing to tell them apart. Darker, and a step toward
         violet, it is unmistakably the donkey and not the biro, and it
         still reads against the coop's brown. */
      accent: '#5b4de0', accentDark: '#2c2380', accentLight: '#a39cf0',
      sprite: { w: 384, h: 335, pivotX: 208.8, pivotY: 172.4, bodyR: 162.4, footOffset: 1.00 },
      title: { role: 'perch', r: 19 }
    },
    {
      id: 'capybara',
      name: 'CAPYBARA',
      tagline: 'HAS NOWHERE TO BE',
      about: ['SOMETHING WILL SIT ON HIM.', 'HE WILL ALLOW IT.'],
      lockedAbout: ['SOMETHING IN HERE IS VERY CALM.', 'IT WOULD LIKE THREE OF ITS OWN.'],
      /* The TEMPO axis: how much of the heat's hurry he simply declines.
         `calm` is the FRACTION refused rather than a speed, so SPICY_SPEED
         1.55 becomes 1 + 0.55 * (1 - 0.5) = 1.275 for him. The streaks, the
         wash and the glow all still read off `heat` and not off the speed,
         so a hot run still LOOKS exactly as hot as it is; it just does not
         run as hard.

         0.5 and not 1.0: the heat's whole cost is the speed, so refusing
         all of it would turn every hot drop into a free double and the
         power-up into a pure gift. Half is the number at which a hot run is
         still a faster run than a cold one - he pays, he just pays half.
         Not Cookie's axis either, because the points are untouched: he has
         longer in which to earn the same doubles, not more of them. */
      ability: 'UNHURRIED',
      abilityLive: true,
      abilityAbout: ['THE HEAT STILL DOUBLES HIS POINTS.', 'IT ONLY HALF HURRIES THE ROOM.'],
      calm: 0.5,
      /* Three of his own, which the Mantle sheds. The CAPYBARA achievement
         counts the same pickup in its own ledger and the two complete on
         the same catch, which is deliberate rather than an oversight: the
         unlock currency is counted HERE because a wiped or corrupted
         achievements file must never be able to take a doodad away. */
      unlockGold: { name: 'CAPYBARA', need: 3, where: 'mantle' },
      /* Reed olive, NOT his butter yellow. The art is 75% #fefbab, which is
         Billy's near-white problem over again - a white light shaft behind
         a pale sprite - and a true gold would vanish into UI.C.gold on
         every price and every score it got printed beside. He is a
         riverbank animal, so the yellow pushed green is the reeds he is
         sitting in, and a yellow-green is clear of Gerald's tan (#a3803f,
         32 points less green) and of both of the greens. */
      accent: '#98a63a', accentDark: '#535c1b', accentLight: '#cdd57a',
      sprite: { w: 369, h: 384, pivotX: 184.6, pivotY: 188.8, bodyR: 184.6, footOffset: 1.02 },
      title: { role: 'perch', r: 20 }
    },
    {
      id: 'teef',
      name: 'TEEF',                                        /* 4 ch, 69px at scale 3: holds scale 3 (NAME_SPAN 168) */
      /* The one tagline on the rail that is DIALOGUE rather than a fact.
         Every other card states something about the doodad; his is a line
         spoken AT you, which is right for the one doodad who is a movie -
         and it is a warning, which is what his ability needs the gold line
         for. At 236px it is the widest tagline here (NEVER CHECKED, NEVER
         CLAIMED is 194) and still clear of the chevrons, which sit at y 184
         on a row the tagline at y 198 does not share. */
      tagline: "YOU'RE GOING TO NEED A BIGGER BOAT",       /* 34 ch, 236px at spacing 2 (charselect :517), gold */
      about: ['A SHARK. HE USED TO BE A DRAWING.',         /* 33 ch, 197px */
              'HE IS STILL MOSTLY TEETH.'],                /* 25 ch, 149px */
      lockedAbout: ['SOMETHING IS CIRCLING UNDER THE FLOOR.',   /* 38 ch, 227px */
                    'THE WAY DOWN IS A FUNNEL. LAND IN IT.'],   /* 37 ch, 221px */
      /* THE ROUTE AXIS - the header says what it is. The floor beside a
         plank is water for 80px before its face and under it he cannot be
         touched, and the plank he swims under pays him nothing while still
         counting as distance, so the level gets no easier for him: he buys
         a plank he could not have threaded with the point it would have
         paid. 80 and not more because the water has to be a decision made
         before the plank, not a floor he lives on. */
      ability: 'GOES UNDER',                               /* 'ABILITY: GOES UNDER' 19 ch, 113px */
      abilityLive: true,
      abilityAbout: ['BESIDE A PLANK, THE FLOOR IS WATER.',     /* 35 ch, 209px */
                     'UNDER IT HE IS SAFE AND PAID NOTHING.'],  /* 37 ch, 221px */
      dive: 80,
      /* No abilityWarn. The first-flap slot shows ONE fact, and in the
         Living Room the lethal lid is the bigger one; his rule is drawn on
         the floor instead, where he needs it. */
      /* Neither collected nor scored, and not found either: CAUGHT. The
         level says only that it has a hole in its floor - which doodad is
         behind it is this roster's business, exactly as unlockMeet works -
         and the save remembers the DOODAD in the same 'met' list the found
         and the deed ones use, because a catch either happened or it did
         not. */
      unlockChase: 'whiteboard',
      /* His own slate, one step darker and cooler. The art's dominant is
         #5c6470 and taken straight it is neither Inari's #8d95a6 nor
         Roller's #a7a6a0 by enough to tell at a glance on the rail; pushed
         down and blue it is unmistakable, and on the rail the darkest grey
         is the shark. The teeth cream was refused for Billy's reason (a
         near-white sprite on a white board) and the gum maroon for
         Saddam's - his #a4432a is two stalls away. */
      accent: '#5a6878', accentDark: '#2e3640', accentLight: '#aebbc8',
      sprite: { w: 330, h: 384, pivotX: 168.9, pivotY: 192.0, bodyR: 161.4, footOffset: 1.19 },
      title: { role: 'perch', r: 19 }
    },
    {
      id: 'baby',
      name: 'BABY BURRITO',                                /* 12 ch: 213px at scale 3, so the card steps it to 2 (142px), as it does TURD THE BIRD */
      tagline: 'HANGS ON FOR DEAR LIFE',                   /* 22 ch, 152px at spacing 2 */
      about: ['A BREAKFAST BURRITO, VERY NEW.',              /* 30 ch, 179px */
              'WRAPPED TIGHT. GRIPS TIGHTER.'],             /* 29 ch, 173px */
      /* The rule, in his own words, for Koa's reason: the price line stays
         generic and the card says what the rescue actually asks. */
      lockedAbout: ['SOMEBODY SMALL IS STUCK IN THE CEILING.',   /* 39 ch, 233px */
                    'CARRY HIM FIFTEEN PILLARS. DO NOT FALL.'],  /* 39 ch, 233px */
      /* THE LANE, the owner's own pick for him - see the header for why it
         was given back once and what is different now. 1.75 on the sideways
         nudge's speed AND its acceleration: 116px/s becomes 203, still
         reached in 0.13s. That is faster than any room scrolls (112..178),
         which is why it can be felt - and it is still only sideways inside
         the same 272px of lane, so it buys time to dodge a drop, reach a
         pickup or set up a gap, and makes nothing survivable that was not.
         PlayScene draws the lean and the afterimage off the same field;
         nothing reads his id. */
      ability: 'THROWABLE',
      abilityLive: true,
      abilityAbout: ['SMALL ENOUGH TO THROW AROUND.',           /* 29 ch, 173px */
                     'HE CROSSES THE ROOM FAST.'],              /* 25 ch, 149px */
      fling: 1.75,
      /* RESCUED, which is the eighth kind of price. The level says WHEN he
         drops (tune.rescueAt, and tune.rescueFor for how long he holds on)
         and the roster says WHO; the engine carries him, makes the carrier
         heavy, and calls noteMeet when he lets go of his own accord. A death
         while he is aboard loses him for that run and nothing else - he is
         back in the ceiling on the next one. */
      unlockRescue: 'table',
      /* Egg yolk, from his filling. His tortilla is a third tan on a rail
         that already has Cookie's, Gerald's and Maximus's; a clear warm
         yellow is held by nobody (Capybara's olive is the nearest, and much
         greener). Saturated on 2026-11-06 (was #d9b22a / #7d6412 / #f4dc76)
         when Pollos's lemon came in beside it: the owner kept Pollos's and
         moved this one, "a little more saturated yellow". The same hue; the
         light shade, which is the one the screens print his name in, also
         came down a little, since at full saturation it was still a pale
         yellow beside Pollos's pale lemon. */
      accent: '#f9c50a', accentDark: '#8b6c04', accentLight: '#ffd747',
      sprite: { w: 358, h: 384, pivotX: 178.9, pivotY: 192.0, bodyR: 178.9, footOffset: 1.07 },
      /* a baby: smaller than the rest on the porch, a size the run itself
         never sees (no `size` field - that is Turd's axis, and a hitbox) */
      title: { role: 'perch', r: 15 }
    },
    {
      id: 'hotwing',
      name: 'HOT WING',                                    /* 8 ch, 141px at scale 3 */
      tagline: 'STILL SMOKING',                            /* 13 ch, 89px at spacing 2 */
      about: ['A CHICKEN WING, EXTRA HOT.',                  /* 25 ch, 149px */
              'HAS NOT STOPPED SMOKING SINCE THE FRYER.'],  /* 40 ch, 239px */
      /* the second line is a hint and not the price again, and it names no
         room: the help arrives with the Dining Room, which a locked card
         must not give away to a player who has never seen it */
      lockedAbout: ['SOMETHING IN HERE IS RUNNING HOT.',         /* 33 ch, 197px */
                    'IT ONLY COMES OUT FOR A HOT STREAK.'],      /* 35 ch, 209px */
      /* THE ODDS - every number here is the owner's, reached by playing it,
         2026-10-18:
           x4, spacing 2      "really easy" (3.9 times the hot drops)
           x1.5, spacing 4    still "super easy": he stacked heat on heat,
                              the drops stopped mattering (the heat smashes
                              them) and the score ran away
           + a 5s heat        his pick of four costs, and then x1.5 was "much
                              too low" against it; x2.5 followed
           x3, spacing 4      today, with the heat back at everybody's 6.5s
         So the last call was for MORE of the heat at the full length, and
         the shorter heat is gone rather than kept as data nobody sets. Only
         the drop spawner reads the odds, so they do nothing in the three bays
         that shed no hot drops (the Canopy, the Mantle, the Bar) and nothing
         to the Fort's red pellets, which are the Cupmen's business. */
      ability: 'SPICE ADDICT',
      abilityLive: true,
      abilityAbout: ['THE SKY KNOWS WHAT HE LIKES.',             /* 28 ch, 167px */
                     'SPICY DROPS COME FAR MORE OFTEN.'],        /* 32 ch, 191px */
      addict: { odds: 3, gap: 4 },
      /* in his burning pair for as long as the heat lasts, and shouting on
         every hot catch - both owner's asks, both read off these fields */
      hotFrames: true,
      hotCall: 'leeroy',
      /* A STREAK, the ninth kind of price: five hot drops caught in a row,
         each before the heat from the last runs out. As the game sheds them
         that is a lottery - after a hot drop the sky must drop four ordinary
         things, and simulated with a perfect catcher only the Couch and the
         Floor ever reached five - so once THE DINING ROOM is open the sky
         helps (the owner's rule): while he is still owed, every hot catch
         makes PlayScene send the next one in time. Before that room the odds
         are the level's own, and once he is earned they are again. */
      unlockStreak: { need: 5, assistAfter: 'diningroom' },
      /* HOT RED, the owner's ask (2026-10-18) over the flame orange it
         shipped with. Saddam's red is a brick, #a4432a - dull and brown -
         so this one is pushed as far the other way as a red goes: pure,
         bright and only a touch warm, his body's own red lit up. The light
         shade is the one his name is written in on the card, so it stays a
         red too: #ff6a4a was tried first and read as coral. */
      accent: '#e3241b', accentDark: '#7e0d07', accentLight: '#ff4636',
      sprite: { w: 384, h: 362, pivotX: 208.6, pivotY: 185.6, bodyR: 137.7, footOffset: 1.00 },
      /* a perch and not a patrol: the Coop title places a patroller off
         homeX/homeY of his own, and a perch is a seat the scenery hands out */
      title: { role: 'perch', r: 19 }
    },
    {
      id: 'alpha',
      name: 'ALPHA ROOSTAH',                               /* 13 ch: 231px at scale 3, so the card steps it to 2 (154px) */
      tagline: 'RULES THE ROOST',                          /* 15 ch, 103px at spacing 2 */
      about: ['SHADES ON. CHAIN ON.',                         /* 20 ch, 119px */
              'NOT ONE FEATHER OUT OF PLACE.'],             /* 29 ch, 173px */
      lockedAbout: ['SOMEBODY IN HERE THINKS HE RUNS THE PLACE.',   /* 42 ch, 251px */
                    'HE ONLY RESPECTS A BIG SCORE.'],               /* 29 ch, 173px */
      /* THE BERTH: the planks themselves make way for him. As a plank comes
         within `reach` px of his front, both of its caps ease back `push` px
         over `ease` seconds - the top one up, the bottom one down - so its
         gap is 2 x push wider by the time he is in it, and an orange aura
         says so while it happens. 7 a cap, +14 px in all, is the owner's
         number after playing it at 4 (+8, which matched Turd: 12-19% fewer
         hits than Pepper against Turd's 11-18%). In the tightest gaps a
         doodad has about 8 px of room to time a flap; Turd's small body makes
         that 15, and this makes it 22. It only ever widens, and only ahead of
         him: a cap never moves toward him, and the spawner's 34 px of column
         always leaves room for 7 above AURA_STUB. */
      ability: 'ALPHA AURA',
      abilityLive: true,
      abilityAbout: ['THE PILLARS MAKE WAY FOR HIM.',            /* 29 ch, 173px */
                     'EVERY GAP OPENS A LITTLE WIDER.'],         /* 31 ch, 185px */
      aura: { push: 7, reach: 96, ease: 0.3 },
      /* the next score in the line, after Maximus 15, Billy 25 and Donkey Joe
         35 - the owner's number */
      unlockAt: 50,
      /* His orange, which is also his aura's: the body is a saturated
         #f07020 and nobody on the rail is that orange - Cookie's #c9873c is
         a tan, and Hot Wing went to red. */
      accent: '#ee7a1c', accentDark: '#7a3808', accentLight: '#ffb060',
      sprite: { w: 384, h: 364, pivotX: 233.2, pivotY: 214.3, bodyR: 148.7, footOffset: 1.00 },
      /* a rooster on a roost */
      title: { role: 'perch', r: 19 }
    },
    {
      id: 'crow',
      name: 'CROW',                                        /* 4 ch, 69px at scale 3 */
      tagline: 'NEVER FLIES ALONE',                        /* 17 ch, 117px at spacing 2 */
      about: ['BLACK AS A SPENT MATCH.',                     /* 23 ch, 137px */
              'HE KNOWS PEOPLE WHO KNOW PEOPLE.'],          /* 32 ch, 191px */
      lockedAbout: ['SOMETHING IS WATCHING FROM THE RAFTERS.',   /* 39 ch, 233px */
                    'IT WANTS TO SEE YOU HOT AND SPINNING.'],    /* 37 ch, 221px */
      /* THE CHOICE: every `every` pillars passed (pillars, not score - the
         owner's words) two smaller crows fly in and glide alongside him, one
         `gap` px above and one below, each with one of the LEVEL'S OWN
         power-ups in its talons - two different kinds where the level has
         two or more, both the same where it has only one (the Coop's heat).
         They drift with him at up to `follow` px/s, which keeps them clear
         of ordinary flying and lets a deliberate climb or dive catch one;
         the moment either gift is taken both fly off, and the other goes
         with them. They never stack: a tenth pillar that finds them still
         there sends nobody. 72 at 160 px/s is the owner's pick after 56
         measured too easy to grab by accident - js/scene_play.js has the
         numbers. */
      ability: 'ORDNANCE',
      abilityLive: true,
      abilityAbout: ['EVERY TEN PILLARS HIS CREW FLIES IN',      /* 35 ch, 209px */
                     'WITH TWO POWER-UPS. TAKE ONE.'],           /* 29 ch, 173px */
      ordnance: { every: 10, gap: 72, follow: 160 },
      /* DONE, like Roller: the heat and the spin at the same instant. The
         engine reports 'hot-and-spun' by name and never learns what it buys.
         The Ceiling and the TV shed both, and both are in the Dining Room. */
      unlockDeed: 'hot-and-spun',
      deedRoom: 'diningroom',
      /* violet, off his eyes. His body is near-black and a near-black accent
         is a hole in the coop (Roller's lesson); Donkey Joe's indigo is
         #5b4de0, and this sits a clear 30 degrees round from it. */
      accent: '#8b3fd9', accentDark: '#45156e', accentLight: '#c99bf5',
      sprite: { w: 384, h: 345, pivotX: 211.5, pivotY: 172.5, bodyR: 172.5, footOffset: 1.00 },
      title: { role: 'perch', r: 19 }
    },
    {
      id: 'buster',
      name: 'BUSTER',                                      /* 6 ch, 105px at scale 3 */
      tagline: 'BE KIND, REWIND',                          /* 15 ch, 103px at spacing 2 */
      about: ['A ROBOT FROM THE VIDEO SHOP.',                /* 28 ch, 167px */
              'NEVER RETURNED. NEVER LATE.'],               /* 27 ch, 161px */
      lockedAbout: ['SOMEBODY IS ON THE TV WHO SHOULD NOT BE.',  /* 40 ch, 239px */
                    'CATCH HIM BEFORE THE PICTURE BREAKS UP.'],  /* 39 ch, 233px */
      /* THE TAPE - the one ability that runs the LEVEL backwards, and the
         owner's own design ("Please rewind your tape!"), with its loopholes
         closed by his four picks of 2026-10-22. Holding LEFT, after a 0.3s
         CLUNK (so it is never a last-instant escape), plays the last `span`
         seconds of the level backwards at `rate` x: pillars back the way
         they came, drops back up to the ceiling, splats unsplatting. It is
         a recording, so it is exactly what happened; letting go plays the
         same tape forward until he has caught up, then the level is live
         again. Buster himself is never rewound, nor are his power-up clocks,
         and nothing he caught comes back. A pillar pays once each way - the
         forward pass as ever, the first time it is rewound past him too -
         so going back pays the way going forward does and see-sawing pays
         nothing. js/scene_play.js, "the tape", is the whole of it. */
      ability: 'REWIND',
      abilityLive: true,
      abilityAbout: ['HOLD \u25C0 AND THE LEVEL REWINDS.',     /* 31 ch, 185px */
                     'THE LAST 30 SECONDS. NO FURTHER.'],        /* 32 ch, 191px */
      abilityWarn: ['\u25C0\u25C0 PLEASE REWIND \u25C0\u25C0', 'HOLD \u25C0 TO PLAY THE LEVEL BACKWARDS'],
      rewind: { span: 30, rate: 1.5, clunk: 0.3 },
      /* FOUND, on THE TV: he comes on air once a run on a channel nobody
         tunes to, and is caught by flying through his picture like a
         broadcast power-up - unless a fault scrambles him first (js/tv.js,
         makeMeet; his window is the TV's tune.meetAt / meetSpan). */
      unlockMeet: 'tv',
      /* DEEP BLUE, the owner's ask (2026-10-22) over the phosphor green it
         was built with - the blue of a VCR's blank screen. Billy's blue is a
         soft sky, #4f8fd0 with a pale #9fc8ee name, so this one stays deep
         and saturated all the way up: the light shade is the one his name
         is written in on the card, and a pale blue there would read as
         Billy's. */
      accent: '#0058ff', accentDark: '#00287a', accentLight: '#3d84ff',
      sprite: { w: 338, h: 384, pivotX: 168.8, pivotY: 170.6, bodyR: 160.9, footOffset: 1.00 },
      title: { role: 'perch', r: 19 }
    },

    /* ============================================ THE KITCHEN'S FIVE

       Asked for together on 2026-11-05 with nothing but the art: "come up
       with them yourself ... connected to their themes ... all connected to
       the Kitchen". One to a bay, as the Dining Room's mostly were: Pollos
       the Island, Cobb the Counter, Hatchling the Fridge, Rocky the
       Dishwasher, and Pickle the room as a whole, because the sour he is
       bought with falls in four of its five bays. Every price and every
       ability below is a first go, built to be played and sent back. */
    {
      id: 'cobb',
      name: 'COBB',                                        /* 4 ch, 69px at scale 3 */
      tagline: 'FRESH OUT OF THE MICROWAVE',               /* 26 ch, 180px at spacing 2 */
      about: ['A CHICK IN A BUCKET OF POPCORN.',            /* 31 ch, 185px */
              'HALF OF HIM IS BUTTER.'],                    /* 22 ch, 131px */
      lockedAbout: ['SOMETHING IS POPPING IN A MICROWAVE.',     /* 36 ch, 215px */
                    'CATCH WHAT COMES OUT OF IT.'],             /* 27 ch, 161px */
      /* WHAT A SMASHED DROP IS WORTH. Everybody's heat bursts a plain drop
         flown into; his bursts it into popcorn, and each one pays `pay` -
         to the score and never to the pace, for the reason `pay` gives in
         js/scene_play.js: the level must not hurry for his points. It costs
         what the heat always costs, the room at x1.55, and he only earns it
         by flying INTO things on purpose while the clock runs down.
         Two a pop since 2026-11-06, the owner's note after playing it:
         "just to even things out a little bit". */
      ability: 'HOT POP',
      abilityLive: true,
      abilityAbout: ['WHILE HOT, EVERY DROP HE BURSTS',          /* 31 ch, 185px */
                     'POPS INTO TWO POINTS.'],                   /* 21 ch, 125px */
      pop: { pay: 2 },
      /* FOUND, on THE COUNTER: once a run a microwave on its shelf dings,
         opens, and throws out popcorn instead of sparks - and him with it,
         fluttering down through the bay to be caught (js/counter.js,
         makeMeet; his window is the Counter's tune.meetAt / meetSpan). */
      unlockMeet: 'counter',
      /* PLUM, off the print on his bucket. His yellow is Baby Burrito's
         and Capybara's, the bucket's kraft is Gerald's and Cookie's, and a
         popcorn white is Billy's near-white problem; nobody on the rail is
         a purple this red (Crow is violet, Donkey Joe indigo). */
      accent: '#7d4f7a', accentDark: '#45284a', accentLight: '#b48ab0',
      sprite: { w: 355, h: 384, pivotX: 189.9, pivotY: 201.1, bodyR: 165.4, footOffset: 1.11 },
      title: { role: 'perch', r: 19 }
    },
    {
      id: 'rocky',
      name: 'ROCKY',                                       /* 5 ch, 87px at scale 3 */
      tagline: 'WASHED THE HOT SAUCE OFF',                 /* 24 ch, 166px */
      about: ['A RACCOON WITH A PLAN.',                      /* 22 ch, 131px */
              'THE PLAN DID NOT SURVIVE THE RINSE.'],       /* 35 ch, 209px */
      lockedAbout: ['A MASKED THING IS WASHING ITS DINNER.',    /* 37 ch, 221px */
                    'GET HOT. THEN GET IT WASHED OFF.'],        /* 32 ch, 191px */
      /* WHAT A HOT DROP IS, TO HIM - the owner's story: a raccoon who
         washed the hot sauce off a burrito before he ate it. He never gets
         hot. A hot drop puts him on a WAVE: the room runs under him at
         `speed` px/s for `pillars` planks, he is carried along the gap line
         with his hands off, nothing can touch him, and each plank pays what
         any plank pays ("like the spicy run just takes care of itself for
         him and carries on", 2026-11-06). It paid the heat's double until
         the owner took that off, 2026-12-06: the ride is the reward. Seven, because a standard heat passes six to eight
         (5.7 ten seconds into a run, 8.5 a minute in) and the owner asked
         for "however many pillars most doodads average on a single spicy";
         600 is three planks a second, fast enough to be "immediately" and
         slow enough that each one is seen going by. A second hot drop
         mid-ride tops the count up the heat's way (+4, never past 11). He
         is never hot, so no streak, no HOT + anything deed and no fizzled
         freeze is his to earn. PlayScene's "the wave" is the whole of it. */
      ability: 'RINSE CYCLE',
      abilityLive: true,
      abilityAbout: ['A HOT DROP IS A WAVE THAT CARRIES HIM',    /* 37 ch, 221px */
                     'SEVEN PILLARS, HANDS OFF.'],               /* 25 ch, 149px */
      wave: { pillars: 7, speed: 600 },
      /* DONE, like Roller and Crow: hot, and then into a spray arm's jet,
         which only THE DISHWASHER has. The engine reports 'hot-and-rinsed'
         from jetPush and never learns what it opens; nothing about the
         Dishwasher changes for anybody. */
      unlockDeed: 'hot-and-rinsed',
      deedRoom: 'kitchen',
      /* SALMON - hot sauce run thin under a tap. His greys are Inari's,
         Roller's and Teef's; this is far paler than Hot Wing's red and
         pinker than Saddam's brick. */
      accent: '#e0707a', accentDark: '#7e2e3a', accentLight: '#f7a9b0',
      sprite: { w: 384, h: 347, pivotX: 205.7, pivotY: 170.3, bodyR: 170.3, footOffset: 1.00 },
      title: { role: 'perch', r: 20 }
    },
    {
      id: 'hatchling',
      name: 'HATCHLING',                                   /* 9 ch, 159px: holds scale 3 */
      tagline: 'ANY MINUTE NOW',                           /* 14 ch, 96px */
      about: ['AN EGG. MOSTLY STILL AN EGG.',                /* 28 ch, 167px */
              'ONE WING OUT. WORKING ON IT.'],              /* 28 ch, 167px */
      lockedAbout: ['SOMETHING IN HERE IS STILL IN ITS SHELL.', /* 40 ch, 239px */
                    'GET FROZEN AND BREAK OUT. THREE TIMES.'],  /* 38 ch, 227px */
      /* IMPRINTED, the owner's pick (2026-11-06): the first timed gift he
         catches in a run - heat, lime or spin - is MOM, and every other
         gift after it (the other two kinds, a +5, a spare life) brings
         `share` of Mom's full time on top of its own: 2.6 s of heat, 2.8 of
         lime, 2.4 of spin, topping her up under the heat's x1.6 cap if she
         is running. One of Mom's own kind is just itself. A dose is not a
         catch - no banner, no streak, no deed, no lime counted; PlayScene's
         "the imprint" has the flags that keep the HOT + SOUR and HOT + SPIN
         prices honest. 0.4, so a dose is plainly less than a catch. No
         `size` field: still an ordinary egg on the rail. */
      ability: 'IMPRINTED',
      abilityLive: true,
      abilityAbout: ['THE FIRST HEAT, LIME OR SPIN IS MOM.',      /* 36 ch, 215px */
                     'EVERY OTHER GIFT BRINGS A BIT OF MOM.'],   /* 37 ch, 221px */
      imprint: { share: 0.4 },
      /* DONE: frozen by the Fridge's cold snap and out the other side -
         three pillars passed in the ice, the way an egg gets out of a
         shell. Reported from shatterIce when the ice is EARNED, so a save
         or a death that breaks it does not count. THREE TIMES, ever, since
         2026-11-06 (the owner's note: "bump it up to three times"), so it
         has a bar like a total. */
      unlockDeed: 'ice-broken',
      deedTimes: 3,
      deedRoom: 'kitchen',
      /* ROBIN'S-EGG, and the Fridge's ice. His cream is Billy's near-white
         problem and his wing grey is Inari's; this is brighter and bluer
         than Koa's eucalyptus and greener than Billy's sky. */
      accent: '#3fb8d2', accentDark: '#1d6b80', accentLight: '#8fe3f2',
      sprite: { w: 384, h: 382, pivotX: 210.1, pivotY: 191.1, bodyR: 173.9, footOffset: 1.10 },
      /* still an egg on the porch: a size smaller than everybody */
      title: { role: 'perch', r: 17 }
    },
    {
      id: 'pollos',
      name: 'POLLOS',                                      /* 6 ch, 105px at scale 3 */
      /* WHO HE IS, which the owner left for us to work out on 2026-11-06:
         the man who runs the chicken place - his yellow manager's shirt,
         the black tie and the glasses - and fried the way he went, half his
         face gone in the blast, walking out of it to straighten his tie.
         Named for nobody on the card; the art says it. */
      tagline: 'TASTE THE FAMILY',                         /* 16 ch, 110px at spacing 2 */
      about: ['FRIED CHICKEN WHO SELLS FRIED CHICKEN.',      /* 38 ch, 227px */
              'HE HIDES IN PLAIN SIGHT.'],                  /* 24 ch, 143px */
      lockedAbout: ['SOMEBODY IN HERE WALKS AWAY FROM FIRE.',   /* 38 ch, 227px */
                    'GET FRIED. THEN STRAIGHTEN YOUR TIE.'],    /* 36 ch, 215px */
      /* THE PRICE OF A MISTAKE. A hit that would end his run is bought off
         with points instead: `price` the first time, `grow` times that the
         next, `max` a run - 10 and then 20, twice. He has to HAVE the
         points (an early mistake is still a death), any spare life he holds
         is spent first, and the score comes off where everybody can see it.
         The level's pace keeps every point, so the room does not ease off
         because he paid. It is a death bought rather than a death removed:
         Inari's spare life costs nothing, this costs ten planks' work. And
         it is his story twice over: he walks away from what should have
         ended him, and he keeps the books while he does it. */
      ability: 'BAILOUT',
      abilityLive: true,
      abilityAbout: ['A MISTAKE COSTS TEN POINTS, NOT THE RUN.', /* 39 ch, 233px */
                     'TWICE A RUN. THE SECOND COSTS TWENTY.'],   /* 37 ch, 221px */
      bailout: { price: 10, grow: 2, max: 2 },
      /* DONE, and done the way he was: FRIED BY THE ISLAND'S STOVE, AND
         WALKED AWAY FROM. A pillar of its fire that costs a spare life (a
         Glutathione, or Inari's own) and leaves the run going. The engine
         reports 'face-off' from collide() and never learns what it opens;
         nothing about the stove changes for anybody. Three gold pans until
         2026-11-06, when the owner asked for a price that knew who he was. */
      unlockDeed: 'face-off',
      deedRoom: 'kitchen',
      /* LEMON, his shirt. Baby Burrito's yolk was moved to a deeper,
         more saturated gold to sit apart from it (2026-11-06), Capybara's
         reeds are darker and greener, and his crust browns are taken four
         times over. */
      accent: '#e3dc3a', accentDark: '#74700f', accentLight: '#f2ec7e',
      sprite: { w: 384, h: 355, pivotX: 206.7, pivotY: 177.7, bodyR: 177.3, footOffset: 1.00 },
      title: { role: 'perch', r: 19 }
    },
    {
      id: 'pickle',
      name: 'PICKLE',                                      /* 6 ch, 105px at scale 3 */
      tagline: 'JAR IS THRONE',                            /* 13 ch, 89px */
      about: ['A DILL PICKLE, VERY WORRIED.',                /* 28 ch, 167px */
              'ALL THOSE TEETH AND NOTHING TO SAY.'],       /* 35 ch, 209px */
      lockedAbout: ['SOMETHING GREEN IS SOAKING IN HERE.',      /* 35 ch, 209px */
                    'IT WANTS YOU SOUR FOR A GOOD LONG TIME.'], /* 39 ch, 233px */
      /* WHERE THE FALLING THINGS GO: nothing wants to touch a pickle. A
         plain drop inside `reach` px of him is pushed sideways AWAY from him
         at up to `push` px/s, full strength at his edge and nothing at the
         rim, so a thing coming down on him leans off its line and the ones
         that were going to miss miss by more. Gifts are left alone (they
         are not hazards), and so is everything that is not a drop - a
         plank, a machine, a jet. It bends, it never removes: a fast drop
         dead on top of him still arrives. Saddam's tail takes one thing
         away every 2.5 s; this takes nothing away and touches everything. */
      ability: 'SOUR FACE',
      abilityLive: true,
      abilityAbout: ['NOTHING WANTS TO TOUCH A PICKLE.',         /* 32 ch, 191px */
                     'FALLING THINGS LEAN AWAY FROM HIM.'],      /* 34 ch, 203px */
      repel: { reach: 46, push: 160 },
      /* SOAKED: ten pillars passed while sour, in any of the Kitchen's
         bays, over as many runs as it takes - the tenth kind of price, a
         total with a bar, like the succulents. A lime from the Island, the
         Fridge, the Cabinets or the Dishwasher lasts about four to six
         pillars, so it is two limes' worth (thirty until the owner lowered
         it, 2026-12-06). */
      unlockBrine: { need: 10, room: 'kitchen' },
      /* PICKLE GREEN, bright: Pepper's is a dark bottle green, Capybara's
         an olive, Koa's a grey teal. */
      accent: '#5aa033', accentDark: '#2f5a1c', accentLight: '#9bd66a',
      sprite: { w: 327, h: 384, pivotX: 163.5, pivotY: 192.0, bodyR: 163.5, footOffset: 1.17 },
      title: { role: 'perch', r: 19 }
    }
  ];

  var BY_ID = {};
  LIST.forEach(function (d) { BY_ID[d.id] = d; });

  /* Draw a doodad on the smooth layer.
     x,y   = centre of the body, in virtual pixels
     r     = wanted body radius, in virtual pixels
     angle = tilt in radians
     frame = false | true | a frame name, see draw()                */
  /* `frame` is false for the neutral pose, true for the flap, or the name
     of an extra frame such as 'eat'. Only Gerald has a third frame today,
     so anything asking for one it does not have falls back to neutral
     rather than disappearing. */
  function draw(ctx, id, x, y, r, angle, frame, opts) {
    var d = BY_ID[id];
    if (!d) return;
    var key = frame === true ? '_fly' : (frame ? '_' + frame : '_fall');
    var img = Assets.img(id + key);
    if (!img || !img.complete || !img.naturalWidth) img = Assets.img(id + '_fall');
    if (!img || !img.complete || !img.naturalWidth) { drawFallback(ctx, d, x, y, r); return; }
    var o = opts || {};
    var s = r / d.sprite.bodyR;
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    if (o.alpha !== undefined) ctx.globalAlpha = o.alpha;
    var sx = s * (o.squashX || 1), sy = s * (o.squashY || 1);
    if (o.flip) sx = -sx;
    ctx.scale(sx, sy);
    ctx.drawImage(img, -d.sprite.pivotX, -d.sprite.pivotY, d.sprite.w, d.sprite.h);
    ctx.restore();
  }

  /* DID A POINT LAND ON THE DOODAD AS draw() WOULD PAINT IT - the same
     arguments, plus the point - on an opaque pixel of the art rather than
     inside its rectangle. The title screens use it so a tap lands on what
     the player can see: a sprite's rectangle carries its transparent
     corners, and in a crowd the corners of the one in front cover the one
     behind.

     The point is taken back through draw()'s transform (translate, rotate,
     then the scale that carries flip and squash) into the art's own box,
     and looked up in a mask of that frame at a quarter of the art's size,
     made the first time it is asked for. At a title screen's sizes a mask
     cell is under half a virtual pixel. Art that has not loaded, or a
     canvas the browser will not read back, falls back to the body circle. */
  var MASKS = {};

  function maskOf(key, d) {
    if (MASKS.hasOwnProperty(key)) return MASKS[key];
    var img = Assets.img(key), m = null;
    if (img && img.complete && img.naturalWidth) {
      try {
        var cw = Math.ceil(d.sprite.w / 4), ch = Math.ceil(d.sprite.h / 4);
        var c = document.createElement('canvas');
        c.width = cw; c.height = ch;
        var cx = c.getContext('2d');
        cx.drawImage(img, 0, 0, cw, ch);
        var px = cx.getImageData(0, 0, cw, ch).data, bits = new Uint8Array(cw * ch);
        for (var i = 0; i < bits.length; i++) bits[i] = px[i * 4 + 3] > 60 ? 1 : 0;
        m = { w: cw, h: ch, bits: bits };
      } catch (e) { m = null; }
    }
    if (m || (img && img.complete)) MASKS[key] = m;
    return m;
  }

  function hitTest(id, x, y, r, angle, frame, opts, px, py) {
    var d = BY_ID[id];
    if (!d) return false;
    var o = opts || {};
    var key = id + (frame === true ? '_fly' : (frame ? '_' + frame : '_fall'));
    var img = Assets.img(key);
    if (!img || !img.complete || !img.naturalWidth) key = id + '_fall';
    var dx = px - x, dy = py - y;
    if (angle) {
      var cs = Math.cos(-angle), sn = Math.sin(-angle), rx = dx * cs - dy * sn;
      dy = dx * sn + dy * cs; dx = rx;
    }
    var m = maskOf(key, d);
    if (!m) {
      var rr = r * Math.max(o.squashX || 1, o.squashY || 1);
      return dx * dx + dy * dy <= rr * rr;
    }
    var s = r / d.sprite.bodyR;
    var ix = dx / (s * (o.squashX || 1)), iy = dy / (s * (o.squashY || 1));
    if (o.flip) ix = -ix;
    ix += d.sprite.pivotX; iy += d.sprite.pivotY;
    if (ix < 0 || iy < 0 || ix >= d.sprite.w || iy >= d.sprite.h) return false;
    return m.bits[Math.floor(iy / d.sprite.h * m.h) * m.w + Math.floor(ix / d.sprite.w * m.w)] === 1;
  }

  /* if the art ever fails to load the game still runs */
  function drawFallback(ctx, d, x, y, r) {
    ctx.save();
    ctx.fillStyle = d.accent;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  /* ------------------------------------------------------------ unlocks

     The highest score the player has ever reached, with anyone, on any
     level. It lives in its own save key rather than being read back out
     of the score tables, for two reasons:
       - a fresh table is seeded with the doodads' own house scores
         (PEP 12), so reading Scores.top would hand a brand new save more
         than half of MAXIMUS for free;
       - X on the High Scores screen wipes a table, and losing a doodad
         you had already earned would be indefensible.
     Personal bests are the player's own runs and survive that wipe, so
     they are what an existing save is seeded from the first time this
     runs.                                                             */

  var reached = null;                 /* cached; localStorage is not free */
  var boons = null;
  var limes = null;
  var golds = null;                   /* { QUARTER: 3 } - the +5s, by name */
  var brines = null;                  /* { kitchen: 12 } - pillars passed sour, by room */
  var deeds = null;                   /* { 'ice-broken': 2 } - a counted deed, by deed */
  var met = null;                     /* ids whose stall is open for good: found, deed, chased, or grandfathered */
  var passkey = null;

  /* The master passkey opens every doodad at once. It is its own flag
     rather than a shove to `reached`, so the honest "highest score you
     have ever reached" stays honest - and so switching it back off is
     one line if that is ever wanted. */
  function masterKey() {
    if (passkey === null) passkey = Save.get('passkey', false) === true;
    return passkey;
  }

  function setMasterKey(on) {
    passkey = !!on;
    Save.set('passkey', passkey);
    return passkey;
  }

  function bestReached() {
    if (reached !== null) return reached;
    var stored = Save.get('reached', null);
    if (typeof stored === 'number') { reached = stored; return reached; }
    var best = 0;
    Levels.playable().forEach(function (p) {
      LIST.forEach(function (d) {
        var pb = Scores.personalBest(p.room, p.level, d.id);
        if (pb > best) best = pb;
      });
    });
    Save.set('reached', best);
    reached = best;
    return reached;
  }

  /* Succulents ever collected, across every run. Its own key for the
     same reasons as `reached`: a wiped score table must not take a
     doodad away, and nothing else in the save can stand in for it -
     a total is not recoverable from anything that is kept. */
  function boonsTaken() {
    if (boons !== null) return boons;
    var stored = Save.get('succulents', 0);
    boons = (typeof stored === 'number' && stored > 0) ? Math.floor(stored) : 0;
    return boons;
  }

  /* one succulent taken. returns the doodads it just opened up. */
  function noteBoon() {
    var before = boonsTaken();
    boons = before + 1;
    Save.set('succulents', boons);
    return LIST.filter(function (d) {
      return d.unlockBoons && d.unlockBoons > before && d.unlockBoons <= boons;
    });
  }

  /* Limes ever caught, across every run - the succulent count's twin, kept
     for the same reasons: a wiped score table must not take a doodad away,
     and a total is not recoverable from anything else the save keeps. The
     engine calls the power-up "sour"; the save and the price call it what
     the player sees, a lime. */
  function limesTaken() {
    if (limes !== null) return limes;
    var stored = Save.get('limes', 0);
    limes = (typeof stored === 'number' && stored > 0) ? Math.floor(stored) : 0;
    return limes;
  }

  /* one lime caught. returns the doodads it just opened up. */
  function noteLime() {
    var before = limesTaken();
    limes = before + 1;
    Save.set('limes', limes);
    return LIST.filter(function (d) {
      return d.unlockLimes && d.unlockLimes > before && d.unlockLimes <= limes;
    });
  }

  /* THE +5 PICKUPS EVER CAUGHT, COUNTED BY THE ART'S OWN NAME FOR THEM -
     { QUARTER: 3, CAPYBARA: 1 }.

     Its own save key, for the same reasons as 'succulents' and 'limes': a
     wiped score table must not take a doodad away, and a total is not
     recoverable from anything else the save keeps. It is emphatically NOT
     read out of the achievements ledger, which counts the same catches in
     'achv.n' keyed by LEVEL ('gold.mantle'). Those are two books on purpose
     - Doodads owns the unlock currencies, Achievements owns the badges -
     so that a corrupted or hand-wiped achievements file can cost the player
     a badge but never a doodad. The same deliberate duplication already
     exists for 'succulents' against 'boon' and 'limes' against 'sour'.

     Keyed on the NAME and not on the level because the price says "collect
     three capybaras": a second bay that one day shed capybaras would count
     toward the same three, which is what the player was actually asked for.
     (Roller's three quarters were the first such price, until 2026-10-10;
     the QUARTERs the Desk still sheds are counted here all the same.)

     Nothing in the stored value is trusted - it is a JSON blob out of
     localStorage that a curious player can edit by hand. Only a plain
     object is accepted at all (an array would otherwise pass typeof and
     hand back its length and indices as counts), and each entry has to be a
     finite positive number before it is floored and kept. A broken entry
     costs the count for that one name instead of throwing on the first
     frame that draws a locked card. */
  function goldsTaken() {
    if (golds !== null) return golds;
    var stored = Save.get('gold', null);
    golds = {};
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
      for (var k in stored) {
        /* off the PROTOTYPE, because `stored` came out of localStorage and a
           save holding {"hasOwnProperty": 1} makes stored.hasOwnProperty the
           number 1 - which throws on the first frame of boot, since
           Game.pickDoodad asks isUnlocked before anything is drawn. BY_ID and
           `places` are built from the roster in this file and can skip this;
           this one table cannot. */
        if (!Object.prototype.hasOwnProperty.call(stored, k)) continue;
        var n = stored[k];
        if (typeof n === 'number' && isFinite(n) && n > 0) golds[k] = Math.floor(n);
      }
    }
    return golds;
  }

  /* hasOwnProperty rather than `|| 0`, for the reason get() and has() give
     at the bottom of this file: `golds` is a plain object, so a pickup one
     day named CONSTRUCTOR or TOSTRING would otherwise find a function off
     the prototype. The names come from the art, which is free to call a
     thing whatever it likes. */
  function goldTaken(name) {
    var all = goldsTaken();
    return Object.prototype.hasOwnProperty.call(all, name) ? all[name] : 0;
  }

  /* one +5 caught, by name. returns the doodads it just opened up, exactly
     as noteBoon and noteLime do - usually none, and at most the one whose
     third capybara this was. */
  function noteGold(name) {
    var before = goldTaken(name);     /* which also primes the cache */
    golds[name] = before + 1;
    Save.set('gold', golds);
    return LIST.filter(function (d) {
      return d.unlockGold && d.unlockGold.name === name &&
             d.unlockGold.need > before && d.unlockGold.need <= before + 1;
    });
  }

  /* PILLARS PASSED WHILE SOUR, BY ROOM - { kitchen: 12 }. The tenth kind of
     price, and a total, so it keeps its own key for the reasons 'succulents',
     'limes' and 'gold' do: a wiped score table must not take a doodad away,
     and nothing else in the save could rebuild it. Keyed on the ROOM because
     the price names one ("in the Kitchen"), and read with goldsTaken()'s
     suspicion, since it is a JSON blob a player can edit by hand. */
  function brinesTaken() {
    if (brines !== null) return brines;
    var stored = Save.get('brine', null);
    brines = {};
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
      for (var k in stored) {
        if (!Object.prototype.hasOwnProperty.call(stored, k)) continue;
        var n = stored[k];
        if (typeof n === 'number' && isFinite(n) && n > 0) brines[k] = Math.floor(n);
      }
    }
    return brines;
  }

  function brineTaken(room) {
    var all = brinesTaken();
    return Object.prototype.hasOwnProperty.call(all, room) ? all[room] : 0;
  }

  /* ONE PILLAR PASSED WHILE SOUR, on the level the engine names. The engine
     calls this for every such pillar on every bay and never learns whether
     any of them counts: a bay outside every brine price's room is not
     written down at all. Returns the doodads it just opened, noteGold's
     shape. */
  function noteBrine(levelId) {
    var p = placeOf(levelId);
    if (!p) return [];
    var room = p.room.id, wanted = false, i;
    for (i = 0; i < LIST.length; i++) if (LIST[i].unlockBrine && LIST[i].unlockBrine.room === room) wanted = true;
    if (!wanted) return [];
    var before = brineTaken(room);
    brines[room] = before + 1;
    Save.set('brine', brines);
    return LIST.filter(function (d) {
      return d.unlockBrine && d.unlockBrine.room === room &&
             d.unlockBrine.need > before && d.unlockBrine.need <= before + 1;
    });
  }

  /* THE SOAK STILL OWED IN THIS LEVEL'S ROOM, if any, as { d, room, need } -
     streakable()'s twin, asked once a run in start() and again after every
     count. meets() and not isUnlocked(), for meetable()'s reason: the
     passkey opens doors and pays no prices. */
  function brineable(levelId) {
    var p = placeOf(levelId);
    if (!p) return null;
    var best = bestReached();
    for (var i = 0; i < LIST.length; i++) {
      var d = LIST[i];
      if (d.unlockBrine && d.unlockBrine.room === p.room.id && !meets(d, best)) {
        return { d: d, room: p.room.id, need: d.unlockBrine.need };
      }
    }
    return null;
  }

  /* HOW MANY TIMES A COUNTED DEED HAS BEEN DONE. Only a deed some doodad
     wants more than once is ever written down (noteDeed), so for every
     other deed this is 0 and stays 0. brinesTaken()'s suspicion, for its
     reason: a JSON blob a player can edit by hand. */
  function deedsDone() {
    if (deeds !== null) return deeds;
    var stored = Save.get('deeds', null);
    deeds = {};
    if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
      for (var k in stored) {
        if (!Object.prototype.hasOwnProperty.call(stored, k)) continue;
        var n = stored[k];
        if (typeof n === 'number' && isFinite(n) && n > 0) deeds[k] = Math.floor(n);
      }
    }
    return deeds;
  }

  function deedCount(name) {
    var all = deedsDone();
    return Object.prototype.hasOwnProperty.call(all, name) ? all[name] : 0;
  }

  /* THE COUNTED DEED STILL OWED, if any, as { d, have, need } - so the
     engine can say "2 OF 3" on the spot without knowing whose it is.
     meets(), for brineable()'s reason. */
  function deedOwed(name) {
    for (var i = 0; i < LIST.length; i++) {
      var d = LIST[i];
      if (d.unlockDeed === name && (d.deedTimes || 1) > 1 && !meets(d)) {
        return { d: d, have: Math.min(deedCount(name), d.deedTimes), need: d.deedTimes };
      }
    }
    return null;
  }

  /* The doodads that have been found rather than earned, and now the ones
     that were EARNED BY A DEED as well. A list of ids rather than a count,
     because either one is a single event that has or has not happened and
     there is nothing to total up - and one list rather than two, because
     that is the only thing the two have in common and it is the whole of
     what the save needs to remember. The filter is what keeps a stale id
     out of it, so a doodad deleted from the roster cannot come back as a
     ghost in metIds(). */
  function metIds() {
    if (met !== null) return met;
    var stored = Save.get('met', []);
    var list = Array.isArray(stored) ? stored.filter(function (id) { return BY_ID.hasOwnProperty(id); }) : [];
    /* GRANDFATHERING, 2026-10-10. Two prices moved: Roller (three QUARTERs ->
       the hot-and-sour deed) and Donkey Joe (the deed -> a score of 35).
       NOBODY LOSES AN EARNED DOODAD, so a save that had paid the OLD price is
       written into this list, which meets() honours ahead of any price (see
       there):
         - three quarters in the gold tally bought Roller, so Roller is theirs;
         - 'donkey' here means the deed was DONE, and the deed is Roller's
           now, so Roller is theirs too; 'donkey' itself stays and keeps Joe
           open under 35.
       It runs ONCE PER SAVE, behind its own flag ('repriced'), and the flag is
       the point: the Desk still sheds quarters, so without it a player who
       started after the change and caught a third quarter would be handed
       Roller on the next boot - the old price, paid in the new world. The
       first boot on this code marks every save, fresh ones included, so only
       quarters caught BEFORE it count. Adds only, never removes; a second
       boot finds the flag and writes nothing. Names two ids and one pickup
       on purpose - a migration names the save it migrates, and this is the
       one place in the file allowed to. */
    if (Save.get('repriced', false) !== true) {
      if (list.indexOf('roller') < 0 && (goldTaken('QUARTER') >= 3 || list.indexOf('donkey') >= 0)) {
        list.push('roller');
        Save.set('met', list);
      }
      Save.set('repriced', true);
    }
    met = list;
    return met;
  }

  /* The doodad hiding in THIS level, if any: the first still-shut one whose
     unlockMeet names the place that is asking. Levels ask for this instead
     of naming an id, so who is hiding where stays the roster's business.

     IT TAKES THE LEVEL ID, which it did not have to while Saddam was the
     only found doodad - it returned "the first still-shut found one" and
     there was only ever one to find. KOA is the second, in the popcorn on
     the Couch, and the old signature would have had the Garden's tenth
     stake offer whichever of the two came first in the roster: a koala
     behind a stake in the Garden, found by a dive that cost nothing, with
     the Couch's whole rule skipped. A falsy place returns null rather than
     matching the doodads that have no unlockMeet at all.

     IT ASKS meets(), NOT isUnlocked(), AND THE DIFFERENCE IS THE PASSKEY.
     isUnlocked() short-circuits true on masterKey(), so with IMP11 typed
     this returned null for everybody, PlayScene never set plank.meet on the
     tenth stake in the Garden, and SADDAM was never placed again - on that
     browser profile, permanently, because nothing in the game ever calls
     setMasterKey(false). He stayed on his card saying FIND HIM IN THE
     GARDEN for a doodad the world would never contain.

     The question being asked here is "is this doodad's price still unpaid",
     and the passkey does not pay a price - it opens a door. meets() is that
     question. The passkey still opens his stall to fly, exactly as before;
     what it no longer does is take him out of the world. */
  function meetable(place) {
    if (!place) return null;
    var best = bestReached();
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].unlockMeet === place && !meets(LIST[i], best)) return LIST[i];
    }
    return null;
  }

  /* THE DOODAD SWIMMING BEHIND THIS LEVEL, if any - meetable() with the
     field renamed, and everything written above it applies word for word:
     the level asks instead of naming an id, a falsy place returns null
     rather than matching the twelve that carry no unlockChase at all, and
     it asks meets() and not isUnlocked() so that IMP11 cannot take him out
     of the world the way it once took Saddam out of the Garden.

     It is a second function rather than a second argument to meetable()
     because the two questions are asked from different places for
     different reasons - who is hiding in this bay, and whether this bay's
     floor still has a hole in it - and a level that one day had both
     would want both answers, not one of them. */
  function chaseable(place) {
    if (!place) return null;
    var best = bestReached();
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].unlockChase === place && !meets(LIST[i], best)) return LIST[i];
    }
    return null;
  }

  /* THE DOODAD WHO DROPS ONTO THE PLAYER IN THIS LEVEL, if any - the third
     of the twins, and everything written over meetable() applies to it word
     for word: the level asks rather than naming an id, a falsy place matches
     nobody, and it asks meets() so that IMP11 cannot take him out of the
     ceiling. Its own function for chaseable()'s reason - a level that one
     day had a hider AND a rider would want both answers. */
  function rescuable(place) {
    if (!place) return null;
    var best = bestReached();
    for (var i = 0; i < LIST.length; i++) {
      if (LIST[i].unlockRescue === place && !meets(LIST[i], best)) return LIST[i];
    }
    return null;
  }

  /* THE STREAK STILL OWED, if any: the first doodad whose price is a run of
     hot drops and whose price is unpaid, as { d, need, assist }. `assist` is
     whether the sky should help - true once the room his unlockStreak names
     is open. roomOpen() and not gateMet(), and meets() and not isUnlocked(),
     for the reasons meetable() gives: the passkey opens doors and takes
     nobody out of the world. PlayScene asks this once per run, in start(). */
  function streakable() {
    var best = bestReached();
    for (var i = 0; i < LIST.length; i++) {
      var d = LIST[i];
      if (!d.unlockStreak || meets(d, best)) continue;
      var after = d.unlockStreak.assistAfter;
      return { d: d, need: d.unlockStreak.need,
               assist: !after || Levels.roomOpen(Levels.roomById(after)) };
    }
    return null;
  }

  /* A STREAK OF n HOT DROPS, reported by the engine after every hot catch.
     Returns the doodads it just paid for, [] every time after - noteDeed's
     shape, for noteDeed's reasons: the engine pushes the result onto its
     unlock queue and never learns what it bought. */
  function noteStreak(n) {
    if (!(n > 0)) return [];
    var list = metIds();
    var won = LIST.filter(function (d) {
      return d.unlockStreak && n >= d.unlockStreak.need && list.indexOf(d.id) < 0;
    });
    if (!won.length) return won;
    won.forEach(function (d) { list.push(d.id); });
    Save.set('met', list);
    return won;
  }

  /* found one, caught one, or carried one home. returns it if this was the
     moment, or null if it was already known - so a second touch cannot fire
     the banner twice. The guard names all three kinds, because without it a
     doodad that carries none of the fields is written into the save as done
     the moment anything passes it in - noteDeed states the same trap at
     length. */
  function noteMeet(d) {
    if (typeof d === 'string') d = BY_ID[d];
    if (!d || !(d.unlockMeet || d.unlockChase || d.unlockRescue)) return null;
    var list = metIds();
    if (list.indexOf(d.id) >= 0) return null;
    list.push(d.id);
    Save.set('met', list);
    return d;
  }

  /* A DEED DONE, reported by name. Returns the doodads it just opened up,
     and [] every time after the first - which is the point of it, because
     the deed it was built for (holding the heat and the lime at once) is
     something a confident player does on most runs, and a banner that fired
     every time would be noise instead of news. The shape noteMeet has, for
     the same reason noteMeet has it: a deed is an event, not a total.

     It returns an array where noteMeet returns one doodad, because the
     caller's shape is noteBoon's and noteLime's - the engine pushes the
     result onto its unlock queue - and because nothing says two doodads
     could not one day want the same deed. The engine names the deed and
     never learns what it bought. */
  function noteDeed(name) {
    /* noteMeet's guard, in the shape noteMeet states it: without it an
       undefined name matches every doodad that carries no unlockDeed
       field at all - `undefined === undefined` - and every one of them is
       written into the save as done. Nothing reaches it today, because the
       engine only ever names a deed it has a literal for, which is exactly
       the kind of latent that stops being latent when a second deed is
       added by somebody reading this function rather than its twin. */
    if (!name) return [];
    var list = metIds();
    var wants = LIST.filter(function (d) {
      return d.unlockDeed === name && list.indexOf(d.id) < 0;
    });
    if (!wants.length) return wants;
    /* A COUNTED DEED (Hatchling's three times out of the ice) is written
       down only while somebody still wants it, and only somebody whose
       count it now reaches is won; everybody else's deed is done at once,
       as it always was */
    var times = 0;
    if (wants.some(function (d) { return (d.deedTimes || 1) > 1; })) {
      times = deedCount(name) + 1;
      deeds[name] = times;
      Save.set('deeds', deeds);
    }
    var won = wants.filter(function (d) { return (d.deedTimes || 1) <= Math.max(times, 1); });
    if (!won.length) return won;
    won.forEach(function (d) { list.push(d.id); });
    Save.set('met', list);
    return won;
  }

  /* record a run. returns the doodads this score just opened up, in
     roster order - usually none, occasionally one, and both at once if
     somebody jumps straight from nothing to thirty. */
  function noteScore(score) {
    var before = bestReached();
    if (score <= before) return [];
    reached = score;
    Save.set('reached', score);
    return LIST.filter(function (d) {
      /* and not one already open for good, or a grandfathered Joe would be
         announced a second time at 35 */
      return d.unlockAt && d.unlockAt > before && d.unlockAt <= score && metIds().indexOf(d.id) < 0;
    });
  }

  /* HAS THIS DOODAD'S OWN PRICE ACTUALLY BEEN PAID?

     isUnlocked() without the passkey line, and the honest answer rather
     than the generous one. The achievements roster asks this: IMP11 opens
     every stall at once, and POULTRY CATCHER is a record of what the player
     DID, so a passkey must not hand it over. Split out of isUnlocked rather
     than copied into js/achievements.js so that the nine prices are written
     down once - a tenth kind of lock is a line here and nowhere else. */
  function meets(d, best) {
    if (typeof d === 'string') d = BY_ID[d];
    if (!d) return false;
    /* AN ID IN 'met' IS A PRICE PAID, whatever the price is today - this is
       the line that makes a price safe to move (metIds() names the two that
       moved). The passkey is not in this list and never gets in:
       setMasterKey writes 'passkey', not 'met'. */
    if (metIds().indexOf(d.id) >= 0) return true;
    if (d.unlockAt && (best === undefined ? bestReached() : best) < d.unlockAt) return false;
    if (d.unlockBoons && boonsTaken() < d.unlockBoons) return false;
    if (d.unlockLimes && limesTaken() < d.unlockLimes) return false;
    if (d.unlockGold && goldTaken(d.unlockGold.name) < d.unlockGold.need) return false;
    if (d.unlockBrine && brineTaken(d.unlockBrine.room) < d.unlockBrine.need) return false;
    /* one test for the found ones, the deed ones, the chased one, the
       rescued one and the streak together, because they share the one
       list: each is a yes
       that is remembered by the doodad's own id, and none has a number to
       fall short of */
    if ((d.unlockMeet || d.unlockDeed || d.unlockChase || d.unlockRescue ||
         d.unlockStreak) && metIds().indexOf(d.id) < 0) return false;
    return true;
  }

  /* DOES THIS DOODAD COST ANYTHING AT ALL?

     The nine prices are written down HERE, beside meets(), so a tenth
     kind of lock is still one line in one file. It exists because the
     question was being asked by building the answer:
     Achievements.doodadsBought() called requirement() on all eight doodads
     purely to test the result for truthiness, and requirement() allocates
     an object and concatenates two strings for every priced one. Five
     objects and a dozen strings, thrown away unread, once per point scored
     and - until the achievements screen stopped asking an earned row for
     its progress - sixty times a second.

     EVERY NEW KIND HAS TO BE ADDED HERE AS WELL AS TO meets(), and the two
     say different things: meets() asks whether the price was paid, this asks
     whether there was one. POULTRY CATCHER counts the doodads that are
     priced AND met, so a kind this test did not know about would make its
     doodad free - it would never be counted toward the badge, and fifteen
     of eighteen would be as high as the badge could ever read. */
  function priced(d) {
    if (typeof d === 'string') d = BY_ID.hasOwnProperty(d) ? BY_ID[d] : null;
    return !!(d && (d.unlockAt || d.unlockBoons || d.unlockLimes ||
                    d.unlockMeet || d.unlockGold || d.unlockDeed ||
                    d.unlockChase || d.unlockRescue || d.unlockStreak ||
                    d.unlockBrine));
  }

  /* pass `best` when checking several doodads in one frame. masterKey(),
     boonsTaken() and limesTaken() all cache, so this stays cheap enough to
     call from a draw loop. A doodad states whatever it wants and has to satisfy all
     of it; one that states nothing was always there. */
  function isUnlocked(d, best) {
    if (typeof d === 'string') d = BY_ID[d];
    if (!d) return false;
    if (masterKey()) return true;
    return meets(d, best);
  }

  /* HOW MANY DOODADS THAT HAVE A PRICE ARE OPEN. The three free ones never
     count, so adding a free doodad cannot move the porch's line. isUnlocked,
     not meets: the second title screen is a door, and the passkey opens
     doors - POULTRY CATCHER (achievements.js) is a record and keeps meets. */
  function pricedOpen(best) {
    if (best === undefined) best = bestReached();
    var n = 0;
    for (var i = 0; i < LIST.length; i++) if (priced(LIST[i]) && isUnlocked(LIST[i], best)) n++;
    return n;
  }

  /* WHICH LEVEL IS THIS, AND WHAT IS IT CALLED?

     Two of the prices name a level - "find him" and "collect three of
     these" - and neither stores the NAME, only the id, because the names
     live in js/levels.js and a name copied into the roster is a name that
     will one day disagree with the menu.

     The walk is cached because of where it is called from. The select
     screen asks requirement() for a locked stall's `.plate` on every frame
     it draws the rail, so this would otherwise walk two rooms and ten bays
     per locked doodad per frame, forever, to answer a question whose answer
     cannot change: ids are fixed in the source. A miss is cached as null
     along with the hits, so a typo in an unlockGold.where costs one walk
     rather than one per frame. */
  var places = {};

  function placeOf(id) {
    if (places.hasOwnProperty(id)) return places[id];
    var found = null;
    var rooms = Levels.rooms;
    for (var i = 0; i < rooms.length && !found; i++) {
      var levels = rooms[i].levels;
      for (var j = 0; j < levels.length; j++) {
        if (levels[j].id === id) { found = { name: levels[j].name, room: rooms[i] }; break; }
      }
    }
    places[id] = found;
    return found;
  }

  /* SECRECY OUTRANKS HELPFULNESS, and it is the one thing the passkey is
     allowed to follow.

     The Living Room's bays are secret until its door is open - the level
     select will not so much as draw their names, and Levels.shown() keeps
     their score tables from being written - so a doodad's price must not
     print TRY THE COUCH to a player who has never heard of the Living Room.
     A locked card that said it would be handing over the room's existence,
     the number of bays in it and where to go, in exchange for nothing.

     roomOpen() is the right test and not gateMet(): it honours IMP11, and a
     passkey that opened every door in the game but left the price lines coy
     about where the doors were would be an exception nobody could guess.
     The limes' price never had to think about any of this, because the
     Canopy is in the Backyard where every bay is public from the first boot.

     Levels is safe to reach for even though it loads after this file: this
     only ever runs from a draw, which is long after boot, exactly as
     bestReached()'s call to Levels.playable() already does. */
  function placeLine(id) {
    var p = placeOf(id);
    return (p && Levels.roomOpen(p.room)) ? 'TRY ' + p.name : 'YOU ARE NOT THERE YET';
  }

  /* THE SAME WORDS FOR A PRICE THAT NAMES NO PLACE - a deed, a chase, a
     streak. Their sentences stay as they are once the room is open, because
     there is no single bay to send the player to (or, for the chase, because
     naming it would spend the room's secret); while it is shut they gain the
     line every found doodad in a shut room already carries. The owner's ask,
     2026-10-18, for Hot Wing, Roller and Teef. A missing room says nothing. */
  function notThereYet(room) {
    return (room && !Levels.roomOpen(room)) ? '. YOU ARE NOT THERE YET' : '';
  }

  /* What a locked doodad is still waiting for: the price to print, how far
     along the player is and what to call it. Here rather than on the select
     screen, so the card never has to know which kind of lock it is looking
     at - and a tenth kind is a tenth branch in one place.

     Every string is measured against drawLockedCard's fixed geometry: the
     price is drawn centred at VW/2 with spacing 2, so n characters measure
     7n-2 px against a budget of about 460, and the longest of these is the
     shut-room form of Hot Wing's at 51 characters and 355px. The plates
     are spacing 1 (6n-1) and have to sit inside a stall's 92px pitch.

     7n-2 and not 8n-2: Font.measure (js/font.js:130-136) is
     n*5*scale + (n-1)*spacing*scale, so spacing 2 at scale 1 is 5n + 2n - 2.
     The old number was a glyph box of 6 rather than the font's 5, and every
     width in this file derived from it read about an eighth too wide - a
     comment that was buying headroom nobody had asked for. */
  /* THE DEEDS' OWN WORDS, by id - the table the one-deed branch said a
     second deed would want. Each sentence is written out rather than built
     out of the id, because a sentence reads better than an assembled phrase.

     The hints name no bay, for the secrecy rule: the bays that shed both
     halves of a deed are in rooms a locked card must not give away.
       hot-and-sour  the Whiteboard off its lid, the Fort out of its Cupmen's
                     guns (a red pellet and a green one), the Floor's crumbs,
                     the TV's broadcasts, the Island's hot sauce and limed
                     watermelon, the Fridge's kimchi and lime juice, the
                     Cabinets' Verve tumbler and pineapple glass and the
                     Dishwasher's hot sauce and lime: EIGHT BAYS SHED BOTH,
                     and from 2026-11-13 nine more - the Hall Closet, the
                     Bathroom, the Corner, the Keyboard, the Closet, the Toy
                     Desk, the Bed, the Brick City and the Land of the Lost:
                     SEVENTEEN. It said TWO until 2026-10-18 (the Floor),
                     THREE until 2026-10-22 (the TV), FOUR until 2026-10-31
                     (the Kitchen), SIX until 2026-11-05 (its last two bays)
                     and EIGHT until 2026-11-13. Count again when a bay is
                     added.
       hot-and-spun  the Ceiling, the TV, the Counter (Tabasco and mixer
                     heads), the Cabinets (the Verve and the origami fox)
                     and the Dishwasher (hot sauce and a beater) shed a heat
                     AND a spin (the Bar spins but sheds no heat): FIVE BAYS
                     SHED BOTH, and from 2026-11-13 eight more - the Coat
                     Rack, the Bathroom, the Keyboard, the Lectern, the
                     Closet, the Den, the Brick City and the Land of the Lost
                     (whose Hum hands out a cheese puff and an iced coffee
                     too): THIRTEEN. It said TWO until 2026-10-31, THREE until
                     2026-11-05 and FIVE until 2026-11-13.
     Widths at spacing 2 (7n-2): the longest shut form is Crow's, 50 ch and
     348px. Plates are spacing 1 in a 92px pitch. */
  var DEEDS = {
    'hot-and-sour': { price: 'BE HOT AND SOUR AT ONCE',      plate: 'HOT + SOUR',   /* 10 ch, 59px */
                      hint: 'SEVENTEEN BAYS SHED BOTH' },                           /* 24 ch, 166px */
    'hot-and-spun': { price: 'BE HOT AND SPINNING AT ONCE',  plate: 'HOT + SPIN',   /* 10 ch, 59px */
                      hint: 'THIRTEEN BAYS SHED BOTH' },                            /* 23 ch, 159px */
    /* Rocky's: hot, and then caught in a spray arm's jet - only the
       Dishwasher has them, hence ONE BAY */
    'hot-and-rinsed': { price: 'GET HOT. THEN GET SPRAYED',  plate: 'HOT + WET',    /* 25 ch; 9 ch, 53px */
                        hint: 'ONE BAY HAS SPRAY ARMS' },                           /* 22 ch, 152px */
    /* Pollos's: a stove's fire taken on a spare life, and the run goes on -
       only the Island has stoves. The price is 31 ch (215px), shut 54 ch
       (376px), the longest a card prints and inside its ~460px */
    'face-off':       { price: 'GET FRIED BY THE STOVE AND LIVE', plate: 'HALF FRIED', /* 10 ch, 59px */
                        hint: 'ONE BAY HAS A STOVE. BRING A SPARE' },               /* 34 ch, 203px */
    /* Hatchling's: frozen by a cold snap and out of it the hard way - only
       the Fridge snaps. Three times, so the price reads BREAK OUT OF THE
       ICE 3 TIMES (28 ch, 194px; shut 51 ch, 355px - Hot Wing's length) and
       the plate 3 TIMES ON ICE (14 ch, 83px in its 92px pitch); the hint
       goes unshown under a bar and is kept for a once-only use */
    'ice-broken':     { price: 'BREAK OUT OF THE ICE',       plate: 'ON ICE',       /* 20 ch; 6 ch, 35px */
                        unit: 'BROKEN',
                        hint: 'ONE BAY IS COLD ENOUGH' }                            /* 22 ch, 152px */
  };

  function requirement(d) {
    if (typeof d === 'string') d = BY_ID[d];
    if (!d) return null;
    if (d.unlockBoons) {
      return { price: 'COLLECT ' + d.unlockBoons + ' SUCCULENTS', unit: 'TAKEN',
               plate: d.unlockBoons + ' SUCCULENTS',
               have: Math.min(boonsTaken(), d.unlockBoons), need: d.unlockBoons };
    }
    /* the price names the level, because only one grows them - a player
       who has never seen a lime has no other way to learn where to look */
    if (d.unlockLimes) {
      return { price: 'CATCH ' + d.unlockLimes + ' LIMES IN THE CANOPY', unit: 'CAUGHT',
               plate: d.unlockLimes + ' LIMES',
               have: Math.min(limesTaken(), d.unlockLimes), need: d.unlockLimes };
    }
    /* The price names the level for the same reason the limes' does: a
       player who has not worked out where the capybaras come from cannot go
       and get three of them. The pickup's name is stored SINGULAR, because that
       is how the art shouts it when the +5 lands ('QUARTER +5'), so the
       price is the one place that adds the S - a pickup that did not
       pluralise with an S would want a field of its own, and none of them
       does. A doodad with no `where` simply gets the short line, which is
       what a pickup shed by several bays would want. */
    if (d.unlockGold) {
      var g = d.unlockGold;
      return { price: 'COLLECT ' + g.need + ' ' + g.name + 'S' +
                      (g.where ? '. ' + placeLine(g.where) : ''),
               unit: 'CAUGHT', plate: g.need + ' ' + g.name + 'S',
               have: Math.min(goldTaken(g.name), g.need), need: g.need };
    }
    /* nothing to total up and nothing to half-finish: you have met him or
       you have not, so this one asks the card for no progress bar.

       The level is looked up rather than written out, and that changed a
       shipped line - Saddam's card used to read FIND HIM IN THE GARDEN and
       now reads FIND HIM. TRY THE GARDEN. The preposition is the reason:
       IN or ON belongs to each level's name (in the garden, but on the
       couch) and nothing in js/levels.js stores which, so the line is built
       without one rather than with the wrong one. Giving every level a
       `prep` key would be ten rows touched for one word.

       It is also why neither of them says here what finding him COSTS. The
       Garden asks for nothing but a close pass; the Couch asks for a dive
       through the popcorn without taking a hit. That is each doodad's own
       business, so each says it in his lockedAbout, and this stays generic. */
    if (d.unlockMeet) {
      return { price: 'FIND HIM. ' + placeLine(d.unlockMeet), plate: 'HIDING',
               hint: 'HE IS NOT FOR SALE', bar: false };
    }
    /* a deed is one event too, so no bar here either. The copy is the
       DEEDS table's, keyed by the deed's id, now that there are two. */
    if (d.unlockDeed) {
      var deed = DEEDS[d.unlockDeed] || { price: 'DO SOMETHING REMARKABLE', plate: 'A DEED', hint: '' };
      var shut = notThereYet(d.deedRoom && Levels.roomById(d.deedRoom));
      /* done more than once, it is a total after all, so it gets the bar */
      if ((d.deedTimes || 1) > 1) {
        var t = d.deedTimes;
        return { price: deed.price + ' ' + t + ' TIMES' + shut,
                 unit: deed.unit || 'DONE', plate: t + ' TIMES ' + deed.plate,
                 have: Math.min(deedCount(d.unlockDeed), t), need: t };
      }
      return { price: deed.price + shut, plate: deed.plate, hint: deed.hint, bar: false };
    }
    /* a catch is one event as well, so no bar here either, and the copy is
       written out for the deed's reason: there is exactly one chase and a
       sentence reads better than a phrase assembled out of a level id.

       It keeps the deed's secrecy rule too, and the same word for it. The
       Whiteboard is the fourth bay of a secret room, so ONE BAY HAS A HOLE
       IN IT is what the card says - still ONE, because the Fort's floor is
       a floor - true, naming nothing, and quite enough to go looking with.
       The price does not say how to go down either: the funnel and what
       landing in it costs are his own business, which is what his
       lockedAbout is for. */
    if (d.unlockChase) {
      var lair = placeOf(d.unlockChase);
      return { price: 'CATCH HIM IF YOU CAN' + notThereYet(lair && lair.room),     /* 44 ch, 306px shut */
               plate: 'AT LARGE',    /* 20 ch 138px at spacing 2; 8 ch 47px in a 92px pitch */
               hint: 'ONE BAY HAS A HOLE IN IT', bar: false };      /* 24 ch, 143px */
    }
    /* a carry is one event too - he was set down safe or he was not - so no
       bar. The level is looked up, Saddam's way, and so keeps the Dining
       Room's secret until its door is open: the shut-room form is 33 ch,
       229px. HOW LONG he has to be carried is his card's business, in his
       lockedAbout, for the reason the found ones give. */
    if (d.unlockRescue) {
      return { price: 'RESCUE HIM. ' + placeLine(d.unlockRescue), plate: 'STRANDED',  /* 8 ch, 47px */
               hint: 'HE CANNOT GET DOWN ALONE', bar: false };                      /* 24 ch, 143px */
    }
    /* a streak is one event as well - it happened in one run or it did not,
       and a best-so-far would be a total the save does not keep - so no bar.
       It names no bay: nearly every bay sheds hot drops, and the ones that
       help are the business of the room that opens the help. */
    if (d.unlockStreak) {
      var n = d.unlockStreak.need;
      return { price: 'CATCH ' + n + ' SPICY DROPS IN A ROW' +                     /* 51 ch, 355px shut */
                      notThereYet(Levels.roomById(d.unlockStreak.assistAfter)),
               plate: n + ' IN A ROW',                                              /* 10 ch, 59px */
               hint: 'DO NOT LET THE HEAT RUN OUT', bar: false };                 /* 27 ch, 161px */
    }
    /* a total, so it has a bar. The room is named only once its door is
       open - placeLine's secrecy rule, by room rather than by bay: the open
       form is 39 ch (271px), the shut form 47 ch (327px). */
    if (d.unlockBrine) {
      var b = d.unlockBrine, broom = Levels.roomById(b.room);
      return { price: 'STAY SOUR FOR ' + b.need + ' PILLARS' +
                      (broom && Levels.roomOpen(broom) ? ' IN THE ' + broom.name : '. YOU ARE NOT THERE YET'),
               unit: 'SOAKED', plate: b.need + ' PILLARS SOUR',            /* 15 ch, 89px */
               have: Math.min(brineTaken(b.room), b.need), need: b.need };
    }
    if (d.unlockAt) {
      return { price: 'SCORE ' + d.unlockAt + ' TO UNLOCK', unit: 'BEST',
               plate: 'SCORE ' + d.unlockAt,
               have: Math.min(bestReached(), d.unlockAt), need: d.unlockAt };
    }
    return null;
  }

  function firstUnlocked() {
    var best = bestReached();
    for (var i = 0; i < LIST.length; i++) if (isUnlocked(LIST[i], best)) return LIST[i].id;
    return LIST[0].id;
  }

  return {
    list: LIST,
    /* hasOwnProperty, not truthiness: BY_ID is a plain object, so
       get('toString') and has('toString') would otherwise hand back a
       function off the prototype. That is reachable, not theoretical - the
       saved 'doodad' key is an arbitrary string from the save file, and
       Game.pickDoodad asks has() about it on the first frame of every
       boot. */
    get: function (id) { return BY_ID.hasOwnProperty(id) ? BY_ID[id] : null; },
    /* the cursor position for an id; 0 for anything unrecognised, so a
       stale save puts the player on the first doodad rather than nowhere */
    indexOf: function (id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return i; return 0; },
    has: function (id) { return BY_ID.hasOwnProperty(id); },
    draw: draw,
    /* draw()'s arguments plus a point: is it on an opaque pixel of the art */
    hitTest: hitTest,
    bestReached: bestReached, noteScore: noteScore,
    boonsTaken: boonsTaken, noteBoon: noteBoon, requirement: requirement,
    limesTaken: limesTaken, noteLime: noteLime,
    /* the +5 pickups, counted by the art's own name for them. goldTaken is
       what the price line on a locked card reads and what PlayScene's
       inspect() dumps for a headless test, the way it already dumps the
       succulents and the limes; noteGold is what PlayScene calls on a catch,
       and it hands back whatever that catch just opened. */
    goldTaken: goldTaken, noteGold: noteGold,
    /* Pickle's soak: the engine reports each pillar passed sour, by level */
    brineTaken: brineTaken, noteBrine: noteBrine, brineable: brineable,
    deedCount: deedCount, deedOwed: deedOwed,
    /* meetable() takes the level id now - see its comment. chaseable()
       takes one too, and noteMeet() is what answers both of them: a catch
       and a find are one event in one save key. */
    meetable: meetable, chaseable: chaseable, rescuable: rescuable,
    noteMeet: noteMeet, noteDeed: noteDeed,
    streakable: streakable, noteStreak: noteStreak,
    isUnlocked: isUnlocked, meets: meets, priced: priced, firstUnlocked: firstUnlocked,
    pricedOpen: pricedOpen,
    masterKey: masterKey, setMasterKey: setMasterKey
  };
})();
