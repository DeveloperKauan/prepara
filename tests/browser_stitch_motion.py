"""python tests/browser_stitch_motion.py com Playwright, Chromium e Node 24.

PREPARA_CHROMIUM permite escolher o executável. O cadastro usa SQLite temporário.
"""
from contextlib import contextmanager
from http.client import HTTPConnection
import os
from pathlib import Path
import socket
import subprocess
import tempfile
import time

from playwright.sync_api import expect, sync_playwright


@contextmanager
def servidor(liberado=False):
    with tempfile.TemporaryDirectory() as pasta:
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            porta = sock.getsockname()[1]
        origem = f"http://127.0.0.1:{porta}"
        env = {k: v for k, v in os.environ.items() if not k.startswith("PREPARA_")}
        env.update(PORT=str(porta), PREPARA_DB=str(Path(pasta) / "teste.sqlite"), PREPARA_ORIGEM=origem)
        if liberado:
            env['PREPARA_LIBERAR_APP'] = '1'
        processo = subprocess.Popen(
            ["node", "servidor/web.mjs"], cwd=Path(__file__).resolve().parents[1], env=env
        )
        try:
            for _ in range(100):
                conexao = HTTPConnection("127.0.0.1", porta, timeout=1)
                try:
                    conexao.request("GET", "/health")
                    if conexao.getresponse().status == 200:
                        break
                except OSError:
                    time.sleep(.1)
                finally:
                    conexao.close()
                assert processo.poll() is None, "Falha ao iniciar o servidor"
            else:
                raise TimeoutError("Servidor indisponível")
            yield origem
        finally:
            processo.terminate()
            processo.wait(timeout=5)


def layout(page):
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.url
    expect(page.locator(".admin-preview")).to_have_count(0)


def publico(page, origem, reduzido):
    page.goto(origem)
    el = page.locator
    controle = el(".de-pausa")
    expect(controle).to_have_count(1)
    layout(page)
    expect(el("main a[href*='.html']:not(.acesso)")).to_have_count(0)
    if reduzido:
        expect(controle).to_be_hidden()
        assert page.evaluate("""document.getAnimations().every(a =>
            a.playState !== 'running' || a.effect.getTiming().duration <= 1)""")
    else:
        expect(controle).to_be_visible()
        expect(el(".de-partes [data-parte='1']")).to_have_attribute("aria-current", "step")
        controle.click()
        expect(el(".demo.parada")).to_have_count(1)
    el(".de-partes button").first.press("End")
    expect(el(".de-partes button").last).to_have_attribute("aria-current", "step")
    el(".de-partes button").last.press("Home")
    expect(el(".de-partes button").first).to_have_attribute("aria-current", "step")
    expect(el(".topo-marca img")).to_have_attribute("src", "arte-01.svg")
    assert el(".topo-marca img").evaluate("img => img.naturalWidth > 0")
    assert "/stitch" not in page.url, page.url
    mico = el("#mico-chat-fab")
    mico.click()
    expect(mico).to_have_attribute("aria-expanded", "true")
    el(".guia-opcoes button").nth(1).click()
    expect(el(".guia-fala")).to_contain_text("genética")
    page.keyboard.press("Escape")
    expect(mico).to_be_focused()
    expect(mico).to_have_attribute("aria-expanded", "false")
    mico.click()
    el(".guia-opcoes button").first.click()
    page.get_by_role("button", name="Testar a TRI").click()
    expect(el("#no-arrasta")).to_be_focused()
    expect(el("#mico-chat-panel")).to_be_hidden()
    el("#no-arrasta").press("Home")
    expect(el(".no-valor b")).to_have_text("421")
    expect(el(".no-mico img")).to_have_attribute("src", "arte-09.svg")
    el("#no-arrasta").press("End")
    expect(el(".no-valor b")).to_have_text("743")
    expect(el(".no-mico img")).to_have_attribute("src", "arte-08.svg")
    expect(el(".di-barra")).to_have_count(12)
    el(".di-radar").scroll_into_view_if_needed()
    expect(el(".di-radar .Bruno")).to_be_visible()
    el("[data-opcao='2']").click()
    expect(el(".mo-leitura")).to_contain_text("Acertou")
    expect(el(".mo-erro img")).to_have_attribute("src", "arte-00.svg")
    semana = el(".pl-semana").inner_text()
    el(".pl-terca label").nth(2).click()
    expect(el(".pl-terca input").nth(2)).to_be_checked()
    expect(el(".pl-mico img")).to_have_attribute("src", "arte-13.svg")
    assert semana != el(".pl-semana").inner_text()
    agente = el("#ag-painel").inner_text()
    el(".ag-abas button").first.press("ArrowRight")
    expect(el("#ag-painel")).not_to_have_text(agente)
    el(".fo-temas label").nth(2).click()
    expect(el(".fo-carta .carteira")).to_have_attribute("data-tema", "prata")
    expect(el(".ab-carteira")).to_have_attribute("data-tema", "prata")
    el("#duvidas details:not([open]) summary").first.click()
    expect(el("#duvidas details[open]")).not_to_have_count(0)
    # Nunca grave contatos de teste na planilha de produção.
    script = "https://script.google.com/macros/s/*/exec"
    page.route(script, lambda route: route.fulfill(status=503, headers={"Access-Control-Allow-Origin": "*"}))
    el(".ab-inscreve input").fill("teste@example.com")
    el(".ab-inscreve button").click()
    expect(el(".ab-inscreve .aviso")).to_contain_text("Não consegui guardar agora")
    page.route(script, lambda route: route.fulfill(
        json={"lugar": 37, "confirmou": True}, headers={"Access-Control-Allow-Origin": "*"}
    ))
    el(".ab-inscreve button").click()
    expect(el(".ja-palco .carteira")).to_contain_text("037")
    page.keyboard.press("Escape")
    el(".acesso").click()
    el("#acesso [data-acao=cadastrar]").click()
    el("#acesso [name=usuario]").fill("teste_" + str(reduzido))
    el("#acesso [name=senha]").fill("teste-conta-senha")
    el("#acesso button[type=submit]").click()
    expect(el("#acesso code")).to_be_visible()
    el("#acesso [data-acao=sessao]").click()
    expect(el("#acesso")).to_contain_text("Sua conta está pronta")
    el("#acesso [data-acao=sair]").click()
    el("#acesso [name=usuario]").fill("teste_" + str(reduzido))
    el("#acesso [name=senha]").fill("teste-conta-senha")
    el("#acesso button[type=submit]").click()
    expect(el("#acesso")).to_contain_text("Sua conta está pronta")
    page.keyboard.press("Escape")
    expect(el("#conta")).to_be_hidden()
    layout(page)


def outras_telas(page, origem):
    el = page.locator
    page.goto(origem + "/metodologia.html")
    assert "/stitch" not in page.url, page.url
    artigos = el(".paper-card:visible").count()
    el(".paper-filter-btn").nth(1).click()
    assert 0 < el(".paper-card:visible").count() < artigos
    layout(page)
    # Os atalhos de comparação e prática são exclusivos do modo sem planilha.
    modulo = origem + "/landing/lista.js"
    def sem_planilha(route):
        resposta = route.fetch()
        route.fulfill(response=resposta, body=resposta.text() + "\nlista.endereco = null;")
    page.route(modulo, sem_planilha)
    page.goto(origem + "/planos.html")
    assert "/stitch" not in page.url, page.url
    page.unroute(modulo, sem_planilha)
    anual = el("#price-completo").inner_text()
    el("#btn-billing-mensal").click()
    expect(el("#price-completo")).not_to_have_text(anual)
    el("#btn-billing-anual").click()
    expect(el("#price-completo")).to_have_text(anual)
    layout(page)
    page.get_by_text("Comparar recursos", exact=True).click()
    expect(el("#comparar")).to_be_visible()
    page.get_by_text("Resolver questões grátis", exact=True).click()
    expect(el(".bq-card").first).to_be_visible()
    layout(page)


def estudo(page, origem):
    page.goto(origem + "/estudo.html#cadastrar")
    assert "/stitch" not in page.url, page.url
    el = page.locator
    el("input[name=usuario]").fill("aluno_motion_" + str(page.viewport_size["width"]))
    el("input[name=senha]").fill("teste-senha-motion")
    el("main form button.primary").click()
    page.get_by_text("Já guardei").click()
    el("input[name=dom]").fill("30")
    page.get_by_text("Salvar plano").click()
    expect(el(".painel .anel")).to_be_visible()
    layout(page)
    el("nav a[href='#questoes']").click()
    el(".favorito").first.click()
    expect(el(".favorito").first).to_have_attribute("aria-pressed", "true")
    el(".bq-card .option").first.click()
    page.get_by_role("button", name="Responder", exact=True).first.click()
    page.get_by_text("Resposta salva no histórico.").wait_for()
    el("nav a[href='#progresso']").click()
    expect(el(".colunas [aria-pressed=true]")).to_have_count(1)
    expect(el("#dia-ativo")).to_contain_text("de 1 correta")
    layout(page)
    el("nav a[href='#aulas']").click()
    page.get_by_text("Estudar", exact=True).first.click()
    el("input[name=resposta]").fill("1")
    page.get_by_text("Conferir", exact=True).click()
    expect(el(".resultado-aula")).to_be_visible()
    el("nav a[href='#redacao']").click()
    el("main input[name=tema]").fill("Acesso à educação")
    el("main textarea[name=texto]").fill("Educação é um direito.")
    expect(el("#contador")).to_contain_text("4 palavras")
    expect(el("main form [role=status]")).to_have_text("Alterações ainda não salvas.")
    el("nav a[href='#hoje']").click()  # Playwright rejeita o descarte por padrão.
    expect(el("main textarea[name=texto]")).to_have_value("Educação é um direito.")
    page.get_by_text("Salvar e revisar").click()
    page.get_by_text("Versão 1 salva.").wait_for()
    el("nav a[href='#chatbot']").click()
    el("main textarea[name=pergunta]").fill("Como revisar equações?")
    page.get_by_role("button", name="Enviar pergunta", exact=True).click()
    expect(el(".chat-resposta").last).to_contain_text("Guia local")
    layout(page)


if __name__ == "__main__":
    with servidor() as base, servidor(True) as app, sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.getenv("PREPARA_CHROMIUM"))
        for largura, reduzido in [(1440, False), (390, True)]:
            pagina = browser.new_page(
                viewport={"width": largura, "height": 840},
                reduced_motion="reduce" if reduzido else "no-preference",
                has_touch=largura < 768, is_mobile=largura < 768,
            )
            pagina.set_default_timeout(7000)
            erros = []
            pagina.on("pageerror", lambda e: erros.append((pagina.url,str(e))))
            publico(pagina, base, reduzido)
            outras_telas(pagina, app)
            estudo(pagina, app)
            assert not erros, erros
            pagina.close()
            print(f"Stitch {largura}px OK")
        browser.close()
