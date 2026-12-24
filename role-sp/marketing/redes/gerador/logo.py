"""Logo em SVG com as letras em curvas. Uso: python3 logo.py (precisa de fonttools e brotli)."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
A=Path(__file__).resolve().parent; S=A.parent/'logo'
f=TTFont(A.parents[2]/'fonte/fontes/sansita-latin-900-italic.woff2'); gs=f.getGlyphSet(); cm=f.getBestCmap(); k=1000/f['head'].unitsPerEm
X=[0,332,965,1567,2161]                 # posições medidas no navegador (gerar.js medidas)
OX,OY=150,560                           # origem do desenho
d=[]
for c,x in zip('ingou',X):
    p=SVGPathPen(gs,ntos=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.')); gs[cm[ord(c)]].draw(TransformPen(p,(k,0,0,-k,OX+890+x,OY+30+350))); d.append(p.getCommands())
v=f'M{OX+121} {OY}L{OX+372} {OY+420}L{OX+902} {OY-420}'
def svg(vb,cor,letras=1): return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img" aria-label="Vingou"><path d="{v}" fill="none" stroke="{cor}" stroke-width="205" stroke-linecap="round" stroke-linejoin="round"/>'+(f'<path fill="{cor}" d="{"".join(d)}"/>' if letras else '')+'</svg>\n')
for n,c in dict(vermelho='#d32a18',branco='#ffffff',tinta='#1d1213').items():
    (S/f'vingou-{n}.svg').write_text(svg('150 20 3750 1240',c)); (S/f'simbolo-{n}.svg').write_text(svg('150 20 1020 1080',c,0))
