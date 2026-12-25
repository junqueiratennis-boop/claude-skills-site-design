"""Gera prototipo/, proposta/ e donos/index.html. Uso: python3 fonte/build.py (precisa de Pillow).

Fotos: coloque em fotos/<id-do-lugar>.jpg (ids em dados/locais.json).
A do Beco do Batman também abre a proposta.
Autor, licença, data e link vêm da tabela de pesquisa/fotos.md. Foto sem crédito na tabela não entra.
Depois de trocar fotos, rode também: node fonte/telas.js (refaz as imagens do app) e este arquivo de novo.
"""
import base64, io, json, re, sys, unicodedata, urllib.parse
from pathlib import Path
F = Path(__file__).resolve().parent
R = F.parent
b64 = lambda b: base64.b64encode(b).decode()
le = lambda n: (F/n).read_text()

def fonte(nome, peso, estilo, arq):
    return f'@font-face{{font-family:"{nome}";font-weight:{peso};font-style:{estilo};font-display:swap;src:url(data:font/woff2;base64,{b64((F/"fontes"/arq).read_bytes())}) format("woff2")}}\n'
FONTS = (fonte('Asap', '100 900', 'normal', 'asap-latin-wght-normal.woff2')
       + fonte('Sansita', '800', 'normal', 'sansita-latin-800-normal.woff2')
       + fonte('Sansita', '900', 'italic', 'sansita-latin-900-italic.woff2'))
VV = '<svg viewBox="0 0 30 30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13 12 26 29 1"/></svg>'

# ---------- lugares ----------
# tipo do lugar -> grupo do ícone; vibes do arquivo -> vibes do filtro
G = {'listening bar': 'vinil',
 'bar de coquetelaria': 'coquetel',
 'balada': 'balada',
 'rolê gratuito de dia': 'dia',
 'boteco': 'boteco',
 'roda de samba': 'samba',
 'casa de shows': 'show',
 'bar de vinho': 'vinho',
 'samba': 'samba',
 'parque': 'dia',
 'bar e restaurante': 'boteco',
 'bar com música ao vivo': 'samba',
 'bar, cinema e pista': 'balada',
 'cervejaria': 'boteco',
 'bar e espaço cultural': 'show',
 'bar com pista': 'balada',
 'feira': 'dia',
 'café': 'cafe',
 'bar com roda de samba': 'samba',
 'balada LGBTQIA+': 'balada',
 'centro cultural com bar': 'show',
 'bar e churrasco defumado': 'boteco',
 'casa de festas e shows': 'show',
 'bar': 'coquetel',
 'casa de shows e comida nordestina': 'show'}
VM = {'tranquilo': ['café especial', 'natureza', 'tranquilo'],
 'animado': ['samba', 'festa', 'show', 'forró', 'festival', 'pop', 'cerveja artesanal'],
 'pista': ['pista', 'festa', 'eletrônica', 'discotecagem', 'forró'],
 'intimista': ['intimista', 'vinil'],
 'ao ar livre': ['ao ar livre', 'rua', 'calçada'],
 'raiz': ['samba', 'raiz', 'boteco', 'choro', 'chorinho', 'clássico', 'forró', 'comunidade'],
 'alternativo': ['underground', 'videoarte', 'político', 'cultural', 'drag', 'arte de rua']}

# ---------- fotos ----------
simples = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode().lower()).strip('-')
NOME_ID = {'feira-da-benedito-calixto': 'feira-benedito-calixto'}

def creditos():
    c = {}
    for ln in (R/'pesquisa/fotos.md').read_text().splitlines():
        cel = [x.strip() for x in ln.strip().strip('|').split('|')]
        m = re.search(r'\]\((https://\S+)\)$', cel[1]) if len(cel) == 5 else None
        if not m: continue
        lic = re.match(r'CC (BY(?:-SA)?) (\d\.\d)$', cel[3])
        c[NOME_ID.get(simples(cel[0]), simples(cel[0]))] = dict(autor=cel[2], licenca=cel[3], data=cel[4], origem_url=m[1],
            licenca_url=f'https://creativecommons.org/licenses/{lic[1].lower()}/{lic[2]}/' if lic else 'https://creativecommons.org/publicdomain/zero/1.0/' if cel[3] == 'CC0' else '')
    return c

def fotos(ids):
    ach, pasta = {}, R/'fotos'
    if not pasta.is_dir(): return ach
    from PIL import Image, ImageOps
    cred = creditos()
    for p in sorted(pasta.iterdir()):
        if p.suffix.lower() not in ('.jpg', '.jpeg', '.png', '.webp'): continue
        if p.stem == 'capa': continue  # 640 px e muito escura: não aguenta tela larga
        if p.stem not in ids: print('AVISO: nome não é id de lugar, ignorada:', p.name); continue
        if p.stem not in cred: print('AVISO: sem crédito em pesquisa/fotos.md, ignorada:', p.name); continue
        im = ImageOps.exif_transpose(Image.open(p)).convert('RGB')
        im.thumbnail((960, 960))
        o = io.BytesIO(); im.save(o, 'JPEG', quality=80, optimize=True, progressive=True)
        ach[p.stem] = dict(src='data:image/jpeg;base64,'+b64(o.getvalue()), **cred[p.stem])
        print('foto:', p.name, im.size, len(o.getvalue())//1024, 'KB')
    return ach

def lugares(raw, fs):
    data = []
    for l in raw:
        rec = [[t[0].upper()+t[1:], u] for t, u in re.findall(r'(.*?) \(fonte: (\S+?)\)(?: e |$)', l['destaque_real'] or '')]
        assert rec or not l['destaque_real'], l['id']
        d = dict(id=l['id'], nome=l['nome'], tipo=l['tipo'].replace('listening bar', 'bar de audição'), g=G[l['tipo']], bairro=l['bairro'], regiao=l['regiao'],
            endereco=l['endereco'], periodos=l['periodos'], v=[k for k, s in VM.items() if set(s) & set(l['vibes'])], publico=l['publico'], preco=l['preco'],
            descricao=l['descricao'], rec=rec, evid=l['evidencia'], fonte=l['fonte_url'])
        if l.get('endereco_confirmado') is False: d['endConf'] = False
        if l['id'] in fs: d['foto'] = fs[l['id']]
        data.append(d)
    return sorted(data, key=lambda x: unicodedata.normalize('NFD', x['nome']).encode('ascii', 'ignore').lower())

if __name__ == '__main__':
    raw = json.loads((R/'dados/locais.json').read_text())
    fs = fotos({l['id'] for l in raw}); c = fs.get('beco-do-batman')
    seguro = lambda o: json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
    lug = lugares(raw, fs); DATA = '[\n'+',\n'.join(map(seguro, lug))+'\n]'
    # os dois primeiros com foto aparecem na imagem da tela inicial
    TELACRED = ' e '.join(f'<a href="{f["origem_url"]}">{f["autor"]}</a> (<a href="{f["licenca_url"]}">{f["licenca"]}</a>)' for f in [l['foto'] for l in lug if 'foto' in l][:2])
    TELACRED = TELACRED and f'<br><small>Fotos: {TELACRED}</small>'
    CAPA = c and (f'<figure><img src="{c["src"]}" width="960" height="640" alt="Rua de pedra e muros grafitados no Beco do Batman"><figcaption>Beco do Batman. Foto: <a href="{c["origem_url"]}">{c["autor"]}</a>, '
        f'<a href="{c["licenca_url"]}">{c["licenca"]}</a>, {c["data"][:4]}, reduzida.</figcaption></figure>') or ''
    v = dict(JS=le('app.js'), CSS=le('app.css'), PAG=le('pagina.css'), BASE=le('base.css'), FONTS=FONTS, V=VV, DATA=DATA, CAPA=CAPA, TELACRED=TELACRED)
    # a página dos donos usa os mesmos ícones do app
    v['DES'] = v['JS'][v['JS'].index('const D='):v['JS'].index('const IC=')]
    for i in '12': v['TELA'+i] = 'data:image/webp;base64,'+b64((F/f'telas/tela{i}.webp').read_bytes()) if (F/f'telas/tela{i}.webp').exists() else ''
    bs = [b for b in json.loads((R/'dados/bares.json').read_text())]
    v['BARES'] = '[\n'+',\n'.join(map(seguro, bs))+'\n]'
    # site único: o app com os 30 bares reais
    PT = dict(manha='manhã', tarde='tarde', noite='noite', madrugada='madrugada')
    site = [dict(id=b['id'], nome=b['nome'], tipo=b['tipo'], g=b['g'], cat=b['cat'], bairro=b['bairro'], regiao=b['regiao'], endereco=b['endereco'], horario=b['horario'],
        periodos=[PT[x] for x in b['per']], descricao=b['conhecido_por'], conferido=b['conferido'], fontes=[f['url'] for f in b['fontes']], foto=dict(src=f"fotos/{b['id']}.jpg", **b['foto'])) for b in bs]
    v['SCSS'] = le('site.css'); v['SJS'] = le('site.js').replace('{{DATA}}', '[\n'+',\n'.join(map(seguro, site))+'\n]')
    v = {k: v[k] for k in ('SCSS', 'SJS', *[k for k in v if k not in ('SCSS', 'SJS')])}
    for src, out in (('site.html', 'site'), ('app.html', 'prototipo'), ('proposta.html', 'proposta'), ('donos.html', 'donos'), ('bares.html', 'bares')):
        if not (F/src).exists(): continue
        h = le(src)
        for k, x in v.items(): h = h.replace('{{'+k+'}}', x)
        assert not re.search(r'\{\{[A-Z]', h), re.findall(r'\{\{[A-Z].{20}', h)
        (R/out).mkdir(exist_ok=True); (R/out/'index.html').write_text(h); print(out, len(h)//1024, 'KB')
