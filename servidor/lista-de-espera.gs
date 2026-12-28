// Lista de espera do Prepara numa planilha do Google. Este texto roda no Google, não neste servidor.
// Ele guarda cada contato numa linha e manda na hora o e-mail que confirma a pré-inscrição.
// O passo a passo para ligar está no README, em "Lista de espera".
const COLUNAS = ['Lugar', 'Entrou em', 'E-mail', 'Nome', 'WhatsApp', 'Prova', 'O que derruba', 'Dores que marcou', 'Veio de', 'Conversar', 'Confirmação'];
const CONVERSAR = 10;
const CONFIRMACAO = 11;
const DORES = {
  A: 'Erra a mesma coisa',
  B: 'Revisa o que já sabe',
  C: 'Larga o cronograma',
  D: 'Redação sem explicação',
  E: 'Trava sem ter quem ajude',
};
const FOUNDERS = 500;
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

    const marcou = String(d.marcou || '').split('').map((l) => DORES[l]).filter(Boolean).join(', '),
      zap = String(d.zap || '').replace(/\D/g, '').slice(0, 11);
    [texto(d.nome, 40), zap && "'" + zap, texto(d.prova), texto(d.trava), marcou, texto(d.origem)].forEach((v, i) => {
      if (v) aba.getRange(linha, 4 + i).setValue(v);
    });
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
    titulo = 'Sua pré-inscrição está confirmada',
    paragrafos = [
      !antes
        ? 'Você é a pessoa ' + lugar + ' da lista. A gente te chama por aqui assim que abrir uma vaga'
        : lugar <= FOUNDERS
          ? 'Você é a pessoa ' + lugar + ' da lista, então entra como Founder: acesso antes de todo mundo, desconto de fundador e o selo 1ST'
          : 'Você é a pessoa ' + lugar + ' da lista. Os ' + FOUNDERS + ' lugares de Founder já foram, mas o seu lugar na lista está guardado',
      antes && 'O Prepara abre no dia 15/01, e o convite chega por aqui',
      'Enquanto isso, responde contando que prova você vai fazer e o que mais te trava. Este aviso é automático, mas quem lê a sua resposta é gente',
    ].filter(Boolean),
    saida = 'Não foi você, ou quer sair da lista? Responde com a palavra sair e a gente apaga o seu e-mail',
    p = (t) => '<p style="margin:0 0 16px">' + t + '</p>';
  return {
    to: email,
    name: 'Prepara',
    subject: 'Sua pré-inscrição no Prepara está confirmada',
    body: [titulo, ...paragrafos, 'Equipe Prepara', saida].join('\n\n'),
    htmlBody:
      '<div style="background:#e4fafd;padding:24px 12px;font:17px/1.5 Arial,Helvetica,sans-serif;color:#2c3f78">' +
      '<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="width:100%;max-width:520px;border-collapse:collapse">' +
      '<tr><td bgcolor="#00d9f0" style="padding:22px 28px 0;border-radius:28px 8px 0 0"><img src="cid:mico" width="150" alt="Mico, o mascote do Prepara, com o polegar para cima" style="display:block"></td></tr>' +
      '<tr><td bgcolor="#ffffff" style="padding:28px 28px 14px;border-radius:0 0 28px 8px">' +
      '<h1 style="margin:0 0 16px;font:900 30px/1.08 \'Arial Black\',Arial,sans-serif;color:#0a2463">' + titulo + '</h1>' +
      paragrafos.map(p).join('') +
      p('<b style="color:#0a2463">Equipe Prepara</b>') +
      '<p style="margin:0;padding:14px 0 12px;border-top:3px solid #c9f3fa;font-size:14px">' + saida + '</p>' +
      '</td></tr></table></div>',
    inlineImages: { mico: Utilities.newBlob(Utilities.base64Decode(MICO), 'image/png', 'mico.png') },
  };
}
const MICO =
  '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';
