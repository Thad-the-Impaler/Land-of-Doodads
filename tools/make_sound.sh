#!/bin/sh
# Cut a game sound out of a recording, the way the shipped ones were cut.
#
#   tools/make_sound.sh <in> <out.mp3> <start> <end> [extra filters]
#
# start/end are seconds from the beginning of the source. Everything the
# shipped sounds have in common happens here: a high pass to take the rumble
# out, short fades so the clip cannot click, a pass to MEASURE the peak and a
# second pass to lift it to -1 dB. Peak normalisation rather than loudnorm,
# because loudnorm gates and pumps on clips this short - it turned a sequence
# of sharp knocks into one spike and a lot of nothing.
#
# The seven voices in Assets/sounds were made with:
#
#   tools/make_sound.sh "Extra Sounds/Maximus Select.wav" Assets/sounds/maximusselect.mp3 0.09 1.22
#   tools/make_sound.sh "Extra Sounds/Billy Select.m4a"   Assets/sounds/billyselect.mp3  0.19 1.95
#   tools/make_sound.sh "Extra Sounds/Saddam Select.m4a"  Assets/sounds/saddamselect.mp3 0.19 2.27
#   tools/make_sound.sh "Extra Sounds/Gerald Select.m4a"  Assets/sounds/geraldselect.mp3 0.0 2.68 \
#       "highpass=f=30"
#   tools/make_sound.sh "Extra Sounds/Inari Select.m4a"   Assets/sounds/inariselect.mp3  0.18 1.06 \
#       "highpass=f=450,highpass=f=450,highpass=f=450,lowpass=f=7000,afftdn=nr=18:nf=-60"
#   tools/make_sound.sh "Extra Sounds/Chicken sounds.m4a" Assets/sounds/cookieselect.mp3 291.29 291.70 \
#       "highpass=f=320,afftdn=nr=12:nf=-38"
#   tools/make_sound.sh "Extra Sounds/Chicken sounds.m4a" Assets/sounds/pepperselect.mp3 327.29 329.34 \
#       "highpass=f=320,afftdn=nr=12:nf=-38"
#
# and Hot Wing's shout on a hot catch (not a voice - it plays in the run):
#
#   tools/make_sound.sh "Extra Sounds/Leeroy.mp3" Assets/sounds/leeroy.mp3 0.0 3.935
#
# and THE HURM, Billy's instrument on the Keyboard - thirteen noises in one
# file, which is more than this script can do, so it has a script of its own
# (same fades, same -1 dB peak, same encoder; the cut times, the piano notches
# and the 1.25 s slot grid are written down in it):
#
#   python3 tools/make_hurm.py "Extra Sounds/Hurm.m4a" Assets/sounds/hurm.mp3 \
#       --map hurm_map.json --check hurm_check.wav --offset 0.0
#
# --offset is where a noise lands in the buffer decodeAudioData returns, less
# where it sat in the WAV that was encoded. Measured in Chrome (decode both,
# cross-correlate each noise): 0 samples on all thirteen, the decoded buffer
# the same 716625 samples long as the WAV - Chrome takes the encoder's padding
# off again. Measure it afresh if the encoder or its settings ever change.
#
# The two cut out of the yard recording are the awkward ones: the calls sit
# 26 and 32 dB down with the room floor right underneath, so they get a far
# higher high pass than the others (a hen is well above 320 Hz, the room is
# not) and FFT noise reduction before the gain goes on. Measured on the call
# against the room, that chain takes Cookie from 21 dB of separation to 40
# and Pepper from 12 to 23, and the calls themselves do not move - afftdn is
# subtracting a noise profile rather than gating. The extra-filter argument
# REPLACES the default chain's high pass, so repeat it if you want it.
#
# After adding a file: give it a role in js/audio.js SAMPLES, name that role
# in SOUND_ROLES in tools/build_single_file.py so the single-file build
# inlines it, and rebuild.
set -e
[ $# -ge 4 ] || { sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//'; exit 1; }
in=$1; out=$2; ss=$3; to=$4
pre=${5:-highpass=f=90}
dur=$(python3 -c "print(round($to - $ss, 3))")
fade=$(python3 -c "print(round($dur - 0.04, 3))")
tmp=$(mktemp -t doodadsnd).wav

ffmpeg -v error -y -ss "$ss" -to "$to" -i "$in" \
  -af "$pre,afade=t=in:st=0:d=0.012,afade=t=out:st=$fade:d=0.04" \
  -ac 1 -ar 44100 -c:a pcm_s16le "$tmp"

peak=$(ffmpeg -hide_banner -nostats -i "$tmp" -af volumedetect -f null /dev/null 2>&1 |
       sed -n 's/.*max_volume: \(-*[0-9.]*\) dB.*/\1/p')
gain=$(python3 -c "print(round(-1.0 - ($peak), 2))")

ffmpeg -v error -y -i "$tmp" -af "volume=${gain}dB" \
  -ac 1 -ar 44100 -c:a libmp3lame -q:a 5 "$out"
rm -f "$tmp"

printf '%s  %ss  peak %s dB -> %+s dB  (%s bytes)\n' \
  "$out" "$dur" "$peak" "$gain" "$(wc -c < "$out" | tr -d ' ')"
