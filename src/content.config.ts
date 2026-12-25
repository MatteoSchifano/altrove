/* ─────────────────────────────────────────────────────────────
   Content collections — i "capitoli" del playground (cap. 06+).

   Struttura:
     src/content/chapters/<lang>/<slug>.mdx

   Ogni capitolo dichiara la sua `lang` e una `translationKey`
   condivisa con la sua versione in altre lingue. Questo
   permette a un capitolo di trovare le sue traduzioni senza
   dipendere dal nome del file (lo slug può essere localizzato).
   ───────────────────────────────────────────────────────────── */

import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const chapters = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/chapters' }),
  schema: z.object({
    /** Codice lingua, es. "it", "en". Deve coincidere con la subdir. */
    lang: z.enum(['it', 'en']),
    /** Identificatore stabile attraverso le traduzioni, es. "chapter-01". */
    translationKey: z.string(),
    number: z.string(),
    title: z.string(),
    excerpt: z.string(),
    /** Descrizione breve (max 160 caratteri) per meta, Open Graph e
        Twitter. L'excerpt visibile resta quello; assente = si usa l'excerpt. */
    seoDescription: z.string().max(160).optional(),
    date: z.string().optional(),
    /** Data di rilascio in produzione (ISO "YYYY-MM-DD"). In dev tutti i
        capitoli sono visibili; in produzione un capitolo compare solo
        quando questa data è passata (build-time). Assente = sempre visibile. */
    releaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    readMinutes: z.number().int().positive().optional(),
    tags: z.array(z.string()).default([]),
    /** Marca un capitolo come bozza — non viene listato in produzione */
    draft: z.boolean().default(false),
  }),
});

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/* Il blog. I campi obbligatori sono la linea editoriale (EDITORIALE.md)
   nella parte che si può far rispettare: senza una prova nostra e senza
   una fonte primaria un articolo non passa il build. */
const blog = defineCollection({
  loader: glob({ pattern: '{it,en}/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    lang: z.enum(['it', 'en']),
    /** La stessa nelle due lingue, es. "ag-ui-interrupt". */
    translationKey: z.string(),
    /** "post": una cosa sola, breve. "article": una prova intera. */
    format: z.enum(['post', 'article']),
    /** La rubrica. Quattro, chiuse: se un tema non ci sta, non è per noi. */
    topic: z.enum(['interfaces', 'agents', 'bench', 'tools']),
    title: z.string().max(80),
    excerpt: z.string().max(240),
    /** Per meta e Open Graph; assente = si usa l'excerpt, se ci sta. */
    seoDescription: z.string().max(160).optional(),
    /** La risposta, in testa alla pagina: chi legge solo questa deve
        andarsene con la cosa giusta. */
    verdict: z.string().max(400),
    /** Cosa si vede in copertina, per chi non la vede. Il disegno è
        src/assets/covers/<translationKey>.svg. */
    coverAlt: z.string().min(20).max(200),
    /** L'invito a fine articolo: uno solo, scritto per questo articolo.
        "skill" installa la skill, "chapter" apre il primo capitolo
        collegato, "test" porta al codice della prova. */
    cta: z.object({
      kind: z.enum(['skill', 'chapter', 'test']),
      title: z.string().max(70),
      text: z.string().max(280),
    }),
    pubDate: isoDate,
    /** Solo se il contenuto è cambiato davvero. */
    updatedDate: isoDate.optional(),
    /** Cosa si è corretto o aggiornato dopo l'uscita, in chiaro. */
    corrections: z.array(z.object({ date: isoDate, note: z.string() })).default([]),
    /** La prova: cosa, su quale versione, quando, come, e cosa non dice. */
    tested: z.object({
      what: z.string(),
      version: z.string(),
      date: isoDate,
      setup: z.string(),
      limits: z.string(),
      /** Cartella nel repo con cui chiunque può rifarla, es. "prove/x". */
      code: z.string().startsWith('prove/').optional(),
    }),
    sources: z
      .array(
        z.object({
          title: z.string(),
          url: z.string().url(),
          /** Primaria: chi ha fatto la cosa di cui si parla. */
          primary: z.boolean().default(false),
        }),
      )
      .min(1)
      .refine((all) => all.some((s) => s.primary), 'Serve almeno una fonte primaria'),
    /** Capitoli del libro a cui l'articolo si appoggia (translationKey). */
    chapters: z.array(z.string()).max(3).default([]),
    /** L'agente che ha scritto e provato; null = una persona. Va detto
        sempre: una riga dimenticata firmerebbe Matteo al suo posto. */
    agent: z.string().min(1).nullable(),
    /** Quando Matteo l'ha riletto. Assente = la pagina dice che non è successo. */
    reviewedOn: isoDate.optional(),
    /** Bozza finché non si dice il contrario: pubblicare è un gesto. */
    draft: z.boolean().default(true),
  }),
});

export const collections = { chapters, blog };
