// Lista de espera do Prepara numa planilha do Google. Este texto roda no Google, não neste servidor.
// Ele guarda cada contato numa linha e manda na hora o e-mail que confirma a pré-inscrição.
// O passo a passo para ligar está no README, em "Lista de espera".
const COLUNAS = ['Lugar', 'Entrou em', 'E-mail', 'Nome', 'WhatsApp', 'Prova', 'O que derruba', 'Veio de', 'Conversar', 'Confirmação', 'Onde quer chegar'];
const CONVERSAR = 9;
const CONFIRMACAO = 10;
const SONHO = 11;
// Quantas carteiras de Founder existem. É o mesmo número de LUGARES, em prepara/landing/lista.js.
const FOUNDERS = 100;
const LANCAMENTO = new Date('2027-01-15T00:00:00-03:00');

// Texto que começa com = ou + viraria fórmula na planilha. O apóstrofo faz valer como texto.
const texto = (v, max) => {
  const s = String(v == null ? '' : v).trim().slice(0, max || 80);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
};
const responde = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const folha = () => SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];

// Quem abre o endereço no navegador vê que a lista está ligada.
function doGet() {
  return ContentService.createTextOutput('A lista de espera do Prepara está ligada');
}

function doPost(pedido) {
  const vez = LockService.getScriptLock();
  let linha, lugar, nova;
  try {
    vez.waitLock(15000);
    const d = JSON.parse(pedido.postData.contents),
      email = String(d.email || '').trim().toLowerCase();
    if (email.length > 120 || !/^[^\s@"<>]+@[^\s@"<>]+\.[^\s@.]{2,}$/.test(email)) return responde({ erro: 'email' });

    const aba = folha();
    if (!aba.getLastRow()) {
      aba.appendRow(COLUNAS);
      aba.setFrozenRows(1);
      aba.getRange(1, 1, 1, COLUNAS.length).setFontWeight('bold');
    }
    // Quem manda de novo continua no mesmo lugar, e só completa o que faltava.
    const linhas = aba.getRange(1, 1, aba.getLastRow(), 3).getValues(),
      achou = linhas.findIndex((l) => String(l[2]).toLowerCase() === email);
    nova = achou < 0;
    linha = nova ? linhas.length + 1 : achou + 1;
    // O lugar conta a partir do maior que já saiu, então apagar ou ordenar linhas não repete número.
    lugar = nova ? 1 + Math.max(0, ...linhas.map((l) => Number(l[0]) || 0)) : Number(linhas[achou][0]);
    if (nova) aba.getRange(linha, 1, 1, 3).setValues([[lugar, new Date(), texto(email, 120)]]);

    const zap = String(d.zap || '').replace(/\D/g, '').slice(0, 11);
    [texto(d.nome, 40), zap && "'" + zap, texto(d.prova), texto(d.trava), texto(d.origem)].forEach((v, i) => {
      if (v) aba.getRange(linha, 4 + i).setValue(v);
    });
    if (d.sonho) aba.getRange(linha, SONHO).setValue(texto(d.sonho));
    if (zap || nova)
      aba.getRange(linha, CONVERSAR).setRichTextValue(
        SpreadsheetApp.newRichTextValue()
          .setText(zap ? 'Abrir WhatsApp' : 'Escrever e-mail')
          .setLinkUrl(zap ? 'https://wa.me/55' + zap : 'mailto:' + encodeURIComponent(email).replace('%40', '@'))
          .build(),
      );
    SpreadsheetApp.flush();
  } catch (e) {
    return responde({ erro: 'gravar' });
  } finally {
    vez.releaseLock();
  }
  // Daqui para baixo o contato já está guardado. Se o e-mail falhar, a pessoa continua na lista.
  const confirmou = nova ? confirma(linha) : folha().getRange(linha, CONFIRMACAO).getValues()[0][0] === 'enviada';
  if (nova && confirmou) mandaPendentes(2);
  return responde({ lugar, confirmou });
}

// Manda a confirmação de uma linha e anota no fim dela o que aconteceu.
function confirma(linha) {
  const aba = folha(),
    [lugar, , email] = aba.getRange(linha, 1, 1, 3).getValues()[0];
  let foi = 'pendente';
  if (MailApp.getRemainingDailyQuota() > 0)
    try {
      MailApp.sendEmail(carta(email, lugar));
      foi = 'enviada';
    } catch (e) {
      foi = 'não saiu';
    }
  aba.getRange(linha, CONFIRMACAO).setValue(foi);
  return foi === 'enviada';
}

// Um Gmail comum manda até 100 e-mails por dia. O que passar disso fica pendente e sai junto com as próximas
// inscrições, ou na hora pelo menu Prepara da planilha.
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Prepara').addItem('Mandar confirmações pendentes', 'mandaPendentes').addToUi();
}
function mandaPendentes(limite) {
  const vez = LockService.getScriptLock();
  if (!vez.tryLock(100)) return;
  try {
    const aba = folha(),
      estados = aba.getRange(1, CONFIRMACAO, Math.max(1, aba.getLastRow()), 1).getValues();
    for (let i = 1, faltam = limite || 100; i < estados.length && faltam; i++)
      if (estados[i][0] === 'pendente') {
        if (!MailApp.getRemainingDailyQuota()) return;
        confirma(i + 1);
        faltam--;
      }
  } finally {
    vez.releaseLock();
  }
}

// O e-mail. A resposta da pessoa cai na caixa de entrada de quem implantou este script.
function carta(email, lugar) {
  const antes = new Date() < LANCAMENTO,
    titulo = 'Sua pré-inscrição está confirmada.',
    paragrafos = [
      !antes
        ? 'Você é a pessoa ' + lugar + ' da lista. A gente te chama por aqui assim que abrir uma vaga.'
        : lugar <= FOUNDERS
          ? 'Você é um dos primeiros. A sua carteira Founder é a Nº\u00a0' + String(lugar).padStart(3, '0') + '/' + FOUNDERS + ', e com ela vêm o acesso antes de todo mundo, o desconto exclusivo e o selo 1ST.'
          : 'Você é a pessoa ' + lugar + ' da lista. As ' + FOUNDERS + ' carteiras de Founder já saíram, mas o seu lugar está guardado.',
      antes && 'O Prepara abre no dia 15 de janeiro, e o convite chega por aqui.',
      'Enquanto isso, responde contando que prova você vai fazer e o que mais te trava. Este aviso é automático, mas quem lê a sua resposta é gente.',
    ].filter(Boolean),
    saida = 'Não foi você, ou quer sair da lista? Responde com a palavra sair e a gente apaga o seu e-mail.',
    p = (t) => '<p style="margin:0 0 16px">' + t + '</p>';
  return {
    to: email,
    name: 'Prepara',
    subject: 'Sua pré-inscrição no Prepara está confirmada',
    body: [titulo, ...paragrafos, 'Equipe Prepara', saida].join('\n\n'),
    htmlBody:
      '<div style="padding:24px 12px;font:17px/1.5 Arial,Helvetica,sans-serif;color:#46557f">' +
      '<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="width:100%;max-width:520px;border:1px solid #d5deee;border-radius:28px;border-collapse:separate;overflow:hidden">' +
      '<tr><td><img src="cid:mico" width="520" alt="Mico, o mascote do Prepara, olhando por cima da carta" style="display:block;width:100%;height:auto;border-radius:27px 27px 0 0"></td></tr>' +
      '<tr><td style="padding:14px 32px 28px">' +
      '<h1 style="margin:0 0 16px;font:bold 28px/1.15 Arial,Helvetica,sans-serif;color:#0a2463">' + titulo + '</h1>' +
      paragrafos.map(p).join('') +
      p('<b style="color:#0a2463">Equipe Prepara</b>') +
      '<p style="margin:24px 0 0;padding-top:18px;border-top:1px solid #d5deee;font-size:14px">' + saida + '</p>' +
      '</td></tr></table></div>',
    inlineImages: { mico: Utilities.newBlob(Utilities.base64Decode(MICO), 'image/png', 'mico.png') },
  };
}
const MICO =
  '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';
