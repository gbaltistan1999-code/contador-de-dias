# Como publicar um artigo no blog

Cada artigo é um arquivo `.md` nesta pasta. O nome do arquivo vira o endereço:
`quinto-dia-util.md` → `https://contadordediases.com/blog/quinto-dia-util/`.
Use só letras minúsculas, números e hífens no nome (sem acentos e sem espaços).

## Modelo

```markdown
---
title: Quinto dia útil: como calcular a data do pagamento
description: Veja como contar o 5º dia útil do mês, por que o sábado conta e exemplos para 2027.
date: 2026-12-01
tool: uteis
---

Primeiro parágrafo do artigo...

## Um subtítulo

Texto, **negrito**, [link interno](/contador-de-dias-uteis/) e listas:

- item 1
- item 2

| Mês | 5º dia útil |
| --- | --- |
| janeiro | 08/01/2027 |
```

## Campos do cabeçalho

| Campo         | Obrigatório | O que é                                                                     |
| ------------- | ----------- | --------------------------------------------------------------------------- |
| `title`       | sim         | Título do artigo (vira o H1 e o `<title>`, ideal até ~60 caracteres)          |
| `description` | sim         | Resumo para o Google (até ~160 caracteres)                                  |
| `date`        | sim         | Data de publicação, formato `aaaa-mm-dd`                                    |
| `updated`     | não         | Data da última atualização, formato `aaaa-mm-dd`                            |
| `tool`        | não         | Ferramenta recomendada no fim: `home`, `uteis`, `somar`, `faltam`, `semanas`, `corridosUteis`, `feriados` |
| `draft`       | não         | `true` para esconder o artigo (rascunho)                                    |

## Regras

- Não use `#` (H1) no texto: o título já é o H1. Comece os subtítulos com `##`.
- Links internos sempre com barra no final: `/contador-de-dias-uteis/`.
- O primeiro artigo publicado faz o link “Blog” aparecer no menu, no rodapé e no sitemap automaticamente.
- Depois de salvar: `npm run build` para conferir, depois commit e push.
