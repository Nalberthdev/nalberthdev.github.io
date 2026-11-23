// Arruma as imagens em public/images para funcionarem no site:
//  - fotos .HEIC (iPhone) viram .jpg (originais vão para fotos-originais/, fora do site)
//  - nomes com espaço/acentos/maiúsculas na extensão são corrigidos (ex.: "IMG 1 2.JPG" → "img-1-2.jpg")
//  - posts e prêmios que usam essas imagens são atualizados
// Roda sozinho no `npm run dev` e no `npm run publicar`. Usa o `sips` do macOS.
import { readdirSync, statSync, existsSync, mkdirSync, renameSync, readFileSync, writeFileSync, openSync, readSync, closeSync } from 'node:fs';
import { join, relative, dirname, basename, extname } from 'node:path';
import { execFileSync } from 'node:child_process';

const RAIZ = 'public/images';
const walk = (dir) => !existsSync(dir) ? [] : readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const url = (p) => '/' + relative('public', p);

// Detecta HEIC pelo conteúdo, não só pela extensão
const ehHeic = (f) => {
  if (/\.hei[cf]$/i.test(f)) return true;
  const buf = Buffer.alloc(12); const fd = openSync(f, 'r');
  readSync(fd, buf, 0, 12, 0); closeSync(fd);
  return buf.toString('latin1', 4, 12).match(/^ftyp(heic|heix|mif1|msf1|hevc)/) !== null;
};

const nomeLimpo = (f, ext) => basename(f, extname(f))
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') + ext;

// evita sobrescrever: foto.jpg → foto-2.jpg
const livre = (p) => {
  if (!existsSync(p)) return p;
  const ext = extname(p), base = p.slice(0, -ext.length);
  for (let i = 2; ; i++) if (!existsSync(`${base}-${i}${ext}`)) return `${base}-${i}${ext}`;
};

const trocas = [];
for (const src of walk(RAIZ)) {
  if (basename(src).startsWith('.')) continue;
  const heic = ehHeic(src);
  const ext = heic ? '.jpg' : extname(src).toLowerCase();
  const alvo = join(dirname(src), nomeLimpo(src, ext));
  if (alvo === src) continue;

  if (heic) {
    const jpg = livre(alvo);
    try {
      // converte e limita o lado maior a 2000px para o site carregar rápido
      execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', '-Z', '2000', src, '--out', jpg], { stdio: 'ignore' });
    } catch { console.log(`✗ Não consegui converter ${src}`); continue; }
    const orig = livre(join('fotos-originais', relative(RAIZ, src)));
    mkdirSync(dirname(orig), { recursive: true });
    renameSync(src, orig);
    trocas.push([url(src), url(jpg)]);
    console.log(`✓ convertido: ${src} → ${jpg}`);
  } else {
    // renomear só muda maiúsculas? (macOS não diferencia) passa por um nome temporário
    const destino = alvo.toLowerCase() === src.toLowerCase() ? alvo : livre(alvo);
    const tmp = src + '.tmp-renomear';
    renameSync(src, tmp); renameSync(tmp, destino);
    trocas.push([url(src), url(destino)]);
    console.log(`✓ renomeado: ${src} → ${destino}`);
  }
}

if (trocas.length) {
  for (const f of walk('src/content').filter((f) => f.endsWith('.md'))) {
    const txt = readFileSync(f, 'utf8');
    const novo = trocas.reduce((t, [a, b]) =>
      t.split(a).join(b).split(encodeURI(a)).join(b), txt);
    if (novo !== txt) { writeFileSync(f, novo); console.log(`✓ atualizado: ${f}`); }
  }
}
