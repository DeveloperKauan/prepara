// Lista de espera do Prepara numa planilha do Google. Este texto roda no Google, não neste servidor.
// Ele guarda cada contato numa linha e manda na hora o e-mail que confirma a pré-inscrição.
// O passo a passo para ligar está no README, em "Lista de espera".
const COLUNAS = ['Lugar', 'Entrou em', 'E-mail', 'Nome', 'WhatsApp', 'Prova', 'O que derruba', 'Veio de', 'Conversar', 'Confirmação'];
const CONVERSAR = 9;
const CONFIRMACAO = 10;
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

    const zap = String(d.zap || '').replace(/\D/g, '').slice(0, 11);
    [texto(d.nome, 40), zap && "'" + zap, texto(d.prova), texto(d.trava), texto(d.origem)].forEach((v, i) => {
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
      '<div style="padding:24px 12px;font:17px/1.5 Arial,Helvetica,sans-serif;color:#46557f">' +
      '<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="width:100%;max-width:520px;border:1px solid #d5deee;border-radius:28px;border-collapse:separate;overflow:hidden">' +
      '<tr><td><img src="cid:mico" width="520" alt="Mico, o mascote do Prepara, na mesa de estudo com o polegar para cima" style="display:block;width:100%;height:auto;border-radius:27px 27px 0 0"></td></tr>' +
      '<tr><td style="padding:32px 32px 28px">' +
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
