#!/bin/bash
# Usage: mux.sh <dossier_build> <sortie.mp4> — mixe voix + musique (ducking) et normalise à -14 LUFS (TikTok)
B=$1
ffmpeg -v error -y -i $B/video_silent.mp4 -i $B/voice.wav -i $B/music.wav -filter_complex \
"[1:a]aresample=44100,highpass=f=70,acompressor=threshold=-18dB:ratio=3,volume=1.4,asplit=2[v1][v2];[2:a]volume=0.35[m];[m][v1]sidechaincompress=threshold=0.05:ratio=6:release=400[md];[v2][md]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]" \
-map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart "$2"
