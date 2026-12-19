# claude-skills-site-design

Skills do Claude Code para criar, escrever e revisar sites. Ficam em `.claude/skills/`, então
carregam sozinhas em qualquer sessão do Claude Code aberta com este repositório.

| Skill | Para que serve | Origem (licença) |
|---|---|---|
| `design-taste-frontend` | Direção de arte para sites, landing pages, portfólios e dashboards, sem cara de "feito por IA". Traz scripts em Node 22+ e uma checagem no navegador. | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) @ `bada7b7` (MIT) |
| `taste-copywriting` | Textos de site e interface em linguagem simples. | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) @ `bada7b7` (MIT) |
| `web-design-guidelines` | Revisa o código de um site contra regras de interface e acessibilidade. | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) @ `18e8440` (MIT) |
| `awesome-design-md` | 134 arquivos DESIGN.md com o design system de marcas conhecidas, para usar como ponto de partida. | [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md) @ `f263c87` (MIT) |
| `playwright-cli` | Controla o navegador por comandos: abrir páginas, clicar, tirar prints, testar. | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) @ `d699ce8` (Apache-2.0) |

O SKILL.md de `awesome-design-md` foi escrito para este repositório. As outras skills estão como
no original, com a licença de cada uma em `LICENSE-upstream`.

## Como usar

1. Abra uma sessão do Claude Code com este repositório. As skills carregam sozinhas.
2. Peça o que precisa, por exemplo "faça uma landing page da academia", ou chame a skill pelo nome:
   `/design-taste-frontend`, `/web-design-guidelines`, `/awesome-design-md`...
3. A skill `playwright-cli` precisa do comando instalado:

   ```bash
   npm install -g @playwright/cli@0.1.27
   ```

## Observação

A `design-taste-frontend` traz um verificador que roda no fim de cada resposta do Claude
(`scripts/gate.mjs`). Ele só age quando há um site feito por ela para conferir.
