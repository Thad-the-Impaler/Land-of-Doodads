/* ------------------------------------------------------------------
   Land of Doodads - THE KEYBOARD'S INSTRUMENTS: BILLY

   Billy does not play an instrument. Billy goes "hurrrm". So his
   instrument is the Hurm: thirteen of those noises, recorded one after
   the other in answer to thirteen notes on a piano, kept in a single file
   (Assets/sounds/hurm.mp3, the `hurm` entry in js/audio.js's SAMPLES;
   tools/make_hurm.py cut it), and played here one at a time at whatever
   pitch the tune wants. js/instruments.js does the playing - see
   pickTake and playSample there; this file is only the map.

   THE MAP IS BY EAR, NOT BY KEY. He was answering C3, C#3, D3 ... C4,
   and he drifts: by the top of the octave he is two and a half
   semitones sharp, the "G" is nearly an A#, and for the last C he
   dropped the octave and sang a second C#3. So each noise is filed under
   the pitch it actually IS - `f0`, measured off the recording - and
   retuned from there. The key he was aiming at is not written down
   anywhere in here on purpose.

     at    where the noise starts in the file, seconds
     len   how long it lasts
     f0    its real pitch, Hz (the median of the whole noise)
     sharp how many cents over f0 it sits for its first half second,
           which is all of it a tune's note ever uses: he comes in high
           on several and settles. Measured, like f0; it is added to the
           pitch the noise is filed under
     pen   a reason to prefer another take (the high G sags a semitone
           and a half as he holds it, so it is the last one reached for)

   THE LOWEST NOISE IS TAKEN UP LATE. It is cut at 0.10 s in the file
   like the rest, but he came in three and a half semitones over it and
   took a fifth of a second to slide down - on a low C that is not a
   scoop, it is a different note - so the map starts it at 0.30, where
   the slide is nearly home.

   HOW HE IS PLAYED (the engine's rules, with the numbers that are his):
   - an octave under the page (`shift: -12`): the tune's C4..A5 is his
     C3..A4, and his own noises span C3..D4. Above that he is pitched UP,
     to a bleat at the very top, which is still Billy; never more than
     four semitones DOWN, which is not.
   - out of reach altogether, a note folds an octave. The lime's SOUR
     octave therefore folds straight back: Billy cannot go sour.
   - a sparkle may be pushed up fourteen semitones: a short chipmunk hurm.
   - a note shorter than a quarter of a second starts 70 ms into the
     noise, past the scoop he begins every one with, so a sixteenth is
     already on its pitch.
   - he is never looped. A note written longer than the noise ends when
     he ran out of breath, droop and all: a looped animal is a machine.
   - ONE THROAT: the tune's next note cuts the last one off. The round's
     second voice and the sparkles are other Billys.
   - until the recording has decoded (or if it is missing) he says
     nothing here at all, and the house's electric piano plays.

   `level` is measured, not chosen: tools/instruments_render.js billy
   plays the standard phrase out of the decoded file and says what level
   puts it at the house piano's -35.2 LUFS.
------------------------------------------------------------------ */
'use strict';

Instruments.define('billy', {
  name: 'the Hurm',
  sample: 'hurm',
  shift: -12,
  level: 0.204,
  reverb: { ir: 'room', wet: 0.10 },
  notes: [
    { at:  0.30, len: 0.4836, f0: 129.3 },      /* taken up 0.2 s in: see below */
    { at:  1.35, len: 0.9430, f0: 139.0 },
    { at:  2.60, len: 0.7734, f0: 147.3, sharp: 38 },
    { at:  3.85, len: 0.8981, f0: 163.4 },
    { at:  5.10, len: 0.7634, f0: 164.9, sharp: 50 },
    { at:  6.35, len: 0.9230, f0: 190.6, sharp: 43 },
    { at:  7.60, len: 0.8781, f0: 183.4 },
    { at:  8.85, len: 0.9380, f0: 242.7, sharp: 22, pen: 1.5 },
    { at: 10.10, len: 1.0228, f0: 223.4, sharp: 40 },
    { at: 11.35, len: 0.8033, f0: 251.7 },
    { at: 12.60, len: 0.8083, f0: 269.1, sharp: 15 },
    { at: 13.85, len: 0.9130, f0: 285.8 },
    { at: 15.10, len: 0.8432, f0: 139.3, sharp: -20 }
  ]
});
