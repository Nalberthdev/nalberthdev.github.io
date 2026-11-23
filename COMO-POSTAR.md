# Como postar

## Pelo navegador (painel /admin)

### No seu computador (sem precisar de GitHub)
1. `npm run dev` (sobe o site e o servidor do painel juntos)
2. Abra **http://localhost:4321/admin/** em qualquer navegador
   (use a porta que o `npm run dev` mostrar no terminal)
3. Clique em **Login** (não pede senha) e crie, edite e salve posts;
   os arquivos são gravados direto em `src/content/posts/`
4. Veja o resultado em http://localhost:4321

### No site publicado (de qualquer lugar, até pelo celular)
1. Suba o projeto para o GitHub (`npm run publicar`)
2. Publique o site (Vercel, Netlify ou Cloudflare Pages) ligado ao repositório
3. Configure o login com GitHub (OAuth). Na Netlify é só ativar em
   Site settings → Access control → OAuth → GitHub
4. Acesse `https://seu-site/admin/` e entre com sua conta do GitHub
5. Cada post salvo vira um commit e o site é republicado automaticamente

Posts novos começam como **Rascunho**. Desmarque para publicar.

## Pelo terminal
`npm run novo "Título do post" "tag1,tag2"` cria o arquivo pronto para editar.

## Publicar o que você escreveu no computador
`npm run publicar` salva tudo e envia para o GitHub; o site se atualiza sozinho.
Opcional: `npm run publicar "Post sobre X"` para dar um nome à atualização.

## Imagens
No painel, use o botão de imagem do editor. Manualmente: coloque em
`public/images/` e use `![descrição](/images/arquivo.png)`.

## Prêmios e certificados
**Pelo painel:** em /admin, abra a coleção **Prêmios/Certificados** → *Novo*. Escolha o tipo
(Prêmio ou Certificado), envie a foto e, se quiser, o PDF e o link de verificação.

**Manualmente:**
1. Coloque a foto em `public/images/premios/` (ex.: `curso-react.jpg`)
2. Crie `src/content/premios/curso-react.md`:
   ```
   ---
   title: "Curso de React"
   tipo: certificado        # ou: premio
   instituicao: "Alura"
   date: 2026-11-20
   imagem: /images/premios/curso-react.jpg
   link: "https://..."      # opcional: link de verificação
   ---
   Descrição opcional.
   ```
Tudo aparece na aba **prêmios/certificados**, do mais recente ao mais antigo.
