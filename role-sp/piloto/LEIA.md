# Vingou: piloto

Três funções: votação da turma, código da casa e "Cumpriu?". Painel em `/painel`.

## Rodar (Node 22)

```
npm ci
npm run exemplo    # opcional: casas fictícias
npm start          # http://localhost:3000, senha: senha-de-teste
npm test
npm run test:tela  # exige Playwright global
```

Usa o SQLite do próprio Node: um arquivo, nada para compilar. Ele ainda é experimental; não troque a versão do Node sem rodar os testes. Única dependência: desenho do QR.

## Variáveis em produção

Faltou uma, o servidor não inicia.

| Nome | Valor |
|---|---|
| `NODE_ENV` | `production` |
| `URL_PUBLICA` | `https://seu-dominio` |
| `SEGREDO` | `openssl rand -base64 48`. Trocar derruba todos os links |
| `SENHA_PAINEL` | 14 caracteres ou mais |
| `CONTATO` | e-mail de privacidade |
| `BANCO` | `/dados/piloto.db` (já no Dockerfile) |
| `PROXIES` | proxies na frente, quase sempre `1` |

Opcionais: `QR_JANELA_S` (30), `LIMITE_NOITE` (200, padrão de casa nova), `RETER_RESPOSTAS_DIAS` (90), `RETER_RELATOS_DIAS` (180).

## Publicar

1. Hospede o `Dockerfile` com **uma** instância e HTTPS.
2. Monte um volume em `/dados`, gravável pelo usuário 1000.
3. Ponha os segredos no cofre da hospedagem.
4. Desligue ou encurte os registros de acesso: eles guardam IP e links secretos.
5. Teste `/saude`, um voto e um QR.

## Cópia de segurança

Todo dia: `npm run copia -- /dados/copia-AAAA-MM-DD.db`. Leve para fora do servidor, criptografada. Apague em 30 dias: a cópia guarda o que já foi apagado.

Voltar: pare o servidor, apague `piloto.db-wal` e `piloto.db-shm`, troque `piloto.db` pela cópia e ligue. Depois, no painel, **troque ou revogue o link de cada casa** (link revogado após a cópia volta a valer) e apague de novo o que foi apagado desde então.

## O que não garante

- QR filmado e repassado vale de 30 a 60 segundos. Quem abrir nesse tempo responde de longe.
- Outro navegador ou aba anônima vota e responde de novo. O limite por noite só reduz o estrago.
- "Tenho 18" é declaração, não verificação.
- Ninguém recebe aviso de relato: é preciso abrir o painel.
- A senha é uma só. Não há registro de quem fez o quê.

## Sócios decidem

1. Hospedagem, domínio e e-mail de contato.
2. Quem lê relatos em cada noite, e em quanto tempo.
3. Se quem vende plano terá a senha: ela mostra os relatos.
4. Prazos de 90 e 180 dias e texto de privacidade, com advogado.
5. Se a declaração de 18+ basta, com advogado.
6. Limite de respostas de cada casa.
