import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// Prêmios e certificados: um arquivo .md por item em src/content/premios
// e as fotos em public/images/premios
const premios = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/premios' }),
  schema: z.object({
    title: z.string(),
    tipo: z.enum(['premio', 'certificado']),
    instituicao: z.string().default(''),
    date: z.coerce.date(),
    imagem: z.string().optional(),   // ex.: /images/premios/foto.jpg
    galeria: z.array(z.string()).default([]), // fotos extras (opcional)
    arquivo: z.string().optional(),  // PDF do certificado (opcional)
    link: z.string().optional(),     // link de verificação (opcional)
  }),
});

export const collections = { posts, premios };
