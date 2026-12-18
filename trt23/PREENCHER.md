# TRT 23: o que falta preencher antes de publicar

Marcadores deixados na página (17/12/2026), a preencher com os dados da Kiwify:

| Marcador | O que é | Onde aparece |
|---|---|---|
| `KIWIFY_ANALISTA` | link do checkout do Analista (https://pay.kiwify.com.br/...) | trt23/index.html (botão do cartão) |
| `KIWIFY_OFICIAL` | link do checkout do Oficial de Justiça | trt23/index.html |
| `KIWIFY_TECNICO` | link do checkout do Técnico | trt23/index.html |
| `PARCELA_197` | valor da parcela em 12x de R$ 197, lido no checkout (ex.: 20,37) | trt23/index.html, trt23/amostra/index.html, editais/index.html |
| `PARCELA_147` | valor da parcela em 12x de R$ 147, lido no checkout (ex.: 15,20) | os mesmos três arquivos |

A tabela da Kiwify lida em 30/11/2026 dava R$ 197 = 12x de 20,37 e R$ 147 = 12x de 15,20. Conferir no checkout novo antes de preencher.

Enquanto um `KIWIFY_*` não for trocado por um link https, o botão daquele cargo leva para a seção de oferta (não quebra a página).

## Comando (rodar na raiz do pagina-geral)

```sh
A='https://pay.kiwify.com.br/XXXXXXX'   # Analista
O='https://pay.kiwify.com.br/YYYYYYY'   # Oficial
T='https://pay.kiwify.com.br/ZZZZZZZ'   # Técnico
P197='20,37'; P147='15,20'
for f in trt23/index.html trt23/amostra/index.html editais/index.html; do
  sed -i '' -e "s#KIWIFY_ANALISTA#$A#g" -e "s#KIWIFY_OFICIAL#$O#g" -e "s#KIWIFY_TECNICO#$T#g" \
            -e "s#PARCELA_197#$P197#g" -e "s#PARCELA_147#$P147#g" "$f"
done
grep -rn "KIWIFY_\|PARCELA_" trt23/*.html trt23/amostra/*.html editais/index.html   # deve sair vazio
```

## Conferir também antes de publicar

- Bônus citados na oferta: "Inteligência da FCC e os artigos, súmulas e teses que a FCC mais cobra". Se os nomes finais na Kiwify mudarem, trocar a linha "Bônus" da lista `.inclui` em trt23/index.html. O Premonitório não foi anunciado na página porque ainda não tem data de entrega.
- Cronograma personalizado: 20 vagas por cargo (chaves `trt23-analista`, `trt23-oficial`, `trt23-tecnico` em bonus/vagas.js). Se GB quiser 20 no total, trocar o texto da página e o REGRAS da anamnese.
- Link da anamnese para mandar ao comprador: `bonus/?m=trt23-analista`, `bonus/?m=trt23-oficial`, `bonus/?m=trt23-tecnico`.
- Imagens: regerar com `MATERIAIS - CONCURSOS/trt23-servidor/scripts/render_pagina_venda.py` se os PDFs da Semana 1 ou do Dia 1 mudarem.
