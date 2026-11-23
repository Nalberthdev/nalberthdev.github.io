---
title: Guia rápido de Markdown
description: Referência dos elementos que você pode usar nos posts.
date: 2026-11-18
tags: [markdown, dicas]
---

Este post mostra como cada elemento fica no tema.

## Listas

- Item com `código inline`
- Item com [link](https://example.com)
  - Subitem

1. Primeiro
2. Segundo

## Código

```ts
type Post = { title: string; date: Date };

function latest(posts: Post[]) {
  return [...posts].sort((a, b) => +b.date - +a.date)[0];
}
```

## Tabela

| Ferramenta | Uso |
| --- | --- |
| Astro | Gerador do site |
| Markdown | Escrita dos posts |

---

> Dica: use `draft: true` no cabeçalho para esconder um post ainda não terminado.
