# Proposta de redesign: página inicial Lumilux

Abra `index.html` no navegador. A página roda sem servidor e sem internet, exceto os links para o site atual e para o WhatsApp.

É uma proposta, não o site oficial. Todos os textos, produtos, marcas, contatos e condições foram tirados de www.lumilux.com.br em dezembro de 2026. Nada foi inventado: não há prazos de resposta, números de clientes nem selos que o site atual não mostre.

## O que encontrei no site atual

1. **Não fica claro como comprar.** O site é de orçamento ("Incluir no Orçamento", "Meu Orçamento"), mas a página inicial não explica isso em lugar nenhum.
2. **Menu organizado por marca.** Cada categoria abre uma lista de marcas (24 só em Instalação Elétrica). Quem procura um disjuntor precisa saber o fabricante antes.
3. **Página inicial com mais de 60 produtos** de nomes longos, sem critério visível: 15 lâmpadas infravermelhas Visolight seguidas, licenças de software Siemens (PCS 7, Powermanager, SINEC) e postes. Nenhum título explica por que estão ali.
4. **Carrossel de 5 banners** no topo, mais 3 banners fixos. A mensagem principal depende de imagem.
5. **Restos de configuração aparecendo no código:** um banner com texto alternativo "[Não excluir nem alterar este banner!!]", o marcador `--PRODUTO_NOME--` no orçamento e vários links para endereços `/none`, `/none-`, `/none--`… que não levam a nada.
6. **Rodapé com dois anos de copyright diferentes** (2025 e 2026).
7. **O texto "Quem somos" fica escondido no fim da página**, depois dos avisos legais. É lá que está a informação mais forte: mais de 350 mil itens.
8. **A busca não sugere o que digitar**, embora os nomes dos produtos tragam o código do fabricante, que é como o comprador industrial costuma procurar.

## O que a proposta muda

| Seção | Pergunta que responde |
|---|---|
| Abertura | O que é e o que fazer agora: 350 mil itens, um orçamento, busca por código já na primeira tela. |
| Você monta a lista | Como funciona o orçamento, com um exemplo de lista. |
| Código do fabricante | Por que a busca por código funciona. |
| Produtos por categoria | O que tem em cada categoria. Dá para incluir itens no orçamento ali mesmo. |
| Pagamento | Quanto custa pagar no PIX (5% de desconto) e no cartão (12x sem juros), num exemplo de R$ 10.000. |
| Preço e estoque | O limite: valores podem mudar e vale o do carrinho (aviso que já existe no site). |
| 54 marcas | Quais marcas, agrupadas por categoria, numa lista fácil de ler. |
| Fale com a equipe | A lista montada pelo visitante vai pronta para o WhatsApp ou e-mail, com quantidades. |

Visual: a cor roxa da marca (#2B1946) continua como cor principal. Entra um âmbar, a cor do cobre e da luz. O desenho do topo é um cabo de controle de 5 vias com a ponta descascada, como o Induscabos 5 × 4 mm² do catálogo. A camada âmbar se encaixa na roxa quando a página abre, como uma impressão em duas cores. Fonte: Familjen Grotesk (licença SIL OFL, arquivo `OFL.txt`).

## Limites desta proposta

- As fotos dos produtos não foram usadas, porque são da loja e dos fabricantes.
- A lista de orçamento fica guardada só no navegador do visitante. No site real, ela passaria a usar o orçamento da Loja Integrada.
- As categorias apontam para os endereços `/categoria/<id>.html` que aparecem no menu do site atual. Não conferi se todos abrem.
- Conferi o layout em 320, 390, 768, 1024 e 1440 px e com movimento reduzido, e testei incluir, mudar quantidade e remover itens. Não testei com leitor de tela nem só com teclado.
