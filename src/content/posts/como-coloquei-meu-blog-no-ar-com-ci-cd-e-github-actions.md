---
title: "Como coloquei meu blog no ar com CI/CD e GitHub Actions"
description: "Passo a passo do deploy automático deste blog no GitHub Pages, com os erros que encontrei pelo caminho."
date: 2026-12-07
tags: [ci-cd, github-actions, astro, devops]
draft: false
---

Bom dia, boa tarde ou boa noite, para quem estiver lendo este post!

Hoje quero mostrar como este blog funciona por trás dos panos, mais especificamente como ele é publicado. Vou explicar como montei o CI/CD com GitHub Actions, que faz o site se atualizar sozinho toda vez que envio uma mudança para o repositório.

E isso é só uma pequena amostra do que um pipeline de CI/CD é capaz de fazer.

Como este é o primeiro post, a ideia é simples: compartilhar conhecimento. Vou mostrar o passo a passo do que fiz, incluindo os erros que encontrei pelo caminho e como resolvi cada um.

Bora lá?

## Como o blog funciona

O blog é feito com [Astro](https://astro.build), um gerador de sites estáticos. Eu escrevo os posts em Markdown, e o Astro transforma tudo em HTML puro, leve e rápido.

```
src/content/posts/   → os posts em Markdown
public/              → imagens e arquivos servidos como estão
dist/                → o site final, gerado pelo build
```

Um detalhe importante: tudo o que está em `public/` vai para a **raiz** do site. O arquivo `public/images/avatar.png` fica disponível em `/images/avatar.png`, sem o `public` no caminho. Guarde isso, porque vai aparecer de novo mais adiante.

## O que é CI/CD

- **CI (Integração Contínua):** a cada mudança, uma máquina instala as dependências, verifica o código e gera o site. Se algo estiver quebrado, eu descubro na hora.
- **CD (Entrega Contínua):** se tudo passou, o site é publicado automaticamente.

Na prática, o fluxo deste blog ficou assim:

```mermaid
flowchart TD
    A["Escrevo o post"] e1@--> B["git push na main"]
    B e2@--> C{{"GitHub Actions"}}
    C e3@--> CI
    subgraph CI ["CI · job build"]
        direction LR
        D["npm ci"] e4@--> E["astro check"] e5@--> F["npm run build"]
    end
    CI e6@-->|"passou"| CD
    CI -.->|"falhou"| X["deploy cancelado"]
    subgraph CD ["CD · job deploy"]
        direction LR
        G["upload do dist/"] e7@--> H["deploy-pages"]
    end
    CD e8@--> I["nalberthdev.github.io"]

    %% passos: A e1 B e2 C e3 CI D e4 E e5 F e6 CD G e7 H e8 I
```

Explicando cada etapa:

1. **Escrevo o post** em Markdown e envio com `git push` para a branch `main`.
2. O **GitHub Actions** percebe o push e liga uma máquina virtual para rodar o workflow.
3. **CI:** o job `build` instala as dependências (`npm ci`), verifica o código (`astro check`) e gera o site (`npm run build`).
4. Se algo falhar, o processo para ali e **nada é publicado**. O site no ar continua o mesmo.
5. **CD:** se tudo passou, o job `deploy` pega a pasta `dist/` e publica no GitHub Pages.
6. Em menos de um minuto, o site está atualizado em **nalberthdev.github.io**.
## Passo 1: testar o build localmente

O CI só repete numa máquina limpa o que já funciona no seu computador. Então, antes de tudo:

```bash
npm ci            # instala exatamente o que está no package-lock.json
npx astro check   # procura erros de tipo e de conteúdo
npm run build     # gera o site na pasta dist/
```

Se os três passarem, dá para seguir.

## Passo 2: preparar o repositório para o GitHub Pages

O GitHub Pages decide o endereço do site pelo nome do repositório:

| Nome do repositório | Endereço do site |
|---|---|
| `usuario.github.io` | `https://usuario.github.io/` |
| `blog` | `https://usuario.github.io/blog/` |

Como meu site usa caminhos absolutos (`/images/...`), a versão com `/blog/` quebraria as imagens e os links. Por isso, renomeei o repositório para `Nalberthdev.github.io` em **Settings → General → Repository name** e atualizei o remote local:

```bash
git remote set-url origin https://github.com/Nalberthdev/Nalberthdev.github.io.git
git remote -v
```

Depois, informei o endereço final no `astro.config.mjs`:

```js
export default defineConfig({
  site: 'https://nalberthdev.github.io',
});
```

E ativei o Pages em **Settings → Pages → Source: GitHub Actions**.

## Passo 3: o workflow

Um workflow é um arquivo YAML dentro de `.github/workflows/`. Quando acontece um evento, como um push, o GitHub liga uma máquina virtual e executa os passos descritos nele.

`.github/workflows/deploy.yml`:

```yaml
name: Deploy do blog

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Baixar o código
        uses: actions/checkout@v5

      - name: Instalar o Node
        uses: actions/setup-node@v5
        with:
          node-version: 22
          cache: npm

      - name: Instalar dependências
        run: npm ci

      - name: Verificar tipos e conteúdo
        run: npx astro check

      - name: Gerar o site
        run: npm run build

      - name: Enviar o site gerado
        uses: actions/upload-pages-artifact@v4
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Publicar no GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

### O que cada parte faz

| Trecho | Função |
|---|---|
| `on: push` | Roda a cada push na `main` |
| `workflow_dispatch` | Cria um botão para rodar manualmente |
| `permissions` | Permite publicar no Pages |
| `concurrency` | Evita dois deploys ao mesmo tempo |
| `uses:` | Usa uma action pronta |
| `run:` | Executa um comando de terminal |
| `cache: npm` | Deixa as próximas execuções mais rápidas |
| `needs: build` | **O deploy só roda se o build passar.** É aqui que o CI se liga ao CD |

E é isto que acontece a cada push:

```mermaid
sequenceDiagram
    actor Eu
    participant GH as GitHub
    participant R as Runner (Ubuntu)
    participant P as GitHub Pages
    Eu->>GH: git push na main
    GH->>R: dispara o workflow
    R->>R: npm ci → astro check → build
    R->>GH: envia o artefato (dist/)
    GH->>P: job deploy publica o artefato
    P-->>Eu: site atualizado

    %% passos: mensagens
```

## Passo 4: commit e push

```bash
git add .github astro.config.mjs
git commit -m "CI/CD: deploy automático no GitHub Pages"
git push
```

Na aba **Actions** do repositório dá para acompanhar tudo em tempo real:

![Aba Actions com o deploy concluído](/images/posts/ci-cd/actions-verde.png)

## Os erros que encontrei

### Erro 1: `HttpError: Not Found` no deploy

```
Error: Failed to create deployment (status: 404)
Ensure GitHub Pages has been enabled
```

O build passou, mas o deploy falhou. O motivo: **meu repositório estava privado**, e no plano gratuito do GitHub o Pages só funciona em repositórios públicos. Sem Pages ativo, a API responde 404.

**Solução:** tornei o repositório público (**Settings → General → Danger Zone → Change visibility**), ativei o Pages e cliquei em **Re-run failed jobs**.

### Erro 2: a foto de perfil não aparecia

Lembra da pasta `public/`? Pois é:

```ts
// errado
avatar: 'public/images/avatar.png.',

// certo
avatar: '/images/avatar.png',
```

Eram três erros numa linha só:
- `public/` não faz parte do endereço
- faltava a `/` no início, então o caminho ficava relativo à página atual
- tinha um `.` sobrando no final do nome do arquivo

### Erro 3 (que não era erro): "não está buildando automático"

Estava, sim. Acontece que o deploy leva uns 40 segundos, o Pages ainda leva mais 1 ou 2 minutos para atualizar, e o navegador guarda a versão antiga em cache.

**Solução:** paciência e `Ctrl + Shift + R`.

## Resultado

Agora, para publicar um post novo, basta:

```bash
git add .
git commit -m "Novo post"
git push
```

Em menos de um minuto, o site está atualizado.

> **Quanto custa?** GitHub Pages e GitHub Actions são gratuitos para repositórios públicos. O custo total deste blog é **R$ 0**.

## Próximos passos

- Proteger a branch `main` para só aceitar mudanças com o CI passando
- Colocar um badge de status do deploy no README
- Configurar o login do painel `/admin` em produção

Obrigado por ler até aqui! Se tiver dúvidas ou sugestões, me chame.
