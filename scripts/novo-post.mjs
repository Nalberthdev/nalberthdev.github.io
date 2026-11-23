// Uso: npm run novo "Título do post" -- tags opcionais separadas por vírgula
import { writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const [title, tagsArg = ''] = process.argv.slice(2);
if (!title) {
  console.log('Uso: npm run novo "Título do post" "tag1,tag2"');
  process.exit(1);
}

const slug = title
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const dir = 'src/content/posts';
mkdirSync(dir, { recursive: true });
const file = `${dir}/${slug}.md`;
if (existsSync(file)) {
  console.log(`Já existe: ${file}`);
  process.exit(1);
}

const today = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD
const tags = tagsArg.split(',').map((t) => t.trim()).filter(Boolean);

writeFileSync(file, `---
title: ${JSON.stringify(title)}
description: "Escreva aqui um resumo de uma linha"
date: ${today}
tags: [${tags.join(', ')}]
draft: true
---

Comece a escrever aqui.
`);

console.log(`✓ Post criado: ${file}`);
console.log(`  Ele está como rascunho (draft: true). Mude para false quando quiser publicar.`);
console.log(`  Veja em: http://localhost:4321/posts/${slug}`);
try { execSync(`code "${file}"`, { stdio: 'ignore' }); } catch {}
