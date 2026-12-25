'use strict';
const { h, cru } = require('./html');
const { diaPorExtenso, horaSP, horaCurta } = require('./regras');

const V = cru('<svg viewBox="0 0 30 30" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13 12 26 29 1"/></svg>');
const logo = h`<span class="logo" role="img" aria-label="Vingou">${V}<span aria-hidden="true">in<b>GO</b>u</span></span>`;
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const maiuscula = (s) => s[0].toUpperCase() + s.slice(1);
const etiqueta = (casa) => casa.ficticia ? h`<span class="tag">Casa fictícia</span>` : '';

function pagina({ titulo, corpo, versao, classe = '', topo = logo, rodape = true, js = false, og = false, extra = '' }) {
  return '<!doctype html>' + h`<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="color-scheme" content="light dark">
<title>${titulo} · Vingou</title>${og && h`<meta property="og:title" content="${titulo}"><meta property="og:description" content="Um toque, sem conta.">`}
<link rel="icon" href="/e/icone.svg" type="image/svg+xml"><link rel="stylesheet" href="/e/estilo.css?${versao}">
${js && h`<script src="/e/tela.js?${versao}" defer></script>`}${extra}</head>
<body class="${classe}"><header class="topo"><div>${topo}</div></header><main>${corpo}</main>
${rodape && h`<footer><a href="/privacidade">Privacidade</a></footer>`}</body></html>`.toString();
}

const oculto = (t) => h`<input type="hidden" name="csrf" value="${t}">`;
const alerta = (m) => m ? h`<p class="erro" role="alert">${m}</p>` : '';
const aviso = (m) => m ? h`<p class="ok" role="status">${m}</p>` : '';

// ---------- votação ----------
const criarVotacao = ({ csrf, erro, lugares = [], dia, min, max }) => ({
  titulo: 'Qual vai ser o rolê?',
  corpo: h`<h1>Qual vai ser o rolê?</h1><p>Ponha as opções. A turma vota pelo link.</p>${alerta(erro)}
<form method="post" action="/votacao" class="pilha">${oculto(csrf)}
<fieldset><legend>Lugares</legend>${[0, 1, 2].map((i) => h`<label class="sr" for="l${i}">Lugar ${i + 1}</label>
<input id="l${i}" name="lugar" maxlength="60" autocomplete="off" placeholder="${['Primeiro', 'Segundo', 'Terceiro, se tiver'][i]}" value="${lugares[i]}" ${i < 2 && cru('required')}>`)}</fieldset>
<div><label for="dia">Dia</label><input id="dia" type="date" name="dia" value="${dia}" min="${min}" max="${max}" required></div>
<button class="bt v">Criar votação</button></form>`,
});

function votacao({ v, lugares, contagem, meu, aberta, organizador, linkVotar, linkOrganizador, csrf, msg }) {
  const total = contagem.reduce((a, b) => a + b, 0);
  const maior = Math.max(...contagem);
  const lideres = lugares.filter((_, i) => contagem[i] === maior);
  const resultado = !total ? 'Encerrada sem votos' : lideres.length > 1 ? `Empate: ${lideres.join(' e ')}` : `Deu ${lideres[0]}`;
  const linha = (l, i) => h`<span class="n">${l}</span><span class="c">${contagem[i]}<span class="sr"> ${contagem[i] === 1 ? 'voto' : 'votos'}</span></span>
<progress max="${total || 1}" value="${contagem[i]}" aria-hidden="true"></progress>${meu === i && h`<span class="meu">Seu voto</span>`}`;
  return {
    titulo: aberta ? 'Vote no rolê' : 'Votação encerrada', og: true, js: true,
    corpo: h`<div class="cab"><h1>${aberta ? 'Onde vai ser?' : resultado}</h1><p>${maiuscula(diaPorExtenso(v.dia))}</p></div>${aviso(msg)}
${aberta ? h`<form method="post" action="/v/${v.id}/voto" class="opcoes">${oculto(csrf)}
${lugares.map((l, i) => h`<button name="opcao" value="${i}" aria-pressed="${meu === i ? 'true' : 'false'}">${linha(l, i)}</button>`)}</form>
<p class="peq">${total ? (meu === null ? `${plural(total, 'voto', 'votos')}. Toque para votar.` : `${plural(total, 'voto', 'votos')}. Toque em outro para trocar.`) : 'Ninguém votou ainda. Toque para votar.'}</p>`
  : h`<ul class="opcoes">${lugares.map((l, i) => h`<li>${linha(l, i)}</li>`)}</ul><a class="bt" href="/">Criar outra votação</a>`}
${aberta && organizador && h`<section class="pilha"><div><label for="lk">Link para a turma</label><input id="lk" class="link" readonly value="${linkVotar}"></div>
<button type="button" class="bt v" data-enviar="${linkVotar}" hidden>Enviar o link</button></section>`}
${organizador && h`<details><summary>Você organiza</summary><div class="pilha">
<div><label for="lo">Seu link secreto</label><input id="lo" class="link" readonly value="${linkOrganizador}"><p class="peq">Guarde. Quem tem este link encerra a votação.</p></div>
${aberta && h`<form method="post" action="/v/${v.id}/encerrar">${oculto(csrf)}<button class="bt">Encerrar votação</button></form>`}
<form method="post" action="/v/${v.id}/apagar">${oculto(csrf)}<button class="lk">Apagar votação e votos</button></form></div></details>`}`,
  };
}

// ---------- casa ----------
const telaCasa = ({ casa, estado, promessa }) => ({
  titulo: casa.nome, classe: 'tablet', js: true, rodape: false, topo: h`${logo}<span class="casa">${casa.nome} ${etiqueta(casa)}</span>`,
  extra: h`<noscript><meta http-equiv="refresh" content="10"></noscript>`,
  corpo: h`<div id="codigo" data-estado="${estado.estado}"><div class="qr"><svg viewBox="0 0 ${estado.lado || 1} ${estado.lado || 1}" role="img" aria-label="Código para responder no celular" shape-rendering="crispEdges"><path d="${estado.d}"/></svg></div></div>
<div class="lado"><h1 id="chamada">${estado.titulo}</h1><p id="texto">${estado.texto}</p><p class="prom" id="promessa">${promessa}</p></div>`,
});

const idade = ({ casa, csrf }) => ({
  titulo: casa.nome,
  corpo: h`<div class="cab"><h1>${casa.nome}</h1>${etiqueta(casa)}</div><h2>Você tem 18 anos ou mais?</h2>
<form method="post" action="/casa/${casa.id}/idade" class="pilha">${oculto(csrf)}<button class="bt v" name="maior" value="sim">Tenho 18 ou mais</button><button class="bt" name="maior" value="nao">Não tenho</button></form>`,
});

const cumpriu = ({ casa, promessa, lida, csrf, erro, comentario, escolha }) => ({
  titulo: 'Cumpriu?',
  corpo: h`<div class="cab"><p>${casa.nome} prometeu para esta noite: ${etiqueta(casa)}</p><p class="prom">${promessa.texto}, ${horaCurta(promessa.hora)}</p></div>${alerta(erro)}
<form method="post" action="/casa/${casa.id}/resposta" class="pilha">${oculto(csrf)}<input type="hidden" name="promessa" value="${lida}">
<fieldset class="duas"><legend><h1>Cumpriu?</h1></legend><label><input type="radio" name="cumpriu" value="sim" required ${escolha === 'sim' && cru('checked')}><span>Cumpriu</span></label><label><input type="radio" name="cumpriu" value="nao" ${escolha === 'nao' && cru('checked')}><span>Não cumpriu</span></label></fieldset>
<div><label for="com">Comentário <span class="op">opcional</span></label><textarea id="com" name="comentario" rows="2" maxlength="280" aria-describedby="dica">${comentario}</textarea><p class="peq" id="dica">Só os sócios da Vingou leem. Não cite nomes.</p></div>
<button class="bt v">Enviar resposta</button></form><p class="peq">Trabalha na casa? Não responda.</p>${ajuda(casa)}`,
});
const ajuda = (casa) => h`<a class="lk" href="/relato/${casa.id}">Relatar algo grave de segurança</a>`;

const relato = ({ casa, csrf, erro, texto, contato }) => ({
  titulo: 'Relato de segurança',
  corpo: h`<h1>Relato de segurança</h1><p><strong>Perigo agora? Ligue <a href="tel:190">190</a>.</strong> Violência contra a mulher: <a href="tel:180">180</a>.</p>${alerta(erro)}
<p>Sobre ${casa.nome}. Só quem cuida dos relatos na Vingou lê; a casa não vê. Não há resposta na hora.</p>
<form method="post" action="/relato/${casa.id}" class="pilha">${oculto(csrf)}
<div><label for="tx">O que aconteceu?</label><textarea id="tx" name="texto" rows="5" maxlength="1000" required>${texto}</textarea></div>
<div><label for="ct">Seu contato <span class="op">opcional</span></label><input id="ct" name="contato" maxlength="100" autocomplete="off" value="${contato}"></div>
<button class="bt v">Enviar relato</button></form>`,
});

const recado = ({ titulo, texto, acao, extra = '' }) => ({
  titulo, corpo: h`<h1>${titulo}</h1><p>${texto}</p>${extra}${acao && h`<a class="bt" href="${acao[0]}">${acao[1]}</a>`}`,
});

const privacidade = ({ cfg }) => ({
  titulo: 'Privacidade',
  corpo: h`<h1>Privacidade</h1><ul class="txt">
<li><strong>Votação:</strong> guardamos os lugares, o dia e um voto por navegador. Sai 7 dias depois do dia escolhido.</li>
<li><strong>Cumpriu?:</strong> guardamos a resposta, a hora e o comentário por ${cfg.reterRespostasDias} dias. A marca do navegador sai em até 2 dias. A casa não vê comentários.</li>
<li><strong>Relato de segurança:</strong> fica ${cfg.reterRelatosDias} dias. Só abre com senha própria. Quem vende planos às casas não recebe essa senha.</li>
<li><strong>Cópias de segurança:</strong> ficam até 30 dias. O que foi apagado pode continuar nelas até lá.</li>
<li><strong>Cookies:</strong> só os que fazem o voto e a resposta funcionarem. Sem anúncio nem rastreador.</li>
<li><strong>Endereço de internet:</strong> usado na memória para conter abuso. Não vai para o banco.</li></ul>
<p>Para pedir acesso ou apagar: <a href="mailto:${cfg.contato}">${cfg.contato}</a>. Diga a casa e o horário; não guardamos seu nome.</p>`,
});

// ---------- painel ----------
const topoPainel = h`<a href="/painel" class="logo-a">${logo}</a>`;
const entrar = ({ area, titulo, csrf, erro }) => ({
  titulo, corpo: h`<h1>${titulo}</h1>${alerta(erro)}<form method="post" action="/${area}/entrar" class="pilha">${oculto(csrf)}
<div><label for="s">Senha</label><input id="s" type="password" name="senha" autocomplete="current-password" maxlength="200" required></div><button class="bt v">Entrar</button></form>`,
});

// Situação da noite, na ordem dos números do banco.
const SITUACAO = ['Normal', 'Conferir', 'Liberada', 'Descartada'];

const painel = ({ casas, relatoNovo, totais, csrf, erro, msg, form = {}, limitePadrao, noite }) => ({
  titulo: 'Painel', topo: h`${topoPainel}<form method="post" action="/painel/sair">${oculto(csrf)}<button class="lk">Sair</button></form>`, rodape: false,
  corpo: h`${aviso(msg)}${alerta(erro)}${relatoNovo && h`<a class="bt v" href="/relatos">Há relato de segurança novo</a>`}
<h1>Casas</h1><p class="peq">Noite de ${diaPorExtenso(noite)}</p>
${casas.length ? h`<ul class="lista">${casas.map((c) => h`<li><a href="/painel/casa/${c.id}"><strong>${c.nome}</strong> ${etiqueta(c)}${c.conferir > 0 && h` <span class="tag at">Conferir</span>`}
<span>${!c.promessa ? 'Sem promessa hoje' : !c.link_ativo ? 'Sem link ativo' : `Hoje: ${plural(c.sim + c.nao, 'resposta', 'respostas')}`}</span></a></li>`)}</ul>` : h`<p>Nenhuma casa ainda. Cadastre a primeira abaixo.</p>`}
<details ${(form.limite || !casas.length) && cru('open')}><summary>Cadastrar casa</summary><form method="post" action="/painel/casas" class="pilha">${oculto(csrf)}
<div><label for="n">Nome</label><input id="n" name="nome" maxlength="60" required value="${form.nome}"></div>
<div><label for="li">Respostas por noite, no máximo</label><input id="li" name="limite" type="number" min="1" max="5000" required value="${form.limite || limitePadrao}"></div>
<button class="bt v">Cadastrar</button></form></details>
<h2>Votações</h2><p>${plural(totais.votacoes || 0, 'criada', 'criadas')}, ${plural(totais.votos || 0, 'voto', 'votos')}.</p>
<h2>Dados</h2><a class="bt" href="/painel/respostas.csv">Baixar respostas (CSV)</a><p class="peq">Traz comentários. Não envie à casa.</p>
<a class="lk" href="/relatos">Relatos de segurança</a>
<details><summary>Apagar uma votação</summary><form method="post" action="/painel/votacao/apagar" class="pilha">${oculto(csrf)}<div><label for="vt">Link ou código</label><input id="vt" name="votacao" maxlength="200" required></div><button class="bt">Apagar votação</button></form></details>
<details><summary>Apagar tudo</summary><form method="post" action="/painel/apagar-tudo" class="pilha">${oculto(csrf)}<div><label for="ap">Escreva APAGAR. Não dá para desfazer. Relatos se apagam na área deles.</label><input id="ap" name="confirma" autocomplete="off" required></div><button class="bt">Apagar todos os dados</button></form></details>`,
});

const painelCasa = ({ casa, cfg, promessas, respostas, link, csrf, erro, msg, noite, hoje, form = {} }) => ({
  titulo: casa.nome, topo: topoPainel, rodape: false, js: true,
  corpo: h`<a class="lk" href="/painel">Todas as casas</a><div class="cab"><h1>${casa.nome}</h1>${etiqueta(casa)}</div>${aviso(msg)}${alerta(erro)}
<h2>Promessa da noite</h2><form method="post" action="/painel/casa/${casa.id}/promessa" class="pilha">${oculto(csrf)}
<div><label for="no">Noite</label><input id="no" type="date" name="noite" min="${noite}" required value="${form.noite || hoje}"></div>
<div><label for="te">O que a casa promete</label><input id="te" name="texto" maxlength="120" required placeholder="Ex.: roda de samba" value="${form.texto}"></div>
<div><label for="hr">A partir de que horas</label><input id="hr" type="time" name="hora" required value="${form.hora}" aria-describedby="dh"><p class="peq" id="dh">Madrugada conta na mesma noite. Ninguém responde antes.</p></div>
<button class="bt v">Salvar promessa</button><p class="peq">Trava depois da primeira resposta.</p></form>
<h2>Link do código</h2>${link ? h`<div><label for="lk">Abra no aparelho da casa</label><input id="lk" class="link" readonly value="${link}"></div><button type="button" class="bt" data-enviar="${link}" hidden>Enviar o link</button>
<form method="post" action="/painel/casa/${casa.id}/link" class="dupla">${oculto(csrf)}<button class="bt" name="acao" value="gerar">Trocar</button><button class="bt" name="acao" value="revogar">Revogar</button></form><p class="peq">Trocar ou revogar derruba o link atual na hora.</p>`
  : h`<p>Nenhum link ativo.</p><form method="post" action="/painel/casa/${casa.id}/link">${oculto(csrf)}<button class="bt" name="acao" value="gerar">Gerar link</button></form>`}
<h2>Noites</h2>${promessas.some((p) => p.conferir === 1) && h`<p class="peq">Conferir: um código chegou a ${cfg.tetoCodigo} respostas, ou passaram de ${cfg.pico10min} em 10 minutos. Não divulgue antes de olhar.</p>`}${promessas.length ? h`<ul class="lista">${promessas.map((p) => h`<li><strong>${maiuscula(diaPorExtenso(p.noite))}</strong>${p.conferir > 0 && h` <em class="tag ${p.conferir === 1 && 'at'}">${SITUACAO[p.conferir]}</em>`}<span>${p.texto}, ${horaCurta(p.hora)}</span><span>${p.sim + p.nao ? `${p.sim} cumpriu, ${p.nao} não cumpriu` : 'Sem respostas'}</span>${p.conferir > 0 && h`<div class="dupla">${[['liberar', 'Liberar', 2], ['descartar', 'Descartar', 3]].map(([a, r, n]) => p.conferir !== n && h`<form method="post" action="/painel/casa/${casa.id}/noite/${p.noite}/${a}">${oculto(csrf)}<button class="bt">${r}<span class="sr"> ${diaPorExtenso(p.noite)}</span></button></form>`)}</div>`}</li>`)}</ul>` : h`<p>Nenhuma promessa ainda.</p>`}
${respostas.length > 0 && h`<h2>Últimas respostas</h2><ul class="lista">${respostas.map((r) => h`<li><strong>${r.cumpriu ? 'Cumpriu' : 'Não cumpriu'}</strong><span>${horaSP(r.criada_em)}</span>${r.comentario && h`<q>${r.comentario}</q>`}
<form method="post" action="/painel/resposta/${r.id}/apagar">${oculto(csrf)}<button class="lk">Apagar resposta<span class="sr"> de ${horaSP(r.criada_em)}</span></button></form></li>`)}</ul>`}
<details><summary>Limite e exclusão</summary><form method="post" action="/painel/casa/${casa.id}/limite" class="pilha">${oculto(csrf)}<div><label for="li">Respostas por noite, no máximo</label><input id="li" name="limite" type="number" min="1" max="5000" required value="${casa.limite}"></div><button class="bt">Salvar limite</button></form>
<form method="post" action="/painel/casa/${casa.id}/apagar" class="pilha">${oculto(csrf)}<div><label for="ap">Para apagar a casa e as respostas, escreva APAGAR.</label><input id="ap" name="confirma" autocomplete="off" required></div><button class="bt">Apagar casa</button></form></details>`,
});

const relatos = ({ lista, csrf, msg }) => ({
  titulo: 'Relatos', topo: h`${logo}<form method="post" action="/relatos/sair">${oculto(csrf)}<button class="lk">Sair</button></form>`, rodape: false,
  corpo: h`<h1>Relatos de segurança</h1>${aviso(msg)}<p class="peq">Sigiloso. Não encaminhe à casa.</p>
${lista.length ? h`<ul class="lista">${lista.map((r) => h`<li><strong>${r.casa_nome}</strong><span>${horaSP(r.criado_em)}, ${r.com_codigo ? 'leu o código na casa' : 'sem leitura do código'}</span><q>${r.texto}</q>${r.contato && h`<span>Contato: ${r.contato}</span>`}
<form method="post" action="/relatos/${r.id}/apagar">${oculto(csrf)}<button class="lk">Apagar relato<span class="sr"> de ${horaSP(r.criado_em)}</span></button></form></li>`)}</ul>` : h`<p>Nenhum relato.</p>`}`,
});

module.exports = { pagina, criarVotacao, votacao, telaCasa, idade, cumpriu, relato, recado, ajuda, privacidade, SITUACAO, entrar, painel, painelCasa, relatos };
