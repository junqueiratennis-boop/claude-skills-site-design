# Vingou: piloto

Três funções: votação da turma, código da casa e "Cumpriu?". Painel em `/painel`; relatos em `/relatos`, com outra senha.

## Rodar (Node 22)

```
npm ci
npm run exemplo    # opcional: casas fictícias
npm start          # http://localhost:3000, mostra as senhas de teste
npm test
npm run test:tela  # exige Playwright global
```

Usa o SQLite do próprio Node, ainda experimental: não troque a versão sem rodar os testes. Única dependência: desenho do QR.

## Variáveis em produção

| Nome | Valor |
|---|---|
| `NODE_ENV` | `production` |
| `URL_PUBLICA` | `https://seu-dominio` |
| `SEGREDO` | `openssl rand -base64 48`. Trocar derruba todos os links |
| `SENHA_PAINEL` | 14 caracteres ou mais |
| `SENHA_RELATOS` | igual, mas outra. Quem vende plano não recebe |
| `CONTATO` | e-mail de privacidade |
| `BANCO` | `/dados/piloto.db` (já no Dockerfile) |
| `PROXIES` | proxies na frente, quase sempre `1` |

Opcionais: `QR_JANELA_S` (30), `TETO_CODIGO` (10 respostas por código), `PICO_10MIN` (60), `LIMITE_NOITE` (400, casa nova), `RETER_RESPOSTAS_DIAS` (90), `RETER_RELATOS_DIAS` (180).

## Publicar

1. Hospede o `Dockerfile` com **uma** instância e HTTPS.
2. Monte um volume em `/dados`, gravável pelo usuário 1000.
3. Ponha os segredos no cofre da hospedagem.
4. Desligue ou encurte os registros de acesso: eles guardam IP e links secretos.
5. Teste `/saude`, um voto e um QR.

## Cópia de segurança

Todo dia: `npm run copia -- /dados/copia-AAAA-MM-DD.db`. Leve para fora, criptografada. Apague em 30 dias: guarda o que já foi apagado.

Voltar: com o servidor parado, `npm run restaurar -- /caminho/copia.db`. Ele revoga todos os links de casa; gere novos no painel. **Apague de novo o que foi apagado depois da cópia.** Apague também o banco anterior, que fica ao lado como `.antes-DATA`.

## O que não garante

- O QR prova que alguém esteve perto do código, não que são pessoas diferentes.
- QR filmado e repassado vale de 30 a 60 segundos. Um script grava até 10 respostas por código; quem acompanha a tela, até 20 por minuto.
- Noite "Conferir" teve um código no teto ou mais de 60 respostas em 10 minutos. Fraude lenta não dispara o alerta.
- Outro navegador vota e responde de novo.
- "Tenho 18" é declaração, não verificação.
- Relato novo só aparece para quem abre o painel.
- Não há registro de quem fez o quê.

## Sócios decidem

1. Hospedagem, domínio e e-mail de contato.
2. Quem recebe `SENHA_RELATOS`, lê a cada noite e em quanto tempo.
3. Quem confere as noites marcadas.
4. Prazos de 90 e 180 dias e texto de privacidade, com advogado.
5. Se a declaração de 18+ basta, com advogado.
6. Limite de respostas de cada casa.
