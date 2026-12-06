/* ------------------------------------------------------------------
   Land of Doodads - tiny WebAudio blip synth
   Nearly no samples: every sound is a couple of oscillators, which keeps
   the whole game a handful of files. The one exception is the unlock
   fanfare, which is a recording - see SAMPLES near the bottom. M mutes,
   and the choice is saved.
------------------------------------------------------------------ */
'use strict';

var Audio3 = (function () {

  var ctx = null;
  var master = null;
  var muted = Save.get('muted', false);

  function unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
    } catch (e) { ctx = null; return; }
    decodeAll();
  }

  function toggleMute() {
    muted = !muted;
    Save.set('muted', muted);
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.01);
    return muted;
  }

  function isMuted() { return muted; }

  /* one blippy voice */
  function tone(o) {
    if (!ctx || muted) return;
    var t0 = ctx.currentTime + (o.delay || 0);
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = o.type || 'square';
    osc.frequency.setValueAtTime(o.from, t0);
    if (o.to && o.to !== o.from) osc.frequency.exponentialRampToValueAtTime(Math.max(1, o.to), t0 + o.dur);
    var vol = (o.vol === undefined ? 0.2 : o.vol);
    gain.gain.setValueAtTime(0.0001, t0);
    /* `attack`, seconds, as noise() takes it: a voice that swells (the
       Dishwasher's pump spinning up). Left out, it strikes. */
    gain.gain.exponentialRampToValueAtTime(vol, t0 + (o.attack || 0.006));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t0); osc.stop(t0 + o.dur + 0.02);
  }

  /* filtered noise burst, for impacts */
  function noise(o) {
    if (!ctx || muted) return;
    var t0 = ctx.currentTime + (o.delay || 0);
    var len = Math.floor(ctx.sampleRate * o.dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(o.freq || 900, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, (o.freq || 900) * 0.25), t0 + o.dur);
    filter.Q.value = o.q || 1.2;
    var gain = ctx.createGain();
    var nv = o.vol === undefined ? 0.3 : o.vol;
    /* `attack`, seconds: a burst that SWELLS rather than strikes - static
       coming up on a television. Left out, it strikes, as every burst
       before it did. */
    if (o.attack) {
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(nv, t0 + o.attack);
    } else {
      gain.gain.setValueAtTime(nv, t0);
    }
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + o.dur);
    src.connect(filter); filter.connect(gain); gain.connect(master);
    src.start(t0);
  }

  /* one struck bar of a toy glockenspiel, for the title logo's letters */
  function note(f) {
    tone({ from: f, dur: 0.22, type: 'triangle', vol: 0.10 });
    noise({ freq: 3000, dur: 0.015, vol: 0.04 });
  }

  var SFX = {
    flap:    function () { tone({ from: 300, to: 620, dur: 0.09, type: 'square', vol: 0.13 });
                           noise({ freq: 1800, dur: 0.07, vol: 0.07 }); },
    score:   function () { tone({ from: 660, to: 660, dur: 0.07, type: 'square', vol: 0.14 });
                           tone({ from: 990, to: 990, dur: 0.11, type: 'square', vol: 0.13, delay: 0.07 }); },
    hit:     function () { noise({ freq: 520, dur: 0.30, vol: 0.34, q: 0.7 });
                           tone({ from: 220, to: 55, dur: 0.34, type: 'sawtooth', vol: 0.18 }); },
    thud:    function () { noise({ freq: 190, dur: 0.22, vol: 0.28, q: 0.5 });
                           tone({ from: 90, to: 44, dur: 0.24, type: 'triangle', vol: 0.2 }); },
    move:    function () { tone({ from: 520, to: 700, dur: 0.05, type: 'square', vol: 0.09 }); },
    select:  function () { tone({ from: 520, to: 520, dur: 0.06, type: 'square', vol: 0.12 });
                           tone({ from: 784, to: 784, dur: 0.06, type: 'square', vol: 0.12, delay: 0.055 });
                           tone({ from: 1046, to: 1046, dur: 0.12, type: 'square', vol: 0.11, delay: 0.11 }); },
    back:    function () { tone({ from: 440, to: 260, dur: 0.11, type: 'square', vol: 0.11 }); },
    deny:    function () { tone({ from: 190, to: 150, dur: 0.14, type: 'square', vol: 0.12 }); },
    pause:   function () { tone({ from: 600, to: 300, dur: 0.1, type: 'triangle', vol: 0.12 }); },
    chirp:   function () { tone({ from: 900 + Math.random() * 300, to: 1500 + Math.random() * 400,
                                  dur: 0.07, type: 'square', vol: 0.07 }); },
    /* A ROOM, if its recording is not there to play. It is the stall fanfare
       and not a second arrangement, because the alternative to a missing
       sample must be a sound and not silence, and this is the sound the game
       already means by "something opened". */
    room:    function () { SFX.unlock(); },
    /* a doodad just came unlocked - the one real fanfare in the game */
    unlock:  function () { tone({ from: 523, dur: 0.1, type: 'square', vol: 0.13 });
                           tone({ from: 659, dur: 0.1, type: 'square', vol: 0.13, delay: 0.09 });
                           tone({ from: 784, dur: 0.1, type: 'square', vol: 0.13, delay: 0.18 });
                           tone({ from: 1046, dur: 0.14, type: 'square', vol: 0.14, delay: 0.27 });
                           tone({ from: 784, dur: 0.1, type: 'square', vol: 0.11, delay: 0.41 });
                           tone({ from: 1046, dur: 0.34, type: 'square', vol: 0.14, delay: 0.50 });
                           tone({ from: 1318, dur: 0.34, type: 'square', vol: 0.10, delay: 0.50 });
                           noise({ freq: 2600, dur: 0.5, vol: 0.05, q: 0.6, delay: 0.5 }); },
    /* A badge pinned on. Two chords struck one after the other rather than
       another line of single notes, because every arpeggio in this table
       already belongs to something else and a fourth one would be heard as
       whichever of them it resembled most.

       It is deliberately sized between its neighbours, which is the whole
       job of the sound: a doodad coming unlocked is mkoydokoy and the better
       part of a second, a point is two notes inside a fifth of one, and this
       is a third of a second of two-voice chords with a bright tail on it.
       The player should be able to tell which of the three just happened
       without taking their eyes off the plank in front of them, and a
       fanfare for an achievement would make every doodad feel cheaper. */
    badge:   function () { tone({ from: 523, dur: 0.09, type: 'square', vol: 0.11 });
                           tone({ from: 659, dur: 0.09, type: 'square', vol: 0.09 });
                           tone({ from: 784, dur: 0.28, type: 'square', vol: 0.12, delay: 0.10 });
                           tone({ from: 1046, dur: 0.28, type: 'square', vol: 0.10, delay: 0.10 });
                           tone({ from: 1318, dur: 0.22, type: 'triangle', vol: 0.07, delay: 0.16 });
                           noise({ freq: 2800, dur: 0.3, vol: 0.04, q: 0.7, delay: 0.10 }); },


    /* ---- the succulent ---- */
    life:    function () { tone({ from: 523, dur: 0.07, type: 'triangle', vol: 0.13 });
                           tone({ from: 784, dur: 0.07, type: 'triangle', vol: 0.13, delay: 0.06 });
                           tone({ from: 1046, dur: 0.18, type: 'triangle', vol: 0.13, delay: 0.12 });
                           noise({ freq: 2400, dur: 0.2, vol: 0.05, q: 0.7 }); },
    /* the sound of a mistake being bought back: a gulp, then a rising all-clear */
    save:    function () { noise({ freq: 700, dur: 0.18, vol: 0.2, q: 0.8 });
                           tone({ from: 180, to: 90, dur: 0.16, type: 'sawtooth', vol: 0.16 });
                           tone({ from: 440, to: 880, dur: 0.24, type: 'triangle', vol: 0.12, delay: 0.14 });
                           tone({ from: 660, to: 1320, dur: 0.22, type: 'triangle', vol: 0.09, delay: 0.2 }); },

    /* ---- eggs and the deviled egg ---- */
    crack:   function () { noise({ freq: 2400, dur: 0.05, vol: 0.10, q: 2.2 });
                           tone({ from: 940, to: 520, dur: 0.05, type: 'square', vol: 0.06 }); },
    splat:   function () { noise({ freq: 420, dur: 0.16, vol: 0.17, q: 0.7 });
                           tone({ from: 260, to: 120, dur: 0.14, type: 'triangle', vol: 0.09 }); },
    sizzle:  function () { noise({ freq: 3400, dur: 0.45, vol: 0.07, q: 0.5 });
                           tone({ from: 700, to: 1400, dur: 0.3, type: 'triangle', vol: 0.06 }); },
    fizzle:  function () { noise({ freq: 1600, dur: 0.3, vol: 0.10, q: 0.8 });
                           tone({ from: 600, to: 180, dur: 0.26, type: 'sawtooth', vol: 0.08 }); },
    warn:    function () { tone({ from: 300, dur: 0.1, type: 'square', vol: 0.12 });
                           tone({ from: 440, dur: 0.16, type: 'square', vol: 0.12, delay: 0.11 }); },
    spicy:   function () { noise({ freq: 3000, dur: 0.5, vol: 0.10, q: 0.6 });
                           tone({ from: 523, dur: 0.07, type: 'square', vol: 0.13 });
                           tone({ from: 659, dur: 0.07, type: 'square', vol: 0.13, delay: 0.06 });
                           tone({ from: 784, dur: 0.07, type: 'square', vol: 0.13, delay: 0.12 });
                           tone({ from: 1046, dur: 0.22, type: 'square', vol: 0.14, delay: 0.18 });
                           tone({ from: 1318, dur: 0.26, type: 'square', vol: 0.10, delay: 0.24 }); },
    scoreHot:function () { tone({ from: 880, dur: 0.06, type: 'square', vol: 0.13 });
                           tone({ from: 1318, dur: 0.10, type: 'square', vol: 0.12, delay: 0.055 }); },
    /* the tail back under him: a quiet all-clear you can hear under play */
    ready:   function () { tone({ from: 660, dur: 0.05, type: 'triangle', vol: 0.07 });
                           tone({ from: 990, dur: 0.07, type: 'triangle', vol: 0.06, delay: 0.045 }); },
    /* a plank shaved close: a thin zip past the ear, not another point */
    nerve:   function () { tone({ from: 990, to: 1480, dur: 0.06, type: 'square', vol: 0.09 });
                           tone({ from: 1480, to: 1980, dur: 0.07, type: 'triangle', vol: 0.07, delay: 0.05 });
                           noise({ freq: 3200, dur: 0.08, vol: 0.05, q: 1.6 }); },
    /* an old telephone bell, for anything that stuns rather than kills: two
       squares a fifth apart, struck three times in a trill and then the
       trill again, which is what a bell striker actually does. Named for the
       sound and not for the level, like every other entry here. */
    ring:    function () { tone({ from: 1180, dur: 0.11, type: 'square', vol: 0.09 });
                           tone({ from: 1560, dur: 0.11, type: 'square', vol: 0.06 });
                           tone({ from: 1180, dur: 0.11, type: 'square', vol: 0.09, delay: 0.07 });
                           tone({ from: 1560, dur: 0.11, type: 'square', vol: 0.06, delay: 0.07 });
                           tone({ from: 1180, dur: 0.11, type: 'square', vol: 0.09, delay: 0.14 });
                           tone({ from: 1560, dur: 0.11, type: 'square', vol: 0.06, delay: 0.14 });
                           tone({ from: 1180, dur: 0.11, type: 'square', vol: 0.09, delay: 0.28 });
                           tone({ from: 1560, dur: 0.11, type: 'square', vol: 0.06, delay: 0.28 });
                           noise({ freq: 3600, dur: 0.1, vol: 0.03, q: 1.8 }); },
    /* a dry tick for a drop coming off the floor. It fires on every bounce
       of every kernel, so it is the quietest thing in this table by some way
       and has no tone under it at all - a pitch heard fifteen times in two
       seconds becomes a melody nobody wrote. */
    bop:     function () { noise({ freq: 1100, dur: 0.04, vol: 0.06, q: 1.4 }); },
    cooldown:function () { tone({ from: 784, to: 330, dur: 0.3, type: 'triangle', vol: 0.11 });
                           noise({ freq: 900, dur: 0.3, vol: 0.06, q: 0.5 }); },
    start:   function () { tone({ from: 392, to: 392, dur: 0.08, type: 'square', vol: 0.12 });
                           tone({ from: 523, to: 523, dur: 0.08, type: 'square', vol: 0.12, delay: 0.08 });
                           tone({ from: 659, to: 659, dur: 0.08, type: 'square', vol: 0.12, delay: 0.16 });
                           tone({ from: 784, to: 784, dur: 0.2, type: 'square', vol: 0.12, delay: 0.24 }); },

    /* ---- the hole in the floor, and what is under it ----

       SIX of these seven are a triangle, this table's quietest voice,
       because they all happen while the room is already making noise -
       the squares belong to the points, the plates and the fanfares, and
       a hole in the floor that arrived on a square would be heard as
       another pickup. BREACH is the seventh and has to be the exception:
       it IS the flap, square and all, because the square is what the
       player just got his wing back on. */
    /* the funnel is still ahead of you: two notes up, two notes back,
       which is the shape of a question and not of a prize */
    funnelHint:function () { tone({ from: 440, to: 880, dur: 0.12, type: 'triangle', vol: 0.10 });
                           tone({ from: 880, to: 440, dur: 0.14, type: 'triangle', vol: 0.08, delay: 0.12 }); },
    /* and down. A long fall in the pitch with the air past the ears under
       it - the one sound in the table that goes nowhere but down. */
    funnel:  function () { tone({ from: 620, to: 110, dur: 0.40, type: 'triangle', vol: 0.14 });
                           noise({ freq: 2400, dur: 0.35, vol: 0.07, q: 0.6 }); },
    /* chalk on slate, and the low note is the room being a different room */
    chalk:   function () { noise({ freq: 3200, dur: 0.28, vol: 0.12, q: 0.4 });
                           tone({ from: 196, dur: 0.5, type: 'triangle', vol: 0.10 }); },
    /* the board wiped, and the same low note taken back up: chalk's noise
       one octave softer in the filter, then a rise where chalk held */
    erase:   function () { noise({ freq: 1800, dur: 0.22, vol: 0.12, q: 0.5 });
                           tone({ from: 330, to: 660, dur: 0.16, type: 'triangle', vol: 0.10 }); },
    /* going under: the splash is the noise and the pitch follows him down */
    dive:    function () { noise({ freq: 1400, dur: 0.20, vol: 0.18, q: 0.6 });
                           tone({ from: 240, to: 90, dur: 0.18, type: 'triangle', vol: 0.10 }); },
    /* and coming back up. It IS the flap, because that is what the player
       just got back - a tight splash on top of it says where from. */
    breach:  function () { SFX.flap();
                           noise({ freq: 1100, dur: 0.14, vol: 0.12, q: 0.8 }); },
    /* he is under a plank, and this fires on every one of them: bop's job
       on bop's rules, one note, no noise, the quietest tone in the table */
    under:   function () { tone({ from: 196, dur: 0.07, type: 'triangle', vol: 0.07 }); },

    /* ---- toy guns, and the King ----

       Named for the sound and not for the level, like every other entry
       here, though for now only the Fort's Cupmen ask for them. The art
       never plays these itself: a shot carries its sound in `cry` and the
       engine plays it as the shot is admitted, one at a time through its
       own rate limit, and the King's arrival and fall ask through the run's
       ledger the same way. The three gun voices fire a dozen times a
       minute between them, so they are short and quiet, under half the
       flap's volume, and each is a different SHAPE rather than a different
       pitch of one shape - the player has to hear which rank fired without
       looking, and three pitches of one snap are a tune. A pellet popping
       on cardboard is not here at all: it is bop, the quiet tick a kernel
       makes on the floor, because that is what it is. */
    /* a toy blaster's spring: a short bright snap falling in pitch, square
       for the spring and a breath of high noise for the air it pushes */
    pew:     function () { tone({ from: 1400, to: 380, dur: 0.07, type: 'square', vol: 0.06 });
                           noise({ freq: 2600, dur: 0.04, vol: 0.05, q: 1.4 }); },
    /* the Sentinel's SAW, one tick of a burst of three 0.14s apart: dry
       and narrow (q 2), lower than pew so three in a row read as a
       mechanism and not as three blasters */
    rattle:  function () { noise({ freq: 1500, dur: 0.035, vol: 0.06, q: 2 });
                           tone({ from: 520, to: 300, dur: 0.035, type: 'square', vol: 0.04 }); },
    /* the Green's shotgun: two pellets leave in one frame, so ONE sound,
       wide and low - mostly noise, with a short square thump under it */
    blast:   function () { noise({ freq: 700, dur: 0.12, vol: 0.10, q: 0.9 });
                           tone({ from: 240, to: 120, dur: 0.08, type: 'square', vol: 0.06 }); },
    /* landing on a crown: a hollow plastic cup going boing. The pitch goes
       UP, the one landing in the table that does, because the player went
       up off it; triangle because it is a soft thing being struck */
    stomp:   function () { tone({ from: 320, to: 640, dur: 0.12, type: 'triangle', vol: 0.14 });
                           noise({ freq: 800, dur: 0.08, vol: 0.10, q: 0.8 }); },
    /* something called up out of nothing - the King's floating guns, and
       his own arrival: one rising sweep, struck twice, 0.1s apart, so it
       shimmers instead of zipping */
    summon:  function () { tone({ from: 220, to: 880, dur: 0.25, type: 'triangle', vol: 0.09 });
                           tone({ from: 220, to: 880, dur: 0.25, type: 'triangle', vol: 0.09, delay: 0.1 }); },
    /* THE KING IS DOWN. Three two-voice chords FALLING a step at a time
       and then one long low triangle under them - a toppling, not a
       triumph. Chords for badge's reason (every rising arpeggio here
       already means something: the stall unlock, the heat, the life, the
       start), and falling because the unlock fanfare climbs and this must
       never be heard as a doodad coming free. The badge chime follows it
       on the same frame, so it stays at 0.10 against the fanfare's 0.13. */
    regicide:function () { tone({ from: 784, dur: 0.12, type: 'square', vol: 0.10 });
                           tone({ from: 988, dur: 0.12, type: 'square', vol: 0.10 });
                           tone({ from: 659, dur: 0.12, type: 'square', vol: 0.10, delay: 0.12 });
                           tone({ from: 830, dur: 0.12, type: 'square', vol: 0.10, delay: 0.12 });
                           tone({ from: 523, dur: 0.12, type: 'square', vol: 0.10, delay: 0.24 });
                           tone({ from: 659, dur: 0.12, type: 'square', vol: 0.10, delay: 0.24 });
                           tone({ from: 196, dur: 0.5, type: 'triangle', vol: 0.10, delay: 0.36 }); },

    /* ---- the Dining Room ---- */
    /* SPIN caught: three rising sweeps a fifth of a second long, each
       starting where the last one got to, so it climbs like something
       being wound up - the heat is a burst and the lime a fizz, and this
       has to be heard as the third, different thing */
    spin:    function () { tone({ from: 330, to: 660, dur: 0.09, type: 'triangle', vol: 0.12 });
                           tone({ from: 494, to: 988, dur: 0.09, type: 'triangle', vol: 0.12, delay: 0.08 });
                           tone({ from: 659, to: 1318, dur: 0.16, type: 'triangle', vol: 0.12, delay: 0.16 });
                           noise({ freq: 2600, dur: 0.3, vol: 0.05, q: 0.7, delay: 0.1 }); },
    /* a spinning doodad coming off a pillar: a short bright ping with a
       scrape under it. Rate limited by the engine (clankAt), so a doodad
       shoved along a column's face is a few of these, not a buzz */
    clank:   function () { tone({ from: 1760, to: 1320, dur: 0.06, type: 'square', vol: 0.07 });
                           noise({ freq: 4200, dur: 0.06, vol: 0.07, q: 2.2 }); },
    /* a squeeze bottle letting go: a wet rasp that falls, then a splutter */
    squirt:  function () { noise({ freq: 1200, dur: 0.16, vol: 0.09, q: 0.9 });
                           tone({ from: 260, to: 120, dur: 0.12, type: 'sawtooth', vol: 0.05 });
                           noise({ freq: 700, dur: 0.06, vol: 0.06, q: 1.6, delay: 0.14 }); },
    /* the humidifier: a long breath of high noise, rising then falling */
    hiss:    function () { noise({ freq: 5200, dur: 0.9, vol: 0.06, q: 0.4 });
                           noise({ freq: 2600, dur: 0.6, vol: 0.04, q: 0.6, delay: 0.15 }); },
    /* a hollow knock - a cork on wood, the pole's hook on plaster */
    tock:    function () { tone({ from: 620, to: 480, dur: 0.05, type: 'triangle', vol: 0.12 });
                           noise({ freq: 1400, dur: 0.03, vol: 0.05, q: 2 }); },
    /* silverware on a table: two high partials, slightly apart */
    clink:   function () { tone({ from: 2350, dur: 0.07, type: 'triangle', vol: 0.06 });
                           tone({ from: 3150, dur: 0.05, type: 'triangle', vol: 0.04, delay: 0.015 }); },
    /* a motor spinning up - the mop rolling in */
    whirr:   function () { tone({ from: 70, to: 210, dur: 0.7, type: 'sawtooth', vol: 0.07 });
                           noise({ freq: 600, dur: 0.8, vol: 0.06, q: 0.7 }); },
    /* a soft landing - lint, a feather: barely there */
    pat:     function () { noise({ freq: 900, dur: 0.05, vol: 0.04, q: 0.8 }); },

    /* ---- the TV ---- */
    /* AN OLD SET COMING ON: the relay's thunk, a crackle of charge on the
       glass, the degauss coil's low boing and the thin whine of the
       flyback climbing in behind it - pitched at 7-8kHz and quiet, because
       the real one is at 15.7kHz and half the people playing could not
       hear it anyway */
    tvOn:    function () { tone({ from: 72, to: 40, dur: 0.16, type: 'triangle', vol: 0.2 });
                           noise({ freq: 3400, dur: 0.14, vol: 0.08, q: 0.9 });
                           tone({ from: 62, to: 48, dur: 0.55, type: 'sawtooth', vol: 0.07, delay: 0.06 });
                           tone({ from: 7200, to: 8400, dur: 0.7, type: 'sine', vol: 0.018, delay: 0.1 }); },
    /* and going off: the picture collapsing to a dot is a falling zap */
    tvOff:   function () { tone({ from: 1900, to: 110, dur: 0.36, type: 'sine', vol: 0.08 });
                           noise({ freq: 2400, dur: 0.16, vol: 0.05, q: 0.8 });
                           tone({ from: 80, dur: 0.05, type: 'triangle', vol: 0.12, delay: 0.32 }); },
    /* a channel knob going round one click, and a blip of nothing between
       the stations */
    chan:    function () { noise({ freq: 3200, dur: 0.025, vol: 0.12, q: 3 });
                           tone({ from: 140, dur: 0.03, type: 'square', vol: 0.06 });
                           noise({ freq: 4200, dur: 0.18, vol: 0.06, q: 0.5, delay: 0.03 }); },
    /* the snow coming up: a swell of static, not a burst */
    snow:    function () { noise({ freq: 5200, dur: 1.2, vol: 0.075, q: 0.3, attack: 0.45 });
                           noise({ freq: 1900, dur: 0.9, vol: 0.04, q: 0.5, attack: 0.3, delay: 0.1 }); },
    /* a set hunting for a picture: three slurs of a tuning warble */
    tune:    function () { tone({ from: 600, to: 920, dur: 0.12, type: 'sine', vol: 0.06 });
                           tone({ from: 920, to: 700, dur: 0.12, type: 'sine', vol: 0.06, delay: 0.12 });
                           tone({ from: 700, to: 1240, dur: 0.16, type: 'sine', vol: 0.06, delay: 0.24 });
                           noise({ freq: 3000, dur: 0.4, vol: 0.025, q: 0.6 }); },

    /* ---- the Kitchen ---- */
    /* a burner or a valve clicking over: two dry ticks, the telegraph a
       player learns to hear before anything in the kitchen goes off */
    tick:    function () { tone({ from: 2100, dur: 0.025, type: 'square', vol: 0.06 });
                           noise({ freq: 3600, dur: 0.02, vol: 0.05, q: 2.4 });
                           tone({ from: 2100, dur: 0.025, type: 'square', vol: 0.06, delay: 0.11 });
                           noise({ freq: 3600, dur: 0.02, vol: 0.05, q: 2.4, delay: 0.11 }); },
    /* a column of fire going up: the low whump of the air being taken,
       then the roar thinning out above it */
    ignite:  function () { tone({ from: 70, to: 140, dur: 0.22, type: 'triangle', vol: 0.18 });
                           noise({ freq: 380, dur: 0.5, vol: 0.20, q: 0.6, attack: 0.04 });
                           noise({ freq: 1500, dur: 0.6, vol: 0.07, q: 0.5, delay: 0.08 }); },
    /* a pan landing on stone: a struck partial and its overtone, ringing */
    clang:   function () { tone({ from: 520, to: 500, dur: 0.30, type: 'triangle', vol: 0.11 });
                           tone({ from: 1370, to: 1330, dur: 0.22, type: 'triangle', vol: 0.06 });
                           noise({ freq: 2200, dur: 0.05, vol: 0.08, q: 1.4 }); },
    /* a knife landing point-first: a dull knock and the blade's short sing */
    thunk:   function () { tone({ from: 240, to: 150, dur: 0.06, type: 'triangle', vol: 0.15 });
                           noise({ freq: 900, dur: 0.04, vol: 0.08, q: 1.2 });
                           tone({ from: 3300, to: 3100, dur: 0.12, type: 'sine', vol: 0.03, delay: 0.02 }); },
    /* the pressure valve: a thin rising whistle that wavers */
    whistle: function () { tone({ from: 1650, to: 2050, dur: 0.35, type: 'sine', vol: 0.06 });
                           tone({ from: 2050, to: 1900, dur: 0.18, type: 'sine', vol: 0.06, delay: 0.35 });
                           tone({ from: 1900, to: 2250, dur: 0.30, type: 'sine', vol: 0.06, delay: 0.53 });
                           noise({ freq: 5000, dur: 0.8, vol: 0.02, q: 0.8 }); },
    /* a strong blast of steam: the hiss's big brother, a hard front */
    steam:   function () { noise({ freq: 4600, dur: 0.9, vol: 0.12, q: 0.5 });
                           noise({ freq: 1800, dur: 0.6, vol: 0.07, q: 0.6, delay: 0.05 }); },
    /* baskets slamming out, a press clamping shut: a heavy thud with a
       rattle of metal behind it */
    slam:    function () { noise({ freq: 170, dur: 0.20, vol: 0.30, q: 0.6 });
                           tone({ from: 95, to: 55, dur: 0.16, type: 'triangle', vol: 0.18 });
                           noise({ freq: 2400, dur: 0.06, vol: 0.06, q: 1.8, delay: 0.03 }); },
    /* the microwave's ding: one clean bell, its fifth above */
    ding:    function () { tone({ from: 1760, to: 1760, dur: 0.7, type: 'sine', vol: 0.09 });
                           tone({ from: 2640, to: 2640, dur: 0.45, type: 'sine', vol: 0.035 }); },
    /* sparks: three short dry crackles */
    zap:     function () { noise({ freq: 6200, dur: 0.05, vol: 0.10, q: 2.6 });
                           noise({ freq: 5200, dur: 0.04, vol: 0.09, q: 2.6, delay: 0.07 });
                           noise({ freq: 7000, dur: 0.05, vol: 0.08, q: 2.6, delay: 0.15 });
                           tone({ from: 120, dur: 0.18, type: 'sawtooth', vol: 0.03 }); },
    /* a lid popping off */
    pop:     function () { tone({ from: 380, to: 980, dur: 0.07, type: 'square', vol: 0.11 });
                           noise({ freq: 1600, dur: 0.05, vol: 0.08, q: 1.2 }); },
    /* the cold snap coming on: a glassy shimmer that falls, under a breath */
    chill:   function () { tone({ from: 2800, to: 1200, dur: 1.1, type: 'sine', vol: 0.045 });
                           tone({ from: 3600, to: 1500, dur: 1.0, type: 'sine', vol: 0.025, delay: 0.08 });
                           noise({ freq: 6000, dur: 1.2, vol: 0.05, q: 0.4, attack: 0.5 }); },
    /* frozen solid: a crunch, and the ice settling round him */
    freeze:  function () { noise({ freq: 2600, dur: 0.28, vol: 0.20, q: 0.7 });
                           tone({ from: 1300, to: 520, dur: 0.22, type: 'square', vol: 0.05 });
                           noise({ freq: 5400, dur: 0.5, vol: 0.05, q: 0.6, delay: 0.1 }); },
    /* the ice cracking, once a pillar */
    icecrack:function () { noise({ freq: 3200, dur: 0.07, vol: 0.14, q: 2.0 });
                           tone({ from: 1700, to: 1400, dur: 0.08, type: 'triangle', vol: 0.06 }); },
    /* and breaking free: a burst of glass and a bright run upward */
    shatter: function () { noise({ freq: 3900, dur: 0.40, vol: 0.20, q: 0.8 });
                           tone({ from: 1568, dur: 0.07, type: 'triangle', vol: 0.07, delay: 0.04 });
                           tone({ from: 2093, dur: 0.07, type: 'triangle', vol: 0.07, delay: 0.10 });
                           tone({ from: 2637, dur: 0.12, type: 'triangle', vol: 0.07, delay: 0.16 }); },
    /* ---- 4-4 THE CABINETS (js/cabinets.js). Glass breaks fifty times a
       minute late in this bay, so 'crush' is short and quiet; 'chink' is
       the let-go's tell and must cut through it. ---- */
    /* a ceramic mug rocking on a glass shelf: two short ticks (sent twice a let-go, four ticks) */
    chink:   function () { tone({ from: 1900, to: 1650, dur: 0.035, type: 'square', vol: 0.085 });
                           tone({ from: 2100, to: 1800, dur: 0.03, type: 'square', vol: 0.07, delay: 0.09 }); },
    /* a glass breaking on a glass shelf: a short bright noise and a falling glassy note */
    crush:   function () { noise({ freq: 3600, dur: 0.13, vol: 0.08, q: 1.3 });
                           tone({ from: 2600, to: 1700, dur: 0.05, type: 'triangle', vol: 0.04 }); },
    /* ---- 4-5 THE DISHWASHER (js/dishwasher.js). WASH is the busiest part of
       the game, so nothing here is above 0.10 and the art rate-limits the
       spray, the bubbles and the pops on its own program clock. ---- */
    /* the pump spinning up: a low sawtooth swell with the water's rush under it */
    thrum:   function () { tone({ from: 46, to: 92, dur: 0.8, type: 'sawtooth', vol: 0.09, attack: 0.3 });
                           noise({ freq: 240, dur: 0.6, vol: 0.04, q: 0.5 }); },
    /* a jet starting: a hiss that opens, not a snap */
    spray:   function () { noise({ freq: 2600, dur: 0.45, vol: 0.07, q: 0.4, attack: 0.12 }); },
    /* a dish about to fly out of the spray at the edge: a splash and a glassy tick */
    splashIn:function () { noise({ freq: 1800, dur: 0.10, vol: 0.09, q: 0.9 });
                           tone({ from: 2100, dur: 0.04, type: 'triangle', vol: 0.05, delay: 0.06 }); },
    /* the drain at CLEAN: two falling gulps, the second a fifth lower */
    glug:    function () { tone({ from: 190, to: 85, dur: 0.42, type: 'triangle', vol: 0.10 });
                           tone({ from: 127, to: 57, dur: 0.42, type: 'triangle', vol: 0.08, delay: 0.32 }); },
    /* the dishwasher's end-of-cycle beep, played three times by three cries 0.5 s apart */
    beep:    function () { tone({ from: 2093, dur: 0.11, type: 'square', vol: 0.075 }); },
    /* a soap bubble bursting (quiet; at most one in 0.35 s) */
    bubble:  function () { tone({ from: 900, to: 1500, dur: 0.03, type: 'sine', vol: 0.035 }); },
    /* a flying glass bursting on a stack: a short bright tinkle - the ice's
       'shatter' is a long 0.20 burst and comes ten times a minute in here */
    tinkle:  function () { noise({ freq: 4200, dur: 0.12, vol: 0.08, q: 1.2 });
                           tone({ from: 2637, dur: 0.05, type: 'triangle', vol: 0.05 });
                           tone({ from: 3520, dur: 0.05, type: 'triangle', vol: 0.04, delay: 0.05 }); },

    /* ---- ROCKY'S RINSE CYCLE (js/scene_play.js, "the wave"). The wave
       arriving under him: water opening and swelling over a low surge, and
       two bright squares on top so it is still heard as a pickup ---- */
    wave:    function () { noise({ freq: 1400, dur: 0.6, vol: 0.12, q: 0.5, attack: 0.08 });
                           tone({ from: 110, to: 220, dur: 0.45, type: 'sawtooth', vol: 0.06, attack: 0.1 });
                           tone({ from: 784, dur: 0.07, type: 'square', vol: 0.11, delay: 0.12 });
                           tone({ from: 1046, dur: 0.2, type: 'square', vol: 0.11, delay: 0.19 }); },
    /* and letting him down: a splash, then the water running off */
    wash:    function () { noise({ freq: 900, dur: 0.14, vol: 0.14, q: 0.8 });
                           noise({ freq: 2200, dur: 0.5, vol: 0.06, q: 0.5, delay: 0.1 });
                           tone({ from: 520, to: 260, dur: 0.3, type: 'triangle', vol: 0.08 }); },

    /* ---- the title screens' toys ---- */
    /* a shooting star over the stands: a thin falling whistle, and the faint
       fizz of it burning out at the end */
    star:    function () { tone({ from: 2600, to: 700, dur: 0.45, type: 'sine', vol: 0.05 });
                           noise({ freq: 4000, dur: 0.08, vol: 0.03, delay: 0.3 }); },
    /* the porch's whoosh, the Land rushing past: a swell of air that falls
       away as it goes by */
    whoosh:  function () { noise({ freq: 2400, dur: 0.55, vol: 0.10, q: 0.6, attack: 0.12 });
                           noise({ freq: 700, dur: 0.4, vol: 0.05, q: 0.5, attack: 0.08, delay: 0.1 }); },
    /* THE CROWD GOES WILD, in the stands: a roar that swells and rolls away,
       a brighter hiss of cheering over it, and a whoop riding on top */
    cheer:   function () { noise({ freq: 1100, dur: 1.3, vol: 0.12, q: 0.4, attack: 0.18 });
                           noise({ freq: 2800, dur: 1.0, vol: 0.05, q: 0.7, attack: 0.12, delay: 0.08 });
                           tone({ from: 700, to: 1250, dur: 0.22, type: 'square', vol: 0.05, delay: 0.15 });
                           tone({ from: 900, to: 1500, dur: 0.18, type: 'square', vol: 0.04, delay: 0.45 }); },
    /* THE LOGO'S EIGHT NOTES, a C major scale from middle C's octave up, one
       per letter of LAND OF DOODADS: a struck triangle with a tick of noise
       for the mallet, so the letters sound like a toy glockenspiel */
    note1:   function () { note(523); },
    note2:   function () { note(587); },
    note3:   function () { note(659); },
    note4:   function () { note(698); },
    note5:   function () { note(784); },
    note6:   function () { note(880); },
    note7:   function () { note(988); },
    note8:   function () { note(1047); }
  };

  /* ---------------------------------------------------------- samples

     The synth above is the house style and it stays. This is the single
     exception, because an unlock is the one moment in the game that is
     worth a voice rather than an arpeggio, and no arrangement of square
     waves was going to be that.

     The synth fanfare is still there and still correct: if the recording
     has not arrived, or the browser will not decode it, or the fetch fails
     on somebody's file:// page, play() falls through to it. The biggest
     moment in the game never goes silent because of an asset.          */

  /* Keyed by what the sound DOES, so a role swaps from synth to recording
     by appearing here and nothing at the call sites changes. `vol` is per
     sound because these two want opposite things: a fanfare you hear over
     everything, and an in-play chirp that must sit under the game.

     NERVE went 0.30 -> 0.40 because it was not being heard at all. Mixing
     it down was the right instinct for a sound that COULD fire every couple
     of seconds and the wrong one for how often it actually does: nerve pays
     for a plank threaded within SEVEN pixels and only Cookie has it, so a
     run that is not deliberately shaving planks can go start to finish
     without one. A sound nobody hears is not a subtle sound. */
  var SAMPLES = {
    unlock: { src: 'Assets/sounds/mkoydokoy.mp3', vol: 0.45 },
    nerve:  { src: 'Assets/sounds/stressless.mp3', vol: 0.40 },
    /* A ROOM coming open, which is a rarer and bigger thing than a stall or
       a bay: there is one score-gated room in the game today and the player
       crosses it once. Louder than the stall fanfare for that reason, and
       its own recording rather than the same one twice. */
    room:   { src: 'Assets/sounds/wholenewworld.mp3', vol: 0.5 },

    /* THE DOODADS' OWN VOICES, one per stall, played when the character
       select lands on that doodad. js/doodads.js names the role in the
       doodad's own `voice` field, so a ninth doodad with a recording is a
       file, a line here and a line there - and a doodad with no recording
       says nothing extra, which is why `fallback` is 'move' rather than a
       voice-shaped arpeggio nobody asked for.

       They all share one CHANNEL. Holding an arrow walks the whole rail in
       a second and a half, and without it that is five recordings playing
       over one another; with it, each one cuts the last off exactly the way
       moving the cursor cuts off the click. See playSample.

       vol 0.40, down from the 0.55 these shipped at, and the same as the
       in-play chirp. These are the only recordings in the game that fire on
       a CURSOR MOVE - they are heard many times in the few seconds somebody
       spends on this screen, where the fanfares are heard once a week - so
       they belong under everything else rather than over it.

       Billy, Saddam and Maximus are their own recordings, clean enough to
       want nothing but a trim and the gain; Gerald and Inari are their own
       too, and each has its own note below. Cookie and Pepper are cut
       out of one long yard recording, where the calls sit 26 and 32 dB down
       with the room floor right underneath, so both carry a 320 Hz high
       pass and FFT noise reduction before the gain goes on: the room drops
       by about 18 dB and the calls do not move. tools/make_sound.sh has the
       exact command for each. */
    voiceCookie: { src: 'Assets/sounds/cookieselect.mp3', vol: 0.40,
                   channel: 'voice', fallback: 'move' },
    voicePepper: { src: 'Assets/sounds/pepperselect.mp3', vol: 0.40,
                   channel: 'voice', fallback: 'move' },
    voiceMaximus:{ src: 'Assets/sounds/maximusselect.mp3', vol: 0.40,
                   channel: 'voice', fallback: 'move' },
    voiceBilly:  { src: 'Assets/sounds/billyselect.mp3',  vol: 0.40,
                   channel: 'voice', fallback: 'move' },
    voiceSaddam: { src: 'Assets/sounds/saddamselect.mp3', vol: 0.40,
                   channel: 'voice', fallback: 'move' },
    /* GERALD'S IS NEARLY ALL LOW END. His recording is a pulsing grumble
       under about 220 Hz for its whole 2.7 seconds, with a few clicks over
       the top, so it is kept whole with only the sub-bass cut (30 Hz) -
       a high pass at the others' 90 Hz would take half of him away. Peak
       normalised like the rest it still measures -26 LUFS against the
       -15 to -16 of Cookie, Pepper, Billy and Maximus (Saddam, the other
       low one, is -30), so he gets a little more of the channel: 0.52.
       It is the honest ceiling - laptop and phone speakers barely carry
       what is under 150 Hz, and more volume there would mostly be felt
       on headphones rather than heard on a speaker. */
    voiceGerald: { src: 'Assets/sounds/geraldselect.mp3', vol: 0.52,
                   channel: 'voice', fallback: 'move' },
    /* INARI'S MEOW sat 30 dB under a room rumble in the recording, so it is
       cut out of the middle (0.18-1.06 s) behind a steep 450 Hz high pass,
       three poles' worth, under her lowest harmonic at about 550 Hz, with a
       7 kHz low pass and FFT noise reduction: the rumble ends up about 50
       dB below the call. It measures -12 LUFS, nearly 4 dB hotter than the
       other four, so 0.28 here is the 0.40 they play at, matched on
       measured loudness rather than on peak. */
    voiceInari:  { src: 'Assets/sounds/inariselect.mp3',  vol: 0.28,
                   channel: 'voice', fallback: 'move' },

    /* HOT WING'S SHOUT, every time he catches a hot drop - ON TOP of the heat's
       own whoosh, which still plays, the owner's call. Its own channel (the
       name), so a second catch inside the 3.9 seconds starts it again from
       the top instead of stacking two. Peak normalised it measures -6.5
       LUFS, ten dB over the voices, so 0.14 puts it at about -23.5 as
       heard: level with the stall fanfare (-16.5 at 0.45), which is the
       other recording that plays over a run. No fallback: if the bytes are
       not in yet, the whoosh is still there. */
    leeroy:      { src: 'Assets/sounds/leeroy.mp3', vol: 0.14 },

    /* BILLY'S HURM: thirteen noises he made at the piano, one after the
       other in a single file. Nothing plays it by name - js/instruments.js
       reads the decoded buffer and plays one noise at a time out of it, at
       the pitch THE KEYBOARD asks for (js/voices_billy.js has the map). It
       is here so that it is fetched and decoded with everything else. */
    hurm:        { src: 'Assets/sounds/hurm.mp3', vol: 0.40 }
  };

  var bytes = {};               /* name -> ArrayBuffer, fetched at boot   */
  var buffers = {};             /* name -> AudioBuffer, decoded once ctx  */
  var sounding = {};            /* name -> the source currently playing   */

  /* the single file build inlines the sound as a data uri, exactly as it
     does the sprite frames, because a file:// page may not fetch its
     neighbours */
  function sampleSrc(name) {
    var inlined = window.DOODAD_SOUNDS;
    return (inlined && inlined[name]) || (SAMPLES[name] && SAMPLES[name].src);
  }

  function loadSample(name) {
    var url = sampleSrc(name);
    if (!url) return;
    if (url.indexOf('data:') === 0) {
      /* already in memory: unpack it rather than asking the network for
         something that is sitting in the page */
      try {
        var b64 = url.slice(url.indexOf(',') + 1);
        var bin = atob(b64), n = bin.length, arr = new Uint8Array(n), i;
        for (i = 0; i < n; i++) arr[i] = bin.charCodeAt(i);
        bytes[name] = arr.buffer;
      } catch (e) { return; }
      decodeSample(name);
      return;
    }
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url, true);
    xhr.responseType = 'arraybuffer';
    xhr.onload = function () {
      /* status 0 is a local file that loaded */
      if (xhr.status === 200 || xhr.status === 0) {
        bytes[name] = xhr.response;
        decodeSample(name);
      }
    };
    xhr.onerror = function () {};        /* the synth fanfare covers for it */
    try { xhr.send(); } catch (e) {}
  }

  /* Decoding needs the context, and the context needs a gesture, so this is
     called both when the bytes land and when the context is finally made -
     whichever happens second is the one that does the work. */
  function decodeSample(name) {
    if (!ctx || buffers[name] || !bytes[name]) return;
    /* decodeAudioData DETACHES what it is given, so hand it a copy: a
       decode that fails must not take the bytes with it */
    var copy = bytes[name].slice(0);
    var keep = function (buf) { if (buf) buffers[name] = buf; };
    try {
      var p = ctx.decodeAudioData(copy, keep, function () {});
      if (p && p.then) p.then(keep, function () {});
    } catch (e) {}
  }

  function decodeAll() { for (var name in SAMPLES) decodeSample(name); }

  /* Returns whether it actually played, which is what lets play() fall back
     to the synth without knowing why it did not. */
  function playSample(name) {
    if (!ctx || muted || !buffers[name]) return false;
    /* One at a time. A score that opens a level AND a doodad calls this
       twice in the same frame, and two four-second voices over each other
       is a mess - so whatever is sounding is stopped and it starts again
       from the top, which is also what makes a second unlock feel like a
       second unlock rather than a smear.

       A CHANNEL rather than the name, for the one case where the rule has
       to cover a whole family: the doodads' voices all share 'voice', so
       walking the character select's rail cuts each call off with the next
       instead of stacking a farmyard. Everything else is its own channel by
       default, which is what the name alone always meant. */
    var ch = (SAMPLES[name] && SAMPLES[name].channel) || name;
    if (sounding[ch]) {
      try { sounding[ch].stop(); } catch (e) {}
      sounding[ch] = null;
    }
    var src = ctx.createBufferSource();
    src.buffer = buffers[name];
    var gain = ctx.createGain();
    gain.gain.value = SAMPLES[name].vol;
    src.connect(gain); gain.connect(master);
    src.onended = function () { if (sounding[ch] === src) sounding[ch] = null; };
    src.start();
    sounding[ch] = src;
    return true;
  }

  function play(name) {
    var s = SAMPLES[name], fn = SFX[name];
    if (!fn && !s) return;
    unlock();
    if (playSample(name)) return;
    /* A recording with no synth entry of its own - which is every voice,
       because there is no arpeggio that sounds like Billy - still has to
       make SOME noise on the frame its bytes have not arrived yet, or the
       first press after a cold boot is the one that feels broken. */
    if (!fn && s.fallback) fn = SFX[s.fallback];
    if (fn) fn();
  }

  /* the bytes can be on their way before anything has been touched; only
     the decoding has to wait for a gesture */
  for (var s in SAMPLES) loadSample(s);

  /* A LEVEL'S OWN SOUNDS. A bay file registers what only it plays at load
     time - `Audio3.define('creak', function () { Audio3.tone({...}); })` -
     so a new room never has to edit this file, and two bays built side by
     side never collide in SFX. tone/noise/note are the same voices every
     sound above is made of. A name already taken is refused (and said so
     on the console), because a bay silently re-voicing `hit` for the whole
     game is the one mistake this cannot be allowed to make. */
  function define(name, fn) {
    if (SFX[name] || SAMPLES[name]) {
      if (window.console) console.warn('Audio3.define: "' + name + '" is taken');
      return false;
    }
    SFX[name] = fn;
    return true;
  }
  function has(name) { return !!(SFX[name] || SAMPLES[name]); }

  return { unlock: unlock, play: play, toggleMute: toggleMute, isMuted: isMuted,
           define: define, has: has, tone: tone, noise: noise, note: note,
           /* the clock, for a bay that schedules notes in tempo; null until
              the first gesture has made a context */
           now: function () { return ctx ? ctx.currentTime : 0; },
           /* for js/instruments.js, which builds real instruments for THE
              KEYBOARD and needs what tone() has: the context (null until
              the first gesture), the master output it must play INTO so
              that M still mutes it, and a recording once it has decoded */
           context: function () { return ctx; },
           output: function () { return master; },
           buffer: function (name) { return buffers[name] || null; } };
})();
