/* ─────────────────────────────────────────────────────────────
   Altrove · author.ts

   Identità dell'autore — usata nei meta tag, nei JSON-LD Person
   e in qualsiasi altro punto del sito che debba referenziare
   "chi scrive". Tenuta in un unico file per evitare drift.
   ───────────────────────────────────────────────────────────── */

export interface Author {
  /** Lo stesso @id che matteoschifano.it dà alla sua Person: per i motori
      di ricerca i due siti parlano della stessa persona. */
  id: string;
  name: string;
  /** Il sito personale. */
  url: string;
  jobTitle: string;
  worksFor: { name: string; url: string };
  /** Aree di competenza — popolano knowsAbout in Schema.org Person. */
  knowsAbout: readonly string[];
  /** Profili pubblici — popolano sameAs in Schema.org Person.
      Gli stessi dichiarati su matteoschifano.it: vanno tenuti allineati. */
  sameAs: readonly string[];
}

export const AUTHOR: Author = {
  id: 'https://matteoschifano.it/#matteo',
  name: 'Matteo Schifano',
  url: 'https://matteoschifano.it',
  jobTitle: 'Head of Engineering',
  worksFor: { name: 'yourang.ai', url: 'https://yourang.ai' },
  knowsAbout: [
    'UX design',
    'Motion design',
    'Typography',
    'CSS',
    'Astro',
    'Design systems',
    'View Transitions',
  ],
  sameAs: [
    'https://github.com/MatteoSchifano',
    'https://www.linkedin.com/in/matteo-vincenzo-schifano/',
    'https://www.instagram.com/teo.schifanoo/',
    'https://www.npmjs.com/~matteoschifano',
    'https://github.com/matteo-schifano',
  ],
};

export const SITE = {
  name: 'Altrove',
  url: 'https://altrove.dev',
  tagline: {
    it: 'Un playground a capitoli su UX, motion design e tipografia.',
    en: 'A playground in chapters on UX, motion design and typography.',
  },
} as const;
