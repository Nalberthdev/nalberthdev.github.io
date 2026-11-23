// Uso: npm run publicar ["mensagem opcional"]
// Salva tudo (git add + commit) e envia para o GitHub. O site é republicado sozinho.
import { execSync } from 'node:child_process';

const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
const out = (cmd) => execSync(cmd, { encoding: 'utf8' }).trim();

run('node scripts/converter-heic.mjs'); // fotos do iPhone viram .jpg

if (!out('git status --porcelain')) {
  console.log('Nada novo para publicar.');
  process.exit(0);
}

const hoje = new Date().toLocaleDateString('sv-SE');
const msg = process.argv[2] || `Atualiza blog (${hoje})`;

run('git add -A');
run(`git commit -m ${JSON.stringify(msg)}`);
run('git push -u origin main');
console.log('\n✓ Publicado! Em 1–2 minutos o site estará atualizado.');
