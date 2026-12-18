#!/usr/bin/env python3
"""Gera as páginas de cada cargo do TRT 23 (analista/, oficial/, tecnico/) a partir de trt23/index.html.

Pedido de GB (17/12/2026): quem clica num cargo em editais/ cai numa página só daquele cargo,
com a amostra do cargo e o caminho direto para o checkout. A página /trt23/ continua com os três lado a lado.
Rodar de novo sempre que trt23/index.html mudar:  python3 trt23/_gerar_cargos.py
"""
import html
import json
import pathlib
import re

AQUI = pathlib.Path(__file__).resolve().parent
BASE = (AQUI / "index.html").read_text(encoding="utf-8")

CARGOS = {
    "analista": dict(curto="Analista", nome="Analista Judiciário, Área Judiciária", ck="https://pay.kiwify.com.br/xyuFgMc",
                     p12="20,37", av="197", disc="o Estudo de Caso", heroi="tst.webp",
                     heroi_alt="Página do Dia 1 do Analista com a Súmula 276 e as teses vinculantes do TST em recursos repetitivos (IRR 240, 278 e 227), com os trechos que a banca troca marcados",
                     tira=["redacao-oj.webp", "tema-tec.webp"], saida="Analista"),
    "oficial": dict(curto="Oficial de Justiça", nome="Oficial de Justiça Avaliador Federal", ck="https://pay.kiwify.com.br/oPE6ZhL",
                    p12="20,37", av="197", disc="a Redação", heroi="oficial-avaliacao.webp",
                    heroi_alt="Página do Dia 6 do Oficial de Justiça: na diligência, avaliação de veículo penhorado com depreciação, com a conta certa demonstrada na certidão",
                    tira=["caso.webp", "tema-tec.webp"], saida="Oficial de Justiça"),
    "tecnico": dict(curto="Técnico", nome="Técnico Judiciário, Área Administrativa", ck="https://pay.kiwify.com.br/NPNfrJA",
                    p12="15,20", av="147", disc="a Redação", heroi="tema-tec.webp",
                    heroi_alt="Dia 1 do Técnico: o que é seu neste material e a abertura do tema de princípios do Direito do Trabalho",
                    tira=["caso.webp", "redacao-oj.webp"], saida="Técnico"),
}


def troca(t, a, b, n=1):
    if a not in t:
        raise SystemExit(f"trecho não encontrado: {a[:80]}")
    return t.replace(a, b, n)


def gerar(k, c):
    t = BASE
    am = f"../amostra/?c={k}#{k}"
    # caminhos (a página fica um nível abaixo)
    t = t.replace('href="../', 'href="../../').replace('src="../', 'src="../../')
    t = t.replace('src="img/', 'src="../img/')
    t = t.replace('href="amostra/"', f'href="{am}"')
    t = t.replace('https://gbelovaidarcerto-design.github.io/trt23/"', f'https://gbelovaidarcerto-design.github.io/trt23/{k}/"')
    # cabeça
    t = re.sub(r"<title>.*?</title>", f"<title>TRT 23 dia a dia · {c['nome']} (FCC)</title>", t, 1)
    t = re.sub(r'(<meta property="og:title" content=")[^"]*', rf"\1TRT 23 dia a dia · {c['curto']}", t, 1)
    t = t.replace("content_name:'TRT 23 dia a dia · página de vendas'", f"content_name:'TRT 23 dia a dia · {c['curto']}'")
    # topo
    compra = (f'<a class="btn" data-comprar data-checkout="{c["ck"]}" data-src="trt23-{k}" '
              f'data-produto="TRT 23 dia a dia · {c["curto"]}" data-local="{{loc}}" href="{c["ck"]}"{{extra}}>{{txt}}</a>')
    t = troca(t, '<p class="cargo">Analista, Oficial de Justiça e Técnico</p>', f'<p class="cargo">{html.escape(c["nome"])}</p>')
    t = troca(t, '<a class="btn" data-local="topo" href="#oferta" id="cta1">Escolher o meu cargo</a>',
              compra.format(loc="topo", extra=' id="cta1"', txt="Comprar o material"))
    t = re.sub(r'<p class="agora">.*?</p>', f'<p class="agora"><mark>12x de R$ {c["p12"]}</mark> ou R$ {c["av"]} à vista no Pix, cartão ou boleto.</p>', t, 1, flags=re.S)
    t = re.sub(r'<img src="\.\./img/tst\.webp" alt="[^"]*"', f'<img src="../img/{c["heroi"]}" alt="{c["heroi_alt"]}"', t, 1)
    # páginas do rolo que são de outro cargo
    for img in c["tira"]:
        t = re.sub(r'\s*<figure><button type="button"><img src="\.\./img/' + re.escape(img) + r'".*?</figure>', "", t, 1, flags=re.S)
    if k == "tecnico":
        t = t.replace('<figcaption>O recorte do seu cargo<span>Técnico</span></figcaption></figure>',
                      '<figcaption>O recorte do seu cargo<span>Técnico</span></figcaption></figure>\n    <figure><button type="button"><img src="../img/redacao-tec.webp" alt="Discursiva do Técnico: anatomia da redação, com os critérios do edital" width="1100" height="1557" loading="lazy"></button><figcaption>Redação<span>Técnico</span></figcaption></figure>', 1)
    # oferta: só o cargo da página
    for outro in CARGOS:
        if outro != k:
            t = re.sub(r'\s*<article id="' + outro + r'">.*?</article>', "", t, 1, flags=re.S)
    t = troca(t, '<span class="sc">Um material para cada cargo</span>', f'<span class="sc">{html.escape(c["nome"])}</span>')
    t = troca(t, '<h2>Escolha o seu cargo</h2>', '<h2>O seu material</h2>')
    t = troca(t, '<p class="frase">Cada material segue o programa do seu cargo e treina a Discursiva que você vai fazer. Semana 1 na compra e semana nova toda segunda.</p>',
              f'<p class="frase">Segue o programa do seu cargo e treina {c["disc"]} todo dia. Semana 1 na compra e semana nova toda segunda.</p>')
    t = troca(t, '</style>', '.cargos{grid-template-columns:minmax(0,460px);justify-content:center}\n.outros{text-align:center;margin-top:18px;font-family:var(--sans);font-size:15px}\n.outros a{color:var(--tinta)}\n</style>')
    t = re.sub(r'(<article id="' + k + r'">.*?</article>\s*</div>)', r'\1\n  <p class="outros">Vai fazer outro cargo? <a href="../#oferta">Veja os três cargos lado a lado</a></p>', t, 1, flags=re.S)
    if k == "tecnico":
        t = re.sub(r'\s*<p class="adicional">.*?</p>', "", t, 1, flags=re.S)
    else:
        t = troca(t, 'o checkout do Analista e o do Oficial trazem o', 'o checkout traz o')
    # fecho e barra
    t = troca(t, '<p class="nota">O Dia 1 dos três cargos está aberto, inteiro, com a Discursiva. Leia o do seu cargo, faça o treino e decida depois.</p>',
              f'<p class="nota">O Dia 1 de {c["curto"]} está aberto, inteiro, com {c["disc"]}. Leia, faça o treino e decida depois.</p>')
    t = troca(t, '<a class="btn" data-local="final" href="#oferta">Escolher o meu cargo</a>', compra.format(loc="final", extra="", txt="Comprar o material"))
    t = re.sub(r'<div class="barra" id="barra"><p>.*?</div>',
               f'<div class="barra" id="barra"><p>TRT 23 dia a dia · {c["curto"]}<span class="preco">12x de R$ {c["p12"]} ou R$ {c["av"]}</span></p>'
               + compra.format(loc="barra", extra="", txt="Comprar") + '</div>', t, 1, flags=re.S)
    # cadastro do Dia 1 (dialog #dia1): o cargo da página já vem marcado
    t = troca(t, f'name="cargo" value="{k}"', f'name="cargo" value="{k}" checked')
    # vagas e pergunta de saída só deste cargo
    t = t.replace('var ks=["trt23-analista","trt23-oficial","trt23-tecnico"]', f'var ks=["trt23-{k}"]')
    m = re.search(r'data-ofertas="([^"]*)"', t)
    if m:
        ofs = [o for o in json.loads(html.unescape(m.group(1))) if o.get("nome") == c["saida"]]
        t = t.replace(m.group(0), 'data-ofertas="' + html.escape(json.dumps(ofs, ensure_ascii=False), quote=True) + '"')
        if ofs and ofs[0].get("preco"):
            t = t.replace('data-cupom-texto="20% de desconto em qualquer cargo até 24/12"',
                          f'data-cupom-texto="20% de desconto até 24/12: sai por {ofs[0]["preco"]}"')
            t = t.replace('data-chave="trt23"', f'data-chave="trt23-{k}"')
    t = t.replace("<!doctype html>", f"<!doctype html>\n<!-- Gerada por trt23/_gerar_cargos.py a partir de trt23/index.html. Não editar à mão. -->", 1)
    destino = AQUI / k / "index.html"
    destino.parent.mkdir(exist_ok=True)
    destino.write_text(t, encoding="utf-8")
    print(destino.relative_to(AQUI.parent), len(t))


for k, c in CARGOS.items():
    gerar(k, c)
