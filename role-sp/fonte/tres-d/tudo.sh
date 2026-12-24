cd /tmp/claude-0/s/601945586431/scratchpad/tres; export PYTHONUNBUFFERED=1; P="e/bin/python -W ignore"
for c in "$@"; do set -- $c
 if [ $1 = rua ]; then mkdir -p c_rua; $P rua.py c_rua/ 720 600 14 0 82; else $P cenas.py $1 720 600 14 0 $2; fi > f_$1.log 2>&1; echo $1 $(ls c_$1/*.jpg | wc -l); done
