# desenha os arquivos do logo vinGOu (contornos da Sansita, sem depender de fonte): python3 svg.py
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from pathlib import Path
import re
R=Path(__file__).resolve().parents[2];f=TTFont(R/'fonte/fontes/sansita-latin-900-italic.woff2');gs=f.getGlyphSet();cm=f.getBestCmap();U=f['head'].unitsPerEm
velho=(R/'marketing/redes/logo/simbolo-branco.svg').read_text();V=re.search(r'<path[^>]*/>',velho)[0]
K=1000/U;x=1052-40;g={'a':'','b':''};fim=0
# o "in" começa onde começava no logo antigo (haste do i em x=1055, base em y=950)
def larg(c):return gs[cm[ord(c)]].width*K
from fontTools.pens.boundsPen import BoundsPen
def cx(c):
    p=BoundsPen(gs);gs[cm[ord(c)]].draw(p);return [v*K for v in p.bounds]
E=1.0
E=(960-182)/(cx('i')[3]-cx('i')[1]);BASE=960+cx('i')[1]*E;x=1055-cx('i')[0]*E
for k,c in enumerate('inGOu'):
    p=SVGPathPen(gs,lambda v:f'{v:.0f}');gs[cm[ord(c)]].draw(TransformPen(p,(K*E,0,0,-K*E,x,BASE)))
    g['b' if c in'GO' else 'a']+=p.getCommands();b=cx(c);fim=x+b[2]*E;x+=(larg(c)-10)*E+(30*E if c=='n' else 15*E if c=='O' else 0)
for nome,cor,go in(('branco','#ffffff','#ffc935'),('tinta','#1d1213','#d32a18')):
    (R/f'marketing/redes/logo/vingou-{nome}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="150 20 {fim+20-150:.0f} 1080" role="img" aria-label="Vingou">{V.replace("#ffffff",cor)}<path fill="{cor}" d="{g["a"]}"/><path fill="{go}" d="{g["b"]}"/></svg>')
print(fim)
