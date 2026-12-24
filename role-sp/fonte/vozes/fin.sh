cd /tmp/claude-0/s/601945586431/scratchpad/duo
node vertical.js p1 video & node vertical.js p2 video & (cd ../lambe && python3 vid.py p4) & wait
for f in A B; do for i in 0 1 2 3; do node render.js $f video $i 4 & done; wait; for i in 0 1 2 3; do echo "file v$f$i.mp4"; done > l$f.txt; ffmpeg -y -v error -f concat -i l$f.txt -i alto$f.wav -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart ok$f.mp4; done
for v in p1.mp4 p2.mp4 ../lambe/p4.mp4 okA.mp4 okB.mp4; do echo "$v $(ffprobe -v error -show_entries stream=width,height,duration -of csv=p=0 $v | tr '\n' ' ') $(ffmpeg -hide_banner -i $v -af loudnorm=print_format=summary -vn -f null - 2>&1 | grep -E 'Input (Integrated|True)' | tr -s ' ' | tr '\n' ' ')"; done
for v in p1.mp4 p2.mp4 ../lambe/p4.mp4; do ../tts/a/bin/python ../demo/wh.py $v; done
for v in okA okB; do D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $v.mp4); ffmpeg -y -v error -i $v.mp4 -vf "fps=16/$D,scale=300:-1,tile=8x2" -frames:v 1 T$v.png; done
