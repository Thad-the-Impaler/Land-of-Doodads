/* ------------------------------------------------------------------
   Land of Doodads - THE JUNGLE, the room itself
   The second bedroom: the low cube bookshelf, the corner of chairs and
   far too many fake plants, the keyboard and the desk under the loft
   bed, and the reach-in closet. THE BOOKSHELF, THE CORNER, THE
   KEYBOARD, THE LECTERN and THE CLOSET each paint their own scene; what
   lives here is what the five of them must agree on.

   THE ROOM KEEPS TIME. Warm, green, alive and musical, the daylight room
   after two rooms of night: every bay in it is something TIME or RHYTHM
   does - the world speeds and slows, the plants grow while you watch, the
   gaps play a tune, hazards move only on your beat, and a skeleton keeps
   it. The plantation shutters' stripes of sun are the room's signature.

   THE LID is soft early (a pegboard shelf, a canopy of leaves) and hard
   and killing once we go under the loft bed and into the closet; each
   bay says which, so there is no CEIL_KILLS here.
------------------------------------------------------------------ */
'use strict';

var Jungle = (function () {

  /* The room's pigments; by convention a bay aliases this table as `J`. */
  var P = {
    wall: '#b9b9ab', wallShade: '#9a9a8e',
    /* the sun through the shutters */
    sun: '#fff0c2', sunGold: '#ffd27a',
    shutter: '#f3f1e9', louvreShade: '#cfd0c6',
    oak: '#d6b78a',
    /* the wood-look shelving */
    shelf: '#8b7969', shelfDark: '#6c5d50', shelfGrain: '#a4927f',
    /* the plants */
    fig: '#3f7b36', figDark: '#2a572a', figLit: '#86bd5c', palm: '#2f6b3b', grass: '#5c9a45',
    boucle: '#f1eee5', boucleShade: '#d8d3c6',
    /* the bookshelf's things */
    globe: '#e7d9b8', globeSea: '#cdbf9c', globeLand: '#b98a5a', brass: '#c9a54a',
    leather: '#9b4c2f', walnut: '#4a3024', linen: '#e9e2d0',
    /* under the loft bed */
    keyboard: '#16171a', keys: '#f5f3ec', headphone: '#d9322f',
    steel: '#e2e8ed', steelMid: '#7b8693', steelDark: '#2b3340',
    safe: '#1f7b5f', safeCream: '#efe6b6', safeCamo: '#15483b', cradle: '#5b1f2b',
    /* the closet */
    closetWall: '#e9d9a2', closetShade: '#d2be7c', hanger: '#f5f5f0', wire: '#e6e6e0',
    /* Frank, the skeleton */
    bone: '#efe8d2', boneShade: '#b9ae8e', hardHat: '#ffd21e'
  };

  var CEIL = DiningRoom.CEIL;
  var FLOOR = DiningRoom.FLOOR;
  var END_MIN = DiningRoom.END_MIN;
  var AIR = { motes: DiningRoom.AIR.motes, motesHi: DiningRoom.AIR.motesHi };

  return {
    P: P, CEIL: CEIL, FLOOR: FLOOR, END_MIN: END_MIN, AIR: AIR,
    wrap: DiningRoom.wrap, hash: DiningRoom.hash,
    rowsFill: DiningRoom.rowsFill, rowsOutline: DiningRoom.rowsOutline,
    drawColumn: DiningRoom.drawColumn, glow: DiningRoom.glow,
    blitBelowCeil: DiningRoom.blitBelowCeil, ringOf: DiningRoom.ringOf,
    bakeShade: DiningRoom.bakeShade, ease: DiningRoom.ease, rgba: DiningRoom.rgba,
    paintOak: DiningRoom.paintOak, bakeCeiling: DiningRoom.bakeCeiling
  };
})();
