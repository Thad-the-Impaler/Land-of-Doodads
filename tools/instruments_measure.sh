#!/bin/bash
# ------------------------------------------------------------------
# Land of Doodads - THE KEYBOARD'S INSTRUMENTS, measured through the
# real engine: insert chain, reverb, bed and all.
#
#   tools/instruments_measure.sh <id|id,id|all> <outdir> [--test]
#   tools/instruments_measure.sh selftest <outdir>
#
# For each voice, headless Chrome loads tools/instruments_phrase.html,
# which plays the standard phrase through js/instruments.js into an
# OfflineAudioContext (master 0.5, mono, 48 kHz, 7 s); this script
# writes the samples to <outdir>/<id>/wet_phrase.wav and prints
#   LUFS (ffmpeg ebur128), peak, and "set level to X" - the `level`
#   that would put the phrase on the house electric piano's -35.2;
#   the PHONE TEST: the same phrase through a 200 Hz high-pass;
#   the bed alone and how far under the phrase it sits (if any);
#   the voice's own bass against the house's, and its beats (if any);
# and draws spectrograms (wet_phrase.png, wet_long.png) to LOOK at.
# The house piano is rendered first on the same context as the
# reference and must read -35.2 +- 0.3.
#
# `selftest` runs the engine's own checks (mute, hush, the watchdog,
# changing voice, the polyphony cap, the fall-back) on the throwaway
# voices in tools/instruments_testvoice.js; --test makes those voices
# measurable by id (_struck, _held, _both).
#
# A recording (Billy) cannot be decoded under headless virtual time, so
# for him this script decodes Assets/sounds/hurm.mp3 with ffmpeg and
# hands the page the bare samples; `node tools/instruments_render.js
# billy <outdir>` has the rest of his numbers (which noise, how far moved).
# Every run uses a fresh Chrome profile, so several can run at once.
# ------------------------------------------------------------------
TOOLS="$(cd "$(dirname "$0")" && pwd)"
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
REF=-35.2
if [ $# -lt 2 ]; then sed -n '2,12p' "$0"; exit 2; fi
IDS="$1"; mkdir -p "$2"; OUT="$(cd "$2" && pwd)"; TEST=""; [ "$3" = "--test" ] && TEST="&test=1"
PAGE=$(python3 -c "import urllib.parse,sys; print('file://'+urllib.parse.quote(sys.argv[1]))" "$TOOLS/instruments_phrase.html")

# page <query> <wav-or-empty>  -> prints the page's line of JSON; writes the samples as a float WAV
page() {
  local TMP; TMP=$(mktemp -d "$OUT/.run.XXXXXX")
  "$CH" --headless=new --disable-gpu --allow-file-access-from-files --user-data-dir="$TMP/prof" --mute-audio \
        --virtual-time-budget=600000 --dump-dom "$PAGE?$1" > "$TMP/dom.html" 2> "$TMP/err.txt" &
  local PID=$!; ( sleep 150; kill $PID 2>/dev/null ) > /dev/null 2>&1 & local KP=$!
  wait $PID 2>/dev/null; pkill -P $KP 2>/dev/null; kill $KP 2>/dev/null; wait $KP 2>/dev/null
  python3 - "$TMP/dom.html" "$2" <<'PY'
import sys,re,html,base64,struct
s=open(sys.argv[1],encoding='utf-8',errors='replace').read()
m=re.search(r'<pre id="out">(.*?)</pre>',s,re.S)
t=html.unescape(m.group(1)) if m else ''
if not t.startswith('DONE '):
    print('{"ok":false,"err":"the page never finished: %s"}' % t[:80].replace('"',"'")); sys.exit(0)
head,_,b64=t[5:].partition('\nB64:')
if b64 and sys.argv[2]:
    raw=base64.b64decode(b64); n=len(raw)
    with open(sys.argv[2],'wb') as f:
        f.write(b'RIFF'+struct.pack('<I',36+n)+b'WAVEfmt '+struct.pack('<IHHIIHH',16,3,1,48000,48000*4,4,32)+b'data'+struct.pack('<I',n)+raw)
print(head)
PY
  rm -rf "$TMP"
}
field() { python3 -c "import json,sys; d=json.loads(sys.argv[1]); v=d.get(sys.argv[2]); print('' if v is None else (str(v).lower() if isinstance(v,bool) else v))" "$1" "$2"; }
loud()  { local F=ebur128; [ -n "$2" ] && F="$2,ebur128"
          ffmpeg -hide_banner -nostats -i "$1" -af "$F" -f null - 2>&1 | awk '/Integrated loudness/{f=1} f&&/I:/{print $2; exit}'; }
peakdb(){ ffmpeg -hide_banner -nostats -i "$1" -af astats=measure_overall=Peak_level:measure_perchannel=0 -f null - 2>&1 | awk '/Peak level dB/{printf "%.1f", $NF; exit}'; }
spec()  { ffmpeg -hide_banner -loglevel error -y -i "$1" -lavfi "showspectrumpic=s=1200x500:legend=1:fscale=log" "$2"; }
calc()  { python3 -c "print($1)"; }

if [ "$IDS" = "selftest" ]; then
  J=$(page "mode=selftest&test=1" "")
  python3 - "$J" <<'PY'
import json,sys
d=json.loads(sys.argv[1])
if 'selftest' not in d: print('SELFTEST did not run:', d); sys.exit(1)
for k,v in d['selftest'].items():
    print(('ok   ' if v.get('pass') else 'FAIL ')+k); print('       '+json.dumps({a:b for a,b in v.items() if a!='pass'}))
print('SELFTEST: all pass' if d['ok'] else 'SELFTEST: FAILED'); sys.exit(0 if d['ok'] else 1)
PY
  exit $?
fi

J=$(page "mode=ep" "$OUT/ref_ep_wet.wav")
EPL=$(loud "$OUT/ref_ep_wet.wav")
echo "reference: the house electric piano through the same context = $EPL LUFS (must be $REF +- 0.3), peak $(peakdb "$OUT/ref_ep_wet.wav") dBFS"
[ "$IDS" = "all" ] && IDS=$(node -e "
var vm=require('vm'),fs=require('fs'),p=require('path'),r='$TOOLS/..';
['instruments.js'].concat(fs.readdirSync(p.join(r,'js')).filter(function(f){return /^voices_.*\.js$/.test(f);}).sort()).forEach(function(f){vm.runInThisContext(fs.readFileSync(p.join(r,'js',f),'utf8'));});
console.log(Instruments.list().join(','));")
HB=""
for ID in $(echo "$IDS" | tr ',' ' '); do
  D="$OUT/$ID"; mkdir -p "$D"; X="$TEST"
  if [ "$ID" = "billy" ]; then
    ffmpeg -hide_banner -loglevel error -y -i "$TOOLS/../Assets/sounds/hurm.mp3" -f f32le -ac 1 -ar 48000 "$D/hurm.raw"
    python3 -c "import base64,sys; open(sys.argv[2],'w').write('window.RAW = { hurm: { sr: 48000, b64: \''+base64.b64encode(open(sys.argv[1],'rb').read()).decode()+'\' } };')" "$D/hurm.raw" "$D/hurm_raw.js"
    X="$TEST&raw=$(python3 -c "import urllib.parse,sys; print(urllib.parse.quote('file://'+urllib.parse.quote(sys.argv[1]),safe=''))" "$D/hurm_raw.js")"
  fi
  J=$(page "id=$ID&mode=phrase$X" "$D/wet_phrase.wav")
  if [ "$(field "$J" ok)" != "true" ]; then echo; echo "$ID: $J"; continue; fi
  if [ "$(field "$J" sounded)" != "8" ]; then echo; echo "$ID: only $(field "$J" sounded) of 8 notes sounded: $J"; fi
  L=$(loud "$D/wet_phrase.wav"); PK=$(peakdb "$D/wet_phrase.wav"); LV=$(field "$J" level); HP=$(loud "$D/wet_phrase.wav" "highpass=f=200")
  spec "$D/wet_phrase.wav" "$D/wet_phrase.png"
  echo
  echo "$ID  ($(field "$J" name))"
  echo "  phrase   $L LUFS (target $REF +-1.0, limit +-2), peak $PK dBFS (limit -9), level $LV"
  echo "           **set level to $(calc "round($LV * 10 ** (($REF - ($L)) / 20), 4)")**"
  echo "  phone    $HP LUFS through a 200 Hz high-pass (a low voice must not read under -41)"
  J2=$(page "id=$ID&mode=long$X" "$D/wet_long.wav"); spec "$D/wet_long.wav" "$D/wet_long.png"
  echo "  look at  $D/wet_phrase.png  and  $D/wet_long.png"
  if [ "$(field "$J" bed)" = "true" ]; then
    J2=$(page "id=$ID&mode=bed$X" "$D/wet_bed.wav"); BL=$(loud "$D/wet_bed.wav")
    echo "  bed      $BL LUFS alone = $(calc "round(($L) - ($BL), 1)") dB under the phrase"
  fi
  if [ "$(field "$J" bass)" = "true" ]; then
    if [ -z "$HB" ]; then J2=$(page "mode=housebass" "$OUT/ref_bass_wet.wav"); HB=$(loud "$OUT/ref_bass_wet.wav"); fi
    J2=$(page "id=$ID&mode=bass$X" "$D/wet_bass.wav"); BL=$(loud "$D/wet_bass.wav")
    echo "  bass     $BL LUFS, the house's $HB: $(calc "round(($BL) - ($HB), 1)") dB (limit +-2)   [$(field "$J2" sounded) of 4 sounded]"
  fi
  if [ "$(field "$J" beat)" = "true" ]; then
    for S in 3 2 1; do
      J2=$(page "id=$ID&mode=beat$S$X" "$D/wet_beat$S.wav")
      echo "  beat $S   $(loud "$D/wet_beat$S.wav") LUFS, peak $(peakdb "$D/wet_beat$S.wav") dBFS   [$(field "$J2" sounded) of 8 sounded]"
    done
  fi
done
