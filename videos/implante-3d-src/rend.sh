rm -f A_*.mp4 seio_*.mp4
python3 - <<'P' > jobs
import math
for X,d in(('A',83.87),('seio',88.55)):
    n=round(d*24);s=math.ceil(n/8)
    for i in range(8):print(X,i*s,min(n,(i+1)*s),f"{X}_{i}.mp4")
P
xargs -P4 -L1 node r3.js < jobs; echo ok
