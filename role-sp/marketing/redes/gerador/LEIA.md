Refazer as artes, dentro desta pasta:

    export NODE_PATH=$(npm root -g)
    python3 logo.py      # logo em SVG (precisa de fonttools e brotli)
    node gerar.js        # posts, capas, perfil, modelos e aplicações
    node montar.js       # logo em PNG, identidade.pdf e resumo.png

Texto e desenho de cada arte: `artes.js`. Páginas do PDF: `identidade.html`.
