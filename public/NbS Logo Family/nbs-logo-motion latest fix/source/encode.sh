set -e
python3 sfx.py out/audio >/dev/null
for k in tool criteria portfolio; do
 ffmpeg -hide_banner -loglevel error -y -i out/audio/nbs-${k}_reveal_sfx.wav -af loudnorm=I=-16:TP=-1.5:LRA=11 -ar 48000 out/audio_norm/nbs-${k}_reveal_sfx.wav
 for m in light dark; do
  ffmpeg -hide_banner -loglevel error -y -framerate 60 -i frames/${k}_${m}/f%04d.png -i out/audio_norm/nbs-${k}_reveal_sfx.wav -c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k -shortest out/reveal/nbs-${k}_reveal_${m}.mp4 &
  ffmpeg -hide_banner -loglevel error -y -framerate 60 -i frames/${k}_${m}/f%04d.png -i out/audio_norm/nbs-${k}_reveal_sfx.wav -c:v libvpx-vp9 -crf 30 -b:v 0 -row-mt 1 -cpu-used 4 -pix_fmt yuv420p -c:a libopus -b:a 160k -shortest out/reveal/nbs-${k}_reveal_${m}.webm &
 done
done
wait
