# Engenharia e segurança: plataforma de rolês em São Paulo

Pesquisa de 23/12/2026. **Limite desta pesquisa:** o ambiente bloqueou a abertura direta de quase todos os sites. Só as páginas da Apple sobre regras da loja e comissões no Brasil foram lidas diretamente. Preços e leis restantes vieram de buscas, a maioria restrita aos sites oficiais, que mostram trechos e não a página inteira. Confira os links antes de assinar contrato. "Não confirmado" marca o que não consegui verificar.

## 1. Site, app ou os dois

**Recomendação: começar só com um site feito para celular, instalável na tela inicial (PWA). Fazer o app depois, em React Native/Expo, se o beta provar que as pessoas voltam.**

O motivo é que ninguém baixa um app vazio, mas muita gente pesquisa "bar com samba em Pinheiros". Cada bar e cada bairro vira uma página que o Google encontra e que se compartilha no WhatsApp.

| Critério | Site/PWA | React Native/Expo | Nativo (dois apps) |
|---|---|---|---|
| Ser achado no Google | Forte | Fraco sem um site junto | Fraco sem um site junto |
| Notificação | Android: sim. iPhone: [só depois de adicionar à tela inicial, iOS 16.4+](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/) | Completa | Completa |
| Custo de construir | Menor | Médio: um código para dois sistemas | Maior: dois códigos |
| Custo fixo | Nenhum de loja | [Apple US$ 99/ano](https://developer.apple.com/programs/enroll/), [Google US$ 25 uma vez](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en), [Expo grátis ou US$ 19/mês](https://expo.dev/pricing) | Lojas |
| Publicar mudança | Na hora | Muitas passam por revisão | Passam por revisão |

**O que as lojas exigem de um app com avaliações e perfis:**

- **Apple:** filtro de conteúdo, denúncia com resposta rápida, bloqueio de usuário e contato publicado. Também pede exclusão de conta dentro do app e recusa "site embrulhado" ([regras 1.2, 4.2 e 5.1.1](https://developer.apple.com/app-store/review/guidelines/)). App de namoro genérico tende a ser recusado (4.3), e incentivar consumo excessivo de álcool é proibido (1.4.3).
- **Google:** termos aceitos antes de publicar, moderação contínua, denúncia e bloqueio ([política](https://support.google.com/googleplay/android-developer/answer/9876937?hl=en)). Se houver função de encontro, [é preciso barrar menores de forma eficaz](https://support.google.com/googleplay/android-developer/answer/16838200?hl=en). Conta pessoal nova exige [12 testadores por 14 dias seguidos](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en); com CNPJ, abra conta de organização.
- **Comissão:** no Brasil a Apple cobra [21% sobre bens digitais, ou 10% no programa de pequenas empresas, mais 5% se usar o pagamento dela](https://developer.apple.com/support/app-distribution-in-brazil/). A taxa atual do Google no Brasil: não confirmada. **Saída:** vender os planos dos bares no site, por contrato com a empresa. Não ofereça essa compra no app sem reler as regras.

## 2. Arquitetura: cinco peças

1. **Next.js na Vercel:** site e painel do estabelecimento.
2. **Supabase:** banco de dados Postgres, login e regras de quem vê o quê.
3. **Cloudflare R2 e Turnstile:** fotos, e barreira contra robôs.
4. **Mapa MapTiler** e **e-mail Resend.**
5. **Cadastro próprio de lugares,** semeado com dados abertos e conferido por nós.

### Custo mensal estimado

Suposições: cada usuário por mês gera 2 e-mails e 2 aberturas de mapa. Fotos ocupam 5, 50 e 500 GB. O banco envia até 500 GB no maior estágio. Dólar a R$ 5,75, arredondado da [PTAX de R$ 5,7256 em 17/12](https://boca.com.br/economia/dolar/cotacao-dolar-hoje-ptax-dezembro-2026).

| Peça | 1 mil usuários/mês | 10 mil | 100 mil | Base do preço |
|---|---:|---:|---:|---|
| Vercel Pro | US$ 20 | US$ 40 | até US$ 320 | [US$ 20 com 1 milhão de requisições e 1 TB; faixas extras de US$ 20 a US$ 300](https://vercel.com/pricing) |
| Supabase Pro | US$ 25 | US$ 30 | US$ 147,50 | [US$ 25 com 100 mil usuários, 8 GB de disco e US$ 10 de crédito; máquina Small US$ 15, Large US$ 110](https://supabase.com/pricing) |
| Resend | US$ 0 | US$ 20 | US$ 180 | [3 mil grátis; 50 mil por US$ 20; 100 mil por US$ 90 no Scale; excedente US$ 0,90 por mil](https://resend.com/pricing) |
| MapTiler | US$ 30 | US$ 30 | US$ 467,50 | [US$ 30 com 25 mil sessões; excedente US$ 2,50 por mil](https://www.maptiler.com/cloud/pricing/) |
| R2 (fotos) | US$ 0 | US$ 0,60 | US$ 7,35 | [10 GB grátis; US$ 0,015 por GB](https://developers.cloudflare.com/r2/pricing/) |
| **Total** | **US$ 75 (R$ 431)** | **US$ 121 (R$ 693)** | **US$ 1.122 (R$ 6.454)** | |
| Com folga de 20% | R$ 518 | R$ 832 | R$ 7.744 | |

- **Preços a reconferir:** as máquinas do Supabase vieram de uma cópia da página com cerca de 15 meses. Na Vercel, a faixa por estágio é estimativa minha.
- **Fora da conta:** impostos e IOF, domínio, lojas, SMS para validar telefone, salários, advogado, moderadores e **verificação de idade**. Esta última pode pesar mais que os servidores: o [Datavalid do Serpro cobra por validação](https://serpro.gov.br/menu/noticias/noticias-2024/nova-versao-do-datavalid), mas o preço não foi confirmado. Peça cotação.
- **Plano grátis da Vercel não serve:** ele é [só para uso pessoal ou não comercial](https://vercel.com/legal/terms).
- **Maior economia possível em 100 mil:** o mapa. Só abra o mapa quando a pessoa tocar nele.

### Google Places: não usar como base

O ponto decisivo é que os termos do Google [proíbem usar o serviço em "listings or directory service"](https://cloud.google.com/maps-platform/terms), ou seja, em guia ou diretório de lugares. É o que esta ideia é. Além disso:

- É proibido copiar e guardar nomes, endereços ou avaliações. Só o código do lugar (place ID) [pode ser guardado sem prazo](https://developers.google.com/maps/documentation/places/web-service/policies); latitude e longitude, [por até 30 dias](https://cloud.google.com/maps-platform/terms/maps-service-terms).
- Mostrar avaliações exige crédito ao autor. Elas **não podem entrar na nossa nota**.
- Consultar detalhes com avaliações custa [US$ 25 por mil, após mil grátis](https://developers.google.com/maps/billing-and-pricing/pricing). Seriam cerca de US$ 1.225 por mês com 50 mil consultas.

Um botão comum "Abrir no Google Maps" resolve a rota sem usar os dados deles.

| Fonte aberta | Licença | Uso recomendado |
|---|---|---|
| Overture Places | [CDLA Permissive 2.0 ou Apache 2.0, conforme a fonte; não contém OpenStreetMap](https://docs.overturemaps.org/guides/places/) | **Semente principal** do cadastro |
| Foursquare OS Places | [Apache 2.0, com atribuição; versões novas pedem conta e token](https://foursquare.com/resources/blog/data/evolving-fsq-open-source-places/) | Complemento |
| OpenStreetMap | [ODbL: uso comercial permitido, com crédito; misturar dados pode obrigar a abrir a base derivada](https://osmfoundation.org/wiki/Licence/Licence_and_Legal_FAQ) | Só como mapa de fundo, em separado do cadastro |

Dado aberto traz lugar fechado e horário errado. Horário, preço, vibe e fotos devem ser conferidos pela equipe ou pelo dono.

## 3. Dados e fórmula da nota

| Tabela | Campos principais |
|---|---|
| `usuarios` | id, apelido, maior_de_18 (sim/não), método da checagem, reputação, status |
| `lugares` | id, nome, tipo, bairro, posição, preço, horários, origem e licença do dado, conferido_em |
| `caracteristicas` | lugar, vibe, público que o próprio lugar declara, acessibilidade, período do dia |
| `visitas` | usuário, lugar, data, método (QR/local), confirmada. **Sem guardar o trajeto ou a coordenada** |
| `avaliacoes` | usuário, lugar, visita, nota 0 a 10, quesitos, texto, data, status |
| `respostas` | avaliação, estabelecimento, texto, data |
| `roles` e `participantes` | lugar, dia, criador, vagas, visibilidade; pessoa, papel, status |
| `denuncias` e `bloqueios` | alvo, motivo, gravidade, prazo, decisão, recurso |
| `estabelecimentos` | CNPJ, responsável, lugar, prova de vínculo |
| `anuncios` | lugar, posição, período, rótulo, aprovado_por |
| `auditoria` | quem mudou o quê e quando |

`anuncios` não tem ligação com o cálculo da nota. Um teste automático deve falhar se alguém criar essa ligação.

### A fórmula

**Nota = (10 × 7,0 + soma de peso × nota) ÷ (10 + soma dos pesos)**

- **Peso pelo tempo:** cai pela metade a cada 180 dias, ou seja, 0,5^(dias ÷ 180).
- **Visita confirmada:** vale 1. Sem confirmação vale 0,25, e todas as não confirmadas juntas não passam de 10% do peso das confirmadas.
- **Âncora (10 × 7,0):** impede que três amigos deem nota 10 a um bar. O 7,0 é suposição e deve virar a média real da categoria.
- **Amostra mínima:** a nota só aparece com 10 avaliadores confirmados, 5 deles nos últimos 180 dias. Antes disso, mostrar "Novo por aqui" ou "Faltam visitas recentes".
- **Uma avaliação por pessoa e lugar** conta de cada vez: a mais recente. Reputação só reduz peso em caso de abuso, sem segredo para o usuário.

### Exemplo calculado em código

Um bar era ótimo e piorou: 40 notas 9,0 de 540 dias atrás e 12 notas 5,5 de 30 dias atrás, todas confirmadas. Depois, chegam 20 notas 10 sem visita confirmada, de 5 dias atrás.

| Grupo | Peso de cada uma | Peso do grupo |
|---|---:|---:|
| 40 antigas, nota 9,0 | 0,125 | 5,00 |
| 12 recentes, nota 5,5 | 0,891 | 10,69 |
| 20 suspeitas, nota 10 | 0,245 | 4,90, limitado a 1,57 |

| Situação | Média comum | Nossa nota |
|---|---:|---:|
| Na época boa (só as 40) | 9,0 | 8,6 |
| Hoje, sem as suspeitas | 8,2 | **6,8** |
| Hoje, com as suspeitas | 8,7 | **7,0** |

A média comum ainda venderia o bar como ótimo, e a nossa mostra a queda. Os parâmetros (180 dias, 10, 0,25 e 10%) são escolhas iniciais, a calibrar no beta.

## 4. Segurança e confiança, por gravidade

| # | Risco | Medida concreta |
|---|---|---|
| 1 | **Violência ou perseguição** porque "quem vai" revela onde alguém estará | Público vê só faixas ("10+ pessoas"), nunca nomes. Nome e foto só dentro do rolê e após aceite. Nunca em tempo real; presença privada por padrão. Bloqueio esconde os dois lados. |
| 2 | **Assédio em encontro com desconhecido** | Primeiros encontros só em lugar público cadastrado; grupo de 4 ou mais; organizador com idade e telefone verificados. Botão "preciso de ajuda" com 190 e 180; compartilhar plano com pessoa de confiança. Denúncia grave suspende o acesso social na hora, até análise humana. |
| 3 | **Menor de idade** | Checagem confiável, não botão "tenho 18". Sem ela, nada de perfil social, grupo ou anúncio de bebida. Guardar só "18+: sim", sem documento. |
| 4 | **Exposição de orientação sexual, religião ou rotina** | O filtro descreve o **lugar**, nunca a pessoa. Não criar etiqueta como "usuário LGBTQIA+". Não vender nem entregar aos bares dados individuais. |
| 5 | **Vazamento ou invasão** | Regra de acesso por linha no banco; dupla verificação para administradores; mínimo de dados; cópia de segurança com restauração testada; teste externo antes do lançamento. |
| 6 | **Avaliação falsa ou brigada de concorrente** | Peso por visita, teto de 10%, barreira contra robôs. Pico anormal congela a nota até revisão. Funcionário e dono não avaliam o próprio lugar nem concorrentes. |
| 7 | **Perfil falso** | Telefone único, limite para conta nova e checagem extra para criar rolê. Selo só para o que foi de fato verificado. |
| 8 | **Difamação** | Pedir relato de experiência, não acusação de crime. Revisar antes de publicar texto com nome de pessoa ou acusação. Canal de notificação com protocolo e registro da decisão. |
| 9 | **Estabelecimento injustiçado** | Resposta pública gratuita, contestação com prazo e recurso. Pagante e não pagante têm o mesmo tratamento, e nunca se apaga crítica por ser negativa. |

**Prazos internos sugeridos:** risco físico ou menor de idade em até 1 hora no horário dos rolês; notificação de ilegalidade em 24 horas; demais em 72 horas. **Se não houver quem cumpra plantão, a função de grupos não abre.**

**Check-in:** QR no local mais localização consultada uma única vez no celular. Guardamos apenas "confirmado". Um QR impresso pode ser fotografado e a localização, falsificada; por isso há limite por noite e isso reduz, mas não elimina, a fraude.

O protocolo ["Não é Não" (Lei 14.786/2023)](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2023/lei/l14786.htm) obriga casas noturnas a proteger mulheres em risco. Mostrar quem aderiu é um filtro útil, mediante comprovação.

## 5. Lei

**⚖️ = validar com advogado antes de lançar.**

| Tema | O que foi encontrado | O que fazer |
|---|---|---|
| **LGPD** | [Vida sexual, saúde e religião são dados sensíveis, e a proteção alcança tratamento que os revele](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm). Há [entendimento de que isso inclui inferência](https://www.migalhas.com.br/depeso/341100/os-dados-pessoais-sensiveis-na-era-do-big-data): ida repetida a rolê LGBTQIA+ pode revelar orientação sexual. Multa de até 2% do faturamento; teto por infração não confirmado aqui. | Consentimento separado e revogável; localização opcional; apagar visitas antigas; relatório de impacto. ⚖️ base legal |
| **LGPD para empresa pequena** | Há regras mais leves, mas [tratamento de alto risco pode afastá-las](https://www.migalhas.com.br/depeso/362499/resolucao-cd-anpd-2-22-analise-baseada-em-risco-e-alcance-da-norma). Incidente relevante: [aviso em 3 dias úteis](https://www.gov.br/anpd/pt-br/canais_atendimento/agente-de-tratamento/comunicado-de-incidente-de-seguranca-cis). | Agir como se não houvesse alívio. ⚖️ |
| **Marco Civil e STF** | Em 26/06/2025 o STF [declarou o art. 19 parcialmente inconstitucional](https://noticias.stf.jus.br/postsnoticias/stf-define-parametros-para-responsabilizacao-de-plataformas-por-conteudos-de-terceiros/). Para ofensa à honra, o art. 19 (ordem judicial) segue valendo, sem impedir remoção por notificação. Em **anúncio pago**, presume-se que a plataforma sabia do ilícito. [A tese foi ajustada em 2026](https://conjur.com.br/2026-ago-24/stf-ajusta-tese-sobre-responsabilidade-das-plataformas-por-conteudo-de-terceiros/). | Revisar todo anúncio antes de publicar; canal de notificação. ⚖️ Havia [novo julgamento marcado para 16/12/2026](https://telesintese.com.br/stf-marca-para-16-de-dezembro-julgamento-sobre-responsabilidade-das-big-techs/): resultado não confirmado. Efeito do porte da empresa: não confirmado. |
| **ECA Digital (Lei 15.211/2025)** | [Em vigor desde 17/03/2026](https://www12.senado.leg.br/noticias/materias/2026/03/17/eca-digital-para-protecao-on-line-de-criancas-e-adolescentes-entra-em-vigor). O [Decreto 12.880/2026](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/d12880.htm) inclui bebida alcoólica entre os produtos proibidos a menores. Autodeclaração não basta para acesso ao que é proibido. [Adaptação até 17/03/2027 e fiscalização a partir de 18/03/2027](https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-publica-guia-sobre-mecanismos-de-afericao-de-idade-e-estende-prazo-para-plataformas-se-adaptarem-a-implantacao-dessas-solucoes). Multas citadas: [até 10% do faturamento, limitadas a R$ 50 milhões](https://legitimuz.com/eca-digital-multa/) (fonte secundária). | Guia público sem anúncio nem venda de bebida; área social e publicidade de bebida só com idade verificada. ⚖️ Um guia de bares que não vende bebida precisa verificar idade de todos? Não encontrei resposta oficial. |
| **Publicidade (CDC e CONAR)** | [Art. 36 do CDC](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm): o consumidor deve identificar o anúncio "fácil e imediatamente". O [guia do CONAR de 2026](https://www.migalhas.com.br/depeso/456124/guia-conar-2026-o-que-todo-influenciador-precisa-saber-agora) pede identificação sempre visível para influenciadores. | Rótulo "Patrocinado" junto ao nome e em cada resultado. Convite ou brinde também é informado. |
| **Bebida alcoólica** | O CONAR tem [anexos próprios, um para destilados e outro para cerveja e vinho](https://www.icict.fiocruz.br/sites/www.icict.fiocruz.br/files/Cod%20Bras%20de%20Autorregulamentacao%20Publica_Conar.pdf), e veda estímulo ao consumo irresponsável. A Lei 9.294/1996 [só alcança bebidas acima de 13 graus](https://www.migalhas.com.br/coluna/migalhas-de-responsabilidade-civil/327626/a-regulamentacao-da-publicidade-das-bebidas-alcoolicas-e-a-protecao-do-adolescente-no-instagram-e-facebook). Texto vigente em 2026 não confirmado. | Vender destaque do **lugar**, não da bebida. Sem "open bar", desafio de consumo ou prêmio por beber. ⚖️ |

Contratar advogado também para termos de uso, política de privacidade, contrato com bares e responsabilidade por encontros marcados na plataforma.

## 6. Plano em fases

**Todos os prazos são estimativas**, para uma pessoa programando em tempo integral e um sócio cuidando dos lugares. As metas também são propostas, não dados de mercado.

| Fase | Entra | Fica fora | Passa quando |
|---|---|---|---|
| **0. Validação** (2 a 3 semanas) | Protótipo, 20 conversas com frequentadores e 15 com donos, consulta jurídica, cotação de checagem de idade | Código definitivo | 5 donos aceitam piloto por escrito; dúvida sobre idade respondida |
| **1. MVP** (6 a 10 semanas) | 3 bairros, 150 lugares conferidos, filtros, página por lugar, avaliação com QR, denúncia, resposta do dono, rótulo de patrocinado | "Quem vai", grupos, conversa, app, pagamento automático | 300 avaliações confirmadas; 30 lugares com nota; 25% voltam em 30 dias; nenhuma falha grave aberta |
| **2. Beta social** (8 a 12 semanas) | Contagem por faixas, grupos por convite com idade verificada, bloqueio, plantão, cobrança dos primeiros bares | Grupos abertos a todos, conversa privada, localização em tempo real | 50 rolês realizados; toda denúncia grave dentro do prazo; 10 bares pagantes; teste de segurança corrigido |
| **3. Lançamento em SP** (6 a 8 semanas) | Mais bairros, grupos abertos com limites, painel e cobrança automática | Outras cidades, venda de bebida, namoro | 10 mil usuários/mês; 30% voltam; receita paga servidores e moderação |
| **4. App Expo** (8 a 12 semanas) | iPhone e Android com notificações e check-in melhor | Apps nativos separados | Só começa se a fase 3 bater as metas |

Do início ao fim da fase 3 são cerca de **5 a 8 meses**, por estimativa. A ordem é deliberada: primeiro a confiança nas notas, depois juntar desconhecidos.

**Decisões que faltam aos sócios:** quem faz o plantão de moderação, quanto reservar para advogado e checagem de idade, e quais são os 3 bairros iniciais.
