/* ------------------------------------------------------------------
   Land of Doodads - HALL + BATH, the room itself
   The front door, the entry bench and its coat hooks, the hallway with
   its three doors and the hall closet, and the guest bathroom at the
   end of it: THE BENCH, THE COAT RACK, THE HALLWAY, THE HALL CLOSET
   and THE BATHROOM each paint their own scene. What lives here is only
   what the five of them must agree on - the house's greige and white
   trim, the oak, the iron of the hooks, the bathroom's tile.

   THE THRESHOLDS. Every bay in here is a way from one place into
   another - a mirror, a row of hooks, a corridor of doors, a closet
   door, a pane of shower glass and a waterline - and every one of them
   is something SPACE does wrong. The hallway quietly foreshadows the
   place under the Lab.

   THE LID IS NOT ONE RULE IN HERE, the Dining Room's way: each bay's
   lid is a different object and says for itself whether it kills, so
   there is deliberately no CEIL_KILLS on this module.

   Late evening, the house lights on, as photographed.
------------------------------------------------------------------ */
'use strict';

var HallBath = (function () {

  /* The room's pigments. A bay keeps its OWN P for its own furniture and
     reads these for the things more than one photograph has in it; by
     convention a bay aliases this table as `H`, so `H.wall` is visibly the
     room's and `P.shoe` is visibly the bay's. */
  var P = {
    /* the greige walls and the white trim (wainscot, doors, casings) */
    wall: '#c2bcab', wallShade: '#a39d8d', wallLit: '#d6d0c0',
    trim: '#efece3', trimShade: '#cfcabd', trimLine: '#a9a498',
    /* the oak floor */
    oak: '#cfa877', oakGrain: '#b88c5c', oakDark: '#8f6a43',
    /* the entry's sisal rug and the bench's pale oak top */
    sisal: '#b38d57', sisalDark: '#8c6a3d', benchOak: '#e0c18d',
    /* black iron: the hooks, the levers, the hinges */
    iron: '#1b1b1e', ironSheen: '#3c3d44',
    /* the coats */
    olive: '#474b36', oliveDark: '#2f3326', hoodie: '#bcb6b0',
    /* odds and ends of the entry and the hall */
    ball: '#b7562a', ballDark: '#7a3418', exitRed: '#d5392c', brass: '#c9a24a',
    /* the bathroom: beige porcelain tile, the dark vanity, porcelain,
       chrome, the mirror's blue LED, and the water */
    tile: '#b5a188', tileBand: '#a28d74', tileVein: '#cfbfa8',
    vanity: '#2c241f', porcelain: '#f5f3ee',
    chrome: '#c9ced3', chromeDark: '#7b848d',
    led: '#35c8ff', ledGlow: '#9be6ff',
    water: '#3aa6c8', waterLine: '#d8f6ff'
  };

  /* every bay in the house shares the lane's rows */
  var CEIL = DiningRoom.CEIL;
  var FLOOR = DiningRoom.FLOOR;
  var END_MIN = DiningRoom.END_MIN;
  var AIR = { motes: DiningRoom.AIR.motes, motesHi: DiningRoom.AIR.motesHi };

  /* THE EVENING LIGHT, one for the whole room: the warm pool of a can in the
     ceiling falling down the wall, and the corners of the frame a little
     dimmer. Every bay lays it over its backdrop (after the wall and its
     furniture, before the pillars), at its own strength `k` - the entry and
     the hall at about 1, the closet darker at the back, the bathroom's
     brighter cans at about 0.6 - so the five bays are lit by the same house
     at the same hour. Baked once, on first use; nothing is built per frame. */
  var warmTile = null;
  function bakeWarm() {
    var c = document.createElement('canvas');
    c.width = VW; c.height = VH;
    var g = c.getContext('2d');
    var v = g.createLinearGradient(0, 0, 0, VH);
    v.addColorStop(0, 'rgba(255,214,150,0.16)');
    v.addColorStop(0.45, 'rgba(255,214,150,0.05)');
    v.addColorStop(1, 'rgba(255,214,150,0)');
    g.fillStyle = v; g.fillRect(0, 0, VW, VH);
    var h = g.createLinearGradient(0, 0, VW, 0);
    h.addColorStop(0, 'rgba(46,32,20,0.14)');
    h.addColorStop(0.18, 'rgba(46,32,20,0)');
    h.addColorStop(0.82, 'rgba(46,32,20,0)');
    h.addColorStop(1, 'rgba(46,32,20,0.14)');
    g.fillStyle = h; g.fillRect(0, 0, VW, VH);
    var b = g.createLinearGradient(0, 0, 0, VH);
    b.addColorStop(0.7, 'rgba(46,32,20,0)');
    b.addColorStop(1, 'rgba(46,32,20,0.12)');
    g.fillStyle = b; g.fillRect(0, 0, VW, VH);
    return c;
  }
  function warmLight(ctx, k) {
    if (!warmTile) warmTile = bakeWarm();
    var a = ctx.globalAlpha;
    ctx.globalAlpha = a * (k === undefined ? 1 : k);
    ctx.drawImage(warmTile, 0, 0);
    ctx.globalAlpha = a;
  }


  /* ================================================================
     THE ROOM'S SHARED THINGS: the coats, the ball, the tote.

     Five garments hang on the rack in the entry, ONE basketball stands
     on the bench and ONE tripod tote beside it, and three bays draw
     them: the Coat Rack whole (its pillars), the Bench their hems (its
     lid) and their backs (its mirror). They are painted here, once, so
     the same vest is the same vest everywhere. Everything is baked
     lazily on first use and cached; nothing here is built per frame
     once it has been asked for.

       HallBath.coats.KINDS        the four coats' pigments and facts:
                                   { name, hi, mid, lo, seam, rim, inner,
                                     zip, pitch, hood, eyeY }
                                   0 olive puffer vest (green quilted lining)
                                   1 long black hooded puffer
                                   2 black fleece
                                   3 grey hoodie (hood, drawstrings, pocket)
       HallBath.coats.W, .NECK     a sprite's width (52) and the rows of
                                   it that lie ABOVE the hook line (8)
       HallBath.coats.sprite(k, rows)
                                   the whole garment, `rows` long from the
                                   hook line to the hem (60..180), as
                                   { canvas, w, h }: draw it with its top
                                   at hookY - NECK and its left at
                                   centreX - W / 2. Soft dotted rim, no
                                   outline.
       HallBath.coats.hem(k, h)    the bottom `h` rows of a 120-row
                                   garment (a lid of hems): { canvas, w, h }
       HallBath.coats.back(k, rows, tone)
                                   its back as a flat dim silhouette with
                                   shoulders, mixed toward `tone` (a
                                   mirror's glass): { canvas, w, h }
       HallBath.coats.cloth(k, u, band, seed)
                                   the colour of coat k's cloth at u
                                   (-1..1 across) in baffle row `band`
       HallBath.coats.cap()        the black cap, bill to the right, the
                                   doodad mark on its front: { canvas, w, h }
       HallBath.ball(tone, k)      THE basketball on its white ring, 43 px
                                   (24 cm at 1.8 px/cm), no brand, no
                                   outline; mixed k (0..1) toward `tone`
                                   for a backdrop: { canvas, w, h }
       HallBath.tote.body()        one 34 x 32 lap of the tote's tube
       HallBath.tote.lid()         its zipped lid and grab handle, 34 x 9
       HallBath.tote.P             its pigments
     ================================================================ */
  function px(g, x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
  function box(g, x, y, w, h, col) { if (w > 0 && h > 0) { g.fillStyle = col; g.fillRect(x, y, w, h); } }
  function rgbOf(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function blend(a, b, k) {
    var A = rgbOf(a), B = rgbOf(b);
    return 'rgb(' + Math.round(A[0] + (B[0] - A[0]) * k) + ',' + Math.round(A[1] + (B[1] - A[1]) * k) + ',' +
           Math.round(A[2] + (B[2] - A[2]) * k) + ')';
  }
  function sheet(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    return { canvas: c, ctx: g, w: w, h: h };
  }
  /* a soft dotted rim round whatever is on the sheet: fuzz, which is
     how SOFT reads at a glance (a hard thing gets a black line) */
  function fuzz(t, col) {
    var w = t.w, h = t.h, d = t.ctx.getImageData(0, 0, w, h).data, x, y, a = t.ctx.globalAlpha;
    function on(xx, yy) { return xx >= 0 && yy >= 0 && xx < w && yy < h && d[(yy * w + xx) * 4 + 3] > 0; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      if (on(x, y)) continue;
      if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) {
        t.ctx.globalAlpha = ((x + y) & 1) ? 0.95 : 0.5;
        px(t.ctx, x, y, col);
      }
    }
    t.ctx.globalAlpha = a;
  }

  var coats = (function () {
    var hashOf = DiningRoom.hash, mod = DiningRoom.wrap;
    var W = 52, NECK = 8, CX = 25.5;
    var KINDS = [
      { name: 'vest',   hi: '#737a56', mid: '#555b40', lo: '#3a3f2e', seam: '#2a2e21', rim: '#a3ab82',
        inner: '#1d2017', zip: '#a9ae9f', pitch: 13, hood: false, eyeY: 5, lining: '#2f5a45', liningDark: '#1c3a2d' },
      { name: 'puffer', hi: '#4b4d58', mid: '#2b2c33', lo: '#1b1b20', seam: '#111114', rim: '#8a8da0',
        inner: '#0c0c0f', zip: '#5d606c', pitch: 9, hood: true, eyeY: 9 },
      { name: 'fleece', hi: '#45434c', mid: '#302f35', lo: '#201f24', seam: '#151418', rim: '#8b8894',
        inner: '#0f0e11', zip: '#56545e', pitch: 0, hood: false, eyeY: 5 },
      { name: 'hoodie', hi: '#d8d3cd', mid: '#bcb6b0', lo: '#9a948e', seam: '#807a75', rim: '#f4f1ec',
        inner: '#55504d', zip: '#ebe8e3', pitch: 0, hood: true, eyeY: 9 }
    ];
    var cache = {};

    /* the cloth: lit from the can over the entry (up and a little left),
       a puffer's baffles each with their seam, their one row of sheen
       and their shaded underside. No speckle anywhere: stitched lines. */
    function cloth(k, u, band, seed) {
      var c = KINDS[k], col = u < -0.5 ? c.hi : u > 0.45 ? c.lo : c.mid, t;
      if (c.pitch) {
        t = mod(band, c.pitch);
        if (t === 0) return c.seam;
        if (t === 1) return u > 0.45 ? c.mid : (k === 1 ? '#6a6d7b' : c.hi);
        if (t >= c.pitch - 2) return u < -0.5 ? c.mid : c.lo;
      }
      return col;
    }
    /* the silhouette, row by row: [body half-width, sleeve outer half-width
       or 0]. A hood slumped over the hook or a collar, shoulders wider than
       the hook, sleeves hanging two thirds of the length, an A-line body. */
    function shape(k, r, rows) {
      var c = KINDS[k], top = c.hood ? 13 : 7, cuff = Math.round(rows * 0.66);
      if (r < 0) return [4 + (r + NECK) * 0.5, 0];
      if (r < top) return [c.hood ? 8 + 4.5 * Math.sin(Math.min(1, r / 6) * Math.PI / 2) : 8.5, 0];
      var f = Math.min(1, (r - top) / 5);                       /* the shoulders' slope */
      var body = (k === 0 ? 17 : 14.5) + (r - top) / Math.max(1, rows - top) * (k === 0 ? 4 : 4.5);
      if (k === 0) return [9 + (body - 9) * f, 0];                /* the vest has no sleeves */
      var sl = r < cuff + 4 ? (9 + 13 * f) - (r > cuff - 20 ? (r - (cuff - 20)) * 0.04 : 0) : 0;
      return [Math.min(body, 9 + (body - 9) * f + 6 * f), sl];
    }
    function paint(k, rows) {
      var c = KINDS[k], t = sheet(W, rows + NECK + 1), g = t.ctx, x, r;
      var top = c.hood ? 13 : 7, cuff = Math.round(rows * 0.66), hemBand = c.pitch ? 0 : 5;
      for (r = -NECK; r < rows; r++) {
        var sh = shape(k, r, rows), bw = sh[0], sw = sh[1];
        for (x = 0; x < W; x++) {
          var dx = x - CX, ad = Math.abs(dx), col = null, u = dx / 22;
          /* the front's two panels end a row or two apart, parted at the zip:
             a hem on two levels, rounded at its corners */
          var end = rows - (dx > 0 ? 2 : 0) - (ad > bw - 2 ? 1 : 0);
          if (ad <= bw && r < end) {
            col = cloth(k, u * (22 / Math.max(bw, 12)) * 0.8, r, 0);
            if (hemBand && r >= end - hemBand) col = r === end - hemBand ? c.seam : (u < -0.4 ? c.mid : c.lo);   /* the rib */
            if (r >= top + 4 && ad < 1) col = (r & 1) ? c.zip : c.seam;                                         /* the zip */
          }
          if (sw && ad <= sw && ad > bw - 1.2 && r >= top) {
            /* a sleeve: its own light, its baffles a few rows off the body's,
               the seam where it meets the body, a cuff at its end */
            var su = (ad - bw) / Math.max(1, sw - bw) * (dx < 0 ? -1 : 1);
            col = cloth(k, dx < 0 ? -0.7 + (su + 1) * 0.5 : 0.1 + su * 0.6, r + 4, 0);
            if (ad < bw - 0.2) col = c.seam;
            if (r >= cuff) col = r === cuff ? c.seam : (k === 3 ? c.lo : c.lo);
            if (r >= cuff + 3 && ad > sw - 1.5) col = null;
          }
          if (col) px(g, x, r + NECK, col);
        }
      }
      if (k === 0) {
        /* the vest's armholes show its green diamond-quilted lining */
        for (r = top + 5; r < Math.min(rows - 8, top + 34); r++) {
          var bw0 = shape(k, r, rows)[0], dep = Math.round(4.5 * Math.sin((r - top - 5) / 29 * Math.PI));
          for (x = 0; x < dep; x++) {
            var lx = Math.round(CX - bw0) + 1 + x, rx = Math.round(CX + bw0) - 1 - x;
            px(g, lx, r + NECK, (mod(lx + r, 5) === 0 || mod(lx - r, 5) === 0) ? c.liningDark : c.lining);
            px(g, rx, r + NECK, (mod(rx + r, 5) === 0 || mod(rx - r, 5) === 0) ? c.liningDark : c.lining);
          }
        }
        box(g, 20, 1 + NECK, 12, 6, c.lo); box(g, 21, 2 + NECK, 10, 5, c.inner);                 /* the stand collar's mouth */
        /* two pocket flaps */
        var py = Math.round(rows * 0.62);
        if (rows > 60) { box(g, 12, py + NECK, 9, 1, c.seam); box(g, 31, py + NECK, 9, 1, c.seam); box(g, 12, py + 1 + NECK, 9, 1, c.hi); box(g, 31, py + 1 + NECK, 9, 1, c.mid); }
      } else if (c.hood) {
        /* the hood's mouth, dark, a lip of shade round it */
        for (r = 4; r <= 13; r++) for (x = 0; x < W; x++) {
          var ex = (x - CX) / 6.6, ey = (r - 8.5) / 4.6, d = ex * ex + ey * ey;
          if (d <= 1) px(g, x, r + NECK, d > 0.62 ? c.lo : c.inner);
        }
        if (k === 3) {
          /* the hoodie: two drawstrings with their aglets, and the kangaroo pocket */
          box(g, 22, 15 + NECK, 1, 20, '#f8f6f2'); box(g, 29, 15 + NECK, 1, 16, '#f8f6f2');
          box(g, 22, 35 + NECK, 1, 2, c.seam); box(g, 29, 31 + NECK, 1, 2, c.seam);
          var ky = Math.round(rows * 0.6), kh = Math.min(16, rows - ky - 8);
          if (kh > 6) {
            box(g, 15, ky + NECK, 22, 1, c.seam); box(g, 14, ky + kh + NECK, 24, 1, c.seam);
            for (r = 0; r < kh; r++) { px(g, 15 - Math.round(r / kh * 2), ky + r + NECK, c.seam); px(g, 36 + Math.round(r / kh * 2), ky + r + NECK, c.seam); }
          }
        } else {
          /* the puffer's hood is quilted on the slant, and its placket has snaps */
          for (r = 14; r < rows - 6; r += 9) px(g, 27, r + 4 + NECK, '#8d91a3');
        }
      } else {
        /* the fleece: a fold-over collar, a chest zip, two slash pockets */
        box(g, 19, 1 + NECK, 14, 6, c.hi); box(g, 21, 2 + NECK, 10, 4, c.inner); box(g, 19, 7 + NECK, 14, 1, c.seam);
        if (rows > 56) {
          box(g, 14, 22 + NECK, 6, 1, c.zip);
          var sy = Math.round(rows * 0.6);
          for (r = 0; r < 9; r++) { px(g, 15 + (r >> 2), sy + r + NECK, c.seam); px(g, 36 - (r >> 2), sy + r + NECK, c.seam); }
        }
      }
      box(g, 24, 0, 4, 3, c.lo);                                  /* the loop it hangs by */
      fuzz(t, c.rim);
      return t;
    }
    function sprite(k, rows) {
      rows = Math.max(40, Math.min(200, Math.round(rows)));
      var key = 's' + k + '_' + rows;
      return cache[key] || (cache[key] = paint(k, rows));
    }
    function hem(k, h) {
      var key = 'h' + k + '_' + h;
      if (cache[key]) return cache[key];
      var src = sprite(k, 120), t = sheet(W, h + 1);
      t.ctx.drawImage(src.canvas, 0, src.h - h - 1, W, h + 1, 0, 0, W, h + 1);
      return (cache[key] = t);
    }
    function back(k, rows, tone) {
      var key = 'b' + k + '_' + rows + '_' + tone;
      if (cache[key]) return cache[key];
      var c = KINDS[k], t = sheet(W, rows + NECK + 1), g = t.ctx, x, r;
      for (r = -NECK; r < rows; r++) {
        var sh = shape(k, r, rows), hw = Math.max(sh[0], sh[1]);
        for (x = 0; x < W; x++) {
          var ad = Math.abs(x - CX);
          if (ad > hw || (sh[1] && ad > sh[0] && r >= Math.round(rows * 0.66) + 3)) continue;
          var col = c.pitch && mod(r, c.pitch) === 0 ? c.seam : (x - CX > hw - 4 ? c.lo : c.mid);
          px(g, x, r + NECK, blend(col, tone || '#aab6b4', 0.3));
        }
      }
      return (cache[key] = t);
    }
    function cap() {
      if (cache.cap) return cache.cap;
      var t = sheet(20, 14), g = t.ctx, ink = '#1d1d21', lit = '#3f4048';
      box(g, 4, 3, 10, 8, ink); box(g, 3, 5, 12, 6, ink); box(g, 6, 2, 6, 1, ink); box(g, 8, 1, 2, 1, lit);
      box(g, 5, 3, 4, 1, lit); box(g, 4, 5, 1, 4, lit);
      box(g, 12, 10, 7, 2, ink); box(g, 12, 10, 7, 1, lit);
      box(g, 10, 6, 2, 2, '#c9873c'); px(g, 12, 7, '#c9873c');     /* the doodad mark */
      return (cache.cap = t);
    }
    return { KINDS: KINDS, W: W, NECK: NECK, sprite: sprite, hem: hem, back: back, cloth: cloth, cap: cap };
  })();

  /* THE basketball, on its white ring. Pebbled leather, its eight panels'
     seams, no maker's name. `tone` and `k` sink it into a backdrop. */
  var ballCache = {};
  function ball(tone, k) {
    var key = (tone || '') + '_' + (k || 0);
    if (ballCache[key]) return ballCache[key];
    var R = 21, t = sheet(46, 49), g = t.ctx, x, y;
    function put(xx, yy, col) { px(g, xx, yy, tone && k ? blend(col, tone, k) : col); }
    for (x = 6; x < 40; x++) { put(x, 43, '#ffffff'); put(x, 44, '#f4f2ec'); put(x, 45, '#f4f2ec'); put(x, 46, '#e3e0d6'); put(x, 47, P.trimLine); }
    for (y = -R; y <= R; y++) for (x = -R; x <= R; x++) {
      var d = Math.sqrt(x * x + y * y); if (d > R + 0.3) continue;
      var lit = (-0.5 * x - 0.75 * y) / R, col = lit > 0.45 ? '#cf6f3c' : lit < -0.45 ? P.ballDark : P.ball;
      if ((DiningRoom.hash(x * 57 + y * 131) % 5) === 0) col = lit > 0 ? '#c2622f' : '#8e4320';
      if (Math.abs(y - x * 0.12) < 0.7 || Math.abs(x + y * 0.1) < 0.7 ||
          Math.abs(Math.sqrt((x - R * 1.25) * (x - R * 1.25) + y * y) - R * 0.95) < 0.7 ||
          Math.abs(Math.sqrt((x + R * 1.25) * (x + R * 1.25) + y * y) - R * 0.95) < 0.7) col = '#3a1a0c';
      put(23 + x, 22 + y, col);
    }
    return (ballCache[key] = t);
  }

  /* THE tripod tote: black-green nylon round a tube, the grey felt strap
     down it, a band and a steel grommet. */
  var tote = (function () {
    var TP = { tote: '#1c2a27', toteLit: '#2f4640', toteDark: '#121a18', toteLine: '#080c0b',
               felt: '#6c6c70', feltLit: '#8b8b90', feltDark: '#4a4a4e', grommet: '#c8c8cc' };
    var b = null, l = null;
    function body() {
      if (b) return b;
      var t = sheet(34, 32), g = t.ctx, x;
      for (x = 0; x < 34; x++) {
        var u = (x - 16.5) / 17;
        box(g, x, 0, 1, 32, u < -0.82 ? TP.toteLine : u < -0.5 ? TP.tote : u < -0.2 ? TP.toteLit : u < 0.45 ? TP.tote : u < 0.86 ? TP.toteDark : TP.toteLine);
      }
      box(g, 7, 0, 1, 32, '#4a6a60');                             /* the hard specular a soft thing never has */
      box(g, 19, 0, 5, 32, TP.felt); box(g, 19, 0, 1, 32, TP.feltDark); box(g, 23, 0, 1, 32, TP.feltDark); box(g, 20, 0, 1, 32, TP.feltLit);
      box(g, 1, 14, 32, 3, TP.feltDark); box(g, 1, 14, 32, 1, TP.felt);
      box(g, 18, 12, 7, 7, TP.grommet); box(g, 19, 13, 5, 5, TP.feltDark); box(g, 18, 12, 7, 1, '#ffffff');
      return (b = t);
    }
    function lid() {
      if (l) return l;
      var t = sheet(34, 9), g = t.ctx;
      box(g, 1, 3, 32, 6, TP.tote); box(g, 0, 5, 34, 4, TP.toteDark); box(g, 2, 3, 30, 1, TP.toteLit); box(g, 1, 7, 32, 1, TP.toteLine);
      box(g, 11, 0, 12, 2, TP.felt); box(g, 11, 0, 2, 4, TP.felt); box(g, 21, 0, 2, 4, TP.felt); box(g, 11, 0, 12, 1, TP.feltLit);
      box(g, 0, 3, 1, 6, TP.toteLine); box(g, 33, 3, 1, 6, TP.toteLine); box(g, 1, 2, 32, 1, TP.toteLine);
      return (l = t);
    }
    return { P: TP, body: body, lid: lid };
  })();

  return {
    P: P, CEIL: CEIL, FLOOR: FLOOR, END_MIN: END_MIN, AIR: AIR,
    warmLight: warmLight,
    coats: coats, ball: ball, tote: tote,
    /* The house's utilities, published again under this room's name so a
       bay never has to reach across two halls for a positive modulo. */
    wrap: DiningRoom.wrap, hash: DiningRoom.hash,
    rowsFill: DiningRoom.rowsFill, rowsOutline: DiningRoom.rowsOutline,
    drawColumn: DiningRoom.drawColumn, glow: DiningRoom.glow,
    blitBelowCeil: DiningRoom.blitBelowCeil, ringOf: DiningRoom.ringOf,
    bakeShade: DiningRoom.bakeShade, ease: DiningRoom.ease, rgba: DiningRoom.rgba,
    paintOak: DiningRoom.paintOak, bakeCeiling: DiningRoom.bakeCeiling
  };
})();
