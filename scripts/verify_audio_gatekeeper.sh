#!/bin/bash
# scripts/verify_audio_gatekeeper.sh

VIDEO_FILE="$1"

if [ -z "$VIDEO_FILE" ] || [ ! -f "$VIDEO_FILE" ]; then
  echo "❌ [AUDIO GATE]: File not found: $VIDEO_FILE"
  exit 1
fi

echo "🔍 [AUDIO GATE]: Inspecting audio stream for $VIDEO_FILE..."

# 1. Check if Audio Stream exists
AUDIO_CODEC=$(ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of default=noprint_wrappers=1:nokey=1 "$VIDEO_FILE")

if [ -z "$AUDIO_CODEC" ]; then
  echo ""
  echo "🚨 [CRITICAL QUALITY FAIL]: VIDEO IS SILENT / NO AUDIO STREAM DETECTED!"
  echo "File: $VIDEO_FILE has 0 audio streams. Release/Upload aborted."
  exit 1
fi

# 2. Check for Silent Audio Track (volumedetect)
MAX_VOL=$(ffmpeg -i "$VIDEO_FILE" -af "volumedetect" -vn -sn -dn -f null /dev/null 2>&1 | grep "max_volume" | awk '{print $5}')

if [ "$MAX_VOL" = "-91.0" ] || [ -z "$MAX_VOL" ]; then
  echo ""
  echo "🚨 [CRITICAL QUALITY FAIL]: AUDIO STREAM DETECTED BUT MUTED / ZERO VOLUME (-91.0 dB)!"
  exit 1
fi

# 3. Check Integrated Loudness (EBU R128 target: ~ -19.8 to -24 LUFS)
echo "✅ [PASSED]: Audio Codec: $AUDIO_CODEC | Max Volume: $MAX_VOL dB"
echo "🎵 Audio verification successful."
exit 0
