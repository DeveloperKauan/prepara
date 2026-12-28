// Lista de espera do Prepara numa planilha do Google. Este texto roda no Google, não neste servidor.
// Como ligar: planilha nova, Extensões, Apps Script, colar tudo, Implantar como app da Web
// (executar como você, acesso para qualquer pessoa) e pôr o endereço que termina em /exec em prepara/landing/lista.js.
const COLUNAS = ['Lugar', 'Entrou em', 'E-mail', 'Nome', 'WhatsApp', 'Prova', 'O que derruba', 'Dores que marcou', 'Veio de', 'Conversar'];
const DORES = {
  A: 'Erra a mesma coisa',
  B: 'Revisa o que já sabe',
  C: 'Larga o cronograma',
  D: 'Redação sem explicação',
  E: 'Trava sem ter quem ajude',
};

// Texto que começa com = ou + viraria fórmula na planilha. O apóstrofo faz valer como texto.
const texto = (v, max) => {
  const s = String(v == null ? '' : v).trim().slice(0, max || 80);
  return /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
};
const responde = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function doPost(pedido) {
  const vez = LockService.getScriptLock();
  try {
    vez.waitLock(15000);
    const d = JSON.parse(pedido.postData.contents),
      email = String(d.email || '').trim().toLowerCase();
    if (email.length > 120 || !/^[^\s@"<>]+@[^\s@"<>]+\.[^\s@.]{2,}$/.test(email)) return responde({ erro: 'email' });

    const aba = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (!aba.getLastRow()) {
      aba.appendRow(COLUNAS);
      aba.setFrozenRows(1);
      aba.getRange(1, 1, 1, COLUNAS.length).setFontWeight('bold');
    }
    // Quem manda de novo continua no mesmo lugar, e só completa o que faltava.
    const emails = aba.getRange(1, 3, aba.getLastRow(), 1).getValues().map((l) => String(l[0]).toLowerCase()),
      achou = emails.indexOf(email),
      linha = achou > 0 ? achou + 1 : aba.getLastRow() + 1,
      lugar = linha - 1;
    if (achou <= 0) aba.getRange(linha, 1, 1, 3).setValues([[lugar, new Date(), texto(email, 120)]]);

    const marcou = String(d.marcou || '').split('').map((l) => DORES[l]).filter(Boolean).join(', '),
      zap = String(d.zap || '').replace(/\D/g, '').slice(0, 11);
    [texto(d.nome, 40), zap && "'" + zap, texto(d.prova), texto(d.trava), marcou, texto(d.origem)].forEach((v, i) => {
      if (v) aba.getRange(linha, 4 + i).setValue(v);
    });
    if (zap || achou <= 0)
      aba.getRange(linha, COLUNAS.length).setRichTextValue(
        SpreadsheetApp.newRichTextValue()
          .setText(zap ? 'Abrir WhatsApp' : 'Escrever e-mail')
          .setLinkUrl(zap ? 'https://wa.me/55' + zap : 'mailto:' + encodeURIComponent(email).replace('%40', '@'))
          .build(),
      );
    return responde({ lugar });
  } catch (e) {
    return responde({ erro: 'gravar' });
  } finally {
    vez.releaseLock();
  }
}
