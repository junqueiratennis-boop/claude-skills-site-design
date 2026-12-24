'use strict';
// Lê o ambiente uma vez. Em produção, falta de segredo impede o início.

function inteiro(env, nome, padrao, min, max) {
  const cru = env[nome];
  if (cru === undefined || cru === '') return padrao;
  const n = Number(cru);
  if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${nome} deve ser um inteiro de ${min} a ${max}.`);
  return n;
}

const SEGREDO_TESTE = 'so-para-desenvolvimento-nao-usar-em-producao', SENHA_TESTE = 'senha-de-teste', RELATOS_TESTE = 'relatos-de-teste';

function lerConfig(env = process.env) {
  // Endereço https é público: exige os segredos mesmo se alguém esquecer NODE_ENV.
  const producao = env.NODE_ENV === 'production' || /^https:/i.test(env.URL_PUBLICA || '');
  const erros = [];
  const porta = inteiro(env, 'PORT', 3000, 1, 65535);
  const url = (env.URL_PUBLICA || (producao ? '' : `http://localhost:${porta}`)).replace(/\/+$/, '');
  const segredo = env.SEGREDO || (producao ? '' : SEGREDO_TESTE);
  const senha = env.SENHA_PAINEL || (producao ? '' : SENHA_TESTE);
  const senhaRelatos = env.SENHA_RELATOS || (producao ? '' : RELATOS_TESTE);
  const contato = env.CONTATO || (producao ? '' : 'contato@exemplo.invalid');

  if (producao) {
    if (segredo.length < 32 || new Set(segredo).size < 10) erros.push('SEGREDO: use 32 caracteres ou mais, sorteados (openssl rand -base64 48).');
    if (senha.length < 14 || new Set(senha).size < 6) erros.push('SENHA_PAINEL: use 14 caracteres ou mais.');
    if (segredo === SEGREDO_TESTE) erros.push('SEGREDO: o de teste é público. Sorteie outro.');
    if (senha === SENHA_TESTE) erros.push('SENHA_PAINEL: a de teste é pública. Escolha outra.');
    if (segredo && segredo === senha) erros.push('SEGREDO e SENHA_PAINEL precisam ser diferentes.');
    if (senhaRelatos.length < 14 || new Set(senhaRelatos).size < 6 || senhaRelatos === RELATOS_TESTE) erros.push('SENHA_RELATOS: use 14 caracteres ou mais.');
    if (senhaRelatos && [senha, segredo].includes(senhaRelatos)) erros.push('SENHA_RELATOS: precisa ser diferente das outras.');
    if (!url.startsWith('https://')) erros.push('URL_PUBLICA: informe o endereço com https://.');
    if (!contato) erros.push('CONTATO: informe um e-mail para pedidos de privacidade.');
    if (!env.BANCO) erros.push('BANCO: informe o caminho do arquivo, dentro do volume.');
    if (!env.PROXIES) erros.push('PROXIES: informe quantos proxies ficam na frente (1 na maioria das hospedagens, 0 se nenhum).');
  }
  try {
    if (url && new URL(url).origin !== url) erros.push('URL_PUBLICA: use só o domínio, sem caminho.');
  } catch { erros.push('URL_PUBLICA: endereço inválido.'); }
  if (erros.length) throw new Error('Configuração incompleta:\n- ' + erros.join('\n- '));

  return {
    producao, porta, url, segredo, senha, senhaRelatos, contato,
    banco: env.BANCO || 'dados/piloto.db',
    proxies: inteiro(env, 'PROXIES', 0, 0, 5),
    janelaS: inteiro(env, 'QR_JANELA_S', 30, 10, 120),
    limiteNoite: inteiro(env, 'LIMITE_NOITE', 400, 1, 5000),
    tetoCodigo: inteiro(env, 'TETO_CODIGO', 10, 1, 1000),
    pico10min: inteiro(env, 'PICO_10MIN', 60, 1, 5000),
    reterRespostasDias: inteiro(env, 'RETER_RESPOSTAS_DIAS', 90, 1, 365),
    reterRelatosDias: inteiro(env, 'RETER_RELATOS_DIAS', 180, 1, 730),
    // [máximo, segundos] por rede. Um bar inteiro, ou um bairro na operadora, sai pelo mesmo IP.
    // votar conta por votação; responder e relatar, por casa; codigo, só os inválidos.
    limites: {
      geral: [6000, 60], criar: [200, 3600], votar: [400, 600], codigo: [200, 600],
      responder: [3000, 600], relatar: [100, 3600], entrar: [8, 900], entrarTodos: [1000, 900],
    },
  };
}
module.exports = { lerConfig };
