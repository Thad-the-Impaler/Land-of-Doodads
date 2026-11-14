/* ------------------------------------------------------------------
   Land of Doodads - THE LAB, the room itself
   The third bedroom, the toy one: the long desk buried in bricks, the den
   under the loft bed, the bed itself, a city of bricks across the floor,
   and behind the dresser, where lost things go, no back wall at all.
   THE TOY DESK, THE DEN, THE BED, THE BRICK CITY and THE LAND OF THE LOST
   each paint their own scene; what lives here is what they share.

   THE ROOM IS THE LIGHT. The most colourful place in the game, at night,
   under its LED strip - and the strip is a ROOM-WIDE RULE, as the
   killing lid was the Kitchen's: WHATEVER IS THE COLOUR OF THE LIGHT IS
   NOT THERE. The whole system (the strip, its schedule, the sweeping
   front, the fairness hold, the tint and the ghosts) lives in this file
   so that the four bays under the strip agree to the pixel.
   The API is `Lab.led` (see THE LED, below), and it is driven by the bay:
   a bay calls Lab.led.screen() from its stepScreen and Lab.led.step()
   from its stepWorld, and asks Lab.led.track() what each coloured thing
   is this frame. Nothing in here ever names a bay.

   THE LID KILLS in all five: the strip itself in the first four, the
   churning drifts of junk in the Land of the Lost.
------------------------------------------------------------------ */
'use strict';

var Lab = (function () {

  /* The room's pigments, true colours before the LED's tint; by
     convention a bay aliases this table as `L`. */
  var P = {
    wall: '#cfcabd', white: '#f4f2ec', whiteShade: '#cfd2d6',
    /* the bricks */
    red: '#e3262e', yellow: '#ffd21f', green: '#1fae4b', blue: '#1e63d6',
    orange: '#ff8a1e', purple: '#7b3fc4', brickWhite: '#f4f4f4',
    plate: '#9ea3a8', plateDark: '#5b6066',
    /* the desk's craft */
    cork: '#b98a52', cardboard: '#b58b5a', tape: '#2a50c8',
    /* the big painting */
    paintBlue: '#1f7fd0', paintSpatter: '#eef6ff', paintGreen: '#2fae5a', paintStreak: '#e23b2e',
    /* the letter board */
    felt: '#e9dfc3', boardOak: '#b9925c', letters: '#1c1c1c',
    /* the bed and its residents */
    duvet: '#f2f0ea', blanket: '#b3202a',
    sheetRed: '#d8384a', sheetNavy: '#1f2a5a', sheetWhite: '#f4f2ec',
    shark: '#9aa1a8', seal: '#2f62c8', duck: '#ffcf2e', duckOrange: '#ff8a1e', turtle: '#7a8c3a',
    octo: '#ff9a5a', octoPink: '#ff5aa0', penguin: '#15151a', beak: '#ff7a1e',
    /* the den */
    denLamp: '#ffd58a', denLampHot: '#ffb44a', pine: '#c99a5b', stripeNavy: '#1e3f9a', bin: '#f2c81e',
    /* the shag rug */
    shag: '#d9d4c8', shagShade: '#b8b2a4',
    /* the rift */
    rift0: '#140a24', rift1: '#24103f', rift2: '#3b1a66', rift3: '#5a2a9a', haze: '#a23ad0', beam: '#ffe9b0'
  };

  /* THE LED's colours. Four RULE colours, each with a brick shape so that
     hue is never the only cue, and four MOOD colours from the owner's photo
     series that carry no rule. */
  var LED = {
    white: '#fff8ee',
    red: '#ff2a3c', yellow: '#ffe23a', green: '#22e06a', blue: '#2a6bff',
    cyan: '#1fd8ff', violet: '#8a3dff', magenta: '#ff3ad0', amber: '#ffb020'
  };
  var RULE = ['red', 'yellow', 'green', 'blue'];

  var CEIL = DiningRoom.CEIL;
  var FLOOR = DiningRoom.FLOOR;
  var END_MIN = DiningRoom.END_MIN;
  var CEIL_KILLS = true;
  var AIR = { motes: DiningRoom.AIR.motes, motesHi: DiningRoom.AIR.motesHi };
  var wrap = DiningRoom.wrap, hash = DiningRoom.hash;

  /* ---------------------------------------------------------- pigment maths */
  function hexRGB(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function css(c) {
    return '#' + ((1 << 24) | (Math.round(c[0]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[2]))
      .toString(16).slice(1);
  }
  function mix(a, b, k) {
    var A = hexRGB(a), B = hexRGB(b);
    return css([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k]);
  }

  /* A BRICK'S FOUR TONES off its one colour: the lit top edge, the face,
     the shaded side and the seam. Every bay's bricks are shaded by this, so
     a red brick is the same red on the desk, in the den and in the city. */
  function shades(hex) {
    return { lit: mix(hex, '#ffffff', 0.42), base: hex, shade: mix(hex, '#0a0612', 0.26),
             dark: mix(hex, '#0a0612', 0.58) };
  }

  /* ONE BRICK, side on: a face `w` by `h` with its lit top row, its shaded
     right column and bottom row, and - if `studs` > 0 - that many studs
     standing 2 px proud of the top (drawn ABOVE y: leave the room). */
  function brick(c, x, y, w, h, hex, studs) {
    var s = shades(hex);
    c.fillStyle = s.base; c.fillRect(x, y, w, h);
    c.fillStyle = s.lit; c.fillRect(x, y, w - 1, 1);
    c.fillStyle = s.shade; c.fillRect(x + w - 1, y, 1, h); c.fillRect(x, y + h - 1, w, 1);
    c.fillStyle = s.dark; c.fillRect(x + w - 1, y + h - 1, 1, 1);
    if (studs > 0) {
      var pitch = w / studs, sw = Math.max(2, Math.round(pitch * 0.55));
      for (var i = 0; i < studs; i++) {
        var sx = Math.round(x + pitch * (i + 0.5) - sw / 2);
        c.fillStyle = s.base; c.fillRect(sx, y - 2, sw, 2);
        c.fillStyle = s.lit; c.fillRect(sx, y - 2, sw - 1, 1);
        c.fillStyle = s.shade; c.fillRect(sx + sw - 1, y - 2, 1, 2);
      }
    }
  }

  /* =====================================================================
     THE LED

     WHATEVER IS THE COLOUR OF THE LIGHT IS NOT THERE.

     One strip of diodes runs along the top of the room. It is one colour
     at a time (or, in a PARTY, four moving stripes of colour), and a hard
     thing painted that colour is a GHOST while the light is on it: a
     dotted outline, a fifth of its colour, twinkling - and no box.

     A COLOUR CHANGE IS A PLACE, NOT A MOMENT. For `tele` seconds (1.0) the
     right-hand 60 px of the strip chases in the colour to come and its
     chime plays; then a FRONT leaves the right edge and sweeps left at
     520 px/s, the old colour ahead of it and the new behind. A thing
     changes state as the front crosses IT, so the player watches the
     change arrive.

     The state is one small object of numbers and strings kept on the
     run's ledger (`run.ledger.led`), so a RETRY starts with a fresh white
     strip; `cur` is this module's pointer at it, re-aimed every frame by
     screen(), so that the draws and rectsFor - which are handed no run -
     read the same state the steps wrote.

       col    the light BEHIND the front (right of it); the light, once it has passed
       old    the light AHEAD of the front (left of it)
       fx     the front's screen x; off the left edge when nothing sweeps
       phase  0 holding, 1 telegraphing `next`, 2 sweeping
       hold   seconds of the present colour left before the bay is asked again
       po     the party stripes' offset (they run left at twice the room's speed)
       t      the presentation clock (twinkle, chase): every state but pause

     `col`/`old`/`next` are a colour's NAME ('white', the four RULE names,
     the four mood names) or 'party'.
  ===================================================================== */
  var FRONT_SPEED = 520;       /* px/s: the front crosses the screen in under a second     */
  var TELE = 1.0;              /* s of chase-and-chime before a front leaves                */
  var TELE_W = 60;             /* px of strip, at the right, that chases                    */
  var MIN_HOLD = 4.0;          /* a rule colour is never held for less: time to use it      */
  var STRIPE = 120;            /* a party stripe's width                                    */
  var PARTY = ['red', 'yellow', 'green', 'blue'];
  var HOLD_AHEAD = 0.35;       /* s: a ghost does not turn solid on a doodad this close...  */
  var HOLD_CLEAR = 12;         /* px: ...and lingers until he is this far clear of it       */
  var MUL_K = 0.68;            /* the backdrop is multiplied this far toward the light      */
  var GLOW_ROWS = 40;          /* the strip's own gradient down the wall                    */
  var PITCH = 6;               /* px between diodes                                         */
  var STRIP_Y = CEIL - 4;      /* rows 20..23: the tape and its diodes                      */

  function fresh() {
    return { col: 'white', old: 'white', fx: -99, phase: 0, next: 'white', nextHold: 0,
             tele: 0, teleFor: TELE, hold: 0, speed: FRONT_SPEED, po: 0, t: 0,
             zap: 0, zapX: 0, wasGrace: false, dead: false, click: false, clickT: 0,
             pend: null, n: 0 };
  }
  var cur = fresh();
  var T = {};                  /* baked: the lid, the diodes, the glows, the dashes */

  function isRule(c) { return c === 'red' || c === 'yellow' || c === 'green' || c === 'blue'; }
  function fieldAt(f, x, s) {
    return f === 'party' ? PARTY[Math.floor(wrap(x + s.po, STRIPE * 4) / STRIPE) & 3] : f;
  }
  /* the NAME of the light at screen x, now */
  function at(x) { return x >= cur.fx ? fieldAt(cur.col, x, cur) : fieldAt(cur.old, x, cur); }
  /* IS A THING OF THIS COLOUR, AT SCREEN x, A GHOST RIGHT NOW? The bare
     rule, with no memory: for drawing, and for anything harmless. A thing
     that can HURT goes through track(), which adds the fairness hold. */
  function ghost(colour, x) { return isRule(colour) && at(x) === colour; }
  function hexAt(x) { return LED[at(x)]; }

  /* ---------------------------------------------------------- the schedule */
  function chimeOf(c) { return c === 'party' ? 'lab.party' : isRule(c) ? 'lab.chime.' + c
                             : c === 'white' ? 'lab.chime.white' : 'lab.chime.mood'; }

  function request(L, nx) {
    var s = cur, col = nx.col || 'white';
    var hold = nx.hold === undefined ? 6 : nx.hold;
    if (isRule(col) || col === 'party') hold = Math.max(MIN_HOLD, hold);
    if (col === s.col && s.phase !== 1) { s.hold = Math.max(s.hold, hold); return; }
    s.next = col; s.nextHold = hold;
    s.speed = nx.speed || FRONT_SPEED;
    if (s.phase !== 1) { s.tele = nx.tele === undefined ? TELE : nx.tele; s.teleFor = Math.max(0.01, s.tele); }
    s.phase = 1;
    if (L) L.cry = chimeOf(col);
  }
  function launch(L) {
    var s = cur;
    s.old = s.col; s.col = s.next; s.fx = VW + 8; s.phase = 2; s.hold = s.nextHold; s.n++;
    if (L && !L.cry) L.cry = 'lab.sweep';
  }

  /* ASK FOR A COLOUR NOW, from the bay's stepWorld: {col, hold, tele,
     speed, now}. Holding: the chase starts at once. Already chasing: the
     colour to come is swapped (the chase is not restarted). Mid-sweep: it
     waits for the front to leave the screen (under a second). `now: true`
     is the emergency door: no chase, no front, the whole room at once -
     for a bay that has PROMISED a colour by a place and is out of time. */
  function set(run, nx) {
    var L = run && run.ledger;
    if (nx.now) {
      cur.col = cur.old = cur.next = nx.col; cur.fx = -99; cur.phase = 0; cur.pend = null;
      cur.hold = Math.max(isRule(nx.col) ? MIN_HOLD : 0, nx.hold === undefined ? 6 : nx.hold); cur.n++;
      if (L) L.cry = chimeOf(nx.col);
      return;
    }
    if (cur.phase === 2) { cur.pend = nx; return; }
    request(L, nx);
  }
  /* is the strip this colour, or already on its way to it? */
  function is(col) { return cur.phase === 1 ? cur.next === col : (cur.col === col && !(cur.pend && cur.pend.col !== col)); }

  function bind(run) {
    var L = run && run.ledger;
    if (!L) return null;
    if (!L.led) L.led = fresh();
    cur = L.led;
    return L;
  }

  /* THE STRIP'S CLOCK. Call from the bay's stepWorld, every play frame,
     BEFORE asking track() about anything. `plan(run, led)` is the bay's
     schedule: it is called whenever the strip is holding and its hold has
     run out, and returns the next {col, hold} (or null to stay). */
  function step(dt, run, plan) {
    var L = bind(run), s = cur;
    if (!L) return;
    s.po += 2 * (run.speed || 0) * dt;
    if (s.po > STRIPE * 4) s.po -= STRIPE * 4;
    if (s.phase === 1) {
      s.tele -= dt;
      if (s.tele <= 0) launch(L);
    } else {
      s.hold -= dt;
      if (s.phase === 2) {
        s.fx -= s.speed * dt;
        if (s.fx < -12) {
          s.old = s.col; s.phase = 0; s.fx = -99;
          if (s.pend) { var p = s.pend; s.pend = null; request(L, p); }
        }
      }
    }
    if (s.phase === 0 && s.hold <= 0 && plan) {
      var nx = plan(run, s);
      if (nx) request(L, nx);
    }
    /* the bricks' click as they change state: one per burst, not one each */
    if (s.clickT > 0) s.clickT -= dt;
    if (s.click) {
      s.click = false;
      if (s.clickT <= 0 && !L.cry) { L.cry = 'lab.click'; s.clickT = 0.07; }
    }
    /* a spare life spent on the strip: the same spark as a death there */
    var g = !!run.grace;
    if (g && !s.wasGrace && run.py - (run.hr || 11) <= CEIL + 8) { s.zap = 0.45; s.zapX = run.px; }
    s.wasGrace = g;
  }

  /* THE PRESENTATION CLOCK. Call from the bay's stepScreen, every frame.
     Re-aims `cur` at this run's ledger (so GET READY after a RETRY shows a
     white strip, not the last run's colour), runs the twinkle clock, and
     answers a death on the strip with the spark and `lab.zap`. */
  function screen(dt, state, run) {
    var L = bind(run), s = cur;
    s.t += dt;
    if (s.zap > 0) s.zap -= dt;
    if (!L) return;
    if (state === 'dying' && !s.dead) {
      s.dead = true;
      if (run.py - (run.hr || 11) <= CEIL + 8) { s.zap = 0.45; s.zapX = run.px; L.cry = 'lab.zap'; }
    }
  }

  /* ------------------------------------------------------ the fairness hold

     WHAT IS THIS COLOURED THING, THIS FRAME? Call from the bay's stepWorld
     (after step()) for every thing that can hurt and can be ghosted, and
     keep the answer in a NUMBER field on the obstacle, there from birth
     (Buster's tape), which the bay's draw and rectsFor both read:

         0  SOLID      draw it whole; it has its box
         1  GHOST      the light's colour is on it: ghost picture, no box
         2  LINGERING  the light has moved on, but the doodad is in it or
                       about to be: still no box, and it flickers, until he
                       is HOLD_CLEAR px clear. A ghost NEVER turns solid on
                       the doodad.

     `prev` is last frame's answer (the field); x, y, w, h the thing's box
     now, in screen pixels. At birth use Lab.led.born(colour, x). */
  function near(x, y, w, h, run) {
    if (run.px === undefined) return false;
    var r = (run.hr || 11) + HOLD_CLEAR, sp = run.speed || 0, vy = run.pvy || 0;
    for (var i = 0; i <= 4; i++) {
      var t = HOLD_AHEAD * i / 4;
      if (circleHitsRect(run.px, clamp(run.py + vy * t, CEIL, FLOOR), r, x - sp * t, y, w, h)) return true;
    }
    return false;
  }
  function track(prev, colour, x, y, w, h, run) {
    var g;
    if (ghost(colour, x + w / 2)) g = 1;
    else if (!prev) g = 0;
    else g = near(x, y, w, h, run) ? 2 : 0;
    if ((g === 0) !== (prev === 0 || prev === undefined) && x < VW && x + w > 0) cur.click = true;
    return g;
  }
  function born(colour, x) { return ghost(colour, x) ? 1 : 0; }
  /* rectsFor's filter: push the box unless the thing is a ghost */
  function box(out, g, x, y, w, h) { if (!g) out.push([x, y, w, h]); return out; }

  /* ------------------------------------------------------------ the bake */
  function bakeLed() {
    if (T.lid) return;
    var name, i, c, y, k;
    /* THE LID above the strip: the room's ceiling plaster going by, a
       faint trowel texture, the wall's top edge as a shadow under it */
    T.lid = makeCanvas(240, CEIL);
    c = T.lid.ctx;
    var r = mulberry32(7101);
    for (y = 0; y < CEIL; y++) {
      c.fillStyle = mix('#d9d6cc', '#f4f1e8', y / (CEIL - 1));
      c.fillRect(0, y, 240, 1);
    }
    for (i = 0; i < 90; i++) {
      c.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(120,112,100,0.14)';
      c.fillRect((r() * 240) | 0, (r() * (STRIP_Y - 1)) | 0, 1 + ((r() * 3) | 0), 1);
    }
    /* the tape the diodes sit on, and the dark line it throws */
    c.fillStyle = '#8f8a80'; c.fillRect(0, STRIP_Y - 1, 240, 1);
    c.fillStyle = '#f6f4ee'; c.fillRect(0, STRIP_Y, 240, 4);
    c.fillStyle = '#c9c5ba'; c.fillRect(0, STRIP_Y + 3, 240, 1);

    T.diode = {}; T.bloom = {}; T.glow = {}; T.dashH = {}; T.dashV = {}; T.mul = {}; T.pale = {};
    for (name in LED) {
      var hex = LED[name], hot = mix(hex, '#ffffff', 0.72);
      T.mul[name] = mix('#ffffff', hex, MUL_K);
      T.pale[name] = mix(hex, '#ffffff', 0.78);
      /* the diodes: a 2x2 white-hot core every PITCH px, the tape between
         them stained with the colour, the row under them the colour itself
         (the edge that kills reads as live) */
      var d = makeCanvas(VW + PITCH * 2, 5);
      c = d.ctx;
      c.fillStyle = mix('#f6f4ee', hex, 0.55); c.fillRect(0, 0, d.w, 4);
      c.fillStyle = hex; c.fillRect(0, 3, d.w, 1);
      c.fillStyle = mix(hex, '#ffffff', 0.25); c.fillRect(0, 4, d.w, 1);
      for (i = 0; i < d.w; i += PITCH) {
        c.fillStyle = hot; c.fillRect(i + 1, 0, 4, 4);
        c.fillStyle = '#ffffff'; c.fillRect(i + 2, 1, 2, 2);
      }
      T.diode[name] = d;
      /* the bloom up the ceiling and the glow down the wall: 1 px wide
         alpha ramps, stretched across whatever span is that colour */
      var b = makeCanvas(1, STRIP_Y);
      for (y = 0; y < STRIP_Y; y++) {
        k = (y + 1) / STRIP_Y;
        b.ctx.fillStyle = DiningRoom.rgba(hex, 0.16 + 0.5 * k * k);
        b.ctx.fillRect(0, y, 1, 1);
      }
      T.bloom[name] = b;
      var g = makeCanvas(1, GLOW_ROWS);
      for (y = 0; y < GLOW_ROWS; y++) {
        k = 1 - y / GLOW_ROWS;
        /* hot and nearly white in the first 16 rows, the colour below */
        g.ctx.fillStyle = DiningRoom.rgba(mix(hex, '#ffffff', y < 16 ? 0.62 - y * 0.02 : 0.3), (y < 16 ? 0.66 : 0.5) * k * k);
        g.ctx.fillRect(0, y, 1, 1);
      }
      T.glow[name] = g;
      /* the ghosts' dotted outline: two on, two off, in the colour paled
         toward white so it reads on a wall drenched in that same colour */
      var dh = makeCanvas(256, 1), dv = makeCanvas(1, 256);
      for (i = 0; i < 256; i += 4) {
        dh.ctx.fillStyle = dv.ctx.fillStyle = T.pale[name];
        dh.ctx.fillRect(i, 0, 2, 1); dv.ctx.fillRect(0, i, 1, 2);
        /* and a dark pixel after each dash: the dots read on a pale wall
           and on a drenched one, and in grey */
        dh.ctx.fillStyle = dv.ctx.fillStyle = 'rgba(28,28,28,0.7)';
        dh.ctx.fillRect(i + 2, 0, 2, 1); dv.ctx.fillRect(0, i + 2, 1, 2);
      }
      T.dashH[name] = dh; T.dashV[name] = dv;
    }
    /* a strip that has just killed: dark tape, dead diodes */
    T.dead = makeCanvas(VW, 5);
    c = T.dead.ctx;
    c.fillStyle = '#3a3640'; c.fillRect(0, 0, VW, 5);
    for (i = 0; i < VW; i += PITCH) { c.fillStyle = '#5a5560'; c.fillRect(i + 2, 1, 2, 2); }

    /* THE FOUR BRICK SHAPES, 7x7, one per rule colour, so that the light
       says its colour without hue: a square 2x2 (red), a round 1x1
       (yellow), a flat 2x4 plate (green), a slope (blue). */
    var ICON = {
      red:    ['.##.##.', '#######', '#######', '#######', '#######', '#######', '#######'],
      yellow: ['..###..', '.#####.', '#######', '#######', '#######', '.#####.', '..###..'],
      green:  ['.......', '.......', '#.#.#.#', '#######', '#######', '.......', '.......'],
      blue:   ['......#', '.....##', '....###', '...####', '..#####', '.######', '#######']
    };
    T.icon = {};
    for (name in ICON) {
      var ic = makeCanvas(9, 9), rows = ICON[name], sh = shades(P[name]);
      ic.ctx.fillStyle = '#16101c';
      for (y = 0; y < 7; y++) for (i = 0; i < 7; i++) if (rows[y].charAt(i) === '#') ic.ctx.fillRect(i, y, 3, 3);
      for (y = 0; y < 7; y++) for (i = 0; i < 7; i++) if (rows[y].charAt(i) === '#') {
        var up = y === 0 || rows[y - 1].charAt(i) !== '#';
        ic.ctx.fillStyle = up ? sh.lit : sh.base; ic.ctx.fillRect(i + 1, y + 1, 1, 1);
      }
      T.icon[name] = ic;
    }
  }

  /* ---------------------------------------------------------- the drawing

     Everything below takes an optional `still`: {col, t} (or just a colour
     name) to paint a FIXED light - a menu, a cover, a card - instead of
     the live strip. A still has no front and reads no run. */
  var SPANS = [];
  function stillOf(still) {
    return typeof still === 'string' ? { col: still, old: still, fx: -99, phase: 0, po: 0, t: 0, zap: 0 }
         : { col: still.col, old: still.col, fx: -99, phase: 0, po: still.po || 0, t: still.t || 0, zap: 0 };
  }
  /* the screen cut into runs of one colour: [x0, x1, name] */
  function spans(s) {
    SPANS.length = 0;
    var fx = clamp(Math.round(s.fx), 0, VW);
    cut(s.old, 0, fx, s); cut(s.col, fx, VW, s);
    return SPANS;
  }
  function cut(f, a, b, s) {
    if (b <= a) return;
    if (f !== 'party') { SPANS.push([a, b, f]); return; }
    var x = a;
    while (x < b) {
      var e = Math.min(b, x + STRIPE - Math.floor(wrap(x + s.po, STRIPE)));
      SPANS.push([x, e, fieldAt(f, x, s)]);
      x = e;
    }
  }

  /* THE WASH, the primitive: rows y..y+h of columns x..x+w drenched in a
     named colour - multiplied 55% toward it, then a breath of the colour
     itself laid back over so the whites GLOW with it rather than only
     darkening. White light is no wash at all. */
  var MULK = {};
  function mulOf(name, k) {
    if (k === undefined || k === 1) return T.mul[name];
    var id = name + '|' + Math.round(k * 100);
    return MULK[id] || (MULK[id] = mix('#ffffff', LED[name], MUL_K * k));
  }
  function wash(ctx, x, y, w, h, name, k) {
    if (name === 'white' || w <= 0 || h <= 0) return;
    var op = ctx.globalCompositeOperation, a = ctx.globalAlpha;
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = mulOf(name, k); ctx.fillRect(x, y, w, h);
    ctx.globalCompositeOperation = op;
    ctx.globalAlpha = a * 0.07 * (k === undefined ? 1 : k);
    ctx.fillStyle = LED[name]; ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = a;
  }

  /* THE TINT PASS for a backdrop or a floor: call it after painting rows
     y..y+h and before anything that must keep its true colour. `glowRows`
     > 0 adds the strip's own gradient down from y (the wall under it). */
  /* LIGHT FALLS OFF. The strip is at the top of the room, so the tint is
     at its full strength under it and eases to FALL_K of that at the
     bottom of the screen (his photographs: hot at the ceiling line, the
     floor keeping some of its white). Laid in bands of FALL_STEP rows, by
     the SCREEN row, so a backdrop and a floor tinted in two calls agree. */
  var FALL_K = 0.6, FALL_STEP = 14;
  function tint(ctx, y, h, glowRows, still, k) {
    var s = still ? stillOf(still) : cur, sp = spans(s), i, r, r1, kk;
    if (k === undefined) k = 1;
    for (i = 0; i < sp.length; i++) {
      if (sp[i][2] !== 'white') for (r = y; r < y + h; r = r1) {
        r1 = Math.min(y + h, (Math.floor(r / FALL_STEP) + 1) * FALL_STEP);
        kk = k * (1 - (1 - FALL_K) * clamp((r - CEIL) / (VH - CEIL), 0, 1));
        wash(ctx, sp[i][0], r, sp[i][1] - sp[i][0], r1 - r, sp[i][2], Math.round(kk * 25) / 25);
      }
      if (glowRows > 0) ctx.drawImage(T.glow[sp[i][2]].canvas, 0, 0, 1, GLOW_ROWS, sp[i][0], y, sp[i][1] - sp[i][0], glowRows);
    }
  }

  /* A LAYER THAT KEEPS ITS OWN COLOURS (added for the owner's "saturate
     the colors": at the full tint a red light turns every toy red and the
     room goes monochrome). The full tint is for the wall, the whites and
     the floor; the vivid things of a backdrop are painted through THIS
     instead, after tint(): `paint(c)` draws them, in screen coordinates,
     onto a clear scratch canvas; only the pixels it painted are then
     leaned `k` (0..1, try 0.25) of the way toward the light, span by
     span, and the result is laid over rows y..y+h. So the toys are
     plainly lit by the strip and still their own colours. */
  var SCRATCH = null;
  function layer(ctx, y, h, paint, k, still) {
    var s = still ? stillOf(still) : cur, sp, i, c;
    if (!SCRATCH) SCRATCH = makeCanvas(VW, VH);
    c = SCRATCH.ctx;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.clearRect(0, 0, VW, VH);
    paint(c);
    sp = spans(s);
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = k === undefined ? 0.25 : k;
    for (i = 0; i < sp.length; i++) {
      if (sp[i][2] === 'white') continue;
      c.fillStyle = LED[sp[i][2]]; c.fillRect(sp[i][0], y, sp[i][1] - sp[i][0], h);
    }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    ctx.drawImage(SCRATCH.canvas, 0, y, VW, h, 0, y, VW, h);
  }
  /* the VIVID pixels of a baked tile, alone (saturation over `sat`,
     default 0.38): bake one beside a backdrop tile, tint the whole tile
     with tint(), then lay this over it through layer() */
  function vivid(tile, sat) {
    var w = tile.w || tile.canvas.width, h = tile.h || tile.canvas.height, o = makeCanvas(w, h);
    o.ctx.drawImage(tile.canvas, 0, 0);
    var img = o.ctx.getImageData(0, 0, w, h), d = img.data, i, mx, mn;
    if (sat === undefined) sat = 0.38;
    for (i = 0; i < d.length; i += 4) {
      mx = Math.max(d[i], d[i + 1], d[i + 2]); mn = Math.min(d[i], d[i + 1], d[i + 2]);
      if (d[i + 3] < 200 || mx < 70 || (mx - mn) / mx < sat) d[i + 3] = 0;
    }
    o.ctx.putImageData(img, 0, 0);
    return o;
  }

  /* THE FRONT ITSELF, rows y..y+h: a white edge with the new colour
     trailing off behind it, and the new colour's brick shape riding its
     head. Harmless, and drawn so: thin, bright, see-through. Call it late
     (drawOverlay), so it is seen crossing the pillars too. */
  function front(ctx, y, h) {
    var s = cur;
    if (s.phase !== 2) return;
    var x = Math.round(s.fx), name = fieldAt(s.col, x + 1, s), hex = LED[name];
    if (x > VW || x < -14) return;
    Tint.rect(ctx, x, y, 1, h, '#ffffff', 13);
    Tint.rect(ctx, x + 1, y, 2, h, hex, 11);
    Tint.rect(ctx, x + 3, y, 4, h, hex, 6);
    Tint.rect(ctx, x + 7, y, 7, h, hex, 3);
    if (T.icon[name]) ctx.drawImage(T.icon[name].canvas, x + 4, y + 6);
  }

  /* THE DIODE LINE alone, its top row at `y` (4 rows of tape and a fifth
     of spill under it): for a bay whose strip is not the standard lid
     (the wire under the den's slats). The chase and the zap are in it. */
  function diodes(ctx, scroll, y, still) {
    var s = still ? stillOf(still) : cur, sp = spans(s), i, x0, x1;
    var off = Math.floor(wrap(scroll, PITCH));
    if (s.zap > 0.37) { ctx.drawImage(T.dead.canvas, 0, y); spark(ctx, s, y); return; }
    for (i = 0; i < sp.length; i++) {
      x0 = sp[i][0]; x1 = sp[i][1];
      ctx.drawImage(T.diode[sp[i][2]].canvas, x0 + off, 0, x1 - x0, 5, x0, y, x1 - x0, 5);
    }
    if (s.phase === 1) {
      /* THE CHASE: in the right-hand 60 px every third diode is already
         the colour to come, running left, and more of them join as the
         second runs out; the last quarter is all of them, blinking */
      var k = 1 - s.tele / s.teleFor, nm = s.next === 'party' ? PARTY[Math.floor(s.t * 8) & 3] : s.next;
      var run = Math.floor(s.t * 16), n0 = Math.floor((VW - TELE_W + off) / PITCH);
      for (x0 = n0 * PITCH - off; x0 < VW; x0 += PITCH) {
        var idx = Math.round((x0 + off) / PITCH);
        var on = k > 0.75 ? (Math.floor(s.t * 12) & 1) === 0 : wrap(idx + run, 3) < 1 + Math.floor(k * 2.4);
        if (on && x0 >= VW - TELE_W) ctx.drawImage(T.diode[nm].canvas, PITCH, 0, PITCH, 5, x0, y, PITCH, 5);
      }
      if (T.icon[nm] && (Math.floor(s.t * 6) & 1 || k > 0.5)) ctx.drawImage(T.icon[nm].canvas, VW - 14, y + 8);
    }
    if (s.zap > 0) spark(ctx, s, y);
  }
  function spark(ctx, s, y) {
    var n = Math.floor(s.zap * 40), x = Math.round(s.zapX), i;
    for (i = 0; i < 7; i++) {
      var h = hash(n * 31 + i * 7), dx = (h % 27) - 13, dy = (h >> 5) % 12;
      ctx.fillStyle = i & 1 ? '#ffffff' : '#ffe98a';
      ctx.fillRect(x + dx, y + 2 + dy, 1 + ((h >> 9) & 1), 1 + ((h >> 10) & 1));
    }
  }

  /* THE WHOLE LID, rows 0..CEIL: the ceiling going by, washed in the
     light with the strip's bloom up it, and the diode line along rows
     20..23. This is `drawCeiling` for a bay whose lid is the strip. */
  function ceiling(ctx, scroll, still) {
    var s = still ? stillOf(still) : cur, sp, i, w;
    tileX(ctx, T.lid.canvas, scroll, 0);
    sp = spans(s);
    for (i = 0; i < sp.length; i++) {
      w = sp[i][1] - sp[i][0];
      wash(ctx, sp[i][0], 0, w, STRIP_Y, sp[i][2]);
      ctx.drawImage(T.bloom[sp[i][2]].canvas, 0, 0, 1, STRIP_Y, sp[i][0], 0, w, STRIP_Y);
    }
    diodes(ctx, scroll, STRIP_Y, still);
  }

  /* A GHOST, as a box: 18% of its colour, a dotted outline that crawls,
     and a twinkle or two. `g` is track()'s answer: 2 (lingering) flickers
     hard and its outline is unbroken, so "about to be solid" reads without
     hue. `seed` is anything steady per thing (keeps the twinkles apart);
     `t` defaults to the strip's clock. */
  var GHOST_FILL = 0.28;       /* a ghost's fill (was 18%: it vanished in a light of its own colour) */
  function ghostRect(ctx, x, y, w, h, colour, g, seed, t) {
    if (w <= 0 || h <= 0) return;
    if (t === undefined) t = cur.t;
    x = Math.round(x); y = Math.round(y);
    var hex = LED[colour] || colour, a = ctx.globalAlpha, linger = g === 2;
    var blink = linger && (Math.floor(t * 14) & 1);
    ctx.globalAlpha = a * (linger ? (blink ? 0.55 : 0.32) : GHOST_FILL);
    ctx.fillStyle = hex; ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = a;
    if (linger) {
      ctx.fillStyle = blink ? '#ffffff' : T.pale[colour] || hex;
      ctx.fillRect(x, y, w, 1); ctx.fillRect(x, y + h - 1, w, 1);
      ctx.fillRect(x, y, 1, h); ctx.fillRect(x + w - 1, y, 1, h);
    } else {
      var m = Math.floor(t * 5) & 3, dh = T.dashH[colour], dv = T.dashV[colour];
      if (dh) {
        ctx.drawImage(dh.canvas, m, 0, w, 1, x, y, w, 1);
        ctx.drawImage(dh.canvas, 3 - m, 0, w, 1, x, y + h - 1, w, 1);
        ctx.drawImage(dv.canvas, 0, 3 - m, 1, Math.min(h, 250), x, y, 1, Math.min(h, 250));
        ctx.drawImage(dv.canvas, 0, m, 1, Math.min(h, 250), x + w - 1, y, 1, Math.min(h, 250));
      }
    }
    twinkle(ctx, x + 2, y + 2, w - 4, h - 4, seed, t);
  }
  /* the twinkle alone, over a region (for a ghost that is not a box) */
  function twinkle(ctx, x, y, w, h, seed, t) {
    if (w <= 0 || h <= 0) return;
    if (t === undefined) t = cur.t;
    var n = 1 + ((w * h) >> 10), i;
    for (i = 0; i < n; i++) {
      var ph = t * 2.2 + i * 0.43 + ((seed | 0) % 7) * 0.31, slot = Math.floor(ph), f = ph - slot;
      if (f > 0.5) continue;
      var hh = hash((seed | 0) * 131 + i * 17 + slot * 7919);
      var tx = x + hh % w, ty = y + (hh >> 8) % h;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(tx, ty, 1, 1);
      if (f > 0.12 && f < 0.38) { ctx.fillRect(tx - 1, ty, 3, 1); ctx.fillRect(tx, ty - 1, 1, 3); }
    }
  }
  /* A GHOST OF A SPRITE, baked: its silhouette at 18% of `colour` with a
     dotted rim. Bake one per sprite in build(); draw it in place of the
     sprite while the thing is a ghost, and call twinkle() over it. */
  function bakeGhost(tile, colour) {
    var src = tile.canvas || tile, w = src.width, h = src.height;
    var out = makeCanvas(w + 2, h + 2), c = out.ctx, x, y;
    var d = (tile.ctx || src.getContext('2d')).getImageData(0, 0, w, h).data;
    function inside(px, py) { return px >= 0 && py >= 0 && px < w && py < h && d[(py * w + px) * 4 + 3] > 40; }
    var hex = LED[colour] || colour, pale = mix(hex, '#ffffff', 0.78);
    for (y = -1; y <= h; y++) for (x = -1; x <= w; x++) {
      if (inside(x, y)) { c.fillStyle = DiningRoom.rgba(hex, GHOST_FILL); c.fillRect(x + 1, y + 1, 1, 1); }
      else if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) {
        c.fillStyle = ((x + y) & 3) < 2 ? pale : 'rgba(28,28,28,0.7)'; c.fillRect(x + 1, y + 1, 1, 1);
      }
    }
    return out;
  }
  /* the brick-shape badge of a rule colour (9x9), for a HUD or a banner */
  function icon(ctx, colour, x, y) { if (T.icon[colour]) ctx.drawImage(T.icon[colour].canvas, x, y); }

  /* ------------------------------------------------------------ the sounds

     EACH COLOUR HAS ITS OWN PITCH (red C4, yellow E4, green G4, blue C5:
     one chord, so any order of them is a tune): a toy glockenspiel bar
     with a grace note under it. Played through ledger.cry by step(). */
  function bar(f, delay, vol) {
    Audio3.tone({ from: f, dur: 0.55, type: 'triangle', vol: vol || 0.16, delay: delay || 0 });
    Audio3.tone({ from: f * 2, dur: 0.30, type: 'sine', vol: (vol || 0.16) * 0.5, delay: delay || 0 });
    Audio3.tone({ from: f * 3, dur: 0.12, type: 'sine', vol: (vol || 0.16) * 0.25, delay: delay || 0 });
    Audio3.noise({ freq: 5200, dur: 0.02, vol: 0.05, delay: delay || 0 });
  }
  var PITCHES = { red: 261.63, yellow: 329.63, green: 392.00, blue: 523.25 };
  function chime(f) {
    return function () { Audio3.tone({ from: f * 0.75, dur: 0.07, type: 'triangle', vol: 0.09 }); bar(f, 0.07); bar(f, 0.33, 0.07); };
  }
  Audio3.define('lab.chime.red', chime(PITCHES.red));
  Audio3.define('lab.chime.yellow', chime(PITCHES.yellow));
  Audio3.define('lab.chime.green', chime(PITCHES.green));
  Audio3.define('lab.chime.blue', chime(PITCHES.blue));
  /* the light coming back on plain: the chord's fifth falling to its root */
  Audio3.define('lab.chime.white', function () { bar(783.99, 0, 0.08); bar(523.25, 0.10, 0.08); });
  /* a mood colour, which means nothing: one soft, unpitched-ish breath */
  Audio3.define('lab.chime.mood', function () {
    Audio3.tone({ from: 440, to: 466, dur: 0.5, type: 'sine', vol: 0.07, attack: 0.12 });
    Audio3.tone({ from: 660, to: 700, dur: 0.5, type: 'sine', vol: 0.04, attack: 0.12 });
  });
  /* THE PARTY: all four, up and over */
  Audio3.define('lab.party', function () {
    var seq = [261.63, 329.63, 392.00, 523.25, 392.00, 523.25, 659.25, 1046.5];
    for (var i = 0; i < seq.length; i++) bar(seq[i], i * 0.085, 0.13);
  });
  /* the front leaving the wall: a soft zip, falling, as it goes away left */
  Audio3.define('lab.sweep', function () {
    Audio3.noise({ freq: 3600, dur: 0.42, vol: 0.10, q: 2.2, attack: 0.05 });
    Audio3.tone({ from: 1500, to: 520, dur: 0.38, type: 'sine', vol: 0.05, attack: 0.04 });
  });
  /* bricks changing state: two studs parting */
  Audio3.define('lab.click', function () {
    Audio3.tone({ from: 1900, to: 1500, dur: 0.022, type: 'square', vol: 0.07 });
    Audio3.tone({ from: 2600, to: 2100, dur: 0.02, type: 'square', vol: 0.05, delay: 0.035 });
    Audio3.noise({ freq: 4200, dur: 0.02, vol: 0.06, delay: 0.03 });
  });
  /* the strip: mains through a doodad */
  Audio3.define('lab.zap', function () {
    Audio3.noise({ freq: 5200, dur: 0.22, vol: 0.26, q: 0.8 });
    Audio3.tone({ from: 1400, to: 70, dur: 0.24, type: 'sawtooth', vol: 0.16 });
    Audio3.tone({ from: 120, to: 55, dur: 0.30, type: 'square', vol: 0.10, delay: 0.05 });
  });

  var led = {
    /* the bay's two calls a frame, and the forced change */
    step: step, screen: screen, set: set, is: is,
    /* the rule */
    at: at, ghost: ghost, hexAt: hexAt, track: track, born: born, box: box, isRule: isRule,
    /* the drawing */
    build: bakeLed, wash: wash, tint: tint, layer: layer, vivid: vivid, front: front, ceiling: ceiling, diodes: diodes,
    ghostRect: ghostRect, twinkle: twinkle, bakeGhost: bakeGhost, icon: icon,
    /* read-only: the live state, and the numbers */
    state: function () { return cur; }, tiles: T,
    /* for a headless check: the whole room one colour, at once */
    snap: function (col) { cur.col = cur.old = cur.next = col; cur.fx = -99; cur.phase = 0; cur.hold = 1e9; cur.pend = null; },
    FALL_K: FALL_K, GHOST_FILL: GHOST_FILL,
    FRONT_SPEED: FRONT_SPEED, TELE: TELE, TELE_W: TELE_W, MIN_HOLD: MIN_HOLD, STRIPE: STRIPE,
    HOLD_AHEAD: HOLD_AHEAD, HOLD_CLEAR: HOLD_CLEAR, GLOW_ROWS: GLOW_ROWS, PITCH: PITCH, STRIP_Y: STRIP_Y,
    PARTY: PARTY, PITCHES: PITCHES
  };

  return {
    P: P, LED: LED, RULE: RULE, led: led,
    /* the two questions, at the top level as the design names them */
    ghost: ghost, rects: box,
    shades: shades, brick: brick, mix: mix, hexRGB: hexRGB,
    CEIL: CEIL, FLOOR: FLOOR, END_MIN: END_MIN, CEIL_KILLS: CEIL_KILLS, AIR: AIR,
    wrap: DiningRoom.wrap, hash: DiningRoom.hash,
    rowsFill: DiningRoom.rowsFill, rowsOutline: DiningRoom.rowsOutline,
    drawColumn: DiningRoom.drawColumn, glow: DiningRoom.glow,
    blitBelowCeil: DiningRoom.blitBelowCeil, ringOf: DiningRoom.ringOf,
    bakeShade: DiningRoom.bakeShade, ease: DiningRoom.ease, rgba: DiningRoom.rgba,
    paintOak: DiningRoom.paintOak, bakeCeiling: DiningRoom.bakeCeiling
  };
})();
