# Fiscalização independente

23/12/2026. Refiz as contas e usei o app em 390 e 1280 px. A web veio de trechos de busca; só os termos do Google Maps foram abertos na fonte.

## Veredito

**Não mostrar ao sócio antes de corrigir os itens 1 a 6.** Não achei nota, presença, selo ou patrocínio inventado em lugar real. As contas do exemplo batem, e os 40 lugares do app conferem com a base.

## Erros comprovados

| # | Gravidade | Onde | Problema | Correção |
|---|---|---|---|---|
| 1 | Alta | proposta, dois `href="PROTOTIPO_URL"` | Botões sem destino | Link real ou `../prototipo/index.html` |
| 2 | Alta | proposta: "Amigo do dono não resolve" | Só vale sem presença. Se os 20 amigos lerem uma foto do QR, a nota vai de 6,8 a **8,2** | "Nota sem presença quase não pesa. Mas o QR pode ser fotografado: 20 presenças falsas levariam a nota a 8,2. Falta QR que muda e limite por noite." |
| 3 | Alta | proposta, Selo; DECISOES 6 | Com 30 avaliações de 45 dias, a fórmula exige média bruta de **9,5** para dar 8,8 | "Nota mínima a definir no teste". Sócios recalibram |
| 4 | Alta | protótipo, `resultados()`, lista vazia | Bar Exemplo, patrocinado, aparece sem "Patrocinado" (Zona oeste + A dois + busca "exemplo"). Viola a decisão 7 | Renderizar `ad` com o rótulo, separado de `out` |
| 5 | Alta | protótipo, `T.dono`; proposta: "Vê o que puxou a nota" | Painel "plano Na Área" (grátis) mostra nota por critério, vendida no Na Boa. A ficha pública também mostra | "plano Na Boa" no painel e aviso de plano pago na proposta. Sócios decidem o que é vendável |
| 6 | Alta | proposta, Kekanto x Fases | Lição: "casa pagando já no piloto". Pagantes só viram meta na fase Grupos | Primeira versão: somar "e 4 de 20 donos pagando" |
| 7 | Média | proposta, A nota | Não explica por que 40 notas 9 dão 8,6 | "Toda casa começa com o peso de 10 notas 7." |
| 8 | Média | proposta, Kekanto: "e fechou" | Omite a virada para Delivery Direto | "O guia acabou. O delivery criado a partir dele foi vendido à Locaweb em 2019." |
| 9 | Média | proposta: "Se quase tudo é 4,3" | Média não mostra dispersão | "A média é alta, então a nota sozinha ajuda pouco a escolher." |
| 10 | Média | proposta, ECA Digital | Cita só a fiscalização | "A lei já vale desde 17/03/2026. A fiscalização da checagem de idade começa em 18/03/2027." |
| 11 | Média | proposta, custos | Faltam as duas visitas pagas por selo | Somar "visitas do selo" ao que fica fora |
| 12 | Média | proposta, Beco do Batman | Obra prevista para cinco meses desde 11/05 | "Obra iniciada em maio de 2026; confirmar se terminou" |
| 13 | Baixa | protótipo, `#resultado` | Recarregar mostra formulário vazio com texto de resultado | Guardar `ultimo` |
| 14 | Baixa | protótipo, `#gdia` | Aceita data passada digitada | Validar contra hoje |
| 15 | Baixa | protótipo, busca | "samba" não acha por tipo; "pinheiros" não acha por bairro | Incluir `tipo` e `bairro` |
| 16 | Baixa | protótipo, Bar Exemplo | 88% de 46 pessoas é impossível | `volta:89` |

## Suspeitas

- **Ó do Borogodó:** três endereços. Horácio Lane, 21 (Fodor's e base); Aspicuelta/Mourato Coelho e Augusta, 501 (Rio Times). Marcar "endereço a confirmar".
- **D-Edge:** agendas de 2026 usam Av. Mário de Andrade, 141; a base diz Alameda Olga, 170.
- **Rio Times** se contradiz e sustenta Bar Brahma e o prêmio do Bar do Luiz Fernandes. Buscar segunda fonte.
- **Vinho no Boteco:** sem prova de 2026.
- **Pagode da 27:** a prova de 2026 é festa no Villa-Lobos, não a roda da rua.
- **Kantar, 31%:** refere-se ao 1º trimestre de 2025. Pôr o período.
- **Onepoll:** não achei o país da amostra. Não chamar de dado brasileiro.
- **Bar Exemplo** tem a maior nota, selo e anúncio. Sugere o que a regra nega; tirar o patrocínio dele.

## Reconfirmado

- Hei App, 68% e 66%; iFood (29/04/2026, Get In, 50+ cidades); Instagram 69%; Ipsos-Ipec 46%→64%; 42% com lucro; 2.394, 1.641 e 1.052.
- ECA Digital: adaptação até 17/03/2027, fiscalização no dia seguinte.
- STF: art. 19 parcialmente inconstitucional, tese ajustada em junho de 2026.
- Google Maps, termo 3.2.3(d)(iii): proíbe uso "in a listings or directory service".
- Apple no Brasil: 21%, 10% e mais 5%.
- Exímia 20º, Tan Tan 35º, Cupping 81º (uma fonte diz 82º), The House 1º.
- Sem sinal de fechamento: Bar Brahma, Clementina, Blue Space.
- Nota: 8,6, 6,8 e 7,0; médias 8,2 e 8,7.
- App: filtros, voltar, envio vazio, salvos e texto com HTML funcionam, sem vazamento lateral.

## Não confirmado

Os 110 mil no corpo da matéria; preços do Bora La; Que Barbada e Pedida de Hoje hoje; taxa do Google Play no Brasil; presunção do STF sobre anúncio pago; resultado de 16/12; prêmio do Coda (fonte única); Vingou no INPI.

## Riscos novos

1. **Receita:** dez casas a R$ 149 dão R$ 1.490 por mês. Falta ponto de equilíbrio.
2. **Meta:** 300 avaliações e 30 casas com nota só fecham com exatas 10 por casa. Mirar 600 avaliações ou 15 casas.
3. **QR:** quem ganha com a nota guarda a prova de presença.
4. **Conflito de interesse:** a mesma dupla vende plano, visita e dá selo.
5. **Segurança:** relato de assédio não pode virar só média nem chegar aberto ao dono. Criar canal sigiloso.
6. **Embaixadores:** gerariam 200 das 500 primeiras avaliações. Identificar publicamente.
