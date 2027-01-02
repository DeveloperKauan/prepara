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
def servidor():
    with tempfile.TemporaryDirectory() as pasta:
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            porta = sock.getsockname()[1]
        origem = f"http://127.0.0.1:{porta}"
        env = {k: v for k, v in os.environ.items() if not k.startswith("PREPARA_")}
        env.update(PORT=str(porta), PREPARA_DB=str(Path(pasta) / "teste.sqlite"), PREPARA_ORIGEM=origem)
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
    controle = el(".demo-controle")
    expect(controle).to_have_count(1)
    layout(page)
    if reduzido:
        expect(controle).to_be_hidden()
        assert page.evaluate("""document.getAnimations().every(a =>
            a.playState !== 'running' || a.effect.getTiming().duration <= 1)""")
    else:
        expect(controle).to_be_visible()
        page.evaluate("document.getAnimations().find(a=>a.animationName==='tempo-etapa').finish()")
        expect(el("#etapa-1")).to_have_attribute("aria-selected", "true")
        controle.click()
        expect(el(".demo-prepara.pausada")).to_have_count(1)
    el("#demo-next-btn").click()
    expect(el("#etapa-1" if reduzido else "#etapa-2")).to_have_attribute("aria-selected", "true")
    el(".demo-tab[aria-selected=true]").press("End")
    expect(el("#painel-5")).to_be_visible()
    expect(el(".demo-panel:visible")).to_have_count(1)
    el("#tri-slider").press("End")
    expect(el("#tri-score")).to_have_text("641")
    expect(el("#tri-marker-text")).to_have_text("641")
    expect(el("#tri-marker-dot")).to_have_attribute("cx", "271.5")
    semana = el("#plan-week").inner_text()
    el("[data-plan-idx='0']").click()
    expect(el("[data-plan-idx='0']")).to_have_attribute("aria-pressed", "true")
    assert semana != el("#plan-week").inner_text()
    agente = el("#ag-who").inner_text()
    el(".agent-tab").first.press("ArrowRight")
    expect(el("#ag-who")).not_to_have_text(agente)
    el(".theme-dot").nth(2).click()
    expect(el(".theme-dot").nth(2)).to_have_attribute("aria-pressed", "true")
    el("#duvidas details:not([open]) summary").first.click()
    expect(el("#duvidas details[open]")).not_to_have_count(0)
    el("#mico-chat-fab").click()
    expect(el("#mico-chat-input")).to_be_focused()
    page.keyboard.press("Escape")
    expect(el("#mico-chat-panel")).to_be_hidden()
    layout(page)
    page.goto(origem + "/stitch/metodologia.html")
    artigos = el(".paper-card:visible").count()
    el(".paper-filter-btn").nth(1).click()
    assert 0 < el(".paper-card:visible").count() < artigos
    layout(page)
    page.goto(origem + "/stitch/planos.html")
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
    page.goto(origem + "/stitch/estudo.html#cadastrar")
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
    with servidor() as base, sync_playwright() as p:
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
            estudo(pagina, base)
            assert not erros, erros
            pagina.close()
            print(f"Stitch {largura}px OK")
        browser.close()
