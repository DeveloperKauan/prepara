"""Teste de navegador real contra o banco local do mesmo checkout."""
from pathlib import Path
import os
import subprocess
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SERVER = """
import {criarWeb} from './servidor/web.mjs';
const s=await criarWeb();
s.listen(0,'127.0.0.1',()=>console.log(s.address().port));
"""

def exercitar(browser, largura):
    page = browser.new_page(viewport={'width': largura, 'height': 900})
    try:
        page.goto(url+'/#questoes')
        filtro = page.locator('.bq-filtros')
        if not filtro.evaluate('d=>d.open'):
            filtro.locator('summary').first.click()
        material = filtro.locator('select[name=tipo]')
        expect(material.locator('option[value="Somatórias"]')).to_have_count(1)
        material.select_option('Somatórias')
        prova = filtro.locator('select[name=prova]')
        expect(prova.locator('option[value=UEM]')).to_have_count(1)
        prova.select_option('UEM')
        materia = filtro.locator('select[name=materia]')
        expect(materia.locator('option[value=Matemática]')).to_have_count(1)
        materia.select_option('Matemática')
        expect(page.locator('.bq-card h2')).to_have_text('Questão 31')
        caixa=page.locator('.bq-card .bq-somatoria')
        expect(caixa.get_by_role('checkbox')).to_have_count(5)
        assert caixa.locator('input[value="02"]').is_visible()
        assert page.locator('.bq-card input[type=radio]').count()==0
        expect(page.get_by_text('Soma selecionada: 00',exact=True)).to_be_visible()
        caixa.locator('input[value="02"]').focus()
        caixa.locator('input[value="02"]').press('Space')
        caixa.locator('input[value="08"]').check()
        expect(page.get_by_text('Soma selecionada: 10',exact=True)).to_be_visible()
        page.get_by_role('button',name='Próxima',exact=True).click()
        expect(page.locator('.bq-card h2')).to_have_text('Questão 32')
        page.get_by_role('button',name='Anterior',exact=True).click()
        expect(page.locator('.bq-card h2')).to_have_text('Questão 31')
        for c in ('02','08'):
            expect(caixa.locator(f'input[value="{c}"]')).to_be_checked()
        expect(page.get_by_text('Soma selecionada: 10',exact=True)).to_be_visible()
        page.get_by_role('button',name='Responder',exact=True).click()
        expect(page.get_by_text('Você acertou!',exact=True)).to_be_visible()
        expect(page.get_by_text('Gabarito definitivo UEM · 10',exact=True)).to_be_visible()
        expect(page.locator('.bq-retorno > p.bq-texto')).to_have_count(6)
        expect(caixa.locator('input[value="02"]')).to_be_disabled()
        page.get_by_role('button',name='Próxima',exact=True).click()
        expect(page.locator('.bq-card h2')).to_have_text('Questão 32')
        page.get_by_role('button',name='Responder',exact=True).click()
        expect(page.get_by_text('Vamos rever?',exact=True)).to_be_visible()
        expect(page.get_by_text('Sua soma · 00',exact=True)).to_be_visible()
        expect(page.get_by_text('Gabarito definitivo UEM · 09',exact=True)).to_be_visible()
        page.get_by_role('button',name='Próxima',exact=True).click()
        expect(page.locator('.bq-card h2')).to_have_text('Questão 33')
        for checkbox in caixa.get_by_role('checkbox').all():
            checkbox.check()
        expect(page.get_by_text('Soma selecionada: 31',exact=True)).to_be_visible()
        expect(page.get_by_role('button',name='Responder',exact=True)).to_be_enabled()
        page.evaluate('document.fonts.ready')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        print(f'{largura}px: somatória 10 certa, 00 errada, 31 limite, rascunho retomado; sem overflow.')
    finally:
        page.close()

if __name__=='__main__':
    server=subprocess.Popen(['node','--input-type=module','-e',SERVER],cwd=ROOT,stdout=subprocess.PIPE,text=True)
    try:
        url='http://127.0.0.1:'+server.stdout.readline().strip()
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.getenv('PREPARA_BROWSER'),args=['--disable-dev-shm-usage'])
            for largura in (390,1366):
                exercitar(browser,largura)
            browser.close()
    finally:
        server.terminate()
        server.wait(timeout=15)
