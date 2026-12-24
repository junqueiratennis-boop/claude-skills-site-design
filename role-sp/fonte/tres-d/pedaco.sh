#!/bin/bash
# bash pedaco.sh cena inicio fim — gera um pedaço da cena em 3D e guarda em pedacos/ no projeto
set -e
D=$(cd "$(dirname "$0")" && pwd); C=$1; A=$2; Z=$3; T=${PASTA:-$(mktemp -d)}; mkdir -p $T/duo $T/tres
cp $D/tl.json $T/duo/; cp $D/*.py $D/*.ttf $D/logo.png $T/tres/; cd $T/tres
if [ ! -x e/bin/python ]; then (command -v uv >/dev/null && uv venv -q -p 3.11 e && uv pip install -q -p e/bin/python bpy==5.0.1 numpy==1.26.4) || { rm -rf e; python3.11 -m venv e; e/bin/pip install -q bpy==5.0.1 numpy==1.26.4; }; fi
export PYTHONUNBUFFERED=1
if [ $C = rua ]; then mkdir -p c_rua; e/bin/python -W ignore rua.py c_rua/ ${TAM:-720 600 14} $A $Z; else e/bin/python -W ignore cenas.py $C ${TAM:-720 600 14} $A $Z; fi 2>&1 | grep -E "quadro|Error" | grep -v CUEW
[ $(ls c_$C/*.jpg | wc -l) = $((Z-A)) ] || { echo FALTOU QUADRO; exit 1; }
mkdir -p $D/pedacos; O=$D/pedacos/$C-$(printf %04d $A).tar; tar cf $O c_$C
[ -n "$SEM_ENVIO" ] && { echo PRONTO $O; exit 0; }
cd $D; B=claude/inspiring-lovelace-glx9gn; git add pedacos/$(basename $O); git commit -qm "Add rendered 3D chunk $C $A-$Z"
for i in 1 2 3 4 5 6 7 8; do git fetch -q origin $B && git rebase -q FETCH_HEAD && git push -q origin HEAD:$B && { echo ENVIADO; exit 0; }; sleep $((RANDOM%6+2)); done; echo NAO ENVIOU; exit 1
